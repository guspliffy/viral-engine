// Come tomorrow (Nale Ba): THE WITCH. Designed and coded by W1 (Opus), 23 Dec 2026. Truth: design/ref/witch-big-v1.jpg, witch-sheet-v1.jpg, key-i1-v3 (read), key-i7-v2 (kneelHug).
// ============================== USAGE ==============================
//   import { witch, witchHead, finger, bangles, splitMask, dragged, POSES } from "./folklore/cast/nale-ba-witch.mjs";    NB.resetIds() + NB.mood(..) first in every frame. Pure functions of numbers.
//
//   const w = witch(pose, st)  -> { back, front, handsUnder, hands, at }      draw w.back, (what stands inside her arms), w.front, w.handsUnder, held thing, w.hands
//   st: x, y = HEAD CENTRE, k = px per hh (NP.VIEWS[..].people.witch) | tip: [x, y] = where THE FINGER's tip lies (exact; hand, wrist, elbow are solved back from it) | t, seed, breath 0..1 (chest), lean deg (body about the head), light 1 | -1 (lit SCREEN side of the face)
//       + EVERY witchHead option (each pose has its own yaw / pitch / roll / hood; yours replace it; `points` { on, size, look }) + fing { ang (deg, 0 = points right, -90 up), bend, dust 0..1, drops 0..1, len hh }
//       trail: [dx, dy] px = where her head was 8 frames ago minus where it is now (hair, veil, hem hang back by it; [0, 0] = still)     flip: true mirrors the whole pose (she faces left; tip stays in SCREEN px)
//   at (screen px): face, mouth, forehead, hole1, hole2, chin, crown, tip, wristR, wristL, hump, shoulder, elbowR, hem, head { x, y, k }
//   POSES (NP view, k) ............ what is where
//     read      CUT 250            bent over from the left, face sideways, finger from below. down 0..1 = the head sinks and leans on the wood (14: also x, y)
//     lean2     WORDS 400          head, shoulder, arm from the upper left; roll -65; finger from below
//     ear       EAR 600            head + shoulders very big. tip optional: without it no hand is in the picture (5: raise = tip from below the frame)
//     fold      FRONT 170          u 0..1: from `read` at the door, joint by joint backwards up over the roof edge. edge = y of the eaves (640), ridge = y above which things BEHIND the roof show (edge - 70). u 1 = gone. Reversible
//     walk      LANE 120           u = steps (1 = one step), seen steeply from above, bent double, feet planted, the finger trails at tip (left out = her side wall). headTo = yaw
//     side      SPLIT 560          only the head from the left, mouth at the wood
//     roof      EVE 150            u 0..1: lies over the ridge; hump and hanging head lean forward. at.hump
//     drag      DRAG 440           u 0..1 = how hard the body is pulled the other way; slip = the kind face slides off; tip moves. up 0..1 = backwards up the wall, out of the picture
//     window    BED 170            hand + finger on the bars, one point behind (points.on). x, y = the point; CLIP it to the window opening
//     asMom     HUG 210            26: upright, stoops, hood deep; left hand at grip: [x, y] (the umbrella's handle), right arm open. open 0..1
//     kneelHug  HUG 330            27: back = her body, kneeling | girl | front = head, near arm | hands = the hand on the girl's back. on: [x, y] the palm; hand 0..1 = it comes round; unroll 0..1 = the finger up to tip
//     edge      WORDS              28: only hand + finger round a door's edge. x = the edge (screen), y = the hand; side 1 = she stands right of it; u 0..1 = it slips away behind
//   witchHead(o) -> { back, front, at }     o = x, y, k, yaw (+ screen right, 0 front, 90 profile, 180 behind), pitch (+ down), roll (+ clockwise), kind 0..1 (the cloth pulled tight from the chin up; .45 = mother's mouth under the skull's sockets),
//       suck 0..1 (cloth drawn into the mouth), mouth 0..1.3 (skull), talk 0..1.2 + smile 0..1 + round 0..1 (kind), slip 0..1 (the kind face slides off), hood 0..1 (1 = its shadow swallows the eyes), dark 0..1 (black half), light 1 | -1,
//       points { on 0..1, size, look: [x, y] -1..1 }, drip 0..1, veil hh (cloth falls from the hood's side; veilSide -1 | 1), hair 0..1, trail, t, seed
//   finger({ tip, base, bend, k, drops, dust, t }) -> svg     bangles({ at, ang, r, k, n, seed }) -> { back, front }     splitMask({ ...head options, u }) = the kind face half off the skull, front only
//   dragged(t, [[t0, v], [t1, v1, dur], ...], lag) -> value (number or array) with exact holds: starts at t1, slow then fast then a hard stop after dur s (default .4). lag s: tip 0, wrist .1, body .2, hair .27 (3 / 6 / 8 f)
//   Kind in 14 f: kind = clamp((t - t0) / .467).   Weight: head 60-120 KB, whole figure 120-220, k <= 170 40-80.
//   Gates: owner "witch". .limb-warns.txt lines that are INTENDED: ARM_RATIO / ELBOW_UP / NECK_LONG witch.* (arms and neck far too long by design).
// ===================================================================
import * as NB from "../../legend-nb-look.mjs";
import { logArm, logHand, logLeg } from "../../limbs.mjs";
import { D, sm, f1, l2, rot, path, dense, poly, tl, fillD, strokeD, inkW, tube, form, silkPat, border, drip, water, run, rope, witchHead, finger, bangles, splitMask } from "./nale-ba-witch-head.mjs";
export { witchHead, finger, bangles, splitMask };
const { M, E, clamp, lerp, mix, hash, uid } = NB;
const h2 = (s, i) => hash(s * 13.7 + i * 7.31 + 1.7), jit = (s, i, a) => (h2(s, i) * 2 - 1) * a, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), dir = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D;
const lp = (A, B, u) => A.map((p, i) => l2(p, B[i], u));

export function dragged(t, keys, lag = 0) {
  let v = keys[0][1]; for (let i = 1; i < keys.length; i++) { const [t0, b, d = .4] = keys[i], u = clamp((t - lag - t0) / d); if (u <= 0) break; const e = u >= 1 ? 1 : u < .7 ? .62 * (u / .7) ** 2.2 : .62 + .38 * (1 - (1 - (u - .7) / .3) ** 2); v = Array.isArray(b) ? b.map((q, j) => lerp(v[j], q, e)) : lerp(v, b, e); } return v;
}

// ================================================================ parts. c = { k, w, t, seed, pat, small, rim }
const skinForm = (c, P, side, o = {}) => form(P, { fill: M.wskin, w: c.w, rim: c.rim, rimW: .035 * c.k, thr: .25, ...o });
function ik(S, W, a, b, bend) { const d0 = dist(S, W), g = d0 > (a + b) * .985 ? d0 / ((a + b) * .985) : 1; a *= g; b *= g; const d = Math.max(d0, Math.abs(a - b) + 1), q = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)) / D, an = dir(S, W) + q * bend, e = rot([a, 0], an); return [S[0] + e[0], S[1] + e[1]]; }
// one long wet arm in one outline: shoulder S, elbow EL, wrist W
function arm(c, S, EL, W, o = {}) {
  const k = c.k, z = o.size ?? 1, up = dist(S, EL), lo = dist(EL, W), sE = up / (up + lo), a1 = l2(EL, S, .1), a2 = l2(EL, W, .1), U = tube([S, l2(S, EL, .5), a1, a2, l2(EL, W, .45), W], [.125, .115, .098, .104, .1, .078, .062].map((v) => v * k * z), { m: 6 }), P = U.poly(0, 1, 16), sd = o.shade ?? 1;
  const vn = []; if (!c.small) for (let i = 0; i < 4; i++) { const s = .2 + .2 * i + jit(c.seed, i, .03), v = jit(c.seed + 2, i, .4); vn.push(tl(U.line(s, v, s + .12, v + jit(c.seed + 3, i, .5), 5, .15), .014 * k)); if (i % 2) vn.push(tl(U.line(s + .06, v + .1, s + .12, v - .45, 4), .01 * k)); }
  const shd = path([...Array.from({ length: 8 }, (_, i) => U.at(i / 7, sd * (.18 + .22 * Math.sin(i * 1.7)))), ...Array.from({ length: 8 }, (_, i) => U.at(1 - i / 7, sd * 1.4))]);
  const lt = [tl(U.line(.06, -sd * .5, .4, -sd * .45, 5), .02 * k), tl(U.line(.6, -sd * .5, .9, -sd * .4, 5), .02 * k), tl(U.line(sE - .03, -sd * .1, sE + .05, -sd * .15, 4, .3), .025 * k)].join("");
  const bone = tl(U.line(sE - .06, sd * .55, sE + .05, sd * .4, 5, -.4), .014 * k) + tl(U.line(.62, .1 * sd, .95, .25 * sd, 5), .01 * k);
  let s = skinForm(c, P, 1, { in: [[shd, M.wskinS], [lt, M.wskinL, .85], [vn.join(""), M.wvein], [bone, mix(M.wskinS, E.ink, .5)], ...(c.small ? [] : [[run(U.at(.5, 0), .2 * k, .014 * k, c.seed), M.dripL, .55], [run(U.at(.75, -.2), .16 * k, .012 * k, c.seed + 1), M.dripL, .55]])] });
  let wd = ""; const low = sd > 0 === (EL[0] < W[0]) ? 1 : 1; for (let i = 0; i < (c.small ? 1 : 3); i++) { const q = U.at(sE + (i - 1) * .06, 1), r = U.at(sE + (i - 1) * .06, -1), p = q[1] > r[1] ? q : r; wd += drip(p[0], p[1] - .01 * k, (.16 + .14 * h2(c.seed + 9, i)) * k, .014 * k, c.t, c.seed + 30 + i); }
  return { svg: s + water(wd, k), U, sE };
}
// the short tight sleeve of the blouse on the upper arm, with its gold hem
function sleeve(c, S, EL, o = {}) {
  const k = c.k, len = o.len ?? .62, IN = o.from ?? [S[0] + (o.in ?? 0) * k, S[1] - .2 * k], U = tube([IN, l2(l2(IN, S, .6), l2(S, EL, .12), .35), l2(S, EL, .4), l2(S, EL, len)], [.075, .2, .195, .168, .178].map((v) => v * k * (o.size ?? 1)), { m: 5 }), P = U.poly(0, 1, 8), sd = o.shade ?? 1, f = [], g = [];
  P[8][2] = P[9][2] = 1; const top = U.at(-.03, 0); P.splice(0, 1, U.at(.0, -.6)); P.splice(P.length - 1, 1, U.at(0, .6), top);
  for (let i = 0; i < (c.small ? 3 : 8); i++) { const s = .1 + .72 * h2(c.seed + 41, i), v = jit(c.seed + 42, i, .8); (i % 2 ? f : g).push(tl(U.line(s, v, s + .1 + .12 * h2(c.seed, i), v + jit(c.seed + 43, i, .9), 4, .2), (.012 + .014 * h2(c.seed + 44, i)) * k)); }
  const shd = path([...Array.from({ length: 6 }, (_, i) => U.at(.12 + i / 5 * .9, sd * (.95 - .75 * Math.min(1, i / 2) + .2 * Math.sin(i * 2.1)))), U.at(1.05, 1.5 * sd), U.at(.1, 1.5 * sd)]), side = (v) => path(Array.from({ length: 6 }, (_, i) => U.at((v > 0 === (sd > 0) ? .3 : .42) + i / 5 * (v > 0 === (sd > 0) ? .7 : .58), v)), false);
  return form(P, { fill: o.fill ?? M.silk, pat: c.pat, w: c.w, ink: o.seam ? 1 : 0, rim: null, in: [[shd, M.silkD], [f.join(""), M.silkDD], [g.join(""), M.silkL, .85], ...(c.small ? [] : [[run(U.at(.35, -.3 * sd), .2 * k, .016 * k, c.seed + 3), M.dripL, .45]])], extra: border(U.line(1, 1, 1, -1, 5), U.line(1 - .13 * k / U.L, 1, 1 - .13 * k / U.L, -1, 5), k, { seed: c.seed + 5 }) })
    + (o.seam ? "" : strokeD(side(1) + side(-1), E.ink, c.w) + fillD(tl(U.line(.16, -.95, .42, -.98, 4), c.w * 1.1) + tl(U.line(.05, .95, .3, .98, 4), c.w * 1.1) + tl(U.line(.1, .3, .34, .75, 4, -.1), .02 * k) + tl(U.line(.1, -.35, .3, -.7, 4, .1), .018 * k), E.ink));
}
// a wet mitten. frame: wrist at 0, knuckles at .4 along `ang`; side 1 = lobes and thumb curl clockwise. pose: point | hang | grip | flat
const HAND = {
  point: { P: [[-.06, -.075], [.1, -.095], [.26, -.115], [.4, -.105], [.45, -.05], [.44, .02], [.475, .09], [.45, .2], [.39, .235], [.35, .18], [.345, .25], [.27, .265], [.235, .19], [.215, .235], [.15, .235], [.13, .15], [.04, .1], [-.06, .075]], nick: [[[.39, .06], [.375, .12], [.35, .18]], [[.27, .07], [.255, .13], [.235, .19]]], th: [[.05, .05], [.16, .13], [.29, .15], [.4, .13]], tw: [.05, .055, .05, .036], kn: [.42, -.045] },
  hang: { P: [[-.06, -.07], [.1, -.1], [.28, -.11], [.42, -.09], [.6, -.06], [.66, -.02], [.6, .03], [.68, .05], [.65, .1], [.56, .1], [.58, .15], [.51, .175], [.4, .14], [.26, .12], [.1, .1], [-.06, .07]], nick: [[[.44, -.02], [.52, .01], [.6, .03]], [[.42, .05], [.5, .08], [.56, .1]]], th: [[.08, .06], [.2, .14], [.33, .18], [.44, .18]], tw: [.05, .052, .048, .034], kn: [.4, -.06] },
  grip: { P: [[-.06, -.075], [.1, -.1], [.27, -.12], [.38, -.1], [.42, -.02], [.4, .09], [.37, .14], [.31, .12], [.3, .17], [.23, .17], [.21, .12], [.18, .16], [.12, .13], [.06, .09], [-.06, .075]], nick: [[[.33, 0], [.33, .06], [.31, .12]], [[.23, .02], [.225, .07], [.21, .12]]], th: [[.06, .03], [.15, .09], [.26, .08], [.34, .02]], tw: [.05, .054, .05, .036], kn: [.38, -.04] },
  flat: { P: [[-.06, -.07], [.1, -.1], [.28, -.125], [.42, -.13], [.6, -.12], [.65, -.075], [.6, -.035], [.68, -.02], [.7, .03], [.62, .055], [.63, .1], [.56, .135], [.44, .13], [.26, .125], [.1, .1], [-.06, .07]], nick: [[[.44, -.04], [.52, -.04], [.6, -.035]], [[.44, .045], [.53, .05], [.62, .055]]], th: [[.06, -.04], [.16, -.14], [.28, -.21], [.39, -.24]], tw: [.05, .055, .05, .036], kn: [.42, -.09] } };
function hand(c, W, ang, pose, side, o = {}) {
  const H = HAND[pose], k = c.k * (o.size ?? 1), X = (p) => { const r = rot([p[0] * k, p[1] * k * side], ang); return [W[0] + r[0], W[1] + r[1]]; }, P = H.P.map(X), TH = tube(H.th.map(X), H.tw.map((v) => v * k), { m: 5 }), tp = [...TH.poly(0, 1, 6)], cap = X([H.th[3][0] + .035, H.th[3][1]]); tp.splice(7, 0, cap);
  const sh = path([[.02, .03], [.2, .04], [.38, .02], [.5, .06], [.7, .3], [.2, .4], [-.1, .2]].map(X)), lt = tl([[.04, -.045], [.18, -.065], [.33, -.07]].map(X), .02 * k), nk = H.nick.map((q) => tl(q.map(X), .012 * k)).join("");
  const s = skinForm(c, P, 1, { in: [[sh, M.wskinS], [lt, M.wskinL, .9], [nk, E.ink]] }) + (o.noThumb ? "" : skinForm(c, tp, 1, { in: [[tl(TH.line(.1, side * .5, .95, side * .5, 4), .03 * k), M.wskinS]] }));
  return { svg: s, knuckle: X(H.kn), X };
}
// arm + bangles + hand + THE FINGER, solved back from the tip. o: { S, tip, ang (finger), hang (hand deg, left out = halfway to the forearm), len, bend (elbow side), up, lo, side, sleeve }
function fingerArm(c, o) {
  const k = c.k, L = (o.len ?? 1.08) * k, fa = o.ang ?? 0, b = rot([L, 0], fa), kn = [o.tip[0] - b[0], o.tip[1] - b[1]], ha = o.hang ?? fa - 14 * (o.side ?? 1), kv = rot([HAND.point.kn[0] * k, HAND.point.kn[1] * k * (o.side ?? 1)], ha), W = [kn[0] - kv[0], kn[1] - kv[1]];
  const up = (o.up ?? 1.25) * k, lo = (o.lo ?? 1.3) * k, EL = o.EL ?? ik(o.S, W, up, lo, o.bend ?? 1), A = arm(c, o.S, EL, W, { shade: o.shade ?? 1, size: o.size }), H = hand(c, W, ha, "point", o.side ?? 1, { size: 1 });
  const ba = dir(EL, W), sl = clamp(.24 + .1 * Math.sin(ba * D) * -1, .12, .4), bp = l2(W, EL, sl * k / dist(W, EL) + .02), B = bangles({ at: bp, ang: ba, r: .075 * k, k, n: c.small ? 4 : 7, seed: c.seed + 11, spread: c.small ? 1.5 : 1 });
  const F = finger({ tip: o.tip, base: H.knuckle, k, bend: o.fbend ?? (o.side ?? 1), drops: o.drops ?? .8, dust: o.dust ?? 0, t: c.t, seed: c.seed });
  logArm({ owner: "witch.R", shoulder: o.S, elbow: EL, wrist: W, k: 1, headH: k, headW: .9 * k, handLen: .5 * k, edge: !!o.edge }); logHand({ owner: "witch.R", wrist: W, tip: o.tip, grip: H.knuckle, pose: "point", headH: k, big: true, ...(o.touch ? { touch: o.touch } : {}) });
  return { under: "", arm: B.back + A.svg, over: B.front + H.svg + F, W, EL, kn: H.knuckle, A };
}
// the left arm: a plain hand
function plainArm(c, S, W, o = {}) {
  const k = c.k, EL = o.EL ?? ik(S, W, (o.up ?? 1.2) * k, (o.lo ?? 1.2) * k, o.bend ?? 1), A = arm(c, S, EL, W, { shade: o.shade ?? 1, size: o.size }), ba = dir(EL, W), H = hand(c, W, o.hang ?? ba, o.pose ?? "hang", o.side ?? 1, { noThumb: o.noThumb }), bp = l2(W, EL, (o.slide ?? .26) * k / dist(W, EL)), B = bangles({ at: bp, ang: ba, r: .075 * k, k, n: c.small ? 4 : 6, seed: c.seed + 17, spread: c.small ? 1.5 : 1 });
  logArm({ owner: "witch.L", shoulder: S, elbow: EL, wrist: W, k: 1, headH: k, headW: .9 * k, handLen: .5 * k, edge: !!o.edge }); logHand({ owner: "witch.L", wrist: W, tip: H.X([.6, 0]), grip: H.X([.3, .05]), pose: o.pose ?? "hang", headH: k, big: true });
  return { arm: B.back + A.svg + B.front, hand: H.svg, W, EL };
}
// dead marigolds on a string along P
function garland(c, P, r = .1) {
  const k = c.k, id = uid("m"), R = r * k, Q = dense(P, false, 8), S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + dist(Q[i], Q[i - 1])); const L = S[S.length - 1], n = Math.max(2, Math.round(L / (R * 1.62)));
  const rg = (q, m, j, cl = true) => { let d = ""; const pt = (i) => { const a = i / m * 6.283 + j, x = R * q * (1 + jit(c.seed + 61, i % m + m, .06)); return [Math.cos(a) * x, Math.sin(a) * x]; }; for (let i = 0; i < m; i++) { const a = pt(i), b = pt(i + 1), an = (i + .5) / m * 6.283 + j, o1 = R * q * 1.42 * (1 - .9 / m); d += (i ? "" : `M${f1(a[0])} ${f1(a[1])}`) + `Q${f1(Math.cos(an) * o1)} ${f1(Math.sin(an) * o1)} ${f1(b[0])} ${f1(b[1])}`; } return d + (cl ? "Z" : ""); };
  let s = `<defs><g id="${id}"><path d="${rg(.88, 11, 0)}" fill="${M.marig}" stroke="${E.ink}" stroke-width="${f1(c.w * .75)}"/>${fillD(tl([[R * .75, -R * .35], [R * .62, R * .45], [-R * .1, R * .8], [-R * .65, R * .5]], R * .5), M.marigD, .85)}${c.small ? strokeD(rg(.5, 7, .3), M.marigD, c.w * .5) : strokeD(rg(.66, 10, .3) + rg(.44, 8, .1) + rg(.2, 5, .5), mix(M.marigD, E.ink, .4), c.w * .38) + strokeD(rg(.72, 10, .28), mix(M.marig, M.bordL, .5), c.w * .28, .7)}</g></defs>`; let j = 0;
  for (let i = 0; i < n; i++) { const q = (i + .5) / n * L; while (S[j + 1] < q) j++; const p = l2(Q[j], Q[j + 1], (q - S[j]) / ((S[j + 1] - S[j]) || 1)); s += `<use href="#${id}" transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${Math.round(360 * h2(c.seed + 63, i))}) scale(${f1(10 * (.86 + .22 * h2(c.seed + 64, i))) / 10})"/>`; } return s;
}
// her bent back: a tube from the neck over the hump to the waist, in wet silk with the spine under it. dorsal side = v -1 (o.dors = 1: v +1)
function backTube(c, C, W, o = {}) {
  const k = c.k, T0 = tube(C, W.map((v) => v * k), { m: 8 }), dv = o.dors ?? -1, BL = o.belly ? tube(o.belly, [1, 1], { m: 6 }) : null, U = !BL ? T0 : (() => { const at = (s, v) => { const a = T0.at(s, dv), q = (1 - v * dv) / 2, m = T0.at(s, 0), b = BL.at(clamp(s), 0), u = q * 2; return q < .5 ? l2(a, l2(m, l2(a, b, .5), .5), u) : l2(l2(m, l2(a, b, .5), .5), b, u - 1); }; return { ...T0, at, line: (s0, v0, s1, v1, m = 5, bow = 0) => Array.from({ length: m }, (_, i) => { const u = i / (m - 1); return at(lerp(s0, s1, u), lerp(v0, v1, u) + bow * Math.sin(u * Math.PI)); }) }; })(), nb = o.bumps ?? 11, A = [], B = [], s0 = o.b0 ?? .1, s1 = o.b1 ?? .72; for (let i = 0; i <= 14; i++) B.push(U.at(i / 14, -dv)); 
  // the dorsal outline carries the vertebrae
  const caps = [], caps2 = [], n = nb * 4; for (let i = 0; i <= n; i++) { const s = i / n, q = (s - s0) / (s1 - s0), on = q > 0 && q < 1 ? Math.sin(q * Math.PI) ** .5 : 0, b = on * Math.max(0, Math.sin(q * nb * Math.PI) ** 2) ** .8; A.push(U.at(s, dv * (1 + .085 * b * (k * .5 / U.wd(s))))); }
  const P = [...A, ...B.reverse()], f = [], g = [], fk = [], bm = [], bl = [], ribs = [];
  for (let i = 0; i < nb; i++) { const s = s0 + (i + .5) / nb * (s1 - s0), ny = U.at(s, dv)[1] < U.at(s, 0)[1] - .1 * k ? 1 : .35, dd = .32 / nb; caps.push(tl([U.at(s - dd, dv * 1.0), U.at(s, dv * .97), U.at(s + dd, dv * .99)], .05 * k * ny)); caps2.push(tl([U.at(s - dd * .6, dv * 1.02), U.at(s, dv * 1.01), U.at(s + dd * .6, dv * 1.01)], .03 * k * ny)); }
  for (let i = 0; i < nb; i++) { const s = s0 + (i + .5) / nb * (s1 - s0), z = .5 + .5 * Math.sin((i + .5) / nb * Math.PI), h = .1 * z; bm.push(tl([U.at(s + .018, dv * 1.0), U.at(s + .03, dv * (.9 - h)), U.at(s + .012, dv * (.8 - h * 1.6))], .03 * k * z, .02 * k)); bl.push(tl([U.at(s - .014, dv * .97), U.at(s - .006, dv * (.86 - h)), U.at(s + .004, dv * (.84 - h))], .026 * k * z)); if (!c.small) { ribs.push(tl(U.line(s + .02, dv * (.74 - h), s + .05 + .02 * h2(c.seed, i), dv * (.05 + .3 * h2(c.seed + 1, i)), 5, .06), .022 * k)); } }
  const mid = []; if (!c.small) for (let i = 0; i < 18; i++) { const s = .06 + .84 * h2(c.seed + 171, i), v = -dv * (-.72 + 1.15 * h2(c.seed + 172, i)); mid.push(tl(U.line(s, v, s + .07 + .1 * h2(c.seed + 173, i), v - dv * (.3 + .3 * h2(c.seed + 174, i)), 5, .08), (.035 + .05 * h2(c.seed + 175, i)) * k)); } const nf = c.small ? 10 : 40; for (let i = 0; i < nf; i++) { const s = .03 + .92 * h2(c.seed + 71, i), v = jit(c.seed + 72, i, .85), e = [s + .05 + .13 * h2(c.seed + 73, i), clamp(v - dv * (.35 + .6 * h2(c.seed + 74, i)), -.98, .98)], q = tl(U.line(s, v, e[0], e[1], 5, jit(c.seed, i, .12)), (.012 + .022 * h2(c.seed + 75, i)) * k, .006 * k); (i % 3 === 0 ? g : i % 3 === 1 ? f : fk).push(q); }
  const shd = path([...Array.from({ length: 10 }, (_, i) => U.at(i / 9, -dv * (-.12 + .2 * Math.sin(i * 1.9) + (o.sh ?? 0)))), ...Array.from({ length: 10 }, (_, i) => U.at(1 - i / 9, -dv * 1.4))]), shd2 = path([...Array.from({ length: 8 }, (_, i) => U.at(i / 7, -dv * (.52 + .14 * Math.sin(i * 2.3 + 1)))), ...Array.from({ length: 8 }, (_, i) => U.at(1 - i / 7, -dv * 1.4))]);
  let rn = ""; if (!c.small) for (let i = 0; i < 6; i++) rn += run(U.at(.12 + .7 * h2(c.seed + 77, i), dv * (.2 + .6 * h2(c.seed + 78, i))), (.16 + .2 * h2(c.seed + 79, i)) * k, .02 * k, c.seed + i);
  const svg = form(P, { fill: M.silk, pat: c.pat, w: c.w, rim: c.rim, rimW: .055 * k, thr: .05, Q: P, in: [[shd, M.silkD], [shd2, M.silkDD, .9], [ribs.join("") + mid.filter((_, i) => i % 3).join(""), M.silkD], [mid.filter((_, i) => !(i % 3)).join(""), M.silkL, .45], [f.join(""), M.silkDD], [g.join(""), M.silkL, .85], [fk.join(""), E.ink, .7], [bm.join(""), M.silkDD], [bl.join(""), M.silkL], [caps.join(""), M.rimC, .75], [caps2.join(""), M.rimL], [rn, M.dripL, .42]], extra: o.extra ? o.extra(U) : "" });
  let hr = ""; if (!c.small) for (let i = 0; i < 6; i++) { const p = U.at(.2 + .5 * i / 5, dv * 1.06); hr += `M${f1(p[0])} ${f1(p[1] - .05 * k)}l${f1(jit(c.seed, i, .03) * k)} ${f1(-.05 * k)}`; }
  return { svg: svg + strokeD(hr, M.rimL, c.w * .4, .7), U };
}
// a torn hole in the silk with her grey leg or side behind it
function hole(c, p, rx, ry, a, seed) { const k = c.k, P = Array.from({ length: 13 }, (_, i) => { const an = i / 13 * 6.283, r = (i % 2 ? .82 : 1) * (1 + jit(seed, i, .2)), q = rot([Math.cos(an) * rx * r, Math.sin(an) * ry * r], a); return [p[0] + q[0] * k, p[1] + q[1] * k, i % 4 ? 0 : 1]; }), th = P.filter((_, i) => i % 3 === 0).map((q, i) => tl([q, l2(q, p, .45), [lerp(q[0], p[0], .7), lerp(q[1], p[1], .7) + .05 * k]], .012 * k, .014 * k)).join(""); return form(P, { fill: M.sock, w: c.w * .7, in: [[path([[p[0] - rx * k * .1, p[1] - ry * k * 1.2], [p[0] + rx * k * 1.2, p[1] - ry * k], [p[0] + rx * k * 1.1, p[1] + ry * k * 1.2], [p[0] + rx * k * .1, p[1] + ry * k * 1.1], [p[0] - rx * k * .25, p[1]]]), M.wskinS], [tl([[p[0] + rx * k * .4, p[1] - ry * k], [p[0] + rx * k * .5, p[1] + ry * k]], .06 * k), M.wskin], [th, M.silkD]] }) + fillD(tl(P.slice(6, 11), .02 * k), M.silkL); }
// the skirt: from the waist line A-B down to a torn wet hem. L, R = its two edges top -> bottom (3-5 points)
function skirt(c, L, R, o = {}) {
  const k = c.k, n = L.length - 1, l = dense(L, false, 6), r = dense(R, false, 6), m = l.length - 1, at = (s, v) => { const q = clamp(s) * m, i = Math.min(m - 1, Math.floor(q)), u = q - i, p = l2(l2(l[i], l[i + 1], u), l2(r[i], r[i + 1], u), v), dn = s > 1 ? (s - 1) * dist(l[0], l[m]) : 0; return [p[0], p[1] + dn]; }, sw = o.sway ?? [0, 0], wdt = dist(l[m], r[m]) / k;
  const N = Math.max(6, Math.round(wdt * 9)), hem = []; for (let i = 0; i <= N; i++) { const v = i / N, deep = (h2(c.seed + 81, i) > .66 ? .22 * h2(c.seed + 82, i) : .03) * (o.tear ?? 1), p = at(1, v); hem.push([p[0] + sw[0] * .3, p[1] + (i % 2 ? .02 : -deep) * k + .07 * k * Math.sin(v * 3.14), 1]); }
  const P = [...l.filter((_, i) => i % 3 === 0 && i < m), ...hem, ...r.filter((_, i) => i % 3 === 0 && i < m).reverse()], np = c.small ? 6 : Math.round(wdt * 11), f = [], g = [], h = [], sh = [];
  P[0][2] = 1; P[P.length - 1][2] = 1;
  for (let i = 0; i < np; i++) { const v = (i + .3 + .5 * h2(c.seed + 83, i)) / np, s0 = (i % 3 ? .3 : 0) * h2(c.seed + 84, i) + .02, s1 = .82 + .16 * h2(c.seed + 85, i), W = (.02 + .03 * h2(c.seed + 86, i)) * k, q = tl([0, .25, .5, .75, 1].map((u) => at(lerp(s0, s1, u), clamp(v + .025 * Math.sin(u * 4 + i) + (o.fan ?? 0) * (1 - u) * (.5 - v)))), W, .004 * k, .012 * k); (i % 3 === 0 ? f : i % 3 === 1 ? h : g).push(q); if (i % 3 === 0) { const a = [0, .33, .66, 1].map((u) => at(lerp(s0, 1, u), v)), b = [1, .66, .33].map((u) => at(lerp(s0, 1, u), v + (.55 / np) * u + .01)); sh.push(path([...a, ...b])); } }
  const big = path([...[0, .2, .4, .6, .8, 1.1].map((u) => at(u, (o.lit ?? .55) + .06 * Math.sin(u * 9))), at(1.1, 1.2), at(0, 1.2)]);
  let ex = border(hem.filter((_, i) => i % 2 || i === 0 || i === N).map((p, i, a) => { const v = i / (a.length - 1), q = at(1, v); return [q[0] + sw[0] * .3, q[1] + .035 * k + .07 * k * Math.sin(v * 3.14)]; }), Array.from({ length: 7 }, (_, i) => at(1 - .17 * k / dist(l[0], l[m]), i / 6)).map((p, i) => [p[0], p[1] + .05 * k * Math.sin(i / 6 * 3.14)]), k, { seed: c.seed + 87, max: c.small ? 16 : 40 });
  if (o.wrap) ex += o.wrap(at);
  for (const [s, v, rx, ry, a] of o.holes ?? []) ex += hole(c, at(s, v), rx, ry, a, c.seed + Math.round(s * 100));
  let rn = ""; if (!c.small) for (let i = 0; i < 6; i++) rn += run(at(.1 + .7 * h2(c.seed + 88, i), .1 + .8 * h2(c.seed + 89, i)), (.2 + .25 * h2(c.seed + 90, i)) * k, .022 * k, c.seed + i + 5);
  let s = form(P, { fill: M.silk, pat: c.pat, w: c.w, rim: c.rim, rimW: .04 * k, in: [[big, M.silkD], [sh.join(""), M.silkD], [h.join(""), M.silkDD], [g.join(""), M.silkL, .7], [f.join(""), E.ink, .8]], extra: ex + fillD(rn, M.dripL, .4) }), wd = "";
  for (let i = 1; i < N; i += c.small ? 5 : 3) wd += drip(hem[i][0], hem[i][1], (.12 + .12 * h2(c.seed + 91, i)) * k, .015 * k, c.t, c.seed + 92 + i);
  return { svg: s + water(wd, k), at, hem };
}
// a long grey foot, sole on the ground; p = the heel, fx = 1 toes to the right
function foot(c, p, fx = 1, z = 1, tilt = 0) { const k = c.k * z, X = ([x, y]) => { const r = rot([x * k * fx, y * k], tilt * fx); return [p[0] + r[0], p[1] + r[1]]; }, P = [[-.08, -.3], [-.13, -.1], [-.12, .02, 0], [.05, .045], [.3, .05], [.52, .06], [.61, .035], [.6, -.01], [.52, -.035], [.4, -.07], [.24, -.15], [.12, -.3]].map(X), n = [[[.44, .055], [.47, .02], [.46, -.01]], [[.52, .058], [.54, .03], [.53, 0]]].map((q) => tl(q.map(X), .014 * k)).join(""); return skinForm(c, P, 1, { in: [[path([[-.2, -.02], [.1, -.01], [.4, .015], [.65, .02], [.6, .2], [-.2, .2]].map(X)), M.wskinS], [tl([[.1, -.2], [.24, -.11], [.4, -.05]].map(X), .02 * k), M.wskinL], [n, E.ink]] }); }

// ================================================================ the bent figure, faces right. joints in hh from the head centre
const READ = { N: [-.42, -.82], C: [[-.36, -.72], [-.55, -1.25], [-1.0, -1.42], [-1.36, -.85], [-1.42, .0]], CW: [.29, .45, .6, .56, .42], SN: [-.84, -.42], SF: [-.3, -.72], hipL: [[-1.9, -.12], [-2.0, .6], [-1.95, 1.7], [-2.0, 3.1]], hipR: [[-1.0, .0], [-.76, .75], [-.74, 1.8], [-.6, 3.02]], feet: [[-1.45, 3.36], [-.78, 3.22]], under: 1, gar: [[-.6, -.1], [-.58, .5], [-.42, .95], [-.2, .8], [-.1, .4]], cowl: [[-.6, -.74], [-.64, -.34], [-.5, .06]], cw: [.06, .13, .27, .34, .32] };
const joints = (A, B, u) => { const o = {}; for (const q in A) o[q] = Array.isArray(A[q]) ? (typeof A[q][0] === "number" ? (q === "CW" ? A[q].map((v, i) => lerp(v, B[q][i], u)) : l2(A[q], B[q], u)) : A[q].map((p, i) => l2(p, B[q][i], u))) : lerp(A[q], B[q], u); return o; };
function bent(c, st, J, o = {}) {
  const k = c.k, X = (p) => { const r = rot([p[0] * k, p[1] * k], st.lean ?? 0); return [c.x + r[0] * (o.fx ?? 1), c.y + r[1]]; }, br = 1 + .025 * (st.breath ?? 0);
  const out = { under: "", body: "", over: "" }, at = {};
  if (!o.noLegs) { out.under += J.feet.map((p) => foot(c, X(p))).join(""); const SK = skirt(c, J.hipL.map(X), J.hipR.map(X), { sway: c.trail, holes: o.holes ?? [[.62, .82, .12, .2, 12], [.8, .3, .07, .1, -20], [.45, .35, .05, .07, 30]], lit: .5, wrap: (a) => { const A = [], B = []; for (let i = 0; i < 6; i++) { const u = i / 5; A.push(a(.04 + .5 * u ** 1.3, u)); B.push(a(.04 + .5 * u ** 1.3 + .055, u)); } return fillD(path([...A, a(.75, 1.1), a(.62, .55), a(.3, 0)]), M.silkD, .75) + border(A, B, k, { seed: c.seed + 21 }); } }); out.body += SK.svg; at.hem = SK.at(1, .5); }
  const BT = backTube(c, J.C.map(X), J.CW.map((v, i) => v * (i === 1 || i === 2 ? br : 1)), { dors: o.dors ?? -1, belly: [[J.C[0][0] - .22, J.C[0][1] + .14], [J.SN[0] + .26, J.SN[1] - .06], [J.SN[0] + .2, J.SN[1] + .42], [J.C[4][0] + .43, J.C[4][1] + .04]].map(X), extra: (U) => { const A = U.line(.42, 1, .97, -1, 9, 0), B = U.line(.36, 1, .91, -1, 9, 0); const dv = o.dors ?? -1, a = U.line(.96, dv, .9, -dv, 6, 0), b = U.line(1.0, dv, .97, -dv, 6, 0); return (o.bare === 0 ? "" : hole(c, U.at(.86, -dv * .35), .2, .13, 70, c.seed + 5)) + border(a, b, k, { seed: c.seed + 8 }) + border(U.line(.0, 1, .0, -1, 5), U.line(.055, 1, .055, -1, 5), k, { seed: c.seed + 9 }); } });
  out.body += BT.svg; at.hump = BT.U.at(.42, (o.dors ?? -1));
  // neck and the silk that runs from her back down into the hood
  const n0 = X(J.N), n1 = X([-.16, -.1]), NK = tube([l2(n0, n1, -.3), n0, l2(n0, n1, .5), n1], [.2, .17, .14, .15].map((v) => v * k));
  out.neck = skinForm(c, NK.poly(0, 1, 7), 1, { in: [[path([NK.at(0, .1), NK.at(.5, .2), NK.at(1, 0), NK.at(1, 1.4), NK.at(0, 1.4)]), M.wskinS], [tl(NK.line(.1, -.3, .95, -.2, 4), .03 * k) + tl(NK.line(.1, .5, .95, .3, 4), .02 * k), M.wskinL, .8], [tl(NK.line(.05, .05, .95, .1, 4), .018 * k), M.wvein]] });
  if (J.cowl) { const Q = J.cowl.map(X), CT = tube([l2(Q[0], Q[1], -.25), ...Q, X([-.12, .02])], (J.cw ?? [.34, .36, .4, .42, .36]).map((v) => v * k)), f = [], g = [], ff = []; for (let i = 0; i < (c.small ? 5 : 13); i++) { const v = -.9 + 1.8 * (i + .5) / 13, q = tl(CT.line(.05 + .2 * h2(c.seed, i), v, .98, v * .8 + jit(c.seed, i, .15), 6, .12 * Math.sin(i)), (.016 + .022 * h2(c.seed + 4, i)) * k, .005 * k); (i % 3 === 0 ? g : i % 3 === 1 ? f : ff).push(q); }
    const e = CT.line(.02, -.98, 1, -.98, 7), e2 = CT.line(.02, -.7, 1, -.68, 7), P = CT.poly(0, 1, 9); out.cowl = form(P, { fill: M.silk, pat: c.pat, w: c.w, rim: c.rim, rimW: .04 * k, in: [[path([CT.at(0, .2), CT.at(.4, .05), CT.at(.8, .15), CT.at(1, .1), CT.at(1, 1.5), CT.at(0, 1.5)]), M.silkD], [f.join(""), M.silkDD], [g.join(""), M.silkL, .85], [ff.join(""), E.ink, .75], [run(CT.at(.35, -.4), .22 * k, .02 * k, 3) + run(CT.at(.6, .1), .18 * k, .016 * k, 5), M.dripL, .45]], extra: border(e, e2, k, { seed: c.seed + 9 }) }); }
  out.gar = J.gar ? garland(c, J.gar.map(X)) : ""; at.shoulder = X(J.SN); return { ...out, X, at, U: BT.U };
}
const headOf = (c, st, d) => witchHead({ ...d, ...Object.fromEntries(Object.entries(st).filter(([q, v]) => HEADKEYS.has(q) && v !== undefined)), x: c.x, y: c.y, k: c.k, pat: { id: c.pat }, lod: c.small, rim: c.rim, trail: c.trail, t: c.t, seed: c.seed });
const HEADKEYS = new Set("yaw pitch roll kind suck mouth talk smile round slip hood dark light drip veil veilSide hair points".split(" "));

// ================================================================ THE POSES.  every one: (c, st) -> { back, front, handsUnder, hands, at }
export const POSES = {
  read(c, st) {
    const dn = clamp(st.down ?? 0), B = bent(c, st, READ), H = headOf(c, st, { yaw: 25, pitch: 12 + 8 * dn, roll: 15 - 6 * dn, mouth: 1.1, dark: .45, light: 1, veil: 0 }), tip = st.tip ?? [c.x + .5 * c.k, c.y + 1.56 * c.k], fg = st.fing ?? {};
    const A = fingerArm(c, { S: B.at.shoulder, tip, ang: fg.ang ?? -20, len: fg.len ?? .94, bend: 1, side: 1, dust: fg.dust, drops: fg.drops, fbend: fg.bend });
    return { back: B.under + B.neck + H.back + B.cowl + B.body, front: B.gar + H.front, handsUnder: A.arm + sleeve(c, B.at.shoulder, A.EL), hands: A.over, at: { ...B.at, ...H.at, ...B.at, tip, wristR: A.W, elbowR: A.EL } };
  },
  lean2(c, st) {
    const J = { ...READ, C: [[-.2, -.7], [-.5, -1.3], [-1.05, -1.5], [-1.7, -1.1], [-2.1, -.4]], cowl: [[-.95, -.95], [-.7, -.6], [-.4, -.35]], SN: [-1.02, -.1], gar: [[-.5, .15], [-.55, .7], [-.4, 1.0], [-.22, .8], [-.12, .5]], N: [-.5, -.7] }, B = bent(c, st, J, { noLegs: true }), H = headOf(c, st, { yaw: 24, pitch: 6, roll: -65, mouth: 1 }), tip = st.tip ?? [c.x + .9 * c.k, c.y + 1.8 * c.k], fg = st.fing ?? {};
    const A = fingerArm(c, { S: B.at.shoulder, tip, ang: fg.ang ?? -28, len: fg.len ?? 1.0, bend: 1, side: 1, dust: fg.dust, drops: fg.drops, fbend: fg.bend });
    return { back: B.neck + B.body + H.back, front: B.cowl + B.gar + H.front, handsUnder: A.arm + sleeve(c, B.at.shoulder, A.EL), hands: A.over, at: { ...H.at, ...B.at, tip, wristR: A.W, elbowR: A.EL } };
  },
  ear(c, st) {
    const J = { ...READ, C: [[-.25, -.5], [-.62, -1.0], [-1.15, -1.0], [-1.7, -.3], [-1.9, .6]], CW: [.22, .44, .62, .6, .55], cowl: [[-1.15, -.35], [-.85, .1], [-.5, .3]], SN: [-.75, .75], N: [-.5, -.1], gar: [[-.55, .5], [-.5, 1.0], [-.3, 1.4], [-.05, 1.2], [.05, .7]] }, B = bent(c, st, J, { noLegs: true }), H = headOf(c, st, { yaw: 38, pitch: 4, roll: 12, mouth: 1 }), fg = st.fing ?? {}; let A = null;
    if (st.tip) A = fingerArm(c, { S: [c.x - .3 * c.k, c.y + 2.6 * c.k], tip: st.tip, ang: fg.ang ?? -72, len: fg.len ?? .95, bend: 1, side: 1, dust: fg.dust, drops: fg.drops, fbend: fg.bend, edge: true });
    const S = B.at.shoulder, E1 = [S[0] - .15 * c.k, S[1] + 1.3 * c.k];
    return { back: B.neck + B.body + H.back, front: sleeve(c, S, E1, { len: .9, size: 1.5 }) + B.cowl + B.gar + H.front, handsUnder: A ? A.arm : "", hands: A ? A.over : "", at: { ...H.at, ...B.at, tip: st.tip ?? null, wristR: A?.W ?? null, elbowR: A?.EL ?? null } };
  },
  side(c, st) { const J = { ...READ, C: [[-.3, -.4], [-.7, -.9], [-1.3, -.8], [-1.8, 0], [-1.9, .9]], CW: [.22, .44, .62, .6, .55], cowl: [[-1.05, -.2], [-.8, .2], [-.45, .35]], N: [-.5, 0], SN: [-.75, .8], gar: [[-.5, .6], [-.45, 1.1], [-.25, 1.45], [-.05, 1.2], [0, .7]] }, B = bent(c, st, J, { noLegs: true }), H = headOf(c, st, { yaw: 68, pitch: 2, roll: 8, kind: 1 }), S = B.at.shoulder; return { back: B.neck + B.body + H.back, front: sleeve(c, S, [S[0] - .1 * c.k, S[1] + 1.3 * c.k], { len: .9, size: 1.5 }) + B.cowl + B.gar + H.front, handsUnder: "", hands: "", at: { ...H.at, ...B.at, tip: null } }; },
  fold(c, st) {
    const u = clamp(st.u ?? 0); if (u >= 1) return { back: "", front: "", handsUnder: "", hands: "", at: {} };
    const k = c.k, edge = st.edge ?? 640, ridge = st.ridge ?? edge - 70, hx = c.x, hy = c.y, e = (a, b) => sm(a, b, u), Y = (y) => (y - hy) / k, rf = Y(ridge), eg = Y(edge);
    // every joint has its own time: hump, shoulder, head, hip, knee, hem, the bangle arm last
    const mv = (p, to, a, b, sag = .25) => { const q = e(a, b), m = l2(p, to, q); return [m[0] - Math.sin(q * Math.PI) * sag, m[1]]; }, bulk = e(.5, .8), sink = 1.9 * bulk;
    const C = [mv(READ.C[0], [-1.2, rf - .55], .12, .52), mv(READ.C[1], [-.85, rf - .75], .06, .46), mv(READ.C[2], [-.45, rf - .55], .0, .4), mv(READ.C[3], [-.35, rf + .15], .1, .5), mv(READ.C[4], [-.5, eg + .15], .2, .56)];
    const HC = mv([0, 0], [-1.75, rf - .1], .1, .5, -.35), J = { ...READ, C, N: l2(C[0], HC, .35), SN: mv(READ.SN, [-.95, rf - .15], .1, .48), gar: null, cowl: null };
    const up = (P, a, b) => P.map((p, i) => mv(p, [-.55 + (i ? 0 : 0) + (P === READ.hipL ? -.22 : .22), eg + .1 + .0 * i], a + .13 * i, b + .13 * i, .12)); J.hipL = up(READ.hipL, .2, .56).map((p) => p); J.hipR = up(READ.hipR, .2, .56);
    const ft = e(.42, .74), roll = 15 - 150 * e(.14, .5), cH = { ...c, x: c.x + HC[0] * k, y: c.y + HC[1] * k };
    const B = bent({ ...c }, { ...st, lean: 0 }, J, { noLegs: true, bare: 0 }), H = headOf(cH, st, { yaw: 34, pitch: 12, roll, mouth: 1 });
    const S = [c.x + J.SN[0] * k, c.y + J.SN[1] * k];
    // skirt and feet hang in front until they are pulled over the eaves
    let tail = ""; if (u < .97) { const X = (p) => [c.x + p[0] * k, c.y + p[1] * k], pull = e(.56, .97), sk = skirt(c, J.hipL.map(X), J.hipR.map(X), { sway: c.trail, holes: [[.62, .7, .12, .2, 12]] }); tail = (ft < 1 ? READ.feet.map((p, i) => { const q = mv(p, [-.5 + .15 * i, eg + .9], .4 + .04 * i, .8 + .04 * i, .1); return foot(c, X([q[0], q[1]]), 1, 1, 70 * ft); }).join("") : "") + sk.svg; tail = `<g transform="translate(0 ${f1(-pull * 1.0 * k)})">${tail}</g>`; }
    const id = uid("r"), id2 = uid("r"), clipA = u > .5 ? `clip-path="url(#${id})"` : "", defs = `<clipPath id="${id}"><path d="M-900-900H2100V${f1(ridge)}H-900Z"/></clipPath><clipPath id="${id2}"><path d="M-900 ${f1(edge)}H2100V3000H-900Z"/></clipPath>`;
    const bulkG = bulk < 1 ? `<g ${clipA}><g transform="translate(${f1(-.35 * bulk * k)} ${f1(sink * k)})">${B.neck + B.body + H.back + H.front}</g></g>` : "", tailG = u > .5 ? `<g clip-path="url(#${id2})">${tail}</g>` : tail;
    // hands: the left one goes up to the eaves first and holds; the right one with the finger leaves last
    const gripL = [c.x - 1.0 * k, edge - .02 * k], lu = e(.02, .16), lw = l2([c.x - 1.3 * k, c.y + 1.2 * k], [gripL[0], gripL[1] + .36 * k], lu), LA = plainArm({ ...c, seed: c.seed + 3 }, l2(S, [gripL[0] - .1 * k, edge], sm(.45, .6, u)), lw, { pose: "grip", hang: -90, bend: -1, side: 1 });
    const t0 = st.tip ?? [c.x + .5 * k, c.y + 1.56 * k], t1 = [c.x - .1 * k, edge + 1.15 * k], t2 = [c.x - .45 * k, edge - 1.6 * k], ra = e(.3, .62), rb = e(.8, 1), tip = l2(l2(t0, t1, ra), t2, rb), Sr = l2(S, [c.x - .55 * k, edge - .1 * k], sm(.4, .6, u)), fg = st.fing ?? {}, A = fingerArm(c, { S: Sr, tip, ang: lerp(fg.ang ?? -20, 84, ra), len: fg.len ?? .94, bend: 1, side: 1, drops: 0, EL: u > .5 ? l2(ik(Sr, [tip[0] - .1 * k, tip[1] - 1.4 * k], 1.1 * k, 1.1 * k, 1), [Sr[0], Sr[1]], sm(.6, 1, u)) : undefined });
    const over = u > .62 ? `<g clip-path="url(#${id2})">` : "<g>", lh = u < .7 ? LA.arm + LA.hand : "";
    return { back: defs + (u < .5 ? tailG + bulkG : bulkG + tailG), front: `${u > .5 ? `<g clip-path="url(#${id2})">` : "<g>"}${lh}</g>`, handsUnder: over + A.arm + (u < .5 ? sleeve(c, S, A.EL) : "") + "</g>", hands: over + A.over + "</g>", at: { ...H.at, ...B.at, tip, wristR: A.W, wristL: LA.W, elbowR: A.EL } };
  },
  // seen from above / from the front, bent double: hump behind, head low before it
  walk(c, st) {
    const k = c.k, u = st.u ?? 0, X = (p) => [c.x + p[0] * k, c.y + p[1] * k], S0 = st.stride ?? .8, way = (st.way ?? 90) * D, wx = Math.cos(way), wy = Math.sin(way) * .85, sway = .05 * Math.sin(u * Math.PI);
    const ft = [0, 1].map((i) => { const q = (((u + i) % 2) + 2) % 2, st0 = q < 1, a = st0 ? .5 - q : -.5 + sm(0, 1, q - 1), lift = st0 ? 0 : Math.sin((q - 1) * Math.PI) * .16; return [(i ? .34 : -.34) + a * S0 * wx, 1.3 + a * S0 * wy * 1.0 - lift]; });
    ft.forEach((p, i) => logLeg({ owner: `witch.${i ? "L" : "R"}`, fig: "witch", hip: X([i ? .25 : -.25, -.4]), knee: X([p[0] * 1.1, .45]), ankle: X([p[0], p[1] - .15]), heel: X(p), toe: X([p[0] + .1, p[1] + .3]), k: 1, headH: k, fwd: [0, 0], fore: .5, planted: (((u + i) % 2) + 2) % 2 < 1, pelvis: X([0, -.4]), creature: true }));
    const feet = ft.map((p, i) => { const q = X(p), P = [[-.1, -.42], [-.13, -.1], [-.15, .08], [-.1, .2], [.02, .24], [.13, .18], [.14, .04], [.11, -.12], [.1, -.42]].map(([x, y]) => [q[0] + (i ? x : -x) * k, q[1] + y * k]); return form(P, { fill: M.wskin, w: c.w, in: [[path([[q[0], q[1] - .5 * k], [q[0] + .02 * k, q[1] + .3 * k], [q[0] + .4 * k, q[1] + .3 * k], [q[0] + .4 * k, q[1] - .5 * k]]), M.wskinS]], extra: strokeD(poly([[q[0] - .04 * k, q[1] + .12 * k], [q[0] - .03 * k, q[1] + .2 * k]], false) + poly([[q[0] + .05 * k, q[1] + .11 * k], [q[0] + .05 * k, q[1] + .19 * k]], false), E.ink, c.w * .5) }); }).join("");
    const SK = skirt(c, [[-.5, -1.0], [-.72, -.3], [-.8, .5], [-.86, 1.12]].map(X), [[.5, -1.0], [.72, -.3], [.8, .5], [.86, 1.12]].map(X), { sway: c.trail, holes: [[.75, .7, .1, .14, 10], [.6, .2, .07, .1, -15]] });
    const BT = frontHump(c, X, [sway, -1.05], 1), H = headOf(c, st, { yaw: st.headTo ?? -14, pitch: 20, roll: 6, mouth: .9 }), SH = X([-.52, -.55]), tip = st.tip ?? X([-1.75, .5]), fg = st.fing ?? {}, left = tip[0] < c.x, SR = left ? SH : X([.52, -.55]);
    const A = fingerArm(c, { S: SR, tip, ang: fg.ang ?? (left ? 205 : -25), len: fg.len ?? .95, bend: left ? -1 : 1, side: left ? -1 : 1, up: .95, lo: .95 });
    const LS = X([left ? .52 : -.52, -.55]), LA = plainArm(c, LS, X([(left ? .74 : -.74) + sway, 1.0]), { bend: left ? -1 : 1, side: left ? 1 : -1, hang: 90, up: .8, lo: .85 });
    return { back: feet + SK.svg + LA.arm + LA.hand + sleeve(c, LS, LA.EL) + BT.svg + garland(c, [[-.28, .1], [-.3, .7], [0, 1.0], [.3, .7], [.28, .1]].map(X), .085) + H.back, front: H.front, handsUnder: A.arm + sleeve(c, SR, A.EL), hands: A.over, at: { ...H.at, hump: X([0, -1.75]), tip, wristR: A.W, wristL: LA.W, shoulder: SR, elbowR: A.EL } };
  },
  roof(c, st) {
    const k = c.k, u = clamp(st.u ?? 1), q = sm(0, 1, u), X = (p) => [c.x + p[0] * k, c.y + p[1] * k], hy = lerp(-.95, 0, q), cH = { ...c, x: c.x, y: c.y + hy * k }, fl = st.floor ?? .55;   // floor: hh under her head where the eaves are
    const H = headOf(cH, st, { yaw: st.headTo ?? -16, pitch: lerp(48, 14, q), roll: lerp(-4, 12, q), hood: .72, mouth: .7 });
    const BT = frontHump(c, X, [0, lerp(-.72, -1.05, q)], 1.12), arms = [-1, 1].map((m) => { const S = X([m * .55, lerp(-.42, -.62, q)]), W = X([m * lerp(1.0, .92, q), fl - .12]), A = plainArm({ ...c, seed: c.seed + m }, S, W, { EL: X([m * lerp(1.15, 1.28, q), lerp(-.55, -.72, q)]), hang: 90 - m * 6, pose: "grip", side: m > 0 ? 1 : -1 }); return A.arm + A.hand + sleeve(c, S, A.EL); });
    const body = form([[-.9, fl + .02, 1], [-.95, -.2], [-.6, -.75], [0, -.9], [.6, -.75], [.95, -.2], [.9, fl + .02, 1]].map((p) => [...X(p), p[2] ?? 0]), { fill: M.silkD, pat: c.pat, w: c.w, in: [[path([[-.6, .7], [-.55, 0], [0, -.35], [.6, 0], [.6, .7]].map(X)), M.silkDD]] });
    return { back: body + BT.svg + H.back, front: H.front, handsUnder: arms.join(""), hands: "", at: { ...H.at, hump: X([0, lerp(-1.4, -1.8, q)]), tip: null } };
  },
  drag(c, st) {
    const u = clamp(st.u ?? 1), up = clamp(st.up ?? 0), k = c.k, fg = st.fing ?? {}, dx = -.28 * u * k, e = up * up * (3 - 2 * up), cH = { ...c, x: c.x - .5 * e * k, y: c.y - 4.6 * e * k, trail: [c.trail[0] + .2 * u * k, c.trail[1] + 1.2 * k * Math.sin(up * Math.PI)] };
    const J = { ...READ, C: [[-.2, -.35], [-.62, -.82], [-1.05, -.72], [-1.45, .1], [-1.5, 1.2]], CW: [.21, .44, .6, .58, .55], SN: [-.62, .92], N: [-.45, -.1], cowl: [[-.98, -.35], [-.82, .1], [-.55, .34]], cw: [.2, .3, .36, .38, .3], gar: [[-.6, .5], [-.62, 1.1], [-.35, 1.55], [-.05, 1.25], [.05, .8]] }, cB = { ...cH, x: cH.x + dx, y: cH.y - .12 * u * k };
    const B = bent(cB, { ...st, lean: -7 * u - 30 * e }, J, { noLegs: true }), H = headOf(cH, st, { yaw: 30, pitch: -6 * u, roll: -12 - 6 * u - 40 * e, mouth: 1.25, suck: .5 }), tip = st.tip ?? [c.x + 1.35 * k, c.y + .6 * k], S = B.at.shoulder;
    const A = fingerArm(cH, { S, tip, ang: fg.ang ?? -30, len: fg.len ?? .95, bend: 1, side: 1, dust: fg.dust ?? .6, drops: fg.drops, fbend: fg.bend }), SK = skirt(cB, [[-2.0, .9], [-2.1, 1.8], [-2.1, 3.4]].map((p) => [cB.x + p[0] * k, cB.y + p[1] * k]), [[-.75, 1.1], [-.55, 1.8], [-.5, 3.2 + 1.2 * e]].map((p) => [cB.x + p[0] * k, cB.y + p[1] * k]), { sway: cH.trail });
    return { back: SK.svg + B.neck + B.body + H.back, front: B.cowl + B.gar + H.front, handsUnder: A.arm + sleeve(c, S, A.EL), hands: A.over, at: { ...B.at, ...H.at, hump: B.at.hump, shoulder: S, tip, wristR: A.W, elbowR: A.EL } };
  },
  window(c, st) {
    const k = c.k, tip = st.tip ?? [c.x + .1 * k, c.y + .75 * k], fg = st.fing ?? {}, A = fingerArm(c, { S: [c.x + 1.3 * k, c.y + 3.4 * k], tip, ang: fg.ang ?? -118, len: fg.len ?? .95, bend: -1, side: -1, dust: fg.dust, drops: fg.drops, edge: true }), p = { on: 1, size: 1, look: [0, 0], ...(st.points ?? {}) };
    const hd = [[-.62, 1.6], [-.6, .3], [-.45, -.35], [0, -.62], [.45, -.35], [.62, .3], [.7, 1.6]].map(([x, y]) => [c.x + x * k, c.y + y * k]), r = .024 * k * p.size, px = c.x + p.look[0] * .04 * k, py = c.y + p.look[1] * .04 * k;
    return { back: fillD(path(hd), mix(M.winD, E.ink, .55)) + fillD(tl([[c.x - .46 * k, c.y - .32 * k], [c.x, c.y - .6 * k], [c.x + .44 * k, c.y - .33 * k]], .03 * k), M.rimC, .4), front: p.on > 0 ? `<g opacity="${f1(p.on * 10) / 10}"><circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(r * 1.6)}" fill="${E.pointG}" opacity=".4"/><circle cx="${f1(px)}" cy="${f1(py)}" r="${f1(r)}" fill="${E.point}"/></g>` : "", handsUnder: A.arm, hands: A.over, at: { tip, wristR: A.W, hole1: [px, py] } };
  },
  // ---------------- upright, from the front: she does Mom
  asMom(c, st) {
    const k = c.k, X = (p) => [c.x + p[0] * k, c.y + p[1] * k], op = clamp(st.open ?? 1), grip = st.grip ?? X([.92, 1.12]), F = frontBody(c, X, { sL: [-.66, .84], sR: [.66, .84], waist: 2.15 });
    const SK = skirt(c, [[-.46, 2.0], [-.66, 2.6], [-.72, 3.4], [-.82, 4.25]].map(X), [[.48, 2.0], [.66, 2.6], [.7, 3.4], [.8, 4.2]].map(X), { sway: c.trail, holes: [[.86, .7, .08, .12, 12]], wrap: (a) => border([0, .2, .4, .6, .8, 1].map((v) => a(.05 + .45 * v, v)), [0, .2, .4, .6, .8, 1].map((v) => a(.05 + .45 * v + .05, v)), k, { seed: c.seed + 21 }) }), feet = [[-.3, 4.4], [.32, 4.36]].map((p, i) => foot(c, X(p), i ? 1 : -1, .8)).join("");
    const H = headOf(c, st, { yaw: -12, pitch: 16, roll: -7, kind: 1, hood: 1, points: { on: 0 }, dark: .4, smile: .9 }), LW = [grip[0] - .02 * k, grip[1] + .3 * k], LA = plainArm(c, F.sR, LW, { EL: X([.98, 1.85]), hang: -88, pose: "grip", side: 1, noThumb: false }), rw = X([lerp(-.72, -1.42, op), lerp(2.35, 1.5, op)]), RA = plainArm({ ...c, seed: c.seed + 6 }, F.sL, rw, { EL: X([lerp(-.9, -1.12, op), lerp(1.75, 1.62, op)]), hang: lerp(95, 200, op), pose: "hang", side: 1 });
    // the loose end of the sari hangs over her right wrist: what is under it nobody sees
    const an = lerp(95, 200, op), Z = (a, dy) => { const q = rot([a * k, 0], an); return [rw[0] + q[0], rw[1] + q[1] + dy * k]; }, sash = [Z(-.42, -.1), Z(-.1, -.15), Z(.2, -.16), Z(.46, -.12), [...Z(.5, .3)], [...Z(.44, .74), 1], [...Z(.25, .62), 1], [...Z(.1, .84), 1], [...Z(-.1, .7), 1], [...Z(-.3, .78), 1], Z(-.4, .3)], sf = [-.28, -.12, .02, .14, .27, .38].map((v, i) => tl([Z(v, -.08), Z(v + .02, .25), Z(v - .01, .58 + .06 * (i % 2))], (.02 + .012 * (i % 3)) * k));
    const pallu = form(sash, { fill: M.silk, pat: c.pat, w: c.w, rim: c.rim, rimW: .03 * k, in: [[path([Z(.05, -.3), Z(.0, .3), Z(.06, 1), Z(-.6, 1), Z(-.6, -.3)]), M.silkD], [sf.filter((_, i) => i % 2).join(""), M.silkDD], [sf.filter((_, i) => !(i % 2)).join(""), M.silkL, .8]], extra: border([Z(.46, .6), Z(.25, .5), Z(.1, .66), Z(-.1, .56), Z(-.36, .6)], [Z(.46, .5), Z(.25, .4), Z(.1, .55), Z(-.1, .45), Z(-.36, .5)], k, { seed: 31 }) });
    return { back: feet + SK.svg + F.svg + H.back + sleeve(c, F.sL, RA.EL, { in: .12 }) , front: RA.arm + RA.hand + pallu + sleeve(c, F.sL, RA.EL, { in: .12 }) + F.veil + H.front, handsUnder: LA.arm + sleeve(c, F.sR, LA.EL, { in: -.12 }), hands: LA.hand, at: { ...H.at, tip: null, grip, wristR: rw, wristL: LA.W, hump: X([.2, -.5]), shoulder: F.sL, hem: SK.at(1, .5), feet: X([0, 4.45]) } };
  },
  kneelHug(c, st) {
    const k = c.k, X = (p) => [c.x + p[0] * k, c.y + p[1] * k], F = frontBody(c, X, { sL: [-.56, .92], sR: [.95, .84], waist: 2.0 }), cm = clamp(st.hand ?? 1), un = clamp(st.unroll ?? 1), fg = st.fing ?? {};
    const H = headOf(c, st, { yaw: 16, pitch: 15, roll: 9, kind: 1, hood: 1, points: { on: 0 }, dark: .45, smile: .9 });
    // kneeling: the silk lies over her knees and on the floor
    const L = [[-.55, 1.62], [-.84, 2.3], [-1.14, 3.15], [-.9, 3.78]].map(X), R = [[.95, 1.55], [1.16, 2.3], [1.36, 3.05], [1.06, 3.7]].map(X), SK = skirt(c, L, R, { sway: [0, 0], lit: .62, fan: .5, tear: .35, holes: [[.6, .13, .08, .13, 20], [.55, .9, .08, .12, -25]], wrap: (a) => border([0, .25, .5, .75, 1].map((v) => a(.95 - .8 * v ** 1.4, v * .4)), [0, .25, .5, .75, 1].map((v) => a(.95 - .8 * v ** 1.4 + .06, v * .4 + .02)), k, { seed: 41 }) }), ft = foot(c, X([1.12, 3.42]), 1, .95, -58);
    const LA = arm(c, F.sL, X([-.84, 1.92]), X([.55, 2.34]), { shade: 1 }); logArm({ owner: "witch.L", shoulder: F.sL, elbow: X([-.84, 1.92]), wrist: X([.55, 2.34]), k: 1, headH: k, headW: .9 * k, under: true });
    // the right hand: round the girl, flat on her back; then the ONE finger goes up
    const on = st.on ?? X([.13, 1.84]), W1 = [on[0] + .32 * k, on[1] + .06 * k], W0 = X([1.75, 1.35]), W = l2(W0, W1, sm(0, 1, cm)), EL = l2(X([1.45, 1.75]), X([1.22, 1.9]), cm), ha = lerp(150, 186, cm), A = arm(c, F.sR, EL, W, { shade: 1 }), HN = hand(c, W, ha, "flat", -1), ba = dir(EL, W), bp = l2(W, EL, .3 * k / dist(W, EL)), BG = bangles({ at: bp, ang: ba, r: .075 * k, k, n: 5, seed: c.seed + 11 });
    const tip1 = st.tip ?? [on[0] - .1 * k, on[1] - 1.02 * k], tip = l2([HN.knuckle[0] + (tip1[0] - (on[0] - .1 * k)) , HN.knuckle[1] - .9 * k], tip1, sm(.5, 1, cm)), fin = finger({ tip, base: HN.knuckle, k, bend: -1, unroll: un, drops: fg.drops ?? 1, dust: fg.dust ?? 0, t: c.t, seed: c.seed });
    logArm({ owner: "witch.R", shoulder: F.sR, elbow: EL, wrist: W, k: 1, headH: k, headW: .9 * k, handLen: .6 * k }); logHand({ owner: "witch.R", wrist: W, tip, grip: on, pose: "flat", headH: k, big: true, touch: { id: "asha", at: on } });
    return { back: ft + SK.svg + F.svg + LA.svg + sleeve(c, F.sL, X([-.84, 1.92]), { in: .12 }) + H.back, front: F.veil + H.front, handsUnder: BG.back + A.svg + sleeve(c, F.sR, EL, { in: -.12 }), hands: BG.front + fin + HN.svg, at: { ...H.at, tip, wristR: W, elbowR: EL, hump: X([.6, -.2]), shoulder: F.sR } };
  },
  edge(c, st) {
    const k = c.k, sd = st.side ?? 1, u = clamp(st.u ?? 0), sl = u * u * 1.35 * k * sd, X = (p) => [c.x + p[0] * k * sd + sl, c.y + p[1] * k], fg = st.fing ?? {}, tip0 = st.tip && u <= 0 ? st.tip : X([-.98, .06]), id = uid("e");
    const lobes = [[.2, .3], [.35, .28], [.49, .22]].map(([y, l], i) => { const T = tube([X([.3, y - .03]), X([.05, y - .02]), X([-l * .7, y]), X([-l, y + .02])], [.075, .078, .074, .06].map((v) => v * k)), P = [...T.poly(0, 1, 6)]; P.splice(7, 0, X([-l - .06, y + .02])); return skinForm(c, P, 1, { in: [[path([T.at(0, .1 * -sd), T.at(1, .2 * -sd), T.at(1.1, 1.4 * -sd), T.at(0, 1.4 * -sd)]), M.wskinS]] }); }).join(""), F = finger({ tip: tip0, base: X([.1, 0]), k, bend: sd, drops: fg.drops ?? 1, dust: fg.dust ?? 0, t: c.t, seed: c.seed });
    logHand({ owner: "witch.R", wrist: X([.35, .2]), tip: tip0, grip: X([0, .2]), pose: "hold", headH: k, big: true, cover: "the door's edge" });
    return { back: `<clipPath id="${id}"><path d="${sd > 0 ? `M-900-900H${f1(c.x)}V3000H-900Z` : `M${f1(c.x)}-900H2100V3000H${f1(c.x)}Z`}"/></clipPath>`, front: "", handsUnder: "", hands: u >= 1 ? "" : `<g clip-path="url(#${id})">${lobes}${F}</g>`, at: { tip: tip0, wristR: X([.35, .2]) } };
  },
};
// the hump seen from the front / above: a dome of wet silk with the spine running over it
function frontHump(c, X, p, z = 1) {
  const k = c.k, Y = ([x, y]) => X([p[0] + x * z, p[1] + y * z]), P = [[-.72, .62], [-.8, .2], [-.66, -.3], [-.36, -.62], [0, -.74], [.36, -.62], [.66, -.3], [.8, .2], [.72, .62], [.35, .85], [-.35, .85]].map(Y), f = [], g = [], fk = [];
  for (let i = 0; i < (c.small ? 8 : 18); i++) { const m = i % 2 ? 1 : -1, a = .1 + .8 * h2(c.seed + 51, i), q = tl([[m * .1, -.6 + a * 1.1], [m * (.25 + .2 * a), -.5 + a * 1.1 + .1], [m * (.5 + .2 * h2(c.seed, i)), -.2 + a * .9 + .2]].map(Y), (.014 + .02 * h2(c.seed + 52, i)) * k); (i % 3 === 0 ? g : i % 3 === 1 ? f : fk).push(q); }
  const bm = [], bl = []; for (let i = 0; i < 7; i++) { const y = -.68 + i * .2, w = .11 - .008 * i; bm.push(path([[-w, y + .05], [0, y + .1], [w, y + .05], [w * .7, y + .13], [0, y + .17], [-w * .7, y + .13]].map(Y))); bl.push(path([[-w * .8, y + .03], [0, y - .03], [w * .8, y + .03], [0, y + .07]].map(Y))); }
  return { svg: form(P, { fill: M.silk, pat: c.pat, w: c.w, rim: [0, -1], rimW: .06 * k, thr: .05, in: [[path([[.12, -.9], [.3, -.2], [.2, .3], [.35, 1], [1.2, 1], [1.2, -.9]].map(Y)), M.silkD], [path([[-1, .3], [-.4, .38], [0, .5], [.4, .36], [1, .3], [1, 1], [-1, 1]].map(Y)), M.silkDD, .8], [f.join(""), M.silkDD], [g.join(""), M.silkL], [fk.join(""), E.ink, .7], [bm.join(""), M.silkDD], [bl.join(""), M.silkL], [run(Y([-.4, -.2]), .3 * k, .02 * k, 2) + run(Y([.35, -.1]), .26 * k, .02 * k, 4), M.dripL, .5]] }) };
}
// chest and shoulders from the front, the pallu across, the hood's cloth lying on both shoulders
function frontBody(c, X, o) {
  const k = c.k, [lx, ly] = o.sL, [rx, ry] = o.sR, w = o.waist, sL = X(o.sL), sR = X(o.sR), f = [], g = [], fk = [];
  const nk = skinForm(c, [[-.24, .2], [-.22, .62], [-.42, .86], [0, 1.3], [.42, .86], [.24, .62], [.26, .2]].map(X), 1, { in: [[path([[-.4, .2], [-.4, .62], [0, .74], [.4, .62], [.4, .2]].map(X)), M.wskinS], [tl([[-.12, .62], [-.05, .85], [0, 1.0]].map(X), .035 * k) + tl([[.16, .62], [.08, .85], [.03, 1.0]].map(X), .03 * k), M.wskinL], [tl([[-.3, .86], [-.14, .9], [-.03, 1.0]].map(X), .02 * k) + tl([[.3, .86], [.14, .9], [.04, 1.0]].map(X), .02 * k), mix(M.wskinS, E.ink, .5)]] });
  for (let i = 0; i < (c.small ? 7 : 20); i++) { const u = (i + .5) / 20 * (c.small ? 20 / 7 : 1), q = tl([[lerp(rx * .95, rx * .3, u), lerp(ry - .1, 1.0, u * .4)], [lerp(.4, -.25, u) + .04 * Math.sin(i), lerp(1.0, 1.45, u)], [lerp(.1, lx * .9, u) + .3 * (1 - u), lerp(1.35, 1.9, u) + .35 * (1 - u)]].map(X), (.014 + .024 * h2(c.seed + 53, i)) * k); (i % 3 === 0 ? g : i % 3 === 1 ? f : fk).push(q); }
  const P = [[-.26, .72], [lx * .75, ly - .16], [lx * 1.08, ly + .02], [lx * 1.06, ly + .55], [lx * .86, 1.65], [lx * .72, w], [rx * .62, w], [rx * .8, 1.6], [rx * 1.02, ry + .5], [rx * 1.05, ry + .02], [rx * .75, ry - .17], [.28, .72], [.02, 1.16]].map((p, i) => [...X(p), i === 12 ? 1 : 0]);
  const A = [[rx * .55, ry - .12], [.12, 1.2], [lx * .62, 1.62], [lx * .9, 1.86]].map(X), B = [[rx * .55 + .1, ry - .06], [.2, 1.28], [lx * .58, 1.72], [lx * .88, 1.98]].map(X);
  const body = form(P, { fill: M.silk, pat: c.pat, w: c.w, rim: c.rim, rimW: .035 * k, in: [[path([[.1, 1.1], [.2, 1.6], [.05, 2.0], [.15, 3], [2, 3], [2, .5]].map(X)), M.silkD], [f.join(""), M.silkDD], [g.join(""), M.silkL, .85], [fk.join(""), E.ink, .75], [run(X([-.35, 1.0]), .3 * k, .02 * k, 2) + run(X([.45, 1.0]), .3 * k, .02 * k, 5), M.dripL, .5]], extra: border(A, B, k, { seed: c.seed + 51 }) });
  // the veil's two falls
  const vl = (m, S) => { const [sx, sy] = S, Q = [[m * .3, -.2], [m * .56, .1], [m * .6, .45], [sx * 1.0 + m * .08, sy - .16], [sx * 1.0 + m * .2, sy + .12], [sx + m * .16, sy + .5, 1], [sx - m * .04, sy + .66, 1], [sx - m * .2, sy + .5, 1], [m * .46, sy + .12], [m * .36, .5], [m * .34, .2]].map((p) => [...X(p), p[2] ?? 0]), fo = []; for (let i = 0; i < (c.small ? 3 : 8); i++) { const v = (i + .5) / 8; fo.push(tl([[m * lerp(.36, .52, v), .15], [m * lerp(.42, .58, v), .5], [lerp(m * .5, sx + m * .16, v), sy + .05], [lerp(sx - m * .16, sx + m * .16, v), sy + .52]].map(X), (.014 + .02 * h2(c.seed + 54, i + m)) * k)); }
    const e = [[m * .34, .2], [m * .36, .5], [m * .46, sy + .12], [sx - m * .2, sy + .5]].map(X), e2 = [[m * .42, .18], [m * .44, .46], [m * .55, sy + .08], [sx - m * .1, sy + .46]].map(X);
    return form(Q, { fill: M.silk, pat: c.pat, w: c.w, rim: c.rim, rimW: .035 * k, in: [[path([[m * .3, 0], [m * .45, .4], [m * .55, sy], [sx - m * .02, sy + .8], [m * .1, sy + .8]].map(X)), M.silkD], [fo.filter((_, i) => i % 3 === 0).join(""), M.silkL], [fo.filter((_, i) => i % 3 === 1).join(""), M.silkDD], [fo.filter((_, i) => i % 3 === 2).join(""), E.ink, .7]], extra: border(e, e2, k, { seed: c.seed + 55 + m }) }) + water([0, 1].map((i) => { const p = X([sx + m * (.1 - .18 * i), sy + .56 + .07 * i]); return drip(p[0], p[1], .15 * k, .015 * k, c.t, c.seed + 60 + i + m); }).join(""), k); };
  return { svg: nk + body, veil: vl(-1, o.sL) + vl(1, o.sR), sL, sR };
}
export function witch(pose, st = {}) {
  if (!POSES[pose]) throw new Error(`witch: no pose "${pose}" (have ${Object.keys(POSES).join(", ")})`);
  const k = st.k ?? 250, seed = st.seed ?? 1, small = k < 190, P = silkPat(k, seed), flip = !!st.flip, X = st.x ?? 540, mx = (p) => p ? [1080 - p[0], p[1]] : p;
  const s2 = flip ? { ...st, x: 1080 - X, tip: mx(st.tip), on: mx(st.on), grip: mx(st.grip), light: -(st.light ?? 1), trail: st.trail ? [-st.trail[0], st.trail[1]] : undefined } : st;
  const c = { x: flip ? 1080 - X : X, y: st.y ?? 960, k, t: st.t ?? 0, seed, w: inkW(k), pat: P.id, small, trail: s2.trail ?? [0, 0], rim: st.rim ?? [-.3, -1] }, r = POSES[pose](c, s2), F = (s) => flip && s ? `<g transform="matrix(-1 0 0 1 1080 0)">${s}</g>` : s, at = {};
  for (const [q, v] of Object.entries(r.at)) at[q] = flip && Array.isArray(v) && typeof v[0] === "number" ? mx(v) : v; at.head = { x: X, y: c.y, k }; at.wristL ??= null; at.hump ??= null; at.wristR ??= null;
  return { back: P.defs + F(r.back), front: F(r.front), handsUnder: F(r.handsUnder), hands: F(r.hands), at };
}
