# V4 · 启动与配置

[返回首页](../README.md) · [玩法与存档](play.md) · [开发指南](development.md)

首次使用请下载并完整解压 [V4 源码 ZIP](https://github.com/chengyikang/qingxi.agent-v1-/archive/refs/heads/qingxi-v4.zip)。下文的项目根目录指包含 `docker-compose.yml` 的目录。**本机启动器使用 `ai.env`，Docker 使用 `.env`**。这两个文件都只保留在本机。

| 方式 | 入口 | 对话与数据 |
| --- | --- | --- |
| 离线单文件 | `offline/Qingxi_v4.html` | 本地规则，聊天页不发网络请求 |
| 本机模型版 | `launcher/Start_AI.cmd` 或 `python -m launcher.start_ai` | 默认本地回复。手动启用后可自由聊天，浏览器保存进度 |
| 完整版 | Docker Compose | 复用 Next.js、FastAPI 和 PostgreSQL，包含服务器记忆、画像、时间轴和资料导入 |

模型对话可能产生费用。自动识别「明天问我……」「记住……」「上次学了多久」等句式是本地回复功能。在模型对话中，请用「＋约定」和消息旁的书签来保存信息。自习、校园选择、写约定和下载明信片本身不调用模型。

## 本机模型启动器

需要 Python 3.10 或更高版本，无需额外依赖。Windows 下双击 `launcher/Start_AI.cmd`，也可以在解压目录运行 `python -m launcher.start_ai`。

1. 首次运行会在项目根目录生成 `ai.env` 并退出。用文本编辑器打开，设置 `LLM_PROVIDER=openai` 或 `deepseek`，填写对应的 `LLM_API_KEY`。预设沿用项目里的模型名，也可以在 `LLM_MODEL` 指定可用模型。
2. 若使用兼容 Chat Completions 的其他服务，设 `LLM_PROVIDER=custom`，填写 `LLM_BASE_URL`、`LLM_MODEL` 和服务所需密钥。地址填写到接口基础路径，程序会加上 `/chat/completions`。仅回环地址允许 HTTP 和空密钥。不要将密钥填写在页面或地址里，分享项目时请排除 `ai.env` 和 `.env`。
3. 保存后再次运行，浏览器会打开 [本机青矖](http://127.0.0.1:8765/)。手动打开时也请保持相同地址。点击右上角「启用 AI」并确认，发送新消息才会请求模型。窗口需保持运行。修改配置后按 Ctrl+C 停止并重启。
4. 本机启动器发给模型的内容包括本次输入、当前性格、互动阶段和语气对应的提示，以及本次开启后最近六轮成功对话。旧聊天、便签和约定不会自动附上。点击「AI 对话」关闭或刷新页面会清空这段模型上下文，已显示的对话仍留在本机存档。失败时会保留输入草稿，不会自动重试。
5. 若请求失败，请检查配置、模型名、网络和服务可用性。此服务仅面向本机单用户，勿转发端口或发布到公网。

<a id="docker"></a>

## 完整版部署

准备 Docker Desktop 并启动 Linux 容器引擎。在项目根目录打开 PowerShell。首次运行时执行下方命令，已有配置时直接编辑已有的 .env。

```powershell
if (-not (Test-Path -LiteralPath .env)) { Copy-Item -LiteralPath .env.example -Destination .env }
```

先在本地 .env 中填写 POSTGRES_USER 和 POSTGRES_PASSWORD。首次安装请自行设置数据库账号和独立的随机密码。复用旧数据卷时请填写原账号和原密码，修改 .env 不会重置已有数据库的密码。不要提交 .env 文件。离线版和本机模型版无需配置数据库。

在 .env 中填写 LLM_PROVIDER 和 LLM_API_KEY。默认提供商为 openai，可改用 deepseek 等已有预设。使用自定义兼容接口时设 LLM_PROVIDER=custom，同时配置 LLM_BASE_URL 和 LLM_MODEL。密钥只填在后端配置中。保存后运行以下命令，首次构建需要联网下载依赖。

```powershell
docker compose up --build -d
docker compose ps
```

浏览器打开 [青矖](http://localhost:3000)，可用 [后端健康检查](http://localhost:8000/health) 检查服务进程。健康检查不验证密钥。发送一条测试消息，再刷新确认记录可读。若失败，运行 `docker compose logs --tail 60 backend` 检查服务，修正配置后重新执行启动命令。用 `docker compose stop` 停止服务。

保留 V1 数据时，先备份原数据库与 .env，沿用原 Compose 项目名和数据库卷，并在同一浏览器、同一访问地址打开页面。新目录默认可能使用新的 Compose 卷。本包不含历史数据，也不会自动迁移其他项目的数据库。V4 继续沿用原有数据库结构，请一并更新前后端以使用六种性格。

## 模型与数据

- 完整版会向所选模型发送消息、近期上下文、相关记忆与画像等信息。导入文本和文件也可能将部分内容交给模型分析。仅使用获准的资料，先去掉敏感信息。扫描件没有 OCR，长文沿用 V1 的截断和抽样逻辑。
- 每条成功的常规聊天调用一次回复模型，每五轮额外尝试提取记忆，每二十轮还会尝试更新画像。模型调用可能收费。剧情本身不调用模型。
- 默认按关键词重合、重要性和置信度检索 SQL 记忆，聊天最多带入六条。可选的 Chroma 向量写入默认关闭，需要时在 .env 里设 ENABLE_VECTOR_INDEX=true。启用时可能下载嵌入模型，旧向量库不会随本地清除操作删除。
- 默契显示值为当前聊天分数加本轮已完成章节数乘 8，最高 1000。故事不会改写服务器信任分。聊天方式、性格和互动阶段会进入模型提示，昵称仅用于本地显示。
- 面向单人本机使用。V1 以浏览器用户 ID 区分数据，没有登录鉴权。Compose 端口已限定到回环地址。请勿直接发布到公网或在不可信的共享环境运行。

## 找不到页面或进度？

- 只看到源码或角色预览时，请[下载离线文件](../offline/)后打开。
- 启动器无法读取页面时，检查 `offline/Qingxi_v4.html` 是否存在。缺失时请在根目录运行 `python tools/build_demo.py`。
- Docker 报数据库变量缺失时，确认编辑的是根目录 `.env`，而且已经填写 `POSTGRES_USER` 和 `POSTGRES_PASSWORD`。
- 换文件后没有进度时，请在原页面导出旧存档，再按[存档说明](play.md#存档和计时)迁移。
