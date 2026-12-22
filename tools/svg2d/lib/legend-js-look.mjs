// Jiangshi (China, a dead father comes home for one night): THE LOOK. Director, 22 Dec 2026. Keys I1-v2 / I7 + the father's sheet are the truth; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as JS from "./legend-js-look.mjs";   per frame: JS.resetIds(); JS.mood("dead") FIRST; ... room back, people, room front, light ...; one <svg viewBox="0 0 1080 1920"> with JS.defs();
//   order: set back -> people + father -> set front -> breath -> light (screen) -> JS.grade() -> JS.vignette() -> JS.grain(seed)
//   mood(a, b = a, u = 0)   "night" (1-8: violet-blue room, a small candle from below, cold snow light through the door) | "hush" (9-10: the same room, quieter, a little warmer) | "awake" (11-20: the warmest place of the film, honey candle) |
//                           "dead" (21-33: blue has won, the candle is a stub, the shadows are black-violet but the figures stay readable) | "last" (34-37: snow blue, one weak lamp dish, almost tender). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else (missing one? add it to the table here, in your own group).
//      room (R1 tunes): wall wallLit wallD (clay) dado dadoPat post postD postL beam beamD plank plankD floor floorLit floorD joint mat matD matPat table tableD tableLit coffin coffinD coffinL door doorD doorL iron
//            window frost quilt quiltD quiltA quiltB quiltC pillow stool stoolD basket basketD jar jarD jarPat straw | coat coatD (his winter coat) bowl bowlD tallow tallowD (candle) cloth clothS (folded white cloth) bird birdS (paper sparrow)
//      outside: night night2 snow snowD snowLit sky star tree roof
//      people (H1 / B1 tune): skin skinS skinL blush lip white (eye) | hair hairS sheen | girl: jac jacD jacPat jacPatD trou trouD shoe thread (white mourning thread) | mom: blo bloD bloPat skirt skirtD band bandS (white mourning band) wax (the gold spot at her temple, 36-37) |
//            walker: och ochD ochPat hatS hatSD whair whairS wskin wskinS | Mom's warmth gone: paleF paleS lipP
//      father (D1 tunes): robe robeD robeL cloud cloudD trim trimD scale scaleL patch patchT lining | waxF waxS waxL (asleep) warmF warmS warmL (awake) deadF deadS deadL (empty) | gum tooth toothS maw frostF drip vein ice iceL (his cold rim) claw clawL clawD (the dark hands of 21-37) bandB
//      paper: pap papS papL red redD (the painted strokes)     breath: air airS airL
//   E  constants: ink, flame, flameCore, halo, ember, emberCore, char, brass, brassD, brassL, iris, irisWarm (his eyes awake), deadEye (his eyes empty, a faint glow), pin (pinpoint), glint, tear, smoke, rim (warm edge), snowRim (cold edge), throat (stolen breath deep in his throat)
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULE: the yellow paper is the only strong yellow, the red strokes on it the only red. Breath is the lightest thing in every picture; after it his eyes and teeth.
// LINE RULE (the keys): one dark ink round every shape, 0.026 hh wide (7-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine paper grain. No gradients except lamp light.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#150f22";
export const MOODS = { night: 0, hush: 1, awake: 2, dead: 3, last: 4 };
const TH = [0.7, 0.5, 0.2, 0.9, 0.6];
const GRADE = ["#fbf4fb", "#ffffff", "#ffffff", "#f0f0ff", "#f4f4ff"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
//  base colours under a neutral lamp, by group; a mood = [multiply, toward, how much] per group
const SET = { wall: "#7a668e", wallLit: "#c98a6c", wallD: "#463a6a", dado: "#2f7f8c", dadoPat: "#e0b25a", post: "#8a4a40", postD: "#552c36", postL: "#b8705a", beam: "#4a3a66", beamD: "#2c2450", plank: "#383060", plankD: "#241e48", floor: "#6a6a94", floorLit: "#a8826e", floorD: "#454474", joint: "#2c2a54",
  mat: "#a8704e", matD: "#7a4a44", matPat: "#8a5a48", table: "#6a4250", tableD: "#43294a", tableLit: "#b87850", coffin: "#8a6250", coffinD: "#5a3c48", coffinL: "#b08a68", door: "#2c8492", doorD: "#1a5a74", doorL: "#4aa6a8", iron: "#2a2444", window: "#7ea6d8", frost: "#e8f2ff",
  quilt: "#7a5a8a", quiltD: "#4c3a68", quiltA: "#b0705a", quiltB: "#4a7a94", quiltC: "#d0a868", pillow: "#c8b8b0", stool: "#8a5644", stoolD: "#56343e", basket: "#a8744c", basketD: "#6e4640", jar: "#8a6a5a", jarD: "#5a4250", jarPat: "#d0a070", straw: "#c8a060",
  coat: "#5a6088", coatD: "#383c62", bowl: "#b8c4d8", bowlD: "#6c7aa4", tallow: "#f2dcae", tallowD: "#c08a5c", cloth: "#e8e2ee", clothS: "#a8a2c4", bird: "#eee2d2", birdS: "#b8a2b4" };
const SKY = { night: "#14205a", night2: "#2a4aa8", snow: "#8fb0f0", snowD: "#4a6cc4", snowLit: "#d4e4ff", sky: "#1c2e78", star: "#dfeaff", tree: "#232a62", roof: "#24326e" };
const PEOPLE = { skin: "#f0bd90", skinS: "#cd8d6c", skinL: "#fcd3a8", blush: "#e4886c", lip: "#b05048", white: "#fbf5ea", hair: "#1b1428", hairS: "#100b1a", sheen: "#443e66", jac: "#8e3f66", jacD: "#602a50", jacPat: "#ecb48a", jacPatD: "#c4806c", trou: "#363358", trouD: "#23203e", shoe: "#1e1a2e", thread: "#f4eee4",
  blo: "#62779c", bloD: "#435478", bloPat: "#b4c4dc", skirt: "#33334f", skirtD: "#222138", band: "#f0e8e2", bandS: "#bcb2c0", wax: "#d6b560", och: "#b8803e", ochD: "#7c5232", ochPat: "#8f6a4c", hatS: "#d2a85c", hatSD: "#96703c", whair: "#cfc8d2", whairS: "#948ca4", wskin: "#d39a70", wskinS: "#a26a52", paleF: "#d8c6bc", paleS: "#a08d9c", lipP: "#8d7488" };
const SKINK = new Set("skin skinS skinL blush lip white band thread wax whair wskin wskinS paleF paleS lipP".split(" ")), PSKIN = Object.fromEntries(Object.entries(PEOPLE).filter(([k]) => SKINK.has(k)));   // faces and hands stay warmer than the cloth (sampled off the keys)
const DAD = { robe: "#2b3870", robeD: "#1a2249", robeL: "#46589a", cloud: "#8c8cc0", cloudD: "#5f62a0", trim: "#e0a03c", trimD: "#a06a2c", scale: "#5a62a4", scaleL: "#e0a03c", patch: "#8a8494", patchT: "#d8b070", lining: "#141a38", waxF: "#dcc084", waxS: "#a5844c", waxL: "#f2dea8", warmF: "#e8b482", warmS: "#c08258", warmL: "#f8d2a2",
  deadF: "#bdb692", deadS: "#77765c", deadL: "#dcd8b4", gum: "#3a2c36", tooth: "#ead9a8", toothS: "#b8985e", maw: "#120c16", frostF: "#e4f0ff", drip: "#bcd8f8", vein: "#5c6a88", ice: "#84c6fa", iceL: "#dcf2ff", claw: "#34344e", clawL: "#8a8cae", clawD: "#0e0b18", bandB: "#3c4684" };
const PAP = { pap: "#fac43a", papS: "#cc8a2a", papL: "#ffe388", red: "#d23a28", redD: "#942422" };   // C1: the only strong yellow, the only red
const AIR = { air: "#f2f7ff", airS: "#b6cdf0", airL: "#ffffff" };   // C1: the breath keeps its white in every mood
//             night                       hush                        awake                       dead                        last
const T_SET = [["#dccffa", "#1e1a58", .05], ["#e4d2ec", "#2a1c50", .05], ["#ffead0", "#ffb060", .07], ["#c0caff", "#1e2e86", .09], ["#c4cefc", "#223890", .09]];
const SET_FIX = { door: { 2: "#2f8f94" }, doorD: { 2: "#1f6474" }, doorL: { 2: "#5ab4ae" }, dado: { 2: "#348a90" } };   // teal stays teal in the honey light (mood index -> colour)
const T_SKY = [["#ffffff", "#ffffff", 0], ["#f0f0ff", "#ffffff", 0], ["#d8dcff", "#1c2050", .1], ["#e8f0ff", "#ffffff", 0], ["#f4f8ff", "#ffffff", 0]];
const T_PEO = [["#f0e2f2", "#241c58", .05], ["#f8ecec", "#2a1c50", .03], ["#fff8ec", "#ffb868", .04], ["#d6daf6", "#1c2466", .09], ["#e4e8fa", "#24307c", .06]];
const T_SKN = [["#f8ecf0", "#241c58", .03], ["#fbf0ec", "#2a1c50", .02], ["#fff8ec", "#ffb868", .04], ["#e2deee", "#1c2466", .06], ["#f0ebf0", "#24307c", .035]];
const T_DAD = [["#f4eaf2", "#241c58", .04], ["#f8f0ec", "#2a1c50", .02], ["#fff8ec", "#ffb868", .03], ["#dce2f6", "#1c2466", .05], ["#dee6fa", "#24307c", .06]];
const T_PAP = [["#fdf2ee", "#241c58", .02], ["#fdf4ec", "#2a1c50", .01], ["#fffaf0", "#ffb868", .02], ["#eef0f8", "#1c2466", .04], ["#eef2fa", "#24307c", .04]];
const T_AIR = [["#fbf9ff", "#1e1a58", .02], ["#fffaff", "#2a1c50", .01], ["#fffdf6", "#ffb868", .02], ["#f0f4ff", "#1c2466", .02], ["#f6f9ff", "#24307c", .01]];
const TABLE = [];
for (const [G, T] of [[SET, T_SET], [SKY, T_SKY], [PEOPLE, T_PEO], [PSKIN, T_SKN], [DAD, T_DAD], [AIR, T_AIR], [PAP, T_PAP]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
for (const r of TABLE) if (SET_FIX[r[0]]) for (const [i, c] of Object.entries(SET_FIX[r[0]])) r[+i + 1] = c;
export const E = { ink: INK, flame: "#ffc14e", flameCore: "#fff6cc", halo: "#ff9f3a", ember: "#ffb347", emberCore: "#fff1b0", char: "#1a0f16", brass: "#c98d35", brassD: "#7c4c25", brassL: "#f6cf78", iris: "#1b1020", irisWarm: "#5a3018", deadEye: "#eef6f2", pin: "#0c0810", glint: "#fffdf4", tear: "#e8f4ff", smoke: "#c0bcd4", rim: "#ffbe66", snowRim: "#9dbcff", throat: "#dff4ff", vig: "#0e0a24" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[2], v[2], v[3]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.night, M.night, mix(M.night, M.night2, 0.4), mix(M.night, M.night2, 0.7), M.night2];
const L = makeLook({ name: "jiangshi", src, sky: skyOf, vig: 0.14 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`jiangshi look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "night", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.jiangshi = { sky: skyOf(M), fog: M.night2, fogC: M.night2, hills: [M.tree, M.night], pag: [M.tree, M.night], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `js${p}${UID++}`;
