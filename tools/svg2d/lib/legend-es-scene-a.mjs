// The Year Walk, pictures 1 to 10: come in, the rule, tonight it is already next year. Opus 5.6, 31 Dec 2026.
import { INK, R1, R2, mix, lerp, clamp, hash, ss, T, D, P2, sp, pl, fill, line, clip, br, shp, soft, glow } from "./legend-es-ink.mjs";
import { world, crowd, bg, dark, tint, breath, puff, shake, pat, strokes, cutting, shadowOn, FREE, BX, mv, veil, pulse, go, thru, P, S } from "./legend-es-stage.mjs";
export const HAS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const NB = { inga: { back: true, head: { yaw: 178 } } };                    // before 11 the neighbours look at the altar
// Grandma's right hand pats the free place: up = 0..1
export const patHand = (x, y, up, o = {}) => ({ x: x + 6 * up, y: y - 74 * up, ang: 34 - 14 * up, ice: { sq: lerp(.82, .95, up), spread: .9 }, ...o });
// her grip: the fingers close round the wrist W from the right
export const grip = (W, u = 1, o = {}) => ({ x: W[0] + lerp(170, 88, u), y: W[1] + lerp(-50, -20, u), ang: lerp(64, 84, u), ice: { curl: [.55 * u, .6 * u, .6 * u, .55 * u], thumbIn: 0, spread: .7 }, ...o });
// Elin's left hand, in its mitten, before her chest: x, y = her eyes, k; up = higher
export const chest = (x, y, k, o = {}) => ({ x: x + (.2 + (o.dx ?? 0)) * k, y: y + (1.32 - (o.up ?? 0)) * k, elbow: [x + .66 * k, y + 1.82 * k], ang: 138, ...o });
export const wide = [612, 912, 1.18];
function s1(t, x) {
  const c = x.cue, up = pat(t, ...c.pat1), tk = x.talk("L01", t), B = x.framing === "B";
  const W = world(t, x, { p: 0, ...NB, nv: [540, 890, 1.5], gran: { armL: patHand(585, 1372, up), floor: 1372, head: { yaw: -25, roll: -7 - 2 * go(t, c.pat1[0], .5), pitch: 4, look: [-.75, .25], expr: "loving", talk: tk } }, elin: { dir: .7, armR: chest(222, 800, 232, { up: .1 }), head: { yaw: 34, pitch: -6, look: [.7, -.25], expr: "stares" } } });
  return B ? mv(x, [715, 940, 1.36], [728, 915, 1.44], W) : mv(x, wide, [622, 905, 1.22], W);
}
// ---------- 2: she shakes her head; behind her every head comes round
function s2(t, x) {
  const c = x.cue, a = c.heads2, sh = Math.sin((x.s - .3) * 9) * (1 - go(x.s, .9, .5)) * go(x.s, .2, .2), tk = x.talk("L02", t), k = 330;
  const E = P.elin({ x: 540, y: 900, k, t, dir: .35, legs: false, armL: null, armR: chest(540, 900, k), head: { yaw: 16 + 17 * sh, look: [.6 - .3 * sh, -.15], expr: "noSeat", talk: tk } });
  const cr = crowd(t, { rows: [[-1, 6, 610, 128], [0, 5, 800, 176]], head: (r, i) => { const d = a + .07 * hash(i * 3 + r * 5) + .05 * (r + 1), u = go(t, d, .42), g = hash(i + r * 3) > .5 ? 1 : -1; return { yaw: g * lerp(178, 14 * hash(i * 7), u), roll: 6 * Math.sin(Math.PI * u) * g, look: [0, .1], expr: "friendlyD" }; } });
  return mv(x, [540, 960, 1.04], [540, 950, 1.12], bg(S.nave({ t, rows: [] }), [540, 760, 1.5]) + dark(540, 900, 1100, .3) + cr + dark(540, 1000, 900, .3) + glow(540, 1900, 700, "#ffcf86", .32) + E.all + puff(E, k, t + .4, 20));
}
// ---------- 3: the smile tears her cheek; cold fingers round a wrist
const W3 = [382, 1196];
function gripW(t, x, o = {}) { const W = o.W ?? W3; return world(t, x, { ...NB, earth: .5, nv: [540, 890, 1.5], head: (r, i) => ({ yaw: 26 * (hash(i * 3) - .5) }), ...o, gran: { armL: grip(W, o.u ?? 1), ...o.gran }, elin: { dir: .7, armOver: 1, armL: { x: W[0], y: W[1], ang: -40, elbow: [W[0] - 200, W[1] + 6] }, ...o.elin } }); }
// earth that trickles out of the crack
export const trickle = (P0, y1, t, a, n = 12) => { let s = ""; if (t < a) return s; for (let i = 0; i < n; i++) { const per = .9, u = ((t - a) / per + hash(i * 3)) % 1; if (t - a < per * (1 - hash(i * 3)) * .4) continue; const y = lerp(P0[1], y1, u * u), X = P0[0] + (hash(i * 7) - .5) * 16 + 9 * u * (hash(i) - .5); s += `<ellipse cx="${R1(X)}" cy="${R1(y)}" rx="${R1(2.2 + 2.6 * hash(i * 5))}" ry="${R1(3 + 3 * hash(i * 9))}" fill="${D(i % 3 ? "#22170f" : "#5a3e28")}"/>`; } return s; };
function s3(t, x) {
  const c = x.cue, u = go(t, c.crack3, .55), tk = x.talk("L03", t), g = go(t, c.grip3 - .28, .24), W = [lerp(350, W3[0], go(t, c.grip3 + .02, .3)), lerp(1160, W3[1], go(t, c.grip3 + .02, .3))], sk = pulse(t, c.crack3, .5) * 3;
  const w = gripW(t, x, { p: 0, W, u: g, earth: .5 * u, top: (G) => (G ? trickle([G.at.N[0] + 30, 760], 1330, t, c.crack3 + .3) : ""), gran: { ...(x.framing === "A" ? { armL: null } : {}), x: 800 + sk * Math.sin(t * 60), head: { yaw: -25, roll: -7 - 4 * u, pitch: 4, look: [-.8, .3], expr: { from: "loving", to: "lovingWide", u }, talk: tk, crack: { cheek: u } } }, elin: { dir: .7, lean: -.1 * g, armL: { x: W[0], y: W[1], ang: lerp(-60, -40, go(t, c.grip3 + .02, .3)), elbow: [W[0] - 200, W[1] + 6] }, head: { yaw: lerp(34, 26, g), pitch: lerp(-6, 8, go(t, c.grip3 + .3, .25)), look: lerp(0, 1, g) > .9 ? [.5, .7] : [.7, -.3], expr: "sees" } } });
  return x.framing === "A" ? mv(x, [815, 745, 1.75], [830, 735, 2.05], w) : mv(x, [452, 1000, 1.5], [458, 1010, 1.56], w);
}
// ---------- 4: she pulls with her whole weight, Grandma sets the hand down like a plate
function s4(t, x) {
  const c = x.cue, d = go(t, c.press4, .5), pl_ = go(t, x.t0 + .1, .3) * (1 - d * .5), tk = x.talk("L04", t), j = 5 * Math.sin(t * 34) * pl_ * (1 - d), W = [lerp(382 - 26 * pl_, 432, d) + j, lerp(1196, 1345, d)];
  return mv(x, [578, 1000, 1.24], [566, 1020, 1.3], gripW(t, x, { p: 0, W, gran: { head: { yaw: -26, roll: -10, pitch: 8, look: [-.7, .5], expr: "lovingTeeth", crack: { cheek: 1 } } }, elin: { dir: .55, lean: -.42 * pl_, x: 235 - 40 * pl_, head: { yaw: 30, pitch: 4, roll: -9 * pl_, look: [.7, -.1], expr: tk > .05 ? "shoutsE" : "pulls", talk: tk }, armL: { x: W[0], y: W[1], ang: lerp(-60, -8, d), bend: -1, long: 1 } } }));
}
// ---------- 5: something scratches under her fingers: E
function s5(t, x) {
  const c = x.cue, u = go(t, c.lift5, .5), tr = (1 - u) * 3 * Math.sin(t * 47), W = [lerp(400, 352, u) + tr, lerp(1318, 1212, u) + tr * .6], B = x.framing === "B";
  const w = gripW(t, x, { W, u: 1, gran: { head: { yaw: -26, roll: -10, pitch: 8, look: [-.7, .6], expr: "lovingTeeth", crack: { cheek: 1 }, talk: x.talk("L05", t) }, armL: grip(W, 1) }, elin: { dir: .6, lean: .06, armL: { x: W[0], y: W[1], ang: lerp(-6, -44, u), bend: -1, long: 1 }, head: { yaw: 22, pitch: 20, look: [.35, .9], expr: u > .3 ? "sees" : "feels" } } });
  return B ? mv(x, [640, 960, 1.36], [660, 925, 1.44], w) : mv(x, [440, 1330, 2.7], [440, 1345, 2.95], w);
}
// ---------- 6: the rule
function s6(t, x) {
  const c = x.cue, tk = x.talk("L06", t), f = x.framing, st = Math.sin((x.s - .2) * 2.6), W = [470 + 34 * st, 1318];
  const w = world(t, x, { ...NB, earth: .7, head: (r, i) => ({ yaw: 26 * (hash(i * 3) - .5) }), gran: { armL: { x: W[0], y: W[1], ang: 30, ice: { sq: .85, curl: [0, .5, .6, .6] } }, head: { yaw: -26, roll: -8 + 3 * Math.sin(x.s * 1.4), pitch: 6, look: f === "A" ? [-.6, .7] : [-.8, .2], expr: "tells", crack: { cheek: 1 }, talk: tk } }, elin: { dir: .5, x: 205, head: { yaw: 24, pitch: 16, look: [.3, .9], expr: f === "C" ? "looksFor" : "sees" }, armR: chest(205, 800, 232) } });
  if (f === "B") return mv(x, [815, 745, 1.8], [825, 738, 1.95], w); if (f === "C") return mv(x, [330, 1010, 1.75], [345, 1040, 1.9], w);
  return mv(x, [610, 975, 1.42], [600, 975, 1.48], w);
}
// ---------- 7: is that my Grandma?
function s7(t, x) {
  const c = x.cue, tk = x.talk("L07", t), u = go(t, c.stroke7, .6), fl = go(t, c.stroke7 + .75, .2), y = 20 * Math.sin(clamp((t - c.stroke7 - .4) / 1.1) * Math.PI);
  const w = world(t, x, { ...NB, earth: .8, head: (r, i) => ({ yaw: 26 * (hash(i * 3) - .5) }), gran: { neck: go(t, c.neck7, .7), armL: { x: lerp(560, 420 + 12 * fl, u), y: lerp(1150, 992 + y, u), ang: 148, elbow: [600, 1150], ice: { spread: .75 } }, head: { yaw: -26, roll: -9, pitch: 5, look: [-.75, .2], expr: "lovingTeeth", crack: { cheek: 1 } } }, elin: { dir: .6, head: { yaw: 26, pitch: -8, roll: 6 * u - 10 * fl, look: [.6, -.4], expr: "looksFor", talk: tk, tear: .3 * fl }, armR: chest(222, 800, 232) }, top: (G, E) => { if (!E || !fl) return ""; const q = E.at.N; let s = ""; for (let i = 0; i < 34 * fl; i++) { const a = hash(i * 3) * 6.283, r = Math.sqrt(hash(i * 5)); s += `<ellipse cx="${R1(q[0] + 78 + 24 * r * Math.cos(a))}" cy="${R1(q[1] - 92 + 34 * r * Math.sin(a))}" rx="${R1(1.6 + 2.4 * hash(i))}" ry="${R1(1.4 + 1.6 * hash(i * 9))}" fill="#eefaff" opacity=".9"/>`; } return s; } });
  return x.framing === "B" ? mv(x, [820, 790, 1.7], [830, 800, 1.85], w) : mv(x, [330, 890, 1.95], [330, 880, 2.1], w);
}
// ---------- 8: in here it is already next year
function s8(t, x) {
  const c = x.cue, tk = x.talk("L08", t);
  if (x.framing === "A") { const n = pulse(t, c.nod8, .5); return mv(x, [805, 780, 1.6], [815, 770, 1.7], world(t, x, { ...NB, earth: .8, head: (r, i) => ({ yaw: 26 * (hash(i * 3) - .5) }), gran: { neck: 1, armL: patHand(600, 1372, 0), head: { yaw: -26, roll: -8, pitch: 4 + 14 * n, look: [-.75, .2], expr: "lovingTeeth", crack: { cheek: 1 }, talk: tk } }, elin: { dir: .6, head: { yaw: 28, look: [.7, -.3], expr: "looksFor" } } })); }
  const u = x.fu, yw = thru(t, [x.f0 + .1, 156], [x.f0 + .6, 160], [x.f0 + 1.2, 160], [x.f0 + 1.7, 205]), k = 300, E = P.elin({ x: 540, y: 1330, k, t, dir: 0, back: 1, legs: false, armL: null, armR: null, head: { yaw: yw, expr: "sees" } });
  const cr = crowd(t, { rows: [[-1, 6, 590, 120], [0, 5, 760, 178], [1, 4, 985, 250]], head: (r, i, X) => ({ yaw: (540 - X) / 22 + 8 * Math.sin(i * 5 + r), roll: 5 * (hash(i * 7 + r) - .5) - 5, look: [(540 - X) / 700, .35], expr: i % 2 ? "friendlyD" : "blankD" }) });
  return mv(x, [500, 930, 1.12], [590, 930, 1.18], bg(S.nave({ t, rows: [] }), [540, 760, 1.5]) + dark(540, 900, 1100, .3) + cr + dark(540, 760, 900, .25) + E.all + (Math.cos(yw / 57.3) > -.75 ? breath(540 + 300 * .5 * Math.sin(yw / 57.3), 1330 + 100, k, t, { d: Math.sign(Math.sin(yw / 57.3)) }) : ""));
}
// ---------- 9: the church fills up; whoever has a name on a bench
const NAMES = [["KARL", 0], ["BRITA", 0], ["OSKAR", 0], ["INGA", 0], ["ERIK", 0]];
export function namesBoard(t, L, o = {}) {   // a long desk board, a name before each of them, their hands beside it
  const y0 = 760, y1 = 1330, b = S.board({ t, y0, y1, kb: .84, x0: -900, x1: 3600, cx: o.cx ?? 540, frost: 60, free: o.free, freeA: o.freeA, names: L.map(([s, X, q]) => ({ s, x: X, y: .22, size: 150, sy: .0029, old: 1, ...q })), icic: 1 }); return b;
}
function s9(t, x) {
  const c = x.cue, f = x.framing;
  if (f === "A") { const u = go(t, c.slide9[0], .5) + go(t, c.slide9[1], .5); return mv(x, [540, 960, 1.05], [540, 930, 1.16], bg(S.nave({ t, rows: [] }), [540, 760, 1.5]) + dark(540, 900, 1100, .25) + crowd(t, { rows: [[-1, 6, 640, 130], [0, 5, 840, 190], [1, 4, 1120, 270]], slide: () => u, head: (r, i, X) => ({ yaw: (540 - X) / 30, roll: 7 * pulse(t, c.slide9[0] + .05 * i, .6) * (X > 540 ? -1 : 1), look: [(540 - X) / 700, .1], expr: "friendlyD" }) })); }
  if (f === "B") { const n = 34, d = x.fd; return mv(x, [540, 980, 1.5], [540, 940, 1.75], bg(S.nave({ t, head: (r, i) => { const a = x.f0 + .02 + (i * 13 % n) / n * d * .72, u = go(t, a, .3); return { dy: .5 * (1 - u), none: u <= .02, yaw: 180 }; } }), [540, 800, 1.25])); }
  if (f === "C") { const u = ss(clamp((t - x.f0) / x.fd)) , L = [["KARL", 60, "baker"], ["BRITA", 860, "mother"], ["OSKAR", 1700, "oskar"], ["INGA", 2560, "inga"]], b = namesBoard(t, L.map(([q, X]) => [q, X]), { cx: 1300 }), cxOf = ([q, X]) => 1300 + (X + S.widthOf(q) * 75 - 1300) * .88;
    return bg(S.nave({ t, rows: [] }), [540, 760, 1.5]) + tint("#050b0d", .45) + mv(x, [470, 900, 1.12], [1850, 900, 1.12], L.map((q, i) => P.dead({ who: q[2], x: cxOf(q), y: 400, k: 270, t, head: { yaw: (i - 1) * 6, pitch: 14, expr: "blankD", look: [0, .7] } }).all).join("") + b.svg, { u }); }
  const tw = Math.sin((t - x.f0) * 5.2), W = [436 + 7 * tw, 1330 + 4 * tw]; return mv(x, [428, 1080, 1.6], [430, 1100, 1.72], gripW(t, x, { W, gran: { neck: 1, head: { yaw: -26, roll: -8, pitch: 5, look: [-.7, .3], expr: "lovingTeeth", crack: { cheek: 1 } } }, elin: { dir: .55, lean: -.12, armL: { x: W[0], y: W[1], ang: -10 + 26 * tw, bend: -1, long: 1 }, head: { yaw: 24, pitch: 15, look: [.4, .9], expr: "pulls" } } }));
}
// ---------- 10: tears, and the hand goes on working
export function outOf(t, x, u, o = {}) {   // u = how far the bare hand has slipped out of the mitten that Grandma holds
  const W = o.W ?? [444, 1322], H = [W[0] - 62 * u, W[1] - 74 * u]; return gripW(t, x, { ...o, W, gran: { armL: grip([W[0] + 26, W[1] + 34], 1), neck: 1, head: { yaw: -26, roll: -8, pitch: 5, look: [-.7, .3], expr: "lovingTeeth", crack: { cheek: 1 } }, ...o.gran }, elin: { dir: .55, lean: -.14 * u, bare: true, ...o.elin, armL: { x: H[0], y: H[1], ang: -36, bend: -1, long: 1, pose: "rest", mitten: false, ...(o.arm ?? {}) } }, mit: [W[0], W[1], -36] }); }
function s10(t, x) {
  const c = x.cue, B = x.framing === "B", u = B ? .32 + .42 * go(t, c.finger10, .5) + .03 * Math.sin(t * 9) : .2 + .05 * Math.sin(t * 7), W = [418, 1316];
  const w = gripW(t, x, { W, over: () => "", gran: { armL: { x: 2000, y: 1400, none: 1 }, neck: 1, head: { yaw: -26, roll: -8, pitch: 5, look: [-.7, .3], expr: "lovingTeeth", crack: { cheek: 1 } } }, elin: { dir: .55, lean: -.12, bare: true, armL: { x: W[0] - 58 * u, y: W[1] - 80 * u, ang: -36, bend: -1, long: 1, mitten: false }, head: { yaw: 22, pitch: 10, look: [.45, .7], expr: "cryWork", t } }, top: (G) => mitGrip(W, t) });
  return B ? mv(x, [430, 1300, 2.7], [420, 1290, 2.9], w) : mv(x, [270, 900, 2.0], [280, 890, 2.15], w);
}
// the mitten that stays, with her fist round it, and her sleeve from the right
export function mitGrip(W, t, o = {}) {
  const g = { x: W[0] + 168, y: W[1] + 48, ang: 74, ice: { curl: [.55, .6, .6, .55], spread: .7 } }, A = P.sleeveArm([W[0] + 640, W[1] - 230], { ...g, elbow: [W[0] + 470, W[1] - 120] }, { k: 360, S: ["#090d13", "#141b24", "#212b37", "#30404f", "#50667a"].map(D), ice: 1, w: 7.8, lit: 1, owner: "gran.L", flip: false, l1: 380, l2: 380, w0: .2, w1: .17, cuffW: .05, seed: 69, big: 1.18 }); void t;
  return P.mittenEmpty(W[0], W[1], o.ang ?? -36, 1.13, { sq: o.sq ?? .1 }) + A.svg;
}
export function draw(n, t, x) { return [s1, s2, s3, s4, s5, s6, s7, s8, s9, s10][n - 1](t, x); }
void INK; void R2; void mix; void T; void P2; void sp; void pl; void fill; void line; void clip; void br; void shp; void soft; void tint; void shake; void strokes; void cutting; void shadowOn; void FREE; void BX; void veil; void NAMES;
