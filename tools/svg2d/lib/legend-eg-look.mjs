// White foam, red foam (Egle, Lithuania): THE LOOK. Director, 24 Dec 2026. Truth: storyboards/series/legend/egle/design/DESIGN.md + STORY.md. On folklore/look.mjs makeLook (La Lechuza way), built like the look of The ladle.
// ============================== USAGE ==============================
//   import * as EG from "./legend-eg-look.mjs";   per frame: EG.resetIds(); EG.mood("gold") FIRST; ... set, snake, people ...; one <svg viewBox="0 0 1080 1920"> with EG.defs(); then EG.grade() + EG.vignette() + EG.grain(seed)
//   mood(a, b = a, u = 0)   "gold" (morning beach, 7-12; the base) | "hall" (under the sea, 1-6: amber glow in green black) | "mist" (beach before dawn, 22-26) | "flat" (white daylight, 30-33: little colour left) | "red" (33-34: the same, drained to grey; only the foam has colour)
//                           | "warm" (kitchen in the evening, 13-15) | "night" (kitchen, one oil lamp, 16-19, 21) | "moon" (the bed, 20) | "sun" (breakfast, 27-29)
//   M  colours after the last mood(), always the same object:
//      Egle + children: skin skinS skinL blush lip (brown rose, never red) | hair hairS hairL (ash blond) | wh whS whL (the smallest girl's white-blond) | linen linenD linenL (shirts, headcloth) | skirt skirtD skirtL (sea green) check (its lines) | sash sashD sashL (green, black, cream) | dress dressD dressL (the girl's pale yellow)
//      vests: vgreen vgreenD (oldest boy) vbrown vbrownD (second) vgrey vgreyD (third) | mark (the yellow half-moon behind each child's ear = the snake's) markD
//      brothers: bskin bskinS bskinL | beard beardS (blond grey) bhair bhairS (brown, for the variations) | black blackD blackL (vest) shirt shirtD | wool woolD (grey vest) | felt feltD (hat) | trouser trouserD | band (his bandage)
//      snake: sc scD scL (scales) sc2 (second tone) ridge | belly bellyD (bone plates) bblock (black blocks) | moon moonD (black edge) | plate plateD plateL (worn skull plates) | eye (pure black) | throat throatD | scar scarD | shell shellD shellL (barnacles) | weed weedD | iron ironL (hooks, harpoon) | net netD
//      amber amberD amberL amberDD (crown, tree trunks, her necklace; yellow honey, NEVER orange red) bug (the insect inside)
//      wood woodD woodL woodDD | plank plankD plankL (floor, door, table) | lime limeD limeL (white-washed oven) | blade bladeD bladeL (scythes) | milk milkD | bread breadD | stripeA stripeB stripeC (blanket: green, cream, black)
//      water: deep sea seaL glint foam foamD foamL shal (thin water on sand) | sky sky2 cloud cloudL far (far land) | sand sandD sandL wet wetL | post postD (black groyne) | pine pineD pineL trunk trunkD | dune duneD duneL
//   MORE COLOURS for a set: const K = EG.palette({ wall: { warm: "#..", night: "#..", all: "#.." }, ... }) -> follows mood() (a missing mood is mixed from `all`). No hex in drawing code.
//   E  constants: ink, white, iris, tear, lamp lampL (yellow oil light) sunL, rims: rimAmber, rimIce, rimGold, rimLamp, rimMoon, rimDay.   RED = { foam, foamD, foamL } the ONE red of the film (33b, 34), used by the foam file alone.
//   ink, wob, patches, dabs, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix), lightBlobs: the painter's marks (folklore/look.mjs headers)
// NO RED ANYWHERE BEFORE THE LAST WAVE: no hue between 340 and 14 degrees with real colour in it (skin and wood start at 18). `python3 storyboards/series/legend/egle/redcheck.py <png ...>` finds it.
// LINE RULE: one dark ink #10161c round every shape, 7-9 px at k 400, 5-6 px at k 250 (0.02 hh, min 3 px), swelling and thinning; inner lines half of that. Scales, checks and stitches = one <pattern> or merged paths per frame.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#10161c";
export const MOODS = { gold: 0, hall: 1, mist: 2, flat: 3, red: 4, warm: 5, night: 6, moon: 7, sun: 8 };
const NAMES = Object.keys(MOODS);
const TH = [0.2, 0.75, 0.85, 0.5, 0.9, 0.2, 0.8, 0.75, 0.1];
const GRADE = ["#fffaf0", "#eefaf4", "#eaf1fa", "#ffffff", "#ffffff", "#fff8ea", "#fff6e2", "#e8eefc", "#fffdf4"];
const TURN = [null, ["#0c3a3a", 0.3], ["#5a7596", 0.34], ["#cfd8da", 0.2], ["#c3c8c9", 0.3], ["#e8a840", 0.08], ["#1c2440", 0.3], ["#223a70", 0.42], ["#fff2c8", 0.08]];
// "red" = "flat" drained: every colour goes 62 % of the way to its own grey
const grey = (h) => { const v = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), g = Math.round(0.3 * v[0] + 0.59 * v[1] + 0.11 * v[2]).toString(16).padStart(2, "0"); return `#${g}${g}${g}`; };
// base = gold morning light; { mood: override }
const SRC = {
  skin: ["#edb98c", { hall: "#dca77a", mist: "#b39a9a", night: "#d39c68", moon: "#8b8cae" }], skinS: ["#b57a58", { hall: "#6f5a50", mist: "#75697c", night: "#7c5444", moon: "#4d5282" }], skinL: ["#fddcae", { hall: "#ffd68c", mist: "#d5c4bc", night: "#ffd38a", moon: "#b9c2de" }], blush: ["#e09a70", {}], lip: ["#a8694c", { moon: "#6c5a78" }],
  hair: ["#c9a56a", { hall: "#a8905a", mist: "#8f8a80", night: "#a9803f", moon: "#7a7f94" }], hairS: ["#8a6a3e", { hall: "#54502e", mist: "#585a60", night: "#5f452a", moon: "#454c6c" }], hairL: ["#ecd296", { mist: "#bcbab0", moon: "#aab2c8" }], wh: ["#f3e2b4", { hall: "#e6cf8e", mist: "#c4c4bc", night: "#ecc97c", moon: "#c3cbdc" }], whS: ["#c0a066", { hall: "#8a7c46", mist: "#868a8e", night: "#8c6a38", moon: "#7580a4" }], whL: ["#fff6d8", {}],
  linen: ["#f4ead2", { hall: "#d6d3ae", mist: "#c0c9d4", night: "#e6c98e", moon: "#a9b8dc" }], linenD: ["#bda888", { hall: "#6f7e6a", mist: "#7f8ca0", night: "#8f7450", moon: "#586a9c" }], linenL: ["#fffaea", { moon: "#d9e4fa" }],
  skirt: ["#3f8f7c", { hall: "#2a7466", mist: "#47727e", night: "#3a6a58", moon: "#2f5a86" }], skirtD: ["#22584f", { hall: "#123f3a", mist: "#2b4a58", night: "#1e3c36", moon: "#1b3560" }], skirtL: ["#72bca4", {}], check: ["#e6e2bc", { mist: "#aebcc0", moon: "#8ea2c8" }], sash: "#2f6b4a", sashD: "#1b1f22", sashL: "#eee0b6",
  dress: ["#f2dc94", { hall: "#e2c878", mist: "#bfbba0", night: "#e6bf66", moon: "#aab0b8" }], dressD: ["#b89a58", { hall: "#76723e", mist: "#7e8284", night: "#8a6832", moon: "#5e6a90" }], dressL: ["#fff2bc", {}],
  vgreen: "#3f6640", vgreenD: "#243f2c", vbrown: "#83603c", vbrownD: "#4d3826", vgrey: "#8a8e8c", vgreyD: "#53595c", mark: ["#f0d060", { hall: "#f2d466", mist: "#d8cc82", night: "#f2cc54", moon: "#d8d27e" }], markD: "#4a4020",
  bskin: ["#d99c6c", { mist: "#a08882", night: "#c88a50" }], bskinS: ["#985e42", { mist: "#665a68", night: "#6e4434" }], bskinL: ["#f8c890", { night: "#ffcb7c" }], beard: ["#cbb48c", { mist: "#989a9a", night: "#b8965a" }], beardS: ["#8a7454", { mist: "#61676f", night: "#66502f" }], bhair: "#6e5236", bhairS: "#43321f",
  black: ["#2b3136", { night: "#262a30" }], blackD: "#171b20", blackL: ["#535c62", {}], shirt: ["#f0e8d6", { mist: "#b9c4d0", night: "#e4c48a" }], shirtD: ["#b3a68e", { mist: "#76859a", night: "#8a7050" }], wool: "#7c8488", woolD: "#4a5258", felt: "#4c4238", feltD: "#2c2822", trouser: "#5d5346", trouserD: "#38322c", band: "#fbf6ea",
  sc: ["#16302b", { hall: "#10261f", mist: "#152a33", flat: "#1c332f" }], scD: ["#0b1a19", { hall: "#071412", mist: "#0a161e" }], scL: ["#33584a", { hall: "#24493c", mist: "#35525f" }], sc2: ["#24483e", { hall: "#1a3a31", mist: "#213f4a" }], ridge: ["#5f8a72", { hall: "#4f8268", mist: "#6d93a2" }], belly: ["#d6c9a6", { hall: "#b4a878", mist: "#9fabb0" }], bellyD: ["#8d7f60", { hall: "#575a3e", mist: "#5c6a74" }], bblock: "#12181a",
  moon: ["#ecd27a", { hall: "#e8cc70", mist: "#d9cd8e" }], moonD: "#0a0d0e", plate: ["#2a4a40", { hall: "#1e3c33", mist: "#2b4753" }], plateD: ["#132824", { hall: "#0c1f1b", mist: "#13242e" }], plateL: ["#6a9280", { hall: "#54806a", mist: "#7d9eac" }], eye: "#030506", throat: ["#cfc4a0", { hall: "#a79d70", mist: "#97a4aa" }], throatD: ["#7f7658", { hall: "#4a4d34", mist: "#54636e" }],
  scar: ["#8a988a", { hall: "#6c8474", mist: "#8496a0" }], scarD: "#38493f", shell: ["#d8ccac", { hall: "#a7a582", mist: "#a7b2b6" }], shellD: ["#7f7358", { hall: "#4c553f", mist: "#5b6a74" }], shellL: "#f4ecd2", weed: ["#5a7a34", { hall: "#3f6830", mist: "#486852" }], weedD: ["#2f4720", {}], iron: "#4a4640", ironL: "#8d8a80", net: ["#a3946a", { mist: "#7f8888" }], netD: "#5a5238",
  amber: ["#e8a92c", { hall: "#f0ae30", mist: "#b0954e", moon: "#9a8a5a" }], amberD: ["#a0691a", { hall: "#8f641c", mist: "#6b5c3c", moon: "#5a5450" }], amberL: ["#ffe08a", { mist: "#dccb92" }], amberDD: ["#553a14", {}], bug: "#231a10",
  wood: ["#96683e", { hall: "#5c5434", night: "#7e5430", moon: "#454a6c", warm: "#a06c3a", sun: "#b88a58" }], woodD: ["#5c3e28", { hall: "#2b3222", night: "#42301f", moon: "#262c4c", warm: "#613f24", sun: "#7c5a3a" }], woodL: ["#cf9c60", { hall: "#a08a4a", night: "#c08a44", moon: "#7480a4", sun: "#ecc894" }], woodDD: ["#2e2119", { hall: "#10201a", night: "#1c1712", moon: "#121732" }],
  plank: ["#a98154", { night: "#87603a", moon: "#4c5274", sun: "#c9a272" }], plankD: ["#6b4c30", { night: "#46321f", moon: "#2a3052" }], plankL: ["#dcb780", { night: "#d09a50", moon: "#7c88ac" }], lime: ["#e9e2cf", { night: "#a98c62", moon: "#7384ae", warm: "#ecd9b0" }], limeD: ["#b0a68f", { night: "#5c4c3c", moon: "#3c4a78" }], limeL: "#fdf8ea",
  blade: ["#aab4b8", { mist: "#9db4c6", night: "#9c9684", moon: "#8296b8" }], bladeD: ["#667278", { mist: "#51677c", night: "#4e4a42" }], bladeL: ["#eef4f4", { night: "#ffe9b0" }], milk: "#fbf7ea", milkD: "#d3cab2", bread: "#b98442", breadD: "#754c26", stripeA: ["#3c7a62", {}], stripeB: ["#efe2be", { moon: "#a6b2d0" }], stripeC: "#26292e",
  deep: ["#1f4a55", { hall: "#04120f", mist: "#1d3140", flat: "#6f8389" }], sea: ["#3f7f86", { hall: "#0f4a42", mist: "#40586a", flat: "#7f9599", red: "#7d8587" }], seaL: ["#8fc0b2", { hall: "#1d5248", mist: "#6d8798", flat: "#bccacb" }], glint: ["#ffe9a6", { hall: "#7fc4a0", mist: "#a9c0ce", flat: "#e8f0f0" }], foam: ["#f7f3e6", { hall: "#a6ccb4", mist: "#dbe6ee", flat: "#f6f7f3" }], foamD: ["#c0bfa8", { hall: "#4c7f6c", mist: "#8ea4b6", flat: "#bcc6c6" }], foamL: "#ffffff", shal: ["#b3b592", { mist: "#6f8290", flat: "#c0c8c4" }],
  sky: ["#f0c46e", { hall: "#08211e", mist: "#51677c", flat: "#dfe5e4" }], sky2: ["#ffe9b2", { hall: "#1c5a4c", mist: "#8ba0b0", flat: "#f2f4f0" }], cloud: ["#e0a860", { mist: "#6a7f92", flat: "#cdd6d6" }], cloudL: ["#fff4d0", { mist: "#a8b9c4", flat: "#fbfcf8" }], far: ["#9d9a72", { mist: "#5f7485", flat: "#b4bfc0" }],
  sand: ["#e6cb94", { hall: "#94935a", mist: "#8b939a", flat: "#dcd9cb" }], sandD: ["#b08f5c", { hall: "#2c4030", mist: "#59646f", flat: "#aeada1" }], sandL: ["#fbe9bc", { hall: "#b8b070", mist: "#b0b8bc", flat: "#f2f0e6" }], wet: ["#a3885e", { mist: "#55636f", flat: "#a5a79f" }], wetL: ["#dfc08a", { mist: "#8496a2", flat: "#cfd2ca" }],
  post: ["#2f2a26", { mist: "#1d262e", flat: "#3a3c3c" }], postD: ["#16130f", { mist: "#0e141a", flat: "#1d1f1f" }], pine: ["#4d6a3c", { mist: "#33484c", flat: "#67786a" }], pineD: ["#2b4028", { mist: "#1d2c34", flat: "#3f4f46" }], pineL: ["#92a45a", { mist: "#587070", flat: "#94a190" }], trunk: ["#8c5f3c", { mist: "#48505a", flat: "#80766a" }], trunkD: ["#4c3424", { mist: "#262e38", flat: "#4c4842" }], dune: ["#d9bd84", { mist: "#7a858d", flat: "#cfcdc0" }], duneD: ["#a08152", { mist: "#4e5a65", flat: "#a2a297" }], duneL: ["#f7e3b0", { mist: "#a2adb3", flat: "#ebe9de" }],
};
export const E = { ink: INK, white: "#fdf6e6", iris: "#3c6a72", irisB: "#4a5a40", tear: "#d8ecf4", lamp: "#ffcf5a", lampL: "#fff2b8", sunL: "#fff0bc", rimAmber: "#ffc850", rimIce: "#a9dcee", rimGold: "#ffe08e", rimLamp: "#ffd067", rimMoon: "#a4bcf0", rimDay: "#f2f6f4", vig: "#070d10" };
export const RED = { foam: "#b3121d", foamD: "#5e0a12", foamL: "#d8323a" };
const rowOf = (base, o) => { const r = NAMES.map((m, i) => o[m] || (TURN[i] ? mix(base, TURN[i][0], TURN[i][1]) : base)); if (!o.red) { const f = r[MOODS.flat]; r[MOODS.red] = mix(f, grey(f), 0.62); } return r; };
const TABLE = Object.entries(SRC).map(([k, v]) => [k, ...(Array.isArray(v) ? rowOf(v[0], v[1]) : rowOf(v, {}))]);
const src = { ...BASE_SRC, wallWarm: ["s", "#b98a3c"], blanket: ["c", "#3c6a58"], blanketT: ["s", "#24443c"], cloth2: ["c", "#7c7a4c"], cloth2T: ["s", "#4c4c34"], ember: ["e", "#ffc24a"], mouth: ["d", "#4a3024"], hearth: ["s", "#5b4a34"], beam: ["s", "#4a3a28"], woodT: ["s", "#5a4229"], thatchT: ["s", "#80602e"], fence: ["s", "#6a563e"], skinDarkT: ["k", "#5a4026"] };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.5), M.sky2, M.sky2];
const L = makeLook({ name: "egle", src, sky: skyOf, vig: 0.16 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const PALS = [];
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`eg look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "gold", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.6);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  for (const p of PALS) for (const [k, v] of p.rows) p.obj[k] = mix(v[A], v[B], U);
  PAL.egle = { sky: skyOf(M), fog: M.fog, fogC: M.fog2, hills: [M.far, M.sky], pag: [M.far, M.sky], moon: false, stars: false };
  return M;
}
export function palette(rows) {
  const p = { rows: Object.entries(rows).map(([k, o]) => { if (typeof o === "string") o = { all: o }; const base = o.all ?? o.gold ?? Object.values(o)[0]; return [k, rowOf(base, o)]; }), obj: {} };
  PALS.push(p); for (const [k, v] of p.rows) p.obj[k] = mix(v[A], v[B], U); return p.obj;
}
mood();
// the shared grain writes its dots with opacity 0 (its 0.04 is rounded away): 69 KB a frame that nobody sees, left out here
export const defs = L.defs, vignette = L.vignette, grain = (...a) => L.grain(...a).replace(/<rect[^>]*opacity="0"\/>/g, ""), keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `eg${p}${UID++}`;
