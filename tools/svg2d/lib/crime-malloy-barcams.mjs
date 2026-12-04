// Iron Mike Malloy: set A cameras, part 2 (builder, 4 Dec 2026). Every camera of DESIGN-SETS.md A not already in BARCAM, plus the
// moved / new cameras the shot specs (SHOT-SPEC-P1..P3 "CAMERA:" and "WHERE:" lines) name. Pixel targets in the spec win over the table.
// USAGE
//   import { CAM_ALL, camFor, CAM_INFO, BARCAM2 } from "./crime-malloy-barcams.mjs";
//   barSet(camFor("A13s25"), t, { light: "N" })       camFor(id) throws on an unknown id; CAM_ALL = { ...BARCAM, ...BARCAM2 }
//   CAM_INFO[id] = { C, T, f3, shots, note }          eyeHits(C) -> names of the boxes the eye is inside ([] = clear)
// IDS (design table first, then the spec moves; "S" = shot number)
//   A0 (S01, S02; A0 is also the frame-0 axis to reuse for non-flat plates)   A3 (S06, S19c)   A5 (S11, S13)   A6 (S12)   A8 (S09)
//   A9 (S15, S16)   A10 (S17)   A11 (table top-down, S54 first plan)   A11s20 (S20 high 3/4)   A11low (S54 shoes, C y 0.35)
//   A11h (S54, P3 spec)   A13 (S23 table, eye inside Mike)   A13s23 (S23 eye moved out of Mike)   A13s25 (S25 top-down, pitch -85)
//   A1D (S47)   A1E (S48)   A2L (A2 swung left = room.mjs CAMS.A2L)   A2c (S28 clock-Mike line)   A2p (S50 placed, solved, see note)
//   A7c (S53)   A7m (S22 aim on the pair)   A7box (S18 aim on the box)   A9b (S51b)   A12b (S36, P2)   A12b46 (S46, P3: the P3 spec ALSO
//   calls its camera "A12b"; renamed here, report to the director)   A12c (S37)   A12d (S38 lowered)   A12e (S39 OTS NW)   A14 (S40)
//   A1m (S24 aim on Mike)   A1n (S26 push on the bite)   A1s49 (S49 aim lowered)   A4L (S29 behind-bar-left)
import { mkCam } from "./crime-malloy-bar.mjs";
import { BARCAM } from "./crime-malloy-bar.mjs";

const defs = [
  // id, C, T, f3, shots, note
  ["A0", [1.55, 1.17, 0.35], [-0.35, 1.12, 4.5], 820, "S01 S02", "frame-0 axis; eye 1.17, head 1.3 m. The design's 'bar top extended to z 0.40 cheat plane' is NOT in the set (bar file not mine)"],
  ["A3", [0.6, 1.55, 2.6], [0.6, 1.55, 0.0], 1100, "S06 S19c", "shelf track: move C and T x 0.2 -> 2.2 together"],
  ["A5", [-0.5, 2.35, 5.3], [-0.2, 0.76, 4.1], 900, "S11 S13", "table top-down 53 deg"],
  ["A6", [-0.5, 1.30, 5.0], [-0.3, 0.78, 4.35], 1200, "S12", "seal"],
  ["A8", [-1.6, 1.55, 3.0], [0.6, 1.45, 1.2], 900, "S09", "Tony glare"],
  ["A9", [0.4, 1.50, 4.0], [-2.4, 1.75, 2.6], 950, "S15 S16", "Murphy + stair"],
  ["A10", [-2.9, 1.35, 7.1], [0.0, 1.30, 1.0], 950, "S17", "stove"],
  ["A11", [2.0, 2.60, 2.9], [2.0, 0.0, 2.7], 900, "(S20, S54 first plan)", "pitch -86, screen up = +z (street side at top)"],
  ["A11s20", [2.0, 1.9, 3.2], [2.0, 0, 2.4], 900, "S20", "A11 lowered so faces read, pitch -67 (SHOT-SPEC-P1 S20)"],
  ["A11low", [2.0, 0.35, 2.9], [2.0, 0.0, 2.876], 900, "S54 alt", "table: lower, C y 0.35, shoes; pitch -86 kept (T z nudged from 2.7 to 2.876 to hold the angle)"],
  ["A11h", [2.8, 2.4, 3.6], [2.1, 0.6, 2.0], 900, "S54", "high 3/4 (SHOT-SPEC-P3)"],
  ["A13", [1.7, 1.45, 2.3], [1.85, 1.08, 1.45], 1100, "S49 (table)", "table values; the eye sits inside Mike at the end stool (see eyeHits)"],
  ["A13s23", [1.45, 1.55, 2.35], [1.85, 1.08, 1.45], 1100, "S23", "eye moved out of Mike"],
  ["A13s25", [1.75, 1.75, 1.55], [1.85, 1.07, 1.48], 1100, "S25", "top-down pitch -85, screen up = +z"],
  ["A1D", [1.4, 1.45, 0.25], [2.65, 1.10, 7.4], 900, "S47", "A1 eye aimed at the door"],
  ["A1E", [2.05, 1.55, 0.35], [2.6, 1.25, 6.0], 1000, "S48", "OTS from behind the bar end"],
  ["A2L", [1.5, 1.3, 0.3], [-3.4, 1.9, 3.0], 1500, "(room.mjs CAMS.A2L)", "A2 swung left"],
  ["A2c", [2.55, 1.25, 0.35], [0.9, 1.85, 7.3], 1600, "S28", "A2 swung onto the clock-Mike line (take f3 1800 if the clock < 170 px)"],
  ["A2p", [2.5, 1.8, 0.3], [0.8, 0.8, 7.3], 1700, "S50", "SOLVED, not exact: Mike head (680,1180)+clock (430,520)+head 230 px+clock >=170 px cannot all hold from behind the bar; this lands head ~(669,1102) 249 px, clock ~(442,629) ~150 px, eye high at y 1.8"],
  ["A7c", [1.2, 1.5, 3.4], [2.1, 1.5, 0.0], 1000, "S53", "A7 moved in"],
  ["A7m", [0.2, 1.45, 4.4], [1.6, 1.25, 2.0], 950, "S22", "aim moved to the pair"],
  ["A7box", [0.2, 1.45, 4.4], [0.9, 1.07, 1.4], 1100, "S18", "retargeted to the box"],
  ["A9b", [-1.6, 1.6, 6.8], [-2.5, 1.8, 2.6], 800, "S51b", "Murphy toward the stair"],
  ["A12b", [-1.3, 1.40, 3.2], [2.65, 1.15, 7.4], 1000, "S36", "A12 moved behind the table (P2)"],
  ["A12b46", [2.3, 1.45, 1.35], [1.2, 1.15, 7.4], 800, "S46", "P3's 'A12b': above the bar end looking at the street wall"],
  ["A12c", [0.5, 1.40, 3.9], [2.65, 1.20, 7.2], 1000, "S37", "A12 axis moved in"],
  ["A12d", [0.9, 1.15, 4.4], [2.3, 1.10, 6.5], 1000, "S38", "A12 lowered so Mike is > 1/3 frame"],
  ["A12e", [-1.5, 1.35, 4.6], [1.8, 1.30, 5.8], 1000, "S39", "OTS from behind chair NW"],
  ["A14", [-0.6, 1.45, 2.2], [1.9, 1.25, 1.4], 1000, "S40", "both men; Tony close"],
  ["A1m", [1.6, 1.40, 0.45], [2.0, 1.35, 2.4], 1000, "S24", "A1 aim onto Mike"],
  ["A1n", [1.6, 1.40, 0.45], [2.1, 1.40, 2.1], 1500, "S26", "A1 push on the bite"],
  ["A1s49", [1.6, 1.40, 0.45], [1.9, 1.05, 3.0], 900, "S49", "A1 aim lowered"],
  ["A4L", [-1.7, 1.50, 0.50], [-2.1, 1.55, 7.4], 950, "S29", "behind-bar-left, start of the S29 move"],
];
export const CAM_INFO = {}, BARCAM2 = {};
for (const [id, C, T, f3, shots, note] of defs) { CAM_INFO[id] = { C, T, f3, shots, note }; BARCAM2[id] = mkCam(C, T, f3); }
export const CAM_ALL = { ...BARCAM, ...BARCAM2 };
export const camFor = (id) => { const k = CAM_ALL[id]; if (!k) throw new Error("camFor: unknown camera " + id); return k; };

// eye-vs-geometry boxes (x0, y0, z0, x1, y1, z1), from crime-malloy-bar.mjs furniture + DESIGN-SETS marks
export const EYE_BOXES = [
  ["bar body", [-2.0, 0, 1.15, 2.64, 1.07, 1.80]], ["back-bar", [-2.0, 0, 0, 2.6, 0.95, 0.45]], ["shelf boards", [0.4, 1.38, 0, 2.4, 1.82, 0.22]],
  ["table", [-0.9, 0, 3.9, 0.3, 0.80, 5.1]], ["stove", [-2.95, 0, 5.45, -2.25, 1.0, 6.15]], ["crates", [-1.5, 0, 6.8, -0.5, 0.9, 7.4]],
  ["stool 0", [-1.48, 0, 1.97, -1.12, 0.8, 2.33]], ["stool 1", [-0.58, 0, 1.97, -0.22, 0.8, 2.33]], ["stool 2", [0.32, 0, 1.97, 0.68, 0.8, 2.33]],
  ["stool 3", [1.17, 0, 1.97, 1.53, 0.8, 2.33]], ["stool 4", [2.02, 0, 1.97, 2.38, 0.8, 2.33]],
  ["Mike end stool (leaning on the bar)", [1.65, 0, 1.6, 2.75, 1.7, 2.5]], ["Tony behind bar", [0.6, 0, 0.5, 1.2, 1.85, 1.1]],
  ["chair NW Red", [-1.1, 0, 4.75, -0.6, 1.3, 5.25]], ["chair N Undertaker", [-0.55, 0, 4.95, -0.05, 1.3, 5.45]], ["chair NE Fruit", [0, 0, 4.75, 0.5, 1.3, 5.25]],
  ["chair S Tony", [-0.55, 0, 3.55, -0.05, 1.3, 4.05]],
];
export const ROOM_BOX = [-3.4, 0.05, 0.05, 3.4, 2.7, 7.35];   // walls x +-3.4, z 0..7.4, eaves 2.7
export const eyeHits = (C) => { const out = EYE_BOXES.filter(([, b]) => C[0] > b[0] && C[0] < b[3] && C[1] > b[1] && C[1] < b[4] && C[2] > b[2] && C[2] < b[5]).map(([n]) => n); const r = ROOM_BOX; if (C[0] < r[0] || C[0] > r[3] || C[1] < r[1] || C[1] > r[4] || C[2] < r[2] || C[2] > r[5]) out.push("outside the room shell"); return out; };
