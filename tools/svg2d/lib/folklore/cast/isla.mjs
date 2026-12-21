// Isla (body B), traced from sheet B1-b (trace/isla-seeds.json -> trace/isla/<view>.json.gz). DRAFT, untested: rig joints are first estimates.
//   drawIsla({ view, x, y, H, pose, flip, id, expr, look }): view front | tq | profile | back (turnaround), "close" (expr smile|laugh|shock|scream).
//   Traced but NOT YET RIGGED: clap, runA, runB (back-run drawings, take the legs, rig sets the arms).
//   Height ~4.28 H (crown to sole). look.head = another actor (boy K) swaps the head.
import { makeActor } from "./actor.mjs";
import { RIG, EXPR } from "./isla-rig.mjs";
export { EXPR };
export const drawIsla = makeActor({ dir: new URL("./trace/isla/", import.meta.url), RIG, EXPR, name: "isla" });
