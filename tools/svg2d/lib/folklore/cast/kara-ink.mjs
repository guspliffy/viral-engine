// Say "black": THE KARAKONCOLOS, its shared pens (M1, 24 Dec 2026). USAGE: only the other kara-*.mjs import this. Points are [x, y] px; every function returns svg or a path "d".
//   R(v) rounds; curve(pts, corners, closed); tube(pts, ws) = a tapered band as one path; fill(d, col, a); pen(d, w, col, a); clipTo(d, inner); inkOf(d, w)
//   spine(knots, n) -> n + 1 even points; sway(...) ; rnd(a, b) seeded 0..1; ice(pts) icicles that hang in SCREEN down; rags(...) torn fur strips
import * as KK from "../../legend-kk-look.mjs";
const { INK, uid, clamp, lerp } = KK;
export const D2R = Math.PI / 180, R = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 3.7) * 43758.5453; return s - Math.floor(s); };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const op = (a) => (a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : "");
export const fill = (d, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${c}"${op(a)}/>` : "");
export const pen = (d, w, c = INK, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R(w)}"${op(a)}/>` : "");
export const inked = (d, c, w, i = INK) => `<path d="${d}" fill="${c}" stroke="${i}" stroke-width="${R(w)}"/>`;
export const clipTo = (d, inner, rule) => { if (!inner) return ""; const id = uid("k"); return `<clipPath id="${id}"><path d="${d}"${rule ? ` clip-rule="evenodd"` : ""}/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
export const poly = (P, z = true) => "M" + P.map((p) => `${R(p[0])} ${R(p[1])}`).join("L") + (z ? "Z" : "");
// Catmull-Rom with real corners (indices), closed or open; short: relative, "s" where the line runs on smoothly
const jn = (v) => { let q = v.map((x) => { const r = Object.is(x, -0) || !x ? "0" : String(Math.round(x * 10) / 10); return r.replace(/^(-?)0\./, "$1."); }), o = q[0]; for (let i = 1; i < q.length; i++) o += (q[i][0] === "-" || (q[i][0] === "." && q[i - 1].includes(".")) ? "" : " ") + q[i]; return o; };
export function curve(pts, corners = [], closed = true) {
  const N = pts.length, X = new Set(corners), g = (i) => (closed ? pts[(i + N) % N] : pts[clamp(i, 0, N - 1)]), q = (v) => Math.round(v * 10) / 10, last = closed ? N : N - 1; let cx = q(pts[0][0]), cy = q(pts[0][1]), d = `M${jn([cx, cy])}`, sm0 = false, cmd = "";
  for (let i = 0; i < last; i++) { const a = X.has(i) ? g(i) : g(i - 1), b = g(i), c = g(i + 1), j = (i + 1) % N, e = X.has(j) ? c : g(i + 2), c1 = X.has(i) ? [b[0] + (c[0] - b[0]) / 3, b[1] + (c[1] - b[1]) / 3] : [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6], c2 = X.has(j) ? [c[0] - (c[0] - b[0]) / 3, c[1] - (c[1] - b[1]) / 3] : [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6], v = [c2[0] - cx, c2[1] - cy, q(c[0]) - cx, q(c[1]) - cy], z = jn(sm0 ? v : [c1[0] - cx, c1[1] - cy, ...v]), k = sm0 ? "s" : "c"; d += (k === cmd ? (z[0] === "-" ? "" : " ") : k) + z; cmd = k; cx = q(c[0]); cy = q(c[1]); sm0 = !X.has(j); }
  return d + (closed ? "Z" : "");
}
export function tube(pts, ws) { const N = pts.length, A = [], B = []; for (let i = 0; i < N; i++) { const [nx, ny] = normal(pts, i), w = Math.max(0.3, ws[i]) / 2; A.push([pts[i][0] + nx * w, pts[i][1] + ny * w]); B.push([pts[i][0] - nx * w, pts[i][1] - ny * w]); } return curve(A.concat(B.reverse()), [0, N - 1, N, 2 * N - 1]); }
// every string that leaves a kara-*.mjs file goes through layer(): the round caps and joins are said once
export const layer = (s) => (s ? `<g stroke-linecap="round" stroke-linejoin="round">${s}</g>` : "");
export const open = (pts) => curve(pts, [], false);
export const mid = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const rot = ([x, y], a) => { const c = Math.cos(a), s = Math.sin(a); return [x * c - y * s, x * s + y * c]; };
// Catmull-Rom point of a knot list at u 0..1
export const along = (P, u) => { const n = P.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, g = (j) => P[clamp(j, 0, n)], [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; return [0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f ** 3)); };
export const spine = (P, n = 20) => Array.from({ length: n + 1 }, (_, i) => along(P, i / n));
export const normal = (P, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
// one icicle: hangs straight down on the screen from p, length l, width w; swing = px at the tip
export const icicle = (p, l, w, swing = 0) => { const [x, y] = p; return `M${R(x - w)} ${R(y - w * 0.5)}q${R(w * 0.5)} ${R(l * 0.35)} ${R(w + swing)} ${R(l)}q${R(w * 0.3)} ${R(-l * 0.62)} ${R(w - swing)} ${R(-l)}Z`; };
// a short tapered dab (dry brush mark) from p along angle a (rad)
export const dab = (p, a, l, w, bend = 0) => { const c = Math.cos(a), s = Math.sin(a), m = [p[0] + c * l * 0.5 - s * (w + bend), p[1] + s * l * 0.5 + c * (w + bend)], m2 = [p[0] + c * l * 0.5 + s * (w - bend), p[1] + s * l * 0.5 - c * (w - bend)], e = [p[0] + c * l, p[1] + s * l]; return `M${R(p[0])} ${R(p[1])}Q${R(m[0])} ${R(m[1])} ${R(e[0])} ${R(e[1])}Q${R(m2[0])} ${R(m2[1])} ${R(p[0])} ${R(p[1])}Z`; };
