// The Kuntilanak: THE NAIL (K2, 21 Dec 2026). Square, dark iron, one lamp glint. DESIGN section 5, head 0.24 hh wide so that a phone shows it.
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
export const NAIL = { head: 0.24, thick: 0.062, shaft: 0.5, w: 0.074 };
export function nail(o) {
  const k = o.k * (o.small ? 0.6 : 1) * (o.s ?? 1), a = (o.ang ?? -90) * D, out = clamp(o.out ?? 0.2), bent = clamp(o.bent ?? 0) * 25 * (o.bend ?? 1), g = o.glint ?? 1, w = Math.max(2.6, 0.02 * k), sh = NAIL.shaft * k, hw = NAIL.w * k / 2;
  const len = o.loose ? sh : sh * (0.1 + 0.9 * out);
  // the shaft: straight up to 45 % of its length from the head, there it kinks
  const org = o.loose ? [o.x - Math.cos(a) * sh / 2, o.y - Math.sin(a) * sh / 2] : [o.x, o.y], kink = Math.max(0, len - sh * 0.5), a2 = a + bent * D;
  const K = [org[0] + Math.cos(a) * kink, org[1] + Math.sin(a) * kink], hd = [K[0] + Math.cos(a2) * (len - kink), K[1] + Math.sin(a2) * (len - kink)];
  const q = (P, an, u, v) => [P[0] + Math.cos(an) * u - Math.sin(an) * v, P[1] + Math.sin(an) * u + Math.cos(an) * v];
  const pt = o.loose || o.point, in0 = pt ? 0 : -0.03 * k, tip = q(org, a, pt ? -0.1 * k : in0, 0);
  const sL = [...(pt ? [[...tip, 1], [...q(org, a, 0.05 * k, -hw * 0.8)]] : [[...q(org, a, in0, -hw * 0.84), 1]]), q(K, (a + a2) / 2, 0, -hw), [...q(hd, a2, 0, -hw), 1]], sR = [[...q(hd, a2, 0, hw), 1], q(K, (a + a2) / 2, 0, hw), ...(pt ? [q(org, a, 0.05 * k, hw * 0.8)] : [[...q(org, a, in0, hw * 0.84), 1]])];
  const H = NAIL.head * k / 2, th = NAIL.thick * k, c = (u, v) => [...q(hd, a2, u, v), 1];
  const sp = path([...sL, ...sR]), edge = mixc(E.nailD, E.nailL, 0.42);
  // the head seen a little from above: a front edge and its square top face
  const front = path([c(0, -H), c(th * 0.62, -H * 1.02), c(th * 0.62, H * 1.02), c(0, H)]), top = path([c(th * 0.58, -H * 1.02), c(th * 1.25, -H * 0.72), c(th * 1.25, H * 0.8), c(th * 0.58, H * 1.02)]);
  const halo = (d) => `<path d="${d}" fill="none" stroke="${edge}" stroke-width="${f1(w * 3.1)}" stroke-linejoin="round"/>`;   // a light edge so the iron stands off black hair
  let s = halo(sp) + halo(front) + halo(top) + [sp, front, top].map((d) => `<path d="${d}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 1.7)}" stroke-linejoin="round"/>`).join("");
  // a square shaft: a lit face, a dark face, the edge between them, two hammer nicks
  const e0 = q(org, a, Math.max(in0, 0), hw * 0.12), e1 = q(K, a2, 0, hw * 0.12), e2 = q(hd, a2, 0, hw * 0.12), id = KU.uid("n");
  s += `<clipPath id="${id}"><path d="${sp}"/></clipPath><path d="${sp}" fill="${E.nail}"/><g clip-path="url(#${id})"><path d="${path([[...q(org, a, -0.12 * k, hw * 0.12), 1], e1, [...e2, 1], [...q(hd, a2, 0, hw * 2), 1], q(K, a2, 0, hw * 2), [...q(org, a, -0.12 * k, hw * 2), 1]])}" fill="${E.nailD}"/>` +
    taperLine([e0, e1, e2], Math.max(1, hw * 0.16), { col: E.nailL, op: 0.7, a: 0.1, b: 0.1 }) + [0.3, 0.62].map((v, i) => { const m = [lerp(org[0], hd[0], v), lerp(org[1], hd[1], v)]; return taperLine([q(m, a2, 0, -hw), q(m, a2, 0.012 * k, -hw * 0.3), q(m, a2, 0.03 * k, -hw * (0.9 - i * 0.2))], hw * 0.22, { col: E.nailD, op: 0.8 }); }).join("") + `</g>`;
  s += `<path d="${front}" fill="${E.nailD}"/><path d="${top}" fill="${E.nail}"/>` + taperLine([c(th * 0.6, -H * 0.94), c(th * 0.6, H * 0.94)].map((p) => p.slice(0, 2)), th * 0.16, { col: E.nailL, op: 0.8 });
  s += `<path d="${path([c(th * 0.8, H * 0.1), c(th * 1.12, 0), c(th * 1.12, H * 0.45), c(th * 0.8, H * 0.66)])}" fill="${mixc(E.nail, E.nailL, 0.35)}"/>`;   // a hammer mark
  if (g > 0.02) { const gp = q(hd, a2, th * 0.92, H * 0.3), r = 0.026 * k * (0.7 + 0.3 * g); s += `<path d="${path([[gp[0], gp[1] - r * 2.4, 1], [gp[0] + r * 0.5, gp[1] - r * 0.5], [gp[0] + r * 2, gp[1], 1], [gp[0] + r * 0.5, gp[1] + r * 0.5], [gp[0], gp[1] + r * 2.4, 1], [gp[0] - r * 0.5, gp[1] + r * 0.5], [gp[0] - r * 2, gp[1], 1], [gp[0] - r * 0.5, gp[1] - r * 0.5]])}" fill="${o.moon ? E.moonRim : E.glint}" opacity="${f1(g)}"/>`; }
  const ext = [tip, q(K, (a + a2) / 2, 0, -hw), q(K, (a + a2) / 2, 0, hw), c(0, -H), c(0, H), c(th * 1.25, -H), c(th * 1.25, H)], box = [0, 1].map((i) => [Math.min(...ext.map((p) => p[i])), Math.max(...ext.map((p) => p[i]))]);   // its true outline, for the fall
  return { svg: s, box, head: q(hd, a2, th * 0.5, 0), top: q(hd, a2, th * 1.25, 0), rim: (v) => q(hd, a2, th * 0.6, H * v), ang: a2 / D, tip, k };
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
