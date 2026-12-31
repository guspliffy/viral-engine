// He is already home (the vardøger, Norway): THE LOOK. Director, 24 Dec 2026. Truth = CLIP/design/ref/*.jpg + DESIGN.md; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as VD from "./legend-vd-look.mjs";   per frame: VD.resetIds(); VD.mood("candle") FIRST; ... set back, people + thing, set front, light ...; one <svg viewBox="0 0 1080 1920"> with VD.defs(); then VD.grade() + VD.vignette() + VD.grain(seed)
//   mood(a, b = a, u = 0)   "candle" (warm gold kitchen, safe) | "uneasy" (same room, the gold goes thin, plum shadows) | "door" (blue snow light from the door wins, faces still warm on the candle side) | "stairs" (the staircase: blue snow light only) |
//                           "black" (the last picture: near-black room, one candle from below) | "glad" (Dad is home: the warmest, brightest gold).  u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      room: wall wallL (lit) wallD (gap between logs) beam beamL beamD plank plankD floor floorL floorD table tableL tableD edge chair chairL chairD door doorL doorD iron ironL ironD frame stove stoveL stoveD brick brickD | cup1 cup1D cup1L (blue corner cupboard) rose roseD rosL leaf (its rose painting) | rug rugD rugL curtain curtainD | stair stairL stairD riser swall swallD (staircase) dark
//      things: bowl bowlD bowlL band soup soupL spoon spoonD spoonL bread breadD crumb wax waxD tin tinD tinL (dish) nail nailL key keyD keyL | boot bootD bootL sole | lace laceD laceL (RED laces: the OLD boots) laceB (black laces: his good boots) | coat coatS coatL (his long winter coat) ice iceD
//      outside: sky sky2 snow snowD hill hillD tree treeD moon
//      people: skin skinS skinL blush lip white lash | hairD hairDS hairDL (Dad: reddish blond) hairM.. (Mother: brown) hairL.. (Astrid: blond) hairN.. (Nils: white blond)
//              knit knitS knitL dot (Dad's sweater) trous trousS trousL | dress dressS dressL apron apronS apronL (Mother) | card cardS cardL lskirt lskirtS lskirtL stock stockS bow (Astrid) | nshirt nshirtS nshirtL npant npantS brace (Nils) brass
//      the thing: tar tarS tarD tarL (wood skin) split (cracks) splint (pale fresh splinters) rust rustL (nails) web | face faceS faceD faceL beard beardS beardL (Dad's face, worn)
//   E  constants: ink, mouth (the hole), pin (its eyes), flame flameL flameCore glow candlePool candleRim, snowLight snowLightL snowRim, shadow (boot shadows), tear, glint, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: strong red belongs to ASTRID's cardigan and to THE LACES of the old boots, nothing else (roses on the cupboard are dusty pink); navy with white dots = DAD, whoever wears it; cold blue = everything that comes from the stairs. No blood anywhere.
// LINE RULE: one dark warm ink round every shape, 0.022 of the head's height wide (6-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for light.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#1a1016";
export const MOODS = { candle: 0, uneasy: 1, door: 2, stairs: 3, black: 4, glad: 5 };
const TH = [0.18, 0.45, 0.65, 0.75, 0.95, 0.05];
const GRADE = ["#fff8ea", "#fff6f2", "#ffffff", "#ffffff", "#fff4e8", "#fffaee"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const SET = { wall: "#6e4434", wallL: "#9c6644", wallD: "#38222a", beam: "#5c3a30", beamL: "#8c5c40", beamD: "#38242a", plank: "#7a4c36", plankD: "#4a2e2c", floor: "#8a583a", floorL: "#b98250", floorD: "#53332e", table: "#a86a40", tableL: "#d69a60", tableD: "#7a4630", edge: "#704430", chair: "#7c4a34", chairD: "#4c2e2c", chairL: "#ac7248",
  dark: "#1a1118", door: "#6c4636", doorL: "#96664a", doorD: "#432c2e", iron: "#454250", ironL: "#8c8a9c", ironD: "#2a2632", frame: "#5e3a30", stove: "#3a3440", stoveL: "#6e6676", stoveD: "#221d28", brick: "#a85c44", brickD: "#70403a",
  cup1: "#2f6a94", cup1D: "#1f4668", cup1L: "#5a9cc0", rose: "#d89078", roseD: "#a05c54", rosL: "#f4e0c0", leaf: "#6a9c58", rug: "#8c3c3c", rugD: "#5c2830", rugL: "#d8b070", curtain: "#e6d6bc", curtainD: "#ac9890",
  stair: "#6a5a60", stairL: "#a094a0", stairD: "#362c3a", riser: "#4a3c46", swall: "#54424a", swallD: "#2c222e" };
const THING = { bowl: "#e6dcc8", bowlD: "#a89a94", bowlL: "#fffaf0", band: "#3c6c98", soup: "#c98a44", soupL: "#f0bc6c", spoon: "#9c6440", spoonD: "#6a402c", spoonL: "#d29a64", bread: "#c98a4c", breadD: "#8c5630", crumb: "#f0d6a4", wax: "#f4e8cc", waxD: "#c4a888", tin: "#8c8c9a", tinD: "#5a5a6a", tinL: "#d0d2dc", nail: "#57505e", nailL: "#a8a4b2", key: "#5c5464", keyD: "#38323e", keyL: "#b4acb8", boot: "#33292f", bootD: "#1c161c", bootL: "#6e5c60", sole: "#4c382e", lace: "#e8362a", laceD: "#9c2024", laceL: "#ff7458", laceB: "#2c242c", coat: "#4c4650", coatS: "#2e2a36", coatL: "#726a74", ice: "#e2f0ff", iceD: "#9cbce8" };
const OUT = { sky: "#141f56", sky2: "#3a5cae", snow: "#dce9fb", snowD: "#90a8dc", hill: "#33488c", hillD: "#22326c", tree: "#1f3f56", treeD: "#142a40", moon: "#f4f6e4" };
const PEOPLE = { skin: "#f0ac86", skinS: "#c47c62", skinL: "#ffd0a8", blush: "#e27a62", lip: "#ac4c44", white: "#fbf3e4", lash: "#2c1a22",
  hairD: "#b8683a", hairDS: "#7e4030", hairDL: "#e6985a", hairM: "#5e3a30", hairMS: "#3a2228", hairML: "#8c5c42", hairL: "#ecc064", hairLS: "#b8823c", hairLL: "#ffe8a0", hairN: "#f4dfa8", hairNS: "#c8a470", hairNL: "#fff6d2",
  knit: "#2b4378", knitS: "#1a294e", knitL: "#4c6ca8", dot: "#e8eef2", trous: "#6a6670", trousS: "#44404c", trousL: "#8c8892", dress: "#2f6650", dressS: "#1c4038", dressL: "#4e8c6c", apron: "#eee0c4", apronS: "#b8a494", apronL: "#fff8e6", card: "#c8382f", cardS: "#862530", cardL: "#ea6448", lskirt: "#4a3c5c", lskirtS: "#2e243e", lskirtL: "#6c5a80", stock: "#e6d8c4", stockS: "#a8948c", nshirt: "#e8dcc0", nshirtS: "#b09c8c", nshirtL: "#fff6e0", npant: "#7c5438", npantS: "#4e3430", brace: "#a8683c", bow: "#3f77a8", brass: "#e8b04a" };
const THINGY = { tar: "#3d2c2c", tarS: "#251a1f", tarD: "#120c12", tarL: "#6a4e44", split: "#0c080c", splint: "#a87c58", rust: "#a0522e", rustL: "#d07c48", web: "#a8a4b0", face: "#d8b09a", faceS: "#9c7468", faceD: "#5c4044", faceL: "#f0d0b8", beard: "#a45c38", beardS: "#6c382c", beardL: "#cc8452" };
//             candle                uneasy                   door                     stairs                   black                    glad
const T_SET = [["#ffffff", "#ffb858", .07], ["#d8bcc0", "#5a3468", .16], ["#a8b0e6", "#2f52a8", .2], ["#8c98de", "#24429c", .26], ["#8a84a8", "#1c1838", .34], ["#fff6e4", "#ffce80", .12]];
const T_THI = [["#ffffff", "#ffc468", .05], ["#ecd4cc", "#6a3a68", .08], ["#c8ccf0", "#3458a8", .12], ["#a8b0e6", "#2a469c", .16], ["#b8a8b4", "#2a2040", .2], ["#ffffff", "#ffd890", .06]];
const T_OUT = [["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#c8d0f0", "#141c50", .1], ["#ffffff", "#ffffff", 0]];
const T_PEO = [["#fff8ee", "#ffb050", .05], ["#f4dcd0", "#8a4a60", .06], ["#d0d4f6", "#3a5cb0", .09], ["#bcc4f0", "#2c4aa0", .13], ["#d8bca8", "#3a2440", .12], ["#ffffff", "#ffe0a0", .05]];
const T_IT = [["#fffaf0", "#ffb850", .04], ["#f4dcd0", "#8a4a60", .04], ["#d0d4f6", "#3a5cb0", .06], ["#c0c8f0", "#2c4aa0", .1], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0]];
const TABLE = [];
for (const [G, T] of [[SET, T_SET], [THING, T_THI], [OUT, T_OUT], [PEOPLE, T_PEO], [THINGY, T_IT]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
export const E = { ink: INK, mouth: "#0a060a", pin: "#fff4d8", flame: "#ff9a2e", flameL: "#ffd05a", flameCore: "#fff4c4", glow: "#ff8a30", candlePool: "#ffb450", snowLight: "#9cc4ff", snowLightL: "#dcecff", snowRim: "#86b2ff", candleRim: "#ffa850", tear: "#cfe6ff", glint: "#fffdf2", shadow: "#0e0b1c", vig: "#120a18" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[5], v[0], v[3]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.7), M.sky2];
const L = makeLook({ name: "vardoger", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`vardoger look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "candle", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.vardoger = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.hillD, M.sky], pag: [M.hillD, M.sky], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, keys = L.keys;
// the grain of folklore/look.mjs as two paths (its 900 rects cost 69 KB a frame and their opacity was rounded to 0)
const GRAIN = {};
export const grain = (seed = 1) => (GRAIN[seed] ??= (() => { const d = ["", ""]; let i = 0; for (const m of L.grain(seed).matchAll(/ x="([^"]+)" y="([^"]+)"/g)) d[i++ % 2] += `M${Math.round(m[1])} ${Math.round(m[2])}h2`; return `<g fill="none" stroke-width="2.4" opacity=".07"><path d="${d[0]}" stroke="#15152b"/><path d="${d[1]}" stroke="#fff"/></g>`; })());
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `vd${p}${UID++}`;
