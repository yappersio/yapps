# API reference

A Yapp talks to Yappers through `window.webxdc`. This page describes the surface Yappers actually provides, including its limits and its Yappers extensions. When an app runs in another webxdc host, check for each extension before using it.

The standard is defined at [webxdc.org/docs](https://webxdc.org/docs/) and its [spec pages](https://webxdc.org/docs/spec/). This page is the Yappers implementation guide, not a replacement for the standard.

## Support at a glance

| Member | In Yappers | Notes |
| --- | --- | --- |
| `webxdc.selfAddr` | Supported | Per-instance pseudonym, not an account id. |
| `webxdc.selfName` | Supported | The display name this chat shows for you. |
| `webxdc.sendUpdate(update, description)` | Supported, limited | 16,000-byte JSON payload, 1,000-character summary, paced and queued. |
| `webxdc.setUpdateListener(callback, serial)` | Supported | Replays stored updates after `serial`, then live updates. |
| `webxdc.sendUpdateInterval` | Supported | `1000` (milliseconds). |
| `webxdc.sendUpdateMaxSize` | Supported | `16000` (bytes). |
| `webxdc.joinRealtimeChannel()` | Supported, limited | One channel per view; 128,000-byte frames; DMs, groups, Space text channels and app rooms. |
| `webxdc.sendToChat(...)` | **Missing** | Calling it throws `TypeError`. |
| `webxdc.importFiles(filter)` | Supported, limited | After a user gesture; up to 8 files, 32 MB each, 64 MB in all. |
| `webxdc.yappers` | Supported | Yappers extensions, API 1. Read-only. |

`window.webxdc` is frozen. Do not replace or patch its members.

## Identity

### `webxdc.selfAddr`

An opaque string that identifies you inside this app instance. It is a keyed digest, not your Yappers account id. The same person gets a different value in another app or another chat, so you cannot use it to recognize someone across conversations.

```js
const me = webxdc.selfAddr;
```

Your own updates carry the same value in `update.yappers.sender.addr`.

### `webxdc.selfName`

The display name the chat shows for you. It is a name, not an identity: people can change it and two people can use the same one.

```js
const name = webxdc.selfName || "Someone";
```

## Updates

### `webxdc.sendUpdate(update, description)`

Sends one JSON update to everyone in the conversation. Yappers stores it and delivers it to every member, including you.

```js
webxdc.sendUpdate(
  { kind: "add", id: "item-1", text: "Buy milk", at: Date.now() },
  "Ada added an item",
);
```

- `update` must be JSON-serializable. It becomes the `payload` other apps receive.
- `description` is a short preview line. Yappers clips it to 1,000 characters. It is not part of the payload.
- The serialized payload must be at most **16,000 bytes**.
- The call returns `undefined`. It is not a promise and there is no delivery acknowledgement.
- If the app cannot write here, the call does nothing. It does not throw.
- It throws if the update cannot be serialized, is over 16,000 bytes, or the page's send queue is full.

Yappers paces updates. The page queue holds up to 200 updates or 2 MiB. The host accepts a burst of 20 updates, then about one per second. The host drops updates beyond its pace; there is no per-update delivery callback. Send one update per user action, not one per keystroke or animation frame.

Do not put secrets in an update. Every member of the conversation receives it, and it is stored in the chat history.

### `webxdc.setUpdateListener(callback, serial)`

Registers the one update listener for this view and asks the host for stored updates after `serial`.

```js
const saved = Number(localStorage.getItem("my-app.serial") || "0");

webxdc.setUpdateListener((update) => {
  apply(update.payload);

  if (Number.isInteger(update.serial)) {
    localStorage.setItem("my-app.serial", String(update.serial));
  }
}, saved);
```

- `callback` must be a function, or the call throws `TypeError`.
- `serial` is the last serial you applied. Use `0` (or omit it) to receive everything.
- The host delivers stored updates after `serial`, in serial order, then live updates.
- An update is delivered at most once per serial. A callback that throws does not stop delivery; the error is swallowed.
- The first call starts the replay. Later calls replace the callback but do not ask the host for an older tail again.
- The call returns a resolved promise. It is safe to ignore it.
- No updates are delivered until you call this at least once.

Keep your own snapshot in `localStorage` and pass its newest serial at startup. That avoids rebuilding a long history on every open. If you keep no snapshot, pass `0`.

Every delivered update has these fields:

```js
{
  payload,      // your JSON, as sent
  serial,       // host delivery order in this instance
  maxSerial,    // newest serial the host knows for this instance
  info: {
    serial,
    max_serial, // standard field; snake_case here
    document,   // standard field; Yappers currently sends an empty string
    summary,    // the description passed to sendUpdate
    deletion    // standard field; Yappers currently sends false
  },
  yappers: { ... } // Yappers host metadata; see below
}
```

Use `serial` for your saved position. Do not use timestamps for global ordering; use `serial` and `sequence`. For a per-item conflict, a last-writer-wins timestamp with a deterministic tie-break is fine; the shared-list template does that.

### `webxdc.sendUpdateInterval`

The host's suggested minimum interval between updates, in milliseconds. In Yappers it is `1000`.

```js
const interval = webxdc.sendUpdateInterval; // 1000
```

### `webxdc.sendUpdateMaxSize`

The maximum serialized payload size in bytes. In Yappers it is `16000`.

```js
if (new TextEncoder().encode(JSON.stringify(update)).length > webxdc.sendUpdateMaxSize) {
  // Split the work into smaller updates or store the large part locally.
}
```

## Realtime

### `webxdc.joinRealtimeChannel()`

Opens one live channel for this view. Realtime is for low-latency messages such as cursor positions, typing indicators or game moves. It is not stored and not replayed. Use `sendUpdate` for anything that must survive. [Shared state and realtime](shared-state-realtime.md) shows how to combine the two.

```js
const channel = webxdc.joinRealtimeChannel();

channel.joined?.then(
  () => console.log("live"),
  (error) => console.log("not live:", error.reason),
);

channel.setListener((bytes) => {
  const message = JSON.parse(new TextDecoder().decode(bytes));
  handleCursor(message);
});

channel.send(new TextEncoder().encode(JSON.stringify({ x: 10, y: 20 })));
```

The channel object is frozen and has:

- `joined` — a promise. This is a **Yappers addition**; standard hosts do not have it. It resolves when the channel is live. It rejects with an `Error` whose `name` is `RealtimeRefused` and whose `reason` is one of the values below.
- `setListener(callback)` — receives `Uint8Array` frames. There is no history and no replay.
- `send(data)` — sends a `Uint8Array`. Throws `TypeError` for anything else and an `Error` over 128,000 bytes.
- `leave()` — leaves the channel. Safe to call more than once.

Limits and behaviour:

- One channel per view. A second `joinRealtimeChannel()` throws.
- Frames are at most **128,000 bytes**.
- Realtime is best effort. A frame sent before `joined` resolves, while offline, or while the network is busy is dropped. Nothing is queued for later.
- `joined` can reject with:
  - `"busy"` — this device is in a voice or DM call.
  - `"full"` — the app room's live session is at capacity.
  - `"unavailable"` — no network, a locked chat, or the app was closed.
- A refused channel is left. You may try `joinRealtimeChannel()` again later.
- In a standard host there is no `joined`; use `channel.joined?.` as above.

Yappers shows a **Live** badge in its own chrome while the channel is open. It does not show anything inside your app.

## Members that are not available

### `webxdc.sendToChat(...)`

Not provided. `webxdc.sendToChat` is `undefined`, so calling it throws `TypeError`. Feature-detect before use:

```js
if (typeof webxdc.sendToChat === "function") {
  // Not reached in Yappers today.
}
```

### `webxdc.importFiles(filter)`

Asks the person to pick local files and resolves with `File` objects. Call it from a click or tap; without a user gesture it rejects. The optional `filter` takes `mimeTypes` (such as `"video/*"`), `extensions` (such as `".mp4"`) and `multiple`. At most 8 files, 32 MB each and 64 MB in all; the picked files stay on this device unless your app sends something about them.

```js
button.addEventListener("click", async () => {
  const [file] = await webxdc.importFiles({ mimeTypes: ["video/*", "audio/*"] });
  if (file) video.src = URL.createObjectURL(file);
});
```

Do not build a core flow around `sendToChat`. It is listed in the [roadmap](roadmap.md) as future work, with no date.

## Yappers extensions (API 1)

Yappers adds one read-only namespace, `webxdc.yappers`, and host-verified metadata on every delivered update. Both are versioned by the host API number. The number only increases.

```js
if (webxdc.yappers?.api >= 1) {
  // Yappers extensions are available.
}
```

The object is frozen and read-only:

```js
webxdc.yappers; // {
                //   api: 1,          host API version
                //   context: "dm",   "dm" | "group" | "room"
                //   canWrite: true,  false for a read-only member
                //   ledger: false    true in a ledger app room
                // }
```

### `webxdc.yappers.api`

The host API version. It is `1` in this release. A future host may add members or methods; check the number and feature-detect individual members. Do not assume a higher number means a specific feature exists.

### `webxdc.yappers.context`

Where the app is running:

| Value | Meaning |
| --- | --- |
| `"dm"` | A direct message. |
| `"group"` | A group chat, including an app in a Space text channel. |
| `"room"` | A Space app room. |

Use it to adjust wording or features. Every context has a realtime channel; `joined` still tells you whether this device got it.

### `webxdc.yappers.canWrite`

`false` when this member can read the app but not write to it. When it is false:

- `sendUpdate` does nothing.
- realtime sends are dropped.
- Your UI should disable inputs and explain why.

```js
const canWrite = webxdc.yappers ? webxdc.yappers.canWrite !== false : true;
```

On a standard host, `webxdc.yappers` is absent. The fallback above assumes writable, because standard hosts do not expose a read-only flag.

### `webxdc.yappers.ledger`

`true` when the app room is a **ledger**: an append-only room where every update is kept with who sent it and when, and nobody can remove past updates or reset the app. In a ledger room every update also carries a signed order time:

```js
update.yappers.ledger.time; // milliseconds
```

Order ledger updates by `yappers.ledger.time`, then `yappers.sender.addr`, then `yappers.sender.device`, then `yappers.sequence`. In a ledger room, the host refuses an app payload that contains a top-level `yappers` key, so the app cannot impersonate host metadata.

When `ledger` is `false`, `update.yappers.ledger` is absent.

### Host-verified update metadata

Every update delivered by Yappers carries `update.yappers`, outside `update.payload`:

```js
{
  sender: {
    addr: "…",     // per-instance keyed digest
    device: "…"    // per-instance device digest
  },
  sequence: 7,     // the author's sequence number
  seen: [          // causal set; at most 64 entries
    { addr: "…", device: "…", sequence: 3 }
  ],
  ledger: { time: 1760000000000 } // only in a ledger room
}
```

- `sender.addr` and `sender.device` are verified by the host. The app cannot choose them.
- `sequence` is the author's own counter, not the receiver's arrival order. It can help order one author's updates.
- `seen` is the author's causal set. It may be empty. Treat it as a hint about what the author had received, not as a global order.
- `ledger.time` is present only in ledger rooms.
- `update.yappers` is the only trustworthy sender metadata. A payload field such as `payload.by` is just a string the sender chose.

Example fallback that works on standard hosts and Yappers:

```js
function senderOf(update) {
  const verified = update.yappers?.sender?.addr;
  const claimed = update.payload?.by;
  return {
    addr: typeof verified === "string" && verified ? verified : String(claimed || ""),
    verified: typeof verified === "string" && verified.length > 0,
  };
}
```

Display a claimed name only next to the verified address, never as proof of identity.

In a ledger room, never write a top-level `yappers` field into your payload. The host drops the update.

## Local storage

Yappers replaces the browser's storage with a per-instance shim:

- `localStorage` persists across app opens, encrypted at rest on this device. It is not sent to other members.
- `sessionStorage` lives only while the view is open.
- Both use strings only, like the web APIs.
- Key length: up to **256 bytes**. Value length: up to **64 KiB**.
- Total quota: **5 MiB** per app instance, counting keys and values.

```js
localStorage.setItem("draft", "hello");
const draft = localStorage.getItem("draft"); // "hello" or null
localStorage.removeItem("draft");
localStorage.clear();
```

`setItem` throws when a key, a value or the total quota is over its limit. Yappers saves changes shortly after they happen (after a short debounce) and flushes them when the app closes normally.

Not available: `indexedDB`, `caches`, `serviceWorker`, cookies, `navigator.storage`, and `navigator.sendBeacon`. Do not use them for persistence.

## Related

- [Manifest](manifest.md)
- [Security and sandbox](security.md)
- [Testing](testing.md)
- [Roadmap](roadmap.md)
