// One drop, one coin (Toyol): EVERY FOOT OF THE FILM (B1, 23 Dec 2026). Always a leg up to the cloth. Truth: key-i1 (held), key-I4 (own), key-i7 (last picture).
// ============================== USAGE ==============================
//   import { foot, drop } from "./ty-feet.mjs";      TY.resetIds(); TY.mood(..) first in every frame
//   foot(view, { who: "mom" | "adi", x, y (middle of the foot, heel to big toe), len (px heel to big toe), from: [x, y] (where the leg goes in under the cloth; the leg runs 0.12 len on under it: draw the blanket AFTER),
//        rot (deg clockwise, added to the pose), state 0..2 (Mama's skin), dots 0..5 (red dots, big toe first; 2.4 = the third one at 40 %), drop 0..1 (THE DROP on the big toe; it hides the dot there), tremble 0..1 (0.5), dropFall 0..1 (it lets go and falls 0.9 len),
//        curl 0..1 (toes curl), spread 0..1, t, seed, rim: { side, col, a } (one thin light on the leg's and foot's upper edge), glow 0..1 (lamp gold from below), owner "mom" | "adi" })
//     -> { svg (all), leg, foot, marks (dots + drop: draw them again last when a hand lies over the foot), at: { bigToe (where the drop holds on, on the pad), drop (its middle), toes: [5], heel, ankle, sole (middle of the sole: a hand under it), instep, legEnd, dir (deg, foot -> leg) } }
//   Which way: the leg runs to the side where `from` is; toes point up and away from it. So `from` right of x = Mama's foot of frame 0, `from` left of x = the mirror picture (Adi in the last picture).
//   views  held      BED frame 0, 9, 11: foot("held", { ...F(TP.VIEWS.BED.footMom0) })  with F = (a) => ({ x: a.x, y: a.y, len: a.len, from: a.from }) (exported as `spot`)
//          heldLast  34: spot(TP.VIEWS.BED.footMomLast) / footAdiLast + who "adi". The same drawing on purpose (it must look like frame 0), a little more upright.
//          front     FOOT 7b, 14: very big, the sole and five toes turned to us, ankle and leg behind to the right. Good: { x: 500, y: 1010, len: 690, from: [1040, 1010] } = SPOTS.front; five dots stand free in one arc.
//          own       TENT 21, 22: BOTH his feet as he sees them. { x: 540 (middle between them), y: 1395 (the two big toes), w: 620, who: "adi" } = SPOTS.own; curl [left, right] or one number; dots / drop are for his right big toe (screen right);
//                    hem: true (default) draws the check sarong at the bottom. at.toes = 10 points in the order IT taps them: little toe -> big toe, his right foot (screen right), then his left (screen left) little -> big. at.bigToeL, at.bigToeR.
//          out       EDGE 30: comes out from under the cloth. out 0 (hidden) .. 1 (all of it), edge: [[x, y], [x, y]] = the blanket's edge as a line, the foot shows only on the far side of it from `from`, with a shadow under the cloth. SPOTS.out
//                    out and edge work for held, heldLast, front and side too (11: her foot slides back under the blanket: out 1 -> 0; the hand pulls it out again: 0 -> 1, the ankle first).
//          side      SIDE 5, 19: straight from the side, heel on the bed, toes up. SPOTS.side. The leg runs to `from`.
//   drop(x, y, r, { t, tremble, a }) = the bead alone (x, y = the point it hangs from).     Weight: 17 KB a foot, own 36 KB.
// Pure functions of (t, numbers).
import * as TY from "../../legend-toy-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { path, sample } from "./kun-hands.mjs";
import { mamaSkin, fillP, line, inkP, stroke, brush, blob, clipped, R1, sm } from "./ty-mama-head.mjs";
const { M, E, lerp, clamp, hash, mix, uid } = TY, D = Math.PI / 180;
export const spot = (a, o = {}) => ({ x: a.x, y: a.y, len: a.len, from: a.from, ...o });
export const SPOTS = { front: { x: 500, y: 1010, len: 690, from: [1040, 1010] }, own: { x: 540, y: 1395, w: 620, who: "adi" }, out: { x: 430, y: 1200, len: 330, from: [170, 1060], who: "adi" }, side: { x: 800, y: 1110, len: 140, from: [600, 1160] } };
const adiSkin = () => ({ f: M.skin, s: M.skinS, l: M.skinL, blush: M.blush });
const LWF = (len) => clamp(len * .019, 3.6, 8.6);

// ---------- the drawings (len = 1, heel to big toe, toes up, the leg to the RIGHT, the sole to the left); [x, y, 1] = a cut corner
const V = {
  held: { rot: -17, ankle: [.215, .27], w0: .148,
    body: [[-.158, -.27], [-.196, -.185], [-.19, -.09], [-.142, .02], [-.108, .14], [-.122, .27], [-.142, .39], [-.105, .478], [-.01, .508], [.095, .47], [.17, .392]],   // big toe's root, ball, arch, heel, back of the heel
    top: [[.262, -.135], [.272, -.05], [.274, .03], [.29, .09]],                                          // little toe's root down the instep to the shin
    toes: [[-.072, -.235, -.088, -.425, .098], [.05, -.24, .052, -.385, .06], [.123, -.2, .134, -.332, .055], [.186, -.155, .203, -.27, .051], [.236, -.1, .258, -.198, .048]],
    edge: [[.236, -.1], [.2, .02], [.15, .12], [.105, .24], [.1, .36], [.06, .47]],                        // where the sole turns into the side of the foot
    ball: [[-.09, -.15, .09, .085], [.12, -.075, .085, .06]], heel: [-.02, .39, .085, .085], arch: [[-.115, .03], [-.04, .1], [-.02, .22], [-.05, .3]], bone: [[.2, .2], [.235, .245], [.225, .3]] },
  front: { rot: -7, ankle: [.2, .2], w0: .152,
    body: [[-.208, -.262], [-.24, -.175], [-.232, -.08], [-.178, .035], [-.138, .15], [-.142, .27], [-.158, .385], [-.115, .474], [-.012, .503], [.098, .468], [.16, .378]],
    top: [[.288, -.165], [.297, -.08], [.272, .02], [.262, .08]],
    toes: [[-.116, -.235, -.132, -.4, .104], [.017, -.255, .022, -.41, .065], [.104, -.225, .12, -.362, .06], [.18, -.18, .204, -.302, .056], [.243, -.125, .272, -.23, .052]],
    edge: [[.272, -.12], [.246, 0], [.19, .12], [.142, .24], [.13, .36], [.08, .47]],
    ball: [[-.12, -.135, .1, .095], [.135, -.06, .1, .07]], heel: [-.012, .378, .1, .092], arch: [[-.145, .06], [-.05, .12], [-.02, .22], [-.045, .3]], bone: [[.206, .15], [.236, .19], [.226, .24]] },
  side: { rot: 0, ankle: [.235, .24], w0: .15,
    body: [[-.09, -.33], [-.158, -.255], [-.142, -.15], [-.085, -.02], [-.07, .12], [-.112, .28], [-.128, .4], [-.085, .478], [.03, .503], [.135, .45], [.195, .37]],
    top: [[.05, -.29], [.085, -.18], [.135, -.05], [.21, .05]],
    toes: [[-.045, -.27, -.03, -.435, .075], [.01, -.25, .03, -.385, .056], [.035, -.22, .07, -.34, .052], [.055, -.18, .1, -.29, .048], [.07, -.14, .125, -.24, .044]],
    edge: null, ball: [[-.09, -.2, .055, .07]], heel: [-.05, .4, .06, .07], arch: [[-.06, .0], [-.01, .06], [.0, .15], [-.03, .22]], bone: [[.17, .19], [.21, .23], [.2, .285]] },
};

// THE DROP: a clinging drop. (x, y) = where it holds on to the skin; it hangs down from there on the pad: a thin smeared root, all the weight in its lower end, one tiny glint, the lamp red in its lower edge. fall 0..1 = the root tears off and it draws in to a free drop
export function drop(x, y, r, o = {}) {
  const t = o.t ?? 0, tr = o.tremble ?? .5, a = o.a ?? 1, fl = clamp((o.fall ?? 0) * 3), q = 1 + .03 * tr * Math.sin(t * 23), sw = .07 * tr * Math.sin(t * 17 + 1) * r, P = (u, v) => [x + u * r / q + sw * clamp(v / 2.2) ** 2, y + v * r * q], Z = (A, B) => A.map(([u, v], i) => P(lerp(u, B[i][0], fl), lerp(v, B[i][1], fl)));
  const L = Z([[.03, -.2], [.2, -.08], [.22, .24], [.4, .66], [.76, 1.14], [.95, 1.66], [.8, 2.12], [.36, 2.4], [-.14, 2.42], [-.64, 2.22], [-.9, 1.74], [-.78, 1.18], [-.42, .7], [-.23, .28], [-.24, .0], [-.12, -.14]], [[0, .2], [.12, .4], [.28, .7], [.5, 1], [.74, 1.32], [.86, 1.7], [.72, 2.1], [.34, 2.34], [-.12, 2.36], [-.56, 2.18], [-.84, 1.76], [-.78, 1.34], [-.52, 1], [-.3, .72], [-.14, .42], [-.06, .24]]);
  const d = path(L), lw = clamp(r * .1, 1.6, 4.2), deep = mix(E.bloodD, E.ink, .12), wet = mix(E.blood, E.bloodD, .52);
  let s = fl < 1 ? fillP(path([P(-.62, -.2), P(-.1, -.36), P(.5, -.24), P(.46, .2), P(.66, .7), P(1.12, 1.3), P(1.2, 1.9), P(.8, 2.5), P(0, 2.74), P(-.84, 2.5), P(-1.16, 1.86), P(-1.0, 1.2), P(-.62, .66), P(-.52, .2)]), E.bloodD, .3 * (1 - fl)) : "";     // the skin round it is dark and wet
  s += fillP(d, deep) + clipped(d, fillP(path([P(-.2, .5), P(.12, .3), P(.3, .9), P(.72, 1.5), P(.74, 2.1), P(.1, 2.3), P(-.56, 2.1), P(-.66, 1.6), P(-.4, 1.1)]), wet)
    + stroke([P(-.7, 1.9), P(-.42, 2.2), P(.08, 2.32), P(.54, 2.14), P(.78, 1.74)], r * .24, mix(E.blood, E.rim, .4)));
  s += line(d, lw, mix(E.bloodD, E.ink, .6)) + fillP(path([P(-.5, 1.36), P(-.36, 1.12), P(-.24, 1.14), P(-.3, 1.36), P(-.42, 1.54)]), mix(E.bloodL, E.glint, .7));
  return a < 1 ? `<g opacity="${R1(a * 10) / 10}">${s}</g>` : s;
}
// one dot = the mark of one night: a small dried prick with an uneven edge, no ink ring, no shine, and a thin crooked trail that ran down the pad and dried (len = its length in px)
const dot = (x, y, r, a, seed, len = r * 3) => { const q = sm(0, 1, a); if (q <= 0) return ""; const R = r * q, h = (n) => hash(seed * 5.3 + n * 1.7) - .5, dry = mix(E.bloodD, "#3a0c0c", .3), l = len * sm(.3, 1, a) * (.86 + .5 * (h(1) + .5)), Q = (v, i) => [x + (h(i + 10) * .9 + (i % 2 ? .3 : -.24)) * R * (v > 0 ? 1 : 0), y + R * .5 + l * v];
  const T = [Q(0, 0), Q(.24, 1), Q(.5, 2), Q(.76, 3), Q(1, 4)];
  return fillP(path(blob(x, y + R * .1, R * 1.4, R * 1.3, seed, .16, 11)), dry, .2) + brush(T, [R * .74, R * .42, R * .5, R * .3, R * .4], dry, .75) + fillP(path(blob(x, y, R, R * .94, seed * 1.7 + 2, .15, 12)), dry) + fillP(path(blob(x - R * .1, y - R * .06, R * .56, R * .46, seed + 4, .22, 9)), mix(dry, E.blood, .3)); };

function one(view, st) {
  const v = V[view], who = st.who ?? "mom", adi = who === "adi", len = st.len, from = st.from, m = from[0] >= st.x ? 1 : -1, SK = adi ? adiSkin() : mamaSkin(st.state ?? 0), lw = LWF(len), li = Math.max(1.7, lw * .5), t = st.t ?? 0, curl = clamp(st.curl ?? 0), spread = clamp(st.spread ?? 0), big = len > 420;
  const rot = (v.rot + (st.rot ?? 0) * m) * D, c = Math.cos(rot), s = Math.sin(rot), W = ([x, y, q]) => { const p = [st.x + (x * c - y * s) * len * m, st.y + (x * s + y * c) * len]; if (q) p.push(1); return p; };
  const sole = mix(mix(SK.f, SK.l, .55), SK.blush, .13), fat = adi ? 1.13 : 1, short = adi ? .02 : 0;
  // ---- the leg: ankle -> cloth, its width follows the real distance from the ankle, so a leg that is pulled out shows more of its calf ----
  const A = W(v.ankle), L = Math.hypot(from[0] - A[0], from[1] - A[1]), d = [(from[0] - A[0]) / L, (from[1] - A[1]) / L], up = [d[1] * m, -d[0] * m], end = L / len + .12, slim = (adi ? .94 : 1) * (1 - .1 * clamp((st.state ?? 0) - 1));
  const wt = (q) => (v.w0 * .92 + .045 * sm(.15, .9, q) - .012 * sm(1, 1.5, q)) * slim, wb = (q) => (v.w0 * .86 + (adi ? .085 : .115) * sm(.12, .95, q) - .03 * sm(1.1, 1.7, q)) * slim, at = (q, h) => [A[0] + (d[0] * q + up[0] * h) * len, A[1] + (d[1] * q + up[1] * h) * len];
  const Q = [.3, .55, .85, 1.2, 1.6].filter((q) => q < end - .1).concat(end), topL = Q.map((q) => at(q, wt(q))), botL = Q.map((q) => at(q, -wb(q)));
  const top = v.top.map(W), body = v.body.map(W);
  const outer = [...body, ...botL], inner = [...top, ...topL], web = v.toes.map(([bx, by, tx, ty]) => W([lerp(bx, tx, .4), lerp(by, ty, .4)])), all = path([[...body[0], 1], ...body.slice(1), ...botL.slice(0, -1), [...botL.at(-1), 1], [...topL.at(-1), 1], ...topL.slice(0, -1).reverse(), ...top.slice(1).reverse(), [...top[0], 1], ...web.slice().reverse().map((p) => [...p, 1])]);
  // ---- toes ----
  const tips = [], toeArt = v.toes.map(([bx, by, tx, ty, r], i) => {
    const z = i ? 1 : .8, cu = curl * z, sp = spread * [-.03, .0, .012, .028, .045][i], wig = .004 * Math.sin(t * 1.1 + i * .8 + (st.seed ?? 3)), R = r * (i ? fat : 1 + (fat - 1) * .6), T = [tx - (view === "side" ? .1 : .035) * cu + sp + wig, ty + short * (i ? 1 : .6) + (i ? .1 : .075) * cu], dx = T[0] - bx, dy = T[1] - by, l = Math.hypot(dx, dy) || 1, e = [dx / l, dy / l], n = [-e[1], e[0]], K = (a, b) => W([bx + e[0] * a * l + n[0] * b * R, by + e[1] * a * l + n[1] * b * R]), X = (a, b) => W([T[0] + e[0] * a * R + n[0] * b * R, T[1] + e[1] * a * R + n[1] * b * R]);
    const bk = i ? .2 : .12, P = [K(bk, -.84), K(lerp(bk, 1, .3), -.8), X(-.5, -.97), X(.12, -1.02), X(.72, -.7), X(1, 0), X(.74, .68), X(.12, 1.0), X(-.5, .95), K(lerp(bk, 1, .3), .8), K(bk, .84)], dd = path(P, false) + "Z";
    const cq = clamp(cu * 2.2), mv2 = (p, q) => [lerp(p[0], q[0], cq), lerp(p[1], q[1], cq)];      // a curled toe is short: its line ends where the pad ends
    tips[i] = { pad: X(.06, 0), top: X(1, 0), r: R * len, X };
    let g = fillP(dd, view === "side" ? SK.f : sole) + clipped(dd, fillP(path([X(-1.5, .1), X(-.3, .5), X(.45, .66), X(1.3, .3), X(1.3, 1.6), X(-1.5, 1.6)]), mix(sole, SK.s, .55), .62) + fillP(path([X(-3, -1.2), X(-1, -1.2), X(-.72, 0), X(-1, 1.2), X(-3, 1.2)]), SK.s, .34) + (cu > .05 ? stroke([X(-.35, -.7), X(-.1, 0), X(-.35, .7)], .02 * len * cu, mix(SK.s, E.ink, .25), .8) : ""));
    g += fillP(path([X(-.3, -.5), X(.2, -.62), X(.6, -.3), X(.3, .02), X(-.2, .0)]), mix(sole, "#ffffff", .22), .75);
    return g + inkP(path(i ? [mv2(P[2], X(.05, -1)), ...P.slice(3, 8), mv2(P[8], X(.05, 1)), mv2(K(adi ? .44 : .3, .82), X(-.06, .97)), ...(adi || cu > .02 ? [] : [P[10]])] : P, false), lw * (i ? .86 : .95));
  });
  // ---- the foot: skin, the paler sole, its pads, the shade ----
  const lit = SK.f; let ins = ""; const pts = (Z) => Z.map(W);
  if (v.edge) { const ed = pts(v.edge); ins += fillP(path([[...body[0], 1], ...body.slice(1, 9), ...ed.slice().reverse(), W([.1, -.33]), W([-.1, -.36])]), sole); ins += stroke(ed, .016 * len, SK.s, .55); }
  const shadeLow = [...body.slice(6), ...botL], push = shadeLow.map((p, i) => { const u = clamp(i / 5), h = (.028 + .075 * u) * len; return i < 5 ? [p[0] + (.05 + .02 * i) * len * m * .7, p[1] - .055 * len] : [p[0] + up[0] * h, p[1] + up[1] * h]; });
  ins += fillP(path([...shadeLow, ...push.reverse()].map((p) => p)), SK.s, .72);
  for (const [x, y, rx, ry] of v.ball) ins += fillP(path(blob(0, 0, rx, ry, x * 90 + 7, .07, 10).map(([a, b]) => W([x + a, y + b]))), mix(sole, SK.blush, .4), .55);
  { const [x, y, rx, ry] = v.heel; ins += fillP(path(blob(0, 0, rx, ry, 11, .06, 10).map(([a, b]) => W([x + a, y + b]))), mix(sole, SK.blush, .42), .5); }
  ins += stroke(pts(v.arch), .02 * len, SK.s, .75);
  ins += fillP(path([...top.slice(0, 3), ...topL, ...topL.map((p, i) => [p[0] - up[0] * (.05 + .01 * i) * len, p[1] - up[1] * (.05 + .01 * i) * len]).reverse(), ...top.slice(0, 3).map((p) => [p[0] - .03 * len * m, p[1] + .02 * len]).reverse()]), SK.l, .6);      // light on the shin
  if (st.glow) ins += fillP(path([...shadeLow, ...shadeLow.map((p, i) => [p[0] - (i < 5 ? -.018 : 0) * len * m, p[1] - .022 * len]).reverse()]), E.rim, .75 * st.glow);
  if (st.rim) ins += stroke([...top, ...topL], Math.max(6, .03 * len), st.rim.col ?? E.moonRim, st.rim.a ?? .9);
  let fold = stroke(pts(v.bone), .013 * len, mix(SK.s, E.ink, .3)) + stroke([[v.bone[0][0] - .03, v.bone[0][1] + .05], [v.bone[0][0] - .012, v.bone[0][1] + .1]].map(W), .01 * len, mix(SK.s, E.ink, .2), .8);
  if (big) { const L0 = mix(sole, '#ffffff', .3); fold += stroke([[-.2, -.2], [-.212, -.13], [-.19, -.07]].map(W), .022 * len, L0, .7) + stroke([[-.1, .4], [-.06, .45], [0, .468]].map(W), .02 * len, L0, .55) + [[.02, -.1, .03], [.05, .02, -.02], [.0, .16, .02], [.07, .3, .01], [-.09, -.02, .02]].map(([a, b, c], i) => stroke([[a, b], [a + .03, b + c * .5], [a + .065, b + c]].map(W), .009 * len, i % 2 ? SK.s : mix(sole, SK.blush, .5), .5)).join(""); }
  if (big) fold += stroke([[-.14, -.06], [-.06, -.035], [.02, -.045]].map(W), .008 * len, SK.s, .9) + stroke([[-.06, .47], [0, .485], [.05, .47]].map(W), .007 * len, SK.s, .9);
  if (adi) { const p = at(.62, .06), q = (a, b) => [p[0] + (d[0] * a + up[0] * b) * len, p[1] + (d[1] * a + up[1] * b) * len], sc = mix(SK.s, E.ink, .22); fold += stroke([q(-.09, .05), q(0, .01), q(.1, -.05)], .015 * len, sc) + stroke([q(-.05, -.0), q(.03, -.035), q(.09, -.075)], .011 * len, sc); }     // the scratch on his shin
  const legShape = fillP(all, lit) + clipped(all, ins), ink = inkP(path(outer, false), lw) + inkP(path(inner, false), lw);
  const root = view === "side" ? "" : stroke(sample(v.toes.map(([bx, by], i) => W([bx + (i ? -.01 : -.03), by + (i ? .05 : .075)])).concat([W([v.toes[4][0] + .03, v.toes[4][1] + .02])]), 3), .012 * len, mix(SK.s, E.ink, .08), .7);     // the crease under the toes
  const toes = [4, 3, 2, 1, 0].map((i) => toeArt[i]).join("");
  // ---- dots and the drop ----
  const n = st.dots ?? 0, dr = clamp(st.drop ?? 0), T0 = tips[0], sit = view === "side" ? T0.X(.3, -.4) : T0.X(.34, -.02), rD = .062 * len * (view === "side" ? .85 : 1) * (adi ? .97 : 1);
  let marks = ""; for (let i = 0; i < 5; i++) { if (i === 0 && dr > .02) continue; const a = clamp(n - i); if (a > 0) { const T = tips[i], p = view === "side" ? T.X(.45, -.35) : T.X(.15, -.04); marks += dot(p[0], p[1], Math.max(2.6, T.r * (i ? .26 : .225)), a, i * 3 + 1, T.r * (view === "side" ? .8 : i ? 1 : .9)); } }
  const fall = st.dropFall ?? 0; if (dr > .02) marks += drop(sit[0], sit[1] + .9 * len * fall * fall, rD * sm(0, 1, dr) ** .6, { t, fall, tremble: (st.tremble ?? .5) * (fall ? 0 : 1) });
  const AT = { bigToe: sit, drop: [sit[0], sit[1] + rD * 1.5], toes: tips.map((q) => q.X(.22, -.06)), heel: W([-.02, .48]), ankle: A, sole: W([-.12, .1]), instep: top[2], legEnd: from, dir: Math.atan2(d[1], d[0]) / D };
  if (st.log !== false) logLeg({ owner: `${st.owner ?? who}.${st.leg ?? "R"}`, fig: st.owner ?? who, hip: from, knee: from, ankle: A, heel: AT.heel, toe: T0.top, k: 1, headH: len, fwd: [-m, 0], fore: .5, edge: true });
  return { leg: "", foot: legShape + fold + ink + toes + root, marks, at: AT };
}

// ---------- his own two feet (key-I4): typed for the foot at screen right, big toe = [0, 0]
const OWN = { toes: [[-13, 78, 0, 10, 46, 45], [42, 100, 60, 8, 25.5, 28], [83, 118, 104, 38, 23, 26], [114, 138, 138, 74, 21, 24], [138, 158, 160, 118, 18.5, 21]],
  L: [[-55, 66], [-70, 125], [-72, 180], [-64, 238], [-62, 296], [-76, 350], [-95, 398], [-93, 430], [-78, 466], [-50, 492], [-32, 520], [-24, 580], [-20, 720]], R: [[166, 128], [152, 172], [145, 212], [122, 290], [102, 366], [106, 398], [138, 452], [186, 520], [232, 600], [262, 720]] };
function own(st) {
  const x = st.x ?? 540, y = st.y ?? 1395, w = st.w ?? 620, z = w / 620 * 1.13, zy = z * .93, SK = adiSkin(), t = st.t ?? 0, lw = LWF(w * .75), cur = (i) => clamp(Array.isArray(st.curl) ? st.curl[i] : st.curl ?? 0), off = 103 * w / 620;
  const half = (m) => {
    const W = ([a, b, q]) => { const p = [x + m * (off + a * z), y - 26 * zy + b * zy]; if (q) p.push(1); return p; }, cu = cur(m < 0 ? 0 : 1), tips = [], sh = (P, dx, dy = 0) => P.map((p) => [p[0] + dx * m, p[1] + dy]);
    const toes = OWN.toes.map(([bx, by, tx, ty, r, ry], i) => {
      const c = cu * (i ? 1 : .7), Tx = tx + Math.sin(t * 1.3 + i) * .8, Ty = ty + 34 * c, X = (a, b) => W([Tx + b * r, Ty - a * ry * (1 - .12 * c)]), B = (a, b) => W([lerp(Tx, bx, a) + b * r, lerp(Ty, by, a)]);
      const P = [B(1.35, -.98), B(.55, -.9), X(-.2, -1), X(.5, -.86), X(.96, -.36), X(1, .22), X(.62, .8), X(-.1, 1), B(.55, .92), B(1.35, 1)], d = path(P, false) + "Z"; tips[i] = { top: X(1, 0), pad: X(.3, 0), r: r * z, X };
      let g = fillP(d, SK.f) + clipped(d, fillP(path([X(1.2, .5), X(.3, .52), B(.6, .42), B(1.4, .5), B(1.4, 1.6), X(1.2, 1.6)]), SK.s, .55) + stroke([X(.62, -.66), X(-.2, -.72), B(.6, -.62)], r * .26 * z, SK.l, .75));
      g += inkP(path(P, false), lw * (i ? .85 : .95));
      const nw = .56, n0 = lerp(.72, .98, c), nn = [X(n0, -nw * .8), X(n0 + .1, 0), X(n0, nw * .8), X(.1 + .3 * c, nw), X(-.06 + .34 * c, 0), X(.1 + .3 * c, -nw)], nd = path(nn);      // one quiet nail
      g += fillP(nd, mix(SK.l, "#ffffff", .22), .9) + line(nd, Math.max(1.8, lw * .34), mix(SK.s, E.ink, .3));
      const k1 = B(.52, -.4), k2 = B(.5, .0), k3 = B(.52, .4); return g + stroke([k1, k2, k3], 3.2 * z, SK.s, .8);
    });
    const L = OWN.L.map(W), R = OWN.R.map(W), all = path([[...L[0], 1], ...L.slice(1, -1), [...L.at(-1), 1], [...R.at(-1), 1], ...R.slice(1, -1).reverse(), [...R[0], 1]]);
    let ins = fillP(path([...R, ...sh(R, -34 * z, 4).reverse()]), SK.s, .6) + fillP(path([W([-40, 500]), W([-10, 455]), W([24, 470]), W([48, 560]), W([60, 740]), W([-60, 740])]), SK.s, .5) + fillP(path([...L.slice(0, 9), ...sh(L.slice(0, 9), 17 * z).reverse()]), SK.l, .8);
    for (const [a, b, r, q] of [[20, 190, 16, 34], [60, 300, 14, 40]]) ins += fillP(path(blob(0, 0, r, q, a, .1, 8).map(([u, v]) => W([a + u, b + v]))), SK.blush, .14);
    ins += [[34, 150, 26, 250], [76, 160, 58, 262], [108, 176, 84, 268]].map(([a, b, c, d]) => stroke([W([a, b]), W([(a + c) / 2 + 2, (b + d) / 2]), W([c, d])], 7 * z, SK.s, .38)).join("");
    const bone = stroke([[-58, 388], [-40, 408], [-46, 440], [-58, 462]].map(W), 6.5 * z, mix(SK.s, E.ink, .35)) + (m > 0 ? stroke([[96, 520], [124, 545], [146, 580]].map(W), 6 * z, mix(SK.s, E.ink, .22)) + stroke([[112, 516], [134, 536]].map(W), 4.6 * z, mix(SK.s, E.ink, .22)) : "");
    return { svg: [4, 3, 2, 1, 0].map((i) => toes[i]).join("") + fillP(all, SK.f) + clipped(all, ins + (st.rim ? stroke(m * (st.rim.side ?? 1) > 0 ? R : L, 11, st.rim.col ?? E.moonRim, st.rim.a ?? .9) : "")) + bone + inkP(path(L, false), lw) + inkP(path(R, false), lw), tips, W, L, R };
  };
  const a = half(-1), b = half(1); let marks = ""; const dr = clamp(st.drop ?? 0), T0 = b.tips[0], sit = T0.X(.98, 0); for (let i = 0; i < 5; i++) { if (!i && dr > .02) continue; const T = b.tips[i]; marks += dot(...T.X(.95, -.1), T.r * .24, clamp((st.dots ?? 0) - i), i + 1, T.r * .7); } if (dr > .02) marks += drop(sit[0], sit[1], 21 * w / 620 * sm(0, 1, dr) ** .6, { t, tremble: st.tremble });
  return { leg: "", foot: a.svg + b.svg + (st.hem === false ? "" : hem(x, y + 452 * zy, w, t, lw)), marks, at: { bigToe: sit, drop: [sit[0], sit[1] + 30], bigToeL: a.tips[0].top, bigToeR: b.tips[0].top, toes: [...[4, 3, 2, 1, 0].map((i) => b.tips[i].top), ...[4, 3, 2, 1, 0].map((i) => a.tips[i].top)], heel: b.W([-90, 420]), ankle: b.W([10, 450]), sole: b.W([0, 300]), instep: b.W([30, 260]), legEnd: b.W([120, 720]), dir: 90 } };
}
// the hem of his check sarong over both shins
function hem(x, y, w, t, lw) {
  const z = w / 620, id = uid("k"), b = Math.sin(t * 1.7) * 3, H = [[-420, 34], [-300, 6], [-205, -14 + b], [-110, 2], [-40, 30], [0, 44 + b], [44, 30], [120, 2], [215, -14 - b], [310, 6], [420, 34]].map(([a, c]) => [x + a * z, y + c * z]), d = path([...H, [x + 470 * z, y + 420 * z, 1], [x - 470 * z, y + 420 * z, 1]]);
  const pat = `<pattern id="${id}" width="${R1(92 * z)}" height="${R1(84 * z)}" patternUnits="userSpaceOnUse" patternTransform="translate(${R1(x)} ${R1(y)}) rotate(-3)"><rect width="100%" height="100%" fill="${M.check}"/><path d="M0 ${R1(20 * z)}H${R1(92 * z)}M${R1(24 * z)} 0V${R1(84 * z)}" stroke="${M.checkD}" stroke-width="${R1(24 * z)}" opacity=".8"/><path d="M0 ${R1(58 * z)}H${R1(92 * z)}M${R1(66 * z)} 0V${R1(84 * z)}" stroke="${M.checkR}" stroke-width="${R1(7 * z)}"/></pattern>`;
  return pat + fillP(d, `url(#${id})`) + clipped(d, stroke(H.map(([a, c]) => [a, c + 26 * z]), 8 * z, M.checkD, .9) + [-210, 0, 205].map((a, i) => fillP(path([[x + (a - 14) * z, y + 20 * z], [x + (a + 26) * z, y + 10 * z], [x + (a + 60 - i * 24) * z, y + 420 * z], [x + (a - 60 - i * 10) * z, y + 420 * z]]), M.checkD, .4)).join("")) + inkP(path(H, false), lw);
}

export function foot(view, st = {}) {
  if (view === "own") { const r = own(st); return { ...r, svg: r.foot + r.marks }; }
  const base = view === "heldLast" || view === "out" ? "held" : view; if (!V[base]) throw new Error(`ty-feet: no view "${view}" (have held, heldLast, front, own, out, side)`);
  let q = { ...(SPOTS[view] ?? {}), ...st }; if (view === "heldLast") q = { ...q, rot: (st.rot ?? 0) + 5 };
  if (view !== "out" && st.out === undefined && !st.edge) { const r = one(base, q); return { ...r, svg: r.foot + r.marks }; }
  // from under the cloth: the whole leg slides along its own direction, nothing is cut but by the cloth's edge
  const u = clamp(st.out ?? 1), dx = q.from[0] - q.x, dy = q.from[1] - q.y, l = Math.hypot(dx, dy) || 1, s = (1 - u) * q.len * 1.25, o = [dx / l * s, dy / l * s]; q = { ...q, x: q.x + o[0], y: q.y + o[1], from: [q.from[0] + o[0], q.from[1] + o[1]] };
  const r = one(base, q); if (!q.edge) return { ...r, svg: r.foot + r.marks };
  const [a, b] = q.edge, ex = b[0] - a[0], ey = b[1] - a[1], el = Math.hypot(ex, ey) || 1, n = [-ey / el, ex / el], f = st.from ?? SPOTS[view]?.from ?? SPOTS.out.from, sg = (f[0] - a[0]) * n[0] + (f[1] - a[1]) * n[1] > 0 ? -1 : 1, far = 3000, P = (p, k, h) => [p[0] + ex / el * k + n[0] * sg * h, p[1] + ey / el * k + n[1] * sg * h];
  const cd = `M${[P(a, -far, 0), P(b, far, 0), P(b, far, far), P(a, -far, far)].map((p) => p.map(R1).join(" ")).join("L")}Z`, sh = r.foot + stroke([P(a, -40, 6), P(a, el / 2, 10), P(b, 40, 6)], .09 * q.len, E.ink, .3);
  return { ...r, foot: clipped(cd, sh), marks: clipped(cd, r.marks), svg: clipped(cd, sh + r.marks) };
}
