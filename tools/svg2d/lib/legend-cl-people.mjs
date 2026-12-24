// We don't have a clown: THE THREE PEOPLE for the shot writer: Jess (17), Toby (5), the policeman. You name the head's place on the screen (CP.VIEWS) and what they do; body, arms, clothes, breath and blinks follow. K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as PP from "./legend-cl-people.mjs";      per frame first: CL.resetIds(); PP.resetIds(); CL.mood(..)
//   const j = PP.person("jess" | "toby" | "police", o) -> { back, front, hands, svg, at, miss }      DRAW: j.back, j.front, (phone, table, blanket), j.hands      hands = what lies OVER the thing: arms with a target, fingers round the phone; svg = all three
//   o.x, o.y, o.k   HEAD CENTRE on the screen and px per head: [x, y, k] = CP.VIEWS.SOFA.people.jess
//   o.yaw           body, deg: 0 faces us, + = faces screen right, 90 profile, 180 from behind.   o.headYaw: the HEAD's own screen yaw (not added), default = yaw. Keep it within 75 of the body.
//   o.pitch (+ looks down, -26..26)  o.roll (+ tips clockwise)      o.lean deg sideways, + = toward screen right      o.bow deg forward (- = leans back)
//   o.pose          "stand" | "walk" | "run" | "tiptoe" (o.step = phase, 1 = two steps) | "stairs" (o.step, o.dir "up" | "down", o.backwards: true = goes backwards, 6 and 18) | "kneel"
//                   "sitChair" (sofa, armchair: knees toward us, o.seat = screen y of the seat's front edge, hands on the thighs) | "bed" (sits up straight, legs under a blanket: not drawn, o.lap = screen y where the hands lie)      o.legs: false = no legs
//   o.expr o.look [x, y] o.talk o.blink o.lids o.tear o.red: see folklore/cast/cl-heads.mjs (jess: ask stopped fear terror stare whisper focus almostSmile panic eyesShut relief puzzled tender tears sleepy; toby: watch horror push hide red tired asleep; police: calm kind puzzled)
//   o.hands         { L: {..}, R: {..} }  L / R = SCREEN left / right.  { at: [x, y] the grip, z: hh toward us (default .75, in front of the body), pose: "relax" | "grip" | "flat" | "push" | "point" | "fist", aim: [dx, dy, dz] way of the fingers on the screen,
//                   palm: "down" | "up" | "us" | "away" | [x, y, z], swing: elbow, 0 hangs .. 90 out, pole: [x, y, z] screen way of the elbow, over: false = sorted by depth into `front` }
//                   A hand without at hangs (sitChair: lies on the thigh). An arm too short stops softly: miss.L / miss.R = px it lacks (> 12 = move the target or the person).
//                   police: cap: true = that hand holds his winter cap
//     THE PHONE     { pose: "phoneEar" }  a hand at the ear of that screen side; at.phone = [x, y, ang, h] of CR.phone({ side: "edge", flip: at.flip, h }).  at.phoneHidden = the ear is on the far side: do not draw it
//                   { pose: "phoneUp" | "phoneFront", at: [x, y] = MIDDLE OF THE PHONE, h: its height px (default .62 k; PHONEUP: 760), ang }  arm bent, palm behind the phone, thumb and fingers round its edges. Draw front, then the phone at at.phone, then hands
//   o.light { from: [x, y], col, a 0..1 } side and colour of the light      o.rim colour = hard light edge on the side away from it      o.idle 0..1 breath, blinks, weight (1)      o.shake 0..1 trembling      o.t seconds, o.seed
//   at (screen px)  crown top chin mouth eyeL eyeR nose ear neckTop neckL neckR | collar { l, r, front } (jess: edges and middle of the high collar) | chest shoulderL R elbowL R handL R (grips) wristL R hipL R kneeL R footL R (L / R = SCREEN side) phone
//   PP.group([{ who, ...o }, ...]) -> { front, hands: "", svg, people: [{ at, miss }] }   people who touch: one scene, arms sorted by real depth; give each o.z (hh toward us) and the hands real z
//   PP.shadowMan(who, o + { col, a }) -> svg   the same call as a flat shadow on a wall
//   PP.carry({ view: "front" | "side" | "door" | "behind" | "squeeze", jess: { x, y, k, ...o }, toby: { x, y, k, head: "down" | "up", u, expr, look, .. }, t }) -> { back, front, hands, svg, at (jess), people: [jess, toby] }
//                   Toby on her hip, his arms round her neck, her arm under him; the side is the side of his x. head down = pressed into her neck (curls and an ear) | up = lifted, looks back over her shoulder; u 0..1 = the way down -> up (wins over head).
//                   jess.hands: her FREE hand (the screen side away from Toby) as in person, phoneUp too.   jess.pose "stand" | "walk" | "run" | "stairs" + step.   yaw / headYaw of both have good defaults per view, give your own if the shot needs it.
//   PP.lap({ jess: { x, y, k, seat, expr .. }, toby: { x, y, k, expr, roll .. }, t }) -> the same      she in the chair, he on her lap, head against her chest, her arm round him. jess.hands: her free hand (the side away from him)
//   CLOSE-UPS      PP.sockFoot({ x, y (the step's edge), k 420, u 0..1, t }) -> { svg, at }  18A: .5 = the toes touch, .5..1 slips off      PP.closeEyes({ x, y (between his eyes), k (his head), u 0..1, t }) 31: her hand strokes over his lids; at.lids = give it to toby's o.lids
//                  PP.collarNeedle({ x, y (where the needle sits), k 900, u 0..1, t }) 27      PP.thumb({ x, y (tip), k 560, press 0..1 }) 23
//   Weight a person: jess 75 to 88 KB, toby 65 to 80, police 45 to 60.      Copy hands from legend-cl-people-proof.mjs: every shot of the plan stands there.
// ===================================================================
import * as CL from "./legend-cl-look.mjs";
import { camera, scene, layersOf, solved, reach, within, surf, inLower, resetIds as figIds } from "./folklore/base/figure.mjs";
import { standing, hang, footAt } from "./folklore/base/stand.mjs";
import "./folklore/base/moves.mjs";   // first, or the base imports itself in a circle
import { walkPose, onThigh } from "./folklore/base/moves-ground.mjs";
import { gripOf, arm as sleeve } from "./folklore/base/limbs.mjs";
import { climbStairs } from "./kit/moves.mjs";
import { logArm, logHand, logLeg } from "./limbs.mjs";
import { MAKE } from "./folklore/base/people/clown.mjs";
import { blinkAt, curve, brush, CL_EXPR } from "./folklore/cast/cl-heads.mjs";
import { add, sub, mul, unit, mv, Ry } from "./kit/skeleton.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = CL, D2R = Math.PI / 180, TAU = Math.PI * 2, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, wrap = (v) => ((v + 540) % 360 + 360) % 360 - 180;
export const resetIds = figIds;
const TILT = 0.12, SEED = { jess: 1, toby: 4, police: 7 };
const PALM = { down: [0, -1, 0.1], up: [0, 1, 0.1], us: [0, 0, 1], away: [0, 0, -1] }, POSE = { relax: "relax", grip: "grip", flat: "palm", push: "palm", point: "pointUp", fist: "fist", rest: "rest", hold: "hold" }, PHONE = new Set(["phoneEar", "phoneUp", "phoneFront"]);
const LIT = ["skin", "skinL", "hair", "hairL", "sweat", "sweatL", "jean", "jeanL", "sock", "tskin", "tskinL", "thair", "thairL", "pyj", "pyjL", "rocket", "pskin", "pskinL", "phair", "phairL", "coat", "coatL", "white"];
function lit(L, fn) {   // the lit tones take the colour of the lamp, the shadows keep the colour of the room
  if (!L?.col || !(L.a > 0)) return fn(); const old = {}, h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), c2 = h(L.col), a = clamp(L.a) * 0.42; for (const q of LIT) { old[q] = M[q]; M[q] = "#" + h(M[q]).map((v, i) => Math.round(255 - (255 - v) * (255 - c2[i] * a) / 255).toString(16).padStart(2, "0")).join(""); }
  try { return fn(); } finally { Object.assign(M, old); }
}
const rimmed = (svg, col, d) => svg.replace(/<use href="#([^"]+)" fill="([^"]+)"\/>(?=(?:<clipPath id="\1c"><use href="#\1"\/><\/clipPath>)?<g clip-path="url\(#\1c\)">)/g, (m, id, tone) => `<use href="#${id}" fill="${col}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(d)}" y="${R1(-Math.abs(d) * 0.3)}" fill="${tone}"/></g>`).replace(/(<g clip-path="url\(#(mbh[^"]+)c\)">)(?=<use href="#\2")/g, "$1");

// the base writes every body twice (clip + form) and every hull in absolute numbers: written once and in short steps the same picture weighs a third
const short = (d) => { let cx = 0, cy = 0, o = "", first = true; for (const sub of d.slice(1).split("Z")) { if (!sub) continue; const P = thinOut(sub.replace(/^M/, "").split("L").map((q) => q.split(" ").map((v) => Math.round(+v * 10)))), num = (v) => { const a = Math.abs(v), t = (a % 10 ? (a < 10 ? "." + a : (a / 10).toFixed(1)) : String(a / 10)); return (v < 0 ? "-" : "") + t; }, pair = (x, y) => { const b = num(y); return num(x) + (b[0] === "-" ? b : " " + b); }; o += (first ? "M" : "m") + pair(P[0][0] - cx, P[0][1] - cy); [cx, cy] = P[0]; first = false; const sx = cx, sy = cy; let l = "l"; for (const [x, y] of P.slice(1)) { if (x === cx && y === cy) continue; const q = pair(x - cx, y - cy); o += l === "l" ? l + q : q[0] === "-" ? q : " " + q; l = ""; cx = x; cy = y; } o += "z"; cx = sx; cy = sy; } return o; };
// points that lie on the line between their neighbours (less than .5 px off) are left out
const thinOut = (P) => { const keep = new Uint8Array(P.length), go = [[0, P.length - 1]]; keep[0] = keep[P.length - 1] = 1; while (go.length) { const [a, b] = go.pop(), dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], l = Math.hypot(dx, dy); let w = 0, n = -1; for (let i = a + 1; i < b; i++) { const ex = P[i][0] - P[a][0], ey = P[i][1] - P[a][1], d = l > 0.5 ? Math.abs(ex * dy - ey * dx) / l : Math.hypot(ex, ey); if (d > w) { w = d; n = i; } } if (w > 5) { keep[n] = 1; go.push([a, n], [n, b]); } } return P.filter((_, i) => keep[i]); };
// the base's two fold marks at a bent elbow make a small loop on thick knit: our sleeves have their own folds
const noLoops = (svg) => svg.replace(/(<path id="mbi\d+" [^>]*\/><use [^>]*\/>)(?:<path d="[^"]*" fill="#[0-9a-f]{6}"\/>){1,2}/g, "$1");
const slim = (svg) => noLoops(svg).replace(/<clipPath id="([^"]+)c">((?:<path d="[^"]*"\/>)+)<\/clipPath><defs><g id="\1">\2<\/g><\/defs>/g, (m, id, p) => `<defs><path id="${id}" d="${p.replace(/<path d="|"\/>/g, "")}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>`).replace(/ d="(M[-\d. MLZ]+Z)"/g, (m, d) => ` d="${short(d)}"`);

// a piece the depth sort draws a second time keeps its shape, but is defined only once: every id stays unique
const once = (svg) => { const seen = new Set(), first = (m, id) => (seen.has(id) ? "" : (seen.add(id), m)); return svg.replace(/<defs><path id="([^"]+)" d="[^"]*"\/><\/defs>/g, first).replace(/<clipPath id="([^"]+)">.*?<\/clipPath>/g, first).replace(/<path id="([^"]+)" [^>]*\/>(?!<\/defs>)/g, (m, id) => (first(m, id) ? m : `<use href="#${id}"/>`)); };

// ---------- one person set up in the world. K = px per hh of the scene's camera
const headNote = (who, e) => { const T = CL_EXPR[who], one = (q) => (q == null ? 0 : typeof q === "string" ? T[q]?.hold ?? 0 : q.from !== undefined ? lerp(one(q.from), one(q.to), clamp(q.u ?? 0)) : T[q.name]?.hold ?? 0); return one(e); };
function setUp(who, o, K, id, camY) {
  const pose = o.pose ?? "stand", low = pose === "sitChair" || pose === "bed", z = o.k / K, P = MAKE[who]({ id: id ?? who, size: z, short: o.short ?? (pose === "sitChair" ? 1 : pose === "bed" ? 0.6 : 0) }), p = P.prop, t = o.t ?? 0, seed = o.seed ?? SEED[who], idle = o.idle ?? 1, yaw = o.yaw ?? 0, hy = o.headYaw ?? yaw, sh = clamp(o.shake ?? 0), lean = o.lean ?? 0, bow = o.bow ?? 0, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const jig = Math.sin(t * TAU * 7.3 + seed), wt = Math.sin(t * 0.83 + seed * 2.1) * idle, side = lean * cy + wt * 0.7 * (low ? 0.4 : 1), fw = lean * sy + bow, br = idle * 0.026 * Math.sin(t * 1.85 + seed) + sh * 0.012 * jig;
  const S0 = { side, pitch: fw * 0.4, bend: fw * 0.6, breath: 1, breathAmp: br * z, breathSh: br * z }; let kit;
  if (pose === "sitChair") { const f = (x) => ({ ball: [x, 0, (p.hip - p.knee) * 0.93 + 0.47 * p.foot], planted: true, yaw: Math.sign(x) * 8 }); kit = { root: [0, p.knee + 0.26 * z, 0], feet: { L: f(p.hw * 1.7), R: f(-p.hw * 1.5) }, legPole: [0.2, 0.9, 0.6] }; }
  else if (pose === "bed") kit = { root: [0, 0.3 * z, 0], feet: { L: footAt(p, p.hw), R: footAt(p, -p.hw) } };
  else if (pose === "walk" || pose === "run") { const fast = pose === "run", w = walkPose(P, o.step ?? 0, { stride: o.stride ?? (fast ? 1.75 : undefined) }); kit = { root: w.root, feet: w.feet, roll: w.roll, twist: w.twist * (fast ? 1.5 : 1), c: w.c * (fast ? 1.25 : 1) }; S0.pitch += w.pitch + (fast ? 5 : 0); S0.bend += w.bend + (fast ? 7 : 0); if (fast) { for (const [Q, d] of [["L", 0], ["R", 0.5]]) { const q = (((o.step ?? 0) + d) % 1 + 1) % 1, u = clamp((q - 0.5) / 0.5), s = Math.sin(Math.PI * u); kit.feet[Q] = { ...kit.feet[Q], ball: [kit.feet[Q].ball[0], kit.feet[Q].ball[1] + 0.26 * p.hip * s, kit.feet[Q].ball[2] - 0.06 * p.hip * s], pitch: (kit.feet[Q].pitch ?? 0) + 34 * Math.sin(Math.PI * Math.min(1, u * 1.35)), planted: u <= 0 }; } kit.root = [w.root[0], w.root[1] + 0.03 * p.hip * Math.cos(TAU * 2 * (o.step ?? 0)) - 0.02 * p.hip, 0]; } }
  else if (pose === "tiptoe") { const w = walkPose(P, o.step ?? 0, { stride: 0.7 }), up = (f) => ({ ...f, pitch: Math.max(34, f.pitch), planted: f.planted }); kit = { root: [w.root[0], w.root[1] - 0.05 * p.hip, 0], feet: { L: up(w.feet.L), R: up(w.feet.R) }, roll: w.roll * 0.5, legPole: [0.12, 0, 1], c: w.c * 0.4 }; S0.bend += 6; S0.pitch += 3; }
  else if (pose === "stairs") { const up = (o.dir ?? "up") === "up", rev = !!o.backwards, d = up !== rev ? "up" : "down", q = 2 * (((o.step ?? 0) % 1 + 1) % 1), T = 1, w = climbStairs(2 + (rev ? 2 - q : q), { t0: 0, steps: 8, dir: d, T, rise: 0.42 * z, run: 0.72 * z }, p); kit = { ...w, hands: undefined, head: undefined, c: Math.cos(TAU * (o.step ?? 0)) * 0.5 }; S0.pitch += (w.pitch ?? 0) * 0.6; S0.bend += (w.bend ?? 0) * 0.6; }
  else if (pose === "kneel") { const sL = p.knee - p.ankle, f = (x) => ({ ball: [x, 0.02 * z, -sL * 0.98 - 0.1 * z], planted: false, pitch: 72 }); kit = { root: [0, (p.hip - p.knee) * 0.985 + 0.14 * z, 0], feet: { L: f(p.hw * 1.2), R: f(-p.hw * 1.2) }, legPole: [0.1, -0.2, 1] }; }
  else if (pose === "wrap") { const v = p.hip - p.ankle, f = (g) => ({ ball: [g * 0.46 * z, -0.56 * v + 0.03 * g * z, 0.5 * z], planted: false, pitch: 40, yaw: g * -10 }); kit = { root: [0, 0, 0], feet: { L: f(1), R: f(-1) }, legPole: [0.75, 0.3, 0.6] }; }
  else if (pose === "onLap") { const f = (x) => ({ ball: [x, -(p.knee - p.ankle) * 0.72, (p.hip - p.knee) * 1.12 + 0.3 * p.foot], planted: false, pitch: 26, yaw: Math.sign(x) * 10 }); kit = { root: [0, 0, 0], feet: { L: f(p.hw * 1.3), R: f(-p.hw * 1.1) }, legPole: [0.2, 0.9, 0.6] }; }
  else kit = { root: [0.03 * wt * z, p.hip - 0.02 * z, 0], feet: { L: footAt(p, p.hw * 1.25), R: footAt(p, -p.hw * 1.25) } };
  const st = standing(P, { t, yaw, seed, pose: { ...kit, ...S0, hands: {}, head: { yaw: clamp(((hy - yaw + 540) % 360) - 180, -78, 78), tilt: clamp(((o.roll ?? 0) - lean * 0.6) * cy, -30, 30), nod: clamp((o.pitch ?? 0) * 0.5, -14, 14) } } });
  st.noLegs = o.legs === false || pose === "bed"; st.hemOver = pose === "sitChair" && who === "jess" && Math.abs(yaw) < 60; const lx = o.light?.from ? (Math.sign(o.light.from[0] - o.x) || 1) : typeof o.light === "number" ? o.light : 1, hold = headNote(who, o.expr);
  st.face = { expr: o.expr ?? "calm", look: o.look ?? [0, 0], talk: o.talk ?? 0, blink: Math.max(o.blink ?? 0, idle > 0 && o.blink === undefined ? blinkAt(t, seed) * (1 - hold) : 0), lids: o.lids, tear: o.tear, red: o.red, light: lx, rim: o.rim ?? null, yaw: hy, roll: (o.roll ?? 0) + lean * 0.35 + 0.8 * wt, pitch: o.pitch ?? 0, k: o.k, x: o.x + wt * 0.004 * o.k + sh * 0.006 * jig * o.k, y: o.y, bodyYaw: yaw }; if (o.past) st.face.past = o.past;
  // put the head where the shot wants it
  const c0 = camera({ x: 0, y: 0, k: K, tilt: TILT }), zz = o.z ?? 0; st.pos = [0, 0, zz]; st._s = null; const zb = zz + zz - solved(st).J.chest[2]; st.pos = [0, 0, zb]; st._s = null;   // the chest is what stands at depth z, whatever the legs do
  const h = c0.px(solved(st).J.head), Y = camY ?? o.y - h[1]; st.pos = [(o.x - h[0]) / K, (Y - (o.y - h[1])) / K, zb]; st._s = null;   // feet stay near world y 0: the cloth of the base knows the floor there
  if (pose === "sitChair" && o.seat !== undefined) {   // the knees bend over the seat's edge
    const J = solved(st).J, now = c0.px(J.kneeL)[1] - c0.px([0, 0, 0])[1] + Y, d = clamp((o.seat + 0.2 * o.k - now) / K, -0.5 * z, 0.5 * z); st.pose = { ...st.pose, feet: { L: { ...st.pose.feet.L, ball: add(st.pose.feet.L.ball, [0, -d, 0]) }, R: { ...st.pose.feet.R, ball: add(st.pose.feet.R.ball, [0, -d, 0]) } } }; st._s = null; }
  // the arms. his own side of a screen side
  const mine = (S) => ((cy >= -1e-6) === (S === "L") ? "R" : "L"), over = {}, phone = {}, W3 = (q, zh) => [q[0] / K, -((q[1] - Y) / K) + zh * TILT, zh];
  for (const S of ["L", "R"]) {
    const Q = mine(S), sd = Q === "L" ? 1 : -1, H = o.hands?.[S], J = solved(st).J, shd = J["shoulder" + Q], g = S === "L" ? -1 : 1;
    if (H && PHONE.has(H.pose)) { phone[S] = phoneArm(st, S, Q, H, o, { K, Y, zz, z, g, shd, hy, W3 }); over[Q] = phone[S].layer; continue; }
    if (H?.free) continue;
    if (!H?.at) {
      if (pose === "sitChair") { const r = onThigh(st, Q, H?.v ?? (S === "L" ? 0.62 : 0.78), { side: 0.1, swing: 34 }); if (cy > 0.5) { const a = J["hip" + Q], b = J["knee" + Q]; r.aim = unit([-g * 0.3, -0.85, 0.3]); r.palm = unit([0, -0.35, -1]); r.p = add(b, [g * 0.02 * z, 0.1 * z, 0.12 * z]); r.pole = [0.7, -0.35, 0.1]; } const q = within(st, Q, r); reach(st, Q, q.p, q); over[Q] = false; }
      else if (pose === "bed" && o.lap !== undefined) { const zt = 0.5 * z + zz, w = W3([o.x + g * 0.34 * o.k, o.lap], zt), r = within(st, Q, { p: w, aim: unit([-g * 0.8, -0.1, 0.5]), palm: [0, -1, 0.1], pose: "rest", swing: 30 }); reach(st, Q, r.p, r); over[Q] = true; }
      else { const c = (kit.c ?? 0) * sd, fast = pose === "run"; hang(st, Q, { fwd: (0.08 + 0.42 * c) * z * (who === "toby" ? 0.7 : 1) + (pose === "tiptoe" ? 0.16 * z : 0), bend: pose === "tiptoe" ? 1.6 : fast ? 1.9 : 0.5 + Math.abs(c) * 0.4 }); }
      continue;
    }
    const zh = zz + (H.z ?? 0.75) * z, q = W3(H.at, zh), ps = POSE[H.pose ?? "relax"] ?? H.pose, v = sub(q, shd), a = H.aim ? unit([H.aim[0], -H.aim[1], H.aim[2] ?? 0.12]) : unit(add(unit(v), [0, -0.05, 0.1])), r0 = { p: q, aim: a, pose: ps, to: H.to, u: H.u, swing: H.swing ?? 32, ...(H.palm ? { palm: unit(Array.isArray(H.palm) ? H.palm : PALM[H.palm]) } : {}), ...(H.side ? { side: H.side } : {}) };
    if (H.pole) { const w = mv(Ry(-yaw), [H.pole[0], -H.pole[1], H.pole[2] ?? 0]); r0.pole = [w[0] * sd, w[1], w[2]]; }
    const r = within(st, Q, r0); reach(st, Q, r.p, r); st.wanted = { ...(st.wanted ?? {}), [Q]: q }; over[Q] = H.over !== false;
  }
  return { who, o, st, mine, over, z, lx, Y, K, phone };
}
// ---------- the hand that holds the phone: palm behind it, fingers and thumb round it. h = the phone's height, x toward `out`
const PALM_UP = [[-0.13, 0.86], [-0.17, 0.68], [-0.3, 0.52], [-0.355, 0.36], [-0.33, 0.2], [-0.22, 0.08], [0.2, -0.14], [0.31, -0.16], [0.345, -0.04], [0.35, 0.2], [0.3, 0.42], [0.18, 0.62], [0.14, 0.86]];
const PALM_EAR = [[-0.32, 0.98], [-0.34, 0.76], [-0.385, 0.5], [-0.37, 0.18], [-0.3, -0.1], [-0.16, -0.18], [0.0, -0.1], [0.05, 0.3], [0.0, 0.55], [-0.06, 0.76], [-0.05, 0.98]];
const skinOf = (who) => (who === "toby" ? { f: M.tskin, s: M.tskinS, l: M.tskinL } : who === "police" ? { f: M.pskin, s: M.pskinS, l: M.pskinL } : { f: M.skin, s: M.skinS, l: M.skinL });
const formD = (d, f, s, w, dx, dy, ins = "", ink2 = true) => { const id = uid("k"); return `<defs><path id="${id}" d="${d}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${s}"${ink2 ? ` stroke="${INK}" stroke-width="${R1(w * 2)}" stroke-linejoin="round"` : ""}/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(dx)}" y="${R1(dy)}" fill="${f}"/>${ins}</g>`; };
const lobe = (P, r0, r1) => { const [a, b, c] = P, d0 = Math.atan2(b[1] - a[1], b[0] - a[0]), d1 = Math.atan2(c[1] - b[1], c[0] - b[0]), m = (d0 + d1) / 2, o = (p, t, r) => [p[0] + Math.cos(t) * r, p[1] + Math.sin(t) * r], rm = (r0 + r1) / 2, H = Math.PI / 2; return curve([o(a, d0 + H, r0), o(b, m + H, rm), o(c, d1 + H, r1), o(c, d1 + 0.7, r1), o(c, d1, r1), o(c, d1 - 0.7, r1), o(c, d1 - H, r1), o(b, m - H, rm), o(a, d0 - H, r0), o(a, d0 + Math.PI, r0 * 0.6)]); };   // one short round finger
function phoneHand(kind, c, ang, h, out, sk, lt, lw) {
  const a = ang * D2R, C = Math.cos(a), N = Math.sin(a), T = ([x, y]) => [c[0] + (x * out * C - y * N) * h, c[1] + (x * out * N + y * C) * h], sh = 0.028 * h, ear = kind === "phoneEar", mid = mix(sk.f, sk.s, 0.75), fin = (L, r0, r1) => L.map((P) => formD(lobe(P.map(T), r0 * h, r1 * h), sk.f, mid, lw, sh * 0.7 * lt, -sh * 0.8, brush([L2(P[0], P[2], 0.35), L2(P[0], P[2], 0.6), L2(P[0], P[2], 0.9)].map(([x, y]) => T([x, y - r0 * 0.42])), [0.1, 1, 0.1].map((v) => v * 0.022 * h), sk.l, 0.8))).join("");
  if (ear) { const palm = formD(curve(PALM_EAR.map(T), [0, 10]), sk.f, mix(sk.f, sk.s, 0.9), lw, sh * lt, -sh * 0.6, brush([[-0.3, 0.5], [-0.27, 0.2], [-0.2, 0.0]].map(T), [0.1, 1, 0.1].map((v) => v * 0.024 * h), sk.l, 0.8)); return { palm: fin([[[-0.1, 0.52], [0.06, 0.44], [0.185, 0.3]]], 0.075, 0.062) + palm, fingers: fin([[[-0.24, 0.27], [-0.05, 0.27], [0.1, 0.315]], [[-0.28, 0.125], [-0.05, 0.11], [0.145, 0.165]], [[-0.27, -0.02], [-0.05, -0.05], [0.14, 0.005]]], 0.076, 0.062), wrist: T([-0.19, 0.9]), dir: ang - 90 }; }
  const up = -0.17, T0 = T, U = ([x, y]) => T0([x, y + up]); void U;
  return { palm: formD(curve(PALM_UP.map(U), [0, 12]), sk.f, mix(sk.f, sk.s, 0.9), lw, sh * lt, -sh * 0.6), fingers: fin([[[0.33, 0.16], [0.29, 0.145], [0.225, 0.13]], [[0.34, 0.025], [0.28, 0.005], [0.195, -0.015]], [[0.33, -0.115], [0.28, -0.14], [0.2, -0.16]]], 0.066, 0.058) + fin([[[-0.3, 0.3], [-0.29, 0.14], [-0.235, 0.0]]], 0.072, 0.06), wrist: T([0, 0.66]), dir: ang - 90 };
}
const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
function phoneArm(st, S, Q, H, o, { Y, zz, z, g, shd, hy, W3, K }) {
  const k = o.k, h = H.h ?? 0.62 * k, sd = Q === "L" ? 1 : -1, sw = 0.8 * Math.sin((o.t ?? 0) * 1.1);
  if (H.pose === "phoneEar") {
    const near = Math.sin(hy * D2R) * (g < 0 ? 1 : -1), front = Math.cos(hy * D2R), r = (o.roll ?? 0) * D2R, E0 = [g * (0.375 * Math.max(0.0, front) + 0.03) - (g < 0 ? 1 : -1) * 0.0, 0.17], ex = near > 0.5 ? -Math.sin(hy * D2R) * 0.05 : E0[0], c = H.at ?? [o.x + (ex * Math.cos(r) - E0[1] * Math.sin(r)) * k, o.y + (ex * Math.sin(r) + E0[1] * Math.cos(r)) * k], ang = H.ang ?? (o.roll ?? 0) + (near > 0.5 ? Math.sign(hy) * -20 : g * -9) + sw;
    if (Math.abs(near) > 0.5) {   // seen from the side: the back of the hand lies over the phone
      const a = (ang - 90) * D2R, aim = unit([Math.cos(a) * 1, -Math.sin(a), 0.05]), zh = zz + (near > 0 ? 0.62 : -0.62) * z, p = W3([c[0] - Math.cos(a) * 0.06 * k, c[1] - Math.sin(a) * 0.02 * k + 0.05 * k], zh), q = within(st, Q, { p, aim, palm: [0, 0, near > 0 ? -1 : 1], pose: "cover", swing: 40, pole: [0.25, -0.8, 0.6] }); reach(st, Q, q.p, q); return { layer: near > 0, at: [...c, ang, h], hidden: near < 0, out: g };
    }
    const P = phoneHand("phoneEar", c, ang, h, g < 0 ? 1 : -1, skinOf(st.P.id.startsWith("toby") ? "toby" : o.who ?? "jess"), 1, 3), w = W3(P.wrist, zz + 0.3 * z), d = (P.dir - g * -6) * D2R, aim = unit([Math.cos(d), -Math.sin(d), 0.05]), hl = st.P.handLen, q = within(st, Q, { p: add(w, mul(aim, 0.55 * hl)), aim, palm: [sd * -1, 0, 0], pose: "relax", pole: [0.5, -1, 0.3] }, 0.97); reach(st, Q, q.p, q);
    return { kind: "phoneEar", layer: "phone", at: [...c, ang, h], out: g < 0 ? 1 : -1, hidden: false };
  }
  const c = H.at ?? (H.pose === "phoneUp" ? [o.x + g * 0.98 * k, o.y - 0.1 * k] : [o.x + g * 0.28 * k, o.y + 1.35 * k]), ang = (H.ang ?? (H.pose === "phoneUp" ? g * 5 : g * -5)) + sw; st.pose = { ...st.pose }; hang(st, Q, {}); void K; void Y;
  return { kind: H.pose, layer: "own", at: [...c, ang, h], out: g, hidden: false };
}
// the arm of a phone that comes toward us: drawn here, its forearm grows with the hand
function ownArm(u, S, at) {
  const { o, st } = u, k = o.k, ph = u.phone[S], [cx, cy, ang, h] = ph.at, g = ph.out, big = Math.max(1, h / (0.62 * k)), lw = Math.max(3.5, 0.015 * lerp(k, h / 0.62, 0.4)), P = phoneHand(ph.kind, [cx, cy], ang, h, g, skinOf(u.who), u.lx, lw), s = at["shoulder" + S], w = P.wrist, p = st.P.prop, ua = p.ua * k / u.z * 1, fa = p.fa * k / u.z * lerp(1, big, 0.55);
  let el = [lerp(s[0] + g * 0.34 * k, w[0] + g * 0.1 * k, 0.45), Math.max(s[1] + 0.62 * k, w[1] + 0.62 * fa)]; { const d = Math.hypot(el[0] - s[0], el[1] - s[1]), m = Math.min(d, ua * 1.02); el = [s[0] + (el[0] - s[0]) / d * m, s[1] + (el[1] - s[1]) / d * m]; const e = Math.hypot(el[0] - w[0], el[1] - w[1]); if (e > fa * 1.12) el = [w[0] + (el[0] - w[0]) / e * fa * 1.12, w[1] + (el[1] - w[1]) / e * fa * 1.12]; }
  const A = st.P.arm, d = [el[0] - w[0], el[1] - w[1]], l = Math.hypot(...d) || 1, cuff = [w[0] + d[0] / l * 0.02 * h, w[1] + d[1] / l * 0.02 * h], wd = A.widths, bw = 0.175 * h / k, ks = k, sl = sleeve({ from: s, to: cuff, elbow: el, k: ks, widths: [wd[0] / u.z, wd[1] / u.z, lerp(wd[2] / u.z, bw * 1.25, 0.6), Math.max(wd[3] / u.z, bw)], cloth: A.cloth(st), root: [-g * 0.13 * k, -0.02 * k], face: 0, inside: (q) => A.inside({ ...q, S: u.mine(S), st, k: ks }), lt: u.lx, cuff: 0, lw });
  const own = `${u.who}.${u.mine(S)}`; logArm({ owner: own, shoulder: s, elbow: el, wrist: w, headH: k, headW: 0.8 * k, handLen: 0.8 * h, sleeveW: 2 * wd[0] * k, cuff, glove: cuff, fore: 0.8, holding: true, edge: true }); logHand({ owner: own, wrist: w, tip: [cx + g * 0.2 * h, cy], grip: [cx, cy + 0.2 * h], pose: "grip", headH: k, big: true });
  at["elbow" + S] = el; at["wrist" + S] = w; at["hand" + S] = [cx, cy + 0.2 * h]; return { front: P.palm + sl.svg, hands: P.fingers };
}
function points(u, cam, head) {
  const { st, mine } = u, J = solved(st).J, px = (p) => cam.px(p).slice(0, 2), at = { ...head, chest: px(J.chest) }, miss = {}, hl = st.P.handLen; if (st.collar) at.collar = st.collar;
  for (const S of ["L", "R"]) { const Q = mine(S), h = st.hands[Q], g = gripOf(h.pose, h), w = J["wrist" + Q], grip = sub(add(w, mul(h.aim, g[0] * hl)), mul(h.thumb, g[1] * hl)); at["hand" + S] = px(grip); for (const [n, j] of [["shoulder", "shoulder"], ["elbow", "elbow"], ["wrist", "wrist"], ["hip", "hip"], ["knee", "knee"], ["foot", "ball"]]) at[n + S] = px(J[j + Q]); at["aim" + S] = (() => { const d = cam.dir(h.aim); return Math.atan2(d[1], d[0]) / D2R; })(); if (st.wanted?.[Q]) { const a = px(st.wanted[Q]), b = at["hand" + S]; miss[S] = R1(Math.hypot(a[0] - b[0], a[1] - b[1])); } }
  return { at, miss };
}
const armsOnly = (P) => ({ ...P, draw(st, cam) { const r = P.draw(st, cam); return { ...r, lower: "", torso: "", headBack: "", hairMid: "", headFront: "" }; } });
const finish = (o, u) => (s) => slim(o.rim ? rimmed(s, o.rim, 0.02 * o.k * u.lx) : s);
// the arms that lie over things, and the hands with a phone. sts = everybody of the scene; whose = the person
function overArms(u, cam, at, fin) {
  const { st } = u, no = { ...st.P, head: () => ({ back: "", front: "", at: {} }) }; let front = "", hands = ""; const arm1 = (Q, P) => fin(scene([{ ...st, P: armsOnly(P), hide: { L: Q !== "L", R: Q !== "R" } }], [], cam).svg);
  for (const S of ["L", "R"]) { const Q = u.mine(S), v = u.over[Q]; if (v === true) hands += arm1(Q, no); else if (v === "own") { const r = ownArm(u, S, at); front += fin(r.front); hands += r.hands; } else if (v === "phone") { const ph = u.phone[S], P = phoneHand("phoneEar", ph.at.slice(0, 2), ph.at[2], ph.at[3], ph.out, skinOf(u.who), u.lx, Math.max(3, 0.0145 * u.o.k)); front += arm1(Q, { ...no, handLen: 0.02 }) + P.palm; hands += P.fingers; at["hand" + S] = ph.at.slice(0, 2); }
    if (u.phone[S]) { at.phone = u.phone[S].at; at.phoneHidden = u.phone[S].hidden; at.flip = u.phone[S].out < 0; } }
  return { front, hands };
}
// the policeman's winter cap, held by its peak (give that hand a target and cap: true)
function policeCap([x, y], k, g) { const T = ([a, b]) => [x + g * a * k, y + b * k], w = 0.024 * k; return formD(curve([[-0.12, -0.06], [0.1, -0.16], [0.5, -0.13], [0.62, 0.06], [0.52, 0.27], [0.22, 0.34], [0.0, 0.24]].map(T)), mix(M.coat, M.coatL, 0.35), M.cap, w, 0.05 * k, -0.05 * k, brush([[0.03, 0.2], [0.14, 0.0], [0.11, -0.12]].map(T), [0.1, 1, 0.1].map((v) => v * 0.06 * k), mix(M.coatS, INK, 0.5)) + brush([[0.25, -0.09], [0.42, -0.07], [0.53, 0.04]].map(T), [0.1, 1, 0.1].map((v) => v * 0.03 * k), M.coatL)) + formD(curve([[0.04, -0.13], [-0.12, -0.14], [-0.24, 0.02], [-0.16, 0.22], [0.02, 0.26], [0.0, 0.05]].map(T)), mix(M.coatS, INK, 0.3), INK, w, 0.02 * k, -0.02 * k); }
export function person(who, o = {}) {
  return lit(o.light, () => {
    const u = setUp(who, { ...o, who }, o.k), { st } = u, cam = camera({ x: 0, y: u.Y, k: o.k, tilt: TILT, lt: u.lx }); let head = {}; const draw = st.P.head; st.P.head = (a, b) => { const h = draw(a, b); head = h.at ?? {}; return h; };
    const fin = finish(o, u); st.hide = { L: !!u.over.L, R: !!u.over.R }; let front = fin(scene([st], [], cam).svg); const { at, miss } = points(u, cam, head), x = overArms(u, cam, at, fin); for (const S of ["L", "R"]) if (o.hands?.[S]?.cap) front += policeCap(at["hand" + S], o.k, S === "L" ? -1 : 1);
    front = once(front + x.front); const hands = once(x.hands); return { back: "", front, hands, svg: front + hands, at, miss };
  });
}
function gather(L) {   // people set up in one world
  const K = L[0].k, name = (o, i) => (L.findIndex((q) => q.who === o.who) === i ? o.who : o.who + i), Y = Math.max(...L.map((o, i) => setUp(o.who, { ...o, hands: undefined }, K, name(o, i)).Y)), us = L.map((o, i) => setUp(o.who, o, K, name(o, i), Y)), cam = camera({ x: 0, y: Y, k: K, tilt: TILT, lt: us[0].lx }), heads = us.map(() => ({})); us.forEach((u, i) => { const d = u.st.P.head; u.st.P.head = (a, b) => { const h = d(a, b); heads[i] = h.at ?? {}; return h; }; });
  return { us, cam, heads, fin: finish(L[0], us[0]) };
}
function together(L) {   // one scene, sorted by depth
  const { us, cam, heads, fin } = gather(L); us.forEach((u) => { u.st.hide = { L: ["own", "phone"].includes(u.over.L), R: ["own", "phone"].includes(u.over.R) }; });
  let front = fin(scene(us.map((u) => u.st), [], cam).svg), hands = ""; const people = us.map((u, i) => points(u, cam, heads[i])); us.forEach((u, i) => { for (const Q of ["L", "R"]) if (u.over[Q] === true) u.over[Q] = false; const x = overArms(u, cam, people[i].at, fin); front += x.front; hands += x.hands; });
  front = once(front); hands = once(hands); return { back: "", front, hands, svg: front + hands, at: people[0].at, miss: people[0].miss, people };
}
// two people who hold each other: the pile is written down by hand, so every arm stays one whole arm. order(part) -> svg; part.body / head / arm(i, S) / fore(i, S) = the same arm again, only from the elbow on
function pile(L, extra, order) {
  const { us, cam, heads, fin } = gather(L); extra(us, cam); const lay = us.map((u) => layersOf(u.st, cam)), get = (i, re) => fin(lay[i].filter((l) => re.test(l.id)).map((l) => l.svg).join("")), people = us.map((u, i) => points(u, cam, heads[i])), K = us[0].K, seen = {};
  const no = (u) => ({ ...u.st.P, head: () => ({ back: "", front: "", at: {} }) }), whole = (i, S) => { const u = us[i], Q = u.mine(S), id = `${i}${S}`; if (seen[id]) return `<use href="#${seen[id]}"/>`; const n = (seen[id] = uid("w")); return `<g id="${n}">${fin(scene([{ ...u.st, P: armsOnly(no(u)), hide: { L: Q !== "L", R: Q !== "R" } }], [], cam).svg)}</g>`; };
  const fore = (i, S) => { const a = people[i].at, e = a["elbow" + S], w = a["wrist" + S], h = a["hand" + S], R = 0.3 * K, id = uid("w"), d = Math.hypot(w[0] - e[0], w[1] - e[1]) || 1, n = [-(w[1] - e[1]) / d * R, (w[0] - e[0]) / d * R], x = [w[0] + (w[0] - e[0]) / d * 0.02 * K, w[1] + (w[1] - e[1]) / d * 0.02 * K], p = (q) => `${R1(q[0])} ${R1(q[1])}`, c = (q, r) => `M${R1(q[0] - r)} ${R1(q[1])}a${R1(r)} ${R1(r)} 0 1 1 ${R1(2 * r)} 0a${R1(r)} ${R1(r)} 0 1 1 ${R1(-2 * r)} 0z`; return `<clipPath id="${id}"><path d="M${p([e[0] + n[0], e[1] + n[1]])}L${p([x[0] + n[0], x[1] + n[1]])}L${p([x[0] - n[0], x[1] - n[1]])}L${p([e[0] - n[0], e[1] - n[1]])}Z"/><path d="${c(e, 0.27 * K)}"/><path d="${c(h, 0.5 * K)}"/></clipPath><g clip-path="url(#${id})">${whole(i, S)}</g>`; };
  let front = order({ body: (i) => get(i, /\.(lower|torso)$/), legs: (i) => get(i, /\.lower$/), torso: (i) => get(i, /\.torso$/), head: (i) => get(i, /\.(hairBack|hairMid|head)$/), arm: whole, fore, us }), hands = "";
  us.forEach((u, i) => { for (const S of ["L", "R"]) { const Q = u.mine(S); if (u.over[Q] === true || u.over[Q] === "own" || u.over[Q] === "phone") { const keep = { ...u.over }; u.over = { [Q]: keep[Q] }; const x = overArms(u, cam, people[i].at, fin); front += x.front; hands += x.hands; u.over = keep; } } });
  front = once(front); hands = once(hands); return { back: "", front, hands, svg: front + hands, at: people[0].at, miss: people[0].miss, people };
}
export const group = (L) => lit(L[0].light, () => { const r = together(L); return { ...r, front: r.svg, hands: "" }; });
export function shadowMan(who, o = {}) {
  const p = person(who, { ...o, light: undefined, rim: null }), c = o.col ?? mix(M.wallD, INK, 0.45);
  return `<g opacity="${o.a ?? 0.62}">${p.svg.replace(/<path [^>]*opacity="[^"]*"[^>]*\/>/g, "").replace(/<ellipse[^>]*\/>/g, "").replace(/(fill|stroke)="#[0-9a-fA-F]{3,6}"/g, `$1="${c}"`)}</g>`;
}

// ---------- Toby on her arm. All yaws for "he is on the left of her on the screen"; on the right they are mirrored
const CARRY = {   //  she     head  he     his head down / up      depth hh  her lean
  front: { yaw: 0, head: 0, body: 168, down: 126, up: 172, z: 0.5, lean: 3 }, side: { yaw: 52, head: 74, body: 188, down: 122, up: 190, z: 0.42, lean: 2 }, door: { yaw: 0, head: 0, body: 172, down: 126, up: 176, z: 0.5, lean: 3 },
  behind: { yaw: 172, head: 158, body: -6, down: 60, up: 8, z: -0.52, lean: 0 }, squeeze: { yaw: 40, head: 62, body: 190, down: 124, up: 188, z: 0.46, lean: -3 },
};
const outOf = (st, c, dir, gap = 0.1) => { const n = unit(dir); let q = 0; while (q < 1.6 && inLower(st, add(c, mul(n, q))) > 0) q += 0.03; return { p: add(c, mul(n, q + gap)), n }; };
export function carry(o = {}) {
  const view = o.view ?? "front", V = CARRY[view]; if (!V) throw new Error(`carry: no view "${view}" (have ${Object.keys(CARRY).join(", ")})`); const J0 = o.jess, B0 = { ...o.toby }, t = o.t ?? J0.t ?? 0, g = B0.x <= J0.x ? 1 : -1, m = (v) => wrap(g * v), u = sm(0, 1, B0.u ?? (B0.head === "up" ? 1 : 0)), z = B0.k / J0.k, turn = (a, b) => wrap(a + wrap(b - a) * u);
  const bob = J0.pose && J0.pose !== "stand" ? Math.sin(TAU * 2 * (J0.step ?? 0)) : 0, side = g > 0 ? "L" : "R", free = g > 0 ? "R" : "L";   // Toby's screen side, her free screen side
  if (view !== "behind") { const q = 1 - u; B0.x = lerp(B0.x, J0.x - g * Math.max(g * (J0.x - B0.x), 0.55 * J0.k), q); B0.y = lerp(B0.y, Math.max(B0.y, J0.y + 0.4 * J0.k), q); }   // pressed into her neck he never hides her eyes
  const jess = { who: "jess", yaw: m(V.yaw), headYaw: J0.headYaw ?? m(J0.yaw === undefined ? V.head : wrap(g * J0.yaw)), lean: g * V.lean, ...J0, t, light: o.light ?? J0.light, rim: o.rim ?? J0.rim, z: 0, hands: { [side]: { free: true }, [free]: J0.hands?.[free] } };
  const toby = { who: "toby", yaw: m(V.body), roll: g * lerp(17, -3, u), pitch: lerp(6, -2, u), look: [0, 0], ...B0, headYaw: B0.headYaw ?? turn(m(V.down), m(V.up)), x: B0.x + g * lerp(0.05, -0.03, u) * B0.k, y: B0.y + lerp(0.05, -0.09, u) * B0.k + 0.012 * bob * B0.k, pose: "wrap", t, z: V.z, light: o.light ?? J0.light, rim: o.rim ?? J0.rim, lean: B0.lean ?? 0, hands: { L: { free: true }, R: { free: true } }, blink: B0.blink };
  return lit(o.light ?? J0.light, () => pile([jess, toby], ([a, b]) => {
    const A = a.st, B = b.st, pa = A.P.prop, F = (st, v) => mv(Ry(st.yaw), v), U = a.mine(side), us = U === "L" ? 1 : -1, J = solved(B).J, back = V.z < 0;
    // her arm under his seat: the forearm lies across below him, the hand comes out on the far side of him
    const c = add(J.pelvis, [0, -0.2 * z, 0]), out = F(A, [0, 0, 1]), seat = outOf(B, c, out, 0.1 * z), way = back ? [g * 1, 0, 0] : [g * 1, 0, 0]; const p = add(add(seat.p, [g * -0.02, -0.06 * z, 0]), mul(way, 0.12)), r = within(A, U, { p, aim: unit([way[0], 0.12, back ? -0.2 : 0.25]), palm: [0, 1, back ? 0.4 : -0.4], pose: "chest", pole: [1, -0.5, back ? 0.2 : -0.25] }); reach(A, U, r.p, r);
    // his arms round her neck: over both shoulders, the hands meet behind it
    for (const S of ["L", "R"]) { const sd = S === "L" ? 1 : -1, s2 = surf(A, pa.shoulder + 0.2, -sd * 128, 0.14), q = within(B, S, { p: add(s2.p, [0, 0.03 * sd, 0]), aim: unit(F(B, [-sd * 0.75, -0.12, 0.6])), palm: mul(s2.n, -1), pose: "chest", pole: [0.95, 0.25, 0] }, 0.99); reach(B, S, q.p, q); }
    void us;
  }, ({ body, head, arm, fore, us }) => { const rest = us[0].over[us[0].mine(free)] === undefined || us[0].over[us[0].mine(free)] === false ? arm(0, free) : "", hold = arm(0, side); if (view === "behind") return hold + body(1) + head(1) + body(0) + rest + arm(1, side) + arm(1, free) + head(0); return body(0) + rest + hold + arm(1, side) + arm(1, free) + head(0) + body(1) + head(1) + fore(0, side); }));
}
// ---------- Toby on her lap, his head against her chest
export function lap(o = {}) {
  const J0 = o.jess, B0 = o.toby, t = o.t ?? J0.t ?? 0, g = B0.x <= J0.x ? 1 : -1, z = B0.k / J0.k, side = g > 0 ? "L" : "R", free = g > 0 ? "R" : "L", br = Math.sin(t * 1.85 + 1);
  const jess = { who: "jess", yaw: 0, pose: "sitChair", ...J0, t, light: o.light ?? J0.light, rim: o.rim ?? J0.rim, z: 0, hands: { [side]: { free: true }, [free]: J0.hands?.[free] ?? { free: true } } }, own = !!J0.hands?.[free];
  const toby = { who: "toby", yaw: g * 34, headYaw: g * 16, roll: g * 13, pitch: 4, lean: g * 9, short: 1, ...B0, y: B0.y - 0.008 * br * B0.k, pose: "onLap", t, z: 0.62, light: o.light ?? J0.light, rim: o.rim ?? J0.rim, hands: { L: { free: true }, R: { free: true }, ...(B0.hands ?? {}) } };
  return lit(o.light ?? J0.light, () => pile([jess, toby], ([a, b]) => {
    const A = a.st, B = b.st, U = a.mine(side), W = a.mine(free), J = solved(B).J, pb = B.P.prop, F = (st, v) => mv(Ry(st.yaw), v);
    const s1 = surf(B, lerp(pb.hip, pb.shoulder, 0.42), (g > 0 ? -1 : 1) * 62, 0.11 * z), r = within(A, U, { p: s1.p, aim: unit([g * 0.8, -0.35, 0.45]), palm: mul(s1.n, -1), pose: "chest", pole: [1, -0.4, 0.3] }); reach(A, U, r.p, r);   // round his back, the hand on his arm
    if (!own) { const s2 = surf(B, lerp(pb.hip, pb.shoulder, 0.12), (g > 0 ? 1 : -1) * 34, 0.11 * z), q = within(A, W, { p: s2.p, aim: unit([-g * 0.9, -0.1, 0.35]), palm: mul(s2.n, -1), pose: "chest", pole: [0.8, -0.6, 0.35] }); reach(A, W, q.p, q); }
    for (const S of ["L", "R"]) { if (toby.hands[S]?.at) continue; const Q = b.mine(S), sd = Q === "L" ? 1 : -1, w = add(J.pelvis, F(B, [sd * 0.13 * z, 0.3 * z, 0.52 * z])), q = within(B, Q, { p: w, aim: unit(F(B, [-sd * 0.7, -0.35, 0.5])), palm: F(B, [0, -0.6, -0.8]), pose: "rest", pole: [0.7, -0.7, 0.1] }); reach(B, Q, q.p, q); }
  }, ({ body, head, arm, fore, us }) => { const w = us[0].over[us[0].mine(free)], q = !w ? arm(0, free) : "", low = J0.hands?.[free] && !w; return body(0) + arm(0, side) + (low ? q : "") + head(0) + body(1) + fore(0, side) + (low ? "" : q) + arm(1, "L") + arm(1, "R") + head(1); }));
}
