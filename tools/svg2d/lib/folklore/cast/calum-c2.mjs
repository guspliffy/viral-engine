// Calum "stuck" drawings (sheet C2, 9 Dec 2026): six STATIC key drawings, same call shape and same H as drawCalum (calum.mjs).
//   drawCalumC2({ view, x, y, H, pose, flip, id, look }): view "reach" (C2-1 one-finger reach, shots 1, 19) | "pull" (C2-2 pull leaning back, 21 25 26) |
//   "hang" (C2-3 on tiptoe, 23, 29) | "brace" (C2-4 boot on the rock, 28; the rock is part "rock") | "uw1" (C2-5 underwater, hand at the pocket, 30) |
//   "uw2" (C2-6 underwater, open knife: parts blade + handle, 30). Origin = middle of the boots on the lowest sole, y up, H = crown to chin as in the cast.
//   The body is the drawing; the head turns / nods on the neck (pose.head, pose.neck in deg), blink / mouth as drawCalum. Limbs are NOT rigged (0 arms / 0 legs logged).
// Parts: hat hair face ear neck collar coat sleeveN/F handN/F legN/F bootN/F (+ rock, blade, handle). Teeth (pull, brace) and the tear (hang) are cool white rgb 228,238,248.
// Scale: reach / pull / hang traced at Hpx 425, brace / uw1 / uw2 at 458 (the sheet draws row 2 about 8% larger; standing height hat to sole 3.76 H).
import { existsSync } from "node:fs";
import { makeActor } from "./actor.mjs";
import { keyRig } from "./calum-rig.mjs";
const DIR = new URL("./trace/calum-c2/", import.meta.url);
export const VIEWS = ["reach", "pull", "hang", "brace", "uw1", "uw2"];
const cache = {};
// the traced "neck" part also holds the skin under the whole face (the face part has holes where the ink lines were traced into it): it must ride the head, or a nod / turn
// slides it off the face and the paper shows through those holes (white patches on the face in uw2, at the mouth in hang)
const headNeck = (r) => { r.bind = { ...r.bind, neck: "head" }; return r; };
export const RIG = new Proxy({}, {
  get(t, v) { if (typeof v !== "string" || !VIEWS.includes(v) || !existsSync(new URL(`${v}.json.gz`, DIR))) return undefined; return (cache[v] ??= headNeck(keyRig(DIR, v))); },
  has(t, v) { return typeof v === "string" && VIEWS.includes(v) && existsSync(new URL(`${v}.json.gz`, DIR)); },
});
export const drawCalumC2 = makeActor({ dir: DIR, RIG, EXPR: {}, name: "calum-c2" });
