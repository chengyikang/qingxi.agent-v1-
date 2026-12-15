# 青矖 V7.1 · FastAPI 后端

[版本首页](../README.md) · [部署配置](../docs/setup.md#docker) · [源码索引](../docs/development.md)

运行离线页面无需启动后端。完整版从 [main.py](main.py) 加载路由，用 PostgreSQL 保留用户、聊天和记忆数据。

## 一次聊天经过哪些文件？

1. [聊天路由](api/chat.py) 接收用户消息、性格和互动状态。
2. [聊天服务](services/chat.py) 把请求交给 [CompanionEngine](engines/companion/engine.py)。引擎读取上下文，组织回复，并处理状态更新。
3. [提示构建](prompt/builder.py) 组合角色、历史、画像和相关记忆。[模型服务](services/llm.py) 负责调用配置的提供商。

| 子系统 | 实现 |
| --- | --- |
| 资料导入与解析 | [导入](engines/life_import/engine.py) · [解析](engines/life_parser/engine.py) |
| 用户画像与六层记忆 | [画像](engines/persona/engine.py) · [记忆](engines/life_memory/engine.py) |
| 信任与共同经历 | [关系](engines/relationship/engine.py) · [信任分](services/trust.py) |
| 洞察与回顾 | [洞察](engines/insight/engine.py) · [回顾](engines/reflection/engine.py) |

记忆分为身份、偏好、关系、事件、情绪和成长六类。具体数据库字段见 [models/](models/)。

[日历任务](services/calendar_reviews.py) 在启动时和每天 UTC 00:01 检查上一完整周、月、年，按用户统计发言天数和消息条数。自动任务不读取聊天正文，也不发起模型请求。设置 `CALENDAR_REVIEWS=false` 后重启即可停用。

[手动洞察](api/insight.py) 和 [手动回顾](api/reflection.py) 仍可调用模型。浏览器的[本地时光册](../frontend/src/companion/journal.mjs) 使用独立数据。

## 单独运行后端

使用 Python 3.11，在 `backend/` 目录中安装依赖。准备可用的 PostgreSQL 数据库，首次运行时复制 [.env.example](.env.example) 为 `.env`。填写本地数据库账号、密码和模型配置。默认连接本机 5432 端口的 `qingxi` 数据库。若提供 `DATABASE_URL`，则优先使用该地址。

```bash
python -m pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

启动后访问 [交互式 API 文档](http://127.0.0.1:8000/docs)。项目按浏览器 ID 区分用户，适合单人本机使用，请勿直接将服务公开到互联网。

[原版升级方案](UPGRADE_PLAN.md) 保留了早期架构和 V0 兼容设计。
