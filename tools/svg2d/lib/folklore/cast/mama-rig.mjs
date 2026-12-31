// Mama's rig per sheet view: joints (head units, y up from the sole, x from the middle of her boots; key drawings in x4 crop px
// "jointsPx") read off the traced sheet, bones, and which bone moves each traced part. Same bone names as Resi's rig (rig.mjs):
// N = the near / screen-left limb, F = the far / screen-right one. Mama has no leg part: the skirt runs down to the boot
// shafts, so a boot is skinned over shin + foot (it bends at the ankle) and a boot-coloured tube hides the shaft up to the knee.
// Her sash tail is a DANGLE from the knot (bone sashT); hair, headband, ears, face ride on the head, vest / collar / sash on the torso.
import { BONES, LIMBS, HEAD, TORSO, DANGLE, SKIRT } from "./rig.mjs";
const { braidN, braidF, capeN, capeF, ...B0 } = BONES;
const BT = { ...B0, sashT: ["torso", "knot"] };         // with the hanging sash end
const BOOTS = { bootN: ["shinN", "footN"], bootF: ["shinF", "footF"] };
const { legN, legF, bootN, bootF, ...ARMS } = LIMBS;
const BIND = { ...ARMS, ...BOOTS };
const HID = [["sleeveN", "shoulderN", 0.25, -0.1], ["sleeveF", "shoulderF", 0.25, -0.1], ["bootN", "kneeN", 0.28, 0.0], ["bootF", "kneeF", 0.28, 0.0]];
const FRONT_J = {
  root: [0, 2.5], chest: [0, 3.3], neck: [0, 4.3], head: [0, 4.5], knot: [0.22, 3.42],
  hipN: [-0.2, 2.5], kneeN: [-0.22, 1.45], ankleN: [-0.23, 0.3],
  hipF: [0.2, 2.5], kneeF: [0.22, 1.45], ankleF: [0.23, 0.3],
  shoulderN: [-0.5, 4.12], elbowN: [-0.65, 3.4], wristN: [-0.745, 2.67],
  shoulderF: [0.5, 4.12], elbowF: [0.66, 3.4], wristF: [0.74, 2.67],
};
const SK = () => SKIRT(2.75, 2.2, 0.6);
const TAIL = () => DANGLE("sashT", 3.4, 2.95, "torso");
export const RIG = {
  front: {
    joints: FRONT_J, bones: BT,
    bind: { ...HEAD(["hair", "headband", "face", "earN", "earF"]), neck: "neck", ...TORSO(["collar", "vest", "sash"]), sashTail: TAIL(), skirt: SK(), ...BIND },
    hidden: HID, tubesUnder: ["sleeveN", "sleeveF"],
    order: ["backing", "bootN", "bootF", "skirt", "vest", "sash", "sashTail", "handN", "handF", "sleeveN", "sleeveF", "neck", "collar", "hair", "headband", "earN", "earF", "face"],
  },
  tq: {
    joints: {
      root: [0.02, 2.5], chest: [0.02, 3.3], neck: [0.06, 4.3], head: [0.1, 4.5], knot: [0.32, 3.47],
      hipN: [-0.2, 2.5], kneeN: [-0.225, 1.45], ankleN: [-0.245, 0.3],
      hipF: [0.2, 2.5], kneeF: [0.22, 1.45], ankleF: [0.235, 0.3],
      shoulderN: [-0.47, 4.13], elbowN: [-0.52, 3.4], wristN: [-0.55, 2.66],
      shoulderF: [0.61, 4.09], elbowF: [0.67, 3.4], wristF: [0.72, 2.7],
    },
    bones: BT,
    bind: { ...HEAD(["hair", "headband", "face", "ear"]), neck: "neck", ...TORSO(["collar", "vest", "sash"]), sashTail: TAIL(), skirt: SK(), ...BIND },
    // the far sleeve is drawn up to the shoulder behind the vest edge: a tube there only shows its side line beside it
    hidden: HID.filter(([p]) => p !== "sleeveF"),
    order: ["backing", "bootF", "bootN", "skirt", "vest", "sash", "sashTail", "handF", "sleeveF", "handN", "sleeveN", "neck", "collar", "hair", "headband", "ear", "face"],
  },
  back: {
    joints: { ...FRONT_J, shoulderN: [-0.52, 4.13], shoulderF: [0.48, 4.13], wristN: [-0.72, 2.68], wristF: [0.72, 2.68] },
    bones: B0,
    bind: { hair: "head", neck: "neck", ...TORSO(["vest", "sash"]), skirt: SK(), ...BIND },
    hidden: HID, tubesUnder: ["sleeveN", "sleeveF"],
    order: ["backing", "bootN", "bootF", "skirt", "vest", "sash", "handN", "handF", "sleeveN", "sleeveF", "neck", "hair"],
  },
  profile: {
    joints: {
      root: [0.02, 2.5], chest: [0.0, 3.3], neck: [0.12, 4.3], head: [0.15, 4.5], knot: [0.54, 3.2],
      hipN: [0.03, 2.5], kneeN: [0.02, 1.45], ankleN: [-0.01, 0.3],
      hipF: [0.03, 2.5], kneeF: [0.02, 1.45], ankleF: [-0.01, 0.3],
      shoulderN: [-0.08, 4.13], elbowN: [-0.03, 3.4], wristN: [0.1, 2.64],
      shoulderF: [-0.08, 4.13], elbowF: [-0.03, 3.4], wristF: [0.1, 2.64],
    },
    bones: BT,
    // the sheet's one arm / leg = the near limbs; far limbs are clones (src part, x shift H) drawn behind, a little darker
    alias: { bootN: "boot", sleeveN: "sleeve", handN: "hand" },
    clones: { bootF: ["boot", 0], sleeveF: ["sleeve", 0], handF: ["hand", 0] },
    follow: { armF: "armN", foreF: "foreN", handF: "handN", thighF: "thighN", shinF: "shinN", footF: "footN" },
    follow: { armF: "armN", foreF: "foreN", handF: "handN", thighF: "thighN", shinF: "shinN", footF: "footN" },
    bind: { ...HEAD(["hair", "headband", "face", "ear"]), neck: "neck", ...TORSO(["collar", "vest", "sash"]), sashTail: TAIL(), skirt: SK(), ...BIND },
    hidden: [["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1], ["bootN", "kneeN", 0.28, 0.0], ["bootF", "kneeF", 0.28, 0.0]],
    order: ["backing", "handF", "sleeveF", "bootF", "bootN", "skirt", "vest", "sash", "sashTail", "neck", "collar", "handN", "sleeveN", "hair", "headband", "ear", "face"],
  },
  // key drawings from the sheet's action row, traced like the turnaround; joints in x4 crop px read off the sheet
  walk: {
    jointsPx: {
      root: [450, 500], chest: [455, 380], neck: [440, 240], head: [455, 215],
      hipN: [445, 520], kneeN: [330, 720], ankleN: [235, 925], hipF: [455, 520], kneeF: [520, 740], ankleF: [570, 960],
      shoulderN: [395, 305], elbowN: [345, 420], wristN: [285, 545], shoulderF: [490, 335], elbowF: [535, 435], wristF: [595, 540],
      heelN: [150, 950], toeN: [270, 1018], heelF: [570, 1020], toeF: [710, 955],
    },
    bones: B0,
    bind: { ...HEAD(["hair", "headband", "face", "ear"]), neck: "neck", ...TORSO(["collar", "vest", "sash"]), skirt: SKIRT(2.875, 2.275, 0.5), ...BIND },
    hidden: HID,
    order: ["backing", "bootN", "bootF", "handF", "sleeveF", "skirt", "vest", "sash", "handN", "sleeveN", "neck", "collar", "hair", "headband", "ear", "face"],
    outline: ["handF", "sleeveF"],
  },
  sit: {
    jointsPx: { root: [310, 640], chest: [320, 470], neck: [340, 300], head: [350, 275] },
    bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"] },
    bind: { ...HEAD(["hair", "headband", "face", "ear"]), neck: "neck", ...TORSO(["collar", "vest", "sash", "sleeveN", "sleeveF", "handN"]), skirt: "pelvis", bootN: "pelvis", bootF: "pelvis", stool: "pelvis" },
    hidden: [],
    order: ["backing", "stool", "skirt", "bootN", "bootF", "vest", "sash", "neck", "collar", "sleeveF", "sleeveN", "handN", "hair", "headband", "ear", "face"],
  },
  cup: {
    jointsPx: { root: [260, 520], chest: [285, 340], neck: [285, 235], head: [300, 210], knot: [352, 485] },
    bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"], sashT: ["torso", "knot"] },
    bind: { ...HEAD(["hair", "headband", "face", "ear"]), neck: "neck", ...TORSO(["collar", "vest", "sleeveN", "sleeveF", "handN", "handF", "cup"]), sashTail: DANGLE("sashT", 3.17, 2.72, "torso"), skirt: "pelvis", bootN: "pelvis", bootF: "pelvis" },
    hidden: [],
    order: ["backing", "bootN", "bootF", "skirt", "sashTail", "vest", "handF", "sleeveF", "neck", "collar", "sleeveN", "handN", "hair", "headband", "ear", "face", "cup"],
  },
};
// close-ups (the sheet's four expression heads; origin = chin, y up, crown = 1): head turns and nods on the neck,
// the vest and collar stay with the shoulders
const CLOSE = {
  joints: { root: [-0.1, -0.9], chest: [-0.1, -0.5], neck: [-0.1, -0.1], head: [-0.1, 0.1] },
  bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"] },
  bind: { ...HEAD(["hair", "headband", "face", "ear"]), neck: "neck", backing: "torso", collar: "torso", vest: "torso" },
  hidden: [],
  order: ["backing", "vest", "neck", "collar", "hair", "headband", "ear", "face"],
};
for (const p of ["p1", "p2", "p3", "p4"]) RIG[p] = CLOSE;
// expressions = the sheet's close-up heads, in the sheet's order
export const EXPR = { smile: "p1", content: "p2", worried: "p3", surprised: "p4" };
