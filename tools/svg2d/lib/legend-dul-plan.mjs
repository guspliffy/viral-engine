// The Dullahan: THE PLAN every part shares: the one cottage in cm, who is where, the views. Director's draft, cameras and furniture solved by R1 (22 Dec 2026); numbers are tuned by R1 only.
// ============================== USAGE ==============================
//   import * as DP from "./legend-dul-plan.mjs";
//   DP.camera(view, over)        { project([x, y, h]) -> { x, y, s (px per cm), z }, poly(P3), depth(P), F, C, v }. over = any VIEWS key (C, F, cx, cy, yaw, pitch). A PUSH ABOUT A SCREEN POINT: DP.push(view, z, [px, py]) -> over.
//   DP.headAt(view, who, over)   "kate" | "tom" | "gran" | "head" (his head) | "collar" -> { x, y, k } screen px of the HEAD CENTRE where that one is staged in that view; k = px per hh of THAT person; plus floor: { x, y }.
//   DP.at(view, [x, y, h], over) -> { x, y, k } any plan point; k = px per grown hh there.
// UNITS plan cm: x east (right when looking north), y south, h up (0 = the room's floor, the YARD lies at -17: one step down). hh (grown head height) = 24 cm; Kate's head 0.98, Tom's 0.94, his (the rider's) 1.35 x that.
// THE ROOM x 70..410, y 0..250, wall h 235, rafters above (ridge runs east-west at y 125, so the west wall is a gable). SOLVED by R1 22 Dec 2026 against the briefed screen targets (portrait frame, long lenses): a small, full room.
//   NORTH WALL y 0, left to right: PLATE RACK, small WINDOW (4 panes), pendulum CLOCK, the HALF-DOOR (rush cross over its lintel), pegs with the Sunday coat. A long SHELF (h 124, plates, the two K cups) runs under window and clock.
//   WEST wall x 70: the HEARTH in its stone breast (face x 108), north of it the DRESSER, before the fire Grandma's CHAIR; stockings on a line under the mantel. SOUTH wall y 250: Tom's BOX BED (an alcove, X 222..330) and west of it the plain wall with the two height marks (KATEWALL).
//   Middle, right of the way from the door to the fire: the TABLE, long side north-south. EAST wall x 410: plain.
// OUTSIDE north of the wall: the step, the yard, flagstones, dry stone wall, the hill. The rider stands at RIDER, the horse at HORSE.
// CAMERAS may stand outside a wall (that wall and the furniture before the lens are left out). pitch 0 everywhere: verticals stay vertical.
// people: [x, y, h of head centre, floor h (default 0)]; "collar" = the ring of his empty collar (k per grown hh), given where the view needs it.
import { camera as cam3 } from "./legend-kuchi-world.mjs";
export const HH = 24, SIZE = { kate: 0.98, tom: 0.94, gran: 1, head: 1.35, collar: 1 };
export const ROOM = { x0: 70, x1: 410, y0: 0, y1: 250, eave: 235, ridge: 330, wall: 28, yard: -17 };
export const WINDOW = { x0: 152, x1: 181, h0: 155, h1: 197 }, CLOCK = { x0: 191, x1: 215, h0: 146, h1: 204, d: 11 }, SHELF = { x0: 148, x1: 218, h: 124, d: 13 }, RACK = { x0: 76, x1: 144, h0: 124, h1: 204, d: 16 };
export const DOOR = { x0: 226, x1: 312, h: 190, split: 96, hinge: 226, max: 93 };          // both leaves hinge on the WEST jamb and open INTO the room; upper / lower 0..1 = 0..max deg
export const CROSS = [269, 1, 209.5], PEGS = { x0: 334, x1: 398, h: 168 };
export const HEARTH = { y0: 161, y1: 236, h0: 7, h: 100, d: 38, face: 108, b0: 150, b1: 249, mantel: 122 }, DRESSER = { y0: 58, y1: 126, h: 186, d: 30 }, CHAIR = [172, 150, 0], BED = { x0: 222, x1: 330, h0: 44, h1: 168, d: 80 };
export const TABLE = { x0: 248, x1: 323, y0: 100, y1: 215, h: 76, drop: 17 }, MARKS = { x: 163, kate: 118, gran: 124 };
export const PLACES = { KATEDOOR: [217.6, 98], TOMBED: [268, 250], GRANCHAIR: [178, 150], KATEROOM: [190, 160], TOMROOM: [206, 150], GRANSTAND: [184, 168], KATEUNDER: [268, 156], TOMUNDER: [281, 156], KATEWALL: [192, 240], DOORSTEP: [269, -24], RIDER: [272, -34], HORSE: [288, -190] };
const N = -90, P = PLACES;
export const VIEWS = {
  DOOR: { C: [236.2, 340, 90], yaw: N, pitch: 0, F: 3330, cx: 540, cy: 1249, shots: "1, 2, 5, 11, 12, 20A", what: "key-I1, nearer: Kate left, the open top half right, his body outside, the head between them", people: { kate: [...P.KATEDOOR, 110], head: [240, 92, 114], collar: [...P.RIDER, 158] } },
  OVER: { C: [219.5, -170, 170], yaw: 90, pitch: 0, F: 2787, cx: 540, cy: 386, shots: "3, 4", what: "from behind him over the empty collar into the warm room: Kate in front, Tom in the box bed (screen left), Grandma at the fire (screen right)", people: { kate: [...P.KATEDOOR, 110], tom: [...P.TOMBED, 92], gran: [...P.GRANCHAIR, 108], head: [228, 60, 118], collar: [228, -34, 118] } },
  CLOCKW: { C: [189.5, 225, 96], yaw: N, pitch: 0, F: 2700, cx: 540, cy: 1546, shots: "6, 7, 23, 34, 35", what: "window left, clock right of it, big; the children's heads low in the frame (Tom stands on the creepie stool)", people: { kate: [181, 35, 111], tom: [201, 35, 107] } },
  HEARTH: { C: [251, 158, 95], yaw: 180, pitch: 0, F: 918, cx: 540, cy: 935, shots: "8, 9, 10, 20B, 21, 22, 32, 33", what: "the fire left, Grandma's chair, the dresser right of it; the arm comes in from the right (the door side)", people: { gran: [...P.GRANCHAIR, 101], kate: [184, 173, 90], tom: [190, 187, 80] } },
  UNDER: { C: [285.5, 265, 34], yaw: N, pitch: 0, F: 1500, cx: 540, cy: 1092, shots: "13-19", what: "key-I4 but the camera fully under the table: cloth hem across the top, turned legs left and right, the children left, the head right, hearth glow far left, the door's lower half behind", people: { kate: [...P.KATEUNDER, 48], tom: [...P.TOMUNDER, 36.4], head: [304.4, 156, 40] } },
  ROOM: { C: [189, 343, 112], yaw: N, pitch: 0, F: 2400, cx: 540, cy: 1174, shots: "24, 25, 27, 28, 29", what: "key-I7 from the waist up: Grandma in the middle, his arm from the open door on the right, hearth glow left, the clock (stopped) and the plate rack behind", people: { gran: [...P.GRANSTAND, 137], head: [201.4, 177, 127], kate: [166.7, 206, 111] } },
  KWALL: { C: [192, 71, 112], yaw: 90, pitch: 0, F: 2400, cx: 540, cy: 872, shots: "26 (also 19, 36 close)", what: "Kate flat against the plain south wall: bed curtain at the left edge, the two height marks right of her", people: { kate: [...P.KATEWALL, 110] } },
  SILL: { C: [269, 250, 112], yaw: N, pitch: 0, F: 2050, cx: 540, cy: 882, shots: "30", what: "from inside through the wide open door: Grandma on the step in the hanging drops, the horse and the empty collar waiting behind her, first moon", people: { gran: [...P.DOORSTEP, 120, -17], collar: [312, -190, 205, -17] } },
  YARD: { C: [-61, -867, 24], yaw: 90, pitch: 0, F: 1800, cx: 540, cy: 1180, shots: "31", what: "key-I8: side view outside, the horse runs to screen right, cottage with one lit window left, dry stone wall, wet flagstones that mirror, moon", people: { gran: [-86, -200, 178, -17], collar: [-42, -200, 196, -17] } },
};
export function camera(name, over = {}) { const v0 = typeof name === "string" ? VIEWS[name] : name; if (!v0) throw new Error(`dul plan: no view "${name}" (have ${Object.keys(VIEWS).join(", ")})`); return cam3({ ...v0, ...over }); }
export function push(name, z = 1, [px, py] = [540, 960]) { const v = VIEWS[name]; return { F: v.F * z, cx: px + (v.cx - px) * z, cy: py + (v.cy - py) * z }; }
export function at(name, P, over = {}) { const q = camera(name, over).project(P); return { x: q.x, y: q.y, k: q.s * HH }; }
export function headAt(name, who, over = {}) { const P = VIEWS[name].people[who]; if (!P) return null; const q = at(name, P, over), f = at(name, [P[0], P[1], P[3] ?? 0], over); return { x: q.x, y: q.y, k: q.k * SIZE[who], floor: { x: f.x, y: f.y } }; }
