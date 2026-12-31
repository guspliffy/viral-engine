// After you (Betobeto-san, Japan): THE LOOK. Director, 23 Dec 2026. The Google sheets + keys are the truth (Jonny 13:41: "Look OK"); on folklore/look.mjs makeLook, the way of legend-lz-look.mjs.
// ============================== USAGE ==============================
//   import * as BT from "./legend-bt-look.mjs";   per frame: BT.resetIds(); BT.mood("lantern") FIRST; ... set, creature, people, props ...; one <svg viewBox="0 0 1080 1920"> with BT.defs();
//   order: set back -> snow layer "back" -> creature / people -> set front -> snow layer "front" -> light (screen) -> BT.grade() -> BT.vignette() -> BT.grain(seed)
//   mood(a, b = a, u = 0)   "lantern" (indigo + violet night, her lantern the only warm thing: 1, 4-8) | "night" (the light has gone: moonlit indigo, still violet: 2, 3, 9-16) | "door" (night outside, warm window and lantern: 17-27, 39) |
//        "home" (inside, hearth: 12b, 37, 40) | "storm" (open snow, almost no colour, only the yellow scarf: 28-36) | "half" (38: inside warm AND outside blue in one picture). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour of a set / prop / person / creature comes from M or E; no hex elsewhere. (A missing colour: add a row HERE, one line, say so in your report.)
//      sky + ground: night night2 violet (low sky) cloud moonDisc moonD star | snow snowL (moonlit top) snowD (shade) snowDD (hollow, print) snowW (lit by a lantern or window) snowWL
//      street: house houseL houseD (dark old wood) plank plankD roof roofD eave paperN (unlit paper window) lit litL litD (lit paper) frame frameD fence fenceD icicle icicleL icicleD hill hillD pine pineD
//      inside: wallI wallIL wallID (clay wall) beam beamD beamL floorI floorID mat matD matL matEdge hearth hearthD ash paperI (paper window from inside) paperIN (night behind it) bolt boltD boltL iron ironL pot potD quilt quiltD
//      THE ICE (the thing, and Mio of ice): ice iceL iceLL (white edge) iceD iceDD (deep facet) gap (the black you look into) iceW iceWL (lit from below by the lantern) mask maskL maskD maskDD | straw strawL strawD strawDD rope leaf leafD sandal hairI (hair in the ice)
//      people: skin skinS skinL (children) mskin mskinS mskinL (the man) blush lip mouthIn tongue | hair hairS sheen shave (shaved head shade)
//      Mio: scarf scarfD scarfL jacket jacketD jacketL blossom blossomD trous trousD boot bootD bootL mitt mittD mittL      Taro: coat coatD coatL patchA patchB pants pantsD tmitt tmittD
//      man: robe robeD robeL sash hat hatD hatL beard      dog: dog dogD dogL dogW
//      props: paper paperL paperD (lantern paper) stick stickD brass brassD brassL cord cordD wood woodD woodL (toy horse) mane
//   E  constants: ink, white, iris, eyeW, glint, flame, flameL, cold (THE ONE cold light in the hole), rim (lantern, amber), moonRim (cyan), tear, breath
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink round every shape, 7-9 px at k 400, 5-6 px at k 250 (0.02 hh, min 3.5 px), swelling and thinning; inner lines half of that. Cel shading in 2-3 flat tones with hand-cut edges, a thin moon rim (cyan) or lantern rim (amber).
// CHECK after every colour change: node tools/svg2d/moodcheck.mjs tools/svg2d/lib/legend-bt-look.mjs --keys skin,skinS,hair,scarf,jacket,coat,mask,maskD,ice,mitt,shave,trous,patchA,patchB,snow,boot   (PASS)
// The scarf is THE yellow of the film: nothing else in a picture is that yellow except the lantern and lit windows. Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#12122a";
export const MOODS = { lantern: 0, night: 1, door: 2, home: 3, storm: 4, half: 5 };
const TH = [0.2, 0.5, 0.3, 0, 0.9, 0.2];
const GRADE = ["#ffffff", "#eef1fc", "#fbfaff", "#ffffff", "#e8eef8", "#ffffff"];
const TURN = [null, ["#24309a", 0.14], ["#2a2c8e", 0.06], ["#ffbe6a", 0.08], ["#7f97b8", 0.42], null];
const P = (a, w) => ({ storm: mix(a, "#7b8fb4", w), night: mix(a, "#4b52a4", w * 0.6) });   // people keep their own colours, only a breath of the night
const K = (a) => ({ storm: a, night: mix(a, "#4b52a4", 0.06), home: a, door: a });           // keeps (almost) its colour in every mood: scarf, lantern, lit windows
const ICE = (a, dn = 0.1) => ({ night: mix(a, "#2a48b0", dn), storm: mix(a, "#3f78b4", 0.26), door: a, home: a });
const SRC = {
  night: ["#1a1650", { night: "#141a5a", storm: "#4a5f8a" }], night2: ["#37307e", { night: "#2c3488", storm: "#7187ad" }], violet: ["#5a3f88", { night: "#44449a", storm: "#8ea2c2", door: "#54408c" }], cloud: ["#463c86", { night: "#3a4596", storm: "#90a4c4" }], moonDisc: ["#e9eedd", { storm: "#c2cede" }], moonD: "#b9c4d6", star: "#c9d3f0",
  snow: ["#8d92cc", { night: "#7c8fd0", storm: "#bccade", door: "#868fcc" }], snowL: ["#c3cbee", { night: "#b4c8f0", storm: "#dfe8f2" }], snowD: ["#5e5fa6", { night: "#4f60ac", storm: "#8a9fc0" }], snowDD: ["#3d3c7e", { night: "#333f88", storm: "#647ba2" }], snowW: ["#f0b87a", K("#f0b87a")], snowWL: ["#ffe2a8", K("#ffe2a8")],
  house: ["#43314f", { night: "#3a3260", storm: "#4c5270" }], houseL: ["#64486a", { night: "#574c86" }], houseD: ["#291f3a", { night: "#232148", storm: "#434d6c" }], plank: ["#573c52", { night: "#4a4070" }], plankD: ["#33243c", { night: "#2c2850" }], roof: ["#352a48", { night: "#2f2d5a" }], roofD: "#211a34", eave: ["#6d4b58", { night: "#5c4c7e" }],
  paperN: ["#6a6494", { night: "#5c66a4" }], lit: ["#f6ac50", K("#f6ac50")], litL: ["#ffdd92", K("#ffdd92")], litD: ["#c86c3a", K("#c86c3a")], frame: "#5a3536", frameD: "#361f2c", fence: ["#50394e", { night: "#463e6c" }], fenceD: ["#2f2238", { night: "#29264a" }], icicle: ["#a9c8ea", { storm: "#bccfe2" }], icicleL: "#eaf7ff", icicleD: "#6a86c0", hill: ["#2c2866", { night: "#262f74", storm: "#6a80a6" }], hillD: ["#201c50", { night: "#1b2260", storm: "#5a7098" }], pine: ["#23304e", { storm: "#4e6484" }], pineD: "#161f3a",
  wallI: "#c88446", wallIL: "#f0b566", wallID: "#84503e", beam: "#6a3c30", beamD: "#402430", beamL: "#a0603c", floorI: "#8a5236", floorID: "#553030", mat: "#c9a058", matD: "#94703f", matL: "#ecca80", matEdge: "#3e4a5c", hearth: "#6a4438", hearthD: "#3c2630", ash: "#a99a94", paperI: "#ffe2aa", paperIN: ["#5a6cb4", { home: "#5668b0", half: "#5668b0" }], bolt: "#9a6238", boltD: "#5e3830", boltL: "#cc8e50", iron: "#3a3040", ironL: "#77697a", pot: "#2c2632", potD: "#1a1622", quilt: "#8c3f58", quiltD: "#5a2a48",
  ice: ["#8fb6d4", ICE("#8fb6d4")], iceL: ["#c0deee", ICE("#c0deee", 0.05)], iceLL: ["#f0fbff", ICE("#f0fbff", 0.02)], iceD: ["#5f86b0", ICE("#5f86b0")], iceDD: ["#365482", ICE("#365482")], gap: ["#0b0d22", { storm: "#141c34" }], iceW: ["#d99a78", { storm: "#a8b8cc" }], iceWL: ["#ffd4a0", { storm: "#dfe9f2" }], mask: ["#b4ccd8", { night: "#a9c4d8", storm: "#9db1bb", door: "#b4ccd8", home: "#b4ccd8" }], maskL: ["#e6f2f6", { night: "#dcecf4", storm: "#d6e4ea", door: "#e6f2f6", home: "#e6f2f6" }], maskD: ["#7e9ab0", { night: "#6f8fb2", storm: "#6a828f", door: "#7e9ab0", home: "#7e9ab0" }], maskDD: ["#3f5c8a", ICE("#3f5c8a")],
  straw: ["#a5824c", P("#a5824c", 0.3)], strawL: ["#d9b870", P("#d9b870", 0.25)], strawD: ["#6c5038", P("#6c5038", 0.3)], strawDD: ["#40302e", P("#40302e", 0.3)], rope: "#b8935c", leaf: "#c8622e", leafD: "#823c2c", sandal: "#b98f56", hairI: "#1a1830",
  skin: ["#edb48c", P("#edb48c", 0.14)], skinS: ["#c27e6c", P("#c27e6c", 0.18)], skinL: ["#ffd6ac", P("#ffd6ac", 0.1)], mskin: ["#dca27c", P("#dca27c", 0.14)], mskinS: ["#a8705f", P("#a8705f", 0.18)], mskinL: ["#f4c69c", P("#f4c69c", 0.1)], blush: "#e07a68", lip: "#a8505a", mouthIn: "#4a1a2c", tongue: "#c25a62", hair: ["#1d1a30", P("#1d1a30", 0.1)], hairS: ["#100e1e", P("#100e1e", 0.08)], sheen: ["#454578", P("#454578", 0.2)], shave: ["#a08778", P("#a08778", 0.18)],
  scarf: ["#e9ad2e", K("#e9ad2e")], scarfD: ["#a86c22", K("#a86c22")], scarfL: ["#ffd564", K("#ffd564")], jacket: ["#b3303c", P("#b3303c", 0.12)], jacketD: ["#751f38", P("#751f38", 0.14)], jacketL: ["#d9534e", P("#d9534e", 0.1)], blossom: "#fbe6e4", blossomD: "#d99aa4", trous: ["#34386a", P("#34386a", 0.2)], trousD: ["#20234a", P("#20234a", 0.2)], boot: ["#c69a58", P("#c69a58", 0.2)], bootD: ["#856238", P("#856238", 0.2)], bootL: ["#ecca88", P("#ecca88", 0.14)], mitt: ["#cf8a4a", P("#cf8a4a", 0.16)], mittD: ["#8c5636", P("#8c5636", 0.18)], mittL: "#eeb474",
  coat: ["#247a70", P("#247a70", 0.12)], coatD: ["#154a50", P("#154a50", 0.14)], coatL: ["#3fa292", P("#3fa292", 0.1)], patchA: ["#94584c", P("#94584c", 0.16)], patchB: ["#526aa0", P("#526aa0", 0.06)], pants: ["#443a4e", P("#443a4e", 0.2)], pantsD: "#2a2436", tmitt: "#9a6844", tmittD: "#643f34",
  robe: "#6d5648", robeD: "#43343a", robeL: "#927660", sash: "#3c3048", hat: ["#c49b56", P("#c49b56", 0.2)], hatD: "#80603c", hatL: "#e8c884", beard: "#4e3f48", dog: ["#b07848", P("#b07848", 0.12)], dogD: "#744a3a", dogL: "#dcac74", dogW: "#f0dcc6",
  paper: ["#ffcf7c", K("#ffcf7c")], paperL: ["#fff0bc", K("#fff0bc")], paperD: ["#e08e44", K("#e08e44")], stick: "#8a5a3c", stickD: "#553530", brass: ["#dca43a", K("#dca43a")], brassD: ["#8c5f28", K("#8c5f28")], brassL: ["#fff0a4", K("#fff0a4")], cord: ["#c4323c", K("#c4323c")], cordD: "#7a2036", wood: "#a86a40", woodD: "#6a4032", woodL: "#d69a62", mane: "#3c2a34",
};
const NAMES = Object.keys(MOODS);
const TABLE = Object.entries(SRC).map(([k, v]) => { const base = Array.isArray(v) ? v[0] : v, o = Array.isArray(v) ? v[1] : {}; return [k, ...NAMES.map((m, i) => o[m] || (TURN[i] ? mix(base, TURN[i][0], TURN[i][1]) : base))]; });
export const E = { ink: INK, white: "#fbfaf4", iris: "#3a2030", eyeW: "#fdf6ea", glint: "#ffffff", flame: "#ffb848", flameL: "#fff4c4", cold: "#dff6ff", rim: "#ffb862", moonRim: "#93dcf4", tear: "#d8ecff", breath: "#dfe6fa", vig: "#0c0c22" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.night, M.night, mix(M.night, M.night2, 0.5), M.night2, M.violet];
const L = makeLook({ name: "betobeto", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`bt look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "lantern", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.betobeto = { sky: skyOf(M), fog: M.night2, fogC: M.violet, hills: [M.hillD, M.hill], pag: [M.hillD, M.hill], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `bt${p}${UID++}`;
