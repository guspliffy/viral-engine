// Say "black": GUL, HER MOTHER and THE SHAPE IN THE STORM for the shot writer. You name the head's place on the screen (KP.VIEWS) and what they do; body, arms, cloth, breath and blinks follow. K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as PP from "./legend-kk-people.mjs";      per frame first: KK.resetIds(); PP.resetIds(); KK.mood(..)      Everything returns { back, front, hands, svg, at, miss }: draw back, front, things in the way, hands (svg = all three).
//   READY POSES (use these first).  o = x y k (HEAD centre, px a head: [x, y, k] = KP.VIEWS.FRONT.people.gul), t, u 0..1 = the way through the move, + every face option below
//   bust(o)        head, hair, scarf, shoulders, for k 300 to 760 (1 3 5 8 9 10 11 24 26 27 28 29).  yaw = the head, bodyYaw (-45..45, default yaw / 3), lean deg.  back = the hair behind her: what is over her head (the comb) goes after front
//   pointFar(o)    one arm points at o.at (default the gate) (5B); u = the arm goes up     runToUs(o) (12)  runAway(o) from behind (20A): o.step (1 = two steps, about .62 s), hair and scarf fly
//   reachOut(o)    (13) u 0..1: looks at her bare hands, looks up, smiles, takes a step and holds one hand out to o.at      coverMouth(o)  both hands over her mouth (17 18 19, k 330 to 700): o.cover 0..1 the hands come up, o.drop px she has sunk down (17: 0 -> 330 behind the wood)
//   leanBack(o)    sits, leans back, k 300+ (23 25): o.yawn 0..1 the whole yawn, else expr sleepy      dropDown(o)  (22) x y = where her head is at the END; comes from the right: u 0 .. .55 runs, .55 .. 1 on her knees
//   chestPush(o)   the mother (6B): o.chest [x, y] = the hole of the chest (chest().at.in), o.held (grip, ang) => svg the comb; u 0 .. .55 pushes it down, .7 .. 1 shuts the lid -> { ..., lid 1..0 = chest({ open: lid }) }      draw back, front, chest.back, hands, chest.front
//   bigBoots(o)    (20B) from above: o.at = the prints from the bottom up, o.step 0..n = how many steps are done (.5 = in the air), k px a boot (150)      -> svg
//   stormShape(o)  (18) x y k = KP.VIEWS.OVER.people.shape; o.handY the cap of the wood, o.scrape 0..1 left to right, o.lantern 0..1, swing deg -> { back, front, hand, svg, at }: back + front, the wood, hand. No face, no shawl: it must not show who it is
//   shadowOf(who | "bust" | "leanBack", o + { col, a }) -> svg      the same call as a flat shadow on a wall (23)
//   person("gul" | "mother", o)      everything else
//   o.yaw           body, deg: 0 faces us, + = faces screen right, 90 profile, 180 from behind.   o.headYaw: the HEAD's own screen yaw (not added), default = yaw.  o.pitch (+ looks down) o.roll (+ clockwise) o.lean deg sideways, + = screen right  o.bow deg forward
//   o.pose          "stand" | "sit" | "walk" | "run" (o.step, 1 = two steps) | "kneel" | "crouch" | "sitFloor"      o.legs: false = none
//   o.hands         { L: {..}, R: {..} }  L / R = SCREEN left / right.  { at: [x, y] the grip, z: hh toward us (.75), pose: "relax" | "grip" | "flat" | "push" | "point" | "fist", aim: [dx, dy, dz], palm: "down" | "up" | "us" | "away" | [x, y, z],
//                   swing: elbow, 0 hangs .. 90 out, pole: [x, y, z] screen way of the elbow, over: false = sorted by depth into front }   Without at it hangs. miss.L / R = px the arm lacks (> 12 = move something)
//   FACE            expr (kk-heads.mjs: calm stiff afraid terror scream shout blurt clever relief smile joy listening lipsShut eyesShut sleepy asleep yawn waking frozen pleading, or { from, to, u }) look [x, y] talk blink tear frozenTear
//   HAIR + CLOTH    frost snowIn wind (-1..1, + = to screen right) past(t) combAt [x, y] combPull      scarf "slipped" | "on" | "off" (22 on)      snow 0..1 on coat, wet 0..1 melted (28)      shawl true | false (mother)      light 1 | -1 side, rim colour, idle 0..1, seed
//   at (screen px)  crown top chin mouth eyeL eyeR nose neckTop throat ear | chest shoulderL R elbowL R handL R (grips) wristL R ... (L / R = SCREEN side)
//   Weight: person 45 to 75 KB, bust 90 to 125 at k 540. The pictures are proven at the places of KP.
// ===================================================================
import * as KK from "./legend-kk-look.mjs";
import * as KP from "./legend-kk-plan.mjs";
import { camera, scene, solved, reach, within, resetIds as figIds } from "./folklore/base/figure.mjs";
import { standing, hang, footAt } from "./folklore/base/stand.mjs";
import "./folklore/base/moves.mjs";   // first, or the base imports itself in a circle
import { walkPose } from "./folklore/base/moves-ground.mjs";
import { gripOf } from "./folklore/base/limbs.mjs";
import { logArm, logHand, logLeg, logHead } from "./limbs.mjs";
import { MAKE } from "./folklore/base/people/karakoncolos.mjs";
import { gulHead, expression, blinkAt, curve, brush, brushD, line, fillP, hairD, along, clip, slimD } from "./folklore/cast/kk-heads.mjs";
import { coatBust, scarfArt, sleeve, palmHand, flakes, form } from "./folklore/cast/kk-bust.mjs";
import { shawlCloth } from "./folklore/cast/kk-shawl.mjs";
import { add, sub, mul, unit, mv, Ry } from "./kit/skeleton.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = KK, D2R = Math.PI / 180, TAU = Math.PI * 2, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const resetIds = figIds;
const TILT = 0.12, SEED = { gul: 3, mother: 5 };
const PALM = { down: [0, -1, 0.1], up: [0, 1, 0.1], us: [0, 0, 1], away: [0, 0, -1] }, POSE = { relax: "relax", grip: "grip", flat: "palm", push: "palm", point: "pointUp", fist: "fist", rest: "rest", hold: "hold" };
const rimmed = (svg, col, d) => svg.replace(/<use href="#([^"]+)" fill="([^"]+)"\/>(?=(?:<clipPath id="\1c"><use href="#\1"\/><\/clipPath>)?<g clip-path="url\(#\1c\)">)/g, (m, id, tone) => `<use href="#${id}" fill="${col}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(d)}" y="${R1(-Math.abs(d) * 0.3)}" fill="${tone}"/></g>`).replace(/(<g clip-path="url\(#(mbh[^"]+)c\)">)(?=<use href="#\2")/g, "$1");

// the base writes every body twice (clip + form) and every hull in absolute numbers: written once and in short steps the same picture weighs a third
const short = (d) => { let cx = 0, cy = 0, o = "", first = true; for (const sub of d.slice(1).split("Z")) { if (!sub) continue; const P = thinOut(sub.replace(/^M/, "").split("L").map((q) => q.split(" ").map((v) => Math.round(+v * 10)))), num = (v) => { const a = Math.abs(v), t = (a % 10 ? (a < 10 ? "." + a : (a / 10).toFixed(1)) : String(a / 10)); return (v < 0 ? "-" : "") + t; }, pair = (x, y) => { const b = num(y); return num(x) + (b[0] === "-" ? b : " " + b); }; o += (first ? "M" : "m") + pair(P[0][0] - cx, P[0][1] - cy); [cx, cy] = P[0]; first = false; const sx = cx, sy = cy; let l = "l"; for (const [x, y] of P.slice(1)) { if (x === cx && y === cy) continue; const q = pair(x - cx, y - cy); o += l === "l" ? l + q : q[0] === "-" ? q : " " + q; l = ""; cx = x; cy = y; } o += "z"; cx = sx; cy = sy; } return o; };
// points that lie on the line between their neighbours (less than .3 px off) are left out
const thinOut = (P) => { const keep = new Uint8Array(P.length), go = [[0, P.length - 1]]; keep[0] = keep[P.length - 1] = 1; while (go.length) { const [a, b] = go.pop(), dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], l = Math.hypot(dx, dy); let w = 0, n = -1; for (let i = a + 1; i < b; i++) { const ex = P[i][0] - P[a][0], ey = P[i][1] - P[a][1], d = l > 0.5 ? Math.abs(ex * dy - ey * dx) / l : Math.hypot(ex, ey); if (d > w) { w = d; n = i; } } if (w > 3) { keep[n] = 1; go.push([a, n], [n, b]); } } return P.filter((_, i) => keep[i]); };
const slim = (svg) => svg.replace(/<clipPath id="([^"]+)c">((?:<path d="[^"]*"\/>)+)<\/clipPath><defs><g id="\1">\2<\/g><\/defs>/g, (m, id, p) => `<defs><path id="${id}" d="${p.replace(/<path d="|"\/>/g, "")}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>`).replace(/ d="(M[-\d. MLZ]+Z)"/g, (m, d) => ` d="${short(d)}"`);

// a piece the depth sort draws a second time keeps its shape, but is defined only once: every id stays unique
const once = (svg) => { const seen = new Set(), first = (m, id) => (seen.has(id) ? "" : (seen.add(id), m)); return svg.replace(/<defs><path id="([^"]+)" d="[^"]*"\/><\/defs>/g, first).replace(/<clipPath id="([^"]+)">.*?<\/clipPath>/g, first).replace(/<path id="([^"]+)" [^>]*\/>(?!<\/defs>)/g, (m, id) => (first(m, id) ? m : `<use href="#${id}"/>`)); };

// ---------- one person set up in the world. K = px per hh of the scene's camera
const mixP = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
function kitOf(P, pose, o, z, wt) {
  const p = P.prop, L = p.hip - p.ankle;
  if (pose === "walk") { const w = walkPose(P, o.step ?? 0, { stride: o.stride }); return { root: w.root, feet: w.feet, roll: w.roll, twist: w.twist, c: w.c, pitch: w.pitch, bend: w.bend }; }
  if (pose === "run") { const ph = o.step ?? 0, f = (g, q) => { const a = q * TAU, up = Math.max(0, -Math.sin(a)); return { ball: [g * p.hw * 0.9, 0.46 * L * up ** 1.15 + 0.02 * z, 0.62 * L * Math.cos(a) - 0.12 * L], pitch: 62 * Math.max(0, -Math.sin(a - 0.7)) ** 1.3, planted: false }; }, c = Math.cos(TAU * ph); return { root: [0, p.ankle + L * (0.9 + 0.045 * Math.sin(TAU * 2 * ph + 0.6)), 0], feet: { L: f(1, ph), R: f(-1, ph + 0.5) }, roll: -4 * Math.sin(TAU * ph), twist: -11 * c, c: 1.5 * c, pitch: 7, bend: 8, legPole: [0.08, 0.1, 1], run: true }; }
  if (pose === "sit") { const f = (x) => ({ ball: [x, 0, (p.hip - p.knee) + 0.47 * p.foot], planted: true, yaw: Math.sign(x) * 8 }); return { root: [0, p.knee + 0.3 * z, 0], feet: { L: f(p.hw * 1.4), R: f(-p.hw * 1.4) }, legPole: [0.25, 0.9, 0.6] }; }
  if (pose === "kneel") { const sL = p.knee - p.ankle, f = (x) => ({ ball: [x, 0.02 * z, -sL * 0.98 - 0.1 * z], planted: false, pitch: 72 }); return { root: [0, (p.hip - p.knee) * 0.985 + 0.14 * z, 0], feet: { L: f(p.hw * 1.2), R: f(-p.hw * 1.2) }, legPole: [0.1, -0.2, 1] }; }
  if (pose === "crouch") { const f = (x) => ({ ...footAt(p, x), pitch: 24 }); return { root: [0, p.ankle + L * 0.36, -0.13 * L], feet: { L: f(p.hw * 1.35), R: f(-p.hw * 1.35) }, legPole: [0.35, 0, 1], pitch: 20, bend: 18 }; }
  if (pose === "sitFloor") return { root: [0, 0.36 * z, -0.64 * L], feet: { L: footAt(p, p.hw * 1.3), R: footAt(p, -p.hw * 1.3) }, legPole: [0.12, 0.6, 1], pitch: 6, bend: 7 };
  return { root: [0.03 * wt * z, p.hip - 0.02 * z, 0], feet: { L: footAt(p, p.hw * 1.25), R: footAt(p, -p.hw * 1.25) } };
}
const mixKit = (a, b, u) => (u <= 0 ? a : u >= 1 ? b : { root: mixP(a.root, b.root, u), feet: Object.fromEntries(["L", "R"].map((S) => [S, { ball: mixP(a.feet[S].ball, b.feet[S].ball, u), pitch: lerp(a.feet[S].pitch ?? 0, b.feet[S].pitch ?? 0, u), planted: false }])), roll: lerp(a.roll ?? 0, b.roll ?? 0, u), twist: lerp(a.twist ?? 0, b.twist ?? 0, u), c: (a.c ?? 0) * (1 - u), pitch: lerp(a.pitch ?? 0, b.pitch ?? 0, u), bend: lerp(a.bend ?? 0, b.bend ?? 0, u), legPole: mixP(a.legPole ?? [0.1, 0, 1], b.legPole ?? [0.1, 0, 1], u) });
function setUp(who, o, K, id, camY) {
  const z = o.k / K, P = MAKE[who]({ id: id ?? who, size: z, scarf: o.scarf }), t = o.t ?? 0, seed = o.seed ?? SEED[who], idle = o.idle ?? 1, yaw = o.yaw ?? 0, hy = o.headYaw ?? yaw, lean = o.lean ?? 0, bow = o.bow ?? 0, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), pose = o.pose ?? "stand", wt = Math.sin(t * 0.83 + seed * 2.1) * idle * (pose === "run" ? 0 : 1);
  const kit = o.to ? mixKit(kitOf(P, pose, o, z, wt), kitOf(P, o.to, o, z, wt), clamp(o.toU ?? 0)) : kitOf(P, pose, o, z, wt), side = lean * cy + wt * 0.7, fw = lean * sy + bow, br = idle * 0.028 * Math.sin(t * 1.85 + seed), S0 = { side, pitch: (kit.pitch ?? 0) + fw * 0.4, bend: (kit.bend ?? 0) + fw * 0.6, breath: 1, breathAmp: br * z, breathSh: br * z };
  const st = standing(P, { t, yaw, seed, pose: { ...kit, ...S0, hands: {}, head: { yaw: clamp(((hy - yaw + 540) % 360) - 180, -78, 78), tilt: clamp(((o.roll ?? 0) - lean * 0.6) * cy, -30, 30), nod: clamp((o.pitch ?? 0) * 0.5, -14, 14) } } });
  st.noLegs = o.legs === false; if (o.headArt) st.headArt = o.headArt; const lx = o.light === -1 ? -1 : 1; st.scarfOpt = { wind: o.wind, past: o.past, snow: o.snow };
  st.face = { expr: o.expr ?? "calm", look: o.look ?? [0, 0], talk: o.talk ?? 0, blink: Math.max(o.blink ?? 0, idle > 0 && o.blink === undefined ? blinkAt(t, seed) : 0), tear: o.tear, frozenTear: o.frozenTear, frost: o.frost, snowIn: o.snowIn, wind: o.wind, past: o.past, combAt: o.combAt, combPull: o.combPull, light: lx, rim: o.rim ?? null, yaw: hy, roll: (o.roll ?? 0) + lean * 0.35 + 0.8 * wt, pitch: o.pitch ?? 0, k: o.k, x: o.x + wt * 0.004 * o.k, y: o.y, bodyYaw: yaw };
  const c0 = camera({ x: 0, y: 0, k: K, tilt: TILT }), zz = o.z ?? 0; st.pos = [0, 0, zz]; st._s = null; const h = c0.px(solved(st).J.head), Y = camY ?? o.y - h[1]; st.pos = [(o.x - h[0]) / K, (Y - (o.y - h[1])) / K, zz]; st._s = null;   // feet stay near world y 0: the cloth of the base knows the floor there
  { const cN = camera({ x: 0, y: Y, k: K, tilt: TILT }), nk = solved(st).J.neck ?? solved(st).J.chest, q = cN.px(nk); st.face.neck = [q[0], q[1] + 0.04 * o.k]; }
  const mine = (S) => ((cy >= -1e-6) === (S === "L") ? "R" : "L"), over = {};
  for (const S of ["L", "R"]) {
    const Q = mine(S), sd = Q === "L" ? 1 : -1, H = o.hands?.[S], J = solved(st).J, shd = J["shoulder" + Q];
    if (!H?.at) { const c = (kit.c ?? 0) * sd; hang(st, Q, { fwd: (0.08 + (kit.run ? 0.3 : 0.46) * c) * z + (kit.run ? 0.22 * z : 0), bend: kit.run ? 1.9 : 0.5 + Math.abs(c) * 0.4 }); continue; }
    const zh = zz + (H.z ?? 0.75) * z, p = [H.at[0] / K, -((H.at[1] - Y) / K) + zh * TILT, zh], ps = POSE[H.pose ?? "relax"] ?? H.pose, v = sub(p, shd), a = H.aim ? unit([H.aim[0], -H.aim[1], H.aim[2] ?? 0.12]) : unit(add(unit(v), [0, -0.05, 0.1])), r0 = { p, aim: a, pose: ps, to: H.to, u: H.u, swing: H.swing ?? 32, ...(H.palm ? { palm: unit(Array.isArray(H.palm) ? H.palm : PALM[H.palm]) } : {}), ...(H.side ? { side: H.side } : {}) };
    if (H.pole) { const w = mv(Ry(-yaw), [H.pole[0], -H.pole[1], H.pole[2] ?? 0]); r0.pole = [w[0] * sd, w[1], w[2]]; }
    const r = within(st, Q, r0); reach(st, Q, r.p, r); st.wanted = { ...(st.wanted ?? {}), [Q]: p }; over[Q] = H.over !== false;
  }
  return { who, o, st, mine, over, z, lx, Y };
}
function points(u, cam, head) {
  const { st, mine } = u, J = solved(st).J, px = (p) => cam.px(p).slice(0, 2), at = { ...head, chest: px(J.chest) }, miss = {}, hl = st.P.handLen;
  for (const S of ["L", "R"]) { const Q = mine(S), h = st.hands[Q], g = gripOf(h.pose, h), w = J["wrist" + Q], grip = sub(add(w, mul(h.aim, g[0] * hl)), mul(h.thumb, g[1] * hl)); at["hand" + S] = px(grip); for (const [n, j] of [["shoulder", "shoulder"], ["elbow", "elbow"], ["wrist", "wrist"], ["hip", "hip"], ["knee", "knee"], ["foot", "ball"]]) at[n + S] = px(J[j + Q]); at["aim" + S] = (() => { const d = cam.dir(h.aim); return Math.atan2(d[1], d[0]) / D2R; })(); if (st.wanted?.[Q]) { const a = px(st.wanted[Q]), b = at["hand" + S]; miss[S] = R1(Math.hypot(a[0] - b[0], a[1] - b[1])); } }
  return { at, miss };
}
const armsOnly = (P) => ({ ...P, draw(st, cam) { const r = P.draw(st, cam); return { ...r, lower: "", torso: "", headBack: "", hairMid: "", headFront: "" }; } });
// her mother's shawl: over the shoulders and the upper arms, crossed on the chest; it follows them
function shawlOver(at, k, yaw, o) {
  const c = Math.cos(yaw * D2R), back = c < -0.2, L = at.shoulderL, R = at.shoulderR, C = at.chest, eL = mixP(L, at.elbowL, 0.62), eR = mixP(R, at.elbowR, 0.62), t = o.t ?? 0, sw = 0.012 * k * Math.sin(t * 1.3), w = 0.3 * k, nx = [lerp(L[0], R[0], 0.5), Math.min(L[1], R[1])], out = (p, q, d) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l * d, -(q[0] - p[0]) / l * d]; };
  const oL = out(L, eL, -w), oR = out(R, eR, w), s = Math.abs(c), top = (g, z, y) => [nx[0] + g * z * k * (0.45 + 0.55 * s), nx[1] + y * k], foot = [C[0] + sw, C[1] + (back ? 1.5 : 1.02) * k];
  const P = [top(-1, 0.2, -0.2), [L[0] - 0.12 * k, L[1] - 0.12 * k], [L[0] + oL[0] * 0.85, L[1] + 0.24 * k], [eL[0] + oL[0] * 0.95, eL[1] + 0.06 * k], [eL[0] + 0.12 * k, eL[1] + 0.24 * k], [lerp(C[0], L[0], 0.45), C[1] + 0.62 * k], foot, [lerp(C[0], R[0], 0.45), C[1] + 0.62 * k], [eR[0] - 0.12 * k, eR[1] + 0.24 * k], [eR[0] + oR[0] * 0.95, eR[1] + 0.06 * k], [R[0] + oR[0] * 0.85, R[1] + 0.24 * k], [R[0] + 0.12 * k, R[1] - 0.12 * k], top(1, 0.2, -0.2), ...(back ? [] : [[nx[0], C[1] - 0.12 * k]])], d = curve(P, back ? [0, 6, 12] : [0, 6, 12, 13]);
  const f = (a, b, z) => [a, [lerp(a[0], b[0], 0.5) + z * k, lerp(a[1], b[1], 0.55)], b], fl = [f(P[1], P[4], 0.06), f(P[11], P[8], -0.06), f(top(-1, 0.14, 0.02), foot, -0.07), f(top(1, 0.16, 0.02), [foot[0] - 0.05 * k, foot[1] - 0.3 * k], 0.1)];
  return shawlCloth({ d, k: 0.33 * k, at: C, folds: fl, flow: 0.55, edge: [0.13, 0.8], n: 40, fringe: 0.5, t, seed: 4, lt: o.light ?? 1, lw: Math.max(3, 0.02 * k) }) + (back ? "" : brush([P[13], [C[0] + 0.02 * k, C[1] + 0.3 * k], [C[0] - 0.1 * k, C[1] + 0.72 * k]], [0.018 * k, 0.018 * k, 0.4], INK));
}
export function person(who, o = {}) {
  if (who === "gul") o = { scarf: "slipped", ...o };
  const u = setUp(who, o, o.k), { st } = u, cam = camera({ x: 0, y: u.Y, k: o.k, tilt: TILT, lt: u.lx }); let head = {}; const draw = st.P.head; st.P.head = (a, b) => { const h = draw(a, b); head = h.at ?? {}; return h; };
  const fin = (s) => slim(o.rim ? rimmed(s, o.rim, 0.02 * o.k * u.lx) : s); st.hide = { L: !!u.over.L, R: !!u.over.R }; let front = fin(scene([st], [], cam).svg), hands = ""; const { at, miss } = points(u, cam, head);
  if (u.over.L || u.over.R) { const s2 = { ...st, P: armsOnly({ ...st.P, head: () => ({ back: "", front: "", at: {} }) }), hide: { L: !u.over.L, R: !u.over.R } }; hands = fin(scene([s2], [], cam).svg); }
  if (who === "mother" && o.shawl !== false) { const s = shawlOver(at, o.k, o.yaw ?? 0, o); if (hands) hands += s; else front += s; }
  front = once(front); hands = once(hands); return { back: "", front, hands, svg: front + hands, at, miss };
}

// ================================================================ READY POSES
const alive = (o, seed = 3) => { const t = o.t ?? 0, i = o.idle ?? 1; return { t, wt: Math.sin(t * 0.83 + seed * 2.1) * i, br: Math.sin(t * 1.85 + seed) * i, blink: o.blink ?? (i > 0 ? blinkAt(t, seed) : 0) }; };
function bustParts(o) {
  const a = alive(o), k = o.k, hy = o.yaw ?? 0, by = clamp(o.bodyYaw ?? hy / 3, -45, 45), lean = o.lean ?? 0, roll = (o.roll ?? 0) + lean * 0.4 + 0.7 * a.wt, x = o.x + a.wt * 0.004 * k, y = o.y + 0.003 * k * a.br, N = o.bodyAt ?? [o.x - Math.sin(roll * D2R) * 0.42 * k - Math.sin(by * D2R) * 0.05 * k, o.y + (0.63 + 0.0022 * (o.pitch ?? 0)) * k];
  const h = gulHead({ ...o, x, y, k, yaw: hy, roll, bodyYaw: by, blink: a.blink, neck: N, light: o.light ?? 1 }), b = coatBust({ N, k, yaw: by, lean, light: o.light ?? 1, rim: o.rim, t: a.t, snow: o.snow, wet: o.wet, arms: o.arms }), mode = o.scarf ?? "slipped", s = mode === "off" ? { back: "", front: "", at: {} } : scarfArt({ N, k, yaw: by, mode, wind: o.wind, past: o.past, t: a.t, light: o.light, snow: o.snow, tail: 1.3 });
  return { h, b, s, N, by, at: { ...h.at, neck: N, shoulderL: b.at.shL, shoulderR: b.at.shR, scarf: s.at.tip } };
}
const pack = (back, front, hands, at, more = {}) => ({ back, front, hands, svg: back + front + hands, at, miss: {}, ...more });
export function bust(o) { const p = bustParts(o); return pack(p.h.back, p.s.back + p.b.neck + p.b.body + p.s.front + p.h.front, "", p.at); }
export function pointFar(o) {
  const u = sm(0, 1, o.u ?? 1), k = o.k, g = o.at ?? KP.VIEWS.POINT.gate, s0 = [o.x + 0.45 * k, o.y + 0.95 * k], l = Math.hypot(g[0] - s0[0], g[1] - s0[1]) || 1, e = [s0[0] + (g[0] - s0[0]) / l * 1.72 * k, s0[1] + (g[1] - s0[1]) / l * 1.72 * k], a = (1 - u) * 78 * D2R, dx = e[0] - s0[0], dy = e[1] - s0[1], r = lerp(0.95, 1, u), at = [s0[0] + (dx * Math.cos(a) - dy * Math.sin(a)) * r, s0[1] + (dx * Math.sin(a) + dy * Math.cos(a)) * r], d = [at[0] - s0[0], at[1] - s0[1]];
  return person("gul", { expr: "stiff", look: [0.8, 0], yaw: 24, headYaw: 32, ...o, pose: "stand", hands: { R: { at, z: 0.45, pose: "point", aim: [d[0], d[1], 60], palm: "down", swing: 12, over: false } } });
}
export const runToUs = (o) => person("gul", { expr: "afraid", wind: 0.42 + 0.1 * Math.sin((o.step ?? 0) * TAU), bow: 4, ...o, y: o.y - 0.05 * o.k * Math.sin(TAU * 2 * (o.step ?? 0)), pose: "run", yaw: o.yaw ?? 0 });
export const runAway = (o) => person("gul", { wind: -0.45 + 0.1 * Math.sin((o.step ?? 0) * TAU), bow: 5, ...o, y: o.y - 0.05 * o.k * Math.sin(TAU * 2 * (o.step ?? 0)), pose: "run", yaw: o.yaw ?? 172 });
export function reachOut(o) {
  const u = clamp(o.u ?? 0), k = o.k, up = sm(0.25, 0.5, u), go = sm(0.5, 1, u), to = o.at ?? [o.x + 1.6 * k, o.y + 1.1 * k], bare = (g) => [o.x + (0.18 + g * 0.24) * k, o.y + (1.32 + 0.02 * Math.sin((o.t ?? 0) * 2 + g)) * k], R = mixP(bare(1), to, go), L = mixP(bare(-1), [o.x - 0.12 * k, o.y + 1.62 * k], go);
  return person("gul", { yaw: 38, headYaw: 40, expr: { from: { from: "stiff", to: "listening", u: clamp(u * 4) }, to: "smile", u: up }, look: [lerp(0.2, 0.7, up), lerp(0.9, 0.05, up)], pitch: lerp(17, 0, up), ...o, pose: "stand", to: "walk", toU: Math.sin(Math.PI * clamp(go)) * 0.9, step: 0.05 + 0.4 * go, stride: 0.8,
    hands: { R: { at: R, z: 0.8, pose: "flat", aim: [1, lerp(-0.15, -0.05, go), 0.35], palm: "up", swing: 22 }, L: { at: L, z: 0.75, pose: "flat", aim: [1, lerp(-0.1, 0.5, go), 0.35], palm: "up", swing: 22 } } });
}
export function coverMouth(o) {
  const k = o.k, c = sm(0, 1, o.cover ?? 1), y = o.y + (o.drop ?? 0), t = o.t ?? 0, trem = (o.tremble ?? 0.5) * 0.005 * k, p = bustParts({ expr: "lipsShut", ...o, y, arms: "none", bodyAt: o.bodyAt && [o.bodyAt[0], o.bodyAt[1] + (o.drop ?? 0)] }), m = p.at.mouth, r = (o.roll ?? 0) + (o.lean ?? 0) * 0.4, lt = o.light ?? 1; let arms = "", hands = ""; const at = { ...p.at };
  // the right hand of the picture lies under the other one; both come up from below, the elbows stay outside
  for (const g of [1, -1]) {
    const S = 0.6 * k, sh = g < 0 ? p.at.shoulderL : p.at.shoulderR, a1 = (g < 0 ? -22 : 202) + r - (g < 0 ? -3 : 3), palmAt = [m[0] + g * 0.02 * k, m[1] + (g < 0 ? 0.045 : 0.01) * k], w1 = [palmAt[0] - Math.cos(a1 * D2R) * S * 0.62, palmAt[1] - Math.sin(a1 * D2R) * S * 0.62], w0 = [sh[0] + g * 0.02 * k, sh[1] + 1.75 * k], a0 = 90 - g * 14, w = [lerp(w0[0], w1[0], c) + g * 0.22 * k * Math.sin(Math.PI * c) + trem * Math.sin(t * 38 + g), lerp(w0[1], w1[1], c) + trem * Math.sin(t * 33 + g * 2)];
    const am = ((a1 - a0 + 540) % 360) - 180, ang = a0 + am * sm(0.25, 1, c), fr = [sh[0] + g * 0.03 * k, sh[1] + 0.2 * k], el = [lerp(sh[0] + g * 0.16 * k, sh[0] + g * 0.2 * k, c), lerp(sh[1] + 0.98 * k, sh[1] + 0.92 * k, c)], back = [w[0] - Math.cos(ang * D2R) * 0.03 * k, w[1] - Math.sin(ang * D2R) * 0.03 * k];
    const sv = sleeve({ from: fr, elbow: el, to: back, k, light: lt, w: [0.23, 0.215, 0.18, 0.14], seed: 5 + g, snow: o.snow, rim: o.rim, owner: "gul", midX: p.N[0], holding: false }), h = palmHand({ x: w[0], y: w[1], ang, side: g < 0 ? 1 : -1, S, curl: 0, light: lt, owner: "gul", pose: "palm" }); arms += sv.svg; hands += sv.hole; if (g > 0) { arms = sv.svg; hands = `${sv.hole}${h.svg}`; at.handR = h.grip; at._r = arms + hands; } else { at.handL = h.grip; at._l = sv.svg + sv.hole + h.svg; }
  }
  const both = at._r + at._l; delete at._r; delete at._l; return pack(p.h.back, p.s.back + p.b.neck + p.b.body + p.s.front + p.h.front, slimD(both), at);
}
export function leanBack(o) {
  const y = clamp(o.yawn ?? 0), open = sm(0, 0.35, y) * (1 - sm(0.68, 1, y)), base = o.expr ?? "sleepy";
  return bust({ scarf: "off", roll: 5, pitch: -7, lean: 3, ...o, y: o.y - 0.035 * o.k * open, roll: (o.roll ?? 5) + 4 * open, pitch: (o.pitch ?? -7) - 9 * open, expr: open > 0 ? { from: base, to: "yawn", u: open } : base });
}
export function dropDown(o) {
  const u = clamp(o.u ?? 1), k = o.k, run = clamp(u / 0.55), d = sm(0.5, 1, u), hit = u > 0.9 ? Math.sin((u - 0.9) / 0.1 * Math.PI) * 0.05 : 0, dx = (1 - (1 - (1 - run) ** 1.4)) * (o.from ?? 1.6) * k, x = o.x + dx + (1 - d) * 0.35 * k, y = o.y - (1 - d) * 1.2 * k + hit * k, g = o.at;
  return person("gul", { expr: { from: "relief", to: "joy", u: d }, scarf: "off", ...o, x, y, yaw: o.yaw ?? -58, headYaw: o.headYaw ?? -50, bow: lerp(8, 4, d) + hit * 120, pose: "run", step: 0.12 + run * 1.1, to: "kneel", toU: d, wind: 0.4 * (1 - d) + (o.wind ?? 0), hands: g ? { L: { at: mixP([x - 0.75 * k, y + 1.2 * k], g, sm(0.7, 1, u)), z: 0.7, pose: "flat", palm: "away" } } : undefined });
}
export function chestPush(o) {
  const u = clamp(o.u ?? 0), k = o.k, [cx, cy] = o.chest ?? [KP.VIEWS.DAY.chest[0], KP.VIEWS.DAY.chest[1] - 170], push = sm(0, 0.5, u), off = sm(0.52, 0.72, u), shut = sm(0.7, 0.96, u), t = o.t ?? 0, bump = 0.02 * k * Math.sin(push * Math.PI * 3) * (1 - push), dn = [cx - 0.1 * k, cy + lerp(-0.62, 0.12, push) * k + bump], lidUp = [cx + 0.1 * k, cy - 0.78 * k], lidDn = [cx - 0.12 * k, cy + 0.02 * k], lid = [lerp(lidUp[0], lidDn[0], shut), lerp(lidUp[1], lidDn[1], shut)];
  const R = mixP(dn, lid, off), L = mixP([dn[0] - 0.3 * k, dn[1] - 0.05 * k], [lid[0] - 0.42 * k, lid[1] + 0.03 * k], off);
  const p = person("mother", { yaw: 48, headYaw: 40, pitch: 14, look: [0.5, 0.7], expr: "calm", bow: 14 + 10 * push - 6 * off + 8 * shut, ...o, y: o.y + (0.1 * push - 0.06 * off + 0.08 * shut) * k, pose: "kneel", hands: { R: { at: R, z: 0.55, pose: off > 0.4 ? "flat" : "grip", aim: [0.5, 0.85, 0.2], palm: off > 0.4 ? "down" : undefined, swing: 24 }, L: { at: L, z: 0.8, pose: "flat", aim: [0.8, 0.5, 0.2], palm: "down", swing: 26 } } });
  const held = o.held && off < 0.35 ? o.held(p.at.handR, p.at.aimR) : ""; void t; return { ...p, hands: held + p.hands, svg: p.front + held + p.hands, lid: 1 - shut, comb: dn };
}
// ---------- her two boots from above, toes up the picture: they run home, into the big prints
function bootTop(x, y, k, ang, lift, side) {
  const z = 1 + 0.1 * lift, c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), T = ([a, b]) => [x + (a * side * c - b * s) * k * z, y + (a * side * s + b * c) * k * z], lw = Math.max(3.5, 0.034 * k), li = lw * 0.6, cv = (P, cor) => curve(P.map(T), cor), D = cv([[-0.17, -0.5], [0.02, -0.56], [0.19, -0.46], [0.235, -0.24], [0.2, 0.02], [0.185, 0.3], [0.13, 0.46], [0, 0.5], [-0.13, 0.46], [-0.18, 0.3], [-0.185, 0.02], [-0.225, -0.26]]);
  const sole = cv([[-0.2, -0.52], [0.02, -0.6], [0.225, -0.49], [0.27, -0.24], [0.235, 0.02], [0.22, 0.32], [0.16, 0.5], [0, 0.545], [-0.16, 0.5], [-0.215, 0.32], [-0.22, 0.02], [-0.26, -0.26]]), b = (P, w, col, op) => brush(P.map(T), P.map((_, i) => (i === 0 || i === P.length - 1 ? 0.2 : 1) * w), col, op);
  const lace = [-0.2, -0.11, -0.02].map((v) => b([[-0.1, v + 0.01], [0, v - 0.02], [0.1, v + 0.01]], li * 1.6, M.bootL)).join(""), snowT = fillP(flakes([x - 0.2 * k, y - 0.55 * k, x + 0.2 * k, y - 0.1 * k], 9, k, 7 + side, null), M.snowL, 0.9);
  const shaft = form(cv([[-0.16, 0.1], [0, 0.03], [0.16, 0.1], [0.2, 0.3], [0.15, 0.47], [0, 0.53], [-0.15, 0.47], [-0.2, 0.3]]), M.bootL, M.boot, { lw, sh: 0.05 * k }) + form(cv([[-0.12, 0.17], [0, 0.11], [0.12, 0.17], [0.145, 0.31], [0.1, 0.42], [0, 0.46], [-0.1, 0.42], [-0.145, 0.31]]), M.knit, mix(M.knitS, INK, 0.3), { lw: li, sh: 0.06 * k });
  return fillP(sole, INK) + form(D, M.boot, M.bootS, { lw, sh: 0.06 * k, in: b([[-0.15, -0.34], [0.0, -0.42], [0.16, -0.32]], li * 1.3, mix(M.bootS, INK, 0.4)) + b([[-0.09, -0.49], [0.03, -0.515], [0.12, -0.46]], li * 2.2, M.bootL) + b([[0.16, -0.24], [0.15, -0.05], [0.13, 0.1]], li * 1.6, M.bootL) + lace + snowT }) + shaft;
}
export function bigBoots(o) {
  const P = o.at ?? KP.VIEWS.PRINTS.prints.slice().reverse(), k = o.k ?? 165, q = clamp(o.step ?? 0, 0, P.length - 1), out = [[], []], at = {};
  for (const f of [0, 1]) {   // foot f stands on the prints f, f + 2, ...; while the other one stands it flies two prints on
    const spot = (i) => P[i] ?? (i < 0 ? [P[0][0] + (P[1][0] - P[0][0]) * i, P[0][1] - (P[1][1] - P[0][1]) * i] : [lerp(P[P.length - 1][0], P[P.length - 2][0], i - P.length + 1), P[P.length - 1][1] - (i - P.length + 1) * 180]), n = Math.floor((q - f) / 2) * 2 + f, w = sm(0.12, 0.88, q - n - 1), a = spot(n), b = spot(n + 2), lift = Math.sin(Math.PI * w), x = lerp(a[0], b[0], w), y = lerp(a[1], b[1], w), side = a[0] > 540 ? 1 : -1, sx = 0.16 * k * lift, sy = 0.2 * k * lift;
    out[lift > 0.02 ? 1 : 0].push(`<ellipse cx="${R1(x + sx)}" cy="${R1(y + sy + 0.05 * k)}" rx="${R1(0.3 * k)}" ry="${R1(0.6 * k)}" fill="${M.snowD}" opacity="${R1((0.55 - 0.25 * lift) * 10) / 10}"/>` + bootTop(x, y, k, side * 6, lift, side)); at[f ? "R" : "L"] = [x, y]; logLeg({ owner: "gul", hip: [x, y + k], knee: [x, y + 0.6 * k], ankle: [x, y + 0.3 * k], k: 1, close: true });
  }
  return { back: "", front: out[0].join("") + out[1].join(""), hands: "", svg: out[0].join("") + out[1].join(""), at, miss: {} };
}

// ================================================================ THE SHAPE IN THE STORM: tall, bent far over the wood. Only the hair catches light; snow caked; a dark hollow where a face would be
export function stormShape(o = {}) {
  const [vx, vy, vk] = KP.VIEWS.OVER.people.shape, x = o.x ?? vx, y = o.y ?? vy, k = o.k ?? vk, t = o.t ?? 0, sw = Math.sin(t * 0.9), W = o.wind ?? 0.8, lw = Math.max(4, 0.022 * k), li = lw * 0.55, Pp = ([a, b]) => [x + a * k + 0.012 * k * sw * (1 - b * 0.3), y + b * k + 0.006 * k * Math.sin(t * 1.7)], cv = (P, c) => curve(P.map(Pp), c), dk = mix(M.mdressS, INK, 0.42), dm = mix(M.mdressS, INK, 0.12), dl = mix(M.mdress, M.mdressL, 0.4);
  const u = sm(0, 1, o.scrape ?? 0.4), handY = o.handY ?? KP.VIEWS.OVER.pileTop, hand = [lerp(o.x0 ?? 250, o.x1 ?? 770, u), handY - 0.05 * k + 0.012 * k * Math.sin(u * 60)], lan = Math.max(0, o.lantern ?? 1);
  // the body: a dark dress, the back higher than the head, down behind the wood
  const bd = cv([[-0.5, 0.1], [-0.2, -0.62], [0.35, -0.98], [1.0, -0.86], [1.42, -0.2], [1.55, 0.7], [1.72, 2.2], [1.8, 3.4], [-0.7, 3.4], [-0.62, 2.0], [-0.6, 0.9]], [7, 8]), fold = (P, w, c, op) => brush(P.map(Pp), P.map((_, i) => (i === 0 || i === P.length - 1 ? 0.1 : 1) * w * k), c, op);
  const cake = (L, w) => { const A = L.map(Pp), top = [], bot = []; A.forEach((p, i) => { const h = i === 0 || i === A.length - 1 ? 0.01 : w * (0.7 + 0.6 * hash(i * 3.1 + w * 50)); top.push([p[0], p[1] - h * k * 0.45]); bot.push([p[0] + 0.02 * k * hash(i), p[1] + h * k * (0.6 + 0.5 * hash(i * 7.7))]); }); return fillP(curve([...top, ...bot.reverse()], [0, A.length - 1]), M.snowL) + brush(bot.map((p) => [p[0], p[1] - 0.01 * k]), bot.map((_, i) => (i === 0 || i === bot.length - 1 ? 0.2 : 0.03 * k)), M.snowS, 0.9); };
  const body = form(bd, dm, dk, { lw, sh: 0.09 * k, up: 0.6, in: fold([[0.4, -0.6], [0.9, 0.2], [1.0, 1.4], [0.95, 2.8]], 0.2, dk, 0.8) + fold([[1.1, -0.4], [1.35, 0.6], [1.4, 2]], 0.09, dk, 0.8) + fold([[-0.1, 1.0], [0.1, 1.9], [0.05, 3]], 0.16, dk, 0.8) + fold([[0.7, -0.62], [1.15, 0.1], [1.25, 1.0]], 0.035, dl, 0.7) + fold([[0.2, 1.2], [0.35, 1.9], [0.32, 2.7]], 0.03, dl, 0.6) }) + cake([[-0.32, -0.42], [-0.05, -0.76], [0.35, -0.96], [0.75, -0.95], [1.08, -0.78], [1.3, -0.45]], 0.16) + cake([[1.2, 0.35], [1.4, 0.3], [1.54, 0.5]], 0.08) + cake([[-0.5, 1.5], [-0.3, 1.45], [-0.1, 1.58]], 0.06);
  // one stiff arm: shoulder, elbow (always on the outer side), hand on the wood
  const limb = (S, L, E_, w) => { const q = [S, mixP(S, E_, 0.5), E_, mixP(E_, L, 0.5), L].map((p, i) => (i === 2 ? mixP(p, mixP(S, L, 0.5), 0.12) : p)), d = curve([...q.map((p, i) => off(q, i, -w[i] * k)), ...q.map((p, i) => off(q, i, w[i] * k)).reverse()], [0, 4, 5, 9]); return form(d, dm, dk, { lw, sh: 0.05 * k, up: 0.8, in: brush([off(q, 1, w[1] * 0.5 * k), off(q, 2, w[2] * 0.4 * k), off(q, 3, w[3] * 0.5 * k)], [0.2, 0.03 * k, 0.2], dl, 0.7) + brush([off(q, 2, -w[2] * k), off(q, 2, w[2] * 0.2 * k)], [li * 1.6, 0.3], INK) }); }, off = (q, i, w) => { const a = q[Math.max(0, i - 1)], b = q[Math.min(q.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[i][0] - (b[1] - a[1]) / l * w, q[i][1] + (b[0] - a[0]) / l * w]; };
  const S1 = Pp([-0.12, 0.35]), e1 = [Math.min(S1[0], hand[0]) - (0.42 - 0.2 * u) * k + 0.12 * k * u, lerp(S1[1], hand[1], 0.42)], wr = [hand[0] - 0.02 * k, hand[1] - 0.2 * k], arm1 = limb(S1, wr, e1, [0.2, 0.19, 0.16, 0.14, 0.125]) + brush([[wr[0] - 0.1 * k, wr[1] - 0.12 * k], [wr[0], wr[1] - 0.15 * k], [wr[0] + 0.1 * k, wr[1] - 0.12 * k]], [0.2, 0.05 * k, 0.2], M.snowL);
  const sk = { f: mix(M.skin, M.snowS, 0.55), s: mix(M.skinS, M.snowD, 0.5) }, hd = ((a) => { const T = ([p, q]) => [wr[0] + (p * Math.cos(a) - q * Math.sin(a)) * 0.44 * k, wr[1] + (p * Math.sin(a) + q * Math.cos(a)) * 0.44 * k], d = curve([[-0.12, -0.17], [0.14, -0.24], [0.42, -0.29], [0.68, -0.3], [0.9, -0.23], [0.86, -0.12], [0.74, -0.09], [0.96, -0.02], [0.94, 0.09], [0.76, 0.1], [0.88, 0.17], [0.82, 0.27], [0.55, 0.27], [0.3, 0.24], [-0.12, 0.17]].map(T), [0, 14]), th = curve([[0.12, 0.16], [0.26, 0.38], [0.42, 0.52], [0.54, 0.46], [0.46, 0.3], [0.36, 0.14]].map(T)); logHand({ owner: "shape", wrist: wr, tip: T([1, 0]), grip: T([0.7, 0]), pose: "palm", big: true }); return form(th, sk.f, sk.s, { lw, sh: 0.03 * k }) + form(d, sk.f, sk.s, { lw, sh: 0.04 * k, in: fillP(flakes([wr[0] - 0.12 * k, wr[1], wr[0] + 0.12 * k, wr[1] + 0.18 * k], 7, k, 3), M.snowL, 0.9) }); })(84 * D2R);
  logArm({ owner: "shape", shoulder: S1, elbow: e1, wrist: wr, k: 1, headH: k, headW: 0.8 * k, handLen: 0.44 * k, sleeveW: 0.38 * k, cuff: wr, glove: wr, side: true });
  // the other arm holds the lantern a little away from it, low at the right
  const S2 = Pp([1.12, 0.1]), rp = [x + 1.5 * k, y + 1.02 * k], sg = ((o.swing ?? 7 * Math.sin(t * 2.4))) * D2R, arm2 = limb(S2, [rp[0], rp[1] - 0.12 * k], [S2[0] + 0.44 * k, S2[1] + 0.45 * k], [0.19, 0.18, 0.16, 0.13, 0.12]), fist = form(curve([[-0.13, -0.16], [0.12, -0.17], [0.17, 0], [0.1, 0.13], [-0.09, 0.13], [-0.17, 0]].map(([a, b]) => [rp[0] + a * k, rp[1] + b * k])), sk.f, sk.s, { lw, sh: 0.04 * k });
  const Q = ([a, b]) => [rp[0] + (a * Math.cos(sg) - b * Math.sin(sg)) * k, rp[1] + (a * Math.sin(sg) + b * Math.cos(sg)) * k], lv = (P, c) => curve(P.map(Q), c), gc = Q([0, 0.5]), lantern = `<path d="${lv([[0, 0.08], [-0.14, 0.2], [-0.15, 0.3]], [0, 2]).replace(/Z$/, "")}" fill="none" stroke="${INK}" stroke-width="${R1(lw)}"/><path d="${lv([[0, 0.08], [0.14, 0.2], [0.15, 0.3]], [0, 2]).replace(/Z$/, "")}" fill="none" stroke="${INK}" stroke-width="${R1(lw)}"/>` + form(lv([[-0.15, 0.32], [0.15, 0.32], [0.18, 0.7], [-0.18, 0.7]], [0, 1, 2, 3]), mix(M.winD, E.lantern, 0.25 + 0.65 * Math.min(1, lan)), mix(M.winD, E.lantern, 0.15 + 0.4 * Math.min(1, lan)), { lw, sh: 0.03 * k, in: fillP(lv([[0, 0.45], [0.05, 0.56], [0, 0.66], [-0.05, 0.56]]), E.flameCore, Math.min(1, lan)) + brush([Q([0, 0.32]), Q([0, 0.7])], [lw * 0.7, lw * 0.7], INK) }) + form(lv([[-0.2, 0.33], [-0.09, 0.22], [0.09, 0.22], [0.2, 0.33]], [0, 3]), M.iron, mix(M.iron, INK, 0.5), { lw }) + form(lv([[-0.21, 0.7], [0.21, 0.7], [0.2, 0.77], [-0.2, 0.77]], [0, 1, 2, 3]), M.iron, mix(M.iron, INK, 0.5), { lw }) + fillP(lv([[-0.21, 0.34], [-0.1, 0.17], [0.09, 0.16], [0.21, 0.33], [0.1, 0.4], [0.13, 0.52], [0.02, 0.43], [-0.1, 0.56], [-0.17, 0.44]]), M.snowL) + fillP(lv([[-0.19, 0.71], [-0.18, 0.6], [-0.05, 0.66], [0.08, 0.63], [0.19, 0.71]]), M.snowL);
  const gid = uid("L"), halo = lan > 0.02 ? `<radialGradient id="${gid}" gradientUnits="userSpaceOnUse" cx="${R1(gc[0])}" cy="${R1(gc[1])}" r="${R1(1.05 * k)}"><stop offset="0" stop-color="${E.lantern}" stop-opacity="${R1(5 * Math.min(1, lan)) / 10}"/><stop offset="1" stop-color="${E.lantern}" stop-opacity="0"/></radialGradient><circle cx="${R1(gc[0])}" cy="${R1(gc[1])}" r="${R1(1.05 * k)}" fill="url(#${gid})"/>` : "";
  // the head: a dark hollow in a mane that whips to the right. every strand its own way, all from the crown
  const C = Pp([0.02, -0.1]), hol = mix(M.hairS, INK, 0.72), hc = mix(M.hairS, INK, 0.25), hm = mix(M.hair, M.hairS, 0.4), hl = mix(M.hairL, M.snowL, 0.5);
  const strand = (i, a0, len, w, n = 8) => { const h = hash(i * 3.7), P = [[C[0] + Math.cos(a0) * 0.2 * k, C[1] + Math.sin(a0) * 0.26 * k]]; let an = a0; const wdA = (12 - 20 * h) * D2R; for (let j = 1; j <= n; j++) { const v = j / n, want = lerp(Math.PI / 2, wdA, W * (0.55 + 0.45 * hash(i * 1.9))) + (0.5 * Math.sin(t * (4.2 + h) - v * 4.5 + i * 1.7) + 0.22 * Math.sin(t * 7.3 - v * 7 + i)) * (0.3 + v); an += ((((want - an) + Math.PI * 3) % TAU) - Math.PI) * 0.34; P.push([P[j - 1][0] + Math.cos(an) * len * k / n, P[j - 1][1] + Math.sin(an) * len * k / n]); } return { P, W: P.map((_, j) => w * k * (j === 0 ? 0.8 : 1) * Math.max(0.02, 1 - (j / n) ** 2)) }; };
  const N = 26, all = Array.from({ length: N }, (_, i) => strand(i, lerp(-205, 25, (i * 7 % N) / (N - 1)) * D2R, 1.0 + 0.95 * hash(i * 2.3), 0.13 + 0.08 * hash(i * 5.1))), art = (L, f) => fillP(L.map((s) => brushD(s.P, s.W.map((v) => v + lw * 1.5))).join(""), INK) + L.map((s, i) => brush(s.P, s.W, i % 3 ? f : mix(f, hm, 0.6)) + fillP(hairD(s.P.map((p, j) => [p[0], p[1] - s.W[j] * 0.26]), s.W[3] * 0.24), hl, 0.9) + (i % 2 ? fillP(hairD(s.P.slice(1).map((p, j) => [p[0], p[1] + s.W[j + 1] * 0.16]), 0.012 * k), hl, 0.6) : "")).join("");
  const skull = form(cv([[-0.4, 0.12], [-0.42, -0.28], [-0.14, -0.6], [0.24, -0.58], [0.46, -0.25], [0.4, 0.2], [0.18, 0.5], [-0.12, 0.5]]), hol, mix(hol, INK, 0.5), { lw, sh: 0.05 * k }), fore = [31, 37, 41, 47, 53, 59, 61].map((i, j) => strand(i, lerp(-170, -20, j / 6) * D2R, 0.95 + 0.5 * hash(i), 0.1 + 0.05 * hash(i * 1.3)));
  const mane = art(all.slice(0, 15), hc), top = art(all.slice(15), hm) + art(fore, hm), caked = ((d) => { for (const [q, s] of [...all.slice(15), ...fore].entries()) for (const v of [0.12, 0.3, 0.46]) if (hash(q * 3.1 + v * 9) > 0.35) { const p = along(s.P, v), r = (0.03 + 0.045 * hash(q * 7 + v)) * k; d += `M${R1(p[0] - r * 1.5)} ${R1(p[1])}q${R1(r * 0.5)} ${R1(-r)} ${R1(r * 1.4)} ${R1(-r * 0.8)}t${R1(r * 1.5)} ${R1(r * 0.7)}t${R1(-r)} ${R1(r * 0.8)}t${R1(-r * 1.9)} ${R1(-r * 0.7)}Z`; } return fillP(d, M.snowL, 0.95); })("");
  logHead({ owner: "shape", head: [x, y], rot: 0, headH: k, headW: 0.8 * k, jaw: Pp([0.1, 0.5]), neckTop: Pp([0.1, 0.4]), neckBase: Pp([0.3, 0.4]), k: 1, view: "back", hidden: true });
  const back = slimD(arm2 + halo + lantern + fist + mane), front = slimD(body + skull + top + caked), hnd = slimD(arm1 + hd); return { back, front, hand: hnd, hands: hnd, svg: back + front + hnd, at: { hand, handGrip: hand, lantern: gc, head: [x, y] }, miss: {} };
}

// ---------- any of them as a flat shadow on a wall
export function shadowOf(who, o = {}) {
  const q = { ...o, light: undefined, rim: null, snow: 0, wet: 0, snowIn: 0, frost: 0 }, p = who === "bust" ? bust(q) : who === "leanBack" ? leanBack(q) : person(who, q), c = o.col ?? mix(M.wallD, INK, 0.45);
  return `<g opacity="${o.a ?? 0.62}">${p.svg.replace(/<path [^>]*opacity="[^"]*"[^>]*\/>/g, "").replace(/<ellipse[^>]*\/>/g, "").replace(/(fill|stroke)="#[0-9a-fA-F]{3,6}"/g, `$1="${c}"`)}</g>`;
}
