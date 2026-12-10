// Rawhead and Bloody Bones: the cottage's HEARTH + DRESSER + BEAM HERBS + stool and rag rug (T-B2a, 10 Dec 2026). Chair, shawls, bed, quilt: T-B2b, own file.
// Painterly folklore look (paper 4): hand-cut wobbling outlines, 2-3 tone patches inside every shape, seeded grain strokes, swelling ink; every colour = LK.M key.
// Units: plan cm (x east 0-480, y south 0-400, h up, origin = the room's inner NW corner on the floor); screen px 1080 x 1920. Deterministic (hash seeds, no Math.random).
// A camera `c` = anything with project([x, y, h]) -> {x, y, s, z} and v.yaw / C (B1's RS.cam() works; this file's `camera(view)` is an identical copy).
//
// ============================== USAGE (every export) ==============================
// import * as RF from "./legend-rawhead-furniture.mjs";   PER FRAME: RF.resetIds(); then append in this order, all after RS room().back and before people:
//   RF.rug(c, st) -> RF.dresser(c, st) -> RF.hearth(c, t, st) -> RF.stool(c, st) -> RF.beamHerbs(c, t, st)     (each returns an SVG string; the caller sorts them against people)
// st (all optional): { amb .12 (.14 hearth), lit 1, reach 260 (200 for dresser + herbs: light fall-off cm), light FIRE_AT, fire 1 (hearth only: 0..1 flame level; 0 = cold ash),
//   frontT .3 + .1 fire (hearth: tone 0..1 of faces looking into the room), mantelT frontT + .08, at [x, y] (stool only) }.   t = seconds (flame flicker, herb sway).
// hearth(c, t = 0, st)   E wall. Stone breast x 430..480, y 120..300, h 0..225 (soot cloud round the opening), opening y 150..260, h 0..100 (soot back + cheeks + ceiling, fire glow),
//   slab x 395..480, y 140..280, h 6; oak lintel h 100..114; mantel x 418..434, h 126..132 with 2 Staffordshire dogs (white + rust, face each other), tinder box (421..431, 188..206),
//   spill jar (426, 232); crane (post y 153, arm to the pot) + chain + black pot O30 at (458, 205, h 25..55); kettle on the slab (420, 250); bellows on a nail (430, 135, 90);
//   hob seat x 400..430, y 262..300, h 42 + the cat's rag + dent on top. fire(): ash bed, 2 logs, glow, tongues at FIRE_AT, a small front flame over the pot. NOT drawn: brass candlestick (B3).
// dresser(c, st)  W wall x 0..45, y 150..280. Base h 0..85 (2 panelled doors, 2 brass knobs), top board 85..90 (overhang 3), open rack x 0..25 h 90..200: shelf boards h 116 / 143 / 169
//   (+3 thick), cap 197..201; 3 rails x 5 plates (O23, leaning 10 deg, plateW + plateB rim), 6 mugs on hooks under the top shelf, the white crocheted mat at JUG_AT.
//   The bay under the lowest shelf (h 90..116) is open for B3's jug.
// beamHerbs(c, t = 0, st)  3 herb bundles hung from the summer beam underside (y 200, h 193) at x 112 / 128 / 200 (the third lavender-tinged) + the ham bag at x 160 (cord 18 cm, bag about h 138..175).
//   Each swings <= 1.6 deg about its hang point (t seconds).
// stool(c, st)  three-legged stool at STOOL {x 440, y 295, h 31, r 14}.   rug(c, st)  oval rag rug at (360, 292.5), 120 x 45.   (BED = {x 300..470, y 318..398 ...} constants are for T-B2b.)
// Constants: FIRE_AT [458, 205, 20] (the fire's tongue base, B4's light source), JUG_AT [24, 215, 90], HEARTH {...}, DRESSER {...}, BED, STOOL.
// Kit exports: camera(view), resetIds(), grain(count, alpha, k) detail kind. Internal kit (not exported): shape, mkFace, boxAt, drawFaces, frame, board, stones, planks, part, stk.
import { makeLook, BASE_SRC, INK } from "./folklore/look.mjs";
import { fire as fireTongues } from "./folklore/sets.mjs";
import { surface } from "./contacts.mjs";
import { n, lerp, hash, mix } from "./folklore/look.mjs";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));   // 3-arg (look.mjs re-exports legend.mjs clamp = 1-arg 0..1: every clamp(v, a, b) here was silently capped at 1 = 1 px ink)

// ---- the palette: B4's LK when its file exists, else a local copy of DESIGN-SETS-2 section 3 (relief / calm / threat stops)
const SRC = {
  wash: ["#C9A57A", "#A9875F", "#5E5048"], washT: ["#9C7A55", "#7D6248", "#3E3640"], rubble: ["#8E7458", "#6F5944", "#3B3138"], soot: ["#4A3A30", "#3A2E28", "#221C22"],
  beam: ["#6A4A30", "#4F3826", "#2A2024"], beamT: ["#8C6A48", "#6E5238", "#3A2E2C"], boards: ["#5C4430", "#463426", "#241C20"], flag: ["#8F7B62", "#6E604E", "#3A3640"], flagJ: ["#4A3C30", "#3A3028", "#1E1A20"],
  stair: ["#A27A4E", "#85633E", "#46362E"], stairT: ["#C49A68", "#A47E52", "#5E4A3A"], crack: ["#2A1E1A", "#1E1618", "#150F14"], plank: ["#7C6044", "#604A36", "#33292C"], plankT: ["#9A7A56", "#7C6046", "#44383A"],
  bone: ["#E6D6B4", "#D2BE98", "#A8A08C"], boneT: ["#B8A27E", "#9E8A6A", "#6E6660"], dresser: ["#7E5A3A", "#65472E", "#33282A"], dresserT: ["#A07A52", "#82603E", "#46383A"],
  plateW: ["#F0E6D2", "#DCCDB2", "#9C98A0"], plateB: ["#3E5E9A", "#34508A", "#263656"], jug: ["#2E5CB0", "#27509E", "#1C3468"], jugT: ["#5C86D0", "#4A72BE", "#2E4A84"], jugBand: ["#F2E6C8", "#E2D2B0", "#A8A2A0"],
  shawl: ["#A8A49C", "#9A9690", "#4E4C52"], quilt1: ["#A8543C", "#8E4632", "#4A2C30"], quilt2: ["#C8A060", "#A88448", "#56483E"], quilt3: ["#5E7A6A", "#4E6658", "#2E3A3A"],
  iron: ["#3A3330", "#2C2624", "#18161A"], herb: ["#7E8A4E", "#64703E", "#363A2E"],
  flame: ["e", "#FFC870"], flameCore: ["e", "#FFF2C8"], ember: ["e", "#E0602A"], glowFire: ["e", "#FF9A48"], glowCandle: ["e", "#FFD08A"],
};
const STATE = { EVE: -0.4, CANDLE: -0.25, NIGHT: 0.35, DARK: 0.85, MORN: 0.35 };
const GRADE = { cold: "#2A3048", coldAmt: 0.28, warm: "#FFB060", warmAmt: 0.18 };
let LK;
try { ({ LK } = await import("./legend-rawhead-look.mjs")); if (!LK?.M || !LK.patches) throw new Error("no LK"); }
catch { LK = makeLook({ name: "rawhead-furniture", src: { ...BASE_SRC, ...SRC }, state: STATE, grade: GRADE, vig: 0.18 }); }
const M = LK.M, FALL = { herb: "#64703E", glowFire: "#FF9A48", quilt3: "#4E6658" };
const col = (k) => M[k] ?? FALL[k] ?? "#888";
const hasT = (k) => M[k + "T"] !== undefined;

// ---- pure geometry, copied from legend-adze-sets.mjs (camera l.90-118)
export function camera(v) {
  const th = v.yaw * Math.PI / 180, pi = (v.pitch || 0) * Math.PI / 180, C = v.C, F = v.F;
  const f = [Math.cos(th) * Math.cos(pi), Math.sin(th) * Math.cos(pi), -Math.sin(pi)], r = [-Math.sin(th), Math.cos(th), 0];
  const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], rel = (P) => [P[0] - C[0], P[1] - C[1], P[2] - C[2]];
  const depth = (P) => dot(rel(P), f);
  const project = (P) => { const d = rel(P), z = Math.max(1, dot(d, f)); return { x: v.cx + F * dot(d, r) / z, y: v.cy - F * dot(d, u) / z, s: F / z, z }; };
  return { project, depth, F, C, v };
}
let UID = 0;
export const resetIds = () => { UID = 0; };
const uid = (p) => `rf${p}${UID++}`;
const jit = (s, a = 1) => (hash(s) * 2 - 1) * a;
const D = (pts, close = true) => "M" + pts.map((p) => `${n(p[0])},${n(p[1])}`).join("L") + (close ? "Z" : "");
const cut = (pts, seed, amp = 2, per = 60) => LK.wob(pts, seed, amp, per).map((p) => [p.x, p.y]);
const bbox = (q) => { const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]); return [Math.max(-80, Math.min(...xs)), Math.max(-80, Math.min(...ys)), Math.min(1160, Math.max(...xs)), Math.min(2000, Math.max(...ys))]; };
const smooth = (pts, ten = 0.5) => LK.smoothPath(pts, true, ten);

// ---- small 3D vector kit
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len3 = (a) => Math.hypot(a[0], a[1], a[2]), unit3 = (a) => mul3(a, 1 / (len3(a) || 1));
const mid3 = (ps) => mul3(ps.reduce((a, p) => add3(a, p), [0, 0, 0]), 1 / ps.length);
const camPos = (c) => c.C ?? c.v.C;
const yawOf = (c) => (c.v?.yaw ?? 0) * Math.PI / 180;
const P2 = (c, p) => { const q = c.project(p); return [q.x, q.y]; };
// planar frame: m(x, y) = the screen point of O + ex x + ey y (cm); exact perspective per vertex
const frame = (c, O, ex, ey) => (x, y) => P2(c, [O[0] + ex[0] * x + ey[0] * y, O[1] + ex[1] * x + ey[1] * y, O[2] + ex[2] * x + ey[2] * y]);
// billboard frame facing the camera at 3D point P: x to the camera's right, y up
const board = (c, P) => { const th = yawOf(c); return frame(c, P, [-Math.sin(th), Math.cos(th), 0], [0, 0, 1]); };

// ---- light: the hearth fire is the key; faces take a tone t 0..1 (0 = shade key, 1 = lit key T)
export const FIRE_AT = [458, 205, 20];
const lightT = (st, fc, nrm) => {
  const L = st.light ?? FIRE_AT, d = sub3(L, fc), dist = len3(d) || 1, lam = nrm ? Math.max(0, dot3(nrm, d) / dist) : 0.6, fall = 1 / (1 + (dist / (st.reach ?? 260)) ** 2);
  return clamp((st.amb ?? 0.12) + (st.lit ?? 1) * (0.2 + 0.9 * lam) * fall * 1.7, 0, 1);
};
const tint = (key, t) => (hasT(key) ? mix(col(key), col(key + "T"), t) : mix(mix(col(key), col("crack"), 0.35 * (1 - t)), col("flameCore"), 0.08 * t));
const dark = (cl, a = 0.3) => mix(cl, col("crack"), a);

// ---- a painted form (Adze shape): hand-cut outline, base fill, tone patches clipped inside, detail, swelling ink
function shape(pts, fill, tone, seed, o = {}) {
  const q = o.raw ? pts : cut(pts, seed, o.amp ?? 1.6, o.per ?? 60), d = o.smooth ? smooth(q) : D(q), cid = uid("c");
  let s = `<clipPath id="${cid}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"${o.alpha != null ? ` opacity="${o.alpha}"` : ""}/><g clip-path="url(#${cid})">`;
  if (tone && o.np !== 0) s += LK.patches(bbox(q), [tone, fill], seed + 3, o.np ?? 3, o.pa ?? 0.5);
  s += o.in ?? "";
  s += "</g>";
  if (o.ink !== 0) s += LK.ink(d, o.ink ?? 2, seed, 0.25, o.line ?? col("ink"));
  return s;
}
const line = (pts, color, w, a = 1) => `<path d="${D(pts, false)}" fill="none" stroke="${color}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${a}"/>`;
const inkW = (s) => clamp(s * 0.8, 2.4, 7);   // T-X12a item 8: silhouette ink 6-8 px close, 2.4+ far (people carry 6-10)
const ellPts = (m, cx, cy, rx, ry, N = 14, seed = 1, amp = 0.05, rot = 0) => Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, r = 1 + jit(seed + i * 3, amp), x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r; return m(cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)); });

// ---- faces of solids: depth culling by the outward normal; shading from the fire; optional detail drawn inside the face
function mkFace(pts, cen, o = {}) {
  let nn = [0, 0, 0];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; nn = [nn[0] + (a[1] - b[1]) * (a[2] + b[2]), nn[1] + (a[2] - b[2]) * (a[0] + b[0]), nn[2] + (a[0] - b[0]) * (a[1] + b[1])]; }
  nn = unit3(nn); const fc = mid3(pts); if (dot3(nn, sub3(fc, cen)) < 0) nn = mul3(nn, -1);
  const f = { p: pts, n: nn, fc, ...o };
  if (pts.length === 4) { f.O = pts[0]; f.W = len3(sub3(pts[1], pts[0])); f.ex = unit3(sub3(pts[1], pts[0])); f.Hh = len3(sub3(pts[3], pts[0])); f.ey = unit3(sub3(pts[3], pts[0])); }
  return f;
}
// box from 8 corner function k(i, j, k) in {0,1}^3 -> [x, y, h]; faces in screen-reading order (see the table), bottom omitted
function boxFaces(k, key, o = {}) {
  const cen = mid3([k(0, 0, 0), k(1, 1, 1)]), F = (a, b, c2, d, nm) => mkFace([k(...a), k(...b), k(...c2), k(...d)], cen, { key, ...o, ...(o[nm] ?? {}), name: nm });
  return [F([0, 1, 1], [1, 1, 1], [1, 0, 1], [0, 0, 1], "top"), F([0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1], "pY"), F([1, 0, 0], [0, 0, 0], [0, 0, 1], [1, 0, 1], "mY"),
    F([1, 1, 0], [1, 0, 0], [1, 0, 1], [1, 1, 1], "pX"), F([0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1], "mX")];
}
const aabb = (x0, y0, h0, x1, y1, h1) => (i, j, k) => [i ? x1 : x0, j ? y1 : y0, k ? h1 : h0];
const boxAt = (x0, y0, h0, x1, y1, h1, key, o) => boxFaces(aabb(x0, y0, h0, x1, y1, h1), key, o);
function drawFace(c, f, st) {
  const toC = sub3(camPos(c), f.fc); if (!f.both && dot3(f.n, toC) <= 0) return "";
  const t = f.t ?? lightT(st, f.fc, f.n), key = f.key, fill = f.fill ?? (f.keyT ? mix(col(key), col(f.keyT), t) : tint(key, t)), tone = dark(fill, 0.28), s = c.project(f.fc).s, seed = (f.seed ?? 1) * 17 + Math.round(f.fc[0] + f.fc[1] * 3 + f.fc[2] * 7);
  const pts = f.p.map((p) => P2(c, p));
  let inn = "";
  if (f.d && f.O) inn = f.d(frame(c, f.O, f.ex, f.ey), f.W, f.Hh, { fill, tone, seed, s, key, t, st });
  else if (f.O && WOOD.test(key ?? "")) inn = woodD(frame(c, f.O, f.ex, f.ey), f.W, f.Hh, { fill, tone, seed, s, key, t, st });
  return shape(pts, fill, tone, seed, { in: inn, amp: clamp(s * 0.22, 0.5, 2.4), ink: f.ink ?? inkW(s), np: f.np, pa: f.pa, line: f.line });
}
const drawFaces = (c, faces, st, sort = true) => {
  const fs = faces.filter((f) => f.both || dot3(f.n, sub3(camPos(c), f.fc)) > 0);
  if (sort) fs.sort((a, b) => c.project(b.fc).z - c.project(a.fc).z);
  return fs.map((f) => drawFace(c, f, st)).join("");
};

// ---- detail kinds (inside a face, frame m(u, v) in cm, W x Hh)
export const grain = (count = 5, a = 0.35, k = 0.4) => (m, W, Hh, x) => {
  let s = "";
  for (let i = 0; i < count; i++) { const v = Hh * (0.1 + 0.8 * hash(x.seed + i * 5)), u0 = W * hash(x.seed + i * 7) * 0.4, u1 = u0 + W * (0.35 + 0.5 * hash(x.seed + i * 11)), w = jit(x.seed + i * 3, Hh * 0.04);
    s += `<path d="M${m(u0, v).map(n)} Q${m((u0 + u1) / 2, v + w).map(n)} ${m(u1, v + w * 0.5).map(n)}" fill="none" stroke="${dark(x.fill, k)}" stroke-width="${n(Math.max(0.8, x.s * 0.35))}" stroke-linecap="round" opacity="${a}"/>`; }
  return s;
};
// T-X12a item 8: wood faces without their own detail get 3 grain strokes + 1 knot (seeded); knot = 2 rings + dark eye at (u, v) in cm
const WOOD = /^(dresser|plank|beam|boards|stair)/;
export const knot = (m, W, Hh, x) => { const u = W * (0.2 + 0.6 * hash(x.seed + 41)), v = Hh * (0.25 + 0.5 * hash(x.seed + 43)), r = Math.max(1.6, Math.min(W, Hh) * 0.06), a = m(u, v), b = m(u + r, v), rr = Math.max(1.6, Math.hypot(b[0] - a[0], b[1] - a[1]));
  return `<ellipse cx="${n(a[0])}" cy="${n(a[1])}" rx="${n(rr * 1.9)}" ry="${n(rr * 1.2)}" fill="none" stroke="${dark(x.fill, 0.4)}" stroke-width="${n(Math.max(1, x.s * 0.3))}" opacity="0.5"/><ellipse cx="${n(a[0])}" cy="${n(a[1])}" rx="${n(rr)}" ry="${n(rr * 0.65)}" fill="${dark(x.fill, 0.5)}" opacity="0.7"/>`; };
const woodD = (m, W, Hh, x) => grain(3, 0.42, 0.45)(m, W, Hh, x) + (Math.min(W, Hh) > 8 ? knot(m, W, Hh, x) : "");
// planks across a face: `rows` boards stacked (horizontal) or `cols` boards side by side; joints dark, grain + nail heads
const planks = (rows, cols = 0, nails = true, g = 4) => (m, W, Hh, x) => {
  let s = "", N = rows || cols;
  for (let i = 0; i < N; i++) {
    const a = i / N, b = (i + 1) / N, sub = (u0, u1, v0, v1) => [m(u0, v0), m(u1, v0), m(u1, v1), m(u0, v1)];
    const q = rows ? sub(0, W, Hh * a, Hh * b) : sub(W * a, W * b, 0, Hh), tone = mix(x.fill, i % 2 ? col("plankT") : col("crack"), 0.12 + 0.1 * hash(x.seed + i));
    s += `<path d="${D(q)}" fill="${tone}" opacity="0.55"/>`;
    s += `<path d="${D(rows ? [m(0, Hh * a), m(W, Hh * a)] : [m(W * a, 0), m(W * a, Hh)], false)}" stroke="${col("crack")}" stroke-width="${n(clamp(x.s * 0.9, 2, 4))}" opacity="0.85" fill="none"/>`;
    { const m2 = rows ? (u, v) => m(u, Hh * a + v) : (u, v) => m(W * a + u, v), w2 = rows ? W : W / N, h2 = rows ? Hh / N : Hh, x2 = { ...x, seed: x.seed + i * 13 };   // 3 grain strokes + 1 knot per plank
      s += grain(3, 0.42, 0.45)(m2, w2, h2, x2) + (Math.min(w2, h2) > 5 ? knot(m2, w2, h2, x2) : ""); }
    if (nails) for (const e of [0.05, 0.95]) { const p = rows ? m(W * e, Hh * (a + b) / 2) : m(W * (a + b) / 2, Hh * (0.08 + 0.84 * (e > 0.5 ? 1 : 0))); s += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(Math.max(1, x.s * 0.55))}" fill="${col("crack")}" opacity="0.75"/>`; }
  }
  return s;
};
// rubble courses: irregular stones in rows, soot(u, v) 0..1 darkens them
function stones(m, W, Hh, x, soot = () => 0.2, rowH = 15) {
  let s = `<path d="${D([m(0, 0), m(W, 0), m(W, Hh), m(0, Hh)])}" fill="${dark(x.fill, 0.5)}"/>`, v = 0, row = 0;
  while (v < Hh - 0.5) {
    const rh = Math.min(Hh - v, rowH + hash(x.seed + row * 7) * 8); let u = -hash(x.seed + row * 3) * 24;
    while (u < W) {
      const sw = 20 + hash(x.seed + row * 37 + Math.round(u)) * 20, u0 = Math.max(0, u), u1 = Math.min(W, u + sw), id = x.seed + row * 101 + Math.round(u);
      if (u1 - u0 > 4) {
        const um = (u0 + u1) / 2, vm = v + rh / 2, j = (k) => jit(id + k, 1.1), pts = [[u0 + 1 + j(1), v + 1 + j(2)], [um, v + 0.5 + j(3)], [u1 - 1 + j(4), v + 1 + j(5)], [u1 - 0.3, vm + j(6)], [u1 - 1 + j(7), v + rh - 1 + j(8)], [um, v + rh - 0.5], [u0 + 1 + j(9), v + rh - 1 + j(10)], [u0 + 0.3, vm + j(11)]].map((p) => m(...p));
        const sootA = clamp(soot(um, vm) + jit(id + 20, 0.12), 0, 0.9), base = mix(x.fill, hash(id + 30) < 0.5 ? col("wash") : col("rubble"), 0.1 + 0.2 * hash(id + 31));
        s += `<path d="${smooth(pts, 0.4)}" fill="${mix(base, col("soot"), sootA)}"/>`;
        if (hash(id + 40) < 0.35) s += `<path d="${smooth(pts.map((p, i) => i < 4 ? p : [p[0] + 0, p[1] + 0]).slice(0, 5), 0.4).replace(/Z$/, "")}" fill="none" stroke="${mix(col("wash"), col("soot"), sootA + 0.2)}" stroke-width="${n(Math.max(0.8, x.s * 0.35))}" opacity="0.5"/>`;
      }
      u += sw;
    }
    v += rh; row++;
  }
  return s;
}

// =========================================================================================================================================
// ITEM 4: stool, rag rug, box bed, quilt, bedCover.  Plan: bed x 300..470, y 318..398 (head E), stool (440, 295), rug x 300..420, y 270..315.
// =========================================================================================================================================
export const BED = { x0: 300, x1: 470, y0: 318, y1: 398, side: 38, mattress: 34, ledge: { x: 456, y: 330, h: 60 }, quiltH: 36 };
export const STOOL = { x: 440, y: 295, h: 31, r: 14 };
const warm = (st) => ({ amb: 0.12, lit: 1, ...st });

export function stool(c, st = {}) {
  st = warm(st); const [sx, sy] = st.at ?? [STOOL.x, STOOL.y], h = STOOL.h, r = STOOL.r, faces = [];
  const ring = (z, rr, N = 10, ph = 0) => Array.from({ length: N }, (_, i) => [sx + Math.cos(ph + i / N * 6.2832) * rr, sy + Math.sin(ph + i / N * 6.2832) * rr, z]);
  const top = ring(h, r), bot = ring(h - 3.2, r), cen = [sx, sy, h - 1.6];
  faces.push(mkFace(top, cen, { key: "dresser", keyT: "dresserT", d: null, seed: 5, topD: true }));
  for (let i = 0; i < top.length; i++) { const j = (i + 1) % top.length; faces.push(mkFace([bot[i], bot[j], top[j], top[i]], cen, { key: "dresser", seed: 6 + i })); }
  // three splayed legs (shear boxes), a ring rail
  for (let li = 0; li < 3; li++) {
    const a = li / 3 * 6.2832 + 0.5, ux = Math.cos(a), uy = Math.sin(a), tx = -uy, ty = ux, T = (w, b, z) => { const f2 = z / (h - 3.2), rr = lerp(r + 4, r - 4, f2) + b; return [sx + ux * rr + tx * w, sy + uy * rr + ty * w, z]; };
    const k = (i, j, kk) => T(i ? 1.9 : -1.9, j ? 1.9 : -1.9, kk ? h - 3.2 : 0);
    faces.push(...boxFaces(k, "dresser", { seed: 20 + li }).map((f) => ({ ...f, keyT: "dresserT" })));
  }
  const out = drawFaces(c, faces.filter((f) => !f.topD), st) + drawFaces(c, faces.filter((f) => f.topD), st, false);
  // top: wear ring + grain
  const m = frame(c, [sx, sy, h + 0.05], [1, 0, 0], [0, 1, 0]), tt = c.project([sx, sy, h]), g = ellPts(m, 0, 0, r * 0.6, r * 0.6, 12, 9, 0.08);
  return out + `<path d="${smooth(g)}" fill="${mix(col("dresserT"), col("flameCore"), 0.12)}" opacity="0.4"/>` + [0, 1, 2].map((i) => line([m(-r * 0.5, -3 + i * 3), m(0, -3.4 + i * 3 + jit(i, 1.2)), m(r * 0.5, -2.8 + i * 3)], dark(col("dresser"), 0.4), Math.max(0.8, tt.s * 0.3), 0.45)).join("");
}

export function rug(c, st = {}) {
  st = warm(st); const cx = 360, cy = 292.5, rx = 60, ry = 22.5, m = frame(c, [cx, cy, 0.4], [1, 0, 0], [0, 1, 0]), s0 = c.project([cx, cy, 0]).s;
  const rags = [col("quilt1"), col("quilt2"), col("quilt3"), col("plateW"), col("dresserT")], t = lightT(st, [cx, cy, 0], [0, 0, 1]);
  let o = `<path d="${smooth(ellPts(m, 0, 0, rx + 3, ry + 3, 22, 3, 0.02))}" fill="${dark(col("floor") ?? col("flag"), 0.4)}" opacity="0.5"/>`;
  const rings = 6;
  for (let i = 0; i < rings; i++) {
    const f = 1 - i / rings, rr = tint("quilt1", t), tone = mix(rags[(i * 2 + 1) % 5], col("soot"), 0.28 * (1 - t) + 0.05), base = mix(tone, col("flameCore"), 0.06 * t);
    const pts = ellPts(m, 0, 0, rx * f, ry * f, 26, 40 + i * 7, 0.03);
    o += `<path d="${smooth(pts, 0.5)}" fill="${base}" stroke="${dark(base, 0.4)}" stroke-width="${n(Math.max(0.8, s0 * 0.5))}"/>`;
    for (let j = 0; j < 14 + i * 2; j++) { const a = hash(i * 31 + j) * 6.28, r1 = f * 0.98, p0 = m(Math.cos(a) * rx * r1, Math.sin(a) * ry * r1), p1 = m(Math.cos(a) * rx * (r1 - 0.06), Math.sin(a) * ry * (r1 - 0.06));
      o += `<path d="M${p0.map(n)}L${p1.map(n)}" stroke="${dark(base, 0.45)}" stroke-width="${n(Math.max(0.8, s0 * 0.45))}" opacity="0.55"/>`; }
  }
  return o + `<path d="${smooth(ellPts(m, 0, 0, rx, ry, 26, 77, 0.03))}" fill="none" stroke="${col("ink")}" stroke-width="${n(inkW(s0))}" opacity="0.8"/>`;
}

// =========================================================================================================================================
// T-B2a: HEARTH (breast, lintel, mantel + dogs, crane + pot, kettle, bellows, hob + the cat's rag, fire), DRESSER (+ plates, mugs, mat), BEAM HERBS + ham bag
// Everything is plan cm; faces are real boxes (depth culled, fire lit), small things are camera-facing billboards in cm (u right, v up).
// =========================================================================================================================================
export const JUG_AT = [24, 215, 90];   // plan point (x, y, h) of the white crocheted mat; B3's jug stands here (bay under the lowest shelf: h 90..116)
export const HEARTH = { breast: { x0: 430, x1: 480, y0: 120, y1: 300, h: 225 }, open: { y0: 150, y1: 260, h: 100 }, slab: { x0: 395, x1: 480, y0: 140, y1: 280, h: 6 },
  hob: { x0: 400, x1: 430, y0: 262, y1: 300, h: 42 }, mantel: { x0: 418, x1: 434, y0: 116, y1: 304, h0: 126, h1: 132 }, potAt: [458, 205, 25], kettleAt: [420, 250, 6], bellowsAt: [430, 135, 90] };
export const DRESSER = { x0: 0, x1: 45, y0: 150, y1: 280, baseH: 85, topH: 90, rackD: 25, shelves: [116, 143, 169], capH: 200 };

const bb = (c, P) => ({ m: board(c, P), s: c.project(P).s });
const part = (c, P, uv, fill, seed, o = {}) => { const b = bb(c, P); return shape(uv.map((p) => b.m(p[0], p[1])), fill, dark(fill, 0.3), seed, { amp: clamp(b.s * 0.2, 0.4, 1.8), ink: inkW(b.s), ...o }); };
const mirror = (half) => [...half, ...half.slice().reverse().map(([u, v]) => [-u, v])];
const stk = (c, P, uvs, color, w, a = 1, extra = "") => { const b = bb(c, P); return line(uvs.map((p) => b.m(p[0], p[1])), color, Math.max(0.8, w * b.s), a).replace("/>", ` ${extra}/>`); };
const stk3 = (c, pts, color, w, a = 1) => line(pts.map((p) => P2(c, p)), color, Math.max(0.8, w * c.project(mid3(pts)).s), a);
const dot = (c, P, u, v, r, color, a = 1) => { const b = bb(c, P), p = b.m(u, v); return `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(Math.max(0.8, r * b.s))}" fill="${color}" opacity="${a}"/>`; };
const tf = (key, st, P, nrm) => tint(key, lightT(st, P, nrm));
const ringD = (m, cx, cy, rx, ry, N, seed, amp) => smooth(ellPts(m, cx, cy, rx, ry, N, seed, amp));
const GLOW = [[44, 34, 0.2], [28, 22, 0.22], [14, 12, 0.25]];

// ---- Staffordshire dog, seated, faces +u * dir (white with a rust ear, or rust with a white ear)
function dog(c, P, dir, white, seed, st) {
  const F = (uv) => uv.map(([u, v]) => [u * dir, v]), body = F([[-6, 0], [7, 0], [7.5, 4], [5.5, 8], [6, 13], [5.5, 18], [7.5, 20], [9.5, 19], [10.5, 21.5], [8.5, 23.5], [5, 25], [2, 24.5], [0, 22], [-1, 16], [-3.5, 11], [-6.5, 6]]);
  const base = tf(white ? "plateW" : "quilt1", st, P), ear = tf(white ? "quilt1" : "plateW", st, P), gilt = mix(col("dresserT"), col("flameCore"), 0.45);
  return part(c, P, body, base, seed, { smooth: true }) + part(c, P, F([[1.5, 24.5], [-0.8, 21], [0.4, 15.5], [3.2, 19.5], [3.2, 24]]), ear, seed + 2, { smooth: true, np: 0 })
    + dot(c, P, 5.8 * dir, 22.6, 0.55, col("ink")) + dot(c, P, 10 * dir, 21.4, 0.5, col("ink")) + stk(c, P, F([[0.5, 17.5], [3.5, 17], [6.2, 18]]), gilt, 0.45) + stk(c, P, F([[2, 3], [4, 8], [3.5, 12]]), dark(base, 0.4), 0.3, 0.6);
}

export function hearth(c, t = 0, st = {}) {
  st = { amb: 0.14, lit: 1, ...st }; const fl = clamp(st.fire ?? 1, 0, 1), H = HEARTH, B = H.breast, O = H.open, ft = st.frontT ?? 0.3 + 0.1 * fl, mt = st.mantelT ?? ft + 0.08;
  const sootAt = (u, v) => { const du = Math.max(0, (O.y0 - B.y0) - u, u - (O.y1 - B.y0)), dv = Math.max(0, v - O.h); return clamp(0.18 + 0.62 * Math.exp(-Math.hypot(du, dv) / 55), 0, 0.9); };
  const stoneD = (soot, row) => (m, W, Hh, x) => stones(m, W, Hh, x, soot, row);
  // slab + breast (full block; the opening is painted over it) + hob seat
  let o = drawFaces(c, [...boxAt(H.slab.x0, H.slab.y0, 0, H.slab.x1, H.slab.y1, H.slab.h, "flag", { seed: 31, mX: { t: ft }, mY: { t: ft }, pY: { t: ft }, top: { d: grain(6, 0.3) } }),
    ...boxAt(B.x0, B.y0, 0, B.x1, B.y1, B.h, "rubble", { seed: 32, mX: { d: stoneD(sootAt, 17), t: ft }, mY: { d: stoneD(() => 0.4, 17), t: ft }, pY: { d: stoneD(() => 0.4, 17), t: ft } })], st);
  // the opening: back, two cheeks, soot ceiling, glow from the fire
  const glow = (m, uu, vv, a) => GLOW.map(([rx, ry, al], i) => `<path d="${ringD(m, uu, vv, rx, ry, 14, 50 + i, 0.06)}" fill="${col("glowFire")}" opacity="${n(al * fl * a)}"/>`).join("");
  const inner = (pts, cen, sd, d) => drawFace(c, mkFace(pts, cen, { key: "soot", seed: sd, d }), st);
  o += inner([[480, O.y0, 0], [480, O.y1, 0], [480, O.y1, O.h], [480, O.y0, O.h]], [530, 205, 50], 40, (m, W, Hh, x) => stones(m, W, Hh, x, () => 0.85, 14) + glow(m, FIRE_AT[1] - O.y0, 26, 1));
  o += inner([[430, O.y0, 0], [480, O.y0, 0], [480, O.y0, O.h], [430, O.y0, O.h]], [455, 100, 50], 41, (m, W, Hh, x) => stones(m, W, Hh, x, () => 0.8, 14));
  o += inner([[480, O.y1, 0], [430, O.y1, 0], [430, O.y1, O.h], [480, O.y1, O.h]], [455, 310, 50], 42, (m, W, Hh, x) => stones(m, W, Hh, x, () => 0.8, 14));
  o += inner([[430, O.y0, O.h], [480, O.y0, O.h], [480, O.y1, O.h], [430, O.y1, O.h]], [455, 205, 200], 43, null);
  // fire: ash bed, embers, logs, glow, tongues behind the pot
  const fp = c.project(FIRE_AT), k = fp.s, m0 = frame(c, [460, 205, 6.3], [1, 0, 0], [0, 1, 0]);
  o += `<path d="${ringD(m0, 0, 0, 19, 24, 16, 60, 0.08)}" fill="${mix(col("soot"), col("shawl"), 0.35)}" opacity="0.9"/><path d="${ringD(m0, 0, 0, 12, 16, 14, 61, 0.12)}" fill="${col("ember")}" opacity="${n(0.5 + 0.45 * fl)}"/>`;
  o += stk3(c, [[447, 194, 12], [470, 215, 16]], mix(col("beam"), col("crack"), 0.5), 6) + stk3(c, [[449, 217, 13], [472, 197, 15]], mix(col("beam"), col("crack"), 0.4), 5.4)
    + stk3(c, [[462, 205, 14.5], [470, 215, 16]], col("ember"), 3.2, 0.7 * fl) + stk3(c, [[463, 206, 14.5], [472, 197, 15]], col("ember"), 2.8, 0.7 * fl);
  o += [78, 54, 36].map((r, i) => `<circle cx="${n(fp.x)}" cy="${n(fp.y - 14 * k)}" r="${n(r * k)}" fill="${col("glowFire")}" opacity="${n([0.06, 0.08, 0.11][i] * fl)}"/>`).join("");
  o += fireTongues(LK, fp.x, fp.y, 38 * k, t, fl, 3);
  // crane (post on the N jamb, arm, chain) + the pot
  const PA = H.potAt, iron = tf("iron", st, PA), hi = mix(col("iron"), col("flameCore"), 0.3);
  o += stk3(c, [[440, 153, 4], [440, 153, 97]], iron, 2.6) + stk3(c, [[440, 153, 52], [447, 176, 91]], iron, 1.4) + stk3(c, [[440, 153, 93], [458, 205, 91]], iron, 2.2) + stk3(c, [[440, 153, 95], [458, 205, 93]], hi, 0.5, 0.5);
  o += stk(c, PA, [[0, 66], [0, 41]], iron, 0.9, 1, `stroke-dasharray="${n(2.6 * c.project(PA).s)} ${n(1.1 * c.project(PA).s)}"`);
  const cp = camPos(c), dist = Math.hypot(cp[0] - PA[0], cp[1] - PA[1]) || 1, ry = 12.5 * clamp((cp[2] - 55) / dist, 0.05, 0.75), pb = bb(c, PA);
  o += part(c, PA, mirror([[9, 0], [13, 6], [15, 14], [14, 24], [12.5, 30]]), tf("iron", st, PA), 70, { smooth: true, ink: inkW(pb.s) * 1.2 });
  o += `<path d="${ringD(pb.m, 0, 30, 12.5, ry, 14, 71, 0.02)}" fill="${col("crack")}" stroke="${col("ink")}" stroke-width="${n(inkW(pb.s))}"/>` + stk(c, PA, [[-9, 22], [-11.5, 14], [-10, 7]], hi, 0.9, 0.55) + stk(c, PA, [[-12.5, 30], [-9, 38], [0, 42], [9, 38], [12.5, 30]], iron, 0.7);
  o += fireTongues(LK, c.project([448, 208, 16]).x, c.project([448, 208, 16]).y, 20 * c.project([448, 208, 16]).s, t + 0.6, fl * 0.7, 7);
  // lintel + mantel, then the mantel things
  const M0 = H.mantel;
  o += drawFaces(c, [...boxAt(422, 142, 100, 434, 268, 114, "beam", { seed: 33, keyT: "beamT", mX: { d: grain(7, 0.4), t: ft }, mY: { t: ft }, pY: { t: ft } }),
    ...boxAt(M0.x0, M0.y0, M0.h0, M0.x1, M0.y1, M0.h1, "beam", { seed: 34, keyT: "beamT", mX: { d: grain(5, 0.35), t: mt }, mY: { t: mt }, pY: { t: mt } })], st);
  const dirY = Math.cos(yawOf(c)) >= 0 ? 1 : -1, mh = M0.h1, mx = 426;
  o += dog(c, [mx, 150, mh], dirY, true, 80, { ...st, light: [458, 205, 60] }) + dog(c, [mx, 270, mh], -dirY, false, 84, { ...st, light: [458, 205, 60] });
  o += drawFaces(c, boxAt(421, 188, mh, 431, 206, mh + 6.5, "dresser", { seed: 36, keyT: "dresserT", mX: { t: mt }, mY: { t: mt }, pY: { t: mt }, top: { t: mt + 0.1 } }), st);
  const J = [mx, 232, mh], jp = bb(c, J), jarC = tf("shawl", st, J);
  for (let i = 0; i < 4; i++) o += stk(c, J, [[(i - 1.5) * 0.9, 9], [(i - 1.5) * 1.5 + jit(90 + i, 0.5), 17 + (i % 2) * 2.5]], i % 2 ? tf("plankT", st, J) : tf("plank", st, J), 0.5) + dot(c, J, (i - 1.5) * 1.5, 17.5 + (i % 2) * 2.5, 0.4, col("flameCore"), 0.7);
  o += part(c, J, [[-3.5, 0], [3.5, 0], [4.3, 6], [3.8, 10], [-3.8, 10], [-4.3, 6]], jarC, 91, { smooth: true }) + stk(c, J, [[-3.9, 7], [0, 7.6], [3.9, 7]], mix(col("dresserT"), col("flameCore"), 0.4), 0.5);
  // kettle on the slab (420, 250)
  const KA = H.kettleAt, kc = tf("iron", st, KA);
  o += part(c, KA, [[-8, 0], [8, 0], [10, 5], [9, 11], [5, 14], [-5, 14], [-9, 11], [-10, 5]], kc, 100, { smooth: true }) + part(c, KA, [[8, 9], [13, 12.5], [16, 17], [14.5, 17.5], [10.5, 14]], kc, 101, { np: 0 }) + part(c, KA, [[-3, 14], [3, 14], [2.4, 16.4], [-2.4, 16.4]], kc, 102, { np: 0 })
    + dot(c, KA, 0, 17.2, 1.1, kc) + stk(c, KA, [[-8, 12], [-6, 21], [0, 24.5], [6, 21], [8, 12]], iron, 0.55) + stk(c, KA, [[-6.5, 3], [-7.4, 8], [-5, 12]], hi, 0.6, 0.5);
  // bellows hanging on a nail (430, 135, 90): handle at the nail, nozzle down
  const BA = H.bellowsAt, wood = tf("plank", st, BA), leat = mix(tf("dresser", st, BA), col("crack"), 0.2);
  o += part(c, BA, [[-1.4, 0], [1.4, 0], [1.9, -5.5], [-1.9, -5.5]], wood, 110, { np: 0 }) + part(c, BA, [[-2, -5], [2, -5], [8, -12], [9, -22], [3, -30], [-3, -30], [-9, -22], [-8, -12]], leat, 111, { smooth: true })
    + part(c, BA, [[-6.8, -10], [6.8, -10], [8, -21], [3, -28], [-3, -28], [-8, -21]], tf("plankT", st, BA), 112, { smooth: true }) + part(c, BA, [[-0.9, -29], [0.9, -29], [0.4, -38], [-0.4, -38]], iron, 113, { np: 0 })
    + dot(c, BA, 0, -1.4, 0.9, iron) + dot(c, BA, -4.5, -14, 0.45, iron) + dot(c, BA, 4.5, -14, 0.45, iron) + stk(c, BA, [[-5, -16], [0, -22], [5, -16]], dark(wood, 0.45), 0.35, 0.7);
  // hob seat (the cat's spot) + the rag
  const Hb = H.hob;
  o += drawFaces(c, boxAt(Hb.x0, Hb.y0, 0, Hb.x1, Hb.y1, Hb.h, "rubble", { seed: 37, mX: { d: stoneD(() => 0.35, 14), t: ft + 0.1 }, mY: { d: stoneD(() => 0.35, 14), t: ft + 0.1 }, top: { d: grain(3, 0.25) } }), st);
  const mr = frame(c, [Hb.x0, Hb.y0, Hb.h + 0.25], [1, 0, 0], [0, 1, 0]), RP = [Hb.x0 + 15, Hb.y0 + 19, Hb.h], rag = tf("quilt3", st, RP, [0, 0, 1]), rs = c.project(RP).s;
  o += shape([[5, 6], [14, 4.5], [24, 7], [26, 18], [24, 31], [14, 33], [6, 30], [3.5, 18]].map((p) => mr(p[0], p[1])), rag, dark(rag, 0.3), 120, { smooth: true, amp: clamp(rs * 0.2, 0.4, 1.6), ink: inkW(rs), np: 3 });
  o += `<path d="${ringD(mr, 15, 18, 6, 9, 12, 121, 0.1)}" fill="${dark(rag, 0.35)}" opacity="0.3"/>` + line([[8, 14], [14, 12.5], [23, 15]].map((p) => mr(p[0], p[1])), dark(rag, 0.45), Math.max(0.8, rs * 0.3), 0.6) + line([[8, 25], [15, 27], [22, 24.5]].map((p) => mr(p[0], p[1])), mix(rag, col("flameCore"), 0.25), Math.max(0.8, rs * 0.3), 0.5);
  return o;
}

// ---- dresser: W wall x 0..45, y 150..280. base (2 panelled doors + knobs), top board, open rack with 3 shelves (underside h 116 / 143 / 169), plates, mugs, the mat
function plate(c, st, x, y, h0, r, seed) {
  const lean = 0.17, ey = [-lean, 0, Math.sqrt(1 - lean * lean)], m = frame(c, [x, y, h0], [0, 1, 0], ey), P = [x - lean * r, y, h0 + r], s = c.project(P).s, t = lightT(st, P, [0.985, 0, 0.17]), w = tint("plateW", t), bl = tint("plateB", t);
  const ring = (f, wd, a) => `<path d="${ringD(m, 0, r, r * f, r * f, 16, seed + 5, 0.015)}" fill="none" stroke="${bl}" stroke-width="${n(Math.max(0.8, wd * s))}" opacity="${a}"/>`;
  return shape(ellPts(m, 0, r, r, r, 16, seed, 0.02), w, dark(w, 0.22), seed, { smooth: true, amp: clamp(s * 0.15, 0.4, 1.4), ink: inkW(s), np: 2 }) + ring(0.84, 1.4, 0.9) + ring(0.62, 0.55, 0.7)
    + `<path d="${ringD(m, 0, r, r * 0.3, r * 0.24, 8, seed + 9, 0.25)}" fill="${bl}" opacity="0.55"/>` + [0, 1, 2].map((i) => line([m(-r * 0.4, r + (i - 1) * 3.2), m(0, r + (i - 1) * 3.2 + jit(seed + i, 1)), m(r * 0.4, r + (i - 1) * 3.2)], bl, Math.max(0.7, 0.35 * s), 0.6)).join("");
}
function mug(c, st, P, kind, seed) {
  const col2 = [["plateW", 0], ["plateB", 0], ["dresserT", 0], ["jugBand", 0]][kind % 4][0], f = tf(col2, st, P, [1, 0, 0]), hk = tf("iron", st, P);
  return stk(c, P, [[4.2, 1.2], [4.2, -2.2]], hk, 0.45) + stk(c, P, [[3.2, -2.2], [6, -3], [6.2, -6], [3.4, -7]], dark(f, 0.15), 0.8) + part(c, P, [[-3.3, -1.2], [3.3, -1.2], [3.7, -8.4], [-3.7, -8.4]], f, seed, { np: 2 })
    + stk(c, P, [[-3.4, -2.6], [0, -3], [3.4, -2.6]], kind % 2 ? tf("plateW", st, P) : tf("plateB", st, P), 0.5, 0.85) + dot(c, P, 0, -1.2, 0.2, col("crack"), 0);
}
export function dresser(c, st = {}) {
  st = { amb: 0.12, lit: 1, reach: 200, ...st }; const S = DRESSER.shelves, Dz = DRESSER;
  const doors = (m, W, Hh, x) => {
    let s = "";
    for (const [a, b] of [[3, 63], [67, 127]]) {
      s += `<path d="${D([m(a, 3), m(b, 3), m(b, Hh - 3), m(a, Hh - 3)])}" fill="${mix(x.fill, col("dresserT"), 0.12)}" stroke="${dark(x.fill, 0.5)}" stroke-width="${n(Math.max(0.8, x.s * 0.35))}"/>`;
      s += `<path d="${D([m(a + 8, 11), m(b - 8, 11), m(b - 8, Hh - 11), m(a + 8, Hh - 11)])}" fill="${dark(x.fill, 0.12)}" stroke="${dark(x.fill, 0.55)}" stroke-width="${n(Math.max(0.8, x.s * 0.4))}"/>`;
    }
    for (const u of [59, 71]) { const p = m(u, 44); s += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(Math.max(1.3, x.s * 1.6))}" fill="${mix(col("dresserT"), col("flameCore"), 0.45)}" stroke="${col("ink")}" stroke-width="0.8"/>`; }
    return s + grain(6, 0.25)(m, W, Hh, x);
  };
  let o = drawFaces(c, [...boxAt(Dz.x0, Dz.y0, 0, Dz.x1, Dz.y1, Dz.baseH, "dresser", { seed: 51, keyT: "dresserT", pX: { d: doors } }), ...boxAt(0, 148, Dz.baseH, 48, 282, Dz.topH, "dresser", { seed: 52, keyT: "dresserT", top: { d: grain(7, 0.3) } }),
    ...boxAt(0, 150, 90, 3, 280, 200, "dresser", { seed: 53, t: 0.14 }), ...S.flatMap((h, i) => boxAt(0, 150, h, 25, 280, h + 3, "dresser", { seed: 54 + i, keyT: "dresserT" }))], st);
  // the mat the jug stands on
  const [jx, jy, jh] = JUG_AT, mm = frame(c, [jx, jy, jh + 0.2], [1, 0, 0], [0, 1, 0]), ms = c.project(JUG_AT).s, mc = tf("plateW", st, JUG_AT, [0, 0, 1]);
  o += shape(Array.from({ length: 42 }, (_, i) => { const a = i / 42 * 6.2832, r = 10 + 1.1 * Math.cos(a * 14); return mm(Math.cos(a) * r, Math.sin(a) * r); }), mc, dark(mc, 0.2), 60, { raw: true, ink: Math.max(0.8, ms * 0.3), np: 2 })
    + [7.5, 4.8, 2.2].map((r, i) => `<path d="${ringD(mm, 0, 0, r, r, 14, 61 + i, 0.03)}" fill="none" stroke="${dark(mc, 0.35)}" stroke-width="${n(Math.max(0.7, ms * 0.3))}" stroke-dasharray="${n(ms * 1.2)} ${n(ms * 0.7)}" opacity="0.7"/>`).join("");
  // plates: 3 rails x 5, leaning on the back board
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) o += plate(c, st, 21, 156 + (i + 0.5) * 23.6, S[r] + 3, 11.4, 200 + r * 10 + i);
  o += drawFaces(c, [...boxAt(0, 150, 90, 25, 156, 200, "dresser", { seed: 60, keyT: "dresserT" }), ...boxAt(0, 274, 90, 25, 280, 200, "dresser", { seed: 61, keyT: "dresserT" }), ...boxAt(0, 146, 197, 28, 284, Dz.capH + 2, "dresser", { seed: 62, keyT: "dresserT", pX: { d: grain(3, 0.3) } })], st);
  // 6 mugs on hooks under the top shelf
  for (let i = 0; i < 6; i++) o += mug(c, st, [23, 158 + i * 22.5, S[2] - 1.5], i, 300 + i);
  return o;
}

// ---- herbs on the summer beam (E-W at y 200, underside h 193) at x 120 / 200 and the ham bag at x 160; sway <= 1.6 deg around the hanging point
const sway = (t, seed) => 1.6 * Math.sin(t * 1.1 + seed * 2.1);
export function beamHerbs(c, t = 0, st = {}) {
  st = { amb: 0.12, lit: 1, reach: 200, ...st }; let o = "";
  const bundle = (x, seed, L, N, lav) => {
    const P = [x, 200, 193], b = bb(c, P), p0 = b.m(0, 0), tie = -6, g = [col("herb"), mix(col("herb"), col("boneT"), 0.4), dark(col("herb"), 0.35), lav ? mix(col("quilt3"), col("shawl"), 0.5) : mix(col("herb"), col("quilt2"), 0.3)];
    let s = stk(c, P, [[0, 0], [0, tie]], tf("plank", st, P), 0.35) + dot(c, P, 0, 0, 0.6, col("iron"));
    for (let i = 0; i < N; i++) {
      const a = (i / (N - 1) - 0.5) * 1.15 + jit(seed + i, 0.12), Lb = L * (0.72 + 0.28 * hash(seed + i * 3)), w = 1.1 + hash(seed + i * 7) * 1.1, d = [Math.sin(a), -Math.cos(a)], pp = [Math.cos(a), Math.sin(a)], at = (f, side) => [pp[0] * side * w * Math.sin(f * 3.14), tie + 0];
      const pt = (f, side) => [d[0] * Lb * f + pp[0] * side * w * Math.sin(f * 3.14) * 0.9, tie + d[1] * Lb * f + pp[1] * side * w * Math.sin(f * 3.14) * 0.9], fill = tint("herb", lightT(st, P)), fc = mix(fill, g[Math.floor(hash(seed + i * 11) * 4)], 0.55);
      s += `<path d="${smooth([pt(0, 0), pt(0.5, 1), pt(1, 0), pt(0.5, -1)].map((q) => b.m(q[0], q[1])), 0.45)}" fill="${fc}" stroke="${dark(fc, 0.5)}" stroke-width="${n(Math.max(0.5, b.s * 0.14))}"/>`;
    }
    for (let i = 0; i < 4; i++) s += dot(c, P, jit(seed + i * 5, L * 0.28), tie - L * (0.6 + 0.4 * hash(seed + i)), 0.7, col(i % 2 ? "quilt2" : "boneT"), 0.85);
    s += `<path d="${D([b.m(-1.7, tie + 0.8), b.m(1.7, tie + 0.8), b.m(1.5, tie - 1.4), b.m(-1.5, tie - 1.4)])}" fill="${tf("plank", st, P)}" stroke="${col("ink")}" stroke-width="0.8"/>`;
    return `<g transform="rotate(${n(sway(t, seed))} ${n(p0[0])} ${n(p0[1])})">${s}</g>`;
  };
  o += bundle(112, 3, 30, 15, false) + bundle(128, 8, 26, 13, true) + bundle(200, 5, 32, 16, false);
  // ham bag on a cord (x 160): muslin teardrop, seam, wrinkles, a ham ghost inside
  const HP = [160, 200, 193], hb = bb(c, HP), hp0 = hb.m(0, 0), mus = mix(tf("bone", st, HP), col("shawl"), 0.3);
  const bag = shape([[-0.8, -18], [0.8, -18], [7, -24], [9, -33], [7, -44], [3, -50], [-3, -50], [-7, -44], [-9, -33], [-7, -24]].map((p) => hb.m(p[0], p[1])), mus, dark(mus, 0.22), 400, { smooth: true, amp: clamp(hb.s * 0.2, 0.4, 1.6), ink: inkW(hb.s), np: 3,
    in: `<path d="${ringD(hb.m, 0, -36, 6.5, 10, 12, 401, 0.08)}" fill="${col("quilt1")}" opacity="0.2"/>` + [[-3, -26, -4, -38, -2.5, -47], [3, -27, 4.5, -38, 2.5, -47]].map((q) => `<path d="M${hb.m(q[0], q[1]).map(n)} Q${hb.m(q[2], q[3]).map(n)} ${hb.m(q[4], q[5]).map(n)}" fill="none" stroke="${dark(mus, 0.4)}" stroke-width="${n(Math.max(0.7, hb.s * 0.2))}" opacity="0.5"/>`).join("") });
  o += `<g transform="rotate(${n(sway(t, 12))} ${n(hp0[0])} ${n(hp0[1])})">` + stk(c, HP, [[0, 0], [0, -18]], tf("plank", st, HP), 0.4) + dot(c, HP, 0, 0, 0.6, col("iron")) + bag + part(c, HP, [[-1.5, -50], [1.5, -50], [2.2, -55], [-2.2, -55]], dark(col("quilt1"), 0.3), 402, { np: 0 })
    + stk(c, HP, [[0, -20.5], [0, -17]], dark(mus, 0.5), 1.3) + stk(c, HP, [[-3, -29], [0, -28.4], [3, -29]], dark(mus, 0.45), 0.25, 0.7, `stroke-dasharray="${n(hb.s * 0.8)} ${n(hb.s * 0.5)}"`) + `</g>`;
  return o;
}
