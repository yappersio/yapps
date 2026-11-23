# Security and trust

A Yapp runs sealed off from the internet and from the rest of Yappers. That protects the chat from the app, but it does not make the app honest. A Yapp can draw anything inside its own view, including a fake Yappers dialog. The host chrome is outside the app and cannot be drawn over.

This page explains what the sandbox blocks, what people see before an app opens, and what a Yapp must never ask for.

## What users see before a Yapp opens

**The first time.** Yappers shows a one-time introduction before the first mini app opens. It explains that mini apps are made by other people, that they run in a sealed view, and that an app can lie inside its own screen. You type a confirmation word to continue.

**For each app.** Yappers shows a trust card with:

- the app's name and size
- who sent it into this chat
- where this device got it: the signed Yappers catalog, or a file sent in the chat

You choose whether to open it. A different app file, including a new version with a different hash, is a new app and asks again. Trust is remembered per account on this device.

The trust card is not a code audit. It tells you where the file came from and lets you decide. The signed catalog means Yappers vouches that the catalog entry is authentic; it does not mean every line of the app was reviewed.

**While the app is open.** Yappers' own header stays above the app with the app name, who sent it, **App info** and **Close app**. The warning **"Mini app: never type your recovery phrase here"** stays visible. Any Yappers dialog, menu or sheet hides the app view first, so the app cannot draw over a host confirmation.

## The sandbox

The app view is a separate native web view, not a browser tab and not part of the Yappers window. It is served from a private in-memory archive.

### No network

The Content Security Policy allows only the app's own origin, `data:` and `blob:` for content. `connect-src` has no internet origin. There is no HTTP or HTTPS server the app can reach.

On top of the policy, the host removes these before any app script runs:

- `RTCPeerConnection`, `webkitRTCPeerConnection`, `RTCDataChannel`
- `WebSocket`, `webkitWebSocket`, `WebTransport`, `EventSource`
- `indexedDB`, `caches`, `serviceWorker`, `navigator.storage`
- `navigator.sendBeacon`
- `navigator.mediaDevices`, `getUserMedia`, `webkitGetUserMedia`
- `document.cookie`

Resource hints such as `preconnect`, `dns-prefetch`, `prefetch`, `preload` and `prerender` are blocked, including hints added later from script.

### No popups, downloads or navigation away

- `window.open` cannot create a new window.
- Downloads are refused.
- Top-level navigation is allowed only to the app's own HTML files and `about:blank`.
- `frame-src`, `child-src` and `object-src` are `'none'`.
- Forms cannot submit (`form-action 'none'`), and `<base>` cannot change the origin (`base-uri 'none'`).
- Non-HTML documents such as SVG and PDF are served with an opaque sandbox and no script.

### No device permissions

Camera, microphone, geolocation, display capture, clipboard read, USB, serial, HID, payment, accelerometer, gyroscope and magnetometer are denied by policy. The app cannot ask the operating system for them.

On desktop, a fail-closed engine self-test runs before the first app opens in a process. On Android, the app gets its own WebView profile; on iOS, a non-persistent data store. Both block popups and deny capture requests.

### One app at a time

Yappers opens one app view at a time. Closing the app or changing account closes the view. The app's network and realtime channel end with it.

## What a Yapp can see

A Yapp can see:

- its own files and its own update history in this instance
- `webxdc.selfName` and the per-instance pseudonym `webxdc.selfAddr`
- every update in this app instance, including who sent it as a per-instance digest
- its own `localStorage` for this instance
- the size of the app and its own manifest

A Yapp cannot see:

- your account id, contacts or other chats
- files or messages outside this app instance
- other apps' storage
- your camera, microphone, location or clipboard
- the internet

`selfAddr` and the sender addresses in `update.yappers` are keyed digests. They are stable inside one app instance and different in another, so an app cannot follow a person across chats.

## What a Yapp stores

- `localStorage` is per app instance, device-local and encrypted at rest by Yappers. It is not sent to other members.
- The total quota is 5 MiB. A key is at most 256 bytes and a value at most 64 KiB.
- `sessionStorage` is memory only and disappears when the view closes.
- Cookies, `indexedDB`, `caches` and `serviceWorker` are not available.
- Removing the app from the chat deletes its storage on that device. Other members keep their own copy.

The app can always read its own storage. Do not put secrets there if the device may be shared.

## What a Yapp must never ask for

A Yapp must never ask for, or try to collect:

- **Yappers recovery words or a seed phrase.** Yappers never asks for them inside an app.
- **A password, PIN or account login.** Yappers has no app login.
- **A private key, wallet key, API secret or session token.**
- **A payment card number, bank credentials or a wallet seed.**
- **A screenshot or photo of any of the above.**
- **Permission to install, run or download something**, or to "update" Yappers from inside the app.
- **Permission to disable the sandbox, turn on the network or "verify" the app outside Yappers.**
- **Sensitive personal data** that the app does not need for its stated purpose.

A Yapp also must not:

- pretend to be Yappers, a trust card, a permission sheet or a system message
- ask someone to continue the conversation on another site or app to "finish" a task
- hide what it shares with the chat
- send tracking identifiers or contact data in an update

If a Yapp asks for any of these, close it with **Close app** and do not continue. Report it through the [community list](../community/README.md) or to the Yappers team.

## What a Yapp may ask for

Normal app data is fine when it is clear and necessary:

- a display name to show next to an item (a label, not an identity)
- list items, votes, orders, game moves or settings
- a confirmation before a destructive local action

Ask for the minimum. Say why you need it. Keep it in the app instance, and share only what the group needs to see.

## Updates are public to the chat

Every `sendUpdate` is stored and delivered to every member of the conversation. Treat it as a message in the chat:

- no secrets
- no personal data about people who did not choose to share it
- no hidden identifiers
- no content that would embarrass someone if the chat is exported

The host verifies who sent an update, but it does not filter what the update says. Sanitize text before rendering and never inject HTML from a payload.

## Reporting a problem

If an app asks for recovery words, tries to escape the sandbox, or impersonates Yappers, do not open it again. Report it with the app name, where you got it, and what it asked for. The community process is described in [`community/README.md`](../community/README.md).

## Related

- [API](api.md)
- [Design guidelines](design-guidelines.md)
- [Publishing](publishing.md)
