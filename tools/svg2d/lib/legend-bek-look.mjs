// The Black-Eyed Children (USA, about 1995, legend): THE LOOK (director, 21 Dec 2026). The La Lechuza way on folklore/look.mjs makeLook: the palette is DATA, mood first in every frame.
// ============================== USAGE ==============================
//   import * as LB from "./legend-bek-look.mjs";     per frame: LB.resetIds(); LB.mood("lamp") FIRST; ... set, people, props ...;
//   then in ONE <svg> with LB.defs():  back -> people -> front -> light (screen) -> LB.grade() -> LB.vignette() -> LB.grain(seed)
// EXPORTS
//   mood(m)        m = "calm" | "lamp" | "snow" | "dark" | "winDark" (lamps on, lights fading) or a blend [a, b, u 0..1]. Returns M (same object always). Also sets PAL.bek (sky gradient for defs()).
//   M              colours after the last mood(). Every set / prop colour comes from here (or E): no hex elsewhere. Each key X (not sky*) also has XT = mix(X, tone, .28) (shade) and XL = mix(X, INK, .65) (its line).
//   SHOT_MOOD      { 1..36: mood }  (27 = ["lamp","dark",u]: the board drives u with the lamps).   shotMood(n, u) = mood(...)
//   person(colours, amt = 1)  a colours map { key: hex } of a stock person tinted for the mood (cold and darker in dark / snow, warm in calm): pass as makeStock colours or drawStock o.map.
//   tint(hex, amt = 1)        the same for one hex.
//   E              constant light / shadow colours, never mood-blended: lamp lampPool bulb moon snowGlow frost frostS breath breathS ink vig black (the eyes) glint
//   defs() grade() vignette() grain(seed, a = .04) ink lightBlobs wob patches dabs blades smoothPath taperPts taper paint compact n lerp clamp hash mix W H INK   as the other legend looks.
//   resetIds() / uid(prefix)   per-frame id counter ("bk<prefix><n>").
// KEYS: sky0 sky1 sky2 snow (lit snow outside) snowS snowIn (snow on the hall floor) | wall wallLeaf (faded leaves) wallStripe dado trim (door frame, window frame) door doorPanel floor floorSeam ceil | brass phone phoneS
//   rug1 rug2 rug3 rug4 (braided rug rings) | bRed bCream bOchre bStitch (the patchwork blanket) | sled sledRunner boot bootFur coat1..coat5 (closet) closetWood slat | porch post fence tree | shade (lamp shade) paper (child drawings)
// Light rule: gold inside, blue snow outside, the door edge is the border. Mean luminance 28-40 % in the first 8 s, closet at least 22 %.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, INK, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));

// ---- PALETTE DATA: the only place for hex colours.     [key, calm, lamp, snow, dark]
const TONE = "#1a1040";
const TABLE = [
  ["sky0", "#1a1c58", "#15174c", "#1a2160", "#141a4c"], ["sky1", "#25317a", "#1f2a6e", "#2a3c8a", "#1f2d70"], ["sky2", "#3a4c98", "#34468e", "#4660ae", "#33498c"],
  ["snow", "#b8cdf0", "#a9c0ea", "#c4d9f8", "#9db8e6"], ["snowS", "#6f8acb", "#6480c4", "#7c9ad8", "#5672b4"], ["snowIn", "#d8e2f4", "#cfdcf2", "#cfe0fa", "#a4bdea"],
  ["wall", "#cc5232", "#c04a2e", "#8a7490", "#3c4278"], ["wallLeaf", "#6f7440", "#56663a", "#6a5678", "#2c3266"], ["wallStripe", "#e6b27c", "#d49a6c", "#9a82a0", "#464e88"],
  ["dado", "#8e4f32", "#7c4430", "#544060", "#262c5c"], ["trim", "#3f7a5c", "#357055", "#2f5e68", "#22405c"], ["door", "#3a7255", "#2f654c", "#2a5260", "#1e3a54"], ["doorPanel", "#2c5a42", "#234e3a", "#20424e", "#172e46"],
  ["floor", "#a85f38", "#96532f", "#5e4660", "#2b2f60"], ["floorSeam", "#6a3626", "#5c2f24", "#3a2c48", "#1a1d46"], ["ceil", "#c08a5c", "#a87350", "#66587c", "#262b5a"],
  ["brass", "#efbd55", "#dfaa48", "#a8a08a", "#7c86a8"], ["phone", "#f2e2be", "#ecd9b2", "#b4b6cc", "#7480b4"],
  ["rug1", "#b8483c", "#a84038", "#6e3c5a", "#3a2c60"], ["rug2", "#e2bd7e", "#d2ab70", "#9c94a6", "#5a64a0"], ["rug3", "#3f5a86", "#385080", "#344e88", "#22346e"], ["rug4", "#6a8a58", "#5e7c50", "#50707c", "#2c4a6c"],
  ["bRed", "#c8342e", "#bb2f2c", "#a42f44", "#7c2a4c"], ["bCream", "#f4dcae", "#ecd0a0", "#c4bccc", "#8e94c0"], ["bOchre", "#dc9a34", "#cf8d30", "#a47c5c", "#6c6084"], ["bStitch", "#fbeccb", "#f5e2bc", "#d4d4e4", "#a4aed4"],
  ["sled", "#c03c2e", "#b0362c", "#823a4c", "#4a2c58"], ["sledRunner", "#d8a45c", "#c89450", "#8c8090", "#4c5688"], ["boot", "#6e3e28", "#623626", "#46324a", "#262650"], ["bootFur", "#ecd6b0", "#e2caa4", "#b2b0c4", "#7c88b8"],
  ["coat1", "#2f6a6a", "#2a6062", "#2a5266", "#244a78"], ["coat2", "#7a2f4a", "#702a46", "#5c2e58", "#8a2f52"], ["coat3", "#4a3a7a", "#443674", "#403a7c", "#3c4290"], ["coat4", "#2e5a40", "#29523c", "#284a52", "#1f5a58"], ["coat5", "#a8642e", "#985a2c", "#6e5058", "#8a5a3a"],
  ["closetWood", "#8a5236", "#7a4830", "#54405a", "#2c3266"], ["slat", "#6a4030", "#5c382c", "#443650", "#20264f"],
  ["porch", "#5a78b8", "#506eb0", "#6484c4", "#465fa4"], ["post", "#7c98d0", "#7490cc", "#8aa8e0", "#6484c4"], ["fence", "#3c5296", "#364c90", "#4860a6", "#30458a"], ["tree", "#1c2a62", "#19265c", "#22326e", "#18245a"],
  ["shade", "#ffd98a", "#ffce74", "#cbb48e", "#4c5690"], ["paper", "#fbeed0", "#f2e2be", "#bcc0d4", "#7884b8"],
];
export const E = { lamp: "#ffb850", lampPool: "#ff9e3c", bulb: "#fff0c0", moon: "#fff2c4", snowGlow: "#8fb8ff", frost: "#bfe0ee", frostS: "#8fbfd6", breath: "#f6fbff", breathS: "#c8daf0", ink: INK, vig: "#120c30", black: "#06060c", glint: "#eaf4ff" };
const src = { ...BASE_SRC };
const COL = {};
for (const [k, ...v] of TABLE) { COL[k] = v; if (!/^sky/.test(k)) { COL[k + "T"] = v.map((c) => mix(c, TONE, 0.28)); COL[k + "L"] = v.map((c) => mix(c, INK, 0.65)); } }
for (const k in COL) src[k] = COL[k].slice(0, 3);
src.vig = E.vig; src.ink = INK;

// weights [calm, lamp, snow, dark]
const MOODS = { calm: [1, 0, 0, 0], lamp: [0, 1, 0, 0], snow: [0, 0, 1, 0], dark: [0, 0, 0, 1], winDark: [0, 0.55, 0, 0.45] };
export const SHOT_MOOD = Object.fromEntries(Array.from({ length: 36 }, (_, i) => { const s = i + 1; return [s, s === 19 || s === 20 ? "snow" : s === 21 ? "calm" : s === 27 ? ["lamp", "dark", 0] : s >= 28 ? "dark" : "lamp"]; }));
const TH = [-0.25, 0.1, 0.55, 0.9];                                    // threat for the base people keys
const COLD = [0, 0.04, 0.3, 0.55], TINT = [["#ffb060", 0.07], ["#ff9a50", 0.03], ["#4a68c0", 0.2], ["#24307a", 0.42]];
const skyOf = (M) => [M.sky0, mix(M.sky0, M.sky1, 0.5), M.sky1, mix(M.sky1, M.sky2, 0.6), M.sky2];
const L = makeLook({ name: "bek", src, sky: skyOf, pal: (M) => ({ fog: M.sky1, fogC: M.sky2, hills: [M.tree, M.tree], pag: [M.tree, M.tree] }), grade: { cold: "#b8c8f4", coldAmt: 1 }, vig: 0.15 });
export const M = {}; let WGT = [0, 1, 0, 0];
const blendHex = (v) => { let c = v[0], w = WGT[0]; for (let i = 1; i < 4; i++) { if (!WGT[i]) continue; w += WGT[i]; c = w === WGT[i] ? v[i] : mix(c, v[i], WGT[i] / w); } return c; };
export function mood(m = "lamp") {
  if (Array.isArray(m)) { const a = MOODS[m[0]], b = MOODS[m[1]], u = clamp(m[2]); WGT = a.map((x, i) => lerp(x, b[i], u)); }
  else { if (!MOODS[m]) throw new Error(`bek look: no mood ${m} (${Object.keys(MOODS).join(" | ")})`); WGT = MOODS[m].slice(); }
  L.mood(WGT.reduce((s, w, i) => s + w * TH[i], 0));
  for (const k of L.keys) M[k] = L.M[k];
  for (const k in COL) M[k] = blendHex(COL[k]);
  M.vig = E.vig; M.ink = INK;
  PAL.bek = { sky: skyOf(M), fog: M.sky1, fogC: M.sky2, hills: [M.tree, M.tree], pag: [M.tree, M.tree], moon: false, stars: false };
  return M;
}
mood("lamp");
export const shotMood = (s, u = 0) => mood(Array.isArray(SHOT_MOOD[s]) ? [SHOT_MOOD[s][0], SHOT_MOOD[s][1], u] : SHOT_MOOD[s]);
export const weights = () => WGT.slice();
export const tint = (hex, amt = 1) => { if (typeof hex !== "string" || hex[0] !== "#") return hex; let c = hex; WGT.forEach((w, i) => { if (w) c = mix(c, TINT[i][0], TINT[i][1] * w * amt); }); return c; };
export const person = (colours, amt = 1) => Object.fromEntries(Object.entries(colours).map(([k, v]) => [k, tint(v, amt)]));
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = [...L.keys, ...Object.keys(COL)];
export function grade() {
  const a = WGT.reduce((s, w, i) => s + w * COLD[i], 0); let s = "";
  if (a > 0.02) s += `<rect width="${W}" height="${H}" fill="${mix("#ffffff", "#b4c4f6", a)}" style="mix-blend-mode:multiply"/>`;
  if (WGT[0] > 0.02) s += `<rect width="${W}" height="${H}" fill="#ff8a2a" opacity="${n(WGT[0] * 0.08 * 100) / 100}" style="mix-blend-mode:screen"/>`;
  return s;
}
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { INK, W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `bk${p}${UID++}`;
