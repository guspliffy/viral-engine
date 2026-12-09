// Isla (body B) rig per sheet view (B1-b). UNTESTED DRAFT: joints in head units from trace/isla/<view>.json "limbs" (front: hem 1.49, legs 0.7..1.5,
// crown 4.28). Same bone names as rig.mjs. Parts: cap, hair, face, ear(N/F), braidN/F (dangle from head), neck, collar (rib), jumper, sleeve*, hand*, leg*, boot*.
// Head parts = cap, hair, face, ear*, braid* (a look.head donor such as boy K replaces all of them).
import { BONES, LIMBS as L0, HEAD, TORSO, DANGLE, SKIRT } from "./rig.mjs";
const LIMBS = { ...L0, legN: ["thighN", "shinN", 0.4], legF: ["thighF", "shinF", 0.4], sleeveN: ["armN", "foreN", 0.2], sleeveF: ["armF", "foreF", 0.2] };
const { capeN, capeF, ...B0 } = BONES;
const HID = [["sleeveN", "shoulderN", 0.3, -0.1], ["sleeveF", "shoulderF", 0.3, -0.1], ["legN", "hipN", 0.4, 0.05, 0.2], ["legF", "hipF", 0.4, 0.05, 0.2]];
const J = (s = 1) => ({ root: [0, 1.6], chest: [0, 2.6], neck: [0, 3.3], head: [0, 3.4], braidN: [-0.3, 3.3], braidF: [0.3, 3.3],
  hipN: [-0.22, 1.6], kneeN: [-0.23, 0.85], ankleN: [-0.24, 0.4], hipF: [0.22, 1.6], kneeF: [0.22, 0.85], ankleF: [0.24, 0.4],
  shoulderN: [-0.45, 3.0], elbowN: [-0.56, 2.3], wristN: [-0.55, 1.75], shoulderF: [0.45, 3.0], elbowF: [0.52, 2.3], wristF: [0.55, 1.75] });
const HP = ["cap", "hair", "face"];
const BR = { braidN: DANGLE("braidN", 3.3, 2.7), braidF: DANGLE("braidF", 3.3, 2.7) };
export const RIG = {
  front: { joints: J(), bones: B0, bind: { ...HEAD([...HP, "earN", "earF"]), ...BR, neck: "neck", ...TORSO(["collar"]), jumper: SKIRT(1.6, 1.2, 0.5), ...LIMBS }, hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "jumper", "sleeveN", "sleeveF", "handN", "handF", "neck", "collar", "braidN", "braidF", "cap", "hair", "earN", "earF", "face"] },
  tq: { joints: { ...J(), head: [0.1, 3.4], neck: [0.05, 3.3] }, bones: B0, bind: { ...HEAD([...HP, "ear"]), ...BR, neck: "neck", ...TORSO(["collar"]), jumper: SKIRT(1.6, 1.2, 0.5), ...LIMBS }, hidden: HID,
    order: ["backing", "legF", "bootF", "legN", "bootN", "handF", "sleeveF", "jumper", "handN", "sleeveN", "neck", "collar", "braidF", "braidN", "cap", "hair", "ear", "face"] },
  back: { joints: J(), bones: B0, bind: { ...HEAD(["cap", "hair"]), ...BR, neck: "neck", ...TORSO(["collar"]), jumper: SKIRT(1.6, 1.2, 0.5), ...LIMBS }, hidden: HID,
    order: ["backing", "legN", "legF", "bootN", "bootF", "jumper", "sleeveN", "sleeveF", "handN", "handF", "neck", "collar", "braidN", "braidF", "cap", "hair"] },
  profile: { joints: { ...J(), shoulderN: [0, 3.0], elbowN: [0.05, 2.3], wristN: [0.1, 1.75], shoulderF: [0, 3.0], elbowF: [0.05, 2.3], wristF: [0.1, 1.75], hipN: [0, 1.6], hipF: [0, 1.6], kneeN: [0, 0.85], kneeF: [0, 0.85], ankleN: [0, 0.4], ankleF: [0, 0.4] },
    bones: B0, alias: { legN: "leg", bootN: "boot", sleeveN: "sleeve", handN: "hand", braidN: "braid" },
    clones: { legF: ["leg", 0], bootF: ["boot", 0], sleeveF: ["sleeve", -0.03], handF: ["hand", -0.03] },
    follow: { armF: "armN", foreF: "foreN", handF: "handN", thighF: "thighN", shinF: "shinN", footF: "footN" },
    bind: { ...HEAD([...HP, "ear"]), braid: DANGLE("braidN", 3.3, 2.7), neck: "neck", ...TORSO(["collar"]), jumper: SKIRT(1.6, 1.2, 0.5), ...LIMBS }, hidden: HID,
    order: ["backing", "handF", "sleeveF", "legF", "bootF", "legN", "bootN", "jumper", "neck", "collar", "handN", "sleeveN", "braid", "cap", "hair", "ear", "face"] },
};
// close-ups (the sheet's four heads, origin = chin, crown ~ 1): smile, laugh, shock, scream
const CLOSE = { joints: { root: [0, -0.8], chest: [0, -0.45], neck: [0, -0.12], head: [0, 0.08], braidN: [-0.3, 0.05], braidF: [0.3, 0.05] },
  bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"], braidN: ["head", "braidN"], braidF: ["head", "braidF"] },
  bind: { ...HEAD([...HP, "ear"]), braidN: DANGLE("braidN", 0.0, -0.5), braidF: DANGLE("braidF", 0.0, -0.5), neck: "neck", backing: "torso", collar: "torso", jumper: "torso" }, hidden: [],
  order: ["backing", "jumper", "neck", "collar", "braidN", "braidF", "cap", "hair", "ear", "face"] };
for (const p of ["p1", "p2", "p3", "p4"]) RIG[p] = CLOSE;
export const EXPR = { smile: "p1", laugh: "p2", shock: "p3", scream: "p4" };
