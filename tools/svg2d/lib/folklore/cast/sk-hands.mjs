// The Selkie's skin: SIMPLE MITTEN HANDS, SLEEVED ARMS and the puppets' drawing tools, for Inga, Mom and Dad (P1, 22 Dec 2026). A fork of dg-hands.mjs on SK: same calls, same pose names; the hand itself is new:
// ONE clean silhouette (palm + finger block, at most 3 short round lobes at its end) + a clear thumb. No knuckles, nails, joint lines, palm lines. Jonny's fixed rule: never put fingers back in.
// ============================== USAGE ==============================
//   import { hand, handAt, wristFor, natural, arm, limb, SIZE, lineW } from "./sk-hands.mjs";      pure functions; per frame SK.resetIds(); SK.mood(..) first (the skin colours follow the mood by themselves)
//   hand(pose, { x, y (WRIST, screen px), ang (deg added to the pose; 0 = works toward screen right, thumb on the UPPER side; -90 = points up), k (px per hh of its owner), side 1 | -1 (-1 mirrors: works toward screen left, thumb up),
//        size "child" | "woman" | "man", skin: { f, s } (default SKIN.inga | SKIN.mom | SKIN.dad by size), lt 1 | -1 (light from screen left | right), fdir + stubHw (= arm().dir and arm().stubHw: the wrist follows the forearm; stub: 0 = no wrist),
//        u + to (blend to another pose, any two blend cleanly), openFinger 0..1 (lets go: = a blend to openTo, default "open"), w (line px), owner "inga" | "mom" | "dad" (logs for the gates), holds, touch, marks (h) => svg clipped to the hand
//        (h = { at, T: ([x, y] hand units) -> px, k, S }: cracks, salt, wet) })
//      -> { svg, under, over, at: { wrist, tip, index, thumb, ring, pinky, grip, palm, outline: [[x, y] ...] } }      under = what goes BEHIND a held thing (the thumb of "hold"), over = the rest; svg = both
//   handAt(pose, { grip: [x, y], ... }) = the pose's GRIP point lands exactly there; by = "index" | "thumb" | "tip" picks another point.   wristFor(pose, o) = only the wrist point for it.
//   POSES (grip point)   rest (lies on a quilt, a rim, a head) (middle of the fingers' underside) · relax (hangs) · open (flat, friendly) (palm) · inHand (lies in a bigger hand) (palm) · palmSide (flat, from the side; palm = its straight LOWER edge) ·
//      palmGlass (front on, flat on wood / glass, thumb on the +y side as typed) (palm) · point (one short finger) (its tip) · touch (one finger, softer: a tap, lips) (its tip) · fist (front) · pinch (between thumb and fingers) ·
//      hold (round a handle / an edge: draw under, thing, over) · closeOn (round a wrist, a shoulder, a hide) (middle of the fingers) · wipe (back of the fingers on a cheek) · over (flat on a brow / a head) (index side, middle)
//   arm({ from: [x, y] shoulder, to: [x, y] wrist wish, bend 1 | -1 (elbow side, fixed per shot), k, size, l: [upper, fore] hh, elbow: [x, y] (instead of bend), w, lt, skin,
//        sleeve: { f, s, l (fill, shade, light edge), up: [half widths hh, shoulder .. elbow], fore: [elbow .. cuff], bulge (cuff end), end 0..1 (sleeve stops there: rolled up), patch 0.34 (how much of the forearm the patch redraws; "fore" = the whole forearm),
//        cuff: (c) => svg on the forearm's end; c = { arc(d, v0 = -1, v1 = 1) points across the sleeve d hh before its edge, at(d, v), dir, k, w } } | null (bare), owner, far })
//      -> { svg, patch, stubHw, wrist (clamped softly to the reach: put the hand HERE), elbow, dir, udir }.   ORDER: arm.svg ... hand.svg, then arm.patch (the cuff over the wrist; both in one document).
//   limb({ ...arm options, hand: { pose, ang?, side, u, to, grip?: [x, y], by?, bendMax 50, marks }, size }) = arm + hand solved together; grip lands exactly -> { arm: svg, hand: svg (hand + cuff patch), under, over, at, elbow, dir, miss px }
//   Tools: path(P, closed) (curve through points, [x, y, 1] = corner) sample tubePts tube ink(d, w) taperLine(P, w, { col }) form f1 rotP mid ease ss
import * as LD from "../../legend-sk-look.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { clamp, lerp, INK } = LD;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
export const D = Math.PI / 180, mixc = LD.mix;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const ss = (a, b, v) => ease((v - a) / (b - a));
export const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const rotP = (p, a) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
export const lineW = (k) => 0.0125 * k + 2;                                      // the keys' line: 7 px at k 400, 3.5 px at k 120
const WHO = { child: "inga", woman: "mom", man: "dad" };
export const SKIN = { get inga() { return { f: LD.M.skin, s: LD.M.skinS }; }, get mom() { return { f: LD.M.mskin, s: LD.M.mskinS }; }, get dad() { return { f: LD.M.dskin, s: LD.M.dskinS }; } };   // live: the mood decides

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

// ---------- the mitten poses. Units: 1 = wrist to a stretched middle fingertip of the old hands; wrist at 0,0; typed working toward the right, thumb up (-y)
// B = centre line of the finger block (4 points), bw = its half widths [root, middle, end], nd = how deep the lobes are cut, T = thumb, I = one pointing finger (else it hides in the block), arm = the forearm's direction
const A = {};
const PALM = [[0, -0.12], [0.15, -0.16], [0.32, -0.2], [0.46, -0.19], [0.52, -0.02], [0.46, 0.16], [0.32, 0.19], [0.15, 0.16], [0, 0.12]];
const add = (name, o) => { const B = o.B, hid = B.map((p) => [p[0] - 0.03, p[1] - 0.06]); A[name] = { arm: 0, palm: PALM, bw: [0.19, 0.2, 0.175], nd: 0.055, tw: [0.095, 0.07], iw: [0.075, 0.062], I: hid, one: 0, under: [], ...o }; };
add("open", { grip: [0.46, 0], B: [[0.32, 0], [0.54, -0.01], [0.72, -0.015], [0.88, -0.015]], T: [[0.12, -0.07], [0.27, -0.2], [0.37, -0.3], [0.45, -0.38]], nd: 0.075 });
add("relax", { grip: [0.62, 0], B: [[0.32, 0], [0.53, 0.005], [0.69, 0.04], [0.82, 0.11]], T: [[0.12, -0.07], [0.28, -0.16], [0.41, -0.19], [0.54, -0.16]], bw: [0.19, 0.19, 0.155] });
add("rest", { arm: 14, grip: [0.62, 0.22], B: [[0.32, 0.02], [0.53, 0.045], [0.69, 0.1], [0.81, 0.18]], T: [[0.16, -0.04], [0.33, -0.13], [0.48, -0.14], [0.6, -0.08]], bw: [0.18, 0.18, 0.145] });
add("cheek", { grip: [0.42, -0.02], B: [[0.32, 0], [0.54, 0.0], [0.72, 0.02], [0.86, 0.06]], T: [[0.12, -0.07], [0.25, -0.24], [0.33, -0.38], [0.38, -0.52]], bw: [0.19, 0.195, 0.165], tw: [0.1, 0.078], nd: 0.06 });   // open, soft, laid along a cheek: the fingers lie by the ear, the thumb on the cheek; "cheekW" = the thumb at the end of its stroke
add("cheekW", { grip: [0.42, -0.02], B: [[0.32, 0], [0.54, 0.0], [0.72, 0.02], [0.86, 0.06]], T: [[0.12, -0.07], [0.22, -0.25], [0.26, -0.4], [0.25, -0.54]], bw: [0.19, 0.195, 0.165], tw: [0.1, 0.078], nd: 0.06 });
add("inHand", { grip: [0.42, 0.02], B: [[0.32, 0], [0.54, 0.0], [0.71, 0.02], [0.86, 0.05]], T: [[0.12, -0.08], [0.28, -0.19], [0.41, -0.23], [0.53, -0.21]], bw: [0.19, 0.19, 0.16] });
add("palmSide", { grip: [0.5, 0.18], palm: [[0, -0.11], [0.2, -0.1], [0.36, -0.07], [0.5, -0.02], [0.58, 0.08], [0.52, 0.18, 1], [0.3, 0.18], [0.14, 0.17], [0, 0.12]], B: [[0.36, 0.05], [0.55, 0.095], [0.75, 0.12], [0.92, 0.13]], bw: [0.12, 0.085, 0.05], nd: 0, T: [[0.14, 0.02], [0.27, 0.0], [0.38, -0.02], [0.5, -0.04]], tw: [0.08, 0.058] });
add("palmGlass", { grip: [0.36, 0], B: [[0.32, -0.02], [0.54, -0.03], [0.73, -0.035], [0.9, -0.035]], bw: [0.19, 0.22, 0.205], nd: 0.1, T: [[0.1, 0.09], [0.27, 0.23], [0.37, 0.34], [0.45, 0.43]] });
add("over", { grip: [0.6, -0.17], B: [[0.32, 0], [0.54, 0], [0.72, 0.015], [0.87, 0.045]], T: [[0.12, 0.0], [0.26, 0.05], [0.38, 0.08], [0.48, 0.09]], under: ["T"] });
add("point", { one: 1, grip: [0.8, -0.14], I: [[0.3, -0.12], [0.5, -0.15], [0.65, -0.15], [0.78, -0.14]], iw: [0.09, 0.08], B: [[0.26, 0.04], [0.38, 0.055], [0.46, 0.075], [0.52, 0.095]], bw: [0.16, 0.15, 0.125], nd: 0, T: [[0.12, -0.02], [0.25, -0.02], [0.36, 0.01], [0.45, 0.05]] });   // the finger on the EDGE of a round fist, short and thick: never a finger out of the middle
add("touch", { one: 1, arm: -8, grip: [0.88, 0.0], I: [[0.36, -0.1], [0.58, -0.13], [0.74, -0.1], [0.85, -0.02]], B: [[0.3, 0.01], [0.48, 0.02], [0.6, 0.07], [0.67, 0.13]], bw: [0.17, 0.165, 0.14], T: [[0.12, -0.03], [0.28, -0.04], [0.42, 0.0], [0.54, 0.03]] });
add("wipe", { arm: -10, grip: [0.6, -0.17], B: [[0.32, 0], [0.5, -0.01], [0.63, 0.03], [0.71, 0.1]], T: [[0.12, 0.02], [0.26, 0.05], [0.38, 0.06], [0.48, 0.05]], under: ["T"], bw: [0.19, 0.19, 0.16] });
add("closeOn", { arm: -6, grip: [0.62, 0.02], B: [[0.32, 0], [0.54, -0.01], [0.69, 0.03], [0.79, 0.11]], T: [[0.12, -0.08], [0.28, -0.2], [0.42, -0.25], [0.55, -0.21]], bw: [0.19, 0.2, 0.17], nd: 0.065 });
add("pinch", { arm: -10, grip: [0.76, -0.11], B: [[0.32, 0.01], [0.52, 0.0], [0.66, -0.03], [0.75, -0.08]], T: [[0.12, -0.08], [0.32, -0.2], [0.52, -0.24], [0.7, -0.19]], bw: [0.18, 0.16, 0.12] });
add("fist", { grip: [0.6, 0], palm: [[0, -0.12], [0.15, -0.18], [0.32, -0.215], [0.45, -0.18], [0.5, -0.01], [0.45, 0.16], [0.32, 0.2], [0.15, 0.17], [0, 0.12]], B: [[0.26, 0], [0.4, 0], [0.5, 0.005], [0.58, 0.01]], bw: [0.19, 0.205, 0.185], nd: 0.045, T: [[0.12, -0.07], [0.27, -0.12], [0.39, -0.07], [0.47, 0.02]] });
add("hold", { arm: -42, grip: [0.31, -0.2], palm: [[-0.045, -0.05], [-0.05, -0.2], [0.0, -0.35], [0.12, -0.44], [0.25, -0.4], [0.3, -0.27], [0.28, -0.1], [0.2, 0.05], [0.07, 0.1]], B: [[0.08, -0.17], [0.16, -0.17], [0.24, -0.165], [0.31, -0.155]], bw: [0.2, 0.21, 0.19], nd: 0.05, T: [[0.18, -0.32], [0.29, -0.37], [0.36, -0.37], [0.43, -0.33]], under: ["T"] });
export const HANDS = A;
export const SIZE = { child: { len: 0.54, w: 1.06 }, woman: { len: 0.57, w: 0.95 }, man: { len: 0.66, w: 1.1 } };
export const natural = (name, o = {}) => { const v = poseOf(name, o).arm; return (o.side ?? 1) > 0 ? v : 180 - v; };   // the forearm direction a pose wants at ang 0
const L2 = (a, b, u) => a.map((v, i) => lerp(v, b[i] ?? v, u)), LL = (a, b, u) => a.map((p, i) => L2(p, b[i], u));
export function poseOf(name, o = {}) {
  const get = (q) => { if (!A[q]) throw new Error(`sk-hands: no pose "${q}" (have ${Object.keys(A).join(", ")})`); return A[q]; }, mixP = (a, b, u) => u <= 0 ? a : u >= 1 ? b : { under: (u < 0.5 ? a : b).under, arm: lerp(a.arm, b.arm, u), nd: lerp(a.nd, b.nd, u), one: Math.max(a.one, b.one), palm: LL(a.palm, b.palm, u), B: LL(a.B, b.B, u), T: LL(a.T, b.T, u), I: LL(a.I, b.I, u), bw: L2(a.bw, b.bw, u), tw: L2(a.tw, b.tw, u), iw: L2(a.iw, b.iw, u), grip: L2(a.grip, b.grip, u) };
  let a = get(name); if (o.to) a = mixP(a, get(o.to), clamp(o.u ?? 0)); if (o.openFinger) a = mixP(a, get(o.openTo ?? "open"), ease(o.openFinger)); return a;
}
const inside = (p, Q) => { let c = false; for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) if ((Q[i][1] > p[1]) !== (Q[j][1] > p[1]) && p[0] < (Q[j][0] - Q[i][0]) * (p[1] - Q[i][1]) / (Q[j][1] - Q[i][1]) + Q[i][0]) c = !c; return c; };
// the finger block: one shape, its end cut into three soft lobes (nd 0 = one round end). -> { pts, notch: [[from, to] x 2], lobe: [3 tips] } in hand units
function block(P, zw) {
  const C = sample(P.B, 3), N = C.length - 1, wd = (s) => (s < 0.5 ? lerp(P.bw[0], P.bw[1], s * 2) : lerp(P.bw[1], P.bw[2], s * 2 - 1)) * zw, U = [], V = []; let a = 0;
  for (let i = 0; i <= N; i++) { const p = C[Math.max(0, i - 1)], q = C[Math.min(N, i + 1)]; a = Math.atan2(q[1] - p[1], q[0] - p[0]); if (i < N && (i % 2 === 0)) { const h = wd(i / N); U.push([C[i][0] + Math.sin(a) * h, C[i][1] - Math.cos(a) * h]); V.push([C[i][0] - Math.sin(a) * h, C[i][1] + Math.cos(a) * h]); } }
  const e = C[N], h = wd(1), f = [Math.cos(a), Math.sin(a)], g = [-f[1], f[0]], at = (v, d) => [e[0] + g[0] * v * h + f[0] * d, e[1] + g[1] * v * h + f[1] * d], r = h * 0.36, n = P.nd;
  const tip = [at(-0.97, -r * 0.55), at(-0.68, r * 0.42), n > 0.02 ? [...at(-0.34, r * 0.5 - n * 0.75), 1] : at(-0.34, r * 0.72), at(0.02, r * 0.85), n > 0.02 ? [...at(0.38, r * 0.42 - n * 0.75), 1] : at(0.38, r * 0.6), at(0.72, r * 0.18), at(0.98, -r * 0.8)];
  return { pts: [...U, ...tip, ...V.reverse()], notch: n > 0.02 ? [[at(-0.34, r * 0.5 - n * 0.7), at(-0.33, r * 0.5 - n * 2.6)], [at(0.38, r * 0.42 - n * 0.7), at(0.36, r * 0.42 - n * 2.3)]] : [], lobe: [at(-0.68, r * 0.42), at(0.02, r * 0.85), at(0.72, r * 0.18)] };
}
export function hand(name, o = {}) {
  const P = poseOf(name, o), size = o.size ?? "child", Z = SIZE[size], k = o.k ?? 200, S = Z.len * k * (o.scale ?? 1), side = o.side ?? 1, ang = o.ang ?? 0, sk = o.skin ?? SKIN[WHO[size]], w = o.w ?? lineW(k), lt = o.lt ?? 1;
  const X = o.x ?? 0, Y = o.y ?? 0, cs = Math.cos(ang * D), sn = Math.sin(ang * D), T = (p) => { const x = p[0] * S * side, y = p[1] * S; return [X + x * cs - y * sn, Y + x * sn + y * cs, ...(p[2] ? [1] : [])]; };
  const B = block(P, Z.w), palm = P.palm.map((p) => T([p[0], p[1] * Z.w])), bl = B.pts.map(T), hid = LD.uid("g"), wr = [X, Y], fine = S > 60;
  const fing = (C, ws) => { const q = sample(C.map(T), 3), hw = (s) => Math.max(1, lerp(ws[0], ws[1], Math.pow(s, 0.85)) * S * Z.w); return { C: q, hw, tip: q[q.length - 1], pts: tubePts(q, hw) }; }, Th = fing(P.T, P.tw), I = P.one ? fing(P.I, P.iw) : null;
  const flex = (o.fdir ?? (side > 0 ? P.arm + ang : 180 - P.arm + ang)) * D, L = (o.stub ?? 0.16) * k, hw0 = 0.12 * S * Z.w, C0 = [-1, -0.6, -0.25, 0.1, 0.35].map((v) => [X + Math.cos(flex) * L * v, Y + Math.sin(flex) * L * v]);   // the wrist: part of the same outline
  const shw = o.stubHw, stub = o.stub === 0 ? null : tubePts(C0, (v) => shw ? lerp(shw(L * (1 - v * 1.35)), hw0, ss(0.35, 0.9, v)) : lerp(hw0 * 0.96, hw0, v), { tip: false });
  const ids = { p: palm, b: bl, t: Th.pts, ...(I ? { i: I.pts } : {}), ...(stub ? { w: stub } : {}) }, use = (q, at, dx = 0, dy = 0) => `<use href="#${hid}${q}"${dx || dy ? ` x="${f1(dx)}" y="${f1(dy)}"` : ""} ${at}/>`;
  const defs = `<defs>${Object.entries(ids).map(([q, v]) => `<path id="${hid}${q}" d="${path(v)}"/>`).join("")}</defs>`, line = `fill="${INK}" stroke="${INK}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round"`, qx = 0.05 * S * lt, qy = 0.065 * S;
  // a form of one or more shapes that belong together: shade first, the light tone pushed toward the light, no line between them
  const cel = (Q, extra = "") => { const id = LD.uid("h"); return Q.map((q) => use(q, `fill="${sk.s}"`)).join("") + `<clipPath id="${id}">${Q.map((q) => use(q, "")).join("")}</clipPath><g clip-path="url(#${id})">${Q.map((q) => use(q, `fill="${sk.f}"`, -qx, -qy)).join("")}${extra}</g>`; };
  const root = (F, r = 0.3) => `<path d="${tube(F.C.slice(1), (v) => F.hw(lerp(0.1, 1, v)) - 1 + (w * 0.72 + 1) * clamp((v - r * 0.3) * 2.4))}" fill="${INK}"/>`;
  const thumbUnder = P.under.includes("T"), main = [...(stub ? ["w"] : []), "p", "b"], at = { wrist: wr, tip: T(B.lobe[1]), index: I ? I.tip : T(B.lobe[0]), thumb: Th.tip, ring: T(B.lobe[2]), pinky: T(B.lobe[2]), grip: T(P.grip), palm: T([0.32, 0]), get outline() {
    const Q = Object.fromEntries(Object.entries(ids).filter(([q]) => q !== "w")), out = []; for (const q of ["t", "i", "b", "p"]) for (const p of Q[q] ?? []) if (!Object.entries(Q).some(([g, V]) => g !== q && inside(p, V))) out.push([p[0], p[1]]); const c = T([0.4, 0]); return out.sort((m, n) => Math.atan2(m[1] - c[1], m[0] - c[0]) - Math.atan2(n[1] - c[1], n[0] - c[0])); } };
  const under = thumbUnder ? defs + use("t", line) + cel(["t"]) : "";
  let over = (thumbUnder ? "" : defs) + (stub ? `<path d="${path(stub.slice(0, 5), false)}${path(stub.slice(5), false)}" fill="none" stroke="${INK}" stroke-width="${f1(w * 1.7)}" stroke-linecap="round"/>` : "") + ["p", ...(I ? ["i"] : []), "b", ...(thumbUnder ? [] : ["t"])].map((q) => use(q, line)).join("");
  const nt = P.one ? B.notch.slice(1) : B.notch; over += cel(main, (o.marks ? o.marks({ at, T, k, S, w }) : "") + (fine ? nt.map((q) => taperLine([T(q[0]), T(mid(q[0], q[1])), T(q[1])], w * 0.8, { a: 0.01, b: 0.6 })).join("") : ""));
  if (I) over += root(I) + cel(["i"]);
  if (!thumbUnder) over += root(Th) + cel(["t"]);
  if (o.after) over += o.after;
  if (o.owner) logHand({ owner: o.owner, wrist: wr, tip: at.tip, grip: at.grip, pose: name, headH: k * 0.9, holds: o.holds, touch: o.touch, reach: o.reach, big: true, cover: o.cover, arm: o.arm });
  return { svg: under + over, under, over, at, arm: P.arm };
}
// where the wrist must be so that the pose's grip point lands on o.grip
export function wristFor(name, o) {
  const P = poseOf(name, o), Z = SIZE[o.size ?? "child"], S = Z.len * (o.k ?? 200) * (o.scale ?? 1), side = o.side ?? 1, B = o.by && o.by !== "thumb" ? block(P, Z.w).lobe : null;
  const q = o.by === "thumb" ? P.T[3] : o.by === "index" ? (P.one ? P.I[3] : B[0]) : o.by === "tip" ? B[1] : P.grip, r = rotP([q[0] * S * side, q[1] * S], o.ang ?? 0); return [o.grip[0] - r[0], o.grip[1] - r[1]];
}
export function handAt(name, o) { const [x, y] = wristFor(name, o); return hand(name, { ...o, x, y }); }

// ---------- the arm: a full sleeve over two soft tubes that share an elbow, one outline
export const REACH = { child: [0.72, 0.64], woman: [1.0, 0.92], man: [1.1, 1.02] };
const BARE = { child: [[0.12, 0.115, 0.1], [0.1, 0.09, 0.062]], woman: [[0.125, 0.12, 0.105], [0.105, 0.095, 0.064]], man: [[0.2, 0.19, 0.165], [0.17, 0.155, 0.09]] };
export function arm(o) {
  const size = o.size ?? "child", k = o.k, [l1, l2] = (o.l ?? REACH[size]).map((v) => v * k), S = o.from, w = o.w ?? lineW(k), sl = o.sleeve, sk = o.skin ?? SKIN[WHO[size]], lt = o.lt ?? 1; let W = o.to.slice(0, 2);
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
    const pq = (q, v) => [Cw[0] - f[0] * q * k + n[0] * v * k, Cw[1] - f[1] * q * k + n[1] * v * k], whole = sl.patch === "fore", pr = whole ? 1 : sl.patch ?? 0.34, pb = Math.max(Math.min(.21, len / k), len / k * Math.min(1, pr) + Math.max(0, pr - 1)), ph = (q) => pr > 1 ? 0.27 : (prof(fw, clamp(1 - q * k / len)) + w * 0.95) / k, pc = [pq(pb, -ph(pb)), pq(pb / 2, -ph(pb / 2)), pq(0, -ph(0)), pq(-0.14, -0.2), pq(-0.14, 0.2), pq(0, ph(0)), pq(pb / 2, ph(pb / 2)), pq(pb, ph(pb))]; patch = `<clipPath id="${gid}p"><path d="M${pc.map((p) => f1(p[0]) + " " + f1(p[1])).join("L")}Z"/></clipPath><g clip-path="url(#${gid}p)"><g opacity=".999"><use href="#${gid}"/></g></g>`; if (whole) patch = `<use href="#${gid}f" fill="${INK}" ${line}/><use href="#${gid}fg"/>`; if (end < 0.8) patch = "";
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
  const fl = Math.hypot(Ar.wrist[0] - Ar.elbow[0], Ar.wrist[1] - Ar.elbow[1]) / o.k;      // a forearm that points at us is short: the wrist inside the sleeve must not reach past the cuff patch
  const H = hand(h.pose ?? "relax", { ...base, ...(h.stub === undefined && fl < 0.3 ? { stub: Math.max(0.03, fl * 0.5) } : {}), x: Ar.wrist[0], y: Ar.wrist[1], ang, fdir: Ar.dir, stubHw: Ar.stubHw, owner: o.owner });
  return { arm: Ar.svg, hand: H.under + H.over + Ar.patch, bare: H.under + H.over, under: H.under, over: H.over + Ar.patch, at: H.at, elbow: Ar.elbow, dir: Ar.dir, miss: Math.hypot(Ar.wrist[0] - want[0], Ar.wrist[1] - want[1]) };
}
