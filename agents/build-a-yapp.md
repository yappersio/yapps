# Build a Yapp

A complete prompt for an AI coding agent. Replace the three placeholders in **The task** and paste the rest.

---

## The task

Build a Yapp for Yappers called **`<APP NAME>`**.

It should: **`<APP IDEA>`**

The source will live at: **`<SOURCE URL>`**

Work only in a new folder named after the app. Do not modify anything outside it.

## What a Yapp is

A Yapp is a webxdc mini app: a zip of HTML, CSS and JavaScript with a `manifest.toml`, renamed to `.xdc`. It runs in a sealed view inside a Yappers DM, group or Space app channel. Everyone in the conversation shares state through `window.webxdc`. There is no server, no network and no installation step.

## Hard rules

1. **No network.** No `fetch`, `XMLHttpRequest`, WebSocket, EventSource, remote script, remote style, remote font, remote image, analytics or API call. The app must work with the network off.
2. **No dependencies unless they are vendored into the folder.** Prefer vanilla HTML, CSS and JavaScript with no build step. If you use a library, include its file in the app and its license.
3. **No secrets.** Never ask for Yappers recovery words, a seed phrase, a password, a PIN, a private key, a wallet key, a payment card or bank credentials.
4. **No tracking.** No analytics, fingerprinting, advertising or hidden identifiers.
5. **No impersonation.** Do not draw a fake Yappers dialog, trust card, permission sheet or system message. The app can only be itself.
6. **No planned APIs.** Do not use `webxdc.yappers.request`, permissions, network access, a wallet, `webxdc.sendToChat` or `webxdc.importFiles`. They are not available.
7. **No external navigation.** Do not use `window.open`, downloads or links that leave the app. Links may be shown as text.
8. **One app, one folder.** `index.html`, `manifest.toml` and all assets at the folder root.

## Files to create

```text
<app-folder>/
  index.html
  main.js
  style.css
  manifest.toml
  icon.png
```

- `index.html`: semantic HTML, viewport meta, `color-scheme` meta, no inline event handlers.
- `main.js`: all behaviour, no modules required unless you have a reason; use `defer`.
- `style.css`: light and dark palettes, mobile-first, system fonts.
- `manifest.toml`: the fields below.
- `icon.png`: 256×256 PNG, small.

## Manifest

```toml
name = "<APP NAME>"
description = "<one short sentence>"
version = "1.0.0"
source_code_url = "<SOURCE URL>"

[yappers]
min_api = 1
required = []
```

- `name` is under 80 characters and matches the app card.
- `source_code_url` is public.
- `required` stays empty at API 1.
- Do not add `update_url`; it is planned and not read.

## API surface you may use

`window.webxdc` is frozen. Use only these members:

| Member | Rules |
| --- | --- |
| `webxdc.selfAddr` | Per-instance pseudonym. Never treat it as an account id. |
| `webxdc.selfName` | Display name; not an identity. |
| `webxdc.sendUpdate(payload, description)` | JSON payload ≤ 16,000 bytes. `description` is a preview line, clipped to 1,000 characters. Returns nothing. No delivery ack. |
| `webxdc.setUpdateListener(callback, serial)` | Call once at startup. Pass the last applied serial from `localStorage`, or `0`. The host replays the tail, then live updates. |
| `webxdc.sendUpdateInterval` | `1000` ms. |
| `webxdc.sendUpdateMaxSize` | `16000` bytes. |
| `webxdc.joinRealtimeChannel()` | Optional. One channel per view. `send` takes `Uint8Array` ≤ 128,000 bytes. Best effort; frames can be dropped. Not available in group text channels. |
| `webxdc.yappers` | Read-only API 1 object. Feature-detect. |

Yappers extensions (API 1):

```js
webxdc.yappers.api;      // 1
webxdc.yappers.context;  // "dm" | "group" | "room"
webxdc.yappers.canWrite; // false for a read-only member
webxdc.yappers.ledger;   // true in a ledger app room
```

Every delivered update has host-verified metadata:

```js
update.yappers?.sender?.addr;   // per-instance digest
update.yappers?.sender?.device;
update.yappers?.sequence;       // author's sequence
update.yappers?.seen;           // causal set, possibly empty
update.yappers?.ledger?.time;   // only in a ledger room
```

Use `update.payload` for your own data. Use `update.serial` for your saved position. Never trust `payload.by` as identity when `update.yappers.sender.addr` exists. In a ledger room, never put a top-level `yappers` key in your payload.

`webxdc.sendToChat` and `webxdc.importFiles` are **missing**. `webxdc.yappers.request` does not exist. Do not use them.

## Storage

`localStorage` is a per-instance, device-local, encrypted shim:

- string keys and values
- key ≤ 256 bytes, value ≤ 64 KiB, total 5 MiB
- `setItem` throws over a limit
- `sessionStorage` is memory only
- `indexedDB`, `caches`, cookies and `serviceWorker` are unavailable

Keep a small snapshot and the newest serial so reopening is fast. Wrap `setItem` in `try/catch`.

## Behaviour requirements

- Render a useful screen immediately. Show the app name, a one-line explanation, and the main action.
- Explain what is shared with the chat and what is stored on the device.
- Handle the empty state with a clear first action.
- If `webxdc.yappers.canWrite === false`, disable inputs and say the chat is read-only.
- If the app is opened in a plain browser without `window.webxdc`, show a **preview** notice; do not pretend to be a live chat.
- Send one update per user action. Do not send on every keystroke, scroll or animation frame.
- Keep payloads small. Store large or private data locally, not in updates.
- Use `textContent`, not `innerHTML`, for anything from an update or a name.
- Confirm destructive local actions.
- Handle send errors with a short message and a retry path.
- Do not use `alert`, `confirm` or `prompt`; draw your own accessible UI.
- No fake loading spinners. If something is instant, show it.

## Design requirements

- Mobile-first; works at 320 px and up.
- Touch targets at least 44×44 px.
- Light and dark palettes with `prefers-color-scheme`.
- System font stack; no remote fonts.
- Visible focus outlines; keyboard operable.
- Labels for inputs; `aria-live` for status.
- Respect `prefers-reduced-motion`.
- Plain, short copy. No jargon like "payload" or "serial" in the UI.
- No dark patterns, fake urgency or hidden actions.

## Packaging

From the kit root:

```sh
node scripts/pack.mjs <app-folder> --out dist/<app-name>.xdc
```

The packer needs Node.js 18+. It checks that `index.html` and `manifest.toml` are at the root and writes a real zip. Do not commit the `.xdc`; `*.xdc` is ignored.

## Testing steps

1. `node --check` every `.js` file.
2. Open the app in a browser with a small `window.webxdc` shim; check the empty state, the main action, the read-only state and the preview notice.
3. Pack the `.xdc`.
4. Send it to yourself or a test DM in Yappers and open it.
5. Check the two-person flow: open on two accounts/devices in the same chat, act on both, confirm convergence.
6. Close and reopen; the history and storage should be restored.
7. Turn off the network; the app must still work.
8. Check light and dark mode, 320 px width, keyboard navigation and a long name.
9. Confirm there are no network requests, no external assets and no secrets requested.

## Definition of done

- [ ] The folder contains exactly the files needed, with no dev shim left in the build.
- [ ] `manifest.toml` has `name`, `description`, `version`, `source_code_url`, `[yappers] min_api = 1`, `required = []`.
- [ ] `node --check` passes.
- [ ] The `.xdc` packs and opens in Yappers.
- [ ] Shared state converges on two peers.
- [ ] Reopening restores state.
- [ ] Read-only mode works.
- [ ] No network, no tracking, no secrets, no planned APIs.
- [ ] The UI works in light and dark mode on a phone.
- [ ] The app explains what it does and what it shares.

Return the app folder, the exact pack command, and a short list of what you tested. Do not claim a test you did not run.
