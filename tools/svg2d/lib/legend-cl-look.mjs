// We don't have a clown (USA): THE LOOK. Director, 24 Dec 2026. Truth = design/ref/clown-big-v2, key-i1-v1 (people, room) + DESIGN.md; on folklore/look.mjs makeLook.
// ============================== USAGE ==============================
//   import * as CL from "./legend-cl-look.mjs";   per frame: CL.resetIds(); CL.mood("tv") FIRST; ... set back, people + clown, set front, light ...; one <svg viewBox="0 0 1080 1920"> with CL.defs(); then CL.grade() + CL.vignette() + CL.grain(seed)
//   mood(a, b = a, u = 0)   "tv" (1-7: blue TV light in a teal room) | "lamp" (8-17: Toby's room, one small orange moon lamp in a violet-blue night) | "stairs" (18-23: dark hall, phone light, a weak bulb) |
//                           "dark" (24, 25, 29B: near black, one thin blue line under the door) | "snow" (26: police blue on snow) | "warm" (27-33: brown and gold, one lamp).  u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour comes from M or E; no hex anywhere else.
//      house: wall wallL wallD pat (wallpaper mark) ceil corn (cornice) cornD skirt skirtD carpet carpetL carpetD dent | sofa sofaL sofaD | wood woodL woodD | door doorL doorD frame frameD brass brassD | rail railD step stepL stepD runner runnerD | shade shadeD | photo paper
//      party: bR bRD bRL (red balloon) bY bYD bYL (yellow) bB bBD bBL (blue) garl1 garl2 garl3 garl4 string
//      Toby's room: kwall kwallL kwallD kpat bed bedL bedD sheet sheetD pillow pillowD toy toyD
//      neighbour: nwall nwallL nwallD npat chair chairL chairD curt curtL curtD rug rugD rugL ncarp ncarpL ncarpD wet (prints)
//      outside: sky sky2 snow snowD snowL house houseD tree treeD step2
//      phone: case caseD caseL
//      Jess: skin skinS skinL blush lip white lash hair hairS hairL sweat sweatS sweatL (mustard) jean jeanS jeanL sock sockS | Toby: tskin tskinS tskinL tblush tlip ring (under his eyes) thair thairS thairL pyj pyjS pyjL rocket | policeman: pskin pskinS pskinL phair phairS phairL coat coatS coatL cap | mother (photo): mskin mskinS mhair mdress
//      clown: mask maskS maskD maskL crack dia (blue diamonds) diaS smile smileD | hood hoodS hoodL | glove gloveS gloveD gloveL dirt | bone (dry wrist) boneS | thread stitch
//             patches: duck duckF (yellow bird) train trainF moonP moonF rab rabF knit knitF check checkF teal tealF sand sandF plum plumF bear bearF | shoe shoeS shoeL shoe2 lace
//      star blanket: star starS starD starL starF (yellow stars) starFS
//   E  constants: ink, hole (black of eyes and heart), eye (wet white) eyeV (red veins) iris pupil, steel steelD steelL (needle), blackThread, rim (ice blue, on the clown always), rimWarm, tv, tvL, screen, screenL, red (battery, hang up) green, lampPool, bulb, police, policeR, wetL, tear, glint, vig
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// COLOUR RULES: blue cloth with YELLOW STARS is only Toby's blanket. Mustard is only Jess. Red is small and rare (one balloon, his thin smile, the battery). Never a red balloon alone. No blood.
// LINE RULE: one dark warm ink round every shape, 0.022 of the head's height wide (6-9 px at k 300, min 3.5), swelling and thinning; inner lines half of that. Flat tones: base + one hard-edged shadow shape + few light strokes + fine grain. Gradients only for light.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#120e18";
export const MOODS = { tv: 0, lamp: 1, stairs: 2, dark: 3, snow: 4, warm: 5 };
const TH = [0.6, 0.65, 0.8, 0.95, 0.4, 0.15];
const GRADE = ["#ffffff", "#ffffff", "#ffffff", "#ffffff", "#ffffff", "#fff8ea"];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };
const SET = { wall: "#37707a", wallL: "#5b9aa0", wallD: "#224a54", pat: "#4b8890", ceil: "#6b8c94", corn: "#a8b8b4", cornD: "#66807f", skirt: "#a8b0a8", skirtD: "#677674", carpet: "#4a6478", carpetL: "#6b889c", carpetD: "#2f4356", dent: "#26384a", sofa: "#3f7a50", sofaL: "#64a06a", sofaD: "#264e38",
  wood: "#8a5a3c", woodL: "#b98256", woodD: "#54342a", door: "#c8c0a8", doorL: "#eae2c8", doorD: "#8c8878", frame: "#d8d0b8", frameD: "#948e80", brass: "#d8a848", brassD: "#8c6428", rail: "#9a6440", railD: "#5c3828", step: "#a47450", stepL: "#cc9a6c", stepD: "#6a4636", runner: "#8a4048", runnerD: "#5a2a38", shade: "#d8c8a0", shadeD: "#9a8868", photo: "#e8dcc0", paper: "#f0e8d4" };
const PARTY = { bR: "#c4453a", bRD: "#7e2830", bRL: "#ee7c68", bY: "#e0ae38", bYD: "#96702a", bYL: "#fadc80", bB: "#4470b0", bBD: "#2a4676", bBL: "#84aee0", garl1: "#c85a48", garl2: "#dcae48", garl3: "#4f84b4", garl4: "#6aa468", string: "#e8e0d0" };
const KID = { kwall: "#6474ac", kwallL: "#8a98cc", kwallD: "#424e80", kpat: "#7c8cc0", bed: "#b07a4e", bedL: "#d8a270", bedD: "#74492f", sheet: "#e8e0d4", sheetD: "#a8a0b0", pillow: "#f4ead8", pillowD: "#b0a4b0", toy: "#c08850", toyD: "#80542e" };
const NEI = { nwall: "#a8723c", nwallL: "#d09a58", nwallD: "#6e4628", npat: "#b98448", chair: "#8a4a34", chairL: "#b87050", chairD: "#56291f", curt: "#7a5030", curtL: "#a87848", curtD: "#48301f", rug: "#a04a38", rugD: "#6c2e28", rugL: "#d08858", ncarp: "#8a6240", ncarpL: "#ac8256", ncarpD: "#5e4030", wet: "#3a2c2c" };
const OUT = { sky: "#1a2450", sky2: "#3a5088", snow: "#b8cce8", snowD: "#7c94c0", snowL: "#eef6ff", house: "#5c6c84", houseD: "#38445e", tree: "#24344c", treeD: "#162236", step2: "#98a8c4" };
const PHONE = { case: "#3a3e4a", caseD: "#1e2028", caseL: "#747c90" };
const PEOPLE = { skin: "#b87446", skinS: "#84492c", skinL: "#e0a070", blush: "#b85a40", lip: "#8c3c34", white: "#fbf4e8", lash: "#1c1216", hair: "#46291f", hairS: "#2a1716", hairL: "#7c4c34", sweat: "#dca62e", sweatS: "#9c6c20", sweatL: "#f8d06a", jean: "#4a6ea4", jeanS: "#2e476e", jeanL: "#7498c8", sock: "#ece4d6", sockS: "#a49ca4",
  tskin: "#d69a6c", tskinS: "#a0644a", tskinL: "#f6c89c", tblush: "#d47858", tlip: "#a04c40", ring: "#7c5a70", thair: "#5c3a26", thairS: "#38221c", thairL: "#906040", pyj: "#a4d09c", pyjS: "#6c9670", pyjL: "#d0ecc4", rocket: "#d8604c",
  pskin: "#e0a684", pskinS: "#a86c58", pskinL: "#fccaa8", phair: "#8c8480", phairS: "#5c5658", phairL: "#bcb4ac", coat: "#32426c", coatS: "#1e2844", coatL: "#54689c", cap: "#28345a", mskin: "#dca078", mskinS: "#a86c50", mhair: "#6c4228", mdress: "#e07858" };
const CLOWN = { mask: "#d9cfae", maskS: "#a8997a", maskD: "#6e6250", maskL: "#f4ecd0", crack: "#2a2220", dia: "#4f6f8c", diaS: "#344c64", smile: "#7a2320", smileD: "#4a1618", hood: "#74727c", hoodS: "#4a4854", hoodL: "#9c9aa4", glove: "#d4ccbc", gloveS: "#948c88", gloveD: "#5e585a", gloveL: "#f4eee0", dirt: "#75614a", bone: "#a08a6c", boneS: "#665442", thread: "#17131a", stitch: "#17131a",
  duck: "#4c7c5c", duckF: "#e0b444", train: "#9c3a34", trainF: "#d8a04c", moonP: "#33487e", moonF: "#dce0e8", rab: "#c07c8c", rabF: "#f0ccd0", knit: "#a84c5c", knitF: "#d88088", check: "#cc9c40", checkF: "#8c6428", teal: "#3c7c80", tealF: "#6cacac", sand: "#a08c68", sandF: "#c8b48c", plum: "#6c4878", plumF: "#a07cac", bear: "#7c5234", bearF: "#b88454", shoe: "#8a5a38", shoeS: "#54342a", shoeL: "#b8845a", shoe2: "#3c5078", lace: "#d8ccb0" };
const STAR = { star: "#2f5fa8", starS: "#1f3f78", starD: "#142a54", starL: "#5a8ad0", starF: "#f0c23b", starFS: "#b08428" };
//             tv                      lamp                     stairs                   dark                     snow                     warm
const T_SET = [["#8cb0e0", "#1c3c84", .16], ["#a8a4d8", "#2c2a6c", .2], ["#8c90c0", "#1a1c48", .3], ["#6a78b4", "#10142e", .42], ["#a0b8ec", "#2c50b0", .16], ["#ffffff", "#ffb858", .05]];
const T_THI = [["#b4c8ee", "#28488c", .12], ["#d8c4c8", "#3a306c", .14], ["#a8acd4", "#22244c", .22], ["#8490c0", "#161a38", .34], ["#c0d0f4", "#3458b4", .12], ["#ffffff", "#ffc468", .04]];
const T_KID = [["#8cb0e0", "#1c3c84", .16], ["#dcb4b4", "#38285c", .16], ["#8c90c0", "#1a1c48", .3], ["#6a78b4", "#10142e", .42], ["#a0b8ec", "#2c50b0", .16], ["#ffffff", "#ffb858", .05]];
const T_OUT = [["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0], ["#ffffff", "#ffffff", 0]];
const T_PEO = [["#c8d8f8", "#2c4c98", .07], ["#f0d0bc", "#4a2c60", .08], ["#c4c8ec", "#26284c", .12], ["#a0aad4", "#1a2040", .2], ["#c8d8fc", "#2c50b0", .08], ["#fff8ee", "#ffb050", .05]];
const T_CLO = [["#c4d4f4", "#1c3068", .1], ["#e8ccc0", "#34245c", .1], ["#c0c4e8", "#1c1e44", .14], ["#a4b0dc", "#141a38", .2], ["#ffffff", "#ffffff", 0], ["#f4e0cc", "#4c2c1c", .1]];
const TABLE = [];
for (const [G, T] of [[SET, T_SET], [PARTY, T_THI], [KID, T_KID], [NEI, T_SET], [OUT, T_OUT], [PHONE, T_THI], [PEOPLE, T_PEO], [CLOWN, T_CLO], [STAR, T_PEO]]) for (const [k, v] of Object.entries(G)) TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
// colours that a mood must not turn: his mask stays bone (never flesh), her sweater stays mustard
const FIX = { mask: { tv: "#c0c4b0", lamp: "#cfc19a", stairs: "#b6b29c", dark: "#9a9c98", warm: "#cdbd94" }, maskS: { tv: "#838a82", lamp: "#93836a", stairs: "#767470", dark: "#5e6470", warm: "#94805e" }, maskD: { tv: "#474f54", lamp: "#544a42", stairs: "#434148", dark: "#30343f", warm: "#54432f" }, maskL: { tv: "#e6ecdc", lamp: "#f0e6c0", stairs: "#dedac4", dark: "#c0c6c8" },
  glove: { lamp: "#c4b9a0", stairs: "#a8a59c", dark: "#8c9098" }, gloveS: { lamp: "#80766a", stairs: "#6c6a70", dark: "#545a68" }, gloveL: { lamp: "#e6dcc4" }, hood: { lamp: "#6c6672", dark: "#4c5060" }, hoodS: { lamp: "#403b4a", dark: "#2c303e" }, star: { tv: "#2c5298", lamp: "#345aa0", stairs: "#2c4c8c", dark: "#24406f", warm: "#2f5a9c" }, starS: { warm: "#1f3c70" }, starD: { warm: "#152848" }, starF: { dark: "#a48c48", stairs: "#c8a444" },
  sweat: { tv: "#c8a044", dark: "#8c7440" }, sweatS: { tv: "#806a3c", dark: "#54482f" }, sweatL: { tv: "#ecc878", dark: "#b49c60" } };
for (const r of TABLE) if (FIX[r[0]]) for (const [m, v] of Object.entries(FIX[r[0]])) r[1 + MOODS[m]] = v;
export const E = { ink: INK, hole: "#08060a", eye: "#cfc0a4", eyeV: "#9c2c30", iris: "#7c8c8a", pupil: "#0a080c", steel: "#b8c4d0", steelD: "#5c6878", steelL: "#f8fcff", blackThread: "#0e0b10", rim: "#9fd0ff", rimWarm: "#ffc888", tv: "#7fb2e6", tvL: "#cfe8ff", screen: "#dcecff", screenL: "#ffffff", red: "#e8362e", green: "#3cb45c", lampPool: "#ffa850", bulb: "#ffe0a0", police: "#3c74ff", policeR: "#ff4838", wetL: "#ffe4b8", tear: "#cfe6ff", glint: "#fffdf2", vig: "#0c0a18" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[5], v[0], v[3]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.sky, M.sky, mix(M.sky, M.sky2, 0.4), mix(M.sky, M.sky2, 0.7), M.sky2];
const L = makeLook({ name: "clown", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`clown look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });
export function mood(a = "tv", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.clown = { sky: skyOf(M), fog: M.sky2, fogC: M.sky2, hills: [M.treeD, M.sky], pag: [M.treeD, M.sky], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `cl${p}${UID++}`;
