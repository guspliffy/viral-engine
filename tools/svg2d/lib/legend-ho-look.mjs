// Hoichi without ears (Japan): THE LOOK. Director, 23 Dec 2026. key-I1-google-v4 / key-I7-google-v4 / samurai-sheet-google-v3 / cast-sheet-google-v1 are the truth; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as HO from "./legend-ho-look.mjs";   per frame: HO.resetIds(); HO.mood("night") FIRST; ... picture ...; one <svg viewBox="0 0 1080 1920"> with HO.defs();
//   order: place back -> people -> place front -> light (screen) -> HO.grade() -> HO.vignette() -> HO.grain(seed)
//   mood(a, b = a, u = 0)   "night" = temple porch, full moon, teal garden + violet sky, one small oil lamp | "eve" = warm evening, gold and orange, fireflies | "grave" = the cliff by the sea, deep teal + violet, sea-green light on the dead |
//                           "room" = one lamp in the dark temple room | "morn" = pale, almost white, silent | "rain" = porch in night rain, cooler and darker than night, lamp near him. u = the way from a to b.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex elsewhere. A missing colour = append a row to TABLE (six stops), tell nobody.
//      places: sky skyLow cloud star moon moonD | tree treeD treeLit grass grassD grassLit reed reedD stone stoneD stoneLit moss path pathD | sea seaD seaLit foam | wood woodD woodLit beam beamD floor floorD floorLit (boards) wall wallD
//              paper paperD paperLit (shoji) tile tileD (roof) lampWin mat matD wet (water on boards) wetD
//      people: skin skinS skinL blush lip scalp (shaved blue-grey) scalpD | ochre ochreD ochreL ochrePat collar (dark red) collarD (Hoichi) | boyR boyD boyL rope ropeD (boy) | plum plumD plumL plumPat bead beadD brow (priest) | cloth clothD (white loin cloth, bandage, priest's collar) lute luteD luteL luteDark string
//      dead:   bone boneS boneD boneL (the samurai's face) plate plateD plateDD plateL (black-blue armour) cord cordD (red lacing, sash) gold goldD goldL rust rustD rustL (gloves) crab crabD crabL coral hairW hairWD weed weedD weedL net barnacle barnacleD sleeve sleeveD |
//              dskin dskinS dskinL dcloth dclothD dclothL (the drowned court: pale blue-grey) | silk silkD silkL (the red silk under the ears)
//   E  constants: ink, flame, flameCore, flameEdge, halo, ear earD earL earGlow (HIS EARS: warm, solid, the only warm thing in "night"), glass (tint of the see-through body) glassLine (its white contour) glassGlow, mark (brush ink), imag (dull gold line of what he imagines), imagD, cold (the tiny light in the samurai's eye),
//      deep (black water, mouth and eye), deepLit (its surface line), wave waveD waveL waveFoam scroll fire (the painted battle, shots 10-11), water (drips), tear, white, cloudEye cloudEyeD (Hoichi's eyes), iris, pupil, glint, rimSea (sea-green rim on the dead), rimMoon, rimWarm, bubble
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink #120e1c round every shape, 7-9 px at k 440, 5-6 px at k 200 (0.022 hh, min 3.5 px), swelling and thinning; inner lines half of that. The dead carry a second, thin sea-green rim line (E.rimSea, 3-4 px) on the edge away from us. Textiles = a <pattern> in the cloth's own frame.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#120e1c";
export const MOODS = { night: 0, eve: 1, grave: 2, room: 3, morn: 4, rain: 5 };
const TH = [0.5, 0, 0.6, 0.45, 0, 0.6];
const GRADE = ["#ffffff", "#fff4e4", "#ffffff", "#fff2e2", "#ffffff", "#ffffff"];
//  [key, night, eve, grave, room, morn, rain]: the only place for hex colours
const TABLE = [
  ["sky", "#173a56", "#f0a050", "#122f48", "#1c2a48", "#e8eee8", "#14304a"],
  ["skyLow", "#5a4a92", "#f8c878", "#3a4a80", "#34406c", "#f6f2e4", "#40487c"],
  ["cloud", "#2a4a72", "#e88850", "#24486a", "#2a3a5c", "#fbf8f0", "#26425f"],
  ["star", "#d4e4f4", "#fff0c8", "#cfe6ec", "#c8d4e8", "#ffffff", "#a8bccc"],
  ["moon", "#f2f0d0", "#fff2c4", "#eef2dc", "#e8e8d0", "#ffffff", "#c8d4cc"],
  ["moonD", "#c8d0b8", "#f0d090", "#bccebc", "#b8c4b4", "#f0f0e8", "#9cb0ae"],
  ["tree", "#1f4f58", "#7c6a3a", "#1c4650", "#1e3c50", "#8cb094", "#1b434e"],
  ["treeD", "#123440", "#4c3c30", "#102e3a", "#14283a", "#648c78", "#102c38"],
  ["treeLit", "#3c7a72", "#c09848", "#347068", "#385c68", "#d4e0c4", "#30646a"],
  ["grass", "#2a6058", "#8c8038", "#28584e", "#2a4a50", "#bcd0a4", "#245250"],
  ["grassD", "#173e42", "#54502c", "#163a3a", "#182e3a", "#94b08c", "#143436"],
  ["grassLit", "#4f9078", "#d0b04c", "#4a8670", "#446c68", "#dce6bc", "#3c7468"],
  ["reed", "#c8b480", "#f4d080", "#a8b088", "#a89a80", "#f0e8c8", "#98a088"],
  ["reedD", "#7c7868", "#b08448", "#64746a", "#6c6660", "#c8c4a4", "#5c6c6a"],
  ["stone", "#6c8490", "#b89a78", "#6a8890", "#60707e", "#d8d8cc", "#5c7480"],
  ["stoneD", "#3c5262", "#7c6050", "#38545e", "#384656", "#b0b4ac", "#324854"],
  ["stoneLit", "#9cb4b4", "#f0cc90", "#98b8b4", "#8c9ca0", "#f0eee0", "#86a0a4"],
  ["moss", "#4a7a5c", "#98903c", "#4c8060", "#446458", "#b4c890", "#406c58"],
  ["path", "#4a6870", "#c89a5c", "#446670", "#46586a", "#e4dcc4", "#3c5a64"],
  ["pathD", "#2c4450", "#8c6644", "#28424e", "#2c3a4a", "#bcb8a4", "#243c48"],
  ["sea", "#1c4c64", "#c08858", "#1a5468", "#1e4058", "#c8dcdc", "#184658"],
  ["seaD", "#103248", "#7c5850", "#0f3a4c", "#122a40", "#a0bcc4", "#0e2e40"],
  ["seaLit", "#4c94a0", "#f8d08c", "#58a8a8", "#4c7c8c", "#f0f6f0", "#44848e"],
  ["foam", "#c8e4e0", "#fff0cc", "#c4ece0", "#b8d0d4", "#ffffff", "#a8c8ca"],
  ["wood", "#6c5458", "#b87440", "#5a5460", "#a4683c", "#b08c68", "#54505c"],
  ["woodD", "#40343e", "#74442c", "#34323e", "#643c2c", "#7c5c48", "#302e3a"],
  ["woodLit", "#9c8078", "#f0b060", "#88847c", "#e89c50", "#ece0c4", "#7c7a7c"],
  ["beam", "#4a3c46", "#8c5634", "#403e4a", "#74482f", "#b8a088", "#3c3a46"],
  ["beamD", "#2a222e", "#54301f", "#242430", "#422820", "#8c7864", "#20202c"],
  ["floor", "#7a6464", "#d08c50", "#5c5a68", "#b4784a", "#e0ccac", "#5c5c6a"],
  ["floorD", "#4a3c46", "#8c5838", "#363642", "#70462f", "#b8a288", "#343644"],
  ["floorLit", "#b09488", "#fcc878", "#8c8c8c", "#f4b464", "#faf0d8", "#8c94a0"],
  ["wall", "#5c6474", "#d8a868", "#505a6a", "#8c6a54", "#ece4d0", "#485466"],
  ["wallD", "#3a4256", "#98683c", "#323c4e", "#54403e", "#ccc4b0", "#2c384a"],
  ["paper", "#a8b4b0", "#fce0a0", "#8c9ca0", "#e8b878", "#fcf8ea", "#7c8e98"],
  ["paperD", "#6c7c88", "#d49c5c", "#5c6e7c", "#a4724c", "#dcd8c8", "#4e6070"],
  ["paperLit", "#d8dcc8", "#fff4cc", "#b8c4c0", "#fcdc9c", "#ffffff", "#a4b2b4"],
  ["tile", "#2c4458", "#6c5450", "#284254", "#2c3850", "#a8b4b8", "#243c4e"],
  ["tileD", "#182a3c", "#42343a", "#162a3a", "#1a2438", "#7c8c94", "#14263a"],
  ["lampWin", "#ffc060", "#ffd080", "#ffc060", "#ffc868", "#fff0c8", "#ffb858"],
  ["mat", "#7c8468", "#d0a850", "#6c7a6c", "#b08c4c", "#dcd8ac", "#606c68"],
  ["matD", "#4a5450", "#8c6c3c", "#404e50", "#6c5438", "#b4b48c", "#3a464c"],
  ["wet", "#4c8494", "#b08864", "#4a8c94", "#6c6c78", "#d0dcd8", "#508896"],
  ["wetD", "#24505f", "#74503c", "#22525e", "#40404e", "#a8bcbc", "#24505e"],
  ["skin", "#dca888", "#f4b880", "#c89c88", "#f0ac70", "#f0b88c", "#cc9c88"],
  ["skinS", "#a06c70", "#c47c54", "#8a6474", "#b46c4c", "#c08068", "#8c6270"],
  ["skinL", "#f8d0ac", "#ffdca4", "#e4c0a8", "#ffd498", "#fcdcb4", "#ecc4a8"],
  ["blush", "#d07c78", "#ec8c60", "#b07078", "#e4804c", "#e4907c", "#b87078"],
  ["lip", "#a84c58", "#c45c4c", "#8c4454", "#b84c3c", "#c05058", "#94485a"],
  ["scalp", "#7c94a4", "#a49c98", "#6c8898", "#98887c", "#90a8b4", "#6c8494"],
  ["scalpD", "#54687c", "#7c6c70", "#485f72", "#6c5c5c", "#687c8c", "#485c70"],
  ["ochre", "#d09440", "#f0ac3c", "#b88848", "#e89c38", "#e4a440", "#b4884c"],
  ["ochreD", "#8c5c3c", "#b87028", "#745848", "#a4602c", "#a86c34", "#70544a"],
  ["ochreL", "#f0bc64", "#ffd468", "#d8ac68", "#ffc860", "#f8cc70", "#d4aa6c"],
  ["ochrePat", "#7c4c30", "#9c5420", "#644838", "#8c4c24", "#94602c", "#604638"],
  ["collar", "#8c2c40", "#a83838", "#743044", "#a03434", "#a03c48", "#702e42"],
  ["collarD", "#581c30", "#702428", "#481e34", "#6c2028", "#682434", "#481e34"],
  ["boyR", "#5c84a4", "#7c9cac", "#507c98", "#7488a0", "#6496bc", "#4c7490"],
  ["boyD", "#385474", "#546c84", "#305070", "#4c5470", "#406484", "#2e4c68"],
  ["boyL", "#8cb0c4", "#b4ccc8", "#7ca8b8", "#a8b0b4", "#a0c8dc", "#749cb0"],
  ["rope", "#a88c64", "#d8b06c", "#90845c", "#c89c5c", "#c0a06c", "#847c68"],
  ["ropeD", "#6c5848", "#946c44", "#5c5448", "#84603c", "#80644c", "#54504c"],
  ["plum", "#6c4484", "#8c4c7c", "#5c4078", "#844470", "#7c4c90", "#583e74"],
  ["plumD", "#40285c", "#5c3058", "#38264e", "#542c4c", "#4c3068", "#34244c"],
  ["plumL", "#9870ac", "#c07ca0", "#8468a0", "#b86c90", "#a87cb8", "#8064a0"],
  ["plumPat", "#a888b8", "#d49cb0", "#9080a8", "#cc94a0", "#c0a0cc", "#8878a4"],
  ["bead", "#84543c", "#a8643c", "#6c4c40", "#a05c34", "#9c603c", "#684a42"],
  ["beadD", "#4c3030", "#6c3c28", "#402c34", "#642f20", "#60382c", "#3c2a34"],
  ["brow", "#e0e4e4", "#fff0d8", "#d0dcdc", "#f8e4c4", "#ffffff", "#c8d4d8"],
  ["cloth", "#d8dcd8", "#fff0d4", "#c8d4d4", "#f8dcb0", "#fffcf4", "#bccad0"],
  ["clothD", "#8c98a8", "#d0a884", "#7c90a0", "#b08864", "#d4d0c8", "#70869a"],
  ["lute", "#d89c54", "#f4b454", "#c0905c", "#f0a448", "#e4a85c", "#b88c60"],
  ["luteD", "#8c5438", "#b0642c", "#785040", "#9c5428", "#9c6438", "#704c42"],
  ["luteL", "#f4c480", "#ffdc88", "#dcb484", "#ffd070", "#fce8bc", "#d4b088"],
  ["luteDark", "#5c3430", "#743c28", "#4c3034", "#6c3424", "#94644c", "#482e36"],
  ["string", "#f0ece0", "#fff8e0", "#e0ece4", "#fff0d0", "#ffffff", "#d8e4e4"],
  ["bone", "#dccfbc", "#e4c8a0", "#d0d0bc", "#ecc89c", "#ece4d4", "#c8ccc0"],
  ["boneS", "#9c8c90", "#a47c6c", "#84949a", "#a87c64", "#bcb0a8", "#80908e"],
  ["boneD", "#5c4c5c", "#6c4844", "#4a5a64", "#6c4840", "#8c8080", "#485660"],
  ["boneL", "#f8f0dc", "#fff0c8", "#ecf4e0", "#fff0c8", "#fffcf4", "#e0ece0"],
  ["plate", "#343c54", "#443c48", "#2c4054", "#40384a", "#6c7484", "#2a3a4e"],
  ["plateD", "#1e2438", "#2a2430", "#192838", "#28222e", "#4c5464", "#182434"],
  ["plateDD", "#10131f", "#181419", "#0d1722", "#16131a", "#343a48", "#0d1520"],
  ["plateL", "#5c6c8c", "#846c64", "#54788c", "#84685c", "#9ca4b0", "#4e6c80"],
  ["cord", "#b83440", "#cc4438", "#a03848", "#cc4034", "#c46868", "#a03646"],
  ["cordD", "#6c1c30", "#80262a", "#5c1e34", "#802428", "#8c4448", "#5a1e32"],
  ["gold", "#d8a83c", "#f0b83c", "#c0a448", "#f0b040", "#e4c474", "#b89c4c"],
  ["goldD", "#84602c", "#9c6424", "#70602f", "#9c6028", "#ac8c4c", "#6a5a34"],
  ["goldL", "#fce07c", "#fff08c", "#ecdc88", "#ffe880", "#fcf0b4", "#e0d088"],
  ["rust", "#8c5440", "#a05c38", "#745048", "#a45c38", "#b08c78", "#6c4c48"],
  ["rustD", "#4c2c2c", "#5c2f24", "#3e2c34", "#5c2f24", "#7c5c54", "#3a2a34"],
  ["rustL", "#c88860", "#e09c54", "#a88870", "#e89c58", "#d4b49c", "#9c8070"],
  ["crab", "#c84434", "#dc5030", "#b4483c", "#d84c30", "#d07c6c", "#b0463c"],
  ["crabD", "#7c2428", "#8c2c24", "#6c2830", "#882a24", "#945048", "#6a2830"],
  ["crabL", "#ec8464", "#fc9458", "#d88870", "#fc9058", "#eca898", "#d08470"],
  ["coral", "#d84c4c", "#e85840", "#c44c50", "#e85440", "#dc8078", "#c04a50"],
  ["hairW", "#16202c", "#201a22", "#12232e", "#1c1820", "#3c444c", "#111f2a"],
  ["hairWD", "#0a0f18", "#100c12", "#081119", "#0e0c12", "#24282e", "#080f17"],
  ["weed", "#4c8444", "#74843c", "#3e8450", "#688040", "#8cac7c", "#3a7a4e"],
  ["weedD", "#28502e", "#44502a", "#205036", "#3e4c2c", "#5c7c58", "#1e4a34"],
  ["weedL", "#84b85c", "#b0bc58", "#74bc74", "#a8b45c", "#b8d0a0", "#6cac70"],
  ["net", "#a8a088", "#c0a474", "#94a490", "#b89c74", "#c8c4b0", "#8c9c8c"],
  ["barnacle", "#c8c4b4", "#dcc4a0", "#b8c8bc", "#dcc09c", "#dcd8cc", "#acbcb4"],
  ["barnacleD", "#74747c", "#8c7468", "#64807c", "#8c7064", "#9c9c98", "#5e7678"],
  ["sleeve", "#3a3468", "#4c3858", "#304068", "#483458", "#706c90", "#2e3c60"],
  ["sleeveD", "#211d42", "#2c2038", "#1a2642", "#2a1e36", "#4c4868", "#19233e"],
  ["dskin", "#94b0b4", "#a8a898", "#8cb8b8", "#a09c94", "#bccccc", "#88acb0"],
  ["dskinS", "#5c7884", "#746c6c", "#50808a", "#6c6468", "#94a8ac", "#4e747e"],
  ["dskinL", "#c8dcd4", "#dcd4b8", "#c0e8dc", "#d8ccb0", "#e4ecec", "#b8d8d4"],
  ["dcloth", "#4c6484", "#6c6074", "#446a84", "#645870", "#94a0b0", "#40607a"],
  ["dclothD", "#2c3c58", "#403848", "#26425a", "#3a3246", "#6c7888", "#243a52"],
  ["dclothL", "#7c94a8", "#9c8c8c", "#70a0a8", "#948484", "#b8c4c8", "#6a90a0"],
  ["silk", "#c02c3c", "#d43c34", "#b83044", "#d43830", "#c85858", "#a82c40"],
  ["silkD", "#6c1428", "#802024", "#641a30", "#7c1c22", "#8c3438", "#5a1830"],
  ["silkL", "#ec6458", "#fc7848", "#e0685c", "#fc7448", "#e89488", "#cc6058"],
  ["mkA", "#ff0000", "#00ff00", "#000000", "#000000", "#0000ff", "#000000"],   // not a colour: how much night / eve / morn is in the mood now (r, g, b), for the places
  ["mkB", "#000000", "#000000", "#00ff00", "#0000ff", "#000000", "#ff0000"],   // the same: rain / grave / room
];
export const E = { ink: INK, flame: "#ffb040", flameCore: "#fff4c8", flameEdge: "#ff7a28", halo: "#ff9a3c", ear: "#f09a62", earD: "#b8543c", earL: "#ffcf96", earGlow: "#ff8a3c", glass: "#cfe6ee", glassLine: "#f4fcff", glassGlow: "#9fdcf0", mark: "#0c0a14", imag: "#c8a050", imagD: "#7c6438", cold: "#e8fbff",
  deep: "#050910", deepLit: "#4c8c9c", wave: "#1f5c8c", waveD: "#143a64", waveL: "#5ca4c4", waveFoam: "#f4ecd4", scroll: "#e4cc94", fire: "#e0582c", water: "#a8dce8", tear: "#dff6ff", white: "#f8f4ec", cloudEye: "#dfe8e8", cloudEyeD: "#a8bcc4", iris: "#4a2c24", pupil: "#140c14", glint: "#fffdf6", rimSea: "#6fe0c4", rimMoon: "#bcd8f0", rimWarm: "#ffc074", bubble: "#c4eef0", vig: "#071420" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.skyLow, 0.5), M.skyLow, M.skyLow];
const L = makeLook({ name: "hoichi", src, sky: skyOf, vig: 0.16 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`ho look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "night", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.hoichi = { sky: skyOf(M), fog: M.skyLow, fogC: M.skyLow, hills: [M.hillD, M.hill], pag: [M.hillD, M.hill], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `ho${p}${UID++}`;
