// The Deacon of Dark River: HIS RUNNING WATER (D3, 22 Dec 2026). Streams, drops, small ice, puddle, the trail under the door. Look = key-I1 / I6: long thin teal drops, round and pale at the low end.
// ============================== USAGE ==============================
//   import { runWater, drips, icicles, puddle, trail, runMarks } from "./dr-water.mjs";   after DR.mood(...). Every function returns an svg string; screen px; pure functions of (t, numbers).
//   runWater(paths, st)   paths = [[[x, y], [x, y], ...], ...] or [{ pts, w 1, dur s, beads 2, seed, drop true, ground, side }] : each curve runs DOWN along the cloth, hair or chin, 2-6 points; the LAST point is where drops let go.
//        pts may be (t) => points: then a drop falls from the place where it let go (use it for bodies that bounce). Keep the ORDER of the paths the same in every frame (seed = index), the points may move freely: no jumps.
//        st = { t, k, seed 1, w 1 (thickness), ground y px (splash ring there; left out: drops fall `fall` hh = 3 and thin out), wind hh/s (gallop: -6 = drops fly back to screen left), beat [t, ...] (an extra drop lets go of every end EXACTLY then),
//               dry 0..1 (fewer and thinner), line 0..1 (the wet thread under the beads, default 0.55) }
//   drips(points, st)     points = [[x, y], ...] or [{ x, y, every s, size 1, seed, ground }] or (t) => points: a drop forms, hangs, lets go, falls with gravity, ring on `ground`. Same st.
//        "At least 5 moving marks": two streams (4 beads + their drops) already give 5; check with runMarks(paths, points, st).moving.
//   icicles(edge, st)     edge = points along a hem, left to right; st = { k, seed, len 0.2 hh, every 0.1 hh, t (then the 2-3 longest drip), a 1, ground }. A frozen rim with uneven points, as on his coat in key-I1.
//   puddle(st)            { x, y, w, h (full size, px), u 0..1 grows, t, k, seed, dark, hi (colours, default M.deepD / M.run) }
//   trail(st)             water that runs in under a door and over the boards: { pts [[x, y] ...] (door .. her feet; or from, to), u 0..1, w0 (px width at the door), w1 (px at the far end), t, k, seed, arms 3 }. u is LINEAR time: it surges and waits by itself. Returns svg.
//        trail.at(st) -> { x, y } the front of the water (for a foot that draws back, for the sound)
// Weight: a stream ~0.7 KB, a drop 0.3 KB, icicles ~1.5 KB, trail ~4 KB.
// ===================================================================
import * as DR from "../../legend-dr-look.mjs";
const { M, E, clamp, lerp, hash, smoothPath } = DR, TAU = Math.PI * 2;
const f1 = (v) => Math.round(v * 10) / 10, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, frac = (v) => v - Math.floor(v);
const G = 24, HANG = 0.42, FALL = 0.62;   // hh / s2, s, s: the longest fall drawn
const PT = (p) => (Array.isArray(p) ? p : [p.x, p.y]);

// a curve through points by length share 0..1
function curve(raw) {
  const P = raw.map(PT), D = [], at = (i) => P[clamp(i, 0, P.length - 1)], out = [];
  for (let i = 0; i < P.length - 1; i++) { const a = at(i - 1), b = at(i), c = at(i + 1), d = at(i + 2); for (let j = 0; j < 6; j++) { const u = j / 6, q = (x) => 0.5 * (2 * b[x] + (c[x] - a[x]) * u + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * u * u + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * u * u * u); out.push([q(0), q(1)]); } }
  out.push(P[P.length - 1]);
  let L = 0; out.forEach((p, i) => { if (i) L += Math.hypot(p[0] - out[i - 1][0], p[1] - out[i - 1][1]); D.push(L); });
  const f = (s) => { const want = clamp(s) * L; let i = 1; while (i < D.length - 1 && D[i] < want) i++; const u = clamp((want - D[i - 1]) / (D[i] - D[i - 1] || 1)); return [lerp(out[i - 1][0], out[i][0], u), lerp(out[i - 1][1], out[i][1], u)]; };
  f.len = L; return f;
}
// a drop: thin tail up, round low end. (x, y) = its lowest point; l, w px; ang = lean of the tail (px sideways at the top)
const dropD = (x, y, l, w, lean = 0) => { const r = w / 2, X = f1(x), t = [f1(x + lean), f1(y - l)]; return `M${t[0]},${t[1]}C${f1(x + lean * 0.6 + r * 0.35)},${f1(y - l * 0.62)} ${f1(x + r)},${f1(y - r * 2)} ${f1(x + r)},${f1(y - r)}C${f1(x + r)},${f1(y + r * 0.3)} ${f1(x - r)},${f1(y + r * 0.3)} ${f1(x - r)},${f1(y - r)}C${f1(x - r)},${f1(y - r * 2)} ${f1(x + lean * 0.6 - r * 0.35)},${f1(y - l * 0.62)} ${t[0]},${t[1]}Z`; };
const drop = (x, y, l, w, lean, k) => l < 1 || w < 0.6 ? "" : `<path d="${dropD(x, y, l, w, lean)}" fill="${M.run}" stroke="${E.ink}" stroke-width="${f1(Math.max(1.2, k * 0.011))}" paint-order="stroke"/><path d="M${f1(x + lean * 0.14 - w * 0.12)},${f1(y - Math.min(l * 0.42, w * 1.5))}L${f1(x - w * 0.14)},${f1(y - w * 0.5)}" stroke="${M.runL}" stroke-width="${f1(w * 0.36)}" stroke-linecap="round"/>`;
// the ring and two beads where a drop lands: a = s since it landed
function splash(x, y, a, k, seed) {
  const u = a / 0.34; if (u <= 0 || u >= 1) return "";
  const r = k * (0.03 + 0.11 * Math.sqrt(u)), th = k * 0.016 * (1 - u); let s = `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * 0.26)}" fill="none" stroke="${M.run}" stroke-width="${f1(Math.max(0.8, th * 1.6))}"/>`;
  for (const q of [-1, 1]) { const vx = q * k * (0.45 + 0.35 * hash(seed + q)), X = x + vx * a, Y = y - k * (1.7 * a - 6 * a * a) * (0.8 + 0.5 * hash(seed * 3 + q)); if (Y < y) s += `<circle cx="${f1(X)}" cy="${f1(Y)}" r="${f1(k * 0.014 * (1 - u * 0.6))}" fill="${M.runL}"/>`; }
  return s;
}
// what happens after a drop hangs: a = s since it let go. src(t) = the point it hung on
function fallen(src, t0, a, size, st, ground, seed, out) {
  if (a < 0) return "";
  const k = st.k, [x0, y0] = src(t0), wd = (st.wind ?? 0) * k, floor = ground ?? st.ground, dist = floor === undefined ? (st.fall ?? 3) * k : Math.max(0, floor - y0), tl = Math.min(FALL, Math.sqrt(2 * dist / (G * k)));
  if (a >= tl) { if (floor === undefined || tl >= FALL) return ""; const s = splash(x0 + wd * tl * 0.5, floor, a - tl, k, seed); if (s) out.push({ x: x0, y: floor, ring: true, moving: true }); return s; }
  const v = G * k * a, y = y0 + 0.5 * G * k * a * a, x = x0 + wd * a * a / (a + 0.25), thin = floor === undefined || tl >= FALL ? 1 - sm(tl * 0.6, tl, a) : 1, l = size * (1 + Math.min(1.4, v / (k * 9))), w = size * 0.42 * thin * (1 - 0.18 * Math.min(1, v / (k * 9)));
  out.push({ x, y, moving: true }); return drop(x, y + size * 0.35, l * (0.4 + 0.6 * thin), w, wd ? -wd * 0.02 : 0, k);
}
// the hanging drop: g 0..1 how full
const hanging = (x, y, g, size, k, t, seed) => { const sw = Math.sin(t * 9 + seed) * k * 0.003 * g; return drop(x + sw, y + size * (0.12 + 0.13 * g + 0.1 * sm(0.75, 1, g)), size * (0.35 + 0.65 * g), size * 0.42 * (0.45 + 0.55 * g), 0, k); };
const sizeOf = (seed, k, m = 1) => k * lerp(0.07, 0.1, hash(seed * 1.9 + 4)) * m;
function onBeat(src, st, size, ground, seed, out) {
  let s = ""; for (const b of st.beat ?? []) { const a = st.t - b; if (a < -0.3 || a > FALL + 0.4) continue; const [x, y] = src(st.t); if (a < 0) { out.push({ x, y, moving: true }); s += hanging(x, y, 1 + a / 0.3, size, st.k, st.t, seed); } else s += fallen(src, b, a, size, st, ground, seed, out); } return s;
}

function run(paths, st, out) {
  const k = st.k, t = st.t ?? 0, dry = clamp(st.dry ?? 0); let s = "", low = "";
  paths.forEach((p, i) => {
    const o = Array.isArray(p) ? { pts: p } : p, seed = (o.seed ?? i * 7.3) + (st.seed ?? 1) * 31.7, fn = typeof o.pts === "function" ? o.pts : () => o.pts, c = curve(fn(t)), end = (T) => { const q = fn(Math.max(0, T)); return PT(q[q.length - 1]); };
    if (dry > 0 && hash(seed + 9) < dry * 0.8) return;
    const W = k * 0.054 * (st.w ?? 1) * (o.w ?? 1) * lerp(0.8, 1.2, hash(seed)) * (1 - 0.4 * dry), run = o.dur ?? lerp(1.5, 2.5, hash(seed + 1)), life = run + HANG + FALL + 0.36, N = o.beads ?? 2, size = sizeOf(seed, k, o.w ?? 1), drops = o.drop !== false;
    const bl = clamp(k * lerp(0.46, 0.74, hash(seed + 2)) / (c.len || 1), 0.12, 0.6);
    if ((st.line ?? 0.55) > 0) { const q = [0.02, 0.3, 0.55, 0.8, 1].map((u) => c(u)); s += `<path d="${smoothPath(DR.taperPts(q, W * 0.06, W * 0.2, W * 0.1, seed), true, 0.5)}" fill="${M.run}" opacity="${f1(st.line ?? 0.55)}"/>`; }
    for (let j = 0; j < N; j++) {
      const cyc = t / life + (j + 0.35 * hash(seed + j * 3)) / N + hash(seed + 5), a = frac(cyc) * life, born = t - a, sd = seed + j * 13.1;
      const u = clamp(a / run), slip = u - 0.55 * Math.sin(TAU * (2 * u)) / (TAU * 2), head = slip * (1 + bl) , hd = Math.min(1, head), tl = clamp(head - bl * sm(0, 0.3, u), 0, 1), fat = sm(0, 0.16, u);
      if (a < run && tl < 0.995) {
        const w = W * fat * (0.55 + 0.45 * sm(0, bl * 0.6, hd - tl)), P = [0, 0.3, 0.6, 0.85, 1].map((v) => c(lerp(tl, hd, v))), wd = [0.06, 0.32, 0.62, 0.96, 0.7].map((v) => v * w / 2), L = [], R = [];
        P.forEach((q, m) => { const A = P[Math.max(0, m - 1)], B = P[Math.min(4, m + 1)], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1; L.push([q[0] - dy / l * wd[m], q[1] + dx / l * wd[m]]); R.push([q[0] + dy / l * wd[m], q[1] - dx / l * wd[m]]); });
        const e = P[4], e0 = P[3], el = Math.hypot(e[0] - e0[0], e[1] - e0[1]) || 1, nose = [e[0] + (e[0] - e0[0]) / el * w * 0.35, e[1] + (e[1] - e0[1]) / el * w * 0.35];
        out.push({ x: e[0], y: e[1], moving: true });
        s += `<path d="${smoothPath([...L, nose, ...R.reverse()], true, 0.55)}" fill="${M.run}"/><path d="M${f1(lerp(P[2][0], P[3][0], 0.6))},${f1(lerp(P[2][1], P[3][1], 0.6))}L${f1(e[0])},${f1(e[1])}" stroke="${M.runL}" stroke-width="${f1(w * 0.42)}" stroke-linecap="round"/>`;
      }
      if (!drops) continue;
      const arrive = run * 0.72, off = run + HANG;   // the bead pours into the drop while its tail still runs in
      if (a > arrive && a < off) { const [x, y] = end(t); out.push({ x, y, moving: true }); low += hanging(x, y, sm(arrive, off - 0.06, a) , size, k, t, sd); }
      else if (a >= off) low += fallen(end, born + off, a - off, size, st, o.ground, sd, out);
    }
    if (drops) low += onBeat(end, st, size, o.ground, seed, out);
  });
  return s + low;
}
function drip(points, st, out) {
  const t = st.t ?? 0, fn = typeof points === "function" ? points : () => points; let s = "";
  fn(t).forEach((p, i) => {
    const o = Array.isArray(p) ? {} : p, seed = (o.seed ?? i * 5.7) + (st.seed ?? 1) * 17.3, src = (T) => PT(fn(Math.max(0, T))[i] ?? p), grow = o.every ? Math.max(0.4, o.every - FALL - 0.4) : lerp(0.9, 1.9, hash(seed + 1)), life = grow + FALL + 0.4, a = frac(t / life + hash(seed + 2)) * life, size = sizeOf(seed, st.k, o.size ?? 1);
    if (hash(seed + 9) < (st.dry ?? 0) * 0.8) return;
    if (a < grow) { const [x, y] = src(t), g = sm(0, grow, a) * 0.8 + 0.2 * a / grow; if (g > 0.03) { out.push({ x, y, moving: g > 0.1 }); s += hanging(x, y, g, size * Math.min(1, g * 4), st.k, t, seed); } }
    else s += fallen(src, t - (a - grow), a - grow, size, st, o.ground, seed, out);
    s += onBeat(src, st, size, o.ground, seed, out);
  });
  return s;
}
const logW = (out) => { if (Array.isArray(globalThis.__WATERLOG)) globalThis.__WATERLOG.push(...out); };
export function runWater(paths, st) { const out = []; const s = run(paths, st, out); logW(out); return `<g fill="none">${s}</g>`; }
export function drips(points, st) { const out = []; const s = drip(points, st, out); logW(out); return `<g fill="none">${s}</g>`; }
export function runMarks(paths, points, st) { const out = []; run(paths, st, out); if (points) drip(points, st, out); return { marks: out, moving: out.filter((m) => m.moving).length }; }

export function icicles(edge, st) {
  const k = st.k, c = curve(edge), seed = st.seed ?? 1, len = (st.len ?? 0.2) * k, N = Math.max(3, Math.round(c.len / ((st.every ?? 0.1) * k))), top = [], tips = []; let d = "";
  for (let i = 0; i <= 8; i++) { const [x, y] = c(i / 8); top.push([x, y - k * 0.012]); }
  let prev = c(1); d = "M" + top.map((p) => `${f1(p[0])},${f1(p[1])}`).join("L") + `L${f1(prev[0])},${f1(prev[1] + k * 0.02)}`;
  for (let i = N - 1; i >= 0; i--) {
    const h = hash(seed * 3.1 + i * 2.7), l = len * (h > 0.62 ? 0.75 + 0.6 * hash(seed + i) : 0.18 + 0.4 * h), u = (i + 0.5 + 0.3 * (hash(seed + i * 5) - 0.5)) / N, [x, y] = c(u), [x0, y0] = c(i / N), hw = k * lerp(0.022, 0.044, h);
    d += `L${f1(x + hw)},${f1(y + k * 0.026)}Q${f1(x + hw * 0.35)},${f1(y + l * 0.45)} ${f1(x)},${f1(y + l)}Q${f1(x - hw * 0.35)},${f1(y + l * 0.45)} ${f1(x - hw)},${f1(y + k * 0.026)}Q${f1((x - hw + x0) / 2)},${f1(y0 + k * 0.036)} ${f1(x0)},${f1(y0 + k * 0.018)}`; tips.push([x, y + l, l, i]);
  }
  tips.sort((a, b) => b[2] - a[2]);
  let s = `<path d="${d}Z" fill="${M.run}" stroke="${E.ink}" stroke-width="${f1(Math.max(1, k * 0.012))}" stroke-linejoin="round" paint-order="stroke"/>` + tips.slice(0, Math.ceil(N * 0.5)).map(([x, y, l]) => `<path d="M${f1(x - k * 0.005)},${f1(y - l * 0.95)}L${f1(x - k * 0.002)},${f1(y - l * 0.3)}" stroke="${M.runL}" stroke-width="${f1(k * 0.011)}" stroke-linecap="round"/>`).join("");
  if (st.t !== undefined) s += drips(tips.slice(0, 3).sort((a, b) => a[3] - b[3]).map((p) => ({ x: p[0], y: p[1], seed: p[3] * 5.7, size: 0.85 })), { ...st, seed: seed + 3 });
  return st.a !== undefined && st.a < 1 ? `<g opacity="${st.a}">${s}</g>` : s;
}

export function puddle(st) {
  const u = clamp(st.u ?? 1), seed = st.seed ?? 1, t = st.t ?? 0, k = st.k ?? 200, dark = st.dark ?? M.deepD, hi = st.hi ?? M.run; if (u <= 0.002) return "";
  const ring = (m, dy = 0) => { const P = []; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, own = sm(-0.3 + 0.2 * hash(seed + i * 3), 0.85 + 0.15 * hash(seed + i * 3), u) * (0.3 + 0.7 * u), r = lerp(0.05, 1, own) * m * (0.84 + 0.2 * hash(seed + i * 7) + 0.012 * Math.sin(t * 1.7 + i * 2.1)); P.push([st.x + Math.cos(a) * st.w / 2 * r, st.y + dy + Math.sin(a) * st.h / 2 * r]); } return P; };
  const gl = (i) => { const a = 0.4 + i * 2.3 + hash(seed + i), g = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.9), x = st.x + Math.cos(a) * st.w * 0.26 * u, y = st.y + Math.sin(a) * st.h * 0.26 * u, l = st.w * (0.05 + 0.07 * g) * u; return `<path d="M${f1(x - l)},${f1(y)}Q${f1(x)},${f1(y - k * 0.012)} ${f1(x + l)},${f1(y)}Q${f1(x)},${f1(y + k * 0.012)} ${f1(x - l)},${f1(y)}Z" fill="${M.runL}" opacity="${f1(0.4 + 0.5 * g)}"/>`; };
  return `<path d="${smoothPath(ring(1), true, 0.5)}" fill="${hi}"/><path d="${smoothPath(ring(0.965, -k * 0.006), true, 0.5)}" fill="${dark}"/><path d="${smoothPath(ring(0.66, k * 0.01), true, 0.5)}" fill="${M.waterL}" opacity="0.4"/>` + [0, 1, 2, 3].map(gl).join("");
}

// the front surges and waits: three pushes over u
const surge = (u) => { u = clamp(u); return clamp(u - 0.75 * Math.sin(TAU * 3 * u) / (TAU * 3)); };
export function trail(st) {
  const u = clamp(st.u ?? 1), seed = st.seed ?? 1, t = st.t ?? 0, k = st.k ?? 200, P = st.pts ?? [st.from, [lerp(st.from[0], st.to[0], 0.4) + (st.w1 ?? 90) * 0.5, lerp(st.from[1], st.to[1], 0.5)], st.to]; if (u <= 0.002) return "";
  const w0 = st.w0 ?? k * 1.4, w1 = st.w1 ?? k * 0.55, c = curve(P), [dx, dy] = P[0].map ? P[0] : PT(P[0]);
  // tongues: [start share of the main curve, end share, side px, width share, delay]
  const T = [[0, 1, 0, 1, 0]]; for (let i = 0; i < (st.arms ?? 3); i++) { const q = i % 2 ? -1 : 1, s0 = 0.08 + 0.2 * i; T.push([s0, s0 + 0.26 + 0.16 * hash(seed + i), q * w0 * (0.34 + 0.22 * hash(seed + i * 3)), 0.42 + 0.16 * hash(seed + i * 5), s0 * 0.85 + 0.06]); }
  const shape = (inset) => T.map(([a, b, side, ws, late], i) => {
    const g = surge((u - late) / (1 - late)); if (g <= 0.004) return ""; const end = lerp(a, b, g), N = i ? 5 : 9, L = [], R = [];
    let last; for (let j = 0; j <= N; j++) { const v = 1 - (1 - j / N) ** 1.7, s = lerp(a, end, v), p = c(s), q = c(Math.min(1, s + 0.02)), l0 = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n0 = l0 < 1 ? [1, 0] : [-(q[1] - p[1]) / l0, (q[0] - p[0]) / l0], off = side * sm(0, 0.8, v) * (i ? 1 : 0), x = p[0] + off, y = p[1] + Math.abs(off) * 0.16;
      const near = lerp(w0, w1, sm(0, 0.75, s)) * ws, nose = v > 0.72 ? Math.sqrt(Math.max(0, 1 - ((v - 0.72) / 0.28) ** 2 * 0.8)) : 1, wob = 1 + 0.09 * (hash(seed * 5 + i * 17 + j) - 0.5) * 2 + 0.025 * Math.sin(t * 2.2 + j * 1.7 + i), w = Math.max(0.5, near * nose * wob * (0.35 + 0.65 * sm(0, 0.2, g)) / 2 - inset);
      if (i === 0 && j === 0) { L.push([x + w * 1.15, y - inset]); R.push([x - w * 1.15, y - inset]); } else { L.push([x - n0[0] * w, y - n0[1] * w * 0.55]); R.push([x + n0[0] * w, y + n0[1] * w * 0.55]); } last = [x, y, w, q[0] - p[0], q[1] - p[1], l0]; }
    const nose = [last[0] + last[3] / last[5] * last[2] * 0.5, last[1] + (last[5] < 1 ? 1 : last[4] / last[5]) * last[2] * 0.42]; return smoothPath([...L, nose, ...R.reverse()], true, 0.5);
  }).join("");
  const e = Math.max(3, k * 0.024); let s = `<path d="${shape(-e * 0.5)}" fill="${E.ink}" opacity="0.55"/><path d="${shape(0)}" fill="${M.run}"/><path d="${shape(e)}" fill="${M.deepD}"/><path d="${shape(e + w1 * 0.16)}" fill="${M.deep}" opacity="0.75"/>`;
  const g = surge(u); for (let i = 0; i < 7; i++) { const q = frac(i / 7 + t * 0.16 + hash(seed + i) * 0.1), a = Math.sin(Math.PI * q), [x, y] = c(q * g * 0.94), wd = lerp(w0, w1, q * g) * 0.2, X = x + (hash(seed + i * 9) - 0.5) * wd * 2; s += `<path d="M${f1(X - wd * 0.7)},${f1(y)}Q${f1(X)},${f1(y - e * 1.6)} ${f1(X + wd * 0.7)},${f1(y)}Q${f1(X)},${f1(y - e * 0.1)} ${f1(X - wd * 0.7)},${f1(y)}Z" fill="${M.runL}" opacity="${f1(a * 0.85)}"/>`; }
  return s;
}
trail.at = (st) => { const P = st.pts ?? [st.from, [lerp(st.from[0], st.to[0], 0.4) + (st.w1 ?? 90) * 0.5, lerp(st.from[1], st.to[1], 0.5)], st.to], [x, y] = curve(P)(surge(st.u ?? 1)); return { x, y }; };
