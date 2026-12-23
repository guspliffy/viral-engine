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
//                `at.head` is where the head really is (rise, tip): the caption and the eyes of the others follow it.
//   "pour"     { u 0..1, from: [x, y], gap: { x, y, w, h }, hz, back: false | true }      11a head first, arms last | 24a backwards, face to us, eyes under last, then the last claw. All numbers from PL.VIEWS.POUR / GONE. Draw the gap first.
//   "drag"     { fist: [x, y] (round Pa's ankle or braces), gap: { x, y, w, h }, phase (1 = one pull: fast, dead stop) }   at.pull = [dx, dy] px it has moved in this phase, add it to Pa
//   "jump"     { u 0..1 (5 f), from: [x, y] }      x, y, k = the head in the full picture
//   "over"     { claws: [[x, y], [x, y]], pull 0..1 (Pa hangs on it) }       at.hang = [[x, y], [x, y]] two places in the back fur for Pa's hands; front = the tufts over his fingers + head
//   "lookBack" { stumpAt: [x, y], wag -1..1 }      "ribsPan"  { u 0..1 (the travel: ribs, hollow, hip bone, stump), knock 0..1, w: 820 (px of travel), x: 640, y: 860, board: 830 }
//   TB.tipAt(t, { a: 6, period: 1.5 }) -> { tip, catchU }   the loss of balance: slow over 0.5 s, too far, jerk back in 3 f        TB.beat(t, hits[]) -> stump -1..1 that knocks at the given seconds
import * as TP from "../../legend-tp-look.mjs";
import { logArm, logHand, logLeg, logHead } from "../../limbs.mjs";
import { coat, tubeP, hairs, needle, spline, sliver, D, f1, ease, ramp, LIGHT } from "./tailypo-tail.mjs";
const { M, E, hash, clamp, lerp, mix } = TP;
const A1 = await import("./tailypo.mjs").catch(() => ({}));
const add = (a, b, f = 1) => [a[0] + b[0] * f, a[1] + b[1] * f], mx = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)], dst = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), un = (a) => { const l = Math.hypot(a[0], a[1]) || 1; return [a[0] / l, a[1] / l]; };
const pol = (p, a, l) => [p[0] + Math.cos(a * D) * l, p[1] + Math.sin(a * D) * l], angOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D;
// two bones to a target; s = which side the joint goes. Clamped softly: it can always reach, never tears
export function ik(A, B, l1, l2, s) { const d0 = dst(A, B), d = clamp(d0, Math.abs(l1 - l2) * 1.02 + .1, (l1 + l2) * .995), dir = un([B[0] - A[0], B[1] - A[1]]), x = (d * d + l1 * l1 - l2 * l2) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * s; return { mid: [A[0] + dir[0] * x - dir[1] * h, A[1] + dir[1] * x + dir[0] * h], end: add(A, dir, d) }; }
export function tipAt(t, { a = 6, period = 1.5 } = {}) { const q = t / period, i = Math.floor(q), f = q - i, s = i % 2 ? -1 : 1, up = ease(f / .42), back = ramp(f, .5, .56), over = Math.exp(-Math.max(0, f - .56) * 14) * Math.sin(Math.max(0, f - .56) * 40) * .25; return { tip: s * a * (up * 1.1 * (1 - back * .85) + (f > .56 ? over : 0)) * (1 - ramp(f, .7, 1) * 1), catchU: ramp(f, .46, .54) * (1 - ramp(f, .84, 1)), side: s }; }
export const beat = (t, hits = []) => { let v = 0; for (const h of hits) { const q = t - h; if (q > -.16 && q <= 0) v = -Math.sin((q + .16) / .16 * Math.PI) * .5 + ease((q + .16) / .16); else if (q > 0 && q < .28) v = Math.exp(-q * 14) * Math.cos(q * 42); } return v; };

// ---------- the trunk: a bent, starved barrel. axis = pelvis -> neck base [x, y, scale]; psi = where the spine is: 0 back to us, 90 at the axis' right edge, 180 front to us
const WU = [0, .07, .15, .23, .31, .38, .44, .5, .62, .76, .88, 1], WX = [.2, .36, .37, .22, .13, .15, .33, .43, .52, .55, .46, .22], WZ = [.18, .27, .26, .16, .12, .15, .31, .41, .47, .44, .33, .19];
const tab = (T, u) => { let i = 0; while (i < WU.length - 2 && WU[i + 1] < u) i++; const q = clamp((u - WU[i]) / (WU[i + 1] - WU[i])); return lerp(T[i], T[i + 1], q * q * (3 - 2 * q)); };
export function trunk(o) {
  const { axis, psi = 180, k, light, seed = 3, ribs = 8, det = 1, wide = 1 } = o, A = spline(axis.map((p) => [p[0], p[1], p[2] ?? 1]), 12), n = A.length - 1, sp = Math.sin(psi * D), cp = Math.cos(psi * D), lt = { ...LIGHT, ...light };
  const at = (u) => { const q = clamp(u) * n, i = Math.min(n - 1, Math.floor(q)), f = q - i, a = A[i], b = A[i + 1], p = A[Math.max(0, i - 2)], r = A[Math.min(n, i + 3)], t = un([r[0] - p[0], r[1] - p[1]]); return { p: [lerp(a[0], b[0], f), lerp(a[1], b[1], f)], t, n: [-t[1], t[0]], s: lerp(a[2], b[2], f) }; };
  // the belly side is sucked in under the cage, the back side runs on in one line
  const half = (u, sd) => { const w = Math.hypot(tab(WX, u) * cp, tab(WZ, u) * sp) * wide, belly = clamp(-sd * sp), rb = u > .42 && u < .93 ? 1 + .035 * Math.sin((u - .42) / .51 * ribs * 6.283) : 1; const bz = belly * (u > .12 && u < .4 ? .42 * Math.sin((u - .12) / .28 * Math.PI) : u >= .4 && u < .62 ? -.2 * Math.sin((u - .4) / .22 * Math.PI) : 0); return w * k * rb * (1 - bz); };
  const P = (u, v) => { const q = at(u), h = half(u, v < 0 ? -1 : 1) * q.s; return add(q.p, q.n, h * v); }, F = (u, ph) => P(u, Math.sin(psi * D + ph * D)), Z = (ph) => Math.cos(psi * D + ph * D);
  const us = [0, .05, .1, .16, .23, .31, .37, .42, .47, .53, .59, .65, .71, .77, .83, .89, .95, 1], fur = (u, sd) => k * at(u).s * (sd * sp > .5 ? .13 : u < .2 ? .1 : u < .4 ? .05 : u < .85 ? .045 : .15);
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
    // the black hole under the last rib
    const h0 = Math.max(p0, 30), h1 = Math.min(p1, 176); if (h1 - h0 > 14) hollow += band(curve(sd * h0, sd * h1, (ph) => .54 - drop(Math.abs(ph)) * .9 + .01), curve(sd * h0, sd * h1, (ph, q) => .54 - drop(Math.abs(ph)) * .9 - .02 - .075 * Math.sin(clamp(q * .8 + .15) * Math.PI)));
    // hip bones stand out like the rim of a bowl
    const e0 = Math.max(p0, 34), e1 = Math.min(p1, 142); if (e1 - e0 > 14) { const f = (ph) => .155 + .075 * Math.sin(clamp((Math.abs(ph) - 30) / 100) * Math.PI) - .05 * clamp((Math.abs(ph) - 80) / 60); tops += band(curve(sd * e0, sd * e1, f), curve(sd * e0, sd * e1, (ph, q) => f(ph) - .03 * Math.sin(q * Math.PI) - .004)); hollow += band(curve(sd * e0, sd * e1, (ph) => f(ph) - .034), curve(sd * e0, sd * e1, (ph, q) => f(ph) - .038 - .045 * Math.sin(q * Math.PI))); const nn = at(.15).n, qc = (nn[0] * lt.c[0] + nn[1] * lt.c[1]) * Math.sign(side); const e = band(curve(sd * e0, sd * e1, f), curve(sd * e0, sd * e1, (ph, q) => f(ph) - .011 * Math.sin(q * Math.PI))); if (qc > 0) cold += e; else warm += e; } }
  let mid = "";
  if (cp < -.25) { const b = (f, g) => band(curve(180 - 7, 180 + 7, f, 2), curve(180 - 7, 180 + 7, g, 2)); mid += b(() => .9, () => .55);   // breastbone in shadow, and through the belly you can count the spine
    for (let i = 0; i < 5; i++) { const u = .225 + .045 * i; lows += band(curve(180 - 22, 180 + 22, () => u + .012, 4), curve(180 - 22, 180 + 22, (ph, q) => u + .012 - .026 * Math.sin(q * Math.PI), 4)); } }
  const H = [], Hd = []; for (let i = 0; i < 46 * det; i++) { const top = i % 3 !== 0, u = top ? .8 + .19 * hash(i, 41) : .02 + .2 * hash(i, 42), v = 1.8 * (hash(i, 43) - .5), q = at(u), p = P(u, v), l = k * q.s * (.07 + .1 * hash(i, 44)); (i % 5 < 2 ? H : Hd).push([p[0], p[1], (-q.t[0] + q.n[0] * v * .45) * l, (-q.t[1] + q.n[1] * v * .45) * l, l * .11]); }
  const fl = (d, c, op) => d ? `<path d="${d}" fill="${c}"${op ? ` opacity="${op}"` : ""}/>` : "";
  const inner = fl(skin, M.skinB) + fl(hollow, M.furD) + fl(lows, M.furD) + fl(gaps, M.furD) + fl(tops, mix(M.skinB, M.skinBL, .75)) + fl(mid, M.furD, .7) + (o.inner ?? "") + hairs(Hd, M.furD) + hairs(H, M.furL) + fl(cold, lt.cc ?? M.rimC, f1(.85 * lt.ca)) + fl(warm, lt.wc ?? M.rimW, f1(.9 * lt.wa));
  const body = coat(C, { k, seed, light, sh: [k * .1, k * .05], hi: [k * .62, k * .4], cols: { lit: mix(M.fur, M.furL, .7) }, inner, vary: 1.7 });
  // --- the spine: bone fins with fur combs, over the back when we see it, on the edge when it is there, behind it otherwise
  let fins = ""; if (cp > -.62) { const N = o.fins ?? 15; for (let i = 0; i < N; i++) { const u = .05 + .95 * i / (N - 1), q = at(u), s = k * q.s, p = P(u, sp * (Math.abs(sp) > .5 ? .97 : 1)), out = un(add([q.n[0] * sp, q.n[1] * sp], q.t, -.55 - .7 * Math.max(0, cp))), h = s * (.17 + .08 * Math.sin(u * 3.14) + .035 * hash(i, 3)) * (1 - .3 * Math.max(0, cp)), b = s * .082, B0 = add(p, q.t, -b), B1 = add(p, q.t, b), Tp = add(p, out, h), in_ = [-q.n[0] * sp * s * .05, -q.n[1] * sp * s * .05];
    const c0 = add(mx(B0, Tp, .5), q.t, -s * .012), c1 = add(mx(B1, Tp, .5), out, s * .035), z = (a) => `${f1(a[0])} ${f1(a[1])}`; const lit = (out[0] * lt.c[0] + out[1] * lt.c[1]) > -.1 ? [lt.cc ?? M.rimC, lt.ca] : [lt.wc ?? M.rimW, lt.wa];
    fins += `<path d="M${z(add(B0, in_))}L${z(B0)}Q${z(c0)} ${z(Tp)}Q${z(c1)} ${z(B1)}L${z(add(B1, in_))}Z" fill="${M.fur}" stroke="${M.furD}" stroke-width="${f1(Math.max(2, k * .013))}" stroke-linejoin="round"/>` + (lit[1] > .05 ? `<path d="M${z(add(B1, out, s * .02))}Q${z(add(c1, out, -s * .012))} ${z(mx(Tp, p, .1))}Q${z(add(c1, out, -s * .05))} ${z(add(B1, out, s * .02))}Z" fill="${lit[0]}" opacity="${f1(lit[1])}"/>` : ""); } }
  const over = cp > .3, bald = over ? "" : ""; return { svg: over ? body.svg + fins : fins + body.svg, back: fins, body: body.svg + bald, P, F, at, half };
}

// ---------- limbs: one piece of fur from the root to the wrist, through any number of joints
export function limb(J, W, o) {
  const { k, light, seed = 1 } = o, lt = { ...LIGHT, ...light }, C = [], N = J.length, bone = [];
  for (let i = 0; i < N; i++) { const p = J[i], w = W[i] * k; if (i === 0 || i === N - 1) { C.push([...p, w, k * .03, k * .03]); if (i === 0 && N > 1) { const q = mx(J[0], J[1], .38); C.push([...q, lerp(W[0], W[1], .55) * k * .98, k * .05, k * .05]); } continue; }
    const a = J[i - 1], b = J[i + 1], d0 = un([p[0] - a[0], p[1] - a[1]]), d1 = un([b[0] - p[0], b[1] - p[1]]), cr = d0[0] * d1[1] - d0[1] * d1[0], out = cr > 0 ? 0 : 1, sh = clamp(Math.abs(cr) * 1.3), l0 = dst(a, p), l1 = dst(p, b), e = k * (o.tuft ?? .17) * (.35 + .65 * sh);
    const nr = un([d0[0] - d1[0], d0[1] - d1[1]]);   // the elbow bone pushes out
    C.push([...add(p, d0, -Math.min(l0 * .2, k * .17)), w * .9, k * .06, k * .06]); C.push([...add(p, nr, w * .3 * sh), w * (1 + .1 * sh), out ? k * .02 : e, out ? e : k * .02]); C.push([...add(p, d1, Math.min(l1 * .16, k * .14)), w * .93, out ? k * .02 : e * .7, out ? e * .7 : k * .02]);
    if (i < N) { C.push([...mx(p, b, .5), lerp(W[i], W[i + 1], .5) * k * (o.calf ? 1.12 : 1), k * .045, k * .045]); } bone.push([add(p, nr, w * .55 * sh), nr, w, sh, d1]); }
  if (N === 2) C.splice(2, 0, [...mx(J[0], J[1], .7), lerp(W[0], W[1], .7) * k, k * .05, k * .05]);
  const S = spline(C, 5), H = [], Hd = [], cnt = o.hairs ?? 26; let inner = "";
  const nrm = (i) => { const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)], t = un([b[0] - a[0], b[1] - a[1]]); return [t, [t[1], -t[0]]]; };
  // the tendon hollow between the two bones: one long dark sliver per part
  let ten = ""; for (let j = 0; j < N - 1; j++) { const a = mx(J[j], J[j + 1], .24), b = mx(J[j], J[j + 1], .84), t = [b[0] - a[0], b[1] - a[1]], u = un(t), q = (u[1] * lt.c[0] - u[0] * lt.c[1]) > 0 ? -1 : 1, w = W[j + 1] * k; ten += sliver(a[0] + u[1] * w * .22 * q, a[1] - u[0] * w * .22 * q, t[0], t[1], w * .34, .02 * q); }
  for (let j = 0; j < cnt; j++) { const s = .06 + .9 * ((j * .618 + seed * .17) % 1), v = 1.6 * (hash(seed + j, 5) - .5), i = Math.min(S.length - 2, Math.floor(s * (S.length - 1))), [t, n] = nrm(i), w = S[i][2], L = k * (.09 + .09 * hash(seed + j, 9)); (n[0] * v * lt.c[0] + n[1] * v * lt.c[1] > 0 ? H : Hd).push([S[i][0] + n[0] * w * v, S[i][1] + n[1] * w * v, (t[0] + n[0] * v * .3) * L, (t[1] + n[1] * v * .3) * L, L * .1]); }
  inner = `<path d="${ten}" fill="${M.furD}"/>` + hairs(Hd, M.furD) + hairs(H, M.furL);
  // bald bone at the joints
  for (const [p, nr, w, sh] of bone) if (sh > .25) { const t = [-nr[1], nr[0]], z = (a, b) => { const q = add(add(p, nr, a * w), t, b * w); return f1(q[0]) + " " + f1(q[1]); }; inner += `<path d="M${z(.5, -.7)}Q${z(.75, 0)} ${z(.5, .75)}Q${z(-.1, .55)} ${z(-.35, .05)}Q${z(-.1, -.5)} ${z(.5, -.7)}Z" fill="${M.skinB}"/><path d="M${z(.42, -.5)}Q${z(.62, 0)} ${z(.42, .52)}Q${z(.3, 0)} ${z(.42, -.5)}Z" fill="${M.skinBL}"/>`; }
  const mw = W.reduce((a, b) => a + b, 0) / N * k, P = tubeP(C, { tip: "round" });
  const c = coat(P, { k, seed, light, sh: [mw * .5, mw * .3], hi: [mw * 1.3, mw * .8], cols: { lit: mix(M.fur, M.furL, .8) }, inner, rim: o.rim, rimW: k * .016 });
  return c.svg + (o.needle ? needle(...o.needle) : "");
}

// ---------- paws: palm, thumb, three lobes, one hooked claw each. Simple by order. Works toward +x of its own frame; s = 1 thumb up (-y), -1 mirrored
const PAW = {   // lobe: [base x, base y, dir deg, bend deg, length], th = thumb the same
  hang: { palm: [.27, .15], l: [[.24, -.09, -10, 34, .3], [.28, .01, 3, 30, .34], [.24, .1, 16, 26, .29]], th: [.08, -.12, -48, 40, .22], hook: 34 },
  splay: { palm: [.24, .17], l: [[.2, -.1, -26, 8, .3], [.24, .01, 2, 4, .35], [.19, .11, 30, -6, .3]], th: [.04, -.13, -78, 14, .24], hook: 20 },
  reach: { palm: [.28, .2], l: [[.24, -.13, -28, 26, .36], [.29, 0, 2, 18, .42], [.23, .14, 32, -12, .36]], th: [.05, -.16, -76, 34, .3], hook: 38 },
  fist: { palm: [.2, .17], l: [[.17, -.09, 40, 85, .2], [.2, .01, 46, 85, .2], [.17, .1, 52, 80, .18]], th: [.06, -.12, -20, 70, .22], hook: 30 },
  foot: { palm: [.24, .15], l: [[.18, -.09, -20, 8, .2], [.22, .01, 3, 4, .24], [.17, .1, 26, -4, .2]], hook: 14 },
};
export function paw(pose, x, y, ang, k, s = 1, o = {}) {
  const Q = PAW[pose], z = k * (o.z ?? 1), c = Math.cos(ang * D), n = Math.sin(ang * D), T = (p) => [x + (p[0] * c - p[1] * s * n) * z, y + (p[0] * n + p[1] * s * c) * z], sp = o.spread ?? 1, dA = (a) => a * sp;
  const tips = [], lobe = ([bx, by, a, b, l], i, w0 = .085) => { const p0 = [bx - .07 * Math.cos(a * D), by - .07 * Math.sin(a * D)], p1 = pol([bx, by], dA(a), l * .5), p2 = pol(p1, dA(a) + b, l * .5), h = dA(a) + b, hk = (Q.hook + (o.curl ?? 0)) * (i === 3 ? 1 : by <= .05 ? 1 : -1) * (pose === "splay" || pose === "foot" ? Math.sign(by || 1) * .8 : 1);
    const cl = .25 * (pose === "foot" ? .62 : 1) * (o.claw ?? 1), r = pol(p2, h, .01), m = pol(r, h + hk * .35, cl * .55), e = pol(m, h + hk * 1.5, cl * .55), q = (p, a2, d) => pol(p, h + a2, d), t = (p) => { const v = T(p); return f1(v[0]) + " " + f1(v[1]); }, wd = .046, sg = hk > 0 ? 1 : -1;
    const claw = `<path d="M${t(q(r, -90, wd))}Q${t(q(m, -90, wd * (sg > 0 ? 1.15 : .55)))} ${t(e)}Q${t(q(m, 90, wd * (sg > 0 ? .55 : 1.15)))} ${t(q(r, 90, wd))}Z" fill="${M.claw}" stroke="${E.ink}" stroke-width="${f1(Math.max(1.8, z * .012))}" stroke-linejoin="round"/><path d="M${t(q(r, -90 * sg, wd * .7))}Q${t(q(m, -90 * sg, wd * .75))} ${t(mx(e, m, .2))}Q${t(q(m, -90 * sg, wd * .3))} ${t(q(r, -90 * sg, wd * .2))}Z" fill="${M.clawL}"/>`;
    tips.push(T(e)); const C = [[...T(p0), w0 * z * .92, 0, 0], [...T(p1), w0 * z * .86, 0, 0], [...T(p2), w0 * z * .74, z * .02, z * .02]];
    return claw + coat(tubeP(C), { k: z, seed: i + 1, light: o.light, every: 2, vary: 1, sh: [z * .035, z * .02], hi: [z * .1, z * .065], rimW: z * .015 }).svg; };
  const L = Q.l.map((q, i) => lobe(q, i)), th = Q.th ? lobe(Q.th, 3, .08) : "", [pl, pw] = Q.palm, palm = [[-.06, -.085, .03, 1], [.06, -pw * .85, .02, 1], [pl * .8, -pw * .95, 0, 1], [pl * 1.08, -pw * .3, 0, 1], [pl * 1.08, pw * .4, 0, 1], [pl * .78, pw, 0, 1], [.05, pw * .75, .03, -1], [-.06, .085, .03, -1]].map((p) => [...T(p), p[2] * z, p[3] * (s > 0 ? 1 : 1)]); palm.open = [7, 8];
  const pc = coat(palm, { k: z, seed: 9, light: o.light, sh: [z * .07, z * .04], hi: [z * .2, z * .13], rimW: z * .015 });
  return { fingers: L.join(""), thumb: th, palm: pc.svg, svg: L.join("") + th + pc.svg, tips, at: { grip: T([pl * .75, 0]), tip: tips[1], wrist: [x, y] } };
}
const ARMW = [.165, .1, .072], LEGW = [.2, .115, .072, .08];
const own = { c: 0 };
function arm(S, Eb, Wr, o) { const { k, sd } = o, a = angOf(Eb, Wr) + (o.bend ?? 0), h = o.hand ? paw(o.hand, Wr[0], Wr[1], a, k, o.thumb ?? 1, { light: o.light, z: o.hz ?? 1.05, spread: o.spread, curl: o.curl }) : null;
  logArm({ owner: `it.${sd}`, shoulder: S, elbow: Eb, wrist: Wr, headH: k, handLen: .7 * k, creature: true }); if (h) logHand({ owner: `it.${sd}`, wrist: Wr, tip: h.at.tip, grip: h.at.grip, pose: o.hand, headH: k, arm: true, big: true });
  return { limb: limb([S, Eb, Wr], (o.w ?? ARMW).map((w, i) => w * (o.sw?.[i] ?? 1)), { k, light: o.light, seed: o.seed ?? 5, needle: o.needle, rim: o.rim }), hand: h, svg: null, wrist: Wr }; }
function leg(H, K, A, B, o) { const { k, sd } = o, f = paw("foot", B[0], B[1], o.toe ?? 90, k, o.s ?? 1, { light: o.light, z: o.fz ?? .95 });
  logLeg({ owner: `it.${sd}`, hip: H, knee: K, ankle: A, heel: A, toe: f.at.tip, headH: k, fwd: [0, 0], creature: true, planted: o.planted !== false });
  return f.svg + limb([H, K, A, B], (o.w ?? LEGW).map((w, i) => w * (o.sw?.[i] ?? 1)), { k, light: o.light, seed: o.seed ?? 11, calf: true, tuft: .15, hairs: 34 }); }
// neck: a rope of tendons
function neck(a, b, k, o) { return limb([a, mx(a, b, .5), b], [.19, .125, .135], { k, light: o.light, seed: 21, tuft: .1, hairs: 14 }); }
// the bare stump: thumb-long, dry fur end, bald ring at the root
export function stump(x, y, ang, k, o = {}) { const p = [x, y], C = [[...p, .085 * k, 0, 0], [...pol(p, ang, .12 * k), .07 * k, k * .02, k * .02], [...pol(p, ang, .25 * k), .06 * k, k * .1, k * .1]], tuft = [-34, -20, -8, 3, 14, 27, 40].map((a, i) => { const b = pol(p, ang, .2 * k), l = k * (.15 + .07 * hash(i, 3)); return [b[0], b[1], Math.cos((ang + a) * D) * l, Math.sin((ang + a) * D) * l, k * .035]; });
  const c = Math.cos(ang * D), s = Math.sin(ang * D), z = (u, v) => f1(x + (u * c - v * s) * k) + " " + f1(y + (u * s + v * c) * k);
  return `<g data-part="stump">${hairs(tuft, M.furD)}${coat(tubeP(C), { k, light: o.light, seed: 6, every: 2, sh: [k * .04, k * .03], hi: [k * .1, k * .07], inner: `<path d="M${z(.02, -.1)}Q${z(.09, 0)} ${z(.02, .1)}L${z(.1, .09)}Q${z(.16, 0)} ${z(.1, -.09)}Z" fill="${M.skinBL}" opacity=".8"/>` }).svg}${hairs(tuft.filter((_, i) => i % 2).map((h) => [h[0], h[1], h[2] * .8, h[3] * .8, h[4] * .6]), mix(M.furL, M.ear, .5))}</g>`; }
function headOf(x, y, k, st, hd = {}, nk) {
  const [bx, by] = nk ?? [x, y]; logHead({ owner: "it", head: [x, y], jaw: [x, y + .4 * k], neckTop: [x, y + .2 * k], neckBase: [bx, by], headH: k, rot: hd.roll ?? 0, hidden: true });
  if (A1.itHead) { const h = A1.itHead({ t: st.t ?? 0, light: st.light, ...hd, x, y, k }); return typeof h === "string" ? h : h.svg ?? (h.back ?? "") + (h.front ?? ""); }
  const ey = (hd.yaw ?? 0) / 90, w = .36; let s = "";   // stand-in until A1's head is there
  for (const e of [-1, 1]) s += `<path d="M${f1(x + e * w * .5 * k)} ${f1(y - .3 * k)}L${f1(x + e * .62 * k)} ${f1(y - .95 * k)}L${f1(x + e * w * k)} ${f1(y - .1 * k)}Z" fill="${M.ear}" stroke="${M.furD}" stroke-width="4"/>`;
  s += `<path d="M${f1(x - .38 * k)} ${f1(y - .1 * k)}Q${f1(x)} ${f1(y - .72 * k)} ${f1(x + .38 * k)} ${f1(y - .1 * k)}Q${f1(x + .3 * k)} ${f1(y + .4 * k)} ${f1(x)} ${f1(y + .5 * k)}Q${f1(x - .3 * k)} ${f1(y + .4 * k)} ${f1(x - .38 * k)} ${f1(y - .1 * k)}Z" fill="${M.fur}" stroke="${M.furD}" stroke-width="5"/>`;
  if (Math.abs(hd.yaw ?? 0) < 95) for (const e of [-1, 1]) { const ex = x + (e * .17 + ey * .2) * k; if (Math.abs(ey) > .6 && e * ey > 0) continue; s += `<circle cx="${f1(ex)}" cy="${f1(y - .02 * k)}" r="${f1(.105 * k)}" fill="${E.eye}"/><circle cx="${f1(ex)}" cy="${f1(y - .02 * k)}" r="${f1(.018 * k)}" fill="${E.pin}"/>`; }
  return `<g data-part="head">${s}</g>`;
}

// ============================== POSES ==============================  joints in hh round the head centre of the finished pose
const RISE = { pel: [1.33, .84], wai: [1.4, .46], cag: [1.3, .1], che: [1.02, -.3], nek: [.58, -.5], hip: [[1.14, .9], [1.6, .92]], heel: [[.9, 2.5], [2.0, 2.86]], ball: [[.56, 2.78], [1.86, 3.42]], sho: [[.36, -.3], [1.06, -.5]], elb: [[.12, .72], [2.02, -.98]], wri: [[-.36, 1.66], [2.42, .22]], stu: [1.78, .74] };
const CROU = { pel: [1.5, 2.35], wai: [1.86, 2.02], cag: [1.86, 1.66], che: [1.4, 1.36], nek: [.82, 1.5], hd: [.12, 1.9], stu: [1.8, 2.45], sho: [[.62, 1.66], [1.4, 1.42]], elb: [[-.3, 1.2], [2.3, .8]], wri: [[-.2, 2.55], [2.0, 2.0]], heel: [[1.0, 2.6], [2.1, 3.0]] };
const FRONT = { pel: [.1, 2.62], wai: [.03, 2.15], cag: [-.05, 1.6], che: [-.02, .85], nek: [.02, .2], hip: [[-.18, 2.74], [.36, 2.74]], heel: [[-.62, 5.1], [.62, 5.2]], ball: [[-.7, 5.7], [.74, 5.85]], sho: [[-.6, .28], [.6, .22]], elb: [[-1.12, 1.62], [1.2, 1.5]], wri: [[-.82, 3.4], [1.02, 3.3]], stu: [.1, 2.7] };
const FCROU = { pel: [.1, 4.1], wai: [.2, 3.7], cag: [.12, 3.3], che: [.05, 2.8], nek: [.02, 2.45], hd: [0, 2.35], stu: [.1, 4.2], sho: [[-.6, 2.6], [.6, 2.55]], elb: [[-1.35, 2.4], [1.4, 2.3]], wri: [[-.9, 4.2], [.95, 4.1]], heel: [[-.62, 5.1], [.62, 5.2]] };

function stand(st, hd) {
  const front = st.view === "front", G = front ? FRONT : RISE, C = front ? FCROU : CROU, { x, y, k, t = 0, light } = st, r = clamp(st.rise ?? 1), tip = st.tip ?? 0, q = tip / 7;
  // joint after joint: hips, waist, chest, neck, head; the arms hang behind and come last
  const R = (a, b) => { const u = clamp((r - a) / (b - a)); return u * u * (3 - 2 * u); }, jj = { pel: R(0, .52), wai: R(.1, .62), cag: R(.2, .72), che: R(.28, .82), nek: R(.36, .9), hd: R(.44, 1), arm: R(.4, 1) };
  // tip: the hips go one way, the chest the other, the head furthest; the feet stay
  const T = { pel: [.3, .03], wai: [.12, .02], cag: [-.16, 0], che: [-.36, .05], nek: [-.5, .07], hd: [-.58, .1] }, o = [x, y], br = Math.sin(t * 1.7) * .008;
  const J = (n, i) => { const a = i == null ? C[n] ?? [0, 0] : C[n][i], b = n === "hd" ? [0, 0] : i == null ? G[n] : G[n][i], u = jj[n] ?? 1, m = mx(a, b, u), tv = T[n] ?? [0, 0], f = Math.min(1, r * 1.2); return [o[0] + (m[0] + tv[0] * q * f) * k, o[1] + (m[1] + tv[1] * Math.abs(q) * f + (n === "che" ? br : 0)) * k]; };
  const rel = (n, i, by) => { const a = C[n][i], b = G[n][i], u = jj[by], m = mx(a, b, u), tv = T[by]; return [o[0] + (m[0] + tv[0] * q) * k, o[1] + (m[1] + tv[1] * Math.abs(q)) * k]; };
  const jolt = (st.stump ?? 0) * .02 * k, pel = add(J("pel"), [jolt, 0]), wai = J("wai"), cag = J("cag"), che = J("che"), nek = J("nek"), H = J("hd"), hips = pel, hip = [0, 1].map((i) => add(hips, [(G.hip[i][0] - G.pel[0]) * k, (G.hip[i][1] - G.pel[1]) * k]));
  const cat = st.catch, cu = cat ? clamp(cat.u ?? 1) : 0, by = cat?.by, arc = (a, b, u, h) => { const m = mx(a, b, u); return [m[0], m[1] - Math.sin(u * Math.PI) * h * k]; };
  const feet = [0, 1].map((i) => { let b = st.feet?.[i] ?? add(o, G.ball[i], k); if (by === (i ? "footR" : "footL") && cu) b = arc(b, cat.at, cu, .28); return b; });
  const L1 = [dst(G.hip[0], [.45, 1.66]), dst(G.hip[1], [1.42, 1.96])], legs = [0, 1].map((i) => { const base = add(o, G.ball[i], k), d = [feet[i][0] - base[0], feet[i][1] - base[1]], heel = add([o[0] + lerp(C.heel[i][0], G.heel[i][0], jj.pel) * k, o[1] + lerp(C.heel[i][1], G.heel[i][1], jj.pel) * k], d);
    const l1 = (front ? 1.42 : [1.14, 1.2][i]) * k, l2 = (front ? 1.42 : [1.0, 1.1][i]) * k, z = ik(hip[i], heel, l1, l2, front ? (i ? -1 : 1) : 1); return { H: hip[i], K: z.mid, A: z.end, B: feet[i] }; });
  // arms: the elbows stay high, the hands swing a little late
  const sw = Math.sin(t * 1.3 + 1) * .03 - q * .12, U = front ? [[1.45, 1.86], [1.45, 1.9]] : [[1.08, 1.1], [1.12, 1.34]], sho = [0, 1].map((i) => rel("sho", i, "che"));
  let wr = [0, 1].map((i) => { const a = add(o, C.wri[i], k), b = add(o, G.wri[i], k), m = mx(a, b, jj.arm); return add(m, [sw * k * (i ? 1 : .6), 0]); });
  const PF = .16, hands = [front ? "hang" : "fist", "hang"]; const fist = st.fist === undefined && !front ? add(o, [-.46, 1.84], k) : st.fist;
  if (!front) { if (fist) { const el = mx(sho[0], fist, .5), a = un([fist[0] - el[0], fist[1] - el[1]]); wr[0] = add(fist, a, -PF * k); if (jj.arm < 1 && st.fist === undefined) wr[0] = mx(add(o, C.wri[0], k), wr[0], jj.arm); } else { hands[0] = "hang"; wr[0] = add(o, [-.1, 1.75], k); } }
  if (by === "handR" && cu) { wr[1] = arc(wr[1], cat.at, cu, .1); if (cu > .55) hands[1] = "fist"; } if (by === "handL" && cu) { wr[0] = arc(wr[0], cat.at, cu, .1); if (cu > .55) hands[0] = "fist"; }
  if (st.claws) { wr[1] = add(st.claws, [0, -.2 * k]); hands[1] = "hang"; }
  const es = front ? [1, -1] : [1, -1], up = 1 - jj.arm; const A = [0, 1].map((i) => { let s = es[i]; const reach = front || i ? (i ? -1 : 1) : (fist ? -1 : -1); s = front ? reach : i ? 1 : -1; const z = ik(sho[i], wr[i], U[i][0] * k, U[i][1] * k, s); return { S: sho[i], E: z.mid, W: z.end }; });
  const psi = front ? 180 + 8 * Math.sin(q) : 118 - 6 * q, axis = [pel, wai, cag, che, nek], tr = trunk({ axis, psi, k, light, seed: 3, ribs: front ? 9 : 8, wide: front ? 1.12 : 1.08 });
  const stu = add(pel, [(G.stu[0] - G.pel[0]) * k, (G.stu[1] - G.pel[1]) * k]), sa = front ? 100 : 6 + (st.stump ?? 0) * 34, stm = front ? "" : stump(stu[0] - .1 * k, stu[1], sa - 14, k, { light });
  const Lg = legs.map((l, i) => leg(l.H, l.K, l.A, l.B, { k, light, sd: i ? "R" : "L", seed: 11 + i, toe: front ? (i ? 78 : 102) : i ? 96 : 150, s: i ? -1 : 1, fz: i ? 1.02 : .9 }));
  const Ar = A.map((a, i) => arm(a.S, a.E, a.W, { k, light, sd: i ? "R" : "L", seed: 5 + i * 3, hand: hands[i], thumb: i ? -1 : 1, bend: hands[i] === "hang" ? (i ? 14 : -14) : 0, needle: i ? [...mx(a.S, a.E, .5), 38, .17 * k] : null }));
  const nk = neck(nek, add(H, [front ? 0 : .16 * k, front ? .1 * k : -.02 * k]), k, { light }), h = headOf(H[0], H[1], k, st, { ...hd, roll: (hd.roll ?? 0) - tip * .4 }, nek);
  // front view: the high back stands up behind the head with its row of bones
  let hump = ""; if (front) { const c = add(che, [0, 0]), top = add(nek, [.04 * k, -.95 * k * lerp(.8, 1, r)]), ax = [add(c, [0, .1 * k]), add(nek, [0, -.1 * k]), mx(nek, top, .6), top]; hump = trunk({ axis: [[...add(c, [0, .5 * k]), 1], [...mx(c, nek, .7), 1.05], [...mx(nek, top, .45), .95], [...top, .42]], psi: 14, k, light, seed: 8, ribs: 7, wide: 1.1, fins: 11 }).svg; }
  const front_ = Ar[0].hand && (hands[0] === "fist") ? Ar[0].hand : null;
  const parts = front ? [hump, Lg[0], Lg[1], tr.svg, Ar[0].hand.svg + Ar[0].limb, st.claws ? Ar[1].limb : Ar[1].hand.svg + Ar[1].limb, nk, h] : [stm, Ar[0].hand && front_ ? Ar[0].hand.palm + Ar[0].limb : Ar[0].hand.svg + Ar[0].limb, tr.back, Lg[0], tr.body, Lg[1], Ar[1].hand.svg + Ar[1].limb, nk, h];
  const f = front_ ? front_.fingers + front_.thumb : st.claws ? Ar[1].hand.svg : "";
  return { back: parts.join(""), front: f, at: { head: H, handL: A[0].W, handR: A[1].W, footL: legs[0].B, footR: legs[1].B, stump: stu, chest: che, neck: nek, elbowL: A[0].E, elbowR: A[1].E } };
}
const POSES = { stand };
export function body(pose, st, head = {}) { const f = POSES[pose]; if (!f) throw new Error(`tailypo body: no pose "${pose}" (have ${Object.keys(POSES).join(", ")})`); const r = f({ t: 0, ...st }, head), g = (s, n) => s ? `<g data-part="it-${n}">${s}</g>` : ""; r.back = g(r.back, "back"); r.front = g(r.front, "front"); r.svg = r.back + r.front; return r; }
