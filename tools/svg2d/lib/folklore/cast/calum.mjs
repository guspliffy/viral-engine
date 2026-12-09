// Calum (8, 3.76 H tall crown to sole: head height H = crown to chin, same H as the cast), traced from sheet C1 and rigged.
//   drawCalum({ view, x, y, H, pose, flip, id, look }): view "front" | "tq" (3/4 to screen-right) | "profile" | "back"; y = floor, x = between his boots.
//   pose as Papa's (bones: pelvis torso neck head thighN shinN footN thighF shinF footF armN foreN handN armF foreF handF; at, ground, blink, mouth).
// Parts: hat (teal bonnet), hair, face, ear(s), neck, collar, coat (jacket + pocket + buttons), sleeveN/F, legN/legF (breeches + socks), bootN/F.
// Not yet traced (see report): sit, clutch, jump keys and the four close-up heads (no hand parts exist in the traced standing views: cuffs cover them).
import { makeActor } from "./actor.mjs";
import { RIG, EXPR } from "./calum-rig.mjs";
export { EXPR };
export const drawCalum = makeActor({ dir: new URL("./trace/calum/", import.meta.url), RIG, EXPR, name: "calum" });
