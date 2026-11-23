// MIT License. Copyright (c) 2026 Yappers contributors.
//
// Shared List: a small realtime checklist built from operations. Every peer
// applies the same operations, ordered by a per-item version, so arrival order
// cannot fork the list. `update.yappers.sender` is used when a Yappers host
// provides it; a standard host still works through the payload fields.

const VERSION = 1;
const serialKey = "shared-list.serial";
const live = Boolean(window.webxdc);
const host = window.webxdc;
const canWrite = host?.yappers ? host.yappers.canWrite !== false : true;
const selfAddr = host?.selfAddr || "preview-self";
const selfName = host?.selfName || "Someone";

const form = document.getElementById("add-form");
const input = document.getElementById("new-item");
const addButton = document.getElementById("add-button");
const status = document.getElementById("status");
const list = document.getElementById("list");
const empty = document.getElementById("empty");
const preview = document.getElementById("preview");
const readOnly = document.getElementById("read-only");

const items = new Map();

if (!canWrite) {
  input.disabled = true;
  addButton.disabled = true;
  readOnly.hidden = false;
}
preview.hidden = live;

function newId() {
  return (
    globalThis.crypto?.randomUUID?.() ||
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
  );
}

function newOpId() {
  return `${selfAddr.slice(0, 16)}-${Date.now()}-${newId()}`;
}

function isNewer(current, next) {
  if (!current) return true;
  if (next.at !== current.at) return next.at > current.at;
  if (next.by !== current.by) return next.by > current.by;
  return next.op > current.op;
}

function senderOf(update) {
  const verified = update?.yappers?.sender?.addr;
  const payload = update?.payload ?? {};
  return {
    addr: typeof verified === "string" && verified ? verified : String(payload.by || ""),
    name: String(payload.byName || "").slice(0, 80),
  };
}

function displayName(name, addr) {
  const short = typeof addr === "string" ? addr.slice(0, 8) : "";
  if (name && short) return `${name} (${short})`;
  return name || short || "someone";
}

function apply(update) {
  const payload = update?.payload;
  if (!payload || payload.v !== VERSION || typeof payload.id !== "string") return;
  const id = payload.id.slice(0, 128);
  if (!id) return;
  const sender = senderOf(update);
  if (!sender.addr) return;

  const at = Number(payload.at) || 0;
  const op = String(payload.op || `${at}:${sender.addr}:${payload.kind}`).slice(0, 200);
  const version = { at, by: sender.addr, op };
  const item = items.get(id) || { add: null, check: null, removed: null };

  if (payload.kind === "add" && typeof payload.text === "string") {
    const text = payload.text.trim().slice(0, 200);
    if (text && isNewer(item.add?.version, version)) {
      item.add = { version, text, byName: sender.name };
    }
  } else if (payload.kind === "check" && typeof payload.checked === "boolean") {
    if (isNewer(item.check?.version, version)) {
      item.check = { version, checked: payload.checked, byName: sender.name };
    }
  } else if (payload.kind === "remove") {
    if (isNewer(item.removed?.version, version)) {
      item.removed = { version, byName: sender.name };
    }
  } else {
    return;
  }

  items.set(id, item);
  render();
}

function visibleItems() {
  return [...items.entries()]
    .filter(([, item]) => item.add && !item.removed)
    .map(([id, item]) => ({
      id,
      text: item.add.text,
      addedBy: item.add.byName,
      addedByAddr: item.add.version.by,
      checked: Boolean(item.check?.checked),
      checkedBy: item.check?.checked ? item.check.byName : "",
      checkedByAddr: item.check?.checked ? item.check.version.by : "",
      at: item.add.version.at,
    }))
    .sort((left, right) => (left.at === right.at ? left.id.localeCompare(right.id) : left.at - right.at));
}

function render() {
  const entries = visibleItems();
  list.replaceChildren(
    ...entries.map((item) => {
      const row = document.createElement("li");
      row.className = "item";

      const label = document.createElement("label");
      label.className = "check";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = item.checked;
      checkbox.disabled = !canWrite;
      checkbox.setAttribute("aria-label", `Mark ${item.text} as done`);
      checkbox.addEventListener("change", () =>
        send({ kind: "check", id: item.id, checked: checkbox.checked }),
      );

      const text = document.createElement("span");
      text.className = item.checked ? "text done" : "text";
      text.textContent = item.text;
      label.append(checkbox, text);

      const meta = document.createElement("span");
      meta.className = "meta";
      meta.textContent = `Added by ${displayName(item.addedBy, item.addedByAddr)}`;
      if (item.checked) {
        meta.textContent += ` · Checked by ${displayName(item.checkedBy, item.checkedByAddr)}`;
      }

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "remove";
      remove.textContent = "×";
      remove.disabled = !canWrite;
      remove.setAttribute("aria-label", `Remove ${item.text}`);
      remove.addEventListener("click", () => send({ kind: "remove", id: item.id }));

      row.append(label, meta, remove);
      return row;
    }),
  );
  empty.hidden = entries.length > 0;
  if (canWrite) {
    status.textContent = entries.length === 1 ? "1 item" : `${entries.length} items`;
  }
}

function send(operation) {
  if (!canWrite) return;
  const now = Date.now();
  const id = operation.id || newId();
  const payload = {
    v: VERSION,
    kind: operation.kind,
    id,
    by: selfAddr,
    byName: selfName,
    at: now,
    op: operation.kind === "add" ? id : newOpId(),
  };
  if (operation.kind === "add") payload.text = operation.text;
  if (operation.kind === "check") payload.checked = operation.checked;

  try {
    if (live) {
      host.sendUpdate(payload, `${selfName} · Shared List`);
    } else {
      apply({ payload, yappers: { sender: { addr: selfAddr } } });
    }
    return true;
  } catch (_) {
    status.textContent = "That change could not be sent. Try again.";
    return false;
  }
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text || !canWrite) return;
  if (send({ kind: "add", text })) {
    input.value = "";
    input.focus();
  }
});

if (live) {
  const saved = Number(localStorage.getItem(serialKey) || "0");
  host.setUpdateListener((update) => {
    apply(update);
    if (Number.isInteger(update.serial)) {
      try {
        localStorage.setItem(serialKey, String(update.serial));
      } catch (_) {
        // A full storage quota must not stop the list from updating.
      }
    }
  }, saved);
} else {
  apply({
    payload: {
      v: VERSION,
      kind: "add",
      id: "preview-item",
      text: "Preview items appear here.",
      by: "preview-self",
      byName: "Preview",
      at: 1,
      op: "preview-item",
    },
  });
}

render();
