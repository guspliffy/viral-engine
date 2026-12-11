// Painted Skin (China, legend): THE LOOK (builder A, 11 Dec 2026). The La Lechuza way on folklore/look.mjs makeLook, as legend-kuchi-look.mjs:
// the palette is DATA (explicit [relief, calm, threat] stops, DESIGN-SETS section 4), mood(threat) first in every frame, grade = Lechuza's. Never imports another legend look.
// ============================== USAGE ==============================
//   import * as PK from "./legend-pskin-look.mjs";   per frame: PK.resetIds(); PK.mood(th, dawn) FIRST; ... set, people, props ...;
//   then in ONE <svg> with PK.defs():  back -> people -> front -> light (screen) -> PK.grade() -> PK.vignette() -> PK.grain(seed)
//   Per shot: PK.mood(PK.SHOT_TH[n], PK.shotDawn(n)). Shot 44 + 42 black frames: the board draws the black itself (the only near-black frame, 0.8 s).
// EXPORTS
//   M            colours after the last mood(); same object always. Every set / prop / person colour comes from here (or E), no hex elsewhere.
//   mood(th, dawn = 0)   th -1 (relief, lamp gold) .. 0 calm (moon indigo) .. 1 (threat, violet-black), clamped; dawn 0..1 mixes every key toward the DAWN grey-rose table
//                        (shots 34-38 grey-before-dawn market = SHOT_DAWN .7, shot 41 = 1). Returns M; also sets PAL.pskin (sky gradient for defs()).
//   threat() / dawnAmt()   the threat / dawn of the last mood().
//   STATE        { RELIEF -.3, CALM 0, LATE .6, DEMON .9, DAWN_MARKET .6, DAWN_ROOM -.3 } default threat per light state, plus S01..S44 = SHOT_TH.
//   SHOT_TH      { 1..44 } threat per shot from STORY.md's T column: T5 .9, T4 .6, T3 .3, T2 -.3.   shotThreat(n) = SHOT_TH[n].
//   SHOT_DAWN    { 34..38: .7, 41: 1 }   shotDawn(n) -> 0 for every other shot.
//   E            constant emissive / light / shadow colours, never mood-blended: candle candlePool lamp lampPool lantern lanternPool moon doorGlow
//                demonGreen demonRim shadowPaper shadowGround heartGlow, plus vig, ink. (Warm sources: candle S1, lamp S3, lanterns S2. Cool: moon.)
//   defs()       base defs + the pskin sky gradient + vignette gradient (stop colour E.vig, max opacity .15).
//   grade()      Lechuza grade: cold multiply (white -> GRADE.cold by threat above .02) / warm screen (GRADE.warm, .2 x -threat below -.02); "" near 0.
//   vignette()   the vignette rect.   grain(seed, a = .04)   1-2 px paper dots.
//   ink(d, w, seed, k, col = INK)   swelling ink line.   lightBlobs(x, y, radii, col, alphas, seed, squash)  painted light, screen blend.
//   wob patches dabs blades smoothPath taperPts taper paint compact n lerp clamp hash mix W H INK   the folklore painterly marks, as is.
//   resetIds() / uid(prefix)   per-frame id counter ("ps<prefix><n>") for clipPaths.
//   keys         every palette key name.   lum(hex) -> 0..1 relative luma (for the luminance check).
// KEYS (after mood(); each non-sky key X also has XT = mix(X, tone, .28) and XL = mix(X, INK, .65)):
//   sky0 sky1 sky2 mist              the night sky, dawn band, the mist band of the lane at dawn
//   S1  tile plaster earth earthLit jar plum   (grey roof tile, white moon-gate wall, packed earth, earth under the moon, glazed jars, bare plum tree)
//       iwall wood floor   (study interior: 4 stops [relief, calm, half (th .5), threat]; candle keeps it warm, so threat stays mid-warm)
//       lattice (dark window wood)  lacquer (low table)  paper (window paper from outside / inside)  mat  shelf  scroll (rolled landscape paper)
//   S2  shutter lane laneLit cloth cloud (stall cloth + its plain cloud print)  charm (red charm paper)  heap basket templeIn (dark temple inside)  templeWall  bell
//   S3  door doorFrame (paper door + its wood)  curtain quilt bedWood screen (tall paper screen)  dresser bronze bronzeHi powder comb  bwall bfloor  (bedroom wall + floor)
//   plus the folklore BASE_SRC keys (skin, hair, cloth1.., eye ...) so stock people need no new words.
// Luminance (palette estimate, exported lumaCheck(th, dawn)): see the report; night frames lit by candle / lamp / moon pools sit at 22 %+.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, INK, W, H, n, lerp, hash, mix, stops, blend } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));

// ---- PALETTE DATA: the only place for hex colours.
const TONE = "#1a1a48";
const GRADE = { cold: "#b8d8f0", warm: "#ff8a22", warmAmt: 0.2 };
// [key, relief, calm, threat]  or [key, relief, calm, half (th .5), threat]
const TABLE = [
  ["sky0", "#6a4a62", "#2c3274", "#1c1c52"], ["sky1", "#b07060", "#3e4c92", "#292a78"], ["sky2", "#f0a878", "#6a7ab4", "#4c4e98"], ["mist", "#f0ddc8", "#8c98c8", "#6c72aa"],
  // S1 outside
  ["tile", "#6a5c5a", "#3e4678", "#2c2e64"], ["plaster", "#eddcc0", "#7078ae", "#545894"], ["earth", "#8a6a50", "#40467a", "#2c2c66"], ["earthLit", "#d0a870", "#7482b4", "#585ca0"],
  ["jar", "#4e8070", "#34507a", "#2a4670"], ["plum", "#4e3c3c", "#26305c", "#1a1e4c"],
  // S1 inside (candle room)
  ["iwall", "#d8a068", "#b07a58", "#b05a2e", "#bc5c2c"], ["wood", "#7a4a32", "#68443c", "#74442e", "#7a4430"], ["floor", "#9a6a46", "#7a5848", "#c47630", "#d47a30"],
  // S1 study, warm at every threat (B2 fix, 11 Dec): table wood, floor mat, back-wall paper, bamboo blind; the paper-window colours are constants in E (the candle lights it from inside)
  ["twood", "#7a3a2a", "#6a3a30", "#7a3a24", "#8a3c24"], ["smat", "#bc9a5c", "#a88450", "#98743e", "#8a683a"], ["sscroll", "#e0cc9c", "#d8b27a", "#c89c62", "#b88c52"], ["bamboo", "#d8b878", "#c8a868", "#b89858", "#a88848"],
  ["brass", "#c8984a", "#c0904a", "#b88848", "#b08044"], ["dish", "#e6dcc8", "#dcd0bc", "#d0c4b0", "#c8bca8"],
  ["lattice", "#4a2e22", "#2e2a50", "#201e4a"], ["lacquer", "#6a2e26", "#4a2c3e", "#2e2252"], ["paper", "#f3e3c0", "#b8c4ea", "#8c96c8"],
  ["mat", "#bc9a5c", "#7a6a70", "#52507c"], ["shelf", "#5a3a2a", "#3a3250", "#262458"], ["scroll", "#e0cc9c", "#9a9ab8", "#6e72a4"],
  // S2 lane
  ["shutter", "#6c4a38", "#3a4072", "#2a2c64"], ["lane", "#7c6252", "#424878", "#2e3068"], ["laneLit", "#e0a468", "#c8946c", "#b88858"],
  ["cloth", "#cdb994", "#8088b4", "#5c60a0"], ["cloud", "#a6926c", "#666e9c", "#484c88"], ["charm", "#c0402e", "#a43e50", "#8a3458"],
  ["heap", "#6c5a4a", "#383e68", "#292b5c"], ["basket", "#a48458", "#5c628c", "#40427a"], ["templeIn", "#2c1c1c", "#161838", "#0e0e2c"],
  ["templeWall", "#b08a6a", "#5a6498", "#444880"], ["bell", "#b8884a", "#7c7ca8", "#58589a"],
  // S3 bedroom
  ["door", "#f0dcb4", "#a4b4e4", "#7c88c4"], ["doorFrame", "#6a4430", "#3c3a62", "#2a2a5a"], ["curtain", "#3e2c3c", "#2c2c56", "#1e1e4c"],
  ["quilt", "#b0604c", "#665e92", "#484880"], ["bedWood", "#5a3a2c", "#3a3658", "#282860"], ["screen", "#f0dcb0", "#a0aedc", "#7882bc"],
  ["dresser", "#5e3a2e", "#3c3656", "#292862"], ["bronze", "#c0904e", "#8284ac", "#60609c"], ["bronzeHi", "#e8c078", "#b4b8d8", "#8c90c0"],
  ["powder", "#ecd8c8", "#a8b0d8", "#7c84bc"], ["comb", "#6a4a3a", "#44406a", "#2e2e60"],
  ["bwall", "#d8b088", "#6a72a8", "#4c5090"], ["bfloor", "#8a6246", "#464a7c", "#2e3068"],
];
// the grey-before-dawn / dawn table: every key it names mixes toward it by `dawn` (grey-rose #c9a8a6 through the paper)
const DAWN = {
  sky0: "#8c8ca4", sky1: "#b49ca8", sky2: "#dcb8b0", mist: "#d8c4c4", tile: "#7c7488", plaster: "#c4aab0", earth: "#84727a", earthLit: "#a8909a",
  lane: "#7c7480", laneLit: "#a89096", shutter: "#6a5c68", heap: "#6c6272", basket: "#8a7a80", cloth: "#bca8a8", cloud: "#947e84", templeWall: "#a08a94", templeIn: "#2a2230",
  paper: "#c9a8a6", door: "#d0b0aa", screen: "#d4b4ae", bwall: "#bc9a9a", bfloor: "#8a7078", iwall: "#c4a0a0", quilt: "#a8707a", bedWood: "#6a5058", curtain: "#4c3c48",
  charm: "#a8505a", jar: "#6a8078", plum: "#5a4a58", wood: "#6a5058", floor: "#8a7078", doorFrame: "#6a5058",
};
export const E = {
  candle: "#ffc46b", candlePool: "#ffb050", lamp: "#ffc46b", lampPool: "#ffae4a", lantern: "#ff7a4a", lanternPool: "#ff9a58", moon: "#e8efff", doorGlow: "#bcd8ff",
  // study (B2 fix): constants, never mood-blended (candle-lit paper window, torn flaps, lantern, blossom, peony, vase)
  paperGlow: "#ff9c34", paperGlowL: "#ee8628", paperGlowH: "#ffbe50", paperUnder: "#ffc890", paperUnderL: "#f0985a", moonCream: "#f2eeb4", petal: "#c8563e", lanternRed: "#e0564a", lanternGold: "#e8b04a",
  blossom: "#fbeaea", blossomPink: "#e88aa0", peony: "#d84a6a", peonyL: "#a8304e", leaf: "#2f7a66", leafL: "#1e5a52", branch: "#3e2a3e", porcelain: "#e6eef6", porcelainBlue: "#3a5ca8",
  demonGreen: "#4f7f52", demonRim: "#a8e8b4", shadowPaper: "#26244a", shadowGround: "#151338", heartGlow: "#ff4a3a", vig: "#12102e", ink: INK,
};
const NO_DERIVE = /^sky|^mist$/;
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) {
  src[k] = v;
  if (!NO_DERIVE.test(k)) { src[k + "T"] = v.map((c) => mix(c, TONE, 0.28)); src[k + "L"] = v.map((c) => mix(c, INK, 0.65)); }
}
src.vig = E.vig; src.ink = INK;
const DAWN_ALL = { ...DAWN };
for (const k in DAWN) if (!NO_DERIVE.test(k)) { DAWN_ALL[k + "T"] = mix(DAWN[k], TONE, 0.28); DAWN_ALL[k + "L"] = mix(DAWN[k], INK, 0.65); }

// ---- the view threat of each shot (STORY.md shot table, T column: T5 .9, T4 .6, T3 .3, T2 -.3)
const TV = { 5: 0.9, 4: 0.6, 3: 0.3, 2: -0.3 };
const T_COL = [5, 5, 5, 5, 5, 4, 4, 4, 5, 4, 4, 4, 5, 5, 2, 5, 5, 5, 5, 5, 4, 4, 4, 4, 5, 5, 5, 5, 5, 4, 3, 4, 4, 4, 4, 5, 5, 4, 4, 4, 2, 4, 5, 5];
export const SHOT_TH = {}; T_COL.forEach((t, i) => { SHOT_TH[i + 1] = TV[t]; });
export const SHOT_DAWN = { 34: 0.7, 35: 0.7, 36: 0.7, 37: 0.7, 38: 0.7, 41: 1 };
export const shotThreat = (num) => SHOT_TH[num];
export const shotDawn = (num) => SHOT_DAWN[num] ?? 0;
const state = { RELIEF: -0.3, CALM: 0, LATE: 0.6, DEMON: 0.9, DAWN_MARKET: 0.6, DAWN_ROOM: -0.3 };
for (const k in SHOT_TH) state["S" + String(k).padStart(2, "0")] = SHOT_TH[k];

const skyOf = (M) => [M.sky0, mix(M.sky0, M.sky1, 0.5), M.sky1, mix(M.sky1, M.sky2, 0.6), M.sky2];
const L = makeLook({
  name: "pskin", src, state,
  sky: skyOf, pal: (M) => ({ fog: M.tile, fogC: M.sky2, hills: [M.tile, M.tile], pag: [M.tile, M.tile] }),
  grade: { cold: GRADE.cold, coldAmt: 1, warm: GRADE.warm, warmAmt: GRADE.warmAmt }, vig: 0.15,
});

const MOODS = {}; for (const k in src) MOODS[k] = stops(src[k]);
export const M = {}; let TH = 0, DW = 0;
export function mood(th = 0, dawn = 0) {
  TH = clamp(th, -1, 1); DW = clamp(dawn);
  for (const k in MOODS) M[k] = blend(MOODS[k], TH);
  if (DW > 0) for (const k in DAWN_ALL) M[k] = mix(M[k], DAWN_ALL[k], DW);
  PAL.pskin = { sky: skyOf(M), fog: M.tile, fogC: M.sky2, hills: [M.tile, M.tile], pag: [M.tile, M.tile], moon: false, stars: false };
  return M;
}
mood(0);
export const threat = () => TH, dawnAmt = () => DW, STATE = L.STATE, defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export function grade() {
  if (TH > 0.02) return `<rect width="${W}" height="${H}" fill="${mix("#ffffff", GRADE.cold, Math.min(1, TH))}" style="mix-blend-mode:multiply"/>`;
  if (TH < -0.02) return `<rect width="${W}" height="${H}" fill="${GRADE.warm}" opacity="${n(-TH * GRADE.warmAmt)}" style="mix-blend-mode:screen"/>`;
  return "";
}
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { INK, W, H, n, lerp, clamp, hash, mix };

let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `ps${p}${UID++}`;

// relative luma 0..1 of a hex (Rec. 709 on sRGB bytes; the palette check, not a render measurement)
export const lum = (hex) => { const v = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
// palette-level estimate of a night frame's mean luma at threat th (and dawn): weights = { key: area share }; the cold grade multiply is applied per channel.
export function lumaCheck(th, weights, dawn = 0) {
  mood(th, dawn);
  const g = th > 0.02 ? mix("#ffffff", GRADE.cold, Math.min(1, th)) : "#ffffff", gc = [1, 3, 5].map((i) => parseInt(g.slice(i, i + 2), 16) / 255);
  let s = 0, w = 0;
  for (const k in weights) { const c = [1, 3, 5].map((i, j) => parseInt(M[k].slice(i, i + 2), 16) / 255 * gc[j]); s += weights[k] * (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]); w += weights[k]; }
  return s / w;
}
