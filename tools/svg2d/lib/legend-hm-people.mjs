// Hide your teeth: THE FIVE PEOPLE for the shot writer. You name the head's place on the screen (HP.VIEWS) and what they do; body, arms, clothes, breath and blinks follow. K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as PP from "./legend-hm-people.mjs";      per frame first: HM.resetIds(); PP.resetIds(); HM.mood(..)
//   const p = PP.person("young" | "old" | "rosa" | "rosaOld" | "girl", o) -> { back, front, hands, svg, at, miss }      DRAW: p.back, p.front, things, p.hands (= the arms you placed with hands.at); svg = all three
//   o.x, o.y, o.k   HEAD CENTRE on the screen and px per head: [x, y, k] = HP.VIEWS.WELL.people.rosa
//   o.yaw           body, deg: 0 faces us, + = faces screen right, 90 profile, 180 from behind.      o.headYaw: the HEAD's own screen yaw (not added), default = yaw; within 75 of the body
//   o.pitch (+ looks down)  o.roll (+ clockwise)      o.lean deg sideways, + = toward screen right      o.bow deg forward      o.shake 0..1 trembles / sobs (dying, 18, 29)      o.laughing 0..1 shoulders
//   o.expr o.shut o.smile o.spark o.look o.talk o.blink o.tear o.sweat o.beads o.burn o.ember o.soot o.dust o.wind o.dark: see folklore/cast/hm-heads.mjs
//   o.pose          "stand" | "walk" | "run" (o.step = phase, 1 = two steps) | "sit" | "chairSleep" | "halfOut" | "kneel" | "kneelSit" | "hang" (20B) | "monsterPlay" (8, o.step = stamps)      o.legs: false = none
//                   "lieDown" (3, 28: face down, body to the right, head on its cheek; o.fist 0..1, o.cover "both") | "liftHead" (7, 30: from behind-side; o.lift 0..1) | "liftFront" (31A: from the front, on the elbows)
//   o.wear          old "night" | "day"      rosaOld "shawl" | "black"      girl "night" | "check"      o.jacket: young default true, rosa default false (true = HIS jacket, 22)
//   o.gesture 0..1  ROSA'S GESTURE, always her left hand, the back of the fingers first: 0 down, .5 half way, 1 covers the mouth. Young and old the same.      o.cover: "both" = both hands on the mouth (girl, 28 upright)
//   o.hands         { L: {..}, R: {..} }  L / R = SCREEN left / right.  { at: [x, y] the grip, z: hh toward us (default .75), pose: "relax" | "grip" | "flat" | "push" | "point" | "fist" | "rest", aim: [dx, dy, dz] way of the fingers on the screen,
//                   palm: "down" | "up" | "us" | "away" | [x, y, z], swing: elbow, 0 hangs .. 90 out, pole: [x, y, z] screen way of the elbow, over: false = sorted by depth into `front` }
//                   A hand without at hangs, or lies in the lap (sit, kneelSit, chairSleep). An arm too short stops softly: miss.L / miss.R = px it lacks (> 12 = move the target or the person)
//   o.light { from: [x, y], col, a 0..1 } side and colour of the light      o.rim colour = hard light edge, o.rimSide 1 | -1 (default: away from the light)      o.idle 0..1 breath, blinks, weight (1)      o.t seconds, o.seed
//   at (screen px)  crown chin mouth mouthL mouthR eyeL eyeR nose neckTop spark sweat ribbon | chest shoulderL R elbowL R handL R wristL R hipL R kneeL R footL R (SCREEN side)
//   PP.group([{ who, ...o }, ...]) -> { front, svg, people: [{ at, miss }] }      people who touch: one scene, arms sorted by real depth; give each o.z (hh toward us) and the hands real z
//   PP.coverMouth({ from: "old", on: "girl", a: {.. from's o}, b: {.. on's o}, close 0..1, hold 0..1 (the other hand comes to the wrist), t }) -> { svg, back, front, at }      frame 0 and 13: defaults = HP.VIEWS.BED (old, girl) | HUSH (rosa, young)
//   PP.shadowOf(who, o + { col, a }) -> svg   the same call as a flat dark silhouette
//   PP.bigHand(...), PP.sleeveBig(...)   the big simple hand and its sleeve, for legend-hm-people-near.mjs
//   Weight a person 45 to 90 KB. Good starting poses: legend-hm-people-proof.mjs.
// ===================================================================
import * as HM from "./legend-hm-look.mjs";
import * as HP from "./legend-hm-plan.mjs";
import { camera, scene, solved, reach, within, resetIds as figIds } from "./folklore/base/figure.mjs";
import { standing, hang, footAt } from "./folklore/base/stand.mjs";
import "./folklore/base/moves.mjs";   // first, or the base imports itself in a circle
import { walkPose } from "./folklore/base/moves-ground.mjs";
import { gripOf, arm as sleeveArm } from "./folklore/base/limbs.mjs";
import { logArm, logHand, logLeg } from "./limbs.mjs";
import { MAKE } from "./folklore/base/people/hide-teeth.mjs";
import { blinkAt, curve, cv, brush, brushD, fillP, form, HEADS, faceAt } from "./folklore/cast/hm-heads.mjs";
import { add, sub, mul, unit, mv, Ry } from "./kit/skeleton.mjs";
const { M, E, INK, lerp, clamp, mix, uid } = HM, D2R = Math.PI / 180, TAU = Math.PI * 2, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
export const resetIds = figIds;
const TILT = 0.12, SEED = { young: 1, old: 4, rosa: 7, rosaOld: 9, girl: 12 }, SKIN = { young: "skinY", old: "skinO", rosa: "skinR", rosaOld: "skinO", girl: "skinG" };
const PALM = { down: [0, -1, 0.1], up: [0, 1, 0.1], us: [0, 0, 1], away: [0, 0, -1] }, POSE = { relax: "relax", grip: "grip", flat: "palm", push: "palm", point: "pointUp", fist: "fist", rest: "rest", hold: "hold", cover: "cover" };
const LIT = ["skinY", "skinYL", "skinR", "skinRL", "skinG", "skinGL", "skinO", "skinOL", "shirt", "shirtL", "nshirt", "jack", "jackL", "dress", "dressL", "dotw", "yel", "yelL", "check", "checkL", "shawl", "shawlL", "black", "blackL", "trous", "belt", "silver", "silverL", "hairL"];
const tone = (list, c, a) => { const old = {}, h = (q) => [1, 3, 5].map((i) => parseInt(q.slice(i, i + 2), 16)), c2 = h(c); for (const q of list) { old[q] = M[q]; M[q] = "#" + h(M[q]).map((v, i) => Math.round(255 - (255 - v) * (255 - c2[i] * a) / 255).toString(16).padStart(2, "0")).join(""); } return old; };
function lit(L, fn) { if (!L?.col || !(L.a > 0)) return fn(); const old = tone(LIT, L.col, clamp(L.a) * 0.42); try { return fn(); } finally { Object.assign(M, old); } }   // the lit tones take the colour of the lamp, the shadows keep the colour of the room
const PEOPLEKEYS = ["skinY", "skinYS", "skinYL", "skinR", "skinRS", "skinRL", "skinG", "skinGS", "skinGL", "skinO", "skinOS", "skinOL", "shirt", "shirtS", "shirtL", "nshirt", "nshirtS", "jack", "jackS", "jackL", "trous", "trousS", "belt", "brace", "dress", "dressS", "dressL", "dotw", "shawl", "shawlS", "shawlL", "black", "blackS", "blackL", "yel", "yelS", "yelL", "check", "checkS", "checkL"];
function darkened(d, fn) { if (!(d > 0)) return fn(); const old = {}; for (const q of PEOPLEKEYS) { old[q] = M[q]; M[q] = mix(M[q], INK, 0.82 * d); } try { return fn(); } finally { Object.assign(M, old); } }
const rimmed = (svg, col, d, X = null) => svg.replace(/<use href="#([^"]+)" fill="([^"]+)"\/>(?=(?:<clipPath id="\1c"><use href="#\1"\/><\/clipPath>)?<g clip-path="url\(#\1c\)">)/g, (m, id, t) => (/^mb/.test(id) ? `<use href="#${id}" fill="${col}"/><g clip-path="url(#${id}c)">${X === null ? "" : `<rect x="${R1(d < 0 ? X - 3000 : X)}" y="-1000" width="3000" height="5000" fill="${t}"/>`}<use href="#${id}" x="${R1(d)}" y="${R1(Math.abs(d) * 0.35)}" fill="${t}"/></g>` : m)).replace(/(<g clip-path="url\(#(mbh[^"]+)c\)">)(?=<use href="#\2")/g, "$1");

// the base writes every body twice (clip + form) and every hull in absolute numbers: written once and in short steps the same picture weighs a third
const thinOut = (P) => { const keep = new Uint8Array(P.length), go = [[0, P.length - 1]]; keep[0] = keep[P.length - 1] = 1; while (go.length) { const [a, b] = go.pop(), dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], l = Math.hypot(dx, dy); let w = 0, n = -1; for (let i = a + 1; i < b; i++) { const ex = P[i][0] - P[a][0], ey = P[i][1] - P[a][1], d = l > 0.5 ? Math.abs(ex * dy - ey * dx) / l : Math.hypot(ex, ey); if (d > w) { w = d; n = i; } } if (w > 3) { keep[n] = 1; go.push([a, n], [n, b]); } } return P.filter((_, i) => keep[i]); };
const short = (d) => { let cx = 0, cy = 0, o = "", first = true; for (const part of d.slice(1).split("Z")) { if (!part) continue; const P = thinOut(part.replace(/^M/, "").split("L").map((q) => q.split(" ").map((v) => Math.round(+v * 10)))), num = (v) => { const a = Math.abs(v), t = (a % 10 ? (a < 10 ? "." + a : (a / 10).toFixed(1)) : String(a / 10)); return (v < 0 ? "-" : "") + t; }, pair = (x, y) => { const b = num(y); return num(x) + (b[0] === "-" ? b : " " + b); }; o += (first ? "M" : "m") + pair(P[0][0] - cx, P[0][1] - cy); [cx, cy] = P[0]; first = false; const sx = cx, sy = cy; let l = "l"; for (const [x, y] of P.slice(1)) { if (x === cx && y === cy) continue; const q = pair(x - cx, y - cy); o += l === "l" ? l + q : q[0] === "-" ? q : " " + q; l = ""; cx = x; cy = y; } o += "z"; cx = sx; cy = sy; } return o; };
// curves drawn in steps of 1-3 px: smooth neighbours become one step of up to 9 px with longer handles (corners stay)
const nb = (v) => { const n = String(Math.round(v * 10) / 10).replace(/^(-?)0\./, "$1."); return n === "-0" ? "0" : n; };
export const thinCurve = (d) => d.replace(/(?:c[-\d. ,]+){6,}/g, (m) => {
  const S = m.split("c").slice(1).map((q) => (q.match(/-?(?:\d+\.?\d*|\.\d+)/g) ?? []).map(Number)); if (S.some((v) => v.length !== 6)) return m; const O = []; let p = null, pl = 0, la = 0;
  for (const v of S) { const l = Math.hypot(v[4], v[5]); if (p) { const c = (p[4] * v[4] + p[5] * v[5]) / ((Math.hypot(p[4], p[5]) * l) || 1); if (pl + l < 9 && (l < .3 || la < .3 || c > .93)) { const T = pl + l || 1, f = Math.min(6, T / (pl || T)), g = Math.min(6, T / (l || T)), e = [p[4] + v[4], p[5] + v[5]]; p = [p[0] * f, p[1] * f, e[0] - (v[4] - v[2]) * g, e[1] - (v[5] - v[3]) * g, ...e]; pl = T; la = l; continue; } O.push(p); } p = v; pl = la = l; } O.push(p);
  let ex = 0, ey = 0; return O.map((v) => { const w = v.map((n, j) => Math.round((n + (j % 2 ? ey : ex)) * 10) / 10); ex += v[4] - w[4]; ey += v[5] - w[5]; return w; }).map((v) => "c" + v.map(nb).join(" ").replace(/ -/g, "-")).join(""); });
const slim = (svg) => svg.replace(/<clipPath id="([^"]+)c">((?:<path d="[^"]*"\/>)+)<\/clipPath><defs><g id="\1">\2<\/g><\/defs>/g, (m, id, p) => `<defs><path id="${id}" d="${p.replace(/<path d="|"\/>/g, "")}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>`).replace(/ d="(M[-\d. MLZ]+Z)"/g, (m, d) => ` d="${short(d)}"`).replace(/ d="([^"]*c[^"]*)"/g, (m, d) => ` d="${thinCurve(d)}"`);
// a piece the depth sort draws a second time keeps its shape, but is defined only once: every id stays unique
const once = (svg) => { const seen = new Set(), first = (m, id) => (seen.has(id) ? "" : (seen.add(id), m)); return svg.replace(/<defs><path id="([^"]+)" d="[^"]*"\/><\/defs>/g, first).replace(/<clipPath id="([^"]+)">.*?<\/clipPath>/g, first).replace(/<path id="([^"]+)" [^>]*\/>(?!<\/defs>)/g, (m, id) => (first(m, id) ? m : `<use href="#${id}"/>`)); };

// ---------- one person set up in the world. K = px per hh of the scene's camera
const HEADKEYS = ["shut", "smile", "spark", "tear", "tears", "sweat", "beads", "burn", "ember", "soot", "dust", "wind", "dark", "rimSide", "tail", "seed", "past"];
function setUp(who, o, K, id, camY) {
  const z = o.k / K, P = MAKE[who]({ id: id ?? who, size: z, wear: o.wear, jacket: o.pose === "monsterPlay" ? false : o.jacket, dust: o.dust }), p = P.prop, t = o.t ?? 0, seed = o.seed ?? SEED[who], idle = o.idle ?? 1, yaw = o.yaw ?? 0, hy = o.headYaw ?? yaw, sh = clamp(o.shake ?? 0), la = clamp(o.laughing ?? 0), pose = o.pose ?? "stand", play = pose === "monsterPlay", lean = (o.lean ?? 0) + (pose === "halfOut" ? 12 : 0), bow = (o.bow ?? 0) + (pose === "halfOut" ? 16 : pose === "chairSleep" ? 5 : play ? 34 : pose === "run" ? 13 : 0), cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R);
  const jig = Math.sin(t * TAU * 4.6 + seed), trb = Math.sin(t * TAU * 7.3 + seed) * 0.6 + Math.sin(t * TAU * 11.9 + seed * 2) * 0.4, wt = Math.sin(t * 0.83 + seed * 2.1) * idle, side = lean * cy + wt * 0.6, fw = lean * sy + bow, br = idle * 0.03 * Math.sin(t * (pose === "halfOut" ? 4.2 : 1.85) + seed) + la * 0.055 * jig;
  const S0 = { side, pitch: fw * 0.4, bend: fw * 0.6 + la * 2.2 * (1 + Math.sin(t * TAU * 1.15 + seed)), breath: 1, breathAmp: br * z, breathSh: (br + la * 0.035 * jig + sh * 0.012 * trb) * z }; let kit;
  const flat = (x, zz = 0, yw = 8) => ({ ball: [x, 0, zz], planted: true, yaw: Math.sign(x) * yw });
  if (pose === "sit" || pose === "chairSleep" || pose === "halfOut") { const f = (g) => flat(g * p.hw * 1.4, (p.hip - p.knee) * 0.94 + 0.47 * p.foot); kit = { root: [0, p.knee + 0.3 * z, 0], feet: { L: f(1), R: f(-1) }, legPole: [0.25, 0.9, 0.6] }; }
  else if (pose === "walk" || pose === "run") { const run = pose === "run", w = walkPose(P, o.step ?? 0, { stride: o.stride ?? (run ? 1.75 : undefined) }); kit = { root: [w.root[0], w.root[1] - (run ? 0.05 * p.hip : 0), w.root[2] ?? 0], feet: w.feet, roll: w.roll, twist: w.twist * (run ? 2 : 1), c: w.c * (run ? 1.7 : 1) }; S0.pitch += w.pitch; S0.bend += w.bend; }
  else if (pose === "kneel") { const sL = p.knee - p.ankle, f = (x) => ({ ball: [x, 0.02 * z, -sL * 0.98 - 0.1 * z], planted: false, pitch: 72 }); kit = { root: [0, (p.hip - p.knee) * 0.985 + 0.14 * z, 0], feet: { L: f(p.hw * 1.2), R: f(-p.hw * 1.2) }, legPole: [0.1, -0.2, 1] }; }
  else if (pose === "kneelSit") { const f = (x) => ({ ball: [x, 0.02 * z, -0.27 * (p.knee - p.ankle)], planted: false, pitch: 80 }); kit = { root: [0, 0.42 * z + 0.06 * p.hip, 0], feet: { L: f(p.hw * 0.8), R: f(-p.hw * 0.8) }, legPole: [0.22, 0.1, 1] }; }
  else if (pose === "hang") { const sw = o.swing ?? 0, f = (g) => ({ ball: [g * p.hw * 1.1 - 0.3 * sw * z, 0.1 * z + (g > 0 ? 0.16 : 0) * z, (g > 0 ? -0.75 : -0.35) * z], planted: false, pitch: g > 0 ? 58 : 42 }); kit = { root: [0, p.hip * 0.93, 0], feet: { L: f(1), R: f(-1) }, legPole: [0.15, 0, 1], roll: -7 * sw }; S0.side += 9 * sw; S0.pitch += 5; }
  else if (play) { const ph = (o.step ?? 0) * TAU, u = (q) => Math.max(0, Math.sin(ph + q)), f = (g) => ({ ball: [g * p.hw * 1.9, 0.42 * z * u(g > 0 ? 0 : Math.PI), 0.35 * z + 0.25 * z * u(g > 0 ? 0 : Math.PI)], planted: u(g > 0 ? 0 : Math.PI) < 0.02, yaw: g * 24, pitch: 18 * u(g > 0 ? 0 : Math.PI) }); kit = { root: [0.06 * Math.sin(ph) * z, p.hip * 0.9 + 0.05 * z * Math.abs(Math.cos(ph)), 0], feet: { L: f(1), R: f(-1) }, legPole: [0.35, 0, 1], c: 0 }; }
  else kit = { root: [0.03 * wt * z, p.hip - 0.02 * z, 0], feet: { L: footAt(p, p.hw * 1.25), R: footAt(p, -p.hw * 1.25) } };
  const st = standing(P, { t, yaw, seed, pose: { ...kit, ...S0, hands: {}, head: { yaw: clamp(((hy - yaw + 540) % 360) - 180, -78, 78), tilt: clamp(((o.roll ?? 0) - lean * 0.6) * cy, -34, 34), nod: clamp((o.pitch ?? 0) * 0.5, -14, 14) - (play || pose === "run" ? 14 : 0) } } });
  st.noLegs = o.legs === false || (pose === "halfOut" && o.legs !== true); if (o.headArt) st.headArt = o.headArt; const lx = o.light?.from ? (Math.sign(o.light.from[0] - o.x) || 1) : typeof o.light === "number" ? o.light : 1, asl = pose === "chairSleep";
  st.face = { expr: o.expr ?? (asl ? "asleep" : "calm"), look: o.look ?? [0, 0], talk: o.talk ?? 0, blink: Math.max(o.blink ?? 0, idle > 0 && o.blink === undefined && !(o.smile > 0) ? blinkAt(t, seed) : 0), light: lx, rim: o.rim ?? null, yaw: hy, roll: (o.roll ?? (asl ? 20 : 0)) + (o.roll === undefined && asl ? 0 : lean * 0.35) + 0.8 * wt + la * 1.6 * jig + sh * 0.7 * trb, pitch: (o.pitch ?? (asl ? 12 : 0)) + la * 1.6 * Math.sin(t * TAU * 4.6 + seed + 1) + (asl ? 1.2 * Math.sin(t * 1.5) : 0), k: o.k, x: o.x + wt * 0.004 * o.k + sh * 0.006 * trb * o.k, y: o.y - la * 0.014 * jig * o.k, bodyYaw: yaw };
  for (const q of HEADKEYS) if (o[q] !== undefined) st.face[q] = o[q];
  // put the head where the shot wants it
  const c0 = camera({ x: 0, y: 0, k: K, tilt: TILT }), zz = o.z ?? 0; st.pos = [0, 0, zz]; st._s = null; const h = c0.px(solved(st).J.head), Y = camY ?? o.y - h[1]; st.pos = [(o.x - h[0]) / K, (Y - (o.y - h[1])) / K, zz]; st._s = null;   // feet stay near world y 0: the cloth of the base knows the floor there
  // the arms. his own side of a screen side
  const mine = (S) => ((cy >= -1e-6) === (S === "L") ? "R" : "L"), over = {}, F = (v) => mv(Ry(yaw), v), W = (x, y, zh) => [x / K, -((y - Y) / K) + zh * TILT, zh], hands = { ...(o.hands ?? {}) }, fc = { x: st.face.x, y: st.face.y, k: o.k, yaw: hy, pitch: st.face.pitch, roll: st.face.roll }, headZ = solved(st).J.head[2];
  const hidden = (Q) => { over[Q] = true; };
  for (const S of ["L", "R"]) {
    const Q = mine(S), sd = Q === "L" ? 1 : -1, H = hands[S], J = solved(st).J, shd = J["shoulder" + Q];
    // the gesture: always her LEFT hand, whichever side of the screen that is
    const g = Q === "L" ? clamp(o.gesture ?? 0) : 0, both = o.cover === "both" ? 1 : 0;
    if (!H?.at && (g > 0 || both)) {
      const m = faceAt(who, fc), fy = [Math.sin(hy * D2R), 0, Math.cos(hy * D2R)], rt = [Math.cos(hy * D2R), 0, -Math.sin(hy * D2R)], zf = headZ + 0.46 * z * Math.max(0.25, fy[2]) + 0.06 * z, end = add(W(m[0], m[1] + .06 * o.k, zf), add(mul(rt, sd * 0.05 * z), mul(fy, 0.05 * z))), l = p.ua + p.fa + P.handLen * 0.5, p0 = add(shd, F([sd * 0.2 * z, -l * 0.94, 0.12 * z])), via = add(L3(p0, end, 0.55), F([sd * 0.02 * z, -0.12 * z, 0.55 * z])), u = both ? 1 : g, q = L3(L3(p0, via, u), L3(via, end, u), u), a0 = F([sd * 0.02, -1, 0.12]), a1 = unit(add(add(mul(rt, -sd * 0.86), [0, both ? 0.3 : 0.32, 0]), mul(fy, 0.12))), aim = unit(L3(a0, a1, sm(0.05, 0.9, u))), pal = unit(L3(F([-sd, 0, -0.2]), mul(fy, 1), sm(0.2, 0.95, u))), r = within(st, Q, { p: q, aim, palm: pal, pose: "relax", to: "cover", u: sm(0.3, 1, u), swing: 22, side: undefined }); reach(st, Q, r.p, r); hidden(Q); continue;
    }
    if (!H?.at) {
      if (pose === "sit" || pose === "chairSleep" || pose === "kneelSit" || pose === "halfOut") { const k0 = J["knee" + Q], h0 = J["hip" + Q], r = within(st, Q, { p: add(L3(h0, k0, pose === "kneelSit" ? 0.62 : 0.68), add([0, 0.27 * z, 0], F([-sd * 0.05 * z, 0, 0.04 * z]))), aim: F([-sd * 0.5, -0.12, 0.85]), palm: [0, -1, 0.1], pose: "rest", swing: 28 }); reach(st, Q, r.p, r); }
      else if (play) { const ph = (o.step ?? 0) * TAU + (sd > 0 ? Math.PI : 0), up = Math.max(0, Math.sin(ph)), r = within(st, Q, { p: add(shd, F([sd * 0.18 * z, (-1.45 + 0.7 * up) * z * (p.ua + p.fa) / 2.1, (0.75 + 0.3 * up) * z])), aim: F([0, -1, 0.25]), palm: F([0, 0, -1]), pose: "fist", swing: 40 }); reach(st, Q, r.p, r); }
      else { const c = (kit.c ?? 0) * sd, run = pose === "run"; if (run) { const r = within(st, Q, { p: add(shd, F([sd * 0.22 * z, (-0.72 - 0.2 * Math.abs(c)) * (p.ua + p.fa) * 0.62, (0.2 + 0.62 * c) * z])), aim: F([-sd * 0.2, 0.25 + 0.3 * c, 0.9]), palm: F([-sd, 0, 0]), pose: "fist", pole: [0.5, -0.4, -1] }); reach(st, Q, r.p, r); } else hang(st, Q, { fwd: (0.08 + 0.46 * c) * z, bend: 0.5 + Math.abs(c) * 0.4 }); }
      continue;
    }
    const zh = zz + (H.z ?? 0.75) * z, pt = W(H.at[0], H.at[1], zh), ps = POSE[H.pose ?? "relax"] ?? H.pose, v = sub(pt, shd), a = H.aim ? unit([H.aim[0], -H.aim[1], H.aim[2] ?? 0.12]) : unit(add(unit(v), [0, -0.05, 0.1])), r0 = { p: pt, aim: a, pose: ps, to: H.to, u: H.u, swing: H.swing ?? 32, ...(H.palm ? { palm: unit(Array.isArray(H.palm) ? H.palm : PALM[H.palm]) } : {}), ...(H.side ? { side: H.side } : {}) };
    if (H.pole) { const w = mv(Ry(-yaw), [H.pole[0], -H.pole[1], H.pole[2] ?? 0]); r0.pole = [w[0] * sd, w[1], w[2]]; }
    const r = within(st, Q, r0); reach(st, Q, r.p, r); if (H.art !== undefined) st.hands[Q].art = H.art; st.wanted = { ...(st.wanted ?? {}), [Q]: pt }; over[Q] = H.over !== false;
  }
  return { who, o, st, mine, over, z, lx, Y };
}
function points(u, cam, head) {
  const { st, mine } = u, J = solved(st).J, px = (p) => cam.px(p).slice(0, 2), at = { ...head, chest: px(J.chest) }, miss = {}, hl = st.P.handLen;
  for (const S of ["L", "R"]) { const Q = mine(S), h = st.hands[Q], g = gripOf(h.pose, h), w = J["wrist" + Q], grip = sub(add(w, mul(h.aim, g[0] * hl)), mul(h.thumb, g[1] * hl)); at["hand" + S] = px(grip); for (const [n, j] of [["shoulder", "shoulder"], ["elbow", "elbow"], ["wrist", "wrist"], ["hip", "hip"], ["knee", "knee"], ["foot", "ball"]]) at[n + S] = px(J[j + Q]); if (st.wanted?.[Q]) { const a = px(st.wanted[Q]), b = at["hand" + S]; miss[S] = R1(Math.hypot(a[0] - b[0], a[1] - b[1])); } }
  return { at, miss };
}
const armsOnly = (P) => ({ ...P, draw(st, cam) { const r = P.draw(st, cam); return { ...r, lower: "", torso: "", headBack: "", hairMid: "", headFront: "" }; } });
export function person(who, o = {}) {
  if (!MAKE[who]) throw new Error(`hm-people: nobody called "${who}" (have ${Object.keys(MAKE).join(", ")})`);
  if (GROUND[o.pose]) return lit(o.light, () => darkened(o.dark, () => GROUND[o.pose](who, { t: 0, ...o })));
  return lit(o.light, () => darkened(o.dark, () => {
    const u = setUp(who, o, o.k), { st } = u, cam = camera({ x: 0, y: u.Y, k: o.k, tilt: TILT, lt: u.lx }); let head = {}; const draw = st.P.head; st.P.head = (a, b) => { const h = draw(a, b); head = h.at ?? {}; return h; };
    const rs = o.rimSide ?? -u.lx, fin = (s) => slim(o.rim ? rimmed(s, o.rim, -0.02 * o.k * rs, o.x + rs * .3 * o.k) : s); st.hide = { L: !!u.over.L, R: !!u.over.R }; let front = fin(scene([st], [], cam).svg), hands = ""; const { at, miss } = points(u, cam, head);
    if (u.over.L || u.over.R) { const s2 = { ...st, P: armsOnly({ ...st.P, head: () => ({ back: "", front: "", at: {} }) }), hide: { L: !u.over.L, R: !u.over.R } }; hands = fin(scene([s2], [], cam).svg); }
    if ((o.ember ?? 0) > .02 && (o.gesture ?? 0) > .8 && at.mouth) hands += slits(o, at, sm(.8, 1, o.gesture) * o.ember);
    if (o.pose === "monsterPlay") front += hood(o, u, at);
    front = once(front); hands = once(hands); return { back: "", front, hands, svg: front + hands, at, miss };
  }));
}
// 26: the embers shine out between her fingers: two thin hard slits of light on the edge of the hand
function slits(o, at, a) { const k = o.k, [x, y] = at.mouth, s = Math.cos((o.headYaw ?? o.yaw ?? 0) * D2R) >= 0 ? 1 : -1, P = [[[-.19, -.075], [-.08, -.05], [.03, -.045]], [[-.2, .02], [-.09, .035], [.0, .03]]]; return P.map((L, i) => { const Q = L.map(([u, v]) => [x + u * s * k, y + (v + .06) * k]), g = a * (.88 + .12 * Math.sin((o.t ?? 0) * 11 + i * 2)); return brush(Q, [.012, .05, .01].map((w) => w * k), E.ember, .45 * g) + brush(Q, [.004, .026, .004].map((w) => w * k), E.emberL, g) + brush(Q, [.002, .011, .002].map((w) => w * k), E.core, g); }).join(""); }
export function group(L) {
  const K = L[0].k; return lit(L[0].light, () => {
    const name = (o, i) => (L.findIndex((q) => q.who === o.who) === i ? o.who : o.who + i), Y = Math.max(...L.map((o, i) => setUp(o.who, { ...o, hands: undefined }, K, name(o, i)).Y)), us = L.map((o, i) => setUp(o.who, o, K, name(o, i), Y)), cam = camera({ x: 0, y: Y, k: K, tilt: TILT, lt: us[0].lx }), heads = us.map(() => ({})); us.forEach((u, i) => { const d = u.st.P.head; u.st.P.head = (a, b) => { const h = d(a, b); heads[i] = h.at ?? {}; return h; }; });
    let svg = scene(us.map((u) => u.st), [], cam).svg; if (L[0].rim) svg = rimmed(svg, L[0].rim, 0.02 * K * us[0].lx); svg = once(slim(svg)); return { back: "", front: svg, hands: "", svg, people: us.map((u, i) => points(u, cam, heads[i])) };
  });
}
export function shadowOf(who, o = {}) {
  const p = person(who, { ...o, light: undefined, rim: null }), c = o.col ?? mix(M.wallD, INK, 0.45);
  return `<g opacity="${o.a ?? 0.62}">${p.svg.replace(/<path [^>]*opacity="[^"]*"[^>]*\/>/g, "").replace(/<ellipse[^>]*\/>/g, "").replace(/(fill|stroke)="#[0-9a-fA-F]{3,6}"/g, `$1="${c}"`)}</g>`;
}

// ================================ THE BIG SIMPLE HAND ================================
// Unit = wrist to finger tips, fingers toward +x, thumb up. shape: open (spread a little), flat (fingers together), shut (round something), fist. 21 points each, so they blend.
const SH = {
  open: [[0, -.17], [.2, -.235], [.48, -.31], [.84, -.345], [.955, -.275], [.86, -.2], [.64, -.155], [.92, -.15], [1.05, -.07], [.925, .003], [.66, .002], [.9, .022], [1.005, .095], [.88, .158], [.62, .148], [.75, .18], [.845, .258], [.72, .322], [.46, .32], [.22, .25], [0, .17]],
  flat: [[0, -.165], [.2, -.225], [.46, -.262], [.78, -.262], [.925, -.205], [.93, -.15], [.885, -.122], [.98, -.105], [1.04, -.045], [1.0, .012], [.93, .02], [.985, .035], [1.01, .095], [.95, .142], [.88, .144], [.915, .17], [.905, .225], [.8, .262], [.5, .268], [.22, .225], [0, .165]],
  shut: [[0, -.17], [.2, -.25], [.4, -.325], [.58, -.335], [.69, -.27], [.715, -.195], [.665, -.155], [.73, -.125], [.775, -.06], [.745, -.003], [.68, .002], [.73, .026], [.75, .09], [.71, .148], [.63, .15], [.655, .18], [.665, .24], [.6, .3], [.42, .31], [.2, .25], [0, .17]],
};
const TH = { open: [[.06, -.06], [.22, -.27], [.33, -.43], [.44, -.58]], flat: [[.06, -.05], [.2, -.17], [.35, -.265], [.52, -.31]], shut: [[.08, -.06], [.26, -.2], [.42, -.2], [.56, -.1]] };
const TW = [.13, .125, .116, .1];
export function bigHand(p, ang, side, S, o = {}) {   // p wrist, ang way of the fingers (deg), side 1 | -1 = thumb up | down when the fingers point right; o: a, b shape names, u the blend, skin { f, s, l }, lt, lw, noThumb -> { back, front, svg, grip, T }
  const a = ang * D2R, C = Math.cos(a), N = Math.sin(a), u = clamp(o.u ?? 0), A = o.a ?? "open", B = o.b ?? A, T = ([x, y]) => { const v = y * side; return [p[0] + (x * C - v * N) * S, p[1] + (x * N + v * C) * S]; }, mixP = (P, Q) => P.map((q, i) => [lerp(q[0], Q[i][0], u), lerp(q[1], Q[i][1], u)]), lw = o.lw ?? Math.max(5, .026 * S), lt = o.lt ?? 1, sk = o.skin, corn = [6, 10, 14];
  const m = mixP(SH[A], SH[B]), D = cv(m.map(T), corn), th = mixP(TH[A], TH[B]).map(T), wide = (w) => { const n = 3, P = [], Q = []; for (let i = 0; i < 4; i++) { const q0 = th[Math.max(0, i - 1)], q1 = th[Math.min(n, i + 1)], l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, h = TW[i] * S + w, nx = -(q1[1] - q0[1]) / l, ny = (q1[0] - q0[0]) / l; P.push([th[i][0] + nx * h, th[i][1] + ny * h]); Q.push([th[i][0] - nx * h, th[i][1] - ny * h]); } const e = th[3], f = th[2], l = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1, h = (TW[3] * S + w) * 1.02; return cv([...P, [e[0] + (e[0] - f[0]) / l * h, e[1] + (e[1] - f[1]) / l * h], ...Q.reverse()], [0, 8]); };
  const light = (P, w, col, op) => brush(P.map(T), P.map((_, i) => (i === 0 || i === P.length - 1 ? .1 : 1) * w * S), col, op), FS = { k: S, lt, off: .05, dn: .7 };
  const back = form(D, sk.f, sk.s, { ...FS, w: lw, ins: light([[.28, .13], [.42, .18], [.6, .17]], .026, sk.s, .55) + light([[.24, -.2], [.42, -.235], [.62, -.24], [.76, -.23]], .026, sk.l, .9) + (o.ins?.(T, S) ?? "") });
  const id = uid("k"), root = [[.15, -.0], [.03, -.27], [.24, -.95], [.98, -.85], [.92, .12], [.34, .16]].map(T), front = o.noThumb ? "" : `<clipPath id="${id}"><path d="${curve(root)}"/></clipPath><path d="${wide(lw)}" fill="${INK}" clip-path="url(#${id})"/>` + form(wide(0), sk.f, mix(sk.f, sk.s, .8), { ...FS, w: 0, off: .04 });
  return { back, front, svg: back + front, grip: T([lerp(A === "shut" ? .5 : .6, B === "shut" ? .5 : .6, u), 0]), tip: T([1.03, 0]), wrist: p, T };
}
// a big forearm from the wrist w to s (out of the picture, or an elbow). kind: skin (bare) | a cloth colour { f, d, l }; W0, W1 = half widths at the wrist and at s, in S
export function sleeveBig(w, s, S, c, o = {}) {
  const L = Math.hypot(s[0] - w[0], s[1] - w[1]) || 1, ux = (s[0] - w[0]) / L, uy = (s[1] - w[1]) / L, T = ([x, y]) => [w[0] + ux * x * S - uy * y * S, w[1] + uy * x * S + ux * y * S], e = L / S, a = o.W0 ?? .17, b = o.W1 ?? .3, bow = o.bow ?? .04, lt = o.lt ?? 1, lw = o.lw ?? Math.max(5, .026 * S), P = [[-.02, -a], [e * .3, -lerp(a, b, .45) - bow], [e * .7, -lerp(a, b, .8) - bow], [e, -b], [e, b], [e * .7, lerp(a, b, .8)], [e * .3, lerp(a, b, .4)], [-.02, a]].map(T);
  return form(cv(P, [0, 3, 4, 7]), c.f, c.d ?? c.s, { k: S, lt, off: .06, dn: .7, w: lw, ins: (o.ins?.(T, e) ?? "") + (o.plain ? "" : brush([[e * .12, -a * .45], [e * .4, -a * .62], [e * .72, -b * .5]].map(T), [.004, .03, .004].map((v) => v * S), c.l ?? c.f, .85)) });
}
export const skinOf = (who) => ({ f: M[SKIN[who]], s: M[SKIN[who] + "S"], d: M[SKIN[who] + "S"], l: M[SKIN[who] + "L"] });
export const logBig = (owner, w, s, H, S, pose) => { logArm({ owner, shoulder: s, elbow: [(w[0] + s[0]) / 2, (w[1] + s[1]) / 2], wrist: w, handLen: S, sleeveW: 0.6 * S, cuff: w, glove: w, side: true, edge: true }); logHand({ owner, wrist: w, tip: H.T([1, 0]), grip: H.grip, pose, big: true }); };

// ================================ HAND OVER ANOTHER MOUTH (0 and 13: one picture) ================================
export function coverMouth(o = {}) {
  const from = o.from ?? "old", on = o.on ?? "girl", v = HP.VIEWS[from === "old" ? "BED" : "HUSH"].people, t = o.t ?? 0, cl = sm(0, 1, o.close ?? 1), ho = sm(0, 1, o.hold ?? 1), pl = (who) => { const [x, y, k] = v[who]; return { x, y, k }; }, sh = o.shake ?? (from === "old" ? 1 : .35);
  const a = { ...pl(from), t, ...(from === "old" ? { yaw: 34, headYaw: 38, pose: "halfOut", expr: "dying", look: [.8, .35], bow: 2, lean: 2, shake: sh } : { yaw: 36, headYaw: 40, expr: "sad", look: [.8, .1], burn: 1, lean: 4 }), ...(o.a ?? {}) };
  const b = { ...pl(on), t, ...(on === "girl" ? { yaw: -16, headYaw: -20, pose: "sit", expr: "terror", look: [-.75, -.25] } : { yaw: -22, headYaw: -24, expr: "fear", look: [-.8, -.12] }), ...(o.b ?? {}) };
  const open = 1 - cl, face = { expr: { from: "pressed", to: b.expr, u: .35 + .65 * open }, ...(open > .03 ? { smile: .55 * open, spark: open } : {}) }, tr = sh * (Math.sin(t * 46) * .6 + Math.sin(t * 75 + 1) * .4) * .008;
  const m = faceAt(on, { ...b, yaw: b.headYaw ?? b.yaw }), k = a.k, S = .66 * k, ang = lerp(-26, -7, cl), g = [m[0] + (-.0 - .3 * open) * b.k, m[1] + (.055 + .28 * open + tr) * b.k], A = ang * D2R, wrist = [g[0] - Math.cos(A) * .56 * S - Math.sin(A) * .02 * S, g[1] - Math.sin(A) * .56 * S + Math.cos(A) * .02 * S];
  // his arm ends in the wrist of the big hand; the base's own hand is not drawn
  const hl = .56 * a.k * (from === "old" ? 1 : .86), gr = gripOf("relax"), aim = [Math.cos(A), Math.sin(A), .1], H = lit(o.light ?? a.light, () => bigHand(wrist, ang, 1, S, { a: "open", b: "flat", u: cl, skin: skinOf(from), lt: 1, lw: Math.max(5, .0225 * a.k) })), P1 = person(from, { ...a, light: o.light ?? a.light, rim: o.rim ?? a.rim, hands: { ...(a.hands ?? {}), L: { at: [wrist[0] + aim[0] * gr[0] * hl, wrist[1] + aim[1] * gr[0] * hl], z: .82, pose: "relax", aim, art: "", swing: 26, ...(a.hands?.L ?? {}) } } });
  // the other one's hand comes up and holds the wrist
  const fore = [lerp(wrist[0], P1.at.elbowL[0], .3), lerp(wrist[1], P1.at.elbowL[1], .3)], rest = [b.x - .55 * b.k, b.y + 1.75 * b.k], hp = [lerp(rest[0], fore[0], ho), lerp(rest[1], fore[1], ho) + .04 * b.k], P2 = person(on, { ...b, ...face, blink: b.blink ?? 0, light: o.light ?? b.light, rim: o.rim ?? b.rim, hands: { L: { at: hp, z: lerp(.6, 1.05, ho), pose: "relax", to: "grip", u: ho, aim: [lerp(-.2, -.35, ho), lerp(.9, -.92, ho), .15], swing: 40 }, ...(b.hands ?? {}) } });
  logHand({ owner: from + ".hand", wrist, tip: H.tip, grip: H.grip, pose: "cover", big: true });
  const front = P2.front + P1.hands + H.svg + P2.hands; return { back: P1.front, front, svg: P1.front + front, at: { from: P1.at, on: P2.at, hand: H.grip, wrist }, miss: { from: P1.miss, on: P2.miss } };
}

// ================================ THE JACKET OVER HIS HEAD (8) ================================
function hood(o, u, at) {
  const k = o.k, s = Math.sign(Math.sin((o.yaw ?? 0) * D2R)) || 1, T = ([x, y]) => [o.x + x * s * k, o.y + y * k], w = Math.max(3.5, .0225 * k), fl = .03 * Math.sin((o.step ?? 0) * TAU * 2), c = { f: M.jack, d: M.jackS, l: M.jackL };
  const D = cv([[.34, -.42], [.18, -.66 + fl], [-.08, -.75 + fl], [-.36, -.66], [-.62, -.4], [-.82, .1], [-1.02, .62], [-1.2, 1.12 + fl], [-.86, 1.2], [-.52, 1.06 - fl], [-.3, .78], [-.2, .42], [-.28, .1], [-.18, -.16], [.06, -.33], [.26, -.36]].map(T), [0, 7, 15]);
  const sl = (P, W) => form(brushD(P.map(T), W.map((v) => v * k)), c.f, c.d, { k, lt: u.lx, off: .04, w }), cuff = (p, q) => form(brushD([p, q].map(T), [.3 * k, .3 * k]), M.shirt, M.shirtS, { k, lt: u.lx, off: .03, w });
  void at; return form(D, c.f, c.d, { k, lt: u.lx, off: .07, w, ins: [[[-.1, -.6], [-.45, -.3], [-.62, .2], [-.8, .8]], [[-.25, -.35], [-.42, .1], [-.5, .6], [-.62, 1.0]]].map((P) => brush(P.map(T), [.003, .025, .025, .003].map((v) => v * k), mix(c.d, INK, .3))).join("") + brush([[.1, -.62], [-.2, -.62], [-.46, -.42]].map(T), [.004, .035, .004].map((v) => v * k), c.l) })
    + sl([[-.4, -.52], [-.62, -.78], [-.72, -.98 + fl]], [.26, .25, .22]) + cuff([-.715, -.96 + fl], [-.75, -1.06 + fl]) + sl([[.1, -.62], [.12, -.86], [.28, -1.06 - fl]], [.26, .25, .22]) + cuff([.265, -1.04 - fl], [.32, -1.13 - fl]);   // two empty sleeves like ears
}

// ================================ ON THE GROUND ================================
const CLOTH = (who, o) => (who === "girl" ? { f: M.yel, d: M.yelS, l: M.yelL } : who === "young" && o.jacket !== false ? { f: M.jack, d: M.jackS, l: M.jackL } : who === "young" ? { f: M.shirt, d: M.shirtS, l: M.shirtL } : { f: M.dress, d: M.dressS, l: M.dressL });
const kitOf = (o) => { const k = o.k, lx = o.light?.from ? (Math.sign(o.light.from[0] - o.x) || 1) : typeof o.light === "number" ? o.light : 1, w = Math.max(3.5, .0225 * k); return { k, lx, w, T: ([x, y]) => [o.x + x * k, o.y + y * k], F: (P, cor, c, ins = "", off = .05) => form(cv(P, cor), c.f, c.d ?? c.s, { k, lt: lx, off, w, ins, dn: .8 }), tube: (P, W, c, ins = "", off = .04) => form(brushD(P, W.map((v) => v * k)), c.f, c.d ?? c.s, { k, lt: lx, off, w, ins, dn: .8 }), B: (P, v, c, op) => brush(P, P.map((_, i) => (i === 0 || i === P.length - 1 ? .12 : 1) * v * k), c, op) }; };
// one soft sleeve shoulder - elbow - wrist (screen px), the base's own: the elbow is round and never folds over itself
const armOf = (q, S, El, W, ws, c) => sleeveArm({ from: S, elbow: El, to: W, k: q.k, widths: ws, cloth: { f: c.f, d: c.d ?? c.s, l: c.l ?? c.f }, lt: q.lx, cuff: 0.07, lw: q.w }).svg;
const bareFoot = (q, p, toe, sk, z = 1) => { const { k, F } = q, dx = toe[0] - p[0], dy = toe[1] - p[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], P = (x, y) => [p[0] + (u[0] * x - u[1] * y) * z * k, p[1] + (u[1] * x + u[0] * y) * z * k]; return F([P(-.1, -.1), P(.12, -.13), P(.34, -.1), P(.52, -.075), P(.6, .0), P(.52, .075), P(.3, .085), P(.08, .15), P(-.08, .13)], [], sk, "", .03); };
const GROUND = {
  // 3 and 28: face down on the road; the head lies on its cheek and looks at us, the body runs away to the right
  lieDown(who, o) {
    const q = kitOf(o), { k, T, F, tube, B, w } = q, girl = who === "girl", c = CLOTH(who, o), sk = skinOf(who), br = .014 * Math.sin(o.t * 2.6 + 1), dk = mix(c.d, INK, .3), z = girl ? .9 : .87, X = (P) => P.map(([x, y]) => T([x * z, y > .2 ? y : y * z + (y < 0 ? br * Math.min(1, x) : 0)])), both = o.cover === "both", fi = clamp(o.fist ?? 1);
    // legs and feet
    const leg = (dy, dx) => (girl ? tube(X([[2.1 + dx, .02 + dy], [2.6 + dx, .04 + dy], [2.98 + dx, .06 + dy]]), [.22, .19, .15], sk) : tube(X([[2.0 + dx, .0 + dy], [2.6 + dx, .02 + dy], [3.05 + dx, .05 + dy]]), [.5, .4, .34], { f: M.trous, d: M.trousS }) + tube(X([[2.94 + dx, .045 + dy], [3.12 + dx, .055 + dy]]), [.4, .4], { f: mix(M.trous, M.trousS, .3), d: M.trousS })), foot = (dy, dx) => { const a = X([[3.1 + dx - (girl ? .1 : 0), .06 + dy], [3.66 + dx - (girl ? .1 : 0), .12 + dy]]); return (girl ? "" : tube([T([3.02 * z + dx, .055 + dy]), a[0]], [.2, .19], sk)) + bareFoot(q, a[0], a[1], sk, girl ? .8 : 1); };
    let back = foot(-.16, .0) + leg(-.16, .0) + foot(.1, .1) + leg(.1, .06);
    // the far arm lies round behind the head
    const armFar = both ? "" : handOn([-.6, .28], 40, 1, fi) + armOf(q, T([.62, -.2]), T([-.86, -.42]), T([-.6, .28]), [.23, .215, .2, .175], c);
    function handOn(p, ang, side, f, sc = 1) { const s0 = (girl ? .46 : .58) * k * sc, h = bigHand(T(p), ang, side, s0, { a: "flat", b: "shut", u: f, skin: sk, lt: q.lx, lw: w }); return h.svg; }
    // the body: seat, waist, back, shoulders in one line
    const body = girl ? F(X([[.4, -.12], [.62, -.38], [.95, -.5], [1.3, -.42], [1.62, -.36], [1.95, -.42], [2.3, -.34], [2.62, -.2], [2.78, -.02], [2.72, .17], [2.2, .26], [1.5, .34], [.9, .4], [.45, .36]]), [8, 9], c, B(X([[1.3, -.3], [1.55, -.05], [1.62, .22]]), .02, dk) + B(X([[2.0, -.3], [2.3, -.12], [2.62, .02]]), .02, dk) + B(X([[1.75, -.2], [2.1, .05], [2.5, .12]]), .018, dk) + B(X([[.8, -.42], [1.05, -.42], [1.28, -.34]]), .03, c.l) + (o.dust ? B(X([[1.0, .1], [1.3, .16], [1.7, .12]]), .1, mix(M.earthD, c.d, .4), .5 * o.dust) : ""), .06)
      : F(X([[1.55, -.36], [1.85, -.42], [2.15, -.36], [2.35, -.2], [2.3, .16], [1.9, .26], [1.5, .3]]), [], { f: M.trous, d: M.trousS }, "", .06) + F(X([[1.45, -.38], [1.74, -.42], [2.0, -.3], [2.04, -.04], [1.94, .24], [1.45, .32]]), [2, 4], { f: M.shirt, d: M.shirtS }, B(X([[1.7, -.34], [1.76, -.05], [1.74, .2]]), .02, M.shirtS), .06) + F(X([[.38, -.1], [.6, -.42], [.95, -.56], [1.3, -.5], [1.62, -.42], [1.7, -.18], [1.68, .1], [1.62, .3], [1.1, .4], [.45, .38]]), [4, 7], c, B(X([[1.5, -.36], [1.3, -.12], [1.36, .2]]), .024, dk) + B(X([[1.0, -.42], [1.12, -.18], [1.08, .1]]), .022, dk) + B(X([[.72, -.42], [.98, -.48], [1.3, -.42]]), .036, c.l), .07);
    back += armFar + body;
    // neck, head, near arm
    const nk = tube([[.24, .06], [.62, .02]].map(T), [.36, .46], { f: mix(sk.f, sk.s, .5), d: sk.s }), hd = HEADS[who]({ x: o.x, y: o.y, k, yaw: o.headYaw ?? -14, pitch: o.pitch ?? 4, roll: (o.roll ?? -72) + (o.shake ? .8 * o.shake * Math.sin(o.t * 46) : 0), expr: o.expr ?? "pressed", shut: o.shut ?? 1, bodyYaw: 60, tail: false, ...Object.fromEntries(HEADKEYS.concat("look", "talk", "blink").filter((f) => o[f] !== undefined).map((f) => [f, o[f]])), light: q.lx, rim: o.rim ?? null, t: o.t, owner: who });
    const col = girl ? tube([[.52, -.2], [.6, .02], [.56, .24]].map(T), [.08, .15, .08], { f: mix(M.yelL, M.white, .4), d: M.yel }) : tube([[.5, -.24], [.57, .0], [.52, .26]].map(T), [.1, .17, .1], { f: mix(c.f, c.l, .4), d: c.d }), m = hd.at.mouth;
    let front; if (both) { const inv = ([x, y]) => [(x - o.x) / k, (y - o.y) / k], mm = inv(m), h1 = bigHand(T([mm[0] + .2, mm[1] + .32]), -118, -1, .5 * k, { a: "flat", skin: sk, lt: q.lx, lw: w }), h2 = bigHand(T([mm[0] - .12, mm[1] + .33]), -74, 1, .5 * k, { a: "flat", skin: sk, lt: q.lx, lw: w }); front = h2.svg + h1.svg + armOf(q, T([.86, -.12]), T([1.02, .5]), T([mm[0] + .2, mm[1] + .32]), [.2, .2, .185, .14], c); logHand({ owner: who + ".L", wrist: h1.wrist, tip: h1.tip, grip: h1.grip, pose: "cover", big: true }); }
    else { const W = [.44, .44], el = [1.04, .46], ha = [.6, .56]; front = handOn([.6, .58], 178, -1, fi) + (girl ? "" : tube([[.8, .565], [.62, .575]].map(T), [.34, .35], { f: M.shirt, d: M.shirtS })) + armOf(q, T([.9, -.16]), T([1.12, .46]), T(girl ? [.62, .57] : [.76, .565]), [.21, .215, .2, .175], c); void W; void ha; logArm({ owner: who + ".R", shoulder: T([.92, -.12]), elbow: T(el), wrist: T([.68, .56]), handLen: .56 * k, sleeveW: .44 * k, cuff: T([.7, .56]), glove: T([.68, .56]), side: true }); }
    for (const g of [[-.16, 0], [.1, .1]]) logLeg({ owner: `${who}.${g[1] ? "L" : "R"}`, hip: T([1.95, g[0]]), knee: T([2.5, g[0]]), ankle: T([3.05, g[0]]), heel: T([3.1, g[0]]), toe: T([3.6, g[0]]), k: 1, headH: k, fwd: [1, 0], fore: .9, creature: true, planted: false });
    const fr = nk + col + hd.back + hd.front + front; return { back, front: fr, hands: "", svg: back + fr, at: { ...hd.at, chest: T([.9, 0]), handL: T([-.4, .42]), handR: T([.45, .58]), back: T([1.0 * z, -.5]), pocket: T([1.45, .1]) }, miss: {} };
  },
  // 7 and 30: from behind-side, the head and shoulders come up out of the dust. lift 0 = cheek near the ground, 1 = up on the elbows
  liftHead(who, o) {
    const u = sm(0, 1, o.lift ?? 1), oo = { ...o, y: o.y + lerp(.42, 0, u) * o.k }, q = kitOf(oo), { k, T, F, tube, B, w } = q, girl = who === "girl", c = CLOTH(who, o), sk = skinOf(who), dk = mix(c.d, INK, .3), g = girl ? .86 : 1, base = 1.32 - lerp(.42, 0, u), br = .012 * Math.sin(o.t * 2.2), hd = HEADS[who]({ x: oo.x, y: oo.y, k, yaw: o.headYaw ?? 146, pitch: o.pitch ?? 0, roll: (o.roll ?? 0) + lerp(-24, 0, u), expr: o.expr ?? "breath", bodyYaw: 150, ...Object.fromEntries(HEADKEYS.concat("look", "talk", "blink").filter((f) => o[f] !== undefined).map((f) => [f, o[f]])), light: q.lx, rim: o.rim ?? null, t: o.t, owner: who });
    const sh = lerp(.82, .6, u), X = (P) => P.map(([x, y]) => T([x * g, y])), hemY = girl ? 3.2 : base + .62, seat = girl ? "" : F(X([[-1.42, hemY - .14], [.42, hemY - .1], [.5, hemY + .5], [.3, hemY + 1.4], [-1.9, hemY + 1.4], [-1.72, hemY + .4]]), [0, 1, 3, 4], { f: M.trous, d: M.trousS }, B(X([[-.62, hemY + .3], [-.72, hemY + .8], [-.8, hemY + 1.3]]), .03, mix(M.trousS, INK, .3)), .07) + F(X([[-1.36, hemY - .24], [.44, hemY - .2], [.5, hemY + .1], [-.4, hemY + .2], [-1.5, hemY + .08]]), [0, 1, 2, 4], { f: M.shirt, d: M.shirtS }, B(X([[-.9, hemY - .1], [-.94, hemY + .1], [-.92, hemY + .3]]), .025, M.shirtS), .06);
    const body = seat + F(X([[-.16, sh - .17 + br], [-.56, sh - .06 + br], [-.92, sh + .16], [-1.14, sh + .5], [-1.3, base + .12], girl ? [-1.62, 2.2] : [-1.4, hemY - .1], [girl ? -1.8 : -1.42, hemY], [girl ? .1 : .5, hemY + (girl ? 0 : .06)], girl ? [.52, 2.2] : [.56, hemY - .16], [.68, base + .1], [.78, sh + .52], [.76, sh + .2], [.54, sh - .02 + br], [.2, sh - .16 + br]]), [6, 7], c, B(X([[-.1, sh + .12], [-.26, sh + .6], [-.36, base + .5]]), .028, dk) + B(X([[-.62, sh + .22], [-.52, sh + .5], [-.6, base + .12]]), .02, dk) + B(X([[.5, sh + .28], [.32, sh + .52], [.3, base + .2]]), .022, dk) + B(X([[-.84, sh + .28], [-.98, sh + .6], [-1.08, base + .2]]), .03, dk) + B(X([[.2, sh - .04], [.48, sh + .06], [.64, sh + .26]]), .04, c.l) + (girl && o.dust ? B(X([[-.7, 1.5], [-.3, 1.62], [.1, 1.52]]), .14, mix(M.earthD, c.d, .4), .45 * o.dust) : ""), .07);
    const arm = (s0) => { const P = s0 > 0 ? [[.36, sh + .22], [.92, base + .22], [1.5, base + .1]] : [[-.72, sh + .24], [-1.42, base + .02], [-1.0, base - .42]], h = bigHand(T([P[2][0] * g, P[2][1]]), s0 > 0 ? -12 : -40, s0 > 0 ? 1 : -1, (girl ? .44 : .54) * k, { a: "flat", b: "shut", u: clamp(o.fist ?? .15), skin: sk, lt: q.lx, lw: w }); logArm({ owner: `${who}.${s0 > 0 ? "R" : "L"}`, shoulder: T([P[0][0] * g, P[0][1]]), elbow: T([P[1][0] * g, P[1][1]]), wrist: h.wrist, handLen: .5 * k, sleeveW: .42 * k, cuff: h.wrist, glove: h.wrist, side: true, edge: true }); return h.svg + armOf(q, T([P[0][0] * g, P[0][1]]), T([P[1][0] * g, P[1][1]]), T([P[2][0] * g, P[2][1]]), [.21, .215, .195, .16], c); };
    const nk = tube(X([[-.02, sh + .1], [.0, .28]]), [.36, .33], { f: mix(sk.f, sk.s, .55), d: sk.s }), col = tube(X([[-.34, sh - .02], [.0, sh + .06], [.32, sh - .04]]), [.1, .16, .1], girl ? { f: mix(M.yelL, M.white, .4), d: M.yel } : { f: mix(c.f, c.l, .35), d: c.d }), svg = arm(-1) + arm(1) + body + nk + col + hd.back + hd.front;
    return { back: "", front: svg, hands: "", svg, at: { ...hd.at, chest: T([0, sh + .3]) }, miss: {} };
  },
  // 31A: from the front, chin over the dust, up on the elbows
  liftFront(who, o) {
    const u = sm(0, 1, o.lift ?? 1), oo = { ...o, y: o.y + lerp(.3, 0, u) * o.k }, q = kitOf(oo), { k, T, F, tube, B, w } = q, girl = who === "girl", c = CLOTH(who, o), sk = skinOf(who), dk = mix(c.d, INK, .3), br = .01 * Math.sin(o.t * 2.4), hd = HEADS[who]({ x: oo.x, y: oo.y, k, yaw: o.headYaw ?? 0, pitch: o.pitch ?? -6, roll: o.roll ?? 0, expr: o.expr ?? "cry", bodyYaw: 0, ...Object.fromEntries(HEADKEYS.concat("look", "talk", "blink").filter((f) => o[f] !== undefined).map((f) => [f, o[f]])), light: q.lx, rim: o.rim ?? null, t: o.t, owner: who }), y0 = .4, gy = 1.02 + (1 - u) * -.3;
    const back = F([[-.3, y0 + .02], [-.66, y0 + .02 + br], [-.86, y0 + .3], [-.8, gy], [.8, gy], [.86, y0 + .3], [.66, y0 + .02 + br], [.3, y0 + .02]].map(T), [], c, B([[-.3, y0 + .1], [-.5, y0 + .08], [-.7, y0 + .2]].map(T), .03, c.l) + B([[.2, y0 + .24], [.26, y0 + .44], [.2, y0 + .6]].map(T), .02, dk), .06), nk = tube([[0, y0 + .24], [0, .3]].map(T), [.36, .3], { f: mix(sk.f, sk.s, .6), d: sk.s });
    const col = girl ? [-1, 1].map((g) => F([[g * .02, y0 + .2], [g * .2, y0 + .02], [g * .36, y0 - .02], [g * .42, y0 + .14], [g * .3, y0 + .3], [g * .1, y0 + .33]].map(T), [0], { f: mix(M.yelL, M.white, .4), d: M.yel }, "", .03)).join("") : "", arm = (g) => { const P = [[g * .64, y0 + .22], [g * .98, gy + .04], [g * .5, gy + .16]], h = bigHand(T(P[2]), g > 0 ? 172 : 8, g > 0 ? -1 : 1, .46 * k, { a: "flat", b: "shut", u: clamp(o.fist ?? 0), skin: sk, lt: q.lx, lw: w }); logArm({ owner: `${who}.${g > 0 ? "R" : "L"}`, shoulder: T(P[0]), elbow: T(P[1]), wrist: h.wrist, handLen: .46 * k, sleeveW: .4 * k, cuff: h.wrist, glove: h.wrist, side: true }); return h.svg + armOf(q, T(P[0]), T(P[1]), T(P[2]), [.19, .2, .18, .14], c); };
    const front = back + nk + col + hd.back + hd.front + arm(-1) + arm(1); return { back: "", front, hands: "", svg: front, at: { ...hd.at, chest: T([0, y0 + .3]) }, miss: {} };
  },
};
void E; void fillP;
