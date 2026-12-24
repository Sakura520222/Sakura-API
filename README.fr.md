# Sakura-API

Sakura-API est une passerelle d’API d’IA à héberger sur votre serveur. Maintenue par CherrySakura0321, elle est issue de New API de QuantumNous. Elle centralise plusieurs fournisseurs de modèles, le routage, les clés d’API, les limites de débit, le suivi de l’usage et la facturation.

[简体中文](README.md) · [繁體中文](README.zh_TW.md) · [English](README.en.md) · [日本語](README.ja.md)

## Démarrer

À la racine du dépôt, lancez `docker compose up -d --build` et ouvrez la [console](http://localhost:3000). Terminez la configuration initiale, ajoutez un canal et créez une clé d’API. Configurez ensuite le client avec l’URL de base `http://localhost:3000/v1`.

Avant un déploiement public, remplacez les mots de passe d’exemple et configurez HTTPS. En cas de migration, sauvegardez la base et les données montées.

## Compilation et distribution

Le workflow manuel **Build and prepare release** produit des archives pour Linux, macOS et Windows, avec `SHA256SUMS`. Un tag de version déclenche la publication d’une image Linux amd64/arm64 sur `ghcr.io/cherrysakura0321/sakura-api` et la création d’un brouillon de version GitHub. Les versions publiées figurent dans [Releases](https://github.com/CherrySakura0321/Sakura-API/releases).

## Documentation et licence

[API de relais](docs/openapi/relay.json) · [API d’administration](docs/openapi/api.json) · [Authentification](docs/authentication.md) · [Application de bureau](electron/README.md)

Sakura-API est distribué sous AGPL-3.0 et dérive de [New API](https://github.com/QuantumNous/new-api). Conservez l’attribution et le lien vers le projet d’origine conformément aux fichiers [LICENSE](LICENSE), [NOTICE](NOTICE) et aux [mentions tierces](THIRD-PARTY-LICENSES.md).

> Frontend design and development by New API contributors.
