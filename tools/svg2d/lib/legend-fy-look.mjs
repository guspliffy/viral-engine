// The ladle (Funayurei, Japan): THE LOOK. Director, 23 Dec 2026. Truth: storyboards/series/legend/ladle/design/ref (keys I1, I6, I7, monster sheet, cast sheet) + design/DESIGN.md. On folklore/look.mjs makeLook (La Lechuza way), built like legend-tt-look.
// ============================== USAGE ==============================
//   import * as FY from "./legend-fy-look.mjs";   per frame: FY.resetIds(); FY.mood("lamp") FIRST; ... sea, dead, boat, people ...; one <svg viewBox="0 0 1080 1920"> with FY.defs(); then FY.grade() + FY.vignette() + FY.grain(seed)
//   mood(a, b = a, u = 0)   "lamp" (night, inside the lantern's pool: warm people, warm wood; the base) | "sea" (night, away from the lamp: ice blue and teal black) | "under" (below the surface, looking down) | "dark" (30: the lantern has gone out) | "dawn" (31-35: blue grey, one thin line of light)
//   M  colours after the last mood(), always the same object:
//      living skin: skin skinS skinL blush lip (Nami) | gskin gskinS gskinL (Grandpa) | hair hairS sheen | ghair ghairS (his beard) | cloth clothD (his twisted head cloth)
//      Nami: jacket jacketD jacketL stitch patchA (mustard) patchB (rust BROWN, never red) patchC (blue grey) rope ropeD trouser trouserD      Grandpa: green greenD greenL wave (pattern) straw strawD strawL gtrouser gtrouserD
//      the drowned: dskin dskinS dskinD (hollows) dskinL | dlip (dark rim of the mouth) hole (mouth, belly, eye caves) | robe robeD robeL | robeP (rotten patch) dhair dhairS | shell shellD shellL (barnacles) | drope dropeD net netD float floatD floatL
//      far1 far1D far2 far2D = the second and third row in the fog (skin and shade; the robe there = robeD mixed with fog)
//      boat: wood woodD woodL woodDD (gaps) board boardD boardL (floor) | good ladle: cedar cedarD cedarL cedarDD | old ladle: old oldD oldL oldDD string
//      cord cordD cordL (the ONLY red of the film: two cords, nothing else) | paper paperD paperL (lantern skin) iron
//      water: deep sea seaL glint foam foamD | spray sprayL (water in the lamp's light: golden) | fog fog2 | sky sky2 far (the shore's black land) | sand sandD sandL wet (wet sand)
//   MORE COLOURS for a set: const K = FY.palette({ wall: { lamp: "#..", dawn: "#..", all: "#.." }, ... }) -> follows mood() (a missing mood is mixed from `all`). No hex in drawing code.
//   E  constants: ink, white, iris, pin (the drowned's one white pinpoint), pinGlow, tear, rimIce (their 4 px rim), rimLamp, lamp, lampL, shoreLamp, shoreLampL
//   ink, wob, patches, dabs, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix), lightBlobs: the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink #0d141c round every shape, 7-9 px at k 400, 5-6 px at k 250 (0.02 hh, min 3 px), swelling and thinning; inner lines half of that. Nets, waves and stitches = one <pattern> per cloth per frame where it can be.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#0d141c";
export const MOODS = { lamp: 0, sea: 1, under: 2, dark: 3, dawn: 4 };
const NAMES = Object.keys(MOODS);
const TH = [0.7, 0.8, 0.95, 0.9, 0.5];
const GRADE = ["#ffffff", "#ecf4ff", "#dcecf6", "#dfe8fa", "#f3f7fb"];
const TURN = [null, ["#16407a", 0.24], ["#0a3a56", 0.42], ["#12264e", 0.5], ["#8ba6b8", 0.24]];
// base = in the lamp's light; { mood: override }
const SRC = {
  skin: ["#eab184", { sea: "#c99f92", dark: "#7d7488", dawn: "#d8ab92" }], skinS: ["#b06f52", { sea: "#7a5c72", dark: "#4a4866", dawn: "#94707a" }], skinL: ["#fdd9a6", { sea: "#e8c0a0", dark: "#9c98ac", dawn: "#f0cdb4" }], blush: "#d8775a", lip: "#9c4a40",
  gskin: ["#c98a62", { sea: "#a57c74", dark: "#665f78", dawn: "#b48a7a" }], gskinS: ["#8b5440", { sea: "#5f4a62", dark: "#3c3c5a", dawn: "#775a66" }], gskinL: ["#ebb680", { sea: "#c89c86", dawn: "#d3aa94" }],
  hair: ["#1c1a26", { sea: "#141a30", dawn: "#232634" }], hairS: ["#0f0e17", { sea: "#0a0e1e" }], sheen: ["#5a5672", { sea: "#4a6490", dawn: "#66738e" }], ghair: ["#f0e8da", { sea: "#c3cbe0", dark: "#8d98b8", dawn: "#dde3ea" }], ghairS: ["#b9a690", { sea: "#7e88ac", dark: "#586488", dawn: "#98a4b4" }], cloth: ["#f3e8d2", { sea: "#c8d0e2", dark: "#8f9aba", dawn: "#e2e6ea" }], clothD: ["#b89c78", { sea: "#7f8bb0", dark: "#56628a", dawn: "#9aa5b2" }],
  jacket: ["#48658c", { sea: "#3a5a86", dark: "#28416c", dawn: "#486a94" }], jacketD: ["#293f5e", { sea: "#1f3556", dark: "#182848", dawn: "#2c4666" }], jacketL: ["#7c9ab8", { sea: "#6489b4", dawn: "#7f9fbf" }], stitch: ["#c9d8e6", { dark: "#7088ac" }], patchA: ["#cf9a36", { sea: "#a98a4c", dark: "#66643e", dawn: "#b5934e" }], patchB: ["#8f5a38", { sea: "#745248", dark: "#474040", dawn: "#80604c" }], patchC: ["#7d8fa4", { dark: "#48587a" }], rope: ["#d2ac6a", { sea: "#a7977c", dark: "#66686e", dawn: "#bba582" }], ropeD: ["#86643a", { sea: "#625c5a", dawn: "#786a5c" }], trouser: ["#4d4650", { sea: "#3a3d54" }], trouserD: ["#2c2833", { sea: "#212539" }],
  green: ["#2f6b4c", { sea: "#2a5a54", dark: "#20413f", dawn: "#3c6654" }], greenD: ["#1a4230", { sea: "#17353a", dark: "#14272e", dawn: "#24423a" }], greenL: ["#5c9c70", { sea: "#4f8c86", dawn: "#6a9480" }], wave: ["#e6e0c6", { sea: "#a9bcc4", dark: "#5e7484", dawn: "#c4ccc8" }], straw: ["#d3ab5c", { sea: "#a3966c", dark: "#62645c", dawn: "#b9a272" }], strawD: ["#86602e", { sea: "#5c5648", dark: "#3a3e44", dawn: "#74644a" }], strawL: ["#f3d58c", { sea: "#cdc49a", dawn: "#dccb9e" }], gtrouser: ["#443c44", { sea: "#33364a" }], gtrouserD: ["#27222a", { sea: "#1c2032" }],
  dskin: ["#b9bfae", { sea: "#8fa5a9", under: "#7793a0", dark: "#4c6478", dawn: "#a2b1b8" }], dskinS: ["#77827c", { sea: "#50697a", under: "#3c5a70", dark: "#2a3e54", dawn: "#6b7f8c" }], dskinD: ["#343e42", { sea: "#1f3040", under: "#142a3c", dark: "#132231", dawn: "#3b4c58" }], dskinL: ["#e6e2c8", { sea: "#c6dce0", under: "#a4c6d2", dark: "#7290a6", dawn: "#d3dee2" }], dlip: ["#4d4a50", { sea: "#33404e" }], hole: ["#05090e", { dawn: "#101a22", under: "#030810" }],
  robe: ["#394a62", { sea: "#2a4260", under: "#1f3e60", dark: "#1a2c48", dawn: "#46586e" }], robeD: ["#1d2939", { sea: "#152437", under: "#0f2136", dark: "#0f1a2c", dawn: "#2b3a4c" }], robeL: ["#637891", { sea: "#4f7295", under: "#3f6f90", dawn: "#6f8498" }], robeP: ["#6d6458", { sea: "#4c5660" }], dhair: ["#161a20", { sea: "#0e1622" }], dhairS: ["#0a0d12", { sea: "#070c14" }], shell: ["#d3c6a4", { sea: "#a9b4ae", under: "#8ea8ac", dawn: "#b9bfb8" }], shellD: ["#7d705c", { sea: "#586670", under: "#446070" }], shellL: ["#f3ead0", { sea: "#d6e2de" }], drope: ["#a58a5c", { sea: "#77776c", under: "#5e7274", dawn: "#8c8876" }], dropeD: ["#584830", { sea: "#3c4246", under: "#2c4048" }], net: ["#8f8a64", { sea: "#6c8078", under: "#527478" }], netD: ["#4a4a38", { sea: "#33464a" }], float: ["#3f8f7e", { sea: "#2f7c80" }], floatD: ["#1d4e4c", { sea: "#164450" }], floatL: ["#a6e0c8", { sea: "#8cd2d4" }],
  far1: ["#5d7078", { sea: "#4c6676", under: "#3a5a6e", dark: "#2c4254", dawn: "#8da0aa" }], far1D: ["#2b3c48", { sea: "#223646", under: "#173046", dark: "#17283a", dawn: "#64788a" }], far2: ["#32454f", { sea: "#2a4050", under: "#1e3c50", dark: "#1a2c3c", dawn: "#a4b2b8" }], far2D: ["#1a2832", { sea: "#162634", under: "#0e2234", dark: "#101e2c", dawn: "#8294a0" }],
  wood: ["#a46c3e", { sea: "#785848", dark: "#3c4250", dawn: "#8a6e58" }], woodD: ["#633c28", { sea: "#3c3440", dark: "#242a3a", dawn: "#4e4a4c" }], woodL: ["#dda260", { sea: "#97826e", dark: "#5a6472", dawn: "#a59c90" }], woodDD: ["#2f1c18", { sea: "#1a1a26", dark: "#121826", dawn: "#2a2c34" }], board: ["#94623c", { sea: "#5e4c4a", dark: "#363c4a", dawn: "#70665f" }], boardD: ["#573626", { sea: "#352f3c", dark: "#202636", dawn: "#474548" }], boardL: ["#c68c54", { sea: "#857264", dawn: "#958c80" }],
  cedar: ["#eab45c", { sea: "#c9a468", dark: "#7f7a6c", dawn: "#d3aa6c" }], cedarD: ["#a06a30", { sea: "#7c6248", dark: "#4a4c50", dawn: "#8f7050" }], cedarL: ["#ffe3a0", { sea: "#ecd6a2", dark: "#a9aca2", dawn: "#f0d8a8" }], cedarDD: ["#5c361c", { sea: "#40322e", dark: "#282c38", dawn: "#4c3c34" }], old: ["#62636a", { sea: "#50586a" }], oldD: ["#35363e", { sea: "#292f40" }], oldL: ["#93949a", { sea: "#8290a4" }], oldDD: ["#1a1b22", { sea: "#131824" }], string: ["#8f8876", { sea: "#6f747a" }],
  cord: ["#d9202c", { sea: "#cf1f38", under: "#b81c3a", dark: "#9c1c3c", dawn: "#c92534" }], cordD: ["#7c0f1c", { sea: "#6e0e26", dark: "#520e28", dawn: "#74141f" }], cordL: ["#ff6a58", { sea: "#f4606a", dark: "#c04460", dawn: "#f06a62" }], paper: ["#ffdf9c", { dark: "#54607c", dawn: "#c4c0b4" }], paperD: ["#d98f42", { dark: "#343e5a", dawn: "#8c8a86" }], paperL: ["#fff6d4", { dark: "#6c7a96", dawn: "#e0ded4" }], iron: "#2c2a30",
  deep: ["#050d14", { sea: "#040b15", under: "#030a14", dark: "#040a16", dawn: "#24343e" }], sea: ["#12242e", { sea: "#0f2434", under: "#0a2436", dark: "#0c1c2e", dawn: "#4c626e" }], seaL: ["#2f4a54", { sea: "#28506a", under: "#1a4a62", dark: "#1e3a56", dawn: "#7c929c" }], glint: ["#8fb0b4", { sea: "#8cc0d8", under: "#5e9cb4", dark: "#5a84a8", dawn: "#c2d2d6" }], foam: ["#d8e2dc", { sea: "#c6dcea", dark: "#8aa6c4", dawn: "#e6ecec" }], foamD: ["#7f959a", { sea: "#6a8ca6", dark: "#48658a", dawn: "#a3b2b8" }], spray: ["#f0b458", { sea: "#a9c9da", dark: "#6484a4", dawn: "#c8d4d8" }], sprayL: ["#fff0b8", { sea: "#eaf8ff", dark: "#a4c0dc", dawn: "#f4f8f8" }],
  fog: ["#33474f", { sea: "#2c4656", under: "#123048", dark: "#22364c", dawn: "#aab7bb" }], fog2: ["#1c2c34", { sea: "#182c3c", under: "#0a2034", dark: "#142436", dawn: "#c9d2d2" }], sky: ["#0a141c", { sea: "#0a1624", under: "#020812", dark: "#081220", dawn: "#64757f" }], sky2: ["#22343c", { sea: "#1e3646", dark: "#162a40", dawn: "#a7b4b8" }], far: ["#0b1218", { sea: "#0a131e", dark: "#07101c", dawn: "#4c5c66" }],
  sand: ["#6c5a48", { sea: "#46484e", dark: "#262e3c", dawn: "#7e7468" }], sandD: ["#40342e", { sea: "#2a2e38", dark: "#181f2c", dawn: "#565450" }], sandL: ["#9c8260", { sea: "#686c70", dawn: "#a39a8c" }], wet: ["#33302e", { sea: "#1e2832", dark: "#121b28", dawn: "#4c5256" }],
};
export const E = { ink: INK, white: "#fbf4e6", iris: "#2a1a18", pin: "#ffffff", pinGlow: "#c8ecff", tear: "#d8ecff", rimIce: "#8fd6f2", rimLamp: "#ffc668", rimDawn: "#e4eef0", lamp: "#ffc05a", lampL: "#fff0b4", shoreLamp: "#ffab42", shoreLampL: "#ffe49a", vig: "#04080f" };
const rowOf = (base, o) => NAMES.map((m, i) => o[m] || (TURN[i] ? mix(base, TURN[i][0], TURN[i][1]) : base));
const TABLE = Object.entries(SRC).map(([k, v]) => [k, ...(Array.isArray(v) ? rowOf(v[0], v[1]) : rowOf(v, {}))]);
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.5), M.sky2, M.sky2];
const L = makeLook({ name: "funayurei", src, sky: skyOf, vig: 0.16 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const PALS = [];
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`fy look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "lamp", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  for (const p of PALS) for (const [k, v] of p.rows) p.obj[k] = mix(v[A], v[B], U);
  PAL.funayurei = { sky: skyOf(M), fog: M.fog, fogC: M.fog2, hills: [M.far, M.sky], pag: [M.far, M.sky], moon: false, stars: false };
  return M;
}
export function palette(rows) {
  const p = { rows: Object.entries(rows).map(([k, o]) => { if (typeof o === "string") o = { all: o }; const base = o.all ?? o.lamp ?? Object.values(o)[0]; return [k, rowOf(base, o)]; }), obj: {} };
  PALS.push(p); for (const [k, v] of p.rows) p.obj[k] = mix(v[A], v[B], U); return p.obj;
}
mood();
// the shared grain writes its dots with opacity 0 (its 0.04 is rounded away): 69 KB a frame that nobody sees, left out here
export const defs = L.defs, vignette = L.vignette, grain = (...a) => L.grain(...a).replace(/<rect[^>]*opacity="0"\/>/g, ""), keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `fy${p}${UID++}`;
