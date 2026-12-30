import { create, addPlayer, step, action } from "./game.js";
import { modes } from "../config/empire.js";

// Only the server can load private co-op snapshots. Never accept a world
// from a client. Creating a replacement room transfers the write lease.
async function openFranchise(room, player) {
  const key = "franchise_v1_" + player.id;
  const lease = room.code + "_" + room.now();
  try {
    if (player.saves)
      await player.saves.update("booth_room_v1", () => ({
        code: room.code,
        time: Date.now(),
      }));
    const record = await room.shared.update(key, (prior) => ({
      version: 1,
      lease,
      state: prior?.version === 1 ? prior.state : null,
    }));
    room.memory.franchise = { key, lease };
    if (record?.state?.mode === "empire") {
      room.memory.s = record.state;
      room.memory.s.events = [{ k: "news", v: "Co-op franchise restored!" }];
    }
  } catch (e) {
    if (e.code !== "not_signed_in")
      console.warn("co-op restore", e.code || e.message);
    room.memory.s.events.push({
      k: "news",
      v: "Keep this room code to return.",
    });
  }
  addPlayer(room.memory.s, player.id, player.name);
}
async function saveFranchise(room) {
  const f = room.memory.franchise,
    s = room.memory.s;
  if (!f || !s?.started) return;
  const state = JSON.parse(JSON.stringify({ ...s, events: [], players: [] }));
  try {
    const record = await room.shared.update(f.key, (prior) =>
      prior?.lease === f.lease
        ? { version: 1, lease: f.lease, state }
        : undefined,
    );
    if (record?.lease !== f.lease) {
      delete room.memory.franchise;
      s.events.push({
        k: "news",
        v: "A new room owns this save. Keep this room code.",
      });
    }
  } catch (e) {
    console.warn("co-op backup", e.code || e.message);
    s.events.push({
      k: "news",
      v: "Room backup delayed. Keep this room code.",
    });
  }
}
// Only Patch advances the shared world. Never trust a client's position or balance.
function join(room, player) {
  const mode = room.data?.mode;
  const creating = !room.memory.s;
  const s = (room.memory.s ??= create(
    typeof mode === "string" && Object.hasOwn(modes, mode) ? mode : "classic",
  ));
  if (
    creating &&
    s.mode === "empire" &&
    room.shared &&
    (player.saves || player.handle)
  )
    return openFranchise(room, player);
  addPlayer(s, player.id, player.name);
  if (s.mode === "cops" && !s.emp.inspector) s.emp.inspector = player.id;
}
function leave(room, player) {
  const s = room.memory.s;
  if (s) s.players = s.players.filter((p) => p.id !== player.id);
  if (s?.emp?.inspector === player.id)
    s.emp.inspector = s.players[0]?.id || null;
  if (room.memory.franchise) return saveFranchise(room);
}
function message(room, player, m) {
  const s = room.memory.s;
  if (!s || !m || typeof m !== "object") return;
  if (m.a === "reset" && room.host === player.id) {
    room.memory.s = create(s.mode);
    room.memory.ranked = false;
    for (const seat of room.players) join(room, seat);
    return;
  }
  if (m.a !== "move" && m.a !== "prestige")
    action(
      s,
      s.players.find((p) => p.id === player.id),
      m,
    );
}
function stream(room, player, b) {
  const s = room.memory.s;
  if (!s || b.length !== 2) return;
  action(
    s,
    s.players.find((p) => p.id === player.id),
    { a: "move", x: (b[0] - 128) / 127, z: (b[1] - 128) / 127 },
  );
}
function tick(room) {
  const s = room.memory.s;
  if (!s) return;
  if (!["wars", "cops"].includes(s.mode) || s.players.length > 1)
    step(s, 1 / 30);
  // Reliable snapshots at 10 Hz include all events since the last frame.
  const frame = (room.memory.frame = (room.memory.frame || 0) + 1);
  if (frame % 3 === 0 || s.events.length) {
    room.send({ state: s });
    s.events = [];
  }
  if (
    s.mode === "wars" &&
    s.won &&
    !room.memory.ranked &&
    room.shared &&
    frame >= (room.memory.retryAt || 0)
  ) {
    room.memory.ranked = true;
    const results = s.players
      .filter((p) => p.score > 0)
      .map((p) => ({ name: p.name, score: p.score }));
    if (results.length)
      return room.shared
        .update(
          "tycoon_top_v1",
          (old) =>
            [...(old || []), ...results]
              .sort((a, b) => b.score - a.score)
              .slice(0, 10),
          { public: true },
        )
        .catch(() => {
          room.memory.ranked = false;
          room.memory.retryAt = frame + 900;
        });
  }
  if (room.memory.franchise && frame % 900 === 0) return saveFranchise(room);
}
export default { join, leave, stream, message, tick };
