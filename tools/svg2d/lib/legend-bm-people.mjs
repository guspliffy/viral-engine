// Bloody Mary, "The third time": THE PEOPLE, posed. Opus 5.6, 30 Dec 2026. Same machine as Rozafa's and Nyi Roro Kidul's people.
// ============================== USAGE ==============================
//   person({ who, x, y, k, yaw, t, pose, hands, expr, .. }) -> { front, hands, svg, at, miss }      who: josie girl bro man mama gran maid bride groom.   x, y = middle of the head, k = px per head height. Draw front, then what lies between body and arms, then hands.
//   pose: stand | walk (step) | sit | kneel (low 0..1) | cross (ankles crossed) | brace (one foot far forward)      yaw, headYaw (ABSOLUTE; left out = the body's), turn, roll, pitch, bow (forward), lean, legs false
//   hands: { L, R } = SCREEN side: { at: [x, y] px  or  p: [x, y] head heights from the head, z (toward us), pose, aim, palm "us" | "away" | "up" | "down", view, over false, held(p, k), scale } | { free: true } = hangs down by itself | { none: true } = not drawn
//   her: { flame, rot, near } = it is SHE who wears this face (bm-heads.mjs): flames, blooms, black fingertips      plaitZ, veil, wetU: head options      lamp: { m, to, a } = in another light
// ===================================================================
import * as BL from "./legend-bm-look.mjs";
import * as BP from "./legend-br-people.mjs";
import { PEOPLE_KIT } from "./legend-bn-people.mjs";
import { head, holdOf, skinOf, bloom } from "./folklore/cast/bm-heads.mjs";
import { bodyHand } from "./folklore/cast/bn-hands.mjs";
import { MAKE } from "./folklore/base/people/bloody-mary.mjs";
import { solved } from "./folklore/base/figure.mjs"; import { footAt } from "./folklore/base/stand.mjs";
import { unit, sub } from "./kit/skeleton.mjs";
const { lerp, clamp, M } = BL, { walk0, sit0, kneel0 } = BP.POSE_KIT, { thrift, short, LIKE } = PEOPLE_KIT, D2R = Math.PI / 180;
export const resetIds = BP.resetIds; export { head, skinOf, bloom };
const SEED = { josie: 3, girl: 4, bro: 7, man: 8, mama: 9, gran: 5, maid: 6, bride: 6, groom: 11 };
const POSES = { stand: {}, walk: { kit: (P, p, z, o) => walk0(P, z, o, o.stride ?? 1), swing: .5 }, sit: { kit: (P, p, z) => sit0(p, z) }, kneel: { kit: (P, p, z, o) => kneel0(p, z, o.low ?? 0) },
  cross: { kit: (P, p, z) => ({ root: [0, p.hip - .05 * z, 0], feet: { L: footAt(p, -p.hw * .9, .3 * z, 4), R: footAt(p, p.hw * .9, -.02 * z, 6) }, legPole: [.05, 0, 1] }) },   // ankles crossed
  brace: { kit: (P, p, z, o) => ({ root: [0, p.hip - .12 * z, -.1 * z], feet: { L: footAt(p, p.hw * 1.5, lerp(.2, .9, o.wide ?? 1) * z, 10), R: footAt(p, -p.hw * 1.3, -.55 * z, 14) }, legPole: [.1, 0, 1] }) } };   // one foot set against the frame
// no broken wrist: the hand turns at most BEND degrees from its own forearm
const BEND = 48, vn = (v) => { const l = Math.hypot(...v) || 1; return v.map((q) => q / l); };
function straight(st, S, h) { const { J } = solved(st), f = vn(sub(J["wrist" + S], J["elbow" + S])), a = vn(h.aim), c = clamp(f[0] * a[0] + f[1] * a[1] + f[2] * a[2], -1, 1), g = Math.acos(c) / D2R; if (g <= BEND) return; let q = a.map((v, i) => v - f[i] * c); if (Math.hypot(...q) < .05) q = [f[1], -f[0], .3]; q = vn(q); const m = BEND * D2R; h.aim = f.map((v, i) => v * Math.cos(m) + q[i] * Math.sin(m)); }
export const wrists = {};   // where the last drawn wrists are, by name + own side: { x, y, a (forearm), HL }, for a thing that has to lie over the sleeve (the thread in 25)
function dress(st, o, over = {}) {
  const who = st.P.wears; for (const S of ["L", "R"]) { const h = st.hands?.[S]; if (!h) continue; straight(st, S, h); const thing = h.thing; delete h.thing; const q = h.opts ?? {}, side0 = S === "L" ? 1 : -1; if (over[S] === "wrist") { h.parts = () => ({ under: "", thumb: "", T: (p) => p }); continue; }
    h.parts = (cam) => { const { J } = solved(st), w = cam.px(J["wrist" + S]), fore = cam.dir(unit(sub(J["wrist" + S], J["elbow" + S]))), ad = cam.dir(h.aim), al = Math.hypot(...ad), ang = Math.atan2(ad[1], ad[0]), pz = h.palm ? cam.z(h.palm) : 0, view = q.view ?? (pz > .15 ? "palm" : "back"), side = view === "palm" ? side0 : -side0, k = cam.k;
      const b = bodyHand({ x: w[0], y: w[1], ang: ang / D2R - (side < 0 ? 180 : 0), side, k, len: st.P.handLen * lerp(.78, 1, clamp(al * 1.2)), pose: q.pose ?? h.pose, ...(q.to ?? h.to ? { to: q.to ?? h.to, u: h.u ?? 0 } : {}), skin: st.P.skin(st), fdir: Math.atan2(fore[1], fore[0]) / D2R, view, child: ["josie", "girl", "bro"].includes(who), old: who === "gran" ? .35 : 0, lt: cam.lt ?? 1, t: o.t ?? 0, scale: q.scale, ...(q.more ?? {}) });
      const HL = st.P.handLen * k, it = thing ? thing(b.at.grip, HL * .9, ang / D2R) : "", fl = clamp(Math.hypot(...fore) * 1.15, .3, 1), fg = Math.atan2(fore[1], fore[0]), vx = Math.cos(fg), vy = Math.sin(fg), _w = (wrists[who + S] = { x: w[0], y: w[1], a: fg, HL }), Q = (u, v) => [w[0] + (u * fl * vx - v * vy) * HL, w[1] + (u * fl * vy + v * vx) * HL], c1 = 0, r1 = (p) => p.map((v) => Math.round(v * 10) / 10).join(" "), lw = Math.max(2.4, .016 * k);
      let tip = ""; if (o.her && !o.her.near && b.F && !/fist|grip/.test(q.pose ?? "")) for (let i = 0; i < 5; i++) { const f = b.F[i]; if (!f) continue; const e = f.at(.9), m = f.at(.62), r = f.r(.9); tip += BL.brush([m, [(m[0] + e[0]) / 2, (m[1] + e[1]) / 2], e], [r * .5, r * 1.5, r * 1.75], "#0b0a0e", .82); } void _w; void lw; void r1; void Q; void c1;
      return { under: b.under + it, thumb: b.over + tip, T: ([x, y]) => [w[0] + x, w[1] + y] }; }; }
}
export function person(o) {
  if (o.lamp) { const { lamp, ...r } = o; return BL.tinted(lamp, () => person(r)); }
  const who = o.who, make = MAKE[who]; if (!make) throw new Error(`bm people: nobody called "${who}"`); const pose = o.pose ?? "stand", D = { ...(POSES[pose] ?? {}) }; if (!POSES[pose]) throw new Error(`bm people: no pose "${pose}"`);
  let hands; if (o.hands) { hands = {}; for (const S in o.hands) { const h = o.hands[S]; if (!h) continue; if (h.free) continue; if (h.none) { hands[S] = { free: true }; continue; } const at = h.at ?? [o.x + h.p[0] * o.k, o.y + h.p[1] * o.k]; hands[S] = { ...h, at, ...(h.pose ? { pose: LIKE[h.pose] ?? h.pose } : {}), ...(h.to ? { to: LIKE[h.to] ?? h.to } : {}), opts: { pose: h.pose, to: h.to, ...(h.view ? { view: h.view } : {}), scale: h.scale, more: h.more } }; } }
  if (D.swing && !hands) D.hands = () => ({});
  const headOpts = {}; for (const q of ["plaitZ", "plaits", "her", "veil", "wetU", "wink"]) if (o[q] !== undefined) headOpts[q] = o[q];
  const z = { ...o, who, poseDef: D, make, makeOpts: {}, headOpts, hold: holdOf(o.expr), dress, hands, seed: o.seed ?? SEED[who] ?? 3, bob: 0, idle: o.idle ?? 1, drape: "none" };
  const r = BP.person(z), cut = "<g class='-'/>", ov = r.at.over ?? ""; delete r.at.over; const all = short(thrift(r.front + ov + cut + r.hands)), i = all.indexOf(cut), front = all.slice(0, i), hnd = all.slice(i + cut.length); return { front, hands: hnd, svg: front + hnd, at: r.at, miss: r.miss };
}
