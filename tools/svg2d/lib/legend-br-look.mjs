// The bowl of rings (succubus, Bologna 1468): THE LOOK. Director, 27 Dec 2026. Truth = design/DESIGN.md, then design/ref/key-1-v2, key-14-v2, key-20-v2, key-31-v2, cast-sheet, monster-sheet; on folklore/look.mjs makeLook.
// WARM IS THE TRAP, COLD IS SAFE.
// ============================== USAGE ==============================
//   import * as BR from "./legend-br-look.mjs";   per frame: BR.resetIds(); BR.mood("porch") FIRST; ... set back, people, set front, light ...; one <svg viewBox="0 0 1080 1920"> with BR.defs(); then BR.grade() + BR.vignette() + BR.grain(seed)
//   mood(a, b = a, u = 0)   "porch" (1-6, 22-25: rainy night at the threshold, one candle, violet-blue stone) | "gold" (7-12: inside the corridor, candle gold + wine red) | "room" (13-19: the warmest, most tempting light of the film) |
//                           "violet" (19 end, 20, 21: every warm light is out, ice violet) | "out" (26, 27: mountain + city, teal night) | "home" (28-31: one candle, brown and quiet) | "moon" (31-32: the door open, cold moonlight).  u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      house: stone stoneL stoneD stoneLine (walls, arch, floor slabs: slab slabL slabD) | curt curtL curtD curtG (wine red curtains, gold fringe) | wood woodL woodD (chair, bench, door, beams) | iron ironL | wax waxL waxD | sky skyL hill hillD (night outside) rain | black (the dark of the doorway)
//      home + city: plas plasL plasD (plaster walls) tile tileL tileD (roofs, floor) win winL winD (lit window) shut shutL shutD (teal shutters) quilt quiltL quiltD quiltG (bed cover) sheet sheetL sheetD | mud mudL mudD path pathL
//      props: bowl bowlL bowlD bowlB bowlBD (white clay, its blue) | gold goldL goldD goldX (rings; X = the darkest gaps between them)
//      people: skin skinS skinL blush | oldskin oldskinS oldskinL (86) | lip mouth white lash iris spot (beauty spot) scar scarS | dark darkS darkL (black-brown hair) grey greyS greyL (first grey, 46-70) hoar hoarS hoarL (white hair)
//         cloak cloakS cloakL (dark green) dress dressS dressL (rust red) | ochre ochreS ochreL ochreP (Matteo's doublet; P = its stripes) hose hoseS boot bootL belt | blue blueS blueL blueE (young Matteo's wedding doublet, E = pale embroidery) | habit habitS habitL rope ropeS burn (friar) | coat coatS coatL (the baker's son's bright green) button | linen linenS linenL shawl shawlS shawlL (home)
//         bride brideS brideL brideG brideGL (cream wedding dress, gold embroidery) veil veilL flower
//      the monster + the niche women: hide hideS hideL hideD (dried wax, grey violet) crack | rag ragS ragL ragG (her torn dress, worn gold) | tuft tuftS (bundles of men's white hair) | hairM hairML | tip (black fingertips) | maw (black of the mouth) needle needleS throat throatL (dull gold deep in it) | pale paleS paleL (hands + feet of the niche women) gown gownS gownL (their plain long dresses) | shade (their black face) smile (the pale smile)
//   E  constants: ink, black, pupil, glint, wet, wetL (drops), rim (ice blue rim light of the monster), rimWarm, flame, flameL, flameO, pool (candle light), year, yearL (THE STOLEN YEARS: thin gold light), smoke, moon, tear, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: gold = rings and stolen years, nothing else shines like them. Nothing looks like blood: curtains and dress stay wine and rust cloth, gums black to plum. The scar is old and PALE.
// LINE RULE: one dark warm ink round every shape, 0.022 of the head's height wide (6-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine paper grain. Gradients only for light.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#17101c";
export const MOODS = { porch: 0, gold: 1, room: 2, violet: 3, out: 4, home: 5, moon: 6 };
const TH = [0.6, 0.65, 0.45, 0.95, 0.7, 0.35, 0.8];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const HOUSE = { stone: "#7c5c88", stoneL: "#a884a4", stoneD: "#4a3660", stoneLine: "#34264a", slab: "#6c5080", slabL: "#94789c", slabD: "#40305a", curt: "#9c2438", curtL: "#d0484c", curtD: "#5c1430", curtG: "#dca040", wood: "#8a5034", woodL: "#bc7c4c", woodD: "#54302c", iron: "#3c3444", ironL: "#74687c", wax: "#f2dfae", waxL: "#fff6d8", waxD: "#c09c64" };
const NIGHT = { sky: "#1c2a68", skyL: "#3c54a0", hill: "#24305c", hillD: "#161c40", rain: "#8ca8e0", black: "#100a1a" };
const HOME = { plas: "#b48870", plasL: "#dcb08c", plasD: "#785468", tile: "#a45c40", tileL: "#d08458", tileD: "#643840", win: "#f4b850", winL: "#fff0b0", winD: "#b87030", shut: "#2c7078", shutL: "#4c9c98", shutD: "#1c4458", quilt: "#8c2c3c", quiltL: "#bc5450", quiltD: "#541c34", quiltG: "#d49a4c", sheet: "#ead8c0", sheetL: "#fbf0dc", sheetD: "#ac9098", mud: "#5c4850", mudL: "#8c7470", mudD: "#342a3c", path: "#7c6870", pathL: "#a89490" };
const PROP = { bowl: "#ece6da", bowlL: "#fffaf0", bowlD: "#a8a4b8", bowlB: "#2c4cac", bowlBD: "#1c2c70", gold: "#e4a62c", goldL: "#ffe27c", goldD: "#a0641c", goldX: "#4a2818" };
const FOLK = { skin: "#eeb48c", skinS: "#c07c64", skinL: "#ffd8b4", blush: "#dc8068", oldskin: "#dcae90", oldskinS: "#a87868", oldskinL: "#f4d2b4", lip: "#b05048", mouth: "#4c1c28", white: "#fbf4e6", lash: "#22141c", iris: "#5c3820", spot: "#3c1c20", scar: "#fbdcc8", scarS: "#b87468", dark: "#3a2834", darkS: "#201622", darkL: "#6c5060", grey: "#8c8088", greyS: "#5c5464", greyL: "#bcb4b8", hoar: "#e0dcd6", hoarS: "#a49ca8", hoarL: "#fffcf4",
  cloak: "#2c5444", cloakS: "#18302f", cloakL: "#4c8064", dress: "#a83c30", dressS: "#6c2430", dressL: "#d0604c", ochre: "#d08a20", ochreS: "#8c5420", ochreL: "#f0b448", ochreP: "#a86a1c", hose: "#5c3430", hoseS: "#3a2028", boot: "#4c2e2a", bootL: "#7c5040", belt: "#3c2428", blue: "#34489c", blueS: "#202a64", blueL: "#5870c4", blueE: "#ccd0e4", habit: "#38323c", habitS: "#201c28", habitL: "#5c5464", rope: "#c89c58", ropeS: "#84603c", burn: "#b85c54", coat: "#2c9c50", coatS: "#186038", coatL: "#5ccc74", button: "#f0c050", linen: "#ecdcc4", linenS: "#ac948c", linenL: "#fff6e4", shawl: "#84303c", shawlS: "#501c30", shawlL: "#b45850" };
const BRIDE = { bride: "#f6e2b8", brideS: "#c49c80", brideL: "#fff6dc", brideG: "#d89824", brideGL: "#f8cc5c", veil: "#d8c4d0", veilL: "#fbf0f0", flower: "#fffaf0" };
const BEAST = { hide: "#8d8296", hideS: "#554a63", hideL: "#beb2c4", hideD: "#241b30", crack: "#3c3048", rag: "#8c7ca0", ragS: "#54466c", ragL: "#b4a4c0", ragG: "#a88444", tuft: "#dcd4d4", tuftS: "#9488a0", hairM: "#1c1426", hairML: "#483c5c", tip: "#120c18", maw: "#0c0812", needle: "#ecdcb4", needleS: "#a48c6c", throat: "#8c5c1c", throatL: "#d89c34", pale: "#d8c8cc", paleS: "#94809c", paleL: "#f6ecec", gown: "#7c6c94", gownS: "#483c64", gownL: "#a898b8", shade: "#0e0916", smile: "#f6ecd2" };
//             porch                    gold                     room                     violet                   out                      home                     moon
const T_HOU = [["#c8c4e4", "#2a2c6c", .1], ["#f4dccc", "#7c3c38", .08], ["#ffe8d4", "#a05034", .08], ["#8c8cd0", "#2a2060", .3], ["#94a4d4", "#1c3468", .2], ["#ecd0c0", "#5c3040", .1], ["#a4b0e0", "#24306c", .22]];
const T_NIG = [["#ffffff", "#ffffff", 0], ["#e8dce8", "#3c2850", .1], ["#e8dce8", "#3c2850", .1], ["#d0c8f4", "#342860", .1], ["#dcf4f4", "#1c5474", .16], ["#ffffff", "#ffffff", 0], ["#f4f8ff", "#5478c4", .1]];
const T_HOM = [["#c0c0e0", "#282c64", .15], ["#f0d8c8", "#6c3838", .08], ["#ffe8d4", "#a05034", .06], ["#8c8cd0", "#2a2060", .3], ["#8ca4cc", "#183460", .24], ["#f8e0cc", "#6c3838", .06], ["#a8b8e0", "#24346c", .2]];
const T_PRO = [["#f8f4ff", "#2c2c60", .03], ["#fff6ea", "#a05034", .03], ["#fff8ec", "#a05034", .02], ["#d0ccf4", "#342860", .12], ["#d8e4f0", "#1c3468", .1], ["#fff2e2", "#6c3838", .03], ["#e0e8ff", "#34488c", .08]];
const T_PEO = [["#f0e8f0", "#343064", .06], ["#fff0e2", "#7c3c38", .04], ["#fff8ec", "#c07038", .03], ["#e4d8ec", "#30285c", .09], ["#ccd8ec", "#1c3468", .1], ["#fff0e0", "#6c3838", .04], ["#dce0f4", "#2c3c7c", .08]];
const T_BEA = [["#d8d0ec", "#241c48", .1], ["#f0dcd8", "#4c2838", .1], ["#f4e4dc", "#6c3838", .06], ["#e8e4fc", "#2c2060", .06], ["#ccd8ec", "#1c3060", .14], ["#e8d4d4", "#3c2440", .1], ["#dce0fc", "#24306c", .1]];
const TABLE = [];
for (const [G, T] of [[HOUSE, T_HOU], [NIGHT, T_NIG], [HOME, T_HOM], [PROP, T_PRO], [FOLK, T_PEO], [BRIDE, T_PEO], [BEAST, T_BEA]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
// colours a mood must not turn
const all = (v) => Array(7).fill(v), FIX = { black: all("#100a1a"), shade: all("#0e0916"), smile: all("#f6ecd2"), maw: all("#0c0812"), tip: all("#120c18"), win: all("#f4b850"), winL: all("#fff0b0"), throatL: all("#d89c34") };
for (const r of TABLE) if (FIX[r[0]]) FIX[r[0]].forEach((v, i) => { r[1 + i] = v; });
export const E = { ink: INK, black: "#0a0710", pupil: "#0c0810", glint: "#fffdf2", wet: "#a8c4e4", wetL: "#eef8ff", rim: "#a4c8ff", rimWarm: "#ffc070", flame: "#ffc040", flameL: "#fff4c4", flameO: "#f08020", pool: "#ffb450", year: "#ffc83c", yearL: "#fff6b8", smoke: "#b0a4bc", moon: "#f4f0d4", tear: "#cfe4fa", vig: "#0c0818" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[2]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.skyL, 0.35), mix(M.sky, M.skyL, 0.7), M.skyL];
const L = makeLook({ name: "bowlofrings", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`bowl of rings look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "porch", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.bowlofrings = { sky: skyOf(M), fog: M.skyL, fogC: M.skyL, hills: [M.hill, M.hill], pag: [M.hill, M.hill], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => "";
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `br${p}${UID++}`;
