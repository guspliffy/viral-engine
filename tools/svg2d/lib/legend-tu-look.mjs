// The doll in the hut (the Alps, the Tuntschi): THE LOOK. Director, 23 Dec 2026. Truth = design/ref/key-I1-v2, tuntschi-monster-v3, key-I5-v2, key-I6-v2; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as TU from "./legend-tu-look.mjs";   per frame: TU.resetIds(); TU.mood("lamp") FIRST; ... set back, people + doll, set front, light ...; one <svg viewBox="0 0 1080 1920"> with TU.defs(); then TU.grade() + TU.vignette() + TU.grain(seed)
//   mood(a, b = a, u = 0)   "lamp" (1-7, 11, 16, 20-21, 32-33: warm gold, wood glows, safe) | "moon" (8-10, 12-14: deep moon blue + ONE gold lamp) | "fire" (15, 19: orange fire, wine-dark corners) |
//                           "ember" (17b-22: cold blue room, only her embers are warm) | "dawn" (23-29: dawn blue, one line of gold sun at the door) | "sun" (28 outside, 30-31: full clear morning in the mountains).  u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      hut: wall wallL (lit) wallD (gap between logs) beam beamL beamD plank plankD floor floorL floorD table tableL tableD edge (front board of the table) stone stoneD stoneL soot | dark | door doorL doorD iron ironL copper copperD copperL frame
//      things: bowl bowlD bowlL spoon spoonD spoonL pot potD potL soup bread breadD crumb cheese cheeseL cheeseD rind milk rope ropeD cup
//      outside: sky sky2 cloud peak peakD snow slope slopeD slopeL path pathD tree treeD water waterD foam rock rockD | cow cowD cowW (white) horn bell bellD bellL
//      people: skin skinS skinL blush lip white lash | hairG hairGS hairGL (master: iron grey) hairY hairYS hairYL (second man: straw blond) hairB hairBS hairBL (boy: brown) freck
//              vest vestS vestL brass shirt shirtS shirtL (white linen) smock smockS smockL stitch hat hatS hatL trous trousS leath leathS brace foot
//      doll: sack sackS sackD sackL (cloth) seam cheek cheekS paint (her painted lines) | straw strawS strawD strawL (dry gold) wetS wetD wetL weed (drowned) char charS charD charL (burnt) | plait plaitS plaitL bow | apron apronS apronL (checks) red (the boy's stitches) twine twineS | mitt mittS mittL
//   E  constants: ink, tine tineD tineL (hay fork), mouth (the hole), ember emberL emberD, emberCore, flame flameL flameCore, glow, lampPool, moonRim, fireRim, sunRay, tear, glint, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: straw gold belongs to HER; red = the master's waistcoat, the boy's stitches, her cheeks, nothing else. No blood anywhere. Embers are the only warm thing in "ember" and "dawn" besides the line of sun.
// LINE RULE: one dark warm ink round every shape, 0.022 of the head's height wide (6-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for light.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#1a1016";
export const MOODS = { lamp: 0, moon: 1, fire: 2, ember: 3, dawn: 4, sun: 5 };
const TH = [0.2, 0.7, 0.5, 0.9, 0.8, 0.05];
const GRADE = ["#fff8ea", "#ffffff", "#fff0dc", "#ffffff", "#ffffff", "#ffffff"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const SET = { wall: "#8a5638", wallL: "#b9774a", wallD: "#4a2c24", beam: "#7a4a30", beamL: "#a96c42", beamD: "#4c2c24", plank: "#6d4430", plankD: "#472b24", floor: "#7d4e36", floorL: "#a8704a", floorD: "#4d2f28", table: "#a05f3a", tableL: "#c98a56", tableD: "#744028", edge: "#6d3f2a",
  stone: "#a08a78", stoneD: "#6d5a56", stoneL: "#c8b298", soot: "#2e2024", dark: "#1f141a", door: "#80503a", doorL: "#a87250", doorD: "#4f2f28", iron: "#4a4450", ironL: "#8a8490", copper: "#c0683a", copperD: "#7c3c2a", copperL: "#f0a468", frame: "#6a4030" };
const THING = { bowl: "#a0653c", bowlD: "#6c3e28", bowlL: "#cc905a", spoon: "#a8683c", spoonD: "#70402a", spoonL: "#d69a62", pot: "#5b5058", potD: "#38303a", potL: "#8c808a", soup: "#c07a3c", bread: "#c98a4c", breadD: "#8c5630", crumb: "#f0d6a4", cheese: "#efba58", cheeseL: "#fbdc8c", cheeseD: "#c08838", rind: "#d29a4c", milk: "#f6ecd8", rope: "#b08c5c", ropeD: "#745638", cup: "#8c5a3c" };
const OUT = { sky: "#1c2a66", sky2: "#4468b4", cloud: "#5a78b8", peak: "#5c74b0", peakD: "#3a4c8c", snow: "#dce8fa", slope: "#3f7a58", slopeD: "#2a5648", slopeL: "#68a468", path: "#a08c78", pathD: "#74626a", tree: "#24504a", treeD: "#183838", water: "#5c94c4", waterD: "#33609c", foam: "#eef6ff", rock: "#6a7090", rockD: "#444a6c" };
const COW = { cow: "#9a6238", cowD: "#643c2a", cowW: "#f0e2cc", horn: "#e2d0ac", bell: "#c99438", bellD: "#7c5424", bellL: "#f8d880" };
const PEOPLE = { skin: "#eda37c", skinS: "#c0745a", skinL: "#ffc8a0", blush: "#e0785e", lip: "#a8483e", white: "#fbf2e2", lash: "#2c1a20", hairG: "#8f8a88", hairGS: "#625c60", hairGL: "#bdb6ae", hairY: "#e0ae58", hairYS: "#a87838", hairYL: "#f8d488", hairB: "#7a4a2c", hairBS: "#4c2c22", hairBL: "#a87044", freck: "#c0683e",
  vest: "#b33a30", vestS: "#762428", vestL: "#d85c48", brass: "#e8b04a", shirt: "#f0e0c4", shirtS: "#b8a294", shirtL: "#fff4de", smock: "#2f5f94", smockS: "#1d3c68", smockL: "#4c84ba", stitch: "#dce6ee", hat: "#38323a", hatS: "#211c24", hatL: "#5a525c", trous: "#5c4a3c", trousS: "#3a2e2c", leath: "#6c4c30", leathS: "#44301f", brace: "#7a4a2a", foot: "#e09a74" };
const DOLL = { sack: "#dcb588", sackS: "#a87c58", sackD: "#6e4c3c", sackL: "#f2d6ac", seam: "#6a4430", cheek: "#d8503e", cheekS: "#a83a36", paint: "#241618", straw: "#e6b658", strawS: "#b88238", strawD: "#7c5228", strawL: "#fce08e", wetS: "#5f4a30", wetD: "#33281f", wetL: "#8c744a", weed: "#4f7c48", char: "#3a3034", charS: "#231c22", charD: "#120e14", charL: "#6a5c5e",
  plait: "#eebc4a", plaitS: "#b47e2c", plaitL: "#ffe48c", bow: "#e8b23c", apron: "#5f8ab4", apronS: "#3c5f88", apronL: "#a8c6dc", red: "#d8342e", twine: "#c09a64", twineS: "#7c5c3a", mitt: "#e0c094", mittS: "#a88460", mittL: "#f6deb4" };
//             lamp                  moon                     fire                     ember                    dawn                     sun
const T_SET = [["#ffffff", "#ffb858", .07], ["#7d86d8", "#1f2f86", .3], ["#ffc49c", "#b8381c", .16], ["#8690d0", "#26346e", .26], ["#a4b0e6", "#3454a0", .24], ["#fff6e2", "#ffe8b8", .16]];
const T_THI = [["#ffffff", "#ffc468", .05], ["#a8acec", "#2a3a8c", .16], ["#ffd2a4", "#c04a1c", .12], ["#a4acdc", "#28366e", .16], ["#c0c8f0", "#34509a", .14], ["#ffffff", "#ffffff", 0]];
const T_OUT = [["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#c0c8ee", "#141c50", .1], ["#e8dcf4", "#f8b890", .16], ["#ffffff", "#ffffff", 0]];
const T_PEO = [["#fff8ee", "#ffb050", .05], ["#c8ccf6", "#2a3a92", .1], ["#ffdcb4", "#d0501c", .1], ["#c0c8ec", "#2a3a7c", .1], ["#ccd4f4", "#34529c", .08], ["#ffffff", "#fff0cc", .05]];
const T_DOL = [["#fffaf0", "#ffb850", .04], ["#c0c4f2", "#26348c", .1], ["#ffd8ac", "#d8501c", .1], ["#ccd0ec", "#28346c", .07], ["#d4daf4", "#30488c", .06], ["#ffffff", "#ffffff", 0]];
const TABLE = [];
for (const [G, T] of [[SET, T_SET], [THING, T_THI], [OUT, T_OUT], [COW, T_OUT], [PEOPLE, T_PEO], [DOLL, T_DOL]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
// the sky is not one night: bright in the morning
const FIX = { sky: { sun: "#4f9fe0", dawn: "#5a72b8" }, sky2: { sun: "#bfe4f8", dawn: "#f0a888" }, cloud: { sun: "#ffffff", dawn: "#c890a8" }, peak: { sun: "#8aa8d0" }, peakD: { sun: "#6480b4" }, snow: { sun: "#ffffff" }, slope: { sun: "#74b04a" }, slopeD: { sun: "#4a8a44" }, slopeL: { sun: "#a8d45c" }, path: { sun: "#e2c896" }, pathD: { sun: "#b0906a" }, tree: { sun: "#3a7a4c" }, treeD: { sun: "#285a40" }, rock: { sun: "#a8a4a8" }, rockD: { sun: "#78748a" } };
for (const r of TABLE) if (FIX[r[0]]) for (const [m, v] of Object.entries(FIX[r[0]])) r[1 + MOODS[m]] = v;
export const E = { ink: INK, tine: "#8b8f9a", tineD: "#454854", tineL: "#dfe6ee", mouth: "#0c070b", ember: "#ff7a24", emberL: "#ffb84a", emberD: "#b8341a", emberCore: "#fff0b0", flame: "#ff9a2e", flameL: "#ffd05a", flameCore: "#fff4c4", glow: "#ff8a30", lampPool: "#ffb450", moonRim: "#9cc4ff", fireRim: "#ffa04a", sunRay: "#ffe9b0", tear: "#cfe6ff", glint: "#fffdf2", vig: "#120a18" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[5], v[0], v[3]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.7), M.sky2];
const L = makeLook({ name: "tuntschi", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`tuntschi look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "lamp", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.tuntschi = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.slopeD, M.sky], pag: [M.slopeD, M.sky], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `tu${p}${UID++}`;
