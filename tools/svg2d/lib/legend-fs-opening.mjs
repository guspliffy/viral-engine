// The Fox Sister, new opening options (Opus 5.6, 29 Dec 2026). opt(name, t, x) draws pictures 1, 2, 4A, 4B of one option; same kit x as the scene libs.
// Why: the first film lost 27 of 100 viewers in 4 s (flat shadow, one brown) and 10 more in the snow at 8-12 s (the danger was gone).
import * as F from "./legend-fs-look.mjs";
import * as S from "./legend-fs-set.mjs";
import * as B from "./folklore/cast/fs-body.mjs";
import * as X from "./folklore/cast/fs-fox.mjs";
import * as H from "./folklore/cast/fs-heads.mjs";
import { bust, beat, breath, gift, nightRoom } from "./legend-fs-scene-a.mjs";
const { cv, brush, fillP, oval, clipTo, mix, lerp, clamp, ss, glow, INK, L, Y, shp, tube, K, cam, grp, hit, shake, rp } = F;
const lampNow = () => F.mood("lamp"), base = (c) => `<rect x="-600" y="-600" width="2300" height="3200" fill="${c}"/>`;
// the paper wall by night: the moon outside, everything behind the people in cold teal, the people themselves in the lamp
export function moonWall(t, o = {}) { const lx = o.lx ?? 640, ly = o.ly ?? 700, c = "#0b2c3a"; let s = base("#1c6672") + glow(lx, ly, 1150, "#46c4cc", .8) + glow(lx, ly, 560, "#bdf6f2", .7); for (let x = -40; x < 1300; x += 128) s += brush([[x, -300], [x + 3, 900], [x, 2300]], [13, 13, 13], c); for (let y = -60; y < 2100; y += 128) s += brush([[-300, y], [540, y + 3], [1400, y]], [9, 9, 9], c); void t; return s + S.dark(lx, ly + 200, 620, 1500, .7, "#041018"); }
const E9 = [[[-190, 300], [120, 470], -.3], [[-190, 1010], [70, 800], .3], [[-190, 1300], [90, 1240], -.32], [[60, -260], [235, 262], -.2], [[560, -300], [600, 205], -.16], [[960, -260], [870, 330], .2], [[1290, 300], [1000, 640], .3], [[1290, 900], [1050, 960], .32], [[1290, 1330], [1050, 1290], .34]];
export function face1(o) {   // the hug from close: his face, and hers that stands open beside it
  const { t, open: u } = o, bt = o.beat ?? 0, sw = 4 * Math.sin(t * 1.1);
  let s = moonWall(t, { lx: 600, ly: 560 }); lampNow(); s += X.closing({ list: E9, t, w: 104, close: o.close ?? .85, tap: .7, tuft: 2.6 });
  const G = { who: "girl", x: 812 + sw * .4, y: 1562, k: 262, t, light: -1, lean: -6, tie: false };
  s += B.fig({ who: "jun", id: "j1", x: 292, y: 1050, k: 246, t, light: 1, breath: 2.4, braid: [[-.8, .5], [-.95, 1.5], [-.95, 2.8]], head: { yaw: 8, roll: -3, expr: "fear", blink: 0, look: [.8, .3], ...o.jun }, arms: { L: { e: [-2.05, 2.5], h: [-1.5, 4.6], hand: false, w: [1, 1.5, 2.1] }, R: { e: [2.05, 2.55], h: [1.65, 4.7], hand: false, w: [1, 1.5, 2.1] } } });
  s += B.fig({ ...G, id: "g1", head: { yaw: -6, roll: -11 + sw * .15, expr: "bliss", open: u, ears: clamp(u * 1.2), earTurn: [30, -8], jaw: o.jaw ?? 0, spit: .16, gold: 1, slit: 1, blink: 0, eyeGlow: 1.2, look: [-.8, .2], ...o.girl }, braid: [[.72, .5], [.98, 1.5], [.95, 2.7]] });
  const hx = 235, hy = 1560, p = bt * 9, sl = B.sleeve([960, 1990], [690, 1960], [415, 1625 + p * .4], 250, { who: "girl", w: [.95, .95, 1], light: -1, open: .2 });
  s += glow(hx, hy, 260 + 70 * bt, "#c01828", .2 + .5 * bt) + B.rhand({ x: hx + 125, y: hy + 36 + p * .3, a: 188, S: 225 + bt * 7, pose: "spread", who: "girl", red: 1, drip: 0 }).svg + sl.svg;
  return s;
}
export function smile2(o) {   // picture 2: "You're my favourite, Jun."   wall "moon" | "lamp"
  const { t, tk = 0, u = 0 } = o; let s = o.wall === "lamp" ? (lampNow(), S.paperWall({ t, lx: 640, ly: 860, r: 1250, off: 30, cell: 128, lattice: .6 }) + S.dark(640, 960, 560, 1300, .9)) : moonWall(t, { lx: 660, ly: 640 }); lampNow();
  s += X.closing({ list: E9.map(([a, b, c]) => [a, [b[0] + (b[0] - 540) * .16, b[1] - 75], c]), t: t + 2, w: 112, close: .85, tap: .8, tuft: 2.6 });
  return s + B.fig({ who: "girl", x: 720, y: 1420, k: 335, t, light: -1, lean: -4, head: { yaw: -16, roll: -9 + 1.5 * Math.sin(t * 2), expr: "sweet", expr2: "teeth", exprU: u, talk: tk, gold: lerp(.6, 1, u), slit: u * .9, look: [-.75, .05] }, braid: [[.9, .5], [1.05, 1.6], [1, 3]] }) + bust({ who: "jun", x: 110, y: 1050, k: 345, t, light: 1, yaw: -40, head: { yaw: -24, expr: { eye: 1.36, brow: [.09, .1], small: .8, mouth: { w: .78, smile: -.4, open: .14 } }, look: [1, .1], blink: 0, roll: 3 }, braid: false });
}
export function cow2(o) {   // the cow licks her hand; what she is stands over it
  const { t, lk = 0, j, down = 0 } = o; F.mood("barn"); let s = S.barn({ t, posts: [], floor: 1420 }) + glow(640, 520, 900, "#6fd0dc", .9) + glow(640, 520, 560, "#6fd0dc", .5);
  s += X.tails({ x: 640, y: 1000, k: 330, t, curl: .5, tap: .8, from: -178, to: -2 }) + H.muzzle({ x: 560 - 60 * down, y: 440 + 130 * down, k: 420 * (1 + .1 * down), jaw: j, turn: -.14, roll: 9 + 5 * down, t, spit: .28, look: [-.6, 1], glow: 1.2 });
  s += B.cow({ x: 95, y: 1200, k: 205, t, tongue: lk, nod: .1 + .04 * lk, swing: 7 * Math.sin(t * 4), eye: 1 });
  s += B.fig({ who: "girl", x: 890, y: 1300, k: 160, t, light: -1, yaw: -20, lean: -4, head: { yaw: -34, roll: -8, expr: "sweet", expr2: "bliss", exprU: o.bliss ?? .3, gold: .9, slit: .6, look: [-.8, .2] }, braid: [[.9, .5], [1.05, 1.6], [1, 3]], arms: { L: { e: [-1.35, 1.5], h: [-1.2, 1.05], a: 186, pose: "open", S: 1.15 }, R: { e: [1.4, 1.6], h: [1.4, 3], a: 85 } } });
  return s + S.stripes(t, .07);
}
export function bed3(o) {   // straight down on the bed: he lies awake, her ear on his heart, the nine closing round both
  const { t, open: u, beat: bt = 0, close = .5 } = o;
  let s = base("#1b5a68") + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => brush([[-300, i * 215 - 100], [540, i * 215 - 92], [1400, i * 215 - 104]], [6, 10, 6], "#0b2c3a", .9)).join("") + glow(300, 400, 900, "#58d0d8", .5) + S.dark(520, 900, 640, 1500, .8, "#041018"); lampNow();
  s += shp(cv([[120, 330], [540, 290], [960, 330], [1010, 1000], [990, 2200], [90, 2200], [70, 1000]], [0, 2]), "#e8d6bc", 9, brush([[960, 400], [985, 1000], [960, 2200]], [80, 130, 120], "#b99c88", .6)) + shp(cv([[230, 400], [540, 360], [850, 400], [880, 640], [540, 690], [200, 640]], [0, 2, 3, 5]), "#c8384c", 8, brush([[230, 600], [540, 640], [850, 600]], [2, 30, 2], "#7c2038", .7));
  s += bust({ who: "jun", x: 500, y: 560, k: 250, t, light: 1, yaw: 0, breath: 2.4, head: { yaw: -4, roll: 4, expr: "fear", blink: 0, look: [-.1, .75], ...o.jun }, braid: [[1.1, .1], [1.75, .9], [1.8, 2]] });
  s += B.fig({ who: "girl", x: 560, y: 1590, k: 250, t, light: -1, lean: 6, head: { yaw: 4, roll: 10, expr: "bliss", open: u, ears: u, jaw: o.jaw ?? .5, spit: .2, blink: 0, look: [.3, -.8], eyeGlow: 1.2 }, braid: [[-.7, .5], [-1.0, 1.5], [-.9, 2.7]], tie: false });
  const hx = 285, hy = 1250, sl = B.sleeve([420, 2080], [90, 1880], [170, 1500], 235, { who: "girl", w: [.95, .95, 1], light: -1, open: .2 }); s += glow(hx, hy, 240 + 70 * bt, "#c01828", .15 + .5 * bt) + B.rhand({ x: 205, y: 1420, a: 290, S: 215 + bt * 7, pose: "spread", who: "girl", red: 1, drip: 0 }).svg + sl.svg;
  s += X.closing({ list: [[[-200, 380], [230, 640], -.3], [[-200, 760], [170, 930], -.3], [[-200, 1700], [120, 1660], .3], [[540, -200], [560, 250], .12], [[1290, 380], [860, 690], .3], [[1290, 760], [890, 960], .3], [[1290, 1180], [920, 1240], .3], [[1290, 1640], [960, 1560], .3], [[1100, 2150], [900, 1800], .2]], t, w: 100, close, tap: .8, tuft: 2.4 });
  return s;
}
export function snow4(o) {   // she looks at us past Father's leg; the brothers are far behind, and her shadow has nine tails
  const { t, u = 0, ears = 0, big = 0 } = o; F.mood("snow"); let s = S.yard({ t, horizon: 760, house: { x: 200, w: 760, h: 400 }, tree: { x: 960, y: 900, k: 110 } }) + S.snow(t, 1);
  s += grp(.62, X.tails({ x: 330, y: 1300, k: 200, t, up: u, curl: .5, tap: .8, from: -176, to: -20, shadow: "#1c2a6c" }));
  const hb = (e) => (P) => { const p = P(e, 2.0); return B.bell(p[0], p[1] + 34, 46, { a: 14 * Math.sin(t * 13 + e), swing: .4 * Math.sin(t * 13 + e) }); }, lg = { L: [[-.7, 4], [-.75, 6.5], [-.7, 9]], R: [[.7, 4], [.75, 6.5], [.7, 9]] }, sk = 2 * Math.sin(t * 22);
  s += B.fig({ who: "bro2", x: 120 + sk, y: 560, k: 80, t, light: 1, yaw: 25, lean: -4, legs: { ...lg, shoeDir: 1 }, arms: { L: { e: [-1.6, 2.5], h: [-1, 4], a: 70 }, R: { e: [1.8, 1.7], h: [2.5, 1.5], a: -10, pose: "hold" } }, over: hb(2.7), head: { yaw: 26, expr: "fear", blink: 0 } }) + B.fig({ who: "bro1", x: 385 - sk, y: 535, k: 86, t: t + 1, light: 1, yaw: 25, lean: -3, legs: { ...lg, shoeDir: 1 }, arms: { L: { e: [-1.6, 2.5], h: [-1, 4.1], a: 70 }, R: { e: [1.9, 1.5], h: [2.6, 1.3], a: -14, pose: "hold" } }, over: hb(2.8), head: { yaw: 30, expr: "dread", expr2: "rage", exprU: .35, talk: .6 * Math.abs(Math.sin(t * 8 + 1)), blink: 0 } });
  s += grp(1, `<g transform="translate(60 0)">${leg()}</g>`) + bust({ who: "girl", x: 490, y: 1190, k: 318, t, light: -1, lean: -7, head: { yaw: -10, roll: -12, expr: "sly", expr2: "teeth", exprU: big, look: [0, 0], gold: 1, slit: .9, ears, earTurn: [-12, -8], blink: 0 }, arms: { L: { e: [-1.3, 2], h: [-1, 3], back: true, hand: false }, R: { e: [1.6, 1.6], h: [1.7, .9], hand: false } }, braid: false, over: (P) => { const w = P(1.7, .9), m = P(-.2, -.7); const k9 = o.lick ?? 0, tg = Math.sin(Math.PI * clamp(k9)); return (k9 > .5 ? "" : brush([[m[0] - 2, m[1] - 4], [m[0] + 4, m[1] + 36], [m[0] + 1, m[1] + 66]], [15, 8, 12], Y.blood)) + (tg > .02 ? tube([[m[0] + 44, m[1] + 8], [m[0] + 44 - 34 * tg, m[1] + 6 + 14 * tg], [m[0] + 44 - 62 * tg, m[1] + 2 + 8 * tg]], [30, 32, 24], "#c8505c", { w: 5, inner: brush([[m[0] + 44, m[1] + 6], [m[0] + 44 - 50 * tg, m[1] + 6]], [1, 5, 1], "#7c2430") }) : "") + B.rhand({ x: w[0], y: w[1], a: -70, S: 200, pose: "spread", who: "girl" }).svg; } });
  return s + S.snow(t, 2);
}
const leg = () => tube([[950, -200], [960, 700], [952, 1400], [940, 2200]], [560, 600, 580, 540], Y.wh, { w: 7, inner: brush([[1130, -200], [1140, 900], [1120, 2200]], [210, 220, 200], Y.whS, .8) }) + shp(cv([[640, -220], [1420, -220], [1420, 560], [1220, 592], [940, 580], [660, 540]], [0, 1, 2, 5]), Y.vest, 7, fillP(cv([[1020, -220], [1080, 600], [1420, 600], [1420, -220]]), Y.vestS, .7) + brush([[760, -200], [780, 200], [750, 540]], [2, 16, 2], Y.vestL));
const lampRoom = (t, a, b, r0, r1, d) => { lampNow(); return nightRoom(t) + (b ? S.dark(a, b, r0, r1, d) : ""); };
const flap = (t, q) => q.reduce((m, c) => Math.max(m, Math.sin(Math.PI * clamp((t - c + .15) / .42))), 0);
// one option as a film: pictures 1 to 4. Returns null where the finished film stays as it is
export function opening(op, n, t, x) {
  const { s, fs, fu, framing: f, talk, cue } = x, moon = op !== 2, bt = beat(t, cue.heart1);
  if (n === 1) {
    const u = 1 - F.back(t, 1.04, .3), jw = K([[0, .5], [.45, .55], [.62, 1], [.86, .9], [1.0, .25], [1.1, 0]], s), sk = shake(t, 5 * hit(t, 1.12, .25)), z = lerp(1.0, 1.07, x.u), jl = K([[0, .8], [1.3, .8], [1.5, .1]], s), v = ss(clamp((s - 1.35) / .3));
    const jun = { expr: "fear", expr2: "dread", exprU: v, look: [jl, K([[0, .3], [1.3, .3], [1.5, 0]], s)], roll: -3 + .8 * Math.sin(t * 31) * (1 - v) };
    if (op === 1) return cam(540 + sk[0], 960 + sk[1], z, face1({ t, open: Math.max(0, u), jaw: jw, beat: bt, close: lerp(.8, .92, x.u), jun, girl: u > .02 ? {} : { expr: "bliss", expr2: "sly", exprU: ss(clamp((s - 1.78) / .16)), look: [-.55, -.5], slit: .9 } }));
    if (op === 3) return cam(540 + sk[0], 960 + sk[1], z, bed3({ t, open: Math.max(0, u), jaw: jw, beat: bt, close: lerp(.45, .95, ss(x.u)), jun: { ...jun, look: [jl * .1, K([[0, .8], [1.3, .8], [1.5, 0]], s)] } }));
    const dn = K([[0, 0], [1.2, .45], [1.95, .6], [2.15, 1.5], [2.3, 1.9]], s), j2 = K([[0, .75], [.6, 1], [1.95, 1], [2.17, 1], [2.27, .1]], s), sh = shake(t, 7 * hit(t, 2.2, .1)); return cam(540 + sh[0], 960 + sh[1], z, cow2({ t, lk: flap(t, [.12, .66, 1.2, 1.74]), j: j2, down: dn, bliss: ss(x.u) }));
  }
  if (n === 2) return cam(600, 960, lerp(1, 1.07, x.u), smile2({ t, tk: talk("L02", t), u: ss(clamp((s - .85) / .45)), wall: moon ? "moon" : "lamp" }));
  if (n === 3) { if (!moon) return null; const wl = (o) => { const q = moonWall(t, o); lampNow(); return q; };
    if (f === "C") { const u = clamp((t - cue.gulp3) / .45), gl = Math.sin(Math.PI * u) * (u > 0 && u < 1 ? 1 : 0); return cam(540, 940, lerp(1.0, 1.05, fu), wl({ lx: 700, ly: 620 }) + bust({ who: "jun", x: 520, y: 880, k: 385, t, light: 1, yaw: 12, head: { yaw: 14, expr: "dread", look: [.85, .6 - .5 * rp(fs, .5, .9)], blink: undefined, tears: 0 }, over: (P) => { const p = P(.06, -.42 - .16 * gl); return oval(p[0], p[1], 30, 22, Y.junS, .75) + oval(p[0] - 6, p[1] - 6, 16, 11, Y.junL, .8); } })); }
    return cam(530, 1040, f === "B" ? lerp(1.12, 1.18, fu) : lerp(1, 1.04, fu), wl({ lx: 420, ly: 900 }) + gift({ t, lay: cue.lay3, close: cue.close3, thing: (px, py, Z) => B.bell(px, py - 30, Z * .34, { a: -14 + 8 * hit(t, cue.lay3, .2) * Math.sin(t * 40), swing: .4 * hit(t, cue.lay3, .25) * Math.sin(t * 34) }) })); }
  if (n === 4) { const e = f === "B" ? F.back(t, 11.3, .22) * (1 - ss(clamp((t - 12.02) / .16))) : 0, b = f === "B" ? ss(clamp((t - 10.9) / .4)) * (1 - ss(clamp((t - 12.05) / .2))) : 0, up = f === "B" ? lerp(.45, 1, ss(clamp((fs - .1) / .9))) : .45 * ss(clamp((fs - .5) / 1.3)); return f === "B" ? cam(470, 900, lerp(1.24, 1.32, fu), snow4({ t, u: up, ears: e, big: b, lick: (t - 11.98) / .36 })) : cam(540, 960, lerp(1.0, 1.07, fu), snow4({ t, u: up })); }
  return null;
}
void clipTo; void mix; void L; void breath; void INK; void lampRoom;
