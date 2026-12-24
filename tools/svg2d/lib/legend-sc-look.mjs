// Don't take the cross (Santa Compana, Galicia): THE LOOK. Director, 23 Dec 2026. key-I1-A-v2 / I2-v2 / I3-v2 / I5-v1 are the truth; built on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as SC from "./legend-sc-look.mjs";   per frame: SC.resetIds(); SC.mood("night") FIRST; ... picture ...; one <svg viewBox="0 0 1080 1920"> with SC.defs();
//   order: place back -> the dead (back) -> people -> the dead (front) -> place front -> light (screen) -> SC.grade() -> SC.vignette() -> SC.grain(seed)
//   mood(a, b = a, u = 0), u = the way from a to b.
//     "night"   every meeting with the dead: black-blue lane, blue-green bone flames, ice-blue rims; the pale cloth is the light thing on the dark (mean luminance 25-40 %)
//     "evening" blue hour (5, 6) | "morning" grey kitchen (7, 8; 17 = mood("morning", "drained", .7)) | "candle" the bedroom, one candle (11-16; from the burst on mood("candle", "night", .6)) | "rain" the field at dusk (10)
//     "dawn"    first green-gold light in the lane (22, 23) | "gold" the kitchen in full sun (24, 25) | "drained" the same room when the joy goes out (26 = mood("gold", "drained", u))
//   M  colours after the last mood(), always the same object. No hex anywhere else: a missing colour = append a row to TABLE. Places take the light of the mood, people and the dead keep their own colours.
//      places: sky skyLow cloud star moon hill hillD | stone stoneLit stoneD stoneDD moss mossLit bark barkLit barkD leaf leafD leafLit grass grassD mud mudLit mudD puddle puddleLit snow snowD (lane, field)
//              granite graniteLit graniteD plaster plasterD wood woodLit woodD iron clay clayD clayL linenC (cloth in the house) blanket blanketD blanketPat pillow glass glassLit hearth soot straw onion corn (house) | soup soupL bread flour
//      the dead: shroud shroudL (wet shine) shroudS shroudD shroudDD (deep folds) patch patchD stain stitch pit (inside a sucked-in mouth) bone boneD dfoot dfootS dfootD
//      people AWAKE: skin skinS skinL blush lip | ASLEEP: askin askinS askinL ring (violet round the eyes) alip | hairB hairBD hairBL (brother) hairI hairID hairIL (Iria) hairG hairGD hairGL (both, old) hairT hairTD (tired man)
//      clothes: linen linenD linenL (his shirt, her blouse) vest vestD vestL trousers trousersD | red redD redL (her skirt, all her life) shawl shawlD shawlL apron apronD | coat coatD coatL hat hatD (tired man)
//      props:  cross crossD crossL rope ropeD chalk chalkD wax waxD waxL earth earthL worm
//   skinOf(g) -> { f, s, l, blush, lip, ring, ringA }   g = 0 awake (pink) .. 1 asleep (ash grey): THE one mask for shots 6, 23, 29 (hands and faces take the same g)
//   E  constants: ink, flame flameCore flameEdge halo (bone fire, blue-green), cFlame cFlameCore cFlameEdge cHalo (candle, hearth), rim (ice-blue edge on everything of the dead), rimWarm, rimDawn, tear, white, iris, irisB, pupil, glint
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink #10131c round every shape, 7-9 px at k 440, 5-6 px at k 200, swelling and thinning; inner lines half of that. Everything of the dead carries a second thin line E.rim on the edge toward its flames (3-4 px).
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#10131c";
export const MOODS = { night: 0, evening: 1, morning: 2, candle: 3, rain: 4, dawn: 5, gold: 6, drained: 7 };
const TH = [0.8, 0.45, 0.35, 0.6, 0.45, 0.05, 0, 0.6];
const GRADE = ["#ffffff", "#ffffff", "#ffffff", "#fff4e6", "#ffffff", "#fffbee", "#fff8ea", "#f4f6fa"];
//   the light of a mood: [multiply tint, air colour, how much air, colour kept]     for places / for people / for the dead
const LIGHT = {
  place:  [["#8c9eb6", "#16263e", 0.17, 1], ["#8a9cc8", "#33508c", 0.2, 0.8], ["#c6ccd2", "#8c98a4", 0.16, 0.62], ["#c08a62", "#2a1a2c", 0.2, 0.9], ["#8a9aae", "#40526a", 0.22, 0.65], ["#d8dcb4", "#8fae7c", 0.14, 0.95], ["#fff0d2", "#ffcf80", 0.1, 1.08], ["#aab2be", "#6a7482", 0.2, 0.42]],
  people: [["#d2dcea", "#2c4460", 0.09, 0.92], ["#c8d2ee", "#33508c", 0.1, 0.92], ["#eef0f2", "#8c98a4", 0.07, 0.88], ["#ffd8ac", "#3a2030", 0.07, 1], ["#ccd6e2", "#40526a", 0.1, 0.86], ["#fff8e0", "#a8c088", 0.05, 1], ["#fff6e4", "#ffcf80", 0.04, 1.05], ["#dde2ea", "#6a7482", 0.1, 0.72]],
  dead:   [["#dbe8ea", "#1c3c4a", 0.08, 1], ["#b8c6e4", "#33508c", 0.18, 1], ["#e0e4e8", "#8c98a4", 0.1, 1], ["#e8dccc", "#1c2c3c", 0.1, 1], ["#ccd6e2", "#40526a", 0.12, 1], ["#f4f2dc", "#a8c088", 0.1, 1], ["#fff6e4", "#ffcf80", 0.05, 1], ["#dde2ea", "#6a7482", 0.1, 1]],
};
//  [key, kind, colour in white light, { mood: hex } only where the light alone is not enough]: the only place for hex colours
const P = "place", H_ = "people", D = "dead", X = "own";
const TABLE = [
  ["sky", P, "#8fb4d8", { night: "#131f38", evening: "#2c4684", candle: "#101a30", rain: "#5c6c80", dawn: "#7fa6a0", gold: "#a4d0ee", drained: "#8e9aa8" }],
  ["skyLow", P, "#d4e4ec", { night: "#28415e", evening: "#7a86c0", candle: "#22344e", rain: "#8a98a6", dawn: "#f2dc94", gold: "#fdeec4", drained: "#aeb6be" }],
  ["cloud", P, "#e8eef2", { night: "#22344e", evening: "#4c62a0", rain: "#74828f", dawn: "#e8d8a4" }],
  ["star", X, "#d8e8f4", {}], ["moon", X, "#e4eef0", {}],
  ["hill", P, "#6f9468", { night: "#1a2c40", evening: "#324a80" }], ["hillD", P, "#476a4c", { night: "#121f30", evening: "#22365f" }],
  ["stone", P, "#8b8f92"], ["stoneLit", P, "#b9bcb8", { night: "#7894a4" }], ["stoneD", P, "#5a5e66"], ["stoneDD", P, "#33363f"],
  ["moss", P, "#7c9444"], ["mossLit", P, "#a8bc5c"], ["bark", P, "#8c6e58"], ["barkLit", P, "#b8977a"], ["barkD", P, "#523e38"],
  ["leaf", P, "#5e8c48"], ["leafD", P, "#365c38"], ["leafLit", P, "#96b85c"], ["grass", P, "#6c9048"], ["grassD", P, "#3e6034"],
  ["mud", P, "#8a664a"], ["mudLit", P, "#b38c66"], ["mudD", P, "#543c32"], ["puddle", P, "#7c98a8", { night: "#2c4a5e" }], ["puddleLit", P, "#cfe0e4", { night: "#6fb4bc" }],
  ["snow", P, "#f0f4f8", { night: "#a9bccf" }], ["snowD", P, "#b4c4d8", { night: "#61789a" }],
  ["granite", P, "#a8a49c"], ["graniteLit", P, "#d0cabc"], ["graniteD", P, "#6c6a6a"], ["plaster", P, "#e4d8c0"], ["plasterD", P, "#b0a08c"],
  ["wood", P, "#a87850"], ["woodLit", P, "#d8a878"], ["woodD", P, "#644430"], ["iron", P, "#4a4c54"],
  ["clay", P, "#c4764a"], ["clayD", P, "#824830"], ["clayL", P, "#eaa878"], ["linenC", P, "#ece4d0"],
  ["blanket", P, "#6c88a8"], ["blanketD", P, "#40587c"], ["blanketPat", P, "#e4d8b8"], ["pillow", P, "#f0ead8"], ["glass", P, "#8cb0c0", { candle: "#1c3044", night: "#1c3044" }], ["glassLit", P, "#dcecf0", { candle: "#7cb8c4" }],
  ["hearth", P, "#7a6a60"], ["soot", P, "#2c2628"], ["straw", P, "#d8b468"], ["onion", P, "#d09050"], ["corn", P, "#ecbc48"],
  ["soup", H_, "#d88c3c"], ["soupL", H_, "#f4c070"], ["bread", H_, "#c88c4c"], ["flour", H_, "#f6f0e2"],
  ["shroud", D, "#aaa294"], ["shroudL", D, "#dcdccf"], ["shroudS", D, "#7c766e"], ["shroudD", D, "#4c4a4c"], ["shroudDD", D, "#26272e"],
  ["patch", D, "#94836c"], ["patchD", D, "#665848"], ["stain", D, "#80684c"], ["stitch", D, "#33302f"], ["pit", D, "#0d0f16"],
  ["bone", D, "#e6dcc0"], ["boneD", D, "#a08c70"], ["dfoot", D, "#8f9096"], ["dfootS", D, "#5c5f6a"], ["dfootD", D, "#5a4636"],
  ["skin", H_, "#f2b890"], ["skinS", H_, "#cc8668"], ["skinL", H_, "#ffd6b0"], ["blush", H_, "#ee8a72"], ["lip", H_, "#c25a50"],
  ["askin", H_, "#c3bab0"], ["askinS", H_, "#8c807e"], ["askinL", H_, "#e4dcd0"], ["ring", H_, "#745c74"], ["alip", H_, "#8a7074"],
  ["hairB", H_, "#2e2630"], ["hairBD", H_, "#18141e"], ["hairBL", H_, "#5e5266"], ["hairI", H_, "#6e4028"], ["hairID", H_, "#40241c"], ["hairIL", H_, "#a86c40"],
  ["hairG", H_, "#d8d8d8"], ["hairGD", H_, "#94949e"], ["hairGL", H_, "#f8f8f4"], ["hairT", H_, "#74706e"], ["hairTD", H_, "#444248"],
  ["linen", H_, "#ece2cc"], ["linenD", H_, "#b2a496"], ["linenL", H_, "#fdf8ea"], ["vest", H_, "#7a4c34"], ["vestD", H_, "#4a2c24"], ["vestL", H_, "#a4704c"],
  ["trousers", H_, "#5c5148"], ["trousersD", H_, "#38302e"], ["red", H_, "#b02c30"], ["redD", H_, "#6e1a26"], ["redL", H_, "#dc5446"],
  ["shawl", H_, "#a4703c"], ["shawlD", H_, "#6a4428"], ["shawlL", H_, "#cc9858"], ["apron", H_, "#d4cab4"], ["apronD", H_, "#988c7c"],
  ["coat", H_, "#565e58"], ["coatD", H_, "#343a3a"], ["coatL", H_, "#7c867a"], ["hat", H_, "#4c4038"], ["hatD", H_, "#2c2424"],
  ["cross", H_, "#7e4a2c"], ["crossD", H_, "#4a281c"], ["crossL", H_, "#b47848"], ["rope", H_, "#c4a068"], ["ropeD", H_, "#846440"],
  ["chalk", X, "#f8f8f0", {}], ["chalkD", X, "#b8c0c4", {}], ["wax", H_, "#f4efe0"], ["waxD", H_, "#b8b0a4"], ["waxL", H_, "#fffef8"],
  ["earth", H_, "#5c4030"], ["earthL", H_, "#8c6648"], ["worm", H_, "#d88c84"],
];
export const E = { ink: INK, flame: "#5fe0dc", flameCore: "#eafffa", flameEdge: "#2a94b4", halo: "#46c4cc", cFlame: "#ffb84c", cFlameCore: "#fff6cc", cFlameEdge: "#ff7c2c", cHalo: "#ff9c40", rim: "#9be0e8", rimWarm: "#ffd08a", rimDawn: "#f4e8a0", tear: "#dff2ff", white: "#f6f2ea", iris: "#6a4430", irisB: "#4c5c48", pupil: "#14101a", glint: "#fffdf6", vig: "#070b14" };
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
function lit(c, kind, i) { const [t, air, a, keep] = LIGHT[kind][i], q = rgb(c), T = rgb(t), m = q.map((v, j) => (v * T[j]) / 255), g = 0.3 * m[0] + 0.59 * m[1] + 0.11 * m[2]; return mix(hex(m.map((v) => g + (v - g) * keep)), air, a); }
const NAMES = Object.keys(MOODS), ROWS = {};
for (const [k, kind, c, o = {}] of TABLE) ROWS[k] = NAMES.map((m, i) => o[m] ?? (kind === "own" ? c : lit(c, kind, i)));
const src = { ...BASE_SRC };
for (const k in ROWS) src[k] = [ROWS[k][6], ROWS[k][1], ROWS[k][0]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.skyLow, 0.5), M.skyLow, M.skyLow];
const L = makeLook({ name: "compana", src, sky: skyOf, vig: 0.16 });
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`sc look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "night", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const k in ROWS) M[k] = mix(ROWS[k][A], ROWS[k][B], U);
  for (const k of L.keys) if (!(k in ROWS)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.compana = { sky: skyOf(M), fog: M.skyLow, fogC: M.skyLow, hills: [M.hillD, M.hill], pag: [M.hillD, M.hill], moon: false, stars: false };
  return M;
}
mood();
export function skinOf(g = 0) { const u = clamp(g), q = (a, b) => mix(M[a], M[b], u); return { f: q("skin", "askin"), s: q("skinS", "askinS"), l: q("skinL", "askinL"), blush: q("blush", "askinS"), blushA: 0.55 * (1 - u), lip: q("lip", "alip"), ring: M.ring, ringA: u }; }
export const defs = L.defs, vignette = L.vignette, keys = L.keys;
// the paper grain of folklore/look.mjs (the same 900 dots, alpha .04) as two paths: there the alpha is rounded to 0 (invisible) and every dot is its own rect, 70 KB in every frame; here 12 KB
export function grain(seed = 1, a = 0.04) { const d = ["", ""]; for (let i = 0; i < 900; i++) { const h = 1 + Math.round(L.hash(i + 9)); d[i % 2] += `M${Math.round(L.hash(seed + i * 3.7) * 1080)} ${Math.round(L.hash(seed + i * 5.1 + 2) * 1920)}h${1 + Math.round(L.hash(i))}v${h}`; } return `<path d="${d[0]}" fill="${E.ink}" opacity="${a}"/><path d="${d[1]}" fill="#ffffff" opacity="${a}"/>`; }
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `sc${p}${UID++}`;
