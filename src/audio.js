let ctx,
  master,
  muted = false,
  noise;
export function start() {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext();
    master = ctx.createGain();
    master.connect(ctx.destination);
    master.gain.value = muted ? 0 : 0.42;
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
}
export function mute(value) {
  muted = value;
  if (master)
    master.gain.setTargetAtTime(value ? 0 : 0.42, ctx.currentTime, 0.01);
}
function tone(f, end, t = 0, d = 0.12, type = "sine", v = 0.3) {
  if (!ctx || muted) return;
  const a = ctx.currentTime + t,
    g = ctx.createGain();
  let src =
    type === "noise" ? ctx.createBufferSource() : ctx.createOscillator();
  if (type === "noise") {
    src.buffer = noise;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(f, a);
    filter.frequency.exponentialRampToValueAtTime(end, a + d);
    src.connect(filter).connect(g);
  } else {
    src.type = type;
    src.frequency.setValueAtTime(f, a);
    src.frequency.exponentialRampToValueAtTime(end, a + d);
    src.connect(g);
  }
  g.gain.setValueAtTime(0.001, a);
  g.gain.linearRampToValueAtTime(v, a + 0.009);
  g.gain.exponentialRampToValueAtTime(0.001, a + d);
  g.connect(master);
  src.start(a);
  src.stop(a + d + 0.01);
}
export function sound(k, n) {
  if (["cash", "tip", "gold"].includes(k)) {
    tone(2700, 4100, 0, 0.09, "noise", 0.65);
    for (const [i, f] of (k === "gold"
      ? [880, 1175, 1568, 1760, 2350, 3136]
      : [1318, 1976]
    ).entries()) {
      tone(f, f, i * 0.085, 0.45);
      tone(f * 2, f * 2, i * 0.085, 0.25, "sine", 0.08);
    }
  } else if (k === "horn") {
    const f = (n === 2 ? 225 : 327) + Math.random() * 44;
    for (const t of n === 2 ? [0, 0.24] : [0])
      for (const offset of [1, 1.255])
        tone(f * offset, f * offset, t, 0.4, "sawtooth", 0.19);
  } else if (k === "brake" || k === "pop") {
    tone(2400, 540, 0, 0.48, "noise", 0.68);
    tone(1170, 640, 0, 0.35, "triangle", 0.15);
    if (k === "pop") {
      tone(180, 35, 0, 0.26, "square");
      tone(6900, 400, 0, 0.24, "noise", 1);
    }
  } else if (k === "flip") {
    tone(140, 38, 0, 0.22, "square");
    tone(160, 1050, 0.05, 0.54, "sawtooth", 0.18);
    tone(270, 60, 0.45, 0.24, "triangle");
  } else if (k === "alarm") {
    tone(550, 1090, 0, 0.56, "sawtooth", 0.13);
    tone(1090, 480, 0.4, 0.53, "sawtooth", 0.13);
  } else if (k === "buy" || k === "win") {
    (k === "win"
      ? [392, 523, 659, 784, 659, 784, 1046, 1318, 1568]
      : [523, 659, 784, 1046]
    ).forEach((f, i) => tone(f, f, i * 0.095, 0.4, "triangle", 0.45));
  } else if (k === "fine" || k === "ram" || k === "break" || k === "bump") {
    tone(380, 45, 0, 0.47, "sawtooth");
    tone(1900, 120, 0, 0.48, "noise", 0.85);
  } else if (k === "jump") tone(240, 640, 0, 0.16, "triangle", 0.16);
  else tone(390, 70, 0, 0.12, "triangle", 0.4);
}
