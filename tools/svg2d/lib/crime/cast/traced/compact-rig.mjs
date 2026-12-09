// The COMPACT base's rig per sheet view (crime bases sheet, compact adult in a sweater vest, full cream sleeves, pleated high-waist trousers):
// joints, bones, which bone moves which traced part. Same bone names as every traced actor (../../../folklore/cast/rig.mjs):
// N = the screen-left limb in the sheet's views, F = the screen-right one. Joints are read off the traced sheet in its x4 crop px ("jointsPx":
// origin = the soles, scale = the view's head height). ACTION KEYS (kneel, desk, take, walk1..walk4: Codex panels, traced the same way,
// trace/compact/<key>.json.gz) are more views below with the SAME part names as the turnaround, plus the held props (folder, envelope).
// A key drawing's origin x = the pelvis centre, y = the lowest sole. Per key: jointsPx (bone pivots, x4 crop px, for small moves around the key) and
// anchorsPx (where the key meets the SET, which is not traced, or a held prop; read as H from the origin through keyAnchors(view) in lean.mjs):
// kneel: shelf post + shelf top under the folder, knee/floor; desk: desk top, chair seat + back, floor; take: envelope grip + freeEnd (the give key's
// envelope meets it); N = the limb drawn in front, F = behind, per key (walk1..walk4 = one stride, walkPose in compact.mjs).
//   vest (torso) | sleeveN/F (full cream shirt sleeves, cuff included) | handN/F | collar (cream shirt) | belt (waistband) | neck
//   face (the bald head, skin) | ear (earN/earF in front and back view) | legN/legF (trousers, pleats) | bootN/bootF (shoes)
// KNOWN LIMIT: in profile the cream sleeve covers the belt and hip area, so a swinging arm opens a hole at the waist; the walk1..walk4 keys draw it right, use them for walking.
// look.colors: vest, sleeve, collar (shirt), leg (trousers + belt), boot, skin.
import { BONES, LIMBS as L0, HEAD, TORSO } from "../../../folklore/cast/rig.mjs";
// baggy trousers and full sleeves bend over a wide stretch of the limb (rig.mjs default 0.09 kinks them at the knee / elbow)
const LIMBS = { ...L0, legN: ["thighN", "shinN", 0.5], legF: ["thighF", "shinF", 0.5], sleeveN: ["armN", "foreN", 0.26], sleeveF: ["armF", "foreF", 0.26] };
const { braidN, braidF, capeN, capeF, ...B0 } = BONES;
const HID = [["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1], ["legN", "hipN", 0.8, 0.05, 0.25], ["legF", "hipF", 0.8, 0.05, 0.25], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]];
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
    bind: { ...HEAD([...HEADP, "earN", "earF"]), neck: "neck", shadow: "pelvis", ...TORSO(["collar", "vest", "belt"]), ...LIMBS },
    hidden: HID,
    order: ["shadow", "backing", "legN", "legF", "bootN", "bootF", "belt", "handN", "handF", "vest", "sleeveN", "sleeveF", "neck", "collar", "earN", "earF", "face"], colorGroups: CG,
  },
  tq: {
    jointsPx: {
      root: [285, 620], chest: [285, 430], neck: [281, 255], head: [281, 225],
      hipN: [200, 650], kneeN: [185, 975], ankleN: [195, 1240], hipF: [335, 650], kneeF: [330, 975], ankleF: [355, 1230],
      shoulderN: [160, 310], elbowN: [112, 500], wristN: [140, 655], shoulderF: [400, 310], elbowF: [425, 500], wristF: [428, 650],
    },
    bones: B0,
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", shadow: "pelvis", ...TORSO(["collar", "vest", "belt"]), ...LIMBS },
    hidden: HID,
    order: ["shadow", "backing", "legN", "bootN", "legF", "bootF", "belt", "handF", "sleeveF", "vest", "handN", "sleeveN", "neck", "collar", "ear", "face"], colorGroups: CG,
  },
  back: {
    jointsPx: {
      root: [310, 620], chest: [310, 430], neck: [310, 245], head: [310, 225],
      hipN: [238, 650], kneeN: [232, 975], ankleN: [228, 1235], hipF: [385, 650], kneeF: [392, 975], ankleF: [396, 1235],
      shoulderN: [160, 315], elbowN: [118, 500], wristN: [138, 655], shoulderF: [460, 315], elbowF: [498, 500], wristF: [470, 655],
    },
    bones: B0,
    bind: { ...HEAD([...HEADP, "earN", "earF"]), neck: "neck", shadow: "pelvis", ...TORSO(["collar", "vest", "belt"]), ...LIMBS },
    hidden: HID,
    order: ["shadow", "backing", "legN", "legF", "bootN", "bootF", "belt", "handN", "handF", "vest", "sleeveN", "sleeveF", "neck", "collar", "earN", "earF", "face"], colorGroups: CG,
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
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", shadow: "pelvis", ...TORSO(["collar", "vest", "belt"]), ...LIMBS },
    hidden: [["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]],
    order: ["shadow", "backing", "handF", "sleeveF", "legF", "bootF", "legN", "bootN", "belt", "vest", "neck", "collar", "handN", "sleeveN", "ear", "face"], colorGroups: CG,
  },
};
// ---- ACTION KEYS ----
// jointsPx order: root chest neck head | hipN kneeN ankleN hipF kneeF ankleF | shoulderN elbowN wristN shoulderF elbowF wristF | (heel/toe per foot)
const J = (a, f = {}) => {
  const n = ["root", "chest", "neck", "head", "hipN", "kneeN", "ankleN", "hipF", "kneeF", "ankleF", "shoulderN", "elbowN", "wristN", "shoulderF", "elbowF", "wristF"];
  return { ...Object.fromEntries(n.map((k, i) => [k, a[i]])), ...f };
};
function KEY(jointsPx, order, { anchorsPx, hidden = HK, extra = {}, bones = B0, facing = 1 } = {}) {
  return { jointsPx, anchorsPx, bones, facing, bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(["collar", "vest", "belt"]), ...LIMBS, ...extra }, hidden, order, colorGroups: CG };
}
const WALK_ORDER = ["legF", "bootF", "legN", "bootN", "sleeveF", "handF", "belt", "vest", "sleeveN", "handN", "neck", "collar", "ear", "face"];
const HK = HID.filter((h) => !h[0].startsWith("leg")), WHID = HK;   // no leg-top tubes on a key: the traced trousers already run up under the vest / belt
RIG.kneel = KEY(J([[330, 1450], [560, 1050], [775, 810], [790, 750], [420, 1440], [950, 1460], [900, 1940], [420, 1560], [600, 2000], [230, 1970], [500, 880], [320, 1190], [580, 1300], [840, 850], [1060, 1130], [1300, 1260]],
  { heelN: [730, 2090], toeN: [1070, 2090], heelF: [110, 1790], toeF: [180, 2090] }),
  ["legF", "bootF", "legN", "bootN", "sleeveF", "folder", "handF", "belt", "vest", "sleeveN", "handN", "neck", "collar", "ear", "face"], {
    hidden: HK.filter((h) => h[0] !== "sleeveN"), extra: { folder: "handF" },
    // set: the shelf (post x = its front edge, the board the folder rests on) + the floor under the rear knee; grip = the far hand on the folder
    anchorsPx: { shelfBoard: [[1380, 1395], [1840, 1370]], shelfPost: [[1380, 300], [1380, 2100]], floor: [[40, 2114], [1000, 2114]], grip: [1430, 1285], folderEnd: [1800, 1390] },
  });
RIG.desk = KEY(J([[330, 1650], [520, 1100], [500, 740], [490, 690], [340, 1650], [1000, 1560], [950, 2200], [340, 1650], [1050, 1560], [1120, 2200], [330, 850], [250, 1290], [590, 1390], [640, 810], [860, 1030], [1110, 1160]],
  { heelN: [760, 2330], toeN: [1090, 2330], heelF: [960, 2290], toeF: [1230, 2330] }),
  ["bootF", "legN", "bootN", "sleeveF", "handF", "vest", "sleeveN", "handN", "neck", "collar", "ear", "face"], {
    // set: desk top (the far hand rests on it), chair seat top under the thighs, chair back, floor
    anchorsPx: { deskTop: [[740, 1210], [1840, 1210]], handRest: [1240, 1175], seatTop: [[260, 1690], [700, 1690]], chairBack: [[120, 900], [300, 1480]], floor: [[60, 2350], [1300, 2350]] },
  });
RIG.take = KEY(J([[1340, 1080], [1350, 800], [1370, 480], [1370, 420], [1450, 1110], [1480, 1700], [1480, 2230], [1260, 1110], [1250, 1700], [1290, 2230], [1540, 620], [1620, 950], [1560, 1260], [1280, 620], [1120, 930], [850, 810]],
  { heelN: [1560, 2330], toeN: [1250, 2330], heelF: [1380, 2300], toeF: [1070, 2310] }),
  ["legF", "bootF", "legN", "bootN", "sleeveF", "envelope", "handF", "belt", "vest", "sleeveN", "handN", "neck", "collar", "ear", "face"], {
    extra: { envelope: "handF" }, facing: -1,   // drawn facing screen-left (actor.mjs flips logLeg fwd)
    // grip = our fingers on the envelope's near end; freeEnd = the end the giver holds (lean "give" envelope meets it)
    anchorsPx: { grip: [680, 745], freeEnd: [335, 710], envelope: [[330, 630], [670, 790]] },
  });
RIG.walk1 = KEY(J([[820, 1250], [860, 900], [900, 510], [900, 445], [880, 1260], [1020, 1800], [1230, 2420], [760, 1260], [500, 1780], [260, 2290], [640, 640], [390, 900], [335, 1250], [880, 600], [1030, 930], [1280, 1190]],
  { heelN: [1180, 2540], toeN: [1560, 2380], heelF: [80, 2430], toeF: [370, 2590] }), WALK_ORDER, { hidden: WHID });
RIG.walk2 = KEY(J([[660, 1250], [700, 900], [830, 510], [830, 445], [760, 1280], [1130, 1760], [900, 2390], [580, 1290], [500, 1790], [230, 2290], [500, 640], [290, 980], [300, 1290], [850, 580], [930, 960], [1100, 1210]],
  { heelN: [790, 2480], toeN: [1150, 2500], heelF: [60, 2300], toeF: [360, 2490] }), WALK_ORDER, { hidden: WHID });
RIG.walk3 = KEY(J([[460, 1270], [480, 900], [410, 520], [410, 445], [300, 1290], [260, 1900], [230, 2500], [560, 1290], [780, 1760], [500, 2250], [230, 640], [190, 1050], [250, 1420], [520, 660], [560, 1050], [630, 1340]],
  { heelN: [90, 2640], toeN: [470, 2640], heelF: [330, 2300], toeF: [560, 2480] }), WALK_ORDER, { hidden: WHID });
RIG.walk4 = KEY(J([[720, 1270], [700, 900], [790, 510], [790, 450], [600, 1300], [480, 1800], [210, 2420], [800, 1300], [980, 1850], [1180, 2420], [640, 620], [850, 950], [1070, 1270], [580, 640], [380, 950], [320, 1270]],
  { heelN: [80, 2600], toeN: [360, 2700], heelF: [1090, 2540], toeF: [1400, 2420] }), WALK_ORDER, { hidden: WHID });
export const EXPR = {};
