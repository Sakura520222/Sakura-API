# Sakura-API

Sakura-API 是自托管的 AI API 聚合网关。它将模型服务商和兼容网关接入统一的 API，提供渠道路由、令牌管理、限流、用量统计、计费与管理控制台。项目由 CherrySakura0321 独立维护，源自 QuantumNous 的 New API。

[English](README.en.md) · [简体中文](README.zh_CN.md) · [繁體中文](README.zh_TW.md) · [日本語](README.ja.md) · [Français](README.fr.md)

## 本地运行

安装 Docker 和 Compose，在仓库根目录执行：

```sh
docker compose up -d --build
docker compose logs -f new-api
```

打开 [本地控制台](http://localhost:3000)，完成初始化并创建管理员。添加服务商渠道后，在控制台创建 API 令牌。将客户端的服务地址设为 `http://localhost:3000/v1`，再选择渠道已启用的模型。

```sh
curl http://localhost:3000/v1/models -H "Authorization: Bearer $SAKURA_API_KEY"
```

示例 Compose 使用 PostgreSQL 和 Redis。公开部署前，请更换示例密码，使用 HTTPS，并保留 `data`、`logs` 和数据库卷的备份。现有部署迁移时，沿用原有数据库、挂载目录和密钥配置，先备份数据，再在测试环境验证启动与请求转发。

## GitHub 构建与发行

- `main` 的推送和目标为 `main` 的拉取请求运行 Go 检查、测试及 Web 生产构建。
- 手动运行 **Build and prepare release** 可验证选定分支，并下载 Linux amd64/arm64、macOS arm64、Windows amd64 的压缩包与 `SHA256SUMS`。同一次运行会在两种 Linux 架构上构建 Docker 镜像并检查网关启动。
- 推送 `vX.Y.Z` 或 `vX.Y.Z-rc.N` 格式的版本标签后，构建链将版本镜像发布到 `ghcr.io/cherrysakura0321/sakura-api`，并为该标签准备 GitHub Release 草稿。安装包包含许可与署名文件。Windows 桌面安装包另由 **Build Electron App** 手动生成。
- 如果已有版本标签尚未生成 Release 草稿，可在 GitHub Actions 中选中该标签并启用 **publish** 手动运行同一工作流。
- 发行后，从 [Releases](https://github.com/CherrySakura0321/Sakura-API/releases) 选定版本。容器部署可将 `SAKURA_API_IMAGE` 设为对应的 `ghcr.io/cherrysakura0321/sakura-api:<版本标签>`，先执行 `docker compose pull new-api`，再执行 `docker compose up -d --no-build`。独立程序解压校验后运行 `sakura-api` 或 `sakura-api.exe`。

## 开发与接口

- Web 开发使用 Bun，Go 版本以相应模块的 `go.mod` 为准。在仓库根目录执行 `make dev` 启动开发服务，或执行 `make build-web` 生成 Web 产物后运行 `go run .`。
- [网关 OpenAPI](docs/openapi/relay.json) · [管理接口 OpenAPI](docs/openapi/api.json) · [鉴权与会话](docs/authentication.md)
- [渠道额外设置](docs/channel/other_setting.md) · [任务插件契约](docs/plugin-api/README.md) · [桌面应用](electron/README.md) · [宝塔面板部署](docs/installation/BT.md)
- [开发规范](AGENTS.md) · [问题反馈](https://github.com/CherrySakura0321/Sakura-API/issues)

## 许可证与来源

Sakura-API 采用 AGPL-3.0。上游为 QuantumNous 的 [New API](https://github.com/QuantumNous/new-api)，其项目历史另包含 [One API](https://github.com/songquanpeng/one-api)。发布或修改时须保留项目许可、原项目链接，以及下列原文署名。具体条款见 [LICENSE](LICENSE)、[NOTICE](NOTICE) 与[第三方许可](THIRD-PARTY-LICENSES.md)。

> Frontend design and development by New API contributors.
