"""Calendar reviews use only aggregate counts. No message text, AI calls or schema changes."""
import asyncio
import logging
from collections import defaultdict
from datetime import datetime, timedelta
from uuid import uuid5, NAMESPACE_URL

from sqlalchemy import func, select, text

from models.chat import ChatHistory
from models.insight import Insight
from models.reflection import Reflection

logger = logging.getLogger(__name__)
DAY = timedelta(days=1)


def completed_windows(now):
    """Naive UTC [start, end) windows match ChatHistory.created_at."""
    today = now.replace(hour=0, minute=0, second=0, microsecond=0)
    monday = today - timedelta(days=today.weekday())
    month = today.replace(day=1)
    year = month.replace(month=1)
    return [
        ("yearly", "年", year.replace(year=year.year - 1), year),
        ("monthly", "月", (month - DAY).replace(day=1), month),
        ("weekly", "周", monday - 7 * DAY, monday),
    ]


async def generate_completed(db, now):
    """The caller owns the transaction. Repeated runs also respect soft-deleted reports."""
    created = 0
    for kind, label, start, end in completed_windows(now):
        day = func.date(ChatHistory.created_at)
        stmt = (select(ChatHistory.user_id, day, func.count(ChatHistory.id))
                .where(ChatHistory.created_at >= start, ChatHistory.created_at < end,
                       ChatHistory.role == "user")
                .group_by(ChatHistory.user_id, day))
        grouped = defaultdict(list)
        for uid, date, n in await db.execute(stmt):
            grouped[uid].append((str(date), n))
        if not grouped:
            continue
        reports = [(Reflection, Reflection.reflection_type)]
        if kind != "yearly":
            reports.append((Insight, Insight.insight_type))
        for model, field in reports:
            already = (await db.execute(select(model.user_id).where(
                model.period_start == start, model.period_end == end, field == kind
            ))).scalars().all()
            for uid in sorted(grouped.keys() - set(already)):
                rows = sorted(grouped[uid])
                count = sum(n for _, n in rows)
                peak = max(n for _, n in rows)
                busiest = [d for d, n in rows if n == peak]
                stamp = f"{start:%Y-%m-%d} 至 {end - DAY:%Y-%m-%d}"
                key = f"qingxi/calendar/{uid}/{model.__tablename__}/{kind}/{start.date()}"
                base = dict(id=str(uuid5(NAMESPACE_URL, key)), user_id=uid,
                            period_start=start, period_end=end)
                summary = f"有 {len(rows)} 天聊过天，你写了 {count} 条消息。"
                if model is Insight:
                    peak_line = f"{busiest[0]} 这天你写了 {peak} 条消息。"
                    if len(busiest) > 1:
                        peak_line += f"这段时间一共有 {len(busiest)} 天达到这个数量。"
                    item = Insight(**base, insight_type=kind, title=f"{label}观察 · 对话节奏",
                                   content=f"{stamp}（UTC），{summary}{peak_line}",
                                   summary=summary, category="life_observation",
                                   observations=[summary, peak_line],
                                   evidence=[{"date": d, "count": n} for d, n in rows],
                                   confidence=1.0)
                else:
                    highlight = (f"记录落在 {rows[0][0]} 这一天。" if len(rows) == 1 else
                                 f"第一条在 {rows[0][0]}，最后一条在 {rows[-1][0]}。")
                    prompt = "如果给那一天留张便签，你想写下什么？" if len(rows) == 1 else "从第一天到最后一天，你最想记住哪件事？"
                    item = Reflection(**base, reflection_type=kind, title=f"{label}回顾 · 那些聊过天的日子",
                                      content=f"{stamp}（UTC），{summary}{highlight}{prompt}",
                                      highlights=[highlight], looking_forward=prompt)
                db.add(item)
                created += 1
    await db.flush()
    return created


async def calendar_worker():
    """Run at startup and after each UTC midnight. Retry transient DB failures in 15 min."""
    from database.connection import async_session_maker

    while True:
        try:
            now = datetime.utcnow()
            async with async_session_maker.begin() as db:
                # One transaction at a time across PostgreSQL workers and replicas.
                if db.get_bind().dialect.name != "postgresql" or (
                    await db.execute(text("SELECT pg_try_advisory_xact_lock(51580505)"))
                ).scalar_one():
                    await generate_completed(db, now)
            next_run = (now + DAY).replace(hour=0, minute=1, second=0, microsecond=0)
            await asyncio.sleep(max(1, (next_run - datetime.utcnow()).total_seconds()))
        except Exception as exc:
            logger.warning("Calendar review failed (%s). Retrying in 15 minutes.", type(exc).__name__)
            await asyncio.sleep(900)
