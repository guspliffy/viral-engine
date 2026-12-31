// The Doppelgaenger (Germany, about 1900, legend): THE LOOK (director, 21 Dec 2026). The La Lechuza way on folklore/look.mjs makeLook: the palette is DATA, mood first in every frame.
// ============================== USAGE ==============================
//   import * as LD from "./legend-dg-look.mjs";     per frame: LD.resetIds(); LD.mood(4) FIRST; ... set, people, props ...;
//   then in ONE <svg> with LD.defs():  outside -> room back -> people -> front -> light (screen) -> LD.grade() -> LD.vignette() -> LD.grain(seed)
// EXPORTS
//   mood(lit, b, u)   lit = how many of the four candles burn: 4 | 3 | 2 | 1 | 0, or "match" (one small match / candle, shots 25-28). mood(4, 3, u) blends (a flame dies: u 0..1 over 10 f). Returns M (same object always).
//   M              colours after the last mood(). Every set / prop colour comes from here (or E): no hex elsewhere. Each key X (not sky*) also has XT = mix(X, violet, .28) (shade) and XL = mix(X, INK, .65) (its line).
//                  Room keys darken and cool as candles die; outside keys stay blue night.
//   SHOT_MOOD      { 1..28: lit }   the board drives the steps inside 4, 9, 16, 23, 25, 27.
//   person(colours, where = "in" | "out", amt = 1)   a colours map { key: hex } tinted for where the person stands: "in" = the room at this mood, "out" = blue snow light, a number 0..1 = between (0 in, 1 out). Pass as the person's colours.
//   tint(hex, where, amt)   the same for one hex.
//   E              constant light / shadow colours, never mood-blended: flame flameCore ember candle lampPool moon snowGlow frost frostS wax ink vig night (what lamp shadow multiplies to) glint
//   defs() grade() vignette() grain(seed, a = .04) ink lightBlobs wob patches dabs blades smoothPath taperPts taper paint compact n lerp clamp hash mix W H INK   as the other legend looks.
//   resetIds() / uid(prefix)   per-frame id counter ("dg<prefix><n>").
// KEYS outside: sky0 sky1 sky2 snow snowS snowD (deep blue shade) fir firS firSnow path basket basketS log logEnd stepSnow | wallOut (dark timber from outside) roofSnow
//   inside: wall wallS (lower panels) wallCarve (carved hearts, twigs) beam ceil floor floorSeam frame (window frame) frameS door doorS doorIron (turquoise painted door) tile tileS tileL (stove leaf) stoveIron | table tableS runner (cream cloth) red (stitching)
//   bench benchS jug jugP bread breadS bowl bowlP fir2 (wreath) berry | gold (brass) plate cupGap mirrorWood mirrorWoodS mirrorCarve glass (mirror pane, blue-grey) horse shoe shoeS | candleRed candleRedS
// Light rule: candle gold inside, blue snow outside, the glass / the doorstep is the border. Mean luminance 28-40 % in the first 8 s, never under 22 %. Deterministic: hash seeds only.
import { makeLook, BASE_SRC, INK, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
const TONE = "#1a1040";
// ---- PALETTE DATA: the only place for hex colours
const OUT = { sky0: "#141a50", sky1: "#1f2e70", sky2: "#35509a", snow: "#b4cbf2", snowS: "#7c98d8", snowD: "#4a66b4", fir: "#15224f", firS: "#0d173e", firSnow: "#86a2dc", path: "#93aee4", basket: "#8a5a3a", basketS: "#5c3a34", log: "#6a4438", logEnd: "#c89a68", stepSnow: "#c4d8f8", wallOut: "#4a3a5c", roofSnow: "#a8c0ee" };
const IN = { wall: "#a85c30", wallS: "#8c4a2a", wallCarve: "#6a3222", beam: "#6f4028", ceil: "#8a5030", floor: "#4a3a70", floorSeam: "#33285a", frame: "#8a4a2c", frameS: "#5c2f22", door: "#2a8c84", doorS: "#1f6a6c", doorIron: "#262440", tile: "#3f7f58", tileS: "#28563f", tileL: "#8ebc76", stoveIron: "#33242c",
  table: "#b4682f", tableS: "#7c4424", runner: "#f0dcae", red: "#a8322c", bench: "#a05a2e", benchS: "#6c3a24", jug: "#3a5aa0", jugP: "#dbe6f4", bread: "#c8823c", breadS: "#8e5228", bowl: "#f0dfb8", bowlP: "#b03a30", fir2: "#2f6a48", berry: "#c83a30", gold: "#e0ac4c", plate: "#dfe4ea", cupGap: "#4a2a24",
  mirrorWood: "#5a3424", mirrorWoodS: "#3a2020", mirrorCarve: "#8a5634", glass: "#5a6ea8", horse: "#c08a4e", shoe: "#6a4028", shoeS: "#44281e", candleRed: "#b8322c", candleRedS: "#7e2028" };
export const E = { flame: "#ffb43c", flameCore: "#fff2bc", ember: "#ff6a2c", candle: "#ffc05a", lampPool: "#ff9e3c", moon: "#fff2c4", snowGlow: "#8fb8ff", frost: "#c8e2ff", frostS: "#8fb0ea", wax: "#d8584c", ink: INK, vig: "#120c30", night: "#2a1f6c", glint: "#fff4dc" };
//  level: [tint, amount for the room, darken multiply 0..1, name]
const LV = { 4: ["#ffae4c", 0.07], 3: ["#8a3458", 0.10], 2: ["#5c1c48", 0.20], 1: ["#2e1c60", 0.38], 0: ["#1c1f60", 0.54], match: ["#3c1848", 0.30] };
const KEYS = Object.keys(LV), lvHex = (hex, lv) => mix(hex, LV[lv][0], LV[lv][1]);
const COL = {};
for (const [set, inside] of [[OUT, false], [IN, true]]) for (const [k, c] of Object.entries(set)) { const v = Object.fromEntries(KEYS.map((l) => [l, inside ? lvHex(c, l) : c])); COL[k] = v; if (!/^sky/.test(k)) { COL[k + "T"] = Object.fromEntries(KEYS.map((l) => [l, mix(v[l], TONE, 0.28)])); COL[k + "L"] = Object.fromEntries(KEYS.map((l) => [l, mix(v[l], INK, 0.65)])); } }
const src = { ...BASE_SRC }; for (const k in COL) src[k] = [COL[k][4], COL[k][2], COL[k][0]]; src.vig = E.vig; src.ink = INK;
const TH = { 4: 0, 3: 0.2, 2: 0.45, 1: 0.7, 0: 0.9, match: 0.5 };
const skyOf = (M) => [M.sky0, mix(M.sky0, M.sky1, 0.5), M.sky1, mix(M.sky1, M.sky2, 0.6), M.sky2];
const L = makeLook({ name: "dg", src, sky: skyOf, pal: (M) => ({ fog: M.sky1, fogC: M.sky2, hills: [M.fir, M.fir], pag: [M.fir, M.fir] }), grade: { cold: "#b8c8f4", coldAmt: 1 }, vig: 0.15 });
export const M = {}; let A = 4, B = 4, U = 0;
export const SHOT_MOOD = Object.fromEntries(Array.from({ length: 28 }, (_, i) => { const s = i + 1; return [s, s <= 3 ? 4 : s <= 8 ? 3 : s <= 15 ? 2 : s <= 22 ? 1 : s <= 24 ? 0 : "match"]; }));
export function mood(lit = 4, b = lit, u = 0) {
  if (!(lit in LV) || !(b in LV)) throw new Error(`dg look: no mood ${lit} / ${b} (4 3 2 1 0 match)`);
  A = lit; B = b; U = clamp(u); L.mood(lerp(TH[A], TH[B], U)); for (const k of L.keys) M[k] = L.M[k];
  for (const k in COL) M[k] = mix(COL[k][A], COL[k][B], U);
  M.vig = E.vig; M.ink = INK; PAL.dg = { sky: skyOf(M), fog: M.sky1, fogC: M.sky2, hills: [M.fir, M.fir], pag: [M.fir, M.fir], moon: false, stars: false };
  return M;
}
mood(4);
export const level = () => [A, B, U];
const pIn = (hex, l) => mix(hex, LV[l][0], LV[l][1] * 0.72), pOut = (hex) => mix(hex, "#4a62b8", 0.12);                                     // people keep more of their own colour than walls
export function tint(hex, where = "in", amt = 1) { if (typeof hex !== "string" || hex[0] !== "#") return hex; const w = where === "in" ? 0 : where === "out" ? 1 : clamp(where), i = mix(pIn(hex, A), pIn(hex, B), U); return mix(hex, mix(i, pOut(hex), w), amt); }
export const person = (colours, where = "in", amt = 1) => Object.fromEntries(Object.entries(colours).map(([k, v]) => [k, tint(v, where, amt)]));
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = [...L.keys, ...Object.keys(COL)];
const G = { 4: ["#ff9a30", 0.06], 3: ["#ff8a2a", 0.03], 2: ["#ff7a2a", 0], 1: ["#c0c8f4", 0.06], 0: ["#b4c4f6", 0.14], match: ["#ff8a2a", 0.02] };
export function grade() { let s = ""; for (const [l, w] of [[A, 1 - U], [B, U]]) { const [c, a] = G[l]; if (a * w > 0.005) s += `<rect width="${W}" height="${H}" fill="${l === 1 || l === 0 ? mix("#ffffff", c, clamp(a * w * 4)) : c}" ${l === 1 || l === 0 ? 'style="mix-blend-mode:multiply"' : `opacity="${n(a * w * 100) / 100}" style="mix-blend-mode:screen"`}/>`; } return s; }
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { INK, W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `dg${p}${UID++}`;
