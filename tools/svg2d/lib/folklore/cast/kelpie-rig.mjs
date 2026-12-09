// Kelpie rig per sheet view (K1-f). The joints are MEASURED from the traced outlines (trace/kelpie-prep.py joints ->
// trace/kelpie-joints.json: head units, y up, origin = the view's traced origin; see the header there for how each joint is found). Bones: body (root) -> fore -> neck -> head -> earN / earF;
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
import { readFileSync } from "node:fs";
const JJ = JSON.parse(readFileSync(new URL("./trace/kelpie-joints.json", import.meta.url), "utf8"));
// per view: joints (H units), the neck / head angles read off them (deg, y up)
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
export const VIEWS = {};
for (const [v, j] of Object.entries(JJ)) {
  const { _headC, ...joints } = j;
  VIEWS[v] = { unit: "H", joints, neckA: ang(j.neckBase, j.poll), headA: ang(j.poll, _headC) };
}
export const BIND = bind;
export const BONES = B;
// pose with the neck LOW, reaching (the sheet's half-kneel and bow necks): u 0..1 from the stand drawing (u = 1: the half-kneel neck angle
// 53 deg down, the head turned to hold the sheet's head angle). Measured: neck 57 deg (stand) -> 3 deg (half) -> 1 deg (bow).
// from = the drawing u = 0 starts at ("stand"; the 3/4 stand "tq" goes to "tqhalf": measured neck 76.9 -> 67.3 deg, head -38.8 -> -17.4 deg)
export function neckLow(u = 1, to = "half", from = "stand") {
  const S = VIEWS[from], T = VIEWS[to], dn = T.neckA - S.neckA, headA = to === "half" ? -45 : T.headA, dh = headA - S.headA;   // Fable fix 4: the face reaches at 45 deg
  const reach = to === "half" || to === "bowl";   // the low neck is a straight reach of 2.6 H (neck base -> poll), the stand's is 2.07 H
  const Ln = (V) => Math.hypot(V.joints.poll[0] - V.joints.neckBase[0], V.joints.poll[1] - V.joints.neckBase[1]);
  return { neck: dn * u, head: (dh - dn) * u, ...(reach ? { neckLen: 1 + (2.6 / Ln(S) - 1) * u, maneRot: -20 * u } : {}) };   // maneRot: the mane lifts up-back (the sheet's half-kneel 30-45 deg) as the neck lowers
}
// mane blades drift (up and back) from the neck, tail blades from the hind: root = the blade's end nearest this joint
export const ROOT = { mane: "neckBase", tail: "croup" };
