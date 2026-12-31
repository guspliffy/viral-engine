// Pesta, the plague child (Sweden about 1710): THE LOOK. Director, 28 Dec 2026. Truth = design/DESIGN.md, then design/ref/*.jpg (Jonny OKed them); on folklore/look.mjs makeLook.
// SWEET ON THE SURFACE, PLAGUE UNDERNEATH. She brings the cold in: every time the broom has moved, the fire is smaller and the corners are colder.
// ============================== USAGE ==============================
//   import * as PC from "./legend-pc-look.mjs";   per frame: PC.resetIds(); PC.mood("yard") FIRST; ... set back, people, set front, light ...; one <svg viewBox="0 0 1080 1920"> with PC.defs(); then PC.grade() + PC.vignette() + PC.grain(seed)
//   mood(a, b = a, u = 0)   "yard" (1-6: night snow, cobalt + violet, warm door light) | "warm" (7-13: the kitchen, big orange fire) | "uneasy" (14-20: smaller fire, teal corners) | "cold" (21-27: low fire, violet-teal room) |
//                           "ember" (28-30: only embers, faces lit from below left) | "bed" (31: blue night, moon) | "morning" (32-35: golden sun, blue shadows).  u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      outside: sky skyL snow snowL snowD (turquoise-blue shadows) snowW (snow in warm door light) tree treeD ice iceL (icicles) | black (dark of a dead house)
//      houses + kitchen: log logL logD logLine (log walls) | wood woodL woodD (door, furniture, beams) floor floorL floorD | plas plasL plasD (white plaster hearth) brick soot | iron ironL (pot, bolt) | glass glassL (night panes) win winL winD (lit window)
//      textiles: curt curtL curtD (dull wine bed curtains) | hang hangL hangR hangB hangG (wall hanging: ground, light, rust, blue, green) | rug rugL rugD | linen linenL linenS (sheets, pillow, cloth) quilt quiltL quiltS | paintB paintBL (blue painted bench, flowers) clay clayL clayD (crocks) | basket basketL | bun bunL bunS (plain dark rye buns) | birch birchL birchD (fire wood with snow)
//      the girl: wax waxL waxS waxD (cold blue-white skin, its light, its shadow, the hollows) | hollow (round the eyes) | ash ashL ashS ashD (her wet ash-white hair) | lash browG lipG mawG (black hole of the mouth) | iris irisL irisR (ice blue, its light, the black ring) | sootH sootL frost (black hands and feet, their light, the frost branches on the wrists) | grey greyL greyS (linen dress) shaw shawL shawS (charcoal brown shawl)
//      broom + rake: twig twigL twigS twigD (black-brown jointed fingers) bind bindL bindS (withy rings) | brB brG brY brW (ribbons blue green yellow white) hrA hrB hrC hrD (braids: blond, copper, dark, grey) | rake rakeL rakeS rakeD (pale grey wood)
//      people: skin skinS skinL blush freck lip mouth white | wheat wheatL wheatS wheatD (Elsa's hair) honey honeyL honeyS honeyD (Mom's hair) old oldL oldS (neighbour's skin) hoar hoarL hoarS (white hair) | eyeE (Elsa's green-grey) eyeM (Mom's grey-brown)
//         teal tealL tealS (Elsa's dress) apron apronL apronS apronG (cream apron, gold flowers) sock shoe shoeL | gown gownL gownS (cream nightgown) RED redL redS (Elsa's ribbons + the hem embroidery, NOTHING else is this red) | ochre ochreL ochreS ochreG (Mom's dress, its cream-gold band) brown brownL brownS (Mom's shawl) | shB shBL shBS shW (neighbour's blue and white shawl) skG skGL skGS (her green skirt)
//   E  constants: ink, black, pupil, glint, flake (the snowflakes: always the same white-blue, never melt), rimIce (her rim light), rimFire, flame, flameL, flameO, ember, emberL, pool (fire light), moon, sun, tear, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: RED belongs to Elsa's ribbons and hem only: curtains, hanging and rug stay dull wine, rust, blue. The girl keeps her own cold colours in every light (warm light = a thin rim on her, never warm skin). The fire is the only warm light inside.
// LINE RULE (measure it on the refs): one dark warm ink round every shape, 0.022 of the head's height wide (6-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine paper grain. Gradients only for light.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#1a1018";
export const MOODS = { yard: 0, warm: 1, uneasy: 2, cold: 3, ember: 4, bed: 5, morning: 6 };
const TH = [0.7, 0.3, 0.55, 0.8, 0.85, 0.9, 0.4];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const OUT = { sky: "#1c1c58", skyL: "#34348a", snow: "#5a6cc0", snowL: "#a4bcec", snowD: "#343c8c", snowW: "#f0b878", tree: "#1c1c4c", treeD: "#121236", ice: "#8ca4e4", iceL: "#dcecff", black: "#0c0a1c" };
const ROOM = { log: "#7a4a36", logL: "#a86c48", logD: "#4a2c30", logLine: "#2c1a24", wood: "#8a5030", woodL: "#c07c44", woodD: "#50302c", floor: "#8c5638", floorL: "#c08048", floorD: "#54343a", plas: "#dcc4a8", plasL: "#fff0d0", plasD: "#94809c", brick: "#a86448", soot: "#3c2c34", iron: "#38343c", ironL: "#70707c", glass: "#24347c", glassL: "#5c78cc", win: "#f4b048", winL: "#fff0a8", winD: "#b46c2c" };
const TEX = { curt: "#843440", curtL: "#ac5450", curtD: "#4c2034", hang: "#e8d0a4", hangL: "#f8e8c4", hangR: "#b05c38", hangB: "#34607c", hangG: "#5c7c54", rug: "#c8b494", rugL: "#e8d8b8", rugD: "#5c6484", linen: "#ecdcc4", linenL: "#fff8e8", linenS: "#a898a8", quilt: "#b0bcc8", quiltL: "#d8e0e4", quiltS: "#707c98", paintB: "#3c6474", paintBL: "#6c98a0", clay: "#d8c0a0", clayL: "#f4e4c4", clayD: "#8c7470", basket: "#a87840", basketL: "#d8a860", bun: "#7c4c2c", bunL: "#b07c48", bunS: "#4c2c24", birch: "#d8c8b4", birchL: "#f4ecdc", birchD: "#5c4840" };
const GIRL = { wax: "#b4bcd8", waxL: "#e0e8f8", waxS: "#8088b0", waxD: "#5c6490", hollow: "#6c74a4", ash: "#ccccd4", ashL: "#f4f4f8", ashS: "#9494ac", ashD: "#5c5c7c", lash: "#14101c", browG: "#6c6c88", lipG: "#54587c", mawG: "#08060e", iris: "#a4d8f8", irisL: "#e8faff", irisR: "#101024", sootH: "#1c1a26", sootL: "#44445c", frost: "#8c98bc", grey: "#9c8c84", greyL: "#c4b4a4", greyS: "#686074", shaw: "#4c3c40", shawL: "#74605c", shawS: "#2c2430" };
const TOOL = { twig: "#4a3430", twigL: "#8c6448", twigS: "#2c2026", twigD: "#18121c", bind: "#a87c48", bindL: "#dcb070", bindS: "#684830", brB: "#4470b8", brG: "#6c9c4c", brY: "#dca838", brW: "#ece4d4", hrA: "#dcac58", hrB: "#a8562c", hrC: "#4c3028", hrD: "#a4a0a8", rake: "#b4a490", rakeL: "#dccfb8", rakeS: "#7c7078", rakeD: "#4c4454" };
const FOLK = { skin: "#f0b48c", skinS: "#c47c64", skinL: "#ffdcb8", blush: "#e08870", freck: "#b46c4c", lip: "#b8584c", mouth: "#4c1c28", white: "#fbf4e6", wheat: "#dca44c", wheatL: "#fcd884", wheatS: "#a46c30", wheatD: "#6c4428", honey: "#c08438", honeyL: "#ecb860", honeyS: "#845028", honeyD: "#543224", old: "#e8b494", oldL: "#fcd8bc", oldS: "#b07c70", hoar: "#e4dcd4", hoarL: "#fffaf0", hoarS: "#a49ca8", eyeE: "#5c7c6c", eyeM: "#6c5c48", teal: "#1c4c50", tealL: "#3c787c", tealS: "#102c38", apron: "#ecd4a8", apronL: "#fff0cc", apronS: "#b49480", apronG: "#c88c28", sock: "#b8a498", shoe: "#5c3828", shoeL: "#8c5c40", gown: "#ecd8b8", gownL: "#fff4dc", gownS: "#ac948c", RED: "#d42c2c", redL: "#f45c48", redS: "#8c1828", ochre: "#cc8c24", ochreL: "#ecb44c", ochreS: "#8c5828", ochreG: "#f4dca0", brown: "#6c3828", brownL: "#985840", brownS: "#402028", shB: "#3c5488", shBL: "#6480b0", shBS: "#243058", shW: "#d8d0cc", skG: "#345434", skGL: "#547850", skGS: "#203428" };
//                 yard, warm, uneasy, cold, ember, bed, morning: [multiply, toward, how much]
const T_OUT = [["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#e8f0ff", "#1c3c70", 0.06], ["#e0ecff", "#1c3c70", 0.1], ["#d0dcf4", "#1c2c60", 0.14], ["#e0ecff", "#2c4c8c", 0.08], ["#ffffff", "#e8f0ff", 0.45]];
const T_ROOM = [["#b0a4dc", "#262468", 0.2], ["#ffecd8", "#a04c20", 0.05], ["#dcd8d8", "#1c4858", 0.16], ["#b8bcd4", "#1c3860", 0.26], ["#a8a0bc", "#201c40", 0.32], ["#8c9cd0", "#1c2860", 0.34], ["#fff4e0", "#f0b060", 0.12]];
const T_TEX = [["#b0a4dc", "#262468", 0.2], ["#ffecd8", "#a04c20", 0.04], ["#dcdcdc", "#1c4858", 0.13], ["#bcc0d8", "#1c3860", 0.22], ["#aca4c0", "#201c40", 0.28], ["#94a4d8", "#1c2860", 0.3], ["#fff6e6", "#f0b868", 0.1]];
const T_GIRL = [["#f4f4ff", "#343488", 0.06], ["#fffaf4", "#6c5480", 0.03], ["#ecf4fc", "#1c4c70", 0.05], ["#e8ecfc", "#1c3868", 0.07], ["#dcdcf0", "#2c2450", 0.12], ["#d4e0fc", "#1c3070", 0.12], ["#ffffff", "#7c88b8", 0.03]];
const T_TOOL = [["#e4e0f8", "#24245c", 0.1], ["#fff0e0", "#803c1c", 0.04], ["#e8e8e8", "#1c4454", 0.08], ["#d8dcec", "#1c305c", 0.12], ["#dcccd0", "#30203c", 0.12], ["#a8b4e0", "#1c2860", 0.2], ["#fff6e6", "#e0a058", 0.06]];
const T_FOLK = [["#d8d0f0", "#30307c", 0.12], ["#fff6ec", "#c06028", 0.03], ["#f0ecec", "#1c4c5c", 0.07], ["#dcdcec", "#243c64", 0.12], ["#f0d4c8", "#582840", 0.12], ["#a8b8ec", "#243474", 0.2], ["#fff8ec", "#f4b868", 0.06]];
const TABLE = [];
for (const [G, T] of [[OUT, T_OUT], [ROOM, T_ROOM], [TEX, T_TEX], [GIRL, T_GIRL], [TOOL, T_TOOL], [FOLK, T_FOLK]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
// colours a mood must not turn
const all = (v) => Array(7).fill(v), FIX = { black: all("#0c0a1c"), mawG: all("#08060e"), irisR: all("#101024"), irisL: all("#e8faff"), win: all("#f4b048"), winL: all("#fff0a8") };
for (const r of TABLE) if (FIX[r[0]]) FIX[r[0]].forEach((v, i) => { r[1 + i] = v; });
export const E = { ink: INK, black: "#0a0710", pupil: "#0a0810", glint: "#ffffff", flake: "#f4fbff", rimIce: "#8cc4ff", rimFire: "#ffa850", flame: "#ffb030", flameL: "#fff0b0", flameO: "#f07018", ember: "#d8481c", emberL: "#ff9440", pool: "#ffa040", moon: "#dce8ff", sun: "#ffd890", tear: "#d8ecfc", vig: "#0a0818" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[2]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.skyL, 0.35), mix(M.sky, M.skyL, 0.7), M.skyL];
const L = makeLook({ name: "plaguechild", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`plague child look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "yard", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.plaguechild = { sky: skyOf(M), fog: M.skyL, fogC: M.skyL, hills: [M.tree, M.tree], pag: [M.tree, M.tree], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => "";
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `pc${p}${UID++}`;
