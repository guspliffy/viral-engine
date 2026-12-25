// The coin game (Kokkuri-san): ALL CLOSE-UP HANDS (H1, 25 Dec 2026). Truth: DESIGN.md "Hands", keys p3 p5 p5b-fix p6. One smooth silhouette, short rounded fingers, a clear thumb; no nails, no knuckles, no lines inside.
// ============================== USAGE ==============================
//   import * as KH from "./folklore/cast/ko-hands.mjs";     KL.resetIds(), KL.mood() first. Every function returns { svg, at }, pure in (state, t). Every arm brings its own sleeve, cuff, cast shadow and gate log.
//   DRAW ORDER: room.back, people, room.table, KC.paper, KC.coin, THESE HANDS, room.front, room.light. In COIN draw the black finger AFTER room.light if it looks brown (fingers5 returns the parts).
//   topArms("TOP" | "TOPWIDE", { coin: [u, v], lag: [u, v] = where the coin was 2 frames ago (wrists trail behind, hands turn, sleeves stretch; default = coin), pull 0..1 (11B, 12A: arms flat and straight, sleeves slid back), wax 0..1 (on the two fingertips),
//        cool 0..1, hot: true (red tips, glossy wax), mio | yui: { tip: [dx, dy] (place on the coin, coin units), press 0..1, tremble px, ang (deg the finger points), root: [x, y] (where the sleeve comes from), back }, t })
//        -> { svg, shadow, arms, at: { mio, yui: { tip, wrist, cuff } } }.   Shots 3, 10 (insert), 11B, 12A, 15, 20.   11B / 12A: the coin stops at KC.RAM, not at KP.SPOT.candle.   Heads of TOPWIDE go OVER it.
//   fingers5({ black 0..1 (unfolds from above, joint by joint; 1 = lies on the coin), push 0..1 (YUI's tip to the edge, her finger bends back), back 0..1 (she gets it on again), lean 0..1 (it leans harder), tremble 0..1, dip px (the same as KC.coin's dip), t })
//        view COIN, coin at KP.SPOT.yes.   -> { svg, behind (Yui's arm + shadows), black, mio, at }.   Orange sleeve = LEFT, in front of her body; K1's Yui in COIN needs NO forearm. The black finger passes right of her face (x > 760 at eye height).
//        5a: black = t / .3, push from .36 to .8.  5b: lean 1 on "first", back 1 within .15 s on "belongs to it".
//   braidGrab({ out 0..1, close 0..1, yank 0..1, tremble, badge: false | fn, t })     view BRAID over C1's fur. 6A: out 0-.3 s, close .28-.45, yank .47-.67.   -> at.grip, at.badge.  Badge = C1's drawing.
//   waxFinger({ slide 0..1 (1 = only the very end of the tip on the rim), tremble 0..1, hot, wax, cool, t })     view WAX, DRAWS THE COIN ITSELF (no KC.coin). 22: slide .1-1.5 s, tremble from 1.3. 25A: slide 1.
//   handAtUs({ u 0..1, shoulder: [x, y], from: [x, y], t })     view YUIGRAB: her free hand, palm to us; u 1 = fills the picture. Draw after everything, sleeve and cuff are in it.
//   sleeveGrip({ at: [x, y] (middle of the forearm), r (its half thickness), ang (its direction, deg), side 1 | -1 (the fingers come from its upper / lower side at ang 0), u 0..1, t })     four black fingers one after the other, out of the dark. u 1 at .5 s.
//   PARTS: armTo({ who "mio" | "yui", tip, ang, k, ky, from, via, light: [x, y], bend, press, back, hot, shadow: [dx, dy, op] })  one arm with a pointing hand anywhere.   pointHand, sleeve, tipWax, braidDraw
//   Look and timings: ko-hands-proof.mjs MOVES (each shot's calls, copy them).   Weight: topArms 35 KB, fingers5 60, braidGrab 75, waxFinger 35, handAtUs 30, sleeveGrip 60.
import * as KL from "../../legend-ko-look.mjs";
import * as KP from "../../legend-ko-plan.mjs";
import * as KC from "../../legend-ko-coin.mjs";
import { logArm, logHand } from "../../limbs.mjs";
import { badge as badgeOf } from "./kokkuri-things.mjs";
import { ribbon, form, strokeIn, lineAlong, bandD, blackFinger, foldPts, path, sample, f1, ss, l2 } from "./ko-finger.mjs";
const { M, E, clamp, lerp, mix, hash } = KL, D = Math.PI / 180, WD = 1180;
const pol = (p, a, l) => [p[0] + Math.cos(a * D) * l, p[1] + Math.sin(a * D) * l], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const skinOf = (who) => who === "mio" ? { f: M.mskin, s: M.mskinS, l: M.mskinL, b: M.mblush } : who === "yui" ? { f: M.yskin, s: M.yskinS, l: M.yskinL, b: M.yblush } : { f: M.ghand, s: M.ghandS, l: M.ghandL, b: M.ghandS };
const shake = (t, a, s = 0) => [a * (Math.sin(t * 47 + s) * 0.6 + Math.sin(t * 83 + s * 2) * 0.4), a * (Math.sin(t * 59 + s * 3) * 0.6 + Math.sin(t * 97 + s) * 0.4)];

// ---------- THE POINTING HAND. x 0 = wrist .. 1 = the very tip of the finger, the finger lies on y 0; -y = the thumb's side (a right hand seen from above). [x, y, 1] = a cut corner
const POINT = [[-0.12, -0.115], [0.02, -0.12], [0.16, -0.185], [0.29, -0.285], [0.4, -0.345], [0.5, -0.34], [0.55, -0.28], [0.52, -0.21], [0.47, -0.155], [0.48, -0.095, 1], [0.62, -0.09], [0.78, -0.083], [0.92, -0.08], [0.985, -0.045], [1, 0], [0.985, 0.047], [0.92, 0.08], [0.78, 0.086], [0.665, 0.095, 1], [0.715, 0.125], [0.725, 0.19], [0.665, 0.24], [0.64, 0.242, 1], [0.67, 0.275], [0.665, 0.335], [0.6, 0.372], [0.565, 0.37, 1], [0.575, 0.41], [0.54, 0.455], [0.45, 0.455], [0.32, 0.405], [0.18, 0.335], [0.02, 0.295], [-0.12, 0.29]];
export const WRIST_Y = 0.0875;      // the middle of the wrist lies this far beside the finger's line (units of ky)
// { who, tip: [x, y], ang (deg: where the finger points), k (px wrist .. tip), ky (px per unit across, default k), side 1 = right hand from above, bend (the finger gives way: + toward the thumb), press 0..1, light: [x, y] (screen direction the light comes from), hot 0..1 (reddened tip) }
export function pointHand(o) {
  const { who, tip, ang, k, ky = o.k, side = 1, bend = 0, press = 0, light = [-0.7, -0.7], hot = 0 } = o, C = skinOf(who), c = Math.cos(ang * D), s = Math.sin(ang * D), thumb = o.thumb ?? 0;
  const T = ([x, y, q]) => { const u = clamp((x - 0.5) / 0.5), b = -bend * Math.sin(Math.PI * u) * 0.1; let yy = y; if (press && x > 0.8) yy *= 1 + 0.09 * press * ss(0.8, 0.97, x); if (thumb && y < -0.13 && x > 0.1 && x < 0.58) { yy = y + (thumb * 0.07) * ss(0.13, 0.33, -y); } const X = (x - 1) * k, Y = (yy + b) * ky * side, r = [tip[0] + X * c - Y * s, tip[1] + X * s + Y * c]; return q ? [...r, 1] : r; };
  const w = o.ink ?? Math.max(3.5, ky * 0.0125), P = POINT.map(T), d = path(P), m = ky * 0.05, id = KL.uid("t");
  let ins = strokeIn([[0.6, -0.03], [0.76, -0.035], [0.93, -0.03]].map(T), ky * 0.042, { col: C.l, a: 0.3, b: 0.4 }) + strokeIn([[0.24, -0.2], [0.36, -0.275], [0.47, -0.28]].map(T), ky * 0.045, { col: C.l, a: 0.4, b: 0.5 });
  ins = `<path d="${path([[0.1, 0.0], [0.3, -0.06], [0.5, -0.02], [0.57, 0.08], [0.5, 0.2], [0.33, 0.24], [0.14, 0.18]].map(T))}" fill="${mix(C.f, C.l, 0.45)}" opacity=".7"/>` + ins;
  ins += `<path d="${path([[0.66, 0.1], [0.74, 0.12], [0.75, 0.2], [0.7, 0.26], [0.69, 0.34], [0.6, 0.4], [0.58, 0.47], [0.44, 0.48], [0.52, 0.42], [0.545, 0.36], [0.61, 0.32], [0.62, 0.24], [0.665, 0.19]].map(T))}" fill="${C.s}" opacity=".55"/>`;      // the curled fingers turn away: one soft step of shadow, no lines
  ins += `<path d="${path([[0.86, -0.12], [1.05, -0.1], [1.05, 0.1], [0.86, 0.12], [0.905, 0.04], [0.9, -0.05]].map(T))}" fill="${C.b}" opacity="${f1((0.28 + 0.5 * hot) * 10) / 10}"/>`;
  if (o.cuffShade !== 0) ins += `<path d="${path([[-0.2, -0.2], [0.02, -0.2], [0.06, 0.05], [0.03, 0.36], [-0.2, 0.36]].map(T))}" fill="${C.s}"/>`;
  const wrist = T([0, WRIST_Y]);
  return { svg: form(d, C.f, C.s, w, { mv: [light[0] * m, light[1] * m], inside: ins }), d, at: { tip, wrist, T: (x, y) => T([x, y]), dir: ang, half: 0.205 * ky } };
}
const wristOf = (tip, ang, k, ky, side = 1) => { const c = Math.cos(ang * D), s = Math.sin(ang * D), X = -k, Y = WRIST_Y * ky * side; return [tip[0] + X * c - Y * s, tip[1] + X * s + Y * c]; };

// ---------- the sleeves. Everything on the cloth hangs on its distance from the cuff, so the pattern goes with the hand
function rabbitDef(id, lod) { const e = (x, y, a, b, r) => `M${f1(x)} ${f1(y)}m${f1(-a * Math.cos(r))} ${f1(-a * Math.sin(r))}a${f1(a)} ${f1(b)} ${f1(r / D)} 1 0 ${f1(2 * a * Math.cos(r))} ${f1(2 * a * Math.sin(r))}a${f1(a)} ${f1(b)} ${f1(r / D)} 1 0 ${f1(-2 * a * Math.cos(r))} ${f1(-2 * a * Math.sin(r))}z`;
  return `<g id="${id}"><path d="M-27 22C-33 6 -25 -8 -16 -12C-24 -30 -26 -50 -17 -54C-7 -56 -3 -36 -4 -15C-1 -16 2 -16 4 -15C4 -36 9 -57 19 -54C28 -50 24 -29 16 -11C26 -6 32 8 27 23C22 37 -21 37 -27 22Z" fill="${M.rab}"/><path d="M-27 22C-31 11 -29 3 -25 -4C-22 14 -10 26 14 31C-2 36 -23 33 -27 22Z" fill="${M.rabS}"/>` + (lod ? `<path d="M-15 -46C-18 -38 -14 -24 -11 -19M17 -46C20 -38 15 -24 11 -19" stroke="${M.rabS}" stroke-width="5" stroke-linecap="round" fill="none"/><path d="${e(-10, 8, 3.4, 4.2, 0)}${e(12, 8, 3.4, 4.2, 0)}" fill="${M.ink}"/><path d="M-3 17L4 17M0 17V21M-5 24Q0 21 6 24" stroke="${M.ink}" stroke-width="2.6" stroke-linecap="round" fill="none"/>` : "") + `</g>`; }
// { who, from, via (optional), to (wrist), k (px of its hand across), h0 (half width at the root, units of k), back (the cuff has slid up the arm, units of k), t }  -> { svg, at }
export function sleeve(o) {
  const { who, from, to, k, back = 0, light = [-0.7, -0.7] } = o, h1 = (o.h1 ?? (who === "mio" ? 0.29 : 0.25)) * k, h0 = (o.h0 ?? 0.37) * k, via = o.via, P0 = via ? [from, l2(from, via, 0.5), via, to] : [from, l2(from, to, 0.5), to];
  const RR = ribbon(P0, () => h1, { st: 8, N: 24 }), sEnd = 1 - back * k / RR.len, C = [0, 0.25, 0.5, 0.75, 1].map((u) => RR.at(u * sEnd, 0)), len = RR.len * sEnd, cl = (who === "mio" ? 0.33 : 0.34) * k, w = Math.max(3.5, k * 0.013);
  const H = (s) => { const d = (1 - s) * len, u = clamp((d - cl * 0.8) / (k * 0.9)); let v = lerp(h1 * 1.02, h0, ss(0, 1, u)); if (who === "yui") v = d < cl ? h1 * (0.97 + 0.05 * Math.sin(d / cl * 3)) : lerp(h1 * 1.02, h0 * 1.02, ss(0, 0.32 * k, d - cl)); else if (d < cl) v = h1 * (1.03 + 0.05 * (1 - d / cl)); return v * (1 + 0.02 * Math.sin(d / k * 9 + 1)); };
  const R = ribbon(C, H, { st: 6, N: 36 }), S = (d) => 1 - d / len, bul = 0.055 * k;
  const endArc = (d, k1 = 1, n = 6, f = 1) => Array.from({ length: n + 1 }, (_, i) => { const q = lerp(-1, 1, i / n) * k1, p = R.at(S(d), q), a = R.ang(S(d)), e = bul * (1 - q * q) * f; return [p[0] + Math.cos(a) * e, p[1] + Math.sin(a) * e]; });
  const outl = (d0, n) => { const L = [], Q = []; for (let i = 0; i < n; i++) { const s = lerp(0, S(d0), i / (n - 1)); L.push(R.at(s, -1)); Q.push(R.at(s, 1)); } return { L, Q }; };
  const mv = [light[0] * k * 0.05, light[1] * k * 0.05]; let s = "";
  const far = R.at(0.5, 1), near = R.at(0.5, -1), sq = (far[0] - near[0]) * light[0] + (far[1] - near[1]) * light[1] > 0 ? -1 : 1;      // q sign of the shadow side
  if (who === "mio") {
    const { L, Q } = outl(0, 12), id = KL.uid("r"), lod = k > 260, rs = k * 0.0021; let ins = "";
    ins += `<path d="${bandD(R, 0, 1, () => sq * 1.3, (u) => sq * (0.62 + 0.1 * Math.sin(u * 13)), 8)}" fill="${M.pyjS}"/>` + `<path d="${bandD(R, 0, 1, () => -sq * 0.9, (u) => -sq * (0.55 + 0.08 * Math.sin(u * 9 + 2)), 8)}" fill="${M.pyjL}" opacity=".45"/>`;
    const sp = 0.3 * k; for (let r = 0; r * sp * 0.92 + 0.15 * k < len + 40 && r < 14; r++) { const d = r * sp * 0.92 + 0.155 * k + (r ? 0.05 * k : 0); (r % 2 ? [-0.62, 0.42] : [-0.12, 0.88, -1.02]).forEach((q, i) => { const p = R.at(S(d), q), f = Math.sqrt(Math.max(0.12, 1 - q * q * 0.8)); ins += `<use href="#${id}" transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${f1(R.ang(S(d)) / D - 90 + (hash(r * 3 + i) - 0.5) * 16)}) scale(${f1(rs * f * 100) / 100} ${f1(rs * 100) / 100})"/>`; const e = R.at(S(d + sp * 0.42), q + 0.36); ins += `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="${f1(k * 0.012)}" fill="${M.rab}"/>`; }); }
    // folds
    for (const [d, a, b, e] of [[cl + 0.1 * k, sq * 0.98, sq * 0.1, 0.16], [cl + 0.42 * k, sq * 0.98, sq * 0.3, 0.2], [cl + 0.3 * k, -sq * 0.98, -sq * 0.4, 0.14], [cl + 0.95 * k, sq * 0.98, -sq * 0.1, 0.24]]) if (d + e * k < len) ins += strokeIn([R.at(S(d), a), R.at(S(d + e * k * 0.3), lerp(a, b, 0.5)), R.at(S(d + e * k), b)], k * 0.05, { col: M.pyjS, a: 0.1, b: 0.8 }) + strokeIn([R.at(S(d), a), R.at(S(d + e * k * 0.3), lerp(a, b, 0.45)), R.at(S(d + e * k * 0.8), lerp(a, b, 0.8))], w * 0.8, { col: E.ink, a: 0.05, b: 0.8 });
    const lid = endArc(cl, 1.12, 6, 0.8); ins += `<path d="${path([...lid.map((p) => pol(p, R.ang(S(cl)) / D, k * 0.05)), ...lid.slice().reverse()])}" fill="${M.pyjS}"/>` + strokeIn(lid, w * 3.6, { col: E.ink, a: 0, b: 0 }) + strokeIn(lid, w * 2.2, { col: M.pipe, a: 0, b: 0 });
    s = `<defs>${rabbitDef(id, lod)}</defs>` + form(path([...L, ...endArc(0, 1).slice(1, -1), ...Q.reverse()]), null, M.pyj, w, { inside: ins }) + strokeIn(endArc(0.022 * k, 0.99), w * 0.9, { col: M.pyjS, a: 0, b: 0 });
  } else {
    const { L, Q } = outl(cl * 0.82, 12), id = KL.uid("k"), p0 = R.at(S(cl), 0), u = f1(k * 0.052), h = (v) => f1(k * 0.052 * v); let ins = `<path d="${bandD(R, 0, 1, () => -sq * 1.3, (v) => -sq * (0.5 + 0.1 * Math.sin(v * 8)), 8)}" fill="${M.cardL}" opacity=".55"/><path d="${bandD(R, 0, 1, () => sq * 1.3, (v) => sq * (0.55 + 0.1 * Math.sin(v * 11)), 8)}" fill="${M.cardS}"/>`;
    ins += `<pattern id="${id}" width="${u}" height="${u}" patternUnits="userSpaceOnUse" patternTransform="translate(${f1(p0[0])} ${f1(p0[1])}) rotate(${f1(R.ang(0.6) / D)})"><path d="M${h(0.12)} ${h(0.08)}L${h(0.62)} ${h(0.5)}L${h(0.12)} ${h(0.92)}" stroke="${M.cardD}" stroke-width="${h(0.17)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".75"/><path d="M${h(0.5)} ${h(0.12)}L${h(0.86)} ${h(0.42)}" stroke="${M.cardL}" stroke-width="${h(0.1)}" stroke-linecap="round" opacity=".7"/></pattern><path d="${path(R.outline(8, { cap: false }))}" fill="url(#${id})"/>`;
    for (const q of [-0.35, 0.4]) for (let j = 0; j < 7; j++) { const d = cl + (0.2 + j * 0.2) * k; if (d > len) break; ins += strokeIn([R.at(S(d), q - 0.09), R.at(S(d + 0.05 * k), q + 0.1), R.at(S(d + 0.1 * k), q - 0.09), R.at(S(d + 0.15 * k), q + 0.1)], k * 0.017, { col: M.cardS, op: 0.7 }); }      // cable down the sleeve
    for (const [d, a, b, e] of [[cl + 0.02 * k, sq * 0.98, sq * 0.15, 0.2], [cl + 0.03 * k, -sq * 0.95, -sq * 0.45, 0.16], [cl + 0.02 * k, 0.1, 0.2, 0.14], [cl + 0.5 * k, sq * 0.98, 0, 0.28]]) if (d + e * k < len) ins += strokeIn([R.at(S(d), a), R.at(S(d + e * k * 0.4), lerp(a, b, 0.6)), R.at(S(d + e * k), b)], k * 0.055, { col: M.cardS, a: 0.1, b: 0.8 }) + strokeIn([R.at(S(d), a), R.at(S(d + e * k * 0.35), lerp(a, b, 0.5)), R.at(S(d + e * k * 0.8), lerp(a, b, 0.85))], w * 0.8, { col: E.ink, a: 0.05, b: 0.8 });
    s = form(path([...L, ...endArc(cl * 0.82, 1).slice(1, -1), ...Q.reverse()]), null, M.card, w, { inside: ins });
    // the ribbed cuff: its own soft band, the ribs run along the arm
    const a = Array.from({ length: 5 }, (_, i) => S(lerp(cl, 0, i / 4))), cuff = [...a.map((v) => R.at(v, -1)), ...endArc(0, 1, 8).slice(1, -1), ...a.slice().reverse().map((v) => R.at(v, 1)), ...endArc(cl, 1, 6, 0.7).reverse().slice(1, -1)]; let c = `<path d="${bandD(R, S(cl * 1.2), 1.1, () => sq * 1.3, () => sq * 0.58, 4)}" fill="${M.cardS}"/><path d="${bandD(R, S(cl * 1.2), 1.1, () => -sq * 1.3, () => -sq * 0.5, 4)}" fill="${M.cardL}" opacity=".6"/>`;
    for (let i = 0; i < 9; i++) { const q = -0.88 + i * 0.22, e = bul * (1 - q * q), g = (d, x) => { const p = R.at(S(d), q + x), an = R.ang(S(d)); return [p[0] + Math.cos(an) * e, p[1] + Math.sin(an) * e]; }; c += strokeIn([g(cl * 1.05, 0), g(cl * 0.5, 0.015), g(cl * 0.03, 0)], k * 0.02, { col: q * sq > 0.5 ? E.ink : M.cardS, a: 0.1, b: 0.1, op: q * sq > 0.5 ? 0.5 : 1 }) + strokeIn([g(cl * 0.96, 0.08), g(cl * 0.5, 0.095), g(cl * 0.08, 0.08)], k * 0.013, { col: M.cardL, op: 0.8 }); }
    s += form(path(cuff), null, M.card, w, { inside: c });
  }
  return { svg: s, at: { cuff: R.at(1, 0), dir: R.ang(1) / D, half: H(1), R } };
}
// a cast shadow of an arm and a hand on the table: hard shape, light
const castS = (ds, dx, dy, op = 0.4) => `<g transform="translate(${f1(dx)} ${f1(dy)})" fill="${E.ink}" stroke="${E.ink}" stroke-width="8" stroke-linejoin="round" opacity="${op}">${ds.map((d) => `<path d="${d}"/>`).join("")}</g>`;
const log = (who, S, el, W, tip, k, o = {}) => { logArm({ owner: who, shoulder: S, elbow: el ?? l2(S, W, 0.5), wrist: W, k: 1, headH: k * 1.05, sleeveW: k * 0.7, cuff: W, edge: true, ...o.arm }); logHand({ owner: who, wrist: W, tip, pose: o.pose ?? "point", headH: k * 1.05, big: true, ...o.hand }); };
// one whole arm: hand first, the sleeve over its wrist
function armTo(o) {
  const { who, tip, ang, k, ky, side = 1, from, via, light, back = 0 } = o, H = pointHand({ who, tip, ang, k, ky, side, bend: o.bend, press: o.press, light, hot: o.hot, thumb: o.thumb }), W = H.at.wrist, a = Math.atan2(W[1] - (via ?? from)[1], W[0] - (via ?? from)[0]) / D;
  const bare = back > 0.01 ? (() => { const R = ribbon([l2(W, via ?? from, clamp((back + 0.25) * ky / dist(W, via ?? from))), pol(W, a, ky * 0.02)], (s) => ky * lerp(0.225, 0.2, s), { N: 8 }), C = skinOf(who); return form(path(R.outline(4, { cap: false })), C.f, C.s, Math.max(3.5, ky * 0.0125), { mv: [light[0] * ky * 0.05, light[1] * ky * 0.05], open: path([R.at(0, -1), R.at(0.5, -1), R.at(0.9, -1)], false) + path([R.at(0, 1), R.at(0.5, 1), R.at(0.9, 1)], false) }); })() : "";
  const S = sleeve({ who, from, via, to: pol(W, a, ky * 0.02), k: ky, back, light, h0: o.h0, h1: o.h1 }), sh = o.shadow ? castS([H.d, path(S.at.R.outline(8, { cap: false }))], ...o.shadow) : "";
  log(who, from, via, W, tip, ky, o.log); return { svg: H.svg + bare + S.svg, sh, bare: H, sleeve: S, at: { ...H.at, cuff: S.at.cuff } };
}
// wax that ran over a fingertip: a collar round it and two runs up the finger (drawn over the hand)
function tipWax(T, ky, a, cool, t, seed) {
  if (a < 0.03) return ""; const w = Math.max(2.5, ky * 0.008), g = ss(0, 1, a), lit = mix(mix(M.wax, M.waxL, 0.5), E.glint, 0.42 - cool * 0.12), dk = mix(M.waxD, M.waxL, 0.3), x0 = 1.03, l = 0.05 + 0.17 * g, wob = 0.006 * (1 - cool) * Math.sin(t * 5 + seed);
  const LB = [1, 0.5, 0.82], xs = (y) => { const q = clamp((y / 0.224 + 0.5)) * 3, i = Math.min(2, Math.floor(q)), v = Math.sqrt(Math.max(0, Math.sin(Math.PI * (q - i)))); return 0.985 - l * (0.34 + 0.95 * LB[(i + seed) % 3] * v) + wob * (i - 1); };      // three round tongues creep up the finger
  const P = [[x0 - 0.004, -0.06], [x0 - 0.035, -0.112 * g]]; for (let i = 0; i <= 18; i++) { const y = lerp(-0.112, 0.112, i / 18); P.push([xs(y), y * (0.4 + 0.6 * g)]); } P.push([x0 - 0.035, 0.112 * g], [x0 - 0.004, 0.06], [x0 + 0.012, 0]);
  P.forEach((p, i) => { P[i] = T(...p); });
  return form(path(P), lit, dk, w, { mv: [-ky * 0.012, -ky * 0.012], col: mix(E.ink, M.waxD, 0.1), inside: strokeIn([[0.99 - l * 0.7, -0.075 * g], [0.99, -0.06 * g], [1.0, 0]].map((p) => T(...p)), ky * 0.016, { col: E.lightL }) });
}

// ============================== 1. FROM ABOVE: topArms
export function topArms(view, o = {}) {
  const { coin = KP.SPOT.no, lag = o.coin ?? KP.SPOT.no, pull = 0, wax = 0, hot = false, t = 0 } = o, cool = o.cool ?? (hot ? 0 : 1), z = view === "TOP" ? 1 : KP.scale(view, 0.5, 0.5)[0] / WD, k = 440 * z, c = KP.coin(view, coin), cl = KP.coin(view, lag), light = [-0.8, -0.45], mid = (c.x - 540) / 540, out = { sh: "", svg: "", wax: "" }, at = {};
  for (const who of ["mio", "yui"]) {
    const my = who === "mio", q = o[who] ?? {}, d = q.tip ?? (my ? [0.3, -0.22] : [-0.22, 0.34]), j = q.tremble ? shake(t, q.tremble * z, my ? 0 : 5) : [0, 0], tip = [c.x + d[0] * c.rx + j[0], c.y + d[1] * c.ry + j[1]], tl = [cl.x + d[0] * cl.rx, cl.y + d[1] * cl.ry];
    let from = q.root ?? (my ? (view === "TOP" ? [930 + mid * 30, -190] : [700, -170]) : view === "TOP" ? [330 + mid * 130, 2120] : [640, 2090]);
    const base = q.ang ?? (my ? 127 - mid * 13 - (coin[1] < 0.5 ? 12 : 0) * ss(0.7, 0.34, coin[1]) : -76 - mid * 6), dir = pull ? lerp(base, Math.atan2(tip[1] - from[1], tip[0] - from[0]) / D, pull) : base, k0 = k * (1 + 0.07 * pull), W0 = wristOf(tl, dir, k0, k), ln = clamp(dist(W0, tip), k0 * 0.93, k0 * 1.13);      // the wrist is where the coin was a moment ago: the hand is dragged and turns
    const an0 = Math.atan2(tip[1] - W0[1], tip[0] - W0[0]) / D, off = Math.atan2(WRIST_Y * k, k0) / D, ang = an0 + off, W = wristOf(tip, ang, ln, k), bk = pol(W, ang + 180 + (my ? 8 : -8), k * 0.95), str = l2(from, W, 0.5), via = l2([Math.min(lerp(bk[0], str[0], 0.25), view === "TOP" ? 985 : 2000), lerp(bk[1], str[1], 0.25)], str, pull);
    const A = armTo({ who, tip, ang, k: ln, ky: k, from, via, light, back: 0.05 + 0.34 * pull + (q.back ?? 0), press: q.press ?? 1, hot: hot ? 1 : 0, shadow: [26 * z, 20 * z, 0.38], log: { hand: { holds: "coin" } } });
    out.sh += A.sh; out.svg += A.svg; out.wax += tipWax((x, y) => A.at.T(x, y), k, wax, cool, t, my ? 1 : 4); at[who] = A.at;
  }
  return { svg: out.sh + out.svg + out.wax, shadow: out.sh, arms: out.svg + out.wax, at };
}

// ============================== 2. THREE FINGERS ON THE COIN: fingers5
const J5 = [[905, -30], [903, 385], [880, 740], [818, 1050], [705, 1295]];
export function fingers5(o = {}) {
  const { black = 1, push = 0, back = 0, tremble = 0, lean = 0, t = 0 } = o, uv = o.coin ?? KP.SPOT.yes, pt = (x, y) => KC.coinPt("COIN", uv, [x, y], { dip: o.dip ?? 0 }), light = [0.25, 0.85], e = push * (1 - back), yx = lerp(-0.12, -0.955, e), bx = lerp(0.2, -0.6, e) + 0.05 * back;
  const jy = shake(t, 2.4 * tremble * (0.35 + 0.65 * e), 2), jm = shake(t, 1.6 * tremble, 7), yt = pt(yx, 0.02), ytip = [yt[0] + jy[0], yt[1] + jy[1] * 0.5 - 6], mt = pt(0.6, 0.45), mtip = [mt[0] + jm[0], mt[1] + jm[1] * 0.5];
  // Yui's arm: orange, from the left edge, belongs to the face behind. Pushed, her wrist gives way less than her tip: the finger bends back
  const kY = 430, KY = 425, wy = wristOf([pt(-0.12, 0)[0] - 88 * e, pt(0, 0.02)[1] - 6 - 6 * e], 56, kY, KY), aY = Math.atan2(ytip[1] - wy[1], ytip[0] - wy[0]) / D + Math.atan2(WRIST_Y * KY, kY) / D, lY = clamp(dist(wy, ytip), kY * 0.8, kY * 1.04);
  const Y = armTo({ who: "yui", tip: ytip, ang: aY, k: lY, ky: KY, from: [-330, wy[1] + 40], via: [wy[0] - 300, wy[1] - 34], h0: 0.35, light, bend: 0.75 * e, press: 1 - e * 0.4, thumb: 0.8, back: 0.02, shadow: [-14, 34, 0.45], log: { hand: { holds: "coin" } } });
  const X = armTo({ who: "mio", tip: mtip, ang: 219, k: 372, ky: 440, from: [1480, 2230], light, press: 1, thumb: 0.5, back: 0.02, shadow: [-16, 30, 0.45], log: { hand: { holds: "coin" } } });
  let B = "", bat = null, spot = "";
  if (black > 0.001) {
    const tp = pt(bx, -0.02), T = [tp[0] - lean * 6, tp[1] + lean * 3 - 2], F = [...J5.map((p, i) => [p[0] + (T[0] - pt(0.2, 0)[0]) * [0, 0.05, 0.2, 0.45, 0.75][i] + lean * [0, 8, 12, 10, 4][i], p[1] + lean * [0, 6, 12, 16, 12][i]]), T], v = ss(0, 1, black), up = (1 - v) * (1 - v) * 620;
    const G = foldPts({ pts: F, u: lerp(0.4, 1, black), side: -1 }).map((p) => [p[0] + (1 - v) * 60, p[1] - up]), f = blackFinger({ from: G[0], to: G[G.length - 1], pts: G, w: 128, t, warm: 0.7, seed: 5, rim: 1 }); B = f.svg; bat = f.at;
    const n = ss(0.86, 1, black); if (n > 0) spot = `<path d="${path(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.283; return [T[0] + 10 + Math.cos(a) * 78 * n, T[1] + 4 + Math.sin(a) * 26 * n]; }))}" fill="${E.ink}" opacity=".6"/>`;
    logHand({ owner: "kokkuri", wrist: G[0], tip: G[G.length - 1], pose: "point", headH: 800, big: true, arm: true, cover: "one finger out of the dark" });
  }
  return { svg: Y.sh + X.sh + spot + Y.svg + B + X.svg, behind: Y.sh + X.sh + spot + Y.svg, black: B, mio: X.svg, at: { yui: Y.at, mio: X.at, black: bat } };
}

// ============================== 3. THE SMALL HAND AND THE BRAID: braidGrab
// a braid along a ribbon R (three strands seen as two rows of drops), tie and tail at its end
function braidDraw(R, o = {}) {
  const w = o.ink ?? 6, n = o.n ?? 9, d = 1 / n, h = R.H(0.5); let s = "", dark = "";
  dark = `<path d="${path(R.outline(14, { cap: false }))}" fill="${M.yhairS}" stroke="${E.ink}" stroke-width="${f1(w * 1.6)}" stroke-linejoin="round"/>`;
  for (let i = -1; i < n * 2; i++) {
    const sd = i % 2 ? 1 : -1, a = i * d / 2, q = (ds, v) => R.at(clamp(a + ds * d, 0, 1), sd * v); if (a + d * 1.2 < 0) continue;
    const P = [q(0, 0.72), q(0.16, 1.0), q(0.45, 1.13), q(0.78, 0.96), q(1.12, 0.45), q(1.36, -0.12), q(1.22, -0.26), q(0.86, -0.1), q(0.4, 0.26)];
    s += form(path(P), M.yhair, M.yhairS, w * 0.62, { mv: [-h * 0.06, -h * 0.05], inside: strokeIn([q(0.2, 0.72), q(0.55, 0.78), q(0.95, 0.36)], h * 0.17, { col: M.yhairL, op: 0.9 }) + strokeIn([q(0.3, 0.45), q(0.65, 0.42), q(1.05, 0.02)], h * 0.09, { col: M.yhairL, op: 0.6 }) + strokeIn([q(0.24, 0.92), q(0.55, 0.98), q(0.85, 0.72)], h * 0.085, { col: E.rim, op: 0.8 }) + strokeIn([q(0.35, 0.6), q(0.7, 0.58), q(1.1, 0.15)], h * 0.06, { col: E.ink }) });
  }
  return dark + s;
}
const OPEN = [[-0.15, -0.17], [0.1, -0.2], [0.3, -0.25], [0.5, -0.255], [0.72, -0.24], [0.93, -0.215], [1.0, -0.145], [0.94, -0.085], [1.04, -0.045], [1.07, 0.03], [1.0, 0.075], [1.03, 0.115], [1.03, 0.185], [0.95, 0.205], [0.94, 0.235], [0.91, 0.295], [0.8, 0.31], [0.6, 0.295], [0.35, 0.265], [0.1, 0.2], [-0.15, 0.17]];
const FIST = [[-0.15, -0.17], [0.1, -0.21], [0.27, -0.275], [0.42, -0.305], [0.56, -0.3], [0.68, -0.265], [0.72, -0.2], [0.69, -0.14], [0.755, -0.1], [0.77, -0.03], [0.72, 0.02], [0.755, 0.06], [0.75, 0.14], [0.695, 0.17], [0.69, 0.21], [0.65, 0.275], [0.55, 0.3], [0.42, 0.31], [0.25, 0.28], [0.1, 0.21], [-0.15, 0.17]];
export function braidGrab(o = {}) {
  const { out = 1, close = 1, yank = 1, t = 0 } = o, V = KP.VIEWS.BRAID, k = V.hand * 1.04, y = ss(0, 0.8, yank), over = Math.sin(Math.PI * clamp((yank - 0.6) / 0.4)) * 0.08, Y = y + over, j = shake(t, 3 * y * (o.tremble ?? 0), 1), G = [V.grip[0] - 118 * Y, V.grip[1] + 22 * Y], ang = 21 + 9 * Y, D0 = [Math.cos(ang * D), Math.sin(ang * D)], in_ = (1 - ss(0, 1, out)) * 640;
  // braid: loose it hangs in a soft bow, yanked it is a straight rope from her head to the fist
  const top = [930, -170], br = (u) => { const loose = [[930, -170], [915, 230], [764, 660], [V.grip[0] + 14, V.grip[1]]][u], str = l2(top, G, u / 3); return l2(loose, str, Y); }, sw = Math.sin(t * 5.1) * 16 * (1 - y) - 120 * Math.sin(Math.PI * clamp(yank * 1.05)) + 34 * y, g = u => br(u);
  const P = [g(0), g(1), g(2), Y > 0 ? l2([V.grip[0] + 14, V.grip[1]], G, clamp(Y * 1.2)) : g(3)], end = [P[3][0] + 6 + sw * 0.5, P[3][1] + 370 - 26 * Y], tl = [P[3][0] - 22 + sw, P[3][1] + 610 - 60 * Y], R1 = ribbon([...P, end], (s) => 74 * (1 - 0.13 * s) * (1 - 0.1 * Y * Math.sin(Math.PI * s)), { st: 8, N: 46 }), e = R1.at(1, 0), ea = R1.ang(1), eh = R1.H(1);
  const tail = Array.from({ length: 9 }, (_, i) => { const q = (i - 4) / 4, x = Math.cos(ea) * 230 * (1 - 0.3 * q * q), z = q * eh * 0.8, dx = tl[0] - e[0], b = [e[0] - Math.sin(ea) * z * 0.6, e[1] + Math.cos(ea) * z * 0.6], c = [e[0] + (tl[0] - e[0]) * (0.55 + 0.1 * hash(i)) - Math.sin(ea) * z * 1.5, e[1] + 120], f = [tl[0] - Math.sin(ea) * z * (1.3 + hash(i)), tl[1] - 26 * q * q * (1 + hash(i + 3))]; return strokeIn([b, c, f], eh * 0.62, { col: E.ink, a: 0.05, b: 0.75 }) + strokeIn([b, c, f], eh * 0.44, { col: i % 3 === 1 ? mix(M.yhair, M.yhairL, 0.45) : M.yhair, a: 0.05, b: 0.75 }); }).join("");
  const tie = [-0.02, 0.028].map((v) => { const a = R1.at(clamp(0.985 + v), -1.12), b = R1.at(clamp(0.985 + v), 1.12), m = [(a[0] + b[0]) / 2 + Math.cos(ea) * 12, (a[1] + b[1]) / 2 + Math.sin(ea) * 12]; return strokeIn([a, m, b], 46, { col: E.ink, a: 0.05, b: 0.05 }) + strokeIn([a, m, b], 31, { col: M.tie, a: 0.05, b: 0.05 }) + strokeIn([a, m, b].map((p) => [p[0], p[1] + 9]), 11, { col: M.tieS, a: 0.2, b: 0.2 }) + strokeIn([a, m, b].map((p) => [p[0] - 6, p[1] - 8]), 7, { col: M.cardL, a: 0.3, b: 0.5 }); }).join("");
  // the hand in front of it
  const T0 = [G[0] - D0[0] * in_ + j[0], G[1] - D0[1] * in_ + j[1]], C = ss(0, 1, close), T = ([x, z]) => { const X = (x - 0.43) * k, Z = z * k; return [T0[0] + X * D0[0] - Z * D0[1], T0[1] + X * D0[1] + Z * D0[0]]; }, S = skinOf("grey"), w = k * 0.0135, H = OPEN.map((p, i) => T(l2(p, FIST[i], C)));
  const th = [[[0.16, -0.12], [0.3, -0.27], [0.42, -0.38], [0.53, -0.46]], [[0.16, -0.16], [0.33, -0.25], [0.48, -0.245], [0.61, -0.165]]], tp = th[0].map((p, i) => T(l2(p, th[1][i], C))), tr = ribbon(tp, (s) => k * lerp(0.1, 0.082, s), { N: 14 }), tO = tr.outline(8), hand = form(path(H), S.f, S.s, w, { mv: [-k * 0.035, k * 0.045], inside: `<path d="${path([[0.05, 0.02], [0.3, -0.02], [0.5, 0.04], [0.5, 0.2], [0.3, 0.25], [0.08, 0.16]].map(T))}" fill="${S.l}" opacity=".5"/>` + strokeIn([H[2], H[3], H[4], H[5]], k * 0.045, { col: mix(S.f, E.rim, 0.7) }) + `<path d="${path([[-0.2, -0.24], [0.03, -0.24], [0.06, 0.02], [0.02, 0.24], [-0.2, 0.24]].map(T))}" fill="${mix(S.s, E.ink, 0.35)}"/>` }) +
    `<path d="${path(tr.outline(8).slice(1, -1), false)}" fill="${S.f}" stroke="${E.ink}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round"/>` + form(path(tO), S.f, S.s, 0, { open: "", mv: [-k * 0.02, k * 0.02], inside: strokeIn([tr.at(0.35, -0.45), tr.at(0.7, -0.45), tr.at(1, -0.2)], k * 0.03, { col: S.l }) });
  // torn red sleeve, out of the fur
  const W = T([-0.02, 0]), root = [T0[0] - D0[0] * k * 1.35 - 20, T0[1] - D0[1] * k * 1.35 - 46], RR = ribbon([root, l2(root, W, 0.55), pol(W, ang, k * 0.04)], (s) => k * lerp(0.36, 0.265, s) * (1 + 0.04 * Math.sin(s * 11)), { N: 24 }), rip = []; for (let i = 0; i <= 12; i++) { const q = -1 + i / 6, l = (i % 2 ? 0.03 : -0.05) - 0.075 * hash(i * 3 + 2) + 0.05 * (1 - q * q), p = RR.at(1, q); rip.push([p[0] + D0[0] * l * k, p[1] + D0[1] * l * k]); }
  const LQ = [[], []]; for (let i = 0; i < 9; i++) { LQ[0].push(RR.at(i / 9, -1)); LQ[1].push(RR.at(i / 9, 1)); }
  let si = `<path d="${bandD(RR, 0, 1.1, () => -1.3, (u) => -0.45 + 0.1 * Math.sin(u * 9), 8)}" fill="${M.ragS}"/>`; for (const [a, b, c, d] of [[0.3, -0.95, 0.52, -0.1], [0.55, 0.95, 0.72, 0.3], [0.62, -0.9, 0.86, -0.3], [0.18, 0.9, 0.42, 0.2]]) si += strokeIn([RR.at(a, b), RR.at((a + c) / 2, lerp(b, d, 0.6)), RR.at(c, d)], k * 0.055, { col: M.ragD, a: 0.1, b: 0.8 });
  for (const [a, q, r] of [[0.5, 0.42, 0.07], [0.76, -0.1, 0.05]]) si += `<path d="${path(Array.from({ length: 9 }, (_, i) => { const v = i / 9 * 6.283, p = RR.at(a, q), l = r * k * (i % 2 ? 1.15 : 0.65); return [p[0] + Math.cos(v) * l, p[1] + Math.sin(v) * l * 0.7]; }))}" fill="${E.hole}" stroke="${M.ragD}" stroke-width="5"/>`;      // moth holes
  si += strokeIn([RR.at(0.1, 0.55), RR.at(0.5, 0.62), RR.at(0.95, 0.5)], k * 0.035, { col: mix(M.rag, M.ribS, 0.5), op: 0.8 });
  let slv = form(path([...LQ[0], ...rip.map((p) => [...p, 1]), ...LQ[1].reverse()]), null, M.rag, w, { inside: si }); for (let i = 0; i < 4; i++) { const p = rip[2 + i * 3], l = k * (0.09 + 0.1 * hash(i + 7)); slv += strokeIn([p, [p[0] + 6 + 4 * Math.sin(t * 3 + i), p[1] + l * 0.5], [p[0] + 10 * Math.sin(t * 2.3 + i * 2), p[1] + l]], 5, { col: M.ragS, a: 0.1 }); }
  // the fur's lip: the arm comes out from between wet strands. Only what is beyond the lip is drawn
  const lip = [175 - 74 * Y, 830 + 16 * Y], id = KL.uid("g"), nA = (ang + 90) * D, lp = (v, f = 0) => [lip[0] + Math.cos(nA) * v + D0[0] * f, lip[1] + Math.sin(nA) * v + D0[1] * f], open = ss(0.02, 0.3, out);
  const tufts = (a, b, sd, col) => Array.from({ length: 17 }, (_, i) => { const v = lerp(-215, 215, i / 16) * (0.62 + 0.38 * open), l = (a + b * hash(sd + i * 3.7)) * (0.75 + 0.25 * open), b0 = lp(v, -46), bend = v * 0.2 + 12 * Math.sin(t * 1.7 + i); return strokeIn([b0, [lerp(b0[0], b0[0] + D0[0] * l, 0.5) + bend * 0.1, lerp(b0[1], b0[1] + D0[1] * l, 0.5) + 14], [b0[0] + D0[0] * l * 0.9 - 8, b0[1] + D0[1] * l + 40 + bend * 0.4]], 26 + 18 * hash(sd + i), { col: col[i % col.length], a: 0.12, b: 0.85 }); }).join("");
  const hole = `<path d="${path([lp(-225 * open - 6, -30), lp(-130 * open, 62 * open), lp(0, 96 * open), lp(140 * open, 60 * open), lp(225 * open + 6, -30), lp(0, -90)])}" fill="${E.hole}"/>`, clip = `<clipPath id="${id}"><path d="M${lp(-1500).map(f1).join(" ")}L${lp(1500).map(f1).join(" ")}L${lp(1500, 3000).map(f1).join(" ")}L${lp(-1500, 3000).map(f1).join(" ")}Z"/></clipPath>`;
  let dr = ""; const yv = clamp((yank - 0.25) / 0.75); if (yv > 0.01 && yv < 0.999) for (let i = 0; i < 11; i++) { const s = 0.15 + 0.07 * i, p0 = R1.at(s, i % 2 ? 0.8 : -0.8), a = (i % 2 ? -25 : 200) + 50 * (hash(i) - 0.5), v = 190 + 190 * hash(i * 5), p = [p0[0] + Math.cos(a * D) * v * yv, p0[1] + Math.sin(a * D) * v * yv * 0.6 + 260 * yv * yv], r = (7 + 8 * hash(i * 9)) * Math.sin(Math.PI * Math.pow(yv, 0.7)); if (r > 1) dr += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(r)}" fill="${E.spit}" stroke="${E.ink}" stroke-width="2.5"/>`; }
  const B = V.badge, bs = out < 1 ? 1 : 1, swing = 5 * Math.sin(t * 4.2) + 13 * Math.sin(Math.PI * clamp(yank)) * (1 - 0.3 * y) - 3, bdg = (o.badge ?? badgeOf)({ x: 0, y: 0, w: B[2] * 0.94, ang: 0, clean: true }), tie0 = [B[0] - 34 - 12 * Y, B[1] - 84 + 14 * Y];
  const bd = o.badge === false ? "" : `<g transform="translate(${f1(tie0[0])} ${f1(tie0[1])}) rotate(${f1(swing)})">${typeof bdg === "string" ? bdg : bdg.svg}</g>`;
  logArm({ owner: "small", shoulder: root, elbow: l2(root, W, 0.5), wrist: W, k: 1, headH: 900, edge: true, creature: true }); logHand({ owner: "small", wrist: W, tip: T([0.75, 0]), grip: G, pose: "hold", headH: 900, big: true, holds: "braid" });
  return { svg: hole + `<g>${braidDraw(R1, { n: 11 })}${tail}${tie}</g>` + clip + `<g clip-path="url(#${id})">${hand}${slv}</g>` + tufts(120, 90, 3, [M.furD, M.fur]) + tufts(80, 70, 41, [M.fur, M.furL, M.furD]) + tufts(50, 60, 77, [M.furD, M.fur, M.furL, M.furD, M.fur, M.furW]) + bd + dr, at: { grip: G, wrist: W, braidEnd: e, badge: [tie0[0], tie0[1] + B[2] * 0.42] } };
}

// ============================== 4. ONE FINGER AT THE EDGE: waxFinger
export function waxFinger(o = {}) {
  const { slide = 0, tremble = 0, hot = false, t = 0 } = o, uv = KP.SPOT.yes, cool = o.cool ?? (hot ? 0 : 1), a = [0.14, 0.1], b = [0.765, 0.7], u = clamp(slide), q = l2(a, b, u), pt = (p) => KC.coinPt("WAX", uv, p), j = shake(t, 4 * tremble * (0.4 + 0.6 * u), 3), tip = [pt(q)[0] + j[0], pt(q)[1] + j[1]], light = [-0.75, -0.55];
  const c = KC.coin("WAX", uv, { wax: o.wax ?? 1, cool, t, groove: { from: a, to: [q[0] + 0.05, q[1] + 0.04], w: 0.12 } }), kx = 700, ky = 1060, W0 = wristOf([lerp(pt(a)[0], pt(b)[0], u * 0.5), lerp(pt(a)[1], pt(b)[1], u * 0.62)], 239, kx, ky), ang = Math.atan2(tip[1] - W0[1], tip[0] - W0[0]) / D + Math.atan2(WRIST_Y * ky, kx) / D, k = clamp(dist(W0, tip), kx * 0.9, kx * 1.1);
  const A = armTo({ who: "mio", tip, ang, k, ky, from: [W0[0] + 560, W0[1] + 1150], light, bend: -0.35 * u, press: 1 - 0.7 * u, hot: hot ? 1 : 0.25, thumb: 0.9, h1: 0.3, log: { hand: { holds: "coin" } } });
  // the light on the bare rim where she slips, and the dark under it: the edge must read
  const g = KP.coin("WAX", uv), arc = (r, a0, a1, dy = 0) => Array.from({ length: 7 }, (_, i) => { const v = lerp(a0, a1, i / 6) * D; return [g.x + Math.cos(v) * g.rx * r, g.y + Math.sin(v) * g.ry * r + dy]; }), rim = strokeIn(arc(0.965, 12, 78), 19, { col: M.coinL, a: 0.3, b: 0.3 }) + strokeIn(arc(0.972, 20, 66), 9, { col: E.glint, a: 0.4, b: 0.4 });
  const sh = `<path d="${path([[g.x + g.rx * 0.2, g.y + g.ry * 1.24], [g.x + g.rx * 0.8, g.y + g.ry * 0.98], [g.x + g.rx * 1.16, g.y + g.ry * 0.46], [g.x + g.rx * 1.36, g.y + g.ry * 0.62], [g.x + g.rx * 1.2, g.y + g.ry * 1.12], [g.x + g.rx * 0.7, g.y + g.ry * 1.42]])}" fill="${E.ink}" opacity=".5"/>`;
  const cs = `<clipPath id="${KL.uid("s")}"><path d="M${f1(g.x - g.rx)} ${f1(g.y)}a${f1(g.rx)} ${f1(g.ry)} 0 1 0 ${f1(2 * g.rx)} 0a${f1(g.rx)} ${f1(g.ry)} 0 1 0 ${f1(-2 * g.rx)} 0z"/></clipPath>`, cid = cs.match(/id="([^"]*)"/)[1];
  return { svg: sh + c.svg + rim + cs + `<g clip-path="url(#${cid})">${castS([A.bare.d], -20, 26, 0.35)}</g>` + A.svg + (hot ? tipWax((x, y) => A.at.T(x, y), ky * 0.9, 1, 0, t, 2) + KC.steam(g.x - 60, g.y - 120, 420, 620, t) : ""), at: { ...A.at, coin: c.at } };
}

// ============================== 5. THE HAND THAT FLIES AT US: handAtUs
export function handAtUs(o = {}) {
  const { u = 1, t = 0 } = o, V = KP.VIEWS.YUIGRAB, e = u * u * (1.6 - 0.6 * u), k = lerp(175, 660, e), C = skinOf("yui"), c0 = o.from ?? [742, 1300], pc = [lerp(c0[0], V.hand[0] - 10, ss(0, 1, u)), lerp(c0[1], V.hand[1] + 45, ss(0, 1, u))], ang = lerp(-78, -104, u), sp = lerp(0.35, 1, ss(0, 0.7, u)), c = Math.cos(ang * D), s = Math.sin(ang * D), T = ([x, y]) => [pc[0] + (x * c - y * s) * k, pc[1] + (x * s + y * c) * k];
  // palm toward us; her left hand: the thumb on the viewer's left. Fingers swell toward the lens
  const F = [[-34, 0.52, 0.5], [-10, 0.6, 0.6], [13, 0.58, 0.58], [38, 0.48, 0.44]].map(([a, l], i) => { const an = a * sp, q = [-0.235, -0.085, 0.07, 0.215][i], r0 = [0.02, q * 0.8], r1 = [0.23, q], dir = [Math.cos(an * D), Math.sin(an * D)], m = [r1[0] + dir[0] * l * 0.5, r1[1] + dir[1] * l * 0.5], cv = [0.1, 0.012, -0.022, -0.1][i] * sp, end = [r1[0] + dir[0] * l + -dir[1] * cv, r1[1] + dir[1] * l + dir[0] * cv]; return ribbon([r0, r1, m, end].map(T), (v) => k * (v < 0.45 ? 0.088 : lerp(0.088, 0.116, ss(0.45, 1, v))), { N: 16 }); });
  const th = ribbon([[-0.12, -0.12], [0.02, -0.33], [0.13, -0.47 - 0.05 * sp], [0.3, -0.56 - 0.07 * sp]].map(T), (v) => k * lerp(0.13, 0.122, v), { N: 14 }), palm = [[-0.38, -0.15], [-0.22, -0.265], [-0.02, -0.31], [0.18, -0.325], [0.3, -0.24], [0.32, 0], [0.3, 0.2], [0.16, 0.315], [-0.05, 0.3], [-0.24, 0.235], [-0.38, 0.15]].map(T);
  const ds = [path(palm), ...F.map((f) => path(f.outline(8))), path(th.outline(8))], w = Math.max(4, k * 0.0145), id = KL.uid("h"), all = ds.map((d) => `<path d="${d}"/>`).join(""), dk = mix(C.s, E.ink, 0.22), dd = mix(C.s, E.ink, 0.5), lm = mix(C.f, C.s, 0.3);
  let marks = `<g transform="translate(${f1(k * 0.01)} ${f1(k * 0.062)})" fill="${lm}">${all}</g>`;      // light from the candle below: every shape is lit on its lower side only
  marks += `<path d="${path([[0.4, -0.34], [0.42, 0], [0.4, 0.3], [0.2, 0.27], [0.04, 0.16], [-0.02, -0.02], [0.02, -0.2], [0.14, -0.36]].map(T))}" fill="${dk}"/><path d="${path([[-0.42, 0.2], [-0.32, 0.0], [-0.17, -0.05], [-0.08, 0.04], [-0.07, 0.16], [-0.14, 0.3], [-0.3, 0.28]].map(T))}" fill="${C.l}" opacity=".8"/>`;      // the hollow of the palm lies in shadow, the ball of the hand catches the light
  F.concat([th]).forEach((f, i) => { const tp = f.at(1), h = f.H(1), pd = Array.from({ length: 7 }, (_, j) => { const v = lerp(12, 168, j / 6) * D; return [tp[0] + Math.cos(v) * h * 0.86, tp[1] + Math.sin(v) * h * 0.95]; }), pu = pd.slice().reverse().map((p) => [p[0], p[1] - h * 0.5 * Math.sin(Math.acos(clamp((p[0] - tp[0]) / (h * 0.87), -1, 1)))]); marks += `<path d="${path([...pd, ...pu])}" fill="${mix(lm, C.l, 0.75)}"/>`; });
  // the sleeve comes at us too: a cone from her shoulder that opens into the ribbed cuff
  const W = T([-0.34, 0.0]), sh = o.shoulder ?? [712, 1118], el = l2(sh, W, 0.5), Rw = k * 0.3, r0 = 74, va = Math.atan2(W[1] - sh[1], W[0] - sh[0]), vn = [-Math.sin(va), Math.cos(va)], cw = Math.max(4, k * 0.0135), cone = [[sh[0] - vn[0] * r0, sh[1] - vn[1] * r0], [lerp(sh[0], W[0], 0.55) - vn[0] * lerp(r0, Rw, 0.75), lerp(sh[1], W[1], 0.55) - vn[1] * lerp(r0, Rw, 0.75)], [W[0] - vn[0] * Rw * 1.06, W[1] - vn[1] * Rw * 1.06], [W[0] + Math.cos(va) * Rw * 0.5, W[1] + Math.sin(va) * Rw * 0.5], [W[0] + vn[0] * Rw * 1.06, W[1] + vn[1] * Rw * 1.06], [lerp(sh[0], W[0], 0.55) + vn[0] * lerp(r0, Rw, 0.75), lerp(sh[1], W[1], 0.55) + vn[1] * lerp(r0, Rw, 0.75)], [sh[0] + vn[0] * r0, sh[1] + vn[1] * r0]];
  const wd = Math.max(1, dist(sh, W)), kn = KL.uid("k"), u5 = Math.max(9, k * 0.05), hh = (v) => f1(u5 * v), eli = (rr, n = 18, f = 0.78) => Array.from({ length: n }, (_, i) => { const v = i / n * 6.2832; return [W[0] + Math.cos(v) * Rw * rr, W[1] + Math.sin(v) * Rw * rr * f]; });
  let ci = `<path d="${path(cone.map((p) => [p[0] - k * 0.02, p[1] + k * 0.075]))}" fill="${M.card}"/><pattern id="${kn}" width="${f1(u5)}" height="${f1(u5)}" patternUnits="userSpaceOnUse" patternTransform="translate(${f1(W[0])} ${f1(W[1])}) rotate(${f1(va / D)})"><path d="M${hh(0.12)} ${hh(0.08)}L${hh(0.62)} ${hh(0.5)}L${hh(0.12)} ${hh(0.92)}" stroke="${M.cardD}" stroke-width="${hh(0.18)}" fill="none" stroke-linecap="round"/></pattern><path d="${path(cone)}" fill="url(#${kn})"/>`;
  for (const f of [0.3, 0.55, 0.78]) { const p = l2(sh, W, f), q = lerp(r0, Rw, f); ci += strokeIn([[p[0] + vn[0] * q, p[1] + vn[1] * q], [p[0] + vn[0] * q * 0.4 + Math.cos(va) * wd * 0.1, p[1] + vn[1] * q * 0.4 + Math.sin(va) * wd * 0.1], [p[0] - vn[0] * q * 0.35, p[1] - vn[1] * q * 0.35]], k * 0.04, { col: M.cardS, a: 0.1, b: 0.8 }); }
  let cf = `<path d="${path(eli(1.1).map((p) => [p[0] - k * 0.01, p[1] + k * 0.035]))}" fill="${M.card}"/><path d="${path(eli(1.1).slice(1, 8))}" fill="${M.cardL}"/>`; for (let i = 0; i < 26; i++) { const v = i / 26 * 6.2832, q = (rr, d = 0) => [W[0] + Math.cos(v + d) * Rw * rr, W[1] + Math.sin(v + d) * Rw * rr * 0.78]; cf += strokeIn([q(0.72), q(0.92, 0.02), q(1.08)], k * 0.016, { col: M.cardS, a: 0.1, b: 0.1 }); }
  const S = { svg: form(path(cone), null, M.cardS, cw, { inside: ci }) + form(path(eli(1.1)), null, M.cardS, cw, { inside: cf }) + `<path d="${path(eli(0.7))}" fill="${E.ink}"/>` };
  log("yui", sh, el, W, F[1].at(1, 0), 400, { pose: "open", arm: { fore: 0.5 }, hand: { reach: "lens" } });
  return { svg: S.svg + `<g fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round">${all}</g><clipPath id="${id}">${all}</clipPath><g clip-path="url(#${id})"><g fill="${dd}">${all}</g>${marks}</g>`, sleeve: S.svg, at: { palm: pc, wrist: W, shoulder: sh, k } };
}

// ============================== 6. FOUR BLACK FINGERS ROUND THE SLEEVE: sleeveGrip
export function sleeveGrip(o = {}) {
  const { at = [540, 960], r = 80, ang = 0, u = 1, t = 0 } = o, side = o.side ?? 1, c = Math.cos(ang * D), s = Math.sin(ang * D), T = (a, b) => [at[0] + a * c - b * side * s, at[1] + a * s + b * side * c]; let out = "", fold = "";
  for (let i = 0; i < 4; i++) {
    const v = clamp((u - i * 0.17) / 0.49), d = (i - 1.5) * r * 0.62, sl = (i - 1.5) * 0.08 * r, cl = 1 - ss(0.35, 1, v), up = Math.pow(1 - v, 1.6) * r * 3.3; if (v <= 0.002) continue;      // out of the dark over the arm, then the tip bends down round it
    const G = [T(d - sl * 2, -r * 3.7), T(d - sl * 0.6, -r * 1.5), T(d + r * 0.03, -r * 0.62), T(d + sl * 0.4, r * (0.16 - 0.1 * cl)), T(d + sl + r * 0.3 * cl, r * (0.84 - 0.36 * cl))].map((p) => [p[0] + s * side * up, p[1] - c * side * up]), f = blackFinger({ from: G[0], to: G[4], pts: G, w: r * 0.64, t: t + i, warm: 0.4, seed: 21 + i * 5, wet: 1 }); out += f.svg;
    const n = ss(0.75, 1, v); if (n > 0) fold += strokeIn([T(d + r * 0.33, -r * 0.7), T(d + r * 0.38, 0), T(d + r * 0.3, r * 0.75)], r * 0.13 * n, { col: M.cardS, a: 0.3, b: 0.5 }) + strokeIn([T(d - r * 0.32, r * 0.9), T(d - r * 0.2, r * 1.02), T(d + r * 0.24, r * 0.92)], r * 0.08 * n, { col: E.ink });
  }
  logHand({ owner: "kokkuri", wrist: T(0, -r * 2), tip: T(0, r * 0.84), pose: "hold", headH: 800, big: true, arm: true, holds: "sleeve", cover: "comes out of the dark behind her" });
  const id = KL.uid("m"), a0 = T(0, -r * 3.4), a1 = T(0, -r * 1.35), P0 = [T(-r * 4, -r * 9), T(r * 4, -r * 9), T(r * 4, r * 3), T(-r * 4, r * 3)];
  return { svg: fold + `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${f1(a0[0])}" y1="${f1(a0[1])}" x2="${f1(a1[0])}" y2="${f1(a1[1])}"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-400" y="-400" width="1900" height="2800"><path d="M${P0.map((p) => p.map(f1).join(" ")).join("L")}Z" fill="url(#${id}g)"/></mask><g mask="url(#${id})">${out}</g>`, at: { grip: at } };
}
export { armTo, tipWax, braidDraw };
