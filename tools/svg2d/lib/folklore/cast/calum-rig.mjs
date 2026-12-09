// Calum's rig per sheet view (C1 sheet, 9 Dec 2026). Joints are in head units (y up from the sole, x from the middle of his boots), MEASURED
// from the traced part outlines (trace/calum/<view>.json.gz "limbs" rows = centre x / width of each part per 0.1 H), not by eye:
//   shoulder = the sleeve's centre-line (least-squares fit of its rows between top - 0.35 and cuff + 0.15) at sleeve top - 0.2 (the cap);
//   wrist    = the same line at cuff bottom + 0.38 (design: the cuff hangs 0.18 H past the fingertips, the mitten is ~0.2 H); elbow = their middle;
//   hip      = the breeches' centre x at y 1.25 (the coat hides the hip; 1.25 keeps thigh / shin at 1.1, inside the gate's 0.75-1.35);
//   knee     = where the breeches end and the sock begins (y 0.75, the rows of legN narrow from 0.35 to 0.21 there);
//   ankle    = the boot shaft's centre (rows 0.4) at y 0.3 (the foot starts widening below it);
//   neck / head = the neck part's bbox (neck base y 2.58, head pivot at the chin y 2.78); chest 1.95 (waist), root 1.3 (hips).
// Same bone names as rig.mjs. N = screen-left limb, F = screen-right. Calum has no hand parts in the standing views: the cuffs cover them.
// Key drawings (sit, clutch, jump and the close-up heads) are picked up by name when their trace/calum/<view>.json.gz exists: calum.mjs wraps RIG in a
// Proxy that builds a static key rig (head + neck + torso, no limbs rigged) from the trace itself (keyRig below).
import { existsSync } from "node:fs";
import { BONES, LIMBS as L0, HEAD, TORSO, SKIRT } from "./rig.mjs";
import { loadTraced } from "./traced.mjs";
// coat sleeves and breeches bend over a wide stretch (rig.mjs default 0.09 kinks them at the elbow / knee); the sock part of the leg is short, so r stays small
const LIMBS = { ...L0, legN: ["thighN", "shinN", 0.2], legF: ["thighF", "shinF", 0.2], sleeveN: ["armN", "foreN", 0.25], sleeveF: ["armF", "foreF", 0.25] };
const { braidN, braidF, capeN, capeF, ...B0 } = BONES;
const HEADP = ["hat", "hair", "face"];
// the coat hem (knee length) follows the thighs a little when he strides or sits
const SK = () => SKIRT(1.6, 1.1, 0.4);
// hidden leg tops: a breeches-coloured tube from the part's top row up to the hip, under the coat
const HID = [["legN", "hipN", 0.22, 0.0], ["legF", "hipF", 0.22, 0.0]];
const J = (o) => ({ root: [0, 1.3], chest: [0, 1.95], neck: [0.01, 2.58], head: [0.01, 2.78], ...o });
const BASE = { bones: B0, hidden: HID };
export const RIG = {
  front: { ...BASE,
    joints: J({ hipN: [-0.2, 1.25], kneeN: [-0.21, 0.75], ankleN: [-0.22, 0.3], hipF: [0.2, 1.25], kneeF: [0.21, 0.75], ankleF: [0.22, 0.3],
      shoulderN: [-0.44, 2.3], elbowN: [-0.5, 1.84], wristN: [-0.56, 1.38], shoulderF: [0.43, 2.4], elbowF: [0.52, 1.94], wristF: [0.61, 1.48] }),
    bind: { ...HEAD([...HEADP, "earN", "earF"]), neck: "torso", ...TORSO(["collar"]), coat: SK(), ...LIMBS },
    order: ["backing", "legN", "legF", "bootN", "bootF", "coat", "sleeveN", "sleeveF", "neck", "collar", "earN", "earF", "face", "hair", "hat"] },
  tq: { ...BASE,
    joints: J({ root: [0.12, 1.3], chest: [0.12, 1.95], neck: [0.11, 2.58], head: [0.11, 2.78],
      hipN: [-0.19, 1.25], kneeN: [-0.21, 0.75], ankleN: [-0.24, 0.3], hipF: [0.2, 1.25], kneeF: [0.18, 0.75], ankleF: [0.19, 0.3],
      shoulderN: [-0.3, 2.3], elbowN: [-0.35, 1.84], wristN: [-0.41, 1.38], shoulderF: [0.51, 2.2], elbowF: [0.56, 1.79], wristF: [0.61, 1.38] }),
    bind: { ...HEAD([...HEADP, "ear", "earF"]), neck: "torso", ...TORSO(["collar"]), coat: SK(), ...LIMBS },
    order: ["backing", "legF", "bootF", "legN", "bootN", "sleeveF", "coat", "sleeveN", "neck", "collar", "ear", "earF", "face", "hair", "hat"] },
  back: { ...BASE,
    joints: J({ root: [0, 1.3], chest: [0, 1.95], neck: [0, 2.6], head: [0, 2.78],
      hipN: [-0.21, 1.25], kneeN: [-0.21, 0.75], ankleN: [-0.23, 0.3], hipF: [0.21, 1.25], kneeF: [0.21, 0.75], ankleF: [0.23, 0.3],
      shoulderN: [-0.48, 2.3], elbowN: [-0.55, 1.84], wristN: [-0.62, 1.38], shoulderF: [0.49, 2.3], elbowF: [0.56, 1.84], wristF: [0.62, 1.38] }),
    bind: { ...HEAD([...HEADP, "earN", "earF"]), ...TORSO(["collar"]), coat: SK(), ...LIMBS },
    order: ["backing", "legN", "legF", "bootN", "bootF", "coat", "sleeveN", "sleeveF", "collar", "earN", "earF", "hat"] },
  // profile faces screen-right. The sheet draws one arm and one leg: the far limbs are clones of the near ones (a little darker) and follow them
  profile: { ...BASE,
    joints: J({ root: [0.02, 1.3], chest: [0.02, 1.95], neck: [0.02, 2.58], head: [-0.02, 2.78],
      hipN: [0, 1.25], kneeN: [-0.01, 0.75], ankleN: [-0.02, 0.3], hipF: [0, 1.25], kneeF: [-0.01, 0.75], ankleF: [-0.02, 0.3],
      shoulderN: [0.07, 2.2], elbowN: [0.05, 1.84], wristN: [0.03, 1.48], shoulderF: [0.07, 2.2], elbowF: [0.05, 1.84], wristF: [0.03, 1.48] }),
    alias: { legN: "leg", bootN: "boot", sleeveN: "sleeve" }, clones: { legF: ["leg", 0], bootF: ["boot", 0] },
    follow: { armF: "armN", foreF: "foreN", thighF: "thighN", shinF: "shinN", footF: "footN" },
    bind: { ...HEAD([...HEADP, "ear"]), ...TORSO(["collar"]), coat: SK(), ...LIMBS },
    order: ["legF", "bootF", "legN", "bootN", "backing", "coat", "collar", "sleeveN", "ear", "face", "hair", "hat"] },
};
export const EXPR = { eager: "p1", shout: "p2", strain: "p3", fear: "p4" };   // C1's four close-up heads, in the sheet's row order (expr names: POSES.md shot 16 / 29 / 31 / 33 moods)

// ---- key drawings, built from the trace itself --------------------------------------------------------------------------------------------------
const bb = (P) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of P.paths) for (const c of p.d) for (let i = 1; i < c.length; i += 2) { x0 = Math.min(x0, c[i]); x1 = Math.max(x1, c[i]); y0 = Math.min(y0, c[i + 1]); y1 = Math.max(y1, c[i + 1]); } return [x0, x1, y0, y1]; };
const HEADRE = /^(hat|hair|face|ear|brow|tuft|bonnet)/;
// a static key drawing: the body is the drawing (rigid on the torso, hem and legs included), the head turns and nods on the neck.
// Pivots from the parts: head = under the face, neck = a little lower, chest / root = down the collar / coat.
export function keyRig(dir, v) {
  const T = loadTraced(dir, v), P = T.parts, face = P.face ? bb(P.face) : [-0.4, 0.4, 0.2, 1], fx = (face[0] + face[1]) / 2;
  const col = P.collar ? bb(P.collar) : [fx, fx, face[2] - 0.4, face[2]], body = P.coat ? bb(P.coat) : col;
  const J2 = { head: [fx, face[2] + 0.08], neck: [fx, face[2] - 0.08], chest: [fx, (col[2] + body[3]) / 2 - 0.1], root: [fx, (body[2] + body[3]) / 2] };
  const names = Object.keys(P), bind = Object.fromEntries(names.map((n) => [n, HEADRE.test(n) ? "head" : "torso"]));
  return { joints: J2, bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"] }, bind, hidden: [],
    order: (T.order ?? names).filter((n) => P[n]), keyDrawing: true };
}

// close-up head (p1..p4: head + shoulders, origin = the chin, crown = 1 H up): the key rig, but the neck part rides the neck bone so a nod / turn keeps the
// neck under the chin; collar and coat stay with the shoulders.
export function closeRig(dir, v) { const r = keyRig(dir, v); r.bind = { ...r.bind, neck: "neck" }; r.keyDrawing = false; return r; }
