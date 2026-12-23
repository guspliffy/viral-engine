// The Toyol: THE PAINTER'S KIT (A1, 23 Dec 2026): hide, grown-in coins, starved limbs, the claw, ears, THE silver coin, spit. Truth: toyol-monster-v2b, crop-head, crop-body, key-i1-v2.
// ============================== USAGE ==============================
//   import * as TK from "./toyol-kit.mjs";    colours come from TY.M: TY.resetIds(); TY.mood(...) FIRST. Screen px everywhere. k = px per HW (its head's width).
//   LIGHT, the same option everywhere: rim = the moon { side: -1 | 1 (screen side it comes from), col, a } (default: ice blue, from the left; null = none), lamp = { side: -1 | 0 | 1, a 0..1, col } = the lamp from below (default a .7; null = none).
//   Everywhere too: seed, flat: "#hex" = the bare silhouette in one colour (no ink, no detail: shadows), dark 0..1 = everything sinks toward the black of the room, far true = the limb behind (colder, darker), lw px.
//   hide(P, o) -> svg     the bronze skin on ANY closed outline P = [[x, y], [x, y, 1 = a cut corner] ...]: 3 flat tones with a hand-cut shadow, rims, ink.
//        o = { k, lines: [[p, p, p] ...] (wrinkles you type: they thin at both ends), lights: [[p, p, p ..] ...] (closed lit planes, hideL), shades: [closed dark planes], crust: n (pale green patches, seeded) | [[x, y, r] ...],
//              coat, flow, coinR, cull (= coinSkin's), spine: [[x, y, r] ...] (bone knobs, back to front), open: true (no ink), inside: svg (your own, clipped, under the ink), id }
//   coinSkin(P, o) -> svg    rows of worn blank coins grown into the hide inside the outline P, overlapping like fish scales; coins near the edge turn away with the form by themselves.
//        o = { k, coat 0..1 (0 none, 1 full; the same places always fill first), flow deg | (x, y) => deg (the way the scales point: 90 = down), r px (default .062 k), gap 1 (rows closer < 1), cull: (x, y) => 0..1 (0 = never a coin here, 1 = first of all), max }
//   grown(x, y, r, { ang, sx, sy, v 0..4 }) -> svg    ONE thin worn coin in the skin (needs coinDefs() once per frame: hide / coinSkin / limb bring their own)
//   limb(pts, widths, o) -> { svg, back, at: { joints, end, dir (deg of the last bone) } }     a long starved limb through 2..4 points (root, joint, end): bone, sinew, big bony joint(s), ONE outline whatever the angle.
//        widths = the full width at each point px (default from k: thigh / upper arm .2, joint .23, wrist / ankle .115)       o = { k, coat, coins: n (single ones on the outer side), crust: n, bow: [deg-like bend of each bone, -.2..2], out: -1 | 1 (which side is the outer side), knob 1, root: false (open at the root: no ink there), owner }
//   claw(pose, o) -> { svg, under, over, at: { wrist, palm, grip, tips: [index, middle, last], hooks: [their points], thumb } }     THE HAND: one palm, a long thumb, three lobes that end in smooth hooks.
//        o = { x, y (WRIST), k, ang (screen deg the hand works toward: 0 right, 90 down, -90 up, 180 left), side 1 | -1 (as typed the THUMB is at the left of the way it works, seen from the wrist (up at ang 0); -1 = at its right), size 1,
//              u, to (blend to another pose, any pair; without `to`: count1..4 unfold their last finger with u 0..1), fdir (= limb().at.dir: wrist and forearm become one), joined: true (no line between them; reach() sets it), log: false (a foot: not logged as a hand), stub 1, owner, holds, touch, cover }
//        under = what goes BEHIND a thing held (palm, lobes), over = in front of it (thumb; for lift: the two hooks)
//        poses  open (palm up, waits) hold (a cushion under a foot; grip = where the heel lies) rest (hangs over a knee, a rim) poke (one hooked finger; grip = its point) count0..count4 (palm to us, ang -90) lift (two hooks over a seam; grip = the seam) flat (on boards) push (one claw behind a marble; grip) fist
//   clawAt(pose, { grip: [x, y], ... }) = the same with the pose's GRIP point on [x, y]; read .at.wrist for the arm
//   reach({ from, to (the hand's GRIP point), pose, bend 1 | -1 | -1..1 (elbow side), k, ang, side, len 1.9, poseTo + u (blend), ...limb and claw options, hand: {} }) -> { arm: svg, hand: claw(), joint, wrist }     arm + hand solved together: use this for acting. The elbow never pops: past the reach the arm stretches out straight, close by it folds.
//   ear({ x, y (root), k, side -1 | 1 (which way its torn edge looks), t, ang (deg, 90 = hangs), len 1 (x k), root: (t) => [x, y], aim: (t) => deg, up 0..1 + ceil: y (stands and bends sideways under a roof at y), w 1, unfold 0..1, inner true }) -> svg     torn, veined, wet leaf; root / aim make it swing after the head (chain())
//   shareCoins(() => svg, dark) -> svg: ONE set of coin defs for all the parts drawn inside (use it once round a whole figure: 5 KB less per part)
//   coin(x, y, r, { turn 0..1 (0 face, .5 on edge, 1 the other face, blank too), tilt deg, shine 0..1, ang }) -> svg     THE silver coin, the only bright silver in the film
//   spit(x, y, len, w, { sway, drop }) -> svg      string(P, w) -> svg = the thick red string      batik(P, k, o) -> svg = the torn cloth       crust(x, y, r, seed)      coinDefs() -> svg
// Pure functions of their arguments; hash seeds only.
import * as TY from "../../legend-toy-look.mjs";
import { path, sample, tubePts, f1 } from "./kun-hands.mjs";
import { chain } from "../stock/life.mjs";
import { logArm, logHand } from "../../limbs.mjs";
export { path, sample, tubePts, f1 };
const { M, E, hash, clamp, lerp, mix } = TY;
export const D = Math.PI / 180;
export const sm = (u) => { const v = clamp(u); return v * v * (3 - 2 * v); };
export const rot = ([x, y], a) => { const c = Math.cos(a * D), s = Math.sin(a * D); return [x * c - y * s, x * s + y * c]; };
export const lwOf = (k) => clamp(k * 0.0155, 3.5, 9);
// one ink stroke: sharp at both ends, full in the middle; as few points as it needs (a third of the size of kun-hands' line)
export const taperLine = (P, w, o = {}) => {
  let Q = P.map((p) => [p[0], p[1]]); if (Q.length === 2) Q = [Q[0], [(Q[0][0] + Q[1][0]) / 2, (Q[0][1] + Q[1][1]) / 2], Q[1]];
  const n = Q.length - 1, L = [], R = []; for (let i = 1; i < n; i++) { const a = Q[i - 1], b = Q[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = w * .56, x = -(b[1] - a[1]) / l * h, y = (b[0] - a[0]) / l * h; L.push([Q[i][0] + x, Q[i][1] + y]); R.unshift([Q[i][0] - x, Q[i][1] - y]); }
  return `<path d="${path([[...Q[0], 1], ...L, [...Q[n], 1], ...R])}" fill="${o.col ?? E.ink}"/>`; };
// THE PEN: many short strokes, sharp at both ends, in ONE path (a fifth of taperLine's weight). L = [[a, b | a, middle, b], width] ...
export const pen = (L, col = E.ink, op) => { let d = ""; for (const [P, w] of L) { const a = P[0], b = P[P.length - 1], m = P.length > 2 ? P[1] : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], X = b[0] - a[0], Y = b[1] - a[1], l = Math.hypot(X, Y) || 1, nx = -Y / l * w, ny = X / l * w, cx = 2 * m[0] - (a[0] + b[0]) / 2 - a[0], cy = 2 * m[1] - (a[1] + b[1]) / 2 - a[1]; d += `M${f1(a[0])} ${f1(a[1])}q${f1(cx + nx)} ${f1(cy + ny)} ${f1(X)} ${f1(Y)}q${f1(cx - X - nx)} ${f1(cy - Y - ny)} ${f1(-X)} ${f1(-Y)}`; } return d ? `<path d="${d.replace(/ -/g, "-").replace(/\b0\./g, ".")}" fill="${col}"${op ? ` opacity="${op}"` : ""}/>` : ""; };
export const dens = (k) => clamp((k - 190) / 480, 0.3, 1);      // how much pen work a figure of this size carries
// hatching along the shade side of a closed outline: strokes that start at the edge and run inward, slanted
export function hatch(P, o = {}) {
  const S = sample([...P, P[0]].map((p) => [p[0], p[1]]), 3), st = o.step ?? 18, len = o.len ?? 40, w = o.w ?? 2, dir = o.dir ?? [.3, .95], L = []; let ar = 0, acc = 0, i0 = 0; for (let i = 1; i < S.length; i++) ar += S[i - 1][0] * S[i][1] - S[i][0] * S[i - 1][1];
  const g = ar > 0 ? 1 : -1;
  for (let i = 1; i < S.length; i++) { const a = S[i - 1], b = S[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, nx = ty * g, ny = -tx * g, sh = nx * dir[0] + ny * dir[1]; acc += l; while (acc > st) { acc -= st; i0++; if (sh < .15) continue; const u = 1 - acc / l, h = (n) => hash(i0 + (o.seed ?? 1) * 7, n), q = len * (.35 + .8 * h(1)) * clamp(.4 + sh), x = a[0] + (b[0] - a[0]) * clamp(u), y = a[1] + (b[1] - a[1]) * clamp(u), sl = .45 * g; L.push([[[x, y], [x + (-nx * .5 + tx * sl * .35) * q, y + (-ny * .5 + ty * sl * .35) * q], [x + (-nx + tx * sl) * q, y + (-ny + ty * sl) * q]], w * (.6 + .7 * h(2))]); } }
  return L;
}
export const RIM = { side: -1, a: 1 }, LAMP = { side: 0, a: 0.7 };
const rimOf = (o) => (o.rim === undefined ? RIM : o.rim), lampOf = (o) => (o.lamp === undefined ? LAMP : o.lamp);
const NIGHT = "#0b0d14";
// the light from below when the caller names no colour: lamp gold; where only the moon shines it is its cold bounce from the boards
export const below = () => { const [a, b, u] = TY.moodNow(), w = (m) => ({ moon: 1, rain: .9, cold: .3 }[m] ?? 0); return mix(E.rim, "#6f9dbd", lerp(w(a), w(b), u)); };
// the tones of the hide for one part
export function tones(o = {}) {
  let f = M.hide, s = M.hideD, l = M.hideL; const la = lampOf(o)?.a ?? 0;
  if (o.far) { f = mix(mix(f, M.hide2, 0.45), s, 0.35); l = mix(l, f, 0.55); s = mix(s, NIGHT, 0.3); }
  if (la < 0.7) l = mix(l, f, (0.7 - la) * 0.5);
  const d = clamp(o.dark ?? 0); if (d) { f = mix(f, NIGHT, d * 0.85); s = mix(s, NIGHT, d); l = mix(l, NIGHT, d * 0.75); }
  return { f, s, l };
}
export const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
export const box = (P) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of P) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); } return [a, b, c, d]; };
// several overlapping forms as ONE body: ink round all of them, moon rim, lamp rim, dark tone, lit tone, then what lies inside
export function union(ds, { w, f, s, rim = null, rimW = 4, lamp = null, lampW = 3, lit = [0, 0], inside = "", flat = null, open = false }) {
  const id = TY.uid("u"), use = ds.map((_, i) => `<use href="#${id}_${i}"/>`).join(""), at = (x, y, fill) => `<g fill="${fill}" transform="translate(${f1(x)} ${f1(y)})">${use}</g>`;
  if (flat) return ds.map((d) => `<path d="${d}" fill="${flat}"/>`).join("");
  let body = "", rx = 0, ry = 0;
  if (rim && (rim.a ?? 1) > 0) { rx = -rim.side * rimW * 0.8; ry = rimW; body += at(0, 0, mix(s, rim.col ?? E.moonRim, (rim.a ?? 1) * 0.85)); }
  body += at(rx, ry, s) + at(rx + lit[0], ry + lit[1], f);
  let defs = `<defs>${ds.map((d, i) => `<path id="${id}_${i}" d="${d}"/>`).join("")}</defs><clipPath id="${id}c">${use}</clipPath>`, out;
  if (lamp && (lamp.a ?? 1) > 0) {
    const lx = -(lamp.side ?? 0) * lampW * 0.8, ly = -lampW;
    defs += `<clipPath id="${id}g">${ds.map((_, i) => `<use href="#${id}_${i}" x="${f1(lx)}" y="${f1(ly)}"/>`).join("")}</clipPath>`;
    out = at(0, 0, mix(f, lamp.col ?? below(), (lamp.a ?? 1) * 0.9)) + `<g clip-path="url(#${id}g)">${body}${inside}</g>`;
  } else out = body + inside;
  return defs + (open ? "" : `<g fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round">${use}</g>`) + `<g clip-path="url(#${id}c)">${out}</g>`;
}

// ================================================================ the worn coins
// unit: radius 10, seen at a slant: thin disc, bright worn edge toward the light, a second ring, a black gap under it. 0 plain, 1 dull and dented, 2 verdigris, 3 half sunk in the skin, 4 the bright one (1 in 6).
let DEF = "", HOLD = false;
// one <defs> for many parts: shareCoins(() => svg, dark) -> svg with ONE set of coins for everything drawn inside (saves 5 KB per part)
export function shareCoins(f, dark = 0) { const d = coinDefs(dark), h = HOLD; HOLD = true; try { const r = f(); return typeof r === "string" ? d + r : [d, r]; } finally { HOLD = h; } }
export function coinDefs(dark = 0) {
  if (HOLD) return ""; const N = (q, a = .8) => mix(q, NIGHT, clamp(dark) * a);
  DEF = TY.uid("k"); const c = N(mix(M.coin, M.coinL, .12)), d = N(M.coinD), l = N(M.coinL, .7), i = E.ink, ring = "M0-10C6-10.300 10.200-5.600 10-.1 9.800 5.800 5.600 10.100-.2 10-6 9.900-10.200 5.500-10-.2-9.800-6-5.800-9.800 0-10Z";
  const base = (f, e, a) => `<path d="${ring}" transform="translate(.8 3.600) scale(1.050)" fill="${N(mix(M.hideD, i, .8))}"/><path d="${ring}" transform="translate(.3 1.900)" fill="${mix(d, i, .25)}" stroke="${i}" stroke-width="1.500"/><path d="${ring}" fill="${f}" stroke="${i}" stroke-width="1.100"/><path d="M9.300-3C10 4 5.500 9.300-.5 9.300-4.500 9.200-7.500 7.400-8.800 4.400-3 7.500 5 5.500 9.300-3Z" fill="${d}" opacity=".6"/>${a}<path d="${ring}" transform="scale(.7)" fill="none" stroke="${mix(d, i, .45)}" stroke-width="1.400"/><path d="M-5.300-4C-3.600-6.200-1.400-6.800 1-6.500" fill="none" stroke="${e}" stroke-width=".9" opacity=".7"/><path d="M-9 3.500C-10.100-3.600-5.800-9.300.4-9.300 4.400-9.300 7.400-7.400 8.900-4 5.800-7 2.800-7.600 0-7.500-4.700-7.300-7.500-3.200-9 3.500Z" fill="${e}"/>`;
  return `<defs><g id="${DEF}0">${base(c, l, `<path d="M-3.500 2.500L2-3.500M-.5 4L3.500-.5" stroke="${l}" stroke-width=".8" opacity=".55"/>`)}</g>` +
    `<g id="${DEF}1">${base(mix(c, d, .32), mix(l, c, .35), `<path d="M-4-3C-1-4 2-2 1 1-1 3-4 1-4-3Z" fill="${d}" opacity=".8"/><path d="M2 2L5 5M4 1L6 2.500" stroke="${i}" stroke-width=".6"/>`)}</g>` +
    `<g id="${DEF}2">${base(mix(c, M.hide, .4), mix(l, c, .3), `<path d="M-9 0C-7-5-3-2-3 1-1 3 1 4-1 7-5 9.500-9 5-9 0ZM3-6C6-6 8-3 6-2 4-1 2-4 3-6Z" fill="${N(M.crust)}"/><path d="M-6 2L-5 4M-4 5L-3 6" stroke="${N(M.crustD)}" stroke-width="1.300" stroke-linecap="round"/>`)}</g>` +
    `<g id="${DEF}3">${base(mix(c, d, .2), l, "")}<path d="M-11 3.500C-8-1.500-3 .5 1-2.500 5-4.500 8-3.500 11-6.500 9-12.500-1-13-6-10.500-10-8-12.500-2-11 3.500Z" fill="${N(mix(M.hide, M.hideD, .35))}"/><path d="M-11 3.500C-8-1.500-3 .5 1-2.500 5-4.500 8-3.500 11-6.500" fill="none" stroke="${i}" stroke-width="1.700"/><path d="M-6-1.500L-7-5M0-2.500L-.5-6.500M6-5L6-8.500" stroke="${i}" stroke-width=".9"/></g>` +
    `<g id="${DEF}4">${base(mix(c, l, .5), mix(l, "#ffffff", .25), `<path d="M-5 3.500L3.500-5.500 5.500-4-2 5Z" fill="${l}" opacity=".7"/>`)}</g></defs>`;
}
// the drawing inside is turned back: whatever the slant, light comes from above and the gap lies below
export const grown = (x, y, r, o = {}) => { const v = o.v ?? 0, sx = (o.sx ?? 1) * r / 10, sy = (o.sy ?? 0.7) * r / 10, a = (o.ang ?? 0) * D, c = Math.cos(a), n = Math.sin(a), r3 = (q) => Math.round(q * 100) / 100, q = r3((sx - sy) * c * n); return `<use href="#${DEF}${v}" transform="matrix(${r3(sx * c * c + sy * n * n)} ${q} ${q} ${r3(sx * n * n + sy * c * c)} ${f1(x)} ${f1(y)})"/>`; };
const variant = (h) => (h < 0.34 ? 0 : h < 0.6 ? 1 : h < 0.71 ? 2 : h < 0.835 ? 3 : 4);
export function coinSkin(P, o = {}) { return coinDefs(o.dark) + scales(P, o); }
function scales(P, o) {
  const k = o.k ?? 430, coat = clamp(o.coat ?? 0.55), seed = o.seed ?? 3, r = o.r ?? 0.062 * k, flow = typeof o.flow === "function" ? o.flow : () => o.flow ?? 90, gap = o.gap ?? 1, B = box(P), L = [];
  if (coat <= 0 || o.flat) return "";
  const dy = r * 1.2 * gap, dx = r * 1.92 * gap, S = P.length > 40 ? P : sample([...P, P[0]].map((p) => [p[0], p[1]]), 5);
  for (let j = 0, y = B[1]; y < B[3] + r; y += dy, j++) for (let i = 0, x = B[0] + (j % 2) * dx / 2; x < B[2] + r; x += dx, i++) {
    const h = (n) => hash(seed * 17 + j * 101 + i, n), px = x + (h(1) - 0.5) * r * 0.75, py = y + (h(2) - 0.5) * r * 0.5; if (!inside(P, px, py)) continue;
    let dm = 1e9, nx = 0, ny = 1; for (let q = 1; q < S.length; q++) { const a = S[q - 1], b = S[q], vx = b[0] - a[0], vy = b[1] - a[1], u = clamp(((px - a[0]) * vx + (py - a[1]) * vy) / (vx * vx + vy * vy || 1)), ex = px - a[0] - vx * u, ey = py - a[1] - vy * u, d = Math.hypot(ex, ey); if (d < dm) { dm = d; nx = ex; ny = ey; } }
    const c = o.cull ? o.cull(px, py) : 1; if (c <= 0) continue;
    // places come in clusters: neighbours fill together, bare hide stays between the clusters until late
    const cl = 0.5 + 0.5 * Math.sin(px / r * 0.42 + seed) * Math.cos(py / r * 0.36 + seed * 1.7), rank = 0.62 * (1 - cl) + 0.3 * h(3) + 0.35 * (1 - c), g = clamp((coat * 1.02 - rank) * 9); if (g <= 0) continue;
    const e = clamp(dm / (r * 2.6)), sq = 0.36 + 0.36 * Math.sqrt(e) + 0.1 * (h(7) - .5), a = Math.atan2(ny, nx) / D, f = flow(px, py);
    L.push([px, py, r * (0.84 + 0.34 * h(4)) * (0.4 + 0.6 * g), (e < 0.7 ? a + 90 : f - 90) + (h(5) - 0.5) * 34, sq, variant(h(6)), py * Math.sin(f * D) + px * Math.cos(f * D)]);
  }
  L.sort((a, b) => b[6] - a[6]);   // the upper scale lies over the lower one
  return L.slice(0, o.max ?? 400).map((c) => grown(c[0], c[1], c[2], { ang: c[3], sy: c[4], v: c[5] })).join("");
}

// ================================================================ skin
export function crust(x, y, r, seed = 1, sq = 0.7, dark = 0) {
  const cr = mix(M.crust, NIGHT, dark * .8), cd = mix(M.crustD, NIGHT, dark * .8);
  const P = Array.from({ length: 13 }, (_, i) => { const a = i / 13 * 6.283, q = r * (0.78 + 0.3 * Math.sin(a * 3 + seed) + 0.34 * (hash(seed, i) - .4)); return [x + Math.cos(a) * q, y + Math.sin(a) * q * sq]; });
  let s = `<path d="${path(P)}" fill="${mix(cr, cd, .3)}" stroke="${mix(cd, E.ink, .35)}" stroke-width="${f1(Math.max(1.1, r * 0.1))}"/>`; const K = [];
  for (let i = 0; i < 4; i++) { const u = x + (hash(seed, i + 20) - 0.5) * r * 1.2, v = y + (hash(seed, i + 30) - 0.5) * r * sq, w = r * (.12 + .16 * hash(seed, i + 40)); K.push([[[u - w, v], [u, v - w * .5], [u + w, v + w * .3]], r * .09]); }
  return s + pen(K, mix(cd, E.ink, .3));
}
export function hide(P, o = {}) {
  const d = path(P), k = o.k ?? 430, seed = o.seed ?? 1, lw = o.lw ?? lwOf(k), T = tones(o), rim = rimOf(o), lamp = lampOf(o), B = box(P), W = B[2] - B[0], H = B[3] - B[1], sd = rim?.side ?? -1;
  if (o.flat) return `<path d="${d}" fill="${o.flat}"/>`;
  let s = "";
  const off = Math.min(W, H) * 0.09;
  (o.shades ?? []).forEach((L) => { s += `<path d="${path(L)}" fill="${T.s}"/>`; });
  (o.lights ?? []).forEach((L) => { s += `<path d="${path(L)}" fill="${T.l}" opacity=".75"/>`; });
  const cr = Array.isArray(o.crust) ? o.crust : Array.from({ length: o.crust ?? 0 }, (_, i) => { for (let q = 0; q < 12; q++) { const x = lerp(B[0], B[2], hash(seed * 9 + i, q)), y = lerp(B[1], B[3], hash(seed * 9 + i, q + 40)); if (inside(P, x, y)) return [x, y, k * (0.022 + 0.03 * hash(seed + i, 7))]; } return null; }).filter(Boolean);
  if ((o.dark ?? 0) < 0.6) cr.forEach((c, i) => { s += crust(c[0], c[1], c[2], seed * 5 + i, .7, o.dark); });
  (o.lines ?? []).forEach((L, i) => { s += taperLine(L, lw * (0.42 + 0.3 * hash(seed, i + 60))); });
  if (o.hatch !== 0 && (o.dark ?? 0) < .8) { const q = dens(k); s += pen(hatch(P, { step: k * lerp(.075, .042, q), len: k * .13 * (o.hatch ?? 1), w: lw * .26, dir: [-sd * .45, .9], seed })); }
  if (o.inside) s += o.inside;
  if (o.coat) s += coinDefs(o.dark) + scales(P, { ...o, k, r: o.coinR });
  (o.spine ?? []).forEach(([x, y, r], i) => { s += `<path d="${path([[x - r * .8, y + r * .75], [x - r * .62, y - r * .35], [x, y - r], [x + r * .62, y - r * .35], [x + r * .8, y + r * .75], [x, y + r]])}" fill="${T.s}" stroke="${E.ink}" stroke-width="${f1(lw * .7)}"/><path d="${path([[x - r * .42, y + r * .2], [x - r * .32, y - r * .4], [x, y - r * .72], [x + r * .3, y - r * .36], [x + r * .1, y - r * .1]])}" fill="${rim ? mix(T.l, rim.col ?? E.moonRim, .5 * (rim.a ?? 1)) : T.l}"/>`; });
  return union([d], { w: lw, f: T.f, s: T.s, rim, rimW: lw * 0.9, lamp, lampW: lw * 0.75, lit: [-sd * off * 0.2, off], inside: s, open: o.open });
}

// ================================================================ limbs
export function limb(pts, widths, o = {}) {
  const k = o.k ?? 430, N = pts.length, seed = o.seed ?? 2, lw = o.lw ?? lwOf(k) * 0.85, T = tones(o), rim = rimOf(o), lamp = lampOf(o), out = o.out ?? 1, knob = o.knob ?? 1;
  const W = widths ?? (N === 2 ? [0.17, 0.115] : N === 3 ? [0.2, 0.23, 0.115] : [0.2, 0.23, 0.2, 0.12]).map((v) => v * k), ds = [], bones = []; let s = "";
  for (let i = 0; i < N - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy, ny = ux, bw = (o.bow?.[i] ?? 0) * L;
    const C = sample([a, [lerp(a[0], b[0], .5) + nx * bw, lerp(a[1], b[1], .5) + ny * bw], b], 5), w0 = W[i] * (i ? 0.72 : 1), w1 = W[i + 1] * (i === N - 2 ? 1 : 0.8);
    // starved: full at the root, hollow behind the joint, a little calf / forearm, bone at the end
    const wf = (u) => (lerp(w0, w1, u) * (1 - 0.36 * Math.sin(Math.PI * clamp(u * 1.12 - .1))) + (i ? 0.13 * W[i] * Math.exp(-(((u - .27) / .16) ** 2)) : 0)) / 2;
    ds.push(path(tubePts(C, wf, { tip: true, root: i > 0 || o.root !== false }))); bones.push({ a, b, C, L, ux, uy, nx, ny, wf });
  }
  const joints = [];
  for (let i = 1; i < N - 1; i++) {
    const p = pts[i], r = W[i] / 2 * knob, A = bones[i - 1], B = bones[i], ox = A.ux - B.ux, oy = A.uy - B.uy, l = Math.hypot(ox, oy) || 1, x = l > .15 ? ox / l : A.nx, y = l > .15 ? oy / l : A.ny, q = [-y, x];   // [x, y] = outward, the way the knee points
    const at = (u, v) => [p[0] + x * u * r + q[0] * v * r, p[1] + y * u * r + q[1] * v * r]; joints.push({ p, r, at });
    ds.push(path([at(.86, .12), at(.9, .5), at(.62, .86), at(.02, .92), at(-.6, .72), at(-.95, 0), at(-.6, -.74), at(.1, -.96), at(.68, -.86), at(.97, -.4)]));      // two lumps of bone
  }
  if (o.flat) return { svg: union(ds, { flat: o.flat }), at: { joints: pts.slice(1, -1), end: pts[N - 1], dir: Math.atan2(bones[N - 2].uy, bones[N - 2].ux) / D } };
  const P = (b, u, v) => { const q = b.C[Math.round(clamp(u) * (b.C.length - 1))], q0 = clamp(u) * (b.C.length - 1), i0 = Math.min(b.C.length - 2, Math.floor(q0)), f = q0 - i0, h = b.wf(u) * v; void q; return [lerp(b.C[i0][0], b.C[i0 + 1][0], f) + b.nx * h, lerp(b.C[i0][1], b.C[i0 + 1][1], f) + b.ny * h]; };
  let coins = ""; const nc = Math.round((o.coins ?? 0) * (0.35 + 0.65 * clamp(o.coat ?? .55)));
  bones.forEach((b, i) => {
    const h = (n) => hash(seed * 13 + i, n), j = (n, a) => (h(n) - .5) * a;
    const wide = b.L > 1.2 * W[i];
    s += `<path d="${path([P(b, .12, .15), P(b, .35, .05), P(b, .62, .12), P(b, .9, 0), P(b, .7, .5), P(b, .4, .55), P(b, .2, .6)].map((p) => p))}" fill="${T.l}" opacity=".5"/>`;   // the bone under the skin, in the lamp light
    if (wide) { const sh = Math.sign(b.nx * -(rim?.side ?? -1) * .45 + b.ny * .9) || 1, q = dens(k), K = [], n = Math.round(clamp(b.L / (k * .075), 3, 17) * (.4 + .6 * q));
      // two sinews that stand off the bone, from joint to joint; between them the skin falls in
      s += `<path d="${path([P(b, .1, sh * .95), P(b, .3, sh * .5), P(b, .6, sh * .42), P(b, .92, sh * .9), P(b, .6, sh * 1.1), P(b, .3, sh * 1.1)])}" fill="${T.s}" opacity=".8"/>` + taperLine([P(b, .02, -.42 + j(1, .2)), P(b, .3, -.16), P(b, .66, -.34 + j(2, .2)), P(b, .98, -.2)], lw * .6) + taperLine([P(b, .06, .5), P(b, .34, .3 + j(3, .2)), P(b, .7, .42), P(b, .97, .2)], lw * .52);
      K.push([[P(b, .5, .02), P(b, .7, -.04), P(b, .94, .06)], lw * .3], [[P(b, .16, .08), P(b, .28, .02), P(b, .42, .12)], lw * .26], [[P(b, .2, -.72), P(b, .38, -.52), P(b, .54, -.66)], lw * .3]);
      for (let c = 0; c < n; c++) { const u = .08 + .84 * (c + h(50 + c) * .7) / n, z = .25 + .4 * h(70 + c); K.push([[P(b, u, sh * 1.02), P(b, u + .012, sh * (1 - z * .5)), P(b, u + .035 * h(90 + c), sh * (1 - z))], lw * (.18 + .14 * h(80 + c))]); }
      s += pen(K); }
    if ((o.dark ?? 0) < .6) for (let c = 0; c < (o.crust ?? 1); c++) { const u = .2 + .6 * h(20 + c), p = P(b, u, out * (.1 + .6 * h(30 + c))); s += `<g transform="rotate(${f1(Math.atan2(b.uy, b.ux) / D)} ${f1(p[0])} ${f1(p[1])})">${crust(p[0], p[1], W[i] * (.17 + .12 * h(40 + c)), seed * 3 + i * 7 + c, .55, o.dark)}</g>`; }
  });
  joints.forEach(({ r, at }) => {   // the bony knob: a lit cap, folds in the crook
    s += `<path d="${path([at(.62, -.35), at(.7, .1), at(.45, .5), at(.2, .2), at(.25, -.3)])}" fill="${T.l}" opacity=".7"/>`;
    for (const [u, a] of [[.05, .72], [-.22, .6], [-.5, .42]]) s += taperLine([at(u - .1, -a), at(u + .16, -a * .3), at(u + .14, a * .35), at(u - .12, a)], lw * .5);
    s += `<path d="${path([at(.72, -.86), at(.86, -.46), at(.6, -.3), at(.4, -.56)])}" fill="${T.l}" opacity=".8"/>` + pen([[[at(.92, -.1), at(.62, .04), at(.36, -.02)], lw * .42], [[at(.86, -.72), at(.5, -.72), at(.22, -.56)], lw * .32], [[at(.84, .8), at(.45, .74), at(.18, .55)], lw * .32], [[at(.5, -1), at(.3, -.8), at(.02, -.76)], lw * .26], [[at(.45, 1), at(.2, .82), at(-.1, .74)], lw * .26]]);
  });
  if (nc) { coins = coinDefs(o.dark); const b0 = bones; for (let c = 0; c < nc; c++) { const h = (n) => hash(seed * 31 + c, n), i = c % 3 === 2 && b0.length > 1 ? 1 : 0, b = b0[i], u = i ? .16 + .1 * (c / 3) : .1 + .74 * c / Math.max(1, nc), p = P(b, u, out * (.38 + .34 * h(2))), r = k * (.036 + .014 * h(3)); coins += grown(p[0], p[1], r, { ang: Math.atan2(b.uy, b.ux) / D + 90 * (out > 0 ? 1 : -1) + 90 + (h(4) - .5) * 24, sy: .5 + .2 * h(5), v: variant(h(6)) }); } }
  const e = bones[N - 2], m = Math.max(...W);
  const svg = union(ds, { w: lw, f: T.f, s: T.s, rim, rimW: lw * 0.85, lamp, lampW: lw * 0.7, lit: [m * 0.05 * -(rim?.side ?? -1), m * 0.17], inside: s + coins });
  return { svg, at: { joints: pts.slice(1, -1), end: pts[N - 1], dir: Math.atan2(e.uy, e.ux) / D } };
}

// ================================================================ the hand
// units: 1 = wrist to the tip of the middle lobe (without its hook), an open hand; wrist at 0,0, works to the right, thumb up (-y).
// F = [index, middle, last]: [base, mid, tip, half width, hook vector, bend of the hook]; T the thumb the same; grip; over = the parts in front of the thing held
const PO = {}, PALM = [[0, -.1], [.14, -.165], [.33, -.21], [.47, -.175], [.52, 0], [.47, .17], [.33, .2], [.14, .15], [0, .1]], BALL = [[0, -.1], [.12, -.19], [.28, -.24], [.42, -.2], [.47, 0], [.42, .2], [.28, .23], [.1, .17], [0, .1]];
const add = (n, o) => { PO[n] = { palm: PALM, over: "", front: "", ...o }; };
const fold = [[[.53, -.135], [.47, -.125], [.385, -.105], .084, [-.14, .025], .3], [[.56, 0], [.49, .005], [.4, .015], .086, [-.145, .01], .3], [[.52, .135], [.46, .13], [.375, .12], .08, [-.135, -.01], .3]];
const up = [[[.36, -.13], [.62, -.21], [.85, -.25], .078, [.27, .02], -.25], [[.4, 0], [.7, .005], [.98, -.005], .08, [.29, .04], -.25], [[.36, .13], [.6, .2], [.82, .255], .074, [.26, .07], -.25]];
const thumbIn = [[.1, -.1], [.25, -.24], [.39, -.13], .086, [.16, .1], .3], thumbUp = [[.1, -.1], [.22, -.36], [.36, -.56], .08, [.2, -.15], .25];
add("open", { F: [[[.38, -.12], [.64, -.17], [.83, -.24], .078, [.2, -.17], -.35], [[.41, 0], [.7, .02], [.93, -.03], .08, [.23, -.17], -.35], [[.37, .13], [.6, .2], [.78, .2], .074, [.21, -.14], -.35]], T: [[.1, -.09], [.22, -.31], [.38, -.44], .084, [.19, -.13], -.3], grip: [.45, -.05] });
add("hold", { F: [[[.4, -.1], [.66, -.17], [.8, -.36], .078, [.05, -.25], -.35], [[.42, .01], [.74, -.02], [.93, -.2], .082, [.09, -.26], -.35], [[.38, .13], [.7, .16], [.93, .02], .078, [.14, -.24], -.35]], T: [[.1, -.08], [.18, -.3], [.35, -.42], .085, [.21, -.05], .35], grip: [.45, -.16], over: "T" });
add("rest", { F: [[[.36, -.12], [.6, -.12], [.76, .02], .078, [.07, .24], .3], [[.38, 0], [.64, .03], [.8, .17], .08, [.05, .25], .3], [[.35, .13], [.56, .18], [.69, .31], .075, [.02, .24], .3]], T: [[.1, -.08], [.27, -.23], [.46, -.22], .08, [.2, .1], .3], grip: [.5, .06] });
add("poke", { palm: BALL, F: [[[.34, -.14], [.62, -.25], [.9, -.13], .076, [.13, .25], .35], fold[1], fold[2]], T: [[.1, -.1], [.28, -.2], [.46, -.03], .084, [.17, .08], .3], grip: [1.03, .12], front: "12T" });
add("push", { palm: BALL, F: [[[.34, -.14], [.62, -.21], [.88, -.13], .076, [.2, .19], .35], fold[1], fold[2]], T: [[.1, -.1], [.25, -.27], [.44, -.28], .084, [.2, .03], .3], grip: [1.08, .06], front: "12" });
add("lift", { F: [[[.38, -.12], [.64, -.2], [.83, -.1], .078, [.09, .26], .3], [[.4, .02], [.68, -.02], [.87, .08], .08, [.07, .27], .3], [[.36, .14], [.54, .17], [.62, .28], .075, [-.03, .2], .3]], T: [[.1, -.09], [.26, -.2], [.42, -.1], .084, [.14, .14], .3], grip: [.86, .04], over: "01" });
add("flat", { F: [[[.36, -.13], [.6, -.24], [.8, -.3], .078, [.25, .0], .2], [[.4, 0], [.68, .0], [.92, .01], .08, [.27, .05], .2], [[.36, .13], [.58, .22], [.77, .3], .074, [.24, .1], .2]], T: [[.1, -.09], [.2, -.34], [.34, -.5], .082, [.2, -.08], .25], grip: [.45, 0] });
add("fist", { palm: BALL, F: fold, T: thumbIn, grip: [.35, 0], front: "012T" });
add("count0", { F: fold, T: thumbIn, grip: [.45, 0], front: "012T" });
for (let c = 1; c < 5; c++) add("count" + c, { F: [0, 1, 2].map((i) => (i < c ? up[i] : fold[i])), T: c === 4 ? thumbUp : thumbIn, grip: [.45, 0], front: "012T", palmSeen: true }); PO.count0.palmSeen = PO.open.palmSeen = PO.hold.palmSeen = true;
export const CLAWS = Object.keys(PO);
const L2 = (a, b, u) => a.map((v, i) => (Array.isArray(v) ? L2(v, b[i], u) : lerp(v, b[i], u)));
const poseOf = (pose, o) => { const A = PO[pose]; if (!A) throw new Error(`toyol claw: no pose "${pose}" (have ${CLAWS.join(", ")})`); let B = null, u = clamp(o.u ?? 1), a = A; if (o.to) { B = PO[o.to]; if (!B) throw new Error(`toyol claw: no pose "${o.to}"`); u = clamp(o.u ?? 0); } else if (/^count[1-4]$/.test(pose) && u < 1) { a = PO["count" + (+pose[5] - 1)]; B = A; }
  if (!B || u <= 0) return a; if (u >= 1) return B; const q = u < .5 ? a : B; return { palm: L2(a.palm, B.palm, u), F: L2(a.F, B.F, u), T: L2(a.T, B.T, u), grip: L2(a.grip, B.grip, u), over: q.over, front: q.front, palmSeen: q.palmSeen }; };
export const handLen = (k, size = 1) => 0.52 * k * size;
export function claw(pose, o = {}) {
  const k = o.k ?? 430, u1 = handLen(k, o.size ?? 1), sd = o.side ?? 1, ang = o.ang ?? 0, Q = poseOf(pose, o), lw = o.lw ?? lwOf(k) * .85, T = tones(o), rim = rimOf(o), lamp = lampOf(o), X = o.x ?? 540, Y = o.y ?? 960;
  const S = ([x, y, c]) => { const q = rot([x * u1, y * sd * u1], ang); return c ? [X + q[0], Y + q[1], c] : [X + q[0], Y + q[1]]; }, C = E.ink;
  const finger = (f, root = false) => { let [b, m, t, w] = f; if (Math.hypot(t[0] - b[0], t[1] - b[1]) < .07) { const x = (b[0] + t[0]) / 2, y = (b[1] + t[1]) / 2; b = [x - .03, y]; m = [x, y]; t = [x + .04, y]; } const L = sample([b, m, t], 5).map((p) => S(p)); return { d: path(tubePts(L, (s) => w * u1 * (s < .5 ? lerp(1.02, .93, s * 2) : lerp(.93, .84, s * 2 - 1)), { root })), L, w: w * u1 }; };
  // a hook: a smooth horn that grows out of the round tip, the root wrapped by the lobe
  const hook = (f) => { const [, m, t, w, v, bn] = f, l = Math.hypot(v[0], v[1]) || 1e-3, n = [-v[1] / l, v[0] / l], dd = Math.hypot(t[0] - m[0], t[1] - m[1]) || 1, back = [t[0] - (t[0] - m[0]) / dd * w * .1, t[1] - (t[1] - m[1]) / dd * w * .1], g = Math.min(1, l / .16), H = sample([back, [t[0] + v[0] * .5 - n[0] * bn * l * .32, t[1] + v[1] * .5 - n[1] * bn * l * .32], [t[0] + v[0], t[1] + v[1]]], 5).map((p) => S(p)), R = w * u1 * .72 * g, W = (s) => R * Math.max(.06, (1 - s) ** .72);
    return `<path d="${path(tubePts(H, W, { root: true }))}" fill="${mix(M.claw, NIGHT, (o.dark ?? 0) * .6)}" stroke="${C}" stroke-width="${f1(lw * .7)}"/>` + ((o.dark ?? 0) < .8 && l > .1 ? `<path d="${path(tubePts(H.slice(2, -2).map((p, i) => [p[0] + (rim?.side ?? -1) * R * .28, p[1] - R * .3]), (s) => R * .2 * (1 - s * .8), { root: true }))}" fill="${mix(M.clawL, NIGHT, (o.dark ?? 0) * .7)}"/>` : ""); };
  const names = ["0", "1", "2", "T"], part = (n) => (n === "T" ? Q.T : Q.F[+n]), fr = names.filter((n) => Q.front.includes(n) && (n === "T" ? Q.T[2][0] < .5 && Q.T[2][1] > -.3 : Q.F[+n][2][0] - Q.F[+n][0][0] < .12)), ov = names.filter((n) => Q.over.includes(n)), bk = names.filter((n) => !fr.includes(n) && !ov.includes(n));
  const opt = { w: lw, f: T.f, s: T.s, rim, rimW: lw * .8, lamp, lampW: lw * .7, lit: [u1 * .012 * -(rim?.side ?? -1), u1 * .045], flat: o.flat };
  // wrist: a short stub back along the forearm, so arm and hand are one
  const fd = o.fdir ?? ang, st = (o.stub ?? 1) * .2 * u1, wd = .1 * u1, back = rot([-1, 0], fd), stub = path(tubePts(sample([[X + back[0] * st, Y + back[1] * st], [X, Y], S([.16, 0])], 4), () => wd, { root: true }));
  const bodies = [path(Q.palm.map(S)), stub], seenPalm = Q.palmSeen;
  let ins = "";
  if (!o.flat) {
    if (seenPalm) ins += `<path d="${path([[.16, -.09], [.3, -.14], [.44, -.1], [.46, .06], [.34, .13], [.2, .08]].map(S))}" fill="${T.l}" opacity=".55"/>` + taperLine([[.2, .1], [.27, 0], [.36, -.06], [.48, -.08]].map(S), lw * .55) + taperLine([[.3, .15], [.37, .08], [.46, .05]].map(S), lw * .42) + taperLine([[.09, -.02], [.17, -.1], [.27, -.13]].map(S), lw * .45);
    else ins += `<path d="${path([[.12, -.08], [.3, -.13], [.44, -.11], [.4, .0], [.2, .02]].map(S))}" fill="${T.l}" opacity=".5"/>` + taperLine([[.12, .03], [.26, .05], [.38, .03]].map(S), lw * .45) + taperLine([[.14, -.05], [.27, -.07], [.37, -.1]].map(S), lw * .45);
    ins += taperLine([[.0, -.07], [.03, 0], [0, .07]].map(S), lw * .45) + taperLine([[-.06, -.06], [-.035, 0], [-.06, .06]].map(S), lw * .4);
  }
  // joined to a forearm (o.joined): no line where the wrist begins
  const weld = o.joined && !o.flat ? `<path d="${path([[-1.9, -.1], [-1.2, -.6], [-.4, -.92], [1.1, -.86], [1.1, .8], [-.4, .86], [-1.1, .5]].map(([a, b]) => [X + back[0] * (st - a * wd) - back[1] * b * wd * .92, Y + back[1] * (st - a * wd) + back[0] * b * wd * .92]))}" fill="${T.f}"/>` : "";
  const lobes = (L, own) => { if (!L.length) return ""; const F = L.map((n) => ({ n, ...finger(part(n), own) })), H = o.flat ? "" : L.map((n) => hook(part(n))).join(""), fl = o.flat ? L.map((n) => hook(part(n)).replace(/fill="[^"]*"|stroke="[^"]*"/g, (q) => q[0] === "f" ? `fill="${o.flat}"` : `stroke="${o.flat}"`)).join("") : "";
    const cuticle = o.flat ? "" : F.map((f) => { const n = f.L.length, a = f.L[n - 1], b = f.L[n - 3], l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (l < f.w * .25) return ""; const x = (a[0] - b[0]) / l, y = (a[1] - b[1]) / l, w = f.w * .8; return taperLine([[a[0] - y * w + x * w * .1, a[1] + x * w + y * w * .1], [a[0] - x * w * .5, a[1] - y * w * .5], [a[0] + y * w + x * w * .1, a[1] - x * w + y * w * .1]], lw * .5); }).join("");
    // the root of a lobe that lies in front flows into the palm: no line there (a curled finger keeps its round knuckle)
    const melt = (f) => { const a = f.L[0], b = f.L[Math.min(4, f.L.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l * f.w, y = (b[1] - a[1]) / l * f.w, q = (u, v) => [a[0] + x * u - y * v, a[1] + y * u + x * v]; return `<path d="${path([q(-1.25, -.35), q(-.6, -.8), q(.5, -.82), q(1.3, -.6), q(1.2, .5), q(.5, .8), q(-.6, .84), q(-1.25, .4)])}" fill="${T.f}"/>`; };
    return own ? F.map((f, i) => (o.flat ? "" : hook(part(f.n))) + union([f.d], { ...opt, inside: "" }) + (o.flat || (f.n !== "T" && fr.includes(f.n)) ? "" : melt(f))).join("") + fl + cuticle : { d: F.map((f) => f.d), H, fl, cuticle }; };
  const B = lobes(bk, false) || { d: [], H: "", fl: "", cuticle: "" };
  const under = B.H + union([...bodies, ...B.d], { ...opt, inside: ins }) + weld + B.fl + B.cuticle + lobes(fr, true), over = lobes(ov, true);
  const at = { wrist: [X, Y], palm: S([.3, 0]), grip: S(Q.grip), tips: Q.F.map((f) => S(f[2])), hooks: Q.F.map((f) => S([f[2][0] + f[4][0], f[2][1] + f[4][1]])), thumb: S(Q.T[2]) };
  if (o.log !== false) logHand({ owner: o.owner ?? "toy", wrist: at.wrist, tip: at.tips[1], grip: at.grip, pose, headH: k, big: true, arm: !!o.armDrawn, cover: o.cover, holds: o.holds, touch: o.touch });
  return { svg: under + over, under, over, at };
}
export function wristFor(pose, o) { const g = poseOf(pose, o).grip, l = handLen(o.k ?? 430, o.size ?? 1), q = rot([g[0] * l, g[1] * (o.side ?? 1) * l], o.ang ?? 0); return [o.grip[0] - q[0], o.grip[1] - q[1]]; }
export function clawAt(pose, o = {}) { const w = wristFor(pose, o); return claw(pose, { ...o, x: w[0], y: w[1] }); }
export function reach(o) {
  const k = o.k ?? 430, ho = { ...o, to: o.poseTo, ...(o.hand ?? {}), grip: o.to }, h = wristFor(o.pose ?? "open", ho), F = o.from, dx = h[0] - F[0], dy = h[1] - F[1], d = Math.hypot(dx, dy) || 1, len = (o.len ?? 1.9) * k, l1 = len * .5, l2 = len * .5, st = Math.max(1, d / (len * .985)), a = l1 * st, b = l2 * st, q = clamp((a * a - b * b + d * d) / (2 * d * a), -1, 1), hh = a * Math.sqrt(1 - q * q) * clamp(o.bend ?? 1, -1, 1);
  const J = o.elbow ?? [F[0] + dx / d * a * q - dy / d * hh, F[1] + dy / d * a * q + dx / d * hh], w = o.w ?? 1;
  const A = limb([F, J, h], o.widths ?? [.2 * k * w, .2 * k * w, .112 * k * w], { crust: 1, coins: 4, ...o }), hand = clawAt(o.pose ?? "open", { fdir: A.at.dir, joined: true, ...ho, armDrawn: true });
  logArm({ owner: o.owner ?? "toy", shoulder: F, elbow: J, wrist: h, headH: k, headW: k, handLen: handLen(k), side: true, creature: true, glove: h });
  return { arm: A.svg, hand, joint: J, wrist: h };
}

// ================================================================ ears, coin, spit, string, cloth
export function ear(o = {}) {
  const k = o.k ?? 430, t = o.t ?? 0, sd = o.side ?? 1, lw = o.lw ?? lwOf(k) * .8, up = sm(o.up ?? 0), unf = o.unfold ?? 1, n = 7, L = k * (o.len ?? 1.06) * unf, W = k * .2 * (o.w ?? 1) * lerp(.35, 1, unf), root = o.root ?? (() => [o.x, o.y]), aim0 = o.aim ?? (() => o.ang ?? 90), rim = rimOf(o), lamp = lampOf(o);
  let P = chain(t, { root, aim: aim0, bend: () => -sd * 7, len: Array(n).fill(L / n), wave: { amp: o.sway ?? 1.2, hz: .22, phase: sd }, hz: 1.7, damp: .32 }).map((p) => [p.x, p.y]);
  if (up > 0) { // stands up behind the head and bends sideways along the roof
    const [x0, y0] = root(t), ceil = o.ceil ?? 250, h = Math.max(40, y0 - ceil), len = L * lerp(1, 1.3, up), Q = [[x0, y0]]; let x = x0, y = y0, a = -90; for (let i = 0; i < n; i++) { const near = clamp(1 - (y - ceil) / (h * .3)); a = lerp(-90 + sd * 7, sd > 0 ? 12 : -192, sm(near * 1.1)); x += Math.cos(a * D) * len / n; y = Math.max(ceil + (i === n - 1 ? 14 : 0), y + Math.sin(a * D) * len / n); Q.push([x, y]); }
    P = P.map((p, i) => { const u = up, m = [lerp(p[0], Q[i][0], u) + sd * Math.sin(Math.PI * u) * L * .3 * i / n, lerp(p[1], Q[i][1], u)]; return m; }); }
  const C = sample(P.map((p) => [p[0], p[1]]), 3), N = C.length, nor = C.map((_, i) => { const a = C[Math.max(0, i - 1)], b = C[Math.min(N - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * sd, (b[0] - a[0]) / l * sd]; });
  const at = (u, v) => { const q = clamp(u) * (N - 1), i = Math.min(N - 2, Math.floor(q)), f = q - i; return [lerp(C[i][0], C[i + 1][0], f) - lerp(nor[i][0], nor[i + 1][0], f) * v * W, lerp(C[i][1], C[i + 1][1], f) - lerp(nor[i][1], nor[i + 1][1], f) * v * W]; };
  // v + = the outer, whole edge (toward `side`), v - = the inner, torn one
  const outE = [[0, .22], [.06, .5], [.18, .68], [.34, .66], [.52, .55], [.7, .42], [.86, .22], [1, .0]], inE = [[.9, -.12], [.885, -.36, 1], [.8, -.24, 1], [.75, -.3], [.7, -.62, 1], [.64, -.4, 1], [.58, -.5], [.5, -.86, 1], [.46, -.55, 1], [.38, -.6], [.24, -.62], [.1, -.5], [0, -.22]];
  const up3 = (l) => l.map(([u, v, c]) => (c ? [...at(u, v), 1] : at(u, v))), edge = up3([...outE, ...inE]); edge[7][2] = 1; const d = path(edge);
  if (o.flat) return `<path d="${d}" fill="${o.flat}"/>`;
  const dk = clamp(o.dark ?? 0), f = mix(M.ear, NIGHT, dk * .85), s = mix(M.earD, NIGHT, dk), T = tones(o); let ins = "";
  ins += `<path d="${path(up3([[0, .5], [.1, .9], [.5, .9], [.9, .5], [1, .1], [.84, .1], [.6, .3], [.3, .38], [.1, .22]]))}" fill="${T.f}"/>` + taperLine(up3([[.02, .16], [.12, .26], [.32, .38], [.6, .3], [.86, .08]]), lw * .7) + `<path d="${path(up3([[.02, .12], [.16, .18], [.4, .2], [.3, -.05], [.12, -.1]]))}" fill="${s}"/>`;
  for (const [a, b, c, w] of [[.1, -.05, .94, .5], [.2, -.2, .7, .42], [.16, .14, .84, .36]]) ins += taperLine(up3([[a, b * .4], [lerp(a, c, .4), b * 1.3], [c, b * .9]]), lw * w, { col: s });
  for (let i = 0; i < 4; i++) { const u = .24 + i * .15; ins += taperLine(up3([[u, -.08], [u + .05, -.28], [u + .1, -.44]]), lw * .36, { col: s }); }
  ins += `<path d="${path(up3([[.3, -.12], [.45, -.2], [.62, -.18], [.5, -.06]]))}" fill="${mix(f, E.glint, .16 * (1 - dk))}"/>`;
  if (dk < .7) ins += taperLine(up3([[.62, .04], [.7, 0], [.8, -.03]]), lw * .5, { col: mix(f, E.glint, .4) });   // wet
  return union([d], { w: lw, f, s, rim, rimW: lw, lamp, lampW: lw * .8, lit: [-sd * W * .05, W * .06], inside: ins });
}

export function coin(x, y, r, o = {}) {
  const t = (o.turn ?? 0) * Math.PI, c = Math.cos(t), s = Math.abs(Math.sin(t)), rx = Math.max(.03, Math.abs(c)) * r, th = .2 * r * s, sh = clamp(o.shine ?? .5), a = o.tilt ?? 0, lw = Math.max(2.2, Math.min(6, r * .075)), side = c >= 0 ? 1 : -1;
  const el = (q, dx = 0) => path(Array.from({ length: 14 }, (_, i) => { const an = i / 14 * 6.2832, w = 1 + .012 * Math.sin(i * 2.4); return [dx + Math.cos(an) * rx * q * w, Math.sin(an) * r * q * w]; }));
  const face = side * th / 2;
  let g = "";
  if (th > .4) { g += `<path d="${el(1, -face)}" fill="${M.silverD}" stroke="${E.ink}" stroke-width="${f1(lw * 2)}"/><path d="M${f1(-face)} ${f1(-r)}H${f1(face)}V${f1(r)}H${f1(-face)}Z" fill="${M.silverD}" stroke="${E.ink}" stroke-width="${f1(lw * 2)}"/><path d="${el(1, -face)}" fill="${M.silverD}"/><path d="M${f1(-face)} ${f1(-r)}H${f1(face)}V${f1(r)}H${f1(-face)}Z" fill="${M.silverD}"/>`;
    for (let i = -6; i <= 6; i++) { const an = i / 7 * 1.5708, xx = -side * Math.cos(an) * rx, yy = Math.sin(an) * r; g += `<path d="M${f1(xx - face)} ${f1(yy)}h${f1(side * th * .9)}" stroke="${i % 2 ? M.silver : E.ink}" stroke-width="${f1(Math.max(1, r * .03))}"/>`; } }
  const id = TY.uid("s");
  g += `<path d="${el(1, face)}" fill="${M.silver}" stroke="${E.ink}" stroke-width="${f1(th > .4 ? lw * .7 : lw * 2)}"/>${th > .4 ? "" : `<path d="${el(1, face)}" fill="${M.silver}"/>`}<clipPath id="${id}"><path d="${el(1, face)}"/></clipPath><g clip-path="url(#${id})">`;
  const q = (u, v) => `${f1(face + u * rx)} ${f1(v * r)}`;
  g += `<path d="M${q(-1.1, 1)}L${q(-.2, 1.2)}L${q(1.2, .5)}L${q(1.1, -.4)}C${q(.7, .5)} ${q(0, .9)} ${q(-1.1, .7)}Z" fill="${M.silverD}" opacity=".6"/><path d="${el(.74, face)}" fill="${mix(M.silver, M.silverL, .15 + .3 * sh)}" stroke="${M.silverD}" stroke-width="${f1(Math.max(1.4, r * .05))}"/>`;
  g += `<path d="M${q(-.62, .32)}L${q(.28, -.66)}L${q(.5, -.52)}L${q(-.4, .55)}Z" fill="${M.silverL}" opacity="${f1(.35 + .6 * sh)}"/><path d="M${q(-.15, .68)}L${q(.62, -.26)}L${q(.68, -.1)}L${q(.05, .7)}Z" fill="${M.silverL}" opacity="${f1(.25 + .5 * sh)}"/><path d="M${q(-.93, -.25)}Q${q(-.7, -.85)} ${q(-.05, -.95)}Q${q(-.6, -.7)} ${q(-.93, -.25)}Z" fill="${M.silverL}"/>`;
  g += `<path d="M${q(.1, .3)}L${q(.4, .42)}M${q(-.5, -.1)}L${q(-.3, -.3)}" stroke="${M.silverD}" stroke-width="${f1(Math.max(1, r * .025))}"/></g>`;
  let star = ""; if (sh > .55) { const l = r * (sh - .4) * 1.5, X = -rx * .55 + face, Y0 = -r * .7, p = (n, b) => Array.from({ length: 8 }, (_, i) => { const an = i / 8 * 6.2832 + .3, q2 = i % 2 ? n * .13 : (i % 4 ? b : n); return `${f1(X + Math.cos(an) * q2)} ${f1(Y0 + Math.sin(an) * q2)}`; }).join("L"); star = `<path d="M${p(l, l * .6)}Z" fill="${E.glint}"/>`; }
  return `<g transform="translate(${f1(x)} ${f1(y)})${a ? ` rotate(${f1(a)})` : ""}">${g}${star}</g>`;
}
export function spit(x, y, len, w = 4, o = {}) {
  if (len < 3) return ""; const sw = o.sway ?? 0, P = [[x, y], [x + sw * .25, y + len * .35], [x + sw * .7, y + len * .75], [x + sw, y + len]], dr = (o.drop ?? 1) * w * 1.25;
  const C = sample(P, 3), d = path(tubePts(C, (s) => w * (s < .12 ? lerp(1.1, .4, s / .12) : .3 + .12 * s), { tip: true })), e = P[3];
  return `<path d="${d}" fill="${E.spit}" opacity=".72"/><path d="${path([[e[0], e[1] - dr * 1.7], [e[0] + dr * .8, e[1]], [e[0], e[1] + dr], [e[0] - dr * .8, e[1]]])}" fill="${E.spit}" opacity=".85"/><path d="M${f1(e[0] - dr * .3)} ${f1(e[1] - dr * .1)}l${f1(dr * .25)} ${f1(-dr * .4)}" stroke="${E.glint}" stroke-width="${f1(dr * .28)}" stroke-linecap="round"/>`;
}
export function string(P, w = 12, o = {}) {
  const C = sample(P, 4), d = path(C, false), dk = clamp(o.dark ?? 0), a = `fill="none" stroke-linecap="round" stroke-linejoin="round"`; let s = `<path d="${d}" ${a} stroke="${E.ink}" stroke-width="${f1(w * 1.7)}"/><path d="${d}" ${a} stroke="${mix(M.rstr, NIGHT, dk)}" stroke-width="${f1(w)}"/>`, len = 0, next = w;
  for (let i = 1; i < C.length; i++) { const p = C[i - 1], q = C[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; while (next < len + l) { const u = (next - len) / l, x = lerp(p[0], q[0], u), y = lerp(p[1], q[1], u), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, h = w * .46; s += `<path d="M${f1(x - uy * h - ux * h * .6)} ${f1(y + ux * h - uy * h * .6)}L${f1(x + uy * h + ux * h * .6)} ${f1(y - ux * h + uy * h * .6)}" stroke="${mix(M.rstrD, NIGHT, dk)}" stroke-width="${f1(w * .24)}"/>`; next += w * .95; } len += l; }
  return s;
}
export function batik(P, k = 430, o = {}) {
  const lw = lwOf(k) * .75, B = box(P), dk = clamp(o.dark ?? 0), c = (q) => mix(q, NIGHT, dk * .8); let s = "", r = k * .034;
  for (let j = 0, y = B[1]; y < B[3] + r; y += r * 2.1, j++) for (let x = B[0] + (j % 2) * r * 1.6; x < B[2] + r; x += r * 3.2) s += `<path d="M${f1(x - r)} ${f1(y)}Q${f1(x)} ${f1(y - r * .9)} ${f1(x + r)} ${f1(y)}Q${f1(x)} ${f1(y + r * .9)} ${f1(x - r)} ${f1(y)}Z" fill="${c(j % 3 ? M.sarongL : M.sarongB)}" opacity=".75"/>`;
  (o.lines ?? []).forEach((L) => { s += taperLine(L, lw * .7); });
  if (o.flat) return `<path d="${path(P)}" fill="${o.flat}"/>`;
  return union([path(P)], { w: lw, f: c(M.sarong), s: c(M.sarongD), rim: null, lamp: lampOf(o), lampW: lw * .7, lit: [r * .4, -r * .4], inside: s });
}
