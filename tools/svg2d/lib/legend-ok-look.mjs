// Okiku (the doll, Hokkaido, Japan): THE LOOK. Director + coder: Opus 5.6, 30 Dec 2026. Truth = storyboards/series/legend/okiku/design/DESIGN.md.
// ============================== USAGE ==============================
//   import * as OK from "./legend-ok-look.mjs";   per frame: OK.resetIds(); OK.mood("lamp") FIRST; ... draw ...; <svg viewBox="0 0 1080 1920"> with OK.defs(); then OK.vignette() + OK.grain(seed)
//   mood(a, b = a, u = 0)   "lamp" 1-7 gold lamp against snow blue | "morning" 8-10 white snow light | "low" 11-16 lamp low, blue window | "hair" 17-20 black and red | "gold" 21-23 the door is open | "snow" 24-29 | "temple" 30-31
//   C   colours after the last mood(): people skin.. | jacket jacketS jacketL star | gown gownS | sock | kimono (Mama) indigo indigoS indigoL apron apronS shawl | today coat..
//       doll: red redS redL mum collar collarS obi obiS obiL porc porcS porcL porcD stain | room: wall wood floor paper quilt ..
//   HAIR(mood) = the tones of the doll's hair: ink f m l h (h = the cold line on it)
//   COLOUR RULE: her red is the only strong red. No blood anywhere.
// ===================================================================
import * as OI from "./legend-oi-look.mjs";
import * as BT from "./legend-bt-look.mjs";
import * as HM from "./legend-hm-look.mjs";
import { resetIds as figIds } from "./folklore/base/figure.mjs";
export const { cv, curve, brush, brushD, fillP, line, oval, clipTo, along, W, H, mix, lerp, clamp, hash, uid, defs, vignette, grain, TAU, D2R, R1, R2, ss, sm, rect, polyD, poly, lines, shape, cam, grp, g, K, hit, shake, flick, L2, shade } = OI;
export const INK = "#12101e", mul = HM.mul;
export const resetIds = () => { OI.resetIds(); BT.resetIds(); figIds(); };
export const L = { straw: "#f5bd5e", core: "#fff0c0", moon: "#a9c4e8", snow: "#dfe9ff", tear: "#e6f3ff", warm: "#ffcf7a", day: "#f4f7ff" };
export const glow = OI.glow;
const PEOPLE = {
  skin: "#f9d3b0", skinS: "#d0937a", skinL: "#ffe8c8", mskin: "#f3c9a6", mskinS: "#bb8472", mskinL: "#ffe0be", blush: "#e5766c", lip: "#c8605c", mouthIn: "#5a2230", tongue: "#c4585c", hair: "#1c1826", hairS: "#0f0c18", hairL: "#4b4666",
  jacket: "#e3a92f", jacketS: "#a96c22", jacketL: "#f6cb5e", star: "#fff2cf", gown: "#efe6d6", gownS: "#b3a6a8", sock: "#8f8b92", sockS: "#5d5a66", ribbon: "#ffcf3a", ribbonS: "#c48a1c",
  indigo: "#33508a", indigoS: "#1f3058", indigoL: "#5274b2", apron: "#f1ebdf", apronS: "#b2a8b0", shawl: "#93877f", shawlS: "#5f565a", scarf: "#a2452f", scarfS: "#6a2a22", boot: "#c39a55", bootS: "#7d5a30",
  coat: "#86b4d6", coatS: "#4f7ba6", coatL: "#b4d6ec", jeans: "#36446e", jeansS: "#222b4a",
};
const DOLL = { red: "#8e1f2e", redS: "#51101f", redL: "#b83a44", mum: "#e8cfae", mumS: "#b98a72", collar: "#ece0c4", collarS: "#a8967e", obi: "#b98a3a", obiS: "#6f4c20", obiL: "#e0b75c", porc: "#eee6d4", porcS: "#b9ab9c", porcL: "#fffaf0", porcD: "#786a68", stain: "#9a7440", crack: "#1a1218", lipR: "#b4202c", lipS: "#6c1220", tooth: "#e6dab8", toothS: "#a08c66" };
const ROOM = {
  wall: "#8a8274", wallL: "#a79c86", wallD: "#5a5458", wood: "#6a4430", woodL: "#94643f", woodD: "#3c2620", floor: "#b39a5c", floorL: "#cfb878", floorD: "#7f6a42", hem: "#4b6a48", paper: "#e6d2a6", paperS: "#b59c78", paperL: "#fbeec6", patch: "#cfae86",
  quilt: "#2d4f86", quiltS: "#1a2f5a", wave: "#dfe8ee", sheet: "#ece6da", sheetS: "#aaa6b2", night: "#152a5c", nightL: "#2f5490", frost: "#cfe4f8", iron: "#5d5a68", ironL: "#a09cac", ironD: "#2a2632", steel: "#8d93a2", steelL: "#eef3fb", thread: "#b02c30",
  altar: "#4a2c22", altarL: "#7c4c30", altarD: "#27150f", bowl: "#c9bda6", sandal: "#b7352f", snow: "#b9cdf0", snowL: "#e8f1ff", snowS: "#7f98cc", snowD: "#4a62a0", cedar: "#1b2a4c", cedarL: "#33497a", cedarD: "#101a34", stone: "#7a86a6", stoneL: "#a9b6d2", stoneD: "#4a5476", lampP: "#ffd88a", box: "#a87a4a", boxS: "#6b4628", boxL: "#d2a56a",
};
//            people: multiply, towards, how much          doll                          room
const T = {
  lamp: [["#fff2e2", "#3a3a78", .06], ["#fff0e0", "#262a5c", .08], ["#dcc3b0", "#1a2050", .24]],
  morning: [["#ffffff", "#dfe9ff", .08], ["#ffffff", "#dfe9ff", .06], ["#fbf8f4", "#e6eeff", .16]],
  low: [["#e6d4e0", "#232a68", .16], ["#e6d2da", "#1a1e50", .16], ["#8f8cb4", "#0e1540", .42]],
  hair: [["#ffe6da", "#3a1430", .1], ["#f6e2dc", "#200c22", .12], ["#7a5a72", "#120a20", .56]],
  gold: [["#fff3d8", "#ffb84c", .06], ["#f6e2d0", "#50304c", .1], ["#ffe6b6", "#ff9e3c", .1]],
  snow: [["#e4e6f8", "#2a3f8c", .1], ["#b9c4ee", "#16245c", .18], ["#b6c4f0", "#14235e", .22]],
  temple: [["#f4e4d2", "#4a3440", .1], ["#f2e2d4", "#3a2432", .1], ["#b89c8c", "#2a1a24", .32]],
};
export const C = {}; let A = "lamp", B = "lamp", U = 0;
export function mood(a = "lamp", b = a, u = 0) {
  if (!T[a] || !T[b]) throw new Error(`ok-look: no mood "${a}" / "${b}"`); A = a; B = b; U = clamp(u); BT.mood("home");
  for (const [S, i] of [[PEOPLE, 0], [DOLL, 1], [ROOM, 2]]) for (const k in S) { const c = [A, B].map((m) => mix(mul(S[k], T[m][i][0]), T[m][i][1], T[m][i][2])); C[k] = U > 0 && A !== B ? mix(c[0], c[1], U) : c[0]; }
  for (const k of ["lampP"]) C[k] = mix(C[k], ROOM[k], .75);
  // the head engine of Betobeto-san reads its colours from BT.M: ours go in
  Object.assign(BT.M, { skin: C.skin, skinS: C.skinS, skinL: C.skinL, blush: C.blush, lip: C.lip, mouthIn: C.mouthIn, tongue: C.tongue, hair: C.hair, hairS: C.hairS, hairL: C.hairL, sheen: C.hairL }); BT.E.ink = INK;
  return C;
}
export const moodNow = () => [A, B, U];
const HT = { lamp: ["#020308", "#070b16", "#0f1729", "#22365a", "#5c82b4"], morning: ["#080a14", "#121828", "#1c2740", "#3a5078", "#90acd2"], low: ["#020309", "#060a15", "#0c1427", "#1d3055", "#4c74ac"], hair: ["#020206", "#070912", "#0e1424", "#22365a", "#6288bd"], gold: ["#060509", "#0f1018", "#1a1e2c", "#3a4258", "#a89078"], snow: ["#03040c", "#090f20", "#101b36", "#26406e", "#6f98d2"], temple: ["#040407", "#0b0d16", "#131926", "#2b3a56", "#7f97b6"] };
export const HAIR = () => { const a = HT[A], b = HT[B]; const q = a.map((c, i) => (U > 0 && A !== B ? mix(c, b[i], U) : c)); return { ink: q[0], f: q[1], m: q[2], l: q[3], h: q[4] }; };
mood();
export const ink = (d, f, w = 8, c = INK) => `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${R1(w)}" stroke-linejoin="round"/>`;
export const lin = (id, stops, a = [0, 0, 0, 1], u = "objectBoundingBox") => `<linearGradient id="${id}" gradientUnits="${u}" x1="${R1(a[0])}" y1="${R1(a[1])}" x2="${R1(a[2])}" y2="${R1(a[3])}">${stops.map(([o, c, p]) => `<stop offset="${o}" stop-color="${c}"${p !== undefined ? ` stop-opacity="${p}"` : ""}/>`).join("")}</linearGradient>`;
export const rad = (id, x, y, r, stops, tr = "") => `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${R1(x)}" cy="${R1(y)}" r="${R1(r)}"${tr ? ` gradientTransform="${tr}"` : ""}>${stops.map(([o, c, p]) => `<stop offset="${o}" stop-color="${c}"${p !== undefined ? ` stop-opacity="${p}"` : ""}/>`).join("")}</radialGradient>`;
