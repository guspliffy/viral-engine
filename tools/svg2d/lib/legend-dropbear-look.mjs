// The Drop Bear (Australian bush folklore): THE LOOK (Lechuza painterly standard on folklore/look.mjs).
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

export const INK = "#15111c";
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Exact colour constants shared by sets, props, and the Drop Bear rig.
export const E = {
  moonDisc: "#efe8c4",
  moonHalo: "#98b8e8",
  lampCore: "#ffe69e",
  lampGlow: "#ffae42",
  torchBeam: "#ffd26e",
  tinsel: "#dce6f4",
  tinselHi: "#ffffff",
  gumBark: "#eae4d8",
  gumBarkT: "#c8c0b4",
  gumPatch: "#b89a9a",
  gumLeaf: "#8ca47c",
  gumLeafT: "#5e7456",
  jarGlass: "#3a2416",
  jarHi: "#7a5236",
  jarLid: "#f2c230",
  jarLidT: "#c49618",
  paste: "#1b110a",
  batWillow: "#dcc28c",
  batTape: "#231e28",
  hamCream: "#efe6d2",
  hamRed: "#b5483c",
  tinRoof: "#76747e",
  tinRust: "#9a5a3a",
  boardCream: "#d9cfbd",
  boardShadow: "#786e7c",
  sleepWall: "#3b5868",
  wattleQuilt: "#4e3c6e",
  wattleGold: "#e8b838",
  eyeBlack: "#0a0910",
  eyeGlint: "#d8ecff",
  bearFur: "#8c8a94",
  bearFurT: "#66646f",
  bearSaddle: "#4a4652",
  bearBelly: "#b9b4ae",
  bearEarIn: "#d8d3cb",
  bearNose: "#2a2630",
  bearNoseHi: "#4b4658",
  bearMouth: "#2a1a22",
  bearTeeth: "#e8e0cf",
  bearClaw: "#15111c",
  bearClawRim: "#b9c3d0",
};

const SRC = {
  ...BASE_SRC,
  ink: ["e", INK],
  vig: ["e", "#110d24"],
  // Australian bush night sky & canopy
  sky: ["w", "#1b1740"],
  skyT: ["w", "#131030"],
  skyLow: ["w", "#2b2558"],
  cloud: ["w", "#2c275b"],
  hill: ["w", "#171436"],
  farTrees: ["w", "#1f1b44"],
  tree: ["s", E.gumBark],
  treeT: ["s", E.gumBarkT],
  leaf: ["w", E.gumLeaf],
  leafT: ["w", E.gumLeafT],
  // Queenslander veranda & sleepout
  wall: ["s", E.boardCream],
  wallT: ["s", E.boardShadow],
  wallWarm: ["s", "#d88a42"],
  wallMoon: ["w", "#3a458a"],
  floor: ["s", "#5c4a46"],
  floorT: ["s", "#382c32"],
  wood: ["s", "#7c5842"],
  woodT: ["s", "#4d362d"],
  roof: ["s", E.tinRoof],
  roofT: ["s", "#4a4854"],
  sleepWall: ["s", E.sleepWall],
  // Light (emissive)
  moon: ["e", E.moonHalo],
  moonCut: ["e", "#c8dcff"],
  moonDisc: ["e", E.moonDisc],
  lampPool: ["e", E.lampGlow],
  flame: ["e", E.lampGlow],
  flameCore: ["e", E.lampCore],
  // Creature defaults
  hide: ["s", E.bearFur],
  hideT: ["s", E.bearFurT],
  claw: ["d", E.bearClaw],
  creatureEye: ["e", E.eyeGlint],
  teeth: ["e", E.bearTeeth],
  gape: ["d", E.bearMouth],
};

export const LK = makeLook({
  name: "dropbear",
  src: SRC,
  state: { WARM: -0.35, VERANDA: -0.1, NIGHT: 0.25, BUSH: 0.5, DREAD: 0.85 },
  sky: (m) => [m.skyT, m.sky, m.sky, m.skyLow, m.skyLow],
  grade: { cold: "#8aa8e6", coldAmt: 0.28, warm: "#ff9b38", warmAmt: 0.2 },
  vig: 0.18,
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
  return `db${pre}${_id++}`;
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
