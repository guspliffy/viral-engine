// Pesta, the plague child: THE PLAGUE GIRL, everything the shots call. M1 (creative director), 28 Dec 2026. Drawn beside design/ref/s1-girl, k1-door, k3, k6.
// ============================== USAGE ==============================
//   import * as G from "./legend-pc-girl.mjs";      per frame: PC.resetIds(); PC.mood(..) first. Screen px; everything is a pure function of its numbers (t only moves drops, hair ends, fringe: she herself is still).
// G.girl({ ...PP.VIEWS.X.who.girl, at: "X", pose, t, ... }) -> { back, front, hands, svg, at, miss }
//   at: "X" = the framing (gives her the handles, the fire, the pot; ALWAYS pass it). x, y, k, yaw, roll as in the plan.
//   ORDER: g.back, the broom / rake SHE HOLDS (the tool's back + front), g.front, g.hands. Tools that only lean in the room go behind g.back; Mom's and Elsa's hands on her come after g.hands. miss = a hand that can't reach.
//   pose         framing   what it does (u = 0..1, use G.late(u) for her timing: a hair too late, too exact; give u this long)
//   "stand"      FACE0, SMILE, OPEN    a fist on each handle (no rake in the framing: that arm hangs). FACE0 draws the head AFTER the tools (headFront), so no bow covers an eye
//   "back"       NEIGH, HOUSE | WHO (finger: true, wear: "gown")      from behind, big or tiny. grip: false = the arm hangs
//   "sweepLow"   SWEEP     stroke -1..1 leans her into the stroke. Her head comes after the handle
//   "wave"       WINDOW    u = the head comes round (1.0 s), neck like a wrung cloth; twist = the same by hand; the black hand waves by itself (wave = its phase)
//   "pulledIn"   COMEIN | "holdBroom" BUN | "side" ASK | "lookUp" BASKET (look: [.4, -.7]) | "bust" FACE, STARE, TURN (wear: "gown", hairDo: "braids", expr: "kind")
//   "stool"      JAW       jaw 0..1 + bun 0..1: 0 at her lips, .2 between them, .45 gone, .45-1 a bulge slides down the throat (only seen when the jaw is up again). Good: jaw up .35 s, bun from .25 s over 1.1 s, jaw shut from .7 s
//   "spoon"      SPOON (u 0 takes it from Mom .. 1 both hands at the pot, .8 s) | RIBBON (stir = phase; hold it still when she stops)
//   "touchHair"  CHAIR     u .9 s | "inFire" FLAMES | "skip" SKIP: step = phase, one step per .5; move x, y, k yourself
//   "wood"       BEHIND    at.wood = [x, y, w] for woodArm(): draw it between g.back and g.hands. One cut, no way in
//   "hug"        GOWN      u 0 the cloth in her arms .. 1 pressed to her face (.9 s), brings its own cloth (no gownFolded)
//   "broomDown"  TAKE, QUESTION | "swap" CHANGE: u 0-.5 leaves the broom, .45-.9 takes the rake (2.4 s) | "finger" FINGER: u, 1.6 s
//   "stove"      STOVE     u 0 from behind .. .9 head alone round to us (the shoulders follow late), 1.6 s. hairTone 1 at u 0 -> 0 while she turns (u .35-.7). It wears gown + braids by itself. Her black hand is hidden in front of her until she turns (at.gripR = the spoon's place, draw the spoon BEHIND g.back)
//   wear "grey" | "gown" (default by pose)     hairDo "loose" | "braids"     hairTone 0 ash-white .. 1 wheat-blond
//   expr "sweet" | "tilt" (listens) | "ask" + talk 0..1 | "wide" (3) | "watch" (15B, 16) | "still" (22) | "kind" (34, 35) | { from, to, u }        look: [x, y] -1..1      red 0..1: a red bow in each pupil (15B)      flames 0..1
//   bodyYaw (else by pose), sway -1..1 (hair and skirt lag, for when she moves), light: { at: [x, y], warm 0..1 } | null (default: PP fireAt / the warm door), rim 0..1
//   hands: { left | right: { at: [px, py], pose: "grip" | "flat" | "wave" | "one" | "hold" | "fire", axis: deg of the handle, dir: deg of the fingers, elbowAt: [x, y] head units } }: any fist on any place; the arm finds its elbow
//   broom / rake: { tie, foot, k } when the tool is NOT where PP has it (3, 25A, 27: pass the same numbers to M2's broom): the fists follow the crooked handle. gripY / gripY2 (stand) = height of the broom / rake fist in head units (.74 / .73; FACE0 .80 / .84)
//   at: { head parts: crown, chin, mouth, eyeL, eyeR, cheekL, cheekR, neck, nape; neckBase, gripL, gripR, elbowL, elbowR, wood, cloth, ties (ends of the braids), floor }
// G.girlHead({ x, y, k, yaw, pitch, roll, expr, ... }) -> { back, front, svg, at }     only the head (hair behind the body / the rest)
// G.eyeMacro({ x: 540, y: 960, w: 560, flames, red, t }) -> svg   17B, the whole frame: put nothing behind it.
// G.spoonHands({ hands, fireAt, stir, t }) -> { back, front, svg }   13B with its own spoon (spoon: false: draw R1's between back and front)      G.fireHands({ hands, from, t }) -> svg   17A big      G.fingerUp({ x, y, w, u }) -> { svg, at }   28A big
// G.gownHem({ at: (u, v) => [x, y], n, k, from, to, see }) -> svg   the red embroidery for Elsa's nightgown: u along the hem, v 0 edge .. 1 top. G.bow({ x, y, w, t }), G.plait(points, halfWidth, { m, l, s, d }), G.flake(x, y, r, rot)
//   Snowflakes: six in the hair, three on the lashes of the eye on screen left; always there, always the same, hidden only when they are on the far side.
//   Never: blinks, breath, running. Tilt her head (expr "tilt", roll -11) BEFORE she asks. Weight: portraits 150-165 KB, persons 125-150, from behind 100, tiny 45.
//   F1 (28 Dec): hair = 16 wet locks of one ash-white, warm light only on the outermost strands, grey-blue on the shade side; two hairs over the brow, one over each cheek; thin neck; wool with frosted, worn edges
// ===================================================================
import * as PC from "./legend-pc-look.mjs";
import * as PP from "./legend-pc-plan.mjs";
import * as H from "./folklore/cast/pc-girl-head.mjs";
import * as B from "./folklore/cast/pc-girl-body.mjs";
import * as A from "./folklore/cast/pc-girl-hands.mjs";
import { handleAt } from "./folklore/cast/pc-broom.mjs";
import { logHead } from "./limbs.mjs";
const { M, E, lerp, clamp, uid } = PC, { sm, r1, fill } = H, { sin, cos, abs, max, min, PI, sign } = Math, D = PI / 180;
export const { flake, bow, plait } = H;
export const { gownHem } = B;
export const { hand } = A;
const withGrain = (f) => { const d = H.grainDef(), r = f(); H.grainOff(); return [d, r]; };   // every call brings its own paper grain, nothing stays between frames
export const girlHead = (o) => { const [d, r] = withGrain(() => H.girlHead(o)); return { back: d + r.back, front: r.front, svg: d + r.back + r.front, at: r.at }; };
export const eyeMacro = (o) => { const [d, r] = withGrain(() => H.eyeMacro(o)); return d + r; };
export const spoonHands = (o) => { const [d, r] = withGrain(() => A.spoonHands(o)); return { ...r, back: d + r.back, svg: d + r.svg }; };
export const fireHands = (o) => { const [d, r] = withGrain(() => A.fireHands(o)); return d + r; };
export const fingerUp = (o) => { const [d, r] = withGrain(() => A.fingerUp(o)); return { ...r, svg: d + r.svg }; };
// she starts a hair too late and stops too exactly
export const late = (u) => { const q = clamp((u - .1) / .82); return q < .75 ? .92 * (q / .75) ** 2 * (3 - 2 * (q / .75)) + .08 * q : lerp(.98, 1, (q - .75) / .25); };
const lineAt = (T, y) => { const [a, b] = [T.tie, T.foot], f = (y - a[1]) / ((b[1] - a[1]) || 1); return { at: [lerp(a[0], b[0], f), y], axis: Math.atan2(b[1] - a[1], b[0] - a[0]) / D }; };
const along = (h, y) => { let a = 0, b = 1; const up = h(1)[1] > h(0)[1]; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; if ((h(m)[1] < y) === up) a = m; else b = m; } const p = h(clamp(a - .015)), q = h(clamp(a + .015)); return { at: h(a), axis: Math.atan2(q[1] - p[1], q[0] - p[0]) / D }; };
const mixHand = (p, q, u, via) => ({ ...q, ...(u < .5 ? { pose: p.pose, axis: p.axis } : {}), at: via ? [0, 1].map((i) => lerp(lerp(p.at[i], via[i], u), lerp(via[i], q.at[i], u), u)) : [lerp(p.at[0], q.at[0], u), lerp(p.at[1], q.at[1], u)], dir: p.dir != null && q.dir != null ? lerp(p.dir, q.dir, u) : u < .5 ? p.dir : q.dir });

// every pose: c = { V (its framing), g (its girl), h(px) -> head units, on(tool, y) -> grip, u, t, o } -> what the body does. Points in head units from the head centre. L / R = the arm on that side of the SCREEN.
const hang = (g, dx = .1) => ({ at: [g * (.37 + dx), 2.17], pose: "flat", dir: 90 - g * 6, spread: .12, curl: .3, w: .2 });
const POSES = {
  stand: { view: "FACE0", f: (c) => ({ body: 0, L: { ...c.on("broom", c.o.gripY ?? (c.V === PP.VIEWS.FACE0 ? .8 : .74)), elbowAt: [-.77, 1.46] }, R: { ...c.on("rake", c.o.gripY2 ?? (c.V === PP.VIEWS.FACE0 ? .84 : .73)), elbowAt: [.79, 1.48] } }) },
  back: { view: "NEIGH", f: (c) => ({ body: c.yaw > 0 ? c.yaw + 8 : c.yaw - 8, L: c.o.finger ? { at: c.h(PP.VIEWS.WHO.hand), pose: "one", dir: -90, u: c.u, w: .24, over: true, flip: -1 } : c.o.grip === false ? hang(-1) : { ...c.on("broom", .92), under: c.g.k < 150 }, R: hang(1) }) },
  sweepLow: { view: "SWEEP", f: (c) => { const V = c.V, a = c.h(V.hands[0]), b = c.h(V.hands[1]), s = c.stroke; return { body: 52, lean: -9 - 5 * s, tw: 0, L: { ...c.on("broom", null, V.hands[0]), over: true }, R: { ...c.on("broom", null, V.hands[1]), over: true } }; } },
  wave: { view: "WINDOW", f: (c) => ({ body: 178, turn: c.o.twist ?? c.u, L: hang(-1), R: { at: [.78, .46], pose: "wave", dir: -84 + 15 * sin((c.o.wave ?? c.t * .9) * 2 * PI), spread: .6, w: .25, elbowAt: [.66, 1.24], waveArm: true } }) },
  pulledIn: { view: "COMEIN", f: (c) => ({ body: 10, L: c.on("broom", .78), R: { ...hang(1, 0), under: true } }) },
  holdBroom: { view: "BUN", f: (c) => ({ body: 18, L: { ...c.on("broom", .98), over: true }, R: hang(1, .05) }) },
  stool: { view: "JAW", f: () => ({ body: 34, sit: true, L: { at: [.2, 1.72], pose: "flat", dir: 30, spread: .1, over: true, w: .22 }, R: { at: [.44, 1.74], pose: "flat", dir: 100, spread: .1, w: .22, over: true } }) },
  bust: { view: "FACE", f: () => ({ body: 6, bust: true, L: hang(-1, .02), R: hang(1, .02) }) },
  side: { view: "ASK", f: (c) => ({ body: 30, L: hang(-1, 0), R: hang(1, 0) }) },
  spoon: { view: "SPOON", f: (c) => { const rib = c.o.at === "RIBBON", b = rib ? [.62, 1.12] : c.h(PP.VIEWS.SPOON.spoon[0]); return { body: rib ? 40 : 34, L: { at: [.3 + .02 * sin(c.st), 1.5 + .02 * cos(c.st)], pose: "grip", axis: 118, over: true }, R: { at: lerp2([.5, 1.62], b, 1 - c.u), pose: "grip", axis: 118, over: true } }; } },
  touchHair: { view: "CHAIR", f: (c) => ({ body: 30, R: hang(1, 0), L: { ...mixHand({ ...hang(-1, 0), dir: null }, { at: [-.2, .8], pose: "flat", spread: .2, curl: .5, w: .23, flip: -1 }, c.u, [-.98, 1.05]), top: true, elbow: 1, elbowAt: [-.5, 1.42, sm(0, .6, c.u)] } }) },
  inFire: { view: "FLAMES", f: (c) => ({ body: 58, lean: 0, L: { at: c.h(c.V.hands[0]), pose: "fire", over: true, w: c.V.hands[0][2] / c.V.who.girl.k * .82 }, R: { at: c.h(c.V.hands[1]), pose: "fire", w: c.V.hands[1][2] / c.V.who.girl.k * .82 } }) },
  lookUp: { view: "BASKET", f: () => ({ body: 12, L: hang(-1), R: hang(1) }) },
  skip: { view: "SKIP", f: (c) => { const p = c.o.step ?? c.t * 1.5, s = sin(p * PI * 2), h = abs(sin(p * PI * 2)); return { body: 180, dy: -.17 * h, sway: s * .9, legs: { lL: s > 0 ? 0 : .28 * h, bL: s > 0 ? 0 : h, lR: s > 0 ? .28 * h : 0, bR: s > 0 ? h : 0 }, L: { at: [-.86 - .06 * s, 1.5 - .2 * h], pose: "flat", spread: .4, w: .21 }, R: { at: [.86 - .06 * s, 1.5 - .2 * h], pose: "flat", spread: .4, w: .21 } }; } },
  wood: { view: "BEHIND", f: (c) => { const w = c.h(c.V.wood); return { body: 6, wood: w, L: { at: [w[0] - .34, w[1] + .2], pose: "flat", dir: -22, spread: .2, hands: true, over: true, elbowAt: [-.56, 1.42], w: .25 }, R: { at: [w[0] + .15, w[1] + .16], pose: "flat", dir: 212, spread: .2, hands: true, over: true, elbowAt: [.58, 1.36], w: .25, flip: -1 } }; } },
  hug: { view: "GOWN", f: (c) => { const q = lerp2([.1, 1.25], [.08, .5], c.u); return { body: 18, cloth: { at: q, w: 1.0 }, L: { at: [q[0] - .33, q[1] + .3], pose: "flat", spread: .25, curl: .3, top: true, w: .23, elbowAt: [-.5, 1.42] }, R: { at: [q[0] + .33, q[1] + .24], pose: "flat", spread: .25, curl: .3, top: true, w: .23, flip: -1, elbowAt: [.56, 1.42] } }; } },
  broomDown: { view: "TAKE", f: (c) => { const q = c.o.at === "QUESTION"; return { body: 4, L: { ...c.on("broom", q ? .95 : .55), over: true }, R: { ...c.on("broom", q ? 1.42 : 1.02), over: true, elbowAt: q ? undefined : [.3, 1.42] } }; } },
  swap: { view: "CHANGE", f: (c) => ({ body: -6, L: { ...mixHand(c.on("broom", .75), hang(-1), sm(.12, .5, c.u), [-1.0, 1.4]), elbow: lerp(-1, 1, sm(.12, .5, c.u)) }, R: { ...mixHand(hang(1), c.on("rake", .72), sm(.45, .9, c.u), [1.0, 1.4]), elbow: lerp(-1, 1, sm(.45, .9, c.u)) } }) },
  finger: { view: "FINGER", f: (c) => ({ body: 2, L: c.on("rake", .74), R: mixHand({ ...hang(1), pose: "one", dir: 60 }, { at: c.h(c.V.hand), pose: "one", dir: -88, w: .32, flip: -1, u: sm(.5, 1, c.u) }, sm(0, .85, c.u), [1.05, 1.35]), topR: true, eR: lerp(-1, 1, sm(0, .6, c.u)), eRat: [.74, 1.3, sm(.3, .9, c.u)] }) },
  stove: { view: "STOVE", f: (c) => { const v = late(c.u), s = c.st; return { body: lerp(162, 128, sm(.6, 1, v)), headYaw: lerp(168, 22, sm(.06, .88, c.u)), headRoll: lerp(0, -12, sm(.3, .95, c.u)), L: { ...hang(-1, -.06), under: true }, R: { at: [lerp(.16, .9, sm(.35, .9, c.u)) + .035 * cos(s), lerp(1.3, 1.02, sm(.35, .9, c.u)) + .02 * sin(s)], pose: "grip", axis: 64 + 6 * cos(s), under: true, elbowAt: [.62, 1.32], stir: true } }; } },
};
const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
export const POSE_NAMES = Object.keys(POSES);

export function girl(o0 = {}) {
  const pose = o0.pose ?? "stand", Q = POSES[pose]; if (!Q) throw new Error(`girl: no pose "${pose}" (have ${POSE_NAMES.join(", ")})`);
  const V = PP.VIEWS[o0.at ?? Q.view], g = V.who.girl ?? V.who.girlBack ?? V.who.girlGlass, o = { x: g.x, y: g.y, k: g.k, yaw: g.yaw, roll: g.roll, pitch: 0, t: 0, u: 1, wear: "grey", expr: "sweet", talk: 0, look: [0, 0], jaw: 0, hairTone: 0, stroke: 0, ...o0 }, { x, k, t, u } = o; o.hairDo ??= pose === "stove" ? "braids" : "loose"; const wear = o0.wear ?? (pose === "stove" || pose === "broomDown" || pose === "swap" || pose === "finger" ? "gown" : "grey");
  const h = ([a, b]) => [(a - g.x) / g.k, (b - g.y) / g.k], inv = (p) => [(p[0] - x) / k, (p[1] - o.y) / k];
  const on = (tool, Y, px) => { const T0 = o[tool] ?? V[tool], T = T0 && !T0.handle && tool === "broom" && o.crooked !== false ? { ...T0, handle: (f) => handleAt(T0.tie, T0.foot, T0.k, f) } : T0; if (!T) return hang(tool === "rake" ? 1 : -1); const own = !!o[tool], y = px ? px[1] : own ? o.y + Y * k : g.y + Y * g.k, q = T.handle ? along(T.handle, y) : lineAt(T, y); return { at: own ? inv(q.at) : h(q.at), axis: q.axis, pose: "grip" }; };
  const P = Q.f({ V, g, h, on, u: clamp(u), t, o, yaw: o.yaw, stroke: o.stroke, st: (o.stir ?? t * .55) * 2 * PI }), tw = clamp(P.turn ?? 0), y = o.y + (P.dy ?? 0) * k;
  // where the light comes from: the fire of the framing, or the warm door
  const lt = o.light === null ? null : o.light ?? { at: V.fireAt ?? [V.doorEdge ?? (V.set === "out" ? (V.door ? V.door[0] : -200) : 0), y + 1.1 * k], warm: V.mood === "yard" ? (V.fireAt || V.doorEdge ? .85 : .25) : V.mood === "ember" ? .75 : V.mood === "morning" ? .5 : .8 };
  let defs = H.grainDef(k < 150), L = null; if (lt && lt.warm > .02) { const s = sign(lt.at[0] - x) || -1, id = uid("w"), ic = uid("i"); defs += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${r1(x + s * .82 * k)}" y1="${r1(y + 1.9 * k)}" x2="${r1(x - s * .12 * k)}" y2="${r1(y + 1.35 * k)}"><stop offset="0" stop-color="${E.rimFire}" stop-opacity="${r1((V.doorEdge ? 6.4 : 3.8) * lt.warm) / 10}"/><stop offset=".36" stop-color="${E.rimFire}" stop-opacity="${r1((V.doorEdge ? 1.5 : .8) * lt.warm) / 10}"/><stop offset="1" stop-color="${E.rimFire}" stop-opacity="0"/></linearGradient><linearGradient id="${ic}" gradientUnits="userSpaceOnUse" x1="${r1(x - s * .8 * k)}" y1="0" x2="${r1(x - s * .1 * k)}" y2="0"><stop offset="0" stop-color="${M.waxD}" stop-opacity=".55"/><stop offset="1" stop-color="${M.waxD}" stop-opacity="0"/></linearGradient>`; L = (d) => fill(d, `url(#${ic})`) + fill(d, `url(#${id})`); }
  const yawH = P.headYaw ?? (tw ? lerp(o.yaw, sign(o.yaw || 1) * -6, tw) : o.yaw), rollH = (P.headRoll ?? o.roll) + 15 * tw, hy = y - .2 * k * tw, hx = x + .05 * k * tw, S = o.sway ?? 0;
  const BV = B.bodyView({ x, y, k, yaw: o.bodyYaw ?? P.body, lean: P.lean ?? 0, sway: (P.sway ?? 0) + S }), dk = lt ? -sign(lt.at[0] - x) : 1, C = { L, t, dark: dk > 0 ? 1 : -1 }, G = wear === "gown", floor = o.y + (V.floor ? (V.floor - g.y) / g.k * k : 99 * k);
  const gulp = o.bun != null && o.bun > .4 ? (o.bun - .4) / .6 : null, hv = H.headView({ x: hx, y: hy, k, yaw: yawH, roll: rollH, pitch: o.pitch }).p([0, .3, -.06]), nk = B.neck(BV, tw > 0 ? [lerp(hv[0], hx - .03 * k, tw), lerp(hv[1], hy + .36 * k, tw)] : hv, { ...C, twist: tw, bulge: gulp, chest: !G, sun: o.hairTone }), behind = cos(yawH * D) < -.15;
  const hd = H.girlHead({ ...o, neckIn: behind ? nk : "", x: hx, y: hy, k, yaw: yawH, roll: rollH, light: lt, bun: o.bun, sway: S + (P.sway ?? 0) * .22, hairLen: o.hairLen ?? 1, cut: o.cut ?? 1990 });
  const small = k < 150, top1 = o.y + .84 * k, cut = P.bust || y + 2 * k > 1980 ? 2.4 : null;
  // arms
  const toPx = (e) => e && [x + e[0] * k, y + e[1] * k, e[2] ?? 1];
  const cs = cos(BV.yaw * D), arms = {}, miss = [];
  for (const side of ["L", "R"]) {
    const gS = side === "L" ? -1 : 1, U = o.hands?.[side === "L" ? "left" : "right"]; let a = P[side]; if (U) a = { ...a, ...U, at: inv(U.at), over: U.over ?? true }; if (!a) continue;
    const X = gS * (cs >= 0 ? 1 : -1) * .33, sh = BV.p([X, .865, 0]), z = -X * BV.s, gp = [x + a.at[0] * k, y + a.at[1] * k]; sh[0] += gS * .05 * k * (1 - abs(cs)) * 0;
    const under = a.under ?? (a.over ? false : z < -.12 || (cs < -.3 && !a.stir && !a.waveArm && pose !== "skip" && !a.top));
    const r = A.arm({ far: under, S: sh, G: gp, k, out: gS, elbow: (side === "R" && P.eR) || (a.elbow ?? 0), elbowAt: toPx((side === "R" && P.eRat) || a.elbowAt), sleeve: G ? "gown" : "grey", pose: a.pose, axis: a.axis, dir: a.dir ?? null, w: a.w ? a.w * k : .235 * k, flip: a.flip ?? (gS < 0 ? 1 : -1), L, owner: `girl.${side}`, seed: gS < 0 ? 3 : 8, spread: a.spread, curl: a.curl, u: a.u, bell: small ? .9 : 1, short: a.short, capA: .5 }); if (r.miss) miss.push(`${side}: the hand is too far from the shoulder`);
    arms[side] = { ...r, a, S: sh, low: !a.over && !a.top && !(side === "R" && P.topR), under, top: a.top || (side === "R" && P.topR) };
  }
  const gid = uid("gw"), seam = (p) => { const c = uid("c"); return `<clipPath id="${c}"><circle cx="${r1(p[0] - (p[0] < x ? -.045 : .045) * k)}" cy="${r1(p[1] + .015 * k)}" r="${r1(.158 * k)}"/></clipPath><use href="#${gid}" clip-path="url(#${c})"/>`; };   // the same nightgown again over the start of the sleeve: no ring at the shoulder
  const draw = (side, cap = true) => { const r = arms[side]; return r.arm + (G ? seam(r.S) : cap ? B.shoulderCap(BV, r.S, r.E, C) : ""); };
  let back = defs + hd.back, front = "", hands = "";
  const isGrip = (r) => r.a.pose === "grip" || r.a.hands;
  for (const s of ["L", "R"]) if (arms[s]?.under) back += draw(s, false) + arms[s].hand;
  const opts = { ...C, to: cut ?? undefined }; let seat = null;
  const lows = () => { let q = ""; for (const s of ["L", "R"]) { const r = arms[s]; if (r && !r.under && r.low) q += draw(s, false) + (isGrip(r) ? "" : r.hand); } return q; };
  if (P.sit) { seat = B.seat(BV, C); back += seat.feet + seat.svg; const BD = { ...opts, to: 1.75 }; back += B.dress(BV, BD); } else { if (!cut) back += B.feet(BV, { ...C, ...(P.legs ?? {}) }); back += G ? `<g id="${gid}">${B.gown(BV, opts)}</g>` : B.dress(BV, opts); }
  if (!behind) back += nk; back += lows();
  back += G ? B.gownCollar(BV, C) : B.shawl(BV, C);
  for (const s of ["L", "R"]) { const r = arms[s]; if (r && !r.under && !r.top && !r.low) back += draw(s) + (isGrip(r) || r.a.over ? "" : r.hand); }
  let braid = ""; const tie = []; if (o.hairDo === "braids") { const Tn = hd.Tn; hd.at.nape.forEach((q, i) => { const gS = i ? 1 : -1, len = 1.02 * k, sw = sin(t * 1.1 + i) * .008 * k, z = q[2] ?? 0, cx = x + (cos(yawH * D) < 0 ? 1 : 1) * 0, bx = lerp(q[0], x + gS * (cs >= 0 ? 1 : -1) * .2 * k * -1 * (abs(cs) > .2 ? -1 : 1), .35), pt = [q, [lerp(q[0], bx, .5), q[1] + len * .32], [bx + sw, q[1] + len * .68], [bx + sw * 2, q[1] + len]]; const e = pt[3], s = H.plait(pt, .088 * k, Tn, { n: small ? 5 : 8 }) + tail(e, k, Tn, t, i) + H.bow({ x: e[0], y: e[1] + .02 * k, w: .38 * k, t, rot: sw * .3 }); tie.push(e); if (z > 0) braid += s; else if (cs * cos(yawH * D) > 0 && cs < 0) back = back.replace(defs, defs + s); else back += s; }); }
  const face = hd.front + braid;
  if (o.headFront ?? (pose === "sweepLow" || (o0.at ?? Q.view) === "FACE0")) front += face; else back += face;   // headFront: the head comes after the tool she holds
  if (P.cloth) { const c = P.cloth; front += B.cloth({ x: x + c.at[0] * k, y: y + c.at[1] * k, w: c.w * k, t, L }); }
  for (const s of ["L", "R"]) { const r = arms[s]; if (!r) continue; if (r.top) front += draw(s, !P.cloth) + r.hand; else if (!r.under && (isGrip(r) || r.a.over)) hands += r.hand; }
  logHead({ owner: "girl", head: [hx, hy], rot: rollH, headH: k, headW: k * .72, jaw: hd.at.neck, neckTop: hd.at.neck, neckBase: BV.scr(0, .7), view: abs(yawH) > 120 ? "back" : abs(yawH) > 60 ? "side" : "front", hidden: true });
  const at = { ...hd.at, neckBase: BV.scr(0, .7), gripL: arms.L ? gripOf(arms.L, x, y, k) : null, gripR: arms.R ? gripOf(arms.R, x, y, k) : null, elbowL: arms.L?.E, elbowR: arms.R?.E, wood: P.wood ? [x + P.wood[0] * k, y + P.wood[1] * k, 1.16 * k] : null, floor: y + 4.1 * k, ties: tie, cloth: P.cloth ? [x + P.cloth.at[0] * k, y + P.cloth.at[1] * k, k] : null };
  H.grainOff(); back = lean1(back); return { back, front, hands, svg: back + front + hands, at, miss };
}
// a clip that repeats the shape drawn just before it points to that shape instead (weight only, same picture)
const lean1 = (q) => q.replace(/<path d="([^"]{60,})"([^>]*)\/><clipPath id="([^"]*)"><path d="\1"\/><\/clipPath>/g, (m, d, a, id) => `<path id="${id}s" d="${d}"${a}/><clipPath id="${id}"><use href="#${id}s"/></clipPath>`);
const gripOf = (r, x, y, k) => [x + r.a.at[0] * k, y + r.a.at[1] * k];
const tail = (e, k, Tn, t, i) => { let s = ""; for (let j = 0; j < 5; j++) { const a = (j - 2) * .022 * k, w = sin(t * 1.2 + j + i) * .008 * k, l = (.3 + .09 * [0, 1, .6, 1.2, .2][j]) * k, P = [[e[0] + a * .5, e[1]], [e[0] + a * 1.5, e[1] + l * .4], [e[0] + a * 1.1 + w, e[1] + l * .75], [e[0] + a * 1.3 + w * 1.6, e[1] + l]]; s += H.blob(H.curve(H.tube(P, [.02 * k, .026 * k, .018 * k, .003 * k], .3, .6)), j % 2 ? Tn.m : PC.mix(Tn.m, Tn.l, .6), max(1.3, .007 * k)); } return s; };
