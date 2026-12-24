// Count the brothers: THE RED RIBBON (everybody's), and Mateo's hand that becomes the wolf's (24 Dec 2026, Opus 5.6).
// ============================== USAGE ==============================
//   import { ribbon, hand } from "./lb-wolf-hand.mjs";   (or from "./lb-wolf.mjs"); LB.mood() first
//   ribbon({ x, y (middle of the wrist, screen px), ang (deg on screen from the elbow to the hand: 0 = the hand is at the right, 90 = it hangs down), w (WIDTH of the wrist there, px),
//            tight 0..1 (0 = tied by Mama, a little loose, ends hang; 1 = cuts in, the bow stands up), side 1 | -1 (the bow sits on the side turned +90 deg | -90 deg from the arm; default 1),
//            t (soft sway by itself), sway (deg, extra: the arm moves, wind), len (length of the ends, x w, default 1.9), bow 0..1 (0 = only the band, not tied yet; 1 = tied), ends: [[x, y], [x, y]] (px: somebody holds the two ends: tying) })
//      -> { svg (draw it OVER the wrist, UNDER fingers that lie on it), band (only the band), at: { knot: [x, y], ends: [[x, y], [x, y]] } }
//   hand({ x, y (WRIST, px), k (length of the boy's hand; HOLD 420), u 0..1 (0 the boy's hand, .3 fingers longer and dark from the tips, .6 three long fingers, 1 three hooked claws), tight 0..1 (ribbon; default follows u), tremble 0..1,
//          close 0..1 (the claws close one after the other round `around` = [x, y] px, the middle of her hand; use it with u = 1), t, sway, front: true (fingers on top also while close = 0) })
//      -> { back (forearm from the left edge, cuff, ribbon, whole hand: draw it OVER her lower hand), front (the fingers once more: draw OVER her upper hand while they close), at: { palm, wrist, knuckles, around, tips [3], ribbon } }
//      Her upper hand / thumb lies on wrist-side palm, left of at.knuckles[0], so the fingers' roots stay free. The hand points to screen right, back of the hand up, thumb toward us.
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

// ---- the hand of HOLD (15b, 21). One continuous morph: every number below is a blend, nothing appears or goes
const tone = (a, b, u) => mix(a, b, clamp(u));
export function hand(o = {}) {
  const { x = 330, y = 1080, k = 420, u = 0, t = 0, tremble = 0, close = 0, dark = .06, warm = .8, rim = E.rim } = o, U = clamp(u), tight = clamp(o.tight ?? span(U, .3, .9)), W = Math.max(3.5, .019 * k), q = (c) => mix(c, E.ink, dark);
  const tr = tremble * .0045, jx = tr * Math.sin(t * 61) + tr * .6 * Math.sin(t * 43 + 1), jy = tr * Math.sin(t * 53 + 2), X = (a, b, z) => { const f = clamp(a + .3, 0, 1.4); return [x + (a + jx * f) * k, y + (b + jy * f) * k, z]; };
  const g = ease(span(U, .2, .85)), bony = ease(span(U, .35, 1)), dk = (a) => ease(clamp((U * 1.75 - (1.12 - a) * .95) * 1.9));       // dk(a): how dark the skin is at a along the hand (tips first, wrist last)
  const H = { f: q(M.hide), d: q(M.hideD), l: q(M.hideL), dd: q(M.hideDD) }, vein = mix(M.shadowE, H.d, .55);
  // fingers in the order they go: middle first, then the one below, then the one above. pts open (boy -> wolf) and closed round her hand
  const A = o.around ?? [x + .72 * k, y + .1 * k], ax = (A[0] - x) / k, ay = (A[1] - y) / k, FN = [{ b: [.4, -.115], w: .068, L: .94, i: 2 }, { b: [.45, .0], w: .072, L: 1, i: 0 }, { b: [.41, .115], w: .066, L: .9, i: 1 }];
  const fing = FN.map(({ b, w, L, i }, n) => {
    const e = ease(span(U, .06 + i * .13, .52 + i * .13)), c = ease(span(U, .42 + i * .12, .74 + i * .12)), cl = ease(span(close, i * .27, i * .27 + .46)), s = n - 1;
    const boy = [[b[0] - .14, b[1] * .8], b, [b[0] + .19 * L, b[1] * 1.12], [b[0] + .36 * L, b[1] * 1.16 + .012], [b[0] + .5 * L, b[1] * 1.12 + .034]];
    const wolf = [[b[0] - .14, b[1] * .8], [b[0] + .01, b[1] * 1.08 - .012], [b[0] + .3 * L, b[1] * 1.75 - .095], [b[0] + .58 * L, b[1] * 2.2 - .065], [b[0] + .76 * L, b[1] * 2.3 + .075]];
    const shut = [[b[0] - .14, b[1] * .8], [b[0] + .01, b[1] * 1.05 - .012], [ax + .1 + .03 * s, ay - .27 + s * .13], [ax + .31 + .015 * s, ay - .09 + s * .15], [ax + .235 - .01 * s, ay + .1 + s * .14]];
    const P = boy.map((p, j) => l2(l2(p, wolf[j], e), shut[j], cl)), C = sample(P.map(([a, d]) => X(a, d)), 5), wd = (v) => k * lerp(w * (1 - .12 * v * v), v < .3 ? lerp(.074, .052, v / .3) : v < .52 ? lerp(.052, .059, (v - .3) / .22) : v < .74 ? lerp(.059, .047, (v - .52) / .22) : lerp(.047, .034, (v - .74) / .26), Math.max(e * .9, c));
    const N = C.length, M_ = (v0, v1, off, m = 7) => Array.from({ length: m }, (_, j) => { const v = lerp(v0, v1, j / (m - 1)), r = clamp(v) * (N - 1), h = Math.min(N - 2, Math.floor(r)), p = l2(C[h], C[h + 1], r - h), a = angOf(C[h], C[h + 1]) + 90; return pol(p, a, off * wd(v)); });
    // dark from the tip up: its front edge runs ahead in points along the veins
    const lead = ease(span(U, .02 + i * .09, .5 + i * .09)), v0 = 1.06 - 1.12 * lead, front = [M_(v0, v0 + .01, -1.6, 2)[0], M_(v0 - .05, v0, -.5, 2)[0], M_(v0 + .03, v0 + .1, -.1, 2)[0], M_(v0 - .09 * (lead > .02 ? 1 : 0), v0, .3, 2)[0], M_(v0 + .02, v0 + .1, 1.6, 2)[0]], far = M_(Math.max(v0, .0), 1.0, 1.7, 6), nr = M_(Math.max(v0, .0), 1.0, -1.7, 6).reverse(), end = pol(C[N - 1], angOf(C[N - 2], C[N - 1]), .2 * k);
    let inn = fill(M_(0, 1.0, .95, 8).concat(M_(0, 1.0, .28, 8).reverse()), M.tskinS, .75) + line(M_(.12, .92, -.6), W * .75, M.tskinL, { a: .3, b: .3 });
    if (lead > 0) inn += fill([...front.map((p) => [...p, 1]), ...far, end, ...nr], H.f) + `<g opacity="${f1(clamp(lead * 1.4) * 10) / 10}">` + fill(M_(Math.max(v0 + .05, .02), 1, 1, 8).concat(M_(Math.max(v0 + .05, .02), 1, .22, 8).reverse()), H.d) + line(M_(Math.max(v0 + .08, .12), .94, -.55), W * .7, H.l) + "</g>";
    if (bony > 0) inn += `<g opacity="${f1(bony * 10) / 10}">` + (warm ? line(M_(.2, .97, .9), W * 1.1, M.hideW, { a: .3, b: .2, op: .75 * warm }) : "") + line(M_(.05, .33, .05), W * .5, H.dd) + "</g>";
    const e0 = C[N - 1], a0 = angOf(C[N - 3], e0), hk = lerp(1, 1.5, cl), Lc = .29 * c, S1 = pol(e0, a0 + 16 * hk, Lc * .5 * k), S2 = pol(S1, a0 + 50 * hk, Lc * .56 * k), S0 = pol(e0, a0 + 180, .045 * k), cs = sample([S0, e0, S1, S2], 5);
    const claw = c > .01 ? { d: path(tube(cs, (v) => k * .041 * Math.min(1, .35 + c) * (1 - v) ** .7 + .3, { tip: false })), f: q(M.claw), in: line(cs.map((p) => [p[0] + .004 * k, p[1] - .012 * k]), W * .8, q(M.clawL), { a: .15, b: .5 }) } : null;
    return { part: { d: path(tube(C, wd)), f: lead > .995 ? H.f : M.tskin, in: inn }, claw, tip: c > .01 ? S2 : e0, i };
  });
  // thumb: on the side turned to us; it shrinks back into the palm until only a hard edge is left
  const th = ease(span(U, .28, .82)), tC = sample([X(.06, .06), X(lerp(.2, .16, th), lerp(.17, .11, th)), X(lerp(.35, .22, th), lerp(.262, .125, th)), X(lerp(.5, .27, th), lerp(.285, .118, th))], 5), thumb = { d: path(tube(tC, (v) => k * lerp(lerp(.085, .062, v), .062, th))), f: M.tskin, in: fill([...tC.map((p) => [p[0], p[1] + .02 * k]), [tC.at(-1)[0] + 40, tC.at(-1)[1] + 80], [tC[0][0], tC[0][1] + 120]], M.tskinS, .75) };
  const td = ease(span(U, .3, .62)); if (td > 0) { const v = lerp(1.1, -.1, td), m = (s) => { const p = clamp(v + s) * (tC.length - 1); return tC[Math.round(p)]; }, a = m(0), b = m(.12); thumb.in += td > .995 ? "" : fill([[a[0], a[1] - .12 * k, 1], [b[0], b[1], 1], [a[0], a[1] + .12 * k, 1], [tC.at(-1)[0] + .2 * k, tC.at(-1)[1] + .16 * k], [tC.at(-1)[0] + .2 * k, tC.at(-1)[1] - .1 * k]], H.f); if (td > .995) { thumb.f = H.f; thumb.in = ""; } }
  const L3 = (a, b) => a.map((p, j) => X(lerp(p[0], b[j][0], bony), lerp(p[1], b[j][1], bony), p[2]));
  const palmP = L3([[-.1, -.105], [.02, -.118], [.14, -.165], [.28, -.195], [.42, -.183], [.5, -.12], [.52, .0], [.5, .12], [.41, .19], [.26, .185], [.12, .16], [.0, .118], [-.1, .108]], [[-.1, -.082], [.02, -.09], [.15, -.15], [.3, -.2], [.42, -.19], [.47, -.12], [.5, .0], [.47, .125], [.4, .19], [.26, .175], [.12, .125], [.0, .088], [-.1, .084]]);
  const pd = ease(span(U, .36, .78)), pe = lerp(.62, -.3, pd), wave = (a) => [X(a + .02, -.3, 1), X(a - .03, -.14), X(a + .05, -.07, 1), X(a - .07, .0), X(a + .04, .06, 1), X(a - .05, .13), X(a + .03, .3, 1)], shadeP = [X(-.2, .06), X(.05, .05), X(.25, .09), X(.42, .1), X(.56, .06), X(.56, .3), X(-.2, .3)];
  const inPalm = fill(shadeP, M.tskinS, .75) + line([X(.06, -.09), X(.2, -.13), X(.36, -.15)], W * .8, M.tskinL) + (pd > 0 ? fill([...wave(pe), X(.7, .3), X(.7, -.3)], H.f) + `<g opacity="${f1(pd * 10) / 10}">` + fill([X(Math.max(pe + .05, -.2), .06), X(Math.max(pe + .1, .05), .05), X(Math.max(pe + .1, .25), .085), X(.56, .06), X(.56, .3), X(Math.max(pe + .05, -.2), .3)], H.d) + "</g>" : "") +
    (bony > 0 ? `<g opacity="${f1(bony * 10) / 10}">` + [[-.115, -.03], [0, 0], [.115, .03]].map(([b, r]) => line([X(.03, r), X(.2, b * .7 - .01), X(.41, b * 1.02 - .015)], W * .8, H.l, { a: .4, b: .3 }) + line([X(.03, r + .02), X(.2, b * .7 + .018), X(.42, b * 1.02 + .02)], W * .8, H.dd, { a: .3, b: .2 })).join("") + (warm ? line([X(.0, .08), X(.14, .12), X(.27, .165), X(.4, .178)], W * 1.6, M.hideW, { op: .8 * warm }) : "") + "</g>" : "");
  // forearm: thin already as a boy, a stick with two bones as the wolf; the ribbon cuts it in
  const cut = tight * .02, ar = L3([[-1.5, -.13], [-1, -.135], [-.55, -.13], [-.2, -.112], [-.075, -.105], [.0, -.103], [.075, -.106], [.12, -.12], [.12, .12], [.075, .108], [.0, .104], [-.075, .106], [-.2, .112], [-.55, .135], [-1, .15], [-1.5, .15]], [[-1.5, -.1], [-1, -.115], [-.55, -.092], [-.2, -.088], [-.075, -.09], [.0, -.082 + cut], [.075, -.09], [.12, -.12], [.12, .115], [.075, .09], [.0, .082 - cut], [-.075, .09], [-.2, .09], [-.55, .105], [-1, .13], [-1.5, .13]]);
  const ad = ease(span(U, .5, .95)), ae = lerp(.2, -1.5, ad), inArm = fill([X(-1.6, .05), X(-.5, .045), X(.2, .04), X(.2, .3), X(-1.6, .3)], M.tskinS, .75) + (U > .3 ? [-.05, .012].map((b, j) => line([X(.12, b), X(-.12, b + .02), X(-.3, b - .015), X(lerp(-.3, -.7, span(U, .3, .7)), b + .02)], W * .9 * clamp((U - .3) * 5), vein, { a: .1, b: .6 })).join("") : "") + (ad > 0 ? fill([...wave(ae), X(.4, .3), X(.4, -.3)], H.f) + `<g opacity="${f1(ad * 10) / 10}">` + fill([X(Math.max(ae + .1, -1.5), .035), X(-.1, .03), X(.2, .03), X(.2, .3), X(Math.max(ae + .1, -1.5), .3)], H.d) + line([X(Math.max(ae + .15, -1.2), -.02), X(-.3, .012), X(-.08, -.005)], W * .8, H.dd) + line([X(Math.max(ae + .15, -1.2), -.07), X(-.4, -.055), X(-.1, -.06)], W * .8, H.l) + "</g>" : "");
  // the cuff of the nightshirt: whole, then torn open in strips
  const tc = ease(span(U, .55, .95)), e = -.26, cp = [X(-1.5, -.2), X(-.9, -.205), X(-.45, -.185), X(e, -.17 - .015 * tc, 1), X(e + .015 - .05 * tc, -.11, 1), X(e + .02 + .07 * tc, -.075 - .02 * tc, 1), X(e + .02 - .17 * tc, -.04, 1), X(e + .025 - .03 * tc, .0, 1), X(e + .025 + .1 * tc, .035 + .02 * tc, 1), X(e + .02 - .2 * tc, .07, 1), X(e + .015 + .03 * tc, .12 + .05 * tc, 1), X(e, .175 + .02 * tc, 1), X(-.45, .2), X(-.9, .23), X(-1.5, .23)];
  const cuff = solid([{ d: path(cp), f: q(M.shirtW), in: fill([X(-1.6, .06), X(-.8, .09), X(-.4, .06), X(e + .2, .05), X(e + .2, .4), X(-1.6, .4)], q(M.shirtWD)) + line([X(-.5, -.17), X(-.42, -.05), X(-.46, .08)], W * .7) + line([X(-.8, -.19), X(-.66, -.02), X(-.7, .15)], W * .6) + line([X(e - .045, -.16), X(e - .03, 0), X(e - .045, .16)], W * .6 * (1 - .6 * tc), q(M.shirtWD)) + line([X(-1.05, -.1), X(-.8, -.06), X(-.55, -.1)], W * .5, q(M.shirtWD)) }], { w: W, rim, rx: .2, ry: -.4, rw: .2 });
  const R = ribbon({ x: X(.0, 0)[0], y: X(0, 0)[1], ang: 0, w: k * lerp(.208, .172, bony), tight, t, sway: o.sway ?? 0, len: 2.1 });
  const order = fing.slice().sort((a, b) => b.i - a.i), rimO = { w: W, rim, rx: .3, ry: -.45, rw: .22 };
  // the fingers are drawn twice: grown into the palm (one ink round all), then each on its own from the knuckles on, so neighbours stay apart and the same drawing can lie over her hand
  const own = (cx) => { const id = LB.uid("k"), K0 = X(cx, -2), K1 = X(3, 2.4); return `<clipPath id="${id}"><path d="M${f1(K0[0])} ${f1(K0[1])}H${f1(K1[0])}V${f1(K1[1])}H${f1(K0[0])}Z"/></clipPath><g clip-path="url(#${id})">` + order.map((f) => (f.claw ? solid([f.claw], { w: W * .85 }) : "") + solid([f.part], rimO)).join("") + "</g>"; };
  const back = solid([{ d: path(ar), f: ad > .995 ? H.f : M.tskin, in: inArm }, thumb, { d: path(palmP), f: pd > .995 ? H.f : M.tskin, in: inPalm }, ...fing.map((f) => f.part)], rimO) + own(.49) + cuff + R.svg;
  const front = close > 0 || o.front ? own(.49) : "";
  if (o.log !== false) { logArm({ owner: "mateo.L", shoulder: X(-1.5, 0), elbow: null, wrist: X(0, 0), k: 1, headH: 1.15 * k, handLen: k, edge: true }); logHand({ owner: "mateo.L", wrist: X(0, 0), tip: fing[1].tip, k: 1, headH: 1.15 * k, big: true, pose: close > 0 ? "hold" : "open", arm: true }); }
  return { back, front, claws: "", at: { palm: X(.28, 0), wrist: X(0, 0), knuckles: X(.42, 0), around: A, tips: fing.map((f) => f.tip), ribbon: R.at } };
}
