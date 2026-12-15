# 青矖 · 平行来信 V9

[English](README.md) · [试玩](offline/)　/　[玩法与迁移](docs/play.md)　/　[接入模型](docs/setup.md)　/　[开发索引](docs/development.md)　/　[后续计划](docs/roadmap.md)　/　[更新记录](CHANGELOG.md)

她在校园里是你的同桌，在长安是掌灯人，在鲸背上的浮岛之间是领航员。给她和猫起个名字，选一种相处方式，再一起决定长安的最后一盏灯该挂在哪里。

<img src="tools/lite/qingxi-worlds.webp" alt="六套旅行立绘。上排为云鲸邮局、零点十三站、借梦书店，下排为长安夜驿、汴京早报、万里海图局" width="720">

## V9 · Story library and branching editor

「平行世界 → 故事工坊」支持六份独立剧本、条件选项、自带小图、读档续玩和 JSON 交换。旧版第七世界保留，旧世界包也可以导入工坊。保存前会检查缺失节点、重复编号、循环和无法到达的章节。

## V8 · A shared study room

打开「自习室 → 共同家园」，在窗边、书架、桌角和床头摆放旅行纪念物。支持换位、收起、读信、点灯和各城收集进度。房间布置会保存。

## V7.1 · Midnight at Station Thirteen

在「平行世界 → 十三站 → 进入循环」切换两种视角。每轮调查两次，午夜只保留一件证物。找到它在另一种视角中的对应线索，解锁两种结局。

## V7 · Seven Nights in Chang’an

在「平行世界 → 长安 → 七夜灯会」经营七个夜晚。首夜决定第三夜的委托，灯油、识字人数和街坊往来共同影响结局。长篇和原来的短篇分别保存。

## V6.1 · Compare and refine personalities

人格工坊里可以保留一份对照，用相同情境试聊两套设定。点每行的小锁保护该项，恢复预设、调整记录和导入人格卡都会尊重锁定。每套人格保存最近 12 次修改，可以恢复或清空。

## 第一次打开

1. 解压整个项目，进入 [offline](offline/) 文件夹。双击 [Qingxi_v9_lite.html](offline/Qingxi_v9_lite.html) 或 [Qingxi_v9.html](offline/Qingxi_v9.html)。可以单独复制一个 HTML，用 Chrome 或 Edge 打开。
2. 在「人格工坊」改名并试聊。用「换性格」切换校园预设，每套人格分别保留八项微调。
3. 打开「平行世界 → 长安」。把决策调成「求证」，选第三条路。第二幕可以点小猫找提示。通关后按「带回书桌」，回本地聊天发送「读读回信」。

**有旧存档时**，先回原版右上角齿轮导出 JSON，再到 V6 齿轮导入。整份备份含明文聊天或个人记录。分享创意时，请使用人格工坊或世界编辑器里的专用导出。

## 保留的 V6 玩法

| 入口 | 可以做的事 |
| --- | --- |
| 人格工坊 | 给搭档和猫起名、四段试聊、八项微调、按明确反馈建议改变陪伴习惯、锁定与撤销、人格卡导入导出 |
| 旅行衣橱 | 六套旅行立绘，随世界切换或锁定一套。可以给世界和服装起名 |
| 平行世界 | 三个异世界、三个架空历史世界，各五条路线，每条有独立的第二幕任务和回信 |
| 旅行收藏 | 收集 30 件内置纪念物，重读旧信。走遍六城、集齐全套时出现不同的纪念信 |
| 创造第七个世界 | 写自己的双结局故事，选用现有插画，导入或导出世界包 |
| 自习室 | 在书桌上摆一件旅行纪念物，点击摆件读信。搭档也有自己的小计划，每三轮自习合成一册 |

V5 的校园故事、六种角色互动、约定、心情、自习、翻牌、时光册和可选心动模式继续保留。离线回复采用本地规则和预写文本。自由问答需要配置模型，剧情和收藏在本地运行。

## 按用途找文件

| 想做什么 | 去哪里 |
| --- | --- |
| 直接玩 | [offline/](offline/) 只放可直接运行的成品与说明 |
| 改角色和剧情 | [frontend/src/companion/](frontend/src/companion/) 存放按职责分开的模块，[开发索引](docs/development.md) 说明各文件用途 |
| 修改后生成成品 | 在项目根目录运行 `python tools/build_demo.py`。离线 HTML 是生成文件，下一次构建会覆盖它们 |
| 接入本地模型或自己的 API | [launcher/](launcher/) 和 [配置步骤](docs/setup.md) |
| 建立完整服务 | [backend/](backend/) 和 [Docker 说明](docs/setup.md#docker) |
| 运行检查 | [tests/](tests/) 和 [测试说明](docs/development.md) |

[旧版 V5](https://github.com/chengyikang/qingxi.agent-v1-/tree/qingxi-v5) · [原始后端方案](backend/UPGRADE_PLAN.md)

## License

MIT
