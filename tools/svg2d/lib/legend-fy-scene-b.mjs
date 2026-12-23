// The ladle (Funayurei): SCENE B, shots 11-23 (composer SB, 23 Dec 2026): the two ladles, the leak, the hand with the cord, the giving, the wall of water.
// ============================== USAGE ==============================
//   import * as B from "./legend-fy-scene-b.mjs";      B.draw("16", t, x) -> svg body      t = board time, x = the kit of CLIP/board.mjs. Pure functions of board time.
//   One function per framing takes a plain state and returns the whole frame: scoop hug floor three hear palms faceG give wait above crush. `draw` = the motion of each shot, typed from SHOT-SPEC into those states.
//   Shared: rimAll(svg, { side, col, a, w }) = a thin rim along the whole outline of a finished figure (note 5: P's figures carry a rim on the head only).
// ====================================================================
import * as FY from "./legend-fy-look.mjs";
import * as FP from "./legend-fy-plan.mjs";
import * as BO from "./legend-fy-boat.mjs";
import * as SEA from "./legend-fy-sea.mjs";
import * as FD from "./folklore/cast/fy-dead.mjs";
import { tower } from "./folklore/cast/fy-tower.mjs";
import { FM, aimCam, spot } from "./folklore/cast/fy-moves.mjs";
import { hand, handAt, cord, knockMove, sleeveEnd, path, tubePts, taperLine, lineW, drop } from "./folklore/cast/fy-hands.mjs";
import { ladle, ladleAt, pour } from "./folklore/cast/fy-ladle.mjs";
import * as IN from "./folklore/cast/fy-inserts.mjs";
import { makeNami } from "./folklore/base/people/fy-nami.mjs";
import { makeGran } from "./folklore/base/people/fy-gran.mjs";
import { scene, resetIds } from "./folklore/base/figure.mjs";
const { M, E, lerp, clamp, hash, mix } = FY, V = FP.VIEWS, D = Math.PI / 180, TAU = Math.PI * 2;
const r1 = (v) => Math.round(v * 10) / 10;
export const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, seg = (t, a, b) => sm((t - a) / (b - a)), out3 = (u) => 1 - (1 - clamp(u)) ** 3, bump = (t, a, d) => (t < a || t > a + d ? 0 : Math.sin(Math.PI * (t - a) / d));
const G = (tf, s) => (tf ? `<g transform="${tf}">${s}</g>` : s), scr = (s) => (s ? `<g style="mix-blend-mode:screen">${s}</g>` : ""), P = (d, f, a = 1) => `<path d="${d}" fill="${f}"${a < 1 ? ` opacity="${r1(a * 10) / 10}"` : ""}/>`;
const nami = makeNami(), gran = makeGran(), ONCE = {}, once = (k, f) => (ONCE[k] ??= f());
let X = null, TT = 0;   // the kit and the board time of the frame that is being drawn: faces read them (talk)
const talk = (id) => X.talk(id, TT);
const people = (m, cam, t, o = {}) => { const f = m.at(t); return { f, svg: scene(f.people, o.solids === false ? [] : f.solids, cam).svg }; };
export function rimAll(svg, o = {}) {
  const id = FY.uid("rm"), w = o.w ?? 5, s = o.side ?? 1;
  return `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feOffset in="SourceAlpha" dx="${-s * w}" dy="${o.dy ?? w * 0.7}" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="r"/><feFlood flood-color="${o.col ?? E.rimLamp}" flood-opacity="${o.a ?? 0.85}"/><feComposite in2="r" operator="in" result="c"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="c"/></feMerge></filter><g filter="url(#${id})">${svg}</g>`;
}
const push = (z, at, u, d = [0, 0], rot = 0) => FP.cam(1 + (z - 1) * u, at, d.map((v) => v * u), rot);

// ================================================================ 11 SCOOP
export function scoop(t, st = {}) {
  const s = SEA.sea("SCOOP", t, {}), b = BO.boat("SCOOP", t, {}), c = FD.scoopers(t, { dips: FP.SCOOPS[11], y: V.SCOOP.rail.y }), h = V.SCOOP.cordHand, sink = st.sink ?? 0;
  const hd = hand("reach", { x: h.x + 10 * Math.sin(t * 3) * (1 - sink), y: h.y + 30 + 460 * sink, k: h.k, ang: -100, fdir: -92, side: -1, who: "father", t, fore: 1.3, water: 0.5, owner: "father.R", cover: "water, frame edge", arm: true, rim: { side: 1, col: E.rimIce, a: 0.8 } });
  return G(st.cam, s.back + s.mid + c.back + hd.svg + c.hands + G(b.bob, b.back + b.mid + b.front) + s.front + scr(s.light + b.light));
}
// ================================================================ 12 RAIL open: the hug
const HUG = () => once("hug", () => { const m = FM.hugBoat({ a: gran, b: nami, face: () => ({ talk: talk("L11") }) }); return { m, cam: aimCam(m, 3.2, { x: 700, y: 860, k: 290, yaw: -130 }) }; });
export function hug(t, st = {}) {
  const s = SEA.sea("RAIL", t, { lanterns: 1 }), b = BO.boat("RAIL", t, { open: true, water: st.water ?? 0, crack: 1 }), q = HUG(), c = FD.crowd(t, { y: 1180, rows: 2, k: 150, turn: 1, at: [1400, 1100] });
  return G(st.cam, s.back + c.back + s.mid + G(b.bob, b.back + b.mid + rimAll(people(q.m, q.cam, st.h).svg, { side: 1 }) + b.front) + s.front + scr(s.light + b.light));
}
// ================================================================ 13 FLOOR
export function floor(t, st = {}) {
  const b = BO.boat("FLOOR", t, st.boat ?? {});
  return G(st.cam, b.back + b.mid + (st.on ?? "") + b.front + scr(b.light));
}
// ================================================================ 14 THREE
const PLANK = () => once("plank", () => { const m = FM.plank({ a: gran, push: (t) => X.push ?? 0.5 }); return { m, cam: aimCam(m, 0, V.THREE.heads.gran) }; });
const BAILT = 1.2, BAIL = () => once("bail", () => { const m = FM.bail({ a: nami, T: BAILT, to: 1, wet: 0.4 }); return { m, cam: aimCam(m, BAILT * 0.5, V.THREE.heads.nami) }; });
export function three(part, t, st = {}) {
  const w = st.water ?? 0.5, s = SEA.sea("THREE", t, { lanterns: st.lanterns ?? 0.6 }), b = BO.boat("THREE", t, { part, water: w, crack: part === "a" ? 1 : 0, leak: st.leak ?? 0, ...(part === "c" ? { oar: { u: st.oar ?? 0 } } : {}) });
  let ppl = "", over = "", dead = "", sea2 = "";
  if (part === "a") { const q = PLANK(); ppl = b.wet(rimAll(people(q.m, q.cam, t).svg, { side: 1 }), { x: 540, hw: 230 }); }
  if (part === "b") { const q = BAIL(), f = people(q.m, q.cam, st.b); ppl = b.wet(rimAll(f.svg, { side: 1 }), { x: 540, hw: 190 }); if (st.arc > 0) { const p = spot(q.cam, f.f.at.cup); over = SEA.arc(t, { from: p, via: [860, 760], to: [1040, 1180], u: st.arc, w: 70 }).svg; } }
  if (part === "c") { const c = FD.crowd(t, { y: 1330, rows: 2, k: 130, turn: 0 }); dead = c.back; const f = V.THREE.fist, h = hand("fist", { x: f.x, y: f.y + 380 * (1 - (st.fist ?? 0)), k: f.k, ang: -92, fdir: -90, side: 1, who: "father", t, fore: 0.9, water: 0.7, owner: "father.R", cover: "water", arm: true, rim: { side: -1, col: E.rimIce, a: 0.9 } }); sea2 = h.svg; }
  return G(st.cam, s.back + dead + s.mid + sea2 + G(b.bob, b.back + b.mid + ppl + b.front) + over + s.front + scr(s.light + b.light));
}
// ================================================================ 15 HEAR
const HOLD = () => once("hold", () => { const m = FM.holdUp({ a: nami, up: 0.8, turn: 2.75, wet: 0.4 }); return { m, cam: aimCam(m, 1.5, V.HEAR.heads.nami) }; });
export function hear(t, st = {}) {
  const s = SEA.sea("HEAR", t, {}), b = BO.boat("HEAR", t, { water: 0.55 }), q = HOLD(), f = people(q.m, q.cam, st.h), c = FD.crowd(t, { y: 1500, rows: 3, k: 250, turn: st.turn ?? 0, palms: st.palms ?? 0, both: true, at: [420, 1130], seed: 2 }), cup = spot(q.cam, f.f.at.cup);
  const po = st.pour > 0 ? pour(t, { from: [cup[0] + 70, cup[1] + 30], to: [cup[0] + 120, 1520], u: Math.min(1, st.pour), w: 46, arc: 30 }) : "";
  return G(st.cam, s.back + c.back + s.mid + (st.old ?? "") + G(b.bob, b.back + b.mid + b.wet(rimAll(f.svg, { side: 1 }), { x: 420, hw: 190 }) + b.front) + po + s.front + scr(s.light + b.light));
}
// ================================================================ 16 17 18 PALMS
const REACH = () => once("reach", () => { const m = FM.plank({ a: gran, push: 0.3, face: () => ({ expr: "urgent", talk: talk("L16"), look: [-0.6, 0.2] }) }); return { m, cam: aimCam(m, 0, V.PALMS.heads.gran) }; });
export function palms(t, st = {}) {
  const p = IN.palms(t, { shot: st.shot }); let g = "";
  if (st.shot === 17) { const q = REACH(); g = rimAll(people(q.m, q.cam, t).svg, { side: 1 }); }
  return G(st.cam, p.back + g + p.front);
}
// ================================================================ 19 FACE_G
const FACEG = () => once("faceg", () => { const m = FM.plank({ a: gran, push: 0.25, face: (t) => ({ expr: X.expr, talk: talk("L17"), look: X.look ?? [-0.3, 0.1], tears0: X.tears ?? 0.5 }) }); return { m, cam: aimCam(m, 0, V.FACE_G.heads.gran) }; });
export function faceG(t, st = {}) {
  const s = SEA.sea("FACE_N", t, {}), q = FACEG();
  return G(st.cam, s.back + s.mid + (st.behind ?? "") + rimAll(people(q.m, q.cam, t).svg, { side: 1, w: 7 }) + s.front + scr(s.light));
}
export function fists(t, st = {}) { const p = IN.palms(t, { shot: 16, nami: false, rise: 0 }); return G(st.cam, p.back + p.front); }
// ================================================================ 21 22a WAIT
const WAITS = () => once("wait", () => { const m = FM.waistDeep({ a: nami, wet: 0.6 }); return { m, cam: aimCam(m, 1, V.WAIT.heads.nami) }; });
export function wait(t, st = {}) {
  const s = SEA.sea("WAIT", t, { swell: 0.3, ring: st.ring }), b = BO.boat("WAIT", t, { water: 0.75 }), q = WAITS(), w = st.wall > 0 ? SEA.wall(t, { u: st.wall }) : { back: "", front: "" };
  return G(st.cam, s.back + w.back + G(b.bob, b.back + b.mid + b.wet(rimAll(people(q.m, q.cam, t).svg, { side: 1 }), { x: 540, hw: 165 }) + b.front) + s.mid + (st.up ?? "") + w.front + s.front + `<g opacity="${r1(1 - clamp((st.wall - 0.55) / 0.45))}">${scr(s.light + b.light)}</g>`);
}
// ================================================================ 22b ABOVE
const COVER = () => once("cover", () => { const m = FM.waistDeep({ a: nami, wet: 1, cover: 0.5 }); return { m, cam: aimCam(m, 0, V.ABOVE.heads.nami, { tilt: 0.45 }) }; });
export function above(t, st = {}) {
  const s = SEA.sea("ABOVE", t, { lanterns: 0 }), b = BO.boat("ABOVE", t, { water: 0.75, press: st.press ?? 0, oar: "in" }), r = FD.ring(t, { cord: "none", grab: st.grab ?? 0, press: 10 + 10 * (st.press ?? 0) }), q = COVER();
  return G(st.cam, s.back + r.behind + s.mid + G(b.bob, b.back + b.mid + b.wet(rimAll(people(q.m, q.cam, t).svg, { side: 1 }), { x: 536, hw: 110, y: 1010 }) + b.front) + r.front + s.front + scr(s.light + b.light));
}

// ================================================================ the shots
const S = {
  "11": (t, x) => scoop(t, { sink: seg(t, 1.4, 2.4), cam: push(1.05, [540, 1000], x.u) }),
  "12": (t, x) => hug(t, { h: 1.3 + 1.1 * out3(t / 0.5) + 0.6 * t, water: 0.1 * seg(t, 0.9, 2.3), cam: push(1.05, [560, 900], x.u) }),
  "13a": (t, x) => floor(t, { boat: { crack: 1, film: 1.4 * clamp(t / 1.4) }, cam: push(1.04, [540, 1200], x.u) }),
  "13b": (t, x) => { const j = x.word("L12", "broke") - x.t0; const k = 620, y = 1150; const H = [-1, 1].map((s) => hand("lay", { x: 540 + s * 260, y: y + 330, k, ang: -90 - s * 20, side: s, who: "gran", t, fore: 1.2, owner: s < 0 ? "gran.L" : "gran.R", cover: "sleeve, frame edge", arm: true }).svg).join(""); return floor(t, { boat: { crack: 1, film: 1.6, water: 0.2, jet: clamp((t - j) / 0.4) }, on: H, cam: push(1.04, [540, 1200], x.u) }); },
  "14a": (t, x) => { X.push = 0.4 + 0.6 * sm(t / 0.4); return three("a", t, { leak: 1, cam: push(1.03, [540, 900], x.u) }); },
  "14b": (t, x) => three("b", t, { b: t - FP.SCOOPS[14][0] + 0.18 * BAILT + BAILT, arc: clamp((t - 0.85) / 0.75, 0, 1.2), cam: push(1.03, [540, 900], x.u) }),
  "14c": (t, x) => three("c", t, { oar: t * 0.4, lanterns: lerp(1, 0.6, x.u), fist: out3((t - 0.7) / 0.7), cam: push(1.03, [540, 900], x.u) }),
  "15a": (t, x) => hear(t, { h: t, pour: (t - 0.7) / 0.4, cam: push(1.04, [540, 900], x.u) }),
  "15b": (t, x) => hear(t + 1.7667, { h: t + 1.7667, pour: 1, turn: (t - 0.55) / 0.34, palms: (t - 0.55) / 0.5, cam: push(1.04, [540, 900], 1) }),
  "15c": (t, x) => tower(t, { bend: (q) => clamp((q - 0.25) / 1.1) }),
  "16": (t, x) => palms(t, { shot: 16, cam: push(1.04, [600, 1000], x.u) }),
  "17": (t, x) => palms(t, { shot: 17, cam: push(1.04, [600, 1000], x.u) }),
  "18": (t, x) => palms(t, { shot: 18, cam: push(1.06, [600, 1200], x.u) }),
  "19a": (t, x) => { X.expr = "urgent"; return faceG(t, { cam: push(1.03, [540, 960], x.u) }); },
  "19b": (t, x) => fists(t, {}),
  "19c": (t, x) => { X.expr = "sayNo"; return faceG(t, { cam: push(1.03, [540, 960], x.u) }); },
  "20": (t, x) => G(push(1.04, [540, 1000], x.u), IN.give(t, { u: t / (x.t1 - x.t0) }).svg),
  "21": (t, x) => wait(t, { ring: [620, 1420, 0.1], cam: push(1.05, [540, 1000], x.u) }),
  "22a": (t, x) => wait(t, { wall: clamp((t - 0.85) / 0.85, 0, 1), cam: push(1.05, [540, 1000], 1) }),
  "22b": (t, x) => { const g = x.word("L19", "now") - x.t0; return above(t, { grab: (t - g) / 0.4, press: seg(t, g + 0.2, g + 1.1) }); },
  "23": (t, x) => G("", IN.crush(t).svg),
};
export function draw(shot, t, x) { X = { ...x }; TT = t; resetIds(); return S[shot](t - x.t0, x); }
export const IDS = Object.keys(S);
