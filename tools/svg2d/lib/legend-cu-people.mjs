// The footprints (Curupira): THE TWO PEOPLE for the shot writer: the hunter and Nina. You name the head's place on the screen (CP.VIEWS) and what they do; body, arms, clothes, braids, gun, lantern, breath and blinks follow. 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as PP from "./legend-cu-people.mjs";      per frame first: CU.resetIds(); PP.resetIds(); CU.mood(..)
//   const m = PP.person("hunter" | "nina", o) -> { back, front, hands, svg, at, miss }      DRAW: p.back, p.front, (what the hands lie over), p.hands; or simply p.svg = all of it
//   o.x, o.y, o.k   HEAD CENTRE on the screen and px per head: [x, y, k] = CP.VIEWS.ROOTS.people.hunter.  at.ground = screen y of the floor under the feet: put your ground there
//   o.yaw           body, deg: 0 faces us, + = faces screen right, 90 profile, 180 from behind (every pose has a good default).   o.headYaw: the HEAD's own screen yaw (not added), keep it within 75 of the body
//   o.pitch (+ looks down, -26..26)  o.roll (+ tips clockwise)  o.lean deg sideways, + = toward screen right  o.bow deg forward (both added to the pose)
//   o.pose + o.phase (0..1, smooth, clamped) or o.step (1 = two steps):
//     both    "stand"  "walk" (step)  "run" (step; toward us yaw 0..30, away 150..180, to the side 90)
//     hunter  "kneel" (1 11; one knee, faces LEFT, lantern out left)   "allFours" (15; lantern in one hand, step = crawls a little)   "shootAway" (5; phase 0 gun raised .. 1 kick after the shot)   "shootShoulder" (7C; gun over the shoulder, phase = the kick)
//             "loading" (8; walks by step, gun open in both hands, phase 0 closed .. 1 open)   "fallBack" (13; phase 0 stands .. 1 lies on his back, gun up)   "sitSleep" (20 21)   "startUp" (22; 0 = sitSleep .. 1 on one knee)
//             "throwFar" (19; phase: .45 swings back, .6 lets go, up to 1.6 the gun flies into the dark; at.gun = { x, y, ang, len })   "back" (23)   "offer" (3 4; looks up, both arms reach up for the gun; o.phase 0 hangs .. 1 reaches; hand on heart: o.hands)
//     nina    "runJump" (6; phase 0 runs in from the right .. 1 in the air, arms up; x, y = where she is at 1; o.from = hh she comes from, 4.5)   "runStop" (8; phase; stops at 1 with both hands on the fence: o.fenceY)   "wake" (18; 0 lies .. 1 sits; legs are left out, the bed is yours)
//     Phase poses: x, y = the head at the END (startUp, wake, fallBack, runJump, runStop) or at the START (throwFar): the body stands still in the world, the head moves by itself.  o.anchor: "now" = the head is at x, y at this very phase
//   o.expr o.look [x, y] o.talk o.blink o.wet o.hat o.tear: see folklore/cast/cu-heads.mjs.      o.belt: true (cartridges, from shot 7)   o.basket: true (3; on his back)
//   o.gun           "back" (strap over the chest) | "hand" | none.  In the hand: o.gunHand "L" | "R" (screen side), o.gunAng (deg ON THE SCREEN, 90 = up), o.flash 0..1, o.gunOpen 0..1; the shooting poses set all but flash.   at.muzzle, at.gunGrip
//   o.lantern       { hand: "L" | "R" (screen side), lit 0..1, tilt }  hangs in that hand; at.flame -> CO.lanternLight({ x, y, r, t, ground }): its back before him, its pool on the ground
//   o.hands         { L: {..}, R: {..} }  L / R = SCREEN left / right.  { at: [x, y] the grip, z: hh toward us (default .75, in front of the body), pose: "relax" | "grip" | "flat" | "push" | "point" | "fist", aim: [dx, dy, dz] way of the fingers on the screen,
//                   palm: "down" | "up" | "us" | "away" | [x, y, z], swing: elbow, 0 hangs .. 90 out, pole: [x, y, z] screen way of the elbow, over: false = sorted by depth into `front` }      Overrides the pose's hand.  miss.L / miss.R = px it lacks (> 12 = move the target)
//   o.light { from: [x, y], col, a 0..1 }   o.rim colour = hard light edge on the side away from it   o.shake 0..1 laughing shoulders   o.idle 0..1 breath, blinks, weight (1)   o.legs: false   o.wind [x, y] braids and hem blow that way (hh)   o.t seconds
//   at (screen px)  crown top chin mouth eyeL eyeR nose neckTop | chest shoulderL R elbowL R handL R (grips) wristL R hipL R kneeL R footL R ground (L / R = SCREEN side)
//   GROUPS (arms sorted by real depth) -> { front, svg, people: [{ at, miss }, ..] }      PP.group([{ who, ...o }, ..]), give z (hh toward us)
//     PP.catchHer({ hunter: [x, y, k], nina: [x, y, k] (where runJump ends), t, u 0 (she is in the air, his arms open) .. 1 (on his arm), walk })      PP.holdTight({ hunter, nina, t, u 0..1, exprH, exprN })  18: over the bed, no legs
//   CLOSE-UPS       PP.eyesClose({ t, wide 0..1, look, flame: [x, y], blink }) -> { svg, at }  14, on black      PP.sleepFace({ t, breath }) 20 -> person      PP.twoFeet({ t, u 0..1, x, floor, k, light }) 21A
//   PP.topMan({ x, y (hat), k, dir (deg ON THE SCREEN: 0 right, 90 up), step, t, lamp 0..1 }) -> { light, svg, at } 10      PP.childShadow({ x, y (feet), h, hand: [x, y], t, u, col, a }) -> { svg, at } 21B
// ===================================================================
import * as CU from "./legend-cu-look.mjs";
import * as CP from "./legend-cu-plan.mjs";
import * as CO from "./legend-cu-props.mjs";
import { camera, scene, solved, reach, within, surf, resetIds as figIds } from "./folklore/base/figure.mjs";
import { standing, hang, footAt } from "./folklore/base/stand.mjs";
import "./folklore/base/moves.mjs";   // first, or the base imports itself in a circle
import { walkPose, onThigh } from "./folklore/base/moves-ground.mjs";
import { gripOf } from "./folklore/base/limbs.mjs";
import { logArm, logHand, logLeg, logHead } from "./limbs.mjs";
import { MAKE } from "./folklore/base/people/curupira.mjs";
import { blinkAt, curve, brush, line, fillP, plait } from "./folklore/cast/cu-heads.mjs";
import { add, sub, mul, unit, len, mv, Ry } from "./kit/skeleton.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = CU, D2R = Math.PI / 180, TAU = Math.PI * 2, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); }, L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
export const resetIds = figIds;
const TILT = 0.12, SEED = { hunter: 1, nina: 7 }, GUN = 3.3;
const PALM = { down: [0, -1, 0.1], up: [0, 1, 0.1], us: [0, 0, 1], away: [0, 0, -1] }, POSE = { relax: "relax", grip: "grip", flat: "palm", push: "palm", point: "pointUp", fist: "fist", rest: "rest", hold: "hold" };
const LIT = ["skin", "skinL", "shirt", "shirtL", "trous", "trousL", "straw", "strawL", "dress", "dressL", "flower", "hairL", "beard", "strap", "sand"];
function lit(L, fn) {   // the lit tones take the colour of the lamp, the shadows keep the colour of the room
  if (!L?.col || !(L.a > 0)) return fn(); const old = {}, h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), c2 = h(L.col), a = clamp(L.a) * 0.42; for (const q of LIT) { old[q] = M[q]; M[q] = "#" + h(M[q]).map((v, i) => Math.round(255 - (255 - v) * (255 - c2[i] * a) / 255).toString(16).padStart(2, "0")).join(""); }
  try { return fn(); } finally { Object.assign(M, old); }
}
const rimmed = (svg, col, d) => svg.replace(/<use href="#([^"]+)" fill="([^"]+)"\/>(?=(?:<clipPath id="\1c"><use href="#\1"\/><\/clipPath>)?<g clip-path="url\(#\1c\)">)/g, (m, id, tone) => `<use href="#${id}" fill="${col}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(d)}" y="${R1(-Math.abs(d) * 0.3)}" fill="${tone}"/></g>`).replace(/(<g clip-path="url\(#(mbh[^"]+)c\)">)(?=<use href="#\2")/g, "$1");

// the base writes every body twice (clip + form) and every hull in absolute numbers: written once and in short steps the same picture weighs a third
const short = (d) => { let cx = 0, cy = 0, o = "", first = true; for (const sub of d.slice(1).split("Z")) { if (!sub) continue; const P = thinOut(sub.replace(/^M/, "").split("L").map((q) => q.split(" ").map((v) => Math.round(+v * 10)))), num = (v) => { const a = Math.abs(v), t = (a % 10 ? (a < 10 ? "." + a : (a / 10).toFixed(1)) : String(a / 10)); return (v < 0 ? "-" : "") + t; }, pair = (x, y) => { const b = num(y); return num(x) + (b[0] === "-" ? b : " " + b); }; o += (first ? "M" : "m") + pair(P[0][0] - cx, P[0][1] - cy); [cx, cy] = P[0]; first = false; const sx = cx, sy = cy; let l = "l"; for (const [x, y] of P.slice(1)) { if (x === cx && y === cy) continue; const q = pair(x - cx, y - cy); o += l === "l" ? l + q : q[0] === "-" ? q : " " + q; l = ""; cx = x; cy = y; } o += "z"; cx = sx; cy = sy; } return o; };
// points that lie on the line between their neighbours (less than .3 px off) are left out
const thinOut = (P) => { const keep = new Uint8Array(P.length), go = [[0, P.length - 1]]; keep[0] = keep[P.length - 1] = 1; while (go.length) { const [a, b] = go.pop(), dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], l = Math.hypot(dx, dy); let w = 0, n = -1; for (let i = a + 1; i < b; i++) { const ex = P[i][0] - P[a][0], ey = P[i][1] - P[a][1], d = l > 0.5 ? Math.abs(ex * dy - ey * dx) / l : Math.hypot(ex, ey); if (d > w) { w = d; n = i; } } if (w > 3) { keep[n] = 1; go.push([a, n], [n, b]); } } return P.filter((_, i) => keep[i]); };
const slim = (svg) => svg.replace(/<clipPath id="([^"]+)c">((?:<path d="[^"]*"\/>)+)<\/clipPath><defs><g id="\1">\2<\/g><\/defs>/g, (m, id, p) => `<defs><path id="${id}" d="${p.replace(/<path d="|"\/>/g, "")}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>`).replace(/ d="(M[-\d. MLZ]+Z)"/g, (m, d) => ` d="${short(d)}"`);

// a piece the depth sort draws a second time keeps its shape, but is defined only once: every id stays unique
const once = (svg) => { const seen = new Set(), first = (m, id) => (seen.has(id) ? "" : (seen.add(id), m)); return svg.replace(/<defs><path id="([^"]+)" d="[^"]*"\/><\/defs>/g, first).replace(/<clipPath id="([^"]+)">.*?<\/clipPath>/g, first).replace(/<path id="([^"]+)" [^>]*\/>(?!<\/defs>)/g, (m, id) => (first(m, id) ? m : `<use href="#${id}"/>`)); };

// ---------- THE POSES. Figure space: +z = his forward, +x = HIS left, hh of his own head times z. root, feet, legPoles, pitch, bend (forward), side; arms.L / R = HIS arms: { to: [x, y, z] from the shoulder, aim, palm, pose, pole } | { scr: [dx, dy, z] from the head on the screen (hh), aim: screen }
// ref = the pose the head's place is measured in (default: this very moment)
const FRONT = { fallBack: false, kneel: true, allFours: false, sitSleep: true, startUp: true, throwFar: false, shootAway: false, shootShoulder: false, loading: false, walk: false, offer: false, stand: false, back: false, run: false };   // legs over the shirt or under it: one rule for a whole pose, so nothing changes places in a shot
const both = (f) => ({ L: f(1), R: f(-1) });
const KY = 0.22;
function kneelFoot(p, z, sd, knee) { const a = 62 * D2R, c = Math.cos(a), s = Math.sin(a), F = p.foot, ay = 0.47 * F * s + p.ankle * c, az = -0.47 * F * c + p.ankle * s, dz = Math.sqrt(Math.max(0.01, p.shin ** 2 - (ay - knee[1]) ** 2)); return { ball: [knee[0] + sd * 0.02 * z, 0, knee[2] - dz - az], pitch: 62, planted: true, yaw: 0 }; }
function oneKnee(p, z, o = {}) {   // his left knee on the ground, his right foot in front
  const kz = o.kz ?? 0.28 * z, hz = o.hz ?? -0.6 * z, kn = [p.hw * 1.15, KY * z, kz], hy = kn[1] + Math.sqrt(p.thigh ** 2 - (kz - hz) ** 2), root = [0, hy, hz];
  return { root, feet: { L: kneelFoot(p, z, 1, kn), R: { ball: [-p.hw * 1.5, 0, (o.fz ?? 0.98) * z], planted: true, yaw: -10 } }, legPoles: { L: sub(kn, add(root, [p.hw, 0, 0])), R: [-0.2 * z, 1.2 * z, 1.2 * z] } };
}
const sitKit = (p, z) => { const L = p.thigh + p.shin; return { root: [0, 0.36 * z, -0.62 * L], feet: { L: { ball: [p.hw * 1.5, 0, 0.47 * p.foot], planted: true, yaw: 10 }, R: { ball: [-p.hw * 1.5, 0, 0.47 * p.foot - 0.14 * L], planted: true, yaw: -12 } }, legPoles: { L: [0.16, 0.6, 1], R: [-0.16, 0.6, 1] } }; };
function runKit(p, z, ph) {
  const L = p.thigh + p.shin, feet = {}, arms = {}; for (const [S, sd, off] of [["L", 1, 0], ["R", -1, 0.5]]) { const q = ((ph + off) % 1 + 1) % 1, st = 0.36; let zz, y, pi; if (q < st) { const u = q / st; zz = lerp(0.4, -0.5, u); y = 0; pi = 58 * u ** 2.2; } else { const u = (q - st) / (1 - st), e = u * u * (3 - 2 * u); zz = lerp(-0.5, 0.4, lerp(u, e, 0.7)); y = 0.4 * Math.sin(Math.PI * u ** 0.82) ** 1.1 * (1 - 0.3 * u); pi = lerp(lerp(58, 84, Math.min(1, u * 3)), -6, sm(0.34, 0.96, u)); }
    feet[S] = { ball: [sd * p.hw * 0.75, y * L, zz * L + 0.2 * p.foot], pitch: pi, planted: false, flat: pi > 0 && q < st, yaw: 0 }; const s = -Math.cos(TAU * (q - 0.02)), w = (s + 1) / 2, l = p.ua + p.fa; arms[S] = { to: L3([sd * 0.16 * z, -0.5 * l, -0.34 * l], [-sd * 0.02 * z, -0.34 * l, 0.42 * l], w), aim: L3([sd * 0.05, -0.75, 0.3], [-sd * 0.25, 0.62, 0.7], w), palm: [-sd, 0, 0], pose: "fist", pole: [0.5, -0.5, -0.9] }; }
  const bob = Math.cos(TAU * 2 * (ph - 0.43)); return { root: [0, p.ankle + L * (0.935 + 0.035 * bob), 0], rest: p.ankle + L * 0.935, feet, legPole: [0.08, -0.1, 1], pitch: 9, bend: 7, twist: 9 * Math.cos(TAU * ph), arms, drag: [0, 0.24, -0.85], c: Math.cos(TAU * ph) };
}
const kick = (u) => (u > 0 ? Math.exp(-u * 5) * Math.min(1, u * 12) : 0);
const GUNPOSE = { shootAway: 1, shootShoulder: 1, loading: 1, fallBack: 1, throwFar: 1 }, YAW = { kneel: -48, allFours: -30, shootAway: -34, shootShoulder: 8, loading: -58, fallBack: 60, sitSleep: 10, startUp: 24, throwFar: 158, back: 180, offer: 40, runJump: -72, runStop: -46, wake: -14, walk: 20, run: 20 };
function kitOf(P, name, u, o, z) {
  const p = P.prop, t = o.t ?? 0;
  if (name === "walk" || name === "loading") {
    const w = walkPose(P, o.step ?? 0, { stride: o.stride }), k = { root: w.root, rest: p.ankle + (p.hip - p.ankle) * 0.965, feet: w.feet, roll: w.roll, twist: w.twist, legPole: [0.1, -0.3, 1], pitch: w.pitch, bend: w.bend, c: w.c, drag: [0, 0.02, -0.16] }; if (name === "walk") return k;
    const a = 178, gx = -0.02, gy = 1.98, h = 38 * u, f = (v, b) => [gx + 0.12 * GUN * Math.cos(a * D2R) + (v - 0.12) * GUN * Math.cos(b * D2R), gy - 0.12 * GUN * Math.sin(a * D2R) - (v - 0.12) * GUN * Math.sin(b * D2R)], q = f(0.36, a + h);
    return { ...k, twist: 0, bend: 8, headPitch: 14, arms: { L: { scr: [gx + 0.02, gy, 0.6], aim: [-0.8, 0.25, 0.1], palm: [0, 0.2, 1], pose: "grip", pole: [0.4, -0.8, -0.5] }, R: { scr: [q[0], q[1] + 0.07, 0.62], aim: [-0.8, -0.3, 0.1], palm: [0, 1, 0.3], pose: "palm", pole: [0.5, -0.9, -0.3] } }, gun: { own: "L", at: [gx, gy], ang: a, open: u } };
  }
  if (name === "run") return runKit(p, z, o.step ?? 0);
  if (name === "kneel") return { ...oneKnee(p, z), pitch: 30, bend: 26, headPitch: 14, arms: { R: { scr: [-1.18, 1.3, 0.5], aim: [-0.75, 0.5, 0.2], palm: [0, -1, 0.1], pose: "grip", swing: 20 }, L: { knee: 0.55 } }, lamp: "R" };
  if (name === "allFours") {
    const s = o.step ?? 0, w = Math.sin(TAU * s), kn = (sd) => [sd * p.hw * 1.3, KY * z, 0.1 * w * sd * z], hy = KY * z + p.thigh * 0.985, root = [0, hy, -0.12 * z];
    return { root, feet: { L: kneelFoot(p, z, 1, kn(1)), R: kneelFoot(p, z, -1, kn(-1)) }, legPoles: { L: sub(kn(1), add(root, [p.hw, 0, 0])), R: sub(kn(-1), add(root, [-p.hw, 0, 0])) }, pitch: 56, bend: 14, headPitch: 10, arms: { L: { floor: [0.2, 0.55 + 0.08 * w], aim: [0.12, -0.1, 1] }, R: { to: [-0.34 * z, -0.52 * z, 1.35 * z], aim: [-0.2, -0.25, 1], palm: [0, -1, 0], pose: "grip", pole: [0.8, -0.6, 0] } }, lamp: "R" };
  }
  if (name === "shootAway") { const k = kick(u) * 0.22; return { root: [0, p.hip - 0.03 * z, 0], feet: { L: footAt(p, p.hw * 1.9), R: footAt(p, -p.hw * 1.7) }, pitch: -2, bend: -3 - 14 * k, side: 5, headPitch: -2, arms: { L: { scr: [1.62 - k, 0.46 - k * 0.8, 0.35], aim: [1, -0.22, 0], palm: [0, -0.2, 1], pose: "grip", pole: [0.4, -1, -0.2] }, R: { to: [-0.62 * z, -1.35 * z, 0.5 * z], aim: [-0.5, -0.5, 0.6], palm: [0, -0.8, 0.5], pose: "relax", pole: [0.9, -0.4, -0.3] } }, gun: { own: "L", ang: 24 + 50 * k, open: 0 } }; }
  if (name === "shootShoulder") { const k = kick(u) * 0.2, w = o.step !== undefined ? walkPose(P, o.step) : null; return { root: w ? w.root : [0.02, p.hip - 0.02 * z, 0], rest: w ? p.ankle + (p.hip - p.ankle) * 0.965 : undefined, feet: w ? w.feet : { L: footAt(p, p.hw * 1.6), R: footAt(p, -p.hw * 1.5) }, c: w?.c, pitch: 1, bend: 2 + 20 * k, side: -2, arms: { R: { scr: [-0.62, 1.42 - k * 0.5, 0.62], aim: [-0.35, -0.95, 0.1], palm: [0.5, 0, 0.9], pose: "grip", pole: [0.8, -0.9, -0.1] } }, gun: { own: "R", ang: 128 - 40 * k } }; }
  if (name === "offer") { const e = sm(0, 1, u); return { root: [0, p.hip - 0.02 * z, 0], feet: { L: footAt(p, p.hw * 1.5), R: footAt(p, -p.hw * 1.5) }, pitch: -3 * e, bend: -5 * e, headPitch: -16 * e, arms: e > 0.001 ? both((sd) => ({ mixHang: e, to: [sd * 0.12 * z, 0.42 * z, 1.45 * z], aim: [-sd * 0.1, 0.55, 0.8], palm: [0, 0.8, -0.5], pose: "palm", pole: [0.7, -0.8, 0] })) : {} }; }
  if (name === "fallBack") {
    const f = sm(0, 1, u), y = lerp(p.hip, 0.34 * z, u ** 1.5 * (0.6 + 0.4 * f)), bz = -1.5 * z * f, up = Math.sin(Math.PI * clamp(u * 1.05)) * (1 - 0.3 * u);
    return { root: [0, y, bz], feet: { L: { ball: [p.hw * 1.6, 0.75 * z * up, lerp(0.33 * z, bz + 2.55 * z, f) + 0.25 * z * up], planted: false, pitch: lerp(0, -46, f), yaw: 14 }, R: { ball: [-p.hw * 1.7, 0.3 * z * up ** 2, lerp(0.33 * z, bz + 1.95 * z, f)], planted: false, pitch: -10 * up, yaw: -10 } }, legPoles: { L: [0.1, 1, 0.8], R: [-0.25, 1.4, 0.7] }, pitch: lerp(0, -88, f), bend: lerp(0, 27, sm(0.45, 1, u)) - 10 * up, headPitch: lerp(0, -4, f), headRoll: lerp(0, -26, f) * Math.sign(Math.sin((o.yaw ?? 60) * D2R) || 1),
      arms: { R: { scr: L3([0.1, 1.95, 0.6], [1.12, 0.1, 0.55], f), aim: L3([0.5, 0.3, 0.3], [0.85, -0.5, 0.1], f), palm: [0, 0.2, 1], pose: "grip", pole: [0.6, -1, 0] }, L: { scr: L3([0.98, 1.5, 0.75], [1.95, -0.52, 0.45], f), aim: L3([0.8, -0.3, 0.2], [0.8, -0.6, 0], f), palm: [0, 1, 0.2], pose: "hold", pole: [0.3, -1, 0.2] } }, gun: { own: "R", ang: lerp(27, 37, f) }, drag: [0, 0.4 * up, 0.3 * up] };
  }
  if (name === "sitSleep" || name === "startUp") {
    const s = sitKit(p, z), e = name === "startUp" ? u : 0, breathe = Math.sin(t * 1.55) * (1 - e); if (e <= 0) return { ...s, pitch: -7, bend: 24 + 1.4 * breathe, headPitch: 24, headRoll: 7 * (o.mirror ?? 1), breath: Math.sin(t * 1.55), amp: 0.05, arms: { L: { knee: 0.34, lift: 0.14, inn: 0.3 }, R: { knee: 0.72, lift: 0.16 } } };
    const k = oneKnee(p, z, { hz: -0.4 * z, kz: 0.28 * z }), sh = -0.62 * (p.thigh + p.shin) + 0.55 * z, mv2 = (v) => [v[0], v[1], v[2] + sh], a = sm(0, 0.55, e), b = sm(0.16, 1, e), up = Math.sin(Math.PI * sm(0.2, 0.95, e));
    const root = [0, lerp(s.root[1], k.root[1], sm(0.1, 0.95, e)), lerp(s.root[2], k.root[2] + sh, b)], fl = mv2(k.feet.L.ball);
    return { root, feet: { L: { ball: add(L3(s.feet.L.ball, fl, b), [0.12 * z * up, 0.16 * z * up, 0]), planted: e >= 1 || e <= 0, flat: true, pitch: lerp(0, 62, b), yaw: lerp(10, 0, b) }, R: { ball: L3(s.feet.R.ball, mv2(k.feet.R.ball), b), planted: true, yaw: -12 } }, legPoles: { L: L3([0.16, 0.6, 1], unit(k.legPoles.L), b), R: L3([-0.16, 0.6, 1], unit(k.legPoles.R), b) },
      pitch: lerp(lerp(-7, 20, a), 8, b), bend: lerp(24, 8, a), headPitch: lerp(24, 0, sm(0, 0.35, e)), headRoll: 7 * (1 - a), arms: { L: { knee: 0.34, lift: 0.14, inn: 0.3, to2: [0.42 * z, -1.02 * z, 0.92 * z], mix: b }, R: { knee: lerp(0.72, 0.8, b), lift: 0.16 } } };
  }
  if (name === "throwFar") {
    const w = sm(0, 0.42, u), s = sm(0.42, 0.64, u), f = sm(0.62, 1, u), l = p.ua + p.fa, a = [-0.16 * z, -0.86 * l, 0.3 * z], b = [-0.5 * z, -0.2 * l, -0.82 * l], c = [-0.2 * z, 0.62 * l, 0.62 * l], d = [-0.3 * z, -0.93 * l, 0.12 * z], v = L3(L3(L3(a, b, w), c, s), d, f), hi = 0.55 * l * Math.sin(Math.PI * s);
    return { root: [0, p.hip - 0.05 * z - 0.08 * z * w * (1 - s), lerp(0, -0.18 * z, w) + 0.45 * z * s], feet: { L: { ball: [p.hw * 1.6, 0.18 * z * Math.sin(Math.PI * sm(0.3, 0.55, u)), 0.33 * z + 0.55 * z * sm(0.3, 0.55, u)], planted: false, yaw: 10 }, R: { ball: [-p.hw * 1.6, 0, 0.33 * z - 0.35 * z * sm(0.05, 0.3, u)], planted: true, pitch: 46 * s, yaw: -14 } }, pitch: -5 * w + 17 * s, bend: -9 * w + 24 * s - 8 * f, twist: -26 * w + 44 * s - 8 * f,
      arms: { R: { to: add(v, [-0.2 * z * Math.sin(Math.PI * s), hi, 0]), aim: L3(L3([0, -1, 0.2], [-0.2, 0.3, -1], w), L3([0, 0.55, 0.8], [-0.1, -1, 0.15], f), s), palm: [1, 0, 0], pose: "grip", open: sm(0.6, 0.68, u), pole: [0.9, -0.3, -0.4] }, L: { to: L3([0.3 * z, -0.9 * l, 0.25 * z], [0.72 * l, -0.52 * l, 0.12 * z], w * (1 - s)), aim: [0.45, -0.8, 0.3], pose: "relax", pole: [0.8, -0.5, -0.2] } }, gun: { own: "R", throw: true, ang: lerp(lerp(-66, 24, w), 118, s) } };
  }
  if (name === "runJump" || name === "runStop") {
    const jump = name === "runJump", D = (o.from ?? 4.5) * z, r = runKit(p, z, (o.step ?? u * (D / (1.8 * (p.thigh + p.shin)))) + 0.12), stopAt = jump ? 0.6 : 0.8, j = sm(stopAt, 1, u), lin = jump ? u : 1 - (1 - u) ** 1.45, run = { ...r, root: [0, r.root[1], -D * (1 - lin)], shift: -D * (1 - lin) }, slide = (k) => ({ ...k, feet: Object.fromEntries(Object.entries(k.feet).map(([S, f]) => [S, { ...f, ball: add(f.ball, [0, 0, k.root[2]]) }])) });
    const A = slide(run); let B; if (jump) { const h = 1.05 * z * Math.sin(Math.PI / 2 * j); B = { root: [0, p.hip + h, A.root[2]], feet: { L: { ball: [p.hw * 1.3, h + 0.42 * z, A.root[2] - 0.55 * z], pitch: 58, planted: false }, R: { ball: [-p.hw * 1.4, h + 0.16 * z, A.root[2] - 0.1 * z], pitch: 40, planted: false } }, legPole: [0.2, 0.2, 1], pitch: 12, bend: -4, twist: 0, headPitch: -8, arms: both((sd) => ({ to: [sd * 0.34 * z, 0.62 * z, 0.86 * z], aim: [sd * 0.1, 0.6, 0.8], palm: [-sd, -0.3, 0], pose: "relax", pole: [0.9, -0.2, 0] })), drag: [0, 0.1, -0.75] }; }
    else B = { root: [0, p.hip - 0.02 * z, 0], feet: { L: footAt(p, p.hw * 1.3), R: footAt(p, -p.hw * 1.3) }, pitch: 5, bend: 4, twist: 0, arms: both((sd) => ({ fence: sd })), drag: [0, 0, 0.1 * Math.sin(Math.PI * j)] };
    const bl = (a, b) => (typeof a === "number" ? lerp(a, b, j) : L3(a, b, j)); if (j <= 0) return { ...A, headPitch: 0 };
    return { root: bl(A.root, B.root), feet: { L: { ball: bl(A.feet.L.ball, B.feet.L.ball), pitch: bl(A.feet.L.pitch, B.feet.L.pitch ?? 0), planted: j >= 1 && !jump, flat: !jump, yaw: 6 * j }, R: { ball: bl(A.feet.R.ball, B.feet.R.ball), pitch: bl(A.feet.R.pitch, B.feet.R.pitch ?? 0), planted: j >= 1 && !jump, flat: !jump, yaw: -6 * j } }, legPole: [0.15, 0.05, 1], pitch: bl(A.pitch, B.pitch), bend: bl(A.bend, B.bend), twist: bl(A.twist, 0), headPitch: (B.headPitch ?? 0) * j, arms: both((sd) => { const S = sd > 0 ? "L" : "R"; return { ...A.arms[S], ...(B.arms[S].fence ? { fence: sd, mix: j } : { mixTo: B.arms[S], mix: j }) }; }), drag: L3(A.drag, B.drag, j) };
  }
  if (name === "wake") { const e = sm(0, 1, u); return { root: [0, 0.36 * z, 0], feet: { L: { ball: [p.hw * 1.3, 0.1 * z, 1.7 * z], planted: true }, R: { ball: [-p.hw * 1.3, 0.1 * z, 1.7 * z], planted: true } }, legPole: [0.1, 1, 0.4], pitch: 3, bend: 5 * e, sideScr: 74 * (1 - e), headRoll: 66 * (1 - e) + 6 * Math.sin(Math.PI * e), noLegs: true, arms: both((sd) => ({ to: [sd * 0.24 * z, -0.92 * z, 0.5 * z], aim: [-sd * 0.3, -0.4, 0.8], palm: [0, -1, 0], pose: "relax", pole: [0.7, -0.4, -0.6] })), drag: [0, 0, 0] }; }
  return { root: [0, p.hip - 0.02 * z, 0], feet: { L: footAt(p, p.hw * 1.35), R: footAt(p, -p.hw * 1.35) }, pitch: 0, bend: 0 };
}
const REF = { fallBack: 1, startUp: 1, throwFar: 0, runJump: 1, runStop: 1, wake: 1 };

// ---------- one person set up in the world. K = px per hh of the scene's camera
function setUp(who, o, K, id, camY) {
  const z = o.k / K, name = o.pose ?? "stand", gunBack = o.gun === "back", P = MAKE[who]({ id: id ?? who, size: z, belt: o.belt, strap: gunBack, basket: o.basket }), p = P.prop, t = o.t ?? 0, seed = o.seed ?? SEED[who], idle = o.idle ?? 1, yaw = o.yaw ?? YAW[name] ?? 0, sh = clamp(o.shake ?? 0), lean = o.lean ?? 0, bow = o.bow ?? 0, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), ph = clamp(o.phase ?? (REF[name] === 1 ? 1 : 0)), o1 = { ...o, yaw };
  const jig = Math.sin(t * TAU * 4.6 + seed), quiet = name === "stand" || name === "back" || name === "offer" ? 1 : 0.35, wt = Math.sin(t * 0.83 + seed * 2.1) * idle * quiet, br = idle * 0.028 * Math.sin(t * 1.85 + seed) + sh * 0.055 * jig, kit = kitOf(P, name, ph, o1, z);
  const hy = o.headYaw ?? yaw + (kit.headYaw ?? 0), zz = o.z ?? 0, c0 = camera({ x: 0, y: 0, k: K, tilt: TILT });
  const build = (kt) => { const side = (lean + (kt.sideScr ?? 0)) * cy + (kt.side ?? 0) + wt * 0.7, fw = lean * sy + bow; return standing(P, { t, yaw, pos: [0, 0, zz], seed, pose: { root: add(kt.root, [0.03 * wt * z, 0, 0]), feet: kt.feet, roll: kt.roll, twist: kt.twist, legPole: kt.legPole, legPoles: kt.legPoles, side, pitch: (kt.pitch ?? 0) + fw * 0.4 + (kt.sideScr ?? 0) * -sy * 0.0, bend: (kt.bend ?? 0) + fw * 0.6 + sh * 2.2 * (1 + Math.sin(t * TAU * 1.15 + seed)), breath: kt.breath ?? 1, breathAmp: (kt.amp ?? br) * z, breathSh: (kt.amp ?? br + sh * 0.035 * jig) * z, hands: {}, head: { yaw: clamp(((hy - yaw + 540) % 360) - 180, -78, 78), tilt: clamp((o.roll ?? 0) * cy, -30, 30), nod: clamp((o.pitch ?? kt.headPitch ?? 0) * 0.6, -14, 24) } } }); };
  const st = build(kit); if (who === "hunter") st.legsOver = FRONT[name]; st.noLegs = o.legs === false || !!kit.noLegs; if (o.headArt) st.headArt = o.headArt; const lx = o.light?.from ? (Math.sign(o.light.from[0] - o.x) || 1) : typeof o.light === "number" ? o.light : 1;
  // the head's place on the screen: where the shot wants it at the reference moment; from there the body moves in a world that stands still
  const refKit = o.anchor === "now" ? kit : REF[name] !== undefined && ph !== REF[name] ? kitOf(P, name, REF[name], o1, z) : kit.rest !== undefined ? { ...kit, root: [0, kit.rest, kit.root[2]] } : kit, h = c0.px(solved(refKit === kit ? st : build(refKit)).J.head), Y = camY ?? o.y - h[1]; st.pos = [(o.x - h[0]) / K, (Y - (o.y - h[1])) / K, zz]; st._s = null; const hp = c0.px(solved(st).J.head), HX = hp[0], HY = hp[1] + Y;
  st.face = { expr: o.expr ?? (name === "sitSleep" ? "asleep" : "calm"), look: o.look, talk: o.talk ?? 0, blink: Math.max(o.blink ?? 0, idle > 0 && o.blink === undefined ? blinkAt(t, seed) : 0), wet: o.wet, hat: o.hat, tear: o.tear, tearSide: o.tearSide, light: lx, rim: o.rim ?? null, yaw: hy, roll: (o.roll ?? kit.headRoll ?? 0) + lean * 0.35 + 0.8 * wt + sh * 1.6 * jig, pitch: (o.pitch ?? kit.headPitch ?? 0) + sh * 1.6 * Math.sin(t * TAU * 4.6 + seed + 1), k: o.k, x: HX, y: HY - sh * 0.014 * jig * o.k };
  if (o.past) st.face.past = o.past;
  // the arms. his own side of a screen side
  const mine = (S) => ((cy >= -1e-6) === (S === "L") ? "R" : "L"), scrOf = (Q) => (mine("L") === Q ? "L" : "R"), over = {}, W = (v) => mv(Ry(yaw), v), used = {};
  const world = (x, y, zh) => [x / K, -((y - Y) / K) + zh * TILT, zh], solids = [], G = kit.gun && o.gun !== "none" ? { S: scrOf(kit.gun.own), ...kit.gun } : o.gun === "hand" ? { S: o.gunHand ?? "R", ang: 60 } : null, gLen = GUN * o.k;
  const lamp = o.lantern ? { S: o.lantern.hand ?? (kit.lamp ? scrOf(kit.lamp) : "L"), ...o.lantern } : null;
  for (const S of ["L", "R"]) {
    const Q = mine(S), sd = Q === "L" ? 1 : -1, H = o.hands?.[S], shd = solved(st).J["shoulder" + Q]; let a = kit.arms?.[Q]; if (!H?.at && !a && lamp?.S === S) a = { to: [sd * 0.2 * z, -1.0 * z, 1.0 * z], aim: [0, -0.5, 0.85], palm: [0, -1, 0], pose: "grip", swing: 20 }; if (!H?.at && !a && G?.S === S) a = { to: [sd * 0.18 * z, -1.45 * z, 0.75 * z], aim: [0, -0.3, 0.9], palm: [-sd, 0, 0], pose: "grip", swing: 20 };
    if (H?.at) {
      const zh = zz + (H.z ?? 0.75) * z, w = world(H.at[0], H.at[1], zh), ps = POSE[H.pose ?? "relax"] ?? H.pose, v = sub(w, shd), ai = H.aim ? unit([H.aim[0], -H.aim[1], H.aim[2] ?? 0.12]) : unit(add(unit(v), [0, -0.05, 0.1])), r0 = { p: w, aim: ai, pose: ps, to: H.to, u: H.u, swing: H.swing ?? 32, ...(H.palm ? { palm: unit(Array.isArray(H.palm) ? H.palm : PALM[H.palm]) } : {}), ...(H.side ? { side: H.side } : {}) };
      if (H.pole) { const q = mv(Ry(-yaw), [H.pole[0], -H.pole[1], H.pole[2] ?? 0]); r0.pole = [q[0] * sd, q[1], q[2]]; }
      const r = within(st, Q, r0); reach(st, Q, r.p, r); st.wanted = { ...(st.wanted ?? {}), [Q]: w }; over[Q] = H.over !== false; used[S] = true; continue;
    }
    const hangSpec = () => { const c = (kit.c ?? 0) * sd; hang(st, Q, { fwd: (0.08 + 0.42 * c) * z, bend: 0.5 + Math.abs(c) * 0.4 }); const g = st.hands[Q]; return { p: g.target, aim: g.aim, palm: g.palm, pose: "relax", swing: 25 }; };
    if (!a) { hangSpec(); continue; }
    const spec = (a) => {
      if (a.scr) { const zh = zz + (a.scr[2] ?? 0.5) * z, w = world(HX + a.scr[0] * o.k, HY + a.scr[1] * o.k, zh); return { p: w, aim: unit([a.aim[0], -a.aim[1], a.aim[2] ?? 0.1]), palm: a.palm && unit(a.palm), pose: a.pose, pole: a.pole, swing: a.swing ?? 25 }; }
      if (a.knee !== undefined) { const r = onThigh(st, Q, a.knee, { lift: (a.lift ?? 0.24) * z, side: a.inn ? -a.inn : 0.2, swing: a.swing ?? 14 }); return { ...r, pose: "rest", ...(a.inn ? { aim: unit(add(r.aim, W([-sd * 0.9, 0, 0]))) } : {}) }; }
      if (a.floor) return { p: [shd[0] + W([sd * a.floor[0] * z, 0, a.floor[1] * z])[0], st.pos[1] + 0.1 * z, shd[2] + W([sd * a.floor[0] * z, 0, a.floor[1] * z])[2]], aim: unit(W(a.aim)), palm: [0, -1, 0], pose: "palm", pole: [0.5, -0.2, -0.8] };
      if (a.fence) { const y = o.fenceY ?? o.y + 1.24 * o.k, zh = zz + 0.62 * z, g = S === "L" ? -1 : 1; return { p: world(o.x - 0.2 * o.k * 1 + g * 0.36 * o.k, y - 0.05 * o.k, zh), aim: unit([-0.35, -0.25, 0.8]), palm: [0, -1, 0.1], pose: "hold", pole: [0.8, -0.6, 0] }; }
      return { p: add(shd, W(a.to)), aim: unit(W(a.aim)), palm: a.palm && unit(W(a.palm)), pose: a.pose, pole: a.pole, swing: a.swing ?? 25 };
    };
    let r = spec({ ...a, fence: undefined }); const to = a.mixTo ? spec(a.mixTo) : a.fence ? spec({ fence: a.fence }) : a.to2 ? { ...r, p: add(shd, W(a.to2)), aim: unit(W([sd * 0.2, -0.5, 0.8])), palm: [0, -1, 0], pose: "relax", pole: [0.8, -0.6, -0.2] } : null, m = a.mixHang !== undefined ? a.mixHang : a.mix; let from = a.mixHang !== undefined ? hangSpec() : null;
    if (from || (to && m > 0)) { const A = from ?? r, B = from ? r : to; r = { p: L3(A.p, B.p, m), aim: unit(L3(A.aim, B.aim, m)), palm: unit(L3(A.palm ?? [0, -1, 0], B.palm ?? [0, -1, 0], m)), pose: A.pose, to: B.pose, u: m, swing: 25, pole: L3(A.pole ?? [0.4, -0.8, -0.4], B.pole ?? [0.4, -0.8, -0.4], m) }; }
    if (a.open) { r.to = "relax"; r.u = a.open; } const q = within(st, Q, r); reach(st, Q, q.p, q);
  }
  if (P.hang) braids(st, kit.drag ?? [0, 0, 0], o, z, t, yaw);
  // what they carry
  const J = () => solved(st), oid = P.id, handPx = (S) => gripPx(st, mine(S), camera({ x: 0, y: Y, k: K, tilt: TILT })), at = {}, still = { sign: () => 0, inside: () => 0 }, gz = (cam) => (cam.z(J().J.chest) + cam.z(J().J.pelvis)) / 2, facing = (cam) => cam.z(mv(J().Ru, [0, 0, 1])) > 0;
  if (G) { const free = G.throw && (o.phase ?? 0) > 0.6, g = G.at ? [HX + G.at[0] * o.k, HY + G.at[1] * o.k] : handPx(G.S), ang = o.gunAng ?? G.ang, q = { x: g[0], y: g[1], ang, len: gLen, flash: o.flash, open: o.gunOpen ?? G.open ?? 0 };
    if (free) { const f = Math.min(1.2, ((o.phase ?? 0) - 0.6) / 0.8), s0 = 1 / (1 + 2.4 * f); st0 ??= {}; Object.assign(q, { x: g[0], y: g[1] }); const rel = releaseAt(who, o, K, id, camY); q.x = rel[0] + (1.9 * f ** 0.8) * o.k * (o.throwX ?? 0.55); q.y = rel[1] - (3.6 * f ** 0.75 - 1.7 * f * f) * o.k; q.ang = 118 + 560 * f; q.len = gLen * s0; }
    const art = CO.gun(q); at.muzzle = art.at.muzzle; at.gunGrip = art.at.grip; at.gun = q; if (free) solids.free = art.svg; else { const w = J().J["wrist" + mine(G.S)]; solids.push({ id: oid + ".gun", by: `${oid}.${mine(G.S)}`, z: () => 0, ends: [[w, w]], svg: () => art.svg }); } }
  if (gunBack) { const a = (v) => add(J().J.chest, mv(J().Ru, mul(v, z))), mz = a([-0.86, 0.86, -0.46]), bt = a([0.56, -1.72, -0.42]); solids.push({ id: oid + ".gunBack", ...still, z: (cam) => gz(cam) + (facing(cam) ? -0.02 : 0.02), svg: (cam) => { const A = cam.px(bt), B = cam.px(mz), l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1; return CO.gun({ x: lerp(A[0], B[0], 0.3), y: lerp(A[1], B[1], 0.3), ang: Math.atan2(A[1] - B[1], B[0] - A[0]) / D2R, len: l, th: clamp(2.94 * o.k / l, 1, 1.7) }).svg; } }); }
  if (o.basket) solids.push({ id: oid + ".basket", ...still, z: (cam) => gz(cam) + (facing(cam) ? -0.02 : 0.02), svg: (cam) => { const q = cam.px(add(J().J.chest, mv(J().Ru, [0, 0.36 * z, -0.72 * z]))), e = cam.dir(mv(J().Ru, [0, 1, 0])); return CO.basket({ x: q[0], y: q[1], k: 1.2 * o.k, ang: -Math.atan2(e[0], -e[1]) / D2R }).svg; } });
  if (lamp) { const g = handPx(lamp.S), sw = (lamp.tilt ?? 0) + 2.2 * Math.sin(t * 1.9 + seed) * idle + (name === "run" ? 14 * Math.sin(TAU * (o.step ?? 0) * 2) : name === "walk" ? 6 * Math.sin(TAU * (o.step ?? 0)) : 0), a = CO.lantern({ x: g[0], y: g[1] - 0.0 * o.k, k: o.k, lit: lamp.lit ?? 1, t, tilt: sw }), w = J().J["wrist" + mine(lamp.S)]; at.flame = a.at.flame; at.lanternFoot = a.at.foot; solids.push({ id: oid + ".lantern", by: `${oid}.${mine(lamp.S)}`, z: () => 0, ends: [[w, w]], svg: () => a.svg }); }
  at.ground = Y - st.pos[1] * K + zz * K * TILT; return { who, o, st, mine, over, z, lx, Y, solids, extra: at };
}
let st0 = null; void st0;
const releaseAt = (who, o, K, id, camY) => { const u = setUp(who, { ...o, phase: 0.6 }, K, id, camY); return u.extra.gunGrip; };
function gripPx(st, Q, cam) { const h = st.hands[Q], g = gripOf(h.pose, h), hl = st.P.handLen; return cam.px(sub(add(solved(st).J["wrist" + Q], mul(h.aim, g[0] * hl)), mul(h.thumb, g[1] * hl))).slice(0, 2); }
// the two braids: from behind the ears over the shoulders, blown by the movement; the hem of the dress goes with them
function braids(st, drag, o, z, t, yaw) {
  const s = solved(st), P = st.P, N = 7, w = o.wind ?? [0, 0], d = add(mv(Ry(yaw), mul(drag, 1)), [w[0], -w[1], 0]), y0 = P.prop.shoulder + 0.1 * z; st.swing = { braid: P.hang.map((H, i) => {
    const g = i ? 1 : -1, root = add(s.J.head, mv(s.Rh, mul(H.root, z))), rh = P.prop.head + H.root[1] * z, sg = H.len / (N - 1), raw = Array.from({ length: N }, (_, j) => { const u = j / (N - 1), y = rh - u * H.len, at = surf(st, Math.min(y, y0), g * lerp(H.phi[0], H.phi[1], u), H.r * 0.9).p, base = y > y0 ? L3(root, at, sm(0, 1, (rh - y) / (rh - y0 + 0.01))) : at, sw = (0.05 * Math.sin(t * 2.3 + i * 1.7 + u * 1.4)) * (o.idle ?? 1); return add(base, mul(add(d, [sw, 0, sw * 0.4]), H.len * u ** 1.25)); });
    const out = [root]; for (let j = 1; j < N; j++) out.push(add(out[j - 1], mul(unit(sub(raw[j], raw[j - 1])), sg))); return out; }), skirt: { o: [d[0] * 0.3 * z, 0, d[2] * 0.3 * z], tw: 3 * Math.sin(t * 1.3), fl: clamp(d[1] * 0.9) } };
}
function points(u, cam, head) {
  const { st, mine } = u, J = solved(st).J, px = (p) => cam.px(p).slice(0, 2), at = { ...head, chest: px(J.chest) }, miss = {}, hl = st.P.handLen;
  for (const S of ["L", "R"]) { const Q = mine(S), h = st.hands[Q], g = gripOf(h.pose, h), w = J["wrist" + Q], grip = sub(add(w, mul(h.aim, g[0] * hl)), mul(h.thumb, g[1] * hl)); at["hand" + S] = px(grip); for (const [n, j] of [["shoulder", "shoulder"], ["elbow", "elbow"], ["wrist", "wrist"], ["hip", "hip"], ["knee", "knee"], ["foot", "ball"]]) at[n + S] = px(J[j + Q]); at["aim" + S] = (() => { const d = cam.dir(h.aim); return Math.atan2(d[1], d[0]) / D2R; })(); if (st.wanted?.[Q]) { const a = px(st.wanted[Q]), b = at["hand" + S]; miss[S] = R1(Math.hypot(a[0] - b[0], a[1] - b[1])); } }
  return { at, miss };
}
const armsOnly = (P) => ({ ...P, draw(st, cam) { const r = P.draw(st, cam); return { ...r, lower: "", torso: "", headBack: "", hairMid: "", headFront: "" }; } });
// the same paths in fewer characters
const tight = (svg) => svg.replace(/ d="([^"]+)"/g, (m, d) => ` d="${d.replace(/(^|[^\d.])0\.(?=\d)/g, "$1.").replace(/ ?, ?/g, " ").replace(/([a-zA-Z]) /g, "$1").replace(/ (?=[-a-zA-Z])/g, "").replace(/(c[^a-zA-Z]+)(?=c)/g, "$1").replace(/(?<=c[^a-zA-Z]*)c(-?)/g, (q, n) => (n ? "-" : " ")).replace(/(\.\d+) (?=\.)/g, "$1")}"`);
const finish = (u, r) => { Object.assign(r.at, u.extra); return r; };
export function person(who, o = {}) {
  return lit(o.light, () => {
    const u = setUp(who, o, o.k), { st } = u, cam = camera({ x: 0, y: u.Y, k: o.k, tilt: TILT, lt: u.lx }); let head = {}; const draw = st.P.head; st.P.head = (a, b) => { const h = draw(a, b); head = h.at ?? {}; return h; };
    const fin = (s) => tight(once(slim(o.rim ? rimmed(s, o.rim, 0.02 * o.k * u.lx) : s))); st.hide = { L: !!u.over.L, R: !!u.over.R }; const front = fin(scene([st], u.solids, cam).svg) + (u.solids.free ?? ""); let hands = ""; const { at, miss } = points(u, cam, head);
    if (u.over.L || u.over.R) { const s2 = { ...st, P: armsOnly({ ...st.P, head: () => ({ back: "", front: "", at: {} }) }), hide: { L: !u.over.L, R: !u.over.R } }; hands = fin(scene([s2], u.solids.filter((q) => q.by), cam).svg); }
    return finish(u, { back: "", front, hands, svg: front + hands, at, miss });
  });
}
export function group(L) {
  const K = L[0].k; return lit(L[0].light, () => {
    const name = (o, i) => (L.findIndex((q) => q.who === o.who) === i ? o.who : o.who + i), Y = Math.max(...L.map((o, i) => setUp(o.who, { ...o, hands: undefined }, K, name(o, i)).Y)), us = L.map((o, i) => setUp(o.who, o, K, name(o, i), Y)), cam = camera({ x: 0, y: Y, k: K, tilt: TILT, lt: us[0].lx }), heads = us.map(() => ({})); us.forEach((u, i) => { const d = u.st.P.head; u.st.P.head = (a, b) => { const h = d(a, b); heads[i] = h.at ?? {}; return h; }; });
    let svg = scene(us.map((u) => u.st), us.flatMap((u) => u.solids), cam).svg; svg = tight(once(slim(L[0].rim ? rimmed(svg, L[0].rim, 0.02 * K * us[0].lx) : svg))); return { back: "", front: svg, hands: "", svg, people: us.map((u, i) => finish(u, points(u, cam, heads[i]))) };
  });
}
