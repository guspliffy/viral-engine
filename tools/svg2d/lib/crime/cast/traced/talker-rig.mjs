// The Talker's rig per sheet view (same bone names and mechanics as folklore's Papa: lib/folklore/cast/papa-rig.mjs, rig.mjs).
// Joints are read off the sheet in x4 crop px ("jointsPx": the crop of trace/talker-body-seeds.json's box for that view) and converted by actor.mjs;
// N = the near / screen-left limb, F = the far / screen-right one. Suit trousers over leather shoes (parts bootN / bootF: trace_vt and actor.mjs
// name the shoe part "boot"), a jacket whose hem follows the thighs, a cream shirt (collar), a tie. Sheet keys: walk, sit, gesture; close = the sheet's 4 heads.
import { BONES, LIMBS as L0, HEAD, TORSO, SKIRT } from "../../../folklore/cast/rig.mjs";
const LIMBS = { ...L0, legN: ["thighN", "shinN", 0.3], legF: ["thighF", "shinF", 0.3], sleeveN: ["armN", "foreN", 0.22], sleeveF: ["armF", "foreF", 0.22] };
const { braidN, braidF, capeN, capeF, ...B0 } = BONES;
// hidden limb ends: [part, to joint, width H, dy, cover]; leg tops sit under the jacket hem
const HID = [["legN", "hipN", 0.5, 0.05, 0.25], ["legF", "hipF", 0.5, 0.05, 0.25], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]];
const HEADP = ["hair", "face"];
const TORSO_P = ["collar", "tie"];
export const RIG = {
  front: {
    jointsPx: { root: [338, 1000], chest: [338, 640], neck: [338, 395], head: [338, 345],
      hipN: [268, 1000], kneeN: [246, 1370], ankleN: [227, 1680], hipF: [409, 1000], kneeF: [431, 1370], ankleF: [452, 1680],
      shoulderN: [170, 480], elbowN: [145, 740], wristN: [147, 970], shoulderF: [506, 480], elbowF: [533, 740], wristF: [530, 970] },
    bones: B0,
    bind: { ...HEAD([...HEADP, "earN", "earF"]), neck: "neck", ...TORSO(TORSO_P), jacket: SKIRT(3.45, 3.0, 0.5), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "jacket", "handN", "handF", "sleeveN", "sleeveF", "neck", "collar", "tie", "hair", "earN", "earF", "face"], colorGroups: {},
  },
  tq: {
    jointsPx: { root: [345, 1000], chest: [335, 640], neck: [330, 385], head: [345, 335],
      hipN: [285, 1010], kneeN: [240, 1370], ankleN: [210, 1680], hipF: [420, 1010], kneeF: [400, 1370], ankleF: [407, 1680],
      shoulderN: [172, 480], elbowN: [153, 735], wristN: [165, 975], shoulderF: [498, 470], elbowF: [510, 735], wristF: [518, 975] },
    bones: B0,
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(TORSO_P), jacket: SKIRT(3.45, 3.0, 0.5), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "handF", "sleeveF", "jacket", "handN", "sleeveN", "neck", "collar", "tie", "hair", "ear", "face"], colorGroups: {},
  },
  back: {
    jointsPx: { root: [340, 1000], chest: [340, 640], neck: [340, 395], head: [340, 345],
      hipN: [265, 1000], kneeN: [245, 1370], ankleN: [224, 1680], hipF: [409, 1000], kneeF: [436, 1370], ankleF: [455, 1680],
      shoulderN: [170, 480], elbowN: [143, 740], wristN: [150, 970], shoulderF: [510, 480], elbowF: [538, 740], wristF: [527, 970] },
    bones: B0,
    bind: { ...HEAD([...HEADP, "earN", "earF"]), neck: "neck", ...TORSO(["collar"]), jacket: SKIRT(3.45, 3.0, 0.5), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "jacket", "handN", "handF", "sleeveN", "sleeveF", "neck", "collar", "earN", "earF", "hair"], colorGroups: {},
  },
  profile: {
    jointsPx: { root: [215, 1000], chest: [200, 640], neck: [220, 400], head: [225, 340],
      hipN: [225, 1000], kneeN: [205, 1370], ankleN: [190, 1690], hipF: [225, 1000], kneeF: [205, 1370], ankleF: [190, 1690],
      shoulderN: [125, 500], elbowN: [140, 760], wristN: [170, 965], shoulderF: [125, 500], elbowF: [140, 760], wristF: [170, 965] },
    bones: B0,
    // the sheet's one arm / leg = the near limbs; far limbs are clones (src part, x shift H) drawn behind, a little darker
    alias: { legN: "leg", bootN: "boot", sleeveN: "sleeve", handN: "hand" },
    clones: { legF: ["leg", 0], bootF: ["boot", 0], sleeveF: ["sleeve", -0.03], handF: ["hand", -0.03] },
    follow: { armF: "armN", foreF: "foreN", handF: "handN", thighF: "thighN", shinF: "shinN", footF: "footN" },
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(TORSO_P), jacket: SKIRT(3.45, 3.0, 0.5), ...LIMBS },
    hidden: [["legN", "hipN", 0.8, 0.05, 0.25], ["legF", "hipF", 0.8, 0.05, 0.25], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]],
    order: ["backing", "handF", "sleeveF", "legF", "bootF", "legN", "bootN", "jacket", "neck", "collar", "tie", "handN", "sleeveN", "hair", "ear", "face"], colorGroups: {},
  },
  // key drawings from the sheet's action row, traced like the turnaround; joints in x4 crop px
  walk: {
    jointsPx: { root: [350, 590], chest: [345, 390], neck: [355, 235], head: [372, 195],
      hipN: [315, 600], kneeN: [200, 790], ankleN: [105, 955], hipF: [380, 600], kneeF: [445, 790], ankleF: [535, 960],
      shoulderN: [285, 280], elbowN: [225, 400], wristN: [190, 525], shoulderF: [330, 260], elbowF: [405, 425], wristF: [470, 520],
      heelN: [40, 975], toeN: [185, 1045], heelF: [500, 1030], toeF: [660, 975] },
    bones: B0,
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(TORSO_P), jacket: SKIRT(3.5, 3.1, 0.5), ...LIMBS },
    hidden: [["legN", "hipN", 0.5, 0.1, 0.45], ["legF", "hipF", 0.5, 0.1, 0.45], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]],
    order: ["backing", "legN", "bootN", "legF", "bootF", "handN", "sleeveN", "jacket", "handF", "sleeveF", "neck", "collar", "tie", "hair", "ear", "face"], colorGroups: {},
  },
  // seated, one piece: the head turns and nods; chair and table are the sheet's own set pieces (parts "chair", "table"), left in
  sit: {
    jointsPx: { root: [330, 640], chest: [350, 470], neck: [375, 285], head: [385, 255] },
    bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"] },
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO([...TORSO_P, "jacket", "handN", "handF", "sleeveN", "sleeveF"]), legN: "pelvis", legF: "pelvis", bootN: "pelvis", bootF: "pelvis", chair: "pelvis", table: "pelvis" },
    hidden: [],
    order: ["chair", "table", "backing", "legF", "bootF", "legN", "bootN", "jacket", "handN", "sleeveN", "handF", "sleeveF", "neck", "collar", "tie", "hair", "ear", "face"], colorGroups: {},
  },
  gesture: {
    jointsPx: { root: [240, 575], chest: [250, 350], neck: [262, 215], head: [285, 172],
      hipN: [190, 580], kneeN: [172, 800], ankleN: [165, 985], hipF: [290, 580], kneeF: [288, 790], ankleF: [292, 985],
      shoulderN: [150, 250], elbowN: [95, 390], wristN: [185, 500], shoulderF: [335, 250], elbowF: [400, 420], wristF: [490, 330] },
    bones: B0,
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(TORSO_P), jacket: SKIRT(3.7, 3.3, 0.5), ...LIMBS },
    hidden: [["legN", "hipN", 0.5, 0.1, 0.45], ["legF", "hipF", 0.5, 0.1, 0.45], ["handF", "wristF", 0.2, 0.1]],
    order: ["backing", "legN", "legF", "bootN", "bootF", "jacket", "handN", "sleeveN", "handF", "sleeveF", "neck", "collar", "tie", "hair", "ear", "face"], colorGroups: {},
  },
};
// close-ups = the sheet's four expression heads (the heads' own traces; origin = the chin, x = the neck's centre line, crown = 1)
const CLOSE = {
  joints: { root: [0, -0.8], chest: [0, -0.45], neck: [0, -0.12], head: [0, 0.05] },
  bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"] },
  bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", suit: "torso", collar: "torso", tie: "torso" },
  hidden: [],
  order: ["suit", "neck", "collar", "tie", "hair", "ear", "face"], colorGroups: {},
};
for (const p of ["neutral", "amused", "concerned", "speaking"]) RIG[p] = CLOSE;
export const EXPR = { neutral: "neutral", amused: "amused", concerned: "concerned", speaking: "speaking" };
