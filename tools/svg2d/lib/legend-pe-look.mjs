// The rake or the broom (Pesta, Norway): THE LOOK. Director, 24 Dec 2026. Text of storyboards/series/legend/pesta/design/DESIGN.md wins over every picture; on folklore/look.mjs makeLook, the way of legend-tp-look.mjs.
// ============================== USAGE ==============================
//   import * as PE from "./legend-pe-look.mjs";   per frame: PE.resetIds(); PE.mood("hearth") FIRST; ... set back, creature, people, set front ... light; PE.grade(); PE.vignette(); PE.grain(seed); one <svg viewBox="0 0 1080 1920"> with PE.defs() (the board does all of that)
//   mood(a, b = a, u = 0)   u 0..1 = the way from a to b. Returns M.
//      "hearth" the girl's house at night: blue door, dying orange fire | "cold" the same house after the broom: the fire is out, blue-violet, the stillest picture | "valley" deep winter blue night over the snow, small orange lights |
//      "day" birch forest, pale snow light with a rose sky | "night" the forest at night, moon on snow, teal and violet | "home" the new house, golden morning, straw, mustard and green | "eve" the new house in the evening, amber fire, safe |
//      "dread" the last doorway: the same golden house, but the light goes red and thin and the door stands ice-blue
//   M  colours after the last mood(), always the same object. Every colour of a set / prop / person / creature comes from M or E; no hex elsewhere. (A missing colour: add a row HERE, one line, say so in your report.)
//      house A (dark): wall wallL (fire-lit) wallD chink (moss between the logs) beam beamL beamD earth earthL earthD (trodden floor) stone stoneL stoneD (fire pit) soot ash ashL | door doorL doorD iron ironL | table tableL tableD bench benchD
//      house B (light pine): pine pineL pineD chinkB straw strawL strawD | h1 mustard h2 green h3 cream h4 brown (woven hangings, never red) | pot potL potD wood woodL woodD (bowls, spoons, tubs) bed bedL bedD pelt peltL peltD (sheepskins)
//      outside: night night2 sky (behind doors, over the snow) snow snowD snowL (its light) trees treesD birch birchD birchB (black marks of the bark) turf turfL turfD (roofs) moon smoke smokeL | light: lit (glow of a fire on things) cold (glow of the snow on things)
//      Pesta: wax waxL waxD (skin) fold (deep folds) spot (blue-black) lip mouthIn | skirt skirtL skirtD patch patchL (other reds) | shawl shawlL shawlD kerch kerchL kerchD ghair ghairL ghairD (dusty grey hair) book bookL bookD | rimC (ice-blue line) rimW (orange line)
//      tools: rake rakeL rakeD (old grey wood) | bark barkL barkD (white birch handle) twig twigL twigD (pitch black) cord cordD (bright red) | cloth clothL clothD (the grey cloth with knots) rope ropeD
//      hem things: spoon key mitten shoe horse
//      girl: skin skinS skinL blush lip2 hair hairS hairL (pale blond) | dress dressD dressL (mustard) belt | sheep sheepL sheepD (her sheepskin) feather featherD | blue blueD blueL (the new dress)
//      mother: mskin mskinS mskinL mhair mhairS | linen linenD linenL (headcloth, shirt, apron) red redD redL redB (the skirt, its darker border) | father: fskin fskinS fskinL fhair fhairS fhairL coat coatD coatL hat hatD hatL trous trousD boot bootD
//      birds: bird birdD birdL beak brow (tiny red line)
//   E  constants: ink, white, eye eyeD eyeL (Pesta: yellow-green cat) pin, irisG (girl, grey) irisB (brown: mother, father), glint, flame flameL ember tear steam vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// RED RULE: strong red belongs ONLY to Pesta's skirt, the cord of the broom and the new mother's skirt. Nobody else, no hanging, no blanket, no roof wears it.
// LINE RULE: one dark ink #17131d round every shape, 7-9 px at k 350, 5-6 px at k 250 (0.02 hh, min 3.5 px), swelling and thinning; inner lines half of that. Flat cel tones, 2-3 per shape, hand-cut edges; a thin rim (rimC / rimW) only on the side the light comes from.
// Deterministic: hash seeds only.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#17131d";
export const MOODS = { hearth: 0, cold: 1, valley: 2, day: 3, night: 4, home: 5, eve: 6, dread: 7 };
const TH = [0.45, 0.85, 0.6, 0.3, 0.75, 0, 0.1, 0.8];
const GRADE = ["#ffffff", "#e6eafc", "#eef1fd", "#fafcff", "#eaecfb", "#ffffff", "#fff6e6", "#fff1e8"];
// how a base colour turns in each mood: [towards, amount]; a row overrides single moods below
const TURN = [null, ["#1d3270", 0.4], ["#1d3a7a", 0.3], ["#9db4c8", 0.14], ["#1c3a6c", 0.36], ["#ffc766", 0.14], ["#d98a3a", 0.12], ["#6a2438", 0.2]];
const OWN = [null, ["#2c4688", 0.2], ["#2c4688", 0.18], ["#b8c8d4", 0.05], ["#2a4a80", 0.2], ["#ffcf7a", 0.08], ["#d98a3a", 0.07], ["#8a3a48", 0.08]];   // people, tools, birds: they keep their own colours
const SHE = [null, ["#22336a", 0.12], ["#22336a", 0.12], ["#b8c8d4", 0.03], ["#22336a", 0.12], null, null, null];   // Pesta: almost never changes
const OWNERS = new Set("skin skinS skinL blush lip2 hair hairS hairL dress dressD dressL belt sheep sheepL sheepD feather featherD blue blueD blueL mskin mskinS mskinL mhair mhairS linen linenD linenL red redD redL redB fskin fskinS fskinL fhair fhairS fhairL coat coatD coatL hat hatD hatL trous trousD boot bootD bird birdD birdL beak brow rake rakeL rakeD bark barkL barkD twig twigL twigD cord cordD cloth clothL clothD rope ropeD h1 h2 h3 h4 spoon key mitten shoe horse".split(" "));
const HERS = new Set("wax waxL waxD fold spot lip mouthIn skirt skirtL skirtD patch patchL shawl shawlL shawlD kerch kerchL kerchD ghair ghairL ghairD book bookL bookD".split(" "));
const FIX = new Set("rimC rimW moon".split(" "));
const SRC = {
  wall: "#6b4334", wallL: ["#a86338", { cold: "#46558a", dread: "#8a4a40" }], wallD: "#3a2832", chink: "#8a8258", beam: "#4d342f", beamL: ["#80523a", { cold: "#485688" }], beamD: "#2a1f29",
  earth: "#5e4438", earthL: ["#a8683c", { cold: "#4e6096" }], earthD: "#38293a", stone: "#6a6264", stoneL: ["#b4885e", { cold: "#6c80b0" }], stoneD: "#403a47", soot: "#231c26", ash: "#8d8790", ashL: "#c4bec2",
  door: "#5c3d31", doorL: "#8a5c3a", doorD: "#352631", iron: "#38323d", ironL: "#7a7884", table: "#74492f", tableL: "#ac7040", tableD: "#412b2f", bench: "#694330", benchD: "#3c2a30",
  pine: ["#c08a4e", { dread: "#b07a44" }], pineL: ["#ecbf74", { dread: "#e0a75e" }], pineD: ["#855a3a", { dread: "#744a38" }], chinkB: "#9a9a5a", straw: ["#d8a94c", { dread: "#c49246" }], strawL: ["#f6d680", { dread: "#eabf70" }], strawD: ["#a0743a", { dread: "#8a5e38" }],
  h1: "#d99c2c", h2: "#4c7a48", h3: "#ecdcb4", h4: "#7a5034", pot: "#4a4450", potL: "#8a8494", potD: "#2c2834", wood: "#ab7440", woodL: "#dca662", woodD: "#6c4530", bed: "#8a5a34", bedL: "#bc844a", bedD: "#54382e", pelt: "#d9cab0", peltL: "#f4ead4", peltD: "#a08f84",
  night: ["#152a5c", { cold: "#10204e", valley: "#13275c", day: "#a9bdd2", night: "#122c5a", home: "#8fc2dc", eve: "#2a3a70", dread: "#86b8d6" }], night2: ["#2d5488", { cold: "#24447a", valley: "#33609c", day: "#e9c9c4", night: "#2f6a8c", home: "#d8ecee", eve: "#7a5a80", dread: "#d2eaf2" }], sky: ["#1f3d72", { cold: "#1a3468", valley: "#21488a", day: "#cbd2dc", night: "#1c4674", home: "#bfe0e6", eve: "#46487a", dread: "#a4d0e4" }],
  snow: ["#7fa6d0", { cold: "#6d92c4", valley: "#7ba4d8", day: "#e2ebf2", night: "#7cb0cc", home: "#eef6f6", eve: "#9a92b8", dread: "#bcdcec" }], snowD: ["#4b73a8", { cold: "#3f629a", valley: "#456fb0", day: "#a4bad0", night: "#43789c", home: "#b4d0dc", eve: "#685f92", dread: "#7ca8c8" }], snowL: ["#c4e0f6", { cold: "#aecdf0", valley: "#cfe6fb", day: "#fdfefe", night: "#c4ecf2", home: "#ffffff", eve: "#d8c8d8", dread: "#eef9fd" }],
  trees: ["#1a3158", { day: "#7488a0", night: "#16385a", home: "#6c96a4", dread: "#3e6c8c" }], treesD: ["#101f40", { day: "#50627c", night: "#0d2440", home: "#4c7484", dread: "#264c6c" }], birch: ["#a9bcd2", { day: "#f3efe6", night: "#a6cad4", home: "#f4eee0" }], birchD: ["#647fa8", { day: "#b4b4bc", night: "#5a86a0", home: "#c0b4a4" }], birchB: ["#1c2540", { day: "#3a3444", home: "#40343a" }],
  turf: ["#33456a", { day: "#66745c", home: "#7c8a50" }], turfL: "#54709a", turfD: "#1e2a4a", moon: "#f0ecd2", smoke: ["#8a9cc0", { day: "#c0bcc8", home: "#e6e0d8" }], smokeL: ["#c0cee6", { day: "#eeeaec", home: "#fdf8ee" }], lit: ["#f39a3e", { cold: "#5a78b8", home: "#ffd884", eve: "#f8a848", dread: "#ee8440" }], cold: ["#8cc4ee", { day: "#f2f6fb", home: "#e6f6f8", dread: "#a4dcf6" }],
  wax: "#b9a878", waxL: "#dccd98", waxD: "#6f6348", fold: "#2a2320", spot: "#262b4a", lip: "#4a3430", mouthIn: "#0b080c", skirt: "#8f1d1f", skirtL: "#bb3029", skirtD: "#4d0f16", patch: "#a63a2c", patchL: "#74182a",
  shawl: "#241f2c", shawlL: "#443c50", shawlD: "#100d16", kerch: "#1f1b27", kerchL: "#3e3749", kerchD: "#0e0b13", ghair: "#8f8b8c", ghairL: "#c6c2bd", ghairD: "#4e4a52", book: "#4a3022", bookL: "#7c5636", bookD: "#251813", rimC: "#86c8ee", rimW: "#e8803a",
  rake: "#8b857f", rakeL: "#bdb6aa", rakeD: "#504b4e", bark: "#ece6d8", barkL: "#ffffff", barkD: "#a7a0a0", twig: "#1d1922", twigL: "#3f394a", twigD: "#0c0a10", cord: "#e0262a", cordD: "#8c1420", cloth: "#7d808c", clothL: "#a9adb8", clothD: "#4d4f5e", rope: "#b8976a", ropeD: "#705840",
  spoon: "#b98a52", key: "#77727c", mitten: "#5a7894", shoe: "#7c5638", horse: "#a8804e",
  skin: "#efc09a", skinS: "#c08870", skinL: "#fddcb6", blush: "#e08468", lip2: "#b0584e", hair: "#e3c37c", hairS: "#a88350", hairL: "#f8e3a6", dress: "#d6992a", dressD: "#94622a", dressL: "#f0bf50", belt: "#6b4530", sheep: "#a98a66", sheepL: "#d8bd92", sheepD: "#6c5444", feather: "#f6f3ec", featherD: "#b2b2bc", blue: "#6c9cc4", blueD: "#456c98", blueL: "#9cc6e0",
  mskin: "#efb48c", mskinS: "#c07e64", mskinL: "#fdd2a8", mhair: "#a8743e", mhairS: "#6e472e", linen: "#f2e8d2", linenD: "#bcae9c", linenL: "#fffaf0", red: "#c22c2a", redD: "#841c24", redL: "#de4c3c", redB: "#5e1420",
  fskin: "#d9a078", fskinS: "#a26a52", fskinL: "#f2c294", fhair: "#6a432a", fhairS: "#40291f", fhairL: "#946240", coat: "#6b7a62", coatD: "#434f44", coatL: "#8f9e7e", hat: "#5c4434", hatD: "#362822", hatL: "#8c6c50", trous: "#5a4a42", trousD: "#382e2e", boot: "#4a3528", bootD: "#2a1f1c",
  bird: "#f2f1ee", birdD: "#a9b2c4", birdL: "#ffffff", beak: "#2a2630", brow: "#cc3a34",
};
const NAMES = Object.keys(MOODS);
const TABLE = Object.entries(SRC).map(([k, v]) => { const base = Array.isArray(v) ? v[0] : v, o = Array.isArray(v) ? v[1] : {}, T = FIX.has(k) ? [] : HERS.has(k) ? SHE : OWNERS.has(k) ? OWN : TURN; return [k, ...NAMES.map((m, i) => o[m] || (T[i] ? mix(base, T[i][0], T[i][1]) : base))]; });
export const E = { ink: INK, white: "#fbf6ea", eye: "#b6c22e", eyeD: "#6a7a1c", eyeL: "#e8f070", pin: "#0a0810", irisG: "#77848f", irisB: "#5a3620", glint: "#fffbee", flame: "#ffac3a", flameL: "#ffeca6", ember: "#e2502a", tear: "#d6ebff", steam: "#f4ead8", vig: "#0f0b1c" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[2]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.night, M.night, mix(M.night, M.night2, 0.5), M.night2, M.night2];
const L = makeLook({ name: "pesta", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`pe look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "hearth", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.pesta = { sky: skyOf(M), fog: M.night2, fogC: M.night2, hills: [M.treesD, M.night], pag: [M.treesD, M.night], moon: false, stars: false };
  return M;
}
mood();
export const moodNow = () => [NAMES[A], NAMES[B], U];
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `pe${p}${UID++}`;
