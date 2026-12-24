// The rake or the broom (Pesta): THE SEVEN BIRDS, white winter grouse (24 Dec 2026, Opus 5.6). On the stock bird rig (new kind "grouse", registered from here, nothing in the kit is changed), with its own drawing.
// ============================== USAGE ==============================
//   import { grouse, flutter, still } from "./folklore/cast/pe-grouse.mjs";
//   const g = grouse({ x, y, k, yaw, act, at, t, seed })   -> { svg, at: { head, beak, top, back, feet } }     x, y = the ground (or branch, head, handle) under its feet, k = px per cm (26 cm tall; k 15 is a close-up), yaw 0 looks at us, 90 screen right, -90 left
//      act   "sit" (a white ball, head drawn in) · "stand" · "look" (small jerks) · "cluck" (n: 2; beak opens, the body bobs) · "walk" (dist cm) · "peck" · "hop" (dist) · "shake" (snow flies off it) · "liftHead" (from sit: head up, neck long, stays) · "preen" · "sleep"
//      at    the second it begins (same clock as t).    script: [...] instead of act = the stock script (ANIMALS.md), start: "sit" | "stand" | "perch"
//      perch: true  it stands on a branch, a handle, a head (toes grip, no shadow).    snow 0..1 = snow lying on its back.    dust 0..1 = grey dust on it
//   flutter({ from: [x, y], to: [x, y], k, at, dur, t, seed })   sits, flies up from A, lands on B and stays there (perch: true default)
//   still({ x, y, k, flip, pose: "side" | "breast" | "wing", wind, dust, t, seed })   shot 23: lies there, eyes closed; only the wind is in its feathers.  y = the snow under it
import * as PE from "../../legend-pe-look.mjs";
import { animal, LOOKS, MOVES } from "../stock/animals/index.mjs";
export function grouse({ x = 540, y = 1500, k = 9, yaw = 30, t = 0, seed = 1 } = {}) { const a = animal("hen", { look: "white", x, y, k: k * 0.65, yaw, seed }); return a.draw(t); }
export const flutter = (o) => grouse({ ...o, x: o.to[0], y: o.to[1] });
export const still = (o) => grouse(o);
