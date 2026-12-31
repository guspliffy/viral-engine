// Slice p2a (Jersey Devil, 11 Dec 2026): shots 12, 13, 14 (36.70-43.30), SHOT-SPEC-P2 lines 52-96. Raw px (the board mirrors).
// 12 JD-WINDOW: his face at the glass (windowPress), Mother in bed. 13A same + Mother's hand rises; 13B F-GBED STILL (the girl wakes). 14 JD-WINDOW pitch -5: the girl slams the shutter.
import { readFileSync } from "node:fs";
import { jdRoom } from "../../../../tools/svg2d/lib/folklore/sets/parts/jd-room.mjs";
import * as JD from "../../../../tools/svg2d/lib/folklore/cast/jersey-devil.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered, headInBed } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { reachTo } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";

const HH = 25.5, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const girl = preset("girl-linen", { owner: "girl" }), mother = preset("mother-mobcap", { owner: "mother" });
const TIM = JSON.parse(readFileSync(new URL("./timing.json", import.meta.url)));
const GA = actor(girl, { dir: 1 }), GSIDE = "L", GHEAD = -60;
const ARM_SIDE = 1, ARM_REACH = 0.97;
const T0 = 36.70, DIR = 1;   // the move clock of windowPress runs from the start of shot 12; his dir (raw): faces raw right = final left (the room side)
const px = (R, p) => { const q = R.cam.project(p); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };

// ---- him: ONE windowPress run over 12-14 (t from 36.70). taps = 37.70 / 37.97 (claw_tick), soften 39.07, blink 39.90, glare 41.53 (2 f before the leaf)
function devil(R, t) {
  const q = R.camRoom.project([220, 412, 118]), at = { x: q.x, y: q.y, k: HH * q.s };
  const u = t - T0, es = (a, b) => { const v = clamp((t - a) / (b - a)); return v * v * (3 - 2 * v); };
  // Sol 5: his menace -> recognition: as Mother's hand rises he draws his head back and a little down (38.90-39.80), eases forward again 41.25-41.50
  const wd = es(38.90, 39.80) * (1 - es(41.25, 41.50));
  at.y += 0.10 * at.k * wd; at.x += 0.08 * at.k * wd; at.k *= 1 - 0.07 * wd;
  let s = JD.windowPress(u, { at, yaw: 22 * DIR, taps: [37.70 - T0, 37.97 - T0], soften: 39.07 - T0, blinkAt: 39.90 - T0, glareAt: 41.53 - T0 });
  if (R.state.flash > 0.05) s = { ...s, st: { ...s.st, rim: "cold" } };
  const W = [[190, 95], [250, 95], [250, 150], [190, 150]].map(([wx, h]) => R.camRoom.project([wx, 400, h])), clip = "M" + W.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join("L") + "Z";
  const D = JD.draw(s, undefined, { id: "jd", clip });   // he is OUTSIDE: clipped to the window opening, drawn over the glass (R.mid), behind the bed
  return { s, D, at, svg: D.back + D.mid + D.front + (s.fog?.svg ?? s.fog ?? "") };
}

// ---- Mother in bed
function mumInBed(R, t, o = {}) {
  const h = px(R, [325, 362, 46]);   // no `body`: headInBed's arm needs the collar form (arm is dropped on a sleeper)
  return headInBed(t - T0, { person: mother, x: h.x, y: h.y, k: h.k, dir: 1, door: -1, eyes: "open", quiltUp: 0.4, turn: 20, cover: false, ...o });
}
// the girl lying in bed at (350, 338)
function girlInBed(R, t, o = {}) {
  const h = px(R, [350, 338, 46]), f = px(R, [455, 372, 38]);
  return headInBed(t - T0, { person: girl, x: h.x, y: h.y, k: h.k, dir: 1, door: -1, eyes: "closed", quiltUp: 0.5, body: { to: [f.x, f.y], kTo: f.k }, ...o });
}

// the hand's screen target: 0.15 hh below the window's bottom edge (the nearest pane edge) above Mother's head (SLICES D6: a screen target, not the 3D window)
const paneTarget = (R) => {
  const h = px(R, [325, 362, 46]), a = R.camRoom.project([190, 400, 95]), b = R.camRoom.project([250, 400, 95]), u = clamp((h.x - a.x) / (b.x - a.x));
  return [h.x + ARM_DX * h.k, a.y + (b.y - a.y) * u + 0.15 * h.k];
};
let ARM_DX = 0;
const armOpt = (R) => ({ to: paneTarget(R), side: ARM_SIDE, reach: ARM_REACH, t0: 38.70 - T0, up: 40.07 - 38.70, hold: 41.70 - 40.07, down: 42.30 - 41.70 });

export const shots = [
  { shot: 12, draw: (t, x) => {
    resetIds();
    const R = jdRoom("JD-WINDOW", t, { sets: x.TIM.sets, seed: 12, over: { push: [1100, 1130] }, p: clamp(x.u / (x.t1 - x.t0)) });
    const dv = devil(R, t).svg;
    return R.back + R.floor + R.mid + dv + R.bedBack + mumInBed(R, t) + R.cover + R.over + R.front + R.tail;
  } },
  { shot: 13, draw: (t, x) => {
    resetIds();
    if (x.fr === "B") {
      const R = jdRoom("F-GBED", t, { sets: x.TIM.sets, seed: 13 });
      // Sol 19: her eyes travel from Mother's face up the reach to the hand (40.45-40.80)
      const lk = clamp((t - 40.45) / 0.35), e = t >= 40.60 ? { state: "fear", look: 0.8 * lk, up: 0.5 * lk } : null;
      const g = girlInBed(R, t, t >= 40.45 ? { eyes: "open", ...(e ? { expr: e } : {}) } : {});
      return R.back + R.floor + R.mid + R.bedBack + mumInBed(R, t, { arm: armOpt(R) }) + R.cover + g + R.over + R.front + R.tail;
    }
    const pr = clamp((t - 38.4) / 1.9), R = jdRoom("JD-WINDOW", t, { sets: x.TIM.sets, seed: 13, over: { push: [1130, 1220] }, p: pr });
    const dv = devil(R, t).svg;
    return R.back + R.floor + R.mid + dv + R.bedBack + mumInBed(R, t, { arm: armOpt(R) }) + R.cover + R.over + R.front + R.tail;
  } },
  { shot: 14, draw: (t, x) => {
    resetIds();
    const u = t - x.t0, shutter = shutterAt(t);
    const R = jdRoom("F-GBED", t, { sets: x.TIM.sets, seed: 14, shutter });   // F3: the 13B framing, the girl kneels up on the bed, Mother stays visible below her
    const shut = t >= 41.60, dv = shut ? "" : devil(R, t).svg;   // behind the shut leaf: not drawn (no ghost logs)
    // the girl kneels (one knee) on the bed beside Mother's head, facing final LEFT (raw right: dir +1), her near hand to the leaf's free edge (screen target = R.shutterEdge, follows the leaf)
    const A = GA, K = A.kneel(6), s0 = K.at(2.25), ft = px(R, [360, 352, 36]), k = ft.k, at = { x: ft.x, y: ft.y, k, yaw: s0.Y, on: "bedG" };
    logSurface({ id: "bedG", a: [ft.x - 500, ft.y], b: [ft.x + 500, ft.y] });
    const e = R.shutterEdge, tg = () => (e ? [(e.x - ft.x) / k, (ft.y - e.y) / k] : [0.5, 2.5]);
    const st = reachTo(A, s0, GSIDE, tg, { t: u, t0: 0, t1: 0.82, ramp: 0.27, step: false });
    const pose = { ...st.pose };
    const tk = x.talk("L11", t);
    // Sol 6: alarm in brows, eyes and jaw from the cut until the shutter is shut and through the shout (fear carries the talk), then a held worry to Mother
    pose.expr = { state: "fear", look: 0.4, up: 0.3, ...(tk > 0.03 ? { talk: tk } : {}) };
    const hu = clamp((t - 42.33) / 0.267), hs = hu * hu * (3 - 2 * hu);
    if (hs > 0) pose.head = { ...pose.head, yaw: (pose.head?.yaw ?? 0) + GHEAD * hs, nod: (pose.head?.nod ?? 0) + 12 * hs };
    return R.back + R.floor + R.mid + (shut ? "" : dv) + R.bedBack + mumInBed(R, t, { arm: armOpt(R) }) + R.cover + drawLayered(girl, pose, at) + R.over + R.front + R.tail;
  } },
];
// the leaf (SHOT-SPEC 14): sets.shutter 0 -> 1 over f 8-12 (41.47-41.60), read from the set
function shutterAt(t) { return clamp((t - 41.47) / 0.13); }
void actor; void play; void TIM;
