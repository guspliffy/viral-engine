// Hoichi: THE IRON GLOVE (A1, Opus, 23 Dec 2026): thumb + THREE thick riveted fingers with heavy pointed tips, long rusty cuff, red cord. A small 3D skeleton (each finger = 3 plates), painted flat: it bends and turns anywhere without gaps.
// ============================== USAGE ==============================
//   import { glove, print, GLOVE_POSES } from "./folklore/cast/ho-glove.mjs";      HO.resetIds(); HO.mood(..) first. k = HIS px per hh (wrist to finger tips = 1.02 k; palm .46 k wide)
//   glove(pose, { x, y (the WRIST) | gripAt: [x, y] (the pose's grip point lands there), ang (screen direction of the fingers: 0 right, 90 down, 180 left), k, side: 1 | -1 (which way the thumb lies: 1 = counter-clockwise of the fingers when we see the back of the hand),
//      t, seed, u: 0..1 + to: pose (blend), close: 0..1 (cup, close, curl, lead), face: deg (0 = back of the hand to us, 90 = edge on, 180 = palm to us), tilt: deg (fingers come at us), from: [x, y] (the elbow end of the cuff; left out = straight back along ang) | cuff: length in k (1.05) | cuff: 0 = none,
//      drip: true, floorY, glow: 0..1 (warm light on the inner side: an ear is in it), at every pose: spread, curl: +deg }) -> { svg, under, over, at }
//      svg = under + over. Where something is IN the hand draw under, the thing, over (the plates sort themselves by depth).
//      at (screen px): wrist, grip, palm, tips [3], thumb, elbow
//   poses   feel (1: fingers test the air one after the other; grip = the middle finger tip) | slideBehind (2: flat, palm to us, ang 180 = moves to the left; grip = middle tip) | cup (27: comes behind the ear, close 0 -> 1 shuts it like a shell; grip = middle of the ear)
//           curl (35: fingers bent round the back of something; grip = its middle) | lead (7: hangs, a small hand in it; grip = where the small hand lies) | open (38: palm up, waits; grip = the middle of the palm) | close (38: open -> fist round the hand laid in it: close 0..1) | rest (hangs)
//   recipes 1:  glove("feel", { gripAt: [lerp(330, 405, u), lerp(940, 1010, u)], ang: 52, k: 340, side: 1, from: elbow, t })
//           27: glove("cup", { gripAt: earR, ang: 205, k: 520, side: -1, close: u, t, glow: u }): draw g.under, the head with its ear, g.over; lift: move gripAt and draw the ear yourself at at.grip between under and over
//           27 other ear: gripAt: earL, ang: -25, side: 1        38: glove("open", { x: 720.., y: 1230, ang: 190, side: -1, k: 400, from: [1110, 1010] }) then "close" with close 0..1, his hand between under and over at at.palm
//   carry({ x, y, k, t, glow: 0..1, ang: 0, reach: 0 = one glove from each side | 1 / -1 = both come from the left / right (seen from the side) }) -> { under, over, svg, at: { grip } }     29: two gloves cupped together, warm light between the fingers; x, y = the middle of the light
//   print({ x, y, k, ang, u: 0..1, wet: 0..1, t, seed, wrap: 0..1 }) -> svg     17, 32: the wet black print of this glove: a thumb and three thick bars. x, y = its middle, k = its whole width in px, ang 0 = the three bars lie level, one above the other, the thumb comes from below left. u = comes up from inside. wrap = bars bend round a wrist. It runs down the SCREEN.
//   Cost: 20-30 KB with cuff. Logs its hand (creature, big).
// ===================================================================
import * as HO from "../../legend-ho-look.mjs";
import { logHand } from "../../limbs.mjs";
import { D2R, TAU, sm, mid, dist, rot2, inkW, f1, crv, pol, seg, hull, ell, tubeP, F, S, tl, lens, form, drop, wrap } from "./ho-crab.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = HO;
// curl per joint, spread of the outer fingers, thumb [away from the fingers, towards the palm], face, tilt, grip in the hand's own frame [along, thumb side, back of the hand]
export const GLOVE_POSES = {
  feel: { c: [6, 20, 20], sp: 15, th: [46, 14], face: 10, tilt: 0, grip: "tip" }, slideBehind: { c: [4, 8, 10], sp: 9, th: [58, 10], face: 176, tilt: 0, grip: "tip" },
  cup: { c: [2, 6, 8], sp: 15, th: [66, 6], face: 172, tilt: 0, grip: [.5, .02, -.12], shut: { c: [50, 62, 40], sp: 9, th: [40, 62] } },
  curl: { c: [30, 40, 34], sp: 12, th: [56, 34], face: 158, tilt: 8, grip: [.5, .06, -.2], shut: { c: [46, 56, 40], sp: 8, th: [44, 50] } },
  lead: { c: [44, 52, 34], sp: 4, th: [38, 46], face: 40, tilt: -6, grip: [.42, .02, -.16], shut: { c: [66, 74, 44], sp: 2, th: [26, 64] } },
  open: { c: [6, 12, 14], sp: 12, th: [56, 12], face: 128, tilt: 8, grip: [.36, 0, -.1] }, close: { c: [6, 12, 14], sp: 12, th: [56, 12], face: 128, tilt: 8, grip: [.36, 0, -.1], shut: { c: [62, 66, 46], sp: 3, th: [34, 64] } },
  rest: { c: [16, 24, 20], sp: 6, th: [30, 18], face: 24, tilt: 0, grip: [.42, 0, -.14] },
};
const blendP = (a, b, u) => ({ c: a.c.map((v, i) => lerp(v, b.c[i], u)), sp: lerp(a.sp, b.sp, u), th: a.th.map((v, i) => lerp(v, b.th[i], u)), face: lerp(a.face, b.face ?? a.face, u), tilt: lerp(a.tilt, b.tilt ?? a.tilt, u), grip: b.grip === undefined || u < .5 ? a.grip : b.grip });
const shut = (n, cl) => { const p = GLOVE_POSES[n]; if (!p) throw new Error(`ho-glove: no pose "${n}" (have ${Object.keys(GLOVE_POSES).join(", ")})`); return p.shut && cl > 0 ? blendP(p, p.shut, cl) : p; };
const FL = [[.215, .165, .2], [.235, .18, .215], [.2, .15, .185]], FR = [.083, .088, .079], FY = [.158, 0, -.158];
const add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s];

export function glove(pose, o = {}) {
  const { k, t = 0, seed = 1 } = o, sd = o.side ?? 1, cl = clamp(o.close ?? 0), ang = o.ang ?? 90;
  let P = shut(pose, cl); if (o.to && o.u > 0) P = blendP(P, shut(o.to, cl), sm(0, 1, o.u));
  const face = (o.face ?? P.face) * D2R, T = (o.tilt ?? P.tilt) * D2R, A = ang * D2R, cA = Math.cos(A), sA = Math.sin(A), cT = Math.cos(T), sT = Math.sin(T);
  const e1 = [cA * cT, sA * cT, sT], l0 = [sd * sA, -sd * cA, 0], z0 = [-cA * sT, -sA * sT, cT], cf = Math.cos(face), sf = Math.sin(face), lat = [0, 1, 2].map((i) => l0[i] * cf + z0[i] * sf), dor = [0, 1, 2].map((i) => -l0[i] * sf + z0[i] * cf);
  const L3 = (p) => [0, 1, 2].map((i) => (e1[i] * p[0] + lat[i] * p[1] + dor[i] * p[2]) * k);
  // --- the skeleton in the hand's frame
  const feel = (pose === "feel" ? 1 - (o.to ? clamp(o.u ?? 0) : 0) : .16) * (1 - cl), fin = [0, 1, 2].map((j) => {
    const ph = ((t * .62 + j * .3 + hash(seed) + 4) % 1), pul = Math.sin(Math.PI * clamp(ph / .55)) ** 2 * feel, add0 = (o.curl ?? 0) + [3, 0, 5][j], c = [P.c[0] + add0 - 10 * pul, P.c[1] + add0 + 26 * pul, P.c[2] + add0 + 22 * pul], s = ((1 - j) * (o.spread ?? P.sp) + 2.5 * feel * Math.sin(t * 1.1 + j * 2)) * D2R;
    let b = [.37, FY[j], .005], th = 0; const out = [];
    for (let i = 0; i < 3; i++) { th += c[i] * D2R; const h = Math.cos(th), d = [h * Math.cos(s), h * Math.sin(s), -Math.sin(th)], e = add(b, d, FL[j][i]); out.push({ a: b, b: e, d, r0: FR[j] * (i ? .93 : 1), r1: FR[j] * [1.05, .98, .1][i], i, j }); b = e; }
    return out;
  });
  { const s0 = P.th[0] * D2R, c0 = P.th[1] * D2R, wig = .06 * feel * Math.sin(t * 1.3 + 1); let b = [.1, .13, -.02]; const out = []; let s = s0 + .25 + wig, c = c0 * .5; for (let i = 0; i < 3; i++) { const d = [Math.cos(s) * Math.cos(c), Math.sin(s) * Math.cos(c), -Math.sin(c)], e = add(b, d, [.17, .17, .19][i]); out.push({ a: b, b: e, d, r0: [.098, .088, .08][i], r1: [.1, .09, .012][i], i, j: 3 }); b = e; s -= (.22 + .1 * cl); c += c0 * .42; } fin.push(out); }
  const gl = P.grip === "tip" ? fin[1][2].b : P.grip, off = L3(gl), W = o.gripAt ? [o.gripAt[0] - off[0], o.gripAt[1] - off[1]] : [o.x, o.y], pt = (p) => { const q = L3(p); return [W[0] + q[0], W[1] + q[1], q[2]]; }, xy = (p) => { const q = pt(p); return [q[0], q[1]]; };
  const w = inkW(k), light = [-.45, -.9], glow = o.glow ?? 0, zs = off[2], parts = [], warm = (c, a = .55) => glow > 0 ? mix(c, E.ear, a * glow) : c;
  // --- a plate of a finger = hull of a ball at its root and a ring (or a point) at its end
  for (const f of fin) for (const q of f) {
    const a = pt(q.a), b = pt(q.b), r0 = q.r0 * k, r1 = q.r1 * k, d3 = L3(q.d).map((v) => v / k), dl = Math.hypot(d3[0], d3[1]) || 1e-4, da = Math.atan2(d3[1], d3[0]) / D2R, last = q.i === 2, sdq = seed * 13 + q.j * 7 + q.i * 3, fd = q.d;
    let pts = ell(a[0], a[1], r0, r0, 0, 14), rim = null;
    if (last) { const m = pt(add(add(q.a, fd, (dist3(q.a, q.b)) * .52), [0, 0, .008])), tip = pt(add(q.b, [-fd[2] * -.02, 0, -.03])); pts = hull(pts.concat(ell(m[0], m[1], r0 * .8, r0 * .8, 0, 12), ell(tip[0], tip[1], r0 * .13, r0 * .13, 0, 6))); q.tip = [tip[0], tip[1]]; }
    else { rim = ell(b[0], b[1], r1 * Math.max(.08, Math.abs(d3[2])), r1, da, 14); pts = hull(pts.concat(rim)); }
    const len = dist(a, b), nx = -d3[1] / dl, ny = d3[0] / dl, lit = nx * light[0] + ny * light[1] > 0 ? 1 : -1, ax = (u, v) => [lerp(a[0], b[0], u) + nx * v * r0 * lit, lerp(a[1], b[1], u) + ny * v * r0 * lit], inside = (fd[2] * dor[2] + fd[0] * e1[2]) , R1 = mix(M.rust, M.rustD, .3), c0 = last ? mix(R1, M.plate, .35) : R1;
    let s = F(crv([ax(-.6, -.15), ax(.3, -.3), ax(1.05, -.1), ax(1.4, -1.6), ax(-.6, -1.6)]), warm(M.rustD), .8) + F(crv([ax(-.4, .42), ax(.4, .5), ax(1.0, .4), ax(1, .72), ax(.3, .86), ax(-.4, .8)]), M.rustL, .85);
    if (k > 170) s += F(ell(...ax(.25 + .5 * hash(sdq), .2 - .9 * hash(sdq + 1)), r0 * .5, r0 * .28, da + 20, 7, .4, sdq), M.plateL, .55) + F(ell(...ax(.7 - .4 * hash(sdq + 2), -.5), r0 * .4, r0 * .2, da - 14, 7, .4, sdq + 3), mix(M.rust, M.goldD, .5), .7);
    if (!last) { s += S(crv(rim.map((p) => [p[0] - d3[0] / 1 * r0 * .3, p[1] - d3[1] / 1 * r0 * .3])), w * .5) + S(crv(rim.map((p) => [p[0] - d3[0] * r0 * .14, p[1] - d3[1] * r0 * .14])), w * .55, M.rustL, .75); if (k > 170) for (const v of [.42, -.42]) { const p = ax(.36, v); s += rivet(p, r0 * .17, w); } }
    else s += tl([ax(.12, .3), ax(.5, .34), ax(.92, .06)], r0 * .22, 1, E.white, .5) + S(crv([ax(.02, -.98), ax(.12, -.3), ax(.12, .3), ax(.02, .98)], false), w * .5) + lens([ax(.3, -.2), ax(.55, -.35), ax(.75, -.15)], w * .5, E.ink, .7);
    parts.push({ z: (a[2] + b[2]) / 2 / k - q.i * .045 + (q.j === 3 ? -.02 : 0), zc: q.i === 0 ? Math.min(a[2], b[2]) : b[2] * .7 + a[2] * .3, svg: form(crv(pts), { fill: warm(c0, .3), w: w * .92, inner: s, seed: sdq }) });
  }
  // --- palm: a box of iron on the back, black leather inside
  { const ring = (x, hw, th) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => { const a = i / 10 * TAU; return pt([x, Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .6 * hw, Math.sin(a) * th]); }), pts = hull([...ring(-.02, .15, .1), ...ring(.18, .21, .115), ...ring(.38, .235, .1)]), up = dor[2] > 0; let s = "";
    const c = up ? mix(M.rust, M.rustD, .3) : warm(mix(M.rustD, E.ink, .25), .5), g = (x, y) => xy([x, y, up ? .11 : -.11]);
    if (up) {
      s += F([g(.0, -.24), g(.2, -.12), g(.4, -.1), g(.5, -.3), g(.1, -.4)], M.rustD, .75) + F([g(.03, .12), g(.2, .15), g(.36, .17), g(.36, .1), g(.12, .06)], M.rustL, .8);
      for (let i = 0; i < 6; i++) s += F(ell(...g(.05 + .32 * hash(seed + i * 3), -.17 + .34 * hash(seed + i * 5)), k * (.03 + .035 * hash(seed + i)), k * (.02 + .02 * hash(seed + i * 2)), ang + 40 * hash(seed + i), 8, .45, seed + i), [M.plateL, mix(M.rust, M.goldD, .5), M.rustD][i % 3], .6);
      s += S(crv([g(.05, .165), g(.06, -.165), g(.33, -.2), g(.35, 0), g(.33, .2)].map((p, i) => i === 3 ? p : [p[0], p[1], 1])), w * .6) + S(crv([g(.07, .14), g(.2, .168), g(.31, .178)], false), w * .45, M.rustL, .8);
      for (const [x, y] of [[.09, .13], [.09, -.13], [.29, .16], [.29, -.16], [.3, 0], [.09, 0]]) s += rivet(g(x, y), k * .02, w);
      s += lens([g(.14, -.05), g(.19, .0), g(.17, .06), g(.22, .11)], w * .6, E.ink, .8);
    } else {
      s += F([g(.05, .16), g(.18, .1), g(.24, .2), g(.1, .26)], warm(M.rust, .6), .55) + F([g(.3, -.2), g(.38, 0), g(.34, .2), g(.29, .16), g(.31, 0), g(.26, -.18)], warm(M.rust, .6), .5) + F([g(.04, -.02), g(.12, -.15), g(.24, -.18), g(.2, -.06)], E.ink, .4) + lens([g(.02, .06), g(.14, .06), g(.25, .15)], w * .8) + lens([g(.27, -.2), g(.24, -.06), g(.27, .1)], w * .7) + lens([g(.06, -.1), g(.14, -.05), g(.2, -.1)], w * .5, E.ink, .7);
      if (glow > 0) s += F(ell(...g(.3, .02), k * .16, k * .13, ang, 9, .12, 3), E.earL, .35 * glow);
    }
    parts.push({ z: pt([.22, 0, 0])[2] / k + (up ? .075 : -.06), zc: -1e9, svg: form(crv(pts), { fill: c, w, inner: s, seed: seed + 5 }) }); }
  parts.sort((a, b) => a.z - b.z);
  // --- cuff: iron strips with rivets, from the wrist back to the elbow
  const cl0 = (o.cuff ?? 1.05) * k, el = o.from ?? [W[0] - e1[0] * cl0, W[1] - e1[1] * cl0], cd = dist(W, el) || 1, ux = (el[0] - W[0]) / cd, uy = (el[1] - W[1]) / cd, C = (u, v, b = 0) => { const hw = lerp(.15, .255, Math.min(1, u * cd / k)) * (1 + .1 * Math.sin(Math.PI * Math.min(1, u))) * k, q = b * k; return [W[0] + ux * (cd * u - .02 * k + q) - uy * v * hw, W[1] + uy * (cd * u - .02 * k + q) + ux * v * hw]; };
  let cuff = "", cord = "";
  if (o.cuff !== 0) {
    const lt = -uy * light[0] + ux * light[1] > 0 ? 1 : -1; let s = F(crv([C(-.05, -.1 * lt), C(.5, -.25 * lt), C(1.05, -.2 * lt), C(1.05, -1.4 * lt), C(-.05, -1.4 * lt)]), M.rustD, .85) + F(crv([C(0, .5 * lt), C(.5, .58 * lt), C(1, .5 * lt), C(1, .84 * lt), C(.5, .84 * lt), C(0, .8 * lt)]), M.rustL, .6);
    for (let i = 0; i < 9; i++) s += F(ell(...C(.06 + .9 * hash(seed + i * 9), -.8 + 1.6 * hash(seed + i * 4 + 1)), k * (.03 + .05 * hash(seed + i)), k * (.012 + .022 * hash(seed + i * 6)), Math.atan2(uy, ux) / D2R, 8, .5, seed + i * 2), [M.plateL, M.plate, mix(M.rust, M.goldD, .55)][i % 3], .62);
    for (const v of [-.56, -.08, .4]) s += tl([C(-.02, v), C(.5, v * 1.03), C(1.02, v)], w * .9, w * .9) + S(crv([C(.03, v + .07), C(.5, v * 1.03 + .06), C(.98, v + .05)], false), w * .35, M.rustL, .6);
    const nr = Math.max(2, Math.round(cd / k * 4.2)); for (let i = 0; i < nr; i++) for (const v of [-.8, -.32, .16, .66]) s += rivet(C((i + .5 + .12 * (v > 0 ? 1 : -1)) / nr, v), k * .017, w);
    const pts = [C(0, -1), C(.35, -1), C(.7, -1), C(1, -1, .02), C(1, 0, .06), C(1, 1, .02), C(.7, 1), C(.35, 1), C(0, 1)].map((p, i) => i === 0 || i === 8 ? [...p, 1] : p); cuff = form(crv(pts), { fill: mix(M.rust, M.rustD, .32), w, inner: s, seed: seed + 9 });
    // the red cord, wound twice, one end loose on the current
    const cb = (a, c) => crv(tubeP([C(0, -1.12, a), C(0, -.4, a + .03), C(0, .4, a + .03), C(0, 1.12, a)], k * .055, k * .055)); for (const a of [.055, .0]) cord += `<path d="${cb(a)}" fill="${a ? M.cordD : M.cord}" stroke="${E.ink}" stroke-width="${f1(w * .7)}"/>`;
    cord += S([-.8, -.35, .1, .55, .9].map((v) => seg(C(0, v, .015), C(0, v + .16, .045))).join(""), w * .45, M.cordD);
  }
  let drips = ""; const tips = [0, 1, 2].map((j) => fin[j][2].tip), thumb = fin[3][2].tip;
  if (o.drip !== false) { const dn = [...tips].sort((a, b) => b[1] - a[1]); drips += drop(dn[0][0], dn[0][1], o.floorY, t, seed + 1, k * .9) + drop(dn[1][0], dn[1][1], o.floorY, t, seed + 21, k * .8) + (o.cuff !== 0 ? drop(...(C(.3, 1)[1] > C(.3, -1)[1] ? C(.3, 1) : C(.3, -1)), o.floorY, t, seed + 31, k * .8) : ""); }
  const at = { wrist: W, grip: [W[0] + off[0], W[1] + off[1]], palm: xy([.24, 0, -.12]), tips, thumb, elbow: el }, split = o.split ?? zs - .02 * k, isU = (p) => p.zc <= split || P.grip === "tip", uSv = parts.filter(isU).map((p) => p.svg).join(""), oSv = parts.filter((p) => !isU(p)).map((p) => p.svg).join("");
  if (o.log !== false) logHand({ owner: o.owner ?? "samurai.R", wrist: W, tip: tips[1], grip: at.grip, pose, headH: k, big: true, creature: true, arm: true, touch: o.touch, cover: o.cover });
  const over = oSv + drips, hand = uSv + cord, under = cuff + hand;
  return { svg: wrap(under + over), under: wrap(under), over: wrap(over), cuff: wrap(cuff), hand: wrap(hand), at };   // cuff + hand = under (a sleeve may go between)
}
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const rivet = (p, r, w) => r < 1.1 ? "" : `<path d="${crv(ell(p[0], p[1], r, r, 0, 6))}" fill="${M.rustL}" stroke="${E.ink}" stroke-width="${f1(Math.max(1, Math.min(w * .5, r * .7)))}"/>`;
export function carry({ x, y, k, t = 0, glow = 1, ang = 0, seed = 1, from = [null, null], floorY, cuff, log, reach = 0 }) {
  const c = rot2([-.0 * k, 0], ang), pu = .88 + .12 * Math.sin(t * 2.2), g = (r, a) => F(ell(x, y, r * k, r * k * .86, 0, 12, .05, 3), E.earGlow, a), mk = (d, i) => glove("cup", { gripAt: [x + c[0] + d * .1 * k, y + c[1] + .02 * k], ang: d > 0 ? 180 + 24 + ang : -24 + ang, side: d > 0 ? -1 : 1, k, face: 150, close: .7, t, seed: seed + i * 7, glow, from: from[i] ?? undefined, floorY, cuff, log, owner: i ? "samurai.R" : "samurai.L" }), one = (i) => glove("cup", { gripAt: [x - reach * .04 * k, y + (i ? -.03 : .08) * k], ang: reach > 0 ? (i ? 30 : -22) : (i ? 150 : 202), side: (i ? -1 : 1) * reach, k: k * (i ? .94 : 1), face: 150, close: .62, t, seed: seed + i * 7, glow, from: from[i] ?? undefined, floorY, cuff, log, owner: i ? "samurai.R" : "samurai.L" }), a = reach ? one(0) : mk(-1, 0), b = reach ? one(1) : mk(1, 1);
  const light = `<g style="mix-blend-mode:screen">${g(.62 * pu, .16 * glow)}${g(.42 * pu, .3 * glow)}${g(.24, .75 * glow)}${F(ell(x, y, .13 * k, .11 * k, 0, 9, .08, 5), E.earL, glow)}</g>`;
  return { under: a.under + b.under + light, over: a.over + b.over, svg: a.under + b.under + light + a.over + b.over, at: { grip: [x, y], wristL: a.at.wrist, wristR: b.at.wrist } };
}
export function print({ x, y, k, ang = 0, u = 1, wet = 1, t = 0, seed = 1, wrap = 0 }) {
  if (u <= .01) return "";
  const G = (p) => { const q = rot2([p[0], p[1] + wrap * p[0] * p[0] * .5], ang); return [x + q[0] * k, y + q[1] * k]; }; let s = "", gl = "", run = "";
  const bars = [[[-.36, -.29], [-.05, -.33], [.27, -.3], [.47, -.25], .17], [[-.4, -.05], [-.05, -.08], [.3, -.06], [.52, 0], .185], [[-.37, .19], [-.08, .18], [.2, .2], [.42, .25], .165], [[-.5, .5], [-.36, .4], [-.24, .27], [-.17, .1], .2]];
  bars.forEach((b, i) => {
    const v = sm(i * .1, .62 + i * .1, u), n = 9, c = smpl(b.slice(0, 4), n), wd = b[4] * k, L = [], R = [], half = lerp(.15, .5, v);   // it comes up from the middle of each bar
    for (let j = 0; j <= n; j++) { const q = lerp(.5 - half, .5 + half, j / n), p = G(at4(c, q)), p2 = G(at4(c, Math.min(1, q + .02))), p1 = G(at4(c, Math.max(0, q - .02))), l = dist(p1, p2) || 1, nx = -(p2[1] - p1[1]) / l, ny = (p2[0] - p1[0]) / l, e = Math.sin(Math.PI * clamp(.09 + .82 * j / n)) ** .45 * (i < 3 && j / n > .8 ? 1 - (j / n - .8) * 2.6 : 1) * (1 - .16 * (Math.abs(q - .36) < .035 || Math.abs(q - .67) < .035 ? 1 : 0)), h = wd * .5 * e * (.72 + .28 * v), a = 1 + .16 * (hash(seed + i * 20 + j) - .5), z = 1 + .16 * (hash(seed + i * 31 + j) - .5); L.push([p[0] + nx * h * a, p[1] + ny * h * a]); R.push([p[0] - nx * h * z, p[1] - ny * h * z]); }
    const d = crv(L.concat(R.reverse())); s += F(d, E.deep, .28 * Math.min(1, u * 3)) .replace("<path", `<path stroke="${E.deep}" stroke-width="${f1(k * .05 * v)}" stroke-linejoin="round"`) + F(d, E.deep, clamp(.25 + v * .75));
    for (const q of [.34, .66]) { const p = G(at4(c, q)), p1 = G(at4(c, q + .03)), l = dist(p, p1) || 1; s += S(seg([p[0] - (p1[1] - p[1]) / l * wd * .3, p[1] + (p1[0] - p[0]) / l * wd * .3], [p[0] + (p1[1] - p[1]) / l * wd * .3, p[1] - (p1[0] - p[0]) / l * wd * .3]), k * .012, M.wetD, .55 * v); }
    gl += lens([.2, .4, .6].map((q) => { const p = G(at4(c, q)); return [p[0], p[1] - wd * .24]; }), k * .028, E.deepLit, .8 * wet * v) + F(ell(...G(at4(c, .82)).map((z, m) => z - (m ? wd * .2 : 0)), k * .02, k * .012, 0, 5), E.white, .75 * wet * v);
    if (wet > 0) for (let m = 0; m < 2; m++) { const p = G(at4(c, .25 + .5 * hash(seed + i * 3 + m))), len = k * (.12 + .3 * hash(seed + i + m * 5)) * sm(.5, 1, u) * wet * (.6 + .4 * sm(0, 6, t)); run += tl([[p[0], p[1] + wd * .2], [p[0] + 1, p[1] + wd * .4 + len * .5], [p[0], p[1] + wd * .4 + len]], k * .04, k * .022, E.deep, .92) + F(ell(p[0], p[1] + wd * .4 + len, k * .022, k * .03, 0, 6), E.deep); }
  });
  return run + s + gl;
}
const at4 = (c, u) => { const v = clamp(u) * (c.length - 1), i = Math.min(c.length - 2, Math.floor(v)); return mid(c[i], c[i + 1], v - i); };
const smpl = (p, n) => Array.from({ length: n + 1 }, (_, i) => { const v = i / n * 3, j = Math.min(2, Math.floor(v)), f = v - j, P = (q) => p[clamp(q, 0, 3)], a = P(j - 1), b = P(j), c = P(j + 1), d = P(j + 2); return [0, 1].map((m) => .5 * (2 * b[m] + (c[m] - a[m]) * f + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * f * f + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * f * f * f)); });
