// Movement base: the quiet stand every move starts from and ends in. Arms hang beside the clothes, never in them.
import { reach, solved } from "./figure.mjs";
import { add, mv, Ry } from "../../kit/skeleton.mjs";
export const footAt = (P, x, z = 0, yaw = 10) => ({ ball: [x, 0, z + 0.47 * P.foot], yaw: Math.sign(x) * yaw, planted: true });
// furniture that fits: a smaller child sits lower at a lower table (o.ty, o.seat of a move set it by hand)
export const fits = (person, v) => v * (person.kind === "child" ? Math.min(1, person.prop.shoulder / 3.5) : 1);
// the stool that brings the chin over the hands: somebody with a short back sits higher
export const seatOf = (person) => (person.kind === "child" ? fits(person, 1.68) + 0.05 : 1.68 + 1.15 * Math.max(0, 1.72 - (person.prop.shoulder - person.prop.hip)));
export function standing(person, o = {}) {
  const P = person.prop, w = o.stance ?? P.hw * 1.05, dy = o.dip ?? 0.014;
  const st = { P: person, pos: o.pos ?? [0, 0, 0], yaw: o.yaw ?? 0, t: o.t ?? 0, face: o.face, mood: o.mood, pose: { root: [o.shift ?? 0, P.hip - dy, 0], feet: { L: footAt(P, w), R: footAt(P, -w) }, hands: {}, breath: Math.sin((o.t ?? 0) * 1.85 + (o.seed ?? 0)), ...(o.pose ?? {}) } };
  return hang(st, "L", o.L) && hang(st, "R", o.R);
}
// an arm that hangs: fwd / out (hh) moves the hand, bend 0..1 lifts it a little so the elbow is soft
export function hang(st, S, o = {}) {
  const s = solved(st), P = st.P.prop, sd = S === "L" ? 1 : -1, l = P.ua + P.fa + st.P.handLen * 0.5, out = (o.out ?? 0) + (st.P.hangOut ?? 0.12), M = (v) => mv(Ry(st.yaw ?? 0), v);
  return reach(st, S, add(s.J["shoulder" + S], M([sd * out, -l * (0.965 - (o.bend ?? 0) * 0.1), o.fwd ?? 0.06])), { pose: "relax", aim: M([sd * 0.02, -1, 0.1 + (o.fwd ?? 0) * 0.3]), palm: M([-sd, 0, -0.25]), swing: o.swing ?? 25, touching: false });
}
