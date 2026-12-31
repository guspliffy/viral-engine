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
// the curse is shaped (Sol 3): stress pulses on THIR(teen) 2.75, ONE 4.90, DE(vil) 5.50 open the mouth to full, the unstressed syllables stay at half, and the head
// digs into the pillow (down 2.2 % hh, a 1.5 % swell) on each pulse: a jaw / brow change the stock face can't draw with the lids shut
const STRESS = [[2.75, 0.13], [3.12, 0.1], [4.9, 0.12], [5.5, 0.1]];
const stressAt = (t) => STRESS.reduce((m, [c, w]) => Math.max(m, Math.exp(-(((t - c) / w) ** 2))), 0);
function motherAt(R, t, x, k) {
  const h = pxAt(R, [325, 362, 46]), f = pxAt(R, [455, 372, 38]), st = stressAt(t), tk = clamp(x.talk("L02", t) * (0.5 + 0.7 * st)), kk = (k ?? h.k) * (1 + 0.015 * st);
  const expr = { state: tk > 0.03 ? "talk" : "calm", talk: tk, look: -1, blink: 1 };
  return headInBed(t, { person: mother, x: h.x, y: h.y + 0.022 * kk * st, k: kk, dir: 1, door: -1, eyes: "closed", quiltUp: 0.2, turnAt: -1, turnDur: 0.001, expr, body: { to: [f.x, f.y], kTo: f.k } });
}

// his shadow on the lit S wall (y 400), HUGE (Director F1): scale 2.3 (head + neck x 150-650, y 300-950 at f 12), the wall point moved W 28 cm (the plan `bundle`
// for the projection only) so the blob sits behind the bundle / Mother's side; it swells 2.5 % on a 2.2 s breath so the held profile is never dead; from "devil"
// the scale eases 2.3 -> SC_WING in 14 f so the opened wings span the wall (x 60-1020, y 250-1000)
const SC_RISE = 2.3, SC_WING = 1.25, SC_A = 1.4;   // SC_A: 2A's lens is 1.7x closer, so the same size would leave only a corner: 1.4 keeps the head in frame, the neck leaving the top
function shadowAt(R, t, s, o = {}) {
  const e = easeOutSine((t - 5.66) / 0.47), sc = (o.near ? SC_A : SC_RISE + (SC_WING - SC_RISE) * (t > 5.66 ? e : 0)) * (1 + 0.025 * Math.sin(Math.PI * 2 * t / 2.2) * (t > 5.66 ? 1 - e : 1));
  const S = JD.shadow(t, s, { cam: R.cam, light: FIRE_AT, bundle: [397, 352, 123], wall: { y: 400 }, hh: HH, dir: 1, id: "p1a", scale: sc, ...o });
  // director light fix (fix pass): the fire that casts him also LIGHTS the wall round him, so the flat #1a1422 shadow reads on a warm
  // wash instead of dark on dark (draft: the head was lost on the beams); flickers 4 % with the fire, fixed seedless sine (deterministic)
  const c0 = S.centre ?? [540, 640], c = Array.isArray(c0) ? c0 : [c0.x, c0.y], fl = 0.46 + 0.02 * Math.sin(t * 9.1) + 0.02 * Math.sin(t * 5.3 + 1);
  const wash = `<radialGradient id="p1a-wash" cx="${c[0].toFixed(1)}" cy="${(c[1] - 60).toFixed(1)}" r="620" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#f2b46a" stop-opacity="${fl.toFixed(3)}"/><stop offset="0.55" stop-color="#d98a4e" stop-opacity="${(fl * 0.45).toFixed(3)}"/><stop offset="1" stop-color="#d98a4e" stop-opacity="0"/></radialGradient><rect x="-200" y="-200" width="1480" height="2320" fill="url(#p1a-wash)"/>`;
  // keep the rising head on the lit wall under the beams (draft: it climbed into the ceiling): 150 px down, 0.9 round the blob
  const dy = o.near ? 0 : 150, k = o.near ? 1 : 0.9;
  return wash + `<g transform="translate(${c[0].toFixed(1)} ${(c[1] + dy).toFixed(1)}) scale(${k}) translate(${(-c[0]).toFixed(1)} ${(-c[1]).toFixed(1)})">${S.svg}</g>`;
}

function frame(t, x, view, p, over) {
  resetIds();
  const R = jdRoom(view, t, { sets: x.TIM.sets, over: view === "F-MPIL" ? over : { pitch: -7, ...(over ?? {}) }, p, seed: x.shot });
  const wing = t >= 5.66, sh = shadowAt(R, t, wing ? JD.wingsOpenShadow(t - 5.66) : JD.riseShadow(Math.min(0.9 + t * 0.625, 2.4))   /* frame 0 already shows the horned head coming up (strong frame 0) */, { near: view === "F-MPIL" });
  const pool = R.poolAt([440, 352], { r: 60 });
  const mk = view === "F-MPIL" ? pxAt(R, [325, 362, 46]).k : undefined;
  // 2A (F-MPIL, 11 Dec fix): the box bed's back panel fills the wall behind Mother's head, so the shadow goes over it (before Mother); the other frames keep it on R.back's wall
  const A = view === "F-MPIL";
  let svg = R.back + (A ? "" : sh) + R.floor + pool + R.mid + R.bedBack + (A ? sh : "") + motherAt(R, t, x, mk) + R.cover;
  if (view !== "F-MPIL") {
    svg += girlAt(R, t, x).svg;
    const hg = R.cam.project([440, 352, 146]); if (!(t >= 2.6 && t < 5.9)) x.face(hg.x, hg.y, 90);
    const hm = R.cam.project([325, 362, 46]); if (!(t >= 2.6 && t < 5.9)) x.face(hm.x, hm.y, 90);
  }
  return svg + R.over + R.front + R.tail;
}

export const shots = [
  { shot: 1, draw: (t, x) => frame(t, x, "JD-BED", easeOutSine((t - x.t0) / 2.5)) },
  { shot: 2, draw: (t, x) => x.fr === "A" ? frame(t, x, "F-MPIL", (t - 2.5) / 1.75, { push: [1150, 1190] }) : frame(t, x, "F-WIDE2", (t - 4.25) / 2.2, { F: 1150, push: [1150, 1190] }) },
];
