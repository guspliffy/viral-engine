// The Fox Sister, pictures 1-4, second version (Opus 5.6, 29 Dec 2026; "Her other face", Jonny's pick). draw(n, t, x) with the same kit x as the scene libs.
// Why: the first film lost 27 of 100 viewers in 4 s (flat shadow, one brown) and 10 more in the snow at 8-12 s (the danger was gone).
import * as F from "./legend-fs-look.mjs";
import * as S from "./legend-fs-set.mjs";
import * as B from "./folklore/cast/fs-body.mjs";
import * as X from "./folklore/cast/fs-fox.mjs";
import { bust, beat, gift } from "./legend-fs-scene-a.mjs";
const { cv, brush, fillP, oval, lerp, clamp, ss, glow, Y, shp, tube, K, cam, grp, hit, shake, rp } = F;
const base = (c) => `<rect x="-600" y="-600" width="2300" height="3200" fill="${c}"/>`;
// the paper wall by night: the moon outside, everything behind the people in cold teal, the people themselves in the lamp
export function moonWall(t, o = {}) { const lx = o.lx ?? 640, ly = o.ly ?? 700, c = "#0b2c3a"; let s = base("#1c6672") + glow(lx, ly, 1150, "#46c4cc", .8) + glow(lx, ly, 560, "#bdf6f2", .7); for (let x = -40; x < 1300; x += 128) s += brush([[x, -300], [x + 3, 900], [x, 2300]], [13, 13, 13], c); for (let y = -60; y < 2100; y += 128) s += brush([[-300, y], [540, y + 3], [1400, y]], [9, 9, 9], c); void t; return s + S.dark(lx, ly + 200, 620, 1500, .7, "#041018"); }
const E9 = [[[-190, 300], [120, 470], -.3], [[-190, 1010], [70, 800], .3], [[-190, 1300], [90, 1240], -.32], [[60, -260], [235, 262], -.2], [[560, -300], [600, 205], -.16], [[960, -260], [870, 330], .2], [[1290, 300], [1000, 640], .3], [[1290, 900], [1050, 960], .32], [[1290, 1330], [1050, 1290], .34]];
export function face1(o) {   // the hug from close: his face, and hers that stands open beside it
  const { t, open: u } = o, bt = o.beat ?? 0, sw = 4 * Math.sin(t * 1.1);
  let s = moonWall(t, { lx: 600, ly: 560 }); s += X.closing({ list: E9, t, w: 104, close: o.close ?? .85, tap: .7, tuft: 2.6 });
  const G = { who: "girl", x: 812 + sw * .4, y: 1562, k: 262, t, light: -1, lean: -6, tie: false };
  s += B.fig({ who: "jun", id: "j1", x: 292, y: 1050, k: 246, t, light: 1, breath: 2.4, braid: [[-.8, .5], [-.95, 1.5], [-.95, 2.8]], head: { yaw: 8, roll: -3, expr: "fear", blink: 0, look: [.8, .3], ...o.jun }, arms: { L: { e: [-2.05, 2.5], h: [-1.5, 4.6], hand: false, w: [1, 1.5, 2.1] }, R: { e: [2.05, 2.55], h: [1.65, 4.7], hand: false, w: [1, 1.5, 2.1] } } });
  s += B.fig({ ...G, id: "g1", head: { yaw: -6, roll: -11 + sw * .15, expr: "bliss", open: u, ears: clamp(u * 1.2), earTurn: [30, -8], jaw: o.jaw ?? 0, spit: .16, gold: 1, slit: 1, blink: 0, eyeGlow: 1.2, look: [-.8, .2], ...o.girl }, braid: [[.72, .5], [.98, 1.5], [.95, 2.7]] });
  const hx = 235, hy = 1560, p = bt * 9, sl = B.sleeve([960, 1990], [690, 1960], [415, 1625 + p * .4], 250, { who: "girl", w: [.95, .95, 1], light: -1, open: .2 });
  s += glow(hx, hy, 260 + 70 * bt, "#c01828", .2 + .5 * bt) + B.rhand({ x: hx + 125, y: hy + 36 + p * .3, a: 188, S: 225 + bt * 7, pose: "spread", who: "girl", red: 1, drip: 0 }).svg + sl.svg;
  return s;
}
export function smile2(o) {   // picture 2: "You're my favourite, Jun."
  const { t, tk = 0, u = 0 } = o; let s = moonWall(t, { lx: 660, ly: 640 });
  s += X.closing({ list: E9.map(([a, b, c]) => [a, [b[0] + (b[0] - 540) * .16, b[1] - 75], c]), t: t + 2, w: 112, close: .85, tap: .8, tuft: 2.6 });
  return s + B.fig({ who: "girl", x: 720, y: 1420, k: 335, t, light: -1, lean: -4, head: { yaw: -16, roll: -9 + 1.5 * Math.sin(t * 2), expr: "sweet", expr2: "teeth", exprU: u, talk: tk, gold: lerp(.6, 1, u), slit: u * .9, look: [-.75, .05] }, braid: [[.9, .5], [1.05, 1.6], [1, 3]] }) + bust({ who: "jun", x: 110, y: 1050, k: 345, t, light: 1, yaw: -40, head: { yaw: -24, expr: { eye: 1.36, brow: [.09, .1], small: .8, mouth: { w: .78, smile: -.4, open: .14 } }, look: [1, .1], blink: 0, roll: 3 }, braid: false });
}
export function snow4(o) {   // she looks at us past Father's leg; the brothers are far behind, and her shadow has nine tails
  const { t, u = 0, ears = 0, big = 0 } = o; let s = S.yard({ t, horizon: 760, house: { x: 200, w: 760, h: 400 }, tree: { x: 960, y: 900, k: 110 } }) + S.snow(t, 1);
  s += grp(.62, X.tails({ x: 330, y: 1300, k: 200, t, up: u, curl: .5, tap: .8, from: -176, to: -20, shadow: "#1c2a6c" }));
  const hb = (e) => (P) => { const p = P(e, 2.0); return B.bell(p[0], p[1] + 34, 46, { a: 14 * Math.sin(t * 13 + e), swing: .4 * Math.sin(t * 13 + e) }); }, lg = { L: [[-.7, 4], [-.75, 6.5], [-.7, 9]], R: [[.7, 4], [.75, 6.5], [.7, 9]] }, sk = 2 * Math.sin(t * 22);
  s += B.fig({ who: "bro2", x: 120 + sk, y: 560, k: 80, t, light: 1, yaw: 25, lean: -4, legs: { ...lg, shoeDir: 1 }, arms: { L: { e: [-1.6, 2.5], h: [-1, 4], a: 70 }, R: { e: [1.8, 1.7], h: [2.5, 1.5], a: -10, pose: "hold" } }, over: hb(2.7), head: { yaw: 26, expr: "fear", blink: 0 } }) + B.fig({ who: "bro1", x: 385 - sk, y: 535, k: 86, t: t + 1, light: 1, yaw: 25, lean: -3, legs: { ...lg, shoeDir: 1 }, arms: { L: { e: [-1.6, 2.5], h: [-1, 4.1], a: 70 }, R: { e: [1.9, 1.5], h: [2.6, 1.3], a: -14, pose: "hold" } }, over: hb(2.8), head: { yaw: 30, expr: "dread", expr2: "rage", exprU: .35, talk: .6 * Math.abs(Math.sin(t * 8 + 1)), blink: 0 } });
  s += grp(1, `<g transform="translate(60 0)">${leg()}</g>`) + bust({ who: "girl", x: 490, y: 1190, k: 318, t, light: -1, lean: -7, head: { yaw: -10, roll: -12, expr: "sly", expr2: "teeth", exprU: big, look: [0, 0], gold: 1, slit: .9, ears, earTurn: [-12, -8], blink: 0 }, arms: { L: { e: [-1.3, 2], h: [-1, 3], back: true, hand: false }, R: { e: [1.6, 1.6], h: [1.7, .9], hand: false } }, braid: false, over: (P) => { const w = P(1.7, .9), m = P(-.2, -.7); const k9 = o.lick ?? 0, tg = Math.sin(Math.PI * clamp(k9)); return (k9 > .5 ? "" : brush([[m[0] - 2, m[1] - 4], [m[0] + 4, m[1] + 36], [m[0] + 1, m[1] + 66]], [15, 8, 12], Y.blood)) + (tg > .02 ? tube([[m[0] + 44, m[1] + 8], [m[0] + 44 - 34 * tg, m[1] + 6 + 14 * tg], [m[0] + 44 - 62 * tg, m[1] + 2 + 8 * tg]], [30, 32, 24], "#c8505c", { w: 5, inner: brush([[m[0] + 44, m[1] + 6], [m[0] + 44 - 50 * tg, m[1] + 6]], [1, 5, 1], "#7c2430") }) : "") + B.rhand({ x: w[0], y: w[1], a: -70, S: 200, pose: "spread", who: "girl" }).svg; } });
  return s + S.snow(t, 2);
}
const leg = () => tube([[950, -200], [960, 700], [952, 1400], [940, 2200]], [560, 600, 580, 540], Y.wh, { w: 7, inner: brush([[1130, -200], [1140, 900], [1120, 2200]], [210, 220, 200], Y.whS, .8) }) + shp(cv([[640, -220], [1420, -220], [1420, 560], [1220, 592], [940, 580], [660, 540]], [0, 1, 2, 5]), Y.vest, 7, fillP(cv([[1020, -220], [1080, 600], [1420, 600], [1420, -220]]), Y.vestS, .7) + brush([[760, -200], [780, 200], [750, 540]], [2, 16, 2], Y.vestL));
export const HAS = [1, 2, 3, 4];
export function draw(n, t, x) {
  const { s, fs, fu, framing: f, talk, cue } = x;
  if (n === 1) { const bt = beat(t, cue.heart1), sh = cue.shut1, u = Math.max(0, 1 - F.back(t, sh, .3)), jw = K([[0, .5], [.45, .55], [.62, 1], [.86, .9], [sh - .04, .25], [sh + .06, 0]], s), sk = shake(t, 5 * hit(t, sh + .08, .25)), v = ss(clamp((s - sh - .31) / .3)), jl = K([[0, .8], [sh + .26, .8], [sh + .46, .1]], s);
    return cam(540 + sk[0], 960 + sk[1], lerp(1.0, 1.07, x.u), face1({ t, open: u, jaw: jw, beat: bt, close: lerp(.8, .92, x.u), jun: { expr: "fear", expr2: "dread", exprU: v, look: [jl, K([[0, .3], [sh + .26, .3], [sh + .46, 0]], s)], roll: -3 + .8 * Math.sin(t * 31) * (1 - v) }, girl: u > .02 ? {} : { expr: "bliss", expr2: "sly", exprU: ss(clamp((s - cue.peek1) / .16)), look: [-.55, -.5], slit: .9 } })); }
  if (n === 2) return cam(600, 960, lerp(1, 1.07, x.u), smile2({ t, tk: talk("L02", t), u: ss(clamp((s - .85) / .45)) }));
  if (n === 3) { if (f === "C") { const u = clamp((t - cue.gulp3) / .45), gl = Math.sin(Math.PI * u) * (u > 0 && u < 1 ? 1 : 0); return cam(540, 940, lerp(1.0, 1.05, fu), moonWall(t, { lx: 700, ly: 620 }) + bust({ who: "jun", x: 520, y: 880, k: 385, t, light: 1, yaw: 12, head: { yaw: 14, expr: "dread", look: [.85, .6 - .5 * rp(fs, .5, .9)], blink: undefined, tears: 0 }, over: (P) => { const p = P(.06, -.42 - .16 * gl); return oval(p[0], p[1], 30, 22, Y.junS, .75) + oval(p[0] - 6, p[1] - 6, 16, 11, Y.junL, .8); } })); }
    return cam(530, 1040, f === "B" ? lerp(1.12, 1.18, fu) : lerp(1, 1.04, fu), moonWall(t, { lx: 420, ly: 900 }) + gift({ t, lay: cue.lay3, close: cue.close3, thing: (px, py, Z) => B.bell(px, py - 30, Z * .34, { a: -14 + 8 * hit(t, cue.lay3, .2) * Math.sin(t * 40), swing: .4 * hit(t, cue.lay3, .25) * Math.sin(t * 34) }) })); }
  if (n === 4) { if (f !== "B") return cam(540, 960, lerp(1.0, 1.07, fu), snow4({ t, u: .45 * ss(clamp((fs - .5) / 1.3)) })); const e = F.back(t, cue.ears4, .22) * (1 - ss(clamp((t - cue.lick4 - .04) / .16))), b = ss(clamp((t - cue.ears4 + .4) / .4)) * (1 - ss(clamp((t - cue.lick4 - .07) / .2))); return cam(470, 900, lerp(1.24, 1.32, fu), snow4({ t, u: lerp(.45, 1, ss(clamp((fs - .1) / .9))), ears: e, big: b, lick: (t - cue.lick4) / .36 })); }
}
