// Mama + shawl (sheet M1), traced like drawMama (trace/mama-shawl-seeds.json -> trace/mama-shawl/<view>.json.gz). UNFINISHED:
// the rig joints are estimates and no proof exists yet (see the trace report). Same call shape as drawMama.
//   drawMamaShawl({ view, x, y, H, pose, flip, id, look })  view: "tq" (= "full") | "back" | "kneel" | "mouth" | "embrace"
//   The head is Mama's base head (look.head = drawMama); pass look: { head: null } for the traced M1 head blob.
import { makeActor } from "./actor.mjs";
import { drawMama } from "./mama.mjs";
import { RIG, EXPR } from "./mama-shawl-rig.mjs";
export const drawMamaShawl = makeActor({ dir: new URL("./trace/mama-shawl/", import.meta.url), RIG, EXPR, name: "mamaShawl", look: { head: { actor: drawMama, views: { kneel: "tq", mouth: "tq", embrace: "tq" } } } });
