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
// ---- action keys + walk phases from the Codex panels (talker-actions.png, talker-walk.png; trace/talker-teller-gen.py) ----
// Joints are in each key's own x4 crop px (jointsPx, read off the traced drawing). Walk phases (walk1 contact, walk2 down, walk3 passing, walk4 up, all profile facing right):
// one drawing per phase, every limb bone present (legs and arms stay at the drawing's pose 0; arms swing, legs adjust a little); see walkPose in talker.mjs.
// Other keys (kneel, desk, carry, give) are one piece: head / neck / torso / pelvis bones (turn, nod, blink, talk); give also has the far arm (armF/foreF/handF) with the
// envelope bound to the hand, so the arm can be adjusted. Set pieces (desk, chair) are not traced (the scene draws them): CONTACTS below says where they touch him.
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const HJ = (nx, chin, H, root, cx = nx) => ({ head: [nx + 0.03 * H, chin + 0.05 * H], neck: [nx, chin + 0.25 * H], chest: [cx, chin + 1.2 * H], root });
const SKIRT_P = SKIRT(3.4, 2.95, 0.5);
const WHID = [["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1], ["legN", "hipN", 0.5, 0.1, 0.45], ["legF", "hipF", 0.5, 0.1, 0.45]];
const PH = {   // per phase: head joints, shoulders / wrists (elbow = the middle), hips / knees / ankles, heel + toe of each shoe
  walk1: { ...HJ(890, 445, 370, [790, 1480], 850), shoulderN: [650, 730], wristN: [410, 1290], shoulderF: [870, 720], wristF: [1220, 1190],
    hipN: [720, 1500], kneeN: [500, 1900], ankleN: [300, 2310], hipF: [820, 1500], kneeF: [1060, 1920], ankleF: [1290, 2330],
    heelN: [105, 2430], toeN: [400, 2525], heelF: [1235, 2490], toeF: [1585, 2330] },
  walk2: { ...HJ(900, 450, 375, [750, 1480], 840), shoulderN: [640, 740], wristN: [420, 1290], shoulderF: [870, 720], wristF: [1120, 1260],
    hipN: [700, 1500], kneeN: [515, 1905], ankleN: [330, 2310], hipF: [800, 1500], kneeF: [1210, 1790], ankleF: [1070, 2310],
    heelN: [100, 2400], toeN: [380, 2470], heelF: [910, 2460], toeF: [1290, 2470] },
  walk3: { ...HJ(375, 420, 370, [250, 1450], 300), shoulderN: [190, 640], wristN: [210, 1330], shoulderF: [350, 700], wristF: [560, 1290],
    hipN: [230, 1450], kneeN: [215, 1940], ankleN: [200, 2430], hipF: [290, 1450], kneeF: [690, 1720], ankleF: [330, 2040],
    heelN: [80, 2560], toeN: [470, 2570], heelF: [290, 2090], toeF: [540, 2300] },
  walk4: { ...HJ(760, 430, 365, [680, 1450], 700), shoulderN: [560, 650], wristN: [320, 1270], shoulderF: [730, 700], wristF: [1110, 1230],
    hipN: [630, 1450], kneeN: [410, 1885], ankleN: [190, 2320], hipF: [730, 1450], kneeF: [950, 1860], ankleF: [1180, 2280],
    heelN: [80, 2430], toeN: [300, 2600], heelF: [1180, 2490], toeF: [1470, 2310] },
};
const PORD = {
  walk1: ["legN", "bootN", "legF", "bootF", "handN", "sleeveN", "jacket", "handF", "sleeveF", "neck", "collar", "tie", "hair", "ear", "face"],
  walk3: ["legN", "bootN", "legF", "bootF", "handF", "sleeveF", "jacket", "sleeveN", "handN", "neck", "collar", "tie", "hair", "ear", "face"],
};
for (const [v, j] of Object.entries(PH)) RIG[v] = {
  jointsPx: { ...j, elbowN: mid(j.shoulderN, j.wristN), elbowF: mid(j.shoulderF, j.wristF) }, bones: B0,
  bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(TORSO_P), jacket: SKIRT_P, ...LIMBS },
  hidden: WHID, order: PORD[v] ?? PORD.walk1, colorGroups: {},
};
// one-piece keys: head bones + (optionally) one free arm; every other part rides on the torso (upper body) or the pelvis (legs, shoes)
const UPPER = ["jacket", "sleeveN", "sleeveF", "handN", "handF", "collar", "tie", "folder", "box", "envelope"];
function oneKey(J, order, { arm, alias } = {}) {
  const bones = { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"] };
  const bind = { ...HEAD([...HEADP, "ear"]), neck: "neck" };
  for (const n of order) if (UPPER.includes(n)) bind[n] = "torso"; else if (/^(leg|boot)/.test(n)) bind[n] = "pelvis";
  const joints = { ...J }, hidden = [];
  if (arm) {   // the free arm: sleeve skinned over arm + forearm, hand and its held prop on the wrist bone
    Object.assign(bones, { ["arm" + arm]: ["torso", "shoulder" + arm], ["fore" + arm]: ["arm" + arm, "elbow" + arm], ["hand" + arm]: ["fore" + arm, "wrist" + arm] });
    Object.assign(bind, { ["sleeve" + arm]: ["arm" + arm, "fore" + arm, 0.22], ["hand" + arm]: "hand" + arm });
    for (const p of ["envelope", "folder"]) if (order.includes(p)) bind[p] = "hand" + arm;
    joints["elbow" + arm] ??= mid(J["shoulder" + arm], J["wrist" + arm]);
    hidden.push(["sleeve" + arm, "shoulder" + arm, 0.3, -0.1], ["hand" + arm, "wrist" + arm, 0.2, 0.1]);
  }
  return { jointsPx: joints, bones, bind, hidden, order, ...(alias ? { alias: { legN: "leg", bootN: "boot" }, clones: { legF: ["leg", 0], bootF: ["boot", 0] } } : {}), colorGroups: {} };
}
RIG.kneel = oneKey(HJ(930, 495, 440, [550, 1500], 800), ["legN", "bootN", "legF", "bootF", "folder", "handF", "sleeveF", "jacket", "sleeveN", "handN", "neck", "collar", "tie", "hair", "ear", "face"]);
RIG.desk = oneKey(HJ(590, 437, 385, [520, 1450], 540), ["legF", "bootF", "legN", "bootN", "handF", "sleeveF", "jacket", "sleeveN", "handN", "neck", "collar", "tie", "hair", "ear", "face"]);
RIG.carry = oneKey(HJ(640, 405, 375, [600, 1450], 650), ["legN", "bootN", "legF", "bootF", "jacket", "sleeveN", "box", "handN", "handF", "neck", "collar", "tie", "hair", "ear", "face"]);
RIG.give = oneKey({ ...HJ(290, 400, 375, [200, 1450], 220), shoulderF: [440, 830], elbowF: [620, 845], wristF: [800, 850] },
  ["legN", "bootN", "legF", "bootF", "envelope", "handF", "sleeveF", "jacket", "sleeveN", "handN", "neck", "collar", "tie", "hair", "ear", "face"], { arm: "F", alias: true });
// anchorsPx: where the key meets the SET (not traced: desk, chair are the scene's) or a held prop, points [x, y] in x4 crop px of that key; read them as H from the figure origin with
// keyInfo(drawTalker, view).anchors (same names as lean / compact): kneel: floor, grip + folderEnd (the folder), handRest (hand on his knee); desk: deskTop (line), handRest (far hand on the desk),
// seatTop, chairBack, floor; carry: gripN, gripF, boxBottom, boxTop, floor; give: grip + freeEnd + envelope (line; the Teller's take envelope meets freeEnd), floor.
RIG.kneel.anchorsPx = { floor: [[250, 2105], [1300, 2105]], handRest: [850, 1230], grip: [1700, 1130], folderEnd: [2180, 1230] };
RIG.desk.anchorsPx = { deskTop: [[720, 1015], [1815, 1015]], handRest: [1300, 985], seatTop: [[150, 1560], [800, 1560]], chairBack: [[110, 850], [190, 1500]], floor: [[60, 2230], [1300, 2230]] };
RIG.carry.anchorsPx = { gripN: [680, 1250], gripF: [1170, 1230], boxBottom: [[580, 1290], [1200, 1270]], boxTop: [[570, 870], [1200, 860]], floor: [[0, 2625], [1400, 2625]] };
RIG.give.anchorsPx = { grip: [950, 810], freeEnd: [1310, 765], envelope: [[980, 720], [1320, 810]], floor: [[0, 2625], [1360, 2625]] };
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
