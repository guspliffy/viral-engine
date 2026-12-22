// The Deacon of Dark River (Iceland): THE LOOK. Director, 22 Dec 2026. Keys I1 / I4 / I6 / I8 are the truth; on folklore/look.mjs makeLook, same way as legend-kun-look.mjs.
// ============================== USAGE ==============================
//   import * as DR from "./legend-dr-look.mjs";   per frame: DR.resetIds(); DR.mood("tender") FIRST; ... set back -> people -> set front -> light -> DR.grade() -> DR.vignette() -> DR.grain(seed); one <svg viewBox="0 0 1080 1920"> with DR.defs()
//   mood(a, b = a, u = 0)   "tender" (moon, silver + violet, warm skin: shots 1-6, 8) | "cold" (moon, teal + ink blue: 7, 9-15, 21, 22, 24, 25) | "lamp" (gold pool, violet corners: 16-20) | "lampLow" (the lamp shrinks, water inside: 19-20, 23). u = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. EVERY set / prop / person / cloth colour comes from M or E; no hex elsewhere. Keys: read TABLE below (commented groups).
//      A person standing in the moon half of a lamp shot (17): call mood twice (mood("cold"), draw him; mood("lamp"), draw her).
//   E  constants: ink, flame, flameCore, halo, iris (his), irisG (Gudrun), irisS (the sister), pupil, glint, white, milk (his eyes), rim (warm 4 px), moonRim, breath
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink #141228 round every shape, 7-9 px at k 250-300, 5-6 px at k 150 (0.026 hh, min 3.5 px), swelling and thinning; inner lines half of that. Textiles = a <pattern> in the cloth's own local frame.
// THE COAT RULE: coat / coatD / coatL are the only strong red in the film. Nothing else may use them.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#141228";
export const MOODS = { tender: 0, cold: 1, lamp: 2, lampLow: 3 };
const TH = [0.4, 0.85, 0.25, 0.7];
const GRADE = ["#ffffff", "#f2f6ff", "#ffffff", "#ece6f4"];
//  [key, calm, dread, moon, lantern]: the only place for hex colours
const TABLE = [
  // sky, moon, far land
  ["sky", "#121955", "#131a4c", "#171c4c", "#12163c"], ["sky2", "#1f2468", "#20285f", "#232a60", "#1a1f4c"], ["skyLow", "#2f2f7c", "#2c3a78", "#2f3a78", "#232a5c"], ["cloud", "#3a3a8c", "#34437f", "#35417c", "#28305f"],
  ["moon", "#f6e6b6", "#eeeaca", "#e6eccf", "#d5dcc6"], ["moonD", "#dfcda2", "#cfcfae", "#c3cfb8", "#aebba8"], ["halo", "#6a5fae", "#4a63a4", "#4a63a4", "#3a4a86"], ["mtn", "#5c4aa0", "#40508f", "#40508f", "#303c70"], ["mtnD", "#40367f", "#2c386f", "#2c386f", "#212a56"], ["mtnSnow", "#8a7cc8", "#7187bd", "#7187bd", "#52659a"],
  // river
  ["ice", "#4c62a6", "#3f6a94", "#3f6a94", "#2f4f74"], ["iceL", "#8fa6da", "#8ac0cc", "#8ac0cc", "#648fa0"], ["iceD", "#2a3a7c", "#24446e", "#24446e", "#1a3354"], ["water", "#141c50", "#101c44", "#101c44", "#0c1434"], ["waterL", "#3a5aa6", "#2f6f8c", "#2f6f8c", "#23546c"], ["deep", "#1c3f6e", "#174a62", "#174a62", "#12384c"], ["deepD", "#101f48", "#0d2540", "#0d2540", "#0a1b30"],
  // snow, graveyard, church, farmhouse outside
  ["snow", "#b7bdec", "#b4bfea", "#b7c4e8", "#8a9ac4"], ["snowL", "#dfe0fa", "#dfe5fa", "#e2e8f6", "#b4c0dc"], ["snowS", "#7780cc", "#7284cc", "#6c7cc0", "#4f6096"], ["snowD", "#4b51a0", "#434e98", "#434e94", "#323e70"], ["birch", "#2b2a5e", "#22304e", "#25294f", "#1b2040"], ["birchL", "#6a68b4", "#5a7ca0", "#5a6aa4", "#43507e"],
  ["tar", "#1d1b45", "#18213c", "#1b1f42", "#141833"], ["tarL", "#343474", "#2c3f64", "#30396a", "#242c52"], ["trim", "#a9a5cc", "#a4b7cc", "#a2a8c8", "#7c86a8"], ["cross", "#6b4a52", "#54495c", "#5a4654", "#403348"], ["crossD", "#40304a", "#332f48", "#382d44", "#282238"], ["earth", "#3a2a52", "#2f2a48", "#352a46", "#261f38"], ["earthD", "#21183a", "#191930", "#1e1830", "#151228"], ["earthL", "#5a466e", "#4a4a68", "#54466a", "#3c3452"],
  ["turf", "#3f4f66", "#33525e", "#385058", "#2a3c48"], ["turfD", "#28304e", "#203646", "#243646", "#1a2836"], ["win", "#ffb64a", "#ffb64a", "#ffb64a", "#e8963c"],
  // farmhouse inside
  ["wall", "#8a4c34", "#5c3a4a", "#a35a30", "#6c3c38"], ["wallL", "#b0683a", "#744c58", "#cf7c36", "#8c4e3c"], ["wallD", "#5a3034", "#3c283e", "#6c3430", "#442832"], ["wood", "#7c4236", "#50344a", "#8f4a34", "#5c3438"], ["woodD", "#4a2832", "#32223a", "#552a30", "#38202e"], ["woodL", "#a86440", "#6c4a5c", "#c67a40", "#80483e"],
  ["floor", "#6a3a3a", "#443048", "#7a4236", "#4c2c36"], ["floorL", "#a4623c", "#604458", "#bc7036", "#74443a"], ["floorD", "#40242e", "#2a1e34", "#472630", "#2e1a28"], ["rug", "#94363a", "#5c2c44", "#a83a36", "#6c2a34"], ["rugPat", "#e8a850", "#9c8088", "#efb050", "#ac7440"], ["iron", "#2c2a3e", "#262c42", "#302a38", "#221f30"], ["ironL", "#6a6680", "#62708c", "#74646c", "#4c4654"],
  ["herb", "#8a8a4a", "#5f6e64", "#a0963e", "#6a6640"], ["herbY", "#d8a03c", "#94866a", "#eab23e", "#a07838"], ["herbP", "#8a6ab0", "#6c6a9c", "#9a70ae", "#66507c"], ["clay", "#c87a3a", "#805a5c", "#dc883a", "#945a3a"], ["clayD", "#8a4a32", "#584056", "#98502e", "#643a34"], ["linen", "#e4d2b0", "#a8a8b8", "#f2dcac", "#b49c84"], ["linenD", "#b89c84", "#7c7c98", "#c6a278", "#847064"], ["sock", "#5a7a9c", "#4c6884", "#64809a", "#46586c"],
  // Gudrun + the sister
  ["skin", "#f2c8a4", "#e6c3ae", "#f4c090", "#d8a588"], ["skinS", "#cc9088", "#b58c96", "#d18a5e", "#8c6064"], ["skinL", "#ffe6c0", "#fbe6d6", "#ffdca4", "#f0c094"], ["blush", "#ea8f7c", "#d88a88", "#ea8458", "#b06860"], ["freck", "#c87a5c", "#b87258", "#cc7444", "#94584c"], ["lip", "#b84c48", "#96485e", "#b8463a", "#863c40"],
  ["hair", "#c9773a", "#c07242", "#d27a2e", "#94523c"], ["hairD", "#94502c", "#87482f", "#97501f", "#62342e"], ["hairL", "#f0a656", "#e29c5e", "#f4aa48", "#c07c48"], ["shair", "#2e2742", "#262844", "#32253a", "#221a30"], ["shairD", "#1c1830", "#181a32", "#1e1626", "#161222"], ["shairL", "#584c7c", "#4a5880", "#6a4a54", "#443444"],
  ["dress", "#2c4a8c", "#284878", "#2f4c80", "#22365e"], ["dressD", "#1c2f66", "#1a2f58", "#1e3058", "#162444"], ["dressL", "#4a6cb4", "#4a76a4", "#4c6ea0", "#364e78"], ["dressPat", "#f0dfc0", "#c6cfd8", "#f6e0b4", "#b8a48c"], ["silver", "#c8cedc", "#c0d2dc", "#dccfb4", "#9c948c"], ["silverD", "#7c84a4", "#6e88a0", "#8e7c70", "#605a60"],
  ["gownS", "#ecdcc0", "#bcc2cc", "#f4dcae", "#b49c84"], ["gownD", "#b8a298", "#8088a4", "#c49c74", "#80685e"], ["shawl", "#8a7480", "#6c7088", "#967a70", "#645058"], ["shawlD", "#5c4c62", "#484e6c", "#654e50", "#443642"], ["shawlPat", "#e6d4b8", "#b4bcc8", "#eed4a4", "#a89080"],
  // THE RED COAT: the only strong red in the film
  ["coat", "#d1382f", "#c42f35", "#d23a2a", "#a82c30"], ["coatD", "#96231f", "#841f38", "#962420", "#701c28"], ["coatL", "#f0604a", "#e04e50", "#f4664a", "#cc4a40"], ["coatPat", "#f4b48c", "#e89c8c", "#f8b87c", "#cc8c70"], ["fur", "#f4e6cc", "#dfe2e4", "#f8e4bc", "#c4b09c"], ["furD", "#b8a4a8", "#93a0b8", "#c0a080", "#887880"], ["furDot", "#4a3a54", "#3c4460", "#543c40", "#382c38"],
  // the drowned man
  ["dead", "#a9bdbf", "#a4bfc4", "#a4b4b4", "#8ca0a8"], ["deadS", "#6f8a94", "#5f8494", "#6c7c84", "#566a78"], ["deadL", "#dceae6", "#d8f0ee", "#e0dcc4", "#b4c4c4"], ["vein", "#3b5a6b", "#34586c", "#40545e", "#304452"], ["hollow", "#34445a", "#2c4056", "#383c4c", "#28303f"], ["dlip", "#2a2c44", "#24293f", "#2c2838", "#201f30"], ["bone", "#ece6d2", "#eaeedd", "#f2e2ba", "#c8c2b0"], ["boneD", "#bdb39a", "#a9b2a4", "#c4a878", "#948c80"], ["boneX", "#5c5464", "#4c5868", "#5e4c4c", "#443c48"],
  ["wet", "#1c1e2b", "#171d2c", "#1e1b26", "#15151f"], ["wetL", "#39425c", "#34486a", "#43394a", "#2c3046"], ["black", "#22243a", "#1d2539", "#242030", "#191926"], ["blackD", "#15172a", "#111828", "#171422", "#10101c"], ["blackL", "#3f4468", "#384c6c", "#4a3c4c", "#30304a"], ["knit", "#5a6088", "#506a88", "#64545e", "#42425a"], ["button", "#b8c4cf", "#b4ccd4", "#c4b8a0", "#8c9098"], ["cloth", "#cfd2d8", "#c0d0d6", "#d4c8b0", "#989a9c"], ["weed", "#8a7a34", "#6c7a3e", "#8c7430", "#605828"], ["weedD", "#54502c", "#3f5034", "#54461e", "#3a381f"], ["mussel", "#3a3f74", "#304868", "#3c3a58", "#2a2c48"],
  // running water (his)
  ["run", "#7fc3c9", "#7fd0d2", "#8ec2b4", "#6aa2a4"], ["runL", "#dcf6f2", "#e4fffa", "#f0f4d4", "#bcd8d0"],
  // Faxi
  ["horse", "#3f4878", "#34496c", "#3a4562", "#2a344c"], ["horseD", "#28304f", "#1f2e48", "#28304a", "#1c2438"], ["horseL", "#6a76ac", "#5a7ca0", "#607090", "#46546e"], ["mane", "#dfe3ee", "#d2e4ea", "#dfe6ea", "#a4b0c0"], ["maneD", "#a3abcc", "#8caabf", "#a9b7c6", "#74849a"], ["maneDD", "#6a74a4", "#547692", "#728498", "#4c5c74"], ["gold", "#d2913c", "#a88a58", "#d2913c", "#946838"], ["goldD", "#8a5632", "#665648", "#8a5632", "#5e4230"], ["bridle", "#54382e", "#3c3444", "#54382e", "#38262a"],
];
export const E = { ink: INK, flame: "#ffc65a", flameCore: "#fff3c8", halo: "#ff9f3a", iris: "#4a6a7c", irisG: "#3f6b52", irisS: "#4a3022", pupil: "#120e1c", glint: "#fdfaf0", white: "#fbf6ea", milk: "#dfe9e6", milkRing: "#8fb4bc", rim: "#ffc06a", moonRim: "#b9ccff", breath: "#e6ecff", vig: "#0d0d26" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.6), M.sky2, M.skyLow];
const L = makeLook({ name: "dark-river", src, sky: skyOf, vig: 0.15 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`dr look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "tender", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL["dark-river"] = { sky: skyOf(M), fog: M.skyLow, fogC: M.skyLow, hills: [M.mtn, M.mtnD], pag: [M.mtnD, M.sky], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `dr${p}${UID++}`;
