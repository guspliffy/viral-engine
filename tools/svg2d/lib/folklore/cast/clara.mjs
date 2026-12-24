// CLARA, the dead daughter (Nobody touches her neck). Designed + coded by Opus (creative director), 24 Dec 2026, from clara-turn-v3b + key-i2-v2 (Jonny's OK).
// ============================== USAGE ==============================
//   import { claraBack, claraFront, neckBare, lag, turnSteps, breathAt } from "./folklore/cast/clara.mjs";      GB.resetIds() + GB.mood() first, once per frame
// HER RULE: body and head are two things. head: { turn 0..180 (0 = as the body, 180 = over her own spine), tilt -30..95 (+ = crown to SCREEN LEFT, 90 = on the shoulder), nod (+ chin down, - far back), slip (px sideways, or [dx, dy]) } NEVER moves the body by a pixel.
//   x, y, k = her head at REST (upright; GP numbers), k = px crown to chin. Where the head really is now: at.head. The neck between bends, gets longer and wrings itself (wring 0..1 follows turn).
// claraBack({ x, y, k, head, pose: "sit" | "stand", ... }) -> { back, body, front, svg, at }        layers: back (hair + arms behind the body), body, front (head, scarf, hair, hands)
//   sit    x, y, k of GP (BACK, BED.sit, CELL, HANDS); seat = px of the mattress (GP seat): the gown lies on it
//   stand  instead of y: feet: [px of the floor], x = her axis, k = px per head, tall 4.3 (heads from neck to floor), bend 0..1 (under the beam, default 1). Head hangs at the left by itself (tilt 84). BED far = { x: 560, feet: 1330, k: 165 }, near = { x: 600, feet: 1560, k: 255 }
//          step: { u 0..1, leg: "L" | "R", stride 1 } one step BACKWARDS, heel first; next step = the other leg, u from 0 again (grow k and feet between: the shot does it). walk: { u, leg } = away from us (26, turn 180: the face looks back). swing px = extra sway of the hem
//   scarf: "yellow" | null (null = bare neck: folds, marks, hair wound round it)      marks 0..1      frost 0..1, stiff 0..1 (cell)      breath 0..1 = breathAt(t) (0 in shot 24!)
//   ARMS   armOver 0..1 (8, 9: one arm over the top holds the head)      hold: "one" | "two" | null + holdU 0..1 (the way up; hands follow the head: 12, 19)      reachBack 0..1 + at: { hand: [x, y] } (a hand behind her back, open)      else they hang
//          one arm state at a time per arm; go to 0 before another one starts. holdSide / overSide / reachSide "L" | "R" (SCREEN sides)
//   FACE   expr "stare" (24) | "kind" (25) | "shut" | "dead" | [a, b, 0..1] (stare -> kind over .6 s: same eyes)      look [x, y] -1..1      talk 0..1      dark 0..1 (half of the face black; 24 = 1, 25 -> 0)      cheekLift 0..1 + veil 0 + tuck 1 (34, turn 72: cheek and lashes only. Give cheekLift, also as 0, in EVERY frame of 34: it takes eye hollow, nose and mouth away)
//          "kind", "shut", "dead" = 24 years old, no lines; "stare" keeps every line and the dry skin
//   HAIR   one wet mass, strands and loose hairs. late: headFn(t - .15) values { turn, tilt } (ends drag behind; lag() gives it)      veil 0..1 locks across the face (default: while turning, gone at 180)      sway px      tuck 0..1
//   light: [{ from: [x, y], col, a }] unit vector to the lamp; default from the mood ("love": candle left below, moon right)      dir 1 | -1 which way round (1 = the face comes from SCREEN LEFT, same turn as in shot 1)
//   at { head, handL, handR, hand, wristL.., shoulderL, shoulderR, neck, back, side, base, hem, footL, footR, crown, chin, cheekL, cheekR }
// claraFront({ x, y, k, head, bow, ... }) -> { back, front, svg, at }      13B, 14, 17A, 18, 22, 23 and the coffin (1, 2). ORDER: mother's body, C.back, C.front, mother's hands. (C.front = C.under + C.over: over = only the raised hands, so the mother's hand can lie between, 14)
//   mask 0..1 (default 1: black shadow + hair down to below the nose: HER EYES ARE NEVER SEEN; coffin: 0)      veil (default = mask)      lie 0..1 (coffin: hair on the pillow)      talk, tremble 0..1 + t (lips)
//   bow: { x, y, k, tight, open, col, pull } like SC.bow (GP bow); null = bare      wring 0..1 (default .15 with bow, .75 bare)      marks 0..1 (default: hidden under the scarf until it opens)
//   HANDS  catch 0..1 (hand flies up, palm under the jaw on the falling side, mouth stays free, half of the hair leaves the face, 13B)      chinUp 0..1 (two fingers push the chin, 17A)      grab 0..1 (both hands, 18)      reachBack 0..1 (hand over her own shoulder to at.hand, 14)      hands: "lap" | "none" (coffin)
//          catchSide / chinSide / reachSide "L" | "R" (screen; default catch = side the head falls to, chinUp "R", reachBack "R" = the mother's side)
//   at { ..., mouth, chin, jawL, jawR, knot, endL, endR, shoulderL, shoulderR }
// neckBare({ x, y (middle of the neck), k, wring .75, marks 1, light }) -> { svg, at }      close-up: chin in shadow, throat, folds, four ovals and one, collar
// lag(headFn, t, { delay .12 }) -> { turn, tilt, nod, slip, late }      headFn(t) = where the head SHOULD be: it comes .25 s late, rolls past, stops with a jerk. claraBack({ head: H, late: H.late })
// turnSteps(t, { n 5, deg 36, move .28, stop .22 }) -> deg (shot 24, 32, 34: small overshoot at every stop)      breathAt(t) -> 0..1 once every 4 s
// ===================================================================
import * as GB from "../../legend-gb-look.mjs";
import * as SC from "../../legend-gb-scarf.mjs";
import * as GR from "../../legend-gb-grip.mjs";
import { follow } from "../stock/life.mjs";
import { claraHead, lightOf, skinTone } from "./clara-head.mjs";
import { neckOf, drawNeck } from "./clara-neck.mjs";
import { claraBack } from "./clara-back.mjs";
import { M, INK, lerp, clamp, mix, sm, rnd, D2R, add, lp, curve, fill, line, clip, rim, taper, LW, form, poly, specks, wrap, twice, grid } from "./clara-ink.mjs";
export { claraBack, claraHead };

export const breathAt = (t) => { const u = (((t % 4) + 4) % 4) / 4; return u < .4 ? sm(0, .4, u) : 1 - sm(.4, .85, u); };
export function turnSteps(t, { n = 5, deg = 36, move = .28, stop = .22, over = 3.2 } = {}) { if (t <= 0) return 0; const c = move + stop, i = Math.min(n - 1, Math.floor(t / c)), v = t - i * c, u = clamp(v / move); const e = u < 1 ? u * u * (3 - 2 * u) : 1, z = v - move * .86; return deg * (i + e) + (z > 0 ? over * Math.sin(Math.min(1, z / .13) * Math.PI) * Math.exp(-z * 9) : 0); }
export function lag(headFn, t, o = {}) {
  const d = o.delay ?? .12, vec = (s) => { const h = headFn(Math.max(0, s)), q = Array.isArray(h.slip) ? h.slip : [h.slip ?? 0, 0]; return [h.turn ?? 0, h.tilt ?? 0, h.nod ?? 0, q[0], q[1]]; }, at = (s) => follow(vec, s - d, { hz: o.hz ?? 1.9, damp: o.damp ?? .36 }), a = at(t), b = at(t - .13);
  return { turn: a[0], tilt: a[1], nod: a[2], slip: [a[3], a[4]], late: { turn: b[0], tilt: b[1] } };
}

export function claraFront(o = {}) {
  const { x = 470, y = 790, k = 420, talk = 0, t = 0, frost = 0 } = o, h = { turn: 0, tilt: 0, nod: 0, slip: 0, ...(o.head ?? {}) }, L = lightOf(o.light), lw = LW(k), mask = o.mask ?? 1, B = (u, v) => [x + u * k, y + v * k], Q = (l) => l.map(([u, v]) => B(u, v)), W = (n) => Math.max(1.2, lw * n), bw = o.bow === undefined ? {} : o.bow, br = o.breath ?? 0;
  const N = neckOf({ x, y, k, front: true, turn: h.turn, tilt: h.tilt, slip: h.slip, wring: o.wring ?? (bw && !((bw.open ?? 0) > .6) ? .15 : .75) + 0, dir: 1, baseY: 1.14 }), trem = (o.tremble ?? 0) * (.5 + .5 * Math.sin(t * 47)) * .3;
  const H = claraHead({ x: N.head[0], y: N.head[1], k, body: "front", turn: h.turn, tilt: h.tilt, nod: h.nod, expr: o.expr ?? (mask > .5 ? "shut" : "dead"), look: o.look, talk: clamp(talk + trem), mask, veil: (o.veil ?? mask) * (1 - .5 * sm(0, .7, o.catch ?? 0)), light: o.light, frost, late: o.late, sway: o.sway, lie: o.lie, tuck: o.tuck ?? (o.lie ? 1 : .3), hairLen: o.hairLen ?? 1, neckBase: N.base });
  const G = GR.sleeveOf("clara"), clean = o.lie ? 1 : 0, gown = mix(G.b, G.s, .12), gS = mix(G.s, G.b, .1), gL = G.l, gD = G.d, rims = L.map((l) => ({ d: [-l.from[0] * k * .022, -l.from[1] * k * .022], col: l.col, a: l.a ?? .8 })), at = {};
  // ---- the gown from the front
  grid(2);
  const up = -.02 * br, half = [[.21, 1.04 + up], [.34, 1.13 + up], [.55, 1.2 + up], [.72, 1.28 + up], [.78, 1.42 + up], [.68, 1.66], [.6, 1.95], [.6, 2.4], [.72, 3.1]], mirH = half.map(([u, v]) => [-u, v]), dG = curve(Q(half)) + curve(Q(mirH.slice().reverse())).replace("M", "L") + "Z", Fm = form(dG);
  const cr = (l, w, s = 1) => { const p = Q(l); return fill(taper(p, [k * .004, k * w, k * .004]), gS) + line(curve(p), W(.5), gD, .9 * s); };
  let g = fill(curve(Q([[.3, 1.1], [.4, 1.6], [.34, 2.2], [.42, 3.2], [1, 3.2], [1, 1.2]]), true), gS, .75) + fill(curve(Q([[-.12, 1.3], [.0, 1.75], [-.08, 2.3], [-.02, 3.2], [.14, 3.2], [.1, 2.3], [.13, 1.7]]), true), gS, .7);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g += line(curve(Q([[s * (.1 + i * .075), 1.28 + .02 * i], [s * (.1 + i * .07), 1.6], [s * (.1 + i * .066), 1.98]])), W(i ? .4 : .7), gD, .85) + (i < 3 ? line(curve(Q([[s * (.135 + i * .072), 1.3], [s * (.134 + i * .068), 1.6], [s * (.13 + i * .065), 1.95]])), k * .011, gL, .9) : "");
  g += cr([[-.7, 1.5], [-.55, 1.62], [-.42, 1.92]], .024) + cr([[.7, 1.5], [.56, 1.64], [.44, 1.96]], .024) + cr([[-.5, 2.1], [-.36, 2.5], [-.4, 3.0]], .03) + cr([[.46, 2.1], [.3, 2.5], [.34, 3.0]], .03) + cr([[-.14, 2.12], [-.18, 2.5], [-.12, 3.0]], .024) + cr([[-.62, 1.3], [-.66, 1.4], [-.62, 1.54]], .014);
  g += line(curve(Q([[-.6, 2.04], [-.2, 2.1], [.2, 2.1], [.6, 2.04]])), W(2.6), INK) + line(curve(Q([[-.6, 2.04], [-.2, 2.1], [.2, 2.1], [.6, 2.04]])), W(1.4), M.lace);
  if (!clean) for (let i = 0; i < 16; i++) { const p = B((rnd(i, 31) - .5) * 1.3, 1.35 + 1.5 * rnd(i, 32) ** .7), z = k * (.012 + .05 * rnd(i, 33) ** 2); g += fill(curve(Array.from({ length: 6 }, (_, j) => [p[0] + Math.cos(j) * z * 1.4 * (.6 + .8 * rnd(i, j)), p[1] + Math.sin(j) * z * (.6 + .8 * rnd(j, i))]), true), M.earthy, .5); }
  if (frost) g += specks(Array.from({ length: Math.round(70 * frost) }, (_, i) => [...B((rnd(i, 81) - .5) * 1.4, 1.15 + 1.4 * rnd(i, 82)), k * (.003 + .008 * rnd(i, 83) ** 2)]), M.frost, .85);
  // the open neckline: collar bones, the stiff collar stands away
  const nk = form(curve(Q([[-.32, 1.1], [-.16, 1.02], [0, 1.0], [.16, 1.02], [.32, 1.1], [.2, 1.24], [.09, 1.34], [0, 1.42], [-.1, 1.33], [-.21, 1.23]].map(([u, v]) => [u, v + up])), true)), dead = skinTone(), S1 = mix(M.deadS, M.dead, .12);
  const chest = nk.defs + nk.fill(dead) + nk.clip(fill(curve(Q([[.16, 1.2], [.08, 1.28], [.02, 1.42], [.3, 1.38], [.34, 1.14]]), true), S1) + [-1, 1].map((s) => line(curve(Q([[s * .035, 1.185], [s * .12, 1.15], [s * .27, 1.13]])), W(.6), M.deadD) + line(curve(Q([[s * .05, 1.165], [s * .13, 1.13], [s * .25, 1.112]])), k * .014, M.deadL, .95)).join("") + line(curve(Q([[-.13, 1.22], [-.09, 1.26], [-.1, 1.31]])), W(.4), M.vein) + line(curve(Q([[.0, 1.27], [.01, 1.33], [-.005, 1.38]])), W(.35), M.deadD, .8)) + nk.ink(lw * .6, 5);
  const lap = (s) => { const f = form(curve(Q([[s * .2, 1.0], [s * .31, 1.06], [s * .39, 1.16], [s * .3, 1.27], [s * .15, 1.38], [s * .015, 1.46], [s * .08, 1.33], [s * .18, 1.22], [s * .24, 1.12]].map(([u, v]) => [u, v + up])), true, .13)); return f.defs + f.fill(mix(gown, gL, .5)) + f.clip(fill(curve(Q([[s * .2, 1.12], [s * .28, 1.16], [s * .15, 1.36], [s * .02, 1.46], [s * .1, 1.3]]), true), gS, .9)) + f.ink(lw * .65, 6 + s); };
  let body = Fm.defs + Fm.fill(gown) + Fm.clip(g + rims.map((r) => rim(dG, r.d, r.col, r.a)).join("")) + line(curve(Q(half)) + curve(Q(mirH)), lw) + chest; const laps = lap(-1) + lap(1); grid();
  // ---- arms and hands: elbows always stay low and outside
  const hands = { front: "", low: "" }, ta = h.tilt * D2R, hp = (u, v) => [N.head[0] + (u * Math.cos(ta) + v * Math.sin(ta)) * k, N.head[1] + (-u * Math.sin(ta) + v * Math.cos(ta)) * k], nodY = -.42 * sm(0, 70, -h.nod), fallS = h.tilt > 0 || (Array.isArray(h.slip) ? h.slip[0] : h.slip) < 0 ? "L" : "R";
  const J = { catch: o.catch ?? 0, chinUp: o.chinUp ?? 0, grab: o.grab ?? 0, reachBack: o.reachBack ?? 0 }, sideOf = { catch: o.catchSide ?? fallS, chinUp: o.chinSide ?? "R", reachBack: o.reachSide ?? "R" }, sh = { L: B(-.66, 1.42 + up), R: B(.66, 1.42 + up) };
  const patch = (s) => Fm.clip(fill(curve(Q([[s * .4, 1.17], [s * .62, 1.2], [s * .8, 1.32], [s * .8, 1.5], [s * .56, 1.62], [s * .42, 1.4]]), true), gown));
  for (const S of ["L", "R"]) {
    if (o.hands === "none" && !Object.values(J).some((v) => v > 0)) { const s = S === "L" ? -1 : 1; const a0 = GR.bentArm({ root: sh[S], elbow: B(s * .9, 2.3), wrist: B(s * .84, 3.2), patch: patch(s), w: [k * .19, k * .13, k * .14], end: .98, sleeve: { b: gown, s: gS, l: gL, d: gD }, torn: false, lw, seed: 4 + s, shade: s, lights: L, owner: "clara." + S, headH: k, log: { creature: true, edge: true } }); hands.low += a0.upper + a0.lower; continue; }
    const s = S === "L" ? -1 : 1, rest = { w: B(s * .2, 2.52), e: B(s * .98, 2.3), ang: 90 + s * 62, pose: "hang" }; let kind = null, u = 0;
    if (J.grab > 0) { kind = "grab"; u = J.grab; } for (const q of ["catch", "chinUp", "reachBack"]) if (!kind && J[q] > 0 && sideOf[q] === S) { kind = q; u = J[q]; }
    const u2 = sm(0, 1, u); let w = rest.w, e = rest.e, ang = rest.ang, pose = "hang", kh = k * .62, flip = s;
    if (kind) {
      const go = { catch: () => ({ w: add(hp(s * .5, .66), [s * .12 * k, .2 * k]), e: B(s * 1.1, 2.12), ang: -90 - s * 17 - h.tilt * .8, pose: "hold" }), chinUp: () => ({ w: add(hp(s * .06, .5 + nodY), [s * .16 * k, .56 * k]), e: B(s * 1.0, 2.2), ang: -90 - s * 15, pose: "two" }), grab: () => ({ w: add(hp(s * .4, .3 + nodY * .6), [s * .16 * k, .34 * k]), e: B(s * 1.16, 1.98), ang: -90 - s * 16 - h.tilt, pose: "hold" }), reachBack: () => { const g0 = o.at?.hand ?? B(s * .72, 1.04); return { w: add(g0, [s * .1 * k, .26 * k]), e: B(s * 1.08, 2.02), ang: -90 - s * 30, pose: "flat" }; } };
      const goal = go[kind](), from = kind === "grab" && J.chinUp > 0 && sideOf.chinUp === S ? { ...go.chinUp(), pose: "two" } : { ...rest, pose: "hang" };   // from the chin the hand goes straight up to the head, not over the lap
      const arc = Math.sin(Math.PI * u2) * .1 * k; w = add(lp(from.w, goal.w, u2), [s * arc, 0]); e = lp(from.e, goal.e, u2);
      // the hand keeps its angle to the forearm on the way: a wrist never folds back
      const dir = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / D2R, w180 = (v) => ((v % 360) + 540) % 360 - 180, o0 = w180(from.ang - dir(from.e, from.w)), o1 = w180(goal.ang - dir(goal.e, goal.w)); ang = dir(e, w) + o0 + (o1 - o0) * u2; pose = [from.pose, goal.pose, u2]; flip = lerp(1, -1, u2) > 0 ? s : -s;
    }
    const owner = "clara." + S, hd = GR.hand({ at: w, ang, k: kh, pose, flip: kind ? -s : -s, col: { ...GR.skinOf("dead"), b: dead }, fore: lp(e, w, .62), foreW: k * .08, lw: lw * 1.05, lights: L, owner, headH: k, log: { touch: kind ? { id: "clara", at: N.head } : undefined } }); void flip;
    const ar = GR.bentArm({ root: sh[S], elbow: e, wrist: w, patch: patch(s), w: [k * .19, k * .125, k * .15], end: .84, sleeve: { b: gown, s: gS, l: gL, d: gD }, torn: !clean, lw, seed: S === "L" ? 4 : 7, shade: s, lights: L, owner, headH: k, log: { creature: true }, extra: clean ? null : (a) => fill(curve([a(.84, .8), a(.9, -.2), a(1, -.8), a(1, .9)], true), M.earthy, .55) });
    hands.low += ar.upper; hands[kind ? "front" : "low"] += hd.svg + ar.lower; at["hand" + S] = hd.at.palm; at["wrist" + S] = w; at["tip" + S] = hd.at.tip;
  }
  // ---- neck, bow, head
  const bo = bw ? SC.bow({ x, y: y + 1.07 * k, k: 1.24 * k, lights: L.map((l) => ({ ...l, a: (l.a ?? .8) * .7 })), col: "yellow", earth: clean ? 0 : .7, ...bw, neck: bw.neck ?? .215 * k / (bw.k ?? 1.24 * k) }) : { back: "", front: "", at: {} };
  const neck = drawNeck(N, { marks: o.marks ?? (bw ? sm(.25, .5, bw.open ?? 0) : 1), light: o.light, frost }), dk = mask > .02 ? fill(curve(N.front ? [N.at(.7, -1.1), N.at(.62, -.3), N.at(.68, .4), N.at(.6, 1.1), N.at(1, 1.1), N.at(1, -1.1)] : [], true, .1), GB.E.mouth, .5 * mask) : "", [n1] = twice(neck);
  void clip; void poly;
  const headS = o.onlyNeck ? "" : H.front, back = (o.onlyNeck ? "" : H.back) + bo.back, front = body + hands.low + n1 + (o.onlyNeck ? "" : dk) + laps + (h.nod < -25 ? headS + bo.front : bo.front.length && (bw.over ?? false) ? headS + bo.front : headS + bo.front) + hands.front;
  Object.assign(at, H.at, bo.at, { head: N.head, mouth: H.px(0, .3), neck: N.at(.45, 0), shoulderL: B(-.55, 1.2), shoulderR: B(.55, 1.2) }); at.hand = at["hand" + (J.reachBack > 0 ? sideOf.reachBack : J.catch > 0 ? sideOf.catch : "R")];
  return { back: wrap(back), front: wrap(front), svg: wrap(back + front), get under() { return wrap(front.slice(0, front.length - hands.front.length)); }, get over() { return wrap(hands.front); }, at, head: H, neck: N, bow: bo };
}
export const neckBare = (o = {}) => { const k = o.k ?? 640, r = claraFront({ ...o, x: o.x ?? 540, y: (o.y ?? 1010) - .74 * k, k, bow: null, wring: o.wring ?? .75, hands: "none" }); return { svg: r.svg, at: r.at }; };
