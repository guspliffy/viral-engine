// The rake or the broom (Pesta): DUST AND POWDER THAT FLIES (FA, 24 Dec 2026): ragged streams, torn clouds, grit, lumps of snow. Shots 11, 12 (legend-pe-scene-a.mjs) and 22 (fan of legend-pe-winter2.mjs).
// ============================== USAGE ==============================
//   All are pure functions of (t, numbers) and return svg path data (d), so one tone = one <path>. sd = seed.
//   vn(x, sd) 0..1       smooth noise along a line; vn(q * 6 - t * 4, sd) runs outward with the time
//   plume(t, { x, y, a0 (rad), curl, r0, len, w, sd, br 0..1 }) -> { body, lit, slit }      one stream that leaves (x, y), widens toward us, turns, is torn at its edges and breaks into pieces (br = how much; b0 = its width at the start, 0..1)
//   puff(t, x, y, r, { sd, dir (rad, where it flies), long, holes, s, dx, dy }) -> d       one torn cloud with holes (fill-rule evenodd); s, dx, dy = the same cloud smaller and moved: its lighter tones
//   chip(x, y, z, rot, sd, n) -> points of an uneven lump;   grit(n, f) -> d      f(i) = [x, y, size, rot] or null
import * as PE from "./legend-pe-look.mjs";
const { hash, lerp, clamp, smoothPath } = PE, f1 = (v) => Math.round(v * 10) / 10, f0 = (v) => Math.round(v);
export const vn = (x, sd = 0) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), h = (k) => hash(k * 1.317 + sd * 7.77 + 3.1); return lerp(h(i), h(i + 1), u); };
const C = (P, k = 0.9) => smoothPath(P.map((p) => [f0(p[0]), f0(p[1])]), true, k);
export function plume(t, { x, y, a0, curl = 0, r0 = 0, len, w, sd = 1, br = 0.5, n = 20, sq = 1.08, b0 = 0.1 }) {
  const P = []; for (let j = 0; j <= n; j++) {
    const q = j / n, a = a0 + curl * q ** 1.5 + 0.2 * q * Math.sin(t * 3.1 + sd * 2.3 - q * 5), d = r0 + len * q ** 1.25, tn = a + curl * 0.8 * q, env = (b0 + (1.1 - b0) * q ** 0.85) * Math.sqrt(Math.max(0, 1 - q ** 5)), e = (k) => 0.3 + 0.85 * vn(q * 5 - t * 4, sd + k) + 0.55 * (vn(q * 17 - t * 9, sd + k + 3) - 0.5);
    P.push({ c: [x + Math.cos(a) * d, y + Math.sin(a) * d * sq], n: [-Math.sin(tn), Math.cos(tn)], l: Math.max(0.04, e(1)) * env * w, r: Math.max(0.04, e(11)) * env * w, on: vn(q * 5.5 - t * 3.2, sd + 21) > br * (0.12 + 0.75 * q) });
  }
  const runs = []; let cur = []; for (const p of P) { if (p.on) cur.push(p); else { if (cur.length > 2) runs.push(cur); cur = []; } } if (cur.length > 2) runs.push(cur);
  let body = "", lit = "", slit = ""; const off = (p, k) => [p.c[0] + p.n[0] * k, p.c[1] + p.n[1] * k];
  runs.forEach((R, z) => { const m = R.length - 1, tp = (i) => Math.min(1, 0.08 + 0.62 * Math.min(i, m - i) + (z === 0 && i < 3 ? 0.4 : 0)); body += C([...R.map((p, i) => off(p, p.l * tp(i))), ...R.map((p, i) => off(p, -p.r * tp(i))).reverse()]);
    if (m > 3) { const S = R.slice(1, m), g = S.length - 1, u = (i) => Math.sin(Math.PI * (i + 0.15) / (g + 0.3)); lit += C([...S.map((p, i) => off(p, p.l * (0.45 + 0.4 * u(i)))), ...S.map((p, i) => off(p, p.l * (0.45 - 0.5 * u(i) * vn(i * 0.9 - t * 4, sd + 31)))).reverse()]); slit += C([...S.map((p, i) => off(p, -p.r * (0.4 - 0.1 * u(i)))), ...S.map((p, i) => off(p, -p.r * (0.4 + 0.34 * u(i) * vn(i * 1.1 - t * 4, sd + 41)))).reverse()]); } });
  return { body, lit, slit };
}
export function puff(t, x, y, r, { sd = 1, dir = Math.PI, long = 1.35, holes = 2, s = 1, dx = 0, dy = 0, n = 26 } = {}) {
  const c = Math.cos(dir), z = Math.sin(dir), at = (u, v) => [x + (u * s * long * c - v * s * z) * r + dx * r, y + (u * s * long * z + v * s * c) * r + dy * r];
  const out = Array.from({ length: n }, (_, i) => { const g = i / n * 6.2832, back = Math.max(0, -Math.cos(g)), lump = 0.74 + 0.34 * Math.sin(g * 3 + sd * 1.9 + t * 1.3) * Math.sin(g * 2 - sd + t * 0.7), k = lump + (0.26 + 0.42 * back) * (hash(i * 1.9 + sd * 5.3) - 0.42) * (i % 2 ? 1.25 : 0.7) + 0.05 * Math.sin(t * 7 + i * 2.1); return at(Math.cos(g) * k * (1 + 0.35 * back), Math.sin(g) * k); });
  let d = C(out, 0.8); for (let h = 0; h < holes; h++) { const g = 6.2832 * hash(h * 3.3 + sd), q = 0.18 + 0.34 * hash(h * 5.1 + sd), hr = (0.1 + 0.13 * hash(h * 7.7 + sd)) * (0.8 + 0.5 * Math.sin(t * 2 + h + sd)), hx = Math.cos(g) * q - 0.12, hy = Math.sin(g) * q; d += C(Array.from({ length: 8 }, (_, i) => { const a = -i / 8 * 6.2832, k = hr * (0.6 + 0.8 * hash(i * 2.7 + h + sd)); return at(hx + Math.cos(a) * k * 1.7, hy + Math.sin(a) * k * 0.8); }), 0.8); }
  return d;
}
export const chip = (x, y, z, rot, sd, n = 8) => Array.from({ length: n }, (_, i) => { const g = i / n * 6.2832 + rot, k = z * (0.74 + 0.42 * hash(i * 2.9 + sd * 3.7)); return [x + Math.cos(g) * k * 1.12, y + Math.sin(g) * k * 0.9]; });
export const grit = (n, f) => { let d = ""; for (let i = 0; i < n; i++) { const p = f(i); if (!p || p[0] < -80 || p[0] > 1160 || p[1] < -80 || p[1] > 2000) continue; const L = chip(p[0], p[1], p[2], p[3] ?? i, i, 5); d += "M" + L.map((q) => `${f1(q[0])} ${f1(q[1])}`).join("L") + "Z"; } return d; };
