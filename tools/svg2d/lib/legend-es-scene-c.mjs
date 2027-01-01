// The Year Walk, pictures 19 to 28: her real name, the seat that was hers, the boy in the door, the first picture again. Opus 5.6, 31 Dec 2026.
import { INK, R1, R2, mix, lerp, clamp, hash, ss, T, D, P2, sp, pl, fill, line, clip, br, shp, soft, glow } from "./legend-es-ink.mjs";
import { world, crowd, bg, dark, tint, breath, puff, shake, pat, strokes, cutting, shadowOn, FREE, BX, mv, veil, pulse, go, thru, P, S } from "./legend-es-stage.mjs"; import { patHand, chest, wide, trickle } from "./legend-es-scene-a.mjs"; import { late, mitten, NAMES2 } from "./legend-es-scene-b.mjs";
export const HAS = [19, 20, 21, 22, 23, 24, 25, 26, 27, 28];
const rest = { x: 716, y: 1396, ang: 22 };
// ---------- 19: you take it
function s19(t, x) {
  const c = x.cue, tk = x.talk("L17", t), f = x.framing;
  if (f === "C") {   // every head jerks to Grandma
    const j = (i, r) => { const a = c.jerk19 + .03 * hash(i * 3 + r * 7), u = clamp((t - a) / .13); return ss(u) + .1 * Math.sin(clamp((t - a - .13) / .25) * Math.PI * 2) * (1 - clamp((t - a - .13) / .25)); }, cr = crowd(t, { rows: [[-1, 6, 590, 126], [0, 5, 770, 184], [1, 4, 1010, 262]], head: (r, i, X) => ({ yaw: lerp((540 - X) / 40, X < 540 ? 62 : -62, j(i, r)), look: [lerp(0, X < 540 ? .8 : -.8, j(i, r)), .1], expr: "blankD", roll: (X < 540 ? 5 : -5) * j(i, r) }) });
    const G = P.gran({ x: 540, y: 930, k: 380, t, dir: -.1, neck: 1, armL: null, armR: null, head: { yaw: -14, roll: -5 * go(t, c.jerk19 + .3, .4), look: [-.3, .1], expr: "lovingTeeth", crack: { cheek: 1 } } });
    return mv(x, [540, 900, 1.08], [540, 890, 1.16], bg(S.nave({ t, rows: [] }), [540, 760, 1.5]) + dark(540, 900, 1100, .3) + cr + dark(540, 1000, 700, .3) + G.all);
  }
  const u = go(t, c.point19, .28), w = world(t, x, late({ gran: { armL: rest, head: { yaw: -30, look: [-.85, .2] } }, elin: { dir: .5, x: 232, bare: true, armOver: 1, lean: .06 * u, armL: { x: lerp(200, 452, u), y: lerp(1190, 1012, u), ang: lerp(-20, -86, u), elbow: [lerp(110, 262, u), lerp(1130, 1160, u)], pose: "point", mitten: false }, armR: null, head: { yaw: 30, pitch: -3, roll: -3 * u, look: [.75, -.25], expr: "points", talk: tk, tear: .5 } } }));
  return f === "A" ? mv(x, [500, 900, 1.32], [510, 895, 1.4], w) : mv(x, [306, 890, 1.95], [312, 885, 2.08], w);
}
// ---------- 20: Grandma isn't a name. The crack reaches her eye
function s20(t, x) {
  const c = x.cue, tk = x.talk("L18", t), u = go(t, c.crack20, 1.1);
  if (x.framing === "B") return mv(x, [500, 1395, 2.35], [512, 1400, 2.55], world(t, x, late({ gran: { armL: rest, head: { crack: { cheek: 1, eye: 1 } } } })));
  return mv(x, [815, 745, 1.75], [832, 725, 2.05], world(t, x, late({ gran: { armL: rest, head: { yaw: -24, roll: -8 - 7 * go(t, c.tilt20, .6), pitch: 4, look: [-.75, .15], expr: "tells", talk: tk, crack: { cheek: 1, eye: u } } } })) );
}
// ---------- 21: a name in front of each of them. only here a flat hand
const eye1 = { crack: { cheek: 1, eye: 1 } };
function s21(t, x) {
  const c = x.cue, w = (e) => world(t, x, late({ gran: { armL: { ...rest, x: 706 }, head: { ...eye1, look: [-.8, .3] } }, elin: { dir: .4, x: 250, bare: true, armL: null, armR: chest(250, 800, 232), ...e } }));
  if (x.framing === "A") { const u = ss(clamp((t - x.t0 - .1) / (x.fd - .25))); return mv(x, [170, 1330, 1.95], [985, 1330, 1.95], w({}), { u }); }
  const l = go(t, c.look21, .4); return mv(x, [290, 890, 1.95], [300, 880, 2.2], w({ head: { yaw: 18 + 16 * l, pitch: 6 + 9 * l, look: [lerp(-.6, .8, l), .75], expr: l > .5 ? "reads" : "thinks" } }));
}
// ---------- 22, 23: the fingers; ALMA
const AL = { s: "ALMA", x: 872, y: .43, size: 66, sy: .0046 };
const NM = (o = {}) => [NAMES2[0], { ...AL, old: 0, ...o }];
function fingers(t, x, o = {}) {   // b1, b2: how far the two fingers are bent up
  const [b1, b2] = o.b, L = { x: 1010 + 176 * (o.lift ?? 0), y: 1392 - 16 * (o.lift ?? 0), ang: 16 - 8 * (o.lift ?? 0), elbow: [1090 + 140 * (o.lift ?? 0), 1175], ice: { sq: .86, up: [0, 0, b2, b1], spread: 1 } }, tip = (i) => { const a = L.ang / 57.3, X = [-22, -8][i] * 1.2, q = 2.07, v = lerp(94, -16, [b1, b2][i]); return [L.x + (X * Math.cos(a) - v * Math.sin(a)) * q, L.y + (X * Math.sin(a) + v * Math.cos(a)) * q * .86]; };
  return { L, tip };
}
const G22 = (L, o = {}) => ({ armL: { x: 2000, y: 1400, none: 1, elbow: [900, 1100] }, left: L, ...o, head: { ...eye1, yaw: -14, roll: -6, pitch: 12, look: [-.35, .7], expr: "watches", ...o.head } });
function s22(t, x) {
  const c = x.cue, b1 = ss(clamp((t - c.bend22[0]) / .9)), b2 = ss(clamp((t - c.bend22[1]) / .8)), st = .5 + .5 * Math.sin(t * 38), F = fingers(t, x, { b: [b1, b2] }), i = t < x.f1 && x.framing === "C" ? 1 : 0, tp = F.tip(i), jy = 3 * st * ((b1 > 0 && b1 < 1) || (b2 > 0 && b2 < 1) ? 1 : 0), f = x.framing;
  const w = world(t, x, late({ noMit: 0, names: NM({ p: 12 * 1 }), gran: G22(F.L), elin: { x: 640, y: 850, k: 232, dir: .55, bare: true, lean: .2, armL: { x: tp[0] - 92, y: tp[1] + 4 - jy, ang: -84, elbow: [676, 1300], pose: "bit", mitten: false, long: 1 }, armR: { x: F.L.x - 40, y: F.L.y - 126, ang: -62, elbow: [840, 1160], long: 1 }, armOver: 1, armsBare: 1, head: { yaw: 20, pitch: 17, roll: 7, look: [.5, .9], expr: "strains" } }, top: (G, E) => (E ? E.armR + E.armL : "") + chips(F.L, t, c.bend22, tp) }));
  return f === "A" ? mv(x, [868, 1280, 1.55], [872, 1300, 1.62], w) : f === "B" ? mv(x, [735, 830, 1.72], [735, 820, 1.84], w) : mv(x, [838, 1420, 1.82], [838, 1425, 1.88], w);
}
const chips = (L, t, A, p) => { let s = ""; for (const a of A) for (let i = 0; i < 16; i++) { const u = (t - a - .1 - .05 * (i % 5)) / .7; if (u < 0 || u > 1) continue; const an = -2.7 + 2.3 * hash(i * 3 + a), v = 150 + 190 * hash(i * 7), X = p[0] + Math.cos(an) * v * u, Y = p[1] + 40 + Math.sin(an) * v * u + 320 * u * u, r = 5 + 8 * hash(i * 5); s += shp([[X - r, Y, 1], [X, Y - r * .8, 1], [X + r * .8, Y + r * .3, 1], [X - r * .1, Y + r * .7, 1]], D(i % 4 ? "#bfe0ec" : "#2e2015"), 2.4); } return s; };
function s23(t, x) {
  const c = x.cue, f = x.framing, tk = x.talk("L20", t), li = go(t, x.t0, .5), F = fingers(t, x, { b: [1, 1], lift: li }), o = go(t, c.off23, .25), pr = go(t, c.off23 + .55, .4), h = go(t, c.splint23, .35);
  const w = world(t, x, late({ names: NM(), earth: 1 + h, gran: G22(F.L, { head: { yaw: f === "C" ? -22 : -16, roll: -5 - 4 * pr, pitch: 5, look: [-.75, .15], expr: o < 1 || pr <= 0 ? { from: "watches", to: "surprised", u: o } : { from: "surprised", to: "proudG", u: pr }, crack: { cheek: 1, eye: 1, hole: h } } }), elin: { x: 600, y: 850, dir: .55, bare: true, armL: { x: 722, y: 1318, ang: -30, elbow: [590, 1240], mitten: false }, armOver: 1, armR: null, head: { yaw: 24, pitch: f === "A" ? 14 : -4, look: f === "A" ? [.6, .9] : [.7, -.35], expr: tk > .02 || f !== "A" ? "screamsE" : "reads", talk: tk } }, top: (G) => { const u = (t - c.splint23 - .12) / .62; if (!G || u < 0) return ""; const q = G.at.hole ?? [900, 720], y1 = 1372, z = Math.min(1, u), X = q[0] + 66 * z, Y = lerp(q[1], y1, z * z); return (u >= 1 ? shadowOn(X, y1 + 14, 40, 12, .5) : "") + S.splinter(X, Y, 1, 260 * z) + trickle([q[0] + 6, q[1] + 40], 1340, t, c.splint23 + .1, 22); } }));
  return f === "A" ? mv(x, [950, 1410, 2.3], [955, 1415, 2.5], w) : f === "B" ? mv(x, [590, 880, 2.0], [600, 870, 2.25], w) : mv(x, [800, 850, 1.62], [810, 840, 1.74], w);
}
// ---------- 24, 25: she moves over. And who sits in mine?
const FR2 = [712, 1042], MOVE = [830, 452];
const end24 = { neck: 1, x: MOVE[1], armL: { x: 262, y: 1398, ang: 24, elbow: [230, 1180] } }, oldMit = { noMit: 1, over: () => mitten(930, 1400, 20) };
const hd = { crack: { cheek: 1, eye: 1, hole: 1 } };
function moved(t, x, o) { return world(t, x, late({ ...oldMit, free: FR2, names: [NAMES2[0], { ...NAMES2[1], x: 1190 }], letters: [{ s: "ALMA", x: 338, y: .16, size: 92, sy: .0044, old: 0 }], ...o, gran: { ...end24, ...o.gran, head: { ...hd, ...o.gran?.head } } })); }
function s24(t, x) {
  const c = x.cue, u = ss(clamp((t - c.slide24[0]) / (c.slide24[1] - c.slide24[0]))), hop = 10 * Math.abs(Math.sin(u * Math.PI * 3)) * (u > 0 && u < 1 ? 1 : 0), X = lerp(MOVE[0], MOVE[1], u), q = go(t, c.turn24, .9), g = go(t, c.turn24 + .3, .9), fd = go(t, c.turn24, 1.3), tk = x.talk("L21", t);
  const w = world(t, x, late({ ...oldMit, breath: { a: .5 * (1 - go(t, c.slide24[0] - .1, .5)) }, dk: [560, 1000, .34], free: u < .5 ? FREE : FR2, freeA: u < .5 ? 1 - clamp(u * 2) : clamp(u * 2 - 1), names: [NAMES2[0], { ...NAMES2[1], x: 1190 }, { ...AL, old: 0, heal: fd }], letters: [...(q < 1 ? [{ s: "ELIN", ...BX, p: 9.86, heal: q }] : []), ...(g > 0 ? [{ s: "ALMA", x: 338, y: .16, size: 92, sy: .0044, p: 12 * g, curl: g > 0 && g < 1 }] : [])],
    gran: { x: X, y: 640 + hop, hip: .1 * Math.sin(u * Math.PI), armL: { x: X - 190, y: 1398, ang: 24, elbow: [X - 222, 1180] }, left: { x: X + lerp(284, 262, u), y: 1376 + 18 * u, ang: 8, elbow: [X + 300, 1175], ice: { sq: .84, up: [0, 0, 1, 1] } }, head: { ...hd, yaw: lerp(-26, -20, u), roll: -9 + 5 * Math.sin(u * Math.PI), pitch: 5, look: [-.7, .2], expr: "proudG", talk: tk } }, elin: { x: lerp(222, 42, go(t, c.slide24[0] - .1, .9)), y: 800, dir: .5, bare: true, armL: null, armR: chest(lerp(222, 42, go(t, c.slide24[0] - .1, .9)), 800, 232), head: { yaw: 28, pitch: 4, look: [.6, .5], expr: "breathes" } }, baker: null }));
  return mv(x, [590, 930, 1.12], [560, 1030, 1.42], w);
}
function s25(t, x) {
  const c = x.cue, tk = x.talk("L22", t);
  if (x.framing === "A") { // goes on from the end of 24: same camera, same hand; then she reaches for the mitten and the picture opens
    const up = pat(t, ...c.pat25), o = go(t, x.f0, .6), h = go(t, x.f0 + .05, .4), cam = (q) => q.map((v, i) => lerp([560, 1030, 1.42][i], v, o));
    return mv(x, cam([600, 935, 1.2]), cam([625, 945, 1.3]), moved(t, x, { baker: null, gran: { left: { x: lerp(MOVE[1] + 262, 800, h), y: lerp(1394, 1385, h) - 40 * Math.sin(Math.PI * h) - 74 * up, ang: lerp(8, -26, h) + 12 * up, elbow: [lerp(MOVE[1] + 300, 700, h), lerp(1175, 1185, h)], ice: { sq: .84, up: [0, 0, 1, 1] } }, head: { yaw: -18, roll: -9, pitch: 4, look: [-.8, .1], expr: "proudG", talk: tk } }, elin: { x: 42, y: 800, dir: .5, bare: true, noBreath: 1, armL: null, armR: chest(42, 800, 232), head: { yaw: 30, look: [.7, .2], expr: "sees" } } })); }
  const j = (i, r) => ss(clamp((t - c.look25 - .05 * hash(i * 3 + r * 7)) / .2)), k = 330, m = go(t, c.look25 + .35, .4);
  const cr = crowd(t, { rows: [[-1, 6, 590, 126], [0, 5, 780, 184]], head: (r, i, X) => ({ yaw: lerp(X < 540 ? 70 : -70, (540 - X) / 16, j(i, r)), look: [(540 - X) / 600, .3], expr: "friendlyD" }) }), E = P.elin({ x: 540, y: 930, k, t, dir: .1, legs: false, bare: true, armL: { x: 470, y: 1420, ang: 200, elbow: [300, 1530], pose: "fist" }, armR: { x: 620, y: 1430, ang: 160, elbow: [800, 1530] }, head: { yaw: thru(t, [x.f0, 16], [c.look25 + .5, 0]), look: [thru(t, [x.f0, .5], [c.look25 + .4, 0], [c.look25 + .7, -.7], [c.look25 + 1.1, .7]), 0], expr: { from: "breathes", to: "nothing", u: m } } });
  return mv(x, [540, 970, 1.06], [540, 950, 1.2], bg(S.nave({ t, rows: [] }), [540, 760, 1.5]) + dark(540, 900, 1100, .3) + cr + dark(540, 1000, 900, .25) + E.all);
}
// ---------- 26: the benches make way; the boy
const boyAt = (t, x, X, Y, k, o = {}) => { const h = o.lift ?? 0, b = P.boy({ x: X, y: Y, k, t, dir: 0, armL: { x: X - lerp(.72, .82, h) * k, y: Y + lerp(1.9, 1.02, h) * k, pose: "fist", ang: 0, elbow: [X - lerp(.86, .98, h) * k, Y + lerp(1.35, 1.66, h) * k] }, ...o, head: { yaw: 0, ...o.head } }), W = b.at.wristL, q = k / 205, l = P.lantern(W[0], W[1] + 40 * q, 1.15 * k / 250, t); return { all: l.glow + b.all + l.svg + b.aL.bareHand, glow: l.glow, b }; };
function s26(t, x) {
  const c = x.cue, tk = x.talk("L23", t), f = x.framing, op = (r) => ss(clamp((t - c.open26[0] - .16 * (4 - r)) / .55)), side = (r, i, X, g) => ({ yaw: -g * lerp(20, 104, op(r)), look: [-g * .4, 0], expr: "friendlyD" });
  if (f === "A") { const d = go(t, c.open26[0], .9), k0 = 40, B = d > .15 ? boyAt(t, x, 540, 758, k0, { shadow: 1 }) : null, E = P.elin({ x: 330, y: 1330, k: 330, t, back: 1, dir: .1, legs: false, bare: true, armL: null, armR: null, head: { yaw: 196, expr: "sees" } });
    return mv(x, [540, 960, 1.05], [545, 900, 1.42], S.aisle({ t, door: d, shut: (r) => 1 - op(r), head: side, far: B ? glow(540, 860, 260, "#ffb350", .4) + B.all : "" }) + E.all); }
  if (f === "B") { const B = boyAt(t, x, 540, 800, 150, {}); return mv(x, [540, 960, 1.02], [540, 945, 1.12], bg(S.aisle({ t, door: 1, shut: () => 0, head: side, rowsZ: [7.6, 6.2, 5.0] }), [540, 830, 2.35]) + glow(540, 1340, 420, "#ffb350", .35) + soft(`<ellipse cx="540" cy="${R1(800 + 3.72 * 150)}" rx="110" ry="16" fill="#02060c" opacity=".7"/>`, 8) + B.all + puff(B.b, 150, t, 0) + S.flakes(t, 26, .7)); }
  const l = go(t, c.lift26, .45), B = boyAt(t, x, 560, 830, 330, { lift: l, head: { yaw: -4, pitch: -3, roll: 5 * l, look: [-.1, -.1], expr: tk > .02 || t > x.at("L23") ? "asksB" : "sleepyB", talk: tk, blink: pulse(t, x.f0 + .15, .2) } });
  return mv(x, [540, 960, 1.04], [545, 950, 1.14], bg(S.aisle({ t, door: 1, shut: () => 0, head: side, rowsZ: [7.6, 6.2, 5.0] }), [540, 800, 3.2], { blur: 3 }) + dark(560, 900, 900, .25) + B.all + puff(B.b, 330, t, 6) + S.flakes(t, 22, .8));
}
// ---------- 27: her hand on his mouth, too late
function s27(t, x) {
  const c = x.cue, u = go(t, c.hand27, .22), sh = go(t, c.shut27, .3), B = P.boy({ x: 372, y: 1050, k: 300, t, dir: .2, legs: false, armL: { x: 205, y: 1590, pose: "fist", ang: 0, elbow: [168, 1430] }, head: { yaw: 10, roll: -3, pitch: -7, look: [.55, -.8], expr: "overHand" } }), l = P.lantern(B.at.wristL[0], B.at.wristL[1] + 58, 1.4, t), H = [lerp(668, 520, u) - 30 * Math.sin(Math.PI * u), lerp(1520, 1176, u)];
  const E = P.elin({ x: 800, y: 740 - 8 * (1 - u), k: 330, t, dir: -.5, bare: true, lean: -.08 * u, armL: { x: H[0], y: H[1], ang: lerp(12, 98, u), elbow: [lerp(700, 708, u), lerp(1290, 1330, u)], pose: "flat", mitten: false }, armR: null, head: { yaw: -26, pitch: 12, roll: -5, look: [lerp(-.5, -.8, u), .5], expr: sh > .5 ? "shutE" : "horror", blink: 0 } });
  return mv(x, [540, 960, 1.08], [530, 985, 1.2], bg(S.aisle({ t, door: 1, shut: () => 0, head: (r, i, X, g) => ({ yaw: -g * 24, look: [0, .1] }), rowsZ: [7.6, 6.2, 5.0, 4.0] }), [540, 830, 1.9], { blur: 2 }) + dark(560, 960, 1000, .3) + E.all.replace(E.armL, "") + B.all + l.glow + l.svg + B.aL.bareHand + E.armL + (t < c.hand27 + .3 ? puff(E, 330, t, -26) : ""));
}
// ---------- 28: the first picture again
function s28(t, x) {
  const c = x.cue, tk = x.talk("L24", t), up = pat(t, ...c.pat28), p = 10 * clamp((t - c.ELIN28) / 1.15), op = go(t, x.t0 + .9, .35), M = [150, 1192];
  const w = world(t, x, { head: (r, i) => ({ yaw: 20 * (hash(i * 3) - .5) }), earth: 0, names: [{ ...NAMES2[1], x: 1190 }], p, letters: [{ s: "ALMA", x: 832, y: .28, size: 62, sy: .0044, p: 12 }, ...(p > 0 ? [{ s: "ELIN", ...BX, p, curl: p < 10 }] : [])], freeA: 1.15, inga: { head: { yaw: -20, expr: "friendlyD" } }, lantern: [150, 1456, 1.02], breath: { a: .55 },
    gran: { neck: 1, armL: patHand(703, 1376, up, { ang: 8 - 6 * up }), floor: 1376, left: { x: 1180, y: 1420, ang: 4, elbow: [1190, 1175], ice: { sq: .84, up: [0, 0, 1, 1] } }, head: { yaw: -25, roll: -8 - 2 * go(t, c.pat28[0], .5), pitch: 4, look: [-.75, .25], expr: "loving", talk: tk, crack: { cheek: 1, eye: 1, hole: 1, end: 1 } } },
    elin: { x: 312, dir: .35, bare: true, armOver: 1, armL: { x: M[0] + 14, y: M[1], ang: 118, elbow: [246, 1236], pose: "fist", mitten: false }, armR: null, head: { yaw: 14, pitch: 14, look: [.35, .95], expr: op > .5 ? "looksDown" : "shutE" } }, boy: { x: 112, y: 968, k: 186, noBreath: 1, dir: .4, armL: null, armR: { x: M[0] - 22, y: M[1] + 26, ang: 200, elbow: [96, 1262], pose: "fist" }, head: { yaw: 22, pitch: -8, look: [.7, -.5], expr: "trusts" } } });
  return mv(x, [508, 935, 1.08], [516, 950, 1.13], w);
}
export function draw(n, t, x) { return [s19, s20, s21, s22, s23, s24, s25, s26, s27, s28][n - 19](t, x); }
void INK; void mix; void T; void P2; void sp; void pl; void fill; void line; void clip; void br; void tint; void breath; void shake; void strokes; void cutting; void veil; void wide; void R2;
