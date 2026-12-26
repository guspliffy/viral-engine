// What are you eating, Grandma?: ALL CLOSE-UP HANDS, one function per shot (T1, 26 Dec 2026). Built from tg-hands.mjs (her hand, the children's hand) and tg-tail.mjs.
// ============================== USAGE ==============================
//   import * as TC from "./folklore/cast/tg-closeups.mjs";   TL.resetIds(), TL.mood() first. Every function is pure in (state, t) and returns { back, front, svg, at } in px of its TP view. svg = everything; back / front when something goes between.
//   COPY THE CALLS WITH THEIR TIMES from tg-hands-proof.mjs MOVES. Things in the hands (peanut, teeth, thread, bow) are drawn here with P1's functions: don't draw them again. NOT drawn: bowl, glass, lamp, rail, faces, table.
//   nut8({ lay 0..1, close 0..1 (finger by finger), away 0..1 (her hand pats and goes), open 0..1, shade 0..1 (the shadow of the fingers runs over palm and thing), t })      NUT, 8. Until open the thing is only a dark shape. -> girl, gran (svg parts), at.nut, at.fist
//   edge9({ hand 0..1 (comes down), beckon 0..1, small 0..1 (his hand comes up: 1 = at her palm, back to 0), laid 0 | 1 (switch it while small = 1), up 0..1 (closes, goes up), thing: "nut" | "teeth", claws, kidFrom [x, y] (where his fingertips start), arm: (wrist) => ({ from, via }) (his shoulder and elbow: the sleeve goes on whole, no fade), drop 0..1 (after laid: his fingers open and sink under her palm; default at once), t })      EDGE, 9, 27B
//   feed({ view: "BOYF" | "UNDER" | "TWO" | "TWIG" | "FACEDOWN", at: [x, y, w] (instead of the view's ghand), u 0..1 (comes down), open 0..1 (0 fist), claws 0..1 | [first, 2nd, 3rd, little, thumb], take 0..1 (moves to `to` and closes on it),
//         to: [x, y] (the thing: a peanut in his fingers or in the bowl; each view has a default), has 0 | 1 (she holds it: switch it at take = 1 and leave out P1's / K1's nut in the same frame), nut: { ang, seed }, nutW, up 0..1 (goes, with it), t })
//         palm up, claws towards his cheek; with claws they are pincers, without them finger tips.   clawCheek(o) = feed({ view: "BOYF", ...o }), 11, 28.   10B, 15, 19 the same with their view.
//   bowlHand({ u 0..1 (0 = above the frame, 1 = finger tips at `to`), to: [x, y], take 0 | 1, nut: { w, ang, seed }, t })      BOWL, 12, 20, 26B: to and nut from PR.bowl().at(i); take = 1 while the bowl shows one less.
//   finger12({ to: [x, y], press 0..1, t })      his counting finger, its tip on `to`
//   ankle({ snap 0..1 (0 .. .6 feels its way down, .6 .. 1 whips round in 4 frames; 1 = holds him), tighten 0..1, tip 0..1 (rolls in with pleasure), offer 0..1 (28T: the tip lies there like a gift), t, foot: {...}, hem })      ANKLE. -> tail, foot, at.tip
//   foot({ at: [x, y, length], crumple 0..1, hem, curl 0..1 (toes), stand: 4.3 (the trouser leg goes straight up that many foot lengths, instead of to the knee, and melts into the dark) })      his bare foot alone. 35: { at: TP.VIEWS.TALL.foot, stand: 4.3 }
//   thread17({ wind 0..1 (two windings), bow 0..1, t })      THREAD: draws the girl's hand and sleeve, both big hands, thread and bow
//   lipsHand({ hold 0..1 (comes in from the left), take 0..1 (the nut is gone from .5 on, fingers open), t })      LIPS: draw it OVER her lower lip, UNDER her upper lip while take < .5. at.pinch = the peanut
//   tableFingers({ u 0..1, grab 0..1, to: [x, y], t })      TABLE: draw after table and glass
//   wristGrab({ u 0..1, at: [x, y], w, dir, from: [x, y, half, deg] = G1's at.cuffL / cuffR, t })      BEDOUT: back, K1's arm, front
//   door37({ u 0..1 (the arm pushes the door), flat 0..1, t })      SHUT: over everything; the arm comes in over us from the upper left, two elbows
//   claw38({ u 0..1, t })      LAST: over her face, behind the boy's hand
//   eat35({ view: "TALL" | "END", chew 0..1 (= x.chew.pulse), flick 0..1 (36: the bitten end twitches), lower 0..1 (36B: she lets it sink), mouth: [x, y] = G1's at.mouth, cuffL, cuffR (G1's), elbowL, elbowR [x, y] (36: the elbows rest out on the quilt, so the wrist does not fold), slack: [[x, y], ...] (TALL: another way on the floor, from the rail on), let 0..1 (END: the hands open), drop 0..1 (the tail falls on the quilt), slide 0..1 (it goes over the edge), cam (TALL: camera px, leaves out what is not seen; needed for the weight), t })
//         back = the tail (G1's teeth go over it), front = both hands. One unbroken line: bitten end, hand, mouth, hand, blanket, rail, floor, loose loop.
//   wind24({ u (counts up all the time: 1 = both hands once), tight 0..1, loose 0..1, fromL, fromR = G1's cuffs, t })      WIND: hands, thread and the thread pulled in so far. Keep u continuous.
//   Weight KB: thread17 210, eat35 230-310 with cam (no cam 320), END 220, wind24 150, nut8 130, ankle 100, feed 95, edge9 90-170, wristGrab 65, kid hands 45.
import * as TL from "../../legend-tg-look.mjs";
import * as TP from "../../legend-tg-plan.mjs";
import * as PR from "../../legend-tg-props.mjs";
import { gHand, kidHand, reach, aim, solve, GRAN, KID, f1, ss, l2, pol, dist, path, strokeIn, fill, lightDir, inkW, caps, kSkin, D } from "./tg-hands.mjs";
import { tail } from "./tg-tail.mjs";
import { logLeg } from "../../limbs.mjs";
const { M, E, clamp, lerp, mix, hash } = TL, V = TP.VIEWS;
const nutIn = (p, w, ang = 20, seed = 4) => PR.peanut({ x: p[0], y: p[1], w, ang, seed });
const breathe = (t, a = 3, s = 0) => [a * Math.sin(t * 1.3 + s), a * 0.8 * Math.sin(t * 1.7 + s * 2)];
const tremor = (t, a, s = 0) => [a * (Math.sin(t * 43 + s) * 0.6 + Math.sin(t * 71 + s * 2) * 0.4), a * (Math.sin(t * 53 + s * 3) * 0.6 + Math.sin(t * 89 + s) * 0.4)];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const step4 = (u, i) => ss(i * 0.22, i * 0.22 + 0.32, u);

// a painted form with ink that swells, shadow and light side
function form(d, col, w, inside = "", mv = null) { const id = TL.uid("c"), L = lightDir(), m = mv ?? [L[0] * w * 3, L[1] * w * 3]; return `<g fill="${E.ink}" stroke="${E.ink}" stroke-width="${f1(w * 2)}" stroke-linejoin="round"><path d="${d}"/><path d="${d}" transform="translate(${f1(w * 0.35)} ${f1(w * 0.45)})"/></g><defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${col.s}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${f1(m[0])}" y="${f1(m[1])}" fill="${col.f}"/>${inside}</g>`; }

// ============================== NUT (8): her daughter's daughter's hand, and what is laid in it
export function nut8({ lay = 0, close = 0, open = 0, away = 0, shade = 0, t = 0 } = {}) {
  const [kx, ky, kw] = V.NUT.khand, gw = V.NUT.ghand[2], sw = tremor(t, 1.4), tuck = 1 - open, cu = [0, 1, 2, 3].map((i) => Math.max(0.12, lerp(0.12, 0.98, step4(close, i)) * lerp(1, 0.1, ss(0.1 * (3 - i), 0.7 + 0.1 * (3 - i), open)))), th = lerp(0.1, 0.95, ss(0.82, 1, close)) * (1 - ss(0, 0.5, open));
  const press = 10 * Math.sin(Math.PI * clamp(lay * 1.0)) * (lay > 0.9 ? 1 : 0), ko = { who: "girl", x: kx + sw[0], y: ky + sw[1] + press, w: kw, dir: -62, side: "palm", hand: "L", curl: [...cu, th], cup: 1.1, from: [-60, 1840], via: [230, 1610], sleeve: 0.02 };
  const K0 = solve(KID, ko), shut = ss(0.35, 0.95, close) * (1 - ss(0.1, 0.75, open)), seat = K0.P([lerp(-0.02, 0.2, shut), 0.04, 0.12]).slice(0, 2), dark = 1 - ss(0.05, 0.5, open), nw = kw * lerp(0.6, 0.4, shut), shell = lay > 0.55 ? nutIn(seat, nw, 24) + (dark > 0.02 ? `<g opacity="${f1(dark * 0.9)}">${fill(caps([[seat[0] - nw * 0.28, seat[1] - nw * 0.12, nw * 0.25], [seat[0] + nw * 0.28, seat[1] + nw * 0.12, nw * 0.23]]), mix(M.nutD, E.ink, 0.55))}</g>` : "") : "";
  // shade: the shadow of her hand and of the closing fingers runs over the palm and takes the thing with it
  const cast = shade > 0.01 ? (() => { const q = [[0.56, -0.36], [0.6, 0], [0.55, 0.36], [lerp(0.5, 0.12, shade), 0.4], [lerp(0.48, -0.2, shade), 0.26], [lerp(0.5, -0.3, shade), 0.02], [lerp(0.5, -0.22, shade), -0.24], [lerp(0.52, 0.1, shade), -0.38]], S = (dx, z) => path(q.map(([a, b]) => K0.P([a > 0.45 ? a : a - dx, b * z, 0.05]).slice(0, 2))); return fill(S(0.07, 1.06), kSkin().s, 0.8 * shade) + fill(S(0, 1), mix(kSkin().s, E.ink, 0.42), Math.min(1, shade * 3)); })() : "";
  const K = kidHand({ ...ko, hold: shell + cast });
  let G = { back: "", front: "", svg: "" };
  if (away < 1) { // she lays it in under her own hand, then pushes finger after finger shut, pats, goes
    const down = ss(0, 0.75, lay), i = clamp(close * 4.2, 0, 3), a = Math.floor(i), b = Math.min(3, a + 1), tipK = l2(K0.at.pads[a], K0.at.pads[b], ss(0.35, 1, i - a)), over = [seat[0] + 6, seat[1] - 14], goal = add(l2(over, add(tipK, [18, -26]), ss(0, 0.26, close)), [lerp(130, 0, down) + 300 * ss(0, 1, away), lerp(-900, 0, down) - 1250 * ss(0, 1, away) - 26 * Math.abs(Math.sin(close * Math.PI * 4)) * (close < 1 ? 1 : 0)]), pin = 1 - ss(0.72, 1, lay) * 0.75, br = breathe(t, 1.5);
    G = reach({ ...aim({ w: gw, dir: 118, side: -152, hand: "R", pinch: pin, curl: [0.2, 0.25, 0.42, 0.5, 0.2], claws: 0, stripes: 0.35 }, "pinch", add(goal, br)), from: [1010 + 200 * away, -260], bend: -0.08, sleeve: 300, stripes: 0.35 });
  }
  return { back: K.back + shell, front: K.front + G.svg, svg: K.svg + G.svg, girl: K.svg, gran: G.svg, at: { nut: seat, fist: K.at.palm } };
}

// ============================== EDGE (9, 27B, C)
export function edge9({ hand = 1, small = 0, laid = 0, up = 0, t = 0, thing = "nut", claws = 0, beckon = 0, kidFrom = null, arm = null, drop = laid ? 1 : 0 } = {}) {
  const [gx, gy, gw] = V.EDGE.ghand, [kx, ky, kw] = V.EDGE.khand, br = breathe(t, 2), y = gy - (1 - ss(0, 1, hand)) * 1100 - ss(0, 1, up) * 1200, grip = ss(0, 0.28, up), teethIn = thing === "teeth", bk = beckon * 34 * Math.max(0, Math.sin(t * 5));
  const go = { x: gx + br[0], y: y + br[1], w: gw, dir: 38, side: -52, hand: "R", open: lerp(0.86, 0.3, grip), curl: grip > 0 ? undefined : undefined, cup: 1.2, claws, wag: [bk, 0, 0, 0, 0], from: [gx - 170, y - 1250], bend: 0.05, joints: undefined, sleeve: 520, stripes: 0.45 };
  const G0 = solve(GRAN, go), seat = G0.P([0.0, -0.02, 0.2]).slice(0, 2), gw2 = gw * 0.62, thingAt = (p) => teethIn ? PR.teeth({ x: p[0], y: p[1], w: 210, ang: -12, open: 0.25 }) : nutIn(p, gw2 * 0.8, -30);
  const G = reach({ ...go, hold: laid ? thingAt(seat) : "" }); let K = null;
  if (small > 0 && up < 1) { const s = ss(0, 1, small), g = add(l2(kidFrom ?? [kx + 60, ky + 640], add(seat, [lerp(10, 26, drop), lerp(-4, 150, drop)]), s), tremor(t, 2)), a = aim({ who: "boy", w: kw, dir: -82, side: -38, hand: "L", pinch: lerp(1, 0.45, drop), curl: [0.3, 0.3, 0.6, 0.7, 0.3], from: [kx + 200, 2080], sleeve: 0.75, wide: 0.86 }, "pinch", g, KID); K = kidHand({ ...a, ...(arm ? arm(solve(KID, a).at.wrist) : { from: [a.x + 210, a.y + 860], via: [a.x + 30, a.y + 430], fadeY: [a.y + 170, a.y + 620] }), hold: laid ? "" : thingAt(g), pose: "pinch" }); }
  return { back: G.back, front: G.front, svg: G.svg + (K ? K.svg : ""), gran: G.svg, boy: K ? K.svg : "", at: { palm: seat, gran: G.at, boy: K?.at } };
}

// ============================== BOWL (12, 20, 26B): straight from above
export function bowlHand({ u = 0, take = 0, t = 0, to = [540, 1080], nut = null, claws = 0 } = {}) {
  const w = V.BOWL.ghand[2], s = ss(0, 1, u), g = add(l2([to[0] + 60, -420], to, s), breathe(t, 1.5)), pin = take ? 1 : lerp(0.35, 0.8, s);
  return reach({ ...aim({ w, dir: 97, side: -126, hand: "R", pinch: pin, gap: take ? 26 : 0, curl: [0.2, 0.25, 0.45, 0.55, 0.2], claws, stripes: 0.45 }, "pinch", g), from: [g[0] + 90, g[1] - 1500], bend: 0.03, sleeve: 420, hold: take ? nutIn(g, nut?.w ?? 120, nut?.ang ?? 20, nut?.seed ?? 4) : "" });
}
export const finger12 = ({ to = [540, 1200], press = 0, t = 0 } = {}) => { const a = aim({ who: "boy", w: 190, dir: -70, side: "back", hand: "R", curl: [0, 0.92, 0.95, 1, 0.9], x: 0, y: 0, pose: "point" }, ["pads", 0], add([to[0], to[1] + 14 - 6 * press], tremor(t, 1.2)), KID); return kidHand({ ...a, from: [a.x - 260, 2100], sleeve: 0.35 }); };

// ============================== ANKLE (13B, 17B, 28T, 35): his foot. o { at: [x, y] middle of the foot, len, hem 0..1 crumple, hemY, flip }
export function foot({ at = V.ANKLE.foot, len = at[2] ?? 420, crumple = 0, hem = true, curl = 0, up = 1.72, stand = false } = {}) {
  const x0 = at[0] - len * 0.5, y0 = at[1] + len * 0.24, P = (x, y) => [x0 + x * len, y0 + y * len], sk = kSkin(), lw = inkW(len * 0.55), L = lightDir(), k = curl;
  const F = [[0.13, -up], [0.05, -0.62], [0.05, -0.42], [0.0, -0.24], [-0.02, -0.1], [0.05, -0.01], [0.2, 0.0], [0.42, -0.035], [0.62, -0.01], [0.78, 0.0], [0.86, -0.05], [0.93, -0.16], [0.9, -0.25], [0.8, -0.3], [0.64, -0.36], [0.5, -0.47], [0.44, -0.62], [0.46, -up]].map((p, i) => i === 0 || i === 17 ? [...P(...p), 1] : P(...p));
  const toes = [[0.955, -0.2 + k * 0.03, 0.082], [0.95, -0.125 + k * 0.03, 0.062], [0.915, -0.082 + k * 0.02, 0.057], [0.868, -0.052, 0.052], [0.815, -0.036, 0.046]], T = toes.map(([x, y, r]) => { const a = P(x - 0.09, y - 0.012), b = P(x + 0.005, y); return caps([[...a, r * len * 1.02], [...b, r * len]]); });
  const inkT = toes.map(([x, y, r]) => { const a = P(x - 0.03, y - 0.005), b = P(x + 0.005, y); return caps([[...a, r * len], [...b, r * len + lw * 0.8]]); });
  let s = fill(caps([[...P(0.1, 0.035), len * 0.03], [...P(0.5, 0.045), len * 0.042], [...P(0.98, 0.03), len * 0.025]]), E.ink, 0.45);      // its shadow on the boards
  s += fill(inkT.join(""), E.ink) + form(path(F), sk, lw, strokeIn([P(0.3, -0.62), P(0.36, -0.45), P(0.5, -0.33), P(0.72, -0.25)], len * 0.045, { col: sk.l, op: 0.8 }) + strokeIn([P(0.32, -0.09), P(0.47, -0.14), P(0.6, -0.08)], len * 0.05, { col: sk.s, op: 0.7 }));
  T.forEach((d, i) => { const [x, y, r] = toes[i]; if (i) s += fill(inkT[i], E.ink); s += fill(d, sk.s) + fill(caps([[...P(x - 0.1, y - 0.012), r * len * 1.04], [...add(P(x - 0.004, y), [L[0] * len * 0.012, L[1] * len * 0.012]), r * len * 0.86]]), sk.f) + strokeIn([P(x - 0.02, y - r * 0.35), P(x + 0.02, y - r * 0.42), P(x + 0.045, y - r * 0.2)], len * 0.018, { col: sk.l }); });
  let h = ""; if (hem) { const c = { f: M.pyj, s: M.pyjS, l: M.pyjL }, y = -1.0 - 0.05 * crumple, b = 1 + 0.07 * crumple, H = [...(stand ? [[...P(-0.2, -stand), 1], P(-0.16, -2.4)] : [[...P(-1.6, -2.3), 1], P(-0.9, -1.95), P(-0.36, -1.72)]), P(-0.13 * b, -1.42), P(-0.1 * b - 0.03 * crumple, -1.24), P(-0.12 * b, y - 0.1), [...P(-0.1 * b, y), 1], P(0.08, y + 0.055), P(0.27, y + 0.075), P(0.46, y + 0.05), [...P(0.62 * b, y - 0.01), 1], P(0.63 * b, y - 0.12), P(0.6 * b + 0.04 * crumple, -1.27), ...(stand ? [P(0.66, -2.2), [...P(0.72, -stand), 1]] : [P(0.68, -1.6), P(0.6, -2.0), P(0.2, -2.45), P(-0.5, -2.85), [...P(-1.6, -3.3), 1]])];
    const f = (a, q, m, w = 0.05) => strokeIn([P(...a), P(...q), P(...m)], len * w, { col: c.s, a: 0.1, b: 0.8 }) + strokeIn([P(...a), P(...q), P(...m)], lw * 0.8, { a: 0.05, b: 0.85 }), pip = [P(-0.13 * b, y - 0.045), P(0.08, y + 0.005), P(0.27, y + 0.025), P(0.46, y), P(0.65 * b, y - 0.055)];
    h = fill(path([P(-0.08, y - 0.02), P(0.27, y - 0.08), P(0.6, y - 0.03), P(0.5, y + 0.06), P(0.27, y + 0.08), P(0.05, y + 0.06)]), mix(c.s, E.ink, 0.6)) + form(path(H), c, lw, fill(path([...(stand ? [[...P(0.5, -stand), 1], P(0.45, -2.2)] : [[...P(-1.6, -3.0), 1], P(-0.3, -2.55), P(0.25, -2.1)]), P(0.48, -1.7), P(0.42, -1.25), [...P(0.5, y + 0.1), 1], [...P(0.9, y), 1], ...(stand ? [[...P(0.9, -stand), 1]] : [[...P(0.9, -3.4), 1], [...P(-1.6, -3.5), 1]])]), c.l, 0.8) + f([-0.12, -1.3], [0.06, -1.25], [0.26, -1.3]) + f([0.62, -1.36], [0.44, -1.28], [0.3, -1.34]) + f([-0.1, -1.15], [0.06, -1.13 + 0.04 * crumple], [0.2, -1.17]) + (crumple > 0.1 ? f([0.62, -1.19], [0.42, -1.15], [0.16, -1.22]) + f([-0.12, -1.42], [0.1, -1.38], [0.34, -1.45]) : "") + f([-0.3, -1.68], [-0.02, -1.72], [0.2, -1.95], 0.07) + f([0.66, -1.75], [0.4, -1.75], [0.12, -1.6], 0.06) + (stand ? "" : f([-0.9, -1.95], [-0.5, -2.15], [-0.2, -2.1], 0.07)) + strokeIn(pip, len * 0.034, { col: E.ink, a: 0, b: 0 }) + strokeIn(pip, len * 0.022, { col: M.pipe, a: 0, b: 0 }), [L[0] * len * 0.12, L[1] * len * 0.05]); }
  if (stand && h) { const id = TL.uid("lg"), a = P(0, -stand)[1], b = P(0, -stand * 0.55)[1]; h = `<linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(a)}" x2="0" y2="${f1(b)}"><stop stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="${f1(x0 - len)}" y="${f1(a - 20)}" width="${f1(len * 3)}" height="${f1(y0 - a + 40)}"><rect x="${f1(x0 - len)}" y="${f1(a - 20)}" width="${f1(len * 3)}" height="${f1(y0 - a + 40)}" fill="url(#${id}g)"/></mask><g mask="url(#${id})">${h}</g>`; }
  logLeg({ owner: "boy.R", fig: "boy", hip: P(0.28, -up - 1), knee: P(0.28, -up), ankle: P(0.25, -0.3), heel: P(0.02, -0.05), toe: P(0.97, -0.1), k: 1, headH: len * 0.95, fwd: [1, 0], edge: true, planted: true });
  return { back: "", svg: s + h, foot: s, hem: h, at: { ankle: P(0.25, -0.7), toe: P(0.97, -0.15), heel: P(0.0, -0.1), r: len * 0.2 } };
}
// snap 0..1: 0 = out of the picture, 0 -> .6 it feels its way down like a snake (give it .5 s), .6 -> 1 it whips round (4 frames). tighten 0..1. tip 0..1: 0 lies loose, 1 rolled in with pleasure. offer 0..1 (28T): the tip lies there like a gift
export function ankle({ snap = 1, tighten = 0, tip = 0.35, offer = 0, t = 0, foot: ft = {}, hem = true } = {}) {
  const w = V.ANKLE.tail, pull = tighten * 10, F = foot({ at: [V.ANKLE.foot[0] - pull * 0.4, V.ANKLE.foot[1] - pull, V.ANKLE.foot[2]], crumple: Math.max(tighten, ss(0.75, 1, snap) * 0.35), curl: tighten, hem, ...ft }), a = F.at.ankle, thr = 1 + 0.03 * tighten * Math.sin(t * 9);
  const g = snap < 0.6 ? lerp(0.09, 0.5, ss(0, 1, snap / 0.6)) : lerp(0.5, 1, Math.pow((snap - 0.6) / 0.4, 1.4)), lift = (1 - ss(0.6, 0.8, snap)), sway = Math.sin(t * 2.3) * 26 * (1 - tighten * 0.7), end = [[a[0] - 212, a[1] + 120], [a[0] - 252, a[1] + 270], [lerp(a[0] - 185, a[0] - 120, offer), a[1] + lerp(420, 470, offer)], [lerp(a[0] - 10, a[0] + 150, offer), a[1] + lerp(520, 540, offer)], [lerp(a[0] + 190, a[0] + 390, offer), a[1] + lerp(530, 500, offer)]];
  const T = tail({ from: [840, -160], via: [[985 + sway, 180], [925 - sway * 0.5, 470 - 60 * lift], [760 + 30 * lift, 790 - 90 * lift]], coil: { at: [a[0] + 4, a[1] - 6], r: F.at.r * thr, loops: 2, tight: lerp(0.05, 1, tighten) }, after: end, w: w * (1 + 0.05 * tighten), grow: g, tip: snap < 1 ? 0.25 * lift : tip * 0.62 * (1 - 0.8 * offer), tipSide: 1, zone: 2.6, wave: 26 * lift + 5 * (1 - tighten), still: [0.45, 1], squeeze: tighten, t });
  return { back: "", svg: F.svg + T.svg, tail: T.svg, foot: F.svg, at: { ...F.at, tip: T.at.tip } };
}

// ============================== THREAD (17A): two big tender hands, one small wrist
export function thread17({ wind = 0, bow = 0, t = 0 } = {}) {
  const [wx, wy, ww] = V.THREAD.wrist, gw = V.THREAD.ghand[2], sw = tremor(t, 1.2), kw = ww / (KID.wr * 2), dir = 14, K = kidHand({ ...aim({ who: "girl", w: kw, dir, side: -150, hand: "L", open: 0.72 }, "wrist", [wx + sw[0], wy + sw[1]], KID), from: [-260, wy + 60], via: [wx - 360, wy - 50], sleeve: -0.62 });
  const turns = 2 * clamp(wind), an = turns * 2 * Math.PI, tie = ss(0, 1, bow), knot = [wx + sw[0], wy + sw[1] - ww * 0.3], orb = [wx - 95 + (Math.cos(an - 2.0) * 75 + 5) * (1 - tie) + 42 * tie, wy - 150 - 95 * Math.sin(an - 2.0) * (1 - tie) + 5 * tie], hold = add(l2([wx + 215, wy - 300], [wx + 75, wy - 150], tie), breathe(t, 2, 2));
  const A = reach({ ...aim({ w: gw, dir: 40, side: -140, hand: "L", pinch: 1, curl: [0.2, 0.25, 0.4, 0.5, 0.2], claws: 0, stripes: 0.45 }, "pinch", orb), from: [-120, 60], bend: 0.1, sleeve: 330 }), B = reach({ ...aim({ w: gw * 0.96, dir: 138, side: -140, hand: "R", pinch: 1, curl: [0.2, 0.25, 0.4, 0.5, 0.2], claws: 0, stripes: 0.45 }, "pinch", hold), from: [1220, 60], bend: -0.1, sleeve: 330 });
  const th = wind > 0 || bow > 0 ? PR.wrist({ x: wx + sw[0], y: wy + sw[1], w: ww * 1.06, ang: dir, turns: Math.max(0.15, turns), bow: tie, end: tie > 0.5 ? undefined : orb, t }) : { svg: "" }, line = PR.thread({ pts: tie < 1 ? [orb, l2(orb, hold, 0.5).map((v, i) => v - (i ? 40 : 0)), hold, [hold[0] + 120, hold[1] - 420], [820, -120]] : [knot, [wx + 160, wy - 330], [830, -120]], w: 9, t });
  return { back: K.svg, front: line + A.svg + B.svg, svg: K.svg + (th.svg ?? th) + line + A.svg + B.svg, at: { knot, a: orb, b: hold } };
}

// ============================== LIPS (22)
export function lipsHand({ hold = 1, take = 0, t = 0 } = {}) {
  const [x, y, w] = V.LIPS.khand, s = ss(0, 1, hold), j = tremor(t, 3.2 * (1 - take)), goal = [lerp(-260, x + 128, s) + j[0] - 40 * ss(0.5, 1, take), y - 60 + j[1] + 26 * ss(0.5, 1, take)];
  return kidHand({ ...aim({ who: "boy", w, dir: -16, side: -40, hand: "R", pinch: lerp(1, 0, ss(0.45, 0.95, take)), gap: 18, curl: [0.3, 0.35, 0.6, 0.7, 0.3].map((q) => lerp(q, 0.22, ss(0.45, 1, take))) }, "pinch", goal, KID), from: [-360, y + 420], sleeve: 0.55, hold: take < 0.5 ? nutIn(add(goal, [34, -6]), 150, -14) : "", pose: "pinch" });
}

// ============================== TABLE (27A)
export function tableFingers({ u = 1, grab = 0, t = 0, to = null } = {}) {
  const [x, y, w] = V.TABLE.khand, s = ss(0, 1, u), e = ss(0, 1, grab), feel = 26 * Math.sin(t * 3.2) * s * (1 - e), px = lerp(x, to?.[0] ?? V.TABLE.glass[0] - 20, e) + feel, tap = [0, 1, 2, 3].map((i) => 12 * Math.max(0, Math.sin(t * 9 - i * 1.1)) * (1 - e));
  const ty = V.TABLE.tableY; return kidHand({ who: "boy", x: px, y: lerp(ty + 330, ty + 84 - 30 * e, s), w: w * 1.45, dir: -90 + 5 * Math.sin(t * 2), side: "back", hand: "R", open: 0.86 - 0.35 * e, wag: [...tap, 0], from: [px - 60, 2060], sleeve: 0.35, pose: "onBar" });
}

// ============================== BEDOUT (16)
export function wristGrab({ u = 1, t = 0, at = V.BEDOUT.wrist, w = V.BEDOUT.ghand[2], dir = 34, from = [150, 760, 40, 60], stripes = 0.45 } = {}) {
  const s = ss(0, 0.7, u), c = ss(0.55, 1, u), o = { w, dir, side: "palm", hand: "R", open: lerp(0.95, 0.24, c), curl: [0, 1, 2, 3, 4].map((i) => lerp(0.05, i === 4 ? 0.66 : 0.7, ss(0.5 + 0.05 * i, 0.85 + 0.05 * i, u))), claws: 0, stripes };
  const p = l2([at[0] - 150, at[1] - 170], [at[0] - w * 0.1, at[1] - w * 0.08], s), H = reach({ ...o, x: p[0], y: p[1], from, bend: 0.1 }); return H;
}

// ============================== SHUT (37): the endless arm
export function door37({ u = 1, flat = 1, t = 0 } = {}) {
  const [x, y, w] = V.SHUT.ghand, s = ss(0, 1, u), px = lerp(x - 260, x, s), f = ss(0, 1, flat);
  return reach({ x: px, y: lerp(y - 60, y, s), w: w * lerp(0.94, 1, f), dir: lerp(-20, -52, f), side: 180, hand: "R", open: lerp(0.7, 1, f), spread: lerp(0.6, 1.25, f), claws: 0.35 * f, stripes: 1, from: [-190, -330], joints: [[lerp(90, 210, s), lerp(330, 250, s)], [lerp(60, 150, s), lerp(850, 800, s)]], long: true, near: 2.6, log: true });
}

// ============================== LAST (38)
export function claw38({ u = 1, t = 0 } = {}) {
  const [x, y, w] = V.LAST.ghand, s = ss(0, 1, u), br = breathe(t, 2.5); return reach({ x: lerp(x + 560, x, s) + br[0], y: lerp(y - 120, y, s) + br[1], w, dir: 168, side: -112, hand: "R", curl: [0.3, 0.36, 0.44, 0.52, 0.3], claws: [ss(0.3, 0.7, u), ss(0.4, 0.8, u), ss(0.5, 0.9, u), ss(0.6, 1, u), ss(0.4, 0.9, u)], stripes: 1, from: [1420, y - 640], bend: -0.24, sleeve: 260 });
}

// ============================== TALL (35) + END (36): the tail in both hands, like corn
export function eat35({ t = 0, chew = 0, view = "TALL", flick = 0, mouth = null, lower = 0, cuffL = null, cuffR = null, cam = null, elbowL = null, elbowR = null, slack = null, let: go = 0, drop = 0, slide = 0 } = {}) {
  const v = V[view], tall = view === "TALL", [lx, ly, lw] = v.ghandL, [rx, ry, rw] = v.ghandR, m = mouth ?? (tall ? [540, 880] : [540, 800]), w = tall ? 150 : 76, dy = lower * (tall ? 120 : 60) + 5 * chew, tw = tall ? 7 * Math.sin(chew * Math.PI) : 3 * Math.sin(chew * Math.PI);
  const fa = 172 + 62 * flick, hx = [lx - lw * 0.1, ly - lw * 0.22 + dy], ln = lw * (tall ? 0.66 : 0.95), end = pol(hx, fa, ln), pts = [end, pol(hx, lerp(176, fa, 0.55), ln * 0.5), [lx + lw * 0.3, ly - lw * 0.28 + dy], [m[0], m[1] + dy + tw], [rx - rw * 0.3, ry - rw * 0.26 + dy], [rx + rw * 0.5, ry + rw * 0.35 + dy]];
  const L = v.loop, down = tall ? [[rx + rw * 0.62, ry + 420], [rx - 60, 1780], [rx - 330, 2180], [rx - 390, 2560], [rx - 300, 2840], [545, 3080], [L[0] + 60, L[1] + 175], [L[0] - 150, L[1] + 190], [L[0] - L[2] - 60, L[1] + 40], [L[0] - 130, L[1] - 130], [L[0] + 90, L[1] - 150], [L[0] + 215, L[1] - 10], [L[0] + 120, L[1] + 140], [L[0] - 30, L[1] + 235], [L[0] + 90, L[1] + 330]] : [[rx + rw * 0.5, ry + 170], [rx + 30, ry + 330], [rx - 20, ry + 520], [rx + 70, ry + 800]];
  if (slack) down.splice(5, down.length - 5, ...slack);
  // 36: she lets go. The line she held falls on the quilt (drop), then its own weight pulls it over the edge (slide): the same line, moved on along the way it lies
  let line = [...pts, ...down]; const HP = go || drop ? 1 : 0;
  if (drop > 0) {
    const q0 = v.quilt ?? 1230, lie = [[lx - 60, q0 + 26], [lx + 40, q0 + 52], [lx + 130, q0 + 30], [m[0] + 6, q0 + 44], [rx - 60, q0 + 22], [rx + 20, q0 + 70], ...down], seq = line.map((p, i) => l2(p, lie[i], clamp(drop * (i === 3 ? 1.12 : i < 3 ? 1 + 0.05 * i : 1)))), A = [0]; for (let i = 1; i < seq.length; i++) A.push(A[i - 1] + dist(seq[i], seq[i - 1]));
    const L_ = A[A.length - 1], ex = pol(seq[seq.length - 1], 86, 1400), at = (d) => { if (d >= L_) return l2(seq[seq.length - 1], ex, (d - L_) / 1400); let j = 0; while (A[j + 1] < d) j++; return l2(seq[j], seq[j + 1], (d - A[j]) / (A[j + 1] - A[j] || 1)); };
    line = slide > 0 ? Array.from({ length: 12 }, (_, i) => at(slide * L_ + i / 11 * L_)).map((p) => p.slice(0, 2)) : seq;
  }
  const T = tail({ pts: line, w, bitten: false, bittenAt: "root", tip: tall ? 0.15 : 0, wave: 0, t, seed: 5, win: cam === null ? null : [cam - 130, cam + 2050] }); if (cam !== null && cam > ly + lw * 4) return { back: T.svg, front: "", svg: T.svg, tail: T.svg, hands: "", at: { end, loop: L, mouth: m, along: T.at.along } };
  const c = { w: lw, side: 180, claws: tall ? 0.55 : 0.5, stripes: 1, curl: [0.46, 0.5, 0.54, 0.6, 0.75], thumbOver: false }, sq = 0.05 * Math.sin(chew * Math.PI), Lh = reach({ ...c, w: lw, x: lx - lw * 0.06, y: ly + lw * 0.42 + dy, dir: -68, hand: "L", curl: c.curl.map((q) => lerp(q + sq, 0.1, go)), ...(HP ? { spread: 0.3 + 0.9 * go } : {}), from: cuffL ?? [lx - lw * (tall ? 1.6 : 1.15), ly + lw * (tall ? 2.6 : 1.75), lw * 0.3, -60], bend: 0.12, ...(elbowL ? { joints: [elbowL] } : {}) }), Rh = reach({ ...c, w: rw, x: rx + rw * 0.06, y: ry + rw * 0.42 + dy, dir: -112, hand: "R", curl: c.curl.map((q) => lerp(q + sq, 0.1, go)), ...(HP ? { spread: 0.3 + 0.9 * go } : {}), from: cuffR ?? [rx + rw * (tall ? 1.6 : 1.15), ry + rw * (tall ? 2.6 : 1.75), rw * 0.3, -120], bend: -0.12, ...(elbowR ? { joints: [elbowR] } : {}) });
  // 36: the bitten end twitches by itself in her left hand
  return { back: T.svg, front: Lh.svg + Rh.svg, svg: T.svg + Lh.svg + Rh.svg, tail: T.svg, hands: Lh.svg + Rh.svg, at: { end, loop: L, mouth: m, along: T.at.along } };
}

// ============================== WIND (24A): hand over hand
export function wind24({ u = 0, tight = 0, loose = 0, t = 0, fromL = [130, 1240], fromR = [930, 1260] } = {}) {
  const [lx, ly, w] = V.WIND.ghandL, [rx, ry] = V.WIND.ghandR, X = V.WIND.thread, cyc = (p) => { p = ((p % 1) + 1) % 1; return p < 0.6 ? { y: 1 - ss(0, 0.6, p), grip: 1 } : { y: ss(0.6, 1, p), grip: 1 - Math.sin(Math.PI * (p - 0.6) / 0.4) }; }, a = cyc(u), b = cyc(u + 0.5), strain = tight * 5 * Math.sin(t * 37), line = (y) => [lerp((lx + rx) / 2, X[0], ss(ly, X[1], y)) + (loose ? 14 * Math.sin(y * 0.012 + t * 6) : 0) + strain * 0.4, y];
  const y0 = ly - 40, y1 = ry + 90, pa = line(lerp(y0, y1, a.y)), pb = line(lerp(y0 + 20, y1 + 20, b.y)), offA = [-70 * (1 - a.grip), 0], offB = [80 * (1 - b.grip), 0], mk = (p, off, hand, gr, from, s) => reach({ ...aim({ w, dir: hand === "L" ? 10 : 170, side: -118, hand, pinch: lerp(0.35, 1, gr), curl: [0.4, 0.45, 0.6, 0.7, 0.4], claws: 0.15 * tight, stripes: 0.6 }, "pinch", add(add(p, off), [strain, 0])), from, bend: 0.1 * s });
  const A = mk(pa, offA, "L", a.grip, fromL, 1), B = mk(pb, offB, "R", b.grip, fromR, -1), top = a.y < b.y ? pa : pb, pile = Math.min(9, 3 + u), heap = [l2(top, [lx - 90, V.WIND.quilt - 40], 0.5).map((v, i) => v + (i ? 60 : -20)), ...Array.from({ length: Math.ceil(pile * 6) }, (_, i) => [lx - 80 + 34 * (hash(Math.floor(i / 5) * 3.1) - 0.5) + Math.cos(i * 1.25) * (38 + 46 * hash(i * 1.7)), V.WIND.quilt + 22 + Math.sin(i * 1.25) * (16 + 20 * hash(i * 2.9)) - i * 0.4])];
  const th = PR.thread({ pts: [top, line(lerp(y0, X[1], 0.45)), line(lerp(y0, X[1], 0.75)), line(X[1] + 60)], w: 8, slack: loose * 0.6, tremble: tight, t }) + PR.thread({ pts: [top, ...heap], w: 8, t });
  return { back: th, front: A.svg + B.svg, svg: th + A.svg + B.svg, at: { a: pa, b: pb } };
}

// ============================== BOYF (11, 28)
const FEED = { BOYF: { k: [658, 1292] }, UNDER: { k: [505, 1345] }, TWO: { k: [425, 1415] }, TWIG: { k: [600, 1000] }, FACEDOWN: { k: [480, 1360] } };
export function feed({ view = "BOYF", at = null, to = null, u = 1, open = 1, claws = 0, take = 0, has = 0, up = 0, t = 0, nutW = null, sleeve = 420, stripes = 0.7, nut = null } = {}) {
  const [x, y, w] = at ?? V[view].ghand, k = to ?? FEED[view].k, br = breathe(t, 2), s = ss(0, 1, u), e = ss(0, 1, take), U = ss(0, 1, up), base = { w, dir: lerp(158, 96, e), side: lerp(-56, -66, e), hand: "L", open: 1, curl: [0, 1, 2, 3, 4].map((i) => lerp(lerp(0.75, 0.1 + 0.03 * i, open), [0.2, 0.25, 0.5, 0.6, 0.2][i], e)), cup: 1, claws, pinch: ss(0.35, 1, take), gap: 14, stripes };
  const rest = [lerp(x + 170, x, s) + br[0], lerp(y - 1150, y, s) + br[1]], a = aim(base, "pinch", k), p = l2(rest, [a.x, a.y], e), q = [p[0] + 120 * U, p[1] - 1400 * U], P0 = solve(GRAN, { ...base, x: q[0], y: q[1] }).at.pinch;
  return reach({ ...base, x: q[0], y: q[1], from: [q[0] + lerp(w * 0.72, w * 0.5, e), Math.min(q[1] - 1250, -190)], bend: -0.045, sleeve, hold: has ? nutIn(P0, nutW ?? w * 0.5, nut?.ang ?? 74, nut?.seed ?? 4) : "" });
}
export const clawCheek = (o = {}) => feed({ view: "BOYF", ...o });
