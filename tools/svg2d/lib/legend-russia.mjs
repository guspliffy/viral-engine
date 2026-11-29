// Legend (Baba Yaga and Vasilisa, Russia; Afanasyev's "Vasilisa the Fair"): the stepmother's log house inside, the birch and spruce forest path with the three riders,
// Baba Yaga's yard (the bone fence with skulls on the stakes, the gate with leg-bone posts, hand bolts and a mouth for a lock, the hut on chicken legs),
// Baba Yaga's house inside, a modern kitchen in a power cut; Baba Yaga (on foot or in her mortar), Vasilisa, the stepmother, two stepsisters,
// props: skull, skull lantern, the hands with no bodies, the doll, candle, oats + poppy sacks and heaps, ash.
// Design: Opus (29 Nov 2026, Jonny: Opus designs, Fable 5.2 reviews as creative head). Conventions as legend-korea.mjs: metres, X right, Y up, Z into the picture.
// Every frame: L.resetIds(); RUS.resetIds(); RUS.mood(m); then RUS.defs(), layers, RUS.grade(), RUS.vignette(). No Math.random, no clock.
// Colour: set colours x the mood's set light, cast x key light; light sources (candle, stove, the skulls' eyes) keep their own colour.
// The skulls' eyes are ONE acid ember colour everywhere (EYE): the fence, the gate, the lantern that burns the stepfamily.
//
// API (see each function's comment for its options)
//   MOOD { dusk, forest, yaga, inside, dawn, modern }; mood(m) | mood(a, b, u); defs(), grade(), vignette(), resetIds(), sil(svg)
//   forest(c, t, o) FOREST.cam.{wide, low, side}; rider(c, o, t)
//   yard(c, t, o) -> { back, fence, gate, skulls, hut, front } YARD.cam.{wide, gate (FRAME 0), fence, hut, sky}
//   izba(c, t, o) ROOM.cam.{wide, table, stove, low}; kitchen(c, t, o) KITCHEN.cam.{wide, low, candle}
//   yaga(c, st, t); vasilisa / stepmother / stepsister(c, st, t) (person rig from legend-korea: hold, reachTo, point, shock, sus, worry, walk, run, sit ...)
//   skull(x, y, k, o), lantern(x, y, k, o), eyeLight(x, y, r, a), hand(x, y, k, o), hands(c, o, t), doll(x, y, k, o), candle(x, y, k, o, t), mouthLock(x, y, k, o), ash(c, o, t), sack(c, o), heap(c, o)
import { W, H, INK, n, lerp, clamp, ease, hash, mix, P, PAL, defs as baseDefs, place, toScreen, limb, eye, headPath, talkMouth } from "./legend.mjs";

const NEAR = 0.3;
const vis = (c, Z) => Z - c.z > NEAR;
const pt = (p) => `${n(p.x)},${n(p.y)}`;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const LW = (k) => n(Math.min(3, Math.max(0.7, k * 0.011)));
const blob = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
const ring = (x, y, r, seed, wob = 0.07, N = 16, sq = 1) => blob(Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, rr = r * (1 + jit(seed + i, wob)); return { x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr * sq }; }));
const shp = (d, fill, lw = 1, extra = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round" ${extra}/>`;
const flat = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" stroke="none" ${extra}/>`;
const ln = (d, col, w, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ell = (x, y, rx, ry, fill, extra = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`;
function board(c, X, Y, Z, size = 1) { const p = P(c, X, Y, Z), k = p.s * size; return { p, k, lw: LW(k), x: (x) => p.x + x * k, y: (y) => p.y - y * k, pt: (x, y) => `${n(p.x + x * k)},${n(p.y - y * k)}` }; }
function hd(b, a, seed = 1, amp = 0.012, per = 0.3, close = true) {
  const out = [];
  a.forEach((A, i) => {
    if (!close && i === a.length - 1) { out.push(b.pt(A[0], A[1])); return; }
    const B = a[(i + 1) % a.length], len = Math.hypot(B[0] - A[0], B[1] - A[1]), kk = Math.max(1, Math.round(len / per));
    for (let j = 0; j < kk; j++) { const u = j / kk, id = seed * 131 + i * 17 + j, am = j ? amp : amp * 0.35; out.push(b.pt(lerp(A[0], B[0], u) + jit(id, am), lerp(A[1], B[1], u) + jit(id + 0.5, am))); }
  });
  return "M" + out.join(" L") + (close ? " Z" : "");
}
const rect = (b, x0, y0, x1, y1) => `M${b.pt(x0, y0)} L${b.pt(x1, y0)} L${b.pt(x1, y1)} L${b.pt(x0, y1)} Z`;
const wline = (y, seed, amp = 14, step = 120) => Array.from({ length: Math.ceil((W + 80) / step) + 1 }, (_, i) => ({ x: -40 + i * step, y: y + jit(seed * 37 + i, amp) }));
const band = (a, fill, extra = "") => `<path d="M-40,${H + 40} L${a.map(pt).join(" L")} L${W + 40},${H + 40} Z" fill="${fill}" ${extra}/>`;
function lightBlobs(x, y, radii, col, alphas, seed, sq = 1) { return radii.map((r, j) => flat(ring(x, y, r, seed + j * 31, 0.08, 18, sq), col, `opacity="${n(alphas[j])}" style="mix-blend-mode:screen"`)).join(""); }
// Catmull-Rom through [x, y] points
function spline(a, closed = true) {
  const N = a.length, g = (i) => closed ? a[(i + N) % N] : a[Math.max(0, Math.min(N - 1, i))];
  let d = `M${n(a[0][0])},${n(a[0][1])}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); d += ` C${n(p1[0] + (p2[0] - p0[0]) / 6)},${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)},${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])},${n(p2[1])}`; }
  return d + (closed ? " Z" : "");
}
// a point on the open Catmull-Rom curve through a, u 0..1
function crPt(a, u) {
  const N = a.length - 1, f = clamp(u) * N, i = Math.min(N - 1, Math.floor(f)), v = f - i, g = (j) => a[Math.max(0, Math.min(N, j))], p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
  return [0, 1].map((q) => 0.5 * (2 * p1[q] + (p2[q] - p0[q]) * v + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * v * v + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * v * v * v));
}
// a ribbon along centre points with a width at each
function ribbon(cs, ws) {
  const A = [], B = [];
  cs.forEach((p, i) => { const a = cs[Math.max(0, i - 1)], b = cs[Math.min(cs.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = ws[i] / 2; A.push([p[0] - dy / l * w, p[1] + dx / l * w]); B.push([p[0] + dy / l * w, p[1] - dx / l * w]); });
  return spline([...A, ...B.reverse()], true);
}
// a point and unit direction at fraction u along a polyline
function along(J, u) {
  const L = J.slice(1).map((q, i) => Math.hypot(q[0] - J[i][0], q[1] - J[i][1])), tot = L.reduce((a, b) => a + b, 0) || 1;
  let d = clamp(u) * tot, i = 0; while (i < L.length - 1 && d > L[i]) { d -= L[i]; i++; }
  const f = d / (L[i] || 1), dx = (J[i + 1][0] - J[i][0]) / (L[i] || 1), dy = (J[i + 1][1] - J[i][1]) / (L[i] || 1);
  return [lerp(J[i][0], J[i + 1][0], f), lerp(J[i][1], J[i + 1][1], f), dx, dy];
}
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mul = (a, b) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v * B[i] / 255).toString(16).padStart(2, "0")).join(""); };

// ---------------------------------------------------------------- colour: one mood (a name, a number, or two names and a fraction)
export const MOOD = { dusk: 0, forest: 1, yaga: 2, inside: 3, dawn: 4, modern: 5 };
const MD = [   // sky top -> horizon, far ridges, the light on sets and on the cast, grade tint, vignette
  { sky: ["#2c2350", "#6a3f6e", "#c4625e", "#f2a65a"], hill: ["#5a3e5e", "#3e2e4c", "#2a2038"], cloud: "#a65068", light: "#f4c6a6", set: "#c8968c", tint: "#ffdcc8", vig: "#160c20", fog: "#e8907a", sil: "#1a1024", star: 0.2, moon: 0, sun: 1, dark: 0.6 },
  { sky: ["#050a14", "#0a1a26", "#12303c", "#1e4448"], hill: ["#143232", "#0c2224", "#06161a"], cloud: "#16343a", light: "#a6c8c4", set: "#587c78", tint: "#cde6e0", vig: "#010608", fog: "#6a9a94", sil: "#040c0e", star: 0.7, moon: 1, sun: 0, dark: 1 },
  { sky: ["#03080a", "#08161a", "#0e2622", "#18382e"], hill: ["#10261e", "#0a1c16", "#04100c"], cloud: "#122a24", light: "#b0c4b4", set: "#56745a", tint: "#d8ecc8", vig: "#000604", fog: "#6a9a6a", sil: "#020806", star: 0.5, moon: 1, sun: 0, dark: 1 },
  { sky: ["#050a14", "#0a1a26", "#12303c", "#1e4448"], hill: ["#143232", "#0c2224", "#06161a"], cloud: "#16343a", light: "#ffd2a0", set: "#d89a66", tint: "#ffe2c0", vig: "#140804", fog: "#6a9a94", sil: "#160c08", star: 0.7, moon: 1, sun: 0, dark: 0.9 },
  { sky: ["#3c4a6e", "#8a8eae", "#e0b0a4", "#f6dcc0"], hill: ["#8a90a8", "#6a7290", "#4c5674"], cloud: "#f0d0c4", light: "#fbe8dc", set: "#e4d4ce", tint: "#fff0e6", vig: "#1c1a30", fog: "#f0dcd0", sil: "#262840", star: 0, moon: 0, sun: 0.7, dark: 0.3 },
  { sky: ["#06080e", "#0c1020", "#141a2e", "#1c2440"], hill: ["#141a2c", "#0e1222", "#080a16"], cloud: "#1a2038", light: "#ffd8ae", set: "#a89484", tint: "#ffe6d0", vig: "#06040a", fog: "#5a6a90", sil: "#08080e", star: 0, moon: 0, sun: 0, dark: 0.9 },
];
export const M = {};
let UID = 0;
export function resetIds() { UID = 0; }
const mixV = (a, b, u) => Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], u)) : typeof a === "number" ? lerp(a, b, u) : mix(a, b, u);
export function mood(m = 2, to = null, u = 0) {
  const ix = (v) => Math.max(0, Math.min(5, typeof v === "string" ? MOOD[v] : v));
  let a = ix(m), b, f;
  if (to != null) { b = ix(to); f = clamp(u); } else { f = a - Math.floor(a); a = Math.floor(a); b = Math.min(5, a + 1); }
  for (const k in MD[0]) M[k] = mixV(MD[a][k], MD[b][k], f);
  PAL.rus = { sky: [M.sky[0], M.sky[1], M.sky[2], M.sky[3], M.sky[3]], fog: M.hill[1], fogC: M.fog, hills: [M.hill[0], M.hill[1]], pag: [M.hill[1], M.hill[2]], moon: false, stars: false };
  return M;
}
mood(2);
const FIRE = "#ffb054", FIREL = "#ffe9a8", WARM = "#ffd09a", MOONC = "#f2f0dc";
const S_ = (col) => mul(col, M.set);
const T_ = (col, warm = 0) => mul(col, warm > 0 ? mix(M.light, WARM, warm) : M.light);
const W_ = (col, warm = 0) => mix(T_(col, warm), col, 0.5);   // white cloth keeps more of itself: it must never read as skin at dusk
export function defs() {
  const sc = hex(M.sil).map((v) => n(v / 255 * 100) / 100);
  return baseDefs("rus") + `<defs>
  <radialGradient id="vgr" cx="0.5" cy="0.5" r="0.8"><stop offset="0.5" stop-color="${M.vig}" stop-opacity="0"/><stop offset="1" stop-color="${M.vig}" stop-opacity="0.6"/></radialGradient>
  <radialGradient id="softr"><stop offset="0" stop-color="#05040c" stop-opacity="0.55"/><stop offset="1" stop-color="#05040c" stop-opacity="0"/></radialGradient>
  <filter id="silr" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 ${sc[0]} 0 0 0 0 ${sc[1]} 0 0 0 0 ${sc[2]} 0 0 0 1 0"/></filter>
</defs>`;
}
export const grade = () => `<rect width="${W}" height="${H}" fill="${mix("#ffffff", M.tint, 0.4)}" style="mix-blend-mode:multiply"/>`;
export const vignette = () => `<rect width="${W}" height="${H}" fill="url(#vgr)"/>`;
export const sil = (svg) => `<g filter="url(#silr)">${svg}</g>`;
const shadow = (p, w) => `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(w * p.s)}" ry="${n(w * 0.2 * p.s)}" fill="url(#softr)"/>`;

// ---------------------------------------------------------------- painted sky, far ridges, small set pieces
function skyBack(c, t, o = {}) {
  const hy = o.hy ?? P(c, 0, 0, 4000).y;
  let s = `<rect width="${W}" height="${H}" fill="${M.sky[0]}"/>`, moon = null;
  [0.3, 0.58, 0.82].forEach((f, i) => { s += band(wline(hy * f, 11 + i, 18, 150), M.sky[i + 1]); });
  if (M.star > 0.02) for (let i = 0; i < 80; i++) { const x = hash(i * 3.1) * W, y = hash(i * 7.7 + 2) * hy * 0.92, tw = 0.55 + 0.45 * Math.sin(t * (1 + hash(i) * 2) + i); s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(1 + hash(i + 0.4) * 1.9)}" fill="#e6eeff" opacity="${n(tw * (0.4 + 0.6 * hash(i + 9)) * M.star)}"/>`; }
  if (M.sun > 0.02 && o.sun !== false) { const [x, y, r] = o.sun || [W * 0.27, hy - 10, 120]; s += lightBlobs(x, y, [r * 4.2, r * 2.6, r * 1.6], M.sky[3], [0.16 * M.sun, 0.22 * M.sun, 0.3 * M.sun], 7) + flat(ring(x, y, r, 3, 0.015, 24), mix(M.sky[3], "#fff4d0", 0.7), `opacity="${n(M.sun)}"`); }
  if (M.moon > 0.02 && o.moon !== false) {
    const [x, y, r] = o.moon || [800, Math.max(150, hy * 0.26), 96]; moon = { x, y, r };
    s += `<g opacity="${n(M.moon)}">` + flat(ring(x, y, r * 2.9, 5, 0.06), MOONC, `opacity="0.07"`) + flat(ring(x, y, r * 1.75, 9, 0.06), MOONC, `opacity="0.13"`) + flat(ring(x, y, r, 3, 0.012, 24), MOONC) +
      flat(ring(x - r * 0.3, y - r * 0.2, r * 0.22, 4, 0.1, 10), "#e9dcc0") + flat(ring(x + r * 0.25, y + r * 0.3, r * 0.15, 6, 0.1, 10), "#e9dcc0") + flat(ring(x + r * 0.32, y - r * 0.42, r * 0.1, 8, 0.1, 8), "#e9dcc0") + `</g>`;
  }
  [[0.2, 0.5, 260], [0.72, 0.68, 340], [0.45, 0.22, 210]].forEach(([fx, fy, r], i) => { s += flat(ring(((fx * W + t * 4 * (i + 1)) % (W + 600)) - 100, hy * fy, r, 20 + i, 0.14, 14, 0.12), M.cloud, `opacity="0.55"`); });
  return { svg: s, hy, moon };
}
const ridge = (x, seed, amp) => amp * (0.5 + 0.3 * Math.sin(x * 0.004 + seed) + 0.2 * Math.sin(x * 0.011 + seed * 2.3) + 0.07 * Math.sin(x * 0.037 + seed * 5));
function ridgeD(c, base, seed, amp, par) {
  let d = `M-40,${H + 40} L-40,${n(base)}`;
  for (let x = -40; x <= W + 40; x += 36) d += ` L${x},${n(base - ridge(x + c.x * par, seed, amp) + jit(seed * 91 + x, 3))}`;
  return d + ` L${W + 40},${H + 40} Z`;
}
const mistBand = (y, a = 0.1, seed = 41) => lightBlobs(W / 2, y, [680, 460], M.fog, [a, a * 1.3], seed, 0.08);
const tuft = (x, y, r, seed, col) => [0, 1, 2, 3, 4].map((i) => ln(`M${n(x + (i - 2) * r * 0.16)},${n(y)} Q${n(x + (i - 2) * r * 0.3)},${n(y - r * 0.6)} ${n(x + (i - 2) * r * 0.55 + jit(seed + i, r * 0.2))},${n(y - r * (0.7 + hash(seed + i * 3) * 0.5))}`, col, Math.max(1.4, r * 0.07))).join("");

// ---------------------------------------------------------------- set colours (Russian folk palette: birch white, deep spruce, lubok red, gold trim)
const GC = { ground: "#4c4a36", groundD: "#2c2e22", path: "#8a7a5a", pathL: "#a8946c", moss: "#55643c", grass: "#6a6a42", grassD: "#3a4030",
  log: "#7a5232", logD: "#4a301e", logL: "#a8784a", logEnd: "#c49a68", logEndD: "#8a6640", roof: "#5e4c38", roofD: "#3a2e22", roofL: "#7e6a4c",
  carve: "#ece2cc", red: "#b8302c", redD: "#7e1e1c", gold: "#d8a840", birch: "#ece6da", birchS: "#b8b2a8", birchD: "#28241f", spruce: "#1e3a30", spruceD: "#122620", spruceL: "#305446",
  bone: "#e4dac2", boneS: "#a89c82", boneD: "#6e6450", rope: "#8a7450", leg: "#c8a040", legS: "#8e6e22", legD: "#6e4e12", feather: "#7a5a3e", featherS: "#4e3826", claw: "#2e2420",
  stove: "#e8dfcf", stoveS: "#b9ab95", stoveD: "#7e705e", floor: "#8a6440", floorD: "#5e4228", floorL: "#a47a50", plank: "#6e4e32", wall: "#80583a", cloth: "#d8ceb6",
  tile: "#c8ccd2", tileS: "#9aa0aa", counter: "#4a4e58", counterL: "#6a7080", fridge: "#d6d8dc", cabinet: "#7c8696", oats: "#d8c28a", oatsS: "#a8925a", poppy: "#2a2a34", sack: "#b8a47a", sackS: "#857250" };
const EYE = "#d8ff5c", EYEL = "#fbffd8", EYEG = "#a6e84a";   // the skulls' eyes: one acid ember colour everywhere (fence, gate, lantern)

// ---------------------------------------------------------------- trees
function birch(c, o, t = 0) {
  const Z = o.Z ?? 8; if (!vis(c, Z)) return "";
  const b = board(c, o.X ?? 0, 0, Z), h = o.h ?? 9, w0 = o.w ?? 0.2, sd = o.seed ?? 1, lean = o.lean ?? jit(sd * 3.3, 0.25);
  const pts = Array.from({ length: 9 }, (_, i) => { const u = i / 8; return [lean * u * u * 1.6 + Math.sin(u * 5 + sd) * 0.05, u * h]; });
  const L = [], R = []; pts.forEach(([x, y], i) => { const w = w0 * (1 - i / 8 * 0.72) / 2; L.push(b.pt(x - w, y)); R.push(b.pt(x + w, y)); });
  let s = `<path d="M${L.join(" L")} L${R.reverse().join(" L")} Z" fill="${S_(GC.birch)}" stroke="${INK}" stroke-width="${b.lw}" stroke-linejoin="round"/>`;
  s += `<path d="M${pts.map(([x, y], i) => b.pt(x + w0 * (1 - i / 8 * 0.72) * 0.22, y)).join(" L")}" stroke="${S_(GC.birchS)}" stroke-width="${n(w0 * 0.22 * b.k)}" fill="none" opacity="0.7"/>`;
  for (let i = 0; i < 16; i++) { const u = (i + hash(sd * 7 + i) * 0.7) / 16, y = u * h * 0.92, x = crPt(pts, u)[0], w = w0 * (1 - u * 0.72) / 2, a = jit(sd * 11 + i, 1), l = (0.25 + hash(sd + i * 2.1) * 0.55) * w * 2;
    s += `<path d="M${b.pt(x - w + (a > 0 ? 0 : w * 2 - l), y)} l${n(l * b.k)},${n(-0.012 * b.k)} l${n(-l * 0.1 * b.k)},${n(0.03 * b.k)} Z" fill="${S_(GC.birchD)}" stroke="${S_(GC.birchD)}" stroke-width="${n(Math.max(1, 0.025 * b.k))}"/>`; }
  for (let j = 0; j < 4; j++) { const u = 0.55 + j * 0.11, y = u * h, x = crPt(pts, u)[0], g = j % 2 ? 1 : -1, l = 0.9 + hash(sd + j) * 0.8;
    s += ln(`M${b.pt(x, y)} Q${b.pt(x + g * l * 0.5, y + 0.25)} ${b.pt(x + g * l, y + 0.6 + jit(sd + j, 0.2))}`, S_(GC.birchD), Math.max(1, 0.035 * b.k)); }
  return s;
}
function spruce(c, o) {
  const Z = o.Z ?? 10; if (!vis(c, Z)) return "";
  const b = board(c, o.X ?? 0, 0, Z), h = o.h ?? 12, r0 = o.r ?? h * 0.24, sd = o.seed ?? 1, col = o.col ?? S_(GC.spruce), colD = o.colD ?? S_(GC.spruceD);
  let s = `<path d="M${b.pt(-0.08, 0)} L${b.pt(-0.06, h * 0.3)} L${b.pt(0.06, h * 0.3)} L${b.pt(0.08, 0)} Z" fill="${S_(GC.logD)}"/>`;
  const tiers = 9;
  for (let i = 0; i < tiers; i++) {
    const u = i / tiers, y0 = h * (0.14 + u * 0.8), r = r0 * (1 - u * 0.92), a = [];
    a.push(b.pt(0, y0 + h * 0.16));
    for (let j = 0; j <= 8; j++) { const v = j / 8, x = lerp(-r, r, v), dy = (j % 2 ? 0.05 : -0.12) * h * 0.14 + jit(sd * 31 + i * 9 + j, 0.05); a.push(b.pt(x + jit(sd * 17 + i * 5 + j, r * 0.06), y0 - Math.abs(v - 0.5) * 0.18 * h * 0.12 + dy)); }
    s += `<path d="M${a.join(" L")} Z" fill="${i % 2 ? colD : col}" stroke="${INK}" stroke-width="${n(b.lw * 0.7)}" stroke-linejoin="round"/>`;
  }
  return s;
}
// a far wall of spruce tips, one flat band (no outline), par = parallax
function spruceWall(c, base, seed, amp, col, par = 0.2) {
  let d = `M-40,${H + 40} L-40,${n(base)}`;
  for (let x = -40, i = 0; x <= W + 60; x += 26, i++) { const tip = amp * (0.55 + 0.45 * hash(seed * 13 + Math.floor((x + c.x * par * 100) / 26))); d += ` L${n(x - 13)},${n(base - tip * 0.35)} L${n(x)},${n(base - tip)}`; }
  return `<path d="${d} L${W + 40},${H + 40} Z" fill="${col}"/>`;
}

// ---------------------------------------------------------------- the forest path (where the three riders pass)
//   forest(c, t, { riders: [{ col: "white" | "red" | "black", X, Z, ph (gallop phase), dir, size }], fog 0..1, sun: [x, y, r] | false, moon })
export const FOREST = { path: { X: 0, Z: 7 }, cam: { wide: { x: 0, y: 1.5, z: 0, h0: 1180 }, low: { x: -0.6, y: 0.55, z: 3.2, h0: 1300 }, side: { x: 0, y: 1.3, z: 0.5, h0: 1150 } } };
export function forest(c, t = 0, o = {}) {
  const sb = skyBack(c, t, { moon: o.moon, sun: o.sun }); let back = sb.svg; const hy = sb.hy;
  back += spruceWall(c, hy + 40, 3, 260, M.hill[0], 0.05) + mistBand(hy + 60, 0.12 * (o.fog ?? 1)) + spruceWall(c, hy + 110, 7, 380, M.hill[1], 0.1) + mistBand(hy + 150, 0.1 * (o.fog ?? 1), 47);
  // ground + the path curving away
  const gY = P(c, 0, 0, 60).y;
  back += `<path d="M-40,${n(gY)} L${W + 40},${n(gY)} L${W + 40},${H + 40} L-40,${H + 40} Z" fill="${S_(GC.ground)}"/>`;
  const pz = [3, 5, 8, 12, 18, 28, 45, 70], px = (z) => Math.sin(z * 0.09 + 0.6) * 1.4;
  const Lp = pz.map((z) => P(c, px(z) - lerp(1.1, 0.7, z / 70), 0, z)), Rp = pz.map((z) => P(c, px(z) + lerp(1.1, 0.7, z / 70), 0, z)).reverse();
  back += flat(`M${[...Lp, ...Rp].filter((q) => q.y > 0).map(pt).join(" L")} Z`, S_(GC.path));
  back += flat(`M${pz.map((z) => P(c, px(z) - 0.15, 0, z)).map(pt).join(" L")} L${pz.slice().reverse().map((z) => P(c, px(z) + 0.15, 0, z)).map(pt).join(" L")} Z`, S_(GC.pathL), `opacity="0.35"`);
  // trees, far to near, kept off the path
  const trees = [];
  for (let i = 0; i < 34; i++) { const z = 4 + hash(i * 5.1) * 40, side = i % 2 ? 1 : -1, x = px(z) + side * (1.8 + hash(i * 2.7) * 5.5); trees.push({ z, x, kind: hash(i * 9.3) < 0.55 ? "b" : "s", i }); }
  trees.sort((a, b) => b.z - a.z);
  const riders = (o.riders || []).slice().sort((a, b) => (b.Z ?? 7) - (a.Z ?? 7));
  let mid = "";
  for (const tr of trees) {
    while (riders.length && (riders[0].Z ?? 7) > tr.z) mid += rider(c, riders.shift(), t);
    mid += tr.kind === "b" ? birch(c, { X: tr.x, Z: tr.z, h: 8 + hash(tr.i) * 5, w: 0.18 + hash(tr.i * 3) * 0.1, seed: tr.i }, t) : spruce(c, { X: tr.x, Z: tr.z, h: 10 + hash(tr.i) * 7, seed: tr.i });
  }
  while (riders.length) mid += rider(c, riders.shift(), t);
  let front = mistBand(H * 0.78, 0.06 * (o.fog ?? 1), 61);
  for (let i = 0; i < 9; i++) { const x = hash(i * 4.4) * W, y = gY + (H - gY) * (0.3 + hash(i * 1.7) * 0.7); front += tuft(x, y, 30 + hash(i) * 40, i * 7, S_(GC.grassD)); }
  return { back: back + mid, front, hy };
}
// ---------------------------------------------------------------- a rider (white = day, red = the sun, black = the night): one flat profile silhouette,
// horse + rider + streaming cloak, no interior detail (Sandman-style shadow play). The board puts each against its own light:
// white on pre-dawn blue with a pale glow, red against a red sun disc, black against the moon (only its eye lit, EYE colour).
//   rider(c, { col, X, Y, Z, dir, ph (gallop phase), size, glow 0..1 }, t)
const RIDER = { white: { body: "#f2f0e8", glow: "#fff6e0" }, red: { body: "#c42e24", glow: "#ff9a50" }, black: { body: "#0a090e", glow: null } };
export function rider(c, o = {}, t = 0) {
  const Z = o.Z ?? 7; if (!vis(c, Z)) return "";
  const R0 = RIDER[o.col || "white"], col = R0.body, p = P(c, o.X ?? 0, o.Y ?? 0, Z), k = p.s / 100 * (o.size ?? 1), d = o.dir ?? 1, ph = (o.ph ?? t * 2.2) * Math.PI * 2, bob = Math.sin(ph * 2) * 4;
  const leg = (hx, hy, a, front) => { const sw = Math.sin(ph + a), lift = Math.max(0, Math.cos(ph + a));
    const knee = front ? [hx + 14 + sw * 26, hy + 44 - lift * 14] : [hx - 10 + sw * 22, hy + 40 - lift * 8], hock = front ? [knee[0] - 4 + sw * 6 - lift * 10, knee[1] + 38 - lift * 10] : [knee[0] - 16 + sw * 10, knee[1] + 26 - lift * 8], hoof = [hock[0] + (front ? 6 : 10) + sw * 8, hock[1] + 20 - lift * 12];
    return `<path d="${ribbon([[hx, hy], knee, hock, hoof], [front ? 24 : 30, 12, 8, 7])}" fill="${col}"/><path d="M${n(hoof[0] - 5)},${n(hoof[1] - 2)} l12,0 l-1,7 l-12,0 Z" fill="${col}"/>`; };
  let s = `<g transform="translate(0,${n(-bob)})">`;
  s += leg(-60, -112, Math.PI, false) + leg(40, -112, 0.4, true);
  // tail streaming
  s += `<path d="${spline([[-86, -132], [-120, -128 + Math.sin(ph) * 6], [-158, -112 + Math.sin(ph + 1) * 10], [-150, -104], [-118, -112], [-88, -118]])}" fill="${col}"/>`;
  // barrel + belly curve, arched neck, long head
  s += `<path d="${spline([[-88, -136], [-50, -148], [0, -146], [44, -144], [70, -150], [96, -188], [116, -214], [136, -206], [156, -176], [150, -168], [128, -184], [108, -160], [90, -128], [66, -106], [20, -98], [-30, -98], [-74, -108]])}" fill="${col}"/>`;
  s += `<path d="M112,-216 l-6,-16 l14,10 Z" fill="${col}"/>`;
  // mane flying
  s += `<path d="${spline([[70, -152], [84, -184], [104, -214], [96, -204], [78, -196], [62, -170]])}" fill="${col}"/>`;
  s += leg(-50, -112, 0, false) + leg(50, -112, Math.PI + 0.4, true);
  // the rider: upright, a tall pointed cap, a cloak ribbon streaming back
  const cw = Math.sin(t * 8 + (o.seed || 0)) * 8;
  s += `<path d="${spline([[-6, -206], [-60, -204 + cw * 0.3], [-130 + cw, -186], [-176 + cw, -170 + cw * 0.5], [-130 + cw, -176], [-60, -184], [-10, -176]])}" fill="${col}"/>`;
  s += `<path d="M-16,-146 L-12,-210 Q0,-220 14,-210 L18,-146 Z" fill="${col}"/><path d="${ribbon([[10, -200], [34, -176], [66, -180]], [11, 9, 7])}" fill="${col}"/><path d="${ribbon([[2, -150], [10, -124], [4, -108]], [12, 11, 9])}" fill="${col}"/>`;
  s += `<circle cx="2" cy="-226" r="12" fill="${col}"/><path d="M-10,-232 L2,-268 L14,-232 Z" fill="${col}"/>`;
  if (o.col === "black") s += `<circle cx="128" cy="-200" r="3.2" fill="${EYE}"/>` + lightBlobs(128, -200, [10, 5], EYEG, [0.3, 0.5], 3) + `<circle cx="8" cy="-228" r="2.2" fill="${EYE}"/>`;
  s += `</g>`;
  const glow = R0.glow && (o.glow ?? 1) > 0.02 ? lightBlobs(p.x, p.y - 160 * k, [260 * k, 150 * k], R0.glow, [0.12 * (o.glow ?? 1), 0.18 * (o.glow ?? 1)], 7) : "";
  return glow + `<g transform="translate(${n(p.x)},${n(p.y)}) scale(${(k * d).toFixed(4)},${k.toFixed(4)})">${s}</g>`;
}

// ---------------------------------------------------------------- skulls, the lantern, the hands, the doll, the candle, ash
// skull(x, y, k, { eyes 0..1, jaw 0..1, rot deg, glow 0..1 (halo), look -1..1 (the eye lights slide) })  k px per cm, origin = the skull's centre
export function skull(x, y, k, o = {}) {
  const e = clamp(o.eyes ?? 0), lw = n(Math.min(0.9, 2.4 / k)), ik = `stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"`, jaw = clamp(o.jaw ?? 0) * 3, lk = (o.look || 0) * 1.2;
  const bone = T_(GC.bone), boneS = T_(GC.boneS), boneD = T_(GC.boneD);
  let s = `<path d="M-8.4,1 Q-10.2,-4 -9,-8.6 Q-6,-13.6 0,-13.8 Q6,-13.6 9,-8.6 Q10.2,-4 8.4,1 Q7.6,3.4 5.6,4 L5.2,6.4 L-5.2,6.4 L-5.6,4 Q-7.6,3.4 -8.4,1 Z" fill="${bone}" ${ik}/>`;
  s += `<path d="M5.6,-12 Q9.4,-8 8.8,-1 Q8,2.6 5.6,4 L5.2,6.4 L3.4,6.4 Q6.6,0 5.6,-12 Z" fill="${boneS}" stroke="none" opacity="0.8"/><path d="M-6.6,-10.6 Q-3,-12.6 1,-12.2" stroke="${mix(bone, "#ffffff", 0.5)}" stroke-width="${n(lw * 1.4)}" fill="none" stroke-linecap="round"/>`;
  // sockets
  const sock = (g) => `<path d="M${g * 1.2},-3.6 Q${g * 1.4},-6.6 ${g * 4.2},-6.8 Q${g * 7},-6.4 ${g * 6.8},-3.4 Q${g * 6.2},-0.6 ${g * 3.8},-0.6 Q${g * 1.6},-0.8 ${g * 1.2},-3.6 Z"`;
  s += `${sock(-1)} fill="${boneD}" ${ik}/>${sock(1)} fill="${boneD}" ${ik}/>`;
  s += `<path d="M-1.2,1.4 L0,-1.2 L1.2,1.4 Q0,2.2 -1.2,1.4 Z" fill="${boneD}" ${ik}/>`;
  // teeth + jaw
  s += `<g transform="translate(0,${n(jaw)})"><path d="M-5.4,6.2 L5.4,6.2 L5,9.4 Q0,11 -5,9.4 Z" fill="${bone}" ${ik}/>${[-3.6, -1.2, 1.2, 3.6].map((xx) => `<path d="M${xx},6.4 L${xx},9.6" stroke="${boneD}" stroke-width="${n(lw * 0.8)}"/>`).join("")}</g>`;
  s += `<path d="M-5,4.4 L5,4.4 L5,6.4 L-5,6.4 Z" fill="${mix(bone, "#ffffff", 0.2)}" ${ik}/>${[-2.5, 0, 2.5].map((xx) => `<path d="M${xx},4.4 L${xx},6.4" stroke="${boneD}" stroke-width="${n(lw * 0.8)}"/>`).join("")}`;
  if (e > 0.01) {
    s += [-1, 1].map((g) => `<ellipse cx="${n(g * 4 + lk)}" cy="-3.6" rx="${n(2.3 * e)}" ry="${n(2 * e)}" fill="${EYE}" stroke="none"/><ellipse cx="${n(g * 4 + lk)}" cy="-3.8" rx="${n(1.1 * e)}" ry="${n(0.95 * e)}" fill="${EYEL}" stroke="none"/>`).join("");
    s += lightBlobs(0, -3.6, [16, 9, 5.4], EYEG, [0.3 * e * (o.glow ?? 1), 0.4 * e * (o.glow ?? 1), 0.45 * e], 77, 0.7);
  }
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(o.rot || 0)}) scale(${k.toFixed(3)})">${s}</g>`;
}
// the skull lantern: a skull on a forked stick. lantern(x, y, k, { eyes, glow, rot, len cm (stick below the skull) }) origin = the hand on the stick
export function lantern(x, y, k, o = {}) {
  const len = o.len ?? 40, lw = n(Math.min(0.9, 2.4 / k));
  const stick = `<path d="M-1.2,${len * 0.35} L-1,${-len} L-3.6,${-len - 6} M-1,${-len} L2.6,${-len - 7}" stroke="${INK}" stroke-width="${n(2.6 + lw)}" fill="none" stroke-linecap="round"/><path d="M-1.2,${len * 0.35} L-1,${-len} L-3.6,${-len - 6} M-1,${-len} L2.6,${-len - 7}" stroke="${T_(GC.logL)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(o.rot || 0)}) scale(${k.toFixed(3)})">${stick}</g>` + skull(x + Math.sin((o.rot || 0) * Math.PI / 180) * (len + 14) * k, y - Math.cos((o.rot || 0) * Math.PI / 180) * (len + 14) * k, k, { eyes: o.eyes ?? 1, glow: o.glow ?? 1.4, rot: o.rot, look: o.look });
}
// light the lantern throws on a scene (screen blend), a = 0..1
// two eye-beam cones from a skull at (x, y) toward angle ang (deg, 0 = right), length len px: what burns the stepfamily
export function beams(x, y, ang, len, a = 1, spread = 0.09) { const r = ang * Math.PI / 180; return [-1, 1].map((g) => { const r1 = r + g * 0.03 - spread, r2 = r + g * 0.03 + spread; return `<path d="M${n(x + g * 4)},${n(y)} L${n(x + Math.cos(r1) * len)},${n(y + Math.sin(r1) * len)} L${n(x + Math.cos(r2) * len)},${n(y + Math.sin(r2) * len)} Z" fill="${EYEG}" opacity="${n(0.12 * a)}" style="mix-blend-mode:screen"/>`; }).join(""); }
export const eyeLight = (x, y, r, a = 1, seed = 5) => lightBlobs(x, y, [r, r * 0.6, r * 0.32], EYEG, [0.1 * a, 0.14 * a, 0.2 * a], seed);
// a hand with no arm: long, pale, bony; tendons, knuckles, long yellowed nails; the wrist thins into dark smoke.
//   hand(x, y, k, { rot deg (0 = fingers up), grip 0..1, spread 0..1, fade 0..1 (smoke at the wrist), cuff 0|1 (a ragged white linen cuff with an empty dark opening),
//                   bony 0..1 (1 = Baba Yaga's claws; 0.4 = the servant / bolt hands: a pale HUMAN hand, short rounded nails), part "palm" | "fingers" (draw only that layer, to put a hand between), flip, t, skin })
export function hand(x, y, k, o = {}) {
  const g = clamp(o.grip ?? 0), sp = clamp(o.spread ?? 0.3), bony = clamp(o.bony ?? 1), part = o.part || "all", lw = n(Math.max(2 / k, Math.min(0.35, 5 / k)) * 100) / 100, ik = `stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"`, t = o.t ?? 0;
  const base = o.skin || "#e6e2d4", sk = W_(base), skS = W_(mix(base, "#5a5a6a", 0.4)), skL = mix(sk, "#ffffff", 0.35), vein = W_("#8a96a8"), nail = W_("#b8a67a"), nailD = W_("#6a5a3a");
  let s = "", fs = "";
  if (part !== "fingers" && o.cuff) s += `<path d="M-4.6,4 L-5.2,13 L-3.6,11.4 L-2.6,14.2 L-1.2,11.8 L0.2,14.6 L1.4,11.8 L2.8,14.2 L3.8,11.2 L5.4,13 L4.6,4 Z" fill="${W_("#f6f2ea")}" ${ik}/><ellipse cx="0" cy="12.6" rx="4.2" ry="1.3" fill="#0a0608"/>` + ln("M-3.6,6 L-3.8,11 M1,5.6 L1.2,11.4", W_("#cfc8d0"), 0.5);
  if (part !== "fingers" && !o.cuff && (o.fade ?? 1)) { const f = o.fade ?? 1;   // smoke where an arm should be
    for (let i = 0; i < 5; i++) { const a = []; for (let j = 0; j <= 8; j++) { const v = j / 8; a.push([jit(i * 7 + 1, 3) + Math.sin(v * 5 + t * 2.4 + i) * (1.5 + v * 4), 4 + v * (16 + i * 4)]); } s += ln(spline(a, false), "#06070c", 4.5 - i * 0.6, `opacity="${n(f * (0.55 - i * 0.08))}"`); }
    s += flat(ring(0, 9, 5.5, 13, 0.2, 12, 1.6), "#05060a", `opacity="${n(0.6 * f)}"`); }
  // wrist + back of the hand (palm faces away: we see tendons and knuckles)
  if (part !== "fingers") {
  s += `<path d="${spline([[-3.4, 7], [-3.8, 2], [-5.6, -3], [-6.8, -9], [-6.6, -14.6], [-3.4, -15.8], [0, -16.2], [3.4, -15.8], [6.4, -14.4], [6.8, -9], [5.4, -3], [3.6, 2], [3.2, 7]])}" fill="${sk}" ${ik}/>`;
  s += `<path d="M2.6,6 Q4.6,-2 6,-9 Q6.4,-13 5.6,-15" stroke="${skS}" stroke-width="1.6" fill="none" opacity="0.6"/>`;
  s += `<circle cx="3.2" cy="3.2" r="1.1" fill="${skS}" opacity="0.6"/>`;   // wrist bone
  s += [-4.6, -1.6, 1.6, 4.6].map((bx, i) => `<path d="M${n(bx * 0.25)},2 Q${n(bx * 0.7)},-6 ${n(bx)},-14.6" stroke="${skS}" stroke-width="0.55" fill="none" opacity="0.8"/>`).join("");
  s += `<path d="M-1.2,4 Q-2.6,-2 -1.4,-6 Q0.2,-9 -0.6,-12" stroke="${vein}" stroke-width="0.5" fill="none" opacity="0.7"/>`;
  if (bony < 0.7) s += ln("M-3,1 Q-3.6,-6 -3.4,-12 M2.4,1 Q3.2,-6 3.2,-12", skS, 0.6, `opacity="0.8"`);
  }
  // fingers: long bones, knuckle bumps, a long nail on each
  const fing = (bx, len, a0, wd) => {
    len *= lerp(0.86, 1, bony); wd *= lerp(1.3, 1, bony);
    const a = a0 * (0.55 + sp * 0.9), seg = [len * 0.44, len * 0.31, len * 0.25], cs = [g * 42, g * 60, g * 52];
    let px = bx, py = -14.6, ang = a; const J = [[px, py]];
    for (let j = 0; j < 3; j++) { ang += cs[j]; const r = ang * Math.PI / 180; px += Math.sin(r) * seg[j]; py -= Math.cos(r) * seg[j]; J.push([px, py]); }
    const ws = [wd, wd * 0.92, wd * 0.78, wd * 0.62];
    let f = `<path d="${ribbon(J, ws)}" fill="${sk}" ${ik}/>`;
    f += [1, 2].map((j) => `<ellipse cx="${n(J[j][0])}" cy="${n(J[j][1])}" rx="${n(ws[j] * 0.36)}" ry="${n(ws[j] * 0.26)}" fill="${skL}" stroke="none" opacity="0.55"/>`).join("");
    f += `<ellipse cx="${n(J[0][0])}" cy="${n(J[0][1] + 0.4)}" rx="${n(wd * 0.48)}" ry="${n(wd * 0.36)}" fill="${skL}" stroke="none" opacity="0.7"/>`;
    const tp = J[3], pv = J[2], dx = tp[0] - pv[0], dy = tp[1] - pv[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, nw = ws[3] * 0.48, nl = lerp(1.0, 3.4, bony);
    f += `<path d="M${n(tp[0] - ux * 1.6 + nx * nw)},${n(tp[1] - uy * 1.6 + ny * nw)} L${n(tp[0] + ux * nl)},${n(tp[1] + uy * nl)} L${n(tp[0] - ux * 1.6 - nx * nw)},${n(tp[1] - uy * 1.6 - ny * nw)} Z" fill="${nail}" stroke="${nailD}" stroke-width="${n(lw * 0.9)}" stroke-linejoin="round"/>`;
    return f;
  };
  fs += fing(-4.8, 16.5, -11, 2.5) + fing(-1.6, 20, -3.5, 2.7) + fing(1.6, 21, 3, 2.7) + fing(4.8, 17.5, 10, 2.4);
  // thumb, two bones
  const th = lerp(-52, -14, g) * (0.7 + sp * 0.5), T1 = [-6.2, -6], r1 = th * Math.PI / 180, T2 = [T1[0] + Math.sin(r1) * 8, T1[1] - Math.cos(r1) * 8], r2 = (th + 14 + g * 30) * Math.PI / 180, T3 = [T2[0] + Math.sin(r2) * 6.5, T2[1] - Math.cos(r2) * 6.5];
  fs += `<path d="${ribbon([T1, T2, T3], [3.2, 2.6, 2])}" fill="${sk}" ${ik}/>`;
  { const ux = (T3[0] - T2[0]) / 6.5, uy = (T3[1] - T2[1]) / 6.5; fs += `<path d="M${n(T3[0] - ux * 1.4 - uy * 0.9)},${n(T3[1] - uy * 1.4 + ux * 0.9)} L${n(T3[0] + ux * 3)},${n(T3[1] + uy * 3)} L${n(T3[0] - ux * 1.4 + uy * 0.9)},${n(T3[1] - uy * 1.4 - ux * 0.9)} Z" fill="${nail}" stroke="${nailD}" stroke-width="${n(lw * 0.9)}"/>`; }
  const body = part === "palm" ? s : part === "fingers" ? fs : s + fs;
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(o.rot || 0)}) scale(${n((o.flip ? -1 : 1) * k * 1000) / 1000},${k.toFixed(3)})">${body}</g>`;
}
// a forearm out of a hole (the gate bolts), screen px: from (x0, y0) to the wrist (x1, y1), k px per cm
export function forearm(x0, y0, x1, y1, k, o = {}) {
  const base = o.skin || "#e6e2d4", sk = W_(base), skS = W_(mix(base, "#5a5a6a", 0.4)), vein = W_("#8a96a8"), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
  const A = [x0, y0], M2 = [lerp(x0, x1, 0.45) + nx * 0.8 * k, lerp(y0, y1, 0.45) + ny * 0.8 * k], B = [x1, y1];
  return `<path d="${ribbon([A, M2, B], [9 * k, 8 * k, 6.4 * k])}" fill="${sk}" stroke="${INK}" stroke-width="${n(Math.max(1, 0.6 * k))}"/>` +
    `<path d="M${n(x0 + nx * 2.4 * k)},${n(y0 + ny * 2.4 * k)} Q${n(M2[0] + nx * 2.4 * k)},${n(M2[1] + ny * 2.4 * k)} ${n(x1 + nx * 2 * k)},${n(y1 + ny * 2 * k)}" stroke="${skS}" stroke-width="${n(2 * k)}" fill="none" opacity="0.55"/>` +
    `<path d="M${n(lerp(x0, x1, 0.15) - nx * 1 * k)},${n(lerp(y0, y1, 0.15) - ny * 1 * k)} Q${n(lerp(x0, x1, 0.5) - nx * 2 * k)},${n(lerp(y0, y1, 0.5) - ny * 2 * k)} ${n(lerp(x0, x1, 0.85) - nx * 0.6 * k)},${n(lerp(y0, y1, 0.85) - ny * 0.6 * k)}" stroke="${vein}" stroke-width="${n(0.5 * k)}" fill="none" opacity="0.8"/>`;
}
// a child's hand + white sleeve reaching in from off screen (FRAME 0), screen px; the hand points to (x1, y1)
export function girlArm(x0, y0, x1, y1, k, o = {}) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux, wr = [x1 - ux * 9 * k, y1 - uy * 9 * k], sk = W_("#f6dcc8", 1), skS = W_("#dcb09a", 1), sl = W_("#f6f2ea"), slS = W_("#cfcad8"), ik = `stroke="${INK}" stroke-width="${n(Math.max(1.2, 0.5 * k))}" stroke-linejoin="round"`;
  let s = `<path d="${ribbon([[x0, y0], [lerp(x0, wr[0], 0.5) + nx * 2 * k, lerp(y0, wr[1], 0.5) + ny * 2 * k], [wr[0] - ux * 5 * k, wr[1] - uy * 5 * k]], [30 * k, 22 * k, 14 * k])}" fill="${sl}" ${ik}/>`;
  s += `<path d="M${n(x0 + nx * 6 * k)},${n(y0 + ny * 6 * k)} Q${n(lerp(x0, wr[0], 0.5) + nx * 8 * k)},${n(lerp(y0, wr[1], 0.5) + ny * 8 * k)} ${n(wr[0] - ux * 6 * k + nx * 4 * k)},${n(wr[1] - uy * 6 * k + ny * 4 * k)}" stroke="${slS}" stroke-width="${n(3 * k)}" fill="none" opacity="0.7"/>`;
  const cuff = [wr[0] - ux * 6 * k, wr[1] - uy * 6 * k];
  s += `<path d="M${n(cuff[0] + nx * 7.4 * k)},${n(cuff[1] + ny * 7.4 * k)} L${n(cuff[0] - nx * 7.4 * k)},${n(cuff[1] - ny * 7.4 * k)} L${n(cuff[0] - nx * 7 * k + ux * 3 * k)},${n(cuff[1] - ny * 7 * k + uy * 3 * k)} L${n(cuff[0] + nx * 7 * k + ux * 3 * k)},${n(cuff[1] + ny * 7 * k + uy * 3 * k)} Z" fill="${T_(GC.red)}" ${ik}/>`;
  s += Array.from({ length: 5 }, (_, i) => { const u = (i + 0.5) / 5 * 2 - 1; return `<circle cx="${n(cuff[0] + nx * u * 6 * k + ux * 1.5 * k)}" cy="${n(cuff[1] + ny * u * 6 * k + uy * 1.5 * k)}" r="${n(0.8 * k)}" fill="${T_(GC.gold)}"/>`; }).join("");
  // small hand, fingers out and a little apart, about to touch
  const rot = Math.atan2(ux, -uy) * 180 / Math.PI;
  s += `<g transform="translate(${n(wr[0])},${n(wr[1])}) rotate(${n(rot)}) scale(${(k * 2.3).toFixed(3)})"><path d="${spline([[-4, 3], [-5, -3], [-4.6, -7], [0, -8], [4.6, -7], [5, -3], [4, 3]])}" fill="${sk}" stroke="${INK}" stroke-width="0.5"/>` +
    [[-3.6, -7, -12, 6.5], [-1.2, -7.6, -4, 8], [1.2, -7.6, 4, 8.4], [3.6, -7, 12, 7]].map(([bx, by, a, len]) => { const r = a * Math.PI / 180, e = [bx + Math.sin(r) * len, by - Math.cos(r) * len]; return `<path d="${ribbon([[bx, by], [lerp(bx, e[0], 0.5), lerp(by, e[1], 0.5)], e], [2.2, 2, 1.7])}" fill="${sk}" stroke="${INK}" stroke-width="0.45"/>`; }).join("") +
    `<path d="${ribbon([[-4.6, -1], [-8, -5], [-9.6, -9]], [2.6, 2.2, 1.8])}" fill="${sk}" stroke="${INK}" stroke-width="0.45"/><path d="M-2,-2 Q0,-3 2,-2" stroke="${skS}" stroke-width="0.4" fill="none"/></g>`;
  return s;
}
// the mother's little doll. doll(x, y, k, { talk 0..1, eyes 0..1 (a faint warm glow), rot }) origin = its base
export function doll(x, y, k, o = {}) {
  const lw = n(Math.min(0.8, 2 / k)), ik = `stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"`, tk = clamp(o.talk || 0);
  let s = `<path d="M-5,0 Q-5.6,-7 -3.6,-10.6 L3.6,-10.6 Q5.6,-7 5,0 Q0,1.4 -5,0 Z" fill="${T_(GC.red)}" ${ik}/><path d="M-3.4,-1 Q0,0 3.4,-1 L3,-8 L-3,-8 Z" fill="${T_("#f2e6c8")}" stroke="none"/>`;
  s += `<path d="M-3,-3.4 L3,-3.4 M-3,-5.4 L3,-5.4" stroke="${T_(GC.gold)}" stroke-width="0.7"/>`;
  s += `<ellipse cx="0" cy="-14" rx="3.6" ry="3.9" fill="${T_("#f2d6bc")}" ${ik}/>`;
  s += `<path d="M-4.2,-13 Q-4.6,-19.4 0,-19.6 Q4.6,-19.4 4.2,-13 Q4.4,-10.6 5.6,-9.6 L-5.6,-9.6 Q-4.4,-10.6 -4.2,-13 Q0,-17.6 -4.2,-13 Z" fill="${T_(GC.red)}" ${ik}/>`;
  s += `<circle cx="-1.3" cy="-14.2" r="0.55" fill="#1a1418"/><circle cx="1.3" cy="-14.2" r="0.55" fill="#1a1418"/><circle cx="-2.2" cy="-12.8" r="0.7" fill="#f08a96" opacity="0.6"/><circle cx="2.2" cy="-12.8" r="0.7" fill="#f08a96" opacity="0.6"/>`;
  s += tk > 0.12 ? `<ellipse cx="0" cy="-12.3" rx="0.9" ry="${n(0.3 + tk * 0.7)}" fill="#6a2030"/>` : `<path d="M-0.8,-12.4 Q0,-11.9 0.8,-12.4" stroke="#6a2030" stroke-width="0.4" fill="none"/>`;
  if (o.eyes) s += lightBlobs(0, -12, [14, 8], "#ffd08a", [0.12 * o.eyes, 0.18 * o.eyes], 21);
  return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(o.rot || 0)}) scale(${k.toFixed(3)})">${s}</g>`;
}
// a candle in a brass holder. candle(x, y, k, { lit 0..1, smoke 0..1 (a curl rising after it is snuffed), t, glow 0..1 }) origin = the base
export function candle(x, y, k, o = {}, t = 0) {
  const lit = clamp(o.lit ?? 1), lw = n(Math.min(0.8, 2 / k)), ik = `stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"`, fl = 1 + Math.sin(t * 13) * 0.06 + Math.sin(t * 29 + 1) * 0.04;
  let s = `<path d="M-5,0 Q-5.6,-1.6 -2.4,-2.2 L2.4,-2.2 Q5.6,-1.6 5,0 Z" fill="${T_("#b88a3a")}" ${ik}/><path d="M-1.6,-2.2 L-1.6,-16 Q0,-16.8 1.6,-16 L1.6,-2.2 Z" fill="${T_("#efe4c8")}" ${ik}/><path d="M0,-16.4 L0,-17.8" stroke="#2a2018" stroke-width="0.5"/>`;
  if (lit > 0.02) s += `<path d="M0,${n(-17 - 5.2 * fl * lit)} Q${n(1.7 * lit)},-18.6 0,-16.8 Q${n(-1.7 * lit)},-18.6 0,${n(-17 - 5.2 * fl * lit)} Z" fill="${FIREL}" stroke="none"/>` + lightBlobs(0, -18.6, [60 * (o.glow ?? 1), 30, 12], FIRE, [0.1 * lit, 0.16 * lit, 0.34 * lit], 3);
  if ((o.smoke || 0) > 0.01) { const u = clamp(o.smoke), a = []; for (let i = 0; i <= 10; i++) { const v = i / 10; a.push([Math.sin(v * 7 + t * 2) * 2.4 * v, -18 - v * 34 * u]); } s += ln(spline(a, false), "#cfd2dc", 0.9, `opacity="${n(0.6 * (1 - u * 0.5))}"`); }
  return `<g transform="translate(${n(x)},${n(y)}) scale(${k.toFixed(3)})">${s}</g>`;
}
// what is left by morning: a low grey heap with a few embers and one thin smoke thread. ash(c, { X, Z, a 0..1, seed, t })
export function ash(c, o = {}, t = 0) {
  const Z = o.Z ?? 5; if (!vis(c, Z)) return "";
  const p = P(c, o.X ?? 0, 0, Z), k = p.s / 100, a = clamp(o.a ?? 1), sd = o.seed ?? 1;
  let s = flat(ring(0, -3, 24, sd, 0.18, 14, 0.22), "#3a3634", `opacity="${n(a)}"`) + flat(ring(-3, -5, 15, sd + 5, 0.2, 12, 0.28), "#5e5a56", `opacity="${n(a)}"`) + flat(ring(4, -6, 8, sd + 9, 0.25, 10, 0.4), "#8a8680", `opacity="${n(a * 0.8)}"`);
  for (let i = 0; i < 6; i++) s += `<circle cx="${n(jit(sd * 7 + i, 16))}" cy="${n(-3 - hash(sd + i) * 5)}" r="${n(0.6 + hash(i * 3) * 0.6)}" fill="#ff8a3a" opacity="${n(a * (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))))}"/>`;
  const sm = []; for (let i = 0; i <= 10; i++) { const v = i / 10; sm.push([Math.sin(v * 6 + t * 1.3 + sd) * 4 * v, -6 - v * 70]); }
  s += ln(spline(sm, false), "#b4b4bc", 1.1, `opacity="${n(a * 0.45)}"`);
  return `<g transform="translate(${n(p.x)},${n(p.y)}) scale(${k.toFixed(4)})">${s}</g>`;
}
// a sack of oats (or poppy seed) and a sieve. sack(c, { X, Z, fill 0..1, kind "oats" | "poppy", tipped 0..1 })
export function sack(c, o = {}) {
  const Z = o.Z ?? 4; if (!vis(c, Z)) return "";
  const p = P(c, o.X ?? 0, 0, Z), k = p.s / 100, f = clamp(o.fill ?? 1), ik = `stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"`, hh = lerp(14, 44, f);
  let s = shadow({ x: 0, y: 0, s: 100 }, 0.3).replace(/cx="[^"]*" cy="[^"]*"/, 'cx="0" cy="0"');
  s += `<path d="M-18,0 Q-22,${n(-hh * 0.6)} -12,${n(-hh)} Q0,${n(-hh - 4)} 12,${n(-hh)} Q22,${n(-hh * 0.6)} 18,0 Q0,3 -18,0 Z" fill="${T_(GC.sack)}" ${ik}/><path d="M6,${n(-hh + 2)} Q14,${n(-hh * 0.5)} 10,-2" stroke="${T_(GC.sackS)}" stroke-width="0.8" fill="none"/>`;
  s += `<ellipse cx="0" cy="${n(-hh)}" rx="11" ry="3" fill="${o.kind === "poppy" ? GC.poppy : T_(GC.oats)}" ${ik}/>`;
  return `<g transform="translate(${n(p.x)},${n(p.y)}) scale(${k.toFixed(4)})">${s}</g>`;
}
// a grain heap on the floor (what the hands carry away): heap(c, { X, Z, a 0..1 size, kind })
export function heap(c, o = {}) {
  const Z = o.Z ?? 4; if (!vis(c, Z)) return ""; const p = P(c, o.X ?? 0, 0, Z), k = p.s / 100, a = clamp(o.a ?? 1); if (a < 0.02) return "";
  const col = o.kind === "poppy" ? "#2a2a34" : T_(GC.oats), colS = o.kind === "poppy" ? "#14141a" : T_(GC.oatsS);
  return `<g transform="translate(${n(p.x)},${n(p.y)}) scale(${n(k * a * 1000) / 1000})"><path d="M-30,0 Q-14,-16 0,-17 Q14,-16 30,0 Q0,4 -30,0 Z" fill="${col}" stroke="${INK}" stroke-width="0.7"/><path d="M4,-15 Q16,-10 24,-1" stroke="${colS}" stroke-width="1" fill="none"/>` +
    Array.from({ length: 14 }, (_, i) => `<circle cx="${n(jit(i * 3.3, 26))}" cy="${n(-2 - hash(i) * 10)}" r="0.8" fill="${colS}"/>`).join("") + `</g>`;
}

// ---------------------------------------------------------------- Baba Yaga's yard: the bone fence with skulls on the stakes, the gate (posts = leg bones,
// bolts = living hands, the lock = a mouth with teeth), the hut on chicken legs behind it
export const YARD = { fenceZ: 9, gate: { X: 0, hw: 0.58, h: 1.95 }, hut: { X: 1.4, Z: 16.5, w: 3.4, d: 2.8, wall: 2.3, legH: 4.2 },
  bolt: [{ X: -0.2, Y: 1.22, to: 0.16 }, { X: -0.22, Y: 0.62, to: 0.14 }], mouth: { X: 0.02, Y: 0.95 },
  cam: { wide: { x: 0.4, y: 1.9, z: 0, h0: 1420 }, gate: { x: 0.06, y: 1.08, z: 7.95, h0: 980 }, fence: { x: -2.2, y: 1.9, z: 5.6, h0: 1000 }, hut: { x: 0.2, y: 0.5, z: 7, h0: 1500 }, sky: { x: 0, y: 3, z: 2, h0: 1500 } } };
// a gate post: a femur standing on its knee end, the skull seated in the notch at the top (Fable's shape)
function femurPost(a, b, w, col, lw) {
  const h = a.y - b.y, X = (d) => n(a.x + d * w), Y = (u) => n(a.y - u * h);
  return `<path d="M${X(-1.5)},${Y(0)} Q${X(-1.7)},${Y(0.07)} ${X(-0.75)},${Y(0.1)} C${X(-0.5)},${Y(0.3)} ${X(-0.45)},${Y(0.7)} ${X(-0.7)},${Y(0.9)} Q${X(-1.6)},${Y(0.93)} ${X(-1.3)},${Y(0.985)} Q${X(-0.6)},${Y(1.03)} ${X(0)},${Y(0.975)} Q${X(0.6)},${Y(1.03)} ${X(1.3)},${Y(0.985)} Q${X(1.6)},${Y(0.93)} ${X(0.7)},${Y(0.9)} C${X(0.45)},${Y(0.7)} ${X(0.5)},${Y(0.3)} ${X(0.75)},${Y(0.1)} Q${X(1.7)},${Y(0.07)} ${X(1.5)},${Y(0)} Z" fill="${col}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"/>` +
    `<path d="M${X(0.3)},${Y(0.14)} C${X(0.18)},${Y(0.4)} ${X(0.2)},${Y(0.7)} ${X(0.36)},${Y(0.88)}" stroke="${mix(col, "#6a5a40", 0.45)}" stroke-width="${n(w * 0.22)}" fill="none" opacity="0.7"/>`;
}
function boneSeg(a, b, w, col, colS, lw) {   // a long bone between two screen points, knobbed ends
  const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, r = w * 0.9;
  const knob = (q, sgn) => `M${n(q.x + nx * r)},${n(q.y + ny * r)} a${n(r)},${n(r)} 0 1 ${sgn > 0 ? 1 : 0} ${n(-nx * r * 2)},${n(-ny * r * 2)}`;
  const shaft = `M${n(a.x + nx * w * 0.42 + dx / l * r * 0.6)},${n(a.y + ny * w * 0.42 + dy / l * r * 0.6)} L${n(b.x + nx * w * 0.42 - dx / l * r * 0.6)},${n(b.y + ny * w * 0.42 - dy / l * r * 0.6)} L${n(b.x - nx * w * 0.42 - dx / l * r * 0.6)},${n(b.y - ny * w * 0.42 - dy / l * r * 0.6)} L${n(a.x - nx * w * 0.42 + dx / l * r * 0.6)},${n(a.y - ny * w * 0.42 + dy / l * r * 0.6)} Z`;
  return `<path d="${shaft}" fill="${col}" stroke="${INK}" stroke-width="${lw}"/>` + [[a, 1], [b, -1]].map(([q, sg]) => `<circle cx="${n(q.x + nx * r * 0.5)}" cy="${n(q.y + ny * r * 0.5)}" r="${n(r * 0.62)}" fill="${col}" stroke="${INK}" stroke-width="${lw}"/><circle cx="${n(q.x - nx * r * 0.5)}" cy="${n(q.y - ny * r * 0.5)}" r="${n(r * 0.62)}" fill="${col}" stroke="${INK}" stroke-width="${lw}"/>`).join("") +
    `<path d="M${n(a.x - nx * w * 0.2 + dx / l * r)},${n(a.y - ny * w * 0.2 + dy / l * r)} L${n(b.x - nx * w * 0.2 - dx / l * r)},${n(b.y - ny * w * 0.2 - dy / l * r)}" stroke="${colS}" stroke-width="${n(w * 0.22)}" opacity="0.7"/>`;
}
// the mouth in the gate: lips in the wood, a row of sharp teeth. mouthLock(x, y, k, { open 0..1, t })
export function mouthLock(x, y, k, o = {}) {
  const op = clamp(o.open ?? 0), lw = n(Math.max(2 / k, Math.min(0.6, 5 / k))), ik = `stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"`, h = 0.4 + op * 6;
  const lip = S_(mix("#8a7458", "#ffffff", 0.15)), lipS = S_("#4e3e2c"), gum = "#5a2630", tooth = W_("#e2d4a4"), toothS = W_("#b0a070");
  let s = `<path d="M-12,0 Q-6,${n(-h - 3.4)} 0,${n(-h - 2.8)} Q6,${n(-h - 3.4)} 12,0 Q6,${n(h + 3.4)} 0,${n(h + 3)} Q-6,${n(h + 3.4)} -12,0 Z" fill="${lip}" ${ik}/>`;
  s += [-1, 1].map((g) => ln(`M${-10 * g},${n(g * -1)} Q-4,${n(g * (-h - 2))} 8,${n(g * (-h - 1.6))}`, lipS, 0.5, `opacity="0.6"`)).join("");
  s += `<path d="M-10,0 Q-5,${n(-h)} 0,${n(-h)} Q5,${n(-h)} 10,0 Q5,${n(h)} 0,${n(h)} Q-5,${n(h)} -10,0 Z" fill="${op > 0.05 ? "#12060a" : lipS}" stroke="${INK}" stroke-width="${n(lw * 0.8)}"/>`;
  if (op > 0.05) {
    s += `<path d="M-9,${n(-h * 0.2)} Q0,${n(-h - 0.4)} 9,${n(-h * 0.2)} Q0,${n(-h + 1.6)} -9,${n(-h * 0.2)} Z M-9,${n(h * 0.2)} Q0,${n(h + 0.4)} 9,${n(h * 0.2)} Q0,${n(h - 1.6)} -9,${n(h * 0.2)} Z" fill="${gum}"/>`;
    const row = (top) => Array.from({ length: 8 }, (_, i) => { const tx = -6.6 + i * 1.9 + jit(i * 3 + (top ? 1 : 7), 0.15), w = 1.7 + jit(i * 5, 0.2), ty = (top ? -1 : 1) * h * Math.cos((tx / 10) * 1.2) * 0.86, l = (1.8 + op * 1.2) * (1 - Math.abs(tx) / 13) + jit(i * 9, 0.25);
      return `<path d="M${n(tx - w / 2)},${n(ty)} L${n(tx + w / 2)},${n(ty)} L${n(tx + w / 2 - 0.1)},${n(ty + (top ? l : -l))} Q${n(tx)},${n(ty + (top ? l + 0.3 : -l - 0.3))} ${n(tx - w / 2 + 0.1)},${n(ty + (top ? l : -l))} Z" fill="${tooth}" stroke="${INK}" stroke-width="${n(lw * 0.5)}"/><path d="M${n(tx + w / 2 - 0.4)},${n(ty)} L${n(tx + w / 2 - 0.4)},${n(ty + (top ? l : -l) * 0.8)}" stroke="${toothS}" stroke-width="0.4"/>`; }).join("");
    s += row(true) + row(false);
  }
  return `<g transform="translate(${n(x)},${n(y)}) scale(${k.toFixed(3)})">${s}</g>`;
}
function hut(c, t, o) {
  const Hh = YARD.hut, turn = clamp(o.turn ?? 1), th = lerp(Math.PI + 0.55, 0.42, ease(turn)), cs = Math.cos(th), sn = Math.sin(th), step = o.step ?? 0, lift = Math.max(0, Math.sin(step * Math.PI * 2)) * clamp(o.walk ?? 0);
  const HX = Hh.X + (o.dx || 0), HZ = Hh.Z + (o.dz || 0), Y0 = Hh.legH + lift * 0.15, hw = Hh.w / 2, hd2 = Hh.d / 2, WH = Hh.wall;
  const W3 = (u, y, v) => P(c, HX + u * cs + v * sn, y, HZ - u * sn + v * cs);
  const cam = { x: c.x, z: c.z };
  const vis3 = (u, v, nu, nv) => { const nx = nu * cs + nv * sn, nz = -nu * sn + nv * cs, px = HX + u * cs + v * sn, pz = HZ - u * sn + v * cs; return (cam.x - px) * nx + (cam.z - pz) * nz > 0; };
  const k0 = W3(0, Y0, 0).s, lw = LW(k0), ik = `stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"`;
  let legs = "", body = "";
  // legs: feathered thigh, scaly yellow shank bent backwards, three front toes + a spur
  [-1, 1].forEach((g, li) => {
    const up = li === 0 ? lift : 0, fw = li === 0 ? Math.sin(step * Math.PI * 2) * 0.4 * clamp(o.walk ?? 0) : 0;
    const hip = W3(g * 0.78, Y0 + 0.1, 0), knee = W3(g * 0.9, Y0 * 0.52 + up * 0.5, 0.55 - fw * 0.5), ank = W3(g * 0.9, 0.22 + up, -0.1 - fw), s3 = knee.s;
    legs += limb([[hip.x, hip.y], [knee.x, knee.y]], n(0.5 * s3), T_(GC.feather), T_(GC.featherS));
    for (let f = 0; f < 6; f++) { const u = f / 6, q = { x: lerp(hip.x, knee.x, u), y: lerp(hip.y, knee.y, u) }; legs += `<path d="M${n(q.x - 0.24 * s3)},${n(q.y)} q${n(0.12 * s3)},${n(0.2 * s3)} ${n(0.24 * s3)},${n(0.06 * s3)} q${n(0.12 * s3)},${n(0.14 * s3)} ${n(0.24 * s3)},${n(-0.06 * s3)}" stroke="${T_(GC.featherS)}" stroke-width="${n(Math.max(1, 0.02 * s3))}" fill="none"/>`; }
    legs += limb([[knee.x, knee.y], [ank.x, ank.y]], n(0.2 * s3), T_(GC.leg), T_(GC.legS));
    for (let f = 1; f < 8; f++) { const u = f / 8, q = { x: lerp(knee.x, ank.x, u), y: lerp(knee.y, ank.y, u) }; legs += ln(`M${n(q.x - 0.09 * s3)},${n(q.y)} q${n(0.09 * s3)},${n(0.05 * s3)} ${n(0.18 * s3)},0`, T_(GC.legD), Math.max(1, 0.012 * s3)); }
    const toe = (du, dv, l) => { const tp = W3(g * 0.9 + du, 0.02 + up, -0.1 - fw + dv), mid = { x: lerp(ank.x, tp.x, 0.55), y: lerp(ank.y, tp.y, 0.55) - 0.06 * s3 };
      return limb([[ank.x, ank.y], [mid.x, mid.y], [tp.x, tp.y]], n(0.09 * s3), T_(GC.leg), null) + `<path d="M${n(tp.x)},${n(tp.y - 0.04 * s3)} l${n((tp.x - mid.x) * 0.5)},${n(0.08 * s3)} l${n(-0.04 * s3)},${n(-0.1 * s3)} Z" fill="${T_(GC.claw)}" stroke="${INK}" stroke-width="${lw}"/>`; };
    legs += toe(-0.38 * g, -0.55, 1) + toe(0, -0.75, 1) + toe(0.38 * g, -0.55, 1) + toe(0.05 * g, 0.4, 0.6);
  });
  // walls (logs), back faces culled
  const faces = [
    { u0: -hw, v0: -hd2, u1: hw, v1: -hd2, nu: 0, nv: -1, kind: "front" }, { u0: hw, v0: hd2, u1: -hw, v1: hd2, nu: 0, nv: 1, kind: "back" },
    { u0: hw, v0: -hd2, u1: hw, v1: hd2, nu: 1, nv: 0, kind: "side" }, { u0: -hw, v0: hd2, u1: -hw, v1: -hd2, nu: -1, nv: 0, kind: "side" }];
  const fz = (f) => { const p0 = W3((f.u0 + f.u1) / 2, Y0, (f.v0 + f.v1) / 2); return -p0.s; };
  const visF = faces.filter((f) => vis3((f.u0 + f.u1) / 2, (f.v0 + f.v1) / 2, f.nu, f.nv)).sort((a, b) => fz(a) - fz(b));
  for (const f of visF) {
    const A = W3(f.u0, Y0, f.v0), B = W3(f.u1, Y0, f.v1), Bt = W3(f.u1, Y0 + WH, f.v1), At = W3(f.u0, Y0 + WH, f.v0), shade = f.nu !== 0 ? 0.78 : 1;
    body += `<path d="M${pt(A)} L${pt(B)} L${pt(Bt)} L${pt(At)} Z" fill="${mix(S_(GC.log), "#000000", 1 - shade)}" ${ik}/>`;
    for (let i = 1; i < 9; i++) { const u = i / 9, a = { x: lerp(A.x, At.x, u), y: lerp(A.y, At.y, u) }, b = { x: lerp(B.x, Bt.x, u), y: lerp(B.y, Bt.y, u) }; body += ln(`M${pt(a)} L${pt(b)}`, S_(GC.logD), Math.max(1, 0.03 * k0)) + ln(`M${n(a.x)},${n(a.y - 0.07 * k0)} L${n(b.x)},${n(b.y - 0.07 * k0)}`, S_(GC.logL), Math.max(0.8, 0.018 * k0), `opacity="0.5"`); }
    for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9, e = { x: lerp(A.x, At.x, u), y: lerp(A.y, At.y, u) }; body += ell(e.x, e.y, 0.11 * A.s, 0.12 * A.s, S_(GC.logEnd), ik) + ell(e.x, e.y, 0.045 * A.s, 0.05 * A.s, S_(GC.logEndD)); }
    if (f.kind === "front") { // the door, carved trim
      const q = (u, y) => W3(lerp(f.u0, f.u1, u), Y0 + y, f.v0);
      const d0 = q(0.38, 0), d1 = q(0.62, 0), d2 = q(0.62, 1.7), d3 = q(0.38, 1.7);
      body += `<path d="M${pt(d0)} L${pt(d1)} L${pt(d2)} L${pt(d3)} Z" fill="${S_(GC.plank)}" ${ik}/>` + [0.46, 0.54].map((u) => ln(`M${pt(q(u, 0))} L${pt(q(u, 1.7))}`, S_(GC.logD), Math.max(1, 0.02 * k0))).join("");
      body += `<path d="M${pt(q(0.34, 1.7))} L${pt(q(0.5, 2.05))} L${pt(q(0.66, 1.7))}" fill="none" stroke="${S_(GC.carve)}" stroke-width="${n(0.07 * k0)}"/>`;
    }
    if (f.kind === "side") { // a small window with a carved frame (nalichnik), lit inside
      const q = (u, y) => { const uu = lerp(0, 1, u); return W3(lerp(f.u0, f.u1, uu), Y0 + y, lerp(f.v0, f.v1, uu)); };
      const w0 = q(0.36, 0.95), w1 = q(0.64, 0.95), w2 = q(0.64, 1.6), w3 = q(0.36, 1.6), gl = o.window ?? 0.7;
      body += `<path d="M${pt(q(0.3, 0.85))} L${pt(q(0.7, 0.85))} L${pt(q(0.7, 1.7))} L${pt(q(0.5, 1.98))} L${pt(q(0.3, 1.7))} Z" fill="${S_(GC.carve)}" ${ik}/>`;
      body += `<path d="M${pt(w0)} L${pt(w1)} L${pt(w2)} L${pt(w3)} Z" fill="${mix("#1a1208", FIRE, gl * 0.8)}" ${ik}/>` + ln(`M${pt(q(0.5, 0.95))} L${pt(q(0.5, 1.6))} M${pt(q(0.36, 1.28))} L${pt(q(0.64, 1.28))}`, S_(GC.logD), Math.max(1, 0.03 * k0));
      body += `<path d="M${pt(q(0.33, 1.72))} L${pt(q(0.5, 1.9))} L${pt(q(0.67, 1.72))}" fill="none" stroke="${S_(GC.red)}" stroke-width="${n(0.04 * k0)}"/>`;
      if (gl > 0.02) { const cc = q(0.5, 1.28); body += lightBlobs(cc.x, cc.y, [0.9 * k0, 0.45 * k0], FIRE, [0.08 * gl, 0.14 * gl], 33); }
    }
  }
  // the roof: a steep gable along the width, shingles, a carved horse head on the ridge
  const ov = 0.3, RY = Y0 + WH, RT = RY + 1.7;
  const r = { a: [-hw - ov, RY, -hd2 - ov], b: [hw + ov, RY, -hd2 - ov], c: [hw + ov, RT, 0], d: [-hw - ov, RT, 0], e: [hw + ov, RY, hd2 + ov], f: [-hw - ov, RY, hd2 + ov] };
  const R = (q) => W3(q[0], q[1], q[2]);
  const planes = [{ q: [r.a, r.b, r.c, r.d], nu: 0, nv: -1 }, { q: [r.e, r.f, r.d, r.c], nu: 0, nv: 1 }, { q: [r.b, r.e, r.c], nu: 1, nv: 0, gable: 1 }, { q: [r.f, r.a, r.d], nu: -1, nv: 0, gable: 1 }];
  let roof = "";
  for (const pl of planes) {
    const ctr = pl.q.reduce((s2, q) => [s2[0] + q[0] / pl.q.length, s2[1] + q[1] / pl.q.length, s2[2] + q[2] / pl.q.length], [0, 0, 0]);
    if (!vis3(ctr[0], ctr[2], pl.nu, pl.nv)) continue;
    const S2 = pl.q.map(R);
    roof += `<path d="M${S2.map(pt).join(" L")} Z" fill="${pl.gable ? S_(GC.log) : S_(GC.roof)}" ${ik}/>`;
    if (!pl.gable) for (let i = 1; i < 7; i++) { const u = i / 7, a = { x: lerp(S2[0].x, S2[3].x, u), y: lerp(S2[0].y, S2[3].y, u) }, b = { x: lerp(S2[1].x, S2[2].x, u), y: lerp(S2[1].y, S2[2].y, u) }; roof += ln(`M${pt(a)} L${pt(b)}`, S_(GC.roofD), Math.max(1, 0.025 * k0)); }
    else roof += ln(`M${pt(S2[0])} L${pt(S2[2])} L${pt(S2[1])}`, S_(GC.carve), Math.max(1.4, 0.06 * k0));
  }
  const hd = R([hw + ov + 0.1, RT + 0.05, 0]), hs = hd.s;
  roof += `<path d="M${n(hd.x)},${n(hd.y)} q${n(0.1 * hs)},${n(-0.5 * hs)} ${n(0.4 * hs)},${n(-0.55 * hs)} q${n(0.2 * hs)},${n(0.05 * hs)} ${n(0.1 * hs)},${n(0.25 * hs)} q${n(-0.12 * hs)},${n(0.02 * hs)} ${n(-0.18 * hs)},${n(0.3 * hs)} Z" fill="${S_(GC.logL)}" ${ik}/>`;
  const floorL = W3(-hw, Y0, 0), floorR = W3(hw, Y0, 0);
  return { svg: legs + body + roof, base: { x: (floorL.x + floorR.x) / 2, y: (floorL.y + floorR.y) / 2 }, k: k0 };
}
export function yard(c, t = 0, o = {}) {
  const sb = skyBack(c, t, { moon: o.moon }); let back = sb.svg;
  back += spruceWall(c, sb.hy + 30, 11, 300, M.hill[0], 0.05) + mistBand(sb.hy + 50, 0.12) + spruceWall(c, sb.hy + 100, 15, 460, M.hill[2], 0.1);
  const gY = P(c, 0, 0, 80).y;
  back += `<path d="M-40,${n(gY)} L${W + 40},${n(gY)} L${W + 40},${H + 40} L-40,${H + 40} Z" fill="${S_(GC.groundD)}"/>` + mistBand(P(c, 0, 0, 20).y, 0.08, 55);
  back += flat(ring(P(c, YARD.hut.X, 0, YARD.hut.Z).x, P(c, 0, 0, YARD.hut.Z).y, 2.6 * P(c, 0, 0, YARD.hut.Z).s, 3, 0.1, 18, 0.18), S_(GC.ground), `opacity="0.8"`);
  const h = o.hut === false ? null : hut(c, t, o);
  if (h) back += shadow({ x: P(c, YARD.hut.X, 0, YARD.hut.Z).x, y: P(c, YARD.hut.X, 0, YARD.hut.Z).y, s: P(c, 0, 0, YARD.hut.Z).s }, 2.2) + h.svg;
  // the fence: stakes outward from the gate, curving back
  const FZ = YARD.fenceZ, gw = YARD.gate.hw, posts = [], skulls = [], ex = clamp(o.eyes ?? 0);
  for (const g of [-1, 1]) for (let i = 0; i < 11; i++) { const x = g * (gw + 0.12 + i * 0.62), z = FZ + (i * 0.62) ** 2 * 0.045; posts.push({ x, z, i, g, hgt: 2.05 + jit(i * 7 + g * 3, 0.12) }); }
  posts.sort((a, b) => b.z - a.z);
  let fence = "";
  const rails = (pa, pb) => { if (!vis(c, pa.z) || !vis(c, pb.z)) return ""; let s2 = "";
    for (const y of [0.55, 1.3]) { const A = P(c, pa.x, y, pa.z), B = P(c, pb.x, y + jit(pa.i * 3 + y, 0.04), pb.z); s2 += boneSeg(A, B, 0.07 * A.s, S_(GC.bone), S_(GC.boneS), LW(A.s)); }
    for (let j = 1; j < 3; j++) { const u = j / 3, xx = lerp(pa.x, pb.x, u), zz = lerp(pa.z, pb.z, u), A = P(c, xx, 0.05, zz), B = P(c, xx + jit(pa.i * 5 + j, 0.04), 1.55 + jit(pa.i + j, 0.1), zz); s2 += boneSeg(A, B, 0.045 * A.s, S_(GC.bone), S_(GC.boneS), LW(A.s)); }
    return s2; };
  const byG = { "-1": posts.filter((q) => q.g < 0).sort((a, b) => a.i - b.i), "1": posts.filter((q) => q.g > 0).sort((a, b) => a.i - b.i) };
  const segs = []; for (const g of ["-1", "1"]) for (let i = 0; i < 10; i++) segs.push({ a: byG[g][i], b: byG[g][i + 1], z: (byG[g][i].z + byG[g][i + 1].z) / 2 });
  const items = [...posts.map((q) => ({ z: q.z, post: q })), ...segs.map((q) => ({ z: q.z + 0.01, seg: q }))].sort((a, b) => b.z - a.z);
  for (const it of items) {
    if (it.seg) { fence += rails(it.seg.a, it.seg.b); continue; }
    const q = it.post; if (!vis(c, q.z)) continue;
    const A = P(c, q.x, 0, q.z), B = P(c, q.x, q.hgt, q.z), s3 = A.s;
    fence += `<path d="M${n(A.x - 0.06 * s3)},${n(A.y)} L${n(B.x - 0.035 * s3)},${n(B.y + 0.12 * s3)} L${n(B.x)},${n(B.y)} L${n(B.x + 0.035 * s3)},${n(B.y + 0.12 * s3)} L${n(A.x + 0.06 * s3)},${n(A.y)} Z" fill="${S_(GC.logD)}" stroke="${INK}" stroke-width="${LW(s3)}"/>`;
    const rank = q.i * 2 + (q.g > 0 ? 1 : 0), lit = clamp(ex * 23 - rank), empty = o.empty != null && o.empty === rank;
    if (!empty) { const sp = P(c, q.x, q.hgt + 0.06, q.z); fence += skull(sp.x, sp.y, sp.s / 100 * 0.82, { eyes: lit * (o.flick ? 0.85 + 0.15 * Math.sin(t * 7 + rank) : 1), glow: o.glow ?? 1, jaw: o.jaw ? 0.3 + 0.3 * Math.sin(t * 5 + rank) : 0, look: o.look ?? 0, rot: jit(rank * 3.1, 7) }); skulls.push({ x: sp.x, y: sp.y, r: sp.s * 0.08, rank }); }
  }
  // the gate: two leg-bone posts with feet, two plank leaves, two hand bolts, the mouth lock
  let gate = "";
  if (vis(c, FZ)) {
    const op = clamp(o.open ?? 0), G = (x, y) => P(c, YARD.gate.X + x, y, FZ), s3 = G(0, 0).s, glw = LW(s3);
    for (const g of [-1, 1]) {
      const a = G(g * (gw + 0.05), 0.12), b = G(g * (gw + 0.05), YARD.gate.h + 0.35);
      gate += femurPost(a, b, 0.075 * s3, W_(GC.bone), glw);
      const tp = G(g * (gw + 0.05), YARD.gate.h + 0.47); gate += skull(tp.x, tp.y, s3 / 100 * 0.95, { eyes: clamp(ex * 23 + 0.5), glow: o.glow ?? 1.2, rot: g * -6, look: o.look ?? 0 }); skulls.push({ x: tp.x, y: tp.y, r: s3 * 0.08, rank: -1 });
    }
    for (const g of [-1, 1]) {
      const x0 = g * 0.02, x1 = g * lerp(gw - 0.02, 0.18, op), A = G(x0, 0.05), B = G(x1, 0.05), Bt = G(x1, YARD.gate.h), At = G(x0, YARD.gate.h);
      gate += `<path d="M${pt(A)} L${pt(B)} L${pt(Bt)} L${pt(At)} Z" fill="${S_("#8a7458")}" stroke="${INK}" stroke-width="${glw}"/>`;
      for (let j = 1; j < 5; j++) { const u = j / 5, xx = lerp(x0, x1, u), gw2 = (j === 2 ? 0.06 : 0.03) / 2, a = G(xx - gw2, 0.05), b = G(xx + gw2, YARD.gate.h);
        gate += `<rect x="${n(a.x)}" y="${n(b.y)}" width="${n(Math.abs(b.x - a.x))}" height="${n(a.y - b.y)}" fill="#07060a"/>` + ln(`M${n(a.x)},${n(a.y)} L${n(a.x)},${n(b.y)} M${n(b.x)},${n(a.y)} L${n(b.x)},${n(b.y)}`, EYEG, 2, `opacity="${n(0.5 * ex)}"`);
        if ((j === 2 && g < 0) || (j === 2 && g > 0) || (j === 4 && g < 0)) { const ey = 1.05 + hash(j * 7 + g) * 0.5, e1 = G(xx, ey), e2 = G(xx, ey - 0.045); if (ex > 0.02) gate += lightBlobs(e1.x, e1.y, [0.12 * s3, 0.06 * s3], EYEG, [0.25 * ex, 0.35 * ex], j) + `<ellipse cx="${n(e1.x)}" cy="${n(e1.y)}" rx="${n(0.011 * s3)}" ry="${n(0.009 * s3)}" fill="${EYE}"/><ellipse cx="${n(e2.x)}" cy="${n(e2.y)}" rx="${n(0.009 * s3)}" ry="${n(0.007 * s3)}" fill="${EYE}" opacity="0.8"/>`; } }
      for (const y of [0.35, 1.6]) gate += ln(`M${pt(G(x0, y))} L${pt(G(x1, y))}`, S_("#3a2e22"), Math.max(1.5, 0.06 * s3));
      for (let j = 0; j < 7; j++) gate += ln(`M${pt(G(lerp(x0, x1, hash(g * 9 + j)), 0.2 + hash(j * 3 + g) * 1.6))} l${n(0.05 * s3)},${n(0.11 * s3)}`, S_("#7a6650"), Math.max(0.8, 0.008 * s3), `opacity="0.6"`);
    }
    const ml = P(c, YARD.mouth.X, YARD.mouth.Y, FZ - 0.01); var bolts = [];
    if (op < 0.2) gate += mouthLock(ml.x, ml.y, ml.s / 100 * 1.5, { open: o.mouth ?? 0 });
    // bolts: a forearm out of a hole in the left leaf, its hand holding a peg on the right leaf
    (o.bolts ?? [{}, {}]).forEach((bo, i) => {
      if (op > 0.2) return; const BL = YARD.bolt[i], hole = P(c, BL.X, BL.Y, FZ - 0.01), peg = P(c, BL.to, BL.Y, FZ - 0.01), k = hole.s / 100;
      gate += ell(hole.x, hole.y, 5 * k, 6 * k, "#0a0608", `stroke="${INK}" stroke-width="${glw}"`) + ell(peg.x, peg.y + 1 * k, 3.4 * k, 3 * k, S_(GC.logL), `stroke="${INK}" stroke-width="${glw}"`);
      const turn = clamp(bo.turn ?? 0), grip = bo.grip ?? 0.85, wx = lerp(hole.x + 8 * k, peg.x - 7 * k, 0.5), wy = hole.y + 1 * k;
      gate += forearm(hole.x, hole.y, wx, wy - turn * 6 * k, k);
      const ho = { rot: lerp(90, 20, turn) + (bo.twitch ? Math.sin(t * 17) * 3 : 0), grip: lerp(grip, 0.25, turn), spread: turn * 0.8, fade: 0, bony: bo.bony ?? 0.4, t };
      const wr = { x: wx, y: wy - turn * 6 * k, k: k * 1.05 }; bolts.push(wr);
      gate += hand(wr.x, wr.y, wr.k, { ...ho, part: "palm" }) + (bo.between ? bo.between(wr) : "") + hand(wr.x, wr.y, wr.k, { ...ho, part: "fingers" });
    });
  }
  return { back, fence, gate, skulls, bolts: typeof bolts === "undefined" ? [] : bolts, hut: h, front: mistBand(H * 0.86, 0.05, 71) };
}

// ---------------------------------------------------------------- Baba Yaga: very tall, bony, hunched; hooked nose, iron teeth, wild grey hair under a rust headscarf
//   yaga(c, st, t) -> { svg, face {x, y, r}, mouth, hand (near), hand2, eye, p, k }
//   st: { X, Y, Z, dir 1 | -1, size, talk, grin 0..1 (iron teeth), blink, look, glint 0..1 (eyes glow), sniff 0..1 (nose up, eyes shut),
//         point 0..1, clap 0..1, reach 0..1 (bony hand out at you), recoil 0..1, lean 0..1 (head pushed forward), give 0..1 (holds the lantern out),
//         mortar 0..1 (rides in the mortar, pestle up, broom behind), broom 0..1 (broom in the far hand), sweep phase, wind 0..1 }
const YG = { skin: "#cfc6a2", skinS: "#9c9270", nail: "#4a3e2e", hair: "#d8d6ce", hairS: "#9a9890", scarf: "#8e3422", scarfS: "#5e2016", scarfP: "#c8a040",
  dress: "#3c4632", dressS: "#262e20", patch: "#6e4c2e", apron: "#7a7258", shawl: "#4e2a20", iris: "#e6d872", tooth: "#9aa6b2", toothL: "#eef4fa", wood: "#7a5634", woodD: "#4e3420", broom: "#9a8250" };
export function yaga(c, st = {}, t = 0) {
  const Z = st.Z ?? 5; if (!vis(c, Z)) return { svg: "", p: null };
  const C = {}; for (const k in YG) C[k] = T_(YG[k], st.warm ?? 0); C.skin = W_(YG.skin, st.warm ?? 0); C.skinS = W_(YG.skinS, st.warm ?? 0); C.hair = W_(YG.hair); C.iris = YG.iris;
  const p = P(c, st.X ?? 0, st.Y ?? 0, Z), k = p.s / 100 * (st.size ?? 1), d = (st.dir ?? 1) < 0 ? -1 : 1, ik = `stroke="${INK}" stroke-width="${n(Math.max(0.7, 2 / k))}" stroke-linejoin="round"`;
  const pt2 = (x, y) => `${n(x * d)},${n(y)}`;
  const lean = clamp(st.lean || 0), rec = clamp(st.recoil || 0), md = clamp(st.mortar || 0), wind = st.wind ?? md;
  const hx = 18 + lean * 14 - rec * 12, hy = -154 + lean * 8 - rec * 6, HK = 1.7;   // head centre (hunched forward)
  let s = "";
  // ---- lower body: a long ragged dress and bast shoes, or the mortar
  if (md < 0.5) {
    s += `<path d="M${pt2(-7, -2)} q${n(-6 * d)},-1 ${n(-10 * d)},-6 l${n(9 * d)},-2 Z M${pt2(8, -2)} q${n(9 * d)},0 ${n(14 * d)},-5 l${n(-11 * d)},-3 Z" fill="${T_("#8a7a5a")}" ${ik}/>`;
    const hem = Array.from({ length: 13 }, (_, i) => `L${pt2(lerp(26, -24, i / 12), -4 - (i % 2 ? 5 : 0) - hash(i * 3.3) * 4)}`).join(" ");
    s += `<path d="M${pt2(15, -96)} C${pt2(22, -60)} ${pt2(27, -30)} ${pt2(26, -4)} ${hem} C${pt2(-27, -30)} ${pt2(-24, -64)} ${pt2(-15, -96)} Z" fill="${C.dress}" ${ik}/>`;
    s += `<path d="M${pt2(-10, -90)} Q${pt2(-17, -50)} ${pt2(-20, -8)} M${pt2(2, -92)} Q${pt2(4, -50)} ${pt2(5, -6)}" stroke="${C.dressS}" stroke-width="0.8" fill="none"/>`;
    s += `<path d="M${pt2(4, -94)} L${pt2(19, -92)} Q${pt2(22, -55)} ${pt2(20, -30)} L${pt2(6, -32)} Q${pt2(8, -60)} ${pt2(4, -94)} Z" fill="${C.apron}" ${ik}/><path d="M${pt2(-16, -46)} l${n(9 * d)},-1 l1,9 l${n(-9 * d)},1 Z" fill="${C.patch}" ${ik}/><path d="M${pt2(-15, -45)} l${n(7 * d)},7" stroke="${INK}" stroke-width="0.5"/>`;
  }
  // ---- arms (bony), computed first so the far arm sits behind the body
  const L3 = (a, b, u) => a.map((q, i) => [lerp(q[0], b[i][0], u), lerp(q[1], b[i][1], u)]);
  const sh = [10 + lean * 8 - rec * 6, -126 + lean * 6], shF = [-6 + lean * 8 - rec * 6, -128 + lean * 6];
  let N = [sh, [17, -112], [22, -98]], F = [shF, [0, -114], [6, -100]];
  const pose = (A, B, u) => L3(A, B, clamp(u));
  if (st.point) N = pose(N, [sh, [34, -128], [56, -134]], st.point);
  if (st.reach) N = pose(N, [sh, [32, -122], [50, -118]], st.reach);
  if (st.give) N = pose(N, [sh, [30, -120], [44, -112]], st.give);
  if (st.clap) { N = pose(N, [sh, [26, -112], [30, -132]], st.clap); F = pose(F, [shF, [14, -114], [26, -132]], st.clap); }
  if (rec) { N = pose(N, [sh, [26, -150], [24, -178]], rec); F = pose(F, [shF, [-10, -152], [-4, -180]], rec); }
  if (md > 0.5) { N = [sh, [30, -140], [40, -150]]; F = [shF, [-14, -116], [-30, -104]]; }
  const armArt = (J, near) => { const J2 = J.map((q) => [q[0] * d, q[1]]), w = J2[2], e = J2[1], rot = Math.atan2(w[0] - e[0], -(w[1] - e[1])) * 180 / Math.PI;
    return limb(J2, 6.4, near ? C.dress : C.dressS, near ? C.dressS : null) + limb([e, w], 4.2, near ? C.skin : C.skinS, null) + hand(w[0], w[1], 0.9, { rot: rot + (near ? 0 : 0), grip: near ? (st.point ? 0.15 : st.give ? 0.85 : st.clap ? 0.1 : md > 0.5 ? 0.9 : 0.45) : (st.broom || md > 0.5 ? 0.9 : 0.5), spread: st.reach || rec ? 0.9 : 0.3, fade: 0, flip: d < 0 }); };
  // the broom (far hand) and the pestle (near hand, in the mortar)
  let behind = "", tools = "";
  if (st.broom || md > 0.5) { const w = F[2], sw = Math.sin((st.sweep ?? t * 1.6) * Math.PI * 2) * 6; const b0 = [w[0] - 20 + sw, w[1] + 70], b1 = [w[0] + 6, w[1] - 30];
    behind += ln(`M${pt2(b1[0], b1[1])} L${pt2(b0[0], b0[1])}`, C.woodD, 3.2) + `<path d="M${pt2(b0[0] - 3, b0[1] - 8)} L${pt2(b0[0] - 22 + sw, b0[1] + 18)} L${pt2(b0[0] + 16 + sw, b0[1] + 20)} L${pt2(b0[0] + 3, b0[1] - 8)} Z" fill="${C.broom}" ${ik}/>` + Array.from({ length: 6 }, (_, i) => ln(`M${pt2(b0[0], b0[1] - 4)} L${pt2(b0[0] - 18 + i * 6.6 + sw, b0[1] + 18)}`, T_("#6e5a34"), 0.7)).join(""); }
  if (md > 0.5) { const w = N[2]; tools += ln(`M${pt2(w[0] + 3, w[1] - 40)} L${pt2(w[0] - 4, w[1] + 46)}`, C.woodD, 5.6) + ln(`M${pt2(w[0] + 3, w[1] - 40)} L${pt2(w[0] - 4, w[1] + 46)}`, C.wood, 4) + `<ellipse cx="${n((w[0] + 4) * d)}" cy="${n(w[1] - 44)}" rx="5" ry="7" fill="${C.wood}" ${ik}/>`; }
  s = behind + s + armArt(F, false);
  // ---- hunched torso + shawl
  const tor = [[15, -96], [18, -114], [15 + lean * 8, -128 + lean * 6], [8 + lean * 10 - rec * 6, -136 + lean * 6], [-8, -146], [-20, -146], [-22, -128], [-18, -112], [-15, -96]];
  s += `<path d="${spline(tor.map((q) => [q[0] * d, q[1]]))}" fill="${C.dress}" ${ik}/>`;
  const fr = Array.from({ length: 9 }, (_, i) => `L${pt2(lerp(17, -18, i / 8), -110 - Math.abs(i - 4) * 3 - (i % 2) * 3)}`).join(" ");
  s += `<path d="M${pt2(10 + lean * 10, -144 + lean * 6)} Q${pt2(22 + lean * 8, -128)} ${pt2(17, -110)} ${fr} Q${pt2(-20, -128)} ${pt2(-6, -146)} Z" fill="${C.shawl}" ${ik}/>`;
  s += `<path d="M${pt2(-4, -144)} Q${pt2(2, -126)} ${pt2(0, -112)} M${pt2(-12, -134)} Q${pt2(-8, -122)} ${pt2(-10, -112)}" stroke="${mix(C.shawl, "#000000", 0.35)}" stroke-width="0.8" fill="none"/>`;
  // ---- the mortar (in front of the legs)
  if (md > 0.5) s += `<path d="M${pt2(-34, -96)} L${pt2(34, -96)} Q${pt2(30, -50)} ${pt2(20, -26)} Q${pt2(0, -20)} ${pt2(-20, -26)} Q${pt2(-30, -50)} ${pt2(-34, -96)} Z" fill="${C.wood}" ${ik}/><ellipse cx="0" cy="-96" rx="34" ry="6.4" fill="${C.woodD}" ${ik}/>` +
    [-20, -7, 7, 20].map((x) => ln(`M${pt2(x, -91)} Q${pt2(x * 0.95, -60)} ${pt2(x * 0.6, -26)}`, C.woodD, 0.9)).join("") + [-84, -44].map((y) => `<path d="M${pt2(-33 + (y + 96) * 0.12, y)} Q${pt2(0, y + 5)} ${pt2(33 - (y + 96) * 0.12, y)}" stroke="${T_("#3a3a40")}" stroke-width="3" fill="none"/>`).join("") +
    [0, 1, 2].map((i) => ln(`M${pt2(-30 - i * 4, -40 + i * 14)} Q${pt2(-70 - i * 10, -30 + i * 18)} ${pt2(-120 - i * 16, -36 + i * 24)}`, mix(C.broom, "#ffffff", 0.3), 1.6, `opacity="${n(0.5 - i * 0.12)}"`)).join("");
    [-16, -4, 8, 20].map((x) => ln(`M${pt2(x, -95)} L${pt2(x * 0.75, -6)}`, C.woodD, 0.9)).join("") + [-78, -30].map((y) => `<path d="M${pt2(-30 + (y + 100) * 0.08, y)} Q${pt2(0, y + 4)} ${pt2(30 - (y + 100) * 0.08, y)}" stroke="${T_("#3a3a40")}" stroke-width="3" fill="none"/>`).join("");
  // ---- head (3/4 to d): skull-thin face, long hooked nose, jutting chin, deep small eyes, iron teeth
  const blink = clamp(st.blink || 0), grin = clamp(st.grin || 0), talk = clamp(st.talk || 0), sniff = clamp(st.sniff || 0), lk = st.look ?? 0.6, gl = clamp(st.glint ?? 0);
  const hp = (x, y) => [(hx + x * HK) * d, hy + y * HK];
  const hpt = (x, y) => { const q = hp(x, y); return `${n(q[0])},${n(q[1])}`; };
  const sway = (i) => Math.sin(t * 3.2 + i * 1.7) * 1.6 * (0.4 + wind);
  const SP = (a, cl = true) => spline(a.map(([x, y]) => hp(x, y)), cl);
  let head = "";
  // long stringy grey hair hanging from under the scarf, behind the face and down over the shoulders
  head += Array.from({ length: 5 }, (_, i) => { const x0 = -12 + i * 0.8, y0 = -8 + i * 3, len = 14 + hash(i * 3.1) * 12, bx = -wind * 14 - 6 - hash(i) * 6;
    return ln(SP([[x0, y0], [x0 - 4 + sway(i) * 0.6, y0 + len * 0.35], [x0 + bx * 0.6 + sway(i + 2), y0 + len * 0.7], [x0 + bx + sway(i + 4), y0 + len]], false), INK, 4.2) + ln(SP([[x0, y0], [x0 - 4 + sway(i) * 0.6, y0 + len * 0.35], [x0 + bx * 0.6 + sway(i + 2), y0 + len * 0.7], [x0 + bx + sway(i + 4), y0 + len]], false), i % 2 ? C.hair : C.hairS, 3); }).join("");
  head += `<path d="${SP([[-5, 6], [-4, 18], [3, 20], [4, 9]])}" fill="${C.skinS}" ${ik}/>`;   // stringy neck
  head += ln(SP([[-2, 10], [-1, 18]], false), mix(C.skinS, "#000000", 0.25), 0.7) + ln(SP([[1, 11], [2, 19]], false), mix(C.skinS, "#000000", 0.25), 0.7);
  // the face: high bony brow, sunken cheek, a long jaw ending in a pointed chin that juts up
  const face = [[-9, -13], [-2, -15.5], [5, -14], [8.5, -10], [9.6, -6.5], [7.6, -3.5], [8, 2], [7, 7], [8.5, 11.5], [12.5, 14.6], [16, 15.2], [17.2, 18.4], [13, 21.6], [5, 20], [-2, 15], [-7, 8], [-9.6, 0]];
  head += `<path d="${SP(face)}" fill="${C.skin}" ${ik}/>`;
  head += `<path d="${SP([[-2, 1], [3, 2.4], [5.6, 6], [4, 10], [-0.6, 9], [-3.4, 5]])}" fill="${C.skinS}" stroke="none" opacity="0.65"/>`;   // sunken cheek
  head += `<path d="${SP([[-7.6, -11.4], [-2, -13.2], [4.6, -11.8], [5.6, -9.4], [-1.6, -10], [-7, -9]])}" fill="${mix(C.skin, "#ffffff", 0.18)}" stroke="none" opacity="0.6"/>`;   // brow light
  head += [-10.6, -8.6].map((y, i) => ln(SP([[-6 + i, y], [-1, y - 1 - i * 0.4], [4 - i, y]], false), C.skinS, 0.6)).join("");   // forehead lines
  // eyes: dark sockets, pale yellow irises with a pin pupil, heavy lids, bags under them
  const eyeAt = (x, y, w2, far) => { const q = hp(x, y), ww = w2 * HK, hh = ww * (far ? 0.7 : 0.95) * (1 - blink) * (1 - sniff), id = `ye${UID++}`;
    let e = (gl > 0.02 ? lightBlobs(q[0], q[1], [ww * 4.4, ww * 2.2], "#f0ff8a", [0.05 * gl, 0.08 * gl], far ? 3 : 4) : "") + `<ellipse cx="${n(q[0])}" cy="${n(q[1] + ww * 0.1)}" rx="${n(ww * 1.35)}" ry="${n(ww * 1.2)}" fill="${mix(C.skinS, "#1a1020", 0.3)}" opacity="0.75"/>`;
    e += ln(SP([[x - w2 * 1.1, y + w2 * 1.1], [x, y + w2 * 1.6], [x + w2 * 1.1, y + w2 * 1.0]], false), C.skinS, 0.6) + ln(SP([[x - w2 * 0.9, y + w2 * 1.7], [x + w2 * 0.2, y + w2 * 2.2], [x + w2 * 1.1, y + w2 * 1.7]], false), C.skinS, 0.5);
    if (hh < 0.35) return e + ln(`M${n(q[0] - ww)},${n(q[1])} Q${n(q[0])},${n(q[1] + 1)} ${n(q[0] + ww)},${n(q[1] - 0.2)}`, INK, 1);
    const shape = `M${n(q[0] - ww)},${n(q[1])} Q${n(q[0] - ww * 0.1)},${n(q[1] - hh * 1.3)} ${n(q[0] + ww)},${n(q[1] - hh * 0.2)} Q${n(q[0])},${n(q[1] + hh * 0.9)} ${n(q[0] - ww)},${n(q[1])} Z`, ix = q[0] + lk * ww * 0.35 * d, ir = Math.min(hh * 0.9, ww * 0.42);
    e += `<clipPath id="${id}"><path d="${shape}"/></clipPath><path d="${shape}" fill="#e8dfb8"/><g clip-path="url(#${id})"><circle cx="${n(ix)}" cy="${n(q[1] - hh * 0.15)}" r="${n(ir)}" fill="${C.iris}"/><circle cx="${n(ix)}" cy="${n(q[1] - hh * 0.15)}" r="${n(ir * 0.2)}" fill="#0c0806"/><circle cx="${n(ix + ir * 0.4)}" cy="${n(q[1] - hh * 0.15 - ir * 0.4)}" r="${n(ir * 0.25)}" fill="#ffffff"/></g>`;
    e += `<path d="M${n(q[0] - ww * 1.15)},${n(q[1] + 0.2)} Q${n(q[0] - ww * 0.1)},${n(q[1] - hh * 1.45)} ${n(q[0] + ww * 1.15)},${n(q[1] - hh * 0.3)}" stroke="${INK}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
    return e; };
  head += eyeAt(-3.6, -6, 1.3, true) + eyeAt(3.4, -6.4, 3.0, false);
  // bushy white brows angled down to the nose (menace), tufts
  head += [[-7, -8.8, -3.6, -10.8, -1.2, -9], [0, -11.6, 3.6, -14.4, 7.2, -11.2]].map(([a, b, c2, e, f, g2], i) => `<path d="${SP([[a, b], [c2, e - 1.4], [f, g2], [c2 + 0.4, e + 0.8]])}" fill="${C.hair}" stroke="${INK}" stroke-width="0.5"/>` + [0, 1, 2].map((j) => ln(SP([[lerp(a, f, j / 2), lerp(b, g2, j / 2) - 0.6], [lerp(a, f, j / 2) + 0.8, lerp(b, g2, j / 2) - 2.6 - hash(i * 5 + j) * 1.4]], false), C.hair, 0.7)).join("")).join("");
  // the nose: long, bony bridge, hooked tip hanging toward the chin, a wart
  const nu = sniff * -3.5;
  head += `<path d="${SP([[7, -6.5], [11, -6], [16, -2], [19.5, 4], [20, 9.6], [17.4, 13.4 + nu], [15.2, 11.8], [15.6, 8.6], [13, 8.2], [10.4, 9.2], [8.6, 6], [7.4, 0]])}" fill="${C.skin}" ${ik}/>`;
  head += ln(SP([[9, -5], [14, -1.4], [17.6, 4.4]], false), mix(C.skin, "#ffffff", 0.3), 1, `opacity="0.7"`) + `<path d="${SP([[13.4, 8.8], [15, 8.4], [15.4, 9.8], [14, 10.2]])}" fill="#2a1a16" stroke="none"/>`;
  head += `<circle cx="${n(hp(13.4, -2.2)[0])}" cy="${n(hp(13.4, -2.2)[1])}" r="${n(1.15 * HK)}" fill="${C.skinS}" stroke="${INK}" stroke-width="0.5"/>` + ln(SP([[9, 6], [7.4, 9.4], [6.4, 11.6]], false), C.skinS, 0.7);
  // mouth: sunken lips; the grin shows a row of iron teeth
  const m0 = hp(-1, 11.6), m1 = hp(12.6, 13.2), mo = Math.max(talk * 3, grin * 4.2), IRON = YG.tooth, IRONL = "#eef4fa";
  if (mo > 0.4) { const mid = [(m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2];
    head += `<path d="M${n(m0[0])},${n(m0[1])} Q${n(mid[0])},${n(mid[1] - 1.6 - grin * 1.6)} ${n(m1[0])},${n(m1[1] - grin * 2)} Q${n(mid[0] + d * 1)},${n(mid[1] + mo * HK)} ${n(m0[0])},${n(m0[1])} Z" fill="#140606" ${ik}/>`;
    const tooth = (u, top, j) => { const x = lerp(m0[0], m1[0], u), y0 = lerp(m0[1], m1[1] - grin * 2, u) + (top ? -0.4 - Math.sin(u * Math.PI) * 1.2 * grin : mo * HK * 0.55 * Math.sin(u * Math.PI)), h = (top ? 3.2 : 2.4) + (j % 2 ? 0.5 : -0.5), sg = top ? 1 : -1;
      return `<path d="M${n(x - 1.05)},${n(y0)} L${n(x + 1.05)},${n(y0)} L${n(x + 0.8)},${n(y0 + sg * h)} L${n(x - 0.8)},${n(y0 + sg * h)} Z" fill="${IRON}" stroke="${INK}" stroke-width="0.4"/><path d="M${n(x - 0.5)},${n(y0 + sg * 0.3)} L${n(x - 0.4)},${n(y0 + sg * h * 0.8)}" stroke="${IRONL}" stroke-width="0.6"/>`; };
    head += Array.from({ length: 6 }, (_, i) => tooth(0.18 + i * 0.13, true, i)).join("") + (grin > 0.3 ? Array.from({ length: 5 }, (_, i) => tooth(0.245 + i * 0.13, false, i + 1)).join("") : ""); }
  else head += ln(`M${n(m0[0])},${n(m0[1])} Q${n((m0[0] + m1[0]) / 2)},${n(m0[1] + 0.9)} ${n(m1[0])},${n(m1[1] - 0.4)}`, INK, 1) + ln(SP([[1, 14], [6, 15.6], [11, 15]], false), C.skinS, 0.6);
  head += `<circle cx="${n(hp(14.6, 18.4)[0])}" cy="${n(hp(14.6, 18.4)[1])}" r="${n(0.8 * HK)}" fill="${C.skinS}"/>` + ln(SP([[14.6, 18.4], [15.6, 20.6]], false), C.hair, 0.5) + ln(SP([[14.8, 18.4], [11, 17.8]], false), C.hair, 0.5);
  // the headscarf: rust cloth wrapped over the crown, framing the face, folds, a small gold pattern; knotted at the nape, tails in the wind
  head += `<path d="${SP([[-12, 6], [-16, -8], [-13, -21], [-4, -26], [3, -25.4], [9, -20.6], [11.4, -12.4], [8.4, -13.4], [4, -17.2], [0.4, -14.2], [-4, -13.8], [-8.4, -11.8], [-10.2, -5], [-9.8, 2]])}" fill="${C.scarf}" ${ik}/>`;
  head += ln(SP([[-1, -22.6], [-5, -16], [-9, -8]], false), C.scarfS, 0.8) + ln(SP([[5, -20], [3, -16.4], [1, -14.4]], false), C.scarfS, 0.8) + ln(SP([[-11, -16], [-12.4, -6], [-11, 3]], false), C.scarfS, 0.8);
  head += [[-6, -18], [0, -20.6], [-10, -11], [5, -17], [-3, -14.6], [-11.6, -2], [3, -15.6]].map(([x, y], i) => { const q = hp(x, y); return `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="0.9" fill="${C.scarfP}"/>` + (i % 2 ? `<circle cx="${n(q[0] + 1.2)}" cy="${n(q[1] + 0.8)}" r="0.45" fill="${C.scarfP}"/>` : ""); }).join("");
  head += ln(SP([[-8.4, -11.4], [-2, -13.6], [7.4, -12.8]], false), mix(C.scarf, "#ffffff", 0.2), 1.2);
  const kn = hp(-12.6, 2), tw = wind * 8;
  head += `<path d="M${n(kn[0])},${n(kn[1])} q${n(-d * (8 + tw))},${n(4 - tw * 0.4)} ${n(-d * (17 + tw * 1.6))},${n(13 + sway(2) - tw)} l${n(d * 4)},2.4 q${n(d * 6)},-6 ${n(d * 13 + d * tw)},${n(-11 + tw * 0.3)} Z" fill="${C.scarf}" ${ik}/>` +
    `<path d="M${n(kn[0])},${n(kn[1])} q${n(-d * (5 + tw))},${n(7 - tw * 0.3)} ${n(-d * (9 + tw * 1.3))},${n(17 + sway(5) - tw * 0.6)} l${n(d * 4)},1 q${n(d * 3)},-8 ${n(d * 5 + d * tw * 0.5)},${n(-17 + tw * 0.3)} Z" fill="${C.scarfS}" ${ik}/><circle cx="${n(kn[0])}" cy="${n(kn[1])}" r="2.6" fill="${C.scarfS}" ${ik}/>`;
  // grey strands escaping at the brow, over the scarf edge
  head += Array.from({ length: 6 }, (_, i) => ln(SP([[-7.6 + i * 1.6, -12.8], [-8.6 + i * 1.6 + sway(i) * 0.4, -10.6 + hash(i * 5)], [-9.8 + i * 1.4 + sway(i + 1) * 0.6, -8.6 + hash(i * 7) * 1.4]], false), C.hair, 0.8)).join("");
  s += head + tools + armArt(N, true);
  const scr = (x, y) => ({ x: p.x + x * k, y: p.y + y * k }), hc = hp(2, -2), em = hp(5.2, -4), mm = hp(7, 10);
  return { svg: `<g class="ol" transform="translate(${n(p.x)},${n(p.y)}) rotate(${md > 0.5 ? -18 * d : 0}) scale(${k.toFixed(4)})">${s}</g>`, p, k, face: { ...scr(hc[0], hc[1]), r: 22 * HK * k }, eye: scr(em[0], em[1]), mouth: scr(mm[0], mm[1]), hand: scr(N[2][0] * d, N[2][1]), hand2: scr(F[2][0] * d, F[2][1]) };
}

// ---------------------------------------------------------------- inside a log house (izba): the stepmother's (warm, a tablecloth, one candle) or Baba Yaga's
// (dark, bones on hooks, herbs, the mortar in the corner, the oats). Camera inside looking at the back wall (Z = ROOM.z).
//   izba(c, t, { yaga 0|1, stove 0..1 (fire in the stove mouth), candle 0..1 (lit), smoke 0..1, cloth 0|1, window 0..1 (moon outside), moon }) -> { back, front, candle {x, y, k}, table {x, y}, stoveTop {x, y} }
export const ROOM = { z: 6, x0: -3, x1: 3, ceil: 2.7, stove: { x0: -3, x1: -1.3, z0: 4.1, top: 1.9 }, table: { X: 0.7, Z: 4.3, w: 1.6, d: 0.9, h: 0.78 }, window: { x0: 1.25, x1: 1.95, y0: 1.2, y1: 1.85 }, bench: { y: 0.46, d: 0.4 },
  cam: { wide: { x: 0, y: 1.45, z: 0.2, h0: 1160 }, table: { x: 0.6, y: 1.25, z: 2.6, h0: 1000 }, stove: { x: -1.4, y: 1.5, z: 1.4, h0: 1080 }, low: { x: 0.2, y: 0.7, z: 1.2, h0: 1250 } } };
export function izba(c, t = 0, o = {}) {
  const R = ROOM, yg = o.yaga ? 1 : 0, Pw = (x, y, z) => P(c, x, y, z), k6 = Pw(0, 0, R.z).s, lw = LW(k6), ik = `stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"`;
  const logC = yg ? mix(S_(GC.log), "#1c1a14", 0.35) : S_(GC.log), logD = S_(GC.logD);
  let back = `<rect width="${W}" height="${H}" fill="${mix(logC, "#000000", 0.5)}"/>`;
  // side walls, floor, ceiling as quads from the camera plane to the back wall
  const z0 = c.z + 0.35, q = (a) => `M${a.map(pt).join(" L")} Z`;
  const BL = Pw(R.x0, 0, R.z), BR = Pw(R.x1, 0, R.z), TL = Pw(R.x0, R.ceil, R.z), TR = Pw(R.x1, R.ceil, R.z);
  back += flat(q([Pw(R.x0, R.ceil, z0), TL, BL, Pw(R.x0, 0, z0)]), mix(logC, "#000000", 0.22));
  back += flat(q([Pw(R.x1, R.ceil, z0), TR, BR, Pw(R.x1, 0, z0)]), mix(logC, "#000000", 0.3));
  back += flat(q([Pw(R.x0, 0, z0), BL, BR, Pw(R.x1, 0, z0)]), S_(GC.floor));
  for (let i = 0; i <= 12; i++) { const x = lerp(R.x0, R.x1, i / 12); back += ln(`M${pt(Pw(x, 0, z0))} L${pt(Pw(x, 0, R.z))}`, S_(GC.floorD), Math.max(1, 0.012 * k6)); }
  back += flat(q([Pw(R.x0, R.ceil, z0), TL, TR, Pw(R.x1, R.ceil, z0)]), mix(logC, "#000000", 0.45));
  for (const zz of [1.6, 3, 4.5]) back += ln(`M${pt(Pw(R.x0, R.ceil, zz))} L${pt(Pw(R.x1, R.ceil, zz))}`, logD, Math.max(3, 0.16 * Pw(0, 0, zz).s));
  // logs on the side walls (lines converging) and the back wall
  for (let i = 1; i < 11; i++) { const y = R.ceil * i / 11; for (const x of [R.x0, R.x1]) back += ln(`M${pt(Pw(x, y, z0))} L${pt(Pw(x, y, R.z))}`, logD, Math.max(1, 0.02 * k6)); }
  back += flat(q([TL, TR, BR, BL]), logC);
  for (let i = 1; i < 11; i++) { const y = R.ceil * i / 11; back += ln(`M${pt(Pw(R.x0, y, R.z))} L${pt(Pw(R.x1, y, R.z))}`, logD, Math.max(1, 0.03 * k6)) + ln(`M${pt(Pw(R.x0, y - 0.06, R.z))} L${pt(Pw(R.x1, y - 0.06, R.z))}`, S_(GC.logL), Math.max(0.8, 0.012 * k6), `opacity="0.4"`); }
  // the window: carved frame, night outside
  const Wn = R.window, w0 = Pw(Wn.x0, Wn.y0, R.z), w1 = Pw(Wn.x1, Wn.y1, R.z);
  back += `<path d="M${n(w0.x - 0.12 * k6)},${n(w0.y + 0.1 * k6)} L${n(w1.x + 0.12 * k6)},${n(w0.y + 0.1 * k6)} L${n(w1.x + 0.12 * k6)},${n(w1.y - 0.04 * k6)} L${n((w0.x + w1.x) / 2)},${n(w1.y - 0.3 * k6)} L${n(w0.x - 0.12 * k6)},${n(w1.y - 0.04 * k6)} Z" fill="${S_(GC.carve)}" ${ik}/>`;
  back += `<rect x="${n(w0.x)}" y="${n(w1.y)}" width="${n(w1.x - w0.x)}" height="${n(w0.y - w1.y)}" fill="${mix("#0a1426", "#3a5a8a", (o.window ?? 0.5) * 0.6)}" ${ik}/>` + (o.window ? `<circle cx="${n(w0.x + (w1.x - w0.x) * 0.7)}" cy="${n(w1.y + (w0.y - w1.y) * 0.3)}" r="${n(0.08 * k6)}" fill="${MOONC}" opacity="${n(o.window)}"/>` : "") +
    ln(`M${n((w0.x + w1.x) / 2)},${n(w1.y)} L${n((w0.x + w1.x) / 2)},${n(w0.y)} M${n(w0.x)},${n((w0.y + w1.y) / 2)} L${n(w1.x)},${n((w0.y + w1.y) / 2)}`, logD, Math.max(1.4, 0.035 * k6));
  // bench along the back wall
  back += flat(q([Pw(-1.2, R.bench.y, R.z - R.bench.d), Pw(R.x1, R.bench.y, R.z - R.bench.d), Pw(R.x1, R.bench.y, R.z), Pw(-1.2, R.bench.y, R.z)]), S_(GC.plank)) + ln(`M${pt(Pw(-1.2, R.bench.y, R.z - R.bench.d))} L${pt(Pw(R.x1, R.bench.y, R.z - R.bench.d))}`, INK, lw);
  // Baba Yaga's: bones and herb bundles on hooks, cobweb, the mortar in the corner
  if (yg) {
    for (let i = 0; i < 7; i++) { const x = lerp(-1, 2.7, i / 6) + jit(i * 3, 0.1), top = Pw(x, R.ceil - 0.1, R.z - 0.05), len = (0.35 + hash(i) * 0.3) * k6;
      back += ln(`M${n(top.x)},${n(top.y)} l0,${n(len * 0.4)}`, "#2a2018", 1.2) + (i % 2 ? `<path d="M${n(top.x - 0.06 * k6)},${n(top.y + len * 0.4)} L${n(top.x + 0.06 * k6)},${n(top.y + len * 0.4)} L${n(top.x + 0.02 * k6)},${n(top.y + len)} L${n(top.x - 0.02 * k6)},${n(top.y + len)} Z" fill="${S_("#5e6a3a")}" ${ik}/>`
        : boneSeg({ x: top.x, y: top.y + len * 0.4 }, { x: top.x + jit(i, 3), y: top.y + len }, 0.035 * k6, S_(GC.bone), S_(GC.boneS), lw)); }
    const cw = Pw(R.x1, R.ceil, R.z); back += ln(`M${n(cw.x)},${n(cw.y + 0.5 * k6)} Q${n(cw.x - 0.25 * k6)},${n(cw.y + 0.25 * k6)} ${n(cw.x - 0.5 * k6)},${n(cw.y)} M${n(cw.x)},${n(cw.y + 0.3 * k6)} Q${n(cw.x - 0.14 * k6)},${n(cw.y + 0.15 * k6)} ${n(cw.x - 0.3 * k6)},${n(cw.y)} M${n(cw.x)},${n(cw.y)} L${n(cw.x - 0.42 * k6)},${n(cw.y + 0.42 * k6)}`, "#c8c8c0", 0.8, `opacity="0.5"`);
    const mo = Pw(2.55, 0, R.z - 0.5), mk = mo.s / 100; back += `<g transform="translate(${n(mo.x)},${n(mo.y)}) scale(${n(mk * 1000) / 1000})"><path d="M-26,-90 L26,-90 L19,-4 Q0,0 -19,-4 Z" fill="${S_("#6a4a2e")}" ${ik}/><ellipse cx="0" cy="-90" rx="26" ry="5" fill="${S_("#3e2a1a")}" ${ik}/><path d="M6,-90 L30,-150" stroke="${INK}" stroke-width="5.4"/><path d="M6,-90 L30,-150" stroke="${S_("#7a5634")}" stroke-width="4"/></g>`;
  }
  // the stove: white-washed, its mouth facing us, a ledge on top
  const St = R.stove, sA = Pw(St.x0, 0, St.z0), sB = Pw(St.x1, 0, St.z0), sC = Pw(St.x1, St.top, St.z0), sD = Pw(St.x0, St.top, St.z0), sE = Pw(St.x1, St.top, R.z), sF = Pw(St.x1, 0, R.z);
  const stc = yg ? mix(S_(GC.stove), "#6a6050", 0.45) : S_(GC.stove);
  back += `<path d="M${pt(sB)} L${pt(sF)} L${pt(sE)} L${pt(sC)} Z" fill="${mix(stc, "#000000", 0.25)}" ${ik}/><path d="M${pt(sD)} L${pt(sC)} L${pt(sE)} L${pt(Pw(St.x0, St.top, R.z))} Z" fill="${mix(stc, "#ffffff", 0.08)}" ${ik}/><path d="M${pt(sA)} L${pt(sB)} L${pt(sC)} L${pt(sD)} Z" fill="${stc}" ${ik}/>`;
  const chim = [Pw(St.x0 + 0.4, St.top, R.z - 0.4), Pw(St.x1 - 0.5, St.top, R.z - 0.4), Pw(St.x1 - 0.5, R.ceil, R.z - 0.4), Pw(St.x0 + 0.4, R.ceil, R.z - 0.4)];
  back += `<path d="${q(chim)}" fill="${mix(stc, "#000000", 0.12)}" ${ik}/>`;
  const mx0 = lerp(sA.x, sB.x, 0.3), mx1 = lerp(sA.x, sB.x, 0.72), my0 = lerp(sA.y, sD.y, 0.3), my1 = lerp(sA.y, sD.y, 0.62), fire = clamp(o.stove ?? 0);
  back += `<path d="M${n(mx0)},${n(my0)} L${n(mx0)},${n(my1 + (my0 - my1) * 0.3)} Q${n((mx0 + mx1) / 2)},${n(my1 - (my0 - my1) * 0.15)} ${n(mx1)},${n(my1 + (my0 - my1) * 0.3)} L${n(mx1)},${n(my0)} Z" fill="${mix("#0c0806", "#ff8a3a", fire * 0.7)}" ${ik}/>`;
  if (fire > 0.02) back += lightBlobs((mx0 + mx1) / 2, my0 - (my0 - my1) * 0.3, [0.9 * k6, 0.4 * k6, 0.2 * k6], FIRE, [0.1 * fire, 0.18 * fire, 0.4 * fire], 17) + flat(ring((mx0 + mx1) / 2, my0 - (my0 - my1) * 0.25, (mx1 - mx0) * 0.25 * (1 + Math.sin(t * 9) * 0.08), 5, 0.2, 10), FIREL, `opacity="${n(fire)}"`);
  // the table + the candle
  const T = R.table, tq = (x, z) => Pw(T.X + x, T.h, T.Z + z), tA = tq(-T.w / 2, -T.d / 2), tB = tq(T.w / 2, -T.d / 2), tC = tq(T.w / 2, T.d / 2), tD = tq(-T.w / 2, T.d / 2), kt = tA.s;
  let front = "";
  for (const [x, z] of [[-T.w / 2 + 0.08, -T.d / 2 + 0.06], [T.w / 2 - 0.08, -T.d / 2 + 0.06], [-T.w / 2 + 0.08, T.d / 2 - 0.06], [T.w / 2 - 0.08, T.d / 2 - 0.06]]) { const a = Pw(T.X + x, 0, T.Z + z), b = Pw(T.X + x, T.h, T.Z + z); front += ln(`M${pt(a)} L${pt(b)}`, INK, n(0.08 * a.s + 1.2)) + ln(`M${pt(a)} L${pt(b)}`, S_(GC.plank), n(0.08 * a.s)); }
  front += `<path d="${q([tD, tC, tB, tA])}" fill="${S_(yg ? "#4e3a28" : GC.logL)}" ${ik}/><path d="M${pt(tA)} L${pt(tB)} L${n(tB.x)},${n(tB.y + 0.05 * kt)} L${n(tA.x)},${n(tA.y + 0.05 * kt)} Z" fill="${S_(GC.plank)}" ${ik}/>`;
  if (o.cloth && !yg) { const dr = 0.22 * kt; front += `<path d="M${pt(tA)} L${pt(tB)} L${n(tB.x + 0.02 * kt)},${n(tB.y + dr)} L${n(tA.x - 0.02 * kt)},${n(tA.y + dr)} Z" fill="${S_(GC.cloth)}" ${ik}/>` + `<path d="M${n(tA.x)},${n(tA.y + dr * 0.72)} L${n(tB.x)},${n(tB.y + dr * 0.72)}" stroke="${S_(GC.red)}" stroke-width="${n(0.035 * kt)}" stroke-dasharray="${n(0.04 * kt)} ${n(0.025 * kt)}"/>`; }
  const cp = Pw(T.X - 0.2, T.h, T.Z - 0.1), cand = o.candle == null ? "" : candle(cp.x, cp.y, cp.s / 100 * 0.9, { lit: o.candle, smoke: o.smoke, glow: 1.4 }, t);
  front += cand;
  const st2 = Pw((St.x0 + St.x1) / 2, St.top, (St.z0 + R.z) / 2);
  return { back, front, candle: { x: cp.x, y: cp.y - 17 * cp.s / 100 * 0.9, k: cp.s / 100 }, table: { x: (tA.x + tB.x) / 2, y: (tA.y + tB.y) / 2, k: kt / 100 }, stoveTop: { x: st2.x, y: st2.y, k: st2.s / 100 }, stoveMouth: { x: (mx0 + mx1) / 2, y: (my0 + my1) / 2 } };
}

// ---------------------------------------------------------------- today: the narrator's kitchen in a power cut (one candle, the city outside dark too)
//   kitchen(c, t, { candle 0..1, city 0..1 (lights on in the window: 0 = power cut everywhere), fridge 0..1 (its little light) }) -> { back, front, candle {x, y, k}, floor (Y 0 at Z) }
export const KITCHEN = { z: 5, counter: { x0: -2.2, x1: 1.6, h: 0.92, d: 0.62 }, window: { x0: -0.9, x1: 0.5, y0: 1.15, y1: 2.05 },
  cam: { wide: { x: 0, y: 1.5, z: 0.6, h0: 1150 }, low: { x: 0.3, y: 0.45, z: 2, h0: 1300 }, candle: { x: -0.4, y: 1.15, z: 3.3, h0: 980 } } };
export function kitchen(c, t = 0, o = {}) {
  const K = KITCHEN, Pw = (x, y, z) => P(c, x, y, z), k5 = Pw(0, 0, K.z).s, lw = LW(k5), ik = `stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"`, q = (a) => `M${a.map(pt).join(" L")} Z`, z0 = c.z + 0.35;
  let back = `<rect width="${W}" height="${H}" fill="${S_("#3a3e4a")}"/>`;
  back += flat(q([Pw(-3, 0, z0), Pw(-3, 0, K.z), Pw(3, 0, K.z), Pw(3, 0, z0)]), S_("#5a5450"));
  for (let i = -6; i <= 6; i++) back += ln(`M${pt(Pw(i * 0.5, 0, z0))} L${pt(Pw(i * 0.5, 0, K.z))}`, S_("#3e3a38"), 1);
  for (const zz of [1.5, 2.5, 3.5, 4.5]) back += ln(`M${pt(Pw(-3, 0, zz))} L${pt(Pw(3, 0, zz))}`, S_("#3e3a38"), 1);
  back += flat(q([Pw(-3, 2.6, K.z), Pw(3, 2.6, K.z), Pw(3, 0, K.z), Pw(-3, 0, K.z)]), S_("#6a6e7a"));
  const Wn = K.window, w0 = Pw(Wn.x0, Wn.y0, K.z), w1 = Pw(Wn.x1, Wn.y1, K.z);
  back += `<rect x="${n(w0.x)}" y="${n(w1.y)}" width="${n(w1.x - w0.x)}" height="${n(w0.y - w1.y)}" fill="#0a0e1c" ${ik}/>`;
  for (let i = 0; i < 6; i++) { const bx = w0.x + (w1.x - w0.x) * (i / 6), bw = (w1.x - w0.x) / 6.4, bh = (w0.y - w1.y) * (0.2 + hash(i * 3) * 0.4); back += `<rect x="${n(bx)}" y="${n(w0.y - bh)}" width="${n(bw)}" height="${n(bh)}" fill="#141a2c"/>` + Array.from({ length: 4 }, (_, j) => `<rect x="${n(bx + bw * 0.25 + (j % 2) * bw * 0.35)}" y="${n(w0.y - bh + 8 + Math.floor(j / 2) * 14)}" width="5" height="6" fill="#ffd890" opacity="${n((o.city ?? 0) * hash(i * 7 + j))}"/>`).join(""); }
  back += ln(`M${n((w0.x + w1.x) / 2)},${n(w1.y)} L${n((w0.x + w1.x) / 2)},${n(w0.y)}`, S_("#d8dade"), Math.max(2, 0.04 * k5));
  // tiles behind the counter
  const Co = K.counter;
  for (let i = 0; i <= 16; i++) { const x = lerp(Co.x0, Co.x1, i / 16); back += ln(`M${pt(Pw(x, Co.h, K.z))} L${pt(Pw(x, Wn.y0 - 0.1, K.z))}`, S_(GC.tileS), 1); }
  for (let j = 0; j <= 4; j++) { const y = lerp(Co.h, Wn.y0 - 0.1, j / 4); back += ln(`M${pt(Pw(Co.x0, y, K.z))} L${pt(Pw(Co.x1, y, K.z))}`, S_(GC.tileS), 1); }
  // upper cabinets, fridge
  back += flat(q([Pw(Co.x0, 2.5, K.z), Pw(Wn.x0 - 0.1, 2.5, K.z), Pw(Wn.x0 - 0.1, 1.6, K.z), Pw(Co.x0, 1.6, K.z)]), S_(GC.cabinet)) + ln(`M${pt(Pw(-1.55, 2.5, K.z))} L${pt(Pw(-1.55, 1.6, K.z))}`, INK, lw);
  const fA = Pw(1.75, 0, K.z - 0.1), fB = Pw(2.6, 2.1, K.z - 0.1);
  back += `<rect x="${n(fA.x)}" y="${n(fB.y)}" width="${n(fB.x - fA.x)}" height="${n(fA.y - fB.y)}" fill="${S_(GC.fridge)}" ${ik}/>` + ln(`M${n(fA.x)},${n(lerp(fB.y, fA.y, 0.33))} L${n(fB.x)},${n(lerp(fB.y, fA.y, 0.33))} M${n(fA.x + 0.08 * k5)},${n(lerp(fB.y, fA.y, 0.2))} l0,${n(0.25 * k5)}`, INK, lw);
  // the counter (front face + top)
  const cA = Pw(Co.x0, Co.h, K.z - Co.d), cB = Pw(Co.x1, Co.h, K.z - Co.d), cC = Pw(Co.x1, Co.h, K.z), cD = Pw(Co.x0, Co.h, K.z);
  let front = `<path d="${q([cD, cC, cB, cA])}" fill="${S_(GC.counterL)}" ${ik}/><path d="${q([cA, cB, Pw(Co.x1, 0, K.z - Co.d), Pw(Co.x0, 0, K.z - Co.d)])}" fill="${S_(GC.counter)}" ${ik}/>`;
  for (let i = 1; i < 5; i++) { const x = lerp(Co.x0, Co.x1, i / 5); front += ln(`M${pt(Pw(x, Co.h - 0.06, K.z - Co.d))} L${pt(Pw(x, 0.08, K.z - Co.d))}`, INK, lw); }
  // fridge magnets + a child's drawing (the power is out: no LED anywhere)
  for (let i = 0; i < 6; i++) { const mx = lerp(fA.x, fB.x, 0.2 + hash(i * 5.1) * 0.6), my = lerp(fB.y, fA.y, 0.06 + hash(i * 2.3) * 0.22), ms = 0.035 * k5; back += `<rect x="${n(mx)}" y="${n(my)}" width="${n(ms * (1 + hash(i)))}" height="${n(ms)}" rx="${n(ms * 0.3)}" fill="${S_(["#c0503c", "#e0b040", "#4a7ab0", "#6aa060", "#e8e0d0", "#b04a8a"][i])}"/>`; }
  back += `<rect x="${n(lerp(fA.x, fB.x, 0.45))}" y="${n(lerp(fB.y, fA.y, 0.42))}" width="${n(0.22 * k5)}" height="${n(0.28 * k5)}" fill="${S_("#e8e4da")}" transform="rotate(4 ${n(lerp(fA.x, fB.x, 0.45))} ${n(lerp(fB.y, fA.y, 0.42))})"/>`;
  // the phone face-up on the counter, its torch throwing a cold cone onto the ceiling
  const ph = Pw(1.15, Co.h + 0.01, K.z - 0.25), ce = Pw(1.15, 2.6, K.z - 0.25);
  back += `<path d="M${n(ph.x - 4)},${n(ph.y)} L${n(ce.x - 0.9 * k5)},${n(ce.y - 40)} L${n(ce.x + 0.9 * k5)},${n(ce.y - 40)} L${n(ph.x + 4)},${n(ph.y)} Z" fill="#dce8ff" opacity="0.05" style="mix-blend-mode:screen"/>` + ell(ce.x, ce.y + 0.03 * k5, 0.5 * k5, 0.08 * k5, "#dce8ff", `opacity="0.12" style="mix-blend-mode:screen"`);
  // the hob (dark), a kettle, the sink + tap, a stack of plates, a cloth
  const hb = (x) => Pw(x, Co.h + 0.005, K.z - 0.3);
  for (const x of [-1.85, -1.55]) { const h0 = hb(x); front += ell(h0.x, h0.y, 0.11 * h0.s, 0.035 * h0.s, "#1a1a1e", `stroke="#2e2e34" stroke-width="${lw}"`); }
  { const kt = Pw(-1.25, Co.h, K.z - 0.35), kk = kt.s / 100; front += `<path d="M${n(kt.x - 9 * kk)},${n(kt.y)} L${n(kt.x - 8 * kk)},${n(kt.y - 16 * kk)} Q${n(kt.x)},${n(kt.y - 22 * kk)} ${n(kt.x + 8 * kk)},${n(kt.y - 16 * kk)} L${n(kt.x + 9 * kk)},${n(kt.y)} Z" fill="${S_("#b8bcc4")}" ${ik}/><path d="M${n(kt.x + 8 * kk)},${n(kt.y - 12 * kk)} l${n(6 * kk)},${n(-6 * kk)}" stroke="${S_("#9a9ea8")}" stroke-width="${n(2.4 * kk)}" stroke-linecap="round"/><path d="M${n(kt.x - 6 * kk)},${n(kt.y - 19 * kk)} Q${n(kt.x)},${n(kt.y - 30 * kk)} ${n(kt.x + 6 * kk)},${n(kt.y - 19 * kk)}" stroke="${INK}" stroke-width="${n(1.6 * kk)}" fill="none"/>`; }
  { const s0 = Pw(0.15, Co.h + 0.004, K.z - 0.45), s1 = Pw(0.75, Co.h + 0.004, K.z - 0.12); front += `<path d="M${n(s0.x)},${n(s0.y)} L${n(s1.x)},${n(s0.y)} L${n(s1.x - 0.02 * k5)},${n(s1.y)} L${n(s0.x + 0.02 * k5)},${n(s1.y)} Z" fill="#202228" ${ik}/>`;
    const tp = Pw(0.45, Co.h, K.z - 0.08), tk = tp.s / 100; front += `<path d="M${n(tp.x)},${n(tp.y)} L${n(tp.x)},${n(tp.y - 26 * tk)} Q${n(tp.x)},${n(tp.y - 34 * tk)} ${n(tp.x - 9 * tk)},${n(tp.y - 33 * tk)} L${n(tp.x - 12 * tk)},${n(tp.y - 28 * tk)}" stroke="${S_("#c8ccd4")}" stroke-width="${n(2.6 * tk)}" fill="none" stroke-linecap="round"/>`; }
  { const pl = Pw(0.95, Co.h, K.z - 0.3), pk = pl.s / 100; for (let i = 0; i < 5; i++) front += ell(pl.x, pl.y - i * 1.6 * pk, 11 * pk, 2.6 * pk, S_("#eceae4"), `stroke="${INK}" stroke-width="${n(0.5 * pk)}"`); }
  { const ph2 = Pw(1.15, Co.h, K.z - 0.25), pk = ph2.s / 100; front += `<rect x="${n(ph2.x - 4 * pk)}" y="${n(ph2.y - 1.4 * pk)}" width="${n(8 * pk)}" height="${n(1.6 * pk)}" fill="#14161c"/><circle cx="${n(ph2.x)}" cy="${n(ph2.y - 1.6 * pk)}" r="${n(1.2 * pk)}" fill="#f4f8ff"/>`; }
  const cp = Pw(-0.55, Co.h, K.z - 0.3);
  front += o.candle == null ? "" : candle(cp.x, cp.y, cp.s / 100 * 0.9, { lit: o.candle, glow: 1.6 }, t);
  return { back, front, candle: { x: cp.x, y: cp.y - 17 * cp.s / 100 * 0.9, k: cp.s / 100 }, counter: { y: K.counter.h, z: K.z - Co.d } };
}
// a pair of hands at work, placed in the world: hands(c, { X, Y, Z, ph (work phase), carry: "oats" | "poppy" | "broom" | null, a 0..1 (out of the dark), size }, t)
export function hands(c, o = {}, t = 0) {
  const Z = o.Z ?? 4; if (!vis(c, Z)) return "";
  const p = P(c, o.X ?? 0, o.Y ?? 1, Z), k = p.s / 100 * (o.size ?? 1), a = clamp(o.a ?? 1), ph = (o.ph ?? t) * Math.PI * 2, bob = Math.sin(ph) * 3 * k;
  let s = "";
  if (o.carry === "oats" || o.carry === "poppy") { const col = o.carry === "poppy" ? "#2a2a34" : T_(GC.sack), cs = o.carry === "poppy" ? "#14141a" : T_(GC.sackS);
    s += `<g transform="translate(${n(p.x)},${n(p.y + bob + 12 * k)}) scale(${n(k * 0.85 * 1000) / 1000})"><path d="M-19,-2 Q-24,-20 -14,-32 Q-8,-38 -6,-44 L6,-44 Q8,-38 14,-32 Q24,-20 19,-2 Q0,3 -19,-2 Z" fill="${col}" stroke="${INK}" stroke-width="0.7"/><path d="M-7,-42 Q0,-39 7,-42" stroke="${cs}" stroke-width="1.6" fill="none"/><path d="M-6,-44 Q-9,-52 -3,-50 Q0,-55 3,-50 Q9,-52 6,-44 Z" fill="${col}" stroke="${INK}" stroke-width="0.6"/><path d="M8,-28 Q13,-16 10,-5 M-11,-26 Q-14,-14 -10,-5" stroke="${cs}" fill="none" stroke-width="0.8"/></g>`; }
  if (o.carry === "broom") { s += ln(`M${n(p.x - 4 * k)},${n(p.y - 40 * k + bob)} L${n(p.x + 10 * k)},${n(p.y + 60 * k)}`, T_("#4e3420"), 3.2 * k) + `<path d="M${n(p.x + 4 * k)},${n(p.y + 56 * k)} L${n(p.x - 12 * k + Math.sin(ph) * 8 * k)},${n(p.y + 86 * k)} L${n(p.x + 30 * k + Math.sin(ph) * 8 * k)},${n(p.y + 86 * k)} L${n(p.x + 16 * k)},${n(p.y + 56 * k)} Z" fill="${T_("#9a8250")}" stroke="${INK}" stroke-width="${n(0.7 * k)}"/>`; }
  const g = o.carry ? 0.8 : 0.35;
  const ca = o.carry === "oats" || o.carry === "poppy", hx2 = ca ? 24 : 12, ho = { cuff: 1, bony: 0.4, spread: 0.4, t, grip: g }, hk = k * 0.55;
  s += hand(p.x - hx2 * k, p.y + (ca ? -4 : -2) * k + bob, hk, { ...ho, rot: (ca ? 78 : 64) + Math.sin(ph) * 4 }) + hand(p.x + hx2 * k, p.y + (ca ? -4 : -2) * k + bob, hk, { ...ho, rot: -(ca ? 78 : 64) - Math.sin(ph + 1) * 4, flip: true });
  return `<g opacity="${n(a)}">${s}</g>`;
}

// ---------------------------------------------------------------- the people (person rig from legend-korea.mjs, Russian dress: white blouse, sarafan with gold trim)
const HU = {   // mother = the stepmother, sister = Vasilisa, sis1/sis2 = the stepsisters
  mother: { S: 1.0, HS: 1, LS: 1.04, skin: "#efd2bc", skinS: "#d2a88e", hair: "#2a1a1a", top: "#d6d0cc", topS: "#a8a2aa", tie: "#c89a3a", skirt: "#4a2440", skirtS: "#2e1428", iris: "#2a2a1a", ew: 2.6, eh: 2.0, aw: 11 },
  sister: { S: 0.8, HS: 1.32, LS: 0.84, skin: "#f6dcc8", skinS: "#e0b49c", hair: "#e6c274", top: "#f6f2ea", topS: "#cfcad8", tie: "#e0b040", skirt: "#c0302c", skirtS: "#8a2020", iris: "#3a5a8a", ew: 3.0, eh: 3.1, aw: 9.4 },
  sis1: { S: 0.9, HS: 1.18, LS: 0.94, skin: "#f0d0b8", skinS: "#d6a88e", hair: "#3a2418", top: "#e8e0d0", topS: "#bcb4a8", tie: "#2a2a2a", skirt: "#c89a2e", skirtS: "#8e6a1a", iris: "#2a2014", ew: 2.6, eh: 2.4, aw: 10 },
  sis2: { S: 0.88, HS: 1.18, LS: 0.92, skin: "#f2d4be", skinS: "#d8ac92", hair: "#1e1414", top: "#e8e0d0", topS: "#bcb4a8", tie: "#c89a3a", skirt: "#2e6a6a", skirtS: "#1c4646", iris: "#2a2014", ew: 2.6, eh: 2.4, aw: 10 },
};
const TG = { pin: "#c89a3a", scarf: "#241824", jade: "#c89a3a" };
function sarafanSkirt(col, colS, o = {}) {   // the long sarafan skirt: front trim band + hem border
  const hem = o.hem ?? -5, sw = o.sway || 0, xw = o.xw ?? 30;
  return `<path d="M-15,-118 C-21,-92 -27,-50 ${n(-xw + sw)},${hem} Q${n(sw)},${hem + 3} ${n(xw + sw)},${hem} C27,-50 21,-92 15,-118 Z" fill="${col}"/><path d="M15,-118 C21,-92 27,-50 ${n(xw + sw)},${hem} L${n(xw - 12 + sw)},${hem + 1} C16,-50 12,-92 9,-118 Z" fill="${colS}" stroke="none" opacity="0.8"/>` +
    `<path d="M-2.4,-118 L2.4,-118 L${n(3.4 + sw)},${hem + 1.5} L${n(-3.4 + sw)},${hem + 1.5} Z" fill="${o.trim}" stroke="none"/>` + [-104, -88, -72, -56, -40, -24].map((y) => `<circle cx="${n(sw * (y + 118) / (hem + 118))}" cy="${y}" r="1" fill="${col}" stroke="none"/>`).join("") +
    `<path d="M${n(-xw + 1 + sw)},${hem - 3} Q${n(sw)},${hem} ${n(xw - 1 + sw)},${hem - 3}" stroke="${o.trim}" stroke-width="2.2" fill="none"/>`;
}
function sarafanTop(col, colS, o = {}) {   // white blouse, sarafan bodice + straps, gold trim
  let s = `<path d="M-16.5,-139 Q-20,-126 -17.5,-111 Q0,-107.5 17.5,-111 Q20,-126 16.5,-139 Q8,-143.5 0,-143.5 Q-8,-143.5 -16.5,-139 Z" fill="${col}"/>`;
  if (!o.back) s += `<path d="M-6,-144.5 Q0,-140 6,-144.5 L5.4,-142 Q0,-137.8 -5.4,-142 Z" fill="${o.trim}" stroke="none"/>`;
  s += `<path d="M-15.8,-126 Q-17.8,-118 -17.5,-111 Q0,-107.5 17.5,-111 Q17.8,-118 15.8,-126 Q8,-123.6 0,-124 Q-8,-123.6 -15.8,-126 Z" fill="${o.saraf}"/>`;
  s += `<path d="M-12.6,-125 L-10.2,-141.6 L-6.8,-142.4 L-8.6,-124.4 Z M12.6,-125 L10.2,-141.6 L6.8,-142.4 L8.6,-124.4 Z" fill="${o.saraf}"/>`;
  if (!o.back) s += `<path d="M-2.2,-124 L2.2,-124 L2.4,-108.6 L-2.4,-108.6 Z" fill="${o.trim}" stroke="none"/><path d="M-15.8,-126 Q0,-122.4 15.8,-126" stroke="${o.trim}" stroke-width="1.2" fill="none"/>`;
  return s;
}
// a wicker basket in cm, origin = the middle of its base; cakes 0..5 white rice cakes heaped in it
function basketArt(Cb, cakes = 0) {
  const ik = `stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"`;
  let s = `<path d="M-23,-11 Q-22,0.6 -13,1.8 L13,1.8 Q22,0.6 23,-11 Z" fill="${Cb.w}" ${ik}/><path d="M-21.6,-7 Q0,-2.6 21.6,-7 M-19,-2.6 Q0,1 19,-2.6 ${[-16, -9.6, -3.2, 3.2, 9.6, 16].map((x) => `M${x},-9.6 L${n(x * 0.8)},1.2`).join(" ")}" stroke="${Cb.wS}" stroke-width="0.6" fill="none"/>` +
    `<ellipse cx="0" cy="-11" rx="23" ry="4.6" fill="${Cb.wS}" ${ik}/><ellipse cx="0" cy="-10.4" rx="19.6" ry="3.2" fill="${Cb.cloth}" stroke="none"/>`;
  [[-9.5, -12.4], [0, -13], [9.5, -12.4], [-4.8, -16.8], [4.8, -16.8]].forEach(([x, y], i) => { const a = clamp(cakes - i); if (a > 0.02) s += `<g transform="translate(${x},${y}) scale(${n(a)})"><ellipse rx="5.8" ry="3.5" fill="${Cb.cake}" ${ik}/><path d="M-3.6,-1.2 Q0,-2.6 3.6,-1.2" stroke="${Cb.cakeS}" stroke-width="0.6" fill="none"/></g>`; });
  return s + `<path d="M-23,-11 A23,4.6 0 0 0 23,-11" fill="none" stroke="${INK}" stroke-width="0.6"/>`;
}
const basketPal = (warm = 0) => ({ w: T_("#cfa560", warm), wS: T_("#96703a", warm), cloth: W_("#f1ede2", warm), cake: mix(T_("#fbf8f0", warm), "#ffffff", 0.5), cakeS: T_("#d9d2c2", warm) });
function person(kind, c, st = {}, t = 0) {
  const Z = st.Z ?? 5; if (!vis(c, Z)) return { svg: "", p: null };
  const V = HU[kind], C = {}; for (const k in V) if (typeof V[k] === "string") C[k] = T_(V[k], st.warm ?? 0);
  C.top = W_(V.top, st.warm ?? 0); C.topS = W_(V.topS, st.warm ?? 0); C.tie = mix(C.tie, V.tie, 0.4);
  C.skin = mix(V.skin, T_(V.skin, st.warm ?? 0), 0.3); C.skinS = mix(V.skinS, T_(V.skinS, st.warm ?? 0), 0.3);
  if (st.skirt && kind === "mother") { C.skirt = T_(st.skirt, st.warm ?? 0); C.skirtS = mix(C.skirt, "#000000", 0.25); }
  const kid = kind !== "mother", fem = kind !== "boy", p = P(c, st.X ?? 0, st.Y ?? 0, Z), S = V.S * (st.size ?? 1), HS = V.HS, LS = V.LS, d = (st.dir ?? 1) < 0 ? -1 : 1, fx = d * 0.7, ik = `stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"`;
  const shock = st.shock || 0, sus = st.sus || 0, worry = Math.max(st.worry || 0, (st.shout || 0) * 0.8), shout = clamp(st.shout || 0), talk = st.talk || 0, sit = st.sit || 0, climb = clamp(st.climb || 0);
  const run = st.run ?? st.walk, mv = run == null ? 0 : 1, sw = mv ? Math.sin(run * Math.PI * 2) : 0, bob = mv ? Math.abs(Math.cos(run * Math.PI * 2)) * (st.run != null ? 4 : 1.6) : 0, stride = st.run != null ? 1 : 0.45;
  const hx = fx * 1.5, hy = -156, ex = hx + fx * 4.5, hp = (x, y) => [x * HS, -143 + (y + 143) * HS];
  const UB = 84 * (1 - LS) + (sit === 1 ? 84 * LS - 15 : sit === 2 ? 84 * LS : 0) + climb * 6;
  // ---- arms: [shoulder, elbow, wrist]; N = the near arm (the side the face turns to), F = the far one
  const L3 = (a, b, u) => a.map((q, i) => [lerp(q[0], b[i][0], u), lerp(q[1], b[i][1], u)]);
  let N = [[d * 14, -137], [d * 17.5, -115], [d * 16.5, -94]], F = [[-d * 14, -137], [-d * 17, -116], [-d * 16, -95]], finger = null, cakeHand = false;
  if (mv) { N = [[d * 14, -137], [d * 15 - sw * 7 * stride, -116], [d * 15 - sw * 15 * stride, -97 - Math.abs(sw) * 5 * stride]]; F = [[-d * 14, -137], [-d * 15 + sw * 7 * stride, -116], [-d * 15 + sw * 15 * stride, -97 - Math.abs(sw) * 5 * stride]]; }
  if (st.point > 0.01) { N = L3(N, [[d * 14, -137], [d * 23, -123], [d * 18, -146]], clamp(st.point)); if (st.point > 0.5) finger = [0, -1]; }
  if (st.give > 0.01) { N = L3(N, [[d * 14, -137], [d * 24, -121], [d * 40, -119]], clamp(st.give)); cakeHand = st.give > 0.5 && (st.cakes ?? 1) > 0; }
  if (st.basket > 0.01) F = L3(F, [[-d * 14, -137], [-d * 24, -148], [-d * 17, -171]], clamp(st.basket));
  if (st.hip > 0.01) F = L3(F, [[-d * 14, -137], [-d * 24, -119], [-d * 17, -103]], clamp(st.hip));
  if (st.poke > 0.01) { const lips = [[d * 14, -137], [d * 20, -123], [hp(ex, 0)[0] + d * 2.5, hp(0, hy + 10)[1] + 3]], out = [[d * 14, -137], [d * 26, -135], [d * 41, -140]]; if (st.poke < 0.35) { N = L3(N, lips, st.poke / 0.35); finger = [d * -0.5, -0.87]; } else { N = L3(lips, out, (st.poke - 0.35) / 0.65); finger = [d, -0.08]; } }
  if (st.latch > 0.01) N = L3(N, [[d * 14, -137], [d * 24, -122], [d * 38, -117]], clamp(st.latch));
  if (st.hold > 0.01) N = L3(N, [[d * 14, -137], [d * 22, -119], [d * 32, -111]], clamp(st.hold));
  if (shout > 0.01) F = L3(F, [[-d * 14, -137], [-d * 24, -152], [-d * 17, -176]], shout);
  if (climb > 0.01) { N = L3(N, [[d * 14, -137], [d * 17, -158], [d * 5, -180]], climb); F = L3(F, [[-d * 14, -137], [-d * 14, -152], [d * 2, -167]], climb); }
  const k = p.s / 100, lean = (st.lean || 0) + (st.run != null ? d * 7 : 0), hop = (st.hop || 0) + bob;
  if (st.reachTo) {   // the near hand goes to a screen point (a sleeve, a mouth, a latch)
    const a = -lean * Math.PI / 180, rx = (st.reachTo.x - p.x) / k, ry = (st.reachTo.y - p.y) / k, lx = (rx * Math.cos(a) - ry * Math.sin(a)) / S, ly = (rx * Math.sin(a) + ry * Math.cos(a) + hop) / S - UB;
    let dx = lx - d * 14, dy = ly + 137; const dl = Math.hypot(dx, dy) || 1, mx = 45; if (dl > mx) { dx *= mx / dl; dy *= mx / dl; }
    const bend = Math.sqrt(Math.max(0, 23 * 23 - Math.min(dl, mx) ** 2 / 4));
    N = [[d * 14, -137], [d * 14 + dx / 2 + d * Math.abs(dy) / (dl || 1) * bend * 0.6, -137 + dy / 2 + Math.abs(dx) / (dl || 1) * bend], [d * 14 + dx, -137 + dy]];
  }
  const hand = (J, fg, front) => { const w = J[2], e = J[1], l = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, ux = (w[0] - e[0]) / l, uy = (w[1] - e[1]) / l, cx = w[0] + ux * 2.6, cy = w[1] + uy * 2.6;
    return (fg ? `<path d="M${n(cx)},${n(cy)} L${n(cx + fg[0] * 6.4)},${n(cy + fg[1] * 6.4)}" stroke="${INK}" stroke-width="3.3" stroke-linecap="round" fill="none"/><path d="M${n(cx)},${n(cy)} L${n(cx + fg[0] * 6.4)},${n(cy + fg[1] * 6.4)}" stroke="${C.skin}" stroke-width="2.1" stroke-linecap="round" fill="none"/>` : "") + `<circle cx="${n(cx)}" cy="${n(cy)}" r="3.5" fill="${front ? C.skin : C.skinS}" ${ik}/>`; };
  const arm = (J, front, fg) => hand(J, fg, front) + limb(J, V.aw, front ? C.top : C.topS, front ? C.topS : null) + (cakeHand && front ? `<ellipse cx="${n(J[2][0] + d * 5)}" cy="${n(J[2][1] - 2)}" rx="5.6" ry="3.4" fill="${basketPal().cake}" ${ik}/>` : "");
  // ---- legs / skirt (floor coordinates)
  let lower = "", lap = "";
  const shoe = (x, y, g) => `<path d="M${n(x - 4.6)},${n(y)} Q${n(x - 5)},${n(y - 5)} ${n(x)},${n(y - 5.6)} Q${n(x + g * 6)},${n(y - 5)} ${n(x + g * 8.5)},${n(y)} Z" fill="${T_("#d9c690")}" ${ik}/>`;
  if (sit === 1) lap = fem ? `<path d="M-21,${n(-UB)} Q-25,${n(-18 - UB)} -10,${n(-33 - UB)} L10,${n(-33 - UB)} Q25,${n(-18 - UB)} 21,${n(-UB)} Q0,${n(4 - UB)} -21,${n(-UB)} Z" fill="${C.skirt}" ${ik}/><path d="M-9,${n(-30 - UB)} Q-14,${n(-14 - UB)} -15,${n(-2 - UB)} M6,${n(-30 - UB)} Q10,${n(-14 - UB)} 9,${n(-1 - UB)}" stroke="${C.skirtS}" stroke-width="0.6" fill="none"/>`
    : `<path d="M-20,${n(-2 - UB)} Q-24,${n(-15 - UB)} -9,${n(-20 - UB)} L9,${n(-20 - UB)} Q24,${n(-15 - UB)} 20,${n(-2 - UB)} Q0,${n(3 - UB)} -20,${n(-2 - UB)} Z" fill="${C.legs}" ${ik}/><path d="M-13,${n(-5 - UB)} Q0,${n(-12 - UB)} 13,${n(-5 - UB)}" stroke="${C.legsS}" stroke-width="0.7" fill="none"/><ellipse cx="${n(d * 15)}" cy="${n(-3 - UB)}" rx="5.4" ry="3" fill="${T_("#d9c690")}" ${ik}/>`;
  else if (sit === 2) lower = fem ? `${limb([[d * 3, 6], [d * 8, 40]], 6, W_("#f1ede2"))}${shoe(d * 8, 46, d)}<path d="M-13,-14 L13,-14 Q19,8 ${n(d * 16)},26 Q0,31 ${n(-d * 13)},22 Q-17,8 -13,-14 Z" fill="${C.skirt}" ${ik}/>`
    : `${limb([[-d * 4, 0], [d * 2, 7], [-d * 1, 44]], 11, C.legsS)}${shoe(-d * 1, 51, d)}${limb([[d * 5, 0], [d * 11, 7], [d * 8, 46]], 11.5, C.legs)}${shoe(d * 8, 53, d)}`;
  else if (climb > 0.5) lower = fem ? `<path d="M-10,-118 L10,-118 Q20,-80 ${n(d * 18)},-50 Q0,-44 ${n(-d * 14)},-56 Q-16,-90 -10,-118 Z" fill="${C.skirt}" ${ik}/>${limb([[d * 6, -54], [d * 5, -36]], 6, W_("#f1ede2"))}${shoe(d * 5, -30, d)}`
    : `${limb([[-d * 5, -84], [d * 6, -68], [-d * 2, -44]], 9, C.legsS)}${shoe(-d * 2, -38, d)}${limb([[d * 5, -84], [d * 16, -72], [d * 6, -50]], 9.5, C.legs)}${shoe(d * 6, -44, d)}`;
  else if (kind === "mother") lower = `<path d="M${n(d * 3 + sw * 5)},-1 q${d * 5},-4 ${d * 10},0 Z M${n(-d * 6 - sw * 5)},-1 q${d * 5},-4 ${d * 10},0 Z" fill="${W_("#f1ede2")}" ${ik}/>` + sarafanSkirt(C.skirt, C.skirtS, { sway: sw * 2.5, trim: C.tie, hem: -5, xw: 32 });
  else if (fem) { const a = [[-5 + sw * 9 * stride, -6 - Math.max(0, sw) * 5 * stride], [5 - sw * 9 * stride, -6 - Math.max(0, -sw) * 5 * stride]];
    lower = `${limb([[-5, -40], a[0]], 6, C.top)}${shoe(a[0][0], a[0][1] + 6, d)}${limb([[5, -40], a[1]], 6, C.top)}${shoe(a[1][0], a[1][1] + 6, d)}` + sarafanSkirt(C.skirt, C.skirtS, { sway: sw * 2, trim: C.tie, hem: -10, xw: 24 }); }
  else { const lg = (g, col) => { const s2 = g * sw * stride, J = [[g * 5, -84], [g * 5.5 + s2 * 10, -46 - Math.max(0, -s2) * 4], [g * 5.5 + s2 * 16 - Math.max(0, -s2) * d * 6, -9 - Math.max(0, -s2) * 9]]; return limb(J, 12.5, col) + `<path d="M${n(J[2][0] - 5.6)},${n(J[2][1] - 2.5)} l11.2,0" stroke="${C.legsS}" stroke-width="1.4" fill="none"/>` + shoe(J[2][0], J[2][1] + 9, d); }; lower = lg(-d, C.legsS) + lg(d, C.legs); }
  // ---- torso
  const neck = `<path d="M-3.6,-147 L3.6,-147 L3.2,-139 L-3.2,-139 Z" fill="${C.skinS}" ${ik}/>`;
  const torso = fem ? neck + sarafanTop(C.top, C.topS, { saraf: C.skirt, trim: C.tie, back: st.back })
    : neck + `<path d="M-15.5,-139 Q-18.6,-120 -16.4,-92 Q0,-88.4 16.4,-92 Q18.6,-120 15.5,-139 Q8,-143.5 0,-143.5 Q-8,-143.5 -15.5,-139 Z" fill="${C.top}"/><path d="M${n(d * 8)},-142.6 Q${n(d * 13)},-141.4 ${n(d * 15.5)},-139 Q${n(d * 18.6)},-120 ${n(d * 16.4)},-92 L${n(d * 9)},-90.4 Q${n(d * 11.6)},-120 ${n(d * 8)},-142.6 Z" fill="${C.topS}" stroke="none" opacity="0.85"/>` +
      `<path d="M-3.6,-146 L0,-136.4 L3.6,-146 Z" fill="${C.skin}"/><path d="M7,-144 L-1.2,-124 L-4.6,-126.6 L3.6,-146 Z" fill="${C.tie}"/><path d="M-7,-144 L3,-119.4 L6.8,-122 L-3.6,-146 Z" fill="${C.tie}"/><path d="M4.4,-121 Q7.6,-112 5.6,-103 L8.6,-102.6 Q10.8,-112 7.4,-121.4 Z" fill="${C.top}"/>`;
  // ---- head (head space: centre hx, hy; scaled HS about the collar)
  const open = (1 - (st.blink || 0)) * lerp(1, 1.4, shock) * (1 - sus * 0.42) * (1 - shout * 0.35) * (kind === "mother" ? 0.84 : 1), look = st.look ?? fx;
  let mouth;
  if (shout > 0.3) mouth = `<ellipse cx="${n(ex)}" cy="${n(hy + 8.6)}" rx="${n(2.6)}" ry="${n(1.4 + shout * 2.8)}" fill="#5a1f30"/><ellipse cx="${n(ex)}" cy="${n(hy + 9.8 + shout * 1.6)}" rx="1.6" ry="1" fill="#e07a86" stroke="none"/>`;
  else if (shock > 0.4 && !(talk > 0.12)) mouth = `<ellipse cx="${n(ex)}" cy="${n(hy + 8.4)}" rx="1.7" ry="${n(1.2 + shock * 1.2)}" fill="#5a1f30"/>`;
  else if (talk > 0.12) mouth = talkMouth(ex, hy + 8, 2.1, talk);
  else if (sus > 0.3) mouth = `<path d="M${n(ex - 2.2)},${n(hy + 8.6)} Q${n(ex)},${n(hy + 7.6)} ${n(ex + 2.2)},${n(hy + 8.2 - d * 0.6)}" stroke="#6a2a38" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  else { const sm = st.smile ?? (kind === "mother" ? 0.5 : 0.15); mouth = `<path d="M${n(ex - 2.3)},${n(hy + 7.8)} Q${n(ex)},${n(hy + 7.8 + 2.4 * sm - (st.sad || 0) * 2.2)} ${n(ex + 2.3)},${n(hy + 7.6)}" stroke="#6a2a38" stroke-width="0.9" fill="none" stroke-linecap="round"/>`; }
  const bY = hy - 7.4 - shock * 1.8 + sus * 1.4, bw = kind === "boy" ? 1.3 : 0.85;
  const brows = `<path d="M${n(ex - 7)},${n(bY + worry * 1.3 - (d < 0 ? sus * 1.6 : 0))} Q${n(ex - 4.6)},${n(bY - 1 + sus)} ${n(ex - 2)},${n(bY - worry * 1.5 + (d < 0 ? sus * 1.2 : 0))} M${n(ex + 2)},${n(bY - worry * 1.5 + (d > 0 ? sus * 1.2 : 0))} Q${n(ex + 4.6)},${n(bY - 1 + sus)} ${n(ex + 7)},${n(bY + worry * 1.3 - (d > 0 ? sus * 1.6 : 0))}" stroke="${mix(C.hair, INK, 0.3)}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`;
  const cap = (low) => `<path d="M${n(hx - 10.8)},${n(hy + 1)} Q${n(hx - 12.6)},${n(hy - 16)} ${n(hx - 2)},${n(hy - 17.5)} Q${n(hx + 9)},${n(hy - 19)} ${n(hx + 11.2)},${n(hy - 6)} L${n(hx + 10.6)},${n(hy + 1)} Q${n(hx + 8.6 - fx * 3)},${n(hy - low)} ${n(hx + fx * 4.5)},${n(hy - low - (low > 9 ? 3.2 : 1.6))} Q${n(hx - 8.6 - fx * 3)},${n(hy - low)} ${n(hx - 10.8)},${n(hy + 1)} Z" fill="${C.hair}"/>`;
  let hairBack = "", hairFront = "", behind = "";
  if (kind === "mother") {
    hairBack = `<path d="M${n(hx - d * 18)},${n(hy + 5.2)} L${n(hx - d * 4)},${n(hy + 9.8)}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M${n(hx - d * 18)},${n(hy + 5.2)} L${n(hx - d * 4)},${n(hy + 9.8)}" stroke="${T_(TG.pin)}" stroke-width="1.1" stroke-linecap="round"/><circle cx="${n(hx - d * 18.4)}" cy="${n(hy + 5.1)}" r="1.3" fill="${T_(TG.jade)}" ${ik}/><circle cx="${n(hx - d * 10.6)}" cy="${n(hy + 7.6)}" r="5.4" fill="${C.hair}"/>`;
    hairFront = cap(10.5) + `<path d="M${n(hx + fx * 4.5)},${n(hy - 13.4)} Q${n(hx + fx * 3)},${n(hy - 16)} ${n(hx + fx * 1.5)},${n(hy - 18)}" stroke="${mix(C.hair, "#8890b0", 0.45)}" stroke-width="0.6" fill="none"/>`;
    if (st.scarf) hairFront += `<path d="M${n(hx - 11.6)},${n(hy - 3)} Q${n(hx - 13.6)},${n(hy - 17)} ${n(hx - 2)},${n(hy - 18.8)} Q${n(hx + 10)},${n(hy - 20)} ${n(hx + 12)},${n(hy - 5)} Q${n(hx + fx * 4)},${n(hy - 13.5)} ${n(hx - 11.6)},${n(hy - 3)} Z" fill="${W_(TG.scarf, st.warm ?? 0)}" ${ik}/><circle cx="${n(hx - d * 11.6)}" cy="${n(hy + 5)}" r="4.4" fill="${W_(TG.scarf, st.warm ?? 0)}" ${ik}/><path d="M${n(hx + 11.2)},${n(hy - 6.4)} Q${n(hx + fx * 4)},${n(hy - 14.7)} ${n(hx - 10.8)},${n(hy - 4.4)}" stroke="${C.tie}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  } else if (kind === "boy") {
    hairFront = cap(7.4) + [-7, -3.4, 0.4, 4.2].map((x, i) => `<path d="M${n(hx + x + fx * 3)},${n(hy - 9.4)} l${n(1.5)},${n(3.6 + (i % 2) * 1.4)} l1.9,-3.9 Z" fill="${C.hair}" stroke="none"/>`).join("") + `<path d="M${n(hx - 1)},${n(hy - 17.6)} q0.8,-3.4 3.4,-3.6 q-1.6,1.6 -1,3.4 Z" fill="${C.hair}"/>`;
    hairBack = `<path d="M${n(hx - d * 10.6)},${n(hy - 3)} Q${n(hx - d * 13.4)},${n(hy + 5)} ${n(hx - d * 9.6)},${n(hy + 10)} L${n(hx - d * 5)},${n(hy + 8)} Z" fill="${C.hair}"/>`;
  } else {
    hairFront = cap(9) + `<path d="M${n(hx + fx * 4.5)},${n(hy - 11.4)} Q${n(hx + fx * 3)},${n(hy - 15)} ${n(hx + fx * 1.2)},${n(hy - 17.8)}" stroke="${mix(C.hair, "#8890b0", 0.45)}" stroke-width="0.6" fill="none"/>`;
    const b0 = hp(hx - d * 9.4, hy + 7);
    behind = [0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${n(b0[0] - d * (1.5 + Math.sin(i * 0.8) * 1.6))}" cy="${n(b0[1] + 2 + i * 5.6)}" rx="3.4" ry="3.8" transform="rotate(${i % 2 ? 22 : -22} ${n(b0[0] - d * 1.5)} ${n(b0[1] + 2 + i * 5.6)})" fill="${C.hair}"/>`).join("") + `<path d="M${n(b0[0] - d * 1.5 - 4)},${n(b0[1] + 33)} l4,3 l4,-3 l-1.2,9 l-2.8,-3.4 l-2.8,3.4 Z" fill="${C.tie}"/>`;
    hairBack = `<circle cx="${n(hx - d * 9.4)}" cy="${n(hy + 5)}" r="4" fill="${C.hair}"/>`;
  }
  const tiltH = (st.nod || 0) * d - shout * 30 * d + (st.tilt || 0);
  const head = `<g transform="rotate(${n(tiltH)} 0 -143) translate(0,-143) scale(${HS}) translate(0,143)">${hairBack}
    <path d="M${n(hx - fx * 9.6)},${n(hy - 3)} q${n(-fx * 4)},-0.5 ${n(-fx * 3.4)},4.5 q${n(fx * 0.4)},3 ${n(fx * 3.4)},2.6 Z" fill="${C.skin}"/>
    <path d="${headPath(hx, hy, 10.5, kid ? 11.6 : 12.6, fx, 1.05)}" fill="${C.skin}"/>${hairFront}${brows}
    ${eye(ex - 4.3, hy - 1.4, fx < 0 ? V.ew - 0.5 : V.ew, V.eh, look, open, -1, C.iris)}${eye(ex + 4.3, hy - 1.4, fx > 0 ? V.ew - 0.5 : V.ew, V.eh, look, open, 1, C.iris)}
    ${kind === "mother" ? `<path d="M${n(ex - 6.4)},${n(hy + 1.9)} q2,1 4,0.4 M${n(ex + 2.4)},${n(hy + 2.3)} q2,0.6 4,-0.4" stroke="${C.skinS}" stroke-width="0.6" fill="none" stroke-linecap="round"/>` : ""}
    <path d="M${n(ex + fx * 1.5)},${n(hy + 1.6)} q${n(fx * 1.3)},2.3 ${n(-fx * 0.6)},3.1" stroke="${C.skinS}" stroke-width="0.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="${n(ex - 6.5)}" cy="${n(hy + 4.6)}" rx="2.1" ry="1.2" fill="#f08a96" opacity="${kid ? 0.5 : 0.3}" stroke="none"/><ellipse cx="${n(ex + 6.5)}" cy="${n(hy + 4.6)}" rx="2.1" ry="1.2" fill="#f08a96" opacity="${kid ? 0.5 : 0.3}" stroke="none"/>
    ${mouth}</g>`;
  // ---- the basket: on the head, or on the far hip
  const Cb = basketPal(st.warm ?? 0), hTop = hp(hx, hy - 13.4);
  const bHead = st.basket > 0.5 ? `<ellipse cx="${n(hTop[0])}" cy="${n(hTop[1] + 0.6)}" rx="8" ry="2.4" fill="${C.top}" ${ik}/><g transform="translate(${n(hTop[0])},${n(hTop[1] - 1.6)})">${basketArt(Cb, st.cakes ?? 5)}</g>` : "";
  const bHip = st.hip > 0.5 ? `<g transform="translate(${n(-d * 22)},-97) rotate(${n(-d * 14)})">${basketArt(Cb, st.cakes ?? 5)}</g>` : "";
  const upper = `${behind}${st.basket > 0.5 ? "" : bHip + arm(F, false)}${torso}${lap}${head}${bHead}${st.basket > 0.5 ? arm(F, false) : ""}${arm(N, true, finger)}`;
  const svg = (sit === 2 || climb > 0.5 || st.shadow === false ? "" : shadow(p, kid ? 0.24 : 0.32)) + `<g class="ol" transform="${place(p, lean)} translate(0,${n(-hop * k)}) scale(${S})"><g transform="scale(1,${LS})">${lower}</g><g transform="translate(0,${n(UB)})">${upper}</g></g>`;
  const scr = (lx, ly) => toScreen(p, lean, lx * S, (ly + UB) * S - hop), hc = hp(hx, hy), tipL = finger ? [N[2][0] + (finger[0] * 9), N[2][1] + finger[1] * 9] : N[2];
  const fc = scr(hc[0], hc[1]);
  return { svg, p, k, face: { x: fc.x, y: fc.y, r: 13 * HS * S * k }, mouth: scr(hp(ex, 0)[0], hp(0, hy + 8)[1]), hand: scr(N[2][0], N[2][1]), tip: scr(tipL[0], tipL[1]), sleeve: scr(d * 17, -116), top: scr(hTop[0], hTop[1]) };
}
export const stepmother = (c, st, t) => person("mother", c, st, t);
export const vasilisa = (c, st, t) => person("sister", c, st, t);
export const stepsister = (c, st = {}, t) => person(st.which ? "sis2" : "sis1", c, st, t);
