// Jorogumo (Japan 1970s, legend): THE LOOK for act 1 + 2 (the waterfall pool: dusk gold, violet threat, grey dawn). Builder W1, 11 Dec 2026.
// The La Lechuza way on folklore/look.mjs makeLook (same shape as legend-kuchi-look.mjs): the palette is DATA, mood first in every frame, grade = Lechuza's.
// Act 3 (the home at night) is NOT here: it uses legend-kuchi-look.mjs. Never imports another legend look.
// ============================== USAGE ==============================
//   import * as LJ from "./legend-joro-look.mjs";     per frame: LJ.resetIds(); LJ.mood(th, dawn) FIRST; ... set, people, props ...;
//   then in ONE <svg> with LJ.defs():  back -> people -> front -> light (screen) -> LJ.grade() -> LJ.vignette() -> LJ.grain(seed)
// EXPORTS
//   M              colours after the last mood(); the same object always. Every set / prop / person colour comes from here (or E), no hex elsewhere.
//   mood(th = 0, dawn = 0)   th 0 (dusk gold, calm) .. 1 (violet threat) ; dawn 0 (dusk) .. 1 (grey dawn: no sun, cold teal). Clamped. Returns M; sets PAL.joro (sky gradient for defs()).
//                  Each palette key has 4 stops [dusk, violet, dawn, dawnThreat]: key = mix(mix(dusk, violet, th), mix(dawn, dawnThreat, th), dawn).
//   threat() / dawnOf()   the th / dawn of the last mood().
//   MOOD           named presets { dusk: [0, 0], gold: [0.15, 0] (gold returns weakly, shot 10), violet: [0.85, 0], peak: [1, 0], dawn: [0.2, 1], rise: [0.45, 1] } -> LJ.moodOf("violet") = mood(...MOOD.violet).
//   SHOT_MOOD      { 1..17: [th, dawn] } the mood of each v2 shot (STORY.md): 1-6 dusk .1-.5, 7-9 violet .6-.9 (1 at the stump rip), 10 gold .15, 11 .5, 12 .35, 13 dawn 0.1, 14 dawn .45, 15 .3, 16 .6, 17 .5.
//   shotMood(n)    mood(...SHOT_MOOD[n]).
//   E              constant light / shadow colours, never mood-blended: sun (#ffcf8a), glint, thread (#f4f6ff, the brightest thin thing), ink, vig.
//   defs() grade() vignette() grain(seed, a = .04)   as the other legend looks: grade = cold multiply (white -> GRADE.cold by th) above th .02; dawn adds a grey-rose multiply.
//   ink lightBlobs wob patches dabs blades smoothPath taperPts taper paint compact n lerp clamp hash mix W H INK  the folklore painterly marks, as is.
//   resetIds() / uid(prefix)   per-frame id counter ("jo<prefix><n>") for clipPaths.   keys = every palette key name.
// KEYS (after mood()): sky0 sky1 sky2 ridge | cliff cliffLit(dusk #f2b25c) cliffRock(#8a7458 dusk, the warm rock under the lit face) cliffDark gapHollow(#1a1f2a, the wet hollow in the gap) lichen leaf(floating leaves) moss mossLit rock rockLit rockDark stump stumpTop soil hole |
//   fallW fallM fallD foam foamD spray mist | poolDeep poolMid poolPale poolFar reflect glint | trunk trunkLit needle needleLit fern fernLit berry | gold (her kimono) kimBlack + the folklore BASE_SRC keys (people).
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, INK, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));

// ---- PALETTE DATA: the only place for hex colours.     [key, dusk, violet, dawn, dawnThreat]
const GRADE = { cold: "#b8b2ee", dawn: "#e8e2e8" };
const TABLE = [
  ["sky0", "#3a2060", "#171530", "#a48e9a", "#6e6280"], ["sky1", "#8a3a7a", "#2c2060", "#b9a0a6", "#8a7a8e"], ["sky2", "#ffa860", "#4a3a86", "#c9a8a6", "#a08a98"],
  ["ridge", "#5a4a8a", "#2a2455", "#9a8ca4", "#6e6684"],
  ["cliff", "#4a3a5a", "#2a2450", "#4a4a62", "#323a56"], ["cliffLit", "#f2b25c", "#8a5a98", "#8a8aa0", "#5a6684"], ["cliffRock", "#8a7458", "#4a4468", "#6a6474", "#4a5068"],
  ["gapHollow", "#1a1f2a", "#0c0e1c", "#1c2430", "#121a26"], ["lichen", "#c8c890", "#7a9a9a", "#a8bca4", "#6a8a8a"], ["leaf", "#d68a3a", "#8a5a78", "#b88a6a", "#7a6a7a"], ["cliffDark", "#2a2040", "#151230", "#2c3048", "#1c2238"],
  ["moss", "#4e6b3a", "#2a4a44", "#3e6a5a", "#2a4e4e"], ["mossLit", "#9ab040", "#5a7a70", "#6a9a80", "#4a7a74"],
  ["rock", "#b8804a", "#5e4a78", "#7a6a7e", "#5a5a72"], ["rockLit", "#e8a458", "#8a6a8e", "#9a8a94", "#6e6e88"], ["rockDark", "#6a4a5a", "#2e2650", "#4a4258", "#34344c"],
  ["stump", "#8a5230", "#40305a", "#5a4650", "#3e3e56"], ["stumpTop", "#e0a864", "#8a6a8a", "#a88a7a", "#7a6e80"], ["soil", "#4a3228", "#201a38", "#3a3040", "#262a3c"], ["hole", "#160e1c", "#0a0818", "#1a1422", "#101420"],
  ["fallW", "#f4f6f4", "#dce2f6", "#eef2f2", "#dfe6ee"], ["fallM", "#bedce2", "#9aa8d4", "#bcd4d8", "#a0b8cc"], ["fallD", "#6c9cb0", "#4a5a98", "#7a9ca8", "#5a7a96"],
  ["foam", "#f8fbf8", "#e4e8fa", "#f0f4f4", "#e2e8f0"], ["foamD", "#a6c6d4", "#7a88bc", "#a4bec8", "#8aa0b8"], ["spray", "#e8f4f4", "#c8d0ee", "#e6eeee", "#d0dae8"], ["mist", "#e8cfd4", "#6a5a9a", "#dfe4e6", "#b8bcd0"],
  ["poolDeep", "#0c3028", "#08182c", "#1f4c54", "#143644"], ["poolMid", "#1a5a4a", "#102a48", "#3a7070", "#285a68"], ["poolPale", "#58a890", "#3a6a8a", "#7aaaa8", "#5a8e9c"], ["poolFar", "#2a6a5a", "#18305a", "#548484", "#3a6672"],
  ["reflect", "#e8a458", "#6a4a98", "#b8a4a8", "#7a7a98"], ["glint", "#ffe4a8", "#b8b4f0", "#e4f2f0", "#c8d4e8"],
  ["trunk", "#8a4a2c", "#3a2a52", "#5a4650", "#3a3c56"], ["trunkLit", "#d08a3e", "#6a4a7e", "#7a6a70", "#52587a"],
  ["needle", "#2a6a50", "#183a4a", "#2e5a52", "#1e3e48"], ["needleLit", "#9ab04a", "#4a7a6a", "#5a8a74", "#3e6a66"],
  ["fern", "#1e7a5a", "#14405a", "#2a6a58", "#1c4a52"], ["fernLit", "#6ab06a", "#3a7a7a", "#5a9a80", "#3e7a76"], ["berry", "#e0505a", "#8a3a78", "#b86a70", "#7a5a78"],
  ["gold", "#d9a52c", "#d9a52c", "#d9a52c", "#d9a52c"], ["kimBlack", "#1d2440", "#1d2440", "#1d2440", "#1d2440"],
];
export const E = { sun: "#ffcf8a", glint: "#fff6d0", thread: "#f4f6ff", ink: INK, vig: "#120c30" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = v;
src.vig = E.vig; src.ink = INK;

// ---- the mood of each shot (v2 numbering)
export const MOOD = { dusk: [0, 0], gold: [0.15, 0], violet: [0.85, 0], peak: [1, 0], dawn: [0.2, 1], rise: [0.45, 1] };
export const SHOT_MOOD = {
  1: [0.1, 0], 2: [0.25, 0], 3: [0.35, 0], 4: [0.3, 0], 5: [0.45, 0], 6: [0.5, 0], 7: [0.65, 0], 8: [0.85, 0], 9: [1, 0], 10: [0.15, 0], 11: [0.5, 0], 12: [0.35, 0],
  13: [0.1, 1], 14: [0.45, 1], 15: [0.3, 1], 16: [0.6, 1], 17: [0.5, 1],
};
const skyOf = (M) => [M.sky0, mix(M.sky0, M.sky1, 0.5), M.sky1, mix(M.sky1, M.sky2, 0.6), M.sky2];
const L = makeLook({ name: "joro", src, sky: skyOf, pal: (M) => ({ fog: M.ridge, fogC: M.sky2, hills: [M.ridge, M.ridge], pag: [M.ridge, M.ridge] }), grade: { cold: GRADE.cold, coldAmt: 1 }, vig: 0.15 });

const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let TH = 0, DW = 0;
export function mood(th = 0, dawn = 0) {
  TH = clamp(th, 0, 1); DW = clamp(dawn, 0, 1);
  for (const [k, a, b, c, d] of TABLE) M[k] = mix(mix(a, b, TH), mix(c, d, TH), DW);
  L.mood(TH * 0.9);   // the base people keys (skin, cloth, hair ...) follow our threat
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.joro = { sky: skyOf(M), fog: M.ridge, fogC: M.sky2, hills: [M.ridge, M.ridge], pag: [M.ridge, M.ridge], moon: false, stars: false };
  return M;
}
mood(0, 0);
export const moodOf = (name) => mood(...MOOD[name]);
export const shotMood = (n_) => mood(...SHOT_MOOD[n_]);
export const threat = () => TH, dawnOf = () => DW, defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export function grade() {
  let s = "";
  if (TH > 0.02) s += `<rect width="${W}" height="${H}" fill="${mix("#ffffff", GRADE.cold, Math.min(1, TH * 0.85))}" style="mix-blend-mode:multiply"/>`;
  if (DW > 0.02) s += `<rect width="${W}" height="${H}" fill="${mix("#ffffff", GRADE.dawn, DW)}" style="mix-blend-mode:multiply"/>`;
  return s;
}
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { INK, W, H, n, lerp, clamp, hash, mix };

let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `jo${p}${UID++}`;
