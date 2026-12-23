// THE WHITE LADY IN GLASS (A1, 23 Dec 2026): every glass she stands in. FIRST STAND-IN; exports, fields and numbers stay.
// ============================== USAGE ==============================
//   import { ladyGlass, glassSwap, roundRect } from "./folklore/cast/bd-lady-glass.mjs";     BD.resetIds(); BD.mood() first
//   ladyGlass(kind, o) -> { svg (already clipped to the glass), light (her beam where it leaves the glass: draw it LAST, over the people), d (the outline as a path: stroke your frame with it), box, at (ladyHead's) }     draw the frame of the mirror / window / box yourself, over it
//   kinds  mirror (FRONT_IN, FACE, MIRROR; small in OUT / NOSE) | lid (cake box: upside down, bent, warm) | side (dark side window: only the eye and a pale edge)
//   o  outline: [[x, y], ...] closed points (screen px) or rect: { x0, y0, x1, y1 } + r (corner);   head: ladyHead's fields (x, y, k, yaw, roll ...);   pose "seat" | "behind" | "beside" | null, body: more ladyBody fields
//      light 0..1, look [lx, ly], talk, dark, t;   tint, sheen 0..1, sheenAt 0..1;   bg: svg behind her (A4's back view) or clear: true (nothing);   beam: { to, w, a };   true: 1 = the mask, 0 = the young woman: `woman` = { back, front } (A3's head + body svg at the same place) is drawn instead
//      him: { back, front } svg of the driver (shot 31), him.at = { x, y, k }: drawn beside her, her arm over him
//   glassSwap(u) -> 1 | 0: feed `true` with it. u 0..1 over the blink: 0 -> the mask for exactly the middle 3 frames when u runs over 9 frames (shot 15), no fade
// ===================================================================
import * as BD from "../../legend-bd-look.mjs";
import * as L from "./bd-lady.mjs";
const { M, E, uid, smoothPath } = BD, R1 = (v) => Math.round(v * 10) / 10;
export const roundRect = ({ x0, y0, x1, y1 }, r = 40) => [[x0 + r, y0], [x1 - r, y0], [x1 - r * .28, y0 + r * .28], [x1, y0 + r], [x1, y1 - r], [x1 - r * .28, y1 - r * .28], [x1 - r, y1], [x0 + r, y1], [x0 + r * .28, y1 - r * .28], [x0, y1 - r], [x0, y0 + r], [x0 + r * .28, y0 + r * .28]];
export const glassSwap = (u) => u >= 1 / 3 && u < 2 / 3 ? 1 : 0;
export function ladyGlass(kind = "mirror", o = {}) {
  const P = o.outline ?? roundRect(o.rect ?? { x0: 72, y0: 296, x1: 1008, y1: 664 }, o.r ?? 40), d = smoothPath(P, true, .5), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), b = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }, h = b.y1 - b.y0, cx = (b.x0 + b.x1) / 2, id = uid("LG"), t = o.t ?? 0;
  const hd = { x: cx, y: b.y0 + h * .5, k: h * 1.09, roll: kind === "lid" ? 180 : 0, light: o.light ?? 1, look: o.look, talk: o.talk, dark: o.dark, beam: o.beam, t, ...(o.head ?? {}) }, pose = o.pose === undefined ? (kind === "mirror" ? "seat" : null) : o.pose;
  const bd = pose ? L.ladyBody(pose, { x: hd.x, y: hd.y, k: hd.k, t, edge: b.y1 - 6, him: o.him?.at, ...(o.body ?? {}) }) : null, q = L.ladyHead(hd), bg = o.clear ? "" : o.bg ?? `<rect x="${R1(b.x0 - 9)}" y="${R1(b.y0 - 9)}" width="${R1(b.x1 - b.x0 + 18)}" height="${R1(h + 18)}" fill="${kind === "lid" ? M.maskD : M.roofS}"/>`;
  const her = o.true === 0 && o.woman ? (o.woman.back ?? "") + (o.woman.front ?? "") : q.back + (bd ? bd.back + bd.front : "") + (o.him ? (o.him.back ?? "") : "") + q.front + (o.him ? (o.him.front ?? "") : "") + (bd ? bd.hands + bd.arm : "");
  return { svg: `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${bg}${her}</g>`, light: q.light, d, box: b, at: q.at };
}
