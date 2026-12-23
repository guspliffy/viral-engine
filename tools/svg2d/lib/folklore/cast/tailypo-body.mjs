// The Tailypo's WHOLE BODIES and its way of moving (A2, 23 Dec 2026). Truth: key-I9, key-I1, creature-ref. Head and hands' look: tailypo.mjs / tailypo-fur.mjs (A1).
// WHY IT MOVES LIKE THIS: it has lost its tail and with it its balance. Upright: the hips go one way, the chest the other, a hand or foot catches it 3 f too late. Flat: tar. Listening: nothing moves but the stump.
// ============================== USAGE ==============================
//   import * as TB from "./tailypo-body.mjs";      call TP.mood() first
//   TB.body(pose, st, head) -> { back, front, svg = back + front, clip, at: { head, handL, handR, footL, footR, stump, chest, neck, elbowL, elbowR } }
//      st = { x, y, k (head numbers from PL), t, light: { c: [dx, dy] towards the window, w: [dx, dy] towards the fire, ca, wa 0..1 }, stump -1..1 (the stump's beat: Math.sin; it also jolts the hips) } + the pose's own numbers
//      head = the object for A1's itHead (yaw, pitch, roll, talk, gape, look, ears ...); x, y, k come from here. L / R = SCREEN left / right.
//      `front` goes over what it holds or stands behind (fist round a haft, claws over a footboard, claws round an ankle); draw: set, back, prop, front.
//   "stand"    { rise 0..1 (from the crouch, joint after joint), tip deg (-8..8: TB.tipAt(t)), catch: { by: "handR" | "handL" | "footR" | "footL", at: [x, y], u 0..1 }, view: "rise" (5b, key I9: three-quarter) | "front" (19b),
//                fist: [x, y] (rise: the left fist's hole, default as the key; pass null when the axe has dropped: the hand hangs), feet: [[x, y], [x, y]], claws: [x, y] (front: right hand on the footboard) }
//                clawsU 0..1 (front: the right hand goes from hanging to the footboard, 3-6 f; default 1 = it is there)
//                `at.head` is where the head really is (rise, tip): the caption and the eyes of the others follow it.
//   "pour"     { u 0..1, from: [x, y], gap: { x, y, w, h }, hz, back: false | true }      11a head first, arms last | 24a backwards, face to us, eyes under last, then the last claw. All numbers from PL.VIEWS.POUR / GONE. Draw the gap first; the lip hides what is under the boards. No x, y, k needed (k0 = px per hh at the gap, default from gap.w).
//   "drag"     { fist: [x, y] (round Pa's ankle or braces, AS AT PHASE 0: it moves with the pull by itself), gap: { x, y, w, h }, phase (0, 1, 2 ...: every whole number = one pull: .06-.42 fast, then dead still; runs on), step .3 (hh per pull) }
//                x, y = the head at phase 0; at.pull = [dx, dy] px it has moved since then: add it to Pa. After 2 pulls of .3 its flank leaves the picture at the right: pan with it (PL.cam) or keep to 2 pulls
//   "jump"     { u 0..1 (5 f), from: [x, y] }      x, y, k = the head in the full picture; opens its mouth by itself (head.gape overrules)
//   "over"     { claws: [[x, y], [x, y]], pull 0..1 (Pa hangs on it) }       at.hang = [[x, y], [x, y]] two places in the back fur for Pa's hands; front = the tufts over his fingers + head
//   "lookBack" { stumpAt: [x, y], wag -1..1 }      "ribsPan"  { u 0..1 (the travel: ribs, hollow, hip bone, stump), knock 0..1, w: 820 (px of travel), x: 640, y: 860, board: 830 }
//   TB.tipAt(t, { a: 6, period: 1.5 }) -> { tip, catchU }   the loss of balance: slow over 0.5 s, too far, jerk back in 3 f        TB.beat(t, hits[]) -> stump -1..1 that knocks at the given seconds
import * as TP from "../../legend-tp-look.mjs";
import * as F from "./tailypo-fur.mjs";
import { logArm, logHand, logLeg, logHead } from "../../limbs.mjs";
import { coat, tubeP, hairs, needle, spline, sliver, D, f1, ease, ramp, LIGHT } from "./tailypo-tail.mjs";
const { M, E, hash, clamp, lerp, mix } = TP;
import { itHead } from "./tailypo.mjs";   // no fallback: a broken head must stop the render, never pass as a stand-in
const add = (a, b, f = 1) => [a[0] + b[0] * f, a[1] + b[1] * f], mx = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], dst = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), un = (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const pol = (p, a, l) => [p[0] + Math.cos(a * D) * l, p[1] + Math.sin(a * D) * l], angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D;
// two bones to a target; s = which side the joint goes. Clamped softly: it can always reach, never tears
export function ik(A, B, l1, l2, s) { const d0 = dst(A, B), d = clamp(d0, Math.abs(l1 - l2) * 1.02 + .1, (l1 + l2) * .995), dir = un([B[0] - A[0], B[1] - A[1]]), x = (d * d + l1 * l1 - l2 * l2) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * s; return { mid: [A[0] + dir[0] * x - dir[1] * h, A[1] + dir[1] * x + dir[0] * h], end: add(A, dir, d) }; }
export function tipAt(t, { a = 6, period = 1.5 } = {}) { const q = t / period, i = Math.floor(q), f = q - i, s = i % 2 ? -1 : 1, up = ease(f / .42), back = ramp(f, .5, .56), over = Math.exp(-Math.max(0, f - .56) * 14) * Math.sin(Math.max(0, f - .56) * 40) * .25; return { tip: s * a * (up * 1.1 * (1 - back * .85) + (f > .56 ? over : 0)) * (1 - ramp(f, .7, 1) * 1), catchU: ramp(f, .46, .54) * (1 - ramp(f, .84, 1)), side: s }; }
export const beat = (t, hits = []) => { let v = 0; for (const h of hits) { const q = t - h; if (q > -.16 && q <= 0) v = -Math.sin((q + .16) / .16 * Math.PI) * .5 + ease((q + .16) / .16); else if (q > 0 && q < .28) v = Math.exp(-q * 14) * Math.cos(q * 42); } return v; };

const BODYC = () => ({ base: mix(M.fur, M.furL, .38), lit: mix(M.fur, M.furL, .85) }), TARC = () => ({ base: M.furD, lit: M.furD, dark: M.furD });
// ---------- the trunk: a bent, starved barrel. axis = pelvis -> neck base [x, y, scale]; psi = where the spine is: 0 back to us, 90 at the axis' right edge, 180 front to us
const WU = [0, .07, .15, .23, .31, .38, .44, .5, .62, .76, .88, 1], WX = [.24, .39, .43, .28, .175, .185, .34, .44, .53, .56, .47, .24], WZ = [.24, .36, .35, .21, .155, .18, .33, .43, .49, .46, .35, .21];
const tab = (T, u) => { let i = 0; while (i < WU.length - 2 && WU[i + 1] < u) i++; const q = clamp((u - WU[i]) / (WU[i + 1] - WU[i])); return lerp(T[i], T[i + 1], q * q * (3 - 2 * q)); };
export function trunk(o) {
  const { axis, psi = 180, k, light, seed = 3, ribs = 8, det = 1, wide = 1, from = 0, melt = false } = o, A = spline(axis.map((p) => [p[0], p[1], p[2] ?? 1]), 12), n = A.length - 1, sp = Math.sin(psi * D), cp = Math.cos(psi * D), lt = { ...LIGHT, ...light };
  const at = (u) => { const q = clamp((u - from) / (1 - from)) * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, a = A[i], b = A[i + 1], p = A[Math.max(0, i - 2)], r = A[Math.min(n, i + 3)], t = un([r[0] - p[0], r[1] - p[1]]); return { p: [lerp(a[0], b[0], f), lerp(a[1], b[1], f)], t, n: [-t[1], t[0]], s: lerp(a[2], b[2], f) }; };
  // the belly side is sucked in under the cage, the back side runs on in one line
  const half = (u, sd) => { const w = Math.hypot(tab(WX, u) * cp, tab(WZ, u) * sp) * wide, belly = clamp(-sd * sp), rb = u > .42 && u < .93 ? 1 + .035 * Math.sin((u - .42) / .51 * ribs * 6.283) : 1; const bz = belly * (u > .12 && u < .4 ? .42 * Math.sin((u - .12) / .28 * Math.PI) : u >= .4 && u < .62 ? -.2 * Math.sin((u - .4) / .22 * Math.PI) : 0); return w * k * rb * (1 - bz); };
  const P = (u, v) => { const q = at(u), h = half(u, v < 0 ? -1 : 1) * q.s; return add(q.p, q.n, h * v); }, F = (u, ph) => P(u, Math.sin(psi * D + ph * D)), Z = (ph) => Math.cos(psi * D + ph * D);
  const us = [0, .05, .1, .16, .23, .31, .37, .42, .47, .53, .59, .65, .71, .77, .83, .89, .95, 1].filter((u) => u >= from), fur = (u, sd) => k * at(u).s * (sd * sp > .5 ? (u > .8 ? .12 : .05) : u < .22 ? .07 : u < .4 ? .03 : u < .52 ? .08 : u < .82 ? 0 : .12);
  const L = us.map((u) => [...P(u, -1), fur(u, -1), -1]), R = us.map((u) => [...P(u, 1), fur(u, 1), 1]), C = [...L, ...R.reverse()]; C.open = [us.length - 1, us.length];
  // --- inside: bald skin over the cage, black between the ribs, light on their upper edges, the hollow below
  const curve = (ph0, ph1, f, m = 11) => Array.from({ length: m + 1 }, (_, i) => { const ph = lerp(ph0, ph1, i / m); return F(f(ph, i / m), ph); }), line = (Q) => "M" + Q.map((p) => f1(p[0]) + " " + f1(p[1])).join("L"), band = (a, b) => line([...a, ...b.reverse()]) + "Z";
  const vis = (sd) => { const v = []; for (let ph = 8; ph <= 172; ph += 4) if (Z(sd * ph) > -.12) v.push(ph); return v.length > 3 ? [v[0], v[v.length - 1]] : null; };
  const drop = (ph) => .155 * Math.sin(Math.min(1, ph / 128) * Math.PI * .5) - .075 * Math.max(0, (ph - 128) / 52), S = k;
  let gaps = "", tops = "", cold = "", warm = "", skin = "", hollow = "", lows = "";
  for (const sd of [-1, 1]) { const r = vis(sd); if (!r) continue; const [p0, p1] = r, side = Math.sin(psi * D + sd * 90 * D);
    const a = Math.max(p0, 24), b = Math.min(p1, 166); if (b - a > 12) skin += band(curve(sd * a, sd * b, (ph) => .95 - drop(Math.abs(ph)) * .8), curve(sd * a, sd * b, (ph) => .56 - drop(Math.abs(ph)) * .92));
    for (let i = 0; i < ribs; i++) { const u0 = .945 - .385 * i / (ribs - 1), a = Math.max(p0, 16 + 10 * hash(i, seed)), b = Math.min(p1, 163 - 26 * Math.max(0, i - ribs + 4) / 3 - 6 * hash(i, 7)); if (b - a < 14) continue;
      const th = (q) => (.0255 + .004 * hash(i, 5)) * Math.pow(Math.sin(clamp(lerp(p0 > 16 ? .3 : .02, p1 < 150 ? .72 : .985, q)) * Math.PI), .6), f = (ph) => u0 - drop(Math.abs(ph)) + .004 * Math.sin(i * 3 + ph * .05), g = (ph) => f(ph);
      const up = curve(sd * a, sd * b, (ph, q) => g(ph) + th(q) * .15), lo = curve(sd * a, sd * b, (ph, q) => g(ph) - th(q)); gaps += band(up, lo.slice());
      const m0 = curve(sd * a, sd * b, (ph, q) => g(ph) - th(q) * 1.02), m1 = curve(sd * a, sd * b, (ph, q) => g(ph) - th(q) * (1.34 + .12 * hash(i, 9))); tops += band(m0, m1);
      const pick = (x0, x1) => { const c0 = curve(sd * lerp(a, b, x0), sd * lerp(a, b, x1), (ph) => g(ph) - th((Math.abs(ph) - a) / (b - a)) * 1.02, 6), c1 = curve(sd * lerp(a, b, x0), sd * lerp(a, b, x1), (ph, q) => g(ph) - th((Math.abs(ph) - a) / (b - a)) * (1.02 + .42 * Math.sin(q * Math.PI)), 6); return band(c0, c1); };
      const nn = at(u0).n, qc = (nn[0] * lt.c[0] + nn[1] * lt.c[1]) * (side < 0 ? -1 : 1), qw = (nn[0] * lt.w[0] + nn[1] * lt.w[1]) * (side < 0 ? -1 : 1), c0 = Math.abs(sp) > .75 ? .12 : .3;
      if (qc > .25 && lt.ca > .05) cold += pick(c0 + .1 * hash(i, 31), .62 + .16 * hash(i, 33)); else if (qw > .25 && lt.wa > .05) warm += pick(c0 + .1 * hash(i, 31), .66 + .14 * hash(i, 33)); }
    if (from > .3) continue;
    // the black hole under the last rib
    const h0 = Math.max(p0, 30), h1 = Math.min(p1, 176); if (h1 - h0 > 14) hollow += band(curve(sd * h0, sd * h1, (ph) => .54 - drop(Math.abs(ph)) * .9 + .01), curve(sd * h0, sd * h1, (ph, q) => .54 - drop(Math.abs(ph)) * .9 - .02 - .075 * Math.sin(clamp(q * .8 + .15) * Math.PI)));
    // hip bones stand out like the rim of a bowl
    const e0 = Math.max(p0, 34), e1 = Math.min(p1, 142); if (e1 - e0 > 14) { const f = (ph) => .155 + .075 * Math.sin(clamp((Math.abs(ph) - 30) / 100) * Math.PI) - .05 * clamp((Math.abs(ph) - 80) / 60); tops += band(curve(sd * e0, sd * e1, f), curve(sd * e0, sd * e1, (ph, q) => f(ph) - .03 * Math.sin(q * Math.PI) - .004)); hollow += band(curve(sd * e0, sd * e1, (ph) => f(ph) - .034), curve(sd * e0, sd * e1, (ph, q) => f(ph) - .038 - .045 * Math.sin(q * Math.PI))); const nn = at(.15).n, qc = (nn[0] * lt.c[0] + nn[1] * lt.c[1]) * Math.sign(side); const e = band(curve(sd * e0, sd * e1, f), curve(sd * e0, sd * e1, (ph, q) => f(ph) - .011 * Math.sin(q * Math.PI))); if (qc > 0) cold += e; else warm += e; } }
  let mid = "";
  if (cp < -.25 && !from) { const b = (f, g) => band(curve(180 - 7, 180 + 7, f, 2), curve(180 - 7, 180 + 7, g, 2)); mid += line([F(.9, 176), F(.8, 172), F(.6, 178), F(.55, 180), F(.62, -177), F(.8, -173)]) + "Z";   // breastbone in shadow, and through the belly you can count the spine
    for (let i = 0; i < 5; i++) { const u = .225 + .045 * i; lows += band(curve(180 - 22, 180 + 22, () => u + .012, 4), curve(180 - 22, 180 + 22, (ph, q) => u + .012 - .026 * Math.sin(q * Math.PI), 4)); } }
  const H = [], Hd = []; for (let i = 0; i < 34 * det; i++) { const top = i % 3 !== 0, u = top || from ? .8 + .19 * hash(i, 41) : .02 + .2 * hash(i, 42), v = 1.8 * (hash(i, 43) - .5), q = at(u), p = P(u, v), l = k * q.s * (.07 + .1 * hash(i, 44)); (i % 5 < 2 ? H : Hd).push([p[0], p[1], (-q.t[0] + q.n[0] * v * .45) * l, (-q.t[1] + q.n[1] * v * .45) * l, l * .11]); }
  const fl = (d, c, op) => d ? `<path d="${d}" fill="${c}"${op ? ` opacity="${op}"` : ""}/>` : "";
  const inner = fl(skin, M.skinB) + fl(hollow, M.furD) + fl(lows, M.furD) + fl(gaps, M.furD) + fl(tops, mix(M.skinB, M.skinBL, .75)) + fl(mid, M.furD, .7) + (o.inner ?? "") + hairs(Hd, M.furD) + hairs(H, M.furL) + fl(cold, lt.cc ?? M.rimC, f1(.85 * lt.ca)) + fl(warm, lt.wc ?? M.rimW, f1(.9 * lt.wa));
  const body = coat(C, { k, seed, light, sh: [k * .1, k * .05], hi: [k * .62, k * .4], cols: melt ? { base: M.furD, lit: M.furD, dark: M.furD } : BODYC(), inner, vary: 1.7, ...(melt ? { rim: 0, ink: .1 } : {}) });
  // --- the spine: bone fins with fur combs, over the back when we see it, on the edge when it is there, behind it otherwise
  let fins = ""; if (cp > -.62) { const N = o.fins ?? 17; for (let i = 0; i < N; i++) { const u = from + .03 + ((o.finTo ?? 1) - .03 - from) * i / (N - 1), q = at(u), s = k * q.s, p = P(u, sp * (Math.abs(sp) > .5 ? .97 : 1)), out = un(add([q.n[0] * sp, q.n[1] * sp], q.t, -.55 - .7 * Math.max(0, cp))), h = s * (.1 + .13 * u + .05 * hash(i, 3)) * (1 - .15 * Math.max(0, cp)), b = s * (.05 + .035 * u), B0 = add(p, q.t, -b), B1 = add(p, q.t, b), Tp = add(p, out, h), in_ = [-q.n[0] * sp * s * .05, -q.n[1] * sp * s * .05];
    const c0 = add(mx(B0, Tp, .5), q.t, -s * .012), c1 = add(mx(B1, Tp, .5), out, s * .035), z = (a) => `${f1(a[0])} ${f1(a[1])}`; const lit = (out[0] * lt.c[0] + out[1] * lt.c[1]) > -.1 ? [lt.cc ?? M.rimC, lt.ca] : [lt.wc ?? M.rimW, lt.wa];
    if (cp > .3) { const sd = [lt.c[0] * -s * .07, lt.c[1] * -s * .07]; fins += `<path d="M${z(add(B0, sd))}Q${z(add(c0, sd))} ${z(add(Tp, sd))}Q${z(add(c1, sd))} ${z(add(B1, sd))}Z" fill="${M.furD}"/>`; }
    fins += `<path d="M${z(add(B0, in_))}L${z(B0)}Q${z(c0)} ${z(Tp)}Q${z(c1)} ${z(B1)}L${z(add(B1, in_))}Z" fill="${melt ? M.skinB : cp > .3 ? BODYC().lit : M.fur}" stroke="${M.furD}" stroke-width="${f1(Math.max(2, k * .013))}" stroke-linejoin="round"/>` + (lit[1] > .05 ? `<path d="M${z(add(B1, out, s * .02))}Q${z(add(c1, out, -s * .012))} ${z(mx(Tp, p, .1))}Q${z(add(c1, out, -s * .05))} ${z(add(B1, out, s * .02))}Z" fill="${lit[0]}" opacity="${f1(lit[1])}"/>` : ""); } }
  const over = cp > .3, bald = over ? "" : ""; return { svg: over ? body.svg + fins : fins + body.svg, back: fins, body: body.svg + bald, P, F, at, half };
}

// ---------- limbs: drawn anatomy. Stations per bone: [share of the bone, half width on the POINTED side of the first joint, half width on the other side, fur, fur], all in hh.
// jt = the joint: [distance of the bone point, distance of the fold, fur, 1 = same side as the first joint | -1 = the other side]
const ARM = { b: [[[-.06, .13, .12, 0, 0], [.07, .185, .165, 0, .02], [.24, .165, .165, 0, .04], [.45, .125, .145, 0, .05], [.68, .1, .115, .03, .03], [.87, .098, .1, .06, 0]],
  [[.12, .105, .1, .1, 0], [.27, .118, .112, .1, 0], [.46, .1, .1, .08, 0], [.68, .08, .082, .05, .02], [.88, .07, .073, .02, .03], [1.03, .082, .08, .05, .05]]], jt: [[.15, .095, .15, 1]] };
const LEG = { b: [[[-.05, .2, .17, 0, 0], [.1, .25, .22, 0, .03], [.3, .22, .215, 0, .07], [.52, .17, .175, 0, .09], [.74, .135, .135, 0, .06], [.9, .135, .12, 0, .02]],
  [[.1, .13, .12, 0, 0], [.26, .11, .145, 0, .05], [.45, .092, .128, 0, .08], [.66, .078, .095, 0, .08], [.86, .076, .08, 0, .06]],
  [[.14, .085, .082, 0, .05], [.45, .078, .076, 0, .03], [.75, .088, .084, 0, 0], [1.02, .11, .105, .02, .02]]], jt: [[.165, .12, .02, 1], [.135, .085, .13, -1]] };
const NECK = { b: [[[0, .24, .22, .05, .03], [.3, .17, .16, .1, .02], [.7, .14, .13, .08, .02], [1, .15, .14, .03, .02]]], jt: [] };
export function limb(J, kind, s, o) {
  const { k, light, seed = 1 } = o, lt = { ...LIGHT, ...light }, N = J.length - 1, wd = o.wide ?? 1, sc = o.sc ?? J.map(() => 1), out = [], inn = [], dir = [], nor = [], len = [];
  for (let i = 0; i < N; i++) { const d = un([J[i + 1][0] - J[i][0], J[i + 1][1] - J[i][1]]); dir.push(d); nor.push([-d[1] * s, d[0] * s]); len.push(dst(J[i], J[i + 1])); }
  const half = (i) => { const c = clamp(dir[i][0] * dir[i + 1][0] + dir[i][1] * dir[i + 1][1], -.94, 1); return Math.tan(Math.acos(c) / 2); };
  const bow = o.bow ?? kind.b.map((_, i) => (i ? .02 : .035)), cen = (i, u) => add(add(J[i], dir[i], u * len[i]), nor[i], Math.sin(clamp(u) * Math.PI) * len[i] * bow[i]), kk = (i, u) => k * wd * lerp(sc[i], sc[i + 1], clamp(u));
  const fF = o.fur ?? 1;
  for (let i = 0; i < N; i++) { const st = kind.b[i], a = i ? half(i - 1) : 0, b = i < N - 1 ? half(i) : 0;
    for (const [u, wo, wi, fo, fi] of st) { const K = kk(i, u); for (const [L, w, f, sd] of [[out, wo, fo, 1], [inn, wi, fi, -1]]) {   // the fold side stops before the other bone, always with the same number of points
        const fold = (j) => (kind.jt[j]?.[3] ?? 1) !== sd, lo = i && fold(i - 1) ? Math.min(.42, a * w * K * .95 / len[i]) : -.2, hi = i < N - 1 && fold(i) ? 1 - Math.min(.42, b * w * K * .95 / len[i]) : 1.2, uu = clamp(u, lo, hi) + (u < lo || u > hi ? (u - .5) * .02 : 0);
        L.push([...add(cen(i, uu), nor[i], sd * w * K), f * k * fF, sd]); } }
    if (i < N - 1) { const [wp, wf, fu, side] = kind.jt[i], nb = un(add(nor[i], nor[i + 1])), h = half(i), am = Math.min(1, h * 1.4), K = kk(i, 1), c = Math.cos(Math.atan(h)), P = add(J[i + 1], nb, side * wp * K * (1 + .28 * am)), Q = add(J[i + 1], nb, -side * Math.min(wf / Math.max(.5, c), wf * 1.5) * K);
      const t = un(add(dir[i], dir[i + 1], 1)), A = [[...add(add(P, t, -.07 * K), nb, -side * .02 * K), fu * k * .5 * fF, side], [...P, fu * k * .42 * fF, side], [...add(add(P, t, .07 * K), nb, -side * .02 * K), fu * k * .5 * fF, side]], B = [[...add(Q, t, -.03 * K), 0, -side], [...Q, 0, -side], [...add(Q, t, .03 * K), 0, -side]];
      (side > 0 ? out : inn).push(...A); (side > 0 ? inn : out).push(...B); } }
  const a = out.length, P = [...out, ...inn.slice().reverse()], r = o.root ?? 1; P.open = [[a - 1, a], [2 * a - 1 - r, 2 * a], [0, r]].filter((q) => q[1] > q[0]);
  // inside: a hollow along the bone, a lit muscle, thin hairs, bald bone at the joints
  const W = (i, u, v) => { const st = kind.b[i]; let j = 0; while (j < st.length - 2 && st[j + 1][0] < u) j++; const q = clamp((u - st[j][0]) / (st[j + 1][0] - st[j][0])), w = v >= 0 ? lerp(st[j][1], st[j + 1][1], q) : lerp(st[j][2], st[j + 1][2], q); return add(cen(i, u), nor[i], v * w * kk(i, u)); };
  const plane = (i, u0, u1, v0, v1, th, pw = 1) => { const A = [], B = []; for (let j = 0; j <= 9; j++) { const q = j / 9, u = lerp(u0, u1, q), v = lerp(v0, v1, q), h = th * Math.pow(Math.sin(Math.PI * clamp(q * .96 + .02)), pw); A.push(W(i, u, v - h)); B.push(W(i, u, v + h)); } return "M" + [...A, ...B.reverse()].map((p) => f1(p[0]) + " " + f1(p[1])).join("L") + "Z"; };
  let dk = "", li = "", bone = "", boneL = ""; const H = [], Hd = [], Hp = [];
  for (let i = 0; i < N; i++) { const q = nor[i][0] * lt.c[0] + nor[i][1] * lt.c[1], sl = q > 0 ? 1 : -1, n = i === 2 ? 4 : 9;
    dk += plane(i, .3, .97, -sl * .1, -sl * .42, .17) + plane(i, .02, .5, -sl * .62, -sl * .5, .2); li += plane(i, .06, .56, sl * .42, sl * .3, .24, .8) + plane(i, .5, .95, sl * .3, sl * .45, .16);
    for (let j = 0; j < n; j++) { const u = .05 + .9 * ((j * .618 + hash(seed, i + 3)) % 1), v = 1.7 * (hash(seed * 3 + j, 5 + i) - .5), p = W(i, u, v), L = k * (.07 + .09 * hash(seed + j, 9 + i)), h = [p[0], p[1], (dir[i][0] + nor[i][0] * v * .3) * L, (dir[i][1] + nor[i][1] * v * .3) * L, L * .11]; (j % 4 === 0 ? Hp : v * sl > -.1 ? H : Hd).push(h); }
    if (i < N - 1) { const [wp, , , side] = kind.jt[i], h = half(i), am = Math.min(1, h * 1.4); if (am > .12 && o.bald !== false) { const nb = un(add(nor[i], nor[i + 1])), t = [nb[1], -nb[0]], K = kk(i, 1) * wp, z = (a, b) => { const p = add(add(J[i + 1], nb, side * a * K), t, b * K); return f1(p[0]) + " " + f1(p[1]); };
      bone += `M${z(.92, -.75)}Q${z(1.3, 0)} ${z(.92, .75)}Q${z(.5, .72)} ${z(.12, .3)}L${z(.3, .08)}L${z(-.02, -.2)}Q${z(.4, -.6)} ${z(.92, -.75)}Z`; boneL += `M${z(.8, -.5)}Q${z(1.1, 0)} ${z(.8, .5)}Q${z(.62, .1)} ${z(.8, -.5)}Z`; } } }
  const fl = (d, c, op) => d ? `<path d="${d}" fill="${c}"${op ? ` opacity="${op}"` : ""}/>` : "", mw = k * wd * (sc[0] + sc[N]) * .5 * .11;
  const inner = fl(li, mix(M.furL, M.skinBL, .12)) + fl(dk, M.furD) + fl(bone, M.skinB) + fl(boneL, M.skinBL) + hairs(Hd, M.furD) + hairs(H, mix(M.furL, M.skinBL, .35)) + hairs(Hp, mix(M.furL, lt.ca >= .3 ? M.rimC : M.rimW, .32));
  const c = coat(P, { k: k * (o.lw ?? 1), k0: k, seed, light, every: 2, vary: 1.8, sh: [mw * .62, mw * .36], cols: BODYC(), inner, rim: o.rim });
  return { svg: c.svg, W, dir };
}
// ---------- hands and feet: A1's (tailypo-fur.mjs), one size bigger; f.under behind what it holds, f.over in front
function hand(pose, W, ang, side, o) {  const lt = { ...LIGHT, ...o.light }, k = o.k * (o.z ?? 1.12); return F.hand({ x: W[0], y: W[1], ang, k, side, pose, rimC: lt.ca, rimW: lt.wa * .8, dirC: lt.c, dirW: lt.w, seed: o.seed ?? 31, spread: o.spread ?? 1.1, claw: o.claw ?? 1, curl: o.curl ?? 0, view: o.view, f: o.f, to: o.to, u: o.to ? o.tu : undefined }); }
const FOOT = { T: { len: -.1, ang: 26 }, 1: { len: -.03 }, 2: { len: -.03 }, 3: { len: -.03 } };

// one arm: { S, E, W } + hand pose; returns { svg (limb over the wrist), under, over (hand in front of a prop, with the last piece of the forearm) }
function arm(a, s, o) {
  const { k, sd } = o, dA = angOf(a.E, a.W), ang = dA + clamp((((o.bend ?? 0) + 540) % 360 + 360) % 360 - 180, -52, 52), h = o.hand ? hand(o.hand, a.W, ang, o.thumb ?? 1, { ...o, z: o.hz, claw: o.claw }) : null, z = o.sc?.[2] ?? 1;
  const l = limb([a.S, a.E, a.W], ARM, s, { ...o, light: o.light, seed: o.seed ?? 5 });
  if (!o.quiet) { logArm({ owner: `it.${sd}`, shoulder: a.S, elbow: a.E, wrist: a.W, headH: k, handLen: .75 * k, creature: true }); if (h) logHand({ owner: `it.${sd}`, wrist: a.W, tip: h.at.tips[2], grip: h.at.grip, pose: o.hand, headH: k, arm: true, big: true }); }
  const id = TP.uid("cf"), r = .34 * k * z, m = add(a.W, un([a.E[0] - a.W[0], a.E[1] - a.W[1]]), r * .72);
  return { limb: l.svg, under: h?.under ?? "", over: h?.over ?? "", svg: (h ? h.under + h.over : "") + l.svg, hold: h ? { back: h.under + `<g id="${id}">${l.svg}</g>`, front: `${h.over}<clipPath id="${id}c"><circle cx="${f1(m[0])}" cy="${f1(m[1])}" r="${f1(r)}"/></clipPath><g clip-path="url(#${id}c)"><use href="#${id}"/></g>` } : null, hand: h };
}
function leg(H, K, A, B, s, o) { const { k, sd } = o, h = hand("flat", B, o.toe ?? 90, o.side ?? 1, { ...o, z: o.fz ?? .95, claw: .6, spread: o.fs ?? .85, f: FOOT, seed: 37 });
  if (!o.quiet) logLeg({ owner: `it.${sd}`, hip: H, knee: K, ankle: A, heel: A, toe: h.at.tips[2], headH: k, fwd: [0, 0], creature: true, planted: o.planted !== false });
  return h.svg + limb([H, K, A, B], LEG, s, { ...o, seed: o.seed ?? 11 }).svg; }
function neck(a, b, k, o) { return limb([add(a, un([a[0] - b[0], a[1] - b[1]]), .16 * k), b], NECK, o.s ?? 1, { k, light: o.light, seed: 21, root: 2, bald: false, bow: [o.bow ?? .1], ...o }).svg; }
// the bare stump: thumb-long, dry fur end, bald ring at the root
export function stump(x, y, ang, k, o = {}) { const p = [x, y], C = [[...p, .085 * k, 0, 0], [...pol(p, ang, .12 * k), .07 * k, k * .02, k * .02], [...pol(p, ang, .25 * k), .06 * k, k * .1, k * .1]], tuft = [-34, -20, -8, 3, 14, 27, 40].map((a, i) => { const b = pol(p, ang, .2 * k), l = k * (.15 + .07 * hash(i, 3)); return [b[0], b[1], Math.cos((ang + a) * D) * l, Math.sin((ang + a) * D) * l, k * .035]; });
  const c = Math.cos(ang * D), s = Math.sin(ang * D), z = (u, v) => f1(x + (u * c - v * s) * k) + " " + f1(y + (u * s + v * c) * k);
  return `<g data-part="stump">${hairs(tuft, M.furD)}${coat(tubeP(C), { k, light: o.light, seed: 6, every: 2, sh: [k * .04, k * .03], hi: [k * .1, k * .07], inner: `<path d="M${z(.02, -.1)}Q${z(.09, 0)} ${z(.02, .1)}L${z(.1, .09)}Q${z(.16, 0)} ${z(.1, -.09)}Z" fill="${M.skinBL}" opacity=".8"/>` }).svg}${o.warm ? `<path d="M${z(.03, .07)}Q${z(.14, .062)} ${z(.27, .05)}Q${z(.14, .1)} ${z(.03, .07)}ZM${z(.2, -.03)}Q${z(.32, 0)} ${z(.42, .04)}Q${z(.32, .035)} ${z(.2, -.03)}Z" fill="${M.rimW}"/>` : ""}${hairs(tuft.filter((_, i) => i % 2).map((h) => [h[0], h[1], h[2] * .8, h[3] * .8, h[4] * .6]), mix(M.furL, M.ear, .5))}</g>`; }
function headOf(x, y, k, st, hd = {}, nk) {
  const [bx, by] = nk ?? [x, y]; logHead({ owner: "it", head: [x, y], jaw: [x + un([bx - x, by - y])[0] * .34 * k, y + un([bx - x, by - y])[1] * .34 * k], neckTop: [x + un([bx - x, by - y])[0] * .3 * k, y + un([bx - x, by - y])[1] * .3 * k], neckBase: [bx, by], headH: k, rot: hd.roll ?? 0, hidden: true });
  return itHead({ t: st.t ?? 0, light: st.light, ...hd, x, y, k }).svg;
}

// ============================== POSES ==============================  joints in hh round the head centre of the finished pose
const RISE = { pel: [1.36, .8], wai: [1.36, .4], cag: [1.22, .02], che: [.96, -.44], nek: [.5, -.5], hip: [[1.2, .74], [1.5, .72]], heel: [[.91, 2.42], [1.99, 2.84]], ball: [[.62, 2.84], [1.93, 3.4]], sho: [[.36, -.2], [1.02, -.7]], wri: [[-.3, 1.66], [2.3, .1]], stu: [1.8, .66] };
const CROU = { pel: [1.5, 2.2], wai: [1.86, 1.94], cag: [1.86, 1.62], che: [1.4, 1.3], nek: [.82, 1.42], hd: [.12, 1.9], sho: [[.62, 1.6], [1.4, 1.2]], wri: [[-.2, 2.55], [2.45, 1.95]], heel: [[.95, 2.62], [2.06, 3.0]] };
const FRONT = { pel: [.1, 2.62], wai: [.03, 2.15], cag: [-.05, 1.6], che: [-.02, .85], nek: [.02, .2], hip: [[-.1, 2.46], [.3, 2.46]], heel: [[-.62, 5.1], [.62, 5.2]], ball: [[-.7, 5.7], [.74, 5.85]], sho: [[-.56, .3], [.56, .26]], wri: [[-.86, 3.2], [1.02, 3.1]], stu: [.1, 2.7] };
const FCROU = { pel: [.1, 4.1], wai: [.2, 3.7], cag: [.12, 3.3], che: [.05, 2.8], nek: [.02, 2.45], hd: [0, 2.35], sho: [[-.6, 2.6], [.6, 2.55]], wri: [[-.9, 4.2], [.95, 4.1]], heel: [[-.62, 5.1], [.62, 5.2]] };
const GRIP = .4, limbArc = (a, b, u, h) => { const m = mx(a, b, u); return [m[0], m[1] - Math.sin(u * Math.PI) * h]; };
// what is under the boards cannot be seen: everything except the strip below the front lip of the gap
const lipClip = (g, id) => `<clipPath id="${id}"><path d="M-3000 -3000H4000V5000H${f1(g.x + g.w / 2)}V${f1(g.y)}A${f1(g.w / 2)} ${f1(g.h / 2)} 0 0 1 ${f1(g.x - g.w / 2)} ${f1(g.y)}V5000H-3000Z"/></clipPath>`;
const sub = (c, a, b) => clamp((c - a) / (b - a));

// the back behind a head that faces us: high, wide, its row of bones in the middle, the ribs falling away left and right (key I1)
const backUp = (H, k, light, lean = 0, h = 1) => trunk({ axis: [[...add(H, [(.16 + lean) * k, -.92 * k * h]), .8], [...add(H, [(.17 + lean) * k, -.7 * k * h]), .98], [...add(H, [.1 * k, -.25 * k]), 1.15], [...add(H, [0, .35 * k]), 1.25]], from: .42, psi: 16, k, light, seed: 8, ribs: 6, wide: 1.12, fins: 8 }).svg;
// an elbow that always stands up and outwards, for arms whose shoulder and hand come close together
const spider = (S, W, L, e) => { const d = dst(S, W), n = un([(W[1] - S[1]) * e, -(W[0] - S[0]) * e]); return add(mx(S, W, .5), n, Math.sqrt(Math.max(.02 * L * L, L * L - d * d / 4))); };
function stand(st, hd) {
  const front = st.view === "front", G = front ? FRONT : RISE, C = front ? FCROU : CROU, { x, y, k, t = 0, light } = st, r = clamp(st.rise ?? 1), tip = st.tip ?? 0, q = tip / 7;
  // joint after joint: hips, waist, chest, neck, head; the arms hang behind and come last
  const R = (a, b) => ease(sub(r, a, b)), jj = { pel: R(0, .52), wai: R(.1, .62), cag: R(.2, .72), che: R(.28, .82), nek: R(.36, .9), hd: R(.44, 1), arm: R(.4, 1) };
  // tip: the hips go one way, the chest the other, the head furthest; the feet stay
  const T = { pel: [.3, .03], wai: [.12, .02], cag: [-.16, 0], che: [-.36, .05], nek: [-.5, .07], hd: [-.58, .1] }, o = [x, y], br = Math.sin(t * 1.7) * .008;
  const at = (a, b, n) => { const m = mx(a, b, jj[n]), tv = T[n]; return [o[0] + (m[0] + tv[0] * q) * k, o[1] + (m[1] + tv[1] * Math.abs(q) + (n === "che" ? br : 0)) * k]; }, J = (n) => at(C[n], n === "hd" ? [0, 0] : G[n], n);
  const jolt = (st.stump ?? 0) * .02 * k, pel = add(J("pel"), [jolt, 0]), wai = J("wai"), cag = J("cag"), che = J("che"), nek = J("nek"), H = J("hd"), hip = [0, 1].map((i) => add(pel, [(G.hip[i][0] - G.pel[0]) * k, (G.hip[i][1] - G.pel[1]) * k]));
  const cat = st.catch, cu = cat ? clamp(cat.u ?? 1) : 0, by = cat?.by, arc = (a, b, u, h) => limbArc(a, b, u, h * k);
  const feet = [0, 1].map((i) => { const b = st.feet?.[i] ?? add(o, G.ball[i], k); return by === (i ? "footR" : "footL") && cu ? arc(b, cat.at, cu, .28) : b; });
  const LL = front ? [[1.42, 1.42], [1.42, 1.42]] : [[1.1, .98], [1.2, 1.02]], legs = [0, 1].map((i) => { const base = add(o, G.ball[i], k), u = jj.pel, heel = [o[0] + lerp(C.heel[i][0], G.heel[i][0], u) * k + feet[i][0] - base[0], o[1] + lerp(C.heel[i][1], G.heel[i][1], u) * k + feet[i][1] - base[1]], s = front && i ? -1 : 1, z = ik(hip[i], heel, LL[i][0] * k, LL[i][1] * k, s); return { K: z.mid, A: z.end, B: feet[i], s }; });
  // arms: the elbows stay high, the hands swing a little late
  const sw = Math.sin(t * 1.3 + 1) * .03 - q * .12, U = front ? [[1.3, 1.62], [1.3, 1.62]] : [[1.0, .98], [1.0, 1.18]], sho = [0, 1].map((i) => at(C.sho[i], G.sho[i], "che")), hands = [front ? "hang" : "grip", "hang"];
  const wr = [0, 1].map((i) => add(mx(add(o, C.wri[i], k), add(o, G.wri[i], k), jj.arm), [sw * k * (i ? 1 : .6), 0])), fist = st.fist === undefined && !front ? add(o, [-.49, 1.97], k) : st.fist;
  if (!front && !st.fist && st.fist !== undefined) { hands[0] = "hang"; wr[0] = add(o, [-.02 + sw, 1.72], k); }
  if (!front && fist) { const el = add(mx(sho[0], fist, .52), [.22 * k, 0]), a = un([fist[0] - el[0], fist[1] - el[1]]), w = add(fist, a, -GRIP * k); wr[0] = st.fist === undefined ? mx(add(o, C.wri[0], k), w, jj.arm) : w; }
  const turn = [0, 0], grab = (i) => { const a = un([cat.at[0] - sho[i][0], cat.at[1] - sho[i][1] + .4 * k]); wr[i] = arc(wr[i], add(cat.at, a, -.36 * k), cu, .1); turn[i] = cu; }; if (cu && by === "handR") grab(1); if (cu && by === "handL") grab(0);
  if (st.claws) { const cq = clamp(st.clawsU ?? 1); wr[1] = arc(wr[1], add(st.claws, [.03 * k, -.34 * k]), ease(cq), .35); turn[1] = cq; }
  const es = [front ? 1 : -1, -1], A = [0, 1].map((i) => { const z = ik(sho[i], wr[i], U[i][0] * k, U[i][1] * k, es[i]); return { S: sho[i], E: z.mid, W: z.end }; });
  const psi = front ? 180 + 8 * Math.sin(q) : 122 - 6 * q, tr = trunk({ axis: [pel, wai, cag, che, nek], psi, k, light, seed: 3, ribs: 9, wide: front ? 1.08 : 1.05 });
  const stu = add(pel, [(G.stu[0] - G.pel[0]) * k, (G.stu[1] - G.pel[1]) * k]), stm = front ? "" : stump(stu[0] - .14 * k, stu[1] + .02 * k, -28 + (st.stump ?? 0) * 30, k * 1.1, { light });
  const Lg = legs.map((l, i) => leg(hip[i], l.K, l.A, l.B, l.s, { k, light, sd: i ? "R" : "L", seed: 11 + i, root: 3, toe: front ? (i ? 78 : 102) : i ? 96 : 158, side: i ? 1 : -1, fz: i ? 1 : .88 }));
  const Ar = A.map((a, i) => arm(a, es[i], { k, light, sd: i ? "R" : "L", seed: 5 + i * 3, hand: hands[i], thumb: front ? (i ? 1 : -1) : i ? 1 : 1, root: 3, to: turn[i] ? "hook" : undefined, tu: turn[i], bend: hands[i] !== "hang" ? 0 : lerp(front ? (i ? 6 : -6) : i ? -12 : 0, st.claws ? clamp(90 - angOf(a.E, a.W), -66, 66) : 0, turn[i]), spread: hands[i] === "hang" ? 1.5 : 1.1 }));
  const nk = neck(nek, add(H, [front ? 0 : .2 * k, front ? .1 * k : -.02 * k]), k, { light, s: 1 }), h = headOf(H[0], H[1], k, st, { ...hd, roll: (hd.roll ?? 0) - tip * .4 }, nek);
  // front view: the high back stands up behind the head with its row of bones
  const hump = front ? backUp(H, k, light, q * .1) : "";
  const held = !front && fist && hands[0] === "grip", hook = [0, 1].filter((i) => turn[i] > .5), body = (i) => held && !i ? Ar[0].hold.back : hook.includes(i) ? Ar[i].hold.back : Ar[i].svg;
  const parts = front ? [hump, Lg[0], Lg[1], ...[0, 1].map((i) => hook.includes(i) ? Ar[i].hold.back : Ar[i].limb), tr.svg, ...[0, 1].map((i) => hook.includes(i) ? "" : Ar[i].under + Ar[i].over), nk, h] : [stm, body(0), tr.back, Lg[0], tr.body + needle(...tr.P(.9, .35), 24, .26 * k) + needle(...tr.P(.8, .72), -62, .26 * k), Lg[1], body(1), nk, h];
  return { back: parts.join(""), front: (held ? Ar[0].hold.front : "") + hook.map((i) => Ar[i].hold.front).join(""), at: { head: H, handL: A[0].W, handR: A[1].W, footL: legs[0].B, footR: legs[1].B, stump: stu, chest: che, neck: nek, elbowL: A[0].E, elbowR: A[1].E } };
}

// ---- flat on the floor: tar. The floor's perspective makes it bigger as it comes; what passes the lip of the gap is gone
function pour(st, hd) {
  const u = clamp(st.u ?? 0), g = { w: 520, h: 150, ...st.gap }, hz = st.hz ?? 560, light = st.light, t = st.t ?? 0; if (st.back) return gone(st, hd, u, g);
  const K = st.k0 ?? g.w * .44, from = st.from ?? [820, 760], sc = (y) => Math.pow(clamp((y - hz) / (g.y - hz), .02, 1.4), .5), way = (s) => { const q = clamp(s, -.3, 1), b = Math.sin(clamp(q) * Math.PI) * .16 * (g.y - from[1]); return s <= 1 ? [lerp(from[0], g.x, q) + b * .7, lerp(from[1], g.y, q * (.62 + .38 * clamp(q)))] : [g.x, g.y + (s - 1) * 900]; };
  const run = Math.pow(sub(u, .1, .72), 1.25), sH = .1 + 1.95 * run, fall = (d) => ease(sub(u, d, d + .13)), F0 = K * sc(from[1]);
  // a wet coat: it stands bent for a moment, then every joint drops flat, the head first
  const stack = { hd: [-.55, -1.25], nek: [-.25, -1.75], che: [.05, -1.95], cag: [.4, -1.5], wai: [.5, -1.0], pel: [.35, -.55] }, at = (n, back, d) => { const a = add(from, stack[n], F0), s = sH - back, b = way(s), v = mx(a, b, fall(d)); return [...v, sc(Math.max(from[1], Math.min(b[1], g.y)))]; };
  const H = at("hd", 0, 0), nek = at("nek", .13, .02), che = at("che", .22, .03), cag = at("cag", .34, .04), wai = at("wai", .43, .05), pel = at("pel", .52, .06), back2 = way(sH - .86), id = TP.uid("lip"), flat = fall(.05);
  // the puddle that runs with it, tongues along the seams of the boards ahead, two long smears behind: ONE black shape, bones travel in it
  const pts = []; for (let i = 0; i <= 18; i++) { const q0 = i / 18, s = sH - .98 + 1.02 * q0, p = way(Math.min(1.08, s)), q = sc(Math.min(p[1], g.y)), w = K * q * (.1 + .86 * Math.pow(Math.sin(Math.PI * Math.pow(q0, 1.15) * .95), .8)) * (1 + .09 * Math.sin(i * 1.1 + u * 14)) * flat * (s > .84 ? 1 - .34 * sub(s, .84, 1.02) : 1); pts.push([...p, Math.max(1, w), 0]); }
  const smear = (e, i) => { const P = []; for (let j = 0; j <= 7; j++) { const s = sH - .5 - .62 * j / 7, p = way(s), q = sc(Math.min(g.y, p[1])); P.push([p[0] + e * K * q * (.2 + .5 * Math.sin(j / 7 * 2.4 + i * .4)) * flat, p[1], Math.max(1, K * q * (.22 - .19 * j / 7) * flat)]); } return coat(tubeP(P, { tip: "round" }), { k: K, seed: 15 + i, light, cols: TARC(), sh: [0, 0], rimW: K * .016, ink: 3 }).svg; };
  let tar = ""; if (flat > .05 && sH < 2.05) { const c = coat(tubeP(pts, { tip: "round" }), { k: K, seed: 14, light, cols: TARC(), sh: [0, 0], rimW: K * .026, ink: 3 }); let ton = ""; for (let i = 0; i < 6; i++) { const s0 = Math.min(1, sH - .1 - .12 * hash(i, 3)), s1 = Math.min(1.02, sH + (.08 + .15 * hash(i, 7)) * Math.sin(sub(u, .1, .3) * Math.PI * .5)), a = way(s0), b = way(s1), v = (i - 2.5) / 2.6; ton += coat(tubeP([[a[0] + v * K * .62 * sc(a[1]), a[1], K * .17 * sc(a[1])], [lerp(a[0], b[0], .6) + v * K * .8 * sc(a[1]), lerp(a[1], b[1], .6), K * .06 * sc(b[1])], [lerp(a[0], b[0], .94) + v * K * .84 * sc(a[1]), lerp(a[1], b[1], .94), K * .07 * sc(b[1])], [b[0] + v * K * .84 * sc(a[1]), b[1], K * .03 * sc(b[1])]], { tip: "round" }), { k: K, seed: 30 + i, light, cols: TARC(), sh: [0, 0], rimW: K * .014, ink: .1 }).svg; } tar = smear(-1, 0) + smear(1, 1) + ton + c.svg; }
  const legs0 = flat < .6 ? [-1, 1].map((e, i) => { const h = add(pel, [e * .16 * F0, 0]), f0 = add(from, [e * .5, .1], F0), z = 1 - flat * .8; return leg(h, add(from, [e * .8, -.7 * z], F0), add(from, [e * .5, -.3 * z], F0), f0, -e, { k: F0, light, sd: i ? "R" : "L", root: 3, toe: 90, seed: 11 + i, planted: false }); }).join("") : "";
  // the arms run with it, take hold of the boards left and right of the gap, the body goes through between them; then one goes, then the other
  const arms = [-1, 1].map((e, i) => { const start = add(from, [e * .85, .1], F0), wp = way(Math.min(1, sH + .1)), run_ = add(wp, [e * 1.05 * K * sc(wp[1]), 0]), hold = [g.x + e * g.w * (i ? .7 : .73), g.y + g.h * (i ? .35 : .8)], w0 = mx(mx(start, run_, fall(.04 + .03 * i)), hold, ease(sub(sH, .45 + .1 * i, .85 + .1 * i))), step = Math.abs(Math.sin(sH * 9 + i * 1.6)) * .16 * K * sc(w0[1]) * flat * (1 - sub(sH, .7, .95));
    const [a0, a1, a2, a3] = i ? [.84, .92, .95, 1] : [.71, .79, .82, .88], go = ease(sub(u, a0, a1)), back = ease(sub(u, a1, a2)), dn = Math.pow(sub(u, a2, a3), 1.4), lip = [g.x + e * g.w * .3, g.y + g.h * .46 + .2 * K], cl = add(mx(w0, lip, go), [0, -step - back * .19 * K + dn * 2.6 * K]), inG = sub(sH, .95, 1.2), c = inG > 0 ? mx(add(way(Math.min(1, sH - .2)), [e * .42 * K * che[2], 0]), [g.x + e * g.w * .2, g.y], ease(inG)) : add(che, [e * .42 * K * che[2], .04 * K]), S0 = c;
    const zz = sc(clamp(lerp(c[1], cl[1], .5), from[1], g.y)) * .9, kz = K * zz, W = add(cl, [0, -.72 * kz]), S = mx(S0, [W[0] - e * .62 * K, W[1]], go), L = Math.max(dst(S, W) * .52, 1.0 * kz), E = spider(S, W, L, e), A = arm({ S, E, W }, e < 0 ? 1 : -1, { k: kz, light, sd: i ? "R" : "L", seed: 5 + i * 3, hand: "walk", thumb: e < 0 ? -1 : 1, bend: 90 + e * -8 * (1 - go) - angOf(E, W), hz: 1.25, root: 3, quiet: dn > .3 }); return { A, W, E, svg: back < .98 && go > .02 }; });
  const tr = trunk({ axis: [pel, wai, cag, che, nek], psi: 6 * Math.sin(u * 20), k: K, light, seed: 3, ribs: 9, wide: 1.12, fins: 13, melt: flat > .5 }), hv = sH < 1.6, hk = K * H[2] * 1.05, nk = hv ? neck(nek, H, hk, { light }) : "", h = hv ? headOf(H[0], H[1] - .1 * hk, hk, st, { pitch: 24, yaw: 0, ...hd }, nek) : "", C = (z) => `<g clip-path="url(#${id})">${z}</g>`;
  const svg = lipClip(g, id) + C(tar + legs0 + (sH < 1.75 ? tr.svg : "") + (flat > .5 ? nk + h : "")) + arms.map((a) => a.svg ? C(a.A.limb) + a.A.under + a.A.over : C(a.A.svg)).join("") + (flat > .5 ? "" : C(nk + h));
  return { back: svg, front: "", clip: id, at: { head: H, handL: arms[0].W, handR: arms[1].W, footL: back2, footR: back2, stump: pel, chest: che, neck: nek, elbowL: arms[0].E, elbowR: arms[1].E } };
}
// ---- 24a: backwards into the gap, the face to us; the eyes go under last, then the last claw
function gone(st, hd, u, g) {
  const k = st.k0 ?? g.w * .5, light = st.light, id = TP.uid("lip"), lip = g.y + g.h / 2, f = ease(sub(u, 0, .22)), si = ease(sub(u, .3, .8)), H = [g.x + 14 * Math.sin(u * 9) * (1 - f), lerp(g.y - 1.25 * k, g.y - .42 * k, f) + si * 1.75 * k], up = (1 - f) * .35;
  const nek = add(H, [.02 * k, .1 * k]), hump = backUp(H, k, light, 0, lerp(1.1, .8, f)) + (si < .5 ? trunk({ axis: [[...add(H, [.06 * k, 1.95 * k]), .9], [...add(H, [.03 * k, 1.3 * k]), 1], [...add(H, [0, .7 * k]), 1.02], [...nek, 1]], from: .42, psi: 183, k, light, seed: 3, ribs: 8, wide: 1.06 }).svg : "");
  const arms = [-1, 1].map((e, i) => { const far = [g.x + e * (i ? 1.42 : 1.56) * k, lip + (i ? .95 : 1.25) * k], hold = [g.x + e * g.w * .3, g.y + g.h * .46 + .2 * k], [s0, s1, a1, a2, a3] = i ? [.42, .74, .93, .965, 1] : [.24, .56, .66, .71, .78], sl = ease(sub(u, s0, s1)), bk = ease(sub(u, a1, a2)), dn = Math.pow(sub(u, a2, a3), 1.3), z = lerp(1.1, .92, sl) * k, cl = add(mx(far, hold, sl), [0, -Math.sin(sl * Math.PI) * .06 * k - bk * .19 * k + dn * 2.7 * k]);
    const W = add(cl, [0, -.72 * z]), S = mx([g.x + e * .46 * k, Math.min(g.y + .02 * k, H[1] + .5 * k)], [W[0] - e * .64 * k, W[1]], sl), L = Math.max(dst(S, W) * .52, .98 * k), E = spider(S, W, L, e), q = arm({ S, E, W }, e < 0 ? 1 : -1, { k: z, light, sd: i ? "R" : "L", seed: 5 + i * 3, hand: "walk", thumb: e < 0 ? -1 : 1, bend: 90 - e * 8 * (1 - sl) - angOf(E, W), hz: 1.25, root: 3, quiet: dn > .3 }); return { z: q, W, E, sl, bk }; });
  const eyes = headOf(H[0], H[1], k, st, { yaw: 0, pitch: lerp(6, -8, si), ...hd }, nek), C = (s) => `<g clip-path="url(#${id})">${s}</g>`;
  const A = arms.map((a) => a.bk > .98 ? C(a.z.svg) : a.sl > .9 ? C(a.z.limb) + a.z.under + a.z.over : a.z.svg);
  return { back: lipClip(g, id) + C((si < 1 ? hump : "") + (H[1] < lip + 1.2 * k ? eyes : "")) + A[0] + A[1], front: "", clip: id, at: { head: H, handL: arms[0].W, handR: arms[1].W, footL: [g.x, g.y], footR: [g.x, g.y], stump: [g.x, g.y], chest: add(H, [0, .5 * k]), neck: nek, elbowL: arms[0].E, elbowR: arms[1].E } };
}

// ---- 21a: low, backwards, elbows high above the spine; pull, dead stop, pull
function drag(st, hd) {
  const { x, y, k, light } = st, g = { w: 440, h: 130, ...st.gap }, ph = st.phase ?? 0, n = Math.floor(ph), f = ph - n, e = ease(sub(f, .06, .42)), jerk = Math.sin(sub(f, .06, .5) * Math.PI), dir = un([g.x - x + .1 * k, (g.y - y) * .45]), step = (st.step ?? .3) * k, pull = [dir[0] * step * (n + e), dir[1] * step * (n + e)];
  const o = add([x, y], pull), P = (a, b) => [o[0] + a * k, o[1] + b * k], H = [o[0], o[1] + jerk * .05 * k], nek = P(.1, -.06), che = P(.16, -.5 - .12 * jerk), cag = P(.52, -.62 - .2 * jerk), wai = P(.8, -.12 - .06 * jerk), pel = P(.8, .5), fist = st.fist ? add(st.fist, pull) : P(-.8, .95);
  const S0 = P(-.18, -.12), S1 = P(.5, -.3), a0 = un([fist[0] - o[0] + .5 * k, fist[1] - o[1] + 1.1 * k]), W0 = add(fist, a0, -GRIP * k), z0 = ik(S0, W0, 1.36 * k, 1.5 * k, 1);
  // the other hand stays where it stood while the body goes, then it is there too late
  const lag = ease(sub(f, .42, .56)), pl = add(P(.52, 1.46), [-dir[0] * step * e * (1 - lag), -dir[1] * step * e * (1 - lag) - Math.sin(lag * Math.PI) * .18 * k]), z1 = ik(S1, add(pl, [.04 * k, -.86 * k]), 1.2 * k, 1.5 * k, -1);
  const feet = [0, 1].map((i) => [g.x + (i ? .24 : -.2) * g.w, g.y + .42 * k]), hips = [P(.7, .56), P(.92, .54)], id = TP.uid("lip");
  const lg = [0, 1].map((i) => { const A = add(feet[i], [i ? .1 * k : -.04 * k, -.46 * k]), l = Math.max(.72 * k, dst(hips[i], A) * .6), q = ik(hips[i], A, l, l, i ? -1 : 1); return leg(hips[i], q.mid, q.end, feet[i], i ? -1 : 1, { k: k * .9, light, sd: i ? "R" : "L", seed: 11 + i, root: 3, toe: i ? 84 : 98, side: i ? 1 : -1, wide: .9 }); });
  const A0 = arm({ S: S0, E: z0.mid, W: z0.end }, 1, { k, light, sd: "L", seed: 5, hand: "grip", thumb: -1, root: 3 }), A1 = arm({ S: S1, E: z1.mid, W: z1.end }, -1, { k, light, sd: "R", seed: 8, hand: "walk", thumb: -1, bend: clamp(94 - angOf(z1.mid, z1.end), -56, 56), root: 3, hz: 1.2 });
  const tr = trunk({ axis: [[...pel, .8], [...wai, .84], [...cag, .92], [...che, 1], [...nek, .95]], psi: 42, k, light, seed: 3, ribs: 9, wide: 1 }), stu = add(pel, [.2 * k, .12 * k]);
  return { back: lipClip(g, id) + `<g clip-path="url(#${id})">${lg[0]}${lg[1]}</g>` + stump(stu[0], stu[1], 24 + (st.stump ?? 0) * 30, k, { light }) + A0.hold.back + tr.svg + neck(nek, add(H, [.18 * k, 0]), k, { light }) + A1.svg + headOf(H[0], H[1], k, st, { yaw: -30, pitch: 6, ...hd }, nek), front: A0.hold.front, at: { head: H, handL: z0.end, handR: z1.end, footL: feet[0], footR: feet[1], stump: stu, chest: che, neck: nek, elbowL: z0.mid, elbowR: z1.mid, pull, fist } };
}

// ---- 22a: five frames from small to all of the picture
function jump(st, hd) {
  const u = clamp(st.u ?? 1), v = Math.pow(u, 1.7), s = lerp(.2, 1, v), k = st.k * s, from = st.from ?? [st.x, st.y + 120], o = [lerp(from[0], st.x, ease(u)), lerp(from[1], st.y, ease(u)) - Math.sin(u * Math.PI) * .3 * k], light = st.light, P = (a, b) => [o[0] + a * k, o[1] + b * k], op = ease(sub(u, .1, .8)), H = o;
  const nek = P(0, .22), che = P(.02, .82), cag = P(.05, 1.42), wai = P(.1, 1.86), pel = P(.12, 2.16);
  // below the ribs it is starved to a wrist's width at once, and what follows (hips, hind legs) streams away behind it into the dark
  const tr = trunk({ axis: [[...P(.46, 2.56), .5], [...P(.23, 2.1), .92], [...P(.07, 1.56), .98], [...che, 1], [...nek, 1.02]], psi: 184, k, light, seed: 3, ribs: 9, wide: 1.12 }), hump = backUp(H, k, light);
  const trail = [[[.4, 2.36], [.72, 2.78], [1.1, 3.06], [1.66, 3.2], .19, 41], [[.42, 2.42], [.58, 2.94], [.82, 3.36], [1.24, 3.76], .17, 43]].map(([a, b, c, d, w, sd]) => coat(tubeP([[...P(...a), w * k, .06 * k, .06 * k], [...P(...b), w * .8 * k, .12 * k, .1 * k], [...P(...c), w * .5 * k, .14 * k, .12 * k], [...P(...d), .02 * k, .1 * k, .08 * k]]), { k, seed: sd, light, cols: BODYC(), sh: [k * .06, k * .04], hi: [k * .2, k * .1] }).svg).join("");
  const ar = [-1, 1].map((e, i) => { const S = P(e * .3, .5), E = P(e * lerp(1.2, 1.42, op), lerp(-.3, -.42, op)), W = P(e * lerp(.85, 1.1, op), lerp(.52, .52, op) + (i ? .16 : 0)); return { E, W, a: arm({ S, E, W }, e < 0 ? 1 : -1, { k, light, sd: i ? "R" : "L", seed: 5 + i * 3, sc: [1, 1.35, lerp(1.6, 2.1, op)], hand: "flat", view: "palm", thumb: e < 0 ? 1 : -1, bend: 90 - e * lerp(-10, 14, op) - angOf(E, W), hz: lerp(1.3, 1.95, op), spread: 1.25, claw: 1.15, root: 3 }) }; });
  return { back: trail + hump + ar[0].a.limb + ar[1].a.limb + tr.svg + ar.map((a) => a.a.under + a.a.over).join("") + neck(nek, add(H, [0, .2 * k]), k, { light }) + headOf(H[0], H[1], k, st, { yaw: 0, gape: op, ...hd }, nek), front: "", at: { head: H, handL: ar[0].W, handR: ar[1].W, footL: P(-.6, 3), footR: P(.8, 3), stump: pel, chest: che, neck: nek, elbowL: ar[0].E, elbowR: ar[1].E } };
}

// ---- 22b: from above, over its shoulder: the back full of fins and fur at the right, two arms down to the pillow
function over(st, hd) {
  const { x, y, k, light } = st, pu = clamp(st.pull ?? 0), P = (a, b) => [x + a * k, y + b * k], C = st.claws ?? [[190, 1010], [880, 1080]], br = Math.sin((st.t ?? 0) * 1.7) * .012, H = [x, y];
  const nek = P(.38, .52), che = P(.74, 1.3 + br), cag = P(.46, 2.25), wai = P(.16 - .03 * pu, 3.05), pel = P(-.12, 3.72), tr = trunk({ axis: [[...pel, 1.55], [...wai, 1.5], [...cag, 1.25], [...che, 1.04], [...nek, .92]], psi: 14 - 5 * pu, k, light, seed: 3, ribs: 9, wide: 1.06, det: 2.6, fins: 17 });
  const S = [P(.2, .8), P(1.0, 1.7)], ar = [0, 1].map((i) => { const a = i ? [-.12, -1] : [-.16, -1], W = add(C[i], a, .4 * k), s = i ? -1 : 1, E = i ? P(.98, .72) : P(-1.0, .42); return { E, W, a: arm({ S: S[i], E, W }, angOf(S[i], E) && s, { k: k * .94, light, sd: i ? "R" : "L", seed: 5 + i * 3, hand: "walk", thumb: i ? -1 : 1, bend: 90 - angOf(E, W), root: 3, hz: 1.2, spread: 1.25 }) }; });
  // two places where Pa's hands are lost in the fur: tufts in front of his fingers
  const pull0 = pu * .05 * k, hang = [[-.07, 3.02], [.27, 2.9]].map(([a, b]) => add(P(a, b), [0, pull0])), tf = []; hang.forEach((p, j) => { for (let i = 0; i < 15; i++) { const q = (i - 7) / 7, a = 96 + 26 * q + 14 * (hash(i, j) - .5), l = k * (.19 + .09 * hash(i, 5 + j)) * (1 - .3 * q * q); tf.push([p[0] + q * .21 * k, p[1] - .19 * k + .1 * k * q * q + .07 * k * hash(i, 9), Math.cos(a * D) * l, Math.sin(a * D) * l, l * .24]); } });
  const nk = neck(nek, P(.14, .12), k, { light, s: -1 }), h = headOf(x, y, k, st, { yaw: -70, pitch: 24, ...hd }, nek);
  return { back: ar[0].a.svg + tr.svg + ar[1].a.svg, front: hairs(tf, M.furD) + hairs(tf.filter((_, i) => i % 3 === 1).map((h) => [h[0], h[1] + .03 * k, h[2] * .8, h[3] * .8, h[4] * .55]), mix(M.furL, M.skinBL, .3)) + nk + h, at: { head: H, handL: ar[0].W, handR: ar[1].W, footL: pel, footR: pel, stump: pel, chest: che, neck: nek, elbowL: ar[0].E, elbowR: ar[1].E, hang } };
}

// ---- 23a: the head big in front, the long body running away behind it to the bare stump
function lookBack(st, hd) {
  const { x, y, k, light } = st, sa = st.stumpAt ?? [860, 960], P = (a, b) => [x + a * k, y + b * k], br = Math.sin((st.t ?? 0) * 1.7) * .01, wag = st.wag ?? st.stump ?? 0, pel = add(sa, [-.16 * k + wag * 4, .02 * k]), nek = P(.06, .5), che = P(.42, .86 + br), cag = [lerp(x, pel[0], .76), lerp(y + .85 * k, pel[1], .5) - .1 * k], wai = [lerp(x, pel[0], .92), lerp(y + .75 * k, pel[1], .86)];
  const tr = trunk({ axis: [[...pel, .46], [...wai, .46], [...cag, .68], [...che, 1.0], [...nek, 1.1]], psi: 48, k, light, seed: 3, ribs: 10, wide: 1.04, fins: 12, finTo: .74, det: 1.6 }), stm = stump(sa[0] - .05 * k, sa[1] - .02 * k, -22 + wag * 34, k * .46, { light: { ...light, ca: .3 }, warm: 1 });
  const lg = [0, 1].map((i) => { const h = add(pel, [i ? .06 * k : -.02 * k, .06 * k]), q = k * .4; return leg(h, add(h, [i ? 1.05 : .5, .55], q), add(h, [i ? .72 : .1, 1.45], q), add(h, [i ? .9 : .2, 1.9], q), i ? -1 : -1, { k: q, light, sd: i ? "R" : "L", seed: 11 + i, root: 3, toe: 80, side: 1 }); });
  // the neck: ONE closed shape from the skull down into the shoulders
  const nC = [[...P(-.02, .06), .17 * k, 0, 0], [...P(.02, .3), .17 * k, .05 * k, .02 * k], [...P(.1, .5), .172 * k, .08 * k, .02 * k], [...P(.2, .7), .18 * k, .08 * k, .02 * k], [...P(.32, .9), .19 * k, .08 * k, .03 * k], [...P(.44, 1.08), .16 * k, .06 * k, .05 * k]], nH = Array.from({ length: 16 }, (_, i) => { const u = .1 + .8 * ((i * .618) % 1), c = nC[Math.min(4, Math.floor(u * 5))], v = 1.5 * (hash(i, 81) - .5), l = k * (.09 + .07 * hash(i, 82)); return [c[0] - v * .13 * k, c[1] + v * .12 * k + (u * 5 % 1) * .16 * k, l * .55, l * .84, k * .012]; });
  const nk = coat(tubeP(nC, { tip: "round" }), { k, light, seed: 27, every: 3, sh: [k * .1, k * .04], cols: BODYC(), inner: hairs(nH, mix(M.furL, M.skinBL, .35)) }).svg;
  const S1 = P(.55, 1.2), E1 = P(1.02, 1.5), W1 = P(.92, 2.06), a1 = arm({ S: S1, E: E1, W: W1 }, -1, { k: k * .8, light, sd: "R", seed: 8, hand: "flat", thumb: -1, bend: 4, root: 3 }), S0 = P(-.2, .8), E0 = P(-.86, 1.1), W0 = P(-.74, 1.84), a0 = arm({ S: S0, E: E0, W: W0 }, 1, { k, light, sd: "L", seed: 5, hand: "flat", thumb: 1, root: 3 });
  return { back: stm + lg[0] + lg[1] + a0.svg + nk + tr.svg + a1.svg, front: headOf(x, y, k, st, { yaw: 120, ...hd }, nek), at: { head: [x, y], handL: W0, handR: W1, footL: pel, footR: pel, stump: sa, chest: che, neck: nek, elbowL: E0, elbowR: E1 } };
}

// ---- 3b: a strip of flank 1900 px long: rib after rib, the hollow, the hip bone, the bare stump against the wood
function ribsPan(st) {
  const w = st.w ?? 820, k = st.k0 ?? 640, x = st.x ?? 640, y = st.y ?? 860, light = st.light, u = clamp(st.u ?? 0), kn = clamp(st.knock ?? 0), off = (1 - u) * w, X = (a) => x + a + off, jo = kn * 7;
  const axis = [[X(-26) + jo, y - 6, .72], [X(-380) + jo, y - 16, 1.02], [X(-740) + jo * .6, y - 62, 1], [X(-1060), y - 100, 1], [X(-1380), y - 104, 1], [X(-1700), y - 60, 1]], tr = trunk({ axis, psi: 78, k, light, seed: 3, ribs: 10, wide: 1, det: 3, fins: 15 });
  const th = limb([[X(-300), y + 60], [X(-560), y + 760], [X(-200), y + 1500]], LEG, 1, { k: k * .95, light, seed: 11, root: 3 }).svg, b = st.board ?? 830, sx = X(-70) + jo, ks = 620, len = .4 * ks, far = [], near = [], reach = clamp((b - x + 60 - len) / 1.2, 0, 60);
  for (let i = 0; i < 90; i++) { const back = i % 3, uu = back ? .02 + .34 * hash(i, 51) : .42 + .55 * hash(i, 52), v = back ? 1.8 * hash(i, 53) - .9 : .62 + .34 * hash(i, 54), p = tr.P(uu, v), l = k * (.05 + .1 * hash(i, 55)), a = (back ? 22 + 34 * (.5 - v * .5) : 14) + 22 * (hash(i, 56) - .5); (i % 5 < 2 ? near : far).push([p[0], p[1], Math.cos(a * D) * l, Math.sin(a * D) * l, l * .1]); }
  const scar = [[.3, .1], [.335, .16], [.37, .08]].map(([a, b]) => { const p = tr.P(a, b), q = tr.P(a + .012, b - .5); return [p[0], p[1], q[0] - p[0], q[1] - p[1], k * .012]; }), fur = hairs(far, M.furD) + hairs(near, mix(M.furL, M.skinBL, .5)) + hairs(scar, M.skinBL) + needle(...tr.P(.7, .8), 40, k * .26) + needle(...tr.P(.2, .55), 118, k * .26);
  return { back: tr.svg + fur + th + stump(sx + kn * reach, y - 40 + (1 - kn) * -6, lerp(-34, 4, kn), ks, { light }), front: "", at: { head: [X(-1900), y], stump: [sx + kn * reach, y - 40], chest: [X(-1230), y], tip: [sx + kn * reach + len, y - 30] } };
}
const POSES = { stand, pour, drag, jump, over, lookBack, ribsPan };
export function body(pose, st, head = {}) { const f = POSES[pose]; if (!f) throw new Error(`tailypo body: no pose "${pose}" (have ${Object.keys(POSES).join(", ")})`); const r = f({ t: 0, ...st }, head), g = (s, n) => s ? `<g data-part="it-${n}">${s}</g>` : ""; r.back = g(r.back, "back"); r.front = g(r.front, "front"); r.svg = r.back + r.front; return r; }
