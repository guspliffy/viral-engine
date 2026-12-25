// Lock it twice (Lobizón redo): THE FILM, PART C: 18-24, the barn door and inside. Composer SC, 25 Dec 2026, Opus 5.6.
// ============================== USAGE ==============================
//   import * as C from "./legend-l2-scene-c.mjs";   C.draw("22b", t, x) -> svg of the whole frame (no grade, vignette, grain, caption: the board does them).   x = the board's kit (t0, t1, cues, word, talk, LINE).
//   Every framing is one function of a plain STATE object (door18, lockOut, fallIn, lockIn, gapIn, huddle, crack, moon, lamp, last); DRAW[shot] types the motion into it, only relative to x.
// ===================================================================
import * as LB from "./legend-lb-look.mjs"; import * as L2 from "./legend-l2-plan.mjs"; import * as PR from "./legend-lb-props.mjs";
import * as AD from "./folklore/cast/l2-adults.mjs"; import * as TW from "./folklore/cast/l2-twin.mjs"; import { wolf2, lampShadow } from "./folklore/cast/l2-wolf.mjs";
import { soft } from "./legend-lb-farm2.mjs"; import { out } from "./legend-l2-out.mjs"; import { inn, inMood, bareFeet } from "./legend-l2-in.mjs";
const { E } = LB, V = L2.VIEWS, { pair, keyHand } = AD, who = AD.who, clamp = LB.clamp, lerp = LB.lerp, PI = Math.PI;
const twin = (view, t, o = {}) => TW.who("twin", null, t, view, o);
const moonR = { side: 1, col: E.moonRim, a: 0.7 }, moonL = { ...moonR, side: -1 }, lampL = { side: -1, col: E.rim, a: 0.7 };
const pt = (p) => (Array.isArray(p) ? p : [p.x, p.y]);
// ---------------------------------------------------------------- time
const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const R = (t, a, d) => sm((t - a) / d);                                   // eased 0..1 from board time a, d seconds long
const lin = (t, a, d) => clamp((t - a) / d);
const klack = (t, c) => clamp((t - c + 0.1) / 0.1) ** 2.2;                // a bolt: 3 frames, home exactly on the cue
const hit = (t, c, f = 6) => { const n = (t - c) * 30; return n < 0 || n > f ? 0 : (1 - n / f) * Math.abs(Math.cos(n * 1.4)); };   // decaying jump after a blow
const near = (z, p, d, s, rot = 0) => `<g transform="${L2.cam(z, p, d, rot)}">${s}</g>`;
const all = (S, mid, over = "") => S.back + S.mid + mid + S.front + over + S.light;

// ================================================================ the framings
// 18, 18c: at the door, the eyes over his shoulder
function door18(t, o) {
  const s = { eyes: 0.6, to: { x: 790, y: 455, k: 390 }, in: 1, turnKey: 0, fear: 1, bolts: [1, 1], jolt: 0, bruno: {}, mama: {}, z: 1, at: [330, 1215], d: [0, 0], rot: 0, ...o };
  const S = out("KEYMISS", t, { bolts: s.bolts, key: null, jolt: s.jolt }), e = wolf2("eyesNear", { t, u: s.eyes, to: s.to }), p = pair("KEYMISS", t, { rim: moonR, in: s.in, turnKey: s.turnKey, fear: s.fear, bruno: s.bruno, mama: s.mama });
  return near(s.z, s.at, s.d, S.back + S.mid + e.front + p.svg + S.front + S.light, s.rot);
}
// 18b: the box lock from outside, very big; dark = its shadow comes up over the door
function lockOut(t, o) {
  const s = { turn: 0, bolts: [1, 1], jolt: 0, dark: 0, shake: 0, z: 1, d: [0, 0], ...o }, S = out("LOCKB", t, { bolts: s.bolts, key: null, jolt: s.jolt });
  const h = keyHand({ who: "bruno", turn: s.turn, t, ang: -106 + s.shake * 1.6 * Math.sin(t * 41) }).svg, w = shadowHead(t, s.dark);
  return near(s.z, [560, 1000], s.d, S.back + S.mid + w + S.front + `<g transform="translate(${(s.shake * 2.2 * Math.sin(t * 47)).toFixed(1)} ${(s.shake * 2.6 * Math.sin(t * 39 + 1)).toFixed(1)})">${h}</g>` + S.light);
}
// the long head and hanging hair of the wolf as a shadow on the planks: it climbs from the lower right (u 0 .. 1)
function shadowHead(t, u) {
  if (u <= 0.004) return ""; const sw = 6 * Math.sin(t * 1.7), X = lerp(640, 0, u) + sw, Y = lerp(1100, 0, u), k = lerp(0.8, 1, u), P = (L) => L.map(([a, b]) => [a * k + X, b * k + Y]);
  const pts = P([[1240, 2100], [1240, 300], [1090, 190], [930, 150], [800, 210], [716, 330], [690, 470], [610, 640], [520, 790], [498, 860], [540, 910], [610, 905], [650, 930], [622, 1090], [668, 1050], [676, 1230], [726, 1120], [742, 1330], [796, 1170], [826, 1420], [872, 1260], [880, 2100]]);
  return `<path d="${soft(pts, true, 0.5)}" fill="#1a1546" opacity="${(0.5 * Math.min(1, u * 3)).toFixed(2)}" style="mix-blend-mode:multiply"/>`;
}
// 19a: they fall in; eye = one white eye between edge and post
function fallIn(t, o) {
  const s = { gap: 1, eye: 0, hug: 1, talk: 0, jolt: 0, bruno: {}, mama: {}, twin: {}, z: 1, d: [0, 0], rot: 0, ...o }, S = inn("FALLIN", t, { gap: s.gap, gold: 0.5, jolt: s.jolt });
  const w = s.eye > 0 ? wolf2("eyesNear", { t, u: s.eye, from: { x: 520, y: 1000, k: 60 }, to: { x: 478, y: 690, k: 400 } }).front : "";
  const b = who("bruno", null, t, "FALLIN", { x: 660, pull: clamp(1.2 - s.gap, 0, 1.2), handle: pt(S.at("edge")), rim: lampL, ...s.bruno }), m = who("mama", null, t, "FALLIN", { rim: lampL, ...s.mama }), n = twin("FALLIN", t, { u: s.hug, talk: s.talk, rim: lampL, ...s.twin }), h = PR.strawHeap({ x: 860, y: 1720, w: 520, h: 300, seed: 7 });
  return near(s.z, [560, 1000], s.d, S.back + w + S.mid + b.svg + h.back + n.back + m.back + n.front + m.front + S.front + S.light, s.rot);
}
// 19b, 22b: the shut door from inside, the lock big
function lockIn(t, o) {
  const s = { who: "bruno", turn: 0, bolts: [1, 1], jolt: 0, lan: { a: 1 }, z: 1, at: [430, 900], d: [0, 0], shake: 0, ...o }, S = inn("LOCKIN", t, { gold: 1, bolts: s.bolts, jolt: s.jolt, lan: s.lan }), H = V.LOCKIN.hole;
  return near(s.z, s.at, s.d, all(S, keyHand({ who: s.who, turn: s.turn, x: H.x, y: H.y, k: 360, t, ang: -106 + s.shake * 1.4 * Math.sin(t * 23) }).svg));
}
// 20a, 21a: the straw floor
function gapIn(t, o) {
  const s = { gold: 0, creep: 0, sway: 0, claw: null, pull: [0, 0, 0], toes: 0, feetGold: 0, z: 1, d: [0, 0], ...o }, S = inn("GAPIN", t, { gold: s.gold, creep: s.creep, sway: s.sway });
  const f = V.GAPIN.feet.map((q, i) => bareFeet({ ...q, t, pull: s.pull[i], toes: i ? 0 : s.toes, gold: s.feetGold }).svg).join("");
  return near(s.z, [540, 1100], s.d, S.back + (s.claw ? wolf2("feel", { t, ...s.claw }).front : "") + S.mid + S.front + f + S.light);
}
// 20b, 21b, 22a, 22a2: the three in the straw. p = pair numbers, boy = the twin's
function huddle(t, o) {
  const s = { gold: 0, sway: 0, p: {}, boy: {}, pass: 0, z: 1, at: [540, 1000], d: [0, 0], ...o }, S = inn("HUDDLE", t, { gold: s.gold, sway: s.sway }), rim = s.gold > 0.3 ? lampL : moonL;
  const n = twin("HUDDLE", t, { rim: { ...rim, side: 1 }, hush: s.p.hush ?? 0, ...s.boy }), p = pair("HUDDLE", t, { rim, mouth: pt(n.at.mouth), ...s.p }), h = PR.strawHeap({ x: 560, y: 1690, w: 1180, h: 300, seed: 5 });
  return near(s.z, s.at, s.d, S.back + S.mid + passBy(s.pass) + h.back + p.back + n.svg + p.front + S.front + S.light);
}
// something big goes by outside: the moonlight in the cracks goes out from left to right
function passBy(u) {
  if (u <= 0 || u >= 1) return ""; const x = lerp(-700, 1500, u), q = (w, l) => `M${Math.round(x - w)},-60C${Math.round(x - w - 30)},300 ${Math.round(x - w + l)},620 ${Math.round(x - w - 10)},1100L${Math.round(x + w)},1100C${Math.round(x + w + 50)},700 ${Math.round(x + w - l)},340 ${Math.round(x + w + 20)},-60Z`;
  return [q(420, 60), q(330, 40), q(230, 30)].map((d) => `<path d="${d}" fill="#120e34" opacity=".34" style="mix-blend-mode:multiply"/>`).join("");
}
// 23a
function crack(t, o) { const s = { gold: 0.5, beam: 1, boy: {}, z: 1, d: [0, 0], ...o }, S = inn("CRACK", t, { gold: s.gold }); return near(s.z, [660, 960], s.d, all(S, twin("CRACK", t, { beam: s.beam, rim: lampL, ...s.boy }).svg)); }
// 23b
function moon(t, o) { const s = { z: 1, d: [0, 0], ...o }; return near(s.z, [545, 760], s.d, all(inn("MOON", t), "")); }
// 23c: three claws hold the burning lantern to the gap
function lamp(t, o) {
  const s = { ang: 0, flick: 0, push: 0, z: 1, d: [0, 0], ...o }, S = out("LANT", t, { flick: s.flick }), L = V.LANT.lantern, l = PR.lantern({ ...L, y: L.y + s.push, ang: s.ang, burn: 1, flicker: s.flick, pool: 0 }), w = wolf2("lamp", { t, grip: pt(l.at.grip), swing: -s.ang * 2 });
  return near(s.z, [545, 1100], s.d, S.back + S.mid + l.light + w.back + l.back + l.front + w.front + S.front + S.light);
}
// 24: THE LAST PICTURE
function last(t, o) {
  const s = { gold: 1, bolt: 1, turn: 1, jolt: 0, reach: 0, shadow: { x: 730, y: 590, k: 540 }, boy: {}, z: 1, at: [430, 1000], d: [48, 0], ...o }, S = inn("LASTK", t, { gold: s.gold, bolts: [0, s.bolt], key: null, jolt: s.jolt }), H = V.LASTK.hole;
  const b = twin("LASTK", t, { x: 815, y: 1370, rim: lampL, ...(s.reach > 0 ? { grips: { R: [lerp(690, 640, s.reach), lerp(1980, 1500, s.reach)] }, hands: { R: { pose: "relax", aim: [-0.5, -0.8, 0.2], palm: [0, 0.2, -1], z: 0.7, layer: "front" } } } : {}), ...s.boy });
  return near(s.z, s.at, s.d, S.back + S.mid + (s.gold > 0 ? `<g opacity="${s.gold}">${lampShadow({ ...s.shadow, t })}</g>` : "") + keyHand({ who: "mama", turn: s.turn, x: H.x, y: H.y, k: 430, t }).svg + b.svg + S.front + S.light);
}

// ================================================================ the motion
const swing = (t, a = 1) => a * Math.sin(t * 2 * PI / 1.9);               // the lantern hangs on a wire: one period for 21a .. 24
const sun = (t, a) => 26 * swing(t, a);                                    // the light it throws, px on the floor
export const DRAW = {
  // "Until Papa opened it.": straight in. The eyes are already near
  "18": (t, x) => { const c = x.cues, u = x.u; return door18(t, { eyes: lerp(0.54, 0.68, u), in: R(t, c.keyIn - 0.3, 0.3), turnKey: 0.5 * R(t, c.keyIn + 0.06, 0.5), fear: R(t, x.t0 + 0.05, 0.5), z: lerp(1, 1.06, sm(u)), jolt: 0.5 * hit(t, c.keyIn, 4) }); },
  // one slides back. The other holds
  "18b": (t, x) => { const c = x.cues.klackO1, turn = t < c ? lerp(0.3, 0.72, sm((t - x.t0 + 0.12) / (c - x.t0 + 0.12))) : t < c + 0.42 ? lerp(0.74, 1, lin(t, c + 0.1, 0.32)) : 1 + 0.42 * R(t, c + 0.42, 0.5);
    return lockOut(t, { turn, bolts: [1 - klack(t, c), 1], jolt: hit(t, c), dark: 0.12 + 0.88 * R(t, x.t0 - 0.1, x.t1 - x.t0 + 0.2), shake: 0.4 + 0.6 * R(t, c + 0.4, 0.3), z: 1.03 + 0.07 * x.u, d: [0, 5 * hit(t, c)] }); },
  // the eyes fill the space over his shoulder; the second one; the door gives
  "18c": (t, x) => { const c = x.cues.klackO2, g = R(t, c + 0.05, x.t1 - c), e = R(t, x.t0 - 0.2, c - x.t0 + 0.2), sh = 1 - R(t, c - 0.1, 0.1);
    return door18(t, { eyes: lerp(0.7, 1, e), to: { x: 800, y: 455, k: 410 + 70 * g }, turnKey: lerp(1.25, 1.72, lin(t, x.t0, c - x.t0) ** 2), fear: 1, bolts: [0, 1 - klack(t, c)], jolt: hit(t, c) + 0.25 * sh * Math.abs(Math.sin(t * 19)), bruno: { shake: 2.4 * sh, dx: -34 * g }, mama: { shake: 1.6, dx: -34 * g }, z: 1.02 + 0.05 * x.u + 0.05 * g, at: [560, 900], d: [-20 * g, 6 * hit(t, c)], rot: -1.2 * g }); },
  // shut it! Something holds against him, a hand's width from the post an eye
  "19a": (t, x) => { const c = x.cues.doorShutIn, T0 = x.t0, k = c - T0, gap = lerp(1, 0.62, R(t, T0 + 0.1, 0.42 * k)) - 0.3 * R(t, T0 + 0.42 * k, 0.4 * k) + 0.03 * Math.sin(t * 21) * R(t, T0 + 0.5 * k, 0.2) * (1 - R(t, c - 0.2, 0.1)), sl = lin(t, c - 0.17, 0.17) ** 1.8, f = R(t, T0 - 0.12, 0.42);
    return fallIn(t, { gap: clamp(gap * (1 - sl)), eye: lerp(0.45, 1, R(t, T0, 0.62 * k)), hug: R(t, T0 + 0.12, 0.45), talk: x.talk("L20", t), jolt: hit(t, c), mama: { dx: -90 * (1 - f), dy: -46 * (1 - f) + 7 * Math.sin(PI * lin(t, T0 + 0.28, 0.24)) }, bruno: { shake: 2 * R(t, T0 + 0.5 * k, 0.2) * (1 - sl) }, z: 1.02 + 0.06 * x.u, d: [4 * hit(t, c), 9 * hit(t, c) + 10 * (1 - f)], rot: 0.9 * (1 - f) }); },
  // twice. Then the lantern falls, burns on, and something takes it away
  "19b": (t, x) => { const c = x.cues, a = c.klack3, b = c.klack4, fa = c.lanternFalls, dr = c.lanternDrag, e = x.t1 - 0.06;
    const turn = t < a ? lerp(0.2, 0.72, lin(t, x.t0 - 0.05, a - x.t0 + 0.05)) : t < a + 0.2 ? lerp(0.76, 1, lin(t, a + 0.02, 0.16)) : lerp(1, 1.72, lin(t, a + 0.18, b - a - 0.18));
    const f = lin(t, fa, 0.3), rol = R(t, fa + 0.05, 0.3), go = lin(t, dr, e - dr), g = go * go * 0.6 + go * 0.4, wob = Math.sin((t - fa) * 24) * (f > 0 ? 1 : 0) * Math.exp(-(t - fa) * 5);
    const lan = { x: 610 + 70 * rol + 60 * wob + 560 * g, a: (1 - 0.42 * Math.sin(PI * f) - 0.14 * rol) * (1 - lin(t, dr + 0.12, e - dr - 0.12) ** 1.3), tilt: 160 * rol + 140 * wob + 260 * g, w: (1 - 0.3 * rol) * (1 - 0.6 * g) };
    return [() => inMood(lan.a), () => lockIn(t, { who: "bruno", turn, bolts: [klack(t, a), klack(t, b)], jolt: hit(t, a) + hit(t, b), lan, z: 1.0 + 0.07 * x.u, d: [0, 6 * hit(t, a) + 8 * hit(t, b)] })]; },
  // it is looking for them
  "20a": (t, x) => { const c = x.cues, a = c.clawsIn, b = c.clawsOut, sl = (b - a - 0.55), X = lin(t, a + 0.45, sl), xx = X * 0.96, pl = [R(t, a + 0.35, 0.28), R(t, a + 0.35 + sl * 0.3, 0.25), R(t, a + 0.35 + sl * 0.55, 0.22)];
    return [() => inMood(0), () => gapIn(t, { claw: { reach: Math.min(lin(t, a, 0.5), 1 - lin(t, b + 0.12, 0.55)), x: xx, drag: R(t, b - 0.12, 0.3) }, pull: pl.map((q, i) => q * (0.86 + 0.04 * Math.sin(t * 9 + i * 2))), z: 1.02 + 0.07 * x.u, d: [lerp(12, -14, x.u), -20 * x.u] })]; },
  // it stopped. Nobody breathes; what stood outside goes by the cracks; then his breath comes back
  "20b": (t, x) => { const s = R(t, x.t0 + 0.75, 0.3), e = R(t, x.t1 - 0.45, 0.4);
    return [() => inMood(0), () => huddle(t, { gold: 0, pass: lin(t, x.t0 - 0.35, 1.75), p: { hush: 1 - 0.0 * e, breath: 0, mama: { look: [lerp(-0.1, 0.55, s), lerp(0.35, 0.05, s)], yaw: lerp(-8, 8, R(t, x.t0 + 0.86, 0.45)), breath: 0.15 }, bruno: { look: [lerp(-0.3, -0.75, s), lerp(0.35, 0.02, s)], breath: 0.15 + 2 * e } }, boy: { expr: "fear", breath: 0.2, look: [0.05 + 0.3 * Math.sin(lin(t, x.t0 - 0.35, 1.75) * 3 - 1.4), 0.3] }, z: 1.1 + 0.08 * sm(x.u), at: [560, 1010], d: [-10, 30] })]; },
  // morning!
  "21a": (t, x) => { const g = R(t, x.cues.lightGrow - 0.2, 0.55), cr = R(t, x.cues.lightGrow - 0.05, x.t1 - x.cues.lightGrow);
    return [() => inMood(g * cr), () => gapIn(t, { gold: g, creep: 0.04 * g + 0.96 * cr, sway: sun(t, g), pull: [0.5 * (1 - cr), 0.4 * (1 - cr), 0.4 * (1 - cr)], toes: R(t, x.t1 - 0.45, 0.4), feetGold: cr, z: 1.06 - 0.04 * x.u })]; },
  // "It's morning."
  "21b": (t, x) => { const w = x.word("L22", 1) ?? x.t0 + 1.1, op = R(t, x.t0 + 0.12, w - x.t0), sk = R(t, x.cues.headSinks, 0.6);
    return [() => inMood(1), () => huddle(t, { gold: 0.55 + 0.45 * R(t, x.t0 - 0.15, 0.6), sway: sun(t, 1.4), p: { hush: 1 - R(t, x.t0 + 0.05, 0.5), sink: sk, bruno: { talk: x.talk("L22", t), expr: { from: "dread", to: "relief", u: op }, look: [lerp(-0.1, -0.5, sk), 0.45] }, mama: { look: [0.15, lerp(0.5, 0.3, op)] } }, boy: { expr: { from: "listen", to: "doubt", u: R(t, w, 0.5) }, look: [0.1 + 0.12 * swing(t), 0.55] }, z: 1.06 + 0.06 * sm(x.u), at: [560, 1000], d: [0, 10] })]; },
  // the voice comes from outside; the boy beside her has his mouth shut
  "22a": (t, x) => { const w = x.word("L23", 0) ?? x.t0 + 0.3, up = R(t, w + 0.1, 0.4), at2 = R(t, w + 0.95, 0.35), j = R(t, w + 0.45, 1.3);
    return [() => inMood(1), () => huddle(t, { gold: 1, sway: sun(t, 1.4), p: { sink: 1, joy: 0.5 * j, mama: { look: [lerp(0.3, 0.02, up), lerp(0.35, 0.1, up)], pitch: lerp(6, -2, up) }, bruno: { look: [-0.4, 0.4] } }, boy: { expr: { from: "doubt", to: "shut", u: R(t, w, 0.25) }, up: 0.6 * at2, look: [lerp(0.08, 0.85, at2), lerp(0.45, -0.55, at2)], yaw: lerp(12, 34, R(t, w + 1.05, 0.4)) }, z: lerp(1.35, 1.48, sm(x.u)), at: [420, 1000], d: [80, 6] })]; },
  // laughs and cries at once, and gets up
  "22a2": (t, x) => { const c = x.cues.laughCry, rs = lin(t, x.t1 - 0.62, 0.78);
    return [() => inMood(1), () => huddle(t, { gold: 1, sway: sun(t, 1.4), p: { sink: 1, joy: 0.5 + 0.5 * R(t, x.t0 + 0.05, Math.max(0.3, c - x.t0)), rise: rs, mama: { look: [0.02, 0.1] } }, boy: { expr: "shut", up: 0.6 + 0.5 * R(t, x.t1 - 0.55, 0.5), look: [0.85, lerp(-0.55, -0.95, R(t, x.t1 - 0.6, 0.4))], yaw: 34, lean: 1 - 0.5 * R(t, x.t1 - 0.4, 0.4) }, z: lerp(1.7, 1.78, sm(x.u)), at: [390, 1010], d: [80, 40] })]; },
  // one is open. One.
  "22b": (t, x) => { const c = x.cues.klack5, h = x.cues.hand, turn = t < h + 0.05 ? lerp(0.9, 1, lin(t, x.t0, h + 0.05 - x.t0)) : 1 + 0.72 * sm((t - h - 0.05) / (c - h - 0.05));
    return [() => inMood(1), () => lockIn(t, { who: "mama", turn: turn - (t > c ? 0.02 : 0), bolts: [1 - klack(t, c), 1], jolt: hit(t, c), lan: { x: 610 + 1.6 * sun(t, 1), a: 1 }, z: lerp(1.04, 1.16, R(t, x.t0, x.t1 - x.t0)), at: [300, 860], d: [40, 40 + 6 * hit(t, c)] })]; },
  // a line of WHITE light on his eye
  "23a": (t, x) => { const a = R(t, x.t0 - 0.1, 0.42), w = R(t, x.t0 + 0.44, 0.2);
    return [() => inMood(0.5), () => crack(t, { beam: R(t, x.t0 + 0.2, 0.25), boy: { dx: -150 * (1 - a), yaw: lerp(40, 58, a), expr: { from: "doubt", to: "crack", u: w }, look: [0.75, -0.12 * w] }, z: 1.0 + 0.12 * sm(x.u), d: [0, 0] })]; },
  // it is night
  "23b": (t, x) => moon(t, { z: 1.02 + 0.05 * sm(x.u) }),
  // it has made the morning itself
  "23c": (t, x) => { const fl = 0.5 * Math.sin(t * 11) + 0.4 * Math.sin(t * 17.3 + 1); return lamp(t, { ang: 2 * swing(t), flick: fl * 0.5, z: 1.03 + 0.07 * sm(x.u) }); },
  // she opens
  "24": (t, x) => { const c = x.cues, tu = lin(t, c.lastTurn, (Array.isArray(c.black) ? c.black[0] : c.black) - c.lastTurn), tn = sm(tu) * 0.62 + tu * 0.06, go = R(t, c.lightOut, (Array.isArray(c.black) ? c.black[0] : c.black) - c.lightOut), rc = R(t, x.t0 + 0.28, 0.6), gl = 1 - go, sh = 1 + 0.16 * R(t, x.t0, x.t1 - x.t0 - 0.4);
    return [() => inMood(gl), () => last(t, { gold: gl, turn: 1 + 0.52 * tn, bolt: 1 - 0.5 * tn, reach: rc, shadow: { x: 730 + 1.4 * sun(t, 1) * 0.5 - 60 * (sh - 1), y: 590 - 120 * (sh - 1), k: 540 * sh }, boy: { look: [-0.55, lerp(-0.5, -0.85, R(t, x.t0 + 0.05, 0.2))], pitch: lerp(-6, -18, R(t, x.t0 + 0.12, 0.35)) }, z: lerp(1, 1.09, sm(x.u)) })]; },
};
export const shotIds = Object.keys(DRAW).sort((a, b) => parseFloat(a) - parseFloat(b) || (a < b ? -1 : 1));
// a shot that sets its own mood returns [mood, body]: the mood first, then the picture
export function draw(shot, t, x) { const r = DRAW[shot](t, x); if (!Array.isArray(r)) return r; r[0](); return r[1](); }
