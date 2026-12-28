// The Green Ribbon (USA / Europe, around 1960, love horror): THE LOOK.
// Truth = storyboards/series/legend/green-ribbon/design/DESIGN.md ("Wrong in the pictures" first), then design/ref/*.jpg; built on folklore/look.mjs makeLook.
// GREEN IS THE ONLY THING THAT HOLDS: emerald silk green exists ONLY as her ribbon, his tie, and the wedding bouquet ribbon. No other green anywhere in M or E.
// ============================== USAGE ==============================
//   import * as GR from "./legend-gr-look.mjs";
//   per frame: GR.resetIds(); GR.mood("tv") FIRST; ... set back, people/creature, set front, light ...;
//              one <svg viewBox="0 0 1080 1920"> with GR.defs(); then GR.grade() + GR.vignette() + GR.grain(seed)
//   mood(a = "tv", b = a, u = 0)
//     "tv"      (flickering blue-white television snow from low in front, pitch black behind; oxblood sinks to near black)
//     "morning" (11 s, hall mirror: grey-rose daylight, once)
//     "dinner"  (15.6-19.3 s, dinner table: one warm hanging lamp, once; Nell keeps her cold milky skin, warm light is a thin rim only)
//     "kitchen" (32.9 s, through the kitchen door crack: cold silver-blue moon through the window)
//     "road"    (67.5-75.5 s, wedding night: wet black asphalt, two stark white headlight cones in black rain)
//     u 0..1 blends smoothly from mood a to mood b. Returns M.
//   M  mutable palette after mood(), always the same object. Every colour of the film comes from M or E; no hex anywhere else.
//      emerald silk (THE ONLY GREEN): green greenL greenS greenD greenEdge
//      Nell: nellSkin nellSkinL nellSkinS nellSkinD nellHalf (black half-face shadow) | hollow hollowD (violet eye sockets) | vein veinR (temple & jaw veins)
//            nellLip nellLipL nellLipD | eyeWhite eyeShade iris irisL irisR | cutEdge cutSkin cutVoid
//            copD copS cop copB copL copWet (5 copper hair tones + wet sheen)
//            pink pinkL pinkS pinkD stitch btn btnL (dusty pink house dress, plain hem, black buttons)
//            satin satinL satinS satinD veil veilS mud mudL mudD (soaked heavy white satin wedding dress, short veil, wet road mud)
//      Jack: jackSkin jackSkinL jackSkinS jackSkinD stubble jackHair jackHairL jackHairS jackEye throatLine
//            shirt shirtL shirtS trouser trouserL trouserS suit suitL suitS sock shoe shoeL
//      room: oxblood oxbloodL oxbloodD oxPat | walnut walnutL walnutD | chair chairL chairS chairPat | carpet carpetL carpetD
//            linen linenL linenS | plate plateS foodBrown foodOrange | wicker wickerL wickerS | steel steelL steelD handle
//            mirror mirrorL frameGold frameGoldL frameGoldS | tvBox tvGlass tvSnow | kitchenCab kitchenCabD
//      road: asphalt asphaltL asphaltD | car carL carS chrome | tin tinL | ditch ditchL | nightSky nightCloud
//   E  constants: ink, black, void, pupil, glint, eyeGlow, cutRed, dropRed, green, greenL, greenS, greenD, greenEdge,
//                 gold, goldL, goldS, tv, tvL, tvBlue, rimTv, rimDay, rimWarm, rimMoon, rimRoad, lamp, lampL, headlight, tear, rain, vig
//   Painter's marks & drawing kit:
//     ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact, hash, mix, mul, lerp, clamp, sm, n, r1, uid, resetIds
//     curve, poly, tube, swell, fill, line, blob, clip, orient, paperDef, grainFill, clothFill, satinFill, RECT
// ===================================================================
import { makeLook, BASE_SRC, W, H, n, lerp, hash, mix } from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";

export const clamp = (u, a = 0, b = 1) => Math.min(b, Math.max(a, u));
export const sm = (a, b, u) => { const q = clamp((u - a) / ((b - a) || 1)); return q * q * (3 - 2 * q); };
export const r1 = (v) => { const q = Math.round(v * 10) / 10; return Object.is(q, -0) ? 0 : q; };

export const INK = "#16111e";
export const MOODS = { tv: 0, morning: 1, dinner: 2, kitchen: 3, road: 4 };
const TH = [0.78, 0.28, 0.42, 0.82, 0.88];

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
export const mul = (a, b) => { const p = rgb(a), q = rgb(b); return hex(p.map((v, i) => v * q[i] / 255)); };

// ---- Emerald silk (THE ONLY GREEN IN THE FILM)
const SILK = {
  green: "#176e4e",
  greenL: "#3da87e",
  greenS: "#0e4632",
  greenD: "#08291d",
  greenEdge: "#74d4ac",
};

// ---- Nell: pale rose skin as in k1-first-v2 (cheek ~#c1a0a6), violet ONLY in shadow, blue ONLY in rim; 5-tone vivid copper hair; dusty pink dress; warm-white soaked satin wedding dress
const NELL = {
  nellSkin: "#cfafb5",
  nellSkinL: "#ebd6da",
  nellSkinS: "#8f6b86",
  nellSkinD: "#5e405d",
  nellHalf: "#261d36",
  hollow: "#8a6384",
  hollowD: "#58385a",
  vein: "#5c4674",
  veinR: "#66324c",
  nellLip: "#74282e",
  nellLipL: "#9c474c",
  nellLipD: "#44141a",
  eyeWhite: "#e8e2ea",
  eyeShade: "#968aa6",
  iris: "#c2c7d8",
  irisL: "#eaeeff",
  irisR: "#222338",
  cutEdge: "#5c1420",
  cutSkin: "#a88a9a",
  cutVoid: "#07060f",
  // 5 copper tones + wet highlight (deep dark mahogany -> burnt sienna -> rich copper -> vivid orange-copper -> luminous amber-copper)
  copD: "#3c1412",
  copS: "#742618",
  cop: "#b4431d",
  copB: "#dc6428",
  copL: "#f1924c",
  copWet: "#fbe0c2",
  // Dusty pink 1960 house dress (plain hem, black buttons, zero green)
  pink: "#a66672",
  pinkL: "#ca8a96",
  pinkS: "#74404d",
  pinkD: "#48222e",
  stitch: "#cca0aa",
  btn: "#161320",
  btnL: "#524c68",
  // Wedding night: heavy soaked WARM WHITE satin (contrasts clearly against Nell's pale rose skin & Jack's muted skin), real tulle veil, dark road mud at hem
  satin: "#f3ead6",
  satinL: "#fffcf2",
  satinS: "#b5a38e",
  satinD: "#736355",
  veil: "#e6e8f2",
  veilS: "#949ab2",
  mud: "#3e2a22",
  mudL: "#66483c",
  mudD: "#201413",
};

// ---- Jack: muted pale flesh as in k1-first-v2 (Nell is clearly paler than Jack), dark brown hair, white shirt, brown trousers, black wedding suit
const JACK = {
  jackSkin: "#b4948c",
  jackSkinL: "#d6b8b0",
  jackSkinS: "#84686a",
  jackSkinD: "#523d46",
  stubble: "#6e626c",
  jackHair: "#382624",
  jackHairL: "#624640",
  jackHairS: "#201518",
  jackEye: "#4c3a38",
  throatLine: "#5e1726",
  shirt: "#ded8d6",
  shirtL: "#f6f2f4",
  shirtS: "#9c94a2",
  trouser: "#563c34",
  trouserL: "#7a584c",
  trouserS: "#342222",
  suit: "#24222c",
  suitL: "#444052",
  suitS: "#13111a",
  sock: "#483c42",
  shoe: "#2e1e1c",
  shoeL: "#543a34",
};

// ---- Living room: oxblood diamond wallpaper, dark walnut, mustard-brown armchair, rust-red carpet, TV snow
const ROOM = {
  oxblood: "#4a1c27",
  oxbloodL: "#6c2c3a",
  oxbloodD: "#210c16",
  oxPat: "#602735",
  walnut: "#4c2e26",
  walnutL: "#784c3c",
  walnutD: "#281718",
  chair: "#8a602a",
  chairL: "#b88642",
  chairS: "#54381c",
  chairPat: "#6e4822",
  carpet: "#64222b",
  carpetL: "#8e3640",
  carpetD: "#32101a",
  linen: "#d8d0d2",
  linenL: "#f4eff2",
  linenS: "#92889a",
  plate: "#dfd8d6",
  plateS: "#968e9c",
  foodBrown: "#6a4028",
  foodOrange: "#c46830",
  wicker: "#8c6238",
  wickerL: "#b88854",
  wickerS: "#523622",
  steel: "#8e98b0",
  steelL: "#dce6f8",
  steelD: "#464c64",
  handle: "#1a1724",
  mirror: "#262c48",
  mirrorL: "#6678a8",
  frameGold: "#a87e38",
  frameGoldL: "#dcb464",
  frameGoldS: "#62461e",
  tvBox: "#462a22",
  tvGlass: "#86a8dc",
  tvSnow: "#dcebff",
  kitchenCab: "#362832",
  kitchenCabD: "#1c1520",
};

// ---- Wet road at night: black-blue asphalt, white 1960 finned car, tin cans, dead brown ditch sedge (NO green)
const ROAD = {
  asphalt: "#1c2032",
  asphaltL: "#4e5a7c",
  asphaltD: "#0e101c",
  car: "#d4d8e4",
  carL: "#f4f7ff",
  carS: "#848ca8",
  chrome: "#9aa6c2",
  tin: "#7c849c",
  tinL: "#c8d2ea",
  ditch: "#48382c",
  ditchL: "#725a44",
  nightSky: "#14182e",
  nightCloud: "#262e4e",
};

// Mood transforms [multiply, toward, amount] for:
//   0: tv       (cold blue-white low front, deep near-black corners)
//   1: morning  (grey-rose daylight)
//   2: dinner   (one warm hanging lamp; people/Nell retain cold identity)
//   3: kitchen  (cold silver-blue moon through window)
//   4: road     (rainy midnight, stark white headlights)
const T_SILK = [
  ["#f0f6ff", "#125840", 0.04],
  ["#fff8fa", "#1e7856", 0.04],
  ["#fff6ea", "#186446", 0.05],
  ["#e4eeff", "#10523c", 0.08],
  ["#eef4ff", "#12563e", 0.06],
];
const T_NELL = [
  ["#fffafc", "#3c2848", 0.03],
  ["#fff8fa", "#8e7282", 0.06],
  ["#fff8f2", "#6e4a5e", 0.05],
  ["#f7f4fc", "#342854", 0.06],
  ["#faf7fc", "#34284c", 0.04],
];
const T_JACK = [
  ["#e2eafc", "#26305e", 0.09],
  ["#fff2f4", "#9c7e88", 0.08],
  ["#fff2e0", "#9c5828", 0.08],
  ["#d4e0f8", "#1e2854", 0.14],
  ["#e4ecff", "#20284c", 0.10],
];
const T_ROOM = [
  ["#bcc8e8", "#121328", 0.23],
  ["#f8eaee", "#987c86", 0.11],
  ["#ffead0", "#8c481c", 0.08],
  ["#aebfe8", "#141c3e", 0.26],
  ["#aab6d6", "#101428", 0.30],
];
const T_ROAD = [
  ["#dce4f8", "#141830", 0.12],
  ["#f6eaee", "#7c6e7a", 0.22],
  ["#f8e6d4", "#5c3c28", 0.16],
  ["#d4e0fa", "#141e42", 0.12],
  ["#ffffff", "#ffffff", 0.0],
];

const TABLE = [];
for (const [G, T] of [[SILK, T_SILK], [NELL, T_NELL], [JACK, T_JACK], [ROOM, T_ROOM], [ROAD, T_ROAD]]) {
  for (const [k, v] of Object.entries(G)) {
    TABLE.push([k, ...T.map(([m, to, a]) => mix(mul(v, m), to, a))]);
  }
}

const all = (v) => Array(5).fill(v);
const FIX = {
  cutVoid: all("#07060f"),
  cutEdge: all("#5c1420"),
  nellHalf: all("#261d36"),
  btn: all("#161320"),
  irisR: all("#222338"),
  tvSnow: all("#dcebff"),
};
for (const r of TABLE) if (FIX[r[0]]) FIX[r[0]].forEach((v, i) => { r[1 + i] = v; });

export const E = {
  ink: INK,
  black: "#07060e",
  void: "#06050c",
  pupil: "#090812",
  glint: "#f4f8ff",
  eyeGlow: "#c8e0ff",
  cutRed: "#611322",
  dropRed: "#3b0a15",
  // Sacred emerald silk constants
  green: "#176e4e",
  greenL: "#3da87e",
  greenS: "#0e4632",
  greenD: "#08291d",
  greenEdge: "#74d4ac",
  // Gold wedding ring & photo frame
  gold: "#d8a848",
  goldL: "#fae094",
  goldS: "#886020",
  // Lights & rims
  tv: "#9ec8ff",
  tvL: "#eef6ff",
  tvBlue: "#6e9ee8",
  rimTv: "#a8d4ff",
  rimDay: "#f2dce4",
  rimWarm: "#ffbe70",
  rimMoon: "#9abaf2",
  rimRoad: "#f2f6ff",
  lamp: "#ffba66",
  lampL: "#fff0c8",
  headlight: "#fff8ea",
  tear: "#cde2fc",
  rain: "#b8caec",
  vig: "#070610",
};

// Override every greenish key in BASE_SRC so no non-ribbon key in M is ever green
const NON_GREEN_BASE = {
  ...BASE_SRC,
  wall: ["s", ROOM.oxblood],
  wallT: ["s", ROOM.oxbloodD],
  wallWarm: ["s", "#b86438"],
  wallMoon: ["w", "#34447c"],
  floor: ["s", ROOM.carpet],
  floorT: ["s", ROOM.carpetD],
  wood: ["s", ROOM.walnut],
  woodT: ["s", ROOM.walnutD],
  beam: ["s", ROOM.walnutD],
  door: ["s", "#48302c"],
  doorT: ["s", "#2a1b1c"],
  window: ["w", "#283a68"],
  windowT: ["w", "#182446"],
  sky: ["w", ROAD.nightSky],
  skyT: ["w", "#101326"],
  skyLow: ["w", ROAD.nightCloud],
  cloud: ["w", ROAD.nightCloud],
  hill: ["w", "#121328"],
  farTrees: ["w", "#181a32"],
  tree: ["w", "#221e2c"],
  treeT: ["w", "#14121e"],
  leaf: ["w", "#3a2c32"],
  leafT: ["w", "#241b22"],
  grass: ["w", ROAD.ditch],
  grassT: ["w", "#2c221c"],
  cloth4: ["c", "#5c4868"],
  cloth4T: ["s", "#3c2e48"],
  skin: ["k", JACK.jackSkin],
  skinT: ["k", JACK.jackSkinS],
  skinPale: ["k", NELL.nellSkin],
  skinPaleT: ["k", NELL.nellSkinS],
  hair: ["d", NELL.cop],
  hairT: ["d", NELL.copS],
};

const src = { ...NON_GREEN_BASE };
for (const [k, ...v] of TABLE) src[k] = [v[1], v[0], v[3]];
src.vig = E.vig;
src.ink = INK;

const skyOf = (M) => [M.nightSky, M.nightSky, mix(M.nightSky, M.nightCloud, 0.4), M.nightCloud, M.nightCloud];
const L = makeLook({ name: "greenribbon", src, sky: skyOf, vig: 0.22, grainA: 0.05 });
const TKEYS = new Set(TABLE.map((r) => r[0]));

export const M = {};
let A = 0, B = 0, U = 0;
const idx = (k) => {
  const i = typeof k === "number" ? k : MOODS[k];
  if (i === undefined) throw new Error(`green-ribbon look: no mood "${k}" (have ${Object.keys(MOODS).join(", ")})`);
  return i;
};

export const threat = () => lerp(TH[A], TH[B], U);
export const moodNow = () => ({ a: Object.keys(MOODS)[A], b: Object.keys(MOODS)[B], u: U });

export function mood(a = "tv", b = a, u = 0) {
  A = idx(a); B = idx(b); U = clamp(u);
  L.mood(threat() * 0.75);
  for (const [k, ...v] of TABLE) M[k] = mix(v[A], v[B], U);
  for (const k of L.keys) if (!TKEYS.has(k)) M[k] = L.M[k];
  M.vig = E.vig; M.ink = INK;
  // Standard aliases for moodcheck & stock compatibility
  M.skin = M.jackSkin;
  M.gown = M.pink;
  M.hair = M.cop;
  M.hide = M.nellSkin;
  M.stone = M.asphaltL;
  PAL.greenribbon = { sky: skyOf(M), fog: M.nightCloud, fogC: M.nightCloud, hills: [M.asphaltD, M.nightSky], pag: [M.asphaltD, M.nightSky], moon: A === 3 || B === 3, stars: false };
  return M;
}
mood("tv");

export const defs = L.defs, vignette = L.vignette, grain = L.grain, keys = L.keys;
export const grade = () => "";
export const { ink, lightBlobs, wob, patches, dabs, blades, smoothPath, taperPts, taper, paint, compact } = L;
export { W, H, n, lerp, hash, mix };

// ---- Deterministic frame-local IDs & shared painterly vector primitives
let UID = 0, GR_PAT = null;
export const resetIds = () => { UID = 0; GR_PAT = null; };
export const uid = (p = "") => `gr${p}${UID++}`;

const jn = (a) => a.map(r1).join(" ").replace(/ -/g, "-").replace(/(^|[ -])0\./g, "$1.");

export const poly = (P, closed = true) => {
  if (!P.length) return "";
  let X = r1(P[0][0]), Y = r1(P[0][1]), d = `M${jn([X, Y])}`;
  if (P.length === 1) return d;
  const v = [];
  for (const p of P.slice(1)) { const a = r1(p[0] - X), b = r1(p[1] - Y); v.push(a, b); X = r1(X + a); Y = r1(Y + b); }
  return d + "l" + jn(v) + (closed ? "z" : "");
};

export function curve(P, closed = true) {
  const N = P.length;
  if (N < 3) return poly(P, false);
  const at = (i) => (closed ? P[(i + N) % N] : P[Math.max(0, Math.min(N - 1, i))]);
  const T = (i) => { const a = at(i - 1), b = at(i + 1); return [(b[0] - a[0]) / 6, (b[1] - a[1]) / 6]; };
  let X = r1(P[0][0]), Y = r1(P[0][1]), d = `M${jn([X, Y])}`;
  const E1 = closed ? N : N - 1;
  for (let i = 0; i < E1; i++) {
    const p = at(i + 1), a = T(i), b = T(i + 1), q = at(i), nx = r1(p[0] - X), ny = r1(p[1] - Y), c2 = [p[0] - b[0] - X, p[1] - b[1] - Y];
    d += i ? `s${jn([...c2, nx, ny])}` : `c${jn([q[0] + a[0] - X, q[1] + a[1] - Y, ...c2, nx, ny])}`;
    X = r1(X + nx); Y = r1(Y + ny);
  }
  return d + (closed ? "z" : "");
}

const opAttr = (o) => (o >= 0.995 ? "" : ` opacity="${Math.round(o * 100) / 100}"`);
export const fill = (d, c, o = 1) => (o <= 0.01 || !d ? "" : `<path d="${d}" fill="${c}"${opAttr(o)}/>`);
export const line = (d, c, w, o = 1) => (o <= 0.01 || w < 0.15 || !d ? "" : `<path d="${d}" fill="none" stroke="${c}" stroke-width="${r1(w)}" stroke-linecap="round" stroke-linejoin="round"${opAttr(o)}/>`);
export const blob = (d, c, w, col = INK) => (!d ? "" : `<path d="${d}" fill="${c}" stroke="${col}" stroke-width="${r1(w)}" stroke-linejoin="round" stroke-linecap="round"/>`);
export const clip = (d, inner) => {
  if (!inner || !d) return "";
  const c = uid("c");
  return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${inner}</g>`;
};

export function tube(P, Wf, capA = 0.5, capB = 0.5) {
  const N = P.length, Lf = [], Rt = [];
  for (let i = 0; i < N; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    const w = typeof Wf === "number" ? Wf : typeof Wf === "function" ? Wf(i / Math.max(1, N - 1)) : Wf[i];
    Lf.push([P[i][0] - dy / l * w, P[i][1] + dx / l * w]);
    Rt.push([P[i][0] + dy / l * w, P[i][1] - dx / l * w]);
    if (i === 0 && capA) Lf.unshift([P[0][0] - dx / l * w * capA * 1.5, P[0][1] - dy / l * w * capA * 1.5]);
    if (i === N - 1 && capB) Lf.push([P[N - 1][0] + dx / l * w * capB * 1.5, P[N - 1][1] + dy / l * w * capB * 1.5]);
  }
  return Lf.concat(Rt.reverse());
}

export const swell = (P, w, c = INK, o = 1, a = 0.14, b = 0.14) =>
  fill(curve(tube(P, (s) => w * 0.5 * lerp(s < 0.5 ? a : b, 1, Math.sin(Math.PI * clamp(s * 0.94 + 0.03)) ** 0.72), 0, 0)), c, o);

export const orient = (P) =>
  (P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0 ? [...P].reverse() : P);

export const RECT = "M-400-400h2000v2800h-2000z";

// Seeded paper fleck & woven cotton/satin patterns (scoped per call, cleared after call so purecheck ORDER never drifts)
export function paperDef(small = false) {
  const id = uid("p");
  let a = "", b = "";
  const N = small ? 65 : 170;
  for (let i = 0; i < N; i++) {
    const p = `M${r1(hash(i * 3.1 + 4) * 120)} ${r1(hash(i * 5.3 + 7) * 120)}h${r1(0.4 + hash(i) * 1.1)}`;
    if (i % 5 < 3) a += p; else b += p;
  }
  let cw = "", cl = "";
  const step = small ? 3 : 1;
  for (let i = 0; i < 42; i += step) {
    const X = (i % 4) * 9 + 3 * (Math.floor(i / 4) % 3), Y = Math.floor(i / 4) * 3.4 + 1.5;
    const p = `M${r1(X + 1.8 * hash(i + 2))} ${r1(Y)}l${r1(2.6 + 2.2 * hash(i + 9))}-1.2`;
    if (hash(i * 7) < 0.58) cw += p; else cl += p;
  }
  let sw = "";
  for (let i = 0; i < 24; i += step) {
    const X = (i % 3) * 14 + 4 * (i % 2), Y = Math.floor(i / 3) * 5.2 + 2;
    sw += `M${r1(X)} ${r1(Y)}l${r1(5 + 4 * hash(i + 19))}-0.8`;
  }
  GR_PAT = id;
  return `<defs><pattern id="${id}" width="120" height="120" patternUnits="userSpaceOnUse"><path d="${a}" stroke="${INK}" stroke-width="1.3" opacity=".32"/><path d="${b}" stroke="${E.glint}" stroke-width="1.3" opacity=".3"/></pattern>`
    + `<pattern id="${id}c" width="36" height="36" patternUnits="userSpaceOnUse"><path d="${cw}" stroke="${INK}" stroke-width="1.3" opacity=".24"/><path d="${cl}" stroke="${E.glint}" stroke-width="1.1" opacity=".18"/></pattern>`
    + `<pattern id="${id}s" width="42" height="42" patternUnits="userSpaceOnUse"><path d="${sw}" stroke="${E.glint}" stroke-width="1.1" opacity=".22"/></pattern></defs>`;
}
export const paperOff = () => { GR_PAT = null; };
export const grainFill = (d = RECT, o = 0.85) => (GR_PAT ? fill(d, `url(#${GR_PAT})`, o) : "");
export const clothFill = (d = RECT, o = 0.9) => (GR_PAT ? fill(d, `url(#${GR_PAT}c)`, o) : "");
export const satinFill = (d = RECT, o = 0.85) => (GR_PAT ? fill(d, `url(#${GR_PAT}s)`, o) : "");

// Default rim colour for the current mood
export function moodRim() {
  const m = Object.keys(MOODS)[U > 0.5 ? B : A];
  return m === "dinner" ? E.rimWarm : m === "morning" ? E.rimDay : m === "kitchen" ? E.rimMoon : m === "road" ? E.rimRoad : E.rimTv;
}
