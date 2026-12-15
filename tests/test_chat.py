"""Exercise the original SQLAlchemy models and companion flow using an in-memory database.
No external model, network, PostgreSQL server or API key required.
"""
from pathlib import Path
import sys
from types import ModuleType, SimpleNamespace
from unittest.mock import AsyncMock, patch
import uuid
from sqlalchemy import create_engine, select, func
from sqlalchemy.orm import Session, DeclarativeBase
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.dialects.postgresql import UUID

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'backend'))


@compiles(UUID, 'sqlite')
def adapt_uuid(element, compiler, **kwargs):
    return "CHAR(36)"


class Base(DeclarativeBase):
    pass


class TestSession:
    def __init__(self, session):
        self.session = session
    def add(self, obj):
        self.session.add(obj)
    async def execute(self, stmt):
        return self.session.execute(stmt)
    async def flush(self):
        self.session.flush()
    async def rollback(self):
        self.session.rollback()


async def verify():
    from models import User, ChatHistory, TrustProfile, EmotionLog, Memory
    from engines.companion.engine import companion_engine
    from services.emotion import emotion_service
    from services.chat import chat_service
    from services.llm import llm_service
    from services.trust import trust_service
    sql = create_engine("sqlite://")
    Base.metadata.create_all(sql)
    uid, other = str(uuid.uuid4()), str(uuid.uuid4())
    with Session(sql, expire_on_commit=False, autoflush=False) as session:
        db = TestSession(session)
        session.add_all([User(id=uid), User(id=other),TrustProfile(user_id=uid)])
        session.commit()
        extract_at = []
        for i in range(1, 24):
            msg = f"我有些压力，今天不开心，第{i:02d}次"
            llm_service.analysis.return_value = '[]'
            result = await chat_service.process_message(uid, msg, db, tone=1, seed=3 if i==23 else 2, phase=2 if i==23 else 0)
            assert "error" not in result, result
            session.commit()
            assert result["emotion"]["emotion"] == "sad"
            ctx = llm_service.chat_completion.await_args.kwargs["messages"]
            assert "先听用户说" in ctx[0]["content"] and ("已经被哄好" if i==23 else "幽默") in ctx[0]["content"]
            assert ctx[-1] == {"role":"user","content":msg}
            assert sum(m["content"].count(msg) for m in ctx) == 1
            assert len(ctx) == min(20,(i-1)*2)+2
            if llm_service.analysis.await_count:
                for call in llm_service.analysis.await_args_list:
                    prompt = call.kwargs.get("prompt","")
                    if "记忆提取" in prompt:
                        extract_at.append(i)
                        assert prompt.count(msg)==1
                llm_service.analysis.reset_mock()
        assert extract_at == [5,10,15,20], extract_at
        assert (await emotion_service.get_emotion_summary(uid,db))["dominant_emotion"]=="sad"
        assert not await chat_service.get_history_dict(other,db)
        assert (await trust_service.get_profile(uid,db))["trust_score"] > 100
        before = [session.scalar(select(func.count()).select_from(m)) for m in [ChatHistory,EmotionLog,Memory]]
        assert before == [46,23,0], before
        from engines.life_memory.engine import life_memory_engine, terms_for_recall
        for owner, text, weight in [(uid,"最爱桂花茶",1), (uid,"有一只猫",9), (other,"桂花茶",10)]:
            await life_memory_engine.create_memory(owner,text,"preference",importance=weight,db=db)
        await life_memory_engine.create_memory(uid,"桂花茶被遗忘", "preference",importance=10,db=db)
        mem = session.scalar(select(Memory).where(Memory.content=="桂花茶被遗忘"))
        await life_memory_engine.delete_memory(mem.id, uid, db)
        session.commit()
        hits = await life_memory_engine.retrieve_memories(uid,"记得我最爱的桂花茶吗",db=db)
        assert [h["content"] for h in hits] == ["最爱桂花茶","有一只猫"]
        assert len(terms_for_recall(" ".join(str(i) for i in range(100))))<=12
        before = [session.scalar(select(func.count()).select_from(m)) for m in [ChatHistory,EmotionLog,Memory]]
        llm_service.chat_completion.side_effect = RuntimeError("Simulated provider outage")
        result = await companion_engine.process_message(uid,'本次应当回滚',db)
        assert result["error"]=="chat_failed"
        assert before == [session.scalar(select(func.count()).select_from(m)) for m in [ChatHistory,EmotionLog,Memory]]
    print("PASS 23 turns, history cap, no duplication, extraction at 5/10/15/20, emotion trend, user isolation, lexical recall, deletion and rollback")


if __name__ == "__main__":
    config = SimpleNamespace(INITIAL_TRUST_SCORE=10, MAX_TRUST_SCORE=1000,
        ENABLE_VECTOR_INDEX=False, INITIAL_OPENNESS=10, INITIAL_INITIATIVE=5, INITIAL_VULNERABILITY=0)
    fake = SimpleNamespace(chat_completion=AsyncMock(return_value="我在听。"), analysis=AsyncMock())
    modules = {"config":SimpleNamespace(settings=config),
               "database.connection":SimpleNamespace(Base=Base),
               "services.llm":SimpleNamespace(llm_service=fake)}
    with patch.dict(sys.modules, modules):
        # TestSession and AsyncMock complete synchronously. Avoid opening an event-loop socket.
        task = verify()
        try:
            task.send(None)
        except StopIteration:
            pass
        else:
            task.close()
            raise AssertionError("Unexpected external I/O in offline test")
