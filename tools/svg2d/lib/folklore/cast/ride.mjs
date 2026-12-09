// Big kids RIDING (body B on the kelpie's back), traced from sheet B2 (trace/ride-seeds.json -> trace/ride/<view>.json.gz; seeds: trace/ride-seeds-gen.py).
// DRAFT, NOT PROVEN: written at the context limit, never rendered. Joints are by-eye estimates (see OPEN in reports3/l-ride.md).
//   drawRider({ view, x, y, H, pose, flip, id, expr, look, head }) -> SVG group string
//     view  side (ride side, faces right) | front (3/4 front, both legs hang) | mount (lies forward, leg trailing) | wave (near arm up) | push (crouch, "oh") | lean (head back, scream)
//     x, y  the SEAT: the point on the surface under the hips (the sheet's grey beam top = the kelpie's back line); H = head height px (as every actor)
//     head  "isla" (default: the sheet's own red-bonnet head) | "boyk" (head K) | "resi" (head R) | an actor / { actor, views } (as look.head)
//     pose  { neck, head } deg, blink 0..1, mouth 0..1 (donor heads), at [dx, dy] H on top of the seat shift
//     expr  optional donor view override: smile (front) laugh (tq) shock scream (boyk); the default per drawing is RIDE_HEAD below
//     look  { colors: { jumper, sleeve, leg, boot, cap, hair ... } } recolour by part name (seat colours of DESIGN.md section 3)
//   The sheet's grey beam is traced (part "beam") but never drawn. Arms and legs are the drawing (not rigged): nothing for the limb gate.
import fs from "node:fs";
import zlib from "node:zlib";
import { makeActor } from "./actor.mjs";
import { BONES, HEAD } from "./rig.mjs";
import { drawBoyK } from "./boyk.mjs";
import { drawResi } from "./resi.mjs";

const B = { pelvis: BONES.pelvis, torso: BONES.torso, neck: BONES.neck, head: BONES.head };
const HEADP = ["cap", "hair", "face", "ear", "earN", "earF", "braid", "braidN", "braidF"];
// joints in x4 crop px of each drawing (by eye): root, chest, neck (centre at the jaw), head (neck pivot = chin + 0.12 H)
const J = {
  side: { root: [700, 1000], chest: [850, 650], neck: [920, 470], head: [920, 405] },
  front: { root: [860, 1000], chest: [880, 700], neck: [900, 500], head: [900, 420] },
  mount: { root: [800, 1050], chest: [1200, 700], neck: [1380, 470], head: [1390, 400] },
  wave: { root: [780, 1000], chest: [800, 700], neck: [870, 480], head: [880, 400] },
  push: { root: [700, 800], chest: [850, 720], neck: [900, 530], head: [920, 470] },
  lean: { root: [650, 1000], chest: [780, 700], neck: [760, 460], head: [760, 400] },
};
const ORD = {   // draw order per drawing (the beam is left out)
  side: ["backing", "leg", "boot", "jumper", "neck", "collar", "hand", "sleeve", "braid", "cap", "hair", "ear", "face"],
  front: ["backing", "legN", "legF", "bootN", "bootF", "jumper", "sleeveN", "sleeveF", "handN", "handF", "neck", "collar", "braidN", "braidF", "cap", "hair", "earN", "face"],
  mount: ["backing", "leg", "boot", "jumper", "sleeveF", "sleeveN", "hand", "neck", "collar", "braid", "cap", "hair", "ear", "face"],
  wave: ["backing", "leg", "boot", "jumper", "sleeveF", "handF", "collar", "braidN", "braidF", "sleeveN", "handN", "cap", "hair", "ear", "face"],
  push: ["backing", "legF", "bootF", "legN", "bootN", "jumper", "neck", "collar", "handF", "sleeveF", "handN", "sleeveN", "braidN", "braidF", "cap", "hair", "ear", "face"],
  lean: ["backing", "legF", "bootF", "legN", "bootN", "jumper", "sleeveF", "handF", "neck", "collar", "sleeveN", "handN", "braidN", "braidF", "cap", "hair", "ear", "face"],
};
export const RIG = Object.fromEntries(Object.entries(J).map(([v, joints]) => {
  const order = ORD[v], bind = Object.fromEntries(order.map((p) => [p, HEADP.includes(p) ? "head" : "torso"]));
  return [v, { jointsPx: joints, bones: B, bind, hidden: [], order }];
}));
const dir = new URL("./trace/ride/", import.meta.url);
export const drawRideBody = makeActor({ dir, RIG, name: "ride" });
// the seat point (head units from the drawing's origin), written into each trace by `python3 ride-seeds-gen.py --post`
const seatOf = (v) => { try { return JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL(v + ".json.gz", dir)))).seat ?? [0, 0]; } catch { return [0, 0]; } };
// donor heads: each carries its own neck (bound to the head) so a tilted jaw leaves no gap over the body's neck (as boykOn)
const neckOnHead = (A, name) => makeActor({ dir: A.dir, RIG: Object.fromEntries(Object.entries(A.RIG).map(([v, r]) => [v, { ...r, bind: { ...r.bind, neck: "head" } }])), EXPR: A.EXPR, name });
export const RIDE_HEAD = {
  boyk: { actor: neckOnHead(drawBoyK, "boykn"), views: { side: "profile", front: "front", mount: "profile", wave: "tq", push: "shock", lean: "scream" } },
  resi: { actor: drawResi, views: { side: "profile", front: "front", mount: "profile", wave: "tq", push: "p4", lean: "tq" } },   // head R has no scream: never the nearest rider in shots 22, 27
};
function hisNeck(svg) {   // the donor's neck group (the last one) moves to just before the body's collar: over the body's neck
  const all = [...svg.matchAll(/<g data-part="neck">.*?<\/g>/gs)];
  if (all.length < 2 || !svg.includes('<g data-part="collar">')) return svg;
  const mine = all[all.length - 1][0];
  return svg.replace(mine, "").replace('<g data-part="collar">', mine + '<g data-part="collar">');
}
export function drawRider({ view = "side", head = "isla", expr, look = {}, pose = {}, x = 0, y = 0, H = 120, flip = 1, id = "rider" } = {}) {
  const s = seatOf(view), donor = typeof head === "string" ? RIDE_HEAD[head] : head;
  let h = donor ? { ...donor, views: { ...donor.views } } : null;
  if (h && expr && h.actor.EXPR?.[expr]) h.views[view] = h.actor.EXPR[expr];
  const at = [(pose.at?.[0] ?? 0) - s[0] * flip, (pose.at?.[1] ?? 0) - s[1]];
  const svg = drawRideBody({ view, x, y, H, flip, id, pose: { ...pose, at }, look: { ...look, ...(h ? { head: h } : {}) } });
  return h ? hisNeck(svg) : svg;
}
