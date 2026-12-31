// The Satori: helpers the scenes share. Opus 5.6, 31 Dec 2026.
import { INK, R1, R2, T, soft, shade, glow, sp, fill, line, clip, br, lerp, clamp, ss, hash } from "./legend-sa-ink.mjs";
export { mv, veil, pulse, go, thru, blinkAt } from "./legend-ft-stage.mjs";
// a place behind the people: the world point (cx, cy) stands in the middle of the picture, z = zoom; o.blur px
export const bg = (svg, [cx, cy, z], o = {}) => { const g = `<g transform="translate(540 960) scale(${R2(z * 100) / 100}) translate(${R1(-cx)} ${R1(-cy)})">${svg}</g>`; return o.blur ? soft(g, o.blur) : g; };
export const wp = ([cx, cy, z], p) => [540 + (p[0] - cx) * z, 960 + (p[1] - cy) * z];
export const dark = (x, y, r, a = .75, col = "#060408") => shade(a, [x, y, r * .35, r * 1.5], col);
export const tint = (col, a) => `<rect x="-600" y="-600" width="2300" height="3200" fill="${col}" opacity="${R2(a)}"/>`;
// the fire's light on everything in the picture, from below
export const ember = (x, y, r, a, t) => glow(x, y, r, "#ff7a2a", a * (1 + .06 * Math.sin(t * 7.9) + .04 * Math.sin(t * 13.7)));
// breath in the cold air: u 0..1 of one breath, d = the way it goes
export const breath = (x, y, k, t, o = {}) => { const per = o.per ?? 2.6, u = (((t + (o.ph ?? 0)) / per) % 1 + 1) % 1; if (u > .8) return ""; const v = u / .8, d = o.d ?? 1; let s = ""; for (let i = 0; i < 7; i++) { const z = clamp(v * 1.3 - i * .05), X = x + d * k * (.12 + .6 * z) * (.6 + .5 * hash(i)), Y = y - k * .16 * z * hash(i * 3) + (hash(i * 5) - .5) * .12 * k; s += `<ellipse cx="${R1(X)}" cy="${R1(Y)}" rx="${R1(k * (.05 + .16 * z))}" ry="${R1(k * (.04 + .1 * z))}" fill="${T("#e4eefa", 1)}" opacity="${R2((o.a ?? .4) * Math.sin(Math.PI * v))}"/>`; } return soft(s, .035 * k); };
export const shake = (t, a) => [a * Math.sin(t * 71), a * Math.sin(t * 57 + 1)];
void INK; void sp; void fill; void line; void clip; void br; void lerp; void ss;
