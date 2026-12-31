// Legend (La Mano Peluda, Mexico: the hairy hand under the bed): a tiled bedroom in Puebla at night (two beds, a window
// with iron bars and a half-open shutter, a votive on the nightstand, papel picado, a lucha mask), the floor under the beds,
// the hallway door; the hand (a thief's hand, bandaged at the cut wrist, coarse fur, five thick fingers with dark nails),
// Valeria (11, braid with a red ribbon, star pyjamas), Tomi (6, curls, big green shirt, one red/white striped sock), the cat.
// Design only (storyboards/series/legend/mano-peluda/DESIGN-BRIEF.md); the sheet is tools/svg2d/scenes/mano-sheet.mjs.
// Conventions as legend.mjs: metres, X right, Y up, Z into the picture; a camera c = { x, y, z, f, h0, pitch (+ looks
// down, 89.5 = straight down), yaw (+ turns to +X) }, Pc(c, X, Y, Z) -> { x, y, s (px per metre), z }.
// Nothing uses Math.random or a clock: all wobble is hashed from seeds (jit), so frames render in any order.
//
// Every frame: mood({ candle, moon, door }) first (sets M: ambient, rim colour, grade tint), then the layers, then frame(body).
//   Light states (one mood each, the sheet shows all four): candle { candle 1, moon 0 } (warm pool at the votive),
//   moon { candle 0, moon 1 } (blue stripe through the bars), door { candle .15, moon .2, door 1 } (the hallway gap), all { .8, 1, .6 }.
//   Set colours go through S_() (ambient) and roomLight() (ambient + candle pool + moon through the window + door gap);
//   cast colours through C_(); only light sources keep their own colour.
//
// API
//   mood(o), M, LIGHT, S_(col), C_(col), flicker(t, seed), defs(), grade(a), vignette(), sil(svg, op), frame(body, { grade, vig })
//   hand(x, y, k, st) -> { svg, shadow, cast, back, front, tips, wrist, centre, top, stride, bbox }   (full doc at the function)
//     HAND_POSES rest | walk | drum | rise | climb | reach | feel | retreat | sense (stops, fingers turn toward Valeria's bed)
//     st.world { P, X, Y, Z, heading deg } places it in a scene: heading 0 = fingers +X, 90 = away from camera, 180 = fingers -X.
//       Stage it side-on or front-3/4 (heading ~150-170, 0, -90): from straight behind the bandaged stump reads as a face.
//     st.cast { sy, skew, op } a long moonlight silhouette on the floor; st.split is view depth in cm (world mode: -P(..).z*100).
//   UNDER (the floor under the beds: places + cameras) and underBed(t, o) -> { back, floor, light, tomi, front, P, foot, leg }
//     draw order: back + floor + light + (hand.cast + hand.shadow + hand.svg) + tomi + front; a hand in front of the bed leg goes after tomi.
//     UNDER.cam FRAME 0 (from under Valeria's bed, across the moonlit gap), punch (2-4 s), leg (4-6.5 s), sock (8.5-10.5 s), floor, hero, close.
//     o: cam, fringe 0..1 (tassels sway), lift 0..1 + liftX (fringe pushed up), twitch 0..1 (toes), footUp 0..1 (the foot jerks up),
//        foot 0|1, sock 0|1, shirt 0|1, props [[kind, X, Z, size, seed]] (dust, marble, crayon, dino).
//   legFoot(x, y, k, o) / foot(): Tomi's shin and foot, bare or in the striped sock; .sockAt(u) is a point on the sock top.
//   ROOM (places, beds, window, door, moonDir + cam.wide / valeria / tomi / lean) and room(t, o) -> { back, beds: { V, T }, P, Pw, c }
//     cloth(c, o, t) -> { svg, hAt, top(X, Z) }: a blanket as a heightfield (bumps = Gaussian body shapes; colAt(u, v) the weave;
//       relief, soft (px blur), hemTop / hemW / hemCol (turned-down band), fringe, noEdge, noDrape, nx / nz grid).
//     valeriaBumps(o) (side-lying | onBack, tuck, breath, lump 0..1 = the "cat" at her feet, fingers 0..1 = five finger ridges,
//       crawl 0..1 / lumpX / lumpZ), tomiBumps(o); sarapeCol (Saltillo stripes + diamond), dinoCol + dinoPrint (Tomi's fleece).
//     votive(c, t, o), luchaMaskW(c, X, Y, Z), talavera(q, seed, light), floorProps(P3, paint, list).
//   kidHead(x, y, k, o) (who "V" | "T", turn, tilt, lookX / lookY, blink, fear, hold (breath held), talk, relief, sleep, breath,
//     braid { ang, len, sway, side }, braidFront, light { key: [dx, dy], warm }, back), kidBody(x, y, k, o) (who, view front | q | side | back,
//     arms, hands, head), cat(x, y, k, o) (pose walk | sit | stretch | dive | curl | scratch | meow, walk phase, dir).  k = px per cm.
//
// Frame order of the opening (director: no cut away from the threat before 10 s; the sheet's SHOTS list follows it):
//   0-2 s FRAME 0 under the bed (hand walks to the hanging foot, long moon shadow), 2-4 s punch-in (the hand stops under the foot,
//   fingers lift), 4-6.5 s the hand climbs Tomi's bed leg toward the sock, 6.5-8.5 s Valeria awake (the cat lump at her feet),
//   8.5-10.5 s the fingertip touches the sock, the toes twitch. Then drum / thief (backstory over the hand close-up), tuck, sprawled,
//   tk-tk, hold breath, sense (~25 s rehook), flip, feel back, relief, the cat at the door, the lump crawls, the held moment.
import { W, H, INK, n, lerp, clamp, hash, mix, P } from "./legend.mjs";
import { attachedArm, attachedNeck } from "./limbs.mjs";
export { W, H };

// ================================================================ helpers (seeded, no Math.random, no clock)
const D2R = Math.PI / 180;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const pt = (p) => `${n(p.x)},${n(p.y)}`;
const pa = (a) => `${n(a[0])},${n(a[1])}`;
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mul = (a, b) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v * B[i] / 255).toString(16).padStart(2, "0")).join(""); };
const scr = (a, b) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(255 - (255 - v) * (255 - B[i]) / 255).toString(16).padStart(2, "0")).join(""); };
const smooth = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const bump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(u * Math.PI));
const fract = (v) => v - Math.floor(v);
// Catmull-Rom through [x, y] points
export function spline(a, closed = true) {
  const N = a.length, g = (i) => closed ? a[(i + N) % N] : a[Math.max(0, Math.min(N - 1, i))];
  let d = `M${n(a[0][0])},${n(a[0][1])}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); d += ` C${n(p1[0] + (p2[0] - p0[0]) / 6)},${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)},${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])},${n(p2[1])}`; }
  return d + (closed ? " Z" : "");
}
// sample a Catmull-Rom curve (open) at m points
function crSample(a, m) {
  const N = a.length - 1, out = [];
  for (let j = 0; j < m; j++) {
    const f = j / (m - 1) * N, i = Math.min(N - 1, Math.floor(f)), v = f - i, g = (q) => a[Math.max(0, Math.min(N, q))], p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
    out.push([0, 1].map((q) => 0.5 * (2 * p1[q] + (p2[q] - p0[q]) * v + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * v * v + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * v * v * v)));
  }
  return out;
}
// a closed shape around centre points with a width at each (both ends rounded)
export function ribbon(cs, ws) {
  const A = [], B = [];
  cs.forEach((p, i) => { const a = cs[Math.max(0, i - 1)], b = cs[Math.min(cs.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = ws[i] / 2; A.push([p[0] - dy / l * w, p[1] + dx / l * w]); B.push([p[0] + dy / l * w, p[1] - dx / l * w]); });
  return spline([...A, ...B.reverse()], true);
}
const blob = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }); return `M${pa(m[m.length - 1])} ` + a.map((p, i) => `Q${pa(p)} ${pa(m[i])}`).join(" ") + " Z"; };
export const ring = (x, y, r, seed, wob = 0.07, N = 16, sq = 1) => blob(Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, rr = r * (1 + jit(seed + i, wob)); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr * sq]; }));
const shp = (d, fill, lw = 1, extra = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round" ${extra}/>`;
const flat = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const ln = (d, col, w, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ell = (x, y, rx, ry, fill, extra = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(Math.max(0.1, rx))}" ry="${n(Math.max(0.1, ry))}" fill="${fill}" ${extra}/>`;
const poly = (a, fill, extra = "") => `<polygon points="${a.map(pa).join(" ")}" fill="${fill}" ${extra}/>`;
const glow = (x, y, radii, col, alphas, seed, sq = 1) => radii.map((r, j) => flat(ring(x, y, r, seed + j * 31, 0.07, 18, sq), col, `opacity="${n(alphas[j] * 100) / 100}" style="mix-blend-mode:screen"`)).join("");
const LWk = (k) => n(Math.min(3.2, Math.max(0.8, k * 0.011)));
const opa = (v) => Math.round(clamp(v) * 1000) / 1000;
// convex hull (monotone chain) of [x, y]
export function hull(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
}
// resample a closed polygon every `step` px (for tufts along a silhouette)
function resample(a, step) {
  const out = [];
  for (let i = 0; i < a.length; i++) {
    const A = a[i], B = a[(i + 1) % a.length], L = Math.hypot(B[0] - A[0], B[1] - A[1]), m = Math.max(1, Math.round(L / step));
    for (let j = 0; j < m; j++) out.push([lerp(A[0], B[0], j / m), lerp(A[1], B[1], j / m)]);
  }
  return out;
}
// chaikin smoothing of a closed polygon
function chaikin(a, it = 2) { for (let k = 0; k < it; k++) { const o = []; a.forEach((p, i) => { const q = a[(i + 1) % a.length]; o.push([p[0] * 0.75 + q[0] * 0.25, p[1] * 0.75 + q[1] * 0.25], [p[0] * 0.25 + q[0] * 0.75, p[1] * 0.25 + q[1] * 0.75]); }); a = o; } return a; }
// map unit (u, v) on a quad [tl, tr, br, bl] (screen points {x,y}) bilinearly
const quadPt = (q, u, v) => { const top = [lerp(q[0].x, q[1].x, u), lerp(q[0].y, q[1].y, u)], bot = [lerp(q[3].x, q[2].x, u), lerp(q[3].y, q[2].y, u)]; return [lerp(top[0], bot[0], v), lerp(top[1], bot[1], v)]; };
let UID = 0;
const uid = (s) => `${s}${++UID}`;

// ================================================================ light: one mood object re-lights sets and cast
// mood({ candle 0..1, moon 0..1, door 0..1, flick t }) -> M. Set colours go through S_() (multiplied by the night ambient,
// a blue-violet that never goes near black); light sources keep their own colour and are added with screen blends.
export const M = {};
export const LIGHT = { CANDLE: "#ffb060", CANDLEL: "#ffe0a0", CANDLER: "#ff7a48", MOON: "#bcd2ff", MOONL: "#e8f0ff", DOOR: "#ffc878" };
export function mood(o = {}) {
  M.candle = clamp(o.candle ?? 1); M.moon = clamp(o.moon ?? 1); M.door = clamp(o.door ?? 0);
  const base = mix("#6a70b4", "#97a3dc", M.moon);   // v2 (Fable R1 #8): brighter, more saturated night                    // moonlit blue-violet night (never black)
  M.amb = mix(base, "#b08a8a", M.candle * 0.28);                     // the candle warms the whole room a little
  M.ambC = mix(M.amb, "#ffd2a8", 0.18);                              // cast (skin, cloth) keeps a bit more of itself
  M.rim = M.moon >= M.candle * 0.8 ? LIGHT.MOON : LIGHT.CANDLE;
  M.tint = mix("#c8d0ff", "#ffe2c8", M.candle * 0.45);
  M.vig = "#0a0820";
  return M;
}
mood({});
export const S_ = (col) => mul(col, M.amb);
export const C_ = (col) => mul(col, M.ambC);
// candle flicker, seeded sines of t only
export const flicker = (t, seed = 1) => 0.86 + 0.06 * Math.sin(t * 9.1 + seed) + 0.05 * Math.sin(t * 15.7 + seed * 2.3) + 0.03 * Math.sin(t * 27.3 + seed * 4.1);
export function resetIds() { UID = 0; }
export function defs() {
  return `<defs>
  <radialGradient id="mVig" cx="0.5" cy="0.5" r="0.78"><stop offset="0.6" stop-color="${M.vig}" stop-opacity="0"/><stop offset="1" stop-color="${M.vig}" stop-opacity="0.42"/></radialGradient>
  <radialGradient id="mSoft"><stop offset="0" stop-color="#06040e" stop-opacity="0.6"/><stop offset="1" stop-color="#06040e" stop-opacity="0"/></radialGradient>
  <radialGradient id="mCandle"><stop offset="0" stop-color="${LIGHT.CANDLEL}" stop-opacity="0.9"/><stop offset="0.18" stop-color="${LIGHT.CANDLE}" stop-opacity="0.5"/><stop offset="0.55" stop-color="${LIGHT.CANDLER}" stop-opacity="0.16"/><stop offset="1" stop-color="${LIGHT.CANDLER}" stop-opacity="0"/></radialGradient>
  <radialGradient id="mMoonG"><stop offset="0" stop-color="${LIGHT.MOONL}" stop-opacity="0.7"/><stop offset="0.3" stop-color="${LIGHT.MOON}" stop-opacity="0.25"/><stop offset="1" stop-color="${LIGHT.MOON}" stop-opacity="0"/></radialGradient>
  <radialGradient id="mDoor"><stop offset="0" stop-color="${LIGHT.DOOR}" stop-opacity="0.7"/><stop offset="1" stop-color="${LIGHT.DOOR}" stop-opacity="0"/></radialGradient>
  <filter id="mBlur1" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="1.2"/></filter>
  <filter id="mBlur3" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="mBlur8" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter>
  <filter id="mBlur20" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20"/></filter>
  <filter id="mSil" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.04 0 0 0 0 0.03 0 0 0 0 0.09 0 0 0 1 0"/></filter>
</defs>`;
}
export const grade = (a = 0.35) => `<rect width="${W}" height="${H}" fill="${mix("#ffffff", M.tint, a)}" style="mix-blend-mode:multiply"/>`;
export const vignette = () => `<rect width="${W}" height="${H}" fill="url(#mVig)"/>`;
export const sil = (svg, op = 1) => `<g filter="url(#mSil)" opacity="${op}">${svg}</g>`;
// a whole frame: defs, body, grade, vignette
export const frame = (body, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${defs()}${body}${o.grade === false ? "" : grade(o.grade ?? 0.35)}${o.vig === false ? "" : vignette()}</svg>`;

// ================================================================ LA MANO PELUDA (the hand)
// A right hand, ~28 cm wrist to fingertip, drawn from a small 3D rig (cm): hand frame x = wrist -> fingers, y = thumb side,
// z = back of the hand. Body rotations, then a view (yaw / pitch), orthographic, k px per cm. Every part (body, four
// fingers, thumb, bandaged wrist, loose bandage end) is depth sorted; fur tufts are seeded in hand space, so they move
// with the hand and never boil. Fingers are thick simple lobes with one dark tapered nail each; no knuckle lines.
const HC = {
  fur: "#3a2a22", furM: "#5a4030", furL: "#86604a", furD: "#1e140f", skin: "#8a7a5e", skinS: "#5e503c", skinL: "#8a7a5e",
  nail: "#1a1210", nailL: "#1a1210", linen: "#a89a80", linenS: "#86785e", linenD: "#6a5c46", stain: "#6a4a30", cord: "#4a3426",
};
// knuckle points, lengths, widths: index, middle, ring, pinky, thumb
const FING = [
  { K: [13.6, 4.0, 0.5], L: 9.4, wb: 4.2, wt: 3.5 },     // v2 (Fable R1 #1): fingers 0.7-0.85 of the palm's width, thick and simple
  { K: [14.4, 1.3, 0.6], L: 10.2, wb: 4.3, wt: 3.6 },
  { K: [14.0, -1.5, 0.5], L: 9.7, wb: 4.15, wt: 3.45 },
  { K: [12.6, -4.2, 0.3], L: 7.8, wb: 3.8, wt: 3.2 },
  { K: [4.4, 5.6, -0.6], L: 8.6, wb: 4.6, wt: 3.7, thumb: 1 },
];
const SEG = [0.45, 0.31, 0.24];
// palm outline (hand frame x, y), the back dome rides on it
const PALM = [[0, -4.2], [3, -5.3], [7, -5.9], [10.5, -5.9], [12.8, -5.2], [14.2, -3.2], [14.8, 0], [14.4, 3.0], [13.2, 5.2], [9.5, 6.4], [5.0, 6.6], [1.6, 5.6], [0, 4.2]];
// pose library: body { pitch (nose up +), roll, yaw, lift cm }, fingers [spread deg, f0, f1, f2] x5 (index..pinky, thumb)
export const HAND_POSES = {
  rest:    { body: { pitch: 0, roll: 0, yaw: 0, lift: 0 }, f: [[8, 10, 14, 8], [2, 10, 14, 8], [-5, 10, 14, 8], [-12, 12, 14, 8], [42, 14, 10, 10]], ground: "palm" },
  walk:    { body: { pitch: 26, roll: 0, yaw: 0, lift: 0 }, f: [[16, 50, 30, 12], [5, 48, 32, 12], [-6, 50, 30, 12], [-18, 52, 28, 12], [30, 14, 24, 10]], ground: "tips" },   // knuckle row highest, wrist low, fingers arch down like a spider's legs
  drum:    { body: { pitch: 4, roll: 0, yaw: 0, lift: 0 }, f: [[10, 28, 34, 14], [3, 28, 34, 14], [-5, 28, 34, 14], [-13, 30, 32, 14], [48, 26, 14, 8]], ground: "tips" },
  rise:    { body: { pitch: 76, roll: 0, yaw: 90, lift: 0 }, f: [[24, 6, 18, 20], [8, 4, 18, 22], [-9, 6, 18, 20], [-26, 10, 20, 20], [64, 12, 16, 16]], ground: "wrist" },
  climb:   { body: { pitch: 86, roll: 0, yaw: 0, lift: 0 }, f: [[6, 62, 70, 40], [2, 64, 72, 42], [-3, 62, 70, 40], [-8, 60, 66, 38], [40, 50, 50, 30]], ground: "none" },
  reach:   { body: { pitch: -8, roll: 0, yaw: 0, lift: 0 }, f: [[8, -14, 10, 8], [7, 16, 46, 16], [-10, 18, 44, 16], [-28, 22, 40, 14], [84, 10, 52, 22]], ground: "tips" },
  feel:    { body: { pitch: 0, roll: 0, yaw: 0, lift: 0 }, f: [[20, 4, 4, 2], [6, 4, 4, 2], [-8, 4, 4, 2], [-24, 6, 4, 2], [60, 6, 4, 2]], ground: "palm" },
  retreat: { body: { pitch: -6, roll: 0, yaw: 0, lift: 0 }, f: [[8, 10, 4, -6], [2, 10, 4, -6], [-5, 10, 4, -6], [-12, 12, 4, -6], [50, 14, 8, 0]], ground: "tips" },
  // v3 (Fable R2 #1): the floor creep: the back of the hand one broad low plate, palm 3-4 cm off the tile, the four fingers side by
  // side and touching at the root, bent 35 degrees or less to the floor; the thumb out at the side. Every floor shot uses it.
  creep:   { body: { pitch: 5, roll: 0, yaw: 0, lift: 0 }, f: [[2, 16, 12, 8], [0.5, 15, 12, 8], [-1, 16, 12, 8], [-3, 18, 12, 8], [48, 2, 14, 12]], ground: "tips" },
  // v3 (Fable R2 #3): climbing the post seen from behind: the back of the hand to us, fingers UP the post, tips hooked round its sides
  climbB:  { body: { pitch: 86, roll: 0, yaw: 0, lift: 0 }, f: [[20, 6, 46, 52], [5, -2, 16, 22], [-5, -2, 16, 22], [-20, 6, 46, 52], [62, 8, 16, 10]], ground: "none" },
  // v3 (Fable R2 #4): pointing: the index straight out, the other three curled into one lobe, the thumb folded over them
  point:   { body: { pitch: 8, roll: 0, yaw: 0, lift: 2 }, f: [[2, -4, 4, 2], [-1, 74, 94, 62], [-3, 76, 94, 62], [-5, 78, 92, 60], [-42, 10, 34, 24]], ground: "palm" },
  sense:   { body: { pitch: 16, roll: 0, yaw: 0, lift: 0 }, f: [[24, -8, 28, 18], [8, -14, 24, 16], [-8, -6, 30, 20], [-26, 4, 36, 22], [82, 2, 36, 20]], ground: "tips" },   // stops, the front lifts, the fingers turn to her
};
const GAIT = [0.0, 0.42, 0.81, 0.23, 0.62];   // the 5-leg gait: index, middle, ring, pinky, thumb (seeded once, kept fixed)
const DRUMO = [0.36, 0.24, 0.12, 0.0];       // drum order: pinky first, index last
function rot3(v, ax, a) {
  const c = Math.cos(a), s = Math.sin(a), [x, y, z] = v;
  if (ax === 0) return [x, y * c - z * s, y * s + z * c];
  if (ax === 1) return [x * c + z * s, y, -x * s + z * c];
  return [x * c - y * s, x * s + y * c, z];
}
const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sc3 = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const blendPose = (A, B, u) => ({ body: Object.fromEntries(Object.keys(A.body).map((k) => [k, lerp(A.body[k], B.body[k], u)])), f: A.f.map((r, i) => r.map((v, j) => lerp(v, B.f[i][j], u))), ground: u < 0.5 ? A.ground : B.ground, gA: A.ground, gB: B.ground, gu: u });

// creepStride(gait) -> cm (hand units, x scale) the creep hand moves per walk cycle with no tip sliding: measured once per gait value
// from the stance sweep of the four walking tips (gait 0.4 ~1.27 cm, 0.6 ~1.77, 0.8 ~2.47)
const STRIDES = new Map();
export function creepStride(g = 0.4) {
  if (STRIDES.has(g)) return STRIDES.get(g);
  const u0 = UID;   // the measurement must not shift the frame's svg ids (frames render the same in any order)
  const P0 = (X, Y, Z) => ({ x: X * 1000, y: Z * 1000 - Y * 1000, s: 1000 }), N = 120, xs = [];
  for (let i = 0; i <= N; i++) xs.push(hand(0, 0, 1, { pose: "creep", gait: g, walk: i / N, world: { P: P0, X: 0, Z: 0, heading: 0, scale: 1 }, t: 0 }).tips.filter((q) => q.i < 4).map((q) => q.S[0]));
  let tot = 0; for (let f = 0; f < 4; f++) for (let i = 1; i <= N; i++) tot += Math.max(0, xs[i - 1][f] - xs[i][f]);
  const v = tot / 4; STRIDES.set(g, v); UID = u0; return v;
}
// hand(x, y, k, st) -> { svg, shadow, back, front, tips [{x,y}], wrist {x,y}, centre {x,y}, top {x,y}, stride (cm per walk cycle), bbox }
//   x, y      screen point = the floor under the palm centre (or, ground "none", the palm centre itself)
//   k         px per cm (the hand is ~28 cm long); st.scale multiplies it
//   st.pose   "rest" | "walk" | "drum" | "rise" | "climb" | "reach" | "feel" | "retreat" | "sense";  st.from (default "rest"), st.amt 0..1 blend
//   st.walk   walk phase (cycles; the 5-leg gait); st.drum phase (fingers tap pinky -> index); st.reach 0..1 (index lifts + points)
//   st.curl   [5] extra curl per finger (index, middle, ring, pinky, thumb) 0..1;  st.spread extra fan deg
//   st.bristle 0..1 (the fur stands up), st.rim 0..1 + st.rimSide (-1 left | 1 right | [dx, dy]) + st.rimCol, st.key 0..1 (top sheen)
//   st.dir 1 (fingers to the right) | -1;  st.yaw / st.pitch / st.roll body deg on top of the pose;  st.view { yaw, pitch } deg
//   st.amb  multiply colour for the fur (default the mood's ambient);  st.split: view depth (cm) to split back / front (climb)
//   st.t (time: the loose bandage end sways), st.end 0..1 (how much the loose end trails), st.press 0..1 (feel: slight press)
export function hand(x, y, k0, st = {}) {
  if (st.world) { const p = st.world.P(st.world.X, st.world.Y ?? 0, st.world.Z); x = p.x; y = p.y; k0 = p.s / 100; }
  const k = k0 * (st.scale ?? 1), t = st.t ?? 0, dir = (st.dir ?? 1) < 0 ? -1 : 1, bris = clamp(st.bristle ?? 0), rimA = clamp(st.rim ?? 0);
  // v3 (Fable R2 #1): flat fur for the floor creep: locks lie along the surface (30 degrees or less off it), no bristle
  const flatF = st.flat ?? (st.pose === "creep" || st.pose === "point");
  const amb = st.amb ?? mix(M.amb, "#ffffff", 0.5);
  const col = Object.fromEntries(Object.entries(HC).map(([kk, v]) => [kk, mul(v, amb)]));
  const rimCol = st.rimCol ?? M.rim, rd = Array.isArray(st.rimSide) ? st.rimSide : [st.rimSide ?? 1, -0.6], rl = Math.hypot(rd[0], rd[1]) || 1, rimDir = [rd[0] / rl, rd[1] / rl];
  // ---- pose
  const A = HAND_POSES[st.from ?? "rest"], B = HAND_POSES[st.pose ?? "rest"] ?? A, Pz = blendPose(A, B, clamp(st.amt ?? 1));
  const ang = Pz.f.map((r) => r.slice());
  const curl = st.curl ?? [0, 0, 0, 0, 0];
  if ((st.pose ?? "rest") === "walk" || st.walk != null) {
    const ph = st.walk ?? 0, wa = st.pose === "walk" ? clamp(st.amt ?? 1) : st.pose === "creep" ? (st.gait ?? 0.4) * clamp(st.amt ?? 1) : 0.0;   // st.gait: the creep swing (stride ~ 2.5 cm x gait per cycle, see creepStride)
    ang[4][1] += wa * 6 * Math.sin(ph * Math.PI * 2);   // the thumb rides forward and up, swaying (it is not a leg)
    for (let i = 0; i < 4; i++) {
      const u = fract(ph + GAIT[i]), sw = 0.3;
      if (u < sw) { const v = u / sw; ang[i][1] += wa * lerp(26, -14, smooth(v)) - wa * 34 * bump(v); ang[i][2] += -wa * 16 * bump(v); }
      else { const v = (u - sw) / (1 - sw); ang[i][1] += wa * lerp(-14, 26, v); }
      ang[i][0] += (st.pose === "creep" ? 0 : wa) * 3 * Math.sin((ph + GAIT[i]) * Math.PI * 2);
    }
  }
  if (st.drum != null) for (let i = 0; i < 4; i++) { const u = fract(st.drum + DRUMO[i]), v = bump(u / 0.34); ang[i][1] -= 30 * v; ang[i][2] -= 8 * v; }
  if (st.reach != null) { const r = clamp(st.reach); ang[0][1] = lerp(ang[0][1], -24, r); ang[0][2] = lerp(ang[0][2], 2, r); ang[0][3] = lerp(ang[0][3], 4, r); ang[0][0] = lerp(ang[0][0], 2, r); }
  for (let i = 0; i < 5; i++) { const c = clamp(curl[i] ?? 0); ang[i][1] += c * 45; ang[i][2] += c * 62; ang[i][3] += c * 46; ang[i][0] += (st.spread ?? 0) * (i - 1.5) / 2 * (i === 4 ? -1 : 1); }
  if (st.lifts) st.lifts.forEach((v, i) => { ang[i][1] -= 42 * v; ang[i][2] -= 10 * v; });
  const press = clamp(st.press ?? 0);
  // ---- forward kinematics (hand frame)
  const fk = (F, a) => {
    const ps = [F.K], ups = [], psi = a[0] * D2R; let th = a[1] * D2R, P0 = F.K;
    if (F.thumb) th += 12 * D2R;
    for (let j = 0; j < 3; j++) {
      if (j) th += a[j + 1] * D2R;
      const d = [Math.cos(psi) * Math.cos(th), Math.sin(psi) * Math.cos(th), -Math.sin(th)], up = [Math.cos(psi) * Math.sin(th), Math.sin(psi) * Math.sin(th), Math.cos(th)];
      P0 = add3(P0, sc3(d, F.L * SEG[j])); ps.push(P0); ups.push(up);
    }
    ups.push(ups[2]);
    return { ps, ups };
  };
  const fingers = FING.map((F, i) => fk(F, ang[i]));
  // ---- body transform: hand frame -> stage (X right, Y up, Z to camera) -> view
  const bd = Pz.body, pitch = (bd.pitch + (st.pitch ?? 0)) * D2R, roll = (bd.roll + (st.roll ?? 0)) * D2R, yaw = (bd.yaw + (st.yaw ?? 0)) * D2R;
  const vyaw = (st.view?.yaw ?? 0) * D2R, vpitch = (st.view?.pitch ?? 8) * D2R;
  const toStage = (v) => { let q = rot3(v, 0, roll); q = rot3(q, 1, -pitch); q = rot3(q, 2, yaw); let S = [q[0], q[2], -q[1]]; if (dir < 0) S = [-S[0], S[1], -S[2]]; return S; };
  const toView = (S) => { let q = [S[0] * Math.cos(vyaw) + S[2] * Math.sin(vyaw), S[1], -S[0] * Math.sin(vyaw) + S[2] * Math.cos(vyaw)]; q = [q[0], q[1] * Math.cos(vpitch) - q[2] * Math.sin(vpitch), q[1] * Math.sin(vpitch) + q[2] * Math.cos(vpitch)]; return q; };
  const dirS = (v) => toStage(v);   // directions use the same rotation (no translation)
  // ground: shift the stage so the lowest contact sits on Y = 0
  const g = Pz.ground;
  // between two poses with different grounds the floor offset blends (no pop at amt 0.5: Part B7)
  const groundMin = (g) => {
    const contacts = [];
    if (g === "tips" || g === "palm") fingers.forEach((f, i) => { const sw = (st.pose === "walk" || st.pose === "creep") ? fract((st.walk ?? 0) + GAIT[i]) < 0.3 : false, lifted = (st.drum != null && i < 4 && bump(fract(st.drum + DRUMO[i]) / 0.34) > 0.2) || (st.reach > 0.3 && i === 0); if (!sw && !lifted) contacts.push(toStage(f.ps[3])); });
    if (g === "palm") PALM.forEach(([px, py]) => contacts.push(toStage([px, py, -1.7])));
    if (g === "wrist") [[-4.5, 0, -4], [-4.5, 0, 4], [-4.5, 4, 0], [-4.5, -4, 0]].forEach((v) => contacts.push(toStage(v)));
    return g === "none" || !contacts.length ? 0 : Math.min(...contacts.map((c) => c[1]));
  };
  let lift = (bd.lift ?? 0) + (st.lift ?? 0) - press * 0.8;
  const minY = Pz.gA != null && Pz.gA !== Pz.gB ? lerp(groundMin(Pz.gA), groundMin(Pz.gB), smooth(Pz.gu)) : groundMin(Pz.ground);
  const anchorS = toStage([7.5, 0.5, 0]), off = [-anchorS[0], -minY + lift, -anchorS[2]];
  const PD = st.persp ?? 0, pf = (z) => (PD > 0 ? PD / Math.max(PD * 0.35, PD - z) : 1);   // st.persp: camera distance (cm) -> near parts grow
  // st.world = { P(X, Y, Z) -> {x, y, s, z} (a set's camera), X, Y, Z (metres: the floor under the palm), heading deg (0 = fingers to +X, 90 = away) }
  const WD = st.world, hh = (WD?.heading ?? 0) * D2R, wsc = (WD?.scale ?? 1) / 100;
  const toWorld = (S) => [S[0] * Math.cos(hh) + S[2] * Math.sin(hh), S[1], S[0] * Math.sin(hh) - S[2] * Math.cos(hh)];
  const SV = WD
    ? (v) => { const S = add3(toStage(v), off), w = toWorld(S), p = WD.P(WD.X + w[0] * wsc, (WD.Y ?? 0) + w[1] * wsc, WD.Z + w[2] * wsc); return { x: p.x, y: p.y, z: -p.z * 100, S }; }
    : (v) => { const S = add3(toStage(v), off); const q = toView(S), f = pf(q[2]); return { x: x + q[0] * k * f, y: y - q[1] * k * f, z: q[2], S }; };
  // project a point already in (offset) stage space
  const SVS = WD ? (S) => { const w = toWorld(S), p = WD.P(WD.X + w[0] * wsc, (WD.Y ?? 0) + w[1] * wsc, WD.Z + w[2] * wsc); return { x: p.x, y: p.y, z: -p.z * 100 }; } : (S) => { const q = toView(S), f = pf(q[2]); return { x: x + q[0] * k * f, y: y - q[1] * k * f, z: q[2] }; };
  // view direction for facing tests: a unit vector in view space pointing to the camera is +z
  const faceOf = WD ? (vHand) => -toWorld(dirS(vHand))[2] : (vHand) => toView(dirS(vHand))[2];
  const scrDir = WD ? (vHand) => { const a = SV([7, 0.5, 0]), d = dirS(vHand), b = SV(add3([7, 0.5, 0], vHand)); return [(b.x - a.x) / k, (b.y - a.y) / k]; } : (vHand) => { const q = toView(dirS(vHand)); return [q[0], -q[1]]; };
  const LW = LWk(k * 4.2);
  const parts = [];
  // ---- shared fur helpers (screen space)
  const tuftD = (bx, by, nx, ny, fx, fy, len, wid, seed) => {
    const lean = 0.5 - 0.35 * bris, tx0 = nx * (1 - lean) + fx * lean, ty0 = ny * (1 - lean) + fy * lean, tl = Math.hypot(tx0, ty0) || 1, tx = tx0 / tl, ty = ty0 / tl, px = -ty, py = tx;
    const cu = jit(seed + 4, 0.35) * len, tip = [bx + tx * len + px * cu * 0.4, by + ty * len + py * cu * 0.4];
    return { d: `M${n(bx + px * wid)},${n(by + py * wid)} Q${n(bx + tx * len * 0.55 + px * (wid * 0.7 + cu * 0.5))},${n(by + ty * len * 0.55 + py * (wid * 0.7 + cu * 0.5))} ${n(tip[0])},${n(tip[1])} Q${n(bx + tx * len * 0.45 + px * (cu * 0.3 - wid * 0.4))},${n(by + ty * len * 0.45 + py * (cu * 0.3 - wid * 0.4))} ${n(bx - px * wid)},${n(by - py * wid)} Z`, tip, b: [bx, by] };
  };
  const rimOf = (nx, ny) => rimA * clamp((nx * rimDir[0] + ny * rimDir[1] - 0.2) * 1.7);
  const rimLines = (tf, w) => tf.filter((q) => q.lit > 0.05).map((q) => flat(q.d, mix(rimCol, col.furM, 0.62), `opacity="${opa(q.lit * 0.32)}"`)).join("");   // the rim light catches the outer locks (fill only, no line)
  // a lock of fur (screen space): base (bx, by), unit flow (dx, dy), length L, base width w; 3-5 strand tips, curled a little
  const lockD = (bx, by, dx, dy, L, w, seed) => {
    const N = 3 + Math.floor(hash(seed) * 3), px = -dy, py = dx, cu = (hash(seed + 1) - 0.5) * 0.9;
    const P2 = (u, a) => [bx + px * a + dx * u * L + px * cu * u * u * L * 0.4, by + py * a + dy * u * L + py * cu * u * u * L * 0.4];
    let d = `M${pa(P2(0, w / 2))}`;
    for (let m = 0; m < N; m++) {
      const v = m / (N - 1), a = (0.5 - v) * w * 0.8, len = (0.78 + 0.22 * Math.sin(v * Math.PI)) * (0.85 + 0.3 * hash(seed + m * 3.1));
      d += ` Q${pa(P2(len * 0.55, a + w / N * 0.45))} ${pa(P2(len, a * 0.6))}`;
      if (m < N - 1) { const a2 = (0.5 - (m + 0.5) / (N - 1)) * w * 0.62; d += ` Q${pa(P2(len * 0.62, a - w / N * 0.25))} ${pa(P2(0.42 * len, a2))}`; }
    }
    d += ` Q${pa(P2(0.5, -w / 2 * 0.95))} ${pa(P2(0, -w / 2))} Z`;
    return d;
  };
  // ---- the body (palm + domed back)
  {
    const sample = [];
    PALM.forEach(([px, py]) => { for (const z of [-1.5, 0.3, 1.2]) sample.push([px, py * (z > 1 ? 0.92 : 1), z]); });
    [[7, 0.5, 2.4], [10.5, 0.4, 2.2], [4, 0.5, 2.2], [12.5, 0.6, 1.7], [1.5, 0.3, 1.8], [7, 3.6, 2.0], [7, -3.4, 2.0], [7, 0.6, -1.8]].forEach((v) => sample.push(v));
    FING.slice(0, 4).forEach((F) => sample.push([F.K[0] + 0.4, F.K[1], F.K[2] + 1.4], [F.K[0] + 0.4, F.K[1], F.K[2] - 1.3]));
    const proj = sample.map((v) => SV(v)), hl = chaikin(hull(proj.map((p) => [p.x, p.y])), 2);
    const zc = SV([7, 0.5, 0]).z, faceBack = faceOf([0, 0, 1]);
    const area = hl.reduce((a, p, i) => { const q = hl[(i + 1) % hl.length]; return a + (p[0] * q[1] - q[0] * p[1]); }, 0), orient = area > 0 ? -1 : 1;
    const cxh = hl.reduce((a, p) => a + p[0], 0) / hl.length, cyh = hl.reduce((a, p) => a + p[1], 0) / hl.length;
    const segs = hl.map((A2, i) => { const B2 = hl[(i + 1) % hl.length], dx = B2[0] - A2[0], dy = B2[1] - A2[1], l = Math.hypot(dx, dy) || 1; let nr = [dy / l, -dx / l]; if (nr[0] * ((A2[0] + B2[0]) / 2 - cxh) + nr[1] * ((A2[1] + B2[1]) / 2 - cyh) < 0) nr = [-nr[0], -nr[1]]; return { A2, dx, dy, L2: l * l, nrm: nr }; });
    const edge = (p) => { let best = 1e9, nrm = [0, 0]; for (const sg of segs) { const u = clamp(((p[0] - sg.A2[0]) * sg.dx + (p[1] - sg.A2[1]) * sg.dy) / sg.L2), d = Math.hypot(p[0] - sg.A2[0] - sg.dx * u, p[1] - sg.A2[1] - sg.dy * u); if (d < best) { best = d; nrm = sg.nrm; } } return { d: best, nrm }; };
    // ---- fur (Fable R1 #6): big curved locks of 3-5 strands in two browns. Edge locks sit where the back meets the
    // silhouette and break the outline; back locks overlap from the wrist toward the knuckles (hair flows to the fingers).
    const fw = scrDir([1, 0, 0]), fl = Math.hypot(fw[0], fw[1]) || 1, fwx = fw[0] / fl, fwy = fw[1] / fl;
    const edgeL = [], backL = [];
    for (let i = 0; i < 26; i++) {
      const u = i / 26, idx = u * (PALM.length - 1), a = PALM[Math.floor(idx)], b = PALM[Math.min(PALM.length - 1, Math.floor(idx) + 1)], f = idx - Math.floor(idx);
      for (const z of [0.9, 2.0]) {
        const v = [lerp(a[0], b[0], f) * 0.96, lerp(a[1], b[1], f) * (z > 1.5 ? 0.6 : 0.95), z], q = SV(v), e = edge([q.x, q.y]);
        if (e.d > 1.8 * k) continue;
        edgeL.push({ q, e, seed: i * 13.7 + z * 5.1, x: v[0] });
      }
    }
    // keep at most 16 edge locks, spread out along the outline
    const keptE = [];
    edgeL.sort((A2, B2) => A2.e.d - B2.e.d).forEach((L1) => { if (keptE.length < 16 && keptE.every((L2) => Math.hypot(L1.q.x - L2.q.x, L1.q.y - L2.q.y) > 1.5 * k)) keptE.push(L1); });
    const tufts = keptE.map((L1) => {
      const [nx, ny] = L1.e.nrm, fN = flatF ? 0.22 : 0.6, fF = flatF ? 0.9 : 0.55, dx0 = nx * fN + fwx * fF, dy0 = ny * fN + fwy * fF, dl = Math.hypot(dx0, dy0) || 1, dx = dx0 / dl, dy = dy0 / dl;
      const L = (1.5 + 0.8 * hash(L1.seed)) * k * (1 + 0.6 * bris) * (flatF ? 0.8 : 1) * (L1.x > 12.5 ? 0.75 : 1) + L1.e.d, w = (1.2 + 0.5 * hash(L1.seed + 2)) * k;
      const d = flatF ? (() => { const bx = L1.q.x + nx * (L1.e.d - 0.6 * k), by = L1.q.y + ny * (L1.e.d - 0.6 * k), ll = 0.95 * k + L1.e.d * 0.5, rw = w * 1.15, ex0 = nx * 0.7 + fwx * 0.3, ey0 = ny * 0.7 + fwy * 0.3, el = Math.hypot(ex0, ey0) || 1, ex = ex0 / el, ey = ey0 / el, px = -ey, py = ex, Q2 = (u, v) => `${n(bx + ex * u * ll + px * v * rw)},${n(by + ey * u * ll + py * v * rw)}`;
        return `M${Q2(0, 1)} C${Q2(0.55, 1.05)} ${Q2(1.05, 0.55)} ${Q2(1, 0)} C${Q2(1.05, -0.55)} ${Q2(0.55, -1.05)} ${Q2(0, -1)} Z`; })() : lockD(L1.q.x + nx * (L1.e.d - 0.45 * k), L1.q.y + ny * (L1.e.d - 0.45 * k), dx, dy, L - L1.e.d, w, L1.seed);
      return { d, lit: rimOf(nx, ny), c: hash(L1.seed + 5) > 0.5 ? col.fur : col.furM, b: [L1.q.x, L1.q.y], tip: [L1.q.x + dx * L, L1.q.y + dy * L] };
    });
    const hd = spline(hl, true);
    let s = flat(hd, col.furD, `stroke="${INK}" stroke-width="${n(LW * 2)}" stroke-linejoin="round"`);
    // draft 1 (director's note): in the floor creep the edge fur is soft overlapping tufts (fill only, soft edge), never a row of outlined spikes
    s += flatF ? `<g filter="url(#mBlur3)">${tufts.map((tf) => flat(tf.d, mix(tf.c, col.furD, 0.35))).join("")}</g>` : tufts.map((tf) => shp(tf.d, tf.c, LW * 0.7)).join("");
    s += flat(hd, col.fur);
    // the palm: one leathery tone and one soft pad shadow, when the palm side faces the camera
    const facePalm = -faceBack;
    if (facePalm > 0.05) {
      const pl = PALM.map(([px, py]) => SV([lerp(px, 7.4, 0.12), lerp(py, 0.5, 0.14), -1.8])), pd = spline(chaikin(pl.map((p) => [p.x, p.y]), 1), true);
      s += flat(pd, col.skin, `opacity="${opa(facePalm * 1.8)}"`);
      const hc = SV([8, 0.4, -1.8]);
      s += ell(hc.x, hc.y, 3.8 * k, 3.0 * k * Math.max(0.25, facePalm), col.skinS, `opacity="${opa(facePalm * 0.5)}" filter="url(#mBlur8)"`);
    }
    // the back: a soft sheen where the key light sits, then overlapping locks laid from the wrist toward the knuckles
    if (faceBack > 0.02) {
      const sh = SV([6.5, 0.6, 2.4]);
      for (const m of [1, 0.78, 0.56, 0.34]) s += ell(sh.x, sh.y - 0.6 * k, 5.4 * k * m, 3.4 * k * m * Math.max(0.35, faceBack), col.furM, `opacity="${opa(0.19 * faceBack * (st.key ?? 1))}" filter="url(#mBlur8)"`);   // v3: a stepped soft sheen (no hard-edged patch at close range)
      for (const hx of [1.2, 3.6, 6.0, 8.4, 10.8]) for (let r = 0; r < 4; r++) {
        const hy = (r - 1.5) * 2.6 + (hx % 2.4 > 1.2 ? 0.6 : -0.6), hz = 2.3 - 0.03 * hy * hy, seed = hx * 7.7 + r * 3.3;
        const a = SV([hx, hy, hz]), b = SV([hx + 2.4, hy * 1.08, hz + 0.35 + 0.8 * bris]), dx0 = b.x - a.x, dy0 = b.y - a.y, dl = Math.hypot(dx0, dy0);
        if (dl < 0.3 * k) continue;
        backL.push(flat(lockD(a.x, a.y, dx0 / dl, dy0 / dl, Math.min(3 * k, Math.max(1.5 * k, dl * 1.2)), 1.6 * k, seed), (r + Math.round(hx)) % 2 ? col.furM : col.fur, `opacity="${opa(faceBack * ((r + Math.round(hx)) % 2 ? 0.75 : 1.4))}"`)
          + ln(`M${n(lerp(a.x, b.x, 0.45))},${n(lerp(a.y, b.y, 0.45))} Q${n(lerp(a.x, b.x, 0.75) + jit(seed, 0.4 * k))},${n(lerp(a.y, b.y, 0.75) + jit(seed + 1, 0.4 * k))} ${n(lerp(a.x, b.x, 1.05))},${n(lerp(a.y, b.y, 1.05))}`, col.furD, Math.max(0.8, 0.16 * k), `opacity="${opa(faceBack * 0.5)}"`));
      }
      s += backL.join("");
    }
    if (rimA > 0.02) s += flatF ? `<g opacity="0.45" filter="url(#mBlur3)">${rimLines(tufts, Math.max(0.9, 0.3 * k))}</g>` : rimLines(tufts, Math.max(0.9, 0.3 * k));
    parts.push({ z: zc, svg: s, kind: "body" });
  }
  // ---- fingers + thumb: thick simple lobes, fur on the back side, leathery pads, one dark tapered nail
  const tips = [];
  fingers.forEach((f, i) => {
    const F = FING[i];
    const base = add3(F.K, F.thumb ? [-1.6, -0.9, 0] : [-2.2, 0, 0]);
    const P3 = [base, ...f.ps].map((v) => SV(v));
    const NS = 18, cs = crSample(P3.map((p) => [p.x, p.y]), NS);
    const ws = cs.map((_, j) => { const u = j / (NS - 1); return (u < 0.18 ? F.wb * 1.06 : lerp(F.wb, F.wt, (u - 0.18) / 0.82)) * k * (u > 0.9 ? lerp(1, 0.86, (u - 0.9) / 0.1) : 1); });
    const zMean = P3.slice(1).reduce((a, p) => a + p.z, 0) / 4;
    const upMid = f.ups[1], faceUp = faceOf(upMid), upS = scrDir(upMid);
    // robust tangents: a foreshortened lobe (pointing at the camera) falls back to its overall direction, never flips
    const gdx = cs[NS - 1][0] - cs[0][0], gdy = cs[NS - 1][1] - cs[0][1], gl = Math.hypot(gdx, gdy), gD = gl > 0.5 * k ? [gdx / gl, gdy / gl] : (() => { const l = Math.hypot(upS[0], upS[1]) || 1; return [-upS[1] / l, upS[0] / l]; })();
    const TG = [];
    for (let j = 0; j < NS; j++) { const a = cs[Math.max(0, j - 1)], b = cs[Math.min(NS - 1, j + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), wgt = clamp(l / (0.6 * k)); let tx = lerp(gD[0], l ? dx / l : gD[0], wgt), ty = lerp(gD[1], l ? dy / l : gD[1], wgt); const m = Math.hypot(tx, ty) || 1; tx /= m; ty /= m; if (j && tx * TG[j - 1][0] + ty * TG[j - 1][1] < 0) { tx = -tx; ty = -ty; } TG.push([tx, ty]); }
    const tang = (j) => TG[j];
    const A = [], B = [];
    cs.forEach((p, j) => { const [tx, ty] = tang(j), w = ws[j] / 2; A.push([p[0] - ty * w, p[1] + tx * w]); B.push([p[0] + ty * w, p[1] - tx * w]); });
    const fillD = spline([...A, ...B.slice().reverse()], true);
    const J0 = 4;   // the root (inside the body) gets no outline, so the lobe grows out of the body
    const outlineD = spline([...A.slice(J0), ...B.slice(J0).reverse()], false);
    let s = "";
    const tf = [];
    for (let j = J0; j < NS - 3; j++) {
      const [tx, ty] = tang(j), nx = -ty, ny = tx, side = (nx * upS[0] + ny * upS[1]) >= 0 ? 1 : -1;
      const sides = [side, -side];
      for (const sd of sides) {
        const seed = i * 97 + j * 7 + (sd > 0 ? 0 : 3);
        if (hash(seed + 0.5) < (sd === side ? 0.6 : 0.9)) continue;
        const w = ws[j] / 2, len = (0.35 + 0.3 * hash(seed)) * k * (1 + 0.6 * bris) * (j > NS - 7 ? 0 : 1) * (sd === side ? 1 : 0.5);
        const q = tuftD(cs[j][0] + nx * sd * (w - 0.3 * k), cs[j][1] + ny * sd * (w - 0.3 * k), nx * sd * (flatF ? 0.2 : 0.35 + 0.4 * bris) + tx * 0.75, ny * sd * (flatF ? 0.2 : 0.35 + 0.4 * bris) + ty * 0.75, tx, ty, len, 0.45 * k, seed);
        q.lit = rimOf(nx * sd, ny * sd); tf.push(q);
      }
    }
    s += ln(outlineD, INK, LW * 2.2);
    s += flatF ? `<g filter="url(#mBlur1)">${tf.map((q) => flat(q.d, col.fur)).join("")}</g>` : tf.map((q) => shp(q.d, col.fur, LW * 0.75)).join("");
    s += flat(fillD, col.fur);
    // form: the half of the finger toward the key/rim light is a lighter brown (a soft-edged band), so each finger reads round
    { const [t9x, t9y] = tang(9), sdL = (-t9y * rimDir[0] + t9x * rimDir[1]) >= 0 ? 1 : -1;
      const c3 = cs.map((p, j) => { const [tx, ty] = tang(j), o = ws[j] * 0.24 * sdL; return [p[0] - ty * o, p[1] + tx * o]; });
      const w3 = ws.map((w, j) => w * 0.42 * smooth(j / 5) * smooth((NS - 1 - j) / 3));
      s += flat(ribbon(c3.slice(J0 - 1), w3.slice(J0 - 1)), col.furM, flatF ? `opacity="0.28" filter="url(#mBlur3)"` : `opacity="0.75" filter="url(#mBlur1)"`); }
    // the pad side: leathery skin strip, more of it when the palm side faces the camera
    const skinAmt = Math.min(0.24, clamp(-faceUp * 0.7 - 0.18));
    if (skinAmt > 0.06) {
      const [t6x, t6y] = tang(9), side0 = ((-t6y) * upS[0] + t6x * upS[1]) >= 0 ? -1 : 1;
      const c2 = cs.map((p, j) => { const [tx, ty] = tang(j), o = (1 - skinAmt) * ws[j] / 2 * side0 * 0.95; return [p[0] - ty * o, p[1] + tx * o]; });
      const w2 = ws.map((w, j) => w * skinAmt * 0.9 * smooth(j / 6) * smooth((NS - 1 - j) / 3.5));
      s += flat(ribbon(c2.slice(1), w2.slice(1)), mix(col.skin, col.fur, 0.55), `opacity="0.75"`);
    }
    // short overlapping locks on the back of the finger's first half (the shortest fur), flowing toward the tip
    if (faceUp > -0.3) for (let j = J0; j < Math.round(NS * 0.55); j += 3) { const [tx, ty] = tang(j), o = ws[j] * 0.12; s += flat(lockD(cs[j][0] + upS[0] * o - tx * 0.3 * k, cs[j][1] + upS[1] * o - ty * 0.3 * k, tx, ty, 1.5 * k, ws[j] * 0.75, i * 41 + j), (i + j) % 2 ? col.furM : col.fur, `opacity="${opa(0.5 + 0.5 * clamp(faceUp + 0.3))}"`); }
    // the nail (Fable R1 #6): one blunt dark cap over the last 20 % of the finger, on the back side, overhanging the tip a little
    {
      const j0 = Math.round((NS - 1) * 0.8), [ux, uy] = tang(NS - 1), b = cs[NS - 1], ff = clamp(Math.abs(faceUp));
      const sd = ((-uy) * upS[0] + ux * upS[1]) >= 0 ? 1 : -1, inner = lerp(0.1, -0.75, ff * (faceUp > 0 ? 1 : 0));
      const ov = 0.7 * k, wE = ws[NS - 1] / 2, EA = [], EB = [];
      for (let j = j0; j < NS; j++) { const [tx, ty] = tang(j), nx = -ty, ny = tx, w = ws[j] / 2; EA.push([cs[j][0] + nx * sd * w * 1.04, cs[j][1] + ny * sd * w * 1.04]); EB.push([cs[j][0] + nx * sd * w * inner, cs[j][1] + ny * sd * w * inner]); }
      const nx = -uy * sd, ny = ux * sd, tipx = b[0] + ux * (wE * 0.4 + ov * 0.75) + nx * wE * 0.2, tipy = b[1] + uy * (wE * 0.4 + ov * 0.75) + ny * wE * 0.2;
      const ea = EA[EA.length - 1], eb = EB[EB.length - 1];
      const d = `M${EB.map(pa).reverse().join(" L")} L${EA.map(pa).join(" L")} Q${n(ea[0] + ux * ov * 1.1)},${n(ea[1] + uy * ov * 1.1)} ${n(tipx)},${n(tipy)} Q${n(eb[0] + ux * ov * 0.9)},${n(eb[1] + uy * ov * 0.9)} ${pa(eb)} Z`;
      s += shp(d, col.nail, LW * 0.8);
      tips.push({ x: tipx, y: tipy, i, S: SV(f.ps[3]).S });
    }
    if (rimA > 0.02) { const sideR = (() => { const [tx, ty] = tang(9); return (-ty * rimDir[0] + tx * rimDir[1]) >= 0 ? 1 : -1; })(), edgeP = (sideR > 0 ? A : B).slice(J0, NS - 2), lit = rimA * clamp(Math.abs(-tang(9)[1] * rimDir[0] + tang(9)[0] * rimDir[1]) * 1.4 - 0.2); if (lit > 0.03) s += ln(spline(edgeP, false), mix(rimCol, col.furM, 0.5), Math.max(2, 0.8 * k), `opacity="${opa(lit * 0.38)}" filter="url(#mBlur3)"`); }
    parts.push({ z: zMean + (F.thumb ? -0.4 : 0), svg: s, kind: "finger", i });
  });
  // ---- the cut wrist: an old linen bandage tied with string, the loose end trailing (no blood)
  {
    const RINGS = [[-6.2, 0.5, 0.4], [-5.9, 1.8, 1.3], [-5.3, 2.8, 1.9], [-4.4, 3.4, 2.3], [-3.0, 3.6, 2.4], [-1.0, 3.6, 2.4], [0.6, 3.9, 2.4], [1.3, 4.1, 2.3]];
    const ringPts = (x0, ry, rz, m = 18) => Array.from({ length: m }, (_, j) => { const a = j / m * Math.PI * 2; return { a, v: [x0, Math.cos(a) * ry, 0.2 + Math.sin(a) * rz], nrm: [0, Math.cos(a) / ry, Math.sin(a) / rz] }; });
    const all = [];
    RINGS.forEach(([x0, ry, rz]) => ringPts(x0, ry, rz).forEach((r) => all.push(SV(r.v))));
    const hl = chaikin(hull(all.map((p) => [p.x, p.y])), 2), hd = spline(hl, true);
    const zW = SV([-2.5, 0, 0.2]).z;
    let s = flat(hd, col.linen, `stroke="${INK}" stroke-width="${LW}" stroke-linejoin="round"`);
    // soft shade on the side away from the key light (lower side in screen)
    const lowSide = SV([-2.5, 0, -2.6]), hiSide = SV([-2.5, 0, 3.0]);
    s += `<clipPath id="${uid("bw")}"><path d="${hd}"/></clipPath>`;
    const cid = `bw${UID}`;
    s += `<g clip-path="url(#${cid})">` + ell(lowSide.x, lowSide.y + 1.5 * k, 7 * k, 3.2 * k, col.linenS, `opacity="0.8" filter="url(#mBlur3)"`) + ell(hiSide.x, hiSide.y, 5 * k, 1.4 * k, mix(col.linen, "#ffffff", 0.25), `opacity="0.6" filter="url(#mBlur3)"`);
    // wraps: the front-facing half of slanted rings
    for (let j = 0; j < 7; j++) {
      const x0 = -5.0 + j * 0.86 + jit(j + 40, 0.15), sl = (j % 2 ? 0.5 : -0.4), rr = ringPts(x0, 3.65, 2.5, 24);
      const vis = rr.map((r) => { const q = SV([r.v[0] + Math.cos(r.a) * sl, r.v[1] * 1.01, r.v[2] * 1.01]); return { q, f: faceOf(r.nrm) }; });
      let d = "", on = false;
      vis.concat(vis.slice(0, 1)).forEach(({ q, f }) => { if (f > 0.05) { d += (on ? " L" : " M") + `${n(q.x)},${n(q.y)}`; on = true; } else on = false; });
      if (d) s += ln(d, col.linenD, Math.max(0.8, 0.26 * k), `opacity="0.75"`);
      if (d && j % 3 === 1) s += ln(d, mix(col.linen, "#ffffff", 0.2), Math.max(0.6, 0.15 * k), `opacity="0.5" transform="translate(${n(0.25 * k)},${n(-0.25 * k)})"`);
    }
    // old stains (brownish, never red)
    [[-3.6, 1.5, 2.6, 1.3], [-1.6, -2.2, 2.4, 0.9], [-5.2, -0.5, 2.0, 0.7]].forEach(([sx, sy, sz, r], j) => { const q = SV([sx, sy, sz]); s += flat(ring(q.x, q.y, r * k, 60 + j, 0.3, 9), col.stain, `opacity="0.3"`); });
    // the closed stump end (draft 1, director's note: it must read as a wrapped wrist, never a stitched face): the last turns of the
    // bandage wrap round it as two soft concentric folds plus a soft shade toward the middle; no centre dot, no radial lines
    const endF = faceOf([-1, 0, 0]);
    if (endF > 0.1) { for (const [rr, op] of [[0.78, 0.45], [0.5, 0.3]]) { const ring2 = Array.from({ length: 20 }, (_, j) => { const a = j / 20 * Math.PI * 2; return SV([-6.1, Math.cos(a) * 3.2 * rr, 0.2 + Math.sin(a) * 2.3 * rr]); }); s += ln("M" + ring2.slice(2, 15).map((q) => `${n(q.x)},${n(q.y)}`).join(" L"), col.linenS, Math.max(0.8, 0.22 * k), `opacity="${opa(endF * op)}" filter="url(#mBlur1)"`); } const c0 = SV([-6.2, 0.3, 0.4]); s += ell(c0.x, c0.y, 1.6 * k, 1.2 * k, col.linenS, `opacity="${opa(endF * 0.35)}" filter="url(#mBlur3)"`); }
    s += `</g>`;
    // the string: two turns and a knot on top, two short ends hang
    const sr = ringPts(-3.4, 3.7, 2.55, 24);
    for (const dx of [-0.2, 0.25]) { let d = "", on = false; sr.concat(sr.slice(0, 1)).forEach((r) => { const q = SV([r.v[0] + dx, r.v[1] * 1.02, r.v[2] * 1.02]), f = faceOf(r.nrm); if (f > 0.12) { d += (on ? " L" : " M") + `${n(q.x)},${n(q.y)}`; on = true; } else on = false; }); if (d) s += ln(d, INK, Math.max(1.3, 0.55 * k)) + ln(d, col.cord, Math.max(0.8, 0.34 * k)); }
    const kn = SV([-3.4, 0.8, 2.7]);
    if (faceOf([0, 0.25, 1]) > -0.2 && endF < 0.25) {   // the knot + its hanging ends only when the stump end is not toward us (no "eye + mouth")
      s += ell(kn.x, kn.y, 0.75 * k, 0.6 * k, col.cord, `stroke="${INK}" stroke-width="${n(LW * 0.6)}"`);
      const kS = add3(toStage([-3.4, 0.8, 2.7]), off), hang = (dx, dz, L, ph) => SVS(add3(kS, [dx + Math.sin(t * 2 + ph) * 0.3, -L, dz])), e1 = hang(-1.0, 0.6, 3.6, 0), e2 = hang(0.9, 0.9, 2.8, 1);
      s += ln(`M${n(kn.x)},${n(kn.y)} Q${n((kn.x + e1.x) / 2)},${n((kn.y + e1.y) / 2 - 0.4 * k)} ${n(e1.x)},${n(e1.y)} M${n(kn.x)},${n(kn.y)} Q${n((kn.x + e2.x) / 2)},${n((kn.y + e2.y) / 2 - 0.4 * k)} ${n(e2.x)},${n(e2.y)}`, col.cord, Math.max(0.9, 0.3 * k));
    }
    // fur pushing out from under the bandage's front edge
    const fr = ringPts(1.3, 4.0, 2.3, 22), fwB = scrDir([1, 0, 0]), fbl = Math.hypot(fwB[0], fwB[1]) || 1;
    fr.forEach((r, j) => { if (faceOf(r.nrm) < -0.1 || flatF) return;   // draft 1: none in the creep (on the linen they read as teeth)
 const q = SV(r.v), L = (0.9 + 0.9 * hash(j + 80)) * k * (1 + bris * 0.8), nq = scrDir(r.nrm), nl = Math.hypot(nq[0], nq[1]) || 1; s += (flatF ? (d, c) => flat(d, c, `filter="url(#mBlur1)"`) : shp)(tuftD(q.x, q.y, nq[0] / nl * 0.3 + fwB[0] / fbl * 0.7, nq[1] / nl * 0.3 + fwB[1] / fbl * 0.7, fwB[0] / fbl, fwB[1] / fbl, L, 0.5 * k, j + 85).d, col.fur, LW * 0.7); });
    if (rimA > 0.02 && st.wristRim !== false) { const rp = hl.filter((p) => { const c = SV([-2.5, 0, 0.2]), nx = p[0] - c.x, ny = p[1] - c.y, l = Math.hypot(nx, ny) || 1; return (nx * rimDir[0] + ny * rimDir[1]) / l > 0.5; }); if (rp.length > 2) s += ln("M" + rp.map(pa).join(" L"), rimCol, Math.max(1, 0.4 * k), `opacity="${opa(rimA * 0.6)}"`); }
    parts.push({ z: zW - 1.5, svg: s, kind: "wrist" });
    // the loose end: a frayed strip from under the knot, falls to the floor and trails behind, swaying a little
    const endA = 0.35 * clamp(st.end ?? 1);
    if (endA > 0.02) {
      // a short flap (about 6 cm) that hangs from under the knot and swings; it only touches the floor when the wrist is low
      const S0 = add3(toStage([-3.8, -2.0, st.endBack ? 2.6 : -2.2]), off), back = dir > 0 ? -1 : 1, drop = Math.min(3.2 * endA, Math.max(1.2, S0[1] - 0.2));
      const sw = Math.sin(t * 1.7) * 0.6 * endA;
      const ctrl = [S0, add3(S0, [back * 0.6 + sw * 0.3, -drop * 0.45, 0.5]), add3(S0, [back * 1.4 + sw, -drop * 0.85, 0.9]), add3(S0, [back * (2.0 + (3.6 * endA - drop) * 0.8) + sw, -drop, 1.2])];
      const ps = ctrl.map((S) => { const q = SVS(S); return [q.x, q.y]; });
      const cs = crSample(ps, 14), ws = cs.map((_, j) => (2.0 + 0.3 * Math.abs(Math.sin(j * 0.55 + 0.4)) - j * 0.07) * k);
      let e = shp(ribbon(cs, ws), col.linen, LW * 0.9) + ln("M" + cs.slice(1).map(pa).join(" L"), col.linenS, Math.max(0.8, 0.5 * k), `opacity="0.55"`);
      const tp = cs[13], tq = cs[12], dx = tp[0] - tq[0], dy = tp[1] - tq[1], l = Math.hypot(dx, dy) || 1;
      for (let j = -1; j <= 1; j++) e += ln(`M${n(tp[0] - dy / l * j * 0.6 * k)},${n(tp[1] + dx / l * j * 0.6 * k)} l${n(dx / l * 0.6 * k + jit(j + 90, 0.2 * k))},${n(dy / l * 0.6 * k + jit(j + 91, 0.2 * k))}`, col.linenS, Math.max(0.6, 0.2 * k));
      parts.push({ z: st.endBack ? zW + 6 : zW - 3, svg: e, kind: "end" });
    }
  }
  parts.sort((a, b) => a.z - b.z);
  const svg = parts.map((p) => p.svg).join("");
  // contact shadows on the floor
  let shadow = "";
  if (g !== "none") {
    const cS = SV([7.5, 0.5, 0]);
    shadow += ell(x, y, 10 * k, 3.2 * k * Math.max(0.3, Math.sin(vpitch) + 0.25), "url(#mSoft)");
    fingers.forEach((f) => { const q = SV(f.ps[3]); if (Math.abs(q.S[1]) < 0.9) shadow += ell(q.x, q.y + 0.2 * k, 1.6 * k, 0.6 * k, "#06040e", `opacity="0.45"`); });
  }
  // st.cast { sy, skew, op }: the long shadow a low light behind the hand throws toward the camera (a flipped, stretched silhouette)
  let cast = "";
  if (st.cast && g !== "none") {
    const gr = fingers.map((f) => SV(f.ps[3])).filter((q) => Math.abs(q.S[1]) < 1.2), y0 = gr.length ? gr.reduce((a, q) => a + q.y, 0) / gr.length : y;
    const sy = st.cast.sy ?? 2.2, sk = st.cast.skew ?? 0;
    cast = `<g opacity="${opa(st.cast.op ?? 0.7)}" filter="url(#mBlur3)"><g transform="matrix(1,0,${n(sk)},${n(-sy)},${n(-sk * y0)},${n(y0 * (1 + sy))})">${sil(svg)}</g></g>`;
  }
  let back = svg, front = "";
  if (st.split != null) { back = parts.filter((p) => p.z < st.split).map((p) => p.svg).join(""); front = parts.filter((p) => p.z >= st.split).map((p) => p.svg).join(""); }
  const allPts = parts.length ? tips : [];
  const wr = SV([-4.5, 0, 0]), ce = SV([7, 0.5, 0]), tp = SV([7, 0.5, 2.6]);
  const xs = [...tips.map((p) => p.x), wr.x, ce.x], ys = [...tips.map((p) => p.y), wr.y, ce.y, tp.y];
  return { svg, shadow, cast, back, front, tips, wrist: { x: wr.x, y: wr.y }, centre: { x: ce.x, y: ce.y }, top: { x: tp.x, y: tp.y }, stride: 9.5, bbox: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)] };
}

// ================================================================ camera: legend.mjs pinhole + pitch (look down +, up -)
// c = { x, y, z (metres), f (px per metre at 1 m, default 1300), h0 (screen y of the eye line, default 960), pitch deg }
export function Pc(c, X, Y, Z) {
  let dx = X - c.x, dy = Y - c.y, dz = Z - c.z; const a = (c.pitch || 0) * D2R;
  if (c.yaw) { const ya = c.yaw * D2R, cy = Math.cos(ya), sy = Math.sin(ya); [dx, dz] = [dx * cy - dz * sy, dx * sy + dz * cy]; }   // yaw + turns the view to +X
  const y2 = dy * Math.cos(a) + dz * Math.sin(a), z2 = -dy * Math.sin(a) + dz * Math.cos(a), s = (c.f || 1300) / Math.max(0.04, z2);
  return { x: W / 2 + dx * s, y: (c.h0 ?? 960) - y2 * s, s, z: z2 };
}
// project a world polygon, clipped at a near plane (z 0.06 m) so walls and floors that run behind the camera never smear the frame
export function projClip(c, pts) {
  const a = (c.pitch || 0) * D2R, ya = (c.yaw || 0) * D2R, ca = Math.cos(a), sa = Math.sin(a), cy = Math.cos(ya), sy = Math.sin(ya), NZ = 0.06;
  const cs = pts.map(([X, Y, Z]) => { let dx = X - c.x, dy = Y - c.y, dz = Z - c.z; if (ya) [dx, dz] = [dx * cy - dz * sy, dx * sy + dz * cy]; return [dx, dy * ca + dz * sa, -dy * sa + dz * ca]; });
  const out = [];
  for (let i = 0; i < cs.length; i++) { const A = cs[i], B = cs[(i + 1) % cs.length], ia = A[2] >= NZ, ib = B[2] >= NZ;
    if (ia) out.push(A);
    if (ia !== ib) { const u = (NZ - A[2]) / (B[2] - A[2]); out.push([A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, NZ]); } }
  const f = c.f || 1300, h0 = c.h0 ?? 960;
  return out.map(([x, y, z]) => [W / 2 + x * f / z, h0 - y * f / z]);
}
const PP = (c) => (X, Y, Z) => { const p = Pc(c, X, Y, Z); return [p.x, p.y]; };
const quad = (c, a, fill, extra = "") => poly(a.map(([X, Y, Z]) => PP(c)(X, Y, Z)), fill, extra);

// ================================================================ palettes (base colours, before the night light)
export const PAL = {
  sarape: ["#a8403a", "#e6d4ac", "#cf9440", "#e6d4ac", "#2f7a74", "#3e2622", "#2f7a74", "#e6d4ac", "#cf9440", "#e6d4ac"],
  sarapeW: [16, 1.4, 4.5, 1.4, 6.5, 2.2, 6.5, 1.4, 4.5, 1.4],   // stripe widths (cm), repeating along the blanket
  tile: "#b8653e", tileL: "#cf8458", tileD: "#8e4a2c", grout: "#6a5a4c",
  wash: "#ece4d0", washS: "#c9bfa8", talavera: "#2d4f9e", talaveraL: "#e8eef6", talaveraY: "#d8a83a",
  wood: "#6e4a32", woodD: "#3e2a1e", woodL: "#946a48", bedPaint: "#4f8f8c", bedPaintL: "#7fb4ae", bedPaintD: "#2f5e5c",
  colcha: "#e2d6bc", colchaS: "#bfae8e", dino: "#d9a83c", dinoS: "#b4862a", dinoG: "#4e8a4a",
  skinV: "#b97a52", skinVS: "#8a5236", skinT: "#c98d62", skinTS: "#9a603e", hair: "#1c1418", hairL: "#4a4058",
  pjV: "#8f8cc8", pjVS: "#6a66a6", star: "#e8c85a", shirtT: "#2f8a4e", shirtTS: "#1f6638", sockR: "#c43a3a", sockW: "#f2ece0",
  cat: "#8d8e96", catS: "#64656e", catW: "#ece8e0", catPink: "#d89a9a",
};
// sarape colour at a distance u (cm) along the blanket (the stripes run across the bed)
export function sarapeAt(u) {
  const Wt = PAL.sarapeW.reduce((a, b) => a + b, 0); let v = ((u % Wt) + Wt) % Wt;
  for (let i = 0; i < PAL.sarapeW.length; i++) { if (v < PAL.sarapeW[i]) return PAL.sarape[i]; v -= PAL.sarapeW[i]; }
  return PAL.sarape[0];
}

// ================================================================ Tomi's lower leg + foot (2D): knee -> shin -> ankle -> foot, bare or in the striped sock
// legFoot(x, y, k, o): x, y = the knee (screen), k px per cm. o { rot deg (shin from vertical, + swings the foot forward),
//   foot deg (foot axis from straight down: 0 = toes down, 90 = toes forward; relaxed hanging ~ 38), flip 1 (toes to the left) | -1,
//   sock 0|1 (red / white stripes from mid-shin), twitch 0..1 (toes curl at the ball), len cm (knee -> ankle, 28), light 0..1, rim 0..1 }
// -> { svg, ankle {x, y}, toe {x, y}, sockAt(u) -> {x, y} (a point on the sock's top: u 0 heel .. 1 toes, for a fingertip to touch) }
export function legFoot(x, y, k, o = {}) {
  const fl = (o.flip ?? 1) < 0 ? -1 : 1, rot = (o.rot ?? 0) * D2R * fl, L = o.len ?? 28, tw = clamp(o.twitch ?? 0), sock = !!o.sock;
  const a = (o.foot ?? 38) * D2R, skC = C_(PAL.skinT), skS = C_(PAL.skinTS), skL = C_(mix(PAL.skinT, "#ffe6cc", 0.35));
  const sR = C_(PAL.sockR), sW = C_(PAL.sockW), lw = Math.max(1, k * 0.16);
  // leg frame: knee at 0, shin down +y, front = -x (flip mirrors); then rotate by rot about the knee and scale k
  const tf = ([u, v]) => { const X = u * fl, Y = v, c = Math.cos(rot), s2 = Math.sin(rot); return [x + (X * c - Y * s2) * k, y + (X * s2 + Y * c) * k]; };
  const ank = [0, L];
  const dF = [-Math.sin(a), Math.cos(a)], nF = [Math.cos(a), Math.sin(a)];   // foot axis (to the toes) and the sole normal, leg frame
  const FP = (u, v) => [ank[0] + u * dF[0] + v * nF[0], ank[1] + u * dF[1] + v * nF[1]];
  // the toes bend down at the ball when they twitch
  const cb = tw * 0.55, bu = 9.5, FT = (u, v) => { if (u <= bu) return FP(u, v); const du = u - bu, cc = Math.cos(cb), ss = Math.sin(cb); return FP(bu + du * cc - v * ss * 0.2, v + du * ss); };
  const shinF = [[-3.2, -1.5], [-3.4, 4], [-3.0, 14], [-2.3, 22], [-2.0, L - 2.4]], calfB = [[3.5, -1.5], [4.6, 4], [4.7, 8.5], [3.8, 13.5], [2.5, 19], [1.9, 23], [1.8, L - 2.6]];
  const footTop = [FP(1.6, -2.3), FP(5, -1.7), FP(8.5, -0.7)], toes = [FT(10.6, -0.1), FT(12.1, 0.6), FT(12.9, 1.8), FT(12.4, 3.0)], sole = [FT(10.4, 3.4), FP(7, 3.1), FP(3.6, 3.1), FP(0.9, 3.7)], heel = [FP(-1.4, 3.3), FP(-2.2, 1.8), FP(-1.9, -0.6)];
  const outline = [...shinF, ...footTop, ...toes, ...sole, ...heel, ...calfB.slice().reverse()];
  const SP = outline.map(tf), d = spline(SP, true), id = uid("lf");
  let s = flat(d, sock ? sW : skC, `stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"`);
  s += `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
  const sockTop = o.sockTop ?? 10;
  if (sock) {
    // the sock: stripes round the leg (square to the shin) and round the foot (square to the foot axis), split at the ankle
    s += poly([tf([-9, -3]), tf([9, -3]), tf([9, L - sockTop]), tf([-9, L - sockTop])], skC);
    const band = (P0, P1, P2, P3, col) => poly([P0, P1, P2, P3].map(tf), col);
    for (let i = 0; i < 6; i++) { const v0 = L - sockTop + 1.4 + i * 2.0; if (v0 + 1 > L - 1.2) break; s += band([-9, v0], [9, v0], [9, v0 + 1.0], [-9, v0 + 1.0], sR); }
    for (let i = 0; i < 6; i++) { const u0 = 1.4 + i * 1.6; s += band(FP(u0, -6), FP(u0 + 0.8, -6), FP(u0 + 0.8, 7), FP(u0, 7), sR); }
    // heel + toe patches (white, as knitted), ribbed cuff, a worn darker sole, toe bumps
    s += flat(spline([FP(-3.5, 1), FP(-1, 4.5), FP(2, 4.6), FP(1.6, 1.6), FP(-1.2, -0.6)].map(tf), true), sW);
    s += flat(spline([FT(10.8, -1), FT(13.6, 1.5), FT(12.8, 4.2), FT(10.4, 4.2), FT(10.2, 1.5)].map(tf), true), sR);
    s += poly([FP(-4, 3.0), FP(14, 2.7), FP(14, 8), FP(-4, 8)].map(tf), "#2a1830", `opacity="0.25"`);
    for (let j = -3; j <= 3; j++) s += ln(`M${pa(tf([j * 1.1, L - sockTop - 0.2]))} L${pa(tf([j * 1.1 + 0.1, L - sockTop + 1.8]))}`, "#000000", Math.max(0.6, k * 0.09), `opacity="0.25"`);
    s += ln(`M${pa(tf([-6, L - sockTop]))} L${pa(tf([6, L - sockTop]))}`, INK, lw * 0.9);
  }
  // shading: the calf's back in shadow, the shin's front catches the moon, the sole darker, the ankle bone
  s += poly([tf([1.6, -3]), tf([9, -3]), tf([9, L + 2]), tf([1.2, L - 2])], "#1a0c20", `opacity="0.22" filter="url(#mBlur3)"`);
  // draft 1 (director's note): the shin's lit front is a broad soft glow, never a hard white stripe down the leg
  s += ln("M" + shinF.map((p) => pa(tf([p[0] + 1.6, p[1]]))).join(" L"), sock ? mix(sW, "#fff4e0", 0.2) : skL, Math.max(2, k * 2.4), `opacity="${opa(0.1 + 0.1 * (o.light ?? 1))}" filter="url(#mBlur8)"`);
  if (!sock) { const ab = tf(FP(0.2, -0.6)); s += ell(ab[0], ab[1], 0.9 * k, 0.7 * k, skS, `opacity="0.35" filter="url(#mBlur1)"`); s += flat(spline([FP(1, 2.6), FP(8, 2.6), FT(11.5, 2.9), FT(11, 4.6), FP(1, 4.6)].map(tf), true), skS, `opacity="0.45" filter="url(#mBlur1)"`); }
  s += `</g>`;
  // bare toes: one lobe each (no nails), the big toe in front; small toes peek behind the line of the foot
  if (!sock) {
    // small toes: soft bumps along the top line; the big toe one lobe with a crease, no nails
    [[10.3, -0.15], [10.9, 0.15], [11.5, 0.45]].forEach(([u, v]) => { const p0 = tf(FT(u - 0.45, v - 0.1)), m = tf(FT(u, v - 0.75)), p1 = tf(FT(u + 0.45, v + 0.15)); s += `<path d="M${pa(p0)} Q${pa(m)} ${pa(p1)}" fill="${skC}" stroke="${INK}" stroke-width="${n(lw * 0.7)}"/>`; });
    const bt0 = tf(FT(11.2, 1.0)), bt1 = tf(FT(11.4, 3.0)); s += ln(`M${pa(bt0)} Q${pa(tf(FT(11.7, 2.0)))} ${pa(bt1)}`, skS, Math.max(0.8, lw * 0.7), `opacity="0.7"`);
  } else {
    [[10.6, 0.0], [11.4, 0.4], [12.1, 0.9]].forEach(([u, v]) => { const p0 = tf(FT(u, v)), p1 = tf(FT(u + 0.3, v + 0.9)); s += ln(`M${pa(p0)} L${pa(p1)}`, INK, Math.max(0.6, lw * 0.5), `opacity="0.45"`); });
  }
  // moon rim along the shin front
  if ((o.rim ?? M.moon) > 0.02) s += ln("M" + shinF.slice(0, 4).map((p) => pa(tf([p[0] - 0.1, p[1]]))).join(" L"), M.rim, Math.max(1, k * 0.18), `opacity="${opa(0.5 * (o.rim ?? M.moon))}"`);
  const sockAt = (u) => { const q = tf(FP(lerp(-1, 11, clamp(u)), -1.9 + 1.6 * clamp(u) ** 2)); return { x: q[0], y: q[1] }; };
  const A2 = tf(ank), T2 = tf(FT(12.9, 1.8));
  return { svg: s, tf, L, k, ankle: { x: A2[0], y: A2[1] }, toe: { x: T2[0], y: T2[1] }, sockAt, sole: (u) => { const q = tf(FP(lerp(-1, 14, clamp(u)), 4)); return { x: q[0], y: q[1] }; } };
}
// back-compat helper: the foot alone from its ankle (used by sets): draws legFoot with a short shin above the ankle
export function foot(x, y, k, o = {}) { const L = o.shin ?? 8; return legFoot(x, y - L * k, k, { ...o, len: L, foot: o.foot ?? 38, rot: 0 }).svg; }

// ================================================================ small props shared by the sets (2D, cm units at k px per cm)
// a Talavera tile (blue on cream, hand-painted: a four-petal flower, corner quarter-rounds, a fine border) mapped on a screen quad
export function talavera(q, seed = 1, light = 1, o = {}) {
  const Q = (u, v) => quadPt(q, u, v), pq = (a) => a.map(([u, v]) => pa(Q(u, v))).join(" ");
  const cream = mul(mix(PAL.talaveraL, "#f2e2c0", hash(seed) * 0.4), o.amb ?? M.amb), blue = mul(mix(PAL.talavera, "#203a7a", hash(seed + 1) * 0.4), o.amb ?? M.amb), yel = mul(PAL.talaveraY, o.amb ?? M.amb);
  let s = `<polygon points="${pq([[0, 0], [1, 0], [1, 1], [0, 1]])}" fill="${cream}"/>`;
  const kind = o.kind ?? (Math.floor(hash(seed + 5) * 2));
  if (kind === 0) {
    // flower: four petals around a yellow eye, quarter rounds in the corners
    for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, c = Math.cos(a), sn = Math.sin(a); s += `<path d="M${pa(Q(0.5, 0.5))} Q${pa(Q(0.5 + c * 0.32 - sn * 0.16, 0.5 + sn * 0.32 + c * 0.16))} ${pa(Q(0.5 + c * 0.36, 0.5 + sn * 0.36))} Q${pa(Q(0.5 + c * 0.32 + sn * 0.16, 0.5 + sn * 0.32 - c * 0.16))} ${pa(Q(0.5, 0.5))} Z" fill="${blue}"/>`; }
    s += `<polygon points="${pq([[0.5, 0.43], [0.57, 0.5], [0.5, 0.57], [0.43, 0.5]])}" fill="${yel}"/>`;
    for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) s += `<polygon points="${pq([[u, v], [u + (u ? -0.2 : 0.2), v], [u + (u ? -0.14 : 0.14), v + (v ? -0.14 : 0.14)], [u, v + (v ? -0.2 : 0.2)]])}" fill="${blue}"/>`;
  } else {
    // star lattice: a blue diamond with a cream cross inside, dots between
    s += `<polygon points="${pq([[0.5, 0.08], [0.92, 0.5], [0.5, 0.92], [0.08, 0.5]])}" fill="${blue}"/><polygon points="${pq([[0.5, 0.24], [0.76, 0.5], [0.5, 0.76], [0.24, 0.5]])}" fill="${cream}"/><polygon points="${pq([[0.5, 0.38], [0.62, 0.5], [0.5, 0.62], [0.38, 0.5]])}" fill="${yel}"/>`;
    for (const [u, v] of [[0.12, 0.12], [0.88, 0.12], [0.88, 0.88], [0.12, 0.88]]) s += `<polygon points="${pq([[u, v - 0.05], [u + 0.05, v], [u, v + 0.05], [u - 0.05, v]])}" fill="${blue}"/>`;
  }
  // crazing / a chip on some tiles (hand-made, old)
  if (hash(seed + 7) > 0.7) s += `<polyline points="${pq([[0.1, 0.7], [0.3, 0.62], [0.42, 0.8]])}" fill="none" stroke="${mul("#8a8070", o.amb ?? M.amb)}" stroke-width="0.8" opacity="0.6"/>`;
  if (light < 1) s += `<polygon points="${pq([[0, 0], [1, 0], [1, 1], [0, 1]])}" fill="#05040c" opacity="${opa(1 - light)}"/>`;
  return s;
}
// a lucha libre mask on a nail (front view): blue with a silver flame trim around the eyes, red mouth trim, laces hanging
export function luchaMask(x, y, k, o = {}) {
  const b = mul("#2a58b8", o.amb ?? M.amb), sv = mul("#d8dce8", o.amb ?? M.amb), r = mul("#c8302e", o.amb ?? M.amb), dk = "#0c0a18", lw = Math.max(0.8, k * 0.12);
  const P2 = (u, v) => `${n(x + u * k)},${n(y + v * k)}`;
  let s = `<circle cx="${n(x)}" cy="${n(y - 1.2 * k)}" r="${n(0.35 * k)}" fill="${mul("#888", o.amb ?? M.amb)}"/>` + ln(`M${P2(0, -1.2)} L${P2(-3.4, 1.2)} M${P2(0, -1.2)} L${P2(3.4, 1.2)}`, mul("#d8d0b8", o.amb ?? M.amb), Math.max(0.6, k * 0.08));
  s += `<path d="M${P2(0, 1)} C${P2(7.4, 1)} ${P2(8.6, 9)} ${P2(7.4, 14)} C${P2(6.4, 19)} ${P2(3.6, 22.5)} ${P2(0, 23)} C${P2(-3.6, 22.5)} ${P2(-6.4, 19)} ${P2(-7.4, 14)} C${P2(-8.6, 9)} ${P2(-7.4, 1)} ${P2(0, 1)} Z" fill="${b}" stroke="${INK}" stroke-width="${n(lw)}"/>`;
  // silver flames around both eyes, a forehead diamond, red around the mouth
  for (const sd of [-1, 1]) s += `<path d="M${P2(sd * 1.2, 9.5)} Q${P2(sd * 3.4, 6.2)} ${P2(sd * 6.4, 7.6)} L${P2(sd * 7.8, 5.6)} L${P2(sd * 6.6, 9.4)} Q${P2(sd * 5.8, 13)} ${P2(sd * 2.6, 12.8)} Q${P2(sd * 1.2, 11.8)} ${P2(sd * 1.2, 9.5)} Z" fill="${sv}" stroke="${INK}" stroke-width="${n(lw * 0.7)}"/><ellipse cx="${n(x + sd * 3.9 * k)}" cy="${n(y + 10 * k)}" rx="${n(1.8 * k)}" ry="${n(1.2 * k)}" fill="${dk}"/>`;
  s += `<path d="M${P2(0, 2.6)} L${P2(1.6, 5)} L${P2(0, 7.2)} L${P2(-1.6, 5)} Z" fill="${r}" stroke="${INK}" stroke-width="${n(lw * 0.6)}"/>`;
  s += `<path d="M${P2(-2.8, 17.2)} Q${P2(0, 15.6)} ${P2(2.8, 17.2)} Q${P2(2.2, 19.8)} ${P2(0, 20)} Q${P2(-2.2, 19.8)} ${P2(-2.8, 17.2)} Z" fill="${r}" stroke="${INK}" stroke-width="${n(lw * 0.6)}"/><ellipse cx="${n(x)}" cy="${n(y + 17.9 * k)}" rx="${n(1.5 * k)}" ry="${n(0.7 * k)}" fill="${dk}"/>`;
  s += ln(`M${P2(-6.6, 6)} Q${P2(-4, 2.4)} ${P2(0, 2.2)}`, mix(b, "#ffffff", 0.35), Math.max(0.8, k * 0.25), `opacity="0.6"`);
  s += ln(`M${P2(-1.5, 22.8)} q${n(-0.6 * k)},${n(3 * k)} ${n(-1.4 * k)},${n(5.5 * k)} M${P2(1.5, 22.8)} q${n(0.5 * k)},${n(3 * k)} ${n(1.1 * k)},${n(6 * k)}`, sv, Math.max(0.7, k * 0.14));
  return s;
}

// ================================================================ UNDER THE BED (frame 0, lines 5-9). A floor-level camera under VALERIA's bed looks
// across the moonlit gap at the side of TOMI's bed: his drape + fringe, the dark under it (where the hand lives), his round
// turned bed leg at the foot end (right), his leg hanging over the edge, the foot in front of his drape, the wall beyond.
// Local frame: X along the beds (left = head end, nightstand + candle; right = foot end), Y up, Z away from the camera.
// Valeria's bed edge at Z = 0 (her rail + sarape fringe frame the top), Tomi's drape at Z = 0.9, the wall at Z = 2.35.
//   underBed(t, o) -> { back, floor, tomi, light, front, P(X, Y, Z) -> {x, y, s, z}, foot {x, y, k}, leg {x, y} (bed leg screen) }
//   compose: back + floor + light + tomi + [hand.shadow + hand] + front
//   o { cam (UNDER.cam | UNDER.close | UNDER.leg), fringe 0..1 (Tomi's fringe sway), lift 0..1 (the fringe lifts: something under it),
//       foot 0|1, sock 0|1, footUp 0..1 (the leg jerks up onto the bed), twitch 0..1, motes 0..1, glint 0..1 (fingernails in the dark), nailUp(i, t) px each nail is raised (taps) }
// floor props in a world set: [kind, X, Z, size?, seed?]; P3 = the set's projection, paint(base, X, Z) its painted light
export function floorProps(P3, paint, list) {
  let out = "";
  for (const [kind, X, Z, r0 = 0.04, sd = 1] of list) {
    if (kind === "dust") { const q = P3(X, r0 * 0.5, Z), R = r0 * q.s, g0 = P3(X, 0, Z); out += ell(g0.x, g0.y, R * 1.3, R * 0.3, "#06040e", `opacity="0.35"`); for (let j = 0; j < 5; j++) out += flat(ring(q.x + jit(sd * 9 + j, R * 0.6), q.y + jit(sd * 9 + j + 0.5, R * 0.3), R * (0.4 + 0.3 * hash(sd + j)), sd * 13 + j, 0.45, 14, 0.6), paint("#6e6a72", X, Z), `opacity="0.45" filter="url(#mBlur3)"`); for (let j = 0; j < 14; j++) { const a0 = hash(sd + j * 2.3) * 6.28, r1 = R * (0.3 + 0.9 * hash(sd + j * 3.7)); out += ln(`M${n(q.x + Math.cos(a0) * R * 0.2)},${n(q.y + Math.sin(a0) * R * 0.1)} q${n(Math.cos(a0 + 0.8) * r1 * 0.6)},${n(Math.sin(a0 + 0.8) * r1 * 0.3)} ${n(Math.cos(a0) * r1)},${n(Math.sin(a0) * r1 * 0.45)}`, paint(j % 2 ? "#8a8690" : "#5e5a64", X, Z), Math.max(0.8, R * 0.05), `opacity="0.75" fill="none" stroke-linecap="round"`); } }   // v2 (Fable R1 #13): a grey wisp of fluff, not a tissue
    if (kind === "marble") { const q = P3(X, 0.008, Z), R = 0.008 * q.s; out += ell(q.x + R * 0.5, q.y + R * 0.95, R * 1.4, R * 0.35, "#06040e", `opacity="0.5"`) + `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(R)}" fill="${paint("#2f8a80", X, Z)}" stroke="${INK}" stroke-width="1"/>` + ln(`M${n(q.x - R * 0.6)},${n(q.y + R * 0.2)} Q${n(q.x)},${n(q.y - R * 0.7)} ${n(q.x + R * 0.55)},${n(q.y + R * 0.3)}`, paint("#f0d060", X, Z), Math.max(1, R * 0.28)) + `<circle cx="${n(q.x - R * 0.35)}" cy="${n(q.y - R * 0.4)}" r="${n(R * 0.24)}" fill="${LIGHT.MOONL}"/>`; }
    if (kind === "crayon") { const a = P3(X, 0.005, Z), b = P3(X + 0.06, 0.005, Z + 0.02), r = 0.0045 * a.s; out += ln(`M${n(a.x)},${n(a.y + r)} L${n(b.x)},${n(b.y + r)}`, "#06040e", r * 2.4, `opacity="0.4"`) + ln(`M${n(a.x)},${n(a.y)} L${n(b.x)},${n(b.y)}`, INK, r * 2.3) + ln(`M${n(a.x)},${n(a.y)} L${n(b.x)},${n(b.y)}`, paint("#c8342e", X, Z), r * 1.8) + ln(`M${n(lerp(a.x, b.x, 0.3))},${n(lerp(a.y, b.y, 0.3))} L${n(lerp(a.x, b.x, 0.8))},${n(lerp(a.y, b.y, 0.8))}`, paint("#e8e0d0", X, Z), r * 0.6, `opacity="0.75"`); const c2 = P3(X + 0.085, 0.004, Z + 0.035); out += ln(`M${n(c2.x)},${n(c2.y)} l${n(0.02 * c2.s)},${n(-0.002 * c2.s)}`, paint("#c8342e", X, Z), r * 1.8); }
    if (kind === "dino") {   // Tomi's plastic sauropod standing in the gap: legs, long neck, tapering tail (Fable R1 #2: #4f7a66)
      const q = P3(X, 0, Z), k2 = q.s / 100, fl2 = sd % 2 ? -1 : 1, D = (x, y) => `${n(q.x + x * fl2 * k2)},${n(q.y + y * k2)}`, dc = paint("#4f7a66", X, Z), dcs = paint("#355446", X, Z);
      out += ell(q.x, q.y, 9 * k2, 1.4 * k2, "#06040e", `opacity="0.45"`);
      out += `<path d="M${D(-2.2, 0)} L${D(-2.6, -3.4)} M${D(2.4, 0)} L${D(2.2, -3.4)}" stroke="${INK}" stroke-width="${n(1.9 * k2)}" stroke-linecap="round"/><path d="M${D(-2.2, 0)} L${D(-2.6, -3.4)} M${D(2.4, 0)} L${D(2.2, -3.4)}" stroke="${dcs}" stroke-width="${n(1.3 * k2)}" stroke-linecap="round"/>`;
      out += `<path d="M${D(-4.6, -3.2)} Q${D(-4.4, -7)} ${D(0, -7.2)} Q${D(3.2, -7.2)} ${D(4.2, -6)} Q${D(6.2, -9.5)} ${D(6.6, -12.6)} Q${D(7.2, -14.2)} ${D(8.8, -13.8)} Q${D(9.8, -13)} ${D(8.6, -12.3)} Q${D(7.8, -12)} ${D(7.6, -10.8)} Q${D(7, -6.6)} ${D(5, -3.4)} Q${D(1, -2.4)} ${D(-3, -3)} Q${D(-7, -2.6)} ${D(-10.5, -1.2)} Q${D(-7.5, -3.8)} ${D(-4.6, -3.2)} Z" fill="${dc}" stroke="${INK}" stroke-width="${n(Math.max(1, 0.25 * k2))}" stroke-linejoin="round"/>`;
      out += `<path d="M${D(-1.6, -2.6)} L${D(-1.9, 0)} M${D(3.4, -2.8)} L${D(3.2, 0)}" stroke="${INK}" stroke-width="${n(2.1 * k2)}" stroke-linecap="round"/><path d="M${D(-1.6, -2.6)} L${D(-1.9, 0)} M${D(3.4, -2.8)} L${D(3.2, 0)}" stroke="${dc}" stroke-width="${n(1.5 * k2)}" stroke-linecap="round"/>`;
      out += `<path d="M${D(-3, -6.4)} Q${D(0, -7.4)} ${D(3.6, -6.4)}" stroke="${mix(dc, "#ffffff", 0.25)}" stroke-width="${n(0.5 * k2)}" fill="none" opacity="0.6"/><circle cx="${n(q.x + 8.3 * fl2 * k2)}" cy="${n(q.y - 13.2 * k2)}" r="${n(0.35 * k2)}" fill="${INK}"/>`;
    }
  }
  return out;
}
export const UNDER = {
  cam: { x: 0.47, y: 0.26, z: -0.3, f: 1150, h0: 980, pitch: 16 },     // FRAME 0: the gap, the foot, the hand walking to it
  close: { x: 0.1, y: 0.08, z: 0.05, f: 1150, h0: 1250, pitch: -4 },    // lines 5-9: nearer the fringe
  leg: { x: 0.5, y: 0.24, z: 0.42, f: 1500, h0: 1060, pitch: 4 },      // 4-6.5 s: the foot-end bed leg (the climb), the sock above
  punch: { x: 0.38, y: 0.2, z: 0.12, f: 1400, h0: 900, pitch: 10 },      // 2-4 s: punch-in, the hand under the foot
  sock: { x: 0.36, y: 0.27, z: 0.46, f: 1500, h0: 900, pitch: 6 },       // 8.5-10.5 s: the fingertip touches the sock
  floor: { x: 0.3, y: 0.16, z: 0.08, f: 1300, h0: 760, pitch: 30 },      // line 1: fingers drum the tile, close
  hero: { x: 0.3, y: 0.09, z: 0.12, f: 1250, h0: 1000, pitch: -4 },     // line 2: the hand rises on its wrist, toward us
  vEdge: 0, tDrape: 0.9, stripe: { z0: 0.24, z1: 0.62, zb: 0.43 },
  props: [["dust", 0.36, -0.13, 0.03, 1], ["dust", 0.95, 0.72, 0.035, 2], ["dust", 0.7, 1.02, 0.03, 3], ["marble", 0.74, 0.42], ["crayon", 0.5, -0.06], ["dino", 0.2, 0.5]], wall: 2.35, mattress: 0.6, fringeY: 0.36, foot: { X: 0.34, Z: 0.84 }, knee: { X: 0.3, Z: 0.93 }, bedLeg: { X: 0.6, Z: 0.885 },
};
// ================================================================ FRAME 0 v2 (Fable R1 #2): from under TOMI's bed, looking OUT
// Same floor coordinates as underBed (the gap runs along Z: Valeria's bed side at Z 0, Tomi's at Z 0.9; X along the beds,
// foot end at X 0.6), the camera turned round (yaw 180, so +X is screen LEFT). Top band: Tomi's side rail (we are under his
// bed); his striped sock hangs just below it, near, top left; the hand crosses the moon stripe toward us; beyond: Valeria's
// sarape drape and fringe, the dark under her bed, her slippers paired at the edge, the whitewashed wall with a family photo.
// underOut(t, o) -> { back, floor, light, tomi, front, P, foot, paint }; draw back + floor + light + hand + tomi + front.
//   o: cam (UNDER.out), twitch 0..1 (toes), footUp 0..1, fringe 0..1 (her tassels sway), props (as underBed), foot 0|1
export function underOut(t = 0, o = {}) {
  const c = o.cam ?? UNDER.out, P3 = (X, Y, Z) => Pc(c, X, Y, Z), PQ = PP(c), cand = M.candle, moon = M.moon, fl = flicker(t), ST = o.stripe ?? UNDER.stripe;
  // v3 (Fable R2 #2): o.stripe { z0, z1, zb } widens the moon stripe; o.clean drops the hair-clip glint, the slippers and the blurred
  // rail band; o.lostSock { X, Z, dark } places and darkens the lost sock; o.footAng sets the hanging foot (heel + ankle)
  const zV = 0, zT = 0.9, zWall = -1.05, mT = UNDER.mattress, frV = 0.33;
  const stripe = (X, Z) => moon * smooth((Z - ST.z0) / 0.04) * smooth((ST.z1 - Z) / 0.04) * smooth((1.05 - X) / 0.45) * smooth((X + 1.3) / 0.4);
  const floorLight = (X, Z) => ({ k: Z > zT ? 0.62 - 0.12 * smooth((Z - zT) / 0.4) : Z > zV ? 0.62 + 0.1 * smooth(1 - Math.abs(Z - 0.45) / 0.45) : 0.5, warm: cand * fl * clamp(0.62 - (X + 0.4) * 0.4) * 0.8, moon: stripe(X, Z) });
  const paint = (base, X, Z, k0 = 1) => { const L = floorLight(X, Z); let col = mul(base, mix("#000000", M.amb, Math.min(1, L.k * k0))); col = mix(col, mul(base, "#ffa868"), L.warm * 0.5); return mix(col, mix(mul(base, "#a8bcff"), LIGHT.MOONL, 0.42), L.moon * 0.82); };
  const wallC = (X, Y) => mix(mul(PAL.wash, mix(M.amb, "#ffffff", 0.08)), mul(PAL.wash, "#d89868"), cand * fl * clamp(0.5 - X * 0.35) * 0.75 * clamp(1.4 - Y));
  let back = "", floor = "", light = "", tomi = "", front = "";
  // ---- the far wall: whitewash in soft patches, a skirting band of Talavera, a small framed family photo
  back += `<rect width="${W}" height="${H}" fill="${wallC(0, 1)}"/>`;
  for (let i = 0; i < 10; i++) { const X0 = -2.6 + i * 0.6; back += quad(c, [[X0, 2.4, zWall], [X0 + 0.6, 2.4, zWall], [X0 + 0.6, 0, zWall], [X0, 0, zWall]], wallC(X0 + 0.3, 1)); }
  for (let i = 0; i < 6; i++) { const a = PQ(-1.2 + hash(i + 50) * 2.6, 0.75 + hash(i + 51) * 0.6, zWall); back += flat(ring(a[0], a[1], 26 + 34 * hash(i + 52), i + 53, 0.35, 10, 0.6), mul(PAL.washS, M.amb), `opacity="0.3"`); }
  for (let i = -14; i < 14; i++) { const X0 = i * 0.15; back += talavera([PQ(X0, 0.67, zWall), PQ(X0 + 0.15, 0.67, zWall), PQ(X0 + 0.15, 0.52, zWall), PQ(X0, 0.52, zWall)].map(([x, y]) => ({ x, y })), 900 + i, 0.8); }
  back += quad(c, [[-3, 0.69, zWall + 0.001], [3, 0.69, zWall + 0.001], [3, 0.67, zWall + 0.001], [-3, 0.67, zWall + 0.001]], mul(PAL.talavera, M.amb));
  { // the photo: Valeria, Tomi and mum (three soft shapes) in a carved frame, a little crooked
    const F = (u, v) => PQ(-0.05 + (u * Math.cos(0.05) - v * Math.sin(0.05)) * 1.6, 1.2 + (u * Math.sin(0.05) + v * Math.cos(0.05)) * 1.6, zWall + 0.01);
    back += poly([F(-0.12, 0.09), F(0.12, 0.09), F(0.12, -0.09), F(-0.12, -0.09)], mul(PAL.woodL, M.amb), `stroke="${INK}" stroke-width="1.4"`) + poly([F(-0.1, 0.07), F(0.1, 0.07), F(0.1, -0.07), F(-0.1, -0.07)], mul("#c8b890", M.amb));
    for (const [u, r, h, cl] of [[-0.05, 0.022, 0.06, "#6a4a7a"], [0.0, 0.026, 0.085, "#8a5a4a"], [0.05, 0.017, 0.045, "#3f7a52"]]) { const hp = F(u, -0.07 + h), bp = F(u, -0.07 + h * 0.4), k2 = P3(0, 1.2, zWall).s * 1.6; back += ell(bp[0], bp[1], r * 1.3 * k2, h * 0.4 * k2, mul(cl, M.amb)) + `<circle cx="${n(hp[0])}" cy="${n(hp[1])}" r="${n(r * 0.75 * k2)}" fill="${mul("#a87a5a", M.amb)}"/>`; }
    const nl = F(0, 0.14); back += `<circle cx="${n(nl[0])}" cy="${n(nl[1])}" r="2.5" fill="${INK}"/>` + ln(`M${pa(nl)} L${pa(F(-0.1, 0.09))} M${pa(nl)} L${pa(F(0.1, 0.09))}`, INK, 1);
  }
  { // Tomi's crayon drawing of the cat (grey scribble, a bent ear, a yellow sun) taped to the wall, a corner curling
    const D = (u, v) => PQ(0.62 + u * 0.32, 1.02 + v * 0.24, zWall + 0.01), q = [D(0, 1), D(1, 1.03), D(1, 0), D(0, 0)];
    back += poly(q, mul("#f4efe2", mix(M.amb, "#ffffff", 0.15)), `stroke="${mul("#b8ae98", M.amb)}" stroke-width="1"`) + poly([D(0.84, 0.03), D(1, 0.0), D(1, 0.2)], mul("#d8d0bc", M.amb));
    for (const [u, v] of [[0.03, 0.98], [0.97, 1.0]]) { const a = D(u - 0.06, v), b = D(u + 0.06, v); back += ln(`M${pa(a)} L${pa(b)}`, mul("#e8e0b0", M.amb), 6, `opacity="0.8"`); }
    const cc = mul("#6a6a78", M.amb); back += ln(`M${pa(D(0.25, 0.3))} Q${pa(D(0.3, 0.62))} ${pa(D(0.5, 0.6))} Q${pa(D(0.7, 0.62))} ${pa(D(0.72, 0.3))} Q${pa(D(0.5, 0.22))} ${pa(D(0.25, 0.3))}`, cc, 3) + ln(`M${pa(D(0.62, 0.6))} L${pa(D(0.6, 0.82))} L${pa(D(0.68, 0.74))} L${pa(D(0.76, 0.84))} L${pa(D(0.74, 0.6))} M${pa(D(0.25, 0.4))} Q${pa(D(0.12, 0.5))} ${pa(D(0.14, 0.75))}`, cc, 3)
      + `<circle cx="${n(D(0.15, 0.85)[0])}" cy="${n(D(0.15, 0.85)[1])}" r="${n(P3(0.6, 1.2, zWall).s * 0.025)}" fill="none" stroke="${mul("#e8b830", M.amb)}" stroke-width="3"/>` + ln(`M${pa(D(0.35, 0.3))} L${pa(D(0.33, 0.12))} M${pa(D(0.6, 0.28))} L${pa(D(0.62, 0.1))}`, cc, 3);
  }
  // ---- the floor: 20 cm terracotta tiles from the wall to under Tomi's bed (far to near)
  const T = 0.2;
  const zMax = o.zMax ?? c.z - 0.08;   // v3: a camera turned along the gap sees tiles past its own Z (clipped at the near plane)
  floor += poly(projClip(c, [[-4, 0, zWall], [4, 0, zWall], [4, 0, zMax + 0.02], [-4, 0, zMax + 0.02]]), mul(PAL.grout, mix(M.amb, "#000000", 0.4)));
  for (let iz = -6; iz < 7; iz++) for (let ix = -12; ix <= 14; ix++) {
    const X0 = ix * T - 0.11, Z0 = iz * T + 0.04, X1 = X0 + T, g = 0.0035, id = (iz + 20) * 53 + ix;
    const z0 = Math.max(Z0 + g, zWall), z1 = Math.min(Z0 + T - g, zMax);
    if (z0 >= z1) continue;
    const q = projClip(c, [[X0 + g, 0, z0], [X1 - g, 0, z0], [X1 - g, 0, z1], [X0 + g, 0, z1]]);
    if (q.length < 3 || Math.min(...q.map((p) => p[0])) > W + 40 || Math.max(...q.map((p) => p[0])) < -40 || Math.min(...q.map((p) => p[1])) > H + 40 || Math.max(...q.map((p) => p[1])) < -40) continue;
    const base = mix(mix(PAL.tile, PAL.tileD, hash(id) * 0.7), PAL.tileL, hash(id + 1) * 0.35), cx = (X0 + X1) / 2, cz = (z0 + z1) / 2;
    floor += poly(q, paint(base, cx, cz));
    if (hash(id + 2) > 0.4) floor += quad(c, [[cx - 0.05, 0, cz - 0.045], [cx + 0.065, 0, cz - 0.05], [cx + 0.045, 0, cz + 0.05], [cx - 0.065, 0, cz + 0.04]], paint(PAL.tileL, cx, cz), `opacity="0.25" filter="url(#mBlur3)"`);
    if (hash(id + 3) > 0.82) floor += quad(c, [[X1 - g, 0, z1], [X1 - g - 0.035, 0, z1], [X1 - g, 0, z1 - 0.025]], paint(PAL.grout, cx, cz));
  }
  // ---- Valeria's bed: the foot-end post (painted teal like her headboard), the sarape drape, its knotted fringe, the dark beneath
  // the dark under her bed: a box (back, foot-end side, floor), near black #0a0a1e, the floor tiles fading into it
  floor += quad(c, [[-1.4, mT, zV - 0.9], [0.6, mT, zV - 0.9], [0.6, 0, zV - 0.9], [-1.4, 0, zV - 0.9]], "#0a0a1e");
  floor += quad(c, [[0.6, mT, zV - 0.9], [0.6, mT, zV], [0.6, 0, zV], [0.6, 0, zV - 0.9]], "#15132c");
  floor += quad(c, [[-1.4, 0.001, zV - 0.9], [0.6, 0.001, zV - 0.9], [0.6, 0.001, zV], [-1.4, 0.001, zV]], "#0a0a1e", `opacity="0.8"`);
  if (!o.clean) { const sl = P3(0.2, 0.004, -0.3), k2 = sl.s / 100; floor += ell(sl.x, sl.y, 1.6 * k2, 0.5 * k2, mix(LIGHT.MOON, "#ffffff", 0.3), `opacity="0.6"`); }   // a lost hair clip glints in the dark under her bed
  const NX = 70, X0v = -1.4, X1v = 0.6;
  for (let i = 0; i < NX; i++) {
    const Xa = lerp(X1v, X0v, i / NX), Xb = lerp(X1v, X0v, (i + 1) / NX), fold = 0.85 + 0.15 * Math.sin(i * 0.9) * Math.sin(i * 0.37 + 1), base = sarapeAt((X1v - Xa) * 100 + 3);
    const col = mix(paint(base, (Xa + Xb) / 2, zV + 0.25, 1.05), "#0a0818", 1 - fold);
    floor += quad(c, [[Xa, mT + 0.02, zV], [Xb, mT + 0.02, zV], [Xb, frV + 0.04, zV], [Xa, frV + 0.04, zV]], col, `stroke="${col}" stroke-width="0.6"`);
  }
  floor += quad(c, [[X0v, mT + 0.03, zV + 0.001], [X1v, mT + 0.03, zV + 0.001], [X1v, mT + 0.005, zV + 0.001], [X0v, mT + 0.005, zV + 0.001]], paint("#3e2622", 0, 0.3));
  floor += quad(c, [[X0v, frV + 0.055, zV + 0.001], [X1v, frV + 0.055, zV + 0.001], [X1v, frV + 0.04, zV + 0.001], [X0v, frV + 0.04, zV + 0.001]], paint("#e6d4ac", 0, 0.3, 0.9));
  for (let i = 0; i < 9; i++) { const X = 0.5 - i * 0.22 + jit(i + 260, 0.03); floor += ln(`M${pa(PQ(X, mT, zV + 0.002))} Q${pa(PQ(X + 0.03, (mT + frV) / 2, zV + 0.002))} ${pa(PQ(X - 0.01, frV + 0.05, zV + 0.002))}`, "#0a0818", 10, `opacity="0.12" filter="url(#mBlur3)"`); }
  for (let i = 0; i < 150; i++) {
    const X = X1v - 0.01 - i * 0.0133 + jit(i + 470, 0.002), sw = Math.sin(t * (1.3 + hash(i + 471) * 0.6) + i * 0.8) * 0.006 * (o.fringe ?? 0.4), L = 0.05 + 0.02 * hash(i + 472);
    const a = PQ(X, frV + 0.042, zV + 0.003), b = PQ(X + sw, frV + 0.042 - L, zV + 0.006), col = paint(sarapeAt(i * 1.7), X, zV + 0.25, 0.95);
    floor += ln(`M${pa(a)} L${pa(b)}`, mix(col, "#05040e", 0.5), 2.8) + ln(`M${pa(a)} L${pa(b)}`, col, 1.4) + (i % 3 ? "" : ell(lerp(a[0], b[0], 0.25), lerp(a[1], b[1], 0.25), 2, 2.4, col));
  }
  { // the post, turned and painted, standing on the tiles in front of the drape
    const X = X1v + 0.03, prof = [[0, 0.026], [0.03, 0.032], [0.06, 0.022], [0.12, 0.02], [0.16, 0.028], [0.2, 0.019], [0.5, 0.021], [mT + 0.14, 0.023], [mT + 0.17, 0.03], [mT + 0.2, 0.012]];
    const Lp = prof.map(([Y, r]) => PQ(X + r, Y, zV + 0.03)), Rp = prof.map(([Y, r]) => PQ(X - r, Y, zV + 0.03)).reverse(), col = paint(PAL.bedPaint, X, zV + 0.2, 1.0);
    floor += ell(PQ(X, 0, zV + 0.03)[0], PQ(X, 0, zV + 0.03)[1] + 2, 0.06 * P3(X, 0, zV).s, 0.012 * P3(X, 0, zV).s, "#05040c", `opacity="0.55"`) + flat(spline([...Lp, ...Rp], true), col, `stroke="${INK}" stroke-width="1.6"`)
      + ln("M" + prof.map(([Y, r]) => pa(PQ(X + r * 0.5, Y, zV + 0.03))).join(" L"), mix(col, LIGHT.MOONL, 0.35 * moon), 3, `opacity="0.6"`);
  }
  // her slippers, paired neatly at the edge of her bed (she keeps the rules), and the lost things in the gap
  if (!o.clean) { const s0 = P3(-0.25, 0.0, zV + 0.1), k2 = s0.s / 100;
    for (const dx of [-5.5, 5.5]) { const x0 = s0.x + dx * k2, y0 = s0.y, sc = paint("#7a5aa8", -0.25, zV + 0.1, 1.1);
      floor += ell(x0, y0 + 1.6 * k2, 5 * k2, 1.4 * k2, "#06040e", `opacity="0.45"`) + `<path d="M${n(x0 - 4.2 * k2)},${n(y0 + 1 * k2)} Q${n(x0 - 4.6 * k2)},${n(y0 - 2.2 * k2)} ${n(x0)},${n(y0 - 2.6 * k2)} Q${n(x0 + 4.6 * k2)},${n(y0 - 2.2 * k2)} ${n(x0 + 4.2 * k2)},${n(y0 + 1 * k2)} Z" fill="${sc}" stroke="${INK}" stroke-width="1.2"/>`
        + ell(x0, y0 - 2.2 * k2, 2.2 * k2, 1.1 * k2, paint("#f0e4f0", -0.25, zV + 0.1, 1.1), `opacity="0.85"`); } }
  floor += floorProps(P3, paint, o.props ?? [["dust", 0.75, 0.15, 0.03, 1], ["dust", -0.6, 0.05, 0.035, 2], ["marble", 0.05, 0.42], ["crayon", 0.08, 1.02], ["dino", 0.62, 0.3, 0, 2]]);
  // ---- the moon stripe across the gap: window-bar shadows printed in it, a cold sheen, motes in the shaft; the candle pool on the right
  if (moon > 0.02) {
    light += quad(c, [[-1.3, 0.001, ST.z0], [1.0, 0.001, ST.z0], [1.0, 0.001, ST.z1], [-1.3, 0.001, ST.z1]], LIGHT.MOONL, `opacity="${opa(0.16 * moon)}" style="mix-blend-mode:screen" filter="url(#mBlur3)"`);
    for (const xb of [-0.62, -0.16, 0.3, 0.76]) light += quad(c, [[xb, 0.002, ST.z0], [xb + 0.022, 0.002, ST.z0], [xb + 0.036, 0.002, ST.z1], [xb + 0.014, 0.002, ST.z1]], "#1a1c48", `opacity="${opa(0.36 * moon)}"`);
    light += quad(c, [[-1.3, 0.002, ST.zb], [1.0, 0.002, ST.zb], [1.0, 0.002, ST.zb + 0.02], [-1.3, 0.002, ST.zb + 0.02]], "#1a1c48", `opacity="${opa(0.3 * moon)}"`);
    for (let i = 0; i < 26; i++) { const X = -0.9 + hash(i + 300) * 1.8 + Math.sin(t * 0.3 + i) * 0.03, Y = 0.03 + fract(hash(i + 301) + t * 0.018 * (0.5 + hash(i + 302))) * 0.5, Z = ST.z0 + hash(i + 303) * (ST.z1 - ST.z0), q = P3(X, Y, Z), r = Math.min(o.clean ? 2.2 : 99, Math.max(0.8, 0.0015 * q.s)); if (q.z < 0.15) continue; light += `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(r)}" fill="${LIGHT.MOONL}" opacity="${opa(0.5 * moon * hash(i + 304))}"/>`; }
  }
  if (cand > 0.02) { const q = PQ(-1.5, 0.5, 0.45); light += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="1000" fill="url(#mCandle)" opacity="${opa(0.32 * cand * fl)}" style="mix-blend-mode:screen"/>`; }
  // ---- Tomi's leg over the edge of his bed: the shin comes down past his side rail, the striped sock hangs just below it
  let footInfo = null;
  if (o.foot !== 0) {
    const up = ease3(clamp(o.footUp ?? 0)), KN = o.knee ?? UNDER.knee, kn0 = P3(KN.X, mT + 0.04, KN.Z - 0.04), an = P3(KN.X, o.ankleY ?? mT + 0.04 - 0.28, KN.Z - 0.04);
    // v3: a steep camera close under the bed puts the knee behind it; then the leg hangs from the ankle (the shin drawn up from it)
    const kk = (o.legAt === "ankle" ? an.s : kn0.s) / 100, kn = o.legAt === "ankle" ? { x: an.x + 2.9 * kk * (o.footFlip ?? -1) * -1, y: an.y - 28 * kk } : kn0;
    const lf = legFoot(kn.x, kn.y, kk, { sock: 1, twitch: o.twitch ?? 0, flip: o.footFlip ?? -1, rot: -6 + up * 75 + Math.sin(t * 0.9) * 1.5, foot: (o.footAng ?? 30) + up * 30, len: 28, light: 1 });
    tomi += lf.svg;
    footInfo = { x: lf.ankle.x, y: lf.ankle.y, k: kk, toe: lf.toe, sockAt: lf.sockAt, sole: lf.sole };
    const fz = P3(KN.X, 0, KN.Z - 0.1); floor += ell(fz.x, fz.y, 0.1 * fz.s, 0.02 * fz.s, "#0a0a28", `opacity="${opa(0.4 * (1 - up))}" filter="url(#mBlur8)"`);
  }
  // ---- the front: Tomi's bed right above us (out of focus): his side rail as a dark soft band across the top, the dino fleece
  // slipping over it in a rumpled edge; the dark under his bed at the bottom
  if (!o.clean) { const pts = []; for (let i = 0; i <= 24; i++) { const x = -40 + i * 50, y = 120 + 26 * Math.sin(i * 1.1 + 0.4) * Math.sin(i * 0.37) + 14 * Math.sin(i * 2.3); pts.push([x, y]); }
    front += `<g filter="url(#mBlur8)">` + flat(`M-60,-60 L1140,-60 L1140,${n(pts[pts.length - 1][1])} ` + pts.slice().reverse().map((p) => `L${pa(p)}`).join(" ") + " Z", mul(PAL.dino, mix(M.amb, "#000000", 0.35)))
      + `<rect x="-60" y="-60" width="1200" height="${n(100)}" fill="${mul(PAL.woodD, mix(M.amb, "#000000", 0.45))}"/></g>`; }
  if (!o.clean) front += quad(c, [[-4, 0.002, zT + 0.3], [4, 0.002, zT + 0.3], [4, 0.002, c.z], [-4, 0.002, c.z]], "#0a0a1e", `opacity="0.3" filter="url(#mBlur8)"`);
  { const LS = o.lostSock ?? {}, dk = LS.dark ?? 0, sk = P3(LS.X ?? 0.3, 0.01, LS.Z ?? zT + 0.2), k2 = sk.s / 100, red = mix(paint(PAL.sockR, 0, zT + 0.12, 0.8), "#000000", dk), wh = mix(paint(PAL.sockW, 0, zT + 0.12, 0.8), "#000000", dk), S = (x, y) => `${n(sk.x + x * k2)},${n(sk.y + y * k2)}`;   // his other sock, lost under the bed
    front += ell(sk.x, sk.y + 1.2 * k2, 9 * k2, 1.6 * k2, "#04030c", `opacity="0.5"`) + `<path d="M${S(-8, 0)} Q${S(-8.5, -2.6)} ${S(-5, -2.8)} L${S(2, -2.4)} Q${S(5.5, -4.2)} ${S(8, -2.2)} Q${S(9.5, 0.2)} ${S(6, 0.8)} L${S(-6, 1.2)} Q${S(-8.2, 1.2)} ${S(-8, 0)} Z" fill="${wh}" stroke="${INK}" stroke-width="1.2"/>`;
    for (let i = 0; i < 4; i++) { const x0 = -5 + i * 2.6; front += `<path d="M${S(x0, -2.7)} L${S(x0 + 1.2, -2.6)} L${S(x0 + 1.0, 1.0)} L${S(x0 - 0.2, 1.1)} Z" fill="${red}"/>`; } }
  return { back, floor, light, tomi, front, P: P3, foot: footInfo, paint, floorLight };
}
UNDER.out = { x: 0.24, y: 0.32, z: 1.4, f: 1600, h0: 960, pitch: 24, yaw: 180 };   // FRAME 0 v2: under Tomi's bed, looking out
export function underBed(t = 0, o = {}) {
  const c = o.cam ?? UNDER.cam, P3 = (X, Y, Z) => Pc(c, X, Y, Z), PQ = PP(c), cand = M.candle, moon = M.moon, fl = flicker(t);
  const zT = UNDER.tDrape, zW = UNDER.wall, mT = UNDER.mattress, fr = UNDER.fringeY, ST = UNDER.stripe;
  // painted light on the floor: dark under Valeria's bed (foreground), bright in the gap, the moon stripe, near-black under Tomi's bed
  const stripe = (X, Z) => moon * smooth((Z - ST.z0) / 0.04) * smooth((ST.z1 - Z) / 0.04) * smooth((1.05 - X) / 0.45) * smooth((X + 1.3) / 0.4);
  const floorLight = (X, Z) => ({ k: Z < 0 ? 0.2 + 0.18 * smooth((Z + 0.25) / 0.25) : Z < zT ? 0.42 + 0.12 * smooth(1 - Math.abs(Z - 0.45) / 0.45) : 0.26 - 0.1 * smooth((Z - zT) / 0.6), warm: cand * fl * clamp(0.62 - (X + 0.4) * 0.4) * (Z > zT ? 0.35 : 1), moon: stripe(X, Z) });
  const paint = (base, X, Z, k0 = 1) => { const L = floorLight(X, Z); let col = mul(base, mix("#000000", M.amb, L.k * k0)); col = mix(col, mul(base, "#ffa868"), L.warm * 0.5); return mix(col, mix(mul(base, "#a8bcff"), LIGHT.MOONL, 0.42), L.moon * 0.82); };
  let back = "", floor = "", tomi = "", light = "", front = "";
  // ---- the wall beyond Tomi's bed (fronto-parallel): whitewash, the Talavera band, the lucha mask; moonlit, candle on the left
  const wl = (X) => mix(mul(PAL.wash, mix(M.amb, "#000000", 0.45)), mul(PAL.wash, "#c08060"), cand * fl * clamp(0.45 - X * 0.4) * 0.7);
  const wq = [PQ(-3, 2.6, zW), PQ(3, 2.6, zW), PQ(3, 0, zW), PQ(-3, 0, zW)];
  back += `<rect width="${W}" height="${H}" fill="${wl(0)}"/>`;
  for (let i = 0; i < 8; i++) { const X0 = -2.4 + i * 0.6, X1 = X0 + 0.6; back += quad(c, [[X0, 2.6, zW], [X1, 2.6, zW], [X1, 0.5, zW], [X0, 0.5, zW]], wl((X0 + X1) / 2)); }
  for (let i = 0; i < 7; i++) { const a = PQ(-1.4 + hash(i + 50) * 2.8, 0.9 + hash(i + 51) * 1.4, zW); back += flat(ring(a[0], a[1], 30 + 40 * hash(i + 52), i + 53, 0.35, 10, 0.6), mul(PAL.washS, M.amb), `opacity="0.35"`); }   // whitewash patches
  for (let r = 0; r < 3; r++) for (let i = -12; i < 12; i++) { const X0 = i * 0.15, Y0 = 0.07 + r * 0.15; back += talavera([PQ(X0, Y0 + 0.15, zW), PQ(X0 + 0.15, Y0 + 0.15, zW), PQ(X0 + 0.15, Y0, zW), PQ(X0, Y0, zW)].map(([x, y]) => ({ x, y })), 700 + r * 31 + i, 0.75, { kind: r === 1 ? 1 : 0 }); }
  back += quad(c, [[-3, 0.52, zW - 0.001], [3, 0.52, zW - 0.001], [3, 0.5, zW - 0.001], [-3, 0.5, zW - 0.001]], mul(PAL.talavera, M.amb)) + quad(c, [[-3, 0.07, zW - 0.001], [3, 0.07, zW - 0.001], [3, 0, zW - 0.001], [-3, 0, zW - 0.001]], mul("#6a3a28", M.amb));
  { const a = Pc(c, 0.15, 0.92, zW - 0.01); back += luchaMask(a.x, a.y, a.s / 100, { amb: mix(M.amb, "#000000", 0.15) }); }
  // ---- the floor: terracotta tiles (30 cm), grout, wear, chips; painted by the light
  const T = 0.2;
  floor += quad(c, [[-4, 0, -0.2], [4, 0, -0.2], [4, 0, zW], [-4, 0, zW]], mul(PAL.grout, mix(M.amb, "#000000", 0.5)));
  for (let iz = -1; iz < 13; iz++) for (let ix = -12; ix <= 14; ix++) {
    const X0 = ix * T - 0.11, Z0 = iz * T + 0.04, X1 = X0 + T, Z1 = Math.min(zW, Z0 + T), g = 0.0035, id = (iz + 20) * 53 + ix;
    const z0 = Math.max(Z0 + g, c.z + 0.12);
    if (z0 >= Z1 - g || Z0 > zW) continue;
    const q = [PQ(X0 + g, 0, z0), PQ(X1 - g, 0, z0), PQ(X1 - g, 0, Z1 - g), PQ(X0 + g, 0, Z1 - g)];
    if (Math.min(...q.map((p) => p[0])) > W + 40 || Math.max(...q.map((p) => p[0])) < -40) continue;
    const base = mix(mix(PAL.tile, PAL.tileD, hash(id) * 0.75), PAL.tileL, hash(id + 1) * 0.35), cx = (X0 + X1) / 2, cz = (z0 + Z1) / 2;
    floor += poly(q, paint(base, cx, cz));
    if (hash(id + 2) > 0.35) floor += quad(c, [[cx - 0.05, 0, cz - 0.045], [cx + 0.065, 0, cz - 0.05], [cx + 0.045, 0, cz + 0.05], [cx - 0.065, 0, cz + 0.04]], paint(PAL.tileL, cx, cz), `opacity="0.3" filter="url(#mBlur3)"`);
    if (hash(id + 3) > 0.8) floor += quad(c, [[X1 - g, 0, Z1 - g], [X1 - g - 0.035, 0, Z1 - g], [X1 - g, 0, Z1 - g - 0.025]], paint(PAL.grout, cx, cz));
  }
  // ---- things lost on the floor (story props): dust bunnies, a marble in the moon stripe, a broken red crayon, Tomi's plastic dinosaur on its side
  floor += floorProps(P3, paint, o.props ?? UNDER.props);
  // the dark under Tomi's bed: a deep shadow pool (never black: a blue-violet that still shows the tiles)
  floor += quad(c, [[-4, 0.001, zT + 0.02], [4, 0.001, zT + 0.02], [4, 0.001, zW], [-4, 0.001, zW]], "#06051a", `opacity="0.55"`);
  floor += quad(c, [[-4, 0.001, zT - 0.12], [4, 0.001, zT - 0.12], [4, 0.001, zT + 0.04], [-4, 0.001, zT + 0.04]], "#06051a", `opacity="0.3" filter="url(#mBlur8)"`);
  // ---- the moon stripe: the window bars' shadows printed in it, the sheen on the waxed tiles, the shaft of light, dust motes
  if (moon > 0.02) {
    light += quad(c, [[-1.3, 0.001, ST.z0], [1.0, 0.001, ST.z0], [1.0, 0.001, ST.z1], [-1.3, 0.001, ST.z1]], LIGHT.MOONL, `opacity="${opa(0.2 * moon)}" style="mix-blend-mode:screen" filter="url(#mBlur3)"`);
    for (const xb of [-0.62, -0.16, 0.3, 0.76]) light += quad(c, [[xb, 0.002, ST.z0], [xb + 0.022, 0.002, ST.z0], [xb + 0.036, 0.002, ST.z1], [xb + 0.014, 0.002, ST.z1]], "#1a1c48", `opacity="${opa(0.4 * moon)}"`);
    light += quad(c, [[-1.3, 0.002, ST.zb], [1.0, 0.002, ST.zb], [1.0, 0.002, ST.zb + 0.02], [-1.3, 0.002, ST.zb + 0.02]], "#1a1c48", `opacity="${opa(0.34 * moon)}"`);
    const a = PQ(c.x - 0.2, 0, (ST.z0 + ST.z1) / 2), b = PQ(c.x - 0.2, 0.7, (ST.z0 + ST.z1) / 2);
    light += `<ellipse cx="${n(a[0])}" cy="${n((a[1] + b[1]) / 2)}" rx="760" ry="${n((a[1] - b[1]) * 0.75)}" fill="url(#mMoonG)" opacity="${opa(0.3 * moon)}" style="mix-blend-mode:screen"/>`;
    for (let i = 0; i < 30 * (o.motes ?? 1); i++) { const X = -1 + hash(i + 300) * 1.9 + Math.sin(t * 0.3 + i) * 0.03, Y = 0.03 + fract(hash(i + 301) + t * 0.018 * (0.5 + hash(i + 302))) * 0.55, Z = ST.z0 + hash(i + 303) * (ST.z1 - ST.z0), q = P3(X, Y, Z), r = 1.3 + hash(i + 304) * 1.6; light += ell(q.x, q.y, r, r, LIGHT.MOONL, `opacity="${opa((0.3 + 0.35 * Math.sin(t * 1.1 + i * 2)) * moon)}"`); }
  }
  // the waxed tiles mirror the moon stripe a little toward the lens (a soft cold streak) + scuffs where small feet run
  if (moon > 0.02) light += quad(c, [[0.05, 0.001, ST.z0], [0.95, 0.001, ST.z0], [0.75, 0.001, -0.25], [0.2, 0.001, -0.25]], LIGHT.MOON, `opacity="${opa(0.07 * moon)}" style="mix-blend-mode:screen" filter="url(#mBlur20)"`);
  for (let i = 0; i < 9; i++) { const X = 0.1 + hash(i + 610) * 0.8, Z = -0.2 + hash(i + 611) * 0.7, a = P3(X, 0.001, Z), b = P3(X + 0.03 + 0.04 * hash(i + 612), 0.001, Z + 0.006 * jit(i + 613, 1)); light += ln(`M${n(a.x)},${n(a.y)} L${n(b.x)},${n(b.y)}`, paint(PAL.tileL, X, Z), Math.max(1, 0.002 * a.s), `opacity="0.35"`); }
  if (cand > 0.02) { const q = PQ(-1.6, 0.7, 0.8); light += `<circle cx="${n(q[0])}" cy="${n(q[1])}" r="1100" fill="url(#mCandle)" opacity="${opa(0.42 * cand * fl)}" style="mix-blend-mode:screen"/>`; }
  // ---- Tomi's bed side: the foot-end leg (round, turned), the colcha drape with a woven border, the fringe, the dino blanket over the edge
  const BL = UNDER.bedLeg;
  const turned = (X, Z, top) => {   // a round turned wooden leg (profile radii along its height)
    const prof = [[0, 0.04], [0.03, 0.048], [0.06, 0.036], [0.1, 0.033], [0.14, 0.044], [0.17, 0.031], [0.24, 0.034], [0.3, 0.039], [top, 0.039]];   // v2 (Fable R1 #7): an 8 cm turned post
    const L = prof.map(([Y, r]) => PQ(X - r, Y, Z)), R = prof.map(([Y, r]) => PQ(X + r, Y, Z)).reverse();
    const col = paint(PAL.wood, X, zT - 0.05, 0.9), colL = mix(col, LIGHT.MOON, 0.18 * moon), d = spline([...L, ...R], true);
    let q = flat(d, col, `stroke="${INK}" stroke-width="1.6"`) + ln("M" + prof.map(([Y, r]) => pa(PQ(X - r * 0.55, Y, Z))).join(" L"), colL, 3, `opacity="0.7"`) + prof.slice(1, -1).map(([Y, r]) => ln(`M${pa(PQ(X - r, Y, Z))} L${pa(PQ(X + r, Y, Z))}`, INK, 1, `opacity="0.5"`)).join("");
    q += ell(PQ(X, 0, Z)[0], PQ(X, 0, Z)[1] + 2, 0.05 * P3(X, 0, Z).s, 0.012 * P3(X, 0, Z).s, "#05040c", `opacity="0.5"`);
    return q;
  };
  // the drape (cream colcha), a red + ochre woven border near the hem, soft folds; fringe below
  const lift = clamp(o.lift ?? 0);
  // the dark under his bed has depth: the floor runs in and fades out; his other sock lies there, lost (one foot is bare tonight)
  { const sk = P3(0.78, 0.012, zT + 0.16), k2 = sk.s / 100, red = paint(PAL.sockR, 0.78, zT + 0.16, 0.9), wh = paint(PAL.sockW, 0.78, zT + 0.16, 0.9), S = (x, y) => `${n(sk.x + x * k2)},${n(sk.y + y * k2)}`;
    tomi += ell(sk.x, sk.y + 1.2 * k2, 9 * k2, 1.6 * k2, "#04030c", `opacity="0.5"`) + `<path d="M${S(-8, 0)} Q${S(-8.5, -2.6)} ${S(-5, -2.8)} L${S(2, -2.4)} Q${S(5.5, -4.2)} ${S(8, -2.2)} Q${S(9.5, 0.2)} ${S(6, 0.8)} L${S(-6, 1.2)} Q${S(-8.2, 1.2)} ${S(-8, 0)} Z" fill="${wh}" stroke="${INK}" stroke-width="1"/>`;
    for (let i = 0; i < 4; i++) { const x0 = -5 + i * 2.6; tomi += `<path d="M${S(x0, -2.7)} L${S(x0 + 1.2, -2.6)} L${S(x0 + 1.0, 1.0)} L${S(x0 - 0.2, 1.1)} Z" fill="${red}"/>`; }
    tomi += `<path d="M${S(6, -3.2)} Q${S(8.6, -3)} ${S(8.4, -0.6)} Q${S(7.5, 0.8)} ${S(5.6, 0.7)} Z" fill="${red}"/>`; }
  for (let i = 1; i <= 4; i++) tomi += quad(c, [[-4, mT, zT + 0.02 + i * 0.07], [4, mT, zT + 0.02 + i * 0.07], [4, 0, zT + 0.02 + i * 0.07], [-4, 0, zT + 0.02 + i * 0.07]], "#060518", `opacity="${i === 4 ? 1 : 0.32}"`);   // the deep dark under his bed
  for (let i = 0; i < 16; i++) { const X0 = -2 + i * 0.25; tomi += quad(c, [[X0, mT + 0.03, zT], [X0 + 0.251, mT + 0.03, zT], [X0 + 0.251, fr + 0.02, zT], [X0, fr + 0.02, zT]], paint(PAL.colcha, X0 + 0.12, 0.75, 0.62)); }
  { const a = PQ(-3, mT, zT), b = PQ(-3, fr, zT); tomi += `<rect x="0" y="${n(a[1])}" width="${W}" height="${n(b[1] - a[1])}" fill="#0a0820" opacity="0.0"/>`; }
  tomi += quad(c, [[-4, fr + 0.07, zT - 0.001], [4, fr + 0.07, zT - 0.001], [4, fr + 0.055, zT - 0.001], [-4, fr + 0.055, zT - 0.001]], paint("#a8403a", 0, 0.75, 0.85));
  tomi += quad(c, [[-4, fr + 0.05, zT - 0.001], [4, fr + 0.05, zT - 0.001], [4, fr + 0.045, zT - 0.001], [-4, fr + 0.045, zT - 0.001]], paint("#cf9440", 0, 0.75, 0.85));
  for (let i = 0; i < 28; i++) { const X = -1.6 + i * 0.12, a = PQ(X - 0.02, fr + 0.06, zT - 0.002), b = PQ(X + 0.02, fr + 0.06, zT - 0.002), m = PQ(X, fr + 0.068, zT - 0.002); tomi += `<polygon points="${pa(a)} ${pa(m)} ${pa(b)}" fill="${paint("#e6d4ac", X, 0.75)}"/>`; }   // little woven triangles (greca)
  for (let i = 0; i < 12; i++) { const X = -1.5 + i * 0.27 + jit(i + 220, 0.05), a = PQ(X, mT, zT - 0.003), b = PQ(X + 0.02, fr + 0.02, zT - 0.003); tomi += ln(`M${pa(a)} Q${n(a[0] + 10)},${n((a[1] + b[1]) / 2)} ${pa(b)}`, "#000000", 14, `opacity="0.13" filter="url(#mBlur3)"`); }
  // fringe: tassels sway; o.lift raises them where something pushes from under the bed (around X = 0.3)
  for (let i = 0; i < 250; i++) {
    const X = -1.9 + i * 0.0155 + jit(i + 400, 0.003), ph = t * (1.6 + hash(i + 401) * 0.8) + i * 0.9, sw = (o.fringe ?? 0.25) * (0.6 + 0.4 * Math.exp(-((X - 0.3) ** 2) / 0.04)), swy = Math.sin(ph) * 0.012 * sw + Math.sin(ph * 2.3) * 0.004 * sw, L = 0.08 + 0.015 * hash(i + 402);
    const lf = lift * Math.exp(-((X - (o.liftX ?? 0.3)) ** 2) / 0.012);
    const a = PQ(X, fr + 0.022, zT), m = PQ(X + swy * 0.4, fr - L * 0.5 * (1 - lf * 0.4), zT - lf * 0.03), b = PQ(X + swy, fr - L * (1 - lf * 0.6), zT - lf * 0.07 + swy * 1.2);
    const col = mix(paint(PAL.colchaS, X, 0.8, 0.8), paint(PAL.colcha, X, 0.8), 0.4 + 0.6 * hash(i + 403));
    tomi += ln(`M${pa(a)} Q${pa(m)} ${pa(b)}`, mix(col, "#05040e", 0.45), 2.6) + ln(`M${pa(a)} Q${pa(m)} ${pa(b)}`, col, 1.3, `opacity="0.85"`);
    if (i % 4 === 0) tomi += ell(b[0], b[1], 1.6, 2.2, col, `opacity="0.8"`);
  }
  // the foot-end post: the bedspread is split around it (beds with a footboard), so it stands bare, in front of the drape
  tomi += turned(BL.X, BL.Z, mT + 0.12);
  // fingernail glints in the dark under the bed (line 5): two pale crescents
  // v2 (Fable R1 #7): four blunt nail tips (28-32 px) at the edge of the dark slot, moon-rimmed #8fa6d8
  if ((o.glint ?? 0) > 0.02) [[0.2, 0.004], [0.26, 0.012], [0.32, 0.008], [0.38, 0.0]].forEach(([X, dy], i) => { const q0 = P3(X, 0.01 + dy, zT + 0.03), q = { ...q0, y: q0.y - (o.nailUp ? o.nailUp(i, t) : 0) }, h = 78 + 3 * Math.sin(t * 6 + i * 1.7), w = h * 0.6;   // v3 (Fable R2 #8): caps 70 px+ with a moon rim, finger fur fading behind
    tomi += `<ellipse cx="${n(q.x)}" cy="${n(q.y + h * 0.35)}" rx="${n(w * 0.62)}" ry="${n(h * 0.75)}" fill="#3a2a24" opacity="${opa(0.6 * o.glint)}" filter="url(#mBlur8)"/>`
      + [-1, 1].map((sd) => `<path d="M${n(q.x + sd * w * 0.48)},${n(q.y + h * 0.05)} q${n(sd * w * 0.22)},${n(h * 0.12)} ${n(sd * w * 0.3)},${n(h * 0.34)}" stroke="#5a4032" stroke-width="3" fill="none" stroke-linecap="round" opacity="${opa(0.55 * o.glint)}"/>`).join("")
      + `<path d="M${n(q.x - w / 2)},${n(q.y)} Q${n(q.x - w / 2)},${n(q.y - h)} ${n(q.x + w * 0.05)},${n(q.y - h)} Q${n(q.x + w / 2)},${n(q.y - h)} ${n(q.x + w / 2)},${n(q.y)} Z" fill="#1a1210" opacity="${opa(o.glint)}"/>`
      + `<path d="M${n(q.x - w / 2)},${n(q.y - h * 0.2)} Q${n(q.x - w / 2)},${n(q.y - h)} ${n(q.x + w * 0.05)},${n(q.y - h)} Q${n(q.x + w / 2)},${n(q.y - h)} ${n(q.x + w / 2)},${n(q.y - h * 0.3)}" fill="none" stroke="#8fa6d8" stroke-width="5" stroke-linecap="round" opacity="${opa(o.glint)}"/>`; });
  let fleece = "";
  // the dino fleece hanging over the mattress edge above the drape (mustard, green dinosaurs), rumpled
  { const pts = []; for (let i = 0; i <= 24; i++) { const X = -1.9 + i * 0.16, Y = mT - 0.03 - 0.05 * (0.5 + 0.5 * Math.sin(i * 1.3 + 0.4)) * smooth(1 - Math.abs(X - 0.4) / 1.2); pts.push(PQ(X, Y, zT - 0.012)); }
    const top = PQ(4, mT + 0.12, zT - 0.012), topL = PQ(-4, mT + 0.12, zT - 0.012);
    fleece += `<path d="M${pa(topL)} L${pa(top)} L${pa(pts[pts.length - 1])} ${spline(pts, false).replace(/^M[^C]*/, "").replace(/^ /, "")} Z" fill="none"/>`;
    const d = `M${pa(topL)} L${pa(top)} ` + pts.slice().reverse().map((p) => `L${pa(p)}`).join(" ") + " Z";
    fleece += flat(d, paint(PAL.dino, 0, 0.75, 0.9), `stroke="${INK}" stroke-width="1.4"`);
    for (let i = 0; i < 7; i++) { const X = -1.5 + i * 0.5 + jit(i + 230, 0.05), q = P3(X, mT + 0.03, zT - 0.013), k2 = q.s / 100; fleece += `<path d="M${n(q.x - 4 * k2)},${n(q.y + 1 * k2)} q${n(1 * k2)},${n(-3 * k2)} ${n(4 * k2)},${n(-3 * k2)} q${n(2 * k2)},${n(-2 * k2)} ${n(4 * k2)},${n(-1 * k2)} l${n(-1 * k2)},${n(2 * k2)} q${n(-1 * k2)},${n(2 * k2)} ${n(-3 * k2)},${n(3 * k2)} Z" fill="${paint(PAL.dinoG, X, 0.75)}"/>`; }
  }
  // ---- Tomi's leg over the edge (knee at the mattress edge, shin hanging) and the foot in the striped sock, in front of his drape
  let footInfo = null;
  if (o.foot !== 0) {
    const up = ease3(clamp(o.footUp ?? 0)), KN = UNDER.knee;
    const kn = P3(KN.X, mT + 0.04, KN.Z - 0.02), kk = kn.s / 100;
    const lf = legFoot(kn.x, kn.y, kk, { sock: o.sock ?? 1, twitch: o.twitch ?? 0, flip: 1, rot: 8 - up * 75 + Math.sin(t * 0.9) * 1.5, foot: 34 + up * 30, len: 28, light: 1 });
    // the thigh on the mattress (mostly under the fleece) and the big shirt's hem draped over the knee
    const th0 = P3(KN.X - 0.02, mT + 0.07, KN.Z + 0.25), sh = paint(PAL.shirtT, KN.X, 0.75, 1.15), shS = paint(PAL.shirtTS, KN.X, 0.75, 1.0);
    tomi += flat(ribbon([[th0.x, th0.y], [kn.x - 2 * kk, kn.y - 2 * kk]], [9 * kk, 8.5 * kk]), paint(PAL.skinT, KN.X, 0.75, 1.2), `stroke="${INK}" stroke-width="1.6"`);
    tomi += lf.svg;
    if (o.shirt) {
    const hx = kn.x, hy = kn.y - 2.5 * kk, Q = (u, v) => `${n(hx + u * kk)},${n(hy + v * kk)}`;
      tomi += `<path d="M${Q(-9, -9)} Q${Q(-8, -2)} ${Q(-6.5, 3.5)} Q${Q(-3, 5.2)} ${Q(0, 4.2)} Q${Q(3.5, 5.6)} ${Q(6.5, 3.8)} Q${Q(8, -2)} ${Q(9, -9)} Z" fill="${sh}" stroke="${INK}" stroke-width="1.6"/>`;
      tomi += `<path d="M${Q(-6.5, 3.5)} Q${Q(-3, 5.2)} ${Q(0, 4.2)} Q${Q(3.5, 5.6)} ${Q(6.5, 3.8)} L${Q(6.6, 2.4)} Q${Q(3.5, 4.2)} ${Q(0, 2.9)} Q${Q(-3, 3.9)} ${Q(-6.6, 2.1)} Z" fill="${shS}"/>`;
      tomi += ln(`M${Q(-2, -8)} Q${Q(-1, -2)} ${Q(-2.5, 3.5)} M${Q(3, -8)} Q${Q(4, -1)} ${Q(3.4, 4)}`, shS, Math.max(1, kk * 0.5), `opacity="0.7"`);
    }
    footInfo = { x: lf.ankle.x, y: lf.ankle.y, k: kk, toe: lf.toe, sockAt: lf.sockAt, sole: lf.sole };
    const fz = P3(KN.X + 0.04, 0, KN.Z - 0.12);
    floor += ell(fz.x, fz.y, 0.12 * fz.s, 0.025 * fz.s, "#0a0a28", `opacity="${opa(0.45 * (1 - up))}" filter="url(#mBlur8)"`);
  }
  tomi += fleece;   // the fleece edge falls over his thigh: the shin comes out from under it
  // ---- the foreground frame: Valeria's bed overhead (slats, her rail) and her sarape fringe hanging close to the lens (soft)
  const vz = UNDER.vEdge, slY = 0.4;
  if (c.z < vz) {
    front += quad(c, [[-4, 0.46, c.z + 0.06], [4, 0.46, c.z + 0.06], [4, 0.46, vz], [-4, 0.46, vz]], mul("#24203c", M.amb));
    for (let i = -6; i <= 6; i++) { const X = c.x + i * 0.17; front += quad(c, [[X - 0.035, slY, c.z + 0.08], [X + 0.035, slY, c.z + 0.08], [X + 0.035, slY, vz], [X - 0.035, slY, vz]], mul(PAL.woodD, mix(M.amb, "#000000", 0.25)), `stroke="${INK}" stroke-width="1"`); }
    front += quad(c, [[-4, 0.47, vz], [4, 0.47, vz], [4, 0.38, vz], [-4, 0.38, vz]], mul(PAL.woodD, M.amb), `stroke="${INK}" stroke-width="1.4"`);
    front += quad(c, [[-4, 0.385, vz], [4, 0.385, vz], [4, 0.38, vz], [-4, 0.38, vz]], mix(mul(PAL.woodL, M.amb), LIGHT.MOON, 0.35 * moon));
    // her sarape fringe: close, out of focus, lit from behind by the gap
    // her sarape hem + fringe hang just in front of the lens: back-lit by the gap, so they read as dark knotted tassels
    let fg = quad(c, [[-4, 0.47, vz + 0.012], [4, 0.47, vz + 0.012], [4, 0.36, vz + 0.012], [-4, 0.36, vz + 0.012]], mul("#3e2622", mix(M.amb, "#000000", 0.3)));
    for (let i = 0; i < 90; i++) { const X = c.x - 0.62 + i * 0.014 + jit(i + 499, 0.003), sw = Math.sin(t * 1.2 + i * 0.8) * 0.003, a = PQ(X, 0.362, vz + 0.013), b = PQ(X + sw + jit(i + 498, 0.004), 0.322 - 0.01 * hash(i + 500), vz + 0.016), col = mul(sarapeAt(i * 1.9), mix(M.amb, "#000000", 0.72));
      fg += ln(`M${pa(a)} L${pa(b)}`, "#0a0814", 7) + ln(`M${pa(a)} L${pa(b)}`, col, 4) + (i % 2 ? "" : ell(lerp(a[0], b[0], 0.3), lerp(a[1], b[1], 0.3), 5, 6, col)); }
    front += `<g filter="url(#mBlur8)">${fg}</g>`;
  }
  return { back, floor, tomi, light, front, P: P3, foot: footInfo, leg: (() => { const q = P3(UNDER.bedLeg.X, 0.2, UNDER.bedLeg.Z); return { x: q.x, y: q.y, s: q.s }; })(), floorLight, paint };
}
const ease3 = (u) => 1 - (1 - clamp(u)) ** 3;

// ================================================================ THE KIDS' ROOM (world set, 5a)
// Metres. X right, Y up, Z away from the door end. Back (head) wall Z = 6.0, left wall X = -1.8, right wall X = 1.8.
// Valeria's bed X -1.27..-0.37, Tomi's X 0.37..1.27 (a 74 cm gap: she can reach across it), both Z 4.05..6.0 (heads at the back wall). Nightstand + votive between.
// Window (iron bars, wooden shutter half open) in the back wall above the nightstand; the moon falls down the gap between the
// beds. Door to the hall in the left wall (Z 3.5..4.35), a warm gap under it. Light states: mood({candle, moon, door}).
export const ROOM = {
  wallZ: 6.0, wallL: -1.8, wallR: 1.8, ceil: 2.7,
  bedV: { x0: -1.27, x1: -0.37, z0: 4.05, z1: 6.0 }, bedT: { x0: 0.37, x1: 1.27, z0: 4.05, z1: 6.0 }, top: 0.56,
  stand: { x0: -0.22, x1: 0.22, z0: 5.6, z1: 6.0, h: 0.55 }, votive: { X: 0.02, Z: 5.82 },
  win: { x0: -0.42, x1: 0.42, y0: 1.15, y1: 2.05 }, door: { z0: 3.5, z1: 4.35, h: 2.05 },   // v2: beside Valeria's bed, so the wide view sees it and its light gap
  moonDir: [0.1, -1.05, -1],      // the moonlight travels down and toward the door end
  cam: {
    wide: { x: 0, y: 2.45, z: 3.0, f: 1340, h0: 1430, pitch: 47 },        // v2 (Fable R1 #8): the room from the foot ends, high: the beds across the lower 60 %
    valeria: { x: -0.88, y: 1.95, z: 4.3, f: 1180, h0: 820, pitch: 58 },    // over the gap onto Valeria's bed: her face at the far end, the lump at her feet
    tomi: { x: 0.84, y: 1.9, z: 4.45, f: 1300, h0: 860, pitch: 60 },      // Tomi sprawled, his foot over the edge
    lean: { x: 0, y: 1.7, z: 3.0, f: 1000, h0: 700, pitch: 26 },
    foot: { x: -0.92, y: 1.75, z: 3.3, f: 3300, h0: 560, pitch: 27 },   // v2: long lens from past her foot end: the lump big in front, her eyes over the hem beyond      // across both beds: she leans into the gap
  },
};
const CANDLE_P = () => [ROOM.votive.X, ROOM.stand.h + 0.17, ROOM.votive.Z];
// light at a world point with a normal: returns a colour (base lit by ambient, the candle pool, the moon stripe, the door gap)
function moonHit(X, Y, Z, soft = 0) {
  const [dx, dy, dz] = ROOM.moonDir, s = (ROOM.wallZ - Z) / -dz, xw = X - dx * s, yw = Y - dy * s, w = ROOM.win;
  if (s < 0) return 0;
  const u = (xw - w.x0) / (w.x1 - w.x0), v = (yw - w.y0) / (w.y1 - w.y0), k = 1 + soft;
  // v3 (Fable R2 #9): the window patch has soft edges (the frame and the half-open shutter), so no hard seam crosses a blanket;
  // light.moonSoft (close-ups) widens every edge and turns the bars into soft dips
  const sh = smooth((u + 0.04 * k) / (0.12 * k)) * smooth((0.7 - u) / (0.16 * k)) * smooth((v + 0.03 * k) / (0.1 * k)) * smooth((1.03 - v) / (0.1 * k));
  if (sh <= 0) return 0;
  if (soft > 0) { let f = 1; for (const b of [0.16, 0.36, 0.56]) f -= 0.85 * smooth(1 - Math.abs(u - b) / (0.025 * k)); f -= 0.8 * smooth(1 - Math.abs(v - 0.5) / (0.02 * k)); return Math.max(0.15, f) * sh; }
  for (const b of [0.16, 0.36, 0.56]) if (Math.abs(u - b) < 0.025) return 0.15 * sh;   // iron bars
  if (Math.abs((yw - w.y0) / (w.y1 - w.y0) - 0.5) < 0.02) return 0.2 * sh;
  return sh;
}
export function roomLight(base, X, Y, Z, nrm = [0, 1, 0], t = 0, o = {}) {
  const cp = CANDLE_P(), lx = cp[0] - X, ly = cp[1] - Y, lz = cp[2] - Z, d = Math.hypot(lx, ly, lz) || 1;
  const lamb = Math.max(0.2, (nrm[0] * lx + nrm[1] * ly + nrm[2] * lz) / d);
  const cI = M.candle * flicker(t) * lamb / (1 + (d / 0.85) ** 2) * (o.candleK ?? 1);
  const md = ROOM.moonDir, ml = Math.hypot(...md), mI = M.moon * (o.moonK ?? 1) * moonHit(X, Y, Z, o.moonSoft ?? 0) * Math.max(0, -(nrm[0] * md[0] + nrm[1] * md[1] + nrm[2] * md[2]) / ml);
  const dI = M.door * Math.exp(-Math.max(0, X - ROOM.wallL) / 0.9) * Math.exp(-(((Z - (ROOM.door.z0 + ROOM.door.z1) / 2) / 0.6) ** 2)) * (Y < 0.05 ? 1 : 0.35);
  let col = mul(base, mix("#000000", M.amb, (o.dark ?? 0.8)));
  col = mix(col, mul(base, "#b4bef0"), 0.3 * M.moon * (1 - Math.abs(nrm[1])));   // v2 (Fable R1 #8): the moon fills the whitewash a cool blue (#8f9bd0)
  col = mix(col, mul(base, "#ffb878"), clamp(cI * 1.5));
  col = mix(col, mix(mul(base, "#d8e2ff"), LIGHT.MOONL, 0.25), clamp(mI * 0.85));
  col = mix(col, mul(base, "#ffd8a0"), clamp(dI * 0.9));
  return col;
}
// a heightfield cloth (blanket) on a bed: grid over [x0, x1] x [z0, z1] at height y, bumps and ridges add height,
// the three free edges drape down to yHem. colAt(uX m, vZ m) gives the woven pattern. Returns svg (far -> near).
export function cloth(c, o, t = 0) {
  const { x0, x1, z0, z1 } = o, y = o.y ?? 0.62, NX = o.nx ?? 18, NZ = o.nz ?? 26, bumps = o.bumps ?? [], hem = o.yHem ?? 0.3;
  const hAt = (X, Z) => { let h = 0; for (const b of bumps) { const e = ((X - b.X) / b.rx) ** 2 + ((Z - b.Z) / b.rz) ** 2; if (e < 6) h += b.dome ? b.h * (e < 1 ? Math.pow(1 - e, 0.45) : 0) * smooth((1.06 - e) / 0.12) + b.h * 0.12 * Math.exp(-e * 2) : b.h * Math.exp(-e * (b.sharp ?? 1)); } const ex = o.noEdge ? 1 : Math.min(X - x0, x1 - X); return h * smooth(ex / 0.12) + 0.03 * smooth(ex / 0.15); };
  const Pw = (X, Y, Z) => { const p = Pc(c, X, Y, Z); return [p.x, p.y]; };
  const colAt = o.colAt ?? (() => PAL.colcha);
  let s = "";
  const lit = (base, X, Y, Z, nr) => roomLight(base, X, Y, Z, nr, t, o.light ?? {});
  // top surface: rows from far to near (o.soft px: a slight blur so a close-up reads as woven wool, not tiles)
  const softId = o.soft ? "mSoft" + String(o.soft).replace(".", "_") : "";
  if (o.soft) s += `<defs><filter id="${softId}" filterUnits="userSpaceOnUse" x="-20" y="-20" width="${W + 40}" height="${H + 40}"><feGaussianBlur stdDeviation="${o.soft}"/></filter></defs><g filter="url(#${softId})">`;
  // the Z grid: uniform rows plus every stripe boundary of the weave (scanned along v at mid u), so stripe edges are crisp
  // lines that follow the cloth (Fable R1 #3 / #4), not stair-steps
  const smoothSh = !o.soft && o.smooth !== false;   // Fable R1 #4: crisp weave, smooth light
  let sS = "", sH = "", qPx = 0, qN = 0;
  const ZS = Array.from({ length: NZ + 1 }, (_, j) => z0 + (z1 - z0) * j / NZ);
  if (o.crisp !== false) { let prev = colAt((x1 - x0) / 2, 0); for (let v = 0.002; v < z1 - z0; v += 0.002) { const cc = colAt((x1 - x0) / 2, v); if (cc !== prev) { ZS.push(z0 + v - 0.001); prev = cc; } } }
  ZS.sort((a, b) => a - b);
  for (let j = ZS.length - 2; j >= 0; j--) {
    const Za = ZS[j], Zb = ZS[j + 1];
    if (Zb - Za < 0.0004) continue;
    for (let i = 0; i < NX; i++) {
      const Xa = x0 + (x1 - x0) * i / NX, Xb = x0 + (x1 - x0) * (i + 1) / NX, Xm = (Xa + Xb) / 2, Zm = (Za + Zb) / 2;
      const ha = hAt(Xa, Za), hb = hAt(Xb, Za), hc = hAt(Xb, Zb), hd = hAt(Xa, Zb);
      const dhx = ((hb + hc) - (ha + hd)) / 2 / (Xb - Xa), dhz = ((hc + hd) - (ha + hb)) / 2 / (Zb - Za), nl = Math.hypot(dhx, 1, dhz);
      const nr = [-dhx / nl, 1 / nl, -dhz / nl];
      const q = [Pw(Xa, y + ha, Za), Pw(Xb, y + hb, Za), Pw(Xb, y + hc, Zb), Pw(Xa, y + hd, Zb)];
      const cp = CANDLE_P(), lx = cp[0] - Xm, ly = cp[1] - y - ha, lz = cp[2] - Zm, ll = Math.hypot(lx, ly, lz) || 1, sh = clamp(0.74 + 1.1 * ((nr[0] * lx + nr[1] * ly + nr[2] * lz) - ly) / ll + 0.7 * (nr[1] - 1));   // flat cloth 0.74; facing the candle -> 1 (highlight), facing away -> shadow
      const rel = o.relief ?? 0.7, base = lit(colAt(Xm - x0, Zm - z0), Xm, y + (ha + hc) / 2, Zm, o.flatBase ? (() => { const f = o.flatBase, v = [nr[0] * (1 - f), nr[1] * (1 - f) + f, nr[2] * (1 - f)], l = Math.hypot(...v); return v.map((c2) => c2 / l); })() : nr), dk = (1 - sh) * rel, hl = (o.hlSoft ? smooth((sh - 0.6) / 0.4) * 0.45 : clamp(sh - 0.78) * 1.6) * rel * M.candle * (o.hlK ?? 1);   // v3: hlSoft, a wide smooth ramp (no terminator line in a close-up)
      const col = smoothSh ? base : mix(mix(base, "#0a0818", Math.min(o.maxDark ?? 1, dk)), mix("#d98a4a", LIGHT.CANDLEL, 0.25), hl);
      if (Math.max(...q.map((v) => v[0])) < -40 || Math.min(...q.map((v) => v[0])) > W + 40 || Math.max(...q.map((v) => v[1])) < -40 || Math.min(...q.map((v) => v[1])) > H + 40) continue;   // off-screen: skip (keeps the blur buffer at frame size)
      s += `<polygon points="${q.map(pa).join(" ")}" fill="${col}" stroke="${col}" stroke-width="0.8"/>`;
      if (smoothSh) { const g = Math.round(255 * (1 - Math.min(o.maxDark ?? 0.62, dk * 0.8))), gh = mix("#000000", "#d98a4a", Math.min(1, hl * 0.9)), qq = q.map(pa).join(" "); sS += `<polygon points="${qq}" fill="rgb(${g},${g},${g})" stroke="rgb(${g},${g},${g})" stroke-width="1"/>`; if (hl > 0.01) sH += `<polygon points="${qq}" fill="${gh}" stroke="${gh}" stroke-width="1"/>`; qPx += Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]); qN++; }
    }
  }
  if (o.soft) s += `</g>`;
  if (smoothSh) {   // the light: a smooth multiply layer (shade) + a screen layer (candle highlight), blurred about one cell, clipped to the cloth
    const bl = n(Math.min(o.blurMax ?? 22, Math.max(o.blurMin ?? 2, qPx / Math.max(1, qN) * 1.3))), id = uid("cs"), cl = uid("cc"), edge = [];
    for (let i = 0; i <= 24; i++) { const X = lerp(x0, x1, i / 24); edge.push(Pw(X, y + hAt(X, z0), z0)); }
    for (let i = 0; i <= 24; i++) { const Z = lerp(z0, z1, i / 24); edge.push(Pw(x1, y + hAt(x1, Z), Z)); }
    for (let i = 24; i >= 0; i--) { const X = lerp(x0, x1, i / 24); edge.push(Pw(X, y + hAt(X, z1), z1)); }
    for (let i = 24; i >= 0; i--) { const Z = lerp(z0, z1, i / 24); edge.push(Pw(x0, y + hAt(x0, Z), Z)); }
    s += `<defs><filter id="${id}" filterUnits="userSpaceOnUse" x="-20" y="-20" width="${W + 40}" height="${H + 40}"><feGaussianBlur stdDeviation="${bl}"/></filter><clipPath id="${cl}"><path d="M${edge.map(pa).join(" L")} Z"/></clipPath></defs>`;
    s += `<g clip-path="url(#${cl})" style="mix-blend-mode:multiply"><g filter="url(#${id})">${sS}</g></g>` + (sH ? `<g clip-path="url(#${cl})" style="mix-blend-mode:screen"><g filter="url(#${id})">${sH}</g></g>` : "");
  }
  // the top edge turned down (its plain reverse side shows as a band), so the blanket ends in a soft fold, not a cut
  let hemA = null;   // the hem's top edge in screen px (for a cut-out under a chin, R2 1.8)
  if (o.hemTop !== false) {
    const N2 = 24, A = [], B2 = [];
    for (let i = 0; i <= N2; i++) { const X = x0 + (x1 - x0) * i / N2; A.push(Pw(X, y + hAt(X, z1) + 0.012, z1 + 0.004)); B2.push(Pw(X, y + hAt(X, z1 - (o.hemW ?? 0.08)) + 0.014, z1 - (o.hemW ?? 0.08))); }
    hemA = A.map(([ax, ay], i) => { const X = x0 + (x1 - x0) * i / N2; let yy = Math.min(ay, B2[i][1]); for (let j = 1; j <= 7; j++) { const Z = z1 - 0.35 * j / 7; yy = Math.min(yy, Pw(X, y + hAt(X, Z), Z)[1]); } return { x: ax, y: yy }; });   // the highest silhouette point of the blanket's top (band or the mound behind it)
    const hc = lit(o.hemCol ?? "#d8ccb0", (x0 + x1) / 2, y + 0.1, z1, [0, 1, -0.4]);
    s += `<path d="M${A.map(pa).join(" L")} L${B2.slice().reverse().map(pa).join(" L")} Z" fill="${hc}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>` + ln("M" + B2.map(pa).join(" L"), mix(hc, "#000000", 0.35), 2, `opacity="0.6"`);
  }
  // drapes: the side facing the camera + the foot end; wavy hem, soft folds
  const drape = (pts, nrm, uOff) => {
    let d = "";
    for (let i = 0; i < pts.length - 1; i++) {
      const [Xa, Za] = pts[i], [Xb, Zb] = pts[i + 1], wa = 0.012 * Math.sin(i * 1.7 + 0.5), wb = 0.012 * Math.sin((i + 1) * 1.7 + 0.5);
      const ta = Pw(Xa, y + hAt(Xa, Za) - 0.005, Za), tb = Pw(Xb, y + hAt(Xb, Zb) - 0.005, Zb), ba = Pw(Xa + nrm[0] * (0.02 + wa), hem + wa, Za + nrm[2] * (0.02 + wa)), bb = Pw(Xb + nrm[0] * (0.02 + wb), hem + wb, Zb + nrm[2] * (0.02 + wb));
      const fold = 0.78 + 0.22 * Math.sin(i * 1.7 + 0.5);
      const col = mix(lit(colAt(uOff + i * 0.06, 0), (Xa + Xb) / 2, (y + hem) / 2, (Za + Zb) / 2, nrm), "#000000", (1 - fold) * 0.8);
      d += `<polygon points="${pa(ta)} ${pa(tb)} ${pa(bb)} ${pa(ba)}" fill="${col}" stroke="${col}" stroke-width="0.8"/>`;
    }
    const hemP = pts.map(([X, Z], i) => { const w = 0.012 * Math.sin(i * 1.7 + 0.5); return Pw(X + nrm[0] * (0.02 + w), hem + w, Z + nrm[2] * (0.02 + w)); });
    d += ln("M" + hemP.map(pa).join(" L"), INK, 1.2, `opacity="0.7"`);
    if (o.fringe) { const fc = mul(o.fringeCol ?? PAL.colchaS, M.amb); for (let i = 0; i < pts.length * 3; i++) { const u = i / (pts.length * 3 - 1), k2 = u * (pts.length - 1), a = Math.floor(Math.min(k2, pts.length - 2)), f = k2 - a, X = lerp(pts[a][0], pts[a + 1][0], f) + nrm[0] * 0.025, Z = lerp(pts[a][1], pts[a + 1][1], f) + nrm[2] * 0.025, sw = Math.sin(t * 1.8 + i * 0.9) * 0.006 * (o.fringe ?? 0); const p0 = Pw(X, hem, Z), p1 = Pw(X + sw, hem - 0.06, Z); d += ln(`M${pa(p0)} L${pa(p1)}`, fc, 1.4, `opacity="0.8"`); } }
    return d;
  };
  const sideX = c.x > x1 ? x1 : c.x < x0 ? x0 : null;
  const N = 16;
  if (sideX != null && !o.noDrape) { const pts = Array.from({ length: N + 1 }, (_, i) => [sideX, z1 - (z1 - z0) * i / N]); s += drape(pts, [sideX === x1 ? 1 : -1, 0, 0], 0); }
  if (!o.noDrape) { const pts = Array.from({ length: 10 }, (_, i) => [x0 + (x1 - x0) * i / 9, z0]); s += drape(pts, [0, 0, -1], 0); }
  if (o.folds) for (const [Xa, Za, Xb, Zb, bend = 0.03] of o.folds) {
    const pts = [], M2 = 14;
    for (let i = 0; i <= M2; i++) { const u = i / M2, X = lerp(Xa, Xb, u) + Math.sin(u * Math.PI) * bend, Z = lerp(Za, Zb, u); pts.push(Pw(X, y + hAt(X, Z) + 0.004, Z)); }
    // v3 (Fable R2 #6): a fold is a soft tapered shadow wedge 20-40 px wide (wide at the mound, thinning out to the edge), never a thin line
    const sc = Pc(c, (Xa + Xb) / 2, y, (Za + Zb) / 2).s, Wp = 20 + 20 * clamp((sc - 600) / 1400), w = pts.map((_, i) => { const u = i / M2; return Wp * Math.pow(Math.sin(Math.PI * (0.06 + 0.88 * u)), 0.6) * (1 - 0.55 * u); });
    s += `<g filter="url(#mBlur8)">` + flat(ribbon(pts, w), "#0a0818", `opacity="0.2"`) + `</g>`;
  }
  return { svg: s, hAt, top: (X, Z) => y + hAt(X, Z), hemA };
}
// a painted wooden bed: posts, headboard with a painted flower, footboard, side rail, mattress, pillow
function bed(c, B, o, t) {
  const Pw = (X, Y, Z) => { const p = Pc(c, X, Y, Z); return [p.x, p.y]; }, Q = (pts, col, ex = "") => poly(pts.map(([X, Y, Z]) => Pw(X, Y, Z)), col, ex);
  const L = (base, X, Y, Z, nr) => roomLight(base, X, Y, Z, nr, t);
  const paint = o.paint ?? PAL.bedPaint, pL = o.paintL ?? PAL.bedPaintL;
  let back = "", front = "";
  // headboard (against the wall), a painted arch with a flower
  const hb = [[B.x0, 0, B.z1 - 0.03], [B.x1, 0, B.z1 - 0.03], [B.x1, 1.0, B.z1 - 0.03], [(B.x0 + B.x1) / 2, 1.12, B.z1 - 0.03], [B.x0, 1.0, B.z1 - 0.03]];
  back += Q(hb, L(paint, (B.x0 + B.x1) / 2, 0.7, B.z1 - 0.05, [0, 0, -1]), `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`);
  { const cx = (B.x0 + B.x1) / 2, fz = B.z1 - 0.035, f = (X, Y) => Pw(cx + X, Y, fz), fc = L("#e6b04a", cx, 0.85, fz, [0, 0, -1]), pc = L("#c8503e", cx, 0.85, fz, [0, 0, -1]), lc = L("#e8e0c8", cx, 0.85, fz, [0, 0, -1]);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, p = f(Math.cos(a) * 0.07, 0.86 + Math.sin(a) * 0.07); back += ell(p[0], p[1], 0.045 * Pc(c, cx, 0.86, fz).s, 0.03 * Pc(c, cx, 0.86, fz).s, pc, `transform="rotate(${n(a * 180 / Math.PI)} ${n(p[0])} ${n(p[1])})"`); }
    const m = f(0, 0.86); back += ell(m[0], m[1], 0.035 * Pc(c, cx, 0.86, fz).s, 0.035 * Pc(c, cx, 0.86, fz).s, fc);
    for (const sx of [-1, 1]) { const a = f(sx * 0.12, 0.78), b = f(sx * 0.3, 0.84), m2 = f(sx * 0.2, 0.74); back += ln(`M${pa(a)} Q${pa(m2)} ${pa(b)}`, lc, 2.2, `opacity="0.8"`); }
    const bd = [f(-0.4, 0.98), f(0, 1.08), f(0.4, 0.98)]; back += ln(`M${pa(bd[0])} Q${pa(bd[1])} ${pa(bd[2])}`, L(pL, cx, 1.0, fz, [0, 0, -1]), 3); }
  // mattress block + under-bed dark
  back += Q([[B.x0, 0.0, B.z0 + 0.02], [B.x1, 0.0, B.z0 + 0.02], [B.x1, 0.0, B.z1], [B.x0, 0.0, B.z1]], "#08061a", `opacity="0.85"`);
  if (c.y > ROOM.top + 0.05) back += Q([[B.x0, ROOM.top, B.z0 + 0.02], [B.x1, ROOM.top, B.z0 + 0.02], [B.x1, ROOM.top, B.z1], [B.x0, ROOM.top, B.z1]], L(o.sheet ?? "#d8d0c4", (B.x0 + B.x1) / 2, ROOM.top, (B.z0 + B.z1) / 2, [0, 1, 0]), `stroke="${INK}" stroke-width="1.2"`);   // draft 3: the bottom sheet on the mattress (shows when a blanket is dragged down)
  // pillow at the head end: a soft, plump rounded block (superellipse top, a puffy side band, a dent where the head lies)
  const pz = B.z1 - 0.25, pw = (B.x1 - B.x0) * 0.36, pd = 0.17, pcx = (B.x0 + B.x1) / 2, py = ROOM.top + 0.04, ph = 0.12;
  const se = (a, r) => { const c2 = Math.cos(a), s2 = Math.sin(a); return [Math.sign(c2) * Math.abs(c2) ** 0.5 * r[0], Math.sign(s2) * Math.abs(s2) ** 0.5 * r[1]]; };
  const pilC = L(o.pillow ?? "#ece6da", pcx, 0.75, pz, [0, 1, -0.3]), pilS = mix(pilC, "#0a0818", 0.35);
  const topPts = Array.from({ length: 28 }, (_, i) => { const [u, v] = se(i / 28 * Math.PI * 2, [pw, pd]); return Pw(pcx + u, py + ph, pz + v); });
  const botPts = Array.from({ length: 28 }, (_, i) => { const [u, v] = se(i / 28 * Math.PI * 2, [pw * 1.04, pd * 1.06]); return Pw(pcx + u, py + 0.015, pz + v); });
  back += flat(blob(botPts), pilS, `stroke="${INK}" stroke-width="1.4"`) + flat(blob(topPts), pilC, `stroke="${INK}" stroke-width="1.2"`);
  { const pc = Pw(pcx, py + ph, pz), kk = Pc(c, pcx, py + ph, pz).s; back += ell(pc[0], pc[1], pw * kk * 0.55, pd * kk * 0.5, mix(pilC, "#ffffff", 0.12), `opacity="0.5" filter="url(#mBlur8)"`) + ell(pc[0] + (o.dentX ?? 0) * kk, pc[1] + 0.02 * kk, pw * kk * 0.42, pd * kk * 0.55, pilS, `opacity="0.35" filter="url(#mBlur8)"`); }
  // footboard + posts (in front of the blanket's foot end)
  const fz = B.z0, FH = o.footH ?? ROOM.footH ?? 0.72;   // the footboard's rail height (draft 3: 0.64, so the feet show over it)
  front += Q([[B.x0, 0, fz], [B.x1, 0, fz], [B.x1, FH, fz], [(B.x0 + B.x1) / 2, FH + 0.06, fz], [B.x0, FH, fz]], L(paint, (B.x0 + B.x1) / 2, 0.4, fz, [0, 0, -1]), `stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"`);
  front += Q([[B.x0 + 0.06, 0.2, fz - 0.002], [B.x1 - 0.06, 0.2, fz - 0.002], [B.x1 - 0.06, FH - 0.1, fz - 0.002], [B.x0 + 0.06, FH - 0.1, fz - 0.002]], L(pL, (B.x0 + B.x1) / 2, 0.4, fz, [0, 0, -1]), `opacity="0.35"`);
  for (const X of [B.x0, B.x1]) { front += Q([[X - 0.03, 0, fz - 0.01], [X + 0.03, 0, fz - 0.01], [X + 0.03, FH + 0.1, fz - 0.01], [X - 0.03, FH + 0.1, fz - 0.01]], L(PAL.woodL, X, 0.4, fz, [0, 0, -1]), `stroke="${INK}" stroke-width="1.4"`); const k2 = Pw(X, FH + 0.14, fz - 0.01); front += ell(k2[0], k2[1], 0.04 * Pc(c, X, FH + 0.14, fz).s, 0.04 * Pc(c, X, FH + 0.14, fz).s, L(PAL.woodL, X, FH + 0.14, fz, [0, 1, -1]), `stroke="${INK}" stroke-width="1.2"`); }
  return { back, front };
}
// the votive: a tall red glass with a soft figure shape (no image, no text), the flame, the glow
export function votive(c, t, o = {}) {
  const v = ROOM.votive, base = Pc(c, v.X, ROOM.stand.h, v.Z), k = base.s / 100, fl = flicker(t), x = base.x, y = base.y;
  const g = (u, w) => `${n(x + u * k)},${n(y - w * k)}`;
  let s = ell(x, y, 4.2 * k, 1.2 * k, "#05040c", `opacity="0.5"`);
  s += `<path d="M${g(-3.2, 0)} L${g(-3.2, 19)} Q${g(0, 20.2)} ${g(3.2, 19)} L${g(3.2, 0)} Q${g(0, -1)} ${g(-3.2, 0)} Z" fill="${mix("#7a1018", "#e8402a", 0.55 * M.candle * fl)}" stroke="${INK}" stroke-width="${n(Math.max(1, k * 0.2))}"/>`;
  s += `<path d="M${g(-1.6, 3)} Q${g(-2.2, 9)} ${g(-0.8, 14)} Q${g(0, 15.8)} ${g(0.8, 14)} Q${g(2.2, 9)} ${g(1.6, 3)} Z" fill="${mix("#3a0a10", "#ffb060", 0.35 * M.candle * fl)}" opacity="0.55"/>`;   // the soft figure shape on the glass
  s += ln(`M${g(-2.4, 2)} L${g(-2.4, 17)}`, "#ffd0a0", Math.max(0.8, k * 0.35), `opacity="${opa(0.35 * M.candle)}"`);
  if (M.candle > 0.02) {
    const fx = x + Math.sin(t * 7.3) * 0.25 * k, fy = y - 20.5 * k;
    s += `<circle cx="${n(fx)}" cy="${n(fy)}" r="${n(40 * k)}" fill="url(#mCandle)" opacity="${opa(0.5 * M.candle * fl)}" style="mix-blend-mode:screen"/>`;
    s += `<path d="M${n(fx - 0.9 * k)},${n(fy + 1 * k)} Q${n(fx - 0.8 * k)},${n(fy - 1.6 * k)} ${n(fx + Math.sin(t * 5) * 0.4 * k)},${n(fy - 3.4 * k * fl)} Q${n(fx + 0.9 * k)},${n(fy - 1.4 * k)} ${n(fx + 0.9 * k)},${n(fy + 1 * k)} Z" fill="${LIGHT.CANDLEL}" opacity="${opa(M.candle)}"/>`;
  }
  return s;
}
export function luchaMaskW(c, X, Y, Z) { const p = Pc(c, X, Y, Z); return luchaMask(p.x, p.y, p.s / 100, { amb: mix(M.amb, "#000000", 0.1) }); }
// room(t, o): o.cam (a ROOM.cam entry or object), o.valeria / o.tomi (blanket bumps + head drawers), o.lump, o.fingers ...
//   returns { back, beds: {V, T} (each { back, blanket, front }), front, P } so a shot can slip figures between the layers
export function room(t = 0, o = {}) {
  const c = o.cam ?? ROOM.cam.wide, R = ROOM, P3 = (X, Y, Z) => Pc(c, X, Y, Z), Pw = (X, Y, Z) => { const p = Pc(c, X, Y, Z); return [p.x, p.y]; };
  const Q = (pts, col, ex = "") => { const q = projClip(c, pts); return q.length > 2 ? poly(q, col, ex) : ""; }, L = (b, X, Y, Z, nr) => roomLight(b, X, Y, Z, nr, t);
  let back = "";
  back += `<rect width="${W}" height="${H}" fill="${mul(PAL.wash, mix(M.amb, "#000000", 0.5))}"/>`;
  // walls in tiles of light (0.25 m), so the candle pool and the moon fall softly; whitewash patches; Talavera band at the bottom
  const wallGrid = (fn, U0, U1, V0, V1, nr, du = 0.25, dv = 0.25) => { for (let u = U0; u < U1 - 1e-6; u += du) for (let v = V0; v < V1 - 1e-6; v += dv) { const a = fn(u, v), b = fn(Math.min(U1, u + du), v), cc = fn(Math.min(U1, u + du), Math.min(V1, v + dv)), d = fn(u, Math.min(V1, v + dv)), m = fn(u + du / 2, v + dv / 2); back += Q([a, b, cc, d], L(v < 0.45 ? PAL.wash : PAL.wash, m[0], m[1], m[2], nr), `stroke="${L(PAL.wash, m[0], m[1], m[2], nr)}" stroke-width="0.8"`); } };
  wallGrid((u, v) => [u, v, R.wallZ], R.wallL, R.wallR, 0, R.ceil, [0, 0, -1]);
  wallGrid((u, v) => [R.wallL, v, u], 0.3, R.wallZ, 0, R.ceil, [1, 0, 0]);
  wallGrid((u, v) => [R.wallR, v, u], 0.3, R.wallZ, 0, R.ceil, [-1, 0, 0]);
  for (let i = 0; i < 9; i++) { const X = -1.6 + hash(i + 900) * 3.2, Y = 0.7 + hash(i + 901) * 1.7, p = P3(X, Y, R.wallZ - 0.001); back += flat(ring(p.x, p.y, (0.1 + 0.15 * hash(i + 902)) * p.s, i + 903, 0.35, 10, 0.6), mul(PAL.washS, M.amb), `opacity="0.22"`); }
  // ceiling (dark) + a beam
  back += Q([[R.wallL, R.ceil, 0.3], [R.wallR, R.ceil, 0.3], [R.wallR, R.ceil, R.wallZ], [R.wallL, R.ceil, R.wallZ]], mul("#3a3040", M.amb));
  for (const Z of [2.2, 4.4]) back += Q([[R.wallL, R.ceil - 0.12, Z - 0.08], [R.wallR, R.ceil - 0.12, Z - 0.08], [R.wallR, R.ceil, Z - 0.08], [R.wallL, R.ceil, Z - 0.08]], mul(PAL.woodD, M.amb), `stroke="${INK}" stroke-width="1"`);
  // Talavera band on all three walls (0.3 m), tiles 0.15
  const tal = (p4, seed, nr, m) => { const q = p4.map(([X, Y, Z]) => { const p = P3(X, Y, Z); return { x: p.x, y: p.y }; }); const lc = L("#ffffff", m[0], m[1], m[2], nr); return talavera(q, seed, 1, { amb: lc }); };
  for (let i = 0; i < 24; i++) for (let r = 0; r < 2; r++) { const X0 = R.wallL + i * 0.15, Y0 = r * 0.15; back += tal([[X0, Y0 + 0.15, R.wallZ - 0.002], [X0 + 0.15, Y0 + 0.15, R.wallZ - 0.002], [X0 + 0.15, Y0, R.wallZ - 0.002], [X0, Y0, R.wallZ - 0.002]], 1100 + i * 3 + r, [0, 0, -1], [X0, Y0, R.wallZ]); }
  for (const side of [-1, 1]) for (let i = 0; i < 38; i++) for (let r = 0; r < 2; r++) { const Z0 = 0.3 + i * 0.15, Y0 = r * 0.15, X = side < 0 ? R.wallL + 0.002 : R.wallR - 0.002; if (side < 0 && Z0 > R.door.z0 - 0.15 && Z0 < R.door.z1) continue; back += tal([[X, Y0 + 0.15, Z0], [X, Y0 + 0.15, Z0 + 0.15], [X, Y0, Z0 + 0.15], [X, Y0, Z0]], 1300 + i * 5 + r + side * 77, [-side, 0, 0], [X, Y0, Z0]); }
  // the floor: terracotta tiles 0.3 m with grout
  back += Q([[R.wallL, 0, 0.3], [R.wallR, 0, 0.3], [R.wallR, 0, R.wallZ], [R.wallL, 0, R.wallZ]], mul(PAL.grout, mix(M.amb, "#000000", 0.5)));
  for (let iz = 1; iz < 20; iz++) for (let ix = 0; ix < 12; ix++) { const X0 = R.wallL + ix * 0.3, Z0 = iz * 0.3, g = 0.008, id = iz * 41 + ix, base = mix(mix(PAL.tile, PAL.tileD, hash(id + 7) * 0.6), PAL.tileL, hash(id + 8) * 0.3); back += Q([[X0 + g, 0, Z0 + g], [X0 + 0.3 - g, 0, Z0 + g], [X0 + 0.3 - g, 0, Z0 + 0.3 - g], [X0 + g, 0, Z0 + 0.3 - g]], L(base, X0 + 0.15, 0, Z0 + 0.15, [0, 1, 0])); }
  // the moon stripe on the floor: the window projected down the light, bars printed in it (screen blend)
  if (M.moon > 0.02) {
    const md = R.moonDir, w = R.win, proj = (xw, yw) => { const s2 = yw / -md[1]; return [xw + md[0] * s2, 0.002, R.wallZ + md[2] * s2]; };
    const sh = 0.62, xs = (u) => lerp(w.x0, w.x1, u);
    const panes = [[0, 0.16 - 0.025], [0.16 + 0.025, 0.36 - 0.025], [0.36 + 0.025, 0.56 - 0.025], [0.56 + 0.025, sh]];
    for (const [ua, ub] of panes) for (const [va, vb] of [[0, 0.48], [0.52, 1]]) {
      const yA = lerp(w.y0, w.y1, va), yB = lerp(w.y0, w.y1, vb);
      back += Q([proj(xs(ua), yA), proj(xs(ub), yA), proj(xs(ub), yB), proj(xs(ua), yB)], LIGHT.MOONL, `opacity="${opa(0.32 * M.moon)}" style="mix-blend-mode:screen" filter="url(#mBlur3)"`);
    }
  }
  // the door in the left wall, warm light in the gap under it (door 0..1), its frame
  { const d = R.door, X = R.wallL + 0.003, dc = L(PAL.wood, X, 1, (d.z0 + d.z1) / 2, [1, 0, 0]);
    back += Q([[X, 0.012, d.z0], [X, 0.012, d.z1], [X, d.h, d.z1], [X, d.h, d.z0]], dc, `stroke="${INK}" stroke-width="1.6"`);
    for (const [a, b] of [[0.15, 0.95], [1.1, 1.9]]) back += Q([[X + 0.002, a, d.z0 + 0.1], [X + 0.002, a, d.z1 - 0.1], [X + 0.002, b, d.z1 - 0.1], [X + 0.002, b, d.z0 + 0.1]], mix(dc, "#000000", 0.18), `stroke="${INK}" stroke-width="0.8" opacity="0.8"`);
    const kb = Pw(X + 0.01, 1.0, d.z0 + 0.12); back += ell(kb[0], kb[1], 3, 3, L("#c0a060", X, 1, d.z0, [1, 0, 0]), `stroke="${INK}" stroke-width="0.8"`);
    if (M.door > 0.02) { back += Q([[X, 0, d.z0], [X, 0, d.z1], [X, 0.014, d.z1], [X, 0.014, d.z0]], LIGHT.DOOR, `opacity="${opa(M.door)}"`); back += Q([[X, 0.001, d.z0 - 0.1], [X, 0.001, d.z1 + 0.1], [X + 0.7, 0.001, d.z1 + 0.35], [X + 0.7, 0.001, d.z0 - 0.35]], LIGHT.DOOR, `opacity="${opa(0.28 * M.door)}" style="mix-blend-mode:screen" filter="url(#mBlur8)"`); }
  }
  // the window: deep reveal, iron bars, the half-open shutter, the moon and the night beyond
  { const w = R.win, Z = R.wallZ, sky = mix("#141a3a", "#2a3a78", M.moon);
    back += Q([[w.x0, w.y0, Z], [w.x1, w.y0, Z], [w.x1, w.y1, Z], [w.x0, w.y1, Z]], sky, `stroke="${INK}" stroke-width="2"`);
    if (M.moon > 0.02) { const m = Pw(lerp(w.x0, w.x1, 0.3), lerp(w.y0, w.y1, 0.7), Z + 0.002), r = 0.07 * P3(0, 0, Z).s; back += `<circle cx="${n(m[0])}" cy="${n(m[1])}" r="${n(r * 3)}" fill="url(#mMoonG)" opacity="${opa(0.8 * M.moon)}"/>` + ell(m[0], m[1], r, r, LIGHT.MOONL, `opacity="${opa(M.moon)}"`); }
    for (let i = 0; i < 2; i++) { const p = Pw(lerp(w.x0, w.x1, 0.1 + i * 0.25), w.y0 + 0.08 + i * 0.05, Z); back += `<path d="M${n(p[0])},${n(p[1])} l14,-10 l12,4 l18,-14 l16,10 l0,14 Z" fill="#0a0c20" opacity="0.8"/>`; }   // rooftops beyond
    const bar = mul("#2a2a34", M.amb);
    for (const u of [0.16, 0.36, 0.56, 0.78]) { const X = lerp(w.x0, w.x1, u); back += Q([[X - 0.012, w.y0, Z - 0.02], [X + 0.012, w.y0, Z - 0.02], [X + 0.012, w.y1, Z - 0.02], [X - 0.012, w.y1, Z - 0.02]], bar, `stroke="${INK}" stroke-width="1"`); }
    back += Q([[w.x0, lerp(w.y0, w.y1, 0.49), Z - 0.02], [w.x1, lerp(w.y0, w.y1, 0.49), Z - 0.02], [w.x1, lerp(w.y0, w.y1, 0.51), Z - 0.02], [w.x0, lerp(w.y0, w.y1, 0.51), Z - 0.02]], bar);
    const sx = lerp(w.x0, w.x1, 0.62);   // the shutter: half closed over the right part, wooden boards
    back += Q([[sx, w.y0 - 0.02, Z - 0.04], [w.x1 + 0.02, w.y0 - 0.02, Z - 0.04], [w.x1 + 0.02, w.y1 + 0.02, Z - 0.04], [sx, w.y1 + 0.02, Z - 0.04]], L(PAL.woodL, sx, 1.5, Z - 0.05, [0, 0, -1]), `stroke="${INK}" stroke-width="1.6"`);
    for (let i = 1; i < 4; i++) { const X = lerp(sx, w.x1 + 0.02, i / 4); back += ln(`M${pa(Pw(X, w.y0, Z - 0.041))} L${pa(Pw(X, w.y1, Z - 0.041))}`, INK, 1, `opacity="0.5"`); }
    back += Q([[w.x0 - 0.05, w.y0 - 0.06, Z - 0.03], [w.x1 + 0.05, w.y0 - 0.06, Z - 0.03], [w.x1 + 0.05, w.y0, Z - 0.03], [w.x0 - 0.05, w.y0, Z - 0.03]], L(PAL.washS, 0, w.y0, Z - 0.05, [0, 1, -0.4]), `stroke="${INK}" stroke-width="1.2"`);   // the sill
  }
  // papel picado across the top-right corner: a string with cut paper flags (geometric cuts only, no letters)
  { const a = [0.3, 2.45, R.wallZ - 0.01], b = [R.wallR - 0.01, 2.35, 4.0], cols = ["#d8486a", "#f0b040", "#4aa6a0", "#8a64c8", "#e8743a", "#5a8ae0"];
    const N = 9; let s2 = "", prev = null;
    for (let i = 0; i <= N; i++) { const u = i / N, X = lerp(a[0], b[0], u), Z = lerp(a[2], b[2], u), Y = lerp(a[1], b[1], u) - 0.12 * Math.sin(u * Math.PI); const p = Pw(X, Y, Z); if (prev) s2 += ln(`M${pa(prev)} L${pa(p)}`, mul("#d0c8b0", M.amb), 1); prev = p;
      if (i < N) { const u2 = (i + 0.5) / N, X2 = lerp(a[0], b[0], u2), Z2 = lerp(a[2], b[2], u2), Y2 = lerp(a[1], b[1], u2) - 0.12 * Math.sin(u2 * Math.PI), sw = Math.sin(t * 1.1 + i) * 0.01, q = P3(X2, Y2, Z2), k2 = q.s / 100, fc = L(cols[i % cols.length], X2, Y2, Z2, [0, 0, -1]);
        s2 += `<path d="M${n(q.x - 5 * k2)},${n(q.y)} L${n(q.x + 5 * k2)},${n(q.y)} L${n(q.x + 5 * k2 + sw * 100 * k2)},${n(q.y + 11 * k2)} L${n(q.x + 2.5 * k2)},${n(q.y + 9.5 * k2)} L${n(q.x)},${n(q.y + 11 * k2)} L${n(q.x - 2.5 * k2)},${n(q.y + 9.5 * k2)} L${n(q.x - 5 * k2 + sw * 100 * k2)},${n(q.y + 11 * k2)} Z" fill="${fc}" opacity="0.92"/>`;
        s2 += ell(q.x, q.y + 4.5 * k2, 1.2 * k2, 1.2 * k2, mul("#2a2030", M.amb)) + `<path d="M${n(q.x - 3 * k2)},${n(q.y + 2 * k2)} l1.5,2 l1.5,-2 M${n(q.x + 1.5 * k2)},${n(q.y + 2 * k2)} l1.5,2 l1.5,-2" stroke="${mul("#2a2030", M.amb)}" stroke-width="${n(0.6 * k2)}" fill="none"/>`; } }
    back += s2; }
  // the lucha mask on a nail above Tomi's bed
  { const p = P3(0.82, 1.42, R.wallZ - 0.01); back += luchaMask(p.x, p.y, p.s / 100 * 0.9, { amb: L("#ffffff", 0.82, 1.42, R.wallZ, [0, 0, -1]) }); }   // v2: on the back wall above his headboard, in every wide view
  // a backpack against the left wall, a toy truck on the floor
  { const p = P3(R.wallL + 0.15, 0, 4.85), k2 = p.s / 100, bc = L("#3a6aa8", R.wallL + 0.2, 0.2, 4.85, [1, 0.3, -0.3]), bcS = mix(bc, "#000000", 0.3), B = (x, y) => `${n(p.x + x * k2)},${n(p.y - y * k2)}`;
    back += ell(p.x + 2 * k2, p.y, 18 * k2, 4 * k2, "#05040c", `opacity="0.4"`) + `<path d="M${B(-12, 0)} Q${B(-14, 30)} ${B(-6, 38)} Q${B(2, 42)} ${B(10, 36)} Q${B(15, 28)} ${B(13, 0)} Z" fill="${bc}" stroke="${INK}" stroke-width="1.4"/><path d="M${B(-9, 2)} L${B(-9, 16)} Q${B(1, 20)} ${B(10, 16)} L${B(10, 2)} Z" fill="${bcS}" stroke="${INK}" stroke-width="1.1"/>` + ln(`M${B(-4, 38)} Q${B(1, 48)} ${B(6, 38)}`, INK, Math.max(1, 1.6 * k2)) + `<path d="M${B(-3, 12)} l${n(6 * k2)},0" stroke="#e8d060" stroke-width="${n(1.2 * k2)}"/>`; }
  { const p = P3(-0.15, 0, 3.2), k2 = p.s / 100, tc = L("#d84a2a", -0.15, 0.08, 3.2, [0, 1, -0.5]), T = (x, y) => `${n(p.x + x * k2)},${n(p.y - y * k2)}`;
    back += ell(p.x, p.y, 16 * k2, 3 * k2, "#05040c", `opacity="0.45"`) + `<path d="M${T(-14, 4)} L${T(-14, 12)} L${T(2, 12)} L${T(4, 18)} L${T(12, 18)} L${T(15, 11)} L${T(15, 4)} Z" fill="${tc}" stroke="${INK}" stroke-width="1.2"/><path d="M${T(5, 16.5)} L${T(11, 16.5)} L${T(13, 11.5)} L${T(5, 11.5)} Z" fill="${L("#9ac8e8", -0.15, 0.15, 3.2, [0, 0.3, -1])}"/>` + [-9, 9].map((x2) => ell(p.x + x2 * k2, p.y - 3 * k2, 3.4 * k2, 3.4 * k2, "#1a1418", `stroke="${INK}" stroke-width="1"`) + ell(p.x + x2 * k2, p.y - 3 * k2, 1.3 * k2, 1.3 * k2, "#8a8a90")).join(""); }
  // the nightstand + the votive
  { const s = R.stand, cx = (s.x0 + s.x1) / 2, nc = L(PAL.bedPaintD, cx, 0.3, s.z0, [0, 0, -1]), topC = L(PAL.woodL, cx, s.h, s.z0, [0, 1, 0]);
    back += Q([[s.x0 - 0.05, 0.001, s.z0 - 0.06], [s.x1 + 0.05, 0.001, s.z0 - 0.06], [s.x1 + 0.05, 0.001, s.z1], [s.x0 - 0.05, 0.001, s.z1]], "#06040e", `opacity="0.55" filter="url(#mBlur3)"`);   // Sol r1 #28: its contact shadow on the tiles
    back += Q([[s.x0, s.h, s.z0], [s.x1, s.h, s.z0], [s.x1, s.h, s.z1], [s.x0, s.h, s.z1]], topC, `stroke="${INK}" stroke-width="1.2"`);
    back += Q([[s.x0, 0, s.z0], [s.x1, 0, s.z0], [s.x1, s.h, s.z0], [s.x0, s.h, s.z0]], nc, `stroke="${INK}" stroke-width="1.4"`);
    back += Q([[s.x0, 0, s.z0 - 0.003], [s.x1, 0, s.z0 - 0.003], [s.x1, 0.06, s.z0 - 0.003], [s.x0, 0.06, s.z0 - 0.003]], mix(nc, "#000000", 0.45), `stroke="${INK}" stroke-width="1.2"`);   // the plinth standing on the floor
    back += Q([[s.x0 + 0.04, s.h - 0.06, s.z0 - 0.002], [s.x1 - 0.04, s.h - 0.06, s.z0 - 0.002], [s.x1 - 0.04, s.h - 0.2, s.z0 - 0.002], [s.x0 + 0.04, s.h - 0.2, s.z0 - 0.002]], mix(nc, "#ffffff", 0.08), `stroke="${INK}" stroke-width="1"`);
    const kb = Pw(cx, s.h - 0.13, s.z0 - 0.004); back += ell(kb[0], kb[1], 2.4, 2.4, topC, `stroke="${INK}" stroke-width="0.8"`);
    back += votive(c, t);
    // a glass of water and a hair tie (Valeria's side)
    const gp = P3(s.x0 + 0.1, s.h, s.z0 + 0.12), gk = gp.s / 100; back += `<path d="M${n(gp.x - 2.6 * gk)},${n(gp.y)} L${n(gp.x - 3 * gk)},${n(gp.y - 9 * gk)} L${n(gp.x + 3 * gk)},${n(gp.y - 9 * gk)} L${n(gp.x + 2.6 * gk)},${n(gp.y)} Z" fill="${L("#a8c0d8", s.x0 + 0.1, s.h + 0.05, s.z0, [0, 0, -1])}" opacity="0.55" stroke="${INK}" stroke-width="0.8"/>`;
  }
  // candle pool on the wall + ceiling (screen)
  if (M.candle > 0.02) { const q = P3(...CANDLE_P()); back += `<circle cx="${n(q.x)}" cy="${n(q.y)}" r="${n(2.2 * q.s)}" fill="url(#mCandle)" opacity="${opa(0.38 * M.candle * flicker(t))}" style="mix-blend-mode:screen"/>`; }
  // the moon shaft in the air (very soft) + motes
  if (M.moon > 0.02) { const a = P3(0.05, 1.6, R.wallZ - 0.2), b = P3(0.4, 0.05, 3.4); back += `<path d="M${n(a.x - 0.25 * a.s)},${n(a.y)} L${n(a.x + 0.2 * a.s)},${n(a.y)} L${n(b.x + 0.32 * b.s)},${n(b.y)} L${n(b.x - 0.3 * b.s)},${n(b.y)} Z" fill="${LIGHT.MOON}" opacity="${opa(0.07 * M.moon)}" style="mix-blend-mode:screen" filter="url(#mBlur20)"/>`; }
  // beds
  const beds = {};
  for (const [key, B] of [["V", R.bedV], ["T", R.bedT]]) beds[key] = bed(c, B, { ...(key === "V" ? { paint: PAL.bedPaint, paintL: PAL.bedPaintL } : { paint: "#c8743a", paintL: "#e8a060" }), footH: o.footH }, t);
  return { back, beds, P: P3, Pw, c };
}
// blanket patterns: Valeria's sarape (stripes across the bed + a Saltillo diamond in the middle), Tomi's dinosaur fleece
export function sarapeCol(w, Lz) { return (u, v) => {
  const du = Math.abs(u - w / 2) / (w * 0.34), dv = Math.abs(v - Lz * 0.33) / (Lz * 0.2), dd = du + dv;
  if (dd < 1) { const ring = Math.floor(dd * 6); return ["#cf9440", "#a8403a", "#e6d4ac", "#2f7a74", "#a8403a", "#e6d4ac"][ring % 6]; }
  return sarapeAt(v * 100);
}; }
export function dinoCol(w, Lz) { return (u, v) => mix(PAL.dino, PAL.dinoS, 0.2 + 0.05 * Math.sin(u * 31 + v * 7) * Math.sin(v * 23)); }
// little green dinosaurs printed on Tomi's fleece, laid on the cloth surface (top(X, Z) from cloth()) and projected
export function dinoPrint(c, top, x0, x1, z0, z1, t = 0) {
  let s = "";
  for (let i = 0; i < 9; i++) {
    const X = lerp(x0 + 0.12, x1 - 0.12, (i % 3) / 2) + jit(i + 77, 0.04), Z = lerp(z0 + 0.15, z1 - 0.12, Math.floor(i / 3) / 2) + jit(i + 78, 0.05), Y = top(X, Z) + 0.004, sz = 0.075, fl = i % 2 ? 1 : -1;
    const pts = [[-1, 0], [-0.6, 0.35], [0, 0.42], [0.45, 0.3], [0.62, 0.75], [0.85, 0.8], [0.9, 0.55], [0.7, 0.45], [0.72, 0.1], [0.5, -0.05], [0.45, -0.4], [0.3, -0.4], [0.25, -0.1], [-0.2, -0.1], [-0.25, -0.4], [-0.4, -0.4], [-0.45, -0.05]];
    const q = pts.map(([u, v]) => { const p = Pc(c, X + u * sz * fl, Y, Z + v * sz); return [p.x, p.y]; });
    s += flat(spline(q, true), roomLight(PAL.dinoG, X, Y, Z, [0, 1, 0], t), `opacity="0.92"`);
    const e = Pc(c, X + 0.74 * sz * fl, Y, Z + 0.62 * sz); s += ell(e.x, e.y, 1.2, 1.2, "#1a1328", `opacity="0.7"`);
  }
  return s;
}

// Valeria's body under the blanket, lying on her side facing the gap; o.tuck 0..1 pulls the feet up; o.lump (the "cat") at her feet;
// o.fingers 0..1 turns the lump into five finger ridges; o.crawl 0..1 moves it up toward her chin; o.breath 0..1
export function valeriaBumps(o = {}) {
  const B = ROOM.bedV, cx = (B.x0 + B.x1) / 2, br = 0.01 * (o.breath ?? 0), tk = clamp(o.tuck ?? 1);
  const b = o.onBack ? [   // lying on her back (relief, the held moment): chest, belly, two legs, feet up
    { X: cx, Z: 5.36, rx: 0.17, rz: 0.15, h: 0.1 + br * 1.4 }, { X: cx - 0.14, Z: 5.58, rx: 0.08, rz: 0.075, h: 0.095 + br }, { X: cx + 0.14, Z: 5.58, rx: 0.08, rz: 0.075, h: 0.095 + br },   // chest + the two shoulders (the hem curves round her neck)
    { X: cx, Z: 5.05, rx: 0.15, rz: 0.2, h: 0.1 + br }, { X: cx, Z: 4.78, rx: 0.17, rz: 0.12, h: 0.1 }, { X: cx - 0.08, Z: 4.5, rx: 0.075, rz: 0.28, h: 0.08 }, { X: cx + 0.08, Z: 4.5, rx: 0.075, rz: 0.28, h: 0.08 },
    { X: cx - 0.08, Z: 4.2, rx: 0.06, rz: 0.06, h: 0.1 }, { X: cx + 0.08, Z: 4.2, rx: 0.06, rz: 0.06, h: 0.1 }] : [
    { X: cx + 0.05, Z: 5.4, rx: 0.18, rz: 0.14, h: 0.14 + br }, { X: cx - 0.0, Z: 5.08, rx: 0.15, rz: 0.24, h: 0.14 + br },
    { X: cx - 0.04, Z: 4.74, rx: 0.17, rz: 0.15, h: 0.17 }, { X: cx + 0.14, Z: lerp(4.36, 4.5, tk), rx: 0.12, rz: 0.11, h: 0.11 },
    { X: cx + 0.02, Z: lerp(4.12, 4.3, tk), rx: 0.1, rz: 0.1, h: 0.08 },
  ];
  const crawl = clamp(o.crawl ?? 0), fing = clamp(o.fingers ?? 0), lump = clamp(o.lump ?? 0);
  if (lump > 0.01) {
    const LZ = o.lumpZ ?? lerp(4.28, 5.25, crawl), LX = o.lumpX ?? lerp(cx - 0.24, cx + 0.12, crawl);
    b.push({ X: LX, Z: LZ, rx: o.lumpR?.rx ?? lerp(0.17, 0.1, fing), rz: o.lumpR?.rz ?? lerp(0.16, 0.09, fing), h: (o.lumpR?.h ?? lerp(0.15, 0.08, fing)) * lump, dome: o.lumpR?.dome });   // the cat: a clear 35 cm dome; as fingers, a 28 cm hand
    if (fing > 0.01) for (let i = 0; i < 5; i++) { const th2 = i === 4, a = th2 ? -1.15 : (-0.42 + i * 0.26), L = th2 ? 0.09 : [0.15, 0.165, 0.155, 0.12][i]; for (let j = 1; j <= 5; j++) b.push({ X: LX + (th2 ? -0.05 : (i - 1.5) * 0.03) + Math.sin(a) * L * j / 5, Z: LZ + 0.05 + Math.cos(a) * L * j / 5, rx: 0.026, rz: 0.036, h: 0.05 * fing * lump * (j === 5 ? 0.8 : 1), sharp: 1 }); }
  }
  return b;
}
export function tomiBumps(o = {}) {
  const B = ROOM.bedT, cx = (B.x0 + B.x1) / 2 + (o.dx ?? 0), br = 0.012 * (o.breath ?? 0), kick = o.kick ?? 0, dz = o.dz ?? 0;   // story v2: o.dx / o.dz slide his body (the hand drags him)
  if (dz || o.dx) return tomiBumps({ ...o, dx: 0, dz: 0 }).map((b) => ({ ...b, X: b.X + (o.dx ?? 0), Z: b.Z + dz }));
  // v2 (Fable R1 #4): one body mound shoulders -> feet (chest, belly, hips), the near leg straight down the bed, the far thigh
  // running to the gap-side edge where his shin hangs off
  return [{ X: cx - 0.01, Z: 5.34, rx: 0.19, rz: 0.17, h: 0.12 + br }, { X: cx - 0.02, Z: 5.06, rx: 0.16, rz: 0.2, h: 0.11 + br }, { X: cx - 0.03, Z: 4.8, rx: 0.16, rz: 0.13, h: 0.1 },
    { X: cx + 0.09 - kick * 0.05, Z: 4.42, rx: 0.075, rz: 0.3, h: 0.075 }, { X: cx + 0.09, Z: 4.14, rx: 0.06, rz: 0.06, h: 0.09 }, { X: cx - 0.22, Z: 4.66, rx: 0.13, rz: 0.08, h: 0.07 }];
}

// ================================================================ story v2 pieces: the sock pulled off, bare feet
// sockOff(ank, toe, k, o) -> svg: Tomi's striped sock being pulled off his foot toward o.pull (screen unit vector, default along the
// foot past the toes). ank / toe = legFoot's ankle and toe points (draw the leg bare under it). o.slip 0..1: 0 on the foot, 1 off
// (the cuff past the toes); o.stretch cm the toe end is pulled out beyond where it sits. The tube narrows where the hand pulls.
export function sockOff(ank, toe, k, o = {}) {
  // Sol r1 #6/#7 (draft 4): sl 0..0.75 the cuff ROLLS down from the ankle over the heel to the toes (a rolled band), the toe end
  // stretched out by o.stretch cm along o.pull; 0.75..1 it clears the toes and hangs from the pinch at full length, slack (o.sag cm
  // bow). o.ret -> { svg, E (the pinch point), v (unit, pinch -> pull) }
  const ax = toe.x - ank.x, ay = toe.y - ank.y, L = Math.hypot(ax, ay) || 1, u = [ax / L, ay / L], pl = o.pull ?? u;
  const sl = clamp(o.slip ?? 0), st = (o.stretch ?? 0) * k, roll = clamp(sl / 0.75), clr = clamp((sl - 0.75) / 0.25), sm = (x) => x * x * (3 - 2 * x);
  const E = [toe.x + u[0] * 1.5 * k + pl[0] * st, toe.y + u[1] * 1.5 * k + pl[1] * st];   // the toe end, pulled out (the pinch)
  const Ls = L + 4 * k, hang0 = [-u[0], -u[1]], hang1 = (() => { const h = [-u[0] * 0.6, -u[1] * 0.6 + 0.8], l = Math.hypot(...h); return [h[0] / l, h[1] / l]; })();
  const hg = [lerp(hang0[0], hang1[0], sm(clr)), lerp(hang0[1], hang1[1], sm(clr))], hl = Math.hypot(...hg) || 1;
  const Con = [ank.x + u[0] * roll * (L - 1 * k), ank.y + u[1] * roll * (L - 1 * k)], Coff = [E[0] + hg[0] / hl * Ls, E[1] + hg[1] / hl * Ls];
  const C = [lerp(Con[0], Coff[0], sm(clr)), lerp(Con[1], Coff[1], sm(clr))];
  const dx = E[0] - C[0], dy = E[1] - C[1], LL = Math.hypot(dx, dy) || 1, v = [dx / LL, dy / LL], m = [-v[1], v[0]];
  const sag = (o.sag ?? 0) * k + 5 * k * sm(clr), w0 = (4.6 + 0.6 * roll * (1 - clr)) * k * (1 - 0.25 * clr), w1 = (4.2 - 1.6 * clamp(st / (8 * k))) * k * (1 - 0.2 * clr), N = 12, top = [], bot = [], mid = [];
  for (let i = 0; i <= N; i++) { const f = i / N, w = lerp(w0, w1, f) * (i === N ? 0.55 : 1), bo = sag * Math.sin(Math.PI * f), q = [C[0] + dx * f + m[0] * bo, C[1] + dy * f + m[1] * bo]; mid.push(q); top.push([q[0] + m[0] * w, q[1] + m[1] * w]); bot.push([q[0] - m[0] * w, q[1] - m[1] * w]); }
  const out = [...top, [E[0] + v[0] * w1 * 0.8, E[1] + v[1] * w1 * 0.8], ...bot.slice().reverse()], d = spline(out, true), id = uid("so"), sR = C_(PAL.sockR), sW = C_(PAL.sockW);
  let s2 = flat(d, sW, `stroke="${INK}" stroke-width="${n(Math.max(1, k * 0.16))}" stroke-linejoin="round"`) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
  const nb = Math.max(4, Math.round(LL / (2.0 * k)));
  for (let i = 1; i < nb; i++) { const f = i / nb, j = Math.min(N - 1, Math.floor(f * N)), q = mid[j], q2 = mid[j + 1], tx = q2[0] - q[0], ty = q2[1] - q[1], tl = Math.hypot(tx, ty) || 1, mm = [-ty / tl, tx / tl], hw = 8 * k, bw = 0.5 * LL / nb;
    const c0 = [lerp(q[0], q2[0], f * N - j), lerp(q[1], q2[1], f * N - j)];
    s2 += poly([[c0[0] + mm[0] * hw, c0[1] + mm[1] * hw], [c0[0] - mm[0] * hw, c0[1] - mm[1] * hw], [c0[0] - mm[0] * hw + tx / tl * bw, c0[1] - mm[1] * hw + ty / tl * bw], [c0[0] + mm[0] * hw + tx / tl * bw, c0[1] + mm[1] * hw + ty / tl * bw]], sR); }
  s2 += `<path d="${d}" fill="#1a1020" opacity="0.18" transform="translate(${n(m[0] * 2 * k)},${n(m[1] * 2 * k)})"/>`;
  if (st > 2 * k && clr < 1) for (let j = 0; j < 3; j++) { const f = 0.62 + j * 0.1, q = mid[Math.round(f * N)]; s2 += ln(`M${n(q[0] + m[0] * w1 * 0.9)},${n(q[1] + m[1] * w1 * 0.9)} L${n(q[0] + v[0] * 2.5 * k)},${n(q[1] + v[1] * 2.5 * k)} L${n(q[0] - m[0] * w1 * 0.9)},${n(q[1] - m[1] * w1 * 0.9)}`, "#2a1020", Math.max(0.8, k * 0.16), `opacity="${opa(0.35 * (1 - clr))}" fill="none"`); }   // the knit stretched at the toes
  s2 += "</g>";
  if (roll > 0.05 && clr < 0.95) { const rw = w0 * 1.08, rt = 1.5 * k, c0 = C;   // the rolled cuff: a fat ring at the open end
    s2 += `<path d="M${n(c0[0] + m[0] * rw)},${n(c0[1] + m[1] * rw)} Q${n(c0[0] - v[0] * rt * 1.4)},${n(c0[1] - v[1] * rt * 1.4)} ${n(c0[0] - m[0] * rw)},${n(c0[1] - m[1] * rw)} L${n(c0[0] - m[0] * rw + v[0] * rt)},${n(c0[1] - m[1] * rw + v[1] * rt)} Q${n(c0[0] + v[0] * rt * 0.2)},${n(c0[1] + v[1] * rt * 0.2)} ${n(c0[0] + m[0] * rw + v[0] * rt)},${n(c0[1] + m[1] * rw + v[1] * rt)} Z" fill="${sW}" stroke="${INK}" stroke-width="${n(Math.max(1, k * 0.18))}"/>`;
    s2 += ln(`M${n(c0[0] + m[0] * rw * 0.9 + v[0] * rt * 0.5)},${n(c0[1] + m[1] * rw * 0.9 + v[1] * rt * 0.5)} Q${n(c0[0] - v[0] * rt * 0.4)},${n(c0[1] - v[1] * rt * 0.4)} ${n(c0[0] - m[0] * rw * 0.9 + v[0] * rt * 0.5)},${n(c0[1] - m[1] * rw * 0.9 + v[1] * rt * 0.5)}`, sR, Math.max(1, k * 0.5)); }
  else s2 += ln(`M${pa(top[0])} L${pa(bot[0])}`, INK, Math.max(1, k * 0.2));   // the ribbed cuff edge
  return o.ret ? { svg: s2, E, v } : s2;
}
// ---- Sol r1 (draft 4): the hand's CLOSED grips, drawn in 2D around a 2D limb so digits can pass behind and in front of it.
// furDigit(pts, w, k, o): one thick furred finger along screen points pts (base .. tip), w cm wide, a dark curved nail at the tip.
const HCa = () => Object.fromEntries(Object.entries(HC).map(([kk, v]) => [kk, mul(v, mix(M.amb, "#ffffff", 0.5))]));
export function furDigit(pts, w, k, o = {}) {
  const c = HCa(), N = pts.length, half = (i) => w * k * (i === N - 1 ? 0.42 : lerp(0.55, 0.47, i / (N - 1)));
  const L = [], R2 = [];
  for (let i = 0; i < N; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, h = half(i); L.push([pts[i][0] + nx * h, pts[i][1] + ny * h]); R2.push([pts[i][0] - nx * h, pts[i][1] - ny * h]); }
  const e = pts[N - 1], q = pts[N - 2], ux = (e[0] - q[0]), uy = (e[1] - q[1]), ul = Math.hypot(ux, uy) || 1, tip = [e[0] + ux / ul * w * k * 0.42, e[1] + uy / ul * w * k * 0.42];
  let s2 = shp(spline([...L, tip, ...R2.reverse()], true), o.col ?? c.fur, Math.max(1, k * 0.18));
  s2 += ln("M" + pts.slice(0, -1).map(pa).join(" L"), c.furM, w * k * 0.35, `opacity="0.45"`);   // the lit back of the digit
  for (let i = 0; i < N - 1; i++) { const p0 = pts[i], h = hash(i * 7 + (o.seed ?? 0)); s2 += ln(`M${n(p0[0] + (h - 0.5) * w * k * 0.6)},${n(p0[1] + (hash(i * 7 + 3 + (o.seed ?? 0)) - 0.5) * w * k * 0.6)} l${n((o.fx ?? 0.6) * k)},${n((o.fy ?? -1.1) * k)}`, c.furL, Math.max(0.8, k * 0.16), `opacity="0.6"`); }   // bristles
  if (o.rim) s2 += ln("M" + L.map(pa).join(" L"), mix(o.rimCol ?? LIGHT.MOON, c.furM, 0.4), Math.max(1, k * 0.25), `opacity="${opa(0.6 * o.rim)}"`);
  // the nail: a dark curved hook past the tip, curling toward o.curlTo (screen dir) or onward
  const cv = o.curl ?? [ux / ul, uy / ul], nb = [e[0] + ux / ul * w * k * 0.15, e[1] + uy / ul * w * k * 0.15], nt = [tip[0] + cv[0] * w * k * 0.55, tip[1] + cv[1] * w * k * 0.55];
  s2 += `<path d="M${pa([nb[0] - uy / ul * w * k * 0.28, nb[1] + ux / ul * w * k * 0.28])} Q${pa(tip)} ${pa(nt)} Q${pa([tip[0] - cv[0] * w * k * 0.05, tip[1] - cv[1] * w * k * 0.05])} ${pa([nb[0] + uy / ul * w * k * 0.28, nb[1] - ux / ul * w * k * 0.28])} Z" fill="${c.nail}" stroke="${INK}" stroke-width="${n(Math.max(0.8, k * 0.1))}"/>`;
  return s2;
}
// a furred palm blob + the bandaged cut wrist trailing to dir (screen unit vector); centre c, rx/ry cm, rot deg
export function furPalm(cx, cy, rx, ry, rot, dir, k, o = {}) {
  const c = HCa(); let s2 = "";
  const wl = (o.wrist ?? 9) * k, wb = [cx + dir[0] * rx * 0.7 * k, cy + dir[1] * ry * 0.7 * k], we = [wb[0] + dir[0] * wl, wb[1] + dir[1] * wl], nx = -dir[1], ny = dir[0], ww = (o.ww ?? 3.4) * k;
  if (o.wristOn !== false) { s2 += shp(`M${n(wb[0] + nx * ww)},${n(wb[1] + ny * ww)} L${n(we[0] + nx * ww * 0.9)},${n(we[1] + ny * ww * 0.9)} Q${n(we[0] + dir[0] * ww * 0.5)},${n(we[1] + dir[1] * ww * 0.5)} ${n(we[0] - nx * ww * 0.9)},${n(we[1] - ny * ww * 0.9)} L${n(wb[0] - nx * ww)},${n(wb[1] - ny * ww)} Z`, c.linen, Math.max(1, k * 0.18));
    for (let i = 1; i < 5; i++) { const f = i / 5, q = [lerp(wb[0], we[0], f), lerp(wb[1], we[1], f)]; s2 += ln(`M${n(q[0] + nx * ww)},${n(q[1] + ny * ww)} L${n(q[0] - nx * ww + dir[0] * 1.2 * k)},${n(q[1] - ny * ww + dir[1] * 1.2 * k)}`, c.linenD, Math.max(0.8, k * 0.18), `opacity="0.8"`); }
    s2 += ln(`M${n(we[0])},${n(we[1])} q${n(dir[0] * 3 * k + nx * 2 * k)},${n(dir[1] * 3 * k + ny * 2 * k)} ${n(dir[0] * 5 * k - nx * 1 * k)},${n(dir[1] * 5 * k - ny * 1 * k)}`, c.linenS, Math.max(1, k * 0.9)); }   // the loose end
  s2 += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx * k)}" ry="${n(ry * k)}" transform="rotate(${n(rot)} ${n(cx)} ${n(cy)})" fill="${c.fur}" stroke="${INK}" stroke-width="${n(Math.max(1, k * 0.2))}"/>`;
  for (let i = 0; i < 26; i++) { const a = hash(i + 50) * Math.PI * 2, r = Math.sqrt(hash(i + 90)), px = cx + Math.cos(a) * r * rx * k * 0.9, py = cy + Math.sin(a) * r * ry * k * 0.9; s2 += ln(`M${n(px)},${n(py)} l${n((hash(i + 7) - 0.3) * 1.6 * k)},${n(-(0.6 + hash(i + 8)) * 1.4 * k)}`, i % 3 ? c.furM : c.furL, Math.max(0.8, k * 0.2), `opacity="0.7"`); }
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + hash(i) * 0.2, px = cx + Math.cos(a) * rx * k, py = cy + Math.sin(a) * ry * k; s2 += ln(`M${n(px)},${n(py)} l${n(Math.cos(a) * 1.3 * k)},${n(Math.sin(a) * 1.3 * k)}`, c.fur, Math.max(1, k * 0.3)); }   // ragged fur silhouette
  if (o.rim) s2 += `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx * k)}" ry="${n(ry * k)}" transform="rotate(${n(rot)} ${n(cx)} ${n(cy)})" fill="none" stroke="${mix(o.rimCol ?? LIGHT.MOON, c.furM, 0.4)}" stroke-width="${n(Math.max(1, k * 0.35))}" stroke-dasharray="${n(rx * k * 1.2)} ${n(rx * k * 5)}" opacity="${opa(0.7 * o.rim)}"/>`;
  return s2;
}
// gripAnkle(lf, o): the hand CLOSED round the ankle of a legFoot (lf from legFoot): palm and wrist behind the calf, four fingers
// round the far side with their hooked tips over the shin's front edge, the thumb across the near face, the knit creased at both
// edges of the grip. o.g 0..1 (0 = open, below; 1 = locked), o.pull (cm the knit is dragged down by the grip). -> { back, front }
export function gripAnkle(lf, o = {}) {
  const ease = (x) => x * x * (3 - 2 * x), tf = lf.tf, L = lf.L, k = lf.k, g = clamp(o.g ?? 1), gc0 = ease(clamp((g - 0.35) / 0.65)), GD = [0, 2 / 30, 4 / 30, 6 / 30, 8 / 30], stg = o.gt != null, gcI = (i) => (stg ? ease(clamp((o.gt - GD[i]) / (o.gdur ?? 0.16))) : gc0), gc = stg ? gcI(4) : gc0,   // R2 4.1: o.gt (s since the grip began) staggers the fingers: index, +2, +4, +6, thumb +8 frames
   dv = lerp(12, 0, ease(clamp(g / 0.5))), P = (u, v) => tf([u, v + dv + (o.al ?? 0)]);   // o.al (cm): the grip slides down the foot with the cuff (R2 4.6)
  const dir = (() => { const a = P(6, L - 4), b = P(13, L + 6), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; })();
  let back = "", front = "";
  const pc = P(5.4, L - 4.6), ang = Math.atan2(dir[1], dir[0]) * 180 / Math.PI;
  back += `<ellipse cx="${n(pc[0])}" cy="${n(pc[1] + 2 * k)}" rx="${n(7 * k)}" ry="${n(3 * k)}" fill="#06040e" opacity="0.4" filter="url(#mBlur3)"/>`;
  back += furPalm(pc[0], pc[1], 5.6, 4.4, ang + 90, dir, k, { wrist: 10, rim: o.rim ?? 0.6 });
  // the far-side finger roots, seen past the calf's back edge
  [L - 8.6, L - 6.4, L - 4.2, L - 2.0].forEach((v, i) => { back += furDigit([P(5.5, v + 1.5), P(3.8, v), P(1.6 - 0.6 * gcI(i), v - 0.2)], 2.1, k, { seed: i }); });
  // the hooked tips over the shin's front edge (in front), closing in from the far side
  [L - 8.6, L - 6.4, L - 4.2, L - 2.0].forEach((v, i) => { const gi = gcI(i), reach = lerp(-0.5, 1.4 + 0.25 * (i % 2), gi); if (stg ? o.gt < GD[i] : gi < 0.05) return; const fo = stg ? clamp((o.gt - GD[i]) / 0.07) : 1, f0len = front.length;
    front += `<ellipse cx="${n(P(-2.4 - reach * 0.5, v)[0])}" cy="${n(P(-2.4 - reach * 0.5, v)[1] + 0.8 * k)}" rx="${n(1.5 * k)}" ry="${n(0.8 * k)}" fill="#0a0612" opacity="0.45" filter="url(#mBlur1)"/>`;
    front += furDigit([P(-1.2, v - 0.3), P(-2.3 - reach * 0.6, v - 0.1), P(-2.4 - reach, v + 0.5)], 1.9, k, { seed: i + 10, curl: (() => { const a = P(0, v), b = P(-1, v + 1.2); const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l * 0.3 + (a[0] - b[0]) / l * 0.0, (b[1] - a[1]) / l]; })() }); ; if (fo < 1) front = front.slice(0, f0len) + `<g opacity="${fo.toFixed(2)}">` + front.slice(f0len) + `</g>`; });
  // the thumb across the near face, from the palm's lower edge up and over to the front
  if (stg ? o.gt >= GD[4] : gc > 0.02) { const t0 = P(3.4, L - 1.4), t1 = P(lerp(3.2, 0.6, gc), lerp(L - 1.6, L - 4.4, gc)), t2 = P(lerp(3.0, -1.6, gc), lerp(L - 1.8, L - 6.6, gc));
    front += `<ellipse cx="${n(t1[0])}" cy="${n(t1[1] + 1.2 * k)}" rx="${n(2.6 * k)}" ry="${n(1.1 * k)}" fill="#0a0612" opacity="0.4" filter="url(#mBlur3)"/>`;
    front += furDigit([t0, t1, t2], 2.6, k, { seed: 30, rim: 0.5 }); }
  // the knit creased at the grip's edges (stripes bunch above and below the fingers)
  if (gc > 0.1) for (const [v, sg] of [[L - 10.4, 1], [L - 0.4, -1]]) for (let j = 0; j < 3; j++) { const a = P(-2.2 + j * 0.2, v + sg * j * 0.5), m = P(0, v + sg * (0.9 + j * 0.5)), b = P(2.0 - j * 0.2, v + sg * j * 0.5); front += `<path d="M${pa(a)} Q${pa(m)} ${pa(b)}" fill="none" stroke="#2a1020" stroke-width="${n(Math.max(0.8, k * 0.22))}" opacity="${opa(0.45 * gc)}"/>`; }
  const xs = [pc[0], P(-4, L - 9)[0], P(14, L + 8)[0]], ys = [pc[1], P(-4, L - 9)[1], P(14, L + 8)[1]];
  return { back, front, bbox: [Math.min(...xs) - 6 * k, Math.min(...ys) - 6 * k, Math.max(...xs) + 6 * k, Math.max(...ys) + 6 * k] };
}
// pinch(E, v, k, o): thumb + index locked on one spot of the knit at E (screen), the pull direction v (unit, screen); the palm and
// bandaged wrist beyond the pinch along v, the other three fingers curled into a fist. -> { back, front, bbox }
export function pinch(E, v, k, o = {}) {
  const m = [-v[1], v[0]], sd = o.side ?? 1, Q = (a, b) => [E[0] + v[0] * a * k + m[0] * b * k * sd, E[1] + v[1] * a * k + m[1] * b * k * sd];
  let back = "", front = "";
  const pc = Q(7.5, 1.5), ang = Math.atan2(v[1], v[0]) * 180 / Math.PI;
  back += furDigit([Q(5.5, -2.5), Q(2.5, -2.8), Q(-0.4, -1.0)], 2.4, k, { seed: 41 });   // the thumb, under the knit
  back += furPalm(pc[0], pc[1], 5.2, 4.6, ang, v, k, { wrist: 9, rim: o.rim ?? 0.5 });
  for (let i = 0; i < 3; i++) back += furDigit([Q(8.5 - i * 0.5, 3.5 + i * 1.6), Q(5.8 - i * 0.4, 5.2 + i * 1.5), Q(5.0, 3.8 + i * 1.2)], 2.0, k, { seed: 50 + i });   // curled into the fist
  front += `<ellipse cx="${n(E[0])}" cy="${n(E[1] + 0.8 * k)}" rx="${n(2.2 * k)}" ry="${n(1.0 * k)}" fill="#0a0612" opacity="0.4" filter="url(#mBlur1)"/>`;
  front += furDigit([Q(6.5, 1.8), Q(3.0, 1.6), Q(0.2, 0.6)], 2.2, k, { seed: 61, rim: 0.6, curl: [-m[0] * sd, -m[1] * sd] });   // the index, over the knit, its nail pressed into it
  front += `<path d="M${pa(Q(-1.5, -1.6))} Q${pa(Q(0.6, 0.2))} ${pa(Q(-1.4, 2.2))}" fill="none" stroke="#2a1020" stroke-width="${n(Math.max(0.8, k * 0.22))}" opacity="0.55"/>`;   // the knit puckers at the pinch
  const xs = [E[0], pc[0] + v[0] * 18 * k], ys = [E[1], pc[1] + v[1] * 18 * k];
  return { back, front, bbox: [Math.min(...xs) - 8 * k, Math.min(...ys) - 8 * k, Math.max(...xs) + 8 * k, Math.max(...ys) + 8 * k] };
}
// bareFeet(x, y, k, o) -> svg: two bare feet side by side seen from the foot of the bed (soles to us, toes up): x, y = between the
// heels, k px per cm. o.curl 0..1 the toes curl (they tuck down), o.spread cm between the feet, o.light 0..1 the moon on them.
export function bareFeet(x, y, k, o = {}) {
  // draft 3: real feet: a narrow round heel on the sheet, the sole widening to the ball, five graded toes (the big toe inside,
  // biggest), the ankle bones and the pyjama cuff behind the heel, the arch and heel pad in shade, the moon along the outer edge
  // and the toe tops (o.moon [dx, dy] screen direction the moonlight comes from, default from the upper right)
  const sk = C_(PAL.skinV ?? PAL.skinT), skS = C_(PAL.skinVS ?? PAL.skinTS), skL = mix(sk, "#f0c8a8", 0.25), lw = Math.max(1, k * 0.16), cu = clamp(o.curl ?? 0), sp = (o.spread ?? 11) * k, li = o.light ?? 1;
  const pj = C_(PAL.pjV), pjS = C_(PAL.pjVS), md = o.moon ?? [0.7, -1], ml = Math.hypot(md[0], md[1]), mdx = md[0] / ml;
  const moonC = mix(LIGHT.MOONL, sk, 0.35);
  let s2 = "";
  for (const sd of [-1, 1]) {   // sd -1: her right foot (screen left), big toe toward the middle
    const fx = x + sd * sp / 2, tilt = sd * 7 * D2R, inn = -sd;   // inn: screen direction of the big-toe side
    const R2 = (u, v) => [fx + (u * Math.cos(tilt) - v * Math.sin(tilt)) * k, y + (u * Math.sin(tilt) + v * Math.cos(tilt)) * k];
    // behind the heel: the pyjama cuff going away up the bed, then the ankle with its two bones
    if (!o.noAnkle) s2 += shp(spline([R2(-4.6, -9), R2(-5.0, -14.5), R2(0, -16.2), R2(5.0, -14.5), R2(4.6, -9), R2(0, -8)], true), pj, lw);
    if (!o.noAnkle) s2 += ln(`M${pa(R2(-4.4, -12.5))} Q${pa(R2(0, -11.4))} ${pa(R2(4.4, -12.5))}`, pjS, lw * 1.2);
    s2 += shp(spline([R2(-3.6, -2), R2(-4.3, -7.5), R2(-3.2, -11.8), R2(0, -12.6), R2(3.2, -11.8), R2(4.3, -7.5), R2(3.6, -2)], true), skS, lw);
    for (const e of [-1, 1]) s2 += ell(...R2(e * 3.3, -9.5 + (e === inn ? -0.8 : 0)), 1.0 * k, 1.4 * k, mix(skS, sk, 0.5), `stroke="${INK}" stroke-width="${n(lw * 0.6)}"`);   // the ankle bones
    s2 += ell(fx, y + 1.0 * k, 5.4 * k, 1.7 * k, "#06040e", `opacity="0.55" filter="url(#mBlur3)"`);   // the heel on the sheet
    // the sole: round heel, narrow waist (arch on the inner side), wide ball
    const u = (v) => v * inn;   // mirror so the inner (big-toe) side is inn
    const sole = [R2(0, 0.4), R2(u(2.6), -0.4), R2(u(3.0), -4), R2(u(2.4), -8.5), R2(u(3.4), -13), R2(u(4.2), -16.5), R2(u(3.4), -19.6),
      R2(u(0.4), -20.6), R2(u(-2.6), -19.6), R2(u(-3.6), -16), R2(u(-3.4), -11), R2(u(-3.2), -5), R2(u(-2.7), -1.0)];
    s2 += shp(spline(sole, true), sk, lw);
    s2 += flat(spline([R2(u(1.2), -6), R2(u(2.3), -8.5), R2(u(2.4), -12), R2(u(0.8), -11.5), R2(u(0.4), -8)], true), skS, `opacity="0.45" filter="url(#mBlur1)"`);   // the arch
    s2 += ell(...R2(0, -3.2), 2.2 * k, 2.4 * k, skL, `opacity="0.35" filter="url(#mBlur1)"`) + ell(...R2(u(0.6), -16.2), 3.2 * k, 2.0 * k, skL, `opacity="0.3" filter="url(#mBlur1)"`);   // heel pad + ball
    // toes: big toe on the inner side, then four smaller, each a rounded pad (front view), tucked down by the curl
    const TO = [[3.0, 2.1, 0.0], [0.7, 1.35, 0.4], [-1.1, 1.2, 0.6], [-2.6, 1.05, 1.0], [-3.8, 0.9, 1.6]];
    TO.slice().reverse().forEach(([tu, r, dv]) => { const c = R2(u(tu), -20.0 - r * 0.9 * (1 - 0.6 * cu) + dv * (1 + cu) + 1.2 * cu), ry = r * (1.15 - 0.35 * cu);
      s2 += shp(`M${n(c[0] - r * k)},${n(c[1])} a${n(r * k)},${n(ry * k)} 0 1,1 ${n(2 * r * k)},0 a${n(r * k)},${n(ry * k)} 0 1,1 ${n(-2 * r * k)},0 Z`, sk, lw * 0.8);
      s2 += ell(c[0], c[1] + 0.25 * ry * k, r * 0.55 * k, ry * 0.4 * k, skL, `opacity="0.35"`);
      if (li > 0) s2 += ln(`M${n(c[0] - r * 0.7 * k)},${n(c[1] - ry * 0.7 * k)} Q${n(c[0])},${n(c[1] - ry * 1.05 * k)} ${n(c[0] + r * 0.7 * k)},${n(c[1] - ry * 0.7 * k)}`, moonC, Math.max(1, 0.35 * k), `opacity="${opa(0.45 * li)}"`); });
    // the moon along the outer edge of the sole (the side toward the light)
    if (li > 0) { const sideM = mdx * sd >= 0 ? 1 : -1, ed = sideM === inn ? [R2(u(2.6), -1.5), R2(u(2.6), -8.5), R2(u(3.6), -13), R2(u(4.1), -16.5)] : [R2(u(-2.8), -1.5), R2(u(-3.2), -5), R2(u(-3.4), -11), R2(u(-3.5), -16)];
      s2 += ln(spline(ed, false), moonC, Math.max(1, 0.4 * k), `opacity="${opa(0.45 * li)}"`); }
  }
  return s2;
}

// ================================================================ THE KIDS: heads (the detail budget), bodies, poses
// kidHead(x, y, k, o) -> svg. x, y = head centre (screen), k = px per cm. Valeria (who: "V") or Tomi ("T").
//   o.turn -1..1 (face toward screen-left .. right), o.tilt deg (the whole head; lying on the pillow ~ -80 / 80), o.lookX/lookY -1..1,
//   o.blink 0..1 (1 = closed), o.fear 0..1, o.breath 0..1 (cheeks puff when held), o.hold 0..1 (holding the breath: lips pressed),
//   o.talk 0..1 (whisper), o.relief 0..1 (eyes soft, a small smile), o.sleep 1 (eyes closed, mouth a little open: Tomi),
//   o.braid {ang deg, len cm, sway} (Valeria), o.light {key: [dx, dy] screen dir of the warm key, warm 0..1, moon 0..1}, o.back 1 (seen from behind)
const SKIN = { V: ["#b97a52", "#8a5236", "#d89a6e"], T: ["#c98d62", "#9a603e", "#e4a878"] };
export function kidHead(x, y, k, o = {}) {
  const who = o.who ?? "V", [sk0, skS0, skL0] = SKIN[who], amb = o.amb ?? M.ambC, sk = mul(sk0, amb), skS = mul(skS0, amb), skL = mul(skL0, amb);
  const hair = mul(PAL.hair, mix(amb, "#ffffff", 0.2)), hairL = mix(mul(PAL.hairL, amb), M.rim, 0.25);
  const turn = clamp((o.turn ?? 0) * 0.5 + 0.5) * 2 - 1, th = turn * 0.72, blink = clamp(o.blink ?? 0), fear = clamp(o.fear ?? 0), hold = clamp(o.hold ?? 0);
  const frown = clamp(o.frown ?? 0), press = clamp(o.press ?? 0), rel = clamp(o.relief ?? 0), sleep = !!o.sleep, talk = clamp(o.talk ?? 0), lx = clamp((o.lookX ?? 0) * 0.5 + 0.5) * 2 - 1, ly = clamp((o.lookY ?? 0) * 0.5 + 0.5) * 2 - 1;
  const rx = who === "V" ? 7.4 : 7.6, ry = who === "V" ? 9.2 : 8.6, F = (u, v) => `${n(u * k)},${n(v * k)}`, P2 = (u, v) => [u * k, v * k];
  const warm = o.light?.warm ?? M.candle, key = o.light?.key ?? [1, -0.4], kl = Math.hypot(key[0], key[1]) || 1, kd = [key[0] / kl, key[1] / kl];
  const fx = (phi, r = rx) => r * Math.sin(phi + th), vis = (phi) => Math.cos(phi + th);
  const lw = Math.max(1, k * 0.17), lwF = Math.max(0.8, k * 0.11);
  let s = `<g transform="translate(${n(x)},${n(y)}) rotate(${n(o.tilt ?? 0)})">`;
  const cheek = 1 + 0.06 * hold;   // Fable R1 #9: hold = cheeks 6 % wider
  // ---- the braid behind (drawn first): lobes from the nape, a red ribbon bow at the end
  const braid = (front) => {
    if (who !== "V" || !o.braid) return "";
    const b = o.braid, ang = (b.ang ?? 20) * D2R, L = b.len ?? 26, sw = (b.sway ?? 0) * 0.15;
    const root = [(b.side ?? 0) * rx * 0.75 + Math.sin(th) * -2.5, b.side ? 4.5 : 6.5], N = 8; let d = "", pts = [];
    for (let i = 0; i <= N; i++) { const u = i / N, a = ang + sw * u * u; pts.push([root[0] + Math.sin(a) * L * u + Math.sin(u * 3) * 0.8, root[1] + Math.cos(a) * L * u]); }
    for (let i = 0; i < N; i++) { const [ax, ay] = pts[i], [bx, by] = pts[i + 1], w = lerp(2.4, 1.5, i / N), dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, sd = i % 2 ? 1 : -1;
      d += `<path d="M${F(ax + nx * w * 0.2 * sd, ay + ny * w * 0.2 * sd)} Q${F(ax + dx * 0.5 + nx * w * 1.25 * sd, ay + dy * 0.5 + ny * w * 1.25 * sd)} ${F(bx - nx * w * 0.3 * sd, by - ny * w * 0.3 * sd)} Q${F(ax + dx * 0.5 - nx * w * 0.6 * sd, ay + dy * 0.5 - ny * w * 0.6 * sd)} ${F(ax + nx * w * 0.2 * sd, ay + ny * w * 0.2 * sd)} Z" fill="${hair}" stroke="${INK}" stroke-width="${n(lwF)}"/>`;
      d += `<path d="M${F(ax + dx * 0.3 + nx * w * 0.5 * sd, ay + dy * 0.3 + ny * w * 0.5 * sd)} Q${F(ax + dx * 0.55 + nx * w * 0.75 * sd, ay + dy * 0.55 + ny * w * 0.75 * sd)} ${F(ax + dx * 0.75 + nx * w * 0.3 * sd, ay + dy * 0.75 + ny * w * 0.3 * sd)}" stroke="${hairL}" stroke-width="${n(lwF * 1.2)}" fill="none" opacity="0.55" stroke-linecap="round"/>`; }
    const e = pts[N], e0 = pts[N - 1], dx = e[0] - e0[0], dy = e[1] - e0[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, rc = mul("#c42a2e", amb), rcS = mul("#8a1a20", amb);
    d += `<path d="M${F(e[0], e[1])} l${n((ux * 3.2 - uy * 1.6) * k)},${n((uy * 3.2 + ux * 1.6) * k)} l${n(uy * 1.6 * k)},${n(-ux * 1.6 * k)} Z" fill="${hair}" stroke="${INK}" stroke-width="${n(lwF)}"/>`;   // the tuft below the tie
    for (const sd of [-1, 1]) d += `<path d="M${F(e[0], e[1])} Q${F(e[0] - uy * sd * 3.2 - ux * 1.2, e[1] + ux * sd * 3.2 - uy * 1.2)} ${F(e[0] - uy * sd * 3.4 + ux * 1.4, e[1] + ux * sd * 3.4 + uy * 1.4)} Z" fill="${rc}" stroke="${INK}" stroke-width="${n(lwF)}" stroke-linejoin="round"/>` + `<path d="M${F(e[0], e[1])} Q${F(e[0] - uy * sd * 1.2 + ux * 3, e[1] + ux * sd * 1.2 + uy * 3)} ${F(e[0] - uy * sd * 2.2 + ux * 4.4, e[1] + ux * sd * 2.2 + uy * 4.4)}" stroke="${rc}" stroke-width="${n(k * 0.9)}" fill="none" stroke-linecap="round"/>`;
    d += ell(e[0] * k, e[1] * k, 1.0 * k, 0.9 * k, rcS, `stroke="${INK}" stroke-width="${n(lwF)}"`);
    return d;
  };
  if (!o.braidFront) s += braid(false);
  // ---- hair mass behind the face (the back of the head)
  const hb = [[-rx * 1.06, -1], [-rx * 1.1, -6.5], [-rx * 0.6, -ry * 1.1], [0, -ry * 1.16], [rx * 0.6, -ry * 1.1], [rx * 1.1, -6.5], [rx * 1.06, -1], [rx * 0.92, 3.2], [rx * 0.5, 5.2], [-rx * 0.5, 5.2], [-rx * 0.92, 3.2]];
  if (who === "T") { // Tomi: curls, a cloud of round lobes
    for (let i = 0; i < 18; i++) { const a = -Math.PI * 0.08 - i / 17 * Math.PI * 0.84, r = 2.0 + 0.6 * hash(i + 40), px2 = Math.cos(a) * rx * 1.02 + Math.sin(th) * 0.6, py2 = Math.sin(a) * ry * 1.05 - 0.8; s += ell(px2 * k, py2 * k, r * k, r * 0.92 * k, hair, `stroke="${INK}" stroke-width="${n(lw)}"`); }
  } else s += flat(blob(hb.map(([u, v]) => P2(u, v))), hair, `stroke="${INK}" stroke-width="${n(lw)}"`);
  if (o.back) {   // seen from behind: the hair and the braid only, ears at the sides
    for (const sd of [-1, 1]) s += ell(sd * rx * 1.0 * k, 0.6 * k, 1.3 * k, 2.1 * k, sk, `stroke="${INK}" stroke-width="${n(lw)}"`);
    s += flat(blob(hb.map(([u, v]) => P2(u * 1.01, v * 1.01 + (v > 3 ? 1.2 : 0)))), hair, `stroke="${INK}" stroke-width="${n(lw)}"`);
    if (who === "V") s += ln(`M${F(0, -ry * 1.12)} L${F(0, 4)}`, hairL, lwF, `opacity="0.5"`) + braid(true);
    return s + `</g>`;
  }
  // ---- ears (near side)
  for (const sd of [-1, 1]) { const v2 = vis(sd * 1.45); if (v2 < -0.05) continue; const ex = fx(sd * 1.45, rx * 1.0); s += `<path d="M${F(ex, -1.2)} Q${F(ex + sd * 2.0 * (0.4 + v2 * 0.6), -1.8)} ${F(ex + sd * 1.8 * (0.4 + v2 * 0.6), 1.4)} Q${F(ex + sd * 1.0, 2.8)} ${F(ex - sd * 0.2, 2.2)} Z" fill="${sk}" stroke="${INK}" stroke-width="${n(lw)}"/>` + ln(`M${F(ex + sd * 0.5, -0.6)} Q${F(ex + sd * 1.2, 0)} ${F(ex + sd * 0.6, 1.4)}`, skS, lwF, `opacity="0.7"`); }
  // ---- the face: a child's shape (round cheeks, soft chin), the jaw follows the turn
  const jx = Math.sin(th) * 2.2, ch = cheek;
  const face = `M${F(-rx, -2)} C${F(-rx * 1.02, -ry * 0.95)} ${F(rx * 1.02, -ry * 0.95)} ${F(rx, -2)} C${F(rx * 1.04 * ch - (th > 0 ? th * 1.2 : 0), 4.2)} ${F(jx + 5.8 * ch, ry * 0.86)} ${F(jx, ry * 0.9)} C${F(jx - 5.8 * ch, ry * 0.86)} ${F(-rx * 1.04 * ch - (th < 0 ? th * 1.2 : 0), 4.2)} ${F(-rx, -2)} Z`;
  s += flat(face, sk, `stroke="${INK}" stroke-width="${n(lw)}"`);
  const cid = uid("kf"), clip = `<clipPath id="${cid}"><path d="${face}"/></clipPath>`;
  s += clip + `<g clip-path="url(#${cid})">`;
  // form shading: the side away from the warm key darker, a soft light on the near cheek and forehead
  { const gid = uid("kg"); s += `<defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${n(kd[0] * rx * k)}" y1="${n(kd[1] * ry * 0.6 * k)}" x2="${n(-kd[0] * rx * k)}" y2="${n(-kd[1] * ry * 0.6 * k)}"><stop offset="0" stop-color="${skL}" stop-opacity="${opa(0.3 + 0.25 * warm)}"/><stop offset="0.45" stop-color="${sk}" stop-opacity="0"/><stop offset="1" stop-color="${skS}" stop-opacity="0.5"/></linearGradient></defs><rect x="${n(-rx * 1.2 * k)}" y="${n(-ry * 1.2 * k)}" width="${n(rx * 2.4 * k)}" height="${n(ry * 2.4 * k)}" fill="url(#${gid})"/>`; }   // one soft candle gradient across the face (Fable R1 #9)
  s += ell(0, (-ry * 0.62) * k, rx * 1.05 * k, 2.6 * k, skS, `opacity="0.55" filter="url(#mBlur3)"`);   // the shadow under the hairline
  // cheeks: a warm blush
  for (const sd of [-1, 1]) { const v2 = vis(sd * 0.62); if (v2 > 0.1) s += ell(fx(sd * 0.62, rx * 0.86) * k, 3.4 * k, 1.9 * k * v2, 1.2 * k, mul("#e0705a", amb), `opacity="${opa(0.28 + 0.1 * hold)}" filter="url(#mBlur3)"`); }
  s += `</g>`;
  // ---- eyes: big, dark, almond; lids, a lash flick, two catchlights; the shadow "freckles" under them
  const EW = who === "V" ? 1.85 : 1.6, EH = who === "V" ? 1.22 : 1.1, open = sleep ? 0 : clamp(1 - blink) * (1 + 0.18 * fear) * (1 - 0.28 * rel);
  for (const sd of [-1, 1]) {
    const phi = sd * 0.44, v2 = vis(phi); if (v2 < 0.12) continue;
    const ex = fx(phi, rx * 0.98), ey = 0.5 + (who === "T" ? 0.3 : 0), w = EW * (0.45 + 0.55 * v2), h = EH;
    // under-eye shadow (Valeria's freckles of shadow) + a few freckles
    if (who === "V") { s += ell(ex * k, (ey + h * 1.3) * k, w * 1.0 * k, h * 0.5 * k, skS, `opacity="0.15" filter="url(#mBlur3)"`); for (let i = 0; i < 6; i++) { const fx2 = ex + sd * (0.2 + 0.9 * hash(i + sd * 7 + 900)) * w * 1.1 * (i % 2 ? 1 : -0.6), fy2 = ey + h * 1.6 + hash(i + sd * 7 + 901) * 1.4; s += ell(fx2 * k, fy2 * k, 0.17 * k, 0.15 * k, mul("#7a4a30", amb), `opacity="0.55"`); } }   // 5-7 freckles per cheek + a soft 15 % shadow (Fable R1 #9)
    if (open < 0.12) { s += `<path d="M${F(ex - w, ey)} Q${F(ex, ey + h * (sleep ? 0.55 : 0.45))} ${F(ex + w, ey - 0.05)}" stroke="${INK}" stroke-width="${n(lw * 1.1)}" fill="none" stroke-linecap="round"/>` + ln(`M${F(ex + w * sd * 0.9, ey)} l${n(sd * 0.5 * k)},${n(0.3 * k)}`, INK, lwF); continue; }
    const hh = h * open, top = ey - hh, bot = ey + hh * 0.75;
    const shape = `M${F(ex - w, ey)} Q${F(ex - w * 0.35, top - hh * 0.25)} ${F(ex + w * 0.15, top)} Q${F(ex + w * 0.75, top + hh * 0.05)} ${F(ex + w, ey - hh * 0.15)} Q${F(ex + w * 0.4, bot + hh * 0.2)} ${F(ex - w * 0.1, bot)} Q${F(ex - w * 0.75, bot - hh * 0.1)} ${F(ex - w, ey)} Z`;
    const ec = uid("ke");
    s += `<clipPath id="${ec}"><path d="${shape}"/></clipPath><path d="${shape}" fill="${mul("#f4ece2", amb)}"/>`;
    const ir = (who === "V" ? 0.98 : 0.9) * (1 - 0.1 * fear), ix = ex + lx * w * 0.42 + Math.sin(th) * 0.12, iy = ey - hh * 0.12 + ly * hh * 0.35 + fear * hh * 0.2;
    s += `<g clip-path="url(#${ec})"><circle cx="${n(ix * k)}" cy="${n(iy * k)}" r="${n(ir * k)}" fill="${mul("#3a2014", amb)}"/><circle cx="${n(ix * k)}" cy="${n((iy + 0.15) * k)}" r="${n(ir * 0.72 * k)}" fill="${mul("#5a3220", amb)}" opacity="0.6"/><circle cx="${n(ix * k)}" cy="${n(iy * k)}" r="${n(ir * (0.42 - 0.08 * fear) * k)}" fill="#0b0710"/>`;
    s += ell(ex * k, (top + hh * 0.25) * k, w * 1.1 * k, hh * 0.5 * k, "#2a1a20", `opacity="0.28" filter="url(#mBlur1)"`) + `</g>`;   // the lid's shadow on the eyeball
    s += ell((ix + ir * 0.38 * kd[0]) * k, (iy - ir * 0.38) * k, ir * 0.3 * k, ir * 0.3 * k, mix("#ffffff", LIGHT.CANDLEL, warm * 0.5)) + ell((ix - ir * 0.35) * k, (iy + ir * 0.4) * k, ir * 0.13 * k, ir * 0.13 * k, mix("#ffffff", LIGHT.MOONL, 0.6), `opacity="0.8"`);
    // upper lid: thick line + lash flick at the outer corner; the crease above; a soft lower lid
    const outer = sd * Math.sign(Math.cos(th) || 1);
    s += `<path d="M${F(ex - w * 1.02, ey + 0.02)} Q${F(ex - w * 0.35, top - hh * 0.25)} ${F(ex + w * 0.15, top)} Q${F(ex + w * 0.75, top + hh * 0.05)} ${F(ex + w * 1.02, ey - hh * 0.15)}" stroke="${INK}" stroke-width="${n(lw * 1.5)}" fill="none" stroke-linecap="round"/>`;
    const oc = outer > 0 ? [ex + w * 1.02, ey - hh * 0.15] : [ex - w * 1.02, ey + 0.02];
    s += ln(`M${F(oc[0], oc[1])} l${n(outer * 0.55 * k)},${n(-0.35 * k)}`, INK, lw * 1.1);
    s += `<path d="M${F(ex - w * 0.8, top - hh * 0.55 - 0.15)} Q${F(ex, top - hh * 0.95 - 0.2)} ${F(ex + w * 0.85, top - hh * 0.4 - 0.1)}" stroke="${skS}" stroke-width="${n(lwF)}" fill="none" opacity="0.8" stroke-linecap="round"/>`;
    s += `<path d="M${F(ex - w * 0.6, bot - hh * 0.05)} Q${F(ex, bot + hh * 0.18)} ${F(ex + w * 0.75, bot - hh * 0.25)}" stroke="${skS}" stroke-width="${n(lwF)}" fill="none" opacity="0.9" stroke-linecap="round"/>`;
  }
  // ---- brows: thick, soft; fear lifts the inner ends, relief relaxes them
  for (const sd of [-1, 1]) { const phi = sd * 0.44, v2 = vis(phi); if (v2 < 0.12) continue; const ex = fx(phi, rx * 0.97), w = EW * (0.5 + 0.5 * v2), by = -1.35 - (who === "T" ? -0.2 : 0), sg = Math.sign(Math.cos(th) || 1), shF = 0.7 * frown * sg * sd, inn = ex - sd * sg * w * 0.9 - shF, out = ex + sd * sg * w * 1.05 - shF * 0.4;   // R2 3.4: frown draws the brow toward the middle and lowers its inner end
    const iy2 = by - 0.45 * fear + 0.2 * rel + (sleep ? 0.2 : 0) + 0.7 * frown, oy2 = by + 0.15 + 0.25 * fear - 0.15 * frown;
    s += `<path d="M${F(inn, iy2 + 0.15)} Q${F((inn + out) / 2, Math.min(iy2, oy2) - 0.55)} ${F(out, oy2)} Q${F((inn + out) / 2, Math.min(iy2, oy2) - 0.05)} ${F(inn, iy2 + 0.15)} Z" fill="${hair}" stroke="${hair}" stroke-width="${n(lwF * 1.4)}" stroke-linejoin="round"/>`; }
  // ---- nose: a small soft button, the shadow on the far side, a light on the tip
  { const nx2 = Math.sin(th) * rx * 0.95, ny2 = 3.4, sd = th >= 0 ? -1 : 1;
    s += `<path d="M${F(nx2 + sd * 0.15, 1.2)} Q${F(nx2 + sd * 0.9 + Math.sin(th) * 0.6, ny2 - 0.4)} ${F(nx2 + sd * 0.6, ny2 + 0.5)}" stroke="${skS}" stroke-width="${n(lwF * 1.3)}" fill="none" opacity="0.75" stroke-linecap="round"/>`;
    s += `<path d="M${F(nx2 - 0.9, ny2 + 0.45)} Q${F(nx2, ny2 + 1.05)} ${F(nx2 + 0.9, ny2 + 0.45)}" stroke="${INK}" stroke-width="${n(lwF * 1.1)}" fill="none" stroke-linecap="round" opacity="0.85"/>`;
    s += ell((nx2 - sd * 0.3) * k, (ny2 - 0.2) * k, 0.55 * k, 0.4 * k, skL, `opacity="0.6" filter="url(#mBlur1)"`); }
  // ---- mouth: pressed (hold), a whisper (talk), fear (a small open o), relief (a small soft smile), asleep (slightly open)
  { const mx = Math.sin(th) * rx * 0.86, my = 5.1 - (who === "T" ? 0.1 : 0), mw = 1.55 * (1 - 0.2 * hold) * (1 - 0.38 * fear * (1 - hold)) * (0.7 + 0.3 * Math.cos(th));
    const op = sleep ? 0.25 * (1 - press) : Math.max(talk * (0.5 + 0.5 * Math.abs(Math.sin((o.t ?? 0) * 13))), fear * 0.75) * (1 - hold);
    const lipC = mul(who === "V" ? "#8a4a44" : "#a85a50", amb);
    if (op > 0.08) { s += `<path d="M${F(mx - mw * 0.8, my)} Q${F(mx, my - 0.35)} ${F(mx + mw * 0.8, my)} Q${F(mx, my + 0.4 + op * 1.6)} ${F(mx - mw * 0.8, my)} Z" fill="${mul("#4a1a22", amb)}" stroke="${INK}" stroke-width="${n(lwF)}"/>`; if (op > 0.3) s += `<path d="M${F(mx - mw * 0.5, my - 0.1)} Q${F(mx, my - 0.25)} ${F(mx + mw * 0.5, my - 0.1)} L${F(mx + mw * 0.45, my + 0.25)} Q${F(mx, my + 0.15)} ${F(mx - mw * 0.45, my + 0.25)} Z" fill="${mul("#f2ece6", amb)}" opacity="0.9"/>`; }
    else { const smile = rel * 0.45 - fear * 0.25, curve = `M${F(mx - mw, my + 0.05 - smile * 0.3)} Q${F(mx, my + 0.3 + smile * 0.7 - hold * 0.25)} ${F(mx + mw, my + 0.05 - smile * 0.3)}`; s += `<path d="${curve}" stroke="${INK}" stroke-width="${n(lw * (1 + 0.2 * hold))}" fill="none" stroke-linecap="round"/>`; }
    s += `<path d="M${F(mx - mw * 0.55, my + 0.75 + op)} Q${F(mx, my + 1.35 + op * 1.2)} ${F(mx + mw * 0.55, my + 0.75 + op)}" stroke="${lipC}" stroke-width="${n(k * 0.45)}" fill="none" opacity="${opa(0.5 - 0.2 * hold)}" stroke-linecap="round"/>`;
    s += ln(`M${F(mx - mw * 0.3, my + 2.2 + op)} Q${F(mx, my + 2.6 + op)} ${F(mx + mw * 0.3, my + 2.2 + op)}`, skS, lwF, `opacity="0.4"`); }
  // ---- front hair: Valeria's middle part pulled back (strands over the temples), Tomi's curls on the forehead
  if (who === "V") {
    const part = Math.sin(th) * 2.2 - 0.6, hl = -ry * 0.55;
    const front = `M${F(-rx * 1.08, 0.5)} Q${F(-rx * 1.12, -ry * 0.95)} ${F(part, -ry * 1.08)} Q${F(rx * 1.12, -ry * 0.95)} ${F(rx * 1.08, 0.5)} Q${F(rx * 0.92, hl + 0.6)} ${F(rx * 0.35 + part * 0.3, hl - 0.4)} Q${F(part + 0.8, hl - 1.0)} ${F(part, hl - 1.6)} Q${F(part - 0.8, hl - 1.0)} ${F(-rx * 0.35 + part * 0.3, hl - 0.4)} Q${F(-rx * 0.92, hl + 0.6)} ${F(-rx * 1.08, 0.5)} Z`;
    s += flat(front, hair, `stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"`);
    for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) { const a = part + sd * (1.2 + i * 1.5); s += ln(`M${F(part + sd * 0.3, -ry * 1.02 + i * 0.15)} Q${F(a, -ry * 0.85 + i * 0.4)} ${F(sd * rx * (0.75 + i * 0.07), hl + 1.2 + i * 0.8)}`, hairL, lwF, `opacity="${opa(0.25 + 0.15 * (sd * kd[0] > 0 ? 1 : 0))}"`); }
    for (let i = 0; i < 3; i++) { const sd = i === 1 ? 1 : -1, x0 = sd * rx * (0.95 + 0.04 * i); s += ln(`M${F(x0, hl + 1.5 + i)} q${n(sd * 0.4 * k)},${n(1.6 * k)} ${n(-sd * 0.2 * k)},${n(3 * k)}`, hair, lwF * 1.3, `opacity="0.85"`); }   // loose wisps at the temples
  } else {
    for (let i = 0; i < 9; i++) { const u = -0.8 + i * 0.2, px2 = u * rx + Math.sin(th) * 1.5, py2 = -ry * 0.78 + Math.abs(u) * 1.6 + hash(i + 60) * 0.6, r = 1.6 + 0.6 * hash(i + 61); s += ell(px2 * k, py2 * k, r * k, r * 0.9 * k, hair, `stroke="${INK}" stroke-width="${n(lw)}"`) + ln(`M${F(px2 - r * 0.3, py2 - r * 0.3)} q${n(r * 0.3 * k)},${n(-r * 0.3 * k)} ${n(r * 0.6 * k)},0`, hairL, lwF, `opacity="0.5"`); }
  }
  // moon rim on the hair edge away from the candle
  s += `<path d="M${F(-rx * 1.1, -3)} Q${F(-rx * 1.05, -ry * 1.18)} ${F(0, -ry * 1.17)}" fill="none" stroke="${LIGHT.MOON}" stroke-width="${n(lwF * 1.4)}" opacity="${opa(0.35 * M.moon)}" stroke-linecap="round"/>`;
  if (who === "V") s += `<path d="M${F(-rx * 0.55, -ry * 0.98)} Q${F(0, -ry * 1.12)} ${F(rx * 0.6, -ry * 0.96)}" fill="none" stroke="${hairL}" stroke-width="${n(k * 0.7)}" opacity="0.35" stroke-linecap="round"/>`;
  if (o.braidFront) s += braid(true);
  return s + `</g>`;
}
// kidBody(x, y, k, o): a standing kid for the turnaround and acting cells. x, y = the floor between the feet, k = px per cm.
//   o.who "V" | "T", o.view "front" | "q" (3/4) | "side" | "back", o.arms [[wx, wy], [wx, wy]] wrist targets in cm from the
//   floor point (left, right on screen), o.hands ["open"|"grip"|"palm"|"point"], o.head {...kidHead options}, o.lean deg
export function kidBody(x, y, k, o = {}) {
  const who = o.who ?? "V", V = who === "V", view = o.view ?? "front", back = view === "back", side = view === "side", q = view === "q";
  const amb = o.amb ?? M.ambC, cl = (c) => mul(c, amb);
  const D = V ? { head: 134, collar: 121, sh: 117, shW: 15.5, waist: 92, hem: 77, hemW: 14.5, crotch: 69, hipW: 13, legW: 5.6, ankW: 4.2, cuff: 13 }
              : { head: 107, collar: 92, sh: 89.5, shW: 12, waist: 74, hem: 58, hemW: 15.5, crotch: 54, hipW: 10.5, legW: 5.0, ankW: 3.5, cuff: 0 };   // v2 (Fable R1 #12): a 6-year-old: head 1/5 of height, legs 45 %
  const sx = side ? 0.58 : q ? 0.86 : 1, off = q ? 1.6 : side ? 2.2 : 0, P = (u, v) => [x + (u * sx + off * (v / D.sh)) * k, y - v * k], F = (u, v) => pa(P(u, v));
  const lw = Math.max(1, k * 0.22), top = V ? PAL.pjV : PAL.shirtT, topS = V ? PAL.pjVS : PAL.shirtTS, skin = SKIN[who][0], skinS = SKIN[who][1];
  let s = "";
  // shadow on the floor
  s += ell(x, y, 22 * k, 3.5 * k, "#06040e", `opacity="0.35" filter="url(#mBlur3)"`);
  // legs (pyjama trousers with rolled cuffs for Valeria; bare legs + one sock for Tomi), feet
  const legs = [-1, 1].map((sd) => {
    const hx = sd * D.hipW * 0.5, ax = sd * 4.6 * (side ? 0.3 : 1);
    let L = "";
    const leg = `M${F(hx - D.legW, D.crotch + 6)} L${F(ax - D.ankW, V ? 7 : 6)} L${F(ax + D.ankW, V ? 7 : 6)} L${F(hx + D.legW, D.crotch + 6)} Z`;
    L += flat(leg, cl(V ? PAL.pjV : skin), `stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"`);
    if (V) { L += flat(`M${F(ax - D.ankW - 0.8, 7)} L${F(ax - D.ankW - 0.6, 13)} L${F(ax + D.ankW + 0.6, 13)} L${F(ax + D.ankW + 0.8, 7)} Z`, cl(mix(PAL.pjV, "#ffffff", 0.12)), `stroke="${INK}" stroke-width="${n(lw)}"`) + ln(`M${F(ax - D.ankW, 10)} L${F(ax + D.ankW, 10)}`, cl(PAL.pjVS), lw * 0.8); }
    else L += ln(`M${F(ax - D.ankW * 0.3, 30)} q${n(sd * 0.6 * k)},${n(3 * k)} 0,${n(6 * k)}`, cl(skinS), lw * 0.8, `opacity="0.6"`);   // a knee
    // foot: bare (toes as soft bumps) or the striped sock (Tomi's right foot)
    const sock = !V && sd > 0, fc = cl(sock ? PAL.sockW : skin), fl = side ? 1 : 0;
    const foot = side ? `M${F(ax - 3.5, 7)} Q${F(ax - 4.5, 0)} ${F(ax - 1, 0)} L${F(ax + 13, 0)} Q${F(ax + 15.5, 1)} ${F(ax + 13, 4)} L${F(ax + 3, 7.5)} Z` : `M${F(ax - D.ankW - 0.5, 7)} Q${F(ax - D.ankW - 2, 0)} ${F(ax, 0)} Q${F(ax + D.ankW + 2, 0)} ${F(ax + D.ankW + 0.5, 7)} Z`;
    L += flat(foot, fc, `stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"`);
    if (sock) { for (let i = 0; i < 5; i++) L += ln(`M${F(ax - D.ankW, 8 + i * 3.2)} L${F(ax + D.ankW, 8 + i * 3.2)}`, cl(PAL.sockR), 1.5 * k); L += flat(`M${F(ax - D.ankW, 6)} L${F(ax - D.ankW, 23)} L${F(ax + D.ankW, 23)} L${F(ax + D.ankW, 6)} Z`, "none", `stroke="${INK}" stroke-width="${n(lw)}"`); }
    else if (!side) for (let i = 0; i < 4; i++) L += ell(P(ax + (i - 1.5) * 1.6 * sd * -1, 0.6)[0], P(0, 0.6)[1], 0.75 * k, 0.55 * k, cl(sock ? PAL.sockR : skinS), `opacity="0.5"`);
    return L;
  });
  s += legs.join("");
  // arms: far arm behind the torso, near arm in front (3/4 and side)
  const arms = o.arms ?? [[-20, D.hem - 4], [20, D.hem - 4]], hands = o.hands ?? ["open", "open"];
  const arm = (i) => { const sd = i ? 1 : -1, sh = side ? P(sd * 1.5, D.sh - 2) : P(sd * (D.shW - 2.6), D.sh - 1.5), wr = side && !o.arms ? P(2 + sd * 1.5, D.hem - 2) : P(arms[i][0] * (side ? 0.6 : 1), arms[i][1]);
    const R = 6, sc = (V ? 6.6 : 5.6) * k / 176 * R;
    return `<g transform="scale(${1 / R})">${attachedArm({ root: { x: sh[0] * R, y: sh[1] * R }, hand: { x: wr[0] * R, y: wr[1] * R }, scale: sc, sleeve: cl(V ? PAL.pjV : PAL.shirtT), skin: cl(skin), pose: hands[i], W: W * R, H: H * R })}</g>`; };
  const farI = side || q ? 0 : -1;
  if (farI === 0) s += arm(0);
  // the torso: Valeria's pyjama top (lilac, small yellow stars, a soft collar), Tomi's too-big green shirt
  const torso = V ? `M${F(-D.shW, D.sh)} Q${F(-D.shW - 1, D.sh - 10)} ${F(-12, D.waist)} L${F(-D.hemW, D.hem)} Q${F(0, D.hem - 1.5)} ${F(D.hemW, D.hem)} L${F(12, D.waist)} Q${F(D.shW + 1, D.sh - 10)} ${F(D.shW, D.sh)} Q${F(D.shW - 4, D.sh + 3)} ${F(0, D.sh + 3.5)} Q${F(-D.shW + 4, D.sh + 3)} ${F(-D.shW, D.sh)} Z`
    : `M${F(-D.shW - 1, D.sh)} Q${F(-D.shW - 4, D.sh - 14)} ${F(-D.hemW, D.hem + 6)} Q${F(-D.hemW - 1, D.hem)} ${F(-D.hemW + 2, D.hem - 0.5)} Q${F(0, D.hem - 2.5)} ${F(D.hemW - 2, D.hem - 0.5)} Q${F(D.hemW + 1, D.hem)} ${F(D.hemW, D.hem + 6)} Q${F(D.shW + 4, D.sh - 14)} ${F(D.shW + 1, D.sh)} Q${F(D.shW - 4, D.sh + 3)} ${F(0, D.sh + 3.5)} Q${F(-D.shW + 4, D.sh + 3)} ${F(-D.shW - 1, D.sh)} Z`;
  if (V) s += flat(`M${F(-D.hipW - 0.5, D.hem + 2)} L${F(-D.hipW - 0.5, D.crotch + 4)} L${F(D.hipW + 0.5, D.crotch + 4)} L${F(D.hipW + 0.5, D.hem + 2)} Z`, cl(PAL.pjV), `stroke="${INK}" stroke-width="${n(lw)}"`);
  s += flat(torso, cl(top), `stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"`);
  const tid = uid("kt"); s += `<clipPath id="${tid}"><path d="${torso}"/></clipPath><g clip-path="url(#${tid})">`;
  s += ell(P(-D.shW * 0.7, D.waist)[0], P(0, D.waist)[1], 7 * k, 30 * k, cl(topS), `opacity="0.45" filter="url(#mBlur8)"`);
  if (V) for (let i = 0; i < 20; i++) { const u = (hash(i + 700) - 0.5) * 2 * D.shW, v = D.hem + hash(i + 701) * (D.sh - D.hem + 2), p = P(u, v), r = 1.5 * k; s += `<path d="M${n(p[0])},${n(p[1] - r)} L${n(p[0] + r * 0.3)},${n(p[1] - r * 0.3)} L${n(p[0] + r)},${n(p[1])} L${n(p[0] + r * 0.3)},${n(p[1] + r * 0.3)} L${n(p[0])},${n(p[1] + r)} L${n(p[0] - r * 0.3)},${n(p[1] + r * 0.3)} L${n(p[0] - r)},${n(p[1])} L${n(p[0] - r * 0.3)},${n(p[1] - r * 0.3)} Z" fill="${cl(PAL.star)}" opacity="0.9"/>`; }
  else { s += ln(`M${F(-D.shW + 2, D.sh - 2)} Q${F(-6, D.waist)} ${F(-8, D.hem + 2)} M${F(5, D.sh - 4)} Q${F(7, D.waist - 4)} ${F(9, D.hem + 1)}`, cl(PAL.shirtTS), lw, `opacity="0.7"`); if (!back) s += ln(`M${F(-D.hemW, D.hem + 14)} L${F(D.hemW, D.hem + 14)}`, cl("#e8e0c8"), 0.9 * k, `opacity="0.0"`); }
  s += `</g>`;
  if (!back) s += V ? `<path d="M${F(-5, D.sh + 3)} Q${F(0, D.sh - 1.5)} ${F(5, D.sh + 3)} L${F(3.6, D.sh - 2.5)} Q${F(0, D.sh - 5)} ${F(-3.6, D.sh - 2.5)} Z" fill="${cl(mix(PAL.pjV, "#ffffff", 0.2))}" stroke="${INK}" stroke-width="${n(lw * 0.8)}"/>` : `<path d="M${F(-4.5, D.sh + 3)} Q${F(0, D.sh - 3)} ${F(4.5, D.sh + 3)}" stroke="${cl("#f2ece0")}" stroke-width="${n(1.2 * k)}" fill="none"/>`;   // collar (V) / a white neck band (T)
  if (farI === -1) s += arm(0);
  s += arm(1);
  // neck + head (attachedNeck so the head and body never part)
  const hd = P(0, D.head + (V ? 0.4 : 1.2)), hk = V ? 1.12 : 1.62, headO = { who, turn: back ? 0 : side ? 1 : q ? 0.5 : 0, back: back ? 1 : 0, ...(o.head ?? {}) };
  if (!back) s += attachedNeck({ base: { x: P(0, D.collar)[0], y: P(0, D.collar)[1] }, head: { x: hd[0], y: hd[1] }, rot: headO.tilt ?? 0, scale: k, jaw: 8, wTop: 3.2 * k, wBot: 3.8 * k, skin: cl(skin), skinS: cl(skinS), lw });
  if (V && !back) { headO.braid = headO.braid ?? (side ? { ang: -18, len: 24 } : { ang: q ? 12 : 8, len: 24, side: 1 }); if (!side) headO.braidFront = headO.braidFront ?? 1; }
  if (V && back) headO.braid = { ang: 4, len: 30 };
  s += kidHead(hd[0], hd[1], k * hk, headO);
  return s;
}

// ================================================================ THE CAT (grey and white, white chest + socks, the left ear bent)
// cat(x, y, k, o): side view, x, y = the floor under the middle of the body, k = px per cm, o.dir 1 (faces right) | -1.
//   o.pose "walk" | "sit" | "stretch" | "dive" | "curl" | "scratch" (up on the hind legs at a door, back to us 3/4) | "meow"
//   o.walk phase, o.tail 0..1 (up), o.arch 0..1, o.blink, o.meow 0..1, o.vanish 0..1 (dive: how far under the blanket; clip y)
export function cat(x, y, k, o = {}) {
  const dir = (o.dir ?? 1) < 0 ? -1 : 1, pose = o.pose ?? "walk", ph = (o.walk ?? 0) * Math.PI * 2, amb = o.amb ?? M.ambC;
  const C = mul(PAL.cat, amb), CS = mul(PAL.catS, amb), CW = mix(mul(PAL.catW, amb), "#ffffff", 0.22), CP = mul(PAL.catPink, amb), CL = mix(C, M.rim, 0.25);
  const lw = Math.max(1, k * 0.2), F = (u, v) => `${n(x + u * dir * k)},${n(y - v * k)}`, X = (u) => x + u * dir * k, Y = (v) => y - v * k;
  if (pose === "curl") {   // asleep, a round loaf with the tail around the paws, the bent ear on top
    let s = ell(x, y, 22 * k, 3 * k, "#06040e", `opacity="0.4" filter="url(#mBlur3)"`);
    s += `<path d="M${F(-18, 1)} Q${F(-21, 15)} ${F(-4, 18)} Q${F(10, 19)} ${F(16, 12)} Q${F(20, 4)} ${F(14, 0.5)} Z" fill="${C}" stroke="${INK}" stroke-width="${n(lw)}"/>`;
    s += `<path d="M${F(-8, 14)} Q${F(-2, 17)} ${F(6, 15)}" stroke="${CS}" stroke-width="${n(2.2 * k)}" fill="none" opacity="0.55" stroke-linecap="round"/><path d="M${F(-14, 9)} Q${F(-10, 14)} ${F(-4, 15)}" stroke="${CS}" stroke-width="${n(1.8 * k)}" fill="none" opacity="0.5" stroke-linecap="round"/>`;
    s += `<path d="M${F(8, 1)} Q${F(14, 10)} ${F(18, 9)} Q${F(23, 7)} ${F(21, 1)} Z" fill="${C}" stroke="${INK}" stroke-width="${n(lw)}"/>` + `<path d="M${F(14, 1)} Q${F(17, 5.5)} ${F(21, 4)} L${F(21, 1)} Z" fill="${CW}"/>`;   // the head tucked in
    s += `<path d="M${F(14, 8.6)} L${F(15.5, 13.5)} L${F(18, 9.5)} Z" fill="${C}" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"/><path d="M${F(17.5, 9.4)} L${F(20, 12)} L${F(21.2, 10.6)} L${F(20.5, 7.5)} Z" fill="${C}" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"/>`;   // ears (the right one folded)
    s += ln(`M${F(17, 4.4)} q${n(dir * 1.2 * k)},${n(0.5 * k)} ${n(dir * 2.4 * k)},0`, INK, lw);   // the closed eye
    s += `<path d="M${F(-17, 2)} Q${F(-6, -1.5)} ${F(10, 1.5)} Q${F(13, 2.5)} ${F(11, 3.5)} Q${F(-4, 2)} ${F(-15, 4)} Z" fill="${C}" stroke="${INK}" stroke-width="${n(lw)}"/><path d="M${F(8, 2)} Q${F(11.5, 2.4)} ${F(11, 3.4)} L${F(8, 3)} Z" fill="${CW}"/>`;   // the tail around, its white tip
    for (const px of [10, 13]) s += ell(X(px), Y(1.2), 1.8 * k, 1.1 * k, CW, `stroke="${INK}" stroke-width="${n(lw * 0.8)}"`);
    s += ln(`M${F(-16, 12)} Q${F(-6, 19)} ${F(8, 16.5)}`, CL, lw, `opacity="0.6"`);
    return s;
  }
  // skeleton
  const P = { walk: { sh: [11, 18.5], hip: [-12, 18.5], head: [19, 25], tailA: 50, leg: 1 }, sit: { sh: [8, 22], hip: [-8, 10], head: [13, 31], tailA: -10, leg: 0 },
    stretch: { sh: [13, 9], hip: [-12, 19], head: [22, 9], tailA: 70, leg: 2 }, dive: { sh: [13, 6], hip: [-10, 16], head: [21, 3], tailA: 30, leg: 2 },
    scratch: { sh: [10, 23], hip: [-12, 17], head: [21, 30], tailA: 88, leg: 3 }, meow: { sh: [11, 19], hip: [-12, 18.5], head: [19, 29], tailA: 75, leg: 1 } }[pose] ?? {};
  const arch = clamp(o.arch ?? 0), [shx, shy] = P.sh, [hpx, hpy] = P.hip, mid = [(shx + hpx) / 2, Math.max(shy, hpy) + 3 + arch * 6];
  let s = ell(x, y, 22 * k, 3 * k, "#06040e", `opacity="0.4" filter="url(#mBlur3)"`);
  // v2 (Fable R1 #10): ONE silhouette. Body, near legs, tail and haunch are drawn twice: first all of them as a thick ink stroke,
  // then all of them filled with no stroke, so the parts merge into one continuous skin (no jointed-puppet outlines inside).
  // Legs taper hip -> paw; the white socks end in a soft fur zigzag; the tail is a 3 cm tube tapering to a point.
  const legPath = (hx, hy, fx, isFront) => {
    const kneeX = (hx + fx) / 2 + (isFront ? -1.2 : 3.2), kneeY = hy * 0.45, w0 = isFront ? 3.0 : 4.0, w1 = isFront ? 1.6 : 1.8, wa = 1.25;
    const d = `M${F(hx - w0, hy + 3)} Q${F(kneeX - w1, kneeY + 1)} ${F(fx - wa, 2.4)} Q${F(fx - 1.9, 0)} ${F(fx + 0.6, 0)} Q${F(fx + 2.8, 0)} ${F(fx + wa + 0.6, 1.6)} Q${F(kneeX + w1, kneeY)} ${F(hx + w0, hy + 2)} Z`;
    let zz = `M${F(fx - wa - 0.15, 4.6)}`; for (let j = 1; j <= 6; j++) { const u = j / 6, xx = lerp(fx - wa - 0.15, fx + wa + 0.5, u); zz += ` L${F(xx - (j % 2 ? 0.3 : 0), j % 2 ? 5.6 : 4.5)}`; }
    const sock = zz + ` L${F(fx + wa + 0.6, 1.6)} Q${F(fx + 2.8, 0)} ${F(fx + 0.6, 0)} Q${F(fx - 1.9, 0)} ${F(fx - wa, 2.4)} Z`;
    return { d, sock };
  };
  const walk = P.leg === 1, feet = walk ? [[shx + 2 + Math.sin(ph) * 4, 1], [shx - 1 + Math.sin(ph + Math.PI) * 4, 0], [hpx + 1 + Math.sin(ph + Math.PI) * 4, 1], [hpx - 2 + Math.sin(ph) * 4, 0]]
    : P.leg === 2 ? [[shx + 8, 0], [shx + 5, 1], [hpx + 1, 0], [hpx - 2, 1]] : P.leg === 3 ? [[shx + 1, 1], [shx + 3, 0], [hpx + 1, 0], [hpx - 2, 1]] : [[shx + 3, 0], [shx + 0.5, 1], [hpx + 6, 0], [hpx + 3, 1]];
  const legs = feet.map(([fx, far], i) => ({ ...legPath(i < 2 ? shx : hpx, i < 2 ? shy - 7 : hpy - 7, fx, i < 2), far, front: i < 2, fx }));
  // far legs: one darker silhouette of their own, behind
  const farL = legs.filter((L) => L.far);
  s += farL.map((L) => ln(L.d, INK, lw * 2.2)).join("") + farL.map((L) => flat(L.d, CS) + flat(L.sock, mix(CW, "#000000", 0.25))).join("");
  // the near group
  const ta = (P.tailA + (o.tail ?? 0) * 30) * D2R, r0 = [hpx - 4, hpy + 3], sw = Math.sin((o.t ?? 0) * 1.6) * 3;
  const tpts = [r0, [r0[0] - Math.cos(ta) * 8, r0[1] + Math.sin(ta) * 8], [r0[0] - Math.cos(ta) * 14 + sw * 0.5, r0[1] + Math.sin(ta) * 16], [r0[0] - Math.cos(ta) * 15 + sw + 4, r0[1] + Math.sin(ta) * 22 + 3]];
  const tcs = crSample(tpts.map(([u, v]) => [X(u), Y(v)]), 16), tws = tcs.map((_, j) => Math.max(0.5, 3.0 * (1 - j / 17) ** 0.7) * k), tail = ribbon(tcs, tws);
  const body = `M${F(hpx - 6, hpy + 1)} Q${F(hpx - 7, hpy + 9)} ${F(hpx + 2, hpy + 8.5)} Q${F(mid[0], mid[1] + 9.5)} ${F(shx - 2, shy + 6)} Q${F(shx + 6, shy + 6)} ${F(shx + 7, shy - 2)} Q${F(shx + 5, shy - 9)} ${F(shx - 1, shy - 8)} Q${F(mid[0], Math.min(shy, hpy) - 3.5 + arch * 4)} ${F(hpx + 1, hpy - 7)} Q${F(hpx - 6, hpy - 6)} ${F(hpx - 6, hpy + 1)} Z`;
  const haunch = `M${F(hpx - 6, hpy)} Q${F(hpx - 6.5, hpy + 6)} ${F(hpx, hpy + 5.5)} Q${F(hpx + 5.5, hpy + 3)} ${F(hpx + 4, hpy - 6)} Q${F(hpx + 2, hpy - 10)} ${F(hpx - 3, hpy - 8)} Z`;
  const nearL = legs.filter((L) => !L.far && !(P.leg === 3 && L.front));
  const shapes = [tail, body, haunch, ...nearL.map((L) => L.d)];
  s += shapes.map((d) => ln(d, INK, lw * 2.2, `stroke-linejoin="round"`)).join("") + shapes.map((d) => flat(d, C)).join("");
  s += nearL.map((L) => flat(L.sock, CW)).join("") + ln("M" + tcs.slice(12).map(pa).join(" L"), CW, tws[13] * 1.7, `stroke-linecap="round"`);
  // soft fur shading inside the one silhouette: white chest + belly, a lit back, the haunch as a soft shadow curve (no outline)
  const bid = uid("cb"); s += `<clipPath id="${bid}"><path d="${body}"/></clipPath><g clip-path="url(#${bid})">`;
  s += `<path d="M${F(shx + 9, shy + 2)} Q${F(shx + 2, shy - 4)} ${F(shx + 1, shy - 12)} L${F(shx + 10, shy - 12)} Z" fill="${CW}"/>`;
  s += ell(X(mid[0]), Y(mid[1] + 7), 18 * k, 4 * k, CL, `opacity="0.35" filter="url(#mBlur3)"`) + `</g>`;
  s += ln(`M${F(hpx + 4, hpy - 5)} Q${F(hpx + 5, hpy + 3)} ${F(hpx - 1, hpy + 5)}`, CS, 1.4 * k, `opacity="0.45" stroke-linecap="round"`);
  if (P.leg === 3) {   // scratching the door, v3 (Fable R2 #9): the near foreleg bends at the elbow, the paw flat on the wood ~10 cm above the shoulder, raking down (t)
    const sc = Math.abs(Math.sin((o.t ?? 0) * 7)) * 2.4, root = [shx + 2, shy - 3], el = [shx + 8.6, shy - 2.4], pw = [shx + 1.5, shy + 11 - sc];
    const arm = `M${F(...root)} Q${F(shx + 6, shy - 4.2)} ${F(...el)} Q${F(el[0] - 1.2, el[1] + 5.5)} ${F(...pw)}`;
    s += ln(arm, INK, 3.2 * k + 2 * lw) + ln(arm, C, 3.2 * k) + ell(X(root[0] - 0.6), Y(root[1] - 0.4), 2.4 * k, 2.2 * k, C);   // one tube, the elbow a filled bend (no joint line); its root melts into the body
    s += ln(`M${F(el[0] - 1.6, el[1] + 4.6)} L${F(pw[0] + 0.7, pw[1] - 1.4)}`, CW, 1.5 * k, `opacity="0.9"`);   // the white sock up the forearm
    s += ell(X(pw[0]), Y(pw[1] + 0.3), 2.0 * k, 1.7 * k, CW, `stroke="${INK}" stroke-width="${n(lw * 0.8)}"`);
    for (const dx of [-1, 0, 1]) s += ln(`M${F(pw[0] + dx * 0.9, pw[1] + 1.6)} l0,${n(0.9 * k)}`, mix(CW, "#ffffff", 0.4), 0.35 * k);   // claws out on the wood
  }
  // head: round, cheeks, white muzzle + chin, pink nose, one eye (almond, slit), whiskers; the left ear bent at the tip
  { const [hx, hy] = P.head, r = 6.6, mo = clamp(o.meow ?? (pose === "meow" ? 1 : 0)), tilt = pose === "scratch" ? 10 : pose === "dive" || pose === "stretch" ? -20 : 0;
    const G = (u, v) => { const a = tilt * D2R, uu = u * Math.cos(a) - v * Math.sin(a), vv = u * Math.sin(a) + v * Math.cos(a); return F(hx + uu, hy + vv); };
    s += `<path d="M${G(-5.6, 4.2)} L${G(-4.6, 11.5)} L${G(-0.6, 6.2)} Z" fill="${CS}" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"/>`;   // far ear
    s += `<path d="M${G(-r, 1)} Q${G(-r - 0.4, 6.4)} ${G(-1, 6.8)} Q${G(4.6, 7)} ${G(r + 0.6, 1.4)} Q${G(r + 2.2, -2.6)} ${G(4, -4.8)} Q${G(-2, -6.4)} ${G(-r, 1)} Z" fill="${C}" stroke="${INK}" stroke-width="${n(lw)}"/>`;
    s += `<path d="M${G(-1.6, 5.4)} Q${G(-0.4, 10.5)} ${G(1.2, 12.2)} L${G(5, 5)} Z" fill="${C}" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"/><path d="M${G(0.1, 6.2)} L${G(1.1, 10.2)} L${G(3.4, 5.8)} Z" fill="${CP}" opacity="0.75"/><path d="M${G(0.4, 11.2)} Q${G(3.6, 13.4)} ${G(6.6, 10.2)} L${G(3.0, 8.4)} Z" fill="${CS}" stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"/>`;   // near ear: its tip folded forward (the bent ear)
    s += `<path d="M${G(2.4, -1.2)} Q${G(4.6, -1.6 - mo * 1.4)} ${G(r + 1.6, -1.2)} Q${G(r + 2.1, -3.2)} ${G(4.6, -4.8 - mo * 1.6)} Q${G(1.6, -5.4)} ${G(1, -3)} Z" fill="${CW}"/>`;   // white muzzle + chin
    s += `<path d="M${G(r + 1.2, 0.2)} L${G(r + 2.4, 0.6)} L${G(r + 1.6, -0.6)} Z" fill="${CP}" stroke="${INK}" stroke-width="${n(lw * 0.7)}"/>`;
    if (mo > 0.1) s += `<path d="M${G(4.6, -2.4)} Q${G(6.4, -3)} ${G(r + 1.6, -2)} Q${G(6.4, -2.6 - mo * 2.4)} ${G(4.6, -2.4)} Z" fill="#3a1820" stroke="${INK}" stroke-width="${n(lw * 0.7)}"/>`;
    const bl = clamp(o.blink ?? 0), ex = 3.2, ey = 2.2;
    if (bl > 0.6) s += ln(`M${G(ex - 1.4, ey)} Q${G(ex, ey - 0.6)} ${G(ex + 1.4, ey)}`, INK, lw);
    else s += `<path d="M${G(ex - 1.5, ey)} Q${G(ex, ey + 1.4 * (1 - bl))} ${G(ex + 1.5, ey + 0.2)} Q${G(ex, ey - 1.0 * (1 - bl))} ${G(ex - 1.5, ey)} Z" fill="${mul("#c8c040", amb)}" stroke="${INK}" stroke-width="${n(lw)}"/><path d="M${G(ex + 0.2, ey + 0.9)} L${G(ex + 0.2, ey - 0.7)}" stroke="#0b0710" stroke-width="${n(0.6 * k)}" stroke-linecap="round"/>` + ell(Number(G(ex + 0.6, ey + 0.5).split(",")[0]), Number(G(ex + 0.6, ey + 0.5).split(",")[1]), 0.3 * k, 0.3 * k, "#ffffff");
    for (const [a, b] of [[[r + 0.6, -0.8], [r + 6, 0.2]], [[r + 0.6, -1.2], [r + 6, -1.8]], [[r + 0.2, -1.4], [r + 5, -3.2]]]) s += ln(`M${G(...a)} L${G(...b)}`, mix(CW, "#ffffff", 0.3), Math.max(0.6, 0.18 * k), `opacity="0.75"`);
    s += ln(`M${G(-r + 0.6, 3)} Q${G(-2, 7.2)} ${G(2.6, 6.8)}`, CL, lw, `opacity="0.55"`);
  }
  // dive: the front half is under the blanket (caller clips); vanish hides from the head back
  return s;
}
