// Say "black": THE KARAKONCOLOS, its shared pens (M1, 24 Dec 2026). USAGE: only the other kara-*.mjs import this. Points are [x, y] px; every function returns svg or a path "d".
//   R(v) rounds; curve(pts, corners, closed); tube(pts, ws) = a tapered band as one path; fill(d, col, a); pen(d, w, col, a); clipTo(d, inner); inkOf(d, w)
//   spine(knots, n) -> n + 1 even points; sway(...) ; rnd(a, b) seeded 0..1; ice(pts) icicles that hang in SCREEN down; rags(...) torn fur strips
import * as KK from "../../legend-kk-look.mjs";
import { curve, brushD } from "./tu-heads.mjs";
export { curve };
const { INK, uid, clamp, lerp } = KK;
export const D2R = Math.PI / 180, R = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 3.7) * 43758.5453; return s - Math.floor(s); };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const op = (a) => (a < 0.995 ? ` opacity="${Math.round(a * 100) / 100}"` : "");
export const fill = (d, c, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${c}"${op(a)}/>` : "");
export const pen = (d, w, c = INK, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R(w)}" stroke-linecap="round" stroke-linejoin="round"${op(a)}/>` : "");
export const inked = (d, c, w, i = INK) => `<path d="${d}" fill="${c}" stroke="${i}" stroke-width="${R(w)}" stroke-linejoin="round"/>`;
export const clipTo = (d, inner, rule) => { if (!inner) return ""; const id = uid("k"); return `<clipPath id="${id}"><path d="${d}"${rule ? ` clip-rule="evenodd"` : ""}/></clipPath><g clip-path="url(#${id})">${inner}</g>`; };
export const poly = (P, z = true) => "M" + P.map((p) => `${R(p[0])} ${R(p[1])}`).join("L") + (z ? "Z" : "");
export const tube = (pts, ws) => brushD(pts, ws);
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
