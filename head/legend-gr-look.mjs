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

// ---- Nell: pale rose skin as in k1-first-v2 (cheek ~#c1a0a6) & target-nell-face (#d1a59d), violet ONLY in eye sockets & soft shadows, blue ONLY in rim; 5-tone vivid copper hair; warm dusty-rose dress; warm-white soaked satin wedding dress
const NELL = {
  nellSkin: "#cc9fa0",
  nellSkinL: "#e6c3be",
  nellSkinS: "#946d7d",
  nellSkinD: "#603e52",
  nellHalf: "#261c32",
  hollow: "#845d7c",
  hollowD: "#523554",
  vein: "#5c4268",
  veinR: "#683048",
  nellLip: "#76242a",
  nellLipL: "#9e4448",
  nellLipD: "#441218",
  eyeWhite: "#e8e0e4",
  eyeShade: "#96869c",
  iris: "#c2c6d4",
  irisL: "#eaeef8",
  irisR: "#222134",
  cutEdge: "#5c1420",
  cutSkin: "#ab8a92",
  cutVoid: "#030207",
  // 5 copper tones + wet highlight (deep dark mahogany -> burnt sienna -> rich copper -> vivid orange-copper -> luminous amber-copper)
  copD: "#3c1410",
  copS: "#742516",
  cop: "#b6421b",
  copB: "#de6426",
  copL: "#f29248",
  copWet: "#fbe0c0",
  // Dusty pink 1960 house dress as in k1-first-v2 (#bd9590, plain hem, black buttons, zero green)
  pink: "#bd8d89",
  pinkL: "#d6aaa5",
  pinkS: "#8a5a59",
  pinkD: "#583335",
  stitch: "#deb8b3",
  btn: "#16121c",
  btnL: "#52495e",
  // Wedding night: heavy soaked WARM WHITE satin (contrasts clearly against Nell's pale rose skin & Jack's muted skin), real tulle veil, dark road mud at hem
  satin: "#f3ead6",
  satinL: "#fffcf2",
  satinS: "#b8a48c",
  satinD: "#756252",
  veil: "#ebe8ee",
  veilS: "#9a96a6",
  mud: "#422b20",
  mudL: "#6a4938",
  mudD: "#221411",
};

// ---- Jack: warm flesh as in k1-first-v2 (asleep #c78e7b) & s2-cast (awake #eba579) — Nell stays clearly paler; warm dark brown hair (#522d29), warm cream shirt, brown trousers, black wedding suit
const JACK = {
  jackSkin: "#e5a074",
  jackSkinL: "#f4b688",
  jackSkinS: "#a86c56",
  jackSkinD: "#6c4036",
  stubble: "#6c4e46",
  jackHair: "#58302b",
  jackHairL: "#724036",
  jackHairS: "#321918",
  jackEye: "#4e3630",
  throatLine: "#5e1724",
  shirt: "#eee2d0",
  shirtL: "#fcf5ea",
  shirtS: "#b09c8e",
  trouser: "#603e30",
  trouserL: "#845a46",
  trouserS: "#3a221c",
  suit: "#262228",
  suitL: "#48414c",
  suitS: "#141118",
  sock: "#4c3c3c",
  shoe: "#36201a",
  shoeL: "#5c3a2e",
};

// ---- Living room: warm oxblood diamond wallpaper (#49141e), dark walnut, mustard-amber armchair (#5b2c14), rust-red carpet (#4f1922), chestnut wicker (#622f1e), TV snow
const ROOM = {
  oxblood: "#9a2636",
  oxbloodL: "#be3848",
  oxbloodD: "#48101a",
  oxPat: "#b43646",
  walnut: "#5e3322",
  walnutL: "#8c5238",
  walnutD: "#321912",
  chair: "#98561e",
  chairL: "#ca8634",
  chairS: "#5c3012",
  chairPat: "#784016",
  carpet: "#6a1d27",
  carpetL: "#380f17",
  carpetD: "#3c1018",
  linen: "#e4d8ce",
  linenL: "#f8f0e8",
  linenS: "#a89690",
  plate: "#e6dcd4",
  plateS: "#a89892",
  foodBrown: "#744428",
  foodOrange: "#cc6c30",
  wicker: "#ba5a34",
  wickerL: "#de824e",
  wickerS: "#78361e",
  steel: "#949cb0",
  steelL: "#e0e8f8",
  steelD: "#4a4e62",
  handle: "#18141e",
  mirror: "#242840",
  mirrorL: "#6678a4",
  frameGold: "#b88636",
  frameGoldL: "#e6be64",
  frameGoldS: "#6e4c1c",
  tvBox: "#582e20",
  tvGlass: "#86a8dc",
  tvSnow: "#dcebff",
  kitchenCab: "#3a282c",
  kitchenCabD: "#1c1218",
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
//   0: tv       (people & room keep warm identity; cold TV light shows on edges as a thin bright rim, black stays black)
//   1: morning  (grey-rose daylight; warm skin & natural clothes)
//   2: dinner   (one warm hanging lamp; people keep warm identity, warm amber rim on edges)
//   3: kitchen  (cold silver-blue moon through window; people keep warm colour, moon rim on edges)
//   4: road     (rainy midnight, stark white headlights on edges; people keep warm colour)
const T_SILK = [
  ["#f8fcff", "#125840", 0.02],
  ["#fffaf8", "#1e7856", 0.03],
  ["#fff6ea", "#186446", 0.04],
  ["#eef4ff", "#10523c", 0.04],
  ["#f4f8ff", "#12563e", 0.04],
];
const T_NELL = [
  ["#ffffff", "#3a2438", 0.01],
  ["#ffffff", "#f2dcd6", 0.14],
  ["#fffaf2", "#e8c8c0", 0.10],
  ["#faf7fc", "#322648", 0.04],
  ["#fcf9fa", "#2a2238", 0.04],
];
const T_JACK = [
  ["#e0dcf6", "#583430", 0.03],
  ["#ffffff", "#ffffff", 0.00],
  ["#fff6ea", "#94522a", 0.05],
  ["#f2ecf2", "#422a32", 0.05],
  ["#f4eef2", "#3a242c", 0.05],
];
const T_ROOM = [
  ["#ffffff", "#180a10", 0.00],
  ["#fff4f2", "#9e7c82", 0.06],
  ["#fff0dc", "#8c441c", 0.08],
  ["#eceef8", "#16182c", 0.10],
  ["#eaeef6", "#121424", 0.12],
];
const T_ROAD = [
  ["#ebeef8", "#121424", 0.08],
  ["#f8eeec", "#7c6e76", 0.16],
  ["#f8e8d8", "#5c3c28", 0.12],
  ["#e4eaf8", "#141c38", 0.08],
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
  cutVoid: all("#030207"),
  cutEdge: all("#5c1420"),
  nellHalf: all("#261c32"),
  btn: all("#16121c"),
  irisR: all("#222134"),
  tvSnow: all("#dcebff"),
};
for (const r of TABLE) if (FIX[r[0]]) FIX[r[0]].forEach((v, i) => { r[1 + i] = v; });

export const E = {
  ink: INK,
  black: "#030207",
  void: "#020105",
  pupil: "#06050c",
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
  vig: "#030207",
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
const L = makeLook({ name: "greenribbon", src, sky: skyOf, vig: 0.10, grainA: 0.05 });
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
