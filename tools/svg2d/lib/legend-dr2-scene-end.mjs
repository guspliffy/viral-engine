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
// breath in the cold: three flat puffs that grow and go; (x, y) = the mouth, k = px per head, dir = the way it blows
const breath = (x, y, k, t, o = {}) => { const T = o.T ?? 1.5, u = (((t + (o.seed ?? 0)) % T) + T) % T / T, a = (o.a ?? 0.5) * soft(0, 0.12, u) * (1 - soft(0.35, 0.8, u)), dir = o.dir ?? 1; if (a < 0.02) return ""; let s = ""; for (let i = 0; i < 3; i++) { const r = k * (0.07 + 0.16 * u) * (1 - i * 0.2), px = x + dir * k * (0.12 + (0.55 + 0.12 * i) * u), py = y - k * (0.05 + 0.1 * i) * u + k * 0.09 * (i - 1); s += `<ellipse cx="${f1(px)}" cy="${f1(py)}" rx="${f1(r * 1.35)}" ry="${f1(r)}"/>`; } return `<g fill="${M.snowL}" opacity="${f1(a * 100) / 100}">${s}</g>`; };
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
  const cam = { ...DP.CAM.WALL, x: 0.55, z: lerp(15.55, 15.75, push), h: 1.55, hy: 1330, f: 1500 }, S = Y.yard(cam, t, { snow: 0.3 }), L = D.lidWall(cam, t, { u: 1 }), R = D.wallRow(t, { cam, turn: 1, eyes, look: [0, 0.8], st: { elev: -8 } });
  return thin(S.back + S.mid + L.all, 0.9) + thin(R.all, 0.6) + S.front + S.light;
};
// ================================================================ 21C: three heads right over us, looking down at the child; one step
STATE["21C"] = (t, x) => { const b = t - x.f0, L = x.f1 - x.f0, T = L * 0.5; return { t, b, step: keys([[T - 0.16, 0], [T, 1, (u) => u * u]], b), hit: thud(b - T, 26), push: b / L }; };
PIC["21C"] = ({ t, step, hit, push }) => {
  const cam = { ...DP.CAM.WALL, x: 0.6, z: 16.4, h: 0.9, hy: 2300, f: 1700 }, S = Y.yard(cam, t, { snow: 0.4 }), z = 1 + 0.03 * push + 0.13 * step;
  const one = (who, x, y, m, yaw, roll) => g(`rotate(${roll} ${x} ${y})`, D.dead(who, "turn", { x, y: y + (DP.WHO[who].h - DP.WHO[who].hh / 2) * m, m, t, yaw, u: 1, eyes: 1, look: [-yaw / 60, 0.95], elev: -12, headPitch: 14, earth: 0.25 + 0.5 * step }).all);
  return S.back + S.mid + S.light + g(`translate(0 ${f1(hit)}) ${DP.push(z, [540, 1000])}`, one("plaits", 175, 1010, 1050, 24, 3) + one("oldman", 925, 1120, 1050, -26, -4) + one("carpenter", 550, 800, 1330, -4, 0)) + S.front;
};
// ================================================================ 22: "Not her."
const CAM22 = { world: "yard", x: 2.6, z: 18.5, h: 1.25, head: -128, f: 1500, hy: 900 };
STATE[22] = (t, x) => ({ t, s: x.s, talk: x.talk("L19", t), push: x.u, plead: soft(1.2, 1.9, x.s) });
PIC[22] = ({ t, s, talk, push, plead }) => {
  const cam = DP.cam("WALL"); Object.assign(cam, CAM22, { f: lerp(2050, 2250, push), hy: 900, cx: 640 }); const S = Y.yard(cam, t, { snow: 0.3, near: 2.2 });
  V.fa = { talk, look: [0.1, -0.55], tear: 0.6 * plead, expr: { from: "runFear", to: "beg", u: soft(0.2, 0.7, s) } }; V.fb = { look: [0.2, -0.6], expr: "fright" };
  const K = put(mk("behind22", () => N.behindMe({ a: ola(), b: livSock(), face: fa, faceB: fb })), s, cam, 0.45, 16.3, 10), h = K.heads[0];
  const dk = (who, x, y, yaw) => D.dead(who, "turn", { x, y, m: 900, t, yaw, u: 1, eyes: 1 }).all;
  return S.back + S.mid + Y.shadowUnder(cam, 0.45, 16.3, 0.8) + K.svg + breath(h.x, h.y + h.k * 0.2, h.k, s, { a: 0.55, T: 1.1 }) + S.front + dk("plaits", 10 - 25 * push, 2650, 160) + dk(4, 1100 + 25 * push, 2650, -160) + S.light;
};
// ================================================================ 23A: the tall one comes down like a hinge
STATE["23A"] = (t, x) => ({ t, s: x.s, bend: keys([[0.02, 0.12], [x.f1 - x.f0 + 0.25, 1]], x.s) });
PIC["23A"] = ({ t, s, bend }) => {
  const cam = { ...CAM22, x: 3.2, z: 17.6, head: -100 }, S = Y.yard(cam, t, { snow: 0.3 }), m = 760, C = D.dead("carpenter", "bend", { x: -500, y: 1900, m, yaw: 75, t, u: bend, nod: 0, eyes: 1, look: [0.8, 0.1], earth: 1 });
  V.fa = { expr: "beg", look: [-0.8, lerp(-0.9, -0.1, bend)], tear: 0.6 };
  const K = P.putAt(mk("behind23", () => N.behindMe({ a: ola(), b: livSock(), side: "R", face: fa })).at(1.4 + s), { x: 800, y: 1960, m, yaw: -50, tilt: 0.05 });
  return S.back + S.mid + K.svg + C.all + S.front + S.light;
};
// ================================================================ 23B: his face; he looks at her, then at the boy; he nods, once
STATE["23B"] = (t, x) => { const b = t - x.f0; return { t, b, to: soft(0.42, 0.56, b), nod: keys([[0.92, 0], [1.14, 1], [1.24, 1], [1.5, 0]], b), push: b / (x.f1 - x.f0) }; };
PIC["23B"] = ({ t, b, to, nod, push }) => {
  const cam = { ...CAM22, x: 2.4, z: 17.4, head: -112, f: 1900, hy: 1250 }, S = Y.yard(cam, t, { snow: 0.3 });
  const H = D.deadHead({ who: "carpenter", x: 420, y: 760 + 26 * nod, k: 640, yaw: 34, pitch: 12 + 15 * nod, roll: 3, elev: -4, eyes: 1, look: [lerp(-0.1, 0.8, to), lerp(0.95, 0.6, to)], earth: 0.8, t, neck: true });
  V.fa = { expr: "beg", look: [-0.75, -0.8], tear: 0.6 + 0.4 * push };
  const mv = mk("st23", () => MOVES.stand({ a: ola(), face: fa })), K = P.putAt(mv.at(t), { cam: camOf(mv, 0, 0, [800, 1390, 380], -105, 0.05) });
  return S.back + S.mid + S.light + g(DP.push(1 + 0.05 * push, [420, 800]), H.back + H.front + K.svg) + S.front;
};
// ================================================================ 27: the last lid; a spoon of porridge
STATE[27] = (t, x) => ({ t, s: x.s, u: keys([[0.25, 0], [3.0, 1]], x.s), lay: x.s, back: soft(2.6, x.d, x.s) });
const CAM27 = { world: "yard", x: 2.9, z: 19.75, h: 1.55, head: -147, f: 1300, hy: 760 };
PIC[27] = ({ t, s, u, back }) => {
  const cam = mixCam({ ...CAM27, f: 1500 }, CAM27, back), S = Y.yard(cam, t, { lids: (i) => i < 12, bare: (i) => i === 12, graves: (i) => (i === 12 ? 0.6 * (1 - u) : 0), skipFree: true, kelpOn: 0.5 }), sl = DX.sledge({ cam, x: 2.2, z: 16.3, yaw: 80 }), L = D.lidOnGrave(cam, 12, { slide: 0.9 * (1 - u) });
  V.u = u; const O = put(mk("push27", () => N.pushLid({ a: olaV(), u: () => V.u, way: 0.9 / HH, lid: [0, 1.35, 1.35] })), s, cam, 2.55, 17.6, 123), W = put(mk("spoon27", () => N.spoonGrave({ a: livShoe(), lay: 2.0 })), Math.max(0, s - 2.0), cam, 0.25, 16.75, 30);
  return S.back + S.mid + sl.back + sl.front + Y.shadowUnder(cam, 0.25, 16.75, 0.5) + W.svg + L.all + Y.shadowUnder(cam, 2.55 - 0.9 * u, 17.6, 0.6) + O.svg + S.front + S.light;
};
// ================================================================ 28A: she counts along the row
STATE["28A"] = (t, x) => ({ t, s: x.s, B: [say(x, "L23", "ten", 0.15), say(x, "L23", "eleven", 1.2), say(x, "L23", "twelve", 2.0)], talk: x.talk("L23", t) });
PIC["28A"] = ({ t, s, B, talk }) => {
  V.fa = { talk }; const mv = mk("count28" + B.map(f1), () => N.count({ a: livShoe(), beats: B.map((b) => b + 0.1), dir: -1, step: 1.6 / HH, travel: true, up: 9, target: () => [-1.2, 3.6, 3.6], face: fa }));
  const z = 14.4 + Math.abs(mv.at(s).track[0]) * HH - 1.6, cam = { world: "yard", x: 0.1, z: Math.min(19.6, z + 2.7), h: 1.25, head: 176, f: 1500, hy: 780 }, S = Y.yard(cam, t, { lids: true, skipFree: true });
  const q0 = DP.at(cam, 0.3, 0, 14.4 - 1.6), q = DP.at(cam, 0.3, 0, z), f = mv.at(s); void q0; for (const p of f.people) p.pos = [0, p.pos[1], 0]; const W = P.putAt(f, { x: q.x, y: q.y, m: q.m, yaw: 82, tilt: 0.12 });
  return S.back + S.mid + Y.shadowUnder(cam, 0.3, z, 0.5) + W.svg + S.front + S.light;
};
// ================================================================ 28B: one left
const CAM28 = { world: "yard", x: 1.2, z: 13.4, h: 1.35, head: 8, f: 1500, hy: 860 };
STATE["28B"] = (t, x) => ({ t, s: t - x.f0, push: soft(0, x.f1 - x.f0, t - x.f0), talk: x.talk("L23", t) });
PIC["28B"] = ({ t, s, push, talk }) => {
  const cam = { ...CAM28, x: 1.5, z: lerp(15.2, 15.7, push) }, S = Y.yard(cam, t, { lids: true, pit: 1 }), p = S.at("lean13"), L = D.lid13({ x: p.x, y: p.y, m: p.m, yaw: -10, roll: 4 });
  V.fb = { talk, expr: "awe" }; const W = put(mk("pt28", () => N.pointUp({ a: livShoe(), go: 0.2, jump: false, hand: "L", target: [0.5, 3.6, 4], face: fb })), s, cam, 2.35, 17.5, -160), O = put(mk("st28", () => MOVES.stand({ a: olaV() })), t, cam, 1.0, 17.6, 40);
  return S.back + S.mid + L.all + O.svg + W.svg + S.front + S.light;
};
// ================================================================ 29 + 30: he stands it up beside himself; "That one's your size!"; his smile dies
const CAM30 = { world: "yard", x: 4.0, z: 19.45, h: 2.0, head: -110, f: 1750, hy: 470 };
STATE[29] = (t, x) => ({ t, s: x.s, u: keys([[0.15, 0.12], [1.05, 1]], x.s), smile: 1, liv: null, face: { expr: { from: "surprised", to: "proud", u: soft(0.95, 1.3, x.s) }, look: [-0.7 * (1 - soft(0.9, 1.2, x.s)), 0.1], blink: 0 } });
STATE[30] = (t, x) => { const e = (x.voEnd("L24") ?? x.t0 + 1.5) - x.t0, z = say(x, "L24", "size", 1.2); return { t, s: x.s, u: 1, liv: x.s, talk: x.talk("L24", t), sweep: soft(z - 0.25, z + 0.1, x.s), smile: keys([[e + 0.1, 1], [e + 0.2, 0.66], [e + 0.4, 0.66], [e + 0.5, 0.33], [e + 0.72, 0.33], [e + 0.84, 0]], x.s) }; };
PIC[30] = ({ t, s, u, smile, liv, talk = 0, sweep = 0, face }) => {
  const cam = CAM30, S = Y.yard(cam, t, { lids: true, pit: 1 }); V.u = u; V.smile = smile; V.fa = face ?? {};
  const O = put(mk("lid30", () => N.standLid({ a: olaV(), u: () => V.u, smile: () => V.smile, face: fa, h: 1.45 / HH, w: 0.5 / HH, lid: lidArt() })), t, cam, 1.4, 18.85, 0, { tilt: 0.18 }); let W = "";
  if (liv !== null) { V.fb = { talk }; V.target = [lerp(1.6, 4.4, sweep), 5.4, 3.0]; const o30 = { a: livShoe(), jump: false, go: 0.02, face: fb, get target() { return V.target; } }; W = Y.shadowUnder(cam, 2.05, 18.13, 0.4) + put(mk("point30", () => N.pointUp(o30)), liv + 0.1, cam, 2.05, 18.13, 92, { tilt: 0.18 }).svg; }
  return S.back + S.mid + Y.shadowUnder(cam, 1.4, 18.85, 0.6) + Y.shadowUnder(cam, 1.4, 18.35, 0.5) + O.svg + W + S.front + S.light;
};
PIC[29] = PIC[30];
// ================================================================ 31: over his shoulder: his grave
STATE[31] = (t, x) => ({ t, s: x.s, u: keys([[0, 0.25], [0.55, 1]], x.s), go: soft(0.1, 1.5, x.s) });
PIC[31] = ({ t, u, go }) => {
  const cam = DP.cam("PIT", { dhead: -11, zoom: lerp(1, 1.1, go), px: 800, py: 1300 }), S = Y.yard(cam, t, { lids: true, pit: 1 }); V.u = u;
  const mv = mk("turn31", () => N.headTurn({ a: olaV(), u: () => V.u, side: "R" })), O = P.putAt(mv.at(t), { cam: P.camAt((V.u = 1, mv.at(t).people[0]), [130 - 40 * go, 740, 420], { yaw: 165, tilt: 0.08 }) });
  return S.back + S.mid + S.front + O.svg + S.light;
};

export function draw(shot, t, x) { resetIds(); const k = PIC[`${shot}${x.framing ?? ""}`] ? `${shot}${x.framing ?? ""}` : shot; return PIC[k](STATE[k](t, x)); }
