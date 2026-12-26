// What are you eating, Grandma? (Tiger Grandmother, Taiwan): THE LOOK. Director, 26 Dec 2026. Truth = design/DESIGN.md + design/ref/*.jpg; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as TL from "./legend-tg-look.mjs";   per frame: TL.resetIds(); TL.mood("lamp") FIRST; ... draw ...; one <svg viewBox="0 0 1080 1920"> with TL.defs(); then TL.grade() + TL.vignette() + TL.grain(seed)
//   mood(a, b = a, u = 0)   "lamp" (1-26: oil lamp on the bedside table, warm and low, olive-brown room falling off to blue-black) | "moon" (27b to the end: lamp out, ice blue moonlight from the small barred window) | "yard" (29: night path outside). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      room: wall wallL wallD (planks) | beam beamL beamD | floor floorL floorD (boards) | bed bedL bedD bedG (dark red lacquer; G = old gold line of the carving) | slat slatL slatD (underside of the bed) | sheet sheetL sheetD | quilt quiltL quiltD rose roseL roseD leaf leafL blue (its flowers) | pil pilL pilD | table tableL tableD | door doorL doorD iron ironL | night nightL (seen through window and door) under (deep dark under the bed)
//      yard: bam bamL bamD (bamboo) path pathL pathD hut hutL hutD
//      props: brass brassL brassD | glass glassL water waterL | dgum dgumL dgumD dtooth dtoothS (the false teeth) | nut nutL nutS nutD (peanut shell) | bowl bowlL bowlD | thread threadL threadD | sack sackL sackD
//      Grandma: gskin gskinL gskinS gskinD | stripe (black, through the skin) | socket glip gum gumL tooth toothL toothS mouth tongue | hair hairL hairS (hers, white grey) | shawl shawlL shawlS shawlD petal petalS (its faded flowers) | jac jacL jacS jacD (indigo jacket) patch patchS | claw clawL | earIn earF (tiger ears, inside / fur)
//      tail: tl tlL tlS (orange) tk tkL (black bands) tw (pale tip hairs)
//      children: skin skinL skinS blush lip | khair khairL khairS | gown gownL gownS gflow (blue flowers) | pyj pyjL pyjS pipe | white lash mark (red mark on her wrist from 29 on)
//   E  constants: ink, hole, eye (her tiny amber points) eyeL, iris pupil (children) rim (ice blue, on Grandma ALWAYS) rimWarm flame flameL flameC pool moon moonL tear spit glint smoke vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: RED = the shawl and the thread (same red; the bed is brown-red and dull). ORANGE = only the tail (and the flame). TURQUOISE = only the boy. Her skin is GREY, never flesh. No blood anywhere, no red in or round her mouth: gums black.
// LINE RULE: one dark ink round every shape, 0.02 of the head's height wide (7-10 px at k 440, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for light.
// LIGHT lamp: from BELOW and the viewer's right (bedside table), shadows on foreheads and on the left / upper side; ice-blue rim on Grandma from the upper left. moon: from the upper left (window), one side of every face black.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#100d16";
export const MOODS = { lamp: 0, moon: 1, yard: 2 };
const TH = [0.6, 0.9, 0.85], GRADE = ["#fffaf0", "#ffffff", "#ffffff"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const ROOM = { wall: "#5e5a48", wallL: "#8a8060", wallD: "#383a3a", beam: "#50403a", beamL: "#806650", beamD: "#2e282c", floor: "#80583a", floorL: "#b8844e", floorD: "#4c3630", bed: "#7c3428", bedL: "#b05c3c", bedD: "#461e22", bedG: "#c09048", slat: "#6a4a34", slatL: "#a07448", slatD: "#3a2a28", sheet: "#dcccaa", sheetL: "#fbf0d2", sheetD: "#948470", quilt: "#ceb488", quiltL: "#f0dcac", quiltD: "#8c7258", rose: "#bc5448", roseL: "#e08a70", roseD: "#803a3c", leaf: "#6c7c50", leafL: "#98a468", blue: "#6c84a0", pil: "#dccca8", pilL: "#fcf2d6", pilD: "#94846e", table: "#8c5a34", tableL: "#c88a4c", tableD: "#4e3228", door: "#5e4434", doorL: "#90684a", doorD: "#36282a", iron: "#40424a", ironL: "#808490", night: "#1c3058", nightL: "#4c78ac", under: "#1c1820",
  bam: "#5c8c58", bamL: "#a0cc88", bamD: "#2c4c44", path: "#7c7464", pathL: "#b4a888", pathD: "#484850", hut: "#54483e", hutL: "#80705a", hutD: "#2e2a30" };
const PROPS = { brass: "#b0803c", brassL: "#f0c468", brassD: "#64442a", glass: "#a4bcc0", glassL: "#f0faf6", water: "#88aeb4", waterL: "#c8e4e0", dgum: "#dc8078", dgumL: "#f8b0a0", dgumD: "#a04c50", dtooth: "#f8ecc8", dtoothS: "#bca47c", nut: "#d8a45c", nutL: "#f8d490", nutS: "#a06c38", nutD: "#6c4428", bowl: "#8c5834", bowlL: "#c48850", bowlD: "#4c3028", thread: "#e02c28", threadL: "#ff7058", threadD: "#901820", sack: "#ac8c58", sackL: "#d8b87c", sackD: "#6c5440" };
const GRAN = { gskin: "#a09c90", gskinL: "#dcd4b8", gskinS: "#66646a", gskinD: "#3a3844", stripe: "#1a171f", socket: "#0f0c12", glip: "#6e6264", gum: "#221a20", gumL: "#54424c", tooth: "#dccc9c", toothL: "#fbf2cc", toothS: "#8c7c58", mouth: "#0a080c", tongue: "#4c3a44", hair: "#c4c2be", hairL: "#f8f4e8", hairS: "#7c7c88", shawl: "#b82a2a", shawlL: "#e45c44", shawlS: "#721c2a", shawlD: "#40141f", petal: "#ecd8c4", petalS: "#b48c80", jac: "#3e4c78", jacL: "#6478a8", jacS: "#262e50", jacD: "#161a30", patch: "#8c8454", patchS: "#5c5840", claw: "#201c24", clawL: "#7c7c8c", earIn: "#8c6c64", earF: "#4c3a34" };
const TAIL = { tl: "#dc7820", tlL: "#ffb048", tlS: "#944418", tk: "#1e1620", tkL: "#544450", tw: "#f4e0b4" };
const KIDS = { skin: "#ecb088", skinL: "#ffdcb0", skinS: "#aa6e58", blush: "#dc7860", lip: "#a44c44", khair: "#242030", khairL: "#5c6488", khairS: "#12101a", gown: "#ece0c4", gownL: "#fff8e2", gownS: "#a49884", gflow: "#5484b8", pyj: "#36a4a0", pyjL: "#70d0c0", pyjS: "#1e6470", pipe: "#e8f4e4", white: "#fbf6ea", lash: "#14101a", mark: "#cc4c44" };
//             lamp                      moon                      yard
const T_ROOM = [["#d8d0c8", "#101428", .1], ["#7c94c0", "#0e1c40", .16], ["#8ca4d0", "#10204a", .12]];
const T_PROPS = [["#ffffff", "#ffc060", .04], ["#a0b8dc", "#142c5c", .12], ["#b0c4e4", "#142c5c", .1]];
const T_GRAN = [["#f8ecdc", "#101830", .03], ["#a8bce4", "#0e2250", .1], ["#b0c4e4", "#102450", .1]];
const T_TAIL = [["#ffffff", "#ffb040", .03], ["#d8ccd8", "#1c2c5c", .08], ["#d8ccd8", "#1c2c5c", .1]];
const T_KIDS = [["#ffffff", "#ffb458", .04], ["#a4b8e0", "#1c3878", .1], ["#acc0e4", "#1c3878", .1]];
const TAB = [];
for (const [G, T] of [[ROOM, T_ROOM], [PROPS, T_PROPS], [GRAN, T_GRAN], [TAIL, T_TAIL], [KIDS, T_KIDS]]) for (const [k, v] of Object.entries(G)) TAB.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
// colours a mood must not turn: the shawl and the thread stay red, the tail orange, the boy turquoise, peanuts and false teeth readable
const FIX = { shawl: { moon: "#94283c" }, shawlL: { moon: "#d06474" }, thread: { moon: "#d43440", yard: "#dc3440" }, threadL: { moon: "#ff8c8c" }, tl: { moon: "#c06c34" }, tlL: { moon: "#f0ac64" }, pyj: { moon: "#30889c" }, pyjL: { moon: "#74c8d8" }, nut: { moon: "#b8a078" }, nutL: { moon: "#f0e0b8" }, nutS: { moon: "#6c5c58" }, sheet: { moon: "#8ca4cc" }, sheetL: { moon: "#d4e6fc" }, gown: { moon: "#a8bcdc", yard: "#b0c4e0" }, gownL: { moon: "#e4f0ff", yard: "#e4f0ff" }, skinL: { moon: "#d4def4", yard: "#d4def4" }, mark: { moon: "#c04c60", yard: "#c84c58" } };
for (const r of TAB) if (FIX[r[0]]) for (const [m, v] of Object.entries(FIX[r[0]])) r[1 + MOODS[m]] = v;
export const E = { ink: INK, hole: "#07060b", eye: "#ffc24c", eyeL: "#fff2c0", iris: "#3c2820", pupil: "#0a080c", rim: "#8cc8f4", rimWarm: "#ffc070", flame: "#ff9c30", flameL: "#ffdc6c", flameC: "#fffbe0", pool: "#ffa040", moon: "#9cc8ff", moonL: "#dcf0ff", tear: "#d8ecff", spit: "#dcecf4", glint: "#fffdf4", smoke: "#a4b4cc", vig: "#080a16" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TAB) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.night, M.night, mix(M.night, M.nightL, 0.4), mix(M.night, M.nightL, 0.7), M.nightL];
const L = makeLook({ name: "tigergrandma", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TAB.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`tiger grandma look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "lamp", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TAB) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.tigergrandma = { sky: skyOf(M), fog: M.nightL, fogC: M.nightL, hills: [M.wallD, M.night], pag: [M.wallD, M.night], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `tg${p}${UID++}`;
