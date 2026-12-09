// Resi's rig per sheet view: joints (head units, y up from the sole, x from the middle of her legs) measured on the
// traced sheet (trace/resi/<view>.json "limbs"), bones, and which bone moves each traced part.
// Bone names are the same in every view: N = the near / screen-left limb, F = the far / screen-right one. The profile
// sheet draws one arm and one leg, so its far limbs are clones of the near ones, drawn behind and a little darker.
const BONES = {
  pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"],
  thighN: ["pelvis", "hipN"], shinN: ["thighN", "kneeN"], footN: ["shinN", "ankleN"],
  thighF: ["pelvis", "hipF"], shinF: ["thighF", "kneeF"], footF: ["shinF", "ankleF"],
  armN: ["torso", "shoulderN"], foreN: ["armN", "elbowN"], handN: ["foreN", "wristN"],
  armF: ["torso", "shoulderF"], foreF: ["armF", "elbowF"], handF: ["foreF", "wristF"],
  braidN: ["head", "braidN"], braidF: ["head", "braidF"], capeN: ["torso", "capeN"], capeF: ["torso", "capeF"],
};
// hanging and draped parts: braids swing from the nape, the cape flutters from the shoulders, the tunic hem follows
// the thighs (sitting, striding); y0 = where the part stops following its parent, y1 = where it fully follows its bone
const DANGLE = (b, y0, y1, pa = "head") => ({ dangle: [pa, b], y0, y1 });
const SKIRT = (y0 = 2.0, y1 = 1.62, k = 0.6) => ({ skirt: ["torso", "thighN", "thighF"], y0, y1, k });
const LIMBS = {
  sleeveN: ["armN", "foreN"], sleeveF: ["armF", "foreF"], handN: "handN", handF: "handF",
  legN: ["thighN", "shinN"], legF: ["thighF", "shinF"], bootN: "footN", bootF: "footF",
};
const HEAD = (parts) => Object.fromEntries(parts.map((p) => [p, "head"]));
const TORSO = (parts) => Object.fromEntries(["backing", ...parts].map((p) => [p, "torso"]));
const mirror = (j) => Object.fromEntries(Object.entries(j).map(([k, [x, y]]) => [k.endsWith("N") ? k.slice(0, -1) + "F" : k.endsWith("F") ? k.slice(0, -1) + "N" : k, [-x, y]]));
const FRONT_J = {
  root: [0, 1.95], chest: [0, 2.9], neck: [0, 3.6], head: [0, 3.76],
  hipN: [-0.2, 1.95], kneeN: [-0.232, 1.12], ankleN: [-0.235, 0.45],
  hipF: [0.2, 1.95], kneeF: [0.232, 1.12], ankleF: [0.235, 0.45],
  shoulderN: [-0.47, 3.28], elbowN: [-0.6, 2.7], wristN: [-0.647, 2.12],
  shoulderF: [0.46, 3.28], elbowF: [0.59, 2.7], wristF: [0.64, 2.12],
  braidN: [-0.33, 3.7], braidF: [0.33, 3.7], capeN: [-0.3, 3.45], capeF: [0.3, 3.45],
};
export const RIG = {
  tq: {
    joints: {
      root: [0.03, 1.95], chest: [0.03, 2.9], neck: [0.03, 3.68], head: [0.08, 3.8],
      hipN: [-0.17, 1.95], kneeN: [-0.235, 1.12], ankleN: [-0.265, 0.45],
      hipF: [0.235, 1.95], kneeF: [0.185, 1.12], ankleF: [0.175, 0.45],
      shoulderN: [-0.40, 3.30], elbowN: [-0.465, 2.72], wristN: [-0.50, 2.20],
      shoulderF: [0.47, 3.30], elbowF: [0.53, 2.72], wristF: [0.60, 2.20],
      braidN: [-0.25, 3.72], braidF: [0.40, 3.68], capeN: [-0.15, 3.5], capeF: [0.35, 3.5],
    },
    bones: BONES,
    bind: { ...HEAD(["hair", "face", "ear"]), braidN: DANGLE("braidN", 3.6, 2.9), braidF: DANGLE("braidF", 3.6, 2.9), neck: "neck",
      ...TORSO(["collar", "brooch"]), capeN: DANGLE("capeN", 3.45, 2.75, "torso"), capeF: DANGLE("capeF", 3.45, 2.75, "torso"), tunic: SKIRT(), ...LIMBS },
    // hidden limb ends, so a bending limb never shows a gap: [part, to joint, width H]; a joint above the part = its top
    // (under the cape / tunic), below = its bottom (inside the boot); a hand's top reaches into the cuff
    hidden: [["sleeveN", "shoulderN", 0.27], ["sleeveF", "shoulderF", 0.2], ["legN", "hipN", 0.34], ["legF", "hipF", 0.34], ["legN", "ankleN", 0.26, -0.06], ["legF", "ankleF", 0.26, -0.06], ["handN", "wristN", 0.17, 0.1], ["handF", "wristF", 0.17, 0.1]],
    order: ["backing", "legF", "bootF", "legN", "bootN", "handF", "sleeveF", "tunic", "handN", "sleeveN", "neck", "collar", "capeF", "capeN", "brooch", "braidF", "braidN", "hair", "face", "ear"],
  },
  front: {
    joints: FRONT_J, bones: BONES,
    bind: { ...HEAD(["hair", "face", "earN", "earF"]), braidN: DANGLE("braidN", 3.6, 2.9), braidF: DANGLE("braidF", 3.6, 2.9), neck: "neck",
      ...TORSO(["collar", "brooch"]), capeN: DANGLE("capeN", 3.4, 2.75, "torso"), capeF: DANGLE("capeF", 3.4, 2.75, "torso"), tunic: SKIRT(), ...LIMBS },
    hidden: [["sleeveN", "shoulderN", 0.25], ["sleeveF", "shoulderF", 0.25], ["legN", "hipN", 0.33], ["legF", "hipF", 0.33], ["legN", "ankleN", 0.26, -0.06], ["legF", "ankleF", 0.26, -0.06]],
    order: ["backing", "legN", "legF", "bootN", "bootF", "sleeveN", "sleeveF", "tunic", "handN", "handF", "neck", "collar", "capeN", "capeF", "brooch", "braidN", "braidF", "hair", "earN", "earF", "face"],
  },
  back: {
    joints: { ...FRONT_J, hipN: [-0.2, 1.95], kneeN: [-0.236, 1.12], ankleN: [-0.24, 0.45], hipF: [0.2, 1.95], kneeF: [0.236, 1.12], ankleF: [0.24, 0.45],
      elbowN: [-0.6, 2.7], wristN: [-0.65, 2.1], elbowF: [0.6, 2.7], wristF: [0.65, 2.1] },
    bones: BONES,
    bind: { hair: "head", braidN: DANGLE("braidN", 3.6, 2.9), braidF: DANGLE("braidF", 3.6, 2.9), neck: "neck",
      backing: "torso", collar: "torso", cape: DANGLE("capeN", 3.4, 2.6, "torso"), tunic: SKIRT(), ...LIMBS },
    hidden: [["sleeveN", "shoulderN", 0.25], ["sleeveF", "shoulderF", 0.25], ["legN", "hipN", 0.33], ["legF", "hipF", 0.33], ["legN", "ankleN", 0.26, -0.06], ["legF", "ankleF", 0.26, -0.06]],
    order: ["backing", "legN", "legF", "bootN", "bootF", "sleeveN", "sleeveF", "handN", "handF", "tunic", "neck", "collar", "cape", "braidN", "braidF", "hair"],
  },
  profile: {
    joints: {
      root: [0.02, 1.95], chest: [0.0, 2.9], neck: [0.03, 3.6], head: [0.06, 3.76],
      hipN: [0.03, 1.95], kneeN: [0.005, 1.12], ankleN: [0.0, 0.45],
      hipF: [0.0, 1.95], kneeF: [-0.02, 1.12], ankleF: [-0.025, 0.45],
      shoulderN: [0.0, 3.28], elbowN: [0.06, 2.68], wristN: [0.13, 2.12],
      shoulderF: [-0.03, 3.28], elbowF: [0.03, 2.68], wristF: [0.1, 2.12],
      braidN: [-0.2, 3.7], braidF: [-0.2, 3.7], capeN: [0.0, 3.5], capeF: [0.0, 3.5],
    },
    bones: BONES,
    // the sheet's one arm / leg = the near limbs; far limbs are clones (src part, x shift H) drawn first, darker
    alias: { legN: "leg", bootN: "boot", sleeveN: "sleeve", handN: "hand" },
    clones: { legF: ["leg", -0.03], bootF: ["boot", -0.03], sleeveF: ["sleeve", -0.03], handF: ["hand", -0.03] },
    bind: { ...HEAD(["hair", "face", "ear"]), braid: DANGLE("braidN", 3.6, 2.95), neck: "neck",
      backing: "torso", collar: "torso", cape: DANGLE("capeN", 3.4, 2.6, "torso"), tunic: SKIRT(), ...LIMBS },
    hidden: [["sleeveN", "shoulderN", 0.3], ["sleeveF", "shoulderF", 0.3], ["legN", "hipN", 0.36], ["legF", "hipF", 0.36], ["legN", "ankleN", 0.26, -0.06], ["legF", "ankleF", 0.26, -0.06], ["handN", "wristN", 0.17, 0.1], ["handF", "wristF", 0.17, 0.1]],
    order: ["backing", "handF", "sleeveF", "legF", "bootF", "legN", "bootN", "tunic", "neck", "collar", "handN", "sleeveN", "cape", "braid", "hair", "face", "ear"],
  },
  // key drawings from the sheet's action row, traced like the turnaround; joints in x4 crop px read off the sheet
  walk: {
    jointsPx: {
      root: [435, 706], chest: [447, 471], neck: [471, 282], head: [482, 265],
      hipN: [341, 706], kneeN: [253, 871], ankleN: [165, 1012], hipF: [424, 718], kneeF: [518, 847], ankleF: [600, 988],
      shoulderN: [306, 494], elbowN: [259, 556], wristN: [212, 618], shoulderF: [494, 459], elbowF: [553, 529], wristF: [612, 588],
      braidN: [353, 247], braidF: [506, 306], capeN: [388, 353], capeF: [518, 376],
      heelN: [76, 959], toeN: [212, 1073], heelF: [565, 1071], toeF: [747, 1000],
    },
    bones: BONES,
    bind: { ...HEAD(["hair", "face", "ear"]), braidN: DANGLE("braidN", 3.4, 2.9), braidF: DANGLE("braidF", 3.4, 2.9), neck: "neck",
      ...TORSO(["collar", "brooch"]), capeN: DANGLE("capeN", 2.95, 2.2, "torso"), capeF: DANGLE("capeF", 2.95, 2.2, "torso"), tunic: SKIRT(1.9, 1.5, 0.5), ...LIMBS },
    hidden: [["legN", "hipN", 0.3], ["legF", "hipF", 0.3], ["legN", "ankleN", 0.24, 0.0], ["legF", "ankleF", 0.24, 0.0], ["sleeveN", "shoulderN", 0.24], ["sleeveF", "shoulderF", 0.24]],
    order: ["backing", "legN", "bootN", "legF", "bootF", "tunic", "handN", "sleeveN", "handF", "sleeveF", "neck", "collar", "capeN", "capeF", "brooch", "braidF", "braidN", "hair", "face", "ear"],
  },
  sit: {
    jointsPx: { root: [471, 714], chest: [514, 543], neck: [543, 336], head: [557, 307], braidN: [470, 330], braidF: [600, 360], capeN: [500, 420], capeF: [640, 440] },
    bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"], braidN: ["head", "braidN"], braidF: ["head", "braidF"], capeN: ["torso", "capeN"], capeF: ["torso", "capeF"] },
    bind: { ...HEAD(["hair", "face", "ear"]), braidN: DANGLE("braidN", 3.2, 2.6), braidF: DANGLE("braidF", 3.2, 2.6), neck: "neck", ...TORSO(["collar", "brooch", "sleeveN", "handN"]),
      capeN: DANGLE("capeN", 3.0, 2.4, "torso"), capeF: DANGLE("capeF", 3.0, 2.4, "torso"), tunic: "pelvis", legN: "pelvis", legF: "pelvis", bootN: "pelvis", bootF: "pelvis", seat: "pelvis" },
    hidden: [],
    order: ["backing", "seat", "tunic", "legF", "bootF", "legN", "bootN", "neck", "collar", "capeN", "capeF", "sleeveN", "handN", "brooch", "braidF", "braidN", "hair", "face", "ear"],
  },
  rope: {
    jointsPx: { root: [380, 760], chest: [370, 560], neck: [300, 300], head: [290, 280], braidN: [190, 330], capeN: [280, 360], capeF: [400, 340] },
    bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"], braidN: ["head", "braidN"], capeN: ["torso", "capeN"], capeF: ["torso", "capeF"] },
    bind: { ...HEAD(["hair", "face", "ear"]), braidN: DANGLE("braidN", 3.3, 2.7), neck: "neck", ...TORSO(["collar", "brooch", "sleeveN", "handN", "sleeveF", "handF", "rope"]),
      capeN: DANGLE("capeN", 3.1, 2.5, "torso"), capeF: DANGLE("capeF", 3.1, 2.5, "torso"), tunic: "pelvis", legN: "pelvis", legF: "pelvis", bootN: "pelvis", bootF: "pelvis" },
    hidden: [],
    order: ["backing", "legF", "bootF", "legN", "bootN", "tunic", "neck", "collar", "capeN", "capeF", "braidN", "rope", "sleeveF", "handF", "sleeveN", "handN", "brooch", "hair", "face", "ear"],
  },
};
// close-ups (the sheet's four expression heads; origin = chin, y up, crown = 1): head turns and nods on the neck,
// braids swing from behind the ears, the cape and collar stay with the shoulders
const CLOSE = {
  joints: { root: [0, -0.8], chest: [0, -0.4], neck: [-0.05, 0.02], head: [-0.05, 0.08], braidN: [-0.38, 0.32], braidF: [0.3, 0.3] },
  bones: { pelvis: [null, "root"], torso: ["pelvis", "chest"], neck: ["torso", "neck"], head: ["neck", "head"], braidN: ["head", "braidN"], braidF: ["head", "braidF"] },
  bind: { hair: "head", face: "head", ear: "head", braidN: DANGLE("braidN", 0.2, -0.3), braidF: DANGLE("braidF", 0.2, -0.3), neck: "neck", backing: "torso", collar: "torso", brooch: "torso", capeN: "torso", capeF: "torso", tunic: "torso" },
  hidden: [],
  order: ["backing", "capeF", "capeN", "tunic", "collar", "brooch", "neck", "braidF", "braidN", "hair", "face", "ear"],
};
for (const p of ["p1", "p2", "p3", "p4"]) RIG[p] = CLOSE;
// expressions = the sheet's close-up heads
export const EXPR = { smile: "p1", soft: "p2", worried: "p3", surprised: "p4" };
