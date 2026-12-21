// El Silbon (Venezuela, Llanos legend): THE LOOK (builder K4, 11 Dec 2026). Lechuza way on folklore/look.mjs makeLook: the palette is DATA
// ([relief -1, calm 0, threat +1] stops, DESIGN-SETS section 2), mood(threat) FIRST in every frame, grade + vignette as Kuchisake. Never imports another legend look.
// ============================== USAGE ==============================
//   import * as LK from "./legend-silbon-look.mjs";   per frame: LK.resetIds(); LK.mood(th) FIRST; ... set, people, props ...;
//   then in ONE <svg> with LK.defs():  back -> people -> front -> light (screen) -> LK.grade() -> LK.vignette() -> LK.grain(seed)
// EXPORTS
//   M            colours after the last mood(); the same object always. Every set / prop / person colour comes from M (or E): no hex elsewhere.
//                keys (3 stops each): sky0 sky1 sky2 moon halo plain palm treeLine thatch thatchU post lime mud cane earth earthLit hamGirl hamGran aji clay tin tinRim bone
//                each key X (except sky*, moon, halo) also has XT = mix(X, TONE, .28) (toned, for far / back planes) and XL = mix(X, INK, .65) (dark line / shade colour);
//                plus the folklore BASE_SRC keys (skin, hair, cloth1.., eye ...) so stock people need no new words.
//   mood(th)     th -1 (relief) .. 0 calm .. +1 (threat), clamped; own implementation (shared makeLook mood clamps negatives); returns M; sets PAL.silbon (sky gradient for defs()).
//   threat()     the threat of the last mood().
//   STATE        { PORCH .8, ROOM .4, CRACK .9, BLUE 1 } default threat per light state (world.mjs re-exports it; shots use SHOT_TH).
//   SHOT_TH      { 1..30 } the view threat of each shot (DESIGN-SETS 3 "Shots": 1 .8, 2 .85, 3 .8, 4 .95, 5 .85, 6 .6, 7 .95, 8 .4 ...).  shotThreat(n) = SHOT_TH[n].
//   E            constant emissive / light / shadow colours, never mood-blended: candle #fff0c0, candlePool #ffb050, doorGlow #ffc46b (doorway, S1),
//                moonPool #cfe0ff, gapSky #a8c4e8 (sky seen through the gap / crack), shadowGround #141a30; plus vig, ink.
//   defs() vignette() grain(seed, a = .04)   the shared defs (sky gradient + vignette gradient, stop colour E.vig, max opacity .15), the vignette rect, 1-2 px paper dots.
//   grade()      Lechuza grade: cold multiply (white -> GRADE.cold by threat above .02) / warm screen (GRADE.warm, .2 x -threat below -.02); "" near 0.
//   ink lightBlobs wob patches dabs blades smoothPath taperPts taper paint compact   the folklore painterly marks, as is.
//   n lerp clamp hash mix W H INK   helpers.   keys = every palette key name.   resetIds() / uid(prefix)   per-frame id counter ("si<prefix><n>") for clipPaths.
// Painted light, whole frame sharp, no lettering, no radial glow; pools go UNDER people (see world.mjs lightTimeline for the levels).
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, INK, W, H, n, lerp, hash, mix, stops, blend } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));

// ---- PALETTE DATA: the only place for hex colours.
const TONE = "#12183a";
const GRADE = { cold: "#b6d8f0", warm: "#ff7a1a", warmAmt: 0.2 };
// [key, relief, calm, threat]  (DESIGN-SETS section 2, in the table's order)
const TABLE = [
  ["sky0", "#2a2a6a", "#1a2458", "#06142e"], ["sky1", "#5a4a8a", "#34508a", "#0e2e52"], ["sky2", "#c08a9a", "#8aa0c8", "#3a6a8a"],
  ["moon", "#fff4d8", "#f4f0e0", "#e8f4ff"], ["halo", "#e8c8a0", "#b8c4e0", "#7aa0c8"],
  ["plain", "#8a7a6a", "#5a6a7a", "#2a4a5a"], ["palm", "#3a3a4a", "#22304a", "#0a2032"], ["treeLine", "#4a3a5a", "#2a2a50", "#0a1a30"],
  ["thatch", "#b08a5a", "#7a7090", "#3a5068"], ["thatchU", "#6a4a3a", "#3a3050", "#14223a"], ["post", "#7a4a3a", "#4a3a50", "#1a2a3e"],
  ["lime", "#f0d8b0", "#b8b0c8", "#5a7488"], ["mud", "#b07a50", "#7a6070", "#2a3a4e"], ["cane", "#d8b070", "#a89070", "#4a5a60"],
  ["earth", "#8a6048", "#5a4a5a", "#1e2a3e"], ["earthLit", "#e0b080", "#a8b0c8", "#9ab4cc"],
  ["hamGirl", "#d8784a", "#b0605a", "#5a4a60"], ["hamGran", "#4a5a9a", "#3a4a80", "#2a3a5a"], ["aji", "#e83a2a", "#c02a3a", "#7a2a40"],
  ["clay", "#c0683a", "#8a5a50", "#4a3a48"], ["tin", "#f4ecd8", "#d8d8e0", "#9ab0c4"], ["tinRim", "#3a5aa8", "#34508a", "#1e3a6a"],
  ["bone", "#f0e0c0", "#d8d4c8", "#c8d8e0"],
];
export const E = {
  candle: "#fff0c0", candlePool: "#ffb050", doorGlow: "#ffc46b", moonPool: "#cfe0ff", gapSky: "#a8c4e8", shadowGround: "#141a30", vig: "#0a1028", ink: INK,
};
const NO_DERIVE = /^(sky|moon$|halo$)/;
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) {
  src[k] = v;
  if (!NO_DERIVE.test(k)) { src[k + "T"] = v.map((c) => mix(c, TONE, 0.28)); src[k + "L"] = v.map((c) => mix(c, INK, 0.65)); }
}
src.vig = E.vig; src.ink = INK;

// ---- the view threat of each shot (DESIGN-SETS 3 "Shots", the number after the view; 6 = H-DOOR .6, 8 = H-DOOR .4, 9 = -.4)
export const SHOT_TH = {
  1: 0.8, 2: 0.85, 3: 0.8, 4: 0.95, 5: 0.85, 6: 0.6, 7: 0.95, 8: 0.4, 9: -0.4, 10: 0.3, 11: 0.5, 12: 0.8, 13: 0.95, 14: 1, 15: 0.9,
  16: 0.9, 17: 0.95, 18: 0.9, 19: 1, 20: 0.8, 21: 0.8, 22: 1, 23: 1, 24: 1, 25: 1, 26: 1, 27: 1, 28: 1, 29: 0.9, 30: 1,
};
const state = { PORCH: 0.8, ROOM: 0.4, CRACK: 0.9, BLUE: 1 };
for (const k in SHOT_TH) state["S" + String(k).padStart(2, "0")] = SHOT_TH[k];

const skyOf = (M) => [M.sky0, mix(M.sky0, M.sky1, 0.5), M.sky1, mix(M.sky1, M.sky2, 0.6), M.sky2];
const L = makeLook({
  name: "silbon", src, state,
  sky: skyOf, pal: (M) => ({ fog: M.treeLine, fogC: M.sky2, hills: [M.treeLine, M.treeLine], pag: [M.treeLine, M.treeLine] }),
  grade: { cold: GRADE.cold, coldAmt: 1, warm: GRADE.warm, warmAmt: GRADE.warmAmt }, vig: 0.15,
});

const MOODS = {}; for (const k in src) MOODS[k] = stops(src[k]);
export const M = {}; let TH = 0;
export function mood(th = 0) {
  TH = clamp(th, -1, 1);
  for (const k in MOODS) M[k] = blend(MOODS[k], TH);
  PAL.silbon = { sky: skyOf(M), fog: M.treeLine, fogC: M.sky2, hills: [M.treeLine, M.treeLine], pag: [M.treeLine, M.treeLine], moon: false, stars: false };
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
export const uid = (p = "") => `si${p}${UID++}`;
export const shotThreat = (num) => SHOT_TH[num];
