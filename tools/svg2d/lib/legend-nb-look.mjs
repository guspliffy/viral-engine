// Was it like this? (the faceless ghost, Noppera-bo, Japan): THE LOOK. Director, 24 Dec 2026. Truth = design/ref/*.jpg (LOOK OK by Jonny, 24 Dec); on folklore/look.mjs makeLook, the way of legend-bt-look.mjs.
// ============================== USAGE ==============================
//   import * as NB from "./legend-nb-look.mjs";   per frame: NB.resetIds(); NB.mood("water") FIRST; ... set back, people, creature, props, set front ...; one <svg viewBox="0 0 1080 1920"> with NB.defs();
//   order: set back -> far mist -> creature / people -> set front -> near mist -> light (screen) -> NB.grade() -> NB.vignette() -> NB.grain(seed)   (the BOARD does grade, vignette, grain, captions)
//   mood(a, b = a, u = 0)   "water" (blue-green moon night, his lantern the only warm thing: 1-4, 25, 29, 30a) | "lane" (black-blue lane, one far warm light: 5) | "stall" (warm lamp + steam, night behind: 6-9) |
//        "dark" (the lamp is out: moon + dying red stove: 10-14) | "door" (night outside, warm door and paper wall: 15, 16, 18, 28, 30b, 31, 32) | "home" (warm room: 17, 19) | "pale" (the same room, the warmth draining: 20-22) |
//        "low" (one lamp from below, deep shadows: 23, 24, 26, 27). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour of a set / prop / person / creature comes from M or E; no hex elsewhere. (A missing colour: add a row HERE, one line, say so in your report.)
//      sky, water: night night2 teal (low sky) cloud moonDisc moonD star fog fogL water waterL (moon lines) waterD waterW (lit by the lantern) bank bankL bankD grass grassL willow (trunk) willowD willowL leaf leafL leafD hill hillD
//      stall + lane: wood woodL woodD woodDD plank plankD paperR (paper roof) paperRL paperRD noren (short cloth) norenD bowl bowlD bowlL steam stove stoveD coal coalL glass glassL (wind chime) slip (its paper strip) lane laneL laneD wall wallL wallD (plaster) roof roofL roofD
//      house: lit litL litD (paper wall, door light) frame frameD cloth clothL clothD clothDD (long indigo cloths) print printL (blue handprints) tub tubL tubD dye stone stoneL stoneD | inside: wallI wallIL wallID beam beamL beamD floorI floorIL floorID mat matL matD matEdge tray trayD tea pot potL potD lampP lampPL (paper lamp) wet wetL wetD (the damp white cloth)
//      THE CREATURE: wax waxL waxLL (thin stretched skin, wet light) waxD waxDD (hollow under the skin) waxM waxMD (flesh-mauve shadow of the stretched skin, the dark behind it) waxR (red coal light on it) inkS (wet ink streaks) coatG coatGL coatGD stripe hide hideL hideD (coarse animal hair) hand handL handD (paper white)
//      people: skin skinL skinS (Shiro) wskin wskinL wskinS (Haru + the thing as Haru) oskin oskinL oskinS (the old man) yskin yskinL yskinS (the watchman) blush lip mouthIn tongue | hair hairS sheen | hairO hairOS (old man's grey)
//      clothes: ochre ochreL ochreD sash sashD trous trousD | robe robeL robeD (Haru's wet white under-robe) | kim kimL kimD kimP (indigo kimono + white waves) obi obiD obiL collar collarD | headc headcD (headcloth) | guard guardL guardD (short dark coat)
//      hands: dyeN dyeNL (Haru's dyed hands in moonlight, black-blue: 1-4) dyeB dyeBL dyeBD (the same hands by lantern: 25, 29) mark (the five marks on his sleeve)
//      props: paper paperL paperD (round lantern) clap clapD (wooden clappers) cord cordD
//   E  constants: ink, white, iris, eyeW, glint, flame, flameL, rim (ICE-BLUE rim of the creature, 3-4 px, always), moonRim, lampRim (amber), tear, coalRim
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink round every shape, 7-9 px at k 450, 5-6 px at k 250 (0.018 hh, min 3.5 px), swelling and thinning; inner lines half of that. Cel shading in 2-3 flat tones with hand-cut edges + a few hatching strokes, a thin moon rim or lamp rim.
// Shiro's coat is OCHRE, never blue; the marks and the dyed hands are the only strong blue ON people (her kimono is darker and greyer). Deterministic: hash seeds only.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#14121c";
export const MOODS = { water: 0, lane: 1, stall: 2, dark: 3, door: 4, home: 5, pale: 6, low: 7 };
const TH = [0.55, 0.6, 0.15, 0.9, 0.35, 0.05, 0.5, 0.85];
const GRADE = ["#ffffff", "#eef3fb", "#ffffff", "#e6edf8", "#ffffff", "#ffffff", "#f4f6f2", "#f6ece6"];
const TURN = [null, ["#16305a", 0.12], ["#ff9a4a", 0.05], ["#1c3a66", 0.2], ["#24406a", 0.05], ["#ffb868", 0.08], ["#7f94a0", 0.2], ["#4a2a44", 0.18]];
const P = (a, w) => ({ dark: mix(a, "#35507c", w), lane: mix(a, "#2c4878", w * 0.8), pale: mix(a, "#8b9aa4", w * 0.6), low: mix(a, "#6a3a44", w * 0.7) });   // people keep their own colours
const K = (a) => ({ lane: a, stall: a, dark: a, door: a, home: a, pale: a, low: a });                                   // keeps its colour in every mood
const SRC = {
  night: ["#0f2036", { stall: "#1a1a30", door: "#141f3c" }], night2: ["#1c3a52", { stall: "#27243e", door: "#20304f" }], teal: ["#2f6272", { lane: "#25486a", stall: "#3a3050", dark: "#24466a", door: "#2f4a6c" }], cloud: ["#3b6474", { lane: "#2f4c6c", dark: "#2f4c70", door: "#34506e" }], moonDisc: "#eef0dc", moonD: "#c2cbc4", star: "#cfdce6",
  fog: ["#5e8a94", { lane: "#4b6c8c", dark: "#46688e", door: "#4d6a8a" }], fogL: ["#9cc0c0", { lane: "#83a4bc", dark: "#7a9cc0", door: "#86a2bc" }], water: "#12303e", waterL: "#5f98a2", waterD: "#0a1c28", waterW: ["#e29a4c", K("#e29a4c")], bank: "#33473c", bankL: "#587058", bankD: "#1c2a28", grass: "#3f5a46", grassL: "#7a966c", willow: "#3c3a3c", willowD: "#1f2028", willowL: "#66706c", leaf: "#4f7860", leafL: "#88ab80", leafD: "#25443f", hill: "#1f4050", hillD: "#152c3c",
  wood: ["#6b4630", { dark: "#413a48", lane: "#3f3a4a", door: "#584038" }], woodL: ["#a06c40", { dark: "#66626e", lane: "#5e6076", door: "#8a6244" }], woodD: ["#41291f", { dark: "#272633", lane: "#262736" }], woodDD: "#1f1618", plank: ["#7c5438", { dark: "#4a4350", lane: "#454456", door: "#604638" }], plankD: ["#4c3124", { dark: "#2c2a38", lane: "#2a2b3c", door: "#3c2c2c" }],
  paperR: ["#d6a566", { dark: "#7d8794", lane: "#c08e58" }], paperRL: ["#f6d08c", { dark: "#aebcc6", lane: "#ecb86c" }], paperRD: ["#9a6a3c", { dark: "#4f5a6c", lane: "#80583c" }], noren: ["#b8503a", { dark: "#5c4450" }], norenD: ["#74302a", { dark: "#38303e" }], bowl: "#8c3a30", bowlD: "#56221f", bowlL: "#d47a58", steam: "#f0dcc0", stove: "#55433c", stoveD: "#2e2424", coal: ["#e2502a", K("#e2502a")], coalL: ["#ffb45a", K("#ffb45a")],
  glass: "#a8d4d8", glassL: "#f2ffff", slip: ["#efe2c4", { dark: "#c4cdd0", door: "#d6d4c8" }], lane: ["#4a4038", { lane: "#27354a", dark: "#2b374c", door: "#3a3e4c" }], laneL: ["#8a6c4c", { lane: "#4b6280", dark: "#4d6484", door: "#7c6650" }], laneD: ["#2b2422", { lane: "#162030", dark: "#182234", door: "#20242f" }], wall: ["#8b7d6a", { lane: "#3d5068", dark: "#43556c", door: "#66707a" }], wallL: ["#b9a788", { lane: "#5b7490", dark: "#6a829c", door: "#929a9a" }], wallD: ["#5b5046", { lane: "#26354a", dark: "#2a394e", door: "#434c58" }], roof: ["#34404e", { lane: "#253348", dark: "#27354a" }], roofL: ["#64788a", { lane: "#4d6684" }], roofD: "#1a222e",
  lit: ["#f3b058", K("#f3b058")], litL: ["#ffdf98", K("#ffdf98")], litD: ["#cb7836", K("#cb7836")], frame: "#5c3b2a", frameD: "#352219", cloth: ["#274c86", { home: "#2c5492" }], clothL: ["#4f7ab4", { home: "#5584be" }], clothD: "#173058", clothDD: "#0f1f3c", print: ["#1f4fa0", K("#1f4fa0")], printL: ["#4377c4", K("#4377c4")], tub: "#7a5636", tubL: "#b08450", tubD: "#4a3324", dye: "#142c58", stone: "#59616a", stoneL: "#8d979c", stoneD: "#343b45",
  wallI: ["#c48e54", { pale: "#a39a86", low: "#7c4a3a" }], wallIL: ["#eab974", { pale: "#c8c0a6", low: "#c07848" }], wallID: ["#875637", { pale: "#6b665f", low: "#42262c" }], beam: ["#633e28", { low: "#38212a" }], beamL: ["#996440", { low: "#7a4634" }], beamD: ["#3a2419", { low: "#1f141c" }], floorI: ["#8b5a36", { pale: "#70604f", low: "#55322e" }], floorIL: ["#bd8250", { pale: "#96866e", low: "#9a5c3c" }], floorID: ["#55351f", { low: "#2c1a1e" }], mat: ["#c3a05c", { pale: "#a3a07c", low: "#8a6040" }], matL: ["#e6ca84", { pale: "#c6c4a0", low: "#d09454" }], matD: ["#8d703e", { pale: "#6e6d58", low: "#563630" }], matEdge: "#33405a", tray: "#7a2f28", trayD: "#4a1c1c", tea: "#8fa04c", pot: "#3d3436", potL: "#8b7a74", potD: "#221c20", lampP: ["#ffcb78", K("#ffcb78")], lampPL: ["#fff0be", K("#fff0be")], wet: "#e6e2d4", wetL: "#fbf8ec", wetD: "#a7a69e",
  wax: ["#cfc6b4", { stall: "#d8c6a8", dark: "#c2c2bc", home: "#dcc8a6", low: "#cfb8a4" }], waxL: ["#e9e2d2", { dark: "#dfe2dc", low: "#ecd2b6" }], waxLL: ["#fbf8ec", { dark: "#f5faf8" }], waxD: ["#7f8a94", { dark: "#68788c", stall: "#97806c", low: "#62566e" }], waxDD: ["#46505e", { dark: "#33425a", stall: "#5c4640", low: "#402c3a" }], waxR: ["#c4664c", K("#c4664c")], inkS: ["#0c0c12", K("#0c0c12")],
  waxM: ["#b8989a", { dark: "#ac929c", stall: "#bd9580", low: "#a87c78" }], waxMD: ["#57323c", { dark: "#4a2c3c", stall: "#5c3630", low: "#48242e" }],   // G: flesh-mauve shadow of the stretched wax, hollow behind it
  coatG: ["#3a3230", { dark: "#2f2f3a" }], coatGL: ["#5d5046", { dark: "#535766" }], coatGD: ["#1e191b", { dark: "#16171f" }], stripe: ["#7c6c5c", { dark: "#6a7080" }], hide: ["#4a3226", { dark: "#3a3038" }], hideL: ["#7a583e", { dark: "#6a6470" }], hideD: ["#281a18", { dark: "#1c1820" }], hand: ["#e6dfd0", K("#e6dfd0")], handL: ["#fffaf0", K("#fffaf0")], handD: ["#a7a3a0", { dark: "#8893a4", low: "#a88478" }],
  skin: ["#e2ae80", P("#e2ae80", 0.14)], skinL: ["#fbd3a2", P("#fbd3a2", 0.1)], skinS: ["#ab7358", P("#ab7358", 0.18)], wskin: ["#f0cba8", P("#f0cba8", 0.12)], wskinL: ["#ffe8cc", P("#ffe8cc", 0.08)], wskinS: ["#c08f78", P("#c08f78", 0.16)], oskin: ["#d6a076", P("#d6a076", 0.14)], oskinL: ["#f4c896", P("#f4c896", 0.1)], oskinS: ["#985f48", P("#985f48", 0.18)], yskin: ["#d99f72", P("#d99f72", 0.14)], yskinL: ["#f6c694", P("#f6c694", 0.1)], yskinS: ["#9b654c", P("#9b654c", 0.18)], blush: "#d9806a", lip: "#b05c54", mouthIn: "#4a1c24", tongue: "#bc5c58",
  hair: ["#1c1a26", P("#1c1a26", 0.08)], hairS: "#0e0d14", sheen: ["#4c5a78", P("#4c5a78", 0.1)], hairO: ["#9a948c", P("#9a948c", 0.12)], hairOS: ["#625e60", P("#625e60", 0.12)],
  ochre: ["#c08a3e", P("#c08a3e", 0.12)], ochreL: ["#e2b05a", P("#e2b05a", 0.08)], ochreD: ["#8c5f28", P("#8c5f28", 0.14)], sash: ["#5c3a2a", P("#5c3a2a", 0.1)], sashD: "#38221c", trous: ["#54423a", P("#54423a", 0.12)], trousD: "#33282a", robe: ["#e9e4d8", P("#e9e4d8", 0.08)], robeL: "#fffbf0", robeD: ["#a9b0ac", { stall: "#b5a690", door: "#a4adb4" }], kim: ["#22386e", { pale: "#26396a", low: "#1e2c58" }], kimL: ["#3d5c9a", { low: "#3a4c84" }], kimD: "#142244", kimP: ["#e8ecee", { low: "#c8c0c4" }], obi: "#a8442f", obiD: "#6c2824", obiL: "#d97a4c", collar: "#f3ecdc", collarD: "#b9ad9c", headc: ["#d9d2c0", P("#d9d2c0", 0.14)], headcD: ["#938c80", P("#938c80", 0.14)], guard: ["#3d4a4c", P("#3d4a4c", 0.1)], guardL: ["#66787a", P("#66787a", 0.1)], guardD: "#222b30",
  dyeN: ["#0f1a30", K("#0f1a30")], dyeNL: ["#2b4066", K("#2b4066")], dyeB: ["#1f3f8f", K("#1f3f8f")], dyeBL: ["#4a72c8", K("#4a72c8")], dyeBD: ["#122559", K("#122559")], mark: ["#1f4fa0", K("#1f4fa0")],
  paper: ["#ffc068", K("#ffc068")], paperL: ["#fff0b8", K("#fff0b8")], paperD: ["#d9803a", K("#d9803a")], clap: "#c8965a", clapD: "#80542f", cord: "#b83a34", cordD: "#742326",
};
const NAMES = Object.keys(MOODS);
const TABLE = Object.entries(SRC).map(([k, v]) => { const base = Array.isArray(v) ? v[0] : v, o = Array.isArray(v) ? v[1] : {}; return [k, ...NAMES.map((m, i) => o[m] || (TURN[i] ? mix(base, TURN[i][0], TURN[i][1]) : base))]; });
export const E = { ink: INK, white: "#fbfaf4", iris: "#2c1a18", eyeW: "#fbf3e4", glint: "#ffffff", flame: "#ffb848", flameL: "#fff4c4", rim: "#a8e4ff", moonRim: "#8fd0dc", lampRim: "#ffb35c", coalRim: "#ff7a48", tear: "#d8ecf4", vig: "#070c16" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.night, M.night, mix(M.night, M.night2, 0.5), M.night2, M.teal];
const L = makeLook({ name: "noppera", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`nb look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "water", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.noppera = { sky: skyOf(M), fog: M.night2, fogC: M.teal, hills: [M.hillD, M.hill], pag: [M.hillD, M.hill], moon: false, stars: false };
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
