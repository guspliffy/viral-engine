// Iron Mike Malloy: OUTDOOR SETS (builder, 4 Dec 2026): C the Bronx street + Tony's front step + the cab, D the snow park,
// and their movers. Look: Hinterkaifeck hand-inked oldcel. Spec: storyboards/series/crime/malloy/DESIGN-SETS.md C + D,
// Sol pins: design/sol/BUILD-PROMPTS.md 3 and 4. Kit: ./oldcel.mjs + ./oldcel3d.mjs. World metres, x right, y up, z down the
// street / down the park path. Every set is a pure function of (K, t, o) -> SVG string (1080 x 1920); no clock, no Math.random.
//
// USAGE (kinds, spec keys, defaults)
//   CAM.C0..C5, CAM.D0..D4          cameras as mkCam(...) objects (C4 and D3 are SOLVED to the Sol pins, see CAMNOTE).
//   street(K, t, o)   o.door 0 (0..1 door open)  o.slab 0 (warm door slab on the step, opacity)  o.lamps 1 (lamp cones on)
//                     o.cab null | { at:[x,0,z]=[-2.2,0,13.2] , lamps:0..1, tail:1, dx:0 screen px shift of the whole cab (S44 tail)
//                     , exhaust:0..1 , shafts:0..1 } o.smoke 1 o.drawMikeAt(ctx)->svg  (hook; placeholder = flat figure)
//                     o.mike null | { at:[x,0,z], pose:"walk"|"stand", sway:0 }   o.noCabBody  o.hide:[names]
//   cabInside(K, t, o)    C2: windscreen onto the street + dash + mirror (>= 300 px) ; o.beam 0..1 (headlights land on Mike)
//                     o.mike (as above) o.drawMirrorEyes(ctx) hook (default: two flat eyes) o.drawMikeAt hook
//   snowPark(K, t, o) o.drawMikeAt(ctx)->svg (hook; ctx = {K, head, boots, hat, t}; default = flat placeholder coat/head/boots)
//                     o.bucket {tip 0..1, ice 0..1} (default tipped, ice 1)  o.glow 1  o.figs [] (extra world cards)
//   snowFall(t, band, o)  band "near"|"mid"|"far"; park keys [[0,[0,0]],[60,[-45,210]]] / half / quarter, loop 60 frames;
//                     o.drift [[dx,dy] per o.period] o.lit [{poly,col}] flakes brighten only inside; o.n cells
//   breath(t, lips, o)    one cloud, 60-frame loop, keys from BUILD-PROMPTS 3; o.k 1 thinner for S34 (0.7) S35 (0.45)
//   headBeams(f, o)       two shafts sharing a sweep (frame f at 30 fps), origins off crop; returns {svg, polys}
//   hatPath(f)            { x, y, roll, squash } screen keys of the Sol 4 hat at the opening camera (frame f)
//   drawHat(f, o)         the airborne hat: o.drawBowler({roll,squash,k}) hook; default flat placeholder 141 x 115 + brim 205 x 55
//   bucket(K, pos, o), iceTongues(K, pos, spread)   cards: Ø0.30 x 0.30 at 1.3x, ice 0.40 x 0.28 with 7 points
//   Origins: street z 0 at the store's south end; x 0 = road centre; ground y = 0. Bucket card ax,ay = base centre.
//   Everything with a ground contact gets a castShadow-style flat shadow at the contact.
// Ink: figure 6 / near props 4-5 / inner 3 / far set 2 (BUILD-PROMPTS). Ink colour is set per call and restored (PAL.ink is
// never left changed): #29314A street, #26314D park.
import { PAL, n, lerp, clamp, mix, shade, rng, pp, ell, g, ink, poly, ticks, dots, dashRow, glint, shadowPoly, setInk, smooth, shape as shapeBase } from "./oldcel.mjs";
import { mkCam, toCam, scrK, proj, P3, L3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, face3, line3, card } from "./oldcel3d.mjs";
export { mkCam, proj, P3, toCam };
// r5 (Fable O3): snow never gets a closed dark outline. lowInk inks only the lower arc of a closed ring; shape() on a snow fill = fill + that arc.
function lowInk(pts, o = {}) {
  const d = o.raw ? pts : smooth(pts, true, 10), N = d.length; if (N < 4) return "";
  let mn = 1e9, mx = -1e9; for (const q of d) { mn = Math.min(mn, q[1]); mx = Math.max(mx, q[1]); }
  const cut = mn + (mx - mn) * (o.cut ?? 0.55); let s0 = -1; for (let i = 0; i < N; i++) if (d[i][1] >= cut && d[(i + N - 1) % N][1] < cut) { s0 = i; break; }
  if (s0 < 0) return ""; const run = []; for (let k = 0; k < N; k++) { const q = d[(s0 + k) % N]; if (q[1] < cut) break; run.push(q); }
  return run.length > 2 ? ink(run, { w: o.w ?? 3, seed: o.seed ?? 1, col: o.col, taper: 0.45, raw: true, op: o.op }) : "";
}
const shape = (pts, fill, o = {}) => (fill === PM.snowL && o.line !== false && pts && pts.length > 2)
  ? shapeBase(pts, fill, { ...o, line: false }) + lowInk(pts, { w: o.w ?? 3, seed: (o.seed ?? 1) + 7, col: o.col })
  : shapeBase(pts, fill, o);
const D2R = Math.PI / 180;
export const PM = {
  sky: "#25304f", skyLo: "#34416a", snowL: "#e4ecf5", snowS: "#8ea4c8", snowR: "#576f98", inkP: "#26314d", inkS: "#29314a",
  cobA: "#545d78", cobB: "#414c69", slush: "#778cac", brickL: "#77534b", brickS: "#543c42", brickP: "#6a4b5a", winShade: "#5c4d54", winLit: "#f2b45a",
  crateL: "#a37446", crateS: "#674932", lamp: "#ffe7a0", awning: "#4f5a3a", branch: "#4f403e", branchS: "#383342", bench: "#725848", iron: "#3a3040",
  cabL: "#94703b", cabS: "#604733", tail: "#dc4736", tailH: "#f57850", check: "#2a2420", checkL: "#e4d8b0", hat: "#744a33", hatS: "#4e3124", band: "#3d2821", hatG: "#fff0b7",
  mike: "#755341", mikeS: "#574044", pink: "#d98479", pinkS: "#ab6261", boot: "#5b4846", bucket: "#827e8e", bucketS: "#565c74", ice: "#bdddf3", iceS: "#7e9fca", warmWin: "#a98a58", blueWin: "#5a6d9c",
};
let UID = 0; const uid = (p) => `${p}${UID++}`;
const INK = (col, f) => { const o = PAL.ink; PAL.ink = col; try { return f(); } finally { PAL.ink = o; } };
// piecewise-linear keys over frames: k = [[f, v], ...] with v a number or an array
export function keyed(k, f) {
  if (f <= k[0][0]) return k[0][1]; const L = k[k.length - 1]; if (f >= L[0]) return L[1];
  for (let i = 1; i < k.length; i++) if (f <= k[i][0]) { const u = (f - k[i - 1][0]) / (k[i][0] - k[i - 1][0]), a = k[i - 1][1], b = k[i][1]; return Array.isArray(a) ? a.map((v, j) => v + (b[j] - v) * u) : a + (b - a) * u; }
}
const MOON = vnorm([-0.35, 0.85, -0.25]);
const tn = (c, nr, L = MOON) => { const d = vdot(nr, L); return d > 0.55 ? mix(c, "#ffffff", 0.1) : d > 0.05 ? c : shade(c, 0.4); };
const fog = (c, K, p, k = 0.62) => mix(c, "#33406a", clamp((toCam(K, p)[2] - 14) / 120) * k);
const hull = (pts) => { const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
  for (const p of P) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of P.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return lo.slice(0, -1).concat(up.slice(0, -1)); };
const pxw = (K, p, m) => K.f3 * m / Math.max(0.3, toCam(K, p)[2]);   // metres -> screen px at world point p
// a box with real faces, toned by the moon; o.sideCol overrides the shade; o.snow = depth of a snow cap on top
function box(K, A, B, col, seed, o = {}) {
  const [x0, y0, z0] = A, [x1, y1, z1] = B, { w = 3, snow = 0, L = MOON, only = null } = o; let s = "";
  const F = [[[[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]], [0, 0, -1]], [[[x1, y0, z1], [x0, y0, z1], [x0, y1, z1], [x1, y1, z1]], [0, 0, 1]], [[[x0, y0, z1], [x0, y0, z0], [x0, y1, z0], [x0, y1, z1]], [-1, 0, 0]],
    [[[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], [1, 0, 0]], [[[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0]]];
  F.forEach(([P, nr], i) => { if (only && !only.includes(i)) return; s += face3(K, P, o.cols ? o.cols[i] : (nr[1] ? tn(col, nr, L) : o.sideCol && nr[1] === 0 && vdot(nr, L) <= 0.05 ? o.sideCol : tn(col, nr, L)), { seed: seed + i, w, nr }); });
  if (snow) s += box(K, [x0 - 0.03, y1 - 0.02, z0 - 0.03], [x1 + 0.03, y1 + snow, z1 + 0.03], PM.snowL, seed + 20, { w: 2.4, cols: [PM.snowS, PM.snowS, PM.snowS, PM.snowS, PM.snowL] });
  return s;
}
// radial pool of light on the ground (world circle r, flat in y = gy): soft radial, 5 stops, screen blend
function pool(K, c, r, col, op, gy = 0.01) {
  const ring = Array.from({ length: 28 }, (_, i) => [c[0] + Math.cos(i / 28 * 6.2832) * r, gy, c[2] + Math.sin(i / 28 * 6.2832) * r]), P = P3(K, ring), q = proj(K, [c[0], gy, c[2]]); if (!P || !q) return "";
  const rr = Math.max(...P.map((p) => Math.hypot(p[0] - q[0], (p[1] - q[1]) * 1.6))), id = uid("pl");
  return `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${n(q[0])}" cy="${n(q[1])}" r="${n(rr)}" gradientTransform="translate(${n(q[0])} ${n(q[1])}) scale(1 0.62) translate(${n(-q[0])} ${n(-q[1])})"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="0.3" stop-color="${col}" stop-opacity="${n(op * 0.72)}"/><stop offset="0.6" stop-color="${col}" stop-opacity="${n(op * 0.34)}"/><stop offset="0.85" stop-color="${col}" stop-opacity="${n(op * 0.1)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><path d="${pth(P)}Z" fill="url(#${id})" style="mix-blend-mode:screen"/>`;
}
// soft round glow in screen px (lamp halo)
const halo = (x, y, r, col, op) => { const id = uid("hl"); return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="0.25" stop-color="${col}" stop-opacity="${n(op * 0.7)}"/><stop offset="0.55" stop-color="${col}" stop-opacity="${n(op * 0.3)}"/><stop offset="0.8" stop-color="${col}" stop-opacity="${n(op * 0.09)}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient></defs><circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
// a light beam / cone as a soft quad with its own gradient along its length (o -> far)
function beamQuad(pts, from, to, col, op) { const id = uid("bm"); return `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${n(from[0])}" y1="${n(from[1])}" x2="${n(to[0])}" y2="${n(to[1])}"><stop offset="0" stop-color="${col}" stop-opacity="${op}"/><stop offset="0.7" stop-color="${col}" stop-opacity="${n(op * 0.8)}"/><stop offset="1" stop-color="${col}" stop-opacity="${n(op * 0.45)}"/></linearGradient></defs><path d="${pth(pts)}Z" fill="url(#${id})" style="mix-blend-mode:screen"/>`; }
const inPoly = (p, poly_) => { let c = false; for (let i = 0, j = poly_.length - 1; i < poly_.length; j = i++) { const a = poly_[i], b = poly_[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
// flat contact shadow: a squashed ellipse on the ground at world point c (rx, rz metres)
const contact = (K, c, rx, rz, op = 0.45) => { const P = P3(K, Array.from({ length: 14 }, (_, i) => [c[0] + Math.cos(i / 14 * 6.2832) * rx, 0.01, c[2] + Math.sin(i / 14 * 6.2832) * rz])); return P ? `<path d="${pth(P)}Z" fill="#2d3560" opacity="${op}" style="mix-blend-mode:multiply"/>` : ""; };
// tube-like limb between two world points: filled quad with ink outline, widths in metres (screen width via depth)
function limb(K, a, b, ra, rb, col, seed, o = {}) {
  const pa = proj(K, a), pb = proj(K, b); if (!pa || !pb) return ""; const wa = Math.max(1.6, 2 * pxw(K, a, ra)), wb = Math.max(1.6, 2 * pxw(K, b, rb)), dx = pb[0] - pa[0], dy = pb[1] - pa[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m, ny = dx / m;
  const ex = dx / m * wa * 0.25, ey = dy / m * wa * 0.25;
  if (Math.max(wa, wb) < 7) return ink([[pa[0] - ex, pa[1] - ey], pb], { w: Math.max(wa, wb) + 3.2, seed, col: PAL.ink, taper: 0.03 }) + ink([[pa[0] - ex, pa[1] - ey], pb], { w: Math.max(wa, wb), seed: seed + 1, col, taper: 0.03 });
  return poly([[pa[0] + nx * wa / 2 - ex, pa[1] + ny * wa / 2 - ey], [pb[0] + nx * wb / 2, pb[1] + ny * wb / 2], [pb[0] - nx * wb / 2, pb[1] - ny * wb / 2], [pa[0] - nx * wa / 2 - ex, pa[1] - ny * wa / 2 - ey]], col, { seed, w: o.w || 3, over: 1 });
}
// ---------------------------------------------------------------- bare tree (snow on every fork)
// returns { svg, forks } ; budget = forks that get a snow cap. dir spread / lean per tree.
export function bareTree(K, base, o = {}) {
  const { h = 5, r = 0.2, seed = 1, forks = 4, lean = [0, 0], spread = 0.8, big = null } = o, seg = [], nodes = [];
  const rnd = (i) => h2(seed, i, 3) - 0.5; let budget = forks, qn = 0;
  const add = (a, dir, len, rr, lvl, fk) => { const b = vadd(a, dir, len); seg.push({ a, b, ra: rr, rb: rr * 0.72, lvl }); if (fk && budget > 0) { budget--; nodes.push(b); const k = lvl === 0 ? 3 : 2;
    for (let i = 0; i < k; i++) { const ang = (i - (k - 1) / 2) * spread + rnd(qn++) * 0.5, up = 0.55 + rnd(qn++) * 0.3, sd = lvl % 2 ? [0, 0, 1] : [1, 0, 0], d2 = vnorm([dir[0] * 0.3 + sd[0] * ang + rnd(qn++) * 0.3, up, dir[2] * 0.3 + sd[2] * ang + rnd(qn++) * 0.3 + (i === 1 ? 0.2 : 0)]); add(b, d2, len * (0.72 - lvl * 0.06), rr * 0.62, lvl + 1, true); } }
    else if (lvl > 0 && len > 0.5) { for (let i = 0; i < 2; i++) add(b, vnorm([dir[0] + rnd(qn++) * 1.4, dir[1] * 0.6 + 0.35, dir[2] + rnd(qn++) * 1.4]), len * 0.5, rr * 0.5, lvl + 9, false); } };
  if (big) { for (const s_ of big) { seg.push({ a: vadd(base, s_.a), b: vadd(base, s_.b), ra: s_.ra, rb: s_.rb, lvl: s_.lvl ?? 1 }); if (s_.fork) nodes.push(vadd(base, s_.b)); } }
  else add(base, vnorm([lean[0], 1, lean[1]]), h * 0.42, r, 0, true);
  let s = "", capped = 0; const sorted = seg.map((q, i) => ({ ...q, i })).sort((p, q) => toCam(K, q.b)[2] - toCam(K, p.b)[2]);
  for (const q of sorted) s += limb(K, q.a, q.b, q.ra, q.rb, q.lvl > 8 ? PM.branchS : PM.branch, seed * 31 + q.i * 3, { w: 3 });
  // snow bars on the upper side of every segment that rises less than ~65 degrees, lumps on every fork
  for (const q of sorted) { if (q.lvl === 0 && !big) continue; const dx = q.b[0] - q.a[0], dz = q.b[2] - q.a[2], dy = q.b[1] - q.a[1], hz = Math.hypot(dx, dz); if (dy > hz * 2.2 || q.ra < 0.012) continue;
    const pts = [], up = [0, 1, 0], th = Math.max(0.045, q.ra * 0.9); for (const u of [0.12, 0.35, 0.6, 0.85]) pts.push(vadd(vadd(q.a, vsub(q.b, q.a), u), up, q.ra * (1 - 0.28 * u) + th * 0.35));
    const top = pts.map((p) => proj(K, p)), bot = pts.map((p, i) => { const k = [0, 0.25, 0.55, 0.9][i]; return proj(K, vadd(p, up, -th * (1.1 - k * 0.3))); }); if (top.some((p) => !p) || bot.some((p) => !p)) continue;
    const bar = top.concat(bot.slice().reverse()); s += shape(bar, PM.snowL, { seed: seed + q.i * 7, jit: 0.8, w: 2.6, col: PAL.ink }); }
  for (const p of nodes) { const q = proj(K, vadd(p, [0, 0.03, 0])), rw = Math.max(5, pxw(K, p, 0.22)); if (!q) continue; capped++;
    s += shape(ell(q[0], q[1] - rw * 0.35, rw * 1.1, rw * 0.5, 9), PM.snowL, { seed: seed + 400 + capped, jit: 1, w: 2.6 }) + shape(pp(q[0] - rw * 0.9, q[1] - rw * 0.2, q[0], q[1] + rw * 0.05, q[0] + rw * 0.95, q[1] - rw * 0.25, q[0] + rw * 0.4, q[1] + rw * 0.2, q[0] - rw * 0.3, q[1] + rw * 0.18), PM.snowS, { line: false }); }
  return { svg: s, forks: capped };
}

// ================================================================ cameras
const aim = (C, yaw, pit, f3) => mkCam(C, [C[0] + Math.sin(yaw * D2R) * Math.cos(pit * D2R), C[1] + Math.sin(pit * D2R), C[2] + Math.cos(yaw * D2R) * Math.cos(pit * D2R)], f3);
// CAMNOTE: C4 and D3 are SOLVED (least squares on the Sol pixel pins, DESIGN-SETS director answer: the pin wins, the camera moves).
//  C4: horizon y 1260 and VP x 940 exact, lamp L1 head (451,705) / foot (390,1355) within 40 px. The spec's C4 eye [0.6,1.0,38] looks away from the
//      store front (z 4..10), so the eye moved to z 3.6 with the lens at 1200; the cab for S44 sits at CABS44 (right edge), not at the curb.
//  D3: horizon y 615 (607), head (245,1090) / boots (840,1760) / bucket within 45-85 px; lens 950, eye 2.19 high, pitch -20 (spec said -5, which puts the horizon at 877).
export const CAM = {
  C0: mkCam([-2.6, 1.30, 6.6], [-5.0, 0.9, 9.1], 1000), C1: mkCam([-3.6, 1.45, 11.6], [-2.0, 1.20, 15.0], 1100), C2: mkCam([-1.75, 1.35, 12.2], [-1.9, 1.45, 14.2], 1300),
  C3: mkCam([0.4, 1.20, 46], [0.4, 1.30, 36], 1000), C4: aim([-0.28, 1.0, 3.64], -17.97, 13.42, 1200), C5: mkCam([0.9, 0.55, 40.5], [1.2, 0.05, 42.6], 1100),
  D0: mkCam([0.4, 1.60, -2.6], [-0.2, 0.6, 3.5], 900), D1: mkCam([-0.6, 1.35, 0.9], [-0.7, 0.35, 2.5], 1000), D2: mkCam([1.6, 0.45, 1.2], [0.6, 0.8, 3.4], 900),
  D3: aim([0.48, 2.19, -0.24], -11.75, -20.38, 950), D4: mkCam([-1.0, 0.75, 2.0], [-1.1, 0.45, 2.6], 1400),
};
// dolly: move the eye by fraction*d0 along the opening camera's forward vector, lens and aim kept (BUILD-PROMPTS)
export const dolly = (K, frac, focus) => { const d0 = Math.hypot(...vsub(focus, K.C)); return { ...K, C: vadd(K.C, K.f, frac * d0) }; };
export const CABS44 = [1.7, 0, 9.6];   // where the S44 cab tail sits (rear face), lands the Sol tail box at the right edge
export const LAMP1 = [-3.3, 0, 10], LAMP2 = [-3.3, 0, 34], TREEC = [-3.4, 0, 22], PARKLAMP = [1.5, 0, 26];

// ================================================================ C street
function facade(K, side, z0, z1, o = {}) {
  const x = side < 0 ? -5.2 : 4.0, nr = [-side, 0, 0], { seed = 1, skip = null, hgt = side < 0 ? 9.5 : 7.2, lowC = 0 } = o; let s = "";
  const cols = side < 0 ? [PM.brickL, PM.brickP, "#6f4c48"] : [PM.brickS, "#4c3a4a", "#503a42"];
  const cw = 5; for (let z = z0; z < z1; z += cw) {
    const i = Math.round(z / cw), c = fog(mix(cols[Math.floor(h2(i, seed) * 3)], PM.sky, lowC), K, [x, 3, z + 2.5]), hh = hgt - 0.8 * h2(i, seed, 5) * (side > 0), zc = z + cw;
    if (skip && skip(z, zc)) continue;
    const far = toCam(K, [x, 3, z + 2.5])[2] > 60;
    s += face3(K, [[x, 0, z], [x, 0, zc], [x, hh, zc], [x, hh, z]], c, { seed: 100 + i, w: far ? 2 : 2.4, nr });
    if (!far && Math.abs(z - 4) > 30) for (let k = 1; k < 7; k++) if (h2(i, k) > 0.5) s += line3(K, [x, k * 1.3, z + h2(i, k, 2) * 2], [x, k * 1.3, z + 3 + h2(i, k, 3) * 2], { seed: 7 + i * 9 + k, w: 1.6, col: shade(c, 0.4), op: 0.5 });
    for (const fl of [1.3, 4.3, 7.3]) { if (fl + 1.6 > hh) continue; for (const zo of [1.2, 3.5]) {
      const lit = h2(i, fl * 3, zo) < 0.5, zz = z + zo + h2(i, zo, 9) * 0.3, W = 0.9, Hh = 1.5, wc = lit ? mix(PM.winLit, "#c8903f", 0.15 * h2(i, zo)) : PM.winShade, X = x - side * 0.02;
      s += face3(K, [[X, fl, zz], [X, fl, zz + W], [X, fl + Hh, zz + W], [X, fl + Hh, zz]], fog(wc, K, [x, fl, zz], 0.5), { seed: 300 + i * 7 + Math.round(fl), w: far ? 1.6 : 2.4, nr });
      if (!far && toCam(K, [x, fl, zz])[2] < 45) s += line3(K, [X, fl + Hh * 0.5, zz], [X, fl + Hh * 0.5, zz + W], { seed: 9, w: 2, col: shade(c, 0.5) }) + line3(K, [X, fl, zz + W / 2], [X, fl + Hh, zz + W / 2], { seed: 10, w: 2, col: shade(c, 0.5) })
        + line3(K, [X - side * 0.1, fl - 0.04, zz - 0.05], [X - side * 0.1, fl - 0.04, zz + W + 0.05], { seed: 11, w: 7, col: PM.snowL, taper: 0.3 });
    } }
    s += box(K, [x - (side > 0 ? 0.25 : 0), hh - 0.4, z], [x + (side < 0 ? 0.25 : 0), hh + 0.15, zc], mix(c, PM.snowS, 0.25), 500 + i, { snow: 0.14, w: far ? 1.6 : 2.4, L: MOON });
  }
  return s;
}
function storeFront(K, o = {}) {
  const x = -5.2, nr = [1, 0, 0], door = o.door || 0; let s = "";
  // ground-floor wall (plinth + brick piers), display window warm, door, awning with icicles, upper windows lit
  s += face3(K, [[x, 0, 4], [x, 0, 10], [x, 3.0, 10], [x, 3.0, 4]], "#5b3f45", { seed: 801, w: 3.4, nr });
  s += face3(K, [[x - 0.005, 0, 4], [x - 0.005, 0, 10], [x - 0.005, 0.55, 10], [x - 0.005, 0.55, 4]], "#403642", { seed: 802, w: 2.6, nr });
  const WZ = [4.5, 7.9], glass = (a, b) => [[x + 0.02, a, WZ[0]], [x + 0.02, a, WZ[1]], [x + 0.02, b, WZ[1]], [x + 0.02, b, WZ[0]]];
  s += face3(K, [[x + 0.02, 0.6, 4.3], [x + 0.02, 0.6, 8.1], [x + 0.02, 2.65, 8.1], [x + 0.02, 2.65, 4.3]], "#46323a", { seed: 803, w: 3.6, nr });
  s += face3(K, glass(0.75, 2.5), mix(PM.winLit, "#d98a3a", 0.35), { seed: 804, w: 3, nr });
  const gp = P3(K, glass(0.75, 2.5)); if (gp) { const q = gp.reduce((a, p) => [a[0] + p[0] / 4, a[1] + p[1] / 4], [0, 0]); s += halo(q[0], q[1], 260, PM.winLit, 0.42); }
  for (let k = 0; k <= 4; k++) s += line3(K, [x + 0.04, 0.75, WZ[0] + k * (WZ[1] - WZ[0]) / 4], [x + 0.04, 2.5, WZ[0] + k * (WZ[1] - WZ[0]) / 4], { seed: 810 + k, w: 4, col: "#3d2b2e" });
  s += line3(K, [x + 0.04, 1.65, WZ[0]], [x + 0.04, 1.65, WZ[1]], { seed: 816, w: 4, col: "#3d2b2e" });
  for (let k = 0; k < 5; k++) { const z = WZ[0] + 0.25 + k * 0.7; s += face3(K, [[x + 0.05, 0.78, z], [x + 0.05, 0.78, z + 0.55], [x + 0.05, 0.78 + 0.38 + 0.12 * (k % 3), z + 0.55], [x + 0.05, 0.78 + 0.38 + 0.12 * (k % 3), z]], mix(PM.crateL, "#7a4a2a", 0.5), { seed: 820 + k, w: 2, nr }); }   // crates inside, dark against the glow
  // door (hinge at z 8.6; opens out onto the step), warm slab, step
  const dz0 = 8.6, dz1 = 9.5, a = door * 1.25, ex = x + Math.sin(a) * 0.9, ez = dz0 + Math.cos(a) * 0.9;
  s += face3(K, [[x + 0.02, 0, dz0], [x + 0.02, 0, dz1], [x + 0.02, 2.25, dz1], [x + 0.02, 2.25, dz0]], door > 0.02 ? mix(PM.winLit, "#e08a3a", 0.3) : "#3a2a2e", { seed: 830, w: 3.6, nr });
  if (door < 0.98) s += face3(K, [[x + 0.04, 0, dz0], [ex, 0, ez], [ex, 2.25, ez], [x + 0.04, 2.25, dz0]], "#4a3436", { seed: 831, w: 3.4 });
  s += box(K, [x + 0.0, 0, dz0 - 0.05], [x + 0.5, 0.18, dz1 + 0.05], "#6b5560", 840, { snow: 0.06, w: 3 });
  if (o.slab > 0) { const sl = P3(K, [[x + 0.5, 0.2, dz0], [x + 0.5, 0.2, dz1], [x + 2.4, 0.01, dz1 + 0.5], [x + 2.4, 0.01, dz0 - 0.5]]); if (sl) s += `<path d="${pth(sl)}Z" fill="${PM.winLit}" opacity="${n(0.55 * o.slab)}" style="mix-blend-mode:screen"/>`; }
  // awning: green, snow on top, valance, icicles (one drips)
  const ay0 = 2.95, ay1 = 2.4, ax1 = -4.25;
  s += face3(K, [[ax1, ay1 - 0.28, 4], [ax1, ay1, 4], [ax1, ay1, 10], [ax1, ay1 - 0.28, 10]], shade(PM.awning, 0.2), { seed: 850, w: 3, nr });
  s += face3(K, [[x, ay0, 4], [ax1, ay1, 4], [ax1, ay1, 10], [x, ay0, 10]], PM.awning, { seed: 851, w: 3.4, nr: vnorm([0.55, 1, 0]) });
  s += face3(K, [[x + 0.05, ay0 + 0.08, 4.02], [ax1 + 0.05, ay1 + 0.1, 4.02], [ax1 + 0.05, ay1 + 0.1, 9.98], [x + 0.05, ay0 + 0.08, 9.98]], PM.snowL, { seed: 852, w: 3, nr: vnorm([0.55, 1, 0]) });
  for (let k = 0; k < 7; k++) { const z = 4.4 + k * 0.85 + h2(k, 5) * 0.3, ln = 0.14 + h2(k, 6) * 0.22; s += line3(K, [ax1, ay1 - 0.28, z], [ax1, ay1 - 0.28 - ln, z + 0.01], { seed: 860 + k, w: Math.max(4, pxw(K, [ax1, 2, z], 0.07)), col: "#e9f0ff", taper: 0.7 }); }
  if (o.drip !== false) { const ph = ((o.t || 0) * 0.9 + 0.2) % 1, z = 4.4 + 3 * 0.85 + h2(3, 5) * 0.3, p = proj(K, [ax1, ay1 - 0.28 - 0.3 - ph * ph * 0.9, z]); if (p) s += `<ellipse cx="${n(p[0])}" cy="${n(p[1])}" rx="3.2" ry="5.5" fill="#e9f0ff" opacity="${n(0.9 - 0.5 * ph)}"/>`; }
  // upper floors: two lit windows with snow sills, brick coursing
  s += face3(K, [[x, 3.0, 4], [x, 3.0, 10], [x, 9.5, 10], [x, 9.5, 4]], PM.brickL, { seed: 870, w: 3, nr });
  for (let k = 0; k < 14; k++) s += line3(K, [x, 3.3 + k * 0.42, 4], [x, 3.3 + k * 0.42, 10], { seed: 880 + k, w: 1.8, col: shade(PM.brickL, 0.45), op: 0.55 });
  for (const [zz, fl, lit] of [[5.0, 4.0, 1], [8.0, 4.0, 1], [5.0, 7.0, 1], [8.0, 7.0, 0]]) { const W = 1.0, Hh = 1.7;
    s += face3(K, [[x + 0.03, fl, zz], [x + 0.03, fl, zz + W], [x + 0.03, fl + Hh, zz + W], [x + 0.03, fl + Hh, zz]], lit ? PM.winLit : PM.winShade, { seed: 890 + zz * 3 + fl, w: 3, nr })
      + line3(K, [x + 0.05, fl + Hh / 2, zz], [x + 0.05, fl + Hh / 2, zz + W], { seed: 11, w: 2.6, col: "#3d2b2e" }) + line3(K, [x + 0.05, fl, zz + W / 2], [x + 0.05, fl + Hh, zz + W / 2], { seed: 12, w: 2.6, col: "#3d2b2e" })
      + box(K, [x, fl - 0.12, zz - 0.1], [x + 0.28, fl, zz + W + 0.1], "#6b5560", 900 + zz, { snow: 0.1, w: 2.4 });
    if (lit) { const q = proj(K, [x, fl + Hh / 2, zz + W / 2]); if (q) s += halo(q[0], q[1], 150, PM.winLit, 0.22); } }
  s += box(K, [x, 9.0, 4], [x + 0.35, 9.65, 10], mix(PM.brickL, PM.snowS, 0.2), 910, { snow: 0.2, w: 3 });
  return s;
}
function cratesAt(K) {   // five crates in two stacks against the facade at z 4.5..6.0 (0.5 m each)
  const x0 = -5.16, x1 = -4.62, c = [[4.5, 5.0, 0], [5.0, 5.5, 0], [4.75, 5.25, 0.5], [5.5, 6.0, 0], [5.5, 6.0, 0.5]]; let s = "";
  c.forEach(([za, zb, y], i) => { const top = i === 2 || i === 4, nr = [1, 0, 0];
    s += box(K, [x0, y, za], [x1, y + 0.5, zb], PM.crateL, 950 + i * 10, { w: 3.6, sideCol: PM.crateS, snow: top ? 0.07 : 0 });
    if (vdot(nr, vsub(K.C, [x1, y + 0.25, (za + zb) / 2])) > 0) { for (let k = 1; k <= 3; k++) s += line3(K, [x1 + 0.005, y + k * 0.125, za + 0.01], [x1 + 0.005, y + k * 0.125, zb - 0.01], { seed: 960 + i * 5 + k, w: 2.4, col: PM.crateS });
      s += line3(K, [x1 + 0.006, y + 0.04, za + 0.04], [x1 + 0.006, y + 0.46, zb - 0.04], { seed: 970 + i, w: 3, col: PM.crateS }); }
    if (vdot([0, 0, -1], vsub(K.C, [x1, y + 0.25, za])) > 0) for (let k = 1; k <= 3; k++) s += line3(K, [x0, y + k * 0.125, za - 0.005], [x1, y + k * 0.125, za - 0.005], { seed: 980 + i * 5 + k, w: 2.2, col: PM.crateS });
  });
  s += `<!--slat-->` + box(K, [-4.45, 0, 4.9], [-4.2, 0.03, 5.55], "#b88a55", 995, { w: 2.4 }) + box(K, [-3.2, 0.1, 6.6], [-2.4, 0.15, 6.78], "#b88a55", 996, { w: 2 });   // the dropped slat half-buried
  return s;
}
function cyl(K, c, r, h, rt, col, seed, o = {}) {
  const ring = (y, rr) => Array.from({ length: 14 }, (_, i) => proj(K, [c[0] + Math.cos(i / 14 * 6.2832) * rr, y, c[2] + Math.sin(i / 14 * 6.2832) * rr])).filter(Boolean);
  const hh = hull(ring(c[1], r).concat(ring(c[1] + h, rt))); if (hh.length < 3) return ""; const id = uid("cy"), xs = hh.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), ys = hh.map((p) => p[1]);
  let s = `<path d="${pth(hh)}Z" fill="${col}"/><clipPath id="${id}"><path d="${pth(hh)}Z"/></clipPath><rect x="${n(x0 + (x1 - x0) * (o.lit ?? 0.58))}" y="${n(Math.min(...ys))}" width="${n(x1 - x0)}" height="${n(Math.max(...ys) - Math.min(...ys))}" fill="${shade(col, 0.45)}" clip-path="url(#${id})" style="mix-blend-mode:multiply"/>`;
  if (o.hoops) for (const u of o.hoops) { const rr = ring(c[1] + h * u, lerp(r, rt, u)); if (rr.length > 3) s += ink(rr.concat([rr[0]]).slice(0, 8), { w: 3.4, seed: seed + 5, col: PAL.ink, taper: 0.1 }); }
  s += poly(hh, "none", { seed, w: o.w || 3.4, over: 1 }); if (o.snow) { const tp = ring(c[1] + h, rt); if (tp.length > 2) s += shape(hull(tp), PM.snowL, { seed: seed + 3, w: 2.6, jit: 0.8 }); }
  return s;
}
function lamp(K, b, o = {}) {   // goose-neck lamp: post 4.2, head at +0.5 m toward the road
  const top = [b[0], 4.2, b[2]], head = [b[0] + 0.5, 4.0, b[2]], neck = [[b[0], 4.2, b[2]], [b[0] + 0.05, 4.45, b[2]], [b[0] + 0.2, 4.55, b[2]], [b[0] + 0.38, 4.42, b[2]], [b[0] + 0.5, 4.22, b[2]]]; let s = "";
  s += contact(K, [b[0] + 0.1, 0, b[2]], 0.5, 0.3, 0.4) + limb(K, [b[0], 0, b[2]], top, 0.085, 0.045, "#3a3342", 1100, { w: 3.6 });
  for (let i = 1; i < neck.length; i++) s += limb(K, neck[i - 1], neck[i], 0.04, 0.035, "#3a3342", 1110 + i, { w: 3 });
  for (const y of [0.9, 2.6]) s += limb(K, [b[0], y, b[2]], [b[0], y + 0.1, b[2]], 0.1, 0.1, "#4a4050", 1120 + y * 5, { w: 3 }) + line3(K, [b[0] - 0.09, y + 0.115, b[2]], [b[0] + 0.09, y + 0.115, b[2]], { seed: 1130, w: 5, col: PM.snowL, taper: 0.3 });
  const q = proj(K, head); if (q) { const R = pxw(K, head, 0.3), on = o.on ?? 1;
    s += halo(q[0], q[1] + R * 0.3, R * 5.5, PM.lamp, 0.42 * on);
    s += shape(pp(q[0] - R, q[1] - R * 0.12, q[0] - R * 0.6, q[1] - R * 0.62, q[0], q[1] - R * 0.82, q[0] + R * 0.6, q[1] - R * 0.62, q[0] + R, q[1] - R * 0.12, q[0] + R * 0.5, q[1] + R * 0.06, q[0] - R * 0.5, q[1] + R * 0.06), "#3d3646", { seed: 1140, w: 3.4 });
    s += shape(ell(q[0], q[1] + R * 0.12, R * 0.62, R * 0.42, 10), mix("#fff3c4", PM.lamp, 0.4), { seed: 1141, w: 2.6 }) + shape(pp(q[0] - R * 0.9, q[1] - R * 0.5, q[0] - R * 0.2, q[1] - R * 0.92, q[0] + R * 0.7, q[1] - R * 0.7, q[0] + R * 0.5, q[1] - R * 0.45, q[0], q[1] - R * 0.58), PM.snowL, { seed: 1142, w: 2.6 }); }
  return { svg: s, head };
}
function lampCone(K, head, r, op) {
  const g0 = [head[0], 0, head[2]], P = Array.from({ length: 16 }, (_, i) => proj(K, [g0[0] + Math.cos(i / 16 * 6.2832) * r, 0, g0[2] + Math.sin(i / 16 * 6.2832) * r])).filter(Boolean), q = proj(K, head); if (P.length < 8 || !q) return "";
  const hh = hull(P.concat([q])), c = proj(K, g0); return c ? beamQuad(hh, q, c, PM.lamp, op) : "";
}
function slushIslands(K) {
  const sp = [[-1.6, 3], [-0.4, 6.5], [1.8, 5], [2.9, 8.8], [-2.4, 11], [0.8, 12.5], [-1.2, 17], [2.2, 19.5], [3.2, 24], [-0.2, 27], [1.5, 31], [-2.4, 36], [0.2, 42], [2.5, 48], [-1.8, 55], [1.0, 63]]; let s = "";
  sp.forEach(([x, z], i) => { const r = 0.3 + h2(i, 4) * 0.35, ring = Array.from({ length: 9 }, (_, k) => [x + Math.cos(k / 9 * 6.2832) * r * (1.4 + 0.5 * h2(i, k)), 0.01, z + Math.sin(k / 9 * 6.2832) * r * (0.9 + 0.5 * h2(i, k, 2))]), P = P3(K, ring); if (!P || !onScr(P, 20)) return;
    s += shape(P, fog(PM.slush, K, [x, 0, z], 0.5), { seed: 1200 + i, jit: 1, w: 2.4 }) + shape(P.map((p, k) => [p[0] * 0.8 + (P[0][0]) * 0.2 - 2, p[1] * 0.8 + P[0][1] * 0.2 - 2]).slice(0, 7), mix(PM.snowL, PM.slush, 0.25), { seed: 1220 + i, w: 1.6, line: false }); });
  return s;
}
function cobbles(K) {
  let s = "", row = 0; const ZA = Math.max(-4, K.C[2] - 6), ZB = K.C[2] + 60;
  for (let z = ZA; z < ZB; row++) {
    const dz = 0.34, zm = z + dz / 2, mid = proj(K, [0.5, 0, zm]), m2 = proj(K, [0.5, 0, z + dz]); if (!mid || !m2) { z += dz; continue; }
    const hp = Math.abs(mid[1] - m2[1]); if (mid[1] < 0 || mid[1] > 2100 && !m2) { z += dz; continue; } if (hp < 2.2 || mid[1] > 2400) { z += dz * (hp < 2.2 ? 3 : 1); continue; }
    for (let x = -3.0 - h2(row, 1) * 0.3; x < 4.0; ) {
      const cw = 0.33 + h2(row, Math.round(x * 9)) * 0.22, a = Math.max(x, -2.98), b = Math.min(x + cw, 3.98), g_ = 0.025; x += cw; if (b - a < 0.06) continue;
      const P = P3(K, [[a + g_, 0.005, z + g_], [b - g_, 0.005, z + g_], [b - g_, 0.005, z + dz - g_], [a + g_, 0.005, z + dz - g_]]); if (!P || !onScr(P, 10)) continue;
      const c = h2(row, Math.round(a * 20), 3) > 0.45 ? PM.cobA : mix(PM.cobA, PM.cobB, 0.5), cf = fog(c, K, [a, 0, z], 0.5);
      s += hp > 9 ? poly(P, cf, { seed: row * 77 + Math.round(a * 10), w: clamp(hp * 0.1, 1.4, 3.2), over: 0.6 }) : `<path d="${pth(P)}Z" fill="${cf}"/>`;
    }
    z += dz;
  }
  return s;
}
function grooves(K, o = {}) {   // two converging wheel channels + soot specks; wobble where the cab pulled out
  let s = ""; for (const [ci, cx] of [[0, -0.2], [1, 1.3]]) {
    const L = [], R = []; for (let z = -4; z <= 90; z += 1.5) { const wob = Math.sin(z * 0.9 + ci) * 0.05 + (z > 8 && z < 17 ? Math.sin((z - 8) * 1.1) * 0.22 * (1 - ci) : 0); L.push([cx + wob - 0.28, 0.012, z]); R.push([cx + wob + 0.28, 0.012, z]); }
    for (let i = 0; i + 1 < L.length; i++) { const P = P3(K, [L[i], R[i], R[i + 1], L[i + 1]]); if (P && onScr(P, 20)) s += `<path d="${pth(P)}Z" fill="#2f3a5a" opacity="0.62"/>`; }
    const e = P3(K, L.concat(R.slice().reverse())); if (e) { const pl = L.map((p) => proj(K, p)).filter(Boolean), pr = R.map((p) => proj(K, p)).filter(Boolean); if (pl.length > 2) s += ink(pl, { w: 3, seed: 1300 + ci, col: PM.slush, op: 0.75 }) + ink(pr, { w: 3, seed: 1310 + ci, col: PM.slush, op: 0.75 }); }
    for (let k = 0; k < 14; k++) { const z = 1 + k * 1.9 + h2(k, ci) * 1.2, x = cx + (h2(k, ci, 2) - 0.5) * 1.1, r = 0.14 + h2(k, ci, 3) * 0.2, P = P3(K, Array.from({ length: 7 }, (_, i) => [x + Math.cos(i / 7 * 6.28) * r, 0.015, z + Math.sin(i / 7 * 6.28) * r * 0.8])); if (P && onScr(P, 10)) s += shape(P, mix(PM.snowL, PM.slush, 0.45), { seed: 1330 + k + ci * 20, jit: 0.8, w: 2 }); }
  }
  for (let k = 0; k < 12; k++) { const z = 9 + h2(k, 5) * 7, x = -0.5 + h2(k, 6) * 2.4, p = proj(K, [x, 0.02, z]); if (p) s += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(Math.max(1.2, pxw(K, [x, 0, z], 0.025)))}" fill="#2a2430" opacity="0.7"/>`; }
  return s;
}

// ================================================================ the cab (1930s boxy 4.4 x 1.75 x 1.75; at = rear face centre on the ground, nose +z)
export function cab(K, at, o = {}) {
  const [x, , z] = at, hw = 0.875, lamps = o.lamps ?? 0; let s = "";
  s += contact(K, [x, 0, z + 2.2], 1.0, 2.5, 0.5);
  for (const sd of [-1, 1]) for (const wz of [0.85, 3.5]) { const cx = x + sd * (hw - 0.02), ring = Array.from({ length: 14 }, (_, i) => proj(K, [cx, 0.37 + Math.cos(i / 14 * 6.2832) * 0.37, z + wz + Math.sin(i / 14 * 6.2832) * 0.37])).filter(Boolean); if (ring.length > 6 && vdot([sd, 0, 0], vsub(K.C, [cx, 0.4, z + wz])) > 0) { const hh = hull(ring); s += shape(hh, "#2a2430", { seed: 1500 + wz * 10 + sd, w: 3.2 }); const c = proj(K, [cx, 0.37, z + wz]); if (c) s += shape(ell(c[0], c[1], pxw(K, [cx, 0.37, z + wz], 0.17), pxw(K, [cx, 0.37, z + wz], 0.19), 9), "#8a8f9a", { seed: 1510 + wz, w: 2.4 }); } }
  s += box(K, [x - hw - 0.17, 0.27, z + 1.1], [x + hw + 0.17, 0.35, z + 3.3], "#3a3040", 1520, { w: 3 });   // running boards
  s += box(K, [x - hw, 0.32, z], [x + hw, 1.05, z + 4.4], PM.cabL, 1530, { w: 4, sideCol: PM.cabS });
  s += box(K, [x - 0.78, 1.05, z + 0.55], [x + 0.78, 1.75, z + 2.95], PM.cabL, 1540, { w: 4, sideCol: PM.cabS, snow: 0.08 });
  s += box(K, [x - hw - 0.03, 0.26, z - 0.14], [x + hw + 0.03, 0.42, z + 0.02], "#9aa3ad", 1550, { w: 3, sideCol: "#5a626c" }) + box(K, [x - hw - 0.03, 0.26, z + 4.38], [x + hw + 0.03, 0.42, z + 4.54], "#9aa3ad", 1551, { w: 3, sideCol: "#5a626c" });
  const gl = "#2c3556", win = (P, sd) => face3(K, P, gl, { seed: sd, w: 3, nr: [P[0][0] === P[1][0] ? Math.sign(P[0][0] - x) : 0, 0, P[0][2] === P[1][2] ? (P[0][2] < z + 1 ? -1 : 1) : 0] });
  s += win([[x - 0.52, 1.2, z + 0.545], [x + 0.52, 1.2, z + 0.545], [x + 0.48, 1.58, z + 0.545], [x - 0.48, 1.58, z + 0.545]], 1560);   // cropped rear window
  for (const sd of [-1, 1]) for (const [a, b] of [[0.8, 1.7], [1.85, 2.8]]) s += win([[x + sd * 0.785, 1.2, z + a], [x + sd * 0.785, 1.2, z + b], [x + sd * 0.785, 1.62, z + b], [x + sd * 0.785, 1.62, z + a]].map((p, i) => p), 1565 + sd + a * 3);
  for (const sd of [-1, 1]) for (let k = 0; k < 22; k++) { const za = z + 0.2 + k * 0.19, cx = x + sd * (hw + 0.004), P = [[cx, 0.84, za], [cx, 0.84, za + 0.19], [cx, 0.96, za + 0.19], [cx, 0.96, za]]; if (vdot([sd, 0, 0], vsub(K.C, [cx, 0.9, za])) > 0 && k % 2 === 0) s += face3(K, P, PM.check, { seed: 1580 + k, w: 1.6, line: false }); else if (vdot([sd, 0, 0], vsub(K.C, [cx, 0.9, za])) > 0) s += face3(K, P, PM.checkL, { seed: 1600 + k, w: 1.6, line: false }); }
  for (const sd of [-1, 1]) { const p = proj(K, [x + sd * 0.6, 0.78, z - 0.02]); if (p && vdot([0, 0, -1], vsub(K.C, [x, 0.8, z])) > 0) { const R = pxw(K, [x, 0.78, z], 0.07); s += halo(p[0], p[1], R * 7, PM.tail, 0.5) + shape(ell(p[0], p[1], R, R * 1.05, 9), PM.tail, { seed: 1620 + sd, w: 2.6 }) + `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(R * 0.4)}" fill="${PM.tailH}"/>`; } }
  for (const sd of [-1, 1]) { const p = proj(K, [x + sd * 0.6, 0.85, z + 4.42]); if (p && vdot([0, 0, 1], vsub(K.C, [x, 0.8, z + 4.4])) > 0) { const R = pxw(K, [x, 0.85, z + 4.4], 0.125); s += shape(ell(p[0], p[1], R, R, 10), mix("#cfd6dd", PM.lamp, lamps), { seed: 1630 + sd, w: 3 }); if (lamps > 0) s += halo(p[0], p[1], R * 5, PM.lamp, 0.6 * lamps); } }
  if (o.exhaust) for (let k = 0; k < 4; k++) { const u = ((o.t || 0) / 0.6 + k * 0.25) % 1, p = proj(K, [x + 0.5 + u * 0.4, 0.3 + u * 0.5, z - 0.3 - u * 0.8]); if (p) s += `<circle cx="${n(p[0])}" cy="${n(p[1])}" r="${n(pxw(K, [x, 0.3, z - 0.3], 0.1 + u * 0.3))}" fill="#c9d2e4" opacity="${n(0.45 * (1 - u) * o.exhaust)}"/>`; }
  return s;
}
function carBeams(K, at, op) {   // two headlight cones forward on the road, soft quads from the lamps
  let s = ""; const [x, , z] = at, zn = z + 4.42; for (const sd of [-1, 1]) { const l = proj(K, [x + sd * 0.6, 0.85, zn]); const F = [[x + sd * 0.6 - 1.4, 0, zn + 24], [x + sd * 0.6 + 1.4, 0, zn + 24], [x + sd * 0.6 + 1.0, 1.6, zn + 24], [x + sd * 0.6 - 1.0, 1.6, zn + 24]].map((p) => proj(K, p)).filter(Boolean); if (!l || F.length < 3) continue;
    s += beamQuad(hull(F.concat([l])), l, [F.reduce((a, p) => a + p[0] / F.length, 0), F.reduce((a, p) => a + p[1] / F.length, 0)], PM.lamp, 0.55 * op); } return s;
}
// ---------------------------------------------------------------- Mike on the street (placeholder; hook o.drawMikeAt(ctx))
export function mikeFlat(c) {   // flat figure 1.62 m, head 0.29 of the height; feet at c.S
  const { S, k, pose = "walk", sway = 0 } = c, H = 1.62 * k, x = S[0] + sway * k, y = S[1]; let s = "";
  s += `<path d="M${n(x - 0.2 * k)},${n(y)}L${n(x - 0.05 * k)},${n(y - 0.7 * k)}L${n(x + 0.05 * k)},${n(y - 0.7 * k)}L${n(x + 0.2 * k)},${n(y)}Z" fill="${PM.mikeS}"/>`;
  s += shape(pp(x - 0.27 * k, y - 0.62 * k, x - 0.3 * k, y - 1.08 * k, x - 0.2 * k, y - 1.2 * k, x + 0.2 * k, y - 1.2 * k, x + 0.3 * k, y - 1.08 * k, x + 0.27 * k, y - 0.62 * k), PM.mike, { seed: 1700, w: 6 });
  s += shape(ell(x, y - H * 0.855, 0.23 * k, 0.24 * k, 10), PM.pink, { seed: 1701, w: 6 }) + shape(pp(x - 0.2 * k, y - H * 0.93, x, y - H * 1.0, x + 0.2 * k, y - H * 0.93, x + 0.16 * k, y - H * 0.97, x - 0.16 * k, y - H * 0.97), PM.hat, { seed: 1702, w: 5, line: true });
  return s;
}
const mikeAt = (K, o, t) => { const m = o.mike; if (!m) return ""; const p = proj(K, m.at); if (!p) return ""; const k = K.f3 / toCam(K, m.at)[2]; const ctx = { K, pos: m.at, S: p, k, pose: m.pose || "walk", sway: m.sway || 0, t };
  return contact(K, m.at, 0.35, 0.2, 0.5) + (o.drawMikeAt ? o.drawMikeAt(ctx) : mikeFlat(ctx)); };
function smoke(K, t) {
  let s = ""; for (const [i, z] of [[0, 22], [1, 41], [2, 62]]) { const pts = []; for (let k = 0; k <= 7; k++) { const u = k / 7, p = proj(K, [-4.8 + u * 1.2 + 0.35 * Math.sin(u * 5 + t * 0.9 + i), 10.2 + u * 4.2, z]); if (p) pts.push(p); } if (pts.length > 3) s += ink(pts, { w: Math.max(5, pxw(K, [-4.8, 11, z], 0.4)), seed: 1750 + i, col: "#7385ad", op: 0.3, taper: 0.45 }); }
  return s;
}
// ================================================================ the street
export function street(K, t, o = {}) {
  UID = 0; return INK(PM.inkS, () => {
    let s = ""; const hy = proj(K, [K.C[0] + 1e4 * K.f[0], K.C[1], K.C[2] + 1e4 * K.f[2]]), hz = hy ? hy[1] : 960, snowG = mix(PM.snowS, PM.snowL, 0.3);
    s += `<defs><linearGradient id="sky" gradientUnits="userSpaceOnUse" x1="0" y1="${n(Math.min(0, hz - 1500))}" x2="0" y2="${n(hz)}"><stop offset="0" stop-color="#202a47"/><stop offset="1" stop-color="${PM.skyLo}"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#sky)"/>`;
    s += face3(K, [[-90, 0, -40], [90, 0, -40], [90, 0, 220], [-90, 0, 220]], mix(snowG, PM.sky, 0.35), { seed: 1, line: false });
    s += facade(K, -1, -30, 130, { seed: 3, skip: (a, b) => a >= 3.9 && b <= 10.1 }) + facade(K, 1, -30, 130, { seed: 5, lowC: 0.28 });
    s += storeFront(K, { door: o.door, slab: o.slab, t, drip: o.drip });
    s += face3(K, [[4, 0, -30], [6.5, 0, -30], [6.5, 0, 220], [4, 0, 220]], mix(snowG, PM.sky, 0.25), { seed: 2, line: false });
    s += face3(K, [[-5.2, 0, -30], [-3.0, 0, -30], [-3.0, 0, 220], [-5.2, 0, 220]], snowG, { seed: 6, line: false });
    s += face3(K, [[-3.0, 0, -30], [4.0, 0, -30], [4.0, 0, 220], [-3.0, 0, 220]], PM.cobB, { seed: 7, line: false });
    s += face3(K, [[-3.0, 0, -30], [-3.0, 0, 220], [-3.0, 0.15, 220], [-3.0, 0.15, -30]], "#5d6b8c", { seed: 8, w: 2.6, nr: [1, 0, 0] });
    s += face3(K, [[-3.0, 0.15, -30], [-3.0, 0.15, 220], [-3.15, 0.15, 220], [-3.15, 0.15, -30]], mix(PM.snowL, snowG, 0.5), { seed: 9, w: 2.6 });
    s += cobbles(K) + slushIslands(K) + grooves(K);
    for (let i = 0; i < 9; i++) { const z = -2 + i * 7.5 + h2(i, 3) * 3, P = P3(K, Array.from({ length: 8 }, (_, k) => [-3.6 - 0.4 * (1 + h2(i, k)) * Math.cos(k / 8 * 6.28) * 0.0 + Math.cos(k / 8 * 6.28) * 0.9, 0.0 + 0.32 * Math.max(0, Math.sin(k / 8 * 6.28)) * 0, z + Math.sin(k / 8 * 6.28) * 2.2 * (0.8 + 0.3 * h2(i, k, 2))])); if (P && onScr(P, 20)) s += shape(P, PM.snowL, { seed: 1900 + i, jit: 1.2, w: 2.6 }) + shadowPoly(P.slice(2, 6).concat([[P[3][0] - 8, P[3][1] + 8]]), PM.snowS); }   // snow banks on the left walk
    if (!o.noLights) { for (const L of [LAMP1, LAMP2]) s += pool(K, [L[0] + 0.5, 0, L[2]], 2.5, PM.lamp, 0.52 * (o.lamps ?? 1)); }
    s += pool(K, [-3.7, 0, 6.2], 3.4, PM.winLit, 0.3);
    s += cratesAt(K);
    const items = [];
    const add = (p, svg) => { if (svg) items.push([toCam(K, p)[2], svg]); };
    const l1 = lamp(K, LAMP1, { on: o.lamps ?? 1 }), l2 = lamp(K, LAMP2, { on: o.lamps ?? 1 }); add(LAMP1, l1.svg); add(LAMP2, l2.svg);
    add([-3.6, 0, 10.8], cyl(K, [-3.65, 0, 10.9], 0.3, 0.82, 0.27, "#8a6a48", 2000, { hoops: [0.2, 0.75], snow: 1, w: 3.4 }) + contact(K, [-3.65, 0, 10.9], 0.4, 0.3, 0.4));
    const tr = bareTree(K, TREEC, { h: 6.8, r: 0.17, seed: 11, forks: 4, spread: 0.9 }); add(TREEC, tr.svg + contact(K, TREEC, 0.5, 0.25, 0.4));
    if (o.cab !== null) { const cb = o.cab || {}, at = cb.at || [-2.2, 0, 11.0]; let cs = cab(K, at, { lamps: cb.lamps, exhaust: cb.exhaust, t }); if (cb.shafts) cs = carBeams(K, at, cb.shafts) + cs; if (cb.dx) cs = `<g transform="translate(${n(cb.dx)} 0)">${cs}</g>`; add([at[0], 0, at[2] + 2.2], cs); }
    add(o.mike ? o.mike.at : [0, 0, 0], mikeAt(K, o, t));
    for (const e of o.extra || []) add(e.at, e.svg);
    items.sort((a, b) => b[0] - a[0]); s += items.map((i) => i[1]).join("");
    if (o.smoke !== 0) s += smoke(K, t);
    if (o.lamps !== 0) for (const L of [l1, l2]) s += lampCone(K, L.head, 2.4, 0.2);
    return s;
  });
}
// ================================================================ C2: inside the cab, rear seat, looking through the windscreen
export function cabInside(K, t, o = {}) {
  let s = street(K, t, { cab: null, lamps: 1, smoke: 0, mike: o.mike === undefined ? { at: [0.4, 0, 33.5], pose: "walk" } : o.mike, drawMikeAt: o.drawMikeAt });
  if (o.beam) s += carBeams(K, [-2.2, 0, 11], o.beam).replace(/<defs>/g, "<defs>") + pool(K, [0.4, 0, 33.5], 2.2, PM.lamp, 0.5 * o.beam);
  return INK(PM.inkS, () => {
    const zg = 14.3, WS = [[-2.85, 1.0, zg], [-1.5, 1.0, zg], [-1.62, 1.78, zg], [-2.74, 1.78, zg]], P = P3(K, WS); let q = "";
    if (P) { q += `<path d="M0,0H1080V1920H0Z${pth(P)}Z" fill="#2c2a40" fill-rule="evenodd"/>` + poly(P, "none", { seed: 2100, w: 7 });
      const top = P3(K, [[-2.9, 1.78, zg - 0.3], [-1.45, 1.78, zg - 0.3], [-1.55, 1.9, zg + 0.1], [-2.8, 1.9, zg + 0.1]]); if (top) q += shape(top, "#463f58", { seed: 2101, w: 3, jit: 1 });
      q += face3(K, [[-2.85, 1.0, zg - 0.02], [-1.5, 1.0, zg - 0.02], [-1.5, 0.82, zg - 1.4], [-2.85, 0.82, zg - 1.4]], "#3a3550", { seed: 2102, w: 4 });   // dash
      for (const sd of [[-2.85, -2.74], [-1.5, -1.62]]) q += face3(K, [[sd[0], 1.0, zg - 0.01], [sd[1], 1.78, zg - 0.01], [sd[1] * 1.0 + (sd[1] < -2 ? -0.22 : 0.22), 1.78, zg - 0.01], [sd[0] + (sd[0] < -2 ? -0.28 : 0.28), 1.0, zg - 0.01]], "#2a2236", { seed: 2103 + sd[0], w: 4 });   // A pillars
      const wc = proj(K, [-1.75, 0.98, zg - 0.8]); if (wc) { const R = pxw(K, [-1.75, 1, zg - 0.8], 0.19); q += shape(ell(wc[0], wc[1], R, R * 0.38, 16), "none", { seed: 2110, w: Math.max(6, R * 0.12), jit: 0.5 }) + ink(ell(wc[0], wc[1], R, R * 0.38, 16), { w: R * 0.1, seed: 2111, col: "#6a5a70", closed: true }); }
    }
    // rear-view mirror: pinned at 340 px wide, hangs from the roof; eyes only (hook)
    const m = proj(K, [-2.12, 1.66, zg - 0.05]); if (m) { const W = 340, H = 100, x = m[0], y = m[1];
      q += ink([[x, y - 90], [x, y - H * 0.55]], { w: 12, seed: 2120, col: "#5a626c", taper: 0.05 });
      q += shape(pp(x - W / 2, y - H * 0.5, x - W * 0.2, y - H * 0.55, x + W * 0.2, y - H * 0.55, x + W / 2, y - H * 0.5, x + W / 2 + 6, y + H * 0.1, x + W * 0.25, y + H * 0.52, x - W * 0.25, y + H * 0.52, x - W / 2 - 6, y + H * 0.1), "#9aa3ad", { seed: 2121, w: 5 });
      q += shape(pp(x - W / 2 + 14, y - H * 0.36, x + W / 2 - 14, y - H * 0.36, x + W / 2 - 10, y + H * 0.08, x + W * 0.24, y + H * 0.38, x - W * 0.24, y + H * 0.38, x - W / 2 + 10, y + H * 0.08), "#1d2540", { seed: 2122, w: 3 });
      q += o.drawMirrorEyes ? o.drawMirrorEyes({ x, y: y - 4, W: W - 40 }) : `<g>${[-1, 1].map((sd) => shape(ell(x + sd * 58, y - 4, 34, 16, 10), "#efe6d2", { seed: 2130 + sd, w: 3.4 }) + `<circle cx="${n(x + sd * 58 + sd * 2)}" cy="${n(y - 3)}" r="9" fill="#2a2036"/>`).join("")}<path d="M${n(x - 100)},${n(y - 24)}L${n(x - 20)},${n(y - 30)}M${n(x + 20)},${n(y - 30)}L${n(x + 100)},${n(y - 24)}" stroke="#4a3a40" stroke-width="7" fill="none"/></g>`; }
    return s + q;
  });
}

// ================================================================ D snow park
function lump(K, c, rx, rz, h, seed, o = {}) {   // a snow bank / drift: world dome, hull on screen, ONE #8EA4C8 shade shape on the far side
  const ring = (y, k) => Array.from({ length: 12 }, (_, i) => proj(K, [c[0] + Math.cos(i / 12 * 6.2832) * rx * k, y, c[2] + Math.sin(i / 12 * 6.2832) * rz * k])).filter(Boolean);
  const hh = hull(ring(c[1], 1).concat(ring(c[1] + h * 0.75, 0.62), ring(c[1] + h, 0.25))); if (hh.length < 3) return ""; const id = uid("lp"), xs = hh.map((p) => p[0]), ys = hh.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return `<path d="${pth(hh)}Z" fill="${PM.snowL}"/><clipPath id="${id}"><path d="${pth(hh)}Z"/></clipPath><path d="M${n(x0 + (x1 - x0) * (o.cut ?? 0.55))},${n(y0 - 5)}L${n(x1 + 5)},${n(y0 - 5)}L${n(x1 + 5)},${n(y1 + 5)}L${n(x0 + (x1 - x0) * (o.cut ?? 0.55) - (y1 - y0) * 0.5)},${n(y1 + 5)}Z" fill="${PM.snowS}" clip-path="url(#${id})"/>` + (o.noInk ? "" : poly(hh, "none", { seed, w: o.w || 3, over: 0.5 }));
}
const BIGTREE = [{ a: [0, 0, 0], b: [0.05, 2.5, 0.05], ra: 0.26, rb: 0.2, lvl: 0, fork: true }, { a: [0.05, 2.5, 0.05], b: [0.9, 3.4, 0.15], ra: 0.17, rb: 0.13, fork: true }, { a: [0.9, 3.4, 0.15], b: [1.9, 4.0, 0.35], ra: 0.12, rb: 0.09, fork: true }, { a: [1.9, 4.0, 0.35], b: [3.0, 4.2, 0.7], ra: 0.08, rb: 0.05, fork: true },
  { a: [0.05, 2.5, 0.05], b: [-0.1, 3.5, 0.7], ra: 0.14, rb: 0.1, fork: true }, { a: [-0.1, 3.5, 0.7], b: [0.3, 4.3, 1.5], ra: 0.09, rb: 0.06 }, { a: [-0.1, 3.5, 0.7], b: [-0.9, 4.2, 0.4], ra: 0.08, rb: 0.05, fork: true }, { a: [1.9, 4.0, 0.35], b: [2.3, 4.9, 0.9], ra: 0.06, rb: 0.04 }, { a: [0.9, 3.4, 0.15], b: [1.2, 4.3, -0.4], ra: 0.07, rb: 0.04 }, { a: [3.0, 4.2, 0.7], b: [3.7, 4.6, 1.2], ra: 0.04, rb: 0.02 }];
// forks per tree: 6 + 4 + 4 + 4 + 3 + 3 = 24 (the BIGTREE list flags 6 fork nodes)
export const PARKTREES = [[-3.4, 0, 4.5, "big"], [-1.5, 0, 14, 4], [3.6, 0, 12, 4], [-4, 0, 22, 4], [0.4, 0, 24, 3], [4.5, 0, 28, 3]];
function bench(K) {
  const x0 = -3.5, x1 = -1.7, b = (A, B, c, sd, o = {}) => box(K, A, B, c, 2300 + sd, { w: 3.6, sideCol: shade(PM.bench, 0.4), ...o }); let s = contact(K, [-2.6, 0, 8.9], 1.0, 0.5, 0.4);
  const iron = (x) => { let q = ""; const P = (z, y) => [x, y, z], poly3 = (pts, r) => pts.forEach((p, i) => { if (i) q += limb(K, P(...pts[i - 1]), P(...p), r, r, PM.iron, 2400 + i + x * 7, { w: 3 }); });
    poly3([[8.62, 0], [8.66, 0.25], [8.7, 0.45], [8.7, 0.62]], 0.028); poly3([[9.25, 0], [9.2, 0.45], [9.15, 0.8], [9.14, 1.02]], 0.03); poly3([[8.7, 0.62], [8.64, 0.7], [8.55, 0.7], [8.52, 0.62], [8.58, 0.56], [8.66, 0.58]], 0.022); poly3([[8.7, 0.45], [9.2, 0.45]], 0.026);
    const c = proj(K, [x, 0.74, 8.58]); if (c) q += shape(ell(c[0], c[1], pxw(K, [x, 0.7, 8.6], 0.1), pxw(K, [x, 0.7, 8.6], 0.045), 8), PM.snowL, { seed: 2430 + x, w: 2.4 }); return q; };
  s += iron(x0) + iron(x1);
  s += b([x0 + 0.05, 0.62, 9.12], [x1 - 0.05, 0.78, 9.2], PM.bench, 1) + b([x0 + 0.05, 0.84, 9.12], [x1 - 0.05, 1.0, 9.2], PM.bench, 2);
  s += b([x0 + 0.02, 0.42, 8.62], [x1 - 0.02, 0.47, 8.86], PM.bench, 3) + b([x0 + 0.02, 0.42, 8.9], [x1 - 0.02, 0.47, 9.12], PM.bench, 4);
  s += lump(K, [-2.6, 0.47, 8.88], 0.88, 0.26, 0.28, 2440, { cut: 0.6, w: 3 }) + lump(K, [-2.6, 1.0, 9.16], 0.88, 0.06, 0.1, 2441, { cut: 0.6, w: 2.4 });
  return s;
}
function skyline(K) {
  let s = ""; for (let i = 0; i < 20; i++) { const x = -42 + i * 4.6 + h2(i, 1) * 1.2, w = 3.4 + h2(i, 2) * 2.2, hh = 5 + h2(i, 3) * 4.5, z = 45 + h2(i, 4) * 5, col = mix(i % 2 ? PM.brickS : "#4c3a4a", PM.sky, 0.45);
    s += box(K, [x, 0, z], [x + w, hh, z + 4], col, 2500 + i * 6, { w: 2, snow: 0.18 });
    for (let f = 0; f < 3; f++) for (let k = 0; k < 2; k++) if (hh > 2.2 + f * 2.2) { const X = x + 0.5 + k * (w / 2), Y = 1.1 + f * 1.8, lit = h2(i, f, k) < 0.34; s += face3(K, [[X, Y, z - 0.02], [X + 0.6, Y, z - 0.02], [X + 0.6, Y + 0.9, z - 0.02], [X, Y + 0.9, z - 0.02]], lit ? PM.warmWin : PM.blueWin, { seed: 2600 + i * 9 + f * 3 + k, w: 1.8, nr: [0, 0, -1] }); }
    if (i % 3 === 0) s += box(K, [x + w * 0.6, hh, z + 1], [x + w * 0.6 + 0.5, hh + 0.9, z + 1.5], col, 2700 + i, { w: 1.8, snow: 0.08 }); }
  return s;
}
function prints(K) {
  let s = ""; const lampP = PARKLAMP, starts = [[-0.3, 2.3, 0], [-1.8, 3.4, 1], [0.9, 3.6, 2]];
  starts.forEach(([sx, sz, ti]) => { let d = 0; for (let i = 0; i < 10; i++) { const stride = 0.75 * (1 + 0.1 * i), u = d / Math.hypot(lampP[0] - sx, lampP[2] - sz); d += stride; const side = i % 2 ? 1 : -1, ux = lerp(sx, lampP[0] - (ti - 1) * 0.4, u), uz = lerp(sz, lampP[2], u) + 0.0, ang = Math.atan2(lampP[0] - sx, lampP[2] - sz), px = ux + Math.cos(ang) * side * 0.13, pz_ = uz - Math.sin(ang) * side * 0.13;
    const bp = (a, b_) => [px + Math.sin(ang) * a + Math.cos(ang) * b_, 0.012, pz_ + Math.cos(ang) * a - Math.sin(ang) * b_];
    const P = P3(K, [bp(0.15, 0), bp(0.1, 0.07), bp(-0.02, 0.07), bp(-0.1, 0.055), bp(-0.15, 0), bp(-0.1, -0.055), bp(-0.02, -0.07), bp(0.1, -0.07)]); if (!P || !onScr(P, 30)) continue;
    const sz2 = Math.max(...P.map((p) => p[0])) - Math.min(...P.map((p) => p[0])); s += shape(P, PM.snowS, { seed: 2800 + ti * 20 + i, jit: 0.4, w: sz2 > 18 ? 3 : 1.8, col: PM.snowR }) + (sz2 > 14 ? shadowPoly(P.slice(0, 5), PM.snowR).replace("multiply", "multiply") : ""); } });
  for (let k = 0; k < 8; k++) { const x = -3.0 + k * 0.38, z = 7.2 + Math.sin(k * 1.3) * 0.25, a = P3(K, [[x, 0.01, z], [x + 0.025, 0.01, z], [x + 0.025, 0.01, z + 0.04], [x, 0.01, z + 0.04]]); if (a) s += `<path d="${pth(a)}Z" fill="${PM.snowR}"/>` + line3(K, [x, 0.01, z], [x + 0.08, 0.01, z + 0.07], { seed: 2900 + k, w: 1.6, col: PM.snowR }) + line3(K, [x, 0.01, z], [x - 0.07, 0.01, z + 0.07], { seed: 2910 + k, w: 1.6, col: PM.snowR }); }   // the sparrow
  return s;
}
function parkLamp(K, glow) {
  const b = PARKLAMP, head = [b[0], 3.8, b[2]]; let s = pool(K, [b[0], 0, b[2] - 1.0], 2.0, PM.lamp, 0.62 * glow) + limb(K, [b[0], 0, b[2]], [b[0], 3.55, b[2]], 0.07, 0.04, "#3a3342", 3000, { w: 2.4 });
  const q = proj(K, head); if (q) { const R = Math.max(5, pxw(K, head, 0.2)); s += halo(q[0], q[1], 110 * glow, PM.lamp, 0.8 * glow) + shape(pp(q[0] - R, q[1] + R * 0.1, q[0] - R * 0.7, q[1] - R * 0.5, q[0], q[1] - R * 0.9, q[0] + R * 0.7, q[1] - R * 0.5, q[0] + R, q[1] + R * 0.1), "#3d3646", { seed: 3001, w: 2.4 }) + shape(ell(q[0], q[1] + R * 0.1, R * 0.6, R * 0.55, 8), mix("#fff3c4", PM.lamp, 0.35), { seed: 3002, w: 2 }); }
  return s;
}
export function bucket(K, pos, o = {}) {   // Ø0.30 x 0.30 at 1.3x; tip 0..1 upright -> on its side; water pool + ice are drawn by the caller
  const tip = o.tip ?? 1; return card(K, pos, 0.00148, () => { const r = -tip * 78; let q = `<g>`;
    q += shape(ell(8, 4, 150 + 90 * tip, 24, 12), "#9fc4e0", { seed: 3100, w: 2.4, line: false }).replace('/>', ' opacity="0.7"/>');
    q += g(poly(pp(-100, -230, 100, -230, 86, 0, -86, 0), PM.bucket, { seed: 3101, w: 4 }) + shadowPoly(pp(30, -230, 100, -230, 86, 0, 40, 0), PM.bucketS) + shape(ell(0, -230, 100, 24, 12), PM.bucketS, { seed: 3102, w: 4 }) + shape(ell(0, -226, 82, 15, 12), "#3c4058", { seed: 3103, w: 2.4 })
      + shape(pp(-100, -236, -60, -262, 40, -266, 98, -238, 60, -232, -10, -236), PM.snowL, { seed: 3104, w: 3, jit: 1 }) + ink(pp(-100, -200, -150, -250, -80, -300, 0, -320, 80, -300, 150, -250, 100, -200), { w: 4, seed: 3105 }), { r, px: 86, py: 0 });
    return q + `</g>`; }, { ax: 0, ay: 0 });
}
export function iceTongues(K, pos, spread = 1) {   // 0.40 x 0.28, 7 points, spread 0.8 -> 1.6 s
  return card(K, pos, 0.0026, () => { let q = ""; const sp = clamp(spread, 0.05, 1); for (let i = 0; i < 7; i++) { const a = (-78 + i * 26) * D2R, L = (130 + 50 * ((i * 3) % 4) / 3) * sp, w = 20 * sp, bx = 0, by = 0, tx = Math.sin(a) * L, ty = -Math.cos(a) * L * 0.74;
    q += poly(pp(bx - Math.cos(a) * w, by - Math.sin(a) * w * 0.4, tx, ty, bx + Math.cos(a) * w, by + Math.sin(a) * w * 0.4), i % 2 ? PM.ice : mix(PM.ice, "#ffffff", 0.3), { seed: 3200 + i, w: 3, over: 1 }) + shadowPoly(pp(bx, by, tx, ty, bx + Math.cos(a) * w, by + Math.sin(a) * w * 0.4), PM.iceS); } return q; }, {}); }
function parkMikeFlat(c) {   // placeholder: lying figure, coat quad head -> boots, round head, mittens, boots
  const { K, head, boots } = c, hp = proj(K, head), bp = proj(K, boots); if (!hp || !bp) return ""; let s = "";
  const nk = vadd(head, [0.1, -0.05, -0.28]), W = (p, w) => [[p[0] - w, p[1], p[2]], [p[0] + w, p[1], p[2]]], A = W(nk, 0.36), B = W([boots[0], boots[1] + 0.1, boots[2] + 0.35], 0.22), P = P3(K, [A[0], A[1], B[1], B[0]]);
  if (P) s += shape(P, PM.mike, { seed: 3300, w: 6, jit: 1 }) + shadowPoly(P.slice(1, 3).concat([[P[2][0] - 40, P[2][1]], [P[1][0] - 60, P[1][1]]]), PM.mikeS);
  const hr = pxw(K, head, 0.25); s += shape(ell(hp[0], hp[1], hr * 1.1, hr, 12), PM.pink, { seed: 3301, w: 6 }) + shape(ell(hp[0] - hr * 0.1, hp[1] + hr * 0.1, hr * 0.28, hr * 0.26, 8), "#c46155", { seed: 3302, w: 4 });
  for (const sd of [-1, 1]) { const bq = proj(K, [boots[0] + sd * 0.16, boots[1], boots[2]]); if (bq) s += shape(ell(bq[0], bq[1], pxw(K, boots, 0.16), pxw(K, boots, 0.13), 9), PM.boot, { seed: 3303 + sd, w: 6 }); }
  return s;
}
export function snowPark(K, t, o = {}) {
  UID = 0; return INK(PM.inkP, () => {
    const hy = proj(K, [K.C[0] + 1e4 * Math.sin(Math.atan2(K.f[0], K.f[2])), K.C[1], K.C[2] + 1e4 * Math.cos(Math.atan2(K.f[0], K.f[2]))]), hz = hy ? hy[1] : 600, glow = o.glow ?? 1; let s = "";
    s += `<defs><linearGradient id="psky" gradientUnits="userSpaceOnUse" x1="0" y1="${n(Math.min(0, hz - 1100))}" x2="0" y2="${n(hz)}"><stop offset="0" stop-color="#1f2a48"/><stop offset="1" stop-color="#2f3d68"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#psky)"/>`;
    s += skyline(K);
    s += face3(K, [[-70, 0, -30], [70, 0, -30], [70, 0, 52], [-70, 0, 52]], mix(PM.snowL, PM.snowS, 0.3), { seed: 1, line: false });
    s += face3(K, [[-70, 0, 30], [70, 0, 30], [70, 0, 52], [-70, 0, 52]], mix(PM.snowL, PM.snowS, 0.4), { seed: 2, line: false });
    s += face3(K, [[-70, 0, 20], [70, 0, 20], [70, 0, 30], [-70, 0, 30]], mix(PM.snowL, PM.snowS, 0.18), { seed: 3, line: false });
    for (const [x, z, rx, rz, h] of [[-5, 36, 3.2, 1.4, 0.5], [3.6, 34, 3, 1.2, 0.45], [-1.5, 42, 3.5, 1.3, 0.55], [7.5, 21, 2.4, 1.4, 0.55]]) s += lump(K, [x, 0, z], rx, rz, h, 3400 + x * 3, { w: 2.2, cut: 0.5 });
    s += prints(K);
    // banks round Mike (the drift he lies in), left bank under the near tree
    for (const [x, z, rx, rz, h] of [[-3.0, 2.4, 1.9, 1.6, 0.7], [-2.3, 0.2, 1.4, 1.0, 0.45], [2.1, 0.5, 1.5, 1.0, 0.4], [-2.2, 7.6, 1.8, 0.7, 0.4]]) s += lump(K, [x, 0, z], rx, rz, h, 3500 + z * 7, { w: 3 });
    const items = [], add = (p, svg) => { if (svg) items.push([toCam(K, p)[2], svg]); };
    PARKTREES.forEach(([x, , z, f], i) => { const tr = bareTree(K, [x, 0, z], f === "big" ? { big: BIGTREE, seed: 21, r: 0.25 } : { h: 5.2 + (i % 3) * 0.7, r: 0.15 + 0.01 * i, seed: 30 + i, forks: f, spread: 0.85, lean: [0.06 * (i % 2 ? 1 : -1), 0] }); add([x, 0, z], tr.svg + contact(K, [x, 0, z], 0.4, 0.2, 0.35)); });
    add([-2.6, 0, 9], bench(K)); add(PARKLAMP, parkLamp(K, glow));
    const head = [-1.1, 0.35, 2.6], boots = [0.7, 0.20, 0.9], hat = [-1.4, 0, 0.8], bk = o.bucket || {};
    const mk = (o.drawMikeAt || parkMikeFlat)({ K, head, boots, hat, t }); add(head, mk);
    const bb = bucket(K, [1.1, 0, 3.0], { tip: bk.tip ?? 1 }); if (bb) add([1.1, 0, 3.0], bb.svg);
    const ic = iceTongues(K, [1.6, 0, 2.5], bk.ice ?? 1); if (ic) add([1.6, 0, 2.5], ic.svg);
    const hc = card(K, hat, 0.0016, () => (o.drawBowlerGround || bowlerFlat)({ lying: 1 }), { ax: 0, ay: 0 }); if (hc) add(hat, hc.svg + shape(pp(...[-90, -30, 0, -60, 90, -30, 60, 10, -60, 10].flatMap((v) => [v])), "none", { line: false }));
    items.sort((a, b) => b[0] - a[0]); s += items.map((i) => i[1]).join(""); s += (o.figs || []).join("");
    return s;
  });
}
// ================================================================ movers
export function snowFall(t, band, o = {}) {
  const B = { near: { k: 1, rx: 2.4, ry: 6.2, op: 0.9, n: 2, seed: 1 }, mid: { k: 0.5, rx: 1.8, ry: 4.6, op: 0.75, n: 2, seed: 2 }, far: { k: 0.25, rx: 1.3, ry: 3.2, op: 0.6, n: 2, seed: 3 } }[band];
  const [dx0, dy0] = o.drift || [-45, 210], per = o.period ?? 2, u = t / per, vx = dx0 * B.k, vy = dy0 * B.k, Wc = 2160, nn = o.n ?? B.n, ang = Math.atan2(-vx, vy) * 57.3, lit = o.lit || []; let s = "";
  for (let j = 0; j < nn; j++) { const bx = h2(j, B.seed, 1) * Wc, by = h2(j, B.seed, 2) * Math.abs(vy), sz = 0.8 + 0.4 * h2(j, B.seed, 3);
    for (let kk = Math.floor((-60 - by) / vy) - 1; kk <= Math.ceil((1980 - by) / vy) + 1; kk++) { const y = by + (kk + u) * vy; if (y < -40 || y > 1960) continue; const bx2 = bx + (kk + u) * vx, m0 = Math.ceil((-40 - bx2) / Wc), x = bx2 + m0 * Wc; if (x > 1120) continue;
      const hit = lit.find((L) => inPoly([x, y], L.poly)); s += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(B.rx * sz)}" ry="${n(B.ry * sz)}" transform="rotate(${n(ang)} ${n(x)} ${n(y)})" fill="${hit ? hit.col || "#fff1cf" : "#dfe8f6"}" opacity="${hit ? 0.95 : B.op * (o.dim ?? 1)}"/>`; } }
  return s;
}
export function snowAll(t, o = {}) { return ["far", "mid", "near"].map((b) => snowFall(t, b, o)).join(""); }
export function breath(t, lips, o = {}) {
  const f = (t * 30) % 60, off = keyed([[0, [0, 0]], [16, [10, -9]], [33, [24, -36]], [47, [40, -64]], [60, [40, -64]]], f), op = keyed([[0, 0], [16, 0.3], [33, 0.18], [47, 0], [60, 0]], f) * (o.k ?? 1), r = 16 + f * 0.45; if (op < 0.01) return "";
  const cx = lips[0] + off[0], cy = lips[1] + off[1]; return `<g opacity="${n(op * 2.2)}">` + [[0, 0, 1], [-r * 0.7, r * 0.2, 0.75], [r * 0.6, -r * 0.35, 0.8]].map(([a, b, k], i) => shape(ell(cx + a, cy + b, r * k, r * k * 0.85, 10), "#eef3f9", { seed: 3600 + i, w: 2.2, col: PM.snowS })).join("") + `</g>`;
}
export function headBeams(f, o = {}) {   // r3: TWO near-parallel cream shafts from the cab headlights (right edge) rising up-left, geometry measured on Sol 4 at the key pose (f 21)
  // each beam = centre point at the key pose, angle from +x (deg), width (perp, design px), growth per px along the beam; ONE union fill at peak opacity 0.45 (o.k scales it), mask fades it to 0 at the top
  const sw = keyed([[0, -8], [11, -3], [21, 3], [34, 8], [54, 13]], f), raw = keyed([[0, 0.55], [17, 0.8], [23, 0.88], [38, 0.31], [54, 0]], f), m = raw / 0.88 * (o.k ?? 1), PV = [1180, 1180], rot = -(sw - 3) * D2R, polys = [];
  const BM = [{ c: [504, 441], a: 42.5, w: 112, wd: 0.03, fade: [[-820, 0], [-650, 0.62], [-200, 1]], col: "#fff1cf" }, { c: [464, 42], a: 54.4, w: 140, wd: 0.025, fade: [[-70, 0], [150, 0.6], [420, 1]], col: "#fff1cf" }, { c: [700, 480], a: 58, w: 96, wd: 0, s: [-150, 190], fade: [[-150, 1], [0, 1], [190, 1]], col: "#fff1cf" }];   // third piece fills the V where the two shafts meet under the hat (Sol closes it)
  const R = ([x, y]) => { const c = Math.cos(rot), s_ = Math.sin(rot), dx = x - PV[0], dy = y - PV[1]; return [PV[0] + dx * c - dy * s_, PV[1] + dx * s_ + dy * c]; };
  let union = "", mask = ""; const id = uid("hb");
  BM.forEach((b, i) => { const a = b.a * D2R, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, s0 = b.s ? b.s[0] : -900, s1 = b.s ? b.s[1] : 1100, Q = (k) => { const w = (s) => (b.w + b.wd * (s - 0)) * k / 2; return [[s0, 1], [s1, 1], [s1, -1], [s0, -1]].map(([s, sd]) => [b.c[0] + dx * s + nx * w(s) * sd, b.c[1] + dy * s + ny * w(s) * sd]); };
    const q = Q(1); union += pth(q) + "Z"; polys.push({ poly: q.map(R), col: b.col });
    mask += `<linearGradient id="${id}m${i}" gradientUnits="userSpaceOnUse" x1="${n(b.c[0] + dx * b.fade[0][0])}" y1="${n(b.c[1] + dy * b.fade[0][0])}" x2="${n(b.c[0] + dx * b.fade[2][0])}" y2="${n(b.c[1] + dy * b.fade[2][0])}">` + b.fade.map(([s, v]) => `<stop offset="${n((s - b.fade[0][0]) / (b.fade[2][0] - b.fade[0][0]))}" stop-color="#fff" stop-opacity="${v}"/>`).join("") + `</linearGradient>`; });
  const mk = BM.map((b, i) => { const a = b.a * D2R, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, w = (s) => (b.w + b.wd * s) / 2; const q = [[b.s ? b.s[0] : -900, 1], [b.s ? b.s[1] : 1100, 1], [b.s ? b.s[1] : 1100, -1], [b.s ? b.s[0] : -900, -1]].map(([s, sd]) => [b.c[0] + dx * s + nx * w(s) * sd, b.c[1] + dy * s + ny * w(s) * sd]); return `<path d="${pth(q)}Z" fill="url(#${id}m${i})"/>`; }).join("");
  const svg = `<defs>${mask}<filter id="${id}f" filterUnits="userSpaceOnUse" x="-900" y="-900" width="3200" height="3600"><feGaussianBlur stdDeviation="7"/></filter><mask id="${id}k" maskUnits="userSpaceOnUse" x="-900" y="-900" width="3200" height="3600"><g filter="url(#${id}f)">${mk}</g></mask></defs>`
    + `<g transform="rotate(${n(rot / D2R)} ${PV[0]} ${PV[1]})" opacity="${n(0.45 * m)}"><g mask="url(#${id}k)"><path d="${union}" fill="#ffc67c" fill-rule="nonzero"/></g></g>`;
  return { svg, polys };
}
export const hatPath = (f) => { const [x, y] = keyed([[0, [420, 645]], [10, [516, 473]], [21, [590, 440]], [34, [681, 510]], [54, [790, 790]]], f); return { x, y, roll: keyed([[0, -30], [11, 50], [21, 147], [34, 252], [54, 339]], f), squash: keyed([[0, 0.8], [11, 0.34], [21, 1], [34, 0.3], [54, 0.76]], f) }; };
// the airborne / lying hat is a FEDORA now (r2): heart-shaped pinched crown (two lobes + front dent), wide band that follows the brim curve,
// curled brim seen from slightly below (dark underside, warm lit rim). Local px, (0,0) = brim centre, brim 205 wide, ry 27.5 at squash 1 (the Sol 4 key pose).
export function bowlerFlat(c = {}) {
  const sq = c.squash ?? 1, UND = "#33201a", RIM = "#efc07a";
  if (c.lying) {   // resting on its brim in the snow (park hero): flat brim, pinched crown, band, snow fleck on the brim
    return shape(ell(0, -12, 108, 28, 16), mix(PM.hat, PM.hatS, 0.4), { seed: 3700, w: 5 }) + shape(pp(-62, -18, -66, -52, -50, -84, -30, -104, -12, -102, 2, -86, 14, -98, 38, -102, 54, -84, 64, -56, 62, -18), PM.hat, { seed: 3701, w: 5 })
      + shape(pp(-62, -18, -64, -38, 0, -34, 64, -38, 62, -18, 0, -6), PM.band, { seed: 3702, w: 3 }) + shadowPoly(pp(14, -98, 38, -102, 54, -84, 64, -56, 62, -18, 10, -12), PM.hatS) + shape(pp(-96, -26, -60, -42, -20, -34, -50, -16, -90, -14), PM.snowL, { seed: 3703, w: 3, jit: 1 }) + shape(pp(40, -30, 90, -22, 100, -14, 60, -10), PM.snowL, { seed: 3704, w: 3, jit: 1 });
  }
  const ry = Math.max(7, 27.5 * sq), ryc = ry * 0.647, arc = (x) => ryc * Math.sqrt(Math.max(0, 1 - (x / 66) ** 2)), xs = Array.from({ length: 11 }, (_, i) => -55 + i * 11);
  const brim = Array.from({ length: 18 }, (_, i) => { const a = i / 18 * Math.PI * 2, cx = Math.cos(a); return [102 * cx, ry * Math.sin(a) - 8 * Math.abs(cx) ** 3]; });
  const crown = [[-66, 0], [-70, -40], [-60, -82], [-40, -108], [-20, -112], [-6, -98], [4, -88], [18, -100], [38, -108], [56, -92], [66, -70], [69, -36], [66, 0]].concat(xs.slice().reverse().map((x) => [x, arc(x)]));
  const bandF = [[-66, -30], ...xs.map((x) => [x, arc(x) - 30]), [66, -30], [66, 0], ...xs.slice().reverse().map((x) => [x, arc(x)]), [-66, 0]];
  const front = Array.from({ length: 11 }, (_, i) => { const a = i / 10 * Math.PI, cx = Math.cos(a); return [97 * cx, ry * 0.9 * Math.sin(a) - 8 * Math.abs(cx) ** 3]; });
  return shape(brim, UND, { seed: 3710, w: 6 })
    + shape(crown, PM.hat, { seed: 3711, w: 6 })
    + shadowPoly(pp(6, -90, 18, -100, 38, -108, 56, -92, 66, -70, 69, -36, 66, 0, 20, ryc * 0.7, 10, -30), "#b98f7c")
    + shape(pp(-6, -98, 4, -88, 12, -60, 8, -34, -2, -44, -4, -70), PM.hatS, { seed: 3714, line: false })
    + shape(bandF, PM.band, { seed: 3712, w: 3 })
    + ink(front, { w: 4.5, seed: 3715, col: RIM, taper: 0.12, op: 0.95 })
    + ink([[-62, -34], [-66, -66], [-58, -88], [-42, -106], [-22, -110]], { w: 4, seed: 3716, col: PM.hatG, taper: 0.2, op: 0.9 })
    + ink([[-68, -8], [-98, -2], [-108, -12]], { w: 4, seed: 3717, col: RIM, taper: 0.2, op: 0.8 })
    + glint(-52, -80, 10, PM.hatG);
}
export function drawHat(f, o = {}) { const h = hatPath(f), tilt = -20 + 45 * Math.sin((h.roll - 147) * D2R); return INK(PM.inkS, () => `<g transform="translate(${n(h.x)} ${n(h.y)}) rotate(${n(tilt)})">${(o.drawBowler || bowlerFlat)({ roll: h.roll, squash: h.squash, k: 1 })}</g>`); }
// travel streaks + flare flecks near the escaping tail (S44)
export function travelStreaks(f) { return [[820, 1120, 36], [880, 1190, 28], [770, 1250, 22]].map(([x, y, L], i) => ink([[x, y], [x + L, y + 2]], { w: 5, seed: 3800 + i, col: "#dfe8f6", op: 0.8 * clamp(1 - f / 40) })).join(""); }

// ================================================================ SOL HERO STILLS (4 Dec fix r1): S34 park + S44 street as FLAT screen-space layers at Sol's pixel coordinates
// (director route change: no 3D camera fit for these two frames; every number below is a Sol design px, 1080 x 1920).
//   parkSol(t, o)    o.push 0..0.03 (uniform scale about the focus (330,1300)) o.glow 1 o.mike = svg string (1080 x 1920 design px, drawn as is) | function(ctx)->svg, ctx = {head:[245,1090], boots:[840,1760], hat:[160,1745], t}; default flat placeholder. o.drawMikeAt = same function hook (older name)
//                    o.bucket {tip 0..1 (default 1 = tipped), ice 0..1}.  PARKLIPS = the lips (352,1108) for breath().
//   streetSol(f, o)  o.dx px shift of the cab tail (S44, default 0 = Sol pose), o.push 0..0.03 (scale about the hat apex (590,440)). Beams, hat, flakes and streaks stay separate movers.
//   Shared: solTree(spec, band) draws a bare tree (thick trunk, tapering forking limbs, one continuous snow ridge riding each limb with a hard #8EA4C8 underside).
export const PARKLIPS = [352, 1108];
const rr = (seed) => rng(seed * 17 + 3);
const pushG = (s, k, fx, fy) => (k ? `<g transform="translate(${n(fx)} ${n(fy)}) scale(${(1 + k).toFixed(4)}) translate(${n(-fx)} ${n(-fy)})">${s}</g>` : s);
function limbS(pts, w0, w1, step = 8) {
  const d = smooth(pts, false, step), N = d.length, L = [0], out = []; for (let i = 1; i < N; i++) L[i] = L[i - 1] + Math.hypot(d[i][0] - d[i - 1][0], d[i][1] - d[i - 1][1]);
  for (let i = 0; i < N; i++) { const a = d[Math.max(0, i - 1)], b = d[Math.min(N - 1, i + 1)]; let tx = b[0] - a[0], ty = b[1] - a[1]; const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m; const u = L[i] / (L[N - 1] || 1); out.push({ x: d[i][0], y: d[i][1], u, nx: -ty, ny: tx, w: lerp(w0, w1, Math.pow(u, w0 > 14 ? 1.25 : 0.85)) }); }
  return out;
}
const bandP = (S, a, b, pad = 0) => S.map((p) => [p.x + p.nx * (p.w * a - pad), p.y + p.ny * (p.w * a - pad)]).concat(S.slice().reverse().map((p) => [p.x + p.nx * (p.w * b + pad), p.y + p.ny * (p.w * b + pad)]));
const fillP2 = (pts, fill, extra = "") => `<path d="${pth(pts)}Z" fill="${fill}" ${extra}/>`;
// snow ridge riding on top of a limb: continuous cap along the branch, hard #8EA4C8 underside band, inked
function capRidge(S, h, u0, u1, seed, w = 3) {
  const r = rr(seed), P = S.filter((p) => p.u >= u0 && p.u <= u1); if (P.length < 3 || h < 2) return "";
  const top = [], bot = [], sh = [];
  P.forEach((p) => { const v = (p.u - u0) / (u1 - u0), env = Math.pow(Math.sin(Math.PI * clamp(v)), 0.55), lump = 0.82 + 0.22 * Math.sin(v * 15 + seed) + 0.1 * (r() - 0.5), c = Math.max(1.6, h * env * lump), vt = p.w * 0.5 / Math.max(0.4, Math.abs(p.ny));
    top.push([p.x, p.y - vt - c]); bot.push([p.x, p.y - vt * 0.55]); sh.push([p.x, p.y - vt * 0.55 - (0.3 * c + 0.3 * vt + 1.5)]); });
  const full = top.concat(bot.slice().reverse()), under = sh.concat(bot.slice().reverse());
  return fillP2(full, PM.snowL) + fillP2(under, PM.snowS) + lowInk(full, { raw: true, w, seed: seed + 1 });
}
function addTwigs(out, x, y, ang, len, w, depth, seed, cap) {
  const r = rr(seed), ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
  out.push({ p: [[x, y], [(x + ex) / 2 + (r() - 0.5) * len * 0.2, (y + ey) / 2 + (r() - 0.5) * len * 0.2], [ex, ey]], w: [w, Math.max(3, w * 0.6)], cap: cap && len > 16 ? Math.max(4, len * 0.2) : 0, tw: 1 });
  if (depth > 0) for (const sd of [-1, 1]) addTwigs(out, ex, ey, ang + sd * (0.38 + 0.3 * r()), len * (0.68 + 0.12 * r()), w * 0.66, depth - 1, seed * 3 + sd + depth, cap);
}
// spec: { trunk:[pts], w:[w0,w1], limbs:[{p,w:[a,b],cap,u0,u1,tw}], depth, tlen, seed, ink }  band 0 near / 1 mid / 2 far
function solTree(T, band) {
  const col = mix(PM.branch, PM.sky, [0, 0.1, 0.3][band]), colS = mix(PM.branchS, PM.sky, [0, 0.1, 0.25][band]), lw = [4, 3, 2][band], all = [{ p: T.trunk, w: T.w, cap: 0 }, ...T.limbs], tw = [];
  T.limbs.forEach((l, i) => { if (l.tw === false) return; const e = l.p[l.p.length - 1], q = l.p[l.p.length - 2], a = Math.atan2(e[1] - q[1], e[0] - q[0]), r = rr(T.seed + i * 5);
    for (const sd of [-1, 1]) addTwigs(tw, e[0], e[1], a + sd * (0.45 + 0.3 * r()), (T.tlen ?? 34) * (0.9 + 0.5 * r()), Math.max(4, l.w[1] * 1.15), T.depth ?? 1, T.seed * 7 + i * 3 + sd, true); });
  const items = all.concat(tw).map((l, i) => ({ ...l, S: limbS(l.p, l.w[0], l.w[1], 8), i })), pad = lw * 0.6; let s = "";
  for (const l of items) s += fillP2(bandP(l.S, -0.5, 0.5, pad), PM.inkP);
  for (const l of items) { s += fillP2(bandP(l.S, -0.5, 0.5), col); if (l.w[0] > 14) s += fillP2(bandP(l.S, 0.1, 0.5), colS); }
  const tr = items[0]; if (T.w[0] > 30) { const r = rr(T.seed + 99); for (let k = 0; k < Math.round(T.w[0] / 14); k++) { const p = tr.S[Math.floor((0.08 + 0.8 * r()) * (tr.S.length - 1))], o = (r() - 0.45) * p.w * 0.8, len = 24 + r() * 40; s += ink([[p.x + p.nx * o, p.y + p.ny * o], [p.x + p.nx * o + (r() - 0.5) * 6, p.y + p.ny * o - len]], { w: 3 + r() * 2, seed: T.seed * 50 + k, col: colS, taper: 0.4 }); } }
  for (const l of items) if (l.cap) s += capRidge(l.S, l.cap * [1, 1.5, 1.3][band], l.u0 ?? 0.05, l.u1 ?? 0.97, T.seed * 11 + l.i, lw);
  return s;
}
const PTREES = {
  big: { seed: 21, trunk: [[85, 890], [80, 700], [75, 540], [80, 400], [112, 300]], w: [200, 125], depth: 3, tlen: 46,
    limbs: [{ p: [[120, 305], [190, 245], [290, 200], [410, 158], [540, 137], [640, 152], [700, 187]], w: [112, 20], cap: 40, u0: 0.12, u1: 0.98 }, { p: [[640, 152], [700, 122], [750, 108], [800, 100]], w: [20, 7], cap: 16 }, { p: [[700, 187], [770, 192], [832, 172]], w: [17, 6], cap: 15 },
      { p: [[540, 137], [562, 80], [590, 28], [602, 0]], w: [30, 9], cap: 16, u0: 0.4 }, { p: [[190, 250], [250, 190], [310, 112], [350, 42], [382, 0]], w: [64, 22], cap: 18, u0: 0.5 }, { p: [[330, 250], [370, 220], [410, 190]], w: [20, 6], cap: 10 }, { p: [[100, 340], [66, 262], [34, 190], [0, 150]], w: [42, 12], cap: 12, u0: 0.35 }, { p: [[70, 200], [40, 128], [14, 84]], w: [20, 7], cap: 10 }] },
  A: { seed: 41, trunk: [[432, 650], [430, 560], [428, 470], [432, 425]], w: [72, 44], depth: 3, tlen: 44,
    limbs: [{ p: [[432, 440], [380, 385], [330, 350], [285, 330], [245, 315]], w: [32, 7], cap: 14 }, { p: [[436, 435], [480, 390], [530, 350], [565, 325], [600, 308]], w: [30, 7], cap: 14 }, { p: [[434, 430], [450, 360], [470, 300], [485, 245]], w: [26, 6], cap: 7, u0: 0.4 }, { p: [[500, 372], [514, 332], [506, 300]], w: [9, 4], cap: 0 }] },
  B: { seed: 51, trunk: [[580, 650], [582, 560], [584, 490], [585, 466]], w: [42, 26], depth: 3, tlen: 40,
    limbs: [{ p: [[585, 476], [545, 450], [510, 432], [490, 425]], w: [20, 5], cap: 9 }, { p: [[588, 472], [625, 446], [655, 432], [670, 430]], w: [18, 5], cap: 9 }, { p: [[586, 470], [580, 420], [578, 386], [582, 368]], w: [15, 5], cap: 5, u0: 0.4 }] },
  C: { seed: 61, trunk: [[985, 652], [985, 560], [988, 470], [990, 400], [985, 332]], w: [58, 28], depth: 3, tlen: 44,
    limbs: [{ p: [[988, 412], [950, 386], [915, 370], [880, 360]], w: [24, 6], cap: 13 }, { p: [[990, 372], [1030, 352], [1070, 332], [1090, 320]], w: [22, 6], cap: 13 }, { p: [[985, 338], [955, 302], [935, 272], [925, 264]], w: [17, 5], cap: 7 }, { p: [[987, 322], [995, 272], [1002, 240]], w: [17, 5], cap: 6, u0: 0.3 }, { p: [[990, 304], [1040, 286], [1076, 266]], w: [13, 5], cap: 8 }] },
  D: { seed: 71, trunk: [[245, 566], [245, 500], [246, 452]], w: [20, 10], depth: 4, tlen: 26, limbs: [{ p: [[246, 458], [216, 432], [186, 428]], w: [10, 3], cap: 6 }, { p: [[246, 458], [280, 436], [334, 438]], w: [10, 3], cap: 7 }, { p: [[246, 452], [241, 412], [236, 380]], w: [9, 3], cap: 4 }, { p: [[246, 470], [214, 462], [160, 470]], w: [7, 3], cap: 4 }] },
  E: { seed: 81, trunk: [[520, 596], [520, 540], [522, 504]], w: [16, 8], depth: 4, tlen: 24, limbs: [{ p: [[522, 508], [492, 490], [470, 490]], w: [9, 3], cap: 5 }, { p: [[522, 508], [552, 494], [574, 504]], w: [9, 3], cap: 5 }, { p: [[522, 504], [520, 470], [524, 446]], w: [8, 3], cap: 4 }] },
  F: { seed: 101, trunk: [[24, 596], [22, 530], [26, 470]], w: [18, 9], depth: 4, tlen: 26, limbs: [{ p: [[26, 478], [4, 446], [-18, 440]], w: [9, 3], cap: 5 }, { p: [[26, 472], [62, 442], [96, 444]], w: [9, 3], cap: 6 }, { p: [[26, 470], [30, 420], [24, 380]], w: [8, 3], cap: 4 }] },
  G: { seed: 111, trunk: [[1052, 604], [1050, 540], [1048, 488]], w: [18, 9], depth: 4, tlen: 26, limbs: [{ p: [[1048, 496], [1020, 464], [996, 462]], w: [9, 3], cap: 6 }, { p: [[1048, 496], [1080, 470], [1108, 468]], w: [9, 3], cap: 6 }, { p: [[1048, 490], [1052, 440], [1046, 400]], w: [8, 3], cap: 4 }] },
  H: { seed: 121, trunk: [[172, 592], [172, 540], [174, 500]], w: [11, 6], depth: 4, tlen: 22, limbs: [{ p: [[174, 506], [150, 482], [128, 484]], w: [7, 3], cap: 4 }, { p: [[174, 506], [202, 484], [224, 490]], w: [7, 3], cap: 4 }, { p: [[174, 500], [172, 466], [168, 440]], w: [6, 2.5], cap: 3 }] },
};
// a snow bank as ONE flat shape: lit snow + one clean #8EA4C8 crescent on the lower-right, inked
function bankSol(cx, cy, rx, ry, seed, o = {}) {
  const r = rr(seed), N = 14, pt = (k, dx = 0, dy = 0) => Array.from({ length: N }, (_, i) => { const a = i / N * 6.2832, j = 1 + (r() - 0.5) * 0.16; return [cx + dx + Math.cos(a) * rx * k * j, cy + dy + Math.sin(a) * ry * k * (0.5 + 0.5 * (Math.sin(a) < 0 ? 1 : 1.0)) * j]; }), outer = pt(1), id = uid("bk");
  const inner = outer.map(([x, y]) => [x - rx * 0.16 * (o.sh ?? 1) - 0, y - ry * 0.34]); const d = smooth(outer, true, 12);
  return `<clipPath id="${id}"><path d="${pth(d)}Z"/></clipPath><path d="${pth(d)}Z" fill="${o.lit || PM.snowL}"/><path d="${pth(d)}Z${pth(smooth(inner, true, 12))}Z" fill="${PM.snowS}" fill-rule="evenodd" clip-path="url(#${id})"/>` + lowInk(d, { raw: true, w: o.w ?? 3, seed, col: o.col });
}
function skylineSol() {   // r5 (Fable O4): square houses, flat roofs, a flat snow cap line, 1-2 chimneys, lit windows
  let s = ""; const B = [[290, 522, 118, 86, 0], [372, 508, 128, 100, 1], [590, 520, 120, 92, 2], [650, 514, 118, 98, 3], [878, 498, 112, 118, 4], [1000, 478, 100, 140, 5], [150, 548, 70, 62, 6]];
  B.forEach(([x, y, w, h, i]) => { const col = mix(i % 2 ? PM.brickS : "#4c3a4a", PM.sky, 0.4), nc = i % 3 === 1 ? 1 : 2;
    for (let k = 0; k < nc; k++) { const cx = x + w * (nc === 2 ? (k ? 0.74 : 0.16) : 0.58), ch = 18 + ((i + k) % 2) * 6; s += poly(pp(cx, y + 2, cx, y - ch, cx + 16, y - ch, cx + 16, y + 2), col, { seed: 4010 + i * 3 + k, w: 2 }) + `<path d="M${cx - 2},${y - ch}H${cx + 18}V${y - ch - 5}H${cx - 2}Z" fill="${PM.snowL}"/>`; }
    s += poly(pp(x, y + h, x, y, x + w, y, x + w, y + h), col, { seed: 4000 + i, w: 2 }) + `<path d="M${x - 2},${y}H${x + w + 2}V${y - 7}H${x - 2}Z" fill="${PM.snowL}"/>` + ink([[x - 2, y], [x + w + 2, y]], { w: 2, seed: 4020 + i, col: PM.inkS, taper: 0.05 });
    for (let k = 0; k < 4; k++) { const wx = x + 12 + (k % 2) * (w * 0.42) + h2(i, k) * 6, wy = y + 18 + Math.floor(k / 2) * 30 + h2(i, k, 4) * 6; if (wy > y + h - 20) continue; s += poly(pp(wx, wy, wx + 14, wy, wx + 14, wy + 20, wx, wy + 20), h2(i, k, 9) < 0.78 ? "#f2c45a" : PM.blueWin, { seed: 4030 + i * 5 + k, w: 1.6, over: 0 }); } });
  return s;
}
function benchSol() {   // r2: drawn from the Sol 3 bench (3/4 view): slatted back with snow cap, cast-iron scroll arms, snowy seat on a plank, four curved legs, blue cast shadow
  const T = (cx, cy) => [(100 + cx / 3) * 1.1477, (480 + cy / 3) * 1.1477], P = (...a) => { const o = []; for (let i = 0; i < a.length; i += 2) o.push(T(a[i], a[i + 1])); return o; }, IR = "#4a3030", IRs = "#35242a", WD = "#8b5e3c", WDs = "#6a452f";
  let s = shape(P(200, 610, 480, 545, 700, 540, 1020, 556, 900, 572, 500, 632, 380, 628), PM.snowS, { seed: 4100, line: false, jit: 0.6 });
  const leg = (pts, w, sd) => ink(pts.map((q) => T(...q)), { w, seed: sd, col: PM.inkP, taper: 0.05 }) + ink(pts.map((q) => T(...q)), { w: w - 5, seed: sd + 1, col: IR, taper: 0.05 });
  s += leg([[690, 480], [660, 525], [640, 545]], 17, 4101) + leg([[830, 468], [850, 520], [905, 565]], 17, 4103) + leg([[425, 495], [440, 575], [500, 630]], 22, 4105) + leg([[270, 500], [225, 530], [190, 600], [150, 618]], 22, 4107);
  s += poly(P(215, 192, 705, 198, 712, 268, 212, 278), WD, { seed: 4109, w: 3.5 }) + poly(P(215, 282, 712, 272, 716, 342, 415, 356, 215, 345), WD, { seed: 4110, w: 3.5 }) + shadowPoly(P(215, 192, 705, 198, 712, 268, 212, 278), "#b49a8c") + ink([[T(215, 276)[0], T(215, 276)[1]], T(710, 270)], { w: 3, seed: 4111, col: IRs, taper: 0.02 });
  s += ink([T(150, 175), T(180, 250), T(200, 330), T(230, 430)], { w: 22, seed: 4112, col: PM.inkP, taper: 0.04 }) + ink([T(150, 175), T(180, 250), T(200, 330), T(230, 430)], { w: 14, seed: 4113, col: IR, taper: 0.04 }) + ink([T(140, 150), T(110, 165), T(110, 200), T(140, 215), T(160, 195)], { w: 15, seed: 4114, col: PM.inkP, taper: 0.03 }) + ink([T(140, 150), T(110, 165), T(110, 200), T(140, 215), T(160, 195)], { w: 8, seed: 4115, col: IR, taper: 0.03 });
  s += ink([T(215, 380), T(300, 395), T(375, 405), T(380, 440), T(345, 450), T(325, 432), T(342, 415)], { w: 15, seed: 4116, col: PM.inkP, taper: 0.03 }) + ink([T(215, 380), T(300, 395), T(375, 405), T(380, 440), T(345, 450), T(325, 432), T(342, 415)], { w: 8, seed: 4117, col: IR, taper: 0.03 });
  s += poly(P(205, 450, 905, 428, 905, 470, 470, 492, 205, 492), "#6b4a3a", { seed: 4118, w: 4 }) + shadowPoly(P(470, 460, 905, 440, 905, 470, 470, 492), IRs);
  s += ink([T(720, 335), T(800, 345), T(860, 350), T(885, 378)], { w: 14, seed: 4119, col: PM.inkP, taper: 0.04 }) + ink([T(720, 335), T(800, 345), T(860, 350), T(885, 378)], { w: 7, seed: 4120, col: IR, taper: 0.04 });
  s += shape(P(215, 292, 250, 285, 340, 292, 400, 320, 415, 355, 405, 385, 330, 352, 235, 362, 210, 340), PM.snowL, { seed: 4121, w: 4, jit: 1 }) + shape(P(212, 340, 235, 362, 330, 352, 405, 385, 412, 360, 330, 335, 250, 350), PM.snowS, { seed: 4122, line: false });
  s += shape(P(385, 425, 440, 375, 560, 352, 700, 348, 830, 358, 898, 395, 900, 428, 800, 440, 650, 436, 520, 452, 440, 460), PM.snowL, { seed: 4123, w: 4, jit: 1 }) + shape(P(392, 432, 440, 462, 520, 454, 650, 438, 800, 442, 900, 430, 880, 418, 650, 420, 520, 430), PM.snowS, { seed: 4124, line: false });
  s += shape(P(715, 268, 760, 226, 840, 232, 870, 262, 900, 300, 892, 338, 850, 346, 760, 322, 712, 306), PM.snowL, { seed: 4125, w: 4, jit: 1 }) + shape(P(720, 304, 760, 322, 850, 346, 892, 338, 898, 312, 850, 322, 770, 296), PM.snowS, { seed: 4126, line: false });
  s += shape(P(92, 130, 110, 80, 200, 52, 300, 60, 420, 80, 540, 72, 640, 96, 684, 150, 690, 205, 668, 192, 650, 168, 600, 165, 500, 168, 420, 158, 330, 172, 260, 186, 238, 216, 220, 170, 160, 160, 100, 152), PM.snowL, { seed: 4127, w: 4.5, jit: 1 }) + shape(P(100, 150, 160, 162, 218, 172, 238, 218, 262, 186, 330, 172, 420, 160, 500, 170, 600, 166, 650, 170, 672, 196, 668, 178, 600, 150, 500, 150, 400, 140, 300, 150, 200, 150), PM.snowS, { seed: 4128, line: false });
  return s;
}
function lampSol(glow) {
  const x = 825; let s = halo(x, 424, 160 * glow, PM.lamp, 0.8 * glow) + halo(x, 424, 80, "#fff3c4", 0.5 * glow);
  s += `<path d="${pth(pp(x - 30, 644, x + 80, 636, x + 190, 646, x + 60, 668))}Z" fill="${PM.lamp}" opacity="${n(0.42 * glow)}" style="mix-blend-mode:screen"/>` + `<defs><radialGradient id="lpool"><stop offset="0" stop-color="#f8e4a8" stop-opacity="${n(0.85 * glow)}"/><stop offset="0.55" stop-color="#f3dc9c" stop-opacity="${n(0.5 * glow)}"/><stop offset="1" stop-color="#f3dc9c" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x}" cy="648" rx="190" ry="34" fill="url(#lpool)"/>`;
  s += shape(pp(808, 643, 814, 634, 817, 622, 819, 606, 831, 606, 833, 622, 836, 634, 842, 643), "#4a3830", { seed: 4200, w: 4 }) + ink([[825, 590], [825, 452]], { w: 9, seed: 4201, col: PM.inkP, taper: 0.02 }) + ink([[825, 590], [825, 452]], { w: 5, seed: 4202, col: "#3a3342", taper: 0.02 });
  s += shape(ell(825, 606, 10, 4, 8), "#4a3830", { seed: 4203, w: 3 }) + shape(ell(825, 602, 8, 3.5, 7), PM.snowL, { seed: 4204, w: 2 });
  s += shape(pp(806, 414, 814, 400, 825, 394, 836, 400, 844, 414), "#3d3646", { seed: 4205, w: 4 }) + shape(pp(809, 414, 842, 414, 838, 446, 812, 446), PM.lamp, { seed: 4206, w: 4 }) + shape(ell(825, 430, 8, 11, 8), "#fff3c4", { seed: 4207, line: false }) + shape(pp(816, 448, 834, 448, 825, 458), "#3d3646", { seed: 4208, w: 3 })
    + shape(pp(812, 400, 818, 392, 832, 392, 838, 400, 825, 396), PM.snowL, { seed: 4209, w: 2 });
  return s;
}
// r5 (Fable O1): one boot print, flat #8E9CC0 sole + heel gap, ink on the lower edge only, no rim
function printSol(cx, cy, aDeg, len, wid, seed) {
  const ca = Math.cos(aDeg * D2R), sa = Math.sin(aDeg * D2R), T = (pts) => pts.map(([x, y]) => [cx + x * ca - y * sa, cy + x * sa + y * ca]);
  const sole = T(ell(0, 0, len * 0.5, wid * 0.5, 14)), w = len > 60 ? 4 : len > 28 ? 2.8 : 1.8;
  return shapeBase(sole, "#8E9CC0", { line: false, seed }) + lowInk(sole, { w, seed: seed + 2, col: PM.snowR, cut: 0.5 });
}
function trailsSol() {   // r2: three walking lines toward the lamp, each stepped by stride (print length x 1.2) from the near end, alternate feet either side of the line, no bunching
  const TR = [[[440, 1035], [470, 950], [545, 845], [580, 785], [598, 738], [605, 698], [604, 668]], [[782, 1015], [770, 925], [752, 832], [728, 792], [705, 752], [690, 716], [688, 684]], [[1130, 965], [1060, 890], [975, 828], [935, 792], [905, 768], [870, 752], [834, 736], [808, 712], [792, 690], [778, 668]]];
  let s = "";
  TR.forEach((tr, ti) => { const S = limbS(tr, 1, 1, 5), C = [0]; for (let i = 1; i < S.length; i++) C[i] = C[i - 1] + Math.hypot(S[i].x - S[i - 1].x, S[i].y - S[i - 1].y); const tot = C[C.length - 1], at = (d) => { let i = 1; while (i < S.length - 1 && C[i] < d) i++; const u = clamp((d - C[i - 1]) / ((C[i] - C[i - 1]) || 1)); return { x: lerp(S[i - 1].x, S[i].x, u), y: lerp(S[i - 1].y, S[i].y, u), dx: S[i].x - S[i - 1].x, dy: S[i].y - S[i - 1].y }; };
    const lenAt = (y) => lerp(14, 95, Math.pow(clamp((y - 650) / 380), 1.1)); let d = lenAt(tr[0][1]) * 0.5, idx = 0;
    while (d < tot - 4 && idx < 14) { const p = at(d), len = lenAt(p.y), wid = len * 0.44, m = Math.hypot(p.dx, p.dy) || 1, tx = p.dx / m, ty = p.dy / m, side = idx % 2 ? 1 : -1, off = side * len * 0.3, cx = p.x - ty * off, cy = p.y + tx * off, a = Math.atan2(ty, tx) * 57.3;
      s += printSol(cx, cy, a, len, wid, 4300 + ti * 20 + idx); d += len * 0.58 + 2; idx++; } });
  return s;
}
function mikeSol(c) {
  let s = ""; const C = PM.mike, Cs = PM.mikeS, Hh = c.head;
  s += `<path d="${pth(pp(10, 1700, 330, 1790, 420, 1840, 380, 1890, 40, 1880))}Z" fill="${PM.snowS}" opacity="0.8"/><path d="${pth(pp(520, 1900, 760, 1860, 1000, 1850, 1000, 1912, 560, 1912))}Z" fill="${PM.snowS}" opacity="0.8"/>`;
  s += shape(pp(60, 1300, 110, 1236, 220, 1214, 330, 1214, 405, 1186, 500, 1214, 566, 1262, 700, 1372, 770, 1470, 790, 1560, 862, 1634, 902, 1704, 960, 1764, 940, 1832, 880, 1842, 790, 1812, 740, 1836, 650, 1882, 560, 1872, 500, 1812, 400, 1742, 300, 1692, 200, 1602, 120, 1522, 56, 1424), C, { seed: 4500, w: 6, jit: 1.5 })
    + shape(pp(580, 1430, 680, 1410, 750, 1480, 772, 1556, 842, 1626, 872, 1690, 800, 1690, 700, 1610, 630, 1520), Cs, { seed: 4513, line: false })
    + shape(pp(300, 1215, 400, 1190, 420, 1280, 360, 1340, 300, 1290), "#d9c2a0", { seed: 4501, w: 4 });
  s += shape(ell(650, 1800, 82, 70, 10), PM.boot, { seed: 4502, w: 6 }) + shape(ell(892, 1752, 70, 92, 10), PM.boot, { seed: 4503, w: 6 }) + shape(pp(572, 1770, 600, 1744, 700, 1742, 722, 1770, 640, 1778), PM.snowL, { seed: 4504, w: 3 }) + shape(pp(830, 1700, 860, 1678, 940, 1690, 960, 1720, 890, 1724), PM.snowL, { seed: 4505, w: 3 });
  s += shape(ell(292, 1560, 56, 48, 9), PM.pink, { seed: 4506, w: 6 }) + shape(ell(716, 1452, 52, 46, 9), PM.pink, { seed: 4507, w: 6 });
  s += shape(pp(60, 1010, 120, 970, 200, 960, 270, 975, 350, 1010, 392, 1090, 388, 1170, 340, 1236, 250, 1244, 160, 1230, 100, 1180, 86, 1100), PM.pink, { seed: 4508, w: 6 }) + shape(ell(292, 1075, 46, 42, 9), "#c46155", { seed: 4509, w: 5 }) + shape(pp(60, 1030, 100, 985, 160, 975, 120, 1060, 90, 1150, 60, 1130), "#6a4a38", { seed: 4510, w: 5 });
  s += ink([[160, 1100], [200, 1112], [240, 1104]], { w: 5, seed: 4511 }) + ink([[250, 1180], [276, 1200], [310, 1190]], { w: 5, seed: 4512 });
  return s;
}
function bucketSol(tip) {   // r5 (Fable O2): tipped bucket, open mouth toward Mike (dark #3A3230), rim, 2 hoops, wire bail, snow cap on the upper side, 6 px ink, body #8E99A3
  const bail = [[-95, -86], [-100, -112], [-82, -140], [-40, -156], [10, -150], [60, -132], [95, -88]];
  const body = ink(bail, { w: 6, seed: 4606, col: PM.inkP, taper: 0.05 }) + ink(bail, { w: 2.4, seed: 4607, col: "#c3cad2", taper: 0.05, op: 0.8 })
    + shapeBase(pp(-95, -90, 95, -90, 78, 80, -78, 80), "#8E99A3", { seed: 4600, w: 6 }) + shadowPoly(pp(-95, -90, -40, -90, -30, 80, -78, 80), "#6a7480")
    + ink([[-88, -34], [88, -34]], { w: 6, seed: 4603, col: "#5d6670" }) + ink([[-82, 38], [82, 38]], { w: 6, seed: 4604, col: "#5d6670" }) + ink([[-90, -28], [90, -28]], { w: 2, seed: 4608, col: "#b7c0c8", op: 0.7 })
    + shapeBase(ell(0, -90, 95, 30, 14), "#a9b3bc", { seed: 4601, w: 6 }) + shapeBase(ell(0, -90, 82, 23, 14), "#3A3230", { seed: 4602, w: 4 }) + shapeBase(pp(-60, -96, 0, -104, 60, -96, 20, -84, -40, -84), "#26201f", { seed: 4609, line: false })
    + ink([[-78, -106], [0, -116], [78, -106]], { w: 3, seed: 4610, col: "#d5dce2", taper: 0.2, op: 0.8 })
    + shape(pp(84, -84, 112, -62, 118, -10, 108, 44, 96, 80, 78, 80, 84, 20, 90, -40), PM.snowL, { seed: 4605, w: 3, jit: 1 });
  return g(body, { x: 814, y: 1268, r: -74 + (1 - tip) * 74, px: 0, py: 0 });
}
function iceSol(spread) {
  let s = ""; const sp = clamp(spread, 0.05, 1); for (let i = 0; i < 7; i++) { const a = (-78 + i * 26) * D2R, L = (150 + 62 * ((i * 3) % 4) / 3) * sp, w = 22 * sp, bx = 930, by = 1470, tx = bx + Math.sin(a) * L, ty = by - Math.cos(a) * L * 0.7;
    s += poly(pp(bx - Math.cos(a) * w, by - Math.sin(a) * w * 0.4, tx, ty, bx + Math.cos(a) * w, by + Math.sin(a) * w * 0.4), i % 2 ? PM.ice : mix(PM.ice, "#ffffff", 0.3), { seed: 4700 + i, w: 3.5, over: 1 }) + shadowPoly(pp(bx, by, tx, ty, bx + Math.cos(a) * w, by + Math.sin(a) * w * 0.4), PM.iceS); }
  return s;
}
export function parkSol(t, o = {}) {
  UID = 0; return INK(PM.inkP, () => {
    const glow = o.glow ?? 1, bk = o.bucket || {}; let s = `<defs><linearGradient id="psky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="620"><stop offset="0" stop-color="#1f2a48"/><stop offset="1" stop-color="#34416a"/></linearGradient><linearGradient id="pgr" gradientUnits="userSpaceOnUse" x1="0" y1="612" x2="0" y2="1920"><stop offset="0" stop-color="#d3deef"/><stop offset="0.5" stop-color="#c4d1e6"/><stop offset="1" stop-color="#b3c3de"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#psky)"/>`;
    s += skylineSol();
    s += `<path d="${pth(pp(-20, 1920, -20, 614, 160, 606, 420, 612, 700, 604, 1000, 610, 1100, 606, 1100, 1920))}Z" fill="url(#pgr)"/>`;
    s += [[470, 600, 70, 16], [385, 606, 46, 12], [905, 606, 60, 14], [1045, 604, 60, 18], [150, 612, 50, 10], [700, 614, 120, 8]].map(([x, y, rx, ry], i) => bankSol(x, y, rx, ry, 4800 + i, { w: 2 })).join("");
    s += solTree(PTREES.F, 2) + solTree(PTREES.G, 2) + solTree(PTREES.H, 2) + solTree(PTREES.D, 2) + solTree(PTREES.E, 2);
    s += bankSol(245, 566, 30, 10, 4810, { w: 2 }) + bankSol(520, 596, 28, 9, 4811, { w: 2 }) + bankSol(24, 596, 26, 9, 4812, { w: 2 }) + bankSol(1052, 604, 28, 9, 4813, { w: 2 }) + bankSol(172, 592, 24, 8, 4814, { w: 2 });
    s += solTree(PTREES.A, 1) + solTree(PTREES.B, 1) + solTree(PTREES.C, 1);
    s += lampSol(glow);
    s += bankSol(825, 646, 38, 9, 4815, { w: 3 });   // r4: snow mound over the lamp foot
    s += [[432, 648, 56, 17], [582, 648, 44, 13], [986, 656, 74, 20]].map(([x, y, rx, ry], i) => bankSol(x, y, rx, ry, 4820 + i, { w: 3 })).join("");
    s += trailsSol();
    s += benchSol();
    s += solTree(PTREES.big, 0);
    s += bankSol(120, 880, 215, 62, 4830, { w: 4 }) + bankSol(150, 826, 120, 34, 4832, { w: 3 }) + bankSol(30, 1330, 62, 130, 4831, { w: 4 });
    { const mk = o.mike ?? o.drawMikeAt ?? mikeSol; s += typeof mk === "string" ? mk : mk({ head: [245, 1090], boots: [840, 1760], hat: [160, 1745], t }); }   // r2 hook: o.mike = svg string (design px, drawn as is) or function(ctx)
    s += bucketSol(bk.tip ?? 1) + iceSol(bk.ice ?? 1);
    s += g((o.drawBowlerGround || bowlerFlat)({ lying: 1 }), { x: 165, y: 1782, sx: 1.2 });
    s += bankSol(150, 1860, 330, 80, 4840, { w: 5 }) + bankSol(600, 1915, 300, 70, 4841, { w: 5 }) + bankSol(940, 1890, 260, 74, 4842, { w: 5 }) + bankSol(40, 1560, 100, 62, 4843, { w: 5 });
    return pushG(s, o.push || 0, 330, 1300);
  });
}
// ---------------------------------------------------------------- S44 street, flat Sol composition
const bricksP = (x0, y0, x1, y1, ch, cw, col, op = 0.5, sw = 1.6) => { let d = ""; for (let y = y0, r = 0; y < y1; y += ch, r++) { d += `M${n(x0)},${n(y)}L${n(x1)},${n(y)}`; for (let x = x0 + (r % 2) * cw / 2; x < x1; x += cw) d += `M${n(x)},${n(y)}L${n(x)},${n(Math.min(y1, y + ch))}`; } return `<path d="${d}" stroke="${col}" stroke-width="${sw}" fill="none" opacity="${op}"/>`; };
const snowBand = (pts, seed, w = 3) => shape(pts, PM.snowL, { seed, w, jit: 0.8 });
const litWin = (x0, y0, x1, y1, seed, mull = 1) => { let s = `<defs><linearGradient id="${"wg" + seed}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c36a"/><stop offset="1" stop-color="#c58d45"/></linearGradient></defs>` + poly(pp(x0, y0, x1, y0, x1, y1, x0, y1), `url(#wg${seed})`, { seed, w: 4 });
  if (mull) s += ink([[(x0 + x1) / 2, y0], [(x0 + x1) / 2, y1]], { w: 4, seed: seed + 1, col: "#3b2a28", taper: 0.02 }) + ink([[x0, (y0 + y1) / 2], [x1, (y0 + y1) / 2]], { w: 4, seed: seed + 2, col: "#3b2a28", taper: 0.02 }); return s; };
function crateSol(x0, y0, x1, y1, seed, snow = true) {
  let s = poly(pp(x0, y0, x1, y0, x1, y1, x0, y1), PM.crateL, { seed, w: 4 }) + `<path d="M${x0 + 6},${y0 + 6}H${x1 - 6}V${y1 - 6}H${x0 + 6}Z" fill="none" stroke="${PM.crateS}" stroke-width="3" opacity="0.8"/>`;
  for (let y = y0 + 16; y < y1 - 8; y += 16) s += `<path d="M${x0 + 6},${y}H${x1 - 6}" stroke="${PM.crateS}" stroke-width="2" opacity="0.7"/>`;
  s += ink([[x0 + 8, y1 - 8], [x1 - 8, y0 + 8]], { w: 6, seed: seed + 3, col: PM.crateS, taper: 0.05 }) + shadowPoly(pp(x1 - (x1 - x0) * 0.25, y0, x1, y0, x1, y1, x1 - (x1 - x0) * 0.25, y1), PM.crateS);
  if (snow) s += shape(pp(x0 - 4, y0 + 2, x0 + 4, y0 - 12, x0 + (x1 - x0) * 0.5, y0 - 16, x1 - 4, y0 - 12, x1 + 4, y0 + 2, x1 - 10, y0 + 6, x0 + 10, y0 + 6), PM.snowL, { seed: seed + 4, w: 3, jit: 1 }) + shape(pp(x0 + 8, y0 + 4, x1 - 10, y0 + 4, x1 + 3, y0 + 1, x1 - 10, y0 + 10, x0 + 10, y0 + 10), PM.snowS, { seed: seed + 5, line: false });
  return s;
}
function lampStreetSol() {
  let s = `<path d="${pth(pp(426, 724, 482, 724, 700, 1070, 330, 840))}Z" fill="${PM.lamp}" opacity="0.2" style="mix-blend-mode:screen"/>` + halo(455, 705, 130, PM.lamp, 0.5);
  s += shape(pp(348, 1392, 358, 1340, 398, 1340, 408, 1392), "#3a3342", { seed: 5000, w: 4 }) + ink([[385, 1385], [377, 1050], [373, 730]], { w: 28, seed: 5001, col: PM.inkP, taper: 0.02 }) + ink([[385, 1385], [377, 1050], [373, 730]], { w: 19, seed: 5002, col: "#4a3d44", taper: 0.02 });
  for (const y of [1180, 1218]) s += shape(pp(354, y, 362, y - 12, 396, y - 12, 404, y, 396, y + 10, 362, y + 10), "#3a3342", { seed: 5003 + y, w: 3 }) + shape(pp(358, y - 8, 366, y - 18, 392, y - 18, 400, y - 8, 380, y - 5), PM.snowL, { seed: 5010 + y, w: 2 });
  s += ink([[373, 730], [372, 640], [388, 592], [424, 574], [452, 592], [457, 640]], { w: 15, seed: 5004, col: PM.inkP, taper: 0.02 }) + ink([[373, 730], [372, 640], [388, 592], [424, 574], [452, 592], [457, 640]], { w: 8, seed: 5005, col: "#4a3d44", taper: 0.02 });
  s += shape(pp(404, 672, 436, 652, 470, 650, 512, 672, 508, 692, 404, 694), "#3d3646", { seed: 5006, w: 4 }) + shape(ell(456, 708, 34, 25, 10), PM.lamp, { seed: 5007, w: 4 }) + shape(ell(456, 712, 16, 12, 8), "#fff3c4", { seed: 5008, line: false });
  s += shape(pp(400, 674, 412, 650, 440, 636, 480, 640, 506, 662, 510, 680, 440, 668), PM.snowL, { seed: 5009, w: 3, jit: 1 }) + shape(pp(412, 674, 440, 664, 500, 680, 508, 684, 440, 670), PM.snowS, { seed: 5011, line: false }) + shape(ell(455, 632, 14, 10, 8), PM.snowL, { seed: 5012, w: 3 });
  return s;
}
function cobblesSol() {
  const vx = 940, yh = 1318, Y1 = 1925, W0 = 135, tones = ["#9593b8", "#8889ae", "#8f8fb3"], P = [[], [], []], SH = [], TL = []; let y = 1340, row = 0, ys = [];
  while (y < Y1) { ys.push(y); y += 9 + 46 * ((y - 1340) / 585) ** 1.05; } ys.push(Y1);
  for (let i = 0; i < ys.length - 1; i++) { const ya = ys[i], yb = ys[i + 1], ka = (ya - yh) / (1920 - yh), kb = (yb - yh) / (1920 - yh), r = rr(i + 5), off = (i % 2) * 0.5 * W0;
    for (let k = -14; k < 40; k++) { const bx = (k * W0 + off), j = (r() - 0.5) * 0.15 * W0; const xa0 = vx + (bx - vx + 0 + j) * ka + (vx - vx), xa1 = vx + (bx + W0 - vx + j) * ka, xb0 = vx + (bx - vx + j) * kb, xb1 = vx + (bx + W0 - vx + j) * kb;
      if (Math.max(xa1, xb1) < -20 || Math.min(xa0, xb0) > 1100) continue; const g_ = 1.0; const rw = h2(i, k, 77); if (rw < 0.3) SH.push(`M${n(xa0 + 2)},${n(ya + 2)}L${n(xa1 - 2)},${n(ya + 2)}L${n((xa1 + xb1) / 2 - 3)},${n((ya + yb) / 2)}L${n((xa0 + xb0) / 2 + 3)},${n((ya + yb) / 2)}Z`); if (rw > 0.55 && rw < 0.85) TL.push(`M${n(xa0 + 3)},${n(ya + 2.5)}L${n(xa1 - 3)},${n(ya + 2.5)}`); P[Math.floor(r() * 3)].push(`M${n(xa0 + g_)},${n(ya + 1)}L${n(xa1 - g_)},${n(ya + 1)}L${n(xb1 - g_)},${n(yb - 1)}L${n(xb0 + g_)},${n(yb - 1)}Z`); } }
  return P.map((d, i) => `<path d="${d.join("")}" fill="${tones[i]}" stroke="#37344f" stroke-width="2.4" stroke-linejoin="round"/>`).join("") + `<path d="${SH.join("")}" fill="#a9b8e0" opacity="0.17"/><path d="${TL.join("")}" stroke="#b4c0e6" stroke-width="1.8" opacity="0.4" fill="none"/>`;
}
// a long ragged slush ridge along a centreline (pts near -> far, width w0 -> w1 full): jagged edges, breaks into dashes, one hard #8EA4C8 shade side, inked
function slushRidge(pts, w0, w1, seed, o = {}) {
  const S = limbS(pts, w0, w1, o.step ?? 8), r = rr(seed), ph = [r() * 6.3, r() * 6.3, r() * 6.3], L = [], R = [];
  S.forEach((p, i) => { const gap = o.cont ? 1 : o.rare ? 1 - 0.85 * clamp((Math.sin(i * (o.gapf ?? 0.19) + ph[2]) - 0.93) / 0.07) : clamp(0.7 + 1.0 * Math.sin(i * (o.gapf ?? 0.19) + ph[2]), 0.1, 1), rb = o.rag ?? 0.46, rag = (k) => o.lobe ? clamp(rb + 0.26 * Math.sin(i * 0.62 + ph[k]) + 0.1 * Math.sin(i * 1.7 + ph[(k + 1) % 3]) + (r() - 0.5) * 0.12, 0.12, 1.1) : clamp(rb + 0.3 * Math.sin(i * 0.9 + ph[k]) * Math.cos(i * 0.37 + ph[(k + 1) % 3]) + (r() - 0.5) * 0.75 * (o.rag ? 0.6 : 1), 0.1, 1.15), wl = p.w * 0.5 * rag(0) * gap, wr = p.w * 0.5 * rag(1) * gap;
    L.push([p.x - p.nx * wl, p.y - p.ny * wl]); R.push([p.x + p.nx * wr, p.y + p.ny * wr]); });
  const m = S[S.length >> 1], sg = Math.sign(m.nx * 0.4 + m.ny) || 1, E = sg > 0 ? R : L, shade_ = E.concat(S.map((p, i) => [lerp(p.x, E[i][0], o.shf ?? 0.3), lerp(p.y, E[i][1], o.shf ?? 0.3)]).reverse()), all = L.concat(R.slice().reverse());
  return fillP2(all, o.fill ?? "#d3dcee") + fillP2(shade_, PM.snowS, 'opacity="0.95"') + lowInk(all, { raw: true, w: 2.4, seed: seed + 1, col: PM.inkS });
}
// r5 (Fable O3): slush as FLAT LOW PATCHES along a centreline (pts near -> far, width w0 -> w1): lumpy blobs lying along the line, #DCE3F0, a thin
// cool underside, ink on the LOWER edge only, wide gaps so the cobbles show between them. No closed outline anywhere.
function slushBank(pts, w0, w1, seed, o = {}) {
  const S = limbS(pts, w0, w1, 4), r = rr(seed), ph = [r() * 6.3, r() * 6.3, r() * 6.3], L = [0];
  for (let i = 1; i < S.length; i++) L[i] = L[i - 1] + Math.hypot(S[i].x - S[i - 1].x, S[i].y - S[i - 1].y);
  const tot = L[L.length - 1], at = (d) => { let i = 1; while (i < S.length - 1 && L[i] < d) i++; const u = clamp((d - L[i - 1]) / ((L[i] - L[i - 1]) || 1)); return { x: lerp(S[i - 1].x, S[i].x, u), y: lerp(S[i - 1].y, S[i].y, u), nx: lerp(S[i - 1].nx, S[i].nx, u), ny: lerp(S[i - 1].ny, S[i].ny, u), w: lerp(S[i - 1].w, S[i].w, u) }; };
  let out = "", d = 0, k = 0;
  while (d < tot) {
    const p = at(d), gf = o.rare ? Math.sin(d * (o.gapf ?? 0.012) + ph[2]) : -1, gap = o.rare ? clamp((0.9 - gf) / 0.12) : 1;
    const hw = p.w * 0.5 * (0.72 + 0.28 * Math.sin(d * 0.021 + ph[0]) + 0.12 * Math.sin(d * 0.07 + ph[1])) * (0.55 + 0.45 * gap);
    let hl = clamp(p.w * 0.3 * (0.6 + 0.8 * r()), 10, 60);
    if (gap < 0.08 || r() < 0.16) { d += hl * 1.2 + 10; continue; }
    const np = Math.round(hw / 32) + 1;
    for (let q = 0; q < np; q++) {
      const hv = clamp(hw * (0.24 + 0.36 * r()), 3, 42), lat = np === 1 ? (r() - 0.5) * Math.max(0, hw - hv) : ((q + 0.5) / np * 2 - 1) * Math.max(0, hw - hv), cx = p.x + p.nx * lat, cy = p.y + p.ny * lat, tx = p.ny, ty = -p.nx, hl2 = hl * (0.7 + 0.6 * r()), ring = [];
      for (let a = 0; a < 12; a++) { const t = a / 12 * 6.2832, j = 1 + (r() - 0.5) * 0.34, al = Math.cos(t) * hl2 * j, ac = Math.sin(t) * hv * j; ring.push([cx + tx * al + p.nx * ac, cy + ty * al + p.ny * ac]); }
      const dd = smooth(ring, true, 6);
      out += `<path d="${pth(dd.map(([x, y]) => [x, y + 2.5]))}Z" fill="#9fb0d2"/><path d="${pth(dd)}Z" fill="${o.fill ?? "#dce3f0"}"/>` + lowInk(dd, { raw: true, w: o.ink ?? clamp(1.6 + hv / 30, 2, 3.2), seed: seed * 31 + k, col: PM.inkS, op: 0.9 });
      k++;
    }
    d += hl * 1.15 + 6 + r() * 18;
  }
  return out;
}
const wetPool = (x, y, r, op) => { const id = uid("wp"); return `<defs><radialGradient id="${id}"><stop offset="0" stop-color="#f6c46a" stop-opacity="${op}"/><stop offset="0.5" stop-color="#e8a652" stop-opacity="${n(op * 0.45)}"/><stop offset="1" stop-color="#e8a652" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.5}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; };
// a wobbling vertical reflection streak of a lit window / lamp on the wet cobbles
function reflStreak(x, y0, y1, w, seed, op) { const r = rr(seed), L = [], R = []; for (let y = y0, i = 0; y <= y1; y += 14, i++) { const k = (y - y0) / (y1 - y0), wob = Math.sin(i * 1.3 + seed) * 4 + (r() - 0.5) * 3, ww = w * (1 - 0.7 * k) * (0.7 + 0.5 * r()); L.push([x + wob - ww / 2, y]); R.push([x + wob + ww / 2, y]); } return fillP2(L.concat(R.reverse()), "#f4be62", `opacity="${op}" style="mix-blend-mode:screen"`); }
function streetGroundSol(dxs) {
  let s = ""; const T = [[-10, 1514], [330, 1440], [600, 1380], [962, 1326], [1100, 1318]], hc = [64, 36, 17, 6, 4];
  s += `<clipPath id="stclip"><path d="${pth(T.map((p, i) => [p[0], p[1] + hc[i]]))}L1100,1930L-20,1930Z"/></clipPath><g clip-path="url(#stclip)"><path d="M-20,1310L1100,1310L1100,1930L-20,1930Z" fill="#6d79a3"/>` + cobblesSol();
  // r2: long ragged slush ridges (not pancakes): along the curb, flanking both dark wet tyre tracks, a few ragged islands between; wet warm reflections
  const ch = [[[900, 1372], [700, 1470], [540, 1590], [390, 1740], [262, 1925]], [[1048, 1376], [985, 1470], [900, 1640], [842, 1790], [805, 1925]]], tw = [64, 54];
  ch.forEach((c, ci) => { const S = limbS(c, 7, tw[ci], 10); s += fillP2(bandP(S, -0.5, 0.5), "#1c2342", 'opacity="0.8"');
    s += fillP2(bandP(S, -0.5, -0.38).concat([]), "#3a4670", 'opacity="0.55"') + fillP2(bandP(S, 0.3, 0.42), "#3a4670", 'opacity="0.5"');
    for (const [a_, b_] of [[-0.3, -0.2], [0.18, 0.28]]) s += ink(S.map((p) => [p.x + p.nx * p.w * (a_ + b_) / 2, p.y + p.ny * p.w * (a_ + b_) / 2]), { w: 3, seed: 5100 + ci * 4 + Math.round(a_ * 10), col: "#1b2140", taper: 0.1, op: 0.85 });
    s += ink(S.map((p) => [p.x + p.nx * p.w * 0.04, p.y + p.ny * p.w * 0.04]), { w: 2.4, seed: 5120 + ci, col: "#8d9bc6", taper: 0.2, op: 0.4 });   // wet sheen down the middle of the track
    const km = (y) => clamp((y - 1372) / 553);
    for (const sd of [-1, 1]) { const fl = c.map(([x, y]) => [x + sd * (lerp(3.5, tw[ci] / 2, km(y)) + 4 + lerp(5, 92, km(y))), y + (sd > 0 ? 6 : 0)]); s += slushBank(fl, 8, 160 - 14 * ci, 5300 + ci * 20 + (sd > 0 ? 1 : 0), { gapf: 0.012 + 0.003 * ci, rare: 1 }); } });
  s += slushBank([[1100, 1346], [962, 1338], [600, 1412], [330, 1498], [-30, 1606]], 6, 135, 5400, { rare: 1, gapf: 0.01 });
  [[540, 1472, 670, 1446, 44], [420, 1706, 560, 1660, 66], [680, 1646, 820, 1606, 52], [250, 1564, 370, 1534, 46], [590, 1826, 740, 1778, 68], [940, 1766, 1030, 1730, 50], [120, 1856, 280, 1806, 74], [1020, 1566, 1086, 1546, 30], [770, 1540, 860, 1520, 36], [340, 1630, 430, 1606, 40]].forEach(([x0, y0, x1, y1, w], i) => { s += slushBank([[x0, y0], [(x0 + x1) / 2 + 4, (y0 + y1) / 2 - 3], [x1, y1]], w * 0.8, w * 1.0, 5500 + i); });
  // wet warm reflections: lamp glow on the cobbles under the lamp, shop window reflected below the curb, plus the old puddles
  s += wetPool(470, 1540, 190, 0.34) + wetPool(160, 1560, 210, 0.3);
  for (const [x, y0, y1, w, i] of [[462, 1450, 1610, 20, 0], [508, 1470, 1570, 12, 1], [418, 1480, 1580, 11, 2], [90, 1500, 1690, 24, 3], [150, 1500, 1720, 22, 4], [220, 1500, 1660, 22, 5], [275, 1510, 1630, 14, 6]]) s += reflStreak(x, y0, y1, w, 5600 + i, i < 3 ? 0.5 : 0.36);
  [[500, 1488, 66, 8], [462, 1522, 50, 6], [322, 1603, 44, 7], [600, 1708, 68, 10], [592, 1744, 46, 6], [394, 1772, 16, 5], [300, 1822, 18, 6], [555, 1768, 16, 5], [930, 1585, 9, 11], [912, 1690, 7, 12], [866, 1626, 9, 11], [250, 1470, 60, 7], [130, 1456, 80, 8]].forEach(([x, y, rx, ry]) => { s += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#f0b858" opacity="0.88"/><ellipse cx="${x - rx * 0.15}" cy="${y - ry * 0.25}" rx="${rx * 0.55}" ry="${ry * 0.4}" fill="#ffe3a0" opacity="0.7"/>`; });
  s += `</g>`;
  // sidewalk (snow-covered), curb face + top, in front of the cobbles
  s += `<path d="${pth(pp(-20, 1396, 345, 1400, 560, 1372, 962, 1320, 962, 1326, 600, 1380, 330, 1440, -20, 1514))}Z" fill="#a9b8d6"/>`;
  s += `<path d="${pth(pp(-20, 1396, 345, 1400, 560, 1372, 962, 1320, 962, 1326, 600, 1380, 330, 1440, -20, 1514))}Z" fill="#dbe4f2" opacity="0.7"/>`;
  s += `<path d="${pth(T.map((p, i) => [p[0], p[1] + hc[i]]).reverse().concat(T))}Z" fill="#59627f"/>` + ink(T.map((p, i) => [p[0], p[1] + hc[i]]), { w: 3.5, seed: 5500, col: PM.inkS, taper: 0.02 }) + ink(T, { w: 4, seed: 5501, col: PM.inkS, taper: 0.02 });
  for (const x of [60, 150, 255, 380, 520, 700, 860]) { const k = clamp((x - 0) / 960), yt = T[0][1] + (962 - 0 > 0 ? 0 : 0); const i = x < 330 ? 0 : x < 600 ? 1 : 2, a = T[i], b = T[i + 1], u = (x - a[0]) / (b[0] - a[0]), y = lerp(a[1], b[1], u), h = lerp(hc[i], hc[i + 1], u); s += `<path d="M${x},${n(y)}L${x},${n(y + h)}" stroke="${PM.inkS}" stroke-width="2.4"/>`; }
  s += `<path d="${pth(pp(-20, 1396, 345, 1400, 520, 1376, 520, 1384, 330, 1440, 120, 1478, -20, 1514))}Z" fill="#e4ecf5" opacity="0.9"/>` + bankSol(100, 1470, 150, 28, 5600, { w: 3 }) + bankSol(280, 1432, 90, 14, 5601, { w: 3 }) + bankSol(30, 1440, 70, 22, 5602, { w: 3 }) + bankSol(470, 1390, 120, 12, 5603, { w: 3 });
  return s;
}
// r5 (Fable O3): a sill / ledge slab with a snow cap exactly as wide as the slab: flat base on the slab, 2-3 soft bumps, 12-18 px tall, no outline (ink only on the base line)
function sillCap(x0, y0, x1, y1, seed, h = 15, o = {}) {
  const r = rr(seed), L = Math.hypot(x1 - x0, y1 - y0), nx_ = (y1 - y0) / L, ny_ = -(x1 - x0) / L, nb = L > 120 ? 3 : 2, ph = r() * 6, hs = Array.from({ length: nb }, () => 0.7 + 0.3 * r()), top = [];
  for (let i = 0; i <= 20; i++) { const u = i / 20, bump = hs.reduce((m, v, b) => Math.max(m, v * Math.pow(Math.sin(Math.PI * clamp(u * nb - b)), 0.8)), 0), e = Math.pow(Math.sin(Math.PI * clamp(u)), 0.35), hh = h * (0.4 + 0.6 * bump) * (0.55 + 0.45 * e); top.push([lerp(x0, x1, u) + nx_ * hh, lerp(y0, y1, u) + ny_ * hh]); }
  const crv = smooth(top, false, 5); let sg = `<path d="M${n(x0)},${n(y0)}${crv.map(([x, y]) => `L${n(x)},${n(y)}`).join("")}L${n(x1)},${n(y1)}Z" fill="${PM.snowL}"/>`;
  sg += `<path d="M${n(x0)},${n(y0 - 5)}L${n(x1)},${n(y1 - 5)}L${n(x1)},${n(y1)}L${n(x0)},${n(y0)}Z" fill="${PM.snowS}" opacity="0.85"/>` + ink([[x0, y0], [x1, y1]], { w: o.w ?? 3, seed: seed + 3, col: PM.inkS, taper: 0.08 });
  return (o.slab === false ? "" : poly(pp(x0, y0, x1, y1, x1, y1 + 9, x0, y0 + 9), "#5b4756", { seed: seed + 1, w: 2.4 })) + sg;
}
// a long ledge / roof edge: caps of at most maxLen px with 9 px gaps, heights vary
function sillCaps(x0, y0, x1, y1, seed, h, maxLen = 90, o = {}) {
  const L = Math.hypot(x1 - x0, y1 - y0), N = Math.max(1, Math.ceil(L / maxLen)), r = rr(seed); let s = "";
  for (let i = 0; i < N; i++) { const a = i / N + (i ? 0.025 : 0), b = (i + 1) / N - (i < N - 1 ? 0.025 : 0); s += sillCap(lerp(x0, x1, a), lerp(y0, y1, a), lerp(x0, x1, b), lerp(y0, y1, b), seed + i * 11, h * (0.75 + 0.35 * r()), o); }
  return s;
}
function brickWalls() {
  let s = poly(pp(-10, 120, 130, 235, 132, 1010, -10, 1010), "#6e3f38", { seed: 5700, w: 4 }) + bricksP(0, 250, 130, 1000, 18, 36, PM.inkS, 0.55)
    + poly(pp(-10, 96, 168, 210, 150, 272, -10, 172), "#5a3a38", { seed: 5690, w: 4 }) + [0, 1, 2, 3, 4, 5].map((i) => ink([[-4 + i * 30, 150 + i * 22], [8 + i * 30, 188 + i * 22]], { w: 5, seed: 5691 + i, col: PM.inkS, taper: 0.1 })).join("")
    + sillCaps(-10, 112, 168, 212, 5692, 24, 100, { slab: false, w: 3.5 });
  s += poly(pp(130, 350, 332, 570, 332, 840, 130, 840), "#8e5142", { seed: 5701, w: 4 }) + bricksP(132, 380, 330, 830, 18, 34, "#4a2a2a", 0.6) + shadowPoly(pp(300, 560, 332, 570, 332, 840, 300, 840), "#543c42");
  s += sillCaps(130, 358, 332, 568, 5702, 26, 100, { slab: false, w: 3.5 });
  s += litWin(22, 394, 75, 568, 5710) + sillCap(12, 568, 85, 568, 5711, 16) + sillCap(14, 386, 83, 386, 5712, 13);
  s += litWin(176, 608, 222, 748, 5720) + sillCap(166, 748, 232, 748, 5721, 16) + sillCap(168, 600, 230, 600, 5722, 13);
  s += sillCaps(-10, 718, 136, 772, 5730, 17, 120);
  return s;
}
function storeSol() {
  let s = poly(pp(-10, 940, 280, 940, 280, 1400, -10, 1400), "#2b2230", { seed: 5800, w: 3 }) + poly(pp(30, 990, 268, 990, 268, 1296, 30, 1296), "#3b2a28", { seed: 5801, w: 4 });
  s += litWin(42, 1004, 258, 1286, 5810, 0) ; for (const x of [100, 150, 204]) s += ink([[x, 1004], [x, 1286]], { w: 7, seed: 5820 + x, col: "#3b2a28", taper: 0.02 }); for (const y of [1060, 1244]) s += ink([[42, y], [258, y]], { w: 7, seed: 5830 + y, col: "#3b2a28", taper: 0.02 });
  s += `<path d="${pth(pp(42, 1004, 258, 1004, 258, 1286, 42, 1286))}Z" fill="#fbd98c" opacity="0.18" style="mix-blend-mode:screen"/>` + poly(pp(-10, 1286, 280, 1286, 280, 1400, -10, 1400), "#4a3430", { seed: 5840, w: 4 });
  { const yb = (x) => 905 + (x + 10) * 0.2937, Nn = 18, bot = Array.from({ length: Nn + 1 }, (_, i) => { const x = lerp(-10, 368, i / Nn); return [x, yb(x) + (i % 2 ? 0 : 9)]; });   // r2: clean awning: straight top lip, scalloped valance, snow ridge on the lip, icicles hang from the real edge
    s += shape([[-10, 826], [368, 950], ...bot.slice().reverse()], PM.awning, { seed: 5850, w: 5 }) + shadowPoly(pp(-10, 862, 368, 988, 368, 1016, -10, 905), "#3e4a30") + ink([[-10, 846], [368, 970]], { w: 3, seed: 5849, col: "#2c3523", taper: 0.02, op: 0.7 });
    s += slushRidge([[-10, 814], [110, 856], [250, 903], [374, 944]], 34, 34, 5851, { cont: 1, fill: PM.snowL, step: 12 });
    [[28, 30], [92, 24], [150, 38], [214, 26], [272, 34], [336, 28]].forEach(([x, L], i) => { const y = yb(x) + 6; s += poly(pp(x - 5, y, x + 5, y + 2, x + 1, y + L), PM.ice, { seed: 5860 + i, w: 2.4, over: 1 }); }); }
  s += `<path d="${pth(pp(-20, 1396, 345, 1400, 345, 1420, -20, 1420))}Z" fill="#3b2a28"/>`;
  [[55, 1285, 160, 1397, 0], [160, 1290, 228, 1397, 1], [230, 1302, 346, 1400, 2], [190, 1216, 322, 1306, 3], [65, 1166, 170, 1272, 4]].forEach(([a, b, c, d, i]) => { s += crateSol(a, b, c, d, 5900 + i * 10); });
  s += shape(pp(410, 1262, 500, 1262, 504, 1370, 496, 1380, 416, 1380, 406, 1370), "#7a5638", { seed: 5950, w: 4 }) + shadowPoly(pp(460, 1262, 500, 1262, 504, 1370, 496, 1380, 460, 1380), PM.crateS) + [1292, 1328, 1362].map((y, i) => ink([[408, y], [455, y + 5], [502, y]], { w: 5, seed: 5951 + i, col: "#2f2528", taper: 0.05 })).join("")
    + shape(pp(406, 1262, 414, 1244, 452, 1236, 496, 1244, 504, 1262, 470, 1268, 440, 1270), PM.snowL, { seed: 5955, w: 3, jit: 1 });
  return s;
}
function farStreetSol() {
  let s = ""; const B = [[285, 906, 216, 0], [500, 1090, 82, 1], [620, 1084, 106, 2], [735, 1128, 88, 3], [822, 1176, 80, 4], [884, 1228, 56, 5]];
  B.forEach(([x, y, w, i]) => { const col = mix(i % 2 ? PM.brickS : "#5a4150", PM.sky, 0.38); s += poly(pp(x, y, x + w, y, x + w, 1305, x, 1305), col, { seed: 6000 + i, w: 2 }) + bricksP(x, y + 6, x + w, 1300, 20, 30, PM.inkS, 0.25, 1.2)
    + snowBand(pp(x - 3, y + 2, x + 6, y - 6, x + w - 6, y - 6, x + w + 3, y + 2, x + w * 0.5, y + 5), 6010 + i, 2.5);
    for (let k = 0; k < 3; k++) { const wx = x + 14 + (k % 2) * (w * 0.4), wy = y + 36 + Math.floor(k / 1.5) * 70 + h2(i, k) * 10; if (wy > 1250 || wx + 24 > x + w) continue; s += poly(pp(wx, wy, wx + 22, wy, wx + 22, wy + 44, wx, wy + 44), h2(i, k, 7) < 0.55 ? "#e4a850" : "#46384a", { seed: 6020 + i * 7 + k, w: 2 }) + snowBand(pp(wx - 4, wy + 46, wx + 26, wy + 46, wx + 24, wy + 54, wx - 2, wy + 54), 6060 + i * 7 + k, 2); } });
  return s + solTree({ seed: 91, trunk: [[612, 1308], [612, 1210], [616, 1110], [626, 1030]], w: [38, 14], depth: 2, tlen: 36, limbs: [{ p: [[618, 1110], [575, 1066], [535, 1040], [505, 1044]], w: [16, 5], cap: 9 }, { p: [[626, 1040], [662, 1012], [704, 992], [748, 988]], w: [14, 5], cap: 9 }, { p: [[622, 1070], [600, 1000], [588, 940], [596, 870]], w: [14, 4], cap: 6, u0: 0.5 }, { p: [[624, 1034], [650, 960], [672, 910], [690, 872]], w: [12, 4], cap: 6, u0: 0.4 }, { p: [[618, 1150], [664, 1120], [700, 1090]], w: [11, 4], cap: 8 }] }, 1);
}
function cabTailSol(dx) {   // r2: clean tail: chamfered body, snow cap, cropped rear window, checker band, dark lamp band, bumper
  if (dx > 160) return ""; let s = `<ellipse cx="${n(1030 + dx)}" cy="1368" rx="90" ry="12" fill="#1c2240" opacity="0.5"/>`;
  s += g(poly(pp(972, 1346, 970, 1196, 986, 1170, 1100, 1166, 1100, 1346), "#d3a43d", { seed: 6200, w: 5 }) + shadowPoly(pp(1050, 1168, 1100, 1166, 1100, 1346, 1050, 1346), "#7d5a33")
    + poly(pp(1010, 1186, 1100, 1182, 1100, 1232, 1010, 1234), "#2a3350", { seed: 6201, w: 4 }) + `<path d="M1018,1192L1040,1192L1024,1226L1018,1226Z" fill="#6c7ca8" opacity="0.4"/>`
    + shape(pp(962, 1182, 960, 1150, 970, 1122, 994, 1104, 1036, 1098, 1100, 1096, 1100, 1176, 1060, 1186, 1010, 1190), PM.snowL, { seed: 6202, w: 4.5, jit: 0.6 }) + shape(pp(966, 1170, 1010, 1182, 1060, 1180, 1100, 1168, 1100, 1180, 1060, 1190, 1010, 1194, 964, 1184), PM.snowS, { seed: 6203, line: false })
    + `<path d="${pth(pp(971, 1240, 1100, 1240, 1100, 1264, 971, 1264))}Z" fill="#f2e6bd"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="${971 + i * 17}" y="${1240 + (i % 2) * 12}" width="17" height="12" fill="#2a2420"/>`).join("") + `<path d="M971,1240H1100M971,1264H1100" stroke="${PM.inkS}" stroke-width="3"/>`
    + poly(pp(972, 1278, 1100, 1278, 1100, 1344, 972, 1344), "#4b3a32", { seed: 6205, w: 3 }) + poly(pp(960, 1344, 1100, 1344, 1100, 1374, 962, 1374), "#8a7a66", { seed: 6204, w: 4 }) + shadowPoly(pp(960, 1362, 1100, 1362, 1100, 1374, 962, 1374), "#4b4038") + [990, 1066].map((x, i) => `<circle cx="${x}" cy="1310" r="16" fill="#dc4736" stroke="${PM.inkS}" stroke-width="3.5"/><circle cx="${x}" cy="1310" r="6" fill="#f57850"/><circle cx="${x}" cy="1310" r="36" fill="#dc4736" opacity="0.26" style="mix-blend-mode:screen"/>`).join(""), { x: dx });
  return s;
}
export function streetSol(f, o = {}) {
  UID = 0; return INK(PM.inkS, () => {
    let s = `<defs><linearGradient id="ssky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="1320"><stop offset="0" stop-color="#202a4a"/><stop offset="1" stop-color="#34416a"/></linearGradient></defs><rect width="1080" height="1920" fill="url(#ssky)"/>`;
    s += farStreetSol() + brickWalls() + storeSol() + streetGroundSol() + lampStreetSol() + cabTailSol(o.dx || 0);
    return pushG(s, o.push || 0, 590, 440);
  });
}
