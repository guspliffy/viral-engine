// The COMPACT base's rig per sheet view (crime bases sheet, compact adult in a sweater vest, full cream sleeves, pleated high-waist trousers):
// joints, bones, which bone moves which traced part. Same bone names as every traced actor (../../../folklore/cast/rig.mjs):
// N = the screen-left limb in the sheet's views, F = the screen-right one. Joints are read off the traced sheet in its x4 crop px ("jointsPx":
// origin = the soles, scale = the view's head height). ACTION KEYS (walk, kneel, stair rail, umbrella ...) are added as more views below, with
// the SAME part names as the turnaround:
//   vest (torso) | sleeveN/F (full cream shirt sleeves, cuff included) | handN/F | collar (cream shirt) | belt (waistband) | neck
//   face (the bald head, skin) | ear (earN/earF in front and back view) | legN/legF (trousers, pleats) | bootN/bootF (shoes)
// KNOWN LIMIT: in profile the cream sleeve covers the belt and hip area, so a swinging arm opens a hole at the waist (needs a profile action panel); use tq / front for arm swings.
// look.colors: vest, sleeve, collar (shirt), leg (trousers + belt), boot, skin.
import { BONES, LIMBS as L0, HEAD, TORSO } from "../../../folklore/cast/rig.mjs";
// baggy trousers and full sleeves bend over a wide stretch of the limb (rig.mjs default 0.09 kinks them at the knee / elbow)
const LIMBS = { ...L0, legN: ["thighN", "shinN", 0.5], legF: ["thighF", "shinF", 0.5], sleeveN: ["armN", "foreN", 0.26], sleeveF: ["armF", "foreF", 0.26] };
const { braidN, braidF, capeN, capeF, ...B0 } = BONES;
const HID = [["legN", "hipN", 0.8, 0.05, 0.25], ["legF", "hipF", 0.8, 0.05, 0.25], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]];
const HEADP = ["face"];
const CG = { leg: ["belt"] };   // trousers and belt are one cloth
export const RIG = {
  front: {
    jointsPx: {
      root: [283, 620], chest: [283, 430], neck: [283, 250], head: [283, 225],
      hipN: [212, 650], kneeN: [200, 975], ankleN: [195, 1235], hipF: [360, 650], kneeF: [372, 975], ankleF: [378, 1235],
      shoulderN: [145, 305], elbowN: [112, 490], wristN: [125, 655], shoulderF: [430, 305], elbowF: [462, 490], wristF: [452, 655],
    },
    bones: B0,
    bind: { ...HEAD([...HEADP, "earN", "earF"]), neck: "neck", ...TORSO(["collar", "vest", "belt"]), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "belt", "handN", "handF", "vest", "sleeveN", "sleeveF", "neck", "collar", "earN", "earF", "face"], colorGroups: CG,
  },
  tq: {
    jointsPx: {
      root: [285, 620], chest: [285, 430], neck: [281, 255], head: [281, 225],
      hipN: [200, 650], kneeN: [185, 975], ankleN: [195, 1240], hipF: [335, 650], kneeF: [330, 975], ankleF: [355, 1230],
      shoulderN: [160, 310], elbowN: [112, 500], wristN: [140, 655], shoulderF: [400, 310], elbowF: [425, 500], wristF: [428, 650],
    },
    bones: B0,
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(["collar", "vest", "belt"]), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "bootN", "legF", "bootF", "belt", "handF", "sleeveF", "vest", "handN", "sleeveN", "neck", "collar", "ear", "face"], colorGroups: CG,
  },
  back: {
    jointsPx: {
      root: [310, 620], chest: [310, 430], neck: [310, 245], head: [310, 225],
      hipN: [238, 650], kneeN: [232, 975], ankleN: [228, 1235], hipF: [385, 650], kneeF: [392, 975], ankleF: [396, 1235],
      shoulderN: [160, 315], elbowN: [118, 500], wristN: [138, 655], shoulderF: [460, 315], elbowF: [498, 500], wristF: [470, 655],
    },
    bones: B0,
    bind: { ...HEAD([...HEADP, "earN", "earF"]), neck: "neck", ...TORSO(["collar", "vest", "belt"]), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "belt", "handN", "handF", "vest", "sleeveN", "sleeveF", "neck", "collar", "earN", "earF", "face"], colorGroups: CG,
  },
  profile: {
    jointsPx: {
      root: [195, 620], chest: [195, 430], neck: [206, 255], head: [206, 225],
      hipN: [190, 640], kneeN: [185, 975], ankleN: [185, 1235], hipF: [190, 640], kneeF: [185, 975], ankleF: [185, 1235],
      shoulderN: [185, 315], elbowN: [185, 500], wristN: [200, 650], shoulderF: [185, 315], elbowF: [185, 500], wristF: [200, 650],
    },
    bones: B0,
    // the sheet's one arm / leg = the near limbs; far limbs are clones (src part, x shift H) drawn behind, a little darker
    alias: { legN: "leg", bootN: "boot", sleeveN: "sleeve", handN: "hand" },
    clones: { legF: ["leg", 0], bootF: ["boot", 0], sleeveF: ["sleeve", -0.03], handF: ["hand", -0.03] },
    follow: { armF: "armN", foreF: "foreN", handF: "handN", thighF: "thighN", shinF: "shinN", footF: "footN" },
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(["collar", "vest", "belt"]), ...LIMBS },
    hidden: [["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]],
    order: ["backing", "handF", "sleeveF", "legF", "bootF", "legN", "bootN", "belt", "vest", "neck", "collar", "handN", "sleeveN", "ear", "face"], colorGroups: CG,
  },
};
export const EXPR = {};
