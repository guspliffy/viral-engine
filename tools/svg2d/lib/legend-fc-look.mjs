// The flying canoe (La Chasse-galerie, Quebec, about 1860): THE LOOK. Director, 24 Dec 2026. Truth = design/DESIGN.md + design/ref/*.jpg (canoe-final-*, key-i1-v2, key-i29-v2, cast-sheet-v1); on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as FC from "./legend-fc-look.mjs";   per frame: FC.resetIds(); FC.mood("sky") FIRST; ... ; one <svg viewBox="0 0 1080 1920"> with FC.defs(); then FC.grade() + FC.vignette() + FC.grain(seed)
//   mood(a, b = a, u = 0)   "sky" (1-3, 9b, 23-24: deep blue night, violet at the horizon, moon rim, safe and beautiful) | "camp" (4-9a: the same blue, ONE warm lantern) | "kitchen" (10-13: honey yellow, warm wood, blue-green panels) |
//                           "field" (14-17, 22: blue snow light) | "pain" (18-21: the night with dull red smoulder light from below) | "dead" (25-27: all colour drained out, only the snow is bright) |
//                           "year" (28-31: the same blue, greener and darker) | "grey" (32-34: flat pale morning; the green shawl is the only colour).  u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      sky: sky (top) sky2 (horizon) cloud cloudL (lit edge) cloudD star moon moonS halo river riverL far (hills) farL
//      snow: snow snowL snowS (blue shadow) snowD (deep hollow) pine pineD pineL (snow on it) roof wallC wallCL wallCD (houses, small) win (yellow window) winL stoneC (church)
//      camp: log logL logD logE (cut ends) door doorD iron ironL lant (lantern metal) lantL
//      room: pan panL panD (blue-green panels) plank plankL plankD floor floorL floorD beam beamL beamD stove stoveL stoveD table tableL tableD frame frost cloth clothS (white linen) clay clayD fiddle fiddleL fiddleD
//      people: skin skinS skinL blush lip white lash frostw (frost on lashes) | hairL hairLS hairLL (Louis: black-brown) beard beardS beardL (Leon red-brown) wbeard wbeardS wbeardL (Pierre white) hairT hairTS hairTL (Tom light brown) hairA hairAS hairAL (Adele chestnut) freck
//              capL capLS capLL (Louis blue knit) coatL coatLS coatLL (blue-grey) sash sashS sashL (THE red) mitt mittS mittL mittF (fur edge) | fur furS furL (Leon hat + collar) check checkS checkL (coat) checkI (its lines) scarf scarfS scarfL (THE mustard) |
//              capT capTS capTL (orange-brown) coatT coatTS coatTL patch patchS (Tom sand) | capP capPS capPL (grey fur) coatP coatPS coatPL (Pierre black) pipe | dress dressS dressL (Adele red-brown) shawl shawlS shawlL shawlP (pale pattern) (THE green) mourn mournS mournL (black dress) apron | boot bootS trous trousS trousL button
//      canoe: bark barkL barkS barkD (ash grey, dead skin) dash (dark marks) peel peelS (hanging strips) flesh fleshL fleshD (dark pink under it) lid lidS (eye folds) root (black root thread) pitch | wood woodL woodS woodD (rails, fingers, ribs) lash (bindings) | plankI plankIL plankID (boards inside) | plum plumL plumD (open inside) needle needleS needleL gum
//      cross: silver silverS silverL
//   E  constants: ink, throat (the black hole), eye (black), eyeRim (cold sheen), pin (white point), smoulder smoulderL smoulderD, lantern, lamp, moonRim, yearRim, painRim, fireRim, glint, tear, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: RED = only Louis' sash. MUSTARD = only Leon's scarf. GREEN = only Adele's shawl. SILVER = the cross, always the brightest small thing in its picture. No blood anywhere.
// LINE RULE: one dark ink round every shape, 0.022 of the head's height wide (6-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for light.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#0f0d1c";
export const MOODS = { sky: 0, camp: 1, kitchen: 2, field: 3, pain: 4, dead: 5, year: 6, grey: 7 };
const TH = [0.4, 0.5, 0.05, 0.55, 0.85, 0.95, 0.8, 0.45];
const GRADE = ["#ffffff", "#ffffff", "#fff6e4", "#ffffff", "#fff2ec", "#ffffff", "#f4fffb", "#ffffff"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const SKY = { sky: "#14154a", sky2: "#5a3b94", cloud: "#3b3f86", cloudL: "#7f8fd0", cloudD: "#262a66", star: "#e8ecff", moon: "#f2f1e4", moonS: "#c3cbe0", halo: "#8fa6ea", river: "#7f9ad8", riverL: "#c9dcff", far: "#25285f", farL: "#4a549c" };
const SNOW = { snow: "#a9bce8", snowL: "#e2ecff", snowS: "#7387c6", snowD: "#4a5a9c", pine: "#1d2a52", pineD: "#121938", pineL: "#8fa5dc", roof: "#c5d3f6", wallC: "#4b4676", wallCL: "#6c659c", wallCD: "#2f2c54", win: "#ffc94f", winL: "#fff0b4", stoneC: "#5d5f92" };
const CAMP = { log: "#75563f", logL: "#a88058", logD: "#472f2c", logE: "#b48e64", door: "#64463a", doorD: "#3c2826", iron: "#46455a", ironL: "#8c8da6", lant: "#5c4a3c", lantL: "#c08c4c" };
const ROOM = { pan: "#3f7f80", panL: "#5fa7a0", panD: "#2a5a62", plank: "#8a5c3a", plankL: "#b98452", plankD: "#573826", floor: "#a06b42", floorL: "#cc9560", floorD: "#6a432e", beam: "#6e4630", beamL: "#a06c44", beamD: "#432a22", stove: "#3a3844", stoveL: "#706c80", stoveD: "#201f2a", table: "#a8703f", tableL: "#d6a060", tableD: "#70452a", frame: "#d8c49c", frost: "#dcecfa", cloth: "#f2e6cc", clothS: "#c0ab94", clay: "#b8764c", clayD: "#7c4a34", fiddle: "#a8572a", fiddleL: "#dc8a48", fiddleD: "#66301e" };
const PEOPLE = { skin: "#f0b088", skinS: "#c47c64", skinL: "#ffd2ac", blush: "#e27c66", lip: "#b05048", white: "#fbf4e6", lash: "#231a24", frostw: "#eef4ff", hairL: "#3a2a30", hairLS: "#221820", hairLL: "#6c5258", beard: "#a34a26", beardS: "#6c2c1e", beardL: "#d87840", wbeard: "#dcdad2", wbeardS: "#a4a4ac", wbeardL: "#ffffff", hairT: "#8a5a34", hairTS: "#583622", hairTL: "#b98450", hairA: "#8e4526", hairAS: "#5a281c", hairAL: "#c87240", freck: "#c4683f",
  capL: "#2f4f94", capLS: "#1c3166", capLL: "#5078c0", coatL: "#5f7ea6", coatLS: "#3d567e", coatLL: "#8cacce", sash: "#d5303a", sashS: "#8c1c30", sashL: "#ff6c60", mitt: "#8f8b8c", mittS: "#625f68", mittL: "#bdb8b2", mittF: "#cfc2ac", fur: "#6f4a34", furS: "#432a22", furL: "#a47650", check: "#8a5430", checkS: "#58331f", checkL: "#b47a48", checkI: "#d89a50", scarf: "#e4ab2a", scarfS: "#a87018", scarfL: "#ffdc6c",
  capT: "#c8682c", capTS: "#84401e", capTL: "#f09a50", coatT: "#c9ac7c", coatTS: "#927650", coatTL: "#ecd6a8", patch: "#8c6c4c", patchS: "#64492f", capP: "#8c8c98", capPS: "#5c5c6a", capPL: "#bcbcc8", coatP: "#34333f", coatPS: "#1e1d28", coatPL: "#5a5a6c", pipe: "#6a4028", dress: "#8e3f34", dressS: "#5c2728", dressL: "#b8604a", shawl: "#3f8f4c", shawlS: "#266038", shawlL: "#6cbc64", shawlP: "#d4e8a8", mourn: "#2c2a38", mournS: "#181722", mournL: "#504e64", apron: "#e6dac2", boot: "#4a3630", bootS: "#2c1f1e", trous: "#4c4644", trousS: "#2e2a2e", trousL: "#6e6660", button: "#2c2228" };
const CANOE = { bark: "#b9b5ab", barkL: "#e6e2d6", barkS: "#807d7c", barkD: "#4d4b52", dash: "#25212a", peel: "#c9c3b4", peelS: "#8a8078", flesh: "#7d3550", fleshL: "#b05a72", fleshD: "#451a30", lid: "#8b8184", lidS: "#574c56", root: "#17131a", pitch: "#1d1a22", wood: "#7a5438", woodL: "#ab8058", woodS: "#4f3426", woodD: "#30201c", lash: "#3a2620", plankI: "#8a6748", plankIL: "#b18c64", plankID: "#58402f", plum: "#48203c", plumL: "#74375a", plumD: "#1d0c1c", needle: "#c9b48c", needleS: "#8a7354", needleL: "#f2e4c0", gum: "#6b2f38" };
const CROSS = { silver: "#dfe8f4", silverS: "#8c9cb8", silverL: "#ffffff" };
//             sky                       camp                     kitchen                  field                    pain                     dead                     year                     grey
const NO = ["#ffffff", "#ffffff", 0];
const T_SKY = [NO, ["#dfe6ff", "#1a2a6a", .08], NO, ["#e4ecff", "#2a3a86", .08], ["#c8b0c8", "#401830", .22], ["#a4a4b8", "#23222e", .4], ["#90c8c0", "#08343c", .3], ["#ffffff", "#b4bcc6", .82]];
const T_SNO = [NO, ["#eef2ff", "#2a3a80", .05], NO, NO, ["#d8b8c4", "#5c2028", .16], ["#d4d6e4", "#8a8c9c", .3], ["#a4d2cc", "#124048", .24], ["#ffffff", "#d4dae0", .7]];
const T_CAM = [["#8a94d8", "#1c2464", .2], ["#b0a8d4", "#2a2a68", .16], NO, ["#8a94d8", "#1c2464", .2], ["#a8809c", "#401828", .2], ["#80808e", "#22222c", .4], ["#78a4a8", "#0c3038", .3], ["#e4e8ee", "#a8b0ba", .4]];
const T_ROO = [["#8a94d8", "#1c2464", .2], ["#b0a8d4", "#2a2a68", .16], ["#fff4dc", "#ffb040", .1], ["#8a94d8", "#1c2464", .2], NO, NO, ["#80a8ac", "#0c3038", .3], ["#c4ccd8", "#8c98a8", .42]];
const T_PEO = [["#dfe0fb", "#2c3a92", .08], ["#e6def4", "#3a3a86", .07], ["#fff4e0", "#ffb040", .06], ["#d8dcfa", "#2c3c94", .09], ["#e6c4cc", "#6c2028", .1], ["#b4b4c2", "#3a3a48", .36], ["#c4d2dc", "#1c3c52", .13], ["#dce2ea", "#9ca8b6", .22]];
const T_CAN = [["#e6e8fb", "#28347c", .07], ["#dcdcf4", "#28306e", .1], ["#d8d4e8", "#2c2c60", .16], ["#cfd4f2", "#26306e", .13], ["#eccccc", "#5a1a22", .1], ["#d8d8e2", "#2a2a38", .14], ["#c0dcd6", "#10343c", .16], ["#e8ecf0", "#a0a8b2", .16]];
const T_CRO = [NO, NO, NO, NO, NO, NO, NO, NO];
const TABLE = [];
for (const [G, T] of [[SKY, T_SKY], [SNOW, T_SNO], [CAMP, T_CAM], [ROOM, T_ROO], [PEOPLE, T_PEO], [CANOE, T_CAN], [CROSS, T_CRO]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
// colours that carry the story keep more of themselves
const FIX = { sky: { year: "#0a2130", grey: "#aeb8c4" }, sky2: { dead: "#34323e", year: "#1f5a5e", pain: "#5a2a4c", grey: "#d8dee4", field: "#4a4aa8" }, halo: { year: "#7cc4b4", pain: "#a07090" }, moon: { year: "#cfe6da", dead: "#e6e6ea", pain: "#f0d8cc" }, moonS: { year: "#94bcb0" }, shawl: { grey: "#4c9a58", dead: "#6a7a6c" }, shawlS: { grey: "#2e6c42" }, shawlL: { grey: "#80c478" }, shawlP: { grey: "#dcecb8" }, sash: { year: "#b8404a", dead: "#94525c", sky: "#d5303a", pain: "#d5303a" }, scarf: { sky: "#e4ab2a", dead: "#a8905c", year: "#b49840" }, win: { grey: "#e8dca8" }, winL: { grey: "#f4ecd0" }, snowL: { dead: "#f4f6ff", field: "#e2ecff" } };
for (const r of TABLE) if (FIX[r[0]]) for (const [m, v] of Object.entries(FIX[r[0]])) r[1 + MOODS[m]] = v;
export const E = { ink: INK, throat: "#08040c", eye: "#07050b", eyeRim: "#9fb4e4", pin: "#ffffff", smoulder: "#e2492a", smoulderL: "#ff9a4c", smoulderD: "#7c1c1c", lantern: "#ffb84e", lamp: "#ffc468", moonRim: "#a8c4ff", yearRim: "#8fdccc", painRim: "#ff7a50", fireRim: "#ffa04a", glint: "#fdfeff", tear: "#cfe6ff", vig: "#080a1c" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[2], v[0], v[5]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.7), M.sky2];
const L = makeLook({ name: "canoe", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`canoe look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "sky", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.canoe = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.far, M.sky], pag: [M.far, M.sky], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `fc${p}${UID++}`;
