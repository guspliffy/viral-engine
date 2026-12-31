// Godfather Death (Germany, Grimm 44): THE LOOK. Director, 23 Dec 2026. The wax sheet design/ref/death-sheet-v3b.jpg + design/DESIGN.md are the truth; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as GD from "./legend-gd-look.mjs";   per frame: GD.resetIds(); GD.mood("lamp") FIRST; ... set back, people, Death, set front, light ...; one <svg viewBox="0 0 1080 1920"> with GD.defs();
//   order: set back -> people + Death -> set front -> light (screen) -> GD.grade() -> GD.vignette() -> GD.grain(seed)
//   mood(a, b = a, u = 0)   "lamp" (1-6, 9: tin lamp gold inside, the open door deep blue) | "cold" (10-17: lamp low, blue-violet room) | "hope" (18-21: the lamp gold again, almost cosy) |
//                           "blue" (22: the door is open, everything drains to ice blue) | "cave" (23-28: thousands of flames, warm gold on brown rock) | "dawn" (29-31: grey-rose morning) | "past" (7, 8: brown + ochre, an old memory)
//                           u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour of a set, prop, person, cloth or Death comes from M or E; no hex anywhere else.
//      sky (window, open door): night night2 (low, lighter) nightHi (top) cloud haze moonDisc moonPit halo star
//      room: plaster plasterD plasterL crackC beam beamD beamL floor floorD (line) floorL door doorD doorL iron ironL | bed bedD bedL bedPat bedPat2 (dark red wood, painted flowers) | linen linenD linenL (sheet, pillow)
//            quilt: qred qblue qgreen qgold qplum qcream qstitch | cradle cradleD cradleL cradlePat | shelf shelfD glassG glassB glassA (bottles) herb herbD clog clogD tin tinD tinL bag bagD bagL (doctor's bag) wframe wframeD wframeL rug rugD rugPat
//            pblank pblankD pblankPat (the other blanket of the past room, 7)
//      cave: rock rockD rockL rockFar rockDeep cavern (the dark at the end)
//      people: skin skinS skinL blush red (rims of tired eyes) lip white (eye) iris irisA (Anna) | pale paleS paleL (Anna ill; mix(M.pale, M.skin, rosy)) | jhair jhairS jhairL (Jakob, brown) ahair ahairS ahairL (Anna, fair)
//            Jakob: shirt shirtS vest vestD vestL trou trouD boot bootD | nshirt nshirtS (white nightshirt, 18-28)     Anna: gown gownS gownL shawl shawlD shawlPat     boy: jack jackD     baby: swad swadS swadL
//      Death: wax waxS waxD waxL waxH (hollows) | coat coatD coatL wick wickL (burnt wick strands) | stump stumpS stumpL (candle stumps with faces) | throat (inside the mouth)
//   E  constants: ink, flame, flameCore, halo (warm candle), ember, emberCore, emberHalo (Death's cold blue-white flames), rimCold (his 3-4 px rim), rimGold (thin gold edge from the lamp), frost, frostL, frostD, smoke, brass, brassD, brassL, glint, tear, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULE: warm gold = life, ice blue-white = Death and his frost. Nothing else in a room is that blue-white. In the cave everything is gold and he alone is cold.
// LINE RULE: one dark ink round every shape, 0.026 hh wide (6-9 px, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine paper grain. No glow blobs over faces.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#15101f";
export const MOODS = { lamp: 0, cold: 1, hope: 2, blue: 3, cave: 4, dawn: 5, past: 6 };
const TH = [0.35, 0.6, 0.15, 0.8, 0.4, 0.3, 0.3];
const GRADE = ["#ffffff", "#f0f4fc", "#fffaf2", "#e8f2fc", "#fff8ee", "#f6f4f6", "#fff4e0"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
//  base colours by group; a mood = [multiply, toward, how much] per group
const SKY = { night: "#1f3a86", night2: "#3d62a8", nightHi: "#14215a", cloud: "#41549c", haze: "#5c86b8", moonDisc: "#f2efcf", moonPit: "#cbceab", halo: "#5474b4", star: "#dbe4f6" };
const ROOM = { plaster: "#b0889a", plasterD: "#735878", plasterL: "#d8b0a8", crackC: "#5a4264", beam: "#7a4640", beamD: "#482a3c", beamL: "#a4664c", floor: "#8a5048", floorD: "#50303f", floorL: "#b8734e", door: "#8a5a40", doorD: "#54343a", doorL: "#b4804e", iron: "#3a3850", ironL: "#7f86a8",
  shelf: "#8c5642", shelfD: "#54323a", glassG: "#4f8a68", glassB: "#4a6fa8", glassA: "#c07a34", herb: "#6f8a4a", herbD: "#43583a", clog: "#c08a4c", clogD: "#7c5236", tin: "#a8a4b4", tinD: "#625e78", tinL: "#e6dccc", bag: "#6a3a30", bagD: "#40242a", bagL: "#94563c", wframe: "#5a7a80", wframeD: "#34505c", wframeL: "#86a8a4", rug: "#4a3a72", rugD: "#30264e", rugPat: "#c86a50" };
const BED = { bed: "#8c2f34", bedD: "#561d2e", bedL: "#b8493c", bedPat: "#e6b45a", bedPat2: "#7fae9a", linen: "#f2e2c8", linenD: "#b89c9c", linenL: "#fff4de", qred: "#b4433a", qblue: "#36508c", qgreen: "#3a7462", qgold: "#dc9c3c", qplum: "#7a3a5e", qcream: "#f0d9ac", qstitch: "#fbe9c4",
  cradle: "#a06a3c", cradleD: "#643e34", cradleL: "#cc9450", cradlePat: "#4a8a8a", pblank: "#8c6a3a", pblankD: "#5a4030", pblankPat: "#d8b060" };
const CAVE = { rock: "#7c4a44", rockD: "#4a2c3e", rockL: "#b8744c", rockFar: "#5a3850", rockDeep: "#33203c", cavern: "#1d1430" };
const PEOPLE = { skin: "#f2b088", skinS: "#c98068", skinL: "#ffd0a4", blush: "#e58268", red: "#cf6a60", lip: "#b8605a", white: "#fbf4e8", iris: "#5a4030", irisA: "#3f78a4", pale: "#ecd0c0", paleS: "#b498a4", paleL: "#fff0e0", jhair: "#5c3626", jhairS: "#38202a", jhairL: "#8a5434", ahair: "#e6b455", ahairS: "#ac7838", ahairL: "#fbd884",
  shirt: "#f0dfc4", shirtS: "#b8a09c", vest: "#3c6a4c", vestD: "#244436", vestL: "#5c8c5e", trou: "#54465c", trouD: "#332a40", boot: "#5a3a34", bootD: "#38242c", nshirt: "#f8eedc", nshirtS: "#b4a8b8", gown: "#f8ecd8", gownS: "#bca8b4", gownL: "#fffaec", shawl: "#7c7a90", shawlD: "#4e4c66", shawlPat: "#c4bccc", jack: "#6a5a3c", jackD: "#40362e", swad: "#faf0dc", swadS: "#c0aeb0", swadL: "#fffcf0" };
const DEATH = { wax: "#cdc097", waxS: "#8f8768", waxD: "#5c5852", waxL: "#efe4bb", waxH: "#22202e", coat: "#23222f", coatD: "#12111b", coatL: "#434258", wick: "#33313f", wickL: "#5f5e78", stump: "#d6c89c", stumpS: "#94886a", stumpL: "#f2e8c4", throat: "#0d0b16" };
//            lamp                          cold                         hope                         blue                         cave                         dawn                         past
const T_SKY = [["#ffffff", "#ffffff", 0], ["#dce8fa", "#102860", .1], ["#e8ecff", "#14245c", .05], ["#e8f8ff", "#a8dcf4", .16], ["#ffffff", "#ffffff", 0], ["#ffffff", "#c8bcc8", .62], ["#e8c89c", "#7a5030", .5]];
const T_ROOM = [["#fff2e0", "#ffb050", .06], ["#c4ccec", "#2a3478", .16], ["#fff0d8", "#ffb050", .14], ["#a8c4e6", "#2c5a9c", .24], ["#ffffff", "#ffffff", 0], ["#e8e4ee", "#b0a8b8", .22], ["#f6d8a4", "#a86c2c", .3]];
const T_BED = [["#fff6ea", "#ffb050", .04], ["#d2d6ee", "#2a3478", .1], ["#fff2de", "#ffb050", .08], ["#b8cee8", "#2c5a9c", .16], ["#ffffff", "#ffffff", 0], ["#f0ecf2", "#b0a8b8", .14], ["#f6dcb0", "#a86c2c", .22]];
const T_CAVE = [["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffeccc", "#ffa040", .06], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0]];
const T_PEO = [["#fffaf2", "#ffb050", .02], ["#e4e8f6", "#2c3c80", .05], ["#fff6e8", "#ffb050", .05], ["#d8e6f6", "#4a80b8", .08], ["#fff0d8", "#ffa040", .07], ["#fbf6f8", "#c8bcc8", .04], ["#fce8c4", "#a86c2c", .14]];
const T_DEA = [["#ffffff", "#ffffff", 0], ["#e8eefa", "#30407c", .05], ["#f8f6f4", "#30407c", .03], ["#e0eefa", "#5a8cc0", .07], ["#eceef8", "#30407c", .05], ["#f2f2f8", "#6c7494", .06], ["#fbe8c8", "#8a5c30", .12]];
const TABLE = [];
for (const [G, T] of [[SKY, T_SKY], [ROOM, T_ROOM], [BED, T_BED], [CAVE, T_CAVE], [PEOPLE, T_PEO], [DEATH, T_DEA]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
export const E = { ink: INK, flame: "#ffb93e", flameCore: "#fff3c4", halo: "#ffa03a", ember: "#6cc4ff", emberCore: "#eefaff", emberHalo: "#2f7ce0", rimCold: "#8fd8ff", rimGold: "#ffb84e", frost: "#d8f2ff", frostL: "#ffffff", frostD: "#7fb8e0", smoke: "#8c90ac",
  brass: "#c98d35", brassD: "#6e4430", brassL: "#f6cf78", glint: "#fffdf4", tear: "#a9dcf6", vig: "#0e0a20" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.nightHi, M.nightHi, M.night, mix(M.night, M.night2, 0.6), M.night2];
const L = makeLook({ name: "godfatherdeath", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`godfather death look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "lamp", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.godfatherdeath = { sky: skyOf(M), fog: M.night2, fogC: M.night2, hills: [M.plasterD, M.night], pag: [M.plasterD, M.night], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `gd${p}${UID++}`;
