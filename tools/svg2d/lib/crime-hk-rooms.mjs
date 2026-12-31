// Hinterkaifeck draft 2: the solid, lit 3D interiors (Opus set design, 29 Nov 2026). Shot list:
// storyboards/series/crime/hinterkaifeck/SHOTS-v2.md. Kit: ./oldcel3d.mjs (pinhole camera, cards) + ./crime-hk.mjs (palette,
// cast, props, farm). World in metres: x right, y up, z forward (away from the usual camera side). Every set is
// setX(K, t, o) -> SVG for camera K: floor, walls and ceiling first (the camera is always inside), then every object
// (boxes with real thickness, meshes, flat cards for people and small props) depth-sorted back to front. Light: each set
// has its own point lights (candle, oil lamp, window, door); a face is cel-toned in 5 flat bands by its distance and
// angle to them, and big walls get hard-edged light pools (rings) instead of one flat tone. The set adds its own night
// grade (o.grade = false to leave it off, o.night = grade strength). Deterministic: everything from seeds and t.
import { PAL, n, lerp, clamp, mix, shade, rng, pp, ell, g, ink, fine, shape, poly, tube, ticks, dots, dashRow, crack, grain, glint, eye, setInk } from "./oldcel.mjs";
import { mkCam, toCam, proj, P3, onScr, pth, fillP, h2, cen, vsub, vdot, vnorm, vadd, vcross, face3, line3, card } from "./oldcel3d.mjs";
import * as HKD from "./crime-hk.mjs";
import { HK, nightGrade, lantern, crucifixCorner, andreasHead, wifeHead, keyNail, brokenLock, cow, hayPile, bundle, setFarm, FARM, FL, neighbourHead, policeHead, newMaidHead, viktoriaHead, inBed, quiltGrip, sleeperHead } from "./crime-hk.mjs";
export { mkCam };
const PI = Math.PI;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };

// ================================================================ light + tone
// A light: world point, reach R (metres at which a face turned to it reads at the base colour), strength k, the warm
// colour its hottest band mixes toward, and the dark it falls off into (a warm plum, never the violet of shade()).
export const ROOMD = "#3b2a24";
export const light = (pos, o = {}) => ({ pos, R: 2.2, k: 1, amb: 0.04, hot: "#ffcf7a", dark: ROOMD, ...o });
export function lum(Ls, p, nr) {
  let e = 0;
  for (const L of Ls) { const d = vsub(L.pos, p), dist = Math.hypot(d[0], d[1], d[2]) || 1e-3, lam = nr ? vdot(nr, d) / dist : 0.75; e += L.k * (0.22 + 0.78 * Math.max(0, lam)) / (1 + (dist / L.R) ** 2); }
  return e + (Ls[0] ? Ls[0].amb : 0);
}
export const TH = [0.14, 0.27, 0.47, 0.8];
export function band(c, e, Ls) { const L = Ls[0]; return e > TH[3] ? mix(c, L.hot, 0.38) : e > TH[2] ? mix(c, L.hot, 0.1) : e > TH[1] ? mix(c, L.dark, 0.3) : e > TH[0] ? mix(c, L.dark, 0.5) : mix(c, L.dark, 0.66); }
export const tone = (Ls, c, P, nr) => band(c, lum(Ls, Array.isArray(P[0]) ? cen(P) : P, nr), Ls);
// screen lights for nightGrade from world lights (r = pool radius in px at 1 m, clamped)
export function gradeLights(K, Ls) { const out = []; for (const L of Ls) { if (L.glow === 0) continue; const q = toCam(K, L.pos); if (q[2] < 0.3) continue; const p = proj(K, L.pos); out.push({ x: p[0], y: p[1], r: clamp((L.gr || 520) * 1.6 / Math.max(0.6, q[2]), 260, 1100), k: L.glow ?? clamp(L.k, 0.2, 1) }); } return out; }

// ================================================================ drawing kit
let CID = 0;   // clip ids, unique within a frame (reset by each set)
const uid = (p) => `${p}${CID++}`;
// a depth-sorted bin: add(point, svg, bias) -> drawn far to near
function bin(K) {
  const it = [];
  return {
    add(p, svg, bias = 0) { if (svg) it.push([toCam(K, p)[2] + bias, svg]); },
    card(c, bias = 0) { if (c) it.push([c.z + bias, c.svg]); },
    put(key, svg) { if (svg) it.push([key, svg]); },
    out() { return it.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join(""); },
  };
}
// inked 3D polyline (split where it passes behind the camera)
export function ink3(K, pts, o = {}) {
  let s = "", run = [];
  const flush = () => { if (run.length > 1) s += ink(run, { w: 3, taper: 0.08, ...o }); run = []; };
  for (const p of pts) { const q = toCam(K, p); if (q[2] < 0.26) flush(); else run.push(proj(K, p)); }
  flush(); return s;
}
// flat face, cel-toned by the lights
export const faceL = (K, Ls, P, nr, col, seed, o = {}) => face3(K, P, o.flat ? col : tone(Ls, col, P, nr), { seed, nr, w: o.w ?? 3, line: o.line ?? true });
// axis-aligned box with visible thickness. o.cols = { top, front, ... } per-face colours, o.skip = [face names]
const BOXF = (a, b) => { const [x0, y0, z0] = a, [x1, y1, z1] = b; return { back: [[[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], [0, 0, 1]], front: [[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1]], left: [[[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], [-1, 0, 0]], right: [[[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0]], bottom: [[[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], [0, -1, 0]], top: [[[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0]] }; };
export function boxL(K, Ls, a, b, col, seed, o = {}) {
  const F = BOXF(a, b); let s = "", i = 0;
  for (const [k, [P, nr]] of Object.entries(F)) { i++; if (o.skip && o.skip.includes(k)) continue; s += faceL(K, Ls, P, nr, (o.cols && o.cols[k]) || col, seed + i, { w: o.w ?? 3 }); if (o.grain && (k === o.grain || (o.grain === true && k !== "bottom"))) s += grain3(K, P, nr, seed + i * 7, o.grainAx); }
  return s;
}
// wood grain on a face: short dark-red strokes along the face's long axis
function grain3(K, P, nr, seed, ax) {
  if (vdot(nr, vsub(K.C, cen(P))) <= 0) return "";
  const U = vsub(P[1], P[0]), V = vsub(P[3], P[0]), lu = Math.hypot(...U), lv = Math.hypot(...V), along = ax === "v" || (!ax && lv > lu) ? 1 : 0;
  let s = ""; const N = Math.min(14, Math.round(lu * lv * 30) + 2);
  for (let i = 0; i < N; i++) { const a = 0.1 + 0.8 * h2(seed, i), b = 0.1 + 0.8 * h2(seed, i, 3), A = vadd(vadd(P[0], U, a), V, b), L = 0.08 + 0.18 * h2(seed, i, 5), B = along ? vadd(A, vnorm(V), L) : vadd(A, vnorm(U), L); s += ink3(K, [A, B], { w: 2.1, col: PAL.red, op: 0.6, taper: 0.4 }); }
  return s;
}
// a big plane (wall, flat ceiling) cel-lit with hard-edged light pools: base band + rings where the lights reach the
// next band, clipped to the face, inked edges.
export function litPlane(K, Ls, P, nr, col, seed, o = {}) {
  if (vdot(nr, vsub(K.C, cen(P))) <= 0) return "";
  const q = P3(K, P); if (!q || !onScr(q, 300)) return "";
  let eMin = 1e9; for (const p of P.concat([cen(P)])) eMin = Math.min(eMin, lum(Ls, p, nr));
  let s = `<path d="${pth(q)}Z" fill="${band(col, eMin, Ls)}"/>`;
  const U = vnorm(vsub(P[1], P[0])), V = vnorm(vcross(nr, U)), rings = [];
  for (const L of Ls) {
    const hg = vdot(vsub(L.pos, P[0]), nr); if (hg <= 0.01) continue;
    const F = vadd(L.pos, nr, -hg);
    for (const th of TH) {
      if (th <= eMin) continue;
      const e = (r) => lum(Ls, vadd(F, U, r), nr); if (e(0) <= th) continue;
      let lo = 0, hi = 14; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (e(m) > th) lo = m; else hi = m; }
      const pts = []; for (let k = 0; k < 28; k++) { const a = k / 28 * 2 * PI, rr = lo * (1 + 0.05 * (h2(seed, k, th * 10) - 0.5)); pts.push(vadd(vadd(F, U, Math.cos(a) * rr), V, Math.sin(a) * rr * (o.squash || 1))); }
      const pq = P3(K, pts); if (pq) rings.push([th, `<path d="${pth(pq)}Z" fill="${band(col, th + 0.001, Ls)}"/>`]);
    }
  }
  if (rings.length) { const id = uid("lp"); s += `<clipPath id="${id}"><path d="${pth(q)}Z"/></clipPath><g clip-path="url(#${id})">${rings.sort((a, b) => a[0] - b[0]).map((r) => r[1]).join("")}</g>`; }
  if (o.line !== false) s += poly(q, "none", { seed, w: o.w ?? 3.4, over: 2 });
  return s;
}
// plaster life on a wall: specks, hairline cracks, damp stains. O = a corner, U along the wall, V up (unit vectors)
export function plaster3(K, O, U, V, w, h, seed, o = {}) {
  const { cracks = 2, stains = 2, specks = 60, col = HK.plaster } = o, r = rng(seed); let s = "", d = "";
  const at = (u, v) => vadd(vadd(O, U, u), V, v);
  for (let i = 0; i < specks; i++) { const p = at(r() * w, r() * h), c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p), rr = clamp(0.006 * K.f3 / c[2], 0.8, 4) * (0.6 + 0.8 * r()); if (q[0] > -20 && q[0] < 1100 && q[1] > -20 && q[1] < 1940) d += `M${n(q[0] - rr)},${n(q[1])}a${n(rr)},${n(rr)} 0 1,0 ${n(2 * rr)},0a${n(rr)},${n(rr)} 0 1,0 ${n(-2 * rr)},0Z`; }
  if (d) s += `<path d="${d}" fill="${PAL.red}" opacity="0.45"/>`;
  for (let i = 0; i < stains; i++) { const cu = w * (0.1 + 0.8 * r()), cv = h * (0.15 + 0.75 * r()), ru = 0.15 + 0.35 * r(), rv = ru * (0.6 + 0.8 * r()), pts = []; for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI, j = 0.75 + 0.5 * h2(seed, i, k); pts.push(at(cu + Math.cos(a) * ru * j, cv + Math.sin(a) * rv * j)); } const q = P3(K, pts); if (q) s += shape(q, mix(col, "#8a6a4a", 0.5), { line: false }).replace("/>", ' opacity="0.28"/>') + shape(q, "none", { seed: seed + i, w: 1.8, col: PAL.red, op: 0.35 }).replace(/<path d="[^"]*" fill="none"\/>/, ""); }
  for (let i = 0; i < cracks; i++) {
    let u = w * (0.1 + 0.8 * r()), v = h * (0.55 + 0.45 * r()), a = -PI / 2 + (r() - 0.5) * 1.4; const pts = [at(u, v)], L = 0.4 + 0.6 * r();
    for (let k = 0; k < 9; k++) { a += (r() - 0.5) * 0.9; u += Math.cos(a) * L / 9; v += Math.sin(a) * L / 9; pts.push(at(clamp(u, 0, w), clamp(v, 0, h))); if (k === 4 && r() < 0.7) { const b = a + (r() < 0.5 ? 0.9 : -0.9); s += ink3(K, [at(u, v), at(u + Math.cos(b) * L * 0.25, v + Math.sin(b) * L * 0.25), at(u + Math.cos(b + 0.3) * L * 0.4, v + Math.sin(b + 0.3) * L * 0.4)], { w: 1.8, col: PAL.red, op: 0.8, taper: 0.4 }); } }
    s += ink3(K, pts, { w: 2.4, col: PAL.red, op: 0.85, taper: 0.35 });
  }
  return s;
}
// a 2D design drawing (design px, +y down) laid on a world plane: O = design (0,0), U = world direction of design +x,
// V = world direction of design +y, mpp = metres per design px. Affine (fine for things up to ~1 m). Ink stays constant.
export function decal(K, O, U, V, mpp, build, o = {}) {
  const c = toCam(K, O); if (c[2] < (o.minZ ?? 0.3)) return null;
  if (o.nr && vdot(o.nr, vsub(K.C, O)) <= 0) return null;
  const s0 = proj(K, O), sx = proj(K, vadd(O, U, mpp * 100)), sy = proj(K, vadd(O, V, mpp * 100)); if (!sx || !sy) return null;
  const A = (sx[0] - s0[0]) / 100, B = (sx[1] - s0[1]) / 100, C = (sy[0] - s0[0]) / 100, D = (sy[1] - s0[1]) / 100, det = Math.abs(A * D - B * C);
  if (det < 1e-5 || Math.abs(s0[0] - 540) > 4000 || Math.abs(s0[1] - 960) > 5000) return null;
  setInk(clamp(1 / Math.sqrt(det), 0.25, 6)); const inner = build(); setInk(1);
  return { z: c[2], svg: `<g transform="matrix(${n(A * 1000) / 1000} ${n(B * 1000) / 1000} ${n(C * 1000) / 1000} ${n(D * 1000) / 1000} ${n(s0[0])} ${n(s0[1])})"${o.op != null ? ` opacity="${o.op}"` : ""}>${inner}</g>` };
}
// a person card SITTING: the hip (design y = -hip) sits on seat height at pos; everything below the seat is clipped off
export function seated(K, pos, mpp, build, hip, o = {}) {
  const c = card(K, pos, mpp, build, { ay: -hip, ...o }); if (!c) return null;
  const sy = proj(K, pos); if (!sy) return c; const id = uid("st");
  return { z: c.z, svg: `<clipPath id="${id}"><rect x="-3000" y="-6000" width="7080" height="${n(6000 + sy[1] + (o.below || 0))}"/></clipPath><g clip-path="url(#${id})">${c.svg}</g>` };
}
// boards on a plane y = Y: ax = "z" (boards run along z, side by side in x) or "x". bend(x, z) -> metres of sag (ceiling
// boards sag DOWN). Each board is cut in short segments, toned one by one (so light falls off in steps), long edges inked.
export function boards3(K, Ls, o) {
  const { x0, x1, z0, z1, y, w = 0.16, ax = "z", col = HK.plank, colD = HK.plankD, seed = 9000, up = false, gapFill = true, seg = 0.3, bend = null, gap = 0.007, gapCol = "#1c1520", skip = null, knots = true, edge = 2.2, grainN = 1 } = o;
  const sg = up ? 1 : -1, nr0 = [0, sg, 0], [a0, a1, l0, l1] = ax === "z" ? [x0, x1, z0, z1] : [z0, z1, x0, x1];
  const M = (a, l) => { const x = ax === "z" ? a : l, z = ax === "z" ? l : a, dy = bend ? bend(x, z) : 0; return [x, y + sg * dy, z]; };
  let s = gapFill ? fillP(P3(K, [[x0, y - sg * 0.02, z0], [x1, y - sg * 0.02, z0], [x1, y - sg * 0.02, z1], [x0, y - sg * 0.02, z1]]), gapCol) : "";
  const nb = Math.ceil((a1 - a0) / w - 0.01), ns = Math.max(1, Math.round((l1 - l0) / seg));
  for (let i = 0; i < nb; i++) {
    const A = a0 + i * w, B = Math.min(a1, A + w); if (skip && skip(A, B)) continue;
    const bc = h2(i, 3, seed) < 0.3 ? colD : mix(col, colD, h2(i, 5, seed) * 0.45), bg = (l) => (bend ? bend(ax === "z" ? (A + B) / 2 : l, ax === "z" ? l : (A + B) / 2) * 0.4 : 0);
    const eA = [], eB = [];
    for (let j = 0; j <= ns; j++) { const l = lerp(l0, l1, j / ns), gg = gap + bg(l); eA.push(M(A + gg, l)); eB.push(M(B - gg, l)); }
    for (let j = 0; j < ns; j++) {
      const P = [eA[j], eB[j], eB[j + 1], eA[j + 1]]; let nr = vnorm(vcross(vsub(P[2], P[0]), vsub(P[3], P[1]))); if (vdot(nr, nr0) < 0) nr = [-nr[0], -nr[1], -nr[2]];
      if (vdot(nr, vsub(K.C, cen(P))) <= 0) continue;
      const q = P3(K, P); if (!q) continue; const c = tone(Ls, bc, P, nr);
      s += `<path d="${pth(q)}Z" fill="${c}" stroke="${c}" stroke-width="1.1"/>`;
      for (let k = 0; k < grainN; k++) if (h2(i, j, seed + k) < 0.55) { const u = 0.2 + 0.6 * h2(i, j, seed + 7 + k), v = h2(i, j, seed + 9 + k); const p0 = vadd(vadd(P[0], vsub(P[1], P[0]), u), vsub(P[3], P[0]), v * 0.5); s += ink3(K, [p0, vadd(p0, vnorm(vsub(P[3], P[0])), 0.12 + 0.12 * h2(i, j, 4))], { w: 2, col: PAL.red, op: 0.6, taper: 0.4 }); }
      if (knots && h2(i, j, seed + 11) < 0.04) { const p0 = cen(P), cc = toCam(K, p0); if (cc[2] > 0.3) { const pq = proj(K, p0), rr = 0.018 * K.f3 / cc[2]; s += shape(ell(pq[0], pq[1], rr * 1.6, rr, 9), shade(c, 0.25), { seed: seed + i * 31 + j, w: 2 }); } }
    }
    s += ink3(K, eA, { w: edge, seed: seed + i * 2 }) + ink3(K, eB, { w: edge, seed: seed + i * 2 + 1 });
  }
  return s;
}
// a smooth grid surface (featherbed, pillow, straw): F(i, j) -> world vertex; colAt(i, j) -> quad fill; inside = a point
// under the surface (normals point away from it). Quads depth-sorted inside, back faces culled, outline inked.
export function mesh3(K, Ls, nu, nv, F, colAt, o = {}) {
  const { inside = null, outline = true, edgeW = 3.2, flat = false } = o, V = [];
  for (let j = 0; j <= nv; j++) { V[j] = []; for (let i = 0; i <= nu; i++) V[j][i] = F(i, j); }
  const qs = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const P = [V[j][i], V[j][i + 1], V[j + 1][i + 1], V[j + 1][i]], c = cen(P); let nr = vnorm(vcross(vsub(P[2], P[0]), vsub(P[3], P[1])));
    if (inside ? vdot(nr, vsub(c, inside)) < 0 : nr[1] < 0) nr = [-nr[0], -nr[1], -nr[2]];
    if (vdot(nr, vsub(K.C, c)) <= 0 && !o.noCull) continue;
    const q = P3(K, P); if (!q) continue; const base = colAt(i, j); if (!base) continue; const col = flat ? base : tone(Ls, base, P, nr);
    qs.push([toCam(K, c)[2], `<path d="${pth(q)}Z" fill="${col}" stroke="${col}" stroke-width="1.2" stroke-linejoin="round"/>` + (o.quadExtra ? o.quadExtra(i, j, P, nr, col) : "")]);
  }
  let s = qs.sort((a, b) => b[0] - a[0]).map((x) => x[1]).join("");
  if (outline) { const row = (j) => V[j], colm = (i) => V.map((r) => r[i]); for (const e of (o.edges || ["j0", "jn", "i0", "in"])) s += ink3(K, e === "j0" ? row(0) : e === "jn" ? row(nv) : e === "i0" ? colm(0) : colm(nu), { w: edgeW, seed: 9500 + e.length }); }
  return { svg: s, V };
}
// plaster dust falling from a gap at src (deterministic particles from t). amt 0..1
export function dustFall(K, t, src, o = {}) {
  const { amt = 1, len = 1.5, N = 18, seed = 1, rate = 0.55, spread = 0.05, col = "#f6ebd2", thick = 1, reach = 0.45 } = o; if (amt <= 0.01) return "";
  let s = ""; const a = proj(K, src), bEnd = vadd(src, [0.01, -len * reach, 0]), b = proj(K, bEnd);
  if (a && b && toCam(K, src)[2] > 0.3) s += ink([a, [(a[0] + b[0]) / 2 + 1.5, (a[1] + b[1]) / 2], b], { w: clamp(0.016 * thick * K.f3 / toCam(K, src)[2], 2.5, 12 * thick), col, op: n(Math.min(1, (0.5 + 0.3 * (thick - 1)) * amt)), taper: 0.45, wob: 1.2 });
  let d = "";
  for (let j = 0; j < N; j++) {
    const ph = (t * rate + j / N + 0.11 * h2(seed, j)) % 1, p = [src[0] + spread * Math.sin(j * 2.3 + t * 1.7) * ph + 0.02 * (h2(seed, j, 2) - 0.5), src[1] - len * ph, src[2] + spread * Math.cos(j * 1.7) * ph * 0.6];
    const c = toCam(K, p); if (c[2] < 0.3) continue; const q = proj(K, p), r = clamp((0.005 + 0.006 * h2(seed, j, 3)) * Math.sqrt(thick) * K.f3 / c[2], 1.2, 9 * thick) * (1 + ph * 0.6);
    d += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(r)}" fill="${col}" opacity="${n(amt * (0.95 - 0.7 * ph))}"/>`;
  }
  for (let j = 0; j < 5; j++) { const p = vadd(src, [0.03 * (h2(seed, j, 7) - 0.5), -0.015 * h2(seed, j, 8), 0.03 * (h2(seed, j, 9) - 0.5)]), c = toCam(K, p); if (c[2] > 0.3) { const q = proj(K, p); d += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(clamp(0.009 * K.f3 / c[2], 1.5, 10))}" fill="${col}" opacity="${n(0.8 * amt)}"/>`; } }
  return s + d;
}
// shared room shell: floor (boards or flags), 4 walls (plaster with pools), the ceiling is drawn by each set.
function walls(K, Ls, R, o = {}) {
  const { x0, x1, z0, z1, Y } = R, col = o.wall || HK.plaster; let s = "";
  const W = [[[[x0, 0, z1], [x1, 0, z1], [x1, Y, z1], [x0, Y, z1]], [0, 0, -1], [x0, 0, z1], [1, 0, 0], x1 - x0], [[[x1, 0, z0], [x0, 0, z0], [x0, Y, z0], [x1, Y, z0]], [0, 0, 1], [x1, 0, z0], [-1, 0, 0], x1 - x0],
    [[[x0, 0, z0], [x0, 0, z1], [x0, Y, z1], [x0, Y, z0]], [1, 0, 0], [x0, 0, z0], [0, 0, 1], z1 - z0], [[[x1, 0, z1], [x1, 0, z0], [x1, Y, z0], [x1, Y, z1]], [-1, 0, 0], [x1, 0, z1], [0, 0, -1], z1 - z0]];
  W.forEach(([P, nr, O, U, w], i) => {
    if (o.skip && o.skip.includes(i)) return; const wc = (o.wallCols && o.wallCols[i]) || col;
    s += litPlane(K, Ls, P, nr, wc, (o.seed || 9100) + i * 7);
    if (vdot(nr, vsub(K.C, cen(P))) > 0 && o.plaster !== false) s += plaster3(K, vadd(O, nr, 0.003), U, [0, 1, 0], w, Y, (o.seed || 9100) + i * 13, { col: wc, ...(o.plasterO || {}) });
    if (o.dado && vdot(nr, vsub(K.C, cen(P))) > 0) { const y = o.dado; s += ink3(K, [vadd(vadd(O, nr, 0.004), [0, y, 0]), vadd(vadd(vadd(O, U, w), nr, 0.004), [0, y, 0])], { w: 3, col: o.dadoCol || PAL.rust, op: 0.8 }); s += ink3(K, [vadd(vadd(O, nr, 0.004), [0, y - 0.05, 0]), vadd(vadd(vadd(O, U, w), nr, 0.004), [0, y - 0.05, 0])], { w: 2, col: o.dadoCol || PAL.rust, op: 0.6 }); }
  });
  return s;
}
// recessed window in a wall: wall plane x = wx (side walls, nr = +-x) or z = wz (front/back walls). Reveals, sill,
// glass (the cold light), cross frame, snow on the outside sill, frost in the corners, optional half curtain.
function windowIn(K, Ls, o) {
  const { axis = "x", at, nrS = 1, a0, a1, y0, y1, depth = 0.3, glass = "#7d88cc", seed = 9300, curtain = true, snowFall = 0, t = 0, frame = PAL.cream } = o;
  // local mapping: along a (z for side walls, x for back walls), depth d into the wall (away from the room)
  const M = (a, y, d) => (axis === "x" ? [at - nrS * d, y, a] : [a, y, at - nrS * d]), nrIn = axis === "x" ? [nrS, 0, 0] : [0, 0, nrS];
  const aDir = axis === "x" ? [0, 0, 1] : [1, 0, 0]; let s = "";
  s += face3(K, [M(a0, y0, depth), M(a1, y0, depth), M(a1, y1, depth), M(a0, y1, depth)], glass, { seed, w: 3.4 });
  for (let i = 0; i < 26; i++) { const p = M(lerp(a0, a1, h2(seed, i)), lerp(y0, y1, h2(seed, i, 2)) - (t * 0.25 * (0.5 + h2(seed, i, 4))) % (y1 - y0), depth + 0.4); const p2 = [p[0], y0 + ((p[1] - y0) % (y1 - y0) + (y1 - y0)) % (y1 - y0), p[2]], q = proj(K, p2); if (q && snowFall) s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(2 + 2 * h2(seed, i, 3))}" fill="#ffffff" opacity="0.8"/>`; }
  const sn = P3(K, [M(a0, y0, depth - 0.001), M(a1, y0, depth - 0.001), M(a1, y0 + 0.07, depth - 0.001), M((a0 + a1) / 2, y0 + 0.1, depth - 0.001), M(a0, y0 + 0.06, depth - 0.001)]); if (sn) s += shape(sn, "#f4f4fb", { seed: seed + 1, w: 2.4 });
  for (const [ca, cy] of [[a0, y1], [a1, y1], [a0, y0 + 0.1], [a1, y0 + 0.1]]) { const q = proj(K, M(ca, cy, depth - 0.002)); if (q) s += dots(q[0] - 40, q[1] - 40, 80, 80, 14, { seed: seed + ca * 9 + cy, col: "#ffffff", op: 0.6, r0: 2.4 }); }
  // reveals
  s += faceL(K, Ls, [M(a0, y0, 0), M(a1, y0, 0), M(a1, y0, depth), M(a0, y0, depth)], [0, 1, 0], HK.plaster, seed + 2);
  s += faceL(K, Ls, [M(a0, y1, 0), M(a1, y1, 0), M(a1, y1, depth), M(a0, y1, depth)], [0, -1, 0], HK.plaster, seed + 3);
  s += faceL(K, Ls, [M(a0, y0, 0), M(a0, y1, 0), M(a0, y1, depth), M(a0, y0, depth)], aDir, HK.plaster, seed + 4);
  s += faceL(K, Ls, [M(a1, y0, 0), M(a1, y1, 0), M(a1, y1, depth), M(a1, y0, depth)], aDir.map((v) => -v), HK.plaster, seed + 5);
  // frame + cross bars (little boxes)
  const fb = (A, B, sd) => { const P = [M(A[0], A[1], depth - 0.02), M(B[0], A[1], depth - 0.02), M(B[0], B[1], depth - 0.02), M(A[0], B[1], depth - 0.02)]; return face3(K, P, tone(Ls, frame, P, nrIn), { seed: sd, w: 2.6 }); };
  const fw = 0.035, am = (a0 + a1) / 2, ym = lerp(y0, y1, 0.6);
  s += fb([a0, y0], [a0 + fw, y1], seed + 6) + fb([a1 - fw, y0], [a1, y1], seed + 7) + fb([a0, y1 - fw], [a1, y1], seed + 8) + fb([a0, y0], [a1, y0 + fw], seed + 9) + fb([am - fw / 2, y0], [am + fw / 2, y1], seed + 10) + fb([a0, ym - fw / 2], [a1, ym + fw / 2], seed + 11);
  s += faceL(K, Ls, [M(a0 - 0.04, y0 - 0.05, -0.04), M(a1 + 0.04, y0 - 0.05, -0.04), M(a1 + 0.04, y0, -0.04), M(a0 - 0.04, y0, -0.04)], nrIn, HK.timber, seed + 12) + faceL(K, Ls, [M(a0 - 0.04, y0, -0.04), M(a1 + 0.04, y0, -0.04), M(a1 + 0.04, y0, 0.0), M(a0 - 0.04, y0, 0.0)], [0, 1, 0], HK.timber, seed + 13);   // inner sill board
  if (curtain) { const cy0 = y0 + 0.02, cy1 = lerp(y0, y1, 0.5), P = [M(a0 + 0.02, cy1, depth * 0.15), M(a1 - 0.02, cy1, depth * 0.15), M(a1 - 0.02, cy0, depth * 0.15), M(a0 + 0.02, cy0, depth * 0.15)], q = P3(K, P); if (q) { const id = uid("ct"); s += shape(q, tone(Ls, "#efe6d2", P, nrIn), { seed: seed + 14, w: 2.6 }); const r = proj(K, M(a0 + 0.02, cy1 - 0.02, depth * 0.15)), r2 = proj(K, M(a1 - 0.02, cy1 - 0.02, depth * 0.15)); if (r && r2) s += dashRow([r, r2], { seed: seed + 15, gap: 10, len: 8, col: PAL.rust, op: 0.8 }); for (let k = 1; k < 6; k++) s += ink3(K, [M(lerp(a0, a1, k / 6), cy1, depth * 0.15), M(lerp(a0, a1, k / 6) + 0.01, cy0, depth * 0.15)], { w: 1.8, col: PAL.red, op: 0.5 }); void id; } }
  return s;
}
// the outside face of a wall with a window hole, drawn OVER the room when the camera is still outside (looking in
// through the window). O = bottom corner, U along the wall, w x h, nr = outward, hole = [a0, y0, a1, y1] along U / up.
function outsideWall(K, O, U, w, h, nr, hole, seed) {
  const at = (a, y) => vadd(vadd(O, U, a), [0, y, 0]), a0 = vdot(vsub(at(0, 0), O), U);
  const outer = P3(K, [at(0, 0), at(w, 0), at(w, h), at(0, h)]), hl = [at(hole[0] - vdot(O, U) + a0, hole[1]), at(hole[2] - vdot(O, U), hole[1]), at(hole[2] - vdot(O, U), hole[3]), at(hole[0] - vdot(O, U), hole[3])], inner = P3(K, hl);
  if (!outer || !inner) return "";
  let s = `<path d="${pth(outer)}Z${pth(inner)}Z" fill="${HK.plaster}" fill-rule="evenodd"/>` + poly(inner, "none", { seed, w: 4.2 });
  for (const [a, b] of [[0, 1], [3, 2]]) { const p = P3(K, [hl[a], vadd(hl[a], nr, 0.06), vadd(hl[b], nr, 0.06), hl[b]]); if (p) s += poly(p, PAL.cream, { seed: seed + a, w: 2.6 }); }
  const sh = (sd) => { const e = hl[sd < 0 ? 0 : 1], top = hl[sd < 0 ? 3 : 2], wv = vnorm(vsub(hl[1], hl[0])), P = P3(K, [e, vadd(e, wv, sd * 0.38), vadd(top, wv, sd * 0.38), top]); return P ? poly(P, HK.loden, { seed: seed + 5 + sd, w: 3 }) + dashRow([P[0], P[1]].map((q, i) => q), { seed: seed + 7, gap: 14, len: 8 }) : ""; };
  s += sh(-1) + sh(1);
  const sn = P3(K, [hl[0], hl[1], vadd(vadd(hl[1], nr, 0.12), [0, 0.06, 0]), vadd(vadd(hl[0], nr, 0.12), [0, 0.06, 0])]); if (sn) s += shape(sn, "#f6f6fc", { seed: seed + 9, w: 2.6 });
  return s;
}

// ================================================================ small props (design px, drawn as cards / decals)
export function candle(o = {}) {   // enamel chamberstick, base centre at (0,0), ~300 px tall; flick = flame phase
  const { flick = 0, lit = 1, seed = 8100 } = o; let s = "";
  s += shape(ell(0, -6, 110, 26, 16), "#e9eef8", { seed, w: 3.4 }) + shape(ell(0, -14, 84, 16, 14), "#d6deef", { line: false }) + ink(pp(-104, -8, 0, 14, 104, -8), { seed: seed + 1, w: 5, col: HK.bedA });
  s += tube(pp(104, -16, 150, -30, 156, -58, 128, -64), [18, 16, 14, 12], "#e9eef8", { seed: seed + 2, w: 3 });
  s += shape(pp(-22, -14, -20, -170, 20, -172, 22, -14), "#f4ead0", { seed: seed + 3, w: 3.2 }) + shape(pp(8, -170, 20, -172, 22, -14, 10, -14), "#d9c9a2", { line: false });
  s += shape(pp(-20, -168, -26, -140, -22, -120, -16, -150), "#fff6e0", { seed: seed + 4, w: 2.2 }) + ink(pp(0, -172, 2, -186), { seed: seed + 5, w: 3 });
  if (lit) { const f = 1 + 0.15 * Math.sin(flick * 19) + 0.08 * Math.sin(flick * 37), sw = 4 * Math.sin(flick * 11); s += shape(ell(0, -220, 64, 70, 16), HK.lamp, { line: false }).replace("/>", ' opacity="0.35"/>') + shape(pp(sw, -186 - 70 * f, -16, -200, -12, -184, 0, -178, 12, -184, 16, -200), HK.lampHot, { seed: seed + 6, w: 2.2 }) + shape(pp(sw * 0.6, -188 - 36 * f, -6, -192, 0, -182, 6, -192), "#ffffff", { line: false }) + glint(sw, -214, 34, "#fff7dc"); }
  return s;
}
export function oilLamp(o = {}) {   // hanging oil lamp, hung from (0,0) on three chains, ~520 px tall: white shade, glass chimney, brass font
  const { flick = 0, lit = 1, seed = 8200 } = o; let s = "";
  for (const x of [-120, 0, 120]) s += ink(pp(0, 0, x * 0.5, 120, x, 250), { seed: seed + x, w: 2.6 });
  s += shape(pp(-200, 300, -150, 240, 150, 240, 200, 300, 160, 316, -160, 316), "#f4f1ea", { seed: seed + 1, w: 3.6 }) + shape(pp(60, 244, 150, 240, 200, 300, 160, 316, 80, 316), "#d9d4cc", { line: false }) + dashRow(pp(-180, 306, 0, 312, 180, 306), { seed: seed + 2, gap: 18, len: 8, col: HK.bedA });
  s += shape(pp(-34, 236, -26, 140, -16, 110, 16, 110, 26, 140, 34, 236), lit ? "#fff3cf" : "#cfd3e6", { seed: seed + 3, w: 2.8 });
  s += shape(pp(-80, 316, 80, 316, 96, 370, 60, 410, -60, 410, -96, 370), PAL.gold, { seed: seed + 4, w: 3.4 }) + shape(pp(30, 316, 80, 316, 96, 370, 60, 410, 30, 410), "#b8802c", { line: false }) + glint(-50, 350, 14);
  if (lit) { const f = 1 + 0.1 * Math.sin(flick * 17); s += shape(pp(0, 228 - 70 * f, -12, 210, -8, 230, 8, 230, 12, 210), HK.lampHot, { seed: seed + 5, line: false }) + shape(ell(0, 216, 8, 12, 8), "#ffffff", { line: false }); }
  return s;
}
export function holyPic(o = {}) {   // a small Hinterglas picture: Madonna under a gold halo, gilt frame. (0,0) = top centre, ~240 x 300
  const { seed = 8300 } = o; let s = "";
  s += poly(pp(-120, 0, 120, 0, 120, 300, -120, 300), PAL.gold, { seed, w: 3.4 }) + poly(pp(-96, 24, 96, 24, 96, 276, -96, 276), "#28305e", { seed: seed + 1, w: 2.6 });
  s += shape(ell(0, 100, 40, 40, 14), PAL.gold, { seed: seed + 2, w: 2.2 }) + shape(ell(0, 106, 22, 26, 10), PAL.skin, { seed: seed + 3, w: 2.2 }) + shape(pp(0, 70, -44, 120, -70, 270, 70, 270, 44, 120), HK.bedA, { seed: seed + 4, w: 2.6 }) + shape(pp(-24, 90, 24, 90, 30, 130, 0, 150, -30, 130), "#e9ecf8", { seed: seed + 5, w: 2 });
  for (let k = 0; k < 6; k++) s += shape(ell(-70 + k * 28, 252, 7, 7, 6), k % 2 ? PAL.rust : PAL.cream, { seed: seed + 10 + k, w: 1.6 });
  return s + ink(pp(-60, 0, 0, -60, 60, 0), { seed: seed + 20, w: 2.4 }) + shape(ell(0, -60, 6, 6, 6), HK.iron, { line: false });
}
const bowlCard = (o = {}) => { const { seed = 8400, soup = 1, steam = 0, t = 0 } = o; let s = shape(pp(-120, -40, 120, -40, 96, 30, 40, 52, -40, 52, -96, 30), "#c98a54", { seed, w: 3.4 }) + ink(pp(-110, -16, 0, -6, 110, -16), { seed: seed + 1, w: 4, col: PAL.cream, op: 0.9 }) + shape(ell(0, -40, 120, 20, 16), soup ? "#d9a35a" : "#8a5a3e", { seed: seed + 2, w: 3 }); if (soup) s += dots(-80, -50, 160, 18, 7, { seed: seed + 3, col: "#f2d28a", op: 0.9, r0: 4 }); if (steam) for (let k = 0; k < 3; k++) s += ink(pp(-40 + k * 40, -60, -30 + k * 40 + 10 * Math.sin(t * 2 + k), -120, -40 + k * 40, -180), { seed: seed + 5 + k, w: 3, col: "#ffffff", op: 0.5 * steam }); return s; };
const breadCard = (o = {}) => { const { seed = 8410 } = o; return shape(pp(-150, 0, -140, -50, -80, -90, 0, -100, 90, -88, 140, -50, 150, 0), "#c47a3a", { seed, jit: 3, w: 3.6 }) + shape(pp(-120, -40, -60, -76, 20, -86, 90, -70, 50, -50, -60, -40), "#e3a35a", { line: false }) + ink(pp(-80, -70, -50, -40), { seed: seed + 1, w: 3 }) + ink(pp(-10, -84, 10, -50), { seed: seed + 2, w: 3 }) + ink(pp(60, -76, 74, -46), { seed: seed + 3, w: 3 }) + dots(-120, -90, 240, 60, 14, { seed: seed + 4, col: PAL.cream, op: 0.9, r0: 2.4 }) + poly(pp(-170, 0, 170, 0, 160, 18, -160, 18), HK.timber, { seed: seed + 5, w: 2.6 }); };
const spoonCard = (o = {}) => { const { seed = 8420 } = o; return tube(pp(-80, 0, 40, -6), [10, 8], "#c9c3b4", { seed, w: 2.2 }) + shape(ell(64, -8, 30, 16, 10), "#d9d3c4", { seed: seed + 1, w: 2.4 }); };
const jugCard = (o = {}) => { const { seed = 8430 } = o; return shape(pp(-60, 0, -70, -100, -50, -150, -64, -176, 60, -176, 50, -150, 70, -100, 60, 0), "#7d8ec8", { seed, w: 3.4 }) + shape(pp(20, -170, 60, -176, 50, -150, 70, -100, 60, 0, 24, 0), "#5f6fae", { line: false }) + tube(pp(64, -150, 110, -130, 104, -60, 66, -50), [16, 14, 14, 12], "#7d8ec8", { seed: seed + 1, w: 3 }) + dashRow(pp(-64, -120, 0, -114, 64, -120), { seed: seed + 2, gap: 20, len: 12, col: PAL.cream, op: 1, tw: 5 }); };
const knob = (col) => shape(ell(0, -30, 34, 32, 12), col, { seed: 8440, w: 3 }) + shape(ell(-10, -40, 9, 7, 6), "#ffffff", { line: false }).replace("/>", ' opacity="0.5"/>');
const flowerPanel = (w, h, seed, base = "#5f9198") => {   // painted farm-furniture panel: framed field + flower dabs (design px, centre 0,0)
  let s = poly(pp(-w / 2, -h / 2, w / 2, -h / 2, w / 2, h / 2, -w / 2, h / 2), base, { seed, w: 3 }) + ink(pp(-w / 2 + 14, -h / 2 + 14, w / 2 - 14, -h / 2 + 14, w / 2 - 14, h / 2 - 14, -w / 2 + 14, h / 2 - 14, -w / 2 + 14, -h / 2 + 14), { seed: seed + 1, w: 3, col: PAL.cream, op: 0.8 });
  const N = Math.max(1, Math.round(w / 160));
  for (let k = 0; k < N; k++) { const x = -w / 2 + (k + 0.5) * w / N, y = -h * 0.05; for (let p = 0; p < 5; p++) { const a = p / 5 * PI * 2; s += shape(ell(x + Math.cos(a) * 24, y + Math.sin(a) * 24, 17, 13, 7), p % 2 ? PAL.cream : PAL.rust, { seed: seed + 10 + k * 5 + p, w: 2 }); } s += shape(ell(x, y, 11, 11, 7), PAL.gold, { seed: seed + 40 + k, w: 1.8 }) + tube(pp(x - 70, y + 50, x - 30, y + 30, x, y + 40), [9, 7, 5], "#3e6a4a", { seed: seed + 50 + k, w: 2 }) + tube(pp(x + 70, y + 50, x + 30, y + 30, x, y + 40), [9, 7, 5], "#3e6a4a", { seed: seed + 60 + k, w: 2 }); }
  return s;
};
const ragRug = (seed = 8450) => { let s = shape(ell(0, 0, 300, 160, 22), "#b65a3c", { seed, w: 3.4 }); [[260, 130, "#d9c08a"], [210, 104, "#5873dc"], [160, 78, "#e9e2cf"], [100, 48, "#7a9a6a"], [44, 22, "#b65a3c"]].forEach(([a, b, c], i) => { s += shape(ell(0, 0, a, b, 20), c, { seed: seed + 1 + i, w: 2 }); }); return s + dashRow(ell(0, 0, 286, 150, 30), { seed: seed + 9, gap: 14, len: 10, col: PAL.red, op: 0.6 }); };
const potCard = () => shape(pp(-80, 0, -90, -70, -100, -86, 100, -86, 90, -70, 80, 0), "#eef1f8", { seed: 8460, w: 3.4 }) + ink(pp(-100, -84, 0, -78, 100, -84), { seed: 8461, w: 6, col: HK.bedA }) + tube(pp(90, -60, 130, -50, 120, -20, 86, -20), [14, 12, 12, 10], "#eef1f8", { seed: 8462, w: 2.6 });
const hatCard = () => shape(pp(-118, -48 + 160, -64, -62 + 160, -60, -150 + 160, -20, -162 + 160, 0, -140 + 160, 22, -164 + 160, 62, -150 + 160, 64, -62 + 160, 118, -48 + 160, 0, -30 + 160), "#3a3036", { seed: 8470, jit: 2, w: 3.6 }) + ink(pp(-62, 90, 0, 100, 62, 90), { seed: 8471, w: 8, col: "#1f1a22" });
const bootsCard = (seed = 8480, col = HK.timberD) => { let s = ""; for (const x of [-60, 60]) s += shape(pp(x - 40, 0, x - 36, -200, x + 30, -204, x + 34, -60, x + 90, -40, x + 96, 0), col, { seed: seed + x, w: 3.4 }) + ink(pp(x - 36, -170, x + 30, -172), { seed: seed + x + 1, w: 2.6, col: PAL.cream, op: 0.4 }) + shape(pp(x - 40, 0, x + 96, 0, x + 96, 10, x - 40, 10), "#2a1f1a", { line: false }); return s; };

// ================================================================ SET 1: BEDROOM (bedroom3)
// Low farm bedroom under the attic floor. Room x -2.1..2.1, z -1.6..4.0, floor y 0, ceiling boards at y 2.3 (boards run
// along z, side by side in x, 0.15 m wide) resting on four joists along x at z = BEDROOM.joists (0.16 m deep). The bed
// stands with its headboard on the back wall (z 3.95): frame x -0.98..0.98, z 1.55..3.95; the featherbed covers z 1.62..3.3.
// o: bend [{x, z, amt (m, 0.02-0.08), r}] = the boards sag between the joists under a step; dust 0..1 = plaster streams
// from the gaps over every bend (and a few strays); t drives the particles. andreas / wife = head expression objects
// (default: eyes wide, looking up); grip = 0..1 the wife's fists on the featherbed edge; candle = lit 0..1;
// modern = the narrator's bedroom today (white ceiling, smoke detector, lamp, duvet, one sleeper); extra = cards.
export const BEDROOM = {
  Y: 2.3, x0: -2.1, x1: 2.1, z0: -1.6, z1: 4.0, joists: [-0.4, 0.8, 2.0, 3.2],
  heads: { andreas: [-0.42, 0.93, 3.45], wife: [0.42, 0.91, 3.45], sleeper: [-0.3, 0.9, 3.45] }, candle: [1.22, 0.6, 3.55], flame: [1.22, 0.83, 3.55],
  window: { x: -2.1, z: [1.55, 2.35], y: [1.0, 1.7] }, bed: { x0: -0.98, x1: 0.98, z0: 1.55, z1: 3.95, top: 0.62 }, cross: [1.98, 1.62, 3.88],
  cams: { shot1: { C: [0.3, 1.28, 2.05], T: [0.12, 1.62, 3.9], f3: 900 }, shot1end: { C: [0.15, 1.5, 2.5], T: [0.05, 2.3, 3.4], f3: 900 }, shot11: { C: [0.15, 1.5, 2.55], T: [0.05, 1.75, 3.9], f3: 800 }, side: { C: [1.75, 1.35, 1.1], T: [-0.2, 1.0, 3.1], f3: 950 }, modern: { C: [-0.2, 1.3, 2.05], T: [0.35, 1.6, 3.9], f3: 900 }, window: { C: [-0.4, 1.4, 0.5], T: [-2.2, 1.35, 2.0], f3: 1000 } },
};
const spanOf = (z, js, z0, z1) => { const e = [z0, ...js, z1]; for (let i = 0; i < e.length - 1; i++) if (z >= e[i] && z <= e[i + 1]) return [e[i], e[i + 1]]; return [z0, z1]; };
export function bendFn(bends, js, z0, z1, jw = 0.08) {   // sag of a board at (x, z): pinned at the joists, gaussian in x
  if (!bends || !bends.length) return null;
  return (x, z) => { let d = 0; for (const b of bends) { if (!b.amt) continue; const sp = spanOf(b.z, js, z0, z1); if (z < sp[0] + jw || z > sp[1] - jw) continue; const u = (z - sp[0] - jw) / (sp[1] - sp[0] - 2 * jw); d += b.amt * Math.exp(-(((x - b.x) / (b.r || 0.4)) ** 2)) * Math.sin(PI * clamp(u)) ** 1.3 * Math.exp(-(((z - b.z) / 0.7) ** 2)); } return d; };
}
export function bedroom3(K, t, o = {}) {
  CID = 0;
  const B = BEDROOM, { modern = false, bend = [], dust = 0, candle: candleLit = 1, grip = 0, extra = [], night = modern ? 0.4 : 0.45, grade = true } = o, Y = B.Y;
  const flame = B.flame, Ls = modern
    ? [light([1.28, 0.95, 3.7], { R: 1.5, k: 1.0, hot: "#ffd28a" }), light([-2.7, 1.6, 1.95], { R: 2.2, k: 0.45, hot: "#ffd9a6", glow: 0.5 }), light([0.38, 0.95, 2.8], { R: 0.6, k: 0.5, hot: "#d9e8ff", glow: 0.8, gr: 300 })]
    : [light(flame, { R: 1.55, k: 1.15 * candleLit + 0.05 }), light([-2.8, 1.5, 1.95], { R: 2.4, k: 0.4, hot: "#e0e6ff", glow: 0.45 })];
  const S = bin(K); let s = `<rect width="1080" height="1920" fill="${modern ? "#3a3546" : "#2e2430"}"/>`;
  // floor
  s += modern ? boards3(K, Ls, { x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1, y: 0, w: 0.19, ax: "x", up: true, col: "#b89a78", colD: "#a88a6a", seed: 9010, knots: false, seg: 0.5 })
    : boards3(K, Ls, { x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1, y: 0, w: 0.22, ax: "z", up: true, col: HK.plank, colD: HK.plankD, seed: 9010, seg: 0.45 });
  // walls
  s += walls(K, Ls, { x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1, Y }, modern ? { wall: "#8fa3a0", plasterO: { cracks: 0, stains: 0, specks: 10 }, seed: 9120 } : { wall: HK.plaster, dado: 0.95, plasterO: { cracks: 2, stains: 2, specks: 70 }, seed: 9100 });
  if (modern) for (const [P, nr] of [[[[B.x0, 0, B.z1 - 0.012], [B.x1, 0, B.z1 - 0.012], [B.x1, 0.09, B.z1 - 0.012], [B.x0, 0.09, B.z1 - 0.012]], [0, 0, -1]], [[[B.x0 + 0.012, 0, B.z0], [B.x0 + 0.012, 0, B.z1], [B.x0 + 0.012, 0.09, B.z1], [B.x0 + 0.012, 0.09, B.z0]], [1, 0, 0]], [[[B.x1 - 0.012, 0, B.z1], [B.x1 - 0.012, 0, B.z0], [B.x1 - 0.012, 0.09, B.z0], [B.x1 - 0.012, 0.09, B.z1]], [-1, 0, 0]]]) s += faceL(K, Ls, P, nr, "#f2f2f4", 9150, { w: 2.4 });   // skirting
  // window (left wall)
  const Wd = B.window;
  s += windowIn(K, Ls, { axis: "x", at: B.x0, nrS: 1, a0: Wd.z[0], a1: Wd.z[1], y0: Wd.y[0], y1: Wd.y[1], depth: modern ? 0.16 : 0.32, glass: modern ? "#59506e" : "#8a94d6", seed: 9300, t, snowFall: 1, curtain: !modern, frame: modern ? "#f4f4f6" : PAL.cream });
  if (modern) { const P = [[B.x0 + 0.02, Wd.y[1] - 0.02, Wd.z[0]], [B.x0 + 0.02, Wd.y[1] - 0.02, Wd.z[1]], [B.x0 + 0.02, lerp(Wd.y[1], Wd.y[0], 0.45), Wd.z[1]], [B.x0 + 0.02, lerp(Wd.y[1], Wd.y[0], 0.45), Wd.z[0]]]; s += faceL(K, Ls, P, [1, 0, 0], "#e9e2d2", 9160, { w: 2.6 }); for (let k = 1; k < 6; k++) s += ink3(K, [[B.x0 + 0.025, lerp(Wd.y[1], lerp(Wd.y[1], Wd.y[0], 0.45), k / 6), Wd.z[0]], [B.x0 + 0.025, lerp(Wd.y[1], lerp(Wd.y[1], Wd.y[0], 0.45), k / 6), Wd.z[1]]], { w: 1.6, col: PAL.red, op: 0.4 }); const sl = proj(K, [B.x0 - 0.2, Wd.y[0] + 0.12, lerp(Wd.z[0], Wd.z[1], 0.7)]); if (sl) s += shape(ell(sl[0], sl[1], 40, 40, 12), "#ffb45c", { line: false }).replace("/>", ' opacity="0.85"/>'); }   // roller blind, street lamp
  // door (right wall), plain plank door with a latch
  { const dz0 = -0.9, dz1 = -0.05, P = [[B.x1 - 0.01, 0, dz1], [B.x1 - 0.01, 0, dz0], [B.x1 - 0.01, 1.9, dz0], [B.x1 - 0.01, 1.9, dz1]]; s += faceL(K, Ls, P, [-1, 0, 0], modern ? "#ecebef" : HK.timber, 9170, { w: 3.4 }); if (!modern) for (let k = 1; k < 5; k++) s += ink3(K, [[B.x1 - 0.012, 0.02, lerp(dz1, dz0, k / 5)], [B.x1 - 0.012, 1.88, lerp(dz1, dz0, k / 5)]], { w: 2, col: HK.timberD }); const lt = decal(K, [B.x1 - 0.015, 1.0, dz0 + 0.12], [0, 0, 1], [0, -1, 0], 0.0006, () => (modern ? poly(pp(-20, -60, 20, -60, 20, 60, -20, 60), "#c9c9d2", { seed: 9171, w: 2 }) : tube(pp(-120, 0, 0, -6, 60, 0), [22, 18, 14], HK.iron, { seed: 9172 }) + shape(ell(-120, 0, 26, 26, 8), HK.iron, { seed: 9173, w: 2.6 }))); if (lt) s += lt.svg; }
  // ceiling
  const bf = bendFn(bend, B.joists, B.z0, B.z1);
  if (modern) {
    const P = [[B.x0, Y, B.z0], [B.x1, Y, B.z0], [B.x1, Y, B.z1], [B.x0, Y, B.z1]]; s += litPlane(K, Ls, P, [0, -1, 0], "#ecebf0", 9200);
    s += ink3(K, [[-0.6, Y - 0.002, 2.6], [-0.3, Y - 0.002, 2.75], [-0.25, Y - 0.002, 3.0], [0.05, Y - 0.002, 3.15]], { w: 2, col: PAL.red, op: 0.7 });   // hairline crack: where the step-dust comes from
    const sd = decal(K, [0.35, Y - 0.004, 2.55], [1, 0, 0], [0, 0, -1], 0.0007, () => shape(ell(0, 0, 90, 90, 18), "#f7f7fa", { seed: 9210, w: 3 }) + shape(ell(0, 0, 60, 60, 14), "#e6e6ee", { seed: 9211, w: 2 }) + dashRow(ell(0, 0, 74, 74, 20), { seed: 9212, gap: 12, len: 6, col: "#9a9aaa" }) + shape(ell(40, -40, 9, 9, 6), "#ff5a4a", { line: false }) + glint(40, -40, 22, "#ffb0a0"));
    if (sd) s += sd.svg;
  } else {
    s += boards3(K, Ls, { x0: B.x0, x1: B.x1, z0: B.z0, z1: B.z1, y: Y, w: 0.15, ax: "z", col: HK.plank, colD: HK.plankD, seed: 9220, seg: 0.2, bend: bf, gap: 0.009, edge: 2.4 });
    for (const z of B.joists) S.add([0, Y - 0.08, z], boxL(K, Ls, [B.x0, Y - 0.17, z - 0.08], [B.x1, Y, z + 0.08], HK.timber, 9230 + z * 10, { grain: "bottom" }), 0.3);
  }
  // dust streams from the gaps over each bend (+ strays)
  if (dust > 0) {
    const srcs = []; for (const b of bend) { if (!b.amt) continue; const gx = Math.round((b.x - B.x0) / 0.15) * 0.15 + B.x0; [[gx, b.z - 0.12], [gx + 0.15, b.z + 0.2], [gx - 0.15, b.z + 0.05]].forEach(([x, z], k) => srcs.push([[x, Y - (bf ? bf(x, z) : 0) - 0.01, z], clamp(b.amt / 0.04) * (k ? 0.7 : 1), b.seed || Math.round(b.x * 100 + b.z * 10 + k)])); }
    if (modern) srcs.push([[-0.25, Y - 0.005, 3.0], 0.6, 77]);
    [[0.75, 1.1], [-1.2, 0.3], [1.05, 2.6]].forEach(([x, z], k) => srcs.push([[x, Y - 0.005, z], 0.35, 90 + k]));
    for (const [p, a, sd] of srcs) S.add([p[0], p[1] - 0.6, p[2]], dustFall(K, t, p, { amt: dust * a, len: p[1] - 0.6, seed: sd, N: 20 }), -0.4);
  }
  // ---- the bed
  const bd = B.bed, top = bd.top;
  if (!modern) {
    const hbCol = "#4f7f86", fCol = "#5f9198";
    // headboard with an arched top (front face), its thickness and posts
    const arch = []; for (let k = 0; k <= 16; k++) { const u = k / 16, x = lerp(bd.x0 + 0.06, bd.x1 - 0.06, u); arch.push([x, 1.08 + 0.22 * Math.sin(PI * u) ** 0.7, 3.83]); }
    const hbF = [[bd.x0 + 0.06, 0.25, 3.83], ...arch, [bd.x1 - 0.06, 0.25, 3.83]];
    let hb = boxL(K, Ls, [bd.x0 + 0.06, 0.25, 3.83], [bd.x1 - 0.06, 1.08, 3.93], hbCol, 9400, { skip: ["front"] }) + faceL(K, Ls, hbF, [0, 0, -1], hbCol, 9401, { w: 3.6 });
    const pnl = decal(K, [0, 0.82, 3.825], [1, 0, 0], [0, -1, 0], 0.0011, () => flowerPanel(1400, 360, 9402, fCol), { nr: [0, 0, -1] }); if (pnl) hb += pnl.svg;
    S.add([0, 0.8, 3.9], hb, 0.4);
    for (const [x, z, hgt] of [[bd.x0, 3.85, 1.3], [bd.x1 - 0.1, 3.85, 1.3], [bd.x0, bd.z0, 0.95], [bd.x1 - 0.1, bd.z0, 0.95]]) {
      const post = boxL(K, Ls, [x, 0, z], [x + 0.1, hgt, z + 0.1], hbCol, 9410 + x * 10 + z, { grain: true }), kc = card(K, [x + 0.05, hgt, z + 0.05], 0.0016, () => knob(PAL.gold));
      S.add([x + 0.05, hgt / 2, z + 0.05], post + (kc ? kc.svg : ""), z > 3 ? 0.35 : -0.05);
    }
    S.add([bd.x0, 0.4, 2.7], boxL(K, Ls, [bd.x0, 0.22, bd.z0 + 0.1], [bd.x0 + 0.06, 0.52, 3.85], hbCol, 9420), 0.2);
    S.add([bd.x1, 0.4, 2.7], boxL(K, Ls, [bd.x1 - 0.06, 0.22, bd.z0 + 0.1], [bd.x1, 0.52, 3.85], hbCol, 9421), 0.2);
    // footboard + its painted panel (drawn in front of the featherbed)
    let fb = boxL(K, Ls, [bd.x0 + 0.1, 0.22, bd.z0], [bd.x1 - 0.1, 0.84, bd.z0 + 0.07], hbCol, 9430);
    const fp = decal(K, [0, 0.53, bd.z0 - 0.002], [1, 0, 0], [0, -1, 0], 0.001, () => flowerPanel(1500, 460, 9431, fCol), { nr: [0, 0, -1] }); if (fp) fb += fp.svg;
    S.add([0, 0.5, bd.z0], fb, -0.25);
    // chamber pot under the bed (a little life)
    S.card(card(K, [0.55, 0, bd.z0 + 0.3], 0.0011, potCard), 0.1);
  } else {
    S.add([0, 0.2, 2.75], boxL(K, Ls, [-0.95, 0.05, 1.6], [0.95, 0.42, 3.95], "#8b8a96", 9440), 0.3);
    S.add([0, 0.6, 3.95], boxL(K, Ls, [-1.0, 0.05, 3.9], [1.0, 1.05, 4.0], "#a7a6b4", 9441), 0.5);
  }
  // pillows (small puffed meshes)
  const pillow = (cx, cz, sd, col) => mesh3(K, Ls, 8, 6, (i, j) => { const u = i / 8 * 2 - 1, v = j / 6 * 2 - 1, hgt = 0.15 * (1 - u ** 6) * (1 - v ** 4) + 0.01; return [cx + u * 0.36, top + 0.04 + hgt, cz + v * 0.2 + 0.03 * (1 - u * u) * v]; }, () => col, { inside: [cx, top - 0.2, cz], edgeW: 2.6 }).svg;
  const pils = modern ? [[-0.3, 3.62]] : [[-0.42, 3.62], [0.42, 3.62]];
  pils.forEach(([x, z], k) => S.add([x, top + 0.1, z], pillow(x, z, 9450 + k, modern ? "#f4f4f8" : "#f3eee4"), 0.25));
  // heads on the pillows
  const ex = { look: [0, -1], lid: 0.05, brow: -0.7, mouth: "tight" }, hb_ = B.heads;
  if (modern) S.card(card(K, hb_.sleeper, 0.0016, () => inBed(sleeperHead({ ...ex, mouth: "line", ...(o.sleeper || {}) }), { tilt: -8 })), 0.12);
  else {
    S.card(card(K, hb_.andreas, 0.0016, () => inBed(andreasHead({ ...ex, noHat: true, nightcap: true, ...(o.andreas || {}) }), { tilt: -7 })), 0.12);
    S.card(card(K, hb_.wife, 0.0016, () => inBed(wifeHead({ ...ex, mouth: "o", look: [-0.3, -1], ...(o.wife || {}) }), { tilt: 8 })), 0.12);
  }
  // the featherbed: a gingham mesh over two bodies, draped over the rails, the sheet turned down at the top
  const fz0 = bd.z0 + 0.07, fz1 = 3.32, NU = 20, NV = 17;
  const bodies = modern ? [[-0.3, 0.09]] : [[-0.42, 0.09], [0.42, 0.08]];
  const fx = (u) => lerp(bd.x0 - 0.04, bd.x1 + 0.04, u);
  const fh = (x, z) => { let hgt = top + 0.09; for (const [bx, a] of bodies) hgt += a * Math.exp(-(((x - bx) / 0.24) ** 2)) * clamp((z - fz0) / 0.35) * (1 - 0.35 * Math.exp(-(((z - 2.35) / 0.25) ** 2))); hgt += 0.015 * Math.sin(x * 9 + z * 5) + 0.02 * Math.exp(-(((z - fz1 + 0.05) / 0.08) ** 2)); const ax = Math.abs(x), edge = bd.x1 - 0.12; if (ax > edge) hgt -= ((ax - edge) / 0.16) ** 1.5 * 0.42; return hgt; };
  const gcol = (i, j) => { if (modern) return j >= NV - 1 ? "#f4f4f8" : j % 4 === 0 ? "#d3c4b4" : "#e3d6c6"; if (j >= NV - 1) return "#f2ede2"; const a = Math.floor(i / 1) % 2, b = Math.floor(j / 1) % 2; return a && b ? mix(HK.bedA, "#2e3f9a", 0.2) : a || b ? mix(HK.bedA, "#ffffff", 0.5) : "#eef0fa"; };
  const fbed = mesh3(K, Ls, NU, NV, (i, j) => { const x = fx(i / NU), z = lerp(fz0, fz1, j / NV), ax = Math.abs(x), edge = bd.x1 - 0.12, xo = ax > edge ? Math.sign(x) * Math.min(0.06, (ax - edge) * 0.4) : 0; return [x + xo, fh(x, z), z]; }, gcol, { inside: [0, 0.2, 2.5], edgeW: 3.4 });
  let fs = fbed.svg; for (const u of [0.3, 0.7]) fs += ink3(K, Array.from({ length: 9 }, (_, k) => { const z = lerp(fz0 + 0.2, fz1 - 0.3, k / 8), x = fx(u) + 0.03 * Math.sin(k); return [x, fh(x, z) + 0.004, z]; }), { w: 2, col: PAL.red, op: 0.5 });
  S.add([0, top, 2.4], fs, 0);
  if (grip > 0 && !modern) S.card(card(K, [0.36, fh(0.36, fz1) + 0.03, fz1 - 0.03], 0.0011, () => quiltGrip({ k: grip })), -0.3);
  if (grip > 0 && modern) S.card(card(K, [-0.25, fh(-0.25, fz1) + 0.03, fz1 - 0.03], 0.0011, () => quiltGrip({ k: grip, plain: true })), -0.3);
  // nightstand + candle (or lamp)
  const ns = modern ? "#c7b9a4" : HK.timber;
  S.add([1.24, 0.3, 3.6], boxL(K, Ls, [1.03, 0, 3.32], [1.45, 0.6, 3.92], ns, 9500, { grain: true }) + (decal(K, [1.24, 0.42, 3.318], [1, 0, 0], [0, -1, 0], 0.0008, () => poly(pp(-230, -80, 230, -80, 230, 80, -230, 80), mix(ns, "#000", 0.08), { seed: 9501, w: 2.6 }) + shape(ell(0, 0, 18, 18, 8), PAL.gold, { seed: 9502, w: 2 }), { nr: [0, 0, -1] })?.svg || ""), 0.1);
  if (!modern) S.card(card(K, B.candle, 0.00075, () => candle({ flick: t, lit: candleLit })), -0.05);
  else {
    S.card(card(K, [1.28, 0.6, 3.7], 0.0011, () => tube(pp(0, 0, 0, -200), [30, 24], "#d9d6cc", { seed: 9510 }) + shape(pp(-110, -200, -80, -360, 80, -360, 110, -200), "#f2e3c2", { seed: 9511, w: 3.2 }) + shape(ell(0, -200, 110, 18, 14), "#ffe9b8", { line: false }) + shape(ell(0, 0, 80, 16, 12), "#a9a6a0", { seed: 9512, w: 2.6 })), 0);
    const ph = decal(K, [0.38, fh(0.38, 2.8) + 0.03, 2.8], [1, 0, 0], [0, 0.3, -0.95], 0.0006, () => poly(pp(-80, -150, 80, -150, 80, 150, -80, 150), "#1f2230", { seed: 9513, w: 2.6 }) + poly(pp(-66, -132, 66, -132, 66, 132, -66, 132), "#e6f0ff", { seed: 9514, w: 1.5 }) + shape(ell(0, 0, 190, 230, 18), "#cfe3ff", { line: false }).replace("/>", ' opacity="0.25"/>') + ink(pp(-40, -60, 40, -60), { w: 6, col: "#7a8ac0" }) + ink(pp(-40, -20, 20, -20), { w: 6, col: "#7a8ac0" })); if (ph) S.add([0.38, 0.8, 2.8], ph.svg, -1.0);
    const ph0 = decal(K, [1.15, 0.603, 3.48], [1, 0, 0], [0, 0, -1], 0.0005, () => poly(pp(-80, -150, 80, -150, 80, 150, -80, 150), "#1f2230", { seed: 9513, w: 2.6 }) + poly(pp(-66, -132, 66, -132, 66, 132, -66, 132), "#cfe3ff", { seed: 9514, w: 1.5 }) + ink(pp(-40, -60, 40, -60), { w: 6, col: "#7a8ac0" }) + ink(pp(-40, -20, 20, -20), { w: 6, col: "#7a8ac0" })); if (ph0) S.add([1.22, 0.61, 3.5], ph0.svg, -0.02);
  }
  // corner: crucifix + dried sprig, holy picture over the bed; chair with Andreas's clothes and hat; rug; boots
  if (!modern) {
    const cr = decal(K, B.cross, vnorm([1, 0, -1]), [0, -1, 0], 0.0026, () => crucifixCorner({})); if (cr) S.add(B.cross, cr.svg, 0.3);
    const hp = decal(K, [0, 1.72, 3.995], [1, 0, 0], [0, -1, 0], 0.0011, () => holyPic({}), { nr: [0, 0, -1] }); if (hp) S.add([0, 1.85, 3.99], hp.svg, 0.6);
    S.add([-1.55, 0.25, 3.3], boxL(K, Ls, [-1.78, 0.44, 3.05], [-1.36, 0.49, 3.5], HK.timber, 9520) + [[-1.78, 3.05], [-1.42, 3.05], [-1.78, 3.44], [-1.42, 3.44]].map(([x, z], k) => boxL(K, Ls, [x, 0, z], [x + 0.05, 0.44, z + 0.05], HK.timberD, 9521 + k)).join("") + boxL(K, Ls, [-1.78, 0.49, 3.44], [-1.36, 1.0, 3.5], HK.timber, 9526) , 0);
    S.card(card(K, [-1.57, 0.49, 3.25], 0.0011, hatCard), -0.1);
    const coat = decal(K, [-1.56, 0.98, 3.42], [1, 0, 0], [0, -0.2, -0.98], 0.0011, () => shape(pp(-200, 0, 200, 0, 230, 240, 180, 520, -170, 520, -230, 240), HK.wool, { seed: 9530, w: 3.4 }) + shape(pp(60, 0, 200, 0, 230, 240, 180, 520, 80, 520), HK.woolD, { line: false }) + ink(pp(0, 10, 6, 510), { seed: 9531, w: 3, col: PAL.red }) + [0, 1, 2].map((k) => shape(ell(-30, 90 + k * 120, 12, 12, 7), PAL.cream, { seed: 9532 + k, w: 2 })).join("")); if (coat) S.add([-1.56, 0.7, 3.4], coat.svg, -0.08);
    S.card(card(K, [-1.2, 0, 2.95], 0.0011, () => bootsCard(9540)), 0);
    const rug = decal(K, [-1.45, 0.004, 2.3], [1, 0, 0], [0, 0, -1], 0.0018, () => ragRug(), { nr: [0, 1, 0] }); if (rug) s += rug.svg;
  } else {
    const pic = decal(K, [-0.95, 1.6, 3.995], [1, 0, 0], [0, -1, 0], 0.0012, () => poly(pp(-180, -130, 180, -130, 180, 130, -180, 130), "#222", { seed: 9550, w: 3 }) + poly(pp(-160, -110, 160, -110, 160, 110, -160, 110), "#e8dccb", { seed: 9551, w: 1.6 }) + shape(ell(-40, 10, 70, 60, 14), "#d47a5a", { seed: 9552, w: 2 }) + shape(pp(20, 80, 140, -60, 150, 80), "#5873dc", { seed: 9553, w: 2 }), { nr: [0, 0, -1] }); if (pic) S.add([-0.95, 1.6, 3.99], pic.svg, 0.6);
    const sw = decal(K, [B.x1 - 0.005, 1.1, -1.05], [0, 0, 1], [0, -1, 0], 0.0006, () => poly(pp(-70, -70, 70, -70, 70, 70, -70, 70), "#f7f7fa", { seed: 9555, w: 2.6 }) + poly(pp(-24, -36, 24, -36, 24, 36, -24, 36), "#e6e6ee", { seed: 9556, w: 2 })); if (sw) s += sw.svg;
  }
  for (const e of extra) S.card(card(K, e.pos, e.mpp || 0.0021, e.build, e.o || {}), e.bias || 0);
  s += S.out();
  if (grade) s += nightGrade(gradeLights(K, Ls), night, uid("ngb"));
  return s;
}

// ================================================================ more kit: beams on any axis, panelling, tiles, cards
// a square beam / rail / ladder rail from A to B (w x h section), all 6 faces culled + toned
export function beam3(K, Ls, A, B, w, h, col, seed, o = {}) {
  const d = vnorm(vsub(B, A)), s1 = vnorm(Math.abs(d[1]) > 0.95 ? vcross(d, [1, 0, 0]) : vcross(d, [0, 1, 0])), s2 = vcross(s1, d);
  const c = (P, a, b) => vadd(vadd(P, s1, a * w / 2), s2, b * h / 2), q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  let s = "";
  for (let i = 0; i < 4; i++) { const [a0, b0] = q[i], [a1, b1] = q[(i + 1) % 4], nr = vnorm(vadd(vadd([0, 0, 0], s1, a0 + a1), s2, b0 + b1)); s += faceL(K, Ls, [c(A, a0, b0), c(A, a1, b1), c(B, a1, b1), c(B, a0, b0)], nr, col, seed + i, { w: o.w ?? 2.8 }); }
  s += faceL(K, Ls, q.map(([a, b]) => c(A, a, b)), d.map((v) => -v), col, seed + 5, { w: o.w ?? 2.8 }) + faceL(K, Ls, q.map(([a, b]) => c(B, a, b)), d, col, seed + 6, { w: o.w ?? 2.8 });
  return s;
}
// vertical board panelling (Täfer) on a wall: O = bottom corner, U = along the wall, len, nr = into the room, h = height
export function wainscot(K, Ls, O, U, len, nr, h, col, seed, o = {}) {
  if (vdot(nr, vsub(K.C, vadd(O, U, len / 2))) <= 0) return "";
  const bw = o.bw || 0.13, P0 = vadd(O, nr, 0.015); let s = "";
  for (let a = 0, i = 0; a < len - 0.01; a += bw, i++) { const b = Math.min(len, a + bw), c = h2(i, seed) < 0.3 ? shade(col, 0.12) : col, P = [vadd(P0, U, a), vadd(P0, U, b), vadd(vadd(P0, U, b), [0, h, 0]), vadd(vadd(P0, U, a), [0, h, 0])]; s += faceL(K, Ls, P, nr, c, seed + i, { w: 2.2 }); if (h2(i, seed, 3) < 0.5) s += ink3(K, [vadd(vadd(P0, U, a + bw * 0.4), [0, h * h2(i, seed, 5) * 0.6 + 0.1, 0]), vadd(vadd(P0, U, a + bw * 0.42), [0, h * h2(i, seed, 5) * 0.6 + 0.35, 0])], { w: 1.8, col: PAL.red, op: 0.6 }); }
  const A = vadd(vadd(O, nr, 0.03), [0, h, 0]), B = vadd(A, U, len); s += beam3(K, Ls, A, B, 0.06, 0.06, o.rail || HK.timberD, seed + 99);
  return s;
}
// glazed stove tiles on a face: O corner, U / V unit directions, nu x nv tiles of du x dv metres
export function tiles3(K, Ls, O, U, V, nu, nv, du, dv, nr, col, seed) {
  if (vdot(nr, vsub(K.C, vadd(vadd(O, U, nu * du / 2), V, nv * dv / 2))) <= 0) return "";
  let s = faceL(K, Ls, [O, vadd(O, U, nu * du), vadd(vadd(O, U, nu * du), V, nv * dv), vadd(O, V, nv * dv)], nr, "#d9d2bf", seed, { w: 3.2 });
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    const a = i * du + 0.008, b = (i + 1) * du - 0.008, c = j * dv + 0.008, d = (j + 1) * dv - 0.008, at = (u, v) => vadd(vadd(vadd(O, nr, 0.012), U, u), V, v);
    const P = [at(a, c), at(b, c), at(b, d), at(a, d)], tc = mix(col, h2(i, j, seed) < 0.5 ? "#ffffff" : HK.tileS, 0.12 * h2(i, j, seed + 1)), q = P3(K, P); if (!q) continue;
    const tn = tone(Ls, tc, P, nr); s += poly(q, tn, { seed: seed + i * 13 + j, w: 2, over: 1 });
    const hl = P3(K, [at(a + du * 0.12, d - dv * 0.12), at(a + du * 0.45, d - dv * 0.12), at(a + du * 0.12, d - dv * 0.4)]); if (hl) s += `<path d="${pth(hl)}Z" fill="#ffffff" opacity="0.35"/>`;
    const sh_ = P3(K, [at(b, c), at(b, d), at(b - 0.03, d - 0.03), at(b - 0.03, c + 0.03)]); if (sh_) s += `<path d="${pth(sh_)}Z" fill="${shade(tn, 0.3)}"/>`;
  }
  return s;
}
const embers = (seed = 8600, t = 0) => { let s = poly(pp(-150, -110, 150, -110, 150, 110, -150, 110), "#3a1a14", { seed, w: 3 }); s += shape(pp(-140, 110, -120, 30, -60, 0, 0, 20, 60, -10, 120, 20, 140, 110), "#c8401c", { seed: seed + 1, w: 2.4 }); s += shape(pp(-110, 110, -80, 50, -20, 34, 40, 40, 100, 50, 120, 110), "#ff8a2a", { seed: seed + 2, line: false }); for (let i = 0; i < 9; i++) s += shape(ell(-100 + i * 25, 70 + 14 * Math.sin(i * 2.1), 16, 10, 7), i % 2 ? "#ffd36a" : "#ffb03a", { seed: seed + 5 + i, w: 1.6 }); for (let i = 0; i < 5; i++) s += glint(-80 + i * 40, 40 + 20 * Math.sin(t * 3 + i), 10 + 6 * Math.sin(t * 5 + i * 2), "#fff2b0"); return s; };
const socks = (seed = 8620) => { let s = ""; [[-160, "#b65a3c"], [-40, "#e9e2cf"], [90, HK.wool]].forEach(([x, c], i) => { s += shape(pp(x - 30, 0, x + 30, 0, x + 34, 180, x + 80, 210, x + 76, 250, x - 20, 250, x - 34, 200), c, { seed: seed + i, w: 3 }) + dashRow(pp(x - 30, 30, x + 30, 30), { seed: seed + 10 + i, gap: 8, len: 14, col: PAL.red, op: 0.5 }); }); return s; };
const clockCard = (t = 0, seed = 8640) => { let s = shape(pp(-110, -260, 0, -330, 110, -260, 110, 120, -110, 120), HK.timber, { seed, w: 3.4 }) + grain(-100, -250, 200, 360, { seed: seed + 1, ang: PI / 2 }) + shape(ell(0, -150, 80, 80, 20), "#f4ead0", { seed: seed + 2, w: 3 }); for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; s += ink(pp(Math.cos(a) * 64, -150 + Math.sin(a) * 64, Math.cos(a) * 74, -150 + Math.sin(a) * 74), { seed: seed + 3 + k, w: 3 }); } s += ink(pp(0, -150, 30, -200), { seed: seed + 20, w: 5 }) + ink(pp(0, -150, -50, -130), { seed: seed + 21, w: 4 }); const sw = 14 * Math.sin(t * PI); s += ink(pp(0, -60, sw, 240), { seed: seed + 22, w: 3, col: PAL.gold }) + shape(ell(sw, 250, 30, 30, 10), PAL.gold, { seed: seed + 23, w: 2.6 }); for (const x of [-30, 30]) s += ink(pp(x, 120, x, 300), { seed: seed + 24 + x, w: 2 }) + shape(pp(x - 12, 300, x + 12, 300, x + 10, 380, x - 10, 380), "#6a5a48", { seed: seed + 26 + x, w: 2.2 }); return s; };
const plateRail = (seed = 8660) => { let s = poly(pp(-500, 0, 500, 0, 500, 24, -500, 24), HK.timber, { seed, w: 3 }) + poly(pp(-500, -150, 500, -150, 500, -138, -500, -138), HK.timberD, { seed: seed + 1, w: 2.4 }); for (let k = 0; k < 6; k++) { const x = -420 + k * 168, c = k % 2 ? "#eef0fa" : "#e9dcc0"; s += shape(ell(x, -70, 70, 70, 20), c, { seed: seed + 2 + k, w: 3 }) + shape(ell(x, -70, 48, 48, 16), "none", { seed: seed + 9 + k, w: 2, col: k % 2 ? HK.bedA : PAL.rust }) + dashRow(ell(x, -70, 60, 60, 20), { seed: seed + 20 + k, gap: 12, len: 6, col: k % 2 ? HK.bedA : PAL.rust, op: 0.9 }); } return s; };
const highChairTray = (seed = 8680) => poly(pp(-150, 0, 150, 0, 140, 22, -140, 22), HK.timber, { seed, w: 3 });

// ================================================================ SET 2: STUBE (stube3), the farm parlour-kitchen
// Room x -2.8..2.9, z -2.0..4.4, ceiling boards at y 2.35 on four beams along x (STUBE.beams). Green Kachelofen in the
// back-left corner (x -2.8..-1.55, z 2.7..4.4, 1.5 m high + an upper tier); its iron oven door is on the side facing the
// room (+x) at STUBE.ovenDoor (centre), hinged on its far edge. Corner bench along the back and right walls (seat 0.45);
// table x -0.1..2.0, z 2.4..3.4, top 0.78; oil lamp over the table centre; window in the back wall and in the right wall
// (STUBE.window: the one to look in from outside); crucifix in the back-right corner. o: ovenOpen 0..1 (embers glow when
// > 0), lamp 0..1, day 0..1 (daylight in the windows), family (default true: Andreas at the head, wife, Viktoria,
// Cäzilia, Josef in his high chair), e = { andreas, wife, viktoria, girl, boy } expressions, dust 0..1 = the thread
// from the ceiling gap into the soup bowl (STUBE.dustSrc -> STUBE.bowl), extra = cards, seats = [{ pos, build, hip }].
export const STUBE = {
  Y: 2.35, x0: -2.8, x1: 2.9, z0: -2.0, z1: 4.4, beams: [-0.6, 0.8, 2.2, 3.6], ofen: { x0: -2.8, x1: -1.55, z0: 2.7, z1: 4.4, h: 1.5 },
  ovenDoor: [-1.55, 0.72, 3.55], table: { x0: -0.1, x1: 2.0, z0: 2.4, z1: 3.4, y: 0.78 }, lamp: [0.95, 1.95, 2.95], flame: [0.95, 1.72, 2.95],
  dustSrc: [1.7, 2.35, 3.2], bowl: [1.7, 0.785, 3.17], window: { x: 2.9, z: [1.75, 2.5], y: [1.0, 1.7] }, backWindow: { z: 4.4, x: [-1.05, -0.35], y: [1.05, 1.75] },
  seats: { andreas: [2.28, 0.52, 2.95], wife: [1.4, 0.52, 3.8], viktoria: [0.72, 0.52, 3.8], girl: [0.08, 0.56, 3.8], boy: [-0.48, 0.0, 2.95] },
  cams: { shot6: { C: [1.45, 1.12, 1.2], T: [1.6, 1.2, 3.8], f3: 850 }, shot7: { C: [0.35, 0.98, 1.75], T: [-0.3, 1.1, 3.6], f3: 900 }, shot7up: { C: [0.25, 1.05, 1.85], T: [0.6, 1.62, 3.1], f3: 850 }, window: { C: [4.3, 1.45, 1.6], T: [-1.55, 0.75, 3.55], f3: 900 }, wide: { C: [2.4, 1.5, -1.6], T: [-0.2, 1.0, 3.2], f3: 900 } },
};
export function stube3(K, t, o = {}) {
  CID = 0;
  const St = STUBE, { ovenOpen = 0, lamp = 1, day = 0, family = true, e = {}, dust = 0, extra = [], seats = null, night = day ? 0.15 : 0.45, grade = true } = o, Y = St.Y;
  const Ls = [light(St.flame, { R: 2.1, k: 1.25 * lamp + 0.03 })];
  if (day) Ls.push(light([3.4, 1.5, 2.1], { R: 1.9, k: 0.6 * day, hot: "#fff1dc", glow: 0.5 * day }), light([-0.7, 1.5, 4.9], { R: 1.9, k: 0.5 * day, hot: "#fff1dc", glow: 0.4 * day }));
  else Ls.push(light([3.7, 1.4, 2.1], { R: 2.0, k: 0.25, hot: "#e0e6ff", glow: 0.3 }));
  if (ovenOpen > 0.05) Ls.push(light([-1.3, 0.75, 3.55], { R: 1.0, k: 0.9 * ovenOpen, hot: "#ff9a4a", glow: ovenOpen, gr: 380 }));
  const S = bin(K); let s = `<rect width="1080" height="1920" fill="#2c2026"/>`;
  s += boards3(K, Ls, { x0: St.x0, x1: St.x1, z0: St.z0, z1: St.z1, y: 0, w: 0.24, ax: "z", up: true, seed: 9610, seg: 0.45 });
  s += walls(K, Ls, { x0: St.x0, x1: St.x1, z0: St.z0, z1: St.z1, Y }, { wall: "#e2d6bc", seed: 9620, plasterO: { cracks: 1, stains: 1, specks: 50 } });
  // panelling to 1.05 m on the back and right walls (behind the corner bench) and the front wall
  s += wainscot(K, Ls, [St.x0 + 1.25, 0, St.z1], [1, 0, 0], St.x1 - St.x0 - 1.25, [0, 0, -1], 1.05, HK.plank, 9630);
  s += wainscot(K, Ls, [St.x1, 0, St.z1], [0, 0, -1], St.z1 - St.z0, [-1, 0, 0], 1.05, HK.plank, 9640);
  s += wainscot(K, Ls, [St.x0, 0, St.z0], [1, 0, 0], St.x1 - St.x0, [0, 0, 1], 1.05, HK.plank, 9650);
  s += windowIn(K, Ls, { axis: "x", at: St.x1, nrS: -1, a0: St.window.z[0], a1: St.window.z[1], y0: St.window.y[0], y1: St.window.y[1], glass: day ? "#e9ecf8" : "#7d88cc", seed: 9660, t, snowFall: 1 });
  s += windowIn(K, Ls, { axis: "z", at: St.z1, nrS: -1, a0: St.backWindow.x[0], a1: St.backWindow.x[1], y0: St.backWindow.y[0], y1: St.backWindow.y[1], glass: day ? "#e9ecf8" : "#7d88cc", seed: 9670, t, snowFall: 1 });
  // ceiling + beams
  s += boards3(K, Ls, { x0: St.x0, x1: St.x1, z0: St.z0, z1: St.z1, y: Y, w: 0.17, ax: "z", seed: 9680, seg: 0.35 });
  for (const z of St.beams) S.add([0.05, Y - 0.1, z], boxL(K, Ls, [St.x0, Y - 0.2, z - 0.11], [St.x1, Y, z + 0.11], HK.timber, 9690 + z * 10, { grain: "bottom" }), 0.4);
  // wall things: crucifix corner, plate rail over the bench, Black Forest clock
  const cr = decal(K, [St.x1 - 0.12, 1.75, St.z1 - 0.12], vnorm([1, 0, -1]), [0, -1, 0], 0.0026, () => crucifixCorner({})); if (cr) S.add([St.x1 - 0.1, 1.8, St.z1 - 0.1], cr.svg, 0.5);
  const pr = decal(K, [0.9, 1.72, St.z1 - 0.01], [1, 0, 0], [0, -1, 0], 0.0011, () => plateRail(), { nr: [0, 0, -1] }); if (pr) S.add([0.9, 1.7, St.z1], pr.svg, 0.6);
  const ck = decal(K, [St.x1 - 0.01, 1.75, 0.5], [0, 0, -1], [0, -1, 0], 0.0011, () => clockCard(t), { nr: [-1, 0, 0] }); if (ck) S.add([St.x1, 1.7, 0.5], ck.svg, 0.6);
  // ---- the Kachelofen
  const Of = St.ofen, tc = HK.tile;
  S.add([Of.x1, 0.8, (Of.z0 + Of.z1) / 2], (() => {
    let q = boxL(K, Ls, [Of.x0, 0, Of.z0], [Of.x1, 0.14, Of.z1], HK.timberD, 9700);
    q += tiles3(K, Ls, [Of.x0, 0.14, Of.z0], [1, 0, 0], [0, 1, 0], 6, 7, (Of.x1 - Of.x0) / 6, (Of.h - 0.14) / 7, [0, 0, -1], tc, 9710);
    q += tiles3(K, Ls, [Of.x1, 0.14, Of.z0], [0, 0, 1], [0, 1, 0], 8, 7, (Of.z1 - Of.z0) / 8, (Of.h - 0.14) / 7, [1, 0, 0], tc, 9720);
    q += boxL(K, Ls, [Of.x0, Of.h, Of.z0 - 0.05], [Of.x1 + 0.05, Of.h + 0.08, Of.z1], mix(tc, PAL.cream, 0.35), 9730);
    const ux0 = Of.x0, ux1 = Of.x1 - 0.35, uz0 = Of.z0 + 0.35, uh = 0.55;
    q += tiles3(K, Ls, [ux0, Of.h + 0.08, uz0], [1, 0, 0], [0, 1, 0], 4, 3, (ux1 - ux0) / 4, uh / 3, [0, 0, -1], tc, 9740) + tiles3(K, Ls, [ux1, Of.h + 0.08, uz0], [0, 0, 1], [0, 1, 0], 6, 3, (Of.z1 - uz0) / 6, uh / 3, [1, 0, 0], tc, 9750);
    q += boxL(K, Ls, [ux0, Of.h + 0.08 + uh, uz0 - 0.05], [ux1 + 0.05, Of.h + 0.16 + uh, Of.z1], mix(tc, PAL.cream, 0.35), 9760);
    // the oven door on the +x face: dark mouth with embers, then the iron leaf (hinged at its far edge)
    const [dx, dy, dz] = St.ovenDoor, dw = 0.4, dh = 0.34, z0 = dz - dw / 2, z1 = dz + dw / 2, y0 = dy - dh / 2, y1 = dy + dh / 2;
    const mouth = [[dx + 0.013, y0, z0], [dx + 0.013, y0, z1], [dx + 0.013, y1, z1], [dx + 0.013, y1, z0]];
    q += face3(K, mouth, "#2a1512", { seed: 9770, w: 3.4 });
    if (ovenOpen > 0.05) { const em = decal(K, [dx + 0.015, dy, dz], [0, 0, -1], [0, -1, 0], 0.0013, () => embers(9771, t)); if (em) q += `<g opacity="${n(clamp(ovenOpen * 1.5))}">${em.svg}</g>`; }
    const a = ovenOpen * PI * 0.6, lp = (u, y) => [dx + 0.015 + Math.sin(a) * u, y, z1 - Math.cos(a) * u];
    const leaf = [lp(0, y0), lp(dw, y0), lp(dw, y1), lp(0, y1)], lnr = vnorm([Math.cos(a), 0, Math.sin(a)]);
    q += face3(K, leaf, tone(Ls, "#4a4450", leaf, vdot(lnr, vsub(K.C, cen(leaf))) > 0 ? lnr : lnr.map((v) => -v)), { seed: 9772, w: 3.6 });
    for (let k = 1; k < 4; k++) q += ink3(K, [lp(0.03, lerp(y0, y1, k / 4)), lp(dw - 0.03, lerp(y0, y1, k / 4))], { w: 2.2, col: "#2a2430" });
    const kn = proj(K, lp(dw - 0.05, dy)); if (kn) q += shape(ell(kn[0], kn[1], 9, 9, 8), PAL.gold, { seed: 9773, w: 2.2 });
    // drying rail with socks over the stove front
    q += beam3(K, Ls, [Of.x0 + 0.05, 1.9, Of.z0 - 0.25], [Of.x1 + 0.1, 1.9, Of.z0 - 0.25], 0.035, 0.035, HK.timberD, 9774);
    const sk = decal(K, [(Of.x0 + Of.x1) / 2 + 0.1, 1.9, Of.z0 - 0.25], [1, 0, 0], [0, -1, 0], 0.0011, () => socks()); if (sk) q += sk.svg;
    return q;
  })(), 0.2);
  // oven bench along the stove's room side
  S.add([Of.x1 + 0.2, 0.3, 3.5], boxL(K, Ls, [Of.x1, 0.4, Of.z0 + 0.1], [Of.x1 + 0.4, 0.46, Of.z1], HK.plank, 9780, { grain: "top" }) + boxL(K, Ls, [Of.x1 + 0.34, 0, Of.z0 + 0.1], [Of.x1 + 0.4, 0.4, Of.z1], HK.timberD, 9781), 0.1);
  // corner bench (back + right walls)
  S.add([1.2, 0.3, 4.2], boxL(K, Ls, [-0.6, 0.4, 3.98], [St.x1, 0.46, St.z1], HK.plank, 9790, { grain: "top" }) + boxL(K, Ls, [-0.6, 0, 3.98], [St.x1, 0.4, 4.04], HK.timberD, 9791), 0.15);
  S.add([2.7, 0.3, 1.8], boxL(K, Ls, [2.48, 0.4, 0.4], [St.x1, 0.46, 3.98], HK.plank, 9792, { grain: "top" }) + boxL(K, Ls, [2.48, 0, 0.4], [2.54, 0.4, 3.98], HK.timberD, 9793), 0.15);
  // the table: top with thickness, apron, legs, tablecloth with a red-stitched border
  const T = St.table;
  S.add([0.95, 0.5, 2.9], (() => {
    let q = ""; for (const [x, z] of [[T.x0 + 0.08, T.z0 + 0.08], [T.x1 - 0.15, T.z0 + 0.08], [T.x0 + 0.08, T.z1 - 0.15], [T.x1 - 0.15, T.z1 - 0.15]]) q += boxL(K, Ls, [x, 0, z], [x + 0.07, T.y - 0.05, z + 0.07], HK.timberD, 9800 + x * 10 + z);
    q += boxL(K, Ls, [T.x0 + 0.06, T.y - 0.16, T.z0 + 0.06], [T.x1 - 0.06, T.y - 0.05, T.z1 - 0.06], HK.timber, 9810);
    q += boxL(K, Ls, [T.x0, T.y - 0.05, T.z0], [T.x1, T.y, T.z1], HK.plank, 9811, { grain: "top" });
    const cl = [[T.x0 + 0.25, T.y + 0.003, T.z0 + 0.12], [T.x1 - 0.25, T.y + 0.003, T.z0 + 0.12], [T.x1 - 0.25, T.y + 0.003, T.z1 - 0.12], [T.x0 + 0.25, T.y + 0.003, T.z1 - 0.12]];
    q += faceL(K, Ls, cl, [0, 1, 0], "#f2ecdc", 9812, { w: 2.6 }); const b0 = cl.map((p, i) => vadd(p, [i === 0 || i === 3 ? 0.05 : -0.05, 0.001, i < 2 ? 0.05 : -0.05])); for (let i = 0; i < 4; i++) { const A = proj(K, b0[i]), B = proj(K, b0[(i + 1) % 4]); if (A && B) q += dashRow([A, B], { seed: 9813 + i, gap: 12, len: 8, col: PAL.rust, op: 0.9 }); }
    return q;
  })(), 0.05);
  // on the table: soup dish, bowls, spoons, bread, jug
  const onT = [[St.bowl, 0.0011, (o_) => bowlCard({ seed: 8400, soup: 1, steam: lamp ? 1 : 0, t, ...o_ }), 0], [[1.72, T.y, 2.92], 0.0007, () => bowlCard({ seed: 8401 }), 0], [[1.38, T.y, 3.22], 0.0007, () => bowlCard({ seed: 8402 }), 0], [[0.72, T.y, 3.22], 0.0007, () => bowlCard({ seed: 8403 }), 0], [[0.12, T.y, 3.22], 0.0007, () => bowlCard({ seed: 8404 }), 0], [[0.05, T.y, 2.7], 0.0009, () => breadCard(), 0], [[1.6, T.y, 2.62], 0.0009, () => jugCard(), 0], [[1.5, T.y + 0.01, 3.1], 0.0007, () => spoonCard({ seed: 8421 }), 0], [[0.85, T.y + 0.01, 3.1], 0.0007, () => spoonCard({ seed: 8422 }), 0], [[0.25, T.y + 0.01, 3.1], 0.0007, () => spoonCard({ seed: 8423 }), 0]];
  for (const [p, m, b] of onT) S.card(card(K, p, m, () => b({})), -0.05);
  // the hanging oil lamp: rod from the ceiling + lamp card
  S.add(St.lamp, ink3(K, [[St.lamp[0], Y, St.lamp[2]], St.lamp], { w: 3, col: HK.iron }) + (card(K, St.lamp, 0.00095, () => oilLamp({ flick: t, lit: lamp }), { ax: 0, ay: 0 })?.svg || ""), -0.3);
  // high chair (Josef), left end of the table
  const hc = St.seats.boy;
  S.add([hc[0], 0.4, hc[2]], [[-0.18, -0.16], [0.12, -0.16], [-0.18, 0.12], [0.12, 0.12]].map(([dx, dz], k) => beam3(K, Ls, [hc[0] + dx * 1.3 + 0.03, 0, hc[2] + dz * 1.3 + 0.03], [hc[0] + dx + 0.03, 0.62, hc[2] + dz + 0.03], 0.04, 0.04, HK.timber, 9820 + k * 7)).join("") + boxL(K, Ls, [hc[0] - 0.2, 0.62, hc[2] - 0.18], [hc[0] + 0.2, 0.66, hc[2] + 0.18], HK.plank, 9850) + boxL(K, Ls, [hc[0] - 0.2, 0.66, hc[2] + 0.14], [hc[0] + 0.2, 1.05, hc[2] + 0.18], HK.plank, 9851), 0.12);
  { const a_ = St.seats.andreas; S.add([a_[0] + 0.12, 0.5, a_[2]], [[0, -0.2], [0.36, -0.2], [0, 0.16], [0.36, 0.16]].map(([dx, dz], k) => boxL(K, Ls, [a_[0] - 0.12 + dx, 0, a_[2] + dz], [a_[0] - 0.08 + dx, 0.48, a_[2] + dz + 0.04], HK.timberD, 9860 + k)).join("") + boxL(K, Ls, [a_[0] - 0.14, 0.48, a_[2] - 0.22], [a_[0] + 0.3, 0.52, a_[2] + 0.22], HK.plank, 9865) + boxL(K, Ls, [a_[0] + 0.24, 0.52, a_[2] - 0.2], [a_[0] + 0.29, 1.05, a_[2] + 0.2], HK.plank, 9866, { grain: "left" }), 0.25); }
  // the family (sitting cards: the bench / table hide everything under the seat)
  const fam = seats || (family ? [
    { pos: St.seats.andreas, build: () => HKD.andreas({ arms: ["down", "down"], noHat: true, e: { look: [-0.6, 0.1], mouth: "tight", ...(e.andreas || {}) } }), hip: 260 },
    { pos: St.seats.wife, build: () => HKD.wife({ arms: ["down", "down"], e: { look: [0.3, 0.2], ...(e.wife || {}) } }), hip: 190 },
    { pos: St.seats.viktoria, build: () => HKD.viktoria({ arms: ["down", "down"], e: { look: [0.2, 0.3], ...(e.viktoria || {}) } }), hip: 230 },
    { pos: St.seats.girl, build: () => HKD.girl({ arms: ["down", "down"], e: { look: [-0.3, 0.2], mouth: "line", ...(e.girl || {}) } }), hip: 120 },
    { pos: [hc[0], 0.66, hc[2]], build: () => HKD.josef({ arms: ["down", "down"], e: { look: [0.4, -0.2], ...(e.boy || {}) } }), hip: 70 },
  ] : []);
  for (const f of fam) S.card(seated(K, f.pos, f.mpp || 0.0023, f.build, f.hip, { below: 4 }), f.bias ?? 0.02);
  if (dust > 0) S.add([St.dustSrc[0], 1.6, St.dustSrc[2]], dustFall(K, t, [St.dustSrc[0], Y - 0.005, St.dustSrc[2]], { amt: dust, len: Y - St.bowl[1] - 0.04, seed: 61, N: 34, spread: 0.01, rate: 0.4, thick: 3.6, col: "#fffaf0", reach: 1 }), -0.2);
  if (dust > 0) { const bp = proj(K, St.bowl), cz = toCam(K, St.bowl)[2]; if (bp && cz > 0.4) { const rr = 0.07 * K.f3 / cz; S.add([St.bowl[0], St.bowl[1] + 0.02, St.bowl[2]], [0, 1, 2].map((i) => { const ph = (t * 0.9 + i / 3) % 1; return `<ellipse cx="${n(bp[0])}" cy="${n(bp[1])}" rx="${n(rr * (0.4 + ph))}" ry="${n(rr * 0.35 * (0.4 + ph))}" fill="none" stroke="#fffaf0" stroke-width="3" opacity="${n(dust * (1 - ph))}"/>`; }).join(""), -0.5); } }   // ripples where the dust lands on the soup
  for (const x of extra) S.card(card(K, x.pos, x.mpp || 0.0021, x.build, x.o || {}), x.bias || 0);
  s += S.out();
  if (K.C[0] > St.x1 + 0.01) s += outsideWall(K, [St.x1, 0, St.z0 - 1], [0, 0, 1], St.z1 - St.z0 + 2, 3.2, [1, 0, 0], [St.window.z[0], St.window.y[0], St.window.z[1], St.window.y[1]], 9690 + 3);
  if (grade) s += nightGrade(gradeLights(K, Ls), night, uid("ngs"));
  return s;
}

// ================================================================ hallway + barn props (design px)
export function keyBoard(o = {}) {   // the key board by the door: (0,0) = board centre, ~620 x 140 + keys hanging below
  const { swing = 0, seed = 8700, empty = 2 } = o; let s = poly(pp(-310, -64, 310, -64, 310, 64, -310, 64), HK.timber, { seed, w: 3.4 }) + grain(-300, -56, 600, 112, { seed: seed + 1 }) + ink(pp(-300, -40, 300, -40), { seed: seed + 2, w: 2.2, col: PAL.red, op: 0.6 });
  for (const x of [-290, 290]) s += shape(ell(x, 0, 9, 9, 6), HK.iron, { seed: seed + 3 + x, w: 2 });
  for (let k = 0; k < 5; k++) {
    const x = -220 + k * 110, sw = k === empty, hook = shape(ell(0, 0, 13, 13, 7), HK.iron, { seed: seed + 10 + k, w: 2.4 }) + ink(pp(0, 6, 12, 50, -14, 96, 8, 130, 28, 112), { seed: seed + 20 + k, w: sw ? 13 : 9, col: HK.iron });
    s += g(hook, { x, y: 0, r: sw ? swing : 0.5 * swing * Math.sin(k) });
  }
  return s;
}
const coatDecal = (col, seed, o = {}) => { const S_ = shade(col, 0.3); let s = shape(pp(-170, 0, -60, -20, 0, 10, 60, -20, 170, 0, 210, 260, 190, 760, -190, 760, -210, 260), col, { seed, jit: 3, w: 3.6 }) + shape(pp(80, -14, 170, 0, 210, 260, 190, 760, 100, 760, 130, 300), S_, { line: false }); s += shape(pp(-80, -16, 0, 120, 80, -16, 50, -40, 0, 30, -50, -40), shade(col, 0.15), { seed: seed + 1, w: 2.6 }) + ink(pp(0, 110, 6, 740), { seed: seed + 2, w: 3, col: PAL.red }); for (let k = 0; k < 4; k++) s += shape(ell(-30, 180 + k * 130, 11, 11, 7), o.btn || PAL.cream, { seed: seed + 3 + k, w: 2 }) + dots(-36, 174 + k * 130, 12, 12, 2, { seed: seed + 8 + k, col: PAL.ink, r0: 1.6 }); s += shape(pp(-150, 400, -60, 400, -60, 470, -150, 470), S_, { seed: seed + 12, w: 2.4 }) + dashRow(pp(-150, 404, -60, 404), { seed: seed + 13, gap: 10, len: 7, col: PAL.cream, op: 0.7 }); for (let k = 0; k < 3; k++) s += fine(pp(-180 + k * 20, 300, -170 + k * 26, 520, -176 + k * 22, 740), { seed: seed + 20 + k }); if (o.patch) s += shape(pp(100, 520, 170, 516, 172, 600, 104, 604), o.patch, { seed: seed + 30, w: 2.4 }) + dashRow(pp(100, 520, 170, 516, 172, 600, 104, 604, 100, 520), { seed: seed + 31, gap: 9, len: 6, col: PAL.cream, op: 0.8 }); return s; };
const pegRail = (n_, seed = 8760) => { let s = poly(pp(-n_ * 120, -30, n_ * 120, -30, n_ * 120, 30, -n_ * 120, 30), HK.timber, { seed, w: 3 }); for (let k = 0; k < n_; k++) s += tube(pp(-n_ * 120 + 120 + k * 240, 0, -n_ * 120 + 130 + k * 240, 40), [22, 18], HK.timberD, { seed: seed + k + 1, w: 2.4 }); return s; };
const bucketCard = (seed = 8770) => shape(pp(-90, 0, -110, -200, 110, -200, 90, 0), "#8f8a9a", { seed, w: 3.4 }) + ink(pp(-110, -170, 0, -164, 110, -170), { seed: seed + 1, w: 4, col: "#5c5868" }) + ink(pp(-104, -200, -60, -320, 60, -320, 104, -200), { seed: seed + 2, w: 4, col: HK.iron }) + shape(ell(0, -200, 110, 20, 12), "#4a4656", { seed: seed + 3, w: 2.6 });
const forkCard = (seed = 8780) => tube(pp(0, 0, 10, -1300), [26, 22], HK.lampWood, { seed, w: 3 }) + [-50, -16, 18, 52].map((x, k) => ink(pp(10 + x * 0.3, -1300, 10 + x, -1380, 10 + x * 1.1, -1560), { seed: seed + k + 1, w: 7, col: HK.iron })).join("") + ink(pp(-40, -1300, 60, -1300), { seed: seed + 9, w: 9, col: HK.iron });
const stoolCard = (seed = 8790) => shape(ell(0, -200, 110, 24, 12), HK.plank, { seed, w: 3 }) + [-70, 0, 70].map((x, k) => tube(pp(x * 0.6, -190, x, 0), [20, 18], HK.timber, { seed: seed + k + 1, w: 2.6 })).join("");
const lumpCard = (seed = 8795, col = "#e6dccb") => shape(pp(-60, 0, -70, -30, -30, -60, 20, -54, 60, -30, 64, 0), col, { seed, jit: 6, w: 3 }) + dots(-50, -50, 100, 40, 6, { seed: seed + 1 });
// a dark card (person, cow, hay) dimmed to the light it stands in: k 0..1 (1 = as drawn)
export const dim = (svg, k) => (k >= 0.98 ? svg : `<g style="filter:brightness(${n(clamp(k, 0.15, 1))})">${svg}</g>`);
const dimCard = (c, k) => (c ? { ...c, svg: dim(c.svg, k) } : null);
const litK = (Ls, p) => clamp(0.35 + lum(Ls, p, null) * 0.9, 0.3, 1);

// ================================================================ SET 3: HALLWAY (hallway3), the Fletz by the house door
// Corridor x -0.95..0.95, z -2.5..7.0, ceiling 2.25 (plaster between three beams), stone-flag floor. Left wall: the key
// board (HALL.keyBoard, one hook empty and swinging, o.swing = degrees), a peg rail with coats, boots under them. Right
// wall: the dark doorway to the stairs (z 2.6..3.5) with the first steps going up into the dark. Far end (z 7.0): the
// door to the machine shed with the BROKEN PADLOCK (HALL.padlock) and fresh splinters. Light: day (front-door window
// behind the camera + a small window near the shed door); o.night = 1 -> a lantern on a nail by the key board instead.
export const HALL = {
  Y: 2.25, x0: -0.95, x1: 0.95, z0: -2.5, z1: 7.0, keyBoard: [-0.94, 1.5, 0.9], stairDoor: { x: 0.95, z: [2.6, 3.5], h: 2.0 }, shedDoor: { z: 7.0, x: [-0.48, 0.48], h: 1.95 }, padlock: [0.3, 1.06, 6.955],
  cams: { keys: { C: [-0.3, 1.5, 0.3], T: [-0.95, 1.42, 1.05], f3: 900 }, hall: { C: [0.1, 1.35, -1.6], T: [0.0, 1.15, 7.0], f3: 950 }, door: { C: [-0.1, 1.3, 4.7], T: [0.2, 1.05, 7.0], f3: 950 }, lock: { C: [0.05, 1.15, 5.9], T: [0.3, 1.06, 6.96], f3: 1000 } },
};
export function hallway3(K, t, o = {}) {
  CID = 0;
  const Hh = HALL, { swing = 0, night = 0, extra = [], grade = true } = o, Y = Hh.Y;
  const Ls = night ? [light([-0.7, 1.75, 1.35], { R: 1.8, k: 1.1 }), light([0, 1.6, 7.6], { R: 1.2, k: 0.12, hot: "#dfe4ff", glow: 0 })]
    : [light([0.1, 1.7, -2.9], { R: 3.6, k: 1.25, hot: "#ffe0a8" }), light([-1.4, 1.6, 6.05], { R: 2.4, k: 1.0, hot: "#fff4e0", glow: 0.6 })];
  const S = bin(K); let s = `<rect width="1080" height="1920" fill="#2a2228"/>`;
  // stone flags
  let z = Hh.z0, r = 0;
  while (z < Hh.z1 - 0.01) { const d = Math.min(Hh.z1, z + 0.42 + 0.2 * h2(r, 1)); let x = Hh.x0, c = 0; while (x < Hh.x1 - 0.01) { const e = Math.min(Hh.x1, x + 0.38 + 0.3 * h2(r, c, 2)), P = [[x + 0.012, 0, z + 0.012], [e - 0.012, 0, z + 0.012], [e - 0.012, 0, d - 0.012], [x + 0.012, 0, d - 0.012]], col = mix("#b9ae9a", h2(r, c, 3) < 0.5 ? "#a49580" : "#c9bfae", 0.6 * h2(r, c, 4)); s += faceL(K, Ls, P, [0, 1, 0], col, 9900 + r * 17 + c, { w: 2.4 }); if (h2(r, c, 5) < 0.25) { const cp = cen(P); s += ink3(K, [vadd(cp, [-0.1, 0.001, -0.05]), vadd(cp, [0.02, 0.001, 0.0]), vadd(cp, [0.08, 0.001, 0.09])], { w: 2, col: PAL.red, op: 0.7 }); } x = e; c++; } z = d; r++; }
  s += walls(K, Ls, { x0: Hh.x0, x1: Hh.x1, z0: Hh.z0, z1: Hh.z1, Y }, { wall: "#ebdcc0", dado: 0.85, dadoCol: "#6f7f9a", seed: 9950, plasterO: { cracks: 3, stains: 3, specks: 90 } });
  // lower wall band (whitewash worn grey by boots)
  for (const [O, U, L_, nr] of [[[Hh.x0 + 0.004, 0, Hh.z0], [0, 0, 1], Hh.z1 - Hh.z0, [1, 0, 0]], [[Hh.x1 - 0.004, 0, Hh.z1], [0, 0, -1], Hh.z1 - Hh.z0, [-1, 0, 0]]]) s += faceL(K, Ls, [O, vadd(O, U, L_), vadd(vadd(O, U, L_), [0, 0.32, 0]), vadd(O, [0, 0.32, 0])], nr, "#a89f92", 9960 + nr[0], { w: 2.4 });
  // ceiling: plaster between three beams
  s += litPlane(K, Ls, [[Hh.x0, Y, Hh.z0], [Hh.x1, Y, Hh.z0], [Hh.x1, Y, Hh.z1], [Hh.x0, Y, Hh.z1]], [0, -1, 0], "#e9e2d2", 9970);
  s += plaster3(K, [Hh.x0, Y - 0.003, Hh.z0], [1, 0, 0], [0, 0, 1], Hh.x1 - Hh.x0, Hh.z1 - Hh.z0, 9971, { cracks: 3, stains: 2, specks: 40 });
  for (const bz of [0.2, 2.9, 5.6]) S.add([0, Y - 0.08, bz], boxL(K, Ls, [Hh.x0, Y - 0.18, bz - 0.1], [Hh.x1, Y, bz + 0.1], HK.timber, 9975 + bz * 10, { grain: "bottom" }), 0.4);
  // window near the shed door (left wall)
  s += windowIn(K, Ls, { axis: "x", at: Hh.x0, nrS: 1, a0: 5.75, a1: 6.35, y0: 1.3, y1: 1.8, depth: 0.35, glass: night ? "#5a6090" : "#eef0fa", seed: 9980, t, snowFall: 1, curtain: false });
  // dark doorway to the stairs (right wall): darkness, steps going up inside (clipped to the opening), reveals
  { const D = Hh.stairDoor, op = [[D.x + 0.002, 0, D.z[1]], [D.x + 0.002, 0, D.z[0]], [D.x + 0.002, D.h, D.z[0]], [D.x + 0.002, D.h, D.z[1]]], q = P3(K, op);
    if (q && vdot([-1, 0, 0], vsub(K.C, cen(op))) > 0) { const id = uid("sd"); let st = `<path d="${pth(q)}Z" fill="#1a1418"/>`; for (let k = 0; k < 5; k++) { st += boxL(K, Ls, [D.x + 0.25 + k * 0.26, 0, D.z[0] + 0.02], [D.x + 1.6, 0.2 * (k + 1), D.z[1] - 0.02], mix(HK.plankD, "#1a1418", 0.35 + k * 0.12), 9985 + k); } s += `<clipPath id="${id}"><path d="${pth(q)}Z"/></clipPath><g clip-path="url(#${id})">${st}</g>`;
      const dp = 0.25; s += faceL(K, Ls, [[D.x, 0, D.z[0]], [D.x + dp, 0, D.z[0]], [D.x + dp, D.h, D.z[0]], [D.x, D.h, D.z[0]]], [0, 0, 1], "#d8d0bf", 9990) + faceL(K, Ls, [[D.x, 0, D.z[1]], [D.x + dp, 0, D.z[1]], [D.x + dp, D.h, D.z[1]], [D.x, D.h, D.z[1]]], [0, 0, -1], "#d8d0bf", 9991) + faceL(K, Ls, [[D.x, D.h, D.z[0]], [D.x + dp, D.h, D.z[0]], [D.x + dp, D.h, D.z[1]], [D.x, D.h, D.z[1]]], [0, -1, 0], "#d8d0bf", 9992);
      for (const zz of [D.z[0] - 0.06, D.z[1]]) s += boxL(K, Ls, [D.x - 0.04, 0, zz], [D.x, D.h + 0.06, zz + 0.06], HK.timber, 9993 + zz * 10); s += boxL(K, Ls, [D.x - 0.04, D.h, D.z[0] - 0.06], [D.x, D.h + 0.08, D.z[1] + 0.06], HK.timber, 9996); } }
  // key board + its nail lantern at night
  const kb = decal(K, Hh.keyBoard, [0, 0, 1], [0, -1, 0], 0.00085, () => keyBoard({ swing }), { nr: [1, 0, 0] }); if (kb) S.add(Hh.keyBoard, kb.svg, 0.2);
  if (night) S.card(card(K, [-0.75, 1.78, 1.35], 0.0011, () => lantern({ lit: 1, flick: t, seed: 9997 })), 0);
  // peg rail + coats + a shawl, boots + bucket + broom
  const pr = decal(K, [-0.94, 1.78, 2.4], [0, 0, 1], [0, -1, 0], 0.0011, () => pegRail(3), { nr: [1, 0, 0] }); if (pr) S.add([-0.94, 1.78, 2.4], pr.svg, 0.2);
  [[2.05, HK.loden, { patch: HK.lodenS }], [2.32, HK.wool, {}], [2.62, "#6b5238", { btn: PAL.gold }]].forEach(([zz, c, oo], k) => { const d = decal(K, [-0.9 + k * 0.012, 1.8, zz], [0, 0, 1], [0, -1, 0], 0.0011, () => coatDecal(c, 9800 + k * 40, oo)); if (d) S.add([-0.9, 1.4, zz], d.svg, 0.1 - k * 0.01); });
  [[1.95, HK.timberD], [2.35, "#4a3a34"], [2.75, HK.timberD]].forEach(([zz, c], k) => S.card(card(K, [-0.78, 0, zz], 0.0011, () => bootsCard(9900 + k * 9, c)), 0));
  S.card(card(K, [-0.75, 0, 3.4], 0.001, () => bucketCard()), 0);
  // the shed door at the end: planks, Z brace, hasp + broken padlock with fresh splinters
  { const D = Hh.shedDoor, zz = D.z - 0.02, nb = 6, bw = (D.x[1] - D.x[0]) / nb; let q = "";
    for (let k = 0; k < nb; k++) q += faceL(K, Ls, [[D.x[0] + k * bw, 0.02, zz], [D.x[0] + (k + 1) * bw, 0.02, zz], [D.x[0] + (k + 1) * bw, D.h, zz], [D.x[0] + k * bw, D.h, zz]], [0, 0, -1], mix(HK.timber, HK.plankD, h2(k, 7) * 0.6), 10000 + k, { w: 2.6 });
    q += beam3(K, Ls, [D.x[0] + 0.03, 0.35, zz - 0.03], [D.x[1] - 0.03, 0.35, zz - 0.03], 0.1, 0.04, HK.timber, 10010) + beam3(K, Ls, [D.x[0] + 0.03, 1.6, zz - 0.03], [D.x[1] - 0.03, 1.6, zz - 0.03], 0.1, 0.04, HK.timber, 10016) + beam3(K, Ls, [D.x[0] + 0.08, 0.4, zz - 0.03], [D.x[1] - 0.08, 1.55, zz - 0.03], 0.09, 0.04, HK.timber, 10022);
    for (const xx of [D.x[0] - 0.07, D.x[1]]) q += boxL(K, Ls, [xx, 0, zz - 0.04], [xx + 0.07, D.h + 0.07, zz + 0.02], HK.timberD, 10030 + xx * 10); q += boxL(K, Ls, [D.x[0] - 0.07, D.h, zz - 0.04], [D.x[1] + 0.07, D.h + 0.1, zz + 0.02], HK.timberD, 10033);
    const lk = decal(K, Hh.padlock, [1, 0, 0], [0, -1, 0], 0.0012, () => brokenLock({ swing: o.lockSwing || 0 })); if (lk) q += lk.svg;
    const sp = proj(K, vadd(Hh.padlock, [-0.05, 0, -0.01])); if (sp) q += ticks(sp[0] - 40, sp[1] - 30, 80, 60, 8, { seed: 10040, len: 16, col: "#f2d6a6", op: 1, tw: 4 });
    S.add([0, 1, D.z], q, 0.3); }
  for (const e of extra) S.card(card(K, e.pos, e.mpp || 0.0021, e.build, e.o || {}), e.bias || 0);
  s += S.out();
  if (grade) s += nightGrade(gradeLights(K, Ls), night ? 0.5 : 0.18, uid("ngh"));
  return s;
}

// ================================================================ SET 4: BARN (barn3), the cow barn at night
// x -4..4, z -2..10, the hay-loft floor overhead at y 3.2 (boards on beams, hay hanging through), earth floor with
// straw. Left: three stalls (dividers at BARN.stallZ) with a manger along the wall and three cows (cards, facing the
// wall). Right: hay piles. Far end (z 10): the big two-leaf plank door, o.door 0 (shut) .. 1 (open inward, toward the
// camera); shut, light leaks through the plank seams. Outside: snow, night sky, the forest. o.lantern = world point
// of a lantern outside / coming in (the warm light); o.fgHay = [[x, z], ..] hay piles near the lens ("behind the hay").
export const BARN = {
  Y: 3.2, x0: -3.2, x1: 3.2, z0: -2, z1: 10, door: { x: 1.4, h: 2.9, z: 10 }, stallZ: [3.6, 5.4, 7.2, 9.0], cows: [[-2.3, 4.5], [-2.3, 6.3], [-2.3, 8.1]], hay: [[2.2, 2.6, 0.7], [2.3, 6.0, 0.8], [2.0, 8.6, 0.5]],
  cams: { hay: { C: [0.9, 1.1, 0.2], T: [-0.5, 1.35, 10], f3: 900 }, door: { C: [0.4, 1.4, 5.0], T: [0.0, 1.4, 10], f3: 950 } },
};
export function barn3(K, t, o = {}) {
  CID = 0;
  const Bn = BARN, { door = 0, lantern: lp = null, fgHay = [], extra = [], grade = true, day = 0 } = o, Y = Bn.Y, D = Bn.door, leak = clamp(1 - door / 0.3);   // leak: seam light grows as the leaves close
  const Ls = [light([0, 1.6, 11.5], { R: 3.0, k: day ? 0.85 : 0.2 + 0.3 * door, hot: day ? "#fff4dc" : "#dfe6ff", glow: day ? 0.25 + 0.5 * door : 0.1 + 0.12 * door, gr: 700 })];
  if (lp) Ls.unshift(light(vadd(lp, [0, 0.15, 0]), { R: 2.6, k: 1.2 }));
  else Ls.push(light([-1.2, 2.2, 2.2], { R: 1.6, k: 0.18, glow: 0 }));
  const S = bin(K); let s = "";
  // outside first: night sky, snow, forest, the lantern; the barn front wall leaves only the door hole open
  s += `<linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${day ? HK.skyDawn : HK.skyNight}"/><stop offset="1" stop-color="${day ? HK.skyDawnLo : HK.skyNightLo}"/></linearGradient><rect width="1080" height="1920" fill="url(#bsky)"/>`;
  s += face3(K, [[-80, 0, 10], [80, 0, 10], [80, 0, 200], [-80, 0, 200]], day ? HK.snow : "#575c82", { seed: 10100, line: false });
  for (let i = 0; i < 30; i++) { const x = -6 + h2(i, 4) * 12, zz = 10.5 + h2(i, 5) * 20; s += line3(K, [x, 0, zz], [x + 0.8 + h2(i, 6), 0, zz + 0.05], { seed: 10110 + i, w: 2.2, col: HK.snowD, op: 0.7 }); }
  const fc = HKD.forestCards(K, t, { night: day ? 0 : 1 }).sort((a, b) => b.z - a.z); s += fc.map((c) => c.svg).join("");
  for (let i = 0; i < (day ? 0 : 40); i++) { const p = [-4 + h2(i, 9) * 8, 3.5 - ((t * 0.5 + h2(i, 10) * 3.5) % 3.5), 10.6 + h2(i, 11) * 4], q = proj(K, p); if (q) s += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(clamp(0.02 * K.f3 / toCam(K, p)[2], 1.5, 6))}" fill="#ffffff" opacity="${day ? 0.5 : 0.85}"/>`; }
  if (lp && lp[2] > D.z) { const c = card(K, lp, 0.0011, () => lantern({ lit: 1, flick: t, seed: 10120 })); if (c) s += c.svg; }
  // floor: earth with straw
  s += litPlane(K, Ls, [[Bn.x0, 0, Bn.z0], [Bn.x1, 0, Bn.z0], [Bn.x1, 0, Bn.z1], [Bn.x0, 0, Bn.z1]], [0, 1, 0], "#7a6450", 10130, { line: false });
  { let d = ""; for (let i = 0; i < 260; i++) { const x = Bn.x0 + h2(i, 1, 7) * 8, zz = Bn.z0 + h2(i, 2, 7) * 12, a = h2(i, 3, 7) * PI, L = 0.12 + 0.1 * h2(i, 4, 7), A = [x, 0.003, zz], B_ = [x + Math.cos(a) * L, 0.003, zz + Math.sin(a) * L]; if (toCam(K, A)[2] > 0.4 && toCam(K, B_)[2] > 0.4) { const p = proj(K, A), q = proj(K, B_); d += `M${n(p[0])},${n(p[1])}L${n(q[0])},${n(q[1])}`; } } s += `<path d="${d}" stroke="${HK.hayS}" stroke-width="2.4" stroke-linecap="round" opacity="0.8" fill="none"/>`; }
  s += face3(K, [[-1.5, 0.004, 2.0], [-1.2, 0.004, 2.0], [-1.2, 0.004, 9.6], [-1.5, 0.004, 9.6]], "#3e3026", { seed: 10131, w: 2.4 });   // the dung gutter
  // walls: dark vertical boards; the front wall (z 10) with the door hole
  const wc = HK.timberD, wl = (P, nr, sd) => litPlane(K, Ls, P, nr, wc, sd);
  s += wl([[Bn.x0, 0, Bn.z0], [Bn.x0, 0, Bn.z1], [Bn.x0, Y, Bn.z1], [Bn.x0, Y, Bn.z0]], [1, 0, 0], 10140) + wl([[Bn.x1, 0, Bn.z1], [Bn.x1, 0, Bn.z0], [Bn.x1, Y, Bn.z0], [Bn.x1, Y, Bn.z1]], [-1, 0, 0], 10141) + wl([[Bn.x1, 0, Bn.z0], [Bn.x0, 0, Bn.z0], [Bn.x0, Y, Bn.z0], [Bn.x1, Y, Bn.z0]], [0, 0, 1], 10142);
  s += wl([[Bn.x0, 0, D.z], [-D.x, 0, D.z], [-D.x, Y, D.z], [Bn.x0, Y, D.z]], [0, 0, -1], 10143) + wl([[D.x, 0, D.z], [Bn.x1, 0, D.z], [Bn.x1, Y, D.z], [D.x, Y, D.z]], [0, 0, -1], 10144) + wl([[-D.x, D.h, D.z], [D.x, D.h, D.z], [D.x, Y, D.z], [-D.x, Y, D.z]], [0, 0, -1], 10145);
  for (let x = Bn.x0 + 0.3; x < Bn.x1; x += 0.3) if (Math.abs(x) > D.x) s += ink3(K, [[x, 0.02, D.z - 0.005], [x, Y - 0.02, D.z - 0.005]], { w: 2, col: "#2a1e1a", op: 0.8 });
  for (let zz = Bn.z0 + 0.3; zz < Bn.z1; zz += 0.3) for (const xx of [Bn.x0 + 0.005, Bn.x1 - 0.005]) s += ink3(K, [[xx, 0.02, zz], [xx, Y - 0.02, zz]], { w: 2, col: "#2a1e1a", op: 0.8 });
  // loft floor overhead + beams + a centre post row; hay wisps hanging through the gaps
  s += boards3(K, Ls, { x0: Bn.x0, x1: Bn.x1, z0: Bn.z0, z1: Bn.z1, y: Y, w: 0.22, ax: "z", col: HK.plankD, colD: HK.timberD, seed: 10150, seg: 0.6, gap: 0.012, gapCol: "#120e14", knots: false });
  for (const bz of [0.6, 3.3, 6.0, 8.7]) S.add([0, Y - 0.12, bz], boxL(K, Ls, [Bn.x0, Y - 0.24, bz - 0.12], [Bn.x1, Y, bz + 0.12], HK.timber, 10160 + bz * 10), 0.5);
  for (const bz of [3.3, 6.0, 8.7]) S.add([0.5, 1.5, bz], boxL(K, Ls, [0.42, 0, bz - 0.09], [0.6, Y - 0.24, bz + 0.09], HK.timber, 10170 + bz * 10, { grain: true }), 0);
  for (let i = 0; i < 24; i++) { const x = Bn.x0 + 0.22 * Math.round(h2(i, 1, 3) * 36), zz = Bn.z0 + h2(i, 2, 3) * 11; S.add([x, Y - 0.2, zz], ink3(K, [[x, Y, zz], [x + 0.02, Y - 0.12, zz + 0.03], [x - 0.01, Y - 0.25 - 0.15 * h2(i, 3), zz + 0.05]], { w: 4, col: HK.hayS }) + ink3(K, [[x + 0.03, Y, zz + 0.02], [x + 0.05, Y - 0.18, zz]], { w: 3, col: HK.hay }), 0.1); }
  // stalls: manger, dividers with posts, cows
  S.add([-2.95, 0.6, 6.3], boxL(K, Ls, [Bn.x0, 0, 3.0], [-2.7, 0.55, 9.6], "#6a5a4a", 10180) + boxL(K, Ls, [-2.75, 0.55, 3.0], [-2.68, 0.85, 9.6], HK.timber, 10181), 0.3);
  for (const zz of Bn.stallZ) { S.add([-3.0, 0.7, zz], boxL(K, Ls, [-2.7, 0.0, zz - 0.03], [-1.65, 1.25, zz + 0.03], HK.timber, 10190 + zz * 10, { grain: "front" }) + boxL(K, Ls, [-1.7, 0, zz - 0.07], [-1.56, 1.6, zz + 0.07], HK.timberD, 10195 + zz * 10), 0); }
  Bn.cows.forEach(([x, zz], k) => S.card(dimCard(card(K, [x, 0, zz], 0.0021, () => cow({ seed: 3800 + k * 30, chew: t + k, look: k - 1 }), { flip: -1 }), litK(Ls, [x, 1, zz])), 0));
  // hay piles, a pitchfork, milking stool + bucket
  Bn.hay.forEach(([x, zz, sc], k) => S.card(dimCard(card(K, [x, 0, zz], 0.0026 * (sc || 1), () => hayPile({ seed: 7500 + k * 30 })), litK(Ls, [x, 0.8, zz])), 0));
  S.card(dimCard(card(K, [1.2, 0, 4.4], 0.0013, () => forkCard(), { r: 8 }), litK(Ls, [1.2, 1, 4.4])), 0);
  S.card(dimCard(card(K, [-1.0, 0, 3.0], 0.001, () => stoolCard()), litK(Ls, [-1.0, 0.5, 3.0])), 0); S.card(dimCard(card(K, [-0.8, 0, 3.4], 0.001, () => bucketCard(10200)), litK(Ls, [-0.8, 0.5, 3.4])), 0);
  // the door leaves: hinged at x = +-1.6, swing inward by `door`; shut, the seams leak snow light
  for (const sd of [-1, 1]) {
    const a = door * 1.7, hx = sd * D.x, fx = hx - sd * Math.cos(a) * D.x, fz = D.z - 0.02 - Math.sin(a) * D.x, P = [[hx, 0.02, D.z - 0.02], [fx, 0.02, fz], [fx, D.h, fz], [hx, D.h, D.z - 0.02]];
    let nr = vnorm(vcross(vsub(P[1], P[0]), [0, 1, 0])); if (vdot(nr, vsub(K.C, cen(P))) < 0) nr = nr.map((v) => -v);
    let q = ""; const at = (u, y) => [lerp(hx, fx, u), y, lerp(D.z - 0.02, fz, u) + nr[2] * 0.02], NP = 6;
    for (let k = 0; k < NP; k++) { const u0 = k / NP + 0.012 + 0.006 * h2(k, sd, 9), u1 = (k + 1) / NP - 0.012 - 0.006 * h2(k, sd, 8), PP = [at(u0, 0.02), at(u1, 0.02), at(u1, D.h), at(u0, D.h)]; q += face3(K, PP, tone(Ls, mix(HK.timber, PAL.rust, 0.14 + 0.1 * h2(k, sd, 7)), PP, nr), { seed: 10210 + sd * 7 + k, w: 3 }); }
    q += ink3(K, [at(0.05, 0.4), at(0.95, 0.4)], { w: 12, col: HK.timberD }) + ink3(K, [at(0.05, 2.6), at(0.95, 2.6)], { w: 12, col: HK.timberD }) + ink3(K, [at(0.08, 0.45), at(0.92, 2.55)], { w: 11, col: HK.timberD });
    S.add([lerp(hx, fx, 0.5), 1.5, lerp(D.z, fz, 0.5)], q, -0.1);
  }
  if (leak > 0.01) S.add([0, 0.01, D.z], ink3(K, [[-D.x, 0.015, D.z - 0.03], [D.x, 0.015, D.z - 0.03]], { w: 2.4 * leak + 0.6, col: "#c8d0f0", op: 0.5 * leak }) + ink3(K, [[0, 0.05, D.z - 0.03], [0, D.h - 0.05, D.z - 0.03]], { w: 2.4 * leak + 0.6, col: "#c8d0f0", op: 0.5 * leak }), -0.2);
  if (lp && lp[2] <= D.z) S.card(card(K, lp, 0.0011, () => lantern({ lit: 1, flick: t, seed: 10120 })), -0.05);
  for (const [x, zz, sc] of fgHay) S.card(dimCard(card(K, [x, 0, zz], 0.0026 * (sc || 1), () => hayPile({ seed: 7600 + Math.round(x * 10) })), litK(Ls, [x, 0.8, zz])), 0);
  for (const e of extra) S.card(e.dark === false ? card(K, e.pos, e.mpp || 0.0021, e.build, e.o || {}) : dimCard(card(K, e.pos, e.mpp || 0.0021, e.build, e.o || {}), e.k ?? litK(Ls, vadd(e.pos, [0, 1, 0]))), e.bias || 0);
  s += S.out();
  if (grade) s += nightGrade(gradeLights(K, Ls), o.night ?? (day ? 0.14 : 0.55), uid("ngb"));
  return s;
}

// ================================================================ shed + loft props
const sawCard = (seed = 8800) => poly(pp(-300, 0, 260, -10, 300, 60, -300, 70), "#b9bcc8", { seed, w: 3 }) + dashRow(pp(-296, 68, 296, 58), { seed: seed + 1, gap: 12, len: 10, ang: 0.8, col: PAL.ink, op: 0.9 }) + shape(pp(-420, -40, -300, -40, -290, 90, -420, 100), HK.lampWood, { seed: seed + 2, w: 3 }) + shape(ell(-370, 30, 26, 30, 8), "#4a3a34", { seed: seed + 3, w: 2 });
const scytheCard = (seed = 8810) => tube(pp(0, 0, 40, -600, 90, -1200), [30, 26, 24], HK.lampWood, { seed, w: 3 }) + shape(pp(90, -1200, -500, -1150, -700, -1040, -480, -1110, 80, -1160), "#b9bcc8", { seed: seed + 1, w: 3 }) + tube(pp(30, -500, -60, -520, -70, -470), [18, 16, 14], HK.lampWood, { seed: seed + 2, w: 2.4 });
const wrenchCard = (seed = 8820) => tube(pp(0, 0, 0, -260), [26, 22], "#8a8e9a", { seed, w: 2.6 }) + shape(pp(-40, -260, 40, -260, 50, -320, 20, -330, 18, -296, -18, -296, -20, -330, -50, -320), "#8a8e9a", { seed: seed + 1, w: 2.6 });
const coilCard = (seed = 8830) => { let s = ""; for (let k = 0; k < 5; k++) s += shape(ell(0, 0, 120 - k * 6, 140 - k * 6, 18), "none", { seed: seed + k, w: 7, col: k % 2 ? "#c9a46a" : "#a8844e" }); return s + shape(ell(0, -150, 12, 12, 6), HK.iron, { line: false }); };
const canCard = (seed = 8840, col = "#b6463a") => shape(pp(-60, 0, -60, -160, -30, -190, 30, -190, 60, -160, 60, 0), col, { seed, w: 3 }) + tube(pp(30, -190, 60, -240, 110, -260), [16, 12, 8], col, { seed: seed + 1, w: 2.4 }) + ink(pp(-60, -120, 60, -120), { seed: seed + 2, w: 3, col: PAL.cream, op: 0.8 });
const wheelDecal = (r, spokes, seed, col = "#5a5560") => { let s = shape(ell(0, 0, r, r, 28), "none", { seed, w: r * 0.16, col }) + shape(ell(0, 0, r * 0.16, r * 0.16, 10), col, { seed: seed + 1, w: 2.4 }); for (let k = 0; k < spokes; k++) { const a = k / spokes * 2 * PI + 0.3; s += ink(pp(Math.cos(a) * r * 0.15, Math.sin(a) * r * 0.15, Math.cos(a) * r * 0.92, Math.sin(a) * r * 0.92), { seed: seed + 2 + k, w: r * 0.07, col }); } return s + shape(ell(0, 0, r * 1.04, r * 1.04, 28), "none", { seed: seed + 20, w: 3 }); };
const finsDecal = (seed = 8850) => { let s = ""; for (let k = 0; k < 9; k++) s += ink(pp(-160, -120 + k * 30, 160, -120 + k * 30), { seed: seed + k, w: 4, col: "#3a4440" }); return s + shape(pp(-60, -170, 60, -170, 60, -140, -60, -140), PAL.gold, { seed: seed + 20, w: 2 }); };

// ================================================================ SET 5a: MACHINE SHED (shed3) with the loft overhead
// x -3..3, z -2..5, roof boards at 4.0 (dark). The LOFT floor covers z 1.4..5 at y 2.6 (underside; top 2.8), its open
// edge (SHED.loftEdge, z 1.4) with straw hanging over into the dark; a ladder leans from the floor up to that edge.
// Right wall: the workbench (top 0.88) with the motor (SHED.motor) and its pulley, tools on the wall over it. Left wall:
// the open door (SHED.door) with daylight and snow outside, a patch of light on the floor. Under the loft: the feed
// cutter with its big flywheel. o.mechanic = { pos, back, e, arms } or false; o.loftHollow 0..1 shows a hollow in the
// loft straw (seen when the camera cranes over the edge); extra = cards.
export const SHED = {
  x0: -3, x1: 3, z0: -2, z1: 5, Yr: 5.0, loft: { z0: 1.4, y: 2.6, top: 2.8 }, loftEdge: [0, 2.8, 1.4], door: { x: -3, z: [-1.65, -0.35], h: 2.1 },
  bench: { x0: 2.05, x1: 2.95, z0: -1.6, z1: 0.9, y: 0.88 }, motor: [2.42, 0.88, -0.8], mechanic: [1.55, 0, -0.75], ladder: { foot: [-1.35, 0, 0.45], top: [-1.35, 2.95, 1.42] },
  cams: { hands: { C: [0.55, 1.35, -1.9], T: [2.4, 1.05, -0.55], f3: 950 }, door: { C: [2.35, 1.4, 1.3], T: [-1.3, 1.0, -1.3], f3: 900 }, crane: { C: [0.7, 1.9, -1.2], T: [0.6, 2.9, 2.4], f3: 900 }, over: { C: [0.3, 3.1, 0.4], T: [0.2, 2.9, 4.5], f3: 900 }, ladder: { C: [-1.35, 2.4, 0.15], T: [-1.3, 3.05, 3.0], f3: 900 } },
};
function strawSurface(K, Ls, o) {   // a straw height field (loft floors): mesh + straw strokes; o.hollows = [{x, z, a, d}]
  const { x0, x1, z0, z1, y0 = 0, cell = 0.2, mounds = [], hollows = [], hk = 1, cap = null, hole = null, seed = 7000, dark = 0 } = o;
  const nu = Math.round((x1 - x0) / cell), nv = Math.round((z1 - z0) / cell);
  const hol = (x, z) => { let d = 0, inn = 0; for (const H of hollows) { const c = Math.cos(H.a || 0), s_ = Math.sin(H.a || 0), u = (x - H.x) * c + (z - H.z) * s_, v = -(x - H.x) * s_ + (z - H.z) * c, hl = H.l || 0.95, hw_ = H.w || 0.3, body = 1 - (u / hl) ** 2 - (v / hw_) ** 2, head = H.l ? -1 : 1 - ((u + 0.95) / 0.2) ** 2 - (v / 0.17) ** 2, m = Math.max(clamp(body * 2.2), clamp(head * 2)); d += (H.d ?? 0.3) * hk * m; inn = Math.max(inn, m * hk); d -= 0.05 * hk * Math.exp(-(((Math.sqrt(Math.max(0, -body + 1)) - 1) / 0.12) ** 2)); } return [d, inn]; };
  const ht = (x, z) => { let h = 0.12 + 0.03 * Math.sin(x * 2.1 + z * 1.7) + 0.012 * Math.sin(x * 5.7 - z * 4.1); for (const [mx, mz, mh, mr] of mounds) h += mh * Math.exp(-(((x - mx) ** 2 + (z - mz) ** 2) / (mr * mr))); h -= hol(x, z)[0]; if (cap) h = Math.min(h, cap(x, z)); if (hole && x > hole[0] - 0.1 && x < hole[1] + 0.1 && z > hole[2] - 0.1 && z < hole[3] + 0.1) h = 0.01; return y0 + Math.max(0.02, h); };
  const surf = mesh3(K, Ls, nu, nv, (i, j) => { const x = x0 + i * cell, z = z0 + j * cell; return [x, ht(x, z), z]; }, (i, j) => {
    const x = x0 + (i + 0.5) * cell, z = z0 + (j + 0.5) * cell; if (hole && x > hole[0] && x < hole[1] && z > hole[2] && z < hole[3]) return null;
    const inn = hol(x, z)[1], v = 0.5 + 0.5 * Math.sin(x * 1.3 + z * 0.9) * Math.sin(x * 0.7 - z * 1.7); return mix(mix(HK.hay, HK.hayS, 0.35 * v), inn > 0.15 ? "#5a3c1a" : ROOMD, inn > 0.15 ? 0.25 + 0.4 * inn : dark);
  }, { outline: false, quadExtra: (i, j, P, nr, col) => { if (h2(i, j, seed + 3) > 0.7) return ""; const c = cen(P), a = h2(i, j, seed + 4) * PI, L = 0.09 + 0.08 * h2(i, j, seed + 5), x = c[0], z = c[2], inn = hol(x, z)[1], aa = inn > 0.3 ? (hollows[0]?.a || 0) : a; return ink3(K, [vadd(c, [-Math.cos(aa) * L, 0.01, -Math.sin(aa) * L]), vadd(c, [Math.cos(aa) * L, 0.012, Math.sin(aa) * L])], { w: 2.4, col: inn > 0.3 ? "#4a3216" : h2(i, j, seed + 6) < 0.5 ? "#fbe39a" : HK.hayD, op: 0.9, taper: 0.4 }); } }).svg;
  // each hollow as a clean pressed shape on the surface: dark dent + shadowed inner edge + inked rim + flattened straw
  let hs = "";
  if (hk > 0.05) hollows.forEach((H, k) => {
    const c = Math.cos(H.a || 0), s_ = Math.sin(H.a || 0), W2 = (u, v) => [H.x + u * c - v * s_, H.z + u * s_ + v * c], outline = (cu, ru, rv) => { const pts = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI, [x, z] = W2(cu + Math.cos(a) * ru, Math.sin(a) * rv * (1 + 0.12 * Math.cos(a))); pts.push([x, ht(x, z) + 0.012, z]); } return pts; };
    if (toCam(K, [H.x, 0.3, H.z])[2] < 0.4) return;
    const base = tone(Ls, mix(HK.hayS, "#4a2c10", 0.6), [H.x, ht(H.x, H.z), H.z], [0, 1, 0]);
    hs += `<g opacity="${n(clamp(hk * 1.3))}">`;
    for (const [cu, ru, rv, sd] of [[0.08, 0.86, 0.29, 0], [-1.0, 0.17, 0.15, 1]]) { const o1 = P3(K, outline(cu, ru, rv)), o2 = P3(K, outline(cu + ru * 0.08, ru * 0.75, rv * 0.7)); if (o1) hs += shape(o1, base, { seed: seed + 50 + k * 3 + sd, w: 3.2 }) + (o2 ? shape(o2, mix(base, "#2a1808", 0.45), { line: false }) : ""); }
    for (let r = -2; r <= 2; r++) { const A = W2(-0.75, r * 0.09), B = W2(0.75, r * 0.09); hs += ink3(K, [[A[0], ht(A[0], A[1]) + 0.015, A[1]], [B[0], ht(B[0], B[1]) + 0.015, B[1]]], { w: 2.2, col: "#2e1e0c", op: 0.6, taper: 0.3 }); }
    const hd = W2(-1.0, 0); hs += ink3(K, [[hd[0] - 0.08, ht(hd[0], hd[1]) + 0.015, hd[1]], [hd[0] + 0.08, ht(hd[0], hd[1]) + 0.015, hd[1] + 0.02]], { w: 2.2, col: "#2e1e0c", op: 0.6 }) + `</g>`;
  });
  return surf + hs;
}
export function shed3(K, t, o = {}) {
  CID = 0;
  const Sh = SHED, { mechanic = {}, extra = [], loftHollow = 0, grade = true } = o, L = Sh.loft;
  const Ls = [light([-3.7, 1.3, -1.0], { R: 3.1, k: 1.45, hot: "#fff0d6", glow: 0.7, gr: 650 }), light([0.5, 3.2, 3.5], { R: 1, k: 0.04, glow: 0 })];
  if (o.lamp) Ls.push(light(o.lamp.pos, { R: 3.4, k: o.lamp.k ?? 1.3, hot: "#ffcf7a", gr: 700 }));   // a lantern in the loft (the gendarme's)
  const S = bin(K); let s = `<rect width="1080" height="1920" fill="#241c22"/>`, deckBelow = "";
  s += litPlane(K, Ls, [[Sh.x0, 0, Sh.z0], [Sh.x1, 0, Sh.z0], [Sh.x1, 0, Sh.z1], [Sh.x0, 0, Sh.z1]], [0, 1, 0], "#8e7a64", 10300, { line: false });
  s += plaster3(K, [Sh.x0, 0.003, Sh.z0], [1, 0, 0], [0, 0, 1], 6, 7, 10301, { cracks: 4, stains: 5, specks: 120, col: "#8e7a64" });
  // the light patch from the door on the floor
  { const P = [[Sh.x0, 0.004, Sh.door.z[0]], [Sh.x0, 0.004, Sh.door.z[1]], [-1.15, 0.004, Sh.door.z[1] + 0.55], [-1.15, 0.004, Sh.door.z[0] + 0.3]], q = P3(K, P); if (q) s += `<path d="${pth(q)}Z" fill="#fff4dc" opacity="0.38"/>`; }
  // walls: timber boards
  const wc = "#8a5a3e", wl = (P, nr, sd) => litPlane(K, Ls, P, nr, wc, sd), Y = Sh.Yr;
  s += wl([[Sh.x0, 0, Sh.z0], [Sh.x0, 0, Sh.z1], [Sh.x0, Y, Sh.z1], [Sh.x0, Y, Sh.z0]], [1, 0, 0], 10310) + wl([[Sh.x1, 0, Sh.z1], [Sh.x1, 0, Sh.z0], [Sh.x1, Y, Sh.z0], [Sh.x1, Y, Sh.z1]], [-1, 0, 0], 10311) + wl([[Sh.x0, 0, Sh.z1], [Sh.x1, 0, Sh.z1], [Sh.x1, Y, Sh.z1], [Sh.x0, Y, Sh.z1]], [0, 0, -1], 10312) + wl([[Sh.x1, 0, Sh.z0], [Sh.x0, 0, Sh.z0], [Sh.x0, Y, Sh.z0], [Sh.x1, Y, Sh.z0]], [0, 0, 1], 10313);
  for (let a = 0.28; a < 7; a += 0.28) { for (const xx of [Sh.x0 + 0.005, Sh.x1 - 0.005]) { const zz = Sh.z0 + a; if (zz < Sh.z1 && !(xx < 0 && zz > Sh.door.z[0] && zz < Sh.door.z[1])) s += ink3(K, [[xx, 0.02, zz], [xx, Y - 0.02, zz]], { w: 2, col: "#4a2e22", op: 0.8 }); } }
  for (let a = 0.28; a < 6; a += 0.28) for (const zz of [Sh.z0 + 0.005, Sh.z1 - 0.005]) s += ink3(K, [[Sh.x0 + a, 0.02, zz], [Sh.x0 + a, Y - 0.02, zz]], { w: 2, col: "#4a2e22", op: 0.8 });
  // the door hole: daylight and snow outside, reveals
  { const D = Sh.door, P = [[D.x + 0.003, 0, D.z[0]], [D.x + 0.003, 0, D.z[1]], [D.x + 0.003, D.h, D.z[1]], [D.x + 0.003, D.h, D.z[0]]], q = P3(K, P);
    if (q && vdot([1, 0, 0], vsub(K.C, cen(P))) > 0) { const id = uid("dr"), hz = P3(K, [[D.x - 3, 0.6, D.z[0] - 3], [D.x - 3, 0.6, D.z[1] + 3], [D.x - 3, 0.62, D.z[1] + 3], [D.x - 3, 0.62, D.z[0] - 3]]); let o_ = `<rect x="-2000" y="-2000" width="5080" height="6000" fill="#dfe3f4"/>`; const gnd = P3(K, [[D.x - 0.01, 0.05, D.z[0] - 4], [D.x - 0.01, 0.05, D.z[1] + 4], [D.x - 8, 0.05, D.z[1] + 8], [D.x - 8, 0.05, D.z[0] - 8]]); if (gnd) o_ += `<path d="${pth(gnd)}Z" fill="#f7f6fc"/>`; for (let i = 0; i < 6; i++) { const tp = proj(K, [D.x - 6 - h2(i, 1) * 4, 0, D.z[0] - 2 + h2(i, 2) * 5]); if (tp) { const k = 1000 / Math.max(1, toCam(K, [D.x - 8, 0, 0])[2]); o_ += shape(pp(tp[0] - 80 * k * 0.2, tp[1], tp[0], tp[1] - 600 * k * 0.2, tp[0] + 80 * k * 0.2, tp[1]), "#9aa3c4", { seed: 10320 + i, w: 2 }); } } s += `<clipPath id="${id}"><path d="${pth(q)}Z"/></clipPath><g clip-path="url(#${id})">${o_}</g>` + poly(q, "none", { seed: 10321, w: 3.6 }); void hz;
      s += faceL(K, Ls, [[D.x, 0, D.z[0]], [D.x - 0.2, 0, D.z[0]], [D.x - 0.2, D.h, D.z[0]], [D.x, D.h, D.z[0]]], [0, 0, 1], wc, 10322) + faceL(K, Ls, [[D.x, 0, D.z[1]], [D.x - 0.2, 0, D.z[1]], [D.x - 0.2, D.h, D.z[1]], [D.x, D.h, D.z[1]]], [0, 0, -1], wc, 10323) + faceL(K, Ls, [[D.x, D.h, D.z[0]], [D.x - 0.2, D.h, D.z[0]], [D.x - 0.2, D.h, D.z[1]], [D.x, D.h, D.z[1]]], [0, -1, 0], wc, 10324); } }
  // high roof boards (dark) + rafters, the loft floor underside, joists, edge beam, straw over the edge
  s += boards3(K, Ls, { x0: Sh.x0, x1: Sh.x1, z0: Sh.z0, z1: Sh.z1, y: Y, w: 0.24, ax: "x", col: "#5e3c2c", colD: "#4a2e24", seed: 10330, seg: 0.8, knots: false });
  { const deck = boards3(K, Ls, { x0: Sh.x0, x1: Sh.x1, z0: L.z0, z1: Sh.z1, y: L.y, w: 0.2, ax: "x", col: HK.plankD, colD: HK.timberD, seed: 10340, seg: 0.5, knots: false }); if (K.C[1] < L.y) deckBelow = deck; else s += deck; }   // seen from below the deck is an opaque lid: it hides everything standing on it (drawn just in front of the far loft)
  for (const x of [-2.2, -0.9, 0.4, 1.7]) S.add([x, L.y - 0.08, 3.2], boxL(K, Ls, [x - 0.07, L.y - 0.18, L.z0], [x + 0.07, L.y, Sh.z1], HK.timber, 10350 + x * 10), 0.3);
  S.add([0, L.y, L.z0], boxL(K, Ls, [Sh.x0, L.y - 0.22, L.z0 - 0.1], [Sh.x1, L.top, L.z0 + 0.04], HK.timber, 10360, { grain: "front" }), -0.1);
  if (K.C[1] > L.top - 0.65) S.add([0, L.top + 0.2, 3.2], strawSurface(K, Ls, { x0: Sh.x0, x1: Sh.x1, z0: L.z0, z1: Sh.z1, y0: L.top, cell: 0.22, mounds: [[-1.6, 3.4, 0.5, 1.0], [1.4, 4.2, 0.6, 1.1]], hollows: [{ x: 0.6, z: 3.0, a: 0.15, d: 0.28 }], hk: loftHollow, seed: 10370, dark: 0.35 }), 0.6);
  { let q = ""; for (let i = 0; i < 110; i++) { const x = Sh.x0 + 0.1 + h2(i, 1, 9) * 5.8, len = 0.2 + 0.7 * h2(i, 2, 9) ** 1.5, z0_ = L.z0 - 0.1; q += ink3(K, [[x, L.top + 0.06, z0_ + 0.06], [x + 0.02, L.top - 0.02, z0_ - 0.03], [x + 0.08 * (h2(i, 3, 9) - 0.5), L.top - len * 0.6, z0_ - 0.07], [x + 0.14 * (h2(i, 4, 9) - 0.5), L.top - len, z0_ - 0.06]], { w: 6 + 6 * h2(i, 5, 9), col: h2(i, 6, 9) < 0.45 ? "#5a3e1a" : h2(i, 6, 9) < 0.8 ? HK.hayD : HK.hayS, taper: 0.3 }); } S.add([0, L.top - 0.15, L.z0 - 0.12], q, -0.15); }
  // ladder
  { const A = Sh.ladder.foot, B = Sh.ladder.top; let q = ""; for (const dx of [-0.22, 0.22]) q += beam3(K, Ls, vadd(A, [dx, 0, 0]), vadd(B, [dx, 0, 0]), 0.06, 0.08, HK.timber, 10380 + dx * 10); for (let k = 1; k < 10; k++) { const p = vadd(A, vsub(B, A), k / 10); q += beam3(K, Ls, vadd(p, [-0.22, 0, 0]), vadd(p, [0.22, 0, 0]), 0.035, 0.035, HK.plank, 10390 + k); } S.add(vadd(A, vsub(B, A), 0.5), q, 0); }
  // the bench, the motor, pulley + belt, tools on the wall, cans on a shelf
  const Bc = Sh.bench;
  S.add([2.5, 0.5, -0.35], boxL(K, Ls, [Bc.x0, Bc.y - 0.07, Bc.z0], [Bc.x1, Bc.y, Bc.z1], HK.plank, 10400, { grain: "top" }) + [[Bc.x0 + 0.05, Bc.z0 + 0.05], [Bc.x0 + 0.05, Bc.z1 - 0.12], [Bc.x1 - 0.12, Bc.z0 + 0.05], [Bc.x1 - 0.12, Bc.z1 - 0.12]].map(([x, z], k) => boxL(K, Ls, [x, 0, z], [x + 0.07, Bc.y - 0.07, z + 0.07], HK.timberD, 10401 + k)).join("") + boxL(K, Ls, [Bc.x0 + 0.05, 0.22, Bc.z0 + 0.05], [Bc.x1 - 0.05, 0.26, Bc.z1 - 0.05], HK.plankD, 10406) + boxL(K, Ls, [Bc.x0 + 0.15, 0.26, -1.2], [Bc.x0 + 0.6, 0.55, -0.6], "#9a7a50", 10407), 0.2);
  const M = Sh.motor;
  S.add(vadd(M, [0, 0.2, 0]), (() => { let q = boxL(K, Ls, [M[0] - 0.3, M[1], M[2] - 0.3], [M[0] + 0.3, M[1] + 0.05, M[2] + 0.3], HK.iron, 10410) + boxL(K, Ls, [M[0] - 0.24, M[1] + 0.05, M[2] - 0.24], [M[0] + 0.24, M[1] + 0.4, M[2] + 0.24], "#5d7366", 10411) + boxL(K, Ls, [M[0] - 0.2, M[1] + 0.4, M[2] - 0.18], [M[0] + 0.2, M[1] + 0.46, M[2] + 0.18], "#4b5e54", 10412);
    const fd = decal(K, [M[0] - 0.243, M[1] + 0.23, M[2]], [0, 0, -1], [0, -1, 0], 0.0007, () => finsDecal(), { nr: [-1, 0, 0] }); if (fd) q += fd.svg;
    const pw = decal(K, [M[0] - 0.02, M[1] + 0.23, M[2] - 0.26], [-1, 0, 0], [0, -1, 0], 0.0006, () => wheelDecal(170, 6, 10413, "#3a3a44"), { minZ: 0.3 }); if (pw) q += pw.svg;
    q += ink3(K, [[M[0] - 0.12, M[1] + 0.33, M[2] - 0.27], [M[0] - 0.2, M[1] + 0.05, M[2] - 0.3], [M[0] - 0.16, 0.1, M[2] - 0.28]], { w: 4, col: "#2a2226" }) + ink3(K, [[M[0] + 0.08, M[1] + 0.13, M[2] - 0.27], [M[0] + 0.1, M[1] - 0.25, M[2] - 0.3], [M[0] + 0.1, 0.1, M[2] - 0.28]], { w: 4, col: "#2a2226" });   // belts drop along the bench side to the floor, never across the room
    S.card(card(K, [Bc.x0 + 0.2, Bc.y, 0.4], 0.0008, () => canCard()), -0.02); S.card(card(K, [Bc.x0 + 0.35, Bc.y, -1.35], 0.0006, () => wrenchCard(), { r: 70 }), -0.02);
    return q; })(), 0);
  [[sawCard, [Sh.x1 - 0.01, 1.55, -1.2], 0.001], [wrenchCard, [Sh.x1 - 0.01, 1.6, -0.55], 0.0011], [coilCard, [Sh.x1 - 0.01, 1.7, 0.2], 0.0011], [scytheCard, [Sh.x0 + 0.01, 2.6, 2.0], 0.0012]].forEach(([f, p, m], k) => { const d = decal(K, p, p[0] > 0 ? [0, 0, -1] : [0, 0, 1], [0, -1, 0], m, () => f(), { nr: [p[0] > 0 ? -1 : 1, 0, 0] }); if (d) S.add(p, d.svg, 0.15); });
  S.add([Sh.x1 - 0.15, 1.9, -0.4], boxL(K, Ls, [Sh.x1 - 0.25, 1.95, -1.4], [Sh.x1, 1.99, 0.6], HK.plank, 10420), 0.1);
  [[-1.2, "#b6463a"], [-0.85, "#5873dc"], [-0.4, "#6a7a5a"], [0.25, "#b6463a"]].forEach(([z, c], k) => S.card(card(K, [Sh.x1 - 0.13, 1.99, z], 0.0007, () => canCard(10430 + k, c)), -0.02));
  // the feed cutter under the loft: trough on legs + its big flywheel
  S.add([0.95, 0.6, 2.5], boxL(K, Ls, [0.2, 0.7, 2.25], [1.6, 0.98, 2.75], HK.plank, 10440, { grain: "front" }) + [[0.25, 2.3], [1.5, 2.3], [0.25, 2.62], [1.5, 2.62]].map(([x, z], k) => boxL(K, Ls, [x, 0, z], [x + 0.08, 0.7, z + 0.08], HK.timberD, 10441 + k)).join("") + (decal(K, [1.66, 0.95, 2.5], [0, 0, -1], [0, -1, 0], 0.0012, () => wheelDecal(330, 8, 10446)) || { svg: "" }).svg, 0);
  // the mechanic
  if (mechanic) { const mp = mechanic.pos || Sh.mechanic; S.card(card(K, mp, 0.0021, () => HKD.mechanic({ back: mechanic.back, handTool: mechanic.handTool, arms: mechanic.arms || ["reach", "hold"], e: { mouth: "o", look: [0.6, 0.3], ...(mechanic.e || {}) } }), { flip: mechanic.flip || 1 }), 0); }
  let loftKey = toCam(K, [0, L.top + 0.2, 3.2])[2] + 0.6;
  for (const e of extra) { const c = card(K, e.pos, e.mpp || 0.0021, e.build, e.o || {}); S.card(c, e.bias || 0); if (c && e.pos[1] >= L.y) loftKey = Math.min(loftKey, c.z + (e.bias || 0)); }
  if (deckBelow) S.put(loftKey - 0.05, deckBelow);   // below the deck: an opaque lid over everything that stands on it
  s += S.out();
  if (grade) s += nightGrade(gradeLights(K, Ls), o.night ?? 0.3, uid("ngm"));
  return s;
}

// ================================================================ SET 5b: THE LOFT / ATTIC (loft3)
// Gable roof: floor y 0, eaves at x = +-3.6 (y 0), ridge y 3.3 over x = 0, z -3..9 (rafters every 0.9 m, battens with
// the tile undersides between them). Straw lies over the floor in mounds; LOFT.hollows = three man-length hollows
// (o.hollows 0..1 = how deep they are pressed). On the right slope two tiles are pushed aside: LOFT.tileGap (centre of
// the slit, world) lets a slit of grey daylight in (a shaft down onto the straw). o.hatch = true: the floor hatch of the
// house attic at LOFT.hatch with the lantern glow from below (o.hatchGlow 0..1). o.lamp = { pos, k } a warm lantern in
// the loft (gendarme / Andreas). o.fgStraw 0..1 = straws across the lens (hiding spot). extra = cards.
const RF = { r: 3.6, h: 3.3 }, slopeP = (sd, u, z) => [sd * RF.r * (1 - u), RF.h * u, z], slopeN = (sd) => vnorm([-sd * RF.h, -RF.r, 0]);
export const LOFT = {
  z0: -3, z1: 9, hatch: [0.85, 0, 0], hollows: [{ x: -1.7, z: 2.6, a: 0.3 }, { x: 1.3, z: 5.1, a: -0.25 }, { x: -0.7, z: 7.2, a: 1.25 }],
  tileGap: { sd: 1, u0: 0.5, u1: 0.58, z0: 4.1, z1: 4.56 }, mounds: [[-2.2, 2.4, 0.75, 1.2], [2.0, 5.0, 0.8, 1.3], [-1.5, 7.6, 0.7, 1.2], [1.8, 1.0, 0.45, 0.9], [-0.3, 4.6, 0.3, 0.8]],
  cams: { hide: { C: [-0.6, 0.95, 1.75], T: [0.85, 0.45, 0.0], f3: 950 }, crane: { C: [-0.3, 1.9, -1.4], T: [-1.2, 0.3, 2.8], f3: 900 }, glide: { C: [0.2, 0.85, 0.6], T: [-0.4, 0.2, 5.5], f3: 950 }, gap: { C: [0.9, 1.4, 2.2], T: [2.0, 2.0, 4.33], f3: 950 } },
};
LOFT.tileGap.pos = slopeP(1, (LOFT.tileGap.u0 + LOFT.tileGap.u1) / 2, (LOFT.tileGap.z0 + LOFT.tileGap.z1) / 2);
// the slit quad of the loft in screen space (for the match into tileGapView)
export function loftSlitQuad(K) { const TG = LOFT.tileGap, nr = slopeN(TG.sd), P = [slopeP(TG.sd, TG.u0, TG.z0), slopeP(TG.sd, TG.u0, TG.z1), slopeP(TG.sd, TG.u1, TG.z1), slopeP(TG.sd, TG.u1 - 0.02, TG.z0 + 0.1)].map((p) => vadd(p, nr, 0.004)); return P3(K, P); }
export function loft3(K, t, o = {}) {
  CID = 0;
  const Lf = LOFT, { hollows = 0, hatch = false, hatchGlow = 1, lamp = null, fgStraw = 0, extra = [], grade = true, gapLight = 1, gapTone = "#eef0fa", gapOut = null } = o, TG = Lf.tileGap;
  const gp = slopeP(1, (TG.u0 + TG.u1) / 2, (TG.z0 + TG.z1) / 2), Ls = [];
  if (lamp) Ls.push(light(lamp.pos, { R: 2.4, k: lamp.k ?? 1.2 }));
  Ls.push(light(vadd(gp, [-0.35, -0.3, 0]), { R: 1.7, k: 0.75 * gapLight, hot: "#e9ecff", glow: 0.7 * gapLight, gr: 360 }));
  if (hatch) Ls.push(light([0.85, -0.25, 0], { R: 1.7, k: 0.9 * hatchGlow, glow: 0.8 * hatchGlow }));
  Ls.push(light([0, 2.0, 4], { R: 1, k: 0.02, glow: 0 }));
  const S = bin(K); let s = `<rect width="1080" height="1920" fill="#1f1820"/>`, gapDraw = "";
  // floor boards (under the straw) + the hatch hole
  const hx = [0.4, 1.3, -0.4, 0.4];
  s += boards3(K, Ls, { x0: -3.6, x1: 3.6, z0: Lf.z0, z1: Lf.z1, y: 0, w: 0.3, ax: "z", up: true, col: HK.plankD, colD: HK.timberD, seed: 10500, seg: 0.6, knots: false });
  if (hatch) {
    const q = P3(K, [[hx[0], 0.003, hx[2]], [hx[1], 0.003, hx[2]], [hx[1], 0.003, hx[3]], [hx[0], 0.003, hx[3]]]); if (q) s += poly(q, mix("#150d12", HK.lamp, 0.1 * hatchGlow), { seed: 10501, w: 4 });
    const q2 = P3(K, [[hx[0] + 0.05, 0.004, hx[2] + 0.04], [hx[1] - 0.05, 0.004, hx[2] + 0.04], [hx[1] - 0.05, 0.004, hx[2] + 0.34], [hx[0] + 0.05, 0.004, hx[2] + 0.34]]); if (q2) s += shape(q2, mix("#150d12", HK.lamp, 0.55 * hatchGlow), { line: false });   // lantern glow on the far shaft wall
    const tb = HK.timber, FR = (a, b, sd, bias) => S.add([(a[0] + b[0]) / 2, 0.05, (a[2] + b[2]) / 2], boxL(K, Ls, a, b, tb, sd, { grain: true }), bias);
    FR([hx[0] - 0.12, 0, hx[3]], [hx[1] + 0.12, 0.12, hx[3] + 0.12], 10502, 0); FR([hx[0] - 0.12, 0, hx[2] - 0.12], [hx[1] + 0.12, 0.12, hx[2]], 10503, 0); FR([hx[0] - 0.12, 0, hx[2]], [hx[0], 0.12, hx[3]], 10504, -0.06); FR([hx[1], 0, hx[2]], [hx[1] + 0.12, 0.12, hx[3]], 10505, -0.06);
  }
  // gable walls (z ends): dark boards
  for (const [zz, nr] of [[Lf.z1, [0, 0, -1]], [Lf.z0, [0, 0, 1]]]) s += litPlane(K, Ls, [[-3.6, 0, zz], [3.6, 0, zz], [0, 3.3, zz]], nr, HK.timberD, 10502 + zz);
  // roof undersides: tile rows between battens, the gap
  for (const sd of [-1, 1]) {
    const nr = slopeN(sd), NR = 11, NZ = Math.round((Lf.z1 - Lf.z0) / 0.24);
    if (vdot(nr, vsub(K.C, slopeP(sd, 0.5, 3))) <= 0) continue;
    s += fillP(P3(K, [slopeP(sd, 0, Lf.z0), slopeP(sd, 1, Lf.z0), slopeP(sd, 1, Lf.z1), slopeP(sd, 0, Lf.z1)]), "#1a1214");
    for (let r = 0; r < NR; r++) for (let k = 0; k < NZ; k++) {
      const u0 = r / NR + 0.006, u1 = (r + 1) / NR - 0.006, z0 = Lf.z0 + k * 0.24 + (r % 2) * 0.12 + 0.008, z1 = z0 + 0.224; if (z1 > Lf.z1) continue;
      const inGap = sd === TG.sd && u0 < TG.u1 && u1 > TG.u0 && z1 > TG.z0 && z0 < TG.z1;
      let P = [slopeP(sd, u0, z0), slopeP(sd, u0, z1), slopeP(sd, u1, z1), slopeP(sd, u1, z0)];
      if (inGap) P = P.map((p) => vadd(p, nr, -0.05)).map((p) => vadd(p, [0, -0.0, 0], 0)).map((p, i) => (i < 2 ? vadd(p, [sd * 0.08, -0.07, 0]) : p));
      const q = P3(K, P); if (!q) continue; const c = tone(Ls, h2(r, k, sd) < 0.3 ? "#8a4e3a" : "#9c5c44", P, nr);
      s += `<path d="${pth(q)}Z" fill="${c}" stroke="#3a2420" stroke-width="1.6"/>`;
    }
    if (sd === TG.sd) {   // the slit: grey daylight where two tiles are shoved aside
      const P = [slopeP(sd, TG.u0, TG.z0), slopeP(sd, TG.u0, TG.z1), slopeP(sd, TG.u1, TG.z1), slopeP(sd, TG.u1 - 0.02, TG.z0 + 0.1)].map((p) => vadd(p, nr, 0.004)), q = P3(K, P);
      if (q && gapOut) { const gid = uid("gq"); gapDraw = poly(q, gapTone, { seed: 10510, w: 3.6 }) + `<clipPath id="${gid}"><path d="${pth(q)}Z"/></clipPath><g clip-path="url(#${gid})">${gapOut}</g>` + shape(q, "none", { seed: 10510, w: 6 }); }
      else if (q) { s += poly(q, gapTone, { seed: 10510, w: 3.6 }); const c = proj(K, cen(P)); if (c && gapLight > 0.5) s += glint(c[0], c[1], 22, "#ffffff"); }
    }
  }
  // the light shaft from the slit down to the straw
  if (gapLight > 0.05 && !gapOut) { const top = [slopeP(1, TG.u0, TG.z0), slopeP(1, TG.u0, TG.z1)], dir = vnorm([-0.55, -1, -0.15]), foot = top.map((p) => vadd(p, dir, (p[1] - 0.45) / -dir[1])), Q = P3(K, [top[0], top[1], foot[1], foot[0]]); if (Q) S.add(cen([...top, ...foot]), `<path d="${pth(Q)}Z" fill="#eef1ff" opacity="${n(0.22 * gapLight)}" style="mix-blend-mode:screen"/>` + Array.from({ length: 14 }, (_, i) => { const u = (h2(i, 1, 5) + t * 0.03 * (1 + h2(i, 2, 5))) % 1, p = vadd(vadd(top[0], vsub(top[1], top[0]), h2(i, 3, 5)), dir, u * (top[0][1] - 0.45) / -dir[1]), c = toCam(K, p); if (c[2] < 0.3) return ""; const q = proj(K, p); return `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(clamp(0.008 * K.f3 / c[2], 1.2, 5))}" fill="#ffffff" opacity="0.7"/>`; }).join(""), -0.5); }
  // rafters, battens, collar beams, purlin
  for (let z = Lf.z0 + 0.3; z < Lf.z1; z += 0.9) for (const sd of [-1, 1]) { const a = vadd(slopeP(sd, 0, z), slopeN(sd), 0.09), b = vadd(slopeP(sd, 1, z), slopeN(sd), 0.09); S.add(vadd(a, vsub(b, a), 0.5), beam3(K, Ls, a, b, 0.12, 0.16, HK.timber, 10520 + Math.round(z * 10) + sd), 0.4); }
  for (let z = Lf.z0 + 1.2; z < Lf.z1; z += 1.8) S.add([0, 2.1, z], beam3(K, Ls, [-1.45, 2.05, z], [1.45, 2.05, z], 0.12, 0.16, HK.timber, 10560 + Math.round(z * 10)), 0.3);
  for (const sd of [-1, 1]) for (let r = 1; r < 11; r += 2) { const u = r / 11; S.add(slopeP(sd, u, 3), beam3(K, Ls, vadd(slopeP(sd, u, Lf.z0), slopeN(sd), 0.02), vadd(slopeP(sd, u, Lf.z1), slopeN(sd), 0.02), 0.04, 0.03, HK.plankD, 10580 + r + sd * 20), 0.6); }
  // straw floor with the hollows
  s += (strawSurface(K, Ls, { x0: -3.4, x1: 3.4, z0: Lf.z0 + 0.1, z1: Lf.z1 - 0.1, cell: 0.16, mounds: Lf.mounds, hollows: (o.hollowList || Lf.hollows).map((h) => ({ d: 0.32, ...h })), hk: hollows, cap: (x) => RF.h * (1 - Math.abs(x) / RF.r) - 0.12, hole: hatch ? [hx[0] - 0.3, hx[1] + 0.3, hx[2] - 0.3, hx[3] + 0.3] : null, seed: 10600 }));
  if (lamp && lamp.card !== false) S.card(card(K, lamp.pos, 0.0011, () => lantern({ lit: 1, flick: t, seed: 10610 }), { ax: 0, ay: 0 }), -0.05);
  // o.riser = { pos, mpp, build }: a person climbing up through the hatch, clipped to the hole + everything above its rim
  if (hatch && o.riser) { const c = card(K, o.riser.pos, o.riser.mpp || 0.0021, o.riser.build), hq = P3(K, [[hx[0], 0, hx[2]], [hx[1], 0, hx[2]], [hx[1], 0, hx[3]], [hx[0], 0, hx[3]]]); if (c && hq) { const id = uid("rs"), top = Math.max(...hq.map((q) => q[1])) - (Math.max(...hq.map((q) => q[1])) - Math.min(...hq.map((q) => q[1]))) * 0.5; S.add([0.85, 0.3, 0], `<clipPath id="${id}"><path d="${pth(hq)}Z"/><rect x="-2000" y="-4000" width="5080" height="${n(4000 + top)}"/></clipPath><g clip-path="url(#${id})">${c.svg}</g>`, -0.2); } }
  for (const e of extra) S.card(card(K, e.pos, e.mpp || 0.0021, e.build, e.o || {}), e.bias || 0);
  s += S.out();
  if (fgStraw > 0) { let q = ""; for (let i = 0; i < 26; i++) { const y0 = 1500 + 420 * h2(i, 1, 2), x0 = -100 + 1300 * h2(i, 2, 2) + 30 * Math.sin(t * 0.7 + i), a = -0.9 + 1.8 * h2(i, 3, 2), L = 500 + 600 * h2(i, 4, 2); q += ink(pp(x0, y0, x0 + Math.cos(a) * L * 0.5, y0 - Math.sin(a) * L * 0.5 - 60, x0 + Math.cos(a) * L, y0 - Math.sin(a) * L), { w: 14 + 16 * h2(i, 5, 2), col: h2(i, 6, 2) < 0.4 ? "#6e4e22" : h2(i, 6, 2) < 0.75 ? HK.hayD : HK.hayS, taper: 0.3 }); } s += `<g opacity="${n(fgStraw)}">${q}</g>`; }
  if (grade) s += nightGrade(gradeLights(K, Ls), o.night ?? 0.5, uid("ngl"));
  return s + gapDraw;   // the yard seen through the slit is outside the loft grade
}
const firCard = (seed) => { let q = ""; for (let k = 0; k < 4; k++) { const y0 = -k * 190, w = 300 - k * 60, c = k % 2 ? HK.forest : shade(HK.forest, 0.15); q += shape(pp(-w, y0, 0, y0 - 300, w, y0, w * 0.6, y0 + 10, 0, y0 - 20, -w * 0.6, y0 + 10), c, { seed: seed + k, jit: 8, w: 3 }) + dashRow(pp(-w * 0.8, y0 - 6, -w * 0.2, y0 - 40), { seed: seed + 5 + k, gap: 28, len: 14, col: HK.snow, op: 0.9, tw: 4 }); } return q + shape(pp(-24, 0, 24, 0, 24, 60, -24, 60), HK.timberD, { seed: seed + 9, w: 2.6 }); };
// looking OUT through the tile gap down onto the farmyard: the farm (crime-hk setFarm) from a camera at the gap in the
// house roof (FARM.tileGap), seen through the slit, framed by the dark tile undersides. o.push 0..1 = the push into the
// slit (1 = the slit fills the frame); o.look = yard point to look at; o.night / o.prints / o.extra go to setFarm.
const ease01 = (a) => { a = clamp(a); return a * a * (3 - 2 * a); };
export function tileGapView(t, o = {}) {
  CID = 0;
  // READ: from the real slit the eave hides the wall foot and the door, so the pseudo-eye sits a little out and higher: the yard is
  // big and readable (gate posts, wheel ruts, the threshold slab, the front tree line), the dark eave edge closes the frame below.
  const { push = 0, look = [3.5, 0, -9], night = 0, prints = 1, extra = [], drift = 0, dusk = 0, from = null, morph = 1 } = o, E = [FARM.tileGap[0] - 1.0 + 0.5 * drift, 5.7, -1.5];
  const Kf = mkCam(E, look, 760);
  const trees = o.trees === false ? [] : [[-14, -24], [-9, -27], [-3, -23], [4, -26], [9, -22], [15, -25], [21, -23], [-18, -20]].map(([x, z], i) => ({ pos: [x, 0, z], mpp: 0.012 + 0.004 * h2(i, 3), build: () => firCard(10740 + i) }));
  const post = (i, x, z, hgt) => ({ pos: [x, 0, z], mpp: 0.0030, build: () => tube(pp(0, 0, 2, -hgt), [60, 50], HK.timberD, { seed: 10790 + i, w: 3.4 }) + shape(ell(0, -hgt - 4, 38, 16, 8), "#f6f6fc", { seed: 10810 + i, w: 2 }) });
  const fence = o.fence === false ? [] : [post(1, -2.4, -9, 480), post(2, 2.4, -9, 480), post(3, -6.5, -9, 420), post(4, 6.5, -9, 420), post(5, 10.5, -9, 420)];
  const yard = (K) => {   // wheel ruts + the threshold slab + a gate rail, in the snow
    let q = "";
    for (const sd of [-1, 1]) for (let i = 0; i < 16; i++) { const z0 = -2.6 - i * 0.95, z1 = z0 - 0.95, bx = (z) => 3.6 + sd * 0.55 + 0.9 * Math.sin(z * 0.18), dx = 0.09; q += face3(K, [[bx(z0) - dx, 0.005, z0], [bx(z0) + dx, 0.005, z0], [bx(z1) + dx, 0.005, z1], [bx(z1) - dx, 0.005, z1]], i % 2 ? "#a9a6c8" : "#9a97ba", { seed: 10830 + i * 3 + (sd > 0 ? 1 : 0), w: 2.4 }); }
    q += face3(K, [[2.2, 0.01, -2.9], [5.2, 0.01, -2.9], [5.2, 0.14, -2.5], [2.2, 0.14, -2.5]], "#8c8aa4", { seed: 10860, w: 3.4 }) + face3(K, [[2.2, 0.14, -2.5], [5.2, 0.14, -2.5], [5.2, 0.16, -3.0], [2.2, 0.16, -3.0]], "#b4b2cc", { seed: 10861, w: 3.4 });
    q += line3(K, [-2.4, 0.9, -9], [2.4, 0.9, -9], { seed: 10862, w: 12, col: HK.timber }) + line3(K, [-2.4, 0.5, -9], [2.4, 0.5, -9], { seed: 10863, w: 10, col: HK.timber });
    return q;
  };
  const farm = setFarm(Kf, t, { night: night || dusk, prints: 0, extra: [...trees, ...fence, ...extra], smoke: night ? 1 : 0, tileGap: false }) + yard(Kf) + (o.over ? o.over(Kf) : "");
  if (o.sceneOnly) return farm + nightGrade([{ x: 540, y: 960, r: 1000 * Math.sqrt(1 + push * push * 4), k: 1 }], night ? 0.45 : dusk ? 0.3 : 0.25, uid("ngt"));
  const k = 1 + push * push * 4, cx = 540, cy = 960, w = 400 * k, h = 190 * k;
  let slit = pp(cx - w, cy - h * 0.7, cx - w * 0.05, cy - h, cx + w * 0.05, cy - h * 1.35, cx + w, cy - h * 1.2, cx + w * 1.02, cy + h * 0.9, cx + w * 0.04, cy + h * 1.05, cx - w * 0.04, cy + h * 0.7, cx - w * 1.03, cy + h);
  if (from) { const f = [...from].sort((a, b) => a[1] - b[1]), top = f.slice(0, 2).sort((a, b) => a[0] - b[0]), bot = f.slice(2).sort((a, b) => a[0] - b[0]), TL = top[0], TR = top[1], BL = bot[0], BR = bot[1], L = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], f8 = [TL, L(TL, TR, 0.3), L(TL, TR, 0.7), TR, BR, L(BR, BL, 0.3), L(BR, BL, 0.7), BL], e = ease01(morph); slit = slit.map((p, i) => [lerp(f8[i][0], p[0], e), lerp(f8[i][1], p[1], e)]); }
  const slitBig = slit.map((p) => [cx + (p[0] - cx) * 1.07, cy + (p[1] - cy) * 1.12]);
  const id = uid("tg"); let s = `<rect width="1080" height="1920" fill="#120a0c"/>`;
  // tile undersides: DARK (the attic side of the roof), rows slightly fanned, battens across
  for (let r = -9; r < 10; r++) for (let c = -6; c < 7; c++) { const y0 = cy + r * 120 * k * 0.6, x0 = cx + c * 200 * k * 0.6 + (r % 2) * 100 * k * 0.6, ww = 96 * k * 0.6, hh = 150 * k * 0.6; s += shape(pp(x0 - ww, y0 - hh * 0.6, x0 + ww, y0 - hh * 0.6, x0 + ww, y0 + hh * 0.2, x0 + ww * 0.7, y0 + hh * 0.5, x0, y0 + hh * 0.62, x0 - ww * 0.7, y0 + hh * 0.5, x0 - ww, y0 + hh * 0.2), mix("#3e2218", "#2a1612", h2(r, c, 4)), { seed: 10700 + r * 31 + c, w: 3 }) + fine(pp(x0 - ww * 0.6, y0 + hh * 0.3, x0, y0 + hh * 0.42, x0 + ww * 0.6, y0 + hh * 0.3), { seed: 10760 + r * 31 + c, w: 2, op: 0.6 }); }
  for (let r = -4; r < 5; r++) { const y = cy + r * 300 * k * 0.6 + 130 * k * 0.6; s += poly(pp(-50, y - 16 * k, 1130, y - 18 * k, 1130, y + 16 * k, -50, y + 18 * k), "#2a1810", { seed: 10720 + r, w: 3.4 }); }
  s += shape(slitBig, "#0e0809", { seed: 10735, w: 7 });   // the dark pushed-aside tiles all round the slit
  s += `<clipPath id="${id}"><path d="M${slit.map((p) => `${n(p[0])},${n(p[1])}`).join("L")}Z"/></clipPath><g clip-path="url(#${id})">${farm}</g>`;
  s += shape(slit, "none", { seed: 10730, w: 7 }) + ink(slit.slice(0, 4), { seed: 10731, w: 5 * Math.sqrt(k), col: "#d8c8b4", op: 0.8 }) + ticks(cx - w, cy - h * 1.5, 2 * w, h * 0.6, 14, { seed: 10732, len: 22 * Math.sqrt(k), ang: 1.2, col: "#e0c09a", op: 0.9 });
  return s + nightGrade([{ x: cx, y: cy, r: 1000 * Math.sqrt(k), k: 1 }], night ? 0.45 : dusk ? 0.3 : 0.25, uid("ngt"));
}

// ================================================================ SET 6: THE STAIR CEILING (stairs3), demolition 1923
// A narrow farmhouse stair (x -0.55..0.55) rising along +z from z 0 (y 0) to the landing at z 3.38 (y 2.6), walls with
// the plaster knocked off in places (lath and stone show). The ceiling over the lower stair is the attic floor: boards
// along x at y 2.55 (STAIRS.Y) from z -1.5 to 2.4; over the landing it is open to the attic, and the roof is half off:
// daylight (the bright thing). Two boards at STAIRS.slot (z 1.0..1.44) are prised off by o.open 0..1 (a crowbar in
// the gap); in the cavity above them lies the bundle: a long handle wrapped in a dark rag (STAIRS.bundle). Never the head.
// only the cloth-wrapped grip of the weapon: a fat rag-bound cylinder running under the boards at both ends (the cavity clip hides the ends): never a shaft end, never the head
const wrappedGrip = (seed = 11400) => { let q = tube(pp(-700, 4, 0, 0, 700, -4), [46, 54, 54, 46], "#6a5848", { seed, w: 3.6 }); for (let k = -5; k <= 5; k++) q += ink(pp(k * 110 - 18, -50, k * 110 + 16, 0, k * 110 - 10, 52), { seed: seed + 5 + k, w: 5, col: "#3a2e26", op: 0.85 }); q += ink(pp(-600, -24, 0, -30, 600, -24), { seed: seed + 30, w: 5, col: "#8c7a66", op: 0.8 }); for (const sd of [-1, 1]) q += poly(pp(sd * 250, -105, sd * 760, -105, sd * 760, 105, sd * 250, 105), "#4a3628", { seed: seed + 40 + sd, w: 2.4 }) + ink(pp(sd * 300, -90, sd * 700, -90), { seed: seed + 44 + sd, w: 3, col: "#4a382c", op: 0.7 }); return q; };   // two opaque boards hide both ends: only a short wrapped grip shows
export const STAIRS = {
  Y: 2.55, x0: -0.55, x1: 0.55, rise: 0.2, run: 0.26, n: 13, slot: { z0: 0.92, z1: 1.36 }, cavity: 0.26, bundle: [0.0, 2.6, 1.14],
  cams: { up: { C: [0.1, 1.25, -1.15], T: [0.0, 2.55, 1.3], f3: 900 }, push: { C: [0.25, 1.45, 0.2], T: [0.0, 2.6, 1.14], f3: 950 }, side: { C: [0.35, 1.5, -0.6], T: [-0.1, 1.9, 2.6], f3: 900 } },
};
export function stairs3(K, t, o = {}) {
  CID = 0;
  const St = STAIRS, { open = 1, extra = [], grade = true } = o, Y = St.Y, z0 = -1.5, zT = St.n * St.run, sl = St.slot;
  const Ls = [light([0.1, 4.6, 3.2], { R: 3.2, k: 1.3, hot: "#fff3dc", glow: 0.8, gr: 700 }), light([0.0, 2.72, 1.14], { R: 0.8, k: 1.1 * open, hot: "#fff3dc", glow: 0.7 * open, gr: 320 }), light([1.6, 1.4, -1.2], { R: 2.2, k: 0.6, hot: "#f4f0ff", glow: 0.3 })];
  const S = bin(K); let s = `<linearGradient id="sts" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe4f4"/><stop offset="1" stop-color="#f4ece0"/></linearGradient><rect width="1080" height="1920" fill="url(#sts)"/>`;
  // the attic above the landing: open to the sky (roof off), a few bare rafters against the light
  for (let z = 2.6; z < 5; z += 0.6) S.add([0, 4.3, z], beam3(K, Ls, [-1.2, 3.4, z], [0, 4.8, z], 0.1, 0.14, HK.timber, 10800 + z * 10) + beam3(K, Ls, [1.2, 3.4, z], [0, 4.8, z], 0.1, 0.14, HK.timber, 10810 + z * 10), 2.0);
  // floor below the stair + the steps
  s += boards3(K, Ls, { x0: -1.2, x1: 1.2, z0: -2.5, z1: 0, y: 0, w: 0.22, ax: "z", up: true, seed: 10820, seg: 0.5 });
  // walls (both sides), plaster with knocked-off patches showing lath
  for (const sd of [-1, 1]) {
    const x = sd * St.x1, nr = [-sd, 0, 0], P = [[x, 0, sd < 0 ? z0 : zT + 1], [x, 0, sd < 0 ? zT + 1 : z0], [x, Y + 1.2, sd < 0 ? zT + 1 : z0], [x, Y + 1.2, sd < 0 ? z0 : zT + 1]];
    s += litPlane(K, Ls, P, nr, "#e2d8c4", 10830 + sd) + plaster3(K, [x - sd * 0.003, 0, z0], [0, 0, 1], [0, 1, 0], zT + 2.5, Y + 1.2, 10840 + sd, { cracks: 4, stains: 3, specks: 80 });
    [[0.9, 1.6, 0.45, 0.32], [2.3, 2.3, 0.5, 0.4]].forEach(([cz, cy, rz, ry], k) => { const pts = []; for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, j = 0.7 + 0.5 * h2(k, i, sd); pts.push([x - sd * 0.004, cy + Math.sin(a) * ry * j, cz + Math.cos(a) * rz * j]); } const q = P3(K, pts); if (q && vdot(nr, vsub(K.C, [x, cy, cz])) > 0) { s += shape(q, "#6a5446", { seed: 10850 + k + sd * 5, w: 3 }); for (let i = -4; i < 5; i++) s += ink3(K, [[x - sd * 0.006, cy - ry * 0.8, cz + i * 0.12 - 0.2], [x - sd * 0.006, cy + ry * 0.8, cz + i * 0.12 + 0.2]], { w: 5, col: "#b08a5a" }); } });
  }
  for (let k = 0; k < St.n; k++) { const zz = k * St.run, yy = (k + 1) * St.rise; S.add([0, yy - 0.1, zz + 0.13], boxL(K, Ls, [St.x0, yy - 0.05, zz], [St.x1, yy, zz + St.run + 0.03], HK.plank, 10860 + k, { grain: "top" }) + faceL(K, Ls, [[St.x0, yy - St.rise, zz], [St.x1, yy - St.rise, zz], [St.x1, yy - 0.05, zz], [St.x0, yy - 0.05, zz]], [0, 0, -1], HK.plankD, 10880 + k), 0.5); }
  // debris on the steps: plaster lumps, a dropped board with nails
  [[0.25, 2], [-0.2, 3], [0.1, 5], [-0.3, 6]].forEach(([x, k], i) => S.card(card(K, [x, (k + 1) * St.rise, k * St.run + 0.15], 0.0009, () => lumpCard(10900 + i)), -0.05));
  // cavity above the slot (between the ceiling boards and the attic floor), lit from the cracks above, with the bundle
  const cy0 = Y, cy1 = Y + St.cavity, sx0 = St.x0, sx1 = St.x1, op = [[sx0, Y - 0.002, sl.z0], [sx1, Y - 0.002, sl.z0], [sx1, Y - 0.002, sl.z1], [sx0, Y - 0.002, sl.z1]], oq = P3(K, op);
  if (oq && open > 0.02) {
    const id = uid("cv"); let c = "";
    c += faceL(K, Ls, [[sx0, cy1, sl.z0 - 0.3], [sx1, cy1, sl.z0 - 0.3], [sx1, cy1, sl.z1 + 0.3], [sx0, cy1, sl.z1 + 0.3]], [0, -1, 0], "#4a3428", 10910);
    for (let k = 0; k < 4; k++) { const zz = sl.z0 - 0.2 + k * 0.22; c += ink3(K, [[sx0, cy1 - 0.002, zz], [sx1, cy1 - 0.002, zz + 0.01]], { w: 4, col: "#fff6e0", op: 0.9 }); }   // daylight through the attic floor cracks
    c += faceL(K, Ls, [[sx0, cy0, sl.z1 + 0.3], [sx1, cy0, sl.z1 + 0.3], [sx1, cy1, sl.z1 + 0.3], [sx0, cy1, sl.z1 + 0.3]], [0, 0, -1], "#8a6a4a", 10911) + faceL(K, Ls, [[sx1, cy0, sl.z0 - 0.3], [sx0, cy0, sl.z0 - 0.3], [sx0, cy1, sl.z0 - 0.3], [sx1, cy1, sl.z0 - 0.3]], [0, 0, 1], "#8a6a4a", 10912);
    c += faceL(K, Ls, [[sx0, cy0, sl.z0 - 0.3], [sx0, cy0, sl.z1 + 0.3], [sx0, cy1, sl.z1 + 0.3], [sx0, cy1, sl.z0 - 0.3]], [1, 0, 0], HK.timber, 10913) + faceL(K, Ls, [[sx1, cy0, sl.z1 + 0.3], [sx1, cy0, sl.z0 - 0.3], [sx1, cy1, sl.z0 - 0.3], [sx1, cy1, sl.z1 + 0.3]], [-1, 0, 0], HK.timber, 10914);
    c += ticks(0, 0, 1080, 1920, 0) + dots(oq[0][0], Math.min(...oq.map((q) => q[1])) - 10, Math.abs(oq[1][0] - oq[0][0]), 60, 30, { seed: 10915, col: "#c9a46a", op: 0.8, r0: 3 });
    const b = decal(K, [St.bundle[0], Y + 0.035, St.bundle[2]], [1, 0, 0], [0, 0, 1], 0.0012, () => wrappedGrip(), { minZ: 0.2 }); if (b) c += b.svg;
    s += ""; S.add([0, Y + 0.1, (sl.z0 + sl.z1) / 2], `<clipPath id="${id}"><path d="${pth(oq)}Z"/></clipPath><g clip-path="url(#${id})">${c}</g>`, 1.5);
  }
  // the ceiling boards (the slot boards skipped while open), joists at the ends
  S.add([0, Y, 0.3], [[z0, sl.z0], [sl.z1, 2.4]].map(([a, b]) => fillP(P3(K, [[St.x0, Y + 0.02, a], [St.x1, Y + 0.02, a], [St.x1, Y + 0.02, b], [St.x0, Y + 0.02, b]]), "#1c1520")).join("") + boards3(K, Ls, { gapFill: false, x0: St.x0, x1: St.x1, z0, z1: 2.4, y: Y, w: 0.22, ax: "x", seed: 10920, seg: 0.25, skip: (a, b) => open > 0.02 && a >= sl.z0 - 0.01 && b <= sl.z1 + 0.01 }), 1.2);
  S.add([0, Y - 0.08, 2.45], boxL(K, Ls, [St.x0, Y - 0.2, 2.4], [St.x1, Y + 0.1, 2.56], HK.timber, 10930), 1.0);
  // the prised boards: one hangs from its left end, the other is levered down at the right; nails, splinters, crowbar
  if (open > 0.02) {
    const hang = (zA, zB, piv, ang, sd) => { const L = sx1 - sx0, P = [[0, 0], [L, 0], [L, 1], [0, 1]].map(([u, v]) => { const d = sd > 0 ? u : L - u, x = piv + sd * d * Math.cos(ang), y = Y - d * Math.sin(ang) - 0.002; return [x, y, lerp(zA, zB, v)]; }); return faceL(K, Ls, P, vnorm([sd * Math.sin(ang), -Math.cos(ang), 0]), HK.plank, 10940 + sd, { w: 3.2 }) + faceL(K, Ls, [P[1], P[2], vadd(P[2], [0, -0.025, 0]), vadd(P[1], [0, -0.025, 0])], [sd, 0, 0], "#f2d6a6", 10943 + sd, { w: 2.4 }) + ink3(K, [P[1], vadd(P[1], [0, 0.06, 0.02])], { w: 3, col: HK.iron }) + ink3(K, [P[2], vadd(P[2], [0, 0.06, -0.02])], { w: 3, col: HK.iron }); };
    if (open < 0.95) S.add([0, Y - 0.2, sl.z0 + 0.1], hang(sl.z0 + 0.005, sl.z0 + 0.215, sx0, open * 0.9, 1), -0.2);
    if (open < 0.6) S.add([0, Y - 0.1, sl.z1 - 0.1], hang(sl.z0 + 0.225, sl.z1 - 0.005, sx1, open * 0.3, -1), -0.25);
    if (o.crowbar !== false && open > 0.02 && o.bar !== 0) S.add([0.3, Y - 0.3, sl.z1], beam3(K, Ls, [0.42, Y + 0.05, sl.z1 - 0.05], [0.15, Y - 0.75, sl.z1 - 0.35], 0.025, 0.025, "#3a3a46", 10950), -0.4);
    const sp = proj(K, [sx0 + 0.05, Y, sl.z0]); if (sp) S.add([sx0, Y, sl.z0], ticks(sp[0] - 30, sp[1] - 20, 140, 40, 10, { seed: 10951, len: 18, col: "#f2d6a6", op: 1, tw: 4 }), -0.3);
  }
  // dust motes in the daylight
  for (let i = 0; i < 30; i++) { const p = [-0.5 + h2(i, 1) * 1.0, 0.5 + ((h2(i, 2) * 3 + t * 0.08) % 3), -0.5 + h2(i, 3) * 3.5], c = toCam(K, p); if (c[2] > 0.3) { const q = proj(K, p); S.add(p, `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="${n(clamp(0.007 * K.f3 / c[2], 1.2, 6))}" fill="#fff8e8" opacity="0.7"/>`, -0.1); } }
  for (const e of extra) S.card(card(K, e.pos, e.mpp || 0.0021, e.build, e.o || {}), e.bias || 0);
  s += S.out();
  if (grade) s += nightGrade(gradeLights(K, Ls), o.night ?? 0.2, uid("ngr"));
  return s;
}

// ================================================================ SET 7: POLICE WALL (policeWall3), Munich 1922
// An office wall at z 3.0 (facing -z), x -2.6..2.6, green-grey paint below 1.05 m, cream above. A wooden pin board
// x -2.1..1.7, y 1.0..2.35 with 12 pinned portrait cards (POLICE.cards: neighbours, a tramp, a gendarme, silhouettes
// with a question mark; some crossed out in red crayon), a farm sketch and a newspaper cutting. Desk in front
// (x -1.0..1.2, z 1.9..2.65, top 0.76) with files, inkwell, a candlestick telephone and a green desk lamp (the light,
// POLICE.lamp). The camera glides along the board at portrait height: POLICE.cams.
export const POLICE = {
  wall: 3.0, board: { x0: -2.1, x1: 1.7, y0: 1.0, y1: 2.35 }, desk: { x0: -1.0, x1: 1.2, z0: 1.9, z1: 2.65, y: 0.76 }, lamp: [0.75, 1.12, 2.3],
  cams: { glide0: { C: [-1.9, 1.62, 1.35], T: [-0.9, 1.65, 3.0], f3: 950 }, glide1: { C: [0.4, 1.62, 1.35], T: [1.3, 1.65, 3.0], f3: 950 }, wide: { C: [-0.9, 1.58, 0.75], T: [-0.15, 1.6, 3.0], f3: 900 } },
};
const SEP = "#c9b48e";
function portraitCard(kind, seed, o = {}) {   // a pinned photo card: (0,0) = the pin; ~260 x 360
  const r = rng(seed), rot = (r() - 0.5) * 10; let s = poly(pp(-130, -10, 130, -10, 130, 350, -130, 350), "#efe4c8", { seed, w: 3 }) + poly(pp(-110, 12, 110, 12, 110, 262, -110, 262), "#8f8678", { seed: seed + 1, w: 2.4 });
  let face_ = "";
  if (kind === "sil") face_ = shape(pp(-80, 250, -70, 170, -30, 150, -40, 100, -50, 60, -20, 30, 20, 30, 50, 60, 40, 100, 30, 150, 70, 170, 80, 250), "#4a4450", { seed: seed + 2, w: 2.6 });   // plain silhouette, no glyph
  else {
    const hd = kind === "police" ? policeHead({ mouth: "tight" }, { seed: seed + 5 }) : kind === "tramp" ? neighbourHead({ mouth: "line", brow: -0.4 }, { seed: seed + 5, beard: "#6a5a50", cap: "#3a3036" }) : kind === "maid" ? newMaidHead({ mouth: "line" }) : neighbourHead({ mouth: r() < 0.5 ? "line" : "tight", brow: r() - 0.5, look: [r() - 0.5, 0] }, { seed: seed + 5, beard: ["#4a3430", "#8a6a4a", "#2e2a2a", "#a08a6a"][Math.floor(r() * 4)], cap: ["#4f4a40", "#3a3530", "#5a4a3a", "#2a2a36"][Math.floor(r() * 4)] });
    face_ = shape(pp(-90, 262, -80, 200, 0, 186, 80, 200, 90, 262), "#5a5048", { seed: seed + 6, w: 2.4 }) + g(hd, { x: 0, y: 120, sx: 0.85 });
  }
  const id = `pc${seed}`; s += `<clipPath id="${id}"><rect x="-110" y="12" width="220" height="250"/></clipPath><g clip-path="url(#${id})">${face_}<rect x="-110" y="12" width="220" height="250" fill="${SEP}" style="mix-blend-mode:multiply" opacity="0.75"/></g>`;
  for (let i = 0; i < 3; i++) s += fine(pp(-100, 286 + i * 20, -40, 284 + i * 20, 60 + 30 * r(), 288 + i * 20), { seed: seed + 10 + i, w: 2.4, col: PAL.ink, op: 0.55 });
  if (o.cross) s += ink(pp(-120, 0, 0, 170, 120, 340), { seed: seed + 20, w: 9, col: "#b8302a", op: 0.85 }) + ink(pp(120, 0, 0, 170, -120, 340), { seed: seed + 21, w: 9, col: "#b8302a", op: 0.85 });
  s += shape(ell(0, 0, 13, 13, 8), o.pin || PAL.rust, { seed: seed + 30, w: 2.2 }) + shape(ell(-4, -4, 4, 4, 6), "#ffffff", { line: false });
  return g(s, { r: rot });
}
const farmSketch = (seed = 11050) => { let s = poly(pp(-260, -10, 260, -10, 260, 330, -260, 330), "#f2ead2", { seed, w: 3 }); s += poly(pp(-200, 120, 40, 120, 40, 230, -200, 230), "none", { seed: seed + 1, w: 3.4 }) + poly(pp(40, 120, 210, 120, 210, 230, 40, 230), "none", { seed: seed + 2, w: 3.4 }) + ink(pp(-200, 120, -80, 50, 40, 120), { seed: seed + 3, w: 3 }); for (let i = 0; i < 9; i++) s += shape(ell(-230 + i * 18, 300 - i * 18, 5, 8, 6), PAL.ink, { line: false }); s += ink(pp(-60, 230, -60, 270), { seed: seed + 4, w: 3, col: "#b8302a" }) + shape(ell(120, 175, 22, 22, 10), "none", { seed: seed + 5, w: 4, col: "#b8302a" }); return s + shape(ell(0, 0, 12, 12, 8), PAL.gold, { seed: seed + 6, w: 2 }); };
const phoneCard = (seed = 11060) => shape(pp(-70, 0, 70, 0, 50, -30, -50, -30), "#2a2430", { seed, w: 3 }) + tube(pp(0, -30, 0, -300), [26, 22], "#2a2430", { seed: seed + 1, w: 3 }) + shape(pp(-40, -300, 40, -300, 30, -340, -30, -340), "#2a2430", { seed: seed + 2, w: 3 }) + tube(pp(-40, -220, -90, -230, -110, -170, -100, -110), [20, 26, 26, 22], "#2a2430", { seed: seed + 3, w: 3 }) + ink(pp(40, -100, 120, -60, 160, 0), { seed: seed + 4, w: 3, col: "#2a2430" }) + glint(-12, -280, 10);
const deskLamp = (lit = 1, seed = 11070) => shape(ell(0, 0, 90, 20, 12), PAL.gold, { seed, w: 3 }) + tube(pp(0, -10, 6, -200, -40, -250), [16, 14, 12], PAL.gold, { seed: seed + 1, w: 2.6 }) + shape(pp(-200, -240, 80, -280, 110, -230, -170, -190), "#2f7a5a", { seed: seed + 2, w: 3.4 }) + shape(pp(-170, -190, 110, -230, 100, -214, -160, -176), lit ? "#fff3c8" : "#c9c3a4", { seed: seed + 3, w: 2 }) + shape(pp(-120, -260, 40, -280, 60, -262, -100, -240), "#5aaa82", { line: false });
const papersCard = (seed = 11080) => { let s = ""; for (let k = 0; k < 4; k++) s += poly(pp(-160 + k * 6, -k * 8, 160 + k * 4, -k * 8 - 4, 150 + k * 4, -k * 8 - 40, -150 + k * 6, -k * 8 - 36), k % 2 ? "#efe4c8" : "#f6eedc", { seed: seed + k, w: 2.4 }); return s + poly(pp(-170, 0, 170, 0, 170, 20, -170, 20), "#b89a6a", { seed: seed + 9, w: 2.4 }); };
const inkwellCard = (seed = 11090) => shape(pp(-50, 0, -56, -60, -30, -80, 30, -80, 56, -60, 50, 0), "#2a3a5a", { seed, w: 3 }) + glint(-20, -50, 10) + tube(pp(10, -80, 60, -240), [10, 6], "#4a3a34", { seed: seed + 1, w: 2 });
export function policeWall3(K, t, o = {}) {
  CID = 0;
  const P = POLICE, { extra = [], grade = true, lamp = 1 } = o, Wz = P.wall;
  const Ls = [light(P.lamp, { R: 2.1, k: 1.3 * lamp + 0.05, glow: lamp }), light([-2.8, 2.2, 1.0], { R: 2.0, k: 0.2, hot: "#dfe4ff", glow: 0 })];
  const S = bin(K); let s = `<rect width="1080" height="1920" fill="#2a2228"/>`;
  s += boards3(K, Ls, { x0: -2.6, x1: 2.6, z0: -1.5, z1: Wz, y: 0, w: 0.14, ax: "z", up: true, col: "#8a5a3e", colD: "#74482f", seed: 11100, seg: 0.5, knots: false });
  s += litPlane(K, Ls, [[-2.6, 0, Wz], [2.6, 0, Wz], [2.6, 1.05, Wz], [-2.6, 1.05, Wz]], [0, 0, -1], "#6b7d6a", 11101) + litPlane(K, Ls, [[-2.6, 1.05, Wz], [2.6, 1.05, Wz], [2.6, 3.0, Wz], [-2.6, 3.0, Wz]], [0, 0, -1], "#e6dcc0", 11102);
  s += plaster3(K, [-2.6, 0, Wz - 0.003], [1, 0, 0], [0, 1, 0], 5.2, 3.0, 11103, { cracks: 2, stains: 2, specks: 60 });
  s += beam3(K, Ls, [-2.6, 1.05, Wz - 0.02], [2.6, 1.05, Wz - 0.02], 0.04, 0.05, HK.timberD, 11104);
  for (const sd of [-1, 1]) s += litPlane(K, Ls, [[sd * 2.6, 0, sd < 0 ? -1.5 : Wz], [sd * 2.6, 0, sd < 0 ? Wz : -1.5], [sd * 2.6, 3, sd < 0 ? Wz : -1.5], [sd * 2.6, 3, sd < 0 ? -1.5 : Wz]], [-sd, 0, 0], "#e6dcc0", 11105 + sd);
  s += litPlane(K, Ls, [[-2.6, 3, -1.5], [2.6, 3, -1.5], [2.6, 3, Wz], [-2.6, 3, Wz]], [0, -1, 0], "#e9e2d2", 11108);
  // the pin board + cards
  const Bd = P.board;
  S.add([0, 1.7, Wz], boxL(K, Ls, [Bd.x0, Bd.y0, Wz - 0.04], [Bd.x1, Bd.y1, Wz], "#9a7a54", 11110, { cols: { front: "#a8865c" } }) + beam3(K, Ls, [Bd.x0 - 0.03, Bd.y1 + 0.02, Wz - 0.05], [Bd.x1 + 0.03, Bd.y1 + 0.02, Wz - 0.05], 0.06, 0.05, HK.timberD, 11111) + beam3(K, Ls, [Bd.x0 - 0.03, Bd.y0 - 0.02, Wz - 0.05], [Bd.x1 + 0.03, Bd.y0 - 0.02, Wz - 0.05], 0.06, 0.05, HK.timberD, 11112), 0.3);
  const kinds = ["n", "n", "sil", "tramp", "n", "police", "sil", "n", "n", "sil", "n", "tramp", "n", "sil", "n", "n", "tramp", "sil", "n", "n", "sil"], cross = [1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0];
  kinds.forEach((k_, i) => { const col = i % 7, row = Math.floor(i / 7), x = Bd.x0 + 0.26 + col * 0.52 + (row % 2 ? 0.1 : 0) + 0.04 * (h2(i, 7) - 0.5), y = Bd.y1 - 0.06 - row * 0.44; const d = decal(K, [x, y, Wz - 0.045], [1, 0, 0], [0, -1, 0], 0.00105, () => portraitCard(k_, 11200 + i * 37, { cross: cross[i], pin: i % 3 ? PAL.rust : PAL.gold }), { nr: [0, 0, -1] }); if (d) S.add([x, y, Wz - 0.05], d.svg, -2.5); });
  [[farmSketch, [2.15, 2.2, Wz - 0.01], 0.0011], [() => HKD.newspaper({}), [2.15, 1.55, Wz - 0.01], 0.0011]].forEach(([f, p, m]) => { const d = decal(K, p, [1, 0, 0], [0, -1, 0], m, () => f(), { nr: [0, 0, -1] }); if (d) S.add(p, d.svg, -2.5); });
  // the desk
  const D = P.desk;
  S.add([0.1, 0.4, 2.3], boxL(K, Ls, [D.x0, D.y - 0.05, D.z0], [D.x1, D.y, D.z1], HK.timber, 11300, { grain: "top" }) + boxL(K, Ls, [D.x0 + 0.03, 0, D.z0 + 0.05], [D.x0 + 0.5, D.y - 0.05, D.z1 - 0.02], HK.timberD, 11301) + boxL(K, Ls, [D.x1 - 0.5, 0, D.z0 + 0.05], [D.x1 - 0.03, D.y - 0.05, D.z1 - 0.02], HK.timberD, 11302) + [0, 1, 2].map((k) => (decal(K, [D.x0 + 0.265, D.y - 0.2 - k * 0.22, D.z0 + 0.045], [1, 0, 0], [0, -1, 0], 0.0007, () => poly(pp(-300, -120, 300, -120, 300, 120, -300, 120), HK.timber, { seed: 11303 + k, w: 2.4 }) + shape(ell(0, 0, 30, 14, 8), PAL.gold, { seed: 11306 + k, w: 2 }), { nr: [0, 0, -1] }) || { svg: "" }).svg).join(""), 0.1);
  [[[-0.55, D.y, 2.25], 0.0011, () => papersCard()], [[-0.1, D.y, 2.15], 0.0009, () => inkwellCard()], [[0.2, D.y, 2.4], 0.0011, () => papersCard(11085)], [[-0.75, D.y, 2.45], 0.001, () => phoneCard()], [[P.lamp[0], D.y, P.lamp[2]], 0.0011, () => deskLamp(lamp)]].forEach(([p, m, f]) => S.card(card(K, p, m, f), -0.7));   // desk props always draw after the desk (the base never pops behind its edge)
  S.add([0.1, 0.4, 1.4], [[-0.15, 1.2], [0.35, 1.2], [-0.15, 1.6], [0.35, 1.6]].map(([x, z], k) => boxL(K, Ls, [x, 0, z], [x + 0.05, 0.46, z + 0.05], HK.timberD, 11310 + k)).join("") + boxL(K, Ls, [-0.17, 0.46, 1.18], [0.42, 0.5, 1.67], HK.timber, 11315) + boxL(K, Ls, [-0.17, 0.5, 1.62], [0.42, 1.0, 1.67], HK.timber, 11316), 0);
  for (const e of extra) S.card(card(K, e.pos, e.mpp || 0.0021, e.build, e.o || {}), e.bias || 0);
  s += S.out();
  if (grade) s += nightGrade(gradeLights(K, Ls), o.night ?? 0.45, uid("ngp"));
  return s;
}
