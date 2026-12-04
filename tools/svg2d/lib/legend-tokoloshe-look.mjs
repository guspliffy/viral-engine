// The Tokoloshe (Zulu / Xhosa river-creature folklore): THE LOOK (T1, 4 Dec 2026). Colour by the beat + painterly marks, same construction and API as
// legend-adze-look.mjs (MOODS, mood, M, defs, grade, vignette, STATE, lightBlobs, ink, patches, dabs, blades, wob, grain, + figure helpers + compact).
// ALL colours are Sol's: the CALM stop of every key is a hex of DESIGN-SETS.md section 0 (round-2 look + the round-1 nest; gaps sampled from ref/*.jpg);
// relief and threat stops are derived from it below (shift toward the light state's colour of DESIGN-SETS 1b), never toward grey.
// Every lib of this film (sets TS, people TP, creature TC) takes ALL its colours from M after mood(threat); no hex colour outside this table except the INK line.
// Deterministic: hash() seeds only.
//
// USAGE  import * as LK from "./legend-tokoloshe-look.mjs";
//   LK.mood(threat)     FIRST in every frame. threat -1 warm relief (lamp full, gogo awake) .. 0 night calm (cold moon, the lamp low) .. 0.5 it is near
//                       (plaster, skin and bedding drain toward the dark under the bed) .. 1 danger (drained: only eyes, teeth, claws, stone glint, moonCut stay bright)
//   LK.M.<key>          the colour of this frame. x = base, xT = tone / second stop, xL = line (Sol's base / tone / extra). Keys by group (DESIGN-SETS section 0 row names):
//     ROOM     ink  wall wallT  wallWarm (lamp pool on plaster)  wallMoon (moon on plaster, hut outside)  band bandT (dotted wall band, dots / wall tone)
//              thatch thatchT  thatchOut thatchOutT  earth earthT  underBed underBedT  brick brickT brickTop brickMoon brickMoonT
//              ironG ironGT (girl's bed)  ironO ironOT ironOFinial (gogo's)  mattress mattressT mattressDots  blanketG blanketGT blanketGNavy blanketGGold
//              blanketO blanketOT blanketOGold blanketOTassel  pillowO pillowOT pillowODots  mat matT matBands  window windowT  door doorT  cupboard cupboardT
//              crate crateT crateTop crateTopT  lampIron lampIronT  glass glassT glassClose glassCloseT  cobs  woven wovenT wovenDots
//              beadHang beadHangRed beadHangWhite beadHangBlue  enamel enamelT enamelRim (chips = INK)  stone stoneT stoneGlint  stoneM stoneMT stoneMCap stoneMCapT stoneMGlint stoneMRunoff stoneMRunoffT
//     LIGHT    moon (hard slash, .57 frame 0 / .35)  moonCut (crispest edge)  moonDisc moonDiscT  lampPool  flame flameCore flameClose  amberRim amberRimT
//              puddle puddleT trail trailT  prints printsT printsRim  bead beadT  vig (vignette)
//     YARD     sky skyT (high / low)  cloud  bush  farTrees  reedsNight reedsNightT (= nestReed1, cold) river riverT (= puddle; glints in moonCut)
//     MORNING  nestHollow nestHollowT nestRim nestRimT nestReed1 nestReed1T nestReed2 nestReed2T nestReed3 nestReed3T nestWeed nestWeedT
//              mornEarth mornEarthT mornWall mornWallT mornMat mornMatT mornRail mornRailT mornDoor mornDoorT mornSun (.44) mornTrees  broom broomT broomBristle broomBristleT
//     PEOPLE   girlSkin girlSkinT girlSkinWarm girlFoot girlFootT girlFootEdge  girlHair girlHairT  girlDress girlDressT  girlPocket girlPocketT girlDots girlStitch
//              gogoSkin gogoSkinT gogoHand gogoTemple gogoTempleT  gogoGown gogoGownT gogoGownLit  gogoDoek gogoDoekT gogoPin  gogoWaist gogoWaistT (morning waist cloth, mapped)
//     CREATURE slate slateT  farLimb farLimbT  bruise  arm0 arm0T web0 web0T (frame-0 arm)  pelt peltT  web webT  claws clawsT  gums  teeth teethT  gape gapeT
//              eye pupil socket  gills gillsT  hinge hingeT  heroShade  flank flankT  creatureReed creatureReedT  creatureWeed creatureWeedT
//   LK.defs()           <defs> once per page (sky gradient in the night-yard stops, vignette in vig, max .15; the legend.mjs warm / red / cool gradients exist but are NOT
//                       Sol colours: paint lights with lightBlobs and M colours instead)
//   ... set, people, creature ...  then  LK.grade() + LK.vignette() + LK.grain(seed)   (grade = the beat tint over the whole picture, cast included)
//   LK.STATE[light]     default threat of each light state (DESIGN-SETS 1b / section 4); a shot may override it from the shot spec's tension curve:
//                       NIGHT .2 (lamp low, shutter shut) · MOON .3 (open window slot) · LAMP -.2 (wick up) · DARK .85 (room drained; 25-26 use 1) · YARD .3 (outside)
//                       · RELIEF -.6 (lamp full, gogo awake) · MORNING -.3 (sun through the door) · NEST .4 (the stone close; 36: .5)
// PAINTERLY HELPERS (screen px)
//   LK.lightBlobs(x, y, radii[], col, alphas[], seed, squash)   painted light: nested hand-cut flat shapes, screen blend (lamp pool, window glow, sun patch)
//   LK.ink(d, w, seed, k, col)  an ink line that swells and thins (two strokes, one dashed at 1.9x)
//   LK.patches(box, cols[], seed, count, a)   2-3 hand-cut tone patches inside a box (call inside <g clip-path>): colour varies inside every big shape
//   LK.dabs(box, count, seed, cols[], lenPx, wPx, a)  seeded brush dabs (plaster, thatch, cloth weave, mat)
//   LK.blades(x0, x1, yBase, hPx, count, seed, cols[], lean)  grass / reed blades: thin tapered triangles
//   LK.wob(pts, seed, ampPx, perPx)  wobble a polygon's edges (hand-cut edge), returns points
//   LK.grain(seed, alpha)       paper grain over the whole frame: 1-2 px dots, default alpha .04 (DESIGN-SETS 0), under the grade
//   LK.smoothPath / taperPts / taper / paint / compact   figure helpers, exactly as in the Erlking module (see the comments at the bottom)
import { W, H, PAL, n, lerp, clamp, hash, mix, defs as baseDefs } from "./legend.mjs";
const INK = "#15152B"; // DESIGN-SETS 0: all outlines (re-exported below)

// Kinds decide how a Sol hex becomes [relief, calm, threat]; calm is always the Sol hex.
//   s  surface / dark matter: relief toward the lamp-warm plaster (.30), threat toward the dark under the bed (.40)
//   c  cloth / light object:  relief warm .18, threat toward the dark .30 (keeps its hue)
//   k  skin: relief toward the amber rim (.28), threat cools toward the moonlit brick violet (.35) (violet, never grey)
//   d  line / outline / dark: relief warm .12, threat toward the vignette ink .25
//   w  cold outdoor / night:  relief warm .08, threat toward the dark .35
//   e  emissive light (flame, moon, lamp pool, eyes): constant (a light never changes colour; it only grows or shrinks)
const WARM = "#D05824", COLD = "#15162D", AMB = "#E9A43E", ASH = "#58416A", DEEP = "#15132E";
const KIND = { s: [WARM, 0.3, COLD, 0.4], c: [WARM, 0.18, COLD, 0.3], k: [AMB, 0.28, ASH, 0.35], d: [WARM, 0.12, DEEP, 0.25], w: [WARM, 0.08, COLD, 0.35], e: null };
const T = (kind, c) => { const k = KIND[kind]; return k ? [mix(c, k[0], k[1]), c, mix(c, k[2], k[3])] : [c, c, c]; };
// key: [kind, calm hex]
const SRC = {
  // ---- room (DESIGN-SETS 0, group ROOM)
  ink: ["e", "#15152B"],
  wall: ["s", "#72374D"], wallT: ["s", "#4E2B53"], wallWarm: ["s", "#D05824"], wallMoon: ["w", "#3E4498"], band: ["c", "#F59235"], bandT: ["s", "#4E2B53"],
  thatch: ["s", "#AF663D"], thatchT: ["s", "#814430"], thatchOut: ["w", "#956044"], thatchOutT: ["w", "#63394A"],
  earth: ["s", "#282C63"], earthT: ["s", "#22204D"], underBed: ["d", "#15162D"], underBedT: ["d", "#101322"],
  brick: ["s", "#A54B4C"], brickT: ["s", "#793143"], brickTop: ["s", "#BC655C"], brickMoon: ["w", "#73517E"], brickMoonT: ["w", "#58416A"],
  ironG: ["s", "#373D75"], ironGT: ["s", "#252954"], ironO: ["s", "#414372"], ironOT: ["s", "#2A2A51"], ironOFinial: ["c", "#E98D20"],
  mattress: ["c", "#DFC49E"], mattressT: ["c", "#98839C"], mattressDots: ["d", "#2C3270"],
  blanketG: ["c", "#9E394F"], blanketGT: ["s", "#6E294C"], blanketGNavy: ["s", "#30285F"], blanketGGold: ["c", "#F07E0C"],
  blanketO: ["s", "#352D6A"], blanketOT: ["s", "#26234E"], blanketOGold: ["c", "#E98D20"], blanketOTassel: ["c", "#B4682E"],
  pillowO: ["c", "#E7BD85"], pillowOT: ["c", "#B78F75"], pillowODots: ["c", "#9E3252"],
  mat: ["c", "#BD8044"], matT: ["s", "#915232"], matBands: ["c", "#9E3252"],
  window: ["w", "#2B8891"], windowT: ["w", "#1F596E"], door: ["w", "#377F7D"], doorT: ["w", "#256064"], cupboard: ["w", "#277486"], cupboardT: ["w", "#1D536A"],
  crate: ["s", "#A57045"], crateT: ["s", "#4D605C"], crateTop: ["s", "#B46B40"], crateTopT: ["s", "#82473B"],
  lampIron: ["d", "#48293A"], lampIronT: ["d", "#2B2038"], glass: ["e", "#F2A438"], glassT: ["e", "#CC6A35"], glassClose: ["e", "#E2A23A"], glassCloseT: ["e", "#AF6833"],
  cobs: ["c", "#DC8D42"], woven: ["c", "#BD8044"], wovenT: ["s", "#915232"], wovenDots: ["c", "#F59235"],
  beadHang: ["c", "#F59235"], beadHangRed: ["c", "#9E3252"], beadHangWhite: ["c", "#F3ECDA"], beadHangBlue: ["d", "#2C3270"],
  enamel: ["c", "#DFC49E"], enamelT: ["c", "#98839C"], enamelRim: ["s", "#373D75"],
  stone: ["w", "#4A567C"], stoneT: ["w", "#363950"], stoneGlint: ["e", "#A1BED6"],
  stoneM: ["w", "#424760"], stoneMT: ["w", "#292D45"], stoneMCap: ["w", "#788BAD"], stoneMCapT: ["w", "#57698E"], stoneMGlint: ["e", "#D1E9EB"], stoneMRunoff: ["w", "#6A87B6"], stoneMRunoffT: ["w", "#465D8D"],
  // ---- light
  moon: ["e", "#416AB8"], moonCut: ["e", "#B8DFFF"], moonDisc: ["e", "#B3D3DA"], moonDiscT: ["e", "#8FADB9"], lampPool: ["e", "#F8A33D"],
  flame: ["e", "#FFBC48"], flameCore: ["e", "#FFE293"], flameClose: ["e", "#FFF1AE"], amberRim: ["e", "#E9A43E"], amberRimT: ["e", "#BD722F"],
  puddle: ["w", "#365587"], puddleT: ["w", "#263564"], trail: ["w", "#36578D"], trailT: ["w", "#283C71"],
  prints: ["w", "#2F4F7E"], printsT: ["w", "#222D58"], printsRim: ["e", "#6487AE"], bead: ["e", "#678AB2"], beadT: ["e", "#9AB2C6"], vig: ["e", "#15132E"],
  // ---- yard (DESIGN-SETS 1c)
  sky: ["w", "#141D58"], skyT: ["w", "#171B58"], cloud: ["w", "#182363"], bush: ["w", "#121238"], farTrees: ["w", "#171D4D"],
  reedsNight: ["w", "#777A3F"], reedsNightT: ["w", "#4C5537"], river: ["w", "#365587"], riverT: ["w", "#263564"], // aliases: no hex of their own in Sol (= nest reed 1, = puddle); tips in moonCut
  // ---- morning + nest (DESIGN-SETS 1d, SOL-BUILD-PROMPTS section 5n)
  nestHollow: ["d", "#29283B"], nestHollowT: ["d", "#1E2232"], nestRim: ["s", "#58453D"], nestRimT: ["s", "#3C3339"],
  nestReed1: ["w", "#777A3F"], nestReed1T: ["w", "#4C5537"], nestReed2: ["w", "#9C8C50"], nestReed2T: ["w", "#655C41"], nestReed3: ["w", "#7C5F42"], nestReed3T: ["w", "#514136"],
  nestWeed: ["w", "#6F783E"], nestWeedT: ["w", "#474F34"],
  mornEarth: ["s", "#62475A"], mornEarthT: ["s", "#4E3C53"], mornWall: ["s", "#805465"], mornWallT: ["s", "#603E55"], mornMat: ["c", "#AC7C46"], mornMatT: ["s", "#7D563B"],
  mornRail: ["s", "#3E3C61"], mornRailT: ["s", "#2D2A4B"], mornDoor: ["e", "#D8BD82"], mornDoorT: ["e", "#9FAD73"], mornSun: ["e", "#D9AE6C"], mornTrees: ["w", "#90A678"],
  broom: ["s", "#AB773D"], broomT: ["s", "#76503A"], broomBristle: ["c", "#C59A55"], broomBristleT: ["c", "#8D6B43"],
  // ---- people (DESIGN-SETS 0, DESIGN-PEOPLE)
  girlSkin: ["k", "#9B5335"], girlSkinT: ["k", "#723927"], girlSkinWarm: ["k", "#B97746"], girlFoot: ["k", "#8F492F"], girlFootT: ["k", "#6D342B"], girlFootEdge: ["k", "#B07870"],
  girlHair: ["d", "#21182D"], girlHairT: ["d", "#31223B"], girlDress: ["c", "#F0CC92"], girlDressT: ["c", "#BFA181"], girlPocket: ["s", "#323255"], girlPocketT: ["s", "#24213D"],
  girlDots: ["c", "#F3ECDA"], girlStitch: ["c", "#9E3252"],
  gogoSkin: ["k", "#925033"], gogoSkinT: ["k", "#6C342B"], gogoHand: ["k", "#B5734B"], gogoTemple: ["k", "#BCB4A7"], gogoTempleT: ["k", "#8D8797"],
  gogoGown: ["c", "#A95263"], gogoGownT: ["s", "#79394E"], gogoGownLit: ["c", "#BF6B73"], gogoDoek: ["s", "#36325E"], gogoDoekT: ["s", "#24213E"], gogoPin: ["c", "#F3C7AE"],
  gogoWaist: ["c", "#C38A48"], gogoWaistT: ["s", "#8E5037"],
  // ---- creature (DESIGN-SETS 0, CREATURE-BRIEF v2)
  slate: ["s", "#79798E"], slateT: ["s", "#53536E"], farLimb: ["s", "#53536E"], farLimbT: ["s", "#36364F"], bruise: ["s", "#49345F"],
  arm0: ["s", "#888FA9"], arm0T: ["s", "#565673"], web0: ["s", "#865F80"], web0T: ["s", "#614668"],
  pelt: ["d", "#211A36"], peltT: ["d", "#352745"], web: ["s", "#976C87"], webT: ["s", "#694760"], claws: ["d", "#181527"], clawsT: ["d", "#34304D"],
  gums: ["d", "#251A31"], teeth: ["e", "#DDC49B"], teethT: ["c", "#A98C69"], gape: ["d", "#141329"], gapeT: ["d", "#261B32"],
  eye: ["e", "#CFC2A0"], pupil: ["d", "#131323"], socket: ["d", "#242036"],
  gills: ["s", "#976479"], gillsT: ["s", "#684661"], hinge: ["s", "#9A573B"], hingeT: ["s", "#66415B"], heroShade: ["s", "#41425E"],
  flank: ["s", "#9C6575"], flankT: ["s", "#623D59"], creatureReed: ["c", "#B68B58"], creatureReedT: ["s", "#78543F"], creatureWeed: ["w", "#42492F"], creatureWeedT: ["w", "#2A342B"],
};
const MOODS = {};
for (const k in SRC) MOODS[k] = T(SRC[k][0], SRC[k][1]);
export const M = {};
let TH = 0;
export function mood(threat = 0) {
  TH = Math.max(-1, Math.min(1, threat));
  for (const k in MOODS) { const m = MOODS[k]; M[k] = TH < 0 ? mix(m[1], m[0], -TH) : mix(m[1], m[2], TH); }
  // night yard sky (DESIGN-SETS 1c): flat, no stars; the moon is painted by the sets
  PAL.tokoloshe = { sky: [M.sky, M.sky, M.skyT, M.skyT, M.skyT], fog: M.farTrees, fogC: M.cloud, hills: [M.bush, M.farTrees], pag: [M.bush, M.farTrees], moon: false, stars: false };
  return M;
}
mood(0);
export const threat = () => TH;
// default threat per light state (DESIGN-SETS 1b + section 4). The shot spec's tension curve may override per shot.
export const STATE = { NIGHT: 0.2, MOON: 0.3, LAMP: -0.2, DARK: 0.85, YARD: 0.3, RELIEF: -0.6, MORNING: -0.3, NEST: 0.4 };
// <defs> in this frame's palette; the legend.mjs vignette (black .7) is replaced by Sol's vignette ink, max .15
export const defs = () => baseDefs("tokoloshe").replace(/<radialGradient id="vig"[^]*?<\/radialGradient>/, `<radialGradient id="vig" cx="0.5" cy="0.5" r="0.78"><stop offset="0.5" stop-color="${M.vig}" stop-opacity="0"/><stop offset="1" stop-color="${M.vig}" stop-opacity="0.15"/></radialGradient>`);
// the beat tint over the whole picture (cast included), last layer before the vignette (DESIGN-SETS section 4: cold with threat, warm wins at relief).
// Cold = multiply with the moonlit plaster blue (the same gentle .3 as Adze after its Fable check: a figure stays within +-20 per channel of its mood row),
// warm = screen with the lamp-warm plaster.
export function grade() {
  if (TH > 0.02) return `<rect width="${W}" height="${H}" fill="${mix("#ffffff", M.wallMoon, TH * 0.3)}" style="mix-blend-mode:multiply"/>`;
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

// DESIGN-SETS 0: hash(i) field of 1-2 px dots at .04 opacity
export function grain(seed = 1, a = 0.04) {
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
