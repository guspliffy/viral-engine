// Red or blue? (Aka Manto, Japan): THE LOOK. Director, 24 Dec 2026. Truth = design/ref/red-cloak-v4, key-i1-v2, key-i1-v1 (the room), key-last-v1; on folklore/look.mjs makeLook (structure of legend-tu-look.mjs).
// ============================== USAGE ==============================
//   import * as AM from "./legend-am-look.mjs";   per frame: AM.resetIds(); AM.mood("bulb") FIRST; ... set back, cloak + people, set front, light ...; one <svg viewBox="0 0 1080 1920"> with AM.defs(); then AM.grade() + AM.vignette() + AM.grain(seed)
//   mood(a, b = a, u = 0)   "bulb" (1-5, 7-8, 10: one weak warm bulb in a cold wooden room, wood brown and readable) | "dim" (6, 9, 11-14A: the bulb has sunk, deep blue corners) | "full" (19: the bulb jumps to full light) |
//                           "tent" (14B-16, 18: inside the cloak, everything ink blue) | "offer" (17: the cloth itself glows soft and warm) | "rain" (20-24: school yard, near black blue, wet edges) | "lamp" (25-29: under the street lamp).  u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      room: wall wallL wallD (dark plank wall) plast plastL plastD (stained plaster) beam beamL beamD ceil ceilD floor floorL floorD (wet boards) wet wetL (shine of water on boards) part partL partD (the plank partition) gap (between planks) stone stoneL stoneD (trough) tile tileD
//            brass brassL brassD iron ironL ironD door doorL doorD glass glassL (night window) enam enamD (cups) wood woodL woodD (buckets, brush handles) hoop rope ropeD bristle water waterL waterD ice iceL iceD redw redwL redwD (the red water)
//      outside: sky sky2 cloud wallo walloL walloD (school wall) roof roofD post postL postD gate gateL cobble cobbleL cobbleD puddle puddleL tree
//      people: skin skinS skinL cold (blue fingertips) blush lip white lash | hairK hairKS hairKL (black hair) scarf scarfS scarfL cardi cardiS cardiL patch blouse blouseS apron apronS apronL skirt skirtS skirtL sock sockS sandal sandalS strap | cap capS capL shirt shirtS vest vestS trous trousS
//      cloak: red redS redD redL (outside) blue blueS blueD blueL (lining) glove gloveS gloveL yel yelS yelL (the yellow gloves) porc porcS porcD porcL (mask) | coat coatS coatL (the same cloth in the dark: black blue, NO red)
//   E  constants: ink, hole (eyes of the mask), bulb bulbL bulbCore, lampG lampCore, warm (offer light), rim (ice blue rim of the cloak), breath, steam, drop, rain, glint, vig, thread
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: strong RED belongs to the cloak and the one bucket; strong BLUE (lining) to the cloak; yellow only to the gloves. Kiyo is green + cream, so she is found at once. From 20 to 24 nothing at all is red.
// LINE RULE: one dark warm ink round every shape, 0.022 of the head's height wide (6-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for light.
// ===================================================================
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#140f16";
export const MOODS = { bulb: 0, dim: 1, full: 2, tent: 3, offer: 4, rain: 5, lamp: 6 };
const TH = [0.4, 0.8, 0.2, 0.9, 0.6, 0.5, 0.9];
const GRADE = ["#fffaf0", "#ffffff", "#fff6e4", "#ffffff", "#fff6ea", "#ffffff", "#fff8ee"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const ROOM = { wall: "#7a5c46", wallL: "#a5805c", wallD: "#4c3a34", plast: "#8c8a84", plastL: "#b2aca0", plastD: "#5c5e64", beam: "#5e4636", beamL: "#8c6a4c", beamD: "#3a2c2a", ceil: "#5a4538", ceilD: "#38292a", floor: "#85634a", floorL: "#b38a62", floorD: "#543f38", wet: "#7f94a8", wetL: "#cfe0ea",
  part: "#8a6648", partL: "#b58c62", partD: "#573f34", gap: "#2a1e20", stone: "#8f9294", stoneL: "#bcbcb6", stoneD: "#5f646c", tile: "#a8aca8", tileD: "#74797c", brass: "#c0924a", brassL: "#f0cc80", brassD: "#74542e", iron: "#50505a", ironL: "#8e909c", ironD: "#2e2d36",
  door: "#76553e", doorL: "#a07a56", doorD: "#48342e", glass: "#2b4568", glassL: "#6d94bc", enam: "#dcdcd0", enamD: "#98a0a6", wood: "#a0734a", woodL: "#cf9e6a", woodD: "#684632", hoop: "#4a444a", rope: "#a68a64", ropeD: "#6a563f", bristle: "#d8bc86" };
const WATER = { water: "#6f98b4", waterL: "#cfe8f4", waterD: "#3f6484", ice: "#a4cdea", iceL: "#eefaff", iceD: "#5c8cbc", redw: "#b3202a", redwL: "#ec5a50", redwD: "#6a1018" };
const OUT = { sky: "#101a34", sky2: "#2a3c60", cloud: "#33456a", wallo: "#6b5648", walloL: "#97795c", walloD: "#41363a", roof: "#38404e", roofD: "#242a38", post: "#86807a", postL: "#b2aca2", postD: "#565660", gate: "#454650", gateL: "#80848e", cobble: "#6c7078", cobbleL: "#a2a8ae", cobbleD: "#42464f", puddle: "#3c5474", puddleL: "#a4c4dc", tree: "#22303a" };
const PEOPLE = { skin: "#f0bb98", skinS: "#c48a74", skinL: "#ffdcbc", cold: "#7f93bd", blush: "#e08470", lip: "#b05c50", white: "#fbf4ea", lash: "#1c1418", hairK: "#2a242c", hairKS: "#17131a", hairKL: "#5a5668", scarf: "#e9e4d8", scarfS: "#aaa6ae", scarfL: "#fffdf4",
  cardi: "#55663f", cardiS: "#38462f", cardiL: "#84965e", patch: "#8a6248", blouse: "#efe8da", blouseS: "#b2aeb4", apron: "#ece5d4", apronS: "#aea9ac", apronL: "#fffcf0", skirt: "#4a4850", skirtS: "#302e38", skirtL: "#706e78", sock: "#b8b0a4", sockS: "#7e7a80", sandal: "#a87e54", sandalS: "#6c4e38", strap: "#7a3e3c",
  cap: "#2f4060", capS: "#1c2840", capL: "#5a72a0", shirt: "#e6e2d6", shirtS: "#a2a2ac", vest: "#3c3a46", vestS: "#262530", trous: "#3a3a44", trousS: "#24242e" };
const CLOAK = { red: "#931f27", redS: "#581219", redD: "#2c0a12", redL: "#c23f38", blue: "#234679", blueS: "#142a52", blueD: "#0a1730", blueL: "#4372ae", glove: "#e2dccc", gloveS: "#9a9aa4", gloveL: "#fffcf0", yel: "#e8b52c", yelS: "#a0701c", yelL: "#ffe27a", porc: "#f0e9dc", porcS: "#9fa6b8", porcD: "#5a6078", porcL: "#fffdf6",
  coat: "#1c2436", coatS: "#111725", coatL: "#3c4c68" };
//             bulb                     dim                      full                    tent                     offer                   rain                     lamp
const T_ROOM = [["#fff0da", "#c08a50", .05], ["#a8b0dc", "#1e2c5c", .22], ["#ffffff", "#ffd890", .12], ["#6c8ad0", "#122450", .5], ["#e0bca0", "#a8683c", .3], ["#7c90c0", "#142040", .3], ["#fff0d0", "#c08a50", .06]];
const T_WAT = [["#fff6ea", "#ffffff", 0], ["#c0ccf0", "#1e2c5c", .1], ["#ffffff", "#ffffff", 0], ["#90b0f0", "#122450", .3], ["#ffe0c0", "#a8683c", .1], ["#a0b4e0", "#142040", .16], ["#fff4e0", "#ffffff", 0]];
const T_OUT = [["#b0c0e8", "#142040", .1], ["#b0c0e8", "#142040", .1], ["#c8d4f0", "#142040", .05], ["#90a0d0", "#142040", .3], ["#90a0d0", "#142040", .3], ["#a8bcec", "#16264c", .12], ["#e8d8c0", "#806040", .08]];
const T_PEO = [["#fff8ec", "#ffc070", .04], ["#c4ccf2", "#22326c", .1], ["#ffffff", "#ffe0a0", .05], ["#a8bcf4", "#1c3878", .16], ["#fff0dc", "#f0a860", .08], ["#c0ccf0", "#1e3060", .12], ["#fff4e2", "#ffd090", .05]];
const T_CLO = [["#fffaf0", "#ffffff", 0], ["#dcd4ea", "#201c4c", .08], ["#ffffff", "#ffffff", 0], ["#e4ecff", "#1a3c80", .04], ["#fff0e0", "#e09058", .1], ["#c0c8e8", "#16203c", .12], ["#fff6ea", "#ffffff", 0]];
const TABLE = [];
for (const [G, T] of [[ROOM, T_ROOM], [WATER, T_WAT], [OUT, T_OUT], [PEOPLE, T_PEO], [CLOAK, T_CLO]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
// the lining is the only light in the tent; when the cloak offers itself the lining looks like a warm bed
const FIX = { blue: { tent: "#2a5698", offer: "#8a6a78" }, blueL: { tent: "#5a92d6", offer: "#f0b888" }, blueS: { tent: "#183668", offer: "#5a4058" }, blueD: { tent: "#0e2046", offer: "#33243c" }, porc: { lamp: "#f6f4f0" }, porcS: { lamp: "#8d97b2" }, porcL: { lamp: "#ffffff" }, sky: { lamp: "#0e1428" }, sky2: { lamp: "#232c44" } };
for (const r of TABLE) if (FIX[r[0]]) for (const [m, v] of Object.entries(FIX[r[0]])) r[1 + MOODS[m]] = v;
export const E = { ink: INK, hole: "#07060a", bulb: "#f0b968", bulbL: "#ffe0a0", bulbCore: "#fff8dc", lampG: "#ffd9a0", lampCore: "#fff4d4", warm: "#ffc890", rim: "#9fd0ff", breath: "#e4eef8", steam: "#d8e4f0", drop: "#d4ecfc", rain: "#a8c8e8", glint: "#ffffff", vig: "#0a0a18", thread: "#c8323a" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[2], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.7), M.sky2];
const L = makeLook({ name: "akamanto", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`aka manto look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "bulb", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.akamanto = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.tree, M.sky], pag: [M.tree, M.sky], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `am${p}${UID++}`;
