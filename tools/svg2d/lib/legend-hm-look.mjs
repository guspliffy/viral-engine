// Hide your teeth (the Headless Mule, Brazil): THE LOOK. Director, 24 Dec 2026. Truth = storyboards/series/legend/headless-mule/design/ref/*.jpg (mule-big-v3 = the Mule, keys i1 i2 i4 i5 i6 i9, cast-sheet); on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as HM from "./legend-hm-look.mjs";   per frame: HM.resetIds(); HM.mood("night") FIRST; ... set back, people + Mule, set front, light ...; one <svg viewBox="0 0 1080 1920"> with HM.defs(); then HM.grade() + HM.vignette() + HM.grain(seed)
//   mood(a, b = a, u = 0)   "lamp" (1, 2, 25: one oil lamp, blue corners) | "night" (7, 15-19, 30-32: blue-violet night, thin moon, red earth) | "fire" (3-6, 17, 20, 21, 28, 29: the same night lit by HER fire) | "morning" (8-10: lemon morning, white walls)
//                           | "sunset" (11-14: orange, rose, violet shadows) | "dawn" (22: pearl grey, one strip of peach) | "gold" (23, 24A: evening gold) | "dusk" (26, 27: grey violet, then red).  u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      land: sky sky2 cloud hill hillD | cane caneL caneD caneTip stalk stalkD | earth earthL earthD rut dust pebble | leaf leafL leafD flower flowerL (hibiscus)
//      house: wall wallL wallD brick tile tileL tileD shut shutL shutD (blue shutters, door) wood woodL woodD floor floorL floorD dark iron ironL ironD brass
//      things: bed bedS sheet sheetS blank blankL blankS (brown blanket) stone stoneL stoneD rope ropeD bucket orange orangeL cloth cup lampM lampG paper
//      people: skinY skinYS skinYL (he) skinR.. (Rosa) skinG.. (the girl) skinO.. (both when old) blush lip white tooth lash | hair hairS hairL (black) silver silverS silverL (old) | shirt shirtS shirtL (his) jack jackS jackL (RUST-RED jacket) trous trousS belt nshirt nshirtS (nightshirt) brace
//              dress dressS dressL dotw (blue dress, white flowers) shawl shawlS shawlL (brown) black blackS blackL (mourning) yel yelS yelL (the girl's mustard nightdress) check checkS checkL (green day dress) rib ribS ribL (THE YELLOW RIBBON)
//   E  constants: ink | the Mule: hide hideL hideD bone boneD crack mane maneL char hoof hoofD silver silverL silverD strap strapD bridle bridleL bridleHot | fire: core cream flame flameR flameD ember emberL | moonRim fireRim | burn burnD (the marks) scar scarL | spark star tear sweat smoke | glow sunLow moon star0 vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: orange-red fire belongs to HER (and the lamp, on purpose the same orange). YELLOW = the ribbon and the girl's nightdress, nothing else. RUST RED = his jacket. BLUE = Rosa's dress and the shutters. No blood anywhere.
// LINE RULE: one dark ink round every shape, 0.022 of the head's height wide (6-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for light.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#120d14";
export const MOODS = { lamp: 0, night: 1, fire: 2, morning: 3, sunset: 4, dawn: 5, gold: 6, dusk: 7 };
const TH = [0.35, 0.8, 0.9, 0.05, 0.4, 0.2, 0.1, 0.7];
const GRADE = ["#fff4e4", "#ffffff", "#fff0e2", "#fffdf4", "#fff4e8", "#ffffff", "#fff6e2", "#ffffff"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const LAND = { sky: "#1f2160", sky2: "#5a4a9c", cloud: "#4a4488", hill: "#35406c", hillD: "#28305a", cane: "#2f6a62", caneL: "#5c9c84", caneD: "#1b3f48", caneTip: "#7cb898", stalk: "#6c8454", stalkD: "#3c5040", earth: "#b0452e", earthL: "#d4683e", earthD: "#7a2c2c", rut: "#8c3630", dust: "#e08a5c", pebble: "#8a5a50", leaf: "#4c8c4a", leafL: "#8cc060", leafD: "#2c6040", flower: "#e0484c", flowerL: "#ff8a74" };
const HOUSE = { wall: "#e8dccc", wallL: "#fff6e6", wallD: "#b8a4a0", brick: "#c4a894", tile: "#c0553a", tileL: "#e88a58", tileD: "#7e3430", shut: "#4a84ac", shutL: "#7cb4d0", shutD: "#2c5a80", wood: "#7c4c34", woodL: "#ae7448", woodD: "#4a2c28", floor: "#6c4434", floorL: "#98664a", floorD: "#40292a", dark: "#17111c", iron: "#43404c", ironL: "#8a8894", ironD: "#24222c", brass: "#c89a48" };
const THING = { bed: "#80503a", bedS: "#50302a", sheet: "#ece0cc", sheetS: "#b4a4a0", blank: "#80503c", blankL: "#aa7250", blankS: "#543430", stone: "#b8aea4", stoneL: "#e0d8c8", stoneD: "#80767c", rope: "#c4a06c", ropeD: "#80623c", bucket: "#8a5c3c", orange: "#f48a24", orangeL: "#ffc05c", cloth: "#4c4660", cup: "#d8cab4", lampM: "#a4682c", lampG: "#ffe2a0", paper: "#e8d8b4" };
const PEOPLE = { skinY: "#b0693f", skinYS: "#7c4230", skinYL: "#d48c58", skinR: "#b87048", skinRS: "#834835", skinRL: "#da9464", skinG: "#a4613c", skinGS: "#703c2e", skinGL: "#ca8454", skinO: "#b4744e", skinOS: "#804c3a", skinOL: "#d49a70", blush: "#c85a42", lip: "#8c3e34", white: "#f8f0e2", tooth: "#fffaf0", lash: "#191018", hair: "#231c26", hairS: "#120e16", hairL: "#4c4460", silver: "#d8d2ca", silverS: "#9c949c", silverL: "#fbf6ec",
  shirt: "#ecdfc4", shirtS: "#b4a08c", shirtL: "#fff8e4", jack: "#a83e2a", jackS: "#702826", jackL: "#d0603c", trous: "#584034", trousS: "#37282a", belt: "#b89460", nshirt: "#e4d8c0", nshirtS: "#a89888", brace: "#6c4430",
  dress: "#34509c", dressS: "#22346c", dressL: "#5478c4", dotw: "#f0ecdc", shawl: "#7c5438", shawlS: "#4e3428", shawlL: "#a47a50", black: "#34303c", blackS: "#1e1b26", blackL: "#5c566a", yel: "#dca436", yelS: "#a06e28", yelL: "#f8cc64", check: "#5c9464", checkS: "#3a6448", checkL: "#c4dca4", rib: "#f4bc2c", ribS: "#b07c1c", ribL: "#ffe478" };
//             lamp                     night                    fire                     morning                  sunset                   dawn                     gold                     dusk
const T_LAND = [["#9aa0e0", "#1c2464", .2], ["#b4b4ec", "#262a7c", .12], ["#ffc4a8", "#8c2420", .12], ["#ffffff", "#fff0b8", .1], ["#ffd0b0", "#e8684c", .14], ["#d4d4ea", "#8c8cb4", .22], ["#fff0cc", "#f0a040", .14], ["#c0b8dc", "#5a4c84", .22]];
const T_HOUS = [["#c8a48c", "#7c3c28", .06], ["#8c90dc", "#26307c", .2], ["#f0a88c", "#8c2820", .14], ["#fffef6", "#fff4cc", .06], ["#ffdcb8", "#f0845c", .16], ["#ccd0e8", "#8890b8", .16], ["#fff0cc", "#f4b050", .12], ["#b0a8cc", "#544878", .2]];
const T_THIN = [["#f0ccac", "#a05028", .05], ["#a0a4e4", "#28307c", .16], ["#ffc4a0", "#9c2c20", .12], ["#ffffff", "#ffffff", 0], ["#ffe0c4", "#f0845c", .1], ["#d4d8ec", "#8890b8", .12], ["#fff4dc", "#f4b050", .08], ["#bcb4d4", "#544878", .14]];
const T_PEOP = [["#fff0dc", "#f09040", .06], ["#c4c4f0", "#30388c", .1], ["#ffdcbc", "#d0441c", .1], ["#ffffff", "#ffffff", 0], ["#fff0e0", "#f08050", .08], ["#e0e2f2", "#8088b4", .08], ["#fff8e8", "#f4a844", .06], ["#d4cce8", "#584c84", .1]];
const TABLE = [];
for (const [G, T] of [[LAND, T_LAND], [HOUSE, T_HOUS], [THING, T_THIN], [PEOPLE, T_PEOP]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
// every sky is its own; the cane is fresh green by day
const FIX = { sky: { lamp: "#141a48", night: "#161a50", fire: "#17163e", morning: "#74bfe4", sunset: "#7a4a9c", dawn: "#a4aac8", gold: "#7ca8d0", dusk: "#4c4474" }, sky2: { lamp: "#2c347c", night: "#4c3c90", fire: "#3c2a6c", morning: "#fdf0b4", sunset: "#ffa050", dawn: "#fccaa0", gold: "#ffd078", dusk: "#a07c9c" }, cloud: { morning: "#fffdf0", sunset: "#f07880", dawn: "#c8c4d8", gold: "#ffe4b0" },
  hill: { morning: "#8cb8a0", sunset: "#94588c", dawn: "#9098b4", gold: "#b89868" }, hillD: { morning: "#6ca084", sunset: "#6c3e78", dawn: "#747ca0", gold: "#94784c" }, cane: { morning: "#6cb04c", sunset: "#6c7440", dawn: "#6c8c84", gold: "#a0a440" }, caneL: { morning: "#b0dc68", sunset: "#d09c4c", dawn: "#a0b8a8", gold: "#e4d060" }, caneD: { morning: "#3c8048", sunset: "#403c4c", dawn: "#48646c", gold: "#606c34" }, caneTip: { morning: "#d8f08c", sunset: "#ffc868", dawn: "#c8d4c4", gold: "#fff090" } };
for (const r of TABLE) if (FIX[r[0]]) for (const [m, v] of Object.entries(FIX[r[0]])) r[1 + MOODS[m]] = v;
export const E = { ink: INK, hide: "#2a2228", hideL: "#4c3c40", hideD: "#140f16", bone: "#54443f", boneD: "#30262a", crack: "#ff6a24", mane: "#121018", maneL: "#3e4470", char: "#1c161c", hoof: "#6e5644", hoofD: "#3a2c28", silver: "#a8aeb8", silverL: "#eef4fa", silverD: "#5c6270", strap: "#5a3a2c", strapD: "#34221e", bridle: "#4a3c40", bridleL: "#c08a68", bridleHot: "#ff7a34",
  core: "#fffce0", cream: "#ffeaa4", flame: "#ff9c2c", flameR: "#f0481c", flameD: "#a4201c", ember: "#ff6a20", emberL: "#ffc050", moonRim: "#8cc8ff", fireRim: "#ff9440", burn: "#43201f", burnD: "#2a1318", scar: "#7c2c2c", scarL: "#d8806c", spark: "#fff6d0", star: "#ffffff", tear: "#d4ecff", sweat: "#cfe4f4", smoke: "#6c6480", glow: "#ff7a28", sunLow: "#ffc060", moon: "#fff4d0", star0: "#d8dcff", vig: "#0a0812" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[3], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.7), M.sky2];
const L = makeLook({ name: "hideteeth", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`hide-teeth look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "lamp", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.hideteeth = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.hillD, M.sky], pag: [M.hillD, M.sky], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `hm${p}${UID++}`;
