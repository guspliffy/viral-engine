// La Sayona (Venezuela): THE LOOK. Director, 22 Dec 2026. Key-I1 / I4 / I5 / I7 / I9 + the creature sheet are the truth; on folklore/look.mjs makeLook (La Lechuza way, as legend-kun-look.mjs).
// ============================== USAGE ==============================
//   import * as SY from "./legend-say-look.mjs";   per frame: SY.resetIds(); SY.mood("amber") FIRST; ... set, people, creature, props ...; one <svg viewBox="0 0 1080 1920"> with SY.defs();
//   order: set back -> glass (reflection) -> people -> set front (seats, dash) -> light (screen) -> SY.grade() -> SY.vignette() -> SY.grain(seed)
//   mood(a, b = a, u = 0)   "amber" (radio on, warm from below, blue night outside: shots 1-13) | "threat" (dial dying, blue takes over: 14-18) | "black" (headlights out, moon only: 19, 20, 25, 26) |
//        "relief" (bars come back: 21-24, 27) | "dawn" (rose + grey: 28-30) | "kitchen" (sunrise gold, the brightest frames: 31-34). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour of a set / prop / person / cloth comes from M or E; no hex elsewhere.
//      car: roof roofD vinyl vinylL vinylD vinylDD piping dash dashD dashL chrome chromeD chromeL floor
//      outside: night night2 cloud moonDisc grass grassD grassL road roadL (pale line) hill palm
//      house: wall wallL wallD tile tileB tileY frame frameD wood woodD woodL cloth clothD check (red gingham) skyA skyB skyC sun leaf leafD chili chiliD pot potL potD lace flower
//      people (one family): skin skinS (shadow side) skinL (light side) blush lip stubble hair hairS sheen
//        shirt shirtD shirtL (father) | paj pajD pajL star tie (girl) blanA blanB blanC blanD (rust, cream, green, dark) | card cardD cardL wdress wdressD (mother)
//        dollSkin dollSkinD wool woolD dollG dollGD stuff (stuffing)
//      her: sskin sskinS sskinL slip (lips) | bone boneS boneL hollow gum | shair shairS ssheen | veil veilD moth lace2 (scallop edge) | dress dressD dressS weave (thin grid)
//      glassT (the glass tint over a reflection) sheenG (the flat blue sheen strip)
//   E  constants: ink, white, iris, amber (the dial, lit bar), amberD (dead bar), eye (her point of light), tooth toothR (root) toothS, kiss, gold goldL goldD, tear, rim (warm 4 px), moonRim, screen (phone light)
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink #150d1c round every shape, 7-9 px at k 400, 5-6 px at k 250 (0.02 hh, min 3.5 px), swelling and thinning; inner lines half of that. Cloth weave, lace and gingham = a <pattern> in the cloth's own local frame.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#150d1c";
export const MOODS = { amber: 0, threat: 1, black: 2, relief: 3, dawn: 4, kitchen: 5 };
const TH = [0.45, 0.8, 1, 0.4, 0.1, 0];
const GRADE = ["#ffffff", "#f2eef8", "#e8ecfb", "#ffffff", "#ffffff", "#ffffff"];
// how a colour of the amber night turns in the other moods: [towards, amount]; a row may override single moods below
const TURN = [null, ["#1b1f66", 0.16], ["#1f2f7c", 0.42], ["#ffb055", 0.07], ["#d79aa0", 0.24], ["#ffc073", 0.12]];
// key: amber colour, { mood: override }
const SRC = {
  roof: "#55182f", roofD: "#34101f", vinyl: "#7d2138", vinylL: "#a23348", vinylD: "#551629", vinylDD: "#350e1d", piping: "#e2c79f", dash: "#6c1c33", dashD: "#3f1123", dashL: "#a8384a", chrome: "#a9a3bd", chromeD: "#4c4668", chromeL: "#ece6ee", floor: "#261127",
  night: ["#1a1860", { black: "#1a2468", threat: "#17175a", dawn: "#8d6f93", kitchen: "#f0a268" }], night2: ["#2f3a8c", { black: "#35509f", dawn: "#e8a49a", kitchen: "#f6c27c" }], cloud: ["#33307c", { black: "#33498f", dawn: "#c98f9e", kitchen: "#d77e78" }], moonDisc: ["#f3efcb", { dawn: "#f6e8d8" }],
  grass: ["#256374", { black: "#4e7fa4", dawn: "#8a9a86", kitchen: "#c9a24a" }], grassD: ["#173c58", { black: "#26496f", dawn: "#5d6a72", kitchen: "#96703a" }], grassL: ["#3d8c92", { black: "#8fb8d2", dawn: "#c8c4a6", kitchen: "#ecc866" }], road: ["#3a3a66", { black: "#51628f", dawn: "#8a7a86" }], roadL: ["#b7b0c0", { dawn: "#e6d8c8" }], hill: ["#22256c", { black: "#27356f", dawn: "#7a6484", kitchen: "#9c5f72" }], palm: ["#142a48", { dawn: "#46455c", kitchen: "#6e4a44" }],
  wall: ["#c98544", { kitchen: "#e9a34c" }], wallL: ["#e2a35c", { kitchen: "#f8c670" }], wallD: ["#8e553b", { kitchen: "#c07a3c" }], tile: ["#dcd3c4", { kitchen: "#f6ecd8" }], tileB: ["#2c528c", { kitchen: "#2f62a6" }], tileY: ["#d99b3a", { kitchen: "#f0ab3c" }], frame: ["#287480", { kitchen: "#2f8d92" }], frameD: ["#1b505e", { kitchen: "#20646c" }],
  wood: ["#87492f", { kitchen: "#a35a34" }], woodD: ["#552b29", { kitchen: "#6c382a" }], woodL: ["#b3703f", { kitchen: "#d08a4c" }], cloth: ["#ead6bd", { kitchen: "#f8e6cc" }], clothD: ["#b99d92", { kitchen: "#dcb898" }], check: ["#b93a38", { kitchen: "#d3473f" }],
  skyA: ["#4b3b78", { dawn: "#77648f", kitchen: "#8a5f94" }], skyB: ["#a35a7c", { dawn: "#d98d92", kitchen: "#e5786a" }], skyC: ["#e08e62", { dawn: "#f3bd9a", kitchen: "#fbb055" }], sun: ["#f0703c", { kitchen: "#fb6a34" }], leaf: ["#3b7a4c", { kitchen: "#4b9150" }], leafD: ["#22503f", { kitchen: "#2c6440" }], chili: ["#b4282c", { kitchen: "#cf2f2c" }], chiliD: ["#74192a", { kitchen: "#8c1f2a" }],
  pot: ["#a7a2b8", { kitchen: "#c3bac0" }], potL: ["#efe9ee", { kitchen: "#fff6e4" }], potD: ["#544e6c", { kitchen: "#6d6072" }], lace: "#f0e4d2", flower: ["#c23a72", { kitchen: "#d8437c" }],
  skin: ["#cf8854", { threat: "#c07f58", black: "#b08a88", kitchen: "#dd945a" }], skinS: ["#965439", { threat: "#84493f", black: "#6d5278", kitchen: "#b0683f" }], skinL: ["#eaa869", { black: "#a99cb0", kitchen: "#f3b878" }], blush: "#c5593f", lip: "#8e3b33", stubble: "#6f4335", hair: ["#1b1222", { black: "#181634", relief: "#1d1322", dawn: "#241a2c", kitchen: "#21151f" }], hairS: ["#0f0a15", { black: "#0d0c22", relief: "#110b15", dawn: "#16101c", kitchen: "#140c14" }], sheen: ["#3d2d56", { black: "#46508a", kitchen: "#4e3658" }],
  shirt: ["#2c7683", { kitchen: "#2f7f86" }], shirtD: ["#1c4c5e", { kitchen: "#235e68" }], shirtL: ["#479aa2", { kitchen: "#4fa6a6" }], paj: ["#e6a838", { kitchen: "#efb544" }], pajD: ["#b0762c", { kitchen: "#c4862f" }], pajL: "#f8cc62", star: "#fff4d6", tie: "#f2bf3a", blanA: "#ad442f", blanB: "#ecd9b4", blanC: "#497a56", blanD: "#4f1c28",
  card: "#dc6f58", cardD: "#a64a45", cardL: "#f09a78", wdress: "#f0e4d2", wdressD: "#c0a89c", dollSkin: "#f0dcc4", dollSkinD: "#c6a294", wool: "#b33a30", woolD: "#722330", dollG: "#3f7a50", dollGD: "#27503e", stuff: "#f3ead8",
  sskin: ["#cd8a5a", { threat: "#c2855e", black: "#b4908c", kitchen: "#d9945c" }], sskinS: ["#93583f", { threat: "#825044", black: "#6d567c", kitchen: "#a8663f" }], sskinL: ["#e8ac72", { kitchen: "#f2ba7c" }], slip: "#8c2233", bone: ["#e4d3b2", { black: "#d8d6d0" }], boneS: ["#a98d78", { black: "#8d8ca8" }], boneL: ["#f6ecd2", { black: "#f2f4f4" }], hollow: ["#2b1f42", { black: "#1e1f48", relief: "#2d2042", dawn: "#35264a", kitchen: "#33223c" }], gum: "#7a2636",
  shair: ["#17101f", { black: "#16142f", relief: "#19111f", dawn: "#221829", kitchen: "#1e131d" }], shairS: ["#0c0813", { black: "#0b0a1e", relief: "#0e0913", dawn: "#140e1a", kitchen: "#120a12" }], ssheen: ["#463060", { black: "#4a4f90" }], veil: ["#211632", { black: "#1c1f4c", relief: "#241732", dawn: "#2f213c", kitchen: "#2a1a2e" }], veilD: ["#140d20", { black: "#101230", relief: "#160e20", dawn: "#1d1428", kitchen: "#1a101e" }], moth: ["#93698f", { black: "#7f86c0", kitchen: "#a5789a" }], lace2: ["#7c5880", { black: "#6f76b0" }], dress: ["#d9c6a8", { black: "#c3c6d4", kitchen: "#e6d2b0" }], dressD: ["#a58c7c", { black: "#8088ac", kitchen: "#b89a80" }], dressS: ["#70586a", { black: "#525a88" }], weave: ["#8f7768", { black: "#747ca2" }],
  glassT: ["#22306e", { black: "#1d3a80", kitchen: "#8a6a72" }], sheenG: ["#6f86cc", { black: "#8fb0ec", kitchen: "#fff0d0" }],
};
const NAMES = Object.keys(MOODS);
const TABLE = Object.entries(SRC).map(([k, v]) => { const base = Array.isArray(v) ? v[0] : v, o = Array.isArray(v) ? v[1] : {}; return [k, ...NAMES.map((m, i) => o[m] || (TURN[i] ? mix(base, TURN[i][0], TURN[i][1]) : base))]; });
export const E = { ink: INK, white: "#fbf3e2", iris: "#3a2018", amber: "#ffb43c", amberL: "#ffe39a", amberD: "#5a3024", eye: "#ffb347", tooth: "#f6ecd0", toothR: "#c98f45", toothS: "#cdb084", kiss: "#8f1c2e", gold: "#f0b63e", goldL: "#fff0b0", goldD: "#9a6424", tear: "#cfe6ff", rim: "#ffbf6a", moonRim: "#a9c6ff", screen: "#cfe4ff", vig: "#0e0a1c" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.night, M.night, mix(M.night, M.night2, 0.5), M.night2, M.night2];
const L = makeLook({ name: "sayona", src, sky: skyOf, vig: 0.13 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`say look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "amber", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.sayona = { sky: skyOf(M), fog: M.night2, fogC: M.night2, hills: [M.hill, M.night], pag: [M.hill, M.night], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `sy${p}${UID++}`;
