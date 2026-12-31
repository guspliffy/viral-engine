// The Kuntilanak: THE NAIL (K2, 21 Dec 2026). Square, dark iron, one lamp glint. An old hand-forged iron nail: small squarish head (1.8x the shank), slim tapering shank.
// ============================== USAGE ==============================
//   nail({ x, y (where it enters the skin), ang (deg, the way it points OUT of the neck: 0 = screen right, -90 = up, 180 = left), k, out 0..1 (0 = head on the skin, 1 = nearly all the shaft),
//          bent 0..1 (1 = 25 deg), small (0.6 of it), glint 0..1 (default 1), s: extra scale, moon: true (cold glint) }) -> { svg, head: [x, y] (middle of the head), top (its flat face: the thumb pad), rim(v) (v -1..1 along the plate: the fingers hold its end), ang (of the head), tip }
//   point: true = in the hand, not in the skin yet: it shows its point.
//   loose: true = the whole nail with its point, x, y = its middle (in a fist, on the cloth, falling).
//   nailFall(t, from [x, y], slats { floor y, gap [x0, x1], k, bent }) -> { svg, x, y, rot, on: 0..2 bounces done, gone }   shot 20: t = s since it slipped; lands, 14 f bounce, 9 f bounce, tips over, drops into the gap
//   FALL = { land, b1, b2, tip, gone } seconds of the beats (tik on land + b1 .. see timing cues)
// ===================================================================
import * as KU from "../../legend-kun-look.mjs";
import { path, ink, f1, taperLine, mixc } from "./kun-hands.mjs";
const { E, clamp, lerp } = KU, D = Math.PI / 180;
export const NAIL = { head: 0.1, thick: 0.038, shaft: 0.5, w: 0.044 };   // hand-forged: the head only 1.8x the shank, the shank thins toward the point
export function nail(o) {
  const k = o.k * (o.small ? 0.6 : 1) * (o.s ?? 1), a = (o.ang ?? -90) * D, out = clamp(o.out ?? 0.2), bent = clamp(o.bent ?? 0) * 25 * (o.bend ?? 1), g = o.glint ?? 1, w = Math.max(2.2, 0.0125 * k), sh = NAIL.shaft * k, hw0 = NAIL.w * k / 2, hw = hw0;
  const len = o.loose ? sh : sh * (0.1 + 0.9 * out), W = (d) => hw0 * lerp(1, 0.44, clamp(d / sh));   // half width at d px below the head
  const org = o.loose ? [o.x - Math.cos(a) * sh / 2, o.y - Math.sin(a) * sh / 2] : [o.x, o.y], kink = Math.max(0, len - sh * 0.55), a2 = a + bent * D, am = (a + a2) / 2;
  const K = [org[0] + Math.cos(a) * kink, org[1] + Math.sin(a) * kink], hd = [K[0] + Math.cos(a2) * (len - kink), K[1] + Math.sin(a2) * (len - kink)];
  const q = (P, an, u, v) => [P[0] + Math.cos(an) * u - Math.sin(an) * v, P[1] + Math.sin(an) * u + Math.cos(an) * v];
  const pt = o.loose || o.point, in0 = pt ? 0 : -0.02 * k, tip = q(org, a, pt ? -0.075 * k : in0, 0), up = len - kink;
  // the centre line root -> head with its half widths; the forged faces wander by a hair
  const C = [...(pt ? [] : [[q(org, a, in0, 0), W(len)]]), [q(org, a, 0, 0), W(len)], ...(kink > 0.06 * k ? [[q(org, a, kink * 0.55, 0), W(len - kink * 0.55) * 1.05]] : []), [q(K, am, 0, 0), W(up)], [q(K, a2, up * 0.55, 0), W(up * 0.45) * 0.96], [q(hd, a2, -0.012 * k, 0), W(0) * 1.02], [hd, W(0) * 1.16]];
  const an = (i) => { const p = C[Math.max(0, i - 1)][0], r = C[Math.min(C.length - 1, i + 1)][0]; return Math.atan2(r[1] - p[1], r[0] - p[0]); }, side = (v0, v1 = v0) => C.map(([p, h], i) => q(p, an(i), 0, h * lerp(v0, v1, i / (C.length - 1))));
  const cut = (L) => L.map((p, i) => (i === 0 || i === L.length - 1 ? [p[0], p[1], 1] : p)), sp = path([...(pt ? [[...tip, 1]] : []), ...cut(side(-1)), ...cut(side(1).reverse())]);
  const H = NAIL.head * k / 2, th = NAIL.thick * k, c = (u, v, m = 1) => [...q(hd, a2, u * th, v * H), m], edge = mixc(E.nailD, E.nailL, 0.62);
  // the head: a small hammered block, its edge toward us and a slanting top face with four facets
  const front = path([c(-0.12, -0.8), c(0.0, -1.0), c(0.95, -1.04), c(1.0, 0.96), c(0.05, 1.02), c(-0.12, 0.8)]), top = path([c(0.92, -1.04), c(1.5, -0.62), c(1.62, 0.1), c(1.46, 0.74), c(0.96, 0.98)]);
  const inkP = (d) => `<path d="${d}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 1.9)}" stroke-linejoin="round"/>`, rimP = (d) => `<path d="${d}" fill="none" stroke="${edge}" stroke-width="${f1(w * 1.9 + Math.max(2, w * 0.7))}" stroke-linejoin="round" opacity="0.8"/>`;   // a thin light edge: the iron stands off black hair
  let s = rimP(sp) + rimP(front) + rimP(top) + inkP(sp) + inkP(front) + inkP(top);
  const id = KU.uid("n"), lit = mixc(E.nail, E.nailL, 0.46), far = side(2.4).reverse(), md = side(0.06, 0.1);
  s += `<clipPath id="${id}"><path d="${sp}"/></clipPath><path d="${sp}" fill="${lit}"/><g clip-path="url(#${id})"><path d="${path([...(pt ? [[...tip, 1]] : []), ...md.map((p, i) => (i ? p : [...p, 1])), ...far.map((p, i) => (i ? p : [...p, 1]))])}" fill="${E.nailD}"/>` +
    taperLine(side(-0.12, -0.04), Math.max(1.2, hw * 0.2), { col: E.nailL, op: 0.75, a: 0.3, b: 0.15 }) + [0.24, 0.46, 0.7].map((v, i) => { const m = [lerp(hd[0], org[0], v), lerp(hd[1], org[1], v)], h = W(len * v); return taperLine([q(m, a, 0.004 * k, -h * 1.1), q(m, a, -0.004 * k, -h * 0.5), q(m, a, 0.004 * k * (i - 1), -h * 0.05)], Math.max(1, h * 0.22), { col: E.nail, op: 0.85 }); }).join("") + `</g>`;
  s += `<path d="${front}" fill="${mixc(E.nail, E.nailL, 0.3)}"/><path d="${path([c(-0.12, 0.15), c(0.95, 0.05), c(1.0, 0.96), c(0.05, 1.02), c(-0.12, 0.8)])}" fill="${E.nailD}"/><path d="${top}" fill="${mixc(E.nail, E.nailL, 0.72)}"/><path d="${path([c(1.18, 0.02), c(1.62, 0.1), c(1.46, 0.74), c(0.96, 0.98)])}" fill="${mixc(E.nail, E.nailL, 0.18)}"/>` + taperLine([c(0.94, -0.98), c(1.0, 0.0), c(0.97, 0.92)].map((p) => p.slice(0, 2)), Math.max(1, th * 0.13), { col: E.nailL, op: 0.9 });
  if (g > 0.02) { const gp = q(hd, a2, th * 1.15, -H * 0.25), r = 0.026 * k * (0.7 + 0.3 * g); s += `<path d="${path([[gp[0], gp[1] - r * 2.2, 1], [gp[0] + r * 0.36, gp[1] - r * 0.36], [gp[0] + r * 1.8, gp[1], 1], [gp[0] + r * 0.36, gp[1] + r * 0.36], [gp[0], gp[1] + r * 2.2, 1], [gp[0] - r * 0.36, gp[1] + r * 0.36], [gp[0] - r * 1.8, gp[1], 1], [gp[0] - r * 0.36, gp[1] - r * 0.36]])}" fill="${o.moon ? E.moonRim : E.glint}" opacity="${f1(g)}"/>`; }
  const ext = [tip, q(K, am, 0, -W(up)), q(K, am, 0, W(up)), c(0, -1), c(0, 1), c(1.5, -0.7), c(1.6, 0.7)], box = [0, 1].map((i) => [Math.min(...ext.map((p) => p[i])), Math.max(...ext.map((p) => p[i]))]);   // its true outline, for the fall
  return { svg: s, box, head: q(hd, a2, th * 0.6, 0), top: q(hd, a2, th * 1.55, 0), rim: (v) => q(hd, a2, th * 0.6, H * v), ang: a2 / D, tip, k };
}
export const FALL = { land: 0.5, b1: 0.5 + 14 / 30, b2: 0.5 + 23 / 30, tip: 0.5 + 25 / 30, gone: 1.3 + 0.2 };
export function nailFall(t, from, o = {}) {
  const k = o.k ?? 300, floor = o.floor ?? 1200, gap = o.gap ?? [from[0] + 150, from[0] + 230], gx = (gap[0] + gap[1]) / 2;
  const X = [from[0], lerp(from[0], gap[0], 0.25), lerp(from[0], gap[0], 0.75), gap[0] - 0.05 * k], T = [0, FALL.land, FALL.b1, FALL.b2, FALL.tip, FALL.gone], hop = (u, h) => 4 * h * u * (1 - u);
  const at = (x, y, rot, g = {}) => nail({ x, y, ang: rot, k, loose: true, bent: o.bent ?? 1, moon: o.moon, ...g }), lie = 540, down = 617;   // lie: flat on the slats, tip to the gap; down: tip straight down
  // y is set from the nail's own lowest point, so head and tip rest ON the slat at every turn
  let x, rot, up = 0, on = 0, clip = false, u;
  if (t < T[1]) { u = clamp(t / T[1]); x = lerp(X[0], X[1], u); rot = -90 + 200 * u; }
  else if (t < T[2]) { u = (t - T[1]) / (T[2] - T[1]); x = lerp(X[1], X[2], u); up = hop(u, 0.95 * k); rot = 110 + 330 * u; on = 1; }
  else if (t < T[3]) { u = (t - T[2]) / (T[3] - T[2]); x = lerp(X[2], X[3], u); up = hop(u, 0.36 * k); rot = 440 + 82 * u; on = 2; }
  else if (t < T[4]) { u = (t - T[3]) / (T[4] - T[3]); x = X[3]; rot = lerp(522, lie, u); on = 3; }
  else { u = clamp((t - T[4]) / (T[5] - T[4])); rot = lerp(lie, down, clamp(u / 0.45) ** 2); up = -1.7 * k * clamp((u - 0.4) / 0.6) ** 2; on = 3; clip = true; }
  const m = at(0, 0, rot), low = m.box[1][1];
  if (t >= T[4]) x = lerp(X[3], gx - (m.box[0][0] + m.box[0][1]) / 2, clamp(u / 0.42));   // it slides over the gap as it stands up
  const y = t < T[1] ? lerp(from[1], floor - low, u * u) : floor - low - up;
  const n = at(x, y, rot, { glint: clip ? 0 : 0.5 + 0.5 * Math.abs(Math.cos(rot * D * 1.5)) });
  let svg = n.svg; if (clip) { const id = KU.uid("f"); svg = `<clipPath id="${id}"><path d="M-4000,-4000H6000V${f1(floor)}H-4000Z M${f1(gap[0])},${f1(floor - 2)}H${f1(gap[1])}V${f1(o.depth ?? floor + 0.32 * k)}H${f1(gap[0])}Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; }
  return { svg: t > T[5] ? "" : svg, x, y, rot, on, gone: t > T[5] };
}
