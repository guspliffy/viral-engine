// Legend (The Tiger at the Door, Korea: the brother and sister who became the sun and the moon): the thatched house and
// its paper door (outside and inside), the hill path at dusk, the well and its persimmon tree, the sky and the rope, the
// sorghum field, a modern apartment door; the tiger (in the mother's clothes or not), the mother, the boy, the sister, props.
// Design only. Same conventions as legend.mjs / legend-scotland.mjs: metres, X right, Y up, Z into the picture, P(c, X, Y, Z).
// Every frame: L.resetIds(); KOR.resetIds(); KOR.mood(m); then KOR.defs(), layers, KOR.grade(), KOR.vignette().
// Nothing uses Math.random or a clock: all wobble is seeded, frames render in any order.
// Colour: every set colour is multiplied by the mood's set light, every character colour by its key light; only light
// sources (paper glow, lamp, moon, eyes) keep their own colour. So one mood number re-lights every set and the cast.
//
// API
//   MOOD { dawn: 0, dusk: 1, night: 2, sky: 3, inside: 4, modern: 5 }
//   mood(m) a name or a number (fractions blend neighbours: 1.5 = dusk -> night, 2.5 = night -> dawn sky); mood(a, b, u) blends any two
//   defs(), grade(), vignette(), resetIds(), sil(svg) (flat dark silhouette of anything, e.g. the tiger against the moon)
//   house(c, t, { glow 0..1 (lamp behind the paper), open 0..1 (the two leaves slide apart), inside: svg (drawn in the open doorway),
//                 shadow: null | { kind: "woman" | "tiger", x m, knock 0..1 (arm up), size }, hole 0..1 (finger hole), tear 0..1 (ripped wider),
//                 latch 0..1, lamp 0..1, flicker 0..1, moon: [x, y, r] px | false })
//       -> { back, front, door {x0, y0, x1, y1}, hole {x, y, r}, knock {x, y}, latch {x, y}, lamp {x, y} } (screen px)
//     HOUSE = places + cameras: cam.outsideBack (FRAME 0), outsideClose, outsideWide, insideDoor, insideRoom, insideHole.
//     A camera with inside: true draws the room (HOUSE.in: door wall at Z 6, shadow / hole / latch live on the paper).
//   hills(c, t, { hill 0|1|2.. (a new ridge per number), moon: [x, y, r] | false, sun, lights 0..1 (the house down in the valley) }) -> { back, front, moon }
//     HILLS = places (mother, tiger, basket) + cam.wide, two, face (tiger close), ground (basket + scarf), moon (silhouette against the moon)
//   well(c, t, { door 0..1 (back door of the house bursts open), moon, reflect: ["moon", "branch", { kind: "kids", a 0..1, shock },
//                { kind: "tiger", a 0..1 (leaning in), grin, blink }] (only the cam.down view: looking down into the water) }) -> { back, front, water }
//     WELL = places (well, tree, climb, branch[0..1] seats, door, run) + cam.wide, trunk, top, down (down: true = straight down into the water)
//   sky(c, t, { rope 0..1 (let down from the clouds), to (world Y of its end), sunmoon 0..1 (sun + moon side by side), hills 0..1 }) -> { back, front, rope {x, y0, y1, k} }   SKY cam.rope, wide
//   sorghum(c, t, { red 0..1 (spreads from the fall), sway 0..1, hit 0..1 (stalks bent away from the fall), moon }) -> { back, front }   SORGHUM cam.wide, low; hit
//   hallway(c, t, { slot 0..1 (mail-slot flap lifts), lamp 0..1, phone 0..1 (screen lit), feet 0..1 (two shadows in the light under the door) })
//       -> { back, front (the flap: draw AFTER the paw), slot {x, y, w, h, k (px per cm)}, door }   HALL cam.wide, door, slot
//   pine(c, { X, Z, h, seed, lean }), jar(c, { X, Z, size }), basketProp(c, { X, Z, tipped 0..1, scarf 0|1, cakes 0..5 })
//   tiger(c, st, t) -> { svg, eye, nose, paw (knocking / held-out paw), head, face {x, y, r} (screen px), p, k }
//     st: { X, Y, Z, dir 1 right | -1 left, size 1, pose: "stand4" | "upright" | "climb" | "fall",
//           back 0|1 (seen from behind: FRAME 0; climb is from behind unless back: 0), dress 0..1 (0.3 skirt, 0.6 jacket being pulled on, 1 + head scarf),
//           turn 0..1 (head to camera: back view 0 = back of the scarf .. 1 = profile over the shoulder; front view 0 = profile .. 1 = full face),
//           grin, talk, blink, look, tail 0..1 (how much shows under the hem), flour 0..1 (paws white), knock 0..1 (paw raised to the door),
//           reach 0..1 (paw held out), walk phase (stand4), climbPh phase, torn 0..1 (ragged hem), rot deg, warm 0..1 (door light on it),
//           rim 0..1 (warm edge light), ears 0..1 (ear bumps pushing the head cloth up; the cloth is cream with a plum hem, dark hair at the nape, the bun wrapped in its knot), glint 0..1 (eye glow), tilt deg (head) }
//   paw(x, y, k, { flour 0..1, claws 0..1, rot deg, arm cm (forearm behind the wrist), spread 0..1, t (flour dust falls),
//               root 0|1 (origin = where the forearm starts: a hole, the mail slot) })   k px per cm, origin = the wrist, toes up
//   mother(c, st, t) -> { svg, p, face, mouth, hand, k }
//     st: { X, Y, Z, dir, talk, blink, look, point 0..1 (finger raised: the rule), basket 0..1 (basket on the head), hip 0..1 (basket on the hip),
//           cakes 0..5, give 0..1 (holds a cake out), walk phase, scarf 0|1 (cream head cloth, plum hem), smile, worry, skirt "#hex" (default: the same white as the dress the tiger wears) }
//   boy(c, st, t), sister(c, st, t) -> { svg, p, face, mouth, hand, tip (fingertip), sleeve, k }
//     st: { X, Y, Z, dir, talk, blink, look, shock, sus 0..1 (suspicious), worry, smile, nod deg, poke 0..1 (0..0.35 finger to the lips, then out to the paper),
//           latch 0..1 (hand on the latch), hold 0..1 (hand out, low: a sleeve), reachTo {x, y} px (near hand goes there), climb 0..1 (on the rope),
//           shout 0..1 (face up, mouth wide), sit 0 | 1 floor | 2 on a branch, run phase }
//   rope(x1, y1, x2, y2, k, { rotten 0..1, snap 0..1, at 0..1 (where it breaks), sway, t })   k px per cm
import { W, H, INK, n, lerp, clamp, hash, mix, P, PAL, defs as baseDefs, place, toScreen, limb, eye, headPath, talkMouth } from "./legend.mjs";

const NEAR = 0.3;
const vis = (c, Z) => Z - c.z > NEAR;
const pt = (p) => `${n(p.x)},${n(p.y)}`;
const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const LW = (k) => n(Math.min(3, Math.max(0.7, k * 0.011)));
const blob = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };
const ring = (x, y, r, seed, wob = 0.07, N = 16, sq = 1) => blob(Array.from({ length: N }, (_, i) => { const a = i / N * Math.PI * 2, rr = r * (1 + jit(seed + i, wob)); return { x: x + Math.cos(a) * rr, y: y + Math.sin(a) * rr * sq }; }));
const shp = (d, fill, lw = 1, extra = "") => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${lw}" stroke-linejoin="round" ${extra}/>`;
const flat = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" stroke="none" ${extra}/>`;
const ln = (d, col, w, extra = "") => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const ell = (x, y, rx, ry, fill, extra = "") => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`;
function board(c, X, Y, Z, size = 1) { const p = P(c, X, Y, Z), k = p.s * size; return { p, k, lw: LW(k), x: (x) => p.x + x * k, y: (y) => p.y - y * k, pt: (x, y) => `${n(p.x + x * k)},${n(p.y - y * k)}` }; }
function hd(b, a, seed = 1, amp = 0.012, per = 0.3, close = true) {
  const out = [];
  a.forEach((A, i) => {
    if (!close && i === a.length - 1) { out.push(b.pt(A[0], A[1])); return; }
    const B = a[(i + 1) % a.length], len = Math.hypot(B[0] - A[0], B[1] - A[1]), kk = Math.max(1, Math.round(len / per));
    for (let j = 0; j < kk; j++) { const u = j / kk, id = seed * 131 + i * 17 + j, am = j ? amp : amp * 0.35; out.push(b.pt(lerp(A[0], B[0], u) + jit(id, am), lerp(A[1], B[1], u) + jit(id + 0.5, am))); }
  });
  return "M" + out.join(" L") + (close ? " Z" : "");
}
const rect = (b, x0, y0, x1, y1) => `M${b.pt(x0, y0)} L${b.pt(x1, y0)} L${b.pt(x1, y1)} L${b.pt(x0, y1)} Z`;
const wline = (y, seed, amp = 14, step = 120) => Array.from({ length: Math.ceil((W + 80) / step) + 1 }, (_, i) => ({ x: -40 + i * step, y: y + jit(seed * 37 + i, amp) }));
const band = (a, fill, extra = "") => `<path d="M-40,${H + 40} L${a.map(pt).join(" L")} L${W + 40},${H + 40} Z" fill="${fill}" ${extra}/>`;
function lightBlobs(x, y, radii, col, alphas, seed, sq = 1) { return radii.map((r, j) => flat(ring(x, y, r, seed + j * 31, 0.08, 18, sq), col, `opacity="${n(alphas[j])}" style="mix-blend-mode:screen"`)).join(""); }
// Catmull-Rom through [x, y] points
function spline(a, closed = true) {
  const N = a.length, g = (i) => closed ? a[(i + N) % N] : a[Math.max(0, Math.min(N - 1, i))];
  let d = `M${n(a[0][0])},${n(a[0][1])}`;
  for (let i = 0; i < (closed ? N : N - 1); i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); d += ` C${n(p1[0] + (p2[0] - p0[0]) / 6)},${n(p1[1] + (p2[1] - p0[1]) / 6)} ${n(p2[0] - (p3[0] - p1[0]) / 6)},${n(p2[1] - (p3[1] - p1[1]) / 6)} ${n(p2[0])},${n(p2[1])}`; }
  return d + (closed ? " Z" : "");
}
// a point on the open Catmull-Rom curve through a, u 0..1
function crPt(a, u) {
  const N = a.length - 1, f = clamp(u) * N, i = Math.min(N - 1, Math.floor(f)), v = f - i, g = (j) => a[Math.max(0, Math.min(N, j))], p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
  return [0, 1].map((q) => 0.5 * (2 * p1[q] + (p2[q] - p0[q]) * v + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * v * v + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * v * v * v));
}
// a ribbon along centre points with a width at each
function ribbon(cs, ws) {
  const A = [], B = [];
  cs.forEach((p, i) => { const a = cs[Math.max(0, i - 1)], b = cs[Math.min(cs.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, w = ws[i] / 2; A.push([p[0] - dy / l * w, p[1] + dx / l * w]); B.push([p[0] + dy / l * w, p[1] - dx / l * w]); });
  return spline([...A, ...B.reverse()], true);
}
// a point and unit direction at fraction u along a polyline
function along(J, u) {
  const L = J.slice(1).map((q, i) => Math.hypot(q[0] - J[i][0], q[1] - J[i][1])), tot = L.reduce((a, b) => a + b, 0) || 1;
  let d = clamp(u) * tot, i = 0; while (i < L.length - 1 && d > L[i]) { d -= L[i]; i++; }
  const f = d / (L[i] || 1), dx = (J[i + 1][0] - J[i][0]) / (L[i] || 1), dy = (J[i + 1][1] - J[i][1]) / (L[i] || 1);
  return [lerp(J[i][0], J[i + 1][0], f), lerp(J[i][1], J[i + 1][1], f), dx, dy];
}
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mul = (a, b) => { const A = hex(a), B = hex(b); return "#" + A.map((v, i) => Math.round(v * B[i] / 255).toString(16).padStart(2, "0")).join(""); };

// ---------------------------------------------------------------- colour: one mood (a name, a number, or two names and a fraction)
export const MOOD = { dawn: 0, dusk: 1, night: 2, sky: 3, inside: 4, modern: 5 };
const MD = [   // sky top -> horizon, far hills, the light on sets and on the cast, grade tint, vignette
  { sky: ["#3a4686", "#8c8cc0", "#f0b4a6", "#ffdfae"], hill: ["#9aa0c4", "#6e7aa2", "#4c5a80"], cloud: "#f6c8b4", light: "#ffeadc", set: "#ecd6cc", tint: "#fff1e4", vig: "#241a3a", fog: "#ffe0c8", sil: "#2a2444", star: 0, moon: 0, sun: 1, dark: 0.3 },
  { sky: ["#2a2362", "#6c4088", "#d4627a", "#ff9c5c"], hill: ["#7a4a84", "#553a74", "#352858"], cloud: "#b0507c", light: "#f6bc9e", set: "#c68c8e", tint: "#ffd9c6", vig: "#160c2a", fog: "#ff9a78", sil: "#1c1230", star: 0.25, moon: 0, sun: 1, dark: 0.6 },
  { sky: ["#060a22", "#0c1a46", "#183064", "#2a4a7e"], hill: ["#1a2a56", "#11203f", "#0a1430"], cloud: "#1e3866", light: "#b2c0f2", set: "#5868a2", tint: "#ccd6ff", vig: "#02040f", fog: "#8fb0e0", sil: "#060918", star: 1, moon: 1, sun: 0, dark: 1 },
  { sky: ["#22307a", "#5868b4", "#f2aa94", "#ffe2a4"], hill: ["#7f8cc0", "#56689a", "#3a4a78"], cloud: "#f8dccc", light: "#fff2e2", set: "#f0dcd2", tint: "#fff4e6", vig: "#1a1840", fog: "#ffe6cc", sil: "#262a50", star: 0.15, moon: 0, sun: 0, dark: 0.15 },
  { sky: ["#060a22", "#0c1a46", "#183064", "#2a4a7e"], hill: ["#1a2a56", "#11203f", "#0a1430"], cloud: "#1e3866", light: "#ffd6a6", set: "#e0a468", tint: "#ffe6c6", vig: "#1a0a06", fog: "#8fb0e0", sil: "#1a1030", star: 1, moon: 1, sun: 0, dark: 0.9 },
  { sky: ["#0a0c1e", "#141a36", "#20284a", "#2c3458"], hill: ["#1a2a56", "#11203f", "#0a1430"], cloud: "#1e3866", light: "#ffdcb6", set: "#d0b094", tint: "#ffe8d2", vig: "#0c080e", fog: "#8fb0e0", sil: "#0c0a14", star: 0.4, moon: 0, sun: 0, dark: 0.8 },
];
export const M = {};
let UID = 0;
export function resetIds() { UID = 0; }
const mixV = (a, b, u) => Array.isArray(a) ? a.map((x, i) => mixV(x, b[i], u)) : typeof a === "number" ? lerp(a, b, u) : mix(a, b, u);
export function mood(m = 2, to = null, u = 0) {
  const ix = (v) => Math.max(0, Math.min(5, typeof v === "string" ? MOOD[v] : v));
  let a = ix(m), b, f;
  if (to != null) { b = ix(to); f = clamp(u); } else { f = a - Math.floor(a); a = Math.floor(a); b = Math.min(5, a + 1); }
  for (const k in MD[0]) M[k] = mixV(MD[a][k], MD[b][k], f);
  PAL.kor = { sky: [M.sky[0], M.sky[1], M.sky[2], M.sky[3], M.sky[3]], fog: M.hill[1], fogC: M.fog, hills: [M.hill[0], M.hill[1]], pag: [M.hill[1], M.hill[2]], moon: false, stars: false };
  return M;
}
mood(2);
const FIRE = "#ffb054", FIREL = "#ffe9a8", WARM = "#ffd09a", MOONC = "#fff4da";
const S_ = (col) => mul(col, M.set);
const T_ = (col, warm = 0) => mul(col, warm > 0 ? mix(M.light, WARM, warm) : M.light);
const W_ = (col, warm = 0) => mix(T_(col, warm), col, 0.5);   // white cloth keeps more of itself: it must never read as skin at dusk
export function defs() {
  const sc = hex(M.sil).map((v) => n(v / 255 * 100) / 100);
  return baseDefs("kor") + `<defs>
  <radialGradient id="vgq" cx="0.5" cy="0.5" r="0.8"><stop offset="0.5" stop-color="${M.vig}" stop-opacity="0"/><stop offset="1" stop-color="${M.vig}" stop-opacity="0.6"/></radialGradient>
  <radialGradient id="softq"><stop offset="0" stop-color="#05040c" stop-opacity="0.55"/><stop offset="1" stop-color="#05040c" stop-opacity="0"/></radialGradient>
  <filter id="silq" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 ${sc[0]} 0 0 0 0 ${sc[1]} 0 0 0 0 ${sc[2]} 0 0 0 1 0"/></filter>
</defs>`;
}
export const grade = () => `<rect width="${W}" height="${H}" fill="${mix("#ffffff", M.tint, 0.4)}" style="mix-blend-mode:multiply"/>`;
export const vignette = () => `<rect width="${W}" height="${H}" fill="url(#vgq)"/>`;
export const sil = (svg) => `<g filter="url(#silq)">${svg}</g>`;
const shadow = (p, w) => `<ellipse cx="${n(p.x)}" cy="${n(p.y)}" rx="${n(w * p.s)}" ry="${n(w * 0.2 * p.s)}" fill="url(#softq)"/>`;

// ---------------------------------------------------------------- painted sky, far ridges, small set pieces
const GC = { yard: "#8f7c5e", yardD: "#6a5c48", path: "#bca680", clay: "#dcc6a0", clayS: "#b89e78", wood: "#6c4830", woodD: "#3e2a1e", woodL: "#9a6c44", thatch: "#cfae62", thatchS: "#967a3e", thatchL: "#ecd08a",
  stone: ["#8a8a92", "#a09c98", "#77787f", "#b0aaa2"], jar: "#5e3828", jarL: "#a06e4a", grass: "#9a9456", grassD: "#5a6040", grassL: "#c4b870", pine: "#3c6648", pineL: "#6a9a62", bark: "#a85a3c",
  paperWall: "#ecd8ac", floor: "#c89a52", floorD: "#a67a3c", water: "#0c1a3c" };
function skyBack(c, t, o = {}) {
  const hy = o.hy ?? P(c, 0, 0, 4000).y;
  let s = `<rect width="${W}" height="${H}" fill="${M.sky[0]}"/>`, moon = null;
  [0.3, 0.58, 0.82].forEach((f, i) => { s += band(wline(hy * f, 11 + i, 18, 150), M.sky[i + 1]); });
  if (M.star > 0.02) for (let i = 0; i < 80; i++) { const x = hash(i * 3.1) * W, y = hash(i * 7.7 + 2) * hy * 0.92, tw = 0.55 + 0.45 * Math.sin(t * (1 + hash(i) * 2) + i); s += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(1 + hash(i + 0.4) * 1.9)}" fill="#e6eeff" opacity="${n(tw * (0.4 + 0.6 * hash(i + 9)) * M.star)}"/>`; }
  if (M.sun > 0.02 && o.sun !== false) { const [x, y, r] = o.sun || [W * 0.27, hy - 10, 120]; s += lightBlobs(x, y, [r * 4.2, r * 2.6, r * 1.6], M.sky[3], [0.16 * M.sun, 0.22 * M.sun, 0.3 * M.sun], 7) + flat(ring(x, y, r, 3, 0.015, 24), mix(M.sky[3], "#fff4d0", 0.7), `opacity="${n(M.sun)}"`); }
  if (M.moon > 0.02 && o.moon !== false) {
    const [x, y, r] = o.moon || [800, Math.max(150, hy * 0.26), 96]; moon = { x, y, r };
    s += `<g opacity="${n(M.moon)}">` + flat(ring(x, y, r * 2.9, 5, 0.06), MOONC, `opacity="0.07"`) + flat(ring(x, y, r * 1.75, 9, 0.06), MOONC, `opacity="0.13"`) + flat(ring(x, y, r, 3, 0.012, 24), MOONC) +
      flat(ring(x - r * 0.3, y - r * 0.2, r * 0.22, 4, 0.1, 10), "#e9dcc0") + flat(ring(x + r * 0.25, y + r * 0.3, r * 0.15, 6, 0.1, 10), "#e9dcc0") + flat(ring(x + r * 0.32, y - r * 0.42, r * 0.1, 8, 0.1, 8), "#e9dcc0") + `</g>`;
  }
  [[0.2, 0.5, 260], [0.72, 0.68, 340], [0.45, 0.22, 210]].forEach(([fx, fy, r], i) => { s += flat(ring(((fx * W + t * 4 * (i + 1)) % (W + 600)) - 100, hy * fy, r, 20 + i, 0.14, 14, 0.12), M.cloud, `opacity="0.55"`); });
  return { svg: s, hy, moon };
}
const ridge = (x, seed, amp) => amp * (0.5 + 0.3 * Math.sin(x * 0.004 + seed) + 0.2 * Math.sin(x * 0.011 + seed * 2.3) + 0.07 * Math.sin(x * 0.037 + seed * 5));
function ridgeD(c, base, seed, amp, par) {
  let d = `M-40,${H + 40} L-40,${n(base)}`;
  for (let x = -40; x <= W + 40; x += 36) d += ` L${x},${n(base - ridge(x + c.x * par, seed, amp) + jit(seed * 91 + x, 3))}`;
  return d + ` L${W + 40},${H + 40} Z`;
}
const mistBand = (y, a = 0.1, seed = 41) => lightBlobs(W / 2, y, [680, 460], M.fog, [a, a * 1.3], seed, 0.08);
const tuft = (x, y, r, seed, col) => [0, 1, 2, 3, 4].map((i) => ln(`M${n(x + (i - 2) * r * 0.16)},${n(y)} Q${n(x + (i - 2) * r * 0.3)},${n(y - r * 0.6)} ${n(x + (i - 2) * r * 0.55 + jit(seed + i, r * 0.2))},${n(y - r * (0.7 + hash(seed + i * 3) * 0.5))}`, col, Math.max(1.4, r * 0.07))).join("");
// a bent Korean red pine: flat cloud-shaped needle clumps on a leaning trunk
export function pine(c, o = {}) {
  const Z = o.Z ?? 9; if (!vis(c, Z)) return "";
  const b = board(c, o.X ?? 0, o.Y ?? 0, Z), h = o.h ?? 4.5, sd = o.seed ?? 1, le = o.lean ?? 0.5, dk = o.dark;
  const tx = (u) => le * h * 0.22 * Math.sin(u * 2.4 + 0.3) * (0.4 + u), tr = [0, 0.25, 0.5, 0.75, 1].map((u) => [b.x(tx(u)), b.y(u * h)]);
  const bark = dk ? M.hill[2] : S_(GC.bark), nd = dk ? M.hill[2] : S_(GC.pine), ndL = dk ? M.hill[1] : S_(GC.pineL);
  let s = `<path d="${ribbon(tr, [0.34, 0.26, 0.2, 0.15, 0.09].map((w) => w * b.k * h / 4.5))}" fill="${bark}" stroke="${dk ? "none" : INK}" stroke-width="${b.lw}"/>`;
  [[0, 1.02, 1], [-0.24, 0.84, 0.8], [0.22, 0.78, 0.85], [-0.08, 0.66, 0.6], [0.3, 0.58, 0.55]].forEach(([dx, u, r], i) => {
    const cx = b.x(tx(Math.min(1, u)) + dx * h * (le < 0 ? -1 : 1)), cy = b.y(u * h), rr = r * h * 0.24 * b.k;
    s += ln(`M${n(b.x(tx(u * 0.9)))},${n(b.y(u * h * 0.9))} L${n(cx)},${n(cy + rr * 0.2)}`, bark, Math.max(1.5, 0.06 * b.k)) + flat(ring(cx, cy, rr, sd * 5 + i, 0.16, 12, 0.42), nd) + (dk ? "" : flat(ring(cx - rr * 0.1, cy - rr * 0.14, rr * 0.7, sd * 7 + i, 0.16, 10, 0.3), ndL, `opacity="0.7"`));
  });
  return s;
}
// an onggi jar (the dark brown storage jars beside every old Korean house)
export function jar(c, o = {}) {
  const Z = o.Z ?? 6; if (!vis(c, Z)) return "";
  const b = board(c, o.X ?? 0, 0, Z, o.size ?? 1), J = (x, y) => [b.x(x), b.y(y)], col = S_(GC.jar);
  return ell(b.p.x, b.p.y, b.k * 0.36, b.k * 0.06, "url(#softq)") + shp(spline([J(-0.17, 0), J(-0.3, 0.2), J(-0.33, 0.45), J(-0.24, 0.66), J(-0.16, 0.72), J(0.16, 0.72), J(0.24, 0.66), J(0.33, 0.45), J(0.3, 0.2), J(0.17, 0)]), col, b.lw) +
    shp(spline([J(-0.2, 0.71), J(-0.21, 0.77), J(0, 0.83), J(0.21, 0.77), J(0.2, 0.71), J(0, 0.74)]), mix(col, "#000000", 0.25), b.lw) + ln(`M${pt({ x: b.x(-0.24), y: b.y(0.5) })} Q${pt({ x: b.x(-0.27), y: b.y(0.36) })} ${pt({ x: b.x(-0.22), y: b.y(0.2) })}`, S_(GC.jarL), Math.max(1.5, b.k * 0.03), `opacity="0.8"`);
}
// a far thatched house as one small piece: the back of the house by the well, the lights down in the valley
function smallHouse(c, o = {}) {
  const Z = o.Z ?? 12; if (!vis(c, Z)) return "";
  const b = board(c, o.X ?? 0, 0, Z), w = o.w ?? 5.6, gl = (o.glow ?? 1) * M.dark, op = clamp(o.door ?? 0), dx = o.doorX ?? 0.9;
  let s = shp(spline([[b.x(-w / 2 - 0.5), b.y(1.95)], [b.x(-w / 2 - 0.2), b.y(2.5)], [b.x(-w * 0.28), b.y(3.25)], [b.x(0), b.y(3.4)], [b.x(w * 0.28), b.y(3.25)], [b.x(w / 2 + 0.2), b.y(2.5)], [b.x(w / 2 + 0.5), b.y(1.95)], [b.x(0), b.y(1.86)]]), S_(GC.thatch), b.lw) +
    flat(spline([[b.x(-w * 0.3), b.y(3.0)], [b.x(0), b.y(3.32)], [b.x(w * 0.25), b.y(3.1)], [b.x(0), b.y(2.9)]]), S_(GC.thatchL), `opacity="0.7"`);
  for (let i = 0; i < 9; i++) { const x = lerp(-w / 2, w / 2, i / 8); s += ln(`M${b.pt(x * 0.62, 3.3 - Math.abs(x) * 0.06)} L${b.pt(x * 1.1, 1.95)}`, S_(GC.thatchS), b.lw, `opacity="0.7"`); }
  s += shp(rect(b, -w / 2, 0, w / 2, 2.0), S_(GC.clay), b.lw) + flat(rect(b, -w / 2, 0, w / 2, 0.3), S_(GC.stone[2])) + flat(rect(b, -w / 2 - 0.3, 1.78, w / 2 + 0.3, 2.0), "#04050c", `opacity="0.45"`);
  [-w / 2, -w / 6, w / 6, w / 2 - 0.12].forEach((x) => { s += flat(rect(b, x, 0.3, x + 0.12, 2.0), S_(GC.wood)); });
  s += shp(rect(b, -w * 0.36, 1.0, -w * 0.36 + 0.5, 1.45), mix(S_("#d9ccae"), "#ffd27a", gl), b.lw) + lightBlobs(b.x(-w * 0.36 + 0.25), b.y(1.2), [b.k * 0.7], FIRE, [0.14 * gl], 71);
  // the door: a plank leaf that swings out (the back door), warm room behind it
  const lw = 0.8 * Math.cos(op * 1.4);
  s += shp(rect(b, dx, 0.3, dx + 0.8, 1.75), mix(S_(GC.woodD), FIRE, op * 0.9), b.lw) + (op > 0.02 ? lightBlobs(b.x(dx + 0.4), b.y(0.9), [b.k * 1.6, b.k * 0.9], FIRE, [0.16 * op, 0.25 * op], 73) + flat(`M${b.pt(dx, 0.3)} L${b.pt(dx + 0.8, 0.3)} L${b.pt(dx + 1.9, -1.6)} L${b.pt(dx - 1.1, -1.6)} Z`, FIRE, `opacity="${n(0.2 * op)}" style="mix-blend-mode:screen"`) : "") +
    shp(`M${b.pt(dx, 0.3)} L${b.pt(dx + lw, 0.3 - op * 0.08)} L${b.pt(dx + lw, 1.75 + op * 0.05)} L${b.pt(dx, 1.75)} Z`, S_(GC.wood), b.lw);
  return s;
}

// ---------------------------------------------------------------- the thatched house (choga) and its paper door
// Outside: the front wall is a board at Z = HOUSE.z, the door in its middle bay; the eave hangs 0.7 m toward the camera.
// Inside (a camera with inside: true): the same door seen from the room, in the room's own metres (HOUSE.in).
export const HOUSE = { z: 7, x0: -3.3, x1: 3.3, base: 0.3, wallH: 2.2, door: { x0: -0.74, x1: 0.74, y0: 0.3, y1: 1.94 }, stand: { X: -0.1, Z: 6.3 }, step: { X: 0, Z: 6.3 },
  in: { z: 6, door: { x0: 0.55, x1: 1.95, y0: 0.1, y1: 1.74 }, hole: { X: 0.92, Y: 1.1 }, latch: { X: 1.25, Y: 0.95 }, lamp: { X: -0.5, Z: 5.3 }, boy: { X: 0.32, Z: 5.05 }, sister: { X: -0.12, Z: 5.0 }, atDoor: { X: 0.46, Z: 5.82 } },
  cam: { outsideBack: { x: 0.05, y: 1.0, z: 4.2, h0: 1130 }, outsideClose: { x: 0.2, y: 1.45, z: 5.05, h0: 900 }, outsideWide: { x: 0, y: 1.5, z: -1.6, h0: 1180 },
    insideDoor: { inside: true, x: 1.25, y: 0.95, z: 3.5, h0: 1040 }, insideRoom: { inside: true, x: 0.42, y: 0.8, z: 1.9, h0: 1150 }, insideHole: { inside: true, x: 0.98, y: 1.1, z: 5.45, h0: 960 } } };
// tti-sal lattice: upright bars and three belts of cross bars
function lattice(b, xa, xb, y0, y1, col, w) {
  let d = "";
  for (let i = 1; i < 5; i++) { const x = lerp(xa, xb, i / 5); d += `M${b.pt(x, y0)} L${b.pt(x, y1)} `; }
  [0.09, 0.14, 0.19, 0.45, 0.5, 0.55, 0.81, 0.86, 0.91].forEach((f) => { const y = lerp(y0, y1, f); d += `M${b.pt(xa, y)} L${b.pt(xb, y)} `; });
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}"/>`;
}
export function house(c, t = 0, o = {}) { return c.inside ? houseIn(c, t, o) : houseOut(c, t, o); }
function houseOut(c, t, o) {
  const K = HOUSE, D = K.door, dk = M.dark, gl = clamp(o.glow ?? 1) * (1 + 0.03 * Math.sin(t * 9) + 0.025 * Math.sin(t * 14.3 + 1)), op = clamp(o.open ?? 0);
  const sk = skyBack(c, t, { moon: o.moon ?? [880, 130, 80] }), gy = P(c, 0, 0, 60).y;
  let s = sk.svg + flat(ridgeD(c, gy + 6, 4, 230, 3), M.hill[0]) + flat(ridgeD(c, gy + 10, 9, 140, 7), M.hill[1]) + mistBand(gy, 0.08);
  s += `<rect x="-40" y="${n(gy)}" width="${W + 80}" height="${n(H - gy + 40)}" fill="${S_(GC.yard)}"/>`;
  const b = board(c, 0, 0, K.z), dcx = (D.x0 + D.x1) / 2;
  const warm = (col, x, y, amt = 0.4) => mix(col, FIRE, gl * dk * amt * clamp(1 - Math.hypot(x - dcx, (y - 1.0) * 0.8) / 1.9));
  // a low stone yard wall and the jars behind / beside the house
  const wb = board(c, 0, 0, K.z + 1.5);
  s += shp(rect(wb, -14, 0, 14, 1.05), S_(GC.stone[2]), wb.lw) + flat(rect(wb, -14, 1.05, 14, 1.22), S_(GC.thatchS));
  for (let i = 0; i < 60; i++) { const x = -13 + hash(i * 1.7) * 26, y = 0.1 + hash(i * 3.1) * 0.8; s += ell(wb.x(x), wb.y(y), wb.k * (0.1 + hash(i) * 0.08), wb.k * 0.07, S_(GC.stone[i % 4]), `opacity="0.8"`); }
  // the roof: its face only shows from far or high; from the yard you see the thick eave and the dark under it
  const eb = board(c, 0, 0, Math.max(K.z - 0.7, c.z + NEAR + 0.05)), rb = board(c, 0, 0, K.z + 2.0), eT = 2.44, eB = 2.06, xa = K.x0 - 0.75, xb = K.x1 + 0.75;
  if (rb.y(3.4) < eb.y(eT) - 8) {
    const rf = [[eb.x(xa), eb.y(eT - 0.16)], [rb.x(xa + 1.0), rb.y(2.9)], [rb.x(xa + 2.2), rb.y(3.36)], [rb.x(0), rb.y(3.46)], [rb.x(xb - 2.2), rb.y(3.36)], [rb.x(xb - 1.0), rb.y(2.9)], [eb.x(xb), eb.y(eT - 0.16)]];
    s += shp(spline(rf, false) + " Z", S_(GC.thatch), b.lw * 1.2) + flat(spline([[rb.x(xa + 1.6), rb.y(3.1)], [rb.x(0), rb.y(3.4)], [rb.x(xb - 2.4), rb.y(3.24)], [rb.x(0), rb.y(3.05)]]), S_(GC.thatchL), `opacity="0.7"`);
    for (let i = 0; i < 11; i++) { const u = i / 10, x = lerp(xa + 0.2, xb - 0.2, u); s += ln(`M${n(rb.x(x * 0.62))},${n(rb.y(3.42 - Math.abs(x) * 0.07))} L${n(eb.x(x))},${n(eb.y(eT - 0.05))}`, S_(GC.thatchS), b.lw * 1.1, `opacity="0.75"`); }
    [0.35, 0.68].forEach((f) => { s += ln(spline([[lerp(eb.x(xa), rb.x(xa + 1.5), f), lerp(eb.y(eT), rb.y(3.2), f)], [lerp(eb.x(0), rb.x(0), f), lerp(eb.y(eT), rb.y(3.46), f) - 4], [lerp(eb.x(xb), rb.x(xb - 1.5), f), lerp(eb.y(eT), rb.y(3.2), f)]], false), S_(GC.thatchS), b.lw * 1.1, `opacity="0.75"`); });
    [[-1.7, 0.5, 0.2], [-1.3, 0.62, 0.15]].forEach(([x, f, r], i) => { s += shp(ring(lerp(eb.x(x), rb.x(x * 0.7), f), lerp(eb.y(eT), rb.y(3.4), f), r * eb.k, 60 + i, 0.06, 12, 0.85), S_("#e9ecd6"), b.lw); });
  }
  if (b.y(K.wallH) > eb.y(eB)) {   // the underside of the eave, rafter ends
    s += flat(`M${eb.pt(xa, eB)} L${eb.pt(xb, eB)} L${b.pt(K.x1 + 0.1, K.wallH)} L${b.pt(K.x0 - 0.1, K.wallH)} Z`, S_("#2a1e1a"));
    for (let i = 0; i <= 16; i++) { const x = lerp(K.x0, K.x1, i / 16); s += ln(`M${b.pt(x, K.wallH)} L${eb.pt(x * 1.06, eB + 0.02)}`, warm(S_(GC.wood), x, 2.1, 0.35), Math.max(2, b.k * 0.05)); }
  }
  // the wall: stone footing, clay panels, posts and beams
  let x = K.x0 - 0.12, i = 0;
  while (x < K.x1 + 0.1) { const w = 0.3 + hash(i * 3.3) * 0.34, x2 = Math.min(K.x1 + 0.12, x + w); s += shp(hd(b, [[x + 0.01, 0], [x2 - 0.01, 0], [x2 - 0.02, K.base], [x + 0.02, K.base]], 40 + i, 0.014, 0.2), warm(S_(GC.stone[i % 4]), (x + x2) / 2, 0.2), b.lw * 0.9); x = x2; i++; }
  [[K.x0, -1.3, K.base, K.wallH], [-1.3, D.x0 - 0.1, K.base, K.wallH], [D.x1 + 0.1, 1.3, K.base, K.wallH], [D.x0 - 0.1, D.x1 + 0.1, D.y1 + 0.1, K.wallH], [1.3, K.x1, K.base, K.wallH]].forEach(([x0, x1, y0, y1], j) => { s += shp(hd(b, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 20 + j, 0.008, 0.6), warm(S_(GC.clay), (x0 + x1) / 2, (y0 + y1) / 2), b.lw); });
  for (let j = 0; j < 22; j++) { const px = lerp(K.x0 + 0.2, K.x1 - 0.2, hash(j * 2.3)), py = lerp(K.base + 0.2, K.wallH - 0.2, hash(j * 5.1)); if (px > D.x0 - 0.15 && px < D.x1 + 0.15 && py < D.y1 + 0.15) continue; s += ln(`M${b.pt(px, py)} l${n(jit(j, 9))},${n(5 + hash(j) * 8)}`, S_(GC.clayS), b.lw, `opacity="0.7"`); }
  const wd = (x0, y0, x1, y1, j) => shp(hd(b, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 30 + j, 0.006, 0.7), warm(S_(GC.wood), (x0 + x1) / 2, (y0 + y1) / 2, 0.5), b.lw);
  s += wd(K.x0 - 0.08, K.wallH - 0.14, K.x1 + 0.08, K.wallH, 0) + wd(K.x0 - 0.08, K.base, K.x1 + 0.08, K.base + 0.09, 1);
  [K.x0 - 0.07, -1.37, 1.23, K.x1 - 0.07].forEach((px, j) => { s += wd(px, K.base, px + 0.14, K.wallH, 2 + j); });
  // a small paper window (left bay), the kitchen's plank door and firewood (right bay)
  s += shp(rect(b, -2.62, 1.05, -1.92, 1.62), mix(S_("#d9ccae"), "#ffd27a", clamp(gl * 0.55 * dk)), b.lw * 1.3) + lattice(b, -2.62, -1.92, 1.05, 1.62, S_(GC.woodD), b.lw * 1.2) + lightBlobs(b.x(-2.27), b.y(1.33), [b.k * 0.6], FIRE, [0.09 * gl * dk], 45);
  s += shp(rect(b, 1.85, K.base, 2.7, 1.8), S_(GC.woodD), b.lw * 1.2) + ln(`M${b.pt(2.13, K.base)} L${b.pt(2.13, 1.8)} M${b.pt(2.42, K.base)} L${b.pt(2.42, 1.8)}`, S_(GC.wood), b.lw * 1.2) + `<circle cx="${n(b.x(2.56))}" cy="${n(b.y(1.05))}" r="${n(b.k * 0.035)}" fill="none" stroke="${S_("#b8b0a0")}" stroke-width="${b.lw * 1.4}"/>`;
  for (let r = 0; r < 4; r++) for (let j = 0; j < 5 - r; j++) { const fx = 2.86 + r * 0.05 + j * 0.13; s += `<circle cx="${n(b.x(fx))}" cy="${n(b.y(0.07 + r * 0.115))}" r="${n(b.k * 0.06)}" fill="${S_(hash(r * 7 + j) > 0.5 ? GC.woodL : GC.wood)}" stroke="${INK}" stroke-width="${b.lw * 0.8}"/>`; }
  // the door: frame, the lit paper, two lattice leaves that slide apart
  s += wd(D.x0 - 0.12, K.base, D.x0, D.y1 + 0.12, 8) + wd(D.x1, K.base, D.x1 + 0.12, D.y1 + 0.12, 9) + wd(D.x0 - 0.16, D.y1, D.x1 + 0.16, D.y1 + 0.12, 10);
  const id = `kd${UID++}`, hole = rect(b, D.x0, D.y0, D.x1, D.y1), paper = mix(S_("#d9ccae"), "#ffd27a", clamp(gl * (0.35 + 0.65 * dk))), sh = op * (D.x1 - dcx) * 0.94, wcol = S_(GC.woodD);
  const leaf = (x0, x1, dx) => `<g transform="translate(${n(dx * b.k)},0)">` + flat(rect(b, x0, D.y0, x1, D.y1), paper) + lightBlobs(b.x(dcx - 0.3), b.y(0.85), [b.k * 0.95, b.k * 0.6, b.k * 0.34], FIREL, [0.22 * gl, 0.3 * gl, 0.4 * gl], 51) +
    lattice(b, x0, x1, D.y0, D.y1, wcol, Math.max(1.6, b.k * 0.016)) + `<path d="${rect(b, x0 + 0.025, D.y0 + 0.025, x1 - 0.025, D.y1 - 0.025)}" fill="none" stroke="${wcol}" stroke-width="${n(b.k * 0.05)}"/>` +
    `<circle cx="${n(b.x(x0 === D.x0 ? x1 - 0.1 : x0 + 0.1))}" cy="${n(b.y(1.08))}" r="${n(b.k * 0.03)}" fill="none" stroke="${S_("#c8c0b0")}" stroke-width="${n(b.lw * 1.5)}"/></g>`;
  let room = `<path d="${hole}" fill="${mix("#2a1410", "#e8963c", clamp(gl + 0.25))}"/>` + lightBlobs(b.x(dcx - 0.25), b.y(0.8), [b.k * 0.9, b.k * 0.5], FIREL, [0.3 * gl, 0.45 * gl], 53) + (o.inside || "");
  s += `<clipPath id="${id}"><path d="${hole}"/></clipPath><clipPath id="${id}l"><path d="${rect(b, D.x0, D.y0, dcx - sh, D.y1)}"/></clipPath><clipPath id="${id}r"><path d="${rect(b, dcx + sh, D.y0, D.x1, D.y1)}"/></clipPath>` +
    (op > 0.01 ? `<g clip-path="url(#${id})">${room}</g>` : "") + `<g clip-path="url(#${id}l)">${leaf(D.x0, dcx, -sh / 1)}</g><g clip-path="url(#${id}r)">${leaf(dcx, D.x1, sh)}</g>` + ln(hole, INK, b.lw * 1.4);
  s += lightBlobs(b.x(dcx), b.y(1.1), [b.k * 2.4, b.k * 1.5], FIRE, [0.06 * gl * dk, 0.09 * gl * dk], 55);
  s += flat(rect(b, K.x0 - 0.4, K.wallH - 0.22, K.x1 + 0.4, K.wallH), "#04050c", `opacity="0.4"`);
  // the thatch eave: a thick shaggy edge, a straw rope along it
  const ez = []; for (let j = 0; j <= 230; j++) { const u = j / 230, ex = lerp(xb, xa, u); ez.push(eb.pt(ex, eB + (j % 2 ? 0.014 : -0.008) + jit(j * 3.7, 0.009) + 0.12 * Math.pow(Math.abs(u - 0.5) * 2, 6))); }
  const eave = `M${eb.pt(xa, eB + 0.14)} Q${eb.pt(xa + 0.1, eT)} ${eb.pt(xa + 0.9, eT)} L${eb.pt(xb - 0.9, eT)} Q${eb.pt(xb - 0.1, eT)} ${eb.pt(xb, eB + 0.14)} L${ez.join(" L")} Z`;
  s += shp(eave, S_(GC.thatch), b.lw * 1.3) + flat(`M${eb.pt(xa + 0.5, eT - 0.03)} L${eb.pt(xb - 0.5, eT - 0.03)} L${eb.pt(xb - 0.3, eT - 0.14)} L${eb.pt(xa + 0.3, eT - 0.14)} Z`, S_(GC.thatchL), `opacity="0.75"`);
  for (let j = 0; j < 110; j++) { const ex = lerp(xa + 0.1, xb - 0.1, hash(j * 1.9)), ey = lerp(eB + 0.02, eT - 0.04, hash(j * 4.3 + 1)); s += ln(`M${eb.pt(ex, ey)} L${eb.pt(ex + jit(j, 0.03), ey - 0.09 - hash(j) * 0.07)}`, hash(j + 3) > 0.5 ? S_(GC.thatchL) : S_(GC.thatchS), eb.lw, `opacity="0.75"`); }
  s += ln(`M${eb.pt(xa + 0.2, eT - 0.2)} L${eb.pt(xb - 0.2, eT - 0.2)}`, S_(GC.thatchS), eb.lw * 2.2) + ln(`M${eb.pt(xa + 0.2, eT - 0.2)} L${eb.pt(xb - 0.2, eT - 0.2)}`, S_(GC.thatchL), eb.lw, `stroke-dasharray="${n(eb.k * 0.04)} ${n(eb.k * 0.05)}"`);
  s += flat(`M${eb.pt(xa, eB + 0.04)} L${eb.pt(xb, eB + 0.04)} L${eb.pt(xb, eB + 0.2)} L${eb.pt(xa, eB + 0.2)} Z`, "#04050c", `opacity="0.22"`);
  // the narrow wooden porch, the step stone with the children's shoes, the lit ground
  const gp = (X, Y, Z) => pt(P(c, X, Y, Math.max(Z, c.z + NEAR + 0.05))), pz = K.z - 0.5, sz = pz - 0.42;
  s += `<path d="M${gp(D.x0, 0, K.z)} L${gp(D.x1, 0, K.z)} L${gp(D.x1 + 2.4, 0, K.z - 5)} L${gp(D.x0 - 2.4, 0, K.z - 5)} Z" fill="${FIRE}" opacity="${n(0.2 * gl * dk)}" style="mix-blend-mode:screen"/><path d="M${gp(D.x0 + 0.1, 0, K.z)} L${gp(D.x1 - 0.1, 0, K.z)} L${gp(D.x1 + 0.9, 0, K.z - 3.2)} L${gp(D.x0 - 0.9, 0, K.z - 3.2)} Z" fill="${FIREL}" opacity="${n(0.16 * gl * dk)}" style="mix-blend-mode:screen"/>`;
  if (vis(c, pz)) {
    s += shp(`M${gp(-1.36, K.base, K.z)} L${gp(1.24, K.base, K.z)} L${gp(1.24, K.base, pz)} L${gp(-1.36, K.base, pz)} Z`, warm(S_(GC.woodL), 0, 0.5, 0.85), b.lw) + shp(`M${gp(-1.36, K.base, pz)} L${gp(1.24, K.base, pz)} L${gp(1.24, K.base - 0.08, pz)} L${gp(-1.36, K.base - 0.08, pz)} Z`, warm(S_(GC.wood), 0, 0.3, 0.5), b.lw);
    [-1.25, 1.13].forEach((px) => { s += shp(`M${gp(px - 0.07, K.base - 0.08, pz)} L${gp(px + 0.07, K.base - 0.08, pz)} L${gp(px + 0.09, 0, pz)} L${gp(px - 0.09, 0, pz)} Z`, S_(GC.stone[0]), b.lw); });
    for (let j = 1; j < 6; j++) s += ln(`M${gp(-1.36 + j * 0.433, K.base, K.z)} L${gp(-1.36 + j * 0.433, K.base, pz)}`, S_(GC.woodD), b.lw, `opacity="0.6"`);
  }
  if (vis(c, sz)) {
    s += shp(`M${gp(-0.52, 0.14, pz - 0.04)} L${gp(0.6, 0.14, pz - 0.04)} L${gp(0.64, 0.14, sz)} L${gp(-0.56, 0.14, sz)} Z`, warm(S_(GC.stone[3]), 0, 0.3, 0.8), b.lw) + shp(`M${gp(-0.56, 0.14, sz)} L${gp(0.64, 0.14, sz)} L${gp(0.66, 0, sz)} L${gp(-0.58, 0, sz)} Z`, warm(S_(GC.stone[2]), 0, 0.2, 0.5), b.lw);
    [[0.3, 0], [0.4, 0.01], [0.52, -0.05], [0.6, -0.04]].forEach(([sx, dz], j) => { const q = P(c, sx, 0.14, pz - 0.22 + dz), r = q.s * (j < 2 ? 0.042 : 0.034), y1 = q.y + r * 0.9; s += `<ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(r * 0.8)}" ry="${n(r * 0.7)}" fill="${warm(S_(GC.thatchL), 0.4, 0.3, 0.6)}" stroke="${INK}" stroke-width="${n(LW(q.s))}"/><path d="M${n(q.x - r * 0.55)},${n(q.y + r * 0.12)} A${n(r * 0.55)},${n(r * 0.4)} 0 0 0 ${n(q.x + r * 0.55)},${n(q.y + r * 0.12)} Z" fill="${S_(GC.woodD)}" opacity="0.8"/>`; });
  }
  s += jar(c, { X: 3.75, Z: K.z - 0.4, size: 1.15 }) + jar(c, { X: 4.5, Z: K.z - 0.7, size: 0.85 }) + jar(c, { X: -3.9, Z: K.z - 0.5, size: 0.9 });
  for (let j = 0; j < 12; j++) { const q = P(c, jit(j * 3.1, 4.5), 0, lerp(c.z + 1.2, K.z - 1.2, hash(j * 2.2))); if (Math.abs(q.x - W / 2) < 150 + j * 8) continue; s += tuft(q.x, q.y, q.s * 0.16, j * 7, S_(GC.grassD)); }
  let f = "";
  [[-1.25, 1.6, 0.34], [1.3, 1.5, 0.3], [-0.95, 1.9, 0.24]].forEach(([fx, fz, r], j) => { const q = P(c, c.x + fx, 0, c.z + fz); f += tuft(q.x, q.y + 20, q.s * r, 90 + j * 5, mul(S_(GC.grassD), "#9090a0")); });
  return { back: s, front: f, door: { x0: b.x(D.x0), y0: b.y(D.y1), x1: b.x(D.x1), y1: b.y(D.y0) }, knock: { x: b.x(0.3), y: b.y(1.45) }, hole: { x: b.x(0.3), y: b.y(1.1), r: 0 }, latch: { x: b.x(dcx), y: b.y(1.08) }, lamp: null };
}
// the shadow that falls on the paper: a woman with a low bun, or the same shape with ears, whiskers and claws
function shadowFig(b, X, o, t) {
  const k = b.k / 100 * (o.size ?? 1.2), r = clamp(o.knock ?? 0), tg = o.kind === "tiger", bob = Math.sin(t * 1.3) * 0.6;
  const E = [lerp(20, 27, r), lerp(-112, -121, r)], Wr = [lerp(19, 23, r), lerp(-90, -151, r)];
  let s = `<path d="M-14,-116 Q-26,-70 -33,6 L33,6 Q26,-70 14,-116 Z"/><path d="M-16,-138 Q-19,-126 -15,-112 L15,-112 Q19,-126 16,-138 Q0,-143 -16,-138 Z"/>` +
    `<path d="M-15,-134 L-20,-112 L-19,-90" fill="none" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/><path d="M15,-134 L${n(E[0])},${n(E[1])} L${n(Wr[0])},${n(Wr[1])}" fill="none" stroke-width="10.5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<rect x="-4.2" y="-147" width="8.4" height="10"/><ellipse cx="0" cy="${n(-155 + bob)}" rx="10.8" ry="12.6"/><circle cx="-10.6" cy="${n(-146 + bob)}" r="5.6"/><path d="M-19.5,${n(-150 + bob)} L-3,${n(-144 + bob)}" fill="none" stroke-width="1.5" stroke-linecap="round"/>`;
  if (tg) {
    s += `<circle cx="-7.8" cy="${n(-165.5 + bob)}" r="4.4"/><circle cx="7.8" cy="${n(-165.5 + bob)}" r="4.4"/><path d="M-10.5,${n(-152 + bob)} L-15,${n(-146 + bob)} L-9,${n(-146 + bob)} Z M10.5,${n(-152 + bob)} L15,${n(-146 + bob)} L9,${n(-146 + bob)} Z"/>` +
      `<path d="M-9,${n(-151 + bob)} L-23,${n(-155 + bob)} M-9,${n(-150 + bob)} L-24,${n(-150 + bob)} M-9,${n(-149 + bob)} L-22,${n(-145 + bob)} M9,${n(-151 + bob)} L23,${n(-155 + bob)} M9,${n(-150 + bob)} L24,${n(-150 + bob)} M9,${n(-149 + bob)} L22,${n(-145 + bob)}" fill="none" stroke-width="0.7" stroke-linecap="round"/>` +
      `<circle cx="${n(Wr[0])}" cy="${n(Wr[1] - 4)}" r="6.4"/>` + [-4.6, -1.6, 1.6, 4.6].map((dx) => `<path d="M${n(Wr[0] + dx - 1.3)},${n(Wr[1] - 8)} L${n(Wr[0] + dx * 1.25)},${n(Wr[1] - 16.5)} L${n(Wr[0] + dx + 1.3)},${n(Wr[1] - 8)} Z"/>`).join("") +
      `<path d="M-20,-18 Q-44,-6 -52,-30 Q-54,-46 -44,-50" fill="none" stroke-width="6.5" stroke-linecap="round"/>`;
  } else s += `<ellipse cx="${n(Wr[0])}" cy="${n(Wr[1] - 4)}" rx="4" ry="5"/>`;
  const col = "#1a2350", g = (sc, op) => `<g transform="translate(${n(b.x(X))},${n(b.y(-0.28))}) scale(${(k * sc).toFixed(4)})" fill="${col}" stroke="${col}" stroke-width="0" opacity="${op}">${s}</g>`;
  return g(1.035, 0.28) + g(1, 0.8);
}
function houseIn(c, t, o) {
  const K = HOUSE.in, D = K.door, b = board(c, 0, 0, K.z), fk = o.flicker ?? 1, lamp = o.lamp ?? 1, fl = lamp * (1 + fk * (0.05 * Math.sin(t * 9) + 0.04 * Math.sin(t * 14.3 + 1) + 0.03 * Math.sin(t * 23.1 + 2)));
  const dcx = (D.x0 + D.x1) / 2, op = clamp(o.open ?? 0), cold = o.cold ?? 1, wallH = 2.2;
  const lit = (col, x, y, amt = 0.5) => mix(mix(col, "#150a0c", 0.62 * clamp(Math.hypot(x - K.lamp.X, y - 0.7) / 3.6 - 0.12) + 0.3 * (1 - clamp(lamp))), "#ffdc96", fl * amt * clamp(1 - Math.hypot(x - K.lamp.X, y - 0.75) / 1.8));
  let s = `<rect width="${W}" height="${H}" fill="${S_("#2c1c16")}"/>`;
  // rafters over the room, then the papered clay wall, lit from the lamp side
  for (let i = -8; i <= 8; i++) { const x = c.x + i * 0.55, q0 = P(c, x, wallH + 0.16, K.z), q1 = P(c, c.x + (x - c.x) * 1.7, 3.3, c.z + 1.4); s += ln(`M${pt(q0)} L${pt(q1)}`, lit(S_(GC.wood), x, 2.6, 0.2), Math.max(6, b.k * 0.09)); }
  for (let i = 0; i < 18; i++) for (let r = 0; r < 2; r++) { const x0 = c.x - 3.6 + i * 0.4; s += flat(rect(b, x0, r * 1.1, x0 + 0.41, r * 1.1 + 1.11), lit(S_(GC.paperWall), x0 + 0.2, 0.55 + r * 1.1)); }
  for (let i = 0; i < 9; i++) { const x = c.x - 3.6 + i * 0.9 + 0.2; if (x > D.x0 - 0.3 && x < D.x1 + 0.3) continue; s += ln(`M${b.pt(x, 0.1)} L${b.pt(x, wallH)}`, lit(S_("#cdb88c"), x, 1.1), b.lw, `opacity="0.5"`); }
  s += shp(rect(b, c.x - 3.8, wallH, c.x + 3.8, wallH + 0.17), lit(S_(GC.wood), c.x, 2.3, 0.25), b.lw) + shp(rect(b, c.x - 3.8, 0, c.x + 3.8, 0.1), lit(S_(GC.wood), c.x, 0, 0.3), b.lw);
  [D.x0 - 1.5, D.x1 + 1.2].forEach((x) => { s += shp(rect(b, x, 0.1, x + 0.13, wallH), lit(S_(GC.wood), x, 1.1, 0.3), b.lw); });
  // the oiled-paper floor
  s += `<rect x="-40" y="${n(b.y(0))}" width="${W + 80}" height="${n(H - b.y(0) + 40)}" fill="${lit(S_(GC.floor), c.x, -0.6, 0.3)}"/>`;
  const gp = (X, Z) => pt(P(c, X, 0, Math.max(Z, c.z + NEAR + 0.05)));
  for (let i = -6; i <= 6; i++) s += ln(`M${gp(c.x + i * 0.9 + 0.3, K.z)} L${gp(c.x + i * 0.9 + 0.3, c.z + 0.4)}`, S_(GC.floorD), 1.6, `opacity="0.55"`);
  [5.1, 4.2, 3.2].forEach((z) => { if (vis(c, z)) s += ln(`M${gp(c.x - 6, z)} L${gp(c.x + 6, z)}`, S_(GC.floorD), 1.6, `opacity="0.55"`); });
  // a low chest with the folded quilts, a sleeping mat
  if (vis(c, 5.2)) {
    const cb = board(c, 0, 0, 5.6), cx0 = -1.6, cx1 = -0.52;
    s += shp(rect(cb, cx0, 0, cx1, 0.62), lit(S_("#5a3424"), -1.4, 0.3, 0.35), cb.lw) + shp(rect(cb, cx0 - 0.03, 0.58, cx1 + 0.03, 0.66), lit(S_("#44261a"), -1.4, 0.6, 0.35), cb.lw) +
      [[cx0 + 0.12, 0.3], [cx1 - 0.2, 0.3], [(cx0 + cx1) / 2 - 0.05, 0.42]].map(([x, y]) => shp(rect(cb, x, y, x + 0.1, y + 0.14), lit(S_("#c8a24a"), x, y, 0.4), cb.lw * 0.8)).join("");
    [["#c2463c", 0.66, 0.8], ["#e8d9b8", 0.8, 0.9], ["#3f7a5a", 0.9, 1.03], ["#e0b040", 1.03, 1.12]].forEach(([col, y0, y1], j) => { s += shp(spline([[cb.x(cx0 + 0.08), cb.y(y0)], [cb.x(cx1 - 0.08), cb.y(y0)], [cb.x(cx1 - 0.04), cb.y((y0 + y1) / 2)], [cb.x(cx1 - 0.1), cb.y(y1)], [cb.x(cx0 + 0.1), cb.y(y1)], [cb.x(cx0 + 0.04), cb.y((y0 + y1) / 2)]]), lit(S_(col), -1.5, 0.9, 0.35), cb.lw); });
    s += shp(`M${gp(-1.0, 5.5)} L${gp(0.72, 5.5)} L${gp(0.8, 4.55)} L${gp(-1.15, 4.55)} Z`, lit(S_("#d9c8a4"), -0.2, 0, 0.4), b.lw) + ln(`M${gp(-0.96, 5.38)} L${gp(0.68, 5.38)}`, S_("#b04a40"), 3);
  }
  // the door seen from the room: cold moonlight in the paper, the lattice showing through it
  const id = `ki${UID++}`, hole = rect(b, D.x0, D.y0, D.x1, D.y1), paper = mix(lit(S_("#d8c8a0"), dcx, 1, 0.2), "#a6bbea", 0.86 * cold), sh = op * (D.x1 - dcx) * 0.94, wcol = lit(S_(GC.woodD), dcx - 0.8, 1, 0.3);
  const hl = clamp(o.hole ?? 0), tear = clamp(o.tear ?? 0), hr = (0.022 * hl + 0.07 * tear) * b.k, hx = b.x(K.hole.X), hyy = b.y(K.hole.Y);
  let inner = `<path d="${hole}" fill="${paper}"/>` + lightBlobs(b.x(dcx), b.y(1.2), [b.k * 0.85, b.k * 0.5], "#dbe6ff", [0.22 * cold, 0.3 * cold], 61, 1.25);
  if (o.shadow) inner += shadowFig(b, dcx + (o.shadow.x || 0), o.shadow, t);
  inner += lattice(b, D.x0, dcx, D.y0, D.y1, mix(paper, "#35406c", 0.5), Math.max(2, b.k * 0.02)) + lattice(b, dcx, D.x1, D.y0, D.y1, mix(paper, "#35406c", 0.5), Math.max(2, b.k * 0.02)) +
    `<path d="${rect(b, D.x0 + 0.02, D.y0 + 0.02, dcx - 0.02, D.y1 - 0.02)} ${rect(b, dcx + 0.02, D.y0 + 0.02, D.x1 - 0.02, D.y1 - 0.02)}" fill="none" stroke="${wcol}" stroke-width="${n(b.k * 0.045)}"/>`;
  if (hr > 0.5) {   // the hole: night behind it, the torn paper curling into the room
    inner += flat(ring(hx, hyy, hr, 5, 0.22, 11), "#0a1232") + ln(ring(hx, hyy, hr, 5, 0.22, 11), mix(paper, "#ffffff", 0.5), Math.max(1.2, hr * 0.08));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2 + 0.4, r1 = hr * (0.95 + hash(i) * 0.1), r2 = hr * (1.16 + hash(i + 4) * 0.22 + tear * 0.1); inner += `<path d="M${n(hx + Math.cos(a - 0.3) * r1)},${n(hyy + Math.sin(a - 0.3) * r1)} L${n(hx + Math.cos(a) * r2)},${n(hyy + Math.sin(a) * r2)} L${n(hx + Math.cos(a + 0.3) * r1)},${n(hyy + Math.sin(a + 0.3) * r1)} Z" fill="${mix(paper, "#ffffff", 0.35)}" stroke="${mix(paper, "#35406c", 0.6)}" stroke-width="${n(Math.max(1, hr * 0.05))}" stroke-linejoin="round"/>`; }
  }
  const out = `<path d="${hole}" fill="${M.sky[2]}"/>` + (o.inside || "");
  s += shp(rect(b, D.x0 - 0.13, 0.02, D.x1 + 0.13, D.y1 + 0.13), wcol, b.lw * 1.2) + `<clipPath id="${id}"><path d="${hole}"/></clipPath>`;
  if (op > 0.01) s += `<clipPath id="${id}l"><path d="${rect(b, D.x0, D.y0, dcx - sh, D.y1)}"/></clipPath><clipPath id="${id}r"><path d="${rect(b, dcx + sh, D.y0, D.x1, D.y1)}"/></clipPath><g clip-path="url(#${id})">${out}</g><g clip-path="url(#${id}l)"><g transform="translate(${n(-sh * b.k)},0)">${inner}</g></g><g clip-path="url(#${id}r)"><g transform="translate(${n(sh * b.k)},0)">${inner}</g></g>`;
  else s += `<g clip-path="url(#${id})">${inner}</g>`;
  s += ln(hole, INK, b.lw * 1.3);
  // the latch: a wooden bar across the meeting stiles; latch 1 = slid back
  const la = clamp(o.latch ?? 0), lx = dcx - 0.13 - la * 0.2 - sh, ly = K.latch.Y;
  s += shp(rect(b, lx, ly - 0.03, lx + 0.3, ly + 0.03), lit(S_(GC.woodL), dcx, 1, 0.3), b.lw) + shp(rect(b, dcx - 0.2 - sh, ly - 0.06, dcx - 0.14 - sh, ly + 0.06), wcol, b.lw) + shp(rect(b, dcx + 0.07 + sh, ly - 0.06, dcx + 0.13 + sh, ly + 0.06), wcol, b.lw);
  // cold door light on the floor
  s += `<path d="M${gp(D.x0, K.z)} L${gp(D.x1, K.z)} L${gp(D.x1 + 0.5, K.z - 2.6)} L${gp(D.x0 - 0.9, K.z - 2.6)} Z" fill="#9db6ee" opacity="${n(0.16 * cold)}" style="mix-blend-mode:screen"/>`;
  // the lamp: a wooden stand, an oil dish, one small flame
  let lampScr = null;
  if (vis(c, K.lamp.Z)) {
    const lb = board(c, K.lamp.X, 0, K.lamp.Z), fy = lb.y(0.74), fx = lb.x(0);
    lampScr = { x: fx, y: fy - lb.k * 0.06 };
    s += ell(fx, lb.y(0), lb.k * 0.2, lb.k * 0.04, "url(#softq)") + shp(rect(lb, -0.13, 0, 0.13, 0.04), S_(GC.woodD), lb.lw) + shp(rect(lb, -0.022, 0.04, 0.022, 0.66), S_(GC.wood), lb.lw) + shp(`M${lb.pt(-0.14, 0.73)} Q${lb.pt(0, 0.6)} ${lb.pt(0.14, 0.73)} Z`, S_("#a8a69c"), lb.lw);
    s += lightBlobs(fx, fy, [lb.k * 1.7, lb.k * 1.05, lb.k * 0.55, lb.k * 0.24], FIRE, [0.13 * fl, 0.18 * fl, 0.26 * fl, 0.4 * fl], 63);
    const h2 = lb.k * 0.2 * (0.6 + 0.4 * lamp) * (1 + fk * 0.16 * Math.sin(t * 11 + 1)), w2 = lb.k * 0.05, sw = fk * Math.sin(t * 7.3) * w2 * 0.6;
    if (lamp > 0.03) s += `<path d="M${n(fx + sw)},${n(fy - h2)} Q${n(fx + w2 * 1.3)},${n(fy - h2 * 0.3)} ${n(fx + w2 * 0.4)},${n(fy + 2)} L${n(fx - w2 * 0.5)},${n(fy + 2)} Q${n(fx - w2 * 1.3)},${n(fy - h2 * 0.35)} ${n(fx + sw)},${n(fy - h2)} Z" fill="${FIRE}"/><path d="M${n(fx + sw * 0.5)},${n(fy - h2 * 0.6)} Q${n(fx + w2 * 0.6)},${n(fy - h2 * 0.2)} ${n(fx)},${n(fy + 1)} Q${n(fx - w2 * 0.6)},${n(fy - h2 * 0.2)} ${n(fx + sw * 0.5)},${n(fy - h2 * 0.6)} Z" fill="#fff6d0"/>`;
  }
  return { back: s, front: "", door: { x0: b.x(D.x0), y0: b.y(D.y1), x1: b.x(D.x1), y1: b.y(D.y0) }, hole: { x: hx, y: hyy, r: hr }, knock: { x: b.x(dcx + 0.3), y: b.y(1.4) }, latch: { x: b.x(lx + 0.15), y: b.y(ly) }, lamp: lampScr };
}

// ---------------------------------------------------------------- the tiger (minhwa roots: bold stripes, round yellow eyes, a grin that is a little too wide)
// Local units: cm, feet at 0, up = -y. The canonical drawing faces / knocks toward +x; dir flips it.
const TG = { coat: "#f08c2c", coatS: "#c9641c", cream: "#f8e9c8", creamP: "#f2c4a8", stripe: "#1c1420", nose: "#e27c88", mouth: "#7a1a26", tongue: "#f0788a", tooth: "#fff8e6", eye: "#ffd53a", eyeS: "#d8961a", claw: "#f6eedc",
  white: "#f6f3ec", whiteS: "#cdd0dc", pin: "#3a2a24", jade: "#7fc0a4", jaju: "#8a2c58", scarf: "#ead7aa", scarfS: "#c6b07c", hair: "#1a1522" };
function tigerPal(st = {}) {
  const C = {}; for (const k in TG) C[k] = T_(TG[k], st.warm ?? 0);
  C.eye = mix(C.eye, TG.eye, 0.8); C.stripe = mix(C.stripe, TG.stripe, 0.5); C.tooth = mix(C.tooth, TG.tooth, 0.4); C.white = W_(TG.white, st.warm ?? 0); C.whiteS = W_(TG.whiteS, st.warm ?? 0); C.scarf = W_(TG.scarf, st.warm ?? 0); C.scarfS = W_(TG.scarfS, st.warm ?? 0); C.jaju = mix(C.jaju, TG.jaju, 0.35);
  return C;
}
// wedge stripes across a limb (a polyline J, width w), alternating sides
function stripesOn(J, w, col, us, sw = 2.8) {
  return `<path d="` + us.map((u, i) => { const [x, y, dx, dy] = along(J, u), sd = i % 2 ? 1 : -1, nx = -dy * sd, ny = dx * sd, h = w / 2 - 0.3; return `M${n(x + nx * h - dx * sw / 2)},${n(y + ny * h - dy * sw / 2)} L${n(x + nx * h + dx * sw / 2)},${n(y + ny * h + dy * sw / 2)} L${n(x - nx * h * 0.45)},${n(y - ny * h * 0.45)} Z`; }).join(" ") + `" fill="${col}" stroke="none"/>`;
}
// the back of a paw, toes up (-y), origin = the wrist; arm = cm of furry forearm behind it
function pawArt(C, o = {}) {
  const fl = clamp(o.flour || 0), cl = clamp(o.claws ?? 1), arm = o.arm ?? 0, sp = o.spread ?? 0.5, t = o.t || 0, lw = o.lw ?? 0.5;
  const FW = mix(C.white, "#ffffff", 0.6), FS = mix(C.whiteS, "#e9e6e0", 0.6), coat = mix(C.coat, FW, fl * 0.96), coatS = mix(C.coatS, FS, fl * 0.96), cream = mix(C.cream, FW, fl), stripe = mix(C.stripe, mix(C.whiteS, C.stripe, 0.16), fl), ik = `stroke="${INK}" stroke-width="${n(lw)}" stroke-linejoin="round"`;
  let s = "";
  if (arm > 0) {
    const N = Math.max(2, Math.round(arm / 4.5)), L = [], R = [];
    for (let i = 1; i <= N; i++) { const y = arm * i / N, h = arm / N; L.push(`L${n(-6.9)},${n(y - h * 0.3)} L-5.2,${n(y)}`); R.unshift(`L${n(6.9)},${n(y - h * 0.3)} L5.2,${n(y - h)}`); }
    s += `<path d="M-5.2,0.6 ${L.join(" ")} L5.2,${n(arm)} ${R.join(" ")} Z" fill="${coat}" ${ik}/><path d="M2.4,0.6 L5.2,0.6 L5.2,${n(arm)} L3.4,${n(arm)} Z" fill="${coatS}" stroke="none"/>`;
    s += `<path d="` + Array.from({ length: Math.max(1, Math.round(arm / 5.5)) }, (_, i) => { const y = arm * (i + 0.55) / Math.max(1, Math.round(arm / 5.5)), g = i % 2 ? 1 : -1; return `M${g * 5.3},${n(y - 1.7)} L${g * 5.3},${n(y + 1.7)} L${n(-g * 2.2)},${n(y + 0.4)} Z`; }).join(" ") + `" fill="${stripe}" stroke="none"/>`;
    if (fl > 0.3 && arm > 9) s += `<path d="M-5.2,${n(arm)} L-5.2,${n(arm * 0.74)} L-3.4,${n(arm * 0.68)} L-1.6,${n(arm * 0.76)} L0.4,${n(arm * 0.66)} L2.4,${n(arm * 0.75)} L4,${n(arm * 0.67)} L5.2,${n(arm * 0.74)} L5.2,${n(arm)} Z" fill="${C.coat}" stroke="none"/><path d="M-5.2,${n(arm * 0.84)} L-5.2,${n(arm * 0.94)} L1.6,${n(arm * 0.9)} Z" fill="${C.stripe}" stroke="none"/>`;
  }
  s += `<path d="M-5.6,1.4 Q-7.8,-3 -7.3,-7.4 Q-6.6,-10.2 -4,-10.2 L4,-10.2 Q6.6,-10.2 7.3,-7.4 Q7.8,-3 5.6,1.4 Q0,2.6 -5.6,1.4 Z" fill="${coat}" ${ik}/><path d="M3.4,-10 Q6.6,-10 7.3,-7.4 Q7.8,-3 5.6,1.4 L3.6,1.8 Q5.4,-4 3.4,-10 Z" fill="${coatS}" stroke="none"/>`;
  s += `<path d="M-7.2,-3.6 L-2.6,-4.6 L-7,-6.2 Z M7.3,-2.2 L3,-3.4 L7.3,-5 Z M-6.2,0.6 L-2,-0.4 L-5.4,1.5 Z" fill="${stripe}" stroke="none"/>`;
  const claw = `<path d="M-1,-2 Q-0.9,${n(-2.6 - 4.4 * cl)} ${n(0.6 * cl)},${n(-3 - 6 * cl)} Q${n(1.6)},${n(-2.8 - 2.6 * cl)} 1,-2 Z" fill="${C.claw}" ${ik}/>`;
  s += `<g transform="translate(-7.9,-4) rotate(-52)">${cl > 0.05 ? claw : ""}<ellipse rx="1.9" ry="2.8" fill="${cream}" ${ik}/></g>`;
  [[-5.5, -9.8, -15], [-1.9, -11.7, -5], [1.9, -11.7, 5], [5.5, -9.8, 15]].forEach(([x, y, r]) => { s += `<g transform="translate(${n(x * (0.88 + 0.24 * sp))},${y}) rotate(${n(r * sp * 2)})">${cl > 0.05 ? claw : ""}<ellipse rx="2.4" ry="3.4" fill="${cream}" ${ik}/><path d="M-1.5,1.9 Q0,2.9 1.5,1.9" stroke="${coatS}" stroke-width="${n(lw * 0.8)}" fill="none" stroke-linecap="round"/></g>`; });
  if (fl > 0.05) {   // flour: specks on the fur, dust falling off it
    for (let i = 0; i < 12; i++) s += `<circle cx="${n(jit(i * 3.3, 7))}" cy="${n(-10 + hash(i * 5.1) * (12 + arm * 0.5))}" r="${n(0.3 + hash(i) * 0.4)}" fill="#ffffff" stroke="none" opacity="${n(0.8 * fl)}"/>`;
    for (let i = 0; i < 12; i++) { const f = ((t * (0.28 + hash(i) * 0.25) + hash(i * 9.1)) % 1 + 1) % 1; s += `<circle cx="${n(jit(i * 7.7, 9) + Math.sin(t * 2 + i) * 0.8)}" cy="${n(-6 + f * 30)}" r="${n(0.35 + hash(i + 2) * 0.55)}" fill="#ffffff" stroke="none" opacity="${n((1 - f) * 0.85 * fl)}"/>`; }
  }
  return s;
}
export function paw(x, y, k, o = {}) { const arm = o.arm ?? 14; return `<g transform="translate(${n(x)},${n(y)}) rotate(${n(o.rot || 0)}) scale(${k.toFixed(3)})${o.root ? ` translate(0,${n(-arm)})` : ""}">${pawArt(tigerPal(o), { ...o, arm, lw: Math.min(0.5, 4 / k) })}</g>`; }

// the head, three drawings (back, profile, full face), centre 0,0; scarf = the mother's white head cloth, knotted low like a bun
function tEye(C, o, ex, ey, r) {
  const lk = o.look || 0, g = o.glint || 0;
  if ((o.blink || 0) > 0.6) return `<path d="M${n(ex - r)},${n(ey + 0.4)} Q${n(ex)},${n(ey + r * 0.7)} ${n(ex + r)},${n(ey + 0.4)}" stroke="${INK}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  return (g > 0.02 ? `<circle cx="${n(ex)}" cy="${n(ey)}" r="${n(r * 2.6)}" fill="${TG.eye}" opacity="${n(0.1 * g)}" stroke="none"/><circle cx="${n(ex)}" cy="${n(ey)}" r="${n(r * 1.6)}" fill="${TG.eye}" opacity="${n(0.2 * g)}" stroke="none"/>` : "") +
    `<circle cx="${n(ex)}" cy="${n(ey)}" r="${n(r)}" fill="${C.eye}" stroke="${INK}" stroke-width="${n(o.lw * 1.4)}"/><circle cx="${n(ex)}" cy="${n(ey)}" r="${n(r * 0.7)}" fill="none" stroke="${C.eyeS}" stroke-width="${n(r * 0.2)}" opacity="0.7"/>` +
    `<ellipse cx="${n(ex + lk * r * 0.36)}" cy="${n(ey + 0.2)}" rx="${n(r * 0.32)}" ry="${n(r * 0.46)}" fill="#0b0710" stroke="none"/><circle cx="${n(ex + lk * r * 0.36 + r * 0.2)}" cy="${n(ey - r * 0.22)}" r="${n(r * 0.17)}" fill="#fff" stroke="none"/>` +
    `<path d="M${n(ex - r * 1.04)},${n(ey - r * 0.25)} Q${n(ex)},${n(ey - r * 1.36)} ${n(ex + r * 1.04)},${n(ey - r * 0.25)}" stroke="${INK}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
}
function tHeadFront(C, o) {
  const ik = `stroke="${INK}" stroke-width="${o.lw}" stroke-linejoin="round"`, gr = clamp(o.grin || 0), tk = clamp(o.talk || 0), e = o.ears, sc = o.scarf;
  let s = "";
  if (sc) s += `<path d="M-14.4,-4 Q-17.6,4 -15,12 L-11.4,11 Q-13,3 -11.6,-3 Z M14.4,-4 Q17.6,4 15,12 L11.4,11 Q13,3 11.6,-3 Z" fill="${C.scarfS}" ${ik}/>`;
  [-1, 1].forEach((g) => { s += sc ? `<circle cx="${g * 9.4}" cy="${n(-12.8 - e * 1.6)}" r="${n(4.4 + e * 1.4)}" fill="${C.scarf}" ${ik}/>` : `<circle cx="${g * 10.6}" cy="-11.8" r="5.3" fill="${C.coat}" ${ik}/><circle cx="${g * 10.4}" cy="-11.2" r="3" fill="${C.creamP}" stroke="none"/>`; });
  s += `<path d="${spline([[0, -14.6], [8, -13.4], [13.4, -7.4], [15.2, 0.6], [17.6, 6.4], [13, 9.6], [9, 13.2], [0, 15.2], [-9, 13.2], [-13, 9.6], [-17.6, 6.4], [-15.2, 0.6], [-13.4, -7.4], [-8, -13.4]])}" fill="${C.coat}" ${ik}/>`;
  s += `<g stroke="none" fill="${C.cream}"><ellipse cx="-12.4" cy="6.2" rx="4" ry="3.2"/><ellipse cx="12.4" cy="6.2" rx="4" ry="3.2"/><ellipse cx="-6.4" cy="-7.4" rx="4.3" ry="2.4" transform="rotate(-14 -6.4 -7.4)"/><ellipse cx="6.4" cy="-7.4" rx="4.3" ry="2.4" transform="rotate(14 6.4 -7.4)"/></g>`;
  s += `<g stroke="none" fill="${C.stripe}">` + (sc ? "" : `<path d="M-4.2,-12.9 Q0,-11.5 4.2,-12.9 L4,-11.5 Q0,-9.9 -4,-11.5 Z M-5.6,-9.9 Q0,-8.3 5.6,-9.9 L5.2,-8.6 Q0,-6.8 -5.2,-8.6 Z M-0.8,-13.6 L0.8,-13.6 L0.6,-6.6 L-0.6,-6.6 Z"/>`) +
    [-1, 1].map((g) => `<path d="M${g * 14.4},-4.6 L${g * 9.6},-3.3 L${g * 14.9},-2.2 Z M${g * 15.4},0.4 L${g * 10.8},1.3 L${g * 15.7},2.7 Z M${g * 16.8},5 L${g * 12.4},6.2 L${g * 16},7.8 Z"/>` + (sc ? "" : `<path d="M${g * 12.3},-9.2 L${g * 8.8},-6.6 L${g * 13.4},-6.8 Z"/>`)).join("") + `</g>`;
  s += `<path d="${spline([[0, 2.2], [4.8, 1.8], [9.6, 5.2], [9.2, 10], [5, 13.2], [0, 14.8], [-5, 13.2], [-9.2, 10], [-9.6, 5.2], [-4.8, 1.8]])}" fill="${C.cream}" stroke="${C.coatS}" stroke-width="0.4"/>`;
  s += tEye(C, o, -6.3, -1.4, 4.5) + tEye(C, o, 6.3, -1.4, 4.5);
  s += `<path d="M-7.4,6.2 L-21,3 M-7.6,7.6 L-22,7.4 M-7.2,9 L-20,11.4 M7.4,6.2 L21,3 M7.6,7.6 L22,7.4 M7.2,9 L20,11.4" stroke="${C.cream}" stroke-width="0.5" fill="none" stroke-linecap="round"/>` +
    `<g stroke="none" fill="${C.coatS}">${[[3.4, 7.2], [5.6, 6.4], [5.2, 8.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.45"/><circle cx="${-x}" cy="${y}" r="0.45"/>`).join("")}</g>`;
  if (gr > 0.5 && tk < 0.15) s += `<path d="M-9.2,6.3 Q-4.4,9.5 0,7.7 Q4.4,9.5 9.2,6.3 Q8.6,12 0,12.9 Q-8.6,12 -9.2,6.3 Z" fill="${C.tooth}" ${ik}/><path d="M-8,9 Q0,11.6 8,9 ${[-6, -4, -2, 0, 2, 4, 6].map((x) => `M${x},${n(8.4 - Math.abs(x) * 0.12)} L${x},${n(12.5 - Math.abs(x) * 0.22)}`).join(" ")}" stroke="${INK}" stroke-width="0.4" fill="none"/><path d="M-6.2,8 L-5.2,11.9 L-4.2,8.6 Z M6.2,8 L5.2,11.9 L4.2,8.6 Z" fill="${C.tooth}" ${ik}/>`;
  else if (tk > 0.08) { const d = 2 + tk * 6; s += `<path d="M-8.4,6.9 Q-4.2,9.6 0,7.8 Q4.2,9.6 8.4,6.9 Q7.4,${n(8 + d)} 0,${n(8.6 + d)} Q-7.4,${n(8 + d)} -8.4,6.9 Z" fill="${C.mouth}" ${ik}/><ellipse cx="0" cy="${n(7.8 + d * 0.8)}" rx="3.2" ry="${n(0.6 + tk * 1.6)}" fill="${C.tongue}" stroke="none"/><path d="M-5.6,8.3 L-4.6,${n(10.6 + tk)} L-3.6,8.9 Z M5.6,8.3 L4.6,${n(10.6 + tk)} L3.6,8.9 Z M-1.8,8.5 L-1.2,9.7 L-0.6,8.3 Z M1.8,8.5 L1.2,9.7 L0.6,8.3 Z" fill="${C.tooth}" stroke="none"/>`; }
  else s += `<path d="M-7.8,7 Q-4,${n(10.4 + gr)} 0,7.9 Q4,${n(10.4 + gr)} 7.8,7" stroke="${INK}" stroke-width="0.8" fill="none" stroke-linecap="round"/><path d="M-4.6,9.2 L-3.8,11.3 L-3,9.4 Z M4.6,9.2 L3.8,11.3 L3,9.4 Z" fill="${C.tooth}" ${ik}/>`;
  s += `<path d="M-2.7,2.3 L2.7,2.3 Q2.5,4.7 0,5.7 Q-2.5,4.7 -2.7,2.3 Z" fill="${C.nose}" ${ik}/><path d="M0,5.7 L0,7.8" stroke="${INK}" stroke-width="0.6" fill="none"/>`;
  if (sc) s += `<path d="M-15,-0.6 C-16.4,-12 -10,-17.6 0,-17.3 C10,-17.6 16.4,-12 15,-0.6 Q13,-5.4 8,-7.9 Q0,-10.1 -8,-7.9 Q-13,-5.4 -15,-0.6 Z" fill="${C.scarf}" ${ik}/><path d="M6,-16.6 C12,-15.6 16.2,-11 15,-0.6 Q13.4,-5 10,-7 Q11,-11 6,-16.6 Z" fill="${C.scarfS}" stroke="none"/><path d="M-9,-15 Q-11,-10 -11.6,-6 M2,-17 Q3,-13 2.4,-9.8" stroke="${C.scarfS}" stroke-width="0.6" fill="none"/><path d="M-12.6,-12 Q0,-16.4 12.6,-12" stroke="${C.scarfS}" stroke-width="0.5" fill="none" stroke-dasharray="0.9 1.5"/><path d="M-14,-2.8 Q-12.4,-6.2 -8,-8.8 Q0,-11.1 8,-8.8 Q12.4,-6.2 14,-2.8" stroke="${C.jaju}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  return { svg: s, eye: [6.3, -1.4], nose: [0, 4] };
}
function tHeadSide(C, o) {
  const ik = `stroke="${INK}" stroke-width="${o.lw}" stroke-linejoin="round"`, gr = clamp(o.grin || 0), tk = clamp(o.talk || 0), e = o.ears, sc = o.scarf;
  let s = sc ? `<circle cx="-4.6" cy="${n(-13.4 - e * 1.6)}" r="${n(4.6 + e * 1.2)}" fill="${C.scarf}" ${ik}/>` : `<circle cx="4.4" cy="-13" r="4.6" fill="${C.coatS}" ${ik}/>`;
  s += `<path d="${spline([[-13, -2], [-11.6, -10], [-4, -14.6], [4, -13.8], [9.6, -10], [13.4, -5.4], [18.2, -2], [20.6, 1.2], [20, 4.8], [17.2, 8], [13.6, 11.6], [6, 12.8], [0, 11.6], [-6.4, 13], [-10.6, 8.6], [-13.6, 4]])}" fill="${C.coat}" ${ik}/>`;
  if (!sc) s += `<circle cx="-4.6" cy="-12.6" r="5.2" fill="${C.coat}" ${ik}/><circle cx="-4.2" cy="-12.2" r="3" fill="${C.creamP}" stroke="none"/>`;
  s += `<g stroke="none" fill="${C.cream}"><ellipse cx="-5.4" cy="8.6" rx="5.2" ry="3.3"/><ellipse cx="7" cy="-8.2" rx="4" ry="2.1" transform="rotate(-16 7 -8.2)"/></g><path d="${spline([[10.6, 1.8], [16.4, 0.4], [20, 2.4], [19.6, 5.2], [16.8, 8.4], [13.2, 11.4], [7.6, 12], [5.6, 8], [7.4, 3.8]])}" fill="${C.cream}" stroke="${C.coatS}" stroke-width="0.4"/>`;
  s += `<path d="${sc ? "" : "M-1.6,-14.5 L0.4,-9.4 L1.6,-14.3 Z M3.4,-13.9 L4.8,-9.8 L6.2,-13 Z M-12.4,-6.6 L-7.2,-5.6 L-12.9,-4 Z "}M-13.5,-0.6 L-8.4,0.2 L-13.5,2.2 Z M-10,6 L-5,5 L-8.6,8 Z M-2,12 L-0.6,8.2 L1,11.9 Z M1.6,4.6 L5.4,5.6 L1.6,7 Z" fill="${C.stripe}" stroke="none"/>`;
  s += tEye(C, { ...o, look: (o.look || 0) + 0.5 }, 7.8, -2.6, 4.2);
  s += `<path d="M14.6,5 L27,1.4 M15,6.2 L28.4,6 M14.6,7.4 L26.4,10.6" stroke="${C.cream}" stroke-width="0.5" fill="none" stroke-linecap="round"/><g stroke="none" fill="${C.coatS}"><circle cx="13.4" cy="5.4" r="0.45"/><circle cx="15.2" cy="4.4" r="0.45"/><circle cx="15.4" cy="7" r="0.45"/></g>`;
  if (gr > 0.5 && tk < 0.15) s += `<path d="M19.2,6.2 Q13,8.8 4.8,3.2 Q5.8,7.6 9.2,9.8 Q14,11.9 18.6,9.2 Z" fill="${C.tooth}" ${ik}/><path d="M17.4,7.2 L17,9.8 M15,7.6 L14.4,10.6 M12.4,7.4 L11.6,10.4 M9.8,6.4 L9,8.8 M7.4,5 L6.9,6.9" stroke="${INK}" stroke-width="0.4" fill="none"/><path d="M15.4,7.5 L16,11 L17.2,7.2 Z" fill="${C.tooth}" ${ik}/>`;
  else if (tk > 0.08) { const d = tk * 3.6; s += `<path d="M19.2,6.5 Q13,8.6 6.6,4.8 Q7.6,${n(8 + d)} 15.4,${n(9 + d * 0.8)} Q18,${n(8.2 + d * 0.5)} 19.2,6.5 Z" fill="${C.mouth}" ${ik}/><ellipse cx="13" cy="${n(8 + d * 0.7)}" rx="3" ry="${n(0.5 + tk * 1.2)}" fill="${C.tongue}" stroke="none"/><path d="M15.2,7.8 L15.8,${n(10 + tk)} L16.9,7.4 Z M10,7 L10.4,8.6 L11.4,7.4 Z" fill="${C.tooth}" stroke="none"/>`; }
  else s += `<path d="M19.2,6.6 Q13,${n(9.4 + gr)} ${n(6.6 - gr * 2.4)},${n(5.4 - gr * 2.2)}" stroke="${INK}" stroke-width="0.8" fill="none" stroke-linecap="round"/><path d="M15.2,8.1 L15.8,10.6 L16.8,7.9 Z" fill="${C.tooth}" ${ik}/>`;
  s += `<path d="M17.9,-1.4 Q21.6,-0.6 20.9,2.4 Q19,3.2 17.6,1.6 Z" fill="${C.nose}" ${ik}/>`;
  if (sc) s += `<path d="M-15.3,-1 Q-16,6.4 -11,11 Q-6.6,9.4 -5.6,3 Q-6.6,-1.6 -9.4,-3.4 Z" fill="${C.hair}" ${ik}/><path d="M10.8,-9.6 Q4,-17.8 -5,-16.8 Q-15.4,-14.8 -15.6,-3 Q-15.7,1.4 -14.4,4.4 Q-9.2,2.6 -6.2,-1.8 Q-3,-7.6 4.6,-8.4 Q8.2,-8.6 10.8,-9.6 Z" fill="${C.scarf}" ${ik}/><path d="M-9,-15.4 Q-15.2,-13 -15.6,-3 Q-15.7,1.4 -14.4,4.4 Q-11.8,3.4 -10.2,2 Q-12,-4 -9,-15.4 Z" fill="${C.scarfS}" stroke="none"/><path d="M2,-16.6 Q-4,-10 -7.4,-0.6" stroke="${C.scarfS}" stroke-width="0.6" fill="none"/><path d="M-13.4,-6.4 Q-6,-12.6 5.6,-12.8" stroke="${C.scarfS}" stroke-width="0.5" fill="none" stroke-dasharray="0.9 1.5"/><path d="M-13.6,3.2 Q-9.2,1.4 -6.6,-2.4 Q-3,-6.9 4.6,-7.5 Q8,-7.7 10,-8.5" stroke="${C.jaju}" stroke-width="0.9" fill="none" stroke-linecap="round"/>` +
    `<path d="M-16.2,10.6 Q-19.4,16 -17.6,21 L-14.6,20 Q-15.6,15.6 -13.6,12 Z M-12.6,11.6 Q-12.8,16 -10.6,19.6 L-8.4,18 Q-10,15 -9.8,11 Z" fill="${C.scarf}" ${ik}/><circle cx="-13.6" cy="8" r="4.4" fill="${C.scarf}" ${ik}/><path d="M-15.6,6.4 Q-13,5 -11.4,7.4" stroke="${C.scarfS}" stroke-width="0.7" fill="none"/><path d="M-20.4,5.4 L-7.4,10" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M-20.4,5.4 L-7.4,10" stroke="${C.pin}" stroke-width="1.1" stroke-linecap="round"/><circle cx="-20.8" cy="5.3" r="1.3" fill="${C.jade}" ${ik}/>`;
  return { svg: s, eye: [7.8, -2.6], nose: [19.6, 1] };
}
function tHeadBack(C, o) {
  const ik = `stroke="${INK}" stroke-width="${o.lw}" stroke-linejoin="round"`, e = o.ears, kx = o.kx || 0;
  let s = "";
  if (!o.scarf) {
    [-1, 1].forEach((g) => { s += `<circle cx="${g * 10.4}" cy="-11.4" r="5.3" fill="${C.stripe}" ${ik}/><circle cx="${g * 10.4}" cy="-11.8" r="1.9" fill="${C.cream}" stroke="none"/>`; });
    s += `<path d="${spline([[0, -14.6], [8, -13.4], [13.6, -7], [15, 1], [16.6, 6.6], [12, 10.4], [0, 13.4], [-12, 10.4], [-16.6, 6.6], [-15, 1], [-13.6, -7], [-8, -13.4]])}" fill="${C.coat}" ${ik}/>` +
      `<path d="M-0.9,-13.8 L0.9,-13.8 L0,-5 Z ${[-1, 1].map((g) => `M${g * 14},-5 L${g * 6},-4.4 L${g * 14.4},-2.4 Z M${g * 15.2},0.6 L${g * 7},1.6 L${g * 15.6},3.2 Z M${g * 13.4},6.6 L${g * 6},6 L${g * 12},9.2 Z`).join(" ")}" fill="${C.stripe}" stroke="none"/>`;
    return { svg: s, eye: [0, -2], nose: [0, 2] };
  }
  s += `<path d="M-14.2,-4 Q-14.4,7.6 -9.2,11.2 Q0,14.4 9.2,11.2 Q14.4,7.6 14.2,-4 Z" fill="${C.hair}" ${ik}/>` +
    `<path d="M-14.6,-0.6 C-16,-9 -9.8,-16.8 0,-16.8 C9.8,-16.8 16,-9 14.6,-0.6 Q8.8,1 4.8,5 Q0,6.8 -4.8,5 Q-8.8,1 -14.6,-0.6 Z" fill="${C.scarf}" ${ik}/><path d="M6.2,-15.8 C12.2,-13.6 16,-8 14.6,-0.6 Q11,0.3 8.2,2.2 Q10.4,-5 6.2,-15.8 Z" fill="${C.scarfS}" stroke="none"/>` +
    `<path d="M-10.6,-8 Q-5.6,-2 -2.4,4.4 M0,-14.6 Q0.6,-5 0,5.2 M10.6,-8 Q5.6,-2 2.4,4.4" stroke="${C.scarfS}" stroke-width="0.6" fill="none"/><path d="M-13,-5 Q0,-9.4 13,-5 M-10.4,-11 Q0,-15 10.4,-11" stroke="${C.scarfS}" stroke-width="0.5" fill="none" stroke-dasharray="0.9 1.5"/><path d="M-13.6,-1.9 Q-8.6,-0.3 -4.8,3.6 Q0,5.3 4.8,3.6 Q8.6,-0.3 13.6,-1.9" stroke="${C.jaju}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  if (e > 0.05) [-1, 1].forEach((g) => { const cx = g * 8, cy = -12.5 - e * 3.2, r = 2.5 + e * 2.3; s += `<circle cx="${cx}" cy="${n(cy)}" r="${n(r)}" fill="${g > 0 ? C.scarfS : C.scarf}" stroke="none"/><path d="M${n(cx - g * r * 0.73)},${n(cy - r * 0.68)} A${n(r)},${n(r)} 0 0 ${g > 0 ? 1 : 0} ${n(cx + g * r * 0.88)},${n(cy + r * 0.47)}" fill="none" ${ik}/>`; });
  s += `<g transform="translate(${n(kx)},0)"><path d="M-2.6,15 Q-5.6,19.8 -4.8,24.6 L-1.4,24 Q-1.8,19.6 -0.4,15.6 Z M1.4,15.4 Q2.2,19.2 4.8,22 L6.6,19.4 Q4.2,17.6 3.6,14.6 Z" fill="${C.scarf}" ${ik}/><circle cx="0" cy="10.8" r="5.2" fill="${C.scarf}" ${ik}/><path d="M2,6.2 A5.2,5.2 0 0 1 2.4,15.4 A6.6,6.6 0 0 0 2,6.2 Z" fill="${C.scarfS}" stroke="none"/><path d="M-2.8,9.2 Q0,7.4 2.6,9.6 Q0.8,12.8 -1.6,12.2" stroke="${C.scarfS}" stroke-width="0.7" fill="none"/>` +
    `<path d="M-9,9.3 L9,12.3" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/><path d="M-9,9.3 L9,12.3" stroke="${C.pin}" stroke-width="1.2" stroke-linecap="round"/><circle cx="0" cy="10.8" r="3.3" fill="${C.scarf}" stroke="none"/><path d="M-3.2,10.2 Q0,8.6 3.2,11.2" stroke="${C.scarfS}" stroke-width="0.7" fill="none"/><circle cx="-9.5" cy="9.2" r="1.4" fill="${C.jade}" ${ik}/></g>`;
  return { svg: s, eye: [0, -2], nose: [0, 2] };
}
function tigerHead(C, o) {
  const y = o.yaw; let v, sx;
  if (y < 0.4) { v = tHeadBack; sx = 1; o.kx = y * 9; } else if (y < 1.5) { v = tHeadSide; sx = y < 1 ? lerp(0.76, 1, (y - 0.4) / 0.6) : lerp(1, 0.82, (y - 1) / 0.5); } else { v = tHeadFront; sx = lerp(0.86, 1, (y - 1.5) / 0.5); }
  const r = v(C, o);
  return { svg: `<g transform="scale(${n(sx * 100) / 100},1)">${r.svg}</g>`, eye: [r.eye[0] * sx, r.eye[1]], nose: [r.nose[0] * sx, r.nose[1]] };
}
function tailArt(C, pts, w, o = {}) {
  const len = clamp(o.len ?? 1); if (len < 0.06) return "";
  const N = 18, cs = [], ws = [];
  for (let i = 0; i <= N; i++) { const u = i / N * len, q = crPt(pts, u), q2 = crPt(pts, Math.min(1, u + 0.02)), dx = q2[0] - q[0], dy = q2[1] - q[1], l = Math.hypot(dx, dy) || 1, sv = Math.sin((o.t || 0) * 1.7 + u * 4) * (o.sway ?? 2.5) * u * u; cs.push([q[0] - dy / l * sv, q[1] + dx / l * sv]); ws.push(w * (1 - 0.28 * u) * (i === N ? 0.6 : 1)); }
  let s = `<path d="${ribbon(cs, ws)}" fill="${C.coat}" stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"/>`, d = "";
  for (let i = 2; i < N - 2; i += 2) { const a = cs[i - 1], b = cs[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, h = ws[i] / 2 - 0.5, g = (i / 2) % 2 ? 1 : -1, x = cs[i][0], y = cs[i][1], nx = -dy / l * g, ny = dx / l * g, sw = 2.6; d += `M${n(x + nx * h - dx / l * sw / 2)},${n(y + ny * h - dy / l * sw / 2)} L${n(x + nx * h + dx / l * sw / 2)},${n(y + ny * h + dy / l * sw / 2)} L${n(x - nx * h * 0.7)},${n(y - ny * h * 0.7)} Z `; }
  s += `<path d="${d}" fill="${C.stripe}" stroke="none"/><path d="${ribbon(cs.slice(N - 3), ws.slice(N - 3).map((x) => x - 0.9))}" fill="${C.stripe}" stroke="none"/>`;
  return s;
}
// a woman's hanbok in cm (shared by the tiger and the mother): the long skirt, the short jacket from behind or in front
function chima(col, colS, o = {}) {
  const torn = clamp(o.torn || 0), hem = lerp(-5, -34, torn), xw = lerp(34, 28.5, torn), sw = o.sway || 0;
  let bot;
  if (torn > 0.05) { const a = []; for (let i = 0; i <= 12; i++) a.push(`L${n(lerp(-xw, xw, i / 12) + sw * 0.5)},${n(hem + (i % 2 ? -1 : 1) * (2 + hash(i * 3.7) * 6) * torn + (i === 4 ? -9 * torn : 0))}`); bot = a.join(" "); }
  else bot = `L${n(-xw + sw)},${hem} Q${n(-26 + sw)},${hem + 3} ${n(-17 + sw)},${hem} Q${n(-8 + sw)},${hem + 3.4} ${n(sw)},${hem + 0.6} Q${n(9 + sw)},${hem + 3.4} ${n(18 + sw)},${hem} Q${n(27 + sw)},${hem + 3} ${n(xw + sw)},${hem}`;
  return `<path d="M-15,-118 C-22,-92 -29,-50 ${n(-xw + sw)},${hem} ${bot} C29,-50 22,-92 15,-118 Z" fill="${col}"/><path d="M15,-118 C22,-92 29,-50 ${n(xw + sw)},${hem} L${n(xw - 13 + sw)},${hem + 1} C17,-50 12,-92 9,-118 Z" fill="${colS}" stroke="none" opacity="0.8"/>` +
    `<path d="M-8,-115 Q-13,-62 ${n(-17 + sw)},${hem + 2} M0,-115 Q0,-62 ${n(sw)},${hem + 2} M-12,-84 Q-20,-48 ${n(-26 + sw)},${hem + 2} M5,-90 Q9,-50 ${n(10 + sw)},${hem + 3}" stroke="${colS}" stroke-width="0.6" fill="none"/>`;
}
function jeogori(col, colS, o = {}) {
  let s = `<path d="M-16.5,-139 Q-20,-126 -17.5,-111 Q0,-107.5 17.5,-111 Q20,-126 16.5,-139 Q8,-143.5 0,-143.5 Q-8,-143.5 -16.5,-139 Z" fill="${col}"/><path d="M9,-142.6 Q14,-141.4 16.5,-139 Q20,-126 17.5,-111 Q13,-109.6 9.6,-109.2 Q12,-126 9,-142.6 Z" fill="${colS}" stroke="none" opacity="0.8"/>`;
  if (o.back) s += `<path d="M0,-142 L0,-109.6" stroke="${colS}" stroke-width="0.6" fill="none"/><path d="M-6.6,-142.4 Q0,-138.6 6.6,-142.4 L6,-146 Q0,-142.8 -6,-146 Z" fill="${col}"/>` + (o.tie ? `<path d="M16.4,-125 Q23.4,-117 21.6,-101 L18.4,-100.6 Q19.8,-115 15.4,-121.6 Z" fill="${o.tie}"/><path d="M16.2,-123 Q18.4,-113 16.2,-104.6 L13.6,-105.2 Q15.4,-113.6 14.4,-121.4 Z" fill="${o.tie}"/>` : "");
  else s += `<path d="M-3.6,-146 L0,-136.4 L3.6,-146 Z" fill="${o.neck || col}"/><path d="M7,-144 L-1.2,-126 L-4.6,-128.6 L3.6,-146 Z" fill="${col}"/><path d="M-7,-144 L3,-121.4 L6.8,-124 L-3.6,-146 Z" fill="${col}"/>` +
    `<path d="M4.6,-123 Q8.6,-108 5.4,-91 L9,-90.4 Q12.4,-108 7.8,-123.4 Z" fill="${o.tie}"/><path d="M4.2,-123 Q3.8,-110 1.2,-99 L4.4,-98.4 Q7.2,-110 7.2,-123 Z" fill="${o.tie}"/><path d="M5,-123.6 Q-3.6,-127.4 -4.6,-121.6 Q-0.6,-118 5,-123.6 Z" fill="${o.tie}"/>`;
  return s;
}
function tigerUp(C, st, t) {
  const pose = st.pose || "upright", back = (st.back ?? (pose === "climb" ? 1 : 0)) ? 1 : 0, d = clamp(st.dress ?? 0), kn = clamp(st.knock ?? 0), rc = clamp(st.reach ?? 0), torn = clamp(st.torn ?? (pose === "upright" ? 0 : 0.75)), fl = st.flour || 0;
  const skirtOn = d > 0.25, jackOn = d > 0.5, scarfOn = d > 0.85, pull = jackOn && d < 0.85 ? (0.85 - d) / 0.35 : 0, ik = `stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"`;
  const ph = (st.climbPh || 0) * Math.PI * 2, rim = clamp(st.rim || 0);
  let aR, aL, legs = [[[8, -60], [10, -32], [9, -6]], [[-8, -60], [-10, -32], [-9, -6]]], showLegs = !skirtOn;
  if (pose === "climb") { const a = Math.sin(ph) * 7; aR = [[15, -131], [28, -146 - a * 0.5], [21, -166 - a]]; aL = [[-15, -131], [-28, -140 + a * 0.5], [-22, -158 + a]]; legs = [[[9, -62], [28, -52 + a * 0.6], [24, -27 + a]], [[-9, -62], [-28, -44 - a * 0.6], [-25, -19 - a]]]; showLegs = true; }
  else if (pose === "fall") { const a = Math.sin(t * 9) * 4; aR = [[15, -131], [31, -138 + a], [45, -153 - a]]; aL = [[-15, -131], [-32, -134 - a], [-47, -147 + a]]; legs = [[[9, -62], [24, -40 - a], [37, -22]], [[-9, -62], [-23, -36 + a], [-34, -15]]]; showLegs = true; }
  else if (pull > 0) { aR = [[15, -131], [26, -147], [14, -171]]; aL = [[-15, -131], [-26, -147], [-14, -171]]; }
  else { const kb = Math.sin(t * 9) * kn * (st.rap ?? 0) * 2; aR = [[15, -131], [lerp(lerp(19, 28, kn), 25, rc), lerp(lerp(-109, -121, kn), -113, rc)], [lerp(lerp(18, 26, kn), 42, rc), lerp(lerp(-89, -150, kn), -118, rc) + kb]]; aL = [[-15, -131], [-19, -109], [-18, -89]]; }
  const hang = (J) => pose === "upright" && pull === 0 && J[2][1] > -100;
  const arm = (J, flip) => {
    const ang = Math.atan2(J[2][0] - J[1][0], -(J[2][1] - J[1][1])) * 180 / Math.PI, cf = hang(J) ? 1.12 : pose === "upright" && pull === 0 ? lerp(0.95, 0.42, Math.max(kn, rc)) : 0.5;
    const cuff = [lerp(J[1][0], J[2][0], cf), lerp(J[1][1], J[2][1], cf)];
    let s = limb(J, 10.4, C.coat) + stripesOn(J, 10.4, C.stripe, [0.22, 0.4, 0.58, 0.76, 0.92]);
    if (!(jackOn && hang(J))) s += `<g transform="translate(${n(J[2][0])},${n(J[2][1])}) rotate(${n(ang)}) scale(${flip ? -0.86 : 0.86},0.86)">${pawArt(C, { flour: fl, claws: st.claws ?? 1, spread: 0.6, t, lw: 0.6 })}</g>`;
    if (jackOn) s += limb([J[0], J[1], cuff], 13, C.white, C.whiteS) + `<path d="M${n(cuff[0] - 5.4)},${n(cuff[1] + 0.4)} l10.8,0" stroke="${C.whiteS}" stroke-width="0.7" fill="none" transform="rotate(${n(ang)} ${n(cuff[0])} ${n(cuff[1])})"/>`;
    return s;
  };
  const hind = (J, g) => limb(J, 11, C.coat) + stripesOn(J, 11, C.stripe, [0.25, 0.5, 0.75]) + (pose === "upright"
    ? `<path d="M${n(J[2][0] - 6)},-1 Q${n(J[2][0] - 7)},-8 ${n(J[2][0])},-9 Q${n(J[2][0] + g * 10)},-8 ${n(J[2][0] + g * 12)},-1 Z" fill="${C.coat}" ${ik}/><path d="M${n(J[2][0] + g * 4)},-1 l0,-3.4 M${n(J[2][0] + g * 8)},-1 l0,-3" stroke="${INK}" stroke-width="0.5" fill="none"/>`
    : `<g transform="translate(${n(J[2][0])},${n(J[2][1])}) rotate(${n(Math.atan2(J[2][0] - J[1][0], -(J[2][1] - J[1][1])) * 180 / Math.PI)}) scale(0.9)">${pawArt(C, { claws: 1, spread: 0.7, lw: 0.6 })}</g>`);
  // tail
  const tp = pose === "climb" ? [[0, -58], [-7, -34], [-17, -14], [-13, 6], [-2, 16], [5, 6]] : pose === "fall" ? [[0, -58], [-17, -74], [-31, -96], [-27, -119], [-15, -126]]
    : skirtOn ? [[3, -18], [-7, -4.5], [-24, -3], [-41, -6.5], [-51.5, -20], [-50, -36], [-40, -44], [-33, -37]] : [[0, -58], [-12, -34], [-28, -14], [-44, -10], [-54, -24], [-52, -40], [-42, -47], [-36, -40]];
  let s = tailArt(C, tp, 10.4, { len: st.tail ?? 1, t, sway: pose === "upright" ? 2 : 5 });
  if (showLegs) s += hind(legs[1], -1) + hind(legs[0], 1);
  // the body under the clothes
  if (!jackOn || !skirtOn || torn > 0.3) {
    s += `<path d="M-15.5,-135 Q-19,-116 -16,-92 Q-19,-72 -15,-56 Q0,-50 15,-56 Q19,-72 16,-92 Q19,-116 15.5,-135 Q0,-141 -15.5,-135 Z" fill="${C.coat}" ${ik}/>` + (back ? "" : `<path d="M-8,-128 Q-11,-100 -8,-70 Q0,-60 8,-70 Q11,-100 8,-128 Q0,-133 -8,-128 Z" fill="${C.cream}" stroke="none"/>`) +
      `<path d="${[-124, -112, -100, -88, -76, -64].map((y, i) => [-1, 1].map((g) => `M${g * 17.4},${y} L${g * (back ? 5 : 9.5)},${y + 1.6 + (i % 2)} L${g * 17.4},${y + 3.6} Z`).join(" ")).join(" ")}${back ? " M-0.8,-132 L0.8,-132 L0.5,-60 L-0.5,-60 Z" : ""}" fill="${C.stripe}" stroke="none"/>`;
  }
  s += `<path d="M-8.6,-147 L8.6,-147 L10,-133 L-10,-133 Z" fill="${C.coat}" ${ik}/><path d="M-9,-141.4 L-3,-140.4 L-9.4,-138.4 Z M9,-143.4 L3.6,-142 L9.4,-140.2 Z" fill="${C.stripe}" stroke="none"/>`;
  if (skirtOn) s += chima(C.white, C.whiteS, { torn });
  if (pull === 0) s += arm(aL, true);
  if (jackOn) s += `<g transform="translate(0,${n(-pull * 15)})">${jeogori(C.white, C.whiteS, { back, tie: C.jaju, neck: C.cream })}</g>`;
  if (rim > 0 && skirtOn) s += ln(`M-33,-9 C-28,-50 -21,-92 -15.4,-116 M33,-9 C28,-50 21,-92 15.4,-116`, WARM, 1.6, `opacity="${n(0.3 * rim)}"`) + (jackOn ? ln(`M-17,-136 Q-19.6,-126 -17.6,-113 M17,-136 Q19.6,-126 17.6,-113`, WARM, 1.4, `opacity="${n(0.28 * rim)}"`) : "");
  // head
  const turn = clamp(st.turn ?? 0), yaw = back ? turn : 1 + turn, hx = back ? turn * 2.5 : (1 - turn) * 2.5, hy = -154, tilt = (st.tilt || 0) + (pose === "climb" ? -30 : 0), hk = (st.headK ?? 1) * (back && d > 0.85 ? lerp(0.86, 1, turn) : 1);
  const hdr = tigerHead(C, { yaw, scarf: scarfOn, ears: st.ears ?? 0.32, grin: st.grin, talk: st.talk, blink: st.blink, look: st.look, glint: st.glint ?? 0, lw: 0.6 });
  const head = `<g transform="translate(${n(hx)},${hy}) rotate(${n(tilt)}) scale(${hk})">${hdr.svg}${rim > 0 && scarfOn && yaw < 0.4 ? ln(`M-13.4,-2 C-15,-9 -9.6,-16 0,-16.2 C9.6,-16 15,-9 13.4,-2`, WARM, 1, `opacity="${n(0.7 * rim)}"`) : ""}</g>`;
  s += head + (pull > 0 ? arm(aL, true) : "") + arm(aR, false);
  const a = tilt * Math.PI / 180, hl = (q) => [hx + (q[0] * Math.cos(a) - q[1] * Math.sin(a)) * hk, hy + (q[0] * Math.sin(a) + q[1] * Math.cos(a)) * hk];
  return { svg: s, eye: hl(hdr.eye), nose: hl(hdr.nose), head: [hx, hy], paw: [aR[2][0], aR[2][1] - 6], sw: 0.34, hk };
}
// on four legs, side on (the shape that steps onto the path); turn 1 = the minhwa pose, body in profile, face full to us
function tiger4(C, st, t) {
  const wk = st.walk == null ? 0 : 1, w = (st.walk || 0) * Math.PI * 2, rc = clamp(st.reach ?? 0), ik = `stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"`, bob = wk * Math.abs(Math.cos(w)) * 1.5;
  let pawPt = [38, -4];
  const leg = (front, far) => {
    const ph = w + (front ? 0 : Math.PI) + (far ? Math.PI : 0), sw = wk * Math.sin(ph), lift = wk * Math.max(0, Math.cos(ph)) * 7, off = far ? 8 : 0, col = far ? C.coatS : C.coat;
    let J = front ? [[30 + off, -66], [33 + off + sw * 6, -34 - lift * 0.4], [34 + off + sw * 13, -6 - lift]] : [[-44 + off, -66], [-36 + off + sw * 5, -40], [-51 + off + sw * 9, -21 - lift * 0.5], [-45 + off + sw * 13, -6 - lift]];
    const held = front && !far && rc > 0.02;
    if (held) { J = [[30, -66], [lerp(33, 49, rc), lerp(-34, -50, rc)], [lerp(34, 66, rc), lerp(-6, -52, rc)]]; pawPt = [J[2][0] + 6, J[2][1]]; }
    const f = J[J.length - 1];
    return limb(J, front ? 16.5 : 17.5, col) + stripesOn(J, 16.5, C.stripe, [0.2, 0.42, 0.64, 0.84]) + (held
      ? `<g transform="translate(${n(f[0])},${n(f[1])}) rotate(${n(lerp(150, 84, rc))}) scale(1.05)">${pawArt(C, { flour: st.flour, claws: 0.6, spread: 0.6, lw: 0.6 })}</g>`
      : `<path d="M${n(f[0] - 6.5)},${n(f[1] + 6)} Q${n(f[0] - 7.5)},${n(f[1] - 2)} ${n(f[0])},${n(f[1] - 3)} Q${n(f[0] + 11)},${n(f[1] - 2)} ${n(f[0] + 12.5)},${n(f[1] + 6)} Z" fill="${far ? C.coatS : C.cream}" ${ik}/><path d="M${n(f[0] + 4.5)},${n(f[1] + 6)} l0,-3.6 M${n(f[0] + 8.5)},${n(f[1] + 6)} l0,-3.2" stroke="${INK}" stroke-width="0.5" fill="none"/>`);
  };
  const id = `tb${UID++}`, body = spline([[38, -88], [20, -92], [-10, -90], [-40, -90], [-56, -80], [-60, -62], [-50, -46], [-20, -40], [10, -40], [35, -45], [47, -62], [48, -79]]);
  let s = leg(true, true) + leg(false, true) + tailArt(C, [[-56, -78], [-70, -71], [-84, -84], [-87, -106], [-77, -125], [-64, -121]], 10.4, { len: st.tail ?? 1, t, sway: 4 });
  s += `<g transform="translate(0,${n(-bob)})"><clipPath id="${id}"><path d="${body}"/></clipPath><path d="${body}" fill="${C.coat}" ${ik}/><g clip-path="url(#${id})" stroke="none"><path d="${spline([[-52, -48], [-20, -43], [10, -43], [36, -47], [30, -52], [0, -50], [-30, -51]])}" fill="${C.cream}"/>` +
    `<path d="${Array.from({ length: 9 }, (_, i) => { const x = 36 - i * 11.4, l = 20 + (i % 3) * 7; return `M${x - 2.6},-96 L${x + 2.6},-96 L${x + (i % 2 ? 3 : -2)},${-96 + l + 8} Z` + (i % 2 ? ` M${x - 4},-38 L${x - 0.4},-38 L${x - 3},-52 Z` : ""); }).join(" ")}" fill="${C.stripe}"/></g></g>`;
  s += leg(false, false) + leg(true, false);
  const turn = clamp(st.turn ?? 0), hk = st.headK ?? 1.5, hx = 56, hy = -95 - bob, tilt = st.tilt || 0;
  s += `<path d="M28,${n(-89 - bob)} Q42,${n(-106 - bob)} 52,${n(-106 - bob)} L60,${n(-76 - bob)} Q50,${n(-60 - bob)} 40,${n(-56 - bob)} Z" fill="${C.coat}" ${ik}/><path d="M33,${n(-90 - bob)} L39,${n(-80 - bob)} L37,${n(-93 - bob)} Z M40,${n(-66 - bob)} L46,${n(-72 - bob)} L44,${n(-62 - bob)} Z" fill="${C.stripe}" stroke="none"/>`;
  const hdr = tigerHead(C, { yaw: 1 + turn, scarf: false, ears: 0, grin: st.grin, talk: st.talk, blink: st.blink, look: st.look, glint: st.glint ?? 0, lw: 0.5 });
  s += `<g transform="translate(${hx},${n(hy)}) rotate(${n(tilt)}) scale(${hk})">${hdr.svg}</g>`;
  const a = tilt * Math.PI / 180, hl = (q) => [hx + (q[0] * Math.cos(a) - q[1] * Math.sin(a)) * hk, hy + (q[0] * Math.sin(a) + q[1] * Math.cos(a)) * hk];
  return { svg: s, eye: hl(hdr.eye), nose: hl(hdr.nose), head: [hx, hy], paw: pawPt, sw: 0.62, hk };
}
export function tiger(c, st = {}, t = 0) {
  const Z = st.Z ?? 6; if (!vis(c, Z)) return { svg: "", p: null };
  const size = st.size ?? 1, dir = st.dir ?? 1, p = P(c, st.X ?? 0, st.Y ?? 0, Z), k = p.s / 100 * size, C = tigerPal(st), rot = st.rot || 0, pose = st.pose || "upright";
  const r = pose === "stand4" ? tiger4(C, st, t) : tigerUp(C, st, t);
  const scr = (q) => { const a = rot * Math.PI / 180, x = q[0] * dir * k, y = q[1] * k; return { x: p.x + x * Math.cos(a) - y * Math.sin(a), y: p.y + x * Math.sin(a) + y * Math.cos(a) }; };
  const sh = st.shadow === false || pose === "climb" || pose === "fall" ? "" : shadow({ x: p.x, y: p.y, s: p.s * size }, r.sw), head = scr(r.head);
  return { svg: sh + `<g class="ol" transform="translate(${n(p.x)},${n(p.y)}) rotate(${n(rot)}) scale(${(k * dir).toFixed(4)},${k.toFixed(4)})">${r.svg}</g>`, eye: scr(r.eye), nose: scr(r.nose), paw: scr(r.paw), head, face: { x: head.x, y: head.y, r: 17 * k * r.hk }, p, k };
}

// ---------------------------------------------------------------- the family (grown-up proportions, long limbs, almond eyes; Joseon commoners' hanbok)
// One rig in adult cm; the children are the same rig scaled, with a bigger head. dir 1 looks right, -1 left (a 3/4 face).
const HU = {
  mother: { S: 0.97, HS: 1, LS: 1, skin: "#f3d3b6", skinS: "#dcae90", hair: "#1a1522", top: "#f6f3ec", topS: "#cdd0dc", tie: "#8a2c58", skirt: "#f6f3ec", skirtS: "#cdd0dc", iris: "#3a2418", ew: 2.8, eh: 2.5, aw: 11.5 },
  boy: { S: 0.83, HS: 1.36, LS: 0.78, skin: "#f1cba8", skinS: "#d6a684", hair: "#1c1622", top: "#6a8fc0", topS: "#4f709c", tie: "#ece5d2", legs: "#e8dec6", legsS: "#c6b99c", iris: "#2e1e16", ew: 3, eh: 3, aw: 9.6 },
  sister: { S: 0.68, HS: 1.56, LS: 0.72, skin: "#f6d5b8", skinS: "#e0b294", hair: "#1c1622", top: "#e8ba4c", topS: "#c4962e", tie: "#c2403c", skirt: "#c84c56", skirtS: "#9c343e", iris: "#2e1e16", ew: 3.1, eh: 3.3, aw: 9.2 },
};
// a wicker basket in cm, origin = the middle of its base; cakes 0..5 white rice cakes heaped in it
function basketArt(Cb, cakes = 0) {
  const ik = `stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"`;
  let s = `<path d="M-23,-11 Q-22,0.6 -13,1.8 L13,1.8 Q22,0.6 23,-11 Z" fill="${Cb.w}" ${ik}/><path d="M-21.6,-7 Q0,-2.6 21.6,-7 M-19,-2.6 Q0,1 19,-2.6 ${[-16, -9.6, -3.2, 3.2, 9.6, 16].map((x) => `M${x},-9.6 L${n(x * 0.8)},1.2`).join(" ")}" stroke="${Cb.wS}" stroke-width="0.6" fill="none"/>` +
    `<ellipse cx="0" cy="-11" rx="23" ry="4.6" fill="${Cb.wS}" ${ik}/><ellipse cx="0" cy="-10.4" rx="19.6" ry="3.2" fill="${Cb.cloth}" stroke="none"/>`;
  [[-9.5, -12.4], [0, -13], [9.5, -12.4], [-4.8, -16.8], [4.8, -16.8]].forEach(([x, y], i) => { const a = clamp(cakes - i); if (a > 0.02) s += `<g transform="translate(${x},${y}) scale(${n(a)})"><ellipse rx="5.8" ry="3.5" fill="${Cb.cake}" ${ik}/><path d="M-3.6,-1.2 Q0,-2.6 3.6,-1.2" stroke="${Cb.cakeS}" stroke-width="0.6" fill="none"/></g>`; });
  return s + `<path d="M-23,-11 A23,4.6 0 0 0 23,-11" fill="none" stroke="${INK}" stroke-width="0.6"/>`;
}
const basketPal = (warm = 0) => ({ w: T_("#cfa560", warm), wS: T_("#96703a", warm), cloth: W_("#f1ede2", warm), cake: mix(T_("#fbf8f0", warm), "#ffffff", 0.5), cakeS: T_("#d9d2c2", warm) });
function person(kind, c, st = {}, t = 0) {
  const Z = st.Z ?? 5; if (!vis(c, Z)) return { svg: "", p: null };
  const V = HU[kind], C = {}; for (const k in V) if (typeof V[k] === "string") C[k] = T_(V[k], st.warm ?? 0);
  if (kind === "mother") { C.top = W_(V.top, st.warm ?? 0); C.topS = W_(V.topS, st.warm ?? 0); C.skirt = W_(V.skirt, st.warm ?? 0); C.skirtS = W_(V.skirtS, st.warm ?? 0); C.tie = mix(C.tie, V.tie, 0.35); }
  if (st.skirt && kind === "mother") { C.skirt = T_(st.skirt, st.warm ?? 0); C.skirtS = mix(C.skirt, "#000000", 0.25); }
  const kid = kind !== "mother", fem = kind !== "boy", p = P(c, st.X ?? 0, st.Y ?? 0, Z), S = V.S * (st.size ?? 1), HS = V.HS, LS = V.LS, d = (st.dir ?? 1) < 0 ? -1 : 1, fx = d * 0.7, ik = `stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"`;
  const shock = st.shock || 0, sus = st.sus || 0, worry = Math.max(st.worry || 0, (st.shout || 0) * 0.8), shout = clamp(st.shout || 0), talk = st.talk || 0, sit = st.sit || 0, climb = clamp(st.climb || 0);
  const run = st.run ?? st.walk, mv = run == null ? 0 : 1, sw = mv ? Math.sin(run * Math.PI * 2) : 0, bob = mv ? Math.abs(Math.cos(run * Math.PI * 2)) * (st.run != null ? 4 : 1.6) : 0, stride = st.run != null ? 1 : 0.45;
  const hx = fx * 1.5, hy = -156, ex = hx + fx * 4.5, hp = (x, y) => [x * HS, -143 + (y + 143) * HS];
  const UB = 84 * (1 - LS) + (sit === 1 ? 84 * LS - 15 : sit === 2 ? 84 * LS : 0) + climb * 6;
  // ---- arms: [shoulder, elbow, wrist]; N = the near arm (the side the face turns to), F = the far one
  const L3 = (a, b, u) => a.map((q, i) => [lerp(q[0], b[i][0], u), lerp(q[1], b[i][1], u)]);
  let N = [[d * 14, -137], [d * 17.5, -115], [d * 16.5, -94]], F = [[-d * 14, -137], [-d * 17, -116], [-d * 16, -95]], finger = null, cakeHand = false;
  if (mv) { N = [[d * 14, -137], [d * 15 - sw * 7 * stride, -116], [d * 15 - sw * 15 * stride, -97 - Math.abs(sw) * 5 * stride]]; F = [[-d * 14, -137], [-d * 15 + sw * 7 * stride, -116], [-d * 15 + sw * 15 * stride, -97 - Math.abs(sw) * 5 * stride]]; }
  if (st.point > 0.01) { N = L3(N, [[d * 14, -137], [d * 23, -123], [d * 18, -146]], clamp(st.point)); if (st.point > 0.5) finger = [0, -1]; }
  if (st.give > 0.01) { N = L3(N, [[d * 14, -137], [d * 24, -121], [d * 40, -119]], clamp(st.give)); cakeHand = st.give > 0.5 && (st.cakes ?? 1) > 0; }
  if (st.basket > 0.01) F = L3(F, [[-d * 14, -137], [-d * 24, -148], [-d * 17, -171]], clamp(st.basket));
  if (st.hip > 0.01) F = L3(F, [[-d * 14, -137], [-d * 24, -119], [-d * 17, -103]], clamp(st.hip));
  if (st.poke > 0.01) { const lips = [[d * 14, -137], [d * 20, -123], [hp(ex, 0)[0] + d * 2.5, hp(0, hy + 10)[1] + 3]], out = [[d * 14, -137], [d * 26, -135], [d * 41, -140]]; if (st.poke < 0.35) { N = L3(N, lips, st.poke / 0.35); finger = [d * -0.5, -0.87]; } else { N = L3(lips, out, (st.poke - 0.35) / 0.65); finger = [d, -0.08]; } }
  if (st.latch > 0.01) N = L3(N, [[d * 14, -137], [d * 24, -122], [d * 38, -117]], clamp(st.latch));
  if (st.hold > 0.01) N = L3(N, [[d * 14, -137], [d * 22, -119], [d * 32, -111]], clamp(st.hold));
  if (shout > 0.01) F = L3(F, [[-d * 14, -137], [-d * 24, -152], [-d * 17, -176]], shout);
  if (climb > 0.01) { N = L3(N, [[d * 14, -137], [d * 17, -158], [d * 5, -180]], climb); F = L3(F, [[-d * 14, -137], [-d * 14, -152], [d * 2, -167]], climb); }
  const k = p.s / 100, lean = (st.lean || 0) + (st.run != null ? d * 7 : 0), hop = (st.hop || 0) + bob;
  if (st.reachTo) {   // the near hand goes to a screen point (a sleeve, a mouth, a latch)
    const a = -lean * Math.PI / 180, rx = (st.reachTo.x - p.x) / k, ry = (st.reachTo.y - p.y) / k, lx = (rx * Math.cos(a) - ry * Math.sin(a)) / S, ly = (rx * Math.sin(a) + ry * Math.cos(a) + hop) / S - UB;
    let dx = lx - d * 14, dy = ly + 137; const dl = Math.hypot(dx, dy) || 1, mx = 45; if (dl > mx) { dx *= mx / dl; dy *= mx / dl; }
    const bend = Math.sqrt(Math.max(0, 23 * 23 - Math.min(dl, mx) ** 2 / 4));
    N = [[d * 14, -137], [d * 14 + dx / 2 + d * Math.abs(dy) / (dl || 1) * bend * 0.6, -137 + dy / 2 + Math.abs(dx) / (dl || 1) * bend], [d * 14 + dx, -137 + dy]];
  }
  const hand = (J, fg, front) => { const w = J[2], e = J[1], l = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, ux = (w[0] - e[0]) / l, uy = (w[1] - e[1]) / l, cx = w[0] + ux * 2.6, cy = w[1] + uy * 2.6;
    return (fg ? `<path d="M${n(cx)},${n(cy)} L${n(cx + fg[0] * 6.4)},${n(cy + fg[1] * 6.4)}" stroke="${INK}" stroke-width="3.3" stroke-linecap="round" fill="none"/><path d="M${n(cx)},${n(cy)} L${n(cx + fg[0] * 6.4)},${n(cy + fg[1] * 6.4)}" stroke="${C.skin}" stroke-width="2.1" stroke-linecap="round" fill="none"/>` : "") + `<circle cx="${n(cx)}" cy="${n(cy)}" r="3.5" fill="${front ? C.skin : C.skinS}" ${ik}/>`; };
  const arm = (J, front, fg) => hand(J, fg, front) + limb(J, V.aw, front ? C.top : C.topS, front ? C.topS : null) + (cakeHand && front ? `<ellipse cx="${n(J[2][0] + d * 5)}" cy="${n(J[2][1] - 2)}" rx="5.6" ry="3.4" fill="${basketPal().cake}" ${ik}/>` : "");
  // ---- legs / skirt (floor coordinates)
  let lower = "", lap = "";
  const shoe = (x, y, g) => `<path d="M${n(x - 4.6)},${n(y)} Q${n(x - 5)},${n(y - 5)} ${n(x)},${n(y - 5.6)} Q${n(x + g * 6)},${n(y - 5)} ${n(x + g * 8.5)},${n(y)} Z" fill="${T_("#d9c690")}" ${ik}/>`;
  if (sit === 1) lap = fem ? `<path d="M-21,${n(-UB)} Q-25,${n(-18 - UB)} -10,${n(-33 - UB)} L10,${n(-33 - UB)} Q25,${n(-18 - UB)} 21,${n(-UB)} Q0,${n(4 - UB)} -21,${n(-UB)} Z" fill="${C.skirt}" ${ik}/><path d="M-9,${n(-30 - UB)} Q-14,${n(-14 - UB)} -15,${n(-2 - UB)} M6,${n(-30 - UB)} Q10,${n(-14 - UB)} 9,${n(-1 - UB)}" stroke="${C.skirtS}" stroke-width="0.6" fill="none"/>`
    : `<path d="M-20,${n(-2 - UB)} Q-24,${n(-15 - UB)} -9,${n(-20 - UB)} L9,${n(-20 - UB)} Q24,${n(-15 - UB)} 20,${n(-2 - UB)} Q0,${n(3 - UB)} -20,${n(-2 - UB)} Z" fill="${C.legs}" ${ik}/><path d="M-13,${n(-5 - UB)} Q0,${n(-12 - UB)} 13,${n(-5 - UB)}" stroke="${C.legsS}" stroke-width="0.7" fill="none"/><ellipse cx="${n(d * 15)}" cy="${n(-3 - UB)}" rx="5.4" ry="3" fill="${T_("#d9c690")}" ${ik}/>`;
  else if (sit === 2) lower = fem ? `${limb([[d * 3, 6], [d * 8, 40]], 6, W_("#f1ede2"))}${shoe(d * 8, 46, d)}<path d="M-13,-14 L13,-14 Q19,8 ${n(d * 16)},26 Q0,31 ${n(-d * 13)},22 Q-17,8 -13,-14 Z" fill="${C.skirt}" ${ik}/>`
    : `${limb([[-d * 4, 0], [d * 2, 7], [-d * 1, 44]], 11, C.legsS)}${shoe(-d * 1, 51, d)}${limb([[d * 5, 0], [d * 11, 7], [d * 8, 46]], 11.5, C.legs)}${shoe(d * 8, 53, d)}`;
  else if (climb > 0.5) lower = fem ? `<path d="M-10,-118 L10,-118 Q20,-80 ${n(d * 18)},-50 Q0,-44 ${n(-d * 14)},-56 Q-16,-90 -10,-118 Z" fill="${C.skirt}" ${ik}/>${limb([[d * 6, -54], [d * 5, -36]], 6, W_("#f1ede2"))}${shoe(d * 5, -30, d)}`
    : `${limb([[-d * 5, -84], [d * 6, -68], [-d * 2, -44]], 9, C.legsS)}${shoe(-d * 2, -38, d)}${limb([[d * 5, -84], [d * 16, -72], [d * 6, -50]], 9.5, C.legs)}${shoe(d * 6, -44, d)}`;
  else if (kind === "mother") lower = `<path d="M${n(d * 3 + sw * 5)},-1 q${d * 5},-4 ${d * 10},0 Z M${n(-d * 6 - sw * 5)},-1 q${d * 5},-4 ${d * 10},0 Z" fill="${W_("#f1ede2")}" ${ik}/>` + chima(C.skirt, C.skirtS, { sway: sw * 2.5 });
  else if (fem) { const a = [[-5 + sw * 9 * stride, -6 - Math.max(0, sw) * 5 * stride], [5 - sw * 9 * stride, -6 - Math.max(0, -sw) * 5 * stride]];
    lower = `${limb([[-5, -40], a[0]], 6, W_("#f1ede2"))}${shoe(a[0][0], a[0][1] + 6, d)}${limb([[5, -40], a[1]], 6, W_("#f1ede2"))}${shoe(a[1][0], a[1][1] + 6, d)}<path d="M-10,-118 C-14,-90 -18,-50 ${n(-20 + sw * 2)},-27 Q0,-22 ${n(20 + sw * 2)},-27 C18,-50 14,-90 10,-118 Z" fill="${C.skirt}" ${ik}/><path d="M10,-118 C14,-90 18,-50 ${n(20 + sw * 2)},-27 L${n(11 + sw * 2)},-25 C10,-50 8,-90 6,-118 Z" fill="${C.skirtS}" stroke="none" opacity="0.8"/><path d="M-5,-112 Q-8,-60 ${n(-10 + sw * 2)},-26 M2,-112 Q3,-60 ${n(3 + sw * 2)},-25" stroke="${C.skirtS}" stroke-width="0.6" fill="none"/>`; }
  else { const lg = (g, col) => { const s2 = g * sw * stride, J = [[g * 5, -84], [g * 5.5 + s2 * 10, -46 - Math.max(0, -s2) * 4], [g * 5.5 + s2 * 16 - Math.max(0, -s2) * d * 6, -9 - Math.max(0, -s2) * 9]]; return limb(J, 12.5, col) + `<path d="M${n(J[2][0] - 5.6)},${n(J[2][1] - 2.5)} l11.2,0" stroke="${C.legsS}" stroke-width="1.4" fill="none"/>` + shoe(J[2][0], J[2][1] + 9, d); }; lower = lg(-d, C.legsS) + lg(d, C.legs); }
  // ---- torso
  const neck = `<path d="M-3.6,-147 L3.6,-147 L3.2,-139 L-3.2,-139 Z" fill="${C.skinS}" ${ik}/>`;
  const torso = fem ? neck + jeogori(C.top, C.topS, { tie: C.tie, neck: C.skin })
    : neck + `<path d="M-15.5,-139 Q-18.6,-120 -16.4,-92 Q0,-88.4 16.4,-92 Q18.6,-120 15.5,-139 Q8,-143.5 0,-143.5 Q-8,-143.5 -15.5,-139 Z" fill="${C.top}"/><path d="M${n(d * 8)},-142.6 Q${n(d * 13)},-141.4 ${n(d * 15.5)},-139 Q${n(d * 18.6)},-120 ${n(d * 16.4)},-92 L${n(d * 9)},-90.4 Q${n(d * 11.6)},-120 ${n(d * 8)},-142.6 Z" fill="${C.topS}" stroke="none" opacity="0.85"/>` +
      `<path d="M-3.6,-146 L0,-136.4 L3.6,-146 Z" fill="${C.skin}"/><path d="M7,-144 L-1.2,-124 L-4.6,-126.6 L3.6,-146 Z" fill="${C.tie}"/><path d="M-7,-144 L3,-119.4 L6.8,-122 L-3.6,-146 Z" fill="${C.tie}"/><path d="M4.4,-121 Q7.6,-112 5.6,-103 L8.6,-102.6 Q10.8,-112 7.4,-121.4 Z" fill="${C.top}"/>`;
  // ---- head (head space: centre hx, hy; scaled HS about the collar)
  const open = (1 - (st.blink || 0)) * lerp(1, 1.4, shock) * (1 - sus * 0.42) * (1 - shout * 0.35) * (kind === "mother" ? 0.84 : 1), look = st.look ?? fx;
  let mouth;
  if (shout > 0.3) mouth = `<ellipse cx="${n(ex)}" cy="${n(hy + 8.6)}" rx="${n(2.6)}" ry="${n(1.4 + shout * 2.8)}" fill="#5a1f30"/><ellipse cx="${n(ex)}" cy="${n(hy + 9.8 + shout * 1.6)}" rx="1.6" ry="1" fill="#e07a86" stroke="none"/>`;
  else if (shock > 0.4 && !(talk > 0.12)) mouth = `<ellipse cx="${n(ex)}" cy="${n(hy + 8.4)}" rx="1.7" ry="${n(1.2 + shock * 1.2)}" fill="#5a1f30"/>`;
  else if (talk > 0.12) mouth = talkMouth(ex, hy + 8, 2.1, talk);
  else if (sus > 0.3) mouth = `<path d="M${n(ex - 2.2)},${n(hy + 8.6)} Q${n(ex)},${n(hy + 7.6)} ${n(ex + 2.2)},${n(hy + 8.2 - d * 0.6)}" stroke="#6a2a38" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  else { const sm = st.smile ?? (kind === "mother" ? 0.5 : 0.15); mouth = `<path d="M${n(ex - 2.3)},${n(hy + 7.8)} Q${n(ex)},${n(hy + 7.8 + 2.4 * sm - (st.sad || 0) * 2.2)} ${n(ex + 2.3)},${n(hy + 7.6)}" stroke="#6a2a38" stroke-width="0.9" fill="none" stroke-linecap="round"/>`; }
  const bY = hy - 7.4 - shock * 1.8 + sus * 1.4, bw = kind === "boy" ? 1.3 : 0.85;
  const brows = `<path d="M${n(ex - 7)},${n(bY + worry * 1.3 - (d < 0 ? sus * 1.6 : 0))} Q${n(ex - 4.6)},${n(bY - 1 + sus)} ${n(ex - 2)},${n(bY - worry * 1.5 + (d < 0 ? sus * 1.2 : 0))} M${n(ex + 2)},${n(bY - worry * 1.5 + (d > 0 ? sus * 1.2 : 0))} Q${n(ex + 4.6)},${n(bY - 1 + sus)} ${n(ex + 7)},${n(bY + worry * 1.3 - (d > 0 ? sus * 1.6 : 0))}" stroke="${mix(C.hair, INK, 0.3)}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`;
  const cap = (low) => `<path d="M${n(hx - 10.8)},${n(hy + 1)} Q${n(hx - 12.6)},${n(hy - 16)} ${n(hx - 2)},${n(hy - 17.5)} Q${n(hx + 9)},${n(hy - 19)} ${n(hx + 11.2)},${n(hy - 6)} L${n(hx + 10.6)},${n(hy + 1)} Q${n(hx + 8.6 - fx * 3)},${n(hy - low)} ${n(hx + fx * 4.5)},${n(hy - low - (low > 9 ? 3.2 : 1.6))} Q${n(hx - 8.6 - fx * 3)},${n(hy - low)} ${n(hx - 10.8)},${n(hy + 1)} Z" fill="${C.hair}"/>`;
  let hairBack = "", hairFront = "", behind = "";
  if (kind === "mother") {
    hairBack = `<path d="M${n(hx - d * 18)},${n(hy + 5.2)} L${n(hx - d * 4)},${n(hy + 9.8)}" stroke="${INK}" stroke-width="2" stroke-linecap="round"/><path d="M${n(hx - d * 18)},${n(hy + 5.2)} L${n(hx - d * 4)},${n(hy + 9.8)}" stroke="${T_(TG.pin)}" stroke-width="1.1" stroke-linecap="round"/><circle cx="${n(hx - d * 18.4)}" cy="${n(hy + 5.1)}" r="1.3" fill="${T_(TG.jade)}" ${ik}/><circle cx="${n(hx - d * 10.6)}" cy="${n(hy + 7.6)}" r="5.4" fill="${C.hair}"/>`;
    hairFront = cap(10.5) + `<path d="M${n(hx + fx * 4.5)},${n(hy - 13.4)} Q${n(hx + fx * 3)},${n(hy - 16)} ${n(hx + fx * 1.5)},${n(hy - 18)}" stroke="${mix(C.hair, "#8890b0", 0.45)}" stroke-width="0.6" fill="none"/>`;
    if (st.scarf) hairFront += `<path d="M${n(hx - 11.6)},${n(hy - 3)} Q${n(hx - 13.6)},${n(hy - 17)} ${n(hx - 2)},${n(hy - 18.8)} Q${n(hx + 10)},${n(hy - 20)} ${n(hx + 12)},${n(hy - 5)} Q${n(hx + fx * 4)},${n(hy - 13.5)} ${n(hx - 11.6)},${n(hy - 3)} Z" fill="${W_(TG.scarf, st.warm ?? 0)}" ${ik}/><circle cx="${n(hx - d * 11.6)}" cy="${n(hy + 5)}" r="4.4" fill="${W_(TG.scarf, st.warm ?? 0)}" ${ik}/><path d="M${n(hx + 11.2)},${n(hy - 6.4)} Q${n(hx + fx * 4)},${n(hy - 14.7)} ${n(hx - 10.8)},${n(hy - 4.4)}" stroke="${C.tie}" stroke-width="0.9" fill="none" stroke-linecap="round"/>`;
  } else if (kind === "boy") {
    hairFront = cap(7.4) + [-7, -3.4, 0.4, 4.2].map((x, i) => `<path d="M${n(hx + x + fx * 3)},${n(hy - 9.4)} l${n(1.5)},${n(3.6 + (i % 2) * 1.4)} l1.9,-3.9 Z" fill="${C.hair}" stroke="none"/>`).join("") + `<path d="M${n(hx - 1)},${n(hy - 17.6)} q0.8,-3.4 3.4,-3.6 q-1.6,1.6 -1,3.4 Z" fill="${C.hair}"/>`;
    hairBack = `<path d="M${n(hx - d * 10.6)},${n(hy - 3)} Q${n(hx - d * 13.4)},${n(hy + 5)} ${n(hx - d * 9.6)},${n(hy + 10)} L${n(hx - d * 5)},${n(hy + 8)} Z" fill="${C.hair}"/>`;
  } else {
    hairFront = cap(9) + `<path d="M${n(hx + fx * 4.5)},${n(hy - 11.4)} Q${n(hx + fx * 3)},${n(hy - 15)} ${n(hx + fx * 1.2)},${n(hy - 17.8)}" stroke="${mix(C.hair, "#8890b0", 0.45)}" stroke-width="0.6" fill="none"/>`;
    const b0 = hp(hx - d * 9.4, hy + 7);
    behind = [0, 1, 2, 3, 4, 5].map((i) => `<ellipse cx="${n(b0[0] - d * (1.5 + Math.sin(i * 0.8) * 1.6))}" cy="${n(b0[1] + 2 + i * 5.6)}" rx="3.4" ry="3.8" transform="rotate(${i % 2 ? 22 : -22} ${n(b0[0] - d * 1.5)} ${n(b0[1] + 2 + i * 5.6)})" fill="${C.hair}"/>`).join("") + `<path d="M${n(b0[0] - d * 1.5 - 4)},${n(b0[1] + 33)} l4,3 l4,-3 l-1.2,9 l-2.8,-3.4 l-2.8,3.4 Z" fill="${C.tie}"/>`;
    hairBack = `<circle cx="${n(hx - d * 9.4)}" cy="${n(hy + 5)}" r="4" fill="${C.hair}"/>`;
  }
  const tiltH = (st.nod || 0) * d - shout * 30 * d + (st.tilt || 0);
  const head = `<g transform="rotate(${n(tiltH)} 0 -143) translate(0,-143) scale(${HS}) translate(0,143)">${hairBack}
    <path d="M${n(hx - fx * 9.6)},${n(hy - 3)} q${n(-fx * 4)},-0.5 ${n(-fx * 3.4)},4.5 q${n(fx * 0.4)},3 ${n(fx * 3.4)},2.6 Z" fill="${C.skin}"/>
    <path d="${headPath(hx, hy, 10.5, kid ? 11.6 : 12.6, fx, 1.05)}" fill="${C.skin}"/>${hairFront}${brows}
    ${eye(ex - 4.3, hy - 1.4, fx < 0 ? V.ew - 0.5 : V.ew, V.eh, look, open, -1, C.iris)}${eye(ex + 4.3, hy - 1.4, fx > 0 ? V.ew - 0.5 : V.ew, V.eh, look, open, 1, C.iris)}
    ${kind === "mother" ? `<path d="M${n(ex - 6.4)},${n(hy + 1.9)} q2,1 4,0.4 M${n(ex + 2.4)},${n(hy + 2.3)} q2,0.6 4,-0.4" stroke="${C.skinS}" stroke-width="0.6" fill="none" stroke-linecap="round"/>` : ""}
    <path d="M${n(ex + fx * 1.5)},${n(hy + 1.6)} q${n(fx * 1.3)},2.3 ${n(-fx * 0.6)},3.1" stroke="${C.skinS}" stroke-width="0.8" fill="none" stroke-linecap="round"/>
    <ellipse cx="${n(ex - 6.5)}" cy="${n(hy + 4.6)}" rx="2.1" ry="1.2" fill="#f08a96" opacity="${kid ? 0.5 : 0.3}" stroke="none"/><ellipse cx="${n(ex + 6.5)}" cy="${n(hy + 4.6)}" rx="2.1" ry="1.2" fill="#f08a96" opacity="${kid ? 0.5 : 0.3}" stroke="none"/>
    ${mouth}</g>`;
  // ---- the basket: on the head, or on the far hip
  const Cb = basketPal(st.warm ?? 0), hTop = hp(hx, hy - 13.4);
  const bHead = st.basket > 0.5 ? `<ellipse cx="${n(hTop[0])}" cy="${n(hTop[1] + 0.6)}" rx="8" ry="2.4" fill="${C.top}" ${ik}/><g transform="translate(${n(hTop[0])},${n(hTop[1] - 1.6)})">${basketArt(Cb, st.cakes ?? 5)}</g>` : "";
  const bHip = st.hip > 0.5 ? `<g transform="translate(${n(-d * 22)},-97) rotate(${n(-d * 14)})">${basketArt(Cb, st.cakes ?? 5)}</g>` : "";
  const upper = `${behind}${st.basket > 0.5 ? "" : bHip + arm(F, false)}${torso}${lap}${head}${bHead}${st.basket > 0.5 ? arm(F, false) : ""}${arm(N, true, finger)}`;
  const svg = (sit === 2 || climb > 0.5 || st.shadow === false ? "" : shadow(p, kid ? 0.24 : 0.32)) + `<g class="ol" transform="${place(p, lean)} translate(0,${n(-hop * k)}) scale(${S})"><g transform="scale(1,${LS})">${lower}</g><g transform="translate(0,${n(UB)})">${upper}</g></g>`;
  const scr = (lx, ly) => toScreen(p, lean, lx * S, (ly + UB) * S - hop), hc = hp(hx, hy), tipL = finger ? [N[2][0] + (finger[0] * 9), N[2][1] + finger[1] * 9] : N[2];
  const fc = scr(hc[0], hc[1]);
  return { svg, p, k, face: { x: fc.x, y: fc.y, r: 13 * HS * S * k }, mouth: scr(hp(ex, 0)[0], hp(0, hy + 8)[1]), hand: scr(N[2][0], N[2][1]), tip: scr(tipL[0], tipL[1]), sleeve: scr(d * 17, -116), top: scr(hTop[0], hTop[1]) };
}
export const mother = (c, st, t) => person("mother", c, st, t);
export const boy = (c, st, t) => person("boy", c, st, t);
export const sister = (c, st, t) => person("sister", c, st, t);
// the empty basket on the path, on its side, her white head cloth beside it
export function basketProp(c, o = {}) {
  const Z = o.Z ?? 6; if (!vis(c, Z)) return "";
  const p = P(c, o.X ?? 0, 0, Z), k = p.s / 100, tp = clamp(o.tipped ?? 1), Cb = basketPal(o.warm ?? 0), ik = `stroke="${INK}" stroke-width="0.6" stroke-linejoin="round"`;
  let s = shadow({ x: p.x, y: p.y, s: p.s }, 0.3) + `<g class="ol" transform="translate(${n(p.x)},${n(p.y)}) scale(${k.toFixed(4)})">`;
  if (tp < 0.5) s += `<g transform="rotate(${n(tp * 40)})">${basketArt(Cb, o.cakes ?? 0)}</g>`;
  else s += `<g transform="rotate(${n((1 - tp) * -30)})"><path d="M7,-45 Q-17,-43 -19,-22.5 Q-17,-2 7,0 Z" fill="${Cb.w}" ${ik}/><path d="M-6,-42 Q-13,-22 -6,-3 M-14,-34 Q-19,-22 -14,-10 M-18.6,-22.5 L7,-22.5 M-16,-33 L7,-33 M-16,-12 L7,-12" stroke="${Cb.wS}" stroke-width="0.6" fill="none"/>` +
    `<ellipse cx="7" cy="-22.5" rx="12.5" ry="22.5" fill="${Cb.wS}" ${ik}/><ellipse cx="7.6" cy="-22.5" rx="9.6" ry="19" fill="${mix(Cb.wS, "#0a0610", 0.55)}" stroke="none"/><path d="M4,-6 Q16,-3 30,2 Q22,6 8,4 Q0,2 4,-6 Z" fill="${Cb.cloth}" ${ik}/></g>` +
    `<g stroke="none" fill="${Cb.cake}"><circle cx="27" cy="-1" r="0.9"/><circle cx="33" cy="1.4" r="0.7"/><circle cx="21" cy="3" r="0.6"/></g>`;
  if (o.scarf ?? 1) s += `<g transform="translate(46,0)"><path d="${spline([[0, -3], [10, -8], [22, -5], [34, -9], [46, -3], [52, 1], [40, 4], [26, 2], [12, 5], [2, 3]])}" fill="${W_(TG.scarf, o.warm ?? 0)}" ${ik}/><path d="M3,2.6 Q12,5.4 26,2.4 Q34,1.6 43,3.6" stroke="${mix(T_(TG.jaju), TG.jaju, 0.35)}" stroke-width="0.9" fill="none"/><path d="M8,-5 Q18,0 30,-6 M24,2 Q34,-2 44,0" stroke="${W_(TG.scarfS, o.warm ?? 0)}" stroke-width="0.7" fill="none"/></g>`;
  return s + `</g>`;
}

// ---------------------------------------------------------------- the hill path (dusk, then night): she walks the crest, the far ridges stack up behind
export const HILLS = { z: 7, mother: { X: -1.5, Z: 7 }, tiger: { X: 1.5, Z: 7 }, basket: { X: -0.3, Z: 6.7 },
  cam: { wide: { x: 0, y: 2.2, z: -3.4, h0: 1300 }, two: { x: 0, y: 1.25, z: 2.7, h0: 1200 }, face: { x: 1.95, y: 1.25, z: 5.25, h0: 1000 }, ground: { x: 0.2, y: 0.8, z: 4.6, h0: 1100 }, moon: { x: 0.3, y: 0.5, z: 3.8, h0: 1260 } } };
export function hills(c, t = 0, o = {}) {
  const hl = o.hill ?? 0, sd = hl * 7.3, fl = hl % 2 ? -1 : 1, sk = skyBack(c, t, { moon: o.moon, sun: o.sun }), hy = sk.hy, cz = 11;
  let s = sk.svg + flat(ridgeD(c, hy + 30, 2 + sd, 360, 1.5), M.hill[0]) + mistBand(hy - 60, 0.1, 31) + flat(ridgeD(c, hy + 70, 5 + sd, 250, 3), M.hill[1]) + mistBand(hy + 10, 0.1, 33);
  for (let i = 0; i < 7; i++) s += pine(c, { X: c.x + (i - 3) * 9 + jit(i + sd, 3), Y: -6 + hash(i * 3 + sd) * 3, Z: 46, h: 7 + hash(i + sd) * 4, seed: i + hl, lean: jit(i * 5 + sd, 0.7), dark: true });
  s += flat(ridgeD(c, hy + 125, 9 + sd, 170, 6), M.hill[2]);
  const yc = P(c, c.x, 0, cz).y, li = clamp(o.lights ?? 0);
  if (li > 0.01) { const lx = W / 2 + fl * 210, ly = yc - 64, dkc = mix(M.hill[2], "#000000", 0.35); s += flat(spline([[lx - 52, ly + 2], [lx - 44, ly - 14], [lx, ly - 25], [lx + 44, ly - 14], [lx + 52, ly + 2]]), dkc) + flat(`M${lx - 40},${ly} h80 v18 h-80 Z`, dkc) + `<rect x="${lx - 9}" y="${ly + 3}" width="16" height="14" fill="${FIREL}" opacity="${n(li)}"/><rect x="${lx - 31}" y="${ly + 6}" width="9" height="7" fill="${FIRE}" opacity="${n(li * 0.8)}"/>` + lightBlobs(lx, ly + 8, [110, 54], FIRE, [0.16 * li, 0.3 * li], 77); }
  // the crest we stand on
  const top = []; for (let X = c.x - 13; X <= c.x + 13; X += 0.6) top.push(P(c, X, -0.03 * (X - 0.6 * fl) ** 2 + 0.14 * Math.sin(X * 0.9 + sd), cz));
  s += `<path d="M-40,${H + 40} L${top.map(pt).join(" L")} L${W + 40},${H + 40} Z" fill="${S_(GC.grass)}"/>` + ln("M" + top.map(pt).join(" L"), S_(GC.grassL), 5, `opacity="0.8"`);
  s += pine(c, { X: -3.5 * fl, Z: 9.8, h: 5.2, seed: 3 + hl, lean: 0.75 * fl }) + pine(c, { X: 4.1 * fl, Z: 10.3, h: 4.2, seed: 8 + hl, lean: -0.55 * fl });
  const pz = (X) => HILLS.z + 0.28 * Math.sin(X * 0.45 + sd), pa = [], pb = [];
  for (let X = c.x - 10; X <= c.x + 10; X += 0.5) { pa.push(P(c, X, 0, pz(X) + 0.55)); pb.unshift(P(c, X, 0, Math.max(c.z + NEAR + 0.1, pz(X) - 0.55))); }
  s += flat("M" + [...pa, ...pb].map(pt).join(" L") + " Z", S_(GC.path)) + ln("M" + pb.map(pt).join(" L"), S_(GC.yardD), 2.5, `opacity="0.5"`);
  for (let i = 0; i < 16; i++) { const X = c.x + jit(i * 2.9 + sd, 7), q = P(c, X, 0, pz(X) + jit(i * 4.1, 0.4)); s += ell(q.x, q.y, q.s * (0.04 + hash(i) * 0.05), q.s * 0.02, S_(GC.yardD), `opacity="0.6"`); }
  for (let i = 0; i < 34; i++) { const X = c.x + jit(i * 3.7 + sd, 8), up = hash(i * 1.3) > 0.45, Z = up ? lerp(pz(X) + 0.8, cz - 0.4, hash(i * 2.2)) : lerp(Math.max(c.z + 0.9, 4.4), pz(X) - 0.8, hash(i * 2.2)); if (!vis(c, Z)) continue; const q = P(c, X, 0, Z); s += tuft(q.x, q.y, q.s * 0.2, i * 5 + sd, S_(up ? GC.grassL : GC.grassD)); }
  [[-2.3 * fl, 8.2, 0.34], [2.6 * fl, 8.6, 0.24]].forEach(([X, Z, r], i) => { const q = P(c, X, 0, Z); s += shp(ring(q.x, q.y - r * q.s * 0.5, r * q.s, 80 + i + hl, 0.14, 10, 0.62), S_(GC.stone[i]), LW(q.s)) + flat(ring(q.x - r * q.s * 0.2, q.y - r * q.s * 0.75, r * q.s * 0.55, 84 + i, 0.14, 9, 0.4), S_(GC.stone[3]), `opacity="0.7"`); });
  const nz = Math.max(c.z + 0.7, 4.4), dkg = mul(S_(GC.grassD), "#a8a8b8");
  let f = band(wline(P(c, 0, 0, nz).y + 30, 15 + hl, 12, 130), dkg);
  for (let i = 0; i < 9; i++) { const q = P(c, c.x + (i - 4) * 0.42 + jit(i + sd, 0.15), 0, nz + 0.1); f += tuft(q.x, q.y + 40, q.s * 0.3, 40 + i * 3, dkg); }
  return { back: s, front: f, moon: sk.moon };
}

// ---------------------------------------------------------------- the well and its persimmon tree (bare autumn branches, a few fruit)
export const WELL = { z: 7.6, well: { X: -1.25, Z: 7.0, r: 0.62, h: 0.6 }, tree: { X: 0.95, Z: 7.6 }, climb: { X: 0.93, Y: 1.2, Z: 7.55 }, branch: [{ X: -0.2, Y: 5.2, Z: 7.6 }, { X: -0.85, Y: 5.3, Z: 7.6 }], door: { X: -3.7, Z: 12.5 }, run: { X: -2.2, Z: 9.5 },
  cam: { wide: { x: -0.5, y: 1.6, z: 0.2, h0: 1260 }, trunk: { x: 0.85, y: 2.3, z: 5.0, h0: 1000 }, top: { x: -0.5, y: 5.6, z: 5.0, h0: 1120 }, down: { down: true } } };
function persimmonTree(c, t) {
  const b = board(c, 0, 0, WELL.z), bark = S_("#6a5444"), barkD = S_("#3c2e26"), barkL = S_("#9a8672"), sc = (a) => a.map(([x, y]) => [b.x(x), b.y(y)]), wk = (a) => a.map((w) => w * b.k);
  const br = (pts, ws) => `<path d="${ribbon(sc(pts), wk(ws))}" fill="${bark}" stroke="${INK}" stroke-width="${b.lw}" stroke-linejoin="round"/>`;
  const twig = (x, y, dx, dy, fruit, i) => ln(`M${b.pt(x, y)} Q${b.pt(x + dx * 0.5, y + dy * 0.7)} ${b.pt(x + dx, y + dy)}`, barkD, Math.max(2, b.k * 0.035)) + (fruit ? `<circle cx="${n(b.x(x + dx))}" cy="${n(b.y(y + dy - 0.08))}" r="${n(b.k * 0.075)}" fill="${mix(S_("#f08a2a"), "#f08a2a", 0.35)}" stroke="${INK}" stroke-width="${b.lw}"/><path d="M${b.pt(x + dx - 0.04, y + dy - 0.02)} l${n(b.k * 0.04)},${n(-b.k * 0.03)} l${n(b.k * 0.04)},${n(b.k * 0.03)}" stroke="${S_("#5a6a3a")}" stroke-width="${n(Math.max(1.5, b.k * 0.02))}" fill="none"/>`
    : `<ellipse cx="${n(b.x(x + dx))}" cy="${n(b.y(y + dy) + Math.sin(t * 1.3 + i) * 2)}" rx="${n(b.k * 0.09)}" ry="${n(b.k * 0.045)}" transform="rotate(${n(30 + i * 40)} ${n(b.x(x + dx))} ${n(b.y(y + dy))})" fill="${S_(i % 2 ? "#c8683a" : "#d89a3c")}" stroke="${INK}" stroke-width="${b.lw * 0.8}"/>`);
  let s = "";
  [[1.5, 6.6, 0.5, 0.7, 1], [2.0, 7.0, 0.6, 0.3, 0], [-0.3, 7.0, -0.5, 0.5, 1], [-1.0, 7.8, -0.4, 0.6, 0], [2.5, 4.5, 0.4, -0.5, 1], [3.3, 5.1, 0.5, 0.4, 0], [1.7, 4.3, 0.2, 0.6, 0], [-1.5, 5.3, -0.2, -0.6, 1], [-2.4, 5.75, -0.5, -0.3, 0], [-2.0, 5.5, 0.1, 0.7, 1], [-3.0, 6.4, -0.5, 0.5, 1], [0.1, 5.05, 0.2, -0.55, 1], [-1.0, 5.2, 0.3, 0.75, 0], [0.5, 6.4, -0.6, 0.3, 0]].forEach(([x, y, dx, dy, f], i) => { s += twig(x, y, dx, dy, f, i); });
  s += br([[0.6, 5.6], [1.2, 6.4], [2.0, 7.0], [2.6, 7.9]], [0.2, 0.15, 0.1, 0.04]) + br([[0.5, 6.2], [-0.3, 7.0], [-1.0, 7.8], [-1.3, 8.6]], [0.18, 0.13, 0.08, 0.03]) + br([[0.95, 3.7], [1.7, 4.3], [2.5, 4.5], [3.3, 5.1], [3.9, 5.9]], [0.28, 0.2, 0.15, 0.09, 0.03]);
  s += br([[0.82, 4.7], [0.2, 5.02], [-0.6, 5.16], [-1.5, 5.3], [-2.4, 5.75], [-3.0, 6.4], [-3.4, 7.2]], [0.32, 0.27, 0.23, 0.18, 0.12, 0.07, 0.03]);
  const tr = [[0.95, -0.05], [0.9, 1.2], [1.02, 2.4], [0.92, 3.6], [0.8, 4.6], [0.62, 5.4], [0.5, 6.4], [0.45, 7.6], [0.5, 8.8]];
  s += `<path d="${ribbon(sc(tr), wk([1.0, 0.64, 0.58, 0.52, 0.46, 0.36, 0.26, 0.16, 0.05]))}" fill="${bark}" stroke="${INK}" stroke-width="${b.lw * 1.2}" stroke-linejoin="round"/>`;
  s += flat(ribbon(sc(tr.slice(0, 7).map(([x, y], i) => [x + [0.3, 0.2, 0.18, 0.16, 0.14, 0.1, 0.07][i], y])), wk([0.3, 0.2, 0.19, 0.17, 0.15, 0.12, 0.08])), barkD, `opacity="0.55"`);
  for (let i = 0; i < 16; i++) { const u = 0.03 + hash(i * 2.7) * 0.6, q = crPt(tr, u), ox = jit(i * 5.3, 0.2); s += ln(`M${b.pt(q[0] + ox, q[1])} q${n(jit(i, 5))},${n(-b.k * 0.16)} ${n(jit(i + 3, 4))},${n(-b.k * (0.3 + hash(i) * 0.25))}`, ox < -0.05 ? barkL : barkD, Math.max(1.5, b.k * 0.014), `opacity="0.8"`); }
  s += shp(ring(b.x(0.84), b.y(2.9), b.k * 0.09, 12, 0.12, 9, 1.4), barkD, b.lw) + flat(`M${b.pt(0.3, 0)} Q${b.pt(0.6, 0.5)} ${b.pt(0.66, 0.9)} L${b.pt(0.5, 0.2)} Z M${b.pt(1.6, 0)} Q${b.pt(1.3, 0.4)} ${b.pt(1.22, 0.8)} L${b.pt(1.36, 0.1)} Z`, bark);
  return s;
}
export function well(c, t = 0, o = {}) {
  if (c.down) return wellDown(t, o);
  const K = WELL, Wl = K.well, sk = skyBack(c, t, { moon: o.moon ?? [250, 330, 130] }), gy = P(c, 0, 0, 60).y;
  let s = sk.svg + flat(ridgeD(c, gy + 6, 4, 260, 2), M.hill[0]) + flat(ridgeD(c, gy + 12, 9, 150, 5), M.hill[1]) + mistBand(gy, 0.08, 35);
  s += `<rect x="-40" y="${n(gy)}" width="${W + 80}" height="${n(H - gy + 40)}" fill="${S_(GC.yard)}"/>`;
  const wb = board(c, 0, 0, 15.5); s += shp(rect(wb, -24, 0, 24, 1.1), S_(GC.stone[2]), wb.lw) + flat(rect(wb, -24, 1.1, 24, 1.3), S_(GC.thatchS));
  s += smallHouse(c, { X: K.door.X, Z: K.door.Z, door: o.door ?? 0, glow: 0.7, doorX: 0.7 }) + jar(c, { X: -1.2, Z: 12, size: 0.9 }) + jar(c, { X: -0.5, Z: 11.6, size: 1.1 });
  s += band(wline(P(c, 0, 0, Math.max(c.z + 1.5, 5.2)).y, 17, 8, 150), S_(GC.yardD), `opacity="0.55"`);
  for (let i = 0; i < 16; i++) { const Z = lerp(Math.max(c.z + 1.2, 3), 11, hash(i * 2.2)), q = P(c, c.x + jit(i * 3.1, 5), 0, Z); s += tuft(q.x, q.y, q.s * 0.17, i * 7, S_(GC.grassD)); }
  // the well: a ring of stacked stones, black water
  if (vis(c, Wl.Z - Wl.r)) {
    const q = P(c, Wl.X, Wl.h, Wl.Z), q0 = P(c, Wl.X, 0, Wl.Z), rx = Wl.r * q.s, sq = clamp((c.y - Wl.h) / (Wl.Z - c.z)) * 0.9 + 0.03, ry = rx * sq, ry0 = rx * clamp(c.y / (Wl.Z - c.z)) * 0.9;
    s += ell(q0.x, q0.y + ry0 * 0.5, rx * 1.35, ry0 * 1.5 + 6, "url(#softq)");
    s += shp(`M${n(q.x - rx)},${n(q.y)} L${n(q0.x - rx)},${n(q0.y)} A${n(rx)},${n(ry0)} 0 0 0 ${n(q0.x + rx)},${n(q0.y)} L${n(q.x + rx)},${n(q.y)} Z`, S_(GC.stone[2]), LW(q.s) * 1.2);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) { const a = (i + (r % 2) * 0.5) / 7 * Math.PI, yy = lerp(q.y, q0.y, (r + 0.5) / 3), ryy = lerp(ry, ry0, (r + 0.5) / 3), px = q.x - Math.cos(a) * rx * 0.97, py = yy + Math.sin(a) * ryy; s += shp(ring(px, py, rx * 0.2 * (0.55 + 0.45 * Math.sin(a)), r * 9 + i, 0.12, 8, 0.6), S_(GC.stone[(i + r) % 4]), LW(q.s) * 0.8); }
    s += shp(`M${n(q.x - rx)},${n(q.y)} A${n(rx)},${n(ry)} 0 0 1 ${n(q.x + rx)},${n(q.y)} A${n(rx)},${n(ry)} 0 0 1 ${n(q.x - rx)},${n(q.y)} Z`, S_(GC.stone[3]), LW(q.s) * 1.2) + ell(q.x, q.y + ry * 0.12, rx * 0.74, ry * 0.7, "#05091c", `stroke="${INK}" stroke-width="${LW(q.s)}"`) + ell(q.x - rx * 0.2, q.y + ry * 0.2, rx * 0.2, ry * 0.16, MOONC, `opacity="${n(0.5 * M.moon)}"`);
  }
  s += persimmonTree(c, t);
  let f = "";
  [[-1.3, 1.5, 0.3], [1.35, 1.6, 0.26]].forEach(([fx, fz, r], j) => { const q = P(c, c.x + fx, 0, c.z + fz); if (q.y < H + 200) f += tuft(q.x, q.y + 20, q.s * r, 90 + j * 5, mul(S_(GC.grassD), "#9090a0")); });
  return { back: s, front: f, water: null, moon: sk.moon };
}
// looking straight down into the well: the sky, the branch and whoever is on it, then whoever leans over the rim
function wellDown(t, o) {
  const cx = W / 2, cy = 930, R = 492, rf = o.reflect || ["moon", "branch"], has = (k) => rf.find((q) => q === k || q.kind === k), ik = `stroke="${INK}" stroke-width="3"`;
  let s = `<rect width="${W}" height="${H}" fill="${S_("#4a443c")}"/>`;
  for (let r = 2; r >= 0; r--) { const N = 13 + r * 4, rr = R + 60 + r * 150; for (let i = 0; i < N; i++) { const a = (i + r * 0.4) / N * Math.PI * 2; s += shp(ring(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 88 + hash(i * 3 + r) * 26, r * 20 + i, 0.14, 10, 0.86), S_(GC.stone[(i + r) % 4]), 3); } }
  s += `<circle cx="${cx}" cy="${cy}" r="${R + 14}" fill="#070a18" ${ik}/>`;
  const id = `kw${UID++}`;
  let w = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${mix(M.sky[1], "#060a20", 0.35)}"/>` + flat(ring(cx - 40, cy - 110, R * 0.86, 3, 0.1, 14), M.sky[2], `opacity="0.75"`) + flat(ring(cx - 90, cy - 190, R * 0.55, 7, 0.1, 12), M.sky[3], `opacity="0.5"`);
  for (let i = 0; i < 26; i++) w += `<circle cx="${n(cx + jit(i * 3.3, R * 0.9))}" cy="${n(cy + jit(i * 7.1, R * 0.9))}" r="${n(1.6 + hash(i) * 2)}" fill="#e6eeff" opacity="${n((0.4 + 0.5 * Math.sin(t * 1.5 + i)) * M.star)}"/>`;
  const wob = (i) => Math.sin(t * 1.1 + i) * 3;
  if (has("moon")) w += flat(ring(cx - 190 + wob(1), cy - 215, 190, 5, 0.06, 16), MOONC, `opacity="0.1"`) + flat(ring(cx - 190 + wob(1), cy - 215 + wob(2) * 0.5, 104, 3, 0.02, 22), MOONC, `opacity="0.95"`) + flat(ring(cx - 222, cy - 236, 24, 4, 0.1, 10), "#e9dcc0") + flat(ring(cx - 160, cy - 180, 16, 6, 0.1, 10), "#e9dcc0");
  const kd = has("kids"), tg = has("tiger"), brd = mix(M.hill[2], "#05060f", 0.5);
  if (kd && (kd.a ?? 1) > 0.02) {   // two small faces up in the branches
    const a = clamp(kd.a ?? 1), kc = (x, y) => ({ x: -(x - W / 2) / 430, y: 0, z: 0, h0: y, f: 430 });
    w += `<g opacity="${n(a)}">` + person("boy", kc(cx + 96, cy - 92 + wob(3)), { X: 0, Z: 1, dir: -1, sit: 2, shock: kd.shock ?? 0.6, look: -0.3, shadow: false }, t).svg + person("sister", kc(cx - 34, cy - 60 + wob(4)), { X: 0, Z: 1, dir: 1, sit: 2, shock: kd.shock ?? 0.6, look: 0.3, shadow: false }, t).svg + `</g>`;
  }
  if (has("branch")) {
    const bp = [[cx + R + 40, cy - 250], [cx + 260, cy - 150], [cx + 60, cy - 72], [cx - 150, cy - 40], [cx - 330, cy - 80], [cx - 470, cy - 170]];
    w += `<path d="${ribbon(bp, [70, 58, 46, 36, 24, 8])}" fill="${brd}"/>` + [[cx + 300, cy - 170, 60, -150], [cx + 180, cy - 115, -70, 120], [cx - 60, cy - 50, 40, 130], [cx - 240, cy - 50, -70, -120], [cx - 380, cy - 110, -30, 110], [cx + 420, cy - 220, -20, -140]].map(([x, y, dx, dy], i) => ln(`M${x},${y} q${dx * 0.3},${dy * 0.7} ${dx},${dy}`, brd, 12) + (i % 2 ? `<circle cx="${x + dx}" cy="${y + dy + 16}" r="19" fill="${mix(S_("#f08a2a"), "#f08a2a", 0.3)}" stroke="${brd}" stroke-width="3"/>` : "")).join("");
  }
  if (tg && (tg.a ?? 1) > 0.02) {   // its own face, rising over the near rim
    const a = clamp(tg.a ?? 1), C = tigerPal({}), hk = 13.5, ty = cy + R + 250 - a * 560 + wob(5), hdr = tigerHead(C, { yaw: 2, scarf: tg.scarf ?? true, ears: 0.6, grin: tg.grin ?? 1, talk: tg.talk, blink: tg.blink, look: 0, glint: 0.8, lw: 0.4 });
    w += `<g class="ol" transform="translate(${cx + 20},${n(ty)}) scale(${hk})"><path d="M-30,60 Q-28,22 -12,12 L12,12 Q28,22 30,60 Z" fill="${C.white}"/><path d="M-9,10 L9,10 L8,18 L-8,18 Z" fill="${C.coat}"/>${hdr.svg}</g>`;
  }
  w += `<circle cx="${cx}" cy="${cy}" r="${R}" fill="#0a1638" opacity="0.2"/>`;
  for (let i = 0; i < 3; i++) { const f = ((t * 0.22 + i / 3) % 1 + 1) % 1; w += `<ellipse cx="${cx + 70}" cy="${cy + 190}" rx="${n(40 + f * 380)}" ry="${n(26 + f * 250)}" fill="none" stroke="#dbe6ff" stroke-width="${n(5 - f * 3)}" opacity="${n((1 - f) * 0.4)}"/>`; }
  for (let i = 0; i < 9; i++) w += ln(`M${n(cx + jit(i * 5.1, R * 0.8))},${n(cy + jit(i * 2.3, R * 0.8))} h${n(60 + hash(i) * 120)}`, "#dbe6ff", 3, `opacity="${n(0.12 + hash(i + 4) * 0.14)}"`);
  s += `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${R}"/></clipPath><g clip-path="url(#${id})">${w}</g><circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#8fa8d8" stroke-width="4" opacity="0.5"/>`;
  return { back: s, front: "", water: { x: cx, y: cy, r: R } };
}

// ---------------------------------------------------------------- the rope (twisted rice straw). k px per cm
export function rope(x1, y1, x2, y2, k, o = {}) {
  const rot = clamp(o.rotten ?? 0), sn = clamp(o.snap ?? 0), at = o.at ?? 0.5, t = o.t || 0, w = (o.w ?? 5) * k * (1 - 0.32 * rot), sway = o.sway ?? 0;
  const base = mix("#dcb866", "#6e644a", rot), dark = mix("#8a6a2e", "#2c2820", rot), hi = mix("#f8e6a6", "#8e8868", rot), dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  const seg = (ax, ay, bx, by, bend) => { const d = `M${n(ax)},${n(ay)} Q${n((ax + bx) / 2 + bend)},${n((ay + by) / 2)} ${n(bx)},${n(by)}`; return `<path d="${d}" stroke="${INK}" stroke-width="${n(w + Math.max(2, 1.2 * k))}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${base}" stroke-width="${n(w)}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${dark}" stroke-width="${n(w * 0.9)}" fill="none" stroke-dasharray="${n(w * 0.16)} ${n(w * 0.7)}"/><path d="${d}" stroke="${hi}" stroke-width="${n(w * 0.3)}" fill="none" stroke-dasharray="${n(w * 0.4)} ${n(w * 0.46)}" stroke-dashoffset="${n(w * 0.3)}"/>`; };
  const fray = (x, y, g, N, L) => Array.from({ length: N }, (_, i) => { const a = Math.atan2(uy, ux) + (g > 0 ? 0 : Math.PI) + (i - (N - 1) / 2) * 0.34 + jit(i * 3.3 + g, 0.12); return ln(`M${n(x)},${n(y)} q${n(Math.cos(a) * L * 0.5 + jit(i, L * 0.2))},${n(Math.sin(a) * L * 0.5)} ${n(Math.cos(a) * L)},${n(Math.sin(a) * L * (0.8 + hash(i) * 0.4))}`, i % 2 ? base : dark, Math.max(1.5, w * 0.16)); }).join("");
  const bend = sway * Math.sin(t * 1.2) * 30;
  let s = "";
  if (rot > 0.05) for (let i = 0; i < Math.round(14 * rot); i++) { const u = hash(i * 3.7), px = x1 + dx * u, py = y1 + dy * u, g = i % 2 ? 1 : -1, L = w * (0.7 + hash(i) * 0.9); s += ln(`M${n(px)},${n(py)} l${n(-uy * g * L + ux * L * 0.5)},${n(ux * g * L + uy * L * 0.5)}`, dark, Math.max(1.2, w * 0.12)); }
  if (sn < 0.002) return s + seg(x1, y1, x2, y2, bend) + (rot > 0.4 ? fray(x1 + dx * at, y1 + dy * at, 1, 3, w * 0.9) : "");
  const bx = x1 + dx * at, by = y1 + dy * at, gap = sn * len * 0.05, drop = sn * sn * (o.drop ?? len * 0.5), kick = Math.sin(sn * Math.PI) * w * 1.4;
  const ax2 = bx - ux * gap + kick, ay2 = by - uy * gap * 2.4, cx2 = bx + ux * gap - kick * 0.6, cy2 = by + uy * gap + drop;
  return s + seg(x1, y1, ax2, ay2, bend + kick) + fray(ax2, ay2, 1, 5, w * (1.2 + sn)) + seg(cx2, cy2, x2 + sn * w, y2 + drop, -kick) + fray(cx2, cy2, -1, 5, w * (1.2 + sn));
}

// ---------------------------------------------------------------- the sky: cloud banks, the rope let down, then a sun and a moon side by side
export const SKY = { rope: { X: 0, Z: 7.6 }, cam: { rope: { x: 0, y: 9, z: 3.3, h0: 1060 }, wide: { x: 0, y: 12, z: 0, h0: 1200 } } };
function cloud(x, y, w, seed, col, colL) {
  let s = "", top = "";
  for (let i = 0; i < 6; i++) { const u = i / 5, px = x + (u - 0.5) * w, r = w * (0.13 + 0.12 * Math.sin(u * Math.PI) + hash(seed + i) * 0.05), py = y - r * 0.5 - Math.sin(u * Math.PI) * w * 0.07; s += `<circle cx="${n(px)}" cy="${n(py)}" r="${n(r)}"/>`; top += `<circle cx="${n(px - r * 0.12)}" cy="${n(py - r * 0.2)}" r="${n(r * 0.72)}"/>`; }
  return `<g fill="${col}">${s}<path d="M${n(x - w * 0.62)},${n(y)} Q${n(x)},${n(y + w * 0.09)} ${n(x + w * 0.62)},${n(y)} L${n(x + w * 0.5)},${n(y - w * 0.12)} L${n(x - w * 0.5)},${n(y - w * 0.12)} Z"/></g><g fill="${colL}" opacity="0.6">${top}</g>`;
}
export function sky(c, t = 0, o = {}) {
  const rp = clamp(o.rope ?? 0), sm = clamp(o.sunmoon ?? 0), hl = clamp(o.hills ?? sm), sk = skyBack(c, t, { hy: 1560, moon: false, sun: false });
  let s = sk.svg;
  const q = P(c, SKY.rope.X, 0, SKY.rope.Z), rx = q.x, cl = M.cloud, clL = mix(M.cloud, "#ffffff", 0.4 + 0.2 * (1 - M.dark));
  if (rp > 0.01) s += lightBlobs(rx, -80, [620, 400, 230], "#ffe9b0", [0.12 * rp, 0.2 * rp, 0.3 * rp], 81) + `<path d="M${n(rx - 50)},-10 L${n(rx + 50)},-10 L${n(rx + 230)},${H} L${n(rx - 230)},${H} Z" fill="#fff0c0" opacity="${n(0.09 * rp)}" style="mix-blend-mode:screen"/>`;
  // cloud banks at three depths; they sink as the camera climbs
  [[26, 0.5, 5], [52, 0.75, 4], [100, 1, 3]].forEach(([sc, a, N], L) => { for (let i = 0; i < N; i++) { const wy = 4 + L * 3 + hash(L * 9 + i) * 16, x = ((hash(L * 5 + i * 3) * (W + 500) + t * (3 + L * 3)) % (W + 500)) - 250, y = 900 + (c.y - wy) * sc; if (y < -200 || y > H + 300) continue; s += `<g opacity="${a}">${cloud(x, y, 300 + hash(L + i * 7) * 260 + L * 90, L * 31 + i, L === 2 ? cl : mix(cl, M.sky[1], 0.4 - L * 0.2), clL)}</g>`; } });
  if (sm > 0.01) {   // the two of them, up there for good: a red-gold sun, a white moon
    const r = 128 * (0.6 + 0.4 * sm), y = 600 - sm * 40, xs = W * 0.7, xm = W * 0.3;
    s += `<g opacity="${n(sm)}">` + lightBlobs(xs, y, [r * 3.4, r * 2.2, r * 1.5], "#ffb060", [0.14, 0.2, 0.3], 83) + flat(ring(xs, y, r, 3, 0.012, 24), "#ff6a3c") + flat(ring(xs - r * 0.08, y - r * 0.08, r * 0.78, 5, 0.02, 20), "#ff8a48", `opacity="0.8"`) +
      lightBlobs(xm, y, [r * 3, r * 1.9], MOONC, [0.1, 0.16], 85) + flat(ring(xm, y, r * 0.92, 4, 0.012, 24), MOONC) + flat(ring(xm - r * 0.28, y - r * 0.18, r * 0.2, 4, 0.1, 10), "#e9dcc0") + flat(ring(xm + r * 0.24, y + r * 0.28, r * 0.14, 6, 0.1, 10), "#e9dcc0") + `</g>` + `<g opacity="${n(0.75 * sm)}">${cloud(xs + 150, y + r * 1.62, 330, 71, cl, clL)}${cloud(xm - 170, y + r * 1.66, 300, 73, cl, clL)}</g>`;
  }
  if (hl < 0.98) s += `<g opacity="${n(1 - hl)}">` + [0, 1, 2, 3, 4].map((i) => cloud(((i * 290 + t * 6 + hash(i * 3.3) * 120) % (W + 600)) - 300, 1700 + (i % 2) * 90 + (9 - c.y) * 30, 560 + hash(i * 5.1) * 200, 60 + i, mix(cl, M.sky[3], 0.25), clL)).join("") + `</g>`;
  if (hl > 0.01) {   // the hills they left, far below (five peaks, as on the old sun-and-moon screens)
    const by = H - 520 * hl, pk = (x, w, h, col) => flat(spline([[x - w, by + 560], [x - w * 0.55, by + 560 - h * 0.6], [x - w * 0.12, by + 560 - h], [x + w * 0.12, by + 560 - h], [x + w * 0.55, by + 560 - h * 0.6], [x + w, by + 560]], false) + " Z", col);
    s += pk(150, 330, 300, M.hill[0]) + pk(930, 330, 300, M.hill[0]) + mistBand(by + 330, 0.12, 87) + pk(340, 300, 390, M.hill[1]) + pk(740, 300, 390, M.hill[1]) + pk(540, 340, 500, M.hill[2]) + mistBand(by + 470, 0.14, 89) + `<rect x="-40" y="${n(by + 520)}" width="${W + 80}" height="600" fill="${M.hill[2]}"/>`;
  }
  let rope_ = null, f = "";
  if (rp > 0.01) {
    const yTop = P(c, 0, 60, SKY.rope.Z).y, yEnd = P(c, 0, lerp(40, o.to ?? 5.4, rp * rp * (3 - 2 * rp)), SKY.rope.Z).y, k = q.s / 100;
    rope_ = { x: rx, y0: Math.min(-60, yTop), y1: yEnd, k };
    s += lightBlobs(rx, yEnd, [k * 90, k * 50], "#ffe9b0", [0.1, 0.16], 91) + rope(rx, Math.min(-60, yTop), rx, yEnd, k, { w: 7, t, sway: o.sway ?? 0.3 }) + `<path d="M${n(rx - 5 * k)},${n(yEnd - 2 * k)} l${n(-3 * k)},${n(12 * k)} M${n(rx)},${n(yEnd)} l0,${n(14 * k)} M${n(rx + 5 * k)},${n(yEnd - 2 * k)} l${n(3 * k)},${n(12 * k)}" stroke="#dcb866" stroke-width="${n(2 * k)}" stroke-linecap="round" fill="none"/>`;
  }
  if (hl < 0.98) f += `<g opacity="${n(0.92 * (1 - hl))}">${cloud(((t * 14 + 250) % (W + 900)) - 450, H + 90, 820, 97, cl, clL)}</g>`;
  return { back: s, front: f, rope: rope_ };
}

// ---------------------------------------------------------------- the sorghum field (tall stalks, heavy seed heads); red spreads out from where it fell
export const SORGHUM = { hit: { X: 0, Z: 8 }, cam: { wide: { x: 0, y: 2.6, z: 0.2, h0: 1150 }, low: { x: 0.3, y: 1.0, z: 3.2, h0: 1250 } } };
export function sorghum(c, t = 0, o = {}) {
  const red = clamp(o.red ?? 0), sway = o.sway ?? 1, hit = clamp(o.hit ?? 0), HT = SORGHUM.hit, sk = skyBack(c, t, { moon: o.moon ?? [820, 250, 100] }), gy = P(c, 0, 0, 70).y;
  let s = sk.svg + flat(ridgeD(c, gy + 4, 4, 300, 2), M.hill[0]) + flat(ridgeD(c, gy + 8, 9, 170, 5), M.hill[1]) + mistBand(gy, 0.1, 93) + `<rect x="-40" y="${n(gy)}" width="${W + 80}" height="${n(H - gy + 40)}" fill="${mul(S_("#4a4636"), "#c0c0c8")}"/>`;
  const RC = (col, rcol, r) => mix(S_(col), mix(S_(rcol), rcol, 0.6), r);
  const stalk = (X, Z, i, dark) => {
    const dxh = X - HT.X, dzh = (Z - HT.Z) * 0.7, dist = Math.hypot(dxh, dzh), r = dark ? red * 0.8 : clamp(red * 2.6 - dist / 4.2), flat_ = hit * clamp(1 - dist / 1.3);
    const q = P(c, X, 0, Z), k = q.s, h = (2.3 + hash(i * 3.3) * 0.7) * (1 - flat_ * 0.7), g = hash(i * 7.1) > 0.5 ? 1 : -1;
    const lean = (sway * (Math.sin(t * 1.3 + X * 0.8 + Z * 0.5) * 0.05 + Math.sin(t * 0.5 + X * 0.3) * 0.04) + jit(i * 2.9, 0.05) + hit * clamp(1 - dist / 3.6) * (dxh >= 0 ? 1 : -1) * 0.5 + flat_ * g * 0.6);
    const xt = q.x + lean * h * k, yt = q.y - h * k * (1 - lean * lean * 0.5), mx = q.x + lean * h * k * 0.3, my = q.y - h * k * 0.6, lw = Math.max(2, k * 0.04);
    const sc = dark ? mul(RC("#6a6a44", "#7a1a1a", r), "#8888a0") : RC("#a8a264", "#c02a24", r), lc = dark ? mul(RC("#4a5636", "#5a1418", r), "#8888a0") : RC("#7e8c50", "#8e1e22", r), hc = dark ? mul(RC("#6e4630", "#8a1c1c", r), "#8888a0") : RC("#b06c3e", "#e8362c", r);
    let a = ln(`M${n(q.x)},${n(q.y)} Q${n(mx)},${n(my)} ${n(xt)},${n(yt)}`, sc, lw);
    const NL = k > 110 ? 4 : 2;
    for (let j = 0; j < NL; j++) { const u = 0.28 + j * 0.17, w = 1 - u, px = w * w * q.x + 2 * w * u * mx + u * u * xt, py = w * w * q.y + 2 * w * u * my + u * u * yt, gg = (j % 2 ? 1 : -1) * g, L = k * (0.5 + hash(i + j * 5) * 0.25); a += ln(`M${n(px)},${n(py)} Q${n(px + gg * L * 0.5 + lean * L)},${n(py - L * 0.45)} ${n(px + gg * L + lean * L)},${n(py + L * 0.1)}`, lc, lw * 1.25); }
    const hx2 = xt + g * k * 0.05 + lean * k * 0.25, hy2 = yt + k * 0.1;
    a += `<ellipse cx="${n(hx2)}" cy="${n(hy2)}" rx="${n(k * 0.085)}" ry="${n(k * 0.21)}" transform="rotate(${n(lean * 60 + g * 16)} ${n(xt)} ${n(yt)})" fill="${hc}"${k > 150 ? ` stroke="${INK}" stroke-width="${LW(k)}"` : ""}/>`;
    return a;
  };
  let id = 0;
  [18, 15.6, 13.6, 11.9, 10.4, 9.1, 8, 7, 6.1, 5.3, 4.6].forEach((Z, r) => {
    if (Z < c.z + 1.4) return;
    const k = 1300 / (Z - c.z), span = (W / 2 + 120) / k, step = 0.44 + r * 0.012; let row = "";
    for (let X = c.x - span + (r % 2) * step * 0.5; X <= c.x + span; X += step) row += stalk(X + jit(id * 1.7, 0.14), Z + jit(id * 2.3, 0.2), id++);
    s += flat(`M-40,${n(P(c, 0, 0, Z + 0.4).y)} h${W + 80} v${n(k * 0.5)} h${-W - 80} Z`, "#04060e", `opacity="0.3"`) + row;
  });
  let f = "";
  [[-1.25, 1.25], [-0.75, 1.45], [0.95, 1.3], [1.4, 1.5]].forEach(([fx, fz], j) => { f += stalk(c.x + fx, c.z + fz, 900 + j * 7, true); });
  return { back: s, front: f, moon: sk.moon };
}

// ---------------------------------------------------------------- today: a plain apartment door from inside, a lamp on the shoe cabinet, a mail slot
export const HALL = { z: 5.2, door: { x0: -0.5, x1: 0.5, y0: -0.12, y1: 2.04 }, slot: { x0: -0.17, x1: 0.17, y: 0.74, h: 0.05 }, lamp: { X: -1.02, Y: 1.22 },
  cam: { wide: { x: -0.22, y: 1.2, z: 1.7, h0: 1130 }, door: { x: 0, y: 1.1, z: 2.9, h0: 1060 }, slot: { x: 0, y: 0.66, z: 4.45, h0: 940 } } };
export function hallway(c, t = 0, o = {}) {
  const K = HALL, D = K.door, SL = K.slot, b = board(c, 0, 0, K.z), lamp = o.lamp ?? 1, lift = clamp(o.slot ?? 0), ph = clamp(o.phone ?? 0), feet = clamp(o.feet ?? 0);
  const lit = (col, x, y, amt = 0.45) => mix(mix(col, "#0c0a14", 0.55 * clamp(Math.hypot(x - K.lamp.X, y - K.lamp.Y) / 3.4 - 0.1) + 0.4 * (1 - lamp)), "#ffdc9a", lamp * amt * clamp(1 - Math.hypot(x - K.lamp.X, y - K.lamp.Y) / 1.7));
  let s = `<rect width="${W}" height="${H}" fill="${lit(S_("#d8d0c0"), 0, 3, 0.2)}"/>`;
  for (let i = 0; i < 16; i++) for (let r = 0; r < 3; r++) { const x0 = c.x - 3.2 + i * 0.4; s += flat(rect(b, x0, -0.12 + r * 0.86, x0 + 0.41, -0.12 + r * 0.86 + 0.87), lit(S_("#e6dece"), x0 + 0.2, 0.3 + r * 0.86)); }
  s += flat(rect(b, c.x - 3.4, 2.46, c.x + 3.4, 2.56), lit(S_("#f4efe4"), 0, 2.5, 0.2)) + flat(rect(b, c.x - 3.4, -0.12, c.x + 3.4, -0.02), lit(S_("#f4efe4"), 0, 0, 0.2));
  // the door: steel leaf, two pressed panels, hinges, lock, chain, peephole, the mail slot
  const dcol = lit(S_("#74888a"), 0, 1, 0.3), dS = mix(dcol, "#000000", 0.22), dL = mix(dcol, "#ffffff", 0.14), fr = lit(S_("#56504c"), 0, 1, 0.25);
  s += shp(rect(b, D.x0 - 0.07, D.y0, D.x1 + 0.07, D.y1 + 0.07), fr, b.lw * 1.2) + shp(rect(b, D.x0, D.y0, D.x1, D.y1), dcol, b.lw * 1.2);
  [[0.92, 1.9], [0.06, 0.56]].forEach(([y0, y1]) => { s += `<path d="${rect(b, D.x0 + 0.1, y0, D.x1 - 0.1, y1)}" fill="none" stroke="${dS}" stroke-width="${n(b.lw * 2)}"/><path d="M${b.pt(D.x0 + 0.105, y0 + 0.005)} L${b.pt(D.x1 - 0.105, y0 + 0.005)}" stroke="${dL}" stroke-width="${n(b.lw * 1.4)}" fill="none"/>`; });
  [0.25, 1.0, 1.75].forEach((y) => { s += shp(rect(b, D.x1 - 0.012, y, D.x1 + 0.03, y + 0.11), S_("#b8b4ac"), b.lw * 0.8); });
  s += shp(rect(b, D.x0 + 0.045, 0.98, D.x0 + 0.125, 1.26), S_("#2a2a30"), b.lw) + `<g fill="${S_("#8a8a94")}" stroke="none">${[0, 1, 2, 3].map((r) => [0, 1, 2].map((q) => `<circle cx="${n(b.x(D.x0 + 0.065 + q * 0.02))}" cy="${n(b.y(1.2 - r * 0.035))}" r="${n(Math.max(1, b.k * 0.005))}"/>`).join("")).join("")}</g><circle cx="${n(b.x(D.x0 + 0.085))}" cy="${n(b.y(1.04))}" r="${n(Math.max(1.5, b.k * 0.007))}" fill="#6ac8ff"/>` +
    shp(rect(b, D.x0 + 0.05, 0.9, D.x0 + 0.22, 0.935), S_("#c8c4bc"), b.lw) + shp(rect(b, D.x0 + 0.04, 0.88, D.x0 + 0.1, 0.955), S_("#a8a49c"), b.lw) +
    shp(rect(b, D.x0 + 0.03, 1.42, D.x0 + 0.2, 1.455), S_("#b8b4ac"), b.lw) + `<circle cx="${n(b.x(0))}" cy="${n(b.y(1.52))}" r="${n(b.k * 0.017)}" fill="${S_("#3a3630")}" stroke="${S_("#c8b070")}" stroke-width="${n(b.lw * 1.6)}"/>`;
  // cold stairwell light under the door, and (feet) two shadows standing in it
  s += flat(rect(b, D.x0 + 0.01, D.y0, D.x1 - 0.01, D.y0 + 0.014), "#cfe2ff") + lightBlobs(b.x(0), b.y(D.y0), [b.k * 0.5], "#9fc0ff", [0.16], 95, 0.12);
  if (feet > 0.02) s += flat(rect(b, -0.2, D.y0, -0.05, D.y0 + 0.016), "#0a0a14", `opacity="${n(feet)}"`) + flat(rect(b, 0.06, D.y0, 0.21, D.y0 + 0.016), "#0a0a14", `opacity="${n(feet)}"`);
  const sy = SL.y, slotScr = { x: b.x((SL.x0 + SL.x1) / 2), y: b.y(sy), w: (SL.x1 - SL.x0) * b.k, h: SL.h * b.k, k: b.k / 100 }, brass = lit(S_("#c8aa62"), 0, 0.7, 0.3);
  s += shp(rect(b, SL.x0 - 0.03, sy - 0.05, SL.x1 + 0.03, sy + 0.05), brass, b.lw) + flat(rect(b, SL.x0, sy - SL.h / 2, SL.x1, sy + SL.h / 2), "#060810") + (lift > 0.02 ? flat(rect(b, SL.x0, sy - SL.h / 2, SL.x1, sy - SL.h / 2 + SL.h * 0.45), "#9fc0ff", `opacity="${n(0.55 * lift)}"`) : "");
  // the entry: tiles by the door, one step up to the wooden floor we stand on
  const gp = (X, Y, Z) => pt(P(c, X, Y, Math.max(Z, c.z + NEAR + 0.05))), ez = K.z - 0.95;
  s += `<path d="M${gp(c.x - 4, -0.12, K.z)} L${gp(c.x + 4, -0.12, K.z)} L${gp(c.x + 4, -0.12, ez)} L${gp(c.x - 4, -0.12, ez)} Z" fill="${lit(S_("#a09c96"), 0, -0.4, 0.2)}"/>`;
  for (let i = -6; i <= 6; i++) s += ln(`M${gp(i * 0.45, -0.12, K.z)} L${gp(i * 0.45, -0.12, ez)}`, S_("#7c7872"), 1.4, `opacity="0.7"`);
  s += ln(`M${gp(c.x - 4, -0.12, K.z - 0.47)} L${gp(c.x + 4, -0.12, K.z - 0.47)}`, S_("#7c7872"), 1.4, `opacity="0.7"`);
  if (vis(c, ez)) {
    s += `<path d="M${gp(c.x - 4, 0, ez)} L${gp(c.x + 4, 0, ez)} L${gp(c.x + 4, -0.12, ez)} L${gp(c.x - 4, -0.12, ez)} Z" fill="${lit(S_("#7a5a3c"), 0, -0.3, 0.2)}"/><path d="M${gp(c.x - 4, 0, ez)} L${gp(c.x + 4, 0, ez)} L${W + 60},${H + 40} L-60,${H + 40} Z" fill="${lit(S_("#b88c5c"), -0.5, -0.5, 0.3)}"/>`;
    for (let i = -7; i <= 7; i++) s += ln(`M${gp(c.x + i * 0.32, 0, ez)} L${gp(c.x + i * 0.32 * 1.0, 0, c.z + 0.35)}`, S_("#8e6a44"), 1.6, `opacity="0.6"`);
    // shoes on the tiles, slippers on the floor
    [[0.22, 0.2], [0.34, 0.16]].forEach(([X, dz], i) => { const q = P(c, X, -0.12, K.z - 0.35 - dz), r = q.s * 0.05; s += `<path d="M${n(q.x - r)},${n(q.y)} Q${n(q.x - r * 1.1)},${n(q.y - r * 1.5)} ${n(q.x)},${n(q.y - r * 1.9)} Q${n(q.x + r * 1.1)},${n(q.y - r * 1.5)} ${n(q.x + r)},${n(q.y)} Z" fill="${S_("#ecebe6")}" stroke="${INK}" stroke-width="${LW(q.s)}"/><path d="M${n(q.x - r * 0.6)},${n(q.y - r * 0.2)} Q${n(q.x)},${n(q.y - r * 1.1)} ${n(q.x + r * 0.6)},${n(q.y - r * 0.2)}" stroke="${S_("#c2403c")}" stroke-width="${n(r * 0.22)}" fill="none"/>`; });
    [[-0.32, 0], [-0.19, 0.03]].forEach(([X, dz]) => { const q = P(c, X, 0, ez - 0.22 - dz), r = q.s * 0.05; s += `<ellipse cx="${n(q.x)}" cy="${n(q.y)}" rx="${n(r)}" ry="${n(r * 1.5)}" fill="${S_("#e8c8a0")}" stroke="${INK}" stroke-width="${LW(q.s)}"/><path d="M${n(q.x - r)},${n(q.y - r * 0.2)} Q${n(q.x)},${n(q.y - r * 1.9)} ${n(q.x + r)},${n(q.y - r * 0.2)} Z" fill="${S_("#7ea2c8")}" stroke="${INK}" stroke-width="${LW(q.s)}"/>`; });
  }
  // the shoe cabinet with the lamp and the phone; an intercom, an umbrella, a coat
  const cb = board(c, 0, 0, K.z - 0.42), cx0 = -1.5, cx1 = -0.68, ch = 0.95, wood = lit(S_("#a88458"), -1.1, 0.5, 0.35);
  if (vis(c, K.z - 0.42)) {
    s += `<path d="M${gp(cx0, ch, K.z)} L${gp(cx1, ch, K.z)} L${gp(cx1, ch, K.z - 0.42)} L${gp(cx0, ch, K.z - 0.42)} Z" fill="${lit(S_("#c8a474"), -1.1, 0.95, 0.5)}" stroke="${INK}" stroke-width="${b.lw}"/>` + shp(rect(cb, cx0, -0.12, cx1, ch), wood, cb.lw) + ln(`M${cb.pt((cx0 + cx1) / 2, -0.08)} L${cb.pt((cx0 + cx1) / 2, ch - 0.03)}`, mix(wood, "#000000", 0.35), cb.lw * 1.4) + [-0.06, 0.03].map((dx) => shp(rect(cb, (cx0 + cx1) / 2 + dx, 0.5, (cx0 + cx1) / 2 + dx + 0.025, 0.66), S_("#d8d2c4"), cb.lw * 0.8)).join("");
    const lb = board(c, K.lamp.X, ch, K.z - 0.2), fl = lamp * (1 + 0.012 * Math.sin(t * 5));
    s += shp(`M${lb.pt(-0.07, 0)} L${lb.pt(0.07, 0)} L${lb.pt(0.03, 0.05)} L${lb.pt(0.025, 0.2)} L${lb.pt(-0.025, 0.2)} L${lb.pt(-0.03, 0.05)} Z`, S_("#4a4640"), lb.lw) + lightBlobs(lb.x(0), lb.y(0.3), [lb.k * 1.5, lb.k * 0.95, lb.k * 0.5], FIRE, [0.12 * fl, 0.18 * fl, 0.26 * fl], 97) +
      shp(`M${lb.pt(-0.09, 0.2)} L${lb.pt(0.09, 0.2)} L${lb.pt(0.14, 0.4)} L${lb.pt(-0.14, 0.4)} Z`, mix("#5a5046", "#ffe2a0", clamp(lamp)), lb.lw) + flat(`M${lb.pt(-0.06, 0.23)} L${lb.pt(0.06, 0.23)} L${lb.pt(0.09, 0.37)} L${lb.pt(-0.09, 0.37)} Z`, "#fff6d4", `opacity="${n(0.7 * lamp)}"`);
    const pq = P(c, cx1 - 0.2, ch, K.z - 0.26), pk = pq.s;
    s += `<path d="M${n(pq.x - pk * 0.045)},${n(pq.y - pk * 0.03)} L${n(pq.x + pk * 0.05)},${n(pq.y - pk * 0.03)} L${n(pq.x + pk * 0.065)},${n(pq.y + pk * 0.035)} L${n(pq.x - pk * 0.055)},${n(pq.y + pk * 0.035)} Z" fill="${mix("#16161c", "#bcd8ff", ph * 0.85)}" stroke="${INK}" stroke-width="${LW(pk)}"/>` + (ph > 0.02 ? lightBlobs(pq.x, pq.y - 10, [pk * 0.3, pk * 0.16], "#a8ccff", [0.14 * ph, 0.22 * ph], 99) : "");
    s += shp(ring(lb.x(-0.3), lb.y(0.03), lb.k * 0.07, 14, 0.06, 10, 0.4), S_("#8ea68a"), lb.lw);
  }
  s += shp(rect(b, 0.78, 1.28, 0.98, 1.62), lit(S_("#f2f0ea"), 0.9, 1.4, 0.2), b.lw) + shp(rect(b, 0.8, 1.44, 0.96, 1.6), S_("#22262e"), b.lw * 0.8) + `<circle cx="${n(b.x(0.84))}" cy="${n(b.y(1.36))}" r="${n(b.k * 0.014)}" fill="${S_("#9a9aa2")}"/><circle cx="${n(b.x(0.92))}" cy="${n(b.y(1.36))}" r="${n(b.k * 0.014)}" fill="${S_("#9a9aa2")}"/>`;
  s += shp(rect(b, 1.08, 1.78, 1.5, 1.82), S_("#8a6a48"), b.lw) + shp(spline([[b.x(1.16), b.y(1.8)], [b.x(1.42), b.y(1.8)], [b.x(1.5), b.y(1.45)], [b.x(1.52), b.y(0.75)], [b.x(1.3), b.y(0.7)], [b.x(1.1), b.y(0.76)], [b.x(1.08), b.y(1.45)]]), lit(S_("#8a5a4a"), 1.3, 1.2, 0.2), b.lw) + ln(`M${b.pt(1.3, 1.78)} L${b.pt(1.3, 0.74)}`, S_("#5a3a30"), b.lw * 1.2);
  const ub = board(c, 0, 0, K.z - 0.12);
  s += `<path d="M${ub.pt(0.7, -0.12)} L${ub.pt(0.64, 0.86)}" stroke="${INK}" stroke-width="${n(ub.k * 0.06)}" stroke-linecap="round"/><path d="M${ub.pt(0.7, -0.12)} L${ub.pt(0.64, 0.86)}" stroke="${S_("#2c3a5c")}" stroke-width="${n(ub.k * 0.045)}" stroke-linecap="round"/><path d="M${ub.pt(0.64, 0.86)} q${n(-ub.k * 0.01)},${n(-ub.k * 0.09)} ${n(ub.k * 0.05)},${n(-ub.k * 0.09)}" stroke="${S_("#6a4a30")}" stroke-width="${n(ub.k * 0.02)}" fill="none" stroke-linecap="round"/>`;
  // the flap: hinged on its top edge, it lifts toward us; draw it AFTER the paw
  const a = lift * 1.36, hf = 0.07, y0 = sy + SL.h / 2 + 0.008, e = 0.02 * Math.sin(a);
  const f = shp(`M${b.pt(SL.x0 - 0.012, y0)} L${b.pt(SL.x1 + 0.012, y0)} L${b.pt(SL.x1 + 0.012 + e, y0 - hf * Math.cos(a) + 0.03 * Math.sin(a))} L${b.pt(SL.x0 - 0.012 - e, y0 - hf * Math.cos(a) + 0.03 * Math.sin(a))} Z`, mix(brass, lift > 0.5 ? "#3a3020" : "#ffffff", lift > 0.5 ? 0.45 : 0.12), b.lw) + ln(`M${b.pt(SL.x0 - 0.012, y0)} L${b.pt(SL.x1 + 0.012, y0)}`, mix(brass, "#ffffff", 0.3), b.lw * 1.6);
  return { back: s, front: f, slot: slotScr, door: { x0: b.x(D.x0), y0: b.y(D.y1), x1: b.x(D.x1), y1: b.y(D.y0) } };
}
