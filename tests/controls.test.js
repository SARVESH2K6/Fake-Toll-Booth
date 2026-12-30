import { test } from "node:test";
import assert from "node:assert/strict";
import { movement, packet } from "../src/controls.js";
import server from "../src/room.js";
import { PerspectiveCamera, Vector3 } from "three";
test("A and D, diagonal keys, stick and combined input never swap on the network", () => {
  const room = { memory: {}, send() {} },
    seat = { id: "p", name: "p" };
  server.join(room, seat);
  const p = room.memory.s.players[0];
  for (let i = 0; i < 32; i++) {
    const yaw = (i * Math.PI) / 16,
      c = Math.cos(yaw),
      a = Math.sin(yaw);
    const camera = new PerspectiveCamera(53, 16 / 9, 0.075, 350);
    camera.position.set(6 * a, 3, 6 * c);
    camera.rotation.order = "YXZ";
    camera.rotation.set(-0.26, yaw, 0);
    camera.updateMatrixWorld();
    for (const x of [-2, -1, -0.36, 0.36, 1, 2])
      for (const z of [-1, 0, 1]) {
        const m = movement(x, z, yaw);
        server.stream(room, seat, packet(...m));
        assert.ok(Math.hypot(p.dx - m[0], p.dz - m[1]) < 0.007);
        const v = new Vector3(p.dx, 0, p.dz).project(camera);
        assert.equal(Math.sign(v.x), Math.sign(x));
        assert.ok(Math.hypot(...m) < 1.00001);
      }
  }
});
test("45 degree right diagonal cannot wrap to a negative byte", () => {
  assert.deepEqual([...packet(...movement(1, 1, Math.PI / 4))], [255, 128]);
  assert.equal(movement(1, 0, 0, true)[0], -1);
});
