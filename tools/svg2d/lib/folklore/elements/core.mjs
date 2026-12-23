// Shared clock, wind, power and colour of the MOVING ELEMENTS (weather.mjs, water.mjs, fire.mjs). Usage and the common options: README.md in this folder.
import { still, stillState } from "../stillness.mjs";
import { uid, mix } from "../stock/draw.mjs";
export { still, uid, mix };

export const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const lerp = (a, b, u) => a + (b - a) * u;
export const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const wrap = (a, b) => ((a % b) + b) % b;
export const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100;
export const hash = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
export const jit = (a, b = 0) => hash(a, b) * 2 - 1;
export const TAU = Math.PI * 2;
// smooth noise on a line, 0..1; wobble = two octaves round 0 (-1..1): a flicker that never repeats like a sine does
export const noise = (x, seed = 0) => { const i = Math.floor(x); return lerp(hash(i, seed), hash(i + 1, seed), smooth(x - i)); };
export const wobble = (x, seed = 0) => (noise(x, seed) * 0.66 + noise(x * 2.3 + 9, seed + 5) * 0.34) * 2 - 1;

// a number, or keys [[time, value], ...] in board seconds: eased between the keys, held outside them. This is how a piece changes on a beat.
export function at(v, t, dflt = 0) {
  if (v == null) return dflt; if (!Array.isArray(v)) return v;
  if (t <= v[0][0]) return v[0][1];
  for (let i = 1; i < v.length; i++) if (t < v[i][0]) return lerp(v[i - 1][1], v[i][1], smooth((t - v[i - 1][0]) / (v[i][0] - v[i - 1][0])));
  return v[v.length - 1][1];
}
// the way travelled by something whose speed is v (number or keys): a changing wind bends the path and never makes a flake jump
export function travel(v, t, stops = []) {
  if (!Array.isArray(v)) return (v ?? 0) * still(t, stops);
  const h = 0.05, n = Math.floor(t / h); let s = 0, a = still(0, stops);
  for (let i = 0; i < n; i++) { const b = still((i + 1) * h, stops); s += at(v, (i + 0.5) * h) * (b - a); a = b; }
  return s + at(v, t) * (still(t, stops) - a);
}
// the state of one element now: t = its own time (stands still in a stop), frozen 0..1, p = power, w = wind, wx = wind travelled
export function state(t, o = {}, power = 0.6) {
  const s = stillState(t, o.stops ?? []);
  return { t: s.t, frozen: s.frozen, tb: t, p: clamp(at(o.power, t, power)), w: at(o.wind, t, 0), wx: travel(o.wind ?? 0, t, o.stops ?? []), seed: o.seed ?? 1 };
}
// how much of particle number r (its rank 0..1) is there at power p: more power adds particles one by one, none pops
export const there = (r, p) => clamp((p * 1.08 - r) / 0.08);

// the colours of a scene: { dark, light, mid, lamps }. dark = its deepest night or shadow colour, light = its moon / sky light, lamps = [{ x, y, r, col, k }] warm things near the weather.
// tone(u) = the paint from dark (0) over mid to light (1). mid is made from the other two with more colour in it, because a plain mix of night and moonlight is grey.
export function scene(o = {}) {
  const S = { dark: "#141a56", light: "#dfe8ff", lamps: [], ...(o.scene ?? {}) }, mid = S.mid ?? vivid(mix(S.dark, S.light, 0.42), 1.55);
  return { ...S, mid, tone: (u) => (u < 0.42 ? mix(S.dark, mid, u / 0.42) : mix(mid, S.light, (u - 0.42) / 0.58)) };
}
const vivid = (h, k) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), g = (c[0] + c[1] + c[2]) / 3; return "#" + c.map((v) => Math.round(clamp(g + (v - g) * k, 0, 255)).toString(16).padStart(2, "0")).join(""); };
export const lampAt = (S, x, y) => { let best = null, b = 0.12; for (const l of S.lamps) { const e = (1 - Math.hypot(x - l.x, y - l.y) / l.r) * (l.k ?? 1); if (e > b) { b = e; best = l; } } return best; };
// keep faces free: 0 inside one of the ellipses [{ x, y, rx, ry }] (light.mjs faceBoxes() gives them), 1 well outside
export const free = (skip, x, y) => { let k = 1; for (const q of skip ?? []) k = Math.min(k, clamp((Math.hypot((x - q.x) / q.rx, (y - q.y) / q.ry) - 1) / 0.35)); return k; };

// ---------------------------------------------------------------- marks
export const fill = (d, col, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="${col}"${a < 0.995 ? ` opacity="${r2(a)}"` : ""}/>` : "");
export const line = (d, col, w, a = 1) => (d && a > 0.01 ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${a < 0.995 ? ` opacity="${r2(a)}"` : ""}/>` : "");
export const curve = (p, closed = false, k = 0.17) => {
  const n = p.length, q = (i) => (closed ? p[wrap(i, n)] : p[clamp(i, 0, n - 1)]); let d = `M${r1(p[0][0])},${r1(p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) { const a = q(i - 1), b = q(i), c = q(i + 1), e = q(i + 2); d += `C${r1(b[0] + (c[0] - a[0]) * k)},${r1(b[1] + (c[1] - a[1]) * k)} ${r1(c[0] - (e[0] - b[0]) * k)},${r1(c[1] - (e[1] - b[1]) * k)} ${r1(c[0])},${r1(c[1])}`; }
  return d + (closed ? "Z" : "");
};
export const disc = (x, y, rx, ry = rx) => `M${r1(x - rx)},${r1(y)}a${r1(rx)},${r1(ry)} 0 1 0 ${r1(2 * rx)},0a${r1(rx)},${r1(ry)} 0 1 0 ${r1(-2 * rx)},0Z`;
// a long thin highlight on water: L long, w thick, bent by a
export const sliver = (x, y, L, w, a = 0) => `M${r1(x - L / 2)},${r1(y)}c${r1(L * 0.33)},${r1(-a - w * 0.5)} ${r1(L * 0.66)},${r1(a - w * 0.5)} ${r1(L)},0c${r1(-L * 0.34)},${r1(a + w)} ${r1(-L * 0.67)},${r1(-a + w)} ${r1(-L)},0z`;
// one soft round light or puff as a gradient (no blur filter: a filter makes a frame 3-5 x slower)
export function puffFill(col, a = 1) { const id = uid("el"); return { url: `url(#${id})`, def: `<radialGradient id="${id}">${[0, 0.25, 0.5, 0.75, 1].map((u) => `<stop offset="${u}" stop-color="${col}" stop-opacity="${r2(a * (1 - smooth(u)))}"/>`).join("")}</radialGradient>` }; }
export function glow(x, y, r, col, a, squash = 1) { if (a <= 0.01 || r < 1) return ""; const g = puffFill(col, a); return `${g.def}<ellipse cx="${r1(x)}" cy="${r1(y)}" rx="${r1(r)}" ry="${r1(r * squash)}" fill="${g.url}" style="mix-blend-mode:screen"/>`; }
export const clip = (d, body) => { const id = uid("ec"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };
