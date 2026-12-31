// The Yule Cat (Jólakötturinn, Icelandic folklore): THE LOOK (Lechuza / Kuchisake / Huàpí painterly standard on folklore/look.mjs).
// Mood-driven 4-stop colour table [relief, calm, half (th 0.5), threat]:
//   - Warm Cottage Relief (th < 0): luminous golden-ochre walls, honey-amber timber, nested warm screen lightBlobs.
//   - Mid-Threat Clash (th 0.2..0.6): warm amber hearth/lamp pools colliding against cold royal-indigo polar window light.
//   - Full Blizzard Breach (th 0.8..1.0): vivid royal cobalt-blue planks & walls flooded with icy moon/snow lightBlobs so the
//     jet-black Frost-Stalker Yule Cat (with crisp ice-blue rim light) and crimson Nordic-star capelet pop razor-sharp!
// Deterministic: hash() seeds only, no Math.random(), no Date.now().
import {
  makeLook,
  BASE_SRC,
  W,
  H,
  n,
  lerp,
  hash,
  mix,
  stops,
  blend,
  lightBlobs,
  ink as baseInk,
  wob,
  patches,
  dabs,
  blades,
  smoothPath,
  taperPts,
  taper,
  paint,
  compact,
} from "./folklore/look.mjs";
import { PAL } from "./legend.mjs";

export const INK = "#12101c";
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const TONE = "#18143e";
const GRADE = { cold: "#b4d6f4", coldAmt: 0.42, warm: "#ff8824", warmAmt: 0.22 };

// Constant emissive / character / prop / creature anchor colours (backward-compatible with all slices & libs).
export const E = {
  // Polar night sky, aurora & snow outside
  skyTop: "#141a4e",
  skyMid: "#243076",
  skyLow: "#3a4c96",
  aurora: "#56dfb6",
  auroraHi: "#a6fae0",
  moonDisc: "#f5efc8",
  moonHalo: "#9ec4f4",
  coldPool: "#a8ceff",
  doorGlow: "#bcd8ff",
  snowBright: "#e6f0fc",
  snowShade: "#7c96cc",
  glassTint: "#7faee0",
  glassFrost: "#dcedfc",

  // Default timber/stone anchors (dynamic mood equivalents live on LK.M.*)
  rafter: "#48322a",
  rafterHi: "#705040",
  wallTimber: "#684634",
  wallShadow: "#362624",
  wallPlaster: "#484468",
  floorBoard: "#644636",
  floorDark: "#342626",
  tableWood: "#7e563c",
  tableShade: "#4e3428",
  stoolWood: "#7a523a",
  frameOak: "#6e4c36",
  frameOakHi: "#9a6e4e",
  ironLatch: "#343a4e",
  hearthStone: "#66687e",
  hearthStoneS: "#3e4054",
  herbGreen: "#5c7242",
  herbDry: "#a48c50",
  herbShadow: "#34422a",

  // Warm hearth fire & hanging brass oil lamp (emissive screen pools)
  lampBrass: "#d6a042",
  lampBrassS: "#8e6424",
  lampCore: "#fff4be",
  lampGlow: "#ffa638",
  lampPool: "#ffb44c",
  hearthCore: "#ffea9c",
  hearthGlow: "#ff8226",
  hearthPool: "#ff9838",

  // Carved wooden wall clock (11:58 -> 12:00, tick marks only, zero numbers)
  clockWood: "#764e32",
  clockWoodS: "#482e1e",
  clockFace: "#efe5ce",
  clockHand: "#16121c",

  // Hero wool props (vivid poster crimson & warm cream so new wool pops across every room state!)
  woolRed: "#c4242b",
  woolRedS: "#82161d",
  woolCream: "#f4ebd6",
  woolCreamS: "#d2c4a8",
  claspBrass: "#ecc050",
  birchNeedle: "#dec396",
  birchNeedleS: "#ad9064",

  // Cast clothes (Sól: old patched slate-blue dress; Amma: old patched charcoal-brown dress + worn cream apron)
  solDress: "#4e6882",
  solDressS: "#34475c",
  solPatch: "#70869c",
  solHair: "#dfa250",
  solHairS: "#aa742e",
  ammaDress: "#443c40",
  ammaDressS: "#2a252c",
  ammaApron: "#e4dcc8",
  ammaApronS: "#b8ae98",
  ammaShawl: "#2e2e3c",

  // A+B Frost-Stalker Yule Cat (Jólakötturinn) — razor high-contrast bone-frost mask, molten-amber eyes & polar ice rim!
  catPelt: "#141722",
  catPeltMid: "#273046",
  catPeltHi: "#46587c",
  catIceRim: "#a4d4ff",
  catIceRimHi: "#e4f4ff",
  catRuff: "#d6e6f6",
  catRuffS: "#7c96b4",
  catFrostMask: "#e4effa",
  catFrostMaskS: "#8fabc6",
  catGlacier: "#bce0fa",
  catGlacierHi: "#f2faff",
  catRib: "#94b0cc",
  catEyeSocket: "#090810",
  catEyeOuter: "#ff7808",
  catEyeCore: "#ffe258",
  catSlit: "#100608",
  catNose: "#26202c",
  catMouth: "#30121a",
  catTongue: "#983c48",
  catFang: "#f6f2e6",
  catClaw: "#222736",
  catClawEdge: "#c8dcf0",
  catMist: "#d2e8fa",
  vig: "#0e0b24",
  ink: INK,
};

// 4-stop [relief (th -1), calm (th 0), half (th 0.5), threat (th 1)] mood palette table (Kuchisake / Huàpí standard)
const TABLE = [
  ["skyTop", "#202668", "#18205c", "#141a4e", "#0f1542"],
  ["skyMid", "#3e4696", "#2e3a84", "#243076", "#1c2866"],
  ["skyLow", "#7464ac", "#505ea4", "#3a4c96", "#2e4088"],
  ["snow", "#f2f6fe", "#e4eefc", "#c8dcf6", "#a8c6ee"],
  ["snowS", "#9cb2de", "#7e98d0", "#607ec0", "#4866ae"],
  ["turfRoof", "#5c70a0", "#4a5e92", "#384c82", "#2a3e72"],
  ["cottageWall", "#8a5a3c", "#6c4838", "#443a62", "#263464"],
  // Interior baðstofa surfaces: golden-ochre warmth -> honey timber -> twilight plum-indigo -> vivid cobalt-blue breach!
  ["iwall", "#ffd28e", "#e2a05a", "#6e5888", "#263874"],
  ["wall", "#d28642", "#a6643a", "#58446e", "#213164"],
  ["wallT", "#965626", "#6c3e26", "#362a4e", "#141e44"],
  ["rafter", "#8c502a", "#663c26", "#3a2c50", "#18244c"],
  ["rafterHi", "#ca8048", "#985e3c", "#605080", "#3c5896"],
  ["floor", "#be7c46", "#905c38", "#4a4674", "#1d2c5c"],
  ["floorT", "#804c26", "#5a3624", "#2b294e", "#111a3c"],
  ["wood", "#cc8040", "#9c6038", "#58446a", "#263668"],
  ["woodT", "#8a4e26", "#643a24", "#35294a", "#162146"],
  ["woodHi", "#ecb26c", "#c48450", "#7e6e9e", "#5274b0"],
  ["stone", "#9c8474", "#7a6e7a", "#54567c", "#2e3d6c"],
  ["stoneT", "#665048", "#4c4454", "#323556", "#1a2448"],
];

const NO_DERIVE = /^sky/;
const SRC = {
  ...BASE_SRC,
  ink: ["e", INK],
  vig: ["e", E.vig],
  moon: ["e", E.moonHalo],
  moonCut: ["e", "#d4e6ff"],
  moonDisc: ["e", E.moonDisc],
  lampPool: ["e", E.lampPool],
  flame: ["e", E.lampGlow],
  flameCore: ["e", E.lampCore],
  hide: ["s", E.catPelt],
  hideT: ["s", "#0b0d15"],
  claw: ["d", E.catClaw],
  creatureEye: ["e", E.catEyeCore],
  teeth: ["e", E.catFang],
  gape: ["d", E.catMouth],
};

for (const [k, ...v] of TABLE) {
  SRC[k] = v;
  if (!NO_DERIVE.test(k) && !SRC[k + "T"]) {
    SRC[k + "T"] = v.map((c) => mix(c, TONE, 0.28));
  }
  if (!NO_DERIVE.test(k) && !SRC[k + "L"]) {
    SRC[k + "L"] = v.map((c) => mix(c, INK, 0.62));
  }
}

// Per-shot emotional colour arc across all 33 shots (-1 warm golden cottage relief .. +1 vivid cobalt blizzard dread)
export const SHOT_TH = {
  1: 0.42,   // S01: Exterior snowstorm turf-roof gut-punch above glowing golden window
  2: 0.36,   // S02: 75%-frame face-to-face window hook (warm Sól vs frost-skull Yule Cat)
  3: -0.38,  // S03: Warm Icelandic Christmas gift hands -> cools to +0.32 as shadow stalks pane
  4: 0.54,   // S04: Casement bursts open, Amma yanks Sól back
  5: 0.60,   // S05: Scythe-claws slash & yank red yarn ball into blue snow -> bar slam
  6: 0.38,   // S06: Exterior colossal Yule Cat prowling across snowy cottage roof -> scarcity inset
  7: -0.30,  // S07: Warm golden hearth intimacy — Amma drapes red cape on guilty Sól
  8: 0.46,   // S08: Giant claws halt dead on snowy eaves -> frost cracks shoot across pane (+0.76)
  9: 0.64,   // S09: Glass explodes & golden brass clasp snaps shut
  10: 0.54,  // S10: tableRecoil hero — warm hearth right colliding with cobalt blizzard left
  11: 0.50,  // S11: Kuchisake-style 1-inch profile macro (black nostrils & fangs vs crimson wool)
  12: 0.44,  // S12: Disgusted hiss & violent recoil off table
  13: 0.42,  // S13: Jamming heavy timber table over broken sill (-> 0.14)
  14: -0.78, // S14: VALLEY 2 Golden Hearth Embrace ("It worked!" — peak warm relief!)
  15: 0.82,  // S15: Ice-cold cobalt shock — pale amber eye slides into narrow sill crack
  16: 0.66,  // S16: Foreground crimson wool vs Grandma's old patched brown cuff in frost breath
  17: 0.28,  // S17: Sól's dread realization -> Midnight 12:00 Chime 1 (+0.76)
  18: 0.18,  // S18: Grandma snatches birch needles — 12 stitches left by hearth
  19: 0.70,  // S19: Giant claws rip wedged table violently away
  20: 0.52,  // S20: Macro weathered hands knitting 9 -> 6 loops as frayed cut tail creeps closer
  21: 0.54,  // S21: 3 loops -> oak window frame explodes into vivid cobalt blizzard (+0.92)
  22: 0.86,  // S22: Cut red thread slips from Grandma's fingers & loops unravel in cold blue draft
  23: 0.92,  // S23: Colossal rim-lit Yule Cat steps down off demolished sill into cobalt room
  24: 0.90,  // S24: Valley 3 Hitchcock silence — giant spiked shadow over Grandma + 4-beat paws
  25: 0.92,  // S25: Low-angle crouching predator pressing 5 scythe-claws inches from Grandma
  26: 0.62,  // S26: Emotional close-up on tear-bright Sól popping golden front brass clasp
  27: 0.88,  // S27: Grandma pleads as rim-lit Yule Cat bunches haunches to spring
  28: 0.84,  // S28: Sól whips flowing crimson Nordic-star capelet off her shoulders
  29: 0.82,  // S29: Sól locks golden clasp around Grandma as Yule Cat lunges
  30: 0.84,  // S30: Stiff-legged claw-skid halt & disgusted backward hiss recoil in cobalt light
  31: 0.90,  // S31: Dead silence -> Monumental 12:00 Chime Twelve
  32: 0.95,  // S32: Full-bleed skull-mask snap-turn -> bare-shouldered Sól in cold blue breach light
  33: 0.96,  // S33: Climax tower beneath warm brass lamp + vivid cobalt rim light -> 5-claw lamp snuff
};

export const SHOT_TH1 = {
  3: 0.32,
  8: 0.76,
  13: 0.14,
  17: 0.76,
  21: 0.92,
};

const STATE_MAP = { WARM: -0.75, GIFT: -0.38, KITCHEN: -0.15, NIGHT: 0.38, STORM: 0.62, BLUE: 0.92 };
for (const k in SHOT_TH) {
  const id = "S" + String(k).padStart(2, "0");
  STATE_MAP[id] = SHOT_TH[k];
  if (SHOT_TH1[k] != null) STATE_MAP[id + "E"] = SHOT_TH1[k];
}

const skyOf = (m) => [m.skyTop, mix(m.skyTop, m.skyMid, 0.5), m.skyMid, mix(m.skyMid, m.skyLow, 0.6), m.skyLow];

export const LK = makeLook({
  name: "yulecat",
  src: SRC,
  state: STATE_MAP,
  sky: skyOf,
  grade: GRADE,
  vig: 0.18,
  grainA: 0.04,
});

const MOODS = {};
for (const k in SRC) MOODS[k] = stops(SRC[k]);
export const M = {};
let TH = 0;

export function mood(th = 0) {
  TH = Math.max(-1, Math.min(1, th));
  for (const k in MOODS) M[k] = blend(MOODS[k], TH);
  PAL.yulecat = {
    sky: skyOf(M),
    fog: M.turfRoof,
    fogC: M.skyLow,
    hills: [M.turfRoof, M.snowS],
    pag: [M.turfRoof, M.snowS],
    moon: false,
    stars: false,
  };
  return M;
}
mood(0);

export const shotThreat = (num, u = 0) => {
  const a = SHOT_TH[num] ?? 0.4;
  const b = SHOT_TH1[num];
  return b == null ? a : lerp(a, b, clamp(u));
};
export const shotMood = (num, u = 0) => mood(shotThreat(num, u));

export const STATE = STATE_MAP;
export const threat = () => TH;
export const defs = () => LK.defs();
export function grade() {
  if (TH > 0.02) {
    return `<rect width="${W}" height="${H}" fill="${mix("#ffffff", GRADE.cold, Math.min(1, TH * GRADE.coldAmt))}" style="mix-blend-mode:multiply"/>`;
  }
  if (TH < -0.02) {
    return `<rect width="${W}" height="${H}" fill="${GRADE.warm}" opacity="${n(-TH * GRADE.warmAmt)}" style="mix-blend-mode:screen"/>`;
  }
  return "";
}
export const vignette = () => LK.vignette();
export const grain = (s = 1, a = 0.04) => LK.grain(s, a);
export const ink = (d, w, seed = 1, k = 1, col = INK) => baseInk(d, w, seed, k, col);

let _id = 0;
export function resetIds() {
  _id = 0;
}
export function uid(pre = "p") {
  return `yc${pre}${_id++}`;
}

export {
  W,
  H,
  lightBlobs,
  wob,
  patches,
  dabs,
  blades,
  smoothPath,
  taperPts,
  taper,
  paint,
  compact,
  n,
  lerp,
  hash,
  mix,
};
