// Jersey Devil slice p1a: shots 1 (JD-BED) and 2 (2A F-MPIL, 2B F-WIDE2). SHOT-SPEC-P1.md lines 96-134. Draws RAW (the board mirrors).
// Frame order: R.back, the wall shadow (his, S5), R.floor, pools, R.mid, R.bedBack, Mother (headInBed), R.cover, the girl + bundle, R.over, R.front, R.tail.
import { readFileSync } from "node:fs";
import { jdRoom } from "../../../../tools/svg2d/lib/folklore/sets/parts/jd-room.mjs";
import { resetIds } from "../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { actor, play } from "../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { drawLayered, headInBed } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { holdBoth } from "../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { bodyLight } from "../../../../tools/svg2d/lib/folklore/light.mjs";
import { logSurface } from "../../../../tools/svg2d/lib/contacts.mjs";
import * as JD from "../../../../tools/svg2d/lib/folklore/cast/jersey-devil.mjs";

const TIM = JSON.parse(readFileSync(new URL("./timing.json", import.meta.url)));
const HH = 25.5, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutSine = (v) => Math.sin(clamp(v) * Math.PI / 2);
const FIRE_AT = [458, 205, 20];
const girl = preset("girl-linen", { owner: "girl" }), mother = preset("mother-mobcap", { owner: "mother" });
const A = actor(girl, { dir: 1 }), clip = A.fallBack({ lead: 9, yaw: 70, stay: 0.3 }), m = clip.marks, T0G = m.kneeled + 0.4;
const pxAt = (R, p) => { const q = R.cam.project(p); return { x: q.x, y: q.y, k: HH * q.s, s: q.s }; };
const rim = (R, person, pose, at, heads) => (R.light.fire ? bodyLight(person, pose, at, { ...R.light.fire, heads }) : R.light.cold ? bodyLight(person, pose, at, { from: R.light.cold.from, col: R.light.cold.col, a: R.light.cold.a, heads }) : "");

// the knitted bundle as the held prop of holdBoth: grips 0.9 hh apart, both mittens under it
const bundleProp = (k, f, t) => ({ id: "bundle1", grip: [0, 0], grip2: [f * 0.9 * k, 0], k: 1, turn: false,
  draw: (x, y) => JD.blanket("bundle", 1, { at: [x + f * 0.45 * k, y], k, flip: f, t, id: "p1a" }).svg });

// the girl kneels on the bed's E end (440, 352, 36), both hands on the bundle; offering push 1.2 (+0.1 hh, 12 f), blink 1.9, smile -> calm at 5.70
function girlAt(R, t, x) {
  const tc = T0G + t, s = play(tc, clip), f = A.dir, at0 = pxAt(R, [440, 352, 36]), k = at0.k;
  const at = { x: at0.x + s.x * k, y: at0.y, k, yaw: s.yaw, on: "bed" };
  logSurface({ id: "bed", a: [at0.x - 500, at0.y], b: [at0.x + 500, at0.y] });
  const push = 0.1 * Math.sin(Math.PI * clamp((t - 1.2) / 0.4)), twitch = 0.05 * Math.sin(Math.PI * clamp((t - 6.2) / 0.1));
  const blink = t >= 1.9 && t < 2.02 ? 1 : 0, smile = t < 5.7;
  s.pose.expr = { state: smile ? "smile" : "calm", look: -1, blink };
  const hb = holdBoth(A, { pose: s.pose, Y: s.yaw, x: s.x }, at, bundleProp(k, f, t), { target: () => [f * (0.4 + push), 3.1 + twitch], t: T0G + t, t0: m.kneeled, reach: { t1: m.fall + 0.4 }, log: tc >= m.kneeled + 0.4 });
  hb.pose.expr = s.pose.expr;
  return { svg: drawLayered(girl, hb.pose, at) + hb.svg + rim(R, girl, hb.pose, at, 5), pose: hb.pose, at };
}

// Mother asleep, face to the wall (door -1), eyes shut, quilt to the chin; the stock turn fixed (turnAt -1); mouth moves on L02 with the lids shut
function motherAt(R, t, x, k) {
  const h = pxAt(R, [325, 362, 46]), f = pxAt(R, [455, 372, 38]), tk = x.talk("L02", t);
  const expr = { state: tk > 0.03 ? "talk" : "calm", talk: tk, look: -1, blink: 1 };
  return headInBed(t, { person: mother, x: h.x, y: h.y, k: k ?? h.k, dir: 1, door: -1, eyes: "closed", quiltUp: 0.2, turnAt: -1, turnDur: 0.001, expr, body: { to: [f.x, f.y], kTo: f.k } });
}

// his shadow on the lit S wall (y 400), through the bundle's plan centre
function shadowAt(R, t, s, o = {}) {
  return JD.shadow(t, s, { cam: R.cam, light: FIRE_AT, bundle: [425, 352, 123], wall: { y: 400 }, hh: HH, dir: 1, id: "p1a", ...o }).svg;
}

function frame(t, x, view, p, over) {
  resetIds();
  const R = jdRoom(view, t, { sets: x.TIM.sets, over, p, seed: x.shot });
  const wing = t >= 5.66, sh = shadowAt(R, t, wing ? JD.wingsOpenShadow(t - 5.66) : JD.riseShadow(Math.min(t, 2.4)));
  const pool = R.poolAt([440, 352], { r: 60 });
  const mk = view === "F-MPIL" ? pxAt(R, [325, 362, 46]).k : undefined;
  let svg = R.back + sh + R.floor + pool + R.mid + R.bedBack + motherAt(R, t, x, mk) + R.cover;
  if (view !== "F-MPIL") {
    svg += girlAt(R, t, x).svg;
    const hg = R.cam.project([440, 352, 146]); if (!(t >= 2.6 && t < 5.9)) x.face(hg.x, hg.y, 90);
    const hm = R.cam.project([325, 362, 46]); if (!(t >= 2.6 && t < 5.9)) x.face(hm.x, hm.y, 90);
  }
  return svg + R.over + R.front + R.tail;
}

export const shots = [
  { shot: 1, draw: (t, x) => frame(t, x, "JD-BED", easeOutSine((t - x.t0) / 2.5)) },
  { shot: 2, draw: (t, x) => x.fr === "A" ? frame(t, x, "F-MPIL", (t - 2.5) / 1.75, { push: [1150, 1190] }) : frame(t, x, "F-WIDE2", (t - 4.25) / 2.2) },
];
