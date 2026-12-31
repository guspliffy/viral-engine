// The Red Envelope (Taiwan, the paper bride): THE LOOK. Director, 22 Dec 2026. Keys I1b / I4 / I6 / I8 + bride-sheet are the truth; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as RE from "./legend-re-look.mjs";   per frame: RE.resetIds(); RE.mood("threat") FIRST; ... room back, people, room front, light ...; one <svg viewBox="0 0 1080 1920"> with RE.defs();
//   order: set back -> people + creature -> set front -> light (screen) -> RE.grade() -> RE.vignette() -> RE.grain(seed)
//   mood(a, b = a, u = 0)   "lane" (night street, amber lanterns, violet shadows) | "door" (at the family's open door, warm) | "calm" (home, honey gold) | "threat" (home, violet corners) | "fire" (orange from below) |
//                           "after" (lamp out: moon blue + embers). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour of a set, prop, person or cloth comes from M or E; no hex anywhere else.
//      room: wall wallLit wallD plank (line) post postD beam beamD floor floorLit floorD mat matD matPat table tableD tableLit shelf shelfD lattice latticeD door doorD doorL iron cabinet cabinetD curtain curtainD
//            pot potPat jar jarD crate crateD cloth clothPat bowl bowlPat rice | night night2 moonDisc cloud leaf leafD leafLit petal petalC
//      lane: stone stoneD stoneLit house houseD houseLit roof roofD roofRim win lantern lanternL lanternD
//      people: skin skinS skinL blush lip white (eye) | hair hairS sheen | jun: shirt shirtD vest vestD trou trouD shoe | lin: blo bloD bloPat bloC skirt skirtD tie | mother: plum plumD gskirt gskirtD ghair (grey strands) mflower |
//            father: coat coatD fhair fhairS
//      paper (Mei, and a living person turning): paper paperS paperL crease cheek plip | red redD redDD redL gold goldD goldL lace laceD laceHole glove gloveS bamboo bambooD
//   E  constants: ink, flame, flameCore, halo, ember, emberCore, char, brass, brassD, brassL, glass, ring, ringL, ringD, iris, glint, tear, smoke, rim (warm lamp edge), moonRim, laneRim
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// RED RULE: red / redD / redDD / redL belong to Mei only (envelope, dress, sash, veil, small shoes, a sleeve that turns to paper). Nothing else in the film is red; lanterns are amber.
// LINE RULE (the keys): one dark ink round every shape, 0.026 hh wide (7-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine paper grain. No gradients except lamp light.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#170e20";
export const MOODS = { lane: 0, door: 1, calm: 2, threat: 3, fire: 4, after: 5 };
const TH = [0.6, 0.35, 0.2, 0.7, 0.9, 0.5];
const GRADE = ["#fbf1f6", "#ffffff", "#ffffff", "#f6eaf4", "#fff2e4", "#eef0ff"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
//  base colours as the keys paint them, by group; a mood = [multiply, toward, how much] per group
const SET = { wall: "#8a4a36", wallLit: "#c57a42", wallD: "#5a2f38", plank: "#3f2230", post: "#7c4030", postD: "#4c2830", beam: "#74402f", beamD: "#43242e", floor: "#6a4050", floorLit: "#b8703e", floorD: "#432a44",
  mat: "#b98449", matD: "#8a5c3c", matPat: "#7c4e34", table: "#8f4a2f", tableD: "#5c2c2c", tableLit: "#d5853e", shelf: "#84462f", shelfD: "#552c2e", lattice: "#4c2c38", latticeD: "#2e1c30", door: "#6b4a5a", doorD: "#47324a", doorL: "#8a6468", iron: "#2e2238",
  cabinet: "#77402f", cabinetD: "#4c2830", curtain: "#5f7a78", curtainD: "#3f5560", pot: "#e6dcc4", potPat: "#3e5fa0", jar: "#4a67a4", jarD: "#30467c", crate: "#b9813f", crateD: "#855530", cloth: "#dfe4e2", clothPat: "#4b74b4", bowl: "#ece4d2", bowlPat: "#3e62a8", rice: "#fdf7e8" };
const SKY = { night: "#18194e", night2: "#2c55a8", moonDisc: "#f0ecd2", cloud: "#3b3a86", leaf: "#4f7f4c", leafD: "#24403f", leafLit: "#86ae62", petal: "#fbf6e8", petalC: "#f0a83a" };
const LANE = { stone: "#40356e", stoneD: "#2a2152", stoneLit: "#b5764e", house: "#3a2a55", houseD: "#241a3e", houseLit: "#8c5548", roof: "#3b3f7e", roofD: "#252450", roofRim: "#6a78c8", win: "#f0a55c", lantern: "#f7b257", lanternL: "#ffe2a0", lanternD: "#c0732f" };
const PEOPLE = { skin: "#efb587", skinS: "#cf8c64", skinL: "#fbcb9c", blush: "#e58e6a", lip: "#b5443c", white: "#fbf3e4", hair: "#1c1230", hairS: "#120b20", sheen: "#4a3a72", shirt: "#ecdcc0", shirtD: "#c5a98c", vest: "#b87b30", vestD: "#84531f", trou: "#38325f", trouD: "#241f44", shoe: "#2a2036",
  blo: "#6f9fcf", bloD: "#4a74a6", bloPat: "#f8f1e4", bloC: "#eab14a", skirt: "#23605f", skirtD: "#164245", tie: "#eab14a", plum: "#6a3a5e", plumD: "#472642", gskirt: "#7c7484", gskirtD: "#575064", ghair: "#8d869a", mflower: "#f6f0e2", coat: "#37507e", coatD: "#243658", fhair: "#7d788c", fhairS: "#57526a" };
const MEI = { paper: "#f1dfc6", paperS: "#d4b899", paperL: "#fdf2de", crease: "#a98a72", cheek: "#ea7f7c", plip: "#c5262f", red: "#c4282f", redD: "#8f1a28", redDD: "#5e0f1e", redL: "#de4638", gold: "#f0a532", goldD: "#bf7420", goldL: "#ffd070", lace: "#f7e9dc", laceD: "#d9bcae", laceHole: "#8f1a28", glove: "#f8f0e2", gloveS: "#cfc0b2", bamboo: "#cf9448", bambooD: "#8c5a2c" };
//            lane                         door                        calm                       threat                       fire                        after
const T_SET = [["#8a7ac0", "#1c1640", .2], ["#ffeccf", "#ffb050", .06], ["#ffffff", "#ffffff", 0], ["#dcbcd8", "#2a1a50", .1], ["#f0a88a", "#4a1420", .14], ["#8e96e4", "#2a2e80", .24]];
const T_SKY = [["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#e4dcf4", "#18194e", .08], ["#e8c8d8", "#18194e", .08], ["#f4f6ff", "#ffffff", 0]];
const T_LANE = [["#ffffff", "#ffffff", 0], ["#ffe8d8", "#c87848", .12], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0]];
const T_PEO = [["#f6e6ee", "#2c1c50", .03], ["#fff6ea", "#ffb868", .04], ["#ffffff", "#ffffff", 0], ["#f3e2ee", "#2c1c50", .04], ["#ffe6cc", "#ff8a3c", .06], ["#d2d6f8", "#2c2c78", .07]];
const T_MEI = [["#f8eaf0", "#2c1c50", .02], ["#fff6ea", "#ffb868", .03], ["#ffffff", "#ffffff", 0], ["#f8eaf0", "#2c1c50", .03], ["#fff0dc", "#ff8a3c", .05], ["#d0d2f4", "#28286c", .08]];
const TABLE = [];
for (const [G, T] of [[SET, T_SET], [SKY, T_SKY], [LANE, T_LANE], [PEOPLE, T_PEO], [MEI, T_MEI]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
export const E = { ink: INK, flame: "#ffc14e", flameCore: "#fff6cc", halo: "#ff9f3a", ember: "#ffb347", emberCore: "#fff1b0", char: "#1a0f16", brass: "#c98d35", brassD: "#7c4c25", brassL: "#f6cf78", glass: "#ffdf9c", ring: "#f4b42e", ringL: "#fff3b8", ringD: "#a8661c", iris: "#1b1020", glint: "#fffdf4", tear: "#e8f4ff", smoke: "#c8b8cc", rim: "#ffbe66", moonRim: "#a9c0ff", laneRim: "#7f74e0", vig: "#120a22" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[2], v[2], v[3]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.night, M.night, mix(M.night, M.night2, 0.4), mix(M.night, M.night2, 0.7), M.night2];
const L = makeLook({ name: "redenvelope", src, sky: skyOf, vig: 0.14 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`red envelope look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "threat", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.redenvelope = { sky: skyOf(M), fog: M.night2, fogC: M.night2, hills: [M.leafD, M.night], pag: [M.leafD, M.night], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `re${p}${UID++}`;
