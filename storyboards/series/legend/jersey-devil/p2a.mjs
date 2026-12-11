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
const T0 = 36.70, DIR = 1;   // the move clock of windowPress runs from the start of shot 12; his dir (raw): faces raw right = final left (the room side)
const px = (R, p) => { const q = R.cam.project(p); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };

// ---- him: ONE windowPress run over 12-14 (t from 36.70). taps = 37.70 / 37.97 (claw_tick), soften 39.07, blink 39.90, glare 41.53 (2 f before the leaf)
function devil(R, t) {
  const q = R.camRoom.project([220, 412, 118]), at = { x: q.x, y: q.y, k: HH * q.s };
  const u = t - T0;
  let s = JD.windowPress(u, { at, yaw: 22 * DIR, taps: [37.70 - T0, 37.97 - T0], soften: 39.07 - T0, blinkAt: 39.90 - T0, glareAt: 41.53 - T0 });
  if (R.state.flash > 0.05) s = { ...s, st: { ...s.st, rim: "cold" } };
  const D = JD.draw(s, undefined, { id: "jd", silent: false });
  return { s, D, at };
}

// ---- Mother in bed
function mumInBed(R, t, o = {}) {
  const h = px(R, [325, 362, 46]), f = px(R, [455, 372, 38]);
  return headInBed(t - T0, { person: mother, x: h.x, y: h.y, k: h.k, dir: 1, door: -1, eyes: "open", quiltUp: 0.4, turn: 20, body: { to: [f.x, f.y], kTo: f.k }, ...o });
}
// the girl lying in bed at (350, 338)
function girlInBed(R, t, o = {}) {
  const h = px(R, [350, 338, 46]), f = px(R, [455, 372, 38]);
  return headInBed(t - T0, { person: girl, x: h.x, y: h.y, k: h.k, dir: 1, door: -1, eyes: "closed", quiltUp: 0.5, body: { to: [f.x, f.y], kTo: f.k }, ...o });
}

const armOpt = (R, to) => ({ to, side: 1, t0: 38.70 - T0, up: 40.07 - 38.70, hold: 41.70 - 40.07, down: 42.30 - 41.70 });

export const shots = [
  { shot: 12, draw: (t, x) => {
    resetIds();
    const R = jdRoom("JD-WINDOW", t, { sets: x.TIM.sets, seed: 12, over: { push: [1100, 1130] }, p: clamp(x.u / (x.t1 - x.t0)) });
    const { D } = devil(R, t);
    return R.back + R.floor + R.mid + D.back + R.bedBack + mumInBed(R, t) + R.cover + D.front + R.over + R.front + R.tail;
  } },
  { shot: 13, draw: (t, x) => {
    resetIds();
    if (x.fr === "B") {
      const R = jdRoom("F-GBED", t, { sets: x.TIM.sets, seed: 13 });
      const e = t >= 40.60 ? { state: "fear", look: 0.8, up: 0.5 } : null;
      const g = girlInBed(R, t, t >= 40.45 ? { eyes: "open", ...(e ? { expr: e } : {}) } : {});
      return R.back + R.floor + R.mid + R.bedBack + g + mumInBed(R, t, { arm: armOpt(R, [0, 0]) }) + R.cover + R.over + R.front + R.tail;
    }
    const pr = clamp((t - 38.4) / 1.9), R = jdRoom("JD-WINDOW", t, { sets: x.TIM.sets, seed: 13, over: { push: [1130, 1220] }, p: pr });
    const { D } = devil(R, t);
    return R.back + R.floor + R.mid + D.back + R.bedBack + mumInBed(R, t, { arm: armOpt(R, [0, 0]) }) + R.cover + D.front + R.over + R.front + R.tail;
  } },
  { shot: 14, draw: (t, x) => {
    resetIds();
    const R = jdRoom("JD-WINDOW", t, { sets: x.TIM.sets, seed: 14, over: { pitch: 12 } });
    const shut = t >= 41.60;
    const { D } = devil(R, t);
    return R.back + R.floor + R.mid + (shut ? "" : D.back) + R.bedBack + mumInBed(R, t, { arm: armOpt(R, [0, 0]) }) + R.cover + (shut ? "" : D.front) + R.over + R.front + R.tail;
  } },
];
void reachTo; void actor; void play; void drawLayered; void logSurface; void TIM;
