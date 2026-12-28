import { create, addPlayer, step, action } from "./game.js";

// Only Patch advances the shared world. Never trust a client's position or balance.
function join(room, player) {
  const s = (room.memory.s ??= create());
  addPlayer(s, player.id, player.name);
}
function leave(room, player) {
  const s = room.memory.s;
  if (s) s.players = s.players.filter((p) => p.id !== player.id);
}
function message(room, player, m) {
  const s = room.memory.s;
  if (!s || !m || typeof m !== "object") return;
  if (m.a === "reset" && room.host === player.id) {
    room.memory.s = create();
    for (const seat of room.players) join(room, seat);
    return;
  }
  if (m.a !== "move")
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
  step(s, 1 / 30);
  // Reliable snapshots at 10 Hz include all events since the last frame.
  const frame = (room.memory.frame = (room.memory.frame || 0) + 1);
  if (frame % 3 === 0 || s.events.length) {
    room.send({ state: s });
    s.events = [];
  }
}
export default { join, leave, stream, message, tick };
