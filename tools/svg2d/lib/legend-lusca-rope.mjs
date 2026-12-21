// The Lusca: THE ROPE (B3, 21 Dec 2026). Placeholder header; the full usage header is written at the end of the build.
import * as LU from "./legend-lusca-look.mjs";
import { limbsOf, segmentOf } from "./legend-joro-thread.mjs";
const { E, hash, mix, INK } = LU, cl = LU.clamp;
const f = (v) => Math.round(v * 10) / 10, dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), lp = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
const D = (P) => "M" + P.map((p) => f(p[0]) + "," + f(p[1])).join("L");
// Catmull-Rom through screen points, sampled
function spline(p, sub = 8) {
  if (p.length < 3) return Array.from({ length: sub * 2 + 1 }, (_, i) => lp(p[0], p[p.length - 1], i / (sub * 2)));
  const o = [], g = (i) => p[Math.max(0, Math.min(p.length - 1, i))];
  for (let i = 0; i < p.length - 1; i++) for (let s = 0; s < sub; s++) { const u = s / sub, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); o.push([0, 1].map((m) => b[m] + 0.5 * u * (c[m] - a[m] + u * (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m] + u * (3 * (b[m] - c[m]) + d[m] - a[m]))))); }
  o.push(p[p.length - 1]); return o;
}
// uniform resample: [{ p, t, s }] every `step` px starting at offset `ph`
function walk(P, step, ph = 0) {
  const out = []; let acc = 0, next = ((ph % step) + step) % step;
  for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], L = dist(a, b) || 1e-6, t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; while (next <= acc + L) { out.push({ p: lp(a, b, (next - acc) / L), t, s: next }); next += step; } acc += L; }
  return out;
}
// one cord: outline, body, a lit stripe, 3-strand ticks. w px. o: ph (tick phase px), cap
function cord(P, w, o = {}) {
  const d = D(P), cap = o.cap ?? "round", hw = w * 0.46;
  let s = `<path d="${d}" fill="none" stroke="${mix(E.ropeD, INK, 0.45)}" stroke-width="${f(w + 2.2)}" stroke-linecap="${cap}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${E.rope}" stroke-width="${f(w)}" stroke-linecap="${cap}" stroke-linejoin="round"/>`;
  s += `<path d="${d}" transform="translate(0,${f(-w * 0.2)})" fill="none" stroke="${mix(E.rope, E.glint, 0.5)}" stroke-width="${f(w * 0.26)}" stroke-dasharray="${f(w * 2.6)} ${f(w * 1.7)}" stroke-dashoffset="${f(-(o.ph ?? 0))}" stroke-linecap="round" opacity=".8"/>`;
  s += `<path d="${walk(P, w * 0.82, o.ph ?? 0).map(({ p, t }) => `M${f(p[0] - (-t[1]) * hw - t[0] * hw * 0.4)},${f(p[1] - t[0] * hw - t[1] * hw * 0.4)}L${f(p[0] + (-t[1]) * hw + t[0] * hw * 0.4)},${f(p[1] + t[0] * hw + t[1] * hw * 0.4)}`).join("")}" fill="none" stroke="${E.ropeD}" stroke-width="${f(Math.max(0.9, w * 0.17))}" stroke-linecap="round"/>`;
  return s;
}
// frayed end: 5 loose fibres from the last point along the tangent
const fray = (p, t, w, seed = 1) => Array.from({ length: 6 }, (_, i) => { const an = Math.atan2(t[1], t[0]) + (i - 2.5) * 0.17 + (hash(seed + i) - 0.5) * 0.3, L = w * (0.9 + hash(seed + i * 3) * 0.9); return `<path d="M${f(p[0])},${f(p[1])}q${f(Math.cos(an) * L * 0.5 + Math.sin(an) * w * 0.2)},${f(Math.sin(an) * L * 0.5 - Math.cos(an) * w * 0.2)} ${f(Math.cos(an) * L)},${f(Math.sin(an) * L)}" fill="none" stroke="${i % 2 ? E.rope : E.ropeD}" stroke-width="${f(Math.max(1, w * 0.13))}" stroke-linecap="round"/>`; }).join("");
// ---------------------------------------------------------------- rope(pts, mode, t, o)
export function rope(pts, mode = "slack", t = 0, o = {}) {
  const k = o.k ?? 120, w = o.w ?? Math.max(3, 0.075 * k), c = dist(pts[0], pts[pts.length - 1]) || 1;
  let P;
  if (mode === "coil") return coil(pts[0], pts[1], t, { ...o, w });
  if (mode === "slack") {
    const sag = o.sag ?? Math.min(90, 0.16 * c), sw = (o.sway ?? 1) * 0.012 * c;
    if (pts.length === 2) P = Array.from({ length: 21 }, (_, i) => { const u = i / 20, q = lp(pts[0], pts[1], u), b = Math.sin(Math.PI * u); return [q[0] + sw * Math.sin(t * 1.7 + u * 3) * b, q[1] + sag * 4 * u * (1 - u) + sw * 0.6 * Math.sin(t * 2.3 + u * 2) * b]; });
    else P = spline(pts).map((q, i, A) => { const b = Math.sin(Math.PI * i / (A.length - 1)); return [q[0] + sw * Math.sin(t * 1.7 + i * 0.05) * b, q[1] + sw * 0.6 * Math.sin(t * 2.3 + i * 0.04) * b]; });
  } else if (mode === "taut" || mode === "tug" || mode === "cutEnd") {
    const sag = o.sagTaut ?? 0.012 * c, sh = o.shake ?? 0, u0 = o.u;
    P = spline(pts).map((q, i, A) => { const u = i / (A.length - 1), b = Math.sin(Math.PI * u); let dy = sag * 4 * u * (1 - u) + sh * Math.sin(t * 60 + u * 20) * b, dx = 0;
      if (mode === "tug" && u0 != null) { const s0 = u0 * 1.2 - 0.1, e = Math.exp(-(((u - s0) / 0.1) ** 2)) * Math.sin((u - s0) * 38) * (o.amp ?? 0.055 * c) * (1 - 0.5 * u0); dy += e; }
      return [q[0] + dx, q[1] + dy]; });
  } else if (mode === "trail") {
    const base = spline(pts), run = (o.run ?? 0) * k / 25.5, R = walk(base, 3), n0 = R.length;
    P = R.map(({ p, t: tg }, i) => { const s = R[i].s - run, a = (0.8 * Math.sin(s / (w * 6.5) + 1) + 0.5 * Math.sin(s / (w * 2.9) + 4)) * w * 0.9 * (o.bend ?? 1); return [p[0] - tg[1] * a, p[1] + tg[0] * a]; });
    P.push(base[base.length - 1]); o = { ...o, ph: run };
  } else throw new Error(`rope: no mode "${mode}"`);
  let s = cord(P, w, { ph: o.ph, cap: mode === "cutEnd" ? "butt" : "round" });
  if (mode === "cutEnd") { const a = P[P.length - 1], b = P[P.length - 3]; s += fray(a, [a[0] - b[0], a[1] - b[1]].map((v, _, A) => v / (Math.hypot(A[0], A[1]) || 1)), w, o.seed ?? 3); }
  if (mode === "tug" && o.u != null) for (let i = 0; i < 8; i++) {   // drops fly off where the jerk runs
    const ui = 0.08 + i * 0.1, ts = o.u - ui * 0.9; if (ts <= 0 || ts > 0.8) continue; const q = P[Math.min(P.length - 1, Math.round(ui * (P.length - 1)))], an = -Math.PI / 2 + (hash(i + 5) - 0.5) * 2.2, sp = w * (3 + hash(i) * 4);
    s += `<ellipse cx="${f(q[0] + Math.cos(an) * sp * ts)}" cy="${f(q[1] + Math.sin(an) * sp * ts + w * 9 * ts * ts)}" rx="${f(w * 0.2)}" ry="${f(w * 0.3)}" fill="${LU.M.foam}" opacity="${f(1 - ts)}"/>`;
  }
  return s;
}
// the spare coil: centre c, tail to `tail` (optional); o.rx, o.ry (px), o.turns 3, o.over = [x, y] hangs it over an arm instead
export function coil(c, tail, t, o = {}) {
  const w = o.w ?? 9, rx = o.rx ?? w * 4, ry = o.ry ?? rx * 0.42, N = o.turns ?? 3; let s = "";
  for (let i = 0; i < N; i++) {
    const r = 1 - i * 0.2, cy = c[1] - i * w * 0.55, P = o.over
      ? spline([[c[0] - rx * r, c[1]], [c[0] - rx * r * 0.9, c[1] + ry * 2.2 * r * 0.7], [c[0], c[1] + ry * 2.4 * r - i * w * 0.4], [c[0] + rx * r * 0.9, c[1] + ry * 2.2 * r * 0.7], [c[0] + rx * r, c[1]]])
      : Array.from({ length: 25 }, (_, q) => { const a = q / 24 * Math.PI * 2 + 0.4 + i; return [c[0] + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; });
    s += cord(P, w, { ph: i * 7 });
  }
  if (tail) s += cord(spline([[c[0] + rx * 0.7, c[1] + ry * 0.3], [(c[0] + tail[0]) / 2 + rx * 0.2, Math.max(c[1], tail[1]) + w * 0.8], tail]), w);
  return s;
}
// ---------------------------------------------------------------- wristLoop(person, pose, at, side, o) = 2 turns + a knot on a stock wrist
//   -> { back, front, start: [x, y] (where the line leaves the knot), knot, r }   back = behind the arm, front = over it
export function wristLoop(person, pose, at, side = "R", o = {}) {
  const lb = limbsOf(person, pose, at), seg = segmentOf(lb, "forearm" + side, { frac: o.frac ?? [0.6, 0.9], r: o.r }), w = o.w ?? Math.max(3, 0.075 * (at.k ?? 120));
  const T = [seg.b[0] - seg.a[0], seg.b[1] - seg.a[1]], L = Math.hypot(...T) || 1, tu = [T[0] / L, T[1] / L], nu = [-tu[1], tu[0]], R = (seg.r + w * 0.45) * 1.05, el = Math.max(R * 0.4, w * 0.9);
  const fs = tu[1] >= 0 ? 1 : -1;   // the half whose offset goes down the screen is the near half
  let back = "", front = "", K = null;
  for (let i = 0; i < 2; i++) {
    const c = lp(seg.a, seg.b, 0.3 + i * 0.4), arc = (h) => Array.from({ length: 13 }, (_, q) => { const a = q / 12 * Math.PI * (h > 0 ? 1 : -1); return [c[0] + nu[0] * R * Math.cos(a) + tu[0] * el * Math.sin(a) * fs, c[1] + nu[1] * R * Math.cos(a) + tu[1] * el * Math.sin(a) * fs]; });
    back += cord(arc(-1), w, { ph: i * 5 }); front += cord(arc(1), w, { ph: i * 5 + 3 });
    if (i === 1) K = arc(1)[8];
  }
  front += `<ellipse cx="${f(K[0])}" cy="${f(K[1])}" rx="${f(w * 0.95)}" ry="${f(w * 0.75)}" transform="rotate(${f(Math.atan2(tu[1], tu[0]) * 57.3 + 40)} ${f(K[0])} ${f(K[1])})" fill="${E.rope}" stroke="${E.ropeD}" stroke-width="${f(w * 0.2)}"/>`
    + cord([K, [K[0] + nu[0] * w * 1.5 + tu[0] * w * 0.6, K[1] + nu[1] * w * 1.5 + tu[1] * w * 0.6]], w * 0.7).replace(/stroke-linecap="round"/g, 'stroke-linecap="butt"');
  const st = [K[0] + (fs > 0 ? 0 : 0), K[1] + w * 0.6];
  return { back, front, start: st, knot: K, r: R, toString() { return back + front; } };
}
// ---------------------------------------------------------------- between(A, sideA, B, sideB, t, o): the line wrist to wrist, sagging clear of both faces
//   A, B = { person, pose, at } (as handed to drawStock); o.avoid = [{ x, y, r }] face circles (px); o.sag px (default 0.2 x chord); o.dir [0, 1] where it hangs; o.k = line width basis
//   -> { back, front, pts, A, B }   draw back with the far arms, front after both people
export function between(A, sideA, B, sideB, t = 0, o = {}) {
  const a = wristLoop(A.person, A.pose, A.at, sideA, o), b = wristLoop(B.person, B.pose, B.at, sideB, o), c = dist(a.start, b.start), dir = o.dir ?? [0, 1], av = o.avoid ?? [];
  let sag = o.sag ?? cl(0.2 * c, 18, 160), P;
  for (let it = 0; it < 7; it++) {
    P = Array.from({ length: 24 }, (_, i) => { const u = i / 23, q = lp(a.start, b.start, u), s = sag * 4 * u * (1 - u); return [q[0] + dir[0] * s, q[1] + dir[1] * s]; });
    if (!av.some((v) => P.some((q) => Math.hypot(q[0] - v.x, q[1] - v.y) < v.r * 1.08))) break; sag *= 1.35;
  }
  const w = o.w ?? Math.max(3, 0.075 * (A.at.k ?? 120)), line = rope([a.start, ...P.slice(2, -2).filter((_, i) => i % 4 === 1), b.start], o.mode ?? "slack", t, { ...o, w, sag: 0, sway: 0.5 });
  return { back: a.back + b.back, front: line + a.front + b.front, pts: P, A: a, B: b };
}
