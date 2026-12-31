// After you: drawing tools shared by the bt-mice files (A2, 23 Dec 2026). Internal: scenes import bt-mice.mjs only.
import * as BT from "../../legend-bt-look.mjs";
import { path, sample, tubePts } from "./kun-hands.mjs";
export { path, sample, tubePts, BT };
const { E, uid, hash, clamp, lerp, mix } = BT;
export { hash, clamp, lerp, mix, uid, E };
export const M = BT.M, D = Math.PI / 180, PI = Math.PI;
export const R1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };
export const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const h2 = (s) => hash(s) * 2 - 1;
export const lw = (k) => Math.max(3.5, Math.min(12, 0.0185 * k));
export const l2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const poly = (P, z = true) => { let x = R1(P[0][0]), y = R1(P[0][1]), d = `M${x} ${y}l`, f = 1; for (let i = 1; i < P.length; i++) { const a = R1(P[i][0]), b = R1(P[i][1]), dx = R1(a - x), dy = R1(b - y); d += (f || dx < 0 ? "" : " ") + dx + (dy < 0 ? "" : " ") + dy; f = 0; x = a; y = b; } return d + (z ? "Z" : ""); };
export const fillP = (d, c, op = 1, x = "") => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}${x}/>`;
export const line = (d, w, c = E.ink, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const inkP = (d, w, c = E.ink) => { const i = uid("i"), o = R1(w * 0.2); return `<g fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round" stroke-linecap="round"><path id="${i}" d="${d}"/><use href="#${i}" x="${o}" y="${o}"/></g>`; };
export const clipped = (d, inside, rule = "") => { const id = uid("c"); return `<clipPath id="${id}"><path d="${d}"${rule ? ` clip-rule="${rule}"` : ""}/></clipPath><g clip-path="url(#${id})">${inside}</g>`; };
// thin - thick - thin line through points
export function brush(P, w, col = E.ink, op = 1, a = 0.35, st = 4) { const C = sample(P, st); return fillP(path(tubePts(C, (s) => Math.max(0.35, w / 2 * Math.min(1, 0.12 + Math.sin(PI * clamp(Math.pow(s, a > 0.5 ? 1 : 0.8))) )), { tip: false })), col, op); }
export const star = (x, y, r) => `M${R1(x - r)} ${R1(y)}l${R1(r)} ${R1(-r * 0.9)}l${R1(r * 0.9)} ${R1(r)}l${R1(-r)} ${R1(r * 0.8)}Z`;
export const rot = (p, a, o = [0, 0]) => { const c = Math.cos(a * D), s = Math.sin(a * D), x = p[0] - o[0], y = p[1] - o[1]; return [o[0] + x * c - y * s, o[1] + x * s + y * c]; };
export const place = (x, y, k, ang = 0, sx = 1) => { const c = Math.cos(ang * D) * k, s = Math.sin(ang * D) * k; return (p) => p.length > 2 ? [x + p[0] * sx * c - p[1] * s, y + p[0] * sx * s + p[1] * c, p[2]] : [x + p[0] * sx * c - p[1] * s, y + p[0] * sx * s + p[1] * c]; };
// one heavy blossom: five notched petals, squashed by sq
export function blossom(x, y, r, a, sq = 1, col = M.blossom, dark = M.blossomD) { let d = ""; for (let i = 0; i < 5; i++) { const b = a + i * 72, q = (rr, da) => { const p = [Math.cos((b + da) * D) * rr * r * sq, Math.sin((b + da) * D) * rr * r]; return `${R1(x + p[0])} ${R1(y + p[1])}`; }; d += `M${R1(x)} ${R1(y)}Q${q(0.7, -42)} ${q(1.02, -14)}L${q(0.86, 0)}L${q(1.02, 14)}Q${q(0.7, 42)} ${R1(x)} ${R1(y)}Z`; } return fillP(d, col) + `<ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(r * 0.24 * sq)}" ry="${R1(r * 0.24)}" fill="${dark}"/>`; }
// distances along a sampled line
export function measure(C) { const L = [0]; for (let i = 1; i < C.length; i++) L.push(L[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); const tot = L[L.length - 1] || 1, N = C.length;
  return { tot, fr: (d) => { let i = 0; while (i < N - 2 && L[i + 1] < d) i++; const v = (d - L[i]) / (L[i + 1] - L[i] || 1), a = C[Math.max(0, i - 1)], b = C[Math.min(N - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { p: l2(C[i], C[i + 1], v), t, n: [-t[1], t[0]] }; } }; }
