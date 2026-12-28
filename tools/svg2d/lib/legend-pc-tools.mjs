// Pesta, the plague child: THE BROOM (the beast), THE HAY RAKE, THEIR SHADOWS, THE SWEPT LINE. M2, 28 Dec 2026.
// ============================== USAGE ==============================
//   import * as PT from "./legend-pc-tools.mjs";      PC.mood(...) first; every part takes its colours from PC.M. All px on the 1080 x 1920 frame. Pure in (t, numbers).
// broom({ tie, foot, k, ... }) -> { back, front, svg, parts: { crown, handle, braids, grabBack }, at: { tie, tips: [[x, y]..], handle(u) -> [x, y] (u 0 tie .. 1 foot), dir } }
//   ORDER: back, the hand (P1 / M1), front. front is empty unless `grab` is used. A hand sits on at.handle(u): the handle is CROOKED, never type its point.
//   ...PP.VIEWS.X.broom gives tie, foot, k. Any direction works; turn it over (3, 25A) by moving tie / foot round the hand, nothing pops, the braids always hang.
//   open 0..1 (1)   closed bundle .. fan          claw 0..1 (0)  the ends bend over like a hand;  lean -1..1 (0): to which side (twigs UP: + = screen right; twigs DOWN: mirrored)
//   reach 0..1 (0) + floor: y + gap: px   twigs DOWN: the ends stretch to a hair above `floor` and stop. With `floor` given no finger ever passes floor - gap. gap 0 only in shot 4.
//        gap 26-34 reads as "not yet" on a phone, but only with a light line under it: gapLight({ x, y: floor, w, gap }) UNDER the broom, and under: 1 (the last bones catch the fire)
//   wide (1.25) = how far the fan reaches at the floor, in k   deep (.13) = depth of the floor under the twigs, in k (4A seen from above: .45)   len (1.85) = length of the twigs in k
//   crawl 0..1    they feel about: .15-.35 leaning in a room (every few seconds one finger lifts and taps, another one each time) | .6-1 after the stroke, one after the other
//   shiver 0..1   27A, and .3 when they are hungry      drag: [dx, dy] px = where the ends LAG (against the stroke; up to .9 k). Stroke: move tie / foot, drag = -.35 x the way of the last .15 s
//   grab: { at: [x, y] (the wrist), u 0..1, r (half the wrist, .13 k), ang (deg, where the FOREARM goes, 0 = screen right), n (5), w } the lowest fingers creep down the handle and close round it
//   braids 4 | 5 (5 = the new wheat one with the RED ribbon, only STOVE + TURN)   sway rad (braids, while she turns it)   near (auto from k 440: full detail, 150 KB; below 65 KB; k < 160: tiny, 11 KB). TURN: near: true, the new braid must be seen
//   light: [x, y] = PP fireAt (warm edge on that side; without it the edge is cold moon blue)   edge / rim: colours by hand (rim = second thin edge, e.g. PC.E.rimIce outside)   seed: keep 1 (= the same broom)
//   Settings that look right:  1 FACE0 { open 1, claw 1, lean .7 } | 2, 8 { open .75, claw .5 } | 3 SMILE tie/foot swing, open 1 -> .8, claw 1 -> .3 | 4A SWEEP { floor, gap: 0, reach: 1, deep: .45, wide 1.5, drag, crawl }
//     4B HOUSE k 105 | 10, 11 { open .7, claw .6, crawl .25 } | 14, 16, 18 { open .8, claw .9, lean towards the person, crawl .2 } | 21, 22 { open .9, claw .5, lean .5, grab } | 25A reach 0 -> .7 | 25B QUESTION { reach 0 -> 1, open .8, floor 1720, gap 28, under 1, crawl .1 }, gapLight w 1700
//   The pictures draw both tools at about 60 % of their real size (crown 1.85 k, bar .98 k); so do these. Rake: size 1.6 = real.
// rake({ tie, foot, k, turn 0..90 (round its handle), peg 0..90 (0: pegs in line with the handle, as in frame 0; 90: they stand out of the picture towards us, with turn 90 = the hay rake from the side), size, light, edge, rim }) -> { back, front "", svg, parts: { handle, head }, at: { tie, tips (6), handle(u), barEnds } }
// teeth({ cx 625, y 1560, k 900, h, gap, w, light }) -> { svg, at: { pegs, gaps, bar } }   14B, stands IN FRONT of Elsa. Both her eyes (540 +- 90) look through gaps with cx 625. stripes() goes between her and the teeth.
// stripes({ gaps, y0, y1, t, u }) -> { svg, shade, light }   the firelight through the gaps on what is BEHIND the teeth; clip it to the face / body yourself (clipPath round <g>). shade = multiply, light = screen.
// twigTips({ floor 1240, gap 22, k 900, shiver, up 0..1, t }) -> { back (light line, shadows on the boards), front (fingers, dust), svg }   27A macro. up: they are drawn up one by one, unwilling, curling.
// wristGrab({ x, y, k, u, t, r, ang, from: [x, y], n }) -> { back, front }   21B / 22: x, y = the wrist, hand between the two. ang = where the forearm goes; from = where the twigs come from (default straight above).
//     21B: u 0 -> 1 in 1.1 s; 22: u 1.   Either broom({ grab }) or wristGrab, not both.
// gapLight({ x, y, w, gap, a }) = the line of fire light under the twigs (y = floor); a 0..1.
// SHADOWS (one silhouette, two tones, multiply; put them on the wall / quilt, under people): clawShadow({ x, y, w, open 0..1, bend -1..1, t, foot: [x, y], a, ceil }) x, y, w = PP shadow; one bony hand, the longest finger bends over the ceiling's edge at y = ceil (default y - .455 w = right for QUESTION; -999 = none) | rakeShadow({ cx, y, w, u, folds, t, a }) -> { svg, at: { pegs: [{ x, tip, root }..6], bar } }
// handShadow({ x, y, s, close 0..1, t, a, foot: [x, y] }) = 25B: ONE hand you can count: palm at x, y, five thick fingers, a knuckle at every joint, that arch to the right and hang down; close bends every joint further. Lay it OVER the finished set (multiply).
//     31: y = the height of the peg TIPS at u 0; u adds -way px (way 700): keep u jerky with the scrape. cx 500, w 1180: pegs at ~20 / 213 / 406 / 598 / 790 / 983: set cx so that two pass Mom left and right.
// sweptLine({ pts, w: px | [far, near], u 0..1, t }) the line in the snow (4, 6): pts from far to near.
import * as PC from "./legend-pc-look.mjs";
import { broom, braid, bow, handleAt, windRound, drawTwig, strip, poly, line, curve, bs, add, sm } from "./folklore/cast/pc-broom.mjs";
import { rake, teeth, stick } from "./folklore/cast/pc-rake.mjs";
export { broom, braid, bow, handleAt, rake, teeth };
const { M, E, hash, lerp, clamp, mix } = PC, J = (s, a = 1) => (hash(s) * 2 - 1) * a, r1 = (v) => Math.round(v * 10) / 10;
const unitV = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
const SHADE = () => mix(M.logD ?? E.black, E.black, 0.45);

// ---------- light
export function gapLight({ x = 540, y, w = 1100, gap = 26, a = 1, seed = 2 } = {}) {
  const band = (h0, h1, v, sd) => { const T = [], B = []; for (let i = 0; i <= 12; i++) { const u = i / 12, e = Math.sin(Math.PI * u) ** 0.28, px = x - w * v / 2 + w * v * u; T.push([px, y - h0 * e + J(sd + i, 3) * e]); B.push([px, y + h1 * e + J(sd + i * 3, 3) * e]); } return curve(T.concat(B.reverse()), true, 0.8); };
  return `<g opacity="${r1(a * 10) / 10}"><g style="mix-blend-mode:screen"><path d="${band(gap * 3.6, gap * 2.6, 1.1, seed)}" fill="${E.flameO}" opacity=".2"/><path d="${band(gap * 1.9, gap * 1.4, 1, seed + 20)}" fill="${E.pool}" opacity=".36"/></g><path d="${band(gap * 0.95, gap * 0.35, 0.95, seed + 40)}" fill="${E.flame}"/><path d="${band(gap * 0.5, gap * 0.05, 0.84, seed + 60)}" fill="${E.flameL}"/></g>`;
}
export function stripes({ gaps, y0 = 560, y1 = 1500, base = 1560, from = [540, 1900], t = 0, u = 1 } = {}) {
  const fl = 1 + 0.07 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 15.7 + 1), sw = 5 * Math.sin(t * 5.3) + 3 * Math.sin(t * 11.9), X = (x, y) => x + (x - from[0]) * (base - y) / Math.max(200, from[1] + 2600 - base) + sw * (base - y) / 700, quad = (a, b, s, p = 0) => { const L = [], R = []; for (let i = 0; i <= 5; i++) { const y = lerp(y1, y0, i / 5); L.push([X(a + p, y) + J(s + i, 3), y]); R.push([X(b - p, y) + J(s + i * 3, 3), y]); } return curve(L.concat(R.reverse()), true, 0.6); };
  let sh = "", l1 = "", l2 = ""; const G = gaps;
  const bars = [[G[0][0] - 400, G[0][0]], ...G.slice(1).map((g, i) => [G[i][1], g[0]]), [G[G.length - 1][1], G[G.length - 1][1] + 400]]; bars.forEach(([a, b], i) => { sh += quad(a, b, i * 9); }); G.forEach(([a, b], i) => { l1 += quad(a, b, i * 7 + 50, 5); l2 += quad(a, b, i * 7 + 90, (b - a) * 0.2); });
  const shade = `<path d="${sh}" fill="${mix("#5c5890", "#ffffff", 1 - 0.9 * u)}" style="mix-blend-mode:multiply"/>`, light = `<g style="mix-blend-mode:screen" opacity="${r1(clamp(u * fl) * 10) / 10}"><path d="${l1}" fill="${E.flameO}" opacity=".22"/><path d="${l2}" fill="${E.pool}" opacity=".16"/></g>`;
  return { shade, light, svg: shade + light };
}

// ---------- 27A: the tips a hair above the boards
export function twigTips({ floor = 1240, gap = 22, k = 900, shiver = 0, up = 0, t = 0, n = 11, light = [100, 1300], a = 1, seed = 4 } = {}) {
  const lw = Math.max(5, k * 0.0085), list = [], edge = mix(M.twigL, E.pool, 0.5), under = mix(M.twig, E.pool, 0.85); let sh = "", back = "", front = "";
  for (let i = 0; i < n; i++) {
    const s = seed * 7 + i * 13.3, z = [0.75, 0.2, 1, 0.45, 0.85, 0.1, 0.95, 0.35, 0.7, 0.15, 0.9][i % 11], w0 = k * lerp(0.052, 0.09, z), x = -20 + 1130 * (i + 0.5 + J(s, 0.24)) / n, ui = sm(clamp(up * 1.7 - 0.7 * hash(s + 1))), dz = (1 - z) * k * 0.035;
    const H = floor + 170, slant = -k * (0.13 + 0.12 * hash(s + 2)) + (x - 540) * 0.16, side = i % 3 === 1 ? -1 : 1, cs = 0.7 + 0.6 * hash(s + 8), pull = sm(clamp((ui - 0.18) / 0.82)) * (floor + 260), curl = sm(clamp(ui / 0.5)), tr = shiver * (1 - curl), wv = (m) => Math.sin(t * (44 + 16 * hash(s + 6)) + m * 1.7 + i * 2.3) * tr;
    const S = [0, 0.3, 0.55, 0.76, 0.9, 1], P = S.map((u, j) => [x + slant * (1 - u) + side * k * [0, 0.012, 0.05, 0.028, 0.03, 0][j] * (0.7 + 0.6 * hash(s + j)) + wv(j) * [0, 0, 2, 4, 5, 6][j], floor - gap - dz - H * (1 - u) - pull - (j > 2 ? (0.5 + 0.5 * wv(j)) * tr * 5 : 0)]);
    const rot = (m, an) => { const [ox, oy] = P[m], c = Math.cos(an), q = Math.sin(an); for (let j = m + 1; j < P.length; j++) { const dx = P[j][0] - ox, dy = P[j][1] - oy; P[j] = [ox + dx * c - dy * q, oy + dx * q + dy * c]; } };
    rot(2, cs * curl * 0.2); rot(3, cs * curl * 0.42); rot(4, cs * curl * 0.62); for (const p of P) p[1] = Math.min(p[1], floor - gap - dz);
    list.push([z, drawTwig(P, [1, 0.94, 0.86, 0.7, 0.46, 0.1].map((v) => v * w0), { fill: mix(M.twigS, z < 0.4 ? M.twigD : M.twig, z < 0.4 ? 0.4 : 0.75), dark: z < 0.4 ? M.twigD : M.twigS, edge: z < 0.4 ? mix(M.twig, edge, 0.35) : edge, tip: M.twigD, ink: E.ink, lw: lw * lerp(0.75, 1, z), light, under: z < 0.4 ? null : under, det: 2, seed: s, spurs: 1, maxY: floor - gap - dz })]);
    const T = P[5], hi = floor - dz - T[1], fa = clamp(1 - hi / 520); if (fa > 0) { const q = Math.sign(T[0] - light[0]) || 1, x0 = T[0] + q * hi * 0.9, y0 = floor - dz + 3; sh += `<path d="${strip([[x0 + q * k * 0.3, y0 + k * 0.05], [x0 + q * k * 0.14, y0 + k * 0.02], [x0, y0]], w0 * 0.5 * fa)}" fill="${E.black}" opacity="${r1(fa * 6) / 10}"/>`; }
  }
  back = gapLight({ x: 520, y: floor + 2, w: 1250, gap, a: a * lerp(1, 0.7, up) }) + `<g>${sh}</g>`;
  front = list.sort((p, q) => p[0] - q[0]).map((q) => q[1]).join("");
  let d1 = "", d2 = ""; const hop = Math.max(shiver, up > 0 ? 1 - up : 0); for (let i = 0; i < 34; i++) { const T = 0.34 + 0.3 * hash(i * 3.1), x = t / T + hash(i * 5.7), c = Math.floor(x), f = x - c, dir = J(i * 2.7, 34) * hop, px = 1080 * hash(i * 7.3) + (c % 2 ? 1 - f : f) * dir, h = 82 * hash(i * 4.9 + (c % 5)) * hop, py = floor + 4 + 26 * hash(i * 1.9) - 4 * h * f * (1 - f), s = 2.6 + 4 * hash(i * 9.1), q = poly([[px - s, py], [px - s * 0.2, py - s * 0.8], [px + s, py - s * 0.2], [px + s * 0.3, py + s * 0.7]]); if (i % 3) d1 += q; else d2 += q; }
  front += `<path d="${d1}" fill="${E.flameL}"/><path d="${d2}" fill="${M.rakeL}"/>`;
  return { back: `<g>${back}</g>`, front: `<g>${front}</g>`, svg: `<g>${back}${front}</g>` };
}
export function wristGrab({ x, y, k = 540, u = 1, t = 0, r = 0.14 * k, ang = 0, from = null, n = 5, w = r * 0.36, light = null, shiver = 0, seed = 63, edge = null }) {
  const G = windRound({ at: [x, y], r, ang, from: from ?? [x, y - 2 * k], u, n, w, k, lw: Math.max(3, k * 0.0098, r * 0.05), light, edge: edge ?? (light ? mix(M.twigL, E.pool, 0.52) : mix(M.twigL, E.rimIce, 0.42)), t, seed, det: 2, shiver }); return { back: `<g>${G.back}</g>`, front: `<g>${G.front}</g>` };
}

// ---------- shadows: one silhouette in two tones
const tones = (d, a, col, soft, tr = "") => `<g ${tr} style="mix-blend-mode:multiply"><g opacity="${r1(a * 3.5) / 10}"><path d="${d}" fill="${col}" stroke="${col}" stroke-width="${r1(soft)}" stroke-linejoin="round"/></g><g opacity="${r1(a * 6.5) / 10}"><path d="${d}" fill="${col}"/></g></g>`;
// one bony hand: a wide wrist from below, a palm, five long crooked fingers that arch over the people; the longest one climbs on over the edge of the ceiling (ceil: its y)
const FING = [ // root on the palm [x, y], first angle (deg from up, + = the way it bends), the bend at each knuckle, length, width: thumb, then from the lowest to the longest
  { r: [0.05, 0.08], a: 104, k: [30, 34, 30], L: 0.4, w: 0.058 }, { r: [0.08, 0.02], a: 72, k: [34, 42, 36], L: 0.64, w: 0.06 }, { r: [0.06, -0.04], a: 50, k: [32, 42, 44], L: 0.88, w: 0.064 }, { r: [0.0, -0.07], a: 26, k: [36, 42, 46], L: 1.1, w: 0.062 }, { r: [-0.055, -0.03], a: -8, k: [30, 52, 62], L: 1.26, w: 0.055 }];
export function clawShadow({ x, y, w, open = 1, bend = 0.75, t = 0, a = 1, foot = null, seed = 6, col = null, ceil = y - 0.455 * w } = {}) {
  const o = sm(open), q = bend < 0 ? -1 : 1, am = 0.55 + 0.6 * Math.min(1, Math.abs(bend)), C = [x - q * 0.27 * w, y + 0.1 * w], ft = foot ?? [x - q * 1.05 * w, y + 2.4 * w], put = (u, v) => [C[0] + q * u * w, C[1] + v * w];
  // over the edge of the ceiling it runs on towards us: the way changes there
  const fold = (p) => { const h = Math.max(0, ceil - p[1]); return h ? [p[0] + q * h * 0.95, ceil - h * 0.3] : p; };
  let d = ""; FING.forEach((f, i) => {
    const br = Math.sin(t * 0.9 + i * 1.3) * 2.2 + Math.sin(t * 2.3 + i * 2.1) * 0.8, L = f.L * lerp(0.5, 1, o), seg = [0.36, 0.27, 0.21, 0.16], P = [], S = []; let an = lerp(f.a * 0.45 + 8, f.a, o), c = f.r.slice();
    // each bone almost straight, a swollen knuckle between two, a thin crooked end
    seg.forEach((g, j) => { if (j) an += f.k[j - 1] * am * lerp(1.5, 1, o) + br * (0.5 + 0.4 * j); const m = 4, l = L * g; for (let e = 0; e < m; e++) { const u = e / m, r = (an + (j ? -7 : 5) * Math.sin(Math.PI * u) * 1.2) * Math.PI / 180; P.push(c.slice()); S.push(f.w * [1, 0.86, 0.68, 0.46][j] * (e === 0 ? (j ? 1.3 : 1.6) : e === 1 ? (j ? 0.86 : 1.15) : e === 2 ? 0.68 : j === 3 ? 0.45 : 0.86)); c = [c[0] + Math.sin(r) * l / m, c[1] - Math.cos(r) * l / m]; } }); P.push(c);
    const Q = P.map((p) => fold(put(p[0], p[1]))), n = Q.length - 1, l = [], r = []; for (let j = 0; j < n; j++) { const A = Q[Math.max(0, j - 1)], B = Q[j + 1], D = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, h = S[j] * w / 2; l.push([Q[j][0] - (B[1] - A[1]) / D * h, Q[j][1] + (B[0] - A[0]) / D * h]); r.push([Q[j][0] + (B[1] - A[1]) / D * h, Q[j][1] - (B[0] - A[0]) / D * h]); } d += bs(l.concat([Q[n]]), r.reverse()); });
  // palm, wrist and forearm: bony, wide, from below. Same winding as the fingers
  const B0 = put(-0.07, 0.16), dw = unitV([ft[0] - B0[0], ft[1] - B0[1]]), nw = [dw[1], -dw[0]], arm = (u, h) => { const p = [lerp(B0[0], ft[0], u), lerp(B0[1], ft[1], u)]; return [p[0] + nw[0] * h * w, p[1] + nw[1] * h * w]; };
  const right = [put(0.1, 0.0), put(0.105, 0.07), put(0.05, 0.12), arm(0.03, 0.068 * q), arm(0.08, 0.052 * q), arm(0.22, 0.078 * q), arm(1, 0.2 * q)], left = [arm(1, -0.2 * q), arm(0.22, -0.082 * q), arm(0.08, -0.058 * q), arm(0.035, -0.085 * q), put(-0.12, 0.1), put(-0.118, 0.02), put(-0.085, -0.055), put(-0.0, -0.09), put(0.07, -0.065)];
  const palm = [...right, ...left], ar = palm.reduce((v, p, i) => { const n = palm[(i + 1) % palm.length]; return v + p[0] * n[1] - n[0] * p[1]; }, 0); d += curve(ar < 0 ? palm : palm.slice().reverse(), true, 0.9);
  return `<g>${tones(d, a, col ?? mix(SHADE(), "#584880", 0.25), w * 0.02)}</g>`;
}
const HAND = [ // the joints from the palm to the tip, px at s 1 round the palm (close 1), the width at the root
  { P: [[46, 40], [136, 58], [184, 124], [184, 214]], w: 70 }, { P: [[62, -4], [168, -52], [254, 36], [264, 172]], w: 72 }, { P: [[46, -54], [164, -156], [316, -112], [374, 74]], w: 72 }, { P: [[12, -84], [116, -250], [346, -240], [466, 18]], w: 70 }, { P: [[-38, -82], [-12, -272], [214, -362], [572, -130]], w: 62 }];
export function handShadow({ x = 500, y = 384, s = 1, close = 1, t = 0, a = 1, foot = [395, 1150], col = null } = {}) {
  if (a <= 0.01) return ""; const D = [], c = clamp(close), Q = (p) => [x + p[0] * s, y + p[1] * s];
  HAND.forEach((f, i) => {
    let an = 0, p = f.P[0].slice(); const J0 = [p.slice()], br = Math.sin(t * 0.8 + i * 1.4) * 0.9; for (let j = 1; j < 4; j++) { const dx = f.P[j][0] - f.P[j - 1][0], dy = f.P[j][1] - f.P[j - 1][1]; an += (-(1 - c) * [5, 15, 19][j - 1] + br) * Math.PI / 180; p = [p[0] + dx * Math.cos(an) - dy * Math.sin(an), p[1] + dx * Math.sin(an) + dy * Math.cos(an)]; J0.push(p.slice()); }
    const C = [], W = []; for (let j = 0; j < 3; j++) for (const [u, w] of [[0, j ? 1.24 : 1.1], [0.16, j ? 1.08 : 1], [0.42, 0.8], [0.7, 0.82], [0.88, 0.96]]) { if (j === 2 && u > 0.8) continue; const A = J0[j], B = J0[j + 1], bow = (j === 1 ? 7 : -5) * Math.sin(Math.PI * u), l = Math.hypot(B[0] - A[0], B[1] - A[1]); C.push([A[0] + (B[0] - A[0]) * u + (B[1] - A[1]) / l * bow, A[1] + (B[1] - A[1]) * u - (B[0] - A[0]) / l * bow]); W.push(f.w * [1, 0.86, 0.66][j] * w * (j === 2 ? 1 - 0.5 * u : 1) / 2); }
    const L = [], R = [], n = C.length, T = J0[3]; for (let j = 0; j < n; j++) { const A = C[Math.max(0, j - 1)], B = C[j + 1] ?? T, l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; L.push(Q([C[j][0] - (B[1] - A[1]) / l * W[j], C[j][1] + (B[0] - A[0]) / l * W[j]])); R.push(Q([C[j][0] + (B[1] - A[1]) / l * W[j], C[j][1] - (B[0] - A[0]) / l * W[j]])); } D.push(curve([...L, Q(T), ...R.reverse()], true, 0.85)); });
  // the palm with its ball of the thumb, a bony wrist, the forearm down to the broom
  const F = [foot[0], foot[1]]; D.push(curve([[70, -18], [92, 24], [84, 66], [52, 92], [16, 120], [10, 152]].map(Q).concat([[F[0] + 95 * s, F[1]], [F[0] - 95 * s, F[1]]], [[-74, 152], [-66, 116], [-88, 60], [-90, -10], [-74, -78], [-38, -112], [16, -112], [52, -78]].map(Q)), true, 0.85));
  const k = col ?? mix(SHADE(), "#2a1840", 0.4), ps = D.map((d) => `<path d="${d}"/>`).join("");
  return `<g style="mix-blend-mode:multiply" fill="${k}"><g opacity="${r1(a * 3) / 10}" stroke="${k}" stroke-width="${r1(9 * s)}" stroke-linejoin="round">${ps}</g><g opacity="${r1(a * 7.6) / 10}">${ps}</g></g>`;
}
export function rakeShadow({ cx = 500, y = 1500, w = 1180, u = 0, way = 700, folds = 1, t = 0, a = 1, foot = 2100, col = null } = {}) {
  const Y = y - u * way, gap = w / 6, pw = w * 0.036, pl = w * 0.3, by = Y + pl, fx = (X, Q) => folds * (7 * Math.sin(Q / 88 + X / 260) + 2.5 * Math.sin(Q / 37 + X / 90 + 1)), fy = (X, Q) => folds * (9 * Math.sin(X / 118 + Q / 260) + 3 * Math.sin(X / 47 + 2)), P = (X, Q) => [X + fx(X, Q), Q + fy(X, Q)], pegs = []; let d = "";
  const col1 = (x0, x1, y0, y1, w0, w1) => { const L = [], R = [], n = Math.max(4, Math.round(Math.abs(y1 - y0) / 34)); for (let i = 0; i <= n; i++) { const v = i / n, X = lerp(x0, x1, v), Q = lerp(y0, y1, v), h = lerp(w0, w1, v) / 2; L.push(P(X - h, Q)); R.push(P(X + h, Q)); } const e = P(x1, y1 - Math.sign(y0 - y1) * w1 * 0.45); return curve([...L, e, ...R.reverse()], true, 0.8); };
  for (let i = 0; i < 6; i++) { const x = cx + (i - 2.5) * gap * 0.98, l = pl * [1, 0.96, 1.03, 0.85, 1, 0.98][i], tipx = x + J(i + 3, 5); d += col1(x, tipx, by + 10, by - l, pw * 1.12, pw * 0.92); const T = P(tipx, by - l); pegs.push({ x: T[0], tip: T[1], root: by, w: pw }); }
  const B = [], C = [], n = 30, th = w * 0.075; for (let i = 0; i <= n; i++) { const X = cx - w / 2 - 8 + (w + 16) * i / n; B.push(P(X, by)); C.push(P(X, by + th)); } d += curve(B.concat(C.reverse()), true, 0.8); d += col1(cx + 30, cx, Math.max(foot, by + 300), by + th * 0.5, w * 0.075, w * 0.06);
  return { svg: `<g>${tones(d, a, col ?? mix(SHADE(), "#3c4078", 0.35), w * 0.012)}</g>`, at: { pegs, bar: [by, by + th] } };
}

// ---------- the swept line in the snow
export function sweptLine({ pts, w = 120, u = 1, t = 0, seed = 8 } = {}) {
  const [wa, wb] = Array.isArray(w) ? w : [w, w], F = 48, C = []; const G = (i) => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i <= F * u + 1e-6; i++) { const q = i / F * (pts.length - 1), j = Math.min(pts.length - 2, Math.floor(q)), v = q - j, [a, b, c, d] = [G(j - 1), G(j), G(j + 1), G(j + 2)]; C.push([0, 1].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * v + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * v * v + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * v * v * v))); } if (C.length < 3) return "";
  const n = C.length - 1, nr = C.map((_, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), wd = (i) => lerp(wa, wb, i / F) / 2 * Math.min(1, 0.5 + 0.17 * i, 0.55 + 0.15 * (n - i)), at = (i, v) => add(C[i], nr[i], v * wd(i)), side = (v, j) => C.map((_, i) => at(i, v + J(seed + i * 2.3 + j, 0.07)));
  let s = `<path d="${curve(side(1.12, 1).concat(side(-1.12, 40).reverse()), true, 0.8)}" fill="${mix(M.snow, M.snowD, 0.45)}"/><path d="${curve(side(0.86, 3).concat(side(0.1, 9).reverse()), true, 0.8)}" fill="${mix(M.snow, M.snowD, 0.75)}"/>`, a = "", b = "";
  for (let q = 0; q < 18; q++) { const v = -0.94 + 1.88 * (q + 0.5 + J(seed + q, 0.4)) / 18; let i = Math.floor(hash(seed + q * 3.3) * 5); while (i < n - 2) { const l = 5 + Math.floor(hash(seed + q * 7 + i) * 16), e = Math.min(n, i + l), P = []; for (let j = i; j <= e; j += 3) P.push(at(j, v + 0.03 * Math.sin(j * 0.8 + q))); if (P.length > 1) { const ww = wd((i + e) >> 1) * 0.066, h = P.length - 1, L = P.map((p, j) => add(p, nr[Math.min(n, i + j * 3)], ww * Math.sin(Math.PI * (j + 0.15) / (h + 0.3)))), R = P.map((p, j) => add(p, nr[Math.min(n, i + j * 3)], -ww * Math.sin(Math.PI * (j + 0.15) / (h + 0.3)))).reverse(); if (q % 3 === 1) b += poly(L.concat(R)); else a += poly(L.concat(R)); } i = e + 1 + Math.floor(hash(seed + q + i) * 3); } }
  s += `<path d="${a}" fill="${M.snowD}"/><path d="${b}" fill="${mix(M.snow, M.snowL, 0.6)}"/>`;
  // snow thrown up at both edges: hand-cut lumps, dark foot, light crown
  for (const q of [-1, 1]) {
    const len = [0]; for (let i = 1; i <= n; i++) len.push(len[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); let d = "", l = "", o = "", p = 0, j = 0, m = 0; const E1 = [], E2 = [], E3 = [];
    while (p < len[n] && m < 90) { while (j < n - 1 && len[j + 1] < p) j++; const v = (p - len[j]) / (len[j + 1] - len[j] || 1), W = lerp(wd(j), wd(j + 1), v), big = hash(seed + m * 5.1 + q) ** 1.8, r = W * (0.07 + 0.2 * big), c = add(add(C[j], [C[j + 1][0] - C[j][0], C[j + 1][1] - C[j][1]], v), nr[j], q * W * (1.1 + 0.05 * J(seed + m * 3 + q))), P2 = (h) => add(c, nr[j], q * h);
      E1.push(add(c, nr[j], -q * W * (0.05 + 0.05 * hash(m)))); E2.push(P2(r * 1.5 + W * 0.05)); E3.push(P2(r * 0.8));
      if (big > 0.42 && W > 16) { const bl = (sc, dx, dy) => curve(Array.from({ length: 7 }, (_, i) => { const an = i / 7 * 6.283, rr = r * sc * (1 + J(seed + m * 7 + i + q, 0.24)); const e = P2(r * 0.9 + W * 0.22 * hash(m + 5)); return [e[0] + dx * r + Math.cos(an) * rr * 1.15, e[1] + dy * r + Math.sin(an) * rr * 0.7]; }), true, 0.95); o += bl(0.8, 0.1, 0.24); d += bl(0.72, 0, 0); l += bl(0.42, -0.08, -0.2); }
      p += Math.max(12, W * (0.17 + 0.2 * hash(seed + m * 2.7))); m++; }
    if (E1.length < 3) continue; const ring = (a, b) => curve(a.concat(b.slice().reverse()), true, 0.8);
    s += `<path d="${ring(E1.map((c) => add(c, [0, 1], wb * 0.012)), E2.map((c, i) => add(c, [0, 1], wb * 0.035)))}${o}" fill="${M.snowD}"/><path d="${ring(E1, E2)}${d}" fill="${mix(M.snow, M.snowL, 0.35)}"/><path d="${ring(E1.map((c, i) => add(c, [E3[i][0] - c[0], E3[i][1] - c[1]], 0.3)), E3)}${l}" fill="${M.snowL}"/>`;
  }
  let g = ""; for (let i = 0; i < 26; i++) { const j = Math.floor(hash(seed + i * 9.1) * n), p = at(j, J(seed + i * 4.3, 2.1)), r = wd(j) * 0.035 + 1, dx = 5 * Math.sin(t * 0.9 + i) * wd(j) / 80; g += poly([[p[0] + dx - r, p[1]], [p[0] + dx, p[1] - r], [p[0] + dx + r, p[1]], [p[0] + dx, p[1] + r]]); } return `<g>${s}<path d="${g}" fill="${M.snowL}"/></g>`;
}
