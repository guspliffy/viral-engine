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
// ---- action keys + walk phases from the Codex panels (teller-actions-1/2.png, teller-walk.png; trace/talker-teller-gen.py) ----
// Joints in each key's own x4 crop px (jointsPx). Walk phases (walk1 contact, walk2 down, walk3 passing, walk4 up, profile facing right): one drawing per phase, every limb bone
// present (pose 0 = the drawing); see walkPose in teller.mjs. Other keys: head / neck / torso / pelvis bones (turn, nod, blink, talk) and, where one arm is free, that arm's bones
// (stair + umbrella: the near arm hangs and swings; take: the near arm reaches and carries the envelope). Set pieces (stair, rail, shelf, desk, chair, the stranger's hand) are NOT
// traced (the scene draws them): anchorsPx below says where the key meets them / where its held props are (read as H from the origin with keyInfo(drawTeller, view).anchors).
// Held props are parts drawn with the figure: umbrella (stays with the torso, the far hand grips its shaft), box (carry), envelope (kneel, take).
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const HJ = (nx, chin, H, root, cx = nx) => ({ head: [nx + 0.03 * H, chin + 0.05 * H], neck: [nx, chin + 0.25 * H], chest: [cx, chin + 1.2 * H], root });
const WHID = [["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]];
const PH = {   // per phase: head joints, shoulders / wrists (elbow = the middle), hips (at the waist) / knees / ankles, heel + toe of each shoe
  walk1: { ...HJ(780, 425, 365, [750, 1100], 780), shoulderN: [630, 640], wristN: [385, 1270], shoulderF: [900, 720], wristF: [1135, 1150],
    hipN: [720, 1100], kneeN: [480, 1700], ankleN: [240, 2250], hipF: [800, 1100], kneeF: [990, 1700], ankleF: [1170, 2290],
    heelN: [80, 2330], toeN: [260, 2480], heelF: [1130, 2450], toeF: [1470, 2340] },
  walk2: { ...HJ(700, 420, 370, [600, 1100], 680), shoulderN: [520, 650], wristN: [270, 1215], shoulderF: [780, 720], wristF: [1060, 1100],
    hipN: [560, 1100], kneeN: [380, 1665], ankleN: [200, 2230], hipF: [640, 1100], kneeF: [1050, 1700], ankleF: [1000, 2280],
    heelN: [60, 2250], toeN: [330, 2390], heelF: [830, 2320], toeF: [1170, 2380] },
  walk3: { ...HJ(360, 410, 370, [260, 1100], 280), shoulderN: [150, 640], wristN: [190, 1290], shoulderF: [330, 700], wristF: [470, 1290],
    hipN: [220, 1100], kneeN: [175, 1740], ankleN: [120, 2370], hipF: [300, 1100], kneeF: [640, 1600], ankleF: [200, 1990],
    heelN: [60, 2470], toeN: [420, 2470], heelF: [300, 2060], toeF: [540, 2230] },
  walk4: { ...HJ(740, 420, 365, [650, 1100], 700), shoulderN: [540, 640], wristN: [330, 1230], shoulderF: [680, 680], wristF: [1060, 1150],
    hipN: [620, 1100], kneeN: [400, 1665], ankleN: [180, 2230], hipF: [700, 1100], kneeF: [950, 1750], ankleF: [1170, 2300],
    heelN: [70, 2320], toeN: [280, 2520], heelF: [1190, 2470], toeF: [1480, 2330] },
};
const LW = ["legN", "bootN", "legF", "bootF", "handF", "sleeveF", "band", "vest", "handN", "sleeveN", "neck", "collar", "hair", "ear", "earring", "face"];
const LW3 = ["legN", "bootN", "legF", "bootF", "handF", "sleeveF", "band", "vest", "handN", "sleeveN", "neck", "collar", "hair", "ear", "earring", "face"];
for (const [v, j] of Object.entries(PH)) RIG[v] = {
  jointsPx: { ...j, elbowN: mid(j.shoulderN, j.wristN), elbowF: mid(j.shoulderF, j.wristF) }, bones: B0,
  bind: { ...HEAD([...HEADP, "ear", "earring"]), neck: "neck", ...TORSO(TORSO_P), ...LIMBS },
  hidden: WHID, order: v === "walk3" ? LW3 : LW, colorGroups: {},
};
const UPPER = ["vest", "band", "sleeveN", "sleeveF", "handN", "handF", "collar", "box", "envelope", "umbrella"];
function oneKey(J, order, { arm, alias } = {}) {
  const bones = { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"] };
  const bind = { ...HEAD([...HEADP, "ear", "earring"]), neck: "neck" };
  for (const n of order) if (UPPER.includes(n)) bind[n] = "torso"; else if (/^(leg|boot)/.test(n)) bind[n] = "pelvis";
  const joints = { ...J }, hidden = [];
  if (arm) {   // the free arm: sleeve skinned over arm + forearm, hand (and a held envelope) on the wrist bone
    Object.assign(bones, { ["arm" + arm]: ["torso", "shoulder" + arm], ["fore" + arm]: ["arm" + arm, "elbow" + arm], ["hand" + arm]: ["fore" + arm, "wrist" + arm] });
    Object.assign(bind, { ["sleeve" + arm]: ["arm" + arm, "fore" + arm, 0.22], ["hand" + arm]: "hand" + arm });
    if (order.includes("envelope") && arm === "N") bind.envelope = "handN";
    joints["elbow" + arm] ??= mid(J["shoulder" + arm], J["wrist" + arm]);
    hidden.push(["sleeve" + arm, "shoulder" + arm, 0.3, -0.1], ["hand" + arm, "wrist" + arm, 0.2, 0.1]);
  }
  return { jointsPx: joints, bones, bind, hidden, order, ...(alias ? { alias: { legN: "leg", bootN: "boot" }, clones: { legF: ["leg", 0], bootF: ["boot", 0] } } : {}), colorGroups: {} };
}
RIG.stair = oneKey({ ...HJ(770, 425, 400, [600, 1150], 650), shoulderN: [500, 700], elbowN: [350, 1060], wristN: [300, 1370] },
  ["legN", "bootN", "legF", "bootF", "handN", "sleeveN", "handF", "sleeveF", "band", "vest", "neck", "collar", "hair", "ear", "earring", "face"], { arm: "N" });
RIG.kneel = oneKey(HJ(950, 440, 425, [450, 1400], 800),
  ["legN", "bootN", "legF", "bootF", "envelope", "handF", "sleeveF", "band", "vest", "sleeveN", "handN", "neck", "collar", "hair", "ear", "earring", "face"]);
RIG.umbrella = oneKey({ ...HJ(700, 770, 365, [520, 1450], 600), shoulderN: [400, 950], elbowN: [300, 1330], wristN: [235, 1740] },
  ["umbrella", "legN", "bootN", "legF", "bootF", "handN", "sleeveN", "handF", "sleeveF", "band", "vest", "neck", "collar", "hair", "ear", "earring", "face"], { arm: "N" });
RIG.desk = oneKey(HJ(520, 470, 440, [450, 1600], 450),
  ["bootF", "bootN", "legN", "handF", "sleeveF", "band", "vest", "sleeveN", "handN", "neck", "collar", "hair", "ear", "earring", "face"]);
RIG.carry = oneKey(HJ(520, 457, 425, [450, 1500], 450),
  ["legN", "bootN", "legF", "bootF", "sleeveF", "vest", "sleeveN", "box", "handN", "handF", "neck", "collar", "hair", "ear", "earring", "face"]);
RIG.take = oneKey({ ...HJ(375, 445, 415, [280, 1150], 250), shoulderN: [260, 720], elbowN: [450, 1100], wristN: [790, 1040] },
  ["legF", "bootF", "legN", "bootN", "handF", "sleeveF", "band", "vest", "sleeveN", "envelope", "handN", "neck", "collar", "hair", "ear", "earring", "face"], { arm: "N", alias: true });
// anchorsPx (x4 crop px of the key, read as H from the figure origin by keyInfo(drawTeller, view).anchors): same names as lean / compact.
//   stair: rail (line, the top of the hand rail), grip (the far hand on it), treadN (the floor under the rear = N shoe), treadF (the step under the front = F shoe), step2, step3, balusters (axes)
//   kneel: shelfBoard (the board at the hand), shelfPost, floor, grip + folderEnd (the envelope in his hand: free end), umbrella: grip, shaft (axis), canopyRim
//   desk: deskTop (line), handRest (the far hand on it), seatTop, chairBack, floor; carry: gripN, gripF, boxBottom, boxTop; take: grip + freeEnd (the end the stranger / Talker holds) + envelope (line)
RIG.stair.anchorsPx = { rail: [[930, 1290], [1700, 720]], grip: [1400, 930], treadN: [[0, 2765], [420, 2765]], treadF: [[600, 2295], [1700, 2295]], step2: [[1150, 2090], [1700, 2090]], step3: [[1480, 1780], [1700, 1780]], balusters: [[1300, 1020], [1300, 2020]] };
RIG.kneel.anchorsPx = { shelfBoard: [[1400, 1590], [2060, 1640]], shelfPost: [[1360, 1150], [1360, 2050]], floor: [[40, 2200], [1400, 2200]], grip: [1500, 1195], folderEnd: [1930, 1240] };
RIG.umbrella.anchorsPx = { grip: [940, 1050], shaft: [[940, 20], [940, 1190]], canopyRim: [[160, 490], [1600, 480]] };
RIG.desk.anchorsPx = { deskTop: [[740, 1190], [2100, 1260]], handRest: [1300, 1140], seatTop: [[100, 1760], [700, 1760]], chairBack: [[40, 800], [200, 1500]], floor: [[60, 2490], [1400, 2490]] };
RIG.carry.anchorsPx = { gripN: [560, 1380], gripF: [1050, 1390], boxBottom: [[350, 1420], [1100, 1410]], boxTop: [[330, 940], [1100, 930]], floor: [[0, 2925], [1160, 2925]] };
RIG.take.anchorsPx = { grip: [1000, 950], freeEnd: [1470, 940], envelope: [[1060, 870], [1470, 1010]], floor: [[0, 2925], [1200, 2925]] };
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
