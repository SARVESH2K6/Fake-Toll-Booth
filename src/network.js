import { create, addPlayer, action, step } from "./game.js";
export class Session {
  constructor(onEvent, onExit) {
    this.onEvent = onEvent;
    this.onExit = onExit;
    this.state = null;
    this.sendIn = 0;
    this.room = null;
  }
  get self() {
    return this.state?.players.find((p) => p.id === this.id);
  }
  get host() {
    return !this.room || this.room.isHost;
  }
  solo() {
    this.id = "solo";
    this.state = create();
    addPlayer(this.state, this.id, "You");
  }
  async online(code) {
    if (!window.patch?.rooms)
      throw Error("Open the game on Patch to play online.");
    const api = window.patch.rooms;
    const room = code
      ? await api.join(code)
      : await api.create({ max: 4, keep: 1 });
    this.room = room;
    this.id = room.me.id ?? room.me;
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.leave();
        reject(Error("Room did not respond. Try again."));
      }, 12000);
      room.on("message", (data, from) => {
        if (from != null || !data?.state || this.room !== room) return;
        this.state = data.state;
        if (this.self) {
          clearTimeout(timer);
          resolve();
        }
        this.flush();
      });
      room.on("close", (e) => {
        if (this.room !== room) return;
        clearTimeout(timer);
        this.room = null;
        this.state = null;
        reject(Error("Room closed."));
        this.onExit(e.message || "Room closed.");
      });
    });
  }
  leave() {
    const r = this.room;
    this.room = null;
    this.state = null;
    r?.leave();
  }
  send(m) {
    if (this.room) this.room.send(m);
    else if (this.state) {
      if (m.a === "reset") this.solo();
      else action(this.state, this.self, m);
      this.flush();
    }
  }
  flush() {
    for (const e of this.state.events) this.onEvent(e);
    this.state.events = [];
  }
  update(dt, x, z) {
    if (!this.self) return;
    if (this.room) {
      this.sendIn -= dt;
      if (this.sendIn <= 0) {
        this.sendIn = 0.045;
        this.room.stream(
          new Uint8Array([
            128 + Math.round(127 * x),
            128 + Math.round(127 * z),
          ]),
        );
      }
    } else {
      action(this.state, this.self, { a: "move", x, z });
      while (dt > 0) {
        const h = Math.min(dt, 1 / 60);
        step(this.state, h);
        dt -= h;
      }
      this.flush();
    }
  }
}
