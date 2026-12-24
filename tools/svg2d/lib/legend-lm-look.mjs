// Until one o'clock (Lady Midday, Sorbs): THE LOOK. Director, 24 Dec 2026. Truth = design/ref/lady-big-v2, key-s08, key-s30 + DESIGN.md; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as LL from "./legend-lm-look.mjs";   per frame: LL.resetIds(); LL.mood("noon") FIRST; ... set back, lady, people, set front, light ...; one <svg viewBox="0 0 1080 1920"> with LL.defs(); then LL.grade() + LL.vignette() + LL.grain(seed)
//   mood(a, b = a, u = 0)   "warm" (5-8: turquoise sky, golden wheat, kind) | "noon" (1-4, 9-14: hard cobalt sky, burning gold) | "hard" (15-19, 23-30: deepest hard blue, wheat paled to bone, white stays) |
//                           "free" (22: brightest turquoise, warm) | "shade" (12A pond, 20A inside the tower: cool brown dark, readable).  u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      out:    sky (top) sky2 (horizon) haze hill hillD tree treeD | wheat wheatL wheatD wheatS (deep between the stalks) ear earL earD | flax flaxL flaxD (green-gold stalks, pulled bundles) flaxS bloom (cornflower blue) | earth earthL earthD dust stone stoneD
//      village: wall wallL wallD (white boards) shingle shingleL shingleD dial dialD (clock face) hand (clock hands) bronze bronzeL bronzeD rope ropeD beam beamL beamD | cart cartL cartD iron ironL | jug jugL jugD | water waterL waterD mud
//      fibre:  fib fibL fibD (combed flax, like a child's hair) board boardD nail nailL
//      Lady:   linen linenL linenS linenD (robe, hood) | clay clayL clayS clayD (face plates) crackD root rootL lipL (dry lip) tooth toothD | hide hideL hideS (black horse hair) hoof hoofL | cord cordD (twisted flax belt)
//      straw:  straw strawL strawD strawS band (hat band)
//      boy:    bskin bskinS bskinL bblush blip bhair bhairL bhairS shirt shirtL shirtS shirtD (new white linen) old oldS (grey torn shirt) trous trousS trousL patch
//      farmer: fskin fskinS fskinL fblush fhair fhairL fhairS (beard too) vest vestL vestS silver hat hatL hatS sleeve sleeveS boot bootL trousF trousFS
//      little: lskin lskinS lskinL lblush lhair lhairL lhairS lshirt lshirtS shorts shortsS | field people: apron apronS scarf scarfS skirt skirtS
//   E  constants: ink, hole (black of hood and mouth), eye (burnt white) eyeS, pupil, gold goldL goldD goldS (sickle), glintL, white, tear tearL, red redD (ONLY the cross-stitches of the boy's shirt and their thread), sun sunL, shadow (cast shadow, multiply), iris (boy, grey-green) irisF (farmer) irisL (little one), lash, vig
//   THE WIND, one wave for the field AND for her:  wind(t, x = 540) -> -1..1 (slow swell, period 3.4 s, runs from left to right).   gust(u) 0..1..0 one gust over u 0..1.   A shot in which the wind stops multiplies both by the same 1 -> 0.
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: gold, white, black-blue, and ONE red: the stitches on the boy's collar. The jug is brown, the beard fox-brown, skin warm; nothing else reads as red. The sky is DAY: hard blue, never night. The sun is small, white and hard, never a moon.
// SHADOW RULE: everything has only a dot of shadow under it. SHE alone has a long one (her shadow: E.shadow, flat, hard-edged, black-blue, opacity .62).
// LINE RULE: one dark warm ink round every shape, 0.022 of the head's height wide (6-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for sky and light.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#1c1210";
export const MOODS = { warm: 0, noon: 1, hard: 2, free: 3, shade: 4 };
const TH = [0.15, 0.6, 0.9, 0.05, 0.7];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
// sky and wheat are typed per mood:                warm       noon       hard       free       shade
const TYPED = { sky: ["#2f9fc8", "#1c5fc4", "#1546a4", "#22a8d6", "#1c2e44"], sky2: ["#c4ecdc", "#8cc4ec", "#7ba8dc", "#dcf6e4", "#4c6478"], haze: ["#f4f0c8", "#e4ecd8", "#d8e0dc", "#fbf8d4", "#8c948c"],
  hill: ["#7cb088", "#5c94a4", "#5480a4", "#88c49c", "#3c5454"], hillD: ["#4c8468", "#3c7088", "#345c84", "#5ca47c", "#283c40"], tree: ["#3c7850", "#2c6460", "#28546c", "#48905c", "#24383a"], treeD: ["#285840", "#1e4a4c", "#1c3c54", "#347048", "#18282c"],
  wheat: ["#e8b040", "#e4ae3c", "#dcc070", "#f4c44c", "#8c7038"], wheatL: ["#fcd878", "#fcdc80", "#f8eab4", "#ffe894", "#bca05c"], wheatD: ["#b87c28", "#b07828", "#a08648", "#c88c30", "#5c4828"], wheatS: ["#80501e", "#744a20", "#685434", "#905e24", "#38281c"],
  ear: ["#f0c050", "#f0c04c", "#ead08c", "#fcd05c", "#a08040"], earL: ["#ffe89c", "#ffeaa0", "#fff4cc", "#fff4b4", "#ccb070"], earD: ["#a86c24", "#a06a24", "#907840", "#b87c2c", "#544024"] };
const EARTH = { flax: "#b0a858", flaxL: "#dcd48c", flaxD: "#787838", flaxS: "#4c4c28", bloom: "#4c74d0", earth: "#b08050", earthL: "#d8ac74", earthD: "#7c5434", dust: "#ecd4a0", stone: "#b4a898", stoneD: "#786c64" };
const VILL = { wall: "#ece6d4", wallL: "#fffdf0", wallD: "#a8a49c", shingle: "#7c848c", shingleL: "#aab4b8", shingleD: "#4c525c", dial: "#f8f0d8", dialD: "#b8a884", hand: "#241c20", bronze: "#a87c40", bronzeL: "#e4bc74", bronzeD: "#64441f", rope: "#c0a068", ropeD: "#7c6038", beam: "#8c6440", beamL: "#bc9060", beamD: "#543820", cart: "#94683c", cartL: "#c49860", cartD: "#5c3c22", iron: "#50505c", ironL: "#8c909c",
  jug: "#9c5c34", jugL: "#cc8c58", jugD: "#643820", water: "#24403c", waterL: "#6c9c8c", waterD: "#101f22", mud: "#3c3424", fib: "#e8c878", fibL: "#fff0b8", fibD: "#b08c48", board: "#805834", boardD: "#4c321e", nail: "#686c78", nailL: "#d0d8e0", straw: "#e0b858", strawL: "#fce49c", strawD: "#a87c30", strawS: "#70501f", band: "#6c4c30" };
const LADY = { linen: "#eee6d2", linenL: "#fffcf0", linenS: "#b4aa9c", linenD: "#746c6c", clay: "#8f7f70", clayL: "#b8a792", clayS: "#61544c", clayD: "#3c332f", crackD: "#17100f", root: "#6c4c34", rootL: "#a07c58", lipL: "#6e5850", tooth: "#d8ccac", toothD: "#8c8068", hide: "#26222a", hideL: "#54505c", hideS: "#100d14", hoof: "#1c181c", hoofL: "#605864", cord: "#c8a868", cordD: "#7c6438" };
const PEOPLE = { bskin: "#f0b48c", bskinS: "#c47c5c", bskinL: "#ffd8b4", bblush: "#e07c5c", blip: "#a85848", bhair: "#e4bc5c", bhairL: "#fce498", bhairS: "#a87c34", shirt: "#f6f0e0", shirtL: "#ffffff", shirtS: "#c0b8b8", shirtD: "#8c8490", old: "#948c84", oldS: "#645c5c", trous: "#6c4c38", trousS: "#442e24", trousL: "#94704c", patch: "#8c7450",
  fskin: "#e49c74", fskinS: "#ac6448", fskinL: "#fcc8a0", fblush: "#cc6448", fhair: "#a04c28", fhairL: "#cc7c44", fhairS: "#642c1a", vest: "#2c3060", vestL: "#50589c", vestS: "#1a1c3c", silver: "#d0d4dc", hat: "#28242c", hatL: "#504c58", hatS: "#141218", sleeve: "#f0e8d8", sleeveS: "#b4acac", boot: "#302828", bootL: "#5c5050", trousF: "#34303c", trousFS: "#1e1a26",
  lskin: "#f8bc94", lskinS: "#d08460", lskinL: "#ffe0c0", lblush: "#ec8c6c", lhair: "#b85c2c", lhairL: "#e48c4c", lhairS: "#7c381c", lshirt: "#f0e6cc", lshirtS: "#b8ac98", shorts: "#30447c", shortsS: "#1c2a54", apron: "#3c5ca0", apronS: "#28407c", scarf: "#f4ecdc", scarfS: "#b8b0ac", skirt: "#5c4c54", skirtS: "#3c3038" };
//             warm                     noon                     hard                     free                     shade
const T_EAR = [["#ffffff", "#ffd080", .05], ["#ffffff", "#ffffff", 0], ["#f0f0f4", "#f0e8d8", .1], ["#ffffff", "#ffe08c", .08], ["#8c94a0", "#1c2c38", .3]];
const T_VIL = [["#ffffff", "#ffd888", .05], ["#fbfcff", "#ffffff", 0], ["#eef2fc", "#c0d0e8", .08], ["#ffffff", "#ffe08c", .06], ["#98989c", "#1c2630", .22]];
const T_LAD = [["#e4f4f4", "#c8f0ec", .25], ["#ffffff", "#ffffff", 0], ["#f4f6ff", "#d8e4fc", .04], ["#ffffff", "#ffffff", 0], ["#7c8c94", "#14242c", .3]];
const T_PEO = [["#fffaf0", "#ffd078", .04], ["#ffffff", "#ffffff", 0], ["#f6f4fa", "#d4dcf0", .06], ["#fffaf0", "#ffe088", .06], ["#a0a4a8", "#1c2830", .2]];
const TABLE = Object.entries(TYPED).map(([k, v]) => [k, ...v]);
for (const [G, T] of [[EARTH, T_EAR], [VILL, T_VIL], [LADY, T_LAD], [PEOPLE, T_PEO]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
export const E = { ink: INK, hole: "#0a0709", eye: "#f8f2e2", eyeS: "#b8ac9c", pupil: "#0a080a", gold: "#dca638", goldL: "#ffe894", goldD: "#8c5c1c", goldS: "#b47c24", glintL: "#fffdf0", white: "#fffaf0", tear: "#c8e4f8", tearL: "#ffffff", red: "#cc2f2c", redD: "#8c1c22", sun: "#ffffff", sunL: "#fff6d0", shadow: "#141a3c", iris: "#6c8c74", irisF: "#54708c", irisL: "#6c4c34", lash: "#2c1c18", vig: "#0c1438" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[1], v[2]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.75), M.sky2];
const L = makeLook({ name: "midday", src, sky: skyOf, vig: 0.1 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`midday look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "noon", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.midday = { sky: skyOf(M), fog: M.haze, fogC: M.haze, hills: [M.hillD, M.hill], pag: [M.treeD, M.tree], moon: false, stars: false };
  return M;
}
mood();
export const wind = (t, x = 540) => 0.72 * Math.sin((t / 3.4 - x / 2600) * 2 * Math.PI) + 0.28 * Math.sin((t / 1.9 - x / 1500) * 2 * Math.PI + 1.1);
export const gust = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * Math.pow(u, 0.7)) ** 1.5);
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => "";
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `lm${p}${UID++}`;
