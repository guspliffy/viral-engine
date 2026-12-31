// The Kuntilanak: THE PLAN every part shares: the one room in cm, who is where, the views. Director + R1, 21 Dec 2026. R1 SOLVED every camera to the screen targets of briefs/R1-room.md; names stay, numbers may still be tuned by R1 only.
// ============================== USAGE ==============================
//   import * as KP from "./legend-kun-plan.mjs";
//   KP.camera(view, over)        the camera: { project([x, y, h]) -> { x, y, s (px per cm), z }, poly(P3), depth(P), F, C, v }. over = any VIEWS key (C, F, cx, cy, yaw), e.g. a push = { F: V.F * 1.06 }. A PUSH ABOUT A SCREEN POINT: KP.push(view, z, [px, py]) -> over.
//   KP.headAt(view, who, over)   "mama" | "girl" -> { x, y, k } screen px of the HEAD CENTRE where that person is staged in that view, k = px per hh of HER OWN head (the girl's hh is 0.88 of Mama's), plus floor: { x, y } right below it.
//   KP.at(view, [x, y, h])       -> { x, y, k } any plan point; k = woman hh there.       KP.SLATS = [{ y0, y1, g }] the floor slats (y range + the gap behind them, cm), KP.WIDEGAP = the one 2.7 cm gap where the nail drops.
// UNITS plan cm: x east (right in LAMP), y south (toward the LAMP camera), h up from the floor. hh (Mama's head height) = 25.5 cm; k = px per hh = 25.5 * cam.project(p).s.
// THE ROOM x 0..480, y 0..400, eave h 262 at the walls, ridge above. North wall y 0: WINDOW (left), POSTN, bare woven wall (the shadow's stage), SHELF (right). West wall x 0: the DOOR (narrow planks, opens inward, hinge at its SOUTH jamb), ladder and river outside; bare wall north of it.
//   MAT + the two sitters in the middle; low TABLE with the lamp behind them on the right; STOVE + kettle under the window, the water JAR on the bare wall beside the post; Papa's hat on a peg on the west wall north of the door (over the girl's corner), an empty peg beside it for his lantern.
// MAMA sits 3/4 facing screen right, the GIRL kneels to her west at the same depth. She stumbles back WEST to the wall beside the door (WALLGIRL). LAST FRAME: roles swapped on the same two places, same camera as frame 0.
// ALL PEOPLE VIEWS HAVE PITCH 0 (a shift lens): verticals stay vertical on screen in every one of them; only SHELF and GAP look down.
import { camera as cam3 } from "./legend-kuchi-world.mjs";
export const HH = 25.5, GIRLHH = 0.88;
export const ROOM = { x0: 0, x1: 480, y0: 0, y1: 400, eave: 262, ridge: 370, slat: 9, gap: 1.1 };      // floor slats run east-west, gaps 1.1 cm
export const WINDOW = { x0: 86, x1: 158, h0: 71, h1: 178 }, POSTN = { x: 166, y: 8, w: 15 }, SHELF = { x0: 312, x1: 424, h: 157, d: 27 }, TIN = [336, 14, 157];
export const DOOR = { y0: 148, y1: 204, h: 172, hinge: 204, max: 130 }, HAT = [0, 62, 166], STOVE = [118, 30, 0], JAR = [206, 24, 0];   // open 0..1 = 0..130 deg; "a hand open" = 0.28
export const MAT = { x0: 112, x1: 344, y0: 146, y1: 236 }, TABLE = { x0: 276, x1: 396, y0: 84, y1: 140, h: 54 }, LAMP = [298, 124, 54];           // lamp foot on the table; flame at h 54 + 25
export const FLAME = [298, 124, 79];
export const WIDEGAP = { y0: 98.6, y1: 101.3 };
export const SLATS = Array.from({ length: 40 }, (_, i) => { const y0 = i === 10 ? WIDEGAP.y1 : i * 10.1, y1 = i === 9 ? WIDEGAP.y0 : i * 10.1 + 9; return { y0, y1, g: i === 9 ? 2.7 : 1.1 }; });
export const PLACES = { MAMA0: [252, 208], GIRL0: [221, 205], GIRLOVER: [217, 181], WALLGIRL: [16, 138], SHELFGIRL: [306, 58], SHELFMAMA: [342, 46], WALK0: [142, 205], WALK1: [200, 200], FALL: [226, 100], GHOST: [190, 208], CORNER: [74, 74], HANG: [82, 82] };
export const RIVER = { lantern: [-5200, 446, -180], disc: 26 };   // Papa's boat light, far outside the door; it drifts north-south
export const VIEWS = {
  LAMP: { C: [239.3, 332.9, 70], yaw: -90, pitch: 0, F: 1470, cx: 540, cy: 901, shots: "1, 12, 13, 30, 33", what: "the hero two-shot, straight north (the wall stays a flat rectangle): the bare lit wall and the living shadow above them, window left, shelf + lamp right. SAME camera in 1 and 33",
    people: { mama: [...PLACES.MAMA0, 76], girl: [...PLACES.GIRL0, 71] } },
  FACE: { C: [285.3, 321.9, 78], yaw: -108, pitch: 0, F: 2000, cx: 540, cy: 866, shots: "3, 4, 5, 6, 7, 15, 18, 32", what: "in front of Mama, looking NNW: Mama big, the girl over her shoulder (kneeling up, at GIRLOVER), window behind the girl on the left, warm plain wall behind Mama",
    people: { mama: [...PLACES.MAMA0, 76], girl: [...PLACES.GIRLOVER, 86] } },
  BACK: { C: [227, 340.9, 80], yaw: -80, pitch: 0, F: 1750, cx: 540, cy: 708, shots: "9, 11b (Mama's line)", what: "Mama's back and hair, the lamp behind her right shoulder as rim light, shelf + north wall behind; her head turns to us",
    people: { mama: [...PLACES.MAMA0, 76] } },
  WALL: { C: [162.3, 147.8, 85], yaw: 180, pitch: 0, F: 1500, cx: 540, cy: 965, shots: "8, 10, 11, 11b", what: "straight west: the girl flat on the bamboo, the door a hand open right beside her (screen left of her), blue night, ladder top, one far lantern; free wall on her right for the shadow arm",
    people: { girl: [...PLACES.WALLGIRL, 105] } },
  LONG: { C: [138, 392, 72], yaw: -77, pitch: 0, F: 1240, cx: 540, cy: 930, shots: "16, 21, 22, 23", what: "low, the length of the room to the shelf corner, floor gaps big in front, beams above; she can rise at x 600 from the floor to the beams. The pair walks WALK0 -> WALK1 (k ~170)",
    people: { mama: [...PLACES.WALK1, 128], girl: [...PLACES.WALK0, 101] } },
  SHELF: { C: [336, 71.6, 217.2], yaw: -90, pitch: 45, F: 1700, cx: 540, cy: 900, shots: "17, 19", what: "down on the shelf board from the front: tin, cloth, hands", people: {} },
  GAP: { C: [220.7, 119.1, 38.3], yaw: -76, pitch: 58, F: 1700, cx: 540, cy: 960, shots: "20", what: "the floor close: slats, black gaps, the nail bounces and drops through the wide gap", people: {} },
  DARK: { C: [151.8, 151.8, 100], yaw: 225, pitch: 0, F: 1250, cx: 540, cy: 1187, shots: "24-28", what: "the NW corner by moonlight: stripes on the wall, black beams, the girl with room above her for the hanging face",
    people: { girl: [...PLACES.CORNER, 105] } },
};
export function camera(name, over = {}) { const v0 = typeof name === "string" ? VIEWS[name] : name; if (!v0) throw new Error(`kun plan: no view "${name}" (have ${Object.keys(VIEWS).join(", ")})`); return cam3({ ...v0, ...over }); }
export function push(name, z = 1, [px, py] = [540, 960]) { const v = VIEWS[name]; return { F: v.F * z, cx: px + (v.cx - px) * z, cy: py + (v.cy - py) * z }; }
export function at(name, P, over = {}) { const q = camera(name, over).project(P); return { x: q.x, y: q.y, k: q.s * HH }; }
export function headAt(name, who, over = {}) { const P = VIEWS[name].people[who]; if (!P) return null; const q = at(name, P, over), f = at(name, [P[0], P[1], 0], over); return { x: q.x, y: q.y, k: q.k * (who === "girl" ? GIRLHH : 1), floor: { x: f.x, y: f.y } }; }
