// The Unquiet Grave: THE COTTAGE (shots 19-28), England about 1830, poor but loved. S2 (Opus 5.6), 22 Dec 2026. Geometry = legend-ug-plan.mjs, colours = legend-ug-look.mjs, keys I6 and I7.
// ============================== USAGE ==============================
//   import * as UH from "./legend-ug-home.mjs";
//   per frame: UG.resetIds(); UG.mood(...) FIRST (view's mood below);  const R = UH.home("BEDTOP", t, { people: "two", lantern: 1 });
//   home(view, t, st) -> { back, mid, front, over, at }   svg strings, frame px at push 0, complete, 80 px bleed on every side. A push = one <g transform="${UP.push(...)}"> round set + people.
//   LAYER ORDER:  R.back -> people -> R.mid -> hands / people IN FRONT of mid -> R.front -> R.over -> UG.grade() UG.vignette() UG.grain()
//   view      mood     what lies in the layers, and the st it reads (all optional, plain numbers)
//   DOOR      lamp     back = door, bolt, wreath, boots, floor.                          bolt 0..1 (0 open, 1 shut; default 1)   bump 0..1 (the planks shake as he falls against them)   lamp 0..1
//   BOARDS    lamp     back = everything.  drop 0..1 = PROGRESS after the landing (0 nothing, .1 splash, .3 wet spot, 1 drunk by the crack)   knock 0..1 = PROGRESS of one knock (0 rest, .12 board at its highest, .5 lands, 1 dust gone; feed (t - t0) / 0.8)   lamp 0..1 (shivers by itself during a knock)
//   SUPPER    lamp     back = room, window, garden, gate; front = table, bowls, bread (people sit BEHIND it; their hands go on top after front).   night 1 | 2 | 3 (3: gate open, wet marks on the pane)
//                      out: svg (Rose in the garden, on at.gateR / at.gardenR), drawn behind frame, panes and reflections, clipped by the glass   bread 1 | 0 (0: the piece is in his hand)   lamp 0..1
//   BEDTOP    bed (21) lantern (25, 28)     back = floor, window, chest, rug, headboard, sheet, pillows; mid = quilt over the bodies + foot board; nothing in front. Arms and hands that lie ON the quilt and Nell: after mid.
//                      people "tom" | "two" (body shapes under the quilt)   sinkR 0..1 (21: the empty right half goes down along a lying body from head to foot, dent in the pillow, quilt pulls straight)
//                      earth 0..1 (wet earth pushes up between the boards right of the bed)   strand 0..1 (a strand of wet hair on the right pillow)   candle 0..1 | lantern 0..1 (which light stands on the stool; default by the mood)
//   BEDSIDE   bed      back = wall, curtain, window + moon, head board, pillows; mid = quilt with knees (over their laps); front = the stool (the candle is H1's prop: stand it on at.candleFoot).   candle 0..1   knees 0..1 (his knees drawn up, default 1)
//   LIPS      bed      back = the soft dark room behind (candle 0..1).
//   BEND      bed      back = wall, window, head board, pillow, mattress; mid = quilt over him; front = the stool top under the candle.   candle 0..1 (0 = out: only moon blue)
//   NELLFACE  lantern  back = wall, chest, roses.   lantern 0..1
//   HANDS     lantern  back = the quilt from above, big: the same patches as under at.hands of BEDTOP.   dent 0..1 (the hands press it in, default 1)   lantern 0..1
//   LIGHT: candle / lantern / lamp 1 -> 0 turns the pool off; at 0 the room is moon blue and still readable. For the PEOPLE call UH.dimPeople(1 - candle) right after UG.mood(): it moves the people's and Rose's colours the same way (eyes stay pale).
//   ALL views: wind 0..1 (leaves, curtain, cloud; default 1).
//   at (screen px): every anchor of UP.VIEWS[view].at, plus  DOOR: knob, boltEnd, lamp, wreath, boots | BOARDS: crack | SUPPER: bowlT, bowlN, bread, flame, panes {x0,y0,x1,y1}, gate | BEDTOP: hem (y of the quilt's top edge at the hands), pillowT, pillowR, candle, candleFoot, light, earth |
//        BEDSIDE: candleFoot, lapT, lapR, hem, light | BEND: candleFoot, pillow, light | NELLFACE, HANDS: light.   light = { x, y, warm } where the light stands, for rims.
//   UH.quiltAt(view, u, v) -> [x, y]: a point of the quilt (u 0 left .. 1 right, v 0 hem .. 1 foot), the same patch in every view.   UH.SIZE_MAX = 230 KB per view.
// Pure function of (view, t, st): hash seeds only. Everything moves a little by itself (flame, steam, leaves, cloud, curtain, dust).
import * as UG from "./legend-ug-look.mjs";
import * as UP from "./legend-ug-plan.mjs";
const { M, E, hash, mix, mul, clamp, lerp } = UG;
export const SIZE_MAX = 230;
const f = (v) => Math.round(v * 10) / 10, f0 = (v) => Math.round(v), jt = (s, a = 1) => (hash(s) * 2 - 1) * a, TAU = Math.PI * 2;
const ss = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const W1 = 7.2, W2 = 4.4, W3 = 2.8;

// ---------------------------------------------------------------- the room's palette of this call: M, moved toward moon blue when its lamp is out
let P = M;
const COOL = "#6f8ae0", DEEP = "#22358a";
const PEOPLE_KEYS = "skin skinS skinL blush red lip hair hairS hairL shirt shirtS vest vestD vestL trou trouD boot band coat coatD coatL coatIn gown gownS gownL bootN bootND ribbon shawl shawlD shawlPat clay clayS clayL clayD rim mouth mouthD rhair rhairD rhairL dress dressS dressD dirt dirtD iris".split(" ");
const cool = (c, u) => (u <= 0 ? c : mix(c, mix(mul(c, COOL), DEEP, 0.3), u));
function palette(out) { const o = { ...M, pillow: mix(M.pillow, "#f2dcb4", 0.45), pillowD: mix(M.pillowD, "#a888a0", 0.3) }; if (out <= 0) return o; const B0 = { ...o }; for (const k in M) o[k] = typeof M[k] === "string" && M[k][0] === "#" && k !== "ink" && k !== "vig" && !SKYKEYS.has(k) ? cool(B0[k], out) : B0[k]; return o; }
const SKYKEYS = new Set("night night2 nightHi cloud haze moonDisc moonPit halo star glass glass2".split(" "));
export function dimPeople(u) { for (const k of PEOPLE_KEYS) M[k] = cool(M[k], clamp(u)); M.white = mix(M.white, "#c8d8ff", 0.35 * clamp(u)); return M; }

// ---------------------------------------------------------------- marks
const poly = (a, close = true) => { let x = f0(a[0][0]), y = f0(a[0][1]), d = `M${x},${y}l`; for (let i = 1; i < a.length; i++) { const nx = f0(a[i][0]), ny = f0(a[i][1]); d += `${i > 1 ? " " : ""}${nx - x},${ny - y}`; x = nx; y = ny; } return d + (close ? "z" : ""); };
// smooth curve through points, relative and rounded (small)
function sm(pts, close = true, ten = 0.5) {
  const N = pts.length, A = (i) => (close ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))]); let x = f(pts[0][0]), y = f(pts[0][1]), d = `M${x},${y}`;
  for (let i = 0; i < (close ? N : N - 1); i++) { const a = A(i - 1), b = A(i), c = A(i + 1), e = A(i + 2), k = ten / 3, nx = f(c[0]), ny = f(c[1]);
    d += `c${f(b[0] + (c[0] - a[0]) * k - x)},${f(b[1] + (c[1] - a[1]) * k - y)} ${f(c[0] - (e[0] - b[0]) * k - x)},${f(c[1] - (e[1] - b[1]) * k - y)} ${f(nx - x)},${f(ny - y)}`; x = nx; y = ny; }
  return d + (close ? "z" : "");
}
const fill = (d, c, a) => (d ? `<path d="${d}" fill="${c}"${a != null && a < 1 ? ` opacity="${f(a * 100) / 100}"` : ""}/>` : "");
const line = (d, c, w, a, dash) => (d ? `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(w)}" stroke-linecap="round" stroke-linejoin="round"${a != null && a < 1 ? ` opacity="${f(a * 100) / 100}"` : ""}${dash ? ` stroke-dasharray="${dash}"` : ""}/>` : "");
// ink line that swells and thins: one line, and a second, wider one in long dashes with soft ends
function inkd(d, w = W1, seed = 1) { const da = Array.from({ length: 6 }, (_, i) => f0((i % 2 ? 60 : 110) * (0.6 + hash(seed * 7 + i))) + 6).join(" "); return `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f(w * 0.86)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f(w * 1.24)}" stroke-dasharray="${da}" stroke-linecap="round" stroke-linejoin="round"/>`; }
const clipTo = (d, inner, blend) => { if (!inner) return ""; const id = UG.uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}>${inner}</g>`; };
const shp = (d, c, inner = "", w = W1, seed = 1) => fill(d, c) + clipTo(d, inner) + (w ? inkd(d, w, seed) : "");
const rc = (x0, y0, x1, y1, seed = 1, a = 3, per = 130) => sm(UG.wob([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], seed, a, per).map((p) => [p.x, p.y]), true, 0.12);
const quad = (pts, seed = 1, a = 2.5, per = 130, ten = 0.12) => sm(UG.wob(pts, seed, a, per).map((p) => [p.x, p.y]), true, ten);
const ell = (x, y, rx, ry = rx, seed = 1, a = 0.05, N = 12) => sm(Array.from({ length: N }, (_, i) => { const an = i / N * TAU, k = 1 + jt(seed + i * 3.1, a); return [x + Math.cos(an) * rx * k, y + Math.sin(an) * ry * k]; }), true, 1);
const leafD = (x, y, a, L, w) => { const c = Math.cos(a), s = Math.sin(a), h = L * 0.45; return `M${f(x)},${f(y)}q${f(c * h - s * w)},${f(s * h + c * w)} ${f(c * L)},${f(s * L)}q${f(-c * (L - h) + s * w)},${f(-s * (L - h) - c * w)} ${f(-c * L)},${f(-s * L)}z`; };
const dotD = (x, y) => `M${f0(x)},${f0(y)}h.1`;
// wood grain: thin strokes that follow a line from a to b (merged into one path per colour)
function grainAlong(a, b, wide, n, seed, col, w = 2.6, al = 0.5, len = 0.28) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L; let d = "";
  for (let i = 0; i < n; i++) { const s = hash(seed + i * 3.3) * (1 - len * 0.8), o = jt(seed + i * 5.1, wide / 2), l = L * len * (0.4 + hash(seed + i * 7.7)) * 0.5, b1 = jt(seed + i, 5); d += `M${f0(a[0] + dx * s - uy * o)},${f0(a[1] + dy * s + ux * o)}q${f0(ux * l - uy * b1)},${f0(uy * l + ux * b1)} ${f0(ux * l * 2)},${f0(uy * l * 2)}`; }
  return line(d, col, w, al);
}
const pool = (x, y, radii, col, alphas, seed = 1, sq = 1) => UG.lightBlobs(x, y, radii, col, alphas, seed, sq);
// light: glow = soft warm air round a flame (screen), disc = the keys' one hand-cut lit circle, dusk = the room sinks to col away from the light (multiply; only inside the set's own layers)
function glow(x, y, R, col, a, sq = 1) { if (a < 0.005) return ""; const id = UG.uid("g"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${f(a * 100) / 100}"/><stop offset=".3" stop-color="${col}" stop-opacity="${f(a * 66) / 100}"/><stop offset=".65" stop-color="${col}" stop-opacity="${f(a * 24) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R)}" ry="${f(R * sq)}" fill="url(#${id})" style="mix-blend-mode:screen"/>`; }
const disc = (x, y, r, a, seed = 1, sq = 1) => (a < 0.01 ? "" : `<path d="${ell(x, y, r, r * sq, seed, 0.022, 16)}" fill="${E.halo}" opacity="${f(a * 100) / 100}" style="mix-blend-mode:screen"/>`);
function dusk(x, y, r0, r1, col, k = 1) { if (k < 0.01) return ""; const id = UG.uid("g"), c = mix("#ffffff", col, k); return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${f0(x)}" cy="${f0(y)}" r="${f0(r1)}"><stop offset="${f(r0 / r1 * 100) / 100}" stop-color="#fff"/><stop offset="${f((r0 * 0.45 + r1 * 0.55) / r1 * 100) / 100}" stop-color="${mix("#ffffff", c, 0.62)}"/><stop offset="1" stop-color="${c}"/></radialGradient><rect x="-95" y="-95" width="1270" height="2110" fill="url(#${id})" style="mix-blend-mode:multiply"/>`; }
const moonPatch = (d, a) => `<path d="${d}" fill="#7fa6ff" opacity="${f(a * 100) / 100}" style="mix-blend-mode:screen"/>`;
const WARM = "#e8782a", VIO = "#6d5aa8";
const flick = (t, s = 0) => 0.55 * Math.sin(t * 7.1 + s) + 0.3 * Math.sin(t * 12.7 + 1.3 + s) + 0.15 * Math.sin(t * 3.1 + s * 2);
const pack = (s) => (s ? UG.compact(s, { id: UG.uid("c") }) : "");

// ---------------------------------------------------------------- THE QUILT: one pattern set, u 0..100 across, v 0..100 from the hem to the foot
// [u0, v0, u1, v1, base, motif, colour 1, colour 2]
const Q = [
  [0, 0, 100, 6, "qcream", "hemzig", "qred"], [0, 6, 100, 15, "qplum", "hemtulips", "qgold"],
  [0, 15, 8, 34, "qgreen", "leaf", "qstitch"], [8, 15, 20, 25, "qred", "stripes", "qplum"], [8, 25, 20, 34, "qcream", "dabs", "qplum"], [20, 15, 42, 34, "qgreen", "tulips", "qgold"], [42, 15, 60, 38, "qred", "zigzag", "qgold"], [60, 15, 76, 27, "qblue", "dots", "qcream"], [60, 27, 76, 38, "qgold", "stripes", "qred"], [76, 15, 90, 38, "qgold", "sprig", "qgreen"], [90, 15, 100, 38, "qgreen", "dashes", "qgold"],
  [0, 34, 9, 54, "qplum", "stripes", "qstitch"], [9, 34, 30, 54, "qblue", "dots", "qcream"], [30, 34, 42, 54, "qgold", "berry", "qplum", "qblue"], [42, 38, 54, 54, "qblue", "checks", "qcream"], [54, 38, 70, 54, "qplum", "leafpair", "qgold"], [70, 38, 92, 60, "qblue", "star", "qcream", "qgold"], [92, 38, 100, 60, "qred", "dashes", "qplum"],
  [0, 54, 12, 68, "qred", "dots", "qstitch"], [0, 68, 12, 90, "qblue", "leaf", "qgreen"], [0, 90, 12, 100, "qcream", "dabs", "qred"], [12, 54, 36, 79, "qblue", "star", "qcream", "qgold"], [36, 54, 60, 71, "qcream", "sprigs", "qblue", "qred"], [36, 71, 60, 79, "qred", "tris", "qgold"], [60, 54, 70, 70, "qgreen", "dashes", "qstitch"], [60, 70, 70, 79, "qgold", "dots", "qred"], [70, 60, 86, 77, "qred", "dashes", "qstitch"], [86, 60, 100, 77, "qcream", "dabs", "qplum"],
  [12, 79, 26, 100, "qplum", "stripes", "qred"], [26, 79, 44, 89, "qgold", "lattice", "qred"], [26, 89, 44, 100, "qcream", "dabs", "qblue"], [44, 79, 57, 100, "qblue", "berry", "qgold", "qgold"], [57, 79, 70, 100, "qgold", "lattice", "qplum"], [70, 77, 88, 100, "qplum", "berry", "qgold", "qred"], [88, 77, 100, 100, "qgreen", "leaf", "qgold"],
];
// every motif writes into bags: F[colour] = filled path, S[colour|width] = strokes; q(a, b) = patch point -> px, k = px size of the patch's shorter side
const MOTIF = {
  stripes: (c) => { const n = Math.max(3, Math.round(c.wx / c.hx * 3.2 + 1.5)); for (let i = 0; i < n; i++) { const a = (i + 0.5) / n; c.S(c.c1, c.k * 0.035, [[a, 0.02], [a + jt(c.s + i, 0.01), 0.5], [a, 0.98]]); } },
  dashes: (c) => { const n = Math.max(3, Math.round(c.wx / c.hx * 4 + 1)); for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = (i + 0.5) / n, b = (j + 0.2 + 0.25 * (i % 2)) / 4.2; c.S(c.c1, c.k * 0.035, [[a, b], [a + jt(c.s + i + j * 9, 0.012), b + 0.13]]); } },
  dots: (c) => { const step = c.k / 3.1, nx = Math.max(2, Math.round(c.wx / step)), ny = Math.max(2, Math.round(c.hx / step)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = (i + 0.3 + 0.4 * (j % 2)) / nx, b = (j + 0.5) / ny; c.D(c.c1, c.k * 0.085 * (0.8 + 0.4 * hash(c.s + i * 7 + j)), a + jt(c.s + i * 3 + j, 0.02), b + jt(c.s + i + j * 5, 0.02)); } },
  dabs: (c) => { const step = c.k / 3.6, nx = Math.max(3, Math.round(c.wx / step)), ny = Math.max(3, Math.round(c.hx / step)); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = (i + 0.3 + 0.4 * (j % 2)) / nx + jt(c.s + i * 3 + j, 0.03), b = (j + 0.4) / ny + jt(c.s + i + j * 5, 0.03); c.S(c.c1, c.k * 0.045, [[a, b], [a + jt(c.s + i + j, 0.02), b + 0.18 / ny * 1.6]]); } },
  zigzag: (c) => { for (const b0 of [0.22, 0.5, 0.78]) { const p = []; for (let i = 0; i <= 6; i++) p.push([0.08 + 0.84 * i / 6, b0 + (i % 2 ? -0.1 : 0.1)]); c.S(c.c1, c.k * 0.075, p); } },
  tulips: (c) => { [[0.13, 0.36], [0.38, 0.22], [0.61, 0.36], [0.86, 0.2]].forEach(([a, b], i) => c.flower(a, b, 1.02, 0.15, i)); },
  hemtulips: (c) => { for (let i = 0; i < 11; i++) c.tulip((i + 0.5) / 11, 0.74, 0.5, 0.036); for (let i = 0; i < 12; i++) c.D(c.c1, c.k * 0.1, clamp(i / 11, 0.005, 0.995), 0.42); c.S(c.c1, c.k * 0.13, Array.from({ length: 21 }, (_, i) => [i / 20, 0.97])); },
  hemzig: (c) => { const p = []; for (let i = 0; i <= 64; i++) p.push([i / 64, i % 2 ? 0.28 : 0.72]); c.S(c.c1, c.k * 0.09, p); },
  sprig: (c) => c.vine(0.5, 0.08, 0.96, 0.32, 4), leaf: (c) => c.vine(0.5, 0.06, 0.98, 0.4, 4), sprigs: (c) => { for (const a of [0.18, 0.5, 0.82]) { c.vine(a, 0.2, 0.92, 0.12, 3); c.D(c.c2, c.k * 0.07, a, 0.12); } }, leafpair: (c) => { c.vine(0.28, 0.1, 0.96, 0.2, 4); c.vine(0.72, 0.18, 0.96, 0.2, 4); },
  berry: (c) => { c.S(c.c1, c.k * 0.045, [[0.5, 0.96], [0.5, 0.18]]); c.D(c.c2, c.k * 0.17, 0.5, 0.13); for (const [b, w] of [[0.8, 0.28], [0.6, 0.3], [0.4, 0.27]]) for (const s of [-1, 1]) { c.S(c.c1, c.k * 0.04, [[0.5, b], [0.5 + s * w * 0.7, b - 0.04], [0.5 + s * w, b - 0.13]]); c.D(c.c2, c.k * 0.15, 0.5 + s * w, b - 0.14); } },
  checks: (c) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const a = (i + 0.5) / 3, b = (j + 0.5) / 3, r = 0.165; c.F(c.c1, [[a, b - r], [a + r, b], [a, b + r], [a - r, b]]); } },
  star: (c) => { const p = []; for (let i = 0; i < 16; i++) { const an = i / 16 * TAU - Math.PI / 2 + TAU / 16, r = i % 2 ? 0.225 : 0.44; p.push([0.5 + Math.cos(an) * r, 0.5 + Math.sin(an) * r]); } c.F(c.c1, p); const h = 0.17; c.F(c.c2, [[0.5 - h, 0.5 - h], [0.5 + h, 0.5 - h], [0.5 + h, 0.5 + h], [0.5 - h, 0.5 + h]]); for (const s of [-0.09, 0, 0.09]) { c.S("qstitch", c.k * 0.014, [[0.5 + s - 0.07, 0.36], [0.5 + s + 0.07, 0.64]]); c.S("qred", c.k * 0.014, [[0.5 + s + 0.07, 0.36], [0.5 + s - 0.07, 0.64]]); } },
  lattice: (c) => { const n = Math.max(3, Math.round(c.wx / c.hx * 3)); for (let i = -2; i < n + 1; i++) { const a = i / n; for (const s of [1, -1]) { const p = [[a, 0], [a + 1.6 / n * 1, 0.5], [a + 3.2 / n, 1]].map(([x, y]) => [s > 0 ? x : 1 - x, y]).filter(([x]) => x >= 0 && x <= 1); if (p.length > 1) c.S(c.c1, c.k * 0.03, p); } } },
  tris: (c) => { for (let i = 0; i < 7; i++) c.F(c.c1, [[i / 7 + 0.02, 0.85], [(i + 0.5) / 7, 0.18], [(i + 1) / 7 - 0.02, 0.85]]); },
};
// map(u, v) (0..1) -> [x, y]. o: { box: the visible rect, big: true = extra marks for a close view, tint(x, y, hex) }
function quilt(map, o = {}) {
  const [bx0, by0, bx1, by1] = o.box ?? [-90, -90, 1170, 2010], P0 = P, col = (c) => (c[0] === "#" ? c : P0[c]); let body = "", seams = "";
  const lw = o.lw ?? 4;
  Q.forEach((r, idx) => {
    const [u0, v0, u1, v1, base, mot, c1, c2] = r, q = (a, b) => map(lerp(u0, u1, a) / 100, lerp(v0, v1, b) / 100), long = u1 - u0 > 60, nu = long ? 24 : 5, nv = v1 - v0 > 8 ? 5 : 2, ed = [];
    for (let i = 0; i < nu; i++) ed.push(q(i / nu, 0)); for (let i = 0; i < nv; i++) ed.push(q(1, i / nv)); for (let i = nu; i > 0; i--) ed.push(q(i / nu, 1)); for (let i = nv; i > 0; i--) ed.push(q(0, i / nv));
    const xs = ed.map((p) => p[0]), ys = ed.map((p) => p[1]); if (Math.max(...xs) < bx0 || Math.min(...xs) > bx1 || Math.max(...ys) < by0 || Math.min(...ys) > by1) return;
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), wx = dist(q(0, 0.5), q(0.5, 0.5)) + dist(q(0.5, 0.5), q(1, 0.5)), hx = dist(q(0.5, 0), q(0.5, 0.5)) + dist(q(0.5, 0.5), q(0.5, 1)), k = Math.min(wx, hx), Fb = {}, Sb = {}, vis = (p) => p[0] > bx0 - 40 && p[0] < bx1 + 40 && p[1] > by0 - 40 && p[1] < by1 + 40;
    const c = { q, wx, hx, k, s: idx * 17 + 3, c1, c2: c2 ?? c1,
      F: (cc, pts) => { const p = pts.map(([a, b]) => q(a, b)); if (p.some(vis)) Fb[cc] = (Fb[cc] ?? "") + poly(p); },
      S: (cc, w, pts) => { const p = pts.map(([a, b]) => q(a, b)); if (!p.some(vis)) return; const key = `${cc}|${f(Math.max(1.6, w))}`; Sb[key] = (Sb[key] ?? "") + poly(p, false); },
      D: (cc, w, a, b) => { const p = q(a, b); if (!vis(p)) return; const key = `${cc}|${f(Math.max(2, w))}`; Sb[key] = (Sb[key] ?? "") + dotD(p[0], p[1]); },
      lf: (cc, a, b, da, db, w) => { const n = [-db * w * hx / wx, da * w * wx / hx], p = [[a, b], [a + da * 0.45 + n[0], b + db * 0.45 + n[1]], [a + da, b + db], [a + da * 0.45 - n[0], b + db * 0.45 - n[1]]].map(([x, y]) => q(x, y)); if (p.some(vis)) Fb[cc] = (Fb[cc] ?? "") + `M${f0(p[0][0])},${f0(p[0][1])}Q${f0(p[1][0])},${f0(p[1][1])} ${f0(p[2][0])},${f0(p[2][1])}Q${f0(p[3][0])},${f0(p[3][1])} ${f0(p[0][0])},${f0(p[0][1])}z`; },
      vine: (a, b0, b1, w, n, cc = c1) => { c.S(cc, k * 0.03, [[a, b1], [a + 0.015, (b0 + b1) / 2], [a, b0 + 0.06]]); c.lf(cc, a, b0 + 0.12, 0, -0.16, 0.5); for (let i = 0; i < n; i++) { const b = lerp(b0 + 0.24, b1 - 0.06, i / Math.max(1, n - 1)); for (const s of [-1, 1]) c.lf(cc, a, b, s * w, -0.6 * w * Math.min(1.1, wx / hx), 0.32); } },
      tulip: (a, b, h, w) => { const t = b - h; c.F(c1, [[a - w * 0.5, b], [a - w, b - h * 0.45], [a - w * 1.05, t], [a - w * 0.42, t + h * 0.28], [a, t - h * 0.06], [a + w * 0.42, t + h * 0.28], [a + w * 1.05, t], [a + w, b - h * 0.45], [a + w * 0.5, b]]); },
      flower: (a, b, b1, w, i) => { const as = wx / hx; c.S(c1, k * 0.032, [[a, b], [a + jt(i, 0.01), (b + b1) / 2], [a, b1]]); c.tulip(a, b + 0.02, 0.2, 0.075 * 1.6 / as); for (const [y, s] of [[0.62, 1], [0.7, -1], [0.86, 1], [0.93, -1]]) c.lf(c1, a, lerp(b, b1, (y - b) / (1 - b) * 0.9), s * 0.16 / as, -0.13, 0.5); } };
    MOTIF[mot](c);
    const bc = o.tint ? o.tint(col(base), idx) : col(base);
    let inner = ""; for (const cc in Fb) inner += fill(Fb[cc], col(cc)); for (const kk in Sb) { const [cc, w] = kk.split("|"); inner += line(Sb[kk], col(cc), +w); }
    const tone = idx > 1 ? fill(poly([q(0, 0.72 + jt(idx, 0.08)), q(0.5, 0.86), q(1, 0.7 + jt(idx + 4, 0.1)), q(1, 1), q(0.5, 1), q(0, 1)]), E.ink, 0.1) : "";
    body += fill(poly(ed), bc) + tone + `<g opacity=".88">${inner}</g>`; seams += poly(ed);
  });
  // seam = ink line, small ticks across it (the keys' stitches), light running stitches beside
  body += line(seams, E.ink, lw, 0.9) + `<path d="${seams}" fill="none" stroke="${P.qstitch}" stroke-width="${f(lw * 2.6)}" stroke-dasharray="${f(lw * 0.55)} ${f(lw * 4.2)}" opacity=".5"/>`;
  return body;
}
const edgeOf = (map, u0 = 0, v0 = 0, u1 = 1, v1 = 1, n = 14) => { const p = []; for (let i = 0; i < n; i++) p.push(map(lerp(u0, u1, i / n), v0)); for (let i = 0; i < n; i++) p.push(map(u1, lerp(v0, v1, i / n))); for (let i = n; i > 0; i--) p.push(map(lerp(u0, u1, i / n), v1)); for (let i = n; i > 0; i--) p.push(map(u0, lerp(v0, v1, i / n))); return p; };
const uvD = (map, pts, close = true, ten = 0.6) => sm(pts.map(([u, v]) => map(u, v)), close, ten);
// woven cloth: one small pattern over the whole quilt
const weave = (d, a = 0.16) => { const id = UG.uid("w"); return `<pattern id="${id}" width="67" height="59" patternUnits="userSpaceOnUse" patternTransform="rotate(7)"><path d="M2,4h7M25,3h5M48,11h6M20,17h5M3,28h5M34,29h7M56,33h6M12,41h6M44,46h5M27,53h6M61,54h4" stroke="${E.ink}" stroke-width="1.8" opacity=".85"/><path d="M11,9h5M38,16h4M58,20h5M15,34h4M50,38h4M5,50h5M37,57h3" stroke="${P.qstitch}" stroke-width="1.6"/></pattern><path d="${d}" fill="url(#${id})" opacity="${a}"/>`; };
// a map through a typed grid of points: us x vs -> [x, y] (Catmull-Rom both ways)
function gridMap(us, vs, G) {
  const spl = (ks, vals, k) => { let i = 0; while (i < ks.length - 2 && k > ks[i + 1]) i++; const h = ks[i + 1] - ks[i], s = (k - ks[i]) / h, d = (j) => (j <= 0 ? (vals[1] - vals[0]) / (ks[1] - ks[0]) : j >= ks.length - 1 ? (vals[j] - vals[j - 1]) / (ks[j] - ks[j - 1]) : (vals[j + 1] - vals[j - 1]) / (ks[j + 1] - ks[j - 1])), s2 = s * s, s3 = s2 * s;
    return (2 * s3 - 3 * s2 + 1) * vals[i] + (s3 - 2 * s2 + s) * h * d(i) + (3 * s2 - 2 * s3) * vals[i + 1] + (s3 - s2) * h * d(i + 1); };
  return (u, v) => [0, 1].map((c) => spl(vs, G.map((row) => spl(us, row.map((p) => p[c]), u)), v));
}

// ---------------------------------------------------------------- shared pieces of the room
function sky(x0, y0, x1, y1, t, wind, moon, seed = 5) {
  let s = fill(rc(x0, y0, x1, y1, 1, 0), M.glass) + fill(poly([[x0, lerp(y0, y1, 0.52)], [lerp(x0, x1, 0.4), lerp(y0, y1, 0.47)], [x1, lerp(y0, y1, 0.55)], [x1, y1], [x0, y1]]), M.glass2, 0.55);
  let st = ""; for (let i = 0; i < 9; i++) st += dotD(lerp(x0, x1, hash(seed + i * 3)), lerp(y0, y1, 0.6 * hash(seed + i * 5))); s += line(st, M.star, 3.4, 0.8);
  const cl = (y, w, sp, i) => { const span = x1 - x0 + 2 * w, x = x0 - w + ((hash(seed + i * 9) * span + t * sp * wind) % span); return `M${f(x - w)},${f(y)}q${f(w * 0.7)},-9 ${f(w)},-10q${f(w * 0.6)},2 ${f(w)},8q-${f(w * 0.5)},10 -${f(w)},9q-${f(w * 0.6)},2 -${f(w)},-7z`; };
  if (moon) s += UG.lightBlobs(moon.x, moon.y, [moon.r * 1.9, moon.r * 1.42], M.halo, [0.24, 0.3], 3) + fill(ell(moon.x, moon.y, moon.r, moon.r, 7, 0.012, 16), M.moonDisc) + fill([[-0.42, -0.5, 0.13], [-0.1, -0.36, 0.17], [0.55, 0.05, 0.16], [-0.5, 0.25, 0.11], [0.2, 0.5, 0.14], [0.62, -0.48, 0.09], [-0.18, 0.66, 0.08]].map(([a, b, q], i) => ell(moon.x + a * moon.r, moon.y + b * moon.r, q * moon.r, q * moon.r * 1.15, i + 4, 0.12, 8)).join(""), M.moonPit, 0.75);
  s += fill([0.12, 0.3, 0.46, 0.58].map((q, i) => cl(lerp(y0, y1, q), (x1 - x0) * (0.13 + 0.08 * hash(i + seed)), 5 + 3 * i, i)).join(""), M.cloud, 0.75);
  return s;
}
// a leafy twig outside or in a jug: from (x, y) up; lean in rad
function twig(x, y, h, lean, n, leaf, stem, seed, t, wind, lw = 0.44) {
  const sway = wind * 0.035 * Math.sin(t * 1.3 + seed), at = (u) => [x + Math.sin(lean + sway * u) * h * u + Math.sin(u * 3 + seed) * h * 0.03, y - Math.cos(lean + sway * u) * h * u]; let lv = "";
  for (let i = 0; i < n; i++) { const u = 0.3 + 0.62 * i / n, p = at(u), L = h * (0.27 - 0.07 * u); for (const s of [-1, 1]) lv += leafD(p[0], p[1], -Math.PI / 2 + lean + s * (0.75 + jt(seed + i + s, 0.2)) + sway * 2, L, L * lw); }
  const e = at(0.94); lv += leafD(e[0], e[1], -Math.PI / 2 + lean + sway * 3, h * 0.18, h * 0.05);
  return line(sm([at(0), at(0.35), at(0.7), at(1)], false), stem, Math.max(2.4, h * 0.022)) + fill(lv, leaf);
}
const bush = (x, y, s, seed, t, wind, ca = mix(M.cloud, M.moonDisc, 0.16), cb = mix(M.night, E.ink, 0.45)) => fill(ell(x, y + 10 * s, 95 * s, 46 * s, seed, 0.15), cb) + twig(x - 50 * s, y, 160 * s, -0.5, 4, cb, cb, seed, t, wind) + twig(x + 60 * s, y, 150 * s, 0.66, 4, cb, cb, seed + 1, t, wind) + twig(x - 8 * s, y, 185 * s, -0.12, 4, ca, cb, seed + 2, t, wind) + twig(x + 30 * s, y + 6, 135 * s, 0.6, 3, ca, cb, seed + 3, t, wind);
// a wooden beam from a to b, wide px; light edge above / left
function beam(a, b, w, seed, c = {}) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), nx = -dy / L * w / 2, ny = dx / L * w / 2, col = c.col ?? P.beam, d = quad([[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]], seed, w * 0.045, 110);
  const sd = c.side ?? 1, off = (k0, k1) => poly([[a[0] + nx * k0, a[1] + ny * k0], [b[0] + nx * k0, b[1] + ny * k0], [b[0] + nx * k1, b[1] + ny * k1], [a[0] + nx * k1, a[1] + ny * k1]]);
  return shp(d, col, fill(off(0.42 * sd, 1.2 * sd), c.dark ?? P.beamD, 0.75) + fill(off(-0.74 * sd, -1.2 * sd), c.lit ?? P.beamL, 0.6) + grainAlong(a, b, w * 0.8, Math.round(L / 55), seed, c.dark ?? P.beamD, 3.4, 0.8) + grainAlong(a, b, w * 0.8, Math.round(L / 120), seed + 9, c.lit ?? P.beamL, 2.4, 0.6), c.w ?? W1, seed);
}
// curtain: m(a, b) = its cloth (a 0..1 across, b 0..1 down), n folds, a vine down every fold
function curtain(m0, n, t, wind, seed, o = {}) {
  const m = (a, b) => { const p = m0(a, b); return [p[0] + wind * 7 * b * Math.sin(t * 1.1 + a * 2.2 + seed), p[1]]; }, col = (b0, b1) => { const q = []; for (let i = 0; i <= 5; i++) q.push(m(b0, i / 5)); for (let i = 5; i >= 0; i--) q.push(m(b1, i / 5)); return q; };
  const k = o.k ?? 1; let inner = "", v = "", fl = "", folds = "";
  for (let i = 0; i < n; i++) {
    inner += fill(poly(col((i + 0.66) / n, (i + 1) / n)), P.curtainD, 0.72) + fill(poly(col((i + 0.03) / n, (i + 0.13) / n)), mix(P.curtain, P.qred, 0.6), 0.5);
    if (i) folds += sm(Array.from({ length: 6 }, (_, j) => m(i / n, j / 5)), false);
    const c = (b) => m((i + 0.4) / n, b), steps = o.steps ?? 9; v += sm(Array.from({ length: 9 }, (_, j) => { const p = c(j / 8); return [p[0] + jt(seed + i * 3 + j, 6 * k), p[1]]; }), false);
    for (let j = 0; j < steps; j++) { const b = (j + 0.5 + jt(seed + j + i * 7, 0.12)) / steps, p = c(b); for (const s of [-1, 1]) { const y = p[1] + s * 9 * k; if (hash(seed + i * 11 + j * 3 + s) < 0.16) { fl += ell(p[0] + s * 22 * k, y - 16 * k, 12 * k, 15 * k, seed + j, 0.1, 7); v += `M${f(p[0])},${f(y)}l${f(s * 16 * k)},${f(-9 * k)}`; } else fl += leafD(p[0], y, -Math.PI / 2 + s * 0.85, 38 * k, 11 * k); } }
  }
  const N = 5, out = []; for (let i = 0; i <= N; i++) out.push(m(0, i / N)); for (let i = 0; i <= n * 2; i++) { const p = m(i / n / 2, 1); out.push([p[0], p[1] + (i % 2 ? 9 : -3) * k]); } for (let i = N; i >= 0; i--) out.push(m(1, i / N)); const d = sm(out, true, 0.35);
  return shp(d, P.curtain, inner + line(v, P.curtainPat, 5 * k) + fill(fl, P.curtainPat) + weave(d, 0.12), o.w ?? W1, seed) + inkd(folds, W2, seed + 2);
}
function pillow(pts, seed, o = {}) {
  const d = sm(pts, true, 0.8), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0;
  let s = fill(sm(pts.map(([x, y]) => [lerp(x, x0 + w * 0.42, 0.13) - w * 0.02, lerp(y, y0 + h * 0.36, 0.16)]), true, 0.8), mix(P.pillow, "#ffffff", 0.16), 0.7) + fill(poly([[x0, y1 - h * 0.13], [x0 + w * 0.4, y1 - h * 0.08], [x1 - w * 0.1, y1 - h * 0.2], [x1 - w * 0.02, y0 + h * 0.2], [x1 + 9, y0], [x1 + 9, y1 + 9], [x0, y1 + 9]]), P.pillowD, 0.75);
  for (const v of o.vines ?? []) { let st = "", lv = ""; const [xa, ya, xb, yb] = v, n = 6; st += `M${f(xa)},${f(ya)}Q${f((xa + xb) / 2 + 8)},${f((ya + yb) / 2)} ${f(xb)},${f(yb)}`; for (let i = 0; i < n; i++) { const u = (i + 0.4) / n, x = lerp(xa, xb, u) + 7 * Math.sin(u * 3.1), y = lerp(ya, yb, u); for (const q of [-1, 1]) lv += leafD(x, y, -Math.PI / 2 + q * 0.95, 25 * (o.k ?? 1), 7.5 * (o.k ?? 1)); } s += line(st, P.pillowPat, 4) + fill(lv, P.pillowPat); }
  let cr = ""; for (const [a, b, c, e] of o.creases ?? []) cr += `M${f(x0 + a * w)},${f(y0 + b * h)}q${f((c - a) * w * 0.5)},${f(h * 0.05)} ${f((c - a) * w)},${f((e - b) * h)}`; s += line(cr, mix(P.pillowD, E.ink, 0.35), 4, 0.8);
  return shp(d, P.pillow, s + (o.extra ?? "") + weave(d, 0.07), W1, seed);
}
// the lavender jug, x, y = middle of its foot, s = 1 at key I6's size
function jug(x, y, s, t, wind) {
  const p = (a, b) => [x + a * s, y + b * s], X = (d) => d.map(([a, b]) => p(a, b)); let g = "";
  [[-22, -0.34], [2, 0.03], [24, 0.36], [-8, -0.14], [14, 0.2]].forEach(([dx, l], i) => { const h = (i < 3 ? 152 : 118) * s, sw = l + wind * 0.03 * Math.sin(t * 1.2 + i), a = p(dx, -104), e = [a[0] + Math.sin(sw) * h, a[1] - Math.cos(sw) * h]; let b = ""; for (let j = 0; j < 7; j++) { const u = 0.42 + j * 0.09, bx = lerp(a[0], e[0], u), by = lerp(a[1], e[1], u); for (const q of j < 6 ? [-1, 1] : [0]) b += leafD(bx, by, -Math.PI / 2 + sw + q * 0.7, 23 * s, 8 * s); } g += line(poly([a, e], false), P.qgreen, 4 * s) + fill(b, i % 2 ? mix(P.lavender, E.ink, 0.25) : P.lavender) + line(b, E.ink, 1.6 * s, 0.35); });
  const hd = sm(X([[-40, -92], [-72, -108], [-88, -84], [-78, -48], [-54, -30]]), false); g += line(hd, E.ink, 22 * s) + line(hd, P.jug, 11 * s);
  const bd = sm(X([[-34, -106], [34, -106], [38, -92], [30, -82], [50, -54], [52, -28], [38, -2], [0, 2], [-38, -2], [-52, -28], [-50, -54], [-30, -82], [-38, -92]]), true, 0.7), bnd = (b, w, c) => line(sm(X([[-54, b], [0, b + 5], [54, b]]), false), c, w * s); let tr = ""; for (let i = 0; i < 5; i++) tr += poly(X([[-46 + i * 20, -52], [-36 + i * 20, -66], [-26 + i * 20, -52]])); let wv = ""; for (let i = 0; i < 6; i++) wv += ell(...p(-45 + i * 18, -33), 9 * s, 6 * s, i, 0.05, 7);
  g += shp(bd, P.jug, bnd(-90, 5, P.jugPat) + fill(tr, P.jugPat) + fill(wv, P.qgold, 0.85) + bnd(-22, 9, P.jugPat) + fill(poly(X([[22, -110], [60, -110], [60, 9], [8, 9], [34, -30], [32, -60], [20, -84]])), mix(P.jug, E.ink, 0.5), 0.35) + line(sm(X([[-38, -54], [-41, -36], [-34, -16]]), false), "#ffffff", 5 * s, 0.4), W1 * Math.min(1, s + 0.15), 4);
  return g;
}

// ---------------------------------------------------------------- BEDSIDE (key I6)
const BS_MAP = gridMap([0, 0.2, 0.42, 0.6, 0.76, 0.9, 1], [0, 0.15, 0.34, 0.54, 0.79, 1], [
  [[-95, 1460], [150, 1326], [400, 1266], [590, 1322], [770, 1340], [950, 1290], [1185, 1336]],
  [[-98, 1562], [152, 1424], [420, 1352], [622, 1402], [800, 1408], [975, 1364], [1190, 1420]],
  [[-104, 1742], [176, 1608], [452, 1520], [645, 1540], [826, 1522], [1002, 1520], [1196, 1584]],
  [[-110, 1922], [196, 1792], [466, 1702], [654, 1694], [852, 1648], [1024, 1666], [1200, 1734]],
  [[-114, 2130], [206, 2012], [482, 1926], [672, 1896], [872, 1856], [1042, 1872], [1204, 1934]],
  [[-118, 2330], [210, 2212], [490, 2126], [680, 2096], [880, 2056], [1050, 2072], [1208, 2134]]]);
function windowSide(x0, y0, x1, y1, t, st, o = {}) {      // the teal window of key I6: panes x0..x1 y0..y1, cross at o.cx, o.cy
  const cx = o.cx ?? (x0 + x1) / 2, cy = o.cy ?? lerp(y0, y1, 0.5), jl = o.jamb ?? 62, b = 14; let s = "";
  s += shp(quad([[x0 - jl - 18 - b, y0 - 40], [x1 + 90, y0 - 40], [x1 + 90, y1 + 48], [x0 - jl - 18 - b, y1 + 48]], 3, 2), P.wframe, "", W1, 2);
  s += fill(poly([[x0 - b - jl, y0 - 40], [x0 - b, y0 - 40], [x0 - b, y1 + 6], [x0 - b - jl, y1 + 44]]), P.wframeD, 0.6) + fill(poly([[x0 - b - jl, y1 + 44], [x0 - b, y1 + 8], [x1 + 90, y1 + 8], [x1 + 90, y1 + 44]]), P.wframeL, 0.5) + inkd(poly([[x0 - b - jl, y1 + 46], [x0 - b, y1 + 8]], false), W2, 3);
  const pane = rc(x0, y0, x1, y1, 5, 0); s += fill(rc(x0 - b, y0 - b, x1 + b, y1 + b, 6, 1), P.wframe) + inkd(rc(x0 - b, y0 - b, x1 + b, y1 + b, 6, 1), W2, 4);
  s += clipTo(pane, sky(x0, y0, x1, y1, t, st.wind, o.moon, 11) + (o.outside ?? bush(x0 + 62, y1 + 6, 0.92, 3, t, st.wind) + bush(x1 - 40, y1 + 8, 0.86, 9, t, st.wind, mix(M.night2, M.cloud, 0.4)))) + inkd(pane, W2, 5);
  const bar = (d, li) => fill(d, P.wframe) + fill(li, P.wframeL) + inkd(d, W2, 6); s += bar(rc(x0 - 6, cy - 11, x1 + 6, cy + 11, 7, 1), rc(x0, cy - 9, x1, cy - 3, 7, 1)) + bar(rc(cx - 12, y0 - 10, cx + 11, y1 + 6, 8, 1), rc(cx - 10, y0, cx - 4, y1, 8, 1));
  s += grainAlong([x0 - b - jl - 9, y0 + 20], [x0 - b - jl - 9, y1], 9, 6, 21, P.wframeD, 3, 0.9) + grainAlong([x1 + 40, y0], [x1 + 40, y1], 34, 7, 22, P.wframeD, 3, 0.9);
  return s;
}
function bedside(t, st) {
  const V = UP.VIEWS.BEDSIDE.at, c = st.candle, w = V.window, x0 = w.x - w.w / 2 + 62, x1 = w.x + w.w / 2, y0 = w.y - w.h / 2 - 60, y1 = w.y + w.h / 2 - 20, fk = flick(t) * c;
  const wallC = mix(P.plasterD, M.night, 0.22); let b = fill(rc(-90, -90, 1170, 1500, 1, 0), wallC) + UG.patches([-90, -90, 1170, 700], [P.plaster, P.plasterD], 5, 4, 0.35) + UG.dabs([0, 0, 640, 560], 26, 8, [P.plaster, P.plasterD], 26, 5, 0.5);
  
  b += beam([12, -90], [12, 720], 56, 31) + beam([-70, 250], [150, -80], 104, 32) + beam([70, 400], [84, 560], 44, 33, { w: W2 }) + beam([-90, 387], [226, 387], 38, 34, { side: 1 }) + jug(136, 368, 1, t, st.wind);
  b += windowSide(x0, y0, x1, y1, t, st, { cx: w.x + 18, cy: 176, moon: V.moon });
  b += curtain((a, q) => [lerp(lerp(262, 236, q), lerp(562, 452, q * q * 0.4 + q * 0.6), a), lerp(-95, lerp(478, 466, a), q)], 3, t, st.wind, 3);
  // head board: teal, carved arch, painted tulip
  const hb = [[-95, 545], [40, 520], [200, 488], [350, 468], [480, 462], [620, 468], [760, 494], [870, 528], [960, 566], [960, 1400], [-95, 1400]], rim = hb.slice(0, 9), low = rim.map(([x, y]) => [x, y + 32]).reverse();
  b += shp(sm(hb, true, 0.35), P.bedwoodD, fill(sm(rim.concat(low), true, 0.3), P.bedwoodL) + grainAlong([-60, 640], [900, 640], 160, 9, 41, P.bedwood, 3, 0.8) + [90, 330, 580, 800].map((x) => line(`M${x},${540}v700`, E.ink, 3, 0.4)).join("") + ornament(485, 580, 1.15), W1, 5) + inkd(sm(rim.map(([x, y]) => [x, y + 34]), false), W2, 8);
  b += post(1003, 424, 48, 960, 1050, 1400);
  b += pillow([[-60, 800], [60, 760], [240, 770], [420, 800], [452, 900], [440, 1200], [430, 1400], [-60, 1400]], 14, { creases: [[0.86, 0.12, 0.8, 0.3]] }) + pillow([[560, 860], [640, 790], [860, 700], [1040, 690], [1110, 730], [1130, 1000], [1120, 1400], [560, 1400]], 15, { vines: [[1040, 1010, 1010, 740]], creases: [[0.5, 0.08, 0.6, 0.22], [0.42, 0.2, 0.46, 0.36], [0.92, 0.4, 0.8, 0.5]], k: 1.25 });
  b += dusk(330, 900, 420, 1350, "#5c56a4", 0.55 + 0.15 * c) + glow(V.candle.x, V.candle.y - 160, 900, WARM, 0.34 * c);
  // the quilt over the knees
  const hum = (u) => Math.exp(-(((u - 0.4) / 0.11) ** 2)), map = (u, v) => { const p = BS_MAP(u, v); return [p[0], p[1] + (1 - st.knees) * 60 * hum(u) * (1 - v)]; }, od = sm(edgeOf(map), true, 0.5);
  const U = (pts) => uvD(map, pts); let q = quilt(map, { lw: 5.4 });
  q += fill(U([[0.5, 0], [0.6, 0.04], [0.66, 0.2], [0.68, 0.5], [0.66, 0.8], [0.6, 1], [0.52, 1], [0.58, 0.7], [0.585, 0.45], [0.56, 0.22]]), E.ink, 0.3) + fill(U([[0, 0], [0.13, 0], [0.09, 0.2], [0.1, 0.5], [0.07, 0.8], [0.09, 1], [0, 1]]), E.ink, 0.3) + fill(U([[0.93, 0.06], [1, 0.02], [1, 1], [0.95, 1], [0.97, 0.7], [0.94, 0.4]]), E.ink, 0.28);
  q += fill(U([[0.26, 0.03], [0.4, 0.02], [0.47, 0.08], [0.42, 0.16], [0.36, 0.13], [0.24, 0.14]]), "#ffe2b0", 0.13) + fill(U([[0.82, 0.03], [0.9, 0.02], [0.93, 0.1], [0.9, 0.3], [0.85, 0.2], [0.79, 0.16]]), "#ffe2b0", 0.12);
  for (const [pts, w0] of [[[[0.595, 0.01], [0.64, 0.12], [0.655, 0.27]], 9], [[[0.56, 0.05], [0.6, 0.16], [0.61, 0.24]], 6], [[[0.13, 0.03], [0.1, 0.14], [0.1, 0.26]], 8], [[[0.17, 0.1], [0.15, 0.2], [0.155, 0.28]], 5], [[[0.66, 0.4], [0.675, 0.52], [0.67, 0.66]], 6], [[[0.95, 0.05], [0.94, 0.14], [0.955, 0.24]], 6]]) q += fill(taper(map, pts, w0), E.ink, 0.85);
  const pn = (u0, v0, u1, v1) => uvD(map, [[u0, v0], [(u0 + u1) / 2, v0], [u1, v0], [u1 - 0.03, (v0 + v1) / 2], [u1 - 0.06, v1], [(u0 + u1) / 2 - 0.06, v1], [u0 - 0.06, v1], [u0 - 0.03, (v0 + v1) / 2]], true, 0.12);
  q += moonPatch(pn(0.5, 0.05, 0.62, 0.27) + pn(0.645, 0.05, 0.765, 0.27) + pn(0.462, 0.31, 0.582, 0.56) + pn(0.607, 0.31, 0.727, 0.56), 0.2 + 0.12 * (1 - c));
  q += dusk(V.candle.x + 300, V.candle.y, 380, 1250, VIO, 0.45 * c) + glow(V.candle.x, V.candle.y + 10, 640 * (1 + 0.02 * fk), WARM, 0.42 * c, 0.9);
  const m = clipTo(od, q + weave(od)) + inkd(od, W1, 6);
  const fr = stool(150, 1800, 172, 34, 58);
  const over = glow(V.candle.x, V.candle.y - 20, 760 * (1 + 0.02 * fk), WARM, 0.2 * c) + disc(V.candle.x + 2, V.candle.y + 10, 150 * (1 + 0.015 * fk), 0.2 * c, 22);
  return { back: b, mid: m, front: fr, over, at: { ...V, candleFoot: { x: 118, y: 1792 }, hem: 1300, lapT: { x: 360, y: 1300 }, lapR: { x: 820, y: 1330 }, light: { ...(c > 0.3 ? V.candle : V.moon), warm: c > 0.3 } } };
}
const taper = (map, pts, w) => { const p = []; for (let i = 0; i <= 8; i++) { const s = i / 8, a = pts, u = (1 - s) ** 2 * a[0][0] + 2 * s * (1 - s) * a[1][0] + s * s * a[2][0], v = (1 - s) ** 2 * a[0][1] + 2 * s * (1 - s) * a[1][1] + s * s * a[2][1]; p.push(map ? map(u, v) : [u, v]); } return UG.taper(p, w, 1.2, 0, 3); };
// the painted tulip with leaves, dots and roses of the keys' bed; w: half width scale
function ornament(x, y, s, o = {}) {
  const p = (a, b) => [x + a * s, y + b * s], X = (a) => a.map(([q, r]) => p(q, r)); let g = fill(sm(X([[-20, -4], [-36, -24], [-38, -56], [-18, -36], [0, -62], [18, -36], [38, -56], [36, -24], [20, -4]]), true, 0.3), P.qgold), st = `M${p(0, 0).map(f)}L${p(0, 34).map(f)}`, lv = "";
  for (const q of [-1, 1]) { st += sm(X([[q * 10, 30], [q * 50, 14], [q * 112, 22]]), false); for (const [a, b, an, L] of [[46, 14, -0.9, 40], [78, 16, -0.6, 36], [112, 22, -0.15, 34], [70, 18, 0.45, 32], [96, 22, 0.6, 28]]) { const c = p(q * a, b); lv += leafD(c[0], c[1], q > 0 ? an : Math.PI - an, L * s, 9 * s); } }
  g += line(st, P.qgold, 5 * s) + fill(lv, P.qgold);
  if (!o.lite) { let d = ""; for (const [a, b] of [[60, -30], [86, -34], [104, -14], [150, -4], [222, 14], [246, 20]]) for (const q of [-1, 1]) { const c = p(q * a, b); d += dotD(c[0], c[1]); } g += line(d, P.qgold, 9 * s) + [-1, 1].map((q) => rose(...p(q * 184, 2), 21 * s, 5 + q)).join(""); }
  return g;
}
const rose = (x, y, r, seed) => { let d = ""; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + seed; d += ell(x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, r * 0.56, r * 0.52, seed + i, 0.06, 7); } return fill(d, P.rugPat) + line(`M${f(x - r * 0.3)},${f(y)}q${f(r * 0.1)},${f(-r * 0.45)} ${f(r * 0.45)},${f(-r * 0.2)}q${f(r * 0.2)},${f(r * 0.4)} ${f(-r * 0.25)},${f(r * 0.4)}`, mix(P.rugPat, E.ink, 0.45), Math.max(2, r * 0.13)); };
function post(x, y, r, x0, x1, y1) {
  const body = quad([[x0 + 6, y + 80], [x1 - 6, y + 80], [x1, y1], [x0, y1]], 6, 2), ring = sm([[x - r, y + r * 0.95], [x, y + r * 0.72], [x + r, y + r * 0.95], [x + r * 1.02, y + r * 1.45], [x, y + r * 1.62], [x - r * 1.02, y + r * 1.45]], true, 0.6);
  const li = (d) => fill(d, P.bedwoodL, 0.75); return shp(body, P.bedwood, li(rc(x0, y + 60, x0 + 17, y1, 2, 1)) + fill(rc(x1 - 28, y + 60, x1 + 9, y1, 3, 1), P.bedwoodD) + grainAlong([x, y + 90], [x, y1], (x1 - x0) * 0.6, 8, 12, P.bedwoodD, 3, 0.9), W1, 7) + shp(ring, P.bedwood, li(ell(x - r * 0.62, y + r * 1.1, r * 0.24, r * 0.3)), W1, 8) + shp(ell(x, y, r, r, 5, 0.02, 14), P.bedwood, fill(ell(x + r * 0.55, y + r * 0.5, r * 0.95, r * 0.9, 4), P.bedwoodD, 0.7) + li(ell(x - r * 0.4, y - r * 0.42, r * 0.36, r * 0.24, 3)), W1, 9);
}
// painted stool: cx, cy = middle of its top, rx ry = the top, th = rim
function stool(cx, cy, rx, ry, th) {
  let s = ""; for (const [q, w] of [[-0.62, 46], [0.62, 46], [0.05, 50]]) { const x = cx + q * rx; s += shp(quad([[x - w / 2, cy + th * 0.6], [x + w / 2, cy + th * 0.6], [x + w / 2 + q * 22, 2010], [x - w / 2 + q * 22, 2010]], 4 + q, 2), P.beam, fill(rc(x + 6, cy, x + w, 2010, 2, 1), P.beamD, 0.8), W1, 3); }
  const side = sm([[cx - rx, cy], [cx - rx * 0.98, cy + th * 0.7], [cx - rx * 0.6, cy + th + ry * 0.5], [cx, cy + th + ry * 0.8], [cx + rx * 0.6, cy + th + ry * 0.5], [cx + rx * 0.98, cy + th * 0.7], [cx + rx, cy], [cx, cy - 4]], true, 0.4); let lv = ""; for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9 * 2 - 1, x = cx + u * rx * 0.94, y = cy + th * 0.72 + ry * 0.8 * Math.sqrt(1 - u * u); lv += leafD(x, y, -0.9, 20, 7) + leafD(x, y, -2.2, 20, 7); }
  s += shp(side, P.tableD, fill(lv, P.qgold, 0.85), W1, 5);
  return s + shp(ell(cx, cy, rx, ry, 8, 0.01, 16), P.table, fill(ell(cx - rx * 0.1, cy - 3, rx * 0.86, ry * 0.78, 9, 0.02, 16), P.tableL, 0.45) + line(ell(cx, cy, rx * 0.83, ry * 0.78, 9, 0.01, 16), P.qgold, 4, 0.7, "26 12") + fill(ell(cx + 6, cy + 5, rx * 0.5, ry * 0.5, 3, 0.03), E.ink, 0.28), W1, 6);
}

// ---------------------------------------------------------------- BEDTOP (key I7): K(x, y) = the key's own px -> this view
const K = (x, y) => [1.03 * x + 10, 1.03 * y + 55], KS = (a) => a.map(([x, y]) => K(x, y));
const lie = (u, v, c) => { const w = v < 0.12 ? lerp(0.13, 0.165, v / 0.12) : lerp(0.165, 0.085, clamp((v - 0.12) / 0.8)); return Math.exp(-(Math.abs((u - c) / w) ** 3)) * (1 - ss(0.86, 0.98, v)); };      // how much of a lying body is under (u, v)
const TOMU = 0.3, ROSU = 0.74;
const topMap = (sink = 0, two = false) => (u, v) => {
  const xl = -46, xr = lerp(752, 838, v), arch = (1 - 0.72 * v) * (62 * (1 - Math.abs(2 * u - 1.02) ** 2.2)), s = sink > 0 ? sink * 1 : 0;
  let x = lerp(xl, xr, u), y = lerp(1034, 1756, v) - arch - 30 * lie(u, v, TOMU) * (1 - v) - (two ? 30 * lie(u, v, ROSU) * (1 - v) : 0);
  if (s) { const run = ss(0, 1, clamp(s * 1.75 - v * 0.75)), g = lie(u, v, ROSU) * run; y += 30 * g * (1 - 0.4 * v) + 10 * run * Math.exp(-(((u - ROSU) / 0.3) ** 2)) * (1 - v); x -= (u - ROSU) * 60 * run * Math.exp(-(((u - ROSU) / 0.24) ** 2)); }
  return [x, y];
};
function bedtop(t, st) {
  const V = UP.VIEWS.BEDTOP.at, two = st.people === "two", lit = st.lanternOn ? st.lantern : st.candle, fk = 0.02 * flick(t) * lit, L = { x: V.lantern.x, y: V.lantern.y + 70 }, map = topMap(st.sinkR, two), run = (v) => ss(0, 1, clamp(st.sinkR * 1.75 - v * 0.75)) * (st.sinkR > 0 ? 1 : 0);
  // floor: boards run away to the head, a little fanned
  const fx = (i, y) => lerp(-420 + i * 84, -420 + i * 84 + (i - 9) * 11, (y + 90) / 2100); let b = fill(rc(-90, -90, 1170, 2010, 1, 0), P.floor), sm1 = "", jn = "";
  for (let i = 4; i < 20; i++) { const h = hash(i * 7.3); if (h < 0.62) b += fill(poly([[fx(i, -90), -90], [fx(i + 1, -90), -90], [fx(i + 1, 2010), 2010], [fx(i, 2010), 2010]]), h < 0.3 ? P.floorD : P.floorL, h < 0.3 ? 0.35 : 0.22); sm1 += `M${f(fx(i, -90))},-90L${f(fx(i, 2010))},2010`; for (const q of [hash(i * 3.1), hash(i * 5.7) * 0.5 + 0.5]) { const y = lerp(-60, 1980, q); jn += `M${f(fx(i, y))},${f(y)}L${f(fx(i + 1, y))},${f(y + 6)}`; } b += grainAlong([fx(i + 0.5, 0), 0], [fx(i + 0.5, 1920), 1920], 52, i > 10 || i < 7 ? 10 : 4, i * 13, P.floorD, 3, 0.75, 0.12) + (i > 11 ? grainAlong([fx(i + 0.5, 0), 0], [fx(i + 0.5, 1920), 1920], 48, 4, i * 17, P.floorL, 2.6, 0.7, 0.1) : ""); }
  b += line(sm1, E.ink, W2, 0.9) + line(jn, E.ink, W2, 0.85); let nl = ""; for (let i = 12; i < 20; i++) for (const y of [260, 760, 1490, 1870]) nl += dotD(fx(i + 0.18, y), y + 14) + dotD(fx(i + 0.8, y), y + 14); b += line(nl, E.ink, 7, 0.6);
  // the window, painted flat as in the key, moon light on its sill
  const wf = KS([[-110, -140], [488, -140], [484, 204], [230, 250], [0, 290], [-110, 306]]), op = KS([[40, -140], [424, -140], [424, 172], [240, 206], [98, 244]]), wp = KS([[66, -140], [372, -140], [374, 134], [230, 160], [118, 186]]);
  b += fill(poly(wf.map(([x, y]) => [x + 16, y + 26])), E.ink, 0.35) + shp(quad(wf, 3, 2), P.beam, grainAlong(K(0, 268), K(480, 184), 50, 9, 3, P.beamD, 3.4, 0.9) + grainAlong(K(16, 0), K(40, 250), 40, 6, 4, P.beamD, 3.4, 0.9), W1, 3) + shp(quad(op, 4, 1.5), mix(P.wframe, M.cloud, 0.35), fill(poly(KS([[98, 244], [118, 186], [230, 160], [374, 134], [424, 172], [240, 206]])), mix(P.wframeL, M.cloud, 0.4), 0.8), W2, 4);
  const pv = poly(wp); b += clipTo(pv, sky(20, -90, 420, 260, t, st.wind, null, 14) + `<g transform="rotate(-9 250 230)">${bush(150, 262, 0.75, 4, t, st.wind)}${bush(335, 236, 0.8, 8, t, st.wind)}</g>`) + inkd(pv, W2, 5);
  for (const [a, c, w] of [[K(158, -140), K(172, 214), 20], [K(262, -140), K(268, 156), 9], [K(80, 66), K(374, 14), 9]]) b += line(poly([a, c], false), E.ink, w + 9) + line(poly([a, c], false), P.wframe, w);
  // dog roses over the sill, gold vine, the painted chest with roses on it
  const lf = (list, c) => fill(list.map(([x, y, a, l]) => { const p = K(x, y), sw = st.wind * 0.05 * Math.sin(t * 1.2 + x); return leafD(p[0], p[1], a + sw, l, l * 0.3); }).join(""), c);
  b += fill(ell(...K(560, 92), 120, 96, 7, 0.12), E.ink, 0.3) + line(sm(KS([[470, -60], [492, 40], [506, 128]]), false) + sm(KS([[540, -90], [600, 10], [622, 60]]), false), P.qgreen, 6) + lf([[486, 10, 2.8, 58], [490, 40, 0.5, 52], [498, 78, 2.7, 60], [500, 90, 0.7, 62], [505, 118, 1.9, 60], [470, -20, 2.5, 60], [588, 24, 0.4, 56], [600, 34, 1.3, 52], [540, 88, 2.2, 54], [566, 88, 0.9, 58], [560, 30, 3.6, 52]], P.qgreen) + lf([[494, 60, 3.4, 54], [492, 20, 5.6, 54], [604, 10, 5.9, 58], [574, 96, 1.5, 54]], mix(P.qgreen, P.pillowPat, 0.6)) + rose(...K(550, 64), 33, 3) + rose(...K(478, 40), 22, 6) + rose(...K(612, -26), 30, 8);
  const ch = KS([[806, 70], [850, -140], [1180, -140], [1180, 318], [856, 316], [852, 352], [822, 350]]);
  b += fill(poly(ch.map(([x, y]) => [x - 26, y + 24])), E.ink, 0.4) + shp(quad(ch, 6, 2), P.chest, fill(poly(KS([[806, 70], [850, -140], [850, 72], [856, 354], [822, 354]])), P.chestD, 0.9) + fill(poly(KS([[850, 72], [1180, 78], [1180, 100], [850, 96]])), P.bedwoodL, 0.9) + [905, 955, 1005, 1055].map((x) => line(poly(KS([[x, 100], [x + 3, 244]]), false), E.ink, 3, 0.65)).join("") + fill(poly(KS([[852, 266], [1180, 266], [1180, 310], [856, 308]])), P.jug) + line(poly(KS([[850, 262], [1180, 262]]), false) + poly(KS([[856, 311], [1180, 312]]), false) + poly(KS([[850, 98], [1180, 101]]), false), E.ink, W2) + line(sm(KS([[850, 276], [882, 304], [916, 276], [952, 304], [990, 276], [1028, 304], [1066, 276], [1100, 304]]), false), P.pillowPat, 4) + lf([[878, 296, -2.2, 24], [878, 296, -0.9, 24], [950, 296, -2.2, 24], [950, 296, -0.9, 24], [1028, 296, -2.2, 24], [1028, 296, -0.9, 24]], P.jugPat) + grainAlong(K(870, 180), K(1080, 180), 120, 12, 6, P.chestD, 3, 0.9, 0.2) + fill(ell(...K(884, 201), 9, 9), P.beamL) + inkd(ell(...K(884, 201), 10, 10), 3), W1, 6);
  b += rose(...K(878, 34), 26, 4) + rose(...K(1018, 42), 30, 2) + rose(...K(948, -8), 22, 9) + lf([[900, 40, 0.3, 40], [990, 50, 2.9, 42], [1046, 30, 0.2, 42], [856, 20, 3.5, 34], [940, 18, 1.2, 36]], P.qgreen) + line(sm(KS([[746, -90], [752, 30], [738, 120]]), false) + sm(KS([[770, -90], [778, 80], [786, 200]]), false), P.curtainPat, 5) + lf([[750, 0, 2.3, 44], [750, 10, 0.9, 40], [748, 60, 2.4, 46], [742, 100, 1.9, 46], [740, 112, 1, 40], [776, 60, 0.9, 42], [780, 110, 2.2, 42], [782, 140, 0.8, 42], [786, 186, 1.7, 46], [774, 20, 2.4, 40]], P.curtainPat);
  // rag rug
  const rg = KS([[706, 716], [1180, 756], [1180, 1420], [792, 1412], [770, 1080]]), ri = KS([[738, 750], [1180, 786], [1180, 1376], [826, 1370], [800, 1080]]); let rs = ""; for (let i = 0; i < 26; i++) { const y = 740 + i * 27; rs += `M${f(K(690, y)[0])},${f(K(690, y)[1])}q200,14 460,18`; }
  b += fill(poly(rg.map(([x, y]) => [x + 4, y + 16])), E.ink, 0.35) + shp(quad(rg, 8, 4), P.rug, line(rs, P.rugD, 7, 0.75) + inkd(quad(ri, 9, 2), 0.1) + `<path d="${quad(ri, 9, 2)}" fill="none" stroke="${P.curtainPat}" stroke-width="7" stroke-dasharray="15 11"/>` + fill(poly(KS([[780, 1376], [1180, 1388], [1180, 1420], [780, 1420]])), P.rugPat, 0.8) + [[1000, 880], [902, 1260], [1010, 1270], [1090, 1180], [1050, 1010], [880, 1130]].map(([x, y], i) => { const p = K(x, y); return line(`M${f(p[0])},${f(p[1])}v104`, P.qgreen, 6) + fill([[36, 0.6], [44, 2.5], [70, 0.6], [78, 2.5]].map(([d, a]) => leafD(p[0], p[1] + d + 18, a > 1.5 ? -2.5 : -0.65, 36, 11)).join(""), P.qgreen) + rose(p[0], p[1], 21, i) + line(dotD(p[0], p[1]), P.qgold, 11); }).join(""), W1, 8);
  // bed: shadow on the floor, side, head board
  b += fill(poly([[742, 480], [812, 640], [836, 1040], [902, 1800], [860, 1990], [700, 1990], [700, 480]]), E.ink, 0.34);
  if (st.earth > 0) b += earthUp(t, st.earth);
  const hb = KS([[60, 560], [62, 386], [150, 370], [204, 346], [262, 310], [372, 292], [482, 306], [540, 334], [592, 352], [692, 376], [704, 560]]), arch = KS([[62, 386], [150, 370], [204, 346], [262, 310], [372, 292], [482, 306], [540, 334], [592, 352], [692, 376]]), a2 = arch.map(([x, y]) => [x, y + 27]).reverse(); let sc = ""; for (let i = 0; i < 17; i++) { const p = K(66 + i * 38.4, 434); sc += `M${f(p[0])},${f(p[1])}q19,40 39,0z`; }
  b += shp(sm(hb, true, 0.35), P.bedwoodD, fill(sm(arch.concat(a2), true, 0.3), P.bedwoodL) + Array.from({ length: 18 }, (_, i) => line(poly(KS([[72 + i * 36, 452], [70 + i * 36, 640]]), false), P.bedwood, 5, 0.9)).join("") + fill(poly(KS([[60, 430], [700, 430], [700, 440], [60, 440]])), P.qgold) + fill(sc, P.qgold) + ornament(...K(378, 392), 0.98), W1, 2) + inkd(sm(arch.map(([x, y]) => [x, y + 28]), false), W2, 3);
  b += knob(...K(35, 344), 32, 640) + knob(...K(714, 346), 34, 640);
  // sheet, pillows; the right one takes the dent of a head nobody sees
  b += shp(quad([[-90, 700], [744, 700], [768, 1130], [-90, 1130]], 3, 3), mix(P.pillow, P.pillowD, 0.45), fill(poly([[380, 800], [470, 780], [452, 1130], [360, 1130]]), P.pillowD, 0.7) + line("M700,820q14,90 6,210M60,860q-20,80 -8,140", mix(P.pillowD, E.ink, 0.4), 4, 0.7), W1, 5);
  const dn = ss(0, 0.45, st.sinkR), pl = (a, i) => pillow(a, 20 + i, { vines: i ? [[676, 760, 664, 590]] : [[52, 770, 62, 600]], creases: i ? [[0.06, 0.62, 0.16, 0.56], [0.1, 0.8, 0.2, 0.7], [0.9, 0.9, 0.8, 0.82]] : [[0.9, 0.7, 0.8, 0.62], [0.2, 0.9, 0.3, 0.82]], k: 1.05, extra: i && dn ? dentSvg(560, 668, 132, 96, dn) : "" });
  b += pl([[16, 580], [40, 548], [180, 556], [330, 544], [350, 580], [342, 700], [352, 800], [320, 830], [180, 838], [30, 830], [4, 800], [12, 690]], 0) + pl([[352, 566], [372, 540], [520, 536 + 26 * dn], [560, 536 + 32 * dn], [600, 535 + 26 * dn], [712, 538], [732, 566], [728, 680], [738, 800], [712, 828], [540, 834], [368, 826], [344, 800], [356, 690]], 1);
  if (st.strand > 0) b += strand(ss(0, 1, st.strand));
  // the window's light on the empty half (21), then the lamp
  if (!st.lanternOn) b += moonPatch(quad([[478, 560], [586, 560], [590, 690], [482, 690]], 5, 2) + quad([[610, 560], [712, 562], [716, 692], [614, 690]], 6, 2) + quad([[484, 716], [592, 716], [596, 828], [488, 828]], 7, 2) + quad([[616, 716], [718, 718], [722, 826], [620, 828]], 8, 2), 0.24 + 0.1 * (1 - lit));
  b += dusk(L.x - 180, L.y + 40, 260, 1250, "#5a4a9c", 0.35 + 0.42 * lit) + glow(L.x, L.y - 40, 760 * (1 + fk), WARM, 0.5 * lit) + disc(L.x - 44, L.y - 60, 190 * (1 + fk), 0.26 * lit, 31); b += lowStool(L.x, L.y + 26);
  // ---- mid: the quilt over the bodies, then the foot board
  const od = sm(edgeOf(map), true, 0.5), U = (p) => uvD(map, p), C = (p, w, a = 0.85) => fill(taper(map, p, w), E.ink, a); let q = quilt(map, { lw: 4.2 });
  const bodyShade = (c, al, hollow) => { const e = (s, v) => c + s * lerp(0.165, 0.085, clamp((v - 0.1) / 0.8)), vs = [0, 0.12, 0.3, 0.5, 0.7, 0.86], side = hollow ? 1 : -1; let r = fill(U([...vs.map((v) => [e(side * 0.62, v), v]), [e(side * 0.5, 0.93), 0.94], ...vs.slice().reverse().map((v) => [e(side * 1.36, v), v + 0.01])]), E.ink, 0.27 * al) + fill(U([...vs.map((v) => [e(-side * 0.2, v), v + 0.02]), ...vs.slice().reverse().map((v) => [e(-side * 0.86, v), v + 0.02])]), "#ffdca8", 0.11 * al); if (!hollow) r += fill(U([[c - 0.012, 0.52], [c + 0.012, 0.54], [c + 0.03, 0.9], [c - 0.035, 0.9]]), E.ink, 0.22 * al); return r; };
  q += bodyShade(TOMU, 1) + (two ? bodyShade(ROSU, 1) : "");
  if (!two) { const lo = 1 - 0.9 * ss(0, 0.6, st.sinkR); q += `<g opacity="${f(lo)}">${C([[0.62, 0.2], [0.72, 0.27], [0.86, 0.24]], 8)}${C([[0.66, 0.42], [0.78, 0.38], [0.92, 0.44]], 7)}${C([[0.6, 0.62], [0.7, 0.68], [0.82, 0.64]], 7)}${C([[0.74, 0.8], [0.84, 0.76], [0.95, 0.82]], 6)}${fill(U([[0.6, 0.21], [0.72, 0.29], [0.88, 0.25], [0.86, 0.31], [0.72, 0.35], [0.62, 0.28]]) + U([[0.64, 0.43], [0.78, 0.4], [0.93, 0.455], [0.9, 0.5], [0.77, 0.46], [0.66, 0.49]]), E.ink, 0.2)}</g>`; }
  if (st.sinkR > 0) { const cut = (s) => { const N = 9, a = []; for (let i = 0; i <= N; i++) { const v = 0.94 * i / N, w = lerp(0.17, 0.09, clamp((v - 0.12) / 0.8)) * (v < 0.1 ? 0.75 + 2.5 * v : 1); a.push([ROSU + s * w, v]); } return a; }, k = ss(0, 0.5, st.sinkR), hole = U([...cut(1), ...cut(-1).reverse()]), vEnd = clamp(st.sinkR * 1.75 / 0.75 * 0.75), cl = uvD(map, [[0.5, -0.02], [1, -0.02], [1, vEnd], [0.5, vEnd]], true, 0.1);
    q += clipTo(cl, fill(hole, E.ink, 0.17 * k) + clipTo(hole, fill(U([...cut(1.15), ...cut(0.62).reverse()]), E.ink, 0.36 * k) + fill(U([...cut(-1.05), ...cut(-0.72).reverse()]), "#cfe4ff", 0.2 * k)) + fill(U([...cut(1.22), ...cut(1.04).reverse()]), "#ffe2b0", 0.24 * k)) + `<g opacity="${f(k)}">${C([[0.55, 0.1], [0.59, 0.16], [0.6, 0.24]], 6)}${C([[0.95, 0.12], [0.925, 0.2], [0.93, 0.3]], 6)}${C([[0.56, 0.38], [0.61, 0.42], [0.635, 0.5]], 5)}${C([[0.95, 0.46], [0.89, 0.5], [0.87, 0.58]], 5)}</g>`; }
  q += C([[0.5, 0.03], [0.525, 0.14], [0.52, 0.3]], 8) + C([[0.09, 0.08], [0.12, 0.2], [0.11, 0.34]], 7) + C([[0.52, 0.5], [0.53, 0.62], [0.51, 0.74]], 6) + (two ? C([[0.95, 0.06], [0.92, 0.16], [0.94, 0.28]], 6) : "");
  q += fill(U([[0.965, 0], [1, 0], [1, 1], [0.975, 1], [0.97, 0.5]]), E.ink, 0.3) + (st.lanternOn ? "" : moonPatch([[0.62, 0.02, 0.735, 0.2], [0.765, 0.02, 0.88, 0.2], [0.63, 0.24, 0.745, 0.46], [0.775, 0.24, 0.89, 0.46]].map(([a, c, d, e]) => uvD(map, [[a, c], [(a + d) / 2, c], [d, c], [d + 0.006, (c + e) / 2], [d + 0.012, e], [(a + d) / 2 + 0.01, e], [a + 0.012, e], [a + 0.006, (c + e) / 2]], true, 0.12)).join(""), 0.22 + 0.1 * (1 - lit))) + dusk(L.x - 330, L.y + 330, 330, 1300, "#6a54a4", 0.35 + 0.35 * lit) + glow(L.x - 30, L.y + 20, 800 * (1 + fk), WARM, 0.42 * lit);
  let m = clipTo(od, q + weave(od, 0.13)) + inkd(od, W1, 9);
  const KF = (a) => KS(a).map(([x, y]) => [x, y - 48]), KFp = (x, y) => KF([[x, y]])[0], fb = KF([[60, 1668], [130, 1660], [200, 1652], [270, 1630], [410, 1626], [540, 1636], [620, 1660], [690, 1656], [750, 1664], [744, 1800], [64, 1806]]), fr = fb.slice(0, 9);
  m += fill(sm(fr.map(([x, y]) => [x, y - 20]).concat(fr.slice().reverse().map(([x, y]) => [x, y + 20])), true, 0.3), E.ink, 0.3) + shp(sm(fb, true, 0.35), P.bedwoodD, fill(sm(fr.concat(fr.map(([x, y]) => [x, y + 36]).reverse()), true, 0.3), P.bedwoodL) + ornament(...KFp(418, 1764), 0.92) + fill(poly(KF([[60, 1780], [760, 1780], [760, 1786], [60, 1786]])), P.qgold), W1, 4) + inkd(sm(fr.map(([x, y]) => [x, y + 37]), false), W2, 3) + shp(quad(KF([[70, 1800], [742, 1796], [730, 1836], [78, 1840]]), 5, 2), P.bedwood, "", W1, 5) + knob(...KFp(40, 1614), 38, 2010) + knob(...KFp(790, 1612), 40, 2010);
  const over = glow(L.x - 20, L.y - 40, 820 * (1 + fk), WARM, 0.2 * lit);
  return { back: b, mid: m, front: "", over, at: { ...V, hem: 960, pillowT: { x: 180, y: 690 }, pillowR: { x: 560, y: 680 }, candle: { x: L.x, y: L.y - 60 }, candleFoot: { x: L.x, y: L.y + 22 }, light: { ...(lit > 0.3 ? L : { x: 270, y: 60 }), warm: lit > 0.3 }, earth: { x: 850, y: 1240, w: 130, h: 560 } } };
}
function knob(x, y, r, y1) { return shp(quad([[x - r * 0.82, y + r * 1.4], [x + r * 0.82, y + r * 1.4], [x + r * 0.8 - 4, y1], [x - r * 0.8 + 6, y1]], 4, 1.5), P.bedwood, fill(rc(x + r * 0.2, y, x + r * 1.2, y1, 3, 1), P.bedwoodD, 0.85) + fill(rc(x - r * 0.62, y, x - r * 0.4, y1, 4, 1), P.bedwoodL, 0.8), W1, 3) + shp(ell(x, y + r * 1.42, r * 1.06, r * 0.46, 5, 0.02), P.bedwood, "", W1, 4) + shp(ell(x, y, r, r * 1.02, 6, 0.02, 14), P.bedwood, fill(ell(x + r * 0.5, y + r * 0.5, r * 0.95, r * 0.95, 4), P.bedwoodD, 0.7) + fill(ell(x - r * 0.36, y - r * 0.42, r * 0.36, r * 0.25, 3), P.bedwoodL, 0.9), W1, 5); }
const dentSvg = (x, y, rx, ry, u) => fill(ell(x, y, rx * (0.7 + 0.3 * u), ry * (0.7 + 0.3 * u), 5, 0.05), P.pillowD, 0.8 * u) + fill(ell(x + 16, y + 14, rx * 0.84 * u, ry * 0.8 * u, 7, 0.05), mix(P.pillow, "#ffffff", 0.1), 0.5 * u) + [[-1.05, -0.5, -1.5, -0.8], [1.05, -0.5, 1.45, -0.8], [-1.05, 0.5, -1.5, 0.75], [1.1, 0.45, 1.4, 0.75], [0, 1.08, 0.05, 1.5]].map(([a, b, c, d]) => fill(UG.taper([[x + a * rx, y + b * ry], [x + (a + c) / 2 * rx, y + (b + d) / 2 * ry + 4], [x + c * rx, y + d * ry]], 7, 1), E.ink, 0.6 * u)).join("");
function strand(u) { const p = [[468, 742], [486, 700], [530, 690], [562, 716], [606, 726], [640, 694], [668, 716]], q = p.map(([x, y], i) => [x + 6 * Math.sin(i * 2), y + 16 + 5 * Math.cos(i * 1.7)]); return `<g opacity="${f(u)}">` + fill(sm(p.concat(q.slice().reverse()).map(([x, y]) => [x + 5, y + 14]), true, 0.6), P.pillowD, 0.9) + [[p, 15], [q, 11], [p.map(([x, y], i) => [x + 9, y - 11 + (i % 2) * 6]), 7]].map(([a, w], i) => fill(UG.taper(a, w + 6, 4, 2, i), E.ink) + fill(UG.taper(a, w, 1.5, 2, i), i === 1 ? P.rhair : P.rhairD)).join("") + fill(ell(478, 746, 9, 7, 3, 0.2, 7) + ell(610, 742, 7, 5, 5, 0.2, 7), P.dirt) + `</g>`; }
function lowStool(x, y) { let s = fill(ell(x - 46, y + 44, 116, 40, 4, 0.04), E.ink, 0.36); for (const q of [-0.7, 0.72]) s += shp(quad([[x + q * 86 - 12, y + 10], [x + q * 86 + 12, y + 10], [x + q * 104 + 10, y + 74], [x + q * 104 - 10, y + 74]], 5, 1), P.beam, "", W2, 3); s += shp(ell(x, y + 14, 100, 42, 6, 0.01, 14), P.tableD, "", W1, 3) + shp(ell(x, y, 100, 42, 6, 0.01, 14), P.table, fill(ell(x - 14, y - 4, 74, 28, 5, 0.03), P.tableL, 0.5) + line(ell(x, y, 82, 32, 6, 0.01, 14), P.qgold, 3.4, 0.75, "18 9"), W1, 4); return s; }
// wet earth from below: boards lifted, clods, a thin pale root; u 0..1
function earthUp(t, u) {
  const X = (y) => 838 + (y - 960) * 0.086, S = ss(0, 1, u); let s = "";
  const heaps = [[1020, 62, 0], [1130, 84, 0.12], [1262, 104, 0.05], [1400, 92, 0.18], [1520, 66, 0.28]];
  s += fill(sm([[X(930) + 4, 940], [X(1080) + 40 * S, 1060], [X(1260) + 72 * S, 1250], [X(1430) + 54 * S, 1430], [X(1620), 1620], [X(1430) - 20, 1430], [X(1200) - 20, 1200]], true, 0.5), E.ink, 0.85 * Math.min(1, u * 5));
  // two boards tip up on both sides of the split
  for (const [y0, y1, q, sd] of [[968, 1230, 1, 3], [1300, 1560, 1, 6]]) { const l = 30 * ss(0.1, 0.7, u); s += fill(poly([[X(y0) + 70, y0 + 20], [X(y1) + 86, y1 + 18], [X(y1) + 124, y1 + 30], [X(y0) + 108, y0 + 30]]), E.ink, 0.35 * S) + shp(quad([[X(y0) + 30 + l, y0 - l * 0.6], [X(y0) + 92 + l * 0.7, y0 + 4], [X(y1) + 100 + l * 0.7, y1 + 4], [X(y1) + 36 + l * 1.3, y1 - l * 0.4]], sd, 3), P.floorL, grainAlong([X(y0) + 66 + l, y0], [X(y1) + 72 + l, y1], 46, 7, sd, P.floorD, 3, 0.9) + fill(poly([[X(y0) + 20 + l, y0 - 20], [X(y0) + 42 + l, y0 - 20], [X(y1) + 48 + l * 1.3, y1], [X(y1) + 26 + l * 1.3, y1]]), P.beamD, 0.9), W2 + 1, sd); }
  heaps.forEach(([y, r, d], i) => { const g = ss(d, d + 0.6, u); if (g <= 0) return; const R = r * (0.35 + 0.65 * g), x = X(y) + 20 + 20 * g, top = Array.from({ length: 11 }, (_, j) => { const a = j / 11 * TAU, k = 1 + jt(i * 13 + j, 0.17); return [x + Math.cos(a) * R * 0.72 * k, y + 16 - 10 * g + Math.sin(a) * R * 0.86 * k]; }); s += shp(sm(top, true, 0.8), P.dirt, fill(ell(x + R * 0.36, y - R * 0.2, R * 0.42, R * 0.42, i, 0.2, 8), mix(P.dirt, P.clodL, 0.35), 0.8) + fill(ell(x - R * 0.36, y + R * 0.42, R * 0.6, R * 0.46, i + 4, 0.15, 8), P.dirtD, 0.85) + line(Array.from({ length: 9 }, (_, j) => { const a = hash(i * 9 + j) * TAU, q = R * 0.55 * hash(j + i * 3); return dotD(x + Math.cos(a) * q, y + Math.sin(a) * q); }).join(""), mix(P.dirt, "#9fb4c8", 0.4), 5, 0.9) + line(`M${f(x + R * 0.1)},${f(y - R * 0.42)}q${f(R * 0.25)},-6 ${f(R * 0.36)},${f(R * 0.16)}`, "#b9cfe0", 4.5, 0.75 * g), W2 + 1.4, i + 3); });
  for (let i = 0; i < 15; i++) { const d = 0.15 + 0.7 * hash(i * 3.3), g = ss(d, d + 0.16, u); if (g <= 0) continue; const y = 960 + 640 * hash(i * 7.1), x = X(y) + 26 + (40 + 60 * hash(i * 5.5)) * g, r = 7 + 12 * hash(i * 2.7), hop = -26 * Math.sin(Math.PI * g) * (g < 1 ? 1 : 0); s += shp(ell(x, y + hop, r * 1.1, r, i, 0.2, 7), i % 3 ? P.dirt : P.dirtD, fill(ell(x + r * 0.3, y + hop - r * 0.3, r * 0.5, r * 0.4, i, 0.1, 6), mix(P.dirt, P.clodL, 0.4), 0.8), W3 + 0.6, i); }
  const g = ss(0.35, 1, u); if (g > 0) { const root = (pts, w) => { const n = Math.max(2, Math.round(pts.length * g)), p = pts.slice(0, n).map(([x, y], i) => [x + 2.5 * Math.sin(t * 0.9 + i), y]); return n < 3 ? "" : fill(UG.taper(p, w + 6, 4, 0, 2), E.ink) + fill(UG.taper(p, w, 1.5, 0, 2), P.root); }; s += root([[872, 1300], [896, 1262], [900, 1218], [930, 1184], [962, 1176], [990, 1146], [1000, 1110], [984, 1086]], 11) + root([[884, 1420], [920, 1404], [944, 1420], [972, 1452], [1002, 1448]], 8) + root([[858, 1130], [884, 1094], [880, 1056], [902, 1026]], 7); }
  return s;
}

// ---------------------------------------------------------------- the one door
const LAMP_VIEWS = new Set(["DOOR", "BOARDS", "SUPPER"]), LANT = new Set(["NELLFACE", "HANDS"]);
const DRAW = { BEDSIDE: bedside, BEDTOP: bedtop };
export function home(view, t = 0, o = {}) {
  if (!DRAW[view]) throw new Error(`cottage: no view "${view}" (have ${Object.keys(DRAW).join(", ")})`);
  const lanternOn = LANT.has(view) || (view === "BEDTOP" && (o.lantern != null || (o.candle == null && UG.threat() > 0.72)));
  const st = { bolt: 1, bump: 0, lamp: 1, drop: 0, knock: 0, night: 1, out: "", bread: 1, people: "tom", sinkR: 0, earth: 0, strand: 0, candle: 1, lantern: 1, knees: 1, dent: 1, wind: 1, ...o, lanternOn };
  for (const k of ["bolt", "bump", "drop", "knock", "sinkR", "earth", "strand", "candle", "lantern", "knees", "dent"]) st[k] = clamp(st[k]);
  const lit = LAMP_VIEWS.has(view) ? st.lamp : lanternOn ? st.lantern : st.candle;
  P = palette(1 - clamp(lit));
  const r = DRAW[view](t, st); P = M;
  return { back: pack(r.back), mid: pack(r.mid), front: pack(r.front), over: pack(r.over), at: r.at };
}
export const VIEWS = () => Object.keys(DRAW);
export function quiltAt(view, u, v, st = {}) { const m = view === "BEDSIDE" ? BS_MAP : view === "BEDTOP" ? topMap(st.sinkR ?? 0, st.people === "two") : BS_MAP; return m(u, v); }
