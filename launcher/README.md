# V7.1 · 本机模型启动器

[返回 V6 首页](../README.md) · [模型配置与常见问题](../docs/setup.md)

需要 Python 3.10 或以上版本，请先解压[整个源码包](https://github.com/chengyikang/qingxi.agent-v1-/archive/refs/heads/qingxi-v7.1.zip)，保留 `backend/` 和 `offline/`。

- Windows 用户可以双击 [Start_AI.cmd](Start_AI.cmd)。
- 其他系统可在项目根目录运行 `python -m launcher.start_ai`。
- 首次运行会根据 [ai.env.example](ai.env.example) 在项目根目录生成 `ai.env`。编辑后重新启动，在聊天页确认「启用 AI」。

升级后仍读取根目录已有的 `ai.env`。不要把密钥写进示例、截图或仓库。只想体验角色和剧情时，请直接使用[离线版](../offline/)。
