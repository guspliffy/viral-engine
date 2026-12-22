// The Dullahan (Ireland): THE LOOK. Director, 22 Dec 2026. key-I1 / I4 / I7 / I8 + dul-sheet are the truth; on folklore/look.mjs makeLook, same way as legend-kun-look.mjs.
// ============================== USAGE ==============================
//   import * as DU from "./legend-dul-look.mjs";   per frame: DU.resetIds(); DU.mood("room") FIRST; ... room, people, rider, props ...; one <svg viewBox="0 0 1080 1920"> with DU.defs();
//   order: room back -> people / rider -> room front -> light -> DU.grade() -> DU.vignette() -> DU.grain(seed)
//   mood(a, b = a, u = 0)   "room" (fire, lavender walls, warm) | "cold" (his green-white light is in the room) | "glass" (the fire stands still: warm but dead, blue corners) | "yard" (outside, moon) | "midnight" (last shots: warmth gone). u = way a -> b. Returns M.
//   M  colours after the last mood(), always the same object. Every set / prop / person colour comes from M or E; NO hex anywhere else.
//      room: wall wallLit wallD crack | beam beamD | door doorD doorLit iron | night night2 drop dropD (hanging beads) | wood woodD woodLit | plate platePat jug | stone stoneD stoneLit soot | fire fireD ember | floor floorLit floorD |
//            cloth clothL clothD fringe (gingham) | rush rushD (St Brigid's cross) | rug rugA rugB | bed bedD quilt quiltA | brass brassD | dial
//      yard: moonDisc cloud leaf leafD wallst wallstD (dry stone wall) thatch thatchD lime (whitewash) water waterL
//      people: skin skinS skinL blush lip freck | hairK hairKD hairKL (red) | hairT hairTD hairTL (sandy) | hairG hairGD hairGL (white) | dress dressD dressL dressPat (blue) apron apronD apronPat | shirt shirtD shirtL (nightshirt) patch |
//              grey greyD greyL (Grandma's grey dress) | coat coatD coatL (Sunday coat, wine red, only hers)
//      rider: rskin rskinS rskinL mould hollow tooth gum | rope ropeD ropeL (his hair) | rcoat rcoatD rcoatL rbtn lace laceD void (inside of the collar) | rglove rgloveD | horse horseD horseL mane maneD maneDD bridle gold goldD
//   E  constants: ink, glow (his light), glowCore, eye (his eyeball), pupil, flame, flameCore, candle, glint, iris, iris2, rim (fire, 4 px), coldRim (his light), moonRim, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE: dark plum ink, ONE outline per shape, 7-9 px at k 300, 5-6 px at k 180 (0.026 hh, min 3.5 px), swelling and thinning; inner lines half of that. Flat clean shapes with 2-3 hand-cut tones, a printed-paper grain, as in the keys.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#1a1226";
export const MOODS = { room: 0, cold: 1, glass: 2, yard: 3, midnight: 4 };
const TH = [0.2, 0.8, 0.7, 0.6, 1];
const GRADE = ["#ffffff", "#f1f6f6", "#f4f0f8", "#ffffff", "#e6e8f6"];
// key: room colour (typed off the keys); the other moods are the same paint under other light: [tint, amount] per mood, unless a row gives its own
const TINT = [null, ["#2c5a66", 0.20], ["#3a3a86", 0.20], ["#1e2670", 0.46], ["#262a72", 0.36]];
const T = (c, ...own) => [c, ...own];
const TABLE = {
  wall: T("#a07fb0"), wallLit: T("#d9a08c", "#a98fb4", "#c49296"), wallD: T("#6d5288"), crack: T("#5a4274"), beam: T("#5c3242"), beamD: T("#3a2034"),
  door: T("#2b7c86"), doorD: T("#1d5566"), doorLit: T("#48a098"), iron: T("#241c34"), night: T("#141a56", "#141a56", "#141a56", "#1a2068", "#121650"), night2: T("#26327e", "#26327e", "#26327e", "#343c92", "#222a74"), drop: T("#9cc4f4", "#b0dcf0", "#a8c8f8", "#bcd6fa", "#a8c4f8"), dropD: T("#4468b4", "#4c80a8", "#4a68b8", "#5a78c4", "#4460b0"),
  wood: T("#7e3f42"), woodD: T("#4e2638"), woodLit: T("#b4643e"), plate: T("#f0dcc0"), platePat: T("#4c6aa4"), jug: T("#d8a24a"), stone: T("#8a6078"), stoneD: T("#573a58"), stoneLit: T("#c98668"), soot: T("#2a1a2c"),
  fire: T("#ff9a2c", "#f08e34", "#ffb04c", "#d88838", "#c87c48"), fireD: T("#e85a1e", "#d0522a", "#ee7a30", "#b8502c", "#a04838"), ember: T("#ffcf6a", "#f4c070", "#ffe0a0", "#e8b868", "#d8a470"),
  floor: T("#6c4f6e"), floorLit: T("#b87a62", "#7f8e96", "#a87470"), floorD: T("#42304f"), cloth: T("#c04a5a"), clothL: T("#f0c4a4"), clothD: T("#7e2c46"), fringe: T("#f2d8b4"), rush: T("#d08e3a"), rushD: T("#8c5428"),
  rug: T("#c4703a"), rugA: T("#8e3558"), rugB: T("#2b6a80"), bed: T("#8a4a3e"), bedD: T("#52293a"), quilt: T("#4a6a9a"), quiltA: T("#e4b064"), brass: T("#e0a040"), brassD: T("#8c5a2c"), dial: T("#f4e2bc"),
  moonDisc: T("#eef2d6", "#eef2d6", "#eef2d6", "#eef4da", "#e4ead8"), cloud: T("#3a3a80", "#3a3a80", "#3a3a80", "#444a9c", "#30327a"), leaf: T("#2c6a5c"), leafD: T("#1c4048"), wallst: T("#7a6e8c"), wallstD: T("#463e60"), thatch: T("#b08a50"), thatchD: T("#6c4c3c"), lime: T("#d0bcc0"), water: T("#2a3070"), waterL: T("#7088cc"),
  skin: T("#f7bd8e", "#e2bc9a", "#eeb48e", "#d4b0b0", "#ccaaa8"), skinS: T("#d98c66", "#a88c8c", "#c8826c", "#9c7896", "#94789a"), skinL: T("#ffd6a8", "#e4ecc4", "#ffd2a4", "#e6d8d4", "#dcdcc8"), blush: T("#ee8a66", "#cf8878", "#e08468", "#b87c90", "#a87890"), lip: T("#a83e40", "#93434c", "#a03e46", "#80405c", "#7a4060"), freck: T("#c86a42", "#a86a54", "#bc6446", "#94607a", "#8c5c70"),
  hairK: T("#a8472a", "#94493a", "#a0452e", "#7c4048", "#74404c"), hairKD: T("#6b2a20", "#582c30", "#642826", "#48283e", "#44263e"), hairKL: T("#d8743a", "#b87e5c", "#d0703e", "#a4666a", "#946a72"), hairT: T("#d29a48", "#b89a66", "#c8924e", "#9c8478", "#947e7c"), hairTD: T("#8e5e30"), hairTL: T("#f2c878", "#dcd8a0", "#ecc07c", "#ccb8a8", "#c0b4a4"),
  hairG: T("#efe6d8", "#dce6d8", "#ece0d4", "#d2d2e4", "#ccd0dc"), hairGD: T("#a89cb0"), hairGL: T("#fffaf0", "#f0fae8", "#fff6e8", "#eef0fa", "#e8eeec"),
  dress: T("#46689e"), dressD: T("#2a3f70"), dressL: T("#7096c4", "#84b0b4", "#7490c4"), dressPat: T("#e0a848"), apron: T("#f4e2c2", "#dce4c8", "#ecd8c0", "#c8c4d4", "#c4c4cc"), apronD: T("#bfa49c"), apronPat: T("#3f6aa0"), shirt: T("#f0dcba", "#d8e0c4", "#e8d2b8", "#c4c0d0", "#bcbcc8"), shirtD: T("#b8988e"), shirtL: T("#fff2d6", "#eaf6d8", "#fff0d4", "#e2e2ec", "#dce2dc"), patch: T("#7c9ab4"),
  grey: T("#7e7c96"), greyD: T("#4e4a68"), greyL: T("#aca8bc"), coat: T("#a42c42", "#94304a", "#a02a42", "#8a2a56", "#7c2a50"), coatD: T("#661a34", "#5a1e3a", "#621a36", "#501c44", "#481c42"), coatL: T("#d04c54", "#b86a6a", "#cc4a56", "#b04c78", "#a0506c"),
  rskin: T("#b4c698", "#bccea0", "#b4c89c", "#b0c6a4", "#aac4a4"), rskinS: T("#7c9480", "#80987f", "#7a9484", "#74908c", "#6e8a88"), rskinL: T("#dceabc", "#e2f0c4", "#dceac0", "#d6eac8", "#d2eac8"), mould: T("#6c8a9c", "#6c8a9c", "#6c8a9c", "#6484a0", "#6484a0"), hollow: T("#1c2030", "#1a2030", "#1a1e30", "#161a34", "#161a34"), tooth: T("#efe2a4", "#f0e6ac", "#efe2a4", "#e6deac", "#e6deac"), gum: T("#141422", "#141422", "#141422", "#10122a", "#10122a"),
  rope: T("#e6c274", "#dcc47c", "#e4c076", "#d4bc84", "#ccb886"), ropeD: T("#a4803e", "#8e8450", "#a07c44", "#8a7858", "#84765c"), ropeL: T("#fbe6a4", "#f4eeac", "#f8e4a6", "#eee4b4", "#e8e4b8"),
  rcoat: T("#1f3a3a", "#1f3c3c", "#1f383e", "#1e3448", "#1c3044"), rcoatD: T("#101c26", "#101e26", "#101a28", "#101830", "#0e162e"), rcoatL: T("#3e6a62", "#4a7c6e", "#3e6a68", "#446c80", "#406478"), rbtn: T("#b8863a", "#a88c4c", "#b48440", "#988058", "#907a5a"), lace: T("#a89cac", "#a4aeae", "#a49ab0", "#949cc0", "#8c94b8"), laceD: T("#6c5e7a", "#667078", "#685c80", "#5c6090", "#565a88"), void: T("#07070f", "#07070f", "#07070f", "#06060f", "#06060f"),
  rglove: T("#e6dcb8", "#dee4bc", "#e4dab8", "#d0d2c4", "#c8ccc0"), rgloveD: T("#a89a88", "#98a48c", "#a4988c", "#8c90a0", "#848aa0"),
  horse: T("#171a2c", "#171a2c", "#171a2c", "#171a34", "#151830"), horseD: T("#0c0e1c", "#0c0e1c", "#0c0e1c", "#0c0e22", "#0b0d20"), horseL: T("#4a64a8", "#4a64a8", "#4a64a8", "#5672b8", "#4a62a4"), mane: T("#32406e", "#32406e", "#32406e", "#3c4e88", "#34447a"), maneD: T("#1e2648", "#1e2648", "#1e2648", "#243058", "#1e2850"), maneDD: T("#141a34", "#141a34", "#141a34", "#18203e", "#141a38"), bridle: T("#6a4028", "#6a4028", "#6a4028", "#5c3c3c", "#54363c"), gold: T("#c88c34", "#c88c34", "#c88c34", "#ac8450", "#9c7850"), goldD: T("#7c5428", "#7c5428", "#7c5428", "#6c5038", "#624838"),
};
const ROWS = Object.entries(TABLE).map(([k, r]) => [k, ...Array.from({ length: 5 }, (_, i) => r[i] ?? (TINT[i] ? mix(r[0], TINT[i][0], TINT[i][1]) : r[0]))]);
export const E = { ink: INK, glow: "#c4ecd0", glowCore: "#ecffe0", eye: "#f6f4d2", pupil: "#0c0c14", flame: "#ffb43c", flameCore: "#fff0b4", candle: "#f6ead0", glint: "#ffffff", iris: "#4a2c22", iris2: "#3c5a78", rim: "#ffb45c", coldRim: "#d2f4c8", moonRim: "#b4ccff", vig: "#120e26" };
const src = { ...BASE_SRC };
for (const [k, a, b] of ROWS) src[k] = [a, a, b];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.night, M.night, mix(M.night, M.night2, 0.5), M.night2, M.night2];
const L = makeLook({ name: "dullahan", src, sky: skyOf, vig: 0.14 });
const TKEYS = new Set(ROWS.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`dul look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "room", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of ROWS) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.dullahan = { sky: skyOf(M), fog: M.night2, fogC: M.night2, hills: [M.leafD, M.night], pag: [M.leafD, M.night], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `du${p}${UID++}`;
