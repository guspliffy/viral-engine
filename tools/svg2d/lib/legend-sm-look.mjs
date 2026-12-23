// The Sandman, new version (Germany, the fake morning): THE LOOK. Director, 22 Dec 2026. Keys I1 / I2 / I5 / I7 + sheet are the truth; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as SM from "./legend-sm-look.mjs";   per frame: SM.resetIds(); SM.mood("night") FIRST; ... room back, people + him, room front, light ...; one <svg viewBox="0 0 1080 1920"> with SM.defs();
//   order: set back -> people + creature -> set front -> light (screen) -> SM.grade() -> SM.vignette() -> SM.grain(seed)
//   mood(a, b = a, u = 0)   "night" (moon violet + navy, small warm lantern: key-I1) | "gold" (the FALSE morning: honey light from ONE point, his lantern; far corners stay violet: key-I2) |
//                           "cold" (after the lantern is out: moon blue, bright enough to read) | "sack" (inside the sack: brown-black cloth, a hundred small glows: key-I5) |
//                           "sun" (the REAL morning: clear pale daylight from the window, everything loses its violet) | "nest" (red sunrise high over the roofs: key-I7). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour of a set, prop, person or cloth comes from M or E; no hex anywhere else.
//      room: wall wallLit wallD plaster plasterD beam beamL beamD floor floorLit floorD dark | bed bedL bedD bedPat (ochre tulips) bedHeart bedBird leaf | pillow pillowS pillowPat quR quRD quW quWD (quilt red / white checks) sheet
//            frame frameD (window) sky sky2 cloud moonDisc moonS roofs roofsD | clock clockD clockL face faceInk pend | rug1 rug2 rug3 | horse horseD horseR | doll dollR | chest chestD
//      people: skin skinS skinL blush lip white (eye) lash | hairM hairMS hairML (Mina, dark blond) hairE hairES hairEL (Emil, fair) hairW hairWS hairWL (mother, brown) | gown gownS gownL (nightshirts) | apron apronS dress dressS dressP
//      him: bone boneS boneD boneL (skin, neck, hands) soot (finger tips) crack hole (eye hollows, mouth) holeR (their rim) tooth gum | coat1 coat2 coat3 coat4 (four grey cloths) coatD coatDD coatPat button strap shoe
//      sack sackS sackD sackL sackR (rope) | owl children: fea feaS feaL feaD ring (bare skin round the eye) beak beakS beakL gape cap capS ow (nightshirt) owS | nest: twig twigL twigD berry nleaf | town: rf rfD wal win far
//      eyes (marbles): glass glassS glassL ball ballS  iris: brown brownD brownL blue blueD blueL green greenD greenL grey greyD greyL
//   E  constants: ink, sand, sandL, sandD, flame, flameCore, halo, glow (light of a marble), iron, brass, brassD, brassL, pupil, glint, fleck (Emil's gold fleck), blueFlame, moonRim (cold rim 3-4 px), lampRim (warm rim), sunRay, sunDisc, dust, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: sand gold (E.sand) belongs to HIM and the eyes; nothing else in "night" / "cold" is that warm. RED = the quilt only (and the last sun). No blood red anywhere.
// LINE RULE (the keys): one dark ink round every shape, 0.024 of the head's height wide (6-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for light.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#120c24";
export const MOODS = { night: 0, gold: 1, cold: 2, sack: 3, sun: 4, nest: 5 };
const TH = [0.7, 0.3, 0.8, 0.8, 0.1, 0.8];
const GRADE = ["#ffffff", "#fff4e2", "#f2f4ff", "#ffffff", "#ffffff", "#fff6f4"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
//  base colours as the keys paint them at night, by group; a mood = [multiply, toward, how much] per group (toward + much lifts, multiply darkens)
const SET = { wall: "#4b3f7c", wallLit: "#c98a4e", wallD: "#2c2456", plaster: "#9a7a80", plasterD: "#6b5268", beam: "#4a2a55", beamL: "#744468", beamD: "#2b1840", floor: "#40305f", floorLit: "#a8683c", floorD: "#271b42", dark: "#120d33",
  bed: "#1f5566", bedL: "#3b8088", bedD: "#143a4c", bedPat: "#e09a34", bedHeart: "#c2434a", bedBird: "#ecc9a2", leaf: "#6f8f5a", pillow: "#ead2b8", pillowS: "#bb98a0", pillowPat: "#3f6f80", quR: "#b03a4a", quRD: "#7a2440", quW: "#ecd3b8", quWD: "#b8939c", sheet: "#e8d6c6",
  frame: "#2c5a72", frameD: "#173650", clock: "#7a4030", clockD: "#4c2432", clockL: "#a8624a", face: "#f0dcbc", faceInk: "#2c1c38", pend: "#d99638", rug1: "#a83a48", rug2: "#e0b070", rug3: "#33548a", horse: "#ead0ac", horseD: "#b08c7c", horseR: "#b0404a", doll: "#ecc4a0", dollR: "#a83848", chest: "#24566a", chestD: "#163c50" };
const SKY = { sky: "#141650", sky2: "#2b48a0", cloud: "#4a4a9c", moonDisc: "#f4ecc6", moonS: "#cfc39a", roofs: "#4a2c50", roofsD: "#241844" };
const PEOPLE = { skin: "#f3b48a", skinS: "#cf8570", skinL: "#ffd0a4", blush: "#e8856c", lip: "#a8483e", white: "#fbf2e2", lash: "#3a1f30", hairM: "#b57838", hairMS: "#7e4a30", hairML: "#d9a052", hairE: "#dca350", hairES: "#a86c3c", hairEL: "#f6cf7c", hairW: "#6a4030", hairWS: "#45283a", hairWL: "#9a6440",
  gown: "#ecdccb", gownS: "#b59fb0", gownL: "#fdf2e2", apron: "#efe4d2", apronS: "#c0acb4", dress: "#5f7f9c", dressS: "#3f5678", dressP: "#dfe6ea" };
const HIM = { bone: "#b7a398", boneS: "#7b6878", boneD: "#4a3a56", boneL: "#d8c8b4", soot: "#372a46", crack: "#5b4a5c", hole: "#07040f", holeR: "#4a3a50", tooth: "#efe4c8", gum: "#3a2038", coat1: "#6f6480", coat2: "#8a7c8a", coat3: "#574c6a", coat4: "#786c7e", coatD: "#463a58", coatDD: "#241a38", coatPat: "#a99da6", button: "#d9cdb8", strap: "#6b3f34", shoe: "#1c1430",
  sack: "#855030", sackS: "#5a3230", sackD: "#371d2a", sackL: "#b0744a", sackR: "#a87a48" };
const OWL = { fea: "#cdb8b4", feaS: "#8f7a8c", feaL: "#eadbd0", feaD: "#584a66", ring: "#7f6e8c", beak: "#d8b184", beakS: "#9c7460", beakL: "#f0d2a6", gape: "#2c1238", cap: "#efdcd4", capS: "#b59cac", ow: "#dccaca", owS: "#93809a", twig: "#7a4a34", twigL: "#a86c44", twigD: "#44263a", berry: "#e0a03a", nleaf: "#4f8088", rf: "#8e3848", rfD: "#5a2440", wal: "#d9b8a4", win: "#ffc864", far: "#2b2f6c" };
const EYES = { glass: "#8d86b4", glassS: "#574f86", glassL: "#eef4ff", ball: "#f8ead2", ballS: "#cdb4ac", brown: "#8a4a22", brownD: "#4c2418", brownL: "#c47c38", blue: "#4f8fd0", blueD: "#28508e", blueL: "#a8dcf4", green: "#6f8c4a", greenD: "#3c5230", greenL: "#a9bc6c", grey: "#8c94a4", greyD: "#525a6e", greyL: "#c4ccd4" };
//             night                 gold                         cold                          sack                          sun                          nest
const T_SET = [["#ffffff", "#ffffff", 0], ["#ffe6c0", "#ffb648", .14], ["#b4c4f4", "#2a3c90", .1], ["#a080a0", "#1a0f2a", .3], ["#fff4dc", "#ffe9c4", .3], ["#e8c0d0", "#2a1448", .15]];
const T_SKY = [["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#a8d8f4", .8], ["#ffffff", "#5a2468", .22]];
const T_PEO = [["#fbeef0", "#2c1c50", .02], ["#fff2dc", "#ffc068", .08], ["#e2e0f6", "#2a3a88", .05], ["#e0bcc0", "#1a0f2a", .1], ["#ffffff", "#fff0d4", .1], ["#f0c0c8", "#3a1850", .1]];
const T_HIM = [["#ffffff", "#ffffff", 0], ["#fff0d8", "#ffbc5c", .08], ["#bccaf4", "#28387e", .1], ["#c0a0b0", "#1a0f2a", .2], ["#ffffff", "#fff0d4", .08], ["#f4c4cc", "#3a1850", .1]];
const T_EYE = [["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#e8ecff", "#ffffff", .05], ["#ffffff", "#ffd890", .06], ["#ffffff", "#ffffff", .06], ["#ffe8e0", "#ffffff", 0]];
const T_OWL = [["#e4e0f8", "#2a2468", .06], ["#fff2e0", "#ffc070", .08], ["#ccd4f8", "#2a3a88", .1], ["#d0a8b8", "#1a0f2a", .2], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0]];
const TABLE = [];
for (const [G, T] of [[SET, T_SET], [SKY, T_SKY], [PEOPLE, T_PEO], [HIM, T_HIM], [OWL, T_OWL], [EYES, T_EYE]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
export const E = { ink: INK, sand: "#f7b92c", sandL: "#ffe28a", sandD: "#c07a1c", flame: "#ffc14e", flameCore: "#fff6cc", halo: "#ff9f3a", glow: "#ffb83c", iron: "#2c2034", brass: "#c98d35", brassD: "#7c4c25", brassL: "#f6cf78", pupil: "#0c0716", glint: "#fffdf2", fleck: "#ffcf4a", blueFlame: "#a8dcf4", moonRim: "#8fb8f0", lampRim: "#ffc36a", sunRay: "#ffe7ae", sunDisc: "#f4453c", dust: "#fff2cc", vig: "#0e0a26" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[1], v[0], v[2]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.7), M.sky2];
const L = makeLook({ name: "sandman2", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`sandman look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "night", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.sandman2 = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.roofsD, M.sky], pag: [M.roofsD, M.sky], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `sm${p}${UID++}`;
