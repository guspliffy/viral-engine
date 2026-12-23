// The wife who never eats: THE PLAN of the farmhouse room in cm, its views and who is where. R1 (Opus 5.6), 22 Dec 2026. Solved to the screen targets of briefs/COMMON.md.
// ============================== USAGE ==============================
//   import * as TP from "./legend-tm-plan.mjs";
//   TP.camera(view, over)         { project([x, y, h]) -> { x, y, s (px per cm), z }, poly(P3), depth(P), F, C, v }. over = any VIEWS key (C, F, cx, cy, yaw, pitch).
//   TP.push(view, z, [px, py])    -> over: a push about a screen point (1.04 = 4 % closer). Give the SAME over to room() and headAt(): room and people stay one solid picture.
//   TP.headAt(view, who, over)    who = "him" | "her" -> { x, y, k } screen px of the head centre, k = px per HIS / HER OWN head height (chin to crown = k), floor { x, y } = the floor right below, s = px per cm there. null = not staged in that view.
//   TP.place(view, [x, y, h], over) -> { x, y, k (px per CM), tilt (sine of how far we look down on it), ang (deg, the way "up" leans) }: spread it straight into a prop of legend-tm-props.mjs.
//   TP.inv(view, [X, Y], s)       -> the plan point that lands on screen px X, Y at s px per cm (to stage something new).      TP.setOf(view, last) -> the furniture of that view (SET + its own overrides; last = the roles-swapped BEAM of shot 38, people there: headAt(view, who, over, "last")).
// UNITS cm: x east (screen right in the views that look north), y south (toward the camera), h up from the floor. Heads: wife 22 cm, husband 24.2 cm, neighbour 21 cm.
// THE ROOM x 0..340, north wall y 0 (from the left: paper door on the blue night, POST, earth wall with shelf, the big tub leaning on it). Thatch slopes up to a ridge over y 230. East wall: the lane door (seen only in EMPTY).
//   Sunken HEARTH in the middle, they kneel at its north edge, he west, she east. The money BEAM runs west-east right above them.
// A film room, not a survey: beam height, eave, tub and shelf are set PER VIEW (VIEWS[v].set), as the keys cheat them; inside one view everything is solid. All views have pitch 0 (verticals stay vertical) but TOP and DOWN.
import { camera as cam3 } from "./legend-kuchi-world.mjs";
export const HH = { her: 22, him: 24.2, granny: 21 };
export const SET = {
  eave: 177, ridgeY: 230, slope: 0.86, x0: 0, x1: 340, y1: 460,
  door: { x0: 40, x1: 128, h: 148 }, post: { x: 133, y: 5, r: 6.5 }, post2: { x: 283, y: 5, r: 6.5 }, lane: { y0: 22, y1: 122, h: 158 },
  beam: { y: 222, h: 238, r: 8 }, box: { x: 150 }, lash: [141, 219], shelf: { x0: 212, x1: 292, h: 128, d: 17 }, tub: { x: 238, y: 26, r: 62 },
  pit: { x0: 130, x1: 190, y0: 230, y1: 282 }, pot: [160, 254, 17], barrel: { p: [216, 224, 0], r: 15.5, h: 34 }, cask: null, big: null, hole: null, bowl: null, mat: { x0: 108, x1: 214, y0: 150, y1: 226 },
  board: { a: [214, 156], b: [190, 296], w: 21 }, fish: { p: [214, 120, 200], n: 4 },
};
export const VIEWS = {
  BEAM: { C: [181, 457, 75], yaw: -90, pitch: 0, F: 2622, cx: 540, cy: 915, shots: "1, 7, 23A, 24, 38", what: "the hero, frame 0 and last frame: the big round beam across the top, she kneels under it, hearth left front, rice barrel right, night door left, tub right",
    people: { him: [606, 485, 285], her: [398, 1175, 250] }, last: { him: [351, 1230, 270], her: [606, 485, 265] },
    lastSet: { box: null, pit: { x0: 162, x1: 216, y0: 238, y1: 288 }, pot: [189, 258, 5], barrel: null, cask: { p: [252, 70, 0], r: 19, h: 46 }, board: { a: [228, 176], b: [286, 196], w: 19 }, fish: { p: [184, 150, 99], n: 3, L: 23, back: true } },
    set: { eave: 113, door: { x0: 82, x1: 133, h: 101 }, post: { x: 139, y: 5, r: 5.6 }, beam: { y: 233, h: 106, r: 8.1 }, box: { x: 203.5 }, lash: [141, 219], shelf: { x0: 230, x1: 292, h: 91, d: 15 }, tub: { x: 281, y: 26, r: 53 }, pit: { x0: 132, x1: 184, y0: 236, y1: 292 }, pot: [143, 240, 6], fish: { p: [216.5, 232, 143], n: 4 }, board: { a: [212, 238], b: [246, 262], w: 19 } } },
  NOSE: { C: [168, 322, 255], yaw: -90, pitch: 0, F: 2314, cx: 540, cy: 900, shots: "2A, 5, 6, 23C", what: "on the beam, close: his face over the log, money box left, dried fish right, dark thatch behind, the gold of the fire far below",
    people: { him: [600, 930, 560] }, set: { pot: null, beam: { y: 227, h: 237.6, r: 8 }, box: { x: 155 }, lash: [139, 200], fish: { p: [184.4, 236, 269], n: 4 } } },
  TOP: { solve: { P: [172, 222, 88], at: [540, 1050], s: 21.3 }, yaw: 0, pitch: 64, F: 2130, cx: 540, cy: 960, shots: "2B, 3", what: "steeply down on her crown: mat, planks, hearth and barrel round her",
    people: { her: [540, 1500, 330] }, set: { beam: null, barrel: { p: [216, 176, 0], r: 15.5, h: 34 }, board: null, mat: { x0: 116, x1: 226, y0: 176, y1: 243 }, pit: { x0: 118, x1: 184, y0: 246, y1: 304 }, pot: [156, 284, 7] } },
  POST: { C: [165, 440, 71], yaw: -90, pitch: 0, F: 1900, cx: 540, cy: 1431, shots: "4", what: "the square post from floor to beam, the glowing wall behind it, the beam high up with room for his small face",
    people: { her: [300, 1500, 170], him: [700, 540, 150] }, set: { eave: 212, beam: { y: 143, h: 197, r: 10 }, box: { x: 196 }, lash: [110, 214], big: { x: 165, y: 203, w: 25 }, post: { x: 96, y: 5, r: 7 }, door: { x0: 30, x1: 90, h: 158 }, shelf: null, tub: { x: 268, y: 26, r: 62 }, barrel: null, pit: null, pot: null, board: null, fish: null, mat: { x0: 70, x1: 168, y0: 130, y1: 236 } } },
  HATCH: { solve: { P: [214, 222, 262], at: [560, 950], s: 12.4 }, yaw: -28, pitch: 0, F: 1500, cx: 540, cy: 860, shots: "8", what: "up in the thatch: the beam runs from the lower left to the right, the smoke hole with the moon behind him, the money box in front",
    people: { him: [560, 950, 300] }, set: { pot: null, hole: { at: [800, 900], w: 420 }, box: { at: [260, 1150] }, lash: [172, 262], x1: 322, fish: null } },
  HEARTH: { C: [163, 458, 60], yaw: -90, pitch: 0, F: 2568, cx: 540, cy: 858, shots: "10B, 11A, 13, 14, 18", what: "the dinner two-shot: he left, she right, sunken hearth with the pot in front, tub behind her, night door left, the long empty board at her side",
    people: { him: [245, 885, 245], her: [650, 865, 235] }, set: { beam: { y: 91, h: 154, r: 8.5 }, box: { x: 221 }, lash: [99, 176, 246], post: { x: 121, y: 5, r: 6 }, door: { x0: 40, x1: 115, h: 146 }, shelf: { x0: 224, x1: 292, h: 127, d: 16 }, tub: { x: 238, y: 26, r: 60 }, cask: { p: [146, 28, 0], r: 21, h: 74 }, pit: { x0: 132, x1: 186, y0: 226, y1: 282 }, pot: [159, 252, 5], fish: { p: [184, 100, 145], n: 4, L: 27, back: true }, barrel: null, board: { a: [215, 150], b: [191, 296], w: 20 } } },
  NECK: { C: [170, 420, 55.6], yaw: -90, pitch: 0, F: 1926, cx: 540, cy: 1146, shots: "12, 15", what: "over the back of her head: he sits small beyond the fire on the right, night door left",
    people: { her: [540, 1010, 470], him: [820, 1080, 130] }, set: { eave: 182, beam: null, barrel: null, board: null, shelf: { x0: 176, x1: 214, h: 122, d: 16 }, tub: { x: 281, y: 26, r: 56 }, post: { x: 128, y: 5, r: 6 }, door: { x0: 40, x1: 122, h: 150 }, pit: { x0: 184, x1: 244, y0: 118, y1: 176 }, pot: [198, 146, 20], fish: null, mat: { x0: 150, x1: 282, y0: 30, y1: 114 } } },
  FACE: { C: [198, 300, 62], yaw: -90, pitch: 0, F: 2300, cx: 540, cy: 1000, shots: "16, 17", what: "her straight at us, the wall soft and plain behind her head", soft: true,
    people: { her: [540, 1000, 560] }, set: { eave: 172, beam: null, barrel: null, board: null, pit: null, pot: null, fish: null, shelf: null, post: { x: 136, y: 5, r: 6.5 }, post2: { x: 262, y: 5, r: 6.5 }, tub: null, mat: null } },
  EMPTY: { C: [60, 360, 95], yaw: -62, pitch: 0, F: 1300, cx: 540, cy: 800, shots: "22", what: "from the back corner over the dark floor: the pale ring of the missing tub, the open lane door right with its carpet of blue light, embers",
    people: { him: [985, 830, 92] }, set: { beam: { y: 150, h: 232, r: 8 }, box: { x: 250 }, lash: [130, 250], tub: { x: 226, y: 26, r: 64 }, door: { x0: 40, x1: 110, h: 148 }, post: { x: 118, y: 5, r: 6.5 }, shelf: null, pit: { x0: 118, x1: 176, y0: 218, y1: 272 }, pot: [147, 245, 14], board: { a: [92, 120], b: [128, 226], w: 21 }, barrel: { p: [300, 24, 0], r: 15.5, h: 34, tip: 1 }, bowl: [172, 178, 0], mat: { x0: 150, x1: 250, y0: 128, y1: 206 }, fish: null } },
  COIN: { C: [150, 380, 70], yaw: -90, pitch: 0, F: 2400, cx: 540, cy: 762, shots: "36, 37", what: "he counts at the hearth, lit from below, black beams above, the blue paper door left",
    people: { him: [560, 830, 330] }, set: { eave: 150, beam: { y: 120, h: 151, r: 9 }, box: null, lash: [110, 196], door: { x0: 50, x1: 117, h: 124 }, post: { x: 123, y: 5, r: 6.5 }, shelf: null, tub: null, cask: { p: [212, 30, 0], r: 21, h: 66 }, barrel: null, pit: { x0: 118, x1: 186, y0: 212, y1: 262 }, pot: null, board: null, fish: null } },
  DOWN: { solve: { P: [170, 262, 62], at: [540, 1110], s: 6.1 }, yaw: -90, pitch: 82, F: 1500, cx: 540, cy: 960, shots: "23B, 24", what: "straight down past the beam into the big round tub that stands under it (room(\"TOP\", t, { tub: \"under\" }) comes here)",
    people: {}, set: { beam: { y: 214, h: 238, r: 8 }, box: { x: 158 }, lash: [146, 194], pit: null, pot: null, barrel: null, board: { a: [66, 236], b: [92, 372], w: 21 }, fish: null, mat: null, tub: { x: 170, y: 262, r: 62, h: 62 } } },
};
const D = Math.PI / 180;
const basis = (v) => { const a = v.yaw * D, p = (v.pitch || 0) * D, f = [Math.cos(a) * Math.cos(p), Math.sin(a) * Math.cos(p), -Math.sin(p)], r = [-Math.sin(a), Math.cos(a), 0]; return { f, r, u: [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]] }; };
const ofs = (v, X, Y, s) => { const { f, r, u } = basis(v), z = v.F / s, a = (X - v.cx) / s, b = -(Y - v.cy) / s; return [0, 1, 2].map((i) => f[i] * z + r[i] * a + u[i] * b); };
for (const v of Object.values(VIEWS)) if (v.solve) { const q = ofs(v, ...v.solve.at, v.solve.s); v.C = v.solve.P.map((p, i) => p - q[i]); }
const need = (name) => { const v = VIEWS[name]; if (!v) throw new Error(`tm plan: no view "${name}" (have ${Object.keys(VIEWS).join(", ")})`); return v; };
export const inv = (name, [X, Y], s) => { const v = need(name), q = ofs(v, X, Y, s); return v.C.map((c, i) => c + q[i]); };
// where the ray through a screen point meets the plane axis = val (axis 0 x, 1 y, 2 h)
export const ray = (name, [X, Y], axis, val) => { const v = need(name), q = ofs(v, X, Y, 1), t = (val - v.C[axis]) / q[axis]; return v.C.map((c, i) => c + q[i] * t); };
export function setOf(name, last = false) {
  const v = need(name), S = { ...SET, ...v.set, ...(last ? v.lastSet ?? {} : {}) };
  if (S.hole?.at) { const p = ray(name, S.hole.at, 0, S.x1), c = camera(name).project(p); S.hole = { y: p[1], h: p[2], r: S.hole.w / 2 / c.s }; }
  if (S.box?.at) S.box = { x: ray(name, S.box.at, 1, S.beam.y)[0] };
  return S;
}
export function camera(name, over = {}) { return cam3({ ...need(name), ...over }); }
export function push(name, z = 1, [px, py] = [540, 960]) { const v = need(name); return { F: v.F * z, cx: px + (v.cx - px) * z, cy: py + (v.cy - py) * z }; }
export function place(name, P, over = {}) {
  const c = typeof name === "string" ? camera(name, over) : name, q = c.project(P), e = c.project([P[0], P[1], P[2] + 4]), d = P.map((p, i) => p - c.C[i]);
  return { x: q.x, y: q.y, k: q.s, tilt: Math.max(0, Math.min(1, -d[2] / Math.hypot(...d))), ang: c.v.pitch ? Math.atan2(e.x - q.x, -(e.y - q.y)) / D : 0 };
}
export function headAt(name, who, over = {}, table = "people") {
  const v = need(name), T = v[table]?.[who]; if (!T) return null;
  const s = T[2] / HH[who], P = inv(name, T, s), c = camera(name, over), q = c.project(P), f = c.project([P[0], P[1], 0]);
  return { x: q.x, y: q.y, k: q.s * HH[who], s: q.s, P, floor: { x: f.x, y: f.y } };
}
