# Yapps developer kit

**Yapps** are mini apps for [Yappers](https://yappers.io), the open-source peer-to-peer chat app for Spaces, groups and DMs.

A Yapp is a **webxdc** app: a zip of HTML, CSS and JavaScript with a `manifest.toml`, renamed to `.xdc`. It runs in a sealed view inside a DM, a group or a Space app channel. Everyone in the conversation shares the same app state through `window.webxdc`. Standard webxdc apps from the Delta Chat ecosystem run unchanged.

This repository has the documentation, two starter templates, a zero-dependency packer, the community app list and prompts for AI coding agents.

## 60-second quick start

You need [Node.js](https://nodejs.org/) 18 or newer to pack. There is nothing to install.

```sh
git clone https://github.com/yappersio/yapps.git
cd yapps
node scripts/pack.mjs templates/hello-yapp
```

That writes `dist/hello-yapp.xdc`. Send the file to yourself or to a test DM in Yappers, then tap the app card and choose **Open**. The app shows a greeting, a button, and the updates everyone in the chat sends.

To start your own app, copy a template folder, edit it, and pack it again:

```sh
cp -r templates/shared-list my-yapp
node scripts/pack.mjs my-yapp --out dist/my-yapp.xdc
```

## Documentation

- [Getting started](docs/getting-started.md) — build, pack and test "Hello, Yapp".
- [API](docs/api.md) — every `window.webxdc` member in Yappers, with examples, then the Yappers extensions (API 1).
- [Manifest](docs/manifest.md) — `manifest.toml`, standard fields and the `[yappers]` table.
- [Shared state and realtime](docs/shared-state-realtime.md) — durable state in updates, the fast path in realtime, late joiners and clock offsets.
- [Testing](docs/testing.md) — test locally, then in Yappers.
- [Design guidelines](docs/design-guidelines.md) — small, fast, offline, mobile-friendly, light and dark.
- [Security](docs/security.md) — the sandbox, the trust card, and what a Yapp must never ask for.
- [Publishing](docs/publishing.md) — share the `.xdc`, join the community list, reach the official catalog.
- [Roadmap](docs/roadmap.md) — planned features that are **not available yet**.

## Repository layout

```text
docs/                 developer documentation
templates/            hello-yapp and shared-list starter apps
scripts/pack.mjs      zip a folder into a .xdc, with no dependencies
community/            the community list and how to add a Yapp
agents/               a build-a-Yapp prompt and an agent skill
```

## License

MIT. The kit and both templates are MIT-licensed; see [LICENSE](LICENSE). You can use them for any purpose, including commercial apps. Attribution is welcome but not required.

Yappers and the Yappers name are not granted by this license. See the [publishing guide](docs/publishing.md) before using the name in your own project.
