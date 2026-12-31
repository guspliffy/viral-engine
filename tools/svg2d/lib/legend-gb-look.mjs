// Nobody touches her neck (Greenbrier Ghost, West Virginia, winter about 1900): THE LOOK. Director, 24 Dec 2026. Truth = design/ref/clara-turn-v3b, key-i2-v2, key-i1-v2, people-v1 (Jonny's OK 24 Dec 11:26 Berlin); on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as GB from "./legend-gb-look.mjs";   per frame: GB.resetIds(); GB.mood("candle") FIRST; ... set back, people + Clara, set front, light ...; one <svg viewBox="0 0 1080 1920"> with GB.defs(); then GB.grade() + GB.vignette() + GB.grain(seed)
//   mood(a, b = a, u = 0)   "candle" (1-6: warm gold candles, dark wood, blue window) | "day" (7, 11, 15, 16: bright snow light, clean cold air) | "night" (8-10, 12-14, 17-20: deep blue room, moon) |
//                           "love" (21-25: blue room + ONE candle, a little warmer in 25) | "blue" (26: blue hour on snow) | "dawn" (27, 28: gold sunrise on white) | "grave" (29, 30: grey sky, cold, clear) | "cell" (31-34: moon stripes, steel blue).  u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else. X = base, XS = shadow, XL = light, XD = darkest.
//      set: wall wallL wallD (log gaps) beam beamL beamD floor floorL floorD plank plankD door doorL doorD plaster plasterL plasterD (bedroom, blue-grey) brick brickL brickD frame frameD glass glassL dark iron ironL ironD stone stoneL stoneD
//      things: coffin coffinL coffinD linen linenS linenL (pillow, sheet) wax waxS brass brassD | quiltA quiltB quiltC quiltD (blue, cream, brown, slate) quiltS | rug rugB cloth clothS (mirror cover) steel steelL | wood woodS woodL
//      outside: sky sky2 cloud hill hillD hillL snow snowS snowL snowD church churchS churchL roof window (lit) tree treeD path fence fenceD earth earthL earthD
//      people: skin skinS skinL blush lip white lash | hairM hairMS hairML (mother, grey) hairH hairHS hairHL (husband, black) hairS hairSS hairSL (sheriff, grey) hairG hairGS hairGL (girl, red-brown) freck
//              black blackS blackL shawl shawlS shawlL night nightS nightL (nightgown) green greenS greenL (good dress) collar | coat coatS coatL vest vestS (husband) prison prisonS prisonL | brown brownS brownL star hat hatS | apron apronS apronL blouse blouseS bride brideS brideL flower
//      Clara: dead deadS deadL deadD (skin) vein deadLip hollow | gown gownS gownL gownD earthy (stain) lace | hairC hairCS hairCL hairCD leaf leafD root | mark markS (the ovals) frost
//      scarves: yel yelS yelL yelD yelF (its flowers) | blu bluS bluL bluD bluF
//   E  constants: ink, flame flameL flameCore, glow, candlePool, moonRim, fireRim, sunRay, moonRay, tear, glint, eyeW eyeWS iris irisD pupil (Clara's eyes), mouth, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: yellow belongs to CLARA'S SCARF, bright blue to THE GIRL'S SCARF; nothing else in the film is that yellow or that blue. NOTHING RED. Clara's skin is grey in every light; a candle only paints edges.
// LINE RULE: one dark ink round every shape, 0.022 of the head's height wide (6-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for light.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#14121c";
export const MOODS = { candle: 0, day: 1, night: 2, love: 3, blue: 4, dawn: 5, grave: 6, cell: 7 };
const TH = [0.45, 0.1, 0.8, 0.6, 0.45, 0.15, 0.55, 0.9];
const GRADE = ["#fff6e6", "#ffffff", "#ffffff", "#ffffff", "#ffffff", "#fff8ea", "#ffffff", "#ffffff"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const SET = { wall: "#80573c", wallL: "#a87650", wallD: "#40291f", beam: "#6e4830", beamL: "#966642", beamD: "#402a22", floor: "#7a5a46", floorL: "#a07a5c", floorD: "#4a362e", plank: "#6c4c3a", plankD: "#443029", door: "#7a543c", doorL: "#a07452", doorD: "#4a3228", plaster: "#8b93a8", plasterL: "#b0b6c6", plasterD: "#5c6480", brick: "#7c6a6c", brickL: "#9c8a88", brickD: "#4c4148", frame: "#6a4a38", frameD: "#42302a",
  glass: "#6c86b8", glassL: "#c0d4f0", dark: "#17141f", iron: "#4a5064", ironL: "#8c96ac", ironD: "#2a2e3e", stone: "#8c8c94", stoneL: "#b8b8bc", stoneD: "#5c5c68" };
const THING = { coffin: "#9a6640", coffinL: "#c48c5a", coffinD: "#5e3c2a", linen: "#eee6d8", linenS: "#b8aea6", linenL: "#fffaf0", wax: "#f4e6c4", waxS: "#c4ae84", brass: "#b08a50", brassD: "#6e5434", quiltA: "#4d6a96", quiltB: "#e4d8c0", quiltC: "#8a6a50", quiltD: "#5a6474", quiltS: "#2e3c5c", rug: "#7c6c60", rugB: "#5a7090", cloth: "#34323e", clothS: "#1f1e28", steel: "#7c8698", steelL: "#cfd8e6", wood: "#93633f", woodS: "#5c3d2a", woodL: "#bf8c5c" };
const OUT = { sky: "#7f9cc8", sky2: "#d4e2f0", cloud: "#eef4fa", hill: "#8ea6c4", hillD: "#6480a4", hillL: "#b8cade", snow: "#eaf2fa", snowS: "#b4c8e2", snowL: "#ffffff", snowD: "#86a0c4", church: "#f4f0e6", churchS: "#b8bcc8", churchL: "#ffffff", roof: "#5c6274", window: "#ffcf74", tree: "#41505e", treeD: "#2a3542", path: "#c4cede", fence: "#7c6858", fenceD: "#4c4038", earth: "#6a5040", earthL: "#8c6c54", earthD: "#3e2e28" };
const PEOPLE = { skin: "#e8ac88", skinS: "#b87c66", skinL: "#fbd0ac", blush: "#d88670", lip: "#a8605a", white: "#faf4e8", lash: "#2a1e24", hairM: "#a4a4aa", hairMS: "#70707c", hairML: "#d2d2d4", hairH: "#2a2630", hairHS: "#17151d", hairHL: "#565264", hairS: "#8c8a8c", hairSS: "#5e5c62", hairSL: "#bcb8b6", hairG: "#a4562e", hairGS: "#6e3522", hairGL: "#d0804a", freck: "#b8683e",
  black: "#35323e", blackS: "#1f1d28", blackL: "#555264", shawl: "#8a8890", shawlS: "#5c5a66", shawlL: "#b4b2b6", night: "#efe8da", nightS: "#b4acaa", nightL: "#fffaf0", green: "#2f6a4c", greenS: "#1d4636", greenL: "#4c8e68", collar: "#f6f0e4", coat: "#2e2c38", coatS: "#1a1922", coatL: "#4e4c60", vest: "#5c5866", vestS: "#3c3a48", prison: "#8c8e92", prisonS: "#5c6068", prisonL: "#b2b4b6", brown: "#6c4a34", brownS: "#432e24", brownL: "#92684a", star: "#d8b868", hat: "#5a4030", hatS: "#36261f", apron: "#68803e", apronS: "#44582c", apronL: "#8ca658", blouse: "#f0e4cc", blouseS: "#b8a894", bride: "#fbf8f0", brideS: "#c0c4d2", brideL: "#ffffff", flower: "#f2ecdc" };
const CLARA = { dead: "#a2adb2", deadS: "#66757f", deadL: "#cfd9dc", deadD: "#3c4854", vein: "#6c86a4", deadLip: "#4a5872", hollow: "#2e3642", gown: "#c4c2bc", gownS: "#868a92", gownL: "#e6e4dc", gownD: "#525862", earthy: "#6a5242", lace: "#dedacc", hairC: "#4a342a", hairCS: "#2c1f1e", hairCL: "#7a5a44", hairCD: "#181215", leaf: "#9a6a34", leafD: "#5e4026", root: "#7c664c", mark: "#4c5b78", markS: "#2e3a54", frost: "#e8f4fc" };
const SCARF = { yel: "#e2ad2c", yelS: "#aa741c", yelL: "#ffd45c", yelD: "#6e4614", yelF: "#fdf2d0", blu: "#2f6fd0", bluS: "#1c4796", bluL: "#5c9cf4", bluD: "#122c62", bluF: "#eef4ff" };
//             candle                  day                      night                    love                     blue                     dawn                     grave                    cell
const T_SET = [["#ffe6c4", "#c4642a", .06], ["#ffffff", "#c8dcf4", .08], ["#7484c4", "#182a6c", .3], ["#8088bc", "#1c2a62", .26], ["#8ca4dc", "#2c4c98", .24], ["#fff0dc", "#ffd49a", .12], ["#d8dee8", "#7c90ac", .1], ["#6c84b8", "#14244e", .3]];
const T_THI = [["#fff2dc", "#ff9c40", .05], ["#ffffff", "#ffffff", 0], ["#94a2d8", "#22367c", .18], ["#a6aad4", "#2a3670", .14], ["#a4b8e8", "#30509c", .16], ["#fff6e8", "#ffe0b0", .08], ["#e0e6ee", "#8c9cb4", .06], ["#8498c8", "#1a2c5c", .2]];
const T_OUT = [["#5c74b4", "#16265c", .35], ["#ffffff", "#ffffff", 0], ["#5c74b8", "#14245e", .4], ["#5468ac", "#12225a", .4], ["#90acea", "#2c4ca0", .22], ["#fff2ea", "#ffc89c", .16], ["#ccd4e0", "#8494ac", .12], ["#5c74b8", "#14245e", .4]];
const T_PEO = [["#fff0dc", "#ff9434", .05], ["#ffffff", "#ffffff", 0], ["#b4c0ec", "#24388a", .12], ["#d8d0e0", "#40407c", .06], ["#b8c8f0", "#2c4c98", .12], ["#fff6ec", "#ffd8a0", .06], ["#e6eaf0", "#8c9cb4", .05], ["#a4b4e0", "#1c3068", .14]];
const T_CLA = [["#fff4e4", "#ffb060", .04], ["#ffffff", "#ffffff", 0], ["#b8c4ee", "#24387c", .1], ["#d4d4e6", "#343c6c", .05], ["#c0d0f4", "#2c4c94", .1], ["#ffffff", "#ffe0b0", .04], ["#e8ecf0", "#8c9cb4", .04], ["#acbce4", "#1c3068", .1]];
const T_SCA = [["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#f0ecf4", "#303c80", .02], ["#f4f0f0", "#303c80", .02], ["#dce4fa", "#2c4c94", .06], ["#ffffff", "#ffffff", 0], ["#f4f6fa", "#8c9cb4", .02], ["#d4dcf0", "#1c3068", .06]];
const TABLE = [];
for (const [G, T] of [[SET, T_SET], [THING, T_THI], [OUT, T_OUT], [PEOPLE, T_PEO], [CLARA, T_CLA], [SCARF, T_SCA]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
// lit windows stay lit; the sunrise and the grey morning have their own sky
const LIT = { candle: "#ffc868", night: "#ffc060", love: "#ffc060", blue: "#ffca6c", cell: "#ffc060" };
const FIX = { window: LIT, sky: { dawn: "#7c9cd0", grave: "#8c98ac", blue: "#2c4488" }, sky2: { dawn: "#ffd8a8", grave: "#c8d0da", blue: "#8c9cdc" }, cloud: { dawn: "#fff0dc", grave: "#dce0e6" }, snow: { night: "#7c98dc", love: "#7c98dc", blue: "#a8c0f4" } };
for (const r of TABLE) if (FIX[r[0]]) for (const [m, v] of Object.entries(FIX[r[0]])) r[1 + MOODS[m]] = v;
export const E = { ink: INK, flame: "#ff9e34", flameL: "#ffd266", flameCore: "#fff6cc", glow: "#ff9a3c", candlePool: "#ffb458", moonRim: "#9ccaff", fireRim: "#ff9c4a", sunRay: "#ffe6b0", moonRay: "#a4c4ff", tear: "#d4e8ff", glint: "#fffdf4", eyeW: "#eef0ea", eyeWS: "#a4b0ba", iris: "#5c3a22", irisD: "#321e14", pupil: "#0c080a", mouth: "#0c0a12", vig: "#0c0c1a" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[1], v[0], v[2]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.7), M.sky2];
const L = makeLook({ name: "greenbrier", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`greenbrier look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "candle", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.greenbrier = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.hillD, M.sky], pag: [M.hillD, M.sky], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `gb${p}${UID++}`;
