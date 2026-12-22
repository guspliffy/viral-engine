// La Lechuza in the air, her claw on the roof edge, loose feathers (A2, 22 Dec 2026).
import * as LZ from "../../legend-lz-look.mjs";
import { path, sample, taperLine } from "./kun-hands.mjs";
import { brush, surf, placeG, blendG, rowsOn, outline, rimEdge, fill, f1, sm, coat } from "./owl2-wings.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = LZ;
const FLY = { x: 540, y: 620, k: 190 };
// screen-right wing, hh from the shoulder: row 0 = the arm, last row = the tips
const W1 = [[[.2, .2], [1.0, .1], [1.7, -.7], [2.4, -1.1]], [[.25, 1.0], [1.1, 1.0], [2.0, .2], [2.6, -.7]], [[.3, 1.7], [1.3, 1.9], [2.4, 1.0], [2.8, -.4]]];
export function flight(pose = "FLY1", st = {}) {
  const { x = FLY.x, y = FLY.y, k = FLY.k, t = 0, beat = 0, jerk = 0 } = st, br = brush(Math.max(3, k * .016)); let back = "";
  const yy = y + sm(0, 1, jerk) * 90;
  for (const s of [-1, 1]) { const S = surf(placeG(W1.map((r) => r.map((p) => [p[0], p[1] + beat * p[0] * p[0] * .12])), x, yy + .45 * k, k, s)); back += fill(path(outline(S, 0, .9)), M.featD) + rowsOn(br, S, [{ v: 0, len: .3, n: 9 }, { v: .2, len: .3, n: 10 }, { v: .4, len: .62, n: 13, kind: "primary", tone: "lit" }], { seed: 4, t, k }); }
  return { back: br.defs() + back, front: "", at: { headAt: { x, y: yy, roll: 0, k, t }, neck: [x, yy + .5 * k], breast: [x, yy + 1.1 * k], spill: [x + .4 * k, yy + 1.2 * k] } };
}
export function land(u = 1, st = {}) { const c = coat({ ...st, y: (st.y ?? 560) - (1 - u) * 1700 }); return c; }
export function clawEdge({ x = 540, y = 1080, k = 400, grip = 1, pull = 0, t = 0 } = {}) { return { back: "", front: "", at: { claw: [x, y] } }; }
export function strayFeathers(t, { n = 6, at = 0, box = [0, 0, 1080, 1920], seed = 1, size = 90, wind = 0 } = {}) {
  const br = brush(4), q = t - at; if (q < 0) return ""; let s = "";
  for (let i = 0; i < n; i++) { const h = (m) => hash(seed * 31 + i * 7.7 + m), x = lerp(box[0], box[2], h(1)), y = lerp(box[1], box[3], h(2)) + q * (90 + 80 * h(3)), a = Math.sin(q * 2.2 + h(4) * 6) * .9 + h(5) * 6, l = size * (.6 + .7 * h(6)); s += br.put("covert", i + seed, "mid", [x, y], [x + Math.cos(a) * l, y + Math.sin(a) * l], l * .4); }
  return br.defs() + s;
}
