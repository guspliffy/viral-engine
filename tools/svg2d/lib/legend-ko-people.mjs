// draft
import * as KL from "./legend-ko-look.mjs";
import { resetIds as limbIds } from "./folklore/base/limbs.mjs";
import { HEADS, blinkAt, holdOf, curve, sm } from "./folklore/cast/ko-heads.mjs";
import { bust, neck, limb, braidArt, simpleHand, form, PROP } from "./folklore/base/people/kokkuri.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = KL, D2R = Math.PI / 180, R1 = (v) => Math.round(v * 10) / 10;
export const resetIds = limbIds;
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], SEED = { mio: 1, yui: 4 }, LIGHT = { mio: -1, yui: 1 };
const outside = (d, svg) => { const id = uid("x"); return `<clipPath id="${id}"><path d="M-3000 -3000H4000V5000H-3000Z${d}" clip-rule="evenodd"/></clipPath><g clip-path="url(#${id})">${svg}</g>`; };
export function person(who, o = {}) {
  const k = o.k, t = o.t ?? 0, seed = o.seed ?? SEED[who], idle = o.idle ?? 1, yaw = o.yaw ?? 0, hy = o.headYaw ?? yaw, pose = o.pose ?? "table", tr = clamp(o.tremble ?? 0), light = o.light ?? LIGHT[who], still = o.idle === 0 ? 0 : 1, cy = Math.cos(yaw * D2R);
  const jig = tr * (Math.sin(t * 53 + seed) + 0.6 * Math.sin(t * 71 + 2 * seed)) * 0.0028 * k, x = o.x + jig, y = o.y + still * 0.004 * k * Math.sin(t * 1.9 + seed), hold = holdOf(o.expr, who);
  const h = HEADS[who]({ x, y, k, yaw: hy, pitch: o.pitch, roll: o.roll, expr: o.expr, look: o.look, lookAbs: o.lookAbs, talk: o.talk, blink: o.blink ?? (idle > 0 ? blinkAt(t, seed) * (1 - hold) : 0), tear: o.tear, sweat: o.sweat, under: o.under, top: o.top, fringe: o.fringe, hairLift: o.hairLift, t, seed, light, past: o.past, owner: o.owner });
  const b = bust(who, { x, y, k, yaw, lean: o.lean ?? 0, bow: o.bow ?? 0, curl: o.curl, raise: o.raise ?? (pose === "table" ? 0.17 : 0.04), t, seed, light, len: o.len, breath: 0.018 * idle * Math.sin(t * 1.9 + seed) + 0.012 * tr * Math.sin(t * 37) }), nk = neck(who, b, h.at, { k });
  let back = "", mid = "", front = "", hands = ""; const at = { ...h.at, ...b.at }, miss = {};
  const mine = (S) => ((cy >= -1e-6) === (S === "L") ? "R" : "L");
  let br = "", brId = null; if (who === "yui") { const q = braid(o, b, h.at, k, t); brId = uid("br"); br = `<g id="${brId}">${q.svg}</g>`; at.braidEnd = q.end; at.braidTie = q.tie; }
  for (const S of ["L", "R"]) {
    const g = S === "L" ? -1 : 1, H = o.hands?.[S], own = mine(S), z = b.at["z" + S], far = z < -0.14 && Math.abs(cy) < 0.75, Sh = b.at["shoulder" + S];
    const base = { S: Sh, k, g, t, owner: `${o.owner ?? who}.${own}`, light, far, insert: brId && !far && cy > 0.3 && own === "R" ? `<use href="#${brId}"/>` : "", tr: tr * (H?.tremble ?? 1), side: H?.side ?? (own === "R" ? 1 : -1) };
    const a = limb(who, H?.at ? { ...base, T: H.at, pose: H.pose, to: H.to, u: H.u, aim: H.aim, el: H.el, rest: H.rest ?? (pose === "table" && Math.abs(cy) > 0.7 && !H.pole ? [0.32, who === "mio" ? 0.36 : 0.44] : undefined), pole: H.pole, angle: H.angle, kh: H.kh, sx: H.sx ?? (pose === "table" && Math.abs(cy) > 0.7 && (H.pose ?? "point") === "point" ? 0.86 : 1), fingers: H.fingers, touch: H.touch, holds: H.holds, long: H.long } : { ...base, T: [Sh[0] + g * 0.02 * k, Sh[1] + (PROP[who].ua + PROP[who].fa) * 0.93 * k], pose: "rest", log: false });
    if (H?.at && H.over !== false) hands += far ? outside(b.outline, a.svg) : a.svg; else if (far || H?.behind) back += a.svg; else mid += a.svg;
    Object.assign(at, { ["elbow" + S]: a.at.elbow, ["wrist" + S]: a.at.wrist, ["hand" + S]: a.at.hand, ["tip" + S]: a.at.tip, ["sleeve" + S]: a.at.sleeve }); if (H?.at) miss[S] = a.miss;
  }
  front = h.back + back + nk + b.svg + mid + br + h.front;
  return { back: "", front, hands, svg: front + hands, at, miss };
}
function braid(o, b, h, k, t) {
  const q = o.braid ?? {}, X = b.X, root = h.braidRoot, L = 1.42 * k, lag = (u) => { const p = o.past; if (!p) return [0, 0]; const a = p(t), c = p(t - 0.05 - 0.22 * u); return [clamp((c.x - a.x) * u * 0.9, -0.5 * k, 0.5 * k), clamp((c.y - a.y) * u * 0.7, -0.4 * k, 0.4 * k)]; }, n = 9, sw = (o.idle ?? 1) * 0.012 * k;
  const up = sm(0.45, 0.85, Math.cos((o.lean ?? 0) * D2R)), hang = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), s = lerp(-0.2, 1.08, u), c = X.front(lerp(-0.3, -0.2, u) - 0.05 * Math.sin(u * 3), Math.max(0.02, s), 0.1), a = u < 0.18 ? L2(root, c, u / 0.18) : c, f = [root[0] + (q.drift ?? 0) * u * k, root[1] + u * L], l = lag(u); return [lerp(f[0], a[0], up) + l[0] + sw * Math.sin(t * 1.6 + u * 2) * u, lerp(f[1], a[1], up) + l[1]]; });
  let P = hang; const u = q.mode === "pull" ? clamp(q.u ?? 1) : 0; if (u > 0 && q.to) { const d = Math.hypot(q.to[0] - root[0], q.to[1] - root[1]), f = clamp(d / L, 0.3, 0.8); P = hang.map((p, i) => { const v = i / (n - 1), e = v <= f ? [lerp(root[0], q.to[0], v / f), lerp(root[1], q.to[1], v / f) + (1 - u) * 0.12 * k * Math.sin(Math.PI * v / f)] : [q.to[0] + (v - f) * 0.1 * k, q.to[1] + (v - f) * L]; return L2(p, e, sm(0, 1, u)); }); }
  return braidArt({ P, k, r: 0.112 * k });
}
void M; void E; void INK; void hash; void mix; void curve; void simpleHand; void form; void R1;
