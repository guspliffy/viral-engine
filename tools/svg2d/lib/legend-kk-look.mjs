// Say "black" (the Karakoncolos, Turkey): THE LOOK. Director, 24 Dec 2026. Truth = design/ref/key-i1-v2, kara-big-v3, key-i6-v2 + DESIGN.md; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as KK from "./legend-kk-look.mjs";   per frame: KK.resetIds(); KK.mood("snow") FIRST; ... set back, people + creature, set front, weather, light ...; one <svg viewBox="0 0 1080 1920"> with KK.defs(); then KK.grade() + KK.vignette() + KK.grain(seed)
//   mood(a, b = a, u = 0)   "snow" (1-14, 20: blue snow night, small warm windows, snow lights from below) | "storm" (15-19: white-grey, almost no contrast) | "day" (6 through the comb: this morning, friendly room) |
//                           "fire" (21-29: orange firelight, thick brown shadows, one cold blue rim).  u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      lane + house: sky sky2 cloud hill hillD tree treeD | snow snowS (shadow) snowD (deep blue fold) snowL (lit) ice iceL | stone stoneD stoneL plank plankD plankL (dark upper floor) beam beamD beamL roof gate gateD gateL iron ironL win winL (warm glass) winD (dark glass) frame path
//      room: wall wallL wallD (plaster) base baseD baseL (stone foot of the wall) floor floorD floorL ceil ceilD | hearth hearthD hearthL soot | copper copperD copperL | rug rugD rugL (red kilim) rugB (blue) rugC (cream) | chest chestD chestL brass | stool stoolD | pillow pillowD
//      wood pile: log logD logL ring (cut face) bark
//      people: skin skinS skinL blush lip white iris lash | hair hairS hairL (Gul + mother, dark brown) | coat coatS coatL (Gul, dark green) knit knitS (brown jumper) scarf scarfS scarfL (red) boot bootS bootL | mdress mdressS mdressL (mother, plum-brown) mitten mittenS (little red mittens) | sleeve sleeveS (the false grandma's dark sleeve)
//      shawl: shawl shawlS shawlD shawlL petal petalS heart leaf border
//      creature: fur furS furD furL | hide hideS hideD hideL (ice skin) crack | rag ragD | rope bell bellD bellL | gum
//      comb: wood woodS woodL | steel steelD steelL
//   E  constants: ink, mouth (the slot), eye (milk white), eyeS, pin (pinpoint), hole (dark inside of the palm hole), holeFire (firelight through it), iceRim (blue rim 3-4 px, on the creature in EVERY mood), fireRim, glow, flame flameL flameCore, lantern, breath, tear, glint, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: only two strong colours: her red scarf and the red shawl (+ the little red mittens). Black = never a person. No blood. "fire" = everything warm except the ice-blue rim and the window.
// LINE RULE: one dark ink round every shape, 0.02 of the head's height wide (6-9 px at k 400, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for light. No svg blur.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#10131e";
export const MOODS = { snow: 0, storm: 1, day: 2, fire: 3 };
const TH = [0.6, 0.5, 0.05, 0.7];
const GRADE = ["#ffffff", "#ffffff", "#fff6e6", "#fff4e4"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const LANE = { sky: "#0e1a36", sky2: "#29446c", cloud: "#1d3154", hill: "#22385c", hillD: "#162642", tree: "#14243a", treeD: "#0d182a", snow: "#8fb0d2", snowS: "#5c80ac", snowD: "#38577f", snowL: "#d4e6f6", ice: "#9cc6de", iceL: "#e2f4fc", stone: "#4c5a6e", stoneD: "#2f3a4e", stoneL: "#7488a0", plank: "#3d3844", plankD: "#262534", plankL: "#5e5a68", beam: "#4a3e42", beamD: "#2c2630", beamL: "#766468", roof: "#2c3040", gate: "#2c2a36", gateD: "#191a26", gateL: "#4e4c5c", iron: "#3c424e", ironL: "#8a98a8", win: "#f2a440", winL: "#ffd884", winD: "#182236", frame: "#463a40", path: "#7596bc" };
const ROOM = { wall: "#b08a64", wallL: "#d4ae7e", wallD: "#74563e", base: "#7c6a5a", baseD: "#504238", baseL: "#a6907a", floor: "#8a5a38", floorD: "#54341f", floorL: "#b47e50", ceil: "#5e4030", ceilD: "#382418", hearth: "#8e7864", hearthD: "#564638", hearthL: "#bca48a", soot: "#241a18", copper: "#c0683a", copperD: "#7c3c2a", copperL: "#f2a868", rug: "#9c3430", rugD: "#642024", rugL: "#c45a48", rugB: "#38566e", rugC: "#e0c290", chest: "#7a4e2e", chestD: "#4a2e1c", chestL: "#ac7848", brass: "#d09a44", stool: "#8c5e38", stoolD: "#563820", pillow: "#c89a58", pillowD: "#8c6438", log: "#6e5a4c", logD: "#42362e", logL: "#96806c", ring: "#c0a07c", bark: "#54463e" };
const PEOPLE = { skin: "#d3a077", skinS: "#a8754f", skinL: "#eec29a", blush: "#d07858", lip: "#96503e", white: "#f6f0e4", iris: "#3a2418", lash: "#1a1216", hair: "#3c2a22", hairS: "#241a18", hairL: "#6e4e3a", coat: "#2f5a44", coatS: "#1e3c30", coatL: "#4c7e62", knit: "#7a5a42", knitS: "#523a2c", scarf: "#b8342c", scarfS: "#7c1e22", scarfL: "#de5a46", boot: "#6a4630", bootS: "#402a20", bootL: "#946848", mdress: "#5a3e50", mdressS: "#3a2836", mdressL: "#7e5c70", mitten: "#c43a30", mittenS: "#842424", sleeve: "#3a3a4a", sleeveS: "#24242f" };
const SHAWL = { shawl: "#ac2c2a", shawlS: "#7a1c22", shawlD: "#4c1218", shawlL: "#d2504a", petal: "#ecd0a8", petalS: "#c09a74", heart: "#d08a34", leaf: "#3f6b57", border: "#d8a06a" };
const KARA = { fur: "#8f979c", furS: "#5c656c", furD: "#2c333c", furL: "#ccd6da", hide: "#9fb4be", hideS: "#6c838f", hideD: "#3c4e5c", hideL: "#cfe0e6", crack: "#e6f4f8", rag: "#2e3440", ragD: "#191d28", rope: "#6e5e4c", bell: "#a8804a", bellD: "#5e4428", bellL: "#e4c080", gum: "#4a4452" };
const COMB = { wood: "#8a5e3a", woodS: "#573822", woodL: "#bc8a58", steel: "#7e8892", steelD: "#3a424e", steelL: "#dce8f0" };
//             snow                      storm                     day                      fire
const T_LANE = [["#ffffff", "#ffffff", 0], ["#e4ecf4", "#b4c2d0", .52], ["#ffffff", "#ffffff", 0], ["#c8d4f0", "#0c1830", .18]];
const T_ROOM = [["#8c9cc8", "#1c2c50", .3], ["#c4ccd8", "#a4b2c0", .45], ["#fff8ea", "#ffe8b8", .12], ["#ffd6a6", "#5a2412", .05]];
const T_PEO = [["#d2dcf2", "#24406c", .05], ["#ccd6e4", "#a6b4c4", .3], ["#fffaf0", "#ffeac0", .05], ["#ffead4", "#d0581c", .035]];
const T_KARA = [["#e0ecf8", "#1c3454", .05], ["#e4ecf4", "#aab8c6", .4], ["#ffffff", "#ffffff", 0], ["#ecdfd0", "#3a1c14", .04]];
const T_COMB = [["#ccd8f0", "#1c3458", .08], ["#d4dce8", "#a4b2c2", .35], ["#ffffff", "#ffffff", 0], ["#ffdcb0", "#a04818", .06]];
const TABLE = [];
for (const [G, T] of [[LANE, T_LANE], [ROOM, T_ROOM], [PEOPLE, T_PEO], [SHAWL, T_PEO], [KARA, T_KARA], [COMB, T_COMB]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
// windows stay warm at night; the storm swallows sky and ground alike; wet fur in the warm room is dark; red stays red in the snow
const FIX = { win: { snow: "#f2a440", storm: "#e8c078", fire: "#1c3050" }, winL: { snow: "#ffd884", storm: "#f6e0b0", fire: "#4a6e98" }, winD: { fire: "#101d34" }, sky: { storm: "#8c9cae" }, sky2: { storm: "#b8c6d4" }, cloud: { storm: "#a4b2c2" }, snow: { storm: "#c6d2de", fire: "#7c9cc0" }, snowS: { storm: "#98a8ba" }, snowD: { storm: "#76889c" }, snowL: { storm: "#eef4f8" },
  skin: { snow: "#c4906c", fire: "#e89f74" }, skinS: { snow: "#8a6250", fire: "#a9705a" }, skinL: { snow: "#e4b892", fire: "#fbcb9c" }, coat: { fire: "#3c5230" }, coatS: { fire: "#26381f" }, coatL: { fire: "#7a8a48" }, blush: { fire: "#dc5e4a" }, hair: { fire: "#3a281e" }, hairS: { fire: "#21160f" }, hairL: { fire: "#73503a" }, hide: { fire: "#a8bcc8" }, hideS: { fire: "#70889a" }, hideD: { fire: "#3a4c5c" }, hideL: { fire: "#deeef4" }, crack: { fire: "#eef8fb" },
  wall: { fire: "#b89c74" }, wallL: { fire: "#dcc296" }, wallD: { fire: "#6e5a42" },
  scarf: { snow: "#a8302e", storm: "#a05454" }, scarfS: { snow: "#6c1c26" }, scarfL: { snow: "#d2584c" }, mitten: { snow: "#b8362f" }, fur: { fire: "#8f999e" }, furS: { fire: "#596369" }, furD: { fire: "#2a3138" }, furL: { fire: "#ccd6da" } };
for (const r of TABLE) if (FIX[r[0]]) for (const [m, v] of Object.entries(FIX[r[0]])) r[1 + MOODS[m]] = v;
export const E = { ink: INK, mouth: "#05070c", eye: "#e8eef0", eyeS: "#9aa8b2", pin: "#07090e", hole: "#0a0d14", holeFire: "#ffa23c", iceRim: "#a6dcff", fireRim: "#ffa04a", glow: "#ff8a30", flame: "#ff9a2e", flameL: "#ffd05a", flameCore: "#fff4c4", lantern: "#ffc860", breath: "#dcecfa", tear: "#d6ecff", glint: "#fffdf6", vig: "#070b16" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[2], v[0], v[3]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.7), M.sky2];
const L = makeLook({ name: "karakoncolos", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`karakoncolos look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "snow", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.karakoncolos = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.hillD, M.sky], pag: [M.hillD, M.sky], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `kk${p}${UID++}`;
