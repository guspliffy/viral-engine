// The Pied Piper (new film): THE LIVING, posed. Opus 5.6, 30 Dec 2026. Same machine as Rozafa's and Snow White's people.
// ============================== USAGE ==============================
//   person({ who, x, y, k, yaw, t, pose, hands, feet, expr, .. }) -> { front, hands, svg, at }      who: le ma nm nw n3 n4 k1..k5.   x, y = middle of the head, k = px per head height. Draw front, then what lies between body and arms, then hands.
//   pose: stand | walk (step) | sit | kneel (low 0..1)      yaw, headYaw, turn, roll, pitch, bow (forward), lean
//   hands: { L, R } = SCREEN side: { at: [x, y] px  or  p: [x, y] head heights from the head, z (toward us), pose, aim, palm "us" | "away" | "up" | "down", view, over false, held(p, k), scale }.  NEVER { free: true }: that person has no arm.
//   feet: { mode: "stand" | "dance" | "tap" | "walk" | "none", t (film time, for the beat), wild 0..1, hop, lift (feet off the floor, x foot), dx }     at.feet = [{ ankle, heel, ball, tip }]
//   sizes that fit together (k): Lena .92 of a grown-up's number.   ma: shawl false, mud 0..1.   lamp: { m, to, a } = in another light (tinted)
// ===================================================================
import * as PP from "./legend-ph-look.mjs";
import * as BP from "./legend-br-people.mjs";
import { PEOPLE_KIT } from "./legend-bn-people.mjs";
import { head, holdOf, skinOf } from "./folklore/cast/ph-heads.mjs";
import { bodyHand } from "./folklore/cast/bn-hands.mjs";
import { MAKE, FEET, heart } from "./folklore/base/people/pied-piper-hamelin.mjs";
import { solved } from "./folklore/base/figure.mjs";
import { unit, sub } from "./kit/skeleton.mjs";
const { lerp, clamp, M } = PP, { walk0, sit0, kneel0 } = BP.POSE_KIT, { thrift, short, LIKE } = PEOPLE_KIT, D2R = Math.PI / 180;
export const resetIds = BP.resetIds; export { head, skinOf, heart, bodyHand };
const SEED = { le: 3, ma: 9, nm: 11, nw: 13, n3: 15, n4: 17, k1: 19, k2: 21, k3: 23, k4: 25, k5: 27 };
const CUFF = { le: "cream", ma: null, nm: "nA", nw: "nB", n3: "nC", n4: "nB", k1: "nA", k2: "cream", k3: "nB", k4: "nC", k5: "lin" };
const POSES = { stand: {}, walk: { kit: (P, p, z, o) => walk0(P, z, o, o.stride ?? 1), swing: .5 }, sit: { kit: (P, p, z) => sit0(p, z) }, kneel: { kit: (P, p, z, o) => kneel0(p, z, o.low ?? 0) } };
function dress(st, o, over = {}) {
  const who = o.who; for (const S of ["L", "R"]) { const h = st.hands?.[S]; if (!h) continue; const thing = h.thing; delete h.thing; const q = h.opts ?? {}, side0 = S === "L" ? 1 : -1; if (over[S] === "wrist") { h.parts = () => ({ under: "", thumb: "", T: (p) => p }); continue; }
    h.parts = (cam) => { const { J } = solved(st), w = cam.px(J["wrist" + S]), fore = cam.dir(unit(sub(J["wrist" + S], J["elbow" + S]))), ad = cam.dir(h.aim), al = Math.hypot(...ad), ang = Math.atan2(ad[1], ad[0]), pz = h.palm ? cam.z(h.palm) : 0, view = q.view ?? (pz > .15 ? "palm" : "back"), side = view === "palm" ? side0 : -side0, k = cam.k;
      const b = bodyHand({ x: w[0], y: w[1], ang: ang / D2R - (side < 0 ? 180 : 0), side, k, len: st.P.handLen * lerp(.78, 1, clamp(al * 1.2)), pose: q.pose ?? h.pose, ...(q.to ?? h.to ? { to: q.to ?? h.to, u: h.u ?? 0 } : {}), skin: st.P.skin(st), fdir: Math.atan2(fore[1], fore[0]) / D2R, view, child: who === "le" || who[0] === "k", lt: cam.lt ?? 1, t: o.t ?? 0, scale: q.scale, ...(q.more ?? {}) });
      const it = thing ? thing(b.at.grip, st.P.handLen * k * .9, ang / D2R) : ""; const HL = st.P.handLen * k, ux = Math.cos(ang), uy = Math.sin(ang), fl = Math.hypot(fore[0], fore[1]), fw = clamp((fl - .15) / .35), fx = lerp(ux, fore[0] / (fl || 1), fw), fy = lerp(uy, fore[1] / (fl || 1), fw), fn = Math.hypot(fx, fy) || 1, cx = fx / fn, cy = fy / fn, Q = (u, v) => [w[0] + (u * cx - v * cy) * HL, w[1] + (u * cy + v * cx) * HL], c1 = M[CUFF[who]], r1 = (p) => p.map((v) => Math.round(v * 10) / 10).join(" "), lw = Math.max(2.4, .016 * k);
      const cuff = CUFF[who] && (q.at || h.at2d || (o.hands?.[S === "L" ? "R" : "L"]) || o.hands?.[S]) ? `<path d="M${r1(Q(-.02, -.27))}L${r1(Q(-.75, -.36))}Q${r1(Q(-1.0, 0))} ${r1(Q(-.75, .36))}L${r1(Q(-.02, .27))}Q${r1(Q(.05, 0))} ${r1(Q(-.02, -.27))}Z" fill="${c1}"/><path d="M${r1(Q(-.6, -.35))}L${r1(Q(-.02, -.27))}Q${r1(Q(.05, 0))} ${r1(Q(-.02, .27))}L${r1(Q(-.6, .35))}" fill="none" stroke="${PEOPLE_KIT.INK ?? "#1c1424"}" stroke-width="${Math.round(lw * 10) / 10}" stroke-linecap="round" stroke-linejoin="round"/>` : "";
      return { under: b.under + it, thumb: b.over + cuff, T: ([x, y]) => [w[0] + x, w[1] + y] }; }; }
}
export function person(o) {
  if (o.lamp) { const { lamp, ...r } = o; return PP.tinted(lamp, () => person(r)); }
  const who = o.who, make = MAKE[who]; if (!make) throw new Error(`pp people: nobody called "${who}"`); const pose = o.pose ?? "stand", D = { ...(POSES[pose] ?? {}) }; if (!POSES[pose]) throw new Error(`pp people: no pose "${pose}"`);
  let hands; if (o.hands) { hands = {}; for (const S in o.hands) { const h = o.hands[S]; if (!h) continue; if (h.free) { hands[S] = h; continue; } const at = h.at ?? [o.x + h.p[0] * o.k, o.y + h.p[1] * o.k]; hands[S] = { ...h, at, ...(h.pose ? { pose: LIKE[h.pose] ?? h.pose } : {}), ...(h.to ? { to: LIKE[h.to] ?? h.to } : {}), opts: { pose: h.pose, to: h.to, ...(h.view ? { view: h.view } : {}), scale: h.scale, more: h.more } }; } }
  if (D.swing && !hands) D.hands = () => ({});
  const headOpts = {}; for (const q of ["plaitSide", "plaitLen"]) if (o[q] !== undefined) headOpts[q] = o[q];
  const z = { ...o, who, poseDef: D, make, makeOpts: { feet: { t: o.t ?? 0, mode: pose === "walk" ? "walk" : "stand", ...(o.feet ?? {}) }, shawl: o.shawl, mud: o.mud }, headOpts, hold: holdOf(o.expr), dress, hands, seed: o.seed ?? SEED[who] ?? 3, bob: 0, idle: o.idle ?? 1, drape: "none" };
  FEET.log.length = 0; const r = BP.person(z), cut = "<g class='-'/>", ov = r.at.over ?? ""; delete r.at.over; const all = short(thrift(r.front + ov + cut + r.hands)), i = all.indexOf(cut), front = all.slice(0, i), hnd = all.slice(i + cut.length); return { front, hands: hnd, svg: front + hnd, at: { ...r.at, feet: FEET.log.slice() }, miss: r.miss };
}
