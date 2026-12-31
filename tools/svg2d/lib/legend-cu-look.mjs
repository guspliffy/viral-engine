// The footprints (Curupira, Brazil): THE LOOK. Director, 24 Dec 2026. Truth = design/DESIGN.md + design/ref (key-i1-v3, creature-face-v2, key-i7-v1, cast-sheet-v1); on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as CU from "./legend-cu-look.mjs";   per frame: CU.resetIds(); CU.mood("night") FIRST; ... set back, people + creature, set front, light ...; one <svg viewBox="0 0 1080 1920"> with CU.defs(); then CU.grade() + CU.vignette() + CU.grain(seed)
//   mood(a, b = a, u = 0)   "night" (forest at night: deep blue-green, his pale yellow lantern: 1 2 9-16) | "day" (strong green, sun spots: 3 4 5 7) | "eve" (home, pink and gold sky, warm, NO orange fire: 6 8) |
//                           "rain" (slate blue: 17 19) | "room" (inside at night, candle yellow over blue: 18 20) | "ember" (its light comes in by the door: 21) | "morn" (clear pale pink and blue, mud like a mirror: 22-24).  u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      forest: trunk trunkL (lit side) trunkD (shadow shape) trunkF (far tree) far (farthest wall of forest) root rootL moss mossL mossD vine vineL leaf leafL leafD leafF fern fernL fernD mud mudL mudD mudW (wet shine, sky in it) rock rockL rockD river riverL dark
//      house: clay clayL clayD thatch thatchL thatchD door doorL doorD (blue door and shutter) frame frameD step stepL stepD fence fenceL fenceD | floor floorL floorD wall wallL wallD (inside) bed bedL bedD sheet sheetS sheetL blank blankS blankL blankP (blanket + its pattern) win (what the window shows)
//      sky: sky sky2 cloud cloudL
//      things: basket basketD basketL gun gunL gunD iron ironL ironD strap bird birdL birdD birdW frog frogL frogD belt brass pelt peltL peltD
//      people: skin skinS skinL blush lip white lash hair hairS hairL beard | shirt shirtS shirtL trous trousS trousL straw strawS strawD strawL (hat) sand sandS (sandals) | dress dressS dressL flower thread
//      creature: bark barkS barkD barkL barkR (rim of its own fire on the bark) ash | cfern cfernL cfernD orch orchS orchY
//   E  constants, light only: ink | ember emberL emberD emberCore (cracks, prints) flameR flameO flameY (the mane, three tones) | tooth toothL toothD (dark emerald glass) hole (mouth + eye holes) point (its eyes) throat | lamp lampL lampCore lampPool (PALE yellow, his lantern) candle candleL | moonRim sunSpot rainL rain drop smoke flash tear glint vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULE OF THE FILM: orange-red = the Curupira and only it. Lantern + candle are PALE yellow, sunset is pink and pale gold, clay is dusty rose-brown (never orange), the bird has no red.
// LINE RULE: one dark ink round every shape, 0.022 of the head's height wide (6-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for light.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#120f18";
export const MOODS = { night: 0, day: 1, eve: 2, rain: 3, room: 4, ember: 5, morn: 6 };
const TH = [0.7, 0.1, 0.1, 0.6, 0.4, 0.9, 0.35];
const GRADE = ["#ffffff", "#ffffff", "#fff4ee", "#ffffff", "#fffaf0", "#ffffff", "#ffffff"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const FOREST = { trunk: "#8a6a4a", trunkL: "#b8925e", trunkD: "#523c34", trunkF: "#4e6650", far: "#3c5c4c", root: "#94704c", rootL: "#c09a66", moss: "#5c8c3c", mossL: "#94c050", mossD: "#38602e", vine: "#4a7a3a", vineL: "#80b04c", leaf: "#3f8a44", leafL: "#7cc050", leafD: "#245c36", leafF: "#2f6a48", fern: "#4a9844", fernL: "#90cc58", fernD: "#2a6438",
  mud: "#8a6248", mudL: "#ae8462", mudD: "#5e4038", mudW: "#c4dcc8", rock: "#8c8c84", rockL: "#b8b8a8", rockD: "#5c5e60", river: "#4c7c80", riverL: "#a8d0c0", dark: "#1a241f" };
const HOUSE = { clay: "#c08a78", clayL: "#dcac94", clayD: "#8c5c58", thatch: "#b49a62", thatchL: "#dcc484", thatchD: "#7a6242", door: "#3a78a4", doorL: "#64a4c8", doorD: "#24507a", frame: "#7c5a44", frameD: "#4c342e", step: "#a49a90", stepL: "#ccc2b4", stepD: "#6e6664", fence: "#94785a", fenceL: "#bca07a", fenceD: "#5e4a3e",
  floor: "#90684e", floorL: "#b48a66", floorD: "#5e4238", wall: "#b88874", wallL: "#d8ac90", wallD: "#80584e", bed: "#7e5840", bedL: "#a87a56", bedD: "#4e342c", sheet: "#ece2d0", sheetS: "#b4aab0", sheetL: "#fffaee", blank: "#5e8c8c", blankS: "#3c6068", blankL: "#8cb8b0", blankP: "#e8dcc0", win: "#28406c" };
const SKYC = { sky: "#4a9cc8", sky2: "#c4e8d8", cloud: "#eef6ec", cloudL: "#ffffff" };
const THING = { basket: "#c0a060", basketD: "#7c6238", basketL: "#e4c884", gun: "#4c3228", gunL: "#7c5440", gunD: "#2c1c1a", iron: "#5a5a64", ironL: "#a0a4b0", ironD: "#34343e", strap: "#7a5238", bird: "#4a6a78", birdL: "#7ca0a8", birdD: "#2c4252", birdW: "#d8dcd0", frog: "#4c9c4c", frogL: "#a0d860", frogD: "#2a6038", belt: "#6a4630", brass: "#c8b070", pelt: "#6c5c54", peltL: "#948074", peltD: "#40363a" };
const PEOPLE = { skin: "#b87850", skinS: "#80503e", skinL: "#dc9c6c", blush: "#b85c48", lip: "#884038", white: "#fbf4e4", lash: "#1a1218", hair: "#2a2028", hairS: "#181218", hairL: "#524450", beard: "#3c2c2c", shirt: "#4c7cac", shirtS: "#2e5280", shirtL: "#7ca8cc", trous: "#dccca8", trousS: "#a08c78", trousL: "#f4e8c8", straw: "#e0c070", strawS: "#a88648", strawD: "#6c5434", strawL: "#f8e4a0", sand: "#7c5038", sandS: "#4c3028",
  dress: "#f4cc3c", dressS: "#c0922c", dressL: "#ffe880", flower: "#fffaf0", thread: "#fce070" };
const CREA = { bark: "#33241c", barkS: "#1d1613", barkD: "#0e0a0b", barkL: "#5c4334", barkR: "#c05a2c", ash: "#6e6460", cfern: "#3f8a44", cfernL: "#8ccc5c", cfernD: "#205030", orch: "#fbf6f0", orchS: "#c4b8d0", orchY: "#f0c848" };
//             night                    day                      eve                      rain                     room                     ember                    morn
const T_FOR = [["#6c9ca8", "#103050", .26], ["#ffffff", "#ffffff", 0], ["#e8b8b8", "#b06c94", .2], ["#6c88a8", "#22365c", .3], ["#8088b0", "#22305c", .3], ["#7078a0", "#1c2048", .34], ["#b4bcd4", "#8898c0", .2]];
const T_HOU = [["#6c84b0", "#142a54", .28], ["#ffffff", "#ffffff", 0], ["#ffe4d8", "#e89cac", .14], ["#7c90b4", "#263c64", .26], ["#fff0d0", "#40487c", .24], ["#8078a4", "#241c44", .3], ["#e8e4f0", "#a8b0d4", .14]];
const T_SKY = T_FOR.map(() => ["#ffffff", "#ffffff", 0]);
const T_THI = [["#a0b0c8", "#1c3458", .16], ["#ffffff", "#ffffff", 0], ["#ffece0", "#e0a0b0", .08], ["#a0b0c8", "#283c60", .16], ["#fff0d4", "#40487c", .14], ["#a8a0c0", "#241c44", .16], ["#f0ecf4", "#a8b0d4", .08]];
const T_PEO = [["#c4d0e0", "#1c3860", .1], ["#ffffff", "#ffffff", 0], ["#fff0e4", "#f0a8a8", .06], ["#b8c8e0", "#2c4468", .12], ["#fff2d8", "#40487c", .1], ["#c4b8d4", "#2c2048", .14], ["#f4f0f8", "#a8b0d4", .06]];
const T_CRE = [["#ffffff", "#0c1c34", .04], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#e8ecf8", "#1c2c4c", .06], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0]];
const TABLE = [];
for (const [G, T] of [[FOREST, T_FOR], [HOUSE, T_HOU], [SKYC, T_SKY], [THING, T_THI], [PEOPLE, T_PEO], [CREA, T_CRE]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
// skies, wet mud, far forest: set by hand per mood
const FIX = {
  sky: { night: "#101c40", eve: "#e890a8", rain: "#33425f", room: "#141d40", ember: "#0e1430", morn: "#a4b8e4" }, sky2: { night: "#28506c", eve: "#fcdca8", rain: "#6c80a0", room: "#2c4470", ember: "#28305c", morn: "#f8ccd0" },
  cloud: { night: "#28405c", eve: "#f8b8b8", rain: "#56688a", room: "#30406c", ember: "#28305c", morn: "#f4dce4" }, cloudL: { night: "#44647c", eve: "#fff0d8", rain: "#8496b0", room: "#4c5c88", ember: "#40406c", morn: "#ffffff" },
  mudW: { night: "#5c94a4", eve: "#f8c4c4", rain: "#8ca4c4", room: "#5c7ca8", ember: "#7c6c9c", morn: "#f4d0dc" }, far: { night: "#143038", eve: "#5c4868", rain: "#2c4058", morn: "#4c6478" }, trunkF: { night: "#1e424a", eve: "#705478", rain: "#38506c", morn: "#64788c" },
  river: { night: "#1c4050" }, riverL: { night: "#6ca4b0" }, mud: { morn: "#9c7468", night: "#4e4a4c" }, mudL: { morn: "#c49c8c", night: "#74706c" }, mudD: { morn: "#6c4c50", night: "#2e3038" }, dark: { night: "#0b1620", rain: "#141c2c", room: "#141830", ember: "#0c0c20", morn: "#28303c", eve: "#38283c" }, win: { day: "#a8dcf0", eve: "#f8d098", morn: "#f4d4d8", rain: "#fce8a0" } };
for (const r of TABLE) if (FIX[r[0]]) for (const [m, v] of Object.entries(FIX[r[0]])) r[1 + MOODS[m]] = v;
export const E = { ink: INK, ember: "#ff5a1e", emberL: "#ff9440", emberD: "#b8280e", emberCore: "#ffc36b", flameR: "#ee3a14", flameO: "#ff7c1c", flameY: "#ffc93c", tooth: "#0f7a4e", toothL: "#5cd49c", toothD: "#074430", hole: "#060406", point: "#fff8c8", throat: "#ff4a14", lamp: "#fff0a8", lampL: "#fffbdc", lampCore: "#ffffff", lampPool: "#ffeea0", candle: "#ffe898", candleL: "#fffbd8", moonRim: "#9cd0e8", sunSpot: "#fff4b0", rainL: "#dce8fc", rain: "#a4b8d8", drop: "#e8f0ff", smoke: "#c8ccd4", flash: "#fffef0", tear: "#d8ecff", glint: "#fffdf2", vig: "#080a14" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[1], v[0], v[5]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.7), M.sky2];
const L = makeLook({ name: "curupira", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`curupira look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "night", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.curupira = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.leafD, M.sky], pag: [M.leafD, M.sky], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `cu${p}${UID++}`;
