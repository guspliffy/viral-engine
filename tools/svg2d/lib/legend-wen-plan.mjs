// The Wendigo: THE PLAN every part shares: the one cabin room in cm, who is where, the views. D1 (Opus 5.6), 22 Dec 2026. Cameras solved to the targets of briefs/D1-cabin.md.
// ============================== USAGE ==============================
//   import * as WP from "./legend-wen-plan.mjs";
//   WP.camera(view, over)        { project([x, y, h]) -> { x, y, s (px per cm), z }, poly(P3), depth(P), F, C, v }. over = any VIEWS key (C, F, cx, cy, yaw, pitch).
//   WP.push(view, z, [px, py], [dx, dy])  -> over: a push of z (1.04 = 4 %) about a screen point, plus a drift in px. One solid zoom: people move with it by the same formula  x' = px + (x - px) * z + dx.
//   WP.headAt(view, who, over)   { x, y, k } HEAD CENTRE on screen where that person is staged in that view; k = px per hh of THAT person's own head at that size. + floor { x, y } right below.
//   WP.at(view, [x, y, h], over) { x, y, s } any plan point.      WP.HH = { josie, josieAm, brother, dad0, dad1, dad2 } cm.
// UNITS plan cm: x east (screen right when looking north), y south, h up from the floor.
// ROOM x 0..460, y 0..340, ceiling boards h 216, beams' underside h 196. NORTH wall (y 0) left to right: DOOR, POST (the marks), SHELF, WINDOW (lake), STOVE. WEST: BED. EAST: coats, snowshoes, trap. TABLE in the middle.
//   BEAMS run east-west: [0] lies on the north wall right over the post (Dad's last mark is on it), [1] mid-room, [2] over the place where Dad kneels at the table (his back presses on it), [3] behind the cameras.
//   WHERE THE PEOPLE ARE: the children sit on the NORTH side of the table with their backs to door / window; Dad kneels north of the table, right of Josie (night 1) or lies behind them across the room (night 2).
// VIEWS all have pitch 0 (shift lens: verticals stay vertical), only THRESH and POTTOP look down. Extra names for the options of the brief: WINWIDE (6B), WINOUT (9), THRESH (16B), POTTOP (19A, 19C).
import { camera as cam3 } from "./legend-kuchi-world.mjs";
export const HH = { josie: 24, josieAm: 24, brother: 23, dad0: 27, dad1: 40, dad2: 54 };
export const ROOM = { x0: 0, x1: 460, y0: 0, y1: 340, ceil: 216, beam: 196, log: 21.6 };
export const BEAMS = [{ y0: 0, y1: 16 }, { y0: 84, y1: 102 }, { y0: 168, y1: 186 }, { y0: 268, y1: 286 }];
export const DOOR = { x0: 52, x1: 126, h: 172, hinge: 52, max: 104 }, POST = { x0: 126, x1: 148, y: 14 }, SHELF = { x0: 151, x1: 187, h: 140, d: 18 }, WINDOW = { x0: 200, x1: 264, h0: 84, h1: 160 };
export const STOVE = { x0: 296, x1: 364, y0: 14, y1: 74, h: 88, gap: [322, 346, 38, 46] }, POT = [330, 46, 88];      // gap: x0, x1, h0, h1 of the red slot in the stove door
export const BED = { x0: 0, x1: 95, y0: 186, y1: 336, h: 48 }, TABLE = { x0: 112, x1: 286, y0: 205, y1: 266, h: 74 };
export const CANDLES = [[150, 226, 74], [197, 227, 74], [214, 218, 74], [157, 10, 140], [208, 7, 86]];              // three on the table, one on the shelf, one on the window sill
export const CLEN = { long: 20, short: 10, stump: 4.5 };
export const MARKS = { dad: [174, 181, 190], beam: 204, mama: [104, 121, 138, 152, 159], brother: [88, 97, 106, 113], josie: [84, 93, 101, 109, 116, 123], today: 132, morning: 142, cols: { dad: 129.8, mama: 134.6, brother: 139.2, josie: 143.8 } };
export const LAKE = { h: -160, lights: [[-2600, -30000, -60], [1500, -31000, -60]] };                                // the two far houses, seen through window and door
export const VIEWS = {
  TABLE: { C: [186, 395, 120], yaw: -90, pitch: 0, F: 2052, cx: 540, cy: 872, shots: "1, 2", what: "frame 0: Josie at the table left, Dad bent under the beam right; door + post behind her", people: { josie: ["josie", 157, 198, 102], dad: ["dad1", 188, 190, 119.6] } },
  TABLE2: { C: [172, 308, 161], yaw: -90, pitch: 0, F: 1560, cx: 540, cy: 264, hz: 430, shots: "10-13", what: "frontal, nearer: both children, the pot in front, Dad's sideways face behind them; door upper left, window upper right", people: { dad: ["dad2", 174, 133, 105], josie: ["josie", 179.7, 198, 100], brother: ["brother", 151.2, 188, 89] } },
  FACE: { C: [104, 262, 112], yaw: -40, pitch: 0, F: 1800, cx: 540, cy: 960, shots: "2, 12, 31", what: "plain plate: beams and dark logs", people: { dad: ["dad1", 183, 196, 109] } },
  FRAME: { C: [60.7, 112, 128], yaw: -55, pitch: 0, F: 1006, cx: 600, cy: 938, shots: "4, 29, 30", what: "the mark post, door left, shelf + window right, wall beam over it", people: { josie: ["josie", 114, 26, 120] } },
  RING: { C: [12, 200, 110], yaw: 0, pitch: 0, F: 1800, cx: 540, cy: 860, shots: "5, 14, 23", what: "two busts before the soft east wall: coats, snowshoes, trap", people: { dad: ["dad1", 183.4, 184.8, 111], josie: ["josie", 156, 217.6, 100.4] } },
  WINDOW: { C: [232, 160, 120], yaw: -90, pitch: 0, F: 1800, cx: 540, cy: 830, shots: "6A, 21", what: "close to the window, the lake behind it", people: { brother: ["brother", 222.8, 22, 76.3] } },
  WINWIDE: { C: [285, 20, 115], yaw: 135, pitch: 0, F: 1000, cx: 540, cy: 860, shots: "6B", what: "from the window corner back into the warm room", people: { dad: ["dad1", 158.7, 111.5, 124] } },
  WINOUT: { C: [232, -130, 122], yaw: 90, pitch: 0, F: 1755, cx: 540, cy: 860, shots: "9", what: "the same window from outside", people: { josie: ["josie", 243, -122 + 116, 106], brother: ["brother", 218, -122 + 112, 101] } },
  DOOR: { C: [95, 210, 100], yaw: -90, pitch: 0, F: 1500, cx: 540, cy: 935, shots: "7, 16A, 22", what: "the whole door and the floor before it", people: {} },
  THRESH: { C: [92, 62, 176], yaw: -90, pitch: 52, F: 1050, cx: 540, cy: 760, shots: "16B", what: "down over the sill to the first footprint", people: {} },
  BED: { C: [48, 327, 84], yaw: -90, pitch: 0, F: 1700, cx: 540, cy: 784, shots: "15", what: "from the foot of the bed: two heads on one pillow, the deep dark room behind them", people: { josie: ["josie", 35, 205, 62], brother: ["brother", 61, 205, 59.8] } },
  STOVE: { C: [340, 190, 110], yaw: -113, pitch: 0, F: 1046, cx: 540, cy: 660, shots: "17-20", what: "stove right, the window and the empty shelf behind the children", people: { brother: ["brother", 288, 125, 86], josie: ["josie", 312, 120, 84] } },
  POTTOP: { C: [330, 67.3, 175.6], yaw: -90, pitch: 72, F: 1700, cx: 540, cy: 1050, shots: "19A, 19C", what: "down into the pot on the stove", people: {} },
};
export function camera(name, over = {}) { const v0 = typeof name === "string" ? VIEWS[name] : name; if (!v0) throw new Error(`wen plan: no view "${name}" (have ${Object.keys(VIEWS).join(", ")})`); return cam3({ ...v0, ...over }); }
export function push(name, z = 1, [px, py] = [540, 960], [dx, dy] = [0, 0]) { const v = VIEWS[name]; return { F: v.F * z, cx: px + (v.cx - px) * z + dx, cy: py + (v.cy - py) * z + dy }; }
export function at(name, P, over = {}) { const q = camera(name, over).project(P); return { x: q.x, y: q.y, s: q.s }; }
export function headAt(name, who, over = {}) { const p = VIEWS[name].people[who]; if (!p) return null; const [h, ...P] = p, q = at(name, P, over), f = at(name, [P[0], P[1], 0], over); return { x: q.x, y: q.y, k: q.s * HH[h], floor: { x: f.x, y: f.y } }; }
