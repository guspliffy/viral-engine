// After you: THE YELLOW SCARF (A2, 23 Dec 2026). Mio wears it in every shot, human or ice; it is how we know her. Typed off key-I1-v2 (wrap, cable knit, fringe) and key-I7-v1 (torn flag).
// ============================== USAGE ==============================
//   import { scarf, scarfRound, scarfCloth } from "./bt-mice-scarf.mjs";   (also exported by bt-mice.mjs)     BT.resetIds() + BT.mood() first
//   scarf(o) -> { back, front, at: { end1, end2, knot } }     round a NECK. Draw: scarf.back, [neck], body, scarf.front, head.   One knitted scarf: two wraps, end 1 hangs on the chest (her right side), end 2 down her back.
//     x, y      middle of the collar on screen = head centre + 0.62 hh (straight down in the body's own lean)      k  px per hh of the wearer
//     yaw       0 front .. 180 behind, + = faces screen right: any value, turns clean      ang  lean of the trunk, deg
//     t, seed   life of the ends (chain(), slow)      wind  -1..1: ends blow to screen left / right, 1 = straight out      past: (t) => ({ x, y })  the collar earlier: ends lag and overshoot (running)
//     bounce    0..1 running: ends jump with it (o.phase, steps)      frost 0..1  frozen stiff: white edges, icicles in the fringe, slower      snow 0..1  snow lies on the wraps
//     len [1, .95] hh of end 1 / end 2 (0 = that end is not drawn)      w  size factor of the band (1)
//     coarse 1  bigger, fewer stitches (small or far figures: less weight)
//     on: { R, T, dy }  another neck: radius hh (.43), tilt (.12)
//   scarfRound(o) -> { back, front, at }   round any thick tube (neck of ice, arch of snow): x, y = point on the tube's axis, ang = direction of the axis there (deg), r = the tube's half width px, k,
//     turns 2, ends: [{ side: -1 | 1, len hh, aim deg, torn }], wind, t, seed, frost, snow, past
//   scarfCloth(P, { k, w, torn, fringe, seed, dark, frost, holes })  one strip along typed points (px): the torn flag of 36
// ===================================================================
import { chain } from "../stock/life.mjs";
import { M, E, D, PI, R1, ss, h2, hash, clamp, lerp, mix, uid, lw, l2, poly, path, sample, tubePts, fillP, line, inkP, star, measure } from "./bt-mice-kit.mjs";
const WB = 0.13;                                                     // half width of a band, hh

// one strip of the knit: three cables (little leaves, left and right) between ridges; shaded on its lower side
function strip(C, w, k, o = {}) {
  if (C.length < 3) return ""; const W = typeof w === "function" ? w : () => w, { tot, fr } = measure(C), sd = o.seed ?? 1, fz = o.frost ?? 0, dk = o.dark ?? 0;
  const at = (d, v, g = 0) => { const q = fr(d), h = W(clamp(d / tot)); return [q.p[0] + q.n[0] * v * h + q.t[0] * g, q.p[1] + q.n[1] * v * h + q.t[1] * g]; };
  const N = Math.max(5, Math.round(tot / (0.16 * k))), side = (v) => Array.from({ length: N + 1 }, (_, i) => at(tot * i / N, v * (1 + 0.045 * h2(sd * 7.1 + i * 3.1 + v))));
  let end = [];
  if (o.torn) end = [[-0.9, 0.1], [-0.72, 0.42], [-0.5, 0.05], [-0.28, 0.3], [-0.08, -0.18], [0.2, 0.52], [0.42, 0.12], [0.62, 0.3], [0.9, -0.12]].map(([v, g], i) => [...at(tot, v, (g + 0.12 * h2(sd + i * 5.3)) * k * 0.42 * o.torn), 1]);
  const A = side(-1), B = side(1).reverse(); let d = path([...A, ...end, ...B]);
  if (o.holes) for (const [u, v, r] of [[0.52, 0.35, 0.05], [0.78, -0.3, 0.065], [0.9, 0.4, 0.04]]) { const c = at(tot * u, v); d += poly([0, 70, 130, 200, 262, 318].map((a, i) => [c[0] + Math.cos((a) * D) * r * k * (0.8 + 0.5 * hash(sd + i + u)), c[1] + Math.sin(a * D) * r * k * (0.6 + 0.5 * hash(sd + i * 2 + u))]).reverse()); }
  const id = uid("s"), dn = o.shade ?? (fr(tot / 2).n[1] >= 0 ? 1 : -1), base = mix(M.scarf, M.scarfD, dk * 0.75), low = mix(M.scarfD, E.ink, 0.06 + dk * 0.14), rib = mix(M.scarfD, E.ink, 0.12), hi = mix(M.scarfL, base, dk);
  const low1 = [...Array.from({ length: N + 1 }, (_, i) => at(tot * i / N, (0.36 + 0.13 * Math.sin(i * 1.9 + sd)) * dn)), ...Array.from({ length: N + 1 }, (_, i) => at(tot * (1 - i / N), 1.4 * dn))];
  let rows = "", glow = "", rid = ""; const st = 0.082 * k * (o.coarse ?? 1);
  for (const c of [-0.64, 0, 0.64]) for (let x = st * 0.5, j = 0; x < tot - st * 0.3; x += st, j++) for (const s of [-1, 1]) { const a = at(x, c + s * 0.05), b = at(x + st * 0.35, c + s * 0.17), e = at(x + st * 0.95, c + s * 0.26); rows += `M${R1(a[0])} ${R1(a[1])}Q${R1(b[0])} ${R1(b[1])} ${R1(e[0])} ${R1(e[1])}`; if (s * dn < 0 && c * dn < 0.3 && (j + Math.round(c * 2)) % 2 === 0) { const g = at(x + st * 0.5, c + s * 0.1), q = at(x + st * 0.95, c + s * 0.17); glow += `M${R1(g[0])} ${R1(g[1])}L${R1(q[0])} ${R1(q[1])}`; } }
  for (const v of [-0.33, 0.33]) rid += path(Array.from({ length: Math.max(4, N >> 1) }, (_, i, a) => at(tot * i / (Math.max(4, N >> 1) - 1), v)), false);
  let s = `<clipPath id="${id}c"><path d="${d}" clip-rule="evenodd"/></clipPath><path id="${id}" d="${d}" fill="${base}" fill-rule="evenodd"/><g clip-path="url(#${id}c)"><path d="${path(low1)}" fill="${low}" opacity=".72"/>`
    + `<path d="${rid}" fill="none" stroke="${rib}" stroke-width="${R1(0.013 * k)}" opacity=".7"/><path d="${rows}" fill="none" stroke="${rib}" stroke-width="${R1(Math.max(1.4, 0.0135 * k))}" stroke-linecap="round" opacity=".85"/><path d="${glow}" fill="none" stroke="${hi}" stroke-width="${R1(Math.max(1.6, 0.018 * k))}" stroke-linecap="round"/>`
    + line(path(Array.from({ length: 6 }, (_, i) => at(tot * (0.04 + 0.92 * i / 5), -0.86 * dn)), false), 0.026 * k, hi, 0.9);
  if (fz > 0.02) { let fr1 = "", fr2 = ""; const m = Math.round(tot / (0.075 * k)); for (let i = 0; i < m; i++) { const u = (i + hash(sd + i)) / m, v0 = i % 2 ? -1 : 1, g = (0.25 + 0.5 * hash(sd + i * 3.3)) * fz, p = at(tot * u, v0 * 1.05, -0.03 * k), q = at(tot * u, v0 * (1 - g)), r = at(tot * u, v0 * 1.05, 0.03 * k); fr1 += `M${R1(p[0])} ${R1(p[1])}L${R1(q[0])} ${R1(q[1])}L${R1(r[0])} ${R1(r[1])}Z`; if (hash(sd + i * 9.1) < fz * 0.7) { const c = at(tot * hash(sd + i * 4.7), h2(sd + i * 6.1) * 0.8); fr2 += star(c[0], c[1], (0.008 + 0.012 * hash(i)) * k); } } s += fillP(fr1, M.iceL, 0.85) + fillP(fr2, M.iceLL, 0.95); }
  return s + "</g>" + inkP(d, o.lw ?? lw(k)) + (o.tail ? "" : "");
}
function fringe(p, a, h, k, sw, seed, fz, dk = 0) {
  const n = 7, c = Math.cos(a), s = Math.sin(a), at = (x, v, e = 0) => { const X = Math.cos(a + e) * x, Y = Math.sin(a + e) * x; return [p[0] + X - s * v * h, p[1] + Y + c * v * h]; }; let r = "", ink = "", ic = "";
  for (let i = 0; i < n; i++) { const v0 = -1 + 2 * i / n, v1 = v0 + 2 / n, L = (0.15 + 0.035 * hash(seed + i * 3.3)) * k, e = sw * (0.7 + 0.6 * hash(seed + i)) + (v0 + 1 / n) * 0.12, d = path([at(-0.03 * k, v0), at(L * 0.5, v0 + 0.02, e * 0.6), at(L, v0 + 0.04, e), at(L * 1.05, (v0 + v1) / 2, e), at(L * 0.97, v1 - 0.04, e), at(L * 0.5, v1 - 0.02, e * 0.6), at(-0.03 * k, v1)]); ink += d; r += fillP(d, mix(i % 2 ? M.scarf : mix(M.scarf, M.scarfD, 0.45), M.scarfD, dk * 0.7));
    if (fz > 0.3 && i % 2 === 0) { const q = at(L * 0.9, (v0 + v1) / 2, e), z = (0.08 + 0.09 * hash(seed + i * 7)) * k * fz, b = 0.022 * k; ic += `M${R1(q[0] - b)} ${R1(q[1])}L${R1(q[0])} ${R1(q[1] + z)}L${R1(q[0] + b)} ${R1(q[1])}Z`; } }
  return (ic ? fillP(ic, M.iceL) + line(ic, lw(k) * 0.5) : "") + `<path d="${ink}" fill="${E.ink}" stroke="${E.ink}" stroke-width="${R1(lw(k) * 1.8)}" stroke-linejoin="round"/>` + r + line(poly([at(0.012 * k, -0.95), at(0.012 * k, 0.95)], false), lw(k) * 0.7);
}
export function scarfCloth(P, o) { const C = sample(P, 6), n = C.length, k = o.k, w = (o.w ?? WB) * k, W = o.torn ? (u) => w * (1 + 0.16 * Math.sin(u * 6 + (o.seed ?? 1)) + 0.14 * u) : w, a = Math.atan2(C[n - 1][1] - C[n - 3][1], C[n - 1][0] - C[n - 3][0]); return (o.fringe ? fringe(C[n - 1], a, w * 1.03, k, (o.swing ?? 0) * D, o.seed ?? 1, o.frost ?? 0, o.dark) : "") + strip(C, W, k, o); }

// a hanging / blowing end on chain(). root(t) = where it leaves the wrap; lean > 0 = its foot goes to screen right
function tail(o, root, len, lean, seed, X = {}) {
  const k = o.k, t = o.t ?? 0, wd = clamp(o.wind ?? 0, -1, 1), fz = o.frost ?? 0, aw = Math.abs(wd), B = o.bounce ?? 0, ph = (o.phase ?? 0) * PI * 2;
  const vel = (tt) => { if (!o.past) return [0, 0]; const a = root(tt), b = root(tt - 0.1); return [clamp((a[0] - b[0]) / k, -0.7, 0.7), clamp((a[1] - b[1]) / k, -0.4, 0.4)]; };
  const down = (X.aim ?? 90) - lean * 40, to = wd >= 0 ? 0 : 180;
  const aim = () => lerp(down, to + (wd >= 0 ? -8 : 8), ss(0, 1, aw) * 0.96), flap = (tt) => (6 + 26 * aw) * Math.sin(tt * (3 + 5 * aw) + seed) * (1 - fz * 0.55);
  const bend = (tt) => { const v = vel(tt); return v[0] * 70 + flap(tt) - lean * 12 + B * 22 * Math.sin(ph - 0.9); };
  const n = X.n ?? 5, c = chain(t, { root, aim, bend, len: Array.from({ length: n }, () => len * k / n), wave: { amp: (2 + 10 * aw) * (1 - 0.5 * fz), hz: 0.4 + 0.9 * aw, phase: seed }, late: 0.06 });
  const P = c.map((q) => [q.x, q.y]), C = sample(P, 5), tw = 0.1 * Math.sin(t * 1.1 + seed), w = (o.w ?? 1) * WB * k, h = (u) => w * lerp(1, 1.16, ss(0, 0.5, u)) * (1 + tw * Math.sin(u * 5) - aw * 0.16 * Math.sin(u * 7 + t * 5 + seed) * (1 - fz)), last = c[n];
  const inkw = lw(k);
  return { svg: (X.torn ? "" : fringe(P[n], last.ang * D, h(1) * 0.98, k, ((last.ang - c[n - 2].ang) * 0.4 + 3 * Math.sin(t * 2.1 + seed)) * D, seed, fz, X.dark)) + strip(C, h, k, { coarse: o.coarse, seed, frost: fz, dark: X.dark, torn: X.torn, holes: X.torn && X.torn > 0.5, shade: X.shade ?? (lean >= 0 ? -1 : 1), lw: inkw }), tip: P[n] };
}
const snowOn = (P, k, amt, seed) => { if (amt < 0.04) return ""; const C = sample(P, 3), n = C.length, up = [], lo = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), a = Math.sin(PI * u) ** 0.5; up.push([C[i][0], C[i][1] - (0.03 + 0.05 * hash(seed + i * 2.7)) * k * a * amt]); lo.push([C[i][0], C[i][1] + (0.012 + 0.045 * hash(seed + i * 1.9)) * k * a]); } const d = path([...up, ...lo.reverse()]); return fillP(d, M.snowL) + fillP(path([...lo.map((p) => [p[0], p[1] - 0.012 * k]), ...lo.slice().reverse()]), M.snow, 0.9) + line(d, lw(k) * 0.55); };

export function scarf(o) {
  const k = o.k, ang = (o.ang ?? 0) * D, ca = Math.cos(ang), sa = Math.sin(ang), yaw = (o.yaw ?? 0) * D, on = { R: 0.43, T: 0.12, dy: 0, ...(o.on ?? {}) }, w = (o.w ?? 1) * WB * k, sd = o.seed ?? 3, fz = o.frost ?? 0;
  const S = (x, y, X = o.x, Y = o.y) => [X + (x * ca - y * sa) * k, Y + (x * sa + y * ca) * k];
  // a wrap = a tilted ring in the body's own azimuth b (0 = front): height h(b), radius r(b)
  const RINGS = [
    { r: (b) => on.R * 0.94 + 0.012 * Math.cos(2 * b + 1), h: (b) => -0.085 + 0.03 * Math.sin(b + 0.5) + 0.016 * Math.sin(3 * b), T: on.T * 0.95, wf: (b) => 0.98 },
    { r: (b) => on.R * 1.05 + 0.016 * Math.cos(2 * b - 0.6), h: (b) => 0.045 - 0.062 * Math.sin(b + 0.25) + 0.012 * Math.sin(2 * b + 1), T: on.T * 1.2, wf: (b) => 1.04 },
  ];
  const pt = (R, b) => { const a = b + yaw; return S(R.r(b) * Math.sin(a), on.dy + R.h(b) + R.T * Math.cos(a)); };
  const arc = (R, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => pt(R, lerp(a0, a1, i / n) * D - yaw));
  let back = "", front = "";
  back += strip(arc(RINGS[0], 262, 98, 9), w * 0.95, k, { coarse: o.coarse, dark: 0.85, seed: sd + 5, frost: fz * 0.5, shade: 1 });
  const E1 = { b: -34 * D, len: (o.len ?? [1, 0.95])[0], lean: -0.05 }, E2 = { b: 158 * D, len: (o.len ?? [1, 0.95])[1], lean: 0.08 }, tips = [];
  let under = "";
  for (const [e, q] of [[E1, 11], [E2, 23]]) { if (!e.len) { tips.push(null); continue; } const a = e.b + yaw, z = Math.cos(a), R = RINGS[1], r = R.r(e.b) + 0.01;
    const root = (tt) => { const p = o.past && tt < (o.t ?? 0) ? o.past(tt) : null; return S(r * Math.sin(a), on.dy + R.h(e.b) + R.T * z + 0.03, p?.x ?? o.x, p?.y ?? o.y); };
    const T = tail(o, root, e.len, e.lean + 0.1 * Math.sin(a) + (o.lean ?? 0) + (o.ang ?? 0) / 40 * 0, sd + q, { dark: z < -0.15 ? 0.7 : 0 }); tips.push(T.tip); if (z > -0.15) under += T.svg; else back = T.svg + back; }
  const fold = (u) => 0.45 + 0.55 * Math.min(1, ss(0, 0.16, u), ss(0, 0.16, 1 - u)); front += under + strip(arc(RINGS[1], -100, 100, 13), (u) => w * fold(u) * (1.08 + 0.16 * Math.sin(u * PI + 0.3)), k, { coarse: o.coarse, seed: sd + 1, frost: fz, shade: 1 });
  const top = strip(arc(RINGS[0], -103, 103, 13), (u) => w * fold(u) * (0.92 + 0.1 * Math.sin(u * PI - 0.4)), k, { coarse: o.coarse, seed: sd + 2, frost: fz, shade: 1 });
  // the fold where one end is tucked in: a short slanting piece over both wraps, above end 1 (from behind: above end 2)
  let knot = null; for (const e of [E1, E2]) { if (!e.len) continue; const a = e.b + yaw; if (Math.cos(a) < 0.12) continue; const q = pt(RINGS[1], e.b), s = Math.sin(a), c = Math.cos(a), sg = e === E1 ? 1 : -1; knot = q;
    front += strip(sample([[q[0] + (0.2 * c * sg + 0.02 * s) * k, q[1] - 0.15 * k], [q[0] + 0.05 * c * sg * k, q[1] - 0.075 * k], [q[0] - 0.045 * c * sg * k, q[1] + 0.05 * k], [q[0] - 0.05 * c * sg * k, q[1] + 0.15 * k]], 5), (u) => w * (0.8 + 0.3 * u) * (0.55 + 0.45 * c), k, { coarse: o.coarse, seed: sd + 3, frost: fz, shade: sg, coarse: 1 }); }
  front += top;
  if (o.snow) front += snowOn(arc(RINGS[0], -86, -20, 5).map((p) => [p[0], p[1] - w * 0.8]), k, o.snow, sd) + snowOn(arc(RINGS[0], 34, 84, 5).map((p) => [p[0], p[1] - w * 0.8]), k, o.snow, sd + 4);
  return { back, front, at: { end1: tips[0], end2: tips[1], knot } };
}
export function scarfRound(o) {
  const k = o.k, a = o.ang * D, u = [Math.cos(a), Math.sin(a)], v = [-u[1], u[0]], r = o.r, w = (o.w ?? 1) * WB * k, sd = o.seed ?? 5, n = o.turns ?? 2; let front = "", back = "", bands = "";
  const pt = (s, c) => [o.x + v[0] * s * r + u[0] * c, o.y + v[1] * s * r + u[1] * c], at = [];
  for (let i = 0; i < n; i++) { const c0 = (i - (n - 1) / 2) * w * 1.5, sl = (i % 2 ? -1 : 1) * 0.13 * r, bow = (o.bow ?? 0.24) * r; bands += strip(sample([-1.12, -0.7, 0, 0.7, 1.12].map((s) => pt(s, c0 + sl * s + bow * (1 - s * s * 0.8))), 5), (q) => w * (1 + 0.12 * Math.sin(q * PI)), k, { coarse: o.coarse, seed: sd + i, frost: o.frost, shade: o.shade ?? 1 }); if (i === 0) back = strip(sample([-1.1, -0.5, 0.5, 1.1].map((s) => pt(s, c0 - bow * 0.9 * (1 - s * s * 0.8))), 4), w * 0.9, k, { coarse: o.coarse, dark: 0.9, seed: sd + 9, shade: 1 }); }
  (o.ends ?? [{ side: 1, len: 1 }]).forEach((e, i) => { const root = (tt) => { const p = o.past && tt < (o.t ?? 0) ? o.past(tt) : null, q = pt(e.side * 0.72, (o.bow ?? 0.24) * r * 0.5); return p ? [q[0] + p.x - o.x, q[1] + p.y - o.y] : q; }; const T = tail({ ...o, wind: e.wind ?? o.wind }, root, e.len, e.lean ?? 0, sd + 13 * (i + 1), { aim: e.aim, torn: e.torn, n: e.len > 1.3 ? 7 : 5 }); at.push(T.tip); if (e.behind) back = T.svg + back; else front += T.svg; });
  return { back, front: front + bands, at: { end1: at[0], end2: at[1] } };
}
