// Hanako-san: small helpers for the scenes. Opus 5.6, 30 Dec 2026.
import { lerp, clamp, ss, cam, pl, sp, fill, br, line, R1, INK, T, hash, uid } from "./legend-hn-ink.mjs";
// the hand-held camera: from and to = [x, y, zoom, roll]; it always travels and breathes a little
export const mv = (x, a, b, inner, o = {}) => { const u = o.u ?? (o.ease ? ss(x.fu) : x.fu), t = x.t0 + x.s, k = o.k ?? 1, q = (i, d) => lerp(a[i] ?? d, b[i] ?? d, u); return cam(q(0, 540) + k * (6 * Math.sin(t * 1.3) + 3 * Math.sin(t * 2.9)) / q(2, 1), q(1, 960) + k * (6 * Math.sin(t * 1.7 + 1) + 3 * Math.sin(t * 3.3)) / q(2, 1), q(2, 1), inner, q(3, 0) + k * .28 * Math.sin(t * 1.1)); };
export const pulse = (t, a, d = .3) => (t < a || t > a + d ? 0 : Math.sin(Math.PI * (t - a) / d));
// where a hand's wrist has to be, so that its fingers lie round the point p. ang = where the fingers point (0 down), s = size of the hand
export const wristFor = (p, ang, s, d = 62) => [p[0] + Math.sin(ang * Math.PI / 180) * d * s, p[1] - Math.cos(ang * Math.PI / 180) * d * s];
// a point of the screen in the frame of a girl who hangs head down from (x, y)
export const inv = (x, y, p) => [2 * x - p[0], 2 * y - p[1]];
// a damped wobble after a stop
export const wob = (s, a = 1, f = 16, d = 5) => (s < 0 ? 0 : a * Math.sin(s * f) * Math.exp(-s * d));
export const keys = (s, K) => { if (s <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (s <= K[i][0]) { const u = ss((s - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); const a = K[i - 1][1], b = K[i][1]; return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], u)) : lerp(a, b, u); } return K[K.length - 1][1]; };
export const fly = (x, y, s, t, ang = 0) => { const w = 14 + 8 * Math.sin(t * 60), g = [[-7, 4], [-8, 0], [-6, -5], [7, 4], [8, 0], [6, -5]].map(([a, b], i) => { const e = Math.sin(t * 30 + i * 2) * 3; return `<path d="M${a * .5} ${b}L${a * 1.9} ${b + e}L${a * 2.6} ${b + 5 + e}" stroke="#0c0a0e" stroke-width="1.6" fill="none"/>`; }).join(""); void w; return `<g transform="translate(${R1(x)} ${R1(y)}) rotate(${R1(ang)}) scale(${R1(s * 100) / 100})">${g}<ellipse cx="0" cy="5" rx="6" ry="10" fill="#1c1c26" stroke="#0c0a0e" stroke-width="2"/><circle cx="0" cy="-8" r="5.4" fill="#2c1a20" stroke="#0c0a0e" stroke-width="1.6"/><circle cx="-3" cy="-10" r="2.4" fill="#9a3430"/><circle cx="3" cy="-10" r="2.4" fill="#9a3430"/><path d="M-2 -1Q-15 8 -10 20Q-3 14 -1 2ZM2 -1Q15 8 10 20Q3 14 1 2Z" fill="#cfe0e8" opacity=".6" stroke="#0c0a0e" stroke-width="1"/><path d="M-3 4H3M-4 9H4" stroke="#5c6a78" stroke-width="1.6"/></g>`; };
export const blur = (s, r) => { const id = uid("bl"); return `<filter id="${id}" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="${R1(r)}"/></filter><g filter="url(#${id})">${s}</g>`; };
void clamp; void pl; void sp; void fill; void br; void line; void INK; void T; void hash;

// the wrist that brings a finger tip to p. tip in hand units: index [16.5, 86], two fingers [11, 90]; Hanako's fingers are longer (y + 9)
export const tipFor = (p, ang, s, flip = false, tip = [16.5, 86]) => { const a = ang * Math.PI / 180, C = Math.cos(a), E = Math.sin(a), X = tip[0] * (flip ? -1 : 1), Y = tip[1]; return [p[0] - (X * C - Y * E) * s, p[1] - (X * E + Y * C) * s]; };
