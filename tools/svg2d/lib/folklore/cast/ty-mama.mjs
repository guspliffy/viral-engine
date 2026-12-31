// One drop, one coin (Toyol): MAMA LYING DOWN (B1, 23 Dec 2026), a soft puppet, never from the movement base. Standing, sitting, kneeling, lifting: makeMama in base/people/toyol.mjs.
// ============================== USAGE ==============================
//   import { mamaLying } from "./ty-mama.mjs";      TY.resetIds(); TY.mood(..) first in every frame
//   mamaLying(pose, { x, y (rest centre of the HEAD = TP.VIEWS[...].heads.mom), k, state 0..2, expr, look, talk, blink, yaw / pitch / roll (added to the pose's own), t, seed, breath 0..1 (1 = asleep and calm; 5: 2.2 = the one big breath), rim: { side, col, a }, tear, ... })
//     -> { back (hair on the pillow), front (body + head), hands (last, over blanket and props), svg (all), at: { blanket: [[x, y] left, [x, y] right] (where the blanket's upper edge lies), hand, head: the head's own at, hip } }
//   Order: pillow (D) -> back -> front -> blanket (D) from at.blanket down -> ty-feet leg and foot -> hands.
//   poses  bed      BED: on her back, seen from the foot end. turn 0 = on her back; turn: true = shot 34: turned to the wall (screen right), shoulder up, hand grips the blanket at her chin, expr shutTight by itself; hold 0..1 = she holds her breath, swallow 0..1.
//                   Blanket: PR.cover("BED", "mom", { from: 228 }) leaves her whole face and the collar free (the default 198 covers her chin and mouth).
//                   For 9 / 11 (she turns her face away) move only yaw: { yaw: 0 .. 45 }.
//          side     SIDE 5, 19, 20, 28: lengthwise, head left in profile, face up. arm: "rest" (hand on the belly) | "hang" (over the edge of the bed, at.hand near TP armHang) | 0..1 between them; sway 0..1 = the hanging hand swings a little.
//          face     MAMA 4: from above on the pillow. hush 0..1 = the finger comes from below up to her lips (start it 0.4 s after her eyes move; ease it yourself).
//   Weight: bed 42 KB, side 42 KB, face 71 KB; mamaSit 65 KB; makeMama 130 KB.
//   mamaSit({ x, y, k (default TP TABLE's mom), state, expr, look, talk, blink, yaw (-25), pitch, roll, t, seed, breath, lean (deg, + = toward screen right), rim, armL, armR })     TABLE 10, 26, 32, 33 (z 1.35 too): she sits on the floor behind the low table
//     -> the same { back, front, hands, svg, at: { handL, handR, head } }.    Order: back -> front -> table (D) -> bowls -> hands.    armL / armR = SCREEN left / right:
//        a name: "rest" (lies on the table before her) | "chin" (10: elbow on the wood, chin in the hand) | "lap" (not to be seen)   or { to: [x, y] px (the hand's grip lands here), pose (lz-hands: "touch" pushes the bowl (26), "pinch" holds the cloth's corner (32), "rest" ...), aim (deg), el: [hh from the middle, hh below the head's centre] = the elbow, only if it must lie elsewhere }
//        or { from, to, u } between two of them (each end a name or an object): the hand travels on a soft arc.
//   ---- on the movement base, made for this film: const mv = MAMA_MOVES.scrape({ a: makeMama() }) once;  per frame: f = mv.at(q), scene(f.people, f.solids, camera({ ...mv.cam, t })).svg;  mv.cam puts her head on TP.VIEWS; f.at(cam) -> px of the pose's points
//     scrape    CRACK 27  q { t, scrape 0..1 (one finger runs round inside the pot), lick 0..1 (the finger goes to her mouth), cough 0..1 (the other hand covers her mouth), jolt 0..1 (one jerk of the shoulders; without it they come by themselves) }     f.at -> pot (its rim's middle: TP.CRACK.pot), hand
//     floor     JARW 16   q { t, tired 0..1 (head sinks back against the bed), shake 0..1 ("No more.": the head goes left, right) }     sits on the boards against her bed, knees up
//     The other two-person shots (7 lift, 12 warm hands, 25 hug) are ADI_MOVES in ty-adi.mjs.
// Pure functions of (t, numbers).
import * as TY from "../../legend-toy-look.mjs";
import * as LZH from "./lz-hands.mjs";
import { logArm } from "../../limbs.mjs";
import * as TP from "../../legend-toy-plan.mjs";
import { standing } from "../base/stand.mjs";
import { reach, within, solved, camera as cam3 } from "../base/figure.mjs";
import { add, sub, mul, unit, mv, Ry } from "../../kit/skeleton.mjs";
import { path, sample, tubePts } from "./kun-hands.mjs";
import { mamaHead, mamaSkin, blinkAt, fillP, line, inkP, stroke, brush, blob, clipped, LW, R1, sm } from "./ty-mama-head.mjs";
const { M, E, lerp, clamp, mix, uid } = TY, D = Math.PI / 180, L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const ownIds = (svg) => { const m = {}; return svg.replace(/(id="|#)(lz\w+)/g, (_, a, b) => a + (m[b] ??= uid("h"))); };     // the hands' helper counts its ids elsewhere

// ---------- cloth: the rose blouse with its small white flowers = ONE pattern per call; the batik = one more
export function blouse(k, rot = 0, [ox, oy] = [0, 0]) {
  const id = uid("b"), w = .5 * k, f = (x, y, r, a0) => { let d = ""; for (let i = 0; i < 5; i++) { const a = a0 + i * Math.PI * .4, c = Math.cos(a), s = Math.sin(a), q = (u, v) => `${R1(x + (c * u - s * v) * r)} ${R1(y + (s * u + c * v) * r)}`; d += `M${q(.18, 0)}C${q(.5, -.5)} ${q(1.05, -.42)} ${q(1.02, 0)}C${q(1.05, .42)} ${q(.5, .5)} ${q(.18, 0)}Z`; } return d; };
  const g = [[.15, .14, .07, .3], [.38, .38, .062, 1.1], [.4, .08, .03, 0], [.1, .37, .028, .8]].map(([x, y, r, a]) => f(x * k, y * k, r * k, a)).join("");
  return { def: `<pattern id="${id}" width="${R1(w)}" height="${R1(w)}" patternUnits="userSpaceOnUse" patternTransform="translate(${R1(ox)} ${R1(oy)}) rotate(${R1(rot)})"><path d="${g}" fill="${M.blouseF}"/><path d="M${R1(.15 * k)} ${R1(.14 * k)}h.1M${R1(.38 * k)} ${R1(.38 * k)}h.1" stroke="${M.blouseD}" stroke-width="${R1(.028 * k)}" stroke-linecap="round"/></pattern>`, fill: `url(#${id})` };
}
export function batik(k, rot = 0, [ox, oy] = [0, 0]) {     // diagonal bands: indigo with blossoms, gold lines, brown with leaves
  const id = uid("s"), w = .62 * k, h = .44 * k, q = (v) => R1(v * k);
  return { def: `<pattern id="${id}" width="${R1(w)}" height="${R1(h)}" patternUnits="userSpaceOnUse" patternTransform="translate(${R1(ox)} ${R1(oy)}) rotate(${R1(rot)})"><rect width="100%" height="100%" fill="${M.sarong}"/><rect width="${q(.26)}" height="100%" fill="${M.sarongB}"/><path d="M${q(.005)} 0V${q(.5)}M${q(.265)} 0V${q(.5)}M${q(.3)} 0V${q(.5)}M${q(.585)} 0V${q(.5)}" stroke="${M.sarongL}" stroke-width="${q(.018)}"/><path d="M${q(.13)} ${q(.05)}l${q(.045)} ${q(.06)}l${q(-.045)} ${q(.06)}l${q(-.045)} ${q(-.06)}ZM${q(.13)} ${q(.27)}l${q(.045)} ${q(.06)}l${q(-.045)} ${q(.06)}l${q(-.045)} ${q(-.06)}ZM${q(.35)} ${q(.18)}q${q(.02)} ${q(-.11)} ${q(.18)} ${q(-.13)}q${q(-.02)} ${q(.12)} ${q(-.18)} ${q(.13)}ZM${q(.35)} ${q(.4)}q${q(.02)} ${q(-.11)} ${q(.18)} ${q(-.13)}q${q(-.02)} ${q(.12)} ${q(-.18)} ${q(.13)}Z" fill="${M.sarongL}" opacity=".85"/></pattern>`, fill: `url(#${id})` };
}
export const cloth = (P, C, base, inside = "", w = 0, inkP2 = null) => { const d = typeof P === "string" ? P : path(P); return fillP(d, base) + (C ? fillP(d, C.fill) : "") + clipped(d, inside) + (w ? inkP(inkP2 ? path(inkP2, false) : d, w) : ""); };

// an arm in her sleeve: shoulder -> elbow -> wrist (px). Upper arm and forearm are two soft tubes in ONE outline; a crease shows where the elbow is folded. The hand of the cast sits on the wrist.
// body: [x, y] = the middle of the trunk: the sleeve grows out of the shoulder there (no ring of ink)
export function arm(S, El, Wr, k, o) {
  const w0 = o.w0 ?? .185, lw = LW(k), dir = Math.atan2(Wr[1] - El[1], Wr[0] - El[0]) / D, bow = (a, b, h) => { const dx = b[0] - a[0], dy = b[1] - a[1]; return [(a[0] + b[0]) / 2 - dy * h, (a[1] + b[1]) / 2 + dx * h]; };
  const cr = (El[0] - S[0]) * (Wr[1] - El[1]) - (El[1] - S[1]) * (Wr[0] - El[0]) > 0 ? 1 : -1, CU = sample([S, bow(S, El, -.035 * cr), El], 5), CF = sample([El, bow(El, Wr, -.03 * cr), Wr], 5), n = CU.length, nf = CF.length;
  const TU = tubePts(CU, (v) => k * lerp(w0, .166, v), { root: true }), TF = tubePts(CF, (v) => k * lerp(.166, .15, v), { tip: false, root: true }), LU = TU.slice(0, n), RU = TU.slice(n + 3, 2 * n + 3).reverse(), LF = TF.slice(0, nf), RF = TF.slice(nf, 2 * nf).reverse(), dU = path(TU), sq = TF.map((p, i) => (i === nf - 1 || i === nf ? [p[0], p[1], 1] : p)), dF = path(sq), F = blouse(k, dir, S);
  let ink; if (o.body) { const outL = Math.abs(LU[0][0] - o.body[0]) > Math.abs(RU[0][0] - o.body[0]), cap = TU.slice(-3), tip = TU.slice(n, n + 3); ink = line(path(outL ? [cap[1], cap[2], ...LU, ...tip, ...RU.slice(2).reverse()] : [cap[1], cap[0], ...RU, ...tip.slice().reverse(), ...LU.slice(2).reverse()], false), lw * 2); } else ink = line(dU, lw * 2);
  ink += line(dF, lw * 2);
  const bend = Math.acos(clamp(((El[0] - S[0]) * (Wr[0] - El[0]) + (El[1] - S[1]) * (Wr[1] - El[1])) / ((Math.hypot(El[0] - S[0], El[1] - S[1]) * Math.hypot(Wr[0] - El[0], Wr[1] - El[1])) || 1), -1, 1)) / D, low = o.shade === "L" ? [LU, LF] : [RU, RF], up = o.shade === "L" ? [RU, RF] : [LU, LF];
  const tone = (a, b, d) => clipped(d, fillP(path([...a, ...a.map((p, i) => L2(p, b[i], .34)).reverse()]), M.blouseD, .6) + stroke(b.slice(1, -1).map((p, i) => L2(p, a[i + 1], .17)), .05 * k, M.blouseL, .7));
  const inF = cr > 0 ? RF : LF, inU = cr > 0 ? RU : LU, fold = sm(55, 110, bend);
  let s = F.def + ink + fillP(dU, M.blouse) + fillP(dU, F.fill) + tone(low[0], up[0], dU) + (fold > .02 ? line(dF, lw * 2 * fold) : "") + fillP(dF, M.blouse) + fillP(dF, F.fill) + tone(low[1], up[1], dF);
  s += stroke([L2(LF[0], RF[0], .5), L2(inF[2], inU[n - 3], .1), L2(inF[3], RF[3] === inF[3] ? LF[3] : RF[3], .12)], .022 * k * (1 - fold * .5), M.blouseD) + stroke([LF[nf - 2], RF[nf - 2]].length ? [L2(LF[nf - 2], RF[nf - 2], .06), L2(LF[nf - 2], RF[nf - 2], .5), L2(LF[nf - 2], RF[nf - 2], .94)] : [], .02 * k, M.blouseD);
  const sk = mamaSkin(o.state ?? 0), H = { k, size: "woman", side: o.side ?? 1, aim: o.aim ?? dir, skin: { f: sk.f, s: sk.s, l: sk.l }, to: o.to, u: o.u, lw }, hd = LZH.hand(o.pose ?? "relax", { ...H, x: Wr[0] + Math.cos(dir * D) * .04 * k, y: Wr[1] + Math.sin(dir * D) * .04 * k, fdir: dir, owner: `mom.${o.name ?? "R"}`, touch: { id: "mom" } });
  if (o.log !== false) logArm({ owner: `mom.${o.name ?? "R"}`, shoulder: S, elbow: El, wrist: Wr, headH: k, headW: .84 * k, handLen: .58 * k, sleeveW: .37 * k, cuff: Wr, fore: o.fore ?? 1, deep: (o.fore ?? 1) < .65, holding: true, edge: o.edge });
  const hs = ownIds(hd.svg), bare = o.bare ? ownIds(LZH.hand(o.pose, { ...H, x: Wr[0], y: Wr[1], fdir: null }).svg) : ""; return { svg: hs + s, sleeve: s, handSvg: bare || hs, hand: hd };
}
// the open neck: skin, two bands that cross low
export function collar(P, k, SK, [l, m, r], [nl, nr], lw) {
  const d = path([P(...nl, 1), P(...l), P(...m, 1), P(...r), P(...nr, 1)]), w = .075 * k;
  return fillP(d, SK.f) + clipped(d, fillP(path([P(...nl), P((nl[0] + m[0]) / 2, nl[1] + .1), P((nr[0] + m[0]) / 2, nr[1] + .12), P(...nr), P(nr[0], nr[1] - .4), P(nl[0], nl[1] - .4)]), SK.s, .6)) + [[nl, l, m], [nr, r, m]].map((L, i) => { const Q = sample(L.map((p) => P(...p)), 5); return brush(Q, Q.map(() => w + lw * 1.7)) + brush(Q, Q.map(() => w), M.blouseL) + stroke(Q.map((p) => [p[0] + .012 * k, p[1] + .02 * k]), .012 * k, M.blouseD, .8); }).join("");
}

function bed(o) {
  const { x, y, k } = o, t = o.t ?? 0, seed = o.seed ?? 4, turn = !!o.turn, SK = mamaSkin(o.state ?? 0), lw = LW(k), hold = clamp(o.hold ?? 0), br = (o.breath ?? 1) * (1 - hold) * .014 * Math.sin(t * 1.75 + seed), P = (a, b, c) => { const q = [x + a * k, y + b * k - (b > .7 ? br * k * Math.min(1.4, b) : 0)]; if (c) q.push(1); return q; };
  const head = mamaHead({ ...o, x, y, k, yaw: (turn ? 62 : 14) + (o.yaw ?? 0), roll: (turn ? 12 : -4) + (o.roll ?? 0), pitch: (turn ? 6 : -4) + (o.pitch ?? 0), expr: o.expr ?? (turn ? "shutTight" : "asleep"), state: o.state, lying: true, press: turn ? 1 : 0, t, owner: "mom" });
  const F = blouse(k, turn ? 14 : 0, [x, y]); let f = F.def, hands = "", at;
  if (!turn) {
    const nk = head.at.neckTop, neck = path([[nk[0] - .15 * k, nk[1] - .06 * k], [nk[0] - .16 * k, nk[1] + .3 * k], [nk[0] + .16 * k, nk[1] + .3 * k], [nk[0] + .15 * k, nk[1] - .06 * k]].map((p) => [...p, 1]));
    f += fillP(neck, SK.f) + clipped(neck, fillP(path([[nk[0] - .2 * k, nk[1] - .1 * k], [nk[0] + .2 * k, nk[1] - .1 * k], [nk[0] + .2 * k, nk[1] + .13 * k], [nk[0], nk[1] + .19 * k], [nk[0] - .2 * k, nk[1] + .1 * k]]), SK.s, .7)) + inkP(neck, lw);
    const body = [P(-.17, .58), P(-.42, .68), P(-.66, .82), P(-.8, 1.08), P(-.86, 1.45), P(-.8, 1.95, 1), P(.8, 1.95, 1), P(.86, 1.45), P(.8, 1.08), P(.66, .82), P(.42, .68), P(.17, .58)];
    f += cloth([...body, P(0, .72)], F, M.blouse, fillP(path([P(.3, .6), P(.52, .95), P(.5, 1.4), P(.46, 2), P(1, 2), P(1, .7)]), M.blouseD, .5) + fillP(path([P(-.8, 1.0), P(-.62, 1.12), P(-.56, 1.95), P(-.95, 1.95)]), M.blouseD, .32) + stroke([P(-.5, .98), P(-.55, 1.3), P(-.52, 1.7)], .024 * k, M.blouseD) + stroke([P(.52, .98), P(.57, 1.3), P(.54, 1.7)], .024 * k, M.blouseD) + stroke([P(-.62, .84), P(-.42, .73), P(-.24, .66)], .05 * k, M.blouseL, .8) + stroke([P(0, 1.02), P(.01, 1.4), P(0, 1.9)], .018 * k, M.blouseD), lw);
    f += collar(P, k, SK, [[-.13, .84], [.0, 1.04], [.13, .84]], [[-.17, .6], [.17, .6]], lw);
    at = { blanket: [P(-.95, 1.15), P(.95, .75)], hip: P(0, 2.2), hand: P(-.6, 1.4) };
  } else {     // on her side, back to the middle of the room, face to the wall
    const sw = .012 * clamp(o.swallow ?? 0), body = [P(-.1, .42), P(-.3, .56), P(-.56, .74), P(-.7, 1.02), P(-.74, 1.45), P(-.7, 1.95, 1), P(.78, 1.95, 1), P(.74, 1.3), P(.62, .92), P(.42, .7), P(.22, .56)];
    const nk = path([P(-.2, .2, 1), P(-.2, .62, 1), P(.24, .7 + sw, 1), P(.2, .3, 1)]); f += fillP(nk, SK.s) + inkP(nk, lw);
    f += cloth(body, F, M.blouse, fillP(path([P(-.2, .5), P(-.5, .9), P(-.52, 1.95), P(-.95, 1.95), P(-.95, .6)]), M.blouseD, .4) + fillP(path([P(.34, .6), P(.44, 1.05), P(.5, 1.95), P(1, 1.95), P(1, .6)]), M.blouseD, .55) + stroke([P(-.5, .76), P(-.32, .64), P(-.14, .56)], .05 * k, M.blouseL, .8), lw);
    f += brush(sample([P(-.14, .48), P(.02, .62), P(.24, .64)], 4), Array(9).fill(.07 * k + lw * 1.7)) + brush(sample([P(-.14, .48), P(.02, .62), P(.24, .64)], 4), Array(9).fill(.07 * k), M.blouseL);
    const grip = .01 * Math.sin(t * 7) * hold, A = arm(P(-.36, .98), P(-.02, 1.6), P(.5, .86 + grip), k, { bare: true, state: o.state, pose: "fist", side: -1, aim: -68, w0: .22, name: "L", fore: .6, shade: "R" }); f += A.sleeve; hands = A.handSvg;
    at = { blanket: [P(-.95, 1.0), P(.95, .6)], hip: P(-.1, 2.2), hand: A.hand.at.grip };
  }
  return { head, body: f, hands, at };
}

function side(o) {
  const { x, y, k } = o, t = o.t ?? 0, seed = o.seed ?? 4, SK = mamaSkin(o.state ?? 0), lw = LW(k), br = (o.breath ?? 1) * .022 * (Math.sin(t * 1.75 + seed) + .3), P = (a, b, c) => { const up = b < .1 ? sm(.45, 1, a) * (1 - .45 * sm(1.3, 2.2, a)) : 0, q = [x + a * k, y + b * k - up * br * k]; if (c) q.push(1); return q; };
  const head = mamaHead({ ...o, x, y, k, yaw: 88 + (o.yaw ?? 0), roll: -84 + (o.roll ?? 0), expr: o.expr ?? "asleep", state: o.state, lying: true, t, owner: "mom" });
  const F = blouse(k, -4, P(.5, 0)), B = batik(k, 24, P(1.8, 0)); let f = F.def + B.def, hands = "";
  const neck = path([P(.3, .06, 1), P(.66, .02, 1), P(.72, .36, 1), P(.24, .4, 1)]); f += fillP(neck, SK.f) + clipped(neck, fillP(path([P(.2, .18), P(.46, .2), P(.8, .14), P(.8, .5), P(.2, .5)]), SK.s, .65)) + inkP(neck, lw);
  // the sarong runs on under the blanket, both knees a little up
  const sar = [P(1.7, -.26), P(2.05, -.24), P(2.4, -.27), P(2.7, -.19), P(2.98, -.02), P(3.02, .2), P(2.96, .4), P(2.3, .43), P(1.7, .43)]; f += cloth(sar, B, M.sarong, fillP(path([P(1.6, .16), P(2.3, .14), P(3.1, .12), P(3.1, .6), P(1.6, .6)]), M.sarongD, .6) + stroke([P(1.95, .1), P(2.3, -.02), P(2.66, .02)], .03 * k, M.sarongD), lw);
  const body = [P(.54, .02), P(.66, -.1), P(.84, -.23), P(1.06, -.33), P(1.3, -.33), P(1.56, -.27), P(1.86, -.27), P(2.08, -.28), P(2.14, -.05), P(2.12, .2), P(2.1, .43), P(1.4, .45), P(.8, .45), P(.6, .4), P(.55, .22)];
  f += cloth(body, F, M.blouse, fillP(path([P(.5, .26), P(1.0, .18), P(1.6, .2), P(2.3, .14), P(2.3, .7), P(.5, .7)]), M.blouseD, .6) + stroke([P(.8, -.2), P(1.06, -.28), P(1.32, -.28), P(1.6, -.22)], .055 * k, M.blouseL, .85) + stroke([P(1.4, .0), P(1.58, -.04), P(1.74, -.14)], .02 * k, M.blouseD) + stroke([P(1.52, .16), P(1.74, .1), P(1.92, -.02)], .02 * k, M.blouseD), lw);
  { const Q = sample([P(.56, .3), P(.6, .1), P(.72, -.08), P(.84, -.2)], 4), w = .07 * k; f += brush(Q, Q.map(() => w + lw * 1.7)) + brush(Q, Q.map(() => w), M.blouseL); }
  const h = o.arm === "hang" ? 1 : o.arm === "rest" || o.arm === undefined ? 0 : clamp(o.arm), sw = (o.sway ?? .4) * .03 * Math.sin(t * 1.1 + seed), via = Math.sin(Math.PI * h) * .12;
  const El = L2([1.26, .26], [.8, .62], h), Wr = L2([1.72, -.2], [.52 + sw * .6, 1.0], h), A = arm(P(.82, .1), [x + (El[0] + via) * k, y + El[1] * k], h > .02 ? [x + (Wr[0] + via) * k, y + Wr[1] * k] : P(...Wr), k, { state: o.state, pose: "rest", to: "relax", u: h, side: 1, aim: lerp(8, 97 + sw * 200, h), name: "L", fore: .5, folds: [.4, .5], shade: "R" });
  hands = A.svg;
  return { head, body: f, hands, at: { blanket: [P(1.72, -.34), P(1.72, .46)], hip: P(1.95, .1), hand: A.hand.at.tip } };
}

function face(o) {
  const { x, y, k } = o, t = o.t ?? 0, seed = o.seed ?? 4, SK = mamaSkin(o.state ?? 0), lw = LW(k), br = (o.breath ?? 1) * .008 * Math.sin(t * 1.75 + seed), P = (a, b, c) => { const q = [x + a * k, y + (b + (b > .7 ? br : 0)) * k]; if (c) q.push(1); return q; };
  const head = mamaHead({ ...o, x, y, k, yaw: -18 + (o.yaw ?? 0), roll: -5 + (o.roll ?? 0), expr: o.expr ?? "calmEyesOpen", state: o.state, lying: true, press: -1, t, owner: "mom" });
  const F = blouse(k * .8, 0, P(-.3, .9)); let f = F.def; const nk = head.at.neckTop, N = (a, b, c) => { const q = [nk[0] + a * k, nk[1] + b * k]; if (c) q.push(1); return q; }, neck = path([N(-.17, -.1, 1), N(-.165, .12), N(-.24, .4, 1), N(.3, .4, 1), N(.18, .12), N(.17, -.1, 1)]);
  f += fillP(neck, SK.f) + clipped(neck, fillP(path([N(-.3, -.2), N(.3, -.2), N(.3, .12), N(.06, .24), N(-.14, .15), N(-.3, .06)]), SK.s, .72) + stroke([N(-.1, .3), N(-.03, .36), N(.02, .4)], .016 * k, SK.s) + stroke([N(.16, .28), N(.1, .35), N(.05, .4)], .016 * k, SK.s)) + inkP(neck, lw);
  const body = [P(-.2, .66), P(-.42, .75), P(-.7, .84), P(-.92, .98), P(-1.04, 1.25), P(-1.08, 1.75, 1), P(1.12, 1.75, 1), P(1.08, 1.25), P(.94, .98), P(.7, .84), P(.42, .75), P(.24, .66), P(.02, .9)];
  f += cloth(body, F, M.blouse, fillP(path([P(.4, .6), P(.56, .95), P(.52, 1.4), P(.5, 2), P(1.2, 2), P(1.2, .7)]), M.blouseD, .42) + stroke([P(-.86, 1.0), P(-.66, .9), P(-.42, .81), P(-.26, .75)], .04 * k, M.blouseL, .9) + stroke([P(-.62, 1.1), P(-.68, 1.35), P(-.64, 1.7)], .018 * k, M.blouseD) + stroke([P(-.38, .98), P(-.34, 1.16), P(-.22, 1.3)], .016 * k, M.blouseD), lw);
  f += collar(P, k, SK, [[-.13, .94], [.04, 1.12], [.19, .94]], [[-.2, .69], [.25, .69]], lw);
  // the finger: comes from below on a soft arc; the tip ends on her lips
  const u = clamp(o.hush ?? 0); let hands = "", hand = P(.5, 1.5); if (u > .001) {
    const mo = head.at.mouth, tip = [lerp(mo[0] + .34 * k, mo[0] + .012 * k, u) + .05 * k * Math.sin(Math.PI * u), lerp(mo[1] + 1.15 * k, mo[1] - .022 * k, u)], aim = lerp(-60, -94, u), hk = k * .92, G = LZH.handAt("point", { grip: tip, k: hk, size: "woman", side: -1, aim, fdir: null });
    const Wr = G.at.wrist, El = [lerp(P(1.05, 2.0)[0], P(.82, 1.72)[0], u), lerp(P(1.0, 2.3)[1], P(.8, 1.78)[1], u)], S = P(.86, 1.16), A = arm(S, El, Wr, k * .98, { state: o.state, pose: "point", side: -1, aim, name: "L", fore: .7, w0: .2, folds: [.5, .58], shade: "R", edge: true });
    hands = A.svg; hand = A.hand.at.index; }
  return { head, body: f, hands, at: { blanket: [P(-1.2, 1.35), P(1.2, 1.35)], hip: P(0, 2.6), hand } };
}

// ---------- behind the low table
export function mamaSit(o = {}) {
  const V = TP.VIEWS.TABLE.heads.mom, x = o.x ?? V.x, y = o.y ?? V.y, k = o.k ?? V.k, t = o.t ?? 0, seed = o.seed ?? 4, SK = mamaSkin(o.state ?? 0), lw = LW(k), br = (o.breath ?? 1) * .012 * Math.sin(t * 1.85 + seed), yaw = o.yaw ?? V.yaw, ln = (o.lean ?? 0) * D;
  const P = (a, b, c) => { const h = Math.max(0, 2.3 - b), q = [x + (a + Math.sin(ln) * (h - 2.3)) * k, y + (b - (b > .6 ? br * clamp(2 - b) : br)) * k]; if (c) q.push(1); return q; }, tn = clamp(-yaw / 40, -1, 1) * .09;     // the open front turns a little with her
  const head = mamaHead({ ...o, x, y: y - br * k, k, yaw, expr: o.expr ?? "warm", state: o.state, t, owner: "mom" }), F = blouse(k, 0, P(.1, .8)), nk = head.at.neckTop, N = (a, b, c) => { const q = [nk[0] + a * k, nk[1] + b * k]; if (c) q.push(1); return q; };
  const neck = path([N(-.145, -.08, 1), N(-.14, .1), N(-.2, .36, 1), N(.2, .36, 1), N(.14, .1), N(.145, -.08, 1)]); let f = F.def + fillP(neck, SK.f) + clipped(neck, fillP(path([N(-.3, -.2), N(.3, -.2), N(.3, .1), N(.04, .21), N(-.3, .1)]), SK.s, .7) + stroke([N(-.1 - tn * .5, .27), N(-.05 - tn, .33), N(-.02 - tn, .36)], .014 * k, SK.s)) + inkP(neck, lw);
  const body = [P(-.17, .56), P(-.38, .67), P(-.56, .79), P(-.63, 1.0), P(-.55, 1.3), P(-.49, 1.62), P(-.53, 2.0), P(-.62, 2.5, 1), P(.62, 2.5, 1), P(.53, 2.0), P(.49, 1.62), P(.55, 1.3), P(.63, 1.0), P(.56, .79), P(.38, .67), P(.17, .56), P(-tn, .72)];
  const cx = -tn; f += cloth(body, F, M.blouse, fillP(path([P(.36, .6), P(.4, 1.1), P(.3, 1.6), P(.4, 2.6), P(1, 2.6), P(1, .6)]), M.blouseD, .5) + fillP(path([P(-.5, 1.12), P(-.3, 1.34), P(0, 1.38), P(.3, 1.32), P(.5, 1.12), P(.34, 1.46), P(0, 1.52), P(-.32, 1.47)]), M.blouseD, .42) + stroke([P(-.5, .84), P(-.36, .74), P(-.22, .67)], .045 * k, M.blouseL, .85) + stroke([P(cx, 1.1), P(cx * 1.2, 1.6), P(cx, 2.5)], .017 * k, E.ink, .75) + stroke([P(-.46, 1.55), P(-.3, 1.68), P(-.14, 1.7)], .018 * k, M.blouseD) + stroke([P(.42, 1.6), P(.26, 1.75), P(.16, 1.78)], .018 * k, M.blouseD), lw);
  f += collar(P, k, SK, [[cx - .13, .84], [cx, 1.12], [cx + .13, .84]], [[-.16, .58], [.16, .58]], lw);
  const arms = {}; let under = "", over = ""; for (const [key, g] of [["armR", 1], ["armL", -1]]) {
    const S = P(g * .47, .93), nm = { rest: { to: P(g * .13, 2.0 + (g > 0 ? .05 : 0)), pose: "rest", aim: g < 0 ? 4 : 176, el: [g * .76, 1.82] }, lap: { to: P(g * .3, 2.02), pose: "rest", aim: g < 0 ? 60 : 120, el: [g * .72, 1.7] }, chin: { to: [head.at.chin[0] + g * .05 * k, head.at.chin[1] + .15 * k], pose: "fist", aim: g < 0 ? -78 : -102, el: [g * .62, 1.96] } };
    const named = (q) => { if (q == null || typeof q === "string") return nm[q ?? "rest"]; const r = nm.rest, z = { pose: "relax", aim: g < 0 ? 30 : 150, ...q }; return { ...z, el: q.el ?? (Math.cos(z.aim * D) * g > .3 ? [g * .4, 1.66] : null) ?? [r.el[0] + clamp((q.to[0] - r.to[0]) / k * .42, -.5, .5), r.el[1] + clamp((q.to[1] - r.to[1]) / k * .4, -.5, .15)] }; };
    let q = o[key], u = 0, a, b; if (q && typeof q === "object" && q.from !== undefined) { u = clamp(q.u ?? 0); a = named(q.from); b = named(q.to); } else a = named(q);
    const m = b ? { to: [lerp(a.to[0], b.to[0], u) + g * .16 * k * Math.sin(Math.PI * u), lerp(a.to[1], b.to[1], u)], aim: a.aim + (((b.aim - a.aim) % 360 + 540) % 360 - 180) * u, el: L2(a.el, b.el, u) } : a, side = g < 0 ? 1 : -1, W = LZH.handAt(a.pose, { grip: m.to, k, size: "woman", side, aim: m.aim, fdir: null, to: b?.pose, u }).at.wrist;
    const A = arms[key] = arm(S, P(...m.el), W, k, { state: o.state, pose: a.pose, to: b?.pose, u, side, aim: m.aim, name: g < 0 ? "R" : "L", shade: "R", fore: .6, w0: .19, body: P(0, 1.4) }); if (q === "lap") under += A.svg; else over += A.svg;
  }
  return { back: head.back, front: f + under + head.front, hands: over, svg: head.back + f + under + head.front + over, at: { handL: arms.armL.hand.at.grip, handR: arms.armR.hand.at.grip, head: head.at } };
}

// ---------- on the movement base
const SD = { L: 1, R: -1 }, sm3 = (u) => sm(0, 1, u), V3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), feet = (P, w, z, yaw) => Object.fromEntries(["L", "R"].map((S) => [S, { ball: [SD[S] * w, 0, z + .47 * P.foot], yaw: SD[S] * yaw, planted: true, pitch: 0 }]));
const onHead = (view, st, k, yaw) => { const c = cam3({ x: 0, y: 0, k, yaw, tilt: .12 }), p = c.px(solved(st).J.head), h = TP.VIEWS[view].heads.mom; return { x: Math.round(h.x - p[0]), y: Math.round(h.y - p[1]), k, yaw, tilt: .12 }; };
export const MAMA_MOVES = {
  scrape({ a, face } = {}) {
    const P = a.prop, L = P.thigh + P.shin, pot = [.24, .8, 1.52], yaw = -34;
    const at = (q = {}) => {
      if (typeof q === "number") q = { t: q, scrape: sm(0, .3, q) * (1 - sm(.7, 1.0, q)), lick: sm(.65, 1.85, q) * (1 - sm(1.9, 2.5, q)), cough: sm(2.35, 3.0, q) };
      const { t = 0, scrape = 1, lick = 0, cough = 0 } = q, li = sm3(clamp(lick)), co = sm3(clamp(cough)), jolt = q.jolt ?? co * Math.max(0, Math.sin(t * 9)) ** 2, X = (v) => mv(Ry(yaw), v);
      const st = standing(a, { t, yaw, pos: [0, 0, 0], face: { expr: co > .5 ? "cough" : li > .5 ? { name: "scrape", mo: .02, ly: .1 } : "scrape", look: [lerp(.1, 0, li), lerp(.8, .3, Math.max(li, co))], blink: blinkAt(t, 4), ...face }, pose: { root: [0, P.ankle + L * .36, -.13 * L], feet: feet(P, P.hw * 1.5, 0, 14), pitch: 20 - 4 * li + 4 * jolt, bend: 22 - 6 * li + 8 * jolt, legPole: [.4, 0, 1], head: { nod: lerp(6, -4, li) + 7 * co + 9 * jolt, yaw: lerp(-6, 0, li) + 6 * co }, breath: Math.sin(t * 2), breathAmp: .02 } });
      const ph = t * 4.2, run = .11 * scrape, S0 = [pot[0] - .16 + run * Math.cos(ph), pot[1] + .02, pot[2] - .1 + run * .8 * Math.sin(ph)], mouth = (() => { const s = solved(st); return add(s.J.head, mv(s.Rh, [-.02, -.36, .62])); })();
      const lickAt = [.27, .05, 0], r0 = { p: X(S0), aim: X([.12, -.85, .5]), palm: X([.2, .5, 1]), pose: "pointUp", pole: [.75, .1, .65] }, p1 = add(lickAt, mouth), r1 = { ...r0, p: p1, aim: X(unit([.3, .85, -.45])), palm: X([.1, -.3, -1]) }, rr = within(st, "R", { ...r0, p: add(V3(r0.p, r1.p, li), X([-.2 * Math.sin(Math.PI * li), 0, .5 * Math.sin(Math.PI * li)])), aim: X(unit([.12 + .15 * li - .55 * Math.sin(Math.PI * li), Math.sin((-60 + 178 * li) * D), Math.cos((-60 + 178 * li) * D)])), palm: unit(V3(r0.palm, r1.palm, li)), pole: V3([.75, .1, .65], [.8, -.75, .35], li) }); reach(st, "R", rr.p, rr);
      const h0 = { p: X([pot[0] + .5, pot[1] + .02, pot[2] - .05]), aim: X([-.25, -.35, .9]), palm: X([-1, -.1, 0]), pose: "relax", pole: [.8, -.5, -.2] }, h1 = { p: add([.3, .19 - .04 * jolt, 0], add(mouth, X([.02, -.05, .24]))), aim: X([-.66, .74, -.05]), palm: X([-.1, -.15, -1]), pose: "relax", pole: [.75, -.8, .1] }, hh = within(st, "L", { p: add(V3(h0.p, h1.p, co), X([.25 * Math.sin(Math.PI * co), 0, .2 * Math.sin(Math.PI * co)])), aim: unit(V3(h0.aim, h1.aim, co)), palm: unit(V3(h0.palm, h1.palm, co)), pose: "relax", to: "cover", u: co, pole: V3(h0.pole, h1.pole, co) }); reach(st, "L", hh.p, hh);
      return { people: [st], solids: [], at: (cam) => ({ pot: cam.px(X(pot)).slice(0, 2), hand: cam.px(rr.p).slice(0, 2) }) };
    };
    return { id: "scrape", dur: 3.6, fast: true, cam: onHead("CRACK", at({ t: 0 }).people[0], 230, 0), at };
  },
  floor({ a, face } = {}) {
    const P = a.prop, L = P.thigh + P.shin, yaw = -32;
    const at = (q = {}) => {
      if (typeof q === "number") q = { t: q, shake: sm(.4, .6, q) * (1 - sm(1.4, 1.7, q)), tired: sm(1.8, 2.4, q) };
      const { t = 0, tired = 0, shake = 0 } = q, X = (v) => mv(Ry(yaw), v), st = standing(a, { t, yaw, pos: [0, 0, 0], face: { expr: { from: "firm", to: "weak", u: tired }, look: [-.5, .1], blink: blinkAt(t, 5), ...face }, pose: { root: [0, .4, -.62 * L], feet: feet(P, P.hw * 1.35, .08, 8), pitch: 1 - 5 * tired, bend: 5 - 3 * tired, side: -2, legPole: [.14, .6, 1], head: { nod: 2 - 9 * tired, yaw: -4 + 9 * shake * Math.sin(t * 7.5), tilt: -5 - 5 * tired }, breath: Math.sin(t * 2.2), breathAmp: .03 } });
      const r = within(st, "L", { p: X([.02, 1.5 + .03 * Math.sin(t * 2.2), -.62 * L + .6]), aim: X([-.9, -.12, .25]), palm: X([0, -.25, -1]), pose: "rest", pole: [.8, -.6, -.1] }), l = within(st, "R", { p: X([-(P.sw + .55), .09, -.5 * L]), aim: X([-.35, -.35, .7]), palm: [0, -1, 0], pose: "palm", pole: [.7, 0, -.7] }, .95); reach(st, "L", r.p, r); reach(st, "R", l.p, l);
      return { people: [st], solids: [], at: (cam) => ({ hand: cam.px(l.p).slice(0, 2), back: cam.px(solved(st).J.chest).slice(0, 2) }) };
    };
    return { id: "floor", dur: 3, fast: true, cam: onHead("JARW", at({ t: 0 }).people[0], 200, 0), at };
  },
};
void sub; void mul;

const POSES = { bed, side, face }, REST = { bed: [915, 1030, 150], side: [250, 1110, 190], face: [560, 960, 640] };
export function mamaLying(pose, st = {}) {
  if (!POSES[pose]) throw new Error(`ty-mama: no pose "${pose}" (have bed, side, face)`); const [x, y, k] = REST[pose], r = POSES[pose]({ ...st, x: st.x ?? x, y: st.y ?? y, k: st.k ?? k });
  return { back: r.head.back, front: r.body + r.head.front, hands: r.hands, svg: r.head.back + r.body + r.head.front + r.hands, at: { ...r.at, head: r.head.at } };
}
void line; void blob; void mix; void E;
