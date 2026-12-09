// Isla (body B) rig per sheet view (B1-b). Joints in head units (y up from the sole, x from the middle of the legs), measured on the
// traced views (trace/isla/<view>.json "limbs": sleeve centre lines 1.9..3.0 H, leg centre lines 0.7..1.5 H, jumper hem 1.49 H, crown 4.28 H).
// Same bone names as rig.mjs; N = near / screen-left limb, F = far / screen-right one. Jumper (hem follows the thighs), collar = rib collar
// (hides every head-swap seam), braids dangle from the head. Head parts = cap, hair, face, ear*, braid* (a look.head donor such as boy K
// replaces all of them). Views: front tq profile back (turnaround), clap, runA runB (back runs: legs and body are the drawing, arms rigged),
// p1..p4 (the four heads: EXPR smile laugh shock scream).
import { BONES, LIMBS as L0, HEAD, TORSO, DANGLE, SKIRT } from "./rig.mjs";
// woolly sleeves and leggings bend over a wider stretch than rig.mjs' default
const LIMBS = { ...L0, legN: ["thighN", "shinN", 0.35], legF: ["thighF", "shinF", 0.35], sleeveN: ["armN", "foreN", 0.2], sleeveF: ["armF", "foreF", 0.2] };
const { capeN, capeF, ...B0 } = BONES;
// hidden limb ends so a bending limb never shows a gap: [part, to joint, width H, dy, cover]
const HID = [["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1], ["legN", "hipN", 0.3, 0.05, 0.2], ["legF", "hipF", 0.3, 0.05, 0.2]];
// tq: the near leg's top row is cut at the hem line (partial row), so its tube starts one row lower (w 0.34 > 0.2 / 0.6)
const HID_TQ = HID.filter((h) => h[0] !== "legN");   // no near-leg tube: it stuck out left of the hem once the near sleeve left the hip
const HP = ["cap", "hair", "ribs", "face"];
const SK = () => SKIRT(1.75, 1.35, 0.5);
const J = (o = {}) => ({ root: [0, 1.7], chest: [0, 2.6], neck: [0, 3.2], head: [0, 3.3], braidN: [-0.3, 3.2], braidF: [0.3, 3.2],
  hipN: [-0.17, 1.7], kneeN: [-0.22, 1.1], ankleN: [-0.24, 0.5], hipF: [0.17, 1.7], kneeF: [0.21, 1.1], ankleF: [0.24, 0.5],
  shoulderN: [-0.4, 2.95], elbowN: [-0.58, 2.35], wristN: [-0.54, 1.85], shoulderF: [0.4, 2.95], elbowF: [0.52, 2.35], wristF: [0.5, 1.85], ...o });
const BR = { braidN: DANGLE("braidN", 3.2, 2.6), braidF: DANGLE("braidF", 3.2, 2.6) };
export const RIG = {
  front: { joints: J(), bones: B0, bind: { ...HEAD([...HP, "earN", "earF"]), ...BR, neck: "neck", ...TORSO(["collar"]), jumper: SK(), ...LIMBS }, hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "jumper", "sleeveN", "sleeveF", "handN", "handF", "neck", "collar", "braidN", "braidF", "cap", "hair", "ribs", "earN", "earF", "face"] },
  tq: { joints: J({ root: [0.1, 1.7], chest: [0.08, 2.6], neck: [0.06, 3.2], head: [0.1, 3.3], braidN: [-0.25, 3.2], braidF: [0.42, 3.2],
      hipN: [-0.1, 1.7], kneeN: [-0.2, 1.1], ankleN: [-0.22, 0.5], hipF: [0.28, 1.7], kneeF: [0.22, 1.1], ankleF: [0.22, 0.5],
      shoulderN: [-0.28, 2.95], elbowN: [-0.37, 2.35], wristN: [-0.33, 1.85], shoulderF: [0.38, 2.95], elbowF: [0.5, 2.35], wristF: [0.53, 1.85] }),
    bones: B0, bind: { ...HEAD([...HP, "ear"]), ...BR, neck: "neck", ...TORSO(["collar"]), jumper: SK(), ...LIMBS }, hidden: HID_TQ,
    order: ["backing", "legF", "bootF", "legN", "bootN", "handF", "sleeveF", "jumper", "handN", "sleeveN", "neck", "collar", "braidF", "braidN", "cap", "hair", "ribs", "ear", "face"] },
  back: { joints: J({ hipN: [-0.18, 1.7], kneeN: [-0.23, 1.1], ankleN: [-0.3, 0.5], hipF: [0.18, 1.7], kneeF: [0.22, 1.1], ankleF: [0.27, 0.5],
      shoulderN: [-0.38, 2.95], elbowN: [-0.52, 2.35], wristN: [-0.52, 1.85], shoulderF: [0.38, 2.95], elbowF: [0.5, 2.35], wristF: [0.5, 1.85] }),
    bones: B0, bind: { ...HEAD(["cap", "hair", "ribs"]), ...BR, neck: "neck", ...TORSO(["collar"]), jumper: SK(), ...LIMBS }, hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "jumper", "sleeveN", "sleeveF", "handN", "handF", "neck", "collar", "braidN", "braidF", "cap", "hair", "ribs"] },
  profile: { joints: J({ shoulderN: [0.01, 2.95], elbowN: [0, 2.35], wristN: [-0.03, 1.85], shoulderF: [0.01, 2.95], elbowF: [0, 2.35], wristF: [-0.03, 1.85],
      hipN: [0.02, 1.7], hipF: [0.02, 1.7], kneeN: [0.02, 1.1], kneeF: [0.02, 1.1], ankleN: [0.03, 0.45], ankleF: [0.03, 0.45], braidN: [-0.2, 3.1], neck: [0.1, 3.2], head: [0.1, 3.3] }),
    bones: B0, alias: { legN: "leg", bootN: "boot", sleeveN: "sleeve", handN: "hand", braidN: "braid" },
    clones: { legF: ["leg", 0], bootF: ["boot", 0], sleeveF: ["sleeve", -0.03], handF: ["hand", -0.03] },
    follow: { armF: "armN", foreF: "foreN", handF: "handN", thighF: "thighN", shinF: "shinN", footF: "footN" },
    bind: { ...HEAD([...HP, "ear"]), braid: DANGLE("braidN", 3.1, 2.5), neck: "neck", ...TORSO(["collar"]), jumper: SK(), ...LIMBS }, hidden: HID,
    order: ["backing", "handF", "sleeveF", "legF", "bootF", "legN", "bootN", "jumper", "neck", "collar", "handN", "sleeveN", "braid", "cap", "hair", "ribs", "ear", "face"] },
};
// key drawings (clap, back runs): joints in x4 crop px read off the sheet (trace/isla/<view>.json origin = between the boots); body and legs are the drawing,
// head turns on the neck, the arms are rigged
const ABONES = { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"],
  armN: ["torso", "shoulderN"], foreN: ["armN", "elbowN"], handN: ["foreN", "wristN"], armF: ["torso", "shoulderF"], foreF: ["armF", "elbowF"], handF: ["foreF", "wristF"],
  braidN: ["head", "braidN"], braidF: ["head", "braidF"] };
const AHID = [["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1]];
const ARMS = { sleeveN: ["armN", "foreN", 0.2], sleeveF: ["armF", "foreF", 0.2], handN: "handN", handF: "handF" };
const KEY = {
  clap: { pts: { root: [300, 690], chest: [330, 520], neck: [320, 300], head: [340, 260], braid: [240, 280],
      shoulderN: [250, 440], elbowN: [330, 530], wristN: [420, 440], shoulderF: [430, 430], elbowF: [500, 520], wristF: [520, 430] },
    order: ["backing", "legN", "bootN", "legF", "bootF", "jumper", "sleeveF", "handF", "neck", "collar", "braid", "cap", "hair", "ribs", "ear", "face", "sleeveN", "handN"], head: true },
  runA: { pts: { root: [400, 600], chest: [390, 480], neck: [400, 340], head: [400, 300], braidN: [230, 290], braidF: [530, 290],
      shoulderN: [215, 440], elbowN: [165, 495], wristN: [120, 545], shoulderF: [520, 430], elbowF: [590, 470], wristF: [640, 430] },
    order: ["backing", "legN", "bootN", "legF", "bootF", "jumper", "sleeveF", "handF", "collar", "braidN", "braidF", "cap", "hair", "ribs", "sleeveN", "handN"] },
  runB: { pts: { root: [380, 600], chest: [370, 480], neck: [380, 340], head: [380, 300], braidN: [190, 290], braidF: [500, 295],
      shoulderN: [230, 400], elbowN: [150, 440], wristN: [100, 520], shoulderF: [480, 420], elbowF: [535, 455], wristF: [600, 430] },
    // 9 Dec fix 5: the plaits go UNDER the collar (the sheet: the collar corner is in front of the plait roots, no black root block on the collar)
    order: ["backing", "legN", "bootN", "legF", "bootF", "jumper", "sleeveF", "handF", "braidN", "braidF", "collar", "cap", "hair", "ribs", "sleeveN", "handN"] },
};
for (const [v, k] of Object.entries(KEY)) {
  const { braidN, braidF, ...pts } = k.pts, bones = Object.fromEntries(Object.entries(ABONES).filter(([n]) => !/^braid/.test(n)));
  RIG[v] = { jointsPx: pts, bones,   // braids ride rigid on the head (their joints are not needed)
    bind: { ...HEAD(k.head ? [...HP, "ear", "braid"] : [...HP, "braidN", "braidF"]), neck: "neck", backing: "torso", collar: "torso", jumper: "torso",
      legN: "pelvis", legF: "pelvis", bootN: "pelvis", bootF: "pelvis", ...ARMS },
    hidden: AHID, order: k.order };
}
// close-ups (the sheet's four heads, origin = chin, crown ~ 1): smile, laugh, shock, scream
const CLOSE = { joints: { root: [0, -0.8], chest: [0, -0.45], neck: [0, -0.12], head: [0, 0.08], braidN: [-0.3, 0.05], braidF: [0.3, 0.05] },
  bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"], braidN: ["head", "braidN"], braidF: ["head", "braidF"] },
  bind: { ...HEAD([...HP, "ear"]), braidN: DANGLE("braidN", 0.0, -0.5), braidF: DANGLE("braidF", 0.0, -0.5), neck: "neck", backing: "torso", collar: "torso", jumper: "torso" }, hidden: [],
  order: ["backing", "jumper", "neck", "collar", "braidN", "braidF", "cap", "hair", "ribs", "ear", "face"] };
// shock / scream also ride on a body (look.head = { actor: drawIsla, views: { tq: "p3" } }): their head pivot sits at the neck's centre at the jaw (x -0.13)
// so the head lands centred on the body's neck, as boy K's heads do
for (const p of ["p1", "p2"]) RIG[p] = CLOSE;
for (const p of ["p3", "p4"]) RIG[p] = { ...CLOSE, joints: { ...CLOSE.joints, head: [-0.13, 0.08] } };
export const EXPR = { smile: "p1", laugh: "p2", shock: "p3", scream: "p4" };
