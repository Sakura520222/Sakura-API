# Sakura-API

Sakura-API 是由 CherrySakura0321 維護的自架 AI API 閘道，源自 QuantumNous 的 New API。它以統一的 API 串接模型服務，並提供渠道路由、金鑰管理、流量限制、用量統計、計費及管理主控台。

[简体中文](README.md) · [English](README.en.md) · [日本語](README.ja.md) · [Français](README.fr.md)

## 啟動與設定

在儲存庫根目錄執行 `docker compose up -d --build`，開啟 [本機主控台](http://localhost:3000)。完成初始化後，新增渠道及 API 金鑰，並將用戶端的基礎網址設為 `http://localhost:3000/v1`。

範例使用 PostgreSQL 和 Redis。對外部署前請更換範例密碼並設定 HTTPS。遷移既有部署前請先備份資料庫及掛載資料。

## 建置與發行

GitHub Actions 在推送或提交面向 `main` 的拉取請求時執行檢查。**Build and prepare release** 可手動建置 Linux、macOS 與 Windows 的壓縮檔及 `SHA256SUMS`。推送版本標籤會準備 Release 草稿，並將 Linux amd64/arm64 映像發佈至 `ghcr.io/cherrysakura0321/sakura-api`。可在 [Releases](https://github.com/CherrySakura0321/Sakura-API/releases) 選擇發行版本。Windows 桌面安裝檔由 **Build Electron App** 產生。

## 文件與授權

[管理介面](docs/openapi/api.json) · [模型 API](docs/openapi/relay.json) · [鑑權](docs/authentication.md) · [桌面應用程式](electron/README.md)

本專案採 AGPL-3.0，源自 [New API](https://github.com/QuantumNous/new-api)。修改與散布時請依 [LICENSE](LICENSE)、[NOTICE](NOTICE) 及[第三方授權](THIRD-PARTY-LICENSES.md) 保留上游連結與署名。

> Frontend design and development by New API contributors.
