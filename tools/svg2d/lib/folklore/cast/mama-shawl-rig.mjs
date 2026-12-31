// Mama in her shawl (sheet M1), rig per view. Same bone names as Mama's rig (mama-rig.mjs); joints in x4 crop px of
// trace/mama-shawl/<view>.json.gz (jointsPx, read off the M1 region maps: ESTIMATES, check them in mama-shawl-proof).
// Views: tq (3/4 stand) | back | kneel (buttoning; origin = chin) | mouth (hand to mouth) | embrace (arm round the child).
// Heads: M1 is body + shawl only; the default look is Mama's base head (mama-shawl.mjs look.head); each view's traced
// "face" part is the whole M1 head blob and is only drawn when look.head is switched off.
import { BONES, LIMBS, HEAD, TORSO, DANGLE, SKIRT } from "./rig.mjs";
const { braidN, braidF, capeN, capeF, ...B0 } = BONES;
const BT = { ...B0, sashT: ["torso", "knot"] };
const BOOTS = { bootN: ["shinN", "footN"], bootF: ["shinF", "footF"] };
const { legN, legF, bootN, bootF, ...ARMS } = LIMBS;
const BIND = { ...ARMS, ...BOOTS };
const HID = [["sleeveN", "shoulderN", 0.25, -0.1], ["sleeveF", "shoulderF", 0.25, -0.1]];
// the donor head (Mama's own, look.head) is lowered 107 x4 px (0.21 H) below the M1 chin so Mama keeps drawMama's crown height (5.54 H): M1's own head is smaller than hers
const STAND = {
  root: [500, 1420], chest: [483, 930], neck: [483, 707], head: [500, 607], knot: [600, 1250],
  hipN: [400, 1450], kneeN: [390, 2100], ankleN: [345, 2760], hipF: [600, 1450], kneeF: [590, 2100], ankleF: [575, 2740],
  shoulderN: [235, 700], elbowN: [190, 1075], wristN: [200, 1467], shoulderF: [730, 705], elbowF: [775, 1075], wristF: [800, 1467],
};
const BACK = { ...STAND, shoulderN: [215, 720], elbowN: [190, 1100], wristN: [175, 1465], shoulderF: [730, 720], elbowF: [795, 1100], wristF: [811, 1465], ankleN: [330, 2760], ankleF: [600, 2740] };
const TAIL = () => DANGLE("sashT", 1.7, 1.2, "torso");   // hangs from the knot (H units are relative to the sole in the stand views)
export const RIG = {
  tq: {
    jointsPx: STAND, bones: BT,
    bind: { ...HEAD(["face"]), neck: "neck", ...TORSO(["collar", "vest", "sash", "shawl"]), sashTail: "torso", skirt: SKIRT(2.75, 2.2, 0.6), ...BIND },
    hidden: [], order: ["backing", "bootF", "bootN", "skirt", "vest", "sash", "sashTail", "handF", "sleeveF", "handN", "sleeveN", "neck", "collar", "shawl", "face"],
  },
  back: {
    jointsPx: BACK, bones: B0,
    bind: { ...HEAD(["face"]), neck: "neck", neckP: "neck", ...TORSO(["sash", "shawl"]), skirt: SKIRT(2.75, 2.2, 0.6), ...BIND },
    hidden: [], order: ["backing", "bootN", "bootF", "skirt", "sash", "handN", "handF", "sleeveN", "sleeveF", "neck", "shawl", "neckP", "face"],
  },
  kneel: {
    jointsPx: { root: [650, 1450], chest: [660, 900], neck: [820, 560], head: [830, 625], shoulderN: [680, 700], elbowN: [700, 1060], wristN: [1070, 850], shoulderF: [730, 720], elbowF: [960, 1070], wristF: [1240, 830] },
    bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"], armN: ["torso", "shoulderN"], foreN: ["armN", "elbowN"], handN: ["foreN", "wristN"], armF: ["torso", "shoulderF"], foreF: ["armF", "elbowF"], handF: ["foreF", "wristF"] },
    bind: { ...HEAD(["face"]), neck: "neck", ...TORSO(["vest", "sash", "sashTail", "shawl", "skirt", "shoe"]), sleeveN: ["armN", "foreN"], sleeveF: ["armF", "foreF"], handN: "handN", handF: "handF" },
    hidden: [], order: ["backing", "shoe", "skirt", "vest", "sash", "sashTail", "handF", "sleeveF", "shawl", "handN", "sleeveN", "neck", "face"],
  },
};
// hand to mouth: the near arm folded up (elbow low, wrist at the chin); the hand is drawn over the head. Arm round the child: the near arm
// reaches across the body, the far arm hangs; both reuse the tq rig (same bones, torso, skirt) with joints read off their own drawings
const TQ = RIG.tq;
RIG.mouth = { ...TQ, jointsPx: { ...STAND, shoulderN: [260, 700], elbowN: [400, 970], wristN: [520, 690], shoulderF: [710, 720], elbowF: [750, 1090], wristF: [810, 1400] },
  order: ["backing", "bootF", "bootN", "skirt", "vest", "sash", "sashTail", "handF", "sleeveF", "neck", "shawl", "sleeveN", "face", "handN"] };
RIG.embrace = { ...TQ, jointsPx: { ...STAND, chest: [560, 930], neck: [830, 800], head: [880, 700], shoulderN: [390, 800], elbowN: [310, 1120], wristN: [500, 1330], shoulderF: [930, 740], elbowF: [890, 1100], wristF: [945, 1385] } };
export const EXPR = {};
// the same rigs for M1's OWN head (look.head null): the head bone pivots near the neck top, not at the sunk donor joint (kneel 625 -> 520)
const J = (R, j) => ({ ...R, joints: undefined, jointsPx: { ...R.jointsPx, ...j } });
// back, own head (Fable 9 Dec, fix 1): M1's own traced bun ("headx", the sheet's woven knots, one traced blob) drawn between the neck and the shawl; head pivot at the nape
const BK = RIG.back;
const BACK_OWN = { ...BK, jointsPx: { ...BK.jointsPx, head: [500, 560] }, bind: { ...BK.bind, headx: "head" },
  order: ["backing", "bootN", "bootF", "skirt", "sash", "handN", "handF", "sleeveN", "sleeveF", "neck", "headx", "shawl"] };
export const RIG_OWN = { ...RIG, kneel: J(RIG.kneel, { head: [830, 520] }), back: BACK_OWN };
