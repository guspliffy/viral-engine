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
// 18b: the box lock from outside, very big; dark = the moon goes away behind something
function lockOut(t, o) {
  const s = { turn: 0, bolts: [1, 1], jolt: 0, dark: 0, shake: 0, z: 1, d: [0, 0], ...o }, S = out("LOCKB", t, { bolts: s.bolts, key: null, jolt: s.jolt });
  const h = keyHand({ who: "bruno", turn: s.turn, t, ang: -106 + s.shake * 1.6 * Math.sin(t * 41) }).svg; const D = s.dark, w = D <= 0 ? "" : [[0, 0.3], [150, 0.22]].map(([a, q]) => `<path d="${LB.smoothPath([[1250, -80], [lerp(1200, -60, D) + a, -80], [lerp(1140, -160, D) + a, 620], [lerp(1190, -90, D) + a, 1240], [lerp(1130, -200, D) + a, 2000], [1250, 2000]], true, 0.6)}" fill="#1c1648" opacity="${(q * Math.min(1, D * 2)).toFixed(2)}" style="mix-blend-mode:multiply"/>`).join("");
  return near(s.z, [560, 1000], s.d, S.back + S.mid + S.front + `<g transform="translate(${(s.shake * 2.2 * Math.sin(t * 47)).toFixed(1)} ${(s.shake * 2.6 * Math.sin(t * 39 + 1)).toFixed(1)})">${h}</g>` + w + S.light);
}
// 19a: they fall in; eye = one white eye between edge and post
function fallIn(t, o) {
  const s = { gap: 1, eye: 0, eyeX: 478, hug: 1, talk: 0, jolt: 0, bruno: {}, mama: {}, twin: {}, z: 1, d: [0, 0], rot: 0, ...o }, S = inn("FALLIN", t, { gap: s.gap, gold: 0.5, jolt: s.jolt });
  const w = s.eye > 0 ? wolf2("eyesNear", { t, u: s.eye, from: { x: 520, y: 1000, k: 60 }, to: { x: s.eyeX, y: 660, k: 400 } }).front : "";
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
// 23a, 23d: claws = numbers of wolf2("muffle")
function crack(t, o) { const s = { gold: 0.5, beam: 1, boy: {}, claws: null, z: 1, at: [660, 960], d: [0, 0], ...o }, S = inn("CRACK", t, { gold: s.gold }); return near(s.z, s.at, s.d, all(S, twin("CRACK", t, { beam: s.beam, rim: lampL, ...s.boy }).svg, s.claws ? wolf2("muffle", { t, hole: S.at("hole"), ...s.claws }).front : "")); }
// 23b
function moon(t, o) { const s = { z: 1, d: [0, 0], ...o }; return near(s.z, [545, 760], s.d, all(inn("MOON", t), "")); }
// 23c: three claws hold the burning lantern to the gap
function lamp(t, o) {
  const s = { ang: 0, flick: 0, push: 0, big: 0, z: 1, d: [0, 0], ...o }, S = out("LANT", t, { flick: s.flick }), L = V.LANT.lantern, l = PR.lantern({ ...L, y: L.y + s.push, r: L.r * (1 + s.big), ang: s.ang, burn: 1, flicker: s.flick, pool: 0 }), w = wolf2("lamp", { t, grip: pt(l.at.grip), swing: -s.ang * 2 });
  return near(s.z, [545, 1100], s.d, S.back + S.mid + l.light + w.back + l.back + l.front + w.front + S.front + S.light);
}
// 24: THE LAST PICTURE
function last(t, o) {
  const s = { gold: 1, bolt: 1, turn: 1, jolt: 0, k: 520, shadow: {}, z: 1, at: [200, 940], d: [72, 60], ...o }, S = inn("LASTK", t, { gold: s.gold, bolts: [0, s.bolt], key: null, jolt: s.jolt }), H = V.LASTK.hole;
  return near(s.z, s.at, s.d, S.back + S.mid + (s.gold > 0 ? `<g opacity="${s.gold}">${lampShadow({ a: 0.74, ...s.shadow, t })}</g>` : "") + keyHand({ who: "mama", turn: s.turn, x: H.x, y: H.y, k: s.k, t }).svg + S.front + S.light);
}

// ================================================================ the motion
const swing = (t, a = 1) => a * Math.sin(t * 2 * PI / 1.9);               // the lantern hangs on a wire: one period for 21a .. 24
const sun = (t, a) => 26 * swing(t, a);                                    // the light it throws, px on the floor
export const DRAW = {
  // "Until Papa opened it.": straight in. The eyes are already near
  "18": (t, x) => { const c = x.cues, u = x.u; return door18(t, { eyes: 1, to: { x: 838, y: 350 - 10 * u, k: lerp(610, 670, u) }, in: R(t, c.keyIn - 0.3, 0.3), turnKey: 0.5 * R(t, c.keyIn + 0.06, 0.5), fear: R(t, x.t0 + 0.05, 0.5), bruno: { blink: 0 }, z: lerp(1, 1.06, sm(u)), jolt: 0.5 * hit(t, c.keyIn, 4) }); },
  // one slides back. The other holds
  "18b": (t, x) => { const c = x.cues.klackO1, turn = t < c ? lerp(0.3, 0.72, sm((t - x.t0 + 0.12) / (c - x.t0 + 0.12))) : t < c + 0.52 ? lerp(0.74, 1, lin(t, c + 0.06, 0.46)) : 1 + 0.42 * R(t, c + 0.52, 0.45);
    return lockOut(t, { turn, bolts: [1 - klack(t, c), 1], jolt: hit(t, c), dark: R(t, x.t0 + 0.1, x.t1 - x.t0 - 0.1), shake: 0.4 + 0.6 * R(t, c + 0.4, 0.3), z: 1.03 + 0.07 * x.u, d: [0, 5 * hit(t, c)] }); },
  // the eyes fill the space over his shoulder; the second one; the door gives
  "18c": (t, x) => { const c = x.cues.klackO2, g = R(t, c + 0.05, x.t1 - c), e = R(t, x.t0 - 0.2, c - x.t0 + 0.2), sh = 1 - R(t, c - 0.1, 0.1);
    return door18(t, { eyes: 1, to: { x: 834, y: lerp(340, 372, e), k: lerp(680, 790, e) + 60 * g }, turnKey: lerp(1.25, 1.72, lin(t, x.t0, c - x.t0) ** 2), fear: 1, bolts: [0, 1 - klack(t, c)], jolt: hit(t, c) + 0.25 * sh * Math.abs(Math.sin(t * 19)), bruno: { shake: 2.4 * sh, dx: -34 * g }, mama: { shake: 1.6, dx: -34 * g }, z: 1.02 + 0.05 * x.u + 0.05 * g, at: [560, 900], d: [-20 * g, 6 * hit(t, c)], rot: -1.2 * g }); },
  // shut it! Something holds against him, a hand's width from the post an eye
  "19a": (t, x) => { const c = x.cues.doorShutIn, T0 = x.t0, k = c - T0, gap = lerp(1, 0.4, R(t, T0 + 0.08, 0.5 * k)) - 0.06 * R(t, T0 + 0.6 * k, 0.3 * k) + 0.03 * Math.sin(t * 21) * R(t, T0 + 0.5 * k, 0.2) * (1 - R(t, c - 0.2, 0.1)), sl = lin(t, c - 0.17, 0.17) ** 1.8, f = R(t, T0 - 0.12, 0.42);
    return fallIn(t, { gap: clamp(gap * (1 - sl)), eye: lerp(0.45, 1, R(t, T0, 0.55 * k)), eyeX: 440, hug: R(t, T0 + 0.12, 0.45), talk: x.talk("L20", t), jolt: hit(t, c), mama: { dx: -90 * (1 - f), dy: -46 * (1 - f) + 7 * Math.sin(PI * lin(t, T0 + 0.28, 0.24)) }, bruno: { shake: 2 * R(t, T0 + 0.5 * k, 0.2) * (1 - sl) }, z: 1.02 + 0.06 * x.u, d: [4 * hit(t, c), 9 * hit(t, c) + 10 * (1 - f)], rot: 0.9 * (1 - f) }); },
  // twice. Then the lantern falls, burns on, and something takes it away
  "19b": (t, x) => { const c = x.cues, a = c.klack3, b = c.klack4, fa = c.lanternFalls, dr = c.lanternDrag, e = x.t1 - 0.06;
    const turn = t < a ? lerp(0.2, 0.72, lin(t, x.t0 - 0.05, a - x.t0 + 0.05)) : t < a + 0.2 ? lerp(0.76, 1, lin(t, a + 0.02, 0.16)) : lerp(1, 1.72, lin(t, a + 0.18, b - a - 0.18));
    const f = lin(t, fa, 0.3), rol = R(t, fa + 0.05, 0.28), go = lin(t, dr, e - dr), g = go ** 1.5, wob = f > 0 ? Math.sin((t - fa) * 24) * Math.exp(-(t - fa) * 5) : 0, X = 610 + 90 * rol + 90 * wob - 760 * g;
    const lan = { x: X, a: (1 - 0.3 * Math.sin(PI * f)) * sm((X + 110) / 330), tilt: 200 * wob + 170 * rol - 420 * g, w: (1 - 0.35 * rol) * (1 - 0.35 * g) };      // it rolls, lies there and burns; then its light goes along the gap to the left, past the slit at the post, out
    return [() => inMood(lan.a), () => lockIn(t, { who: "bruno", turn, bolts: [klack(t, a), klack(t, b)], jolt: hit(t, a) + hit(t, b), lan, z: 1.0 + 0.07 * x.u, d: [0, 6 * hit(t, a) + 8 * hit(t, b)] })]; },
  // it is looking for them
  "20a": (t, x) => { const c = x.cues, a = c.clawsIn, b = c.clawsOut, sl = (b - a - 0.55), X = lin(t, a + 0.45, sl), xx = X * 0.96, pl = [R(t, a + 0.35, 0.28), R(t, a + 0.35 + sl * 0.3, 0.25), R(t, a + 0.35 + sl * 0.55, 0.22)];
    return [() => inMood(0), () => gapIn(t, { claw: { reach: Math.min(lin(t, a, 0.5), 1 - lin(t, b + 0.12, 0.55)), x: xx, drag: R(t, b - 0.12, 0.3) }, pull: pl.map((q, i) => q * (0.86 + 0.04 * Math.sin(t * 9 + i * 2))), z: 1.02 + 0.07 * x.u, d: [lerp(12, -14, x.u), -20 * x.u] })]; },
  // it stopped. Nobody breathes; what stood outside goes by the cracks; then his breath comes back
  "20b": (t, x) => { const s = R(t, x.t0 + 0.75, 0.3), e = R(t, x.t1 - 0.45, 0.4);
    return [() => inMood(0), () => huddle(t, { gold: 0, pass: lin(t, x.t0 - 0.35, 1.75), p: { hush: 1 - 0.0 * e, breath: 0, mama: { look: [lerp(-0.1, 0.55, s), lerp(0.35, 0.05, s)], yaw: lerp(-8, 8, R(t, x.t0 + 0.86, 0.45)), breath: 0.15 }, bruno: { look: [lerp(-0.3, -0.75, s), lerp(0.35, 0.02, s)], breath: 0.15 + 2 * e } }, boy: { blink: 0, expr: "fear", breath: 0.2, look: [0.05 + 0.3 * Math.sin(lin(t, x.t0 - 0.35, 1.75) * 3 - 1.4), 0.3] }, z: 1.1 + 0.08 * sm(x.u), at: [560, 1010], d: [-10, 30] })]; },
  // morning!
  "21a": (t, x) => { const g = R(t, x.cues.lightGrow - 0.2, 0.55), cr = R(t, x.cues.lightGrow - 0.05, x.t1 - x.cues.lightGrow);
    return [() => inMood(g * cr), () => gapIn(t, { gold: g, creep: 0.04 * g + 0.96 * cr, sway: sun(t, g), pull: [0.5 * (1 - cr), 0.4 * (1 - cr), 0.4 * (1 - cr)], toes: R(t, x.t1 - 0.45, 0.4), feetGold: cr, z: 1.06 - 0.04 * x.u })]; },
  // "It's morning."
  "21b": (t, x) => { const w = x.word("L22", 1) ?? x.t0 + 1.1, op = R(t, x.t0 + 0.12, w - x.t0), sk = R(t, x.cues.headSinks, 0.6);
    return [() => inMood(1), () => huddle(t, { gold: 0.55 + 0.45 * R(t, x.t0 - 0.15, 0.6), sway: sun(t, 1.4), p: { hush: 1 - R(t, x.t0 + 0.05, 0.5), sink: sk, bruno: { talk: x.talk("L22", t), expr: { from: "dread", to: "relief", u: op }, look: [lerp(-0.1, -0.5, sk), 0.45] }, mama: { look: [0.15, lerp(0.5, 0.3, op)] } }, boy: { expr: { from: "listen", to: "doubt", u: R(t, w, 0.5) }, look: [0.1 + 0.12 * swing(t), 0.55] }, z: 1.06 + 0.06 * sm(x.u), at: [560, 1000], d: [0, 10] })]; },
  // the voice comes from outside; the boy beside her has his mouth shut
  "22a": (t, x) => { const w = x.word("L23", 0) ?? x.t0 + 0.3, up = R(t, w + 0.1, 0.4), at2 = R(t, w + 0.95, 0.35), j = R(t, w + 0.45, 1.3);
    return [() => inMood(1), () => huddle(t, { gold: 1, sway: sun(t, 1.4), p: { sink: 1, joy: 0.5 * j, mama: { look: [lerp(0.3, 0.02, up), lerp(0.35, 0.1, up)], pitch: lerp(6, -2, up) }, bruno: { look: [-0.4, 0.4] } }, boy: { blink: 0, expr: { from: "doubt", to: "shut", u: R(t, w, 0.25) }, up: 0.6 * at2, look: [lerp(0.08, 0.85, at2), lerp(0.45, -0.55, at2)], yaw: lerp(12, 34, R(t, w + 1.05, 0.4)) }, z: lerp(1.35, 1.48, sm(x.u)), at: [420, 1000], d: [80, 6] })]; },
  // laughs and cries at once, and gets up
  "22a2": (t, x) => { const c = x.cues.laughCry, v = x.LINE.L23.voEnd, rs = 0.4 * R(t, v + 0.08, x.t1 - v), hd = R(t, c - 0.1, 0.4);      // she takes his shoulder, then begins to get up; we go up with her
    return [() => inMood(1), () => huddle(t, { gold: 1, sway: sun(t, 1.4), p: { sink: 1, joy: 0.5 + 0.5 * R(t, x.t0 + 0.05, Math.max(0.3, c - x.t0)), rise: rs, stay: hd, mama: { look: [0.02, 0.1] } }, boy: { blink: 0, expr: "shut", up: 0.6 + 0.5 * R(t, x.t1 - 0.55, 0.5), look: [0.85, lerp(-0.55, -0.95, R(t, x.t1 - 0.6, 0.4))], yaw: 34, lean: 1 - 0.5 * R(t, x.t1 - 0.4, 0.4) }, z: lerp(1.7, 1.78, sm(x.u)), at: [390, 1010], d: [80, 40 + 150 * R(t, v - 0.1, x.t1 - v + 0.2)] })]; },
  // one is open. One.
  "22b": (t, x) => { const c = x.cues.klack5, h = x.cues.hand, turn = t < h + 0.05 ? lerp(0.9, 1, lin(t, x.t0, h + 0.05 - x.t0)) : 1 + 0.72 * sm((t - h - 0.05) / (c - h - 0.05));
    return [() => inMood(1), () => lockIn(t, { who: "mama", turn: turn - (t > c ? 0.02 : 0), bolts: [1 - klack(t, c), 1], jolt: hit(t, c), lan: { x: 610 + 1.6 * sun(t, 1), a: 1 }, z: lerp(1.04, 1.16, R(t, x.t0, x.t1 - x.t0)), at: [300, 860], d: [40, 40 + 6 * hit(t, c)] })]; },
  // a line of WHITE light on his eye
  "23a": (t, x) => { const a = R(t, x.t0 - 0.1, 0.42), w = R(t, x.t0 + 0.44, 0.2);
    return [() => inMood(0.5), () => crack(t, { beam: 0.52 * R(t, x.t0 + 0.2, 0.25), boy: { dx: -150 * (1 - a), yaw: lerp(40, 58, a), expr: { from: "doubt", to: "crack", u: w }, look: [0.75, -0.12 * w] }, z: 1.0 + 0.12 * sm(x.u), d: [0, 0] })]; },
  // he can't warn her: he takes a breath to shout, and something lays itself over his mouth, gently. Only the eye still moves
  "23d": (t, x) => { const g = x.cues.grab, br = R(t, x.t0 - 0.05, 0.3), u = [0.05, 0, 0.12].map((d) => 1 - (1 - lin(t, g + d, 0.7)) ** 1.6), cl = R(t, g + 0.44, 0.38), ey = R(t, g + 0.78, 0.13);
    return [() => inMood(0.5), () => crack(t, { beam: 0.52 * (1 - 0.35 * ey), claws: t > g ? { u, close: cl } : null, boy: { blink: 0, dy: -10 * br + 4 * cl, dx: -5 * cl, breath: 1 - cl, yaw: 58, expr: { from: "crack", to: { name: "crack", open: 1.24, iris: 0.8, bi: 0.06, mo: 0.085, mw: 0.72 }, u: br }, look: [lerp(0.75, -0.95, ey), lerp(-0.12, 0.12, ey)] }, z: lerp(1.2, 1.32, sm(x.u)), at: [700, 1060], d: [-40, -20] })]; },
  // it is night
  "23b": (t, x) => moon(t, { z: 1.02 + 0.05 * sm(x.u) }),
  // it has made the morning itself
  "23c": (t, x) => { const fl = 0.5 * Math.sin(t * 11) + 0.4 * Math.sin(t * 17.3 + 1), m = x.word("L25", "Mama.") ?? x.t1 - 0.7, up = R(t, m - 0.05, 0.55); return lamp(t, { ang: 2 * swing(t), flick: fl * 0.5, push: -44 * up, big: 0.07 * up, z: 1.0 + 0.2 * sm(x.u) + 0.05 * up, d: [0, 20 + 80 * sm(x.u)] }); },
  // she opens. Only her hand, the open bolt, the last bolt, and what throws its shadow on them
  "24": (t, x) => { const c = x.cues, bk = [].concat(c.black)[0], tn = R(t, c.lastTurn, c.lightOut - c.lastTurn + 0.05), sl = lin(t, c.lastTurn + 0.45, c.lightOut - c.lastTurn - 0.4), go = R(t, c.lightOut, bk - c.lightOut), gl = 1 - go, g = lin(t, x.t0, c.lightOut - x.t0);
    return [() => inMood(gl), () => last(t, { gold: gl, turn: 1 + 0.4 * tn + 0.12 * go, bolt: 1 - 0.42 * sm(sl), shadow: { x: 548 + 0.6 * sun(t, 1) - 24 * g, y: 560 - 120 * g, k: lerp(560, 690, g) }, z: lerp(1.2, 1.32, sm(x.u)) })]; },
};
export const shotIds = Object.keys(DRAW).sort((a, b) => parseFloat(a) - parseFloat(b) || (a < b ? -1 : 1));
// a shot that sets its own mood returns [mood, body]: the mood first, then the picture
export function draw(shot, t, x) { const r = DRAW[shot](t, x); if (!Array.isArray(r)) return r; r[0](); return r[1](); }
