// The LEAN base's rig per sheet view (crime bases sheet, lean adult in a dark suit): joints, bones, which bone moves which traced part.
// Same bone names as every traced actor (../../../folklore/cast/rig.mjs): N = the screen-left limb in the sheet's views, F = the screen-right one.
// Joints are read off the traced sheet in its x4 crop px ("jointsPx": origin = the soles, scale = the view's head height); actor.mjs turns them into head
// units. ACTION KEYS (stair, umbrella, carry, give, walk1..walk4: Codex panels, traced the same way, trace/lean/<key>.json.gz) are more views below with the SAME
// part names as the turnaround, plus the held props (umbrella, box, envelope). A key drawing's origin x = the pelvis centre, y = the lowest sole. Per key:
//   jointsPx   the bones' pivots in x4 crop px (origin + Hpx from the trace), so the rig can make small moves around the key (head turn, arm adjust)
//   anchorsPx  where the key meets the SET (not traced: rail, steps, balusters are the scene's) or a held prop: points [x, y] in x4 crop px, read through
//              keyAnchors(view) (lean.mjs) as H from the figure origin (x right, y up): stair rail grip + rail line + step treads under each foot, umbrella grip
//              + shaft axis, box grips, envelope grip + free end (the give and compact take keys meet on one envelope: line the two free ends up)
//   N = the limb drawn in front, F = behind, per key (a walk's near arm is the one swinging back in walk1/2/4; walk1..4 are one stride, see walkPose in lean.mjs)
//   jacket (hem follows the thighs) | sleeveN/F (jacket sleeves, cuff included) | handN/F | collar (cream shirt) | belt (waistband) | neck
//   face (the bald head, skin) | ear (earN/earF in front and back view) | legN/legF (trousers) | bootN/bootF (shoes; trace_vt names the sole "boot*")
// look.colors: jacket recolours the whole suit (jacket + sleeves + trousers + belt); leg / sleeve / belt override one piece; collar = shirt; boot; skin.
import { BONES, LIMBS as L0, HEAD, TORSO, SKIRT } from "../../../folklore/cast/rig.mjs";
const LIMBS = { ...L0, legN: ["thighN", "shinN", 0.4], legF: ["thighF", "shinF", 0.4], sleeveN: ["armN", "foreN", 0.22], sleeveF: ["armF", "foreF", 0.22] };
const { braidN, braidF, capeN, capeF, ...B0 } = BONES;
const SK = () => SKIRT(3.75, 3.3, 0.5);
const HID = [["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1], ["legN", "hipN", 0.6, 0.05, 0.25], ["legF", "hipF", 0.6, 0.05, 0.25], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]];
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
    bind: { ...HEAD([...HEADP, "earN", "earF"]), neck: "neck", shadow: "pelvis", ...TORSO(["collar", "belt"]), jacket: SK(), ...LIMBS },
    hidden: HID,
    order: ["shadow", "backing", "legN", "legF", "bootN", "bootF", "belt", "jacket", "handN", "handF", "sleeveN", "sleeveF", "neck", "collar", "earN", "earF", "face"], colorGroups: CG,
  },
  tq: {
    jointsPx: {
      root: [250, 705], chest: [265, 430], neck: [277, 255], head: [277, 225],
      hipN: [205, 730], kneeN: [195, 1035], ankleN: [200, 1275], hipF: [315, 730], kneeF: [322, 1035], ankleF: [335, 1265],
      shoulderN: [140, 325], elbowN: [118, 525], wristN: [138, 715], shoulderF: [385, 325], elbowF: [408, 525], wristF: [418, 710],
    },
    bones: B0,
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", shadow: "pelvis", ...TORSO(["collar", "belt"]), jacket: SK(), ...LIMBS },
    hidden: HID,
    order: ["shadow", "backing", "legN", "bootN", "legF", "bootF", "belt", "handF", "sleeveF", "jacket", "handN", "sleeveN", "neck", "collar", "ear", "face"], colorGroups: CG,
  },
  back: {
    jointsPx: {
      root: [310, 705], chest: [310, 430], neck: [310, 240], head: [310, 223],
      hipN: [240, 730], kneeN: [232, 1035], ankleN: [230, 1280], hipF: [382, 730], kneeF: [392, 1035], ankleF: [395, 1280],
      shoulderN: [150, 325], elbowN: [118, 525], wristN: [125, 705], shoulderF: [480, 325], elbowF: [512, 525], wristF: [502, 705],
    },
    bones: B0,
    bind: { ...HEAD([...HEADP, "earN", "earF"]), neck: "neck", shadow: "pelvis", ...TORSO(["collar"]), jacket: SK(), ...LIMBS },
    hidden: HID,
    order: ["shadow", "backing", "legN", "legF", "bootN", "bootF", "jacket", "handN", "handF", "sleeveN", "sleeveF", "neck", "collar", "earN", "earF", "face"], colorGroups: CG,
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
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", shadow: "pelvis", ...TORSO(["collar"]), jacket: SK(), ...LIMBS },
    hidden: [["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1], ["legN", "hipN", 0.9, 0.05, 0.25], ["legF", "hipF", 0.9, 0.05, 0.25], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]],
    order: ["shadow", "backing", "handF", "sleeveF", "legF", "bootF", "legN", "bootN", "jacket", "neck", "collar", "handN", "sleeveN", "ear", "face"], colorGroups: CG,
  },
};
// ---- ACTION KEYS ----
// jointsPx order: root chest neck head | hipN kneeN ankleN hipF kneeF ankleF | shoulderN elbowN wristN shoulderF elbowF wristF | (heel/toe per foot: the sole, for the leg check + walk planting)
const J = (a, f = {}) => {
  const n = ["root", "chest", "neck", "head", "hipN", "kneeN", "ankleN", "hipF", "kneeF", "ankleF", "shoulderN", "elbowN", "wristN", "shoulderF", "elbowF", "wristF"];
  return { ...Object.fromEntries(n.map((k, i) => [k, a[i]])), ...f };
};
// the jacket hem follows the thighs from the hip height up (rootH = hip joint height in H above the sole, hem sits at the hip)
const KSK = (rootH) => SKIRT(rootH + 0.35, rootH - 0.15, 0.5);
// one key view: bones, jacket skirt, order = back to front
function KEY(jointsPx, rootH, order, { anchorsPx, hidden = HK, extra = {}, tubesUnder } = {}) {
  return {
    jointsPx, anchorsPx, bones: B0,
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(["collar"]), jacket: KSK(rootH), ...LIMBS, ...extra },
    hidden, order, colorGroups: CG, ...(tubesUnder ? { tubesUnder } : {}),
  };
}
// keys where the near sleeve is drawn to the shoulder in front of the jacket: its hidden shoulder tube would stick out above it, so only the far sleeve gets one
// (and no leg-top tubes on a key: the traced trousers already run up under the hem, a hip tube would poke out below it)
const HK = HID.filter((h) => !h[0].startsWith("leg")), HIDN = HK.filter((h) => h[0] !== "sleeveN");
const WALK_ORDER = ["legF", "bootF", "legN", "bootN", "sleeveF", "handF", "jacket", "sleeveN", "handN", "neck", "collar", "ear", "face"];
const WHID = HK.filter((h) => !h[0].startsWith("hand"));   // no wrist tube on the walk drawings: it showed as a skin wedge poking out of the cuff (review-2 note 61); the cuff is the same shape in all four
RIG.stair = KEY(J([[640, 1260], [720, 900], [765, 470], [780, 420], [680, 1330], [1060, 1430], [960, 1930], [640, 1300], [470, 1720], [230, 2230], [470, 560], [365, 900], [395, 1265], [830, 540], [960, 850], [1230, 870]],
  { heelN: [750, 2045], toeN: [1140, 2040], heelF: [95, 2330], toeF: [430, 2385] }), 3.65,
  ["legF", "bootF", "sleeveF", "handF", "legN", "bootN", "jacket", "sleeveN", "handN", "neck", "collar", "ear", "face"], {
    // set: the scene's stair + rail. rail = centre line of the handrail (two points), grip = where the far hand wraps it, treads = the step tops under each foot
    // (front foot on step 1, rear foot on the floor), balusters = their axes (x, base y). Staging lines these up with the set's own stair.
    hidden: HIDN, anchorsPx: { rail: [[860, 1190], [1800, 610]], grip: [1340, 830], treadN: [[600, 2055], [1180, 2055]], floorF: [[40, 2392], [560, 2392]], step2: [[1150, 1860], [1540, 1860]], step3: [[1500, 1620], [1880, 1620]], balusters: [[1350, 1860], [1650, 1620]] },
  });
RIG.umbrella = KEY(J([[480, 1720], [520, 1150], [690, 880], [715, 810], [560, 1730], [780, 2130], [1000, 2560], [440, 1730], [330, 2100], [150, 2480], [400, 950], [260, 1290], [320, 1610], [790, 980], [860, 1300], [990, 1180]],
  { heelN: [930, 2640], toeN: [1300, 2600], heelF: [70, 2530], toeF: [390, 2700] }), 3.3,
  ["umbrella", "legF", "bootF", "sleeveF", "legN", "bootN", "jacket", "sleeveN", "handN", "neck", "collar", "ear", "face", "handF"], {
    extra: { umbrella: "handF" },   // the umbrella rides on the holding hand (the far hand)
    hidden: HIDN, anchorsPx: { grip: [1020, 1060], shaft: [[995, 95], [1030, 1200]], canopyRim: [[310, 480], [1640, 470]] },
  });
RIG.carry = KEY(J([[580, 1370], [620, 950], [640, 470], [650, 410], [660, 1400], [760, 1850], [850, 2260], [520, 1400], [340, 1850], [170, 2260], [330, 560], [250, 920], [450, 1190], [850, 580], [1040, 900], [1050, 1250]],
  { heelN: [760, 2330], toeN: [1080, 2330], heelF: [90, 2300], toeF: [330, 2340] }), 3.55,
  ["legF", "bootF", "legN", "bootN", "jacket", "sleeveF", "handF", "box", "sleeveN", "handN", "neck", "collar", "ear", "face"], {
    extra: { box: "torso" },   // the box is held against the body: it follows the torso
    hidden: HIDN, anchorsPx: { gripN: [560, 1280], gripF: [1060, 1250], boxBottom: [[420, 1340], [1100, 1340]], boxTop: [[420, 900], [1100, 900]] },
  });
RIG.give = KEY(J([[240, 1280], [240, 850], [260, 470], [250, 415], [200, 1300], [180, 1800], [160, 2260], [260, 1300], [330, 1800], [330, 2260], [190, 650], [480, 780], [770, 880], [230, 650], [400, 980], [410, 1290]],
  { heelN: [60, 2340], toeN: [360, 2370], heelF: [250, 2340], toeF: [500, 2370] }), 3.65,
  ["legF", "bootF", "legN", "bootN", "handF", "jacket", "sleeveN", "envelope", "handN", "neck", "collar", "ear", "face"], {
    extra: { envelope: "handN" },
    hidden: HIDN, anchorsPx: { grip: [1000, 800], freeEnd: [1310, 810], envelope: [[940, 740], [1310, 870]] },
  });
RIG.walk1 = KEY(J([[640, 1260], [680, 900], [780, 450], [790, 395], [560, 1270], [380, 1650], [210, 2050], [700, 1270], [900, 1650], [1050, 2110], [560, 560], [365, 830], [320, 1120], [770, 540], [880, 820], [1070, 1000]],
  { heelN: [70, 2060], toeN: [290, 2240], heelF: [1010, 2200], toeF: [1330, 2060] }), 3.45, WALK_ORDER, { hidden: WHID });
RIG.walk2 = KEY(J([[600, 1260], [660, 900], [790, 470], [790, 400], [500, 1280], [420, 1680], [180, 1990], [680, 1290], [1040, 1560], [850, 1990], [520, 570], [315, 830], [310, 1120], [760, 540], [850, 840], [1010, 1030]],
  { heelN: [60, 2000], toeN: [330, 2170], heelF: [710, 2130], toeF: [1040, 2170] }), 3.4, WALK_ORDER, { hidden: WHID });
RIG.walk3 = KEY(J([[270, 1260], [290, 900], [330, 460], [340, 400], [200, 1290], [150, 1760], [150, 2200], [350, 1290], [630, 1560], [420, 2000], [190, 560], [130, 900], [130, 1180], [370, 560], [450, 880], [520, 1130]],
  { heelN: [60, 2260], toeN: [380, 2270], heelF: [290, 1990], toeF: [570, 2150] }), 3.6, WALK_ORDER, { hidden: WHID });
RIG.walk4 = KEY(J([[650, 1270], [690, 900], [790, 450], [790, 400], [570, 1290], [370, 1720], [210, 2050], [700, 1290], [900, 1700], [1050, 2150], [560, 560], [370, 830], [345, 1130], [780, 550], [900, 850], [1090, 1010]],
  { heelN: [80, 2060], toeN: [260, 2310], heelF: [990, 2300], toeF: [1290, 2170] }), 3.6, WALK_ORDER, { hidden: WHID.filter((h) => h[0] !== "sleeveN") });
export const EXPR = {};
