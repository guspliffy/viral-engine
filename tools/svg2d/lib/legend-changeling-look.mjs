// The Changeling (Irish folklore): THE LOOK (T1, 4 Dec 2026). Colour by the beat + painterly marks, same construction and API as legend-erlking-look.mjs
// (MOODS, mood, M, defs, grade, vignette, STATE, lightBlobs, ink, patches, dabs, blades, wob, grain, + figure helpers + compact), ported the Adze way.
// Sol palette ONLY (Jonny 3 Dec: "use the colors sol uses"): every stop is a hex of storyboards/series/legend/changeling/SOL-BUILD-PROMPTS.md, or (marked
// "sampled") a pixel median of a Sol ref image ref/changeling-N-*.jpg where the prompts give no hex. Nothing is mixed or invented except the blend that mood() does
// between two Sol stops. Every lib of this film (sets CS, people CP, creature CC) takes ALL its colours from M after mood(threat); no hex outside this table except INK.
// Deterministic: hash() seeds only.
//
// THE FOUR STOPS of a key are Sol's four colour states, one per hero image:
//   relief  (-1) = ref 5 the doorstep at dawn: warm spill on cold stone, real baby, mother's hand
//   calm    ( 0) = ref 2 frame 0: the fire-lit cottage night, low peat fire, moon in the window, the changeling asleep in the cradle (fire skin / linen pair)
//   half    (.5) = ref 3 the jig: moonlit kitchen, the changeling awake, cold blue creeping in (moon skin / linen pair, moon square on the table)
//   threat  ( 1) = ref 4 the iron: deep saturated indigo room, the red-hot iron the hottest colour, underlit faces
// A key Sol shows in fewer images: the missing stops take the nearest stop that has a hex (a tie goes toward the threat side), see fill().
//
// USAGE  import * as LK from "./legend-changeling-look.mjs";
//   LK.mood(threat)     FIRST in every frame. Blends between the four stops above (4-stop rule of the Erlking module: relief-calm below 0, calm-half-threat above).
//   LK.M.<key>          the colour of this frame. x = lit/base, xS = shade (Sol's second hex of the pair), xL = line/rim. Keys:
//     ROOM    wall wallS (limewash lit / shade)  wallHi (limewash band lit by sky or fire)  wallWarm (plaster warm cut, fire side)  floor floorS (flagstone, planks)
//             thatch thatchS thatchTip (roof edge)  wood woodS (timber, table, beams)  door doorS  hearth hearthS  turf turfS  sill  pad  plate plateB  dresser  rush  cradleSh
//             window  (the window recess)  shell shellS  steam  jug  spill  pot  porridge  grass grassS  stoneTread  jamb
//     CRADLE  wicker wickerS wickerBack (the cane behind)
//     FIRE    fire (body) fireCore fireGlow (lightBlobs colour) ember spill (doorstep firelight)  fireSpill
//     MOON    moon moonS moonRim  moonsq (the projected moon square on the floor)  skyNight  skyDawn0..3 (sky bands, distant hill, dark ground)  frost frostG
//     IRON    ironCold ironColdS ironFacet (cold iron, ref 2)  ironHot ironHotCore ironHandle ironGlow (red iron, ref 4; ironGlow = the hard reflected cheek/chin patch)
//     CHANGELING  chSkin chSkinS (fire / moon pair)  chEye chPupil chLid  chWrinkle  chMouth chTeeth chGum  chCheek (cower)  linen linenS lace  patchRed (repair thread)
//                  bag reed ring (pipes)  pipeBow
//     PEOPLE  mSkin mSkinS mTired mHair mHairS mFreckle  shawl shawlS  cuff cuffS  bodice petticoat apron apronS  sleeve  eye (dark iris)
//             bSkin bCheek bCurl bEye  blanket blanketS blanketStripe  needle thread
//   LK.defs()           <defs> once per page (sky gradient: dawn bands at threat < -0.3, else the night sky; vignette in Sol's indigo, max .17)
//   ... set, people, creature ...  then  LK.grade() + LK.vignette() + LK.grain(seed)
//   LK.STATE[light]     default threat of each light state; a shot may override from the shot spec's tension curve:
//                       NF night fire-lit (cottage, cradle) 0.1 · EM dying fire (embers, shots 6-10) 0.45 · MK moonlit kitchen (changeling awake, the jig) 0.55 · MO morning (real baby back) -0.2 ·
//                       WW wise woman day 0.0 · FH fairy hill night 0.7 · IR iron peak 0.95 · DS dawn doorstep -0.8
// PAINTERLY HELPERS (screen px)
//   LK.lightBlobs(x, y, radii[], col, alphas[], seed, squash)   painted light: nested hand-cut flat shapes, screen blend (fire pool, window, moon glow, iron glow)
//   LK.ink(d, w, seed, k, col)  an ink line that swells and thins (two strokes, one dashed at 1.9x)
//   LK.patches(box, cols[], seed, count, a)   2-3 hand-cut tone patches inside a box (call inside <g clip-path>)
//   LK.dabs(box, count, seed, cols[], lenPx, wPx, a)  seeded brush dabs (limewash, thatch, wicker, cloth weave)
//   LK.blades(x0, x1, yBase, hPx, count, seed, cols[], lean)  grass of single blades (doorstep verge)
//   LK.wob(pts, seed, ampPx, perPx)  wobble a polygon's edges (hand-cut edge), returns points
//   LK.grain(seed, alpha)       paper grain over the whole frame: 1-2 px dots, default alpha .02 (Sol), under the grade
//   LK.smoothPath / taperPts / taper / paint / compact   figure helpers, exactly as in the Erlking module (see the comments at the bottom)
import { W, H, INK, PAL, n, lerp, clamp, hash, mix, defs as baseDefs } from "./legend.mjs";

// key: [relief, calm, half, threat]; null = Sol shows this key in no image at that stop (filled below). One string = the same hex at all four stops
// (emissive light, ink, skin of people Sol paints in one image only: a light or a person never changes colour, the grade tints it).
const K = (...a) => a;
const SRC = {
  // ---- ROOM. wall: ref2 wall #5159a7/#343777, ref3 room #2c2b71/#232359, ref4 wall #39458f/#292963, ref5 jamb #9b838a with stone #7a759d
  wall: K("#9b838a", "#5159a7", "#2c2b71", "#39458f"), wallS: K("#7a759d", "#343777", "#232359", "#292963"),
  wallHi: K(null, "#254a89", "#2d4b87", "#3b41a3"),                       // sampled: ref2 blue band below the window, ref3 back wall, ref4 mantle wall
  wallWarm: K(null, "#ac6361", null, null),                               // ref2 plaster warm cut (fire side of the wall)
  floor: K("#7a759d", "#40396c", "#2c2b71", "#354280"), floorS: K("#53537c", "#2d2355", "#232359", "#282b62"),  // ref5 stone tread, ref2 floor + sampled shade, ref3 room, ref4 floor
  thatch: K("#bd884c", null, "#ab773e", "#b97337"), thatchS: K("#8e5c37", null, null, "#552d4b"), thatchTip: K("#d78737", null, null, null), // ref5 thatch, ref3 thatch, ref4 sampled
  wood: K(null, "#714038", "#6c4a59", "#552d4b"), woodS: K(null, "#4e3033", "#4c364e", "#4b2d4b"),   // ref2 turf, ref3 table, ref4 sampled beam
  door: K("#2a777b", null, "#134663", "#19afaf"), doorS: K("#235764", null, "#0f3555", "#19a5a5"),    // ref5 door, ref3 door, ref4 shutter (sampled)
  hearth: K(null, "#71484e", "#232369", "#4d4a7b"), hearthS: K(null, "#623b45", "#0f0f4b", "#2b2c5e"), // ref2 hearth (shade sampled), ref3 hearth stone (sampled), ref4 hearth
  turf: K(null, "#714038", null, null), turfS: K(null, "#4e3033", null, null),
  sill: K(null, "#867599", null, null),                                                                 // sampled ref2 window sill
  pad: K(null, "#4d3a6e", null, null), cradleSh: K(null, null, "#403561", null),                        // ref2 bedding, ref3 cradle shadow
  window: K(null, null, "#304d9a", null),
  plate: K(null, null, "#b9c6de", null), plateB: K(null, null, "#3b649e", null), dresser: K(null, null, "#255070", null), rush: K(null, null, "#96713b", null),
  jug: K(null, null, "#d0c9d5", null), pot: K(null, null, "#82515b", null), porridge: K(null, null, "#ddd5b9", null),
  eggshell: "#ebc8a0", shell: K(null, null, null, "#e8d0a6"), shellS: K(null, null, null, "#a99386"), steam: K(null, null, null, "#a189af"),
  grass: K("#345e6a", null, null, null), grassS: K("#477687", null, null, null), stoneTread: K("#7a759d", null, null, null), jamb: K("#9b838a", null, null, null),
  // ---- CRADLE (ref1 sheet #be7c37/#714329, ref2 #bc782e/#75452e)
  wicker: K("#bc782e", "#bc782e", "#403561", "#bc782e"), wickerS: K("#75452e", "#75452e", "#232359", "#75452e"), wickerBack: K(null, "#381f29", null, null),
  // ---- FIRE. ref5 fire spill #e5a060, ref2 fire #cf6936 + ember #b94f2c (core sampled #ffa537), ref3 ember #ab462a, ref4 coals #a64c32, ref1 fire shape #dc7136
  fire: K("#e5a060", "#cf6936", "#ab462a", "#a64c32"), fireCore: K("#fcae65", "#ffa537", null, null), fireGlow: K("#e5a060", "#dc7136", null, "#a64c32"),
  ember: K(null, "#b94f2c", "#ab462a", "#a64c32"), spill: K("#e5a060", null, null, null), fireSpill: K("#fcae65", null, null, null),
  // ---- MOON / SKY / FROST
  moon: "#d9e7d0", moonS: "#cfd8ee", moonRim: "#cfd8ee", moonsq: K(null, null, "#829ddf", "#829ddf"), skyNight: "#203b92",
  skyDawn0: "#465da6", skyDawn1: "#c47e9e", skyDawn2: "#444d80", skyDawn3: "#233773",          // ref5 sky, rose bands, distant hill; skyDawn3 sampled (ground below the hill)
  frost: "#dfe9ff", frostG: "#c8d8f6",
  // ---- IRON (emissive: constant). cold = ref2 scissors, red-hot = ref4
  ironCold: "#707086", ironColdS: "#494858", ironFacet: "#aa9eb8", ironHot: "#fb3627", ironHotCore: "#ff6845", ironHandle: "#9b323d", ironGlow: "#e64e47",
  // ---- CHANGELING. skin: fire pair (ref1/2) at relief+calm, moon pair (ref1/3/4) at half+threat
  chSkin: K("#c9b08a", "#c9b08a", "#8e9aa8", "#8e9aa8"), chSkinS: K("#8f7a5e", "#8f7a5e", "#56627a", "#56627a"),
  chEye: K("#ffd21f", "#ffd21f", "#f2e23a", "#f2e23a"), chPupil: K("#1a1208", "#1a1208", "#0e1024", "#0e1024"), chLid: K("#7a4a3a", "#7a4a3a", "#3c4468", "#3c4468"),
  chWrinkle: K("#3a2a24", "#3a2a24", "#1b1f3a", "#1b1f3a"), chMouth: K("#4a1024", "#4a1024", "#2a0f2e", "#2a0f2e"), chTeeth: K("#9a9a92", "#9a9a92", "#8a90a0", "#8a90a0"), chGum: K("#6a2a3a", "#6a2a3a", "#4a2a4a", "#4a2a4a"),
  chCheek: "#b7464f",
  linen: K("#f1e3c4", "#f1e3c4", "#b9c6de", "#b9c6de"), linenS: K("#c99a6a", "#c99a6a", "#6f7fb0", "#6f7fb0"), lace: K("#fff6dc", "#fff6dc", "#e6eeff", "#e6eeff"),
  // 4 Dec Fable 15-16: the creature lit by the red-hot iron (ref 4) is khaki skin + cream gown, NOT moon blue; cream teeth (ref 4 teeth, #9a9a92 read as a grey comb). One value at every stop.
  chSkinIR: "#a89a74", chSkinSIR: "#7a7458", linenIR: "#eadfc6", linenSIR: "#b8a98a", laceIR: "#f4ead2", chTeethC: "#d8cfb8",
  patchRed: K("#a8433d", "#a8433d", "#a64149", "#a64149"),
  bag: K("#5a7a3a", "#5a7a3a", "#3a5a5a", "#3a5a5a"), reed: K("#b98a3e", "#b98a3e", "#8a8a9a", "#8a8a9a"), ring: K("#e4d7b6", "#e4d7b6", "#e6dec4", "#e6dec4"), pipeBow: "#e4d7b6",
  // ---- PEOPLE (ref4 + ref5 only: mother, baby; one value at every stop)
  mSkin: "#e8b890", mSkinS: "#c08a68", mTired: "#b08078", mHair: "#6a2a1c", mHairS: "#3d202a", mFreckle: "#c08a68",
  shawl: "#4f6a4a", shawlS: "#314a41", cuff: "#4f6a4a", cuffS: "#354c38", bodice: "#2c3a66", sleeve: "#2c3a66", petticoat: "#a8402c", apron: "#e6d8b8", apronS: "#a89e91", eye: "#20182d",
  bSkin: "#f4c4a8", bCheek: "#ee9a8a", bCurl: "#8a3a22", bEye: "#20182d", blanket: "#d8c8a0", blanketS: "#ab9a84", blanketStripe: "#4a6aa0",
  needle: "#e4d7b6", thread: "#b7373d",
  shawlO: "#877628", shawlOS: "#5e4e1e",                                                                            // 4 Dec Fable 8/10: the olive shawl + sleeve, sampled from ref 4 (the people lib reads these)
  // ---- SETS (T2a, 4 Dec 2026): hex of DESIGN-SETS section 0, one value at every stop (the grade tints it). Sampled from ref/changeling-N-*.jpg 5x5 medians where marked.
  dadoStrip: "#c09380", dadoBand: "#2d578e", dadoGround: "#1c4978", dadoScallop: "#c67e36", dadoDrop: "#c77a3c",   // ref2 dado band (sampled 710,373 710,381 735,432 791,397 762,428)
  rug: "#98315c", rugS: "#8c324f",                                                                              // ref2 hearth rug (sampled 866,1560 900,1530)
  shelf: "#91698c", shelfLace: "#e3b99d", shelfBr: "#734049",                                                     // ref4 shelf, lace trim, bracket (sampled 150,180 60,225 285,270)
  crock: "#df9c4e", crockDot: "#a93c43", jugPink: "#b84677",                                                      // ref4 shelf crock, its dots, pink jug (sampled 40,110 65,103 200,110)
  straw: "#ca884c", rowan: "#cf5c55",                                                                             // ref4 straw + rowan bunch (sampled 224,360 205,455)
  shutterBand: "#dfa33e", shutterDot: "#088c91",                                                                  // ref4 shutter band + dot (sampled 40,640 110,635)
  potIron: "#0c0f2f",                                                                                             // ref3 crane pot (sampled 830,405)
  reveal: "#428be0", revealS: "#2f3c8e", fern: "#707fc4",                                                         // ref2 window reveal lit/shade (625,150 730,150), frost ferns (825,352)
  tableLeg: "#884b4f", doorRing: "#3f487f", bolt: "#774d61", wallStone: "#9e8491",                                // ref3 table leg (770,1530), door ring + nails (126,790), ref5 bolt (120,470), wall stone (900,700)
  fingers: "#8c93a6", fingersS: "#565c78",                                                                        // ref2 sill fingers (section 2)
  fireIR: "#dc7136",                                                                                              // iron-peak fire blob (section 3: 380 px #dc7136)
  // ---- INK / light
  vig: "#242365",                                                                                    // ref1 indigo field, the vignette colour (max .17)
};
// fill nulls with the nearest non-null stop (tie: toward threat); a string = four equal stops
const fill = (a) => { if (typeof a === "string") return [a, a, a, a]; return a.map((v, i) => { if (v) return v; for (let d = 1; d < 4; d++) { if (a[i + d]) return a[i + d]; if (a[i - d]) return a[i - d]; } throw new Error("key without any hex"); }); };
const MOODS = {};
for (const k in SRC) MOODS[k] = fill(SRC[k]);
export const M = {};
let TH = 0;
export function mood(threat = 0) {
  TH = Math.max(-1, Math.min(1, threat));
  for (const k in MOODS) {
    const m = MOODS[k];
    M[k] = TH < 0 ? mix(m[1], m[0], -TH) : TH < 0.5 ? mix(m[1], m[2], TH * 2) : mix(m[2], m[3], TH * 2 - 1);
  }
  // sky for the window and the doorstep: dawn bands (rose low) once the mood is toward relief, else Sol's night window sky; the moon is a disc, set by the sets lib
  const dawn = TH < -0.3;
  PAL.changeling = dawn ? { sky: [M.skyDawn0, M.skyDawn0, M.skyDawn1, M.skyDawn1, M.skyDawn2], fog: M.skyDawn2, fogC: M.skyDawn1, hills: [M.skyDawn2, M.skyDawn3], pag: [M.skyDawn2, M.skyDawn3], moon: false, stars: false }
    : { sky: [M.skyNight, M.skyNight, M.skyNight, M.skyNight, M.skyNight], fog: M.wall, fogC: M.wallHi, hills: [M.wallS, M.wallS], pag: [M.wallS, M.wallS], moon: true, stars: false };
  return M;
}
mood(0);
export const threat = () => TH;
// default threat per light state. The shot spec's tension curve may override per shot.
export const STATE = { NF: 0.1, EM: 0.45, MK: 0.55, MO: -0.2, WW: 0.0, FH: 0.7, IR: 0.95, DS: -0.8 };
// <defs> in this frame's palette; the legend.mjs vignette (black .7) is replaced by Sol's indigo vignette, max .17
export const defs = () => baseDefs("changeling").replace(/<radialGradient id="vig"[^]*?<\/radialGradient>/, `<radialGradient id="vig" cx="0.5" cy="0.5" r="0.78"><stop offset="0.5" stop-color="${M.vig}" stop-opacity="0"/><stop offset="1" stop-color="${M.vig}" stop-opacity="0.17"/></radialGradient>`);
// the beat tint over the whole picture (cast included), last layer before the vignette. Cold = multiply with Sol's moon lace blue, warm = screen with the doorstep fire spill.
export function grade() {
  if (TH > 0.02) return `<rect width="${W}" height="${H}" fill="${mix("#ffffff", "#e6eeff", Math.min(1, TH * 0.8))}" style="mix-blend-mode:multiply"/>`;
  if (TH < -0.02) return `<rect width="${W}" height="${H}" fill="${M.spill}" opacity="${n(-TH * 0.2)}" style="mix-blend-mode:screen"/>`;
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
// Sol: hash(i) field of 1-2 px dots at about 2 % opacity (as in the Adze module)
export function grain(seed = 1, a = 0.02) {
  let s = "";
  for (let i = 0; i < 900; i++) s += `<rect x="${n(hash(seed + i * 3.7) * W)}" y="${n(hash(seed + i * 5.1 + 2) * H)}" width="${n(1 + hash(i))}" height="${n(1 + hash(i + 9))}" fill="${i % 2 ? "#ffffff" : INK}" opacity="${n(a)}"/>`;
  return s;
}
export { INK, W, H, n, lerp, clamp, hash, mix };

// ---- ADDED by the king builder (T-K1, 3 Dec 2026): painterly figure helpers, shared by the king and (later) the daughters. Nothing above changed.
//   LK.smoothPath(pts, closed, ten)   Catmull-Rom through [x,y] points -> path d (ten 0.5 = round, 0.3 = tighter)
//   LK.taper(pts, w0, w1, swell, seed)  a brush stroke along a centreline: filled path d whose width runs w0 -> w1 and SWELLS by `swell` mid-stroke
//                                       (seeded wobble of the width: never an even tube). Fill it with the stroke colour.
//   LK.paint(pts, o)                  a painted form from a closed outline: shade base, lit shape pushed toward the moon (one hard shade crescent on the
//                                       far side), 2-3 tone patches inside, an inner moon-rim crescent, swelling ink on top. o { id (unique clip id, required),
//                                       fill, shade, rim, side (+1 moon screen-right), off (shade width), rimW, cols (patch colours), np, pa, seed, ink (width;
//                                       0 = none), kd (ink dash scale), ten, extra (svg drawn inside the clip: folds, dabs) }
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

// ---- ADDED by the king builder (T-K2, 3 Dec 2026): file weight only, the picture is unchanged. Nothing above changed.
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
