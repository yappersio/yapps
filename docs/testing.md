# Testing a Yapp

Test in this order: the app logic in a plain browser, the packed file in Yappers, then the shared behaviour with a second person or device.

## 1. Check the JavaScript

Every `.js` file must parse:

```sh
node --check templates/hello-yapp/main.js
node --check templates/shared-list/main.js
```

`node --check` does not run the app. It catches syntax errors before you pack.

## 2. Preview in a plain browser

A Yapp is ordinary HTML, CSS and JavaScript. You can open `index.html` directly for a quick look, but `window.webxdc` does not exist there. Add a small development shim so the app has something to talk to.

Create `dev-shim.js` next to `index.html`:

```js
// Development only. Remove this file before packing.
(() => {
  const listeners = [];
  const updates = [];
  const selfAddr = "preview-self";
  const selfName = "Preview";

  function deliver(update) {
    updates.push(update);
    for (const listener of listeners) listener(update);
  }

  window.webxdc = {
    selfAddr,
    selfName,
    sendUpdateInterval: 1000,
    sendUpdateMaxSize: 16000,
    sendUpdate(payload, summary) {
      deliver({
        payload,
        serial: updates.length + 1,
        maxSerial: updates.length + 1,
        info: {
          serial: updates.length + 1,
          max_serial: updates.length + 1,
          document: "",
          summary: typeof summary === "string" ? summary : "",
          deletion: false,
        },
        yappers: {
          sender: { addr: selfAddr, device: "preview-device" },
          sequence: updates.length + 1,
          seen: [],
        },
      });
    },
    setUpdateListener(listener) {
      listeners.push(listener);
      return Promise.resolve();
    },
    joinRealtimeChannel() {
      const channelListeners = [];
      return {
        joined: Promise.resolve(),
        setListener(listener) {
          channelListeners.push(listener);
        },
        send(bytes) {
          for (const listener of channelListeners) listener(bytes);
        },
        leave() {},
      };
    },
    yappers: {
      api: 1,
      context: "dm",
      canWrite: true,
      ledger: false,
    },
  };
})();
```

Temporarily add it **before** your app script:

```html
<script src="dev-shim.js"></script>
<script src="main.js" defer></script>
```

Then open `index.html` in a browser. The app sees one local member, its own updates echo back, and realtime frames loop to the same view. Remove the shim and the script line before packing. The packer does not skip it automatically.

If your app uses ES modules (`type="module"`), serve the folder over HTTP instead of opening `file://`:

```sh
npx serve .
# or any static file server you already have
```

No package is required by this kit; this is only a local convenience.

### `webxdc-dev`

The community [`webxdc-dev`](https://github.com/webxdc/webxdc-dev) tool runs a Yapp folder and simulates a standard webxdc host, including multiple peers. Point it at the app folder and follow its README. It is a separate project, not part of this kit. Because it simulates the standard API, it will not provide the Yappers extensions unless its own documentation says so; your app must handle `webxdc.yappers` being absent.

## 3. Pack and open in Yappers

```sh
node scripts/pack.mjs my-yapp
```

1. Send `dist/my-yapp.xdc` to yourself, or to a test DM with a second account or device.
2. Tap the app card, then **Open**.
3. On the first app, read the introduction and type the confirmation word. Yappers shows a trust card for each new app with its name, who sent it, and where the file came from.
4. Check that the app name and description match the manifest.
5. Reopen the app. The storage and the update history should still be there.

### Two-person check

For a shared app, use two accounts or two devices in the same DM or group:

1. Open the app on both.
2. Add an item or send a greeting on one side.
3. Confirm the other side receives it without reopening.
4. Send at the same time from both sides. The app should converge to the same state, not fork.
5. Close and reopen one side. It should replay the history and match the other side.

### Read-only check

Open the app in a place where your member cannot write, such as a read-only channel. The app should detect `webxdc.yappers.canWrite === false`, disable its inputs and explain that it is read-only. It must not throw or show a broken form.

### Realtime check

In a DM, a group, a Space text channel or a Space app room:

1. Join the channel and wait for `channel.joined`.
2. Send a small frame and confirm it arrives on the other side.
3. Look for **Live** in Yappers' chrome.
4. Join a voice call on the same device and open the app in a Space app room. `joined` should reject with `"busy"`; the app should still work through `sendUpdate`.

Realtime is best effort. Do not test it by requiring every frame to arrive; test that the app stays usable when a frame is dropped.

### Offline check

1. Turn off the network after the app has opened.
2. The local UI, storage and existing history must still work.
3. Sends may be refused or delayed; show a clear message rather than a spinner forever.
4. Confirm the app makes no external requests: no CDN, font, image, analytics or API call.

### Edge cases

- Send an update close to 16,000 bytes and one over it. The over-limit one should fail in a way your UI handles.
- Send 30 updates quickly. The host paces them; do not assume all 30 arrive instantly.
- Put a 5 MB string in `localStorage`; `setItem` should throw and your app should handle it.
- Rotate the phone, resize the window, and use a narrow 320 px view.
- Switch between light and dark mode.
- Navigate with only a keyboard and check focus outlines.
- Try a long name, a name with emoji, and a name with right-to-left text.

## 4. Inspect the archive

A valid `.xdc` is a zip with `index.html` and `manifest.toml` at the root. On Windows, copy it to `.zip` and open it with any zip tool; on macOS or Linux, `unzip -l app.xdc` works too. If the files are inside a folder, the app will not open.

## 5. Before you publish

- [ ] `node --check` passes on every JavaScript file.
- [ ] The app opens in a plain browser with the shim.
- [ ] The packed app opens in Yappers.
- [ ] Shared updates arrive on a second device.
- [ ] Reopening restores history and storage.
- [ ] Read-only mode is clear.
- [ ] Light and dark mode both look right.
- [ ] There are no network requests and no external assets.
- [ ] No recovery words, passwords or secrets are requested.
- [ ] The manifest version is bumped.
- [ ] The built `.xdc` is not committed.

## Related

- [Getting started](getting-started.md)
- [API](api.md)
- [Security](security.md)
- [Publishing](publishing.md)
