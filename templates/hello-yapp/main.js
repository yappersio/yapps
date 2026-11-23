// MIT License. Copyright (c) 2026 Yappers contributors.
//
// Hello, Yapp: the smallest useful Yapp. It sends one shared greeting per tap
// and rebuilds the list from the chat's updates.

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
  if (canWrite) {
    status.textContent = greetings.length === 1 ? "1 greeting" : `${greetings.length} greetings`;
  }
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
