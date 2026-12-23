// WIP A5: layout only
import * as HP from "./legend-ho-plan.mjs";
// ---- LAYOUT. One world in metres: boards at Y 0, garden ground at Y -0.6; every view = horizon vy, camera height h over the boards, px per metre at a depth. m = px per metre.
// OUT  : vy, h, fy (front edge of the boards on screen), post [inner left, inner right], pw post width, beam [top, bottom], gate [x, base y, m, look], moon [x, y, r], lan [x, base], reeds [x, base, size], lamp [x, y, s]
// SIDE : vx, vy, h, f (px), end (depth of the last board, m), wall / edge (m left / right of the camera), gate, moon, lan as above
const NIGHTM = [771, 888, 64];
export const LAY = {
  SEEN: { kind: "OUT", vy: 1046, h: 0.633, fy: 1522, post: [121, 957], pw: 54, beam: [76, 160], gate: [668, 1262, 118], moon: NIGHTM, lan: [857, 1402], reeds: [215, 1400, 1], lamp: [339, 1764, 1] },
  FACE: { kind: "OUT", vy: 1010, h: 0.66, fy: 2300, post: [-90, 1012], pw: 90, beam: [40, 150], gate: [330, 1370, 200], moon: [868, 560, 92], lan: [905, 1640], reeds: [70, 1660, 1.5] },
  EMPTY: { like: "SEEN" },
  BESIDE: { kind: "OUT", vy: 1040, h: 0.66, fy: 2100, post: [30, 1120], pw: 84, beam: [30, 130], gate: [700, 1390, 180], moon: [560, 470, 84], lan: [950, 1600], reeds: [90, 1640, 1.4] },
  "EVE.A": { kind: "OUT", vy: 1040, h: 0.68, fy: 1470, post: [96, 992], pw: 58, beam: [150, 318], beamFront: true, gate: [235, 1222, 118], moon: [300, 930, 88], lan: [905, 1372], reeds: [165, 1395, 0.9], lamp: [150, 1800, 0.9] },
  "EVE.B": { kind: "OUT", vy: 1010, h: 0.68, fy: 1700, post: [-40, 1040], pw: 80, beam: [60, 170], gate: [690, 1290, 150], moon: [180, 740, 110], lan: [900, 1520], reeds: [80, 1560, 1.2] },
  FAR: { kind: "OUT", vy: 1000, h: 0.62, fy: 1690, post: [-60, 1016], pw: 74, beam: [50, 160], gate: [790, 1245, 200], moon: [610, 470, 78], lan: [1000, 1420], reeds: [560, 1440, 0.9], lamp: [880, 1800, 1.1] },
  "LOOM.A": { kind: "OUT", vy: 1330, h: 0.587, fy: 1590, post: [70, 985], pw: 70, beam: [110, 330], beamFront: true, gate: [180, 1440, 92], moon: [180, 900, 74], lan: [900, 1530], reeds: [190, 1560, 1.1], lamp: [850, 1810, 1] },
  "LOOM.B": { kind: "BOARDS" },
  LIPS: { kind: "OUT", vy: 1000, h: 0.66, fy: 2500, post: [-200, 1300], pw: 100, beam: [-100, 20], gate: [860, 1400, 230], moon: [900, 480, 120], lan: [1000, 1800], reeds: [120, 1800, 2] },
  PAINT: { kind: "SIDE", vx: 500, vy: 760, h: 0.767, f: 2000, end: 6.2, wall: 1, edge: 0.95, gate: [668, 958, 143], moon: [790, 590, 74], lan: [950, 1130], reeds: [1040, 1150, 0.9] },
  "TICKLE.A": { kind: "SIDE", vx: 520, vy: 700, h: 0.8, f: 2600, end: 6.6, wall: 1, edge: 0.7, gate: [905, 1057, 255], moon: [700, 520, 88], lan: [1055, 1330], reeds: [780, 1130, 0.8] },
  "TICKLE.B": { kind: "SIDE", vx: 520, vy: 700, h: 0.776, f: 3000, end: 6.6, wall: 0.9, edge: 0.7, gate: [800, 1060, 230], moon: [690, 480, 104], lan: [1000, 1400], reeds: [1050, 1300, 1.1] },
  "CALLED.B": { kind: "SIDE", vx: 470, vy: 860, h: 0.84, f: 1800, end: 6.4, wall: 1.05, edge: 1.0, gate: [715, 1052, 134], moon: [860, 520, 66], lan: [940, 1190], reeds: [1050, 1230, 0.9], lamp: [270, 1690, 0.9] },
  "SIDE.B": { kind: "SIDE", vx: 400, vy: 900, h: 0.888, f: 1900, end: 5.6, wall: 0.85, edge: 1.0, gate: [800, 1100, 140], moon: [900, 560, 78], lan: [985, 1290], reeds: [1060, 1330, 1], lamp: [130, 1790, 1] },
  "MORN.A": { kind: "SIDE", vx: 520, vy: 760, h: 0.777, f: 2000, end: 6.2, wall: 1, edge: 0.95, gate: [705, 958, 143], moon: [860, 470, 80], lan: [945, 1130], reeds: [1040, 1150, 0.9] },
  "MORN.B": { kind: "SIDE", vx: 520, vy: 760, h: 0.756, f: 3000, end: 6.4, wall: 0.95, edge: 0.75, gate: [850, 1060, 220], moon: [840, 420, 100], lan: [1010, 1370], reeds: [1060, 1340, 1.2] },
  "POUR.A": { kind: "SIDE", vx: 480, vy: 760, h: 0.793, f: 2000, end: 6.2, wall: 1, edge: 0.95, gate: [690, 960, 143], moon: [880, 460, 74], lan: [930, 1140], reeds: [1040, 1160, 0.9], lamp: [190, 1660, 0.9] },
  "POUR.B": { kind: "SIDE", vx: 480, vy: 740, h: 0.78, f: 2800, end: 6.4, wall: 0.9, edge: 0.75, gate: [820, 1030, 210], moon: [880, 430, 96], lan: [1010, 1330], reeds: [1060, 1320, 1.2] },
  "BEG.A": { kind: "SIDE", vx: 430, vy: 820, h: 1.44, f: 2000, end: 6.2, wall: 0.95, edge: 0.95, ceil: 2.95, gate: [760, 1112, 143], moon: [900, 520, 74], lan: [960, 1330], reeds: [1050, 1390, 1] },
  "BEG.B": { kind: "SIDE", vx: 430, vy: 800, h: 1.437, f: 2600, end: 6.4, wall: 0.85, edge: 0.85, ceil: 2.95, gate: [830, 1172, 183], moon: [900, 470, 90], lan: [1010, 1480], reeds: [1060, 1540, 1.2] },
  TAKEN: { kind: "SIDE", vx: 430, vy: 820, h: 1.49, f: 2600, end: 6.4, wall: 0.85, edge: 0.8, ceil: 2.95, gate: [740, 1210, 187], moon: [900, 520, 90], lan: [990, 1520], reeds: [1060, 1600, 1.2] },
  "SIDE.A": { kind: "STAGE", vy: 1000, m: 447, fy: 1332, lip: 1376, ground: 1600, post: [120, 420, 890], door: [440, 870], eave: 470, moon: [150, 300, 66], lan: [250, 1560], reeds: [1000, 1640, 1.1], lamp: [510, 1318, 0.55] },
  "BOY.A": { kind: "GATE", open: [205, 885, 395, 1440], vy: 960, moon: [560, 520, 84] },
  "BOY.B": { kind: "GATE", open: [420, 1050, 400, 1560], vy: 1080, moon: [735, 520, 70] },
  "CALLED.A": { kind: "GATE", open: [280, 960, 380, 1560], vy: 900, moon: [470, 560, 92] },
  LUTE: { kind: "BOARDS", top: true },
};
for (const k in LAY) if (LAY[k].like) LAY[k] = { ...LAY[LAY[k].like] };
export const layOf = (view) => { const L = LAY[view] ?? LAY[view + ".A"]; if (!L) throw new Error(`ho porch: no view "${view}" (have ${Object.keys(LAY).join(", ")})`); return L; };
// SIDE camera: X metres right of the camera, Y over the boards, Z depth -> screen
export const cam3 = (L) => (X, Y, Z) => [L.vx + (L.f * X) / Z, L.vy + (L.f * (L.h - Y)) / Z];
