# AGENTS.md — API 聚合网关开发规范

本项目基于 QuantumNous 维护的 [new-api](https://github.com/QuantumNous/new-api)，由 [Sakura520222/new-api](https://github.com/Sakura520222/new-api) 独立维护，发展为自有的 API 聚合网关。项目覆盖多模型接入、统一协议转发、渠道和密钥管理、鉴权、限流、用量统计、计费与管理控制台。

## 项目维护

- `origin` 指向本 Fork，`upstream` 指向 `QuantumNous/new-api`。处理议题、PR 和发布前先确认目标仓库与分支。本仓库独立维护路线和发布节奏。引入上游变更时先审查差异，按需整合，并验证本仓库扩展与现有部署的兼容性。
- 保留现有 `new-api` 与 `QuantumNous` 的标识、品牌、署名和元数据。按声明保留原项目的可见链接和 `Frontend design and development by New API contributors.` 署名，并准确标明本 Fork 的修改。[LICENSE](LICENSE)、[NOTICE](NOTICE)、[第三方许可声明](THIRD-PARTY-LICENSES.md)
- 产品命名、部署域名与发行方案由维护者确定。变更公开 API、配置、数据结构或插件契约时，评估已有客户端与部署的升级路径，记录有意引入的兼容性变化。
- 只处理任务范围内的改动，保留工作区已有修改与部署配置。按用户授权提交、推送、合并、发布或部署，交付时说明实际完成的步骤和验证结果。

## 开工前阅读

<!-- CODEGRAPH_START -->
### CodeGraph

仓库根目录存在 `.codegraph/` 时，理解或定位代码应先使用 MCP 的 `codegraph_explore`。工具延迟加载时先按名称查找，也可运行 `codegraph explore "<符号、文件名或问题>"`。没有索引时，使用 `rg` 和文件读取工具。
<!-- CODEGRAPH_END -->

### 按任务范围加载规范

| 任务范围 | 必读内容 |
| --- | --- |
| `web/` | [前端开发规范](web/AGENTS.md)。涉及 UI 实现或修改时，再读 [shadcn-ui](.agents/skills/shadcn-ui/SKILL.md)。涉及文案、语言文件或翻译键时，先读 [i18n-translate](.agents/skills/i18n-translate/SKILL.md)。 |
| 计费 | 在计划、实现或审查前，用文件读取工具完整读取[计费规则](.agents/rules/billing.md)。触发范围见下文。 |
| JavaScript 任务插件、宿主 API 或运行时 | 在实现、修改或审查前读 [Task Plugin API v1](pluginkit/v1.md)，包含描述与翻译规范。修改契约时同步检查 `pluginkit/v1.schema.json` 和 `pluginkit/v1.d.ts`。 |
| 认证或授权 | 在实现、修改或审查前阅读本文件的安全要求和适用的 OWASP 指南。 |
| 向上游提交议题或 PR | 按本文末尾的上游投稿流程处理。 |

### 计费规则的触发范围

遇到下列任一情形，须完整读取[计费规则](.agents/rules/billing.md)。

- 修改 `pkg/billingexpr/`、`setting/billing_setting/`、`common/quota_math.go`、`types/price_data.go`、`relay/request_billing.go`、`relay/image_handler.go`、`relay/relay_task.go`、`relay/helper/price.go`、`relay/helper/billing_expr_request.go` 或 `relay/helper/valid_request.go`。
- 修改 `service/quota.go`、`service/text_quota.go`、`service/image_billing.go`、`service/tiered_settle.go`、`service/task_billing.go`、`service/responses_usage.go`、`service/log_info_generate.go` 的计费部分、`model/pricing*.go`、`model/model_pricing*.go`，或 `relay/common/relay_info.go` 中的计费字段与方法（`PriceData`、`TieredBillingSnapshot`、`BillingImageCount`、`UpdateImageCount`）。
- 读取或写入 `PriceData`、`OtherRatios`、额度预扣、结算、退款或消费日志中的计费字段。
- 从上游普通响应或流式响应提取 `Usage` 或其他计费用量，例如图片张数、生成时长、token 数和任务扣费量。
- 校验、限制或转发影响计费倍率的入参，例如 `n`、`max_tokens` 系列、时长、分辨率、质量或批量数。直通请求与 multipart 请求也适用。
- 新增或修改模型价格、任务插件 `usageSchema` 或 `usageProfiles[].schema` 中的数值型计费字段。

## 架构与模块边界

| 路径 | 职责 |
| --- | --- |
| `router/`、`middleware/`、`controller/`、`service/`、`model/`、`relay/` | Go 网关主模块，负责管理 API、鉴权、上游转发、计费和后台任务。使用 Gin、GORM v2，缓存支持 Redis 与内存缓存。 |
| `relaykit/` | 独立 Go 模块，负责协议 DTO 和转换，传输、认证、数据库访问和计费由宿主处理。 |
| `tokenkit/` | 独立 Go 模块，负责文本和图像的 token 统计及估算。请求解析、文件加载和计费由宿主处理。 |
| `pluginkit/` | 独立 Go 模块，提供插件 API v1 契约、工具与 moejs 执行层。宿主通过 `pluginkit.Configure` 注入配置。 |
| `pkg/jsplugin/`、`plugins/tasks/` | 宿主侧维护插件注册、路由、CLI 和兼容导出。JS 任务插件接入宿主轮询与结算。 |
| `web/`、`electron/` | 管理控制台与桌面应用。Web 使用 React、TypeScript、Rsbuild、TanStack、Zustand、Base UI 和 Tailwind CSS。 |

- Go 版本以各模块的 `go.mod` 为准，前端脚本与依赖以 `web/package.json` 为准。前端统一优先使用 Bun。
- `relaykit/`、`tokenkit/`、`pluginkit/` 均须独立构建，禁止依赖主模块的包、配置、生成文件或 workspace 接线。`tokenkit/` 不依赖 `relaykit/`，`pluginkit/` 可以依赖 `relaykit/`。
- 影响独立模块及其公开 API 的改动，须分别进入受影响的模块目录，在 `GOWORK=off` 环境下执行 `go build ./...` 并运行相关测试。

## 后端开发

### Go 与 JSON

- 优先复用现有业务逻辑。使用早返回和清晰的局部变量，尽量减少嵌套。只有在复用、接口回调、公共 API、测试夹具或可独立验证的复杂业务逻辑确有需要时才提取函数，让函数名表达业务含义。
- 新增和修改的代码使用 `any`。固定次数、遍历下标优先使用 `range`。一次性遍历拆分结果可用 `strings.SplitSeq` 或 `bytes.SplitSeq`。拆分首个分隔符或裁剪前后缀，优先使用 `strings.Cut`、`CutPrefix`、`CutSuffix`。
- 优先用 `slices.Contains`、`slices.ContainsFunc`、`slices.Sort` 和 `maps.Copy` 表达常见操作。浅拷贝保留 nil 与空映射的差异及覆盖顺序。简单边界可用 `min` / `max`，配额仍须校验溢出和转换。循环中多次拼接字符串使用 `strings.Builder`。
- 静态已知类型用 `reflect.TypeFor[T]()`，指针类型用 `reflect.Pointer`。协程生命周期和 panic 约定相容时，优先用 `sync.WaitGroup.Go`，保留现有恢复逻辑。移除只为兼容旧版 Go 循环捕获的副本，保留实际需要的快照。
- 主模块的 JSON 编解码统一走 `common/json.go`，使用 `common.Marshal`、`common.Unmarshal`、`common.UnmarshalJsonStr`、`common.DecodeJson` 和 `common.GetJsonType`。业务代码可引用 `json.RawMessage`、`json.Number` 等类型，直接调用编码器限于编解码实现。
- `relaykit/` 使用 `relaykit/relayconvert/kitutil/json.go` 的封装，`pluginkit/` 使用模块内 `json.go` 的封装。整理结构体标签前先确认序列化行为相同。对修改的 Go 文件运行 `gofmt` 并清理无用导入。

### 协议转发与插件

- 新增渠道时确认上游是否支持 `StreamOptions`，支持时加入 `streamSupportedChannels`。
- 从客户端 JSON 解析后再发往上游的请求 DTO，所有可选标量都使用指针与 `omitempty`。缺失字段以 `nil` 表示并省略，显式传入的 `0`、`0.0`、`false` 原样转发。
- 协议转换、鉴权、请求发送与结算遵守现有模块边界。变更上游协议时，结合实际入口验证适用的普通响应、流式响应、异常响应和用量语义。
- 任务插件的数值型计费字段用于界面中的价格输入。`description` 写「计费对象 + 单价」，例如 `Image generation unit price` / `图片生成单价`，字段值仍表示用量。单位放在 `unit`。协议限制、用量来源、默认值、估算和结算细节放在代码注释或技术规范中。
- 插件描述应简短、各语言语义一致，不写具体价格和句末标点。动作、布尔值和枚举条件遵循 [Task Plugin API v1](pluginkit/v1.md) 的写法。提交前单独核对元数据措辞。

### 数据库

主库同时支持 SQLite、MySQL ≥ 5.7.8 和 PostgreSQL ≥ 9.6。独立配置的日志库还支持 ClickHouse。

- 优先使用 GORM 查询和主键生成。`model/` 中通过 GORM 构造的标准 `SELECT ... FOR UPDATE` 必须走 `lockForUpdate(tx)`，由它在 SQLite 跳过该句式。数据库专用锁语义可在明确的方言分支使用原生 SQL，并为各受支持的数据库提供回退。
- 编写原生 SQL 时使用 `commonGroupCol` / `commonKeyCol` 处理保留列名，使用 `commonTrueVal` / `commonFalseVal` 表示布尔值，用 `common.UsingMainDatabase(...)` / `common.UsingLogDatabase(...)` 选择方言。处理引号、DDL 和列类型差异，专用 JSON 列类型须提供 `TEXT` 回退。SQLite 新增列使用 `ALTER TABLE ... ADD COLUMN`。
- 已由业务逻辑保证的布尔默认值，继续由请求或模型归一化、钩子、构造函数或服务层处理。调整 GORM 默认值前验证各方言的 `AutoMigrate` 行为。
- 影响数据库行为的变更，包括 GORM / 驱动、连接和 DSN、预编译语句、模型标签、迁移、索引、约束、序列化、SQL、事务及行锁，必须在真实的 SQLite、MySQL 和 PostgreSQL 上验证。依赖特定版本行为时覆盖最低支持版本。把 GORM 核心与各方言驱动作为一组检查上游兼容性并执行验证。
- 迁移须覆盖全新数据库及由最近发布版本创建的代表性数据库。至少执行两次启动或迁移，检查幂等性及既有数据、索引、约束和唯一性。涉及日志库路径时加测独立日志库。
- 在交付说明或 PR 中记录实际版本、命令和结果。验证受阻时写明缺失的数据库及原因，兼容性结论以已完成的跨库验证为准。

### 认证与授权

- 注册、登录、会话、密码及找回、邮件验证、MFA、Passkey、OAuth/OIDC、账户绑定、JWT、API 凭据和敏感操作再认证，均须遵循最新稳定版 [OWASP ASVS](https://owasp.org/www-project-application-security-verification-standard/) 和相关[安全指南](https://cheatsheetseries.owasp.org/)。先读[认证指南](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)与[会话管理指南](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)，再按涉及机制阅读密码存储、密码找回、MFA、OAuth 或 CSRF 指南。
- 明确适用控制并在服务端落实。按场景覆盖凭据存储与传输、账户枚举与暴力尝试防护、CSRF、防重放、挑战过期和单次使用、协议校验、会话轮换和失效、敏感操作再认证。替代登录和恢复流程保持所需的认证强度。授权遵循既有 Casbin 策略与 `service/authz/` 的边界。
- 审计事件记录足以排查故障的非敏感上下文。禁止写入密码、验证码、恢复码、私钥和可用的会话或认证令牌。
- 用针对性的回归测试验证适用的失败、过期、重放及权限绕过防护。在交付说明或 PR 中记录参考指南、采用的 ASVS 版本和条款编号、测试结果与尚未验证的控制点。

## 前端与国际化

- 新增或修改 UI 前，查找 `web/src/components/` 和对应业务模块的既有实现与调用点。优先复用、组合或兼容扩展共享业务组件，如 `CopyButton` 和 `ConfirmDialog`。需要新增通用实现时，在交付说明或 PR 中写明现有候选组件及具体能力缺口。
- 检查对应的前端规范与脚本。在 `web/` 使用 `bun install`、`bun run dev`、`bun run build`、`bun run typecheck`、`bun run lint` 和 `bun run test` 执行所需操作。
- React 中展示给用户的文案使用 `useTranslation()` 和 `t('English key')`。翻译文件位于 `web/src/i18n/locales/{lang}.json`，使用英文原文作扁平键。英文 `en` 是基准，简体中文 `zh` 为兜底，同步维护 `zh-TW`、`fr`、`ja`、`ru`、`vi`。在 `web/` 运行 `bun run i18n:sync` 检查同步。
- 常规数字与紧凑数字复用 `@/lib/format`，金额复用 `@/lib/currency`。传给 `Intl.*`、`toLocaleString`、`toLocaleDateString`、`toLocaleTimeString` 或区域感知格式化工具的界面语言，一律先经 `@/i18n/languages` 的 `toIntlLocale` 转换，保留精度和单位语义。
- 直接给 API 客户端看的错误、邮件和通知，使用 `i18n.T` 或 `i18n.Translate`，维护 `en`、`zh-CN`、`zh-TW`。
- 控制台 API 的提示使用 `common.NewMessage`、`common.ApiErrorT` 或 `common.ApiSuccessT` 生成英文源文案，并补齐七份前端翻译。持久化日志使用 `[]*common.Message`，网关写入的失败原因使用固定的英文翻译键。
- 服务器日志使用 `common.LogText`。`DEFAULT_LANGUAGE=zh-CN` 时，日志应用 `common/log_text.zh-CN.json` 中已有译文，无指定语言的后端消息也使用该默认语言。

## 验证与交付

- 从实际入口验证改动。测试应保护可观察行为、接口契约、计费不变量、数据兼容或明确回归路径。优先扩展已有测试文件，小范围功能确需新文件时集中到最多一个文件。
- 优先使用确定性的表驱动用例，明确准备数据库、请求上下文、用户组、设置及缓存状态。新增或大幅改写的 Go 测试使用 `testify/require` 做准备及必要断言，使用 `testify/assert` 做非致命的值检查。保持真实的上游和协议语义，避免为覆盖率编写随机循环、时延对比及重复断言。重构测试时保留已有回归保护。
- 根模块验证可参考 `.github/workflows/ci.yml`。仅测试后端时可沿用 CI 的前端嵌入占位文件，打包时使用实际的前端构建产物。
- 除非用户明确要求，否则不在 `docs/` 新增文件。`plugins/` 及其子目录禁止生成 README、变更日志、使用指南等文档。

## GitHub 协作

- 本 Fork 的议题与 PR 写明背景、变更范围、验证结果及遗留问题。按本仓库要求选择模板，中文 PR 模板为 `.github/PULL_REQUEST_TEMPLATE.md`，英文模板为 `.github/PULL_REQUEST_TEMPLATE/en.md`。
- 向 `QuantumNous/new-api` 投稿前，读目标仓库当前规范。使用本仓库留存的上游代理流程时，先读取 `git config user.name` 和 `git config user.email`，用 `git log` 确认是否为目标项目的历史核心开发者。禁止更改 Git 身份以满足投稿条件。
- 历史核心开发者提交议题时使用日常写法。为目标项目维护者开 PR 时按其要求使用普通模板。其他由代理提交的议题或 PR 先完成 [CHECKS.md](.agents/github/CHECKS.md) 中的全部检查，检查通过后分别用 [ISSUE.md](.agents/github/ISSUE.md) 或 [PR.md](.agents/github/PR.md) 填写完整正文。检查未通过时说明原因并暂停投稿。非历史核心开发者的上游 PR 应如实注明 AI 生成或辅助。
