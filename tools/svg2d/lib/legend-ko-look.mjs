// The coin game (Kokkuri-san, Japan): THE LOOK. Director, 25 Dec 2026. Truth = design/ref/*.jpg + DESIGN.md; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as KL from "./legend-ko-look.mjs";   per frame: KL.resetIds(); KL.mood("gold") FIRST; ... draw ...; one <svg viewBox="0 0 1080 1920"> with KL.defs(); then KL.grade() + KL.vignette() + KL.grain(seed)
//   mood(a, b = a, u = 0)   "gold" (candle high: warm faces, blue-black room; 1-10, 14-19) | "cold" (the anger, the ear, the shove: candle low, everything a step bluer; 11-13, 20-26) | "moon" (28 on: candle out, ice blue moonlight from the smoke hole).
//                           u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      room: wall wallL wallD | beam beamL beamD (dark timber) | pane paneL paneD (paper of the sliding doors, night light behind it) lat latD (lattice) | tat tatL tatD tatE (cloth edge of the mats) | plank plankL plankD (ceiling) | sky skyL (seen in the smoke hole)
//            bed bedL bedD bedP (folded bedding, its pattern) | chest chestL chestD iron ironL | scroll scrollD
//      table: tab tabL tabD tabE (its rim) | paper paperL paperD word (brush ink) gate (red shrine gate) | coin coinL coinD coinE (edge) | dish dishL dishD | can canL canD (candle) wax waxL waxD (molten, then cooled)
//      Mio: mskin mskinS mskinL mblush mlip mhair mhairS mhairL clip clipS | pyj pyjS pyjL rab (white rabbits) rabS pipe (piping)
//      Yui: yskin yskinS yskinL yblush ylip yhair yhairS yhairL tie tieS | card cardS cardL cardD (orange cardigan, D = knit lines) gown gownS gownL
//      both: white lash
//      Yui after: dskin dskinS dskinD dskinL dbone (light on a vertebra) dlip
//      creature: bone boneL boneS boneD boneC (cracks) | gum gumD tooth toothS tongue | fur furL furD furW (wet strand light) earIn | claw clawL clawD (the black fingers) | rag ragS ragD (torn red sleeve) ghand ghandS ghandL (small grey hand)
//            things knotted into the fur: rib ribS (faded pink) rib2 rib2S (faded blue) plast plastS (plaster) pin pinS (hair clips) badge badgeS badgeT (old faded cloth badges + their ink) | new newS newT (the ONE clean badge "Yui": white cloth, black ink)
//   E  constants: ink, hole (black of eye holes, mouths, deep dark), light (the tiny pale light in its eyes), lightL, iris pupil (Mio, brown) irisY (Yui, light grey brown), rim (ice blue, on the creature ALWAYS), rimWarm, flame flameL flameC, pool (candle pool), moon, moonL, tear, spit, glint, smoke, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: orange = only Yui (cardigan, braid tie). Green = only Mio. Red is small: the shrine gate, the torn sleeve. The clean white badge is the whitest cloth in the picture. No blood.
// LINE RULE: one dark ink round every shape, 0.02 of the head's height wide (7-10 px at k 440, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for light.
// LIGHT: from BELOW and the front (candle on the table), so shadows lie on foreheads, over the eyes, on the upper side of arms; the ice-blue rim comes from above. moon: straight from above.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#100d16";
export const MOODS = { gold: 0, cold: 1, moon: 2 };
const TH = [0.6, 0.85, 0.9], GRADE = ["#fffaf0", "#ffffff", "#ffffff"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const ROOM = { wall: "#40566e", wallL: "#5e7890", wallD: "#26364a", beam: "#5a4238", beamL: "#84604a", beamD: "#33262a", pane: "#7088a4", paneL: "#94acc4", paneD: "#4a6080", lat: "#4c3830", latD: "#2e2428", tat: "#8c8a56", tatL: "#b0aa6c", tatD: "#5c6048", tatE: "#3a4438", plank: "#4a3c3a", plankL: "#6c5648", plankD: "#2a242c", sky: "#1a2850", skyL: "#4a6ca8",
  bed: "#8c94b0", bedL: "#b8bccc", bedD: "#5a607c", bedP: "#4c5c90", chest: "#7a4c34", chestL: "#a87048", chestD: "#4a2e28", iron: "#3a3c44", ironL: "#747c88", scroll: "#c4b48c", scrollD: "#8a7c64" };
const TABLE = { tab: "#a4683c", tabL: "#d49450", tabD: "#6c4030", tabE: "#4a2c26", paper: "#ecdcb4", paperL: "#fff4d4", paperD: "#b49c78", word: "#1a1618", gate: "#c43a2c", coin: "#a8763c", coinL: "#e8b85c", coinD: "#64432a", coinE: "#805630", dish: "#8c8070", dishL: "#c4b494", dishD: "#544c48", can: "#f0dcb0", canL: "#fff6d8", canD: "#b48c5c", wax: "#f4e2b8", waxL: "#fffbe8", waxD: "#bc9864" };
const GIRLS = { mskin: "#eeb484", mskinS: "#a86c54", mskinL: "#ffdcac", mblush: "#dc7c5c", mlip: "#a44c40", mhair: "#262434", mhairS: "#14121c", mhairL: "#5c6484", clip: "#f4c838", clipS: "#b08020", pyj: "#4c8460", pyjS: "#2c5444", pyjL: "#7cb07c", rab: "#f0ecd8", rabS: "#a8b09c", pipe: "#f4ecd8",
  yskin: "#eab48c", yskinS: "#9c6858", yskinL: "#ffdcb4", yblush: "#cc7460", ylip: "#a05048", yhair: "#221e2c", yhairS: "#120f18", yhairL: "#565c7c", tie: "#e87828", tieS: "#a04c1c", card: "#dc6c28", cardS: "#8c3e24", cardL: "#f89c48", cardD: "#a84c20", gown: "#ece0cc", gownS: "#a4988c", gownL: "#fff8e4", white: "#fbf6ea", lash: "#14101a" };
const DEAD = { dskin: "#a4b0bc", dskinS: "#606c84", dskinD: "#38425c", dskinL: "#dce8ee", dbone: "#f0f6f4", dlip: "#5c586c" };
const BEAST = { bone: "#b8a88c", boneL: "#e8dcbc", boneS: "#766a5e", boneD: "#443c3e", boneC: "#2a2428", gum: "#7c3c38", gumD: "#44222a", tooth: "#e8d8a8", toothS: "#a08858", tongue: "#64404c", fur: "#3c404c", furL: "#6c7688", furD: "#1c1e28", furW: "#a4b8cc", earIn: "#6c484c", claw: "#22222a", clawL: "#6c7c90", clawD: "#0e0e14", rag: "#9c3230", ragS: "#5c2028", ragD: "#381820", ghand: "#8c949c", ghandS: "#545c6c", ghandL: "#c0c8cc",
  rib: "#b87c80", ribS: "#74505c", rib2: "#6c84a0", rib2S: "#445468", plast: "#c4a07c", plastS: "#846850", pin: "#b4985c", pinS: "#6c5c40", badge: "#a89c84", badgeS: "#6c6660", badgeT: "#4a4444", new: "#fcf8ee", newS: "#b4b8bc", newT: "#121016" };
//             gold                      cold                      moon
const T_ROOM = [["#a8a8b8", "#101830", .12], ["#8490b4", "#0c1634", .2], ["#90a8dc", "#142a5c", .2]];
const T_TABLE = [["#ffffff", "#ffc060", .04], ["#dcc8c0", "#28284c", .08], ["#7890c0", "#18306c", .22]];
const T_GIRLS = [["#ffffff", "#ffb458", .04], ["#dcd0d8", "#28305c", .08], ["#90a8dc", "#1c3878", .16]];
const T_DEAD = [["#ffffff", "#ffffff", 0], ["#e0e8f8", "#1c2c58", .06], ["#d8e4fc", "#1c3878", .06]];
const T_BEAST = [["#f8ecdc", "#101830", .04], ["#d0d8ec", "#0c1838", .1], ["#a8bce8", "#142c64", .16]];
const TAB = [];
for (const [G, T] of [[ROOM, T_ROOM], [TABLE, T_TABLE], [GIRLS, T_GIRLS], [DEAD, T_DEAD], [BEAST, T_BEAST]]) for (const [k, v] of Object.entries(G)) TAB.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
// colours a mood must not turn: orange stays Yui's, green stays Mio's, the clean badge stays white, the words stay readable
const FIX = { card: { cold: "#c8602c", moon: "#a85a3c" }, cardL: { cold: "#e48c4c", moon: "#d88c64" }, cardS: { moon: "#5c3440" }, tie: { cold: "#d86c28", moon: "#c4683c" }, pyj: { moon: "#34685c" }, pyjL: { moon: "#64a48c" }, rab: { moon: "#c0d4e8" }, new: { cold: "#f0f0ec", moon: "#e8f0fa" }, mskin: { moon: "#a0a4c4" }, mskinL: { moon: "#d0dcf4" }, mskinS: { moon: "#5c6490" }, paper: { moon: "#a4b8d8" }, paperL: { moon: "#d4e4fa" }, paperD: { moon: "#5c7098" }, tab: { moon: "#66607c" }, tabL: { moon: "#948cb0" }, tabD: { moon: "#3a3854" }, coin: { moon: "#8c8890" }, coinL: { moon: "#d0d0d4" }, coinD: { moon: "#4c4a5c" }, fur: { moon: "#262e48" }, furL: { moon: "#54709c" }, clip: { moon: "#c4bc78" }, gate: { cold: "#b43830", moon: "#943044" } };
for (const r of TAB) if (FIX[r[0]]) for (const [m, v] of Object.entries(FIX[r[0]])) r[1 + MOODS[m]] = v;
export const E = { ink: INK, hole: "#07060b", light: "#eaf4ff", lightL: "#ffffff", iris: "#4a2c20", pupil: "#0a080c", irisY: "#8c7c68", rim: "#8cc8f4", rimWarm: "#ffc070", flame: "#ff9c30", flameL: "#ffdc6c", flameC: "#fffbe0", pool: "#ffa040", moon: "#9cc8ff", moonL: "#dcf0ff", tear: "#d8ecff", spit: "#dcecf4", glint: "#fffdf4", smoke: "#a4b4cc", vig: "#080a16" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TAB) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.skyL, 0.4), mix(M.sky, M.skyL, 0.7), M.skyL];
const L = makeLook({ name: "kokkuri", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TAB.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`kokkuri look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "gold", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TAB) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.kokkuri = { sky: skyOf(M), fog: M.skyL, fogC: M.skyL, hills: [M.wallD, M.sky], pag: [M.wallD, M.sky], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `ko${p}${UID++}`;
