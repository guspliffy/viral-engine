// The Yule Cat (Jólakötturinn, Icelandic folklore): THE LOOK (Lechuza painterly standard on folklore/look.mjs).
// Palette is data via makeLook; constant surface/emissive/creature anchors live in E.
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

export const INK = "#12101a";
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Exact colour constants shared by baðstofa set, cast/props, and the A+B Frost-Stalker Yule Cat rig.
export const E = {
  // Polar night sky & snow outside casement window
  skyTop: "#10142a",
  skyMid: "#1a2244",
  skyLow: "#26325c",
  moonDisc: "#f2ebd0",
  moonHalo: "#9abae8",
  snowBright: "#dce8f4",
  snowShade: "#98b0cc",
  glassTint: "#8fb4d8",
  glassFrost: "#d4e6f5",

  // Baðstofa dark timber kitchen, stone hearth, dried herbs (NO spare wool!)
  rafter: "#362822",
  rafterHi: "#503c32",
  wallTimber: "#44342c",
  wallShadow: "#281f1c",
  wallPlaster: "#2d3048",
  floorBoard: "#483730",
  floorDark: "#2a201e",
  tableWood: "#6c4e3a",
  tableShade: "#463226",
  stoolWood: "#684a36",
  frameOak: "#5c4230",
  frameOakHi: "#7a5840",
  ironLatch: "#303440",
  hearthStone: "#5a5c68",
  hearthStoneS: "#383a44",
  herbGreen: "#52623c",
  herbDry: "#8c7a48",
  herbShadow: "#323c26",

  // Warm hearth fire & hanging brass oil lamp
  lampBrass: "#c8963e",
  lampBrassS: "#8a6224",
  lampCore: "#fff0b0",
  lampGlow: "#ff9e36",
  hearthCore: "#ffe492",
  hearthGlow: "#ff7e28",

  // Carved wooden wall clock (11:58 -> 12:00, tick marks only, zero numbers)
  clockWood: "#6b472e",
  clockWoodS: "#442c1c",
  clockFace: "#e8dfc8",
  clockHand: "#18141a",

  // Hero wool props (ONLY finished new wool = capelet; ONLY unfinished wool = Amma's red-and-cream strip)
  woolRed: "#a82428",
  woolRedS: "#74181c",
  woolCream: "#efe6d2",
  woolCreamS: "#cfc2a8",
  claspBrass: "#e0b048",
  birchNeedle: "#d8bd90",
  birchNeedleS: "#a88d62",

  // Cast clothes (Sól: old patched slate-blue dress; Amma: old patched charcoal-brown dress + worn cream apron)
  solDress: "#4b6278",
  solDressS: "#334456",
  solPatch: "#687a8c",
  solHair: "#d8a856",
  solHairS: "#a87832",
  ammaDress: "#3c3638",
  ammaDressS: "#262226",
  ammaApron: "#ddd5c2",
  ammaApronS: "#b4aa96",
  ammaShawl: "#2a2a34",

  // A+B Frost-Stalker Yule Cat (Jólakötturinn)
  catPelt: "#171a24",
  catPeltMid: "#262c3c",
  catPeltHi: "#3c465e",
  catRuff: "#c8d8e8",
  catRuffS: "#7a90a8",
  catFrostMask: "#d6e4f0",
  catFrostMaskS: "#96aec4",
  catGlacier: "#b8daf2",
  catGlacierHi: "#ebf6ff",
  catRib: "#768ca4",
  catEyeSocket: "#0b0a12",
  catEyeOuter: "#ff7a10",
  catEyeCore: "#ffdd52",
  catSlit: "#120808",
  catNose: "#28222c",
  catMouth: "#2a1218",
  catTongue: "#8c3a44",
  catFang: "#f0ece0",
  catClaw: "#242834",
  catClawEdge: "#b8cadc",
  catMist: "#c8dff0",
};

const SRC = {
  ...BASE_SRC,
  ink: ["e", INK],
  vig: ["e", "#0e0c1c"],
  sky: ["w", E.skyMid],
  skyT: ["w", E.skyTop],
  skyLow: ["w", E.skyLow],
  wall: ["s", E.wallTimber],
  wallT: ["s", E.wallShadow],
  wallWarm: ["s", "#9c5e34"],
  wallMoon: ["w", "#324478"],
  floor: ["s", E.floorBoard],
  floorT: ["s", E.floorDark],
  wood: ["s", E.tableWood],
  woodT: ["s", E.tableShade],
  moon: ["e", E.moonHalo],
  moonCut: ["e", "#cde0ff"],
  moonDisc: ["e", E.moonDisc],
  lampPool: ["e", E.lampGlow],
  flame: ["e", E.lampGlow],
  flameCore: ["e", E.lampCore],
  hide: ["s", E.catPelt],
  hideT: ["s", "#0e1018"],
  claw: ["d", E.catClaw],
  creatureEye: ["e", E.catEyeCore],
  teeth: ["e", E.catFang],
  gape: ["d", E.catMouth],
};

export const LK = makeLook({
  name: "yulecat",
  src: SRC,
  state: { WARM: -0.35, KITCHEN: -0.1, NIGHT: 0.25, STORM: 0.55, DREAD: 0.88 },
  sky: (m) => [m.skyT, m.sky, m.sky, m.skyLow, m.skyLow],
  grade: { cold: "#7ea4dc", coldAmt: 0.30, warm: "#ff9a38", warmAmt: 0.22 },
  vig: 0.20,
  grainA: 0.04,
});

export const M = LK.M;
export const mood = (th = 0) => LK.mood(th);
export const threat = () => LK.threat();
export const defs = () => LK.defs();
export const grade = () => LK.grade();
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
