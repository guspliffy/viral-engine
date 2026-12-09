// Boy K (head K of the big kids), traced from sheet B3 (/mnt/project-files/base-folklore/sheets/kelpie/B3.png, x4 + paper recoloured by
// trace/boyk/prep.py; seeds trace/boyk-seeds.json -> trace/boyk/<view>.json.gz). Six heads with the navy cable jumper's rib collar:
// front (smile) | tq (laugh, 3/4 to screen-right, head tipped back) | profile (laugh) | back | shock (small "oh") | scream.
// He has no body of his own: he is a HEAD-SWAP actor on Isla's body (the "big kid" build, cast/isla.mjs):
//   drawIsla({ view, ..., look: { head: BOYK_HEAD, colors: {...} } })      // Isla's front/tq/profile/back take his front/tq/profile/back head;
//                                                                         // her close-ups p1..p4 (smile, laugh, shock, scream) take his front, tq, shock, scream
//   BOYK_HEAD = { actor: drawBoyK, views: { p1: "front", p2: "tq", p3: "shock", p4: "scream" } }   (no change needed in isla.mjs: actor.mjs donorHead does it)
//   boykOn(opts) = drawIsla with the swap already set; opts as drawIsla (view, x, y, H, pose, flip, id, expr, look). look.colors recolours his parts by part name
//   (cap, hair, jumper, collar ...) for the seats: cap #c9922e (seat 3), #6b4429 (4), #6a7f96 + hair #2b2024 (5, the sheet's own), #9b5a2c (7), #5f6b3a (8).
//   Head parts that move onto the body: cap, hair, ear/earN/earF, face (cap, hair, ears, face + freckles, blink, talk, blush); Isla's neck, collar and jumper stay.
// Standalone: drawBoyK({ view, x, y, H, pose, flip, id, expr, look }) -> SVG group string
//   view  "front" | "tq" (default) | "profile" | "back" | "shock" | "scream" | "close" (expr smile = front | laugh = tq | shock | scream)
//   x, y  the chin's centre in the drawing (y UP in head units is the sheet's; on screen y = the chin); H = head height px (crown to chin = 1, as every actor)
//   pose  { neck, head } deg (+ = counter-clockwise), blink 0..1 (front, shock, scream), mouth 0..1 (front, shock); at: [dx, dy] H
// Parts: cap (ribbed bonnet, grey-blue), hair (tuft + nape), face (skin + freckles), ear/earN/earF, neck, collar (rib), jumper (shoulders).
// Size: head 1 H crown to chin (cap top = Isla's bonnet top); on Isla's body he stands 4.28 H crown to sole (look.body { w, h } scales the seat: 5 = 1.15 / 1.10 -> 4.7 H).
// Neck fit: the head bone's pivot is the neck's centre at the jaw (x per view below), 0.1 H above the chin, the same height as Isla's head joint
//   (3.4 = chin 3.28 + 0.12), so his chin lands where Isla's chin was and his neck centre on hers; the rib collar of the body covers the join.
import { makeActor } from "./actor.mjs";
import { BONES, HEAD } from "./rig.mjs";
import { drawIsla } from "./isla.mjs";

const NECK_X = { front: 0, tq: 0.13, profile: -0.11, back: 0, shock: -0.18, scream: -0.21 };   // neck centre at the jaw, head units from the chin's centre
const PIV_Y = 0.1;
const B = { pelvis: BONES.pelvis, torso: BONES.torso, neck: BONES.neck, head: BONES.head };
const rig = (v, order, headParts) => ({
  joints: { root: [0, -0.8], chest: [NECK_X[v], -0.45], neck: [NECK_X[v], -0.12], head: [NECK_X[v], PIV_Y] }, bones: B,
  bind: { ...HEAD(headParts), neck: "neck", backing: "torso", collar: "torso", jumper: "torso" }, hidden: [], order: ["backing", ...order],
});
const FACE = ["jumper", "neck", "collar", "cap", "hair", "ear", "face"];
export const RIG = {
  front: rig("front", ["jumper", "neck", "collar", "cap", "hair", "earN", "earF", "face"], ["cap", "hair", "earN", "earF", "face"]),
  tq: rig("tq", FACE, ["cap", "hair", "ear", "face"]),
  profile: rig("profile", FACE, ["cap", "hair", "ear", "face"]),
  shock: rig("shock", FACE, ["cap", "hair", "ear", "face"]),
  scream: rig("scream", FACE, ["cap", "hair", "ear", "face"]),
  back: rig("back", ["jumper", "neck", "collar", "earN", "earF", "cap", "hair"], ["cap", "hair", "earN", "earF"]),
};
export const EXPR = { smile: "front", laugh: "tq", shock: "shock", scream: "scream" };
export const drawBoyK = makeActor({ dir: new URL("./trace/boyk/", import.meta.url), RIG, EXPR, name: "boyk" });
// his heads on Isla's body (her close-up views are named p1..p4)
export const BOYK_HEAD = { actor: drawBoyK, views: { p1: "front", p2: "tq", p3: "shock", p4: "scream" } };
export const boykOn = (o = {}) => drawIsla({ ...o, look: { ...(o.look ?? {}), head: BOYK_HEAD } });
