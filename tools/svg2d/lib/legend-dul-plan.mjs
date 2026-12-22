// The Dullahan: THE PLAN every part shares: the one cottage in cm, who is where, the views. Director's draft 22 Dec 2026; R1 SOLVES the cameras to the screen targets in briefs/R1-cottage.md. Names stay; numbers are tuned by R1 only.
// ============================== USAGE ==============================
//   import * as DP from "./legend-dul-plan.mjs";
//   DP.camera(view, over)        { project([x, y, h]) -> { x, y, s (px per cm), z }, poly(P3), depth(P), F, C, v }. over = any VIEWS key (C, F, cx, cy, yaw, pitch). A PUSH ABOUT A SCREEN POINT: DP.push(view, z, [px, py]) -> over.
//   DP.headAt(view, who, over)   "kate" | "tom" | "gran" | "head" (his head) -> { x, y, k } screen px of the HEAD CENTRE where that one is staged in that view; k = px per hh of THAT person; plus floor: { x, y }.
//   DP.at(view, [x, y, h], over) -> { x, y, k } any plan point; k = px per grown hh there.
// UNITS plan cm: x east (right when looking north), y south (toward the camera of DOOR), h up. hh (grown head height) = 24 cm; Kate's head 0.98, Tom's 0.94, his (the rider's) 1.35 x that.
// THE ROOM x 0..460, y 0..380, wall h 235, rafters above. NORTH WALL y 0, left to right: DRESSER, small WINDOW, pendulum CLOCK, the HALF-DOOR (St Brigid's rush cross over its lintel), pegs with the Sunday coat and stockings on a line.
//   WEST wall x 0: the HEARTH with Grandma's chair before it. EAST wall x 460: Tom's BOX BED, its curtain, the plain wall south of it (KATEWALL). Middle: TABLE with the gingham cloth. SOUTH wall: plain, two height marks (K and K).
// OUTSIDE north of the wall: the yard, flagstones, dry stone wall, the gate, the hill. The rider stands at RIDER, the horse at HORSE.
import { camera as cam3 } from "./legend-kuchi-world.mjs";
export const HH = 24, SIZE = { kate: 0.98, tom: 0.94, gran: 1, head: 1.35 };
export const ROOM = { x0: 0, x1: 460, y0: 0, y1: 380, eave: 235, ridge: 340 };
export const DRESSER = { x0: 16, x1: 92, h: 190, d: 34 }, WINDOW = { x0: 106, x1: 156, h0: 96, h1: 158 }, CLOCK = { x0: 170, x1: 202, h0: 108, h1: 196 };
export const DOOR = { x0: 226, x1: 322, h: 196, split: 98, hinge: 226, max: 105 };          // both leaves hinge on the WEST jamb and open INTO the room; upper / lower 0..1 = 0..max deg
export const CROSS = [274, 2, 214], PEGS = { x0: 340, x1: 440, h: 168 };
export const HEARTH = { y0: 70, y1: 210, h: 128, d: 46 }, CHAIR = [84, 150, 0], BED = { y0: 60, y1: 240, h0: 52, h1: 182, d: 86 };
export const TABLE = { x0: 176, x1: 300, y0: 176, y1: 262, h: 74 };
export const PLACES = { KATEDOOR: [236, 62], TOMBED: [420, 130], GRANCHAIR: [84, 150], KATEROOM: [206, 100], TOMROOM: [236, 112], GRANSTAND: [176, 128], KATEUNDER: [206, 214], TOMUNDER: [232, 216], KATEWALL: [440, 290], DOORSTEP: [274, -24], RIDER: [284, -34], HORSE: [300, -190] };
const N = -90;
export const VIEWS = {
  DOOR: { C: [262, 300, 118], yaw: N, pitch: 0, F: 1500, cx: 540, cy: 960, shots: "1, 2, 5, 11, 12, 20A", what: "key-I1, nearer: Kate left, the open top half right, his body outside, the head between them", people: { kate: [...PLACES.KATEDOOR, 116], head: [262, 40, 122] } },
  OVER: { C: [262, -70, 172], yaw: 90, pitch: 8, F: 1100, cx: 540, cy: 960, shots: "3, 4", what: "from behind him over the empty collar into the warm room: Kate in front, Tom in the box bed (screen left), Grandma at the fire (screen right)", people: { kate: [...PLACES.KATEDOOR, 116], tom: [...PLACES.TOMBED, 100], gran: [...PLACES.GRANCHAIR, 104], head: [262, 34, 118] } },
  CLOCKW: { C: [176, 190, 132], yaw: N, pitch: 0, F: 1500, cx: 540, cy: 900, shots: "6, 7, 23, 34, 35", what: "window left, clock right of it, big; the children's heads can stand in the lower half", people: { kate: [170, 70, 116], tom: [142, 66, 96] } },
  HEARTH: { C: [262, 190, 104], yaw: 200, pitch: 0, F: 1300, cx: 540, cy: 940, shots: "8, 9, 10, 20B, 21, 22, 32, 33", what: "the fire, Grandma's chair, dresser edge right of it; the arm comes in from the right (the door side)", people: { gran: [...PLACES.GRANCHAIR, 104], kate: [130, 160, 116], tom: [170, 190, 96] } },
  UNDER: { C: [238, 330, 40], yaw: N, pitch: 0, F: 1250, cx: 540, cy: 960, shots: "13-19", what: "key-I4 but the camera fully under the table: cloth edge across the top, table legs left and right, the children left, the head right, hearth glow far left, the door's lower half behind", people: { kate: [...PLACES.KATEUNDER, 58], tom: [...PLACES.TOMUNDER, 48], head: [272, 200, 34] } },
  ROOM: { C: [226, 330, 122], yaw: -98, pitch: 0, F: 1350, cx: 540, cy: 900, shots: "24, 25, 27, 28, 29", what: "key-I7 from the waist up: Grandma in the middle, his arm from the open door on the right, hearth glow left, the clock (stopped) behind", people: { gran: [...PLACES.GRANSTAND, 138], head: [206, 128, 112], kate: [120, 200, 112] } },
  KWALL: { C: [250, 292, 112], yaw: 0, pitch: 0, F: 1300, cx: 540, cy: 900, shots: "26 (also 19, 36 close)", what: "Kate flat against the plain east wall south of the bed", people: { kate: [...PLACES.KATEWALL, 112] } },
  SILL: { C: [262, 250, 112], yaw: N, pitch: 0, F: 1150, cx: 540, cy: 900, shots: "30", what: "from inside through the wide open door: Grandma on the doorstep in the hanging drops, the horse and the empty collar waiting behind her, first moon", people: { gran: [...PLACES.DOORSTEP, 138] } },
  YARD: { C: [300, -640, 120], yaw: 90, pitch: 0, F: 900, cx: 540, cy: 1000, shots: "31", what: "key-I8: side view outside, the horse runs to screen right, cottage with one lit window left, dry stone wall, wet flagstones that mirror, moon", people: {} },
};
export function camera(name, over = {}) { const v0 = typeof name === "string" ? VIEWS[name] : name; if (!v0) throw new Error(`dul plan: no view "${name}" (have ${Object.keys(VIEWS).join(", ")})`); return cam3({ ...v0, ...over }); }
export function push(name, z = 1, [px, py] = [540, 960]) { const v = VIEWS[name]; return { F: v.F * z, cx: px + (v.cx - px) * z, cy: py + (v.cy - py) * z }; }
export function at(name, P, over = {}) { const q = camera(name, over).project(P); return { x: q.x, y: q.y, k: q.s * HH }; }
export function headAt(name, who, over = {}) { const P = VIEWS[name].people[who]; if (!P) return null; const q = at(name, P, over), f = at(name, [P[0], P[1], 0], over); return { x: q.x, y: q.y, k: q.k * SIZE[who], floor: { x: f.x, y: f.y } }; }
