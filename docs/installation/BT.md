# 使用宝塔面板部署 Sakura-API

在宝塔的终端操作，确保主机可以运行 `docker compose version`。从 [项目仓库](https://github.com/CherrySakura0321/Sakura-API) 获取部署文件，进入仓库根目录。

## 部署选定版本

从 [Releases](https://github.com/CherrySakura0321/Sakura-API/releases) 选择版本。在根目录的 `.env` 设置 `SAKURA_API_IMAGE` 为 `ghcr.io/cherrysakura0321/sakura-api:<版本标签>`。在 `docker-compose.yml` 中统一替换 PostgreSQL 和 Redis 的示例密码及对应连接配置，再执行：

```sh
docker compose pull new-api
docker compose up -d --no-build
docker compose logs -f new-api
```

从源码构建时，可以直接执行 `docker compose up -d --build`。打开 `http://服务器地址:3000` 完成初始化。

## 域名与升级

在宝塔中为站点配置 HTTPS，并把反向代理目标设为 `http://127.0.0.1:3000`。将管理端使用的 HTTPS 来源加入 `SESSION_COOKIE_TRUSTED_URL`，再启用 `SESSION_COOKIE_SECURE=true`。会话及代理配置见[鉴权与会话](../authentication.md)。

升级前备份数据库、`data`、`logs` 和部署配置。更改 `SAKURA_API_IMAGE` 后重新拉取、启动，并检查 `/api/status`、控制台和一次实际转发。
