# Roadmap

This page lists features that are **planned, not available today**. It is not a promise, a schedule or a specification. Anything here may change or be dropped.

## Available today: Yappers extensions (API 1)

- `webxdc.yappers.api`, `.context`, `.canWrite`, `.ledger`
- host-verified `update.yappers` metadata
- the `[yappers]` manifest table with `min_api` and `required`
- the read-only extension object is frozen

See [API](api.md) and [Manifest](manifest.md) for what actually works.

## Planned, not available

### Host requests

A future `webxdc.yappers.request(method, params)` would be the single entry point for asking the host to do something: show a permission sheet, open a file picker, send a message to another chat, and so on. It does not exist in API 1. Calling it today throws, because `webxdc.yappers.request` is `undefined`.

### Permissions

A future model would let an app declare permissions in its manifest and ask the person to grant them. There are no permissions in API 1. The `required` list in `[yappers]` is a compatibility gate, not a permission grant. Do not design an app that needs a permission today.

### Talking to a Yapp's host

There is no general channel for an app to call arbitrary host features. The only host APIs are the ones on this page and in the [API reference](api.md). Do not use internal bridge messages or try to reach the host through another route.

### Network access

The app view is sealed and has no internet. A future opt-in, host-proxied network capability has been discussed, with per-app and per-origin consent, but it is not available. Do not load remote assets, call APIs, or assume that a network permission will arrive.

### Wallet

A future wallet capability has been discussed. It is not available, not specified, and not safe to build against. A Yapp must never ask for recovery words, seed phrases, private keys or payment credentials. See [Security](security.md).

### Standard host actions

`webxdc.sendToChat(...)` is a standard webxdc member, but Yappers does not provide it yet. Calling it throws `TypeError`. Feature-detect before use, and keep the core flow working without it. (`webxdc.importFiles(...)` is available; see the [API](api.md).)

### `update_url`

The `[yappers].update_url` manifest key is reserved and marked planned. No Yappers host reads it today. There is no in-app self-update. Publish a new `.xdc` and share it.

## How to write forward-compatible code

- Feature-detect: `if (webxdc.yappers?.request) { ... }`.
- Keep the core app working with only API 1 and the standard API.
- Do not gate the whole app on a version number alone; check the specific member or method.
- Never ask for a capability that does not exist yet.
- Keep the app offline-first, so a future network permission is an enhancement, not a requirement.
- Treat `update.yappers` as host metadata and never write a top-level `yappers` key into a payload.

## Related

- [API](api.md)
- [Manifest](manifest.md)
- [Security](security.md)
