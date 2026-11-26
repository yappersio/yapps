# Publishing a Yapp

You can share a Yapp by sending its `.xdc` file to a chat. The community list and the official catalog are for discovery, not for distribution: both point at a release you host.

## 1. Prepare a release

1. Set `version` in `manifest.toml`.
2. Run the checks in [Testing](testing.md).
3. Pack the app:

   ```sh
   node scripts/pack.mjs my-yapp --out dist/my-yapp-1.0.0.xdc
   ```

4. Create a release on your source repository, for example a GitHub Release, and attach the `.xdc`.
5. Use the release asset URL as `release_url`. Do not point at a file on a moving branch, and do not replace the asset after publishing. A new build gets a new version and a new URL.

Keep `source_code_url` public and pointing at the source for that exact release.

## 2. Share it directly

Send the `.xdc` to a DM, a group or a Space. The recipient sees an app card with the name, sender and size, and opens it through the trust card. This is the fastest way to test with real people and needs no listing.

## 3. Propose it for the community list

The community list is [`community/yapps.json`](../community/yapps.json). It is a plain JSON array in this repository. It is not signed and it is not the official catalog.

To propose a Yapp:

1. Fork this repository.
2. Add one object to the array. Do not reformat or reorder other entries.
3. Open one pull request per app, with the title `Add <app name>`.
4. In the pull request, include:
   - a link to the source
   - a link to the release `.xdc`
   - one or two sentences about what the app does and how to test it
   - confirmation that it works with no network and has no tracking

The schema is:

```json
{
  "name": "Coffee Orders",
  "description": "Take coffee orders for the group.",
  "source": "https://github.com/example/coffee-orders",
  "release_url": "https://github.com/example/coffee-orders/releases/download/v1.0.0/coffee-orders-1.0.0.xdc",
  "author": "Example Author",
  "license": "MIT"
}
```

| Field | Type | Meaning |
| --- | --- | --- |
| `name` | string | The app name, matching the manifest. |
| `description` | string | One short sentence. |
| `source` | string | Public source repository or source page. |
| `release_url` | string | Direct link to the released `.xdc`. |
| `author` | string | Person or project to credit. |
| `license` | string | SPDX identifier, such as `MIT` or `Apache-2.0`. |

Rules for the community list:

- The app must be open source.
- The release link must work and serve the `.xdc` without a login.
- The app must work with no network and no tracking.
- The description must be accurate and short.
- One app per pull request.
- Do not attach the `.xdc` to the pull request; link to the release.

Maintainers may ask for changes or decline an entry. A merged community entry is a listing, not an endorsement or a security audit.

## 4. The official catalog

The official catalog is a JSON document at:

```text
https://yappers.io/yapps/catalog.json
```

and a detached Ed25519 signature at:

```text
https://yappers.io/yapps/catalog.sig
```

Yappers verifies the signature with a pinned public key before it trusts any entry. The catalog pins each app's version, download URL, size, SHA-256 and minimum host API. A catalog fetch happens only when a person asks to browse the catalog; nothing is fetched in the background.

The signed catalog also carries a `generation` number that rises with every signing. Yappers remembers the highest generation it accepted and refuses an older catalog, so an old copy served again can never bring back an app that was removed or replaced. Every icon and `.xdc` the catalog names is served from `https://yappers.io/yapps/`: when your app is accepted, the team copies your release file there, and Yappers downloads it only from that host and only when its size and SHA-256 match the catalog.

**Inclusion in the signed official catalog is decided by the Yappers team.** It is not automatic and not guaranteed by a merged community pull request. The team may review the source, the release, the manifest, the app's network behaviour and its fit for the catalog. They may ask for a new build or new metadata.

If an app is accepted, the team adds it to the signed catalog. You do not need to host or sign the catalog yourself. Do not claim that your app is "official" or "verified by Yappers" before it appears there.

The catalog is curated, so keep the release stable. If you publish a new version, open a new community proposal or contact the team; the catalog entry must point at the new release and hash.

## Versioning

- Use a version in `manifest.toml` that increases with every release.
- Use the same version in the release file name, the release tag and the catalog entry.
- Never reuse a version for different bytes.
- Keep old releases available. Some people will still have the old app in a chat, and the old catalog may still point at it during a transition.
- A new version is a new app file. Yappers' trust card is per app file, so people may be asked to trust the new version again.
- There is no in-app self-update today. `update_url` is reserved but not read; see [Manifest](manifest.md). Publish and share a new `.xdc`.

## Checklist

- [ ] `node --check` passes on every JavaScript file.
- [ ] The app works with no network.
- [ ] The app has no analytics, trackers or hidden identifiers.
- [ ] `manifest.toml` has a name, source URL and version.
- [ ] The `.xdc` is built from the release source.
- [ ] The release URL is stable and public.
- [ ] The license is stated in the source repository.
- [ ] The app does not ask for recovery words, passwords or keys.
- [ ] The community entry has all six fields.
- [ ] You are not claiming official status before the team accepts it.

## Related

- [Community list rules](../community/README.md)
- [Manifest](manifest.md)
- [Security](security.md)
- [Testing](testing.md)
