# 版本记录

[返回首页](README.md) · [全部版本](https://github.com/chengyikang/qingxi.agent-v1-#readme)

## V10 · Memory on your terms

Open **时光册 → 写一张** to save a memory. In **聊天**, use **选记忆** below the composer to search by keyword or review recent entries. You can also use the current draft as the search query. Pick one card, check its source, and remove it at any point before sending. Only public-to-you cards appear. A deleted, changed or private card is automatically detached. Offline chat quotes the selected record locally. If a model is enabled, a separate confirmation shows the exact text and the one-turn scope before sending. The model may quote it in its answer. Chat history and backups can retain those answers. Server-side retrieval in the full application remains separate. **今日手记** in the study room reflects the local day, completed study, and your displayed travel keepsake. [Selection and consent](frontend/src/companion/recall.mjs).

## V9 · Story library and branching editor

Open **平行世界 → 故事工坊** for a library of six playable scripts. The original seventh-world editor remains available. Start from the sample or import its older two-ending world pack. Write one scene per line, for example `1 | The bell rings | Follow > 2 | Wait > 3`. A line with only an ID and text is an ending. Prefix an action with `?` to reveal it after inspecting the cat’s clue. The editor checks the start scene, unique IDs, destinations, reachability and cycles. PNG, JPEG or WebP artwork up to 100 KB is optional. Exported scripts include authored text and artwork but omit play progress. [Format and validation](frontend/src/companion/library.mjs).

## V8 · A shared study room

In **自习室 → 共同家园**, choose a spot by the window, shelf, desk or bed. Place a collected souvenir, swap two pieces by selecting an occupied item, or put one away without losing the letter. The lamp toggles between warm light and a starry night. Four positions and the lamp are saved. Each city counter leads back to its unfinished collection. [Room logic](frontend/src/companion/cabin.mjs).

## V7.1 · Midnight at Station Thirteen

Open **平行世界 → 十三站 → 进入循环**. Two investigations take you from 23:58 to midnight. Switch between your companion and her cat to search different places. Carry exactly one clue into the next loop, then find its counterpart before the clock strikes. Both endings remain in the case log. Closing the page resumes the current loop. [Rules and clues](frontend/src/companion/rail.mjs).

## V7 · Seven Nights in Chang’an

Select **平行世界 → 长安 → 七夜灯会**. Spend lamp oil on seven consecutive nights. A market earns oil, a school teaches residents and a bridge brings people together. Your first night changes the request on night three. Watch the oil counter before confirming a choice. Read the closing letter after night seven. Replaying this campaign leaves your V6 travel collection intact. The campaign is saved after each decision. [Story and rules](frontend/src/companion/lantern.mjs).

## V6.1 · Compare and refine personalities

Open **人格工坊** and press **记为对照** to freeze a trial reply. Change any of the eight rows, then use **换一句** to preview both sets in the same situation. The comparison remains local to that dialog. Lock individual rows to protect them from preset resets and card imports. The adjustment log stores up to 12 manual or confirmed changes per preset. Restore a prior profile or erase the log without losing chat.

## V6 · Parallel Letters · 2026-12-15

- Added a personality workshop with eight choices per preset, four dialogue previews, editable names, consent prompts and portable cards.
- Added six travel outfits, three fantasy and three alternate-history stories, 30 follow-up puzzles, collectible letters and a two-ending world editor.
- Connected a selected travel keepsake to the study room and offline chat. Added a separate V6 save namespace and a reader for V2–V5 exports.
- Kept offline builds self-contained. Optional model paths validate eight numeric preferences. The repository now has English and Chinese entry guides.

## 2026-12-15 · 目录调整

- 两个单文件成品移至 [offline/](offline/)，玩法与立绘保持不变。更新前请在旧文件导出存档。
- 模型启动器移至 [launcher/](launcher/)，从根目录运行 `python -m launcher.start_ai`，仍读取根目录的 `ai.env`。
- [玩法](docs/play.md)、[部署](docs/setup.md)、[源码索引](docs/development.md) 分开维护。

## 青矖 · 同桌 V5 · 2026-12-15

- 增加时光册、六类记忆卡、逐句导入、隐私开关、时间轴和带原始记录的周月年回顾。
- 完整版按日核对上个完整周期，生成按账号隔离的洞察与回顾，不使用模型或原始聊天正文。
- 心动模式可选，新增六段校园互动、十二种结尾和回忆簿重读。放学后可以玩小芽翻翻乐。
- 支持 V2 至 V4 进度迁移，保留两种离线页与原模型入口。

## 4.0.0 · 青矖与小芽

- 青矖的形象改为抱着小芽的少女。六种性格各有三张立绘，切换前可以预览完整互动。
- 增加傲娇、三无、元气，扩展慢热、好奇、俏皮。各自拥有互动进展、日常台词和回忆簿片段。
- 保留旧版小猫图标、自习室、六章校园故事、约定和存档。支持读入 V2、V3、V4 的备份。
- 轻量模型与完整版均支持六种性格和三个互动阶段。新增角色与浏览器测试。

## 3.0.0 · 同桌

- 增加自习室、三种像素场景、可选雨声、计时恢复、心情记录和七天回顾。
- 支持聊天约定、改期、完成记录与本地回想。
- 增加 18 件书桌纪念物、三封随选择变化的来信和 PNG 明信片。
- 读取 V2 备份，另存为 V3。检测同一存档在其他窗口中的更新。
- 新增 Python 标准库本机启动方式，独立于 Docker。模型对话每次手动启用，默认关闭。
- 补充 V3 存档、计时、来信、浏览器操作和模拟模型测试。

## 2.0.0 · 放学后

- 新增像素伙伴、三种性格、三种聊天方式、六章校园选择、三种结局和回忆簿。
- 新增可单文件运行的离线版。允许导出、导入及清除本地存档，区分服务端账号。
- 修正旧用户 ID 字段不一致、断网重建账号、历史记录循环请求、信任阶段和数据面板字段不匹配。
- 去除模型上下文中的重复输入。按用户发言计数触发记忆提取，失败时回滚聊天事务并保留输入草稿。
- 接通 PDF 与 DOCX 文字读取路径，调整用户首次导入时的画像创建流程和资料使用提示。
- 补充 Docker 构建的 public 目录，修正 CORS 格式和容器代理地址。保留原有次级页面。

## QingXi.agent V1 - 修复版本

### 修复内容

#### 1. Frontend Dockerfile - npm镜像加速
- npm install 和 npm run build 前添加淘宝镜像源
- 解决国内环境 npm install 超时问题（1131s -> 预计60s内）

#### 2. 完整项目文件（107个源文件）
- 后端 engines 模块：companion / insight / life_import / life_memory / life_parser / persona / reflection / relationship
- 后端 API 路由：含 insight / life_import / life_profile / persona / reflection / relationship / timeline
- 前端页面：import / insight / reflection / timeline
- 前端组件：InsightCard / PersonaPanel / ReflectionView / TimelineView
- 工具：kaomoji 颜文字系统

### 部署
```powershell
cd Qingxi.agent_v1
docker compose up -d --build
```
