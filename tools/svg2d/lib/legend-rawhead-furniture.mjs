// Rawhead and Bloody Bones: the cottage's HEARTH + FURNITURE (T-B2, 10 Dec 2026). WIP header, full USAGE is written at the end of the build.
// Painterly folklore look (paper 4): hand-cut wobbling outlines, tone patches inside every shape, seeded grain strokes, swelling ink; every colour = LK.M key.
// Units: plan cm (x east, y south, h up, origin = the room's inner NW corner on the floor); screen px 1080 x 1920; c = a camera with project([x, y, h]) -> {x, y, s, z}
// (the Adze camera(): this file exports an identical copy as `camera`; B1's cam() works too when it has .project and .v.yaw, .C).
import { makeLook, BASE_SRC, INK } from "./folklore/look.mjs";
import { fire as fireTongues } from "./folklore/sets.mjs";
import { surface } from "./contacts.mjs";
import { n, lerp, clamp, hash, mix } from "./folklore/look.mjs";

// ---- the palette: B4's LK when its file exists, else a local copy of DESIGN-SETS-2 section 3 (relief / calm / threat stops)
const SRC = {
  wash: ["#C9A57A", "#A9875F", "#5E5048"], washT: ["#9C7A55", "#7D6248", "#3E3640"], rubble: ["#8E7458", "#6F5944", "#3B3138"], soot: ["#4A3A30", "#3A2E28", "#221C22"],
  beam: ["#6A4A30", "#4F3826", "#2A2024"], beamT: ["#8C6A48", "#6E5238", "#3A2E2C"], boards: ["#5C4430", "#463426", "#241C20"], flag: ["#8F7B62", "#6E604E", "#3A3640"], flagJ: ["#4A3C30", "#3A3028", "#1E1A20"],
  stair: ["#A27A4E", "#85633E", "#46362E"], stairT: ["#C49A68", "#A47E52", "#5E4A3A"], crack: ["#2A1E1A", "#1E1618", "#150F14"], plank: ["#7C6044", "#604A36", "#33292C"], plankT: ["#9A7A56", "#7C6046", "#44383A"],
  bone: ["#E6D6B4", "#D2BE98", "#A8A08C"], boneT: ["#B8A27E", "#9E8A6A", "#6E6660"], dresser: ["#7E5A3A", "#65472E", "#33282A"], dresserT: ["#A07A52", "#82603E", "#46383A"],
  plateW: ["#F0E6D2", "#DCCDB2", "#9C98A0"], plateB: ["#3E5E9A", "#34508A", "#263656"], jug: ["#2E5CB0", "#27509E", "#1C3468"], jugT: ["#5C86D0", "#4A72BE", "#2E4A84"], jugBand: ["#F2E6C8", "#E2D2B0", "#A8A2A0"],
  shawl: ["#9C968C", "#858078", "#4E4C52"], quilt1: ["#A8543C", "#8E4632", "#4A2C30"], quilt2: ["#C8A060", "#A88448", "#56483E"], quilt3: ["#5E7A6A", "#4E6658", "#2E3A3A"],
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
const inkW = (s) => clamp(s * 0.4, 1.1, 3.6);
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
// planks across a face: `rows` boards stacked (horizontal) or `cols` boards side by side; joints dark, grain + nail heads
const planks = (rows, cols = 0, nails = true, g = 4) => (m, W, Hh, x) => {
  let s = "", N = rows || cols;
  for (let i = 0; i < N; i++) {
    const a = i / N, b = (i + 1) / N, sub = (u0, u1, v0, v1) => [m(u0, v0), m(u1, v0), m(u1, v1), m(u0, v1)];
    const q = rows ? sub(0, W, Hh * a, Hh * b) : sub(W * a, W * b, 0, Hh), tone = mix(x.fill, i % 2 ? col("plankT") : col("crack"), 0.12 + 0.1 * hash(x.seed + i));
    s += `<path d="${D(q)}" fill="${tone}" opacity="0.55"/>`;
    s += `<path d="${D(rows ? [m(0, Hh * a), m(W, Hh * a)] : [m(W * a, 0), m(W * a, Hh)], false)}" stroke="${col("crack")}" stroke-width="${n(Math.max(1, x.s * 0.45))}" opacity="0.8" fill="none"/>`;
    if (nails) for (const e of [0.05, 0.95]) { const p = rows ? m(W * e, Hh * (a + b) / 2) : m(W * (a + b) / 2, Hh * (0.08 + 0.84 * (e > 0.5 ? 1 : 0))); s += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(Math.max(1, x.s * 0.55))}" fill="${col("crack")}" opacity="0.75"/>`; }
  }
  return s + grain(g * N, 0.3)(m, W, Hh, x);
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
