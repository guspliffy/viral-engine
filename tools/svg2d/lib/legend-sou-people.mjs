// The Soucouyant: THE PEOPLE, posed. Opus 5.6, 28 Dec 2026.
// ============================== USAGE ==============================
//   import * as PP from "./legend-sou-people.mjs";   per frame: SL.resetIds(); PP.resetIds(); SL.mood(..);   pure functions of their options
//   person({ who, x, y, k, yaw, t, pose, hands, expr, .. }) -> { front, hands, svg, at }      who: gran eli baker teacher mother girl oldwoman man c1..c10.   x, y = middle of the head, k = px per head height. Draw front, then what lies between body and arms, then hands.
//   pose: stand | walk (step) | sit | kneel (low 0..1)      yaw, headYaw, turn (body away from the head's yaw), roll, pitch, bow (forward), lean, legs false
//   hands: { L, R } = SCREEN side: { at: [x, y] px  or  p: [x, y] head heights from the head, z (toward us), pose, aim [x, y, z], palm "us" | "away" | "up" | "down" | [x, y, z], view "back" | "palm", pole, over false = the arm lies in the front layer, held(p, k) -> svg, scale } | { free: true }.   Nothing given = it hangs.
//   expr, look, talk, blink, tear, idle 0..1, shake 0..1, sweat      gran: seam, fire, cracks 0..1      eli: open, marks 0..1 (the burst collar)      mother: sleeves "up"
//   lamp: { m, to, a }   = in another light (legend-sou-look.mjs tinted), black = { a: .94, to: "#0a0a0c" }
// ===================================================================
import * as SL from "./legend-sou-look.mjs";
import * as BP from "./legend-br-people.mjs";
import { PEOPLE_KIT } from "./legend-bn-people.mjs";
import { head, holdOf, skinOf } from "./folklore/cast/sou-heads.mjs";
import { bodyHand } from "./folklore/cast/bn-hands.mjs";
import { MAKE } from "./folklore/base/people/soucouyant.mjs";
import { solved } from "./folklore/base/figure.mjs";
import { unit, sub } from "./kit/skeleton.mjs";
const { lerp, clamp } = SL, { walk0, sit0, kneel0 } = BP.POSE_KIT, { thrift, short, LIKE } = PEOPLE_KIT, D2R = Math.PI / 180;
export const resetIds = BP.resetIds; export { head, skinOf };
const SEED = { gran: 3, eli: 5, baker: 7, teacher: 11, mother: 2, girl: 9, oldwoman: 13, man: 17 };
const POSES = { stand: {}, walk: { kit: (P, p, z, o) => walk0(P, z, o, o.stride ?? 1), swing: .5 }, sit: { kit: (P, p, z) => sit0(p, z) }, kneel: { kit: (P, p, z, o) => kneel0(p, z, o.low ?? 0) } };
function dress(st, o, over = {}) {
  const who = st.P.wears; for (const S of ["L", "R"]) { const h = st.hands?.[S]; if (!h) continue; const thing = h.thing; delete h.thing; const q = h.opts ?? {}, side0 = S === "L" ? 1 : -1; if (over[S] === "wrist") { h.parts = () => ({ under: "", thumb: "", T: (p) => p }); continue; }
    h.parts = (cam) => { const { J } = solved(st), w = cam.px(J["wrist" + S]), fore = cam.dir(unit(sub(J["wrist" + S], J["elbow" + S]))), ad = cam.dir(h.aim), al = Math.hypot(...ad), ang = Math.atan2(ad[1], ad[0]), pz = h.palm ? cam.z(h.palm) : 0, view = q.view ?? (pz > .15 ? "palm" : "back"), side = view === "palm" ? side0 : -side0, k = cam.k;
      const b = bodyHand({ x: w[0], y: w[1], ang: ang / D2R - (side < 0 ? 180 : 0), side, k, len: st.P.handLen * lerp(.78, 1, clamp(al * 1.2)), pose: q.pose ?? h.pose, ...(q.to ?? h.to ? { to: q.to ?? h.to, u: h.u ?? 0 } : {}), skin: st.P.skin(st), fdir: Math.atan2(fore[1], fore[0]) / D2R, view, child: (who === "eli" || who === "girl"), lt: cam.lt ?? 1, t: o.t ?? 0, scale: q.scale, ...(q.more ?? {}) });
      const it = thing ? thing(b.at.grip, st.P.handLen * k * .9, ang / D2R) : ""; return { under: b.under + it, thumb: b.over, T: ([x, y]) => [w[0] + x, w[1] + y] }; }; }
}
export function person(o) {
  if (o.lamp) { const { lamp, ...r } = o; return SL.tinted(lamp, () => person(r)); }
  const who = o.who, make = MAKE[who]; if (!make) throw new Error(`sou people: nobody called "${who}"`); const pose = o.pose ?? "stand", D = { ...(POSES[pose] ?? {}) }; if (!POSES[pose]) throw new Error(`sou people: no pose "${pose}"`);
  let hands; if (o.hands) { hands = {}; for (const S in o.hands) { const h = o.hands[S]; if (!h) continue; if (h.free) { hands[S] = h; continue; } const at = h.at ?? [o.x + h.p[0] * o.k, o.y + h.p[1] * o.k]; hands[S] = { ...h, at, ...(h.pose ? { pose: LIKE[h.pose] ?? h.pose } : {}), ...(h.to ? { to: LIKE[h.to] ?? h.to } : {}), opts: { pose: h.pose, to: h.to, ...(h.view ? { view: h.view } : {}), scale: h.scale, more: h.more } }; } }
  if (D.swing && !hands) D.hands = () => ({});
  const headOpts = {}; for (const q of ["seam", "fire", "cracks", "sweat", "hat", "empty"]) if (o[q] !== undefined) headOpts[q] = o[q];
  const z = { ...o, who, poseDef: D, make, makeOpts: { apron: o.apron, open: o.open, marks: o.marks, sleeves: o.sleeves }, headOpts, hold: holdOf(o.expr), dress, hands, seed: o.seed ?? SEED[who] ?? +who.slice(1) * 3, bob: 0, idle: o.idle ?? 1, drape: "none" };
  const r = BP.person(z), cut = "<g class='-'/>", ov = r.at.over ?? ""; delete r.at.over; const all = short(thrift(r.front + ov + cut + r.hands)), i = all.indexOf(cut), front = all.slice(0, i), hnd = all.slice(i + cut.length); return { front, hands: hnd, svg: front + hnd, at: r.at, miss: r.miss };
}
