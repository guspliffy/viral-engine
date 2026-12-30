// The Evil Eye: THE LIVING, posed. Opus 5.6, 30 Dec 2026. Same machine as Rozafa's people.
// ============================== USAGE ==============================
//   person({ who, x, y, k, yaw, t, pose, hands, expr, .. }) -> { front, hands, svg, at }      who: elena mama gran g1 g2 g3.   x, y = middle of the head, k = px per head height. Draw front, then what lies between body and arms (the baby), then hands.
//   elena: hair: "day" (yellow dress) | "night" (nightdress).  mama: undone 0..1.  eye3 / lids: see ee-heads
//   pose: stand | walk (step) | sit | kneel (low 0..1)      yaw, headYaw, turn, roll, pitch, bow (forward), lean, legs false
//   hands: { L, R } = SCREEN side: { at: [x, y] px  or  p: [x, y] head heights from the head, z (toward us), pose, aim, palm "us" | "away" | "up" | "down", view, over false, held(p, k), scale } | { free: true }
//   The baby: ee-baby.mjs
// ===================================================================
import * as SL from "./legend-ee-look.mjs";
import * as BP from "./legend-br-people.mjs";
import { PEOPLE_KIT } from "./legend-bn-people.mjs";
import { head, holdOf, skinOf } from "./folklore/cast/ee-heads.mjs";
import { bodyHand } from "./folklore/cast/bn-hands.mjs";
import { MAKE } from "./folklore/base/people/evil-eye.mjs";
import { solved } from "./folklore/base/figure.mjs";
import { unit, sub } from "./kit/skeleton.mjs";
import { baby } from "./legend-ee-baby.mjs";
const { lerp, clamp, M } = SL, { walk0, sit0, kneel0 } = BP.POSE_KIT, { thrift, short, LIKE } = PEOPLE_KIT, D2R = Math.PI / 180;
export const resetIds = BP.resetIds; export { head, skinOf };
const SEED = { elena: 3, mama: 5, gran: 9, g1: 7, g2: 11, g3: 13 };
const POSES = { stand: {}, walk: { kit: (P, p, z, o) => walk0(P, z, o, o.stride ?? 1), swing: .5 }, sit: { kit: (P, p, z) => sit0(p, z) }, kneel: { kit: (P, p, z, o) => kneel0(p, z, o.low ?? 0) } };
function dress(st, o, over = {}) {
  const who = st.P.wears; for (const S of ["L", "R"]) { const h = st.hands?.[S]; if (!h) continue; const thing = h.thing; delete h.thing; const q = h.opts ?? {}, side0 = S === "L" ? 1 : -1; if (over[S] === "wrist") { h.parts = () => ({ under: "", thumb: "", T: (p) => p }); continue; }
    h.parts = (cam) => { const { J } = solved(st), w = cam.px(J["wrist" + S]), fore = cam.dir(unit(sub(J["wrist" + S], J["elbow" + S]))), ad = cam.dir(h.aim), al = Math.hypot(...ad), ang = Math.atan2(ad[1], ad[0]), pz = h.palm ? cam.z(h.palm) : 0, view = q.view ?? (pz > .15 ? "palm" : "back"), side = view === "palm" ? side0 : -side0, k = cam.k;
      const b = bodyHand({ x: w[0], y: w[1], ang: ang / D2R - (side < 0 ? 180 : 0), side, k, len: st.P.handLen * lerp(.78, 1, clamp(al * 1.2)), pose: q.pose ?? h.pose, ...(q.to ?? h.to ? { to: q.to ?? h.to, u: h.u ?? 0 } : {}), skin: st.P.skin(st), fdir: Math.atan2(fore[1], fore[0]) / D2R, view, child: who.startsWith("elena"), lt: cam.lt ?? 1, t: o.t ?? 0, scale: q.scale, old: who === "g3" ? .8 : 0, ...(q.more ?? {}) });
      const it = thing ? thing(b.at.grip, st.P.handLen * k * .9, ang / D2R) : ""; const HL = st.P.handLen * k, fa = Math.atan2(fore[1], fore[0]), fl0 = Math.hypot(fore[0], fore[1]), ux = Math.cos(fl0 > .25 ? fa : ang), uy = Math.sin(fl0 > .25 ? fa : ang), Q = (u, v) => [w[0] + (u * ux - v * uy) * HL, w[1] + (u * uy + v * ux) * HL], c1 = { elena: M.skElS, elenaN: M.ivory, mama: M.petrol, gran: M.shawl, g1: M.greenD }[who] ?? M.shirt, r1 = (p) => p.map((v) => Math.round(v * 10) / 10).join(" "), lw = Math.max(2.4, .016 * k);
      const cuff = who === "elena" ? "" : q.at || h.at2d || (o.hands?.[S === "L" ? "R" : "L"]) || o.hands?.[S] ? `<path d="M${r1(Q(-.02, -.27))}L${r1(Q(-.5, -.34))}Q${r1(Q(-.6, 0))} ${r1(Q(-.5, .34))}L${r1(Q(-.02, .27))}Q${r1(Q(.05, 0))} ${r1(Q(-.02, -.27))}Z" fill="${c1}"/><path d="M${r1(Q(-.42, -.33))}L${r1(Q(-.02, -.27))}Q${r1(Q(.05, 0))} ${r1(Q(-.02, .27))}L${r1(Q(-.42, .33))}" fill="none" stroke="${PEOPLE_KIT.INK ?? "#1c1424"}" stroke-width="${Math.round(lw * 10) / 10}" stroke-linecap="round" stroke-linejoin="round"/>` : "";
      return { under: b.under + it, thumb: b.over + cuff, T: ([x, y]) => [w[0] + x, w[1] + y] }; }; }
}
export function person(o) {
  if (o.lamp) { const { lamp, ...r } = o; return SL.tinted(lamp, () => person(r)); }
  const who = o.who, make = MAKE[who === "elena" && o.hair === "night" ? "elenaN" : who]; if (!make) throw new Error(`ee people: nobody called "${who}"`); const pose = o.pose ?? "stand", D = { ...(POSES[pose] ?? {}) }; if (!POSES[pose]) throw new Error(`ee people: no pose "${pose}"`);
  let hands; if (o.hands) { hands = {}; for (const S in o.hands) { const h = o.hands[S]; if (!h) continue; if (h.free) { hands[S] = h; continue; } const at = h.at ?? [o.x + h.p[0] * o.k, o.y + h.p[1] * o.k]; hands[S] = { ...h, at, ...(h.pose ? { pose: LIKE[h.pose] ?? h.pose } : {}), ...(h.to ? { to: LIKE[h.to] ?? h.to } : {}), opts: { pose: h.pose, to: h.to, ...(h.view ? { view: h.view } : {}), scale: h.scale, more: h.more } }; } }
  if (D.swing && !hands) D.hands = () => ({});
  const headOpts = {}; for (const q of ["hair", "undone", "fresh", "lids", "eye3"]) if (o[q] !== undefined) headOpts[q] = o[q];
  const z = { ...o, who, poseDef: D, make, makeOpts: {}, headOpts, hold: holdOf(o.expr), dress, hands, seed: o.seed ?? SEED[who] ?? 3, bob: 0, idle: o.idle ?? 1, drape: "none" };
  const r = BP.person(z), cut = "<g class='-'/>", ov = r.at.over ?? ""; delete r.at.over; const all = short(thrift(r.front + ov + cut + r.hands)), i = all.indexOf(cut), front = all.slice(0, i), hnd = all.slice(i + cut.length); return { front, hands: hnd, svg: front + hnd, at: r.at, miss: r.miss };
}

// somebody (Mama) holds him: his head in the crook of one arm (side 1 = screen right, -1 = left), that arm behind him, the other arm across him.   o.baby = everything of baby(); u, v = his head from hers in her head heights
// -> { svg, back (all before his head), at (hers), b (his at) }     over: svg drawn between him and her front hand
export function holds(o) {
  const { baby: q, side: s = 1, u = .5, v = 1.42, tilt = 26, over, ...m } = o, k = m.k, kb = (q.size ?? .74) * k, B = baby({ x: m.x + s * u * k, y: m.y + v * k, k: kb, ang: 90 + s * tilt, len: 2.1, t: m.t ?? 0, ...q }), S = s > 0 ? "R" : "L", N = s > 0 ? "L" : "R", T = B.at.T, far = q.farHand ?? [-s * .1, 1.55], near = q.nearHand ?? [s * .08, 1.05];
  const p = person({ who: "mama", ...m, hands: { [S]: { at: T(...far), z: .55, pose: "hold", aim: [-s, .3, .2], palm: "up", over: false }, [N]: m.hands?.[N] ?? { at: T(...near), z: 1.35, pose: "cover", aim: [s, -.12, .1], palm: "away" }, ...(m.hands?.[S] ? { [S]: m.hands[S] } : {}) } });
  return { svg: p.front + B.svg + (over ?? "") + p.hands, front: p.front, hands: p.hands, B, at: p.at, b: B.at };
}
