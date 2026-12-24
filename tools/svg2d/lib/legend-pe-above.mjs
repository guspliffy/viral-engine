// The rake or the broom (Pesta), SHOT 13 "One tooth": the whole picture from above: the rake is drawn over the girl, one tooth left of her, one right. F3, 24 Dec 2026. After design/ref/key-i4-v1.jpg.
// ============================== USAGE ==============================
//   import { above, ABOVE } from "./legend-pe-above.mjs";      per frame: PE.resetIds(); PE.mood("hearth") FIRST. 1080 x 1920, painted 60 px past every edge.
//   const a = above({ t, u: PE.clamp(x.t / 3.4) });   svg = a.svg;   then the board's grade, vignette, grain. Nothing else belongs in the picture (room, girl, rake, Pesta, dust, light are all in it).
//   t        s: her breath, hair, eyes, drifting dust, the small stutter of the wood
//   u 0..1   the pull. PASS IT ALMOST LINEAR (a scrape has no ease; at most 0.2 s in and out).  0 = the beam is just coming in at the top edge, tips above the girl | .61 the two middle tips are level with the crown of her head | .71 her eyes | .60 .. .89 the right tooth takes the strand along, then it slides out | 1 the tips are at her hip | 1.44 below her feet (the whole way).
//            Pesta comes in after her rake: at .2 her hair and chin hang over the beam, from .45 on the whole face; at 1 she hangs right over the girl.  ABOVE.uOf(v) = the u at which the tips pass height v (k from the girl's head centre; 0 = eyes)
//   strand   0..1 (left out = by the tooth itself; give 0 to keep the hair lying still; other values only together with the matching u)
//   handle   0..1 how much of the white end of the broom shows behind her shoulder (.8)
//   look     [x, y] -1..1 the girl's eyes on the screen (default: up to us, following the right tooth a little)
//   breath   1 = held (default), 0 = she breathes      expr = another face of pe-girl-head.mjs
//   dust     0..1 dust that rolls before the teeth and hangs in the air (1)
//   her      { eyeL, eyeR, talk, ... } extra numbers for Pesta's head (herHead); false = no Pesta (rake alone)
//   -> { svg, at: { teeth: [[x, y] x 6] (tips), beam: [x, y], face: [x, y] (girl), hole (Pesta's), hands: [[x, y], [x, y]], strand: 0..1, strandTip }, layers: { floor, girl, shadow, rake, her, air } }
//   The teeth keep >= 12 px of air to her on the whole way (proof: folklore/cast/pe-above-proof.mjs air). A camera move goes round everything: PL.cam(z, ..), up to z 1.12 round ABOVE.face.
// ===================================================================
import * as PE from "./legend-pe-look.mjs";
import * as K from "./legend-pe-house2.mjs";
import * as HER from "./folklore/cast/pesta.mjs";
import * as CL from "./folklore/cast/pesta-cloth.mjs";
import { girl, FLAT } from "./folklore/cast/pe-girl.mjs";
import { path, taper, setLod } from "./folklore/cast/pesta-face.mjs";
const { M, E, clamp, lerp, mix, hash, uid } = PE, R1 = (v) => Math.round(v * 10) / 10, RAD = Math.PI / 180, sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const F = (d, c, a = 1) => (a < 0.01 ? "" : `<path d="${d}" fill="${c}"${a < 1 ? ` opacity="${Math.round(a * 100) / 100}"` : ""}/>`), INKED = (d, w, c) => `<path d="${d}" fill="${c}" stroke="${E.ink}" stroke-width="${w}" stroke-linejoin="round"/>`, clip = (d, s) => { const id = uid("ab"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
const h2 = (a, b = 0) => hash(a * 3.17 + b * 17.31 + 0.7), jj = (a, b, z = 1) => (h2(a, b) * 2 - 1) * z;
// THE NUMBERS: tracks of the six tips, turn of the beam (deg), length of a tooth on the screen, the way of the middle of the tips
const X = [44, 190, 342, 738, 890, 1036], TURN = -3.4, CX = 540, LEN0 = 440, Y0 = 440, Y1 = 1276, TILT = Math.tan(TURN * RAD);
const tipY = (u) => lerp(Y0, Y1, u), track = (x, y) => x + 2.6 * Math.sin(y * 0.011 + x) + 1.2 * Math.sin(y * 0.037 + x * 2);
export const ABOVE = { X, face: [FLAT.x, FLAT.y], uOf: (v) => (FLAT.y + v * FLAT.k - Y0) / (Y1 - Y0) };
const WARM = [-1, 0.35];   // the fire lies to the screen left, a little below: light from there, shadows to the upper right
const SHX = 205, SHY = -34;   // shadow of a point as high as the beam

let DU = "", DUL = ""; const dustTone = () => { DU = mix(M.ash, M.earthL, 0.42); DUL = mix(M.ashL, M.earthL, 0.36); };   // dust ON the floor is warm: earth shows through
function floor(t) {
  return K.withCtx({ L: { x: -60, y: 1080, r: 1250, k: 1, amb: 0.3 }, lw: 5, t, dust: 1, B: 0, yMax: 1990 }, (C) => {
    const log = (x0, y0, x1, y1, s, w = 92) => K.timberP([x0, y0], [x1, y1], w, { name: "wall", seed: s, k: 1.1 });
    let s = K.earth({ y0: -60, y1: 1980, hz: -26000, seed: 21, cracks: 13, stones: 16 });
    const wall = F("M-60 -60H1140V196Q700 214 330 190L128 214L40 560L-60 700Z", E.vig, 0.34) + log(66, 96, -62, 700, 5, 88) + log(-10, 96, -128, 660, 7, 88) + log(-70, 128, 1150, 128, 3) + log(-70, 44, 1150, 40, 4) + log(-70, -40, 1150, -44, 6);
    for (let i = 0; i < 26; i++) { const x = lerp(-40, 1120, h2(3, i)), y = lerp(250, 1960, h2(5, i)), a = 6.3 * h2(7, i + 40), l = 26 + 56 * h2(9, i), d = `M${R1(x)} ${R1(y)}q${R1(Math.cos(a) * l * 0.5 + 6 * jj(i, 2))} ${R1(Math.sin(a) * l * 0.5)} ${R1(Math.cos(a) * l)} ${R1(Math.sin(a) * l)}`; s += `<path d="${d}" fill="none" stroke="${mix(M.strawD, E.ink, 0.5)}" stroke-width="7" stroke-linecap="round" opacity=".6"/><path d="${d}" fill="none" stroke="${mix(M.straw, M.ash, 0.6)}" stroke-width="3.6" stroke-linecap="round" opacity=".8"/>`; }
    // drifts of dust: long soft-edged tongues
    for (let i = 0; i < 9; i++) { const x = lerp(60, 1000, h2(i, 31)), y = 300 + i * 185 + 60 * jj(i, 32), w = 150 + 170 * h2(i, 33), h = 26 + 26 * h2(i, 34), b = [[-1, 0.1], [-0.5, -0.7], [0.1, -0.4], [0.6, -0.95], [1.1, -0.1], [0.5, 0.35], [0.1, 0.9], [-0.5, 0.4]].map(([p, q], j) => [x + p * w * (1 + jj(i * 9 + j, 35, 0.12)), y + q * h - p * w * 0.16]); s += F(path(b, true), DU, 0.3) + F(path(b.map(([p, q]) => [x + (p - x) * 0.72 - 6, y + (q - y) * 0.6 - 4]), true), DUL, 0.2); }
    return { earth: `<defs>${C.defs}</defs>${s}`, wall };
  });
}
// ---- grooves: they grow behind the tips; pushed-up dust on both sides
const FL0 = 150;   // the grooves come out from under the wall
function groove(x, yT, i) {
  if (yT < FL0 + 30) return ""; const st = 64, n = Math.ceil((yT - FL0) / st), ys = Array.from({ length: n + 1 }, (_, j) => (j === n ? yT : FL0 + j * st)).filter((y, j, A) => j === A.length - 1 || y < yT - 18), open = (y) => sm(FL0 - 40, FL0 + 90, y), wb = (y, z) => jj(Math.round(y / st) + i * 17, z), e = (g, w, z = 0.12) => ys.map((y, j) => [track(x, y) + g * w * open(y) * (1 + (j === ys.length - 1 ? 0 : z * wb(y, g > 0 ? 3 : 4))), y]), band = (g0, w0, g1, w1, z) => path([...e(g0, w0, z), ...e(g1, w1, z).reverse()], true);
  return F(band(-1, 36, 1, 38, 0.3), DU, 0.5) + F(band(-1, 31, -1, 12, 0.3), DUL, 0.6) + F(band(1, 14, 1, 30, 0.35), DUL, 0.34) + F(band(1, 25, 1, 33, 0.35), E.vig, 0.24) + F(band(-1, 14, 1, 15), M.earthD) + F(band(-1, 14, 1, 1), E.vig, 0.72) + taper(e(1, 10), 3.5, M.earthL, 0.5) + taper(e(-1, 14), 4.5, E.ink, 0.9) + taper(e(1, 15), 3.5, E.ink, 0.7);
}
// clumps left lying along the grooves: they appear where the tip has passed
const crumbs = (x, yT, i) => Array.from({ length: 20 }, (_, j) => { const y = 40 + j * 96 + 40 * jj(j, i + 60), g = h2(j, i + 61) > 0.5 ? 1 : -1, r = 6 + 9 * h2(j, i + 62); if (y > yT - 20 || y < 240) return ""; const cx = x + g * (36 + 14 * h2(j, i + 63)), P = Array.from({ length: 7 }, (_, q) => [cx + Math.cos(q * 0.9) * r * (1 + jj(q, j, 0.25)), y + Math.sin(q * 0.9) * r * 0.8 * (1 + jj(q, j + 9, 0.25))]); return F(path(P.map(([a, b]) => [a + 5, b + 1]), true), E.vig, 0.5) + F(path(P, true), mix(DU, M.earthD, 0.3)) + F(path(P.map(([a, b]) => [cx + (a - cx) * 0.6 - r * 0.22, y + (b - y) * 0.6]), true), DUL, 0.7); }).join("");
// ---- the dust that rolls before a tooth: a heap of lumps that turn over each other
function roll(x, yT, i, t, amt) {
  if (amt <= 0.02) return ""; const ph = yT / 90 + i * 0.37, bump = (z, dn, rag) => { const N = 15; return path(Array.from({ length: N + 1 }, (_, j) => { const g = Math.PI * (j / N), lob = 0.5 + 0.5 * Math.sin(g * 11 + (g > 1.57 ? 1 : -1) * ph * 6.283 + i), r = 1 + rag * lob + 0.05 * jj(j, i + 80); return [x - Math.cos(g) * 58 * z * r, yT + dn + Math.sin(g) * 34 * z * r]; }).concat([[x + 34 * z, yT - 26 * z + dn], [x + 8, yT - 16 + dn], [x - 8, yT - 16 + dn], [x - 34 * z, yT - 26 * z + dn]]), true); };
  const z = 0.72 + 0.28 * Math.sqrt(amt); let s = F(bump(z * 1.22, 8, 0.2), E.vig, 0.34) + F(bump(z * 1.06, 3, 0.24), mix(DU, M.earthD, 0.42)) + F(bump(z * 0.9, 0, 0.22), DU) + F(path([[x - 48 * z, yT - 6], [x - 40 * z, yT + 14], [x - 18, yT + 24], [x + 2, yT + 21], [x - 14, yT + 12], [x - 26 * z, yT + 1], [x - 34 * z, yT - 12]], true), DUL, 0.8);
  // grains that jump off before the heap, and thin veils that trail to both sides
  for (let j = 0; j < 9; j++) { const q = ((j / 9 + yT / 210 + h2(j, i)) % 1 + 1) % 1, a = Math.PI * (0.08 + 0.84 * h2(j, i + 7)), d = 46 + 44 * q, r = (4.5 + 4 * h2(j, i + 8)) * (1 - q * 0.6), cx = x - Math.cos(a) * d * 1.15, cy = yT + 4 + Math.sin(a) * d * 0.75; s += F(`M${R1(cx - r)} ${R1(cy)}l${R1(r * 0.9)} ${R1(-r)}l${R1(r)} ${R1(r * 0.8)}l${R1(-r * 0.7)} ${R1(r)}Z`, j % 3 ? DU : DUL, amt * Math.min(1, 4 * (1 - q))); }
  for (const g of [-1, 1]) s += F(path([[x + g * 30, yT - 12], [x + g * 62, yT - 22 - 5 * Math.sin(t * 2 + i)], [x + g * 78, yT - 60], [x + g * 66, yT - 98 - 8 * Math.sin(t * 1.6 + i * 2)], [x + g * 58, yT - 58], [x + g * 40, yT - 34]], true), DUL, 0.24 * amt);
  return s;
}
// ---- the rake. Teeth come down from the beam (near us, thick) to the floor (thin)
// she pulls the shaft down towards herself: the teeth lean and show longer, so the beam stays above the girl's face while the tips go on past her feet (u to 1.44)
const rakeAt = (u, t) => { const LEN = lerp(LEN0, 770, sm(0.1, 1.45, u)), j = 1.3 * Math.sin(t * 31) * Math.sin(t * 7.3), y = tipY(clamp(u, -0.2, 1.6)) + j; const T = X.map((x) => { const ty = y + (x - CX) * TILT; return [track(x, ty), ty]; }), R = X.map((x, i) => [CX + (x - CX) * 1.035 + LEN * TILT * 0.55, T[i][1] - LEN + (x - CX) * TILT * 0.06]); return { y, T, R, beam: [CX + LEN * TILT * 0.55, y - LEN] }; };
function tooth([rx, ry], [tx, ty], i) {
  const c = (v) => [lerp(rx, tx, v) + 5 * Math.sin(v * 3.1 + i * 2) * (1 - v) * v * 2, lerp(ry, ty, v)], hw = (v) => lerp(35, 19, Math.pow(v, 0.8)) * (1 + 0.05 * jj(i, Math.round(v * 6))), V = [0, 0.18, 0.38, 0.58, 0.78, 0.93], e = (g, m = 1) => V.map((v) => { const p = c(v); return [p[0] + g * hw(v) * m, p[1]]; }), tip = [tx + jj(i, 5, 3), ty + 7], d = path([...e(-1), [tx - 9, ty - 4], tip, [tx + 9, ty - 5], ...e(1).reverse()], true), lit = clamp(1 - rx / 1250);
  const strip = (a, b, v0 = 0) => { const Q = V.filter((v) => v >= v0); return path([...Q.map((v) => { const p = c(v); return [p[0] + a * hw(v), p[1]]; }), [tx + a * 8, ty], ...Q.slice().reverse().map((v) => { const p = c(v); return [p[0] + b * hw(v) * (1 + jj(i + 3, v * 9, 0.12)), p[1]]; })], true); };
  let s = INKED(d, 11, M.rake) + clip(d, F(strip(0.12, 1.3), M.rakeD, 0.9) + F(strip(0.62, 1.3), E.vig, 0.5) + F(strip(-0.86, -0.42), mix(M.rakeL, M.rimW, 0.25 + 0.3 * lit), 0.9) + [[-0.2, 0.04, 0.5], [0.3, 0.3, 0.86], [-0.55, 0.5, 0.9], [0.0, 0.62, 0.97]].map(([a, v0, v1], q) => taper([v0, (v0 + v1) / 2, v1].map((v, m) => { const p = c(v); return [p[0] + (a + jj(q, i + m, 0.12)) * hw(v), p[1]]; }), 4.5, mix(M.rakeD, E.ink, 0.5), 0.8)).join("")
    + F(path([[tx - 24, ty - 66 + jj(i, 1, 10)], [tx - 6, ty - 52], [tx + 26, ty - 74], [tx + 26, ty + 20], [tx - 26, ty + 20]], true), DU, 0.42) + F(path([[rx - 50, ry - 20], [rx + 50, ry - 20], [rx + 48, ry + 88], [rx, ry + 100], [rx - 48, ry + 78]], true), E.vig, 0.5));
  // the worn notch
  s += taper([c(0.44 + 0.08 * jj(i, 9)), c(0.5 + 0.08 * jj(i, 9))].map((p, q) => [p[0] - hw(0.5) * (q ? 0.5 : 1), p[1]]), 5, E.ink, 0.9) + taper(e(-1, 0.97).slice(1), 5, M.rimW, 0.35 + 0.45 * lit);
  return s;
}
function shaftOf(R) { const a = [R.beam[0] - 26, R.beam[1] - 20], dir = [-0.19, -0.982], at = (l) => [a[0] + dir[0] * l, a[1] + dir[1] * l]; return { a, dir, at, deg: Math.atan2(-dir[1], -dir[0]) / RAD }; }
function beamAndShaft(R) {
  const q = shaftOf(R), n = [-q.dir[1], q.dir[0]], L = [0, 130, 280, 450, 640, 860], hw = (l) => 27 + l * 0.021, e = (g) => L.map((l) => { const p = q.at(l); return [p[0] + n[0] * g * hw(l) + jj(l, 7, 2.5), p[1] + n[1] * g * hw(l)]; }), d = path([...e(-1), ...e(1).reverse()], true);
  let s = INKED(d, 12, M.rake) + clip(d, F(path([...e(0.1), ...e(1.4).reverse()], true), M.rakeD) + F(path([...e(0.66), ...e(1.4).reverse()], true), E.vig, 0.45) + F(path([...e(-0.86), ...e(-0.42).reverse()], true), mix(M.rakeL, M.rimW, 0.35), 0.9) + [-0.2, 0.25, 0.5, -0.05].map((g, i) => taper(e(g).slice(i % 3, 3 + (i % 3)), 4.5, mix(M.rakeD, E.ink, 0.5), 0.8)).join("")) + taper(e(-0.97), 5, M.rimW, 0.6);
  // the beam: its upper side with six pegs, its long face towards us. Drawn level, then turned.
  const x0 = -34, x1 = 1122, N = 14, bx = (i) => lerp(x0, x1, i / N), up = Array.from({ length: N + 1 }, (_, i) => [bx(i), -62 + jj(i, 21, 5)]), mi = Array.from({ length: N + 1 }, (_, i) => [bx(i), -18 + jj(i, 22, 3)]), lo = Array.from({ length: N + 1 }, (_, i) => [bx(i), 56 + jj(i, 23, 6)]), all = path([...up, ...lo.slice().reverse()], true, 0.6);
  let b = INKED(all, 14, M.rake) + clip(all, F(path([...up, ...mi.slice().reverse()], true, 0.6), M.rakeL, 0.75) + F(path([...lo.map(([a, y]) => [a, y - 24]), ...lo.map(([a, y]) => [a, y + 20]).reverse()], true, 0.6), M.rakeD) + F(path([...lo.map(([a, y]) => [a, y - 9]), ...lo.map(([a, y]) => [a, y + 20]).reverse()], true, 0.6), E.vig, 0.5));
  let g = ""; for (let i = 0; i < 26; i++) { const x = lerp(x0, x1, h2(i, 41)), y = i % 3 ? lerp(-8, 44, h2(i, 42)) : lerp(-54, -24, h2(i, 42)), l = 60 + 150 * h2(i, 43); g += taper([[x, y], [x + l / 2, y + jj(i, 44, 6)], [x + l, y + jj(i, 45, 4)]], 4.5 + 2 * h2(i, 46), mix(M.rakeD, E.ink, 0.45), 0.85); }
  b += clip(all, g + F(path([[250, -80], [300, -20], [286, 70], [420, 70], [470, -10], [440, -80]], true), M.ash, 0.28)) + taper(mi, 6, mix(M.rakeD, E.ink, 0.6), 0.9) + taper(mi.map(([a, y]) => [a, y + 6]), 5, M.rakeL, 0.6);
  // a long crack, a knot, the nail of the shaft, pegs on the upper side
  b += taper([[600, 8], [690, 16], [760, 6], [880, 20]], 9, E.ink) + taper([[606, 13], [690, 21], [760, 12], [860, 24]], 3, M.rakeL, 0.8) + [1, 0.6].map((q, i) => F(path(Array.from({ length: 9 }, (_, j) => [180 + Math.cos(j * 0.7) * 26 * q * (1 + jj(j, 51, 0.12)), 18 + Math.sin(j * 0.7) * 13 * q]), true), i ? E.ink : mix(M.rakeD, E.ink, 0.3))).join("");
  const loc = (x) => (x - R.beam[0]) / Math.cos(TURN * RAD) + 540;
  for (const [i, [rx]] of R.R.entries()) { const x = loc(rx), P = [[x - 26, -46], [x - 24, -84 + jj(i, 53, 6)], [x + 4, -92 + jj(i, 54, 5)], [x + 26, -82], [x + 27, -46], [x, -38]], p = path(P, true, 0.6); b += F(path(P.map(([a, y]) => [a + 26, y + 4]), true), E.vig, 0.45) + INKED(p, 9, M.rake) + clip(p, F(path([[x + 6, -100], [x + 40, -100], [x + 40, -30], [x + 2, -30]], true), M.rakeD)) + F(path([[x - 22, -80], [x + 2, -88], [x + 22, -79], [x + 2, -70]], true), M.rakeL, 0.9); }
  b += taper(lo.slice(0, 9).map(([a, y]) => [a, y - 3]), 6, M.rimW, 0.55) + taper(up.slice(5).map(([a, y]) => [a, y + 4]), 5, M.rimC, 0.4);
  return { shaft: s, beam: `<g transform="translate(${R1(R.beam[0])} ${R1(R.beam[1])}) rotate(${TURN}) translate(-540 0)">${b}</g>`, q };
}
// ---- the shadow of all of it, thrown away from the fire: over floor AND girl
function shadowOf(R) {
  const one = (g) => { let d = ""; R.T.forEach(([tx, ty], i) => { const [rx, ry] = R.R[i], a = [rx + SHX, ry + SHY], w0 = 17 + g, w1 = 40 + g * 2.4; d += `M${R1(tx - w0)} ${R1(ty)}L${R1(a[0] - w1)} ${R1(a[1])}H${R1(a[0] + w1)}L${R1(tx + w0)} ${R1(ty + 4)}Z`; }); return d; };
  const q = shaftOf(R), c = Math.cos(TURN * RAD), b = (g) => { const [x, y] = [R.beam[0] + SHX, R.beam[1] + SHY], p = (a, z) => [x + a * c - z * TILT, y + a * TILT + z]; return "M" + [p(-600, -52 - g), p(700, -52 - g), p(700, 44 + g), p(-600, 44 + g)].map((v) => v.map(R1).join(" ")).join("L") + "Z"; }, s0 = q.at(0), s1 = q.at(800), sh = (g) => `M${R1(s0[0] + SHX - 34 - g)} ${R1(s0[1] + SHY)}L${R1(s1[0] + SHX * 2.2 - 60 - g)} ${R1(s1[1] - 60)}h${R1(120 + 2 * g)}L${R1(s0[0] + SHX + 34 + g)} ${R1(s0[1] + SHY)}Z`;
  // one group per tone, so that crossing shadows never add up
  return [[9, 0.15], [0, 0.25]].map(([g, a]) => `<g opacity="${a}" fill="${E.vig}"><path d="${one(g)}"/><path d="${b(g)}"/><path d="${sh(g)}"/></g>`).join("");
}
// ---- Pesta: she hangs in from the top edge after her rake
const ik = (a, b, l1, l2) => { const d = Math.min(Math.hypot(b[0] - a[0], b[1] - a[1]), (l1 + l2) * 0.998), p = (l1 * l1 - l2 * l2 + d * d) / (2 * d); return { elbow: clamp(p / d, 0.3, 0.62), bend: Math.sqrt(Math.max(0, l1 * l1 - p * p)) / d }; };
function pesta(R, q, u, t, more) {
  const dy = -500 * (1 - u + 0.36 * sm(0.8, 1.5, u)) + 5 * Math.sin(t * 1.1), hx = 706 + 6 * Math.sin(t * 0.7), hy = 330 + dy, k = 268, ak = 300, g1 = q.at(415), g2 = q.at(196), S1 = [hx - 150, hy - 210], S2 = [hx + 250, hy - 130];
  const reach = (S, g, sd, l1, l2) => ({ ...ik(S, g, l1, l2), sd }), A = reach(S1, g1, 1, 300, 300), B = reach(S2, g2, 1, 396, 412), o = { k: ak, t, pose: "grip", pole: q.deg, light: { cold: [0.6, -0.8], warm: WARM }, holding: "rake" };
  const far = HER.armHand(S1, null, { ...o, at: g1, bend: A.bend, elbow: A.elbow, sleeve: 0.24, owner: "her.R" }), near = HER.armHand(S2, null, { ...o, at: g2, bend: -B.bend, elbow: B.elbow, sleeve: 0.3, seed: 8, owner: "her.L" });
  // the red skirt at the edge: a wall of folds with the things of the houses on its cord
  const sx = hx - 706, X0 = (x, y) => [x + sx, y + dy], hem = Array.from({ length: 15 }, (_, i) => X0(lerp(1200, 740, i / 14), (i % 2 ? 560 : 528) + 16 * jj(i, 71) - 60 * sm(8, 14, i) + 2.5 * Math.sin(t * 1.7 + i))), sk = path([X0(760, 40), X0(960, -120), X0(1240, -160), ...hem.map((p) => [...p, 1])], true);
  let red = F(path(hem.concat([X0(760, 300), X0(1240, 200)]).map(([a, b]) => [a + 26, b + 34]), true), E.vig, 0.5) + INKED(sk, 12, M.skirt);
  let fo = ""; for (let i = 0; i < 8; i++) { const a = X0(800 + i * 42, 40), b = hem[13 - Math.round(i * 1.7)], m = [lerp(a[0], b[0], 0.5) + 14 * jj(i, 72), lerp(a[1], b[1], 0.5)]; fo += F(path([a, [m[0] - 13, m[1]], [b[0] - 22, b[1] + 8], [b[0] + 8, b[1] + 8], [m[0] + 9, m[1]]], true), M.skirtD, 0.9) + taper([[a[0] - 14, a[1]], [m[0] - 24, m[1]], [b[0] - 34, b[1] - 10]], 9, M.skirtL, 0.75) + taper([a, m, b], 6, E.ink, 0.75); }
  const pa = path([X0(980, 300), X0(1064, 286), X0(1074, 392), X0(990, 404)].map((p) => [...p, 1]), true); fo += INKED(pa, 7, M.patch) + [0, 1, 2, 3].map((i) => taper([X0(990 + i * 22, 306 - i * 3), X0(992 + i * 22, 288 - i * 3)], 5, M.patchL)).join("");
  red += clip(sk, fo + F(path([X0(740, -100), X0(880, 60), X0(900, 330), X0(820, 620), X0(700, 620)], true), E.vig, 0.5));
  const cord = [X0(800, 402), X0(880, 440), X0(970, 456), X0(1060, 440), X0(1150, 400)]; red += taper(cord, 15, E.ink) + taper(cord, 8, M.ropeL ?? M.rope) + [["spoon", 856, 430], ["shoe", 944, 452], ["key", 1012, 450], ["horse", 1072, 434]].map(([n, x, y], i) => CL.thing(n, X0(x, y), 118, 5 * Math.sin(t * 2.3 + i * 1.7) + 3 * Math.sin(t * 5.1 + i))).join("");
  const hu = HER.hunch({ x: 0, y: 0, k: 262, w: 1.2, t }), hump = `<g transform="translate(${R1(hx + 60)} ${R1(hy - 96)}) rotate(20)">${hu.svg}</g>`, neck = HER.neckPiece([hx + 60, hy - 170], [hx + 6, hy - 40], { k });
  const hd = HER.herHead({ x: hx, y: hy, k, yaw: -9, pitch: 14, roll: 7 + 1.4 * Math.sin(t * 0.9), t, eyeL: [-0.35 + 0.1 * Math.sin(t * 0.8), 0.75], eyeR: [0.75, -0.15 + 0.12 * Math.sin(t * 1.3)], slit: 0.3, lid: [0.05, 0.28], hair: 0.95, light: { side: -1, dark: 0.62, warm: 1, cold: 1 }, owner: "her", neckBase: [hx + 60, hy - 170], ...more });
  // her own shadow on the floor and the wall
  const sd = [[0, 0.3], [34, 0.2]].map(([g, a]) => F(path([[hx - 210 - g, -80], [hx - 170 - g, hy + 60], [hx - 60, hy + 230 + g], [hx + 190, hy + 270 + g], [hx + 520, hy + 330 + g], [1180, -80]], true), E.vig, a)).join("");
  return { floor: sd, back: red + hump + neck + hd.back + near.back + far.back, head: hd.front + hd.dust, near, far, hands: far.front + near.front, at: { hole: hd.at.hole, hands: [g1, g2].map((p) => p.map(R1)) } };
}
// ---- dust in the air: flat tongues that creep over the floor away from the teeth, and single flakes
function air(t, yT, amt) {
  let s = ""; for (let i = 0; i < 6; i++) { const x = lerp(-80, 1000, h2(i, 91)) + 60 * Math.sin(t * 0.35 + i * 2) + 26 * t, y = yT + 110 + 130 * h2(i, 92) + 300 * h2(i, 93) * (i % 2) - 16 * Math.sin(t * 0.5 + i), w = 190 + 150 * h2(i, 94), a = 0.1 * amt, P = (z) => [[-1, 0.25], [-0.55, -0.3], [0, -0.42], [0.5, -0.1], [1, -0.5], [0.62, 0.35], [0.1, 0.3], [-0.45, 0.42]].map(([p, q], j) => [x + p * w * z, y + q * 34 * z - p * 30 + 5 * Math.sin(t * 0.9 + j + i)]); s += F(path(P(1), true), DUL, a) + F(path(P(0.66), true), DUL, a); }
  for (let i = 0; i < 46; i++) { const p = 5 + 5 * h2(i, 95), x = (h2(i, 96) * 1160 + 22 * t * (0.5 + h2(i, 97)) + 14 * Math.sin(t * 0.8 + i)) % 1160 - 40, y = ((h2(i, 98) * 1900 - 30 * t * (0.3 + h2(i, 99))) % 1960 + 1960) % 1960 - 20, r = p * 0.42; s += `<path d="M${R1(x - r)} ${R1(y)}l${R1(r)} ${R1(-r * 1.2)}l${R1(r * 1.1)} ${R1(r)}l${R1(-r)} ${R1(r)}Z" fill="${x < 420 ? mix(M.ashL, M.rimW, 0.35) : M.ashL}" opacity="${R1(amt * (0.35 + 0.5 * h2(i, 90)))}"/>`; }
  return s;
}
const GLOW = (t) => { const a = uid("gl"), b = uid("gd"), f = 1 + 0.05 * Math.sin(t * 7.1) + 0.04 * Math.sin(t * 12.7 + 1); return { under: `<radialGradient id="${a}" gradientUnits="userSpaceOnUse" cx="-90" cy="1040" r="760"><stop offset="0" stop-color="${M.lit}" stop-opacity="${R1(5.2 * f) / 10}"/><stop offset=".45" stop-color="${M.lit}" stop-opacity=".26"/><stop offset="1" stop-color="${M.lit}" stop-opacity="0"/></radialGradient><g style="mix-blend-mode:screen"><rect x="-60" y="-60" width="1200" height="2040" fill="url(#${a})"/></g>`,
  over: `<radialGradient id="${b}" gradientUnits="userSpaceOnUse" cx="520" cy="860" r="1240"><stop offset=".3" stop-color="${E.vig}" stop-opacity="0"/><stop offset=".66" stop-color="${E.vig}" stop-opacity=".24"/><stop offset="1" stop-color="${E.vig}" stop-opacity=".66"/></radialGradient><rect x="-60" y="-60" width="1200" height="2040" fill="url(#${b})"/>` }; };

export function above(o = {}) {
  setLod(true);
  const { t = 0, dust = 1, handle = 0.8 } = o, u = o.u ?? 0, R = rakeAt(u, t), k = FLAT.k, [hx3, hy3] = R.T[3], v = (hy3 - FLAT.y) / k;
  const S = o.strand ?? (v < FLAT.v0 - 0.05 ? 0 : v < FLAT.v1 ? 0.7 * clamp((v - FLAT.v0 + 0.05) / (FLAT.v1 - FLAT.v0 + 0.05)) : 0.7 + 0.3 * clamp((v - FLAT.v1) / 0.55)), look = o.look ?? [lerp(-0.05, 0.3, sm(-1.6, -0.2, v)) * (1 - 0.8 * sm(0.4, 1.2, v)), lerp(-0.5, 0.05, sm(-1.6, 0.6, v))];
  const g = girl("flatAbove", { t, u: o.breath ?? 1, look, strand: S, hook: S > 0 && S < 0.7 ? [hx3, hy3] : undefined, handle, dust: 1, ...(o.expr ? { expr: o.expr } : {}), rim: { side: -1, col: M.rimW, a: 0.7 } });
  const gl = GLOW(t); dustTone(); const q = beamAndShaft(R), P = o.her === false ? null : pesta(R, q.q, u, t, o.her ?? {});
  const fl = floor(t), L = { floor: fl.earth + X.map((x, i) => groove(x, R.T[i][1], i) + crumbs(x, R.T[i][1], i)).join("") + fl.wall + (P?.floor ?? "") + gl.under, girl: g.all, shadow: shadowOf(R), rolls: R.T.map(([x, y], i) => roll(x, y, i, t, dust)).join(""), rake: R.T.map((p, i) => tooth(R.R[i], p, i)).join("") };
  // one low lump lies in front of every tip: the tooth stands IN the dust
  const feet = R.T.map(([x, y], i) => F(path([[x - 22, y + 10], [x - 15, y - 3], [x, y + 3], [x + 14, y - 4], [x + 23, y + 9], [x + 8, y + 19], [x - 10, y + 18]], true), DU) + F(path([[x - 18, y + 8], [x - 12, y + 1], [x - 1, y + 6], [x - 6, y + 13]], true), DUL, 0.85)).join("");
  L.teeth = L.rake; L.rake += feet; L.her = (P?.back ?? "") + q.shaft + (P?.hands ?? "") + q.beam + (P?.head ?? ""); L.air = air(t, R.y, dust) + gl.over;
  return { /* on her the shadow is thinner: she stays the clearest thing */ svg: L.floor + L.rolls + L.shadow + L.girl + `<g opacity=".3">${L.shadow}</g>` + L.rake + L.her + L.air, layers: L, at: { teeth: R.T.map((p) => p.map(R1)), beam: R.beam.map(R1), face: ABOVE.face, ...(P?.at ?? {}), strand: S, strandTip: g.at.strandTip, girl: g.at } };
}
