// Until one o'clock: THE PEOPLE for the shot writer: the boy, the farmer, the little one, five runners, and the close-ups of the boy. You name the head's place on the screen (LP.VIEWS) and what they do; body, arms, clothes, breath and blinks follow. K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as LK from "./legend-lm-people.mjs";      per frame first: LL.resetIds(); LK.resetIds(); LL.mood(..)
//   const p = LK.person("boy" | "farmer" | "little", o) -> { back, front, hands, svg, at, miss }      DRAW p.front, (things between), p.hands (arms that lie over the own body); p.svg = both
//   o.x, o.y, o.k   HEAD CENTRE on the screen and px per head: [x, y, k] = LP.VIEWS.STRIP.people.boy
//   o.yaw           body, deg: 0 faces us, + = faces screen right, 90 profile, 180 from behind.   o.headYaw: the head's own screen yaw (default = yaw, keep within 75 of the body)
//   o.pitch (+ looks down) o.roll (+ clockwise)   o.lean deg toward screen right   o.bow deg forward   o.t seconds   o.idle 0..1 breath, blinks, weight (1)   o.shake 0..1 laughing or sobbing shoulders   o.legs: false = no legs (near shots)
//   o.pose  "stand" | "walk" (o.step = phase, 1 = two steps) | "tiptoe" | "sit"
//           "kneel"    boy: both knees; farmer: one knee (o.knee "one" | "both"; o.sit 0..1 sinks on the heels). o.armsUp 0..1: 0 = fists low before him, 1 = thrown up (22)
//           "pull"     9A: o.step: 0 grips low, .35 rips, .6 lays aside, 1 grips again. Draw PR.flaxBundle at the middle of at.handL / at.handR, between front and hands
//           "sitCart"  farmer: hands at the reins (yaw 165..180); little one: legs hang and swing, holds the jug out (o.out 0..1, o.reachX = heads to the side)
//           "carryJug" little one walks with the jug in both arms (o.step, o.slop)      "holdOut" (30) jug held out to us, o.out 0..1, bigger by nearness
//           The jug is drawn for you (o.jug: false = not); at.jug, at.jugK.
//   o.expr o.look [x, y] o.talk o.blink o.sweat o.dust o.tear o.tearSide o.lids o.eyeFigure: see folklore/cast/lm-heads.mjs (boy, farmer and little expressions are listed there). Always blend with { from, to, u }
//   o.hat           boy: true = straw hat on his head; o.hatOff 0..1 = it lifts off (her fingers at at.hat), 1 = gone.   farmer: hat always, o.hatDown: true = the brim hides his eyes (5-7)
//   o.shirt         boy: "new" (default) | "old" (grey, torn)      o.soil 0..1 earth on it (from 22 on)      o.snap1 o.snap2 0..1 the stitch at collar left / right tears, its thread curls
//   o.grab 0..1     boy: both hands clench the linen on his chest (16)
//   o.hands         { L: {..}, R: {..} }  L / R = SCREEN side. { at: [x, y] the grip, z: heads toward us (default .75), pose: "relax" | "grip" | "flat" | "push" | "point" | "fist" | "rest" | "hold", aim: [dx, dy, dz] way of the fingers,
//                   palm: "down" | "up" | "us" | "away" | [x, y, z], swing: elbow 0 hangs .. 90 out, pole: [x, y, z] way of the elbow, over: false = sorted by depth into `front` }   An arm too short stops softly: miss.L / miss.R = px it lacks (> 12 = move the target)
//   o.light { from: [x, y], col, a }   o.rim colour   o.headArt(a) another head
//   at (screen px)  crown top chin chinTip mouth eyeL eyeR nose neckTop throat hat hatBrimL hatBrimR | neckW collarL collarR collarMid stitch1 stitch2 (boy) | chest shoulderL R elbowL R handL R wristL R hipL R kneeL R footL R | jug jugK
//   LK.group([{ who, ...o }, ...]) -> { front, svg, people: [{ at, miss }] }   people who touch (5B): one scene, arms sorted by real depth; give each o.z (heads toward us)
//   LK.shadowMan(who, o + { col, a }) -> svg    a flat shadow of the same call
//   LK.runners([[x, y, k], ...] = LP.VIEWS.RUN.runners, t) -> svg      five field people running away from us (7A)
//   CLOSE-UPS   LK.collar({ snap1, snap2, breath, talk, t }) -> { svg, at }  LP COLLAR (12B 19B 27C)      LK.earthHands({ hands, mode: "pull" | "rest" | "still", u, t }) -> { back, svg, at }  LP HANDS (9B 11A 23)
//               LK.mouthNear({ x, y, k, talk, sweat, t }) (2)      LK.eyesNear({ look, wet, brow, blink, t }) (27A)      LK.combHands({ x, y, u, t }) (13)
//   Weight: see the report in the proof. Proof: node tools/svg2d/lib/legend-lm-people-proof.mjs [heads | shots | closeups | hat | strips]
// ===================================================================
import * as LL from "./legend-lm-look.mjs";
import { jug as jugArt } from "./legend-lm-props.mjs";
import { pack } from "./legend-lm-hat.mjs";
import { camera, scene, solved, reach, within, resetIds as figIds } from "./folklore/base/figure.mjs";
import { standing, hang, footAt } from "./folklore/base/stand.mjs";
import "./folklore/base/moves.mjs";   // first, or the base imports itself in a circle
import { walkPose } from "./folklore/base/moves-ground.mjs";
import { gripOf } from "./folklore/base/limbs.mjs";
import { logArm, logHand, logLeg } from "./limbs.mjs";
import { MAKE } from "./folklore/base/people/midday.mjs";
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
const thinOut = (P) => { const keep = new Uint8Array(P.length), go = [[0, P.length - 1]]; keep[0] = keep[P.length - 1] = 1; while (go.length) { const [a, b] = go.pop(), dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], l = Math.hypot(dx, dy); let w = 0, n = -1; for (let i = a + 1; i < b; i++) { const ex = P[i][0] - P[a][0], ey = P[i][1] - P[a][1], d = l > 0.5 ? Math.abs(ex * dy - ey * dx) / l : Math.hypot(ex, ey); if (d > w) { w = d; n = i; } } if (w > 3) { keep[n] = 1; go.push([a, n], [n, b]); } } return P.filter((_, i) => keep[i]); };
const slim = (svg) => svg.replaceAll('stroke="#1a1226"', `stroke="${E.ink}"`).replace(new RegExp(`stroke="${E.ink}" stroke-width="([\\d.]+)"`, "g"), (m, v) => `stroke="${E.ink}" stroke-width="${R1(+v * 0.84)}"`).replaceAll("#1a1226", E.ink).replace(/<clipPath id="([^"]+)c">((?:<path d="[^"]*"\/>)+)<\/clipPath><defs><g id="\1">\2<\/g><\/defs>/g, (m, id, p) => `<defs><path id="${id}" d="${p.replace(/<path d="|"\/>/g, "")}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>`).replace(/ d="(M[-\d. MLZ]+Z)"/g, (m, d) => ` d="${short(d)}"`);

// a piece the depth sort draws a second time keeps its shape, but is defined only once: every id stays unique
const once = (svg) => { const seen = new Set(), first = (m, id) => (seen.has(id) ? "" : (seen.add(id), m)); return svg.replace(/<defs><path id="([^"]+)" d="[^"]*"\/><\/defs>/g, first).replace(/<clipPath id="([^"]+)">.*?<\/clipPath>/g, first).replace(/<path id="([^"]+)" [^>]*\/>(?!<\/defs>)/g, (m, id) => (first(m, id) ? m : `<use href="#${id}"/>`)); };

// ---------- one person set up in the world. K = px per hh of the scene's camera
function setUp(who, o, K, id, camY) {
  const z = o.k / K, P = MAKE[who]({ id: id ?? who, size: z, shirt: o.shirt, soil: o.soil, snap1: o.snap1, snap2: o.snap2 }), p = P.prop, t = o.t ?? 0, seed = o.seed ?? SEED[who], idle = o.idle ?? 1, yaw = o.yaw ?? 0, hy = o.headYaw ?? yaw, sh = clamp(o.shake ?? 0), lean = o.lean ?? 0, bow = o.bow ?? 0, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), pose = o.pose ?? "stand";
  const jig = Math.sin(t * TAU * 4.6 + seed), wt = Math.sin(t * 0.83 + seed * 2.1) * idle, side = lean * cy + wt * 0.7, fw = lean * sy + bow, br = idle * 0.028 * Math.sin(t * 1.85 + seed) + sh * 0.055 * jig;
  const S0 = { side, pitch: fw * 0.4, bend: fw * 0.6 + sh * 2.2 * (1 + Math.sin(t * TAU * 1.15 + seed)), breath: 1, breathAmp: br * z, breathSh: (br + sh * 0.035 * jig) * z }; let kit;
  if (pose === "sit" || pose === "sitCart") { const hangs = pose === "sitCart" && who !== "farmer", sw = (sd) => (hangs ? 0.12 * Math.sin(t * 2.7 + sd * 0.9) * z * (o.swing ?? 1) : 0), f = (x) => ({ ball: [x, hangs ? 0.12 * p.knee : 0, (p.hip - p.knee) * (hangs ? 1.02 : 1) + (hangs ? 0.12 * z : 0.47 * p.foot) + sw(Math.sign(x))], planted: !hangs, pitch: hangs ? 24 : 0, yaw: Math.sign(x) * 8 }); kit = { root: [0, p.knee + 0.26 * z, 0], feet: { L: f(p.hw * 1.35), R: f(-p.hw * 1.35) }, legPole: [0.25, 0.9, 0.6] }; }
  else if (pose === "walk" || pose === "carryJug") { const w = walkPose(P, o.step ?? 0, { stride: o.stride ?? (pose === "carryJug" ? 0.92 : undefined) }); kit = { root: w.root, feet: w.feet, roll: w.roll, twist: w.twist, c: w.c }; S0.pitch += w.pitch; S0.bend += w.bend; }
  else if (pose === "tiptoe") { const w = walkPose(P, o.step ?? 0, { stride: 0.7 }), up = (f) => ({ ...f, pitch: Math.max(34, f.pitch), planted: f.planted }); kit = { root: [w.root[0], w.root[1] - 0.05 * p.hip, 0], feet: { L: up(w.feet.L), R: up(w.feet.R) }, roll: w.roll * 0.5, legPole: [0.12, 0, 1], c: w.c * 0.4 }; S0.bend += 9; S0.pitch += 4; }
  else if (pose === "kneel") { const sL = p.knee - p.ankle, one = (o.knee ?? (who === "farmer" ? "one" : "both")) === "one", f = (x) => ({ ball: [x, 0.02 * z, -sL * 0.98 - 0.1 * z], planted: false, pitch: 72 }), up = o.front === "R" ? "R" : "L", sit = clamp(o.sit ?? (one ? 0 : 0.5)); kit = { root: [0, lerp((p.hip - p.knee) * 0.985 + 0.14 * z, p.knee * 0.55, sit), -0.3 * sit * z], feet: { L: f(p.hw * 1.45), R: f(-p.hw * 1.45) }, legPole: one ? [0.1, -0.2, 1] : [0.62, -0.2, 1] }; if (one) { kit.feet[up] = { ball: [(up === "L" ? 1 : -1) * p.hw * 1.5, 0, (p.hip - p.knee) * 0.98 + 0.42 * p.foot], planted: true, yaw: up === "L" ? 12 : -12 }; kit.legPole = [0.12, 0.35, 1]; } }
  else if (pose === "pull") {   // one bundle = one turn of o.step: 0 bends down and grips, .35 rips, .6 swings it aside, 1 bends again
    const q = (((o.step ?? 0) % 1) + 1) % 1, w = 1 - sm(0.22, 0.46, q) + sm(0.72, 1, q); kit = { root: [0, p.hip * lerp(0.965, 0.87, w), -0.12 * z * w], feet: { L: footAt(p, p.hw * 1.9), R: { ...footAt(p, -p.hw * 1.9) } }, legPole: [0.55, 0, 1], pullW: w, pullQ: q }; S0.pitch += lerp(5, 40, w); S0.bend += lerp(6, 36, w); S0.side += 9 * Math.sin(Math.PI * sm(0.42, 0.95, q)); }
  else kit = { root: [0.03 * wt * z, p.hip - 0.02 * z, 0], feet: { L: footAt(p, p.hw * 1.3, 0, 30), R: footAt(p, -p.hw * 1.3, 0, 30) } };
  const st = standing(P, { t, yaw, seed, pose: { ...kit, ...S0, hands: {}, head: { yaw: clamp(((hy - yaw + 540) % 360) - 180, -78, 78), tilt: clamp(((o.roll ?? 0) - lean * 0.6) * cy, -30, 30), nod: clamp((o.pitch ?? 0) * 0.5, -14, 14) } } });
  st.noLegs = o.legs === false; if (o.headArt) st.headArt = o.headArt; const lx = o.light?.from ? (Math.sign(o.light.from[0] - o.x) || 1) : typeof o.light === "number" ? o.light : 1;
  st.face = { expr: o.expr ?? "calm", look: o.look, talk: o.talk ?? 0, blink: Math.max(o.blink ?? 0, idle > 0 && o.blink === undefined ? blinkAt(t, seed) : 0), light: lx, yaw: hy, roll: (o.roll ?? 0) + lean * 0.35 + 0.8 * wt + sh * 1.6 * jig, pitch: (o.pitch ?? 0) + sh * 1.6 * Math.sin(t * TAU * 4.6 + seed + 1), k: o.k, x: o.x + wt * 0.004 * o.k, y: o.y - sh * 0.014 * jig * o.k, bodyYaw: yaw };
  for (const q of ["hat", "hatOff", "hatDown", "wear", "sweat", "dust", "tear", "tearSide", "lids", "nose", "eyeFigure", "past"]) if (o[q] !== undefined) st.face[q] = o[q];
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
      if (o.armsUp !== undefined && pose === "kneel") { const u = sm(0, 1, o.armsUp), tr = Math.sin(t * 9 + g) * 0.02 * u, a0 = (-62 + 128 * u) * D2R; go({ p: loc(g * (p.sw / z + 0.1 + Math.cos(a0) * arm * 0.62 * (1 - 0.25 * u)), Math.sin(a0) * arm * 0.93 + tr, lerp(0.55, 0.12, u)), aim: F([g * 0.35 * Math.cos(a0), Math.sin(a0), 0.15]), pose: o.fists === false ? "relax" : "fist", palm: F([0, 0, 1]), pole: [1, -0.35 + 0.4 * u, 0.1] }); over[Q] = cy > 0.2; continue; }
      if (pose === "pull") { const w = kit.pullW, q = kit.pullQ, aside = Math.sin(Math.PI * sm(0.42, 0.95, q)), hipY = -(p.shoulder - p.hip) / z, low = J.hipL[1] * 0 + 0.36 * z, world = lerp(low, p.hip * 0.98, 1 - w); const b = add([J.pelvis[0], 0, J.pelvis[2]], F([(g * 0.1 + 0.55 * aside) * z, 0, lerp(0.62, 0.92, w) * z])); void hipY; go({ p: [b[0], world + (g > 0 ? 0.1 : -0.06) * z, b[2]], aim: unit(F([-g * 0.75, -0.25, 0.55])), pose: "grip", palm: F([-g * 0.3, -0.5, -0.6]), pole: [0.9, -0.3, -0.2] }); over[Q] = cy > -0.2; continue; }
      if (pose === "carryJug" || pose === "holdOut" || (pose === "sitCart" && who === "little")) { const outA = pose === "carryJug" ? 0 : clamp(o.out ?? 1), dy = pose === "carryJug" ? 0.03 * Math.sin((o.step ?? 0) * TAU * 2) : 0, cart = pose === "sitCart", y = lerp(-0.62, cart ? -0.12 : -0.46, outA) + dy, zq = lerp(0.6, cart ? 1.12 : 0.95, outA), wd = lerp(0.31, cart ? 0.3 : 0.4, outA); go({ p: loc(g * wd + (o.reachX ?? 0) * cy * outA, y - 0.03 * g, zq), aim: unit(F([-g * 0.42, 0.1, 0.9])), pose: "hold", palm: F([-g, 0.05, -0.2]), pole: [0.8, -0.7, 0] }); over[Q] = cy > 0.05; continue; }
      if (pose === "sitCart") { go({ p: loc(g * 0.32, -1.12, 0.98), aim: unit(F([-g * 0.3, -0.15, 0.9])), pose: "grip", palm: F([-g * 0.6, -0.6, 0]), swing: 30 }); continue; }
      if (o.grab !== undefined) { const u = sm(0, 1, o.grab), a = loc(g * 0.62, -1.4, 0.25), b = loc(g * 0.17 + 0.02, -0.62, 0.42); go({ p: add(mul(a, 1 - u), mul(b, u)), aim: unit(F([lerp(-0.1, -g * 0.8, u), lerp(-1, 0.45, u), 0.35])), pose: u > 0.75 ? "fist" : "relax", palm: F([-g * (1 - u), 0, -1]), swing: lerp(20, 42, u) }); over[Q] = true; continue; }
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
  o = { ...o, who };
  return lit(o.light, () => {
    const u = setUp(who, o, o.k), { st } = u, cam = camera({ x: 0, y: u.Y, k: o.k, tilt: TILT, lt: u.lx }); seat(st, cam); let head = {}; const draw = st.P.head; st.P.head = (a, b) => { const h = draw(a, b); head = h.at ?? {}; return h; };
    const fin = (s) => pack(slim(o.rim ? rimmed(s, o.rim, 0.02 * o.k * u.lx) : s)); st.hide = { L: !!u.over.L, R: !!u.over.R }; let front = fin(scene([st], [], cam).svg), hands = ""; const { at, miss } = points(u, cam, head);
    if (u.over.L || u.over.R) { const s2 = { ...st, P: armsOnly({ ...st.P, head: () => ({ back: "", front: "", at: {} }) }), hide: { L: !u.over.L, R: !u.over.R } }; hands = fin(scene([s2], [], cam).svg); }
    if (JUG(o)) { const J = drawJug(at, o); if (u.over.L || u.over.R) hands = J + hands; else front = J + front; }
    if (o.grab > 0.6) hands = clench(at, o) + hands;
    front = once(front); hands = once(hands); return { back: "", front, hands, svg: front + hands, at, miss };
  });
}
export function group(L) {
  const K = L[0].k; return lit(L[0].light, () => {
    const name = (o, i) => (L.findIndex((q) => q.who === o.who) === i ? o.who : o.who + i), Y = Math.max(...L.map((o, i) => setUp(o.who, { ...o, hands: undefined }, K, name(o, i)).Y)), us = L.map((o, i) => setUp(o.who, o, K, name(o, i), Y)), cam = camera({ x: 0, y: Y, k: K, tilt: TILT, lt: us[0].lx }), heads = us.map(() => ({})); us.forEach((u) => seat(u.st, cam)); us.forEach((u, i) => { const d = u.st.P.head; u.st.P.head = (a, b) => { const h = d(a, b); heads[i] = h.at ?? {}; return h; }; });
    let svg = scene(us.map((u) => u.st), [], cam).svg; svg = once(pack(slim(svg))); if (L[0].rim) svg = rimmed(svg, L[0].rim, 0.02 * K * us[0].lx); const people = us.map((u, i) => points(u, cam, heads[i])); return { back: "", front: svg, hands: "", svg, people };
  });
}
export function shadowMan(who, o = {}) {
  const p = person(who, { ...o, light: undefined, rim: null }), c = o.col ?? E.shadow;
  return `<g opacity="${o.a ?? 0.62}">${p.svg.replace(/<path [^>]*opacity="[^"]*"[^>]*\/>/g, "").replace(/<ellipse[^>]*\/>/g, "").replace(/(fill|stroke)="#[0-9a-fA-F]{3,6}"/g, `$1="${c}"`)}</g>`;
}


// folds that run from two clenched fists over the linen
function clench(at, o) { const u = sm(0.6, 1, o.grab), k = o.k; let s = ""; for (const S of ["L", "R"]) { const [x, y] = at["hand" + S], g = S === "L" ? -1 : 1; for (const [a, l] of [[-150, 0.42], [-110, 0.5], [-70, 0.4], [75, 0.42], [110, 0.5]]) { const q = a * D2R, dx = Math.cos(q) * -g, dy = Math.sin(q); s += brush([[x + dx * 0.12 * k, y + dy * 0.12 * k], [x + dx * l * 0.55 * k, y + dy * l * 0.5 * k + 0.02 * k], [x + dx * l * k * u, y + dy * l * k * u]], [0.026, 0.02, 0.004].map((v) => v * k * u), mix(M.shirtD, INK, 0.25), 0.9); } } return s; }
