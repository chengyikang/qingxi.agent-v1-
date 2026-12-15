# V10 · 源码索引与开发

[返回首页](../README.md) · [运行配置](setup.md) · [更新记录](../CHANGELOG.md)

先看 [前端入口](../frontend/src/app/page.tsx)。Next.js 首页把聊天和界面交给 [app.mjs](../frontend/src/companion/app.mjs) 的 `mount`。两个离线版也使用这个入口，构建时会把脚本、样式和立绘打包到同一个 HTML 中。

## V6.1 至 V10 的独立模块

以下模块在 [frontend/src/companion](../frontend/src/companion/) 中，每个主模块都有对应的 Node 测试。

| 功能 | 文件 |
| --- | --- |
| 试聊对照、锁定、历史 | [compare.mjs](../frontend/src/companion/compare.mjs) |
| 灯油与七夜事件 | [lantern.mjs](../frontend/src/companion/lantern.mjs) |
| 轮回、双视角、证物 | [rail.mjs](../frontend/src/companion/rail.mjs) |
| 家具位置和收藏 | [cabin.mjs](../frontend/src/companion/cabin.mjs) |
| 多剧本和节点校验 | [library.mjs](../frontend/src/companion/library.mjs) |
| 记忆检索、引用和今日手记 | [recall.mjs](../frontend/src/companion/recall.mjs) |

V6 至 V10 各自有版本化的本机存储键，JSON 外层仍保留 v=6 以兼容导入。后续版本读取时先检查本版本的键，然后按版本倒序查找旧存档。不要把新备份交给老版本保存。

## 平行来信

| 模块 | 职责 |
| --- | --- |
| [temper.mjs](../frontend/src/companion/temper.mjs) | 八项人格、明确反馈、人格卡、锁定和撤销 |
| [journeys.mjs](../frontend/src/companion/journeys.mjs) · [trials.mjs](../frontend/src/companion/trials.mjs) | 世界与谜题。每个内置世界依次保存两个固定选项及稳妥、求证、奇想三种分支，第二幕按相同下标查找 |
| [voyage.mjs](../frontend/src/companion/voyage.mjs) | 世界存档、路线上下文、自创故事格式和书桌纪念物 |
| [atlas.mjs](../frontend/src/companion/atlas.mjs) · [workshop.mjs](../frontend/src/companion/workshop.mjs) | 旅行界面、工坊、衣橱、收藏和世界编辑器 |
| [travel-controls.mjs](../frontend/src/companion/travel-controls.mjs) | 将点击、编辑与文件读写连接到状态函数 |
| [horizon.mjs](../frontend/src/companion/horizon.mjs) · [horizon.css](../frontend/src/companion/horizon.css) | 像素场景与界面样式。新角色图集与原图集均按三列两行排列 |

## 按任务找源码

| 想改什么 | 从这里读 | 关联文件 |
| --- | --- | --- |
| 角色性格、互动与台词 | [personalities.mjs](../frontend/src/companion/personalities.mjs) | [立绘与预览](../frontend/src/companion/gallery.mjs) · [模型角色提示](../backend/qingxi_roles.py) |
| 本地聊天、存档与迁移 | [core.mjs](../frontend/src/companion/core.mjs) | [界面和事件](../frontend/src/companion/app.mjs) |
| 自习、心情与约定 | [daily.mjs](../frontend/src/companion/daily.mjs) | [书桌界面](../frontend/src/companion/studio.mjs) · [场景与雨声](../frontend/src/companion/room.mjs) |
| 校园故事和明信片 | [story.mjs](../frontend/src/companion/story.mjs) | [场景绘制](../frontend/src/companion/art.mjs) · [信件](../frontend/src/companion/letters.mjs) |
| 改时光册的记录、检索和周期计算 | [journal.mjs](../frontend/src/companion/journal.mjs) | [album.mjs](../frontend/src/companion/album.mjs) · [controls.mjs](../frontend/src/companion/controls.mjs) |
| 改心动剧情或翻牌游戏 | [spring.mjs](../frontend/src/companion/spring.mjs) | [pairs.mjs](../frontend/src/companion/pairs.mjs) |
| 改服务端自动回顾 | [calendar_reviews.py](../backend/services/calendar_reviews.py) | [任务的启动与停止](../backend/main.py) |
| 离线页构建与图片 | [build_demo.py](../tools/build_demo.py) | [高清图集](../frontend/public/) · [轻量图集](../tools/lite/) |
| 可选的本机模型服务 | [start_ai.py](../launcher/start_ai.py) | [环境变量模板](../launcher/ai.env.example) |
| 完整版聊天请求 | [前端 API](../frontend/src/services/api.ts) | [聊天路由](../backend/api/chat.py) · [后端引擎说明](../backend/README.md) |

## 修改与构建

在有 `docker-compose.yml` 的项目根目录运行以下命令。

```bash
python tools/build_demo.py
```

构建脚本会写入 [offline/](../offline/)，生成 `Qingxi_v10.html` 和 `Qingxi_v10_lite.html`。直接编辑 HTML 的改动会在下次构建时丢失。加入新模块或样式表时，同时更新构建脚本的模块顺序或样式列表，并检查 Next.js 入口。切换图片素材时，高清 PNG 与轻量 WebP 应保持同样的 3 × 2 排列。

### 如何修改「记下」指令

1. 打开 [core.mjs](../frontend/src/companion/core.mjs) 中的 `reply`，找到指令分流。
2. [journal.mjs](../frontend/src/companion/journal.mjs) 中的 `cardTurn` 处理输入，`storeCard` 校验内容，`timeline` 决定哪些记录能进入时间轴。
3. 修改后运行 `node tests/journal.mjs`，重新构建离线页，再运行 `node tests/journal.cjs`。后者会检查私密卡、导入和回顾下载。

## 如何检查改动

- 使用 Node.js 22.18 或更高版本运行 `.mjs` 测试。`tests/api.mjs` 会读取 TypeScript 模块。
- `tests/test_lite.py` 只需 Python 标准库。`tests/test_chat.py` 使用 SQLAlchemy 2、内存 SQLite 和模拟模型，回滚测试会主动模拟一次模型故障。
- 浏览器测试需要可加载的 Playwright 和 Chromium。可设置 `CHROME_PATH` 指向本机 Chrome。先运行上面的构建命令。
- `docker compose config --quiet` 需要先在根目录设置数据库变量，步骤见[部署说明](setup.md#docker)。此命令只校验配置，不启动服务。

```bash
node tests/compare.mjs
node tests/lantern.mjs
node tests/rail.mjs
node tests/cabin.mjs
node tests/library.mjs
node tests/recall.mjs
node tests/releases.cjs
node tests/voyage.mjs
node tests/voyage.cjs
node tests/story.mjs
node tests/daily.mjs
node tests/cast.mjs
node tests/journal.mjs
node tests/api.mjs
python -X utf8 tests/test_lite.py
python -X utf8 tests/test_chat.py
python -m compileall -q backend launcher
docker compose config --quiet
node tests/browser.cjs
node tests/desk.cjs
node tests/cast.cjs
node tests/journal.cjs
```

在接入真实模型或切换数据库之前，先用单独的测试数据核对服务的连通性。不要提交 `.env`、`ai.env`、个人聊天记录或导出的 JSON 备份。

## 设计沿革

[最初的升级方案](../backend/UPGRADE_PLAN.md) 记录了从 V0 到 V1 的设计思路。已发布的功能按版本收在 [CHANGELOG.md](../CHANGELOG.md)。
