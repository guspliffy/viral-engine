// Folklore stock: people on the ground (K2, 11 Dec 2026, Jorogumo; DESIGN.md section 4). USAGE HEADER: written last, see the end of the work.
import { solve, add, sub, mul, len, unit, project, unproject, clamp, smooth, D2R, lerp } from "../../kit/skeleton.mjs";
import { stand } from "../../kit/moves.mjs";
import { INK, n, smoothD, pathD, mix, shadeOf, uid, inkW } from "./draw.mjs";
import { drawStock } from "./stock.mjs";
import { drawLayered } from "./layers.mjs";

const ease = smooth;
const val = (v, t, d = 0) => (typeof v === "function" ? v(t) : v ?? d);       // a number or a function of t (s)
const sdOf = (S) => (S === "L" ? 1 : -1);
const other = (S) => (S === "L" ? "R" : "L");
// a foot target given by its ANKLE (the stock foot is placed by its ball): heel up `pitch` deg about the ball
const ballFor = (ankle, pitch, P) => { const F = P.foot, c = Math.cos(pitch * D2R), s = Math.sin(pitch * D2R), a = -0.47 * F, b = P.ankle; return [ankle[0], ankle[1] - (-a * s + b * c), ankle[2] - (a * c + b * s)]; };
// a screen point -> the figure point at depth cz, undoing the whole-body roll at.rot (about the pelvis, which is `pivot`)
function toFig(sp, at, Y, pivot, cz = 0) {
  const un = (q) => { const c = Math.cos(Y * D2R), s = Math.sin(Y * D2R), z = -q[0] * s + q[2] * c; return [at.x + (q[0] * c + q[2] * s) * at.k, at.y - q[1] * at.k + z * at.k * (at.dz ?? 0)]; };
  let u = sp;
  if (at.rot) { const o = un(pivot), a = -at.rot * D2R, ca = Math.cos(a), sa = Math.sin(a), dx = sp[0] - o[0], dy = sp[1] - o[1]; u = [o[0] + dx * ca - dy * sa, o[1] + dx * sa + dy * ca]; }
  return unproject(u, at, Y, cz);
}
// half thickness (hh) of the body round each joint, for "lowest point of the body" (the contact with the surface is computed, never placed)
const RAD = { head: 0.52, shoulderL: 0.28, shoulderR: 0.28, chest: 0.3, waist: 0.3, pelvis: 0.3, hipL: 0.3, hipR: 0.3, kneeL: 0.24, kneeR: 0.24, ankleL: 0.17, ankleR: 0.17, toeL: 0.12, toeR: 0.12, elbowL: 0.2, elbowR: 0.2, wristL: 0.14, wristR: 0.14 };
// lowest screen y of the body (px) over the joints in `names`, each plus its radius
const lowest = (R, k, names) => Math.max(...names.map((nm) => R.P[nm][1] + (RAD[nm] ?? 0.2) * k));
const JN = Object.keys(RAD);

// ================================================================== lieSide
export function lieSide(A, t, o = {}) {
  const person = A.person, P = A.P, k = o.k ?? 88, dir = o.dir ?? 1, view = o.view ?? "side", x0 = o.x ?? 540, surf = o.y ?? 1000;
  const edge = o.edge ?? 1e9, water = o.water ?? surf + 0.5 * k, S0 = o.slide ?? {}, sl = S0.d ? S0.d * ease((t - (S0.t0 ?? 0)) / (S0.dur ?? 2)) : 0;
  const footIn = clamp(val(o.footIn, t)), sink = clamp(val(o.sink, t)), wake = clamp(val(o.wake, t)), curl = o.curl ?? 0.45;
  const rot = -90 * dir, Y = (o.yaw ?? (view === "above" ? -38 : -12)) * dir, B = dir > 0 ? "R" : "L", T = other(B);   // B = the bottom side, T = the top side
  const x = x0 + dir * sl * k;
  const lids = o.lids ?? "fakeSleep", pulse = (o.pulse ?? []).some((tp) => t >= tp && t < tp + 4 / 30);
  const build = (atY) => {
    const at = { x, y: atY, k, yaw: Y, rot, on: o.on }, p = stand(t, { contra: dir, blinks: [] }, P);
    p.root = [0, P.hip, 0]; p.yaw = 0; p.twist = 0; p.pitch = 0; p.side = -dir * 34 * wake; p.bend = 14 + 10 * wake; p.roll = 0; p.legPole = [0, 0, 1];
    p.head = { yaw: 0, nod: 8 - 6 * wake, tilt: -dir * 14 * (1 - wake) };
    p.expr = wake > 0.25 ? "shout" : lids === "open" ? "calm" : lids === "slit" || pulse ? { state: "slit", slit: 1 } : "fakeSleep";
    p.cloth = { run: 0, kneel: 0, sit: 0 }; p.sway = 0;
    const pivot = [0, P.hip, 0], th = P.thigh + P.shin;
    const leg = (S, over) => {
      const sd = sdOf(S), D = th * (0.97 - 0.3 * curl), ph = (10 + 22 * curl) * D2R, up = S === T ? 1 : 0;
      let an = [sd * (S === B ? 0.14 : 0.3), P.hip - D * Math.cos(ph), D * Math.sin(ph) + 0.2 * up];
      if (over) { const rest = project(an, at, Y, pivot), hang = [edge + 0.22 * k + (o.footDx ?? 0) * k + sl * k * 0.4, lerp(surf - 0.1 * k, water + 0.55 * k * sink, 1)];
        const tg = [lerp(rest[0], hang[0], footIn), lerp(rest[1], hang[1], footIn)]; an = toFig(tg, at, Y, pivot, 0.1 + 0.2 * up); an[2] = Math.max(an[2], 0.1); }
      p.feet[S] = { ball: ballFor(an, 66, P), pitch: 66, planted: false, yaw: 0 };
    };
    p.feet = {}; leg(B, false); leg(T, footIn > 0 || sink > 0);
    // arms: the bottom arm reaches up past the head and folds back under the cheek (the head lies on it); the top arm lies forward over the waist
    const T0 = solve({ ...p, hands: {} }, P).T, shB = B === "L" ? T0.sL : T0.sR, shT = T === "L" ? T0.sL : T0.sR, sB = sdOf(B), sT = sdOf(T);
    const hB = { at: add(shB, [sB * 0.05, 0.97 * (P.ua + P.fa), 0.1]), elbow: add(shB, [sB * 0.1, P.ua, 0.05]), pose: "open" };   // straight on under the head: the arm is her pillow
    const wrT = [sT * 0.5, P.hip - 0.45, 0.75], hT = { at: wrT, elbow: add(shT, [sT * 0.7, -0.4, 0.3]), pose: "open" };
    if (wake > 0 && o.grabAt) { const g = toFig(o.grabAt, at, Y, pivot, 0.3); hT.at = add(wrT, mul(sub(g, wrT), wake)); hT.elbow = add(hT.elbow, mul(sub(add(shT, [sT * 0.5, 0.1, 0.6]), hT.elbow), wake)); }
    p.hands = { [B]: hB, [T]: hT };
    return { at, p };
  };
  let atY = surf - 0.6 * k, F = build(atY), R;
  const names = JN.filter((nm) => !(footIn > 0 || sink > 0) || !(nm.endsWith(T) && /knee|ankle|toe/.test(nm)));   // the hanging leg is in the water: not part of the contact
  for (let i = 0; i < 4; i++) {
    R = person.fig.solve(F.p, F.at);
    const keep = names.filter((nm) => R.P[nm][0] < edge);
    atY += surf - lowest(R, k, keep); F = build(atY);
  }
  R = person.fig.solve(F.p, F.at);
  const pt = (nm) => [R.P[nm][0], R.P[nm][1]];
  return { kind: "lieSide", pose: F.p, at: F.at, dir, view, surf, edge, water, x,
    ankle: { L: pt("ankleL"), R: pt("ankleR") }, foot: pt("ankle" + T), toe: pt("toe" + T), headAt: pt("head"), wrist: pt("wrist" + T), hip: pt("pelvis"),
    cut: footIn > 0 || sink > 0 ? { y: water, x: edge, keep: "above" } : null, state: { pose: F.p } };
}

// the figure, with the water cut when the legs are in the pool: everything right of `edge` and under `water` is hidden (clip the whole figure)
export function drawLie(person, s, o = {}) {
  const ds = person.layers?.length ? drawLayered : drawStock, svg = ds(person, s.pose, s.at);
  if (!(s.cut && o.cut !== false)) return svg;
  const id = uid("lc"), W = 4000;
  return `<clipPath id="${id}"><path d="M-${W},-${W} H${W} V${n(s.cut.y)} H${n(s.cut.x)} V${W} H-${W} Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`;
}
