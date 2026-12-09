// The Teller's rig per sheet view (same bone names and mechanics as folklore's Papa: lib/folklore/cast/papa-rig.mjs, rig.mjs, and talker-rig.mjs).
// Joints are read off the sheet in x4 crop px ("jointsPx": the crop of trace/teller-body-seeds.json's box for that view) and converted by actor.mjs;
// N = the near / screen-left limb, F = the far / screen-right one. High-waisted trousers over flat shoes (parts bootN / bootF: trace_vt and actor.mjs name
// the shoe part "boot"; the bare ankle belongs to it), a knitted vest (vest) over a cream blouse (sleeveN/F with the cuff, collar), a dark waist band (band),
// gold earring(s). The hip joints sit at the waist (the trousers swing from the waistband, so no gap opens under the band). Keys: walk, sit, gesture; close = the sheet's 4 heads.
import { BONES, LIMBS as L0, HEAD, TORSO } from "../../../folklore/cast/rig.mjs";
const LIMBS = { ...L0, legN: ["thighN", "shinN", 0.3], legF: ["thighF", "shinF", 0.3], sleeveN: ["armN", "foreN", 0.22], sleeveF: ["armF", "foreF", 0.22] };
const { braidN, braidF, capeN, capeF, ...B0 } = BONES;
const HID = [["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]];
const HEADP = ["hair", "face"];
const TORSO_P = ["collar", "band", "vest"];
export const RIG = {
  front: {
    jointsPx: { root: [243, 740], chest: [243, 560], neck: [243, 370], head: [243, 325],
      hipN: [178, 740], kneeN: [171, 1310], ankleN: [150, 1625], hipF: [310, 740], kneeF: [316, 1310], ankleF: [330, 1625],
      shoulderN: [105, 470], elbowN: [72, 750], wristN: [62, 905], shoulderF: [385, 470], elbowF: [425, 750], wristF: [431, 905] },
    bones: B0,
    bind: { ...HEAD([...HEADP, "earN", "earF", "earringN", "earringF"]), neck: "neck", ...TORSO(TORSO_P), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "handN", "handF", "sleeveN", "sleeveF", "band", "vest", "neck", "collar", "hair", "earN", "earF", "earringN", "earringF", "face"], colorGroups: {},
  },
  tq: {
    jointsPx: { root: [262, 740], chest: [262, 560], neck: [262, 360], head: [275, 325],
      hipN: [205, 740], kneeN: [166, 1310], ankleN: [165, 1625], hipF: [330, 740], kneeF: [305, 1310], ankleF: [295, 1625],
      shoulderN: [135, 470], elbowN: [105, 740], wristN: [120, 905], shoulderF: [385, 470], elbowF: [425, 740], wristF: [435, 905] },
    bones: B0,
    bind: { ...HEAD([...HEADP, "ear", "earring"]), neck: "neck", ...TORSO(TORSO_P), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "handF", "sleeveF", "band", "vest", "handN", "sleeveN", "neck", "collar", "hair", "ear", "earring", "face"], colorGroups: {},
  },
  back: {
    jointsPx: { root: [263, 740], chest: [263, 560], neck: [263, 360], head: [263, 325],
      hipN: [185, 740], kneeN: [184, 1310], ankleN: [185, 1625], hipF: [340, 740], kneeF: [343, 1310], ankleF: [340, 1625],
      shoulderN: [115, 470], elbowN: [80, 750], wristN: [76, 905], shoulderF: [415, 470], elbowF: [445, 750], wristF: [446, 905] },
    bones: B0,
    bind: { ...HEAD([...HEADP]), neck: "neck", ...TORSO(TORSO_P), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "handN", "handF", "sleeveN", "sleeveF", "band", "vest", "neck", "collar", "hair"], colorGroups: {},
  },
  profile: {
    jointsPx: { root: [200, 740], chest: [185, 560], neck: [205, 360], head: [210, 325],
      hipN: [205, 740], kneeN: [190, 1310], ankleN: [175, 1625], hipF: [205, 740], kneeF: [190, 1310], ankleF: [175, 1625],
      shoulderN: [165, 480], elbowN: [175, 760], wristN: [190, 905], shoulderF: [165, 480], elbowF: [175, 760], wristF: [190, 905] },
    bones: B0,
    alias: { legN: "leg", bootN: "boot", sleeveN: "sleeve", handN: "hand" },
    clones: { legF: ["leg", 0], bootF: ["boot", 0], sleeveF: ["sleeve", -0.03], handF: ["hand", -0.03] },
    follow: { armF: "armN", foreF: "foreN", handF: "handN", thighF: "thighN", shinF: "shinN", footF: "footN" },
    bind: { ...HEAD([...HEADP, "ear", "earring"]), neck: "neck", ...TORSO(TORSO_P), ...LIMBS },
    hidden: HID,
    order: ["backing", "handF", "sleeveF", "legF", "bootF", "legN", "bootN", "band", "vest", "neck", "collar", "handN", "sleeveN", "hair", "ear", "earring", "face"], colorGroups: {},
  },
  walk: {
    jointsPx: { root: [350, 490], chest: [370, 370], neck: [398, 232], head: [408, 200],
      hipN: [320, 500], kneeN: [225, 790], ankleN: [140, 1040], hipF: [385, 500], kneeF: [470, 800], ankleF: [555, 1090],
      shoulderN: [345, 300], elbowN: [285, 440], wristN: [245, 585], shoulderF: [430, 310], elbowF: [480, 440], wristF: [535, 555],
      heelN: [70, 1060], toeN: [200, 1150], heelF: [525, 1120], toeF: [680, 1130] },
    bones: B0,
    bind: { ...HEAD([...HEADP, "ear", "earring"]), neck: "neck", ...TORSO(TORSO_P), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "bootN", "legF", "bootF", "handF", "sleeveF", "band", "vest", "handN", "sleeveN", "neck", "collar", "hair", "ear", "earring", "face"], colorGroups: {},
  },
  // seated, one piece: the head turns and nods; the chair is the sheet's own set piece (part "chair"), left in
  sit: {
    jointsPx: { root: [300, 650], chest: [330, 470], neck: [330, 285], head: [340, 250] },
    bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"] },
    bind: { ...HEAD([...HEADP, "ear", "earring"]), neck: "neck", ...TORSO([...TORSO_P, "handN", "handF", "sleeveN", "sleeveF"]), legN: "pelvis", legF: "pelvis", bootN: "pelvis", bootF: "pelvis", chair: "pelvis" },
    hidden: [],
    order: ["chair", "backing", "legF", "bootF", "legN", "bootN", "band", "vest", "handN", "sleeveN", "handF", "sleeveF", "neck", "collar", "hair", "ear", "earring", "face"], colorGroups: {},
  },
  gesture: {
    jointsPx: { root: [240, 520], chest: [250, 380], neck: [250, 235], head: [255, 200],
      hipN: [180, 520], kneeN: [150, 850], ankleN: [155, 1110], hipF: [290, 520], kneeF: [285, 850], ankleF: [285, 1110],
      shoulderN: [115, 300], elbowN: [85, 470], wristN: [100, 600], shoulderF: [330, 300], elbowF: [380, 440], wristF: [445, 330] },
    bones: B0,
    bind: { ...HEAD([...HEADP, "ear", "earring"]), neck: "neck", ...TORSO(TORSO_P), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "band", "vest", "handN", "sleeveN", "handF", "sleeveF", "neck", "collar", "hair", "ear", "earring", "face"], colorGroups: {},
  },
};
// close-ups = the sheet's four expression heads (the heads' own traces; origin = the chin, x = the neck's centre line, crown = 1)
const CLOSE = {
  joints: { root: [0, -0.8], chest: [0, -0.45], neck: [0, -0.12], head: [0, 0.05] },
  bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"] },
  bind: { ...HEAD([...HEADP, "ear", "earring"]), neck: "neck", suit: "torso", collar: "torso" },
  hidden: [],
  order: ["suit", "neck", "collar", "hair", "ear", "face", "earring"], colorGroups: {},
};
for (const p of ["neutral", "amused", "concerned", "speaking"]) RIG[p] = CLOSE;
export const EXPR = { neutral: "neutral", amused: "amused", concerned: "concerned", speaking: "speaking" };
