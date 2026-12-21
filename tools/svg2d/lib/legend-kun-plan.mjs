// The Kuntilanak: THE PLAN every part shares: the one room in cm, who is where, the views. Director, 21 Dec 2026. The room builder (R1) tunes VIEWS' camera numbers against the keys; names and places stay.
// UNITS plan cm: x east (right in LAMP), y south (toward the LAMP camera), h up from the floor. hh (stock head height) = 25.5 cm; k = px per hh = 25.5 * cam.project(p).s.
// THE ROOM x 0..480, y 0..400, eave h 262 at the walls, ridge above. North wall y 0: WINDOW (left), a post, bare woven wall (the shadow's stage), SHELF (right). West wall x 0: the DOOR, ladder and river outside; bare wall north of it (the girl flat on it).
//   MAT + the two sitters in the middle; low TABLE with the lamp behind them on the right; STOVE + kettle + water jar in the SE corner; Papa's hat on a peg on the west wall south of the door.
// MAMA sits facing SE (3/4 to the LAMP camera, facing screen right), the GIRL kneels behind her = to her west, screen left. She stumbles back WEST to the wall beside the door (WALLGIRL).
// SHELFWALK: 3 steps from the mat to the shelf (north-east). LAST FRAME: roles swapped on the same two places (the girl sits at MAMA0, Mama kneels at GIRL0), same camera as frame 0.
import { camera as cam3 } from "./legend-kuchi-world.mjs";
export const HH = 25.5;
export const ROOM = { x0: 0, x1: 480, y0: 0, y1: 400, eave: 262, ridge: 370, slat: 9, gap: 1.1 };      // floor slats run east-west, gaps 1.1 cm
export const WINDOW = { x0: 78, x1: 148, h0: 82, h1: 168 }, POSTN = { x: 160, w: 13 }, SHELF = { x0: 318, x1: 428, h: 140, d: 26 }, TIN = [342, 14, 143];
export const DOOR = { y0: 150, y1: 228, h: 188, hinge: 228 }, HAT = [0, 292, 160], STOVE = [420, 340], JAR = [452, 262];   // the door leaf opens inward, hinge at y 228 (south); open 0..1 = 0..80 deg, "a hand open" = 0.28
export const MAT = { x0: 92, x1: 372, y0: 112, y1: 318 }, TABLE = { x0: 298, x1: 406, y0: 84, y1: 142, h: 46 }, LAMP = [326, 112, 46];           // lamp foot on the table; flame at h 46 + 24
export const PLACES = { MAMA0: [252, 192], GIRL0: [214, 206], WALLGIRL: [16, 112], SHELFGIRL: [318, 62], SHELFMAMA: [352, 48], FALL: [330, 74], GHOST: [330, 120], CORNER: [40, 60], HANG: [100, 96] };
export const RIVER = { lantern: [-5200, 60, -180] };   // Papa's boat light, far outside the door
const look = (C, at, F, px, ex = {}) => { const dx = at[0] - C[0], dy = at[1] - C[1], hz = Math.hypot(dx, dy); return { C, yaw: Math.atan2(dy, dx) * 180 / Math.PI, pitch: Math.atan2(C[2] - at[2], hz) * 180 / Math.PI, F, cx: px[0], cy: px[1], ...ex }; };
export const VIEWS = {
  LAMP: { C: [236, 312, 76], yaw: -90, pitch: 0, F: 1416, cx: 540, cy: 915, shots: "1, 12, 13, 30, 33", what: "the hero two-shot, straight north, no pitch (the wall stays a flat rectangle): both people k ~ 295, faces y 720-1150, the bare lit wall and the living shadow above them, window left, shelf + lamp right. SAME camera in 1 and 33" },
  FACE: { C: [330, 330, 74], yaw: -122, pitch: 0, F: 2300, cx: 540, cy: 960, shots: "3, 4, 5, 6, 7, 15, 18, 32", what: "in front of Mama, looking back NW: Mama big, the girl over her shoulder, the west part of the wall + window + post behind, warm and simple" },
  BACK: { C: [60, 250, 88], yaw: -18, pitch: 2, F: 1750, cx: 540, cy: 960, shots: "9, 11b (Mama's line)", what: "from the girl's side: Mama's back and hair, lamp + shelf + north wall behind her; her head turns to us" },
  WALL: { C: [268, 128, 92], yaw: 180, pitch: 2, F: 1500, cx: 540, cy: 960, shots: "8, 10, 11, 11b", what: "straight west: the girl flat on the bamboo, the door a hand open right beside her (screen left of her), blue night, ladder top, one far lantern; Mama's shadow arm slides in from the right" },
  LONG: { C: [120, 380, 58], yaw: -62, pitch: 3, F: 1250, cx: 540, cy: 1000, shots: "16, 21, 22, 23", what: "low, the length of the room to the shelf corner, floor gaps big in front, beams above; steep enough that she can rise from floor to ridge" },
  SHELF: { C: [398, 70, 176], yaw: -90, pitch: 62, F: 1700, cx: 540, cy: 960, shots: "17, 19", what: "down on the shelf board: tin, cloth, hands" },
  GAP: { C: [330, 190, 46], yaw: -90, pitch: 30, F: 1700, cx: 540, cy: 960, shots: "20", what: "the floor close: slats, black gaps, the nail bounces and drops through" },
  DARK: { C: [196, 150, 84], yaw: 207, pitch: 0, F: 1750, cx: 540, cy: 960, shots: "24-28", what: "the NW corner by moonlight: stripes on the wall, black beams, the girl k ~ 230 with room above her for the hanging face" },
};
export function camera(name, over = {}) { const v0 = typeof name === "string" ? VIEWS[name] : name; if (!v0) throw new Error(`kun plan: no view "${name}" (have ${Object.keys(VIEWS).join(", ")})`); return cam3({ ...v0, ...over }); }
