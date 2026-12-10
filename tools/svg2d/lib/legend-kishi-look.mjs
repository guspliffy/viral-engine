// The Kishi (Angola, Chokwe legend): THE LOOK (builder A, 10 Dec 2026). The La Lechuza way on folklore/look.mjs makeLook: the palette is DATA
// (explicit [relief, calm, threat] stops, DESIGN-SETS section 2), mood(threat) first in every frame, grade = Lechuza's exactly. Never imports the Adze look.
// ============================== USAGE ==============================
//   import * as LK from "./legend-kishi-look.mjs";        per frame: LK.resetIds(); LK.mood(th) FIRST; ... set, people, creature ...;
//   then in ONE <svg> with LK.defs():  back -> people -> front -> light (screen) -> LK.grade() -> LK.vignette() -> LK.grain(seed)
// EXPORTS
//   M            colours after the last mood(); same object always. Every set / prop / person colour comes from here, no hex elsewhere.
//   mood(th)     (own implementation: the shared makeLook mood clamps negatives to 0, see below) th -1 (warm relief) .. 0 calm .. 1 (cold threat), clamped; returns M; also sets PAL.kishi (sky gradient for defs()).
//   threat()     the threat of the last mood().
//   STATE        default threat per light state (mood(LK.STATE.FIRE1)):
//                  FIRE1 .15  MOON1 .6  HEARTH 0  MOON3 .4  DOOR .8  CRACK .8
//                  S01..S30 = threat at the START of that shot (section 2 table); S03E .2 and S13E .85 = the END of shots 3 and 13 (the slides);
//                  S06 .1 ... see SHOT below. shotThreat(n, u 0..1) = the threat inside shot n (lerps S03 -> S03E, S13 -> S13E; else constant).
//   SHOT         { n: { set "S1"|"S2"|"S3"|"S2/S1"|"S2/S3", view "Y-BEHIND"..., light "FIRE1"|..., th, th1? } } the section 2 shot table.
//   defs()       base defs + the kishi sky gradient + vignette gradient (stop colour M.vig, max opacity .15).
//   grade()      cold multiply "#b6d8f0" (amount = threat above .02) / warm "#ff7a1a" screen (.2 x -threat below -.02); "" near 0.
//   vignette()   the vignette rect.   grain(seed, a = .04)   1-2 px paper dots.
//   ink(d, w, seed, k, col = INK)   swelling ink line (two strokes).   lightBlobs(x, y, radii, col, alphas, seed, squash)  painted light, screen blend.
//   wob patches dabs blades smoothPath taperPts taper paint compact n lerp clamp hash mix W H INK   the folklore painterly marks, as is.
//   resetIds() / uid(prefix)   per-frame id counter ("kz<prefix><n>") for clipPaths.
//   alpha        { fire(), moon(), halo() -> [r1,r2,r3] } painted-light opacities at the current threat (section 2: fire pool .10/.13/.18,
//                moon pool .06/.06/.09 (relief/calm/threat: ASSUMED, the design lists two values), moon halo rings .16/.13/.10 (FABLE-CHECK 3; were .05/.04/.035)).
//   keys         every palette key name.
// KEYS (all after mood(); T = tone key mix(x, #1a1040, .28), L = line key mix(x, INK, .65), derived for every non-light key, e.g. mudT, mudL):
//   sky0 sky1 sky2 skyHaze moon moonHalo hill hillFar farTree baobab leaf millet milletHead yard yardShadow path yardLit mud mudLit thatch thatchU
//   fence fenceLit door wood iwall iwallLit iwallS roofIn rafter floorIn kaolin ochre pot gourd basket stone smoke   (the section 2 table)
//   emissive (constant, never change colour): fire fireHot fireCore ember spark firePool moonPool crack crackWarm vig; flame = fireHot,
//   flameCore = fireCore, ember (what fire() in folklore/sets.mjs reads), ink.
//   plus the folklore BASE_SRC keys (skin, hair, cloth1.., hide, eye ...) so stock people and the creature need no new words.
// iwall / iwallLit / iwallS / roofIn / rafter / floorIn have 4 stops [relief, calm, half (th .5), threat].
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, INK, W, H, n, lerp, hash, mix, stops, blend } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
// legend.mjs clamp is clamp(u) = 0..1 only; makeLook's mood() calls clamp(threat, -1, 1), so in the shared makeLook a RELIEF (negative) threat is clamped to 0 (found by this swatch).
// So this file runs its own mood / threat / grade on the same stops()/blend() and uses makeLook only for the stateless painterly marks + defs.
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));

const TONE = "#1a1040";
// [key, relief, calm, threat]  or [key, relief, calm, half, threat]
const TABLE = [
  ["sky0", "#2a1050", "#120c48", "#04122a"], ["sky1", "#4a1a80", "#24208a", "#082e4e"], ["sky2", "#9a3a8a", "#2e2a94", "#0f5060"],
  ["skyHaze", "#ff9a5a", "#7d78d8", "#8fd8c0"], ["moon", "#fff0c8", "#fff4d8", "#eaffe0"], ["moonHalo", "#ffd8a0", "#e0d0f0", "#b0f0d0"],
  ["hill", "#5a2a7a", "#33256e", "#0c3a50"], ["hillFar", "#7a3a8a", "#4a3388", "#14505e"], ["farTree", "#3a1f5a", "#241c5a", "#08303e"],
  ["baobab", "#6a3a5a", "#523046", "#12324a"], ["leaf", "#3a3a5a", "#1f6a70", "#0a3a40"],
  ["millet", "#6a4a5a", "#245a62", "#10404a"], ["milletHead", "#f0b060", "#e0b45a", "#9ad0a8"],
  ["yard", "#b8503a", "#6e2e4a", "#1f4a62"], ["yardShadow", "#6a2a4a", "#3c1e44", "#102a44"], ["path", "#c87a5a", "#8e4e5c", "#3a6a7a"],
  ["yardLit", "#f08a3a", "#d8703a", "#b05a4a"], ["mud", "#c86a4a", "#a8463a", "#2a5070"], ["mudLit", "#ffa060", "#f08a50", "#d07a5a"],
  ["thatch", "#d8904a", "#b8893e", "#3a5a62"], ["thatchU", "#5a2a3a", "#3a2048", "#0c1c30"],
  ["fence", "#8a5040", "#7a4638", "#1c3a50"], ["fenceLit", "#e09050", "#c07a50", "#9a6a50"],
  ["door", "#9a5a3a", "#7a4a5a", "#24405a"], ["wood", "#a8603a", "#80484a", "#284058"],
  ["iwall", "#ffb44a", "#f0902f", "#b84a7a", "#3a4a9a"], ["iwallLit", "#ffd070", "#ffc050", "#ffa860", "#e8a060"], ["iwallS", "#c0503a", "#a8404a", "#6a2a7a", "#1e2a66"],
  ["roofIn", "#5a2a2a", "#4a2438", "#2a1a48", "#0e1638"], ["rafter", "#8a4a2a", "#6a3a3a", "#3a2a50", "#142040"], ["floorIn", "#d8703a", "#c0603a", "#8a3a6a", "#2a3a78"],
  ["kaolin", "#fff0d8", "#f4e8e0", "#b8e0d8"], ["ochre", "#e0502a", "#c8402f", "#7a3a6a"],
  ["pot", "#c06a3a", "#9a4a4a", "#2a4a5a"], ["gourd", "#f0b050", "#d8a060", "#7aa08a"], ["basket", "#e0a050", "#b88060", "#4a6a6a"], ["stone", "#8a6a7a", "#6a5a7a", "#2a4a5a"],
  ["smoke", "#b08090", "#8a7aa8", "#4a7a80"],
];
const NO_DERIVE = /^(sky|moon|smoke)/;
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) {
  src[k] = v;
  if (!NO_DERIVE.test(k)) { src[k + "T"] = v.map((c) => mix(c, TONE, 0.28)); src[k + "L"] = v.map((c) => mix(c, INK, 0.65)); }
}
// emissive keys: one hex, constant
Object.assign(src, {
  fire: "#ff6a1f", fireHot: "#ffb41f", fireCore: "#fff2a0", ember: "#e0402a", spark: "#ffd060", firePool: "#ffa030", moonPool: "#b8c8ff",
  crack: "#e8f0ff", crackWarm: "#ffb050", vig: "#120c30", ink: INK, flame: "#ffb41f", flameCore: "#fff2a0",
});

// the section 2 shot table: set, view, light state, threat (th, th1 = the end value of a slide)
export const SHOT = {
  1: { set: "S1", view: "Y-BEHIND", light: "FIRE1", th: 0.15 }, 2: { set: "S1", view: "Y-FACE", light: "FIRE1", th: 0.2 },
  3: { set: "S1", view: "Y-GIRL", light: "FIRE1", th: -0.1, th1: 0.2 }, 4: { set: "S1", view: "Y-DOOR", light: "FIRE1", th: 0.2 },
  5: { set: "S1", view: "Y-INSERT", light: "FIRE1", th: -0.4 }, 6: { set: "S1", view: "Y-TWO", light: "FIRE1", th: 0.1 },
  7: { set: "S1", view: "Y-LOW", light: "FIRE1", th: 0.4 }, 8: { set: "S3", view: "G-BACK", light: "MOON1", th: 0.8 },
  9: { set: "S3", view: "G-OUT", light: "MOON1", th: 0.5 }, 10: { set: "S2", view: "R-WIDE", light: "HEARTH", th: 0.0 },
  11: { set: "S2", view: "R-WALL", light: "HEARTH", th: 0.75, still: true }, 12: { set: "S2", view: "R-GRAN", light: "HEARTH", th: 0.5 },
  13: { set: "S2", view: "R-GRAN>R-GRIND>R-WIDE", light: "HEARTH", th: 0.2, th1: 0.85 }, 14: { set: "S1", view: "Y-BETWEEN", light: "MOON3", th: 0.4 },
  15: { set: "S1", view: "Y-FACE3", light: "MOON3", th: 0.45 }, 16: { set: "S1", view: "Y-HANDS", light: "MOON3", th: 0.4 },
  17: { set: "S1", view: "Y-GIRL3", light: "MOON3", th: 0.4 }, 18: { set: "S1", view: "Y-FACE3", light: "MOON3", th: 0.7 },
  19: { set: "S1", view: "Y-BEADS", light: "MOON3", th: 0.5 }, 20: { set: "S1", view: "Y-BETWEEN", light: "MOON3", th: 0.8 },
  21: { set: "S1", view: "Y-BEHIND3", light: "MOON3", th: 0.9 }, 22: { set: "S1", view: "Y-BEHIND3", light: "MOON3", th: 1.0 },
  23: { set: "S1", view: "Y-RUN", light: "MOON3", th: 1.0 }, 24: { set: "S1", view: "Y-DOOR", light: "MOON3", th: 0.9 },
  25: { set: "S2", view: "R-DOOR", light: "DOOR", th: 0.9 }, 26: { set: "S2", view: "R-DOOR", light: "DOOR", th: 0.6 },
  27: { set: "S2", view: "R-CRACKFACE", light: "CRACK", th: 0.8 }, 28: { set: "S2", view: "R-BAR", light: "DOOR", th: 0.85 },
  29: { set: "S2/S1", view: "R-CRACKWIDE", light: "CRACK", th: 0.7 }, 30: { set: "S2/S3", view: "R-CRACKTELE", light: "CRACK", th: 0.9 },
};
const state = { FIRE1: 0.15, MOON1: 0.6, HEARTH: 0, MOON3: 0.4, DOOR: 0.8, CRACK: 0.8 };
for (const k in SHOT) { const id = "S" + String(k).padStart(2, "0"); state[id] = SHOT[k].th; if (SHOT[k].th1 != null) state[id + "E"] = SHOT[k].th1; }

const L = makeLook({
  name: "kishi", src, state,
  sky: (M) => [M.sky0, M.sky1, M.sky2, mix(M.sky2, M.skyHaze, 0.6), M.skyHaze],
  pal: (M) => ({ fog: M.hillFar, fogC: M.skyHaze, hills: [M.hill, M.hillFar], pag: [M.hill, M.hillFar] }),
  grade: { cold: "#b6d8f0", coldAmt: 1, warm: "#ff7a1a", warmAmt: 0.2 }, vig: 0.15,
});

const MOODS = {}; for (const k in src) MOODS[k] = stops(src[k]);
export const M = {}; let TH = 0;
export function mood(th = 0) {
  TH = clamp(th, -1, 1);
  for (const k in MOODS) M[k] = blend(MOODS[k], TH);
  PAL.kishi = { sky: [M.sky0, M.sky1, M.sky2, mix(M.sky2, M.skyHaze, 0.6), M.skyHaze], fog: M.hillFar, fogC: M.skyHaze, hills: [M.hill, M.hillFar], pag: [M.hill, M.hillFar], moon: false, stars: false };
  return M;
}
mood(0);
export const threat = () => TH, STATE = L.STATE, defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export function grade() {
  if (TH > 0.02) return `<rect width="${W}" height="${H}" fill="${mix("#ffffff", "#b6d8f0", Math.min(1, TH))}" style="mix-blend-mode:multiply"/>`;
  if (TH < -0.02) return `<rect width="${W}" height="${H}" fill="#ff7a1a" opacity="${n(-TH * 0.2)}" style="mix-blend-mode:screen"/>`;
  return "";
}
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { INK, W, H, n, lerp, clamp, hash, mix };

let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `kz${p}${UID++}`;

// threat inside shot n at u 0..1 (slides: 3 and 13)
export const shotThreat = (num, u = 0) => { const s = SHOT[num]; return s.th1 == null ? s.th : lerp(s.th, s.th1, clamp(u)); };

// painted-light opacities at the current threat (relief -1 / calm 0 / threat 1; linear between)
const tri = (a, b, c) => () => { const t = TH; return t < 0 ? lerp(b, a, -t) : lerp(b, c, t); };
export const alpha = {
  fire: tri(0.10, 0.13, 0.18), moon: tri(0.06, 0.06, 0.09),
  halo: () => [tri(0.16, 0.13, 0.10)(), tri(0.16, 0.13, 0.10)() * 0.8, tri(0.16, 0.13, 0.10)() * 0.6],
};
