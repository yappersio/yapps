# Shared state and realtime

Most Yapps that feel "live" need two things at once: state that survives (who is playing, what is loaded, the score) and changes that arrive at once (a seek, a cursor, "I'm here"). Yappers gives you one tool for each. Use both, for different jobs.

| | `sendUpdate` | `joinRealtimeChannel()` |
| --- | --- | --- |
| Stored | Yes, for everyone in the chat | No, never |
| Late joiner sees it | Yes, replayed in full | No |
| Speed | Paced (about one per second), delivered when peers sync | At once, to devices that have the app open |
| Size | 16,000 bytes of JSON | 128,000 bytes per frame |
| Order | Each author's own order; arrival order differs per device | Each sender's order; frames can be lost |
| Use it for | The state of the app | The fast path, presence, beats |

The rule: **everything a person who opens the app later must see goes in an update. Realtime only makes it faster.** If every realtime frame were lost, your app must still end up right.

## The pattern

1. **Durable state in updates.** Send an update on each real decision, not on every tick. Make the payload self-contained: the new state, not "add 5". Stamp it with the sender's clock (`at: Date.now()`) when time matters.
2. **Fold, never trust arrival order.** Each device gets updates in its own order. Build state with a pure function of all updates you have seen (`state = reduce(state, update)`), and order competing changes by something every device agrees on, such as `(at, update.yappers.sender.addr)` or the author's `update.yappers.sequence`.
3. **Realtime for the fast path.** Send the same change on the channel the moment it happens, so open devices act now instead of waiting for sync. Add short beats (once a second at most) for things that drift, like a playback position.
4. **Late joiners start from the updates,** then follow realtime. They need nothing special if step 1 is right.
5. **Refused realtime still works.** `channel.joined` can reject (`"busy"`, `"full"`, `"unavailable"`). Keep going on updates alone and say so calmly, for example "live sync is off".

```js
const channel = webxdc.joinRealtimeChannel();
let live = false;
channel.joined?.then(() => { live = true; }, () => { showNote("Live sync is off."); });
// A standard webxdc host has no `joined`: the channel just works or stays silent.
if (!channel.joined) live = true;

function act(change) {
  const payload = { ...change, at: Date.now() };
  apply(payload);                                   // here, at once
  if (live) channel.send(encode({ t: "ctl", ...payload })); // open devices, at once
  webxdc.sendUpdate(payload, "");                   // everyone, kept
}
```

## Clocks differ between devices

`at` is the sender's clock. Phones and computers are often a few seconds apart, so never compute "how long ago" from `at` alone. Estimate each peer's offset over realtime the way NTP does:

```js
// A sends { t: "ping", id, t0: A.now() }.
// B answers { t: "pong", to: A, id, t0, t1: B.now() }.
// A receives it at t3 = A.now():
const offset = t1 - (t0 + t3) / 2;   // B's clock minus A's
const roundTrip = t3 - t0;          // keep the sample with the shortest round trip
```

Then a change B stamped `at` happened at `at - offset` on A's clock. Re-ping every few seconds; keep the few samples with the shortest round trips.

Realtime frames carry no verified sender. Put an id of your own in them (a random per-device id works) and treat them as hints that the durable state confirms. Only `update.yappers.sender.addr` is verified.

## Example: watch together

The official **Watch together** Yapp follows this pattern exactly:

- Durable state, one update per load, play, pause, seek or speed change: `{ media: { name, bytes, hash }, playing, position, rate, at }`. Everyone picks the same local file (`webxdc.importFiles`); the SHA-256 shows when two people hold different files.
- Realtime: the same change at once, a position beat each second from whoever acted last, and ping/pong for clock offsets.
- Each device computes where the media should be: `position + rate * (now + offset - at)` while playing. Under 0.3 s off, nothing happens. Up to 1.5 s off, it nudges the playback speed by 5 % until it catches up. Past 1.5 s it seeks.
- A late joiner reads the newest update, plays from the computed position, and corrects itself as soon as the first beat and pong arrive.

The same shape fits a shared whiteboard (strokes in updates, the pen in realtime), a quiz (answers in updates, the countdown in realtime) or a board game (moves in updates, "your opponent is here" in realtime).

## Testing it

Test the pure parts without a browser: the fold, the offset estimate and the correction. The [official Yapps repository](https://github.com/yappersio/yappers-official-yapps) has a dependency-free test host with N peers, per-peer arrival order, a test clock and a realtime channel with latency, drops and refusal; its `test/watch-together.test.mjs` is a worked example. Check at least:

- two devices that receive the same updates in opposite orders show the same state;
- a late joiner whose clock is seconds off lands within half a second of the others;
- the app syncs through updates alone when `joined` rejects;
- a frame or update that is not what you expect never throws out of a listener.
