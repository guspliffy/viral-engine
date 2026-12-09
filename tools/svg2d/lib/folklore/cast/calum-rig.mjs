// Calum's rig per sheet view (C1 sheet, 8 Dec... 9 Dec 2026). jointsPx are x4 crop px of trace/calum-seeds.json (rough, read off the grids;
// the director's pose review must tune them). Same bone names as rig.mjs. N = screen-left limb, F = screen-right. Only the four turnaround
// views are traced so far (front, tq, profile, back); sit / clutch / jump / four heads: seeds still to be written (see report).
import { BONES, LIMBS as L0, HEAD, TORSO } from "./rig.mjs";
const LIMBS = { ...L0, legN: ["thighN", "shinN", 0.3], legF: ["thighF", "shinF", 0.3], sleeveN: ["armN", "foreN", 0.22], sleeveF: ["armF", "foreF", 0.22] };
const { braidN, braidF, capeN, capeF, ...B0 } = BONES;
const HEADP = ["hat", "hair", "face"];
const J = (o) => ({ root: [360, 1090], chest: [360, 640], neck: [360, 450], head: [360, 330],
  hipN: [265, 1110], kneeN: [250, 1250], ankleN: [245, 1380], hipF: [455, 1110], kneeF: [470, 1250], ankleF: [470, 1380],
  shoulderN: [215, 560], elbowN: [150, 800], wristN: [150, 1010], shoulderF: [505, 560], elbowF: [570, 800], wristF: [570, 1010], ...o });
export const RIG = {
  front: { jointsPx: J({}), bones: B0, bind: { ...HEAD([...HEADP, "earN", "earF"]), neck: "neck", ...TORSO(["collar", "coat"]), ...LIMBS }, hidden: [],
    order: ["backing", "legN", "legF", "bootN", "bootF", "coat", "sleeveN", "sleeveF", "neck", "collar", "earN", "earF", "face", "hair", "hat"] },
  tq: { jointsPx: J({ root: [330, 1090], chest: [350, 640], neck: [360, 450], head: [330, 330], hipN: [235, 1110], hipF: [400, 1110], kneeN: [230, 1250], kneeF: [400, 1250], ankleN: [235, 1380], ankleF: [420, 1380], shoulderN: [215, 560], shoulderF: [470, 560], elbowN: [150, 800], elbowF: [540, 800], wristN: [150, 1010], wristF: [540, 1010] }),
    bones: B0, bind: { ...HEAD([...HEADP, "ear", "earF"]), neck: "neck", ...TORSO(["collar", "coat"]), ...LIMBS }, hidden: [],
    order: ["backing", "legF", "bootF", "legN", "bootN", "sleeveF", "coat", "sleeveN", "neck", "collar", "ear", "earF", "face", "hair", "hat"] },
  back: { jointsPx: J({}), bones: B0, bind: { ...HEAD([...HEADP, "earN", "earF"]), ...TORSO(["collar", "coat"]), ...LIMBS }, hidden: [],
    order: ["backing", "legN", "legF", "bootN", "bootF", "coat", "sleeveN", "sleeveF", "collar", "earN", "earF", "hat"] },
  profile: { jointsPx: J({ root: [330, 1090], hipN: [330, 1110], kneeN: [330, 1250], ankleN: [320, 1380], hipF: [330, 1110], kneeF: [330, 1250], ankleF: [320, 1380],
      shoulderN: [250, 560], elbowN: [250, 800], wristN: [250, 1010], shoulderF: [250, 560], elbowF: [250, 800], wristF: [250, 1010], head: [300, 330], neck: [300, 450], chest: [300, 640] }),
    bones: B0, alias: { legN: "leg", bootN: "boot", sleeveN: "sleeve" }, clones: { legF: ["leg", 0], bootF: ["boot", 0] },
    follow: { armF: "armN", foreF: "foreN", thighF: "thighN", shinF: "shinN", footF: "footN" },
    bind: { ...HEAD([...HEADP, "ear"]), ...TORSO(["collar", "coat"]), ...LIMBS }, hidden: [],
    order: ["backing", "legF", "bootF", "legN", "bootN", "coat", "collar", "sleeveN", "ear", "face", "hair", "hat"] },
};
export const EXPR = {};
