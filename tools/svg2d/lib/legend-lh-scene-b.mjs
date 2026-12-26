// Which one is your dog?: shots 23-39, the full pictures and their movement. Composer SB (Opus 5.6), 26 Dec 2026.
// ============================== USAGE ==============================
//   board.mjs calls draw(shot, t, x) -> svg body (set, people, thing, dogs, light). HAS = the shots that stand. The board adds mood, grade, vignette, grain, captions.
//   One function per camera (palmF, fiveF, riseF, muzzleF, thingF, doorinF, keyF, girls30F, girls35F, dogfaceF, sniffF, facesF, coverF, smileF, eyesF, hallendF) takes a plain STATE;
//   stateOf(shot, t, x) types the motion of SHOT-SPEC.md into it. Every time hangs on x.s, x.mark, x.word, x.voEnd: no board time, no shot length is typed.
//   34 and 38B use the doorway of shot 9 (SA's doordog) when it is there.
// ===================================================================
import * as LH from "./legend-lh-look.mjs";
import * as LP from "./legend-lh-plan.mjs";
import * as RM from "./legend-lh-room.mjs";
import * as RP from "./legend-lh-props.mjs";
import * as PP from "./legend-lh-people.mjs";
import * as DG from "./legend-lh-dog.mjs";
import * as SW from "./legend-lh-shadow.mjs";
import * as LT from "./legend-lh-thing.mjs";
import { doordog, DOORSIT, DOORLEAVE, thumpY } from "./legend-lh-scene-a.mjs";   // the doorway of shot 9 and the thump of shot 10
const { M, E, INK, mix, hash } = LH, V = LP.VIEWS;

// ---------------------------------------------------------------- movement
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const seg = (s, a, b) => sm((s - a) / (b - a));                         // soft in and out
const quick = (s, a, b) => 1 - (1 - clamp((s - a) / (b - a))) ** 3;      // full speed at once, comes to rest
const mixV = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixV(v, b[i], u)) : lerp(a, b, u));
const tk = (s, K, f = sm) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s < K[i][0]) return mixV(K[i - 1][1], K[i][1], f((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
const hz = (s, f, p = 0) => Math.sin(s * f * 6.2832 + p), pulse = (s, a, len) => (s < a ? 0 : Math.exp(-(s - a) / len * 3) * clamp((s - a) / 0.034));
const mks = (x, n) => x.marks(n).map((q) => q - x.t0), mk = (x, n, i = 0) => mks(x, n)[i], wd = (x, id, n) => x.word(id, n) - x.t0, ve = (x, id) => x.voEnd(id) - x.t0;
const shake = (s, at, a = 8) => { let dx = 0, dy = 0; for (const q of at) { const e = s < q ? 0 : a * (1 - clamp((s - q) / 0.25)) ** 1.5; dx += e * Math.sin((s - q) * 88 + 1.2); dy += e * Math.cos((s - q) * 71); } return [dx, dy]; };
// ---------------------------------------------------------------- picture
const G = (s, tr) => `<g transform="${tr}">${s}</g>`, cam = (s, [z, at, dx = 0, dy = 0]) => G(s, LP.push(z, at, dx, dy)), who = (v, n) => ({ ...V[v].who[n] });
const lampAt = (x, y, a = 0.4) => ({ from: [x, y], col: E.lampPool, a }), LOWL = lampAt(540, 1700, 0.35), rect = (c, a, mode = "") => (a > 0.004 ? `<rect x="-200" y="-200" width="1480" height="2320" fill="${c}" opacity="${a.toFixed(3)}"${mode ? ` style="mix-blend-mode:${mode}"` : ""}/>` : "");
const LIT = ["skin", "skinL", "hair", "hairL", "pyj", "pyjL", "cloud", "white"], hx = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
function lit(L, fn) { const old = {}, c = hx(L.col), a = L.a * 0.42; for (const q of LIT) { old[q] = M[q]; M[q] = "#" + hx(M[q]).map((v, i) => Math.round(255 - (255 - v) * (255 - c[i] * a) / 255).toString(16).padStart(2, "0")).join(""); } try { return fn(); } finally { Object.assign(M, old); } }   // the same warm light as on the people, for a hand drawn apart
// the real dog's ear drips by itself every 1.4 s: his clock, so that a drop falls exactly at `at`
const dripT = (s, at) => s - at + 0.952 + 7;

// =====================================================================================================================================
const F = {}, S = {};
// 23 PALM ------------------------------------------------------------------------------------------------------------------------------
F.palm = (q) => {
  const v = V.PALM, R = RM.room("PALM", { t: q.t, lampDown: 1, door: 0, gapLight: q.gap });
  const g = PP.person({ ...v.who.girl, t: q.t, pose: "lieEdge", expr: q.expr, talk: q.talk, shake: q.shake, look: q.look, roll: q.roll, blink: q.blink, hands: { right: { palm: q.palm, k: v.palm[2], open: q.open, ang: q.ang } } });
  const [dx, dy] = v.doorLine, paws = q.paws.map(([px, a]) => `<ellipse cx="${(dx + px).toFixed(1)}" cy="${dy - 2}" rx="17" ry="8" fill="${E.black}" opacity="${a.toFixed(2)}"/>`).join("");
  return cam(R.back + paws + R.mid + g.svg + R.front + R.light, q.cam);
};
S[23] = (t, x) => {
  const s = x.s, [a, b] = mks(x, "scratch"), on = seg(s, a - 0.05, a + 0.05) * (1 - seg(s, b - 0.06, b + 0.04)), op = tk(s, [[0.2, 0], [1.0, 0.92], [1.3, 1]]), w = wd(x, "L15", 1);
  return ["palm", { t, talk: x.talk("L15", t), expr: { from: "eyesShut", to: "whisperFear", u: 0.0 }, look: [0, 0], blink: 0, shake: 0.35, roll: 20 + 2 * seg(s, 0.2, 1.1) + 1.5 * pulse(s, w, 0.5),
    open: op, ang: tk(s, [[0.1, 104], [1.05, 124], [1.35, 121]]), palm: [tk(s, [[0.1, 640], [1.0, 612], [1.3, 615]]) + 2.2 * hz(s, 7.1) * op, tk(s, [[0.1, 1150], [1.0, 1218], [1.35, 1210]]) + 1.8 * hz(s, 8.3, 1)],
    gap: 1 - on * (0.42 + 0.3 * hz(s, 5.2)), paws: [[-34 + 16 * hz(s, 3.1), on * (0.55 + 0.4 * hz(s, 5.2))], [22 + 16 * hz(s, 3.1, 2), on * (0.55 - 0.4 * hz(s, 5.2))]], cam: [lerp(1, 1.05, s / x.d), [600, 1160]] }];
};
// 24 FIVE: still camera ----------------------------------------------------------------------------------------------------------------
F.five = (q) => {
  const v = V.FIVE, R = RM.room("FIVE", { t: q.t, lampDown: 1, door: 0 }), f = LT.fiveFingers({ u: q.u, t: q.t });
  const g = PP.person({ ...v.who.girl, t: q.t, pose: "lieEdge", expr: q.expr, look: q.look, blink: q.blink, shake: q.shake, sway: -0.3, hands: { right: { palm: v.hers, k: v.hw, open: 1, held: q.held } } });
  return cam(R.back + R.mid + f.back + g.svg + R.front + f.front + R.light, [1.14, [560, 880]]);   // one size, no move
};
S[24] = (t, x) => {
  const s = x.s, p = mk(x, "palm"), [c0, c1] = mks(x, "close"), wide = quick(s, c1 - 0.12, c1 + 0.03);
  return ["five", { t, u: tk(s, [[0, 0.03], [p - 0.05, 0.28], [p + 0.1, 0.34], [c0, 0.72], [c1 - 0.12, 0.96], [c1, 1]], (u) => u), held: seg(s, c0, c1), shake: 0.25 + 0.6 * wide,
    expr: { from: "fear", to: "terror", u: 0.15 + 0.55 * wide }, blink: 0, look: [-0.25, lerp(0.75, 0.9, seg(s, 0, 0.8))] }];
};
// 25 RISE ------------------------------------------------------------------------------------------------------------------------------
const clasp = (o) => PP.heldHands({ squeeze: 1, sleeves: false, ...o });
F.rise = (q) => {
  const v = V.RISE, [hxx, hy] = q.hands, h = clasp({ x: hxx, y: hy, k: v.who.girl.k * 1.05, t: q.t, a: [hxx - 170, hy - 10], b: [hxx + 190, hy + 10] });
  const R = RM.room("RISE", { t: q.t, lampDown: 1, door: 0, lamp: q.lamp, shadows: [q.sh > 0.01 ? SW.thingShadow({ x: q.shAt[0], y: q.shAt[1], k: q.shAt[2], dir: -1, t: q.t, up: q.up, jaw: 0.3 + 0.7 * q.up, reach: 0.4 + 0.6 * q.up, a: 0.86 * q.sh, eye: q.sh, lamp: 0.4 * q.sh }) : ""] });
  const th = LT.thing({ view: "rise", up: q.up, t: q.t, hand: [hxx, hy], ownHand: false, wrist: h.at.b, look: q.look, roll: q.roll, jaw: q.jaw });
  const g = PP.person({ ...v.who.girl, x: q.gx, lean: q.lean, t: q.t, pose: "sitUp", knees: true, blink: 0, expr: q.expr, shake: 0.8, headYaw: q.hy, pitch: q.pitch, look: [0.8, 0.1], light: lampAt(470, 1620, 0.45), hands: { right: { at: h.at.a, wrist: true, z: 0.9 } } });
  return cam(R.back + R.mid + th.back + g.svg + R.front + th.front + h.hands + R.light, q.cam);
};
S[25] = (t, x) => {
  const s = x.s, [r0, r1] = mks(x, "rise"), hit = mk(x, "riseHit"), sk = shake(s, [hit], 9), up = tk(s, [[r0 - 0.1, 0], [hit - 0.02, 0.52], [hit + 0.1, 0.6], [hit + 0.35, 0.63], [r1, 0.86], [r1 + 0.55, 1]], (u) => lerp(u, sm(u), 0.45));
  return ["rise", { t, up, hands: [500 + 10 * seg(s, 0.2, 0.9) + 1.5 * hz(s, 6.3), 1090 - 8 * up], lamp: 1 - 0.25 * pulse(s, hit, 0.3), sh: seg(s, r0 + 0.3, hit + 0.5), shAt: [640, lerp(720, 430, sm(up)), 330], look: [-0.8, 0.2], roll: 3 * pulse(s, hit, 0.4), jaw: 0.55 + 0.3 * seg(s, hit, r1) + 0.08 * pulse(s, hit, 0.4),
    gx: tk(s, [[0.15, 262], [0.75, 240], [hit, 240], [hit + 0.3, 226]]), lean: tk(s, [[0.1, 2], [0.8, -5], [hit, -5], [hit + 0.25, -9]]), hy: tk(s, [[0, 58], [r1, 44], [r1 + 0.6, 40]]), pitch: tk(s, [[0, 14], [hit, 6], [r1, -8]]), expr: { from: "fear", to: "terror", u: tk(s, [[0, 0.2], [hit, 0.5], [hit + 0.15, 0.85], [r1, 1]]) }, cam: [lerp(1.06, 1.12, s / x.d), [560, 960], ...sk] }];
};
// 26 MUZZLE ----------------------------------------------------------------------------------------------------------------------------
F.muzzle = (q) => {
  const p = V.MUZZLE.who.thing, R = RM.room("MUZZLE", { t: q.t, lampDown: 1 }), th = LT.thing({ view: "muzzle", x: p.x + q.dx, y: p.y + q.dy, k: p.k, t: q.t, breath: q.breath, jaw: q.jaw, vis: q.vis, look: q.look, blink: q.blink, roll: q.roll, light: q.light });
  return cam(R.back + R.mid + th.svg + R.front + R.light, q.cam);
};
S[26] = (t, x) => {
  const s = x.s, tl = x.talk("L17", t), boy = wd(x, "L17", 1), e = ve(x, "L17"), sml = seg(s, e + 0.02, e + 0.55);
  return ["muzzle", { t, light: tk(s, [[0, 0.82], [0.6, 1]]), breath: s * 0.42 + 0.1, jaw: tk(s, [[0.1, 0.02], [0.62, 0.78], [0.8, 0.72], [e, 0.72], [e + 0.6, 0.6]]), dx: 3 * hz(s, 0.31), dy: tk(s, [[0, 26], [0.8, 0]]) + 3 * hz(s, 0.42), roll: tk(s, [[0, -3], [0.9, 0], [e, 0.5], [e + 0.8, 3]]),
    vis: { open: 0.92 * tl, wide: lerp(lerp(-0.15, 0.55, seg(s, boy + 0.08, boy + 0.2)), 0.8, sml), round: seg(s, wd(x, "L17", 0), wd(x, "L17", 0) + 0.08) * (1 - seg(s, boy + 0.08, boy + 0.2)) }, look: tk(s, [[0.3, [-0.7, 0.35]], [0.55, [0, 0.05]]]), blink: [tk(s, [[0.0, 0.35], [0.3, 0]]), tk(s, [[0.62, 0.92], [0.86, 0]])], cam: [lerp(1, 1.09, sm(s / x.d)), [560, 1150]] }];
};
// 27 THING -----------------------------------------------------------------------------------------------------------------------------
F.thing = (q) => {
  const v = V.THING, [hxx, hy] = q.hands, h = clasp({ x: hxx, y: hy, k: v.who.girl.k * 1.05, t: q.t, a: [hxx - 170, hy - 10], b: [hxx + 190, hy + 10] });
  const R = RM.room("THING", { t: q.t, lampDown: 1, door: 0, lamp: q.lamp, shadows: [SW.thingShadow({ x: 600, y: 470, k: 300, dir: -1, t: q.t, up: 0.9, jaw: 0.7 + 0.3 * q.u, reach: 0.9, a: 0.8, eye: 1, lamp: 0.36 })] });
  const g = PP.person({ ...v.who.girl, t: q.t, pose: "sitUp", knees: true, headYaw: q.hy, pitch: q.pitch, roll: q.hr, lean: q.lean, expr: q.expr, look: q.look, blink: q.blink, shake: 0.8, light: lampAt(430, 1630, 0.45), hands: { right: { at: h.at.a, wrist: true } } });
  const a = g.at, path = [[hxx - 20, hy - 22], [lerp(hxx, a.elbowL[0], 0.5), lerp(hy, a.elbowL[1], 0.5) - 26], [a.elbowL[0] + 6, a.elbowL[1] - 16], [lerp(a.elbowL[0], a.shoulderL[0], 0.5) + 30, lerp(a.elbowL[1], a.shoulderL[1], 0.5)], [a.shoulderL[0] + 26, a.shoulderL[1] + 14]];
  const th = LT.thing({ view: "whole", become: q.become, t: q.t, hand: q.hands, ownHand: false, wrist: h.at.b, look: q.tlook, tongue: { u: q.u, path }, light: 1 });
  return cam(R.back + R.mid + th.back + g.svg + R.front + th.front + h.hands + R.light, q.cam);
};
S[27] = (t, x) => {
  const s = x.s, L = LT.licks27(s), lk = mks(x, "lick"), be = mks(x, "become"), jerk = lk.reduce((a, q) => a + pulse(s, q, 0.45), 0), f = x.d;
  return ["thing", { t, become: L.become, u: L.u, hands: [410 - 5 * jerk + 1.5 * hz(s, 6.7), 1220 + 3 * jerk], lamp: 1 - 0.12 * be.reduce((a, q) => a + pulse(s, q, 0.3), 0), tlook: tk(s, [[lk[1] - 0.2, [-0.6, 0.6]], [lk[1] + 0.4, [-0.75, 0.2]], [lk[2], [-0.8, 0]]]),
    hy: tk(s, [[0, 40], [lk[0], 34], [lk[0] + 0.35, 6], [be[0] + 0.25, 8], [be[0] + 0.55, 46], [lk[1] + 0.25, 40], [be[1] + 0.3, 50], [lk[2], 40], [lk[2] + 0.45, -4]]), pitch: tk(s, [[0, 4], [be[0] + 0.5, 8], [lk[2] + 0.4, 12]]), hr: tk(s, [[0, 0], [lk[0] + 0.35, -7], [be[0] + 0.55, -2], [lk[2] + 0.5, -10]]), lean: tk(s, [[0, -2], [lk[0] + 0.3, -5], [lk[2] + 0.4, -8]]),
    look: tk(s, [[be[0] + 0.2, [-0.2, 0.3]], [be[0] + 0.45, [0.8, 0.5]], [lk[2], [0.8, 0.3]]]), expr: { from: "terror", to: "eyesShut", u: seg(s, lk[2] + 0.05, lk[2] + 0.3) }, blink: 0, cam: [lerp(1, 1.06, s / f), [430, 900]] }];
};
// 28 DOORIN: she drags it to the door ------------------------------------------------------------------------------------------------
F.doorin = (q) => {
  const R = RM.room("DOORIN", { t: q.t, lampDown: 1, door: 0, bang: q.bang, dustU: q.dust, gapLight: q.gap, lamp: q.lamp, shadows: [SW.thingShadow({ x: 330, y: 470, k: 270, dir: 1, t: q.t, up: 0.8, jaw: 0.8, reach: 0.8, a: 0.78, eye: 1, lamp: 0.34 })] });
  const h = clasp({ x: q.hold[0], y: q.hold[1], k: q.k * 1.02, t: q.t, a: q.hA, b: q.hB });
  const th = LT.thing({ view: "drag", x: q.tx, y: q.ty, k: q.tk, tall: q.tall, step: q.step, pull: q.pull, t: q.t, hand: q.hold, ownHand: false, wrist: h.at.b, light: q.tl });
  const g = PP.person({ owner: "girl", x: q.gx, y: 0, floor: q.floor, k: q.k, yaw: 62, headYaw: q.hy, roll: q.roll, t: q.t, pose: "pull", toward: 1, u: q.pu, expr: q.expr, look: q.look, sway: q.sway, fly: q.fly, light: lampAt(420, 1640, 0.45), hands: { left: { at: q.reach, stretch: q.st, pose: "flat", aim: [1, -0.1, 0], palm: "down" }, right: { at: h.at.a, wrist: true, stretch: true } } });
  return cam(R.back + R.mid + R.front + th.back + th.front + g.front + g.hands + h.hands + R.light, q.cam);
};
S[28] = (t, x) => {
  const s = x.s, B = mks(x, "bang"), go = B.reduce((a, q) => a + quick(s, q, q + 0.34), 0), hit = B.reduce((a, q) => Math.max(a, pulse(s, q, 0.22)), 0), last = B.filter((q) => q <= s).pop() ?? 0, sk = shake(s, B, 8), gu = go / 4, gx = 410 + 80 * gu, k = 175, floor = 1760;
  return ["doorin", { t, bang: hit, dust: clamp((s - last) / 0.6), gap: 1 - 0.5 * hit, lamp: 1 - 0.35 * hit, k, floor, gx, hy: 66 + 8 * hit, roll: 4 * hit, pu: 0.8 + 0.2 * hit, sway: -0.2 * hit, fly: -0.12 * hit, expr: "effort", look: [0.8, 0.2 + 0.3 * hit],
    hold: [gx - 124, 1296 + 4 * hz(s, 5)], hA: [gx + 20, 1080], hB: [gx - 330, 1336], reach: [gx + lerp(112, 142, gu) + 6 * hz(s, 1.4), 990 + 6 * hz(s, 1.1)], st: true, tx: gx - 290, ty: 1158, tall: 153, tk: 231, pull: 0.35 + 0.5 * hit, step: go * 0.5, tl: 1, cam: [lerp(0.95, 1.02, gu), [540, 1100], 84 * (1 - gu) + sk[0], sk[1]] }];
};
// 29 KEY -------------------------------------------------------------------------------------------------------------------------------
F.key = (q) => {
  const v = V.KEY, R = RM.room("KEY", { t: q.t, lampDown: 1, door: 0, turn: q.turn }), two = { ...v.who.second, x: q.sx, y: q.sy };
  const b = q.f2 > 0 ? PP.person({ ...two, owner: "copy", t: q.t, pose: "stand", legs: false, yaw: 40, headYaw: q.syaw, expr: q.sexpr, look: q.slook, smile: 0, blink: 0, light: q.li, hands: { left: { free: true }, right: { free: true } } }).svg + LT.secondFace({ x: q.sx, y: q.sy, k: two.k, u: q.fur, t: q.t, yaw: q.syaw }).svg : "";
  const g = PP.person({ ...v.who.girl, x: q.gx, t: q.t, pose: "pull", toward: 1, u: 0.6, expr: q.expr, look: q.look, roll: q.roll, shake: 0.5, light: q.li, hands: { left: { key: v.key, k: v.key[2], u: q.u }, right: { free: true } } });
  return cam(R.back + R.mid + G(b, "translate(0 0)") + rect(E.black, 0) + g.svg + R.front + R.light, q.cam);
};
S[29] = (t, x) => {
  const s0 = x.s, grab = mk(x, "keyGrab"), [f0, f1] = mks(x, "face2"), kt = mk(x, "keyTurn"), s = s0 < kt + 0.12 ? s0 : s0 < kt + 0.29 ? kt + 0.12 : s0 - 0.17, tt = t - (s0 - s), sk = shake(s0, [kt], 5);
  return ["key", { t: tt, li: lampAt(300, 1800, 0.4), u: s < kt ? tk(s, [[0, 0.02], [grab, 0.4], [grab + 0.1, 0.5], [kt - 0.05, 0.6]]) : lerp(0.6, 1, clamp((s - kt) / 0.1)), turn: clamp((s - kt - 0.02) / 0.08), f2: s > f0 - 0.02 ? 1 : 0, sx: tk(s, [[f0, -110], [f1 - 0.1, 168], [f1 + 0.2, 180]]), sy: 822, fur: tk(s, [[f0 + 0.1, 0.05], [f1 + 0.05, 1]], (u) => u), syaw: tk(s, [[f0, 42], [f1 - 0.1, 38], [f1 + 0.2, 4]]), sexpr: { from: "commandCalm", to: "wideSmile", u: 0 }, slook: tk(s, [[f1 - 0.1, [0.8, 0.45]], [f1 + 0.12, [0, 0]]]),
    gx: 445 + 8 * quick(s, kt, kt + 0.1), roll: 2 + 3 * quick(s, kt, kt + 0.1), expr: "effort", look: [0.7, 0.55], cam: [lerp(1, 1.05, s / x.d), [500, 980], ...sk] }];
};
// 30 TWOGIRLS --------------------------------------------------------------------------------------------------------------------------
const HL = { from: [560, 1420], col: E.lampPool, a: 0.4 };
F.girls30 = (q) => {
  const v = V.TWOGIRLS, R = RM.hall("TWOGIRLS", { t: q.t, lamp: q.lamp, shadows: q.sh }), f = v.frame, p = PP.pair({ shot: 30, t: q.t, swing: q.swing, floor: v.floor, light: HL, left: q.left, right: q.right });
  const lx = lerp(f.x1 + 10, f.x0 - 20, q.door), dk = 60 * Math.sin(q.door * Math.PI), leaf = q.door < 0.99 ? `<path d="M${f.x0 - 10} ${f.y0 - 10}L${lx} ${f.y0 - 10 + dk}V${f.y1 - dk * 0.4}L${f.x0 - 10} ${f.y1 + 10}Z" fill="${mix(M.doorD, E.black, 0.35)}" stroke="${INK}" stroke-width="9"/>` : "";
  const d = q.dog ? DG.dog({ ...v.who.dogBack, ...q.dog, pose: "back", t: q.t, rim: E.rimWarm, rimFrom: [0, -1], shadow: false }).svg : "";
  return cam(R.back + p.svg + leaf + R.front + d + R.light, q.cam);
};
S[30] = (t, x) => {
  const s = x.s, o = mk(x, "doorOpen"), n = 3, sq = (q) => { const v = Math.sin(clamp((q - o - 0.1) / (x.d - o - 0.1)) * n * 6.2832); return Math.sign(v) * Math.abs(v) ** 0.7 * seg(q, o + 0.05, o + 0.4); }, sw = sq(s), sv = clamp((sq(s + 0.02) - sq(s - 0.14)) / 0.9, -1, 1),   // one jerk after the other; the hair comes after
    l = x.talk("L18", t), r = x.talk("L19", t), say = seg(s, wd(x, "L18", 0) - 0.12, wd(x, "L18", 0)), after = seg(s, ve(x, "L18") + 0.1, ve(x, "L18") + 0.5), ex = { from: after > 0 ? "crying" : "effort", to: "scream", u: after > 0 ? 1 - after : say }, bark = 14 * Math.max(0, hz(s, 2.2)) * seg(s, 0.8, 1.2);
  return ["girls30", { t, lamp: 1, swing: sw, door: clamp((s - o + 0.03) / 0.13), left: { x: 372, wide: 1, lean: 11 * sw - 3, fly: -0.1 * sv, sway: -0.45 * sv, shake: 0.6, expr: ex, talk: l, look: [0.1, 0.5], tear: 0.95 }, right: { x: 722, wide: 1, lean: 11 * sw + 3, fly: -0.1 * sv, sway: -0.45 * sv, shake: 0.6, expr: ex, talk: r, look: [-0.1, 0.5], tear: 0.95 }, dog: { x: 545 + 12 * hz(s, 0.7), y: tk(s, [[o, 2250], [o + 0.24, 1560], [o + 0.4, 1600], [o + 0.6, 1590]], (u) => 1 - (1 - u) ** 2) - bark, headYaw: 176 + tk(s, [[0.9, 0], [1.2, 16], [1.8, 16], [2.1, -20], [2.8, -20], [3.1, 14]]) }, cam: [lerp(1.04, 1.1, quick(s, o, x.d)), [545, 1120], ...shake(s, [o + 0.06], 9)] }];
};
// 35 the same picture, nearer; he has just sat down at the lower left: they both = he and she ---------------------------------------------------------------------------------------------
F.girls35 = (q) => {
  const v = V.TWOGIRLS, R = RM.hall("TWOGIRLS", { t: q.t, lamp: q.lamp, shadows: q.sh > 0.01 ? [SW.thingShadow({ x: 560, y: lerp(900, 640, q.sh), k: 190, dir: -1, t: q.t, up: q.sh, jaw: q.sh, reach: 0.9 * q.sh, claw: q.sh, lamp: 0.4 * q.sh, a: 0.9 * clamp(q.sh * 2), eye: q.sh })] : [] }), p = PP.pair({ shot: 35, t: q.t, u: q.u, floor: v.floor, light: HL, left: q.left, right: q.right }), f = v.frame;
  const du = q.dust > 0 && q.dust < 1 ? RP.dust({ x0: 420, x1: 900, y: v.floor + 14, t: q.t, u: q.dust, n: 26, h: -190, seed: 8 }).svg : "";
  const d = DG.dog({ ...v.who.dogBack, ...q.dog, pose: "back", t: q.t, rim: E.rimWarm, rimFrom: [0, -1], shadow: false }).svg;
  void f; return cam(R.back + p.svg + du + R.front + d + R.light, q.cam);
};
S[35] = (t, x) => {
  const s = x.s, a = mk(x, "THUMP"), j = thumpY(s, a), u = clamp((s - a + 0.1) / 0.2);
  return ["girls35", { t, u, sh: tk(s, [[a + 0.45, 0], [a + 1.0, 1]]), lamp: 1 - 0.4 * pulse(s, a, 0.3), dust: clamp((s - a) / 0.9), left: { expr: { from: "crying", to: "terror", u: seg(s, a + 0.1, a + 0.5) }, headYaw: tk(s, [[0, 6], [a + 0.35, 6], [a + 1.15, 62]]), pitch: tk(s, [[a + 0.35, 0], [a + 1.15, 16]]), look: tk(s, [[a + 0.15, [0, 0.4]], [a + 0.4, [0.9, 0.7]]]), u: 0.75, tear: 0.9, blink: Math.sin(Math.PI * clamp((s - a - 0.3) / 0.16)) },
    right: { expr: { from: "crying", to: "commandCalm", u: seg(s, a - 0.16, a - 0.02) }, headYaw: tk(s, [[0, -6], [a, 0]]), look: [0, 0.1], tear: 0.5 * (1 - seg(s, a - 0.1, a + 0.4)), blink: 0 }, dog: { x: 268, k: 285, y: 1672 - 22 * (1 - quick(s, 0, 0.3)) + 3 * hz(s, 0.4), headYaw: 180 + tk(s, [[a + 0.12, 14], [a + 0.32, -34], [a + 1.4, -34], [a + 1.7, -20]]) }, cam: [lerp(1.12, 1.18, s / x.d), [520, 1250], 0, j - 130] }];
};
// 31 36A 38A DOGFACE -------------------------------------------------------------------------------------------------------------------
F.dogface = (q) => { const v = V.DOGFACE.who.dog, R = RM.hall("DOGFACE", { t: q.t }), d = DG.dog({ ...v, pose: "sit", x: v.x + (q.dx ?? 0), y: v.y + (q.dy ?? 0), yaw: q.yaw * 0.35, headYaw: q.yaw, headPitch: q.pitch, headRoll: q.roll, t: q.dt ?? q.t, expr: q.expr, look: q.look, jaw: q.jaw, blink: q.blink, earL: q.ears, earR: q.ears, rim: E.rimWarm, light: { from: [540, 2300] }, dropFloor: 2300 }); return cam(R.back + d.svg + (R.mid ?? "") + R.front + R.light, q.cam); };
S[31] = (t, x) => {
  const s = x.s, l = mk(x, "lookL"), r = mk(x, "lookR"), one = wd(x, "L20", 3), d = mk(x, "drop"), sink = tk(s, [[one, 0], [one + 0.5, 0.36], [d + 0.12, 0.55], [d + 0.32, 1]]), gr = (1 - sink) * (0.5 + 0.5 * hz(s, 1.25));
  return ["dogface", { t, dt: dripT(s, d), yaw: tk(s, [[l - 0.12, 0], [l + 0.1, -30], [r - 0.1, -30], [r + 0.14, 30], [d, 30], [d + 0.3, 6]]), look: tk(s, [[l - 0.16, [0, 0]], [l - 0.04, [-0.8, 0]], [r - 0.14, [-0.8, 0]], [r - 0.02, [0.8, 0]], [d, [0.7, 0]], [d + 0.25, [0, 0]]]), pitch: tk(s, [[0, 7], [d, 0]]), roll: 1.2 * hz(s, 1.25) * (1 - sink), jaw: 0.1 * gr, dy: -6 * gr, dx: 1.6 * hz(s, 21) * (1 - sink), expr: { from: "snarl", to: "unsure", u: sink }, cam: [lerp(1, 1.06, s / x.d), [540, 1000]] }];
};
// 32 SNIFF -----------------------------------------------------------------------------------------------------------------------------
F.sniff = (q) => {
  const v = V.SNIFF, h = clasp({ x: q.hold[0], y: q.hold[1], k: 300, t: q.t, a: [240, q.hold[1] - 205], b: [840, q.hold[1] - 205] }), R = RM.hall("SNIFF", { t: q.t }), li = lampAt(540, 1700, 0.35), one = (w, n, g) => PP.person({ ...w, y: w.y + q.gy, owner: n, t: q.t, pose: "lean", u: 1, headYaw: 62 * g, expr: "crying", tear: 1, look: [0.7 * g, 0.8], light: li, hands: { left: { at: g > 0 ? q.hL : q.hR, z: 0.45, pose: "flat", palm: "up", aim: [g, 0.1, 0.1] }, right: { at: g > 0 ? h.at.a : h.at.b, wrist: true, z: 0.42 } } }), a = one(v.who.left, "real", 1), b = one(v.who.right, "copy", -1);
  const d = DG.dog({ ...v.who.dog, x: q.dx, y: q.dy, pose: "sit", yaw: q.yaw * 0.25, headYaw: q.yaw, headPitch: q.pitch, headRoll: q.roll, t: q.t, expr: "unsure", look: q.look, sniff: q.sniff, light: li, rim: E.rimWarm, wag: 0 });
  return cam(R.back + a.front + b.front + d.svg + a.hands + b.hands + h.hands + R.front + R.light, q.cam);
};
S[32] = (t, x) => {
  const s = x.s, l = mk(x, "sniffL"), r = mk(x, "sniffR"), yaw = tk(s, [[l - 0.25, 0], [l, -52], [r - 0.22, -52], [r, 52], [r + 1.02, 52], [r + 1.26, 0]]), on = seg(s, l - 0.05, l + 0.08) * (1 - seg(s, r - 0.3, r - 0.2)) + seg(s, r - 0.05, r + 0.08) * (1 - seg(s, r + 0.92, r + 1.04));
  return ["sniff", { t, yaw, dx: 540 + yaw * 0.5, dy: 1000 + 18 * on, pitch: 4 + 10 * on, roll: tk(s, [[r + 1.05, 0], [r + 1.4, 6]]), look: [yaw / 70, 0.2 * on], sniff: on, hL: [318, 1205 + 3 * hz(s, 5.5)], hR: [762, 1205 + 3 * hz(s, 5.5)], hold: [540, 1410 + 3 * hz(s, 5)], gy: 3 * hz(s, 0.6), cam: [lerp(1, 1.05, s / x.d), [540, 960]] }];
};
// 33 TWOFACES: still camera -----------------------------------------------------------------------------------------------------------
F.faces = (q) => { const v = V.TWOFACES, R = RM.room("TWOFACES", { t: q.t }), a = PP.person({ ...v.who.left, owner: "real", legs: false, t: q.t, light: LOWL, ...q.left }), b = PP.person({ ...v.who.right, owner: "copy", legs: false, t: q.t, light: LOWL, ...q.right }); return R.back + R.mid + b.svg + a.svg + R.front + R.light; };
S[33] = (t, x) => {
  const s = x.s, w = wd(x, "L21", 0), e = ve(x, "L21"), th = 0.5, sob = (k) => 0.35 + 0.3 * hz(s, 1.7, k);
  return ["faces", { t, left: { blink: Math.sin(Math.PI * clamp((s - th + 0.05) / 0.16)), expr: { from: "crying", to: "clever", u: seg(s, th, th + 0.28) }, tear: 1, shake: 0.5 * (1 - seg(s, th, th + 0.2)), talk: x.talk("L21", t), look: tk(s, [[th, [0, 0.35]], [th + 0.1, [0.25, -0.1]], [w - 0.22, [0.2, -0.05]], [w - 0.08, [0.05, 0.9]]]), pitch: tk(s, [[w - 0.25, 0], [w, 7]]), headYaw: tk(s, [[th, 10], [w, 5]]) },
    right: { expr: { from: "crying", to: "stopped", u: 0.75 * seg(s, w + 0.2, w + 0.5) }, tear: 1, shake: 0.5 * (1 - seg(s, w + 0.15, w + 0.3)), look: tk(s, [[w + 0.2, [0, 0.35]], [w + 0.34, [-0.95, 0.05]]]), headYaw: tk(s, [[w + 0.3, -10], [w + 0.9, -24]]), blink: 0 } }];
};
// 34, 38B DOORDOG ----------------------------------------------------------------------------------------------------------------------
F.doordog = doordog;
S[34] = (t, x) => {
  const s = x.s, a = mk(x, "sit");
  return ["doordog", { t, lampDown: 1, z: lerp(1, 1.045, s / x.d), at: [560, 820], dog: DOORSIT(s, a, { expr: "alert", headYaw: tk(s, [[a + 0.1, -6], [a + 0.3, -28], [a + 0.48, -28], [a + 0.74, 26]]), look: tk(s, [[a + 0.05, [0, 0]], [a + 0.18, [-0.7, 0]], [a + 0.46, [-0.7, 0]], [a + 0.6, [0.7, 0]]]) }) }];
};
// 36 A lips off the teeth, B COVER ----------------------------------------------------------------------------------------------------
F.cover = (q) => {
  const v = V.COVER, li = lampAt(540, 1650, 0.4), lp = RP.lampProp({ x: 130, y: 1790, k: 250, ang: 104, t: q.t }), R = RM.room("COVER", { t: q.t, lampDown: 1, door: 1, lampProp: false, shadows: [SW.thingShadow({ x: 640, y: 420, k: 330, dir: -1, t: q.t, up: 0.6, jaw: 0.9, reach: 0.9, a: 0.86 * q.sh, eye: q.sh, lamp: 0.4 * q.sh })] });
  const re = v.who.real, c = lit(li, () => PP.coverMouth({ x: re.x, y: re.y, k: re.k * 1.03, roll: re.roll, yaw: re.yaw, t: q.t, press: q.press, sleeve: false })), p = PP.pair({ shot: 36, t: q.t, light: li, cover: false, left: { ...q.left, hands: { R: { at: [re.x - 0.05 * re.k, re.y + 2.42 * re.k], z: 1.05, pose: "rest", aim: [-0.75, 0.4, 0.4], palm: "down", pole: [0.7, 0.7, 0.1] } } }, right: { ...q.right, hands: { R: { at: c.at.wrist, wrist: true, z: 0.95, pole: [0.3, 1, 0.45] } } } });
  return cam(R.back + R.mid + p.svg + c.hand + R.front + lp.svg + R.light + lp.light, q.cam);
};
S[36] = (t, x) => {
  const s = x.s;
  if (x.framing === "A") { const a = mk(x, "teethUp"), u = seg(s, a, a + 0.2); return ["dogface", { t, yaw: 0, pitch: 6 + 3 * u, roll: 1.5 * hz(s, 1.1), look: [0, 0], jaw: 0.08 * u * (0.5 + 0.5 * hz(s, 2)), dx: 2 * hz(s, 21) * u, dy: -8 * u, expr: { from: "unsure", to: "snarl", u }, cam: [lerp(1.04, 1.1, s / 0.85), [540, 1000]] }]; }
  const f = t - x.f0, d = x.f1 - x.f0, u = seg(f, 0.04, 0.84);
  return ["cover", { t, sh: seg(f, 0, 0.5), press: tk(f, [[0, 0.0], [0.72, 1], [0.8, 0.96], [0.9, 1]]), left: { look: tk(f, [[0.1, [0.6, 0]], [0.6, [0, 0.35]]]), expr: "terror", tear: 1, shake: 0.6 }, right: { yaw: -12, lean: 10, y: 838, smile: u, look: [0, 0.05], blink: 0, roll: -4 + 3 * seg(f, 0.3, 0.9) }, cam: [lerp(0.97, 1.02, f / d), [600, 900], 0, -82] }];
};
// 37 SMILE -----------------------------------------------------------------------------------------------------------------------------
F.smile = (q) => { const R = RM.room("SMILE", { t: q.t }), p = PP.person({ ...who("SMILE", "copy"), owner: "copy", t: q.t, expr: "wideSmile", smile: q.smile, talk: q.talk, roll: q.roll, look: q.look, headYaw: q.yaw, blink: q.blink, light: lampAt(540, 1900, 0.4) }); return cam(R.back + R.mid + p.svg + R.front + R.light, q.cam); };
S[37] = (t, x) => {
  const s = x.s, b = wd(x, "L23", 1);
  return ["smile", { t, smile: 1, talk: x.talk("L23", t), roll: tk(s, [[b - 0.05, 0], [b + 0.2, 16], [b + 0.32, 14]]), yaw: -4 + 2 * hz(s, 0.2), look: [0, 0.05], blink: 0, cam: [lerp(1, 1.06, s / x.d), [560, 1040]] }];
};
// 38 A, C ------------------------------------------------------------------------------------------------------------------------------
F.eyes = (q) => { const w = who("EYES", "real"), li = lampAt(540, 1900, 0.4), R = RM.room("EYES", { t: q.t }), W = { ...w, headYaw: q.yaw, roll: q.roll }; return cam(R.back + R.mid + PP.person({ ...w, headYaw: q.yaw, roll: q.roll, owner: "real", t: q.t, expr: "terror", tear: 1, look: q.look, blink: q.blink, shake: 0.5, light: li }).svg + lit(li, () => PP.coverMouth({ x: W.x, y: W.y, k: W.k, yaw: q.yaw, roll: q.roll, t: q.t }).svg) + R.front + R.light, q.cam); };
S[38] = (t, x) => {
  const s = x.s;
  if (x.framing === "A") { const g = mk(x, "growlStop"), u = seg(s, g, g + 0.3); return ["dogface", { t, yaw: 0, pitch: tk(s, [[g, 7], [g + 0.35, 3], [0.73, 9]]), roll: 0, look: tk(s, [[g, [0, 0]], [g + 0.4, [0, 0.35]]]), expr: u < 1 ? { from: "snarl", to: "earsDown", u } : { from: "earsDown", to: "sad", u: seg(s, g + 0.3, g + 0.55) }, blink: 0, dx: 1.6 * hz(s, 21) * (1 - u), cam: [1.05, [540, 1000]] }]; }
  const f = t - x.f0, d = x.f1 - x.f0;
  if (x.framing === "B") return ["doordog", { t, lampDown: 1, z: 1.02, at: [560, 900], ...DOORLEAVE(f * 1.35, -0.1, { d: 1.45 * d, back: 0.93, k1: 150 }) }];   // shot 18's walk, a third faster: the mark walk38 is his second step
  return ["eyes", { t, yaw: tk(f, [[0, 6], [0.8, 20]]), roll: 1.5 * seg(f, 0.2, 0.8), look: tk(f, [[0, [0.35, 0.1]], [0.75, [0.95, 0.1]]]), blink: 0, cam: [lerp(1, 1.05, f / d), [540, 940]] }];
};
// 39 HALLEND ---------------------------------------------------------------------------------------------------------------------------
// the dog's tongue out of her wide smile: comes out, hangs far down, lies against the real one's chin, wipes slowly up over the cheek to the temple and leaves it wet. u 0..1 (.34 hangs, .5 lies on the chin, 1 = temple)
const alongL = (P, u) => { const l = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])); let r = clamp(u) * l.reduce((a, b) => a + b, 0); for (let i = 0; i < l.length; i++) { if (r <= l[i] || i === l.length - 1) return mixV(P[i], P[i + 1], l[i] ? r / l[i] : 0); r -= l[i]; } return P[0]; };
const soft = (P, m = 3) => { let R = P; while (m--) R = R.map((p, i) => (i === 0 || i === R.length - 1 ? p : [0, 1].map((n) => (R[i - 1][n] + 2 * p[n] + R[i + 1][n]) / 4))); return R; };
const tongueTo = (u, m, L, t) => {
  if (u <= 0.02) return "";
  const eye = L.eyeR[0] > L.eyeL[0] ? L.eyeR : L.eyeL, ch = L.chin, N = 14, p0 = [m[0], m[1] + 2], lip = [m[0] - 6, m[1] + 26], hang = [p0, lip, [m[0] - 16, m[1] + 80], [m[0] - 26 + 3 * hz(t, 0.9), m[1] + 158]];
  const lo = [ch[0] + 34, ch[1] + 2], cheek = [lo, [eye[0] + 6, (eye[1] + ch[1]) / 2 + 26], [eye[0] + 31, eye[1] + 14], [eye[0] + 35, eye[1] - 42], [eye[0] + 24, eye[1] - 78]], g = seg(u, 0.5, 1);
  const wipe = Array.from({ length: 8 }, (_, i) => alongL(cheek, g * i / 7)), over = [p0, lip, [m[0] - 30, m[1] + 74], [lerp(m[0], lo[0], 0.55), lo[1] + 52], [lo[0] + 20, lo[1] + 24], ...wipe], e = seg(u, 0.32, 0.5);
  const at = (P, k) => Array.from({ length: N }, (_, i) => alongL(P, k * i / (N - 1))), pts = soft(at(hang, clamp(u / 0.32)).map((p, i) => mixV(p, at(over, 1)[i], e)), 2);
  const line = (P, w, c, a) => `<path d="M${P.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${a}"/>`;
  const off = (a, b, d) => Array.from({ length: 6 }, (_, i) => { const k = lerp(a, b, i / 5) * (N - 1), n = Math.min(N - 2, Math.floor(k)), p = mixV(pts[n], pts[n + 1], k - n), v = [pts[n + 1][0] - pts[n][0], pts[n + 1][1] - pts[n][1]], q = Math.hypot(...v) || 1; return [p[0] + v[1] / q * d, p[1] - v[0] / q * d]; }), run = 0.12 * hz(t, 0.8);
  const tip = pts[N - 1], wet = g > 0.02 ? line(wipe.slice(0, 7).map((p) => [p[0] - 27, p[1] + 5]), 5, E.wet, 0.75) + line(wipe.slice(0, 5).map((p) => [p[0] - 28, p[1] + 3]), 2.4, E.wetL, 0.95) : "";   // the wet edge it leaves on her skin
  const drop = (p, l) => line([p, [p[0] + 1, p[1] + l]], 2.4, E.wetL, 0.85) + `<ellipse cx="${(p[0] + 1).toFixed(1)}" cy="${(p[1] + l + 3).toFixed(1)}" rx="3.4" ry="5" fill="${E.wetL}"/>`, low = pts.reduce((a, p) => (p[1] > a[1] ? p : a));
  return wet + LT.lhTongue({ path: pts, w: 50, t, drip: 0 }) + `<ellipse cx="${p0[0].toFixed(1)}" cy="${(p0[1] - 1).toFixed(1)}" rx="${(27 * seg(u, 0.02, 0.12)).toFixed(1)}" ry="${(9 * seg(u, 0.02, 0.12)).toFixed(1)}" fill="${mix(M.gum, E.black, 0.45)}"/>` + line(off(0.24 + run, 0.44 + run, -13), 5.5, E.wetL, 0.95) + line(off(0.55 + run, 0.72 + run, -12), 4.5, E.wetL, 0.9) + line(off(0.84, 0.93, -7), 4, E.wetL, 0.95) + line(off(0.3, 0.8, 15), 2.6, E.wet, 0.6) + drop([low[0], low[1] + 20], 26 + 10 * hz(t, 0.7)) + (u < 0.5 ? drop([tip[0], tip[1]], 14) : "");
};
F.hallend = (q) => {
  const v = V.HALLEND, R = RM.hall("HALLEND", { t: q.t, door: q.door }), li = { from: [540, 1500], col: E.hallPool, a: 1 }, p = q.door > 0.03 ? PP.pair({ shot: 39, t: q.t, light: li, left: { x: 420, y: 790, k: 236, ...q.left }, right: { x: 645, y: 735, k: 242, expr: "wideSmile", ...q.right }, hold: [512, 1085] }) : null, d = DG.dog({ ...v.who.dog, pose: "lieGuard", t: q.t, headYaw: q.yaw, headPitch: q.pitch, headRoll: q.roll, look: q.look, expr: "alert", earL: q.ears, earR: q.ears, rim: E.rimWarm, rimFrom: [0, -1], light: { from: [540, 400] } });
  return cam(R.back + RP.clipTo(R.at.doorClip, p ? SW.thingShadow({ x: 560, y: 600, k: 150, dir: -1, t: q.t, up: 0.8, jaw: 1, reach: 0.8, lamp: 0.3, a: 0.92 }) + p.svg + tongueTo(q.tongue, p.right.at.mouth, p.left.at, q.t) + rect(E.vig, q.dusk) : "") + R.mid + d.svg + R.front + R.light, q.cam);
};
S[39] = (t, x) => {
  const s = x.s, a = mk(x, "smile39"), b = mk(x, "tongue39"), f = mk(x, "doorFall"), c = mk(x, "doorClick");
  return ["hallend", { t, dusk: s < f + 0.001 ? 0.1 * seg(s, f - 0.3, f) : 0, door: 1 - clamp((s - f) / (c - f)) ** 1.8, left: { look: tk(s, [[b, [0, 0.3]], [b + 0.3, [0.9, 0.35]]]), blink: 0.96 * seg(s, b + 0.66, b + 0.84), shake: 0.5 }, right: { smile: seg(s, a, a + 0.4), look: tk(s, [[b + 0.3, [0, 0.1]], [b + 0.5, [-0.45, 0.15]]]), blink: 0 },
    tongue: tk(s, [[b, 0], [b + 0.3, 0.34], [b + 0.5, 0.52], [f - 0.06, 1]], (u) => u), yaw: tk(s, [[0, -8], [0.9, -8], [1.3, 4]]), pitch: tk(s, [[0, 4], [0.5, -2]]), roll: 1.5 * hz(s, 0.3), look: [0, 0], ears: 0.25 + 0.5 * pulse(s, a + 0.1, 0.5) - 0.5 * pulse(s, c, 0.4), cam: [lerp(1.04, 1.55, seg(s, 0.2, 1.6)) + 0.012 * s, [511, 869], ...shake(s, [c], 6)] }];
};

export const stateOf = (shot, t, x) => S[shot](t, x);
export function draw(shot, t, x) { PP.resetIds(); const [f, q] = stateOf(shot, t, x); return F[f](q); }
export const HAS = Object.keys(S).map(Number);
