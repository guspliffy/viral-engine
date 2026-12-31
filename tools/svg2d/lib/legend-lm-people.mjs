// Until one o'clock: THE PEOPLE for the shot writer: the boy, the farmer, the little one, five runners, and the close-ups of the boy. You name the head's place on the screen (LP.VIEWS) and what they do; body, arms, clothes, breath and blinks follow. K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as LK from "./legend-lm-people.mjs";      per frame first: LL.resetIds(); LK.resetIds(); LL.mood(..)
//   const p = LK.person("boy" | "farmer" | "little", o) -> { back, front, hands, svg, at, miss }      DRAW p.front, (things between), p.hands (arms that lie over the own body); p.svg = both
//   o.x, o.y, o.k   HEAD CENTRE on the screen and px per head: [x, y, k] = LP.VIEWS.STRIP.people.boy
//   o.yaw           body, deg: 0 faces us, + = faces screen right, 90 profile, 180 from behind.   o.headYaw: the head's own screen yaw (default = yaw, keep within 75 of the body)
//   o.pitch (+ looks down) o.roll (+ clockwise)   o.lean deg toward screen right   o.bow deg forward   o.t seconds   o.idle 0..1 breath, blinks, weight (1)   o.shake 0..1 laughing or sobbing shoulders   o.legs: false = no legs (near shots)
//   o.pose  "stand" | "walk" (o.step = phase, 1 = two steps) | "tiptoe" | "sit"
//           "kneel"    boy: both knees; farmer: one knee (o.knee "one" | "both"; o.sit 0..1 sinks on the heels). o.armsUp 0..1: 0 = fists low before him, 1 = thrown up (22); o.armsIn: true = they go up close along the body
//           "pull"     9A: o.step: 0 grips low, .35 rips, .6 lays aside, 1 grips again. Draw PR.flaxBundle at the middle of at.handL / at.handR, between front and hands
//           "sitCart"  farmer: hands at the reins (yaw 165..180); little one: legs hang and swing, holds the jug out (o.out 0..1, o.reachX = heads to the side)
//           "carryJug" little one walks with the jug in both arms (o.step, o.slop)      "holdOut" (30) jug held out to us, o.out 0..1, bigger by nearness (o.holdY heads higher, - lower)
//           The jug is drawn for you (o.jug: false = not); at.jug, at.jugK.   o.tuck 0..1 = elbows down at the body, not out like wings; o.hug (1) x o.jugK = hands closer round a smaller jug
//   o.expr o.look [x, y] o.talk o.blink o.sweat o.dust o.tear o.tearSide o.lids o.eyeFigure: see folklore/cast/lm-heads.mjs (boy, farmer and little expressions are listed there). Always blend with { from, to, u }.   hatDown brings his beard and nose tip, never the eyes
//   o.hat           boy: true = straw hat on his head; o.hatOff 0..1 = it lifts off (her fingers at at.hat), 1 = gone.   farmer: hat always, o.hatDown: true = the brim hides his eyes (5-7)
//   o.shirt         boy: "new" (default) | "old" (grey, torn)      o.soil 0..1 earth on it (from 22 on)      o.snap1 o.snap2 0..1 the stitch at collar left / right tears, its thread curls
//   o.grab 0..1     boy: both hands clench the linen on his chest (16)
//   o.holdShirt     farmer: true = the new shirt hangs from his two fists (17: hands L at [x - .42 k, y + 1.02 k], R at [x + .42 k, y + 1.02 k], pose "fist", aim [+-.3, -1, 0], palm "away", z .85)
//   o.hands         { L: {..}, R: {..} }  L / R = SCREEN side. { at: [x, y] the grip, z: heads toward us (default .75), pose: "relax" | "grip" | "flat" | "push" | "point" | "fist" | "rest" | "hold", aim: [dx, dy, dz] way of the fingers,
//                   palm: "down" | "up" | "us" | "away" | [x, y, z], swing: elbow 0 hangs .. 90 out, pole: [x, y, z] way of the elbow, over: false = sorted by depth into `front` }   An arm too short stops softly: miss.L / miss.R = px it lacks (> 12 = move the target)
//   o.light { from: [x, y], col, a }   o.rim colour   o.headArt(a) another head
//   at (screen px)  crown top chin chinTip mouth eyeL eyeR nose neckTop throat hat hatBrimL hatBrimR | neckW collarL collarR collarMid stitch1 stitch2 (boy) | chest shoulderL R elbowL R handL R wristL R hipL R kneeL R footL R | jug jugK
//   LK.group([{ who, ...o }, ...]) -> { front, svg, people: [{ at, miss }] }   people who touch (5B): one scene, arms sorted by real depth; give each o.z (heads toward us)
//   LK.shadowMan(who, o + { col, a }) -> svg    a flat shadow of the same call
//   LK.runners([[x, y, k], ...] = LP.VIEWS.RUN.runners, t) -> svg      five field people running away from us (7A)
//   CLOSE-UPS (drawn at their LP place; o.x, o.y, o.k move and scale them)
//     LK.collar({ snap1, snap2 0..1, breath 0..1, talk, gulp, sweat, soil, t }) -> { svg, at: { stitch1, stitch2, collarMid, throat } }   12B 19B 27C. snap: .12 = it tears, then the thread falls like a drop and is gone at 1, a loose end stays
//     LK.earthHands({ hands = LP.VIEWS.HANDS.hands, mode, u, t, soil }) -> { back, svg, at }   "pull" (11A: u 0 grips, .35 strains, .55 out, 1 held up, soil falls) | "still" (9B: holds the lying bundle) | "rest" (23: fists in the earth, u opens them).   DRAW back (hole, mounds), the shadow, svg
//     LK.mouthNear({ talk, sweat, look, expr, hat, t }) (2)      LK.eyesNear({ look, wet 0..1, brow 0..1, blink, t }) (27A)  -> { svg, at }      LK.combHands({ x, y, u, t }) -> { svg, at.hand = the end of the fibres } (13)
//   Weight: boy 85 to 95 KB (+ 20 with the straw hat), farmer 75 to 105, little one 65 to 80; collar 82, mouthNear 104, eyesNear 91, earthHands 25 to 36, runners 175. Proven: yaw -90..90 and 118..180, every expression at 0, 40, 85.
//   LP.VIEWS.SHIRT: put the farmer 100 px further right than the plan, his shoulders are broad (see SHOTS[6] in the proof). SHOTS in legend-lm-people-proof.mjs = worked calls for 5B 6 8 9A 11B 22 26 30. Proof: node tools/svg2d/lib/legend-lm-people-proof.mjs [heads | shots | closeups | hat | strips]
// ===================================================================
import * as LL from "./legend-lm-look.mjs";
import { jug as jugArt, flaxBundle, basket } from "./legend-lm-props.mjs";
import { pack } from "./legend-lm-hat.mjs";
import { camera, scene, solved, reach, within, resetIds as figIds } from "./folklore/base/figure.mjs";
import { standing, hang, footAt } from "./folklore/base/stand.mjs";
import "./folklore/base/moves.mjs";   // first, or the base imports itself in a circle
import { walkPose } from "./folklore/base/moves-ground.mjs";
import { gripOf, handAt } from "./folklore/base/limbs.mjs";
import { logArm, logHand, logLeg } from "./limbs.mjs";
import { MAKE, makeField } from "./folklore/base/people/midday.mjs";
import { run as runMove } from "./folklore/base/moves-ground.mjs";
import { blinkAt, curve, brush, line, fillP } from "./folklore/cast/lm-heads.mjs";
import { add, sub, mul, unit, mv, Ry } from "./kit/skeleton.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = LL, D2R = Math.PI / 180, TAU = Math.PI * 2, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const resetIds = figIds;
const seat = (st, cam) => (st._cam = cam);   // the clothes of the farmer ask where his wrist is on the screen
const TILT = 0.12, SEED = { boy: 1, farmer: 4, little: 7 };
const PALM = { down: [0, -1, 0.1], up: [0, 1, 0.1], us: [0, 0, 1], away: [0, 0, -1] }, POSE = { relax: "relax", grip: "grip", flat: "palm", push: "palm", point: "pointUp", fist: "fist", rest: "rest", hold: "hold" };
const LIT = ["bskin", "bskinL", "fskin", "fskinL", "lskin", "lskinL", "shirt", "shirtL", "lshirt", "sleeve", "old", "vest", "vestL", "bhair", "bhairL", "fhair", "fhairL", "lhair", "lhairL", "hatL", "trous", "patch", "shorts", "straw", "strawL"];
function lit(L, fn) {   // the lit tones take the colour of the lamp, the shadows keep the colour of the room
  if (!L?.col || !(L.a > 0)) return fn(); const old = {}, h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), c2 = h(L.col), a = clamp(L.a) * 0.42; for (const q of LIT) { old[q] = M[q]; M[q] = "#" + h(M[q]).map((v, i) => Math.round(255 - (255 - v) * (255 - c2[i] * a) / 255).toString(16).padStart(2, "0")).join(""); }
  try { return fn(); } finally { Object.assign(M, old); }
}
const rimmed = (svg, col, d) => svg.replace(/<use href="#([^"]+)" fill="([^"]+)"\/>(?=(?:<clipPath id="\1c"><use href="#\1"\/><\/clipPath>)?<g clip-path="url\(#\1c\)">)/g, (m, id, tone) => `<use href="#${id}" fill="${col}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(d)}" y="${R1(-Math.abs(d) * 0.3)}" fill="${tone}"/></g>`).replace(/(<g clip-path="url\(#(mbh[^"]+)c\)">)(?=<use href="#\2")/g, "$1");

// the base writes every body twice (clip + form) and every hull in absolute numbers: written once and in short steps the same picture weighs a third
const short = (d) => { let cx = 0, cy = 0, o = "", first = true; for (const sub of d.slice(1).split("Z")) { if (!sub) continue; const P = thinOut(sub.replace(/^M/, "").split("L").map((q) => q.split(" ").map((v) => Math.round(+v * 10)))), num = (v) => { const a = Math.abs(v), t = (a % 10 ? (a < 10 ? "." + a : (a / 10).toFixed(1)) : String(a / 10)); return (v < 0 ? "-" : "") + t; }, pair = (x, y) => { const b = num(y); return num(x) + (b[0] === "-" ? b : " " + b); }; o += (first ? "M" : "m") + pair(P[0][0] - cx, P[0][1] - cy); [cx, cy] = P[0]; first = false; const sx = cx, sy = cy; let l = "l"; for (const [x, y] of P.slice(1)) { if (x === cx && y === cy) continue; const q = pair(x - cx, y - cy); o += l === "l" ? l + q : q[0] === "-" ? q : " " + q; l = ""; cx = x; cy = y; } o += "z"; cx = sx; cy = sy; } return o; };
// points that lie on the line between their neighbours (less than .3 px off) are left out
let THIN = 3;
const thinOut = (P) => { const keep = new Uint8Array(P.length), go = [[0, P.length - 1]]; keep[0] = keep[P.length - 1] = 1; while (go.length) { const [a, b] = go.pop(), dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], l = Math.hypot(dx, dy); let w = 0, n = -1; for (let i = a + 1; i < b; i++) { const ex = P[i][0] - P[a][0], ey = P[i][1] - P[a][1], d = l > 0.5 ? Math.abs(ex * dy - ey * dx) / l : Math.hypot(ex, ey); if (d > w) { w = d; n = i; } } if (w > THIN) { keep[n] = 1; go.push([a, n], [n, b]); } } return P.filter((_, i) => keep[i]); };
const thinInk = (v) => { const w = v * 0.84; return R1(w < 24.5 ? w : 24.5 + (w - 24.5) * 0.45); };   // as fine as the ink of the heads
const slim = (svg) => svg.replaceAll('stroke="#1a1226"', `stroke="${E.ink}"`).replace(new RegExp(`stroke="${E.ink}" stroke-width="([\\d.]+)"`, "g"), (m, v) => `stroke="${E.ink}" stroke-width="${thinInk(+v)}"`).replaceAll("#1a1226", E.ink).replace(/<clipPath id="([^"]+)c">((?:<path d="[^"]*"\/>)+)<\/clipPath><defs><g id="\1">\2<\/g><\/defs>/g, (m, id, p) => `<defs><path id="${id}" d="${p.replace(/<path d="|"\/>/g, "")}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>`).replace(/ d="(M[-\d. MLZ]+Z)"/g, (m, d) => ` d="${short(d)}"`);

// where a sleeve starts at the shoulder its line may curl back into itself: the little hook is cut off
const unhook = (svg, k) => svg.replace(/(<path id="[^"]+" d=")M(-?[\d.]+) (-?[\d.]+)(c[^"Z]+)(" fill="none")/g, (m, a, x0, y0, body, z) => {
  const N = (body.match(/-?\d*\.?\d+/g) ?? []).map(Number), G = []; for (let i = 0; i + 5 < N.length; i += 6) G.push(N.slice(i, i + 6)); if (G.length < 6) return m; const len = G.map((g) => Math.hypot(g[4], g[5])), dir = G.map((g) => Math.atan2(g[5], g[4]));
  const cut = (I) => { let l = 0, j = 0; while (j < I.length - 1 && l < 0.42 * k) l += len[I[j++]]; const ref = dir[I[j]]; let n = 0, q = 0; for (let i = 0; i < j; i++) { q += len[I[i]]; const d = Math.abs(((dir[I[i]] - ref + 3 * Math.PI) % TAU) - Math.PI); if (d > 1.15 && q < 0.4 * k) n = i + 1; } return n; };
  const I = G.map((_, i) => i), n0 = cut(I), n1 = cut(I.slice().reverse()); if (!n0 && !n1) return m; if (G.length - n0 - n1 < 3) return m; let x = +x0, y = +y0; for (let i = 0; i < n0; i++) { x += G[i][4]; y += G[i][5]; }
  return `${a}M${R1(x)} ${R1(y)}${G.slice(n0, G.length - n1).map((g) => "c" + g.map(R1).join(" ")).join("")}${z}`; });
// bare forearm and hand are one skin: the base's line across the wrist goes (farmer)
function wrists(u, cam) {
  if (u.who !== "farmer") return ""; const J = solved(u.st).J, k = cam.k * u.z, w = Math.max(3.5, 0.026 * cam.k); let s = ""; for (const Q of ["L", "R"]) { if (!u.over[Q]) continue; const e = cam.px(J["elbow" + Q]), p = cam.px(J["wrist" + Q]), f = [p[0] - e[0], p[1] - e[1]], l = Math.hypot(...f); if (l < 0.3 * k) continue; const d = [f[0] / l, f[1] / l], q = (v, h) => `${R1(p[0] + d[0] * v * k - d[1] * h)} ${R1(p[1] + d[1] * v * k + d[0] * h)}`, H = [[-0.29, 0.143], [-0.08, 0.122], [0.05, 0.104]].map(([v, h]) => [v, h * k - w * 0.45]); s += `<path d="M${[...H.map(([v, h]) => q(v, h)), ...H.reverse().map(([v, h]) => q(v, -h))].join("L")}Z" fill="${M.fskin}"/>`; } return s;
}

// a piece the depth sort draws a second time keeps its shape, but is defined only once: every id stays unique
const once = (svg) => { const seen = new Set(), first = (m, id) => (seen.has(id) ? "" : (seen.add(id), m)); return svg.replace(/<defs><path id="([^"]+)" d="[^"]*"\/><\/defs>/g, first).replace(/<clipPath id="([^"]+)">.*?<\/clipPath>/g, first).replace(/<path id="([^"]+)" [^>]*\/>(?!<\/defs>)/g, (m, id) => (first(m, id) ? m : `<use href="#${id}"/>`)); };

// ---------- one person set up in the world. K = px per hh of the scene's camera
function setUp(who, o, K, id, camY) {
  const z = o.k / K, P = MAKE[who]({ id: id ?? who, size: z, shirt: o.shirt, soil: o.soil, snap1: o.snap1, snap2: o.snap2 }), p = P.prop, t = o.t ?? 0, seed = o.seed ?? SEED[who], idle = o.idle ?? 1, yaw = o.yaw ?? 0, hy = o.headYaw ?? yaw, sh = clamp(o.shake ?? 0), lean = o.lean ?? 0, bow = o.bow ?? 0, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), pose = o.pose ?? "stand";
  const jig = Math.sin(t * TAU * 4.6 + seed), wt = Math.sin(t * 0.83 + seed * 2.1) * idle, side = lean * cy + wt * 0.7, fw = lean * sy + bow, br = idle * 0.028 * Math.sin(t * 1.85 + seed) + sh * 0.055 * jig;
  const S0 = { side, pitch: fw * 0.4, bend: fw * 0.6 + sh * 2.2 * (1 + Math.sin(t * TAU * 1.15 + seed)), breath: 1, breathAmp: br * z, breathSh: (br + sh * 0.035 * jig) * z }; let kit;
  if (pose === "sit" || pose === "sitCart") { const hangs = pose === "sitCart" && who !== "farmer", sw = (sd) => (hangs ? 0.12 * Math.sin(t * 2.7 + sd * 0.9) * z * (o.swing ?? 1) : 0), f = (x) => ({ ball: [x, hangs ? 0.12 * p.knee : 0, (p.hip - p.knee) * (hangs ? 1.02 : 1) + (hangs ? 0.12 * z : 0.47 * p.foot) + sw(Math.sign(x))], planted: !hangs, pitch: hangs ? 24 : 0, yaw: Math.sign(x) * 8 }); kit = { root: [0, p.knee + 0.26 * z, 0], feet: { L: f(p.hw * 1.35), R: f(-p.hw * 1.35) }, legPole: [0.25, 0.9, 0.6] }; }
  else if (pose === "walk" || pose === "carryJug") { const w = walkPose(P, o.step ?? 0, { stride: o.stride ?? (pose === "carryJug" ? 0.92 : undefined) }); const wd = (pose === "carryJug" ? 0.075 : 0.03) * z, ap = (f, g) => ({ ...f, ball: [f.ball[0] + g * wd, f.ball[1], f.ball[2]] }); kit = { root: w.root, feet: { L: ap(w.feet.L, 1), R: ap(w.feet.R, -1) }, roll: w.roll, twist: w.twist, c: w.c }; S0.pitch += w.pitch; S0.bend += w.bend; }
  else if (pose === "tiptoe") { const w = walkPose(P, o.step ?? 0, { stride: 0.7 }), up = (f) => ({ ...f, pitch: Math.max(34, f.pitch), planted: f.planted }); kit = { root: [w.root[0], w.root[1] - 0.05 * p.hip, 0], feet: { L: up(w.feet.L), R: up(w.feet.R) }, roll: w.roll * 0.5, legPole: [0.12, 0, 1], c: w.c * 0.4 }; S0.bend += 9; S0.pitch += 4; }
  else if (pose === "kneel") { const sL = p.knee - p.ankle, one = (o.knee ?? (who === "farmer" ? "one" : "both")) === "one", f = (x) => ({ ball: [x, 0.02 * z, -sL * 0.98 - 0.1 * z], planted: false, pitch: 72 }), up = o.front === "R" ? "R" : "L", sit = clamp(o.sit ?? (one ? 0 : 0.5)); kit = { root: [0, lerp((p.hip - p.knee) * 0.985 + 0.14 * z, p.knee * 0.55, sit), -0.3 * sit * z], feet: { L: f(p.hw * 1.45), R: f(-p.hw * 1.45) }, legPole: one ? [0.1, -0.2, 1] : [0.62, -0.2, 1] }; if (one) { kit.feet[up] = { ball: [(up === "L" ? 1 : -1) * p.hw * 1.5, 0, (p.hip - p.knee) * 0.98 + 0.42 * p.foot], planted: true, yaw: up === "L" ? 12 : -12 }; kit.legPole = [0.12, 0.35, 1]; } }
  else if (pose === "pull") {   // one bundle = one turn of o.step: 0 bends down and grips, .35 rips, .6 swings it aside, 1 bends again
    const q = (((o.step ?? 0) % 1) + 1) % 1, w = 1 - sm(0.22, 0.46, q) + sm(0.72, 1, q); kit = { root: [0, p.hip * lerp(0.965, 0.87, w), -0.12 * z * w], feet: { L: footAt(p, p.hw * 1.9), R: { ...footAt(p, -p.hw * 1.9) } }, legPole: [0.55, 0, 1], pullW: w, pullQ: q }; S0.pitch += lerp(5, 40, w); S0.bend += lerp(6, 36, w); S0.side += 9 * Math.sin(Math.PI * sm(0.42, 0.95, q)); }
  else kit = { root: [0.03 * wt * z, p.hip - 0.02 * z, 0], feet: { L: footAt(p, p.hw * 1.3, 0, 30), R: footAt(p, -p.hw * 1.3, 0, 30) } };
  const st = standing(P, { t, yaw, seed, pose: { ...kit, ...S0, hands: {}, head: { yaw: clamp(((hy - yaw + 540) % 360) - 180, -78, 78), tilt: clamp(((o.roll ?? 0) - lean * 0.6) * cy, -30, 30), nod: clamp((o.pitch ?? 0) * 0.5, -14, 14) } } });
  st.noLegs = o.legs === false; if (o.headArt) st.headArt = o.headArt; const lx = o.light?.from ? (Math.sign(o.light.from[0] - o.x) || 1) : typeof o.light === "number" ? o.light : 1;
  st.face = { expr: o.expr ?? "calm", look: o.look, talk: o.talk ?? 0, blink: Math.max(o.blink ?? 0, idle > 0 && o.blink === undefined ? blinkAt(t, seed) : 0), light: lx, yaw: hy, roll: (o.roll ?? 0) + lean * 0.35 + 0.8 * wt + sh * 1.6 * jig, pitch: (o.pitch ?? 0) + sh * 1.6 * Math.sin(t * TAU * 4.6 + seed + 1), k: o.k, x: o.x + wt * 0.004 * o.k, y: o.y - sh * 0.014 * jig * o.k, bodyYaw: yaw };
  for (const q of ["hat", "hatOff", "hatGo", "hatDown", "wear", "sweat", "dust", "tear", "tearSide", "lids", "nose", "eyeFigure", "past"]) if (o[q] !== undefined) st.face[q] = o[q];
  // put the head where the shot wants it
  const c0 = camera({ x: 0, y: 0, k: K, tilt: TILT }), zz = o.z ?? 0; st.pos = [0, 0, zz]; st._s = null; const h = c0.px(solved(st).J.head); const Y = camY ?? o.y - h[1]; st.pos = [(o.x - h[0]) / K, (Y - (o.y - h[1])) / K, zz]; st._s = null;
  if (pose === "pull" && !o._ref) { const q = setUp(who, { ...o, step: 0.6, _ref: true }, K, id, camY); st.pos = q.st.pos; st._s = null; const c1 = camera({ x: 0, y: q.Y, k: K, tilt: TILT }).px(solved(st).J.head); st.face.x = c1[0]; st.face.y = c1[1]; return arms(q.Y); }   // the feet stay, the head goes down and up: x, y = the head when he stands
  return arms(Y); function arms(Y) {   // feet stay near world y 0: the cloth of the base knows the floor there
  // the arms. his own side of a screen side
  const mine = (S) => ((cy >= -1e-6) === (S === "L") ? "R" : "L"), over = {}, F = (v) => mv(Ry(yaw), v);
  for (const S of ["L", "R"]) {
    const Q = mine(S), sd = Q === "L" ? 1 : -1, H = o.hands?.[S], J = solved(st).J, shd = J["shoulder" + Q];
    if (!H?.at) {
      const g = sd, loc = (x, y, zq) => add([shd[0] - F([sd * p.sw, 0, 0])[0], 0, shd[2] - F([sd * p.sw, 0, 0])[2]], add(F([x * z, 0, zq * z]), [0, shd[1] + y * z, 0])), go = (r) => { const w = within(st, Q, r); reach(st, Q, w.p, w); }, arm = (p.ua + p.fa + st.P.handLen * 0.6) / z;
      if (o.armsUp !== undefined && o.armsIn && pose === "kneel") { const u = clamp(o.armsUp), v = 1 - u, tr = Math.sin(t * 9 + g) * 0.02 * u, B3 = (a, b, c, d) => a * v ** 3 + 3 * b * v * v * u + 3 * c * v * u * u + d * u ** 3, e = 62 * D2R, a0 = lerp(-70, 66, sm(0.05, 0.5, u)) * D2R; go({ p: loc(g * B3(0.56, 0.2, 0.3, p.sw / z + 0.14 + Math.cos(e) * arm * 0.55), B3(-1.02, -0.55, 0.45, Math.sin(e) * arm * 0.95) + tr, B3(0.5, 0.95, 0.85, 0.12)), aim: F([g * 0.35 * Math.cos(a0), Math.sin(a0), 0.15]), pose: o.fists === false ? "relax" : "fist", palm: F([0, 0, 1]), pole: [lerp(0.55, 1, sm(0.6, 1, u)), lerp(-1, -0.3, sm(0.6, 1, u)), -0.25] }); over[Q] = cy > 0.2; continue; }   // close along the body, elbows bent, past the chest and the face, then open
      if (o.armsUp !== undefined && pose === "kneel") { const u = sm(0, 1, o.armsUp), tr = Math.sin(t * 9 + g) * 0.02 * u, a0 = (-62 + 128 * u) * D2R; go({ p: loc(g * (p.sw / z + 0.1 + Math.cos(a0) * arm * (0.6 * (1 - 0.25 * u) + 0.36 * Math.cos(a0) ** 2)), Math.sin(a0) * arm * 0.93 + tr, lerp(0.3, 0.1, u)), aim: F([g * 0.35 * Math.cos(a0), Math.sin(a0), 0.15]), pose: o.fists === false ? "relax" : "fist", palm: F([0, 0, 1]), pole: [1, -0.3, -0.25] }); over[Q] = cy > 0.2; continue; }
      if (pose === "pull") { const w = kit.pullW, q = kit.pullQ, aside = Math.sin(Math.PI * sm(0.42, 0.95, q)), hipY = -(p.shoulder - p.hip) / z, low = J.hipL[1] * 0 + 0.36 * z, world = lerp(low, p.hip * 0.98, 1 - w); const b = add([J.pelvis[0], 0, J.pelvis[2]], F([(g * 0.1 + 0.55 * aside) * z, 0, lerp(0.62, 0.92, w) * z])); void hipY; go({ p: [b[0], world + (g > 0 ? 0.1 : -0.06) * z, b[2]], aim: unit(F([-g * 0.75, -0.25, 0.55])), pose: "grip", palm: F([-g * 0.3, -0.5, -0.6]), pole: [0.9, -0.3, -0.2] }); over[Q] = cy > -0.2; continue; }
      if (pose === "carryJug" || pose === "holdOut" || (pose === "sitCart" && who === "little")) { const outA = pose === "carryJug" ? 0 : clamp(o.out ?? 1), dy = pose === "carryJug" ? 0.03 * Math.sin((o.step ?? 0) * TAU * 2) : 0, cart = pose === "sitCart", y = lerp(pose === "carryJug" ? -0.5 : -0.62, cart ? -0.12 : -0.46, outA) + dy + (o.holdY ?? 0) * outA, zq = lerp(pose === "carryJug" ? 0.5 : 0.6, cart ? 1.12 : 0.95, outA), wd = lerp(0.31, cart ? 0.3 : 0.4, outA) * (o.hug ?? 1), tu = clamp(o.tuck ?? 0); go({ p: loc(g * wd + (o.reachX ?? 0) * cy * outA, y - 0.03 * g, zq), aim: unit(F([-g * 0.42, 0.1 + 3 * (o.holdY ?? 0) * outA, 0.9])), pose: "hold", palm: F([-g, 0.05, -0.2]), pole: [lerp(0.8, 0.12, tu), lerp(-0.7, -1, tu), lerp(0, -0.35, tu)] }); over[Q] = cy > 0.05; continue; }
      if (pose === "sitCart") { go({ p: loc(g * (p.sw / z - 0.12), -1.28, 0.95), aim: unit(F([-g * 0.2, -0.1, 0.95])), pose: "grip", palm: F([-g * 0.6, -0.6, 0]), pole: [0.25, -1, -0.3] }); continue; }
      if (o.grab !== undefined) { const u = sm(0, 1, o.grab), a = loc(g * 0.62, -1.4, 0.25), b = loc(g * 0.19 + 0.02, -0.4, 0.44); go({ p: add(mul(a, 1 - u), mul(b, u)), aim: unit(F([lerp(-0.1, -g * 0.8, u), lerp(-1, 0.45, u), 0.35])), pose: u > 0.75 ? "fist" : "relax", palm: F([-g * (1 - u), 0, -1]), swing: lerp(20, 16, u) }); over[Q] = true; continue; }
      if (pose === "kneel") { const th = J["knee" + Q]; go({ p: add(mul(th, 0.75), add(mul(J["hip" + Q], 0.25), [0, 0.26 * z, 0])), aim: unit(F([-g * 0.2, -0.5, 0.8])), palm: [0, -1, 0.1], pose: "rest", swing: 34 }); over[Q] = cy > 0.2; continue; }
      { const c = (kit.c ?? 0) * sd; hang(st, Q, { fwd: (0.08 + 0.46 * c) * z + (pose === "tiptoe" ? 0.16 * z : 0), bend: pose === "tiptoe" ? 1.6 : 0.5 + Math.abs(c) * 0.4 }); }
      continue;
    }
    const zh = zz + (H.z ?? 0.75) * z, tp = [H.at[0] / K, -((H.at[1] - Y) / K) + zh * TILT, zh], ps = POSE[H.pose ?? "relax"] ?? H.pose, v = sub(tp, shd), a = H.aim ? unit([H.aim[0], -H.aim[1], H.aim[2] ?? 0.12]) : unit(add(unit(v), [0, -0.05, 0.1])), r0 = { p: tp, aim: a, pose: ps, to: H.to, u: H.u, swing: H.swing ?? 32, ...(H.palm ? { palm: unit(Array.isArray(H.palm) ? H.palm : PALM[H.palm]) } : {}), ...(H.side ? { side: H.side } : {}) };
    if (H.pole) { const w = mv(Ry(-yaw), [H.pole[0], -H.pole[1], H.pole[2] ?? 0]); r0.pole = [w[0] * sd, w[1], w[2]]; }
    const r = within(st, Q, r0); reach(st, Q, r.p, r); st.wanted = { ...(st.wanted ?? {}), [Q]: tp }; over[Q] = H.over !== false;
  }
  return { who, o, st, mine, over, z, lx, Y };
  }
}
function points(u, cam, head) {
  const { st, mine } = u, J = solved(st).J, px = (p) => cam.px(p).slice(0, 2), at = { ...head, chest: px(J.chest) }, miss = {}, hl = st.P.handLen;
  for (const S of ["L", "R"]) { const Q = mine(S), h = st.hands[Q], g = gripOf(h.pose, h), w = J["wrist" + Q], grip = sub(add(w, mul(h.aim, g[0] * hl)), mul(h.thumb, g[1] * hl)); at["hand" + S] = px(grip); for (const [n, j] of [["shoulder", "shoulder"], ["elbow", "elbow"], ["wrist", "wrist"], ["hip", "hip"], ["knee", "knee"], ["foot", "ball"]]) at[n + S] = px(J[j + Q]); at["aim" + S] = (() => { const d = cam.dir(h.aim); return Math.atan2(d[1], d[0]) / D2R; })(); if (st.wanted?.[Q]) { const a = px(st.wanted[Q]), b = at["hand" + S]; miss[S] = R1(Math.hypot(a[0] - b[0], a[1] - b[1])); } }
  Object.assign(at, st.P.marksAt ?? {}); if (at.collarL && at.collarL[0] > at.collarR[0]) { [at.collarL, at.collarR] = [at.collarR, at.collarL]; [at.stitch1, at.stitch2] = [at.stitch2, at.stitch1]; }
  if (JUG(u.o)) { const m = [0, 1].map((i) => (at.handL[i] + at.handR[i]) / 2), jk = (u.o.jugK ?? (u.o.pose === "carryJug" ? 1 : lerp(1, u.o.pose === "holdOut" ? 1.42 : 1.08, clamp(u.o.out ?? 1)))) * u.o.k * 0.88 / 200; at.jug = [m[0], m[1] + 0.03 * u.o.k]; at.jugK = jk; at.jugAng = (u.o.pose === "carryJug" ? 3 * Math.sin((u.o.step ?? 0) * TAU) : 0) + (u.o.roll ?? 0) * 0.3; }
  return { at, miss };
}
const JUG = (o) => o.jug !== false && (o.pose === "carryJug" || o.pose === "holdOut" || (o.pose === "sitCart" && o.who !== "farmer"));
const drawJug = (at, o) => jugArt({ x: at.jug[0], y: at.jug[1], k: at.jugK, ang: at.jugAng, slop: o.slop ?? 0, side: o.jugSide ?? -1, t: o.t ?? 0 }).svg;
const armsOnly = (P) => ({ ...P, draw(st, cam) { const r = P.draw(st, cam); return { ...r, lower: "", torso: "", headBack: "", hairMid: "", headFront: "" }; } });
export function person(who, o = {}) {
  o = { ...o, who }; THIN = o.k < 220 ? 6 : 3;
  return lit(o.light, () => {
    const u = setUp(who, o, o.k), { st } = u, cam = camera({ x: 0, y: u.Y, k: o.k, tilt: TILT, lt: u.lx }); seat(st, cam); let head = {}; const draw = st.P.head; st.P.head = (a, b) => { const h = draw(a, b); head = h.at ?? {}; return h; };
    const fin = (s0) => { const s = unhook(s0, o.k); return pack(slim(o.rim ? rimmed(s, o.rim, 0.02 * o.k * u.lx) : s)); }; st.hide = { L: !!u.over.L, R: !!u.over.R }; let front = fin(scene([st], [], cam).svg), hands = ""; const { at, miss } = points(u, cam, head);
    if (u.over.L || u.over.R) { const s2 = { ...st, P: armsOnly({ ...st.P, head: () => ({ back: "", front: "", at: {} }) }), hide: { L: !u.over.L, R: !u.over.R } }; hands = fin(scene([s2], [], cam).svg) + wrists(u, cam); }
    if (JUG(o)) { const J = drawJug(at, o); if (u.over.L || u.over.R) hands = J + hands; else front = J + front; }
    if (o.holdShirt && who === "farmer") hands = giftShirt(at, o) + hands;
    if (o.grab > 0.6) hands = clench(at, o) + hands;
    front = once(front); hands = once(hands); return { back: "", front, hands, svg: front + hands, at, miss };
  });
}
export function group(L) {
  const K = L[0].k; THIN = K < 220 ? 6 : 3; return lit(L[0].light, () => {
    const name = (o, i) => (L.findIndex((q) => q.who === o.who) === i ? o.who : o.who + i), Y = Math.max(...L.map((o, i) => setUp(o.who, { ...o, hands: undefined }, K, name(o, i)).Y)), us = L.map((o, i) => setUp(o.who, o, K, name(o, i), Y)), cam = camera({ x: 0, y: Y, k: K, tilt: TILT, lt: us[0].lx }), heads = us.map(() => ({})); us.forEach((u) => seat(u.st, cam)); us.forEach((u, i) => { const d = u.st.P.head; u.st.P.head = (a, b) => { const h = d(a, b); heads[i] = h.at ?? {}; return h; }; });
    let svg = scene(us.map((u) => u.st), [], cam).svg; svg = once(pack(slim(unhook(svg, K)))) + us.map((u) => wrists(u, cam)).join(""); if (L[0].rim) svg = rimmed(svg, L[0].rim, 0.02 * K * us[0].lx); const people = us.map((u, i) => points(u, cam, heads[i])); return { back: "", front: svg, hands: "", svg, people };
  });
}
export function shadowMan(who, o = {}) {
  const p = person(who, { ...o, light: undefined, rim: null }), c = o.col ?? E.shadow;
  return `<g opacity="${o.a ?? 0.62}">${p.svg.replace(/<path [^>]*opacity="[^"]*"[^>]*\/>/g, "").replace(/<ellipse[^>]*\/>/g, "").replace(/(fill|stroke)="#[0-9a-fA-F]{3,6}"/g, `$1="${c}"`)}</g>`;
}


// folds that run from two clenched fists over the linen
function clench(at, o) { const u = sm(0.6, 1, o.grab), k = o.k; let s = ""; for (const S of ["L", "R"]) { const [x, y] = at["hand" + S], g = S === "L" ? -1 : 1; for (const [a, l] of [[-150, 0.42], [-110, 0.5], [-70, 0.4], [75, 0.42], [110, 0.5]]) { const q = a * D2R, dx = Math.cos(q) * -g, dy = Math.sin(q); s += brush([[x + dx * 0.12 * k, y + dy * 0.12 * k], [x + dx * l * 0.55 * k, y + dy * l * 0.5 * k + 0.02 * k], [x + dx * l * k * u, y + dy * l * k * u]], [0.026, 0.02, 0.004].map((v) => v * k * u), mix(M.shirtD, INK, 0.25), 0.9); } } return s; }

// ================================================================ CLOSE-UPS, drawn once, big and simple
const mv2 = (d, dx, dy) => `<g transform="translate(${R1(dx)} ${R1(dy)})">${d}</g>`;
const form2 = (pts, cor, c, sh, w, inner = "", off = [16, -9]) => { const d = curve(pts, cor), id = uid("f"); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${sh}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${off[0]}" y="${off[1]}" fill="${c}"/>${inner}</g>` + (w ? `<use href="#${id}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>` : ""); };
const inkT = (P, w, col = INK, op = 1) => brush(P, P.map((_, i) => (i === 0 || i === P.length - 1 ? 0.12 : 1) * w), col, op);
const weaveOf = (col) => { const id = uid("wv"); return { def: `<pattern id="${id}" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(4)"><path d="M1 4h8M13 9h8M4 15h9M16 19h5M6 7v6M17 11v6M11 1v5" stroke="${col}" stroke-width="1.6" fill="none"/></pattern>`, url: `url(#${id})` }; };
const placed = (o, svg, at) => { const k = (o.k ?? 1000) / 1000, dx = (o.x ?? 540) - 540 * k, dy = (o.y ?? 960) - 960 * k; if (k === 1 && !dx && !dy) return { svg, at }; const m = {}; for (const q in at) m[q] = Array.isArray(at[q]) ? [at[q][0] * k + dx, at[q][1] * k + dy] : at[q] * k; return { svg: `<g transform="translate(${R1(dx)} ${R1(dy)}) scale(${k.toFixed(4)})">${svg}</g>`, at: m }; };
// one big cross-stitch of thick red thread; u = it strains, tears, falls
function bigCross([x, y], h, ang, u, t, sd = 1) {
  const c = Math.cos(ang), s = Math.sin(ang), Q = (a, b) => [x + (a * c - b * s) * h, y + (a * s + b * c) * h], th = h * 0.36, L = mix(E.red, E.white, 0.38); let r = "";
  const hole = (p) => `<ellipse cx="${R1(p[0])}" cy="${R1(p[1])}" rx="${R1(h * 0.17)}" ry="${R1(h * 0.13)}" fill="${mix(M.shirtD, INK, 0.45)}"/>`, thread = (P, w = 1) => { const W = P.map((_, i) => (i === 0 || i === P.length - 1 ? 0.62 : 1) * th * w); return brush(P, W.map((v) => v + 7), mix(E.redD, INK, 0.62)) + brush(P, W, E.redD) + brush(P.map(([a, b]) => [a + 1.5, b - th * 0.12]), W.map((v) => v * 0.72), E.red) + brush(P.map(([a, b]) => [a - 1, b - th * 0.22]), W.map((v, i) => v * (i === 0 || i === P.length - 1 ? 0.05 : 0.2)), L, 0.9); };
  const twist = (A, B) => [0.25, 0.42, 0.59, 0.76].map((v) => { const p = [lerp(A[0], B[0], v), lerp(A[1], B[1], v)], dx = (B[0] - A[0]) * 0.055, dy = (B[1] - A[1]) * 0.055; return inkT([[p[0] - dy * 1.7 - dx, p[1] + dx * 1.7 - dy], [p[0], p[1]], [p[0] + dy * 1.7 + dx, p[1] - dx * 1.7 + dy]], 3.4, E.redD, 0.85); }).join("");
  const H4 = [Q(-0.86, -1), Q(0.86, 1), Q(0.86, -1), Q(-0.86, 1)]; r += H4.map(hole).join("");
  const str = sm(0, 0.1, u); if (u < 0.12) { r += thread([H4[0], Q(0, 0.03), H4[1]]) + twist(H4[0], H4[1]); const pull = str * 0.1; r += thread([H4[2], Q(0.04, -0.04 - pull), H4[3]], 1 - 0.45 * str) + twist(H4[2], H4[3]); if (str > 0.3) r += [0.3, 0.5, 0.7].map((v, i) => { const p = [lerp(H4[2][0], H4[3][0], v), lerp(H4[2][1], H4[3][1], v)]; return inkT([p, [p[0] + (i % 2 ? 16 : -14) * str, p[1] - 12 * str], [p[0] + (i % 2 ? 26 : -20) * str, p[1] - 26 * str]], 4, E.red); }).join(""); return r; }
  // torn: two short ends spring back and curl, one long end hangs, one piece falls
  const f = clamp((u - 0.12) / 0.88), spring = 1 - Math.exp(-f * 14), wob = Math.exp(-f * 7) * Math.sin(f * 46) * 0.14, sway = Math.sin(t * 1.7 + x) * 0.05 + wob;
  const end = (A, dir, l, cu) => thread([A, [A[0] + dir[0] * l * 0.5, A[1] + dir[1] * l * 0.5], [A[0] + dir[0] * l + cu * 14, A[1] + dir[1] * l - 10], [A[0] + dir[0] * l * 0.8 + cu * 26, A[1] + dir[1] * l - 30 * spring]], 0.8);
  r += end(H4[0], [0.42 * sd, 0.5], lerp(h * 0.95, h * 0.5, spring), sd) + end(H4[2], [-0.45, 0.42], lerp(h * 0.95, h * 0.46, spring), -1);
  const A = H4[sd > 0 ? 1 : 3], ln = h * 2.5 * spring; r += thread([A, [A[0] + (0.1 + sway) * h, A[1] + ln * 0.3], [A[0] + (-0.12 + sway * 2) * h, A[1] + ln * 0.62], [A[0] + (0.1 + sway * 3.2) * h, A[1] + ln * 0.88], [A[0] + (0.34 + sway * 3.4) * h, A[1] + ln]], 0.72);
  if (f < 0.98) { const yy = y + h * 0.4 + 90 * f + 1500 * f * f, xx = x + 26 * Math.sin(f * 5) * sd, a = 0.5 + f * 5.2, q = (m, n) => [xx + (m * Math.cos(a) - n * Math.sin(a)) * h, yy + (m * Math.sin(a) + n * Math.cos(a)) * h]; r += thread([q(-0.75, 0.1), q(-0.3, -0.26), q(0.1, 0.12), q(0.5, 0.3), q(0.72, -0.05)], 0.9); }
  return r;
}
export function collar(o = {}) {
  const t = o.t ?? 0, b = (o.breath ?? 0.5) * 7 * Math.sin(t * 2.7), S = { f: M.bskin, s: M.bskinS, l: M.bskinL }, W = 13, jaw = 26 * clamp(o.talk ?? 0), g = clamp(o.gulp ?? 0), larY = 705 - 60 * Math.sin(Math.PI * g), dk = mix(M.shirtS, M.shirtD, 0.55), we = weaveOf(M.shirtS), at = { stitch1: [420, 1010 + b], stitch2: [560, 1040 + b], collarMid: [712, 1030 + b], throat: [700, 880] };
  let s = `<defs>${we.def}</defs>`;
  s += mv2(form2([[-80, 1050], [-80, 730], [90, 632], [300, 590], [800, 580], [990, 610], [1160, 700], [1160, 1050]], [0, 1, 6, 7], mix(M.shirtS, M.shirtD, 0.35), M.shirtD, W, [0, 1, 2, 3, 4, 5, 6].map((i) => inkT([[10 + i * 24, 640 - i * 9], [18 + i * 24, 720], [14 + i * 24, 820]], 4, mix(M.shirtD, INK, 0.3), 0.6)).join("")), 0, b);
  // the neck
  const drop2 = (x, y, r) => `<path d="${curve([[x, y - r * 2], [x + r * 0.75, y - r * 0.2], [x + r * 0.8, y + r * 0.5], [x, y + r * 1.15], [x - r * 0.8, y + r * 0.5], [x - r * 0.75, y - r * 0.2]], [0])}" fill="${E.tear}" stroke="${mix(S.s, INK, 0.3)}" stroke-width="5"/><ellipse cx="${R1(x - r * 0.25)}" cy="${R1(y + r * 0.35)}" rx="${R1(r * 0.24)}" ry="${R1(r * 0.36)}" fill="${E.tearL}"/>`;
  let nk = fillP(curve([[-100, 200], [1180, 200], [1180, 330 + jaw], [1010, 470 + jaw], [850, 545 + jaw], [690, 580 + jaw], [540, 560 + jaw], [390, 480 + jaw], [240, 370 + jaw], [100, 260 + jaw]], [0, 1]), mix(S.s, INK, 0.12), 0.72);
  nk += fillP(curve([[330, 640], [420, 760], [560, 880], [690, 985], [650, 1010], [500, 930], [330, 860], [235, 740]], [0, 3]), S.s, 0.4) + inkT([[352, 640], [440, 770], [560, 880], [668, 965]], 9, mix(S.s, INK, 0.4), 0.9) + inkT([[898, 620], [850, 760], [800, 870], [762, 950]], 9, mix(S.s, INK, 0.4), 0.9);
  nk += inkT([[668, larY - 46], [650, larY + 4], [676, larY + 46], [712, larY + 58]], 7, mix(S.s, INK, 0.35), 0.85) + brush([[718, larY - 40], [738, larY], [728, larY + 36]], [2, 17, 2], S.l, 0.95) + inkT([[676, 1040], [712, 1072], [748, 1040]], 7, mix(S.s, INK, 0.35), 0.8) + brush([[905, 640], [930, 760], [968, 850]], [2, 22, 2], S.l, 0.8);
  if (o.soil > 0 || o.dust > 0) { const d0 = clamp(Math.max(o.soil ?? 0, o.dust ?? 0)); for (let i = 0; i < 26; i++) nk += fillP(curve([0, 1, 2, 3, 4].map((j) => { const a = j * 1.257, rr = (5 + 13 * hash(i * 3.1)) * (0.6 + 0.6 * hash(i + j * 7)); return [260 + 640 * hash(i * 1.7) + Math.cos(a) * rr * 1.4, 620 + 330 * hash(i * 2.9) + Math.sin(a) * rr]; })), mix(M.earth, S.s, 0.3), 0.5 * d0); }
  const swt = clamp(o.sweat ?? 0.6); [[300, 600, 150, 13], [842, 640, 190, 15], [560, 700, 160, 11], [452, 610, 110, 9]].forEach(([x, y, run, r], i) => { if (i / 4 >= swt) return; const T = 2.4 + hash(i * 5) * 1.6, u = ((t / T + hash(i * 3.7)) % 1 + 1) % 1, r2 = r * sm(0, 0.25, u) * (1 - sm(0.88, 1, u)), yy = y + run * sm(0.3, 1, u) ** 1.4; if (r2 > 2) nk += (u > 0.4 ? brush([[x, y], [x + 2, (y + yy) / 2], [x, yy - r]], [1, r2 * 0.7, r2], S.l, 0.7) : "") + drop2(x, yy, r2); });
  s += form2([[150, 100], [960, 100], [945, 400], [930, 600], [985, 790], [1180, 930], [1180, 1200], [800, 1660], [630, 1660], [-90, 1200], [-90, 990], [112, 840], [172, 620], [160, 400]], [0, 1, 6, 7, 8, 9, 10], S.f, mix(S.f, S.s, 0.75), W, nk, [34, 0]);
  // chin and jaw
  s += form2([[-100, -80], [1180, -80], [1180, 215 + jaw], [1010, 330 + jaw], [860, 396 + jaw], [700, 424 + jaw], [560, 410 + jaw], [400, 345 + jaw], [250, 245 + jaw], [90, 110 + jaw]], [0, 1], S.f, mix(S.f, S.s, 0.8), W + 1, brush([[1060, 240 + jaw], [900, 325 + jaw], [760, 362 + jaw]], [2, 20, 2], S.l, 0.9) + inkT([[590, 262 + jaw], [690, 286 + jaw], [790, 262 + jaw]], 9, mix(S.s, INK, 0.3), 0.7) + [[330, 180], [420, 236], [520, 190], [900, 210], [980, 160]].map(([x, y]) => `<circle cx="${x}" cy="${y + jaw}" r="8" fill="${mix(S.s, M.blip, 0.6)}" opacity=".8"/>`).join(""), [26, -34]);
  // the shirt with its slit and the two red bands
  let c = `<rect x="-80" y="900" width="1240" height="1120" fill="${we.url}" opacity=".55"/>`;
  c += fillP(curve([[-80, 1240], [120, 1330], [260, 1560], [300, 2000], [-80, 2000]], [0, 3, 4]), M.shirtS, 0.55) + fillP(curve([[470, 1130], [560, 1350], [560, 1700], [545, 2000], [470, 2000], [490, 1600], [440, 1300]], [0, 3, 4]), M.shirtS, 0.4) + fillP(curve([[900, 1120], [880, 1400], [930, 1750], [960, 2000], [1010, 2000], [990, 1650], [960, 1380]], [0, 3, 4]), M.shirtS, 0.45);
  c += [[[330, 1110], [300, 1320], [330, 1560], [310, 1760]], [[180, 1080], [130, 1240], [150, 1420]], [[1000, 1090], [1050, 1280], [1030, 1500]], [[905, 1140], [880, 1330], [900, 1480]], [[420, 1500], [400, 1680], [430, 1900]], [[60, 1500], [90, 1700], [70, 1900]]].map((P) => inkT(P, 8, mix(M.shirtD, INK, 0.25), 0.85)).join("") + [[[370, 1160], [350, 1360], [372, 1540]], [[960, 1160], [985, 1330], [975, 1500]], [[220, 1130], [190, 1290], [204, 1430]]].map((P) => inkT(P, 16, M.shirtL, 0.95)).join("");
  const redL = (P) => brush(P, P.map(() => 12), mix(E.redD, INK, 0.3)) + brush(P, P.map(() => 7), E.red); c += redL([[540, 1120], [548, 1300], [546, 1500], [550, 1790]]) + redL([[890, 1110], [884, 1300], [886, 1500], [880, 1790]]) + redL([[550, 1786], [714, 1794], [880, 1786]]);
  for (let i = 0; i < 5; i++) c += bigCross([606 + i * 7, 1236 + i * 122], 40, 0.03 * (i % 2 ? 1 : -1), 0, t) + bigCross([826 - i * 7, 1232 + i * 122], 40, 0.04 * (i % 2 ? -1 : 1), 0, t);
  if (o.soil > 0) for (let i = 0; i < 60; i++) c += `<circle cx="${R1(1080 * hash(i * 1.9))}" cy="${R1(1200 + 700 * hash(i * 4.3))}" r="${R1(3 + 9 * hash(i * 2.2))}" fill="${M.earth}" opacity="${R1(0.55 * o.soil)}"/>`;
  s += mv2(form2([[-80, 940], [200, 1060], [420, 1120], [650, 1140], [684, 1330], [714, 1600], [746, 1330], [786, 1130], [900, 1090], [1160, 950], [1160, 2020], [-80, 2020]], [0, 3, 5, 7, 9, 10, 11], M.shirt, M.shirtS, W, c, [14, 0]), 0, b * 0.7);
  // the two halves of the collar
  const half = (pts, cor, inner, hem) => form2(pts, cor, M.shirt, M.shirtS, W, `<rect x="-90" y="700" width="1260" height="500" fill="${we.url}" opacity=".5"/>` + inner + inkT(hem, 5, dk, 0.9), [12, -20]);
  const cr = (L) => L.map(([x, y, a, u]) => ({ x, y, a, u })), Lx = cr([[10, 868, 0.42, 0], [146, 928, 0.36, 0], [282, 974, 0.27, 0], [420, 1010, 0.18, o.snap1 ?? 0], [560, 1040, 0.08, o.snap2 ?? 0]]), Rx = cr([[866, 1000, -0.22, 0], [980, 942, -0.4, 0], [1080, 866, -0.55, 0]]);
  s += mv2(half([[796, 902], [900, 880], [1030, 815], [1160, 725], [1160, 945], [1010, 1052], [880, 1112], [762, 1150]], [0, 3, 4, 7], fillP(curve([[762, 1150], [880, 1112], [1010, 1052], [1160, 945], [1160, 900], [1000, 1010], [870, 1072], [768, 1106]], [0, 3, 4, 7]), M.shirtS, 0.7) + Rx.map((q) => bigCross([q.x, q.y], 46, q.a, 0, t)).join(""), [[808, 922], [900, 900], [1035, 838], [1150, 762]]), 0, b);
  s += mv2(half([[-80, 745], [120, 836], [300, 890], [480, 916], [600, 902], [636, 918], [672, 1156], [560, 1164], [400, 1140], [200, 1080], [-80, 965]], [0, 5, 6, 10], fillP(curve([[672, 1156], [560, 1164], [400, 1140], [200, 1080], [-80, 965], [-80, 920], [200, 1036], [400, 1098], [560, 1122], [668, 1112]], [0, 4, 5, 9]), M.shirtS, 0.7) + Lx.slice(0, 3).map((q) => bigCross([q.x, q.y], 46, q.a, 0, t)).join(""), [[-70, 778], [120, 862], [300, 914], [480, 939], [618, 928]]) + Lx.slice(3).map((q, i) => bigCross([q.x, q.y], 46, q.a, q.u, t, i ? 1 : -1)).join(""), 0, b);
  return placed(o, s, at);
}

// ---------- his arms from his own eyes: white sleeve, simple hand
const HK = 640, HS = 0.44;   // a hand is HK * HS px long
function foreArm(P, wr, w0, w1, seed) {   // P = where it comes from (outside the frame), wr = wrist
  const dx = wr[0] - P[0], dy = wr[1] - P[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], n = [-u[1], u[0]], at = (v, h) => [P[0] + dx * v + n[0] * h, P[1] + dy * v + n[1] * h], end = 1 + 10 / l, h = (v) => lerp(w0, w1, v), pts = [at(0, h(0)), at(0.35, h(0.35) * 1.04), at(0.7, h(0.7) * 0.98), at(end, w1), at(end + 0.02, 0), at(end, -w1), at(0.7, -h(0.7)), at(0.35, -h(0.35) * 1.05), at(0, -h(0))];
  const cu = (v, w, c) => brush([at(v, w1 * 1.02), at(v + 0.02, 0), at(v, -w1 * 1.02)], [w, w, w], c), we = weaveOf(M.shirtS), px = (v) => v / l;
  return `<defs>${we.def}</defs>` + form2(pts, [0, 3, 5, 8], M.shirt, M.shirtS, 10, `<path d="${curve(pts, [0, 3, 5, 8])}" fill="${we.url}" opacity=".5"/>` + cu(end - px(34), 6, mix(M.shirtD, M.shirtS, 0.3)) + cu(end - px(52), 9, E.red) + [[0.86, 0.6, 0.72, 0.1], [0.8, -0.7, 0.62, -0.15], [0.6, 0.8, 0.44, 0.25], [0.45, -0.8, 0.3, -0.3], [0.25, 0.7, 0.12, 0.1]].map(([a, b, c, d], i) => { const v = 1 - (1 - a) * Math.min(1, 700 / l), v2 = 1 - (1 - c) * Math.min(1, 700 / l); return inkT([at(v, b * h(v)), at((v + v2) / 2, (b + d) / 2 * h(v) + (hash(seed + i) - 0.5) * 20), at(v2, d * h(v2))], 8, mix(M.shirtD, INK, 0.25), 0.85); }).join(""), [14, -8]);
}
const from2 = (S, g, wide = 0) => (S === "L" ? [g[0] - 190 - 0.2 * (540 - g[0]) - wide, 2060] : [g[0] + 200 + wide, 2060]), aimOf = (P, g) => Math.atan2(g[1] - P[1], g[0] - P[0]) / D2R;
const oneHand = (S, grip, dir, pose, q = {}) => {   // S = "L" | "R" his own hand, dir = screen angle the fingers point to
  const side = S === "R" ? 1 : -1, h = handAt(pose, { grip, side, ang: side > 0 ? dir : dir - 180, k: HK, len: HS, w: 8.5, skin: { f: M.bskin, s: M.bskinS, l: M.bskinL }, lt: 1, noStub: false, fdir: q.fdir ?? aimOf(from2(S, grip, q.wide), grip), to: q.to, u: q.u }), f = (s) => slim(s); return { under: f(h.under), over: f(h.over), wrist: h.at.wrist, tip: h.at.tip };
};
const crumbs = (cx, cy, rx, ry, n, seed, c = M.earthD, r0 = 4, r1 = 13) => { let d = ""; for (let i = 0; i < n; i++) { const a = hash(seed + i * 2.3) * TAU, r = Math.sqrt(hash(seed + i * 5.1)), x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry, z = lerp(r0, r1, hash(seed + i * 7.7) ** 2); d += curve([0, 1, 2, 3, 4].map((j) => { const b = j * 1.257 + i, q = z * (0.7 + 0.5 * hash(i + j * 3.3)); return [x + Math.cos(b) * q, y + Math.sin(b) * q * 0.8]; }), [0, 2]); } return fillP(d, c); };
const mound = (x, y, w, h, seed) => form2(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, r = 0.86 + 0.26 * hash(seed + i * 3.7); return [x + Math.cos(a) * w * r, y + Math.sin(a) * h * r]; }), [2, 6, 11], M.earth, M.earthD, 6, crumbs(x, y, w, h, 16, seed + 3, M.earthD) + crumbs(x, y - h * 0.2, w * 0.8, h * 0.6, 10, seed + 8, M.earthL, 3, 9), [10, -12]);
export function earthHands(o = {}) {
  const t = o.t ?? 0, u = clamp(o.u ?? 0), mode = o.mode ?? "still", [A, B] = o.hands ?? [[430, 1090], [640, 1110]], c = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; let back = "", s = "", at = {}, hands = "";
  const arm2 = (S, wr, dir, wide) => foreArm(from2(S, wr, wide), [wr[0] + Math.cos(dir * D2R) * 10, wr[1] + Math.sin(dir * D2R) * 10], 122, 74, S === "L" ? 3 : 8);
  if (mode === "rest") {
    const l = oneHand("L", A, -84, "fist", { to: "relax", u: sm(0.1, 1, u) }), r = oneHand("R", B, -98, "fist", { to: "relax", u: sm(0.22, 1, u) }), br = Math.sin(t * 2.2) * 3;
    back = mound(A[0] + 4, A[1] - 44, 150, 74, 5) + mound(B[0] - 2, B[1] - 48, 146, 70, 21); void br;
    s = l.under + l.over + arm2("L", l.wrist, -84) + r.under + r.over + arm2("R", r.wrist, -98);
    const fr = (x, y, sd) => crumbs(x, y - 92 - 34 * u, 104, 20, 22, sd, M.earthD, 5, 15) + crumbs(x, y - 98 - 34 * u, 90, 14, 12, sd + 5, M.earthL, 3, 9) + (u > 0.05 ? crumbs(x + 6, y - 20, 62 * u, 44 * u, 12, sd + 9, M.earth, 4, 10) : ""); s += fr(A[0], A[1], 40) + fr(B[0], B[1], 60); at = { handL: A, handR: B };
  } else if (mode === "pull") {
    const str = sm(0.05, 0.35, u), rip = sm(0.35, 0.56, u), jt = str * (1 - rip) * 5 * Math.sin(t * 60), ax = lerp(-82, -84, rip), a = ax * D2R, dx = 10 * str + 18 * rip + jt, dy = -16 * str - 200 * rip + jt * 0.5, g = [c[0] + dx, c[1] + 40 + dy], on = (v) => [g[0] + Math.cos(a) * v, g[1] + Math.sin(a) * v], root0 = [c[0] - Math.cos(-82 * D2R) * 262, c[1] + 40 + 262];
    back = mound(root0[0], root0[1], 150 + 20 * str, 62 + 10 * str, 9) + (rip > 0.02 ? fillP(curve([0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const q = i / 8 * TAU; return [root0[0] + Math.cos(q) * 88 * rip * (0.8 + 0.4 * hash(i * 3)), root0[1] - 6 + Math.sin(q) * 34 * rip * (0.8 + 0.4 * hash(i * 5))]; })), mix(M.earthD, INK, 0.6)) : "");
    const f = flaxBundle({ x: g[0], y: g[1], len: 720, thick: 104, ang: ax, tied: false, roots: true, soil: 1, seed: 4, w: 6 }).svg, id = uid("gc"), low = root0[1] + 6;
    s = `<clipPath id="${id}"><path d="M-400 -400H1500V${R1(low + 1200 * sm(0.36, 0.44, u))}H-400Z"/></clipPath><g clip-path="url(#${id})">${f}</g>`;
    const lp = on(-72), rp = on(70), l = oneHand("L", lp, -40, "fist", { wide: 150 }), r = oneHand("R", rp, -136, "fist", { wide: 150 }); hands = l.under + l.over + arm2("L", l.wrist, -46, 150) + r.under + r.over + arm2("R", r.wrist, -130, 150);
    if (rip < 0.98) s += crumbs(root0[0], root0[1] + 30, 130, 26, 20, 31, M.earthD, 5, 14);
    const q0 = clamp((u - 0.38) / 0.62); if (q0 > 0) { const rt = on(-330); let d = ""; for (let i = 0; i < 34; i++) { const st = 0.55 * hash(i * 3.3), v = clamp((q0 - st) / 0.45); if (v <= 0) continue; const x = rt[0] + (hash(i * 1.7) - 0.5) * 170 + (hash(i * 9.1) - 0.5) * 90 * v, y = Math.min(rt[1] + 20 + 60 * v + 700 * v * v, root0[1] + 20 + 90 * hash(i * 6.1)), z = 5 + 13 * hash(i * 4.9) ** 2; d += curve([0, 1, 2, 3, 4].map((j) => { const b = j * 1.257 + i + v * 3, w = z * (0.7 + 0.5 * hash(i + j * 3.3)); return [x + Math.cos(b) * w, y + Math.sin(b) * w]; }), [0, 2]); } if (d) s += `<path d="${d}" fill="${M.earthD}" stroke="${INK}" stroke-width="2.5"/>`; }
    s += hands; at = { handL: lp, handR: rp, root: on(-330), hole: root0 };
  } else {
    const a = Math.atan2(B[1] - A[1], B[0] - A[0]) - 0.3, L1 = [c[0] - Math.cos(a) * 98, c[1] - Math.sin(a) * 98], R0 = [c[0] + Math.cos(a) * 98, c[1] + Math.sin(a) * 98]; s = flaxBundle({ x: c[0], y: c[1], len: 760, thick: 100, ang: a / D2R, tied: false, roots: true, soil: 0.8, seed: 4, w: 6 }).svg;
    const l = oneHand("L", L1, -72, "fist"), r = oneHand("R", R0, -110, "fist"); s += l.under + l.over + arm2("L", l.wrist, -72) + r.under + r.over + arm2("R", r.wrist, -112); at = { handL: L1, handR: R0 };
  }
  return { back, svg: s, at };
}
export function combHands(o = {}) {
  const u = clamp(o.u ?? 0), t = o.t ?? 0, x = (o.x ?? 900) + 74 * sm(0, 1, u) + 2 * Math.sin(t * 9) * Math.sin(Math.PI * u), y = o.y ?? 1240, w = (a, b) => [x + a, y + b];
  const hank = (P, W, c) => brush(P, W, INK) + brush(P, W.map((v) => v - 14), c), lk = [w(-196, 6), w(-60, 0), w(60, 26), w(150, 90), w(190, 200)]; let s = hank(lk, [66, 74, 82, 96, 70], M.fib) + [-0.3, -0.1, 0.12, 0.32].map((q, i) => inkT(lk.map(([a, b], j) => [a + q * 10, b + q * [50, 56, 62, 76, 60][j]]), 5, i % 2 ? M.fibD : mix(M.fibD, INK, 0.35))).join("") + inkT(lk.map(([a, b]) => [a, b - 14]), 9, M.fibL);
  const P1 = [1360, y - 260], P2 = [1330, y + 420], a = oneHand("L", w(66, 22), 186, "fist", { fdir: aimOf(P1, w(66, 22)) }), b = oneHand("R", w(-66, 0), 190, "fist", { fdir: aimOf(P2, w(-66, 0)) }); s += a.under + a.over + foreArm(P1, [a.wrist[0] - 8, a.wrist[1]], 104, 70, 3) + b.under + b.over + foreArm(P2, [b.wrist[0] - 8, b.wrist[1] + 2], 104, 70, 8);
  return { svg: s, at: { hand: w(-190, 6) } };
}
export function mouthNear(o = {}) { const p = person("boy", { x: 230, y: 860, k: 1050, yaw: 34, headYaw: 36, expr: "talk", look: [0.9, 0.05], talk: 0.5, sweat: 0.9, hat: true, legs: false, idle: 0.4, ...o }); return { svg: p.svg, at: p.at }; }
export function eyesNear(o = {}) { const { wet = 0.8, brow = 1, look = [0, 0], ...q } = o; return person("boy", { x: 540, y: 960, k: 1000, look, legs: false, idle: 0.3, blink: 0, dust: 0.7, soil: 0.8, ...q, expr: q.expr ?? { name: "torn", wet, bi: 0.04 + 0.036 * brow, bo: -0.026 * brow, kn: 0.6 * brow } }); }

// ---------- five field people run home, away from us (7A)
const RUN = [{ id: "r1", kind: "woman", yaw: 158, ph: 0, child: true }, { id: "r2", kind: "man", yaw: 172, ph: 0.9, hat: true }, { id: "r3", kind: "woman", yaw: 128, ph: 0.45, basket: true, dark: true }, { id: "r4", kind: "man", yaw: -164, ph: 1.3 , vest: true, hat: true }, { id: "r5", kind: "woman", yaw: 168, ph: 0.2 }];
export function runners(V = [[260, 860, 150], [480, 800, 115], [760, 830, 135], [620, 770, 90], [890, 770, 80]], t = 0) {
  THIN = 7; const L = V.map(([x, y, k], i) => ({ x, y, k: k * (1 - 0.035 * t), i, r: RUN[i % RUN.length] })).sort((a, b) => a.k - b.k); let s = "";
  for (const { x, y, k, r } of L) {
    const P = makeField({ ...r }), m = runMove({ a: P, yaw: r.yaw, dist: 60 }), st = m.at(1.6 + r.ph * 0.4 + t).people[0]; st.pos = [0, 0, 0]; st._s = null; const Y = y + P.prop.head * k, cam = camera({ x, y: Y, k, tilt: TILT, lt: 1 });
    if (r.basket) { const Q = "L", J = solved(st).J, g = add(J["shoulder" + Q], mv(Ry(r.yaw), [0.1, -0.86, 0.42])), w = within(st, Q, { p: g, aim: unit(mv(Ry(r.yaw), [-0.3, 0.2, 0.9])), palm: [0, 1, 0], pose: "hold", swing: 20 }); reach(st, Q, w.p, w); }
    if (r.child) { const J = solved(st).J, sw = Math.sin((t + 0.1) * TAU * 1.45), g = add(J.shoulderL, mv(Ry(r.yaw), [0.24, -1.12 + 0.05 * sw * sw, 0.12 + 0.16 * sw])), w = within(st, "L", { p: g, aim: unit(mv(Ry(r.yaw), [-0.1, -0.9, 0.35])), palm: mv(Ry(r.yaw), [-1, 0, 0]), pose: "fist", swing: 26 }); reach(st, "L", w.p, w); }   // her free hand gathers the skirt
    if (r.child) { const J = solved(st).J, g = add(J["shoulder" + "R"], mv(Ry(r.yaw), [0.02, -0.62, 0.52])), w = within(st, "R", { p: g, aim: unit(mv(Ry(r.yaw), [0.3, 0.2, 0.75])), palm: [0, 1, 0], pose: "hold", swing: 24 }); reach(st, "R", w.p, w); }
    let body = once(pack(slim(scene([st], [], cam).svg))); const J = solved(st).J;
    if (r.child) { const q = cam.px(add(J.shoulderR, mv(Ry(r.yaw), [-0.06, 0.34, 0.3]))); body = fieldChild(q[0], q[1], k * 0.72, t) + body; }
    if (r.basket) { const q = cam.px(J.wristL); body += basket({ x: q[0], y: q[1] + 0.5 * k, k: k / 118, full: true }).svg; }
    s += body; const ft = cam.px(J.pelvis); s += dustPuff(ft[0], Y, k, t + r.ph);
  }
  THIN = 3; return s;
}
// the child on her arm looks back over her shoulder at us
function fieldChild(x, y, k, t) { const w = Math.max(2, 0.03 * k), P = (a, b) => [x + a * k, y + b * k + 0.03 * k * Math.sin(t * 18)], el = (a, b, rx, ry, c) => { const p = P(a, b); return `<ellipse cx="${R1(p[0])}" cy="${R1(p[1])}" rx="${R1(rx * k)}" ry="${R1(ry * k)}" fill="${c}"/>`; }; return form2([P(-0.44, 1.2), P(-0.4, 0.6), P(-0.2, 0.42), P(0.2, 0.42), P(0.42, 0.62), P(0.46, 1.2)], [0, 5], M.scarf, M.scarfS, w, "", [3, -2]) + form2([P(0, -0.44), P(0.34, -0.3), P(0.42, 0.04), P(0.28, 0.4), P(0, 0.52), P(-0.28, 0.4), P(-0.42, 0.04), P(-0.34, -0.3)], [], M.lskin, M.lskinS, w, "", [3, -2]) + form2([P(-0.44, 0.08), P(-0.46, -0.3), P(-0.1, -0.56), P(0.3, -0.48), P(0.47, -0.16), P(0.43, 0.1), P(0.3, -0.14), P(0.05, -0.2), P(-0.28, -0.12)], [0, 5], M.bhair, M.bhairS, w, "", [3, -2]) + el(-0.15, 0.08, 0.06, 0.08, INK) + el(0.15, 0.08, 0.06, 0.08, INK) + el(0, 0.3, 0.07, 0.05, mix(M.blip, INK, 0.4)); }
const dustPuff = (x, y, k, t) => [0, 1, 2].map((i) => { const u = ((t * 1.7 + i / 3) % 1 + 1) % 1, r = k * (0.1 + 0.34 * u); return `<path d="${curve([0, 1, 2, 3, 4, 5, 6].map((j) => { const a = j / 7 * TAU, q = r * (0.8 + 0.4 * hash(i * 5 + j)); return [x + (i - 1) * 0.3 * k + Math.cos(a) * q * 1.5, y - 0.08 * k - 0.2 * k * u + Math.sin(a) * q * 0.7]; }))}" fill="${M.dust}" opacity="${R1(0.75 * (1 - u) * sm(0, 0.15, u))}"/>`; }).join("");

// the new shirt in the farmer's hands: collar with its red crosses, held at the shoulders, the cloth hangs down out of the picture
function giftShirt(at, o) {
  const k = o.k, [a, b] = [at.handL, at.handR], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, W = Math.max(3, 0.02 * k), sw = 0.02 * Math.sin((o.t ?? 0) * 1.9), P = (x, y) => [mx + (x + sw * y) * k, my + y * k], h = (b[0] - a[0]) / 2 / k, red = E.red, lw = Math.max(2, 0.015 * k), cx = (x, y, r) => { const p = P(x, y), z = r * k; return `M${R1(p[0] - z)} ${R1(p[1] - z)}L${R1(p[0] + z)} ${R1(p[1] + z)}M${R1(p[0] + z)} ${R1(p[1] - z)}L${R1(p[0] - z)} ${R1(p[1] + z)}`; };
  const body = [P(-h - 0.02, -0.05), P(-0.26, 0.05), P(-0.15, 0.1), P(0, 0.15), P(0.15, 0.1), P(0.26, 0.05), P(h + 0.02, -0.05), P(h + 0.17, 0.5), P(h + 0.1, 1.25), P(h + 0.12, 2.2), P(-h - 0.12, 2.2), P(-h - 0.08, 1.25), P(-h - 0.16, 0.5)];
  const ins = [[[-h, 0.05], [-h * 0.7, 0.5], [-h * 0.85, 1.1]], [[-h * 0.8, 0.02], [-0.22, 0.4], [-0.2, 0.9]], [[h, 0.05], [h * 0.7, 0.5], [h * 0.82, 1.1]], [[h * 0.8, 0.02], [0.24, 0.45], [0.2, 0.95]], [[-h * 0.4, 0.9], [-h * 0.5, 1.4], [-h * 0.42, 1.9]], [[h * 0.45, 0.9], [h * 0.4, 1.4], [h * 0.5, 1.9]]].map((L) => inkT(L.map(([x, y]) => P(x, y)), 0.018 * k, mix(M.shirtD, INK, 0.2), 0.9)).join("") + `<path d="${[0.34, 0.45, 0.56, 0.67].map((y) => cx(-0.075, y, 0.026) + cx(0.075, y, 0.026)).join("")}" stroke="${red}" stroke-width="${R1(lw * 1.3)}" stroke-linecap="round"/><path d="M${[P(-0.13, 0.2), P(-0.125, 0.76), P(0.125, 0.76), P(0.13, 0.2)].map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}" fill="none" stroke="${red}" stroke-width="${R1(lw)}"/>` + inkT([P(0, 0.2), P(0.004, 0.36), P(0, 0.52)], 0.02 * k);
  const col = (g) => form2([P(0.02 * g, 0.2), P(0.03 * g, 0.09), P(0.16 * g, 0.03), P(0.3 * g, -0.06), P(0.33 * g, 0.05), P(0.18 * g, 0.16)], [0, 1, 3, 4], M.shirt, M.shirtS, R1(W), `<path d="${cx(0.09 * g, 0.115, 0.024) + cx(0.18 * g, 0.075, 0.024) + cx(0.265 * g, 0.02, 0.024)}" stroke="${red}" stroke-width="${R1(lw * 1.3)}" stroke-linecap="round"/>`, [0.02 * k, -0.02 * k]);
  return form2(body, [0, 6, 9, 10], M.shirt, M.shirtS, R1(W), ins, [R1(0.05 * k), R1(-0.03 * k)]) + col(-1) + col(1);
}
