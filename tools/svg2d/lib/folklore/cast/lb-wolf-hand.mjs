// Count the brothers: THE RED RIBBON (everybody's), and Mateo's hand that becomes the wolf's (24 Dec 2026, Opus 5.6).
// ============================== USAGE ==============================
//   import { ribbon, hand } from "./lb-wolf-hand.mjs";   (or from "./lb-wolf.mjs"); LB.mood() first
//   ribbon({ x, y (middle of the wrist, screen px), ang (deg on screen from the elbow to the hand: 0 = the hand is at the right, 90 = it hangs down), w (WIDTH of the wrist there, px),
//            tight 0..1 (0 = tied by Mama, a little loose, ends hang; 1 = cuts in, the bow stands up), side 1 | -1 (the bow sits on the side turned +90 deg | -90 deg from the arm; default 1),
//            t (soft sway by itself), sway (deg, extra: the arm moves, wind), len (length of the ends, x w, default 1.9), bow 0..1 (0 = only the band, not tied yet; 1 = tied), ends: [[x, y], [x, y]] (px: somebody holds the two ends: tying) })
//      -> { svg (draw it OVER the wrist, UNDER fingers that lie on it), band (only the band), at: { knot: [x, y], ends: [[x, y], [x, y]] } }
//      The band goes round the wrist in a hand-cut bow; its ends hang by gravity whatever `ang` is. Colours M.rib ribL ribD, nobody else's.
import * as LB from "../../legend-lb-look.mjs";
import { path, sample, tube, line, fill, solid, l2, lerp, clamp, ease, span, jit, pol, angOf, f1, D, mix } from "./lb-wolf-ink.mjs";
import { logArm, logHand } from "../../limbs.mjs";
const { M, E } = LB;

export function ribbon(o = {}) {
  const { x = 0, y = 0, ang = 0, w = 60, tight = 0, side = 1, t = 0, sway = 0, len = 1.9, bow = 1 } = o, T = clamp(tight), c = Math.cos(ang * D), s = Math.sin(ang * D), ik = clamp(w * .055, 2, 8);
  const P = (a, b, z) => [x + (c * a - s * b * side) * w, y + (s * a + c * b * side) * w, z];       // a along the arm, b across it (toward the bow), in wrist widths
  const h = lerp(.3, .22, T), over = lerp(.565, .5, T), sag = lerp(.1, .03, T);
  // the band: a bent strip, a bit wider than the wrist when loose; two folds, a dark lower edge where it cuts in
  const B = [P(-h - .02, -over, 1), P(-h + sag * .7, -.2), P(-h + sag, .15), P(-h - .01, over, 1), P(.02, over + .03), P(h, over, 1), P(h + sag * .9, .18), P(h + sag * .8, -.16), P(h - .04, -over, 1), P(0, -over - .035)];
  const inB = fill([P(h * .35, -over - .1, 1), P(h * .5 + sag, 0), P(h * .3, over + .1, 1), P(h + .3, over + .1, 1), P(h + .3, -over - .1, 1)], M.ribD) + line([P(-h * .35, -over), P(-h * .3 + sag, 0), P(-h * .42, over)], ik * .75, M.ribL, { a: .3, b: .5 }) + line([P(h * .1, -over), P(h * .12 + sag, .05), P(-h * .1, over)], ik * .6, E.ink, { a: .1, b: .5 });
  const band = solid([{ d: path(B), f: M.rib, in: inB }], { w: ik });
  const K = P(.0, lerp(.34, .4, T)), up = angOf([0, 0], [-s * side, c * side]);                       // the knot; up = away from the arm, on the bow's side
  if (bow <= 0) return { svg: band, band, at: { knot: K, ends: [K, K] } };
  const g = (d) => { let q = ((d % 360) + 540) % 360 - 180; return q; };
  // two ends: strips that start square to the arm and fall into gravity
  const strip = (i) => { const L = len * w * (i ? .74 : 1) * bow, n = 7, a0 = g(up + (i ? -58 : 40) * side * (1 - .25 * T)), down = 90 + (i ? -13 : 9); let p = K, a = a0; const C = [K];
    const held = o.ends?.[i]; if (held) return sample([K, [(K[0] * .5 + held[0] * .5), (K[1] * .5 + held[1] * .5) + .16 * w * (1 - T)], held], 4);
    for (let j = 0; j < n; j++) { const u = (j + 1) / n, stiff = lerp(.55, .3, T); a = a0 + g(down - a0) * ease(clamp(u / (1 - stiff * .5))) * lerp(1, .8, T) + (sway + 7 * Math.sin(2.1 * t - u * 2.4 + i * 1.7)) * u + 26 * Math.sin(u * 5.2 + i * 2.1) * (.35 + .4 * u); p = pol(p, a, L / n); C.push(p); } return C; };
  const endShape = (C, i) => { const N = C.length - 1, q = tube(C, (u) => w * (.075 + .085 * Math.min(1, u * 2.2)), { tip: false }), a = angOf(C[N - 1], C[N]), V = pol(C[N], a, -.13 * w); q[N][2] = 1; q[N + 1][2] = 1; q.splice(N + 1, 0, [...V, 1]); q[N] = [...pol(q[N], a, .1 * w), 1];
    return { d: path(q), f: i ? M.ribD : M.rib, in: line(C.map((p, j) => pol(p, angOf(C[Math.max(0, j - 1)], C[Math.min(N, j + 1)]) + 90, w * .055)), ik * 1.5, i ? E.ink : M.ribD, { a: .3, b: .1, op: i ? .35 : 1 }) + (i ? "" : line(C.slice(2).map((p, j) => pol(p, angOf(C[j + 1], C[Math.min(N, j + 3)]) - 90, w * .085)), ik * .6, M.ribL)) }; };
  const C0 = strip(0), C1 = strip(1);
  // two loops: hang to both sides when loose, stand up from the wrist when it pulls
  const loop = (i) => { const sg = i ? -1 : 1, a = g(up + sg * side * lerp(74, 40, T)) + (i ? 1 : -1) * 2 * Math.sin(1.7 * t + i), droop = (1 - T) * .16 * w, L = lerp(.62, .72, T) * w * bow * (i ? .88 : 1), Q = (u, v, z) => { const r = pol(pol(K, a, u * L), a + 90, v * L); return [r[0], r[1] + droop * u * u, z]; };
    return [{ d: path([Q(0, -.05, 1), Q(.45, -.27), Q(.88, -.3), Q(1.04, -.04), Q(.86, .24), Q(.42, .16), Q(0, .07, 1)]), f: M.rib, in: fill([Q(.1, 0, 1), Q(.5, -.12), Q(.82, -.13), Q(.9, -.02), Q(.72, .1), Q(.4, .06)], M.ribD) + line([Q(.2, -.19), Q(.6, -.24), Q(.95, -.16)], ik * .7, M.ribL) + line([Q(.05, .02), Q(.3, .02), Q(.5, .03)], ik * .6) }]; };
  const kn = (a, b, z) => { const r = .15 * w; return [K[0] + (c * a - s * b) * r, K[1] + (s * a + c * b) * r, z]; };
  const knot = { d: path([kn(-1, -.7), kn(0, -1), kn(1, -.8), kn(1.15, .1), kn(.9, .9), kn(-.1, 1.05), kn(-1.05, .75), kn(-1.1, 0)]), f: M.rib, in: fill([kn(.2, -1.3, 1), kn(.35, 0), kn(.1, 1.3, 1), kn(1.5, 1.3, 1), kn(1.5, -1.3, 1)], M.ribD) + line([kn(-.6, -.6), kn(-.4, 0), kn(-.55, .5)], ik * .6, M.ribL) };
  const bowS = solid([endShape(C1, 1)], { w: ik }) + solid([endShape(C0, 0)], { w: ik }) + solid(loop(1), { w: ik }) + solid(loop(0), { w: ik }) + solid([knot], { w: ik });
  return { svg: band + bowS, band, at: { knot: K, ends: [C0.at(-1), C1.at(-1)] } };
}

// ---- the hand of HOLD: simple contract drawing (being made beautiful)
export function hand(o = {}) {
  const { x = 330, y = 1080, k = 420, u = 0, tight = u, t = 0 } = o, X = (a, b) => [x + a * k, y + b * k], f = mix(M.tskin, M.hide, clamp(u * 1.2)), F = [-.12, .0, .12].map((b, i) => tube(sample([X(.45, b), X(.75 + .15 * u, b * 1.5), X(1 + .15 * u, b * 1.5 + .12 * u)], 4), (s) => .075 * k * (1 - .5 * s * u)));
  const back = solid([{ d: path(tube([X(-1.2, .1), X(-.6, .05), X(.1, 0)], () => .17 * k)), f }, { d: path([X(0, -.16), X(.3, -.24), X(.55, -.2), X(.6, 0), X(.52, .2), X(.2, .2), X(0, .16)]), f }, ...F.map((q) => ({ d: path(q), f }))], { w: 7 }) + ribbon({ x, y, ang: 0, w: .32 * k, tight, t }).svg;
  return { back, front: "", at: { palm: X(.35, 0), wrist: [x, y], knuckles: X(.5, 0), tips: F.map((q) => q[8]) } };
}
