---
name: yapp-builder
description: "Build, package and test a Yapp (a webxdc mini app) for Yappers: offline HTML/CSS/JS, manifest, API 1, security rules, .xdc packaging and a two-peer test plan."
---

# Yapp builder

Use this skill to build a small webxdc mini app for Yappers. A Yapp is a zip of HTML, CSS and JavaScript with a `manifest.toml`, renamed to `.xdc`. It runs sealed inside a chat; there is no server and no network.

## First decisions

Ask only what is missing:

- What should the app do, in one sentence?
- What is it called, and where will the source live?
- Does it need shared state, local-only state, or both?
- Is it for a DM, a group, a Space app room, or all three?

Then build the smallest app that does the job. Do not add accounts, login, payments or network features.

## Hard rules

- **No network:** no `fetch`, `XMLHttpRequest`, WebSocket, EventSource, remote script, style, font, image, analytics or API.
- **No secrets:** never ask for recovery words, a seed phrase, a password, a PIN, a private key, a wallet key, a payment card or bank credentials.
- **No tracking:** no analytics, fingerprinting, advertising or hidden identifiers.
- **No impersonation:** never draw a fake Yappers dialog, trust card, permission sheet or system message.
- **No planned APIs:** do not use `webxdc.yappers.request`, permissions, network access, a wallet, `webxdc.sendToChat` or `webxdc.importFiles`.
- **No external navigation:** no `window.open` and no downloads.
- **One folder:** `index.html`, `manifest.toml` and all assets at the root.

## Files

```text
app/
  index.html
  main.js
  style.css
  manifest.toml
  icon.png
```

Use plain HTML, CSS and JavaScript. No build step is preferred. If you use a library, vendor it into the folder and include its license.

## Manifest

```toml
name = "App Name"
description = "One short sentence."
version = "1.0.0"
source_code_url = "https://github.com/you/app"

[yappers]
min_api = 1
required = []
```

Keep `name` under 80 characters. `required` is empty at API 1. Do not use `update_url`; it is planned and not read.

## API 1

`window.webxdc` is frozen. Use only:

```js
webxdc.selfAddr;        // per-instance pseudonym, not an account id
webxdc.selfName;        // display name, not an identity
webxdc.sendUpdate(payload, description);
webxdc.setUpdateListener(callback, serial);
webxdc.sendUpdateInterval; // 1000 ms
webxdc.sendUpdateMaxSize;  // 16000 bytes
webxdc.joinRealtimeChannel(); // optional
webxdc.yappers;         // read-only API 1 object
```

Limits:

- `sendUpdate` payload: JSON, ≤ 16,000 bytes. `description` is a preview line, clipped to 1,000 characters. No delivery acknowledgement.
- Host pacing: a burst of 20 updates, then about one per second. Faster sends are dropped without telling the app. Send one update per action.
- `joinRealtimeChannel`: one channel per view; `Uint8Array` frames ≤ 128,000 bytes; best effort; not available in group text channels. Persist important state with `sendUpdate`.
- `localStorage`: per-instance, device-local, encrypted; key ≤ 256 bytes, value ≤ 64 KiB, total 5 MiB; `setItem` throws over a limit. `sessionStorage` is memory only. No `indexedDB`, cookies, `caches` or `serviceWorker`.

Yappers extensions:

```js
webxdc.yappers.api;      // 1
webxdc.yappers.context;  // "dm" | "group" | "room"
webxdc.yappers.canWrite; // false for a read-only member
webxdc.yappers.ledger;   // true in a ledger app room
```

Host-verified update metadata:

```js
update.payload;
update.serial;
update.maxSerial;
update.yappers?.sender?.addr;   // per-instance digest
update.yappers?.sender?.device;
update.yappers?.sequence;       // author's sequence
update.yappers?.seen;           // causal set, possibly empty
update.yappers?.ledger?.time;   // only in a ledger room
```

Use `update.serial` for your saved position. Use `update.yappers.sender.addr` when present; `payload.by` is only a claim. In a ledger room, never put a top-level `yappers` key in the payload.

Missing, do not use: `webxdc.sendToChat`, `webxdc.importFiles`, `webxdc.yappers.request`.

## The update pattern

```js
const serialKey = "my-app.serial";
const saved = Number(localStorage.getItem(serialKey) || "0");

webxdc.setUpdateListener((update) => {
  apply(update.payload);
  if (Number.isInteger(update.serial)) {
    localStorage.setItem(serialKey, String(update.serial));
  }
}, saved);
```

For shared state, send operations, not snapshots:

```js
const id = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;

webxdc.sendUpdate(
  { v: 1, kind: "add", id, text, by: webxdc.selfAddr, at: Date.now() },
  "Ada added an item",
);
```

Apply operations idempotently. Order them by a per-item version, not by arrival time. Use the host's `sequence` for one author's order and your own version fields for conflict resolution.

## UI requirements

- Mobile-first, works at 320 px and up.
- Touch targets at least 44×44 px.
- Light and dark palettes with `prefers-color-scheme`; system fonts; no remote assets.
- Visible focus outlines; labels for inputs; `aria-live` for status.
- Respect `prefers-reduced-motion`.
- Explain what the app does, what is shared with the chat, and what is stored on the device.
- Handle empty, read-only, error and preview states.
- If `canWrite` is false, disable inputs and say the chat is read-only.
- If `window.webxdc` is absent, show a preview notice; do not pretend to be live.
- Use `textContent`, never `innerHTML`, for update data and names.

## Pack and test

```sh
node --check app/main.js
node scripts/pack.mjs app --out dist/app.xdc
```

Test:

1. Browser with a small `window.webxdc` shim: empty state, main action, read-only, preview.
2. Yappers: send the `.xdc` to yourself or a test DM and open it.
3. Two peers in one chat: act on both, confirm convergence.
4. Close and reopen: history and storage restore.
5. Network off: the app still works.
6. Light/dark, 320 px, keyboard, long names.
7. Confirm no network requests, external assets, tracking or secret prompts.

Do not commit the built `.xdc`.

## Definition of done

- Manifest has `name`, `description`, `version`, `source_code_url`, `[yappers] min_api = 1`, `required = []`.
- `node --check` passes.
- The `.xdc` opens in Yappers.
- Two peers converge.
- Reopening restores state.
- Read-only works.
- No network, tracking, secrets or planned APIs.
- The app explains itself and looks right on a phone in both looks.
