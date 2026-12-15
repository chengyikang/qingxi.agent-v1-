# 青矖 · Qingxi

青矖是抱着小猫「小芽」的像素同桌。你可以和她一起自习，放学后选一条回家的路，或把今天想记住的事写进时光册。

**第一次来，推荐 V5**　[下载轻量版 · 526 KB](https://github.com/chengyikang/qingxi.agent-v1-/raw/refs/heads/qingxi-v5/offline/Qingxi_v5_lite.html)　·　[下载高清版 · 12 MB](https://github.com/chengyikang/qingxi.agent-v1-/raw/refs/heads/qingxi-v5/offline/Qingxi_v5.html)　·　[查看 V5 源码](https://github.com/chengyikang/qingxi.agent-v1-/tree/qingxi-v5)

任选一个 HTML 文件，用 Chrome 或 Edge 打开。如果浏览器显示源码，右键点击下载链接并选「链接另存为」。离线聊天使用本地规则，无需账号或 API 密钥。想接入大模型，请看 [模型配置与部署](https://github.com/chengyikang/qingxi.agent-v1-/blob/qingxi-v5/docs/setup.md)。

<img src="docs/images/v5.jpg" alt="青矖 V5 实际界面，左侧可以切换六种性格，右侧是聊天和自习室入口" width="680">

## 选哪个版本？

| 版本 | 可以体验什么 | 从这里开始 |
| --- | --- | --- |
| **[V5 · 当前版本](https://github.com/chengyikang/qingxi.agent-v1-/tree/qingxi-v5)** | 在 V4 上增加时光册、周月年回顾、可选心动故事和翻牌游戏 | [玩法](https://github.com/chengyikang/qingxi.agent-v1-/blob/qingxi-v5/docs/play.md) · [源码 ZIP](https://github.com/chengyikang/qingxi.agent-v1-/archive/refs/heads/qingxi-v5.zip) |
| [V4 · 同桌](https://github.com/chengyikang/qingxi.agent-v1-/tree/qingxi-v4) | 六种性格、校园选择故事、自习室、约定和明信片 | [轻量版](https://github.com/chengyikang/qingxi.agent-v1-/raw/refs/heads/qingxi-v4/offline/Qingxi_v4_lite.html) · [高清版](https://github.com/chengyikang/qingxi.agent-v1-/raw/refs/heads/qingxi-v4/offline/Qingxi_v4.html) · [源码 ZIP](https://github.com/chengyikang/qingxi.agent-v1-/archive/refs/heads/qingxi-v4.zip) |
| [V1 · 原型](docs/V1.md) | 早期的聊天、信任系统、记忆与画像服务 | [原版说明](docs/V1.md) · [升级方案](backend/UPGRADE_PLAN.md) |

**当前分支 `main` 保留 V1 源码。** 直接在本页点 Code → Download ZIP 会得到 V1。要开发最新版，请用上表的 V5 源码包，或运行下面的命令。

```bash
git clone --branch qingxi-v5 --single-branch https://github.com/chengyikang/qingxi.agent-v1-.git qingxi
```

[按功能查找源码](https://github.com/chengyikang/qingxi.agent-v1-/blob/qingxi-v5/docs/development.md)　·　[版本更新记录](https://github.com/chengyikang/qingxi.agent-v1-/blob/qingxi-v5/CHANGELOG.md)　·　[查看 V4 与 V5 的差异](https://github.com/chengyikang/qingxi.agent-v1-/compare/qingxi-v4..qingxi-v5)

## 换版本前先保存进度

在旧版齿轮菜单导出 JSON，再到 V5 导入。V5 可读取 V2 至 V4 的本地存档。V1 的服务器数据单独保存。备份是明文，请勿上传到公开仓库。

## License

MIT
