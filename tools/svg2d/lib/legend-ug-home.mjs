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
//                      trio true (redo 25 Dec): a child lies in the middle, sinkL + sinkR 0..1 = the hollows on both sides of the child, dents in both pillows.   SUPPER: oneBowl true = only the right place is laid
//                      steps 0..5 (21: wet dark prints of bare feet come over the boards from the right to the bed, one per whole number, .15 of it = the print stands)
//                      earth 0..1 (wet earth pushes up between the boards right of the bed)   strand 0..1 (a strand of wet hair on the right pillow)   candle 0..1 | lantern 0..1 (which light stands on the stool; default by the mood)
//   BEDSIDE   bed      back = wall, curtain, window + moon, head board, pillows; mid = quilt with knees (over their laps); front = the stool (the candle is H1's prop: stand it on at.candleFoot).   candle 0..1   knees 0..1 (his knees drawn up, default 1)
//   LIPS      bed      back = the soft dark room behind (candle 0..1).
//   BEND      bed      back = wall, window, head board, pillow, mattress; mid = quilt over him; front = the stool top under the candle.   candle 0..1 (0 = out: only moon blue)
//   NELLFACE  lantern  back = wall, chest, roses.   lantern 0..1
//   HANDS     lantern  back = the quilt from above, big: the same patches as under at.hands of BEDTOP.   dent 0..1 (the hands press it in, default 1)   lantern 0..1
//   LIGHT: candle / lantern / lamp 1 -> 0 turns the pool off; at 0 the room is moon blue and still readable. For the PEOPLE call UH.dimPeople(1 - candle) right after UG.mood(): it moves the people's and Rose's colours the same way (eyes stay pale).
//   Blend modes lie inside the layers: a <g transform> round them is fine, never a group with opacity / filter / clip-path round one layer alone (round the whole picture is fine).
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
const COOL = "#96b0fa", DEEP = "#3450b0";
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
function inkd(d, w = W1, seed = 1) { const da = Array.from({ length: 6 }, (_, i) => f0((i % 2 ? 60 : 110) * (0.6 + hash(seed * 7 + i))) + 6).join(" "); return `<path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f(w * 0.94)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${E.ink}" stroke-width="${f(w * 1.18)}" stroke-dasharray="${da}" stroke-linecap="round" stroke-linejoin="round"/>`; }
const clipTo = (d, inner, blend) => { if (!inner) return ""; const id = UG.uid("h"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"${blend ? ` style="mix-blend-mode:${blend}"` : ""}>${inner}</g>`; };
const shp = (d, c, inner = "", w = W1, seed = 1) => fill(d, c) + clipTo(d, inner) + (w ? inkd(d, w, seed) : "");
const rc = (x0, y0, x1, y1, seed = 1, a = 3, per = 130) => sm(UG.wob([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], seed, a, per).map((p) => [p.x, p.y]), true, 0.12);
const quad = (pts, seed = 1, a = 2.5, per = 130, ten = 0.12) => sm(UG.wob(pts, seed, a, per).map((p) => [p.x, p.y]), true, ten);
const ell = (x, y, rx, ry = rx, seed = 1, a = 0.05, N = 12) => sm(Array.from({ length: N }, (_, i) => { const an = i / N * TAU, k = 1 + jt(seed + i * 3.1, a); return [x + Math.cos(an) * rx * k, y + Math.sin(an) * ry * k]; }), true, 0.54);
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
function glow(x, y, R, col, a, sq = 1, mode = "screen") { if (a < 0.005) return ""; const id = UG.uid("g"); return `<radialGradient id="${id}"><stop offset="0" stop-color="${col}" stop-opacity="${f(a * 100) / 100}"/><stop offset=".3" stop-color="${col}" stop-opacity="${f(a * 66) / 100}"/><stop offset=".65" stop-color="${col}" stop-opacity="${f(a * 24) / 100}"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></radialGradient><ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(R)}" ry="${f(R * sq)}" fill="url(#${id})" style="mix-blend-mode:${mode}"/>`; }
const warmth = (x, y, R, a, sq = 1) => glow(x, y, R * 1.15, "#ff9a3c", a, sq, "overlay") + glow(x, y, R * 0.8, WARM, a * 0.3, sq);      // on the set: colours warm up, darks stay dark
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
      F: (cc, pts, round) => { const p = pts.map(([a, b]) => q(a, b)); if (p.some(vis)) Fb[cc] = (Fb[cc] ?? "") + (o.big ? sm(p, true, round ? 0.75 : 0.1) : poly(p)); },
      S: (cc, w, pts) => { const p = pts.map(([a, b]) => q(a, b)); if (!p.some(vis)) return; const key = `${cc}|${f(Math.max(1.6, w))}`; Sb[key] = (Sb[key] ?? "") + poly(p, false); },
      D: (cc, w, a, b) => { const p = q(a, b); if (!vis(p)) return; const key = `${cc}|${f(Math.max(2, w))}`; Sb[key] = (Sb[key] ?? "") + dotD(p[0], p[1]); },
      lf: (cc, a, b, da, db, w) => { const n = [-db * w * hx / wx, da * w * wx / hx], p = [[a, b], [a + da * 0.45 + n[0], b + db * 0.45 + n[1]], [a + da, b + db], [a + da * 0.45 - n[0], b + db * 0.45 - n[1]]].map(([x, y]) => q(x, y)); if (p.some(vis)) Fb[cc] = (Fb[cc] ?? "") + `M${f0(p[0][0])},${f0(p[0][1])}Q${f0(p[1][0])},${f0(p[1][1])} ${f0(p[2][0])},${f0(p[2][1])}Q${f0(p[3][0])},${f0(p[3][1])} ${f0(p[0][0])},${f0(p[0][1])}z`; },
      vine: (a, b0, b1, w, n, cc = c1) => { c.S(cc, k * 0.03, [[a, b1], [a + 0.015, (b0 + b1) / 2], [a, b0 + 0.06]]); c.lf(cc, a, b0 + 0.12, 0, -0.16, 0.5); for (let i = 0; i < n; i++) { const b = lerp(b0 + 0.24, b1 - 0.06, i / Math.max(1, n - 1)); for (const s of [-1, 1]) c.lf(cc, a, b, s * w, -0.6 * w * Math.min(1.1, wx / hx), 0.32); } },
      tulip: (a, b, h, w) => { const t = b - h; c.F(c1, [[a - w * 0.5, b], [a - w, b - h * 0.45], [a - w * 1.05, t], [a - w * 0.42, t + h * 0.28], [a, t - h * 0.06], [a + w * 0.42, t + h * 0.28], [a + w * 1.05, t], [a + w, b - h * 0.45], [a + w * 0.5, b]], true); },
      flower: (a, b, b1, w, i) => { const as = wx / hx; c.S(c1, k * 0.032, [[a, b], [a + jt(i, 0.01), (b + b1) / 2], [a, b1]]); c.tulip(a, b + 0.02, 0.2, 0.075 * 1.6 / as); for (const [y, s] of [[0.62, 1], [0.7, -1], [0.86, 1], [0.93, -1]]) c.lf(c1, a, lerp(b, b1, (y - b) / (1 - b) * 0.9), s * 0.16 / as, -0.13, 0.5); } };
    MOTIF[mot](c);
    const bc = o.tint ? o.tint(col(base), idx) : col(base);
    let inner = ""; for (const cc in Fb) inner += fill(Fb[cc], col(cc)); for (const kk in Sb) { const [cc, w] = kk.split("|"); inner += line(Sb[kk], col(cc), +w); }
    let ap = ""; if (o.big) { for (const cc in Fb) ap += fill(Fb[cc], E.ink); for (const kk in Sb) ap += line(Sb[kk], E.ink, +kk.split("|")[1]); ap = `<g transform="translate(5 8)" opacity=".3">${ap}</g>`; const m2 = 0.035, my = m2 * wx / hx; if (!long) inner += line(poly([[m2, my], [0.5, my], [1 - m2, my], [1 - m2, 0.5], [1 - m2, 1 - my], [0.5, 1 - my], [m2, 1 - my], [m2, 0.5]].map(([a, b]) => q(a, b))), P0.qstitch, 5, 0.6, "17 15"); for (const kk in Sb) if (mot === "zigzag") inner += line(Sb[kk], P0.qstitch, 4, 0.75, "13 14"); }
    const tone = idx > 1 ? fill(poly([q(0, 0.72 + jt(idx, 0.08)), q(0.5, 0.86), q(1, 0.7 + jt(idx + 4, 0.1)), q(1, 1), q(0.5, 1), q(0, 1)]), E.ink, 0.1) : "";
    body += fill(poly(ed), bc) + tone + ap + `<g opacity=".88">${inner}</g>`; seams += poly(ed);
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
let DAWN = 0; export const setDawn = (u) => { DAWN = clamp(u); };      // 0 night .. 1 grey morning in every window (the scene sets it before home() and back to 0 after it)
function sky(x0, y0, x1, y1, t, wind, moon, seed = 5) {
  let s = fill(rc(x0, y0, x1, y1, 1, 0), M.glass) + fill(poly([[x0, lerp(y0, y1, 0.52)], [lerp(x0, x1, 0.4), lerp(y0, y1, 0.47)], [x1, lerp(y0, y1, 0.55)], [x1, y1], [x0, y1]]), M.glass2, 0.55);
  let st = ""; for (let i = 0; i < 9; i++) st += dotD(lerp(x0, x1, hash(seed + i * 3)), lerp(y0, y1, 0.6 * hash(seed + i * 5))); s += line(st, M.star, 3.4, 0.8);
  const cl = (y, w, sp, i) => { const span = x1 - x0 + 2 * w, x = x0 - w + ((hash(seed + i * 9) * span + t * sp * wind) % span); return `M${f(x - w)},${f(y)}q${f(w * 0.7)},-9 ${f(w)},-10q${f(w * 0.6)},2 ${f(w)},8q-${f(w * 0.5)},10 -${f(w)},9q-${f(w * 0.6)},2 -${f(w)},-7z`; };
  if (moon) s += UG.lightBlobs(moon.x, moon.y, [moon.r * 1.9, moon.r * 1.42], M.halo, [0.24, 0.3], 3) + fill(ell(moon.x, moon.y, moon.r, moon.r, 7, 0.012, 16), M.moonDisc) + fill([[-0.42, -0.5, 0.13], [-0.1, -0.36, 0.17], [0.55, 0.05, 0.16], [-0.5, 0.25, 0.11], [0.2, 0.5, 0.14], [0.62, -0.48, 0.09], [-0.18, 0.66, 0.08]].map(([a, b, q], i) => ell(moon.x + a * moon.r, moon.y + b * moon.r, q * moon.r, q * moon.r * 1.15, i + 4, 0.12, 8)).join(""), M.moonPit, 0.75);
  s += fill([0.12, 0.3, 0.46, 0.58].map((q, i) => cl(lerp(y0, y1, q), (x1 - x0) * (0.13 + 0.08 * hash(i + seed)), 5 + 3 * i, i)).join(""), M.cloud, 0.75);
  if (DAWN > 0) s += fill(rc(x0, y0, x1, y1, 1, 0), "#b9c4d8", 0.72 * DAWN) + fill(poly([[x0, lerp(y0, y1, 0.62)], [x1, lerp(y0, y1, 0.55)], [x1, y1], [x0, y1]]), "#e9cdbb", 0.6 * DAWN);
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
  const PP = P; if (o.cool) P = { ...P, pillow: mix(P.pillow, P.cloud, o.cool), pillowD: mix(P.pillowD, P.cloud, o.cool) };
  const d = sm(pts, true, 0.8), xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0;
  let s = fill(sm(pts.map(([x, y]) => [lerp(x, x0 + w * 0.42, 0.13) - w * 0.02, lerp(y, y0 + h * 0.36, 0.16)]), true, 0.8), mix(P.pillow, "#ffffff", 0.16), 0.7) + fill(poly([[x0, y1 - h * 0.13], [x0 + w * 0.4, y1 - h * 0.08], [x1 - w * 0.1, y1 - h * 0.2], [x1 - w * 0.02, y0 + h * 0.2], [x1 + 9, y0], [x1 + 9, y1 + 9], [x0, y1 + 9]]), P.pillowD, 0.75);
  for (const v of o.vines ?? []) { let st = "", lv = ""; const [xa, ya, xb, yb] = v, n = 6; st += `M${f(xa)},${f(ya)}Q${f((xa + xb) / 2 + 8)},${f((ya + yb) / 2)} ${f(xb)},${f(yb)}`; for (let i = 0; i < n; i++) { const u = (i + 0.4) / n, x = lerp(xa, xb, u) + 7 * Math.sin(u * 3.1), y = lerp(ya, yb, u); for (const q of [-1, 1]) lv += leafD(x, y, -Math.PI / 2 + q * 0.95, 25 * (o.k ?? 1), 7.5 * (o.k ?? 1)); } s += line(st, P.pillowPat, 4) + fill(lv, P.pillowPat); }
  let cr = ""; for (const [a, b, c, e] of o.creases ?? []) cr += `M${f(x0 + a * w)},${f(y0 + b * h)}q${f((c - a) * w * 0.5)},${f(h * 0.05)} ${f((c - a) * w)},${f((e - b) * h)}`; s += line(cr, mix(P.pillowD, E.ink, 0.35), 4, 0.8);
  if (o.strip) { const [[ax, ay, bx, by], [cx, cy, ex, ey]] = o.strip, S = (a, b) => [lerp(lerp(ax, bx, b), lerp(cx, ex, b), a), lerp(lerp(ay, by, b), lerp(cy, ey, b), a)], ln = (a) => poly([S(a, 0), S(a, 1)], false); let dt = "", tu = "", lv = ""; for (let i = 0; i < 26; i++) { const p = S(0, i / 25), q = S(1, i / 25); dt += dotD(p[0] - 14, p[1]) + dotD(q[0] + 14, q[1]); } for (let i = 0; i < 9; i++) { const p = S(0.5, (i + 0.5) / 9), an = -Math.PI / 2 - 0.08; tu += leafD(p[0], p[1], an - 0.3, 34, 11) + leafD(p[0], p[1], an + 0.3, 34, 11); lv += leafD(p[0], p[1] + 14, an - 1.1, 30, 8) + leafD(p[0], p[1] + 14, an + 1.1, 30, 8); } s += line(ln(0) + ln(1), P.pillowPat, 3.4) + line(dt, P.qred, 8) + line(ln(0.5), P.pillowPat, 4) + fill(lv, P.pillowPat) + fill(tu, P.qgold); }
  const R0 = shp(d, P.pillow, s + (o.extra ?? "") + weave(d, 0.07), W1, seed); P = PP; return R0;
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
  const cx = o.cx ?? (x0 + x1) / 2, cy = o.cy ?? lerp(y0, y1, 0.5), jl = o.jamb ?? 62, rr = o.r ?? 90, b = 14; let s = "";
  s += shp(quad([[x0 - jl - 18 - b, y0 - 40], [x1 + rr, y0 - 40], [x1 + rr, y1 + 48], [x0 - jl - 18 - b, y1 + 48]], 3, 2), P.wframe, "", W1, 2);
  s += fill(poly([[x0 - b - jl, y0 - 40], [x0 - b, y0 - 40], [x0 - b, y1 + 6], [x0 - b - jl, y1 + 44]]), P.wframeD, 0.6) + fill(poly([[x0 - b - jl, y1 + 44], [x0 - b, y1 + 8], [x1 + rr, y1 + 8], [x1 + rr, y1 + 44]]), P.wframeL, 0.5) + inkd(poly([[x0 - b - jl, y1 + 46], [x0 - b, y1 + 8]], false), W2, 3);
  const pane = rc(x0, y0, x1, y1, 5, 0); s += fill(rc(x0 - b, y0 - b, x1 + b, y1 + b, 6, 1), P.wframe) + inkd(rc(x0 - b, y0 - b, x1 + b, y1 + b, 6, 1), W2, 4);
  s += clipTo(pane, sky(x0, y0, x1, y1, t, st.wind, o.moon, 11) + (o.outside ?? bush(x0 + 62, y1 + 6, 0.92, 3, t, st.wind) + bush(x1 - 40, y1 + 8, 0.86, 9, t, st.wind, mix(M.night2, M.cloud, 0.4)))) + inkd(pane, W2, 5);
  const bar = (d, li) => fill(d, P.wframe) + fill(li, P.wframeL) + inkd(d, W2, 6); s += bar(rc(x0 - 6, cy - 11, x1 + 6, cy + 11, 7, 1), rc(x0, cy - 9, x1, cy - 3, 7, 1)) + bar(rc(cx - 12, y0 - 10, cx + 11, y1 + 6, 8, 1), rc(cx - 10, y0, cx - 4, y1, 8, 1));
  s += grainAlong([x0 - b - jl - 9, y0 + 20], [x0 - b - jl - 9, y1], 9, 6, 21, P.wframeD, 3, 0.9) + grainAlong([x1 + 12 + rr / 3, y0], [x1 + 12 + rr / 3, y1], rr * 0.36, 7, 22, P.wframeD, 3, 0.9);
  return s;
}
function bedside(t, st) {
  const V = UP.VIEWS.BEDSIDE.at, c = st.candle, w = V.window, x0 = w.x - w.w / 2 + 62, x1 = w.x + w.w / 2, y0 = w.y - w.h / 2 - 60, y1 = w.y + w.h / 2 - 20, fk = flick(t) * c;
  const wallC = mix(P.plasterD, M.night, 0.22); let b = fill(rc(-90, -90, 1170, 1500, 1, 0), wallC) + UG.patches([-90, -90, 1170, 700], [P.plaster, P.plasterD], 5, 4, 0.35) + UG.dabs([0, 0, 640, 560], 26, 8, [P.plaster, P.plasterD], 26, 5, 0.5);
  
  b += beam([12, -90], [12, 720], 56, 31) + beam([-70, 250], [150, -80], 104, 32) + beam([70, 400], [84, 560], 44, 33, { w: W2 }) + beam([-90, 387], [226, 387], 38, 34, { side: 1 }) + jug(136, 368, 1, t, st.wind);
  b += dusk(330, 900, 420, 1350, "#5c56a4", 0.4 + 0.15 * c);
  b += windowSide(x0, y0, x1, y1, t, st, { cx: w.x + 18, cy: 176, moon: V.moon });
  b += curtain((a, q) => [lerp(lerp(262, 236, q), lerp(562, 452, q * q * 0.4 + q * 0.6), a), lerp(-95, lerp(478, 466, a), q)], 3, t, st.wind, 3);
  // head board: teal, carved arch, painted tulip
  const hb = [[-95, 545], [40, 520], [200, 488], [350, 468], [480, 462], [620, 468], [760, 494], [870, 528], [960, 566], [960, 1400], [-95, 1400]], rim = hb.slice(0, 9), low = rim.map(([x, y]) => [x, y + 32]).reverse();
  b += shp(sm(hb, true, 0.35), P.bedwoodD, fill(sm(rim.concat(low), true, 0.3), P.bedwoodL) + fill(sm(rim.map(([x, y]) => [x, y + 74]).concat([[960, 1400], [-95, 1400]]), true, 0.1), mix(P.bedwoodD, P.bedwood, 0.35)) + inkd(sm(rim.map(([x, y]) => [x, y + 74]), false), W3) + grainAlong([-60, 720], [900, 720], 240, 12, 41, mix(P.bedwoodD, E.ink, 0.4), 3, 0.7) + [90, 330, 580, 800].map((x) => line(`M${x},${540}v700`, E.ink, 3, 0.4)).join("") + ornament(470, 622, 1.1), W1, 5) + inkd(sm(rim.map(([x, y]) => [x, y + 34]), false), W2, 8);
  b += post(1003, 424, 48, 960, 1050, 1400);
  b += pillow([[-60, 800], [60, 760], [240, 770], [420, 800], [452, 900], [440, 1200], [430, 1400], [-60, 1400]], 14, { cool: 0.6, creases: [[0.86, 0.12, 0.8, 0.3], [0.7, 0.05, 0.72, 0.2], [0.95, 0.4, 0.86, 0.5]] }) + pillow([[560, 860], [640, 790], [860, 700], [1040, 690], [1110, 730], [1130, 1000], [1120, 1400], [560, 1400]], 15, { strip: [[978, 1290, 930, 742], [1090, 1290, 1050, 706]], creases: [[0.5, 0.08, 0.6, 0.22], [0.42, 0.2, 0.46, 0.36], [0.2, 0.3, 0.3, 0.42]], k: 1.25 });
  b += warmth(V.candle.x, V.candle.y - 160, 900, 0.6 * c);
  // the quilt over the knees
  const hum = (u) => Math.exp(-(((u - 0.4) / 0.11) ** 2)), map = (u, v) => { const p = BS_MAP(u, v); return [p[0], p[1] + (1 - st.knees) * 60 * hum(u) * (1 - v)]; }, od = sm(edgeOf(map), true, 0.5);
  const U = (pts) => uvD(map, pts); let q = quilt(map, { lw: 5.4 });
  q += fill(U([[0.5, 0], [0.6, 0.04], [0.66, 0.2], [0.68, 0.5], [0.66, 0.8], [0.6, 1], [0.52, 1], [0.58, 0.7], [0.585, 0.45], [0.56, 0.22]]), E.ink, 0.3) + fill(U([[0, 0], [0.13, 0], [0.09, 0.2], [0.1, 0.5], [0.07, 0.8], [0.09, 1], [0, 1]]), E.ink, 0.3) + fill(U([[0.93, 0.06], [1, 0.02], [1, 1], [0.95, 1], [0.97, 0.7], [0.94, 0.4]]), E.ink, 0.28);
  q += fill(U([[0.26, 0.03], [0.4, 0.02], [0.47, 0.08], [0.42, 0.16], [0.36, 0.13], [0.24, 0.14]]), "#ffe2b0", 0.13) + fill(U([[0.82, 0.03], [0.9, 0.02], [0.93, 0.1], [0.9, 0.3], [0.85, 0.2], [0.79, 0.16]]), "#ffe2b0", 0.12);
  for (const [pts, w0] of [[[[0.595, 0.01], [0.64, 0.12], [0.655, 0.27]], 9], [[[0.56, 0.05], [0.6, 0.16], [0.61, 0.24]], 6], [[[0.13, 0.03], [0.1, 0.14], [0.1, 0.26]], 8], [[[0.17, 0.1], [0.15, 0.2], [0.155, 0.28]], 5], [[[0.66, 0.4], [0.675, 0.52], [0.67, 0.66]], 6], [[[0.95, 0.05], [0.94, 0.14], [0.955, 0.24]], 6]]) q += fill(taper(map, pts, w0), E.ink, 0.85);
  const pn = (u0, v0, u1, v1) => uvD(map, [[u0, v0], [(u0 + u1) / 2, v0], [u1, v0], [u1 - 0.03, (v0 + v1) / 2], [u1 - 0.06, v1], [(u0 + u1) / 2 - 0.06, v1], [u0 - 0.06, v1], [u0 - 0.03, (v0 + v1) / 2]], true, 0.12);
  q += moonPatch(pn(0.5, 0.05, 0.62, 0.27) + pn(0.645, 0.05, 0.765, 0.27) + pn(0.462, 0.31, 0.582, 0.56) + pn(0.607, 0.31, 0.727, 0.56), 0.2 + 0.12 * (1 - c));
  q += dusk(V.candle.x + 300, V.candle.y, 380, 1250, VIO, 0.45 * c) + warmth(V.candle.x, V.candle.y + 10, 680 * (1 + 0.02 * fk), 0.75 * c, 0.9);
  const m = clipTo(od, q + weave(od)) + inkd(od, W1, 6);
  const fr = stool(150, 1800, 172, 34, 58);
  const over = glow(V.candle.x, V.candle.y - 20, 700 * (1 + 0.02 * fk), WARM, 0.13 * c) + disc(V.candle.x + 2, V.candle.y + 10, 150 * (1 + 0.015 * fk), 0.2 * c, 22);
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
  const side = sm([[cx - rx * 0.995, cy + 4], [cx - rx * 0.98, cy + th * 0.7], [cx - rx * 0.6, cy + th + ry * 0.5], [cx, cy + th + ry * 0.8], [cx + rx * 0.6, cy + th + ry * 0.5], [cx + rx * 0.98, cy + th * 0.7], [cx + rx * 0.995, cy + 4], [cx + rx * 0.9, cy - 5], [cx - rx * 0.9, cy - 5]], true, 0.4); let lv = ""; for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9 * 2 - 1, x = cx + u * rx * 0.94, y = cy + th * 0.72 + ry * 0.8 * Math.sqrt(1 - u * u); lv += leafD(x, y, -0.9, 20, 7) + leafD(x, y, -2.2, 20, 7); }
  s += shp(side, P.tableD, fill(lv, P.qgold, 0.85), W1, 5);
  return s + shp(ell(cx, cy, rx, ry, 8, 0.01, 16), P.table, fill(ell(cx - rx * 0.1, cy - 3, rx * 0.86, ry * 0.78, 9, 0.02, 16), P.tableL, 0.45) + line(ell(cx, cy, rx * 0.83, ry * 0.78, 9, 0.01, 16), P.qgold, 4, 0.7, "26 12") + fill(ell(cx + 6, cy + 5, rx * 0.5, ry * 0.5, 3, 0.03), E.ink, 0.28), W1, 6);
}

// ---------------------------------------------------------------- BEDTOP (key I7): K(x, y) = the key's own px -> this view
const K = (x, y) => [1.03 * x + 10, 1.03 * y + 55], KS = (a) => a.map(([x, y]) => K(x, y));
const lie = (u, v, c) => { const w = v < 0.12 ? lerp(0.13, 0.165, v / 0.12) : lerp(0.165, 0.085, clamp((v - 0.12) / 0.8)); return Math.exp(-(Math.abs((u - c) / w) ** 3)) * (1 - ss(0.86, 0.98, v)); };      // how much of a lying body is under (u, v)
const TOMU = 0.3, ROSU = 0.74;
const TRIO = { L: 0.185, N: 0.5, R: 0.82, z: 0.84 };   // three in one bed (redo, 25 Dec 2026): a child in the middle, a hollow on either side
const trioMap = (sl, sr) => (u, v) => {
  const xl = -46, xr = lerp(752, 838, v), arch = (1 - 0.72 * v) * (62 * (1 - Math.abs(2 * u - 1.02) ** 2.2)); let x = lerp(xl, xr, u), y = lerp(1034, 1756, v) - arch - 34 * lie(u, Math.min(1, v * 1.45), TRIO.N) * (1 - v);
  for (const [c, s] of [[TRIO.L, sl], [TRIO.R, sr]]) if (s > 0) { const run = ss(0, 1, clamp(s * 1.75 - v * 0.75)), g = lie(u, v, c) * run; y += 74 * g * (1 - 0.45 * v) + 16 * run * Math.exp(-(((u - c) / 0.22) ** 2)) * (1 - v); x -= (u - c) * 90 * run * Math.exp(-(((u - c) / 0.18) ** 2)); }
  return [x, y];
};
const topMap = (sink = 0, two = false) => (u, v) => {
  const xl = -46, xr = lerp(752, 838, v), arch = (1 - 0.72 * v) * (62 * (1 - Math.abs(2 * u - 1.02) ** 2.2)), s = sink > 0 ? sink * 1 : 0;
  let x = lerp(xl, xr, u), y = lerp(1034, 1756, v) - arch - 30 * lie(u, v, TOMU) * (1 - v) - (two ? 30 * lie(u, v, ROSU) * (1 - v) : 0);
  if (s) { const run = ss(0, 1, clamp(s * 1.75 - v * 0.75)), g = lie(u, v, ROSU) * run; y += 80 * g * (1 - 0.45 * v) + 18 * run * Math.exp(-(((u - ROSU) / 0.3) ** 2)) * (1 - v); x -= (u - ROSU) * 110 * run * Math.exp(-(((u - ROSU) / 0.24) ** 2)); }
  return [x, y];
};
function bedtop(t, st) {
  const V = UP.VIEWS.BEDTOP.at, two = st.people === "two", lit = st.lanternOn ? st.lantern : st.candle, fk = 0.02 * flick(t) * lit, L = { x: V.lantern.x, y: V.lantern.y + 70 }, map = st.trio ? trioMap(st.sinkL ?? 0, st.sinkR) : topMap(st.sinkR, two), run = (v) => ss(0, 1, clamp(st.sinkR * 1.75 - v * 0.75)) * (st.sinkR > 0 ? 1 : 0);
  // floor: boards run away to the head, a little fanned
  const fx = (i, y) => lerp(-420 + i * 84, -420 + i * 84 + (i - 9) * 11, (y + 90) / 2100); P.floor = mix(P.floor, P.qplum, 0.3); P.floorL = mix(P.floorL, P.qplum, 0.25); let b = fill(rc(-90, -90, 1170, 2010, 1, 0), P.floor), sm1 = "", jn = "";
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
  const rg = KS([[858, 716], [1180, 742], [1180, 1420], [926, 1412], [906, 1080]]), ri = KS([[890, 750], [1180, 772], [1180, 1376], [956, 1370], [934, 1080]]); let rs = ""; for (let i = 0; i < 26; i++) { const y = 740 + i * 27; rs += `M${f(K(840, y)[0])},${f(K(840, y)[1])}q160,12 330,15`; }
  b += fill(poly(rg.map(([x, y]) => [x + 4, y + 16])), E.ink, 0.35) + shp(quad(rg, 8, 4), P.rug, line(rs, P.rugD, 7, 0.75) + inkd(quad(ri, 9, 2), 0.1) + `<path d="${quad(ri, 9, 2)}" fill="none" stroke="${P.curtainPat}" stroke-width="7" stroke-dasharray="15 11"/>` + fill(poly(KS([[900, 1382], [1180, 1388], [1180, 1424], [900, 1424]])), P.rugPat, 0.8) + [[956, 850], [1010, 1262], [1070, 1130], [1066, 930], [980, 1080]].map(([x, y], i) => { const p = K(x, y); return line(`M${f(p[0])},${f(p[1])}v104`, P.qgreen, 6) + fill([[36, 0.6], [44, 2.5], [70, 0.6], [78, 2.5]].map(([d, a]) => leafD(p[0], p[1] + d + 18, a > 1.5 ? -2.5 : -0.65, 36, 11)).join(""), P.qgreen) + rose(p[0], p[1], 21, i) + line(dotD(p[0], p[1]), P.qgold, 11); }).join(""), W1, 8);
  // bed: shadow on the floor, side, head board
  b += fill(poly([[742, 480], [812, 640], [836, 1040], [902, 1800], [860, 1990], [700, 1990], [700, 480]]), E.ink, 0.34);
  if (st.earth > 0) b += earthUp(t, st.earth);
  if (st.steps > 0) b += wetSteps(st.steps);
  const hb = KS([[60, 560], [62, 386], [150, 370], [204, 346], [262, 310], [372, 292], [482, 306], [540, 334], [592, 352], [692, 376], [704, 560]]), arch = KS([[62, 386], [150, 370], [204, 346], [262, 310], [372, 292], [482, 306], [540, 334], [592, 352], [692, 376]]), a2 = arch.map(([x, y]) => [x, y + 27]).reverse(); let sc = ""; for (let i = 0; i < 17; i++) { const p = K(66 + i * 38.4, 434); sc += `M${f(p[0])},${f(p[1])}q19,40 39,0z`; }
  b += shp(sm(hb, true, 0.35), P.bedwoodD, fill(sm(arch.concat(a2), true, 0.3), P.bedwoodL) + Array.from({ length: 18 }, (_, i) => line(poly(KS([[72 + i * 36, 452], [70 + i * 36, 640]]), false), P.bedwood, 5, 0.9)).join("") + fill(poly(KS([[60, 430], [700, 430], [700, 440], [60, 440]])), P.qgold) + fill(sc, P.qgold) + ornament(...K(378, 392), 0.98), W1, 2) + inkd(sm(arch.map(([x, y]) => [x, y + 28]), false), W2, 3);
  b += knob(...K(35, 344), 32, 640) + knob(...K(714, 346), 34, 640);
  // sheet, pillows; the right one takes the dent of a head nobody sees
  b += shp(quad([[-90, 700], [744, 700], [768, 1130], [-90, 1130]], 3, 3), mix(P.pillow, P.pillowD, 0.45), fill(poly([[380, 800], [470, 780], [452, 1130], [360, 1130]]), P.pillowD, 0.7) + line("M700,820q14,90 6,210M60,860q-20,80 -8,140", mix(P.pillowD, E.ink, 0.4), 4, 0.7), W1, 5);
  const dn = ss(0, 0.45, st.sinkR), pl = (a, i) => pillow(a, 20 + i, { vines: i ? [[676, 760, 664, 590]] : [[52, 770, 62, 600]], creases: i ? [[0.06, 0.62, 0.16, 0.56], [0.1, 0.8, 0.2, 0.7], [0.9, 0.9, 0.8, 0.82]] : [[0.9, 0.7, 0.8, 0.62], [0.2, 0.9, 0.3, 0.82]], k: 1.05, extra: i && dn ? dentSvg(560, 680, 142, 106, dn) : !i && st.sinkL > 0 ? dentSvg(150, 690, 128, 100, ss(0, 0.45, st.sinkL)) : "" });
  b += pl([[16, 580], [40, 548], [180, 556], [330, 544], [350, 580], [342, 700], [352, 800], [320, 830], [180, 838], [30, 830], [4, 800], [12, 690]], 0) + pl([[352, 566], [372, 540], [520, 536 + 38 * dn], [560, 536 + 48 * dn], [600, 535 + 38 * dn], [712, 538], [732, 566], [728, 680], [738, 800], [712, 828], [540, 834], [368, 826], [344, 800], [356, 690]], 1);
  if (st.strand > 0) b += strand(ss(0, 1, st.strand));
  // the window's light on the empty half (21), then the lamp
  if (!st.lanternOn) b += moonPatch(quad([[478, 560], [586, 560], [590, 690], [482, 690]], 5, 2) + quad([[610, 560], [712, 562], [716, 692], [614, 690]], 6, 2) + quad([[484, 716], [592, 716], [596, 828], [488, 828]], 7, 2) + quad([[616, 716], [718, 718], [722, 826], [620, 828]], 8, 2), 0.24 + 0.1 * (1 - lit));
  b += dusk(L.x - 180, L.y + 40, 260, 1250, "#5a4a9c", 0.12 + 0.65 * lit) + warmth(L.x, L.y - 40, 760 * (1 + fk), 0.62 * lit) + disc(L.x - 44, L.y - 60, 168 * (1 + fk), 0.26 * lit, 31); b += lowStool(L.x, L.y + 26);
  // ---- mid: the quilt over the bodies, then the foot board
  const od = sm(edgeOf(map), true, 0.5), U = (p) => uvD(map, p), C = (p, w, a = 0.5) => fill(taper(map, p, w), E.ink, a); let q = quilt(map, { lw: 4.2 });
  const bodyShade = (c, al, hollow) => { const e = (s, v) => c + s * lerp(0.165, 0.085, clamp((v - 0.1) / 0.8)), vs = [0, 0.12, 0.3, 0.5, 0.7, 0.86], side = hollow ? 1 : -1; let r = fill(U([...vs.map((v) => [e(side * 0.62, v), v]), [e(side * 0.5, 0.93), 0.94], ...vs.slice().reverse().map((v) => [e(side * 1.36, v), v + 0.01])]), E.ink, 0.27 * al) + fill(U([...vs.map((v) => [e(-side * 0.2, v), v + 0.02]), ...vs.slice().reverse().map((v) => [e(-side * 0.86, v), v + 0.02])]), "#ffdca8", 0.11 * al); if (!hollow) r += fill(U([[c - 0.012, 0.52], [c + 0.012, 0.54], [c + 0.03, 0.9], [c - 0.035, 0.9]]), E.ink, 0.22 * al); return r; };
  q += st.trio ? bodyShade(TRIO.N, 0.9) : bodyShade(TOMU, 1) + (two ? bodyShade(ROSU, 1) : "");
  if (!two && !st.trio) { const lo = 1 - 0.9 * ss(0, 0.6, st.sinkR); q += `<g opacity="${f(lo)}">${C([[0.62, 0.2], [0.72, 0.27], [0.86, 0.24]], 8)}${C([[0.66, 0.42], [0.78, 0.38], [0.92, 0.44]], 7)}${C([[0.6, 0.62], [0.7, 0.68], [0.82, 0.64]], 7)}${C([[0.74, 0.8], [0.84, 0.76], [0.95, 0.82]], 6)}${fill(U([[0.6, 0.21], [0.72, 0.29], [0.88, 0.25], [0.86, 0.31], [0.72, 0.35], [0.62, 0.28]]) + U([[0.64, 0.43], [0.78, 0.4], [0.93, 0.455], [0.9, 0.5], [0.77, 0.46], [0.66, 0.49]]), E.ink, 0.2)}</g>`; }
  for (const [sinkQ, CU, SZ] of st.trio ? [[st.sinkL ?? 0, TRIO.L, TRIO.z], [st.sinkR, TRIO.R, TRIO.z]] : [[st.sinkR, ROSU, 1]]) if (sinkQ > 0) {
    // outline of somebody on her back: shoulders, waist, hip, knees together, feet; the front of the hollow runs from the head to the foot
    const prof = [[-0.02, 0.1], [0.05, 0.158], [0.13, 0.168], [0.24, 0.128], [0.34, 0.15], [0.44, 0.152], [0.58, 0.112], [0.72, 0.086], [0.84, 0.07], [0.92, 0.082], [0.96, 0.04]], k = ss(0, 0.4, sinkQ), side = (q, z) => prof.map(([v, w]) => [CU + q * w * z * SZ, v]), hole = U([...side(1, 1), ...side(-1, 1).reverse()]), vEnd = clamp(sinkQ * 1.2 + 0.02), cl = uvD(map, st.trio ? [[CU - 0.2, -0.03], [CU + 0.2, -0.03], [CU + 0.2, vEnd], [CU - 0.2, vEnd]] : [[0.45, -0.03], [1.02, -0.03], [1.02, vEnd], [0.45, vEnd]], true, 0.1);
    q += clipTo(cl, fill(U([...side(1, 1.16), ...side(1, 1).reverse()]) + U([...side(-1, 1.12), ...side(-1, 1).reverse()]), "#ffe6bc", 0.42 * k) + fill(hole, E.ink, 0.4 * k) + clipTo(hole, fill(U([...side(1, 1.2), ...side(1, 0.6).reverse()]) + U([[CU - 0.24, -0.03], [CU + 0.26, -0.03], [CU + 0.26, 0.05], [CU + 0.06, 0.075], [CU - 0.12, 0.05]].map(([a, c]) => [Math.round(a * 1000) / 1000, c])), E.ink, 0.6 * k) + fill(U([...side(-1, 1.02), ...side(-1, 0.78).reverse()]), "#cfe0ff", 0.24 * k) + fill(U([[CU - 0.012, 0.5], [CU + 0.012, 0.5], [CU + 0.022, 0.86], [CU - 0.02, 0.86]]), "#ffe6bc", 0.16 * k)) + line(uvD(map, side(1, 1), false), E.ink, 5, 0.6 * k) + line(uvD(map, side(-1, 1), false), E.ink, 3.4, 0.4 * k));
    if (!st.trio) q += `<g opacity="${f(k)}">${C([[0.5, 0.06], [0.55, 0.1], [0.578, 0.16]], 8, 0.7)}${C([[0.985, 0.08], [0.945, 0.12], [0.912, 0.17]], 8, 0.7)}${C([[0.49, 0.3], [0.55, 0.31], [0.6, 0.36]], 7, 0.65)}${C([[0.99, 0.34], [0.94, 0.35], [0.895, 0.39]], 7, 0.65)}${C([[0.5, 0.56], [0.56, 0.56], [0.62, 0.6]], 6, 0.6)}${C([[0.99, 0.6], [0.92, 0.59], [0.86, 0.63]], 6, 0.6)}</g>`; }
  if (st.trio) q += C([[0.335, 0.03], [0.35, 0.14], [0.345, 0.3]], 7) + C([[0.665, 0.03], [0.65, 0.14], [0.655, 0.3]], 7); else q += C([[0.5, 0.03], [0.525, 0.14], [0.52, 0.3]], 8) + C([[0.09, 0.08], [0.12, 0.2], [0.11, 0.34]], 7) + C([[0.52, 0.5], [0.53, 0.62], [0.51, 0.74]], 6) + (two ? C([[0.95, 0.06], [0.92, 0.16], [0.94, 0.28]], 6) : "");
  q += fill(U([[0.965, 0], [1, 0], [1, 1], [0.975, 1], [0.97, 0.5]]), E.ink, 0.3) + (st.lanternOn ? "" : moonPatch([[0.62, 0.02, 0.735, 0.2], [0.765, 0.02, 0.88, 0.2], [0.63, 0.24, 0.745, 0.46], [0.775, 0.24, 0.89, 0.46]].map(([a, c, d, e]) => uvD(map, [[a, c], [(a + d) / 2, c], [d, c], [d + 0.006, (c + e) / 2], [d + 0.012, e], [(a + d) / 2 + 0.01, e], [a + 0.012, e], [a + 0.006, (c + e) / 2]], true, 0.12)).join(""), 0.22 + 0.1 * (1 - lit))) + dusk(L.x - 330, L.y + 330, 330, 1300, "#6a54a4", 0.12 + 0.58 * lit) + warmth(L.x - 30, L.y + 20, 800 * (1 + fk), 0.7 * lit);
  let m = clipTo(od, q + weave(od, 0.13)) + inkd(od, W1, 9);
  const KF = (a) => KS(a).map(([x, y]) => [x, y - 48]), KFp = (x, y) => KF([[x, y]])[0], fb = KF([[60, 1668], [130, 1660], [200, 1652], [270, 1630], [410, 1626], [540, 1636], [620, 1660], [690, 1656], [750, 1664], [744, 1800], [64, 1806]]), fr = fb.slice(0, 9);
  m += fill(sm(fr.map(([x, y]) => [x, y - 20]).concat(fr.slice().reverse().map(([x, y]) => [x, y + 20])), true, 0.3), E.ink, 0.3) + shp(sm(fb, true, 0.35), P.bedwoodD, fill(sm(fr.concat(fr.map(([x, y]) => [x, y + 36]).reverse()), true, 0.3), P.bedwoodL) + ornament(...KFp(418, 1764), 0.92) + fill(poly(KF([[60, 1780], [760, 1780], [760, 1786], [60, 1786]])), P.qgold), W1, 4) + inkd(sm(fr.map(([x, y]) => [x, y + 37]), false), W2, 3) + shp(quad(KF([[70, 1800], [742, 1796], [730, 1836], [78, 1840]]), 5, 2), P.bedwood, "", W1, 5) + knob(...KFp(40, 1614), 38, 2010) + knob(...KFp(790, 1612), 40, 2010);
  const over = glow(L.x - 20, L.y - 40, 760 * (1 + fk), WARM, 0.13 * lit);
  return { back: b, mid: m, front: "", over, at: { ...V, hem: 960, pillowT: { x: 180, y: 690 }, pillowR: { x: 560, y: 680 }, candle: { x: L.x, y: L.y - 60 }, candleFoot: { x: L.x, y: L.y + 22 }, light: { ...(lit > 0.3 ? L : { x: 270, y: 60 }), warm: lit > 0.3 }, earth: { x: 850, y: 1240, w: 130, h: 560 } } };
}
function knob(x, y, r, y1) { return shp(quad([[x - r * 0.82, y + r * 1.4], [x + r * 0.82, y + r * 1.4], [x + r * 0.8 - 4, y1], [x - r * 0.8 + 6, y1]], 4, 1.5), P.bedwood, fill(rc(x + r * 0.2, y, x + r * 1.2, y1, 3, 1), P.bedwoodD, 0.85) + fill(rc(x - r * 0.62, y, x - r * 0.4, y1, 4, 1), P.bedwoodL, 0.8), W1, 3) + shp(ell(x, y + r * 1.42, r * 1.06, r * 0.46, 5, 0.02), P.bedwood, "", W1, 4) + shp(ell(x, y, r, r * 1.02, 6, 0.02, 14), P.bedwood, fill(ell(x + r * 0.5, y + r * 0.5, r * 0.95, r * 0.95, 4), P.bedwoodD, 0.7) + fill(ell(x - r * 0.36, y - r * 0.42, r * 0.36, r * 0.25, 3), P.bedwoodL, 0.9), W1, 5); }
const dentSvg = (x, y, rx, ry, u) => fill(ell(x, y, rx * (0.8 + 0.2 * u), ry * (0.8 + 0.2 * u), 5, 0.04), mix(mix(P.pillowD, P.plasterD, 0.55), E.ink, 0.22), 0.95 * u) + fill(ell(x - 7, y + 14, rx * 0.93, ry * 0.88, 7, 0.04), mix(P.pillowD, E.ink, 0.08), u) + fill(ell(x - 16, y + 30, rx * 0.74, ry * 0.64, 9, 0.05), mix(P.pillow, P.pillowD, 0.5), 0.9 * u) + [[-1.05, -0.5, -1.5, -0.8], [1.05, -0.5, 1.45, -0.8], [-1.05, 0.5, -1.5, 0.75], [1.1, 0.45, 1.4, 0.75], [0, 1.08, 0.05, 1.5]].map(([a, b, c, d]) => fill(UG.taper([[x + a * rx, y + b * ry], [x + (a + c) / 2 * rx, y + (b + d) / 2 * ry + 4], [x + c * rx, y + d * ry]], 7, 1), E.ink, 0.6 * u)).join("");
// three long wet locks of her hair slide over the pillow's edge into the dent: they run in along their own way, u 0..1
const HAIR3 = [[[722, 634], [700, 692], [660, 734], [606, 752], [546, 750], [492, 758], [450, 778], [418, 806]], [[646, 566], [630, 600], [600, 630], [556, 650], [506, 662], [464, 686], [438, 718], [432, 754]], [[708, 548], [706, 604], [680, 652], [632, 686], [576, 700], [522, 708], [480, 728], [452, 764]]];
function strand(u) {
  let g = "";
  HAIR3.forEach((K0, n) => { const g0 = ss(0, 1, clamp((u - 0.16 * n) / 0.68)); if (g0 <= 0) return; const all = [], N = 28, cr = (a, b, c, d, v) => 0.5 * (2 * b + (c - a) * v + (2 * a - 5 * b + 4 * c - d) * v * v + (3 * b - a - 3 * c + d) * v * v * v), at = (i) => K0[Math.max(0, Math.min(K0.length - 1, i))];
    for (let i = 0; i <= N; i++) { const v = i / N * g0 * (K0.length - 1), q = Math.min(K0.length - 2, Math.floor(v)), m = v - q; all.push([0, 1].map((k) => cr(at(q - 1)[k], at(q)[k], at(q + 1)[k], at(q + 2)[k], m))); }
    const W = [19, 16, 24][n], off = (o0, w0, a = 0, z = N) => { const A = [], B = []; for (let i = a; i <= z; i += 2) { const p = all[Math.max(0, i - 1)], r = all[Math.min(N, i + 1)], dx = r[0] - p[0], dy = r[1] - p[1], l = Math.hypot(dx, dy) || 1, v = i / N, w = W * (1 + 0.1 * Math.sin(i * 0.5 + n * 2)) * (1 - v ** 3.2) * ss(-0.03, 0.22, v) + 1, k = (w0 === 1 ? 1 : w0 * Math.sin(Math.PI * (i - a) / (z - a)) + 0.02), c = o0 * w; A.push([all[i][0] - dy / l * (c + w * k), all[i][1] + dx / l * (c + w * k)]); B.push([all[i][0] - dy / l * (c - w * k), all[i][1] + dx / l * (c - w * k)]); } return sm([...A, ...B.reverse()], true, 0.9); };
    const d = off(0, 1), wisp = (sd, a) => off(sd * 1.25, 0.14, a, N - 2);
    g += `<path d="${d}" transform="translate(-5 11)" fill="${E.ink}" opacity=".3"/>` + fill(wisp(1, 8), mix(P.rhairD, E.ink, 0.3)) + fill(wisp(-1, 12), mix(P.rhairD, E.ink, 0.3)) + shp(d, mix(P.rhair, P.rhairD, 0.5), fill(off(-0.62, 0.42, 0, 18), P.rhairD) + fill(off(0.6, 0.4, 10, N), P.rhairD) + fill(off(0.3, 0.09, 2, 20), E.ink, 0.8) + fill(off(-0.3, 0.08, 8, 26), E.ink, 0.8) + fill(off(0.02, 0.06, 4, 18), P.rhair), W2, 0); });
  return g + fill(ell(604, 786, 8, 6, 3, 0.2, 7) + ell(648, 772, 5, 5, 5, 0.2, 7) + ell(404, 740, 6, 4, 7, 0.2, 7), P.dirtD, u);
}
// 21: she comes to bed. Wet, dark, bare: five prints over boards and rug, each with a few crumbs of grave earth; the last one stands at the bed's edge. [heel x, y, way of the toes in deg, left 1 | right -1]
const STEPS = [[1010, 1650, 226, 1], [914, 1530, 250, -1], [978, 1392, 238, 1], [886, 1262, 252, -1], [942, 1112, 212, 1]];
function wetSteps(k) {
  let s = ""; STEPS.forEach(([x, y, ang, side], i) => { const g = clamp((k - i) / 0.15), q = clamp(k - i); if (g <= 0) return; const a = ang * Math.PI / 180, c = Math.cos(a), n = Math.sin(a), S = 128, Q = ([u, v]) => [x + (u * c - v * side * n) * S, y + (u * n + v * side * c) * S], O = (u, v, r, r2 = r) => sm(Array.from({ length: 8 }, (_, j) => { const b = j / 8 * TAU; return Q([u + Math.cos(b) * r2, v + Math.sin(b) * r]); }), true, 0.5);
    const sole = sm([[-0.02, 0], [0.03, 0.1], [0.16, 0.12], [0.34, 0.075], [0.52, 0.09], [0.68, 0.16], [0.8, 0.13], [0.84, 0.0], [0.78, -0.13], [0.62, -0.17], [0.42, -0.125], [0.2, -0.115], [0.05, -0.1]].map(Q), true, 0.5), toes = O(0.95, -0.12, 0.056, 0.075) + O(0.965, -0.015, 0.038, 0.052) + O(0.94, 0.062, 0.034, 0.046) + O(0.9, 0.125, 0.031, 0.04) + O(0.845, 0.176, 0.028, 0.036);
    const wet = sm([[-0.09, 0], [0.02, 0.17], [0.34, 0.14], [0.66, 0.23], [0.93, 0.21], [1.06, 0.0], [1.0, -0.2], [0.62, -0.25], [0.3, -0.18], [0.0, -0.17]].map(([u, v], j) => Q([lerp(0.45, u, 0.86 + 0.14 * q) + jt(i * 9 + j, 0.02), v * (0.86 + 0.16 * q)])), true, 0.5), blk = mix(P.dirtD, E.ink, 0.62);
    let cr = ""; for (let j = 0; j < 4; j++) { const h = hash(i * 13 + j * 3.7), v = (j % 2 ? 1 : -1) * (0.2 + 0.2 * hash(i * 5 + j)), p = Q([0.05 + 0.85 * h, v * lerp(0.6, 1, g)]), r = 4 + 7 * hash(i * 7 + j * 1.9), hop = q < 0.5 ? -26 * Math.sin(Math.PI * clamp(q / 0.5)) * hash(j + i) : 0; cr += shp(sm(Array.from({ length: 6 }, (_, m) => { const b = m / 6 * TAU + j, z = 1 + jt(i + j * 5 + m, 0.25); return [p[0] + Math.cos(b) * r * z * 1.15, p[1] + hop + Math.sin(b) * r * z]; }), true, 0.35), P.dirt, "", W3, j); }
    s += `<g opacity="${f(g * 100) / 100}">` + fill(wet, "#8fa6d6", 0.38) + fill(sole + toes, blk) + line(sm([[0.08, 0.055], [0.2, 0.07], [0.36, 0.03]].map(Q), false) + sm([[0.6, 0.1], [0.72, 0.09], [0.79, 0.03]].map(Q), false), "#a9bfd4", 4, 0.6) + cr + `</g>`; });
  return s;
}
function lowStool(x, y) { let s = fill(ell(x - 46, y + 44, 116, 40, 4, 0.04), E.ink, 0.36); for (const q of [-0.7, 0.72]) s += shp(quad([[x + q * 86 - 12, y + 10], [x + q * 86 + 12, y + 10], [x + q * 104 + 10, y + 74], [x + q * 104 - 10, y + 74]], 5, 1), P.beam, "", W2, 3); s += shp(ell(x, y + 14, 100, 42, 6, 0.01, 14), P.tableD, "", W1, 3) + shp(ell(x, y, 100, 42, 6, 0.01, 14), P.table, fill(ell(x - 14, y - 4, 74, 28, 5, 0.03), P.tableL, 0.5) + line(ell(x, y, 82, 32, 6, 0.01, 14), P.qgold, 3.4, 0.75, "18 9"), W1, 4); return s; }
// wet earth from below: the boards beside the bed split and lift, one ridge of cold dark clods swells out, a thin pale root feels its way; u 0..1
function earthUp(t, u) {
  const X = (y) => 846 + (y - 960) * 0.086, S = ss(0, 1, u), ya = 930, yb = 1640, bell = (v) => Math.sin(Math.PI * clamp(v)) ** 0.7; let s = "";
  const edge = (q, W, sd) => Array.from({ length: 19 }, (_, i) => { const v = i / 18, y = lerp(ya, yb, v); return [X(y) + 14 + q * W * bell(v) * (0.62 + 0.55 * hash(sd + i * 3.7)) , y + jt(sd + i, 8)]; }), D0 = E.ink;
  s += fill(poly([...edge(-1, 26 + 34 * S, 3), ...edge(1, 30 + 40 * S, 5).reverse()]), D0, 0.92 * Math.min(1, u * 6));
  // broken boards, tipped up on the right
  s += `<g opacity="${f(ss(0, 0.16, u) * 100) / 100}">`; for (const [y0, y1, sd, d] of [[962, 1236, 3, 0], [1262, 1420, 5, 0.12], [1440, 1604, 6, 0.05]]) { const l = 40 * ss(d, d + 0.6, u), a = X(y0) + 44, c = X(y1) + 48; s += fill(poly([[a + 20 + l, y0 + 26], [a + 78 + l, y0 + 34], [c + 82 + l, y1 + 26], [c + 24 + l, y1 + 20]]), E.ink, 0.42 * S) + shp(sm([[a + l, y0 - l * 0.5], [a + 26 + l, y0 - 12 - l * 0.6], [a + 58 + l * 0.7, y0 + 4 - l * 0.3], [c + 62 + l * 0.7, y1 - 6], [c + 36 + l, y1 + 12], [c + 20 + l, y1 - 6], [c + 4 + l, y1 + 6 - l * 0.4]], true, 0.12), P.floorL, grainAlong([a + 34 + l, y0], [c + 38 + l, y1], 42, 8, sd, P.floorD, 3, 0.95) + fill(poly([[a - 6 + l, y0 - 40], [a + 15 + l, y0 - 40], [c + 19 + l, y1 + 9], [c - 6 + l, y1 + 9]]), P.beamD, 0.95), W2 + 1, sd); } s += `</g>`;
  if (S > 0.02) {
    const WL = 14 + 48 * S, WR = 12 + 62 * S, L = edge(-1, WL, 21), Rr = edge(1, WR, 33), rd = sm([...L, ...Rr.reverse()], true, 0.55); let cl = "", li = "", gl = "", sh = "";
    for (let i = 0; i < 30; i++) { const v = 0.03 + 0.94 * (((i * 0.618) % 1) * 0.94 + 0.06 * hash(i * 3.1)), y = lerp(ya, yb, v), b0 = bell(v), x = X(y) + 14 + lerp(-WL, WR, hash(i * 7.7)) * b0 * 0.8, r = (13 + 22 * hash(i * 2.3)) * (0.5 + 0.5 * S) * (0.5 + 0.5 * b0), p = Array.from({ length: 7 }, (_, j) => { const a = j / 7 * TAU + i, k = 1 + jt(i * 7 + j, 0.28); return [x + Math.cos(a) * r * k * 1.1, y + Math.sin(a) * r * k]; }); cl += sm(p, true, 0.35); li += sm(p.map(([a, b]) => [lerp(a, x + r * 0.28, 0.42), lerp(b, y - r * 0.3, 0.42)]), true, 0.4); if (i % 3 === 0) gl += `M${f(x + r * 0.05)},${f(y - r * 0.55)}l${f(r * 0.42)},${f(r * 0.1)}`; }
    for (let i = 0; i <= 8; i++) { const v = i / 8, y = lerp(ya, yb, v); sh += `${i ? "L" : "M"}${f(X(y) + 14 - WL * bell(v) * 0.15)},${f(y)}`; }
    s += `<path d="${rd}" transform="translate(-10 16)" fill="${E.ink}" opacity=".35"/>` + shp(rd, P.dirt, fill(cl, mix(P.dirt, P.dirtD, 0.5)) + line(cl, mix(P.dirtD, E.ink, 0.55), 3.6) + fill(li, mix(P.dirt, P.pebble, 0.28)) + `<path d="${sh}L${f(X(yb) - 160)},${yb}L${f(X(ya) - 160)},${ya}z" fill="${E.ink}" opacity=".36"/>` + line(gl, "#a9bfd4", 3.6, 0.75), W1, 5);
    for (let i = 0; i < 14; i++) { const d = 0.1 + 0.7 * hash(i * 3.3), g = ss(d, d + 0.16, u); if (g <= 0) continue; const v = hash(i * 7.1), y = lerp(ya, yb, v), q = i % 4 ? 1 : -1, x = X(y) + 14 + q * ((q > 0 ? WR : WL) * bell(v) + (12 + 46 * hash(i * 5.5)) * g), r = 5 + 9 * hash(i * 2.7), hop = g < 1 ? -34 * Math.sin(Math.PI * g) : 0, a0 = i * 1.3; s += shp(sm(Array.from({ length: 6 }, (_, j) => { const a = a0 + j / 6 * TAU, k = 1 + jt(i + j * 3, 0.25); return [x + Math.cos(a) * r * k * 1.15, y + hop + Math.sin(a) * r * k]; }), true, 0.35), i % 3 ? P.dirt : P.dirtD, "", W3, i); }
  }
  const g = ss(0.35, 1, u); if (g > 0) { const root = (pts, w) => { const a = []; for (let i = 0; i < 12; i++) { const v = i / 11 * g * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(v)), m = v - k; a.push([lerp(pts[k][0], pts[k + 1][0], m) + 3 * Math.sin(t * 0.9 + i * 0.7) * v / 5, lerp(pts[k][1], pts[k + 1][1], m)]); } return fill(UG.taper(a, w + 5, 3.4, 0, 2), E.ink) + fill(UG.taper(a, w, 1.2, 0, 2), P.root); }; s += root([[880, 1310], [904, 1262], [908, 1218], [938, 1184], [970, 1176], [998, 1146], [1006, 1108], [990, 1086]], 9) + root([[894, 1430], [930, 1412], [954, 1428], [982, 1456], [1012, 1450]], 7) + root([[862, 1130], [890, 1094], [886, 1056], [910, 1026]], 6); }
  return s;
}

// ---------------------------------------------------------------- story props of the lamp rooms
// a wall of plaster: warm, patched, a few cracks; box x0 y0 x1 y1
function plaster(x0, y0, x1, y1, seed, col = P.plaster) {
  let s = fill(rc(x0, y0, x1, y1, seed, 0), col) + UG.patches([x0, y0, x1, y1], [P.plasterL, P.plasterD], seed + 3, 6, 0.28) + UG.dabs([x0, y0, x1, y1], Math.round((x1 - x0) * (y1 - y0) / 26000), seed + 5, [P.plasterL, P.plasterD], 32, 5, 0.55), cr = "";
  for (let i = 0; i < 4; i++) { const x = lerp(x0, x1, hash(seed + i * 9)), y = lerp(y0, y1, hash(seed + i * 5)); cr += `M${f0(x)},${f0(y)}l${f0(jt(seed + i, 30))},34 ${f0(jt(seed + i + 1, 26))},28 ${f0(jt(seed + i + 2, 30))},40m-14,-46l${f0(18 + jt(i, 8))},14`; } return s + line(cr, P.plasterD, 3.4, 0.9);
}
// Rose's dried daisy wreath on a nail, black ribbon
function wreath(x, y, r, t, wind) {
  const sw = 0.015 * wind * Math.sin(t * 1.1); let lv = "", st = "", fl = "", ct = ""; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, q = r * (0.93 + 0.12 * hash(i)); lv += leafD(x + Math.cos(a) * q, y + Math.sin(a) * q, a + Math.PI / 2 + jt(i, 0.7), 34 * r / 85, 9 * r / 85); }
  for (let k = 0; k < 3; k++) st += ell(x, y, r * (0.9 + 0.08 * k), r * (0.96 - 0.05 * k), k * 5, 0.05, 11);
  let pd = ""; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + 0.35, cx = x + Math.cos(a) * r, cy = y + Math.sin(a) * r, q = 21 * r / 85 * (0.85 + 0.35 * hash(i * 3)); if (Math.abs(a - Math.PI / 2) < 0.4) continue; for (let j = 0; j < 8; j++) { const b = j / 8 * TAU + i; pd += leafD(cx, cy, b, q * 1.1, q * 0.3); } ct += dotD(cx, cy); }
  const rb = (q) => sm([[x + q * 6, y + r - 6], [x + q * 30, y + r + 34], [x + q * 20, y + r + 78], [x + q * 34, y + r + 118], [x + q * 58, y + r + 108], [x + q * 46, y + r + 74], [x + q * 50, y + r + 30], [x + q * 16, y + r - 12]], true, 0.6), bow = (q) => sm([[x, y + r], [x + q * 34, y + r - 26], [x + q * 56, y + r - 8], [x + q * 40, y + r + 18]], true, 0.9), K1 = E.ink, K2 = mix(M.band, "#6a68a0", 0.16);
  return `<g transform="rotate(${f(sw * 57)} ${f(x)} ${f(y - r)})">` + `<path d="${st}" transform="translate(8 12)" fill="none" stroke="${K1}" stroke-width="20" opacity=".25"/>` + line(st, E.ink, 13) + line(st, mix(P.beamL, P.qgold, 0.3), 6) + fill(lv, mix(E.leafD, P.plaster, 0.25)) + line(pd, E.ink, 5) + fill(pd, mix(M.daisy, P.qgold, 0.28)) + line(ct, E.ink, 19 * r / 85) + line(ct, P.qgold, 13 * r / 85) + shp(rb(-1), K2, "", W2, 2) + shp(rb(1), K2, "", W2, 3) + shp(bow(-1), K2, "", W2, 4) + shp(bow(1), K2, "", W2, 5) + fill(ell(x, y + r, 13, 12), K1) + `</g>` + fill(ell(x, y - r - 6, 8, 8), P.beamL) + inkd(ell(x, y - r - 6, 8, 8), 3);
}
// a boot from the side, toe to the right (flip -1: left); x, y = heel on the floor, h = its height
function boot(x, y, h, flip, seed) {
  const p = (a, b) => [x + a * h * flip, y - b * h], d = sm([[-0.2, 0.04], [-0.21, 0.4], [-0.17, 0.98], [0.02, 1.02], [0.24, 0.97], [0.2, 0.62], [0.24, 0.42], [0.5, 0.33], [0.72, 0.2], [0.74, 0.05]].map(([a, b]) => p(a, b)), true, 0.5), so = poly([[-0.24, 0.07], [0.77, 0.07], [0.76, -0.02], [0.1, -0.02], [0.08, 0.02], [0, -0.02], [-0.24, -0.02]].map(([a, b]) => p(a, b))); let la = ""; for (let i = 0; i < 4; i++) la += poly([p(0.1, 0.5 + i * 0.12), p(0.22, 0.47 + i * 0.12)], false);
  return shp(d, P.bootN ?? M.bootN, fill(sm([[-0.24, 0], [-0.24, 1.1], [-0.08, 1.1], [-0.04, 0.5], [0.1, 0.22], [0.8, 0.06], [0.8, -0.1]].map(([a, b]) => p(a, b)), true, 0.4), M.bootND, 0.8) + line(sm([p(0.4, 0.3), p(0.56, 0.24), p(0.66, 0.17)], false), P.beamL, h * 0.035, 0.9) + line(sm([p(-0.04, 0.62), p(0.06, 0.56), p(0.16, 0.6)], false), M.bootND, h * 0.03), W1 * 0.9, seed) + line(la, P.jug, h * 0.025, 0.9) + shp(so, mix(M.bootND, E.ink, 0.4), "", W2, seed) + fill(ell(...p(0.03, 1), h * 0.17, h * 0.045, seed), mix(M.bootND, E.ink, 0.6)) + inkd(ell(...p(0.03, 1), h * 0.19, h * 0.05, seed), W2);
}
// Nell's rag doll, sitting; x, y = where she sits, h = head to seat
function doll(x, y, h, lean = 0.1) {
  const p = (a, b) => { const c = Math.cos(lean), s = Math.sin(lean); return [x + (a * c - -b * s) * h, y + (-b * c + a * s) * h]; }, X = (a) => a.map(([q, r]) => p(q, r)), bob = p(0, 0.78), hair = P.qgold; let g = "";
  for (const q of [-1, 1]) g += shp(sm(X([[q * 0.06, 0.1], [q * 0.3, 0.06], [q * 0.5, -0.12], [q * 0.44, -0.24], [q * 0.26, -0.06], [q * 0.04, -0.02]]), true, 0.8), P.jug, line(poly(X([[q * 0.36, 0.06], [q * 0.3, -0.1]]), false) + poly(X([[q * 0.45, -0.02], [q * 0.36, -0.16]]), false), P.qred, h * 0.05), W2, 3);
  g += shp(sm(X([[-0.12, 0.55], [0.12, 0.55], [0.3, 0.02], [0, -0.06], [-0.3, 0.02]]), true, 0.5), P.qblue, line([[-0.12, 0.2], [0.02, 0.12], [0.14, 0.24], [-0.02, 0.33], [-0.18, 0.06], [0.2, 0.07]].map(([a, b]) => dotD(...p(a, b))).join(""), P.qcream, h * 0.05), W2, 4);
  for (const q of [-1, 1]) g += shp(sm(X([[q * 0.1, 0.52], [q * 0.3, 0.36], [q * 0.38, 0.2], [q * 0.28, 0.16], [q * 0.1, 0.38]]), true, 0.8), P.jug, "", W2, 5);
  g += line([-0.2, -0.12, 0.12, 0.2].map((a) => sm(X([[a * 0.8, 0.95], [a * 1.4, 0.8], [a * 1.6, 0.58]]), false)).join(""), E.ink, h * 0.12) + line([-0.2, -0.12, 0.12, 0.2].map((a) => sm(X([[a * 0.8, 0.95], [a * 1.4, 0.8], [a * 1.6, 0.58]]), false)).join(""), hair, h * 0.075);
  return g + shp(ell(bob[0], bob[1], h * 0.21, h * 0.22, 4, 0.02), P.jug, fill(ell(...p(0.12, 0.7), h * 0.16, h * 0.2, 5), P.plateD, 0.6) + line(dotD(...p(-0.08, 0.8)) + dotD(...p(0.08, 0.8)), E.ink, h * 0.055) + line(sm(X([[-0.06, 0.69], [0, 0.665], [0.06, 0.69]]), false), P.qred, h * 0.022) + line(dotD(...p(-0.13, 0.73)) + dotD(...p(0.13, 0.73)), P.rugPat, h * 0.06, 0.6), W2, 6) + line(sm(X([[-0.2, 0.87], [-0.08, 0.95], [0, 0.9], [0.08, 0.95], [0.2, 0.87]]), false), E.ink, h * 0.13) + line(sm(X([[-0.2, 0.87], [-0.08, 0.95], [0, 0.9], [0.08, 0.95], [0.2, 0.87]]), false), hair, h * 0.08);
}
// the oil lamp: x, y = the flame; s = 1: glass 60 wide. hang: y of the hook above (chain and tin shade), else a wall bracket
function lamp(x, y, s, t, lit, o = {}) {
  const k = flick(t) * lit, X = (a) => a.map(([q, r]) => [x + q * s, y + r * s]); let g = "";
  if (o.hang != null) g += line(`M${f(x)},${f(o.hang)}V${f(y - 104 * s)}`, E.ink, 9) + line(`M${f(x)},${f(o.hang)}V${f(y - 104 * s)}`, E.brass, 4, 1, "7 7") + line(sm(X([[-52, 62], [-86, 0], [-58, -80], [0, -108]]), false) + sm(X([[52, 62], [86, 0], [58, -80], [0, -108]]), false), E.ink, 9 * s) + line(sm(X([[-52, 62], [-86, 0], [-58, -80], [0, -108]]), false) + sm(X([[52, 62], [86, 0], [58, -80], [0, -108]]), false), E.brass, 4 * s) + shp(sm(X([[-26, -98], [26, -98], [104, -62], [100, -50], [0, -44], [-100, -50], [-104, -62]]), true, 0.35), P.wframe, fill(poly(X([[20, -110], [120, -60], [90, -40], [30, -44]])), P.wframeD, 0.8) + fill(poly(X([[-104, -58], [104, -58], [104, -40], [-104, -40]])), mix(P.wframeL, E.flame, 0.6 * lit)), W1, 3);
  else g += line(sm(X([[96, 120], [96, 76], [40, 84], [0, 84]]), false), E.ink, 18 * s) + line(sm(X([[96, 120], [96, 76], [40, 84], [0, 84]]), false), P.beamL, 8 * s);
  g += disc(x, y, 118 * s * (1 + 0.02 * k), 0.4 * lit, 5) + shp(sm(X([[-19, 34], [19, 34], [29, 6], [16, -34], [13, -66], [-13, -66], [-16, -34], [-29, 6]]), true, 0.6), mix(P.glass2, E.flame, 0.62 * lit), lit > 0.02 ? fill(UG.smoothPath(X([[0, 30], [-14, 14], [-9 + 2 * k, -10], [1 + 3 * k, -40 - 5 * k], [10 + k, -8], [14, 14]]), true, 0.9), E.flame, clamp(lit * 1.5)) + fill(ell(x, y + 13 * s, 6 * s, 14 * s), E.flameCore, lit) : "", W2, 4) + line(sm(X([[-19, 18], [-20, 0], [-12, -30]]), false), "#ffffff", 4 * s, 0.6);
  return g + shp(sm(X([[-22, 36], [22, 36], [24, 48], [50, 60], [44, 88], [16, 100], [-16, 100], [-44, 88], [-50, 60], [-24, 48]]), true, 0.5), E.brass, fill(poly(X([[14, 34], [60, 50], [50, 104], [2, 104], [24, 76]])), E.brassD, 0.75) + line(sm(X([[-36, 66], [-30, 60], [-14, 58]]), false), E.brassL, 6 * s), W2 + 1, 5);
}
// steam: three soft hand-cut ribbons that rise and curl
function steam(x, y, h, t, a = 0.5) { let s = ""; for (let i = 0; i < 3; i++) { const ph = (t * 0.32 + i * 0.37) % 1, bx = x + (i - 1) * h * 0.17, p = Array.from({ length: 6 }, (_, j) => { const u = j / 5; return [bx + Math.sin(u * 4.2 + t * 1.5 + i * 2) * h * 0.075 * (0.4 + u), y - h * (0.1 + 0.25 * ph + 0.66 * u)]; }); s += `<path d="${UG.taper(p, 3, 2, h * 0.075, i)}" fill="#fff2d8" opacity="${f(a * Math.sin(Math.PI * clamp(ph * 0.8 + 0.12)) * 100) / 100}"/>`; } return s; }
function bowl(x, y, w, seed) {
  const p = (a, b) => [x + a * w / 2, y + b * w / 2], bd = sm([p(-1, 0), p(-0.9, 0.36), p(-0.5, 0.7), p(0, 0.76), p(0.5, 0.7), p(0.9, 0.36), p(1, 0), p(0, 0.05)], true, 0.6); let pt = ""; for (let i = 0; i < 8; i++) { const a = -0.78 + i * 0.223; pt += leafD(...p(a, 0.36 + 0.13 * (1 - a * a)), -1.0, w * 0.07, w * 0.02) + leafD(...p(a, 0.36 + 0.13 * (1 - a * a)), -2.1, w * 0.07, w * 0.02); }
  return fill(ell(x + 12, y + w * 0.37, w * 0.42, w * 0.08, seed), E.ink, 0.3) + shp(bd, P.plate, fill(poly([p(0.2, 0), p(1.1, -0.1), p(1.1, 0.9), p(-0.4, 0.9), p(0.4, 0.6)]), P.plateD, 0.75) + line(sm([p(-0.95, 0.2), p(-0.5, 0.42), p(0, 0.47), p(0.5, 0.42), p(0.95, 0.2)], false), P.jugPat, 5) + fill(pt, P.jugPat), W1, seed) + shp(ell(x, y, w / 2, w * 0.135, seed, 0.01, 16), P.plate, fill(ell(x, y + 5, w * 0.43, w * 0.1, seed, 0.01, 14), P.soup) + fill([[-0.4, 0], [0.1, 0.06], [0.42, -0.02], [-0.1, -0.08]].map(([a, b], i) => ell(...p(a, b), w * 0.045, w * 0.022, i, 0.15, 7)).join(""), P.qgold) + fill(ell(...p(-0.2, 0.06), w * 0.04, w * 0.018, 3, 0.1, 7), P.qgreen) + line(sm([p(-0.7, -0.03), p(-0.3, -0.1), p(0.1, -0.12)], false), "#fff2d8", 4, 0.45), W2 + 1, seed);
}
function loaf(x, y, w, cut) {
  const d = sm([[x - w / 2, y], [x - w * 0.52, y - w * 0.2], [x - w * 0.3, y - w * 0.4], [x + w * 0.1, y - w * 0.42], [x + w * 0.44, y - w * 0.26], [x + w / 2, y - 4], [x, y + 9]], true, 0.8); let sl = ""; for (const a of [-0.24, -0.04, 0.16]) sl += leafD(x + a * w, y - w * 0.36, 1.15, w * 0.24, w * 0.035);
  return fill(ell(x + 10, y + 12, w * 0.72, 24, 2), E.ink, 0.3) + shp(ell(x, y + 6, w * 0.7, 25, 3, 0.02), P.table, fill(ell(x - 20, y + 2, w * 0.5, 13, 3), P.tableL, 0.6), W2, 2) + shp(d, P.bread, fill(poly([[x - w * 0.6, y + 14], [x - w * 0.3, y - w * 0.1], [x + w * 0.3, y - w * 0.12], [x + w * 0.6, y - w * 0.3], [x + w * 0.6, y + 14]]), mix(P.bread, P.beamD, 0.55), 0.7) + fill(sl, P.jug) + line(sm([[x - w * 0.38, y - w * 0.24], [x - w * 0.22, y - w * 0.34], [x, y - w * 0.37]], false), E.brassL, 6, 0.6), W1, 3) + (cut ? shp(sm([[x + w * 0.62, y + 26], [x + w * 0.6, y - 24], [x + w * 0.82, y - 44], [x + w * 0.98, y - 20], [x + w * 0.96, y + 28]], true, 0.7), P.jug, line([[0.7, -10], [0.82, 6], [0.76, 14], [0.9, -14]].map(([a, b]) => dotD(x + a * w, y + b)).join(""), P.plateD, 7), W2 + 1, 6) : "");
}

// ---------------------------------------------------------------- DOOR (19A)
function door(t, st) {
  const V = UP.VIEWS.DOOR.at, l = st.lamp, fy = V.floor, Lp = { x: 1000, y: 500 }, x0 = 96, x1 = 852, y0 = 322, sh = st.bump * 7 * Math.sin(t * 60), fk = 0.02 * flick(t) * l;
  let b = plaster(-95, -95, 1175, fy, 41, mix(P.plaster, P.plasterL, 0.35));
  b += beam([-90, 262], [1170, 246], 96, 51, { side: 1 }) + beam([-90, 20], [1170, 6], 74, 52, { side: 1 }) + beam([250, -90], [262, 214], 58, 53, { side: 1 });
  b += beam([x0 - 44, 304], [x0 - 44, fy + 6], 84, 54, { side: -1 }) + beam([x1 + 44, 304], [x1 + 44, fy + 6], 84, 55, { side: -1 }) + fill(rc(x0, y0 - 14, x1, fy, 3, 0), E.ink);
  // five planks, two ledges, strap hinges
  const g = `translate(${f(sh)} 0)`, xs = [0, 0.19, 0.41, 0.6, 0.8, 1].map((u) => lerp(x0 + 5, x1 - 5, u)); let d = "";
  for (let i = 0; i < 5; i++) { const a = xs[i], c = xs[i + 1], q = rc(a, y0, c, fy - 13 - (i % 2) * 4, 60 + i, 1.6); d += shp(q, [P.door, mix(P.door, P.doorL, 0.35), P.door, mix(P.door, P.doorD, 0.3), mix(P.door, P.doorL, 0.2)][i], fill(rc(c - 22, y0, c + 8, fy, i, 1), P.doorD, 0.7) + fill(rc(a - 2, y0, a + 13, fy, i + 5, 1), P.doorL, 0.6) + grainAlong([(a + c) / 2, y0], [(a + c) / 2, fy], (c - a) * 0.76, 20, 70 + i * 7, P.doorD, 3.4, 0.85, 0.2) + grainAlong([(a + c) / 2, y0], [(a + c) / 2, fy], (c - a) * 0.7, 6, 90 + i * 7, P.doorL, 2.6, 0.7, 0.16) + [0.3, 0.72].filter((_, k) => hash(i * 3 + k) < 0.6).map((u, k) => { const kx = lerp(a + 40, c - 40, hash(i + k * 5)), ky = lerp(y0 + 200, fy - 100, u); return fill(ell(kx, ky, 11, 19, i), P.doorD) + line(ell(kx, ky, 20, 34, i + 2) + ell(kx, ky, 30, 54, i + 3), P.doorD, 3, 0.7); }).join(""), W1, i + 3); }
  const nails = (y) => line(xs.slice(0, 5).map((a, i) => dotD((a + xs[i + 1]) / 2 - 22, y) + dotD((a + xs[i + 1]) / 2 + 24, y + 3)).join(""), E.ink, 15) + line(xs.slice(0, 5).map((a, i) => dotD((a + xs[i + 1]) / 2 - 23, y - 2) + dotD((a + xs[i + 1]) / 2 + 23, y + 1)).join(""), M.ironL, 7);
  for (const y of [448, 1500]) { const s0 = sm([[x0 - 16, y - 20], [x0 + 210, y - 15], [x0 + 330, y - 11], [x0 + 372, y - 26], [x0 + 408, y], [x0 + 372, y + 26], [x0 + 330, y + 11], [x0 + 210, y + 15], [x0 - 16, y + 20]], true, 0.35); d += `<path d="${s0}" transform="translate(5 12)" fill="${E.ink}" opacity=".35"/>` + shp(s0, M.iron, line(sm([[x0 - 6, y - 11], [x0 + 210, y - 7], [x0 + 330, y - 3]], false), M.ironL, 5, 0.9), W1, 8) + line([30, 130, 230, 316].map((q) => dotD(x0 + q, y)).join(""), M.ironL, 11); }
  d += nails(640) + nails(1330);
  b += `<g transform="${g}">${d}${wreath(236, 588, 84, t + st.bump, st.wind + st.bump * 6)}</g>`;
  // moonlight under the door: she is out there
  b += fill(poly([[x0 + 2, fy - 14], [x1 - 2, fy - 16], [x1 - 2, fy], [x0 + 2, fy]]), mix(M.halo, E.moonRim, 0.35)) + fill(blades0(x0 + 60, x1 - 60, fy, 13), E.ink, 0.9);
  // the floor
  b += floorFront(fy, 61);
  // lamp on the right wall, Nell's shawl under it
  b += dusk(620, 900, 420, 1350, "#5a4488", 0.72) + disc(560, 1010, 610, 0.1 * l, 81, 1.08) + disc(700, 860, 400, 0.12 * l, 82, 1.05) + warmth(Lp.x - 150, Lp.y + 200, 1050 * (1 + fk), 0.5 * l);
  const sw = 4 * st.wind * Math.sin(t * 0.9), sl = sm([[972, 738], [1010, 716], [1056, 738], [1100, 900], [1110 + sw, 1130], [1050 + sw, 1190], [990 + sw, 1160], [944 + sw, 1100], [948, 900]], true, 0.6); let fr = "", kn = ""; for (let i = 0; i < 11; i++) { const u = i / 10, x = lerp(942, 1112, u) + sw, y = 1104 + 82 * Math.sin(Math.PI * clamp(u * 0.9)); fr += `M${f(x)},${f(y)}q${f(3 + sw)},22 ${f(-2 + sw * 1.4)},44`; } for (let j = 0; j < 7; j++) for (let i = 0; i < 4; i++) { const x = 962 + i * 36 + (j % 2) * 16, y = 800 + j * 48; kn += `M${x},${y}l12,16 12,-16`; }
  b += line(fr, E.ink, 9) + line(fr, M.shawl, 4.5) + shp(sl, M.shawl, line(kn, M.shawlPat, 5, 0.8) + fill(poly([[1060, 720], [1120, 720], [1130, 1200], [1040, 1200], [1070, 950]]), M.shawlD, 0.8) + line("M1002,740Q984,900 996,1130M1040,740Q1030,920 1030,1150", M.shawlD, 6), W1, 9) + fill(ell(1012, 722, 11, 14), P.beamL) + inkd(ell(1012, 722, 11, 14), W2);
  b += lamp(Lp.x, Lp.y, 1.15, t, l);
  // two pairs of boots by the door: his, and her small ones
  b += fill(ell(150, fy + 48, 210, 26, 5), E.ink, 0.32) + boot(196, fy + 36, 178, -1, 3) + boot(146, fy + 56, 178, -1, 5) + boot(232, fy + 74, 112, 1, 7) + boot(270, fy + 86, 112, 1, 9);
  // ---- the bolt
  const by = V.bolt.y, bx = V.bolt.x - V.bolt.w / 2 - 92 * (1 - ss(0, 1, st.bolt)), bw = V.bolt.w, bar = rc(bx, by - 13, bx + bw - 6, by + 13, 5, 1), plate = (x, w) => shp(rc(x, by - 38, x + w, by + 38, 7, 2), M.iron, fill(rc(x + 3, by - 36, x + 13, by + 36, 2, 1), M.ironL, 0.7), W1, 6) + line(dotD(x + w / 2, by - 27) + dotD(x + w / 2, by + 27), E.ink, 13) + line(dotD(x + w / 2 - 1, by - 28) + dotD(x + w / 2 - 1, by + 26), M.ironL, 7);
  let m = `<g transform="${g}">${fill(rc(V.bolt.x - 176, by + 30, V.bolt.x + 60, by + 48, 3, 2), E.ink, 0.3)}${plate(640, 62)}${plate(772, 62)}</g>` + shp(rc(876, by - 34, 928, by + 34, 8, 2), M.iron, fill(rc(872, by - 15, 912, by + 15, 3, 1), E.ink), W1, 7);
  m += shp(bar, mix(M.ironL, E.steel, 0.35), fill(rc(bx, by + 3, bx + bw, by + 16, 2, 1), M.iron, 0.85) + line(`M${f(bx + 10)},${by - 7}h${bw - 30}`, E.steelL, 4, 0.8), W1, 8);
  m += [648, 780].map((x) => shp(rc(x, by - 21, x + 46, by + 21, x, 2), M.iron, fill(rc(x + 4, by - 19, x + 14, by + 19, 2, 1), M.ironL, 0.8), W2 + 1, 4)).join("");
  const kx = bx + 72, kn2 = ell(kx, by + 34, 17, 17, 4); m += shp(rc(kx - 8, by - 4, kx + 8, by + 28, 3, 1), M.iron, "", W2, 3) + shp(kn2, M.ironL, fill(ell(kx + 7, by + 42, 14, 13), M.iron, 0.8), W2 + 1, 4);
  return { back: b + m, mid: "", front: "", over: glow(Lp.x - 60, Lp.y + 130, 960 * (1 + fk), WARM, 0.15 * l), at: { ...V, knob: { x: kx, y: by + 34 }, boltEnd: { x: bx + bw, y: by }, lamp: Lp, wreath: { x: 236, y: 588 }, boots: { x: 190, y: fy + 40 }, light: { ...Lp, warm: l > 0.3 } } };
}
const blades0 = (x0, x1, y, h) => { let d = ""; for (let i = 0; i < 16; i++) { const x = lerp(x0, x1, hash(i * 3.7)); d += `M${f0(x)},${y}l${f0(4 + jt(i, 5))},${-f0(h * (0.6 + 0.5 * hash(i)))} ${f0(4)},${f0(h)}z`; } return d; };
// floorboards seen from the front, from y down: they run toward us
function floorFront(y, seed, vx = 540) {
  let s = fill(rc(-95, y, 1175, 2015, 1, 0), P.floor), ln = ""; const X = (i, v) => vx + (i - 6.5) * lerp(118, 232, v); for (let i = 0; i < 13; i++) { const h = hash(seed + i * 3); if (h < 0.7) s += fill(poly([[X(i, 0), y], [X(i + 1, 0), y], [X(i + 1, 1), 2015], [X(i, 1), 2015]]), h < 0.35 ? P.floorD : P.floorL, 0.35); ln += `M${f(X(i, 0))},${y}L${f(X(i, 1))},2015`; const v = 0.2 + 0.6 * hash(seed + i * 7), yy = lerp(y, 2015, v); ln += `M${f(X(i, v))},${f(yy)}L${f(X(i + 1, v))},${f(yy)}`; s += grainAlong([X(i + 0.5, 0), y], [X(i + 0.5, 1), 2015], 90, 5, seed + i * 5, P.floorD, 3, 0.8, 0.5) + grainAlong([X(i + 0.5, 0), y], [X(i + 0.5, 1), 2015], 90, 2, seed + i * 9, P.floorL, 3, 0.7, 0.4); }
  return s + line(ln, E.ink, W2, 0.85) + fill(poly([[-95, y], [1175, y], [1175, y + 15], [-95, y + 20]]), E.ink, 0.4) + inkd(`M-95,${y}L1175,${y}`, W1, seed);
}

// ---------------------------------------------------------------- BOARDS (19B)
function boards(t, st) {
  const V = UP.VIEWS.BOARDS.at, k = st.knock, B = V.board, y0 = B.y - B.h / 2, y1 = B.y + B.h / 2, rise = k <= 0 ? 0 : k < 0.12 ? ss(0, 0.12, k) : k < 0.34 ? 1 - ((k - 0.12) / 0.22) ** 2 : k < 0.5 ? 0.2 * Math.sin((k - 0.34) / 0.16 * Math.PI) : 0, l = st.lamp * (1 - 0.28 * (k > 0 && k < 1 ? Math.abs(Math.sin(k * 34)) * (1 - k) : 0)), jig = (i) => (k > 0 && k < 0.6 ? 4 * Math.sin(k * 90 + i * 2) * (1 - k / 0.6) : 0);
  const rows = [[-95, 32], [32, 336], [336, 648], [648, y0], [y0, y1], [y1, 1560], [1560, 1868], [1868, 2015]]; let b = fill(rc(-95, -95, 1175, 2015, 1, 0), E.ink), top = "";
  rows.forEach(([a, c], i) => {
    const hot = i === 4, sd = 100 + i * 11, col = [P.floor, mix(P.floor, P.floorL, 0.4), mix(P.floor, P.floorD, 0.25), mix(P.floor, P.floorL, 0.25), mix(P.floor, P.floorL, 0.36), mix(P.floor, P.floorD, 0.2), mix(P.floor, P.floorL, 0.3), P.floor][i], g = 7, H = c - a, d = rc(-100, a + g, 1180, c - g, sd, 3.4, 170);
    let s = UG.patches([-90, a, 1170, c], [P.floorL, P.floorD], sd, 3, 0.26) + fill(rc(-100, c - g - H * 0.09, 1180, c + 9, sd + 2, 3), P.floorD, 0.85) + fill(rc(-100, a, 1180, a + g + H * 0.055, sd + 3, 3), P.floorL, 0.75);
    // big grain: long waves that part round a knot
    const kx = [300, 830, 190, 900, 836, 700, 180, 500][i], ky = (a + c) / 2 + jt(sd, H * 0.12), wv = (y, amp) => sm(Array.from({ length: 13 }, (_, j) => { const x = -100 + j * 107, q = (y - ky) / (H * 0.5), push = Math.exp(-(((x - kx) / 135) ** 2)) * (q >= 0 ? 1 : -1) * (1 - Math.abs(q)) * H * 0.2; return [x, y + push + jt(sd + j + Math.round(y), amp)]; }), false); let gr = ""; for (let j = 1; j < 8; j++) gr += wv(lerp(a + g, c - g, j / 8), 4); s += line(gr, P.floorD, 4, 0.75, "190 26 90 40 260 18") + line(wv(lerp(a, c, 0.31), 5) + wv(lerp(a, c, 0.68), 5), P.floorL, 3.4, 0.7, "120 90 60 130");
    s += fill(ell(kx, ky, 34, 19, sd, 0.08), P.floorD) + fill(ell(kx + 2, ky, 18, 9, sd + 1, 0.1), mix(P.floorD, E.ink, 0.5)) + line(ell(kx, ky, 52, 30, sd + 2, 0.05) + ell(kx, ky, 72, 42, sd + 3, 0.05), P.floorD, 4, 0.8);
    const jx = [820, 420, 960, 130, null, 380, 860, 300][i]; if (jx != null) s += line(`M${jx},${a}l4,${H}`, E.ink, 9) + line(`M${jx - 9},${a + 12}v${H - 24}`, P.floorL, 3, 0.6);
    const nx = jx != null ? [jx - 40, jx + 44] : [92, 1006]; s += line(nx.map((x) => dotD(x, a + H * 0.26) + dotD(x + 3, a + H * 0.74)).join(""), E.ink, 25) + line(nx.map((x) => dotD(x - 1, a + H * 0.26 - 2) + dotD(x + 2, a + H * 0.74 - 2)).join(""), M.iron, 17) + line(nx.map((x) => dotD(x - 4, a + H * 0.26 - 5) + dotD(x - 1, a + H * 0.74 - 5)).join(""), M.ironL, 6);
    if (hot) s += crackAndDrop(V, st, y1);
    const board = shp(d, col, s, W1, sd), dy = hot ? -46 * rise : jig(i) - (Math.abs(i - 4) === 1 ? 7 * rise * (i < 4 ? 1 : 0.4) : 0);
    if (hot) top = fill(rc(-100, y0 + 4, 1180, y1 + 22, 5, 2), "#07050c", 1) + `<g transform="translate(0 ${f(dy)}) rotate(${f(-0.9 * rise)} 60 ${B.y})">${rise > 0.02 ? shp(rc(-100, y1 - 18, 1180, y1 - 4 + 24 * rise, 7, 3), P.beamD, grainAlong([-80, y1 + 6], [1160, y1 + 6], 14, 12, 7, E.ink, 3, 0.7), W1, 6) : ""}${board}</g>`; else b += `<g transform="translate(0 ${f(dy)})">${board}</g>`;
  });
  b += top;
  // rag rug in the corner, two crumbs of the wreath
  const rg = [[620, 2015], [700, 1748], [900, 1690], [1180, 1676], [1180, 2015]]; let rr = ""; for (let i = 0; i < 9; i++) rr += sm([[620 + i * 10, 2010 - i * 6 + i * 44], [760, 1790 + i * 44], [920, 1730 + i * 44], [1180, 1712 + i * 44]], false); b += fill(poly(rg.map(([x, y]) => [x - 14, y - 4 + 22])), E.ink, 0.4) + shp(sm(rg, true, 0.45), P.rug, line(rr, P.rugPat, 13, 0.75, "34 26") + line(rr, P.rugD, 4) , W1, 7);
  b += fill(leafD(250, 1420, 0.5, 34, 9) + leafD(268, 1424, -0.4, 30, 8) + leafD(846, 520, 2.2, 32, 9), mix(M.daisy, P.qgold, 0.25));
  // the lamp lies over the boards in stripes (through the chair's back): hand-cut, warm; the rest sinks
  const Lx = 860, Ly = 240, fk = 0.02 * flick(t), str = (x, w) => quad([[x + 300, -95], [x + 300 + w * 0.8, -95], [x - 330 + w * 1.25, 2015], [x - 330, 2015]], x, 5, 200); b += dusk(Lx - 260, Ly + 640, 330, 1350, "#5a4488", 0.8) + [[60, 170], [330, 190], [628, 176], [900, 200]].map(([x, w]) => `<path d="${str(x + 40, w)}" fill="${E.halo}" opacity="${f(0.17 * l * 100) / 100}" style="mix-blend-mode:screen"/>`).join("") + warmth(Lx - 260, Ly + 640, 1150 * (1 + fk), 0.4 * l);
  // dust shoots out of both cracks
  let du = ""; if (k > 0.04 && k < 1) {
    const u = (k - 0.04) / 0.96, al = 1 - ss(0.4, 1, u), e = 1 - (1 - u) ** 2.8;
    for (let i = 0; i < 44; i++) { const up = i % 4 !== 3, yy = up ? y0 - 4 : y1 + 6, x = lerp(-40, 1120, hash(i * 7.9)) + jt(i * 3.7, 190) * u, y = yy + (up ? -1 : 0.5) * (120 + 330 * hash(i * 5.3)) * e + 210 * u * u, r = 3.5 + 6 * hash(i * 2.1); du += ell(x, y, r, r * 0.8, i, 0.2, 6); }
    // plumes: three sizes of soft puffs over each other, thin and pale, wider on their way
    const cl = ["", "", ""]; for (let i = 0; i < 15; i++) { const up = i % 4 !== 1, an = (up ? -1 : 1) * Math.PI / 2 + jt(i * 2.9, 0.42), L = (up ? 1 : 0.5) * (190 + 240 * hash(i * 3.3)) * e, x = lerp(0, 1080, (i + 0.5) / 15) + jt(i + 3, 30), yy = up ? y0 + 2 : y1 - 4; for (let m = 0; m < 9; m++) { const q = (m + 0.5) / 9, k3 = m % 3, off = jt(i * 11 + m, 60) * q, r = (9 + 62 * q) * (0.75 + 0.4 * hash(i * 5 + m)) * (0.55 + 0.75 * u) * [1, 0.72, 0.46][k3]; cl[k3] += ell(x + Math.cos(an) * L * q + off, yy + Math.sin(an) * L * q + 50 * u * u * q, r * (k3 ? 1.05 : 1.6), r * (k3 ? 0.9 : 1.25), i * 9 + m, 0.16, 9); } }
    b += fill(cl[0], "#e6caa8", 0.42 * al) + fill(cl[1], "#f0dcbc", 0.3 * al) + fill(cl[2], "#f8e8cc", 0.26 * al) + fill(du, P.jug, 0.95 * al); }
  return { back: b, mid: "", front: "", over: glow(Lx, Ly + 200, 1100, WARM, 0.1 * l), at: { ...V, crack: { x: 470, y: 1100 }, light: { x: Lx, y: Ly, warm: l > 0.3 } } };
}
function crackAndDrop(V, st) {
  const D = V.drop, u = st.drop, cr = [[592, 1098], [536, 1106], [470, 1097], [404, 1110], [330, 1101], [262, 1116], [176, 1108]]; let s = "";
  if (u > 0.02) { const grow = ss(0.02, 0.28, u), dr = ss(0.42, 1, u), R = 92 * grow * (1 - 0.55 * dr), wet = mix(P.floorD, E.ink, 0.35); s += fill(ell(D.x, D.y + 14 * dr, R * (1 + 0.5 * dr), R * 0.66 * (1 - 0.55 * dr), 6, 0.09, 14), wet, 0.85 - 0.35 * dr) + fill(UG.taper(cr.map(([x, y]) => [lerp(D.x, x, 0.3 + 0.7 * ss(0.3, 0.7, u)), y]), 14, 10, 30 * grow * (1 - 0.6 * ss(0.8, 1, u)), 4), wet, 0.75); if (dr < 0.8) { const q = R * (1 - dr) * 0.6; s += fill(sm([[D.x - q, D.y + 6 * dr], [D.x - q * 0.3, D.y - q * 0.5], [D.x + q * 0.5, D.y - q * 0.36], [D.x + q * 0.95, D.y + q * 0.1], [D.x + q * 0.35, D.y + q * 0.5 + 16 * dr], [D.x - q * 0.5, D.y + q * 0.42 + 16 * dr]], true, 0.9), mix(E.tear, P.floorD, 0.7), 0.95) + line(`M${f(D.x - q * 0.62)},${f(D.y - q * 0.05)}q${f(q * 0.25)},${f(-q * 0.3)} ${f(q * 0.7)},${f(-q * 0.26)}`, E.tearL, Math.max(2, q * 0.12), 0.95) + fill(ell(D.x + q * 0.5, D.y + q * 0.16, q * 0.09, q * 0.06, 3), E.tearL, 0.9); }
    if (u < 0.2) { const e = u / 0.2; let sp = ""; for (let i = 0; i < 9; i++) { const a = -Math.PI * (0.08 + 0.84 * i / 8), q = 40 + 120 * e * (0.7 + 0.5 * hash(i)); sp += leafD(D.x + Math.cos(a) * q, D.y + Math.sin(a) * q * 0.9 + 110 * e * e, a + 0.5 * e, 26 * (1 - e * 0.6), 7); } s += fill(sp, E.tearL, 1 - 0.7 * e); } }
  return s + fill(UG.taper(cr, 5, 2, 12, 3) + UG.taper([[404, 1110], [372, 1132], [318, 1140]], 8, 1.5, 0, 2), "#07050c") + line(sm(cr.map(([x, y]) => [x, y + 11]), false), P.floorL, 4, 0.75);
}

// ---------------------------------------------------------------- SUPPER (20)
function supper(t, st) {
  const V = UP.VIEWS.SUPPER.at, l = st.lamp, w = V.window, x0 = w.x - w.w / 2 + 22, x1 = w.x + w.w / 2 - 22, y0 = w.y - w.h / 2 + 22, y1 = w.y + w.h / 2 - 26, F = V.lampHang, fk = 0.02 * flick(t) * l, N = st.night, wc = mix(P.plaster, P.plasterL, 0.4);
  let b = plaster(-95, -95, 1175, 1800, 63, wc);
  // warm lit wall: one hand-cut pool
  b += disc(F.x, F.y + 260, 640, 0.1 * l, 71, 1.05) + disc(F.x, F.y + 150, 400, 0.13 * l, 72, 1.02);
  b += beam([112, 120], [112, 1700], 62, 73, { side: 1 }) + beam([984, 120], [984, 1700], 62, 74, { side: 1 });
  // shelves left and right: plates, cups, the lavender jug
  const plate = (x, y, r, c) => shp(ell(x, y, r, r * 1.02, x, 0.012, 16), P.plate, fill(ell(x + r * 0.3, y + r * 0.3, r * 0.95, r * 0.95, 3), P.plateD, 0.55) + line(ell(x, y, r * 0.7, r * 0.72, 5, 0.012, 16), c, 5) + line(Array.from({ length: 12 }, (_, i) => dotD(x + Math.cos(i / 12 * TAU) * r * 0.85, y + Math.sin(i / 12 * TAU) * r * 0.87)).join(""), c, 7) + fill([0, 1, 2, 3, 4].map((i) => leafD(x, y, i / 5 * TAU - 1.57, r * 0.4, r * 0.12)).join(""), c), W2 + 1, x); const cup = (x, y) => line(sm([[x + 22, y - 44], [x + 46, y - 42], [x + 42, y - 16], [x + 20, y - 14]], false), E.ink, 14) + line(sm([[x + 22, y - 44], [x + 46, y - 42], [x + 42, y - 16], [x + 20, y - 14]], false), P.jug, 6) + shp(rc(x - 26, y - 56, x + 26, y, x, 2), P.jug, line(`M${x - 28},${y - 38}h60M${x - 28},${y - 14}h60`, P.jugPat, 5) + fill(rc(x + 8, y - 60, x + 30, y + 4, 2, 1), P.plateD, 0.7), W2 + 1, 3);
  const shelf = (a, c, y) => fill(poly([[a + 10, y + 18], [c + 6, y + 18], [c - 6, y + 58], [a + 20, y + 58]]), E.ink, 0.25) + beam([a, y + 12], [c, y + 12], 28, y, { side: 1 });
  b += plate(20, 560, 62, P.jugPat) + plate(150, 566, 54, P.qred) + shelf(-90, 226, 616) + jug(1000, 616, 0.92, t, st.wind) + cup(892, 616) + shelf(846, 1170, 616) + plate(1050, 330, 58, P.jugPat) + cup(40, 372) + cup(140, 372) + shelf(-90, 204, 372) + shelf(960, 1170, 392);
  // ceiling beam, onions on a string, herbs
  b += beam([-90, 96], [1170, 84], 92, 75, { side: 1 }) + beam([-90, -40], [1170, -48], 80, 76, { side: 1 });
  const on = [[262, 214], [292, 240], [250, 256], [286, 282], [262, 300]]; b += line("M272,130q8,60 0,160", E.ink, 9) + line("M272,130q8,60 0,160", P.jug, 4) + on.map(([x, y], i) => shp(sm([[x, y - 34], [x + 11, y - 22], [x + 27, y - 3], [x + 14, y + 21], [x - 14, y + 21], [x - 27, y - 3], [x - 11, y - 22]], true, 0.8), E.onion, fill(ell(x + 11, y + 9, 19, 19, i), E.onionD, 0.6) + line(`M${x},${y - 30}q-19,24 -8,48M${x},${y - 30}q12,24 4,50`, E.onionD, 2.6) + fill(leafD(x - 14, y + 2, -1.3, 17, 4), E.onionL), W2, i)).join("");
  for (const [x, n, c, sd] of [[810, 5, P.qgreen, 3], [900, 5, P.lavender, 8]]) { let sg = "", hv = ""; for (let i = 0; i < n; i++) { const a = Math.PI / 2 + (i - 2) * 0.17 + 0.02 * st.wind * Math.sin(t + i + sd), L = 118 + 26 * hash(i + sd), ex = x + Math.cos(a) * L, ey = 146 + Math.sin(a) * L; sg += `M${x},130L${f(ex)},${f(ey)}`; for (let j = 0; j < 5; j++) { const u = 0.45 + j * 0.13; for (const q of [-1, 1]) hv += leafD(lerp(x, ex, u), lerp(130, ey, u), a + q * 0.7, 26, 8); } } b += line(sg, mix(c, E.ink, 0.35), 4) + fill(hv, c) + line(hv, E.ink, 1.8, 0.4) + line(`M${x - 12},152h24`, P.qred, 9); }
  // chairs' backs, floor
  b += [[86, 1], [982, -1]].map(([x, s]) => { const p = (a, q) => [x + s * a, q]; return [[-70, 1050], [58, 1050]].map(([a]) => shp(quad([p(a - 12, 1050), p(a + 12, 1050), p(a + 16, 1800), p(a - 16, 1800)], 3, 1.5), P.tableD, "", W1, 4) + shp(ell(...p(a, 1042), 16, 16), P.table, "", W2, 3)).join("") + [1090, 1180].map((y) => shp(quad([p(-70, y), p(58, y - 4), p(58, y + 30), p(-70, y + 34)], y, 2), P.table, "", W1, 5)).join(""); }).join("") + floorFront(1730, 77);
  // night sits in the corners, the lamp in the middle; the window comes after the light, so the garden stays cold
  b += dusk(F.x, F.y + 420, 330, 1230, "#5a4488", 0.72) + warmth(F.x, F.y + 220, 1100 * (1 + fk), 0.46 * l);
  // ---- garden behind the glass
  const G = V.gateR, hz = 868, open = N === 3, pane = rc(x0, y0, x1, y1, 5, 0), wl = M.wall; let g = sky(x0 - 4, y0 - 4, x1 + 4, y1 + 4, t, st.wind, null, 27) + fill(ell(x0 + 40, hz + 6, 130, 62, 5, 0.1), M.yewD) + fill(ell(x1 - 20, hz + 4, 120, 78, 6, 0.1), M.yewD) + fill(rc(x0 - 9, hz, x1 + 9, y1 + 9, 3, 0), M.grass) + fill(rc(x0 - 9, hz + 74, x1 + 9, y1 + 9, 3, 0), M.grassD, 0.7);
  const wall = (a, c) => shp(rc(a, hz - 6, c, hz + 52, a, 2), wl, line(`M${a},${hz + 14}H${c}M${a},${hz + 34}H${c}` + Array.from({ length: 8 }, (_, i) => `M${f(lerp(a, c, (i + 0.4) / 8))},${hz + (i % 2) * 20 - 4}v18`).join(""), M.wallD, 3) + fill(rc(a, hz - 6, c, hz + 2, 3, 1), M.wallL, 0.8), W2, 3); g += wall(x0 - 20, G.x - 48) + wall(G.x + 48, x1 + 20);
  g += fill(poly([[G.x - 36, hz + 50], [G.x + 36, hz + 50], [G.x + 130, y1 + 10], [G.x - 150, y1 + 10]]), mix(M.stone, M.grass, 0.35)) + fill([[0, 62], [-20, 80], [30, 92], [-50, 104], [10, 112]].map(([a, c], i) => ell(G.x + a, hz + c, 20 + i * 3, 6 + i, i)).join(""), M.stoneL, 0.55);
  const gp = (x) => shp(rc(x - 11, hz - 30, x + 11, hz + 56, x, 1), wl, fill(rc(x - 10, hz - 30, x - 4, hz + 56, 2, 1), M.wallL, 0.8), W2, 4) + fill(ell(x, hz - 36, 12, 10), M.wallL) + inkd(ell(x, hz - 36, 12, 10), W3); let bars = ""; const gx = G.x - 38, gw = open ? 26 : 76, sk = open ? 24 : 0; for (let i = 0; i <= 5; i++) { const u = i / 5; bars += `M${f(gx + gw * u)},${f(hz - 22 + sk * u - 8 * Math.sin(Math.PI * u))}V${f(hz + 50 + sk * u)}`; } for (const q of [-8, 36]) bars += `M${gx},${hz + q}L${gx + gw},${hz + q + sk}`; g += line(bars, mix(M.iron, E.ink, 0.6), 6) + line(bars, M.ironL, 1.6, 0.6) + gp(G.x - 50) + gp(G.x + 50);
  g += UG.blades(x0, x1, y1 + 8, 46, 34, 5, [M.grassD, M.grassL, M.grass], 0.06 * st.wind * Math.sin(t * 1.4)) ;
  let gl = (st.out ? `<g>${st.out}</g>` : "") + fill(leafD(x0 - 8, y1 + 8, -1.0, 90, 24) + leafD(x0 + 12, y1 + 12, -1.7, 100, 22) + leafD(x1 + 4, y1 + 10, -2.2, 96, 24), mix(M.yewD, E.ink, 0.35));
  gl += fill(poly([[x0 + 20, y0 - 5], [x0 + 74, y0 - 5], [x0 - 4, y0 + 160], [x0 - 4, y0 + 70]]) + poly([[x1 - 40, y0 + 200], [x1 - 14, y0 + 200], [x1 - 100, y1], [x1 - 140, y1]]), "#dfe8ff", 0.1) + disc(F.x + 4, y0 + 66, 34, 0.35 * l, 3);
  if (open) gl += wetMarks(w.x + 4, 846, t);
  const jamb = rc(x0 - 26, y0 - 26, x1 + 26, y1 + 26, 9, 2); b += fill(rc(x0 - 20, y0 + 4, x1 + 44, y1 + 50, 9, 2), E.ink, 0.28) + shp(jamb, P.wframe, fill(rc(x0 - 24, y0 - 24, x1 + 24, y0 - 12, 3, 1), P.wframeL, 0.8) + fill(rc(x1 + 10, y0 - 26, x1 + 30, y1 + 26, 3, 1), P.wframeD, 0.8), W1, 4) + clipTo(pane, g + gl) + inkd(pane, W2 + 1, 5);
  const br = (d, li) => fill(d, P.wframe) + fill(li, P.wframeL) + inkd(d, W2, 6), cx = w.x - 74, cx2 = w.x + 74, cy = 690; b += [cx, cx2].map((x) => br(rc(x - 7, y0 - 4, x + 7, y1 + 4, 8, 1), rc(x - 6, y0, x - 2, y1, 8, 1))).join("") + br(rc(x0 - 4, cy - 7, x1 + 4, cy + 7, 7, 1), rc(x0, cy - 6, x1, cy - 2, 7, 1));
  b += shp(rc(x0 - 52, y1 + 22, x1 + 52, y1 + 52, 12, 2), P.wframe, fill(rc(x0 - 52, y1 + 22, x1 + 52, y1 + 30, 12, 1), P.wframeL, 0.9), W1, 5) + doll(x0 + 22, y1 + 24, 104, -0.12) + pot(x1 - 34, y1 + 24, 0.62, t, st.wind);
  // curtains tied back, on a rod
  const cl = (s) => { const X = (a, q) => w.x + s * lerp(lerp(118, 100, q), lerp(262, 252, q), a), pull = (q) => Math.exp(-(((q - 0.72) / 0.2) ** 2)); return curtain((a, q) => [w.x + s * (lerp(122 + 74 * ss(0.2, 0.75, q), 262 - 6 * q, a) + (0) * X(a, q)) + s * 10 * pull(q) * (1 - a), lerp(y0 - 58, y1 + 92, q)], 2, t, st.wind * 0.7, 21 + s, { k: 0.66, steps: 11 }); };
  b += cl(-1) + cl(1) + [-1, 1].map((s) => shp(sm([[w.x + s * 190, 856], [w.x + s * 230, 868], [w.x + s * 268, 852], [w.x + s * 268, 876], [w.x + s * 230, 892], [w.x + s * 188, 878]], true, 0.6), P.qgold, "", W2, 3)).join("") + line(`M${w.x - 292},${y0 - 62}H${w.x + 292}`, E.ink, 21) + line(`M${w.x - 292},${y0 - 64}H${w.x + 292}`, P.beamL, 11) + [-296, 296].map((q) => shp(ell(w.x + q, y0 - 63, 17, 17), P.beamL, "", W2, 3)).join("");
  b += lamp(F.x, F.y, 1, t, l, { hang: 120 });
  // ---- the table
  const ty = V.table, A = [[-95, ty + 6], [1175, ty + 2]], fy = ty + 196; let c = fill(rc(-95, ty + 300, 1175, 2015, 2, 0), E.ink, 0) + [190, 890].map((x) => shp(quad([[x - 34, fy], [x + 34, fy], [x + 26, 1840], [x - 26, 1840]], x, 2), P.table, fill(rc(x + 6, fy, x + 40, 1840, 3, 1), P.tableD, 0.9) + grainAlong([x, fy + 100], [x, 1830], 40, 6, x, P.tableD, 3, 0.9), W1, 4)).join("");
  const drop = [[-95, fy - 6], [1175, fy - 6], [1175, fy + 128], ...Array.from({ length: 13 }, (_, i) => [1110 - i * 95, fy + 132 + (i % 2 ? 13 : -8) + 2.4 * st.wind * Math.sin(t + i)]), [-95, fy + 128]], dd = sm(drop, true, 0.4); let ck = "", cz = ""; for (let i = -1; i < 14; i++) { const x = i * 92 - 30; ck += poly([[x, fy], [x + 46, fy], [x + 46, fy + 44], [x, fy + 44]]) + poly([[x + 46, fy + 44], [x + 92, fy + 44], [x + 92, fy + 88], [x + 46, fy + 88]]); cz += ell(x + 46, fy + 112, 9, 9, i, 0.05, 7); }
  c += `<path d="${poly([[150, fy + 130], [930, fy + 130], [860, 1840], [240, 1840]])}" fill="${E.ink}" opacity=".3"/>` + shp(dd, mix(mix(P.jug, P.plateD, 0.6), P.plasterD, 0.32), fill(ck, P.qblue, 0.62) + fill(cz, P.qred, 0.8) + Array.from({ length: 7 }, (_, i) => fill(poly([[i * 190 - 40, fy], [i * 190 - 8, fy], [i * 190 + 16, fy + 170], [i * 190 - 44, fy + 170]]), E.ink, 0.13)).join(""), W1, 5);
  const tp = sm([A[0], [540, ty - 4], A[1], [1175, fy], [540, fy + 5], [-95, fy]], true, 0.12); let tl = ""; for (let i = -9; i < 10; i++) tl += `M${540 + i * 92},${ty}L${540 + i * 128},${fy}`; c += shp(tp, mix(P.jug, P.plasterL, 0.34), line(tl, P.qblue, 9, 0.2) + line(`M-95,${ty + 34}H1175M-95,${ty + 84}H1175M-95,${ty + 144}H1175`, P.qblue, 9, 0.2) + fill(poly([[-95, fy - 14], [1175, fy - 14], [1175, fy + 9], [-95, fy + 9]]), P.plateD, 0.8) + glow(540, ty + 60, 640, WARM, 0.42 * l, 0.3) + disc(540, ty + 90, 380, 0.16 * l, 9, 0.24) + weave(tp, 0.1), W1, 6);
  const bT = { x: 312, y: ty + 72 }, bN = { x: 778, y: ty + 78 }, br0 = { x: 536, y: ty + 74 }; c += loaf(br0.x, br0.y, 190, st.bread) + (st.oneBowl ? "" : bowl(bT.x, bT.y, 196, 3)) + bowl(bN.x, bN.y, 176, 5) + (st.oneBowl ? "" : steam(bT.x, bT.y - 6, 190, t, 0.5 * (0.4 + 0.6 * l))) + steam(bN.x, bN.y - 6, 170, t + 1.7, 0.5 * (0.4 + 0.6 * l));
  const mug = (x, y) => fill(ell(x + 10, y + 2, 44, 12), E.ink, 0.3) + `<g transform="translate(${x} ${y})">${cup(0, 0)}</g>`; c += (st.oneBowl ? "" : mug(120, ty + 136)) + mug(940, ty + 144);
  c = `<g>${c}</g>`;
  return { back: b, mid: "", front: c, over: glow(F.x, F.y + 40, 1000 * (1 + fk), WARM, 0.13 * l), at: { ...V, bowlT: bT, bowlN: bN, bread: { x: br0.x + 150, y: br0.y - 8 }, flame: F, panes: { x0, y0, x1, y1 }, gate: { x: G.x, y: hz + 10 }, light: { ...F, warm: l > 0.3 } } };
}
function pot(x, y, s, t, wind) { return twig(x, y - 40 * s, 170 * s, 0.05, 4, P.qgreen, P.qgreen, 5, t, wind) + twig(x - 10 * s, y - 40 * s, 130 * s, -0.5, 3, P.qgreen, P.qgreen, 8, t, wind) + rose(x + 4 * s, y - 190 * s, 26 * s, 3) + rose(x - 58 * s, y - 140 * s, 22 * s, 6) + shp(sm([[x - 42 * s, y - 62 * s], [x + 42 * s, y - 62 * s], [x + 30 * s, y], [x - 30 * s, y]], true, 0.2), P.bread, fill(rc(x - 46 * s, y - 66 * s, x + 46 * s, y - 44 * s, 3, 1), P.beamL) + fill(rc(x + 10 * s, y - 60 * s, x + 46 * s, y + 4, 3, 1), P.beamD, 0.5), W2, 4); }
// night 3: a wet hand was on the pane; it runs down
function wetMarks(x, y, t) {
  const c = "#cfe6f4", hand = sm([[-16, 46], [-26, 20], [-48, -4], [-60, -34], [-48, -42], [-28, -18], [-27, -34], [-32, -104], [-24, -124], [-13, -108], [-7, -46], [-5, -122], [5, -142], [14, -120], [14, -44], [23, -96], [34, -108], [38, -88], [33, -20], [28, 22], [18, 52], [0, 58]].map(([a, b]) => [x + a, y + b]), true, 0.55); let dr = "", hd = ""; for (const [a, b, L, s] of [[-14, 40, 128, 0.2], [8, 44, 74, 0.55], [22, 30, 158, 0.8], [-46, -14, 60, 0.4]]) { const e = L * (0.72 + 0.28 * ((t * 0.12 + s) % 1)); dr += UG.taper([[x + a, y + b], [x + a + 2, y + b + e * 0.5], [x + a - 1, y + b + e]], 7, 4, 0, a); hd += ell(x + a - 1, y + b + e, 3.6, 6, a, 0.05, 8); }
  return fill(hand, c, 0.34) + fill(sm([[x - 24, y + 20], [x + 26, y + 10], [x + 30, y + 74], [x + 8, y + 112], [x - 20, y + 86]], true, 0.6), c, 0.2) + line(hand, c, 2.4, 0.5) + fill(dr, c, 0.55) + fill(hd, "#f2fbff", 0.9) + line([[-10, -10], [12, 10], [2, -60], [28, -50]].map(([a, b]) => dotD(x + a, y + b)).join(""), P.dirt ?? M.dirt, 6, 0.75);
}

// ---------------------------------------------------------------- LIPS (24B): the dark room behind his mouth, big, soft, low contrast
function lips(t, st) {
  const V = UP.VIEWS.LIPS.at, c = st.candle, L = { x: 40, y: 1750 }, fk = 0.02 * flick(t) * c, m = { x: 800, y: 210, r: 128 };
  let b = plaster(-95, -95, 1175, 1300, 91, mix(P.plasterD, M.night, 0.2)) + windowSide(610, -130, 1060, 470, t, st, { cx: 836, cy: 262, jamb: 84, moon: m, outside: bush(700, 480, 1.25, 3, t, st.wind) + bush(980, 486, 1.15, 9, t, st.wind) });
  b += curtain((a, q) => [lerp(lerp(150, 110, q), lerp(520, 400, q), a), lerp(-95, 640, q)], 2, t, st.wind, 5, { k: 1.35, steps: 8 });
  const rim = [[-95, 760], [120, 690], [330, 640], [560, 620], [790, 640], [990, 700], [1175, 790]]; b += shp(sm(rim.concat([[1175, 2015], [-95, 2015]]), true, 0.25), P.bedwoodD, fill(sm(rim.concat(rim.map(([x, y]) => [x, y + 52]).reverse()), true, 0.3), P.bedwoodL) + ornament(812, 850, 1.5) + grainAlong([-60, 1000], [1140, 1000], 420, 10, 9, mix(P.bedwoodD, E.ink, 0.4), 4, 0.7), W1, 4) + inkd(sm(rim.map(([x, y]) => [x, y + 54]), false), W2);
  b += pillow([[560, 1240], [700, 1150], [940, 1090], [1120, 1100], [1190, 1200], [1200, 2015], [500, 2015]], 24, { cool: 0.42, strip: [[850, 1900, 800, 1150], [1040, 1900, 1000, 1110]], k: 1.4, creases: [[0.12, 0.2, 0.22, 0.34], [0.2, 0.12, 0.26, 0.24]] });
  b += `<path d="${rc(-95, -95, 1175, 2015, 1, 0)}" fill="${mix(P.plasterD, M.night, 0.6)}" opacity=".46"/>` + dusk(420, 1250, 380, 1350, "#5c50a4", 0.62) + moonPatch(quad([[600, 1120], [830, 1090], [700, 1560], [470, 1600]], 8, 5), 0.1 + 0.08 * (1 - c)) + warmth(L.x + 60, L.y - 200, 1150 * (1 + fk), 0.55 * c) + disc(L.x, L.y - 60, 430, 0.12 * c, 5);
  return { back: b, mid: "", front: "", over: glow(L.x, L.y - 150, 1000 * (1 + fk), WARM, 0.14 * c), at: { ...V, light: { ...(c > 0.3 ? L : { x: m.x, y: m.y }), warm: c > 0.3 } } };
}

// ---------------------------------------------------------------- BEND (24C): from his side of the bed; the head end is on the left
const BN_MAP = gridMap([0, 0.12, 0.18, 0.24, 0.3, 0.36, 0.42], [-0.02, 0.15, 0.4, 0.7], [
  [[566, 1740], [580, 1560], [592, 1452], [612, 1352], [640, 1268], [664, 1222], [690, 1204]],
  [[742, 1756], [752, 1570], [760, 1446], [772, 1330], [790, 1232], [806, 1180], [826, 1158]],
  [[1010, 1762], [1014, 1580], [1016, 1452], [1022, 1336], [1032, 1244], [1040, 1196], [1052, 1176]],
  [[1330, 1766], [1330, 1590], [1330, 1470], [1330, 1366], [1330, 1290], [1330, 1246], [1330, 1228]]]);
function bend(t, st) {
  const V = UP.VIEWS.BEND.at, c = st.candle, fk = 0.02 * flick(t) * c, m = { x: 352, y: 246, r: 92 }, fl = { x: V.candle.x, y: V.candle.y - V.candle.h * 0.36 };
  let b = plaster(-95, -95, 1175, 1500, 95, mix(P.plasterD, M.night, 0.22)) + beam([-90, 30], [1170, 10], 84, 96, { side: 1 }) + beam([1010, 40], [1026, 1400], 60, 97, { side: -1 });
  b += dusk(420, 900, 450, 1400, "#5c56a4", 0.5) + windowSide(182, 96, 566, 640, t, st, { cx: 374, cy: 340, jamb: 50, r: 48, moon: m, outside: bush(250, 650, 1, 3, t, st.wind) + bush(500, 652, 0.95, 9, t, st.wind) });
  b += curtain((a, q) => [lerp(lerp(604, 628, q), lerp(832, 792, q), a), lerp(60, 742, q)], 2, t, st.wind, 9, { k: 0.95 });
  // far side of the bed: mattress and the far pillow, head board seen from its end at the left
  b += shp(quad([[-95, 1270], [1175, 1270], [1175, 1700], [-95, 1700]], 5, 3), mix(P.pillow, P.pillowD, 0.55), fill(rc(-95, 1420, 1175, 1700, 2, 1), P.pillowD, 0.7) + line(Array.from({ length: 12 }, (_, i) => `M${-60 + i * 104},1440q8,120 0,250`).join(""), P.pillowPat, 7, 0.5), W1, 4);
  b += pillow([[60, 1130], [150, 1064], [340, 1050], [520, 1070], [610, 1130], [590, 1210], [300, 1250], [80, 1230]], 30, { cool: 0.5 }) + pillow([[-10, 1230], [50, 1180], [200, 1196], [400, 1210], [560, 1196], [618, 1240], [628, 1330], [560, 1400], [300, 1424], [60, 1410], [-20, 1350]], 31, { vines: [[86, 1390, 70, 1220]], creases: [[0.5, 0.2, 0.42, 0.5], [0.78, 0.2, 0.7, 0.45], [0.9, 0.7, 0.76, 0.6]], k: 1.15 });
  b += shp(quad([[-95, 1690], [1175, 1690], [1175, 1770], [-95, 1770]], 6, 2), P.bedwood, fill(rc(-95, 1692, 1175, 1712, 2, 1), P.bedwoodL) + grainAlong([-80, 1740], [1160, 1740], 40, 14, 7, P.bedwoodD, 3, 0.9), W1, 5) + fill(rc(-95, 1774, 1175, 2015, 3, 0), mix(P.floorD, E.ink, 0.5)) + inkd("M-95,1772H1175", W1);
  b += post(20, 900, 58, -36, 76, 2015);
  b += moonPatch(quad([[470, 1060], [900, 1060], [760, 1430], [300, 1430]], 8, 5), 0.12 + 0.1 * (1 - c)) + warmth(fl.x, fl.y, 980 * (1 + fk), 0.72 * c) + disc(fl.x, fl.y, 330 * (1 + fk), 0.13 * c, 7);
  // his body under the quilt, the near side hangs down
  const map = (u, v) => BN_MAP(u, v), od = sm(edgeOf(map, 0, -0.02, 0.42, 0.7), true, 0.5), U = (p) => uvD(map, p); let q = fill(od, P.qplum) + quilt(map, { lw: 5.4, box: [440, 1100, 1175, 1800] });
  q += fill(U([[0, -0.02], [0.17, -0.02], [0.175, 0.2], [0.17, 0.45], [0.175, 0.7], [0, 0.7]]), E.ink, 0.27) + fill(U([[0.3, 0], [0.37, 0], [0.38, 0.3], [0.37, 0.6], [0.31, 0.6], [0.32, 0.3]]), "#ffe2b0", 0.12);
  for (const [p, w] of [[[[0.16, 0.06], [0.09, 0.08], [0.02, 0.07]], 8], [[[0.17, 0.22], [0.1, 0.24], [0.01, 0.235]], 9], [[[0.165, 0.36], [0.1, 0.35], [0.03, 0.365]], 7], [[[0.36, 0.2], [0.28, 0.22], [0.22, 0.2]], 6]]) q += fill(taper(map, p, w), E.ink, 0.6);
  q += dusk(fl.x + 200, fl.y + 160, 420, 1150, VIO, 0.5 * c) + warmth(fl.x + 100, fl.y + 60, 900 * (1 + fk), 0.6 * c) + moonPatch(quad([[760, 1150], [980, 1150], [900, 1440], [660, 1440]], 9, 5), 0.1 + 0.1 * (1 - c));
  const foot = V.candle.y + V.candle.h / 2;
  return { back: b, mid: clipTo(od, q + weave(od)) + inkd(od, W1, 6), front: stool(V.candle.x - 20, foot + 12, 262, 50, 74), over: glow(fl.x, fl.y, 900 * (1 + fk), WARM, 0.16 * c), at: { ...V, candleFoot: { x: V.candle.x, y: foot + 6 }, pillow: { x: 330, y: 1230 }, light: { ...(c > 0.3 ? fl : { x: m.x, y: m.y }), warm: c > 0.3 } } };
}

// ---------------------------------------------------------------- NELLFACE (26): what is behind Nell
function nellface(t, st) {
  const l = st.lantern, L = { x: 1010, y: 1420 }, fk = 0.02 * flick(t) * l, V = UP.VIEWS.NELLFACE.at;
  let b = plaster(-95, -95, 1175, 1500, 101, mix(P.plaster, P.plasterD, 0.35)) + beam([-90, 24], [1170, 40], 96, 102, { side: 1 }) + beam([1042, 60], [1050, 1500], 66, 103, { side: -1 });
  b += windowSide(-110, 150, 250, 610, t, st, { cx: 84, cy: 372, jamb: 30, r: 44, outside: bush(40, 620, 0.95, 3, t, st.wind) + bush(214, 622, 0.9, 9, t, st.wind) });
  b += curtain((a, q) => [lerp(lerp(262, 268, q), lerp(452, 396, q), a), lerp(76, 760, q)], 2, t, st.wind, 9, { k: 0.85 });
  b += fill(poly([[720, 470], [1010, 470], [1000, 520], [740, 520]]), E.ink, 0.28) + beam([700, 446], [1020, 446], 34, 104, { side: 1 }) + doll(800, 426, 172, 0.09) + jug(940, 428, 0.86, t, st.wind);
  // the painted chest behind her, roses on it
  const ch = quad([[-95, 1010], [1175, 1010], [1175, 1700], [-95, 1700]], 7, 2); let hr = ""; for (const x of [90, 990]) { hr += `M${x},1330c-90,-64 -76,-138 -34,-138q26,0 34,32q8,-32 34,-32c42,0 56,74 -34,138z`; }
  b += shp(ch, P.chest, fill(rc(-95, 1010, 1175, 1042, 3, 1), P.bedwoodL, 0.9) + fill(rc(-95, 1088, 1175, 1150, 3, 1), P.jug, 0.95) + line(sm(Array.from({ length: 27 }, (_, i) => [-100 + i * 50, i % 2 ? 1104 : 1134]), false), P.chestPat, 6) + line(Array.from({ length: 13 }, (_, i) => dotD(-52 + i * 100, 1106)).join(""), P.qred, 13) + line([190, 890].map((x) => `M${x},1156V1700`).join(""), E.ink, W2) + fill(hr, mix(P.qplum, P.rugPat, 0.35)) + fill([90, 990].flatMap((x) => [-1, 1].flatMap((q) => [0, 1, 2].map((i) => leafD(x + q * 6, 1372 + i * 40, q > 0 ? -0.6 : -2.54, 52, 14)))).join(""), P.chestPat) + line([90, 990].map((x) => `M${x},1336V1500`).join(""), P.chestPat, 6) + grainAlong([-80, 1400], [1160, 1400], 460, 14, 8, P.chestD, 4, 0.8), W1, 5);
  b += fill(rc(-95, 1696, 1175, 2015, 3, 0), mix(P.floor, P.qplum, 0.3)) + line("M160,1700L60,2015M400,1700L350,2015M660,1700L690,2015M920,1700L1010,2015", E.ink, W2) + fill(rc(-95, 1696, 1175, 1730, 3, 1), E.ink, 0.45) + inkd("M-95,1700H1175", W1);
  b += twig(172, 1016, 190, -0.5, 4, P.qgreen, P.qgreen, 4, t, st.wind) + twig(120, 1016, 170, 0.2, 4, P.qgreen, P.qgreen, 7, t, st.wind) + rose(110, 880, 40, 3) + rose(196, 930, 32, 6) + rose(60, 960, 30, 8) + twig(940, 1016, 200, 0.4, 4, P.qgreen, P.qgreen, 5, t, st.wind) + rose(1000, 872, 38, 5) + rose(924, 930, 30, 2);
  b += `<path d="${rc(-95, -95, 1175, 2015, 1, 0)}" fill="${P.plasterD}" opacity=".2"/>` + dusk(760, 1150, 420, 1450, "#5a4a9c", 0.4 + 0.3 * l) + warmth(L.x - 60, L.y - 180, 1150 * (1 + fk), 0.42 * l) + disc(L.x + 30, L.y - 100, 450 * (1 + fk), 0.1 * l, 6);
  return { back: b, mid: "", front: "", over: glow(L.x, L.y - 60, 1050 * (1 + fk), WARM, 0.16 * l), at: { ...V, light: { ...L, warm: l > 0.3 } } };
}

// ---------------------------------------------------------------- HANDS (27): the quilt of BEDTOP under their hands, 5.6 x as big
const HZ = 5.6, HD0 = topMap(0, true), HD_MAP = (u, v) => { const p = HD0(u, v), a = UP.VIEWS.BEDTOP.at.hands, h = UP.VIEWS.HANDS.at.hands; return [h.x + (p[0] - a.x) * HZ, h.y + (p[1] - a.y) * HZ]; };
function hands(t, st) {
  const V = UP.VIEWS.HANDS.at, H = V.hands, l = st.lantern, L = { x: 1210, y: 420 }, fk = 0.02 * flick(t) * l, d = st.dent, inv = (x, y) => [UP.VIEWS.BEDTOP.at.hands.x + (x - H.x) / HZ, UP.VIEWS.BEDTOP.at.hands.y + (y - H.y) / HZ];
  // the hands weigh on the cloth: seams bow in toward them
  const map = (u, v) => { const p = HD_MAP(u, v), dx = p[0] - H.x, dy = p[1] - H.y - 30, g = Math.exp(-((dx / 430) ** 2) - ((dy / 330) ** 2)); return [p[0] - dx * 0.13 * g * d + 5 * Math.sin(p[1] / 90), p[1] - dy * 0.13 * g * d + 5 * Math.sin(p[0] / 110)]; };
  const hem = Array.from({ length: 41 }, (_, i) => map(0.3 + i * 0.0125, 0)), nightC = mix(P.gown ?? M.gown, P.pillowD, 0.35); let b = fill(rc(-95, -95, 1175, 2015, 1, 0), nightC) + line("M300,-95q-30,90 20,190M700,-95q40,90 -6,200", P.pillowD, 9, 0.8);
  let q = quilt(map, { lw: 7, big: true, box: [-95, -95, 1175, 2015] });
  // quilting: rows of tiny running stitches follow the cloth, and every patch puffs up a little
  const uv = (x, y) => { let u = 0.55, v = 0.3; for (let i = 0; i < 8; i++) { const p = map(u, v); u += (x - p[0]) / (786 * HZ); v += (y - p[1]) / (722 * HZ); } return [u, v]; }; let sh = ""; for (const r of Q) { const [u0, v0, u1, v1] = r.map((z) => z / 100), a = map(u0, v0), c = map(u1, v1); if (c[0] < -95 || a[0] > 1175 || c[1] < -95 || a[1] > 2015 || u1 - u0 > 0.6) continue; const i = 0.008, j = 0.009; sh += uvD(map, [[u0, v1], [lerp(u0, u1, 0.5), v1], [u1, v1], [u1, lerp(v0, v1, 0.5)], [u1, v0], [u1 - i * 1.6, lerp(v0, v1, 0.4)], [u1 - i * 2, v1 - j * 2], [lerp(u0, u1, 0.45), v1 - j * 1.7]], true, 0.35); }
  q += fill(sh, E.ink, 0.2);
  // folds that run out from under the hands
  for (const [a, r0, r1, w] of [[-2.65, 330, 620, 17], [-2.1, 270, 560, 13], [-0.95, 290, 600, 15], [-0.35, 350, 640, 14], [0.42, 350, 660, 17], [1.15, 260, 640, 16], [1.75, 250, 560, 12], [2.5, 340, 700, 17]]) { const P1 = (r, da) => [H.x + Math.cos(a + da) * r, H.y + 20 + Math.sin(a + da) * r * 0.92], p = [P1(r0, 0), P1((r0 + r1) / 2, 0.09), P1(r1, 0.05)], pp = p.map(([x, y]) => [x + 22, y + 14]); q += fill(UG.taper([p[0], [(p[0][0] + p[1][0]) / 2 + 3, (p[0][1] + p[1][1]) / 2], p[1], [(p[2][0] + p[1][0]) / 2, (p[2][1] + p[1][1]) / 2], p[2]], 2, 1, w * 0.8, 2), E.ink, 0.42 * d) + fill(sm([p[0], p[1], p[2], [pp[1][0] + 26, pp[1][1] + 18], pp[0]], true, 0.7), E.ink, 0.2 * d) + line(sm([P1(r0 + 10, -0.055), P1((r0 + r1) / 2, 0.03), P1(r1 - 40, 0.0)], false), "#ffe8c0", 6, 0.28 * d); }
  q += fill(ell(H.x - 24, H.y + 40, 350, 200, 6, 0.05, 16), E.ink, 0.17 * d) + fill(ell(H.x - 14, H.y + 34, 300, 160, 8, 0.05, 16), E.ink, 0.22 * d);
  q += dusk(H.x + 180, H.y - 160, 430, 1320, "#6a54a4", 0.35 + 0.35 * l) + warmth(L.x - 200, L.y + 240, 1300 * (1 + fk), 0.4 * l) + disc(L.x - 60, L.y + 100, 620 * (1 + fk), 0.09 * l, 5);
  const od = sm([...hem, [1400, hem[40][1]], [1400, 2300], [-300, 2300], [-300, hem[0][1]]], true, 0.2); b += clipTo(od, q + weave(od, 0.2)) + inkd(sm(hem, false), W1, 5);
  return { back: b, mid: "", front: "", over: glow(L.x, L.y + 100, 1200 * (1 + fk), WARM, 0.14 * l), at: { ...V, light: { ...L, warm: l > 0.3 } } };
}

// ---------------------------------------------------------------- the one door
const LAMP_VIEWS = new Set(["DOOR", "BOARDS", "SUPPER"]), LANT = new Set(["NELLFACE", "HANDS"]);
const DRAW = { DOOR: door, BOARDS: boards, SUPPER: supper, BEDSIDE: bedside, LIPS: lips, BEND: bend, NELLFACE: nellface, HANDS: hands, BEDTOP: bedtop };
export function home(view, t = 0, o = {}) {
  if (!DRAW[view]) throw new Error(`cottage: no view "${view}" (have ${Object.keys(DRAW).join(", ")})`);
  const lanternOn = LANT.has(view) || (view === "BEDTOP" && (o.lantern != null || (o.candle == null && UG.threat() > 0.72)));
  const st = { bolt: 1, bump: 0, lamp: 1, drop: 0, knock: 0, night: 1, out: "", bread: 1, people: "tom", sinkR: 0, earth: 0, steps: 0, strand: 0, candle: 1, lantern: 1, knees: 1, dent: 1, wind: 1, ...o, lanternOn };
  for (const k of ["bolt", "bump", "drop", "knock", "sinkR", "earth", "strand", "candle", "lantern", "knees", "dent"]) st[k] = clamp(st[k]);
  const lit = LAMP_VIEWS.has(view) ? st.lamp : lanternOn ? st.lantern : st.candle;
  P = palette(1 - clamp(lit));
  const r = DRAW[view](t, st); P = M;
  return { back: pack(r.back), mid: pack(r.mid), front: pack(r.front), over: pack(r.over), at: r.at };
}
export const VIEWS = () => Object.keys(DRAW);
export function quiltAt(view, u, v, st = {}) { const m = { BEDSIDE: BS_MAP, BEDTOP: topMap(st.sinkR ?? 0, st.people === "two"), BEND: BN_MAP, HANDS: HD_MAP }[view]; if (!m) throw new Error(`cottage: no quilt in "${view}"`); return m(u, v); }
