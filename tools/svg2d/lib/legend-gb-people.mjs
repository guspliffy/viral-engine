// Nobody touches her neck: THE PEOPLE for the shot writer: mother, husband, sheriff, girl, six mourners. You name the head's place on the screen (GP.VIEWS) and what they do; body, arms, clothes, breath and blinks follow. K1, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as PP from "./legend-gb-people.mjs";      per frame first: GB.resetIds(); PP.resetIds(); GB.mood(..)
//   const m = PP.person("mother" | "husband" | "sheriff" | "girl" | "guest", o) -> { back, front, hands, svg, at, miss }      DRAW: p.front, coffin / bed rail / Clara, p.hands (= the arms you gave a place); svg = all
//   o.x, o.y, o.k   HEAD CENTRE on the screen and px per head: [x, y, k] = GP.VIEWS.COFFIN.people.mother.   Feet: mother y + 4.2 k, husband y + 5.1 k, sheriff y + 4.8 k, girl y + 4.5 k
//   o.wear          mother "day" (black, shawl) | "night" (nightgown, plait) | "green" | "coat" (28, 29);  husband "coat" | "shirt" (11, 15, 16) | "wedding" | "prison";  girl "apron" | "wedding" (wreath);  guest: o.n 0..5
//   o.hat, o.hatLift 0..1 (husband 7), sheriff o.hat: false (28, 30).   o.bonnet (mother 7).   o.shawl: false = without the shawl
//   o.yaw           body, deg: 0 faces us, + = faces screen right, 90 profile, 180 from behind.   o.headYaw: the HEAD's own screen yaw (not added), default = yaw. Keep it within 75 of the body.
//   o.pitch (+ looks down, -26..26)  o.roll (+ tips clockwise)      o.lean deg sideways, + = toward screen right      o.bow deg forward
//   o.pose          "stand" | "sit" | "walk" | "tiptoe" (o.step = phase, 1 = two steps; his walk: o.stride 1.1) | "kneel"      o.legs: false = nothing below the waist
//   o.expr o.look [x, y] o.talk o.blink o.tear o.out: names in folklore/cast/gb-heads.mjs.  A change is ALWAYS { from, to, u }
//   o.hands         { L: {..}, R: {..} }  L / R = SCREEN left / right.  { at: [x, y] the grip | "brim" (his hat), z: hh toward us (default .75, in front of the body), pose: "relax" | "grip" | "flat" | "push" | "point" | "fist" | "hold", aim: [dx, dy, dz] way of the fingers on the screen,
//                   palm: "down" | "up" | "us" | "away" | [x, y, z], swing: elbow, 0 hangs .. 90 out, pole: [x, y, z] screen way of the elbow, over: false = sorted by depth into `front`, e.g. a hand behind the own back,
//                   held: "hanky" | "hat" | (q = { x, y, k, ang }) -> svg: lies between palm and thumb (candle, scarf, spade) }      A hand without at hangs. Arm too short: miss.L / miss.R px (> 12 = move something)
//   o.grief: true   mother: both hands press the handkerchief to her face (1, 2); give no hands
//   o.scarf(q = { throat, neckTop, w (width of the neck, px), k, yaw, roll }) -> svg: drawn over the dress and under the chin and the hands (K0's blue scarf). Or draw it yourself at at.throat
//   o.light { from: [x, y], col, a 0..1 } side and colour of the light      o.rim colour = hard light edge on the side away from it      o.shake 0..1 laughing or sobbing shoulders      o.idle 0..1 breath, blinks, weight (1)      o.t seconds, o.seed
//   at (screen px)  crown top chin mouth eyeL eyeR nose neckTop throat | chest shoulderL R elbowL R handL R (grips) wristL R hipL R kneeL R footL R (L / R = SCREEN side)
//   PP.group([{ who, ...o }, ...]) -> { front, hands: "", svg, people: [{ at, miss }] }   people who touch: one scene, arms sorted by real depth; give each o.z (hh toward us) and the hands real z
//   CLOSE-UPS, all -> { back, front, svg, at }; back goes under the thing they hold, front over it. x, y default to the places of GP
//     thumb({ press 0..1, x, y = the knot })                              4: his thumb on the knot            wrist({ u, x, y = where her fingers stop })     3: u 0 .. .5 she reaches, .5 he has her wrist, 1 he holds it
//     liftOff({ u, x, y = the coffin edge })                              6: lobe by lobe, u .33 .66 1        fists({ open 0..1 })                            12: on the quilt
//     brush({ u 0..1 down the stroke, stuck 0..1, from, to })             17, 18: at.tip = the bristles       fromBehind({ u, pull 0..1, x, y, k = the bow }) 22, 23: at.fingers = [end of the bow, the other hand]
//     grab({ u, x, y = the scarf })  27: closes at .5, gone at 1 (at.grip)                                    underQuilt({ t, look, shut })                   10
//   Ranges proven: yaw -90..90 and 130..180. Weight a person 60 to 90 KB. Good starting poses: legend-gb-people-proof.mjs
// ===================================================================
import * as GB from "./legend-gb-look.mjs";
import * as GP from "./legend-gb-plan.mjs";
import { camera, scene, solved, reach, within, surf, resetIds as figIds } from "./folklore/base/figure.mjs";
import { standing, hang, footAt } from "./folklore/base/stand.mjs";
import "./folklore/base/moves.mjs";   // first, or the base imports itself in a circle
import { walkPose } from "./folklore/base/moves-ground.mjs";
import { gripOf } from "./folklore/base/limbs.mjs";
import { logArm, logHand } from "./limbs.mjs";
import { MAKE } from "./folklore/base/people/greenbrier.mjs";
import { blinkAt, curve, brush as pen, hatArt, HEAD, motherHead, skinOf } from "./folklore/cast/gb-heads.mjs";
import { add, sub, mul, unit, mv, Ry } from "./kit/skeleton.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = GB, D2R = Math.PI / 180, TAU = Math.PI * 2, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const resetIds = figIds;
export { hatArt };
const TILT = 0.12, SEED = { mother: 1, husband: 4, sheriff: 7, girl: 2 };
const PALM = { down: [0, -1, 0.1], up: [0, 1, 0.1], us: [0, 0, 1], away: [0, 0, -1] }, POSE = { relax: "relax", grip: "grip", flat: "palm", push: "palm", point: "pointUp", fist: "fist", rest: "rest", hold: "hold", cover: "cover" };
const LIT = ["skin", "skinL", "white", "night", "nightL", "shawl", "shawlL", "green", "greenL", "black", "blackL", "coat", "coatL", "vest", "collar", "hairM", "hairML", "hairHL", "hairS", "hairSL", "hairG", "hairGL", "brown", "brownL", "hat", "apron", "apronL", "blouse", "bride", "brideL", "prison", "prisonL"];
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

// ---------- one person set up in the world. K = px per hh of the scene's camera
function setUp(who, o, K, id, camY) {
  const z = o.k / K, P = MAKE[who]({ id: id ?? (who === "guest" ? `guest${o.n ?? 0}` : who), size: z, wear: o.wear, n: o.n, shawl: o.shawl }), p = P.prop, t = o.t ?? 0, seed = o.seed ?? SEED[who] ?? 11 + (o.n ?? 0) * 1.7, idle = o.idle ?? 1, yaw = o.yaw ?? 0, hy = o.headYaw ?? yaw, sh = clamp(o.shake ?? 0), lean = o.lean ?? 0, bow = o.bow ?? 0, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), pose = o.pose ?? "stand";
  const jig = Math.sin(t * TAU * 4.6 + seed), wt = Math.sin(t * 0.83 + seed * 2.1) * idle, side = lean * cy + wt * 0.7, fw = lean * sy + bow, br = idle * 0.028 * Math.sin(t * 1.85 + seed) + sh * 0.055 * jig;
  const S0 = { side, pitch: fw * 0.4, bend: fw * 0.6 + sh * 2.2 * (1 + Math.sin(t * TAU * 1.15 + seed)), breath: 1, breathAmp: br * z, breathSh: (br + sh * 0.035 * jig) * z }; let kit;
  if (pose === "sit") { const f = (x) => ({ ball: [x, 0, (p.hip - p.knee) + 0.47 * p.foot], planted: true, yaw: Math.sign(x) * 8 }); kit = { root: [0, p.knee + 0.3 * z, 0], feet: { L: f(p.hw * 1.4), R: f(-p.hw * 1.4) }, legPole: [0.25, 0.9, 0.6] }; }
  else if (pose === "walk") { const w = walkPose(P, o.step ?? 0, { stride: o.stride }); kit = { root: w.root, feet: w.feet, roll: w.roll, twist: w.twist, c: w.c }; S0.pitch += w.pitch; S0.bend += w.bend; }
  else if (pose === "tiptoe") { const w = walkPose(P, o.step ?? 0, { stride: 0.7 }), up = (f) => ({ ...f, pitch: Math.max(34, f.pitch), planted: f.planted }); kit = { root: [w.root[0], w.root[1] - 0.05 * p.hip, 0], feet: { L: up(w.feet.L), R: up(w.feet.R) }, roll: w.roll * 0.5, legPole: [0.12, 0, 1], c: w.c * 0.4 }; S0.bend += 9; S0.pitch += 4; }
  else if (pose === "kneel") { const sL = p.knee - p.ankle, f = (x) => ({ ball: [x, 0.02 * z, -sL * 0.98 - 0.1 * z], planted: false, pitch: 72 }); kit = { root: [0, (p.hip - p.knee) * 0.985 + 0.14 * z, 0], feet: { L: f(p.hw * 1.2), R: f(-p.hw * 1.2) }, legPole: [0.1, -0.2, 1] }; }
  else kit = { root: [0.03 * wt * z, p.hip - 0.02 * z, 0], feet: { L: footAt(p, p.hw * 1.25), R: footAt(p, -p.hw * 1.25) } };
  const st = standing(P, { t, yaw, seed, pose: { ...kit, ...S0, hands: {}, head: { yaw: clamp(((hy - yaw + 540) % 360) - 180, -78, 78), tilt: clamp(((o.roll ?? 0) - lean * 0.6) * cy, -30, 30), nod: clamp((o.pitch ?? 0) * 0.5, -14, 14) } } });
  st.noLegs = o.legs === false; if (o.headArt) st.headArt = o.headArt; const lx = o.light?.from ? (Math.sign(o.light.from[0] - o.x) || 1) : typeof o.light === "number" ? o.light : 1;
  st.face = { expr: o.expr ?? "calm", look: o.look ?? [0, 0], talk: o.talk ?? 0, blink: Math.max(o.blink ?? 0, idle > 0 && o.blink === undefined ? blinkAt(t, seed) : 0), tear: o.tear, tearSide: o.tearSide, out: o.out, ...(o.hat !== undefined ? { hat: o.hat } : {}), hatLift: o.hatLift ?? 0, ...(o.bonnet !== undefined ? { bonnet: o.bonnet } : {}), ...(o.hair ? { hair: o.hair } : {}), ...(o.wreath !== undefined ? { wreath: o.wreath } : {}), light: lx, rim: o.rim ?? null, yaw: hy, roll: (o.roll ?? 0) + lean * 0.35 + 0.8 * wt + sh * 1.6 * jig, pitch: (o.pitch ?? 0) + sh * 1.6 * Math.sin(t * TAU * 4.6 + seed + 1), k: o.k, x: o.x + wt * 0.004 * o.k, y: o.y - sh * 0.014 * jig * o.k, bodyYaw: yaw };
  if (o.past) st.face.past = o.past;
  // put the head where the shot wants it
  const c0 = camera({ x: 0, y: 0, k: K, tilt: TILT }), zz = o.z ?? 0; st.pos = [0, 0, zz]; st._s = null; const h = c0.px(solved(st).J.head); const Y = camY ?? o.y - h[1]; st.pos = [(o.x - h[0]) / K, (Y - (o.y - h[1])) / K, zz]; st._s = null;   // feet stay near world y 0: the cloth of the base knows the floor there
  const want = { ...(o.hands ?? {}) };
  // the plait lies over her left shoulder; the hem swings a little after the feet
  if (P.hang) { const s = solved(st), g = 1, W = (v) => add(s.J.head, mv(s.Rh, mul(v, z))), sw = (0.02 * Math.sin(t * 1.3 + seed) + 0.05 * Math.sin((o.step ?? 0) * TAU * 2)) * idle * z, on = (h, f, e, u) => add(surf(st, h, f, e * z).p, mul(s.Rl[0] ? [1, 0, 0] : [1, 0, 0], sw * u)), hS = p.shoulder, raw = [W([0.24 * g, 0.2, -0.24]), W([0.36 * g, 0.42, -0.06]), on(hS - 0.06 * z, 62, 0.16, 0), on(hS - 0.24 * z, 40, 0.11, 0.1), on(hS - 0.55 * z, 32, 0.09, 0.4), on(hS - 0.9 * z, 29, 0.09, 1)].map((q, i) => (i < 2 ? [q[0], 2 * s.J.head[1] - q[1], q[2]] : q));
    const len = [0]; for (let i = 1; i < raw.length; i++) len.push(len[i - 1] + Math.hypot(...sub(raw[i], raw[i - 1]))); const B = Array.from({ length: 13 }, (_, j) => { const d = len.at(-1) * j / 12; let i = 0; while (i < raw.length - 2 && len[i + 1] < d) i++; const u = (d - len[i]) / (len[i + 1] - len[i]), c = (n) => raw[clamp(n, 0, raw.length - 1)], [a, b, e, f] = [c(i - 1), c(i), c(i + 1), c(i + 2)]; return [0, 1, 2].map((q) => 0.5 * (2 * b[q] + (e[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * e[q] - f[q]) * u * u + (3 * b[q] - a[q] - 3 * e[q] + f[q]) * u ** 3)); });
    P.hang = { ...P.hang, len: len.at(-1) }; st.swing = { braid: [B] }; }
  if (P.skirt) { const c = Math.sin((o.step ?? 0) * TAU), wk = pose === "walk" || pose === "tiptoe" ? 1 : 0, back = mv(Ry(yaw), [0.05 * c * wk + 0.012 * Math.sin(t * 0.9 + seed) * idle, 0, -0.09 * wk]); st.swing = { ...(st.swing ?? {}), skirt: { o: mul(back, z), tw: 4 * c * wk + 0.8 * Math.sin(t * 0.7 + seed) * idle, fl: 0.12 * wk * Math.abs(c) } }; }
  if (o.grief) for (const S of ["L", "R"]) { const g = S === "L" ? -1 : 1, sob = Math.sin(t * TAU * 1.15 + seed) * 0.012, X = o.x + Math.sin(hy * D2R) * 0.36 * o.k; want[S] ??= { at: [X + g * 0.13 * o.k, o.y + (0.24 + sob) * o.k], z: 0.62 * Math.cos(hy * D2R) + 0.12, pose: "cover", aim: [-g * 0.3, -1, 0.05], palm: [g * 0.35, 0, -1], pole: [g * 0.75, 0.9, 0.2] }; }
  for (const S of ["L", "R"]) if (want[S]?.at === "brim") { const h = HEAD[who]({ ...st.face, ...(who === "guest" ? { n: o.n } : {}) }).at; want[S] = { pose: "hold", aim: [S === "L" ? 0.75 : -0.75, -0.55, 0.1], palm: "us", ...want[S], at: h["brim" + S] ?? [o.x, o.y] }; }
  // the arms. his own side of a screen side
  const mine = (S) => ((cy >= -1e-6) === (S === "L") ? "R" : "L"), over = {}, F = (v) => mv(Ry(yaw), v);
  for (const S of ["L", "R"]) {
    const Q = mine(S), sd = Q === "L" ? 1 : -1, H = want[S], J = solved(st).J, shd = J["shoulder" + Q];
    if (!H?.at) {
      { const c = (kit.c ?? 0) * sd; hang(st, Q, { fwd: (0.08 + 0.46 * c) * z + (pose === "tiptoe" ? 0.16 * z : 0), bend: pose === "tiptoe" ? 1.6 : 0.5 + Math.abs(c) * 0.4 }); }
      continue;
    }
    const zh = zz + (H.z ?? 0.75) * z, p = [H.at[0] / K, -((H.at[1] - Y) / K) + zh * TILT, zh], ps = POSE[H.pose ?? "relax"] ?? H.pose, v = sub(p, shd), a = H.aim ? unit([H.aim[0], -H.aim[1], H.aim[2] ?? 0.12]) : unit(add(unit(v), [0, -0.05, 0.1])), r0 = { p, aim: a, pose: ps, to: H.to, u: H.u, swing: H.swing ?? 32, ...(H.palm ? { palm: unit(Array.isArray(H.palm) ? H.palm : PALM[H.palm]) } : {}), ...(H.side ? { side: H.side } : {}) };
    if (H.pole) { const w = mv(Ry(-yaw), [H.pole[0], -H.pole[1], H.pole[2] ?? 0]); r0.pole = [w[0] * sd, w[1], w[2]]; }
    const r = within(st, Q, r0); reach(st, Q, r.p, r); st.wanted = { ...(st.wanted ?? {}), [Q]: p }; over[Q] = H.over !== false;
    if (H.held) { const hq = Q; st.hands[hq].held = (cam) => { const s2 = solved(st), h = st.hands[hq], g = gripOf(h.pose, h), w = s2.J["wrist" + hq], hl = P.handLen, q = cam.px(sub(add(w, mul(h.aim, g[0] * hl)), mul(h.thumb, g[1] * hl))), d = cam.dir(h.aim), a = { x: q[0], y: q[1], k: o.k, ang: Math.atan2(d[1], d[0]) / D2R, t, S }; return typeof H.held === "function" ? H.held(a) : H.held === "hanky" ? hankyHung(a) : H.held === "hat" ? hatArt(who, { x: a.x, y: a.y + 0.1 * o.k, k: o.k, yaw, pitch: 24, light: lx }) : ""; }; }
  }
  return { who, o, st, mine, over, z, lx, Y };
}
function points(u, cam, head) {
  const { st, mine } = u, J = solved(st).J, px = (p) => cam.px(p).slice(0, 2), at = { ...head, chest: px(J.chest) }, miss = {}, hl = st.P.handLen;
  for (const S of ["L", "R"]) { const Q = mine(S), h = st.hands[Q], g = gripOf(h.pose, h), w = J["wrist" + Q], grip = sub(add(w, mul(h.aim, g[0] * hl)), mul(h.thumb, g[1] * hl)); at["hand" + S] = px(grip); for (const [n, j] of [["shoulder", "shoulder"], ["elbow", "elbow"], ["wrist", "wrist"], ["hip", "hip"], ["knee", "knee"], ["foot", "ball"]]) at[n + S] = px(J[j + Q]); at["aim" + S] = (() => { const d = cam.dir(h.aim); return Math.atan2(d[1], d[0]) / D2R; })(); if (st.wanted?.[Q]) { const a = px(st.wanted[Q]), b = at["hand" + S]; miss[S] = R1(Math.hypot(a[0] - b[0], a[1] - b[1])); } }
  return { at, miss };
}
const armsOnly = (P) => ({ ...P, draw(st, cam) { const r = P.draw(st, cam); return { ...r, lower: "", torso: "", headBack: "", hairMid: "", headFront: "" }; } });
// what every head brings along: the points of the head, the scarf round the neck, the true throat
function tie(u, cam) {
  const { st, o } = u, got = {}, s = solved(st), z = o.k / cam.k, px = (v) => cam.px(add(s.J.neck, mv(s.Ru, mul(v, z)))).slice(0, 2), throat = px([0, 0.02, 0.17]), d = st.P.head; if (o.scarf) st.neckArt = (at) => o.scarf({ ...at, throat, w: 2 * st.P.neckR * cam.k, k: o.k, yaw: o.yaw ?? 0, roll: (o.lean ?? 0) * 0.6 });
  st.P.head = (a, b) => { const h = d(a, b); Object.assign(got, h.at ?? {}, { throat }); return h; }; return got;
}
export function person(who, o = {}) {
  return lit(o.light, () => {
    const u = setUp(who, o, o.k), { st } = u, cam = camera({ x: 0, y: u.Y, k: o.k, tilt: TILT, lt: u.lx }), head = tie(u, cam);
    const fin = (s) => slim(o.rim ? rimmed(s, o.rim, 0.02 * o.k * u.lx) : s); st.hide = { L: !!u.over.L, R: !!u.over.R }; let front = fin(scene([st], [], cam).svg), hands = ""; const { at, miss } = points(u, cam, head);
    if (u.over.L || u.over.R) { const s2 = { ...st, P: armsOnly({ ...st.P, head: () => ({ back: "", front: "", at: {} }) }), hide: { L: !u.over.L, R: !u.over.R } }; hands = fin(scene([s2], [], cam).svg); }
    if (o.grief) hands = hankyPressed([(at.handL[0] + at.handR[0]) / 2, (at.handL[1] + at.handR[1]) / 2], o.k, o.t ?? 0, u.lx) + hands;
    front = once(front); hands = once(hands); return { back: "", front, hands, svg: front + hands, at, miss };
  });
}
export function group(L) {
  const K = L[0].k; return lit(L[0].light, () => {
    const key = (o) => (o.who === "guest" ? `guest${o.n ?? 0}` : o.who), name = (o, i) => (L.findIndex((q) => key(q) === key(o)) === i ? key(o) : key(o) + "b" + i), Y = Math.max(...L.map((o, i) => setUp(o.who, { ...o, hands: undefined, grief: false }, K, name(o, i)).Y)), us = L.map((o, i) => setUp(o.who, o, K, name(o, i), Y)), cam = camera({ x: 0, y: Y, k: K, tilt: TILT, lt: us[0].lx }), heads = us.map((u) => tie(u, cam));
    const cloth = us.filter((u) => u.o.grief).map((u) => { const q = solved(u.st).J, a = q.wristL, b = q.wristR; return { id: "hanky", by: `${u.st.P.id}.${a[2] < b[2] ? "L" : "R"}`, ends: [[a, a]], svg: (c) => { const { at } = points(u, c, {}); return hankyPressed([(at.handL[0] + at.handR[0]) / 2, (at.handL[1] + at.handR[1]) / 2], u.o.k, u.o.t ?? 0, u.lx); } }; });
    let svg = scene(us.map((u) => u.st), cloth, cam).svg; svg = once(slim(svg)); if (L[0].rim) svg = rimmed(svg, L[0].rim, 0.02 * K * us[0].lx); return { back: "", front: svg, hands: "", svg, people: us.map((u, i) => points(u, cam, heads[i])) };
  });
}

// ---------- the handkerchief
const clothArt = (P, cor, k, folds, lt = 1) => { const id = uid("n"), D = curve(P, cor), lw = Math.max(3, 0.02 * k); return `<defs><path id="${id}" d="${D}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${M.linenS}" stroke="${INK}" stroke-width="${R1(lw * 2)}" stroke-linejoin="round"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(0.03 * k * lt)}" y="${R1(-0.025 * k)}" fill="${M.linenL}"/>${folds}</g>`; };
function hankyPressed([x, y], k, t, lt) {
  const j = 0.008 * Math.sin(t * 7.2), T = ([a, b]) => [x + a * k, y + (b + (b > 0.2 ? j : 0)) * k], F = (L, w, c) => pen(L.map(T), L.map((_, i) => w * k * [0.2, 1, 0.8, 0.1][Math.min(3, i)]), c);
  return clothArt([[0.02, -0.36], [0.17, -0.25], [0.36, -0.2], [0.31, -0.02], [0.37, 0.14], [0.2, 0.22], [0.17, 0.4], [0.07, 0.34], [-0.02, 0.52], [-0.12, 0.36], [-0.22, 0.42], [-0.22, 0.2], [-0.37, 0.12], [-0.3, -0.04], [-0.35, -0.2], [-0.16, -0.25]].map(T), [0, 2, 4, 6, 8, 10, 12, 14], k, F([[0.0, -0.3], [0.03, -0.12], [0.0, 0.06], [0.03, 0.3]], 0.02, M.linenS) + F([[0.14, -0.2], [0.11, 0.0], [0.16, 0.2], [0.15, 0.34]], 0.024, M.linenS) + F([[-0.14, -0.2], [-0.1, 0.02], [-0.15, 0.2], [-0.14, 0.36]], 0.022, M.linenS) + F([[-0.05, 0.1], [-0.04, 0.24], [-0.02, 0.36], [-0.02, 0.48]], 0.012, mix(M.linenS, INK, 0.4)) + F([[0.28, -0.16], [0.24, -0.04], [0.28, 0.06], [0.3, 0.12]], 0.012, mix(M.linenS, INK, 0.4)) + F([[-0.27, -0.14], [-0.24, -0.02], [-0.28, 0.08], [-0.3, 0.1]], 0.012, mix(M.linenS, INK, 0.4)), lt);
}
function hankyHung({ x, y, k, t }) {
  const s = 0.014 * Math.sin(t * 1.7), T = ([a, b]) => [x + (a + s * clamp(b * 3)) * k, y + b * k], F = (L, w, c) => pen(L.map(T), L.map((_, i) => w * k * [0.2, 1, 0.8, 0.1][i]), c);
  return clothArt([[-0.07, -0.13], [0.03, -0.17], [0.1, -0.1], [0.12, 0.1], [0.2, 0.36], [0.12, 0.34], [0.07, 0.5], [-0.01, 0.4], [-0.09, 0.46], [-0.13, 0.32], [-0.2, 0.28], [-0.13, 0.08]].map(T), [1, 4, 6, 8, 10], k, F([[0.02, -0.1], [0.04, 0.1], [0.03, 0.26], [0.07, 0.44]], 0.022, M.linenS) + F([[-0.04, -0.05], [-0.06, 0.12], [-0.06, 0.26], [-0.09, 0.4]], 0.02, M.linenS) + F([[0.07, 0.0], [0.1, 0.14], [0.13, 0.26], [0.16, 0.34]], 0.011, mix(M.linenS, INK, 0.4)));
}
