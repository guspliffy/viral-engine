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
  const k = c.k, len = o.len ?? .62, U = tube([o.from ?? l2(S, EL, -.12), S, l2(S, EL, .4), l2(S, EL, len)], [.2, .205, .185, .165, .175].map((v) => v * k * (o.size ?? 1)), { m: 5 }), P = U.poly(0, 1, 8), sd = o.shade ?? 1, f = [], g = [];
  P[8][2] = P[9][2] = 1;
  for (let i = 0; i < (c.small ? 3 : 8); i++) { const s = .1 + .72 * h2(c.seed + 41, i), v = jit(c.seed + 42, i, .8); (i % 2 ? f : g).push(tl(U.line(s, v, s + .1 + .12 * h2(c.seed, i), v + jit(c.seed + 43, i, .9), 4, .2), (.012 + .014 * h2(c.seed + 44, i)) * k)); }
  const shd = path([...Array.from({ length: 6 }, (_, i) => U.at(i / 5, sd * (.1 + .25 * Math.sin(i * 2.1)))), U.at(1.05, 1.5 * sd), U.at(-.05, 1.5 * sd)]);
  return form(P, { fill: o.fill ?? M.silk, pat: c.pat, w: c.w, rim: c.rim, rimW: .035 * k, in: [[shd, M.silkD], [f.join(""), M.silkDD], [g.join(""), M.silkL, .85], ...(c.small ? [] : [[run(U.at(.3, -.3 * sd), .2 * k, .016 * k, c.seed + 3), M.dripL, .45]])], extra: border(U.line(1, 1, 1, -1, 5), U.line(1 - .13 * k / U.L, 1, 1 - .13 * k / U.L, -1, 5), k, { seed: c.seed + 5 }) });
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
  const rg = (q, m, j) => path(Array.from({ length: m * 2 }, (_, i) => { const a = i / (m * 2) * 6.283 + j, x = R * q * (i % 2 ? .82 : 1.06) * (1 + jit(c.seed + 61, i + m, .07)); return [Math.cos(a) * x, Math.sin(a) * x]; }));
  let s = `<defs><g id="${id}"><path d="${rg(1, 8, 0)}" fill="${M.marig}" stroke="${E.ink}" stroke-width="${f1(c.w * .7)}"/>${fillD(path([[R * .2, -R * .9], [R * .5, 0], [-R * .2, R * .5], [-R * .9, R * .3], [-R * .3, R * 1.1], [R, R]]), M.marigD, .8)}${c.small ? "" : strokeD(rg(.66, 7, .3) + rg(.34, 5, .1), mix(M.marigD, E.ink, .35), c.w * .4) + strokeD(rg(.82, 8, .2), mix(M.marig, M.bordL, .4), c.w * .25, .7)}</g></defs>`; let j = 0;
  for (let i = 0; i < n; i++) { const q = (i + .5) / n * L; while (S[j + 1] < q) j++; const p = l2(Q[j], Q[j + 1], (q - S[j]) / ((S[j + 1] - S[j]) || 1)); s += `<use href="#${id}" transform="translate(${f1(p[0])} ${f1(p[1])}) rotate(${Math.round(360 * h2(c.seed + 63, i))}) scale(${f1(10 * (.86 + .22 * h2(c.seed + 64, i))) / 10})"/>`; } return s;
}
// her bent back: a tube from the neck over the hump to the waist, in wet silk with the spine under it. dorsal side = v -1 (o.dors = 1: v +1)
function backTube(c, C, W, o = {}) {
  const k = c.k, U = tube(C, W.map((v) => v * k), { m: 8 }), dv = o.dors ?? -1, nb = o.bumps ?? 11, A = [], B = [], s0 = o.b0 ?? .1, s1 = o.b1 ?? .72; for (let i = 0; i <= 14; i++) B.push(U.at(i / 14, -dv));
  // the dorsal outline carries the vertebrae
  const n = nb * 4; for (let i = 0; i <= n; i++) { const s = i / n, q = (s - s0) / (s1 - s0), on = q > 0 && q < 1 ? Math.sin(q * Math.PI) ** .5 : 0, b = on * Math.max(0, Math.sin(q * nb * Math.PI) ** 2) ** .8; A.push(U.at(s, dv * (1 + .085 * b * (k * .5 / U.wd(s))))); }
  const P = [...A, ...B.reverse()], f = [], g = [], fk = [], bm = [], bl = [], ribs = [];
  for (let i = 0; i < nb; i++) { const s = s0 + (i + .5) / nb * (s1 - s0), z = .5 + .5 * Math.sin((i + .5) / nb * Math.PI), h = .1 * z; bm.push(tl([U.at(s + .018, dv * 1.0), U.at(s + .03, dv * (.9 - h)), U.at(s + .012, dv * (.8 - h * 1.6))], .03 * k * z, .02 * k)); bl.push(tl([U.at(s - .014, dv * .97), U.at(s - .006, dv * (.86 - h)), U.at(s + .004, dv * (.84 - h))], .026 * k * z)); if (!c.small) { ribs.push(tl(U.line(s + .02, dv * (.74 - h), s + .05 + .02 * h2(c.seed, i), dv * (.05 + .3 * h2(c.seed + 1, i)), 5, .06), .022 * k)); } }
  const nf = c.small ? 8 : 26; for (let i = 0; i < nf; i++) { const s = .03 + .92 * h2(c.seed + 71, i), v = jit(c.seed + 72, i, .85), e = [s + .05 + .13 * h2(c.seed + 73, i), clamp(v - dv * (.35 + .6 * h2(c.seed + 74, i)), -.98, .98)], q = tl(U.line(s, v, e[0], e[1], 5, jit(c.seed, i, .12)), (.012 + .022 * h2(c.seed + 75, i)) * k, .006 * k); (i % 3 === 0 ? g : i % 3 === 1 ? f : fk).push(q); }
  const shd = path([...Array.from({ length: 10 }, (_, i) => U.at(i / 9, -dv * (-.12 + .2 * Math.sin(i * 1.9) + (o.sh ?? 0)))), ...Array.from({ length: 10 }, (_, i) => U.at(1 - i / 9, -dv * 1.4))]), shd2 = path([...Array.from({ length: 8 }, (_, i) => U.at(i / 7, -dv * (.52 + .14 * Math.sin(i * 2.3 + 1)))), ...Array.from({ length: 8 }, (_, i) => U.at(1 - i / 7, -dv * 1.4))]);
  let rn = ""; if (!c.small) for (let i = 0; i < 6; i++) rn += run(U.at(.12 + .7 * h2(c.seed + 77, i), dv * (.2 + .6 * h2(c.seed + 78, i))), (.16 + .2 * h2(c.seed + 79, i)) * k, .02 * k, c.seed + i);
  const svg = form(P, { fill: M.silk, pat: c.pat, w: c.w, rim: c.rim, rimW: .055 * k, thr: .05, Q: P, in: [[shd, M.silkD], [shd2, M.silkDD, .9], [ribs.join(""), M.silkD], [f.join(""), M.silkDD], [g.join(""), M.silkL, .85], [fk.join(""), E.ink, .7], [bm.join(""), M.silkDD], [bl.join(""), M.silkL], [rn, M.dripL, .42]], extra: o.extra ? o.extra(U) : "" });
  let hr = ""; if (!c.small) for (let i = 0; i < 6; i++) { const p = U.at(.2 + .5 * i / 5, dv * 1.06); hr += `M${f1(p[0])} ${f1(p[1] - .05 * k)}l${f1(jit(c.seed, i, .03) * k)} ${f1(-.05 * k)}`; }
  return { svg: svg + strokeD(hr, M.rimL, c.w * .4, .7), U };
}
// a torn hole in the silk with her grey leg or side behind it
function hole(c, p, rx, ry, a, seed) { const k = c.k, P = Array.from({ length: 13 }, (_, i) => { const an = i / 13 * 6.283, r = (i % 2 ? .68 : 1) * (1 + jit(seed, i, .22)), q = rot([Math.cos(an) * rx * r, Math.sin(an) * ry * r], a); return [p[0] + q[0] * k, p[1] + q[1] * k, i % 2 ? 0 : 1]; }), th = P.filter((_, i) => i % 3 === 0).map((q, i) => tl([q, l2(q, p, .45), [lerp(q[0], p[0], .7), lerp(q[1], p[1], .7) + .05 * k]], .012 * k, .014 * k)).join(""); return form(P, { fill: M.sock, w: c.w * .7, in: [[path([[p[0] - rx * k * .1, p[1] - ry * k * 1.2], [p[0] + rx * k * 1.2, p[1] - ry * k], [p[0] + rx * k * 1.1, p[1] + ry * k * 1.2], [p[0] + rx * k * .1, p[1] + ry * k * 1.1], [p[0] - rx * k * .25, p[1]]]), M.wskinS], [tl([[p[0] + rx * k * .4, p[1] - ry * k], [p[0] + rx * k * .5, p[1] + ry * k]], .06 * k), M.wskin], [th, M.silkD]] }) + fillD(tl(P.slice(6, 11), .02 * k), M.silkL); }
// the skirt: from the waist line A-B down to a torn wet hem. L, R = its two edges top -> bottom (3-5 points)
function skirt(c, L, R, o = {}) {
  const k = c.k, n = L.length - 1, l = dense(L, false, 6), r = dense(R, false, 6), m = l.length - 1, at = (s, v) => { const q = clamp(s) * m, i = Math.min(m - 1, Math.floor(q)), u = q - i, p = l2(l2(l[i], l[i + 1], u), l2(r[i], r[i + 1], u), v), dn = s > 1 ? (s - 1) * dist(l[0], l[m]) : 0; return [p[0], p[1] + dn]; }, sw = o.sway ?? [0, 0], wdt = dist(l[m], r[m]) / k;
  const N = Math.max(6, Math.round(wdt * 9)), hem = []; for (let i = 0; i <= N; i++) { const v = i / N, deep = h2(c.seed + 81, i) > .66 ? .22 * h2(c.seed + 82, i) : .03, p = at(1, v); hem.push([p[0] + sw[0] * .3, p[1] + (i % 2 ? .02 : -deep) * k + .07 * k * Math.sin(v * 3.14), 1]); }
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
const READ = { N: [-.42, -.78], C: [[-.3, -.62], [-.62, -1.28], [-1.12, -1.4], [-1.5, -.8], [-1.55, .0]], CW: [.3, .5, .6, .55, .4], SN: [-.98, -.42], SF: [-.3, -.72], hipL: [[-1.95, -.12], [-2.05, .6], [-2.0, 1.7], [-2.1, 3.1]], hipR: [[-1.2, .05], [-1.0, .75], [-.98, 1.8], [-.86, 3.02]], feet: [[-1.65, 3.36], [-1.0, 3.22]], gar: [[-.62, -.1], [-.6, .5], [-.42, .95], [-.2, .8], [-.1, .4]], cowl: [[-.86, -1.12], [-.7, -.62], [-.42, -.2]] };
const joints = (A, B, u) => { const o = {}; for (const q in A) o[q] = Array.isArray(A[q]) ? (typeof A[q][0] === "number" ? (q === "CW" ? A[q].map((v, i) => lerp(v, B[q][i], u)) : l2(A[q], B[q], u)) : A[q].map((p, i) => l2(p, B[q][i], u))) : lerp(A[q], B[q], u); return o; };
function bent(c, st, J, o = {}) {
  const k = c.k, X = (p) => { const r = rot([p[0] * k, p[1] * k], st.lean ?? 0); return [c.x + r[0] * (o.fx ?? 1), c.y + r[1]]; }, br = 1 + .025 * (st.breath ?? 0);
  const out = { under: "", body: "", over: "" }, at = {};
  if (!o.noLegs) { out.under += J.feet.map((p) => foot(c, X(p))).join(""); const SK = skirt(c, J.hipL.map(X), J.hipR.map(X), { sway: c.trail, holes: o.holes ?? [[.62, .82, .12, .2, 12], [.8, .3, .07, .1, -20], [.45, .35, .05, .07, 30]], lit: .5, wrap: (a) => { const A = [], B = []; for (let i = 0; i < 6; i++) { const u = i / 5; A.push(a(.04 + .5 * u ** 1.3, u)); B.push(a(.04 + .5 * u ** 1.3 + .055, u)); } return fillD(path([...A, a(.75, 1.1), a(.62, .55), a(.3, 0)]), M.silkD, .75) + border(A, B, k, { seed: c.seed + 21 }); } }); out.body += SK.svg; at.hem = SK.at(1, .5); }
  const BT = backTube(c, J.C.map(X), J.CW.map((v, i) => v * (i === 1 || i === 2 ? br : 1)), { dors: o.dors ?? -1, extra: (U) => { const A = U.line(.42, 1, .97, -1, 9, 0), B = U.line(.36, 1, .91, -1, 9, 0); const dv = o.dors ?? -1, a = U.line(.96, dv, .9, -dv, 6, 0), b = U.line(1.0, dv, .97, -dv, 6, 0); return (o.bare === 0 ? "" : hole(c, U.at(.86, -dv * .35), .2, .13, 70, c.seed + 5)) + border(a, b, k, { seed: c.seed + 8 }); } });
  out.body += BT.svg; at.hump = BT.U.at(.42, (o.dors ?? -1));
  // neck and the silk that runs from her back down into the hood
  const n0 = X(J.N), n1 = X([-.16, -.1]), NK = tube([l2(n0, n1, -.3), n0, l2(n0, n1, .5), n1], [.2, .17, .14, .15].map((v) => v * k));
  out.neck = skinForm(c, NK.poly(0, 1, 7), 1, { in: [[path([NK.at(0, .1), NK.at(.5, .2), NK.at(1, 0), NK.at(1, 1.4), NK.at(0, 1.4)]), M.wskinS], [tl(NK.line(.1, -.3, .95, -.2, 4), .03 * k) + tl(NK.line(.1, .5, .95, .3, 4), .02 * k), M.wskinL, .8], [tl(NK.line(.05, .05, .95, .1, 4), .018 * k), M.wvein]] });
  if (J.cowl) { const Q = J.cowl.map(X), CT = tube([l2(Q[0], Q[1], -.25), ...Q, X([-.1, -.12])], [.34, .36, .4, .42, .36].map((v) => v * k)), f = [], g = [], ff = []; for (let i = 0; i < (c.small ? 5 : 13); i++) { const v = -.9 + 1.8 * (i + .5) / 13, q = tl(CT.line(.05 + .2 * h2(c.seed, i), v, .98, v * .8 + jit(c.seed, i, .15), 6, .12 * Math.sin(i)), (.016 + .022 * h2(c.seed + 4, i)) * k, .005 * k); (i % 3 === 0 ? g : i % 3 === 1 ? f : ff).push(q); }
    const e = CT.line(.02, .98, 1, .98, 6), e2 = CT.line(.02, .76, 1, .72, 6), P = CT.poly(0, 1, 9); out.cowl = form(P, { fill: M.silk, pat: c.pat, w: c.w, rim: c.rim, rimW: .04 * k, in: [[path([CT.at(0, .2), CT.at(.4, .05), CT.at(.8, .15), CT.at(1, .1), CT.at(1, 1.5), CT.at(0, 1.5)]), M.silkD], [f.join(""), M.silkDD], [g.join(""), M.silkL, .85], [ff.join(""), E.ink, .75], [run(CT.at(.35, -.4), .22 * k, .02 * k, 3) + run(CT.at(.6, .1), .18 * k, .016 * k, 5), M.dripL, .45]], extra: border(e, e2, k, { seed: c.seed + 9 }) }); }
  out.gar = J.gar ? garland(c, J.gar.map(X)) : ""; at.shoulder = X(J.SN); return { ...out, X, at, U: BT.U };
}
const headOf = (c, st, d) => witchHead({ ...d, ...Object.fromEntries(Object.entries(st).filter(([q, v]) => HEADKEYS.has(q) && v !== undefined)), x: c.x, y: c.y, k: c.k, pat: { id: c.pat }, lod: c.small, rim: c.rim, trail: c.trail, t: c.t, seed: c.seed });
const HEADKEYS = new Set("yaw pitch roll kind suck mouth talk smile round slip hood dark light drip veil veilSide hair points".split(" "));

// ================================================================ THE POSES.  every one: (c, st) -> { back, front, handsUnder, hands, at }
export const POSES = {
  read(c, st) {
    const dn = clamp(st.down ?? 0), B = bent(c, st, READ), H = headOf(c, st, { yaw: 34, pitch: 12 + 8 * dn, roll: 15 - 6 * dn, mouth: 1, light: 1, veil: 0 }), tip = st.tip ?? [c.x + .5 * c.k, c.y + 1.56 * c.k], fg = st.fing ?? {};
    const A = fingerArm(c, { S: B.at.shoulder, tip, ang: fg.ang ?? -10, len: fg.len, bend: 1, side: 1, dust: fg.dust, drops: fg.drops, fbend: fg.bend });
    return { back: B.under + B.body + B.neck + H.back, front: B.cowl + B.gar + H.front, handsUnder: A.arm + sleeve(c, B.at.shoulder, A.EL), hands: A.over, at: { ...B.at, ...H.at, ...B.at, tip, wristR: A.W, elbowR: A.EL } };
  },
  lean2(c, st) {
    const J = { ...READ, C: [[-.2, -.7], [-.5, -1.3], [-1.05, -1.5], [-1.7, -1.1], [-2.1, -.4]], cowl: [[-.95, -.95], [-.7, -.6], [-.4, -.35]], SN: [-1.02, -.1], gar: [[-.5, .15], [-.55, .7], [-.4, 1.0], [-.22, .8], [-.12, .5]], N: [-.5, -.7] }, B = bent(c, st, J, { noLegs: true }), H = headOf(c, st, { yaw: 24, pitch: 6, roll: -65, mouth: 1 }), tip = st.tip ?? [c.x + .9 * c.k, c.y + 1.8 * c.k], fg = st.fing ?? {};
    const A = fingerArm(c, { S: B.at.shoulder, tip, ang: fg.ang ?? -28, len: fg.len ?? 1.0, bend: 1, side: 1, dust: fg.dust, drops: fg.drops, fbend: fg.bend });
    return { back: B.body + B.neck + H.back, front: B.cowl + B.gar + H.front, handsUnder: A.arm + sleeve(c, B.at.shoulder, A.EL), hands: A.over, at: { ...H.at, ...B.at, tip, wristR: A.W, elbowR: A.EL } };
  },
  ear(c, st) {
    const J = { ...READ, C: [[-.25, -.5], [-.62, -1.0], [-1.15, -1.0], [-1.7, -.3], [-1.9, .6]], CW: [.35, .5, .62, .6, .55], cowl: [[-1.15, -.35], [-.85, .1], [-.5, .3]], SN: [-.75, .75], N: [-.5, -.1], gar: [[-.55, .5], [-.5, 1.0], [-.3, 1.4], [-.05, 1.2], [.05, .7]] }, B = bent(c, st, J, { noLegs: true }), H = headOf(c, st, { yaw: 38, pitch: 4, roll: 12, mouth: 1 }), fg = st.fing ?? {}; let A = null;
    if (st.tip) A = fingerArm(c, { S: [c.x - .3 * c.k, c.y + 2.6 * c.k], tip: st.tip, ang: fg.ang ?? -72, len: fg.len ?? .95, bend: 1, side: 1, dust: fg.dust, drops: fg.drops, fbend: fg.bend, edge: true });
    const S = B.at.shoulder, E1 = [S[0] - .15 * c.k, S[1] + 1.3 * c.k];
    return { back: B.body + B.neck + H.back, front: sleeve(c, S, E1, { len: .9, size: 1.5 }) + B.cowl + B.gar + H.front, handsUnder: A ? A.arm : "", hands: A ? A.over : "", at: { ...H.at, ...B.at, tip: st.tip ?? null, wristR: A?.W ?? null, elbowR: A?.EL ?? null } };
  },
  side(c, st) { const J = { ...READ, C: [[-.3, -.4], [-.7, -.9], [-1.3, -.8], [-1.8, 0], [-1.9, .9]], CW: [.35, .5, .62, .6, .55], cowl: [[-1.05, -.2], [-.8, .2], [-.45, .35]], N: [-.5, 0], SN: [-.75, .8], gar: [[-.5, .6], [-.45, 1.1], [-.25, 1.45], [-.05, 1.2], [0, .7]] }, B = bent(c, st, J, { noLegs: true }), H = headOf(c, st, { yaw: 68, pitch: 2, roll: 8, kind: 1 }), S = B.at.shoulder; return { back: B.body + B.neck + H.back, front: sleeve(c, S, [S[0] - .1 * c.k, S[1] + 1.3 * c.k], { len: .9, size: 1.5 }) + B.cowl + B.gar + H.front, handsUnder: "", hands: "", at: { ...H.at, ...B.at, tip: null } }; },
  fold(c, st) { const u = clamp(st.u ?? 0), r = POSES.read(c, { ...st }); const dy = -u * 6 * c.k; const g = (s) => u > 0 ? `<g transform="translate(0 ${f1(dy)})">${s}</g>` : s; return { back: g(r.back), front: g(r.front), handsUnder: g(r.handsUnder), hands: g(r.hands), at: r.at }; },
  walk(c, st) { return POSES.read(c, st); },
  roof(c, st) { const J = { ...READ, C: [[-.2, -.7], [-.5, -1.3], [-1.1, -1.4], [-1.7, -1.0], [-2.2, -.5]] }, B = bent(c, st, J, { noLegs: true }), H = headOf(c, st, { yaw: 20, pitch: 20, roll: 8, hood: .7, mouth: .6 }); return { back: B.body + B.neck + H.back, front: B.cowl + H.front, handsUnder: "", hands: "", at: { ...H.at, ...B.at, tip: null } }; },
  drag(c, st) { return POSES.read(c, st); },
  window(c, st) { const tip = st.tip ?? [c.x, c.y + .5 * c.k], fg = st.fing ?? {}, A = fingerArm(c, { S: [c.x + 1.2 * c.k, c.y + 3 * c.k], tip, ang: fg.ang ?? -110, len: fg.len, bend: -1, side: -1, dust: fg.dust, drops: fg.drops, edge: true }), p = st.points ?? {}; const r = .02 * c.k * (p.size ?? 1); return { back: "", front: (p.on ?? 1) > 0 ? `<circle cx="${f1(c.x)}" cy="${f1(c.y)}" r="${f1(r * 1.75)}" fill="${E.pointG}" opacity=".5"/><circle cx="${f1(c.x)}" cy="${f1(c.y)}" r="${f1(r)}" fill="${E.point}"/>` : "", handsUnder: A.arm, hands: A.over, at: { tip, wristR: A.W } }; },
  asMom(c, st) { return POSES.kneelHug(c, { ...st, stand: 1 }); },
  kneelHug(c, st) {
    const H = headOf(c, st, { yaw: 14, pitch: 14, roll: 8, kind: 1, hood: 1, points: { on: 0 } }), on = st.on ?? [c.x + .15 * c.k, c.y + 1.7 * c.k], tip = st.tip ?? [on[0] - .1 * c.k, on[1] - 1.1 * c.k], S = [c.x + .85 * c.k, c.y + .85 * c.k], fg = st.fing ?? {}, A = fingerArm(c, { S, tip, ang: fg.ang ?? -86, len: fg.len ?? 1.0, bend: 1, side: -1 });
    return { back: H.back, front: H.front, handsUnder: A.arm + sleeve(c, S, A.EL), hands: A.over, at: { ...H.at, tip, wristR: A.W, elbowR: A.EL } };
  },
  edge(c, st) { const tip = st.tip ?? [c.x - .9 * c.k, c.y], fg = st.fing ?? {}, A = fingerArm(c, { S: [c.x + 1.5 * c.k, c.y + 1.4 * c.k], tip, ang: fg.ang ?? 180, len: fg.len ?? .8, bend: -1, side: -1, edge: true }); return { back: "", front: "", handsUnder: A.arm, hands: A.over, at: { tip, wristR: A.W } }; },
};
export function witch(pose, st = {}) {
  if (!POSES[pose]) throw new Error(`witch: no pose "${pose}" (have ${Object.keys(POSES).join(", ")})`);
  const k = st.k ?? 250, seed = st.seed ?? 1, small = k < 190, P = silkPat(k, seed), flip = !!st.flip, X = st.x ?? 540, mx = (p) => p ? [1080 - p[0], p[1]] : p;
  const s2 = flip ? { ...st, x: 1080 - X, tip: mx(st.tip), on: mx(st.on), grip: mx(st.grip), light: -(st.light ?? 1), trail: st.trail ? [-st.trail[0], st.trail[1]] : undefined } : st;
  const c = { x: flip ? 1080 - X : X, y: st.y ?? 960, k, t: st.t ?? 0, seed, w: inkW(k), pat: P.id, small, trail: s2.trail ?? [0, 0], rim: st.rim ?? [-.3, -1] }, r = POSES[pose](c, s2), F = (s) => flip && s ? `<g transform="matrix(-1 0 0 1 1080 0)">${s}</g>` : s, at = {};
  for (const [q, v] of Object.entries(r.at)) at[q] = flip && Array.isArray(v) && typeof v[0] === "number" ? mx(v) : v; at.head = { x: X, y: c.y, k }; at.wristL ??= null; at.hump ??= null; at.wristR ??= null;
  return { back: P.defs + F(r.back), front: F(r.front), handsUnder: F(r.handsUnder), hands: F(r.hands), at };
}
