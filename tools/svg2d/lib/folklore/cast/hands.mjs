// Hand macros from sheet X1 (traced, one drawing each; the close-up inserts). Traced by trace/trace_vt.py from
// trace/hands-seeds.json -> trace/hands/<name>.json.gz (prep: trace/hands-prep.py, seeds: trace/hands-seeds-gen.py).
//
//   import { drawHand, HANDS } from "./hands.mjs";
//   drawHand(name, x, y, H, { flip = 1, rot = 0, id = "h", only, hide = [] })   -> an SVG <g> string
//
//   name   one of HANDS (below)
//   x, y   screen px where the drawing's WRIST point lands (the hand meets the cuff; for "cuff" Mama's wrist at her sleeve)
//   H      px per head unit (Calum's head height = 1, the same H as the rest of the cast): Calum's hand is 0.42 H long, the
//          pointing finger 0.07 H thick; Mama's hand (cuff) 0.55 H. Each macro keeps the sheet's own line weight at any H.
//   flip   -1 mirrors left/right about the wrist. The sheet draws every hand as drawn (pointing/knife/pocket: arm comes in
//          from the left, so it is the RIGHT arm of a figure facing the viewer's right; stump: a RIGHT hand palm out, the
//          design check says mirror it (flip -1) to match the arm in shot 38; cuff: Mama's right hand, Calum's wrist at left).
//   rot    degrees clockwise about the wrist (SVG sense), applied after flip
//   only   draw just these parts (names in PARTS[name]); hide = parts left out (e.g. ["sleeve"] to drop the cloth)
//
//   index  index finger out (0.22 H long past the fist, 0.07 H thick); sleeve, cuff, hand
//   pocket hand + closed knife at the patch pocket; coat, buttons, knife, pocket, sleeve, cuff, hand (the knife stands in
//          the pocket, the pocket's front covers its foot, the fingers cover its top)
//   knife  hand gripping the OPEN knife, blade up; blade, knife (handle + brass pins), sleeve, cuff, hand
//   stump  palm out: thumb, the stump (a shaded stub; its own part `stump`) and three fingers; sleeve, cuff, hand, stump
//   cuff   Mama's hand pinching Calum's cuff; calumArm, sleeve, cuff, hand (Mama's), mamaSleeve
// Origin of a drawing = the wrist anchor, x right, y up in H (trace/hands/anchors.json holds the anchor's offset in the
// traced frame). Held props: none (the knife is part of its drawing).
import { readFileSync } from "node:fs";
import { loadTraced, drawTraced } from "./traced.mjs";
const DIR = new URL("./trace/hands/", import.meta.url);
const ANCH = JSON.parse(readFileSync(new URL("anchors.json", DIR)));
export const HANDS = Object.keys(ANCH);
export const PARTS = Object.fromEntries(HANDS.map((n) => [n, ANCH[n].parts]));
export function drawHand(name, x, y, H, { flip = 1, rot = 0, id = "h", only, hide = [] } = {}) {
  if (!ANCH[name]) throw new Error(`hand "${name}": one of ${HANDS.join(", ")}`);
  const T = loadTraced(DIR, name), a = ANCH[name].anchor;
  const parts = (only ?? T.order).filter((p) => !hide.includes(p));
  // the traced origin is the drawing's top-left-ish frame: shift so the wrist anchor sits on (x, y)
  const g = drawTraced(T, { x: x - flip * a[0] * H, y: y + a[1] * H, H, id: `${id}-${name}`, only: parts, flip });
  return rot ? `<g transform="rotate(${rot} ${x} ${y})">${g}</g>` : g;
}
