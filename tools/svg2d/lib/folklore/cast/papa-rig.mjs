// Papa's rig per sheet view: joints (head units, y up from the sole, x from the middle of his legs; key drawings in x4 crop px
// "jointsPx") read off the traced sheet (trace/papa/<view>.json "limbs"), bones, and which bone moves each traced part.
// Same bone names as Resi's and Mama's rigs (rig.mjs): N = the near / screen-left limb, F = the far / screen-right one.
// Papa has trousers (legN / legF) over boots and a cardigan ("coat") whose hem follows the thighs; beard, hair, ears and face
// ride on the head (the beard is its own part, drawn over the face: the mouth under the mustache stays hidden).
// The cardigan opens on a cream shirt (collar) and a bit of skin (neck). Hands are gloved: part "hand*".
import { BONES, LIMBS as L0, HEAD, TORSO, SKIRT } from "./rig.mjs";
// baggy trousers and full sleeves bend over a wide stretch of the limb (rig.mjs default 0.09 kinks them at the knee / elbow)
const LIMBS = { ...L0, legN: ["thighN", "shinN", 0.5], legF: ["thighF", "shinF", 0.5], sleeveN: ["armN", "foreN", 0.22], sleeveF: ["armF", "foreF", 0.22] };
const { braidN, braidF, capeN, capeF, ...B0 } = BONES;
const SK = () => SKIRT(2.75, 2.3, 0.5);
// hidden limb ends, so a bending limb never shows a gap: [part, to joint, width H, dy, cover]; leg tops sit under the cardigan hem
const HID = [["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1], ["legN", "hipN", 0.6, 0.05, 0.25], ["legF", "hipF", 0.6, 0.05, 0.25], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]];
const HEADP = ["hair", "face", "beard"];
const FRONT_J = {
  root: [0, 2.55], chest: [0, 3.4], neck: [0, 3.95], head: [0, 4.15],
  hipN: [-0.33, 2.62], kneeN: [-0.35, 1.46], ankleN: [-0.35, 0.3],
  hipF: [0.33, 2.62], kneeF: [0.35, 1.46], ankleF: [0.35, 0.3],
  shoulderN: [-0.72, 3.85], elbowN: [-0.88, 3.12], wristN: [-0.87, 2.4],
  shoulderF: [0.72, 3.85], elbowF: [0.9, 3.12], wristF: [0.87, 2.4],
};
// look.colors.coat also recolours the sleeves (one cardigan)
const CG = { coat: ["sleeve"] };
export const RIG = {
  front: {
    joints: FRONT_J, bones: B0,
    bind: { ...HEAD([...HEADP, "earN", "earF"]), neck: "neck", ...TORSO(["collar"]), coat: SK(), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "coat", "handN", "handF", "sleeveN", "sleeveF", "neck", "collar", "hair", "earN", "earF", "face", "beard"], mouthOn: "beard", colorGroups: CG,
  },
  tq: {
    joints: {
      root: [0.14, 2.55], chest: [0.12, 3.4], neck: [0.12, 3.95], head: [0.2, 4.15],
      hipN: [-0.2, 2.62], kneeN: [-0.24, 1.46], ankleN: [-0.31, 0.3],
      hipF: [0.48, 2.62], kneeF: [0.4, 1.46], ankleF: [0.35, 0.3],
      shoulderN: [-0.58, 3.85], elbowN: [-0.67, 3.12], wristN: [-0.6, 2.4],
      shoulderF: [0.74, 3.85], elbowF: [0.83, 3.1], wristF: [0.82, 2.4],
    },
    bones: B0,
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(["collar"]), coat: SK(), ...LIMBS, handSh: "handN" },
    hidden: HID.map((h) => (h[0] === "legN" && h[1] === "hipN" ? ["legN", "hipN", 0.9, 0.05, 0.25] : h)),
    order: ["backing", "legF", "bootF", "legN", "bootN", "handF", "sleeveF", "coat", "handSh", "handN", "sleeveN", "neck", "collar", "hair", "ear", "face", "beard"], mouthOn: "beard", colorGroups: CG,
  },
  back: {
    joints: { ...FRONT_J, hipN: [-0.35, 2.62], kneeN: [-0.36, 1.46], ankleN: [-0.37, 0.3], hipF: [0.35, 2.62], kneeF: [0.36, 1.46], ankleF: [0.37, 0.3],
      shoulderN: [-0.78, 3.85], elbowN: [-0.91, 3.12], wristN: [-0.89, 2.4], shoulderF: [0.78, 3.85], elbowF: [0.9, 3.12], wristF: [0.88, 2.4] },
    bones: B0,
    bind: { hair: "head", face: "head", ...TORSO(["collar"]), coat: SK(), ...LIMBS },
    hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "coat", "handN", "handF", "sleeveN", "sleeveF", "collar", "hair", "face"],
  },
  profile: {
    joints: {
      root: [0.02, 2.55], chest: [0.0, 3.4], neck: [0.1, 3.95], head: [0.1, 4.15],
      hipN: [0.05, 2.62], kneeN: [0.0, 1.46], ankleN: [-0.03, 0.3],
      hipF: [0.05, 2.62], kneeF: [0.0, 1.46], ankleF: [-0.03, 0.3],
      shoulderN: [-0.09, 3.85], elbowN: [-0.13, 3.1], wristN: [0.015, 2.4],
      shoulderF: [-0.09, 3.85], elbowF: [-0.13, 3.1], wristF: [0.015, 2.4],
    },
    bones: B0,
    // the sheet's one arm / leg = the near limbs; far limbs are clones (src part, x shift H) drawn behind, a little darker
    alias: { legN: "leg", bootN: "boot", sleeveN: "sleeve", handN: "hand" },
    clones: { legF: ["leg", 0], bootF: ["boot", 0], sleeveF: ["sleeve", -0.03], handF: ["hand", -0.03] },
    follow: { armF: "armN", foreF: "foreN", handF: "handN", thighF: "thighN", shinF: "shinN", footF: "footN" },
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(["collar"]), coat: SK(), ...LIMBS, handSh: "handN" },
    hidden: [["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1], ["legN", "hipN", 1.0, 0.05, 0.25], ["legF", "hipF", 1.0, 0.05, 0.25], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]],
    order: ["backing", "handF", "sleeveF", "legF", "bootF", "legN", "bootN", "coat", "neck", "collar", "handSh", "handN", "sleeveN", "hair", "ear", "face", "beard"], mouthOn: "beard", colorGroups: CG,
  },
  // key drawings from the sheet's action row, traced like the turnaround; joints in x4 crop px read off the sheet
  walk: {
    jointsPx: {
      root: [350, 520], chest: [380, 420], neck: [385, 255], head: [392, 215],
      hipN: [310, 495], kneeN: [215, 725], ankleN: [130, 960], hipF: [400, 490], kneeF: [475, 725], ankleF: [550, 965],
      shoulderN: [325, 315], elbowN: [225, 410], wristN: [150, 525], shoulderF: [440, 290], elbowF: [520, 385], wristF: [575, 480],
      heelN: [40, 985], toeN: [200, 1045], heelF: [525, 1050], toeF: [690, 950],
    },
    bones: B0,
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(["collar"]), coat: SKIRT(2.55, 2.2, 0.5), ...LIMBS },
    hidden: [["legN", "hipN", 0.6, 0.1, 0.45], ["legF", "hipF", 0.6, 0.1, 0.45], ["legN", "ankleN", 0.36, 0.0], ["legF", "ankleF", 0.36, 0.0], ["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1]],
    order: ["backing", "legN", "bootN", "legF", "bootF", "handF", "sleeveF", "coat", "handN", "sleeveN", "neck", "collar", "hair", "ear", "face", "beard"], mouthOn: "beard", colorGroups: CG, outline: ["sleeveF", "handF"], tubesUnder: ["sleeveN", "sleeveF"],
  },
  kneel: {
    jointsPx: { root: [280, 740], chest: [330, 560], neck: [420, 380], head: [430, 330] },
    bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"] },
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(["collar", "coat", "sleeveN", "sleeveF", "handN", "handF"]), legN: "pelvis", legF: "pelvis", bootN: "pelvis", bootF: "pelvis" },
    hidden: [],
    order: ["backing", "legN", "bootN", "legF", "bootF", "coat", "handF", "sleeveF", "handN", "sleeveN", "neck", "collar", "hair", "ear", "face", "beard"], mouthOn: "beard", colorGroups: CG,
  },
  box: {
    jointsPx: { root: [330, 600], chest: [330, 420], neck: [340, 225], head: [342, 190] },
    bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"] },
    bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", ...TORSO(["collar", "coat", "sleeveN", "sleeveF", "handN", "handF", "box"]), legN: "pelvis", legF: "pelvis", bootN: "pelvis", bootF: "pelvis" },
    hidden: [],
    order: ["backing", "legN", "bootN", "legF", "bootF", "coat", "sleeveF", "box", "handN", "handF", "sleeveN", "neck", "collar", "hair", "ear", "face", "beard"], mouthOn: "beard", colorGroups: CG,
  },
};
// The walk cycle's four drawings (trace/papa-walk-seeds.json, traced from papa-walk-panel.png): contact, down, passing, up, all 3/4 to the
// right. Limited animation: the legs, coat and head are the drawings themselves (rigid on the pelvis); only the arms are rigged (they
// counter-swing over the cycle, see walkPose in papa.mjs) and the head turns on the neck. Joints in x4 panel-crop px.
const WA = { // per drawing: root, chest, neck, head, shoulders / wrists (elbow = the middle of the sleeve)
  walkA: { root: [800, 1280], chest: [800, 840], neck: [800, 500], head: [850, 380], shoulderN: [540, 650], wristN: [300, 1210], shoulderF: [840, 690], wristF: [1280, 1090] },
  walkB: { root: [740, 1300], chest: [740, 840], neck: [700, 520], head: [790, 400], shoulderN: [500, 660], wristN: [220, 1210], shoulderF: [780, 700], wristF: [1150, 1100] },
  walkC: { root: [700, 1280], chest: [700, 860], neck: [600, 500], head: [740, 380], shoulderN: [500, 660], wristN: [200, 1180], shoulderF: [790, 710], wristF: [1190, 1090] },
  walkD: { root: [700, 1280], chest: [700, 860], neck: [670, 500], head: [770, 390], shoulderN: [500, 660], wristN: [160, 1180], shoulderF: [790, 720], wristF: [1180, 980] },
};
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
const WBONES = { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"],
  armN: ["torso", "shoulderN"], foreN: ["armN", "elbowN"], handN: ["foreN", "wristN"], armF: ["torso", "shoulderF"], foreF: ["armF", "elbowF"], handF: ["foreF", "wristF"] };
const WHID = [["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1], ["handN", "wristN", 0.2, 0.1], ["handF", "wristF", 0.2, 0.1]];
const WORD = {  // no backing hull: it showed as a stub past the coat when the far arm swings

  walkA: ["legN", "bootN", "legF", "bootF", "handF", "sleeveF", "coat", "handN", "sleeveN", "neck", "collar", "hair", "ear", "face", "beard"],
  walkB: ["legN", "bootN", "legF", "bootF", "handF", "sleeveF", "coat", "handN", "sleeveN", "neck", "collar", "hair", "ear", "face", "beard"],
  walkC: ["bootN", "legF", "bootF", "legN", "handF", "sleeveF", "coat", "handN", "sleeveN", "neck", "collar", "hair", "ear", "face", "beard"],
  walkD: ["legN", "bootN", "legF", "bootF", "handF", "sleeveF", "coat", "handN", "sleeveN", "neck", "collar", "hair", "ear", "face", "beard"],
};
for (const [v, j] of Object.entries(WA)) RIG[v] = {
  jointsPx: { ...j, elbowN: mid(j.shoulderN, j.wristN), elbowF: mid(j.shoulderF, j.wristF) }, bones: WBONES,
  bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", collar: "torso", coat: "torso", legN: "pelvis", legF: "pelvis", bootN: "pelvis", bootF: "pelvis",
    sleeveN: ["armN", "foreN", 0.22], sleeveF: ["armF", "foreF", 0.22], handN: "handN", handF: "handF" },
  hidden: WHID, order: WORD[v], mouthOn: "beard", colorGroups: CG, outline: ["sleeveF", "handF"], tubesUnder: ["sleeveN", "sleeveF"],
};
// close-ups (the sheet's four expression heads; origin = the beard's tip, y up, crown = 1): the head turns and nods on the neck,
// the cardigan and shirt stay with the shoulders
const CLOSE = {
  joints: { root: [-0.22, -0.8], chest: [-0.22, -0.45], neck: [-0.22, -0.12], head: [-0.22, 0.08] },
  bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"] },
  bind: { ...HEAD([...HEADP, "ear"]), neck: "neck", backing: "torso", collar: "torso", coat: "torso" },
  hidden: [],
  order: ["backing", "coat", "neck", "collar", "hair", "ear", "face", "beard"], mouthOn: "beard", colorGroups: CG,
};
for (const p of ["p1", "p2", "p3", "p4"]) RIG[p] = CLOSE;
// expressions = the sheet's close-up heads, in the sheet's order
export const EXPR = { smile: "p1", content: "p2", worried: "p3", surprised: "p4" };
