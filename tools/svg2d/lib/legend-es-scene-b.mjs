// The Year Walk, pictures 11 to 18: the run, the baker, the bell ringer, the mouths. Opus 5.6, 31 Dec 2026.
import { INK, R1, R2, mix, lerp, clamp, hash, ss, T, D, P2, sp, pl, fill, line, clip, br, shp, soft, glow } from "./legend-es-ink.mjs";
import { world, crowd, bg, dark, tint, breath, puff, shake, pat, strokes, cutting, shadowOn, FREE, BX, mv, veil, pulse, go, thru, P, S } from "./legend-es-stage.mjs"; import { patHand, chest, mitGrip, wide, grip } from "./legend-es-scene-a.mjs";
export const HAS = [11, 12, 13, 14, 15, 16, 17, 18];
const nearRows = (r, i) => ({ yaw: 26 * (hash(i * 3) - .5) });
// from 11 on: the front row faces us, the empty mitten lies before Grandma
export const mitten = (x = 752, y = 1392, ang = 24) => shadowOn(x - 14, y + 62, 60, 26, .5) + P.mittenEmpty(x, y, ang, 1.1, { sq: .3 });
export const NAMES2 = [{ s: "KARL", x: 6, y: .3, size: 78, sy: .0044, old: 1 }, { s: "INGA", x: 1168, y: .3, size: 78, sy: .0044, old: 1 }];
export const late = (o = {}) => ({ head: nearRows, earth: 1, names: NAMES2, baker: { head: { yaw: 14, pitch: 6, expr: "blankD" } }, inga: { head: { yaw: -18, expr: "friendlyD" } }, ...o, over: (m) => (o.noMit ? "" : mitten()) + (o.over ? o.over(m) : ""), gran: o.gran === null ? null : { neck: 1, armL: null, ...o.gran, head: { yaw: -26, roll: -8, pitch: 4, look: [-.7, .2], expr: "lovingTeeth", crack: { cheek: 1 }, ...o.gran?.head } } });
// ---------- 11: out of the mitten; the benches slide together; the place stands right behind her
function s11(t, x) {
  const c = x.cue, f = x.framing;
  if (f === "A") { const u = go(t, c.rip11, .3), pre = clamp((t - x.t0) / .32), W = [418, 1316], ex = lerp(222 - 16 * pre, -330, u * u); return mv(x, [400, 1110, 1.55], [370, 1090, 1.62], world(t, x, { head: nearRows, earth: .9, inga: { back: true, head: { yaw: 178 } }, gran: { armL: { x: 2000, y: 1400, none: 1 }, neck: 1, head: { yaw: -26, roll: -8 - 4 * u, pitch: 5, look: [-.8, .1], expr: "lovingTeeth", crack: { cheek: 1 } } }, elin: { dir: lerp(.5, -.5, u), x: ex, y: 800 - 20 * u, lean: -.2 - .15 * u, bare: true, armOver: 1, noBreath: u > .5, armL: { x: lerp(W[0] - 40 - 12 * pre, ex - 20, u), y: lerp(W[1] - 60 - 14 * pre, 1180, u), ang: -36, elbow: u > .4 ? [ex - 190, 1150] : undefined, bend: -1, long: 1, mitten: false }, head: { yaw: lerp(20, -30, u), pitch: 4, expr: u > .3 ? "runs" : "pulls", look: [lerp(.4, -.8, u), 0] } }, top: () => mitGrip([W[0] + 26 * pulse(t, c.rip11 + .05, .4), W[1]], t) })); }
  if (f === "B") { const q = clamp((t - x.f0) / x.fd), st = t * 11.6, k = lerp(250, 158, q ** .8), y = lerp(880, 800, q), sh = (r) => go(t, c.shut11[r], .2), last = go(t, x.f1 - .5, .25), up = (g) => Math.max(0, Math.sin(st + (g > 0 ? Math.PI : 0))) * .5 * (1 - last); const j = shake(t, 7 * Math.max(...c.shut11.map((a) => pulse(t, a + .16, .14))));
    const E = P.elin({ x: 540 + 14 * Math.sin(st / 2) * (1 - last), y: y + 20 * Math.abs(Math.sin(st)) * (1 - last), k, t, dir: .12 * Math.sin(st), back: 1, bare: true, fly: 1 - last, legs: [[-.24, up(-1)], [.24, up(1)]], armL: { x: 540 - (.86 + .06 * Math.sin(st)) * k, y: y + lerp(2.3 + .34 * Math.sin(st), 2.45, last) * k, elbow: [540 - .9 * k, y + lerp(1.66 + .1 * Math.sin(st), 1.72, last) * k] }, armR: { x: 540 + (.86 - .06 * Math.sin(st)) * k, y: y + lerp(2.3 - .34 * Math.sin(st), 2.45, last) * k, elbow: [540 + .9 * k, y + lerp(1.66 - .1 * Math.sin(st), 1.72, last) * k] }, head: { yaw: 170 } });
    return mv(x, [540 + j[0], 900 + j[1], 1.12], [540 + j[0], 880 + j[1], 1.3], S.aisle({ t, shut: (r) => sh(r), head: (r, i, X, g) => ({ yaw: -g * 24, look: [0, 0] }) }) + dark(540, 900, 1100, .3) + soft(`<ellipse cx="540" cy="${R1(y + 4.95 * k)}" rx="${R1(.7 * k)}" ry="${R1(.12 * k)}" fill="#030405" opacity=".7"/>`, 10) + E.all); }
  const u = go(t, c.turn11, .45), up = pat(t, ...c.pat11), E = P.elin({ x: 120, y: 1120, k: 330, t, back: 1, dir: 0, legs: false, bare: true, armL: null, armR: null, head: { yaw: lerp(60, 212, u), expr: "sees" } });
  return mv(x, [600, 960, 1.14], [600, 985, 1.24], world(t, x, late({ gran: { armL: patHand(660, 1385, up), floor: 1385, head: { look: [-.8, .5], pitch: 6 } } })) + dark(120, 1300, 260, .0) + E.all);
}
// ---------- 12, 13: the baker
const bk = (o) => ({ dir: .3, x: 100, y: 815, ...o });
function s12(t, x) {
  const tk = x.talk("L11", t), u = go(x.s, 0, .6), B = x.framing === "B";
  const w = world(t, x, late({ gran: { head: { look: [-.9, .3], yaw: -30 } }, elin: { x: 486 - 34 * u, y: 832 + 30 * u, dir: -.6, lean: 0, bare: true, armL: { x: 439 - 34 * u, y: 1134 + 30 * u, ang: 215, elbow: [389 - 34 * u, 1269 + 30 * u] }, armR: null, head: { yaw: -30, pitch: 8 * u, roll: -7 * u, look: [-.7, B ? .1 : .5], expr: "asksSoft", talk: tk } }, baker: bk({ head: { yaw: 12, pitch: 16, look: [.1, .8], expr: "ashamedD" } }) }));
  return B ? mv(x, [200, 1010, 1.55], [180, 1015, 1.66], w) : mv(x, [330, 965, 1.4], [310, 975, 1.46], w);
}
function flour(x, y, t, n = 16) { let s = ""; for (let i = 0; i < n; i++) { const u = (t * .8 + hash(i * 3)) % 1; s += `<ellipse cx="${R1(x + (hash(i * 7) - .5) * 130)}" cy="${R1(y + 110 * u * u)}" rx="${R1(1.6 + 2.4 * hash(i))}" ry="${R1(1.4 + 2 * hash(i * 5))}" fill="#f4f6f2" opacity="${R2(.9 * (1 - u))}"/>`; } return s; }
const rub = (t) => { const a = Math.sin(t * 5.4); return { armL: { x: 40 + 10 * a, y: 1212 - 6 * a, ang: -62, elbow: [-120, 1190], ice: { spread: .5 } }, armR: { x: 176 + 10 * a, y: 1222 + 8 * a, ang: 66, elbow: [330, 1200], ice: { spread: .5 } } }; };
function s13(t, x) {
  const tk = x.talk("L12", t), w = world(t, x, late({ gran: { head: { look: [-.9, .4], yaw: -30 } }, names: [...NAMES2, { s: "ANNA", x: 0, y: .34, size: 74, sy: .004, old: 1, heal: .62 }], baker: bk({ ...rub(t), head: { yaw: 8, pitch: 17, roll: -4, look: [.05, .95], expr: "ashamedD", talk: tk } }), top: () => flour(108, 1300, t) }));
  return mv(x, [118, 985, 1.62], [118, 1000, 1.78], w);
}
// ---------- 14: Grandma pats his hand
function s14(t, x) {
  const c = x.cue, tk = x.talk("L13", t);
  if (x.framing === "B") return mv(x, [812, 745, 1.8], [826, 735, 1.98], world(t, x, late({ gran: { head: { talk: tk, expr: "tells", roll: -10, look: [-.7, .1] } } })));
  const up = pat(t, ...c.pat14), u = go(t, x.t0, .35), st = go(t, x.t0 + 1.0, .5), hx = lerp(330, 262, u);
  return mv(x, [420, 960, 1.22], [440, 955, 1.3], world(t, x, late({ elinFirst: 1, gran: { armL: { x: hx, y: 1196 - 46 * up, ang: 72 - 10 * up, elbow: [500, 1190], ice: { spread: .7 } }, head: { yaw: -32, pitch: 10, look: [-.9, .4], talk: tk, expr: "tells" } }, elin: { x: 372 + 34 * st, y: 742 - 10 * st, k: 206, dir: -.2, bare: true, armL: { x: 330 + 34 * st, y: 1010, ang: 215, elbow: [286 + 34 * st, 1130] }, armR: null, head: { yaw: -26 + 30 * st, pitch: 6, look: [-.5 + .9 * st, .6], expr: "sees" } }, baker: bk({ armL: { x: 40, y: 1212, ang: -62, elbow: [-120, 1190], ice: { spread: .5 } }, armR: { x: 176, y: 1222, ang: 66, elbow: [330, 1200], ice: { spread: .5 } }, head: { yaw: 8, pitch: 17, look: [.05, .95], expr: "ashamedD" } }) })));
}
// ---------- 15: old Nils, the bell ringer
function s15(t, x) {
  const c = x.cue, tk = x.talk("L14", t);
  if (x.framing === "A") { const see = go(t, c.see15, .22), yw = thru(t, [x.t0, 24], [x.t0 + .16, 30], [x.t0 + .32, -24]), pt = go(t, c.see15 + .04, .42), w = world(t, x, late({ gran: { head: { yaw: -30, look: [-.8, .1] } }, elin: { x: 470, y: 830, dir: -.35, bare: true, armL: { x: lerp(423, 292, pt) - 60 * Math.sin(Math.PI * pt), y: lerp(1132, 730, pt), ang: lerp(215, 132, pt), elbow: [lerp(373, 246, pt), lerp(1267, 1000, pt)], pose: pt > .3 ? "point" : undefined }, armR: null, head: { yaw: yw, pitch: -10 * see, look: [-.8 * see, -.7 * see], expr: see > .5 ? "gotYou" : "looksFor", talk: tk } } })); return mv(x, [420, 900, 1.6], [410, 890, 1.72], w); }
  const e = go(t, x.f0, .4), H = P.sleeveArm([1230, 2120], { x: lerp(900, 800, e), y: lerp(1560, 1430, e), ang: 154, pose: "point", elbow: [1010, 1800], mitten: false }, { k: 420, S: ["#544f4c", "#6f6962", "#7d766e", "#8b8379", "#b0a89c"].map((q) => T(q, 0)), skin: ["#8f5c50", "#c78a78", "#dfae97", "#f6d2b8", "#ffe8d6"].map((q) => T(q, 0)), w: 8, lit: -1, owner: "elin.R", l1: 380, l2: 380, snow: .5, seed: 51 });
  return bg(S.nave({ t, rows: [], noCandles: 0 }), [540, 560, 1.35]) + tint("#050b0d", .35) + dark(560, 760, 760, .5) + mv(x, [540, 960, 1.0], [540, 930, 1.1], S.rope(500, -200, 1150, 30, t, { sw: .35 }) + H.svg) + S.motes(t, 18, 8, .4);
}
// ---------- 16: nobody dies twice: I
function s16(t, x) {
  // the pointing arm sinks: the forearm turns round the elbow, over the outside, the hand goes with it
  const c = x.cue, tk = x.talk("L15", t), sk = go(t, c.I16 + .25, .6), lau = 5 * Math.abs(Math.sin(t * 9)) * go(t, x.t0 + .1, .2) * (1 - go(t, x.t0 + 1.0, .4));
  const EL = [lerp(250, 300, sk), lerp(1010, 1225, sk)], fa = lerp(190, -4, sk) * Math.PI / 180, L = 254 - 70 * Math.sin(Math.PI * sk);
  const w = world(t, x, late({ gran: { y: 640 - lau, armL: { x: 700, y: 1395, ang: 20 }, head: { yaw: -30, roll: -10, talk: tk, expr: "proudG", look: [-.85, .15] } }, elin: { x: 440, y: 830 + 20 * sk, dir: .1, bare: true, armL: { x: EL[0] - L * Math.sin(fa), y: EL[1] + L * Math.cos(fa), ang: lerp(134, 6, sk), elbow: EL, pose: sk > .6 ? "rest" : "point" }, armR: null, head: { yaw: lerp(20, 8, sk), pitch: lerp(-4, 16, sk), look: [lerp(.7, .1, sk), lerp(-.3, .9, sk)], expr: sk > .3 ? "sinks" : "gotYou" } } }));
  return x.framing === "A" ? mv(x, [770, 830, 1.5], [785, 815, 1.62], w) : mv(x, [500, 1130, 1.62], [500, 1165, 1.8], w);
}
// ---------- 17, 18: the wreath of faces
const RING = [ // who, x, y, k, turn of the whole person, yaw, delay
  ["teacher", 120, 330, 250, 196, 20, .35], ["oskar", 410, 250, 262, 183, 6, .2], ["mother", 700, 255, 262, 176, -8, .3], ["farmer", 985, 340, 250, 163, -20, .1],
  ["inga", 118, 760, 280, 24, 34, .25, 5], ["smith", 962, 760, 290, -24, -34, .3, 5], ["farmer", 300, 560, 225, 10, 24, .45, 6.5], ["teacher", 785, 560, 225, -10, -24, .4, 6.5],
  ["mother", 128, 1180, 330, 14, 42, .1], ["baker", 955, 1180, 330, -14, -42, .15], ["smith", 170, 1590, 400, 10, 40, 0], ["oskar", 925, 1600, 400, -10, -40, .05]];
function wreath(t, x, o) {
  const inn = o.inn, mo = o.mouth ?? 0, W = (q, i) => { const [who, X, Y, k, rot, yaw, dl, low = 2.6] = q, u = clamp((inn - dl * .5) / .6), v = ss(u), f = lerp(1.62, 1, v), px = 540 + (X - 540) * f, py = 960 + (Y - 960) * f, w = 8 * Math.sin(t * .9 + i); const h = P.dead({ who, x: 0, y: 0, k, t, low, noArms: 1, lit: X < 540 ? 1 : -1, dir: yaw / 60, head: { yaw, roll: 0, look: [clamp((540 - X) / 500, -1, 1) * (Math.abs(rot) > 90 ? -1 : 1), Math.abs(rot) > 90 ? -.6 : .1], expr: mo > .02 ? { from: "friendlyD", to: "gape", u: clamp(mo * 1.2 - .1 * hash(i)) } : "friendlyD" } }); return `<g transform="translate(${R1(px)} ${R1(py + w)}) rotate(${R1(rot + 2 * Math.sin(t * .7 + i * 2))})">${h.all}</g>`; };
  return bg(S.nave({ t }), [540, 860, 1.3]) + tint("#04090b", .6) + RING.slice(0, 8).map(W).join("") + dark(540, 900, 760, .45) + (o.gran ?? "") + o.elin + RING.slice(8).map((q, i) => W(q, i + 8)).join("");
}
const E17 = (t, k, o) => P.elin({ x: 540, y: 960, k, t, dir: 0, bare: true, armL: { x: 505, y: 1390, ang: 205, elbow: [330, 1500], pose: "fist" }, armR: { x: 600, y: 1400, ang: 160, elbow: [770, 1500] }, ...o });
function s17(t, x) {
  const u = clamp((t - x.cue.lean17) / (x.d - .5)), E = E17(t, 290, { head: { yaw: thru(x.s, [0, 0], [.8, -22], [1.6, 20], [2.4, 0]), look: [thru(x.s, [0, 0], [.6, -.9], [1.5, .9], [2.3, 0]), -.3], expr: "looksFor", pitch: -4 } });
  return mv(x, [540, 945, 1.05], [540, 965, 1.13], wreath(t, x, { inn: u, elin: E.all + puff(E, 290, t, 8) }));
}
function s18(t, x) {
  const c = x.cue, f = x.framing;
  if (f === "C") return mv(x, [500, 1400, 2.3], [510, 1400, 2.5], world(t, x, late({ gran: { armL: { x: 712, y: 1395, ang: 22 } } })));
  const m = go(t, c.open18, .75) * (1 - go(t, c.bite18, .2)), mD = go(t, c.open18 + .08, .8) * (1 - go(t, c.bite18 + .3, .5)), b = go(t, c.bite18, .18), sh = Math.sin((t - c.bite18 - .15) * 13) * go(t, c.bite18 + .15, .1) * (1 - go(t, c.bite18 + .95, .25));
  const E = E17(t, 290, { head: { yaw: 20 * sh, roll: 3 * sh, pitch: 6 * b, look: [-.3 * sh, b ? .1 : -.35], expr: b > .5 ? "bites" : { from: "thinks", to: "nameOnLips", u: m } } });
  return f === "A" ? mv(x, [540, 975, 1.1], [540, 985, 1.22], wreath(t, x, { inn: 1.3, mouth: mD, elin: E.all + (m > .2 ? "" : puff(E, 290, t, 0)) })) : mv(x, [540, 1010, 1.5], [540, 1010, 1.56], wreath(t, x, { inn: 1.3, mouth: mD, elin: E.all }));
}
export function draw(n, t, x) { return [s11, s12, s13, s14, s15, s16, s17, s18][n - 11](t, x); }
void INK; void mix; void D; void P2; void sp; void pl; void fill; void line; void clip; void br; void shp; void glow; void crowd; void breath; void strokes; void cutting; void FREE; void BX; void veil; void wide; void grip;
