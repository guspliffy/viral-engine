// The Doppelgaenger: HANDS, SLEEVED ARMS and the puppets' drawing tools (K2, 21 Dec 2026). Truth: key-I6b (flat palms), key-I7b (spread palms), key-I1 (spoon), the two hands on glass of the sheet.
// ============================== USAGE ==============================
//   import { hand, handAt, wristFor, natural, arm, HANDS, SIZE, lineW } from "./dg-hands.mjs";      pure functions; LD.resetIds() once per svg document
//   hand(pose, { x, y (WRIST, screen px), ang (deg added to the pose as typed; 0 = the hand works toward screen right, thumb on the UPPER side), k (px per hh of its owner), side 1 | -1 (-1 mirrors: works toward
//        screen left), size "child" | "woman" | "man", skin: { f, s } (default SKIN.klara | SKIN.dg | SKIN.mama | SKIN.papa: pass tinted ones), fdir + stubHw (= arm().dir and arm().stubHw: the wrist stub follows the forearm),
//        u + to (blend to another pose), openFinger 0..1 (the fingers let go one by one: index, middle, ring, little, 6 f apart when 0..1 lasts 26 f; goal = openTo, default "open"), w (line px), owner, holds, touch })
//      -> { svg, under, over, at: { wrist, tip (middle), index, thumb, ring, pinky, grip, palm (centre), outline: [[x, y] ...] (the closed silhouette, for prints and frost) } }
//      under = fingers that go BEHIND what is held, over = palm + the rest. svg = both.
//   handAt(pose, { grip: [x, y], ... }) = the same, the pose's GRIP point lands exactly on [x, y]; by = "index" | "thumb" | "tip" picks another point.   wristFor(pose, o) = only the wrist point for it.
//   POSES (grip point in brackets)
//     rest (lies on a table / lap) · relax (hangs; ang 90 = down) · open · inHand (a small hand lying in a bigger one) (palm) · palmSide (flat, seen from the side, the PALM FACE is its lower edge as typed: straight and exact) (middle of that
//     edge; use palmMeet / palmOnGlass of dg-girl.mjs) · palmGlass (front on, fingers spread, thumb on the +y side as typed: ang -90 side 1 = points up, thumb to screen right) (palm centre) · point (index tip) · touch (index tip) ·
//     fist (knuckles, the front of the fist) · pinch (between thumb and index) · hold (round a spoon / handle / frame edge; what is held runs under the fingers: draw under, thing, over) · closeOn (round a smaller hand or a
//     shoulder, seen from its back) (middle of the fingers) · wipe (back of the fingers on a cheek) (index knuckle) · over (flat over the brow) (index side, middle)
//   arm({ from: [x, y] shoulder, to: [x, y] wrist wish, bend 1 | -1 (elbow side, fixed per shot), k, size, l: [upper, fore] hh, elbow: [x, y] (instead of bend), w (line px), lt 1 | -1 (light from screen left / right), skin,
//        sleeve: { f, s, l (fill, shade, light edge), up: [half widths hh, shoulder .. elbow], fore: [elbow .. cuff], patch 0.34 (how much of the forearm the patch redraws; 1.25 = with the elbow, for an arm that lies ON a table drawn over the lap; "fore" = the whole forearm with its own outline, for an arm whose upper part is behind the body), end 0..1 (how much of the forearm it covers; 1 = to the wrist, 0.3 = rolled up), cuff: (c) => svg (drawn inside the sleeve
//        end; c = { arc(d, v0 = -1, v1 = 1) points across the sleeve d hh before its edge, at(d, v), dir, k, w }) } | null (bare), owner, far })
//      -> { svg, patch, stubHw, wrist: [x, y] (clamped softly to the reach: put the hand HERE), elbow, dir, udir }.   ORDER: arm.svg ... hand.svg, then arm.patch: the cuff lies over the wrist again (patch reuses arm.svg by id: both in one document).
//   limb({ ...arm options, hand: { pose, ang?, side, u, to, openFinger, grip?: [x, y], by?, bendMax 50 }, size }) = arm + hand solved together: the hand follows the forearm (wrist bends at most bendMax), grip lands exactly.
//      -> { arm: svg, hand: svg (hand + cuff patch), under, over, at, elbow, dir, miss px }
//   Tools: path(P, closed) (curve through points, [x, y, 1] = corner) sample tubePts tube ink(d, w) taperLine(P, w, { col }) shape form f1 rotP mid ease ss
import * as LD from "../../legend-dg-look.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { clamp, lerp, INK } = LD;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
export const D = Math.PI / 180, mixc = LD.mix;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ss = (a, b, v) => ease((v - a) / (b - a));
export const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const rotP = (p, a) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
export const lineW = (k) => 0.0125 * k + 2;                                      // the keys' line: 7 px at k 400, 3.5 px at k 120
export const SKIN = { klara: { f: "#f0cfae", s: "#d6a886" }, dg: { f: "#dfd3cb", s: "#b7a9b0" }, mama: { f: "#efc9a4", s: "#d3a07c" }, papa: { f: "#e6b88e", s: "#c48f68" } };

// ---------- drawing tools (screen px)
// a closed or open curve through hand-typed points; [x, y, 1] = a cut corner
export function path(P, closed = true) {
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1); const q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]]; const l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  const r1 = (v) => Math.round(v * 10) / 10; let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`; const g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; };
  for (let i = 0; i < last; i++) {
    const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.34, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey;
  }
  return d + (closed ? "Z" : "");
}
export function sample(P, st = 4) {
  const N = P.length, out = []; if (N < 2) return P;
  const at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
export function tubePts(C, w, { tip = true, root = false } = {}) {
  const N = C.length, L = [], R = []; let a = 0;
  for (let i = 0; i < N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N - 1, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); const h = w(i / (N - 1)), s = Math.sin(a), c = Math.cos(a); L.push([C[i][0] + s * h, C[i][1] - c * h]); R.push([C[i][0] - s * h, C[i][1] + c * h]); }
  const cap = (p, an, h, f = 0.98) => [-0.75, 0, 0.75].map((v) => [p[0] + Math.cos(an + v) * h * f, p[1] + Math.sin(an + v) * h * f]);
  const a0 = Math.atan2(C[1][1] - C[0][1], C[1][0] - C[0][0]) + Math.PI;
  return [...L, ...(tip ? cap(C[N - 1], a, w(1)) : []), ...R.reverse(), ...(root ? cap(C[0], a0, w(0)) : [])];
}
export const tube = (C, w, o) => path(tubePts(C, w, o));
// the ink line: one even stroke, a second one pushed to the lower right, so it swells there
export function ink(d, w, { col = INK, swell = 0.2 } = {}) {
  const a = `fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
  if (!swell || w < 3) return `<path d="${d}" ${a}/>`;
  const id = LD.uid("i"), o = f1(w * swell); return `<path id="${id}" d="${d}" ${a}/><use href="#${id}" x="${o}" y="${o}"/>`;
}
// a line that thins at its ends: P = points, w = widest
export function taperLine(P, w, { col = INK, a = 0.12, b = 0.12, op = 1 } = {}) {
  if (w < 2.6) return `<path d="${path(P, false)}" fill="none" stroke="${col}" stroke-width="${f1(Math.max(0.6, w * 0.72))}" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ""}/>`;   // small people: a plain stroke, a quarter of the bytes
  const C = sample(P, 3);
  return `<path d="${path(tubePts(C, (s) => w / 2 * Math.max(0.12, Math.min(1, a > 0 ? 0.12 + s / a / 2.2 : 1, b > 0 ? 0.12 + (1 - s) / b / 2.2 : 1)), { tip: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
// a painted form (screen points): shade on the far side, light edge toward the light, what lies on it, the ink. o = { w line px, k, lt 1 light from the left | -1, q shade width hh, rim hh, ink: false, open: [i, j] = ink only along these points, tone }
export function form(pts, c, inside = "", o = {}) {
  const id = LD.uid("b"), k = o.k, lt = o.lt ?? 1, q = (o.q ?? 0.05) * k, r = (o.rim ?? 0.014) * k, use = (x, y, at) => `<use href="#${id}"${x || y ? ` x="${f1(x)}" y="${f1(y)}"` : ""} ${at}/>`, w = o.w ?? lineW(k), st = `fill="none" stroke="${INK}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`;
  let s = `<defs><path id="${id}" d="${path(pts)}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>` + use(0, 0, `fill="${c.s ?? c.f}"`) + `<g clip-path="url(#${id}c)">` + (c.s ? use(-q * lt, -q * 0.55, `fill="${c.l ?? c.f}"`) + (c.l && r ? use((r - q) * lt, r * 0.8 - q * 0.55, `fill="${c.f}"`) : "") : "") + inside + `</g>`;
  if (o.ink !== false) s += o.open ? ink(path(pts.slice(o.open[0], o.open[1] + 1), false), w) : use(0, 0, st) + (w > 3 ? use(w * 0.2, w * 0.2, st) : "");
  return s;
}

// ---------- the poses. Units: 1 = an open hand from wrist to middle fingertip; wrist at 0,0; typed working toward the right, thumb up (-y)
const A = {}, FN = ["T", "I", "M", "R", "P"];
const PALM = [[0, -0.125], [0.15, -0.165], [0.32, -0.205], [0.46, -0.2], [0.53, -0.02], [0.47, 0.16], [0.32, 0.2], [0.15, 0.165], [0, 0.125]];
const add = (name, o) => { A[name] = { order: ["P", "R", "M", "I", "T"], under: [], arm: 0, palm: PALM, ...o, w: { T: [0.1, 0.062], I: [0.068, 0.055], M: [0.07, 0.057], R: [0.068, 0.055], P: [0.062, 0.048], ...(o.w ?? {}) } }; };
const px = (ox, oy, u) => (...L) => L.map((p) => [(p[0] - ox) / u, (p[1] - oy) / u]);
const up = (ox, oy, u) => (...L) => L.map((p) => [(oy - p[1]) / u, (p[0] - ox) / u]);             // a hand that points up in the key: turned to point right
{ const q = up(200, 462, 437);                                                       // key-I7b, the left hand
  add("palmGlass", { grip: [0.36, 0.0], order: ["P", "I", "R", "M", "T"], palm: q([142, 458], [110, 385], [96, 300], [128, 236], [205, 214], [275, 240], [316, 318], [304, 398], [250, 458]), lines: [q([214, 376], [232, 345], [278, 327]), q([168, 322], [186, 338], [192, 358])],
    P: q([128, 300], [102, 235], [82, 188], [67, 156]), R: q([172, 285], [165, 195], [158, 125], [154, 78]), M: q([235, 275], [240, 185], [246, 105], [249, 54]), I: q([284, 292], [308, 212], [326, 150], [340, 106]), T: q([232, 408], [308, 358], [362, 328], [412, 308]), w: { T: [0.115, 0.052], I: [0.068, 0.049], M: [0.068, 0.053], R: [0.066, 0.051], P: [0.066, 0.045] } }); }
{ const q = up(312, 640, 578);                                                       // key-I6b, the left girl's hand: palm face = the straight right edge (x 417)
  add("palmSide", { grip: q([417, 330])[0], order: ["P", "R", "I", "M", "T"], palm: q([222, 604], [244, 520], [262, 430], [276, 345], [340, 318], [417, 332, 1], [417, 470], [413, 560], [388, 648]),
    M: q([372, 400], [380, 285], [386, 185], [392, 92]), I: q([372, 400], [376, 260], [386, 170], [391, 122]), R: q([318, 400], [325, 260], [337, 175], [347, 130]), P: q([318, 400], [322, 310], [328, 250], [334, 205]), T: q([356, 560], [370, 480], [381, 420], [389, 374]), w: { M: [0.078, 0.043], I: [0.07, 0.044], R: [0.078, 0.038], P: [0.066, 0.036], T: [0.085, 0.047] } }); }
{ const q = px(98, 392, 400);                                                        // key-I1, the hand on the spoon
  add("hold", { arm: -42, order: ["T", "P", "R", "M", "I"], under: ["T"], grip: q([228, 300])[0], palm: q([80, 372], [77, 312], [100, 246], [150, 214], [204, 224], [232, 268], [226, 340], [192, 402], [136, 424]),
    T: q([176, 262], [214, 240], [238, 240], [246, 256]), I: q([168, 256], [204, 254], [224, 266], [228, 284]), M: q([164, 306], [200, 308], [222, 320], [225, 336]), R: q([158, 352], [188, 356], [206, 366], [208, 380]), P: q([146, 386], [168, 392], [182, 398], [188, 402]), w: { T: [0.07, 0.056], I: [0.07, 0.062], M: [0.07, 0.062], R: [0.064, 0.056], P: [0.052, 0.046] } }); }
add("open", { grip: [0.46, 0], T: [[0.13, -0.08], [0.3, -0.2], [0.43, -0.28], [0.55, -0.34]], I: [[0.42, -0.13], [0.62, -0.17], [0.78, -0.19], [0.9, -0.2]], M: [[0.45, -0.03], [0.66, -0.04], [0.82, -0.045], [0.95, -0.05]], R: [[0.43, 0.07], [0.62, 0.09], [0.77, 0.105], [0.89, 0.12]], P: [[0.38, 0.14], [0.53, 0.19], [0.65, 0.23], [0.75, 0.27]] });
add("over", { grip: [0.62, -0.17], arm: 0, T: [[0.12, -0.05], [0.26, 0.0], [0.38, 0.03], [0.5, 0.03]], order: ["T", "P", "R", "M", "I"], under: [], I: [[0.42, -0.13], [0.62, -0.13], [0.78, -0.12], [0.9, -0.1]], M: [[0.45, -0.03], [0.66, -0.035], [0.83, -0.03], [0.95, -0.02]], R: [[0.43, 0.07], [0.62, 0.065], [0.78, 0.06], [0.9, 0.055]], P: [[0.38, 0.145], [0.54, 0.155], [0.67, 0.15], [0.78, 0.14]] });
add("relax", { grip: [0.62, -0.06], T: [[0.12, -0.07], [0.28, -0.15], [0.42, -0.175], [0.55, -0.15]], I: [[0.42, -0.11], [0.6, -0.1], [0.73, -0.06], [0.82, 0.0]], M: [[0.45, -0.02], [0.63, 0.0], [0.76, 0.045], [0.84, 0.105]], R: [[0.42, 0.07], [0.58, 0.095], [0.7, 0.14], [0.77, 0.195]], P: [[0.37, 0.13], [0.5, 0.165], [0.6, 0.205], [0.66, 0.25]] });
add("inHand", { grip: [0.42, 0.02], T: [[0.12, -0.08], [0.28, -0.18], [0.41, -0.21], [0.53, -0.2]], I: [[0.42, -0.12], [0.61, -0.12], [0.76, -0.095], [0.87, -0.055]], M: [[0.45, -0.025], [0.65, -0.02], [0.8, 0.01], [0.91, 0.055]], R: [[0.43, 0.07], [0.61, 0.08], [0.74, 0.105], [0.84, 0.145]], P: [[0.38, 0.14], [0.52, 0.16], [0.63, 0.185], [0.71, 0.22]] });
add("rest", { arm: 14, grip: [0.7, 0.26], order: ["T", "P", "R", "M", "I"], palm: [[0, -0.12], [0.16, -0.16], [0.34, -0.16], [0.5, -0.08], [0.58, 0.06], [0.52, 0.2], [0.36, 0.25], [0.17, 0.2], [0, 0.125]], T: [[0.2, -0.04], [0.36, -0.12], [0.5, -0.13], [0.62, -0.08]], I: [[0.42, 0.0], [0.58, 0.04], [0.7, 0.11], [0.76, 0.2]], M: [[0.4, 0.07], [0.55, 0.12], [0.65, 0.18], [0.7, 0.255]], R: [[0.36, 0.12], [0.49, 0.18], [0.58, 0.23], [0.62, 0.28]], P: [[0.3, 0.16], [0.41, 0.22], [0.49, 0.26], [0.53, 0.295]] });
add("point", { arm: 0, grip: [0.97, -0.12], order: ["I", "P", "R", "M", "T"], palm: [[0, -0.125], [0.18, -0.165], [0.36, -0.2], [0.49, -0.17], [0.53, -0.02], [0.48, 0.14], [0.35, 0.2], [0.17, 0.175], [0, 0.125]], I: [[0.4, -0.12], [0.62, -0.14], [0.79, -0.135], [0.93, -0.12]], M: [[0.42, -0.02], [0.58, -0.02], [0.61, 0.05], [0.51, 0.08]], R: [[0.4, 0.06], [0.54, 0.07], [0.56, 0.13], [0.46, 0.15]], P: [[0.35, 0.12], [0.47, 0.145], [0.48, 0.195], [0.39, 0.2]], T: [[0.14, -0.02], [0.3, 0.0], [0.42, 0.0], [0.53, -0.04]], w: { T: [0.095, 0.06], I: [0.072, 0.056] } });
add("touch", { arm: -8, grip: [0.93, 0.0], I: [[0.42, -0.12], [0.62, -0.15], [0.78, -0.11], [0.89, -0.02]], M: [[0.45, -0.03], [0.62, -0.03], [0.73, 0.03], [0.77, 0.11]], R: [[0.42, 0.06], [0.56, 0.08], [0.64, 0.13], [0.65, 0.2]], P: [[0.37, 0.13], [0.48, 0.16], [0.54, 0.205], [0.54, 0.26]], T: [[0.13, -0.07], [0.29, -0.16], [0.43, -0.17], [0.55, -0.12]] });
add("wipe", { arm: -10, grip: [0.6, -0.17], T: [[0.12, 0.0], [0.26, 0.04], [0.38, 0.05], [0.5, 0.03]], order: ["T", "P", "R", "M", "I"], I: [[0.42, -0.12], [0.58, -0.12], [0.7, -0.06], [0.75, 0.03]], M: [[0.44, -0.03], [0.59, -0.02], [0.69, 0.04], [0.72, 0.12]], R: [[0.42, 0.06], [0.55, 0.075], [0.63, 0.13], [0.64, 0.2]], P: [[0.37, 0.13], [0.48, 0.15], [0.54, 0.2], [0.54, 0.25]] });
add("closeOn", { arm: -6, grip: [0.68, 0.0], T: [[0.12, -0.08], [0.28, -0.19], [0.43, -0.23], [0.56, -0.2]], I: [[0.42, -0.12], [0.6, -0.125], [0.73, -0.085], [0.8, -0.015]], M: [[0.45, -0.03], [0.63, -0.025], [0.76, 0.02], [0.82, 0.095]], R: [[0.43, 0.065], [0.59, 0.075], [0.7, 0.12], [0.75, 0.19]], P: [[0.38, 0.135], [0.51, 0.155], [0.6, 0.2], [0.64, 0.26]], w: { I: [0.07, 0.058], M: [0.072, 0.06], R: [0.07, 0.058], P: [0.062, 0.05] } });
{ const palm = [[0, -0.125], [0.17, -0.175], [0.34, -0.205], [0.46, -0.17], [0.5, -0.02], [0.45, 0.14], [0.33, 0.2], [0.17, 0.175], [0, 0.125]];
  add("pinch", { arm: -10, palm, grip: [0.78, -0.09], T: [[0.12, -0.06], [0.33, -0.05], [0.5, -0.045], [0.68, -0.06]], order: ["P", "R", "M", "I", "T"], I: [[0.4, -0.13], [0.58, -0.22], [0.7, -0.2], [0.75, -0.11]], M: [[0.42, -0.04], [0.6, -0.08], [0.69, -0.03], [0.68, 0.05]], R: [[0.4, 0.05], [0.56, 0.04], [0.63, 0.09], [0.6, 0.15]], P: [[0.35, 0.12], [0.48, 0.13], [0.53, 0.17], [0.49, 0.22]], w: { T: [0.1, 0.055], I: [0.066, 0.052] } });
  add("fist", { arm: 0, palm: [[0, -0.125], [0.15, -0.19], [0.32, -0.23], [0.46, -0.19], [0.5, -0.01], [0.46, 0.17], [0.32, 0.215], [0.15, 0.18], [0, 0.125]], grip: [0.63, -0.01], order: ["P", "R", "M", "I", "T"], T: [[0.12, -0.06], [0.28, -0.1], [0.4, -0.06], [0.47, 0.02]], I: [[0.36, -0.15], [0.52, -0.165], [0.56, -0.135], [0.5, -0.11]], M: [[0.38, -0.05], [0.54, -0.055], [0.575, -0.025], [0.52, 0.0]], R: [[0.37, 0.05], [0.52, 0.055], [0.555, 0.08], [0.5, 0.1]], P: [[0.33, 0.14], [0.47, 0.15], [0.5, 0.165], [0.45, 0.18]], w: { T: [0.09, 0.072], I: [0.074, 0.066], M: [0.074, 0.067], R: [0.072, 0.064], P: [0.062, 0.056] } }); }
export const HANDS = A;
export const SIZE = { child: { len: 0.54, w: 1.04, fing: 0.95 }, woman: { len: 0.56, w: 0.94, fing: 1 }, man: { len: 0.62, w: 1.3, fing: 0.95 } };
export const natural = (name, o = {}) => { const v = poseOf(name, o).arm; return (o.side ?? 1) > 0 ? v : 180 - v; };   // the forearm direction a pose wants at ang 0
const L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i] ?? v, u));
const PC = new Map();
function blend(a, b, u, each) {
  const o = u < 0.5 ? a : b, r = { order: o.order, under: o.under, lines: u < 0.02 ? a.lines : u > 0.98 ? b.lines : null, arm: lerp(a.arm, b.arm, u), palm: a.palm.map((p, i) => L2(p, b.palm[i], u)), grip: L2(a.grip, b.grip, u), w: {} };
  for (const f of FN) { const v = each ? each[f] : u; r[f] = a[f].map((p, i) => L2(p, b[f][i], v)); r.w[f] = L2(a.w[f], b.w[f], v); }
  return r;
}
export function poseOf(name, o = {}) {
  let a = A[name]; if (!a) throw new Error(`dg-hands: no pose "${name}" (have ${Object.keys(A).join(", ")})`);
  const u = clamp(o.u ?? 0); if (o.to && u) { const b = A[o.to]; if (!b) throw new Error(`dg-hands: no pose "${o.to}"`); a = u >= 1 ? b : blend(a, b, u); }
  if (o.openFinger) { const v = clamp(o.openFinger) * 26, b = A[o.openTo ?? "open"], e = (i) => ease((v - i * 6) / 8); a = blend(a, b, ease(v / 26) * 0.999, { I: e(0), M: e(1), R: e(2), P: e(3), T: ease((v - 4) / 18) }); }
  return a;
}
const inside = (p, Q) => { let c = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) if ((Q[i][1] > p[1]) !== (Q[j][1] > p[1]) && p[0] < (Q[j][0] - Q[i][0]) * (p[1] - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) c = !c; return c; };
export function hand(name, o = {}) {
  const P = poseOf(name, o), Z = SIZE[o.size ?? "child"], k = o.k ?? 200, S = Z.len * k * (o.scale ?? 1), side = o.side ?? 1, ang = o.ang ?? 0, sk = o.skin ?? SKIN.klara, w = o.w ?? lineW(k), slim = w * 0.25;
  const X = o.x ?? 0, Y = o.y ?? 0, cs = Math.cos(ang * D), sn = Math.sin(ang * D), T = (p) => { const x = p[0] * S * side, y = p[1] * S; return [X + x * cs - y * sn, Y + x * sn + y * cs, ...(p[2] ? [1] : [])]; };
  const F = {}; for (const f of FN) { let c = P[f]; if (Z.fing !== 1 && name !== "palmSide" && o.to !== "palmSide") c = c.map((p, i) => i === 0 ? p : [c[0][0] + (p[0] - c[0][0]) * Z.fing, c[0][1] + (p[1] - c[0][1]) * Z.fing]);
    const flat = name === "palmSide" && (!o.to || !o.u) || o.to === "palmSide" && o.u >= 1, C = sample(c.map(T), S < 75 ? 2 : 4), [w0, w1] = P.w[f].map((v) => v * S * (flat ? 1 : Z.w)), hw = (s) => Math.max(1, lerp(w0, w1, Math.pow(s, 0.85)) - (flat ? 0 : slim)); F[f] = { C, hw, tip: C[C.length - 1], pts: tubePts(C, hw) }; }
  const palm = P.palm.map(T), hid = LD.uid("g"), line = `stroke="${INK}" stroke-width="${f1(w * 1.75)}" stroke-linejoin="round" stroke-linecap="round"`, wr = [X, Y];
  const flex = (o.fdir ?? (side > 0 ? P.arm + ang : 180 - P.arm + ang)) * D, L = (o.stub ?? 0.16) * k, hw0 = 0.115 * S * Z.w * 1.02, C0 = [-1, -0.6, -0.25, 0.1, 0.35].map((v) => [X + Math.cos(flex) * L * v, Y + Math.sin(flex) * L * v]);   // the wrist: part of the same outline
  const shw = o.stubHw, stub = o.stub === 0 ? null : tubePts(C0, (v) => shw ? lerp(shw(L * (1 - v * 1.35)), hw0, ss(0.35, 0.9, v)) : lerp(hw0 * 0.94, hw0, v), { tip: false });
  const defs = `<defs><path id="${hid}p" d="${path(palm)}"/>${stub ? `<path id="${hid}w" d="${path(stub)}"/>` : ""}${FN.map((f) => `<path id="${hid}${f}" d="${path(F[f].pts)}"/>`).join("")}</defs>`, all = (L3, at) => L3.map((f) => `<use href="#${hid}${f}" ${at}/>`).join("");
  const isU = (f) => (o.under ?? P.under).includes(f), U = P.order.filter(isU), O = P.order.filter((f) => !isU(f));
  const c = palm.reduce((a, p) => [a[0] + p[0] / palm.length, a[1] + p[1] / palm.length], [0, 0]), sx = 0.05 * S, sy = 0.075 * S;
  // a finger: its own line fades out toward the root (the cut between two fingers), then skin, then a soft shade on its lower side
  const finger = (f) => { const q = F[f]; if (S < 75) { const m = q.C.length - 1, c = q.C.slice(Math.round(m * 0.34)); return `<path d="${path(c, false)}" fill="none" stroke="${INK}" stroke-width="${f1(2 * q.hw(0.7) + w * 1.3)}" stroke-linejoin="round"/><use href="#${hid}${f}" fill="${sk.f}"/>`; } return `<path d="${tube(q.C.slice(1), (v) => { const u = lerp(1 / (q.C.length - 1), 1, v); return q.hw(u) - 1 + (w * 0.68 + 1) * clamp((u - 0.12) * 2.2); })}" fill="${INK}"/><use href="#${hid}${f}" fill="${sk.f}"/>` + (S > 75 ? `<path d="${path(tubePts(q.C.slice(3), (u) => q.hw(0.25 + u * 0.75) * 0.42 * Math.sin(Math.PI * clamp(0.1 + u * 0.82))).map(([x, y]) => [x + q.hw(0.6) * 0.3, y + q.hw(0.6) * 0.42]))}" fill="${sk.s}" opacity=".38"/>` : ""); };
  const under = U.length ? `${defs}${all(U, `fill="${INK}" ${line}`)}` + U.map(finger).join("") : "";
  let over = (U.length ? "" : defs) + (stub ? `<path d="${path(stub.slice(0, 5), false)}${path(stub.slice(5), false)}" fill="none" ${line.replace("round\"/", "round\"")}/>` : "") + all(["p", ...O], `fill="${INK}" ${line}`) + all([...(stub ? ["w"] : []), "p"], `fill="${sk.f}"`);
  const id = LD.uid("h"); over += `<clipPath id="${id}"><use href="#${hid}p"/>${stub ? `<use href="#${hid}w"/>` : ""}</clipPath><g clip-path="url(#${id})"><path d="${path(palm.map((p) => [p[0] + (p[0] - c[0]) * 0.1 + sx * 2, p[1] + sy * 2.6]))}" fill="${sk.s}" opacity=".34"/></g>`;
  over += O.map(finger).join("");
  if (P.lines && S > 70) over += P.lines.map((l) => taperLine(l.map(T), w * 0.45, { col: sk.s, a: 0.4, b: 0.4 })).join("");
  if (o.after) over += o.after;
  const at = { wrist: wr, tip: F.M.tip, index: F.I.tip, thumb: F.T.tip, ring: F.R.tip, pinky: F.P.tip, grip: T(P.grip), palm: c, get outline() {   // the silhouette, finger by finger, points that lie inside another part left out
    const polys = { p: palm.map((q) => q.slice(0, 2)), ...Object.fromEntries(FN.map((f) => [f, F[f].pts])) }, order = name === "palmGlass" || o.to === "palmGlass" ? ["P", "R", "M", "I", "T"] : ["T", "I", "M", "R", "P"], out = [];
    const seq = [["p", [0, 1, 2]], ...order.map((f) => [f, null]), ["p", [6, 7, 8]]];
    for (const [f, ix] of seq) for (const q of ix ? ix.map((i) => polys.p[i]) : polys[f]) if (!Object.entries(polys).some(([g, Q]) => g !== f && inside(q, Q))) out.push([q[0], q[1]]);
    return out; } };
  if (o.owner) logHand({ owner: o.owner, wrist: wr, tip: at.tip, grip: at.grip, pose: name, headH: k * 0.9, holds: o.holds, touch: o.touch, reach: o.reach, big: true, cover: o.cover, arm: o.arm });
  return { svg: under + over, under, over, at, arm: P.arm };
}
// where the wrist must be so that the pose's grip point lands on o.grip
export function wristFor(name, o) {
  const P = poseOf(name, o), Z = SIZE[o.size ?? "child"], S = Z.len * (o.k ?? 200) * (o.scale ?? 1), side = o.side ?? 1, key = { index: "I", thumb: "T", tip: "M" }[o.by], fg = name === "palmSide" ? 1 : Z.fing;
  const q = key ? P[key][3].map((v, i) => P[key][0][i] + (v - P[key][0][i]) * fg) : P.grip, r = rotP([q[0] * S * side, q[1] * S], o.ang ?? 0); return [o.grip[0] - r[0], o.grip[1] - r[1]];
}
export function handAt(name, o) { const [x, y] = wristFor(name, o); return hand(name, { ...o, x, y }); }

// ---------- the arm: a full sleeve over two soft tubes that share an elbow, one outline
export const REACH = { child: [0.72, 0.64], woman: [1.0, 0.92], man: [1.1, 1.02] };
const BARE = { child: [[0.12, 0.115, 0.1], [0.1, 0.09, 0.062]], woman: [[0.125, 0.12, 0.105], [0.105, 0.095, 0.064]], man: [[0.2, 0.19, 0.165], [0.17, 0.155, 0.09]] };
export function arm(o) {
  const size = o.size ?? "child", k = o.k, [l1, l2] = (o.l ?? REACH[size]).map((v) => v * k), S = o.from, w = o.w ?? lineW(k), sl = o.sleeve, sk = o.skin ?? SKIN.klara, lt = o.lt ?? 1; let W = o.to.slice(0, 2);
  let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1; const max = (l1 + l2) * 0.995, soft = max * 0.95;
  if (d > soft) { const e = soft + (max - soft) * (1 - Math.exp(-(d - soft) / (max - soft))); W = [S[0] + dx / d * e, S[1] + dy / d * e]; dx = W[0] - S[0]; dy = W[1] - S[1]; d = e; }
  const near = Math.max(d, Math.abs(l1 - l2) + 0.1 * k), ca = clamp((l1 * l1 + near * near - l2 * l2) / (2 * l1 * near), -1, 1), a = Math.atan2(dy, dx) + (o.bend ?? 1) * Math.acos(ca), El = o.elbow ?? [S[0] + Math.cos(a) * l1, S[1] + Math.sin(a) * l1];
  const fd = Math.atan2(W[1] - El[1], W[0] - El[0]), ud = Math.atan2(El[1] - S[1], El[0] - S[0]), bendA = Math.abs(((fd - ud) / D + 540) % 360 - 180), n = [-Math.sin(fd), Math.cos(fd)], f = [Math.cos(fd), Math.sin(fd)], line = `stroke="${INK}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"`, slim = w * 0.4;
  const prof = (ws, s) => { const m = ws.length - 1, i = Math.min(m - 1, Math.floor(s * m)), v = s * m - i; return Math.max(1, lerp(ws[i], ws[i + 1], v * v * (3 - 2 * v)) * k - slim); };
  const seg = (A0, B0, ws, op) => tubePts(Array.from({ length: 7 }, (_, i) => mid(A0, B0, i / 6)), (s) => prof(ws, s), op);
  const gid = LD.uid("a"); let body = "", patch = "", cuffAt = null;
  const two = (U, Fo, c, inF = "", inU = "") => { const i1 = `${gid}u${c === sl ? "" : "b"}`, i2 = `${gid}f${c === sl ? "" : "b"}`, q = 0.05 * k, r = 0.013 * k;
    const one = (i, x) => `<clipPath id="${i}c"><use href="#${i}"/></clipPath><use href="#${i}" fill="${c.s}"/><g clip-path="url(#${i}c)">${c.l ? `<use href="#${i}" x="${f1(-q * lt)}" y="${f1(-q * 0.7)}" fill="${c.l}"/><use href="#${i}" x="${f1((r - q) * lt)}" y="${f1(r - q * 0.7)}" fill="${c.f}"/>` : `<use href="#${i}" x="${f1(-q * lt * 0.7)}" y="${f1(-q * 0.5)}" fill="${c.f}"/>`}${x}</g>`;
    return `<defs><path id="${i1}" d="${path(U)}"/><path id="${i2}" d="${path(Fo)}"/></defs><use href="#${i1}" fill="${INK}" ${line}/><use href="#${i2}" fill="${INK}" ${line}/>` + one(i1, inU) + `<g id="${i2}g">${one(i2, inF)}</g>`; };
  // the fold in the crook: starts in the true inner corner of the two tubes and runs along the forearm's inner edge, so a tightly bent arm keeps its forearm in front
  const crease = (r) => { if (bendA < 20) return ""; const fl = Math.hypot(W[0] - El[0], W[1] - El[1]), sg = Math.sign(Math.sin(fd - ud)) || 1, t0 = Math.min(fl * 0.86, r / Math.tan(Math.max(0.12, (180 - bendA) / 2 * D))), e = (t, v) => [El[0] + f[0] * t + n[0] * sg * r * v, El[1] + f[1] * t + n[1] * sg * r * v], t1 = t0 - Math.max(0.16 * k, t0 * 0.85); return taperLine([e(t0, 0.98), e(lerp(t0, t1, 0.5), 0.95), e(t1, 0.72)], w * 0.95, { a: 0, b: 0.75 }); };
  const wp = BARE[size]; const bare = () => two(seg(S, El, wp[0], { root: true }), seg(El, W, wp[1], { root: true, tip: true }), { f: sk.f, s: mixc(sk.f, sk.s, 0.6) }) + crease(wp[0][2] * k);
  if (!sl) body = bare();
  else {
    const uw = sl.up ?? [0.17, 0.19, 0.18], fw = sl.fore ?? [0.18, 0.175, 0.155, 0.135], end = sl.end ?? 1; if (end < 0.97) body += bare();
    const Cw = mid(El, W, end), h = prof(fw, 1), bul = (sl.bulge ?? 0.045) * k, Fo = seg(El, Cw, fw, { root: true, tip: false }), len = Math.hypot(Cw[0] - El[0], Cw[1] - El[1]);
    Fo.splice(7, 0, [Cw[0] - n[0] * -h * -1 + f[0] * bul * 0.15, Cw[1] - n[1] * h + f[1] * bul * 0.15], [Cw[0] - n[0] * h * 0.55 + f[0] * bul * 0.8, Cw[1] - n[1] * h * 0.55 + f[1] * bul * 0.8], [Cw[0] + f[0] * bul, Cw[1] + f[1] * bul], [Cw[0] + n[0] * h * 0.55 + f[0] * bul * 0.8, Cw[1] + n[1] * h * 0.55 + f[1] * bul * 0.8]); Fo.splice(6, 1); 
    const at = (q, v) => { const s = clamp(1 - q * k / len), hh = prof(fw, s); return [Cw[0] - f[0] * q * k + n[0] * v * hh + f[0] * bul * (1 - v * v), Cw[1] - f[1] * q * k + n[1] * v * hh + f[1] * bul * (1 - v * v)]; };
    cuffAt = { at, arc: (q, v0 = -1, v1 = 1) => Array.from({ length: 7 }, (_, i) => at(q, lerp(v0, v1, i / 6))), dir: fd / D, k, w };
    const ds = n[1] >= 0 ? 1 : -1, w1 = h, fold = `<path d="${path([at(len / k * 1.0, ds * 0.85), at(len / k * 0.72, ds * 0.34), [...at(Math.min(0.4, len / k * 0.6), ds * 0.02), 1], at(len / k * 0.66, ds * 0.66), at(len / k * 0.86, ds * 1.05), at(len / k * 1.1, ds * 1.3)])}" fill="${sl.s}" opacity=".7"/>`;   // one hand-cut fold on the underside, from the elbow toward the cuff
    body += two(seg(S, El, uw, { root: true }), Fo, sl, (end > 0.5 ? fold : "") + (sl.cuff ? sl.cuff(cuffAt) : "")) + (bendA > 20 ? crease(uw[uw.length - 1] * k) : "");
    const pq = (q, v) => [Cw[0] - f[0] * q * k + n[0] * v * k, Cw[1] - f[1] * q * k + n[1] * v * k], whole = sl.patch === "fore", pr = whole ? 1 : sl.patch ?? 0.34, pb = len / k * Math.min(1, pr) + Math.max(0, pr - 1), ph = (q) => pr > 1 ? 0.27 : (prof(fw, clamp(1 - q * k / len)) + w * 0.95) / k, pc = [pq(pb, -ph(pb)), pq(pb / 2, -ph(pb / 2)), pq(0, -ph(0)), pq(-0.14, -0.2), pq(-0.14, 0.2), pq(0, ph(0)), pq(pb / 2, ph(pb / 2)), pq(pb, ph(pb))]; patch = `<clipPath id="${gid}p"><path d="M${pc.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z"/></clipPath><g clip-path="url(#${gid}p)"><g opacity=".999"><use href="#${gid}"/></g></g>`; if (whole) patch = `<use href="#${gid}f" fill="${INK}" ${line}/><use href="#${gid}fg"/>`; if (end < 0.8) patch = "";
  }
  if (o.owner) logArm({ owner: o.owner, shoulder: S, elbow: El, wrist: W, k: 1, headH: k * (size === "child" ? 0.72 : 0.92), headW: 0.8 * k, handLen: SIZE[size].len * k, sleeveW: 0.36 * k, cuff: W, glove: W, side: o.side ?? true, holding: !!o.holding, edge: o.edge, fore: o.fore ?? 1 });
  const fl = Math.hypot(W[0] - El[0], W[1] - El[1]) || 1, bareEnd = !sl || (sl.end ?? 1) < 0.97;
  return { svg: `<g id="${gid}">${body}</g>`, patch, wrist: W, elbow: El, dir: fd / D, udir: ud / D, stubHw: bareEnd ? (q) => prof(wp[1], clamp(1 - q / fl)) : null };
}
export function limb(o) {
  const h = o.hand ?? {}, size = o.size ?? "child", side = h.side ?? 1, base = { ...h, k: o.k, size, side, skin: o.skin, w: o.w }; let ang = h.ang ?? 0, Ar, want; const bm = h.bendMax ?? 50, fix = h.fix;
  for (let i = 0; i < 5; i++) {
    want = h.grip ? wristFor(h.pose ?? "relax", { ...base, ang }) : o.to; Ar = arm({ ...o, to: want, size, owner: i === 4 ? o.owner : null, holding: !!h.holds }); if (i === 4 || fix) { if (fix && i < 4) { continue; } break; }
    let e = Ar.dir - natural(h.pose ?? "relax", { ...base }) - ang; e = ((e + 540) % 360 + 360) % 360 - 180; ang += h.ang === undefined ? (h.grip ? (Math.abs(e) > 8 ? e - Math.sign(e) * 8 : 0) : e) : Math.abs(e) > bm ? e - Math.sign(e) * bm : 0;
  }
  const H = hand(h.pose ?? "relax", { ...base, x: Ar.wrist[0], y: Ar.wrist[1], ang, fdir: Ar.dir, stubHw: Ar.stubHw, owner: o.owner });
  return { arm: Ar.svg, hand: H.under + H.over + Ar.patch, under: H.under, over: H.over + Ar.patch, at: H.at, elbow: Ar.elbow, dir: Ar.dir, miss: Math.hypot(Ar.wrist[0] - want[0], Ar.wrist[1] - want[1]) };
}
