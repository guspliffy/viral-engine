// The Adze (Ghana firefly legend): THE LOOK (T1, 3 Dec 2026). Colour by the beat + painterly marks, same construction and API as legend-erlking-look.mjs
// (MOODS, mood, M, defs, grade, vignette, STATE, lightBlobs, ink, patches, dabs, blades, wob, grain, + figure helpers + compact).
// ALL colours are Sol's: the CALM stop of every key is a hex of DESIGN-SETS.md section 0 or of SOL-BUILD-PROMPTS.md (Jonny 3 Dec: "use the colors sol uses");
// relief and threat stops are derived from it below (shift toward the light state's colour of DESIGN-SETS 1b), never toward grey.
// Every lib of this film (sets AS, people AP, creature AC) takes ALL its colours from M after mood(threat); no hex colour outside this table except INK.
// Deterministic: hash() seeds only.
//
// USAGE  import * as LK from "./legend-adze-look.mjs";
//   LK.mood(threat)     FIRST in every frame. threat -1 warm relief (lamp, mother, torch) .. 0 night calm (cold, green the only saturated light)
//                       .. 0.5 it is near (walls drain toward #231B48, skin cools) .. 1 feeding / danger (drained, only the red and the fire stay hot)
//   LK.M.<key>          the colour of this frame. Keys (x = base, xT = tone patch, xL = line, ~ = Sol's base / tone / line triplet, alpha in brackets):
//     ROOM     wall~ (night clay) wallLit~ (clay lit by chest / near light) wallBack (lighter patch behind the dark Adze) wallWarm (lamp-warm wall patch)
//              floor~ floorM~ (macro ash close, frame 0) thatch thatchU thatchD thatchL (over / under / tone / line) beam~ (palm-rib beams, shelf, broom, lock box)
//              door~ (ONE colour in every shot, never shifted: Sol §5) ochre~ (ties, lid, ochre dots, fan palms, hem arches) shutter~ tileOchre tileTurq tileRed doorWall~ lintel~ husk~ meat meatT (coconut, cream dots)
//              jar~ jarChip (.35) jarBase (.45) mat~ matFar~ net (.26) netT (.18) netFold (2 px) pot~ potS~ lampOff~ lampLit~
//     LIGHT    flame flameCore lampPool oil oilSpill oilRim  glowMacro glow glowDisk (firefly glow, green-gold)  chest chestT chestTongue (true shape, green)
//              feed feedT feedTongue (the glow turned red)  fire fireHot fireCore firePool spark spark2 spark3 spark4  flyYard flyYardHalo (.26) flyRed flyRedHalo
//              (yard fireflies; the red state is ONE frame switch)  frond~ (ash basket + palm-frond torch) ash~ (cold ash, #95869C)
//              smoke~  vig (vignette indigo, max .17)
//     YARD     yard~ yardLit (.31) mud~ (mud wall, door seen from outside) dawn dawn2 skyD (three flat pre-dawn bands, no orange) palm palmS mango mangoS leaf leafS fruit mangoL (mango outline #1A2041)
//     PEOPLE   skinB~ (boy) skinS~ (sister) skinM~ (mother) skinAmber skinAmberS rimAmber backEdge (children lit by the lamp) hairB (boy crop) puff puffTie (sister)
//              shirt~ stripe (boy) shorts~ dress~ (sister) scarf~ blouse~ blouseStrip wrapper~ (mother) mitten~ lime (cheek light)
//     CREATURE body~ bodyRim wingCase~ ribs~ head~ arm~ armSeam cracks eye teeth  flyWing~ flyTail flyTailT flyTailHi flyMask flyMaskL (frame-0 fly; feeding tail = feed / flyRed)
//     (chest core = chest / chestT / chestTongue, feeding core = feed / feedT / feedTongue)
//   LK.defs()           <defs> once per page (sky gradient in the pre-dawn bands, vignette in indigo max .17; the legend.mjs warm/red/cool gradients exist but are NOT
//                       Sol colours: paint lights with lightBlobs and M colours instead)
//   ... set, people, creature ...  then  LK.grade() + LK.vignette() + LK.grain(seed)   (grade = the beat tint over the whole picture, cast included)
//   LK.STATE[light]     default threat of each light state (DESIGN-SETS 1b / section 4); a shot may override it from the shot spec's tension curve:
//                       LAMP (NIGHT-LOW, lamp corner warm) -0.25 · GLOW (the firefly, deep night) 0.1 · FEED (glow turned red) 1 · TRUE (the Adze's chest) 0.5
//                       · FIRE 0.7 · SMOKE 0.6 · TORCH (palm-frond torch, relief) -0.5 · DOOR (keyhole, door from outside) 0.15 · DAWN (grey slats) 0.3 · YARD (pre-dawn yard) 0.3
// PAINTERLY HELPERS (screen px)
//   LK.lightBlobs(x, y, radii[], col, alphas[], seed, squash)   painted light: nested hand-cut flat shapes, screen blend (lamp pool, glow halo, fire pool)
//   LK.ink(d, w, seed, k, col)  an ink line that swells and thins (two strokes, one dashed at 1.9x)
//   LK.patches(box, cols[], seed, count, a)   2-3 hand-cut tone patches inside a box (call inside <g clip-path>): colour varies inside every big shape
//   LK.dabs(box, count, seed, cols[], lenPx, wPx, a)  seeded brush dabs (clay, thatch, cloth weave, rake strokes)
//   LK.blades(x0, x1, yBase, hPx, count, seed, cols[], lean)  grass of single blades (yard verge): thin tapered triangles
//   LK.wob(pts, seed, ampPx, perPx)  wobble a polygon's edges (hand-cut edge), returns points
//   LK.grain(seed, alpha)       paper grain over the whole frame: 1-2 px dots, default alpha .02 (Sol), under the grade
//   LK.smoothPath / taperPts / taper / paint / compact   figure helpers, exactly as in the Erlking module (see the comments at the bottom)
import { W, H, INK, PAL, n, lerp, clamp, hash, mix, defs as baseDefs } from "./legend.mjs";

// Kinds decide how a Sol hex becomes [relief, calm, threat]; calm is always the Sol hex.
//   s  surface/dark matter: relief toward the lamp-warm wall #DE7E2A (.30), threat toward the wall line #231B48 (.40)
//   c  cloth/light object:  relief warm .18, threat toward #231B48 .30 (keeps its hue)
//   k  skin: relief toward the amber rim #E6943A .28, threat cools toward ash violet #6D6286 .35 (grey-violet, never white)
//   d  line/outline/dark:   relief warm .12, threat toward #130F2C .25
//   w  cold outdoor/night:  relief warm .08, threat toward #231B48 .35
//   e  emissive light (flames, glows, sparks, red): constant (a light never changes colour; it only grows or shrinks)
const WARM = "#DE7E2A", COLD = "#231B48", AMB = "#E6943A", ASH = "#6D6286", DEEP = "#130F2C";
const KIND = { s: [WARM, 0.3, COLD, 0.4], c: [WARM, 0.18, COLD, 0.3], k: [AMB, 0.28, ASH, 0.35], d: [WARM, 0.12, DEEP, 0.25], w: [WARM, 0.08, COLD, 0.35], e: null };
const T = (kind, c) => { const k = KIND[kind]; return k ? [mix(c, k[0], k[1]), c, mix(c, k[2], k[3])] : [c, c, c]; };
// key: [kind, calm hex]
const SRC = {
  // room (DESIGN-SETS 0)
  wall: ["s", "#382C77"], wallT: ["s", "#2D2562"], wallL: ["d", "#231B48"], wallLit: ["s", "#6E467E"], wallLitT: ["s", "#3D2F72"], wallLitL: ["d", "#211845"],
  wallBack: ["s", "#2F2A6E"], wallWarm: ["s", "#DE7E2A"],
  floor: ["s", "#493671"], floorT: ["s", "#36295D"], floorL: ["d", "#291C4A"], floorM: ["s", "#694066"], floorMT: ["s", "#59325E"], floorML: ["d", "#322140"],
  thatch: ["s", "#79504D"], thatchU: ["s", "#512C52"], thatchD: ["d", "#241C47"], thatchL: ["d", "#17122D"],
  beam: ["s", "#8B533E"], beamT: ["s", "#603753"], beamL: ["d", "#1D1530"], ochre: ["c", "#BF8740"], ochreT: ["s", "#795038"], ochreL: ["d", "#281B35"],
  door: ["e", "#23858E"], doorT: ["e", "#1D5A69"], doorL: ["e", "#211A3E"], shutter: ["w", "#126B7D"], shutterT: ["w", "#194957"], shutterL: ["d", "#1D1A43"],
  tileOchre: ["c", "#DE9636"], tileTurq: ["w", "#12667E"], tileRed: ["s", "#A25A4E"],
  doorWall: ["s", "#985267"], doorWallT: ["s", "#714160"], doorWallL: ["d", "#281A3E"], lintel: ["s", "#80503C"], lintelT: ["s", "#54304F"], lintelL: ["d", "#24162F"],
  husk: ["s", "#7D4D3D"], huskT: ["s", "#51304B"], huskL: ["d", "#20152D"], meat: ["c", "#D9C296"], meatT: ["c", "#AC8B70"],
  jar: ["w", "#263552"], jarT: ["w", "#374357"], jarL: ["d", "#181731"], jarChip: ["e", "#9BA58D"], jarBase: ["e", "#BBC055"],
  mat: ["c", "#B37B4C"], matT: ["s", "#795047"], matL: ["d", "#241933"], matFar: ["s", "#9D653C"], matFarT: ["s", "#583D50"], matFarL: ["d", "#2B203D"],
  net: ["c", "#BDB2DF"], netT: ["c", "#8A7CB4"], netFold: ["c", "#CFC5E8"],
  pot: ["s", "#935D3A"], potT: ["s", "#55324A"], potL: ["d", "#20172F"], potS: ["s", "#875049"], potST: ["s", "#522E50"], potSL: ["d", "#241830"],
  lampOff: ["s", "#9C5C3C"], lampOffT: ["s", "#633345"], lampOffL: ["d", "#211633"], lampLit: ["c", "#C57A38"], lampLitT: ["s", "#69354B"], lampLitL: ["d", "#27182E"],
  // light
  flame: ["e", "#F5A638"], flameCore: ["e", "#FFDF72"], lampPool: ["e", "#D27E2A"], oil: ["e", "#F89917"], oilSpill: ["e", "#DA5D22"], oilRim: ["e", "#FFD146"],
  frond: ["c", "#C68C43"], frondT: ["s", "#8F5539"], frondL: ["d", "#251831"], ash: ["c", "#95869C"], ashT: ["s", "#6D6286"], ashL: ["d", "#322741"],
  glowMacro: ["e", "#C6D744"], glow: ["e", "#A8C748"], glowDisk: ["e", "#A3BD45"],
  chest: ["e", "#DCE94B"], chestT: ["e", "#93AF37"], chestTongue: ["e", "#F8E77A"], feed: ["e", "#F04E40"], feedT: ["e", "#96344A"], feedTongue: ["e", "#FFD17A"],
  fire: ["e", "#EF621C"], fireHot: ["e", "#FFB519"], fireCore: ["e", "#FFF26C"], firePool: ["e", "#FF9827"], spark: ["e", "#FFDA3D"], spark2: ["e", "#E94B34"], spark3: ["e", "#E7EE5B"], spark4: ["e", "#FFF27E"],
  smoke: ["d", "#342357"], smokeT: ["d", "#211839"], smokeL: ["d", "#1D1433"], vig: ["e", "#231B48"],
  flyYard: ["e", "#CFE74B"], flyYardHalo: ["e", "#98AC40"], flyRed: ["e", "#EF5148"], flyRedHalo: ["e", "#A22849"],
  // yard at pre-dawn (DESIGN-SETS 1c/1d)
  yard: ["w", "#685778"], yardT: ["w", "#59486F"], yardL: ["d", "#3E335E"], yardLit: ["w", "#88945D"], mud: ["w", "#614782"], mudT: ["w", "#493967"], mudL: ["d", "#322951"],
  dawn: ["w", "#485E8C"], dawn2: ["w", "#3D4D86"], skyD: ["w", "#36428A"], palm: ["w", "#23365D"], palmS: ["w", "#1D2B51"], mango: ["w", "#353059"], mangoS: ["w", "#281F48"],
  leaf: ["w", "#1C5067"], leafS: ["w", "#173B57"], fruit: ["w", "#7E6642"], mangoL: ["d", "#1A2041"],
  // people (SOL-BUILD-PROMPTS 3, 5)
  skinB: ["k", "#784A41"], skinBT: ["k", "#593541"], skinBL: ["d", "#201629"], skinS: ["k", "#985649"], skinST: ["k", "#663744"], skinSL: ["d", "#201629"],
  skinM: ["k", "#79463F"], skinMT: ["k", "#5D3542"], skinML: ["d", "#23182E"],
  skinAmber: ["k", "#AA5936"], skinAmberS: ["k", "#57374E"], rimAmber: ["e", "#E6943A"], backEdge: ["d", "#3E3A70"], lime: ["e", "#AEB54B"],
  hairB: ["d", "#17142E"], puff: ["d", "#211833"], puffTie: ["c", "#D84446"],
  shirt: ["c", "#D7A53E"], shirtT: ["s", "#9E652E"], shirtL: ["d", "#28203A"], stripe: ["c", "#3D684B"],
  shorts: ["w", "#1F526B"], shortsT: ["w", "#253453"], shortsL: ["d", "#1C1731"], dress: ["c", "#5BA3C9"], dressT: ["w", "#386794"], dressL: ["d", "#20172F"],
  scarf: ["c", "#AA373A"], scarfT: ["s", "#78253E"], scarfL: ["d", "#251731"], blouse: ["c", "#D9C296"], blouseT: ["c", "#AC8B70"], blouseL: ["d", "#2B2038"], blouseStrip: ["c", "#A3AA69"],
  wrapper: ["w", "#252D70"], wrapperT: ["w", "#1C2259"], wrapperL: ["d", "#1E1835"], mitten: ["s", "#64435D"], mittenT: ["s", "#4E3456"], mittenL: ["d", "#241A38"],
  // creature (SOL-BUILD-PROMPTS 1)
  body: ["d", "#211A49"], bodyT: ["d", "#161330"], bodyL: ["d", "#120E29"], bodyRim: ["w", "#6A55A3"],
  wingCase: ["d", "#464076"], wingCaseT: ["d", "#302654"], wingCaseL: ["d", "#1A1534"], ribs: ["d", "#322651"], ribsT: ["d", "#211A42"], ribsL: ["d", "#130E24"],
  head: ["d", "#1C173D"], headT: ["d", "#2B224D"], headL: ["d", "#100D26"], arm: ["d", "#292150"], armT: ["d", "#1C173C"], armL: ["d", "#130F2C"], armSeam: ["e", "#B7CB4B"],
  cracks: ["s", "#784966"], eye: ["e", "#FFF0A6"], teeth: ["c", "#CFC5E8"],
  flyWing: ["c", "#BE8A40"], flyWingT: ["w", "#4E467C"], flyWingL: ["d", "#1C173C"], flyTail: ["e", "#C6DF48"], flyTailT: ["e", "#8CA932"], flyTailHi: ["e", "#E8EF70"],
  flyMask: ["d", "#242044"], flyMaskL: ["d", "#181731"],
};
const MOODS = {};
for (const k in SRC) MOODS[k] = T(SRC[k][0], SRC[k][1]);
export const M = {};
let TH = 0;
export function mood(threat = 0) {
  TH = Math.max(-1, Math.min(1, threat));
  for (const k in MOODS) { const m = MOODS[k]; M[k] = TH < 0 ? mix(m[1], m[0], -TH) : mix(m[1], m[2], TH); }
  // pre-dawn yard sky: three flat bands, no orange, no moon, no stars
  PAL.adze = { sky: [M.skyD, M.skyD, M.dawn2, M.dawn, M.dawn], fog: M.smoke, fogC: M.dawn, hills: [M.palm, M.mango], pag: [M.palm, M.mango], moon: false, stars: false };
  return M;
}
mood(0);
export const threat = () => TH;
// default threat per light state (DESIGN-SETS 1b + section 4). The shot spec's tension curve may override per shot.
export const STATE = { LAMP: -0.25, GLOW: 0.1, FEED: 1, TRUE: 0.5, FIRE: 0.7, SMOKE: 0.6, TORCH: -0.5, DOOR: 0.15, DAWN: 0.3, YARD: 0.3 };
// <defs> in this frame's palette; the legend.mjs vignette (black .7) is replaced by Sol's indigo vignette, max .17
export const defs = () => baseDefs("adze").replace(/<radialGradient id="vig"[^]*?<\/radialGradient>/, `<radialGradient id="vig" cx="0.5" cy="0.5" r="0.78"><stop offset="0.5" stop-color="${M.vig}" stop-opacity="0"/><stop offset="1" stop-color="${M.vig}" stop-opacity="0.17"/></radialGradient>`);
// the beat tint over the whole picture (cast included), last layer before the vignette. Cold = multiply with the net-veil lavender, warm = screen with the lamp-warm wall colour.
export function grade() {
  // FABLE-CHECK-1 item 1 (4 Dec): the multiply was TH * 0.8 (a boy's shirt lost 45 per channel at feeding); now TH * 0.3 so every figure stays within +-20 per channel of its mood row
  if (TH > 0.02) return `<rect width="${W}" height="${H}" fill="${mix("#ffffff", M.net, TH * 0.3)}" style="mix-blend-mode:multiply"/>`;
  if (TH < -0.02) return `<rect width="${W}" height="${H}" fill="${M.wallWarm}" opacity="${n(-TH * 0.2)}" style="mix-blend-mode:screen"/>`;
  return "";
}
export const vignette = () => `<rect width="${W}" height="${H}" fill="url(#vig)"/>`;

const jit = (seed, amp = 1) => (hash(seed) * 2 - 1) * amp;
const pt = (p) => `${n(p.x ?? p[0])},${n(p.y ?? p[1])}`;
const blobD = (a) => { const m = a.map((p, i) => { const q = a[(i + 1) % a.length]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }; }); return `M${pt(m[m.length - 1])} ` + a.map((p, i) => `Q${pt(p)} ${pt(m[i])}`).join(" ") + " Z"; };

export function lightBlobs(x, y, radii, col, alphas, seed = 1, squash = 1) {
  let s = "";
  radii.forEach((r, j) => {
    const a = Array.from({ length: 18 }, (_, i) => { const an = i / 18 * Math.PI * 2, rr = r * (1 + jit(seed + j * 31 + i, 0.07)); return { x: x + Math.cos(an) * rr, y: y + Math.sin(an) * rr * squash }; });
    s += `<path d="${blobD(a)}" fill="${col}" opacity="${n(alphas[j])}" style="mix-blend-mode:screen"/>`;
  });
  return s;
}
export function ink(d, w, seed = 1, k = 1, col = INK) {
  const da = Array.from({ length: 6 }, (_, i) => n((7 + hash(seed * 7 + i) * 30) * k)).join(" ");
  return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w)}" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${col}" stroke-width="${n(w * 1.9)}" stroke-dasharray="${da}" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>`;
}
export function wob(pts, seed = 1, amp = 4, per = 60) {
  const out = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length], ax = a.x ?? a[0], ay = a.y ?? a[1], bx = b.x ?? b[0], by = b.y ?? b[1];
    const len = Math.hypot(bx - ax, by - ay), k = Math.max(1, Math.round(len / per)), nx = -(by - ay) / (len || 1), ny = (bx - ax) / (len || 1);
    for (let j = 0; j < k; j++) { const u = j / k, d = j === 0 ? 0 : jit(seed * 131 + i * 17 + j, amp); out.push({ x: lerp(ax, bx, u) + nx * d, y: lerp(ay, by, u) + ny * d }); }
  });
  return out;
}
// 2-3 hand-cut tone patches inside a box (use inside a clip-path group of the shape): big soft-edged blobs of the given colours at low opacity
export function patches(box, cols, seed = 1, count = 3, a = 0.35) {
  const [x0, y0, x1, y1] = box; let s = "";
  for (let i = 0; i < count; i++) {
    const cx = lerp(x0, x1, hash(seed + i * 7)), cy = lerp(y0, y1, hash(seed + i * 7 + 1)), rx = (x1 - x0) * (0.25 + 0.3 * hash(seed + i * 7 + 2)), ry = (y1 - y0) * (0.2 + 0.3 * hash(seed + i * 7 + 3));
    const p = Array.from({ length: 12 }, (_, j) => { const an = j / 12 * Math.PI * 2, rr = 1 + jit(seed + i * 19 + j, 0.18); return { x: cx + Math.cos(an) * rx * rr, y: cy + Math.sin(an) * ry * rr }; });
    s += `<path d="${blobD(p)}" fill="${cols[i % cols.length]}" opacity="${n(a)}"/>`;
  }
  return s;
}
export function dabs(box, count, seed, cols, len = 30, w = 6, a = 0.5) {
  const [x0, y0, x1, y1] = box; let s = "";
  for (let i = 0; i < count; i++) {
    const x = lerp(x0, x1, hash(seed + i * 3)), y = lerp(y0, y1, hash(seed + i * 3 + 1)), L = len * (0.4 + hash(seed + i * 3 + 2)), an = jit(seed + i * 5, 0.3), ww = w * (0.5 + hash(seed + i * 7));
    s += `<path d="M${n(x)},${n(y)} l${n(L * Math.cos(an))},${n(L * Math.sin(an))}" stroke="${cols[i % cols.length]}" stroke-width="${n(ww)}" stroke-linecap="round" opacity="${n(a * (0.6 + 0.6 * hash(seed + i * 11)))}"/>`;
  }
  return s;
}
export function blades(x0, x1, yb, h, count, seed, cols, lean = 0) {
  let s = "";
  for (let i = 0; i < count; i++) {
    const x = lerp(x0, x1, hash(seed + i * 1.7)), hh = h * (0.5 + 0.7 * hash(seed + i * 2.3)), w = 3 + 6 * hash(seed + i * 3.1), l = lean * hh + jit(seed + i * 4.3, hh * 0.25);
    s += `<path d="M${n(x - w)},${n(yb)} Q${n(x + l * 0.4)},${n(yb - hh * 0.6)} ${n(x + l)},${n(yb - hh)} Q${n(x + l * 0.3 + w * 0.3)},${n(yb - hh * 0.5)} ${n(x + w)},${n(yb)} Z" fill="${cols[i % cols.length]}"/>`;
  }
  return s;
}

// Sol: hash(i) field of 1-2 px dots at about 2 % opacity
export function grain(seed = 1, a = 0.02) {
  let s = "";
  for (let i = 0; i < 900; i++) s += `<rect x="${n(hash(seed + i * 3.7) * W)}" y="${n(hash(seed + i * 5.1 + 2) * H)}" width="${n(1 + hash(i))}" height="${n(1 + hash(i + 9))}" fill="${i % 2 ? "#ffffff" : INK}" opacity="${n(a)}"/>`;
  return s;
}
export { INK, W, H, n, lerp, clamp, hash, mix };

// ---- figure helpers, copied unchanged from legend-erlking-look.mjs (people and creature builders know them):
//   LK.smoothPath(pts, closed, ten)   Catmull-Rom through [x,y] points -> path d (ten 0.5 = round, 0.3 = tighter)
//   LK.taper(pts, w0, w1, swell, seed)  a brush stroke along a centreline: filled path d whose width runs w0 -> w1 and SWELLS by `swell` mid-stroke
//   LK.paint(pts, o)  a painted form from a closed outline: shade base, lit shape (one hard shade crescent on the side away from the light),
//                     2-3 tone patches, an inner rim crescent, swelling ink on top. o { id (unique clip id, required), fill, shade, rim, side (+1 light
//                     screen-right), off, rimW, cols, np, pa, seed, ink (width; 0 = none), kd, ten, extra (svg drawn inside the clip) }
const f2 = (v) => Math.round(v * 100) / 100, pt2 = (p) => `${f2(p.x ?? p[0])},${f2(p.y ?? p[1])}`;
export function smoothPath(pts, closed = true, ten = 0.5) {
  const N = pts.length; if (N < 3) return "M" + pts.map(pt).join("L") + (closed ? "Z" : "");
  const P = (i) => closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))], X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1];
  let d = `M${pt2(pts[0])}`; const last = closed ? N : N - 1;
  for (let i = 0; i < last; i++) { const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += `C${f2(X(p1) + (X(p2) - X(p0)) * ten / 3)},${f2(Y(p1) + (Y(p2) - Y(p0)) * ten / 3)} ${f2(X(p2) - (X(p3) - X(p1)) * ten / 3)},${f2(Y(p2) - (Y(p3) - Y(p1)) * ten / 3)} ${pt2(p2)}`; }
  return d + (closed ? "Z" : "");
}
export function taperPts(pts, w0, w1, swell = 0, seed = 1) {
  const N = pts.length, L = [], R = [], X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1];
  for (let i = 0; i < N; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(N - 1, i + 1)], dx = X(b) - X(a), dy = Y(b) - Y(a), l = Math.hypot(dx, dy) || 1, s = i / Math.max(1, N - 1);
    const w = Math.max(0.05, (lerp(w0, w1, s) + swell * Math.sin(Math.PI * s) * (0.7 + 0.6 * hash(seed + i * 3.3))) / 2);
    L.push([X(pts[i]) - dy / l * w, Y(pts[i]) + dx / l * w]); R.push([X(pts[i]) + dy / l * w, Y(pts[i]) - dx / l * w]);
  }
  return L.concat(R.reverse());
}
export const taper = (pts, w0, w1, swell = 0, seed = 1) => smoothPath(taperPts(pts, w0, w1, swell, seed), true, 0.4);
export function paint(pts, o = {}) {
  const ten = o.ten ?? 0.5, d = smoothPath(pts, true, ten), side = o.side ?? 1, off = o.off ?? 2, rw = o.rimW ?? 0, X = (p) => p.x ?? p[0], Y = (p) => p.y ?? p[1];
  const xs = pts.map(X), ys = pts.map(Y), bx = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], sh = (dx, dy) => smoothPath(pts.map((p) => [X(p) + dx, Y(p) + dy]), true, ten);
  let s = `<clipPath id="${o.id}"><path d="${d}"/></clipPath><path d="${d}" fill="${o.shade ?? o.fill}"/><g clip-path="url(#${o.id})">`;
  if (o.shade) s += `<path d="${sh(side * off, -off * 0.3)}" fill="${o.fill}"/>`;
  if (o.cols) s += patches(bx, o.cols, o.seed ?? 1, o.np ?? 3, o.pa ?? 0.3);
  if (o.extra) s += o.extra;
  if (rw > 0 && o.rim) s += `<path fill-rule="evenodd" d="M${f2(bx[0] - 99)},${f2(bx[1] - 99)}H${f2(bx[2] + 99)}V${f2(bx[3] + 99)}H${f2(bx[0] - 99)}Z ${sh(-side * rw, rw * 0.35)}" fill="${o.rim}"/>`;
  s += `</g>`;
  if (o.ink !== 0) s += ink(d, o.ink ?? 0.8, o.seed ?? 1, o.kd ?? 0.25);
  return s;
}

// ---- compact: copied unchanged from the Erlking module (file weight only, the picture is unchanged)
//   LK.compact(svg, { dec, id })   rounds every path d to `dec` decimals (1 is enough below k 5 px per u), turns each LK.ink pair (solid + dashed copy of the same
//                                   d) into one path + a <use> (the dashed copy inherits its width from the use), and lets every clipPath <use> the filled path
//                                   that has the same d (LK.paint and the libs' clipG pattern). id = a prefix unique in the page (e.g. the lib's next clip id).
export function compact(svg, o = {}) {
  const dec = o.dec ?? 1, p = 10 ** dec, pre = o.id ?? "lkc";
  const r = (v) => (Math.round(+v * p) / p).toString().replace(/^(-?)0\./, "$1.");
  let s = svg.replace(/ d="([^"]*)"/g, (m, d) => ` d="${d.replace(/-?\d*\.\d+/g, r)}"`), i = 0;
  s = s.replace(/<path d="([^"]*)" fill="none" stroke="([^"]*)" stroke-width="([^"]*)" stroke-linejoin="round" stroke-linecap="round"\/><path d="\1" fill="none" stroke="\2" stroke-width="([^"]*)" stroke-dasharray="([^"]*)" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"\/>/g,
    (m, d, c, w, w2, da) => { const id = `${pre}i${i++}`; return `<g stroke-width="${w}"><path id="${id}" d="${d}" fill="none" stroke="${c}" stroke-linejoin="round" stroke-linecap="round"/></g><use href="#${id}" stroke-width="${w2}" stroke-dasharray="${da}" opacity="0.55"/>`; });
  s = s.replace(/<path d="([^"]*)" fill="([^"]*)"\/><clipPath id="([^"]*)"><path d="\1"\/><\/clipPath>/g, (m, d, f, id) => `<path id="${id}s" d="${d}" fill="${f}"/><clipPath id="${id}"><use href="#${id}s"/></clipPath>`);
  s = s.replace(/<clipPath id="([^"]*)"><path d="([^"]*)"\/><\/clipPath><path d="\2" fill="([^"]*)"\/>/g, (m, id, d, f) => `<clipPath id="${id}"><use href="#${id}s"/></clipPath><path id="${id}s" d="${d}" fill="${f}"/>`);
  return s;
}
