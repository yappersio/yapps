# Design guidelines

A Yapp is a small tool inside a conversation. It should feel like part of the chat: quick to open, clear about what it does, and honest about what it shares.

## Small and fast

- Prefer plain HTML, CSS and JavaScript. A framework is allowed, but it must earn its size.
- Aim for well under 1 MB packaged. A tiny app opens instantly and is easy to review.
- No build step is the simplest choice; the folder is the app.
- Avoid huge images, base64-encoded videos and large JSON snapshots.
- Render the first useful screen before doing expensive work.
- Batch updates. Send one update per action, not one per keystroke or animation frame.

## Offline by default

- There is no network. Do not load a CDN, web font, remote image, analytics script or API.
- Bundle every asset in the `.xdc`.
- The app must work with the network off. The host itself may be offline; your app should not depend on a server.
- Do not show a spinner that can never finish. If something is unavailable, say so.

## Works in any look

Yappers can run in a light or dark look, on a phone, tablet or desktop.

- Set `color-scheme: light dark` and provide both palettes with `prefers-color-scheme`.
- Use system fonts unless the app truly needs a bundled one.
- Do not copy Yappers' chrome or claim to be Yappers. Your app is a guest inside the conversation.
- Keep contrast strong in both looks. Do not use pure black text on pure white or low-contrast gray.
- Avoid hard-coded host colors; use your own small palette that works beside any host.
- Respect `prefers-reduced-motion`. Animation is optional polish, never required to understand the app.
- Do not use hover as the only way to reveal an action; touch devices have no hover.

## Mobile-friendly

- Include `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- Design for a 320 px wide screen first, then let it grow.
- Touch targets should be at least 44×44 CSS pixels.
- Keep the main action reachable with one hand; avoid tiny controls in corners.
- Use `overflow-wrap: anywhere` for names and messages that may be long.
- Test with the on-screen keyboard open. Inputs should not be hidden behind it.
- Do not rely on right-click, hover menus or drag-and-drop for core actions.

## Accessible

- Use real buttons, labels and form elements.
- Give every input a visible label or an accessible name.
- Keep a visible focus outline.
- Use `role="status"` or `aria-live="polite"` for short status changes.
- Do not use color alone to mean success, error or selection.
- Support keyboard navigation and screen readers.
- Write link text that says where it goes. Do not use "click here".

## Explain what the app does

Before someone taps **Open**, the app card shows the name, who sent it and the size. After opening, the app itself must answer:

- What is this? One sentence, not a slogan.
- What does it share? Say that updates are visible to everyone in the chat.
- What does it store? Say what is kept on this device and that it is not sent to other members.
- What can I do? Show the main action immediately; do not hide it behind a tutorial.
- What happens when the chat is read-only? Disable the controls and explain why.

Use plain words. "Everyone in this chat sees this list" is better than "collaborative state synchronization".

## Never ask for recovery words or passwords

A Yapp must never ask for:

- Yappers recovery words or a seed phrase
- a password, PIN or account login
- a private key, wallet key or API secret
- a payment card number or bank credentials

Yappers never asks for these inside a Yapp, and neither should you. The host chrome already says: **"Mini app: never type your recovery phrase here"**. A Yapp that asks is either broken or hostile. See [Security](security.md).

## Treat updates as public

Every `sendUpdate` goes to every member of the conversation and is stored in the chat history. Do not send:

- secrets or private keys
- someone else's personal data
- precise location, health data or other sensitive information
- hidden tracking identifiers

If the app needs private local data, keep it in `localStorage` on the device and say so. If it needs to share a result, share only what the group needs to see.

## Honest states

- **Empty:** explain what will appear and offer the first action.
- **Loading:** only if something can actually take time; otherwise render immediately.
- **Error:** say what failed and what the person can do. Do not blame the person.
- **Read-only:** disable inputs and explain, instead of silently ignoring taps.
- **Offline/realtime refused:** keep the persistent app usable and show a calm note.
- **Success:** confirm briefly; do not celebrate with a modal.

Never fake a Yappers dialog, trust card, permission sheet or system message inside your app. The app can draw anything in its own view; that is exactly why it must not impersonate the host.

## Copy

- Use short, specific labels: "Add item", "Send order", "Mark done".
- Avoid jargon: "chat", "app", "update" are fine; "payload", "serial" and "state sync" are not.
- Write errors as a next step: "That was too long. Keep it under 200 characters."
- Do not use dark patterns: no fake urgency, no hidden unsubscribe, no "are you sure" loops.
- Translate when you can. At minimum, keep the copy simple enough to translate later.

## A small checklist

- [ ] Opens to a useful screen in under a second.
- [ ] No network requests and no external assets.
- [ ] Light and dark look both readable.
- [ ] Works at 320 px and with the keyboard open.
- [ ] Every control is reachable by touch and keyboard.
- [ ] The app says what it shares and what it stores.
- [ ] Read-only, empty, error and offline states are handled.
- [ ] It never asks for recovery words, passwords or keys.
- [ ] It does not pretend to be Yappers.
