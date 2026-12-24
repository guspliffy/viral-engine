// One drop, one coin (the Toyol): THE LOOK. Director, 23 Dec 2026. The keys toyol-monster-v2b, key-i1-v2, key-I4-v1, key-i7-v3 + cast-v1 are the truth (Jonny OKed them 13:55 Berlin); on folklore/look.mjs makeLook, the way of legend-lz-look.mjs.
// ============================== USAGE ==============================
//   import * as TY from "./legend-toy-look.mjs";   per frame: TY.resetIds(); TY.mood("lamp") FIRST; ... set, creature, people, props ...; one <svg viewBox="0 0 1080 1920"> with TY.defs();
//   order: set back -> creature / people -> set front -> light (screen) -> TY.grade() -> TY.vignette() -> TY.grain(seed)
//   mood(a, b = a, u = 0)   "lamp" (oil lamp gold + ice-blue moon: 1-6, 8, 34) | "morning" (gold sun lines: 7, 10) | "cold" (the lamp sinks, colder every night: 9, 11-14) | "sun" (the first sun line cuts the blue: 15, end of 24) |
//        "moon" (blue moon only: 17-23, 28-31) | "sea" (morning sea, jetty, green water: 25) | "rain" (grey evening: 26, 27) | "soft" (quiet morning: 32, 33). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour of a set / prop / person / creature comes from M or E; no hex elsewhere. (A missing colour: add a row HERE, one line, say so in your report.)
//      house: wall wallL (lamp-lit) wallD (shade) gapL (light in the plank gaps) beam beamD beamL floor floorL floorD floorGap (the black between the boards) wood woodD woodL (beds, table) iron ironL sheet sheetD sheetL matt mattD mattL (rush mat) glass
//             q1 .. q6 (the patchwork: red, ochre, blue-green, plum, leaf, cream) + q1D .. q6D (shade)   stitchQ
//      outside: night night2 moonDisc sky skyL sea seaD seaL foam deep deepL (under water) jetty jettyD jettyL thatch thatchD palm palmD rainC
//      it: hide hideD hideL (lit) hide2 (cold side) crust crustD (pale green) coin coinD coinL (worn silver-bronze) ear earD (torn leaf skin, dull mauve) gum gumD mouthIn tooth toothD claw clawL lip
//      people: skin skinS skinL blush lip2 (mouth of people) hair hairS sheen   pale paleS (Mama from night 3) grey greyS (Mama on day 5: grey and thin, still 30)
//             blouse blouseD blouseL blouseF (white flowers) sarong sarongD sarongL sarongB (indigo) vest vestD vestL patch check checkD checkR (Adi's green, dark, red) bag bagD (marble bag) cord
//      props: jar jarD jarL lidC lidCD (cloth lid) rstr rstrD (THE red string) stone stoneD stoneL lampM lampMD lampML (brass) bowlW bowlWD bowlWL (both bowls) rimB (hers) rimG (his) cloth clothD rice riceD silver silverD silverL (THE coin) glassB glassBL (marble) swirl swirl2 weed
//   E  constants: ink, white, iris, black (its eye) red (its pinpoint) redGlow blood bloodD bloodL (the ONE drop / dots) flame flameL rim (lamp) moonRim (ice blue) sunRim glint spit
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink #0f0e14 round every shape, 7-9 px at a big face, 5-6 px at a middle one (min 3.5 px), swelling and thinning; inner lines half of that. Cel shading in 2-3 flat tones with hand-cut edges, a thin ice-blue moon rim on the upper / outer
//   edge of everything at night, a thin lamp-gold rim from below. Muted, warm-and-teal, but never muddy: our films are richer in colour than the paintings; keep frame 0 at a mean luminance of 24-32 %.
// COLOUR WITH A MEANING: pure red exists only in its pinpoint, the blood drop / dots and the red string (and the thin check in his sarong, duller). Bright silver only on THE coin and its coin eye. Nothing else may take these two.
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#0f0e14";
export const MOODS = { lamp: 0, morning: 1, cold: 2, sun: 3, moon: 4, sea: 5, rain: 6, soft: 7 };
const TH = [0.35, 0, 0.75, 0.4, 0.95, 0, 0.45, 0.1];
const GRADE = ["#ffffff", "#fff8ea", "#eef2fb", "#ffffff", "#e6eefc", "#ffffff", "#eef0f2", "#fffaf0"];
// how a base colour turns in each mood: [towards, amount]; a row may override single moods below
const TURN = [null, ["#ffc46a", 0.12], ["#24466e", 0.16], ["#ffcf7a", 0.08], ["#1d4a80", 0.26], ["#ffe0a0", 0.06], ["#5a6c7c", 0.2], ["#ffd9a0", 0.07]];
const T2 = (a, w) => ({ cold: mix(a, "#4e6c94", w * 0.7), moon: mix(a, "#4a74ac", w), rain: mix(a, "#6d7d8c", w * 0.7) });          // skin and cloth keep their own colour, only a little moon
const D = (m, c) => ({ morning: m, soft: m, sea: m, ...(c ? { cold: c[0], moon: c[1], rain: c[2] } : {}) });                             // day value, then cold / moon / rain
const SRC = {
  wall: ["#4a3b36", D("#94663f", ["#38414e", "#2c4260", "#4d5158"])], wallL: ["#8a5b38", D("#c98f50", ["#5c5650", "#41628a", "#686a6c"])], wallD: ["#292a34", D("#5f4236", ["#212a3a", "#1a2a46", "#33373f"])], gapL: ["#6fb4d8", { morning: "#ffe9a4", soft: "#ffedbc", sun: "#ffdf80", moon: "#8fd0f0", rain: "#b4c0c8", sea: "#ffe9a4" }],
  beam: ["#4a342c", D("#7a5236", ["#343640", "#27374f", "#43444a"])], beamD: ["#241e24", D("#4a3230", ["#1a202c", "#142036", "#292c34"])], beamL: ["#7c573c", D("#b07c4a", ["#565660", "#446088", "#686a6e"])],
  floor: ["#6b4830", D("#a8703f", ["#474448", "#32486a", "#55565a"])], floorL: ["#b47a42", D("#dca25a", ["#7d6a58", "#5078a4", "#787a7c"])], floorD: ["#3a2a2a", D("#6e4834", ["#282c38", "#1f2f4c", "#383b42"])], floorGap: ["#0c0b10", D("#2a1c1c", ["#0a0c14", "#08101e", "#14161c"])],
  wood: ["#7a4c30", D("#a5683c", ["#5a4844", "#3e4c66", "#5f5a5a"])], woodD: ["#442c26", D("#6c4230", ["#322e34", "#232f48", "#3a3a40"])], woodL: ["#b27a48", D("#d79a58", ["#84705e", "#64809f", "#85837f"])], iron: "#2c2a30", ironL: "#6c6a72",
  sheet: ["#dcc49c", D("#f2e0ba", ["#b9bcc0", "#a4bcdc", "#bfc2c2"])], sheetD: ["#93806c", D("#c2a684", ["#767f90", "#6482ac", "#868c92"])], sheetL: ["#f6e2b8", D("#fff4d6", ["#dfe0de", "#d6e6f6", "#dfe0dc"])], matt: ["#b08a54", D("#d6ac68", ["#8a8272", "#6c8298", "#8d8a7e"])], mattD: ["#6e5438", D("#96733f", ["#555458", "#40587a", "#5d5e5e"])], mattL: "#d8b272", glass: ["#d8c79a", { moon: "#a9cbe4" }],
  q1: "#a63a40", q1D: "#6a2834", q2: "#cf9a48", q2D: "#8c6236", q3: "#3f7480", q3D: "#274a58", q4: "#74486a", q4D: "#482e48", q5: "#6d8a56", q5D: "#445c40", q6: "#e2cfa6", q6D: "#a08c78", stitchQ: "#241c20",
  night: ["#102440", { rain: "#4c5a66" }], night2: ["#2a5680", { rain: "#6f7d88" }], moonDisc: "#dff0f4", sky: ["#2a5680", { morning: "#f3cf90", soft: "#f0dcb4", sun: "#e8a868", sea: "#f2cc94", rain: "#7b8790", moon: "#1c4470", cold: "#1e3e60" }], skyL: ["#4c84ac", { morning: "#ffeec0", soft: "#fff2d4", sun: "#ffdc94", sea: "#ffeebc", rain: "#9ba6ac", moon: "#3a74a8" }],
  sea: ["#1c4a68", { morning: "#4e9a9a", soft: "#6aa8a4", sea: "#3f9a98", rain: "#5c6e78", sun: "#4a7c90" }], seaD: ["#123248", { morning: "#2f7078", sea: "#25707a", rain: "#44545e", soft: "#44828a" }], seaL: ["#5c9ab4", { morning: "#a6dcc8", sea: "#9adcc6", rain: "#8c9aa2", soft: "#b4dccc" }], foam: "#f0f4e6", deep: "#12565a", deepL: "#3fa392",
  jetty: "#9a6a44", jettyD: "#5c4038", jettyL: "#d8a064", thatch: ["#7a5c3a", { moon: "#34506e", rain: "#5c5c58" }], thatchD: ["#48382c", { moon: "#1f3450", rain: "#3c4044" }], palm: ["#2f5c4c", { moon: "#1f4a5c", morning: "#4c8a52", sea: "#4c8a52" }], palmD: ["#1c3a38", { moon: "#143448", morning: "#2f6044", sea: "#2f6044" }], rainC: "#c4d2da",
  hide: ["#5c5042", { cold: "#525049", moon: "#475258", morning: "#6c5c46", sun: "#6a5a44" }], hideD: ["#2f2a28", { cold: "#292b2e", moon: "#212c38", morning: "#3a302a" }], hideL: ["#94744a", { cold: "#84735a", moon: "#6c8490", sun: "#c49a58", morning: "#a8885a" }], hide2: ["#3f4a4c", { moon: "#34506a", cold: "#38485a" }], crust: ["#7d9a78", { moon: "#7aa49c" }], crustD: ["#4c6450", { moon: "#40646c" }],
  coin: ["#9a8e70", { morning: "#c2bba6", soft: "#c2bba6", sea: "#c2bba6", moon: "#8c9ca0", cold: "#928c78" }], coinD: ["#565040", { moon: "#46586a", cold: "#50504c" }], coinL: ["#cfc39c", { moon: "#c6dce2", cold: "#c6c4b0" }], ear: ["#76524e", { moon: "#5a5670" }], earD: ["#432e30", { moon: "#322f48" }], gum: "#4a2c30", gumD: "#281820", mouthIn: "#08060a", tooth: ["#dcc69a", { moon: "#cddade", cold: "#d6cbae" }], toothD: ["#9a7f58", { moon: "#7f94a4" }], claw: "#1c181c", clawL: "#6c6660", lip: ["#7a6048", { moon: "#5e6a72" }],
  skin: ["#d2905e", T2("#d2905e", 0.24)], skinS: ["#9c6048", T2("#9c6048", 0.3)], skinL: ["#edb47c", T2("#edb47c", 0.2)], blush: ["#c8644c", T2("#c8644c", 0.2)], lip2: ["#a04c44", T2("#a04c44", 0.2)], hair: ["#241c22", { moon: "#1a2234", cold: "#1e2028" }], hairS: "#120e14", sheen: ["#5a4a4e", { moon: "#4a6c90", cold: "#4c5a6c" }],
  pale: ["#dab490", T2("#dab490", 0.24)], paleS: ["#a07e70", T2("#a07e70", 0.3)], grey: ["#bdb4a4", T2("#bdb4a4", 0.24)], greyS: ["#837c7a", T2("#837c7a", 0.3)],
  blouse: ["#c65a68", T2("#c65a68", 0.24)], blouseD: ["#8a3a4e", T2("#8a3a4e", 0.28)], blouseL: ["#e48a88", T2("#e48a88", 0.2)], blouseF: ["#fbe8dc", T2("#fbe8dc", 0.2)], sarong: ["#8e5a34", T2("#8e5a34", 0.24)], sarongD: ["#5a3828", T2("#5a3828", 0.26)], sarongL: ["#d8a050", T2("#d8a050", 0.22)], sarongB: ["#37406a", T2("#37406a", 0.2)],
  vest: ["#ebdcba", T2("#ebdcba", 0.24)], vestD: ["#b39c86", T2("#b39c86", 0.3)], vestL: ["#fff2d6", T2("#fff2d6", 0.18)], patch: ["#a87e52", T2("#a87e52", 0.22)], check: ["#3f6a48", T2("#3f6a48", 0.22)], checkD: ["#28463a", T2("#28463a", 0.24)], checkR: ["#8c3a3c", T2("#8c3a3c", 0.2)], bag: ["#c8a878", T2("#c8a878", 0.2)], bagD: ["#8a6c4c", T2("#8a6c4c", 0.24)], cord: "#6a4c34",
  jar: ["#96543a", { moon: "#5c5668", cold: "#7a4c40", sea: "#7a6a50" }], jarD: ["#54302c", { moon: "#2e3450", sea: "#2f5450" }], jarL: ["#d08a58", { moon: "#9aaac0", sea: "#b4b080" }], lidC: ["#b9a27c", { moon: "#8296ac" }], lidCD: ["#786650", { moon: "#4c6080" }], rstr: "#c4202c", rstrD: "#7a1424", stone: ["#6c6a6c", { moon: "#5a7090", morning: "#8a8078" }], stoneD: ["#3e3c44", { moon: "#2c405e" }], stoneL: ["#9c9890", { moon: "#a0bcd4" }],
  lampM: "#a87434", lampMD: "#5c3c24", lampML: "#f0c060", bowlW: ["#e6dcc4", { moon: "#b8cce0", cold: "#c8ccc8" }], bowlWD: ["#a0927e", { moon: "#6c88ac", cold: "#808690" }], bowlWL: "#fffbea", rimB: ["#2f62a8", { moon: "#2a62b4" }], rimG: ["#3f8a52", { moon: "#3a8c70" }], cloth: ["#e8d6b0", { moon: "#b4c4d8" }], clothD: ["#a88e74", { moon: "#6e88ac" }], rice: "#fdf6e4", riceD: "#cfc4ae",
  silver: "#c4cbcc", silverD: "#6c7880", silverL: "#fbffff", glassB: ["#a4ccd4", { moon: "#8cc4e4" }], glassBL: "#f0fcff", swirl: "#c8403c", swirl2: "#3f8a9c", weed: "#4c7a48",
};
const NAMES = Object.keys(MOODS);
const TABLE = Object.entries(SRC).map(([k, v]) => { const base = Array.isArray(v) ? v[0] : v, o = Array.isArray(v) ? v[1] : {}; return [k, ...NAMES.map((m, i) => o[m] || (TURN[i] ? mix(base, TURN[i][0], TURN[i][1]) : base))]; });
export const E = { ink: INK, white: "#fbf4e6", iris: "#33201a", black: "#07060a", red: "#ff2a24", redGlow: "#ff5a40", blood: "#d8101c", bloodD: "#7c0814", bloodL: "#ff8a80", flame: "#ffb43c", flameL: "#fff2b8", rim: "#ffb45a", moonRim: "#8fdcf0", sunRim: "#ffe08c", glint: "#ffffff", spit: "#dce8e4", vig: "#08101c" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[2]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.night, M.night, mix(M.night, M.night2, 0.5), M.night2, M.night2];
const L = makeLook({ name: "toyol", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`toyol look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => [NAMES[A], NAMES[B], U];      // the two moods of this frame and the way between them (the house reads its light from it)
export function mood(a = "lamp", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.toyol = { sky: skyOf(M), fog: M.night2, fogC: M.night2, hills: [M.wallD, M.night], pag: [M.wallD, M.night], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `ty${p}${UID++}`;
