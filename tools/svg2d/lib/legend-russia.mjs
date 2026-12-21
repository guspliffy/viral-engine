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
//   agarics(c, { X, Z, n, size, seed }) fly agaric clump, nettles(c, X, Z, seed, size) (undergrowth); skull(x, y, k, { v: jawless | nest | mossy | eye }) variants;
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
const n2 = (v) => Math.round(v * 100) / 100;   // two decimals for the head's small shapes
function spline(a, closed = true) {
  const N = a.length, g = (i) => closed ? a[(i + N) % N] : a[Math.max(0, Math.min(N - 1, i))];
  let d = `M${n2(a[0][0])},${n2(a[0][1])}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); d += ` C${n2(p1[0] + (p2[0] - p0[0]) / 6)},${n2(p1[1] + (p2[1] - p0[1]) / 6)} ${n2(p2[0] - (p3[0] - p1[0]) / 6)},${n2(p2[1] - (p3[1] - p1[1]) / 6)} ${n2(p2[0])},${n2(p2[1])}`; }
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
  for (let i = 0; i < 7; i++) { const z = 4.5 + hash(i * 3.7 + 2) * 7, side = i % 2 ? 1 : -1; trees.push({ z, x: px(z) + side * (1.3 + hash(i * 5.3) * 2.6), kind: "m", i: i + 50 }); }   // fly agaric clumps by the path
  trees.sort((a, b) => b.z - a.z);
  const riders = (o.riders || []).slice().sort((a, b) => (b.Z ?? 7) - (a.Z ?? 7));
  let mid = "";
  for (const tr of trees) {
    while (riders.length && (riders[0].Z ?? 7) > tr.z) mid += rider(c, riders.shift(), t);
    if (tr.kind === "m") { mid += agarics(c, { X: tr.x, Z: tr.z, seed: tr.i }); continue; }
    mid += tr.kind === "b" ? birch(c, { X: tr.x, Z: tr.z, h: 8 + hash(tr.i) * 5, w: 0.18 + hash(tr.i * 3) * 0.1, seed: tr.i }, t) : spruce(c, { X: tr.x, Z: tr.z, h: 10 + hash(tr.i) * 7, seed: tr.i });
  }
  while (riders.length) mid += rider(c, riders.shift(), t);
  let front = mistBand(H * 0.78, 0.06 * (o.fog ?? 1), 61);
  front += agarics(c, { X: -1.05, Z: 3.4, seed: 71, n: 3, size: 1.05 }) + agarics(c, { X: 1.3, Z: 3.7, seed: 73, n: 2, size: 1.1 });   // two big clumps in the foreground corners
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
// skull(x, y, k, { eyes 0..1, jaw 0..1, rot deg, glow 0..1 (halo), look -1..1 (the eye lights slide), v: "" | "jawless" | "nest" (a bird's nest on the crown) | "mossy" | "eye" (only the eye on side o.side = -1 | 1 is lit) })  k px per cm, origin = the skull's centre
export function skull(x, y, k, o = {}) {
  const e = clamp(o.eyes ?? 0), V = o.v || "", lw = n(Math.min(0.9, 2.4 / k)), ik = `stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"`, jaw = clamp(o.jaw ?? 0) * 3, lk = (o.look || 0) * 1.2;
  const bone = T_(GC.bone), boneS = T_(GC.boneS), boneD = T_(GC.boneD);
  let s = `<path d="M-8.4,1 Q-10.2,-4 -9,-8.6 Q-6,-13.6 0,-13.8 Q6,-13.6 9,-8.6 Q10.2,-4 8.4,1 Q7.6,3.4 5.6,4 L5.2,6.4 L-5.2,6.4 L-5.6,4 Q-7.6,3.4 -8.4,1 Z" fill="${bone}" ${ik}/>`;
  s += `<path d="M5.6,-12 Q9.4,-8 8.8,-1 Q8,2.6 5.6,4 L5.2,6.4 L3.4,6.4 Q6.6,0 5.6,-12 Z" fill="${boneS}" stroke="none" opacity="0.8"/><path d="M-6.6,-10.6 Q-3,-12.6 1,-12.2" stroke="${mix(bone, "#ffffff", 0.5)}" stroke-width="${n(lw * 1.4)}" fill="none" stroke-linecap="round"/>`;
  if (V === "mossy") s += [[-3.4, -11.6, 4.2, 2.2], [6.4, -4.6, 2.2, 3.4], [-7.2, -3, 1.8, 2.6], [1, -9.4, 2.2, 1.2]].map(([mx, my, rx, ry], i) => `<ellipse cx="${mx}" cy="${my}" rx="${rx}" ry="${ry}" fill="${T_(i % 2 ? "#55643c" : "#6a7a44")}" opacity="0.92"/>`).join("") + [[-5, -13], [-2.4, -13.6], [0.6, -13.9], [7.4, -7.6]].map(([mx, my], i) => `<path d="M${mx},${my + 1.2} l${i % 2 ? -0.5 : 0.5},-2.6 M${mx + 0.8},${my + 1.2} l0.4,-2.2" stroke="${T_("#55643c")}" stroke-width="0.7" fill="none" stroke-linecap="round"/>`).join("");
  // sockets
  const sock = (g) => `<path d="M${g * 1.2},-3.6 Q${g * 1.4},-6.6 ${g * 4.2},-6.8 Q${g * 7},-6.4 ${g * 6.8},-3.4 Q${g * 6.2},-0.6 ${g * 3.8},-0.6 Q${g * 1.6},-0.8 ${g * 1.2},-3.6 Z"`;
  s += `${sock(-1)} fill="${boneD}" ${ik}/>${sock(1)} fill="${boneD}" ${ik}/>`;
  s += `<path d="M-1.2,1.4 L0,-1.2 L1.2,1.4 Q0,2.2 -1.2,1.4 Z" fill="${boneD}" ${ik}/>`;
  // teeth + jaw
  if (V !== "jawless") s += `<g transform="translate(0,${n(jaw)})"><path d="M-5.4,6.2 L5.4,6.2 L5,9.4 Q0,11 -5,9.4 Z" fill="${bone}" ${ik}/>${[-3.6, -1.2, 1.2, 3.6].map((xx) => `<path d="M${xx},6.4 L${xx},9.6" stroke="${boneD}" stroke-width="${n(lw * 0.8)}"/>`).join("")}</g>`;
  s += `<path d="M-5,4.4 L5,4.4 L5,6.4 L-5,6.4 Z" fill="${mix(bone, "#ffffff", 0.2)}" ${ik}/>${[-2.5, 0, 2.5].map((xx) => `<path d="M${xx},4.4 L${xx},6.4" stroke="${boneD}" stroke-width="${n(lw * 0.8)}"/>`).join("")}`;
  if (e > 0.01) {
    s += [-1, 1].filter((g) => V !== "eye" || g === (o.side ?? 1)).map((g) => `<ellipse cx="${n(g * 4 + lk)}" cy="-3.6" rx="${n(2.3 * e)}" ry="${n(2 * e)}" fill="${EYE}" stroke="none"/><ellipse cx="${n(g * 4 + lk)}" cy="-3.8" rx="${n(1.1 * e)}" ry="${n(0.95 * e)}" fill="${EYEL}" stroke="none"/>`).join("");
    s += lightBlobs(V === "eye" ? (o.side ?? 1) * 4 : 0, -3.6, V === "eye" ? [12, 7, 4.4] : [16, 9, 5.4], EYEG, [0.3 * e * (o.glow ?? 1), 0.4 * e * (o.glow ?? 1), 0.45 * e], 77, 0.7);
  }
  if (V === "nest") s += `<path d="M-6.6,-12.4 Q-7,-8 0,-7.6 Q7,-8 6.6,-12.4 Z" fill="${T_("#6e5230")}" stroke="${INK}" stroke-width="${lw}"/>` + [[-7.4, -12, -2, -16], [-4.4, -13.4, -5, -17.6], [2, -13.4, 4.6, -17.2], [6.8, -12.4, 9.6, -15.2], [-2, -12.6, 0.4, -16.4], [4.6, -12.2, 8, -13.2], [-8, -10.6, -10.8, -12.8]].map(([x1, y1, x2, y2]) => `<path d="M${x1},${y1} L${x2},${y2}" stroke="${T_("#8a6a3e")}" stroke-width="0.9" stroke-linecap="round"/>`).join("") + [[-2.2, -11.6], [0.6, -12], [3.2, -11.4]].map(([x1, y1]) => `<ellipse cx="${x1}" cy="${y1}" rx="1.4" ry="1.8" fill="${T_("#a8c8c4")}" stroke="${INK}" stroke-width="${lw * 0.8}"/>`).join("") + `<path d="M-6.4,-10.6 Q0,-8.2 6.4,-10.6" stroke="${T_("#4a3420")}" stroke-width="1.2" fill="none" stroke-linecap="round"/>`;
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
  const p = P(c, o.X ?? 0, o.Y ?? 0, Z), k = p.s / 100, f = clamp(o.fill ?? 1), ik = `stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"`, hh = lerp(14, 44, f);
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

// ---------------------------------------------------------------- undergrowth: fly agarics (the one red in the green) and nettles + roots at the fence foot
//   agarics(c, { X, Z, n (2-4 caps), size, seed })  nettles(c, X, Z, seed, size)
const CAPC = "#b8302c";
export function agarics(c, o = {}) {
  const Z = o.Z ?? 6; if (!vis(c, Z)) return "";
  const b = board(c, o.X ?? 0, 0, Z, o.size ?? 1), sd = o.seed ?? 1, cnt = o.n ?? 2 + Math.floor(hash(sd * 1.3) * 3);
  const cap = mix(S_(CAPC), CAPC, 0.55), capD = mix(cap, "#2a0a0a", 0.4), dotc = mix(S_("#efe6d4"), "#efe6d4", 0.5), stem = mix(S_("#e0d8c0"), "#e0d8c0", 0.3), stemD = mix(stem, "#4a4030", 0.4), lw = n(Math.max(0.8, b.lw * 0.7));
  const ms = []; for (let i = 0; i < cnt; i++) ms.push({ x: (i - (cnt - 1) / 2) * 0.15 + jit(sd * 5 + i, 0.05), r: (0.055 + hash(sd * 3 + i * 1.7) * 0.05) * (i === 0 ? 1.35 : 1), h: 0.07 + hash(sd + i * 2.3) * 0.1, tilt: jit(sd * 7 + i, 0.3), i });
  ms.sort((a2, b2) => a2.r - b2.r);
  let s = "";
  for (const m of ms) { const xt = m.x + m.tilt * m.h * 0.5, sw = m.r * 0.3, r = m.r, h = m.h;
    s += `<path d="M${b.pt(m.x - sw, 0)} L${b.pt(xt - sw * 0.65, h)} L${b.pt(xt + sw * 0.65, h)} L${b.pt(m.x + sw, 0)} Z" fill="${stem}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"/><path d="M${b.pt(xt + sw * 0.15, h * 0.9)} L${b.pt(m.x + sw * 0.4, 0)} L${b.pt(m.x + sw, 0)} L${b.pt(xt + sw * 0.65, h)} Z" fill="${stemD}" opacity="0.6"/>`;
    s += `<path d="M${b.pt(xt - sw * 1.1, h * 0.62)} Q${b.pt(xt, h * 0.5)} ${b.pt(xt + sw * 1.1, h * 0.62)}" stroke="${stemD}" stroke-width="${lw}" fill="none"/>`;
    s += `<path d="M${b.pt(xt - r, h)} Q${b.pt(xt - r * 1.05, h + r * 1.05)} ${b.pt(xt, h + r)} Q${b.pt(xt + r * 1.05, h + r * 1.05)} ${b.pt(xt + r, h)} Q${b.pt(xt, h - r * 0.28)} ${b.pt(xt - r, h)} Z" fill="${cap}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"/>`;
    s += `<path d="M${b.pt(xt - r * 0.95, h + r * 0.1)} Q${b.pt(xt, h - r * 0.35)} ${b.pt(xt + r * 0.95, h + r * 0.1)} Q${b.pt(xt, h - r * 0.1)} ${b.pt(xt - r * 0.95, h + r * 0.1)} Z" fill="${capD}" opacity="0.7"/>`;
    for (let j = 0; j < 5; j++) { const a = (-0.78 + j * 0.39 + jit(m.i * 9 + j, 0.12)) * 1, dx = Math.sin(a) * r * 0.74, dy = h + r * (0.28 + 0.6 * Math.cos(a * 1.1) * (0.55 + 0.45 * hash(m.i * 5 + j))), rr = r * (0.09 + hash(m.i * 3 + j * 2) * 0.07);
      s += `<ellipse cx="${n(b.x(xt + dx))}" cy="${n(b.y(dy))}" rx="${n(Math.max(0.8, rr * b.k))}" ry="${n(Math.max(0.6, rr * b.k * 0.72))}" fill="${dotc}"/>`; } }
  return s;
}
export function nettles(c, X, Z, seed = 1, sz = 1) {
  if (!vis(c, Z)) return "";
  const b = board(c, X, 0, Z, sz), dark = S_("#2e4a26"), lite = S_("#4d6e34"), root = S_("#3a281a"), lw = n(Math.max(0.7, b.lw * 0.5)); let s = "";
  for (let i = 0; i < 2; i++) { const g = i ? 1 : -1, l = 0.16 + hash(seed + i) * 0.2; s += ln(`M${b.pt(g * 0.03, 0.03)} Q${b.pt(g * l * 0.5, 0.0 + jit(seed * 3 + i, 0.03))} ${b.pt(g * l, 0.0 + jit(seed + i * 5, 0.02))}`, root, Math.max(1.2, b.k * 0.02)); }
  for (let i = 0; i < 3; i++) { const x0 = (i - 1) * 0.06, lean = (i - 1) * 0.1 + jit(seed * 2 + i, 0.05), h = 0.26 + hash(seed + i * 1.9) * 0.18;
    s += ln(`M${b.pt(x0, 0)} Q${b.pt(x0 + lean * 0.4, h * 0.5)} ${b.pt(x0 + lean, h)}`, dark, Math.max(1.2, b.k * 0.012));
    for (let j = 1; j <= 3; j++) { const u = j / 3.4, lx = x0 + lean * u * u, ly = h * u;
      for (const g of [-1, 1]) { const L2 = 0.1 * (1.15 - u * 0.5) * sz, T = [lx + g * L2, ly + 0.035], pts = [[lx, ly]];
        for (const f of [0.28, 0.52, 0.76]) pts.push([lerp(lx, T[0], f), lerp(ly, T[1], f) + 0.02 * (1 - f) + 0.007]);
        pts.push(T); for (const f of [0.74, 0.5, 0.26]) pts.push([lerp(lx, T[0], f), lerp(ly, T[1], f) - 0.014]);
        s += `<path d="M${pts.map(([x, y]) => b.pt(x, y)).join(" L")} Z" fill="${(i + j) % 2 ? dark : lite}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"/>`; } } }
  return s;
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
  const Hh = YARD.hut, turn = clamp(o.turn ?? 1), th = lerp(Math.PI + 0.55, 0.42, ease(turn)), cs = Math.cos(th), sn = Math.sin(th), step = o.step ?? 0, lift = Math.abs(Math.sin(step * Math.PI)) * clamp(o.walk ?? 0) * 0.5;
  const HX = Hh.X + (o.dx || 0), HZ = Hh.Z + (o.dz || 0), Y0 = Hh.legH + lift * 0.15, hw = Hh.w / 2, hd2 = Hh.d / 2, WH = Hh.wall;
  const W3 = (u, y, v) => P(c, HX + u * cs + v * sn, y, HZ - u * sn + v * cs);
  const cam = { x: c.x, z: c.z };
  const vis3 = (u, v, nu, nv) => { const nx = nu * cs + nv * sn, nz = -nu * sn + nv * cs, px = HX + u * cs + v * sn, pz = HZ - u * sn + v * cs; return (cam.x - px) * nx + (cam.z - pz) * nz > 0; };
  const k0 = W3(0, Y0, 0).s, lw = LW(k0), ik = `stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round"`;
  let legs = "", body = "";
  // legs: feathered thigh, scaly yellow shank bent backwards, three front toes + a spur
  [-1, 1].forEach((g, li) => {
    const wk = clamp(o.walk ?? 0), ph = step * Math.PI * 2 + (li ? Math.PI : 0), up = Math.max(0, Math.sin(ph)) * wk, fw = Math.sin(ph) * 0.4 * wk;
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
// no two fence skulls alike: by rank along the fence (0 = nearest the gate on the left, 1 = nearest on the right ...)
const SKV = { 3: { v: "jawless" }, 4: { v: "eye", side: -1 }, 6: { v: "nest", rot: 16 }, 9: { v: "mossy" }, 12: { v: "jawless", rot: -9 }, 15: { v: "mossy", rot: 8 } };
const YARD_CLUMPS = [[-3.2, 6.4, 3], [-2.1, 7.6, 7], [-1.0, 5.8, 11], [1.1, 6.6, 5], [2.3, 7.9, 9], [3.5, 6.2, 13], [0.35, 8.3, 17]];
export function yard(c, t = 0, o = {}) {
  const sb = skyBack(c, t, { moon: o.moon }); let back = sb.svg;
  back += spruceWall(c, sb.hy + 30, 11, 300, M.hill[0], 0.05) + mistBand(sb.hy + 50, 0.12) + spruceWall(c, sb.hy + 100, 15, 460, M.hill[2], 0.1);
  const gY = P(c, 0, 0, 80).y;
  back += `<path d="M-40,${n(gY)} L${W + 40},${n(gY)} L${W + 40},${H + 40} L-40,${H + 40} Z" fill="${S_(GC.groundD)}"/>` + mistBand(P(c, 0, 0, 20).y, 0.08, 55);
  back += flat(ring(P(c, YARD.hut.X, 0, YARD.hut.Z).x, P(c, 0, 0, YARD.hut.Z).y, 2.6 * P(c, 0, 0, YARD.hut.Z).s, 3, 0.1, 18, 0.18), S_(GC.ground), `opacity="0.8"`);
  for (const [X, Z, sd] of YARD_CLUMPS.slice().sort((a, b) => b[1] - a[1])) back += agarics(c, { X, Z, seed: sd });   // the one red in the green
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
    if (hash(q.i * 7 + q.g * 3 + 5) > 0.3) fence += nettles(c, q.x, q.z - 0.05, q.i * 7 + (q.g > 0 ? 3 : 0), 1);   // nettles + creeping roots at the foot
    if (!empty) { const sp = P(c, q.x, q.hgt + 0.06, q.z), VAR = SKV[rank] || {}; fence += skull(sp.x, sp.y, sp.s / 100 * 0.82 * (o.skullK ?? 1), { eyes: lit * (o.flick ? 0.85 + 0.15 * Math.sin(t * 7 + rank) : 1), glow: o.glow ?? 1, jaw: VAR.v === "jawless" ? 0 : o.jaw ? 0.3 + 0.3 * Math.sin(t * 5 + rank) : 0, look: o.look ?? 0, rot: VAR.rot ?? jit(rank * 3.1, 7), v: VAR.v, side: VAR.side }); skulls.push({ x: sp.x, y: sp.y, r: sp.s * 0.08, rank }); }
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
//   head v3: ONE profile with a frontal eye; detail tiers by k (px per body unit): T1 always, T2 k >= 7, T3 k >= 14. Eye anchor (3.7,-5.6), mouth (8.4,12.4) in head units.
//         underlit 0..1 (1 = lit from below by a skull: G1/G2 lit planes, dark top of the face; 0 = normal; candle scenes pass warm and 0), shh 0..1 (near hand under the chin,
//         index across the lips, 12 deg; the wrist lands at body (33.6,-101.3), further than her arm reaches at rest, so check the arm in a full figure), glint is raised to 0.6 x underlit.
const YG = { nail: "#4a3e2e", skin: "#dcbf9a", skinS: "#9a7c68", dress: "#3c4632", dressS: "#262e20", patch: "#6e4c2e", apron: "#7a7258", shawl: "#4e2a20", wood: "#7a5634", woodD: "#4e3420", broom: "#9a8250", hair: "#dcd8cc", hairS: "#8e8a82", scarf: "#a6301e", scarfS: "#6a1a14" };
// the head's own colours (head v3): [own hex, share of the own colour kept; the rest is the mood light]. iris, eye highlight, tooth glint are never tinted.
const HD = { skin: ["#dcbf9a", 0.75], skinL: ["#f0deb8", 0.75], skinS: ["#9a7c68", 0.6], skinD: ["#5e4444", 0.6], WR: ["#735a49", 0.6], lid: ["#9a6a5c", 0.6], rim: ["#9a4034", 0.6], blush: ["#b4563e", 0.6], lip: ["#6e3e44", 0.6], gum: ["#5a1a1a", 0.6], spot: ["#8a6a48", 0.6],
  white: ["#e6dfba", 0.75], whiteS: ["#bdb48a", 0.75], iris: ["#f2d53a", 1], irisRing: ["#b88a14", 1], tooth: ["#8d99a6", 0.8], toothS: ["#4a5360", 0.8], toothL: ["#dfe8f0", 0.8], rust: ["#8a4a22", 0.7],
  hair: ["#dcd8cc", 0.6], hairL: ["#f6f3ea", 0.6], hairS: ["#8e8a82", 0.6], hairY: ["#cbbf98", 0.6], hairFar: ["#b9b6ac", 0.6], scarf: ["#a6301e", 0.7], scarfS: ["#6a1a14", 0.7], scarfL: ["#c4482a", 0.7], band: ["#4a1512", 0.7],
  bone: ["#eadfc4", 0.7], ochre: ["#d9a53a", 0.7], linen: ["#d9d0b8", 0.7], patch: ["#56666c", 0.7], copper: ["#c07a3c", 0.7], bag: ["#8a6266", 0.6], sock: ["#6e5254", 0.6], horn: ["#c9b06a", 0.7], nailT: ["#4a3e2e", 0.7] };
export function yaga(c, st = {}, t = 0) {
  const Z = st.Z ?? 5; if (!vis(c, Z)) return { svg: "", p: null };
  const C = {}; for (const k in YG) C[k] = T_(YG[k], st.warm ?? 0); C.skin = mix(T_(YG.skin, st.warm ?? 0), YG.skin, 0.75); C.skinS = mix(T_(YG.skinS, st.warm ?? 0), YG.skinS, 0.6); C.hair = W_(YG.hair);
  const p = P(c, st.X ?? 0, st.Y ?? 0, Z), k = p.s / 100 * (st.size ?? 1), d = (st.dir ?? 1) < 0 ? -1 : 1, ik = `stroke="${INK}" stroke-width="${n(Math.max(0.7, 2 / k))}" stroke-linejoin="round"`;
  const pt2 = (x, y) => `${n(x * d)},${n(y)}`;
  const lean = clamp(st.lean || 0), rec = clamp(st.recoil || 0), md = clamp(st.mortar || 0), wind = st.wind ?? md;
  const hx = 18 + lean * 14 - rec * 12, hy = -154 + lean * 8 - rec * 6, HK = 1.7;   // head centre (hunched forward)
  const shh = clamp(st.shh || 0);
  let s = "";
  // ---- lower body: a long ragged dress and bast shoes, or the mortar
  if (md < 0.5) {
    s += `<path d="M${pt2(-7, -2)} q${n(-6 * d)},-1 ${n(-10 * d)},-6 l${n(9 * d)},-2 Z M${pt2(8, -2)} q${n(9 * d)},0 ${n(14 * d)},-5 l${n(-11 * d)},-3 Z" fill="${T_("#8a7a5a")}" ${ik}/>`;
    const hem = Array.from({ length: 13 }, (_, i) => `L${pt2(lerp(26, -24, i / 12), -4 - (i % 2 ? 5 : 0) - hash(i * 3.3) * 4)}`).join(" ");
    s += `<path d="M${pt2(15, -96)} C${pt2(22, -60)} ${pt2(27, -30)} ${pt2(26, -4)} ${hem} C${pt2(-27, -30)} ${pt2(-24, -64)} ${pt2(-15, -96)} Z" fill="${C.dress}" ${ik}/>`;
    s += `<path d="M${pt2(-10, -90)} Q${pt2(-17, -50)} ${pt2(-20, -8)} M${pt2(2, -92)} Q${pt2(4, -50)} ${pt2(5, -6)}" stroke="${C.dressS}" stroke-width="0.8" fill="none"/>`;
    s += `<path d="M${pt2(4, -94)} L${pt2(19, -92)} Q${pt2(22, -55)} ${pt2(20, -30)} L${pt2(6, -32)} Q${pt2(8, -60)} ${pt2(4, -94)} Z" fill="${C.apron}" ${ik}/><path d="M${pt2(-16, -46)} l${n(9 * d)},-1 l1,9 l${n(-9 * d)},1 Z" fill="${C.patch}" ${ik}/><path d="M${pt2(-15, -45)} l${n(7 * d)},7" stroke="${INK}" stroke-width="0.5"/>` +
      `<path d="M${pt2(6.4, -38)} L${pt2(20.4, -36)} L${pt2(20.2, -31)} L${pt2(6, -33)} Z" fill="${T_("#8a2a22")}" stroke="none"/>` + [0, 1, 2, 3].map((i) => `<path d="M${pt2(8.6 + i * 3.4, -35)} l${n(1.2 * d)},-1.4 l${n(1.2 * d)},1.4 l${n(-1.2 * d)},1.4 Z" fill="${T_("#c8a040")}"/>`).join("") +
      [0, 1, 2, 3, 4].map((i) => ln(`M${pt2(-16.4 + i * 2.2, -46.6)} l${n(0.6 * d)},-1.2`, "#d8cca0", 0.4)).join("") + `<path d="M${pt2(-24, -70)} l${n(7 * d)},-1 l1,7 l${n(-7 * d)},1 Z" fill="${T_("#5a4a3a")}" ${ik}/>` + [0, 1, 2].map((i) => ln(`M${pt2(-23.6 + i * 2.4, -71.2)} l${n(0.5 * d)},-1.1`, "#d8cca0", 0.4)).join("");
  }
  // ---- arms (bony), computed first so the far arm sits behind the body
  const L3 = (a, b, u) => a.map((q, i) => [lerp(q[0], b[i][0], u), lerp(q[1], b[i][1], u)]);
  const sh = [10 + lean * 8 - rec * 6, -126 + lean * 6], shF = [-6 + lean * 8 - rec * 6, -128 + lean * 6];
  let N = [sh, [17, -112], [22, -98]], F = [shF, [0, -114], [6, -100]];
  const pose = (A, B, u) => L3(A, B, clamp(u));
  if (st.point) N = pose(N, [sh, [34, -128], [56, -134]], st.point);
  if (st.reach) N = pose(N, [sh, [32, -122], [50, -118]], st.reach);
  if (st.give) N = pose(N, [sh, [30, -120], [44, -112]], st.give);
  if (st.clapWind) { N = pose(N, [sh, [40, -104], [52, -114]], st.clapWind); F = pose(F, [shF, [6, -106], [6, -118]], st.clapWind); }
  if (st.clap) { N = pose(N, [sh, [30, -104], [34, -116]], st.clap); F = pose(F, [shF, [16, -106], [31, -116]], st.clap); }
  if (rec) { N = pose(N, [sh, [38, -146], [46, -176]], rec); F = pose(F, [shF, [-26, -146], [-34, -176]], rec); }
  if (md > 0.5) { N = [sh, [30, -140], [40, -150]]; F = [shF, [-14, -116], [-30, -104]]; }
  if (shh > 0.02 && md < 0.5) { const wt = [hx + 9.2 * HK, hy + 31 * HK]; N = pose(N, [sh, [wt[0] - 20, wt[1] + 4], wt], shh); }   // shh: the wrist under the chin (head space 9.2, 31)
  const armArt = (J, near) => { const J2 = J.map((q) => [q[0] * d, q[1]]), w = J2[2], e = J2[1], rot = Math.atan2(w[0] - e[0], -(w[1] - e[1])) * 180 / Math.PI;
    return limb(J2, 6.4, near ? C.dress : C.dressS, near ? C.dressS : null) + limb([e, w], 4.2, near ? C.skin : C.skinS, null) + hand(w[0], w[1], 0.9, { rot: rot + (near ? 0 : 0), skin: YG.skin, grip: near ? (st.point ? 0.15 : st.give ? 0.85 : st.clap ? 0.1 : md > 0.5 ? 0.9 : 0.45) : (st.broom || md > 0.5 ? 0.9 : 0.5), spread: st.reach || rec ? 0.9 : 0.3, fade: 0, flip: d < 0 }); };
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
  // a necklace of small bones, teeth and one red bead on a cord (over the shawl)
  { const nk = (u) => [lerp(-8, 14 + lean * 8, u) , -140 + lean * 5 + Math.sin(u * Math.PI) * 9];
    s += ln(Array.from({ length: 9 }, (_, i) => { const [x, y] = nk(i / 8); return `${i ? "L" : "M"}${pt2(x, y)}`; }).join(" "), "#2a1a10", 0.6);
    s += Array.from({ length: 7 }, (_, i) => { const [x, y] = nk((i + 1) / 8); if (i === 3) return `<circle cx="${n(x * d)}" cy="${n(y + 1.6)}" r="1.6" fill="${T_("#a8202a")}" stroke="${INK}" stroke-width="0.4"/>`;
      return i % 2 ? `<path d="M${pt2(x - 0.7, y)} L${pt2(x + 0.7, y)} L${pt2(x + 0.3, y + 3.2)} L${pt2(x - 0.3, y + 3.2)} Z" fill="${W_("#ece2c4")}" stroke="${INK}" stroke-width="0.35"/>` : `<path d="M${pt2(x, y)} L${pt2(x + 0.3, y + 3.6)}" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/><path d="M${pt2(x, y)} L${pt2(x + 0.3, y + 3.6)}" stroke="${W_("#e0d4b0")}" stroke-width="1.1" stroke-linecap="round"/>`; }).join(""); }
  // shawl fringe + a woven band of faded roses
  s += Array.from({ length: 16 }, (_, i) => { const u = i / 15, x = lerp(17, -18, u), y = -110 - Math.abs(u * 8 - 4) * 3 - (Math.round(u * 8) % 2) * 3; return ln(`M${pt2(x, y)} l${n(d * Math.sin(t * 3.2 + i * 1.7) * 0.5)},${n(3 + hash(i * 3) * 2.5)}`, mix(C.shawl, "#000000", 0.2), 0.6); }).join("");
  s += [[-12, -128], [-4, -132], [6, -126], [-14, -118], [12, -118]].map(([x, y], i) => `<circle cx="${n(x * d)}" cy="${y}" r="1.7" fill="${mix(C.shawl, "#c86a5a", 0.45)}"/><circle cx="${n(x * d)}" cy="${y}" r="0.7" fill="${mix(C.shawl, "#e8a060", 0.5)}"/>` + `<path d="M${pt2(x + 1.4, y + 1)} q1.4,1 2.6,0.2" stroke="${mix(C.shawl, "#5a7a4a", 0.5)}" stroke-width="0.7" fill="none"/>`).join("");
  // ---- the mortar (in front of the legs)
  if (md > 0.5) s += `<path d="M${pt2(-34, -96)} L${pt2(34, -96)} Q${pt2(30, -50)} ${pt2(20, -26)} Q${pt2(0, -20)} ${pt2(-20, -26)} Q${pt2(-30, -50)} ${pt2(-34, -96)} Z" fill="${C.wood}" ${ik}/><ellipse cx="0" cy="-96" rx="34" ry="6.4" fill="${C.woodD}" ${ik}/>` +
    [-20, -7, 7, 20].map((x) => ln(`M${pt2(x, -91)} Q${pt2(x * 0.95, -60)} ${pt2(x * 0.6, -26)}`, C.woodD, 0.9)).join("") + [-84, -44].map((y) => `<path d="M${pt2(-33 + (y + 96) * 0.12, y)} Q${pt2(0, y + 5)} ${pt2(33 - (y + 96) * 0.12, y)}" stroke="${T_("#3a3a40")}" stroke-width="3" fill="none"/>`).join("") +
    [0, 1, 2].map((i) => ln(`M${pt2(-30 - i * 4, -40 + i * 14)} Q${pt2(-70 - i * 10, -30 + i * 18)} ${pt2(-120 - i * 16, -36 + i * 24)}`, mix(C.broom, "#ffffff", 0.3), 1.6, `opacity="${n(0.5 - i * 0.12)}"`)).join("");
    [-16, -4, 8, 20].map((x) => ln(`M${pt2(x, -95)} L${pt2(x * 0.75, -6)}`, C.woodD, 0.9)).join("") + [-78, -30].map((y) => `<path d="M${pt2(-30 + (y + 100) * 0.08, y)} Q${pt2(0, y + 4)} ${pt2(30 - (y + 100) * 0.08, y)}" stroke="${T_("#3a3a40")}" stroke-width="3" fill="none"/>`).join("");
  // ---- head v3 (the creative head's spec, 29 Nov 2026): ONE profile, one big frontal eye, the nose in the contour, three-tone cut-paper planes,
  // iron teeth that read as metal, a bordered scarf over a linen cap, five hair hanks, the shh finger. Head space = hp(); stroke widths are body units.
  const blink = clamp(st.blink || 0), grin = clamp(st.grin || 0), talk = clamp(st.talk || 0), sniff = clamp(st.sniff || 0), lk = st.look ?? 0.6, ul = clamp(st.underlit || 0);
  const gl = Math.max(clamp(st.glint ?? 0), ul * 0.6), warm = st.warm ?? 0;
  const T2 = k >= 7, T3 = k >= 14, tiny = k < 3, ow = clamp(lerp(0.7, 0.5, (k - 4) / 10), 0.5, 0.7);
  const HC = {}; for (const kk in HD) HC[kk] = mix(T_(HD[kk][0], warm), HD[kk][0], HD[kk][1]);
  const G1 = "#d2ec7a", G2 = "#a9bd6a", UC = (a, b, u = ul) => (u > 0 ? mix(a, b, u) : a);
  // sniff: the nose tip turns up (tip points move 3.5 x sniff, the underside corner half)
  const sw = (x, y) => (sniff && x >= 15.5 && y >= 8.3 && y <= 13.0) ? -3.5 * sniff : (sniff && Math.abs(x - 15) < 0.05 && Math.abs(y - 10.7) < 0.05) ? -1.75 * sniff : 0;
  const hp = (x, y) => [(hx + x * HK) * d, hy + (y + sw(x, y)) * HK];
  const hpt = (x, y) => { const q = hp(x, y); return `${n2(q[0])},${n2(q[1])}`; };
  const sway = (i) => Math.sin(t * 3.2 + i * 1.7) * 1.6 * (0.4 + wind);
  const SP = (a, cl = true) => spline(a.map(([x, y]) => hp(x, y)), cl);
  const HPATH = (str) => str.replace(/(-?\d+\.?\d*),(-?\d+\.?\d*)/g, (_, a, b) => hpt(+a, +b));
  const poly = (a) => "M" + a.map(([x, y]) => hpt(x, y)).join(" L") + " Z";
  const PL = (a, fill, extra = "") => `<path d="${poly(a)}" fill="${fill}" stroke="none" ${extra}/>`;
  const LN = (a, col, w, extra = "") => ln(SP(a, false), col, w, extra);
  const OUT = (w) => `stroke="${INK}" stroke-width="${n2(w)}" stroke-linejoin="round"`;
  const RB = (cs, ws) => ribbon(cs.map(([x, y]) => hp(x, y)), ws.map((w) => w * HK));
  const dot = (x, y, r, fill, extra = "") => { const q = hp(x, y); return `<circle cx="${n2(q[0])}" cy="${n2(q[1])}" r="${n2(r * HK)}" fill="${fill}" ${extra}/>`; };
  const elp = (x, y, rx, ry, fill, extra = "") => { const q = hp(x, y); return `<ellipse cx="${n2(q[0])}" cy="${n2(q[1])}" rx="${n2(rx * HK)}" ry="${n2(ry * HK)}" fill="${fill}" ${extra}/>`; };
  // an offset line along a ribbon (o = -1..1 of the half width)
  const edgeLine = (cs, ws, o) => spline(cs.map(([x, y], i) => { const a = cs[Math.max(0, i - 1)], b = cs[Math.min(cs.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = ws[i] / 2 * o; return hp(x - dy / l * w, y + dx / l * w); }), false);
  const FACE = "M -9.0,-13.0 L -2.0,-15.4 L 5.6,-14.4 L 8.4,-11.8 Q 10.3,-10.6 10.0,-8.9 L 8.5,-6.9 L 10.4,-5.6 L 12.9,-3.8 Q 14.2,-3.0 14.8,-1.2 L 16.2,4.0 Q 17.9,8.6 17.0,11.2 L 16.1,12.6 L 15.0,10.7 L 12.9,9.7 Q 11.5,9.5 11.2,10.7 L 11.8,12.2 L 10.9,12.9 L 11.6,13.9 Q 11.9,15.2 10.9,15.9 L 13.9,16.3 Q 16.8,15.2 18.2,16.6 Q 18.6,20.4 14.6,21.6 L 7.0,20.6 L 0.6,16.8 Q -4.9,13.3 -6.4,9.0 L -8.6,2.0 L -9.6,-4.0 Z";
  const fcId = `yf${UID++}`, scId = `ys${UID++}`;
  let head = `<clipPath id="${fcId}"><path d="${HPATH(FACE)}"/></clipPath>`;
  const inFace = (inner) => `<g clip-path="url(#${fcId})">${inner}</g>`;
  // upper mouth lines (needed by several layers)
  const SHUT = [[1.6, 11.4], [4.6, 12.3], [8.0, 12.2], [10.9, 12.9]], GU = [[0.4, 10.2], [3.4, 10.6], [7.2, 11.1], [10.9, 12.9]], GL = [[0.4, 10.2], [2.0, 12.4], [5.2, 14.5], [8.8, 14.9], [10.9, 12.9]];
  const bl2 = (A, B) => A.map((q, i) => [lerp(q[0], B[i][0], grin), lerp(q[1], B[i][1], grin)]);
  const upper = bl2(SHUT, GU), lower = bl2([0, 0.25, 0.5, 0.75, 1].map((u) => crPt(SHUT, u)), GL).map((q, i) => [q[0], q[1] + talk * 1.6 * Math.sin(Math.PI * i / 4)]);
  const yAt = (a, x) => { let b = null; for (let i = 0; i <= 40; i++) { const q = crPt(a, i / 40); if (!b || Math.abs(q[0] - x) < Math.abs(b[0] - x)) b = q; } return b[1]; };
  const mOpen = Math.max(...[0.2, 0.5, 0.8].map((u) => crPt(lower, u)[1] - crPt(upper, u)[1])) > 0.3;
  // --- far brow tuft, back hair hanks H3 H4, neck
  head += `<path d="${poly([[9.6, -10.4], [12.6, -11.4], [11.4, -9.8], [13.0, -9.0], [11.2, -8.4], [9.8, -8.2]])}" fill="${HC.hairFar}" ${OUT(0.4)}/>`;
  const hank = ({ cs, ws }, i, fill) => { const m = cs.length - 1, P2 = cs.map(([x, y], j) => { const u = j / m; return [x + sway(i + j * 0.5) * 0.75 * u - wind * 9 * u, y - wind * 8 * u]; });
    let h = `<path d="${RB(P2, ws)}" fill="${fill}" ${OUT(ow * 0.8)}/>`;
    const nl = T3 ? [-0.55, -0.15, 0.25] : [-0.4, 0.2];
    h += nl.map((o) => ln(edgeLine(P2, ws, o), HC.hairS, 0.45, `opacity="0.8"`)).join("") + ln(edgeLine(P2, ws, 0.6), HC.hairL, 0.45, `opacity="0.85"`) + (T3 ? ln(edgeLine(P2, ws, 0.85), HC.hairL, 0.35, `opacity="0.7"`) : "");
    return h; };
  head += hank({ cs: [[-11.0, 4.0], [-13.4, 11.0], [-12.6, 19.0], [-15.4, 26.0], [-14.2, 31.0]], ws: [2.2, 4.0, 3.4, 2.2, 0.2] }, 3, HC.hairS) + hank({ cs: [[-9.6, 5.0], [-10.6, 13.0], [-9.0, 21.0], [-10.8, 28.5]], ws: [2.0, 3.2, 2.4, 0.2] }, 4, HC.hair);
  // neck (skinS), two cord lines
  head += `<path d="${poly([[-6.4, 8.0], [-5.6, 20.0], [3.0, 22.4], [6.2, 19.8], [2.0, 16.0]])}" fill="${HC.skinS}" ${OUT(ow)}/>`;
  if (ul > 0.02) head += PL([[2.0, 16.0], [6.2, 19.8], [3.0, 22.4], [-1.0, 21.4], [0.6, 14.6]], G2, `opacity="${n2(ul)}"`);
  head += LN([[-2.6, 11], [-1.8, 20]], HC.WR, 0.6) + LN([[1.0, 13], [2.2, 21]], HC.WR, 0.6);
  // --- the face: base fill, then planes (clipped), then marks
  head += `<path d="${HPATH(FACE)}" fill="${UC(HC.skin, "#806a58")}" ${OUT(ow)}/>`;
  const c1 = (a, b) => UC(a, b);
  let pl = "";
  pl += PL([[-8.8, -10.6], [-3.6, -10.9], [-1.9, -8.3], [-3.4, -4.6], [-6.4, -3.2], [-9.4, -4.4]], c1(HC.skinS, "#4c3c3c"));                                     // S1 temple hollow
  pl += PL([[6.6, 1.4], [2.2, 0.6], [-3.0, 0.2], [-6.8, 1.6], [-6.0, 6.4], [-2.6, 8.8], [1.8, 7.6], [4.8, 4.8]], c1(HC.skinS, G2));                            // S2 cheek hollow
  pl += PL([[4.6, 2.0], [0.0, 1.4], [-4.0, 2.0], [-2.6, 5.6], [1.6, 5.2]], c1(HC.skinD, G1), `opacity="${n2(lerp(0.5, 1, ul))}"`);                            // S2c core
  pl += PL([[8.7, -5.2], [10.2, -4.4], [12.4, -1.8], [13.6, 2.4], [14.6, 6.4], [13.6, 6.8], [11.8, 5.6], [10.0, 5.8], [9.2, 2.0], [8.5, -1.6]], c1(HC.skinS, "#5a4844"));   // S4 nose side
  pl += PL([[16.1, 12.5], [15.0, 10.7], [12.9, 9.7], [12.4, 8.7], [14.2, 8.6], [15.8, 9.8], [16.9, 11.2]], c1(HC.skinD, G1));                                 // SU nose underside
  pl += PL([[17.6, 18.6], [16.8, 20.6], [14.4, 21.4], [7.0, 20.4], [0.6, 16.6], [-4.6, 12.8], [-6.2, 9.2], [-4.4, 9.6], [0.2, 13.6], [6.6, 17.6], [13.6, 18.8]], c1(HC.skinS, G1));   // S5 jaw band
  pl += PL([[10.4, -5.6], [12.9, -3.8], [14.8, -1.2], [16.2, 4.0], [17.3, 8.4], [16.4, 7.4], [15.2, 3.6], [13.9, -0.6], [12.2, -2.8], [10.0, -4.6]], c1(HC.skinL, "#4c3c3c"));   // L1 ridge
  if (T2) pl += PL([[3.0, -13.2], [5.6, -14.0], [8.4, -11.8], [10.0, -10.4], [9.8, -9.4], [8.2, -10.2], [5.2, -11.8]], c1(HC.skinL, "#4c3c3c"));               // L2 forehead
  pl += PL([[-2.0, -1.4], [2.6, -0.9], [6.8, -0.6], [7.8, 1.0], [6.6, 1.4], [2.2, 0.6], [-3.0, 0.2]], c1(HC.skinL, "#4c3c3c"));                               // L3 cheekbone top
  pl += PL([[14.2, 16.4], [16.6, 15.6], [18.0, 16.6], [17.9, 18.2], [15.8, 17.7], [13.8, 17.3]], c1(HC.skinL, "#806a58"));                                    // L4 chin front
  pl += PL([[16.0, 6.4], [17.6, 8.0], [17.2, 10.8], [16.1, 12.2], [15.2, 10.2], [15.0, 8.0]], HC.blush, `opacity="${n2(0.35 * (1 - ul))}"`);                  // ruddy tip
  if (T2) { const hs = (x, y, dx, dy, w = 0.5) => LN([[x, y], [x + dx, y + dy]], HC.skinD, w, `opacity="0.6"`);
    pl += [[3.8, 2.6], [2.0, 2.2], [0.2, 2.0], [-1.6, 2.2], [-3.4, 2.8]].map(([x, y]) => hs(x, y, -0.9, 1.5)).join("") + [[-4.4, -9.6], [-5.6, -9.2], [-6.8, -8.8], [-8.0, -8.4]].map(([x, y]) => hs(x, y, -0.7, 1.4)).join("");
    const jl = [[14.4, 21.4], [7.0, 20.4], [0.6, 16.6], [-4.6, 12.8]]; for (let i = 0; i < 6; i++) { const u = 0.08 + i * 0.16, [x, y] = crPt(jl, u), [x2, y2] = crPt(jl, u + 0.02), l = Math.hypot(x2 - x, y2 - y) || 1; pl += hs(x, y, -(y2 - y) / l * 0.9, (x2 - x) / l * 0.9, 0.5); } }
  head += inFace(pl);
  // wrinkles, liver spots, warts
  let mk = "";
  const wr = (a, w, tier = 1) => (tier === 1 || (tier === 2 && T2) || (tier === 3 && T3)) ? LN(a, HC.WR, w) : "";
  mk += wr([[0.2, 8.4], [-1.0, 10.4], [-0.2, 12.8]], 0.6) + wr([[-1.6, 8.0], [-2.8, 10.6], [-1.8, 13.6]], 0.6, 2);
  mk += wr([[11.4, 16.4], [13.4, 17.2], [15.4, 16.8]], 0.5) + wr([[15.6, 18.0], [16.6, 19.4]], 0.45) + wr([[5.0, 17.4], [8.4, 19.0], [12.0, 19.2]], 0.5, 2);
  mk += wr([[-6.0, -12.3], [-1.0, -12.9], [4.0, -12.6], [7.2, -11.6]], 0.5) + wr([[-5.0, -11.4], [-1.0, -11.9], [2.0, -11.8]], 0.5, 2);
  mk += wr([[-0.4, -5.4], [-2.0, -6.6], [-3.2, -7.0]], 0.45) + wr([[-0.6, -4.8], [-2.4, -4.8], [-3.6, -4.4]], 0.45) + wr([[-0.4, -4.2], [-1.8, -3.2], [-2.6, -2.2]], 0.45) + wr([[0.9, -2.2], [3.9, -1.0], [6.9, -2.6]], 0.45);
  mk += [[-4.6, -7.6, 0.9], [-6.6, -0.8, 0.7], [4.6, 9.0, 0.6], [-3.4, 14.0, 0.7], [12.6, 19.4, 0.5]].map(([x, y, r]) => elp(x, y, r, r * 0.75, HC.spot, `opacity="0.5"`)).join("");
  head += inFace(mk);
  head += dot(13.6, 3.6, 0.7, HC.skinS, OUT(0.4)) + LN([[13.6, 3.6], [14.2, 2.0]], INK, 0.35) + LN([[13.8, 3.4], [14.9, 2.6]], INK, 0.35);
  // --- eye bag, upper-socket wedge S3, the ONE frontal eye, lid, near brow
  const EU = [[0.2, -5.0], [1.6, -6.9], [3.6, -7.2], [5.4, -6.8], [6.5, -5.7]], EL = [[0.2, -5.0], [1.8, -4.0], [3.6, -3.7], [5.4, -4.2], [6.5, -5.7]];
  const bk = Math.max(blink, sniff), cur = EU.map((q, i) => [q[0], lerp(q[1], EL[i][1], bk)]);
  if (!tiny) head += inFace(PL([[0.4, -4.5], [1.8, -3.6], [3.6, -3.3], [5.4, -3.8], [6.6, -5.0], [7.1, -3.2], [4.2, -1.4], [0.8, -2.4]], UC(HC.bag, "#3e3034"), `opacity="${n2(lerp(0.75, 1, ul))}"`) +
    PL([[-1.6, -6.6], [0.6, -8.6], [4.6, -9.0], [8.2, -7.0], [8.4, -4.8], [7.2, -4.4], [6.5, -5.7], [5.4, -6.8], [3.6, -7.2], [1.6, -6.9], [0.2, -5.0], [-1.0, -4.6]], UC(HC.sock, G2)));
  const eyeId = `ye${UID++}`, eyeD = spline(cur.map(([x, y]) => hp(x, y)), false) + " " + spline(EL.slice().reverse().map(([x, y]) => hp(x, y)), false).replace(/^M[^C]*/, "") + " Z";
  if (gl > 0.02) { const q = hp(3.7, -5.6), ww = 3.15 * HK; head += lightBlobs(q[0], q[1], [ww * 4.4, ww * 2.2], "#f0ff8a", [0.05 * gl, 0.08 * gl], 4); }
  head += `<clipPath id="${eyeId}"><path d="${eyeD}"/></clipPath><path d="${eyeD}" fill="${UC(HC.white, "#d9e0a8")}" stroke="none"/>`;
  if (bk < 0.95) { const ix = 3.7 + lk * 1.1, iy = -5.6;
    let ey = T2 && !tiny ? PL([...EU, ...EU.slice().reverse().map(([x, y]) => [x, y + 0.5])], HC.whiteS) : "";
    ey += dot(ix, iy, 1.75, HC.irisRing) + dot(ix, iy, 1.35, HC.iris) + dot(ix, iy, 0.45, "#0c0806") + dot(ix + 0.6, iy - 0.7, 0.3, "#ffffff");
    if (T3) ey += Array.from({ length: 10 }, (_, i) => { const a = i / 10 * Math.PI * 2; return LN([[ix + Math.cos(a) * 0.6, iy + Math.sin(a) * 0.6], [ix + Math.cos(a) * 1.3, iy + Math.sin(a) * 1.3]], "#8a6410", 0.2); }).join("");
    head += `<g clip-path="url(#${eyeId})">${ey}</g>`; }
  if (!tiny) { head += PL([...cur, [6.9, -6.4], [5.6, -7.7], [3.6, -8.1], [1.4, -7.8], [-0.2, -6.2]], HC.lid, `opacity="0.55"`);
    if (T2) head += LN([[0.0, -6.2], [1.6, -7.7], [3.4, -7.9]], HC.WR, 0.45);
    head += LN(EL, INK, lerp(0.5, 1.2, bk)) + (bk < 0.9 ? LN(EL.map(([x, y]) => [x, y - 0.3]), HC.rim, 0.4, `opacity="${n2(1 - bk)}"`) : ""); }
  head += LN([[-0.6, -4.5], ...cur], INK, tiny ? 1.0 : 1.4);
  // near brow: white, jagged, slanting down to the nose; five inner strokes
  const BROW = [[-2.6, -9.4], [-0.8, -10.8], [0.2, -10.1], [1.6, -11.5], [2.6, -10.5], [4.4, -11.7], [5.2, -10.3], [7.2, -11.0], [7.8, -9.6], [10.8, -9.9], [9.2, -8.6], [10.6, -7.3], [8.1, -7.3], [6.4, -7.9], [4.4, -8.2], [2.4, -8.7], [0.2, -8.8], [-1.2, -8.4]];
  head += `<path d="${poly(BROW)}" fill="${HC.hair}" ${OUT(0.5)}/>` + [[8.1, -7.3], [6.4, -7.9], [4.4, -8.2], [2.4, -8.7], [0.2, -8.8]].map(([x, y]) => LN([[x, y], [x - 0.5, y - 1.2]], HC.hairS, 0.45)).join("");
  // nostril wing (the only line on the cheek side) and the nostril
  head += LN([[13.6, 6.8], [11.8, 5.6], [10.2, 6.4], [9.7, 8.0], [10.6, 9.3], [12.0, 9.6]], INK, 0.7, `opacity="0.8"`) + `<path d="${SP([[12.5, 8.7], [13.8, 8.2], [14.8, 9.2], [14.3, 10.0], [12.9, 9.6]])}" fill="#2a1410" stroke="none"/>`;
  // --- mouth: shut line or open (upper edge, lower edge, gum, interior), lips, iron teeth
  const lipLo = UC(HC.lip, G2);
  const mouthIn = () => {
    const A = upper.map(([x, y]) => hp(x, y)), B = lower.slice().reverse().map(([x, y]) => hp(x, y));
    let m = `<path d="${spline(A, false)} ${spline(B, false).replace(/^M[^C]*/, "")} Z" fill="#140606" ${OUT(0.7)}/>`;
    const band = (ed, dy, col, a) => { const top = [0, 0.2, 0.4, 0.6, 0.8, 1].map((u) => crPt(ed, u)); return PL([...top, ...top.slice().reverse().map(([x, y]) => [x, y + dy])], col, a || ""); };
    m += band(upper, 0.45, HC.gum);
    const lt = (u, s2, w, len, o = {}) => ({ u, s2, w, len, o });
    const TU = [lt(0.14, "c", 1.0, 1.2), lt(0.25, "c", 1.2, 1.6, { rust: 1 }), lt(0.37, "s", 1.2, 2.2, { glint: 1 }), lt(0.49, "c", 1.3, 1.7, { rust: 1 }), lt(0.60, "b", 1.0, 0.6, { rust: 1 }), lt(0.71, "s", 1.3, 2.5, { glint: 1 }), lt(0.82, "c", 1.2, 1.8, { rust: 1 }), lt(0.93, "s", 0.9, 2.0, { glint: 1, lean: 10 })];
    const TL = [lt(0.20, "s", 0.9, 1.1), lt(0.31, "s", 1.0, 1.4), lt(0.43, "c", 1.1, 1.2), lt(0.60, "s", 1.1, 2.3), lt(0.765, "c", 1.1, 1.3), lt(0.875, "s", 0.9, 1.5)];
    const tooth = (ed, T, dirY, ls) => { const [x, y] = crPt(ed, T.u), len = T.len * ls, w = T.w, tw = (T.s2 === "c" ? 0.75 : T.s2 === "s" ? 0.15 : 0.55) * w, ln2 = (T.o.lean || 0) * Math.PI / 180, lx = Math.tan(ln2) * len, y1 = y + dirY * len;
      const tipL = x + lx - tw / 2, tipR = x + lx + tw / 2, xs = (u) => lerp(x - w / 2, x + w / 2, u), ts = (u) => lerp(tipL, tipR, u);
      let h = PL([[x - w / 2, y], [x + w / 2, y], [tipR, y1], [tipL, y1]], T.s2 === "b" ? HC.toothS : HC.tooth) + (T.s2 === "b" ? "" : PL([[x - w / 2, y], [xs(0.4), y], [ts(0.4), y1], [tipL, y1]], HC.toothS));
      h += `<path d="${poly([[x - w / 2, y], [x + w / 2, y], [tipR, y1], [tipL, y1]])}" fill="none" ${OUT(0.4)}/>`;
      if (T.s2 !== "b") h += LN([[x + w / 2, y], [tipR, y1]], UC(HC.toothL, "#eaffb0"), 0.35);
      if (T.o.rust) h += PL([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + dirY * 0.3], [x - w / 2, y + dirY * 0.3]], HC.rust, `opacity="0.7"`);
      if (T.o.glint) { const gx = x + w * 0.12 + lx * 0.3, gy = y + dirY * len * 0.3; h += PL([[gx, gy - 0.3], [gx + 0.175, gy], [gx, gy + 0.3], [gx - 0.175, gy]], "#ffffff"); }
      if (T3 && T.s2 !== "b") h += LN([[xs(0.2), y + dirY * len * 0.45], [xs(0.8), y + dirY * len * 0.7]], HC.toothS, 0.3);
      if (ul > 0.02 && dirY < 0) { const f = 0.35, yy = y1 - dirY * len * f; h += PL([[tipL, y1], [tipR, y1], [lerp(tipR, x + w / 2, f), yy], [lerp(tipL, x - w / 2, f), yy]], G1, `opacity="${n2(ul)}"`); }
      return h; };
    if (grin > 0.3) m += TL.map((T) => tooth(lower, T, -1, clamp((grin - 0.3) / 0.4) * 0.8 + 0.2)).join("");
    m += TU.map((T) => tooth(upper, T, 1, 0.4 + 0.6 * grin)).join("");
    m += band(upper.map(([x, y]) => [x, y - 0.55]), 0.55, HC.lip);
    m += band(lower, 0.7, lipLo);
    return m; };
  if (mOpen) head += mouthIn();
  else { head += LN(SHUT, INK, 1.0); const sb2 = [0.35, 0.55, 0.78, 1].map((u) => crPt(SHUT, u)); head += PL([...sb2, ...sb2.slice().reverse().map(([x, y]) => [x, y + 0.5])], HC.lip, `opacity="0.9"`); }
  if (T2) head += [3.0, 5.0, 7.0, 8.8, 10.0].map((x) => { const yy = yAt(mOpen ? upper : SHUT, x); return wr([[x, yy - 0.5], [x + 0.25, yy - 1.8]], 0.45, 2); }).join("");
  // chin wart + bristles, whiskers under the jaw
  head += dot(15.4, 19.2, 0.8, HC.skinS, OUT(0.4)) + [[16.8, 21.8], [15.4, 22.2], [17.6, 20.8]].map(([x, y]) => LN([[15.4, 19.2], [x, y]], HC.hair, 0.4)).join("") + [[12.0, 21.2, 12.6, 23.2], [10.4, 21.0, 10.6, 22.8], [8.6, 20.8, 8.2, 22.4]].map(([a, b, c3, e]) => LN([[a, b], [c3, e]], HC.hair, 0.35)).join("");
  // --- H2 (yellowed ear lock), the copper earring, H1 (temple lock), H5 (falls over the jaw corner)
  head += hank({ cs: [[-9.4, -2.0], [-10.2, 5.0], [-9.0, 11.0], [-10.4, 17.5]], ws: [1.0, 1.8, 1.4, 0.2] }, 2, HC.hairY);
  { const sa = 6 * Math.sin(t * 2.4 + 1) * Math.PI / 180, hx0 = -8.6, hy0 = 3.7, cx = hx0 + Math.sin(sa) * 1.5, cy = hy0 + Math.cos(sa) * 1.5, q = hp(cx, cy), r = 1.5 * HK;
    head += `<circle cx="${n2(q[0])}" cy="${n2(q[1])}" r="${n2(r)}" fill="none" stroke="${INK}" stroke-width="1.5"/><circle cx="${n2(q[0])}" cy="${n2(q[1])}" r="${n2(r)}" fill="none" stroke="${HC.copper}" stroke-width="0.9"/>`;
    if (T2) head += `<path d="${poly([[cx - 0.35, cy + 1.5], [cx + 0.35, cy + 1.5], [cx + 0.25, cy + 2.8], [cx - 0.25, cy + 2.8]])}" fill="${HC.bone}" ${OUT(0.3)}/>`; }
  head += hank({ cs: [[-8.6, -9.0], [-7.4, -3.0], [-8.2, 3.0], [-6.6, 9.0], [-7.6, 14.6]], ws: [1.2, 2.4, 2.2, 1.6, 0.2] }, 1, HC.hair);
  head += hank({ cs: [[-7.6, 6.0], [-5.8, 13.5], [-2.8, 20.0], [-1.6, 27.0], [0.6, 31.0]], ws: [1.6, 2.8, 2.4, 1.6, 0.2] }, 5, HC.hair);
  // --- linen under-cap, then the scarf
  const LIN = [[10.4, -12.0], [5.0, -12.9], [-1.0, -13.0], [-6.0, -11.6], [-8.3, -9.2], [-9.3, -4.0], [-9.7, 1.0], [-9.1, 4.6]];
  head += `<path d="${RB(LIN, LIN.map(() => 0.8))}" fill="${HC.linen}" ${OUT(0.4)}/>`;
  if (T2) head += ln(SP(LIN, false), HC.scarf, 0.3, `stroke-dasharray="0.5 0.4"`);
  const SCARF = [[-11.4, 6.4], [-14.6, 0.0], [-15.8, -8.0], [-14.4, -16.0], [-10.4, -22.4], [-3.4, -26.2], [3.6, -25.2], [8.4, -21.0], [10.6, -16.4], [11.8, -13.0], [11.7, -12.8], [9.4, -12.3], [5.0, -13.4], [-1.0, -13.5], [-6.4, -12.0], [-8.8, -9.4], [-9.8, -4.0], [-10.2, 1.0], [-9.6, 5.0]];
  head += `<clipPath id="${scId}"><path d="${SP(SCARF)}"/></clipPath><path d="${SP(SCARF)}" fill="${HC.scarf}" ${OUT(ow)}/>`;
  let sc = PL([[-12.2, -19.6], [-9.6, -16.6], [-11.2, -8.0], [-12.4, 2.0], [-11.6, 6.0], [-14.6, 0.0], [-15.6, -8.0], [-14.4, -15.6]], HC.scarfS) + PL([[11.2, -13.6], [8.6, -17.6], [4.0, -21.6], [6.0, -18.4], [8.6, -15.2]], HC.scarfS) + PL([[-8.0, -23.0], [-3.2, -25.2], [3.2, -24.2], [-0.6, -23.2], [-5.6, -21.6]], HC.scarfL);
  // border band: forehead run and temple run, 2.4 wide, an ochre line on both edges; 11 motifs (D diamond, F chicken-foot track), none alike
  const RUN1 = [[10.2, -14.2], [5.2, -15.1], [-1.0, -15.2], [-6.8, -13.6]], RUN2 = [[-10.3, -9.8], [-11.5, -4.0], [-11.9, 1.0], [-11.2, 5.2]], BW = RUN1.map(() => 2.4);
  for (const R of [RUN1, RUN2]) sc += `<path d="${RB(R, BW)}" fill="${HC.band}" stroke="none"/>` + [-1, 1].map((o) => ln(edgeLine(R, BW, o), HC.ochre, 0.4)).join("");
  const motif = (R, u, kind, seed) => { const [cx, cy] = crPt(R, u), [ax, ay] = crPt(R, Math.min(1, u + 0.03)), [bx, by] = crPt(R, Math.max(0, u - 0.03)), tl = Math.hypot(ax - bx, ay - by) || 1, tx = (ax - bx) / tl, ty = (ay - by) / tl, ja = jit(seed, 6) * Math.PI / 180, cs = Math.cos(ja), sn = Math.sin(ja), sc2 = 0.92 + hash(seed * 1.7) * 0.16;
    const X = (a, b) => { const a2 = (a * cs - b * sn) * sc2, b2 = (a * sn + b * cs) * sc2, nx = -ty, ny = tx; return [cx + a2 * tx + b2 * nx, cy + a2 * ty + b2 * ny]; };
    if (kind === "D") { let m = PL([X(-0.85, 0), X(0, -0.95), X(0.85, 0), X(0, 0.95)], HC.bone); const c0 = X(0, 0); m += dot(c0[0], c0[1], 0.28, HC.scarf); if (T2) m += [[-0.85, -0.95], [0.85, -0.95], [0.85, 0.95], [-0.85, 0.95]].map(([a, b]) => { const q = X(a * 0.92, b * 0.92); return dot(q[0], q[1], 0.16, HC.ochre); }).join(""); return m; }
    const sp = (a, b) => X(a, -b);   // spec y is down (toes point to -y): up = toward the crown
    let m = [[0, -0.9], [-0.7, -0.6], [0.7, -0.6], [0, 1.1]].map(([a, b]) => LN([sp(0, 0.8), sp(a, b)], HC.ochre, 0.5)).join("");
    if (T2) { const q = sp(0, 1.7); m += dot(q[0], q[1], 0.3, HC.ochre); } return m; };
  [0.08, 0.25, 0.42, 0.58, 0.75, 0.92].forEach((u, i) => { sc += motif(RUN1, u, i % 2 ? "F" : "D", 31 + i); });
  [0.1, 0.3, 0.5, 0.7, 0.9].forEach((u, i) => { sc += motif(RUN2, u, i % 2 ? "F" : "D", 61 + i); });
  if (T2) { sc += [[-7.0, -19.4], [1.6, -21.2], [-12.6, -7.0]].map(([x, y]) => Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return LN([[x + Math.cos(a) * 0.6, y + Math.sin(a) * 0.6], [x + Math.cos(a) * 1.5, y + Math.sin(a) * 1.5]], HC.scarfS, 0.6); }).join("") + dot(x, y, 0.4, HC.ochre)).join("");
    sc += PL([[-13.6, -17.8], [-10.8, -18.8], [-10.0, -16.2], [-12.8, -15.2]], HC.patch) + [[-13.6, -17.8, -12.8, -15.2], [-10.8, -18.8, -10.0, -16.2], [-12.2, -18.3, -11.4, -15.7], [-13.2, -16.5, -12.6, -17.0], [-11.4, -18.0, -10.9, -16.9]].map(([a, b, c3, e]) => LN([[a - 0.3, b - 0.3], [c3 + 0.3, e + 0.3]], HC.bone, 0.25)).join(""); }
  if (T3) sc += `<path d="${poly([[3.7, -22.6], [4.6, -23.1], [5.5, -22.6], [4.6, -22.2]])}" fill="#1a0c0a" stroke="none"/>`;
  sc += [[[-11.6, 4.0], [-12.8, -4.0], [-12.2, -12.0]], [[-10.8, 5.0], [-10.9, -2.0]], [[-2.0, -25.6], [-4.6, -20.0], [-7.4, -15.4]]].map((a) => LN(a, mix(HC.scarfS, "#000000", 0.3), 0.5)).join("");
  if (ul > 0.02) sc += LN([[9.4, -12.3], [5.0, -13.4], [-1.0, -13.5], [-6.4, -12.0]], G2, 0.6, `opacity="${n2(ul)}"`);
  head += `<g clip-path="url(#${scId})">${sc}</g>`;
  // knot at the nape and two tails with frayed zigzag ends
  const kn = hp(-12.6, 2), tw = wind * 8;
  const tail = (c0, e1, dE, c2, end, col) => { const ux = e1[0] - kn[0], uy = e1[1] - kn[1], ul2 = Math.hypot(ux, uy) || 1, e2 = [e1[0] + dE[0], e1[1] + dE[1]];
    const zz = Array.from({ length: 11 }, (_, i) => { const u = i / 10, o = i % 2 ? 1.5 : 0; return `L${n2(lerp(e1[0], e2[0], u) + ux / ul2 * o)},${n2(lerp(e1[1], e2[1], u) + uy / ul2 * o)}`; }).join(" ");
    return `<path d="M${n2(kn[0])},${n2(kn[1])} Q${n2(c0[0])},${n2(c0[1])} ${n2(e1[0])},${n2(e1[1])} ${zz} Q${n2(e2[0] + c2[0])},${n2(e2[1] + c2[1])} ${n2(e2[0] + end[0])},${n2(e2[1] + end[1])} Z" fill="${col}" ${OUT(ow)}/>`; };
  head += tail([kn[0] - d * (8 + tw), kn[1] + 4 - tw * 0.4], [kn[0] - d * (17 + tw * 1.6), kn[1] + 13 + sway(2) - tw], [d * 4, 2.4], [d * 6, -6], [d * (13 + tw), -11 + tw * 0.3], HC.scarf) +
    tail([kn[0] - d * (5 + tw), kn[1] + 7 - tw * 0.3], [kn[0] - d * (9 + tw * 1.3), kn[1] + 17 + sway(5) - tw * 0.6], [d * 4, 1], [d * 3, -8], [d * (5 + tw * 0.5), -17 + tw * 0.3], HC.scarfS) +
    `<circle cx="${n2(kn[0])}" cy="${n2(kn[1])}" r="2.6" fill="${HC.scarfS}" ${OUT(ow)}/>`;
  // flyaway wisps
  head += [[[8.6, -12.6], [10.6, -14.6], [13.2, -14.8]], [[5.0, -13.2], [5.6, -11.6], [4.6, -10.4]], [[-3.0, -13.2], [-3.6, -11.0], [-2.4, -9.6]], [[-11.8, 5.0], [-14.6, 7.0], [-16.6, 6.0]]].map((a, i) => LN(a.map(([x, y], j) => [x + sway(i + 9) * 0.3 * (j / 2), y]), HC.hair, 0.5)).join("");
  // --- the "shh" hand (O1): the near hand from the back under the chin, the index across the lips, tip tucked under the nose. Own angle: 12 deg clockwise.
  let shhHand = "";
  if (shh > 0.02) {
    const w0 = N[2], ofx = (w0[0] - hx) / HK - 9.2, ofy = (w0[1] - hy) / HK - 31.0, hq = (x, y) => [x + ofx, y + ofy], A12 = 12 * Math.PI / 180, ex = [Math.cos(A12), Math.sin(A12)], upv = [Math.sin(A12), -Math.cos(A12)];
    const H2 = (u, v) => hq(9.2 + u * ex[0] + v * upv[0], 31 + u * ex[1] + v * upv[1]), skH = UC(HC.skin, "#806a58"), skL = HC.skinL;
    const bak = [[-1.9, -2.5], [-2.3, 0], [-3.3, 4.5], [-4.2, 9.4], [4.1, 9.4], [3.9, 4.5], [2.5, 0], [2.0, -2.5]].map(([u, v]) => H2(u, v));
    let h = dot(...hq(6.5, 22.8), 0.9, skH, OUT(0.4)) + `<path d="${poly(bak)}" fill="${skH}" ${OUT(ow)}/>`;
    h += [[-1.5, 1, -1.8, 8.4], [0.4, 1, 0.5, 8.6], [2.0, 1, 2.4, 8.2]].map(([a, b, c3, e]) => LN([H2(a, b), H2(c3, e)], HC.WR, 0.45)).join("");
    h += [[10.1, 21.2], [12.2, 21.7], [14.2, 22.1]].map(([x, y]) => { const q = hq(x, y); return elp(q[0], q[1], 1.3, 1.0, skH, OUT(0.4)) + elp(q[0], q[1] - 0.28, 0.7, 0.34, UC(skL, G2), `opacity="0.9"`); }).join("");
    const FP = [[8.1, 21.1], [8.4, 16.0], [7.0, 12.4], [7.3, 11.0], [7.6, 9.6]].map(([x, y]) => hq(x, y)), FW = [2.5, 2.3, 2.0, 1.7, 1.35];
    h += `<path d="${RB(FP, FW)}" fill="${skH}" ${OUT(ow * 0.8)}/>` + ln(edgeLine(FP, FW, 0.6), skL, 0.35, `opacity="${n2(0.85 * (1 - ul))}"`) + (ul > 0.02 ? ln(edgeLine(FP, FW, -0.72), G1, 0.7, `opacity="${n2(ul)}"`) : "");
    const tn = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    const t1 = tn(FP[0], FP[1]), c1p = [lerp(FP[0][0], FP[1][0], 0.3), lerp(FP[0][1], FP[1][1], 0.3)], n1 = [-t1[1], t1[0]];
    h += `<path d="${poly([[c1p[0] - t1[0] * 0.3 - n1[0] * 0.95, c1p[1] - t1[1] * 0.3 - n1[1] * 0.95], [c1p[0] - t1[0] * 0.3 + n1[0] * 0.95, c1p[1] - t1[1] * 0.3 + n1[1] * 0.95], [c1p[0] + t1[0] * 0.3 + n1[0] * 0.95, c1p[1] + t1[1] * 0.3 + n1[1] * 0.95], [c1p[0] + t1[0] * 0.3 - n1[0] * 0.95, c1p[1] + t1[1] * 0.3 - n1[1] * 0.95]])}" fill="${HC.tooth}" ${OUT(0.3)}/>` + LN([[c1p[0] + n1[0] * 0.5 - t1[0] * 0.25, c1p[1] + n1[1] * 0.5 - t1[1] * 0.25], [c1p[0] + n1[0] * 0.5 + t1[0] * 0.25, c1p[1] + n1[1] * 0.5 + t1[1] * 0.25]], UC(HC.toothL, "#eaffb0"), 0.3);
    for (const j of [1, 2]) { const c3 = FP[j], tt = tn(FP[j - 1], FP[j + 1]), nn = [-tt[1], tt[0]], hw = FW[j] * 0.42;
      h += dot(c3[0], c3[1], 0.55, HC.blush, `opacity="0.3"`) + [-0.35, 0, 0.35].map((o) => LN([[c3[0] + tt[0] * o - nn[0] * hw, c3[1] + tt[1] * o - nn[1] * hw], [c3[0] + tt[0] * o + nn[0] * hw, c3[1] + tt[1] * o + nn[1] * hw]], HC.WR, 0.45)).join(""); }
    const tip = FP[4], t4 = tn(FP[3], FP[4]), n4 = [-t4[1], t4[0]], base = [tip[0] - t4[0] * 2.2, tip[1] - t4[1] * 2.2], mid = [tip[0] - t4[0] * 0.66, tip[1] - t4[1] * 0.66];
    h += PL([[base[0] - n4[0] * 0.42, base[1] - n4[1] * 0.42], [base[0] + n4[0] * 0.42, base[1] + n4[1] * 0.42], [tip[0] + n4[0] * 0.38, tip[1] + n4[1] * 0.38], [tip[0] - n4[0] * 0.38, tip[1] - n4[1] * 0.38]], HC.horn) +
      PL([[mid[0] - n4[0] * 0.39, mid[1] - n4[1] * 0.39], [mid[0] + n4[0] * 0.39, mid[1] + n4[1] * 0.39], [tip[0] + n4[0] * 0.38, tip[1] + n4[1] * 0.38], [tip[0] - n4[0] * 0.38, tip[1] - n4[1] * 0.38]], HC.nailT) +
      `<path d="${poly([[base[0] - n4[0] * 0.42, base[1] - n4[1] * 0.42], [base[0] + n4[0] * 0.42, base[1] + n4[1] * 0.42], [tip[0] + n4[0] * 0.38, tip[1] + n4[1] * 0.38], [tip[0] - n4[0] * 0.38, tip[1] - n4[1] * 0.38]])}" fill="none" ${OUT(0.3)}/>` + LN([[base[0] + n4[0] * 0.1, base[1] + n4[1] * 0.1], [mid[0] + n4[0] * 0.1, mid[1] + n4[1] * 0.1]], "#8a7a48", 0.25);
    shhHand = h; }
  let nearArm = armArt(N, true);
  if (shh > 0.02) { const J2 = N.map((q) => [q[0] * d, q[1]]); nearArm = limb([J2[0], J2[1]], 6.4, C.dress, C.dressS) + limb([J2[1], J2[2]], 5.6, ul > 0 ? mix(C.skin, "#806a58", ul) : C.skin, null); }
  s += head + tools + nearArm + shhHand;
  const scr = (x, y) => ({ x: p.x + x * k, y: p.y + y * k }), hc = hp(2, -2), em = hp(3.7, -5.6), mm = hp(8.4, 12.4);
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
  back += `<rect x="${n(w0.x)}" y="${n(w1.y)}" width="${n(w1.x - w0.x)}" height="${n(w0.y - w1.y)}" fill="${o.dawn ? "#d8dcd8" : mix("#0a1426", "#3a5a8a", (o.window ?? 0.5) * 0.6)}" ${ik}/>` + (o.dawn ? `<rect x="${n(w0.x)}" y="${n(w1.y + (w0.y - w1.y) * 0.62)}" width="${n(w1.x - w0.x)}" height="${n((w0.y - w1.y) * 0.38)}" fill="#f2c890"/>` : "") + (o.window && !o.dawn ? `<circle cx="${n(w0.x + (w1.x - w0.x) * 0.7)}" cy="${n(w1.y + (w0.y - w1.y) * 0.3)}" r="${n(0.08 * k6)}" fill="${MOONC}" opacity="${n(o.window)}"/>` : "") +
    ln(`M${n((w0.x + w1.x) / 2)},${n(w1.y)} L${n((w0.x + w1.x) / 2)},${n(w0.y)} M${n(w0.x)},${n((w0.y + w1.y) / 2)} L${n(w1.x)},${n((w0.y + w1.y) / 2)}`, logD, Math.max(1.4, 0.035 * k6));
  // the stepmother's house in pattern: the carved window frame (saw-tooth gable edge, red border with white diamonds, a sun in the gable, a scalloped apron)
  if (!yg) { const fx0 = w0.x - 0.12 * k6, fx1 = w1.x + 0.12 * k6, fyb = w0.y + 0.1 * k6, fys = w1.y - 0.04 * k6, fya = w1.y - 0.3 * k6, cm = (fx0 + fx1) / 2, RED = S_(GC.red), CRV = S_(GC.carve), lwf = Math.max(1, 0.012 * k6);
    for (const [A, B] of [[[fx0, fys], [cm, fya]], [[cm, fya], [fx1, fys]]]) { const dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy), ox = dy / l, oy = -dx / l;
      for (let j = 0; j < 7; j++) { const a = [lerp(A[0], B[0], j / 7), lerp(A[1], B[1], j / 7)], b = [lerp(A[0], B[0], (j + 1) / 7), lerp(A[1], B[1], (j + 1) / 7)], m2 = [(a[0] + b[0]) / 2 + ox * 0.045 * k6, (a[1] + b[1]) / 2 + oy * 0.045 * k6];
        back += `<path d="M${n(a[0])},${n(a[1])} L${n(m2[0])},${n(m2[1])} L${n(b[0])},${n(b[1])} Z" fill="${CRV}" stroke="${INK}" stroke-width="${n(lwf)}" stroke-linejoin="round"/>`; } }
    const px0 = w0.x - 0.025 * k6, px1 = w1.x + 0.025 * k6, py0 = w1.y - 0.025 * k6, py1 = w0.y + 0.025 * k6;
    back += `<rect x="${n(px0)}" y="${n(py0)}" width="${n(px1 - px0)}" height="${n(py1 - py0)}" fill="none" stroke="${RED}" stroke-width="${n(0.04 * k6)}"/>`;
    const dia = (x, y, r) => `<path d="M${n(x)},${n(y - r)} L${n(x + r * 0.8)},${n(y)} L${n(x)},${n(y + r)} L${n(x - r * 0.8)},${n(y)} Z" fill="${CRV}"/>`;
    for (let x = px0 + 0.05 * k6; x < px1; x += 0.09 * k6) back += dia(x, py0, 0.022 * k6) + dia(x, py1, 0.022 * k6);
    for (let y = py0 + 0.07 * k6; y < py1; y += 0.09 * k6) back += dia(px0, y, 0.022 * k6) + dia(px1, y, 0.022 * k6);
    const sx = cm, sy = fya + 0.14 * k6; back += `<circle cx="${n(sx)}" cy="${n(sy)}" r="${n(0.045 * k6)}" fill="${S_(GC.gold)}" ${ik}/>` + Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return ln(`M${n(sx + Math.cos(a) * 0.06 * k6)},${n(sy + Math.sin(a) * 0.06 * k6)} L${n(sx + Math.cos(a) * 0.095 * k6)},${n(sy + Math.sin(a) * 0.095 * k6)}`, RED, Math.max(1.2, 0.012 * k6)); }).join("");
    for (let j = 0; j < 7; j++) { const x0 = lerp(fx0, fx1, j / 7), x1 = lerp(fx0, fx1, (j + 1) / 7), r = (x1 - x0) / 2; back += `<path d="M${n(x0)},${n(fyb)} A${n(r)},${n(0.07 * k6)} 0 0 0 ${n(x1)},${n(fyb)} Z" fill="${j % 2 ? CRV : RED}" stroke="${INK}" stroke-width="${n(lwf)}"/>`; }
    // the icon corner: a shelf, the icon (halo, red robe), a white towel with red cross-stitch ends draped over it, a small red lamp
    const cx = 0.62, ip = Pw(cx, 1.95, R.z), iw = 0.26 * k6, ih = 0.34 * k6, WT = S_("#efe8d8"), lit = clamp(o.lamp ?? 0.7);
    back += `<path d="${q([Pw(cx - 0.27, 1.76, R.z), Pw(cx + 0.27, 1.76, R.z), Pw(cx + 0.27, 1.73, R.z), Pw(cx - 0.27, 1.73, R.z)])}" fill="${S_(GC.plank)}" ${ik}/>` +
      `<rect x="${n(ip.x - iw / 2)}" y="${n(ip.y - ih / 2)}" width="${n(iw)}" height="${n(ih)}" fill="${S_("#4a2e1c")}" ${ik}/><rect x="${n(ip.x - iw / 2 + 0.02 * k6)}" y="${n(ip.y - ih / 2 + 0.02 * k6)}" width="${n(iw - 0.04 * k6)}" height="${n(ih - 0.04 * k6)}" fill="none" stroke="${S_(GC.gold)}" stroke-width="${n(Math.max(1, 0.008 * k6))}"/>` +
      `<path d="M${n(ip.x - 0.07 * k6)},${n(ip.y + ih / 2 - 0.02 * k6)} Q${n(ip.x - 0.06 * k6)},${n(ip.y - 0.02 * k6)} ${n(ip.x)},${n(ip.y - 0.03 * k6)} Q${n(ip.x + 0.06 * k6)},${n(ip.y - 0.02 * k6)} ${n(ip.x + 0.07 * k6)},${n(ip.y + ih / 2 - 0.02 * k6)} Z" fill="${S_("#7e1e1c")}"/><circle cx="${n(ip.x)}" cy="${n(ip.y - 0.075 * k6)}" r="${n(0.062 * k6)}" fill="${S_(GC.gold)}" opacity="0.85"/><circle cx="${n(ip.x)}" cy="${n(ip.y - 0.075 * k6)}" r="${n(0.034 * k6)}" fill="${S_("#d8b890")}" ${ik}/>`;
    const tw0 = ip.x - iw / 2 - 0.1 * k6, tw1 = ip.x + iw / 2 + 0.01 * k6, tTop = ip.y - ih / 2 - 0.03 * k6, tBot = Pw(cx, 1.42, R.z).y, tws = 0.09 * k6;
    back += `<path d="M${n(tw0)},${n(tTop + 0.02 * k6)} Q${n(ip.x)},${n(tTop - 0.08 * k6)} ${n(tw1 + tws)},${n(tTop + 0.02 * k6)} L${n(tw1 + tws)},${n(tTop + 0.07 * k6)} Q${n(ip.x)},${n(tTop - 0.02 * k6)} ${n(tw0)},${n(tTop + 0.07 * k6)} Z" fill="${WT}" ${ik}/>`;
    for (const x0 of [tw0, tw1]) { back += `<path d="M${n(x0)},${n(tTop + 0.03 * k6)} L${n(x0 + tws)},${n(tTop + 0.03 * k6)} L${n(x0 + tws)},${n(tBot)} L${n(x0)},${n(tBot)} Z" fill="${WT}" ${ik}/>`;
      const eb = tBot - 0.15 * k6; back += `<path d="M${n(x0)},${n(eb)} L${n(x0 + tws)},${n(eb)} L${n(x0 + tws)},${n(tBot - 0.02 * k6)} L${n(x0)},${n(tBot - 0.02 * k6)} Z" fill="${S_(GC.red)}"/>` +
        Array.from({ length: 4 }, (_, j) => Array.from({ length: 2 }, (_, i2) => { const cx2 = x0 + tws * (0.28 + i2 * 0.44), cy2 = eb + 0.025 * k6 + j * 0.032 * k6, e = 0.009 * k6; return ln(`M${n(cx2 - e)},${n(cy2 - e)} L${n(cx2 + e)},${n(cy2 + e)} M${n(cx2 + e)},${n(cy2 - e)} L${n(cx2 - e)},${n(cy2 + e)}`, WT, Math.max(0.8, 0.005 * k6)); }).join("")).join("") +
        ln(`M${n(x0)},${n(eb - 0.025 * k6)} L${n(x0 + tws)},${n(eb - 0.025 * k6)}`, S_(GC.red), Math.max(1, 0.008 * k6)) + Array.from({ length: 5 }, (_, i2) => ln(`M${n(x0 + tws * (0.1 + i2 * 0.2))},${n(tBot)} l0,${n(0.025 * k6)}`, WT, Math.max(0.8, 0.006 * k6))).join(""); }
    const lp = { x: ip.x, y: ip.y + ih / 2 + 0.05 * k6 }, fl = 1 + Math.sin(t * 11 + 2) * 0.08;
    back += ln(`M${n(lp.x)},${n(lp.y - 0.12 * k6)} L${n(lp.x)},${n(lp.y - 0.04 * k6)}`, INK, Math.max(1, 0.006 * k6)) + `<path d="M${n(lp.x - 0.035 * k6)},${n(lp.y - 0.04 * k6)} L${n(lp.x + 0.035 * k6)},${n(lp.y - 0.04 * k6)} L${n(lp.x + 0.025 * k6)},${n(lp.y + 0.03 * k6)} L${n(lp.x - 0.025 * k6)},${n(lp.y + 0.03 * k6)} Z" fill="${mix(S_(GC.red), "#ff5a3a", lit * 0.5)}" ${ik}/>`;
    if (lit > 0.02) back += `<path d="M${n(lp.x)},${n(lp.y - 0.015 * k6 - 0.04 * k6 * fl)} Q${n(lp.x + 0.012 * k6)},${n(lp.y)} ${n(lp.x)},${n(lp.y + 0.01 * k6)} Q${n(lp.x - 0.012 * k6)},${n(lp.y)} ${n(lp.x)},${n(lp.y - 0.015 * k6 - 0.04 * k6 * fl)} Z" fill="${FIREL}" opacity="${n(lit)}"/>` + lightBlobs(lp.x, lp.y, [0.5 * k6, 0.22 * k6, 0.08 * k6], FIRE, [0.05 * lit, 0.1 * lit, 0.2 * lit], 29);
    // a striped rag rug on the floor, fringed at both ends
    if (Pw(0, 0, 2.9).s > 0 && 2.9 - c.z > 0.7) { const rx0 = -1.0, rx1 = 0.8, RC = ["#8e3a2e", "#e0d4b4", "#3a4a6a", "#b8923a", "#e0d4b4", "#8e3a2e", "#5a6a52", "#e0d4b4", "#3a4a6a", "#8e3a2e"], NS = RC.length;
      for (let i = 0; i < NS; i++) { const za = 2.9 + i * (1.0 / NS), zb = 2.9 + (i + 1) * (1.0 / NS); back += `<path d="${q([Pw(rx0, 0, za), Pw(rx1, 0, za), Pw(rx1, 0, zb), Pw(rx0, 0, zb)])}" fill="${S_(RC[i])}" stroke="${mix(S_(RC[i]), "#000000", 0.35)}" stroke-width="0.8"/>`; }
      for (const [xa, g] of [[rx0, -1], [rx1, 1]]) for (let i = 0; i < 18; i++) { const zz = 2.9 + (i + 0.5) / 18, a = Pw(xa, 0, zz), b = Pw(xa + g * 0.06, 0, zz + jit(i, 0.01)); back += ln(`M${pt(a)} L${pt(b)}`, S_("#e0d4b4"), Math.max(0.8, 0.006 * a.s)); } }
  }
  // bench along the back wall
  back += flat(q([Pw(-1.2, R.bench.y, R.z - R.bench.d), Pw(R.x1, R.bench.y, R.z - R.bench.d), Pw(R.x1, R.bench.y, R.z), Pw(-1.2, R.bench.y, R.z)]), S_(GC.plank)) + ln(`M${pt(Pw(-1.2, R.bench.y, R.z - R.bench.d))} L${pt(Pw(R.x1, R.bench.y, R.z - R.bench.d))}`, INK, lw);
  // Baba Yaga's: bones and herb bundles on hooks, cobweb, the mortar in the corner
  if (yg) {
    // the ceiling line: ten things of 0.4-0.7 m on the first two beams, swaying; dark-on-dark above y 640 (where the captions sit), full colour below
    const bz = [1.6, 3.0].filter((zz) => zz - c.z > 0.9), BZ = o.herbPin === false ? (bz.length ? bz : [4.5]) : [2.2, 3.4], bgc = mix(logC, "#000000", 0.45);
    const HG = [[0, -0.48, "herb", 0.55], [0, -0.12, "mush", 0.62], [0, 0.25, "onion", 0.5], [0, 0.55, "herb", 0.5], [1, -1.55, "bone", 0.7], [1, -1.05, "mush", 0.55], [1, -0.55, "feet", 0.42], [1, -0.1, "bone", 0.66], [1, 0.4, "skull", 0.6], [1, 0.85, "onion", 0.5], [1, 1.3, "bone", 0.6]];
    HG.forEach(([bi, hx0, kind, len], i) => {
      const zz = BZ[Math.min(bi, BZ.length - 1)], top = o.herbPin === false ? Pw(hx0, R.ceil - 0.03, zz) : P({ x: c.x * 0.25 + 0.2, y: 1.45, z: 0.5, h0: 1100 }, hx0, R.ceil - 0.03, zz), sc = top.s / 100, L = len * 100, ymid = top.y + L * 0.5 * sc, fade = 0.82 * clamp((680 - ymid) / 320), dk = (cc) => mix(S_(cc), bgc, fade);
      const cl = 8 + hash(i * 3.3) * 4, lwl = Math.max(0.4, 1.4 / sc), E = `stroke="${INK}" stroke-width="${n2(lwl)}" stroke-linejoin="round"`, rope = dk(GC.rope);
      let g = `<path d="M0,0 L0,${n2(cl)}" stroke="${rope}" stroke-width="${n2(Math.max(0.6, 1.8 / sc))}"/>`;
      if (kind === "herb") { const hc = ["#5e6a3a", "#6e6a3a", "#4a5a34", "#7a7040"][i % 4];
        g += `<path d="M-2.2,${n2(cl)} Q-7.4,${n2(cl + (L - cl) * 0.3)} -8.4,${L} L-5.4,${L - 3} L-2.8,${L + 1} L-0.2,${L - 4} L2.6,${L + 1} L5.4,${L - 3} L8.4,${L} Q7.4,${n2(cl + (L - cl) * 0.3)} 2.2,${n2(cl)} Z" fill="${dk(hc)}" ${E}/>`;
        g += [-5, -2.4, 0.2, 2.8, 5.2].map((x) => `<path d="M${n2(x * 0.3)},${n2(cl + 3)} L${x},${L - 4}" stroke="${dk(mix(hc, "#a8a060", 0.5))}" stroke-width="${n2(lwl * 0.7)}"/>`).join("") + `<rect x="-3" y="${n2(cl - 1)}" width="6" height="2.4" fill="${rope}" ${E}/>`;
        if (i % 2) g += [-4.6, 0, 4.2].map((x, j) => `<circle cx="${x}" cy="${L - 3 - j}" r="1.5" fill="${dk("#d9a53a")}"/>`).join(""); }
      else if (kind === "mush") { g += `<path d="M0,${n2(cl)} L0,${L}" stroke="${rope}" stroke-width="${n2(Math.max(0.6, 1.4 / sc))}"/>`;
        for (let j = 0; j < 6; j++) { const y = cl + 4 + j * ((L - cl - 6) / 5.4), x = (j % 2 ? 1 : -1) * 0.8, r = 4.2 + hash(i * 7 + j) * 1.6;
          g += `<path d="M${n2(x - r)},${n2(y + 1)} Q${n2(x - r)},${n2(y - r * 0.8)} ${n2(x)},${n2(y - r * 0.8)} Q${n2(x + r)},${n2(y - r * 0.8)} ${n2(x + r)},${n2(y + 1)} Q${n2(x)},${n2(y + 2.2)} ${n2(x - r)},${n2(y + 1)} Z" fill="${dk(j % 3 ? "#b89a6a" : "#8a6a44")}" ${E}/><path d="M${n2(x - r * 0.7)},${n2(y + 0.8)} Q${n2(x)},${n2(y + 2)} ${n2(x + r * 0.7)},${n2(y + 0.8)}" stroke="${dk("#5e4428")}" stroke-width="${n2(lwl * 0.8)}" fill="none"/>`; } }
      else if (kind === "onion") { g += `<path d="M0,${n2(cl)} Q3,${n2(cl + 6)} -1,${n2(cl + 12)} Q-3,${n2(cl + 20)} 1,${L - 2}" stroke="${dk("#8a7a3a")}" stroke-width="${n2(Math.max(1, 2.6))}" fill="none" stroke-linecap="round"/>`;
        for (let j = 0; j < 6; j++) { const y = cl + 8 + j * ((L - cl - 12) / 5), x = (j % 2 ? 1 : -1) * 4.2, r = 4.4 + hash(i * 5 + j) * 0.8;
          g += `<path d="M${n2(x)},${n2(y - r * 1.5)} Q${n2(x + r * 1.2)},${n2(y - r * 0.4)} ${n2(x + r * 0.9)},${n2(y + r * 0.3)} Q${n2(x)},${n2(y + r * 1.2)} ${n2(x - r * 0.9)},${n2(y + r * 0.3)} Q${n2(x - r * 1.2)},${n2(y - r * 0.4)} ${n2(x)},${n2(y - r * 1.5)} Z" fill="${dk(j % 2 ? "#b8843a" : "#a8702e")}" ${E}/><path d="M${n2(x - r * 0.3)},${n2(y - r * 0.6)} Q${n2(x - r * 0.6)},${n2(y)} ${n2(x - r * 0.3)},${n2(y + r * 0.5)}" stroke="${dk("#e0b060")}" stroke-width="${n2(lwl * 0.7)}" fill="none"/>`; } }
      else if (kind === "bone") { const r = 2.8, bw = 3.2; g += `<path d="M${-bw / 2},${n2(cl + r)} L${-bw / 2},${L - r} L${bw / 2},${L - r} L${bw / 2},${n2(cl + r)} Z" fill="${dk(GC.bone)}" ${E}/>` + [[-1.5, cl + 1.2], [1.5, cl + 1.2], [-1.5, L - 1.2], [1.5, L - 1.2]].map(([x, y]) => `<circle cx="${x}" cy="${n2(y + (y < L / 2 ? 0 : 0))}" r="${r * 0.78}" fill="${dk(GC.bone)}" ${E}/>`).join("") + `<path d="M0.7,${n2(cl + 4)} L0.7,${L - 4}" stroke="${dk(GC.boneS)}" stroke-width="${n2(lwl * 1.2)}" opacity="0.8"/>`; }
      else if (kind === "skull") { const y0 = cl, y1 = L;
        g += `<path d="M-8.4,${n2(y0 + 8)} Q-9.4,${n2(y0 - 1)} 0,${n2(y0 - 2)} Q9.4,${n2(y0 - 1)} 8.4,${n2(y0 + 8)} L6.2,${n2(y0 + (y1 - y0) * 0.5)} L5.2,${y1 - 5} Q5.2,${y1} 0,${y1} Q-5.2,${y1} -5.2,${y1 - 5} L-6.2,${n2(y0 + (y1 - y0) * 0.5)} Z" fill="${dk(GC.bone)}" ${E}/>` +
          [-1, 1].map((q2) => `<ellipse cx="${q2 * 4.6}" cy="${n2(y0 + 9)}" rx="2.2" ry="2.6" fill="${dk(GC.boneD)}" ${E}/>`).join("") + `<path d="M-5,${y1 - 3.4} L5,${y1 - 3.4}" stroke="${dk(GC.boneD)}" stroke-width="${n2(lwl * 1.2)}"/>` + [-3, -1, 1, 3].map((x) => `<path d="M${x},${y1 - 3.4} L${x},${y1 - 0.4}" stroke="${dk(GC.boneD)}" stroke-width="${n2(lwl)}"/>`).join("") + [-1.4, 1.4].map((x) => `<ellipse cx="${x}" cy="${y1 - 8}" rx="0.9" ry="1.4" fill="${dk(GC.boneD)}"/>`).join("") + `<path d="M4.4,${n2(y0 + 12)} L3.4,${y1 - 8}" stroke="${dk(GC.boneS)}" stroke-width="${n2(lwl * 1.4)}" opacity="0.7"/>`; }
      else if (kind === "feet") { g += `<rect x="-3" y="${n2(cl - 1)}" width="6" height="2.6" fill="${rope}" ${E}/>`;
        for (let j = 0; j < 5; j++) { const a = (j - 2) * 11 * Math.PI / 180, x1 = Math.sin(a) * (L - cl) * 0.62, y1 = cl + Math.cos(a) * (L - cl) * 0.62, ux = Math.sin(a), uy = Math.cos(a);
          g += `<path d="M0,${n2(cl)} L${n2(x1)},${n2(y1)}" stroke="${INK}" stroke-width="${n2(Math.max(1.6, 2.6 + lwl))}" stroke-linecap="round"/><path d="M0,${n2(cl)} L${n2(x1)},${n2(y1)}" stroke="${dk(GC.leg)}" stroke-width="${n2(Math.max(1, 2.6))}" stroke-linecap="round"/>` +
            [-0.5, 0, 0.5].map((tt) => { const ta = a + tt * 0.9, tx = x1 + Math.sin(ta) * 7, ty = y1 + Math.cos(ta) * 7; return `<path d="M${n2(x1)},${n2(y1)} L${n2(tx)},${n2(ty)}" stroke="${dk(GC.legS)}" stroke-width="${n2(Math.max(0.9, 1.6))}" stroke-linecap="round"/><circle cx="${n2(tx)}" cy="${n2(ty)}" r="0.9" fill="${dk(GC.claw)}"/>`; }).join(""); } }
      back += `<g transform="translate(${n(top.x)},${n(top.y)}) rotate(${n2(Math.sin(t * 1.3 + i * 1.7) * 2.4 + jit(i * 11, 2.5))}) scale(${sc.toFixed(4)})">${g}</g>`;
    });
    const cw = Pw(R.x1, R.ceil, R.z); back += ln(`M${n(cw.x)},${n(cw.y + 0.5 * k6)} Q${n(cw.x - 0.25 * k6)},${n(cw.y + 0.25 * k6)} ${n(cw.x - 0.5 * k6)},${n(cw.y)} M${n(cw.x)},${n(cw.y + 0.3 * k6)} Q${n(cw.x - 0.14 * k6)},${n(cw.y + 0.15 * k6)} ${n(cw.x - 0.3 * k6)},${n(cw.y)} M${n(cw.x)},${n(cw.y)} L${n(cw.x - 0.42 * k6)},${n(cw.y + 0.42 * k6)}`, "#c8c8c0", 0.8, `opacity="0.5"`);
    const mo = Pw(2.55, 0, R.z - 0.5), mk = mo.s / 100; back += `<g transform="translate(${n(mo.x)},${n(mo.y)}) scale(${n(mk * 1000) / 1000})"><path d="M-26,-90 L26,-90 L19,-4 Q0,0 -19,-4 Z" fill="${S_("#6a4a2e")}" ${ik}/><ellipse cx="0" cy="-90" rx="26" ry="5" fill="${S_("#3e2a1a")}" ${ik}/><path d="M6,-90 L30,-150" stroke="${INK}" stroke-width="5.4"/><path d="M6,-90 L30,-150" stroke="${S_("#7a5634")}" stroke-width="4"/></g>`;
  }
  // the stove: a real Russian stove. Whitewashed body on a sooty plinth, an arched mouth with fire and a half-open iron door, a soot fan above it,
  // a stepped chimney, the sleeping top under a patchwork blanket, an oven fork leaning on it and two pots (one in the hearth, one on the floor).
  const St = R.stove, sA = Pw(St.x0, 0, St.z0), sB = Pw(St.x1, 0, St.z0), sC = Pw(St.x1, St.top, St.z0), sD = Pw(St.x0, St.top, St.z0), sE = Pw(St.x1, St.top, R.z), sF = Pw(St.x1, 0, R.z);
  const stc = yg ? mix(S_(GC.stove), "#6a6050", 0.45) : S_(GC.stove), stcD = mix(stc, "#000000", 0.25), soot = mix(stc, "#14100c", yg ? 0.8 : 0.72), IRN = S_("#34363c");
  const fp = (u, v) => ({ x: lerp(sA.x, sB.x, u), y: lerp(sA.y, sD.y, v) }), sdp = (u, v) => ({ x: lerp(lerp(sB.x, sF.x, u), lerp(sC.x, sE.x, u), v), y: lerp(lerp(sB.y, sF.y, u), lerp(sC.y, sE.y, u), v) });
  for (const [y0, y1, inset] of [[St.top, 2.15, 0.3], [2.15, 2.42, 0.45], [2.42, R.ceil, 0.58]]) {   // stepped chimney: each step a box, front + right side
    const xa = St.x0 + inset, xb = St.x1 - inset, zf = R.z - 0.95;
    back += `<path d="${q([Pw(xb, y0, zf), Pw(xb, y0, R.z), Pw(xb, y1, R.z), Pw(xb, y1, zf)])}" fill="${mix(stc, "#000000", 0.34)}" ${ik}/><path d="${q([Pw(xa, y0, zf), Pw(xb, y0, zf), Pw(xb, y1, zf), Pw(xa, y1, zf)])}" fill="${mix(stc, "#000000", 0.12)}" ${ik}/>`; }
  back += `<path d="M${pt(sB)} L${pt(sF)} L${pt(sE)} L${pt(sC)} Z" fill="${stcD}" ${ik}/><path d="M${pt(sD)} L${pt(sC)} L${pt(sE)} L${pt(Pw(St.x0, St.top, R.z))} Z" fill="${mix(stc, "#ffffff", 0.08)}" ${ik}/><path d="M${pt(sA)} L${pt(sB)} L${pt(sC)} L${pt(sD)} Z" fill="${stc}" ${ik}/>`;
  back += `<path d="${q([sA, sB, fp(1, 0.1), fp(0, 0.1)])}" fill="${soot}" ${ik}/><path d="${q([sB, sF, sdp(1, 0.1), sdp(0, 0.1)])}" fill="${mix(soot, "#000000", 0.2)}" ${ik}/>`;
  // whitewash streaks and cracks, the side with a little niche
  back += [0.12, 0.31, 0.5, 0.74, 0.9].map((u, i) => ln(`M${pt(fp(u, 0.92 - hash(i) * 0.1))} L${pt(fp(u + jit(i, 0.02), 0.16 + hash(i * 3) * 0.1))}`, mix(stc, "#ffffff", 0.35), Math.max(1.2, 0.012 * k6), `opacity="0.5"`)).join("") +
    [[0.82, 0.7, 0.9, 0.5], [0.16, 0.4, 0.1, 0.24], [0.62, 0.86, 0.7, 0.74]].map(([a, b, c3, e]) => ln(`M${pt(fp(a, b))} L${pt(fp((a + c3) / 2 + 0.03, (b + e) / 2))} L${pt(fp(c3, e))}`, stcD, Math.max(1, 0.01 * k6))).join("") +
    [0.3, 0.55, 0.78].map((u, i) => ln(`M${pt(sdp(u, 0.9))} L${pt(sdp(u + 0.03, 0.16 + i * 0.1))}`, mix(stcD, "#ffffff", 0.15), Math.max(1.2, 0.012 * k6), `opacity="0.5"`)).join("") +
    `<path d="M${pt(sdp(0.3, 0.3))} L${pt(sdp(0.3, 0.52))} Q${pt(sdp(0.42, 0.62))} ${pt(sdp(0.54, 0.52))} L${pt(sdp(0.54, 0.3))} Z" fill="${soot}" ${ik}/>`;
  const mx0 = lerp(sA.x, sB.x, 0.3), mx1 = lerp(sA.x, sB.x, 0.72), my0 = lerp(sA.y, sD.y, 0.3), my1 = lerp(sA.y, sD.y, 0.62), fire = clamp(o.stove ?? 0);
  const mw = mx1 - mx0, mh = my0 - my1, mcx = (mx0 + mx1) / 2, ys = my1 + mh * 0.3, fanTop = fp(0, 0.97).y;
  for (const [hw, hh, a] of [[0.8, 1, 0.2], [0.58, 0.72, 0.26], [0.36, 0.45, 0.34]]) { const h = (my1 - mh * 0.1 - fanTop) * hh; back += `<path d="M${n(mcx - mw * 0.3)},${n(ys)} Q${n(mcx - mw * hw)},${n(my1 - h * 0.5)} ${n(mcx - mw * hw)},${n(my1 - h)} Q${n(mcx)},${n(my1 - h * 1.12)} ${n(mcx + mw * hw)},${n(my1 - h)} Q${n(mcx + mw * hw)},${n(my1 - h * 0.5)} ${n(mcx + mw * 0.3)},${n(ys)} Z" fill="${soot}" opacity="${a}"/>`; }   // soot fan
  const arch = `M${n(mx0)},${n(my0)} L${n(mx0)},${n(ys)} Q${n(mcx)},${n(my1 - mh * 0.15)} ${n(mx1)},${n(ys)} L${n(mx1)},${n(my0)} Z`;
  back += `<path d="${arch}" fill="none" stroke="${mix(stc, "#1a140e", 0.5)}" stroke-width="${n(Math.max(3, 0.05 * k6))}" stroke-linejoin="round"/><path d="${arch}" fill="${mix("#0c0806", "#ff8a3a", fire * 0.7)}" ${ik}/>`;
  if (fire > 0.02) {
    back += lightBlobs(mcx, my0 - mh * 0.3, [0.9 * k6, 0.4 * k6, 0.2 * k6], FIRE, [0.1 * fire, 0.18 * fire, 0.4 * fire], 17) + flat(ring(mcx, my0 - mh * 0.25, mw * 0.25 * (1 + Math.sin(t * 9) * 0.08), 5, 0.2, 10), FIREL, `opacity="${n(fire)}"`);
    for (let i = 0; i < 3; i++) { const bx = mx0 + mw * (0.26 + i * 0.22), fh = mh * (0.4 + 0.16 * (i % 2 ? 1 : 0) + 0.12 * Math.sin(t * 8 + i * 2.1)) * fire, fw = mw * 0.1, sx = Math.sin(t * 6 + i * 1.7) * mw * 0.03;
      back += `<path d="M${n(bx - fw)},${n(my0)} Q${n(bx - fw * 0.6)},${n(my0 - fh * 0.5)} ${n(bx + sx)},${n(my0 - fh)} Q${n(bx + fw * 0.7)},${n(my0 - fh * 0.4)} ${n(bx + fw)},${n(my0)} Z" fill="${FIRE}" opacity="${n(0.9 * fire)}"/><path d="M${n(bx - fw * 0.5)},${n(my0)} Q${n(bx)},${n(my0 - fh * 0.5)} ${n(bx + sx * 0.5)},${n(my0 - fh * 0.62)} Q${n(bx + fw * 0.4)},${n(my0 - fh * 0.2)} ${n(bx + fw * 0.5)},${n(my0)} Z" fill="${FIREL}" opacity="${n(fire)}"/>`; }
    back += `<path d="${arch}" fill="none" stroke="${FIRE}" stroke-width="${n(Math.max(1.5, 0.014 * k6))}" opacity="${n(0.5 * fire)}"/>`; }
  back += `<ellipse cx="${n(mx0 + mw * 0.3)}" cy="${n(my0 - mh * 0.17)}" rx="${n(mw * 0.19)}" ry="${n(mh * 0.17)}" fill="#14100e" ${ik}/><ellipse cx="${n(mx0 + mw * 0.3)}" cy="${n(my0 - mh * 0.31)}" rx="${n(mw * 0.15)}" ry="${n(mh * 0.04)}" fill="#0a0806" stroke="${fire > 0.05 ? FIRE : INK}" stroke-width="${n(Math.max(1, 0.01 * k6))}" opacity="${fire > 0.05 ? 1 : 0.9}"/>`;   // the pot in the hearth
  { const dx0 = mx0 + mw * 0.6, dh = my0 - my1 - mh * 0.05;   // the iron door, half open on the right
    back += `<path d="M${n(dx0)},${n(my0)} L${n(dx0 + 4)},${n(my1 + mh * 0.34)} Q${n(dx0 + mw * 0.24)},${n(my1 - mh * 0.1)} ${n(mx1)},${n(my1 + mh * 0.3)} L${n(mx1)},${n(my0)} Z" fill="${IRN}" ${ik}/>` +
      [0.2, 0.5, 0.8].map((u) => `<circle cx="${n(lerp(dx0 + 5, mx1 - 4, u))}" cy="${n(my1 + mh * 0.44)}" r="${n(Math.max(1, 0.008 * k6))}" fill="${mix(IRN, "#9a9aa4", 0.5)}"/>`).join("") + `<circle cx="${n(dx0 + 10)}" cy="${n(my0 - dh * 0.4)}" r="${n(Math.max(2, 0.02 * k6))}" fill="none" stroke="${mix(IRN, "#9a9aa4", 0.4)}" stroke-width="${n(Math.max(1, 0.008 * k6))}"/>` + ln(`M${n(dx0 + 6)},${n(my0 - 3)} L${n(dx0 + 8)},${n(my1 + mh * 0.4)}`, mix(IRN, "#9a9aa4", 0.3), Math.max(1, 0.008 * k6)); }
  // the sleeping top: a rolled patchwork blanket on the edge and a patchwork drape over the front and the side
  const BLK = ["#b8923a", "#8e3a2e", "#3a4a6a", "#5a6a52", "#c8b890", "#6a4a30", "#7a5a7a"], dropV = 0.34 / St.top;
  { const stitch = (a, b) => ln(`M${pt(a)} L${pt(b)}`, S_("#e8dcc0"), Math.max(0.8, 0.007 * k6), `stroke-dasharray="${n(0.02 * k6)} ${n(0.016 * k6)}" opacity="0.7"`);
    for (let i = 0; i < 7; i++) { const u0 = i / 7, u1 = (i + 1) / 7, w0 = 0.04 * hash(i * 3 + 1), w1 = 0.05 * hash(i * 3 + 2), mid = 1 - dropV * 0.5;
      back += `<path d="${q([fp(u0, 1.01), fp(u1, 1.01), fp(u1, mid), fp(u0, mid)])}" fill="${S_(BLK[(i * 3) % 7])}" ${ik}/><path d="${q([fp(u0, mid), fp(u1, mid), fp(u1, 1 - dropV - w1), fp((u0 + u1) / 2, 1 - dropV - 0.03 - w0), fp(u0, 1 - dropV - w0)])}" fill="${S_(BLK[(i * 3 + 4) % 7])}" ${ik}/>` + stitch(fp(u0 + 0.02, 1 - dropV * 0.25), fp(u1 - 0.02, 1 - dropV * 0.25)); }
    for (let i = 0; i < 3; i++) { const u0 = i / 3, u1 = (i + 1) / 3, mid = 1 - dropV * 0.5;
      back += `<path d="${q([sdp(u0, 1.01), sdp(u1, 1.01), sdp(u1, 1 - dropV - 0.03 * i), sdp(u0, 1 - dropV)])}" fill="${mix(S_(BLK[(i * 2 + 1) % 7]), "#000000", 0.25)}" ${ik}/>` + stitch(sdp(u0 + 0.03, mid), sdp(u1 - 0.03, mid)); }
    const roll = [0, 1, 2, 3].map((i) => [fp(i / 4, 1.0), fp((i + 1) / 4, 1.0)]);
    roll.forEach(([a, b], i) => { back += `<path d="M${pt(a)} Q${n(a.x + (b.x - a.x) * 0.5)},${n(a.y - 0.14 * k6)} ${pt(b)} Z" fill="${S_(BLK[(i * 2 + 2) % 7])}" ${ik}/>`; }); }
  // an oven fork leaning on the front corner and a floor pot (iron, lid, two ears)
  { const f0 = Pw(St.x1 + 0.1, 0, St.z0 + 0.3), f1 = Pw(St.x1 + 0.02, 1.62, St.z0 + 0.04), fw = Math.max(2.4, 0.026 * f0.s);
    back += ln(`M${pt(f0)} L${pt(f1)}`, INK, fw + 1.6) + ln(`M${pt(f0)} L${pt(f1)}`, S_(GC.logL), fw);
    const ux = (f1.x - f0.x), uy = (f1.y - f0.y), ul = Math.hypot(ux, uy), tx = ux / ul, ty = uy / ul, nx = -ty, ny = tx, hw = 0.075 * f1.s, tl = 0.2 * f1.s;
    back += ln(`M${n(f1.x + nx * hw)},${n(f1.y + ny * hw)} L${n(f1.x - nx * hw)},${n(f1.y - ny * hw)} M${n(f1.x + nx * hw)},${n(f1.y + ny * hw)} L${n(f1.x + nx * hw + tx * tl)},${n(f1.y + ny * hw + ty * tl)} M${n(f1.x - nx * hw)},${n(f1.y - ny * hw)} L${n(f1.x - nx * hw + tx * tl)},${n(f1.y - ny * hw + ty * tl)}`, INK, fw * 0.9 + 1.6) +
      ln(`M${n(f1.x + nx * hw)},${n(f1.y + ny * hw)} L${n(f1.x - nx * hw)},${n(f1.y - ny * hw)} M${n(f1.x + nx * hw)},${n(f1.y + ny * hw)} L${n(f1.x + nx * hw + tx * tl)},${n(f1.y + ny * hw + ty * tl)} M${n(f1.x - nx * hw)},${n(f1.y - ny * hw)} L${n(f1.x - nx * hw + tx * tl)},${n(f1.y - ny * hw + ty * tl)}`, IRN, fw * 0.9);
    const pp = Pw(St.x1 + 0.34, 0, St.z0 + 0.62), pk = pp.s / 100, ic = S_("#2a2824");
    back += `<g transform="translate(${n(pp.x)},${n(pp.y)}) scale(${pk.toFixed(4)})"><path d="M-15,-22 Q-19,-6 -10,0 L10,0 Q19,-6 15,-22 Z" fill="${ic}" ${ik}/><ellipse cx="0" cy="-22" rx="15" ry="3.2" fill="${mix(ic, "#000000", 0.4)}" ${ik}/><path d="M-12,-23.6 Q0,-33 12,-23.6 Z" fill="${mix(ic, "#5a5a60", 0.3)}" ${ik}/><circle cx="0" cy="-30" r="1.8" fill="${ic}" ${ik}/><path d="M-17,-18 q-5,0 -3,5 M17,-18 q5,0 3,5" stroke="${INK}" stroke-width="2" fill="none"/><path d="M-12,-17 Q-14,-8 -8,-3" stroke="${mix(ic, "#9a9aa4", 0.4)}" stroke-width="1.2" fill="none"/></g>`; }
  // the table + the candle
  const T = R.table, tq = (x, z) => Pw(T.X + x, T.h, T.Z + z), tA = tq(-T.w / 2, -T.d / 2), tB = tq(T.w / 2, -T.d / 2), tC = tq(T.w / 2, T.d / 2), tD = tq(-T.w / 2, T.d / 2), kt = tA.s;
  let front = "";
  for (const [x, z] of [[-T.w / 2 + 0.08, -T.d / 2 + 0.06], [T.w / 2 - 0.08, -T.d / 2 + 0.06], [-T.w / 2 + 0.08, T.d / 2 - 0.06], [T.w / 2 - 0.08, T.d / 2 - 0.06]]) { const a = Pw(T.X + x, 0, T.Z + z), b = Pw(T.X + x, T.h, T.Z + z); front += ln(`M${pt(a)} L${pt(b)}`, INK, n(0.08 * a.s + 1.2)) + ln(`M${pt(a)} L${pt(b)}`, S_(GC.plank), n(0.08 * a.s)); }
  front += `<path d="${q([tD, tC, tB, tA])}" fill="${S_(yg ? "#4e3a28" : GC.logL)}" ${ik}/><path d="M${pt(tA)} L${pt(tB)} L${n(tB.x)},${n(tB.y + 0.05 * kt)} L${n(tA.x)},${n(tA.y + 0.05 * kt)} Z" fill="${S_(GC.plank)}" ${ik}/>`;
  if (o.cloth && !yg) { const dr = 0.22 * kt, RDc = S_(GC.red), WTc = S_("#f2ead6"), yb0 = tA.y + dr * 0.5, yb1 = tA.y + dr * 0.88, NDI = 16;   // the border at the hem: a red band with a row of real diamonds
    front += `<path d="M${pt(tA)} L${pt(tB)} L${n(tB.x + 0.02 * kt)},${n(tB.y + dr)} L${n(tA.x - 0.02 * kt)},${n(tA.y + dr)} Z" fill="${S_(GC.cloth)}" ${ik}/>` + `<path d="M${n(tA.x - 0.012 * kt)},${n(yb0)} L${n(tB.x + 0.012 * kt)},${n(yb0)} L${n(tB.x + 0.016 * kt)},${n(yb1)} L${n(tA.x - 0.016 * kt)},${n(yb1)} Z" fill="${RDc}"/>`;
    for (let i = 0; i < NDI; i++) { const dx = lerp(tA.x, tB.x, (i + 0.5) / NDI), dy = (yb0 + yb1) / 2, hw = (tB.x - tA.x) / NDI * 0.38, hh = (yb1 - yb0) * 0.42; front += `<path d="M${n(dx)},${n(dy - hh)} L${n(dx + hw)},${n(dy)} L${n(dx)},${n(dy + hh)} L${n(dx - hw)},${n(dy)} Z" fill="${WTc}"/><circle cx="${n(dx)}" cy="${n(dy)}" r="${n(Math.max(0.8, hh * 0.22))}" fill="${RDc}"/>`; }
    front += ln(`M${n(tA.x)},${n(yb0 - 0.018 * kt)} L${n(tB.x)},${n(yb0 - 0.018 * kt)}`, RDc, Math.max(1, 0.008 * kt)) + ln(`M${n(tA.x)},${n(tA.y + dr * 0.96)} L${n(tB.x)},${n(tA.y + dr * 0.96)}`, RDc, Math.max(1, 0.008 * kt), `stroke-dasharray="${n(0.03 * kt)} ${n(0.02 * kt)}"`); }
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
  back += `<path d="M${n(ph.x - 4)},${n(ph.y)} L${n(ce.x - 0.9 * k5)},${n(ce.y - 40)} L${n(ce.x + 0.9 * k5)},${n(ce.y - 40)} L${n(ph.x + 4)},${n(ph.y)} Z" fill="#dce8ff" opacity="0" style="mix-blend-mode:screen"/>` + ell(ce.x, ce.y + 0.03 * k5, 0.5 * k5, 0.08 * k5, "#dce8ff", `opacity="0"`);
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
  const ca = o.carry === "oats" || o.carry === "poppy", hx2 = o.gap ?? (ca ? 24 : 12), ho = { cuff: 1, bony: 0.4, spread: 0.4, t, grip: g }, hk = k * 0.55;
  s += hand(p.x - hx2 * k, p.y + (ca ? -4 : -2) * k + bob, hk, { ...ho, rot: (ca ? 78 : 64) + Math.sin(ph) * 4 }) + hand(p.x + hx2 * k, p.y + (ca ? -4 : -2) * k + bob, hk, { ...ho, rot: -(ca ? 78 : 64) - Math.sin(ph + 1) * 4, flip: true });
  return `<g opacity="${n(a)}">${s}</g>`;
}

// ---------------------------------------------------------------- the people (person rig from legend-korea.mjs, Russian dress: white blouse, sarafan with gold trim)
const HU = {   // mother = the stepmother, sister = Vasilisa, sis1/sis2 = the stepsisters
  mother: { emb: "#2a1a2e", beads: "#1a1218", S: 1.0, HS: 1, LS: 1.04, skin: "#efd2bc", skinS: "#d2a88e", hair: "#2a1a1a", top: "#d6d0cc", topS: "#a8a2aa", tie: "#c89a3a", skirt: "#4a2440", skirtS: "#2e1428", iris: "#2a2a1a", ew: 2.6, eh: 2.0, aw: 11 },
  sister: { emb: "#c8282a", beads: "#e0503c", S: 0.8, HS: 1.32, LS: 0.84, skin: "#f6dcc8", skinS: "#e0b49c", hair: "#e6c274", top: "#f6f2ea", topS: "#cfcad8", tie: "#e0b040", skirt: "#c0302c", skirtS: "#8a2020", iris: "#3a5a8a", ew: 3.0, eh: 3.1, aw: 9.4 },
  sis1: { emb: "#8a2a20", beads: "#d89a2a", S: 0.9, HS: 1.18, LS: 0.94, skin: "#f0d0b8", skinS: "#d6a88e", hair: "#3a2418", top: "#e8e0d0", topS: "#bcb4a8", tie: "#2a2a2a", skirt: "#c89a2e", skirtS: "#8e6a1a", iris: "#2a2014", ew: 2.6, eh: 2.4, aw: 10 },
  sis2: { emb: "#8a2a20", beads: "#d89a2a", S: 0.88, HS: 1.18, LS: 0.92, skin: "#f2d4be", skinS: "#d8ac92", hair: "#1e1414", top: "#e8e0d0", topS: "#bcb4a8", tie: "#c89a3a", skirt: "#2e6a6a", skirtS: "#1c4646", iris: "#2a2014", ew: 2.6, eh: 2.4, aw: 10 },
};
const TG = { pin: "#c89a3a", scarf: "#241824", jade: "#c89a3a" };
function sarafanSkirt(col, colS, o = {}) {   // the long sarafan skirt: front trim band + hem border
  const hem = o.hem ?? -5, sw = o.sway || 0, xw = o.xw ?? 30;
  return `<path d="M-15,-118 C-21,-92 -27,-50 ${n(-xw + sw)},${hem} Q${n(sw)},${hem + 3} ${n(xw + sw)},${hem} C27,-50 21,-92 15,-118 Z" fill="${col}"/><path d="M15,-118 C21,-92 27,-50 ${n(xw + sw)},${hem} L${n(xw - 12 + sw)},${hem + 1} C16,-50 12,-92 9,-118 Z" fill="${colS}" stroke="none" opacity="0.8"/>` +
    `<path d="M-2.4,-118 L2.4,-118 L${n(3.4 + sw)},${hem + 1.5} L${n(-3.4 + sw)},${hem + 1.5} Z" fill="${o.trim}" stroke="none"/><g>` +
    // little flower sprigs scattered over the cloth (hand-placed, seeded), in a lighter tone of the skirt + a trim-colour heart
    Array.from({ length: 14 }, (_, i) => { const yy = -108 + hash(i * 4.7) * (hem + 100), half = (i % 2 ? 1 : -1), wAt = 15 + (yy + 118) / (hem + 118) * (xw - 15), xx = half * (6 + hash(i * 2.9) * (wAt - 10)) + sw * (yy + 118) / (hem + 118), lc = mix(col, "#ffffff", 0.28);
      return [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${n(xx + Math.cos(a * Math.PI / 180) * 1.3)}" cy="${n(yy + Math.sin(a * Math.PI / 180) * 1.3)}" rx="0.9" ry="0.6" transform="rotate(${a} ${n(xx + Math.cos(a * Math.PI / 180) * 1.3)} ${n(yy + Math.sin(a * Math.PI / 180) * 1.3)})" fill="${lc}"/>`).join("") + `<circle cx="${n(xx)}" cy="${n(yy)}" r="0.55" fill="${o.trim}"/>`; }).join("") +
    [-104, -88, -72, -56, -40, -24].map((y) => { const bx = sw * (y + 118) / (hem + 118); return `<circle cx="${n(bx)}" cy="${y}" r="1.25" fill="#f4dc8a" stroke="#6a4a10" stroke-width="0.3"/><circle cx="${n(bx - 0.35)}" cy="${y - 0.35}" r="0.4" fill="#fff6d8"/>`; }).join("") +
    // the embroidered hem band: dark band, gold edges, red diamonds with a gold dot
    `<path d="M${n(-xw + 0.5 + sw)},${hem - 9} Q${n(sw)},${hem - 6} ${n(xw - 0.5 + sw)},${hem - 9} L${n(xw + sw)},${hem - 1} Q${n(sw)},${hem + 2} ${n(-xw + sw)},${hem - 1} Z" fill="${mix(colS, "#000000", 0.25)}" stroke="none"/>` +
    `<path d="M${n(-xw + 1 + sw)},${hem - 3} Q${n(sw)},${hem} ${n(xw - 1 + sw)},${hem - 3} M${n(-xw + 1 + sw)},${hem - 9} Q${n(sw)},${hem - 6} ${n(xw - 1 + sw)},${hem - 9}" stroke="${o.trim}" stroke-width="1.2" fill="none"/>` +
    Array.from({ length: 11 }, (_, i) => { const u = (i + 0.5) / 11, xx = lerp(-xw + 3, xw - 3, u) + sw, yy = hem - 6 + Math.sin(u * Math.PI) * 2.6; return `<path d="M${n(xx)},${n(yy - 2.2)} L${n(xx + 2)},${n(yy)} L${n(xx)},${n(yy + 2.2)} L${n(xx - 2)},${n(yy)} Z" fill="${o.emb || "#c8282a"}"/><circle cx="${n(xx)}" cy="${n(yy)}" r="0.5" fill="${o.trim}"/>`; }).join("") + `</g>`;
}
function sarafanTop(col, colS, o = {}) {   // white blouse, sarafan bodice + straps, gold trim
  let s = `<path d="M-16.5,-139 Q-20,-126 -17.5,-111 Q0,-107.5 17.5,-111 Q20,-126 16.5,-139 Q8,-143.5 0,-143.5 Q-8,-143.5 -16.5,-139 Z" fill="${col}"/>`;
  if (!o.back) s += `<path d="M-6,-144.5 Q0,-140 6,-144.5 L5.4,-142 Q0,-137.8 -5.4,-142 Z" fill="${o.trim}" stroke="none"/>`;
  s += `<path d="M-15.8,-126 Q-17.8,-118 -17.5,-111 Q0,-107.5 17.5,-111 Q17.8,-118 15.8,-126 Q8,-123.6 0,-124 Q-8,-123.6 -15.8,-126 Z" fill="${o.saraf}"/>`;
  s += `<path d="M-12.6,-125 L-10.2,-141.6 L-6.8,-142.4 L-8.6,-124.4 Z M12.6,-125 L10.2,-141.6 L6.8,-142.4 L8.6,-124.4 Z" fill="${o.saraf}"/>`;
  if (!o.back) s += `<path d="M-2.2,-124 L2.2,-124 L2.4,-108.6 L-2.4,-108.6 Z" fill="${o.trim}" stroke="none"/><path d="M-15.8,-126 Q0,-122.4 15.8,-126" stroke="${o.trim}" stroke-width="1.2" fill="none"/>`;
  // red cross-stitch bands over the blouse shoulders (Russian sorochka), a tiny zigzag in each
  s += "<g>"; for (const g of [-1, 1]) s += `<path d="M${g * 11},-141.6 Q${g * 15.4},-140 ${g * 17.2},-135 L${g * 15.4},-134 Q${g * 14},-138 ${g * 10.4},-139.4 Z" fill="${o.emb || "#c8282a"}"/><path d="M${g * 11.6},-140.4 l${g * 1.2},1 l${g * 1.2},-1 l${g * 1.2},1 l${g * 1.2},-0.4 l${g * 1},1.4" stroke="${o.trim}" stroke-width="0.4" fill="none"/>`;
  if (!o.back) { s += `<path d="M-9.4,-122.6 Q0,-120 9.4,-122.6" stroke="${mix(o.saraf, "#ffffff", 0.3)}" stroke-width="0.5" fill="none" stroke-dasharray="0.8 1"/>`;
    // the necklace: a strand of beads under the collar (coral for Vasilisa, amber/jet for the others)
    if (o.beads) s += Array.from({ length: 9 }, (_, i) => { const u = (i - 4) / 4, x = u * 6.4, y = -142 + (1 - u * u) * 3.4; return `<circle cx="${n(x)}" cy="${n(y)}" r="${i === 4 ? 1.25 : 0.85}" fill="${o.beads}" stroke="${INK}" stroke-width="0.25"/><circle cx="${n(x - 0.3)}" cy="${n(y - 0.3)}" r="0.28" fill="#ffffff" opacity="0.7"/>`; }).join(""); }
  return s + "</g>";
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
  if (st.fing) finger = st.fing;
  const hand = (J, fg, front) => { const w = J[2], e = J[1], l = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, ux = (w[0] - e[0]) / l, uy = (w[1] - e[1]) / l, cx = w[0] + ux * 2.6, cy = w[1] + uy * 2.6;
    return (fg ? `<path d="M${n(cx)},${n(cy)} L${n(cx + fg[0] * 6.4)},${n(cy + fg[1] * 6.4)}" stroke="${INK}" stroke-width="3.3" stroke-linecap="round" fill="none"/><path d="M${n(cx)},${n(cy)} L${n(cx + fg[0] * 6.4)},${n(cy + fg[1] * 6.4)}" stroke="${C.skin}" stroke-width="2.1" stroke-linecap="round" fill="none"/>` + (st.pinch ? `<path d="M${n(cx)},${n(cy)} L${n(cx + (fg[0] * 0.5 - fg[1] * 0.85) * 4.6)},${n(cy + (fg[1] * 0.5 + fg[0] * 0.85) * 4.6)}" stroke="${INK}" stroke-width="3.1" stroke-linecap="round" fill="none"/><path d="M${n(cx)},${n(cy)} L${n(cx + (fg[0] * 0.5 - fg[1] * 0.85) * 4.6)},${n(cy + (fg[1] * 0.5 + fg[0] * 0.85) * 4.6)}" stroke="${C.skin}" stroke-width="1.9" stroke-linecap="round" fill="none"/>` : "") : "") + `<circle cx="${n(cx)}" cy="${n(cy)}" r="3.5" fill="${front ? C.skin : C.skinS}" ${ik}/>`; };
  const cuffArt = (J) => { if (!V.emb) return ""; const a = J[1], b = J[2], u = 0.8, cx = lerp(a[0], b[0], u), cy = lerp(a[1], b[1], u), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, nx = -uy, ny = ux, hw = V.aw * 0.5, bw = 2.2;
    const q = (s1, s2) => `${n(cx + nx * hw * s1 + ux * s2)},${n(cy + ny * hw * s1 + uy * s2)}`;
    return `<g><path d="M${q(-1, -bw)} L${q(1, -bw)} L${q(1, bw)} L${q(-1, bw)} Z" fill="${T_(V.emb, st.warm ?? 0)}"/><path d="M${q(-1, -bw)} L${q(1, -bw)} M${q(-1, bw)} L${q(1, bw)}" stroke="${T_("#e8b84a", st.warm ?? 0)}" stroke-width="0.5"/>` +
      [-0.55, 0, 0.55].map((s1) => `<path d="M${q(s1, -1.2)} L${q(s1 + 0.18, 0)} L${q(s1, 1.2)} L${q(s1 - 0.18, 0)} Z" fill="${T_("#e8b84a", st.warm ?? 0)}"/>`).join("") + `</g>`; };
  const arm = (J, front, fg) => hand(J, fg, front) + limb(J, V.aw, front ? C.top : C.topS, front ? C.topS : null) + (fem ? cuffArt(J) : "") + (cakeHand && front ? `<ellipse cx="${n(J[2][0] + d * 5)}" cy="${n(J[2][1] - 2)}" rx="5.6" ry="3.4" fill="${basketPal().cake}" ${ik}/>` : "");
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
  const torso = fem ? neck + sarafanTop(C.top, C.topS, { saraf: C.skirt, trim: C.tie, back: st.back, emb: T_(V.emb, st.warm ?? 0), beads: T_(V.beads, st.warm ?? 0) })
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
  // ---- headdress + earrings (Russian folk dress): Vasilisa a red povyazka band with river pearls, the stepmother a tall dark kokoshnik
  // with gold and pearls (vain, rich), the stepsisters a ribbon band with a bow; all wear small gold drop earrings
  { const G = T_("#e8b84a", st.warm ?? 0), GD = T_("#8a5a14", st.warm ?? 0), PE = W_("#f4efe4", st.warm ?? 0), ear = [hx - fx * 10.2, hy + 4.2];
    const band = (y0, w, col) => `<path d="M${n(hx - 11.2)},${n(hy + y0 + 3)} Q${n(hx - 9)},${n(hy + y0 - 3)} ${n(hx + fx * 3)},${n(hy + y0 - 3.6)} Q${n(hx + 9.6)},${n(hy + y0 - 3)} ${n(hx + 11.4)},${n(hy + y0 + 3)} L${n(hx + 11.2)},${n(hy + y0 + 3 + w)} Q${n(hx + 9.4)},${n(hy + y0 - 3 + w)} ${n(hx + fx * 3)},${n(hy + y0 - 3.6 + w)} Q${n(hx - 8.8)},${n(hy + y0 - 3 + w)} ${n(hx - 11)},${n(hy + y0 + 3 + w)} Z" fill="${col}" ${ik}/>`;
    const bandX = (u, y0) => { const x = lerp(hx - 10.6, hx + 10.8, u), yy = hy + y0 + 3 - Math.sin(u * Math.PI) * 6.2 + (u - 0.5) * fx * 0.6; return [x, yy]; };
    if (kind === "sister") {
      hairFront += band(-14.6, 3, T_("#c8282a", st.warm ?? 0)) + Array.from({ length: 7 }, (_, i) => { const [x, y] = bandX(0.12 + i * 0.127, -14.6); return `<circle cx="${n(x)}" cy="${n(y + 1.5)}" r="0.5" fill="${G}" stroke="${GD}" stroke-width="0.15"/>` + (i % 2 ? "" : `<circle cx="${n(x)}" cy="${n(y + 3.9)}" r="0.5" fill="${PE}" stroke="${INK}" stroke-width="0.15"/>`); }).join("");
      hairBack = `<path d="M${n(hx - d * 10.6)},${n(hy - 9)} q${n(-d * 4)},6 ${n(-d * 6.4)},16 l${n(d * 2)},0.6 q${n(d * 1)},-8 ${n(d * 5.6)},-15 Z M${n(hx - d * 10.6)},${n(hy - 9)} q${n(-d * 1.4)},8 ${n(-d * 2.2)},18 l${n(d * 2)},0 q${n(d * 0)},-9 ${n(d * 1.8)},-17 Z" fill="${T_("#a81e22", st.warm ?? 0)}"/>` + hairBack;
    } else if (kind === "mother" && !st.scarf) {
      const kok = `<path d="M${n(hx - 12)},${n(hy - 2)} Q${n(hx - 15.4)},${n(hy - 24)} ${n(hx + fx * 2)},${n(hy - 31)} Q${n(hx + 15.6)},${n(hy - 24)} ${n(hx + 12.2)},${n(hy - 2)} Q${n(hx)},${n(hy - 14)} ${n(hx - 12)},${n(hy - 2)} Z" fill="${T_("#3a1430", st.warm ?? 0)}" ${ik}/>` +
        `<path d="M${n(hx - 11.4)},${n(hy - 4)} Q${n(hx - 14.2)},${n(hy - 23)} ${n(hx + fx * 2)},${n(hy - 29.4)} Q${n(hx + 14.4)},${n(hy - 23)} ${n(hx + 11.6)},${n(hy - 4)}" stroke="${G}" stroke-width="1.1" fill="none"/>` +
        Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (0.08 + i * 0.07), x = hx + fx * 1 - Math.cos(a) * 12.4, y = hy - 8 - Math.sin(a) * 18.6; return `<circle cx="${n(x)}" cy="${n(y)}" r="0.75" fill="${PE}" stroke="${INK}" stroke-width="0.15"/>`; }).join("") +
        [[-6, -19], [6.4, -19], [0, -23.6], [-3, -14.6], [3.4, -14.6]].map(([x, y], i) => `<path d="M${n(hx + fx * 1.5 + x)},${n(hy + y - 2)} l1.6,2 l-1.6,2 l-1.6,-2 Z" fill="${G}" stroke="${GD}" stroke-width="0.25"/>`).join("") +
        `<ellipse cx="${n(hx + fx * 2)}" cy="${n(hy - 22)}" rx="1.9" ry="2.4" fill="${T_("#a81e3a", st.warm ?? 0)}" stroke="${G}" stroke-width="0.6"/><circle cx="${n(hx + fx * 2 - 0.6)}" cy="${n(hy - 22.8)}" r="0.5" fill="#ffffff" opacity="0.8"/>`;
      hairBack = kok + hairBack;
      hairFront += band(-12.6, 2.2, G) + Array.from({ length: 9 }, (_, i) => { const [x, y] = bandX(0.08 + i * 0.105, -12.6); return `<path d="M${n(x)},${n(y + 2)} l0,${n(1.6 + (i % 2) * 1.2)}" stroke="${PE}" stroke-width="0.4"/><circle cx="${n(x)}" cy="${n(y + 3.8 + (i % 2) * 1.2)}" r="0.55" fill="${PE}" stroke="${INK}" stroke-width="0.12"/>`; }).join("");
    } else if (kind === "sis1" || kind === "sis2") {
      const rc = T_(kind === "sis1" ? "#8a2a20" : "#d0a040", st.warm ?? 0);
      hairFront += band(-13.4, 2, rc) + `<path d="M${n(hx - d * 10.4)},${n(hy - 8)} l${n(-d * 4.4)},-3 l0.4,5 Z M${n(hx - d * 10.4)},${n(hy - 8)} l${n(-d * 3)},4.6 l3,0.6 Z" fill="${rc}" ${ik}/>`;
    }
    if (kind !== "boy") hairFront += `<path d="M${n(ear[0])},${n(ear[1])} l0,1.6" stroke="${G}" stroke-width="0.35"/><path d="M${n(ear[0])},${n(ear[1] + 1.4)} q1,1.2 0,2.6 q-1,-1.4 0,-2.6 Z" fill="${G}" stroke="${GD}" stroke-width="0.2"/>`;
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
