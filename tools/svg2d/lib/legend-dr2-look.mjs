// Wake the dead (draug, Norway): THE LOOK. Director, 24 Dec 2026. Built on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as DR from "./legend-dr2-look.mjs";   per frame: DR.resetIds(); DR.mood("night") FIRST; ... set back, figures, set front, weather, light ...; one <svg viewBox="0 0 1080 1920"> with DR.defs();
//   order: set back -> figures -> set front -> snow front -> light (screen) -> DR.grade() -> DR.vignette() -> DR.grain(seed)      (the board does grade / vignette / grain)
//   mood(a, b = a, u = 0)   "home" (candle gold room) | "straw" (the same room late, one small light, blue window) | "night" (outside: deep violet-blue, moon behind clouds, pale northern light) |
//                           "sea" (the same night when the drowned are close: colder, darker, their light rules) | "won" (their light is gone: only snow light and brown) | "morn" (Christmas morning in the far north: no sun, pink and pale blue half light). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E, no hex anywhere else (missing one? add it in YOUR group of the table).
//      SKY   sky sky2 star aurora moonC cloudC cloudD
//      OUT   (S1 yard, S2 shore tune) snow snowS snowD snowL (hard-edged tones of snow) print (hollows) | water waterD waterL foam (the black sea) | stone stoneD stoneL (wall) | hill hillD | chw chwS chwD chwL (white church boards) roof roofD roofL spire winC |
//            crossW crossD crossL | earth earthD earthL (dug earth) pit (the black of a grave) | bwood bwoodD bwoodL (grey boathouse) net netD rope floatC floatD fish fishD hull hullD hullL sail sailD sailL barrel barrelD barrelL hoop hoopL tar
//      HOME  (S3 tunes) log logD logL chink | hearth hearthD hearthL soot | blue blueD blueL rose rose2 leafP (the painted cupboard) | cloth clothD candleW bowl bowlD bowlL porr porrD butter | straw strawD strawL | floor floorD floorL frost pane paneD
//      PEOPLE (P1 tunes) skin skinS skinL blush lip white hairO hairOS hairOL (straw blond) hairV hairVS hairVL (her white-blond) hairG hairGS | capO capOD capOL jump jumpD jumpL dot vest vestD vestL wool trou trouD boot bootD bootL (Ola) |
//            capL capLD capLL cord coat coatD coatL mitt mittD (Liv) | scarf scarfD sock sockD sockL (the grey sock, her stockings) dress dressD dressL (Liv at home) | shawl shawlD shawlL brooch gown gownD (Grandma) | iris pupil mouthIn tongue
//      DRAUG (D1 tunes) hide hideD hideDD hideL seam patch wetH wetL wetG (wet light on the hide) | kelp kelpD kelpDD kelpL stalk stalkD stalkL | shell shellD shellDD shellL shellV (violet sheen) lipS (pale edge of a shell) flesh fleshD fleshL | dskin dskinS dskinL claw clawD clawL | cork corkD drope | rimD rimDL (thin cold rim)
//      DEAD  (L1 tunes) root rootD rootDD rootL | shroud shroudD shroudL clothA clothAD clothB clothBD clothC clothCD | beard beardD beardL apron apronD hammer hammerL haft | dirt dirtD | lid lidD lidDD lidL (the twelve dark lids) |
//      PINE  pine pineD pineDD pineL shav (the thirteenth lid: FRESH PALE YELLOW in every mood)
//   E  constants: ink, sea seaM seaD seaCore (THE SEA LIGHT, blue-green, the same in every mood), amber amberL (the open eyes of the land dead), flame flameCore halo, glint, tear, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULE: blue-green light belongs to the drowned only. The land is brown, ochre, grey wood, without any glow. Strong yellow = Liv's cap and the thirteenth lid, nothing else. Strong red = her coat, nothing else.
// LINE RULE: one dark ink round every shape, 0.026 hh wide (7-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tone + one hard-edged shadow shape + few light strokes + fine paper grain. No gradients except lamp light and sky.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#100d1c";
export const MOODS = { home: 0, straw: 1, night: 2, sea: 3, won: 4, morn: 5 };
const TH = [0.2, 0.45, 0.6, 0.95, 0.5, 0.7];
const GRADE = ["#ffffff", "#ffffff", "#ffffff", "#f2f8ff", "#ffffff", "#ffffff"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
//               home       straw      night      sea        won        morn
const SKY = {
  sky:    ["#1e2656", "#1a2350", "#1f2560", "#131b45", "#2b2f66", "#5468a8"],
  sky2:   ["#4a4a90", "#3a4488", "#5a55a4", "#2c4a7c", "#6a66a8", "#f4aeb4"],
  star:   ["#dfe6ff", "#cfd8ff", "#dfe6ff", "#8fb0d0", "#dfe6ff", "#e8f0ff"],
  aurora: ["#6fb8a8", "#5a9aa0", "#7cc0b8", "#4a8ea0", "#8a98c8", "#f4d0d0"],
  moonC:  ["#e8ecff", "#d8e0ff", "#eceeff", "#b8cce8", "#f0ecf4", "#f8e8e8"],
  cloudC: ["#40447c", "#363c74", "#484c8e", "#27366a", "#54558e", "#e8a8b4"],
  cloudD: ["#262a5c", "#222858", "#2b2f6a", "#18234f", "#363a70", "#a49cc8"],
};
//  base colours under a neutral light, by group; a mood = [multiply, toward, how much] per group
const OUT = { snow: "#d8def2", snowS: "#9aa4d2", snowD: "#6872ac", snowL: "#f8faff", print: "#5a64a0", water: "#34487c", waterD: "#1a2550", waterL: "#7496cc", foam: "#cfe0f0", stone: "#80809c", stoneD: "#4c4c6e", stoneL: "#b4b6cc", hill: "#5a6498", hillD: "#3c4478",
  chw: "#e6e4ec", chwS: "#a4a6c8", chwD: "#70749e", chwL: "#fcfaf8", roof: "#4e4660", roofD: "#322e46", roofL: "#807a98", spire: "#5c5270", winC: "#28284a", crossW: "#7c6456", crossD: "#483a3e", crossL: "#b09478", earth: "#5c4238", earthD: "#33262a", earthL: "#8c6a52", pit: "#0d0a14",
  bwood: "#8a8690", bwoodD: "#504e62", bwoodL: "#bcb8bc", net: "#8c7466", netD: "#54484a", rope: "#d0ae80", floatC: "#c08c54", floatD: "#7c5638", fish: "#b0a898", fishD: "#706a70", hull: "#b88462", hullD: "#6a4a46", hullL: "#dcb088", sail: "#b47850", sailD: "#744c3c", sailL: "#d8a068", barrel: "#c07c48", barrelD: "#744a38", barrelL: "#ecb070", hoop: "#48485c", hoopL: "#9090ac", tar: "#2a2432" };
const HOME = { log: "#8e5a38", logD: "#573628", logL: "#bc8250", chink: "#d0b48c", hearth: "#e8dcc8", hearthD: "#a8907c", hearthL: "#fff6e4", soot: "#3c2e30", blue: "#2f6690", blueD: "#1f4264", blueL: "#5c94b8", rose: "#c8584c", rose2: "#e8b45c", leafP: "#6c9464", cloth: "#f4ecdc", clothD: "#c0ac98", candleW: "#f8ecd0", bowl: "#a8703c", bowlD: "#683f28", bowlL: "#d49c5c", porr: "#f4e8d0", porrD: "#ccb08c", butter: "#fcd060",
  straw: "#d4a44c", strawD: "#8c6230", strawL: "#f4d07c", floor: "#9c6a44", floorD: "#603f30", floorL: "#c4905c", cover: "#a8794e", coverD: "#6a4632", coverL: "#ecd2a0" };
const ICE = { frost: "#dcecfc", pane: "#2c3c74", paneD: "#1a2450" };   // S3: the window glass keeps its cold colour beside the warm room
const PEOPLE = { hairO: "#dcb468", hairOS: "#a47838", hairOL: "#f8dc9c", hairV: "#f0dcac", hairVS: "#bc9c68", hairVL: "#fff4d4", hairG: "#c8c4cc", hairGS: "#8c889c", capO: "#84869a", capOD: "#54566e", capOL: "#b0b2c4", jump: "#2c4478", jumpD: "#1c2c54", jumpL: "#4c6ca4", dot: "#ecf0f8", vest: "#e6d2ac", vestD: "#b49468", vestL: "#fbf0d4", wool: "#f4e8d0", trou: "#6c4c38", trouD: "#443028", boot: "#4c3428", bootD: "#2c1f20", bootL: "#805c44",
  capL: "#eca420", capLD: "#b06c14", capLL: "#ffcc54", cord: "#f8dc94", coat: "#c42c40", coatD: "#80192e", coatL: "#e85860", mitt: "#e8dcc4", mittD: "#ac9880", scarf: "#28243a", scarfD: "#171424", shawl: "#2c5c48", shawlD: "#1a3a32", shawlL: "#4c8868", brooch: "#dce0ec", gown: "#4c4058", gownD: "#2f283c", sock: "#8e90a4", sockD: "#5c5e76", sockL: "#b8bacc", dress: "#8a7894", dressD: "#5c4e6c", dressL: "#c4b4c8" };
const PSKIN = { skin: "#f0bc98", skinS: "#c48470", skinL: "#ffdcc0", blush: "#e47c68", lip: "#b4544c", white: "#fcf8f0", iris: "#3c6c94", pupil: "#141020", mouthIn: "#481824", tongue: "#c0605c" };
const DRAUG = { hide: "#3a2a27", hideD: "#241a1e", hideDD: "#130d14", hideL: "#6e5243", seam: "#a08468", patch: "#4a3a2e", wetH: "#4e403e", wetL: "#8aa4b2", wetG: "#ecf8fa", kelp: "#2e2e1e", kelpD: "#1a1b15", kelpDD: "#0c0d0f", kelpL: "#6a6a3c", stalk: "#4a402a", stalkD: "#28251b", stalkL: "#84764a", shell: "#28324c", shellD: "#161c30", shellDD: "#0a0d1a", shellL: "#6880ac", shellV: "#5a4a8c", lipS: "#a8b8c8", flesh: "#e08a4c", fleshD: "#94503a", fleshL: "#ffc890",
  dskin: "#8e9a9c", dskinS: "#525e68", dskinL: "#c4d2d0", claw: "#232a3c", clawD: "#0f1320", clawL: "#8ca4c4", cork: "#a07c54", corkD: "#5c4434", drope: "#7c6c54", rimD: "#5c8cb8", rimDL: "#b8dcf0" };
const DEAD = { root: "#8c8270", rootD: "#5a5248", rootDD: "#2c282a", rootL: "#c0b498", shroud: "#a8906c", shroudD: "#6c5844", shroudL: "#d0b88c", clothA: "#6c4c38", clothAD: "#42302a", clothB: "#5c5844", clothBD: "#38362e", clothC: "#80603c", clothCD: "#4e3a2a", beard: "#a49888", beardD: "#6c6058", beardL: "#d0c4ac", apron: "#5c3c2c", apronD: "#382620", hammer: "#50505c", hammerL: "#a4a4b0", haft: "#a87c4c", dirt: "#4c342a", dirtD: "#2a1e1e", ghand: "#8a6a54", ghandD: "#5a3a2c", ghandDD: "#2c1e1c", ghandL: "#c08e64", lid: "#6c6660", lidD: "#423e42", lidDD: "#26232c", lidL: "#a09688" };
const PINE = { pine: "#f0d488", pineD: "#c89c54", pineDD: "#8c6838", pineL: "#fff0b8", shav: "#f8e0a0" };
//               home                     straw                    night                    sea                      won                      morn
const T_OUT = [["#a8a4dc", "#1c2358", .12], ["#9c9cd8", "#1a2150", .16], ["#a8a8e4", "#262a6c", .12], ["#7c9cc8", "#10224c", .18], ["#bcb6dc", "#34346c", .08], ["#f4e4ee", "#f0b8c0", .10]];
const T_HOM = [["#ffe8c4", "#ff9c3c", .07], ["#c4b0cc", "#2a2450", .13], ["#8c84b0", "#1c2050", .2], ["#7484a8", "#10224c", .2], ["#9c94b8", "#2a2a5c", .15], ["#f0dce0", "#e8b0b4", .08]];
const T_ICE = [["#ffffff", "#ffffff", 0], ["#b8bcec", "#1a2150", .08], ["#a8a8e4", "#262a6c", .12], ["#7c9cc8", "#10224c", .18], ["#bcb6dc", "#34346c", .08], ["#ffeef4", "#f0b8c0", .12]];
const T_PEO = [["#fff0d8", "#ff9c3c", .05], ["#c4b4d0", "#2a2450", .12], ["#c4c0ec", "#2c3070", .10], ["#a8c0dc", "#14305c", .14], ["#d4cce4", "#3c3868", .07], ["#fff0f0", "#f0b8c0", .05]];
const T_SKN = [["#fff4e4", "#ff9c3c", .04], ["#dccce0", "#2a2450", .08], ["#dcd4f4", "#2c3070", .06], ["#c4d4e8", "#14305c", .08], ["#e8dcec", "#3c3868", .04], ["#fff4f2", "#f0b8c0", .04]];
const T_DRA = [["#ffffff", "#1c2358", .04], ["#e0e4f8", "#1a2150", .08], ["#e4e8ff", "#262a6c", .06], ["#ffffff", "#10224c", .05], ["#dce0f0", "#34346c", .06], ["#fff0f0", "#f0b8c0", .06]];
const T_DEA = [["#ffffff", "#ffffff", 0], ["#d8d0e0", "#2a2450", .08], ["#e4dcf0", "#2c2c64", .08], ["#d0dce8", "#14305c", .08], ["#fff4ec", "#4c3c50", .04], ["#fff0ec", "#f0b8c0", .05]];
const T_PIN = [["#ffffff", "#ffffff", 0], ["#e8e4f0", "#2a2450", .04], ["#f0ecf8", "#2c2c64", .03], ["#e4f0f4", "#14305c", .03], ["#fffaf0", "#ffffff", 0], ["#ffffff", "#ffffff", 0]];
const TABLE = [], SEASNOW = { snow: "#a8bce8", snowS: "#6c80c0", snowD: "#40549c", snowL: "#dcecff" };
for (const [k, v] of Object.entries(SKY)) TABLE.push([k, ...v]);
for (const [G, T] of [[OUT, T_OUT], [HOME, T_HOM], [ICE, T_ICE], [PEOPLE, T_PEO], [PSKIN, T_SKN], [DRAUG, T_DRA], [DEAD, T_DEA], [PINE, T_PIN]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
for (const r of TABLE) if (SEASNOW[r[0]]) r[4] = SEASNOW[r[0]];
{ const seen = new Set(); for (const [k] of TABLE) { if (seen.has(k)) throw new Error(`draug look: colour "${k}" is in two groups`); seen.add(k); } }
export const E = { ink: INK, sea: "#3ce8c4", seaM: "#1fa89c", seaD: "#0f5a64", seaCore: "#d4fff0", amber: "#c8963c", amberL: "#f4d890", flame: "#ffb43c", flameCore: "#fff3c0", halo: "#ff9a34", glint: "#fffdf4", tear: "#e8f4ff", vig: "#08081c" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[2], v[3]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.7), M.sky2];
const L = makeLook({ name: "draug", src, sky: skyOf, vig: 0.14 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`draug look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "night", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.draug = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.sky, M.sky2], pag: [M.sky, M.sky2], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, keys = L.keys;
// the same 900 dots as folklore/look.mjs grain, as two paths (light, dark) instead of 900 rects: 69 KB -> 18 KB a frame
export const grain = (seed = 1, a = 0.04) => { const d = ["", ""], v = (x) => n(x); for (let i = 0; i < 900; i++) { const w = v(1 + hash(i)), h = v(1 + hash(i + 9)); d[i % 2] += `M${v(hash(seed + i * 3.7) * W)} ${v(hash(seed + i * 5.1 + 2) * H)}h${w}v${h}h-${w}z`; } return `<path d="${d[0]}" fill="${INK}" opacity="${n(a)}"/><path d="${d[1]}" fill="#ffffff" opacity="${n(a)}"/>`; };
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `dr${p}${UID++}`;
