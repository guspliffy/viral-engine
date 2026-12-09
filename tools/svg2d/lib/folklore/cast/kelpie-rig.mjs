// Kelpie rig per sheet view (K1-f). Joints are read off the sheet in SHEET px ("S": [x, y], y down) or, for the two
// views read off a grid picture, in that picture's px ("G": unit "grid" with the grid scale s and box); kelpie.mjs converts them
// to head units (origin = the view's traced origin, y up). Bones: body (root) -> fore -> neck -> head -> earN / earF;
// body -> barrel; body -> hind; legs upperXX -> lowerXX -> hoofXX (X = FN FF HN HF); each leg part is ONE traced outline
// skinned over upperXX / lowerXX (rig.mjs two-bone skin); the hoof and its weed tuft follow hoofXX. Mane blades and tail
// blades drift (kelpie.mjs, no bone). N = near, F = far (side views: N = the lighter near-side legs; 3/4 and front: N = screen-left).
const B = {
  body: [null, "root"], fore: ["body", "chest"], barrel: ["body", "waist"], hind: ["body", "croup"],
  neck: ["fore", "neckBase"], head: ["neck", "poll"], earN: ["head", "earRoot"], earF: ["head", "earRoot"],
  upperFN: ["fore", "shFN"], lowerFN: ["upperFN", "kneeFN"], hoofFN: ["lowerFN", "fetFN"],
  upperFF: ["fore", "shFF"], lowerFF: ["upperFF", "kneeFF"], hoofFF: ["lowerFF", "fetFF"],
  upperHN: ["hind", "hipHN"], lowerHN: ["upperHN", "hockHN"], hoofHN: ["lowerHN", "fetHN"],
  upperHF: ["hind", "hipHF"], lowerHF: ["upperHF", "hockHF"], hoofHF: ["lowerHF", "fetHF"],
};
const bind = (ml) => {
  const o = { head: "head", earN: "head", earF: "head", neck: "neck", fore: "fore", barrel: "barrel", hind: "hind" };
  for (const l of ["FN", "FF", "HN", "HF"]) {
    o["leg" + l] = ["upper" + l, "lower" + l, 0.12]; o["boot" + l] = "hoof" + l; o["weed" + l] = "hoof" + l;
  }
  return o;
};
const J = (root, chest, waist, croup, neckBase, poll, earRoot, sh, fet) => ({ root, chest, waist, croup, neckBase, poll, earRoot, ...sh, ...fet });
// each view: box (sheet px), unit, s (grid scale), Hpx (x4 px per H), joints
export const VIEWS = {
  stand: { box: [30, 10, 490, 430], unit: "sheet", joints: J([250, 200], [360, 200], [280, 200], [190, 200], [380, 150], [410, 70], [428, 50],
    { shFN: [372, 238], kneeFN: [372, 296], shFF: [348, 258], kneeFF: [346, 305], hipHN: [165, 235], hockHN: [127, 300], hipHF: [210, 240], hockHF: [198, 315] },
    { fetFN: [374, 386], fetFF: [346, 386], fetHN: [127, 386], fetHF: [200, 386] }) },
  bowl: { box: [485, 120, 1000, 430], unit: "sheet", joints: J([700, 250], [775, 300], [730, 260], [640, 230], [800, 285], [915, 270], [940, 266],
    { shFN: [745, 372], kneeFN: [880, 397], shFF: [790, 365], kneeFF: [870, 382], hipHN: [610, 260], hockHN: [572, 300], hipHF: [650, 270], hockHF: [640, 320] },
    { fetFN: [735, 408], fetFF: [836, 398], fetHN: [598, 386], fetHF: [655, 386] }) },
  half: { box: [1000, 70, 1500, 430], unit: "sheet", joints: J([1230, 240], [1330, 260], [1260, 245], [1160, 230], [1350, 225], [1425, 195], [1452, 183],
    { shFN: [1275, 325], kneeFN: [1318, 405], shFF: [1360, 282], kneeFF: [1396, 300], hipHN: [1118, 270], hockHN: [1100, 307], hipHF: [1165, 270], hockHF: [1148, 316] },
    { fetFN: [1245, 402], fetFF: [1396, 384], fetHN: [1106, 386], fetHF: [1167, 382] }) },
  tq: { box: [20, 450, 460, 985], unit: "sheet", joints: J([250, 690], [350, 690], [240, 700], [190, 690], [355, 650], [395, 575], [418, 512],
    { shFN: [328, 749], kneeFN: [322, 840], shFF: [374, 745], kneeFF: [372, 830], hipHN: [190, 735], hockHN: [140, 808], hipHF: [235, 740], hockHF: [206, 817] },
    { fetFN: [318, 925], fetFF: [378, 925], fetHN: [133, 925], fetHF: [219, 925] }) },
  tqhalf: { box: [495, 495, 1005, 985], unit: "grid", s: 2.3137, joints: J([650, 540], [830, 500], [640, 560], [400, 560], [850, 400], [1030, 260], [1100, 200],
    { shFN: [650, 620], kneeFN: [800, 1030], shFF: [880, 650], kneeFF: [1035, 650], hipHN: [400, 650], hockHN: [255, 715], hipHF: [480, 600], hockHF: [425, 740] },
    { fetFN: [640, 1040], fetFF: [1020, 975], fetHN: [270, 1020], fetHF: [470, 960] }) },
  front: { box: [1085, 455, 1405, 985], unit: "grid", s: 2.2264, joints: J([440, 560], [520, 590], [410, 560], [330, 600], [555, 470], [560, 340], [572, 100],
    { shFN: [495, 690], kneeFN: [505, 850], shFF: [600, 690], kneeFF: [595, 850], hipHN: [350, 700], hockHN: [335, 830], hipHF: [440, 700], hockHF: [420, 830] },
    { fetFN: [500, 1020], fetFF: [610, 1020], fetHN: [320, 1020], fetHF: [432, 1020] }) },
};
export const BIND = bind;
export const BONES = B;
// mane blades drift (up and back) from the neck, tail blades from the hind: root = the blade's end nearest this joint
export const ROOT = { mane: "neckBase", tail: "croup" };
