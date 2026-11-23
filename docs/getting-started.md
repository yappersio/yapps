# Getting started: Hello, Yapp

This walkthrough builds a complete Yapp from five files, packs it into an `.xdc`, and opens it in Yappers. No framework, no build step and no network access are needed.

The finished result is in [`templates/hello-yapp`](../templates/hello-yapp). Use it as a reference while you follow the steps.

## 1. Make the folder

Create a folder for the app. Everything in this folder becomes the app:

```text
hello-yapp/
  index.html
  main.js
  style.css
  manifest.toml
  icon.png
```

The files must be at the **top level** of the folder, not inside another folder. `index.html` and `manifest.toml` are required. `icon.png` is optional for running, but catalogs and listings expect it, so include a 256×256 PNG.

## 2. Write `manifest.toml`

```toml
name = "Hello, Yapp"
description = "A tiny greeting app for a chat."
version = "1.0.0"
source_code_url = "https://github.com/you/hello-yapp"

[yappers]
min_api = 1
required = []
```

- `name` is the name Yappers shows. Keep it short and plain.
- `source_code_url` must point to the source code.
- `version` is your release version.
- `[yappers] min_api = 1` declares that the app uses Yappers extensions (API 1).
- `required = []` means the app needs no optional capabilities. API 1 has no capability ids, so keep it empty.

See [Manifest](manifest.md) for every field.

## 3. Write `index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light dark" />
    <title>Hello, Yapp</title>
    <link rel="stylesheet" href="style.css" />
  </head>
  <body>
    <main class="app">
      <h1>Hello, Yapp</h1>
      <p id="intro" class="intro"></p>
      <form id="greet-form" class="greet-form">
        <label class="sr-only" for="greeting">Your greeting</label>
        <input id="greeting" type="text" maxlength="200" autocomplete="off" placeholder="Say something nice" />
        <button id="send" type="submit">Send</button>
      </form>
      <p id="status" class="status" role="status" aria-live="polite"></p>
      <ul id="greetings" class="greetings"></ul>
      <p id="empty" class="empty">No greetings yet. Be the first.</p>
      <p id="preview" class="preview" hidden>
        Preview mode. Open this app in Yappers to share greetings with the chat.
      </p>
    </main>
    <script src="main.js" defer></script>
  </body>
</html>
```

## 4. Write `main.js`

```js
const live = Boolean(window.webxdc);
const host = window.webxdc;
const canWrite = host?.yappers ? host.yappers.canWrite !== false : true;
const serialKey = "hello-yapp.serial";

const intro = document.getElementById("intro");
const form = document.getElementById("greet-form");
const input = document.getElementById("greeting");
const button = document.getElementById("send");
const status = document.getElementById("status");
const list = document.getElementById("greetings");
const empty = document.getElementById("empty");
const preview = document.getElementById("preview");

const me = host?.selfName || "Someone";
intro.textContent = `You are ${me}. Everyone in this chat sees the same greetings.`;
preview.hidden = live;

if (!canWrite) {
  input.disabled = true;
  button.disabled = true;
  status.textContent = "This chat is read only.";
}

const greetings = [];

function render() {
  list.replaceChildren(
    ...greetings.map((greeting) => {
      const item = document.createElement("li");
      const who = document.createElement("strong");
      who.textContent = greeting.by;
      const text = document.createElement("span");
      text.textContent = greeting.text;
      item.append(who, document.createTextNode(": "), text);
      return item;
    }),
  );
  empty.hidden = greetings.length > 0;
  if (canWrite) status.textContent = greetings.length === 1 ? "1 greeting" : `${greetings.length} greetings`;
}

function apply(update) {
  const payload = update?.payload;
  if (!payload || typeof payload.text !== "string") return;
  const text = payload.text.trim().slice(0, 200);
  if (!text) return;
  const by = payload.by || "Someone";
  const at = Number(payload.at) || 0;
  const key = `${at}:${by}:${text}`;
  if (greetings.some((greeting) => greeting.key === key)) return;
  greetings.push({ key, text, by });
  greetings.sort((left, right) => left.key.localeCompare(right.key));
  render();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text || !canWrite) return;
  const update = { text, by: me, at: Date.now() };
  try {
    if (live) {
      host.sendUpdate(update, `${me}: ${text.slice(0, 60)}`);
    } else {
      apply({ payload: update });
    }
    input.value = "";
    status.textContent = "Sent.";
  } catch (_) {
    status.textContent = "That could not be sent. Try again.";
  }
});

if (live) {
  const saved = Number(localStorage.getItem(serialKey) || "0");
  host.setUpdateListener((update) => {
    apply(update);
    if (Number.isInteger(update.serial)) {
      localStorage.setItem(serialKey, String(update.serial));
    }
  }, saved);
} else {
  apply({ payload: { text: "Preview greetings appear here.", by: "Preview", at: 1 } });
}

render();
```

What the code does:

- `selfName` is the name this chat shows for you.
- `sendUpdate` sends one JSON update to everyone in the conversation.
- `setUpdateListener` receives the stored updates after the serial you saved, then new ones.
- `canWrite` is false for a read-only member; the form is disabled.
- In a plain browser, `window.webxdc` is absent, so the app shows preview mode instead of pretending to be a live chat.

## 5. Write `style.css`

```css
:root {
  color-scheme: light dark;
  --bg: #f5f7f8;
  --surface: #ffffff;
  --text: #18212a;
  --muted: #5b6773;
  --line: #d8dfe5;
  --accent: #176b4d;
  --accent-text: #ffffff;
  --focus: #1565c0;
  --radius: 12px;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #11161b;
    --surface: #1b232b;
    --text: #edf2f6;
    --muted: #a5b2bf;
    --line: #2e3b47;
    --accent: #49bd8d;
    --accent-text: #07110d;
    --focus: #82b1ff;
  }
}

* { box-sizing: border-box; }

body {
  margin: 0;
  padding: 16px;
  background: var(--bg);
  color: var(--text);
  font: 16px/1.45 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
}

.app {
  max-width: 560px;
  margin: 0 auto;
}

h1 { font-size: 1.5rem; margin: 0.25rem 0; }
.intro, .status, .empty, .preview { color: var(--muted); }

.greet-form {
  display: flex;
  gap: 0.5rem;
  margin: 1rem 0 0.5rem;
}

.greet-form input {
  flex: 1;
  min-width: 0;
  padding: 0.7rem 0.85rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--text);
  font: inherit;
}

.greet-form button {
  padding: 0.7rem 1.1rem;
  border: 0;
  border-radius: var(--radius);
  background: var(--accent);
  color: var(--accent-text);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.greet-form :disabled { cursor: not-allowed; opacity: 0.55; }

.status { min-height: 1.3em; font-size: 0.9rem; }

.greetings {
  display: grid;
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.greetings li {
  padding: 0.7rem 0.8rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  overflow-wrap: anywhere;
}

.preview {
  margin-top: 1rem;
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  border: 0;
}

:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  * { scroll-behavior: auto !important; transition: none !important; }
}
```

## 6. Add an icon

Put a 256×256 PNG named `icon.png` in the folder. Keep it small (well under 100 KB). The app still runs without one, but catalog and community listings need a picture.

## 7. Pack it

From the repository root:

```sh
node scripts/pack.mjs templates/hello-yapp
```

Output:

```text
dist/hello-yapp.xdc
```

The packer writes a real zip with the files at the archive root. You can also choose the output path:

```sh
node scripts/pack.mjs path/to/hello-yapp --out dist/hello.xdc
```

Do not commit the built `.xdc`; `.gitignore` already excludes `*.xdc` and `dist/`.

## 8. Test it

Open `dist/hello-yapp.xdc` in Yappers by sending it to yourself or to a test DM. See [Testing](testing.md) for a local preview without Yappers and for a two-person check.

## Common mistakes

- **The app is inside a subfolder in the zip.** Keep `index.html` at the archive root.
- **`manifest.toml` is missing or has no `name`.** Yappers needs a name to show the app card.
- **The file is still called `.zip`.** Rename it to `.xdc` or use the packer.
- **The app loads a font, script or image from the internet.** There is no network. Bundle every asset.
- **The app uses `sendToChat` or `importFiles`.** Those standard members are not available in Yappers yet. See [API](api.md).
- **The app asks for recovery words or a password.** Never do that. See [Security](security.md).

## Next

- [API reference](api.md)
- [Manifest reference](manifest.md)
- [Design guidelines](design-guidelines.md)
- [Publishing](publishing.md)
