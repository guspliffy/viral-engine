// El Silbón (new film): what the scene files share. Opus 5.6, 30 Dec 2026.
import * as LL from "./legend-slb-look.mjs"; import * as PP from "./legend-slb-people.mjs"; import * as H from "./legend-slb-hut.mjs"; import * as P from "./legend-slb-plain.mjs"; import * as SK from "./legend-slb-sack.mjs"; import * as GI from "./legend-slb-giant.mjs"; import { animal } from "./folklore/stock/animals/index.mjs";
export { LL, PP, H, P, SK, GI, animal };
export const { M, N, G, INK, lerp, clamp, mix, hash, R1, R2, fillP, cv, cam, push, glow, smooth, rp, clipTo, uid, rect, ash } = LL;
export { st } from "./legend-slb-plain.mjs";
// THE LIVING CAMERA: every picture is held by a hand and always travels a little; "A2" = the same picture from nearer: [x, y, zoom at the start, zoom at the end]
export const CROP = {
  "1A2": [535, 650, 1.65, 1.85], "2A2": [590, 500, 1.5, 1.7], "3A2": [700, 860, 1.5, 1.75], "3B2": [330, 1330, 1.9, 2.15], "5E2": [700, 860, 1.6, 1.78], "6B2": [600, 800, 1.45, 1.65], "19A3": [340, 1060, 2.5, 2.75], "20B2": [450, 960, 1.6, 1.85], "6A2": [500, 1140, 1.4, 1.55], "7A2": [600, 1180, 1.4, 1.55], "8B2": [560, 1120, 1.3, 1.5], "9A2": [560, 930, 1.7, 1.85], "9A3": [560, 930, 2.0, 2.15], "9B2": [430, 1050, 1.35, 1.5],
  "10B2": [640, 900, 1.35, 1.6], "10C2": [540, 1000, 1.5, 1.7], "11B2": [540, 900, 1.5, 1.6], "11B3": [540, 860, 1.85, 2.05], "11C": [650, 860, 1.15, 1.3], "12B": [580, 980, 1.25, 1.4], "12B2": [570, 900, 2.0, 2.2], "13B2": [690, 1010, 1.75, 2.0], "13A": [570, 900, 1.45, 1.6], "14B": [560, 960, 1.4, 1.55], "12A2": [430, 760, 1.35, 1.5], "14A2": [430, 640, 1.45, 1.6], "15A2": [540, 860, 1.4, 1.6], "17A2": [560, 720, 1.6, 1.85], "17B2": [560, 1000, 1.12, 1.4], "19A2": [470, 1130, 1.8, 2.05], "20A2": [540, 860, 1.25, 1.4],
  "21A": [760, 1290, 1.75, 1.9], "21A2": [620, 1130, 1.16, 1.08], "21A3": [400, 1190, 1.8, 1.95], "21A4": [540, 1060, 1.04, 1.12] };
const AMP = { 5: .8, 8: 1.8, 9: 1.4, 10: 2.4, 11: 1.3, 14: .6, 16: .5, 18: .7, 19: .6, 20: .6, 21: .5 };
export function live(svg, t, x) {
  const q = CROP[x.shot + x.cut], a = AMP[x.shot] ?? 1, n = (f, p) => Math.sin(t * f + p) * .6 + Math.sin(t * f * 2.13 + p * 1.7) * .3 + Math.sin(t * f * 3.7 + p * 2.9) * .12, i = a * 9, dx = i * n(1.05, x.shot), dy = i * 1.1 * n(.87, x.shot * 2 + 1), r = a * .32 * n(.7, x.shot + 4), u = clamp((t - x.c0) / Math.max(.1, x.c1 - x.c0)), z0 = 1.034 + .008 * a;
  if (!q) return cam(svg, [540, 960], z0 + .025 * u, dx, dy, r);
  const z = lerp(q[2], q[3], u), hx = 540 / z, hy = 960 / z; return cam(svg, [clamp(q[0], hx - 40, 1120 - hx), clamp(q[1], hy - 40, 1960 - hy)], z, dx, dy, r);
}
// HIS STEPS (cues.steps): a whole number = a foot comes down; between two far apart the leg travels ~1.9 s and then he stands
export function stepOf(t, x) { const S = x.cue.steps; let i = 0; while (i < S.length && S[i] <= t) i++; if (!i) return 0; const a = S[i - 1], b = S[i] ?? a + 1.9, g = Math.min(b - a, 1.95), s0 = b - g; return i + clamp((t - s0) / g) * .999; }
export const P_ = (who, x, y, k, t, o = {}) => { const h = { rosa: 1, bro: 2, papa: 3, mom: 4, kid: 5 }[who], a = o.still ?? 1, g = k * .006 * a; return PP.person({ who, k, t, blink: o.blink ?? LL.blinkOf(t, h), ...o, x: x + g * Math.sin(t * 1.25 + h * 1.9), y: y + g * 1.3 * Math.sin(t * 2.1 + h * 2.7), roll: (o.roll ?? 0) + 1.4 * a * Math.sin(t * 1.15 + h * 2.3), headYaw: (o.headYaw ?? 0) + .78 * (o.yaw ?? (o.pose === "tumble" ? 18 : 0)) + 2.6 * a * Math.sin(t * .8 + h * 3.1) }); };
export const all = (...ps) => ps.map((p) => (typeof p === "string" ? p : p.front + p.hands)).join("");
export const DOG = { look: "village", coat: { fur: "#2a2733", white: "#d9d2c6", muzzle: "#1c1a24", mask: 1, ears: "half", socks: .2, bib: .7, eye: "#e8ae3a", nose: "#0c0a12" }, build: { body: .95, chest: .92, tail: 1.05 } };
const DG = new Map(); export function dog(key, o) { const k = key + JSON.stringify(o); let d = DG.get(k); if (!d) { d = animal("dog", { ...DOG, ...o, seed: o.seed ?? 5 }); DG.set(k, d); } return d; }
// a strip of cloth pulled tight between two points (white shirt, blue hem)
export function strip(a, b, w0, w1, c, cs, t, sag = 14) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag + 3 * Math.sin(t * 31)], Q = smooth([a, m, b], 10), W = Q.map((_, i) => { const u = i / (Q.length - 1); return lerp(w0, w1, u ** .8) * (1 - .3 * Math.sin(Math.PI * u)); }), d = LL.brushD(Q, W); let f = ""; for (let i = -1; i <= 1; i++) f += P.st(Q.map(([x, y], j) => [x, y + i * W[j] * .24]), Math.max(4, w1 * .12)); return `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="12" stroke-linejoin="round" paint-order="stroke"/>` + LL.clipTo(d, fillP(f, cs)); }
export const shakeOf = (t, a) => [a * Math.sin(t * 47), a * Math.cos(t * 39 + 1)];
export const moved = (svg, dx, dy, r = 0, c = [540, 960]) => `<g transform="translate(${R1(dx)} ${R1(dy)}) rotate(${R2(r)} ${c[0]} ${c[1]})">${svg}</g>`;
