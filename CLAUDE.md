# CLAUDE.md — Claude Code 工作入口

本项目基于 QuantumNous 维护的 new-api，由 Sakura520222/new-api 独立维护，目标是开发自有的 API 聚合网关。

每次开始会话或收到新任务时，先用 `Read` 工具完整读取仓库根目录的 [AGENTS.md](AGENTS.md)，再制定计划、修改代码、审查或回答项目问题。直接读取实际文件，`AGENTS.md` 统一维护本仓库的工程与协作约定。

- 涉及 `web/` 时，先读取 [web/AGENTS.md](web/AGENTS.md)。涉及 UI 或国际化时，继续按根目录规范读取对应技能。
- 涉及计费时，依照 `AGENTS.md` 的触发范围，在计划、实现或审查前完整读取 [.agents/rules/billing.md](.agents/rules/billing.md)。
- 涉及 JS 任务插件、认证或授权、上游投稿时，按 `AGENTS.md` 的任务范围表阅读对应规范。
