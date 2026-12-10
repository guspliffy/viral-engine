// Kuchisake-onna (Japan 1979, legend): THE LOOK (builder A K3, 10 Dec 2026). The La Lechuza way on folklore/look.mjs makeLook: the palette is DATA
// (explicit [relief, calm, threat] stops, DESIGN-SETS section 2), mood(threat) first in every frame, grade = Lechuza's exactly. Never imports another legend look.
// ============================== USAGE ==============================
//   import * as LK from "./legend-kuchi-look.mjs";        per frame: LK.resetIds(); LK.mood(th) FIRST; ... set, people, props ...;
//   then in ONE <svg> with LK.defs():  back -> people -> front -> light (screen) -> LK.grade() -> LK.vignette() -> LK.grain(seed)
// EXPORTS
//   M            colours after the last mood(); same object always. Every set / prop / person colour comes from here (or E), no hex elsewhere.
//   mood(th)     own implementation (the shared makeLook mood clamps negatives to 0): th -1 (relief) .. 0 calm .. 1 (threat), clamped; returns M; also sets PAL.kuchi (sky gradient for defs()).
//   threat()     the threat of the last mood().
//   STATE        { DUSK .3, LAST .6, BOX .55, LANE .7, HOME -.5, BLUE .9 } default threat per light state, plus S01..S34 = SHOT_TH (and S28E = .7, the end of shot 28's slide).
//   SHOT_TH      { 1..34 } the view threat of each shot (design "Shots" list). Shot 28 is the START value .2; SHOT_TH1 = { 28: .7 } the END value.
//   shotThreat(n, u 0..1)   the threat inside shot n (lerps SHOT_TH -> SHOT_TH1 where there is an end value; else constant).
//   E            constant emissive / light / shadow colours, never mood-blended: bulb bulbPool (street lamps), tube tubePool (box, L5), pendant pool (home),
//                afterglow, window, doorGlow, shadowGround, shadowPaper; plus vig, ink.
//   defs()       base defs + the kuchi sky gradient + vignette gradient (stop colour E.vig, max opacity .15).
//   grade()      Lechuza grade: cold multiply (white -> GRADE.cold by threat above .02) / warm screen (GRADE.warm, .2 x -threat below -.02); "" near 0.
//   vignette()   the vignette rect.   grain(seed, a = .04)   1-2 px paper dots.
//   ink(d, w, seed, k, col = INK)   swelling ink line.   lightBlobs(x, y, radii, col, alphas, seed, squash)  painted light, screen blend.
//   wob patches dabs blades smoothPath taperPts taper paint compact n lerp clamp hash mix W H INK   the folklore painterly marks, as is.
//   resetIds() / uid(prefix)   per-frame id counter ("ku<prefix><n>") for clipPaths.
//   keys         every palette key name.
// KEYS (after mood(); each non-sky key X also has XT = mix(X, tone, .28) and XL = mix(X, INK, .65)):
//   sky0 sky1 sky2 roof plaster board block road roadLit pole tree red glass pink candy iwall wood tataki paper   (the section 2 table)
//   iwall / wood / tataki have 4 stops [relief, calm, half (th .5), threat]; the others 3. paper = the paper door seen from inside.
//   plus the folklore BASE_SRC keys (skin, hair, cloth1.., eye ...) so stock people need no new words.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, INK, W, H, n, lerp, hash, mix, stops, blend } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));

// ---- PALETTE DATA: the only place for hex colours.
const TONE = "#1a1040";
const GRADE = { cold: "#b6d8f0", warm: "#ff7a1a", warmAmt: 0.2 };
// [key, relief, calm, threat]  or [key, relief, calm, half (th .5), threat]
const TABLE = [
  ["sky0", "#3a2060", "#24205a", "#061430"], ["sky1", "#8a3a7a", "#4a3a8a", "#0e3050"], ["sky2", "#ffa860", "#d07a7a", "#2a6a78"],
  ["roof", "#5a4a7a", "#34306a", "#0e2a44"], ["plaster", "#e8b890", "#b89ab0", "#3a6070"], ["board", "#6a3a4a", "#3e2a50", "#0e2236"],
  ["block", "#c89a8a", "#8a7a9a", "#2a4a5a"], ["road", "#6a4a6a", "#3e3a62", "#142a40"], ["roadLit", "#f0b070", "#d89a6a", "#a88a6a"],
  ["pole", "#b8a0a0", "#8a849a", "#3a5a66"], ["tree", "#4a3a5a", "#2a2a5a", "#0a2a36"], ["red", "#e04a3a", "#b83a4a", "#6a2a4a"],
  ["glass", "#a8c8e0", "#8aa0c8", "#4a7a8a"], ["pink", "#ff9ab8", "#f08aa8", "#c07a98"], ["candy", "#ffb030", "#f0a030", "#c08040"],
  ["iwall", "#ffcf8a", "#f0a860", "#9a6a8a", "#2a3a78"], ["wood", "#c8783a", "#a05a3a", "#5a3a5a", "#1a2a50"], ["tataki", "#9a7a6a", "#7a6a6a", "#3a4a6a", "#142440"],
  ["paper", "#fff0d0", "#f4dcb0", "#8a8ab0"],
];
export const E = {
  bulb: "#fff0c0", bulbPool: "#ffc070", tube: "#eaf6ff", tubePool: "#a8c8ff", pendant: "#ffe0a0", pool: "#ffb050",
  afterglow: "#ff9a5a", window: "#ffc46b", doorGlow: "#bcd8ff", shadowGround: "#1a1730", shadowPaper: "#2a2440", vig: "#120c30", ink: INK,
};
const NO_DERIVE = /^sky/;
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) {
  src[k] = v;
  if (!NO_DERIVE.test(k)) { src[k + "T"] = v.map((c) => mix(c, TONE, 0.28)); src[k + "L"] = v.map((c) => mix(c, INK, 0.65)); }
}
src.vig = E.vig; src.ink = INK;

// ---- the view threat of each shot (design "Shots" list; "view threat")
export const SHOT_TH = {
  1: 0.3, 2: 0.45, 3: 0.5, 4: 0.5, 5: 0.4, 6: 0.35, 7: 0.6, 8: 0.9, 9: 0.85, 10: 0.9, 11: 1, 12: 1, 13: 0.8, 14: 0.6, 15: 0.5, 16: 0.85,
  17: 0.6, 18: 0.6, 19: -0.3, 20: 0.95, 21: 0.7, 22: 0.6, 23: 0.7, 24: 0.8, 25: 0.6, 26: 0.3, 27: -0.6, 28: 0.2, 29: 0.9, 30: 0.95,
  31: 0.8, 32: 0.85, 33: 0.7, 34: 1,
};
export const SHOT_TH1 = { 28: 0.7 };
const state = { DUSK: 0.3, LAST: 0.6, BOX: 0.55, LANE: 0.7, HOME: -0.5, BLUE: 0.9 };
for (const k in SHOT_TH) { const id = "S" + String(k).padStart(2, "0"); state[id] = SHOT_TH[k]; if (SHOT_TH1[k] != null) state[id + "E"] = SHOT_TH1[k]; }

const skyOf = (M) => [M.sky0, mix(M.sky0, M.sky1, 0.5), M.sky1, mix(M.sky1, M.sky2, 0.6), M.sky2];
const L = makeLook({
  name: "kuchi", src, state,
  sky: skyOf, pal: (M) => ({ fog: M.roof, fogC: M.sky2, hills: [M.roof, M.roof], pag: [M.roof, M.roof] }),
  grade: { cold: GRADE.cold, coldAmt: 1, warm: GRADE.warm, warmAmt: GRADE.warmAmt }, vig: 0.15,
});

const MOODS = {}; for (const k in src) MOODS[k] = stops(src[k]);
export const M = {}; let TH = 0;
export function mood(th = 0) {
  TH = clamp(th, -1, 1);
  for (const k in MOODS) M[k] = blend(MOODS[k], TH);
  PAL.kuchi = { sky: skyOf(M), fog: M.roof, fogC: M.sky2, hills: [M.roof, M.roof], pag: [M.roof, M.roof], moon: false, stars: false };
  return M;
}
mood(0);
export const threat = () => TH, STATE = L.STATE, defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export function grade() {
  if (TH > 0.02) return `<rect width="${W}" height="${H}" fill="${mix("#ffffff", GRADE.cold, Math.min(1, TH))}" style="mix-blend-mode:multiply"/>`;
  if (TH < -0.02) return `<rect width="${W}" height="${H}" fill="${GRADE.warm}" opacity="${n(-TH * GRADE.warmAmt)}" style="mix-blend-mode:screen"/>`;
  return "";
}
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { INK, W, H, n, lerp, clamp, hash, mix };

let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `ku${p}${UID++}`;

// threat inside shot n at u 0..1 (slide: 28)
export const shotThreat = (num, u = 0) => { const a = SHOT_TH[num], b = SHOT_TH1[num]; return b == null ? a : lerp(a, b, clamp(u)); };
