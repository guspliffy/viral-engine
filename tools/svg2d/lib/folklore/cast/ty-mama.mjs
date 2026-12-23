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
//   Weight: bed 30 KB, side 28 KB, face 38 KB.
// Pure functions of (t, numbers).
import * as TY from "../../legend-toy-look.mjs";
import * as LZH from "./lz-hands.mjs";
import { logArm } from "../../limbs.mjs";
import { path, sample, tubePts } from "./kun-hands.mjs";
import { mamaHead, mamaSkin, fillP, line, inkP, stroke, brush, blob, clipped, LW, R1, sm } from "./ty-mama-head.mjs";
const { M, E, lerp, clamp, mix, uid } = TY, D = Math.PI / 180, L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const ownIds = (svg) => { const m = {}; return svg.replace(/(id="|#)(lz\w+)/g, (_, a, b) => a + (m[b] ??= uid("h"))); };     // the hands' helper counts its ids elsewhere

// ---------- cloth: the rose blouse with its small white flowers = ONE pattern per call; the batik = one more
function blouse(k, rot = 0, [ox, oy] = [0, 0]) {
  const id = uid("b"), w = .5 * k, f = (x, y, r, a0) => { let d = ""; for (let i = 0; i < 5; i++) { const a = a0 + i * Math.PI * .4, c = Math.cos(a), s = Math.sin(a), q = (u, v) => `${R1(x + (c * u - s * v) * r)} ${R1(y + (s * u + c * v) * r)}`; d += `M${q(.18, 0)}C${q(.5, -.5)} ${q(1.05, -.42)} ${q(1.02, 0)}C${q(1.05, .42)} ${q(.5, .5)} ${q(.18, 0)}Z`; } return d; };
  const g = [[.15, .14, .07, .3], [.38, .38, .062, 1.1], [.4, .08, .03, 0], [.1, .37, .028, .8]].map(([x, y, r, a]) => f(x * k, y * k, r * k, a)).join("");
  return { def: `<pattern id="${id}" width="${R1(w)}" height="${R1(w)}" patternUnits="userSpaceOnUse" patternTransform="translate(${R1(ox)} ${R1(oy)}) rotate(${R1(rot)})"><path d="${g}" fill="${M.blouseF}"/><path d="M${R1(.15 * k)} ${R1(.14 * k)}h.1M${R1(.38 * k)} ${R1(.38 * k)}h.1" stroke="${M.blouseD}" stroke-width="${R1(.028 * k)}" stroke-linecap="round"/></pattern>`, fill: `url(#${id})` };
}
export function batik(k, rot = 0, [ox, oy] = [0, 0]) {     // diagonal bands: indigo with blossoms, gold lines, brown with leaves
  const id = uid("s"), w = .62 * k, h = .44 * k, q = (v) => R1(v * k);
  return { def: `<pattern id="${id}" width="${R1(w)}" height="${R1(h)}" patternUnits="userSpaceOnUse" patternTransform="translate(${R1(ox)} ${R1(oy)}) rotate(${R1(rot)})"><rect width="100%" height="100%" fill="${M.sarong}"/><rect width="${q(.26)}" height="100%" fill="${M.sarongB}"/><path d="M${q(.005)} 0V${q(.5)}M${q(.265)} 0V${q(.5)}M${q(.3)} 0V${q(.5)}M${q(.585)} 0V${q(.5)}" stroke="${M.sarongL}" stroke-width="${q(.018)}"/><path d="M${q(.13)} ${q(.05)}l${q(.045)} ${q(.06)}l${q(-.045)} ${q(.06)}l${q(-.045)} ${q(-.06)}ZM${q(.13)} ${q(.27)}l${q(.045)} ${q(.06)}l${q(-.045)} ${q(.06)}l${q(-.045)} ${q(-.06)}ZM${q(.35)} ${q(.18)}q${q(.02)} ${q(-.11)} ${q(.18)} ${q(-.13)}q${q(-.02)} ${q(.12)} ${q(-.18)} ${q(.13)}ZM${q(.35)} ${q(.4)}q${q(.02)} ${q(-.11)} ${q(.18)} ${q(-.13)}q${q(-.02)} ${q(.12)} ${q(-.18)} ${q(.13)}Z" fill="${M.sarongL}" opacity=".85"/></pattern>`, fill: `url(#${id})` };
}
const cloth = (P, C, base, inside = "", w = 0, inkP2 = null) => { const d = typeof P === "string" ? P : path(P); return fillP(d, base) + (C ? fillP(d, C.fill) : "") + clipped(d, inside) + (w ? inkP(inkP2 ? path(inkP2, false) : d, w) : ""); };

// an arm in her sleeve: shoulder -> elbow -> wrist (px), one soft tube; the hand of the cast on the wrist
function arm(S, El, Wr, k, o) {
  const C = sample([S, L2(S, El, .55), [El[0], El[1]], L2(El, Wr, .45), Wr], 4), n = C.length - 1, W = (s) => k * (s < .5 ? lerp(o.w0 ?? .185, .165, s * 2) : lerp(.165, .15, (s - .5) * 2)), T = tubePts(C, W, { tip: false, root: !o.open }), h = C.length, dir = Math.atan2(Wr[1] - El[1], Wr[0] - El[0]) / D, lw = LW(k);
  const L = T.slice(0, h), R = T.slice(h, 2 * h).reverse(), low = o.shade === "L" ? L : R, up = low === R ? L : R, inn = low.map((p, i) => L2(p, up[i], .34)), d = path(T);
  const cuff = [L2(L[n - 1], L[n], .1), L2(R[n - 1], R[n], .1)], F = blouse(k, dir, S);
  let s = F.def + fillP(d, M.blouse) + fillP(d, F.fill) + clipped(d, fillP(path([...low, ...inn.reverse()]), M.blouseD, .62) + stroke(up.slice(2, -2).map((p, i) => L2(p, low[i + 2], .16)), .05 * k, M.blouseL, .7) + (o.folds ?? [.42, .52]).map((v, i) => { const j = Math.round(v * n); return stroke([L2(L[j], R[j], .95), L2(L[j - 1], R[j - 1], .6), L2(L[j - 1], R[j - 1], .3 + i * .1)], .016 * k, M.blouseD); }).join("") + stroke([cuff[0], L2(cuff[0], cuff[1], .5), cuff[1]], .02 * k, M.blouseD));
  s += inkP(o.open ? path([...L.slice(o.open), [...L[n], 1], [...R[n], 1], ...R.slice(o.open).reverse().slice(1)], false) : d, lw);
  const sk = mamaSkin(o.state ?? 0), hd = LZH.hand(o.pose ?? "relax", { x: Wr[0] + Math.cos(dir * D) * .04 * k, y: Wr[1] + Math.sin(dir * D) * .04 * k, k, size: "woman", side: o.side ?? 1, aim: o.aim ?? dir, fdir: dir, skin: { f: sk.f, s: sk.s, l: sk.l }, to: o.to, u: o.u, owner: `mom.${o.name ?? "R"}`, touch: true, lw: lw });
  if (o.log !== false) logArm({ owner: `mom.${o.name ?? "R"}`, shoulder: S, elbow: El, wrist: Wr, headH: k, headW: .84 * k, handLen: .58 * k, sleeveW: .37 * k, cuff: Wr, fore: o.fore ?? 1, holding: true, edge: o.edge });
  const hs = ownIds(hd.svg), bare = o.bare ? ownIds(LZH.hand(o.pose, { x: Wr[0], y: Wr[1], k, size: "woman", side: o.side ?? 1, aim: o.aim ?? dir, fdir: null, skin: { f: sk.f, s: sk.s, l: sk.l }, lw }).svg) : ""; return { svg: hs + s, sleeve: s, handSvg: bare || hs, hand: hd };
}
// the open neck: skin, two bands that cross low
function collar(P, k, SK, [l, m, r], [nl, nr], lw) {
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
  const El = L2([1.26, .26], [.8, .62], h), Wr = L2([1.72, -.2], [.52 + sw * .6, 1.0], h), A = arm(P(.82, .1), [x + (El[0] + via) * k, y + El[1] * k], h > .02 ? [x + (Wr[0] + via) * k, y + Wr[1] * k] : P(...Wr), k, { state: o.state, pose: "rest", to: "relax", u: h, side: 1, aim: lerp(8, 97 + sw * 200, h), name: "L", fore: .55, folds: [.4, .5], shade: "R" });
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

const POSES = { bed, side, face }, REST = { bed: [915, 1030, 150], side: [250, 1110, 190], face: [560, 960, 640] };
export function mamaLying(pose, st = {}) {
  if (!POSES[pose]) throw new Error(`ty-mama: no pose "${pose}" (have bed, side, face)`); const [x, y, k] = REST[pose], r = POSES[pose]({ ...st, x: st.x ?? x, y: st.y ?? y, k: st.k ?? k });
  return { back: r.head.back, front: r.body + r.head.front, hands: r.hands, svg: r.head.back + r.body + r.head.front + r.hands, at: { ...r.at, head: r.head.at } };
}
void line; void blob; void mix; void E;
