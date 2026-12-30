// Okiku: THE LIVING, posed. Opus 5.6, 30 Dec 2026. Same machine as Rozafa's people.
// ============================== USAGE ==============================
//   person({ who, x, y, k, yaw, t, pose, hands, expr, .. }) -> { front, hands, svg, at }      who: hana girl mama now.   x, y = middle of the head, k = px per head height. Draw front, then what lies between body and arms, then hands.
//   pose: stand | walk (step, stride) | sit | kneel (low 0..1: 1 = sits on the heels)      yaw, headYaw, turn, roll, pitch, bow (forward), lean, legs false      snow: true = scarf / shawl + straw boots       jacket: false (Hana in her gown only)
//   hands: { L, R } = SCREEN side: { at: [x, y] px  or  p: [x, y] head heights from the head, z (toward us), pose, aim, palm "us" | "away" | "up" | "down", view, over false, held(p, k), scale } | { free: true }
//   head options go through: expr look talk blink tears pale rim wind snowHead
// ===================================================================
import * as OK from "./legend-ok-look.mjs";
import * as BP from "./legend-br-people.mjs";
import { PEOPLE_KIT } from "./legend-bn-people.mjs";
import { head } from "./folklore/cast/ok-heads.mjs";
import { bodyHand } from "./folklore/cast/bn-hands.mjs";
import { MAKE, skinTones } from "./folklore/base/people/okiku.mjs";
import { solved } from "./folklore/base/figure.mjs";
import { unit, sub } from "./kit/skeleton.mjs";
const { lerp, clamp, INK } = OK, { walk0, sit0, kneel0 } = BP.POSE_KIT, { thrift, short, LIKE } = PEOPLE_KIT, D2R = Math.PI / 180;
export { head }; const SEED = { hana: 3, girl: 4, mama: 9, now: 7 };
const POSES = { stand: {}, walk: { kit: (P, p, z, o) => walk0(P, z, o, o.stride ?? 1), swing: .5 }, sit: { kit: (P, p, z) => sit0(p, z) }, kneel: { kit: (P, p, z, o) => kneel0(p, z, o.low ?? 0) } };
function dress(st, o, over = {}) {
  const who = st.P.wears, c1 = st.P.armC; for (const S of ["L", "R"]) { const h = st.hands?.[S]; if (!h) continue; const thing = h.thing; delete h.thing; const q = h.opts ?? {}, side0 = S === "L" ? 1 : -1; if (over[S] === "wrist") { h.parts = () => ({ under: "", thumb: "", T: (p) => p }); continue; }
    h.parts = (cam) => { const { J } = solved(st), w = cam.px(J["wrist" + S]), fore = cam.dir(unit(sub(J["wrist" + S], J["elbow" + S]))), ad = cam.dir(h.aim), al = Math.hypot(...ad), ang = Math.atan2(ad[1], ad[0]), pz = h.palm ? cam.z(h.palm) : 0, view = q.view ?? (pz > .15 ? "palm" : "back"), side = view === "palm" ? side0 : -side0, k = cam.k;
      const b = bodyHand({ x: w[0], y: w[1], ang: ang / D2R - (side < 0 ? 180 : 0), side, k, len: st.P.handLen * lerp(.78, 1, clamp(al * 1.2)), pose: q.pose ?? h.pose, ...(q.to ?? h.to ? { to: q.to ?? h.to, u: h.u ?? 0 } : {}), skin: st.P.skin(st), fdir: Math.atan2(fore[1], fore[0]) / D2R, view, child: who !== "mama", lt: cam.lt ?? 1, t: o.t ?? 0, scale: q.scale, ...(q.more ?? {}) });
      const it = thing ? thing(b.at.grip, st.P.handLen * k * .9, ang / D2R) : ""; const HL = st.P.handLen * k, ux = Math.cos(ang), uy = Math.sin(ang), Q = (u, v) => [w[0] + (u * ux - v * uy) * HL, w[1] + (u * uy + v * ux) * HL], r1 = (p) => p.map((v) => Math.round(v * 10) / 10).join(" "), lw = Math.max(2.4, .016 * k);
      const cuff = q.at || h.at2d || o.hands ? `<path d="M${r1(Q(.0, -.33))}L${r1(Q(-.75, -.42))}Q${r1(Q(-1.0, 0))} ${r1(Q(-.75, .42))}L${r1(Q(.0, .33))}Q${r1(Q(.08, 0))} ${r1(Q(.0, -.33))}Z" fill="${c1.f}"/><path d="M${r1(Q(-.6, -.41))}L${r1(Q(.0, -.33))}Q${r1(Q(.08, 0))} ${r1(Q(.0, .33))}L${r1(Q(-.6, .41))}" fill="none" stroke="${INK}" stroke-width="${Math.round(lw * 10) / 10}" stroke-linecap="round" stroke-linejoin="round"/>` : "";
      return { under: b.under + it, thumb: b.over + cuff, T: ([x, y]) => [w[0] + x, w[1] + y] }; }; }
}
export function person(o) {
  const who = o.who, make = MAKE[who]; if (!make) throw new Error(`ok people: nobody called "${who}"`); const pose = o.pose ?? "stand", D = { ...(POSES[pose] ?? {}) }; if (!POSES[pose]) throw new Error(`ok people: no pose "${pose}"`);
  let hands; if (o.hands) { hands = {}; for (const S in o.hands) { const h = o.hands[S]; if (!h) continue; if (h.free) { hands[S] = h; continue; } const at = h.at ?? [o.x + h.p[0] * o.k, o.y + h.p[1] * o.k]; hands[S] = { ...h, at, ...(h.pose ? { pose: LIKE[h.pose] ?? h.pose } : {}), ...(h.to ? { to: LIKE[h.to] ?? h.to } : {}), opts: { pose: h.pose, to: h.to, ...(h.view ? { view: h.view } : {}), scale: h.scale, more: h.more } }; } }
  if (D.swing && !hands) D.hands = () => ({});
  const headOpts = {}; if (o.pale !== undefined) headOpts.pale = o.pale; if (o.snowHead !== undefined) headOpts.snow = o.snowHead; if (o.tears !== undefined) headOpts.weep = o.tears; if (o.wind !== undefined) headOpts.wind = o.wind; if (o.rimHead !== undefined) headOpts.rim = o.rimHead;
  const { snow, tears, ...rest } = o, z = { ...rest, who, poseDef: D, make, makeOpts: { snow, ...(o.jacket === false ? { jacket: false } : {}) }, headOpts, dress, hands, seed: o.seed ?? SEED[who] ?? 3, bob: 0, idle: o.idle ?? 1, drape: "none" };
  const r = BP.person(z), cut = "<g class='-'/>", ov = r.at.over ?? ""; delete r.at.over; const all = short(thrift(r.front + ov + cut + r.hands)), i = all.indexOf(cut), front = all.slice(0, i), hnd = all.slice(i + cut.length); return { front, hands: hnd, svg: front + hnd, at: r.at, miss: r.miss };
}
