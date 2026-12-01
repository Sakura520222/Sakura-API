# Sakura-API 桌面应用

Electron 桌面应用在本地运行 Sakura-API 网关，并在窗口及系统托盘提供管理入口。它使用与服务端相同的 Web 控制台。

## Windows 安装包

在 GitHub Actions 手动运行 **Build Electron App**，在成功的运行中下载 `windows-desktop-installers`。该产物包含 NSIS 安装程序和便携版。发布时后端可执行文件及项目和第三方许可证会随应用打包。

## 本地开发

安装 Go、Bun 和 Node.js。在仓库根目录执行 `make dev`，再到 `electron/` 执行以下命令：

```sh
npm ci
npm run dev-app
```

桌面开发窗口连接 `http://127.0.0.1:5173`。打包前从 `electron/` 执行 `bash build.sh`，脚本会构建 Web、生成当前平台的 `sakura-api`（Windows 为 `sakura-api.exe`），再调用 Electron Builder。产物在 `electron/dist/`。

## 数据与日志

桌面数据位于应用 `userData` 路径下。升级时会检查旧版数据目录，并在找到既有数据库时沿用该目录。升级前请先备份数据。运行日志与崩溃信息可用于定位端口占用、数据库打开失败等启动问题。提交报告前请清理凭据。
