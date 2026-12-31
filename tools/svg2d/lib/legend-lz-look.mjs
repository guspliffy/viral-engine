// La Lechuza, new version: THE LOOK. Director, 22 Dec 2026. The five keys + the creature sheet are the truth (Jonny: "Yes, exactly like this"); on folklore/look.mjs makeLook, the way of legend-say-look.mjs.
// ============================== USAGE ==============================
//   import * as LZ from "./legend-lz-look.mjs";   per frame: LZ.resetIds(); LZ.mood("candle") FIRST; ... set, creature, people, props ...; one <svg viewBox="0 0 1080 1920"> with LZ.defs();
//   order: set back -> creature / people -> set front -> light (screen) -> LZ.grade() -> LZ.vignette() -> LZ.grain(seed)
//   mood(a, b = a, u = 0)   "candle" (inside, orange, violet night in the window: 1-5) | "moon" (yard, bright calm violet: 6) | "threat" (yard, blue-violet: 7-15) | "warm" (lamp from the open door: 16, 17) |
//        "cold" (the lie is out: 18, 19) | "home" (the warmest: 20) | "lane" (night, one amber window: 21-23). u 0..1 = the way from a to b. Returns M.
//   M  colours after the last mood(), always the same object. Every colour of a set / prop / person / creature comes from M or E; no hex elsewhere. (A missing colour: add a row HERE, one line, say so in your report.)
//      inside: wall wallL (candle-lit) wallD (shade) plaster (crack) tile tileB tileY tileL (line) shutter shutterL shutterD iron ironL floor floorD floorL rugA rugB rugC wood woodD woodL cradle cradleD cradleL cradleF (painted flower) cloth clothD
//      outside: night night2 cloud moonDisc moonD owall owallL owallD (violet adobe) ground groundD groundL viga vigaD vigaL nopal nopalD fruit agave agaveD boug bougD leaf leafD pot potD sheet sheetD sheetL
//      both: chili chiliD basket basketD basketL marig (marigold) lit litL (window / door light) litD
//      her: feat featD featL gold goldD down (bald patch) downD | mask maskS maskL hollow neckD | gum mouthIn | rib ribD | leg legD legL claw clawL | quill quillD | str (sock string)
//      people: skin skinS skinL (children) gskin gskinS gskinL (Grandma) blush lip hair hairS sheen ghair ghairS ghairL gown gownD gownL gdress gdressD gdressL shawl shawlD shawlL cord cordD nshirt nshirtD (Nico) nsleeve nsleeveD nsleeveL (neighbour)
//      props: sock sockD sockL (Nico's red) blank blankD blankL (the baby blanket) featG featGD featGL (the golden feather) candle candleD
//   E  constants: ink, white, iris, eye (her black), glint, tooth toothD, beak, flame flameL, rim (candle), moonRim (cyan), stitch (red cross-stitch), stitchB, ribbon ribbonD, tear, socks [[light, dark, pattern] x 5] (the old faded baby socks), rattle rattleD
//   ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, lerp, clamp, n, uid(prefix)   the painter's marks (folklore/look.mjs headers)
// LINE RULE (the keys): one dark ink #15101f round every shape, 7-9 px at k 400, 5-6 px at k 250 (0.02 hh, min 3.5 px), swelling and thinning; inner lines half of that. Cel shading in 2-3 flat tones with hand-cut edges, a thin moon rim (cyan) or candle rim (amber).
// Deterministic: hash seeds only; no random, no wall clock.
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";
const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const INK = "#15101f";
export const MOODS = { candle: 0, moon: 1, threat: 2, warm: 3, cold: 4, home: 5, lane: 6 };
const TH = [0.3, 0.35, 0.85, 0.15, 1, 0, 0.7];
const GRADE = ["#ffffff", "#ffffff", "#eef0fb", "#fff8ee", "#dfe6fa", "#ffffff", "#f6f4fd"];
// how a base colour turns in each mood: [towards, amount]; a row may override single moods below
const TURN = [null, ["#3a36a0", 0.08], ["#23288a", 0.2], ["#ffb055", 0.1], ["#1f3a92", 0.32], ["#ffbe6a", 0.1], ["#2a2a8c", 0.12]];
const SKINT = (a, w) => ({ threat: mix(a, "#5b4f9a", w), cold: mix(a, "#5a62ac", w * 1.35), moon: mix(a, "#6a5aa0", w * 0.6), lane: mix(a, "#5b4f9a", w * 0.7) });
const SRC = {
  wall: "#b9493f", wallL: "#dd7a42", wallD: "#74304c", plaster: "#8c3740", tile: ["#ead8c2", { cold: "#a9b0d8", threat: "#bdb6d6", moon: "#cfc0d6", lane: "#c6bbd8" }], tileB: "#3c59ae", tileY: "#e5a23a", tileL: "#7d5a74",
  shutter: ["#2f9893", { threat: "#2a7f8e", cold: "#28708e", lane: "#2c8890" }], shutterL: ["#58bfb0", { threat: "#46a3aa", cold: "#4691ae" }], shutterD: ["#1f5d70", { cold: "#1c4568" }], iron: "#4a2f3e", ironL: "#8a6470",
  floor: "#ab4637", floorD: "#712d41", floorL: "#d56a40", rugA: "#6c2f60", rugB: "#c4364a", rugC: "#e4c290", wood: "#7e3a37", woodD: "#512532", woodL: "#ab5a42", cradle: "#8f3f2d", cradleD: "#5d2632", cradleL: "#bd6236", cradleF: "#ec9a34", cloth: "#f0dcc0", clothD: "#c09a96",
  night: ["#17115c", { cold: "#101a5e", threat: "#150f55", home: "#1c1566" }], night2: ["#352a94", { cold: "#273d94", threat: "#2f2788" }], cloud: ["#443a9e", { cold: "#3550a4" }], moonDisc: ["#f5e4b4", { cold: "#e4ecf0", threat: "#f2e6c6" }], moonD: ["#dcc296", { cold: "#b9c6da" }],
  owall: ["#6150b6", { cold: "#4354b0", threat: "#5548ac", warm: "#7a56b0" }], owallL: ["#8272d4", { cold: "#6b86d4", warm: "#d08a6a" }], owallD: ["#40348e", { cold: "#2b3a88", threat: "#372e82" }], ground: ["#62519a", { cold: "#42539c", threat: "#554790", warm: "#7c5894" }], groundD: ["#43377a", { cold: "#2c3a7c" }], groundL: ["#9a80bc", { cold: "#7f97cc", warm: "#e09a6c" }],
  viga: ["#7a3b40", { cold: "#4e3c62" }], vigaD: ["#4c2636", { cold: "#2f2850" }], vigaL: ["#a65a4c", { cold: "#77628a" }], nopal: ["#4f8060", { cold: "#3f6f7c" }], nopalD: ["#30524e", { cold: "#264664" }], fruit: "#d64f6c", agave: ["#3d6a74", { cold: "#335c80" }], agaveD: ["#27425e", { cold: "#1f365e" }], boug: "#d6418e", bougD: "#8f2b72", leaf: "#3c6e58", leafD: "#244642", pot: "#b14a38", potD: "#742f3f",
  sheet: ["#f1ddd0", { cold: "#c2cdec", threat: "#d8cbe2", moon: "#e8d8dc" }], sheetD: ["#b79cbc", { cold: "#8093cc", threat: "#9484bc" }], sheetL: ["#fff4e4", { cold: "#e6eefc", threat: "#f0e8f4" }],
  chili: "#c62f35", chiliD: "#861f36", basket: "#ca8c48", basketD: "#8c5738", basketL: "#ecba70", marig: "#f2962c", lit: ["#f7a548", { home: "#fbb45a" }], litL: "#ffdb8e", litD: "#c86a34",
  feat: ["#503040", { cold: "#3a3058", threat: "#472d42" }], featD: ["#2f1b2e", { cold: "#211c40" }], featL: ["#745048", { cold: "#5a5480" }], gold: ["#c68536", { cold: "#94809a", threat: "#b27a40" }], goldD: ["#8c5634", { cold: "#665878" }], down: ["#dcc3a4", { cold: "#b4b8d2" }], downD: ["#a5867e", { cold: "#7c80aa" }],
  mask: ["#d3bcbc", { cold: "#c2c8e2", threat: "#cbb8c4", candle: "#d8bfb6", lane: "#d2bcbe" }], maskS: ["#9c8096", { cold: "#8088ba", candle: "#a88088" }], maskL: ["#ecdcd4", { cold: "#e6edf8", candle: "#f6dcc0" }], hollow: ["#5e4668", { cold: "#454a86" }], neckD: ["#775c74", { cold: "#585e92" }], gum: "#5c2539", mouthIn: "#260f1e", rib: ["#cbb0a0", { cold: "#a6aece" }], ribD: ["#79566a", { cold: "#525888" }],
  leg: ["#ab8fa2", { cold: "#8f98c4" }], legD: ["#6f5672", { cold: "#525a92" }], legL: ["#d2bac2", { cold: "#c2cdea" }], claw: "#1b1522", clawL: ["#625a74", { cold: "#7c8cc0" }], quill: ["#dcbf84", { cold: "#b8bcd0" }], quillD: ["#8d6b4e", { cold: "#6a6c8e" }], str: "#cba97c",
  skin: ["#dc8c52", SKINT("#dc8c52", 0.18)], skinS: ["#a85c42", SKINT("#a85c42", 0.24)], skinL: ["#f4b076", SKINT("#f4b076", 0.14)], gskin: ["#c98055", SKINT("#c98055", 0.2)], gskinS: ["#925046", SKINT("#925046", 0.24)], gskinL: ["#e6a672", SKINT("#e6a672", 0.14)], blush: "#d8604c", lip: "#96403c",
  hair: ["#21152a", { cold: "#1a1a44", threat: "#1e1638" }], hairS: "#130c1c", sheen: ["#4a3058", { cold: "#46549c", threat: "#463a78" }], ghair: ["#cdc3ca", { cold: "#b6c0e0" }], ghairS: ["#8e8299", { cold: "#7480b4" }], ghairL: ["#f2eae8", { cold: "#e4ecfa" }],
  gown: ["#f3e0c2", { cold: "#c8d0ea", threat: "#dccede", moon: "#ead9d6", lane: "#e2d4da" }], gownD: ["#c69c94", { cold: "#8694c8", threat: "#a08cba", moon: "#b096b4" }], gownL: ["#fff3da", { cold: "#e8f0fc", threat: "#f2e8f0" }], gdress: "#215f4e", gdressD: "#153e40", gdressL: "#318066", shawl: "#ab4632", shawlD: "#702c38", shawlL: "#d0683c", cord: ["#f1dfba", { cold: "#cfd6e8" }], cordD: ["#b39080", { cold: "#828ab6" }],
  nshirt: ["#f8ecd6", { cold: "#ced8f0", threat: "#e6dcea" }], nshirtD: ["#cda99e", { cold: "#8f9ccc", threat: "#ac9ac4" }], nsleeve: "#93607e", nsleeveD: "#613c5e", nsleeveL: "#b98298", sock: "#ae313c", sockD: "#711f36", sockL: "#da5e50", blank: ["#f8eee2", { cold: "#d2dcf4", threat: "#ebe2f0" }], blankD: ["#c0a8bc", { cold: "#90a0d2", threat: "#a898c8" }], blankL: "#ffffff",
  featG: "#dc9c3e", featGD: "#9f642f", featGL: "#f8cc70", candle: "#f6e6c4", candleD: "#cf9a68",
};
const NAMES = Object.keys(MOODS);
const TABLE = Object.entries(SRC).map(([k, v]) => { const base = Array.isArray(v) ? v[0] : v, o = Array.isArray(v) ? v[1] : {}; return [k, ...NAMES.map((m, i) => o[m] || (TURN[i] ? mix(base, TURN[i][0], TURN[i][1]) : base))]; });
export const E = { ink: INK, white: "#fcf4e6", iris: "#3a2018", eye: "#0f0914", glint: "#fff6e2", tooth: "#ead6a4", toothD: "#ad8658", beak: "#17111d", flame: "#ffb43c", flameL: "#fff0b0", rim: "#ffb659", moonRim: "#8fe0ee", stitch: "#c23a3e", stitchB: "#3f62ac", ribbon: "#f2a830", ribbonD: "#b56a28", tear: "#d6ebff",
  socks: [["#a8464a", "#6c2a3c", "#e2b27c"], ["#e8d2bc", "#a98a92", "#b94a4c"], ["#7f93b4", "#4c587e", "#e4cf9c"], ["#d9a045", "#935f34", "#7c3b46"], ["#a08cb8", "#625280", "#e6c08a"]], rattle: "#d8a44e", rattleD: "#8f6238", vig: "#0f0a20" };
const src = { ...BASE_SRC };
for (const [k, ...v] of TABLE) src[k] = [v[0], v[0], v[2]];
src.vig = E.vig; src.ink = INK;
const skyOf = (M) => [M.night, M.night, mix(M.night, M.night2, 0.5), M.night2, M.night2];
const L = makeLook({ name: "lechuza2", src, sky: skyOf, vig: 0.12 });
const TKEYS = new Set(TABLE.map((r) => r[0]));
export const M = {}; let A = 0, B = 0, U = 0;
const idx = (k) => { const i = typeof k === "number" ? k : MOODS[k]; if (i === undefined) throw new Error(`lz look: no mood "${k}" (have ${NAMES.join(", ")})`); return i; };
export const threat = () => lerp(TH[A], TH[B], U);
export function mood(a = "candle", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.7);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  PAL.lechuza2 = { sky: skyOf(M), fog: M.night2, fogC: M.night2, hills: [M.owallD, M.night], pag: [M.owallD, M.night], moon: false, stars: false };
  return M;
}
mood();
export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => { const c = mix(GRADE[A], GRADE[B], U); return c.toLowerCase() === "#ffffff" ? "" : `<rect width="${W}" height="${H}" fill="${c}" style="mix-blend-mode:multiply"/>`; };
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, clamp, hash, mix };
let UID = 0;
export const resetIds = () => { UID = 0; };
export const uid = (p = "") => `lz${p}${UID++}`;
