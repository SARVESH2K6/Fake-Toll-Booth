const modes = ["classic", "empire", "rush", "bankrupt"];
const copy = (v) => JSON.parse(JSON.stringify(v));
const key = (m) => "booth_v1_" + m;
export function valid(record, m) {
  const s = record?.state;
  return (
    record?.version === 1 &&
    Number.isFinite(record.time) &&
    typeof record.rev === "string" &&
    s?.mode === m &&
    [s.cash, s.earned, s.t, s.paid, s.fooled].every(
      (n) => Number.isFinite(n) && n >= 0,
    ) &&
    Number.isInteger(s.level) &&
    s.level >= 0 &&
    s.level <= 4 &&
    s.players?.length === 1 &&
    s.players[0].id === "solo" &&
    Number.isFinite(s.players[0].x) &&
    Number.isFinite(s.players[0].z) &&
    Array.isArray(s.cars) &&
    s.cars.length === 12 &&
    s.cars.every((c) => c && (!c.live || Number.isFinite(c.z))) &&
    (!s.raid || s.cars.some((c) => c.live && c.id === s.raid.id)) &&
    s.own?.sign === true &&
    s.spawn?.length === 4 &&
    s.cones?.length === 4 &&
    (m === "classic"
      ? !s.emp
      : s.emp?.world >= 0 &&
        s.emp.world < 6 &&
        ["crew", "skill", "firms", "seen", "badges", "tasks"].every(
          (k) => s.emp[k] && typeof s.emp[k] === "object",
        ))
  );
}
const limit = (p) =>
  new Promise((res, rej) => {
    const t = setTimeout(() => rej(Error("Timeout")), 5500);
    Promise.resolve(p)
      .then(res, rej)
      .finally(() => clearTimeout(t));
  });
// Every writer starts from the revision it actually read. An older tab must
// never replace a newer run, including an intentional restart on another device.
export class Saves {
  constructor(api, storage, onStatus = () => {}) {
    this.api = api;
    this.storage = storage;
    this.onStatus = onStatus;
    this.data = {};
    this.local = {};
    this.remote = {};
    this.busy = {};
    this.blocked = {};
    this.remoteReady = {};
    this.id = "guest";
    this.stopped = false;
    this.ready = this.load();
  }
  path(m) {
    return "ftb." + this.id + "." + key(m);
  }
  read(m) {
    try {
      return JSON.parse(this.storage.getItem(this.path(m)));
    } catch {
      return null;
    }
  }
  async load() {
    try {
      const user = await limit(this.api?.getPlayer?.());
      this.id = user?.id || "guest";
      this.cloud = user
        ? this.api.saves
        : this.api?.has?.("local_saves")
          ? this.api.localSaves
          : null;
    } catch {
      this.id = "offline";
    }
    await Promise.all(
      modes.map(async (m) => {
        const here = this.read(m);
        this.local[m] = here?.rev;
        if (valid(here, m)) this.data[m] = here;
        if (!this.cloud) return;
        try {
          const there = await limit(this.cloud.get(key(m)));
          if (there && !valid(there, m)) return;
          this.remote[m] = there?.rev;
          this.remoteReady[m] = true;
          if (there && (!this.data[m] || there.time >= this.data[m].time))
            this.data[m] = there;
        } catch {}
      }),
    );
  }
  resume(m) {
    return this.data[m] ? copy(this.data[m].state) : null;
  }
  save(s, sync = false) {
    if (
      !s ||
      this.stopped ||
      !modes.includes(s.mode) ||
      s.players[0]?.id !== "solo"
    )
      return;
    const m = s.mode;
    if (this.blocked[m]) return this.conflict(m);
    const state = copy(s);
    state.events = [];
    Object.assign(state.players[0], { dx: 0, dz: 0, ttl: 0 });
    const time = Date.now();
    const entry = {
      version: 1,
      time,
      rev: time + "-" + Math.random().toString(36).slice(2),
      state,
    };
    if (!valid(entry, m)) return;
    if (this.read(m)?.rev !== this.local[m]) return this.conflict(m);
    this.data[m] = entry;
    try {
      this.storage.setItem(this.path(m), JSON.stringify(entry));
      this.local[m] = entry.rev;
      this.status = "Saved on this device";
    } catch {
      this.status = "Device save unavailable";
    }
    if (sync) return this.flush(m);
  }
  conflict(m) {
    this.blocked[m] = true;
    this.status = "Another save changed. Reload to continue safely.";
    this.onStatus(this.status);
  }
  flush(m) {
    if (!this.remoteReady[m] || this.blocked[m] || this.stopped) return;
    return (this.busy[m] ??= this.upload(m));
  }
  async upload(m) {
    try {
      do {
        const entry = this.data[m];
        if (!entry || entry.rev === this.remote[m]) break;
        const user = await this.api.getPlayer();
        if ((user?.id || "guest") !== this.id || this.stopped) return;
        // Patch set is conditional on the revision fetched by get.
        await this.cloud.set(key(m), entry);
        this.remote[m] = entry.rev;
        this.status = user ? "Saved to Patch" : "Saved on this device";
      } while (
        !this.stopped &&
        !this.blocked[m] &&
        this.data[m].rev !== this.remote[m]
      );
    } catch (e) {
      if (e?.code === "save_conflict") {
        // Keep the losing branch for recovery, but never promote it over
        // the other device on the next reload simply because its clock is ahead.
        try {
          const here = this.read(m);
          if (here && here.rev === this.local[m]) {
            this.storage.setItem(
              this.path(m) + ".conflict",
              JSON.stringify(here),
            );
            this.storage.removeItem(this.path(m));
          }
        } catch {}
        this.conflict(m);
      } else
        this.status = this.local[m]
          ? "Device saved · sync pending"
          : "Save pending";
    } finally {
      delete this.busy[m];
    }
  }
}
