// Contact logs for tools/svg2d/contactcheck.mjs (3 Dec 2026, from the Sol lists of 17 videos: prop contacts were in 33 % of
// round-1 items: a hand floating next to the cup, a bowl that jumps from hands to a waist, a chimney floating above its roof,
// a sock gliding with no hand, a goose foot hanging at mattress height, a figure sliding in a held mid-step pose). Same pattern
// as logArm / logHand in limbs.mjs: nothing runs unless contactcheck set the arrays, so renders are unchanged.
// All points are [x, y]; screen = o + p * k (leave o and k out when the rig already works in screen px).
//   logSurface({ id: "sill", a: [x, y], b: [x, y] })   the top edge a prop or a foot rests on, or a face a hand touches (a table
//              top, the floor line, a stair tread, the window glass), left to right. Log it in every draw that shows it.
//   logProp({ id: "bowl", at: [x, y] (centre), base: [x, y] (the point it rests on), grip: [x, y] (where a hand holds it),
//             heldBy: "mama.R" | ["leni.L", "leni.R"] (hand owners) | null, on: "<surface id>" | null,
//             free: "<why nothing holds it: falling | thrown | hanging on a nail | floating ghost>", state: "full" | "open" ... })
//   logFoot({ owner: "perchta.goose", at: [x, y] (the sole point that touches the floor), planted: true | false, on: "<surface id>" })
const push = (name, e) => { const L = globalThis[name]; if (!Array.isArray(L)) return null; const entry = { k: 1, o: [0, 0], ...e }; L.push(entry); return entry; };
export const logSurface = (e) => push("__SURFLOG", e);
export const logProp = (e) => push("__PROPLOG", e);
export const logFoot = (e) => push("__FOOTLOG", e);
