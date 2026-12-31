// The Deacon of Dark River: SIMPLE HANDS, ARMS and the cloth kit every body of this film is cut with (D2, 22 Dec 2026). Truth: the mitten hands of key-I1 / I4 / I6 / I8.
// ============================== USAGE ==============================
//   import * as DH from "./dr-hands.mjs";   DR.mood() and DR.resetIds() come first, by the caller. All positions screen px, k = px per hh of that person's own head.
//   DH.hand(pose, { x, y (WRIST), ang (deg, where the fingers point: 0 = screen right, 90 = down), k, side: 1 | -1 (1: at ang 0 the thumb is on TOP; -1 mirrors), skin: "g" | "s" (the sister) | "d" (dead: longer, blue-black tip third), u, to, size, owner, split })
//      -> { svg, under, over, at: { wrist, tip, thumb, grip } }   svg = under + over. under is empty unless split: true (then the thumb is its own piece for BEHIND the held thing).
//      poses: rest | hold (rope, cloth, bolt) | fist | flat (on wood, on a back) | press (over the crown of the hat) | reach (stretched) | grip (over another hand) | clasp (closed round another hand: short bent fingers, the thumb over the other's knuckles) | open (sprung open) | cup | curl
//      blend: { to: "fist", u: 0..1 } any pair, linear, nothing pops.
//      curl: x, y = a point ON THE RIM of the hole, ang = the way out of the hole; u 0 nothing .. 0.45 one finger lies over the rim .. 0.8 all four .. 1 the back of the hand is out. Its root fades into the black of the hole.
//   DH.arm(shoulder [x, y], wrist [x, y], { k, bend: 1 | -1 (elbow side, FIXED per pose: 1 = the elbow goes to the right-hand side of the line shoulder -> wrist), l: [upper, fore] hh,
//        sleeve: "wool" | "coat" (red, fur cuff, zigzag) | "torn" (blue wool above, one clean red sleeve from just under the shoulder down) | "black" (his) | "gown" (the sister) | "bare", w (width scale), skin, sag 0..1, open: [left, right] 0..1 (where the ink starts on each side), sway deg, owner, fore, edge })
//      -> { svg, wrist [x, y] (clamped softly: put the hand HERE), dir (deg, forearm), elbow }   Its shoulder end carries no ink: it flows out of the torso line. Draw the hand AFTER or BEFORE it (before = the cuff lies over the wrist: right for fur cuffs).
//   DH.limb(shoulder, target, { ...arm options, pose, to, u, ang | turn (deg off the forearm), side, by: "wrist" | "grip" | "tip", hand: false }) = arm + hand solved together so that `by` lands on target -> { arm, hand (svg), svg (hand under cuff), under, at: { wrist, tip, thumb, grip, elbow, shoulder }, dir, miss px }
//   THE CLOTH KIT (also for the deacon's designer): path, sample, tubePts, ink, line (tapered ink line), form (painted shape: shade side, inside clipped, ink), uni (several overlapping pieces, ONE outline), fur (strip with torn edge + dark flecks), zig, dots, offset, even, mixc
//   Counts (n) of tufts, zigzags and dots are fixed per strip, so a moving cloth never makes them jump.
// Pure functions; no state, no random.
import * as DR from "../../legend-dr-look.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { M, E, hash, clamp, lerp } = DR;
const D = Math.PI / 180;
export const mixc = DR.mix;
export const f1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? "0" : q.toString().replace(/^(-?)0\./, "$1."); };
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const inkW = (k) => Math.max(3.5, 0.028 * k);

// ---------- the kit ----------
export function path(P, closed = true) {   // smooth curve through hand-typed points; [x, y, 1] = a cut corner
  const N = P.length, last = closed ? N : N - 1, at = (i) => P[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i, dir) => { const p = at(i), a = at(i - 1), b = at(i + 1), q = p[2] ? (dir > 0 ? [b[0] - p[0], b[1] - p[1]] : [p[0] - a[0], p[1] - a[1]]) : [b[0] - a[0], b[1] - a[1]], l = Math.hypot(q[0], q[1]) || 1; return [q[0] / l, q[1] / l]; };
  const r1 = (v) => Math.round(v * 10) / 10, g = (v) => { const q = f1(v); return q[0] === "-" ? q : " " + q; }; let cx = r1(P[0][0]), cy = r1(P[0][1]), d = `M${cx} ${cy}`;
  for (let i = 0; i < last; i++) { const a = at(i), b = at(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.34, t0 = tan(i, 1), t1 = tan(i + 1, -1), ex = r1(b[0]), ey = r1(b[1]);
    d += "c" + (g(a[0] + t0[0] * L - cx) + g(a[1] + t0[1] * L - cy) + g(b[0] - t1[0] * L - cx) + g(b[1] - t1[1] * L - cy) + g(ex - cx) + g(ey - cy)).trimStart(); cx = ex; cy = ey; }
  return d + (closed ? "Z" : "");
}
export function sample(P, st = 4) {
  const N = P.length, out = []; if (N < 2) return P; const at = (i) => i < 0 ? [2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]] : i >= N ? [2 * P[N - 1][0] - P[N - 2][0], 2 * P[N - 1][1] - P[N - 2][1]] : P[i];
  for (let i = 0; i < N - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2);
    for (let j = 0; j < st; j++) { const u = j / st, u2 = u * u, u3 = u2 * u; out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u3))); } }
  out.push(P[N - 1].slice(0, 2)); return out;
}
export function even(P, n, st = 6) {   // n + 1 points at equal distances along a smooth line
  const C = sample(P, st), S = [0]; for (let i = 1; i < C.length; i++) S.push(S[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1]));
  const T = S[S.length - 1] || 1, out = []; let j = 0; for (let i = 0; i <= n; i++) { const s = T * i / n; while (j < C.length - 2 && S[j + 1] < s) j++; const u = clamp((s - S[j]) / ((S[j + 1] - S[j]) || 1)); out.push([lerp(C[j][0], C[j + 1][0], u), lerp(C[j][1], C[j + 1][1], u)]); } out.len = T; return out;
}
const nrm = (C, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(C.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [y / l, -x / l]; };   // to the LEFT hand when walking along the line
export const offset = (P, d) => P.map((p, i) => { const m = nrm(P, i), v = typeof d === "function" ? d(i / (P.length - 1)) : d; return [p[0] + m[0] * v, p[1] + m[1] * v]; });
export function tubePts(C, wl, wr = wl, { tip = true, root = true } = {}) {   // half widths: numbers or functions of s, left and right side
  const N = C.length, L = [], R = [], g = (w, s) => (typeof w === "function" ? w(s) : w); C.forEach((p, i) => { const m = nrm(C, i), s = i / (N - 1); L.push([p[0] + m[0] * g(wl, s), p[1] + m[1] * g(wl, s)]); R.push([p[0] - m[0] * g(wr, s), p[1] - m[1] * g(wr, s)]); });
  const cap = (i, sg) => { const m = nrm(C, i), a = Math.atan2(m[0] * sg, -m[1] * sg), s = i / (N - 1), h = (g(wl, s) + g(wr, s)) / 2, c = [C[i][0] + m[0] * (g(wl, s) - g(wr, s)) / 2, C[i][1] + m[1] * (g(wl, s) - g(wr, s)) / 2]; return [-0.7, 0, 0.7].map((v) => [c[0] + Math.cos(a + v * 1.0) * h * 0.96, c[1] + Math.sin(a + v) * h * 0.96]); };
  const P = [...L, ...(tip ? cap(N - 1, 1) : []), ...R.slice().reverse(), ...(root ? cap(0, -1) : [])]; P.L = L; P.R = R; return P;
}
export function ink(d, w, { col = E.ink, swell = 0.22 } = {}) {   // one stroke + a second pushed to the lower right: it swells there
  const a = `fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="round" stroke-linecap="round"`; if (!swell || w < 3) return `<path d="${d}" ${a}/>`;
  const id = DR.uid("i"), o = f1(w * swell); return `<path id="${id}" d="${d}" ${a}/><use href="#${id}" x="${o}" y="${o}"/>`;
}
export function line(P, w, { col = E.ink, a = 0.15, b = 0.3, op = 1 } = {}) {   // thins at both ends (a, b = how far the thinning reaches in)
  if (w <= 0.05) return ""; const C = sample(P, 3); return `<path d="${path(tubePts(C, (s) => w / 2 * Math.max(0.1, Math.min(1, a > 0 ? 0.1 + s / a : 1, b > 0 ? 0.1 + (1 - s) / b : 1)), undefined, { tip: false, root: false }))}" fill="${col}"${op < 1 ? ` opacity="${op}"` : ""}/>`;
}
// a painted form. o: { k, w ink, shade colour, sh: [dx, dy] hh the light side is pushed (default up-left), inside (svg, clipped), ink: 0 | [from, to] point range drawn open }
export function form(P, fill, o = {}) {
  const id = DR.uid("f"), k = o.k ?? 200, w = o.w ?? inkW(k), [sx, sy] = o.sh ?? [-0.05, -0.05], d = typeof P === "string" ? P : path(P), use = (at) => `<use href="#${id}" ${at}/>`;
  let s = `<defs><path id="${id}" d="${d}"/><clipPath id="${id}c">${use("")}</clipPath></defs>` + use(`fill="${o.shade ? mixc(fill, o.shade, o.so ?? 0.72) : fill}"`) + `<g clip-path="url(#${id}c)">` + (o.shade ? use(`x="${f1(sx * k)}" y="${f1(sy * k)}" fill="${fill}"`) : "") + (o.inside ?? "") + "</g>";
  if (o.ink === 0) return s; if (Array.isArray(o.ink)) return s + ink(path(P.slice(o.ink[0], o.ink[1]), false), w);
  const st = `fill="none" stroke="${E.ink}" stroke-width="${f1(w)}" stroke-linejoin="round"`, q = f1(w * 0.22); return s + use(st) + `<use href="#${id}" x="${q}" y="${q}" ${st}/>`;
}
const area = (P) => P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
export const joined = (Ps) => Ps.map((P) => path(area(P) < 0 ? P.slice().reverse() : P)).join("");   // same winding: overlaps never cut holes
// several overlapping pieces, one silhouette: ink first, all fills over it. o as form; o.inkD = own ink path(s) (open lines) instead of the whole outline
export function uni(Ps, fill, o = {}) {
  const id = DR.uid("u"), k = o.k ?? 200, w = o.w ?? inkW(k), [sx, sy] = o.sh ?? [-0.02, -0.05], use = (at) => `<use href="#${id}" ${at}/>`, st = `fill="none" stroke="${E.ink}" stroke-width="${f1(w * 1.9)}" stroke-linejoin="round" stroke-linecap="round"`;
  return `<defs><path id="${id}" d="${joined(Ps)}"/><clipPath id="${id}c">${use("")}</clipPath></defs>` + (o.inkD ? `<path d="${o.inkD}" ${st}/>` : use(st)) + use(`fill="${o.shade ? mixc(fill, o.shade, o.so ?? 0.72) : fill}"`) + `<g clip-path="url(#${id}c)">` + (o.shade ? use(`x="${f1(sx * k)}" y="${f1(sy * k)}" fill="${fill}"`) : "") + (o.inside ?? "") + "</g>";
}
// fur strip along a line: torn tufts on both edges that lie along the line's direction, dark flecks. w = half width px (number or function of s); n = tufts per side (fixed!)
export function fur(P, w, o = {}) {
  const k = o.k ?? 200, seed = o.seed ?? 1, C0 = even(P, 4), n = o.n ?? Math.max(3, Math.round(C0.len / (0.15 * k))), C = even(P, n * 2), g = (s) => (typeof w === "function" ? w(s) : w), lw = o.w ?? inkW(k) * 0.85, L = [], R = [];
  const turn = (i) => { const j = clamp(i, 1, n * 2 - 1), a = C[j - 1], b = C[j], c = C[j + 1], v = Math.atan2(c[1] - b[1], c[0] - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]); return Math.atan2(Math.sin(v), Math.cos(v)) / (C.len / (n * 2)); }, bend = Array.from({ length: n * 2 + 1 }, (_, i) => (turn(i - 1) + 2 * turn(i) + turn(i + 1)) / 4);   // on the inside of a tight curve the strip gets narrower, so its edge never folds over itself
  for (let i = 0; i <= n * 2; i++) { const s = i / (n * 2), m = nrm(C, i), t = [-m[1], m[0]]; for (const [A, q] of [[L, 1], [R, -1]]) { const cv = -bend[i] * q, h = cv > 0 ? Math.min(g(s), 0.62 / cv) : g(s), r = hash(seed * 7.3 + i * 1.9 + q * 31), up = i % 2, e = h * (up ? 1.1 + 0.16 * r : 0.9 + 0.1 * r), f = up ? h * (0.3 + 0.3 * r) : -h * 0.12; A.push([C[i][0] + m[0] * e * q + t[0] * f, C[i][1] + m[1] * e * q + t[1] * f, up]); } }
  const edge = (A, rev) => { const B = rev ? A.slice().reverse() : A; let s = ""; for (let i = 1; i < B.length; i++) { const a = B[i - 1], b = B[i], tip = b[2] !== (rev ? 1 : 0), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, bow = (a[2] ? 0.1 : 0.2) * l * (rev ? 1 : 1) * (tip ? 1 : 0.5); s += `Q${f1(mx + (b[1] - a[1]) / l * bow)} ${f1(my - (b[0] - a[0]) / l * bow)} ${f1(b[0])} ${f1(b[1])}`; } return s; };
  const r = R[R.length - 1], cut = (a, b, q, h) => { const c = q ? C[C.length - 1] : C[0], m = nrm(C, q ? C.length - 1 : 0), t = [-m[1], m[0]], sg = q ? 1 : -1, e = (o.round ?? 0.55) * h * sg; return `Q${f1(c[0] + t[0] * e * 1.7)} ${f1(c[1] + t[1] * e * 1.7)} ${f1(b[0])} ${f1(b[1])}`; };
  const d = `M${f1(L[0][0])} ${f1(L[0][1])}` + edge(L, false) + cut(L[n * 2], r, 1, g(1)) + edge(R, true) + cut(R[0], L[0], 0, g(0)) + "Z";
  let fl = ""; const m2 = o.flecks ?? Math.round(n * 0.9), Q = even(P, 40); for (let i = 0; i < m2; i++) { const s = (i + 0.5 + 0.25 * (hash(seed + i * 5.1) - 0.5)) / m2, j = Math.round(s * 40), m = nrm(Q, j), t = [-m[1], m[0]], h = g(s), v = ((i % 2 ? 0.42 : -0.4) + 0.25 * (hash(seed * 3 + i * 2.7) - 0.5)) * h, c = [Q[j][0] + m[0] * v, Q[j][1] + m[1] * v], z = (o.fz ?? 0.052) * k * (0.8 + 0.4 * hash(seed + i)), b = z * 0.36, a = [t[0] * 0.92 + m[0] * 0.25, t[1] * 0.92 + m[1] * 0.25], p = [-a[1], a[0]]; fl += `M${f1(c[0] - a[0] * z)} ${f1(c[1] - a[1] * z)}Q${f1(c[0] + p[0] * b * 1.7)} ${f1(c[1] + p[1] * b * 1.7)} ${f1(c[0] + a[0] * z)} ${f1(c[1] + a[1] * z)}Q${f1(c[0] - p[0] * b * 1.7)} ${f1(c[1] - p[1] * b * 1.7)} ${f1(c[0] - a[0] * z)} ${f1(c[1] - a[1] * z)}`; }
  return form(d, M.fur, { k, w: lw, shade: M.furD, so: 0.5, sh: o.sh ?? [-0.025, -0.03], inside: `<path d="${fl}" fill="${M.furDot}"/>`, ink: o.ink });
}
export const zig = (P, n, amp, w, col, op = 1) => { const C = even(P, n * 2), Z = offset(C, 0).map((p, i) => { const m = nrm(C, i), v = i % 2 ? amp : -amp; return `${f1(p[0] + m[0] * v)} ${f1(p[1] + m[1] * v)}`; }); return `<path d="M${Z.join("L")}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linejoin="miter"${op < 1 ? ` opacity="${op}"` : ""}/>`; };
export const dots = (P, n, w, col, op = 1) => `<path d="${even(P, n).map((p) => `M${f1(p[0])} ${f1(p[1])}h.1`).join("")}" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round"${op < 1 ? ` opacity="${op}"` : ""}/>`;
export const stroke = (P, w, col, op = 1) => `<path d="${path(P, false)}" fill="none" stroke="${col}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${op}"` : ""}/>`;

// ---------- hands ----------
// units: 100 = wrist to middle fingertip of an open hand; wrist at 0,0, fingers to the right, thumb up. palm = 9 points, f = four lobes [base, mid, tip, half width root, half width tip], t = the thumb, cr = [crease points, width] the ONE soft line a thumb may draw on the palm
const PALM = [[-16, -15], [2, -16.5], [22, -20], [44, -21], [54, -8], [52, 12], [40, 21], [20, 19], [-16, 15]];
const P_ = {
  rest: { palm: PALM, f: [[[44, -13], [66, -14], [83, -5], 10, 8.4], [[46, -4], [70, -4], [88, 6], 10, 8.6], [[44, 5], [65, 7], [80, 17], 10, 8.4], [[38, 13], [55, 17], [67, 25], 9, 7.6]], t: [[10, -7], [32, -25], [55, -24], 12, 8.4], cr: [[[24, -13], [38, -14], [50, -16]], 0], grip: [66, 10] },
  flat: { palm: PALM, f: [[[44, -12], [66, -17], [87, -18], 9.6, 8], [[46, -4], [70, -5], [95, -5], 9.6, 8.2], [[44, 5], [68, 7], [91, 8], 9.6, 8], [[38, 13], [58, 18], [77, 20], 9, 7.2]], t: [[10, -7], [27, -29], [45, -41], 12, 8.4], cr: [[[24, -13], [38, -14], [50, -16]], 0], grip: [58, 0] },
  reach: { palm: PALM, f: [[[44, -13], [68, -23], [90, -30], 9.8, 7.6], [[47, -4], [74, -6], [100, -8], 9.8, 7.8], [[45, 6], [70, 12], [94, 14], 9.6, 7.6], [[38, 14], [58, 25], [78, 32], 9, 7]], t: [[12, -8], [30, -34], [43, -54], 12, 8], cr: [[[24, -13], [38, -14], [50, -16]], 0], grip: [70, 0] },
  open: { palm: PALM, f: [[[42, -14], [64, -30], [83, -45], 9.8, 7.6], [[47, -4], [73, -11], [98, -16], 9.8, 7.8], [[45, 6], [70, 14], [93, 20], 9.6, 7.6], [[37, 14], [54, 31], [70, 45], 9, 7]], t: [[12, -8], [20, -37], [22, -60], 12, 8], cr: [[[24, -13], [38, -14], [50, -16]], 0], grip: [70, 0] },
  press: { palm: [[-14, -13], [2, -15], [22, -21], [42, -22], [55, -11], [55, 9], [42, 20], [20, 17], [-14, 12]], f: [[[44, -12], [68, -15], [86, 1], 10, 8.2], [[46, -4], [70, -4], [86, 14], 10, 8.4], [[43, 5], [62, 8], [75, 25], 10, 8.2], [[36, 12], [50, 18], [59, 32], 9, 7.4]], t: [[10, 4], [22, 24], [30, 38], 11, 8], cr: [[[24, -13], [38, -14], [50, -16]], 0], grip: [64, 22] },
  hold: { palm: [[-14, -14], [2, -16], [18, -24], [40, -31], [63, -20], [64, 8], [46, 29], [18, 22], [-14, 14]], f: [[[34, -17], [46, -21], [53, -17], 9.8, 9.2], [[36, -5], [50, -7], [57, -4], 9.8, 9.4], [[36, 6], [49, 7], [55, 10], 9.6, 9.2], [[30, 16], [42, 19], [47, 22], 9, 8.4]], t: [[12, -10], [27, -27], [46, -31], 11.5, 9], cr: [[[24, -18], [36, -20], [47, -21.5]], 3.4], grip: [44, 2] },
  fist: { palm: [[-14, -14], [2, -16], [18, -23], [38, -27], [55, -16], [57, 6], [40, 27], [18, 21], [-14, 14]], f: [[[30, -15], [40, -17], [46, -14], 9.8, 9.2], [[32, -4], [43, -5], [49, -3], 9.8, 9.4], [[31, 6], [42, 7], [47, 9], 9.6, 9.2], [[27, 15], [36, 17], [40, 19], 9, 8.4]], t: [[12, -8], [24, -20], [38, -12], 11.5, 9.4], cr: [[[21, -7], [33, -4], [45, -7]], 3.6], grip: [34, 0] },
  grip: { palm: [[-14, -17], [2, -18], [24, -24], [46, -26], [60, -13], [60, 9], [46, 25], [22, 23], [-14, 17]], f: [[[50, -13], [74, -17], [94, -9], 10.4, 9], [[53, -3], [78, -3], [97, 8], 10.4, 9], [[50, 8], [73, 11], [89, 23], 10.2, 8.8], [[42, 16], [60, 24], [74, 36], 9.6, 8]], t: [[14, -12], [38, -33], [66, -35], 13, 9.4], cr: [[[36, -20], [50, -21], [62, -23]], 3], grip: [66, 8] },
  clasp: { palm: [[-14, -16], [2, -17], [24, -22], [46, -22], [66, -15], [79, -4], [80, 14], [60, 29], [30, 25], [-14, 17]].filter((_, i) => i !== 5), f: [[[50, -9], [74, -11], [92, -4], 11, 10], [[54, 1], [78, 1], [96, 9], 11, 10], [[52, 11], [74, 14], [90, 21], 11, 10], [[42, 18], [60, 24], [75, 31], 10.4, 9.4]], t: [[22, -12], [40, -35], [68, -38], 13, 10], cr: [[[36, -20], [50, -21], [62, -23]], 0], grip: [66, 8] },
  cup: { palm: PALM.map(([x, y]) => [x, y + (x > 30 ? 3 : 0)]), f: [[[43, -9], [66, -7], [82, -20], 10, 8.4], [[46, -1], [71, 3], [89, -10], 10, 8.6], [[44, 8], [67, 14], [85, 4], 10, 8.4], [[37, 15], [57, 22], [73, 15], 9, 7.6]], t: [[10, -7], [28, -28], [46, -34], 12, 8.4], cr: [[[24, -13], [38, -14], [50, -16]], 0], grip: [62, -14] },
};
export const POSES = [...Object.keys(P_), "curl"];
const LEN = { g: 0.52, s: 0.56, d: 0.6 };   // hh, wrist to middle fingertip
const mixP = (a, b, u) => (Array.isArray(a) ? a.map((v, i) => mixP(v, b[i], u)) : lerp(a, b, u));
const poseOf = (p, to, u) => { const a = P_[p]; if (!a) throw new Error(`dr-hands: no pose "${p}" (have ${POSES.join(", ")})`); if (!to || !u) return a; const b = P_[to]; if (!b) throw new Error(`dr-hands: no pose "${to}"`); const o = {}; for (const q in a) o[q] = mixP(a[q], b[q], clamp(u)); return o; };
export const skinOf = (s) => (s === "d" ? { f: M.dead, s: M.deadS, l: M.deadL, tip: mixc(M.hollow, M.dlip, 0.35) } : { f: M.skin, s: M.skinS, l: M.skinL });
export function hand(pose, o = {}) {
  const k = o.k ?? 200, sk = skinOf(o.skin), who = o.skin ?? "g", dead = who === "d", S = LEN[who] * k * (o.size ?? 1) / 100, side = o.side ?? 1, a = (o.ang ?? 0) * D, cs = Math.cos(a), sn = Math.sin(a), X = o.x ?? 0, Y = o.y ?? 0, w = o.w ?? inkW(k);
  const T = ([x, y, c]) => { const u = x * S, v = y * S * side; const q = [X + u * cs - v * sn, Y + u * sn + v * cs]; if (c) q.push(1); return q; };
  const shut = (q) => (q === "hold" || q === "fist" || q === "clasp" ? 1 : 0), closed = lerp(shut(pose), shut(o.to ?? pose), o.to ? clamp(o.u ?? 0) : 0), long = dead ? lerp(1.14, 0.96, closed) : 1, slim = dead ? 0.9 : 1, lobe = ([b, m, t, w0, w1]) => { const g = (p) => [b[0] + (p[0] - b[0]) * long, b[1] + (p[1] - b[1]) * long], e = g(t), mm = g(m), d = Math.hypot(e[0] - mm[0], e[1] - mm[1]) || 1, tip = [e[0], e[1]], C = sample([b, mm, tip].map(T), 4); return { C, P: tubePts(C, (s) => lerp(w0, w1, s) * S * slim), tip: C[C.length - 1], dir: [(e[0] - mm[0]) / d, (e[1] - mm[1]) / d], w1: w1 * slim }; };
  if (pose === "curl") return curlHand({ ...o, k, S, T, sk, w, dead, slim });
  const P = poseOf(pose, o.to, o.u ?? 0), F = P.f.map(lobe), th = lobe(P.t), palm = P.palm.map(T), ends = [...F, th];
  const dark = (L) => (dead ? `<path d="${joined(L.map((q, i) => tubePts(q.C.slice(Math.max(1, q.C.length - 6 - (i % 2))), q.w1 * S * 1.35)))}" fill="${sk.tip}" opacity="0.42"/><path d="${joined(L.map((q, i) => tubePts(q.C.slice(Math.max(2, q.C.length - 4)), q.w1 * S * 1.35)))}" fill="${sk.tip}" opacity="0.8"/>` : "");
  const crease = P.cr[1] > 0.2 ? line(P.cr[0].map(T), P.cr[1] / 3.4 * w * 0.8, { a: 0.5, b: 0.15 }) : "", opt = { k, w, shade: sk.s, so: dead ? 0.8 : 0.6, sh: o.sh ?? [-0.018, -0.03] };
  const last = F[1].tip, tip = [last[0] + (cs * F[1].dir[0] - sn * F[1].dir[1] * side) * F[1].w1 * S, last[1] + (sn * F[1].dir[0] + cs * F[1].dir[1] * side) * F[1].w1 * S], at = { wrist: [X, Y], tip, thumb: th.tip, grip: T(P.grip) };
  const under = o.split ? uni([th.P], sk.f, { ...opt, inside: dark([th]) }) : "", over = uni([palm, ...F.map((f) => f.P), ...(o.split ? [] : [th.P])], sk.f, { ...opt, inside: dark(o.split ? F : ends) + (o.split ? "" : crease) });
  if (o.owner) logHand({ owner: o.owner, wrist: [X, Y], tip, grip: at.grip, pose: o.to && o.u > 0.5 ? o.to : pose, headH: k, big: true, holds: o.holds, touch: o.touch, reach: o.reach, cover: o.cover });
  return { svg: under + over, under, over, at };
}
// the dead hand that comes out of the empty arm hole: finger by finger over the rim, then its back
function curlHand(o) {
  const { T, S, sk, w, k } = o, u = clamp(o.u ?? 1), id = DR.uid("g"), out = 46 * ease((u - 0.72) / 0.28), g = (i) => { const v = clamp((u - (i === 0 ? 0 : 0.32 + i * 0.1)) / (i === 0 ? 0.4 : 0.28)); return ease(v) + 0.07 * Math.sin(Math.PI * clamp((v - 0.55) / 0.45)); };
  const row = [[-15, 0], [-2, 1], [11, 2], [23, 3]], P = [], dk = []; let tip = T([0, 0]);
  row.forEach(([y, i]) => { const v = g(i); if (v < 0.02) return; const L = [44, 50, 45, 34][i] * v, lift = -13 * Math.sin(Math.PI * clamp(v)) , C = sample([[-34 + out, y * 0.8], [-6 + out, y - 2 + lift * 0.4], [out + L * 0.55, y - 1 + lift], [out + L, y + 6 * v + lift * 0.3]].map(T), 4), W0 = [10, 10, 9.6, 8.6][i] * o.slim * S; P.push(tubePts(C, (s) => W0 * lerp(1, 0.84, s))); if (i === 1 || i === 0) tip = C[C.length - 1];
    if (o.dead) { const n = C.length; dk.push([tubePts(C.slice(n - 5 - (i % 2)), W0 * 1.35), tubePts(C.slice(n - 3), W0 * 1.35)]); } });
  if (out > 1) P.push([[-36, -16], [-24 + out * 0.6, -19], [-4 + out, -24], [8 + out, -10], [8 + out, 16], [-6 + out, 28], [-24 + out * 0.6, 21], [-36, 16]].map(T));
  if (out > 8) { const v = (out - 8) / 38, C = sample([[-34 + out, -10], [-14 + out, -26 - 6 * v], [4 + out, -34 * v - 6]].map(T), 4); P.push(tubePts(C, (s) => lerp(12, 8.6, s) * S)); }
  if (!P.length) return { svg: "", under: "", over: "", at: { wrist: T([-40, 0]), tip, thumb: tip, grip: T([0, 0]) } };
  const a = T([-32, 0]), b = T([-3, 0]);
  const fade = `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}"><stop offset="0" stop-color="${M.blackD}"/><stop offset="1" stop-color="${M.blackD}" stop-opacity="0"/></linearGradient>`, R = [[-90, -70], [-2, -70], [-2, 70], [-90, 70]].map(T);
  const over = `<defs>${fade}</defs>` + uni(P, sk.f, { k, w, shade: sk.s, so: 0.8, sh: [-0.018, -0.03], inside: (dk.length ? `<path d="${joined(dk.map((d) => d[0]))}" fill="${sk.tip}" opacity="0.42"/><path d="${joined(dk.map((d) => d[1]))}" fill="${sk.tip}" opacity="0.8"/>` : "") + `<path d="M${R.map((p) => p.map(f1).join(" ")).join("L")}Z" fill="url(#${id})"/>` });
  if (o.owner) logHand({ owner: o.owner, wrist: T([-40 + out, 0]), tip, grip: T([0, 0]), pose: "curl", headH: k, big: true, arm: true, cover: "the wrist is inside the coat's arm hole" });
  return { svg: over, under: "", over, at: { wrist: T([-40 + out, 0]), tip, thumb: tip, grip: T([0, 0]) } };
}

// ---------- arms ----------
const SL = {   // half widths in hh at shoulder, upper middle, elbow, fore middle, cuff; reach
  wool: { w: [0.2, 0.185, 0.17, 0.15, 0.115], f: "dress", d: "dressD", l: [0.92, 0.84] }, coat: { w: [0.25, 0.245, 0.235, 0.21, 0.175], f: "coat", d: "coatD", l: [0.92, 0.84] }, torn: { w: [0.2, 0.185, 0.17, 0.15, 0.115], f: "dress", d: "dressD", l: [0.92, 0.84] },
  black: { w: [0.2, 0.175, 0.16, 0.155, 0.17], f: "black", d: "blackD", l: [1.12, 1.06] }, gown: { w: [0.19, 0.18, 0.17, 0.16, 0.14], f: "gownS", d: "gownD", l: [0.8, 0.74] }, bare: { w: [0.12, 0.115, 0.1, 0.095, 0.075], l: [0.92, 0.84] },
};
export const SLEEVES = SL;
export function arm(S, to, o = {}) {
  const k = o.k ?? 200, kind = o.sleeve ?? "wool", Z = SL[kind], [l1, l2] = (o.l ?? Z.l).map((v) => v * k), q = o.w ?? 1, lw = o.lw ?? inkW(k), dead = o.skin === "d"; let W = [to[0], to[1]];
  let dx = W[0] - S[0], dy = W[1] - S[1], d = Math.hypot(dx, dy) || 1; const max = (l1 + l2) * 0.992, soft = max * 0.92; if (d > soft) { const e = soft + (max - soft) * (1 - Math.exp(-(d - soft) / (max - soft))); W = [S[0] + dx / d * e, S[1] + dy / d * e]; dx = W[0] - S[0]; dy = W[1] - S[1]; d = e; }
  const lo = Math.abs(l1 - l2) + 0.3 * k, near = d < lo * 1.5 ? lo + (d / (lo * 1.5)) ** 2 * lo * 0.5 : d, ca = clamp((l1 * l1 + near * near - l2 * l2) / (2 * l1 * near), -1, 1), an = Math.atan2(dy, dx) + (o.bend ?? 1) * Math.acos(ca), El = o.elbow ?? [S[0] + Math.cos(an) * l1, S[1] + Math.sin(an) * l1];
  // the bone line bends: a little bow in each half, the elbow rounded
  const c = [(S[0] + W[0]) / 2, (S[1] + W[1]) / 2], pull = (p, v) => [lerp(p[0], c[0], v), lerp(p[1], c[1], v)], bow = (a, b, v) => { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, sg = Math.sign((El[0] - S[0]) * (W[1] - S[1]) - (El[1] - S[1]) * (W[0] - S[0])) || 1; return [m[0] + (b[1] - a[1]) / l * v * k * sg, m[1] - (b[0] - a[0]) / l * v * k * sg]; };
  const E1 = pull(El, 0.05), C = sample([S, bow(S, El, 0.025), E1, bow(El, W, 0.03), W], 6), N = C.length, mid = 12, ws = Z.w, sagA = (o.sag ?? (kind === "coat" ? 0.07 : kind === "black" ? 0.05 : 0.025)) * k;
  const base = (s) => { const v = clamp(s) * 4, i = Math.min(3, Math.floor(v)), u = v - i; return lerp(ws[i], ws[i + 1], u) * k * q - lw * 0.45; };
  const down = C.map((p, i) => { const m = nrm(C, i); return m[1]; }), sg = (s, L) => { const i = Math.round(clamp(s) * (N - 1)), v = down[i] * (L ? 1 : -1); return v > 0 ? v * sagA * Math.sin(Math.PI * clamp(s * 1.05)) ** 1.5 : 0; };   // cloth hangs on whichever side is below
  const wl = (s) => base(s) + sg(s, true), wr = (s) => base(s) + sg(s, false), part = (a, b, r, t, f = 0) => { const X = C.slice(a, b + 1), n = N - 1; return tubePts(X, (s) => wl(lerp(a, b, s) / n) + f, (s) => wr(lerp(a, b, s) / n) + f, { root: r, tip: t }); };
  const all = tubePts(C, wl, wr, { root: false, tip: false }), op = o.open ?? [0.05, 0.2], cut = (L, v) => L.slice(Math.round(v * (N - 1)));
  const ud = Math.atan2(El[1] - S[1], El[0] - S[0]), fd = Math.atan2(W[1] - El[1], W[0] - El[0]), dir = Math.atan2(W[1] - C[N - 4][1], W[0] - C[N - 4][0]), be = Math.abs(((fd - ud) / D + 540) % 360 - 180), sb = Math.sign(Math.sin(fd - ud)) || 1;   // sb > 0: the arm turns clockwise, its inner side is on the right hand
  const inner = (i, v) => { const m = nrm(C, i), h = (sb > 0 ? wr : wl)(i / (N - 1)); return [C[i][0] - m[0] * sb * h * v, C[i][1] - m[1] * sb * h * v]; };
  const fa = clamp((be - 18) / 40), folds = (col) => (fa <= 0 ? "" : line([inner(mid - 1, 1.02), inner(mid - 2, 0.6), inner(mid - 4, 0.12), inner(mid - 5, -0.12)], lw * 0.7 * fa, { a: 0, b: 0.7, col }) + line([inner(mid + 3, 0.98), inner(mid + 3, 0.6), inner(mid + 4, 0.3)], lw * 0.5 * fa, { a: 0, b: 0.8, col }));
  const side = (P, a, b, t = "") => `M${P.slice(a, b + 1).map((p) => p.map(f1).join(" ")).join("L")}`;
  const L0 = Math.round(op[0] * (N - 1)), R0 = Math.round(op[1] * (N - 1)), endInk = `M${all.L[N - 1].map(f1).join(" ")}L${all.R[N - 1].map(f1).join(" ")}`, smooth = (P) => path(P, false);
  const inkD = smooth(all.L.slice(L0)) + smooth(all.R.slice(R0)) + (kind === "bare" ? "" : endInk); let s = "";
  const across = (v, f = 1) => { const i = clamp(v) * (N - 1), a = Math.floor(i), b = Math.min(N - 1, a + 1), g = (Q) => [lerp(Q[a][0], Q[b][0], i - a), lerp(Q[a][1], Q[b][1], i - a)], l = g(all.L), r = g(all.R), m = g(C); return [[lerp(m[0], l[0], f), lerp(m[1], l[1], f)], m, [lerp(m[0], r[0], f), lerp(m[1], r[1], f)]]; };
  const cv = Math.max(0.3, 1 - 0.46 * k / Math.max(1, Math.hypot(El[0] - S[0], El[1] - S[1]) + Math.hypot(W[0] - El[0], W[1] - El[1])));
  const bodies = [part(0, mid + 2, true, true), part(mid - 2, N - 1, true, false)];
  if (kind === "bare") { const sk = skinOf(o.skin); s = uni(bodies, sk.f, { k, w: lw, shade: sk.s, so: 0.7, sh: [-0.012, -0.035], inkD }) + folds(E.ink); }
  else {
    const f = M[Z.f], sd = M[Z.d], bands = kind === "coat" ? `<path d="${path([...across(0.8), ...across(0.955).reverse()].map((p) => [...p, 1]))}" fill="${sd}" opacity="0.75"/>` + zig(across(0.875, 1.05), 4, 0.05 * k, 0.034 * k, M.coatPat) : kind === "black" ? `<path d="${path([...across(cv, 1.1), ...across(0.99, 1.1).reverse()].map((p) => [...p, 1]))}" fill="${M.knit}" opacity="0.8"/>` + zig(across(lerp(cv, 1, 0.3), 1.05), 5, 0.04 * k, 0.045 * k, M.blackD) + zig(across(lerp(cv, 1, 0.7), 1.05), 5, 0.04 * k, 0.045 * k, M.blackD) + stroke(across(cv, 1.05), lw * 0.7, E.ink) : kind === "wool" || kind === "torn" ? stroke(across(0.93, 1.05), lw * 0.5, E.ink, 0.8) : "";
    s = uni(bodies, f, { k, w: lw, shade: sd, sh: [-0.02, -0.075 * q], so: 0.8, inkD, inside: bands + (o.inside ?? "") + folds(kind === "black" ? E.ink : mixc(sd, E.ink, 0.65)) });
    if (kind === "coat") { const c2 = across(0.985, 1.12); s += fur(c2, 0.085 * k, { k, seed: o.seed ?? 3, n: 4, flecks: 3, w: lw * 0.85 }); }
  }
  if (kind === "torn") {   // one clean red sleeve pulled over the wool: ragged at the top, fur at the cuff
    const a = Math.round((o.tear ?? 0.17) * (N - 1)), ex = 0.035 * k, T1 = part(a, mid + 2, false, true, ex), T2 = part(mid - 2, N - 1, true, false, ex), nL = T1.L[0], nR = T1.R[0], ax = Math.cos(ud), ay = Math.sin(ud), J = [];
    for (let i = 0; i <= 8; i++) { const v = i / 8, r = hash(i * 2.3 + 5), e = (i % 2 ? -0.09 - 0.1 * r : 0.03 + 0.05 * r) * k; J.push([lerp(nR[0], nL[0], v) + ax * e, lerp(nR[1], nL[1], v) + ay * e, 1]); }
    const t1 = [...T1.slice(0, T1.length), ...J], A = tubePts(C, (v) => wl(v) + ex, (v) => wr(v) + ex, { root: false, tip: false }), iD = smooth(A.L.slice(a)) + smooth(A.R.slice(a)) + `M${J.map((p) => p.slice(0, 2).map(f1).join(" ")).join("L")}M${A.L[N - 1].map(f1).join(" ")}L${A.R[N - 1].map(f1).join(" ")}`;
    const hang = [J[2], [J[3][0] + ax * 0.06 * k, J[3][1] + ay * 0.06 * k], [J[2][0] + ax * 0.2 * k, J[2][1] + ay * 0.2 * k]];
    s += uni([t1, T2], M.coat, { k, w: lw, shade: M.coatD, sh: [-0.02, -0.075 * q], so: 0.8, inkD: iD, inside: `<path d="${path([...across(0.82, 1.3), ...across(0.955, 1.3).reverse()].map((p) => [...p, 1]))}" fill="${M.coatD}" opacity="0.75"/>` + zig(across(0.89, 1.3), 4, 0.045 * k, 0.032 * k, M.coatPat) + folds(mixc(M.coatD, E.ink, 0.65)) + line(hang, lw * 0.6, { a: 0, b: 0.8, col: mixc(M.coatD, E.ink, 0.6) }) }) + fur(across(0.985, 1.38), 0.08 * k, { k, seed: 5, n: 4, flecks: 3, w: lw * 0.85 });
  }
  // these people are 6.6 heads tall, the gates measure in 7.5: 0.87. Upper + fore shorter than the full arm = it points at or away from the camera (fore)
  if (o.owner) logArm({ owner: o.owner, shoulder: S.slice(0, 2), elbow: El, wrist: W, k: 1, headH: 0.87 * k, headW: 0.8 * k, handLen: LEN[o.skin ?? "g"] * k, sleeveW: 2 * ws[0] * k * q, cuff: W, glove: W, side: true, holding: !!o.holding, edge: o.edge, fore: o.fore ?? Math.min(1, (l1 + l2) / k / (Z.l[0] + Z.l[1])), creature: dead });
  return { svg: s, wrist: W, dir: dir / D, elbow: El };
}
const norm = (a) => ((a + 540) % 360 + 360) % 360 - 180;
export function limb(S, target, o = {}) {
  const by = o.by ?? "wrist", pose = o.pose ?? "rest", ho = { k: o.k, side: o.side ?? 1, skin: o.skin, size: o.size, split: o.split, w: o.lw }; let W = target.slice(0, 2), A = null, ang = o.ang ?? 0;
  for (let i = 0; i < 5; i++) { A = arm(S, W, { ...o, owner: i === 4 ? o.owner : null }); const free = A.dir + (o.turn ?? 0), lim = o.bendMax ?? 62; ang = o.ang === undefined ? free : A.dir + clamp(norm(o.ang - A.dir), -lim, lim); if (by === "wrist" || i === 4) continue; const h0 = quick(pose, { ...ho, x: 0, y: 0, ang, to: o.to, u: o.u })[by]; W = [target[0] - h0[0], target[1] - h0[1]]; }
  const h = o.hand === false ? null : hand(pose, { ...ho, x: A.wrist[0], y: A.wrist[1], ang, to: o.to, u: o.u, owner: o.owner, holds: o.holds, touch: o.touch, reach: o.reach, cover: o.cover }), at = { ...(h?.at ?? { wrist: A.wrist, tip: A.wrist, thumb: A.wrist, grip: A.wrist }), elbow: A.elbow, shoulder: S.slice(0, 2) }, p = at[by];
  return { arm: A.svg, hand: h?.over ?? "", under: h?.under ?? "", svg: (h?.svg ?? "") + A.svg, at, dir: A.dir, ang, miss: Math.hypot(p[0] - target[0], p[1] - target[1]) };
}
function quick(pose, o) { const P = poseOf(pose, o.to, o.u ?? 0), S = LEN[o.skin ?? "g"] * o.k * (o.size ?? 1) / 100, a = o.ang * D, T = ([x, y]) => [x * S * Math.cos(a) - y * S * o.side * Math.sin(a), x * S * Math.sin(a) + y * S * o.side * Math.cos(a)], t = P.f[1][2]; return { grip: T(P.grip), tip: T([t[0] + 8, t[1]]), wrist: [0, 0] }; }
