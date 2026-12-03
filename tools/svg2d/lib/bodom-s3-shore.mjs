// Lake Bodom HK restyle, kit part B2: the SHORE (S2 empty: ground, bank, water + far shore, birches, pines, reeds, mist), builder 3 Dec 2026.
// Spec: storyboards/series/crime/bodom/DESIGN-SETS-HK.md section 4 "S1 + S2" (plan, trees, reeds, mist, moves, detail) and section 8 B2.
// Builds on crime-bodom-sets3.mjs (B1 kit). The director wires the re-export `export { shore } from "./bodom-s3-shore.mjs"` later.
//
// ---------------------------------------------------------------- USAGE (the director reads this, not the code)
// Plan (metres, y up, origin = tent floor centre, +z to the lake): ground y 0 at the tent, y = 0.04 (-z - 3) into the forest, soft cm-bumps beyond 2.5 m
// from the tent, bank drops to y -0.25 over z 3.6..4.0 (earth lip #6a5040 + roots), water y -0.25 z 4..100, far shore = ridge z 100..108 + 2 rows of stepped
// crown cards. Shore path (worn earth 0.6 m) along z -2.8, x -12..14. Cells 0.5 m to 12 m, 2 m beyond.
//   shore(K, t, o)         -> the whole frame SVG: sky, far shore, water (mirror + glitter), ground, path, cast shadows, grass ticks + dew, trees, reeds, mist, grade.
//                             o { light "DAWN" (state name: GOLD|NIGHT|DAWN|MORNING) , lamp [0] (the NIGHT lantern is the tent's; 1 lights the ground too), Ls (override),
//                                 farBlur [false] (dof2 on the far shore, for a subject < 5 m), mist [true], trees [true], reeds [true], farShore [true],
//                                 skipBirch [indexes of BIRCHES to leave out], skipPine [indexes of NAMED], clear [[x,z,r]...] (grid pines to leave out, the camera spot always is),
//                                 holes [extra grade holes], grade [true] }
//   shoreInto(K, t, o, B)  -> the UNDER layer (sky .. dew) as SVG; the trees, reeds and mist go into the bin B (S.bin(K)), so the tent / bikes / people draw in the SAME bin.
//                             Frame = under + B.out() + shoreGrade(K, o). The grade stays last.
//   shoreGrade(K, o)       -> the frame's grade (DAWN gets the hot-spot hole at the sun).
//   groundY(x, z)          -> the ground height; every prop that stands on the shore asks here (never place by eye).
//   BIRCHES                -> [[x, z]] x5 (the 4 camp birches + the arrival birch); PINES_NAMED -> [[x, z]] x5 (east edge x2, shot 10 framers x2, shot 17 passer);
//   REED_BEDS              -> the two beds; MIST_PLANES -> the spec's mist planes.
// Pieces (each returns SVG; B2 owner only): birchSvg, pineSvg, reedsInto, farShoreSvg, groundSvg, hazeWater. Every colour comes from LIGHT.<state>.mat; haze by depth steps.
// Moves (all functions of t): reeds +-4 deg 0.4 Hz, pines +-1 deg 0.2 Hz, birch leaves +-2 px 1.5 Hz, ripples + glitter (water()), mist drift (mist()), dew glints <= 2/s (DAWN).
// Assumptions: birch leaf colour = mix(pine.lit, grass.lit, 0.5); dew on DAWN full, MORNING 35 %, never GOLD / NIGHT; far-shore "12 m" = card width; shadows stop at the bank (z 3.55).
import { PAL, n, lerp, clamp, mix, rng, ink, glint } from "./oldcel.mjs";
import { toCam, scrK, proj, P3, pth, h2, cen, vsub, vdot, vadd, onScr } from "./oldcel3d.mjs";
import * as S from "./crime-bodom-sets3.mjs";

const PI = Math.PI, TAU = 2 * PI, sin = Math.sin, cos = Math.cos, abs = Math.abs, DEG = PI / 180;
let ID = 0; const uid = (p) => `s3sh${p}${ID++}`;
const sstep = (a, b, u) => { u = clamp((u - a) / (b - a)); return u * u * (3 - 2 * u); };
const lerp3 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];
const depth = (K, p) => toCam(K, p)[2];

export const BIRCHES = [[-2.6, -2.4], [-4.4, -3.6], [1.8, -3.4], [4.6, -4.2], [-8.8, -3.2]];
export const PINES_NAMED = [[7.6, -1.2], [9.4, -1.9], [-2.4, -7.9], [-4.4, -8.1], [1.1, -8.3]];
export const REED_BEDS = [{ x0: -9, x1: -2.2, z0: 3.6, z1: 6.5, seed: 3 }, { x0: 5, x1: 10, z0: 3.6, z1: 6.0, seed: 4 }];
export const MIST_PLANES = [
  { z: 2, y0: 0, y1: 0.5, kind: "low", speed: 0.05, seed: 2 }, { z: 6, y0: 0, y1: 0.5, kind: "low", speed: 0.07, seed: 3 }, { z: 15, y0: 0, y1: 0.5, kind: "low", speed: 0.09, seed: 4 },
  { z: 10, y0: 0.3, y1: 2.5, kind: "mid", speed: 0.06, seed: 5 }, { z: 25, y0: 0.3, y1: 2.5, kind: "mid", speed: 0.08, seed: 6 }, { z: 45, y0: 0.3, y1: 2.5, kind: "mid", speed: 0.06, seed: 7 }, { z: 70, y0: 0.3, y1: 2.5, kind: "mid", speed: 0.05, seed: 8 },
  { z: 95, y0: 0, y1: 1.6, x0: -60, x1: 60, kind: "far", speed: 0.04, seed: 9 },
];

// ================================================================ ground height field
export function groundY(x, z) {
  if (z >= 4.0) return -0.25;
  if (z > 3.6) return -0.25 * (z - 3.6) / 0.4;
  let y = z < -3 ? 0.04 * (-z - 3) : 0;
  const k = sstep(2.5, 6, Math.hypot(x, z)) * (1 - sstep(2.8, 3.6, z));
  return y + k * (0.05 * sin(x * 0.7 + z * 0.4) + 0.035 * sin(x * 1.9 - z * 1.3 + 2));
}
const G = groundY, mirrorY = S.mirrorY, ID3 = (p) => p;

// ================================================================ shared helpers
const sunSide = (K, name) => { const sn = S.LIGHT[name].sun; if (!sn) return 1; const to = [-sn.dir[0], -sn.dir[1], -sn.dir[2]]; return Math.sign(vdot(K.r, to)) || 1; };
const matOf = (name) => S.LIGHT[name].mat;
const hz = (K, name, col, p) => S.hazeCol(name, col, depth(K, p));
const darker = (c, k) => mix(c, "#0e1218", k);

// a world-vertex polygon -> shadow on the ground field. dir = the way the light travels; marches to the ground, stops at the bank.
function groundHit(v, dir) {
  const hp = Math.hypot(dir[0], dir[2]) || 1e-6, sMax = 25 / hp, f = (s) => v[1] + dir[1] * s - G(v[0] + dir[0] * s, v[2] + dir[2] * s);
  let lo = 0, hi = sMax; if (f(0) <= 0) return [v[0], v[2]];
  if (f(hi) > 0) return [v[0] + dir[0] * hi, v[2] + dir[2] * hi];
  for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; }
  return [v[0] + dir[0] * hi, v[2] + dir[2] * hi];
}
function hull2(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
// a hard cast shadow polygon of a volume (world vertices) on the ground field (plain path d; the caller groups them under ONE opacity)
function shadowD(K, name, verts) {
  const sn = S.LIGHT[name].sun; if (!sn || sn.sky) return "";
  const pts = verts.map((v) => groundHit(v, sn.dir).map((c, i) => (i === 1 ? Math.min(c, 3.55) : c)));
  if (pts.length < 3) return ""; const H = hull2(pts); if (H.length < 3) return "";
  const q = P3(K, H.map(([x, z]) => [x, G(x, z) + 0.004, z])); return q ? `M${q.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z` : "";
}

// a loft (N-sided, tapered): rings [{c, r, col}] bottom -> top. Visible faces cel-toned by the lights, silhouette edges inked.
function loft(K, Ls, name, rings, o = {}) {
  const N = o.N ?? 8, rot = o.rot ?? 0, W = o.w ?? 2.6, pt = (k, a) => [rings[k].c[0] + rings[k].r * cos(a), rings[k].c[1], rings[k].c[2] + rings[k].r * sin(a)];
  let s = ""; const edges = [];
  for (let k = 0; k < rings.length - 1; k++) {
    const vis = [];
    for (let a = 0; a < N; a++) {
      const a0 = rot + a / N * TAU, a1 = rot + (a + 1) / N * TAU, am = (a0 + a1) / 2, nr = [cos(am), 0, sin(am)], P = [pt(k, a0), pt(k, a1), pt(k + 1, a1), pt(k + 1, a0)], c = cen(P);
      vis[a] = vdot(nr, vsub(K.C, c)) > 0; if (!vis[a]) continue;
      const q = P3(K, P); if (!q) continue;
      const base = o.colAt ? o.colAt(k, a) : rings[k].col, col = S.tone(Ls, hz(K, name, base, c), c, nr);
      s += `<path d="${pth(q)}Z" fill="${col}" stroke="${col}" stroke-width="1.3" stroke-linejoin="round"/>`;
    }
    for (let a = 0; a < N; a++) { const b = (a + 1) % N; if (vis[a] !== vis[b]) edges.push([pt(k, rot + (a + 1) / N * TAU), pt(k + 1, rot + (a + 1) / N * TAU)]); }
  }
  if (o.ink !== false) for (const e of edges) s += S.ink3(K, e, { w: W, seed: o.seed ?? 1 });
  return s;
}
// ring centre / radius at height y (linear between rings)
function ringAt(rings, y) { let k = 0; while (k < rings.length - 2 && y > rings[k + 1].c[1]) k++; const u = clamp((y - rings[k].c[1]) / ((rings[k + 1].c[1] - rings[k].c[1]) || 1)); return { c: lerp3(rings[k].c, rings[k + 1].c, u), r: lerp(rings[k].r, rings[k + 1].r, u) }; }
// short wrapped marks on the visible half of a trunk (bark, lenticels): arcs round the stem at height y, half-angle da
function wrapMarks(K, rings, marks, col, w, op = 1) {
  let d = "";
  for (const [y, th, da] of marks) {
    const { c, r } = ringAt(rings, y), a = [c[0] + r * 1.01 * cos(th - da), y, c[2] + r * 1.01 * sin(th - da)], m = [c[0] + r * 1.01 * cos(th), y, c[2] + r * 1.01 * sin(th)], b = [c[0] + r * 1.01 * cos(th + da), y, c[2] + r * 1.01 * sin(th + da)];
    if (vdot([cos(th), 0, sin(th)], vsub(K.C, m)) <= 0.05) continue;
    const pa = proj(K, a), pm = proj(K, m), pb = proj(K, b); if (pa && pm && pb) d += `M${n(pa[0])},${n(pa[1])}Q${n(pm[0])},${n(pm[1] - 1)} ${n(pb[0])},${n(pb[1])}`;
  }
  return d ? `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" opacity="${op}"/>` : "";
}
// a flat inked cloud card (leaf cluster / pine crown tier) facing the lens, split lit / shade by the sun side. cols {lit, shade}
function cloud(K, name, cpos, w, h, cols, seed, o = {}) {
  const bumps = o.bumps ?? 6, N = bumps * 5, flat = o.flat ?? 1, side = sunSide(K, name), d = depth(K, cpos); if (d < 0.35) return "";
  const loc = [];
  for (let i = 0; i < N; i++) { const th = i / N * TAU, r = (0.86 + 0.14 * abs(sin(bumps * th / 2))) * (0.95 + 0.1 * h2(seed, i, 2)); let v = sin(th) * h / 2 * r; if (v < 0) v *= flat; loc.push([cos(th) * w / 2 * r, v]); }
  const toW = ([u, v]) => [cpos[0] + K.r[0] * u, cpos[1] + v, cpos[2] + K.r[2] * u];
  const q = P3(K, loc.map(toW)); if (!q || !onScr(q, 120)) return "";
  const dx = o.dx ?? 0, pts = q.map(([x, y]) => [x + dx, y]);
  const colL = hz(K, name, cols.lit, cpos), colS = hz(K, name, cols.shade, cpos), edge = darker(colS, 0.45), id = uid("cc");
  // lit region = everything on the sun side of a slightly slanted cut through the card
  const cut = [[side * -0.1 * w - 0.25 * h * side, -h], [side * 3 * w, -h], [side * 3 * w, 2 * h], [side * -0.1 * w + 0.25 * h * side, 2 * h]];
  const cq = P3(K, cut.map(toW));
  let s = `<path d="${pth(pts)}Z" fill="${colS}"/>`;
  if (cq) s += `<clipPath id="${id}"><path d="${pth(cq.map(([x, y]) => [x + dx, y]))}Z"/></clipPath><path d="${pth(pts)}Z" fill="${colL}" clip-path="url(#${id})"/>`;
  if (o.near) s += ink(pts, { closed: true, w: o.w ?? 3, seed, col: edge }); else s += `<path d="${pth(pts)}Z" fill="none" stroke="${edge}" stroke-width="2" stroke-linejoin="round"/>`;
  return s;
}

// ================================================================ ground, path, bank, grass ticks, dew
const GX = (() => { const a = []; for (let x = -60; x < -12; x += 2) a.push(x); for (let x = -12; x < 12; x += 0.5) a.push(x); for (let x = 12; x <= 60; x += 2) a.push(x); return a; })();
const GZ = (() => { const a = []; for (let z = -46; z < -12; z += 2) a.push(z); for (let z = -12; z < 3.5; z += 0.5) a.push(z); a.push(3.5, 3.6, 4.0); return a; })();

export function groundSvg(K, Ls, name, t, o = {}) {
  const M = matOf(name), vis = [], LIP = "#6a5040", nu = GX.length - 1, nv = GZ.length - 1;
  const colAt = (i, j) => {
    const x0 = GX[i], x1 = GX[i + 1], z0 = GZ[j], z1 = GZ[j + 1], xc = (x0 + x1) / 2, zc = (z0 + z1) / 2;
    const q = P3(K, [[x0, G(x0, z0), z0], [x1, G(x1, z0), z0], [x1, G(x1, z1), z1], [x0, G(x0, z1), z1]]); if (!q || !onScr(q, 30)) return null;
    const c = [xc, G(xc, zc), zc], d = depth(K, c); vis.push({ i, j, x0, x1, z0, z1, d });
    const base = j === nv - 1 ? LIP : mix(M.grass.lit, M.grass.shade, 0.12 + 0.28 * h2(i, j, 3));
    return S.hazeCol(name, base, d);
  };
  const mesh = S.mesh3(K, Ls, nu, nv, (i, j) => [GX[i], G(GX[i], GZ[j]), GZ[j]], colAt, { outline: false });
  let s = mesh.svg;
  // the earth lip of the bank: roots
  { let rd = ""; const rr = rng(77);
    for (let i = 0; i < 70; i++) { const x = -14 + 28 * rr(), len = 0.15 + 0.3 * rr(), q0 = proj(K, [x, -0.02, 3.58]), q1 = proj(K, [x + (rr() - 0.5) * 0.2, -0.25, 3.98 + 0.0]), q2 = proj(K, [x + (rr() - 0.5) * 0.6 * len, -0.2, 3.96]);
      if (q0 && q1 && q2 && toCam(K, [x, 0, 3.6])[2] < 40) rd += `M${n(q0[0])},${n(q0[1])}Q${n((q0[0] + q1[0]) / 2 + 4)},${n((q0[1] + q1[1]) / 2)} ${n(q1[0])},${n(q1[1])}M${n(q1[0])},${n(q1[1])}L${n(q2[0])},${n(q2[1])}`; }
    s += `<path d="${rd}" fill="none" stroke="${darker(LIP, 0.55)}" stroke-width="2.6" stroke-linecap="round"/>`; }
  // the shore path: worn earth 0.6 m along z -2.8, x -12..14 (2 m quads, edges inked)
  { const pc = M.path.lit; let edgeA = [], edgeB = [];
    for (let x = -12; x <= 14.01; x += 2) { const w = 0.3 + 0.05 * sin(x * 1.3), zc = -2.8 + 0.06 * sin(x * 0.45); edgeA.push([x, G(x, zc + w) + 0.006, zc + w]); edgeB.push([x, G(x, zc - w) + 0.006, zc - w]); }
    for (let k = 0; k < edgeA.length - 1; k++) { const P = [edgeB[k], edgeB[k + 1], edgeA[k + 1], edgeA[k]], c = cen(P), q = P3(K, P); if (!q) continue; const col = S.tone(Ls, S.hazeCol(name, pc, depth(K, c)), c, [0, 1, 0]); s += `<path d="${pth(q)}Z" fill="${col}" stroke="${col}" stroke-width="1.2"/>`; }
    s += S.ink3(K, edgeA, { w: 2.2, seed: 91, col: darker(M.path.shade, 0.3) }) + S.ink3(K, edgeB, { w: 2.2, seed: 92, col: darker(M.path.shade, 0.3) });
    let pb = ""; for (let i = 0; i < 90; i++) { const x = -12 + 26 * h2(i, 1, 55), z = -2.8 + (h2(i, 2, 55) - 0.5) * 0.5, q = proj(K, [x, G(x, z) + 0.01, z]); if (q && toCam(K, [x, 0, z])[2] < 14) pb += `M${n(q[0])},${n(q[1])}h${2 + 3 * h2(i, 3, 55)}`; }
    s += `<path d="${pb}" stroke="${darker(M.path.shade, 0.2)}" stroke-width="3" stroke-linecap="round"/>`; }
  s += o.shadows || "";
  // grass ticks (400 / m2 near, 0 by 15 m) + dew on the tips (0 by 6 m)
  const buckets = new Map(), dew = [], dewK = name === "DAWN" ? 1 : name === "MORNING" ? 0.35 : 0, C = K.C;
  const add = (col, w, d) => { const key = col + "|" + w; buckets.set(key, (buckets.get(key) || "") + d); };
  for (const v of vis) {
    if (v.j >= nv - 1) continue;
    const xc = (v.x0 + v.x1) / 2, zc = (v.z0 + v.z1) / 2, dp = Math.hypot(xc - C[0], zc - C[2]); if (dp >= 15.5) continue;
    const dens = 400 * (1 - dp / 15) ** 2.5, area = (v.x1 - v.x0) * (v.z1 - v.z0), cnt = Math.min(140, Math.round(dens * area)); if (cnt <= 0) continue;
    const cc = [xc, G(xc, zc), zc], dk = S.tone(Ls, S.hazeCol(name, mix(M.grass.shade, M.grass.lit, 0.3), v.d), cc, [0, 1, 0]), lt = S.tone(Ls, S.hazeCol(name, mix(M.grass.lit, S.LIGHT[name].hot, 0.15), v.d), cc, [0, 1, 0]);
    for (let k = 0; k < cnt; k++) {
      const x = v.x0 + (v.x1 - v.x0) * h2(v.i * 31 + k, v.j, 61), z = v.z0 + (v.z1 - v.z0) * h2(v.i, v.j * 29 + k, 62), y = G(x, z), hh = 0.07 + 0.1 * h2(k, v.i, v.j + 3), lean = (h2(k, v.j, v.i + 5) - 0.5) * 0.06;
      const a = proj(K, [x, y, z]), b = proj(K, [x + lean, y + hh, z + lean * 0.5]); if (!a || !b || a[0] < -20 || a[0] > 1100 || a[1] > 1950) continue;
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 2.5) continue;
      add(k % 3 === 0 ? lt : dk, dp < 5 ? 2.4 : 1.6, `M${n(a[0])},${n(a[1])}L${n(b[0])},${n(b[1])}`);
      if (dewK > 0 && dp < 6 && h2(k, v.i, v.j + 9) < dewK * (dp < 2 ? 1 : (6 - dp) / 4)) dew.push([b[0], b[1], clamp(0.012 * K.f3 / v.d, 1.6, 2.2)]);
    }
  }
  for (const [key, d] of buckets) { const [col, w] = key.split("|"); s += `<path d="${d}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`; }
  if (dew.length) {
    const rim = darker(M.grass.shade, 0.55); let c = "", gl = ""; let ge = 0;
    dew.forEach(([x, y, r], i) => { c += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}"/>`; if (i % 12 === 0 && ge < 4) { ge++; if (((t * 0.5 + h2(i, 4, 8)) % 1) < 0.12) gl += glint(x, y, 9 + 5 * h2(i, 5, 8), "#ffffff"); } });
    s += `<g fill="${M.dew || "#ffffff"}" stroke="${rim}" stroke-width="1">${c}</g>` + gl;
  }
  return s;
}

// ================================================================ birch
export function birchSvg(K, Ls, name, t, x, z, seed, o = {}) {
  const M = matOf(name), y0 = G(x, z), H = 14, rg = [], SEG = 7, near = depth(K, [x, y0 + 1, z]) < 25;
  const ph = seed * 1.7;
  for (let k = 0; k <= SEG; k++) { const u = k / SEG, y = y0 + u * H; rg.push({ c: [x + 0.12 * sin(u * 3.4 + ph) + 0.05 * u * u, y, z + 0.07 * sin(u * 2.6 + ph * 1.3)], r: lerp(0.13, 0.05, u) }); }
  rg.forEach((q, k) => { q.col = mix(M.birch.lit, M.birch.shade, 0.1 * h2(k, seed, 1)); });
  let s = loft(K, Ls, name, rg, { N: 8, rot: 0.2 * seed, seed: seed * 11, w: near ? 3 : 2, colAt: (k, a) => mix(M.birch.lit, M.birch.shade, 0.04 + 0.1 * h2(k, a, seed)) });
  // black lenticels wrapped round the trunk (never in rows), peeling paper curls
  const mk = [], rd = rng(seed * 13 + 5), nm = near ? 70 : 24;
  for (let i = 0; i < nm; i++) mk.push([y0 + 0.2 + (H - 0.5) * rd() ** 1.15, rd() * TAU, 0.07 + 0.2 * rd()]);
  s += wrapMarks(K, rg, mk, mix(M.birch.shade, "#0c0a10", 0.8), near ? 3.2 : 2, 0.9);
  if (near) { let cu = ""; for (let i = 0; i < 4; i++) { const y = y0 + 0.8 + 3.2 * rd(), th = rd() * TAU, { c, r } = ringAt(rg, y), nrm = [cos(th), 0, sin(th)]; if (vdot(nrm, vsub(K.C, c)) <= 0.2) continue;
      const p0 = [c[0] + nrm[0] * r, y, c[2] + nrm[2] * r], p1 = vadd(p0, nrm, 0.045), p2 = vadd(vadd(p0, nrm, 0.07), [0, 1, 0], 0.09), p3 = vadd(vadd(p0, nrm, 0.02), [0, 1, 0], 0.13), q = [p0, p1, p2, p3].map((p) => proj(K, p)); if (q.every(Boolean)) cu += `<path d="M${n(q[0][0])},${n(q[0][1])}Q${n(q[1][0])},${n(q[1][1] - 2)} ${n(q[2][0])},${n(q[2][1])}Q${n(q[3][0])},${n(q[3][1])} ${n(q[0][0] + 2)},${n(q[0][1] - 3)}Z" fill="${S.tone(Ls, M.birch.lit, p2, nrm)}" stroke="${darker(M.birch.shade, 0.5)}" stroke-width="1.6" stroke-linejoin="round"/>`; }
    s += cu; }
  // crown: 6-9 hanging leaf-cluster cards from y 5, on thin branches
  const nC = 6 + Math.floor(3.99 * h2(seed, 1, 17)), leaf = mix(M.pine.lit, M.grass.lit, 0.5), leafS = mix(M.pine.shade, M.grass.shade, 0.5), cols = { lit: leaf, shade: leafS }, sh = [];
  const cards = [];
  for (let i = 0; i < nC; i++) {
    const u = i / (nC - 1), y = y0 + 5 + u * 8.4, th = i * 2.399 + seed, rad = 0.5 + 1.4 * (1 - abs(u - 0.4)) * (0.6 + 0.4 * h2(i, seed, 19)), { c } = ringAt(rg, y);
    const tip = [c[0] + cos(th) * rad, y + 0.35, c[2] + sin(th) * rad], cp = [tip[0], tip[1] - 0.55, tip[2]];
    const w = 0.7 + 0.4 * h2(i, seed, 23), hh = 1.1 + 0.5 * h2(i, seed, 29);
    s += S.ink3(K, [c, vadd(c, [cos(th) * rad * 0.5, 0.22, sin(th) * rad * 0.5]), tip], { w: near ? 3 : 2, seed: seed + i, col: darker(M.birch.shade, 0.5) });
    const cv = []; for (let a = 0; a < 6; a++) cv.push([cp[0] + cos(a / 6 * TAU) * w * 0.4, cp[1] + sin(a / 6 * TAU) * hh * 0.4, cp[2] + sin(a / 6 * TAU) * 0.1]);
    cards.push([cp, w, hh, i]); sh.push(cv);
  }
  cards.sort((a, b) => depth(K, b[0]) - depth(K, a[0]));
  for (const [cp, w, hh, i] of cards) s += cloud(K, name, cp, w, hh, cols, seed * 10 + i, { bumps: 5, flat: 1.25, dx: 2 * sin(TAU * 1.5 * t + i * 1.9 + seed), near: near && depth(K, cp) < 20, w: 2.6 });
  const verts = []; for (const q of rg) { verts.push([q.c[0] + q.r, q.c[1], q.c[2]], [q.c[0] - q.r, q.c[1], q.c[2]]); }
  return { svg: s, shadows: [shadowD(K, name, verts), ...sh.map((cv) => shadowD(K, name, cv))] };
}

// ================================================================ pine
export function pineSvg(K, Ls, name, t, x, z, seed, o = {}) {
  const M = matOf(name), y0 = G(x, z), H = 16 + 4 * h2(seed, 3, 7), full = o.full !== false, SEG = full ? 6 : 3, sway = 1 * DEG * sin(TAU * 0.2 * t + seed) * H, far = o.dark ? 0.35 : 0;
  const lowC = darker(M.bark.lit, far), hiC = darker(M.bark.shade, far), rg = [];
  for (let k = 0; k <= SEG; k++) { const u = k / SEG, y = y0 + u * H; rg.push({ c: [x + sway * u * u + 0.05 * sin(u * 2 + seed), y, z + 0.04 * sin(u * 3 + seed)], r: lerp(0.2, 0.07, u), col: y - y0 < 6 ? lowC : y - y0 < 8 ? mix(lowC, hiC, 0.5) : hiC }); }
  let s = loft(K, Ls, name, rg, { N: full ? 8 : 4, seed: seed * 5, w: full ? 3 : 1.8, rot: 0.3 * seed, ink: true, colAt: (k, a) => mix(rg[k].col, "#000000", 0.05 * h2(k, a, seed)) });
  const rd = rng(seed * 19 + 3);
  if (full) {
    const mk = []; for (let i = 0; i < 60; i++) mk.push([y0 + H * 0.9 * rd(), rd() * TAU, 0.05 + 0.16 * rd()]);
    s += wrapMarks(K, rg, mk, darker(M.bark.lit, 0.5), 3, 0.8);
    for (let i = 0; i < 7; i++) {   // dead branch stubs (boxes 0.3 m) y 2-8
      const y = y0 + 2 + 6 * rd(), th = rd() * TAU, { c, r } = ringAt(rg, y), nrm = [cos(th), 0.25, sin(th)]; if (vdot(nrm, vsub(K.C, c)) <= 0.1) continue;
      s += S.ink3(K, [[c[0] + nrm[0] * r, y, c[2] + nrm[2] * r], vadd([c[0] + nrm[0] * r, y, c[2] + nrm[2] * r], nrm, 0.3)], { w: 5, seed: seed + i, col: darker(M.bark.lit, 0.45), taper: 0.3 });
    }
  }
  const nC = 3 + Math.floor(2.99 * h2(seed, 5, 11)), cols = { lit: darker(M.pine.lit, far), shade: darker(M.pine.shade, far) }, verts = [], ring = [];
  for (let i = 0; i < nC; i++) {
    const u = i / (nC - 1), y = y0 + lerp(11, H - 1, u), { c } = ringAt(rg, y), w = lerp(5.4, 3, u) * (0.9 + 0.2 * h2(i, seed, 31)), hh = lerp(2.3, 1.5, u);
    ring.push([[c[0], y, c[2]], w, hh, i]);
    for (let a = 0; a < 6; a++) verts.push([c[0] + cos(a / 6 * TAU) * w * 0.4, y - hh * 0.3, c[2] + sin(a / 6 * TAU) * w * 0.4]);
  }
  ring.sort((a, b) => b[0][1] - a[0][1]);   // top first = drawn first (lower tiers overlap on top)
  for (const [cp, w, hh, i] of ring) s += cloud(K, name, cp, w, hh, cols, seed * 10 + i, { bumps: 7, flat: 0.5, near: full && depth(K, cp) < 30, w: 2.8 });
  verts.push([rg[0].c[0] + 0.2, y0, rg[0].c[2]], [rg[0].c[0] - 0.2, y0, rg[0].c[2]], [rg[SEG].c[0], y0 + H, rg[SEG].c[2]]);
  return { svg: s, shadows: [o.shadow === false ? "" : shadowD(K, name, verts)] };
}

// ================================================================ reeds
function reedBeds(K, Ls, name, t, B, o = {}) {
  const M = matOf(name), Mi = o.mirror ? mirrorY : ID3, dry = M.reeds.lit, grn = M.reeds.shade;
  let out = "";
  for (const bed of REED_BEDS) {
    const near = Math.hypot(clamp(K.C[0], bed.x0, bed.x1) - K.C[0], clamp(K.C[2], bed.z0, bed.z1) - K.C[2]);
    const items = [];
    if (near < 15) {
      const nx = Math.round((bed.x1 - bed.x0) / 0.5), nz = Math.round((bed.z1 - bed.z0) / 0.5);
      for (let a = 0; a < nx; a++) for (let b = 0; b < nz; b++) {
        const cx = bed.x0 + (a + 0.5 + 0.8 * (h2(a, b, bed.seed) - 0.5)) * 0.5, cz = bed.z0 + (b + 0.5 + 0.8 * (h2(a, b, bed.seed + 1) - 0.5)) * 0.5, dp = Math.hypot(cx - K.C[0], cz - K.C[2]); if (dp > 15) continue;
        const by = Math.max(-0.25, G(cx, cz)), sd = bed.seed * 1000 + a * 37 + b, rd = rng(sd), nS = 5 + Math.floor(rd() * 4.99), ph = rd() * TAU, hz0 = [cx, by + 1, cz], dpt = depth(K, hz0); if (dpt < 0.3 || dpt > 400) continue;
        const sx = scrK(K, toCam(K, hz0))[0], m = 3 * K.f3 / dpt + 60; if (sx < -m || sx > 1080 + m) continue;
        let g = "", sg = ""; const sway = 4 * DEG * sin(TAU * 0.4 * t + ph);
        const stems = [];
        for (let i = 0; i < nS + 3; i++) {
          const green = i >= nS, h = green ? 0.6 + 0.3 * rd() : 1.6 + 0.6 * rd(), lean = (rd() - 0.5) * 16 * DEG + sway * (green ? 0.6 : 1), lz = (rd() - 0.5) * 8 * DEG, bx = cx + (rd() - 0.5) * 0.22, bz = cz + (rd() - 0.5) * 0.22;
          const b0 = [bx, by, bz], top = [bx + h * sin(lean), by + h * cos(lean) * cos(lz), bz + h * sin(lz)], brk = !green && i === 2 && (sd % 7 === 0), tip = brk ? [top[0] + 0.1, by + h * 0.62, top[2]] : top;
          stems.push({ b0, mid: lerp3(b0, tip, 0.55), top: tip, green, h, brk, lean });
        }
        const col = (green) => S.tone(Ls, S.hazeCol(name, green ? grn : dry, dpt), hz0, null), cd = col(false), cg = col(true), wpx = clamp(0.008 * K.f3 / dpt, 1.2, 6);
        for (const st of stems) {
          const [pb, pm, pt] = [Mi(st.b0), Mi(st.mid), Mi(st.top)].map((p) => proj(K, p)); if (!pb || !pm || !pt) continue;
          const d = `M${n(pb[0])},${n(pb[1])}Q${n(pm[0] + (pt[0] - pb[0]) * 0.1)},${n(pm[1])} ${n(pt[0])},${n(pt[1])}`;
          if (!o.mirror && dpt < 7) g += `<path d="${d}" fill="none" stroke="${darker(st.green ? cg : cd, 0.5)}" stroke-width="${n(wpx + 2.4)}" stroke-linecap="round"/>`;
          sg += `<path d="${d}" fill="none" stroke="${st.green ? cg : cd}" stroke-width="${n(wpx)}" stroke-linecap="round"/>`;
          if (!st.green) {   // last year's plume: a frayed feather 0.3 m long at the tip; one stem in 11 broken and hanging
            const dirv = [pt[0] - pm[0], pt[1] - pm[1]], dl = Math.hypot(...dirv) || 1, ux = dirv[0] / dl, uy = dirv[1] / dl, L = 0.3 * K.f3 / dpt, Wd = clamp(0.045 * K.f3 / dpt, 3, 22), bx0 = pt[0] - ux * L, by0 = pt[1] - uy * L;
            const pc = `M${n(bx0)},${n(by0)}Q${n(bx0 + ux * L * 0.5 - uy * Wd)},${n(by0 + uy * L * 0.5 + ux * Wd)} ${n(pt[0] + ux * L * 0.08)},${n(pt[1] + uy * L * 0.08)}Q${n(bx0 + ux * L * 0.5 + uy * Wd)},${n(by0 + uy * L * 0.5 - ux * Wd)} ${n(bx0)},${n(by0)}Z`;
            sg += `<path d="${pc}" fill="${mix(cd, "#ffffff", 0.18)}"${o.mirror ? "" : ` stroke="${darker(cd, 0.5)}" stroke-width="1.8" stroke-linejoin="round"`}/>`;
            if (!o.mirror && L > 14) for (let f = 0; f < 3; f++) { const fu = 0.25 + 0.25 * f, fx = bx0 + ux * L * fu, fy = by0 + uy * L * fu, sgn = f % 2 ? 1 : -1; sg += `<path d="M${n(fx)},${n(fy)}l${n(-uy * Wd * 1.1 * sgn + ux * 6)},${n(ux * Wd * 1.1 * sgn + uy * 6)}" stroke="${darker(cd, 0.35)}" stroke-width="1.4" stroke-linecap="round"/>`; }
          }
        }
        items.push([dpt, g + sg]);
      }
    }
    for (const [d, svg] of items) B.put(d, svg);
    // beyond 15 m (and as a filler behind the near clumps): ONE stepped band card with plume ticks
    const bz = (bed.z0 + bed.z1) / 2, bc = [(bed.x0 + bed.x1) / 2, 0, bz], dB = depth(K, bc);
    if (near >= 14 || items.length < 20) {
      const pts = [], N = Math.max(4, Math.round((bed.x1 - bed.x0) / 0.8));
      for (let i = 0; i <= N; i++) { const xx = bed.x0 + (bed.x1 - bed.x0) * i / N, hh = 1.3 + 0.7 * h2(i, bed.seed, 9); pts.push([xx, -0.25 + hh, bz], [xx + (bed.x1 - bed.x0) / N * 0.95, -0.25 + hh, bz]); }
      const poly = pts.concat([[bed.x1, -0.25, bz], [bed.x0, -0.25, bz]]).map(Mi), q = P3(K, poly);
      if (q && onScr(q, 60)) {
        const col = S.tone(Ls, S.hazeCol(name, dry, dB), bc, [0, 0, -1]); let tk = "";
        for (let i = 0; i < N * 3; i++) { const xx = bed.x0 + (bed.x1 - bed.x0) * h2(i, bed.seed, 21), p0 = proj(K, Mi([xx, -0.25 + 1.2 + 0.7 * h2(i, bed.seed, 22), bz])), p1 = proj(K, Mi([xx + 0.04, -0.25 + 1.6 + 0.8 * h2(i, bed.seed, 22), bz])); if (p0 && p1) tk += `M${n(p0[0])},${n(p0[1])}L${n(p1[0])},${n(p1[1])}`; }
        B.put(dB + (items.length ? 3 : 0), `<path d="${pth(q)}Z" fill="${col}"${o.mirror ? "" : ` stroke="${darker(col, 0.4)}" stroke-width="2" stroke-linejoin="round"`}/><path d="${tk}" stroke="${mix(col, "#ffffff", 0.22)}" stroke-width="2.4" stroke-linecap="round"/>`);
      }
    }
  }
  return out;
}
export function reedsInto(K, Ls, name, t, B, o = {}) { return reedBeds(K, Ls, name, t, B, o); }

// ================================================================ far shore: a solid ridge z 100..108, y 0..4, two rows of stepped crown cards (12 m wide)
export function farShoreSvg(K, Ls, name, t, o = {}) {
  const M = matOf(name), Mi = o.mirror ? mirrorY : ID3; let s = "";
  const ridgeCol = mix(M.pine.lit, M.pine.shade, 0.5), top = [];
  for (let x = -250; x <= 250.01; x += 4) top.push([x, 1.8 + 1.3 * (0.5 + 0.5 * sin(x * 0.07 + 1)) + 0.9 * h2(Math.round(x), 4, 6), 100]);
  const ridge = top.concat([[250, -0.25, 100], [-250, -0.25, 100]]).map(Mi), q = P3(K, ridge), cc = [0, 1, 100];
  const paint = (col) => S.tone(Ls, S.hazeCol(name, col, 100), cc, [0, 0, -1]);
  const row = (z, base, hMin, hMax, col, seed) => {
    let r = "";
    for (let k = -21; k < 21; k++) {   // 12 m cards
      const x0 = k * 12, rd = rng(seed + k * 7), pts = [[x0, base, z]];
      for (let p = 0; p < 3; p++) {
        const xp = x0 + 2 + 4 * p + (rd() - 0.5) * 1.2, wk = 1.35, h = lerp(hMin, hMax, rd()), st = [[-2, 0.3], [-1.55, 0.3], [-1.55, 0.58], [-0.95, 0.58], [-0.95, 0.84], [-0.4, 0.84], [0, 1], [0.4, 0.84], [0.95, 0.84], [0.95, 0.58], [1.55, 0.58], [1.55, 0.3], [2, 0.3]];
        for (const [dx, f] of st) pts.push([xp + dx * wk, base + h * f, z]);
      }
      pts.push([x0 + 12, base, z]);
      const qq = P3(K, pts.map(Mi)); if (qq && onScr(qq, 60)) r += `<path d="${pth(qq)}Z" fill="${col}" stroke="${col}" stroke-width="1.5" stroke-linejoin="round"/>`;
    }
    return r;
  };
  s += row(104, 3, 8, 14, paint(mix(M.pine.shade, M.pine.lit, 0.25)), 301) + (q ? `<path d="${pth(q)}Z" fill="${paint(ridgeCol)}"/>` : "") + row(100.6, 2.2, 5, 10, paint(M.pine.lit), 401);
  if (q && !o.mirror) { const e = top.map(Mi); s += S.ink3(K, e, { w: 2.2, seed: 5, col: darker(paint(ridgeCol), 0.4) }); }
  return o.farBlur ? S.farBlur(s) : s;
}

// the stepped haze over the water: concentric bands along the camera heading (12 / 30 / 70 m), clipped to the water
export function hazeWater(K, name) {
  const Hc = S.LIGHT[name].haze; if (!Hc) return "";
  const fx = K.f[0], fz = K.f[2], m = Math.hypot(fx, fz); if (m < 0.2) return "";
  const f = [fx / m, fz / m], r = [f[1], -f[0]], C = K.C, y = -0.25, wq = P3(K, [[-250, y, 4], [250, y, 4], [250, y, 100], [-250, y, 100]]); if (!wq) return "";
  const id = uid("hw"); let s = `<clipPath id="${id}"><path d="${pth(wq)}Z"/></clipPath><g clip-path="url(#${id})">`;
  for (const [a, b] of [[12, 30], [30, 70], [70, 400]]) { const q = P3(K, [[C[0] + f[0] * a - r[0] * 300, y, C[2] + f[1] * a - r[1] * 300], [C[0] + f[0] * a + r[0] * 300, y, C[2] + f[1] * a + r[1] * 300], [C[0] + f[0] * b + r[0] * 300, y, C[2] + f[1] * b + r[1] * 300], [C[0] + f[0] * b - r[0] * 300, y, C[2] + f[1] * b - r[1] * 300]]); if (q) s += `<path d="${pth(q)}Z" fill="${Hc}" opacity="0.15"/>`; }
  return s + "</g>";
}

// ================================================================ the shore
function lightsFor(name, o) { return o.Ls || S.lights(name, { lamp: o.lamp ?? 0 }); }
export function shoreInto(K, t, o = {}, B) {
  ID = 0; const name = o.light || "DAWN", Ls = lightsFor(name, o), M = matOf(name), L = S.LIGHT[name];
  const wantTrees = o.trees !== false, wantReeds = o.reeds !== false;
  // trees -> bin; the shadows are collected for ONE flat opacity group on the ground
  let shd = "";
  const skipB = new Set(o.skipBirch || []), skipP = new Set(o.skipPine || []), cl = [...(o.clear || []), [K.C[0], K.C[2], 1.1]];
  if (wantTrees) {
    BIRCHES.forEach(([x, z], i) => { if (skipB.has(i)) return; const b = [x, G(x, z), z]; if (!treeVisible(K, b, 14, 2.2)) return; const r = birchSvg(K, Ls, name, t, x, z, 5 + i); B.add(b, r.svg, 0); shd += r.shadows.join(""); });
    const all = [];
    PINES_NAMED.forEach(([x, z], i) => { if (!skipP.has(i)) all.push([x, z, 900 + i, 0, true]); });
    const rz = rng(11); let z = -6, row = 0;
    while (z > -41) {
      const rx = rng(100 + row); for (let x = -46 + 2.5 * rx(); x < 46; x += 2.5 + 1.5 * rx()) {
        const px = x + 0.6 * (rx() - 0.5), pz = z + 0.8 * (rx() - 0.5), sd = row * 100 + Math.round(x * 3);
        if (PINES_NAMED.some(([a, b]) => Math.hypot(a - px, b - pz) < 1.6) || cl.some(([a, b, r]) => Math.hypot(a - px, b - pz) < r)) continue;
        all.push([px, pz, sd, row + 1, false]);
      }
      z -= 2.5 + 1.5 * rz(); row++;
    }
    for (const [x, z2, sd, row2, named] of all) {
      const b = [x, G(x, z2), z2], d = depth(K, b); if (d < 0.3 && !named) { if (d < -2) continue; } if (!treeVisible(K, b, 19, 3)) continue;
      const full = d < 30 && (named || row2 <= 2), r = pineSvg(K, Ls, name, t, x, z2, sd, { full, dark: !named && row2 > 2, shadow: row2 <= 4 });
      B.add(b, r.svg, 0); shd += r.shadows.join("");
    }
  }
  if (wantReeds) reedBeds(K, Ls, name, t, B);
  if (o.mist !== false) S.mist(K, name, t, MIST_PLANES, B);
  // under layer
  let s = S.sky(K, name, t), mirror = "";
  const far = o.farShore !== false;
  if (far) { s += farShoreSvg(K, Ls, name, t, { farBlur: o.farBlur }); mirror += farShoreSvg(K, Ls, name, t, { mirror: true, farBlur: o.farBlur }); }
  if (wantReeds) { const Bm = S.bin(K); reedBeds(K, Ls, name, t, Bm, { mirror: true }); mirror += Bm.out(); }
  s += S.water(K, name, t, { x0: -250, x1: 250, z0: 4, z1: 100, mirror }) + hazeWater(K, name);
  const sh = L.shadow, shd2 = shd && sh ? `<g fill="${sh.col}" opacity="${sh.op}"><path d="${shd}"/></g>` : "";
  s += groundSvg(K, Ls, name, t, { shadows: shd2 });
  return s;
}
function treeVisible(K, b, h, rad) {
  let front = false, behind = false;
  for (const p of [b, [b[0], b[1] + h * 0.5, b[2]], [b[0], b[1] + h, b[2]]]) { const q = toCam(K, p); if (q[2] < 0.3) { behind = true; continue; } front = true; const sx = 540 + K.f3 * q[0] / q[2], m = rad * K.f3 / q[2] + 80; if (sx > -m && sx < 1080 + m) return true; }
  return behind && front;
}
export function shoreGrade(K, o = {}) {
  const name = o.light || "DAWN", holes = [...(o.holes || [])];
  if (name === "DAWN") { const sp = S.sunPoint(K, name); if (sp && sp[0] > -300 && sp[0] < 1380 && sp[1] > -300 && sp[1] < 2200) holes.push({ x: sp[0], y: sp[1], r: 480, k: 0.7 }); }
  return o.grade === false ? "" : S.grade(K, name, { Ls: lightsFor(name, o), holes });
}
export function shore(K, t, o = {}) {
  const B = S.bin(K), under = shoreInto(K, t, o, B);
  return under + B.out() + shoreGrade(K, o);
}
void PAL; void n;
