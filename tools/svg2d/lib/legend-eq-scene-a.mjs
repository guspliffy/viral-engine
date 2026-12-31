// Eglė, Queen of Serpents, pictures 1 to 14: the kind uncle, the secret, the beach fills with scythes. Opus 5.6, 31 Dec 2026.
import { INK, R1, R2, T, soft, sp, pl, fill, line, clip, br, shp, limb, five, lerp, clamp, ss, hash, inMood } from "./legend-eq-ink.mjs";
import { girl, uncle, bro, hand } from "./legend-eq-people.mjs"; import * as S from "./legend-eq-set.mjs"; import { side, coil } from "./legend-eq-snake.mjs";
import { mv, bg, dark, pulse, go, thru, blinkAt, el, uHand, reaper, seaCut, froth, dripWet, wade, WL } from "./legend-eq-stage.mjs";
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
const beat = (t, p = 1.15) => { const u = (t % p) / p; return Math.exp(-u * 7) + .6 * Math.exp(-((u - .28) ** 2) * 260); };
const handleHand = (K, x, y, a = 90) => ({ x, y, pose: "hold", ang: a, elbow: [K.x + 1.72 * K.k, K.y + 1.3 * K.k] });
// 1: half above, half under water
function s1(t, x) {
  const k = 166, X = 596, Y = 486, tr = 3 * Math.sin(x.s * 1.7), hs = { x: X + 1.42 * k, y: Y + 2.0 * k, pose: "hold", ang: 96, elbow: [X + 1.75 * k, Y + 1.25 * k] };
  return mv(x, [540, 965, 1.0], [532, 900, 1.1], seaCut(t, { scythe: true, turn: tr * .3, tilt: tr * .5, shine: clamp((x.s - .9) / 1.0) * 1.1 - .04, hb: Math.sin(x.s * 2.6), armR: hs, beat: beat(t), head: { talk: x.talk("L01", t), expr: "kindTalk", yaw: -34, pitch: 10, look: [-.7, .4] }, girl: { lean: 0, head: { yaw: 20, look: [.5, .2], expr: "sweet", blink: blinkAt(x.s, 1.5) } } }));
}
// 2: she calls with her whole body; the call goes down and nothing moves
function s2(t, x) {
  if (x.framing === "B") return mv(x, [540, 930, 1.04], [520, 1500, 1.34], seaCut(t, { scythe: true, beat: beat(t), armR: { x: 596 + 1.42 * 166, y: 486 + 332, pose: "hold", ang: 96, elbow: [886, 694] }, noHand: true, girl: { armL: { x: 366, y: 648, pose: "flat", ang: 200, elbow: [262, 730] }, armR: { x: 446, y: 648, pose: "flat", ang: 160, elbow: [540, 730] }, head: { yaw: 26, expr: "waves", look: [.4, .5] } }, head: { yaw: -34, look: [-.4, .8] } }), { ease: true });
  const a = go(x.s, 0, .28), c = go(t, x.LINE.L02.at - .06, .12), tk = x.talk("L02", t), up = 26 * c, k = 330, X = 470, Y = 760 - up;
  const U = uncle({ x: 860, y: 640, k: 350, dir: -.5, pose: "kneel", t, armL: { x: 700, y: 1360, pose: "flat", ang: 40, elbow: [560, 1180] }, armR: null, head: { yaw: -34, look: [-.6, .3] } });
  const G = girl({ x: X, y: Y, k, dir: .35, t, fly: c, lean: .04 * c, armL: { x: lerp(330, X - 88, a), y: lerp(1200, Y + 196, a), pose: "flat", ang: lerp(0, 196, a), elbow: [X - .8 * k, Y + 1.12 * k], raw: true }, armR: { x: lerp(620, X + 104, a), y: lerp(1200, Y + 196, a), pose: "flat", ang: lerp(0, 162, a), elbow: [X + .82 * k, Y + 1.12 * k], raw: true }, armsOver: true, head: { yaw: 16, pitch: -9 * c, expr: { from: "breath", to: "calls", u: c }, talk: tk, swing: .1 * c } });
  return mv(x, [540, 960, 1.0], [530, 930, 1.09], bg(S.shore({ view: "A", t, posts: "far" }), [420, 840, 1.25], { blur: 3 }) + S.scythe({ hand: [1010, 1200], ang: -93, up: 900, down: 500, s: 1.5, flip: true, tilt: -6, shine: .4 }).svg + U.all + G.all + wade(t, 1850, [X - 50, X + 60, 900], 130, { op: .7 }) + breathe(t, X + 60, Y + 90, k, c));
}
const breathe = (t, x, y, k, u) => (u <= 0 || u >= 1 ? "" : soft(el(x + 60 * u, y - 20 * u, k * .2 * u, k * .12 * u, "#dfeaf0", .3 * (1 - u)), 16));
// 3: into her ear, as if it were a game; the blade tips forward over both
function s3(t, x) {
  const b = x.framing === "B", u = go(t, x.cue.bend3, .6), tp = go(t, x.cue.tip3, .7), tk = x.talk("L03", t), z = b ? 1.4 : 1, k = 262, X = 420, Y = 800;
  const Ux = lerp(760, 690, u), Uy = lerp(560, 650, u), U = uncle({ x: Ux, y: Uy, k: 288, dir: -.62, pose: "kneel", lean: .5 - .1 * u, t, armL: { x: lerp(640, 588, u), y: lerp(1230, 806, u), pose: "flat", ang: lerp(150, 172, u), elbow: [Ux - 150, Uy + 560], raw: true }, armR: null, head: { yaw: -62, pitch: 8 * u, roll: -5 * u, expr: "asksHim", talk: tk, look: [-.5, .3] } });
  const G = girl({ x: X, y: Y, k, dir: .2, t, lean: .06, armL: { x: X - 90, y: Y + 1.55 * k, pose: "rest" }, armR: { x: X + 70, y: Y + 1.55 * k, pose: "rest" }, head: { yaw: lerp(14, 26, u), roll: 6 * u + 2 * Math.sin(x.s * 7) * (b ? 1 : 0), expr: b ? "silly" : "sweet", look: [.7, -.1] } });
  const sc = S.scythe({ hand: [985, 1230], ang: -92 - 5 * tp, up: 860, down: 500, s: 1.35, flip: true, tilt: -8 + 7 * tp, shine: .1 + .8 * tp }).svg;
  return mv(x, b ? [560, 850, 1.36] : [540, 960, 1.0], b ? [560, 840, 1.46] : [536, 940, 1.07], bg(S.shore({ view: "A", t }), [430, 830, 1.2], { blur: b ? 4 : 2 }) + sc + U.all + G.all + U.armL + wade(t, 1712, [X - 40, X + 60, 760], 110, { op: .7 })); void z;
}
// 4: both hands over the mouth; behind her a second blade comes up over the dune
function s4(t, x) {
  const cl = x.framing === "C", b = x.framing !== "A", u = go(t, x.cue.clap4, .24), tk = x.talk("L04", t), sh = b ? 1 : go(x.s, .3, .2), sw = 15 * Math.sin(x.s * 8.2) * sh * Math.exp(-(((x.s % 1.9) - .5) ** 2) * 3), k = 330, X = 470 + 20 * Math.sin(x.s * .8), Y = 880, off = cl ? 2.05 : b ? go(t, x.f0 + .02, .3) * 2.05 : 0;
  const D = S.duneTop({ t, y: 980, slope: .02 }), rise = b ? go(t, x.cue.blade4, 1.0) : 0, sc = inMood("far", () => S.scythe({ hand: [930, 1560 - 400 * rise], ang: -84, up: 560, down: 200, s: 1.12, flip: true, tilt: -12, shine: clamp((t - x.cue.blade4 - .6) / .8) }).svg);
  const ow = .72 * Math.sin(Math.PI * off / 2.05) * (1 - off / 2.05), mY = Y + .36 * k + off * .36 * k, G = girl({ x: X, y: Y, k, dir: .15, t, armL: { x: lerp(X - 200, X - (.2 + ow) * k, u), y: lerp(Y + 1.4 * k, mY + .1 * k, u), pose: "flat", ang: lerp(10, 226, u), elbow: [X - 1.0 * k, Y + lerp(1.2, 1.5, off / 2.05) * k] }, armR: { x: lerp(X + 200, X + (.28 + ow) * k, u), y: lerp(Y + 1.4 * k, mY + .12 * k, u), pose: "flat", ang: lerp(-10, 134, u), elbow: [X + 1.04 * k, Y + lerp(1.2, 1.5, off / 2.05) * k] }, armsOver: true, head: { yaw: 6 + sw, expr: b ? { from: "hush", to: "secret", u: .35 } : "hush", talk: tk, look: [clamp(.5 - sw / 30, -1, 1), -.1], swing: sw / 45, blink: blinkAt(x.s, 1.7, 3.4) } });
  return mv(x, cl ? [480, 940, 1.62] : b ? [560, 940, 1.1] : [500, 1010, 1.12], cl ? [480, 930, 1.78] : b ? [600, 930, 1.18] : [500, 1000, 1.2], D.back + sc + D.front + dark(480, 1200, 800, .25) + G.all);
}
// 5: Papa asleep, coil on coil
function s5(t, x) {
  const br0 = Math.sin(x.s * 1.57), dY = 14 * br0;
  if (x.framing === "B") { const s = 3.0, X = 540 - 462 * s, Y = 1000 + 70 * s; return mv(x, [560, 960, 1.0], [560, 950, 1.12], S.deep({ t, net: 0 }) + side({ x: X, y: Y + dY * .6, s, t, wake: 0, glow: .3 + .3 * beat(t) }).svg + fish(t, 1180 - 330 * x.fs, 1180 + 20 * Math.sin(t * 3), 1.3) + S.motes(t, 0, 1900, 26) + dark(540, 960, 1100, .5)); }
  const W = 150, c1 = coil([[-200, 1330 + dY], [160, 1220 + dY], [520, 1190 + dY], [880, 1240 + dY], [1280, 1400 + dY]], W, { belly: .8, seed: 3, sc: .19 }).svg, c2 = coil([[-240, 1050 + dY * .8], [140, 950 + dY * .8], [560, 930 + dY * .8], [960, 1010 + dY * .8], [1320, 1180 + dY * .8]], W * .8, { belly: .8, seed: 9, sc: .19 }).svg, c3 = coil([[-200, 780 + dY * .5], [260, 740 + dY * .5], [700, 760 + dY * .5], [1100, 880 + dY * .5], [1300, 1000]], W * .62, { belly: .8, seed: 5, sc: .2 }).svg;
  return mv(x, [540, 900, 1.0], [540, 1130, 1.16], S.deep({ t, floor: 1560 }) + soft(c3, 3) + `<rect x="-600" y="-600" width="2300" height="3200" fill="#04161e" opacity=".24"/>` + c2 + `<rect x="-600" y="-600" width="2300" height="3200" fill="#04161e" opacity=".12"/>` + c1 + side({ x: 70, y: 1560 + dY * .4, s: .96, t, wake: 0, glow: .3 + .3 * beat(t), neck: [[905, 10], [1150, 0], [1400, -60], [1700, -200]] }).svg + soft(`<path d="M 380 -200 L 700 -200 L 900 1250 L 240 1250 Z" fill="${T("#8fc4cf", 1)}" opacity="${R2(.16 + .03 * Math.sin(t * 1.3))}"/>`, 60) + fish(t, 1140 - 190 * x.s, 640, .9) + fish(t + 2, 1240 - 180 * x.s, 700, .7) + S.bubbles(130, 1500, t, { n: 6, h: 700 }), { ease: true });
}
const fish = (t, x, y, s) => { const c = T("#7d98a0", 2), d = T("#33505a", 2), w = 8 * Math.sin(t * 11), p = (u, v) => [x + u * s, y + (v + (u > 20 ? w * (u - 20) / 60 : 0)) * s]; return shp([p(-52, 0), p(-20, -17), p(24, -10), p(48, -2), [...p(78, -20), 1], p(70, 0), [...p(80, 20), 1], p(48, 4), p(22, 12), p(-20, 16)], c, 4, br([p(-40, -8), p(0, -14), p(40, -4)], 7 * s, d, .8)) + el(...p(-34, -3), 4 * s, 4 * s, "#0b1114"); };
// 6: seen from the dune, behind the brothers: he strokes her hair, behind his back his fingers wave
function s6(t, x) {
  const a = go(t, x.cue.stroke6, .3), st = go(t, x.cue.stroke6 + .3, .8), wv = go(t, x.cue.wave6, .25) * (x.s < 2.9 ? 1 : 1), w = Math.sin((t - x.cue.wave6) * 13) * wv, r3 = go(t, x.cue.third6, .55), r4 = go(t, x.cue.fourth6, .5), tk = x.talk("L06", t);
  const G = girl({ x: 372, y: 850, k: 176, dir: .3, back: true, t, head: { yaw: 168 } }), U = uncle({ x: 640, y: 728, k: 200, dir: -.3, back: true, pose: "kneel", t, armL: { x: lerp(520, 452, a), y: lerp(1090, 946 - 9 * Math.abs(Math.sin((t - x.cue.stroke6) * 6)) * st, a), pose: "flat", ang: lerp(20, 78, a), elbow: [520, 1130] }, armR: { x: 640 + 34, y: 728 + 2.32 * 200, pose: "flat", ang: 100 + 24 * w, elbow: [640 + 1.75 * 200, 728 + 1.95 * 200] }, head: { yaw: -112, talk: tk } });
  const fg = (r, X, fl, a0, sd) => (r <= 0 ? "" : inMood("far", () => S.scythe({ hand: [X, 2380 - 600 * r], ang: a0, up: 560, down: 300, s: 1.45, flip: fl, tilt: -14, shine: .2 + .5 * r }).svg)); void tk;
  return mv(x, [540, 960, 1.03], [540, 990, 1.1], S.shore({ view: "B", t, hy: 560, line: [[-600, 1010], [-200, 1020], [300, 1040], [760, 1030], [1200, 1046], [1700, 1060]], dune: 0, posts: "side", fw: 13 }) + S.scythe({ hand: [905, 1100], ang: -91, up: 640, down: 430, s: .95, flip: true, tilt: -10, shine: .3 }).svg + G.all + U.all + dark(540, 1950, 700, .4) + fg(r3, 180, false, -96, 1) + fg(r4, 930, true, -84, 2));
}
// 7: the foam and the secret; behind her he wipes his blade in the same foam
function wiper(t, x, X, Y, k, o = {}) { const u = o.u ?? .5, s = k / 270, sc = S.scythe({ hand: [X + 1.32 * k, Y + 2.7 * k], ang: -92, up: 1.15 * k, down: 1.3 * k, s, flip: true, tilt: 4, shine: clamp(u - .12), t, drip: 1 }), b = sc.m(lerp(90, 560, u), lerp(0, 90, u * u)), K = { x: X, y: Y, k, dir: -.35, pose: "kneel", t }, U = uncle({ ...K, strap: .3, armL: { x: b[0] - .1 * k, y: b[1] - .32 * k, pose: "flat", ang: -8, elbow: [X - 1.35 * k, Y + 1.7 * k], raw: true }, armR: { x: X + 1.32 * k, y: Y + 2.35 * k, pose: "hold", ang: 60, elbow: [X + 1.55 * k, Y + 1.4 * k] }, head: {} }); return { all: uncle({ ...K, armL: null, armR: null, head: { yaw: -24, pitch: 14, look: [-.6, .7], expr: "kind", ...o.head } }).all + sc.svg + U.armR + U.armL + froth(b[0] - .1 * k, b[1] + .06 * k, k * .26, t, { n: 16, seed: 4 }) }; }
function s7(t, x) {
  const b = x.framing === "B", tk = x.talk("L07", t), bl = pulse(t, x.cue.blow7 + (b ? 9 : 0), .4), k = b ? 400 : 320, X = b ? 470 : 420, Y = b ? 700 : 800, hy = Y + 1.62 * k, w = wiper(t, x, b ? 830 : 800, b ? 470 : 560, b ? 200 : 186, { u: b ? lerp(.55, 1, x.fu) : lerp(.05, .5, x.fu) });
  const G = girl({ x: X, y: Y, k, dir: .22, t, armL: { x: X - .3 * k, y: hy + 6 * Math.sin(t * 2), pose: "flat", ang: -58, elbow: [X - .95 * k, Y + 1.5 * k], flip: true }, armR: { x: X + .46 * k, y: hy + 6 * Math.sin(t * 2), pose: "flat", ang: 58, elbow: [X + 1.08 * k, Y + 1.46 * k], flip: false }, armsOver: true, head: { yaw: 14, pitch: 10, expr: "secret", talk: tk, look: [.4 - .3 * (b ? 1 : 0), b ? .1 : .5], roll: -4 + 3 * Math.sin(x.s * 2.2), blink: blinkAt(x.s, 1.2) } });
  const fly = bl > 0 ? froth(X + 130, hy - 130 - 60 * bl, 34, t, { n: 7, seed: 9 }) + froth(X - 40, hy - 170 - 40 * bl, 22, t, { n: 6, seed: 12 }) : "";
  return mv(x, b ? [530, 900, 1.0] : [540, 960, 1.0], b ? [520, 930, 1.1] : [545, 960, 1.06], bg(S.shore({ view: "A", t }), [500, 860, 1.1], { blur: 2 }) + wade(t, 1190, [700, 900], 120, { op: .8 }) + soft(w.all, b ? 2.4 : 0) + G.all + dripWet(X + .06 * k, hy + .1 * k, .6 * k, t) + froth(X + .08 * k, hy + 6 * Math.sin(t * 2) - .02 * k, .42 * k, t, { n: 34, seed: 2, sq: .42 }) + fly);
}
// 8: he stops; only the eyes go from the white foam to her
function s8(t, x) {
  const tk = x.talk("L08", t), e = go(t, x.cue.stop8 + .12, .16), k = 520, X = 560, Y = 760, sc = S.scythe({ hand: [1050, 2000], ang: -92, up: 560, down: 60, s: 1.5, flip: true, tilt: 3, shine: lerp(.5, .56, x.fu), t, drip: 1 });
  const U = uncle({ strap: .3, x: X, y: Y, k, dir: -.25, pose: false, t, armL: { x: 470, y: 1300, pose: "flat", ang: -10, elbow: [60, 1420], raw: true }, armR: null, head: { yaw: -14, pitch: 6 - 4 * e, look: [lerp(-.1, -.85, e), lerp(.9, .1, e)], expr: { from: "kind", to: "asksHim", u: e }, talk: tk } });
  return mv(x, [540, 960, 1.0], [540, 930, 1.09], bg(S.shore({ view: "A", t }), [640, 800, 1.5], { blur: 6 }) + uncle({ x: X, y: Y, k, dir: -.25, pose: false, t, armL: null, armR: null, head: { yaw: -14, pitch: 6 - 4 * e, look: [lerp(-.1, -.85, e), lerp(.9, .1, e)], expr: { from: "kind", to: "asksHim", u: e }, talk: tk } }).all + sc.svg + U.armL + froth(480, 1490, 150, t, { n: 30, seed: 5 }) + froth(700, 1450, 80, t, { n: 14, seed: 8 }));
}
// 9: what a silly question
function s9(t, x) {
  const u = go(t, x.cue.tilt9, .3), tk = x.talk("L09", t), d = go(t, x.cue.drop9, .8), k = 430, X = 500, Y = 760, hy = Y + 1.55 * k, sw = 9 * Math.sin(x.s * 9) * u;
  const G = girl({ x: X, y: Y, k, dir: .2, t, armL: { x: X - .36 * k, y: hy, pose: "flat", ang: lerp(-60, -34, d), elbow: [X - .98 * k, Y + 1.5 * k], flip: true }, armR: { x: X + .46 * k, y: hy, pose: "flat", ang: lerp(60, 34, d), elbow: [X + 1.08 * k, Y + 1.46 * k], flip: false }, armsOver: true, head: { yaw: 16 + sw, roll: 11 * u, expr: "silly", talk: tk, look: [.65, -.15], swing: sw / 16 } });
  return mv(x, [530, 940, 1.0], [525, 920, 1.07], bg(S.shore({ view: "A", t }), [400, 820, 1.45], { blur: 5 }) + G.all + froth(X + 30, hy - 8 + 40 * d, .36 * k * (1 - .75 * d), t, { n: 24, seed: 2, sq: .42 }) + [0, 1, 2, 3].map((i) => { const v = clamp(d * 1.6 - i * .15); return v <= 0 || v >= 1 ? "" : froth(X - 70 + i * 60, hy + 60 + 560 * v * v, 26 + 8 * hash(i), t, { n: 7, seed: 20 + i }); }).join(""));
}
// 10: he warms her hands in his shirt; behind them they stand up one by one
function warmPair(t, x, o = {}) {
  const z = o.z ?? 1, [ox, oy] = o.at ?? [0, 0], P = (a, b) => [ox + a * z, oy + b * z], rub = 7 * Math.sin(t * 9) * (o.rub ?? 1), kg = 252 * z, ku = 280 * z, [gx, gy] = P(330, 800), [ux, uy] = P(690, 640), H = P(520, 1235 + rub);
  const G = girl({ x: gx, y: gy, k: kg, dir: .7, t, armL: { x: H[0] - 66 * z, y: H[1] + 6 * z, pose: "flat", ang: -72, elbow: [gx - .3 * kg, gy + 1.75 * kg] }, armR: { x: H[0] - 60 * z, y: H[1] - 14 * z, pose: "flat", ang: -78, elbow: [gx + .1 * kg, gy + 1.75 * kg] }, head: { yaw: 52, look: [.6, .1], expr: "sweet", pitch: -6, ...o.g } });
  const U = uncle({ x: ux, y: uy, k: ku, dir: -.72, pose: "kneel", t, lean: .12, armL: { x: H[0] + 58 * z, y: H[1] + 26 * z, pose: "flat", ang: 78, elbow: [ux - .4 * ku, uy + 2.45 * ku], raw: true }, armR: { x: H[0] + 76 * z, y: H[1] - 22 * z, pose: "flat", ang: 88, elbow: [ux + .7 * ku, uy + 2.3 * ku] }, head: { yaw: -56, pitch: 10, look: [-.6, .3], expr: "kindTalk", ...o.u } });
  // the end of his shirt, pulled out of the vest, over all four hands
  const Sh = five("shirt"), q = (a, b) => [H[0] + a * z, H[1] + b * z], sh = shp([q(150, 90), q(170, 10), q(90, -44), q(20, -52), q(-44, -30), q(-52, 20), q(-20, 62), q(50, 84)], Sh[3], Math.max(3, 7 * z), br([q(120, 20), q(40, -10), q(-30, 10)], 12 * z, Sh[1], .7) + br([q(130, 60), q(50, 40), q(-20, 40)], 10 * z, Sh[1], .7) + br([q(100, -20), q(30, -30)], 9 * z, Sh[4], .9));
  return G.all + U.all + sh + U.armL;
}
function s10(t, x) {
  const tk = x.talk("L10", t);
  if (x.framing === "A") return mv(x, [540, 960, 1.0], [535, 930, 1.1], bg(S.shore({ view: "A", t }), [470, 860, 1.25], { blur: 3 }) + warmPair(t, x, { u: { talk: tk } }) + wade(t, 1680, [300, 380, 720], 120, { op: .7 }));
  const D = S.duneTop({ t, y: 760, slope: .03, pines: false }), men = [[170, 0, .5], [330, 1, .3], [500, 2, .1], [650, 0, -.1], [800, 1, -.3], [950, 2, -.5]].map(([X, v, d], i) => { const u = go(t, x.cue.rise10[i], .5); return u <= 0 ? "" : reaper(v, X, D.y(X) - 250 + 330 * (1 - u), 82 + 5 * hash(i), t, { dir: d, flip: d > 0, tilt: -10 }); }).join("");
  return mv(x, [540, 980, 1.02], [540, 930, 1.1], D.back + men + D.front + warmPair(t, x, { z: .74, at: [152, 470], legs: true, u: { talk: tk } }));
}
// 11: she thinks about it, then pulls her hands out
function s11(t, x) {
  const dn = go(t, x.cue.think11, .25), up = go(t, x.LINE.L11.at - .15, .25), pl0 = go(t, x.cue.pull11, .3), tk = x.talk("L11", t), sw = 12 * Math.sin((t - x.cue.pull11) * 9) * pl0 * Math.exp(-(t - x.cue.pull11) * 1.1), k = 400, X = 430, Y = 760, q = dn * (1 - up);
  const hx = 690, hy = 1330, G = girl({ x: X, y: Y, k, dir: .4, t, armL: { x: lerp(hx - 60, X - 50, pl0), y: lerp(hy + 10, Y + 1.22 * k, pl0), pose: "flat", ang: lerp(-80, -160, pl0), elbow: [X - .62 * k, Y + 1.72 * k] }, armR: { x: lerp(hx, X + 80, pl0), y: lerp(hy - 24, Y + 1.24 * k, pl0), pose: "flat", ang: lerp(-84, -200, pl0), elbow: [X + .86 * k, Y + 1.7 * k] }, armsOver: true, head: { yaw: 34 + sw, pitch: 16 * q, look: [.5, lerp(-.1, .9, q)], expr: "thinks", talk: tk, swing: sw / 12 } });
  const U = uncle({ x: 1130, y: 560, k: 440, dir: -.75, pose: "kneel", t, armR: null, armL: { x: 800, y: 1370, pose: "flat", ang: 84, elbow: [1010, 1560] }, head: { yaw: -70 } }), U2 = uHand(806, 1300, 76, 440 / 190, "flat", { owner: "uncle.R" });
  return mv(x, [520, 940, 1.0], [505, 915, 1.08], bg(S.shore({ view: "A", t }), [360, 850, 1.45], { blur: 5 }) + U.all + U2 + G.all + U.armL);
}
// 12: over her head, out to sea; his thumb on the edge
function s12(t, x) {
  const n = pulse(t, x.cue.nod12, .5), tk = x.talk("L12", t), lk = go(t, x.cue.nod12 + .4, .35), k = 420, X = 560, Y = 640, th = 60 * go(t, x.cue.thumb12, .9);
  const sc = S.scythe({ hand: [1080, 2000], ang: -97, up: 640, down: 200, s: 1.5, flip: true, tilt: -4, shine: .25 + .5 * go(t, x.cue.thumb12, .9) }), e = sc.m(330 + th, 50 + th * .16);
  const U = uncle({ x: X, y: Y, k, dir: .3, pose: "kneel", t, armL: null, armR: null, head: { yaw: lerp(-16, 38, lk), pitch: 12 * n - 3 * lk, look: [lerp(-.5, .75, lk), lerp(.6, -.12, lk)], expr: { from: "kind", to: "looksOut", u: lk }, talk: tk } }), A = uncle({ x: X, y: Y, k, dir: .3, pose: false, t, armL: { x: e[0] - 8, y: e[1] + 96, pose: "thumb", ang: 176, elbow: [X - 1.25 * k, Y + 2.3 * k] }, armR: null });
  return mv(x, [540, 960, 1.0], [560, 930, 1.08], bg(S.shore({ view: "D", t }), [540, 800, 1.2], { blur: 4 }) + U.all + sc.svg + A.armL + girl({ x: 210, y: 1640, k: 340, back: true, dir: -.3, t, legs: false, head: { yaw: 150 } }).all);
}
// 13: "Look!"
function s13(t, x) {
  const tk = x.talk("L13", t);
  if (x.framing === "A") {
    const a = go(t, x.cue.point13, .22), s = go(t, x.cue.seen13, .35), j = go(t, x.cue.seen13 + .3, .22), k = 350, X = 470, Y = 860, U = uncle({ x: 300, y: 620, k: 380, dir: .5, pose: "kneel", t, armL: null, armR: { x: lerp(850, 880, a), y: lerp(1190, 760, a), pose: "point", ang: lerp(-20, -100, a), elbow: [700, 1160] }, head: { yaw: 50, look: [.8, -.1], expr: "kindTalk", talk: tk } });
    const G = girl({ x: X, y: Y, k, dir: .4, t, head: { yaw: lerp(8, 56, s), look: [lerp(-.3, .9, go(t, x.cue.seen13 - .1, .15)), -.1], expr: { from: "sweet", to: "joy", u: j } } });
    return mv(x, [540, 960, 1.0], [570, 930, 1.08], bg(S.shore({ view: "A", t }), [600, 820, 1.2], { blur: 4 }) + U.all + G.all);
  }
  const u = x.fu, G = girl({ x: 330, y: 1400, k: 330, back: true, dir: .2, t, legs: false, head: { yaw: 172 } }), U = uncle({ x: 860, y: 1250, k: 360, back: true, dir: -.2, pose: false, t, armL: { x: 676, y: 1068, pose: "point", ang: 172, elbow: [560, 1420], flip: true }, armR: null, head: { yaw: -150, talk: tk } });
  return mv(x, [540, 960, 1.0], [540, 920, 1.1], S.shore({ view: "D", t, mist: 1 }) + backOut(t, 560, 912 + 20 * u, .5 + .1 * u, .55 - .3 * u) + G.all + U.all);
}
// the long dark back in the mist, a wave before it
export const backOut = (t, X, Y, s, fog = .3) => { const y = Y + 5 * Math.sin(t * 2), c = T("#dfe9ee", 2); return `<g transform="translate(${R1(X)} ${R1(y)}) scale(1.5 .74) translate(${R1(-X)} ${R1(-y)})">${S.boat({ x: X, y, s, t, rot: .012 * Math.sin(t * 1.7) })}</g>` + S.foam([[X - 600 * s, y + 16 * s], [X - 200 * s, y + 30 * s], [X + 180 * s, y + 32 * s], [X + 600 * s, y + 14 * s]], 26 * s, t, { seed: 6, lace: 1.6 }) + br([[X - 520 * s, y + 70 * s], [X, y + 92 * s], [X + 540 * s, y + 64 * s]], 12 * s, c, .5) + S.mistBand(t, Y + 6, 170 * s + 60, fog, 21, 8); };
// 14: she jumps for joy; then boots left and right of her
function s14(t, x) {
  if (x.framing === "A") {
    const L = x.cue.land14, j = (a) => { const u = clamp((t - a + .42) / .42); return u <= 0 || u >= 1 ? 0 : 4 * u * (1 - u); }, h = Math.max(j(L[0]), j(L[1])), sq = Math.max(pulse(t, L[0], .16), pulse(t, L[1], .16)), k = 205, X = 520, Y = 860 - 150 * h + 26 * sq, a = go(x.s, .0, .2);
    const G = girl({ x: X, y: Y, k, dir: .2, t, fly: h, legs: [[-.22, .22 * h], [.2, .1 * h]], armL: { x: X - 1.02 * k, y: Y - .35 * k - 30 * h, pose: "flat", ang: 160 - 14 * h, elbow: [X - .95 * k, Y + .55 * k], raw: true }, armR: { x: X + 1.02 * k, y: Y - .35 * k - 30 * h, pose: "flat", ang: 200 + 14 * h, elbow: [X + .95 * k, Y + .55 * k], raw: true }, head: { yaw: 10, pitch: -8, expr: "joy", look: [.3, -.3], swing: h } }); void a;
    return mv(x, [540, 960, 1.02], [540, 940, 1.09], S.shore({ view: "D", t, mist: .9, hy: 700 }) + backOut(t, 690, 842, .5, .3) + S.rings(X, 1580, 170, t, { n: 3 }) + G.all + wade(t, 1592 , [X - 40, X + 40], 90, { op: .55 }) + S.spray(X, 1590, 190, clamp((t - L[0]) / .45), 3, 26) + S.spray(X, 1590, 210, clamp((t - L[1]) / .45), 7, 28));
  }
  const s = t - x.f0, dn = go(t, x.f0 + .75, .6), k = 236, X = 540, Y = 1010, up = go(t, x.f0 + .35, .35), walk = (X0, v, d0, kM, op = {}) => { const u = s - d0, z = kM * (1 - .10 * clamp(u)), y = lerp(120, 400, clamp(u / 1.7)), st = Math.sin(u * 7.2), A = [[-.3 + .16 * st, Math.max(0, .34 * Math.cos(u * 7.2))], [.3 - .16 * st, Math.max(0, -.34 * Math.cos(u * 7.2))]]; return u < -.2 ? "" : reaper(v, X0, y - 200 * (1 - clamp(u / .25 + 1)), z, t, { back: true, dir: op.d ?? .2, legs: A, ang: op.a ?? -84, flip: op.f, tilt: -8, m: "far", sk: z / 175 }); };
  const G = girl({ x: X, y: Y, k, dir: .1, t, armL: { x: X - lerp(.74, .55, dn) * k, y: Y + lerp(.6, 1.42, dn) * k, pose: "flat", ang: lerp(165, 6, dn), elbow: [X - .86 * k, Y + 1.12 * k], raw: true }, armR: { x: X + lerp(.74, .55, dn) * k, y: Y + lerp(.6, 1.42, dn) * k, pose: "flat", ang: lerp(195, -6, dn), elbow: [X + .86 * k, Y + 1.12 * k], raw: true }, head: { yaw: lerp(0, -34, up) + 60 * go(t, x.f0 + 1.0, .3), pitch: -14 * up, look: [lerp(0, -.8, up) + 1.5 * go(t, x.f0 + 1.0, .2), -.7 * up], expr: { from: "joy", to: "sinks", u: go(t, x.f0 + .3, .3) } } });
  return mv(x, [540, 1000, 1.0], [540, 1010, 1.07], S.shore({ view: "D", t, hy: 640 }) + backOut(t, 560, 800, .66, .25) + walk(110, 1, -.1, 262, { d: -.2, f: false, a: -92 }) + walk(968, 2, .15, 262, { d: .2, f: true, a: -88 }) + G.all + wade(t, 1846, [500, 580, 110, 960], 130, { op: .6 }));
}
const D = { 1: s1, 2: s2, 3: s3, 4: s4, 5: s5, 6: s6, 7: s7, 8: s8, 9: s9, 10: s10, 11: s11, 12: s12, 13: s13, 14: s14 };
export const draw = (n, t, x) => D[n](t, x);
void INK; void R1; void pl; void line; void clip; void limb; void ss; void thru; void hand; void bro; void WL;
