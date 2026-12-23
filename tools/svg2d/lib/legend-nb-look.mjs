// Come tomorrow (Nale Ba, India): THE LOOK. Director, 23 Dec 2026. Keys i1-v3 / i7-v2 + the two witch pictures are the truth; built on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as NB from "./legend-nb-look.mjs";   per frame: NB.resetIds(); NB.mood("night") FIRST; ... set back, people / witch, set front, rain, light ...; one <svg viewBox="0 0 1080 1920"> with NB.defs();
//   order: set back -> people + witch -> set front -> rain front -> light (screen) -> NB.grade() -> NB.vignette() -> NB.grain(seed)      (the board does grade / vignette / grain)
//   mood(a, b = a, u = 0)   "night" (1-9, 13-17: blue lane, orange lamp room) | "gold" (10-12: last sun, the safest place) | "moon" (18: clear, light blue moon) | "dusk" (19: violet storm light) |
//                           "rain" (20-25: teal-black outside, the lamp small) | "warm" (26-27: the warmest light of the film) | "cold" (28: blue, dead). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E, no hex anywhere else (missing one? add it to the table here, in your own group).
//      OUTSIDE (O1 tunes): sky sky2 star moonC cloudC cloudD | wall wallL wallD (clay plaster) brick brickD mortar | door doorD doorL doorEdge iron ironL frame frameD | tile tileD tileL beam beamD beamL | step stepD stepL ground groundD groundL wet wetL grass grassD |
//            hA hAD hB hBD hC hCD (the neighbours' house walls) dA dB dC (their doors) pot potD cloth1 cloth2 cloth3 bike dog dogD tin tinD glow (a window with a lamp behind it)
//      INSIDE (I1 tunes): rwall rwallL rwallD (ochre plaster) rbeam rbeamD rbeamL rfloor rfloorL rfloorD (red oxide) rdoor rdoorD rdoorL (the door from inside) bar barD barL | mat matD matPat pillow pillowD sheet sheetD | rpot rpotD brass brassD brassL shelf shelfD calP calA calB calC (calendar picture) winD (black window) winBar winBarL
//      CHALK (O1): chalk chalkS chalkW (white water) chalkWS
//      PEOPLE (P1 tunes): skin skinS skinL blush lip white hair hairS sheen | dress dressD dressL ribbon ribbonD (Asha) | vest vestD shorts shortsD (Ravi) | sari sariD sariL sariEdge sariEdgeD blouse blouseD bag bagD mbang mbangL (Mom) | umb umbD umbL umbRib | iris pupil mouthIn tongue stud (her nose stud) patch thread (Asha's careful patch, seams) sandal sandalD blouseE
//      WITCH (W1 tunes): wskin wskinS wskinL wvein | silk silkD silkDD silkL bord bordD bordL | clo cloS cloSS cloL wlip (the wet cloth over her face, the kind lips) sock (sockets, mouth) thread | marig marigD | whair whairS whairL | fing fingS fingD (THE FINGER) | bang bangD bangL | rimC rimL (ice-blue rim) drip dripL
//   E  constants: ink, flame, flameCore, halo, point (her cold eye points), pointG, glint, tear, dust, bolt (lightning)
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULE: chalk and THE FINGER are the same white and the lightest things of every picture. Strong yellow belongs to silk and sari only (hers rotten, Mom's clean: at a glance the same). Red = the umbrella and Asha's ribbons, nothing else is as red.
// LINE RULE (the keys): one dark ink round every shape, 0.026 hh wide (7-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tone + one hard-edged shadow shape + few light strokes + fine paper grain. No gradients except lamp light.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#120e20";
export const MOODS = { night: 0, gold: 1, moon: 2, dusk: 3, rain: 4, warm: 5, cold: 6 };
const TH = [0.75, 0.2, 0.4, 0.6, 0.85, 0.3, 0.95];
const GRADE = ["#ffffff", "#ffffff", "#ffffff", "#ffffff", "#f6f8ff", "#ffffff", "#f0f4ff"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
//  base colours under a neutral light, by group; a mood = [multiply, toward, how much] per group
const SKY = { sky: ["#152352", "#f2a24e", "#2c4f9c", "#4a3468", "#13263a", "#1a2a48", "#142840"], sky2: ["#27407c", "#f8cf7e", "#5f8cd0", "#8a4f78", "#1f4150", "#2a4266", "#24465c"], star: ["#cfe0ff", "#fff0c8", "#eaf3ff", "#cfc0e8", "#5a7a8a", "#5a7a9a", "#6a8aa0"],
  moonC: ["#dfe9ff", "#fff3cf", "#f4f8ff", "#d8c8e8", "#8aa8b8", "#8aa8c8", "#a8c4d8"], cloudC: ["#2c3f78", "#fbc070", "#6c94d4", "#5e4478", "#22404e", "#2a3c5c", "#2a4a5e"], cloudD: ["#1c2c60", "#d87a4a", "#456cb4", "#3c2c5c", "#162e3c", "#1c2c4a", "#1a3448"], glow: ["#ffb450", "#ffd070", "#ffbe60", "#ffae58", "#e89a4a", "#ffb450", "#c8864a"] };
const OUT = { wall: "#a0708a", wallL: "#c89a9c", wallD: "#6a4a74", brick: "#c0614c", brickD: "#84404a", mortar: "#7a5a74", door: "#2c7478", doorD: "#1a4c5a", doorL: "#4a9c98", doorEdge: "#143844", iron: "#3a3650", ironL: "#7a7898", frame: "#4a5a72", frameD: "#2e3a54", tile: "#a0564e", tileD: "#683a4a", tileL: "#c87c62", beam: "#765044", beamD: "#48323a", beamL: "#9c7058",
  step: "#8c7488", stepD: "#5c4c6a", stepL: "#b49aa4", ground: "#6c6484", groundD: "#474264", groundL: "#8c84a0", wet: "#4c6a98", wetL: "#a8ccf0", grass: "#4c7a5c", grassD: "#2e5248", hA: "#8a7a94", hAD: "#5c5074", hB: "#b0846c", hBD: "#7a5660", hC: "#7f9088", hCD: "#54646c", dA: "#3c6a4c", dB: "#7c4c38", dC: "#4c6c9c", pot: "#b8603c", potD: "#7a3c38", cloth1: "#c8586a", cloth2: "#e0c89c", cloth3: "#5c88a8", bike: "#3c3c54", dog: "#c0905c", dogD: "#80583c", tin: "#8898a8", tinD: "#5a6a80" };
const IN = { rwall: "#d8874a", rwallL: "#f4b264", rwallD: "#9c5638", rbeam: "#8a5636", rbeamD: "#553428", rbeamL: "#b8784a", rfloor: "#a84e38", rfloorL: "#d07850", rfloorD: "#74342e", rdoor: "#38706c", rdoorD: "#224c50", rdoorL: "#5c968a", bar: "#a8683c", barD: "#6c4030", barL: "#d09458", mat: "#dcb068", matD: "#a87844", matPat: "#b8503c", pillow: "#e8dcc4", pillowD: "#b8a08c", sheet: "#7c94a4", sheetD: "#526478",
  rpot: "#c4643c", rpotD: "#823c30", brass: "#e0ad3c", brassD: "#8c6024", brassL: "#ffe08c", shelf: "#7c4c34", shelfD: "#4c3028", calP: "#f0e4c8", calA: "#6c9c8c", calB: "#dc9450", calC: "#b44c44", winD: "#141c38", winBar: "#4c4458", winBarL: "#8c84a0" };
const CHALK = { chalk: "#f6f4ec", chalkS: "#c8ccd4", chalkW: "#eef0ea", chalkWS: "#b4c0cc" };
const PEOPLE = { skin: "#a9683c", skinS: "#82492a", skinL: "#c98a56", blush: "#c05c44", lip: "#8c3c38", white: "#fbf5ea", hair: "#1c1420", hairS: "#0f0a14", sheen: "#4c3c5c", dress: "#2f7a4c", dressD: "#1d5238", dressL: "#4c9c64", ribbon: "#d8382c", ribbonD: "#942420", vest: "#f4eee0", vestD: "#c0b4b0", shorts: "#a8905c", shortsD: "#74603e",
  sari: "#eaaa30", sariD: "#b87420", sariL: "#fccc60", sariEdge: "#c83c2c", sariEdgeD: "#8a2824", blouse: "#a83c30", blouseD: "#742a28", bag: "#8c7450", bagD: "#5c4a38", mbang: "#1f8a5c", mbangL: "#8ce0b0", umb: "#d4302c", umbD: "#8c1c28", umbL: "#f0604c", umbRib: "#3c2c3c",
  iris: "#4a2618", pupil: "#140b12", mouthIn: "#38141e", tongue: "#a8504a", stud: "#f0c860", patch: "#5c8a5a", thread: "#d8c890", sandal: "#5c3a28", sandalD: "#38221c", blouseE: "#d8a040" };
const SKINK = new Set("skin skinS skinL blush lip white iris pupil mouthIn tongue".split(" ")), PSKIN = Object.fromEntries(Object.entries(PEOPLE).filter(([k]) => SKINK.has(k)));   // faces and hands stay warmer than cloth
const WITCH = { wskin: "#5d6f7c", wskinS: "#34424f", wskinL: "#8ea4b2", wvein: "#46586c", silk: "#b07a1e", silkD: "#7c5216", silkDD: "#4c3012", silkL: "#d8a03c", bord: "#d9a83a", bordD: "#8c6420", bordL: "#f4d47c", clo: "#c09a5a", cloS: "#84643a", cloSS: "#4c3826", cloL: "#e6c88c", wlip: "#a4643e", sock: "#0c0a12", thread: "#a07c48", marig: "#a8501c", marigD: "#6c3014", whair: "#17131f", whairS: "#0a0810", whairL: "#3c4460", bang: "#1f7a55", bangD: "#12483a", bangL: "#7cdcac", rimC: "#7cc0f4", rimL: "#d8f0ff", drip: "#a8ccec", dripL: "#eef8ff" };
const FING = { fing: "#f6f3ea", fingS: "#ccd0d6", fingD: "#8c98a8" };   // THE FINGER is the same white in every mood
//               night                       gold                         moon                        dusk                        rain                        warm                        cold
const T_OUT = [["#8a94d8", "#1a2460", .12], ["#ffd8a0", "#ffa040", .12], ["#b8d0ff", "#4a78d0", .10], ["#a88cc0", "#3c2454", .12], ["#749cb0", "#0c2836", .16], ["#7c9cc0", "#142848", .14], ["#80a8c4", "#10304a", .14]];
const T_IN  = [["#ffe0b8", "#ff9838", .05], ["#fff0d0", "#ffb850", .10], ["#c0c8f0", "#3c5cb0", .10], ["#f0c8b8", "#7c3c50", .08], ["#d8a890", "#3c2438", .12], ["#ffecc8", "#ffa840", .10], ["#8090b8", "#142848", .14]];
const T_CHK = [["#ffffff", "#ffffff", 0], ["#fff4dc", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#f4ecfa", "#ffffff", 0], ["#f4faff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#f4faff", "#ffffff", 0]];
const T_PEO = [["#fff0dc", "#ff9838", .03], ["#fff4dc", "#ffb850", .06], ["#d8e2ff", "#4a78d0", .07], ["#d8c4e0", "#3c2454", .07], ["#ecd0c0", "#3c2438", .07], ["#fff4e0", "#ffa840", .05], ["#b0c0dc", "#142848", .1]];
const T_SKN = [["#fff4e8", "#ff9838", .02], ["#fff8e8", "#ffb850", .04], ["#e8ecff", "#4a78d0", .04], ["#ecdcec", "#3c2454", .04], ["#f8e4d8", "#3c2438", .03], ["#fff8ec", "#ffa840", .04], ["#ccd4e8", "#142848", .06]];
const T_WIT = [["#ffffff", "#1a2460", .02], ["#d8a888", "#5c2c30", .16], ["#e8f0ff", "#4a78d0", .03], ["#e8dcf0", "#3c2454", .05], ["#e8f4ff", "#0c2836", .05], ["#fff0dc", "#ffa840", .03], ["#d8e8f8", "#10304a", .06]];
const T_FIN = T_CHK;
const TABLE = [];
for (const [k, v] of Object.entries(SKY)) TABLE.push([k, ...v]);
for (const [G, T] of [[OUT, T_OUT], [IN, T_IN], [CHALK, T_CHK], [PEOPLE, T_PEO], [PSKIN, T_SKN], [WITCH, T_WIT], [FING, T_FIN]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
export const E = { ink: INK, flame: "#ffb43c", flameCore: "#fff3c0", halo: "#ff9a34", point: "#f2fbff", pointG: "#9cd4ff", glint: "#fffdf4", tear: "#e8f4ff", dust: "#fbfaf4", bolt: "#eaf4ff", vig: "#0a0a20" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[1], v[0], v[4]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.7), M.sky2];
const L = makeLook({ name: "nale-ba", src, sky: skyOf, vig: 0.14 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`nale-ba look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "night", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL["nale-ba"] = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.sky, M.sky2], pag: [M.sky, M.sky2], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `nb${p}${UID++}`;
