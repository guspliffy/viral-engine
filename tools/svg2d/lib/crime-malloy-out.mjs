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
import { PAL, n, lerp, clamp, mix, shade, rng, pp, ell, g, ink, shape, poly, ticks, dots, dashRow, glint, shadowPoly, setInk } from "./oldcel.mjs";
import { mkCam, toCam, scrK, proj, P3, L3, onScr, pth, h2, cen, vsub, vdot, vnorm, vadd, face3, line3, card } from "./oldcel3d.mjs";
export { mkCam, proj, P3, toCam };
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
export function headBeams(f, o = {}) {
  const sw = keyed([[0, -8], [11, -3], [21, 3], [34, 8], [54, 13]], f), op = keyed([[0, 0.55], [17, 0.8], [23, 0.88], [38, 0.31], [54, 0]], f) * (o.k ?? 0.42), polys = []; let s = "";
  for (const [ox, oy, a0, w0, wd] of [[-229, -152, 40.2, 40, 0.115], [82, -399, 50.2, 35, 0.095]]) { const a = (a0 + sw) * D2R, L = 3200, dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx, P = [[ox + nx * w0 / 2, oy + ny * w0 / 2], [ox + dx * L + nx * (w0 + wd * L) / 2, oy + dy * L + ny * (w0 + wd * L) / 2], [ox + dx * L - nx * (w0 + wd * L) / 2, oy + dy * L - ny * (w0 + wd * L) / 2], [ox - nx * w0 / 2, oy - ny * w0 / 2]];
    polys.push({ poly: P, col: "#fff1cf" }); s += `<path d="${pth(P)}Z" fill="${PM.lamp}" opacity="${n(op * 0.62)}" style="mix-blend-mode:screen"/>`; }
  return { svg: s, polys };
}
export const hatPath = (f) => { const [x, y] = keyed([[0, [420, 645]], [10, [516, 473]], [21, [590, 440]], [34, [681, 510]], [54, [790, 790]]], f); return { x, y, roll: keyed([[0, -30], [11, 50], [21, 147], [34, 252], [54, 339]], f), squash: keyed([[0, 0.8], [11, 0.34], [21, 1], [34, 0.3], [54, 0.76]], f) }; };
function bowlerFlat(c = {}) {   // placeholder bowler, design px: crown 141 x 115, brim 205 x 55 (x = squash scale of the brim), (0,0) = brim centre
  const sq = c.squash ?? 1; if (c.lying) return shape(ell(0, -14, 105, 30, 12), PM.hat, { seed: 3700, w: 5 }) + shape(pp(-70, -20, -60, -78, 0, -96, 60, -78, 70, -20), PM.hat, { seed: 3701, w: 5 }) + shape(pp(-70, -22, 70, -22, 66, -36, -66, -36), PM.band, { seed: 3702, w: 3 }) + shape(pp(-86, -94, -10, -118, 70, -100, 20, -86, -40, -86), PM.snowL, { seed: 3703, w: 3 });
  const ry = 27.5 * sq; return shape(ell(0, 0, 102, Math.max(8, ry), 14), mix(PM.hat, PM.hatS, 0.35), { seed: 3710, w: 6 }) + shape(pp(-70, -4, -64, -62 * (0.55 + 0.45 * sq), -20, -95 * (0.5 + 0.5 * sq), 20, -95 * (0.5 + 0.5 * sq), 64, -62 * (0.55 + 0.45 * sq), 70, -4), PM.hat, { seed: 3711, w: 6 }) + shape(pp(-69, -14, 69, -14, 66, -30, -66, -30), PM.band, { seed: 3712, w: 3 }) + shadowPoly(pp(20, -95 * (0.5 + 0.5 * sq), 64, -62 * (0.55 + 0.45 * sq), 70, -4, 10, -4), PM.hatS) + glint(-56, -48, 11, PM.hatG) + ink(ell(0, 0, 102, Math.max(8, ry), 14), { w: 3, seed: 3713, col: "#ffe0a0", closed: true, op: 0.8 });
}
export function drawHat(f, o = {}) { const h = hatPath(f); return INK(PM.inkS, () => `<g transform="translate(${n(h.x)} ${n(h.y)}) rotate(${n(h.roll)})">${(o.drawBowler || bowlerFlat)({ roll: h.roll, squash: h.squash, k: 1 })}</g>`); }
// travel streaks + flare flecks near the escaping tail (S44)
export function travelStreaks(f) { return [[820, 1120, 36], [880, 1190, 28], [770, 1250, 22]].map(([x, y, L], i) => ink([[x, y], [x + L, y + 2]], { w: 5, seed: 3800 + i, col: "#dfe8f6", op: 0.8 * clamp(1 - f / 40) })).join(""); }
