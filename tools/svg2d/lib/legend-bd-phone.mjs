// Only in the mirror: THE PHONE and all it shows (girl's room, small picture). A3, 23 Dec 2026. (contract, simple drawing; the real one follows, same names)
// ============================== USAGE ==============================
//   import { phone, girlRoom, smallPicture, SCREEN } from "./legend-bd-phone.mjs";      numbers = BP.VIEWS.PHONE / SMALL
//   phone(t, { state: "ring" | "call" | "frozen" | "awake", lit: 0..1, ring: 0..1, girl: { pose, u, expr, look, talk, blink, near }, small: {...smallPicture's o} | null, frozenAt: t }) -> { back, front, spill, at }
//     draw: ... dash, back (phone + picture + glare), front (holder jaws), spill (screen-blended light on the dash; LAST) ; at = { screen, small, sticker }
//     to put it small into another view (POV 26): `<g transform="translate() scale()">${back + front}</g>`
//   girlRoom(t, { rect: [x0, y0, x1, y1] }) -> { back, front }     back = room behind her, front = blanket over her legs
//   smallPicture(t, { frame: "small" | "full", driver, woman, lady, true: 0..1, mood }) -> { svg, at }
//     driver, woman, lady = SLOTS: (p) => svg, called with p = { x, y, k, yaw } from the plan; woman left out = my womanBody("behindHim", p + womanOpts); true >= .5 shows lady instead of woman (hard switch)
import * as BD from "./legend-bd-look.mjs";
import * as BP from "./legend-bd-plan.mjs";
import { girlBody, womanBody } from "./folklore/cast/bd-women.mjs";
const { M, E } = BD;
export const SCREEN = BP.VIEWS.PHONE.screen;
const R = (b, f, r = 0) => `<rect x="${b.x0}" y="${b.y0}" width="${b.x1 - b.x0}" height="${b.y1 - b.y0}" rx="${r}" fill="${f}" stroke="${E.ink}" stroke-width="6"/>`;
export function girlRoom(t, o = {}) { const [x0, y0, x1, y1] = o.rect ?? [SCREEN.x0, SCREEN.y0, SCREEN.x1, SCREEN.y1]; return { back: R({ x0, y0, x1, y1 }, M.wall), front: "" }; }
export function smallPicture(t, o = {}) { const V = o.frame === "full" ? BP.VIEWS.SMALL : BP.VIEWS.PHONE, b = o.frame === "full" ? { x0: 0, x1: 1080, y0: 0, y1: 1920, r: 0 } : V.small, id = BD.uid("sp"), H = V.heads, who = (o.true ?? 0) >= .5 ? o.lady?.(H.lady) ?? "" : o.woman?.(H.woman) ?? womanBody("behindHim", { ...H.woman, t, ...(o.womanOpts ?? {}) }).svg;
  return { svg: `<clipPath id="${id}"><rect x="${b.x0}" y="${b.y0}" width="${b.x1 - b.x0}" height="${b.y1 - b.y0}" rx="${b.r}"/></clipPath><g clip-path="url(#${id})">${R(b, M.dash)}${who}${o.driver?.(H.driver) ?? ""}</g>`, at: {} }; }
export function phone(t, o = {}) { const V = BP.VIEWS.PHONE, g = girlRoom(t), sm = o.small === null ? "" : smallPicture(t, o.small ?? {}).svg; return { back: R(V.phone, M.dashS, V.phone.r) + g.back + girlBody(o.girl?.pose ?? "bed", { ...V.heads.girl, t, ...(o.girl ?? {}) }).svg + g.front + sm, front: "", spill: "", at: { screen: V.screen, small: V.small } }; }
