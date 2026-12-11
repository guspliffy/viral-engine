// Slice p2c (Jersey Devil, 11 Dec 2026): shots 19 (JD-GAP, hooves under the door) and 20 (F-DOOR, the girl drops the bar, the kick). SHOT-SPEC-P2 l.143-end. Raw px (the board mirrors).
// His part is only JD.doorLean (hooves, shadows); the girl: reachTo (both hands on the bar), turnTo (back to the door -> facing the lens, via front).
import { readFileSync } from "node:fs";
import { jdRoom } from "../../../../tools/svg2d/lib/folklore/sets/parts/jd-room.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { turnTo } from "../../../../tools/svg2d/lib/folklore/stock/turn.mjs";
import { bodyLight } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import { jdState } from "../../../../tools/svg2d/lib/folklore/sets/parts/jd-room.mjs";
import { doorLean } from "../../../../tools/svg2d/lib/folklore/cast/jersey-devil.mjs";

const TIM = JSON.parse(readFileSync(new URL("./timing.json", import.meta.url), "utf8")), SETS = TIM.sets;
const HH = 25.5, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
const girl = preset("girl-linen", { owner: "girl" });
const mk = (view, t, n, p, over) => { resetIds(); return jdRoom(view, t, { sets: SETS, seed: n, over: over ?? {}, p }); };
const rim = (R, person, pose, at, heads) => (R.light.fire ? bodyLight(person, pose, at, { ...R.light.fire, heads }) : R.light.cold ? bodyLight(person, pose, at, { from: R.light.cold.from, col: R.light.cold.col, a: R.light.cold.a, heads }) : "");

// ================================================================ SHOT 19  JD-GAP 53.30-54.90
const GAPK = 1, KMIN = 200;   // tunable: hoof k multiplier; lib: hooves in the gap k >= 180 (F7: the cloven split must read)
function shot19(t, x) {
  const u = t - x.t0, p = clamp(u / (x.t1 - x.t0)), R = mk("JD-GAP", t, 19, p, { F: 1200 + 40 * p });
  const a = R.door.anchors, A = a.gapA, B = a.gapB, mid = a.gapMid;
  const k = Math.max(KMIN, HH * (mid.s ?? A.s) * GAPK);
  const D = doorLean(u, { at: { x: mid.x, y: (A.y + B.y) / 2, k }, gap: 0.25, id: "jd19" });
  // F7: the split of each cloven hoof lets the firelight through (a thin warm wedge down the cleft, 0.04 k wide, 0.2 k deep)
  let split = ""; for (const g of D.hooves) if (g) split += `<path d="M${(g[0] - 0.02 * k).toFixed(1)},${g[1].toFixed(1)}L${(g[0] + 0.02 * k).toFixed(1)},${g[1].toFixed(1)}L${g[0].toFixed(1)},${(g[1] - 0.2 * k).toFixed(1)}Z" fill="#f2c27a" opacity="0.75"/>`;
  // Sol 21: the second hoof lands (f 16 = 53.83) and the weight comes onto the door: the light seam narrows, the lower boards darken and flex
  const w = ease((u - 0.53) / 0.2) * (1 - 0.15 * ease((u - 0.8) / 0.2)), W = (B.x - A.x) / 2 + 40, ym = (A.y + B.y) / 2;
  const flex = w > 0.01 ? `<g class="door-flex"><path d="M${(mid.x - W).toFixed(1)},${(ym - 0.62 * k * w).toFixed(1)}Q${mid.x.toFixed(1)},${(ym - 0.42 * k * w).toFixed(1)} ${(mid.x + W).toFixed(1)},${(ym - 0.62 * k * w).toFixed(1)}L${(mid.x + W).toFixed(1)},${(ym - 0.12 * k).toFixed(1)}L${(mid.x - W).toFixed(1)},${(ym - 0.12 * k).toFixed(1)}Z" fill="#17101f" opacity="${(0.55 * w).toFixed(2)}"/><rect x="${(mid.x - W).toFixed(1)}" y="${(ym - 0.14 * k * (1 + 1.6 * w)).toFixed(1)}" width="${(2 * W).toFixed(1)}" height="${(0.14 * k * 1.6 * w).toFixed(1)}" fill="#120c1a" opacity="${(0.8 * w).toFixed(2)}"/><path d="M${(mid.x - W).toFixed(1)},${(ym - 0.3 * k).toFixed(1)}Q${mid.x.toFixed(1)},${(ym - 0.3 * k + 0.1 * k * w).toFixed(1)} ${(mid.x + W).toFixed(1)},${(ym - 0.3 * k).toFixed(1)}" fill="none" stroke="#0c0812" stroke-width="${(3 + 5 * w).toFixed(1)}" opacity="${(0.7 * w).toFixed(2)}"/></g>` : "";
  return R.back + R.floor + R.mid + R.bedBack + R.cover + D.shadows + D.back + `<clipPath id="jd19s"><rect x="0" y="${(mid.x ? ym - 0.25 * k : 0).toFixed(1)}" width="1080" height="${(0.25 * k + 2).toFixed(1)}"/></clipPath><g clip-path="url(#jd19s)">${split}</g>` + flex + R.over + R.front + R.tail;
}

// Sol 20: the horseshoe as a close insert (top right, over the dark wall, never over her face): the shoe hangs from its nail, tilted by its slip, and swings after the kick
function shoeInset(t) {
  const st = jdState(SETS, t, 20).shoe; if (!st || st.off) return "";
  const cx = 860, cy = 400, rr = 170, sc = 9.5, th = (-25 * Math.min(1, st.slip ?? 0) + (st.swing ?? 0)) * Math.PI / 180, cs = Math.cos(th), sn = Math.sin(th);
  const P = (u, v) => { const X = u * cs - v * sn, Y = u * sn + v * cs; return `${(cx + X * sc).toFixed(1)},${(cy + 70 - Y * sc).toFixed(1)}`; };
  const U = `M${P(-4.6, 15.3)}L${P(-4.6, 8)}C${P(-4.6, 2.2)} ${P(4.6, 2.2)} ${P(4.6, 8)}L${P(4.6, 15.3)}`;
  let holes = ""; for (const [a, b] of [[-4.6, 12.5], [-4.6, 8.5], [-2.6, 4.6], [0, 3.6], [2.6, 4.6], [4.6, 8.5], [4.6, 12.5]]) holes += `<circle cx="${P(a, b).split(",")[0]}" cy="${P(a, b).split(",")[1]}" r="${(0.55 * sc).toFixed(1)}" fill="#0d0a12"/>`;
  return `<g class="shoe-insert"><circle cx="${cx}" cy="${cy}" r="${rr}" fill="#1a1424" stroke="#f2a93b" stroke-opacity="0.55" stroke-width="5"/><clipPath id="shi"><circle cx="${cx}" cy="${cy}" r="${rr - 3}"/></clipPath><g clip-path="url(#shi)"><path d="${U}" fill="none" stroke="#0d0a12" stroke-width="${(3.9 * sc).toFixed(1)}" stroke-linecap="round"/><path d="${U}" fill="none" stroke="#6c6678" stroke-width="${(3.1 * sc).toFixed(1)}" stroke-linecap="round"/><path d="${U}" fill="none" stroke="#b9b4c8" stroke-width="${(0.7 * sc).toFixed(1)}" stroke-linecap="round" opacity="0.7" transform="translate(-6 -6)"/>${holes}<circle cx="${cx}" cy="${cy + 70}" r="${(0.8 * sc).toFixed(1)}" fill="#d8d2e6" stroke="#0d0a12" stroke-width="3"/></g></g>`;
}

// ================================================================ SHOT 20  F-DOOR 54.90-56.40
const GA = actor(girl, { dir: 1 });
const near = (Y) => (Math.sin(Y * Math.PI / 180) >= 0 ? "R" : "L");
function shot20(t, x) {
  const u = t - x.t0, p = clamp(u / (x.t1 - x.t0)), R = mk("F-DOOR", t, 20, p, { F: 840 });
  const q = R.cam.project([92, 378, 0]), k = HH * q.s, fg = { x: q.x, y: q.y };
  const an = R.door.anchors, near1 = an.barE ?? an.barGrip, far1 = an.barGrip;
  const Y0 = 180;                                                       // back to us, facing the door
  const r0 = GA.rest(0), lean = 11 * ease((t - 54.95) / 0.4) * (1 - ease((t - 55.75) / 0.15));   // Sol 14: her weight goes into the door while the hands seat the bar
  let s0 = { ...r0, Y: Y0, pose: { ...r0.pose, pitch: (r0.pose.pitch ?? 0) + lean } };
  const tgt = (g) => () => [(g.x - fg.x) / k, (fg.y - g.y) / k];
  s0 = reachTo(GA, s0, "L", tgt(near1), { t, t0: 54.90, t1: 56.00, ramp: 0.33, pose: "hold", step: false, comfort: 1 });
  s0 = reachTo(GA, s0, "R", tgt(far1), { t, t0: 54.90, t1: 56.00, ramp: 0.33, pose: "hold", step: false, comfort: 1 });
  // turn 55.90-56.40 (front): from the reached state
  let pose = s0.pose, Y = s0.Y, xo = s0.x ?? 0;
  if (t >= 55.90) {
    const clip = turnTo(GA, { pose: s0.pose, Y: s0.Y, x: s0.x ?? 0 }, 0, { via: "front", dur: 0.5, lead: 0.1 });
    const s = play(t - 55.90, clip); pose = s.pose; Y = s.yaw; xo = s.x;
  }
  const kick = clamp((t - 55.63) / 0.1), jolt = 8 * Math.sin(Math.PI * clamp((t - 55.63) / 0.2));
  const shut = t >= 55.63 && t < 55.90;
  pose = { ...pose, head: { ...(pose.head ?? {}), nod: (pose.head?.nod ?? 0) + jolt }, expr: shut ? { state: "shut" } : { state: "fear", look: 0 } };
  void kick;
  const at = { x: fg.x + xo * k, y: fg.y, k, yaw: Y, on: "floorG" };
  logSurface({ id: "floorG", a: [fg.x - 500, fg.y], b: [fg.x + 500, fg.y] });
  x.face(at.x, at.y - 4.6 * k, 0.45 * k);
  const sh = t >= 55.63 && t < 55.80 ? 4 * Math.sin((t - 55.63) * 30 * 2.1) : 0;
  const body = drawLayered(girl, pose, at) + rim(R, girl, pose, at, 5) + shoeInset(t);
  const fr = R.back + R.floor + R.poolAt([92, 378], { r: 45 }) + R.mid + R.bedBack + R.cover + body + R.over + R.front + R.tail;
  return sh ? `<g transform="translate(${sh.toFixed(2)} ${(-sh * 0.5).toFixed(2)})">${fr}</g>` : fr;
}

export const shots = [{ shot: 19, draw: shot19 }, { shot: 20, draw: shot20 }];
