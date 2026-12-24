// Wake the dead: shots 21, 22, 23, 27, 28, 29, 30, 31: the price (composer END, 24 Dec 2026).
// ============================== USAGE ==============================
//   import * as SE from "./legend-dr2-scene-end.mjs";     HAS = shot numbers / shot + framing;   draw(shot, t, x) -> svg body without mood / grade / vignette / grain (x = the kit of board.mjs)
//   One function per framing: PIC[name](state) with plain numbers; STATE[name](t, x) types the motion (seconds of the shot, words of the voice). Pure functions of t.
//   PIC names: "21A" the row turns | "21B" five faces, the eyes open | "21C" three heads look down past us, one step | 22 | "23A" he bends | "23B" his face, he looks from Liv to Ola, nods | 27 | "28A" she counts | "28B" one left | 29 + 30 (one picture, one camera) | 31
// ===================================================================
import * as DR from "./legend-dr2-look.mjs";
import * as DP from "./legend-dr2-plan.mjs";
import * as Y from "./legend-dr2-yard.mjs";
import * as DX from "./legend-dr2-props.mjs";
import * as D from "./folklore/cast/dr2-dead.mjs";
import * as P from "./folklore/base/people/draug.mjs";
import { DR_MOVES as N } from "./folklore/base/moves-draug.mjs";
import { MOVES } from "./folklore/base/moves.mjs";
import { resetIds } from "./folklore/base/figure.mjs";
const { M, E, clamp, lerp, hash, mix } = DR, { HH } = P;
export const HAS = ["21A", "21B", "21C", 22, "23A", "23B", 27, "28A", "28B", 29, 30, 31];

// ---------------------------------------------------------------- small tools
const f1 = (v) => Math.round(v * 10) / 10;
const soft = (a, b, x) => { const u = clamp((x - a) / (b - a || 1e-9)); return u * u * (3 - 2 * u); };
const smooth = (u) => u * u * (3 - 2 * u);
const keys = (K, t, e = smooth) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const [a, p] = K[i - 1], [b, q] = K[i]; return p + (q - p) * (K[i][2] ?? e)((t - a) / (b - a)); } return K[K.length - 1][1]; };
const thud = (s, A, f = 9) => { const u = s * 30 / f; if (u < 0 || u >= 1) return 0; return (1 - u) ** 2 * A * Math.cos(u * 9); };   // px down, seconds since the blow
const g = (tr, s) => `<g transform="${tr}">${s}</g>`, thin = (s, tol = 0.6) => P.slim(s, tol);
const once = new Map(), mk = (key, f) => { if (!once.has(key)) once.set(key, f()); return once.get(key); };   // a move is built once
const ola = () => P.makeOla({ cap: false, vest: false }), olaV = () => P.makeOla({ cap: true, vest: true }), livSock = () => P.makeLiv({ feet: "sock" }), livShoe = () => P.makeLiv({ feet: "shoe" });
const st = (cam, x, z, y = 0) => { const q = DP.at(cam, x, y, z); return { x: q.x, y: q.y, m: q.m }; };
const put = (move, t, cam, x, z, yaw, o = {}) => { const q = DP.at(cam, x, o.y ?? 0, z); return P.putAt(move.at(t), { x: q.x, y: q.y, m: o.m ?? q.m, yaw, tilt: o.tilt ?? clamp((cam.h - 0.7) / q.Z, 0.02, 0.6) }); };
const camOf = (move, ref, i, xyk, yaw, tilt = 0.08) => P.camAt(move.at(ref).people[i], xyk, { yaw, tilt });   // the head of person i stands at x, y, k at the moment ref; afterwards the person moves in a camera that stays
const mixCam = (a, b, u) => { const o = { ...a }; for (const k of ["x", "z", "h", "head", "f", "hy", "cx"]) o[k] = lerp(a[k] ?? (k === "cx" ? 540 : 0), b[k] ?? (k === "cx" ? 540 : 0), u); return o; };
const lidArt = (o = {}) => (p) => D.lid13({ x: p.x, y: p.y, m: p.h / DP.WHO.lid13.h, roll: p.tilt, yaw: 8, ...o }).all;
const say = (x, id, w, d) => { const a = x.LINE[id]?.abs ?? [], n = (s) => s.toLowerCase().replace(/[^a-z]/g, ""), q = a.find((v) => n(v[0]) === n(w)); return (q?.[1] ?? x.t0 + d) - x.t0; };   // seconds of the shot when a word is spoken
// what the moves read: set before every .at, so nothing is kept between frames
const V = { fa: {}, fb: {}, u: 0, smile: 1, target: [0, 6, 3] };
const fa = () => V.fa, fb = () => V.fb;
// breath in the cold: a small flat cloud that leaves the mouth, grows and goes; (x, y) = the mouth, k = px per head, dir = the way it blows
const breath = (x, y, k, t, o = {}) => { const T = o.T ?? 1.5, u = (((t + (o.seed ?? 0)) % T) + T) % T / T, a = (o.a ?? 0.6) * soft(0.04, 0.2, u) * (1 - soft(0.4, 0.85, u)), dir = o.dir ?? 1; if (a < 0.02) return ""; let s = ""; for (let i = 0; i < 4; i++) { const r = k * (0.05 + 0.1 * u) * [1, 0.8, 0.65, 0.45][i], px = x + dir * k * (0.32 + 0.5 * u + [0, 0.13, -0.1, 0.24][i] * (0.6 + u)), py = y + k * (0.04 - 0.1 * u + [0, 0.05, 0.03, -0.03][i]); s += `<circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(r)}"/>`; } return `<g fill="${M.snowL}" opacity="${f1(a * 100) / 100}">${s}</g>`; };
// one of the dead with the middle of his face at x, y, k px per head (the way from the feet to the face is measured once per pose)
const off = new Map(), deadAt = (who, pose, x, y, k, o) => { const m = k / DP.WHO[who].hh, key = [who, pose, o.yaw, o.elev, o.headPitch].join(); if (!off.has(key)) { const h = D.dead(who, pose, { u: 1, ...o, t: 0, nod: 0, x: 0, y: 0, m: 300 }).at.head; off.set(key, [h.x / 300, h.y / 300]); } const [a, b] = off.get(key); return D.dead(who, pose, { u: 1, ...o, m, x: x - a * m, y: y - b * m }); };
const PIC = {}, STATE = {};

// ================================================================ 21A: the backs of the twelve; silence; they turn, each in one piece
STATE["21A"] = (t, x) => { const L = x.f1 - x.f0; return { t, s: x.s, turn: soft(0.28, L * 0.93, x.s), push: x.s / L, eyes: 0 }; };
PIC["21A"] = ({ t, turn, push, eyes }) => {
  const cam = { ...DP.CAM.WALL, x: 0.75, z: lerp(13.9, 14.15, push), h: 2.3, hy: 700 }, S = Y.yard(cam, t, { snow: 0.3 }), L = D.lidWall(cam, t, { u: 1 }), R = D.wallRow(t, { cam, turn, eyes, look: [0, 0.9], step: 0, st: { lod: 1 } });
  const O = put(mk("st21", () => MOVES.stand({ a: ola() })), t, cam, 0.4, 16.3, 172), W = put(mk("st21b", () => MOVES.stand({ a: livSock() })), t, cam, 0.92, 16.35, 186);
  return thin(S.back + S.mid + L.all, 0.9) + thin(R.all, 0.8) + Y.shadowUnder(cam, 0.4, 16.3, 0.5) + thin(O.svg) + Y.shadowUnder(cam, 0.92, 16.35, 0.4) + thin(W.svg) + S.front + S.light;
};
// ================================================================ 21B: "opened": the faces, shut for a breath, then all eyes at once
STATE["21B"] = (t, x) => { const b = t - x.f0; return { t, b, eyes: clamp((b - 0.17) * 30 / 2.5), push: b / (x.f1 - x.f0) }; };
PIC["21B"] = ({ t, eyes, push }) => {
  const cam = { ...DP.CAM.WALL, x: 0.6, z: lerp(16.55, 16.75, push), h: 1.55, hy: 1400, f: 1400 }, S = Y.yard(cam, t, { snow: 0.3 }), L = D.lidWall(cam, t, { u: 1 }), R = D.wallRow(t, { cam, turn: 1, eyes, look: [0, 0.8], pitch: 0.52, st: { elev: -8 } });
  return thin(S.back + S.mid + L.all, 0.9) + thin(R.all, 0.6) + S.front + S.light;
};
// ================================================================ 21C: three heads right over us, looking down at the child; one step
STATE["21C"] = (t, x) => { const b = t - x.f0, L = x.f1 - x.f0, T = L * 0.5; return { t, b, step: keys([[T - 0.16, 0], [T, 1, (u) => u * u]], b), hit: thud(b - T, 26), push: b / L }; };
PIC["21C"] = ({ t, b, step, hit, push }) => {
  const cam = { ...DP.CAM.WALL, x: 0.6, z: 16.4, h: 0.9, hy: 2300, f: 1700 }, S = Y.yard(cam, t, { snow: 0.4 }), z = 1 + 0.03 * push + 0.12 * step;
  const one = (who, x, y, k, yaw, roll) => g(`rotate(${roll} ${x} ${y})`, deadAt(who, "turn", x, y, k, { t, yaw, eyes: 1, look: [-yaw / 50, 0.95], elev: -12, headPitch: 14, earth: 0.25 + 0.5 * step }).all);
  V.fb = { expr: "awe", look: [0, -0.9] }; const mv = mk("st21c", () => MOVES.stand({ a: livSock(), face: fb })), W = P.putAt(mv.at(t), { cam: camOf(mv, 0, 0, [545, 1620 + 26 * step, 300], 184, 0.02) });
  return S.back + S.mid + S.light + g(`translate(0 ${f1(hit)}) ${DP.push(z, [540, 1250])}`, one("carpenter", 545, 620, 470, -4, 0) + one("plaits", 205, 905, 400, 26, 4) + one("oldman", 880, 985, 400, -30, -5)) + W.svg + S.front;
};
// ================================================================ 22: "Not her."
const CAM22 = { world: "yard", x: 2.6, z: 18.5, h: 1.25, head: -128, f: 1500, hy: 900 };
STATE[22] = (t, x) => ({ t, s: x.s, talk: x.talk("L19", t), push: x.u, plead: soft(1.2, 1.9, x.s) });
PIC[22] = ({ t, s, talk, push, plead }) => {
  const cam = DP.cam("WALL"); Object.assign(cam, CAM22, { f: lerp(2450, 2650, push), hy: 1010, cx: 705 }); const S = Y.yard(cam, t, { snow: 0.3, near: 2.2 });
  V.fa = { talk, look: [0.1, -0.55], tear: 0.6 * plead, expr: { from: "runFear", to: "beg", u: soft(0.2, 0.7, s) } }; V.fb = { look: [0.2, -0.6], expr: "awe" };
  const K = put(mk("behind22", () => N.behindMe({ a: ola(), b: livSock(), face: fa, faceB: fb })), s, cam, 0.45, 16.3, 10), h = K.heads[0];
  const dk = (who, x, y, yaw) => D.dead(who, "turn", { x, y, m: 900, t, yaw, u: 1, eyes: 1 }).all;
  return S.back + S.mid + Y.shadowUnder(cam, 0.45, 16.3, 0.8) + K.svg + breath(h.x - h.k * 0.1, h.y + h.k * 0.42, h.k, s, { a: 0.5, T: 1.1, dir: 0.55 }) + S.front + dk("plaits", -45 - 25 * push, 2650, 160) + dk(4, 1125 + 25 * push, 2650, -160) + S.light;
};
// ================================================================ 23A: the tall one comes down like a hinge
STATE["23A"] = (t, x) => ({ t, s: x.s, bend: keys([[0, 0.44], [x.f1 - x.f0 + 0.12, 1]], x.s) });
PIC["23A"] = ({ t, s, bend }) => {
  const cam = { ...CAM22, x: 3.2, z: 17.6, head: -100 }, S = Y.yard(cam, t, { snow: 0.3 }), m = 760, C = D.dead("carpenter", "bend", { x: -500, y: 1900, m, yaw: 75, t, u: bend, nod: 0, eyes: 1, look: [0.8, 0.1], earth: 1 });
  V.fa = { expr: "beg", look: [-0.8, lerp(-0.9, -0.1, bend)], tear: 0.6 };
  V.u = clamp((s - 0.1) / 0.42); const K = P.putAt(mk("behind23", () => N.behindMe({ a: ola(), b: livSock(), side: "R", face: fa, back: () => V.u })).at(1.4 + s), { x: 765, y: 1960, m, yaw: -50, tilt: 0.05 });
  return S.back + S.mid + K.svg + C.all + S.front + S.light;
};
// ================================================================ 23B: his face; he looks at her, then at the boy; he nods, once
STATE["23B"] = (t, x) => { const b = t - x.f0; return { t, b, to: soft(0.42, 0.56, b), nod: clamp((b - 0.88) / 0.62) % 1, push: b / (x.f1 - x.f0) }; };
PIC["23B"] = ({ t, to, nod, push }) => {
  const cam = { ...CAM22, x: 2.4, z: 17.4, head: -112, f: 1900, hy: 1250 }, S = Y.yard(cam, t, { snow: 0.3 });
  const C = deadAt("carpenter", "bend", 385, 760, 620, { t, yaw: 52, nod, eyes: 1, look: [lerp(0.95, 0.35, to), lerp(0.55, 1, to)], earth: 0.8 });
  V.fa = { expr: "beg", look: [-0.75, -0.85], tear: 0.6 + 0.4 * push }; V.fb = { expr: "awe", look: [-0.8, -0.8] };
  const mv = mk("st23", () => MOVES.stand({ a: ola(), face: fa })), K = P.putAt(mv.at(t), { cam: camOf(mv, 0, 0, [770, 1330, 350], -72, 0.05) }), mb = mk("st23b", () => MOVES.stand({ a: livSock(), face: fb })), W = P.putAt(mb.at(t), { cam: camOf(mb, 0, 0, [985, 1560, 280], -60, 0.05) });
  return S.back + S.mid + S.light + g(DP.push(1 + 0.05 * push, [420, 800]), C.all + W.svg + K.svg) + S.front;
};
// ================================================================ 27: the last lid; a spoon of porridge
const L27 = [0, 1.35, 1.5];   // where his hands are on the lid (hh): set before every .at, they go down with it
STATE[27] = (t, x) => { const a = say(x, "L22", "so", 1.8), e = say(x, "L22", "lids", 5) + 0.1; return { t, s: x.s, u: keys([[a - 0.2, 0], [e, 1, (u) => u]], x.s), spoon: x.s - (e - 0.95), drop: x.s - e - 0.06, see: soft(0.25, 0.5, x.s) * (1 - soft(a - 0.6, a - 0.3, x.s)), back: soft(0, 2.6, x.s), near: soft(say(x, "L22", "and", 2.2) - 0.1, e + 0.35, x.s), on: clamp((x.s - e - 0.35) / (x.d - e - 0.35)) }; };
const CAM27 = { world: "yard", x: 2.5, z: 19.75, h: 1.55, head: -150, f: 1300, hy: 760 };
PIC[27] = ({ t, s, u, see, spoon, back, near, on, drop }) => {   // the camera walks along the row with him, then goes in: his hands and hers on the lid, the porridge
  const e = smooth(u), cam = (() => { const c = mixCam({ ...CAM27, x: 3.0, z: 20.1, head: -157, f: 1270, hy: 780 }, CAM27, back), z = lerp(1, 1.62, near) + 0.07 * on, q = [700, 1215]; return { ...c, f: c.f * z, cx: lerp(q[0], 560, near) + ((c.cx ?? 540) - q[0]) * z, hy: lerp(q[1], 1130, near) + (c.hy - q[1]) * z }; })(), S = Y.yard(cam, t, { lids: (i) => i < 12, bare: (i) => i === 12, graves: (i) => (i === 12 ? 0.6 * (1 - e) : 0), skipFree: true, kelpOn: 0.5 }), sl = DX.sledge({ cam, x: 2.3, z: 16.0, yaw: 80 }), lift = 0.33 * (1 - clamp(drop / 0.12) ** 2), foot = 1.32 + 0.8 * (1 - e), L = D.lid({ cam, i: 12, snow: 0.4, wx: foot, wz: 17.6, wy: 0.16 + lift, heading: 90, tilt: 90 + Math.asin(lift / 2.25) * 180 / Math.PI });
  V.u = u; V.dn = (drop + 0.05) / 0.45; L27[1] = lerp(1.12, 0.72, clamp(drop / 0.12) ** 2); V.fa = see > 0 ? { look: [see, 0.1], expr: { from: "decided", to: "relief", u: see } } : {}; const O = put(mk("push27", () => N.pushLid({ a: olaV(), u: () => V.u, way: 0.8 / HH, steps: 4, lid: L27, flat: true, face: fa, down: () => V.dn })), s, cam, 2.24, 17.6, 120), W = put(mk("spoon27", () => N.spoonGrave({ a: livShoe(), lay: 1.4 })), Math.max(0, spoon), cam, 0.25, 16.75, 30);
  const b = DP.at(cam, 0.35, 0.2, 17.42), dab = DX.blob({ x: b.x, y: b.y, m: b.m * 1.3, t, steam: 0.8, squash: 1 }), laid = clamp((spoon - 1.35) / 0.1);
  return S.back + S.mid + sl.back + sl.front + Y.shadowUnder(cam, 0.25, 16.75, 0.5) + W.svg + L.all + D.puff(L.at.foot[0], L.at.foot[1] + 14, 420, clamp((drop - 0.1) / 0.6), 4, 0.9) + (laid > 0 ? dab.svg + dab.steam : "") + Y.shadowUnder(cam, 2.24 - 0.8 * e, 17.6, 0.6) + O.svg + S.front + S.light;
};
// ================================================================ 28A: she counts along the row
STATE["28A"] = (t, x) => ({ t, s: x.s, B: [say(x, "L23", "ten", 0.15), say(x, "L23", "eleven", 1.2), say(x, "L23", "twelve", 2.0)], talk: x.talk("L23", t) });
PIC["28A"] = ({ t, s, B, talk }) => {
  V.fa = { talk }; const key = B.map((b) => b.toFixed(2)).join(), o = { beats: B.map((b) => b + 0.1), dir: 1, step: 1.6 / HH, small: 3, up: 9, target: () => [0, 3.7, 2.2], face: fa }, mv = mk("count28" + key, () => N.count({ a: livShoe(), ...o })), way = mk("count28w" + key, () => N.count({ a: livShoe(), ...o, travel: true }));
  const z = 12.8 + Math.abs(way.at(s).track[0]) * HH, X0 = -1.42, near = soft(0, B[2], s), cam = { world: "yard", x: -1.75, z: z + lerp(2.45, 2.0, near), h: 1.15, head: 170, f: 1500, hy: 800, cut: 0.7 }, S = Y.yard(cam, t, { lids: true, skipFree: true });
  const W = put(mv, s, cam, X0, z, -62, { tilt: 0.12 }), h = W.heads[0];
  return S.back + S.mid + Y.shadowUnder(cam, X0, z, 0.5) + W.svg + breath(h.x, h.y + h.k * 0.2, h.k, s, { dir: -1, T: 1.3 }) + S.front + S.light;
};
// ================================================================ 28B: one left
const CAM28 = { world: "yard", x: 1.2, z: 13.4, h: 1.35, head: 8, f: 1500, hy: 860 };
STATE["28B"] = (t, x) => ({ t, s: t - x.f0, push: soft(0, x.f1 - x.f0, t - x.f0), talk: x.talk("L23", t) });
PIC["28B"] = ({ t, s, push, talk }) => {
  const cam = { ...CAM28, x: 1.6, z: lerp(16.35, 16.85, push), head: 0, hy: 830 }, S = Y.yard(cam, t, { lids: true, pit: 1 }), p = S.at("lean13"), L = D.lid13({ x: p.x, y: p.y, m: p.m, yaw: -10, roll: 4 });
  V.fb = { talk, expr: "awe" }; const W = put(mk("pt28", () => N.pointUp({ a: livShoe(), go: 0.2, jump: false, hand: "R", target: [-2.6, 5.2, 3], face: fb })), s, cam, 1.66, 18.75, 160), O = put(mk("st28", () => MOVES.stand({ a: olaV() })), t, cam, 1.12, 18.6, 48);
  return S.back + S.mid + L.all + O.svg + W.svg + S.front + S.light;
};
// ================================================================ 29 + 30: he stands it up beside himself; "That one's your size!"; his smile dies
const CAM30 = { world: "yard", x: 4.12, z: 19.4, h: 2.0, head: -102, f: 1620, hy: 480, cx: 645 };
STATE[29] = (t, x) => ({ t, s: x.s, u: keys([[0.15, 0.12], [1.05, 1]], x.s), smile: 1, liv: null, face: { expr: { from: "surprised", to: "proud", u: soft(0.95, 1.3, x.s) }, look: [-0.7 * (1 - soft(0.9, 1.2, x.s)), 0.1], blink: 0 } });
STATE[30] = (t, x) => { const e = (x.voEnd("L24") ?? x.t0 + 1.5) - x.t0, z = say(x, "L24", "size", 1.2); return { t, s: x.s, u: 1, liv: x.s, talk: x.talk("L24", t), sweep: soft(z - 0.25, z + 0.1, x.s), beat: Math.max(0, Math.sin((x.s - 0.25) * 9)) * (1 - soft(e - 0.1, e + 0.1, x.s)), face: x.s < e + 0.08 ? {} : { look: [keys([[e + 0.1, 0], [e + 0.2, -0.75], [e + 0.42, -0.75], [e + 0.52, 0], [e + 0.7, 0], [e + 0.8, 0.9]], x.s), keys([[e + 0.1, 0], [e + 0.2, -0.45], [e + 0.42, -0.45], [e + 0.52, 0.2]], x.s)], blink: soft(e + 0.42, e + 0.47, x.s) * (1 - soft(e + 0.5, e + 0.57, x.s)) }, smile: keys([[e + 0.1, 1], [e + 0.2, 0.66], [e + 0.4, 0.66], [e + 0.5, 0.33], [e + 0.72, 0.33], [e + 0.84, 0]], x.s) }; };
PIC[30] = ({ t, s, u, smile, liv, talk = 0, sweep = 0, beat = 0, face }) => {
  const cam = CAM30, S = Y.yard(cam, t, { lids: true, pit: 1 }); V.u = u; V.smile = smile; V.fa = face ?? {};
  const O = put(mk("lid30", () => N.standLid({ a: olaV(), u: () => V.u, smile: () => V.smile, face: fa, gap: 0.8, grip: 3.0, h: 1.45 / HH, w: 0.5 / HH, lid: lidArt() })), t, cam, 1.4, 18.85, 0, { tilt: 0.18 }); let W = "";
  if (liv !== null) { V.fb = { talk }; V.target = [lerp(1.5, 1.1, sweep), lerp(5.4, 5.0, sweep) + 0.5 * beat, lerp(3, 4.4, sweep)]; const o30 = { a: livShoe(), jump: false, go: 0.15, face: fb, get target() { return V.target; } }; W = Y.shadowUnder(cam, 2.05, 18.3, 0.4) + put(mk("point30", () => N.pointUp(o30)), liv + 0.1, cam, 2.05, 18.3, 92, { tilt: 0.18 }).svg; }
  return S.back + S.mid + Y.shadowUnder(cam, 1.4, 18.85, 0.6) + Y.shadowUnder(cam, 1.4, 18.35, 0.5) + O.svg + W + S.front + S.light;
};
PIC[29] = PIC[30];
// ================================================================ 31: over his shoulder: his grave
STATE[31] = (t, x) => ({ t, s: x.s, u: keys([[0.05, 0], [0.55, 1]], x.s), go: soft(0.15, 1.5, x.s), tock: x.d - 0.6 });
PIC[31] = ({ t, s, u, go, tock }) => {
  const cam = DP.cam("PIT", { dhead: lerp(-11, -9, go), dh: 0.2 * go, zoom: lerp(1.05, 1.2, go), px: 900, py: 1300 }), S = (cam.hy -= 190 * go, Y.yard(cam, t, { lids: true, pit: 1 })), fl = soft(0, 0.05, s - tock) * (1 - soft(0.08, 0.4, s - tock));
  const mv = mk("turn31", () => N.headTurn({ a: olaV(), u: () => V.u, side: "R" })); V.u = 1; const c = P.camAt(mv.at(0).people[0], [lerp(190, 40, go), lerp(740, 700, go) - 11 * fl, lerp(400, 430, go)], { yaw: lerp(103, 165, u), tilt: 0.08 }); V.u = u; const O = P.putAt(mv.at(t), { cam: c });
  // the blow is so near that earth breaks from the edge of the pit
  const q = S.at("pit").q ?? [], w = s - tock; let cr = ""; if (w > 0 && q.length > 3) { const [a, b] = [q[0], q[3]].map((p) => (Array.isArray(p) ? p : [p.x, p.y])); for (let i = 0; i < 9; i++) { const u = 0.12 + 0.76 * hash(i * 3.1), d = 0.05 * hash(i * 5.3), v = w - d; if (v <= 0) continue; const x = lerp(a[0], b[0], u) + 40 * (hash(i * 7.7) - 0.5) * v, y = lerp(a[1], b[1], u) + 24 + 900 * v * v; cr += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(4 + 7 * hash(i * 2.9))}"/>`; } cr = `<g fill="${M.earthL}" stroke="${E.ink}" stroke-width="2">${cr}</g>`; }
  return S.back + S.mid + cr + S.front + O.svg + S.light;
};

export function draw(shot, t, x) { resetIds(); const k = PIC[`${shot}${x.framing ?? ""}`] ? `${shot}${x.framing ?? ""}` : shot; return PIC[k](STATE[k](t, x)); }
