# Sakura-API

Sakura-API は、CherrySakura0321 が独立して開発するセルフホスト型の AI API ゲートウェイです。QuantumNous の New API を基に、モデル提供元の統合、チャネル管理、API キー、レート制限、使用量集計、課金、管理画面を提供します。

[简体中文](README.md) · [繁體中文](README.zh_TW.md) · [English](README.en.md) · [Français](README.fr.md)

## 起動

リポジトリのルートで `docker compose up -d --build` を実行し、[管理画面](http://localhost:3000)を開きます。初期設定を終えたら、チャネルと API キーを追加し、クライアントのベース URL を `http://localhost:3000/v1` に設定します。

公開前にサンプルのパスワードを変更し、HTTPS を設定してください。既存環境から移行する場合は、データベースとマウントされたデータを事前にバックアップします。

## ビルドとリリース

**Build and prepare release** は手動で実行でき、Linux、macOS、Windows 向けのアーカイブと `SHA256SUMS` を生成します。バージョンタグをプッシュすると Release の下書きを作成し、Linux amd64/arm64 イメージを `ghcr.io/cherrysakura0321/sakura-api` に発行します。公開済みのバージョンは [Releases](https://github.com/CherrySakura0321/Sakura-API/releases) で確認できます。

## ドキュメントとライセンス

[中継 API](docs/openapi/relay.json) · [管理 API](docs/openapi/api.json) · [認証](docs/authentication.md) · [デスクトップ版](electron/README.md)

AGPL-3.0 で提供される [New API](https://github.com/QuantumNous/new-api) の派生プロジェクトです。改変版にも原著作者の表示と上流のリンクが必要です。[LICENSE](LICENSE) · [NOTICE](NOTICE) · [第三者ライセンス](THIRD-PARTY-LICENSES.md)

> Frontend design and development by New API contributors.
