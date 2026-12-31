// Wake the dead: ONE WORKED WHOLE FRAME PER FRAMING, all real parts together (K, the design check, 24 Dec 2026). The composers copy these numbers.
// ============================== USAGE ==============================
//   node storyboards/series/legend/draug/proof/frames.mjs <name | name,name | all> [outdir = out/K]     writes <outdir>/<name>.svg, prints KB + the notes of the gates
//   import { F, NAMES, frame, put, close } from "./frames.mjs";    F["9B"](t, o) -> the whole picture as svg body (mood, ids, set, figures, light, grade, vignette, grain); t = seconds of the SHOT; o = { bare: true } leaves grade / vignette / grain away
//   put(move, t, cam, x, z, yaw, { y, tilt, m })   a move at a place of the plan (metres), size and look-down from the camera.      close(move, t, i, [x, y, k], yaw)   person i's HEAD CENTRE at x, y, k px per head
//   Every frame stands with plain numbers in its own function: camera, places, yaw, u. What moves in the shot is named behind "MOVES:".
// ===================================================================
import fs from "node:fs";
import * as DR from "../../../../../tools/svg2d/lib/legend-dr2-look.mjs";
import * as DP from "../../../../../tools/svg2d/lib/legend-dr2-plan.mjs";
import * as Y from "../../../../../tools/svg2d/lib/legend-dr2-yard.mjs";
import * as SH from "../../../../../tools/svg2d/lib/legend-dr2-shore.mjs";
import * as DO from "../../../../../tools/svg2d/lib/legend-dr2-home.mjs";
import * as DX from "../../../../../tools/svg2d/lib/legend-dr2-props.mjs";
import * as D from "../../../../../tools/svg2d/lib/folklore/cast/dr2-dead.mjs";
import * as B from "../../../../../tools/svg2d/lib/folklore/cast/dr2-draug.mjs";
import * as P from "../../../../../tools/svg2d/lib/folklore/base/people/draug.mjs";
import { DR_MOVES as N } from "../../../../../tools/svg2d/lib/folklore/base/moves-draug.mjs";
import { MOVES } from "../../../../../tools/svg2d/lib/folklore/base/moves.mjs";
import { resetIds } from "../../../../../tools/svg2d/lib/folklore/base/figure.mjs";
const { M, E, clamp, lerp } = DR, { HH } = P, YD = DP.YARD;

// ---- who wears what (state table)
const olaV = () => P.makeOla({ cap: true, vest: true }), ola = () => P.makeOla({ cap: false, vest: false });          // 27-31 | 1-26
const liv = () => P.makeLiv({ feet: "boots" }), livSock = () => P.makeLiv({ feet: "sock" }), livShoe = () => P.makeLiv({ feet: "shoe" }), livHome = (feet = "boots") => P.makeLiv({ cap: false, coat: false, feet }), gran = () => P.makeGrandma({});
const once = new Map(), mk = (key, f) => { if (!once.has(key)) once.set(key, f()); return once.get(key); };          // a move is built once, outside the frame

// ---- helpers
const begin = (...mood) => { DR.resetIds(); resetIds(); DR.mood(...mood); };
const end = (s, o = {}, seed = 3) => DR.defs() + s + (o.bare ? "" : DR.grade() + DR.vignette() + DR.grain(seed));
const thin = (s, tol = 0.6) => P.slim(s, tol);          // rounds the paths of a heavy layer (not seen at 1080): the frame stays under 700 KB
const scr = (s) => `<g style="mix-blend-mode:screen">${s}</g>`, g = (tr, s) => `<g transform="${tr}">${s}</g>`;
export function put(move, t, cam, x, z, yaw, o = {}) { const q = DP.at(cam, x, o.y ?? 0, z); return P.putAt(move.at(t), { x: q.x, y: q.y, m: o.m ?? q.m, yaw, tilt: o.tilt ?? clamp((cam.h - 0.7) / q.Z, 0.02, 0.6) }); }
export function close(move, t, i, xyk, yaw, tilt = 0.08) { const f = move.at(t); return P.putAt(f, { cam: P.camAt(f.people[i], xyk, { yaw, tilt }) }); }
const st = (cam, x, z, y = 0) => { const q = DP.at(cam, x, y, z); return { x: q.x, y: q.y, m: q.m }; };
const bowlArt = (o = {}) => (p) => { const b = DX.bowl({ x: p.x, y: p.y - 0.05 * p.k / HH, m: p.k / HH, t: o.t ?? 1, tilt: p.tilt, full: p.full ? 1 : 0, steam: 0, seen: o.seen ?? "side" }); return b.svg + (b.front ?? ""); };
const steamAt = (q, m, t, o = {}) => DX.steam({ x: q.x, y: q.y, w: 0.17 * m, h: (o.h ?? 0.4) * m, t, a: o.a ?? 0.8, col: o.col ?? "#ffffff", seed: 2 });
const lidArt = (o = {}) => (p) => D.lid13({ x: p.x, y: p.y, m: p.h / DP.WHO.lid13.h, roll: p.tilt, yaw: 8, ...o }).all;

export const F = {};

// ================================================================ PART A: the churchyard, night
// 1 = the end of 17 (o.price: no cap, no vest is the state in BOTH). MOVES: run t, claw closes by 40 px, hands u from 0.4 / 0.5 / 0.8 s, push 1.00 -> 1.06 on Liv.
F["1"] = (t = 1.2, o = {}) => {
  begin("sea"); const cam = DP.cam("ROW", { dx: 0.22 }), S = Y.yard(cam, t, { waterOver: 0.35, seaGlow: 0.5, snow: 0.4 });   // cross 12 stays BEHIND Ola: S.front is drawn before the children
  const kids = put(mk("pig1", () => N.piggyback({ a: ola(), b: livSock(), look: 0.42, fear: 1, faceB: { expr: "fright", blink: 0, sea: 0.3, seaFrom: 1, look: [0.6, -0.2] } })), t, cam, -0.1, 17.5, -14), cap = kids.at.cap;
  const d = B.draug("climb", { ...st(cam, -0.32, 19.7), t, u: 0.8, wall: Y.wallTop(cam, 0).y, flip: true, hand: [cap.x + 30, cap.y - 30], look: [cap.x, cap.y], part: 0.4, glow: 0.6 });
  const hand = (x, y, v, side, a) => D.groundHand({ x, y, m: 1.15 * (y - 860) / 1.39, u: clamp((t - a) / 0.35), v, side, t, seed: x }).all;
  return end(S.back + S.mid + d.back + S.front + Y.shadowUnder(cam, -0.1, 17.5, 0.6) + S.light + hand(190, 1530, 1, 1, 0.4) + hand(850, 1500, 1, -1, 0.5) + kids.svg + d.front + d.hands + hand(730, 1800, 1, -1, 0.8) + scr(d.light), o);   // S.light BEHIND the children: it washes their colours out
};
// 2  MOVES: part .15 -> .4 on "drowned", one 0 -> 1 on "sister", her eyes jump to it, light on her cheek.
F["2"] = (t = 1.6, o = {}) => {
  begin("sea"); const cam = DP.cam("ROW", { zoom: 1.5, dz: 1.2, dh: 0.3 }), S = Y.yard(cam, t, { snow: 0.3, seaGlow: 0.6 });
  const kids = close(mk("pig2", () => N.piggyback({ a: ola(), b: livSock(), look: 0.8, fear: 1, side: "L", faceB: { sea: 0.45, seaFrom: 1, look: [0.8, 0], expr: "awe" } })), t, 1, [335, 1010, 540], -64);
  const d = B.draugHead({ x: 985, y: 900, k: 900, yaw: -25, part: 0.42, one: 1, look: [380, 1000], t, glow: 0.4, hang: 1.2 });
  return end(S.back + S.mid + S.light + d.back + kids.svg + d.front + scr(d.light), o);
};
// 3  MOVES: lid tilt 88 -> 58, hands u 0 -> 1 before it, his boots pass left to right behind.
F["3"] = (t = 0.8, o = {}) => {
  begin("sea"); const cam = { ...DP.cam("GROUND", { dx: 0.3, dh: 0.12 }), hy: 1010 }, S = Y.yard(cam, t, { graves: (i) => (i === 9 ? 0.75 : i === 10 ? 0.25 : 0), snow: 0.3 });
  const kids = put(mk("pig3", () => N.piggyback({ a: ola(), b: livSock(), look: 0.8, side: "R" })), t, cam, -0.35, 12.0, 84), L = D.lid({ cam, i: 9, wx: -0.62, wz: 12.8, wy: 0.02, heading: -90, tilt: 73, snow: 0.8, inside: true });
  const a = L.at.topL, b = L.at.topR, m = st(cam, 1.55, 12.8).m, h = (p, dx, side, v, s) => D.groundHand({ x: p[0] + dx * m, y: p[1] + 0.42 * m, m: m * 0.9, u: 1, v, side, t, seed: s, to: p }).all;
  return end(S.back + S.mid + kids.svg + L.all + h([Math.min(a[0], b[0]), a[1]], -0.2, 1, 0, 1) + h([Math.max(a[0], b[0]), b[1]], 0.2, -1, 0, 2) + Y.lip(cam, 9, 0.75) + S.front + S.light, o);
};
// 16  MOVES: climb u 0 -> 1 in 1.4 s, wave hits the wall at 1.9, claws 1, 2, 5 on the top.
F["16"] = (t = 0.95, o = {}) => {
  begin("sea"); const cam = DP.cam("WALL", { dz: 3.6, dx: -0.35, zoom: 1.12, py: 200 }), S = Y.yard(cam, t, { seaGlow: 1, waterOver: 0.3, snow: 0.4 });
  const cr = B.crowd(t, { cam, line: [[-1.5, 23.6], [2.1, 23.2], [3.6, 25]], dir: [0, 0], wave: false, open: 1, part: 1 }), kids = put(mk("pig16", () => N.piggyback({ a: ola(), b: livSock(), mode: "climb", look: 0.8, side: "R", u: (q) => q / 1.4, wet: 0.6, faceB: { sea: 0.35, seaFrom: -1 } })), t, cam, 0.55, 20.5, 42);
  const claw = (x, side) => { const p = Y.wallTop(cam, x), h = B.draugHand({ x: p.x, y: p.y - 0.03 * p.m, ang: 78, k: 0.42 * p.m, side, pose: "lay", t, seed: x + 3 }); return h.back + h.front; };
  return end(S.back + cr.back + S.mid + claw(-0.62, 1) + claw(-0.1, -1) + claw(1.6, 1) + S.light + kids.svg + S.front, o);
};
// 17A  beside him, left to right along the crosses; the first bundle rises over the wall far behind.
const CAM17A = { world: "yard", x: -3.4, z: 11.3, h: 1.2, head: 36, f: 1500, hy: 900 };   // from the church side, along the crosses to the wall
F["17A"] = (t = 1.0, o = {}) => {
  begin("sea"); const cam = CAM17A, S = Y.yard(cam, t, { seaGlow: 0.8, snow: 0.4, near: 1.2 });
  const d = B.draug("climb", { ...st(cam, 1.2, 20.3), t, u: 0.42, wall: Y.wallTop(cam, 1.2).y, part: 1, open: 0, glow: 0.9 });
  const kids = put(mk("pig17", () => N.piggyback({ a: ola(), b: livSock(), look: 0.85, side: "R", wet: 0.6, faceB: { sea: 0.25, seaFrom: -1 } })), t, cam, -2.15, 12.95, 68);
  return end(S.back + d.back + d.front + d.hands + scr(d.light) + S.mid + S.light + Y.shadowUnder(cam, -2.15, 12.95, 0.45) + kids.svg + S.front, o);
};
// 17B  "He didn't ask who would pay it": MOVES: blue-green climbs (sea .2 -> .7), he shuts his eyes a moment, opens them: decided.
F["17B"] = (t = 1.6, o = {}) => {
  begin("sea"); const cam = DP.cam("ROW", { zoom: 1.25, dz: -1 }), S = Y.yard({ ...cam, cut: 5 }, t, { seaGlow: 1, snow: 0.4 });
  const kids = close(mk("pig17b", () => N.piggyback({ a: ola(), b: livSock(), look: 0.35, side: "L", face: { expr: "decided", sea: 0.45, seaFrom: -1 }, faceB: { expr: "back", sea: 0.45, seaFrom: -1 } })), t, 0, [470, 990, 480], 18);
  return end(S.back + S.mid + S.light + kids.svg, o);
};
// 17C  the shout: MOVES: shout 0 -> 1 on "Get", the draug's climb u .7 -> 1, everything holds 0.5 s after "us!". Then F["1"] for 0.6 s.
F["17C"] = (t = 1.2, o = {}) => {
  begin("sea"); const cam = DP.cam("ROW", { dz: -0.5 }), S = Y.yard(cam, t, { waterOver: 0.3, seaGlow: 0.8, snow: 0.4 });
  const d = B.draug("climb", { ...st(cam, 0.55, 19.75), t, u: 0.82, wall: Y.wallTop(cam, 0.55).y, hand: [610, 560], look: [500, 900], part: 1, glow: 0.8 });
  const kids = put(mk("pig17c", () => N.piggyback({ a: ola(), b: livSock(), look: 0.42, shout: 1, wet: 0.6, faceB: { expr: "fright", blink: 0, sea: 0.3, seaFrom: 1 } })), t, cam, -0.42, 16.3, -14);
  return end(S.back + S.mid + d.back + d.front + d.hands + scr(d.light) + S.front + S.light + Y.shadowUnder(cam, -0.42, 16.3, 0.6) + kids.svg, o);
};
// 18  MOVES: row u = seconds / 3.2; graves follow it.
F["18"] = (t = 2.9, o = {}) => {
  begin("sea"); const cam = DP.cam("LONGROW"), S = Y.yard(cam, t, { snow: 0.4, seaGlow: 0.4 }), R = D.row(t, { cam, u: clamp(t / 3.2) });   // the row breaks the snow itself: no `graves` in the set
  const kids = put(mk("stand18", () => N.piggyback({ a: ola(), b: livSock(), mode: "stand", look: 0.6, side: "R" })), t, cam, -2.3, 5.2, 40);
  return end(thin(S.back + S.mid + R.back, 0.8) + Y.shadowUnder(cam, -2.3, 5.2, 0.6) + thin(kids.svg, 0.8) + R.mid.map((q) => thin(q.svg, q.i > 3 ? 0.8 : 0.5)).join("") + S.front + S.light, o);
};
// 18E  the last second of 18: the far end, all twelve up, the free place clean between the twelfth and the wall
const CAM18E = { world: "yard", x: 3.5, z: 9.3, h: 2.9, head: -23, f: 1650, hy: 640 };
F["18E"] = (t = 2.9, o = {}) => {
  begin("sea"); const cam = CAM18E, S = Y.yard(cam, t, { snow: 0.4, seaGlow: 0.6 }), R = D.row(t, { cam, u: 1, stand: [0, 0, 0, 0, 0, 0, 0, 0.1, 0.1, 0.1, 0.1, 0.1] });
  return end(S.back + S.mid + R.back + R.mid.map((q) => q.svg).join("") + S.front + S.light, o);
};

// ================================================================ PART B: home
F["4A"] = (t = 1.1, o = {}) => {
  begin("home"); const R = DO.home("TABLE", t, { outside: (b, q) => { const f = SH.farHouse(b, q, { back: 1, glow: 0.4, blink: 0 }); return f.svg + f.light; } }), [gp, op, lp] = [R.people.gran, R.people.ola, R.people.liv];
  const G = close(mk("warn", () => N.warn({ a: gran(), table: false, stool: false })), t, 0, gp, 26), O = close(mk("eat", () => N.spoonFalls({ a: ola(), table: false, drop: 9, up: 10, turn: -30, face: { expr: "listen", look: [-0.7, 0] } })), t, 0, op, -16), V = close(mk("wave", () => MOVES.wave({ a: livHome() })), t, 0, lp, 172);
  return end(thin(R.back, 0.5) + V.svg + R.mid + O.svg + G.svg + R.front + R.light, o);
};
// 4B  the same, pushed to the window. MOVES: push 1 -> 1.9 in 0.9 s, blink on at 2.6 and 3.4.
F["4B"] = (t = 2.8, o = {}) => {
  begin("home"); const R = DO.home("TABLE", t, { blink: 1, outside: (b, q) => { const f = SH.farHouse(b, q, { back: 1, glow: 0.6, blink: 0 }); return f.svg + f.light; } }), V = close(mk("wave", () => MOVES.wave({ a: livHome() })), t, 0, [R.people.liv[0] - 30, R.people.liv[1], R.people.liv[2]], 172), w = R.at("window"), z = 2.5;   // Ola, Grandma and the table have left the picture: they are nearer, so they move out faster (their own push z ** 1.8)
  return end(g(`translate(540 860) scale(${z}) translate(${-w[0]} ${-w[1] - 40})`, R.back + V.svg + R.light), o);
};
F["5"] = (t = 1.8, o = {}) => {
  begin("home"); const R = DO.home("WINDOW", t, { outside: (b, q) => { const f = SH.farHouse(b, q, { back: 1, glow: 1, blink: 0 }); return f.svg + f.light; } }), V = close(mk("st5", () => MOVES.stand({ a: livHome() })), t, 0, R.people.liv, 172), z = 1.22, w = R.at("hole");
  return end(g(DP.push(z, w, -0.4 * (w[0] - 540), 60), R.back + V.svg + R.front + R.light), o);
};
F["8"] = (t = 0.62, o = {}) => {
  begin("home"); const R = DO.home("DOOR", t, {}), O = close(mk("fall8", () => N.spoonFalls({ a: ola(), table: false, turn: 40, face: { blink: 0 } })), t, 0, [310, 1000, 300], 22);
  return end(R.back + O.svg + R.front + R.light, o);
};
F["24"] = (t = 1.2, o = {}) => {
  begin("straw"); const R = DO.home("STRAW", t, { hits: [0.9, 1.9, 2.9] }), W = close(mk("watch", () => N.watch({ a: ola(), b: livHome("sock"), window: 1, y: 0.25 })), t, 0, [410, 940, 195], 4), id = DR.uid("hp");
  return end(R.back + R.mid + W.svg + `<clipPath id="${id}"><rect x="-200" y="1475" width="1500" height="700"/></clipPath><g clip-path="url(#${id})">${R.mid}</g>` + R.front + R.light, o);   // the straw heap once more over the front face of the blanket
};
F["25"] = (t = 2.1, o = {}) => {
  begin("straw"); const R = DO.home("NIGHTWIN", t, { hits: [0.3, 1.3] }), O = close(mk("sit25", () => N.watch({ a: ola(), b: livHome("sock") })), 0.4, 0, R.people.ola, 6), G = close(mk("win", () => N.atWindow({ a: gran(), hand: "R", side: "R" })), t, 0, R.people.gran, 112), f = G.at.flame;
  const c = DO.nightCandle(t, { x: f.x, y: f.y + 60, h: 110, shake: 1 });
  return end(R.back + O.svg + R.mid + G.svg + R.front + R.light + c.light, o);
};
F["26"] = (t = 1.7, o = {}) => {
  begin("morn"); const R = DO.home("STRAWM", t, {}), W = close(mk("wake", () => N.wakeHim({ a: ola(), b: livHome("shoe"), y: 0.2 })), t, 1, R.people.liv, 0), id = DR.uid("hp");
  return end(R.back + R.mid + W.svg + `<clipPath id="${id}"><rect x="-200" y="1300" width="1500" height="800"/></clipPath><g clip-path="url(#${id})">${g("translate(0 -130)", R.mid)}</g>` + g("translate(0 -95)", R.front) + R.front + R.light, o);
};

// ================================================================ PART C: boathouse
F["6"] = (t = 1.2, o = {}) => {
  begin("night"); const S = SH.path(t, { glow: 0.35, back: 1, lights: 0.4 }), q = S.at("step", 5.5), V = P.putAt(mk("walk6", () => N.holdBowl({ a: liv(), walk: true, bowl: bowlArt({ seen: "above" }) })).at(t), { x: q.x, y: q.y, m: q.m, yaw: 172, tilt: 0.5 });
  return end(S.back + V.svg + steamAt(V.at.steam, q.m, t, { h: 0.7 }) + S.mid + S.front + S.light, o);
};
// 7  he does not move at all. MOVES: water, bowl lift 0 -> 1 on "cold?".
F["7"] = (t = 1.8, o = {}) => {
  begin("night"); const cam = DP.cam("BACK"), S = SH.boat(cam, t, { wetFloor: 0.8, drip: 0.6, door: 0 }), d = B.draug("seat", { ...st(cam, 0.25, 3.9), t }), V = put(mk("hold7", () => N.holdBowl({ a: liv(), bowl: bowlArt() })), t, cam, -0.62, 3.05, 142), m = st(cam, -0.62, 3.05).m;
  return end(S.back + d.back + d.front + d.hands + S.mid + SH.shadowUnder(cam, -0.62, 3.05, 0.4) + V.svg + steamAt(V.at.steam, m, t) + S.front + S.light + scr(d.light), o);
};
F["9A"] = (t = 1.2, o = {}) => {
  begin("night"); const cam = DP.cam("BACK"), S = SH.boat(cam, t, { wetFloor: 1, drip: 0.3 }), d = B.draug("rise", { ...st(cam, 0.25, 3.9), t, u: clamp((t - 0.3) / 1.2), pour: 0 }), V = put(mk("hold7", () => N.holdBowl({ a: liv(), bowl: bowlArt() })), 1.6, cam, -0.62, 3.05, 142), m = st(cam, -0.62, 3.05).m;
  return end(S.back + d.back + d.front + d.hands + S.mid + SH.shadowUnder(cam, -0.62, 3.05, 0.4) + V.svg + steamAt(V.at.steam, m, t) + S.front + S.light + scr(d.light), o);
};
// 9B and 10: the same framing. MOVES 9B: turnBend u .5 -> 1, part 0 -> 1, twitch at 3.1. 10: open 0 -> 1 in 5 frames from .15, mood night -> sea, steam white -> E.sea, jolt.
const face = (t, open, o) => {
  const cam = DP.cam("FACE"), S = SH.boat(cam, t, { wetFloor: 1, glow: open, drip: 0.4, barrel: false }), d = B.draug("turnBend", { x: 700, y: 1750, m: 595, u: 1, face: [600, 660], k: 700, part: 1, open, twitch: open ? 0 : 1, look: [330, 1250], t, glow: 0.3 + 0.7 * open });
  const V = close(mk("hold9" + open, () => N.holdBowl({ a: liv(), lift: 0.55, look: 1, bowl: bowlArt(), face: { expr: open ? "fright" : "awe", sea: open * 0.9, seaFrom: 1 } })), t, 0, [285, 1270, 270], 104), m = 270 / 0.21;
  return end(S.back + d.back + V.svg + d.front + d.hands + steamAt(V.at.steam, m, t, { h: 0.5, col: DR.mix("#ffffff", E.sea, open) }) + S.mid + S.front + S.light + scr(d.light), o);
};
F["9B"] = (t = 3.1, o = {}) => { begin("night"); return face(t, 0, o); };
F["10"] = (t = 0.6, o = {}) => { begin("sea"); return face(t, 1, o); };
// 11A  the hand closes, almost kindly
F["11A"] = (t = 1.0, o = {}) => {
  begin("sea"); const cam = DP.cam("FACE", { zoom: 1.2 }), S = SH.boat(cam, t, { wetFloor: 1, glow: 1, barrel: false }), V = close(mk("hold11", () => N.holdBowl({ a: liv(), lift: 0.35, bowl: bowlArt(), face: { expr: "fright", sea: 0.45, seaFrom: 1, look: [0.6, -0.5] } })), t, 0, [290, 900, 330], 62), b = V.at.bowl, m = 330 / 0.21;
  const d = B.draug("take", { x: 1010, y: 2300, m: 760, t, u: clamp(t / 1.2), hand: [b.x + 70, b.y - 10], aim: 172, part: 1, open: 1, look: [330, 900], lean: 0.2 });
  return end(S.back + d.back + V.svg + d.front + d.hands + steamAt(V.at.steam, m, t, { col: E.sea }) + S.front + S.light + scr(d.light), o);
};
// 11B  to the sea; Ola in the side door. MOVES: all three slide right / away with surf(t).fwd, her heels drag.
F["11B"] = (t = 2.6, o = {}) => {
  begin("sea"); const cam = DP.cam("OUT", { zoom: 1.32, px: 330, py: 860 }), S = SH.boat(cam, t, { wetFloor: 1, glow: 0.8, door: 1, glowAt: [0.6, 2, 6.2], him: 0, barrel: false }), s = B.surf(t), dq = st(cam, 0.55, 6.2);
  const V = put(mk("drag", () => N.dragged({ a: liv(), bowl: bowlArt(), hold: [-0.12, 2.35, 1.5] })), t, cam, -0.62, 5.3, 70), gp = V.at.grip, d = B.draug("take", { ...dq, t, u: 1, hand: [gp.x + 34, gp.y + 6], aim: 172, handScale: 0.85, turn: 35, wave: s.p, lean: 0.25, part: 1, open: 1, glow: 1, look: [gp.x, gp.y - 100] });
  const O = put(mk("run11", () => N.rush({ a: ola(), t0: 5, t1: 6, bowl: false })), 1.2, cam, -2.1, 6.1, 60);
  return end(S.back + O.svg + d.back + V.svg + d.front + d.hands + S.mid + S.front + S.light + scr(d.light), o);
};
// 12A  the snatch and the throw
F["12A"] = (t = 0.7, o = {}) => {
  begin("sea"); const cam = DP.cam("OUT", { zoom: 1.35, px: 250, py: 960, dhead: -6 }), S = SH.boat(cam, t, { wetFloor: 1, glow: 0.9, door: 1, him: 0, barrel: false }), q0 = st(cam, 0.6, 6.0), V = put(mk("st12", () => N.dragged({ a: liv(), bowl: false, hold: [-0.12, 2.35, 1.5] })), t, cam, -0.3, 5.6, 70), gp = V.at.grip, d = B.draug("take", { ...q0, t, u: 0.8, hand: [gp.x + 34, gp.y + 6], aim: 172, handScale: 0.85, part: 1, open: 1, glow: 0.6, look: [400, 900] });
  const O = put(mk("rush12", () => N.rush({ a: ola(), target: [0, 7.6, 4], bowl: bowlArt() })), t, cam, -0.72, 4.25, 66), p = DX.porridge({ from: [O.at.rim.x, O.at.rim.y], to: [d.at.face[0], d.at.face[1]], u: 0.14, m: 560, t });
  return end(S.back + d.back + V.svg + d.front + d.hands + O.svg + p.svg + p.steam + S.mid + S.front + S.light + scr(d.light), o);
};
// 12B  the hit: all shut from the hit outward. MOVES: porridge u .5 at 1.0 s, snap 0 -> 1, hot 0 -> 1, dark 0 -> 1.
F["12B"] = (t = 1.15, o = {}) => {
  begin("sea", "night", 0.5); const cam = DP.cam("FACE"), S = SH.boat(cam, t, { wetFloor: 1, glow: 0.3, barrel: false }), d = B.draug("flinch", { x: 700, y: 1750, m: 595, u: 0.5, face: [600, 700], k: 760, part: 1, open: 1, snap: 0.5, hit: [520, 720], hot: 0.5, hand: [300, 1480], t, look: [330, 1250] }), p = DX.porridge({ from: [60, 1500], to: [540, 760], u: 0.6, m: 700, t });
  return end(S.back + d.back + d.front + d.hands + p.svg + p.steam + S.mid + S.front + S.light + scr(d.light), o);
};

// ================================================================ PART D: shore, the wall of wood
F["13"] = (t = 2.6, o = {}) => {
  begin("sea"); const cam = DP.cam("LONG", { dh: 0.1 }), S = SH.shore(cam, t, { come: 1, glow: 1, tracks: 1 }), C = (line, rise, detail) => B.crowd(t, { cam, line, detail, rise, wave: false, dir: [0, 0] });
  const far = C([[-0.6, 6.2], [2.4, 6.6], [-3.6, 6.4], [5.2, 6.8], [-6.2, 7]], 0.55, 0), mid = C([[-1.9, 3.4], [1.0, 3.2], [3.6, 3.6], [-4.4, 3.8]], 0.7, 1), near = C([[0.2, 1.5], [-1.7, 1.4], [2.1, 1.6]], 0.85, 3);
  const kids = put(mk("pig13", () => N.piggyback({ a: ola(), b: liv(), look: 0.42, wet: 0.2, faceB: { sea: 0.3, seaFrom: 1 } })), t, cam, -0.25, -4.05, -14, { y: 0.49, m: 760 });
  return end(S.back + thin(far.back + mid.back + near.back, 0.9) + S.mid + SH.shadowUnder(cam, -0.25, -4.05, 0.7, { y: 0.49 }) + kids.svg + S.front + S.light, o);
};
F["14"] = (t = 3.95, o = {}) => {
  begin("sea"); const cam = DP.cam("LOW", { dh: 0.1 }), S = SH.shore(cam, t, { come: 0.8 }), w = SH.wave(t), W2 = SH.blackWater({ cam, reach: w.reach, wet: w.wet, phase: t, cut: -1.9, depth: 0.5 }), b = B.boots(cam, t, { line: [[-1.6, 2.4], [-0.3, 2.2], [1.1, 2.5], [2.4, 2.4]] });
  const kids = put(mk("pig14", () => N.piggyback({ a: ola(), b: liv(), look: 0.8, side: "R", wet: 0.5 })), t, cam, 0.35, -1.55, 38, { y: 0.19 });
  return end(S.back + b.back + S.mid + W2.back + kids.svg + W2.front + S.front + S.light + scr(b.light), o);
};
// 15  MOVES: pull 0 -> 1, free 0 -> 1 from 2.4, the hand goes back with the boot (grabFoot pull).
F["15"] = (t = 1.4, o = {}) => {
  begin("sea"); const cam = DP.cam("LOW", { dh: 0.5 }), S = SH.shore(cam, t, { come: 0.6 }), kids = P.putAt(mk("grab", () => N.piggyback({ a: ola(), b: liv(), mode: "grab", look: 0.95, side: "R", wet: 0.9, pull: 1, free: 0, faceB: { expr: "wetFoot", sea: 0.3, seaFrom: -1 } })).at(t), { x: 690, y: 1640, k: 225, yaw: 62, tilt: 0.05 }), a = kids.at.ankle, b = kids.at.boot, id = DR.uid("kg");   // the shaft of the boot is drawn once more over the claws: we must see WHAT he holds
  const h = B.draug("grabFoot", { m: 480, root: [-260, 1750], hand: [b.x - 62, b.y + 62], u: 1, t }), W2 = SH.blackWater({ from: [[-60, 1590], [1140, 1580]], to: [[-60, 2050], [1140, 2050]], m: 600, reach: 1, phase: t, glow: 0.6, depth: 1 });
  return end(S.back + S.mid + h.back + `<g id="${id}">${kids.svg}</g>` + h.front + (h.hands ?? "") + `<clipPath id="${id}c"><circle cx="${b.x + 62}" cy="${b.y - 40}" r="62"/></clipPath><g clip-path="url(#${id}c)"><use href="#${id}"/></g>` + `<g opacity=".9">${W2.back}</g>` + W2.front + S.front + S.light + scr(h.light ?? ""), o);
};
// 19A  the carpenter's lid slams down between Liv and the claw
F["19A"] = (t = 0.25, o = {}) => {
  begin("sea"); const cam = DP.cam("WALL", { dz: 1.4 }), S = Y.yard(cam, t, { seaGlow: 1, waterOver: 0.5, snow: 0.4 }), L = D.lid({ cam, i: 1, wx: 0.98, wz: 18.35, heading: 128, tilt: -4, snow: 0.2 });
  const d = B.draug("climb", { ...st(cam, 1.9, 19.9), t, u: 0.95, hand: [700, 960], look: [300, 1200], part: 1, open: 1, glow: 1 }), C = D.dead("carpenter", "turn", { ...st(cam, 0.36, 18.55), t, yaw: 62, u: 1 }), K = put(mk("cr19", () => N.crouch({ a: ola(), b: livSock(), u: 1, away: 0.6 })), t, cam, 0.42, 17.45, 25);
  return end(thin(S.back + S.mid + d.back + C.all + d.front + d.hands, 0.7) + scr(d.light) + S.light + L.all + D.puff(L.at.foot[0], L.at.foot[1], 480, 0.35, 3, 1.6) + Y.shadowUnder(cam, 0.42, 17.45, 0.9) + K.svg + S.front, o);
};
// 19  the whole wave breaks on the wall. MOVES: hit 0 -> 1 -> 0, splash 0 -> 1, brace u.
F["19"] = (t = 2.6, o = {}) => {
  begin("sea"); const cam = DP.cam("WALL", { dz: -0.9, dh: 0.2, dx: -0.2 }), S = Y.yard(cam, t, { seaGlow: 1, waterOver: 0.4, snow: 0.4 }), cr = B.crowd(t, { cam, line: [[-1.5, 20.4], [0.2, 20.5], [1.9, 20.4]], dir: [0, 0], wave: false, open: 1, part: 1, detail: 3 });
  const L = D.lidWall(cam, t, { u: 1, hit: 0.8, splash: 0.5 }), R = D.wallRow(t, { cam, turn: 0, brace: 0.8, st: { lod: 2 } }), K = put(mk("cr19b", () => N.crouch({ a: ola(), b: livSock(), u: 1, away: 0.3, look: 0 })), t, cam, 0.62, 16.0, -15);
  return end(thin(S.back + S.mid, 0.8) + thin(g("translate(0 -230)", cr.back), 0.8) + S.light + thin(L.all + R.all, 0.9) + Y.shadowUnder(cam, 0.62, 16.0, 0.9) + thin(K.svg) + S.front, o);   // the drowned stand ON the wall (-230 px): their faces look over the lids
};
// 20A  through the gap. MOVES: gap hand u, lids gap 1 -> 0, broken 0 -> 1.
F["20A"] = (t = 0.7, o = {}) => {
  begin("sea"); const cam = DP.cam("WALL", { dz: 1.2, dh: -0.1, dx: 0.1 }), S = Y.yard(cam, t, { seaGlow: 1, snow: 0.3 }), L = D.lidWall(cam, t, { u: 1, gap: 1 }), q = L.at.gap, K = put(mk("cr20", () => N.crouch({ a: ola(), b: livSock(), u: 1, away: 1, claw: [-1.6, 2.4, 0.4], look: -0.9 })), t, cam, 1.12, 16.9, -14), c = K.at.cap;
  const h = B.draug("gap", { m: 470, root: [q[0] + 30, q[1] - 30], hand: [c.x - 70, c.y - 50], u: 1, t });
  return end(S.back + S.mid + S.light + L.back + h.back + h.front + (h.hands ?? "") + L.front + Y.shadowUnder(cam, 1.12, 16.9, 0.8) + K.svg + S.front + scr(h.light ?? ""), o);
};
// 20B  shadows on the church wall. MOVES: shadowDead u 0 -> 1 three strikes, shadow draug sways, sea light dies, mood sea -> won.
F["20B"] = (t = 1.2, o = {}) => {
  begin("sea", "won", 0.3); const cam = DP.cam("CHURCH"), S = Y.yard(cam, t, { snow: 0.4 }), col = DR.mix(M.chwD, E.ink, 0.7), id = DR.uid("sh"), y0 = 1440;   // y0 = foot of the wall; the shadows lie over the windows too
  const a = D.shadowDead({ x: 215, y: y0 + 20, m: 200, u: 0.55, dir: 1, who: "carpenter", col }), b = D.shadowDead({ x: 40, y: y0 + 24, m: 185, u: 0.35, dir: 1, who: "plaits", col }), dr = B.shadowOf("break", { x: 900, y: y0 + 24, m: 215, u: 0.8, stalk: true, t }, col);
  return end(S.back + S.mid + `<clipPath id="${id}"><rect x="0" y="610" width="1080" height="830"/></clipPath><g clip-path="url(#${id})" opacity=".9">${b.all + a.all + dr}</g>` + S.front + S.light, o);
};

// ================================================================ PART E: the price
F["21"] = (t = 2.2, o = {}) => {
  begin("won"); const cam = { ...DP.CAM.WALL, x: 0.75, z: 13.9, h: 2.3, hy: 700 }, S = Y.yard(cam, t, { snow: 0.3 }), L = D.lidWall(cam, t, { u: 1 }), R = D.wallRow(t, { cam, turn: 1, eyes: 1, look: [0, 0.9], step: 0 });   // high over the children: every face is free and looks down at Liv
  const O = put(mk("st21", () => MOVES.stand({ a: ola() })), t, cam, 0.4, 16.3, 172), V = put(mk("st21b", () => MOVES.stand({ a: livSock() })), t, cam, 0.92, 16.35, 186);
  return end(thin(S.back + S.mid + L.all, 0.9) + thin(R.all, 0.5) + Y.shadowUnder(cam, 0.4, 16.3, 0.5) + thin(O.svg) + Y.shadowUnder(cam, 0.92, 16.35, 0.4) + thin(V.svg) + S.front + S.light, o);
};
const CAM30 = { world: "yard", x: 4.3, z: 19.75, h: 2.2, head: -110, f: 1580, hy: 500 };   // END turned to the row (key-i7): crosses 12, 11 and their closed lids run off to the left
const CAM22 = { world: "yard", x: 2.6, z: 18.5, h: 1.25, head: -128, f: 1500, hy: 900 };
F["22"] = (t = 1.6, o = {}) => {
  begin("won"); const cam = CAM22, S = Y.yard(cam, t, { snow: 0.3, near: 2.2 }), K = put(mk("behind", () => N.behindMe({ a: ola(), b: livSock() })), t, cam, 0.45, 16.3, 10);
  const dk = (who, x, y, yaw) => D.dead(who, "turn", { x, y, m: 760, t, yaw, u: 1, eyes: 1 }).all;
  return end(S.back + S.mid + Y.shadowUnder(cam, 0.45, 16.3, 0.8) + K.svg + S.front + dk("plaits", 40, 2350, 160) + dk(4, 1060, 2350, -160) + S.light, o);
};
// 23  MOVES: bend u 0 -> 1 in 1.3 s, nod 0 -> 1 at 1.7.
F["23"] = (t = 1.5, o = {}) => {
  begin("won"); const cam = { ...CAM22, x: 3.2, z: 17.6, head: -100 }, S = Y.yard(cam, t, { snow: 0.3 }), m = 760, C = D.dead("carpenter", "bend", { x: -500, y: 1900, m, yaw: 75, t, u: 1, nod: 0, eyes: 1, look: [0.8, 0.1], earth: 1 });
  const K = P.putAt(mk("behind23", () => N.behindMe({ a: ola(), b: livSock(), side: "R", face: { expr: "beg", look: [-0.8, -0.1], tear: 0.6 } })).at(1.4), { x: 800, y: 1960, m, yaw: -50, tilt: 0.05 });
  return end(S.back + S.mid + K.svg + C.all + S.front + S.light, o);
};
const CAM27 = { world: "yard", x: 3.7, z: 19.7, h: 1.75, head: -135, f: 1300, hy: 760 };   // from the sea end back over the row: the church, eleven closed graves; the free place lies behind the camera
F["27"] = (t = 2.4, o = {}) => {
  begin("morn"); const cam = CAM27, S = Y.yard(cam, t, { lids: (i) => i < 12, bare: (i) => i === 12, graves: (i) => (i === 12 ? 0.6 : 0), skipFree: true, kelpOn: 0.5 }), sl = DX.sledge({ cam, x: 2.0, z: 16.5, yaw: 80 }), L = D.lidOnGrave(cam, 12, { slide: 0.35 });
  const O = put(mk("push27", () => N.pushLid({ a: olaV(), u: 0.85, way: 0.8, lid: [0, 1.35, 1.35] })), t, cam, 2.22, 17.6, 135), V = put(mk("spoon27", () => N.spoonGrave({ a: livShoe() })), t, cam, 0.25, 16.75, 45);
  return end(S.back + S.mid + sl.back + sl.front + Y.shadowUnder(cam, 0.25, 16.75, 0.5) + V.svg + L.all + Y.shadowUnder(cam, 2.2, 17.6, 0.6) + O.svg + S.front + S.light, o);
};
const CAM28 = { world: "yard", x: 1.2, z: 13.4, h: 1.35, head: 8, f: 1500, hy: 860 };
F["28"] = (t = 2.9, o = {}) => {
  begin("morn"); const cam = CAM28, S = Y.yard(cam, t, { lids: true, pit: 1 }), p = S.at("lean13"), L = D.lid13({ x: p.x, y: p.y, m: p.m, yaw: -10, roll: 4 });
  const V = put(mk("count", () => N.count({ a: livShoe() })), t, cam, 2.1, 16.5, -150), O = put(mk("st28", () => MOVES.stand({ a: olaV() })), t, cam, 1.12, 17.3, 40);
  return end(S.back + S.mid + L.all + O.svg + V.svg + S.front + S.light, o);
};
// 29 / 30  the lid's top = the top of his head. MOVES 29: u 0 -> 1 in 1.2 s; 30: pointUp from "That", smile 1 -> 0 in three steps.
F["30"] = (t = 1.6, o = {}) => {
  begin("morn"); const cam = CAM30, S = Y.yard(cam, t, { lids: true, pit: 1 }), O = put(mk("lid30", () => N.standLid({ a: olaV(), u: 1, smile: 0, h: 1.45 / HH, w: 0.5 / HH, lid: lidArt() })), t, cam, 1.4, 18.85, 0, { tilt: 0.18 }), V = put(mk("point30", () => N.pointUp({ a: livShoe(), jump: false, target: [2.2, 5.2, 3] })), t, cam, 2.05, 18.13, 92, { tilt: 0.18 });
  return end(S.back + S.mid + Y.shadowUnder(cam, 1.4, 18.85, 0.6) + Y.shadowUnder(cam, 1.4, 18.35, 0.5) + O.svg + Y.shadowUnder(cam, 2.05, 18.13, 0.4) + V.svg + S.front + S.light, o);
};
F["29"] = (t = 0.5, o = {}) => {
  begin("morn"); const cam = CAM30, S = Y.yard(cam, t, { lids: true, pit: 1 }), O = put(mk("lid29", () => N.standLid({ a: olaV(), u: 0.35, face: { expr: "surprised", look: [-0.7, 0.25], blink: 0 }, h: 1.45 / HH, w: 0.5 / HH, lid: lidArt() })), t, cam, 1.4, 18.85, 0, { tilt: 0.18 });
  return end(S.back + S.mid + Y.shadowUnder(cam, 1.4, 18.85, 0.6) + O.svg + S.front + S.light, o);
};
// 31  MOVES: headTurn u 0 -> 1, camera END -> PIT over his shoulder.
F["31"] = (t = 1.7, o = {}) => {
  begin("morn"); const cam = DP.cam("PIT", { dhead: -11 }), S = Y.yard(cam, t, { lids: true, pit: 1 }), O = close(mk("turn31", () => N.headTurn({ a: olaV(), u: 1, side: "R" })), t, 0, [130, 740, 420], 165);
  return end(S.back + S.mid + S.front + O.svg + S.light, o);
};

export const NAMES = ["1", "2", "3", "4A", "4B", "5", "6", "7", "8", "9A", "9B", "10", "11A", "11B", "12A", "12B", "13", "14", "15", "16", "17A", "17B", "17C", "18", "18E", "19A", "19", "20A", "20B", "21", "22", "23", "24", "25", "26", "27", "28", "29", "30", "31"];
// the frames as a board for the gates: node tools/svg2d/limbgate.mjs storyboards/series/legend/draug/proof/frames.mjs   (every frame runs 1 s round its worked moment)
export const TIMELINE = NAMES.map((n, i) => ({ id: "S" + String(i + 1).padStart(2, "0"), name: n, at: i, end: i + 1 })), DUR = NAMES.length;
export const T0 = { 1: 1.2, 2: 1.6, 3: 0.8, "4A": 1.1, "4B": 2.8, 5: 1.8, 6: 1.2, 7: 1.8, 8: 0.62, "9A": 1.2, "9B": 3.1, 10: 0.6, "11A": 1, "11B": 2.6, "12A": 0.7, "12B": 1.15, 13: 2.6, 14: 3.95, 15: 1.4, 16: 0.95, "17A": 1, "17B": 1.6, "17C": 1.2, 18: 2.9, "18E": 2.9, "19A": 0.25, 19: 2.6, "20A": 0.7, "20B": 1.2, 21: 2.2, 22: 1.6, 23: 1.5, 24: 1.2, 25: 2.1, 26: 1.7, 27: 2.4, 28: 2.9, 29: 0.5, 30: 1.6, 31: 1.7 };
export const draw = (t) => { const i = Math.min(NAMES.length - 1, Math.max(0, Math.floor(t + 1e-6))), n = NAMES[i]; return frame(n, Math.max(0, T0[n] - 0.25 + (t - i) * 0.5)); };
export const frame = (name, t, o) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${F[name](t, o)}</svg>`;
export default { TIMELINE, DUR, draw };
if (process.argv[1]?.endsWith("frames.mjs")) {
  const [, , what = "all", dir = "out/K"] = process.argv; fs.mkdirSync(dir, { recursive: true });
  for (const n of what === "all" ? NAMES : what.split(",")) { try { const s = frame(n); fs.writeFileSync(`${dir}/${n}.svg`, s); console.log(n.padEnd(4), Math.round(s.length / 1024) + " KB" + (s.length > 700 * 1024 ? "  OVER 700" : "") + (/NaN|undefined/.test(s) ? "  NaN!" : "")); } catch (e) { console.log(n, "ERROR", e.stack.split("\n").slice(0, 4).join(" | ")); } }
}
