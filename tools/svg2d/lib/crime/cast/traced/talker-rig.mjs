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
    heelN: [141, 2432], toeN: [406, 2552], heelF: [1257, 2552], toeF: [1547, 2366] },
  walk2: { ...HJ(900, 450, 375, [750, 1480], 840), shoulderN: [640, 740], wristN: [420, 1290], shoulderF: [870, 720], wristF: [1120, 1260],
    hipN: [700, 1500], kneeN: [515, 1905], ankleN: [330, 2310], hipF: [800, 1500], kneeF: [1210, 1790], ankleF: [1070, 2310],
    heelN: [145, 2404], toeN: [421, 2472], heelF: [901, 2472], toeF: [1259, 2472] },
  walk3: { ...HJ(375, 420, 370, [250, 1450], 300), shoulderN: [190, 640], wristN: [210, 1330], shoulderF: [350, 700], wristF: [560, 1290],
    hipN: [230, 1450], kneeN: [215, 1940], ankleN: [200, 2430], hipF: [290, 1450], kneeF: [690, 1720], ankleF: [330, 2040],
    heelN: [90, 2571], toeN: [441, 2571], heelF: [338, 2263], toeF: [523, 2352] },
  walk4: { ...HJ(760, 430, 365, [680, 1450], 700), shoulderN: [560, 650], wristN: [320, 1270], shoulderF: [730, 700], wristF: [1110, 1230],
    hipN: [630, 1450], kneeN: [410, 1885], ankleN: [190, 2320], hipF: [730, 1450], kneeF: [950, 1860], ankleF: [1180, 2280],
    heelN: [94, 2480], toeN: [326, 2631], heelF: [1161, 2550], toeF: [1432, 2368] },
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
RIG.kneel = oneKey({ ...HJ(930, 495, 440, [550, 1500], 800), shoulderF: [1130, 650], elbowF: [1310, 950], wristF: [1570, 1110] },   // the reaching (far) arm with the folder, read off the panel: a pull-back rotates it about the shoulder
  ["legN", "bootN", "legF", "bootF", "folder", "handF", "sleeveF", "jacket", "sleeveN", "handN", "neck", "collar", "tie", "hair", "ear", "face"], { arm: "F" });
RIG.desk = oneKey(HJ(590, 437, 385, [520, 1450], 540), ["legF", "bootF", "legN", "bootN", "handF", "sleeveF", "jacket", "sleeveN", "handN", "neck", "collar", "tie", "hair", "ear", "face"]);
RIG.carry = oneKey(HJ(640, 405, 375, [600, 1450], 650), ["legN", "bootN", "legF", "bootF", "jacket", "sleeveN", "box", "handN", "handF", "neck", "collar", "tie", "hair", "ear", "face"]);
RIG.give = oneKey({ ...HJ(290, 400, 375, [200, 1450], 220), shoulderF: [190, 600], elbowF: [460, 865], wristF: [790, 850] },
  ["legN", "bootN", "legF", "bootF", "envelope", "handF", "sleeveF", "jacket", "sleeveN", "handN", "neck", "collar", "tie", "hair", "ear", "face"], { arm: "F", alias: true });
RIG.give.hidden = RIG.give.hidden.filter((h) => h[0] !== "sleeveF");   // the shoulder is up in the body: a tube from the sleeve up to it would show beside the chest
// anchorsPx: where the key meets the SET (not traced: desk, chair are the scene's) or a held prop, points [x, y] in x4 crop px of that key; read them as H from the figure origin with
// keyInfo(drawTalker, view).anchors (same names as lean / compact): kneel: floor, grip + folderEnd (the folder), handRest (hand on his knee); desk: deskTop (line), handRest (far hand on the desk),
// seatTop, chairBack, floor; carry: gripN, gripF, boxBottom, boxTop, floor; give: grip + freeEnd + envelope (line; the Teller's take envelope meets freeEnd), floor.
RIG.kneel.anchorsPx = { floor: [[250, 2105], [1300, 2105]], handRest: [850, 1230], grip: [1700, 1130], folderEnd: [2180, 1230] };
RIG.desk.anchorsPx = { deskTop: [[720, 1015], [1815, 1015]], handRest: [1300, 985], seatTop: [[150, 1560], [800, 1560]], chairBack: [[110, 850], [190, 1500]], floor: [[60, 2230], [1300, 2230]] };
RIG.carry.anchorsPx = { gripN: [680, 1250], gripF: [1170, 1230], boxBottom: [[580, 1290], [1200, 1270]], boxTop: [[570, 870], [1200, 860]], floor: [[0, 2625], [1400, 2625]] };
RIG.give.anchorsPx = { grip: [950, 810], freeEnd: [1310, 765], envelope: [[980, 720], [1320, 810]], floor: [[0, 2625], [1360, 2625]] };
// ---- carry1..carry4 (Codex talker-carry-walk.png): the walk with the document BOX in both hands; contact, down, passing, up, profile facing right (trace/talker-teller-gen.py "ROUND 2") ----
// Same bones as walk1..4 (legs adjust, arms exist; no hidden leg tubes: they drew a dark block on the thighs under the hem); the box is a part bound to the torso and the hands stay under it (leave armN / armF at 0). See carryWalkPose in talker.mjs.
const CPH = {
  carry1: { ...HJ(700, 505, 428, [620, 1620], 700), shoulderN: [440, 740], wristN: [660, 1380], shoulderF: [900, 720], wristF: [1200, 1390],
    hipN: [540, 1650], kneeN: [370, 2150], ankleN: [200, 2700], hipF: [680, 1650], kneeF: [830, 2200], ankleF: [1060, 2760], heelN: [153, 2873], toeN: [446, 2979], heelF: [1032, 2979], toeF: [1328, 2837] },
  carry2: { ...HJ(550, 520, 415, [480, 1620], 520), shoulderN: [220, 780], wristN: [540, 1400], shoulderF: [740, 760], wristF: [1040, 1400],
    hipN: [430, 1650], kneeN: [420, 2150], ankleN: [250, 2580], hipF: [560, 1650], kneeF: [830, 2150], ankleF: [660, 2750], heelN: [175, 2662], toeN: [360, 2876], heelF: [538, 2899], toeF: [878, 2899] },
  carry3: { ...HJ(520, 520, 426, [440, 1620], 480), shoulderN: [190, 860], wristN: [510, 1380], shoulderF: [760, 800], wristF: [1000, 1400],
    hipN: [380, 1650], kneeN: [350, 2200], ankleN: [290, 2640], hipF: [520, 1650], kneeF: [890, 1920], ankleF: [680, 2480], heelN: [211, 2938], toeN: [569, 2938], heelF: [556, 2610], toeF: [801, 2686] },
  carry4: { ...HJ(690, 480, 438, [660, 1620], 680), shoulderN: [350, 860], wristN: [690, 1360], shoulderF: [960, 800], wristF: [1200, 1380],
    hipN: [560, 1650], kneeN: [420, 2150], ankleN: [250, 2620], hipF: [720, 1650], kneeF: [920, 2100], ankleF: [1120, 2700], heelN: [155, 2860], toeN: [431, 2979], heelF: [982, 2979], toeF: [1310, 2840] },
};
for (const [v, j] of Object.entries(CPH)) RIG[v] = {
  jointsPx: { ...j, elbowN: mid(j.shoulderN, j.wristN), elbowF: mid(j.shoulderF, j.wristF) }, bones: B0,
  bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO([...TORSO_P, "box"]), jacket: SKIRT_P, ...LIMBS },
  hidden: WHID.slice(0, 4), order: ["legN", "bootN", "legF", "bootF", "jacket", "sleeveN", "box", "handN", "handF", "neck", "collar", "tie", "hair", "ear", "face"], colorGroups: {},
};
// anchorsPx (x4 crop px of the key): gripN / gripF (the hands under the box), boxBottom / boxTop (lines), floor (the panel's ground line)
RIG.carry1.anchorsPx = { gripN: [680, 1380], gripF: [1200, 1390], boxBottom: [[540, 1430], [1220, 1430]], boxTop: [[540, 980], [1230, 970]], floor: [[0, 2985], [1500, 2985]] };
RIG.carry2.anchorsPx = { gripN: [560, 1400], gripF: [1040, 1400], boxBottom: [[400, 1460], [1070, 1450]], boxTop: [[390, 1000], [1075, 1000]], floor: [[0, 2900], [1200, 2900]] };
RIG.carry3.anchorsPx = { gripN: [540, 1330], gripF: [980, 1380], boxBottom: [[360, 1410], [1050, 1400]], boxTop: [[360, 950], [1050, 950]], floor: [[0, 2940], [1150, 2940]] };
RIG.carry4.anchorsPx = { gripN: [740, 1320], gripF: [1210, 1340], boxBottom: [[540, 1390], [1230, 1380]], boxTop: [[540, 925], [1230, 925]], floor: [[0, 2980], [1450, 2980]] };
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
