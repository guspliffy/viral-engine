// Nyi Roro Kidul: THE PEOPLE, posed. Opus 5.6, 29 Dec 2026. Same machine as Rozafa's people. Mama has a white plaster on her RIGHT index finger in every picture.
// ============================== USAGE ==============================
//   person({ who, x, y, k, yaw, t, pose, hands, expr, .. }) -> { front, hands, svg, at }      who: sari mama bima bimaN dead1..dead8.   x, y = middle of the head, k = px per head height. Draw front, then what lies between body and arms, then hands.
//   pose: stand | walk (step) | sit | kneel (low 0..1)      yaw, headYaw, turn, roll, pitch, bow (forward), lean, legs false      pale 0..1 (Bima)      wetU 0..1 drops on the face
//   hands: { L, R } = SCREEN side: { at: [x, y] px  or  p: [x, y] head heights from the head, z (toward us), pose, aim, palm "us" | "away" | "up" | "down", view, over false, held(p, k), scale } | { free: true }
//   knot: { S: "L" | "R" } = the green thread knotted round that wrist (screen side), u 0..1 how tight
//   lamp: { m, to, a } = in another light (RK.tinted)
// ===================================================================
import * as RK from "./legend-rk-look.mjs";
import * as BP from "./legend-br-people.mjs";
import { PEOPLE_KIT } from "./legend-bn-people.mjs";
import { head, holdOf, skinOf, pale } from "./folklore/cast/rk-heads.mjs";
import { bodyHand } from "./folklore/cast/bn-hands.mjs";
import { MAKE } from "./folklore/base/people/roro.mjs";
import { solved } from "./folklore/base/figure.mjs";
import { unit, sub } from "./kit/skeleton.mjs";
const { lerp, clamp, M, TH } = RK, { walk0, sit0, kneel0 } = BP.POSE_KIT, { thrift, short, LIKE } = PEOPLE_KIT, D2R = Math.PI / 180;
export const resetIds = BP.resetIds; export { head, skinOf, pale };
const SEED = { sari: 3, mama: 9, bima: 7, bimaN: 7 };
const POSES = { stand: {}, walk: { kit: (P, p, z, o) => walk0(P, z, o, o.stride ?? 1), swing: .5 }, sit: { kit: (P, p, z) => sit0(p, z) }, kneel: { kit: (P, p, z, o) => kneel0(p, z, o.low ?? 0) } };
const SLEEVE = { sari: "dress", mama: "blouse", bima: "shirt", bimaN: "shirt" };
// the plaster: a white band round the middle of the index finger
export function plaster(F, k, lw) { const f = F?.[0]; if (!f || k < 12) return ""; const a = f.at(.34), b = f.at(.68), r0 = f.r(.34), r1 = f.r(.68), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, n = (v) => Math.round(v * 10) / 10, p = (q, r, s) => `${n(q[0] + nx * r * s)} ${n(q[1] + ny * r * s)}`; return `<path d="M${p(a, r0 * 1.12, 1)}L${p(b, r1 * 1.12, 1)}L${p(b, r1 * 1.12, -1)}L${p(a, r0 * 1.12, -1)}Z" fill="${M.plast}" stroke="${RK.INK}" stroke-width="${n(Math.max(1.6, lw * .75))}" stroke-linejoin="round"/><path d="M${p(a, r0 * .9, -1)}L${p(b, r1 * .9, -1)}" stroke="${M.plastS}" stroke-width="${n(r0 * .35)}"/>`; }
// no broken wrist: the hand turns at most BEND degrees from its own forearm
const BEND = 48, vn = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); };
function straight(st, S, h) { const { J } = solved(st), f = vn(sub(J["wrist" + S], J["elbow" + S])), a = vn(h.aim), c = clamp(f[0] * a[0] + f[1] * a[1] + f[2] * a[2], -1, 1), g = Math.acos(c) / D2R; if (g <= BEND) return; let q = a.map((v, i) => v - f[i] * c); if (Math.hypot(...q) < .05) q = [f[1], -f[0], .3]; q = vn(q); const m = BEND * D2R; h.aim = f.map((v, i) => v * Math.cos(m) + q[i] * Math.sin(m)); }
function dress(st, o, over = {}) {
  const who = st.P.wears; for (const S of ["L", "R"]) { const h = st.hands?.[S]; if (!h) continue; straight(st, S, h); const thing = h.thing; delete h.thing; const q = h.opts ?? {}, side0 = S === "L" ? 1 : -1; if (over[S] === "wrist") { h.parts = () => ({ under: "", thumb: "", T: (p) => p }); continue; }
    h.parts = (cam) => { const { J } = solved(st), w = cam.px(J["wrist" + S]), fore = cam.dir(unit(sub(J["wrist" + S], J["elbow" + S]))), ad = cam.dir(h.aim), al = Math.hypot(...ad), ang = Math.atan2(ad[1], ad[0]), pz = h.palm ? cam.z(h.palm) : 0, view = q.view ?? (pz > .15 ? "palm" : "back"), side = view === "palm" ? side0 : -side0, k = cam.k;
      const b = bodyHand({ x: w[0], y: w[1], ang: ang / D2R - (side < 0 ? 180 : 0), side, k, len: st.P.handLen * lerp(.78, 1, clamp(al * 1.2)), pose: q.pose ?? h.pose, ...(q.to ?? h.to ? { to: q.to ?? h.to, u: h.u ?? 0 } : {}), skin: st.P.skin(st), fdir: Math.atan2(fore[1], fore[0]) / D2R, view, child: who === "bima", lt: cam.lt ?? 1, t: o.t ?? 0, scale: q.scale, ...(q.more ?? {}) });
      const HL = st.P.handLen * k, it = thing ? thing(b.at.grip, HL * .9, ang / D2R) : "", fl = clamp(Math.hypot(...fore) * 1.15, .3, 1), fg = Math.atan2(fore[1], fore[0]), vx = Math.cos(fg), vy = Math.sin(fg), Q = (u, v) => [w[0] + (u * fl * vx - v * vy) * HL, w[1] + (u * fl * vy + v * vx) * HL], c1 = M[SLEEVE[who] ?? "dress"], r1 = (p) => p.map((v) => Math.round(v * 10) / 10).join(" "), lw = Math.max(2.4, .016 * k), dead = who.startsWith("dead");
      const cuff = dead ? "" : `<path d="M${r1(Q(-.02, -.27))}L${r1(Q(-.75, -.36))}Q${r1(Q(-1.0, 0))} ${r1(Q(-.75, .36))}L${r1(Q(-.02, .27))}Q${r1(Q(.05, 0))} ${r1(Q(-.02, -.27))}Z" fill="${c1}"/><path d="M${r1(Q(-.6, -.35))}L${r1(Q(-.02, -.27))}Q${r1(Q(.05, 0))} ${r1(Q(-.02, .27))}L${r1(Q(-.6, .35))}" fill="none" stroke="${RK.INK}" stroke-width="${Math.round(lw * 10) / 10}" stroke-linecap="round" stroke-linejoin="round"/>`;
      const pl = who === "mama" && S === "R" ? plaster(b.F, k, lw) : "", kn = o.knot && q.knot ? knotOn(Q, HL, o.knot.u ?? 1, o.t ?? 0) : "";
      return { under: b.under + it, thumb: b.over + pl + cuff + kn, T: ([x, y]) => [w[0] + x, w[1] + y] }; }; }
}
// the thread, wound three times round the wrist, a fat knot with two loose ends
export function knotOn(Q, HL, u = 1, t = 0) { const w = Math.max(5, HL * .1); let s = ""; for (const [i, a] of [[0, -.36], [1, -.2], [2, -.04]]) s += RK.thread([Q(a - .02, -.33 + .02 * u), Q(a + .06, -.12), Q(a + .06, .12), Q(a - .02, .33 - .02 * u)], w, { glow: i === 1 ? 1 : .3 }); const k0 = Q(-.12, .06), sw = .06 * Math.sin(t * 2.2); return s + RK.thread([k0, Q(-.02, .34 + sw), Q(-.2, .72 + sw), Q(-.1, 1.05 + sw * 2)], w * .9, { glow: .6 }) + RK.thread([k0, Q(-.3, .34 - sw), Q(-.42, .66), Q(-.36, .9 - sw * 2)], w * .9, { glow: .6 }) + `<circle cx="${k0[0].toFixed(1)}" cy="${k0[1].toFixed(1)}" r="${(w * 1.25).toFixed(1)}" fill="#062a12"/><circle cx="${k0[0].toFixed(1)}" cy="${k0[1].toFixed(1)}" r="${(w * .98).toFixed(1)}" fill="${TH.f}"/><path d="M${(k0[0] - w * .6).toFixed(1)} ${(k0[1] + w * .3).toFixed(1)}q${(w * .6).toFixed(1)} ${(-w * .9).toFixed(1)} ${(w * 1.2).toFixed(1)} ${(-w * .3).toFixed(1)}" stroke="${TH.s}" stroke-width="${(w * .28).toFixed(1)}" fill="none"/>`; }
export function person(o) {
  if (o.lamp) { const { lamp, ...r } = o; return RK.tinted(lamp, () => person(r)); } if (o.pale !== undefined) { const { pale: p, ...r } = o; return pale(p, () => person(r)); }
  const who = o.who, make = MAKE[who]; if (!make) throw new Error(`rk people: nobody called "${who}"`); const pose = o.pose ?? "stand", D = { ...(POSES[pose] ?? {}) }; if (!POSES[pose]) throw new Error(`rk people: no pose "${pose}"`);
  let hands; if (o.hands) { hands = {}; for (const S in o.hands) { const h = o.hands[S]; if (!h) continue; if (h.free) { hands[S] = h; continue; } const at = h.at ?? [o.x + h.p[0] * o.k, o.y + h.p[1] * o.k]; hands[S] = { ...h, at, ...(h.pose ? { pose: LIKE[h.pose] ?? h.pose } : {}), ...(h.to ? { to: LIKE[h.to] ?? h.to } : {}), opts: { pose: h.pose, to: h.to, ...(h.view ? { view: h.view } : {}), scale: h.scale, more: h.more, knot: o.knot?.S === S } }; } }
  if (D.swing && !hands) D.hands = () => ({});
  const headOpts = {}; for (const q of ["plaitSide", "plaitLoose", "wetU"]) if (o[q] !== undefined) headOpts[q] = o[q];
  const z = { ...o, who, poseDef: D, make, makeOpts: {}, headOpts, hold: holdOf(o.expr), dress, hands, seed: o.seed ?? SEED[who] ?? 3, bob: 0, idle: o.idle ?? 1, drape: "none" };
  const r = BP.person(z), cut = "<g class='-'/>", ov = r.at.over ?? ""; delete r.at.over; const all = short(thrift(r.front + ov + cut + r.hands)), i = all.indexOf(cut), front = all.slice(0, i), hnd = all.slice(i + cut.length); return { front, hands: hnd, svg: front + hnd, at: r.at, miss: r.miss };
}
