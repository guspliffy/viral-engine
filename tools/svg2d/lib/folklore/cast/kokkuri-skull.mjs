// KOKKURI'S HEAD (the coin game, C1). USAGE for the shot writer: kokkuri.mjs. Here: how it is made.
//   skull({ x, y, k (px from the brow to the chin, mouth shut), yaw (deg, + = its nose to the right of the screen), pitch (deg nose down; 14 = it hangs and looks at us), roll (deg, + = clockwise), jaw 0..1, talk 0..1, look [x, y] -1..1, light 0..1 (eye lights),
//           earL, earR -1 (laid back) .. 1 (pricked), t (life: hair, ears), wind [x, y] (hair is blown), spit { len 0..1, u, drop } | null, dark 0..1 (falls out of the light), fine 0..1 (detail; default from k), seed })
//     -> { back (fur + ears behind the bone), jaw (throat, tongue, lower jaw), front (skull, teeth, fur over it), svg = all three, at { eyeL eyeR nose lip teeth chin fangL fangR spit earL earR neck mouth crown : [x, y] on the screen } }
import * as KL from "../../legend-ko-look.mjs";
import { clamp, lerp, mix, E, M, RAD, TAU, rnd, sm, fill, line, inked, soft, poly, blade, lensD, brush, hull, noise3, camera, trace, newField, spread, blur, loops, pathOf, U, r1, r2 } from "./kokkuri-kit.mjs";

// ---------------------------------------------------------------- the carved forms (units: 1 = 1000 local px; z = along the snout, y = up out of the crown, x = its left / right, mirrored)
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }, smax = (a, b, k) => -smin(-a, -b, k);
const ell = (x, y, z, a, b, c) => { const k0 = Math.hypot(x / a, y / b, z / c), k1 = Math.hypot(x / (a * a), y / (b * b), z / (c * c)); return k1 < 1e-6 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1; };
const cap = (x, y, z, ax, ay, az, bx, by, bz, r1, r2) => { const dx = bx - ax, dy = by - ay, dz = bz - az, px = x - ax, py = y - ay, pz = z - az; let h = (px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz); h = h < 0 ? 0 : h > 1 ? 1 : h; return Math.hypot(px - dx * h, py - dy * h, pz - dz * h) - (r1 + (r2 - r1) * h); };
const unit = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); };
const O = [0.318, 0.1, 0.43], A = unit([0.36, 0.2, 0.91]);           // the eye hole: its middle and where it looks
const sock = (x, y, z) => { const px = x - O[0], py = y - O[1], pz = z - O[2], h = px * A[0] + py * A[1] + pz * A[2], q = Math.hypot(px - h * A[0], py - h * A[1], pz - h * A[2]); return [h, q]; };
const nose = (x, y, z) => smin(cap(x, y, z, 0.058, -0.085, 1.45, 0.05, -0.03, 1.16, 0.05, 0.046), cap(x, y, z, 0.022, 0.0, 1.4, 0.0, 0.14, 1.1, 0.062, 0.014), 0.035);
// the snout hangs: everything in front of the eyes sinks (rest -> bent); all parts are drawn at rest and bent together
const SH = 0.48, shr = (z) => { const u = z - 0.28; return u <= 0 ? 0 : u < 0.3 ? SH * u * u / 0.6 : SH * (u - 0.15); };
const SQ = 0.84, zin = (z) => (z < 0.45 ? z : 0.45 + (z - 0.45) / SQ), zout = (z) => (z < 0.45 ? z : 0.45 + (z - 0.45) * SQ);        // and the snout is drawn a little shorter than it was carved
export const bent = (p) => [p[0], p[1] - shr(p[2]), zout(p[2])];
export function sdSkull(x, y, z) {
  const sx = x; x = Math.abs(x);
  let d = smin(ell(x, y - 0.06, z + 0.15, 0.4, 0.35, 0.48), ell(x, y - 0.16, z - 0.24, 0.32, 0.21, 0.28), 0.12);
  d = smin(d, cap(x, y, z, 0, -0.01, 0.42, 0, -0.075, 0.95, 0.225, 0.1), 0.09);                                        // snout
  d = smin(d, ell(x, y + 0.095, z - 1.2, 0.158, 0.135, 0.2), 0.07);                                                          // its end
  d = smin(d, cap(x, y, z, 0, 0.15, 0.46, 0, 0.03, 1.16, 0.05, 0.042), 0.06);                                               // the long ridge
  d = smin(d, Math.min(cap(x, y, z, 0.325, -0.1, 0.5, 0.205, -0.14, 0.78, 0.064, 0.056), cap(x, y, z, 0.205, -0.14, 0.78, 0.14, -0.165, 1.12, 0.056, 0.05)), 0.06);                                      // tooth rows
  d = smin(d, cap(x, y, z, 0.115, -0.0, 1.02, 0.156, -0.17, 1.22, 0.034, 0.056), 0.04);                                       // roots of the fangs
  const [h, q] = sock(x, y, z);
  d = smin(d, Math.hypot(q - 0.182, h * 0.85) - 0.048, 0.05);                                                                // the ring round the eye
  d = smin(d, cap(x, y, z, 0.12, 0.22, 0.53, 0.44, 0.315, 0.33, 0.055, 0.036), 0.05);                                       // the brow: low in the middle
  d = smin(d, cap(x, y, z, 0.44, 0.25, 0.27, 0.53, 0.12, 0.16, 0.028, 0.012), 0.03);                                       // a thorn behind the eye
  d = smin(d, smin(cap(x, y, z, 0.44, -0.05, 0.44, 0.56, -0.09, 0.17, 0.055, 0.045), cap(x, y, z, 0.56, -0.09, 0.17, 0.43, -0.06, -0.22, 0.045, 0.04), 0.02), 0.05);   // cheek arch
  d = smax(d, -(ell(x - 0.215, y + 0.03, z - 0.74, 0.034, 0.03, 0.07)), 0.03);                                              // hole in the cheek bone
  d = smax(d, -(ell(x - 0.32, y + 0.02, z - 0.74, 0.1, 0.055, 0.17)), 0.05);                                               // sunken cheek
  d = smax(d, -Math.max(Math.hypot(q, 0) - (0.15 - 0.05 * Math.max(0, -h)), -h - 0.17, h - 0.3), 0.022);                   // the eye hole, deep
  d = smax(d, -nose(x, y, z), 0.014);
  d = smax(d, -0.215 - y + 0.02 * Math.sin(z * 9), 0.03);                                                                  // flat underneath
  if (sx < 0) d = smax(d, -cap(sx, y, z, -0.55, 0.0, 0.04, -0.6, -0.16, 0.08, 0.035, 0.05), 0.015);                      // one arch is broken
  return d;
}
const HIN = [0.31, -0.17, -0.04];
export function sdJaw(x, y, z) {
  x = Math.abs(x); const Y = y * 0.78; x = x / (1 + 0.24 * clamp(1 - z / 1.0));
  let d = smin(cap(x, Y, z, 0.31, -0.17, 0.0, 0.225, -0.262, 0.5, 0.05, 0.052), cap(x, Y, z, 0.225, -0.262, 0.5, 0.108, -0.262, 1.1, 0.052, 0.05), 0.03);
  d = smin(d, ell(x, y + 0.32, z - 1.12, 0.145, 0.072, 0.125), 0.06); d = smin(d, cap(x, y, z, 0.31, -0.2, 0.02, 0.33, 0.02, 0.03, 0.055, 0.03), 0.05);
  d = smin(d, cap(x, y, z, 0.31, -0.21, 0.02, 0.32, -0.3, -0.1, 0.05, 0.025), 0.05);
  return smax(d, y + 0.262 - 0.5 * Math.max(0, 0.12 - z), 0.02);
}

// ---------------------------------------------------------------- one view of a form, cut into flat shapes (kept: the same view is cut only once)
const LK = unit([-0.24, 0.3, 1]), LC = unit([-0.1, -0.86, 0.42]), LR = unit([0.05, 0.93, -0.3]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const CACHE = new Map(); const keep = (k, f) => { if (CACHE.has(k)) return CACHE.get(k); if (CACHE.size > 90) CACHE.delete(CACHE.keys().next().value); const v = f(); CACHE.set(k, v); return v; };
const BOX_S = [-1.0, -0.95, 1.0, 1.35], BOX_J = [-1.0, -0.6, 1.0, 1.85];
function boxOf(cam, pts, pad) { let a = 9, b = 9, c = -9, d = -9; for (const p of pts) { const q = cam.pr(p); a = Math.min(a, q[0] / U); b = Math.min(b, q[1] / U); c = Math.max(c, q[0] / U); d = Math.max(d, q[1] / U); } return [a - pad, b - pad, c + pad, d + pad]; }
const SK_PTS = [[0.64, 0, 0.2], [-0.64, 0, 0.2], [0, 0.42, -0.1], [0, 0.1, -0.65], [0.16, -0.15, 1.4], [-0.16, -0.15, 1.4], [0, 0.05, 1.4], [0.4, 0.3, 0.3], [-0.4, 0.3, 0.3], [0, -0.3, -0.2], [0.25, -0.24, 0.5], [-0.25, -0.24, 0.5]];
const JW_PTS = [[0.48, 0.05, 0], [-0.48, 0.05, 0], [0.46, -0.35, -0.1], [-0.46, -0.35, -0.1], [0.12, -0.4, 1.24], [-0.12, -0.4, 1.24], [0, -0.25, 1.26]];
const hairline = (x, y, z) => { const a = Math.atan2(x, y) / RAD, s = Math.abs(a); return 0.1 + 0.2 * Math.exp(-((s / 15) ** 2)) - 0.13 * sm(14, 48, s) - 0.15 * sm(40, 100, s) + 0.16 * sm(95, 125, s) - 0.1 * sm(150, 175, s) + 0.035 * Math.sin(a * 0.31) + 0.02 * Math.sin(a * 0.83 + 2); };
function cut(which, cam, cells) {
  const S = which === "skull", sd0 = S ? sdSkull : sdJaw, sdf = (x, y, zw) => { const z = zin(zw); return sd0(x, y + shr(z), z); }, box = boxOf(cam, (S ? SK_PTS : JW_PTS).map(bent), 0.05), cell = 1.8 / cells, G = trace(sdf, cam, box, cell), { W, H } = G;
  const tone = newField(G, 0), warm = newField(G, 0), rim = newField(G, 0), hole = newField(G, -1), gum = newField(G, -1), fur = newField(G, -1), edge = newField(G, 0), stain = newField(G, 0), mask = newField(G, 0);
  const lk = cam.toM(...LK), lc = cam.toM(...LC), lr = cam.toM(...LR);
  const eyeP = cam.toM(0, 0, 5.2), OB = bent(O);
  // does the look towards this point go in through an eye hole first?   (nothing may ever be seen through the head)
  const thru = (x, y, z, lim) => { for (const sg of [1, -1]) { const X = x * sg, EX = eyeP[0] * sg, da = (X - EX) * A[0] + (y - eyeP[1]) * A[1] + (z - eyeP[2]) * A[2], h0 = (EX - O[0]) * A[0] + (eyeP[1] - OB[1]) * A[1] + (eyeP[2] - OB[2]) * A[2], u = -h0 / (da || 1e-9); if (u > 0 && u < lim && Math.hypot(EX + (X - EX) * u - O[0], eyeP[1] + (y - eyeP[1]) * u - OB[1], eyeP[2] + (z - eyeP[2]) * u - OB[2]) < 0.15) return true; } return false; };
  if (S) for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (G.hit[k]) continue; const p = cam.toM((box[0] + i * cell) * 1.2, -(box[1] + j * cell) * 1.2, 5.2 - 5.2 * 1.2); if (thru(p[0], p[1], p[2], 1)) { G.hit[k] = 2; G.z[k] = 5; } }
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) {
    const k = j * W + i; if (!G.hit[k]) continue; mask[k] = 1; if (G.hit[k] === 2) { hole[k] = 0.16; tone[k] = 0.1; continue; } const x = G.P[k * 3], yw = G.P[k * 3 + 1], zw = G.P[k * 3 + 2], z = zin(zw), y = yw + shr(z), n = [G.N[k * 3], G.N[k * 3 + 1], G.N[k * 3 + 2]];
    let ao = 0; for (const [q, w] of [[0.03, 9], [0.08, 4.4], [0.17, 1.5]]) ao += (q - sdf(x + n[0] * q, yw + n[1] * q, zw + n[2] * q)) * w; ao = clamp(1 - ao * 1.15);
    const st = noise3(x * 13, y * 13, z * 3.4) * 0.6 + noise3(x * 31 + 9, y * 31, z * 8) * 0.4, big = noise3(x * 4.2 + 3, y * 4.2, z * 3);
    const f = Math.max(0, dot(n, lk)), low = Math.max(0, dot(n, lc));
    tone[k] = ao * (0.14 + 0.8 * f ** 2.5 + (S ? 0.26 + 0.12 * sm(1.0, 1.2, z) : 0.85) * low) + (S ? 0.34 * Math.exp(-((x / 0.075) ** 2)) * sm(0.5, 0.75, z) * sm(1.3, 1.12, z) : 0) - 0.2 * sm(0.2, 0.44, y) + st * 0.085 + big * 0.05; warm[k] = low * ao + st * 0.1; rim[k] = dot(n, lr) + st * 0.05; stain[k] = big * 0.6 + st * 0.6;
    if (S) { const ax = Math.abs(x), [h, q] = sock(ax, y, z), sd = Math.max(q - 0.143, h - 0.12); const inE = q < 0.158 && h < 0.05; hole[k] = inE ? 0.05 - h + st * 0.02 : -sd; if (inE) rim[k] = 0; else if (thru(x, yw, zw, 0.985)) { hole[k] = 0.16; rim[k] = 0; } const nd = nose(ax, y, z); if (nd < 0.008 && z > 1.0) hole[k] = Math.max(hole[k], clamp((1.33 - z) * 1.6, 0.015, 0.12)); const pit = ell(ax - 0.17, y + 0.02, z - 0.74, 0.03, 0.028, 0.07); if (pit < 0.01) hole[k] = Math.max(hole[k], 0.12);
      gum[k] = (-0.125 + 0.05 * sm(0.95, 1.25, z) + 0.025 * Math.sin(z * 34 + ax * 9) + st * 0.05 - y) * 5 * sm(0.36, 0.5, z); fur[k] = hole[k] > 0 ? -1 : (hairline(x, y, z) - z + st * 0.03) * 6; }
    else { gum[k] = (y + 0.315 + 0.02 * Math.sin(z * 40) + st * 0.04) * 6 * sm(0.3, 0.45, z); fur[k] = (0.06 - z) * 6; }
  }
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const k = j * W + i; if (!G.hit[k]) continue; let e = 0; for (const q of [k - 1, k + 1, k - W, k + W]) if (G.hit[q] === 1) e = Math.max(e, G.z[k] - G.z[q]); edge[k] = hole[k] > 0.02 ? 0 : clamp((e - 1.9 * cell) / (4 * cell)); }
  for (const f of [tone, warm, rim, hole, gum, fur, stain]) spread(G, f); blur(G, tone, 1); blur(G, hole, 1); blur(G, edge, 1);
  const P = (f, lv, o) => pathOf(loops(G, f, lv, o)), sil = loops(G, mask, 0.5, { edge: true, smooth: 1, tol: 0.16, minA: 12 });
  // is a point of the form in view?   -> its tone, or -1
  const vis = (p0) => { const p = bent(p0), s = cam.pr(p), i = Math.round((s[0] / U - box[0]) / cell), j = Math.round((s[1] / U - box[1]) / cell); if (i < 1 || j < 1 || i >= W - 1 || j >= H - 1) return -1; const k = j * W + i; if (!G.hit[k]) return -1; const v = cam.toV(...p), dist = Math.hypot(v[0], v[1], v[2] - 5.2); return dist < G.z[k] + 0.03 ? Math.max(0, tone[k]) : -1; };
  return { sil: pathOf(sil), d0: P(tone, 0.42, { minA: 9 }), d1: P(tone, 0.63, { minA: 9 }), l1: P(tone, 0.82, { minA: 7 }), l2: P(tone, 0.93, { minA: 5 }), warm: P(warm, 0.52), rim: P(rim, 0.8), h0: P(hole, 0.0, { minA: 9 }), h1: P(hole, 0.042, { minA: 5 }), gum: P(gum, 0, { minA: 9 }), gum2: P(gum, 0.22, { minA: 9 }), fur: P(fur, 0, { minA: 20 }), edge: P(edge, 0.3, { minA: 4 }), stain: P(stain, 0.36, { minA: 14 }), vis, cell };
}

// ---------------------------------------------------------------- marks that sit ON the bone: cracks, sutures, pores, hatchings (found once, on the form itself)
const onForm = (sdf, p) => { let [x, y, z] = p; for (let i = 0; i < 9; i++) { const d = sdf(x, y, z), e = 0.004, g = unit([sdf(x + e, y, z) - sdf(x - e, y, z), sdf(x, y + e, z) - sdf(x, y - e, z), sdf(x, y, z + e) - sdf(x, y, z - e)]); x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; } return [x, y, z]; };
const nrm = (sdf, p) => { const e = 0.005; return unit([sdf(p[0] + e, p[1], p[2]) - sdf(p[0] - e, p[1], p[2]), sdf(p[0], p[1] + e, p[2]) - sdf(p[0], p[1] - e, p[2]), sdf(p[0], p[1], p[2] + e) - sdf(p[0], p[1], p[2] - e)]); };
let MARKS = null;
function marks() {
  if (MARKS) return MARKS; const cr = [], seams = [], ha = [], por = [], S = (p) => onForm(sdSkull, p);
  const walk = (a, b, n, amp, s, w, to = cr, branch = 0) => { const L = []; for (let i = 0; i <= n; i++) { const u = i / n, q = Math.sin(Math.PI * Math.min(1, u * 1.4)); L.push(S([lerp(a[0], b[0], u) + (rnd(s, i) - 0.5) * amp * q * 2, lerp(a[1], b[1], u) + (rnd(s + 3, i) - 0.5) * amp * q, lerp(a[2], b[2], u) + (rnd(s + 7, i) - 0.5) * amp * q * 1.6])); if (branch && i > 1 && i < n && rnd(s + 9, i) < branch) { const c = L[i]; walk(c, [c[0] + (rnd(s, i + 40) - 0.5) * 0.16, c[1] - 0.02, c[2] + (rnd(s, i + 50) - 0.5) * 0.2], 3, amp, s + i * 13, w * 0.6, to); } } to.push({ L, w }); };
  walk([0.09, 0.42, 0.12], [0.16, 0.26, 0.56], 8, 0.03, 1, 1, cr, 0.45); walk([-0.2, 0.36, 0.06], [-0.13, 0.22, 0.62], 8, 0.035, 2, 1.1, cr, 0.4); walk([-0.05, 0.2, 0.62], [-0.12, 0.02, 0.98], 7, 0.025, 3, 0.8, cr, 0.4); walk([0.07, 0.16, 0.72], [0.1, 0.02, 1.0], 5, 0.02, 4, 0.7, cr, 0.3);
  walk([0.36, 0.3, 0.32], [0.25, 0.36, 0.16], 5, 0.02, 5, 0.8, cr, 0.3); walk([-0.3, 0.33, 0.33], [-0.22, 0.4, 0.05], 5, 0.02, 6, 0.8, cr, 0.3); walk([0.5, -0.04, 0.3], [0.56, -0.1, 0.1], 5, 0.02, 7, 0.7); walk([-0.5, -0.04, 0.36], [-0.55, -0.08, 0.2], 4, 0.02, 8, 0.8); walk([0.13, 0.0, 1.06], [0.15, -0.1, 1.2], 4, 0.012, 9, 0.6); walk([-0.13, 0.0, 1.0], [-0.15, -0.12, 1.12], 4, 0.012, 10, 0.7, cr, 0.4);
  walk([0, 0.44, 0.05], [0, 0.23, 0.52], 13, 0.016, 21, 0.7, seams); for (const s of [1, -1]) { walk([0, 0.24, 0.5], [s * 0.1, 0.2, 0.56], 5, 0.014, 22 + s, 0.7, seams); walk([s * 0.055, 0.18, 0.55], [s * 0.05, 0.07, 1.16], 9, 0.007, 25 + s, 0.55, seams); walk([s * 0.2, 0.0, 0.62], [s * 0.12, 0.04, 0.95], 6, 0.012, 28 + s, 0.6, seams); }
  // hatchings: short strokes across the form, drawn only where it lies in shadow
  for (let i = 0; i < 900; i++) { const z = lerp(-0.1, 1.36, rnd(i, 1)), a = rnd(i, 2) * TAU, r = z < 0.5 ? 0.6 : 0.34, p = S([Math.sin(a) * r, Math.cos(a) * r - 0.03, z]), n = nrm(sdSkull, p); if (p[1] < -0.19) continue; const [h, q] = sock(Math.abs(p[0]), p[1], p[2]); if (q < 0.15 && h < 0.03) continue; const ax = z > 0.6 ? [0, 0, 1] : [Math.sign(p[0]) * 0.5, -0.4, 0.75], t = unit([ax[0] - n[0] * dot(ax, n), ax[1] - n[1] * dot(ax, n), ax[2] - n[2] * dot(ax, n)]), l = 0.025 + 0.05 * rnd(i, 3), sk = (rnd(i, 5) - 0.5) * 0.3; ha.push({ a: [p[0] - t[0] * l, p[1] - t[1] * l, p[2] - t[2] * l], b: [p[0] + t[0] * l + sk * l, p[1] + t[1] * l, p[2] + t[2] * l], p, n, w: 0.5 + rnd(i, 4), k: rnd(i, 6) }); }
  // round the eye holes, inwards
  for (const s of [1, -1]) for (let i = 0; i < 46; i++) { const a = i / 46 * TAU + rnd(i, s) * 0.1, u = unit([A[1], -A[0], 0]), v = [A[1] * u[2] - A[2] * u[1], A[2] * u[0] - A[0] * u[2], A[0] * u[1] - A[1] * u[0]], at = (r, h) => { const q = [0, 1, 2].map((c) => O[c] + (u[c] * Math.cos(a) + v[c] * Math.sin(a)) * r + A[c] * h); return [q[0] * s, q[1], q[2]]; }; const o = 0.17 + 0.05 * rnd(i, 7 + s); ha.push({ a: at(o, 0.045), b: at(0.142, -0.02), p: at(0.165, 0.035), n: null, eye: 1, w: 0.5 + 0.9 * rnd(i, 8 + s), k: rnd(i, 9 + s) }); }
  for (let i = 0; i < 90; i++) { const z = lerp(0.3, 1.34, rnd(i, 31)), a = (rnd(i, 32) - 0.5) * 3.4, p = S([Math.sin(a) * 0.35, Math.cos(a) * 0.35, z]); por.push({ p, r: 0.0025 + 0.005 * rnd(i, 33) ** 3 }); }
  return (MARKS = { cr, seams, ha, por });
}
// ---------------------------------------------------------------- teeth [x, y, z, length, width, lean outwards, lean forwards, kind]
const UP = []; { const T = [[0.026, -0.19, 1.365, 0.085, 0.045, 0.02, 0.2], [0.078, -0.19, 1.35, 0.095, 0.045, 0.06, 0.2], [0.115, -0.19, 1.315, 0.12, 0.046, 0.12, 0.2], [0.158, -0.18, 1.225, 0.31, 0.092, 0.16, 0.14, 1], [0.158, -0.19, 1.125, 0.07, 0.038, 0.1, 0.05], [0.166, -0.19, 1.05, 0.11, 0.046, 0.1, 0.0], [0.178, -0.19, 0.975, 0.075, 0.046, 0.1, -0.05], [0.192, -0.19, 0.895, 0.125, 0.055, 0.1, -0.05], [0.21, -0.19, 0.805, 0.085, 0.055, 0.1, -0.08], [0.238, -0.185, 0.71, 0.14, 0.07, 0.1, -0.1], [0.276, -0.18, 0.61, 0.095, 0.066, 0.1, -0.1], [0.322, -0.18, 0.52, 0.075, 0.06, 0.1, -0.1]]; T.forEach((q, i) => { for (const s of [1, -1]) if (!(s < 0 && (i === 4 || i === 1))) UP.push({ q, s, i }); }); }
const LO = []; { const T = [[0.024, -0.27, 1.2, 0.07, 0.036, 0.04, 0.25], [0.07, -0.27, 1.19, 0.075, 0.036, 0.1, 0.22], [0.118, -0.27, 1.13, 0.235, 0.068, 0.2, 0.16, 1], [0.126, -0.27, 1.03, 0.06, 0.04, 0.1, 0], [0.136, -0.27, 0.955, 0.1, 0.05, 0.1, -0.05], [0.165, -0.27, 0.865, 0.085, 0.052, 0.1, -0.05], [0.188, -0.27, 0.77, 0.12, 0.062, 0.1, -0.08], [0.215, -0.265, 0.665, 0.1, 0.07, 0.1, -0.1], [0.24, -0.26, 0.565, 0.08, 0.06, 0.1, -0.1]]; T.forEach((q, i) => { for (const s of [1, -1]) if (!(s > 0 && i === 3)) LO.push({ q, s, i }); }); }
function tooth(cam, { q, s, i }, dir, ow, fine, wet) {
  const [x, y, z, L0, w, lx, lz, big] = q, L = L0 * (0.86 + 0.28 * rnd(i + 3, s + dir)), a = [x * s, y, z], ax = unit([lx * s, dir, lz]), curl = big ? 0.16 : 0.06, tip = [a[0] + ax[0] * L - s * lx * curl * L * 2, a[1] + ax[1] * L, a[2] + ax[2] * L - curl * L];
  const pj = (v) => cam.pr(bent(v)), A0 = pj(a), T = pj(tip), Mi = pj([a[0] + ax[0] * L * 0.55 + s * lx * L * 0.12, a[1] + ax[1] * L * 0.55, a[2] + ax[2] * L * 0.6 + curl * L * 0.25]), dx = T[0] - A0[0], dy = T[1] - A0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, h = w * U / 2 * (0.82 + 0.3 * rnd(i, s + 5));
  const B = [A0[0] - dx * 0.07, A0[1] - dy * 0.07], p = [[B[0] + nx * h * 0.82, B[1] + ny * h * 0.82], [lerp(A0[0], Mi[0], 0.35) + nx * h * 1.08, lerp(A0[1], Mi[1], 0.35) + ny * h * 1.08], [Mi[0] + nx * h * 0.72, Mi[1] + ny * h * 0.72], [T[0] + nx * h * 0.13, T[1] + ny * h * 0.13], [T[0] - nx * h * 0.13, T[1] - ny * h * 0.13], [Mi[0] - nx * h * 0.72, Mi[1] - ny * h * 0.72], [lerp(A0[0], Mi[0], 0.35) - nx * h * 1.08, lerp(A0[1], Mi[1], 0.35) - ny * h * 1.08], [B[0] - nx * h * 0.82, B[1] - ny * h * 0.82]];
  const on = (u, v) => [lerp(B[0], T[0], u) + (Mi[0] - (A0[0] + T[0]) / 2) * 4 * u * (1 - u) * 0.9 + nx * h * v * (1 - u * u), lerp(B[1], T[1], u) + (Mi[1] - (A0[1] + T[1]) / 2) * 4 * u * (1 - u) * 0.9 + ny * h * v * (1 - u * u)];
  const lit = nx * -0.8 + ny * 0.1 > 0 ? 1 : -1;       // the candle's side of the tooth
  const d = soft(p); let s1 = inked(d, M.tooth, ow);
  s1 += fill(soft([on(0, -lit), on(0.35, -lit * 1.02), on(0.7, -lit * 0.95), on(0.97, 0), on(0.6, -lit * 0.25), on(0.25, -lit * 0.18), on(0, -lit * 0.3)]), M.toothS) + fill(soft([on(0, 1), on(0.16, 0.7), on(0.24 + 0.1 * rnd(i, 8), 0.1), on(0.17, -0.6), on(0, -1)]), mix(M.toothS, M.gumD, 0.55), 0.8);
  if (fine > 0.3 || big) s1 += fill(lensD(on(0.26, lit * 0.62), on(0.74, lit * 0.5), h * 0.17, 0.02), M.boneL) + (wet ? fill(lensD(on(0.3, lit * 0.35), on(big ? 0.5 : 0.42, lit * 0.36), h * 0.12), E.glint) : "");
  if (big) s1 += fill(brush([on(0.04, -0.15), on(0.22, 0.12), on(0.36, -0.08), on(0.55, 0.06)], ow * 0.75), M.boneC, 0.75) + (fine > 0.6 ? fill(brush([on(0.22, 0.12), on(0.3, 0.45), on(0.38, 0.5)], ow * 0.5), M.boneC, 0.6) : "");
  return { z: A0[2], svg: s1, tip: T, s, big, i };
}

// ---------------------------------------------------------------- the fur round the head: tufts rooted on the form
const HAIRS = []; { for (let row = 0; row < 8; row++) { const n = 64 - row * 3; for (let i = 0; i < n; i++) { const phi = (i + 0.5 * (row % 2) + (rnd(i, row) - 0.5) * 0.9) / n * 360 - 180, a = Math.abs(phi), zf = hairline(Math.sin(phi * RAD), Math.cos(phi * RAD), 0), g = 0.03 * row, wide = 0.4 + g * 0.8 + 0.15 * sm(55, 115, a) * (1 - sm(150, 180, a) * 0.6), high = a < 90 ? 0.39 + g * 0.5 : 0.33 + g; const root = [Math.sin(phi * RAD) * wide, 0.03 + Math.cos(phi * RAD) * high, zf - row * 0.075 + 0.02 - 0.02 * rnd(i, row + 5)], o = 0.3 + 0.35 * rnd(i, row + 9) + 0.55 * sm(48, 100, a), side = (rnd(i, row + 30) - 0.5) * 0.9 + 0.35 * Math.sin(phi * 0.13 + row); const dir = unit([Math.sin(phi * RAD) * o + side * 0.5 * Math.cos(phi * RAD), Math.cos(phi * RAD) * o - side * 0.5 * Math.sin(phi * RAD) - 0.5 * sm(50, 120, a), -0.7 + 0.2 * sm(48, 95, a)]); HAIRS.push({ root, dir, phi, row, i, L: (0.1 + 0.13 * rnd(i, row + 17) ** 1.5) * (0.85 + 0.12 * row) * (1 + 1.25 * sm(48, 95, a)), w: (0.022 + 0.022 * rnd(i, row + 21)) * (1 + 0.45 * sm(48, 95, a)), s: rnd(i, row + 25) }); } } }
const FR = [];
function furOf(cam, side, t, wind, ow, fine, ins = []) { // side 1 = in front of the bone, -1 = behind it
  const list = []; for (const h of HAIRS) { const cp = Math.cos(h.phi * RAD), n = unit([Math.sin(h.phi * RAD), cp, 0.12 + 0.5 * Math.max(0, cp)]), v = cam.toV(...n), f = Math.abs(h.phi) < 128 && v[2] > 0.13 + 0.12 * sm(60, 110, Math.abs(h.phi)); if ((side > 0) !== f || (fine < 0.25 && h.s > 0.72)) continue; const r = cam.pr(h.root), sw = Math.sin(t * 1.7 + h.phi * 0.07 + h.row) * 0.02, tip = cam.pr([h.root[0] + h.dir[0] * h.L, h.root[1] + h.dir[1] * h.L, h.root[2] + h.dir[2] * h.L]); let dx = tip[0] - r[0], dy = tip[1] - r[1] + 30 * h.s; const l = Math.hypot(dx, dy), m = 48 + 40 * h.s; if (l < m) { dx *= m / (l || 1); dy *= m / (l || 1); } dx += wind[0] * h.L * 900 + sw * 900 * h.s; dy += wind[1] * h.L * 900; list.push({ x: r[0], y: r[1], dx, dy, w: h.w * U * (side > 0 ? 0.8 : 1.6), z: r[2], h, up: -dy / (Math.hypot(dx, dy) || 1), out: v[1], face: v[2] }); }
  list.sort((a, b) => a.z - b.z); let s = ""; const N = side < 0 ? 5 : 7, wait = [...ins].sort((a, b) => a.z - b.z);
  for (let g = 0; g < N; g++) { const L = list.slice(Math.floor(g * list.length / N), Math.floor((g + 1) * list.length / N)); while (wait.length && (!L.length || wait[0].z < L[0].z)) s += wait.shift().svg; let a = "", b = "", c = "", w = ""; for (const q of L) { const cv = (q.h.s - 0.5) * 0.7, k2 = rnd(q.h.i, q.h.row + 40), nx = -q.dy * 0.22 * (k2 - 0.5), ny = q.dx * 0.22 * (k2 - 0.5); a += blade(q.x, q.y, q.dx, q.dy, q.w, cv); if (q.h.s > 0.45) b += blade(q.x + q.dx * 0.05, q.y + q.dy * 0.05, q.dx * 0.8 + nx, q.dy * 0.8 + ny, q.w * 0.4, cv); if (fine > 0.35 && k2 > 0.35) c += lensD([q.x + q.dx * 0.08 + q.w * 0.2, q.y + q.dy * 0.08], [q.x + q.dx * 0.8 + nx, q.y + q.dy * 0.8 + ny], q.w * 0.055, cv * 0.8); if (q.up > 0.1 && k2 > 0.12 && (side < 0 ? q.out > -0.35 : (q.out > 0.3 && q.face < 0.62) || (q.h.row > 3 && q.out > 0.5))) w += blade(q.x + q.dx * 0.42 + nx * 0.4, q.y + q.dy * 0.42, q.dx * 0.58, q.dy * 0.58, q.w * 0.26, cv * 0.6); }
    s += inked(a, mix(M.furD, M.fur, side < 0 ? 0.06 * g : 0.12 + 0.08 * g), ow * (side > 0 ? 0.26 : 0.4), side > 0 ? M.furD : mix(E.ink, M.furD, 0.35)) + fill(b, mix(M.furD, M.fur, 0.75 + 0.05 * g)) + fill(c, M.furL, 0.62) + fill(w, E.rim, 0.8); }
  s += wait.map((e) => e.svg).join("");
  if (side > 0) { let a = "", b = ""; for (let i = 0; i < 120; i++) { const phi = (i + rnd(i, 51) * 0.8) / 120 * 200 - 100, q = Math.abs(phi), n = unit([Math.sin(phi * RAD), Math.cos(phi * RAD), 0.5]); if (q > 80 || cam.toV(...n)[2] < 0.12) continue; const zf = hairline(Math.sin(phi * RAD), Math.cos(phi * RAD), 0), on = (z) => bent(onForm(sdSkull, [Math.sin(phi * RAD) * 0.45, 0.04 + Math.cos(phi * RAD) * 0.45, z])), p0 = FR[i] ??= [on(zf - 0.05 - 0.05 * rnd(i, 56)), on(zf + 0.035 + 0.1 * rnd(i, 52) ** 3)], r = cam.pr(p0[0]), e = cam.pr(p0[1]), dx = e[0] - r[0] + (rnd(i, 53) - 0.5) * 50, dy = e[1] - r[1]; a += blade(r[0], r[1], dx, dy, 30 + 26 * rnd(i, 54), (rnd(i, 55) - 0.5) * 0.5); if (i % 2) b += blade(r[0], r[1], dx * 0.8, dy * 0.8, 9, (rnd(i, 55) - 0.5) * 0.5); } s += inked(a, mix(M.furD, M.fur, 0.6), ow * 0.3, M.furD) + fill(b, mix(M.fur, M.furL, 0.55)); }
  return s;
}
// ---------------------------------------------------------------- the ears: torn, thin, they act
function ear(cam, s, act, t, ow, fine) {
  const L = 0.68, wd = 0.225, bk = act < 0 ? act * 34 : act * 12, tw = act * 10 + Math.sin(t * 2.3 + s) * 1.2, b = [0.31 * s, 0.33, -0.22], ca = Math.cos((bk - 14) * RAD), sa = Math.sin((bk - 14) * RAD);
  const up = unit([(0.62 - 0.75 * Math.min(0, act)) * s, ca, sa]), f0 = unit([0.34 * s + tw * 0.02 * s, -sa * 0.6 + 0.22, ca]), w = unit([up[1] * f0[2] - up[2] * f0[1], up[2] * f0[0] - up[0] * f0[2], up[0] * f0[1] - up[1] * f0[0]]), nn = [w[1] * up[2] - w[2] * up[1], w[2] * up[0] - w[0] * up[2], w[0] * up[1] - w[1] * up[0]];
  const at = (u, v) => { const c = 0.12 * u * u - 0.05 * v * v; return cam.pr([0, 1, 2].map((q) => b[q] + up[q] * v * L + w[q] * u * wd * s + nn[q] * c * 1.1)); };
  // u -1 inner .. 1 outer edge, v 0 root .. 1 tip; a notch bitten out of the outer edge, a split in the tip
  const sd = s > 0 ? 0 : 1, out = sd ? [[-0.95, -0.12], [-1, 0.18], [-0.78, 0.48], [-0.42, 0.8], [-0.1, 1.0, 1], [0.0, 0.9], [0.12, 0.95, 1], [0.34, 0.74], [0.42, 0.66, 1], [0.24, 0.6, 1], [0.58, 0.52, 1], [0.8, 0.36], [0.62, 0.29, 1], [0.95, 0.2], [1.0, -0.12]] : [[-0.95, -0.12], [-1, 0.2], [-0.76, 0.5], [-0.36, 0.86], [-0.05, 1.04, 1], [0.12, 0.86], [0.3, 0.76, 1], [0.2, 0.68, 1], [0.52, 0.6], [0.72, 0.42, 1], [0.44, 0.34, 1], [0.86, 0.24, 1], [0.96, 0.05], [1.0, -0.12]];
  const crisp = (L) => { let d = ""; L.forEach((q, i) => { const p = at(q[0], q[1]); if (!i) d = `M${Math.round(p[0])} ${Math.round(p[1])}`; else { const a = L[i - 1], bow = q[2] || a[2] ? 0.02 : 0.05, m = at((a[0] + q[0]) / 2 * (1 + bow), (a[1] + q[1]) / 2 + bow * 0.5); d += `Q${Math.round(m[0])} ${Math.round(m[1])} ${Math.round(p[0])} ${Math.round(p[1])}`; } }); return d; };
  const open = cam.toV(...nn)[2] > 0.02, d = crisp(out) + "Z", id = KL.uid("er"), inner = out.map(([u, v, c]) => [u * 0.78 - 0.02, v * 0.88 + 0.01, c]); let h = "", lt = "", vein = "", hair = "";
  for (let i = 0; i < 16; i++) { const u = lerp(-0.85, 0.85, rnd(i, 60 + s)), v = rnd(i, 70 + s) * 0.55; h += lensD(at(u, v), at(u * 0.7, v + 0.22 + 0.14 * rnd(i, 71)), ow * 0.55, 0.03); if (i % 2) lt += lensD(at(u * 0.9, v + 0.1), at(u * 0.6, v + 0.36), ow * 0.4, -0.03); }
  let S = `<clipPath id="${id}"><path d="${d}"/></clipPath>` + inked(d, M.furD, ow * 1.5) + `<g clip-path="url(#${id})">`;
  if (open) { S += fill(crisp(inner) + "Z", M.earIn) + fill(soft([at(-0.9, -0.1), at(-0.62, 0.3), at(-0.3, 0.72), at(-0.16, 0.6), at(-0.2, 0.34), at(0.05, 0.12), at(0.4, 0.2), at(0.8, -0.1)]), mix(M.earIn, M.furD, 0.6)) + fill(soft([at(-0.6, -0.1), at(-0.36, 0.22), at(-0.1, 0.34), at(0.1, 0.04), at(0.3, -0.1)]), M.furD) + fill(soft([at(0.18, 0.2), at(0.3, 0.42), at(0.12, 0.68), at(0.5, 0.45), at(0.6, 0.24)]), mix(M.earIn, M.furL, 0.28), 0.8);
    for (const [u, v, u2, v2] of [[0.1, 0.1, -0.05, 0.8], [0.12, 0.3, 0.45, 0.5], [0.05, 0.42, -0.35, 0.6], [0.3, 0.12, 0.62, 0.36]]) vein += brush([at(u, v), at((u + u2) / 2 + 0.05, (v + v2) / 2), at(u2, v2)], ow * 0.7, 0.8, 0.1); S += fill(vein, M.gumD, 0.65) + (fine > 0.3 ? fill(h, M.furD, 0.7) + fill(lt, mix(M.earIn, M.boneL, 0.3), 0.55) : ""); }
  else S += fill(soft([at(-0.9, 0), at(-0.6, 0.5), at(-0.1, 0.95), at(0.1, 0.5), at(0, 0)]), M.fur) + fill(h, E.ink, 0.6) + fill(lt, M.furL, 0.7);
  S += "</g>"; const i0 = out.findIndex((q) => q[1] > 0.85), rimP = out.slice(1, -1); const pt = (q) => at(q[0] * 0.97, q[1] * 0.985), up1 = rimP.slice(0, i0), dn = rimP.slice(i0 - 1); S += fill(brush(up1.flatMap((q, i) => (i ? [at((q[0] + up1[i - 1][0]) / 2 * 1.02, (q[1] + up1[i - 1][1]) / 2 + 0.01), pt(q)] : [pt(q)])), ow * 1.5, 0.15, 0.5), E.rim); { let d2 = ""; for (let i = 1; i < dn.length; i++) d2 += lensD(pt(dn[i - 1]), pt(dn[i]), ow * (0.55 - 0.03 * i), 0.01); S += fill(d2, E.rim, 0.75); let hd = ""; for (let i = 0; i < 20; i++) { if (rnd(i, 86 + s) > 0.55) continue; const v = 0.12 + 0.8 * (i + rnd(i, 87)) / 20, u = -(1 - v ** 1.7) * 0.98, a = at(u, v), b = at(u - 0.12 - 0.12 * rnd(i, 84), v + 0.02 + 0.1 * rnd(i, 85)); hd += blade(a[0], a[1], b[0] - a[0], b[1] - a[1], 13, 0.1); } S += fill(hd, mix(M.furL, E.rim, 0.45)); }
  for (let i = 0; i < 15; i++) { const u = lerp(-0.95, 0.8, i / 14), a = at(u, -0.08), b2 = at(u * 0.75 + (rnd(i, 80) - 0.5) * 0.4, 0.06 + 0.26 * rnd(i, 81 + s) ** 2); hair += blade(a[0], a[1], b2[0] - a[0], b2[1] - a[1], 26 + 18 * rnd(i, 82), (rnd(i, 83) - 0.5) * 0.4); } S += inked(hair, M.fur, ow * 0.6);
  return { svg: S, tip: at(0, 1), z: cam.pr(b)[2], open };
}

// ================================================================ the head
export const PITCH = 14;
const K0 = (() => { const c = camera(0, PITCH), a = c.pr([0, 0.36, 0.2]), b = c.pr(bent([0, -0.4, 1.17])); return b[1] - a[1]; })(), MID = (() => { const c = camera(0, PITCH), a = c.pr([0, 0.36, 0.2]), b = c.pr(bent([0, -0.4, 1.17])); return (a[1] + b[1]) / 2; })();
export const JAWMAX = 46;
export function skull(o = {}) {
  const { x = 540, y = 780, k = 400, yaw = 0, pitch = PITCH, roll = 0, talk = 0, look = [0, 0], light = 1, earL = 0, earR = 0, t = 0, wind = [0, 0], spit = null, dark = 0 } = o, jaw = clamp(Math.max(o.jaw ?? 0, talk * 0.5)), fine = o.fine ?? clamp((k - 200) / 500), sc = k / K0;
  const q = (v) => Math.round(v * 4) / 4, cam = camera(q(yaw), q(pitch)), ja = jaw * JAWMAX, res = o.res ?? (k > 480 ? 210 : k > 300 ? 170 : 130), ow = Math.max(3.5, k * 0.014) / sc;         // ink, in local px
  // the jaw turns on its hinge: a point of the jaw -> where it is now
  const cj = Math.cos(ja * RAD), sj = Math.sin(ja * RAD), hz = -0.02, hy = -0.17, drop = 0.035 + 0.3 * jaw, J = (p) => { const b = p[1] - hy, c = p[2] - hz; return [p[0], hy + b * cj - c * sj - drop, hz + b * sj + c * cj]; };
  const jcam0 = camera(cam.yaw, cam.pitch), jc = { ...jcam0, toV: (a, b, c) => jcam0.toV(...J([a, b, c])), pr: (p) => jcam0.pr(J(p)), toM: (a, b, c) => { const v = jcam0.toM(a, b, c); return a === 0 && b === 0 && c === 5.2 ? unJ(v, 1) : unJ(v, 0); } };
  function unJ(v, point) { const b = v[1] - (point ? hy - drop : 0), c = v[2] - (point ? hz : 0); return [v[0], (point ? hy : 0) + b * cj + c * sj, (point ? hz : 0) - b * sj + c * cj]; }
  const S = keep(`s${cam.yaw}|${cam.pitch}|${res}`, () => cut("skull", cam, res)), Jw = keep(`j${cam.yaw}|${cam.pitch}|${q(ja)}|${res}`, () => cut("jaw", jc, Math.round(res * 0.85)));
  const pr = (p) => cam.pr(bent(p)), jp = (p) => jc.pr(bent(p)), id = KL.uid("sk"), idj = KL.uid("jw");

  // ---- behind the bone: fur, ears
  const eL = ear(cam, cam.toV(1, 0, 0)[0] >= 0 ? -1 : -1, earL, t, ow, fine), eR = ear(cam, 1, earR, t + 1, ow, fine);
  const hullP = HAIRS.filter((h) => h.row > 0 && h.row < 5).map((h) => cam.pr(h.root)), hid = (s) => cam.toV(...unit([s, 0.5, -0.1]))[2] < -0.3, back0 = furOf(cam, -1, t, wind, ow, fine) + [eL, eR].filter((_, i) => hid(i ? 1 : -1)).map((e) => e.svg).join("") + inked(soft(hull(hullP)), M.furD, ow);

  // ---- the mouth: black, with a depth
  const uT = [...UP].filter((e) => e.i !== 1).map((e) => pr([e.q[0] * e.s, e.q[1] + 0.02, e.q[2]])), lT = LO.map((e) => jp([e.q[0] * e.s, e.q[1], e.q[2]])), cor = [1, -1].flatMap((s) => [pr([0.32 * s, -0.16, 0.42]), jp([0.3 * s, -0.27, 0.42]), pr([0.35 * s, -0.17, 0.2])]);
  const mouth = hull([...uT, ...lT, ...cor]), mid = clamp(jaw * 1.6), idm = KL.uid("mo"); let th = "";
  if (jaw > 0.03) { let ri = "", rl = ""; for (let i = 0; i < 9; i++) { const z = 1.12 - i * 0.085, w = 0.115 + i * 0.013, L = [-1, -0.5, 0, 0.5, 1].map((u) => pr([u * w, -0.2 + 0.05 * (1 - u * u), z + 0.03 * (1 - u * u)])); ri += brush(L, ow * 1.7, 0.2, 0.2); rl += brush(L.map((p) => [p[0], p[1] + ow * 1.2]), ow * 0.7, 0.1, 0.1); }
    const pal = soft(hull([...UP.filter((e) => e.i !== 1 && e.i < 9).map((e) => pr([e.q[0] * e.s * 0.96, -0.2, e.q[2] * 0.985])), pr([0, -0.17, 0.35])])), thr = (r, c) => { const P = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, z = lerp(0.42, 0.05, 1 - r), m = [Math.cos(a) * 0.2 * r, -0.27 - 0.12 * jaw + Math.sin(a) * (0.1 + 0.16 * jaw) * r * (1 + 0.16 * rnd(i, 90)), z - 0.1]; P.push(pr(m)); } return fill(soft(P), c); };
    th = fill(soft(mouth), mix(M.gumD, E.hole, 0.6)) + `<clipPath id="${idm}"><path d="${soft(mouth)}"/></clipPath><g clip-path="url(#${idm})">` + thr(1.5, mix(M.gumD, E.hole, 0.55)) + thr(1.12, mix(M.gumD, E.hole, 0.8)) + thr(0.85, E.hole) + fill(pal, mix(M.gumD, E.hole, 0.35)) + fill(ri, E.hole, 0.85) + fill(rl, M.gum, 0.6);
    // tongue: long, dry, split by a groove; it lies in the jaw and lifts when it speaks
    const lift = 0.05 * talk + 0.03 * jaw, tp = (u, v) => jp([u * 0.085 * (1 - 0.55 * v ** 4) * (0.75 + 0.5 * v * (1 - v)), -0.235 + lift * Math.sin(v * 2.6) - 0.03 * u * u, 0.22 + v * 0.83]), rim = []; for (let i = 0; i <= 8; i++) rim.push(tp(-1, i / 8)); rim.push(tp(-0.4, 1.05), tp(0.4, 1.05)); for (let i = 8; i >= 0; i--) rim.push(tp(1, i / 8)); const gl = brush([0.2, 0.4, 0.6, 0.8, 0.96].map((v) => tp(0.02 * Math.sin(v * 9), v)), ow * 1.5), cr = [0.3, 0.42, 0.55, 0.66, 0.78, 0.88].map((v, i) => lensD(tp(0.1, v), tp(0.72 * (i % 2 ? 1 : -1), v + 0.04), ow * 0.6)).join("");
    th += inked(soft(rim), M.tongue, ow) + fill(soft([0.1, 0.4, 0.7, 1].map((v) => tp(0.95, v)).concat([1, 0.7, 0.4, 0.1].map((v) => tp(0.35, v)))), mix(M.tongue, E.hole, 0.45)) + fill(gl + cr, mix(M.gumD, E.hole, 0.5)) + fill([0.5, 0.68, 0.84].map((v, i) => lensD(tp(-0.6, v), tp(-0.5, v + 0.1), ow * (0.8 - i * 0.15))).join(""), E.glint, 0.45) + "</g>"; }
  const near = (e) => cam.toV(e.s * 0.9, 0, 0.5)[2] > 0.0 || e.i < 4;    // the far row lies behind everything
  const tU = UP.map((e) => ({ ...tooth(cam, e, -1, ow * 0.8, fine, true), n: near(e) })).sort((a, b) => a.z - b.z), tL = LO.map((e) => ({ ...tooth(jc, e, 1, ow * 0.8, fine, true), n: near(e) })).sort((a, b) => a.z - b.z), put = (L, n) => L.filter((e) => e.n === n).map((e) => e.svg).join("");

  // ---- a form, painted: flat bone, hard shadows, light, holes, cracks, ink
  const body = (C, cid, isJaw) => { const bone = M.bone, sh = M.boneS;
    return `<clipPath id="${cid}"><path d="${C.sil}" clip-rule="evenodd"/></clipPath><path d="${C.sil}" fill="${bone}" stroke="${E.ink}" stroke-width="${r1(ow * 2.1)}" stroke-linejoin="round"/><g clip-path="url(#${cid})" fill-rule="evenodd">` + fill(C.stain, mix(M.bone, M.boneS, 0.42)) + (C.l1 ? fill(C.l1, mix(M.bone, M.boneL, 0.72)) : "") + fill(C.l2, M.boneL)
      + toneLow(C.d1, C, sh) + (C.d0 ? toneLow(C.d0, C, M.boneD) : "") + fill(C.gum, M.gum, 0.72) + fill(C.gum2, M.gumD, isJaw ? 0.75 : 0.6) + fill(C.warm, E.rimWarm, 0.3); };
  // tone < level: the outside of the contour inside the form
  const toneLow = (d, C, c) => `<path d="M-3000-3000h6000v6000h-6000z${d}" fill="${c}"/>`;
  const mk = marks(); let ha = "", hl = "", cr = "", crl = "", se = "", po = "";
  const Hn = fine > 0.6 ? 1 : k > 400 ? 0.62 : 0.4; for (const h of mk.ha) { if (h.k > Hn) continue; const v = S.vis(h.p); if (v < 0) continue; const a = pr(h.a), b = pr(h.b); if (h.eye) { ha += lensD(a, b, ow * 0.55 * h.w); continue; } if (v < 0.62) ha += lensD(a, b, ow * 0.62 * h.w * clamp((0.66 - v) * 3)); else if (v > 0.7 && h.k < 0.3) hl += lensD(a, b, ow * 0.4 * h.w); }
  const run = (C) => { let d = "", d2 = ""; for (const c of C) { let R = []; const flush = () => { if (R.length > 2) { d += brush(R, ow * 0.85 * c.w, 0.7, 0.1); d2 += brush(R.map((p) => [p[0] + ow * 0.45, p[1] + ow * 0.4]), ow * 0.4 * c.w, 0.5, 0.1); } R = []; }; for (const p of c.L) { if (S.vis(p) >= 0) R.push(pr(p)); else flush(); } flush(); } return [d, d2]; };
  [cr, crl] = run(mk.cr); se = run(mk.seams)[0]; if (fine > 0.3) for (const p of mk.por) if (S.vis(p.p) > 0.3) { const a = pr(p.p), r = p.r * U; po += lensD([a[0] - r, a[1]], [a[0] + r, a[1] + r * 0.4], r * 0.9); }
  let gr = "", gw = ""; for (const e of UP) { const [x0, y0, z0, L0, w0] = e.q, a = pr([x0 * e.s * 1.03, y0 + 0.03, z0]), b = pr([x0 * e.s * 1.05, y0 + 0.07 + 0.05 * rnd(e.i, e.s + 3) + L0 * 0.12, z0 - 0.02]); if (S.vis([x0 * e.s * 1.06, y0 + 0.06, z0]) < 0 && e.i > 2) continue; const h = w0 * U * 0.36; gr += lensD([a[0] - h, a[1]], [b[0] - h * 0.4, b[1]], ow * 0.6, 0.04) + lensD([a[0] + h, a[1]], [b[0] + h * 0.4, b[1]], ow * 0.7, -0.04); if (rnd(e.i, e.s + 6) > 0.25) gw += lensD([a[0] - h * 0.3, a[1] - 6], [(a[0] + b[0]) / 2 - h * 0.2, (a[1] + b[1]) / 2], ow * 0.45); }
  const skullS = body(S, id, false) + fill(se, M.boneD, 0.75) + fill(crl, M.boneL, 0.7) + fill(cr, M.boneC) + fill(po, M.boneD, 0.8) + fill(hl, E.glint, 0.4) + fill(gr, E.hole, 0.7) + fill(gw, E.glint, 0.6) + fill(S.h0, M.gumD) + fill(ha, M.boneC, 0.85) + fill(S.h1, E.hole) + fill(S.fur, M.furD) + fill(S.rim, E.rim, 0.55) + fill(S.edge, E.ink) + "</g>";
  let jk = ""; for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, z = 1.2 - 0.9 * rnd(i, 140) ** 1.5, a = [s * (0.03 + 0.1 * rnd(i, 141)) * (z > 1 ? 1 : 1.3), -0.33 - 0.045 * rnd(i, 142), z + 0.03], p1 = jp(a), p2 = jp([a[0] * 1.12, a[1] - 0.05, a[2] - 0.05 - 0.05 * rnd(i, 143)]); jk += lensD(p1, p2, ow * (0.35 + 0.5 * rnd(i, 144)), 0.06); }
  const jawS = body(Jw, idj, true) + fill(jk, M.boneC, 0.7) + fill(Jw.fur, M.furD) + fill(Jw.edge, E.ink) + "</g>";

  // ---- the light far inside
  const eye = (s) => { const a0 = pr([O[0] * s, O[1], O[2]]), a1 = pr([O[0] * s - A[0] * s * 0.1, O[1] - A[1] * 0.1, O[2] - A[2] * 0.1]), c = [lerp(a0[0], a1[0], 0.45), lerp(a0[1], a1[1], 0.45)], vz = cam.toV(A[0] * s, A[1], A[2])[2], px = c[0] + look[0] * 46, py = c[1] + look[1] * 46; if (vz < 0.12 || light <= 0) return { svg: "", c }; const r = 21 * light; return { c: [px, py], svg: `<circle cx="${Math.round(px)}" cy="${Math.round(py)}" r="${Math.round(r * 2.3)}" fill="${E.rim}" opacity=".13"/><circle cx="${Math.round(px)}" cy="${Math.round(py)}" r="${Math.round(r * 1.45)}" fill="${E.light}" opacity=".38"/><circle cx="${Math.round(px)}" cy="${Math.round(py)}" r="${Math.round(r)}" fill="${E.lightL}"/>` }; };
  const e1 = eye(-1), e2 = eye(1), eyes = `<clipPath id="${id}h"><path d="${S.h0 || "M0 0"}"/></clipPath><g clip-path="url(#${id}h)">${e1.svg}${e2.svg}</g>`;

  // ---- dried cheek and sinews between skull and jaw: they stretch
  let sin = ""; for (const s of [1, -1]) { if (cam.toV(s, 0, 0.35)[2] < -0.12) continue; const Uz = [0.6, 0.5, 0.41, 0.33, 0.24, 0.14], Jz = [0.62, 0.5, 0.4, 0.3, 0.2, 0.1], up = (i, d = 0) => pr([s * (0.345 + 0.028 * i), -0.145 + 0.006 * i, Uz[i] + d]), lo = (i, d = 0) => jp([s * (0.245 + 0.034 * i), -0.3 + 0.01 * i, Jz[i] + d]);
    const web = [], n = 9; for (let i = 0; i <= n; i++) { const u = i / n, a = up(1), b = lo(1), c = pr([s * 0.36, -0.2 - 0.1 * jaw, 0.36 - 0.3 * Math.sin(Math.PI * u) * (0.3 + jaw) + 0.05 * rnd(i, 95 + s)]); web.push([lerp(lerp(a[0], b[0], u), c[0], Math.sin(Math.PI * u) * 0.8), lerp(lerp(a[1], b[1], u), c[1], Math.sin(Math.PI * u) * 0.8)]); } web.push(lo(4), lo(5), up(5), up(4)); sin += inked(soft(web), mix(M.gumD, M.furD, 0.35), ow);
    let band = "", li = ""; for (let i = 0; i < 6; i++) for (const e of [0, 1]) { if (e && fine < 0.4) continue; const a = up(i, e * 0.045), b = lo(Math.min(5, i + (rnd(i, 96) > 0.6 ? 1 : 0)), e * 0.05), w = (12 + 38 * rnd(i, 97 + e) ** 1.6) * (1 - 0.35 * jaw), m = [(a[0] + b[0]) / 2 + (rnd(i, 98) - 0.5) * 16, (a[1] + b[1]) / 2], q = (p, h) => [p[0] + h, p[1]]; band += soft([q(a, -w), q(m, -w * 0.32), q(b, -w * 0.9), q(b, w * 0.9), q(m, w * 0.32), q(a, w)]); li += lensD([a[0] - w * 0.3, a[1] + 8], [b[0] - w * 0.2, b[1] - 8], w * 0.12, 0.01); }
    sin += inked(band, mix(M.gum, M.gumD, 0.45), ow * 0.7) + fill(li, mix(M.gum, M.boneL, 0.4), 0.8); }

  // ---- wet: the light on the lips' edge
  const front1 = furOf(cam, 1, t, wind, ow, fine, [eL, eR].filter((_, i) => !hid(i ? 1 : -1)).map((e) => ({ svg: e.svg, z: e.z + 0.02 })));
  const shade = dark > 0.01 ? (d) => `<path d="${d}" fill="${E.hole}" opacity="${r2(dark * 0.9)}"/>` : () => "";
  const tr = `translate(${r1(x)} ${r1(y)}) rotate(${r2(roll)}) scale(${sc.toFixed(4)}) translate(0 ${r1(-MID)})`, G = (s) => `<g transform="${tr}">${s}</g>`;
  const toS = (p) => { const a = p[0] * sc, b = (p[1] - MID) * sc, c = Math.cos(roll * RAD), s = Math.sin(roll * RAD); return [x + a * c - b * s, y + a * s + b * c]; };
  const fU = (s) => tU.find((e) => e.big && e.s === s).tip, spitAt = fU(cam.yaw > 20 ? 1 : -1);
  const at = { eyeL: toS(e1.c), eyeR: toS(e2.c), nose: toS(pr([0, 0, 1.36])), lip: toS(pr([0, -0.2, 1.36])), teeth: toS(pr([0, -0.29, 1.36])), chin: toS(jp([0, -0.38, 1.17])), fangL: toS(fU(-1)), fangR: toS(fU(1)), spit: toS(spitAt), earL: toS(eL.tip), earR: toS(eR.tip), neck: toS(pr([0, 0.16, -0.55])), crown: toS(pr([0, 0.42, -0.05])), mouth: toS([(pr([0, -0.2, 1.2])[0] + jp([0, -0.27, 1.1])[0]) / 2, (pr([0, -0.2, 1.2])[1] + jp([0, -0.27, 1.1])[1]) / 2]), hinge: toS(pr([0.3, -0.17, 0])) };
  const back = G(back0), jawG = G(th + (jaw > 0.03 ? put(tU, false) : "") + put(tL, false) + jawS + shade(Jw.sil) + put(tL, true) + sin), front = G(skullS + eyes + shade(S.sil) + put(tU, true) + front1) + (spit ? spitOf(at.spit, k, spit) : "");
  return { back, jaw: jawG, front, svg: back + jawG + front, at, k, sc };
}
// a thread of spit: hangs from p, len px long; thick at the root, a drop at its end; drop 0..1 = the drop runs down
export function spitOf(p, k, { len = 0.3, u = 0, w = 1 } = {}) { const L = len * k; if (L < 2) return ""; const h = Math.max(1.6, k * 0.0075) * w, x = p[0], y = p[1] - k * 0.02, sw = Math.sin(u * 5) * L * 0.02, r = h * 2.1, e = y + L, d = `M${r1(x - h * 1.6)} ${r1(y)}Q${r1(x - h * 0.4)} ${r1(y + L * 0.25)} ${r1(x + sw - h * 0.35)} ${r1(e - r * 2.4)}Q${r1(x + sw - r * 1.1)} ${r1(e - r * 0.6)} ${r1(x + sw)} ${r1(e)}Q${r1(x + sw + r * 1.1)} ${r1(e - r * 0.6)} ${r1(x + sw + h * 0.35)} ${r1(e - r * 2.4)}Q${r1(x + h * 0.4)} ${r1(y + L * 0.25)} ${r1(x + h * 1.6)} ${r1(y)}Z`; const v = (u % 1 + 1) % 1, by = y + L * (0.15 + 0.6 * v); return `<path d="${d}" fill="${E.spit}" stroke="${E.ink}" stroke-width="${r1(h * 0.55)}" opacity=".92"/><ellipse cx="${r1(x + sw * v)}" cy="${r1(by)}" rx="${r1(h * 1.05)}" ry="${r1(h * 2.2)}" fill="${E.spit}"/><path d="M${r1(x + sw - r * 0.3)} ${r1(e - r * 1.5)}v${r1(r * 0.7)}" stroke="${E.glint}" stroke-width="${r1(h * 0.6)}" stroke-linecap="round"/>`; }
