// The Selkie's skin (Orkney, about 1890): THE LOOK. Director, 22 Dec 2026. Design = key-I1 / I4 / I7 / I8 + the sheet (Google's tool, paler than we are); COLOUR and pattern richness = our folklore look (La Lechuza way, folklore/look.mjs makeLook).
// ============================== USAGE ==============================
//   import * as SK from "./legend-sk-look.mjs";   per frame: SK.resetIds(); SK.mood("lamp") FIRST; ... set, people, creature, props ...; one <svg viewBox="0 0 1080 1920"> with SK.defs();
//   order: set back -> people + skin -> set front (quilt, rim, water) -> light (screen) -> SK.grade() -> SK.vignette() -> SK.grain(seed)          (the board does grade, vignette, grain)
//   mood(a, b = a, u = 0)   "lamp" (oil lamp gold, blue corners: shots 1-8) | "hearth" (low red embers, more blue: 9-16) | "moon" (lamp out, only moon: 17-21) | "blue" (the torn roof, silver-blue: 22-26) | "bay" (night sea, violet sky: 27-29) | "under" (under water at sea: end of 29, 30). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour of a set / prop / person comes from M or E; no hex elsewhere.
//      room: stone stoneD stoneL mortar thatch thatchD thatchL beam beamD beamL gap (the black hole) floor floorD floorL wood woodD woodL (bed, door, bench) iron | pillow pillowD sheet sheetD qRed qTeal qGold qPlum qCream qGreen (quilt patches) stitch | tub tubD tubL hoop | curtain curtainD
//      water: water waterD waterL (light lines) foam deep | sky0 sky1 sky2 star moonDisc cliff cliffD hill glitter
//      people: skin skinS skinL blush lip freckle hair hairS hairL bow gown gownS gownL patch (Inga) | dskin dskinS dhair dhairS dhairL jersey jerseyS jerseyL knit trouser trouserS boot (Dad) |
//              mskin mskinS mskinL mlip mhair mhairS sheen dress dressS dressL crack salt mdry mdryS (Mom; mdry = the grey dried-out skin)
//      the skin: hide hideD (shade) hideL (light) blotch blotchD throat (pale) wet (the light edge) mouthD gum tooth toothS whisk nose scar limpet limpetD net weed weedL hole | seal sealD sealL (living seals)
//   E  constants: ink white iris irisL eyeWhite point flame flameC lamp ember wax waxS drop dropL tear rim (warm) moonRim vig
//   tint(hex, where = "in", amt)  person(colours, where)   = the dg-look contract, so dg-heads / dg-hands / dg-girl / dg-parents forks run on this file (where is ignored: the mood decides)
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink round every shape, 7-9 px at k 400, 5-6 px at k 250 (0.02 hh, min 3.5 px), swelling and thinning; inner lines half of that. Quilt, knit, thatch = <pattern> or few placed marks in the cloth's own frame.
// THE SKIN IS ALWAYS THE WETTEST, BRIGHTEST EDGE in its picture: M.wet as a 5-8 px broken rim + long drips with one light point. Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#140f22";
export const MOODS = { lamp: 0, hearth: 1, moon: 2, blue: 3, bay: 4, under: 5 };
const TH = [0.35, 0.6, 0.95, 0.85, 0.9, 1];
const GRADE = ["#ffffff", "#f6eef6", "#e6ebfc", "#e9eefc", "#f0f0fc", "#d9ecf4"];
// how a colour of the lamp night turns in the other moods: [towards, amount]; a row may override single moods below
const TURN = [null, ["#5a2350", 0.17], ["#23307e", 0.46], ["#2f4a9a", 0.36], ["#2a2f7c", 0.34], ["#0f4a66", 0.50]];
const SRC = {
  stone: ["#66627e", { moon: "#3a4478", blue: "#414e86" }], stoneD: ["#3f3c5c", { moon: "#20275a", blue: "#262f64" }], stoneL: ["#a08a86", { hearth: "#8f6a78", moon: "#6a7ab4", blue: "#7a8fca" }], mortar: ["#2e2a48", { moon: "#1c2050", blue: "#212a5c" }],
  thatch: ["#b8823a", { hearth: "#8a5a40", moon: "#7a6450", blue: "#947a52" }], thatchD: ["#74492c", { hearth: "#54323a", moon: "#403450", blue: "#4e4050" }], thatchL: ["#e3b45a", { hearth: "#c07f4c", moon: "#ac9672", blue: "#ceb484" }],
  beam: "#6b4030", beamD: "#43283a", beamL: "#94603c", gap: "#0b0918", floor: ["#4d4a6c", { hearth: "#493a5c" }], floorD: "#322f50", floorL: ["#7d7290", { moon: "#6a7cba", blue: "#7f97d2" }],
  wood: "#8e5230", woodD: "#58303a", woodL: "#bf7c42", iron: "#37334c",
  pillow: ["#ecdcb8", { moon: "#b4bad6", blue: "#c9cfe2" }], pillowD: ["#b8a08c", { moon: "#6c78b0", blue: "#7f92c8" }], sheet: ["#e2cda4", { moon: "#a2a8cc", blue: "#b8bfd8" }], sheetD: ["#a98f7e", { moon: "#606ca6", blue: "#7284be" }],
  qRed: "#b03f3a", qTeal: "#2f7f7c", qGold: "#dda63e", qPlum: "#6f3a68", qCream: "#ecd6a6", qGreen: "#5e8248", stitch: "#f4e6c4",
  tub: ["#94562f", { moon: "#5e4a72" }], tubD: "#5a3134", tubL: "#c98548", hoop: "#4b475e", curtain: "#7a3444", curtainD: "#4c2036",
  water: ["#1f6470", { hearth: "#1c5a6c", moon: "#1d4a80", blue: "#24508c", bay: "#1b2866", under: "#125068" }], waterD: ["#123c4e", { hearth: "#10364c", moon: "#12305e", blue: "#16346a", bay: "#101844", under: "#0a2c44" }], waterL: ["#79c4c8", { moon: "#8fb4e8", blue: "#9cc0f0", bay: "#8f9fe0", under: "#6cc0cc" }], foam: ["#d6f0ec", { bay: "#d4dcff" }], deep: ["#0a2234", { bay: "#080c26", under: "#051a2c" }],
  sky0: "#171748", sky1: "#2c2a78", sky2: ["#553a90", { bay: "#5f3f98" }], star: "#e8e4ff", moonDisc: "#f4ecc8", cliff: ["#26264e", { bay: "#24234e" }], cliffD: "#15143a", hill: "#35306c", glitter: "#dfe2f6",
  skin: ["#efb98a", { moon: "#cfa79a", blue: "#dbb6a6", bay: "#d2aba0", under: "#86b0b8" }], skinS: ["#c27f5e", { hearth: "#b26a5c", moon: "#85627c", blue: "#906c82", bay: "#87647e", under: "#4d7f92" }], skinL: ["#fbd6a6", { moon: "#ecd6cc", blue: "#f4e2d6", bay: "#efdad0", under: "#b4dcdc" }], blush: ["#e0705a", { moon: "#b9667a", blue: "#c46e7c", bay: "#bc6878", under: "#6f8a9c" }], lip: ["#a84a3e", { moon: "#8a4458", blue: "#944a5a", bay: "#8c4658", under: "#4f5f78" }], freckle: ["#b86a40", { moon: "#94606c", blue: "#9c6670", bay: "#96626c", under: "#4f7486" }],
  hair: ["#dca04a", { hearth: "#cc8a48", moon: "#b98c54", blue: "#c89b5c", bay: "#bf9058", under: "#6f98a0" }], hairS: ["#9c622e", { moon: "#6f4c4a", blue: "#7c5448", bay: "#724e4a", under: "#3f6a7c" }], hairL: ["#f5cd78", { moon: "#e4c795", blue: "#f0d5a2", bay: "#e8cb98", under: "#a4ccd0" }], bow: "#3f78a8", gown: ["#cf8f2e", { moon: "#ad783e", blue: "#bf8842", bay: "#b27c40" }], gownS: ["#8e5a28", { moon: "#68424a", blue: "#784c40", bay: "#6a4448" }], gownL: ["#edb857", { moon: "#dcb274", blue: "#e8bf7c", bay: "#deb476" }], patch: "#7a4a34",
  dskin: ["#dd9f72", { moon: "#b98a7e", blue: "#c49686" }], dskinS: ["#a8664a", { moon: "#7a5468", blue: "#86606c" }], dhair: ["#a84e26", { moon: "#8c4434", blue: "#9a4c34" }], dhairS: ["#6c2f22", { moon: "#542c3c", blue: "#5e3038" }], dhairL: ["#d47a3c", { moon: "#c08458", blue: "#ce9460" }], jersey: ["#2d4478", { moon: "#26366e" }], jerseyS: ["#1b2850", { moon: "#18214e" }], jerseyL: ["#4d6aa6", { moon: "#5a74b8" }], knit: ["#e4d2a6", { moon: "#9aa4d0", blue: "#a8b6de" }], trouser: "#53413f", trouserS: "#33283a", boot: "#2c2236",
  mskin: ["#f0dcd0", { hearth: "#e4ccc8", moon: "#ccd0e4", blue: "#dce0ee", bay: "#d2d6e8", under: "#a8d4d8" }], mskinS: ["#b99aa6", { hearth: "#a5869c", moon: "#7c86bc", blue: "#8694c8", bay: "#808cc4", under: "#5c93a6" }], mskinL: ["#fdf0e2", { moon: "#ebf0fc", blue: "#f2f7ff", bay: "#eff3ff", under: "#d6f2f0" }], mlip: ["#a5414c", { moon: "#7e4470", blue: "#8a4c78", bay: "#844874", under: "#5a6480" }],
  mhair: ["#231a36", { moon: "#1a1a44", blue: "#1f2150", bay: "#1c1d4a", under: "#0f2c40" }], mhairS: ["#120c20", { moon: "#0f0f2e", blue: "#121436", bay: "#101132", under: "#081c2c" }], sheen: ["#5a4a7c", { moon: "#5c6cb4", blue: "#6c80c8", bay: "#6474c0", under: "#3f8094" }], dress: ["#ecdcb6", { moon: "#a6b0da", blue: "#b4c2e8", under: "#8cc4c8" }], dressS: ["#b09a90", { moon: "#6672ac", blue: "#7486c0", under: "#4c8a9c" }], dressL: "#fbf0d2", crack: ["#54445e", { moon: "#3a3f74" }], salt: "#fbf6ea", mdry: ["#c9c2cc", { moon: "#aab0d2" }], mdryS: ["#8b8298", { moon: "#6f78ac" }],
  hide: ["#6c7a90", { hearth: "#646c8a", moon: "#6b7a96", blue: "#7b8aa2", bay: "#6c7b98", under: "#2c6478" }], hideD: ["#3a4260", { hearth: "#383a5c", moon: "#2b345c", blue: "#343e60", bay: "#2b345c", under: "#143e54" }], hideL: ["#a3b2c0", { hearth: "#9aa0b4", moon: "#aebfd8", blue: "#bfcee0", bay: "#b0c0da", under: "#5c9cac" }], blotch: ["#353a56", { moon: "#262d50", blue: "#2b3252", bay: "#272e52", under: "#0f3448" }], blotchD: ["#20233c", { moon: "#161a38", blue: "#191d3a", bay: "#171b3a", under: "#092434" }], throat: ["#b9bdc0", { moon: "#bcc6d6", blue: "#ccd6e0", bay: "#bec8d8", under: "#64a0ac" }], wet: ["#e6f4ff", { hearth: "#ffd9c0", under: "#b0f0f0" }], mouthD: "#1e0916", gum: ["#7c2b40", { moon: "#5c2b5e", blue: "#663064", bay: "#5e2c60" }], tooth: ["#f2e4bc", { moon: "#d8d8e0", blue: "#e2e4ea", bay: "#dcdeea" }], toothS: ["#b8945c", { moon: "#8c86a4", blue: "#9690ac", bay: "#908aac" }], whisk: "#e8eef4", nose: "#1c1a2e", scar: ["#c98f96", { moon: "#8f8cc0", blue: "#9a98c8" }], limpet: "#c9a878", limpetD: "#7c5e54", net: "#6f5a48", weed: "#3f6440", weedL: "#7f9a4c", hole: "#07060f",
  seal: ["#4f5876", { hearth: "#454c72", bay: "#525d86", under: "#0e3a50" }], sealD: ["#262b48", { hearth: "#242846", bay: "#1f2658", under: "#062436" }], sealL: ["#8f9cba", { hearth: "#8a90b8", bay: "#9eacd4", under: "#3f8094" }],
};
const NAMES = Object.keys(MOODS);
const TABLE = Object.entries(SRC).map(([k, v]) => { const base = Array.isArray(v) ? v[0] : v, o = Array.isArray(v) ? v[1] : {}; return [k, ...NAMES.map((m, i) => o[m] || (TURN[i] ? mix(base, TURN[i][0], TURN[i][1]) : base))]; });
export const E = { ink: INK, white: "#fff6e4", iris: "#3a1f16", irisL: "#7c4a2c", eyeWhite: "#f6efe4", point: "#ffffff", flame: "#ffb43c", flameC: "#fff2bc", lamp: "#ffc05a", ember: "#ff6a2c", wax: "#f0e0ba", waxS: "#c4a67c", drop: "#a8d8f4", dropL: "#ffffff", tear: "#cfe6ff", rim: "#ffbf6a", moonRim: "#b4ccff", vig: "#0c0a20" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky0, mix(M.sky0, M.sky1, 0.5), M.sky1, mix(M.sky1, M.sky2, 0.6), M.sky2];
const L = makeLook({ name: "selkie", src, sky: skyOf, vig: 0.13 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`sk look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const level = () => [NAMES[A], NAMES[B], U];
export function mood(a = "lamp", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.selkie = { sky: skyOf(M), fog: M.sky1, fogC: M.sky2, hills: [M.hill, M.cliff], pag: [M.hill, M.cliff], moon: false, stars: false };
  return M;
}
mood();
// people colours that are not keys of M (dg forks): turned by the mood like every other colour
export function tint(hex, _where = "in", amt = 1) { if (typeof hex !== "string" || hex[0] !== "#") return hex; const f = (i) => (TURN[i] ? mix(hex, TURN[i][0], TURN[i][1] * 0.9) : hex); return mix(hex, mix(f(A), f(B), U), amt); }
export const person = (colours, where = "in", amt = 1) => Object.fromEntries(Object.entries(colours).map(([k, v]) => [k, tint(v, where, amt)]));
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `sk${p}${UID++}`;
