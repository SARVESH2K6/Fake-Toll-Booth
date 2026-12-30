// A camera-relative diagonal can reach sqrt(2) on a world axis. Keep the
// direction intact before the room stream quantises each component to a byte.
export function movement(x, z, yaw, reverse = false) {
  if (reverse) x = -x;
  const c = Math.cos(yaw),
    a = Math.sin(yaw),
    d = Math.max(1, Math.hypot(x, z));
  return [(x * c + z * a) / d, (z * c - x * a) / d];
}
export function packet(x, z) {
  const scale = 127 / Math.max(1, Math.hypot(x, z));
  return new Uint8Array([
    128 + Math.round(scale * x),
    128 + Math.round(scale * z),
  ]);
}
export function preferences() {
  let data = {};
  try {
    data = JSON.parse(localStorage.getItem("ftb.controls") || "{}") || {};
  } catch {}
  return {
    reverse: !!data.reverse,
    invertX: !!data.invertX,
    invertY: !!data.invertY,
    follow: !!data.follow,
    sensitivity: Math.min(2, Math.max(0.4, Number(data.sensitivity) || 1)),
  };
}
