// Black-Eyed Children: the shared kit (B0). Slice builders read ONLY this header.
//   import * as K from "../kit.mjs";   K.BW K.LB K.BH K.BD K.BC K.BP K.BE (the libs), K.light K.bekBody K.put K.frame K.closet K.set K.breathCheck
//
// K.put(v, who, [x, y], heading, h = -8 if x < 0 else 0, yaw = null) -> BW.place (a screen `at` { x, y, k, yaw, z }); yaw overrides the screen yaw.
// K.light(v, svg, a = 1)     S.light cut away from the outdoors (door / window opening; with cut "front": all right of the hinge line).
// K.bekBody(D, at, sit)      the coded girl as a body for BP.blanket.
// K.set(v, t, o) -> { S, O, D, W }   the hall, outside, door, window of a frame (BH.hall, BD.outside, BD.door, BD.win); K.frame builds it itself
//   unless slots.set is given (build it first when you need S.at / D.at points for hands, then pass it back: the ids stay stable).
//   o = { hall {BH.hall opts: lamps [1,1,1], moon, snowIn, closet, wind, room, max}, out {BD.outside opts: wind (-.3), prints, printEnd, printN, heap, moon},
//         door {BD.door opts: open (0 shut, 8.8 chain, 100 wide), chain "on"|"off", bolt, jam}, win {BD.win opts: prints}, heads [[x0,y0,x1,y1]...] (head boxes: no near flakes there; June, Sam, the children) }
//   Defaults: hall.max .5 (use .3 with a blanket, 1 for an empty hall), hall.dress false is NOT set (marks on), door dressSet only door + doorPanel (o.dressDoor false = off).
// K.frame(v, t, slots) -> svg body (no root, no defs, no captions). slots (all optional; every one is an svg string or an array of strings, drawn in this order):
//   set                 a K.set() result (else built from slots.hall / out / door / win / heads exactly as K.set takes them)
//   far                 outside people beyond the porch (x < -150)
//   porch               outside people on the porch, the blanket heap  (then O.porch is drawn BEFORE this: O.far, far, O.porch, porch, O.near)
//   (then S.floor, castShadow of each inside person, S.back, O.heap)
//   afterBack           after S.back / O.heap, before D.behind
//   afterWin            after the window glass + frame, before S.chart
//   afterChart          after S.chart, before D.leaf
//   afterLeaf           after D.leaf (before S.mid)     afterMid after S.mid (before D.front)     afterDoor after D.front, before the light
//   (the light K.light(v, S.light, la) is drawn right after S.back, before the heap, door and window: la = slots.la, default 1; slots.light = false to skip)
//   inside   [{ svg, foot: [x, y], pre?, post?, shadow? = .34, lamp?, behind?, nocast? }]  inside people FAR TO NEAR as you list them: castShadow(svg, foot) is drawn for each
//            under the whole row (kit does it, `pre` = blanket back / prop under the body, `svg` = the body, `post` = blanket front, props, hands). shadow 0 or nocast: none.
//   breath              breath svg (BP.breath ...)      front  S.front-type overlay (never over a face)      
//   outsideLast         SHOT 5A ONLY: the two outside children drawn LAST (after front, breath), before the grade
//   Then grade, vignette, grain (K.frame adds LB.grade() + LB.vignette() + LB.grain(grain seed t-based); slots.plain true = none).
//   K.frame also pushes slots.heads to nothing else; it sets K.last = { S, O, D, W }.
// K.closet(v, t, slots) -> svg body.  Same set as K.frame (slots.set | hall / out / door / win / heads; far / porch outside people: the slit view of 35 sees the yard), then the closet.
//   slots: closet {BC.closet opts: press, shadow {x,w,top}, moon, pitch, shake, seed}, fingers {BC.fingers opts} | null, la (K.light strength, default 1; light drawn if slots.light !== false),
//   afterHall (after the hall's D.front, before the light), afterBack (after C.back), afterSlats (after F.front, before C.coats), inside [{ svg, stripes?: { at, a, faces } , shadow }] far to near (stripes via BC.stripes of the same svg;
//   stripes: false = none; default a .5 at `at` if the entry gives `at`), shape (the dim girl / shape, drawn after inside: give it as { svg, stripes? }), coatsFront is drawn after the people,
//   breath, front, plain. Order: hall slots 1-3, C.back, F.behind, C.slats, F.front, C.coats, BC.dark(), inside (+stripes), shape, C.coatsFront, breath, front, grade, vignette, grain.
// K.june(mood = "lamp", { white = 0, side = 1 }) / K.sam(mood, { side })  -> the preset with this mood's fine light, ONE object per setting (keep it: actor(K.june("dark"), { dir: 1 })). white 0..1 = her LEFT hand frozen white
//   (1 from 47.15 on in every shot to the end; the frost ferns on it are BE.frostWay on top). side -1 | 1 = which side the open door / window is on (snow mood only: the light comes from there).
//   Draw them ONLY with drawLayered (or drawSib): K.drawLayered is re-exported.
// K.sil(svg, col = "#0c1030", a = 1)  a flat silhouette of ANY drawn person (drawLayered / drawSib svg): the same outline, one colour, no inner lines; use it for every shadow on a door or behind the slats (never hand-made shapes).
// K.breathCheck() -> throws unless BP.breathLog() holds only "june" and "sam" (call it at the end of a slice's draw or in your check).
// Everything is deterministic: ids are reset by the board once per svg (resetIds, LB.resetIds, BP.breathReset).
import * as BW from "../../../../tools/svg2d/lib/legend-bek-world.mjs";
import * as LB from "../../../../tools/svg2d/lib/legend-bek-look.mjs";
import * as BH from "../../../../tools/svg2d/lib/legend-bek-hall.mjs";
import * as BD from "../../../../tools/svg2d/lib/legend-bek-door.mjs";
import * as BC from "../../../../tools/svg2d/lib/legend-bek-closet.mjs";
import * as BP from "../../../../tools/svg2d/lib/legend-bek-props.mjs";
import * as BE from "../../../../tools/svg2d/lib/folklore/cast/black-eyed.mjs";
import { castShadow, dressSet } from "../../../../tools/svg2d/lib/folklore/finish.mjs";
import { preset } from "../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
export { drawLayered } from "../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
export { BW, LB, BH, BD, BC, BP, BE };

// the hall light: under every person and only on the inside of the house
export function light(v, svg, a = 1) {
  const c = BW.camera(v), D = BW.PLAN.DOOR, W = BW.PLAN.WINDOW, id = LB.uid("inl");
  const p = (q) => { const z = c.poly(q, 6); return z.length > 2 ? "M" + z.map((e) => e.map((n) => n.toFixed(1)).join(",")).join("L") + "Z" : ""; };
  const d = (v.cut ?? []).includes("front") ? `M0,0H${c.project([0, D.y1, 100]).x.toFixed(1)}V1920H0Z`
    : "M0,0H1080V1920H0Z" + p([[0, D.y0, 0], [0, D.y1, 0], [0, D.y1, D.h], [0, D.y0, D.h]]) + p([[0, W.y0, W.h0], [0, W.y1, W.h0], [0, W.y1, W.h1], [0, W.y0, W.h1]]);
  return `<clipPath id="${id}"><path clip-rule="evenodd" d="${d}"/></clipPath><g clip-path="url(#${id})" opacity="${a}">${svg}</g>`;
}
// the coded girl as a body for BP.blanket (her pts use { L, R } pairs, the blanket wants sL, sR ...)
export const bekBody = (D, at, sit = false) => { const p = D.pts; return { k: at.k, hh: 23.5, yaw: at.yaw, sL: p.shoulder.L, sR: p.shoulder.R, neck: p.neck, head: p.head, pelvis: p.pelvis, floor: at.y, handL: p.hand.L, handR: p.hand.R,
  wrL: p.wrist.L, wrR: p.wrist.R, elbL: p.elbow.L, elbR: p.elbow.R, kneeL: p.knee.L, kneeR: p.knee.R, sit }; };   // draw: B.back, D.back, D.body, B.front, D.front
export const put = (v, who, at, heading, h = at[0] < 0 ? -8 : 0, yaw = null) => { const q = BW.place(v, { who, at, h, yaw: heading }); if (yaw != null) q.yaw = yaw; return q; };

const WHO = new Map(), mixHex = (a, b, u) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - u) + parseInt(b.slice(i, i + 2), 16) * u).toString(16).padStart(2, "0")).join("");
function who(name, owner, mood, o = {}) {
  const key = [name, mood, o.white ?? 0, o.side ?? 1].join(); if (WHO.has(key)) return WHO.get(key);
  const light = mood === "dark" ? { from: [0.8, -0.4], col: LB.E.snowGlow, a: 0.3 } : mood === "snow" ? { from: [0.8 * (o.side ?? 1), -0.4], col: LB.E.snowGlow, a: 0.45 } : { from: [-0.6, -0.7], col: LB.E.lamp, a: 0.4 };
  const p = preset(name, { owner, fine: { light } });
  if (o.white) p.id = { ...p.id, handSkin: { L: mixHex(p.colours.skin, "#d3dbe6", 0.6 * o.white + 0.25 * o.white) } };
  WHO.set(key, p); return p;
}
export const june = (mood = "lamp", o) => who("girl-june", "june", mood, o), sam = (mood = "lamp", o) => who("boy-sam", "sam", mood, o);

const J = (a) => (a == null ? "" : Array.isArray(a) ? a.join("") : a);
export let last = null;

export function set(v, t, o = {}) {
  const heads = o.heads ?? [];
  const S = BH.hall(v, t, { max: 0.5, ...(o.hall ?? {}) });
  const O = BD.outside(v, t, { wind: -0.3, faces: heads, ...(o.out ?? {}) });
  const D = BD.door(v, t, { open: 0, chain: "on", bolt: 0, jam: 0, ...(o.door ?? {}) });
  if (o.dressDoor !== false && D.leaf) D.leaf = dressSet(D.leaf, LB.M, { map: { door: "wood", doorPanel: "wood" }, budget: 40, min: 20, a: 0.7 });
  const W = BD.win(v, t, o.win ?? {});
  return { S, O, D, W };
}
const cast = (list) => list.map((p) => (p.shadow === 0 || p.nocast ? "" : castShadow(p.svg, p.foot, { a: p.shadow ?? 0.34, ...(p.lamp ? { lamp: p.lamp } : {}), behind: !!p.behind }))).join("");
const finish = (t, o) => (o.plain ? "" : LB.grade() + LB.vignette() + LB.grain(Math.floor(t * 12)));

export function frame(v, t, o = {}) {
  const X = o.set ?? set(v, t, o), { S, O, D, W } = X; last = X;
  const ins = o.inside ?? [];
  let s = O.far + J(o.far) + O.porch + J(o.porch) + O.near;
  s += S.floor + cast(ins) + S.back + (o.light !== false ? light(v, S.light, o.la ?? 1) : "") + O.heap + J(o.afterBack) + D.behind + W.glass + W.frame + J(o.afterWin) + ((v.cut ?? []).includes("front") ? "" : S.chart) + J(o.afterChart) + D.leaf + J(o.afterLeaf) + S.mid + J(o.afterMid) + D.front + J(o.afterDoor);
  s += ins.map((p) => (p.pre ?? "") + p.svg + (p.post ?? "")).join("") + J(o.breath) + J(o.front) + J(o.outsideLast);
  return s + finish(t, o);
}

export function closet(v, t, o = {}) {
  const X = o.set ?? set(v, t, o), { S, O, D, W } = X, C = BC.closet(v, t, o.closet ?? {});
  const F = o.fingers ? BC.fingers(v, t, o.fingers) : { behind: "", front: "" };
  const ins = o.inside ?? [];
  const slit = (v.cut ?? []).includes("closetSlit") || v.name === "CLOSET-SLIT";   // only the slit view of 30 / 35 sees the yard and the floor; the other closet views leave them out (300 KB a frame)
  let s = slit ? O.far + J(o.far) + O.porch + J(o.porch) + O.near + S.floor : "";
  s += S.back + (o.light !== false ? light(v, S.light, o.la ?? 1) : "") + (slit ? O.heap : "") + J(o.afterBack0) + D.behind + W.glass + W.frame + ((v.cut ?? []).includes("front") ? "" : S.chart) + D.leaf + S.mid + D.front + J(o.afterHall);
  s += C.back + J(o.afterBack) + F.behind + C.slats + F.front + J(o.afterSlats) + C.coats + BC.dark();
  const st = (p) => (p.stripes === false || !(p.stripes || p.at) ? "" : BC.stripes(() => p.svg, v, t, { at: p.at, ...(p.stripes || {}) }));
  s += ins.map((p) => (p.pre ?? "") + p.svg + (p.post ?? "") + st(p)).join("");
  if (o.shape) s += o.shape.svg + st(o.shape);
  s += C.coatsFront + J(o.breath) + J(o.front);
  last = { S, O, D, W, C, F };
  return s + finish(t, o);
}
export const sil = (svg, col = "#0c1030", a = 1) => `<g${a < 1 ? ` opacity="${a}"` : ""}>${svg.replace(/<path d="M-99999[^>]*\/>/g, "").replace(/<(radial|linear)Gradient[\s\S]*?<\/\1Gradient>/g, "").replace(/<clipPath[^>]*>[\s\S]*?<\/clipPath>/g, "").replace(/<path[^>]* fill="none"[^>]* stroke-width="[012](\.\d+)?"[^>]*\/>/g, "").replace(/ (id|clip-path|mask|filter|opacity|style)="[^"]*"/g, "").replace(/<use [^>]*\/>/g, "").replace(/ (fill|stroke)="(?!none)[^"]*"/g, ` $1="${col}"`)}</g>`;
export function breathCheck() { const bad = BP.breathLog().filter((e) => { const w = typeof e === "string" ? e : e.owner ?? e.who; return w !== "june" && w !== "sam"; }); if (bad.length) throw new Error("breath for " + JSON.stringify(bad)); return true; }
