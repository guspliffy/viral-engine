// The empty seat (the year walk, Sweden): THE LOOK. Director, 24 Dec 2026. Truth = design/DESIGN.md + design/ref/*.jpg; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as YW from "./legend-yw-look.mjs";   per frame: YW.resetIds(); YW.mood("night") FIRST; ... set back, people, set front, light ...; one <svg viewBox="0 0 1080 1920"> with YW.defs(); then YW.grade() + YW.vignette() + YW.grain(seed)
//   mood(a, b = a, u = 0)   "night" (outside: deep blue, moon, snow glows) | "church" (the church at midnight: cold green candles inside, OUTSIDE KEYS STAY NIGHT BLUE: the cut-open picture needs both) | "home" (kitchen, one warm stove) |
//                           "sow" (night, darker, her embers are the only warmth) | "morning" (outside: gold sun on snow) | "gold" (the church in the morning, warm; outside keys = morning).  u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      OUTSIDE: sky sky2 cloud snow snowS (shadow) snowD (deep) snowL fir firD firL trunk trunkD | red-brown church boards: ext extS extD extL roof | door doorS doorD doorL iron ironS ironL (ring, lock, hinges) step
//      INSIDE THE CHURCH: wall wallS wallD wallL (blue-green painted boards) ceil ceilS vine vine2 (faded painted flowers) beam beamS beamL floor floorS floorL bench benchS benchD benchL post postS postL (the pillar) candle altar
//      KITCHEN: plas plasS plasL (white-washed) log logS logL stove stoveS stoveL soot bedw bedwS bedwL (blue painted bed) rose leaf (its flowers) sheet sheetS sheetL quilt quiltS quiltL quilt2 rug rug2 chair chairS chairL deck deckS deckL (floor) win
//      ELIN + AXEL: skin skinS skinL blush lip white lash freck eye (grey) | hair hairS hairL (straw) scarf scarfS scarfL (pale yellow) coat coatS coatL (grey wool) skirt skirtS boot bootS | night nightS nightL (nightshirt) jack jackS jackL (blue jacket) cap capS capL (THE BLUE CAP with tassel) blanket blanketS
//      THE HERO: red redS redL star (mittens, white star; the same red in every light; nothing else in the film is red)
//      CONGREGATION (night AND morning, the same clothes): bake bakeS bakeL flour (baker) teach teachS teachL lace glass (teacher) shawl shawlS shawlL clasp claspS claspL plait plaitS plaitL gdress gdressS (Grandma) bell bellS bellL (ringer's coat) | c1 c1S c2 c2S c3 c3S c4 c4S c5 c5S (the others) kerch kerch2 hairD hairDS hairG hairGS
//            living skin of the old people: old oldS oldL  | DEAD skin: tal talS talD talL (candle tallow) dlip frost frostL ice (frosted eyeball) iceD
//      SOW (BONE-PALE): hide hideS hideD hideL hole (torn open, black inside) bristle raw (badly healed skin at the saw) rust rustS rustD rustL edge (bare iron at the teeth) snout snoutS snoutL gum tooth toothS tusk tuskS
//   E  constants: ink, mouth (black hole), pin (pinpoint pupil), ember emberL emberD emberCore, green greenL (church flame) greenCore, gold goldL goldCore (candle, stove), breath, moonRim, sunRay, tear, glint, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: strong red = the mittens only. Embers = the sow only. Green light = the dead only. White breath = the LIVING only (never at a dead mouth). Clothes identical at night and in the morning.
// LINE RULE: one dark ink round every shape, 0.022 of the head's height wide (6-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for light.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#14121e";
export const MOODS = { night: 0, church: 1, home: 2, sow: 3, morning: 4, gold: 5 };
const TH = [0.6, 0.85, 0.3, 0.95, 0.05, 0.1];
const GRADE = ["#ffffff", "#f8fff8", "#fff8ea", "#ffffff", "#ffffff", "#fffaf0"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const OUT = { sky: "#5a78c8", sky2: "#a8c4ee", cloud: "#dfe8fa", snow: "#eef3ff", snowS: "#b4c2ea", snowD: "#8494cc", snowL: "#ffffff", fir: "#3a6458", firD: "#1e3a3e", firL: "#6a9a80", trunk: "#6a5248", trunkD: "#3c3034", ext: "#a8493a", extS: "#7a3230", extD: "#4a2026", extL: "#cc6a50", roof: "#5c4a50", door: "#7a5a44", doorS: "#543c34", doorD: "#32242a", doorL: "#a47e5c", iron: "#5a5c6c", ironS: "#34343f", ironL: "#a4acc0", step: "#8a8c9c" };
const IN = { wall: "#6aa6a0", wallS: "#47807e", wallD: "#2c5558", wallL: "#96ccc0", ceil: "#c8d4bc", ceilS: "#94a894", vine: "#7a9a5c", vine2: "#c08a5a", beam: "#7e5c44", beamS: "#543c34", beamL: "#aa8260", floor: "#92745a", floorS: "#665046", floorL: "#b8987a", bench: "#a87c54", benchS: "#7a563e", benchD: "#4c362e", benchL: "#d2a878", post: "#b49a78", postS: "#806a58", postL: "#dcc6a0", candle: "#f2ead2", altar: "#d8ccb0" };
const HOME = { plas: "#e8dcc6", plasS: "#b8a694", plasL: "#fff6e4", log: "#8a5e42", logS: "#5e3e32", logL: "#b48460", stove: "#f0e6d4", stoveS: "#bcaa9a", stoveL: "#ffffff", soot: "#35272a", bedw: "#4a78a4", bedwS: "#305478", bedwL: "#78a4c8", rose: "#d89a6a", leaf: "#7aa070", sheet: "#f4ecdc", sheetS: "#c0b2ac", sheetL: "#ffffff", quilt: "#c89a50", quiltS: "#946a3c", quiltL: "#ecc47c", quilt2: "#6c8c78", rug: "#7c6a94", rug2: "#c8a468", chair: "#6e4a38", chairS: "#48302a", chairL: "#9a6e50", deck: "#a07a58", deckS: "#705240", deckL: "#c8a07a", win: "#3c5ca8" };
const PEOPLE = { skin: "#f6c4a4", skinS: "#cc8a78", skinL: "#ffe0c6", blush: "#ec8c78", lip: "#b8584e", white: "#fcf6ec", lash: "#3a2a30", freck: "#cc8862", eye: "#7490a4", hair: "#ecc46c", hairS: "#b88a44", hairL: "#fce8a4", scarf: "#f2e09a", scarfS: "#bca468", scarfL: "#fff6cc", coat: "#8c90a0", coatS: "#5e6076", coatL: "#b8bcca", skirt: "#3c4a7c", skirtS: "#262f56", boot: "#6a4636", bootS: "#422c2a", night: "#f4eee2", nightS: "#b8b0bc", nightL: "#ffffff", jack: "#4a70a8", jackS: "#304a78", jackL: "#749ace", cap: "#3c64a4", capS: "#264272", capL: "#6c94d0", blanket: "#c0a478", blanketS: "#8a7058" };
const HERO = { red: "#d8262e", redS: "#961a2c", redL: "#f4584e", star: "#fff4ea" };
const CONG = { bake: "#4c4450", bakeS: "#302a38", bakeL: "#746a78", flour: "#efe8dc", teach: "#47506a", teachS: "#2c3248", teachL: "#6c7894", lace: "#e8e4da", glass: "#cfe4ea", shawl: "#7c92aa", shawlS: "#54667e", shawlL: "#aabccc", clasp: "#d4dce6", claspS: "#7c8698", claspL: "#ffffff", plait: "#f0ece4", plaitS: "#b4aeb4", plaitL: "#ffffff", gdress: "#3e3a50", gdressS: "#282438", bell: "#5e5644", bellS: "#3e382e", bellL: "#867c62",
  c1: "#56485e", c1S: "#382e42", c2: "#3e5660", c2S: "#283a44", c3: "#6a5444", c3S: "#46362e", c4: "#4c5a44", c4S: "#323c30", c5: "#625a70", c5S: "#423c4e", kerch: "#c8b89c", kerch2: "#8c8aa8", hairD: "#54403a", hairDS: "#362a2c", hairG: "#b0aaa8", hairGS: "#7c767c", old: "#eab494", oldS: "#bc7e6c", oldL: "#ffd6b6" };
const DEAD = { tal: "#d8d4a8", talS: "#98a084", talD: "#5c6c62", talL: "#f4f2d0", dlip: "#5a5a5c", frost: "#dff4f2", frostL: "#ffffff", ice: "#eef8f6", iceD: "#a4c8c8" };
const SOW = { hide: "#fff0b0", hideS: "#c8a468", hideD: "#5e4638", hideL: "#ffffff", hole: "#171018", bristle: "#efe8da", raw: "#6a4448", rust: "#a4583a", rustS: "#6e3a30", rustD: "#40242a", rustL: "#d4885a", edge: "#c8ccd4", snout: "#b46c50", snoutS: "#643630", snoutL: "#ecb498", gum: "#8a3a3e", tooth: "#e0d2a8", toothS: "#a08e6c", tusk: "#d8c496", tuskS: "#8c7452" };
//             night                    church                   home                     sow                      morning                  gold
const N_O = ["#8ea2ea", "#1a2c78", .12], T_OUT = [N_O, N_O, N_O, ["#8294e0", "#182666", .16], ["#fff4e0", "#ffd890", .07], ["#fff4e0", "#ffd890", .07]];
const N_I = ["#a2d2b4", "#1c5648", .18], G_I = ["#fff0d2", "#ffc864", .12], T_IN = [N_I, N_I, N_I, N_I, G_I, G_I];
const T_HOM = [["#ffdcb0", "#a8481c", .12], ["#ffdcb0", "#a8481c", .12], ["#ffdcb0", "#a8481c", .12], ["#ffdcb0", "#a8481c", .12], ["#fff8ea", "#ffe4ac", .08], ["#fff8ea", "#ffe4ac", .08]];
const T_PEO = [["#c8d0f8", "#2a3c94", .12], ["#c8d0f8", "#2a3c94", .12], ["#ffeace", "#e08438", .06], ["#c4c8f0", "#283480", .12], ["#ffffff", "#ffe8b8", .05], ["#ffffff", "#ffe8b8", .05]];
const T_RED = [["#f4e4f4", "#ffffff", 0], ["#f4e4f4", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#f0e0f0", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0]];
const N_C = ["#b6d6c2", "#1c4844", .14], G_C = ["#fff8ea", "#ffd47c", .05], T_CON = [N_C, N_C, ["#ffe8ca", "#d87830", .07], N_C, G_C, G_C];
const N_D = ["#f0f0de", "#56705e", .06], T_DEA = [N_D, N_D, N_D, N_D, N_D, N_D];
const N_S = ["#c4c8f0", "#1a2a72", .1], T_SOW = [N_S, N_S, N_S, N_S, N_S, N_S];
const TABLE = [];
for (const [G, T] of [[OUT, T_OUT], [IN, T_IN], [HOME, T_HOM], [PEOPLE, T_PEO], [HERO, T_RED], [CONG, T_CON], [DEAD, T_DEA], [SOW, T_SOW]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
const FIX = { sky: { night: "#1b3066", church: "#1b3066", sow: "#152552", morning: "#7ab4e8", gold: "#7ab4e8" }, sky2: { night: "#456399", church: "#456399", sow: "#38538c", morning: "#ffe2a8", gold: "#ffe2a8" }, win: { morning: "#bfe0f8", gold: "#bfe0f8" } };
for (const r of TABLE) if (FIX[r[0]]) for (const [m, v] of Object.entries(FIX[r[0]])) r[1 + MOODS[m]] = v;
export const E = { ink: INK, mouth: "#0a080e", pin: "#10141c", ember: "#ff7a24", emberL: "#ffb84a", emberD: "#a82e18", emberCore: "#fff0b0", green: "#7ef0b0", greenL: "#c8ffdc", greenCore: "#f4fff4", gold: "#ffb648", goldL: "#ffdc8c", goldCore: "#fff6d0", breath: "#f4f8ff", moonRim: "#a8d0ff", sunRay: "#ffe9a8", tear: "#dff2ff", glint: "#ffffff", vig: "#0e1230" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[5], v[0], v[3]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.7), M.sky2];
const L = makeLook({ name: "yearwalk", src, sky: skyOf, vig: 0.12 });
export const snowN = (day = 0) => ({ snow: mix("#8fa8cc", M.snow, day), snowS: mix("#5772a1", M.snowS, day), snowD: mix("#46608f", M.snowD, day), snowL: mix("#c6dcf4", M.snowL, day) });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`year walk look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "night", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.yearwalk = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.firD, M.sky], pag: [M.firD, M.sky], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `yw${p}${UID++}`;
