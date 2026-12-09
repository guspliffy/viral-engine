// Crime base: ONE version of each small helper (Dec 2026). Before the base, 30 crime libs and boards each defined their own
// (ramp 26 copies in 3 different meanings, E 19, cl 17, uid 15, ease 15, lerp 12, bin 12, lerp3 11, circ3 11, pxAt 10,
// halo 10 in 3 meanings, pool 8 ...), and builders picked the wrong one. A crime board imports these from
// lib/crime/index.mjs and never redefines them. Look-free except halo / pool3 (soft light, used by every crime set).
import { toCam, proj, P3, vadd, card } from "../oldcel3d.mjs";
export { lerp, clamp, mix, shade, n } from "../oldcel.mjs";
import { clamp, n } from "../oldcel.mjs";

export const PI = Math.PI, D2R = PI / 180;
export const E = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };   // smoothstep ease 0..1
export const ease = E;
export const easeOut = (u) => { u = clamp(u, 0, 1); return 1 - (1 - u) * (1 - u); };
export const easeIn = (u) => { u = clamp(u, 0, 1); return u * u; };
// ramp(t, a, b): 0 before a, 1 after b, EASED between (the meaning most boards used). rampLin: the same, linear.
export const ramp = (t, a, b) => E((t - a) / ((b - a) || 1e-6));
export const rampLin = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6), 0, 1);
// up then down: 0 before a, 1 from b to c, 0 after d (a fade in, hold, fade out)
export const bump = (t, a, b, c, d) => Math.min(ramp(t, a, b), 1 - ramp(t, c, d));
// keyframes [[t, v], ...] linear between keys (v numbers or arrays)
export function tr(keys, t) {
  const mixv = (a, b, u) => (Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * u) : a + (b - a) * u);
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [a, x] = keys[i - 1], [b, y] = keys[i]; return mixv(x, y, (t - a) / ((b - a) || 1)); }
  return keys[keys.length - 1][1];
}
export const lerp3 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];
export const vscale = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const sortB = (a, b) => [[Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])]];
// a ring of world points: centre C, in-plane unit axes U and V, radii r (U) and ry (V)
export const circ3 = (C, U, V, r, k = 24, ry = r) => Array.from({ length: k }, (_, i) => { const a = i / k * 2 * PI; return vadd(vadd(C, U, Math.cos(a) * r), V, Math.sin(a) * ry); });
// screen px per metre at world point p (0 behind the camera)
export const pxAt = (K, p) => { const c = toCam(K, p); return c[2] > 0.25 ? K.f3 / c[2] : 0; };

// ids for gradients / clips, unique within one frame: resetIds() once per frame (index.mjs frame() does it)
let UID = 0;
export const uid = (p = "cb") => `${p}${UID++}`;
export const resetIds = () => { UID = 0; };

// soft light: a screen-blended radial glow at screen (x, y), radius r px, opacity op
export function halo(x, y, r, col = "#f2b45a", op = 0.5, blend = "screen") {
  const id = uid("hl");
  return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${n(clamp(op, 0, 1))}"/><stop offset="0.3" stop-color="${col}" stop-opacity="${n(clamp(op, 0, 1) * 0.55)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#${id})" style="mix-blend-mode:${blend}"/>`;
}
// a light pool lying on the floor (y = 0) around world point c, radius r metres, in perspective
export function pool3(K, c, r, col = "#f2b45a", op = 0.35, blend = "screen") {
  const P = P3(K, circ3([c[0], 0.005, c[2]], [1, 0, 0], [0, 0, 1], r, 28)), q = proj(K, [c[0], 0, c[2]]);
  if (!P || !q) return "";
  const id = uid("pl"), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), rx = (Math.max(...xs) - Math.min(...xs)) / 2 || 1, ry = (Math.max(...ys) - Math.min(...ys)) / 2 || 1;
  return `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(q[0])}" cy="${n(q[1])}" r="${n(rx)}" gradientTransform="translate(${n(q[0])} ${n(q[1])}) scale(1 ${n(ry / rx)}) translate(${n(-q[0])} ${n(-q[1])})"><stop offset="0" stop-color="${col}" stop-opacity="${n(op)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><path d="M${P.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z" fill="url(#${id})" style="mix-blend-mode:${blend}"/>`;
}
// a depth-sorted bin: add(world point, svg, bias) / card(card(...) result) / put(depth, svg) -> out() far to near
export function bin(K) {
  const it = [];
  return {
    add(p, svg, bias = 0) { if (svg) { const z = toCam(K, p)[2]; if (z > 0.05) it.push([z + bias, svg]); } },
    card(c, bias = 0) { if (c) it.push([c.z + bias, c.svg]); },
    put(z, svg) { if (svg) it.push([z, svg]); },
    out() { return it.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(""); },
  };
}
export const cardAt = (B, K, pos, mpp, build, bias = 0, o = {}) => B.card(card(K, pos, mpp, build, o), bias);
// breathing + a slow sway for a standing / sitting figure, from a seed (deterministic): { breath -1..1, sway deg }
export const idle = (t, seed = 1) => ({ breath: Math.sin(t * 2 * PI / (3.6 + (seed % 5) * 0.17) + seed), sway: 0.8 * Math.sin(t * 2 * PI / (6.1 + (seed % 7) * 0.3) + seed * 1.7) });
