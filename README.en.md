# Sakura-API

Sakura-API is a self-hosted AI API gateway maintained by CherrySakura0321. It connects model providers behind a unified API and includes channel routing, API keys, rate limits, usage accounting, billing, and a management console. It is based on QuantumNous's New API.

[简体中文](README.md) · [繁體中文](README.zh_TW.md) · [日本語](README.ja.md) · [Français](README.fr.md)

## Run locally

From the repository root, run `docker compose up -d --build` and open [the console](http://localhost:3000). Complete the setup, add an upstream channel, and create an API key. Use `http://localhost:3000/v1` as the client base URL.

The Compose example uses PostgreSQL and Redis. Replace its example passwords and configure HTTPS before exposing the service. Back up the database and mounted data when migrating an installation.

## Builds and releases

Pushes to `main` and pull requests targeting it run Go checks and tests, frontend tests, and a production build. The manual **Build and prepare release** workflow produces Linux amd64/arm64, macOS arm64 and Windows amd64 archives with `SHA256SUMS` and validates both Linux container builds.

Version tags such as `v1.2.3` or `v1.2.3-rc.1` publish a versioned image to `ghcr.io/cherrysakura0321/sakura-api` and prepare a GitHub Release draft. Choose an available version from [Releases](https://github.com/CherrySakura0321/Sakura-API/releases). For Compose, set `SAKURA_API_IMAGE` to the image and version you selected, then run `docker compose pull new-api` and `docker compose up -d --no-build`. For desktop installers, run **Build Electron App** manually.

If an existing tag has no Release draft yet, select that tag and enable **publish** when running the workflow manually.

## Documentation

[Relay API](docs/openapi/relay.json) · [Management API](docs/openapi/api.json) · [Authentication](docs/authentication.md) · [Plugins](docs/plugin-api/README.md) · [Desktop builds](electron/README.md) · [Issues](https://github.com/CherrySakura0321/Sakura-API/issues)

## License and attribution

Sakura-API is distributed under AGPL-3.0 and is based on [New API](https://github.com/QuantumNous/new-api). Retain the upstream link and attribution in modified distributions as described in [LICENSE](LICENSE), [NOTICE](NOTICE), and the [third-party notices](THIRD-PARTY-LICENSES.md).

> Frontend design and development by New API contributors.
