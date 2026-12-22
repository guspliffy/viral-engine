// The Unquiet Grave (England, Rose of wet clay): THE LOOK. Director, 22 Dec 2026. Keys I1 / I2 / I3 / I6 / I7 + rose-sheet-v2 are the truth; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as UG from "./legend-ug-look.mjs";   per frame: UG.resetIds(); UG.mood("cold") FIRST; ... set back, people, set front, light ...; one <svg viewBox="0 0 1080 1920"> with UG.defs();
//   order: set back -> people + Rose -> set front -> light (screen) -> UG.grade() -> UG.vignette() -> UG.grain(seed)
//   mood(a, b = a, u = 0)   "tender" (1-7: big moon, violet-blue night, warm skin) | "cold" (8-18: the same night, colder, teal) | "lamp" (19-20: gold lamp in the cottage) |
//                           "bed" (21-24: moon stripe + one candle, violet corners) | "lantern" (25-28: Nell's lantern only). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour of a set, prop, person or cloth comes from M or E; no hex anywhere else.
//      sky: night night2 (low, lighter) nightHi (top) cloud haze (mist) moonDisc moonPit halo star
//      yard: grass grassD grassL grassFar grassTip daisy daisyC stone stoneD stoneL lichen wall wallD wallL yew yewD yewL needle needleD berry church churchD churchL croof churchWin iron ironL
//      earth: soil1 (top, warm) soil2 soil3 soil4 (deep) soilD (void round her) clod clodL pebble pebbleD root rootD
//      home: plaster plasterD plasterL beam beamD beamL floor floorD floorL (line: floorD) curtain curtainD curtainPat wframe wframeD wframeL glass glass2 bedwood bedwoodD bedwoodL pillow pillowD pillowPat
//            qred qblue qgreen qgold qplum qcream (quilt patches) qstitch | table tableD tableL chest chestD chestPat rug rugD rugPat jug jugPat lavender plate plateD bread soup door doorD doorL
//      people: skin skinS skinL blush red (rims of cried eyes) lip white (eye) iris | hair hairS hairL (brother and sister: the same fair hair) | tom: shirt shirtS vest vestD vestL trou trouD boot band (mourning band) coat coatD coatL coatIn |
//            nell: gown gownS gownL bootN bootND ribbon shawl shawlD shawlPat
//      rose: clay clayS clayL clayD (crack edge) hole (inside a hole) rim (raised rim of a hole) mouth mouthD | rhair rhairD rhairL | dress dressS dressD dirt dirtD
//   E  constants: ink, flame, flameCore, halo, glowSpot (light through a hole), brass, brassD, brassL, glint, tear, tearL, milk (onion tear), eyeSick (stage 2-3 eyeball), pupil, coldLight (the point in the hollow), rootLight, leaf, leafD,
//      steel, steelL, onion, onionD, onionL, onionIn, wax, waxD, rim (warm light edge), moonRim (cold light edge), vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// THE RED RULE: her MOUTH is the only soft warm red in the film (M.mouth, the same at every stage). Berries, quilt and brick are duller. Earth on her is cold dark brown (M.dirt), never red-brown: it must not look like blood.
// LINE RULE (the keys): one dark ink round every shape, 0.026 hh wide (6-9 px, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine paper grain. No gradients except light.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#14101f";
export const MOODS = { tender: 0, cold: 1, lamp: 2, bed: 3, lantern: 4 };
const TH = [0.25, 0.6, 0.15, 0.7, 0.75];
const GRADE = ["#ffffff", "#f2f8fa", "#ffffff", "#f8f2fc", "#fbf2f4"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
//  base colours as the keys paint them, by group; a mood = [multiply, toward, how much] per group
const SKY = { night: "#212a78", night2: "#3f4796", nightHi: "#161b52", cloud: "#4a4a9c", haze: "#4c6da0", moonDisc: "#f4eecb", moonPit: "#cfcfa6", halo: "#4d5aa6", star: "#d8dcf4" };
const YARD = { grass: "#1f6670", grassD: "#143f52", grassL: "#4a9184", grassFar: "#1d4a66", grassTip: "#86b487", daisy: "#f4ecd6", daisyC: "#e0a13c", stone: "#626389", stoneD: "#41426a", stoneL: "#8a8bae", lichen: "#c8963c", wall: "#474e82", wallD: "#2e3363", wallL: "#6a70a4", yew: "#5a3a45", yewD: "#35243a", yewL: "#7e5250", needle: "#28566a", needleD: "#163650", berry: "#b23a48",
  church: "#4f5490", churchD: "#363a72", churchL: "#7076b0", croof: "#33407e", churchWin: "#f6b04a", iron: "#2c2a4a", ironL: "#6f78ae" };
const EARTH = { soil1: "#7a4038", soil2: "#643036", soil3: "#4f2a42", soil4: "#38203f", soilD: "#241630", clod: "#7d4a40", clodL: "#a06a52", pebble: "#5d5a86", pebbleD: "#3f3a62", root: "#ecd9b4", rootD: "#b99a7c" };
const HOME = { plaster: "#6a4a72", plasterD: "#46315c", plasterL: "#96688a", beam: "#744248", beamD: "#492b3e", beamL: "#9c5c4c", floor: "#7a4252", floorD: "#4d2a45", floorL: "#a85e52", curtain: "#8a3450", curtainD: "#5e2446", curtainPat: "#e09a4c", wframe: "#2f7f8c", wframeD: "#1d5470", wframeL: "#5cb0ac", glass: "#26317e", glass2: "#3c4a9c",
  bedwood: "#2c6474", bedwoodD: "#1b4258", bedwoodL: "#4c8e94", pillow: "#eed6b4", pillowD: "#c0a090", pillowPat: "#4a6a94", qred: "#a8403c", qblue: "#34407e", qgreen: "#2f6456", qgold: "#d8963c", qplum: "#743058", qcream: "#e8cfa6", qstitch: "#f0dcb8", table: "#9a5a3c", tableD: "#663840", tableL: "#c8804a", chest: "#2c6474", chestD: "#1b4258", chestPat: "#e09a4c",
  rug: "#3a3474", rugD: "#28245a", rugPat: "#c8506a", jug: "#ecd8b0", jugPat: "#3f7486", lavender: "#8a78c0", plate: "#efe2c6", plateD: "#b8a898", bread: "#c8843c", soup: "#c8703a", door: "#7a4a44", doorD: "#4d2e3c", doorL: "#a4684e" };
const PEOPLE = { skin: "#f4b084", skinS: "#cf8468", skinL: "#ffcf9e", blush: "#e58a6a", red: "#d4625c", lip: "#b8584a", white: "#fbf4e6", iris: "#3a6a9c", hair: "#dd9a3e", hairS: "#a5642c", hairL: "#f6c562", shirt: "#f0e2ce", shirtS: "#c2ab9e", vest: "#7a4638", vestD: "#50303a", vestL: "#9a6048", trou: "#4a3646", trouD: "#30243a", boot: "#4a2f34", band: "#1b182c",
  coat: "#6c4038", coatD: "#432a36", coatL: "#8c5846", coatIn: "#392442", gown: "#f2dfc0", gownS: "#c6a990", gownL: "#fff0d6", bootN: "#5a3834", bootND: "#38242e", ribbon: "#a04a58", shawl: "#4c7868", shawlD: "#30504e", shawlPat: "#86a88a" };
const ROSE = { clay: "#c3bcb8", clayS: "#8b8593", clayL: "#e2dcd2", clayD: "#4f4758", hole: "#171022", rim: "#d9cfc4", mouth: "#8e3b41", mouthD: "#5c2334", rhair: "#7a3c32", rhairD: "#4a2430", rhairL: "#a85a40", dress: "#e6d3b4", dressS: "#b59a88", dressD: "#7f6a70", dirt: "#4a3d34", dirtD: "#2f2730" };
//            tender                      cold                         lamp                         bed                          lantern
const T_SKY = [["#ffffff", "#ffffff", 0], ["#d8f0f4", "#0c3c5c", .14], ["#e4e4f8", "#1a1c50", .06], ["#f2f2ff", "#1a1c50", .04], ["#d4d4f0", "#141440", .16]];
const T_YARD = [["#ffffff", "#ffffff", 0], ["#d4eef0", "#0c3448", .1], ["#d8d8f0", "#1a1c50", .12], ["#d8d8f0", "#1a1c50", .12], ["#c8c8e8", "#141440", .2]];
const T_EARTH = [["#ffffff", "#ffffff", 0], ["#d8d8ec", "#1a1c3c", .1], ["#ffe8d0", "#c87840", .06], ["#e4dcf4", "#241640", .08], ["#ecd8dc", "#30183c", .1]];
const T_HOME = [["#ffffff", "#ffffff", 0], ["#d8e0f0", "#182848", .1], ["#ffecd0", "#ffa850", .12], ["#e0d8f4", "#241c58", .1], ["#e8c8d4", "#2c1440", .12]];
const T_PEO = [["#fff6f0", "#ffffff", 0], ["#dcecf2", "#1c3c5c", .06], ["#fff4e4", "#ffb050", .05], ["#f2e6f2", "#2c2058", .04], ["#ffe8d4", "#c86830", .05]];
const T_ROSE = [["#ffffff", "#ffffff", 0], ["#dcecee", "#1c4454", .05], ["#e8e4f0", "#2c2458", .06], ["#ece6f2", "#2c2458", .04], ["#f2e2dc", "#402040", .05]];
const TABLE = [];
for (const [G, T] of [[SKY, T_SKY], [YARD, T_YARD], [EARTH, T_EARTH], [HOME, T_HOME], [PEOPLE, T_PEO], [ROSE, T_ROSE]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
export const E = { ink: INK, flame: "#ffb93e", flameCore: "#fff3c4", halo: "#ffa03a", glowSpot: "#ffe08a", brass: "#c98d35", brassD: "#6e4430", brassL: "#f6cf78", glint: "#fffdf4", tear: "#a9dcf6", tearL: "#f0fbff", milk: "#d9e2c8", eyeSick: "#dcd9a8", pupil: "#0e0a16", coldLight: "#9fe4ff", rootLight: "#f4e6c4", leaf: "#8a9a3c", leafD: "#56682e",
  steel: "#aeb8cc", steelL: "#eef3fa", onion: "#c98a3e", onionD: "#8c5630", onionL: "#eebc6c", onionIn: "#f3efd8", wax: "#f2dfb8", waxD: "#c09a72", rim: "#ffbe66", moonRim: "#7fe0dc", vig: "#0e0a20" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[1]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.nightHi, M.nightHi, M.night, mix(M.night, M.night2, 0.6), M.night2];
const L = makeLook({ name: "unquietgrave", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`unquiet grave look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "cold", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.unquietgrave = { sky: skyOf(M), fog: M.night2, fogC: M.night2, hills: [M.wallD, M.night], pag: [M.wallD, M.night], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `ug${p}${UID++}`;
