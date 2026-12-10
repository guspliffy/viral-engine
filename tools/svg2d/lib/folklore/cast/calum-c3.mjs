// Calum's run + crawl drawings (sheet C3-b, traced by trace/calum-c3-seeds.json -> trace/calum-c3/<view>.json.gz). Same H and call shape as drawCalum
// (calum.mjs, imported here and left alone): drawCalumC3({ view, x, y, H, pose, flip, id, look, blink, mouth }).
//   view "run1" | "run2" | "run3" | "run4"  side run, faces screen-right: 1 = back foot kicked up / front foot reaching (contact), 2 = pass, near leg planted,
//                                           far knee up, 3 = back foot kicked up (contact, other side), 4 = pass, far leg planted, near knee up (see POSES.md C3)
//        "crawl"                            fall on hands and knees, faces screen-right, head up, both hands inside the cuffs (cuffs flat on the ground)
//   STATIC keys (like C1's sit / clutch / jump): the body is the drawing, only the head turns / nods on the neck (pose.head, pose.neck deg) and he blinks;
//   a run cycle = swap run1 -> run2 -> run3 -> run4 on the beat (hold each drawing; cut, don't tween), see calum-c3-proof.mjs RUN.
//   origin = middle of the legs' extent in x, sole of the lowest boot in y; y up, head height H = crown to chin (Calum 3.76 H standing).
//   Parts: hat hair face ear neck collar coat sleeveN (near arm, over the coat) sleeveF (far arm, behind the coat) legN legF bootN bootF. Colours as drawn,
//   the cream breeches of the sheet re-coloured to C1's brown (legN) and its far twin 25 % darker (legF): see trace/calum-c3-prep.py "legs".
//   drawCalumAny(opts) = drawCalumC3 for these views, drawCalum for every other (C1) view.
import { existsSync } from "node:fs";
import { makeActor } from "./actor.mjs";
import { keyRig } from "./calum-rig.mjs";
import { drawCalum } from "./calum.mjs";
const DIR = new URL("./trace/calum-c3/", import.meta.url);
export const C3_VIEWS = ["run1", "run2", "run3", "run4", "crawl"];
const cache = {};
const RIG = new Proxy({}, {
  get(t, v) { if (typeof v !== "string" || !existsSync(new URL(`${v}.json.gz`, DIR))) return undefined; return (cache[v] ??= keyRig(DIR, v)); },
  has(t, v) { return typeof v === "string" && existsSync(new URL(`${v}.json.gz`, DIR)); },
});
export const drawCalumC3 = makeActor({ dir: DIR, RIG, EXPR: {}, name: "calum" });
export const drawCalumAny = (o = {}) => (C3_VIEWS.includes(o.view) ? drawCalumC3 : drawCalum)(o);
export { RIG as RIG_C3 };
