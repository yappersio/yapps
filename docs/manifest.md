# Manifest reference

Every Yapp has a `manifest.toml` at the root of its `.xdc`. Yappers reads it for the app name and for the Yappers compatibility switch. Standard webxdc hosts use the standard fields; the `[yappers]` table is namespaced for Yappers.

## A complete example

```toml
name = "Coffee Orders"
description = "Take coffee orders for the group."
version = "1.2.0"
source_code_url = "https://github.com/example/coffee-orders"

[yappers]
min_api = 1
required = []
```

Keep `name` and the other simple keys at the top level, before any table. Keep `name` under 80 characters; Yappers clips the displayed name at 80.

## Standard fields

### `name`

Required. The app name shown on the app card and in Yappers' chrome. Plain text, one line.

```toml
name = "Coffee Orders"
```

### `source_code_url`

Required. A public URL for the source code of this exact app. Use a repository or release page that a person can inspect.

```toml
source_code_url = "https://github.com/example/coffee-orders"
```

### `description`

Optional. One short sentence that says what the app does. Use it to describe the app in source and listings; the official catalog also carries its own description.

```toml
description = "Take coffee orders for the group."
```

### `version`

Optional but strongly recommended. Use a version that increases with every release, such as [SemVer](https://semver.org/).

```toml
version = "1.2.0"
```

The `version` in the manifest is the app's own version. A catalog entry has its own `version` field and must match the release you published.

## The `[yappers]` table

The `[yappers]` table is the only Yappers-specific part of a manifest. It is a compatibility switch, not a permission grant. A standard host that does not know the table can ignore it; a Yappers host reads the two critical keys below.

```toml
[yappers]
min_api = 1
required = []
```

### `min_api`

An integer. The minimum Yappers host API the app needs. The current host API is **1**.

If `min_api` is higher than the host's `webxdc.yappers.api`, or the host has no Yappers extensions at all, Yappers refuses to open the app and says **"Needs a newer Yappers"**. This is deliberate: an old host must not guess at behaviour it does not have.

- Use `min_api = 1` for an app that uses any API 1 extension.
- Omit the `[yappers]` table entirely for a standard-only app that does not need Yappers features.

### `required`

An array of capability ids that the app cannot run without. If the host does not know one of them, it refuses to open the app.

At API 1 there are **no capability ids**. Keep the list empty:

```toml
required = []
```

The field exists so a future app can say "I need a capability that this host does not have" and get a clean refusal instead of a broken screen. Do not put made-up ids in it. A non-empty unknown id makes the app unopenable, which is the intended behaviour for a real requirement but a mistake for a guess.

`required` is not a permission request and does not grant anything. There are no permissions in API 1. See the [roadmap](roadmap.md).

### `update_url` — planned, not available

`update_url` is reserved for a future in-app update mechanism. **No Yappers host reads it today, and no behaviour is defined for it.** Do not rely on it, and do not ship an app that needs it.

```toml
[yappers]
min_api = 1
required = []

# Planned. Not read by Yappers today. Do not rely on it.
# update_url = "https://example.com/coffee-orders/updates.json"
```

When it is defined, an app will still have to work when it is absent, and old hosts will still ignore it. For now, publish a new `.xdc` and send it to the chat.

## Unknown keys

Yappers ignores keys it does not know. Other webxdc hosts should ignore the whole `[yappers]` table. Do not use unknown keys to switch behaviour: an app must never assume that a host read a key it did not define.

## Icon

The icon is a file, not a manifest field:

- `icon.png` at the root, 256×256 PNG recommended.
- Keep it small; well under 100 KB is plenty.
- Yappers' own chrome uses a fixed app mark today. Keep `icon.png` for catalog and community listings, and for other webxdc hosts.

## A standard-only app

If your app uses only the standard `window.webxdc` members, omit `[yappers]`:

```toml
name = "Plain Checklist"
description = "A shared checklist that runs in any webxdc host."
version = "1.0.0"
source_code_url = "https://github.com/example/plain-checklist"
```

It will run in Yappers and in other webxdc hosts.

## Validation checklist

- [ ] `index.html` is at the archive root.
- [ ] `manifest.toml` is at the archive root.
- [ ] `name` is present, top-level and under 80 characters.
- [ ] `source_code_url` is a public URL.
- [ ] `version` increases with each release.
- [ ] `[yappers].min_api` is `1` (or the table is absent).
- [ ] `[yappers].required` is `[]` at API 1.
- [ ] No `update_url` behaviour is required.
- [ ] `icon.png` exists and is small.

## Related

- [Getting started](getting-started.md)
- [API](api.md)
- [Publishing](publishing.md)
