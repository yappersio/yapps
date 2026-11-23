# Community Yapp list

`yapps.json` is a plain list of Yapps made by the community. It is a discovery list in this repository: it is not signed, it is not fetched by the app, and it is not the official Yappers catalog.

## Propose a Yapp

1. Fork this repository.
2. Add one object to the `yapps.json` array. Do not reorder or reformat other entries.
3. Open one pull request per app, titled `Add <app name>`.
4. In the pull request, include:
   - a link to the source
   - a direct link to the released `.xdc`
   - one or two sentences about what the app does and how to test it
   - confirmation that it works with no network and has no tracking

Do not attach the `.xdc` to the pull request. Link to a release.

## Schema

```json
[
  {
    "name": "Coffee Orders",
    "description": "Take coffee orders for the group.",
    "source": "https://github.com/example/coffee-orders",
    "release_url": "https://github.com/example/coffee-orders/releases/download/v1.0.0/coffee-orders-1.0.0.xdc",
    "author": "Example Author",
    "license": "MIT"
  }
]
```

| Field | Type | Required | Meaning |
| --- | --- | --- | --- |
| `name` | string | yes | App name, matching `manifest.toml`. |
| `description` | string | yes | One short sentence. |
| `source` | string | yes | Public source repository or source page. |
| `release_url` | string | yes | Direct link to the released `.xdc`. |
| `author` | string | yes | Person or project to credit. |
| `license` | string | yes | SPDX identifier, such as `MIT` or `Apache-2.0`. |

No other fields are accepted. Keep strings on one line.

## Rules

- **Open source.** The source must be public and match the released app.
- **A working release link.** The `release_url` must serve the `.xdc` without a login, and must keep working. Do not point at a file on a moving branch. Do not replace a released file; publish a new version.
- **No network.** The app must work with no internet access and must not load remote assets.
- **No tracking.** No analytics, advertising, fingerprinting or hidden identifiers.
- **No secrets.** The app must never ask for recovery words, passwords, private keys or payment credentials.
- **A short, accurate description.** Say what the app does, not what it might do later.
- **A license.** State the license in the source repository and in the entry.
- **One app per pull request.** Small, reviewable changes are easier to accept.

Maintainers may ask for changes, or decline an entry. A merged entry is a listing, not an endorsement, a security review or a promise of inclusion in the official catalog.

## Official catalog

Inclusion in the signed official Yappers catalog is decided by the Yappers team. A merged community pull request does not add an app to the official catalog. See [Publishing](../docs/publishing.md) for the catalog and versioning rules.

## Removing an entry

Open a pull request that removes your entry, or ask a maintainer. If a release link stops working or an app breaks these rules, the entry may be removed.
