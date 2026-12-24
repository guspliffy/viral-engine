// Wake the dead: THE LIDS, the thirteenth lid, the hammer, the lid wall + the drawing kit of the land dead (L1, 24 Dec 2026).
// ============================== USAGE ==============================
//   import { lid, lidOnGrave, lid13, hammer, lidWall, shadowLid } from "./folklore/cast/dr2-dead.mjs";   (dr2-dead.mjs re-exports all of this)   DR.resetIds() + DR.mood(...) first in every frame
//   All return { back, front, at, all }: all = back + front (put it down as one piece); at = screen points [x, y].
// PLACE, the same for lid and lid13, one of two ways:
//   A  { x, y, m, yaw, roll, tilt, elev }   x, y = middle of the FOOT edge on the ground, m = px per metre; yaw + = its face turns screen right; tilt 0 upright, 90 flat with the cross up, foot stays (yaw 0: it falls away from us; yaw 90: to the left);
//      roll + = leans clockwise on its foot; elev = how far the camera looks down on it, degrees (default 9; matters from tilt 40 on)
//   B  { cam, wx, wz, wy, heading, tilt, roll }   real perspective in DP's world: foot at wx, wz (wy up), heading = where the cross looks (0 sea, 90 = +x away from the crosses, 180 land)
//   lidOnGrave(cam, i, { slide: 1 -> 0, i13 })   lid i lying on grave i (1..12), slide = still pushed off towards the foot end by that many metres (27). at.mid = where Liv's spoon of porridge goes
// lid({ ..place, i: 1..12 (own planks, wear, roots), snow: 0..1, wet: 0..1, inside: false | true (the side with two battens; chosen by itself when it is turned away) })
//      at: { foot, top, topL, topR, edgeL, edgeR (hand height), mid (centre of the cross), corners }
// lid13({ ..place, shav: 0..1 (curls of shaving at its foot and on its edge, default 1), snow }) fresh yellow pine, h = DP.WHO.lid13.h exactly. at: { foot, top (y of its top edge), topL, topR, gripL, gripR (both hands), low }
// hammer({ x, y, m, ang, snow, size }) x, y = where the head meets the haft; ang 0 = haft hangs down, 90 = haft to the left, -90 = to the right; snow: 0..1 = it lies in the snow (own dent). at: { head, grip (a fist closes here), end }
// lidWall(cam, t, { u: 0..1 (they slam down one after another, the middle one first; 1 = all stand), gap: 0..1 (lids 6 and 7 part), hit: 0..1 (the sea hits: they give and stand again), splash: 0..1 (a run 0 -> 1 = the burst), z: 19.25, x: 0.6, pitch: 0.6 })
//      at: { gap (middle of the opening at hand height), gapW (px), lids: [{ i, x, top, foot, m }] }    put things that come through the gap BETWEEN back and front (back = lids 1-6, 8-12; front = lid 7 and the splash)
// shadowLid({ x, y, m, ang, w, col, op }) the flat shadow of a lid on the church wall, x, y = foot; ang = clockwise. svg in .all
// Cost: lid 8-13 KB, lid13 13 KB, hammer 3 KB, a wall in DP.CAM.WALL about 80 KB.
// ===================================================================
import * as DR from "../../legend-dr2-look.mjs";
import * as DP from "../../legend-dr2-plan.mjs";
const { M, E, hash, clamp, lerp, mix } = DR;
export const D2R = Math.PI / 180, TAU = Math.PI * 2;
// ---------- kit: numbers, curves, marks ----------
let DEC = 10;
export const setDec = (d) => { DEC = d; };
export const r1 = (v) => Math.round(v * DEC) / DEC;
const f1 = (v) => { const q = r1(v); return q === 0 ? "0" : String(q).replace(/^(-?)0\./, "$1."); };
const join = (a) => { let s = ""; for (const v of a) { const t = f1(v); s += s && t[0] !== "-" ? " " + t : t; } return s; };
export const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const mid = (a, b, u = 0.5) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
export const inkW = (k) => clamp(0.024 * k + 0.6, 1.5, 9.5);   // k = px per head height
export const kb = (s) => Math.round(s.length / 102.4) / 10;
// smooth curve through points; a point [x, y, 1] is a hard corner
export function curve(pts, closed = true) {
  const N = pts.length, at = (i) => pts[closed ? (i + N) % N : clamp(i, 0, N - 1)];
  const tan = (i) => { const p = at(i); if (p[2] === 1) return [0, 0]; const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
  let cx = r1(pts[0][0]), cy = r1(pts[0][1]), d = `M${join([cx, cy])}`, L = "";
  for (let i = 0; i < (closed ? N : N - 1); i++) {
    const p = at(i), q = at(i + 1), l = dist(p, q) * 0.42, cap = (v) => { const h = Math.hypot(v[0], v[1]) || 1, s = Math.min(1, l / h); return [v[0] * s, v[1] * s]; }, a = cap(tan(i)), b = cap(tan((i + 1) % N)), ex = r1(q[0] - cx), ey = r1(q[1] - cy);
    if (p[2] === 1 && q[2] === 1) { d += (L === "l" ? (f1(ex)[0] === "-" ? "" : " ") : "l") + join([ex, ey]); L = "l"; }
    else { const s = join([p[0] + a[0] - cx, p[1] + a[1] - cy, q[0] - b[0] - cx, q[1] - b[1] - cy, ex, ey]); d += (L === "c" ? (s[0] === "-" ? "" : " ") : "c") + s; L = "c"; }
    cx = r1(cx + ex); cy = r1(cy + ey);
  }
  return d + (closed ? "z" : "");
}
export const poly = (pts) => { let cx = 0, cy = 0, d = ""; pts.forEach((p, i) => { const x = r1(p[0]), y = r1(p[1]); d += (i ? "l" : "M") + join(i ? [x - cx, y - cy] : [x, y]); cx = x; cy = y; }); return d + "z"; };
// a brush line: thin at both ends, w at the belly
export function lens(a, c, b, w) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w; return `M${join([a[0], a[1]])}q${join([c[0] - a[0] + nx, c[1] - a[1] + ny, dx, dy])}q${join([c[0] - b[0] - nx, c[1] - b[1] - ny, -dx, -dy])}z`; }
export const spot = (P, u) => { const v = clamp(u) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(v)), f = v - i, g = (j) => P[clamp(j, 0, P.length - 1)], a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); return [0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * f + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * f * f + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * f * f * f)); };
// a band along a centre line. wd(u) = full width px. o.tip: pointed end; o.root: "round" | "cut" | "open"; returns closed point list + side(u, s) helper
export function band(P, wd, n = 7, o = {}) {
  const f = typeof wd === "function" ? wd : (u) => lerp(wd[0], wd[1], u), nrm = (u) => { const a = spot(P, u - 0.03), b = spot(P, u + 0.03), l = dist(a, b) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
  const side = (u, s) => { const p = spot(P, u), q = nrm(u), w = f(u) / 2 * s; return [p[0] + q[0] * w, p[1] + q[1] * w]; }, A = [], B = [], e = o.tip ? n - 1 : n;
  for (let i = 0; i <= e; i++) { const u = i / n; A.push(side(u, 1)); B.push(side(u, -1)); }
  if (o.cut) { A[0][2] = 1; B[0][2] = 1; } if (o.cut2) { A[e][2] = 1; B[e][2] = 1; }
  const pts = [...A, ...(o.tip ? [[...spot(P, 1), 1]] : []), ...B.reverse()]; return { pts, d: curve(pts), side, A, B, at: (u) => spot(P, u) };
}
export const blob = (c, rx, ry, a = 0, s = 1, n = 7, j = 0.24) => curve(Array.from({ length: n }, (_, i) => { const q = i / n * TAU, g = 1 + jit(s + i * 3.1, j), x = Math.cos(q) * rx * g, y = Math.sin(q) * ry * g, C = Math.cos(a), S = Math.sin(a); return [c[0] + x * C - y * S, c[1] + x * S + y * C]; }));
export const chip = (c, r, s = 1, n = 5) => poly(Array.from({ length: n }, (_, i) => { const q = (i + jit(s + i, 0.3)) / n * TAU, g = r * (0.7 + 0.5 * hash(s * 3 + i)); return [c[0] + Math.cos(q) * g, c[1] + Math.sin(q) * g * 0.8]; }));
const op = (a) => (a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : "");
export const fill = (d, c, a = 1) => (d ? `<path d="${d}" fill="${c}"${op(a)}/>` : "");
export const line = (d, w, c = E.ink, a = 1) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${op(a)}/>` : "");
export const inked = (d, w, c, ink = E.ink) => `<path d="${d}" fill="${c}" stroke="${ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"/>`;   // ink OUTSIDE the shape
export const clipG = (d, s, p = "c") => { if (!s) return ""; const id = DR.uid(p); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
// file weight only: a clip path uses the shape it clips, the fixed line attributes stand once on a group
const FIX = ' stroke-linejoin="round" stroke-linecap="round" paint-order="stroke"';
export function slim(svg) {
  if (!svg) return ""; const ids = new Map(); for (const m of svg.matchAll(/<clipPath id="([^"]*)"><path d="([^"]*)"\/><\/clipPath>/g)) if (!ids.has(m[2])) ids.set(m[2], m[1] + "p");
  const got = new Set(); let s = svg.replace(/(<clipPath id="[^"]*">)?<path d="([^"]*)"/g, (m, c, d) => { if (c || got.has(d) || !ids.has(d)) return m; got.add(d); return `<path id="${ids.get(d)}" d="${d}"`; });
  s = s.replace(/<path d="([^"]*)"\/><\/clipPath>/g, (m, d) => (got.has(d) ? `<use href="#${ids.get(d)}"/></clipPath>` : m));
  return `<g stroke-linejoin="round" stroke-linecap="round" paint-order="stroke">${s.split(FIX).join("").split(' stroke-linecap="round" stroke-linejoin="round"').join("")}</g>`;
}
// same colour = one path
export const pens = () => { const L = new Map(); const o = { f: (d, c, a = 1) => { const k = c + "|" + a; L.set(k, (L.get(k) ?? "") + d); return o; }, l: (a, c, b, w, col = E.ink, al = 1) => o.f(lens(a, c, b, w), col, al), svg: () => [...L].map(([k, d]) => { const [c, a] = k.split("|"); return fill(d, c, +a); }).join("") }; return o; };
// ---------- 3D: one turn matrix for heads, bodies and lids. Local axes: x = screen right when it faces us, y = DOWN, z = towards us (its front). pitch: bows (+) / falls on its back (-90), about the local x axis; then yaw; then the camera looks down by elev; then roll in the picture
export function basis({ yaw = 0, pitch = 0, roll = 0, elev = 0 } = {}) {
  const [cy, sy, cp, sp, cr, sr, ce, se] = [yaw, pitch, roll, elev].flatMap((a) => [Math.cos(a * D2R), Math.sin(a * D2R)]);
  return (x, y, z) => { const y1 = y * cp + z * sp, z1 = z * cp - y * sp, x2 = x * cy + z1 * sy, z2 = z1 * cy - x * sy, y3 = y1 * ce + z2 * se, z3 = z2 * ce - y1 * se; return [x2 * cr - y3 * sr, x2 * sr + y3 * cr, z3]; };
}
// ---------- the lids ----------
const HEX = [[-0.29, 0], [-0.5, 0.74], [-0.32, 1], [0.32, 1], [0.5, 0.74], [0.29, 0]];
export const hexHalf = (v) => (v < 0.74 ? lerp(0.29, 0.5, v / 0.74) : lerp(0.5, 0.32, (v - 0.74) / 0.26));   // half width at height v (0..1), in lid widths
function placer(o, h) {
  const rl = (o.roll ?? 0) * D2R, cr = Math.cos(rl), sr = Math.sin(rl);
  if (o.cam) {
    const H = (o.heading ?? 180) * D2R, F = [Math.sin(H), Math.cos(H)], L = [-Math.cos(H), Math.sin(H)], ph = (90 - (o.tilt ?? 0)) * D2R, c = Math.cos(ph), s = Math.sin(ph);
    const P = (X, Y, Z = 0) => { const x = X * cr + Y * sr, y = -X * sr + Y * cr, f = -c * y + s * Z, q = DP.at(o.cam, o.wx + L[0] * x + F[0] * f, (o.wy ?? 0) + s * y + c * Z, o.wz + L[1] * x + F[1] * f); return [q.x, q.y]; };
    return { P, m: DP.at(o.cam, o.wx, 0, o.wz).m, Z: DP.at(o.cam, o.wx, 0, o.wz).Z };
  }
  const B = basis({ yaw: o.yaw, pitch: -(o.tilt ?? 0), roll: 0, elev: o.elev ?? 9 }), m = o.m ?? 300; return { P: (X, Y, Z = 0) => { const x = X * cr + Y * sr, y = -X * sr + Y * cr, p = B(x, -y, Z); return [o.x + p[0] * m, o.y + p[1] * m]; }, m, Z: 9 };
}
const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2;
const seg = (T, n = 3) => { const o = []; T.forEach((a, i) => { const b = T[(i + 1) % T.length]; for (let j = 0; j < n; j++) o.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n), j ? 0 : 1, i]); }); return o; };
function board(o, S) {   // S = { h, w, th, col: { f, d, dd, l }, i, fresh }
  const { P, m, Z } = placer(o, S.h), h = S.h, w = S.w, s = S.i * 17.3 + 2, C = S.col, W = inkW(0.27 * m) * (S.fresh ? 0.95 : 1), Q = (u, v, z = 0) => P(u * w, v * h, z);
  if (Z < 0.3) return { back: "", front: "", all: "", at: {} };
  // outline with chips (in lid units)
  const E0 = seg(HEX, S.fresh ? 1 : 5).map(([u, v, c, e], j) => { if (c || S.fresh) return [u, v, 1]; const q = hash(s + j * 2.7), dn = q > 0.72 ? 0.03 : 0.007 * q; return [u * (1 - (Math.abs(u) > 0.2 ? dn : 0)), clamp(v + (v > 0.98 ? -dn * 0.45 : v < 0.02 ? dn * 0.4 : 0)), 1]; });
  const face = E0.map(([u, v]) => Q(u, v)), bk = E0.map(([u, v]) => Q(u, v, -S.th)), away = area(face) < 0, top = away ? bk : face, low = away ? face : bk;
  let out = "", body = "";
  // thickness: the far face + the strips between
  const strips = E0.map((_, j) => { const k = (j + 1) % E0.length, q = [top[j], top[k], low[k], low[j]]; return q; }), big = poly(low);
  let wall = big; for (const q of strips) wall += poly(area(q) > 0 ? q : q.slice().reverse());
  out += `<path d="${wall}${poly(top)}" fill="${C.dd}" stroke="${E.ink}" stroke-width="${f1(W * 2)}" stroke-linejoin="round" paint-order="stroke"/>`;
  { let ed = ""; for (let j = 0; j < strips.length; j++) { const [a, b, c, d] = strips[j], am = mid(a, b), dm = mid(c, d); if (dist(am, dm) > W * 1.2 && dm[1] < am[1] - 1) ed += poly([a, b, c, d]); } if (ed) out += fill(ed, C.d); }
  const fd = poly(top); out += fill(fd, C.f);
  const zf = away ? -S.th : 0, G = (u, v) => Q(u, v, zf), pen = pens(), edge = pens(), dk = mix(C.d, C.dd, 0.4), tiny = m < 118, big1 = m > 420;
  // three boards, own tones
  const J = [-0.5, -0.175 + jit(s, 0.02), 0.165 + jit(s + 1, 0.02), 0.5], tone = [mix(C.f, C.l, 0.2), mix(C.f, C.d, 0.14), mix(C.f, C.d, 0.42)];
  for (let b = 0; b < 3; b++) pen.f(poly([G(J[b], -0.02), G(J[b], 1.02), G(J[b + 1], 1.02), G(J[b + 1], -0.02)]), tone[(b + (S.fresh ? 0 : S.i % 2 ? 0 : 0)) % 3]);
  // hard-edged shade: right edge and the foot
  pen.f(poly([G(0.29, -0.01), G(0.5, 0.74), G(0.32, 1.01), G(0.26, 0.97), G(0.41, 0.73), G(0.35, 0.5), G(0.36, 0.3), G(0.22, -0.01)]), C.d, 0.75);
  if (!S.fresh) pen.f(poly([G(-0.3, -0.01), G(-0.32, 0.09 + 0.05 * hash(s + 5)), G(-0.14, 0.05), G(-0.02, 0.12 + 0.05 * hash(s + 6)), G(0.12, 0.06), G(0.36, 0.17), G(0.3, -0.01)]), C.dd, 0.55);
  // grain that flows round a knot
  const kn = Array.from({ length: S.fresh ? 4 : 2 }, (_, q) => [S.fresh ? [-0.3, 0.05, 0.27, -0.06][q] : lerp(-0.36, 0.36, hash(s + q * 9 + 1)), S.fresh ? [0.62, 0.17, 0.87, 0.93][q] : lerp(0.12, 0.9, hash(s + q * 5 + 2)), (S.fresh ? 0.042 : 0.034) * (0.8 + 0.5 * hash(s + q))]);
  const flow = (u, v) => { for (const [a, b, r] of kn) { const dv = (v - b) * h / w, g = Math.exp(-dv * dv / (r * r * 9)), du = u - a; if (Math.abs(du) < r * 5) u += Math.sign(du || 1) * g * r * 1.25 * Math.exp(-Math.abs(du) / (r * 2.6)); } return u; };
  const nl = tiny ? 6 : S.fresh ? 17 : m < 170 ? 11 : 20;
  for (let j = 0; j < nl; j++) { const u0 = lerp(-0.47, 0.47, (j + 0.2 + 0.6 * hash(s + j)) / nl), n = tiny ? 1 : 1 + Math.round(hash(s + j * 3)); for (let q = 0; q < n; q++) {
    const v0 = clamp(q * 0.5 + 0.45 * hash(s + j * 5 + q), 0.01, 0.86), l = 0.16 + 0.34 * hash(s + j * 7 + q), v1 = Math.min(0.99, v0 + l), wob = jit(s + j * 2 + q, 0.02), a = G(flow(u0, v0), v0), b = G(flow(u0 + wob * 0.4, v1), v1), c = G(flow(u0 + wob, (v0 + v1) / 2) * 1, (v0 + v1) / 2), c2 = [2 * c[0] - (a[0] + b[0]) / 2, 2 * c[1] - (a[1] + b[1]) / 2], lt = j % 4 === 1;
    if (Math.abs(u0) > hexHalf(v0) - 0.01 && Math.abs(u0) > hexHalf(v1) - 0.01) continue; pen.l(a, c2, b, Math.max(0.7, (lt ? 0.007 : 0.0075) * m), lt ? C.l : dk, lt ? 0.75 : 0.8); } }
  if (!tiny) for (const [a, b, r] of kn) { const e = (q) => curve(Array.from({ length: 7 }, (_, i) => { const g = i / 7 * TAU; return G(a + Math.cos(g) * r * q, b + Math.sin(g) * r * q * 1.5 * w / h); })); pen.f(e(1.5), C.d).f(e(1.05), S.fresh ? mix(C.d, C.dd, 0.55) : C.dd).f(e(0.5), S.fresh ? C.d : E.ink, S.fresh ? 1 : 0.7); }
  if (S.fresh && !tiny) for (let j = 0; j < 10; j++) { const u = lerp(-0.42, 0.42, hash(s + j * 1.9)), v = 0.05 + 0.88 * (j + hash(s + j)) / 10, r = 0.05 + 0.04 * hash(j + s); pen.l(G(u - r, v), G(u, v - 0.02), G(u + r, v + 0.002), 0.012 * m, C.l, 0.95); pen.l(G(u - r, v + 0.006), G(u, v - 0.013), G(u + r, v + 0.008), 0.005 * m, C.d, 0.7); }   // the plane's own marks: shallow bites
  const inside = o.inside ?? away;
  if (!inside) {   // the carved cross
    const cr = [[-0.055, 0.34], [0.055, 0.34], [0.055, 0.63], [0.23, 0.63], [0.23, 0.685], [0.055, 0.685], [0.055, 0.86], [-0.055, 0.86], [-0.055, 0.685], [-0.23, 0.685], [-0.23, 0.63], [-0.055, 0.63]], sh = (du, dv) => poly(cr.map(([u, v]) => G(u + du, v + dv)));
    edge.f(sh(0.022, -0.0075), S.fresh ? C.l : C.l, S.fresh ? 1 : 0.85).f(sh(-0.012, 0.004), S.fresh ? C.dd : E.ink).f(sh(0, 0), S.fresh ? C.d : mix(C.dd, C.d, 0.35));
    if (!tiny) { edge.f(poly([[-0.055, 0.86], [-0.02, 0.86], [-0.02, 0.36], [-0.055, 0.34]].map(([u, v]) => G(u, v))) + poly([[-0.23, 0.685], [-0.055, 0.685], [-0.055, 0.668], [-0.22, 0.668]].map(([u, v]) => G(u, v))) + poly([[0.055, 0.685], [0.23, 0.685], [0.22, 0.668], [0.055, 0.668]].map(([u, v]) => G(u, v))), S.fresh ? C.dd : E.ink, S.fresh ? 0.75 : 0.6); }
  } else for (const v of [0.2, 0.78]) { const hw = hexHalf(v) - 0.03; edge.f(poly([G(-hw, v - 0.034), G(hw, v - 0.038), G(hw, v + 0.026), G(-hw, v + 0.03)]), E.ink).f(poly([G(-hw + 0.01, v - 0.026), G(hw - 0.01, v - 0.03), G(hw - 0.01, v + 0.02), G(-hw + 0.01, v + 0.024)]), mix(C.f, C.l, 0.3)).f(poly([G(-hw + 0.01, v - 0.026), G(hw - 0.01, v - 0.03), G(hw - 0.01, v - 0.012), G(-hw + 0.01, v - 0.006)]), C.d); }
  // seams between the boards, chamfer
  for (const u of [J[1], J[2]]) { const a = G(u, -0.01), b = G(u + jit(s + u * 9, 0.006), 1.01), c = G(u + 0.012, 0.5); pen.l(a, c, b, Math.max(1.4, W * (S.fresh ? 0.75 : 1.15)), S.fresh ? C.dd : E.ink); if (!tiny) pen.l(G(u + 0.02, 0.02), G(u + 0.03, 0.5), G(u + 0.02, 0.97), 0.006 * m, C.l, 0.8); }
  if (!tiny) { const ins = HEX.map(([u, v]) => G(u * 0.9, 0.5 + (v - 0.5) * 0.968)); pen.f("", C.d); edge.l(ins[1], mid(ins[1], ins[2]), ins[2], 0.008 * m, C.l, 0.9).l(ins[2], mid(ins[2], ins[3]), ins[3], 0.009 * m, C.l, 0.9).l(ins[0], mid(ins[0], ins[1]), ins[1], 0.008 * m, C.l, 0.8).l(ins[4], mid(ins[4], ins[5]), ins[5], 0.007 * m, C.dd, 0.8); }
  if (!S.fresh && m >= 120) {   // years in the ground: cracks from the ends, nails with rust, worm holes, lichen, earth
    for (let j = 0; j < 3; j++) { const u = lerp(-0.28, 0.28, hash(s + j * 11)), up = j !== 1, v = up ? 1 : 0, l = (0.12 + 0.2 * hash(s + j * 13)) * (up ? -1 : 1), a = G(u, v), b = G(u + 0.02, v + l), c = G(u - 0.02, v + l * 0.5); edge.l(a, c, b, 0.016 * m, E.ink).l(G(u + 0.014, v), G(u - 0.004, v + l * 0.5), G(u + 0.03, v + l * 0.9), 0.006 * m, C.l, 0.7); }
    for (const [a, b] of [[-0.4, 0.74], [0.4, 0.74], [-0.25, 0.955], [0.25, 0.955], [-0.24, 0.05], [0.24, 0.05], [-0.34, 0.42], [0.34, 0.42]]) if (hash(s + a * 7 + b * 5) > 0.22) { const c = G(a, b); edge.l(G(a, b), G(a + 0.006, b - 0.03), G(a, b - 0.05 - 0.05 * hash(s + a)), 0.018 * m, M.rootD, 0.85).f(blob(c, 0.014 * m, 0.014 * m, 0, s + a, 5, 0.1), E.ink).f(blob([c[0] - 0.003 * m, c[1] - 0.004 * m], 0.006 * m, 0.006 * m, 0, s, 4, 0), C.l); }
    for (let j = 0; j < 5; j++) { const c = G(lerp(-0.4, 0.4, hash(s + j * 3 + 40)), lerp(0.1, 0.95, hash(s + j * 5 + 41))); edge.f(blob(c, 0.0075 * m, 0.0075 * m, 0, j, 4, 0.1), E.ink, 0.8); }
    for (let j = 0; j < 4; j++) { const u = lerp(-0.4, 0.4, hash(s + j * 3 + 60)), v = lerp(0.06, 0.92, hash(s + j * 5 + 61)), r = 0.02 + 0.03 * hash(s + j + 62); for (let q = 0; q < 3; q++) pen.f(blob(G(u + jit(s + j + q * 7, 0.07), v + jit(s + j + q * 3, 0.025)), r * m * (1 - q * 0.25), r * m * 0.8 * (1 - q * 0.25), 0, s + j + q, 5), q % 2 ? M.shroudD : mix(C.l, M.shroud, 0.5), 0.7); }
    // roots that held on to it
    const rn = 1 + (S.i % 2) + (big1 ? 1 : 0); for (let j = 0; j < rn; j++) { const sd = j % 2 ? 1 : -1, v0 = 0.05 + 0.32 * hash(s + j * 21), p = [0, 1, 2, 3, 4, 5].map((q) => { const v = v0 + q * (0.055 + 0.03 * hash(s + j)), e = sd * (hexHalf(v) + 0.02 - 0.075 * q + 0.035 * Math.sin(q * 1.9 + s + j)); return G(e, v); }), r = band(p, [0.042 * m, 0.008 * m], 7, { tip: 1 }), f2 = band([p[2], mid(p[3], G(0, v0 + 0.1), 0.25), G(sd * 0.12, v0 + 0.03 + 0.05 * hash(s + j + 3))], [0.02 * m, 0.004 * m], 4, { tip: 1 });
      body += inked(f2.d + r.d, Math.max(1.2, W * 0.6), M.rootD) + fill(lens(r.side(0.05, -0.4), r.side(0.35, -0.5), r.side(0.75, -0.3), 0.012 * m), M.rootL); }
  }
  if (o.wet) for (let j = 0; j < 9; j++) { const u = lerp(-0.42, 0.42, hash(s + j * 4 + 80)), v = hash(s + j * 6 + 81); pen.l(G(u, v), G(u + 0.01, v - 0.06), G(u, v - 0.14), 0.012 * m, M.waterL, 0.7 * o.wet); }
  out += clipG(fd, pen.svg() + edge.svg()) + body;
  // snow: on the top edges, or lying on the flat board
  const sn = o.snow ?? 0; if (sn > 0.02) { const flat = clamp((o.tilt ?? 0) / 90), cap = (a, b, amt) => { const n = 5, A = [], B2 = []; for (let j = 0; j <= n; j++) { const p = mid(a, b, j / n); A.push([p[0], p[1] + 0.02 * m * hash(s + j), j === 0 || j === n ? 1 : 0]); if (j && j < n) B2.push([p[0] + jit(s + j, 0.01 * m), p[1] - amt * (0.5 + 0.7 * hash(s + j * 3)) * m]); } return curve([...A, ...B2.reverse()]); };
    let q = ""; const T = HEX.map(([u, v]) => G(u, v)); if (flat < 0.75) { q += cap(T[2], T[3], 0.06 * sn) + (away ? "" : cap(T[1], T[2], 0.022 * sn)) + cap(T[3], T[4], 0.022 * sn); }
    else for (let j = 0; j < 5; j++) { const u = [-0.36, 0.34, -0.2, 0.26, 0.02][j], v = [0.7, 0.82, 0.12, 0.3, 0.97][j], r = 0.1 + 0.07 * hash(s + j); q += curve([[-1, 0], [-0.4, 0.8], [0.5, 0.7], [1, -0.1], [0.4, -0.8], [-0.6, -0.6]].map(([a, b]) => G(clamp(u + a * r, -hexHalf(v), hexHalf(v)), clamp(v + b * r * 0.34, 0.005, 0.995)))); }
    out += `<g transform="translate(0 ${f1(0.012 * m)})">${fill(q, M.snowS)}</g>` + fill(q, M.snow); }
  const ey = 1.45 / h, vv = Math.min(0.72, ey); return { P, G: Q, svg: slim(out), m, W, at: { foot: Q(0, 0), top: Q(0, 1), topL: Q(-0.32, 1), topR: Q(0.32, 1), edgeL: Q(-hexHalf(vv), vv), edgeR: Q(hexHalf(vv), vv), mid: Q(0, 0.655), corners: HEX.map(([u, v]) => Q(u, v)) } };
}
const DARK = () => ({ f: M.lid, d: M.lidD, dd: M.lidDD, l: M.lidL });
export function lid(o = {}) {
  const i = o.i ?? 1, q = i * 5.7, w = DP.WHO.lid, g = hash(q) * 0.55, c = DARK(), tint = [M.lidD, M.rootD, M.lidL, M.clothB][i % 4];
  const r = board(o, { h: (o.h ?? w.h), w: (o.w ?? w.w), th: 0.055, i, col: { f: mix(c.f, tint, 0.16 * g * 2), d: c.d, dd: c.dd, l: c.l } });
  return { back: "", front: r.svg ?? "", all: r.svg ?? "", at: r.at, P: r.G };
}
export function lidOnGrave(cam, i, o = {}) { return lid({ snow: 0.4, ...o, cam, i, wx: DP.YARD.graveX[1] + (o.slide ?? 0) + 0.12, wz: DP.YARD.graveZ(i), wy: 0.16 + 0.12 * clamp(o.slide ?? 0), heading: 90, tilt: 90 }); }
// a curl of planed wood: a ribbon rolled up
function curl(c, r, a, s, w, flip = 1) {
  const n = 9, T = [], ink = pens(); for (let i = 0; i <= n; i++) { const u = i / n, g = a + flip * u * 8.2, q = r * (1.05 - 0.72 * u); T.push([c[0] + Math.cos(g) * q * 1.15, c[1] + Math.sin(g) * q * 0.86 + r * 0.25 * u]); }
  const b = band(T, (u) => r * lerp(0.62, 0.34, u), 13, { cut: 1, cut2: 1 }); return inked(b.d, w, M.shav) + clipG(b.d, fill(band(T, (u) => r * lerp(0.62, 0.34, u) * (0.45 + 0.4 * Math.sin(u * 8.2 * flip + a)), 11).d, M.pineD, 0.8), "k") + ink.l(b.side(0.05, -0.5), b.side(0.2, -0.6), b.side(0.36, -0.5), r * 0.1, M.pineL).svg();
}
export function lid13(o = {}) {
  const w = DP.WHO.lid13, r = board(o, { h: w.h, w: w.w, th: 0.045, i: 13, fresh: 1, col: { f: M.pine, d: M.pineD, dd: M.pineDD, l: M.pineL } }); if (!r.svg) return r;
  const q = o.shav ?? 1, m = r.m, W = Math.max(1.4, r.W * 0.6); let s = "";
  if (q > 0) { const put = [[-0.36, -0.012, 0.055, 1], [0.3, -0.02, 0.045, -1], [0.06, -0.035, 0.036, 1], [-0.62, -0.04, 0.034, -1], [0.55, -0.05, 0.03, 1]]; put.forEach(([u, v, rr, f], j) => { const p = r.G(u, v, 0.08); s += `<ellipse cx="${f1(p[0] + rr * m * 0.2)}" cy="${f1(p[1] + rr * m * 0.75)}" rx="${f1(rr * m * 1.5)}" ry="${f1(rr * m * 0.35)}" fill="${M.snowD}" opacity=".55"/>` + curl(p, rr * m * q, j * 1.7, j, W, f); }); const e = r.G(0.43, 0.86, 0); s += curl([e[0] + 0.01 * m, e[1]], 0.032 * m * q, 2.6, 7, W, -1); }
  const V = 0.62; return { back: "", front: r.svg + s, all: r.svg + s, at: { ...r.at, gripL: r.G(-hexHalf(V), V), gripR: r.G(hexHalf(V), V), low: r.G(0, 0.3) }, P: r.G };
}
// ---------- the hammer: an old joiner's hammer, square face, wedge at the back ----------
export function hammer(o = {}) {
  const m = (o.m ?? 300) * (o.size ?? 1), a = (o.ang ?? 0) * D2R, c = Math.cos(a), s = Math.sin(a), X = o.x ?? 0, Y = o.y ?? 0, P = (x, y) => [X + (x * c - y * s) * m, Y + (x * s + y * c) * m], C = (L) => L.map(([x, y, z]) => [...P(x, y), z ?? 0]), W = inkW(0.27 * m), W2 = Math.max(1.2, W * 0.9);
  let q = ""; if (o.snow) q += fill(curve(C([[-0.15, -0.075], [0.16, -0.08], [0.15, 0.07], [0.05, 0.1], [0.06, 0.45], [-0.03, 0.47], [-0.05, 0.1], [-0.16, 0.06]])), M.snowD, 0.9 * o.snow);
  const h = curve(C([[-0.017, -0.05, 1], [0.019, -0.05, 1], [0.017, 0.08], [0.021, 0.2], [0.03, 0.34], [0.027, 0.415], [0.01, 0.43], [-0.018, 0.425], [-0.029, 0.37], [-0.024, 0.22], [-0.018, 0.09]])), hd = curve(C([[-0.115, -0.045, 1], [-0.066, -0.04, 1], [-0.052, -0.031, 1], [0.045, -0.034, 1], [0.155, -0.012, 1], [0.157, 0.008, 1], [0.045, 0.034, 1], [-0.052, 0.034, 1], [-0.066, 0.044, 1], [-0.115, 0.046, 1]]));
  const p = pens(), g = pens(); p.f(curve(C([[0.004, -0.05], [0.03, -0.05], [0.035, 0.3], [0.03, 0.44], [0.0, 0.44], [0.012, 0.25]])), mix(M.haft, M.rootDD, 0.45)).l(P(-0.01, 0.06), P(-0.012, 0.2), P(-0.016, 0.38), 0.008 * m, mix(M.haft, M.shroudL, 0.6)).l(P(0.004, 0.1), P(0.0, 0.22), P(0.006, 0.33), 0.005 * m, M.rootD).l(P(-0.03, 0.33), P(0, 0.345), P(0.034, 0.33), 0.007 * m, M.rootD).l(P(-0.03, 0.36), P(0, 0.375), P(0.034, 0.36), 0.007 * m, M.rootD);
  g.f(poly(C([[-0.12, 0.012], [0.06, 0.004], [0.16, 0.0], [0.16, 0.06], [-0.12, 0.06]])), mix(M.hammer, E.ink, 0.45)).f(poly(C([[-0.115, -0.045], [-0.066, -0.04], [-0.066, -0.026], [-0.115, -0.028]])) + poly(C([[-0.05, -0.03], [0.045, -0.033], [0.15, -0.011], [0.05, -0.018], [-0.05, -0.014]])), M.hammerL).l(P(-0.063, -0.05), P(-0.058, 0), P(-0.063, 0.05), 0.009 * m, E.ink).f(blob(P(0.03, 0.014), 0.012 * m, 0.006 * m, a, 3, 5), M.rootD, 0.8).f(blob(P(-0.09, 0.02), 0.009 * m, 0.007 * m, a, 5, 5), M.rootD, 0.8);
  q += inked(h, W2, M.haft) + clipG(h, p.svg()) + inked(hd, W2, M.hammer) + clipG(hd, g.svg()) + fill(poly(C([[-0.012, -0.05], [0.014, -0.05], [0.012, -0.034], [-0.01, -0.034]])), M.haft);
  if (o.snow) q += fill(blob(P(0.02, 0.27), 0.05 * m, 0.022 * m, a, 4, 7), M.snow, o.snow) + fill(blob(P(0.12, 0.03), 0.045 * m, 0.02 * m, a, 8, 7), M.snow, o.snow);
  return { back: "", front: q, all: q, at: { head: P(0, 0), face: P(-0.115, 0), grip: P(0, 0.31), end: P(0, 0.43) } };
}
// ---------- the wall of lids ----------
const ORDER = [5, 6, 4, 7, 3, 8, 2, 9, 1, 10, 0, 11];   // who lands when: from the middle outward
export function lidWall(cam, t, o = {}) {
  const u = o.u ?? 1, gap = o.gap ?? 0, hit = o.hit ?? 0, z = o.z ?? 19.25, pitch = o.pitch ?? 0.6, x0 = o.x ?? 0.6, B = [], Fr = [], L = []; let gp = null;
  for (let j = 0; j < 12; j++) {
    const r = ORDER.indexOf(j), t0 = r === 0 ? 0 : 0.18 + 0.62 * (r - 1) / 10, d = clamp((u - t0) / 0.14), fall = 1 - d * d * d, side = j < 6 ? -1 : 1, x = x0 + (j - 5) * pitch + side * gap * (j === 5 || j === 6 ? 0.17 : 0.1), c = DP.at(cam, x, 0, z);
    if (u < t0 + 0.001 && u < 1) continue; if (c.Z < 0.4 || c.x < -0.5 * c.m || c.x > 1080 + 0.5 * c.m) continue;
    const land = clamp((u - t0 - 0.14) / 0.12), q = d >= 1 && land < 1 && u < 1 ? Math.sin(land * Math.PI * 3) * (1 - land) * 1.2 : 0, h = hit * (0.7 + 0.5 * Math.sin(j * 2.1 + 1)), l = lid({ cam, i: j + 1, wx: x, wz: z - 0.14 * h + (j % 2) * 0.05, wy: fall * 0.95, heading: 180, tilt: -7 * h - q, roll: jit(j * 3.3, 1.1) + side * gap * (j === 5 || j === 6 ? 3 : 1) + q, h: DP.WHO.lid.h * (0.95 + 0.07 * hash(j * 4.4)), snow: 0.35 * (1 - hit), wet: clamp((o.splash ?? 0) * 3) });
    let s = l.all; if (d >= 1 && land < 1 && u < 1) s += puff(l.at.foot[0], l.at.foot[1], c.m, land, j + 3, 1.1);
    s += fill(curve(Array.from({ length: 9 }, (_, i) => { const a = (i / 8 - 0.5) * 0.74; return [c.x + a * c.m, c.y - (0.03 + 0.05 * hash(j * 9 + i)) * c.m * d, 0]; }).concat([[c.x + 0.4 * c.m, c.y + 0.05 * c.m], [c.x - 0.4 * c.m, c.y + 0.05 * c.m]])), M.snow, d);
    L.push({ i: j + 1, x: c.x, top: l.at.top, foot: l.at.foot, m: c.m }); (j === 6 ? Fr : B).push([j % 2, s]);
    if (j === 5) gp = [l.at, null, c.m]; if (j === 6 && gp) gp[1] = l.at;
  }
  const sp = o.splash ?? 0; let S = "", W0 = ""; if (sp > 0 && sp < 1) { const p = pens(), E1 = E.sea; for (let i = 0; i < 90; i++) { const a = hash(i * 1.7 + 5), b = hash(i * 2.9 + 1), c = DP.at(cam, x0 + (a - 0.5) * 6.4, 2.2, z), v = 0.6 + 1.7 * b, y = c.y - (v * sp * 1.35 - 2.2 * sp * sp) * c.m, x = c.x + jit(i, 0.9) * sp * c.m, r = (0.012 + 0.032 * hash(i * 5)) * c.m * (1 - 0.6 * sp); p.f(blob([x, y], r * 0.75, r * (1.2 + b), jit(i, 0.5), i, 5, 0.2), i % 5 === 0 ? M.foam : i % 5 === 1 ? M.waterL : i % 9 === 2 && (o.sparks ?? 1) ? E1 : M.waterD); }
    // the crest of the wave that broke, standing up BEHIND the wall
    const T = [], rise = Math.sin(Math.min(1, sp * 1.25) * Math.PI), N = 34; for (let i = 0; i <= N; i++) { const wx = x0 + (i / N - 0.5) * 7.4, c = DP.at(cam, wx, 2.12, z + 0.3), g = 0.35 + 0.75 * hash(i * 7.7) * (0.6 + 0.4 * Math.sin(i * 0.9)), tall = i % 3 === 1; T.push([c.x + (tall ? 0.09 : 0) * c.m, c.y - (tall ? 0.95 : i % 3 === 2 ? 0.3 : 0.22) * g * rise * c.m, 0]); }
    const lo = DP.at(cam, x0, 1.2, z + 0.3), cm = lo.m, q2 = pens(), body = curve([...T, [T[N][0], lo.y, 1], [T[0][0], lo.y, 1]]); for (let i = 1; i < N - 1; i++) { const a = T[i], b = T[i + 1], n1 = i % 3; if (n1 === 1) q2.l([a[0] - 0.03 * cm, a[1] + 0.1 * cm * rise], [a[0] - 0.13 * cm, a[1] + 0.3 * cm * rise], [a[0] - 0.12 * cm, a[1] + 0.62 * cm * rise], 0.05 * cm * rise, M.waterL, 0.9).f(blob([a[0], a[1] + 0.03 * cm], 0.05 * cm * rise, 0.035 * cm * rise, 0.3, i, 6), M.foam); else q2.l([a[0], a[1] + 0.03 * cm], [a[0] + 0.05 * cm, a[1] + 0.07 * cm], [b[0], b[1] + 0.05 * cm], 0.045 * cm * rise, M.foam); }
    if (rise > 0.02) W0 = inked(body, 3, M.water) + clipG(body, fill(curve([...T.map(([x, y]) => [x + 0.07 * cm, y + 0.26 * cm * rise]), [T[N][0], lo.y, 1], [T[0][0], lo.y, 1]]), M.waterD) + q2.svg()); S += p.svg(); }
  const so = (A) => A.sort((a, b) => b[0] - a[0]).map((q) => q[1]).join(""); const back = W0 + so(B), front = so(Fr) + S, G = gp && gp[1] ? { gap: mid(gp[0].edgeR, gp[1].edgeL), gapW: gap * 0.34 * gp[2] } : {};
  return { back, front, all: back + front, at: { ...G, lids: L } };
}
// a little snow (and earth) that jumps up from a foot; u 0..1
export function puff(x, y, m, u, seed = 1, size = 1, dirt = 0) {
  if (u <= 0 || u >= 1) return ""; const p = pens(), a = Math.sin(Math.min(1, u * 1.15) * Math.PI);
  for (let i = 0; i < 20; i++) { const g = hash(seed * 3 + i * 1.7), s = (g - 0.5) * 2, v = 0.35 + 0.65 * hash(seed + i * 2.3), X = x + s * (0.28 + 0.5 * u * v) * m * size, Y = y - (v * 1.5 * u - 1.5 * u * u) * 0.75 * m * size - 0.02 * m, r = (0.018 + 0.04 * hash(seed + i * 4.1)) * m * size * (1 - 0.55 * u); p.f(i % 3 ? blob([X, Y], r, r * 0.8, 0, i + seed, 5) : chip([X, Y], r, i + seed), hash(seed + i * 9) < dirt ? (i % 2 ? M.dirt : M.dirtD) : i % 4 ? M.snow : M.snowS); }
  for (const s of [-1, 1]) p.f(curve([[x + s * 0.1 * m, y + 0.02 * m], [x + s * 0.3 * m * size, y - 0.16 * a * m * size], [x + s * (0.45 + 0.2 * u) * m * size, y - 0.1 * a * m * size], [x + s * (0.55 + 0.25 * u) * m * size, y + 0.02 * m]]), M.snow, 0.9 * a > 0.5 ? 0.9 : 0.6);
  return p.svg();
}
export function shadowLid(o = {}) { const m = o.m ?? 260, a = (o.ang ?? 0) * D2R, w = DP.WHO.lid.w * (o.w ?? 1), h = DP.WHO.lid.h, d = poly(HEX.map(([u, v]) => { const x = u * w * m, y = -v * h * m; return [o.x + x * Math.cos(a) - y * Math.sin(a), o.y + x * Math.sin(a) + y * Math.cos(a)]; })), s = fill(d, o.col ?? mix(M.chwD, E.ink, 0.5), o.op ?? 1); return { back: "", front: s, all: s, at: { foot: [o.x, o.y], top: [o.x + Math.sin(a) * h * m, o.y - Math.cos(a) * h * m] } }; }
