// The coin game (Kokkuri-san): ALL CLOSE-UP HANDS (H1, 25 Dec 2026). Truth: DESIGN.md "Hands", keys p3 p5 p5b-fix p6. One smooth silhouette, short rounded fingers, a clear thumb; no nails, no knuckles, no lines inside.
// ============================== USAGE ==============================
// (being written)
import * as KL from "../../legend-ko-look.mjs";
import * as KP from "../../legend-ko-plan.mjs";
import * as KC from "../../legend-ko-coin.mjs";
import { logArm, logHand } from "../../limbs.mjs";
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
  const P = [[x0, -0.05], [x0 - 0.02, -0.105 * g - 0.01], [0.985 - l * 0.5, -0.108 * g - wob], [0.975 - l, -0.1 * g], [0.985 - l * 1.05, -0.066 * g], [0.99 - l * 0.62, -0.03], [0.985 - l * 0.78, 0.012 + wob], [0.99 - l * 0.55, 0.045 * g], [0.985 - l * 1.2, 0.07 * g], [0.98 - l * 1.16, 0.105 * g], [0.99 - l * 0.5, 0.112 * g], [x0 - 0.015, 0.1 * g + 0.01], [x0 + 0.012, 0.03]].map((p) => T(...p));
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
  const kY = 430, KY = 425, wy = wristOf([pt(-0.12, 0)[0] - 66 * e, pt(0, 0.02)[1] - 6 - 10 * e], 24, kY, KY), aY = Math.atan2(ytip[1] - wy[1], ytip[0] - wy[0]) / D + Math.atan2(WRIST_Y * KY, kY) / D, lY = clamp(dist(wy, ytip), kY * 0.8, kY * 1.04);
  const Y = armTo({ who: "yui", tip: ytip, ang: aY, k: lY, ky: KY, from: [-20, 860], via: [wy[0] - 118, wy[1] - 190], h0: 0.38, light, bend: 0.75 * e, press: 1 - e * 0.4, thumb: 0.8, back: 0.02, shadow: [-14, 34, 0.45], log: { hand: { holds: "coin" } } });
  const X = armTo({ who: "mio", tip: mtip, ang: 219, k: 430, ky: 460, from: [1480, 2230], light, press: 1, thumb: 0.5, back: 0.02, shadow: [-16, 30, 0.45], log: { hand: { holds: "coin" } } });
  let B = "", bat = null, spot = "";
  if (black > 0.001) {
    const tp = pt(bx, -0.02), T = [tp[0] - lean * 6, tp[1] + lean * 3 - 2], F = [...J5.map((p, i) => [p[0] + (T[0] - pt(0.2, 0)[0]) * [0, 0.05, 0.2, 0.45, 0.75][i] + lean * [0, 8, 12, 10, 4][i], p[1] + lean * [0, 6, 12, 16, 12][i]]), T], v = ss(0, 1, black), up = (1 - v) * (1 - v) * 620;
    const G = foldPts({ pts: F, u: lerp(0.18, 1, black), side: 1 }).map((p) => [p[0] + (1 - v) * 60, p[1] - up]), f = blackFinger({ from: G[0], to: G[G.length - 1], pts: G, w: 128, t, warm: 0.7, seed: 5, rim: 1 }); B = f.svg; bat = f.at;
    const n = ss(0.86, 1, black); if (n > 0) spot = `<path d="${path(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 6.283; return [T[0] + 10 + Math.cos(a) * 78 * n, T[1] + 4 + Math.sin(a) * 26 * n]; }))}" fill="${E.ink}" opacity=".6"/>`;
    logHand({ owner: "kokkuri", wrist: G[0], tip: G[G.length - 1], pose: "point", headH: 800, big: true, arm: true, cover: "one finger out of the dark" });
  }
  return { svg: Y.sh + X.sh + spot + Y.svg + B + X.svg, behind: Y.sh + X.sh + spot + Y.svg, black: B, mio: X.svg, at: { yui: Y.at, mio: X.at, black: bat } };
}
