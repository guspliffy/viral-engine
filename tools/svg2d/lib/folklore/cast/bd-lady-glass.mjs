// THE WHITE LADY IN GLASS (A1, 23 Dec 2026): every glass she stands in. She never crosses its outline: everything here is clipped to the glass; only `light` (her beam) leaves it.
// ============================== USAGE ==============================
//   import { ladyGlass, glassSwap, roundRect } from "./folklore/cast/bd-lady-glass.mjs";     BD.resetIds(); BD.mood() first
//   ladyGlass(kind, o) -> { svg (already clipped to the glass), light (her beam where it leaves the glass: draw it LAST, over the people), d (the outline as a path: stroke your frame with it), box, at (ladyHead's) }     draw the frame of the mirror / window / box yourself, over it
//   kinds  mirror (FRONT_IN, FACE, MIRROR; small in OUT / NOSE) | lid (cake box: upside down, bent, warm) | side (dark side window: only the eye and a pale edge)
//   o  outline: [[x, y], ...] closed points (screen px) or rect: { x0, y0, x1, y1 } + r (corner);   head: ladyHead's fields (x, y, k, yaw, roll ...);   pose "seat" | "behind" | "beside" | null, body: more ladyBody fields
//      light 0..1, look [lx, ly], talk, dark, t;   tint, sheen 0..1, sheenAt 0..1;   bg: svg behind her (A4's back view) or clear: true (nothing);   beam: { to, w, a };   true: 1 = the mask, 0 = the young woman: `woman` = { back, front } (A3's head + body svg at the same place) is drawn instead
//      him: { back, front } svg of the driver (shot 31), him.at = { x, y, k }: drawn beside her, her arm over him
//      rain: false = no rain in the rear window;   near 0..1 = her detail;   bow (lid .5): how much the lid bends her
//   Weight: mirror bust ~200 KB, small ones (k < 260) ~70 KB.
//   glassSwap(u) -> 1 | 0: feed `true` with it. u 0..1 over the blink: 0 -> the mask for exactly the middle 3 frames when u runs over 9 frames (shot 15), no fade
// ===================================================================
import * as BD from "../../legend-bd-look.mjs";
import * as L from "./bd-lady.mjs";
import { cr } from "./bd-lady-roots.mjs";
const { M, E, uid, lerp, hash, mix, smoothPath } = BD, R1 = (v) => Math.round(v * 10) / 10;
const fill = (d, c, op = 1, x = "") => `<path d="${d}" fill="${c}"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}${x}/>`, line = (d, c, w, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${R1(w)}" stroke-linecap="round" stroke-linejoin="round"${op < 1 ? ` opacity="${Math.round(op * 100) / 100}"` : ""}/>`;
export const roundRect = ({ x0, y0, x1, y1 }, r = 40) => [[x0 + r, y0], [x1 - r, y0], [x1 - r * .28, y0 + r * .28], [x1, y0 + r], [x1, y1 - r], [x1 - r * .28, y1 - r * .28], [x1 - r, y1], [x0 + r, y1], [x0 + r * .28, y1 - r * .28], [x0, y1 - r], [x0, y0 + r], [x0 + r * .28, y0 + r * .28]];
export const glassSwap = (u) => u >= 1 / 3 && u < 2 / 3 ? 1 : 0;
export const LADY_GLASS = { mirror: { sheen: .3, tint: 0 }, lid: { sheen: .5, tint: .2 }, side: { sheen: .18, tint: 0 } };
// the back seat and the rear window as the mirror shows them (key I1): u, v = 0..1 of the glass
function backSeat(b, t, rain = true) {
  const w = b.x1 - b.x0, h = b.y1 - b.y0, q = ([u, v]) => [b.x0 + u * w, b.y0 + v * h], P = (l, ten = .4) => cr(l.map(q), true, ten), lw = Math.max(2, h * .016), O = (l, c, ten) => fill(P(l, ten), c) + line(P(l, ten), E.ink, lw);
  let s = fill(P([[-.1, -.1], [1.1, -.1], [1.1, 1.1], [-.1, 1.1]], 0), M.roofS) + O([[-.05, .02], [.04, .1], [.055, .5], [.03, .82], [-.05, .9]], M.win) + O([[1.05, .02], [.96, .1], [.945, .5], [.97, .82], [1.05, .9]], M.win) + O([[.06, -.1], [.1, .5], [.09, .72], [.13, .9], [.16, .5], [.13, -.1]], M.roof, .3) + O([[.94, -.1], [.9, .5], [.91, .72], [.87, .9], [.84, .5], [.87, -.1]], M.roof, .3);
  s += O([[.16, -.06], [.84, -.06], [.87, .3], [.86, .6], [.14, .6], [.13, .3]], M.win, .2) + fill(P([[.3, -.05], [.44, -.05], [.3, .6], [.18, .6]], 0), M.winL, .35) + fill(P([[.7, .1], [.8, .08], [.83, .34], [.72, .3]]), M.winL, .4);
  if (rain) { let r = ""; for (let i = 0; i < 38; i++) { const u = hash(i * 3.1), sp = 1.1 + .7 * hash(i * 1.7), v = ((hash(i * 5.7) + t * sp) % 1) * .66 - .06, side = i % 5 === 0, p = q([side ? (i % 2 ? .96 + .04 * u : .04 * u) : lerp(.17, .84, u), v]), l = h * (.05 + .06 * hash(i)); r += `M${R1(p[0])},${R1(p[1])}l${R1(-l * .2)},${R1(l)}`; } s += line(r, M.wet, Math.max(1.2, lw * .4), .6); }
  s += O([[-.02, 1.2], [.02, .62], [.06, .52], [.2, .5], [.5, .53], [.8, .5], [.94, .52], [.98, .62], [1.02, 1.2]], M.seat, .5) + fill(P([[0, 1.1], [.03, .64], [.07, .56], [.19, .55], [.1, .64], [.08, 1.1]]), M.seatL, .5) + fill(P([[.36, .56], [.64, .56], [.68, 1.1], [.32, 1.1]]), M.seatS) + line(cr([[.3, .54], [.29, 1.05]].map(q), false) + cr([[.7, .54], [.71, 1.05]].map(q), false) + cr([[.05, .84], [.16, .81], [.29, .82]].map(q), false) + cr([[.95, .84], [.84, .81], [.71, .82]].map(q), false), M.seatD, lw * .7);
  for (const S of [0, 1]) { const m = ([u, v]) => [S ? 1 - u : u, v]; s += O([[.1, .36], [.13, .325], [.19, .315], [.25, .33], [.27, .38], [.265, .53], [.24, .58], [.17, .59], [.11, .57], [.095, .48]].map(m), M.seat, .5) + fill(P([[.12, .52], [.17, .55], [.26, .53], [.24, .575], [.17, .585], [.11, .565]].map(m)), M.seatS) + fill(P([[.115, .4], [.14, .35], [.2, .34], [.24, .355], [.19, .365], [.145, .385], [.125, .45]].map(m)), M.seatL) + fill(P([[.12, .39], [.145, .352], [.165, .35], [.14, .39]].map(m)), M.plastic, .9) + fill(P([[.06, .62], [.09, .59], [.16, .6], [.1, .63], [.07, .7]].map(m)), M.plastic, .8); }
  return s;
}
export function ladyGlass(kind = "mirror", o = {}) {
  const K = LADY_GLASS[kind]; if (!K) throw new Error(`ladyGlass: no kind "${kind}" (have ${Object.keys(LADY_GLASS).join(", ")})`);
  const P = o.outline ?? roundRect(o.rect ?? { x0: 72, y0: 296, x1: 1008, y1: 664 }, o.r ?? 40), d = smoothPath(P, true, .5), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), b = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }, w = b.x1 - b.x0, h = b.y1 - b.y0, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, id = uid("LG"), t = o.t ?? 0, sheen = o.sheen ?? K.sheen, sa = o.sheenAt ?? .72, lw = Math.max(2, h * .016);
  // the lid bends: she is wide in the middle and pulled down at the ends
  const bow = o.bow ?? .5, warp = kind === "lid" ? ([X, Y]) => { const u = (X - cx) / (w / 2); return [cx + (w / 2) * u * (1 + .12 * bow * (1 - u * u)), Y + h * .22 * bow * u * u]; } : undefined;
  const hd = { x: cx, y: b.y0 + h * .5, k: h * (kind === "lid" ? 1.2 : 1.09), roll: kind === "lid" ? 180 : 0, light: o.light ?? 1, look: o.look, talk: o.talk, dark: o.dark ?? (kind === "side" ? 2 : 1), beam: o.beam, near: o.near, t, cull: b, warp, trunk: kind === "side" ? false : undefined, ...(o.head ?? {}) }, pose = o.pose === undefined ? (kind === "mirror" ? "seat" : null) : o.pose, young = o.true === 0 && o.woman;
  const bd = pose && !young ? L.ladyBody(pose, { x: hd.x, y: hd.y, k: hd.k, t, cull: b, near: o.near, edge: b.y1 - h * .045, him: o.him?.at, ...(o.body ?? {}) }) : null, q = L.ladyHead(hd), box = (c, a = 1) => `<rect x="${R1(b.x0 - 9)}" y="${R1(b.y0 - 9)}" width="${R1(w + 18)}" height="${R1(h + 18)}" fill="${c}"${a < 1 ? ` opacity="${a}"` : ""}/>`;
  const U = (l, ten = .3) => cr(l.map(([u, v]) => [b.x0 + u * w, b.y0 + v * h]), true, ten);
  const bg = o.clear ? "" : o.bg ?? (kind === "mirror" ? backSeat(b, t, o.rain !== false) : kind === "lid" ? box(mix(M.roofS, M.wallS, .22)) + fill(U([[-.1, .55], [.3, .7], [.7, .62], [1.1, .8], [1.1, 1.1], [-.1, 1.1]]), mix(M.roof, M.wall, .3), .8) : box(mix(M.gap, M.win, .35)) + fill(U([[-.1, .7], [.5, .8], [1.1, .66], [1.1, 1.1], [-.1, 1.1]]), M.gap, .6));
  const her = young ? (o.woman.back ?? "") + (o.woman.front ?? "") : q.back + (bd ? bd.back + bd.front : "") + (o.him ? (o.him.back ?? "") : "") + q.front + (o.him ? (o.him.front ?? "") : "") + (bd ? bd.hands + bd.arm : "");
  // what lies on the glass itself: tint, two hand-cut strips of sheen, the dark inner lip of the frame, drops on the side window
  const tint = o.tint ?? K.tint, strip = (u, ww, a) => fill(U([[u, -.05], [u + ww, -.05], [u + ww - .2, 1.05], [u - .2, 1.05]], 0), M.plastic, a); let on = (tint ? box(kind === "lid" ? M.wall : M.winL, tint) : "") + (sheen ? strip(sa + .1, .09, sheen * .5) + strip(sa + .22, .03, sheen * .6) : "");
  if (kind === "side") { let r = "", r2 = ""; for (let i = 0; i < 26; i++) { const x = b.x0 + w * hash(i * 3.3), y = b.y0 + h * ((hash(i * 7.7) + t * .02 * (i % 4)) % 1), z = h * (.004 + .008 * hash(i)); r += cr([[x - z, y], [x, y - z * 1.3], [x + z, y], [x, y + z * 1.6]]); if (i % 6 === 0) r2 += cr([[x, y], [x + z, y - h * .06], [x - z, y - h * .14], [x, y - h * .2]], false); } on += line(r2, M.wet, h * .004, .5) + fill(r, M.wet, .6); }
  if (kind === "lid") on += fill(U([[.06, .1], [.4, .02], [.62, .04], [.4, .09], [.12, .2]]), E.yellowL, .5) + fill(U([[.8, .86], [.95, .7], [.97, .78], [.86, .92]]), E.yellowL, .4);
  return { svg: `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${bg}${her}${on}${line(d, E.ink, lw * 3.4, .5)}${line(d, E.ink, lw * 1.4)}</g>`, light: young ? "" : q.light, d, box: b, at: q.at };
}
