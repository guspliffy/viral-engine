// Which one is your dog? (the licked hand, USA): THE LOOK. Director, 26 Dec 2026. Truth = design/ref/p1 (room, girl, light), p2 (dogs), p7 (the thing), p5 + p8 (two girls) + DESIGN.md; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as LH from "./legend-lh-look.mjs";   per frame: LH.resetIds(); LH.mood("lamp") FIRST; ... set back, people + dogs, set front, light ...; one <svg viewBox="0 0 1080 1920"> with LH.defs(); then LH.grade() + LH.vignette() + LH.grain(seed)
//   mood(a, b = a, u = 0)   "lamp" (0-22 s: bedside lamp + warm hall, slate-blue boards) | "floor" (24-40 s: the lamp lies on the floor, light from below, hall still open) |
//                           "shut" (41-72 s: door shut, colder and darker, only the lamp on the floor) | "open" (74 s to the end: hall light and floor lamp) | "hall" (20, 30, 39: we stand in the hall, warm yellow-brown).  u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      room: board boardL boardD (painted boards of walls and slope) boardLine | beam beamL beamD | floor floorL floorD floorLine | frame frameL frameD (door frame) door doorL doorD | iron ironL ironD (bed) rail railD (wooden side rail)
//            sheet sheetL sheetD | qred qblue qgreen qgold qplum qcream qpat qstitch (quilt patches, all muted) | rug1 rug2 rug3 rug4 rugD (rings of the braided rug) | shade shadeL shadeD (lamp) wood woodL woodD (lamp foot, table, toys) | brass brassL brassD (key, tag)
//            night night2 moon (window) | hwall hwallL hwallD hfloor hfloorL hfloorD (hall) | black (under the bed) paper toy toyD
//      girl: skin skinS skinL blush freck lip mouth white lash iris (grey-green) | hair hairS hairL (copper) | pyj pyjS pyjL cloud cloudS button | plast plastS plastL (the plaster) | sole
//      dog:  fur furS furL furD (sandy) | cream creamS (muzzle, chest, brows) | patch patchS patchL (over HIS LEFT eye, ears too) | collar collarS collarL | nose noseL gum gumL tongue tongueS tongueL tooth toothS | dogEye (brown iris) claw
//      the thing: wfur wfurS wfurL wfurD (the same coat, wet and dead) hide hideS hideL (grey-pink skin where the fur has gone) rawS
//   E  constants: ink, black, pupil, glint, wet, wetL (drops, spit, shine), rim (ice blue, thin, on the thing always), rimWarm, lampCore, lampPool, hallPool, tear, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: the yellow plaster and the red collar are the only strong colours in the room (quilt and rug stay muted, copper hair is warm but softer than both). Nothing looks like blood: gums black to dark plum, tongue dusty pink, skin of the thing grey-pink, never red.
// LINE RULE: one dark warm ink round every shape, 0.022 of the head's height wide (6-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for light.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#15101a";
export const MOODS = { lamp: 0, floor: 1, shut: 2, open: 3, hall: 4, old: 5, oldday: 6 };   // old, oldday: the look back at the legend (40-46), a faded brown print by night and by morning; only the red collar keeps its colour
const TH = [0.35, 0.65, 0.9, 0.7, 0.4, 0.75, 0.35];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const ROOM = { board: "#7f8fa3", boardL: "#b4bfc4", boardD: "#4c5a72", boardLine: "#33405a", beam: "#7a563f", beamL: "#a87c56", beamD: "#4a3430", floor: "#9a6a45", floorL: "#c8935f", floorD: "#5e4034", floorLine: "#3c2a28", frame: "#8d9aa6", frameL: "#c2c8c4", frameD: "#56637a", door: "#a3aca8", doorL: "#cfd2c4", doorD: "#66707c",
  iron: "#4d4642", ironL: "#94857a", ironD: "#2a2628", rail: "#7c5840", railD: "#46322c", shade: "#f2dca6", shadeL: "#fff4d0", shadeD: "#c89a5c", wood: "#8a5a38", woodL: "#c08a56", woodD: "#523428", brass: "#d0a040", brassL: "#f8dc88", brassD: "#806028", night: "#1c2c5c", night2: "#344c88", moon: "#f4eecc", black: "#0b0a12", paper: "#dcd2b8", toy: "#a87848", toyD: "#6c4a34" };
const CLOTH = { sheet: "#dde0dc", sheetL: "#f8f6ea", sheetD: "#98a4b4", qred: "#94685f", qblue: "#64788c", qgreen: "#6f8270", qgold: "#ac9870", qplum: "#766070", qcream: "#d8ccb0", qpat: "#ece0c4", qstitch: "#f0e8d0", rug1: "#96705f", rug2: "#6c8484", rug3: "#c0a478", rug4: "#5c6484", rugD: "#3f3a4c" };
const HALL = { hwall: "#e0b058", hwallL: "#f8d88c", hwallD: "#a87438", hfloor: "#b87c42", hfloorL: "#e4ac64", hfloorD: "#74492c" };
const GIRL = { skin: "#f2bd98", skinS: "#c4836c", skinL: "#ffdcbc", blush: "#e08a74", freck: "#b86c4c", lip: "#b85c54", mouth: "#5c2430", white: "#fbf6ea", lash: "#2c1a1c", iris: "#6c9480", hair: "#b4532c", hairS: "#743024", hairL: "#e08848", pyj: "#8fb4d4", pyjS: "#5a7ca4", pyjL: "#bcd8ec", cloud: "#f4f6f4", cloudS: "#b4c4d8", button: "#f0ead8", plast: "#f6c21c", plastS: "#bc8414", plastL: "#ffe878", sole: "#e4a080" };
const DOG = { fur: "#d4ac70", furS: "#96704c", furL: "#f0d29a", furD: "#604632", cream: "#ecdab4", creamS: "#b09874", patch: "#7c4e30", patchS: "#4c2e24", patchL: "#a8744a", collar: "#c02c30", collarS: "#7c1c28", collarL: "#ec6c5c", nose: "#241c22", noseL: "#6c6470", gum: "#2c1a24", gumL: "#5c3a48", tongue: "#d48488", tongueS: "#9c5464", tongueL: "#f0b4ac", tooth: "#f2e8cc", toothS: "#b8a480", dogEye: "#7c4820", claw: "#3a3034" };
const THING = { wfur: "#9c7e56", wfurS: "#5e4a3a", wfurL: "#ccb080", wfurD: "#33282a", hide: "#b49a94", hideS: "#74606a", hideL: "#dcc8bc", rawS: "#54424e" };
//             lamp                     floor                    shut                     open                     hall
const T_ROOM = [["#e4e4ea", "#2c3c74", .1], ["#c4cce0", "#22305c", .2], ["#a4b0d0", "#182450", .28], ["#ccd0dc", "#28345c", .16], ["#e8dcc8", "#4c3428", .1]];
const T_CLO = [["#f0ece8", "#34406c", .07], ["#d8d8e4", "#2a3460", .14], ["#c0c6dc", "#202a54", .2], ["#dcdce0", "#2c3860", .1], ["#f4e8d4", "#54382c", .08]];
const T_HAL = [["#ffffff", "#ffffff", 0], ["#e8d8d0", "#54342c", .16], ["#a088a0", "#241c38", .4], ["#fff4e0", "#ffb850", .05], ["#f4e8d8", "#6c4428", .1]];
const T_PEO = [["#fff4ea", "#40406c", .03], ["#f4e4dc", "#3c3460", .08], ["#e0dce8", "#2c2c58", .13], ["#fcecdc", "#443858", .05], ["#fff0d8", "#ffb050", .05]];
const T_DOG = [["#fff6e8", "#40406c", .03], ["#f4e6da", "#3c3460", .08], ["#e0dce6", "#2c2c58", .13], ["#fcecdc", "#443858", .05], ["#fcead0", "#7c4c24", .07]];
const T_THI = [["#e4e4ec", "#24284c", .1], ["#e8e0e4", "#24284c", .1], ["#e0e0ec", "#1c2448", .12], ["#ece4e4", "#24284c", .1], ["#ece0d0", "#3c2a24", .1]];
const TABLE = [];
// the faded print: every colour becomes its brightness on a ramp from brown-black to old paper. Another girl: pale fair hair, no freckles, a plain nightdress, no plaster; a plain blanket; another dog: black
const OLD = { hair: "#e4d4a8", hairS: "#a08c64", hairL: "#fff6d8", freck: "#f2bd98", qred: "#8c8a88", qblue: "#84868a", qgreen: "#888a86", qgold: "#94928c", qplum: "#7e7c80", qcream: "#9c9a94", qpat: "#94928c", qstitch: "#a8a6a0",
  fur: "#4c443e", furS: "#2a2422", furL: "#74685c", furD: "#161212", cream: "#5c5248", creamS: "#342c28", patch: "#342c28", patchS: "#1c1816", patchL: "#584c42", pyj: "#d8d2c8", pyjS: "#908a82", pyjL: "#f2eee4", cloud: "#d8d2c8", cloudS: "#908a82", button: "#b0aaa0", plast: "#f2bd98", plastS: "#c4836c", plastL: "#ffdcbc", iris: "#4c4440", night: "#2a3a60", board: "#8a8478", boardL: "#b8b2a4" };
const faded = (v, lo, g, hi) => { const p = rgb(v), y = (0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2]) / 255; return mix(lo, hi, clamp(y ** g)); };
for (const [G, T] of [[ROOM, T_ROOM], [CLOTH, T_CLO], [HALL, T_HAL], [GIRL, T_PEO], [DOG, T_DOG], [THING, T_THI]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a)), faded(OLD[k] ?? v, "#17100c", 1.25, "#e6cfa4"), faded(OLD[k] ?? v, "#2a1f18", 0.95, "#f6e8c8")]);
// colours a mood must not turn: plaster and collar stay the signs, the lamp burns, black stays black
const all = (v) => [v, v, v, v, v, v, v];
const five = (v) => [v, v, v, v, v], FIX = { plast: five("#f6c21c"), plastS: five("#b87e18"), collar: ["#c02c30", "#b82a30", "#ac2a34", "#bc2c30", "#c02c2e", "#a82a2c", "#b83434"], collarS: [null, null, null, null, null, "#6c1a20", "#7c2224"], collarL: [null, null, null, null, null, "#d85c50", "#e87468"], shade: all("#f6dda0"), shadeL: all("#fff6d6"), shadeD: all("#d09c58"), black: all("#0b0a12") };
for (const r of TABLE) if (FIX[r[0]]) FIX[r[0]].forEach((v, i) => { if (v) r[1 + i] = v; });
export const E = { ink: INK, black: "#09080f", pupil: "#0c0a10", glint: "#fffdf2", wet: "#b4d0dc", wetL: "#f0fbff", rim: "#9cd4ff", rimWarm: "#ffc070", lampCore: "#fffbe4", lampPool: "#ffc268", hallPool: "#ffcc6c", tear: "#cfe8fa", vig: "#0c0a1c" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[2]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.night, M.night, mix(M.night, M.night2, 0.4), mix(M.night, M.night2, 0.7), M.night2];
const L = makeLook({ name: "lickedhand", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`licked hand look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "lamp", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.lickedhand = { sky: skyOf(M), fog: M.night2, fogC: M.night2, hills: [M.night, M.night], pag: [M.night, M.night], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => "";
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `lh${p}${UID++}`;
