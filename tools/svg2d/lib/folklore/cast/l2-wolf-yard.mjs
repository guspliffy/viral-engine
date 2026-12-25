// Lock it twice: THE WOLF COMES OUT (YARD 17a, 17b) and ITS EYES COME NEARER (KEYMISS 18). 25 Dec 2026, Opus 5.6, after design/ref/wolf-v2.jpg. Use wolf2("yard" | "eyesNear") of l2-wolf.mjs.
import * as LB from "../../legend-lb-look.mjs"; import * as L2 from "../../legend-l2-plan.mjs"; import { stripe } from "./l2-wolf-cloth.mjs"; import { claw3, chain, arm, palm, joined, fingers, logA } from "./l2-wolf-limb.mjs";
import { path, solid, fill, line, l2, lerp, clamp, ease, span, pol, angOf, lw, mix, hash } from "./lb-wolf-ink.mjs"; import { head, eyeBall } from "./lb-wolf-head.mjs"; import { pal, torso, limb, neck, strip, sling } from "./lb-wolf-body.mjs";
const { E } = LB, V = L2.VIEWS;
// the body in hh from the head's middle: spine over the head and away to the house, belly, blades
const SP = [[.0, -.6], [.1, -.86], [.3, -1.06], [.55, -1.15], [.8, -1.1], [1.02, -.94], [1.18, -.68], [1.26, -.38]], BE = [[-.14, -.2], [.05, .06], [.25, .2], [.48, .22], [.7, .12], [.88, -.02], [1.02, -.08], [1.14, -.06]];
// a hand of the wolf: three poses, bones only turn. right hand (its left, on the screen's right); the other one is the mirror
const POST = { ang: -22, r: 1, a: [[18, 76, 128], [-6, 54, 116], [-30, 32, 100]], l: [[.2, .16, .1], [.22, .17, .1], [.2, .16, .1]], h: [14, 40], c: [.1, .1] };
const HANG = { ang: 74, r: .9, a: [[96, 118, 128], [84, 106, 120], [70, 94, 110]], l: [[.3, .24, .15], [.33, .26, .16], [.28, .23, .14]], h: [10, 26], c: [.14, .14] };
const FLAT = { ang: 90, r: .82, a: [[126, 107, 94], [95, 91, 88], [56, 73, 86]], l: [[.3, .26, .17], [.33, .29, .18], [.28, .26, .16]], h: [2, 8], c: [.15, .14] };
const mixPose = (p, q, u) => ({ ang: lerp(p.ang, q.ang, u), r: lerp(p.r, q.r, u), a: p.a.map((f, i) => f.map((v, j) => lerp(v, q.a[i][j], ease(clamp(u * 1.3 - .15 * j))))), l: p.l.map((f, i) => f.map((v, j) => lerp(v, q.l[i][j], u))), h: p.h.map((v, j) => lerp(v, q.h[j], u)), c: p.c.map((v, j) => lerp(v, q.c[j], u)) });
const HR = [[.42, .15], [.44, -.01], [.38, -.17]];
function handAt(wr, P, k, side, C, warm, splay = 0) {      // side 1 = the screen's right
  const m = (a) => side > 0 ? a : 180 - a, R = palm({ wr, ang: m(P.ang), k, C, roots: HR.map(([a, b]) => [a * P.r, b * (1 + .12 * splay)]), warm, flip: side });
  return { palm: R.part, F: P.a.map((A, i) => claw3(chain(R.roots[i], A.map((v) => m(v + (1 - i) * splay * 9)), P.l[i].map((v) => v * k)), k, { C, warm: warm * .9, side: -side * (i === 2 ? -1 : 1), r: [.07, .062, .058, .044], claw: P.c, hook: P.h.map((h, j) => h * side * (P.ang > 80 ? [1, .3, -1][i] : 1)), cw: 1.14 })) };
}
const clipTo = (r, s) => { const id = LB.uid("c"); return `<clipPath id="${id}"><path d="M${r[0].toFixed(1)} ${r[1].toFixed(1)}H${r[2].toFixed(1)}V${r[3].toFixed(1)}H${r[0].toFixed(1)}Z"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };

export function yard(o = {}) {
  const v = V.YARD, h0 = v.heads.wolf, h1 = v.heads.wolf2, dr = v.house.door, { t = 0, u = 1, push = 0, rim = E.moonRim, sway = 0 } = o, st = clamp(o.step ?? 0), D0 = o.door ?? [dr.x0, dr.y0, dr.x1, dr.y1], In = ease(u), Pu = ease(push);
  const q = ease(span(st, .34, 1)), over_ = .012 * Math.sin(Math.PI * span(st, .86, 1)), br = Math.sin(1.7 * t), dark = lerp(lerp(.62, .3, In), .1, q), warm = lerp(.35 * In, .45, q), C = pal(dark);
  // the body: small in the door, then it glides out over the foreleg that already stands
  const jolt = Pu * (1 - q) * .02 * Math.sin(t * 38), k = lerp(h0.k * lerp(.8, 1, In) * (1 + .09 * Pu), h1.k, q), x = lerp(h0.x + jolt * 105, h1.x, q), y = lerp(h0.y + lerp(16, 0, In) + 7 * Pu, h1.y, q) + (over_ + .006 * br) * k, Q = (a, b) => [x + a * k, y + b * k], kb = k * lerp(1.2, 1, q), K = (a, b) => [x + a * kb, y + b * kb];      // kb: in the door the body is too big for it
  const crouch = (1 - q) * .1, pt = (p, i) => K(p[0] * lerp(.82, 1, q) - .14 * (1 - q), (p[1] + crouch * (i < 6 ? 1 : 0) - .012 * br) * 1), body = torso({ spine: SP.map(pt), belly: BE.map(pt), k: kb * .94, dark: dark + .06, warm: warm * .8, rim, knobs: 13 }), T = body.at;
  // hind legs stay far behind, half in the dark
  const lk = k * .74, gY = (a) => lerp(D0[3] + 6, a, q), leg = (from, X, Y, far, ow) => limb({ from, to: [X, Y - .4 * lk], L: [1.3, 1.6], bend: 1, k: lk, hind: true, far, dark: Math.min(.9, dark + .22), warm: warm * .5, rim, owner: ow, t, paw: { ang: 96, size: .8, curl: .4 } });
  const hR = leg(T(.88, .5), x + .42 * k, gY(1170), true, "wolf.legR"), hL = leg(T(.93, .42), x + 1.16 * k, gY(1205), false, "wolf.legL");
  // the blade on the other side of the neck: higher than the head
  const B = (P) => P.map(([a, b, z]) => [...K(a, b + crouch), z]), W = lw(k), blade = { d: path(B([[-.66, -.42], [-.62, -.62], [-.5, -.8], [-.36, -.93], [-.22, -.97], [-.12, -.86], [.0, -.8], [.12, -.6], [.1, -.2], [-.1, .02], [-.34, .0], [-.54, -.16]])), f: C.f, in: fill(B([[-.7, -.3], [-.48, -.42], [-.3, -.4], [-.1, -.3], [.2, -.3], [.2, .3], [-.7, .3]]), C.d) + fill(B([[-.56, -.62], [-.44, -.8], [-.3, -.9], [-.21, -.92], [-.2, -.84], [-.32, -.78], [-.44, -.64], [-.5, -.52]]), C.l) + line(B([[-.2, -.92], [-.17, -.74], [-.24, -.5], [-.36, -.3]]), W * .9) + line(B([[-.3, -.74], [-.28, -.56], [-.38, -.38]]), W * .5, C.dd) + [0, 1, 2, 3].map((i) => line(B([[-.44 + .05 * i, -.26 + .055 * i], [-.3 + .05 * i, -.2 + .06 * i], [-.12, -.2 + .07 * i]]), W * .8, i % 2 ? C.l : C.dd)).join("") };
  // the foreleg on the right: off the post, over the yard, down
  const f = span(st, 0, .45), fe = ease(f), land = span(st, .45, .62), W1 = o.foot ? [o.foot[0], o.foot[1] - 215] : [932, 1112], W0 = [D0[2] - 40 + 14 * Pu, D0[1] + lerp(146, 152, Pu)], wrR = [lerp(lerp(W0[0] - 40, W0[0], ease(span(u, .25, .6))), W1[0], fe) + 52 * Math.sin(Math.PI * f), lerp(W0[1], W1[1], fe) - 205 * Math.sin(Math.PI * f) * (1 - .2 * f)], kR = lerp(h0.k * 1.25, 262, fe);
  const S1 = K(.62, -.56 + crouch), aR = arm({ S: S1, wr: wrR, k: [k, lerp(k, kR, .55), kR], L: [lerp(.42, 1.2, ease(span(st, 0, .3))), lerp(.55, 1.66, ease(span(st, 0, .3)))], bend: -1, C, warm }), pR = f < .5 ? mixPose(POST, HANG, ease(f * 2)) : mixPose(HANG, FLAT, ease(f * 2 - 1)), sp = f >= 1 ? .8 * Math.sin(Math.PI * land) : 0, hdR = handAt(wrR, pR, kR, 1, C, warm, sp);
  // the other one lets go of the post when the body is already out, and is put down without a sound
  const g = span(st, .5, .92), ge = ease(g), W3 = [138, 1072], W2 = [D0[0] + 40 - 14 * Pu, D0[1] + 166], wrL = [lerp(lerp(W2[0] + 40, W2[0], ease(span(u, .45, .85))), W3[0], ge) - 30 * Math.sin(Math.PI * g), lerp(W2[1], W3[1], ge) - 120 * Math.sin(Math.PI * g)], kL = lerp(h0.k * 1.25, 246, ge), S2 = K(-.37, -.5 + crouch), un = ease(span(st, .42, .75));
  const aL = arm({ S: S2, wr: wrL, k: [k, lerp(k, kL, .55), kL], L: [lerp(.42, 1.22, un), lerp(.55, 1.6, un)], bend: 1, C, warm }), pL = g < .5 ? mixPose(POST, HANG, ease(g * 2)) : mixPose(HANG, FLAT, ease(g * 2 - 1)), hdL = handAt(wrL, pL, kL, -1, C, warm, 0);
  const armS = (a, hd, kk, rx) => joined([...a.parts, hd.palm], hd.F, { w: lerp(lw(k), lw(kk), .5), rim, rx }) + fingers(hd.F, .1, { rim, rx });
  // the shoulder grows out of the body: no ink round the root of the arm
  const root = (a, S, bend) => { const g_ = (P) => { const an = angOf(S, a.el), c = Math.cos(an * Math.PI / 180), n = Math.sin(an * Math.PI / 180); return P.map(([u, v, z]) => [S[0] + (c * u + n * v * bend) * k, S[1] + (n * u - c * v * bend) * k, z]); }; return fill(g_([[-.24, -.02], [-.16, .1], [-.02, .155], [.16, .145], [.22, .06], [.1, .0], [.12, -.1], [-.04, -.125], [-.18, -.1]]), C.f) + line(g_([[-.06, .13], [.1, .15], [.3, .11]]), W * 1.1, C.l) + line(g_([[.02, .06], [.12, -.02], [.1, -.13]]), W * .8) + line(g_([[-.1, .06], [-.02, -.02], [-.04, -.12]]), W * .5, C.dd); };
  const w0 = aR.w, st_ = stripe({ x: pol(wrR, aR.ang + 180, .07 * kR)[0], y: pol(wrR, aR.ang + 180, .07 * kR)[1], ang: aR.ang, w: w0 * 1.04, tone: "wolf", len: .66 }).svg;
  // rags: over both upper arms, one long sling under the neck
  const d1 = Math.max(0, dark - .06), rw = { w: lw(k) * .7 }, onA = (a, S, s, L) => solid([sling(l2(S, a.el, .14), l2(S, a.el, .7), .05, .34, k, { seed: s, t, dark: d1 }), strip(l2(S, a.el, .34), L, .13, k, { seed: s + 5, t, dark: d1, sway })], rw);
  const chest = solid([sling(T(.03, .9), T(.42, .97), .1, .44, k, { seed: 4, t, dark: d1 }), strip(T(.2, .96), .85, .17, k, { seed: 9, t, dark: d1, sway }), strip(T(.5, .3), .5, .15, k, { seed: 14, t, dark: d1 }), strip(T(.34, .05), .42, .15, k, { seed: 21, t, dark: d1 })], rw);
  const nb = K(-.02, -.62 + crouch), H = head({ t, x, y, k, yaw: lerp(0, h1.yaw, q) + 1.5 * Math.sin(.9 * t) * q, pitch: (o.pitch ?? lerp(15, 9, q)), roll: (o.roll ?? 0) + .8 * Math.sin(.8 * t), jaw: o.jaw ?? lerp(.16, .42, q) + .02 * br, half: o.half ?? -1, black: 1 - ease(span(u, .35, 1)), warm: warm * .8, rim, neckBase: nb, sway: sway + 26 * Math.sin(Math.PI * span(st, .34, 1)) * -1, past: o.past });
  const nk = neck(nb, H.at.neckTop, k, { dark: dark + .04, bow: .1, wa: .34, wb: .22, t, rim, hair: 1.25, knobs: 5, sway });
  // the door cuts it off until it comes out; the arms leave first
  const grow = ease(span(st, .3, .6)), P_ = 20 * Pu, far = [-300, -300, 1400, 2200], box = (a) => D0.map((c, i) => lerp(c + [-P_, -.7 * P_, P_, 0][i], far[i], a)), arR = armS(aR, hdR, kR, .4) + root(aR, S1, 1), arL = armS(aL, hdL, kL, -.4) + root(aL, S2, -1);
  const seen = ease(span(u, .15, .4)), out = (s, a, hd) => (a >= 1 ? s : clipTo(box(a), s)) + (a >= 1 ? "" : seen > 0 ? fingers(hd.F, .04, { rim }) : ""), aSt = ease(span(st, .0, .14)), aSl = ease(span(st, .36, .52));
  if (o.log !== false) { logA("wolf.L", { S: S1, el: aR.el, wr: wrR }, hdR.F, kR, f > 0 && f < 1 ? "open" : "hold"); logA("wolf.R", { S: S2, el: aL.el, wr: wrL }, hdL.F, kL, g > 0 && g < 1 ? "open" : "hold"); }
  const inner = hR.svg + hL.svg + body.svg + solid([blade], { w: W, rim, rx: -.3, ry: -.7, rw: .45 }) + chest;
  const back = clipTo(box(grow), inner), front = out(arL + onA(aL, S2, 11, .8), aSl, hdL) + out(arR + st_ + onA(aR, S1, 3, .95), aSt, hdR) + (q > .02 ? nk : clipTo([D0[0] - 40, D0[1] - 6 - P_, D0[2] + 40, 2000], nk)) + H.back + H.front;
  return { back, front, shadow: shadowOn({ f, g, q, aR, aL, hdR, hdL, kR, kL, body: [...SP.map(pt), ...BE.map(pt).reverse()], blade, x, y, k }), at: { ...H.at, foot: [W1[0], W1[1] + 215], footL: [W3[0], W3[1] + 200], landed: .45, wristL: wrR, wristR: wrL, tips: hdR.F.map((p) => p.tip), shoulders: [S2, S1], x, y, k } };
}
// flat, multiply: the moon stands behind it, so its own shape falls toward us over the two, upside down
function shadowOn({ f, g, q, aR, aL, hdR, hdL, kR, kL, body, blade, x, y, k }) {
  const on1 = ease(span(f, .35, 1)), on2 = ease(span(g, .3, 1)); if (on1 <= .01) return "";
  const lay = (yF, s, op) => op <= .01 ? "" : `<g transform="matrix(1 0 -.1 -.56 ${(.1 * yF).toFixed(1)} ${(1.56 * yF).toFixed(1)})"${op < 1 ? ` opacity="${op.toFixed(2)}"` : ""}>${s}</g>`, D_ = (d) => `<path d="${d}"/>`;
  const limb_ = (a, h) => a.parts.map((p) => D_(p.d)).join("") + D_(h.palm.d) + h.F.map((p) => D_(p.part.d)).join(""), H = (P) => path(P.map(([a, b, z]) => [x + a * k, y + b * k, z]));
  const hd = H([[0, -.6], [.22, -.5], [.32, -.2], [.44, .1], [.46, .5, 1], [.32, .3], [.24, .8, 1], [.18, .4], [.1, .7], [0, .76], [-.1, .7], [-.18, .4], [-.26, .86, 1], [-.32, .3], [-.46, .46, 1], [-.44, .1], [-.32, -.2], [-.22, -.5]]);
  const touch = (h, kk, on) => on <= .02 ? "" : `<g transform="translate(${(.05 * kk).toFixed(1)} ${(.075 * kk + 60 * (1 - on)).toFixed(1)})" opacity="${(.8 * on).toFixed(2)}">` + h.F.map((p) => D_(p.part.d) + D_(p.claw.d)).join("") + "</g>";
  return `<g style="mix-blend-mode:multiply" opacity=".62" fill="${E.ink}">` + lay(lerp(1040, 1345, ease(f)), limb_(aR, hdR), on1) + lay(lerp(1040, 1300, ease(g)), limb_(aL, hdL), on2) + lay(lerp(1040, 1345, q), D_(path(body)) + D_(blade.d) + D_(hd), ease(span(q, .05, .4))) + touch(hdR, kR, ease(span(f, .7, 1))) + touch(hdL, kL, ease(span(g, .7, 1))) + "</g>";
}

// ---- 18: two white points in the night, then half a pale face, higher than Bruno's head
export function eyesNear(o = {}) {
  const A = { ...V.KEYMISS.eyes.from, x: 838, y: 775, ...o.from }, B = { ...V.KEYMISS.eyes.to, x: 775, ...o.to }, { t = 0, u = 1, rim = E.moonRim } = o, e = clamp(u), z = e ** 1.35, k = lerp(A.k, B.k, z) * (1 + .004 * Math.sin(1.7 * t)), q = (k - A.k) / (B.k - A.k), x = lerp(A.x, B.x, q) + Math.sin(e * Math.PI * 4) * 10 * (1 - e), y = lerp(A.y, B.y, q) + Math.sin(e * Math.PI * 4 + 1) * 7 * (1 - e);
  const seen = ease(span(e, .16, .46)), black = 1 - ease(span(e, .38, .78)), dark = lerp(.8, .3, ease(span(e, .4, 1))), Q = (a, b, c) => [x + a * k, y + b * k, c], C = pal(dark), W = lw(k);
  const h = head({ t, x, y, k, yaw: lerp(4, -10, e), pitch: lerp(4, 17, e), roll: lerp(-3, 5, e) + .7 * Math.sin(1.1 * t), jaw: .14 + .1 * e, half: -1, black, warm: .25 * e, rim, neckBase: Q(.5, -1.0), past: o.past }), eyes = [h.at.eyeR, h.at.eyeL].map(([a, b]) => eyeBall(a, b, .053 * k * .97, .063 * k)).join("");
  if (seen <= 0) return { front: eyes, at: { ...h.at, k } };
  const sh = solid([{ d: path([Q(.1, -1.2), Q(.4, -1.42), Q(.72, -1.4), Q(1.0, -1.2), Q(1.16, -.85), Q(1.2, -.4), Q(1.32, .2), Q(1.42, .9), Q(1.5, 2.4), Q(1.08, 2.4), Q(1.04, .95), Q(.86, .4), Q(.62, .0), Q(.3, -.3), Q(.05, -.7)]), f: C.f, in: fill([Q(.2, -.7), Q(.6, -.62), Q(.85, -.3), Q(1.04, .2), Q(1.16, 1), Q(1.24, 2.5), Q(.3, 2.5), Q(0, -.3)], C.d) + fill([Q(.42, -1.34), Q(.7, -1.31), Q(.92, -1.12), Q(1.04, -.86), Q(.94, -.9), Q(.78, -1.1), Q(.58, -1.2)], C.l) + line([Q(.46, -1.2), Q(.74, -.98), Q(.8, -.7), Q(.72, -.42)], W * .8) + line([Q(.62, -1.1), Q(.9, -.8), Q(1.0, -.4)], W * .5, C.dd) + [0, 1, 2].map((i) => line([Q(.4 + i * .1, -.62 + i * .12), Q(.6 + i * .1, -.46 + i * .14), Q(.72 + i * .1, -.2 + i * .16)], W * .7, i % 2 ? E.ink : C.dd)).join("") }], { w: W, rim, rx: .35, ry: -.6, rw: .4 });
  const nk = neck(Q(.52, -1.02), h.at.neckTop, k, { dark, bow: .12, wa: .33, wb: .2, t, rim, hair: 1.1, knobs: 5 }), rag = solid([sling(Q(.66, -.72), Q(1.14, -.5), .06, .5, k, { seed: 6, t, dark: dark * .7 }), strip(Q(.9, -.6), 1.0, .2, k, { seed: 12, t, dark: dark * .7 })], { w: W * .7 });
  return { front: `<g opacity="${(Math.round(seen * 100) / 100)}">${sh}${rag}${nk}${h.back}${h.front}</g>` + eyes, at: { ...h.at, k } };
}
