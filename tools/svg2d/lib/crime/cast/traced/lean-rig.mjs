// The LEAN base's rig per sheet view (crime bases sheet, lean adult in a dark suit): joints, bones, which bone moves which traced part.
// Same bone names as every traced actor (../../../folklore/cast/rig.mjs): N = the screen-left limb in the sheet's views, F = the screen-right one.
// Joints are read off the traced sheet in its x4 crop px ("jointsPx": origin = the soles, scale = the view's head height); actor.mjs turns them into head
// units. ACTION KEYS (walk, kneel, stair rail, umbrella ...) are added as more views below, with the SAME part names as the turnaround:
//   jacket (hem follows the thighs) | sleeveN/F (jacket sleeves, cuff included) | handN/F | collar (cream shirt) | belt (waistband) | neck
//   face (the bald head, skin) | ear (earN/earF in front and back view) | legN/legF (trousers) | bootN/bootF (shoes; trace_vt names the sole "boot*")
// look.colors: jacket recolours the whole suit (jacket + sleeves + trousers + belt); leg / sleeve / belt override one piece; collar = shirt; boot; skin.
import { BONES, LIMBS as L0, HEAD, TORSO, SKIRT } from "../../../folklore/cast/rig.mjs";
const LIMBS = { ...L0, legN: ["thighN", "shinN", 0.4], legF: ["thighF", "shinF", 0.4], sleeveN: ["armN", "foreN", 0.22], sleeveF: ["armF", "foreF", 0.22] };
const { braidN, braidF, capeN, capeF, ...B0 } = BONES;
const SK = () => SKIRT(3.75, 3.3, 0.5);
const HID = [["legN", "hipN", 0.6, 0.05, 0.25], ["legF", "hipF", 0.6, 0.05, 0.25], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]];
const HEADP = ["face"];
const CG = { jacket: ["sleeve", "leg", "belt"] };   // one suit: the jacket colour takes the sleeves, trousers and belt too
export const RIG = {
  front: {
    jointsPx: {
      root: [283, 705], chest: [283, 430], neck: [283, 250], head: [281, 225],
      hipN: [215, 730], kneeN: [205, 1035], ankleN: [200, 1280], hipF: [350, 730], kneeF: [362, 1035], ankleF: [370, 1280],
      shoulderN: [135, 325], elbowN: [112, 525], wristN: [108, 705], shoulderF: [430, 325], elbowF: [452, 525], wristF: [456, 705],
    },
    bones: B0,
    bind: { ...HEAD([...HEADP, "earN", "earF"]), neck: "neck", ...TORSO(["collar", "belt"]), jacket: SK(), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "belt", "jacket", "handN", "handF", "sleeveN", "sleeveF", "neck", "collar", "earN", "earF", "face"], colorGroups: CG,
  },
  tq: {
    jointsPx: {
      root: [250, 705], chest: [265, 430], neck: [277, 255], head: [277, 225],
      hipN: [205, 730], kneeN: [195, 1035], ankleN: [200, 1275], hipF: [315, 730], kneeF: [322, 1035], ankleF: [335, 1265],
      shoulderN: [140, 325], elbowN: [118, 525], wristN: [138, 715], shoulderF: [385, 325], elbowF: [408, 525], wristF: [418, 710],
    },
    bones: B0,
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(["collar", "belt"]), jacket: SK(), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "bootN", "legF", "bootF", "belt", "handF", "sleeveF", "jacket", "handN", "sleeveN", "neck", "collar", "ear", "face"], colorGroups: CG,
  },
  back: {
    jointsPx: {
      root: [310, 705], chest: [310, 430], neck: [310, 240], head: [310, 223],
      hipN: [240, 730], kneeN: [232, 1035], ankleN: [230, 1280], hipF: [382, 730], kneeF: [392, 1035], ankleF: [395, 1280],
      shoulderN: [150, 325], elbowN: [118, 525], wristN: [125, 705], shoulderF: [480, 325], elbowF: [512, 525], wristF: [502, 705],
    },
    bones: B0,
    bind: { ...HEAD([...HEADP, "earN", "earF"]), neck: "neck", ...TORSO(["collar"]), jacket: SK(), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "jacket", "handN", "handF", "sleeveN", "sleeveF", "neck", "collar", "earN", "earF", "face"], colorGroups: CG,
  },
  profile: {
    jointsPx: {
      root: [172, 705], chest: [185, 430], neck: [207, 252], head: [207, 225],
      hipN: [175, 730], kneeN: [165, 1035], ankleN: [168, 1275], hipF: [175, 730], kneeF: [165, 1035], ankleF: [168, 1275],
      shoulderN: [170, 335], elbowN: [175, 545], wristN: [200, 715], shoulderF: [170, 335], elbowF: [175, 545], wristF: [200, 715],
    },
    bones: B0,
    // the sheet's one arm / leg = the near limbs; far limbs are clones (src part, x shift H) drawn behind, a little darker
    alias: { legN: "leg", bootN: "boot", sleeveN: "sleeve", handN: "hand" },
    clones: { legF: ["leg", 0], bootF: ["boot", 0], sleeveF: ["sleeve", -0.03], handF: ["hand", -0.03] },
    follow: { armF: "armN", foreF: "foreN", handF: "handN", thighF: "thighN", shinF: "shinN", footF: "footN" },
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(["collar"]), jacket: SK(), ...LIMBS },
    hidden: [["legN", "hipN", 0.9, 0.05, 0.25], ["legF", "hipF", 0.9, 0.05, 0.25], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]],
    order: ["backing", "handF", "sleeveF", "legF", "bootF", "legN", "bootN", "jacket", "neck", "collar", "handN", "sleeveN", "ear", "face"], colorGroups: CG,
  },
};
export const EXPR = {};
