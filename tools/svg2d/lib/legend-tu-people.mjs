// The doll in the hut: THE THREE PEOPLE for the shot writer: the master, the second man, the boy. You name the head's place on the screen (TP.VIEWS) and what they do; body, arms, clothes, breath and blinks follow. K1, 23 Dec 2026.
// ============================== USAGE ==============================
//   import * as PP from "./legend-tu-people.mjs";      per frame first: TU.resetIds(); PP.resetIds(); TU.mood(..)
//   const m = PP.person("master" | "second" | "boy", o) -> { back, front, hands, svg, at, miss }      DRAW: p.back, p.front, table, p.hands (hands = the arms that lie over the table, the doll, a neighbour); svg = all three
//   o.x, o.y, o.k   HEAD CENTRE on the screen and px per head: [x, y, k] = TP.VIEWS.TABLE.people.master
//   o.yaw           body, deg: 0 faces us, + = faces screen right, 90 profile, 180 from behind.   o.headYaw: the HEAD's own screen yaw (not added), default = yaw. Keep it within 75 of the body.
//   o.pitch (+ looks down, -26..26)  o.roll (+ tips clockwise)      o.lean deg sideways, + = toward screen right      o.bow deg forward
//   o.pose          "stand" | "sit" | "walk" | "tiptoe" (o.step = phase, 1 = two steps) | "kneel"      o.legs: false = no legs (always so with o.table)      o.barefoot (men, 23-24)
//   o.expr o.look [x, y] o.talk o.blink o.thin (0..1, from shot 16 on) o.gulp o.hat o.tear o.out: see folklore/cast/tu-heads.mjs.   MASTER swallowing: gulp in the whole shot, pitch -18
//   o.hands         { L: {..}, R: {..} }  L / R = SCREEN left / right.  { at: [x, y] the grip, z: hh toward us (default .75, in front of the body), pose: "relax" | "grip" | "flat" | "push" | "point" | "fist", aim: [dx, dy, dz] way of the fingers on the screen,
//                   palm: "down" | "up" | "us" | "away" | [x, y, z], swing: elbow, 0 hangs .. 90 out, pole: [x, y, z] screen way of the elbow, over: false = sorted by depth into `front`, e.g. a hand behind the own back }
//                   A hand without at hangs, or lies on the table: o.table = the table's back edge, screen y (TP.VIEWS.X.tableBack). An arm too short stops softly: miss.L / miss.R = px it lacks (> 12 = move the target or the person).
//   o.light { from: [x, y], col, a 0..1 } side and colour of the light      o.rim colour = hard light edge on the side away from it      o.shake 0..1 laughing shoulders      o.idle 0..1 breath, blinks, weight (1)      o.t seconds, o.seed
//   o.headArt(a) -> { back, front, at } another head (a = x, y, k, yaw, pitch, roll, look, blink, t); o.doll: true = cloth mittens + neck; o.strawCuffs: true = straw at cuffs and collar      (32, 33)
//   at (screen px)  crown top chin mouth eyeL eyeR nose neckTop throat | chest shoulderL R elbowL R handL R (grips) wristL R hipL R kneeL R footL R (L / R = SCREEN side)
//   PP.group([{ who, ...o }, ...]) -> { front, hands: "", svg, people: [{ at, miss }] }   people who touch (26, 28): one scene, arms sorted by real depth; give each o.z (hh toward us) and the hands real z: a hand on a shoulder = z of that person + .1
//   PP.shadowMan(who, o + { col, a }) -> svg   the same call as a flat shadow on a wall (2)
//   CLOSE-UPS      PP.bigFoot({ x, y (ball of the foot on the rung), k 400, t, straw 0..1 }) -> { svg, at.cuff, at.toe }      the rung belongs to the set, draw it before
//                  PP.fourHands({ t, u 0..1 ashamed, light 0..1, x, y }) -> { svg, at }      PP.snatch({ u 0..1, bread: [x, y], t }) -> { back, front, at }: bread is drawn between back and front, at.bread moves with them from u .7
//   PP.straw(p, ang, n, len, k, seed, t) -> svg   a tuft of straw (cuffs)
//   Ranges proven: yaw -90..90 and 130..180, all expressions at 0, 40, 85, all poses. Weight 45 to 90 KB a person.
// ===================================================================
import * as TU from "./legend-tu-look.mjs";
import { camera, scene, solved, reach, within, resetIds as figIds } from "./folklore/base/figure.mjs";
import { standing, hang, footAt } from "./folklore/base/stand.mjs";
import "./folklore/base/moves.mjs";   // first, or the base imports itself in a circle
import { walkPose } from "./folklore/base/moves-ground.mjs";
import { gripOf, hand as handArt, arm as armArt, taperLine, lineW } from "./folklore/base/limbs.mjs";
import { MAKE } from "./folklore/base/people/doll-hut.mjs";
import { blinkAt, curve, brush, line, fillP } from "./folklore/cast/tu-heads.mjs";
import { add, sub, mul, unit, mv, Ry } from "./kit/skeleton.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = TU, D2R = Math.PI / 180, TAU = Math.PI * 2, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const resetIds = figIds;
const TILT = 0.12, SEED = { master: 1, second: 4, boy: 7 };
const PALM = { down: [0, -1, 0.1], up: [0, 1, 0.1], us: [0, 0, 1], away: [0, 0, -1] }, POSE = { relax: "relax", grip: "grip", flat: "palm", push: "palm", point: "pointUp", fist: "fist", rest: "rest", hold: "hold" };
const LIT = ["skin", "skinL", "shirt", "shirtL", "smock", "smockL", "vest", "vestL", "hairG", "hairGL", "hairY", "hairYL", "hairB", "hairBL", "hatL", "leath", "brace", "foot", "mitt", "mittL"];
function lit(L, fn) {   // the lit tones take the colour of the lamp, the shadows keep the colour of the room
  if (!L?.col || !(L.a > 0)) return fn(); const old = {}, h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), c2 = h(L.col), a = clamp(L.a) * 0.3; for (const q of LIT) { old[q] = M[q]; M[q] = "#" + h(M[q]).map((v, i) => Math.round(255 - (255 - v) * (255 - c2[i] * a) / 255).toString(16).padStart(2, "0")).join(""); }
  try { return fn(); } finally { Object.assign(M, old); }
}
const rimmed = (svg, col, d) => svg.replace(/<use href="#([^"]+)" fill="([^"]+)"\/>(?=(?:<clipPath id="\1c"><use href="#\1"\/><\/clipPath>)?<g clip-path="url\(#\1c\)">)/g, (m, id, tone) => `<use href="#${id}" fill="${col}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(d)}" y="${R1(-Math.abs(d) * 0.3)}" fill="${tone}"/></g>`).replace(/(<g clip-path="url\(#(mbh[^"]+)c\)">)(?=<use href="#\2")/g, "$1");

// the base writes every body twice (clip + form) and every hull in absolute numbers: written once and in short steps the same picture weighs a third
const short = (d) => { let cx = 0, cy = 0, o = "", first = true; for (const sub of d.slice(1).split("Z")) { if (!sub) continue; const P = sub.replace(/^M/, "").split("L").map((q) => q.split(" ").map((v) => Math.round(+v * 10))), num = (v) => { const a = Math.abs(v), t = (a % 10 ? (a < 10 ? "." + a : (a / 10).toFixed(1)) : String(a / 10)); return (v < 0 ? "-" : "") + t; }, pair = (x, y) => { const b = num(y); return num(x) + (b[0] === "-" ? b : " " + b); }; o += (first ? "M" : "m") + pair(P[0][0] - cx, P[0][1] - cy); [cx, cy] = P[0]; first = false; const sx = cx, sy = cy; let l = "l"; for (const [x, y] of P.slice(1)) { if (x === cx && y === cy) continue; const q = pair(x - cx, y - cy); o += l === "l" ? l + q : q[0] === "-" ? q : " " + q; l = ""; cx = x; cy = y; } o += "z"; cx = sx; cy = sy; } return o; };
const slim = (svg) => svg.replace(/<clipPath id="([^"]+)c">((?:<path d="[^"]*"\/>)+)<\/clipPath><defs><g id="\1">\2<\/g><\/defs>/g, (m, id, p) => `<defs><path id="${id}" d="${p.replace(/<path d="|"\/>/g, "")}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>`).replace(/ d="(M[-\d. MLZ]+Z)"/g, (m, d) => ` d="${short(d)}"`);

// ---------- one person set up in the world. K = px per hh of the scene's camera
function setUp(who, o, K, id, camY) {
  const z = o.k / K, P = MAKE[who]({ id: id ?? who, size: z, barefoot: o.barefoot, doll: o.doll, shoes: o.shoes }), p = P.prop, t = o.t ?? 0, seed = o.seed ?? SEED[who], idle = o.idle ?? 1, yaw = o.yaw ?? 0, hy = o.headYaw ?? yaw, sh = clamp(o.shake ?? 0), lean = o.lean ?? 0, bow = o.bow ?? 0, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), pose = o.pose ?? "stand";
  const jig = Math.sin(t * TAU * 4.6 + seed), wt = Math.sin(t * 0.83 + seed * 2.1) * idle, side = lean * cy + wt * 0.7, fw = lean * sy + bow, br = idle * 0.028 * Math.sin(t * 1.85 + seed) + sh * 0.055 * jig;
  const S0 = { side, pitch: fw * 0.4, bend: fw * 0.6 + sh * 2.2 * (1 + Math.sin(t * TAU * 1.15 + seed)), breath: 1, breathAmp: br * z, breathSh: (br + sh * 0.035 * jig) * z }; let kit;
  if (pose === "sit") { const f = (x) => ({ ball: [x, 0, (p.hip - p.knee) + 0.47 * p.foot], planted: true, yaw: Math.sign(x) * 8 }); kit = { root: [0, p.knee + 0.3 * z, 0], feet: { L: f(p.hw * 1.4), R: f(-p.hw * 1.4) }, legPole: [0.25, 0.9, 0.6] }; }
  else if (pose === "walk") { const w = walkPose(P, o.step ?? 0, { stride: o.stride }); kit = { root: w.root, feet: w.feet, roll: w.roll, twist: w.twist, c: w.c }; S0.pitch += w.pitch; S0.bend += w.bend; }
  else if (pose === "tiptoe") { const w = walkPose(P, o.step ?? 0, { stride: 0.7 }), up = (f) => ({ ...f, pitch: Math.max(34, f.pitch), planted: f.planted }); kit = { root: [w.root[0], w.root[1] - 0.05 * p.hip, 0], feet: { L: up(w.feet.L), R: up(w.feet.R) }, roll: w.roll * 0.5, legPole: [0.12, 0, 1], c: w.c * 0.4 }; S0.bend += 9; S0.pitch += 4; }
  else if (pose === "kneel") { const sL = p.knee - p.ankle, f = (x) => ({ ball: [x, 0.02 * z, -sL * 0.98 - 0.1 * z], planted: false, pitch: 72 }); kit = { root: [0, (p.hip - p.knee) * 0.985 + 0.14 * z, 0], feet: { L: f(p.hw * 1.2), R: f(-p.hw * 1.2) }, legPole: [0.1, -0.2, 1] }; }
  else kit = { root: [0.03 * wt * z, p.hip - 0.02 * z, 0], feet: { L: footAt(p, p.hw * 1.25), R: footAt(p, -p.hw * 1.25) } };
  const st = standing(P, { t, yaw, seed, pose: { ...kit, ...S0, hands: {}, head: { yaw: clamp(((hy - yaw + 540) % 360) - 180, -78, 78), tilt: clamp(((o.roll ?? 0) - lean * 0.6) * cy, -30, 30), nod: clamp((o.pitch ?? 0) * 0.5, -14, 14) } } });
  st.noLegs = o.legs === false || (o.table !== undefined && o.legs !== true); if (o.headArt) st.headArt = o.headArt; const lx = o.light?.from ? (Math.sign(o.light.from[0] - o.x) || 1) : typeof o.light === "number" ? o.light : 1;
  st.face = { expr: o.expr ?? "calm", look: o.look ?? [0, 0], talk: o.talk ?? 0, blink: Math.max(o.blink ?? 0, idle > 0 && o.blink === undefined ? blinkAt(t, seed) : 0), thin: o.thin ?? 0, hat: o.hat, tear: o.tear, tearSide: o.tearSide, out: o.out, bare: o.bare, light: lx, rim: o.rim ?? null, yaw: hy, roll: (o.roll ?? 0) + lean * 0.35 + 0.8 * wt + sh * 1.6 * jig, pitch: (o.pitch ?? 0) + sh * 1.6 * Math.sin(t * TAU * 4.6 + seed + 1), k: o.k, x: o.x + wt * 0.004 * o.k, y: o.y - sh * 0.014 * jig * o.k, bodyYaw: yaw };
  if (o.gulp !== undefined) st.face.gulp = o.gulp; if (o.past) st.face.past = o.past;
  // put the head where the shot wants it
  const c0 = camera({ x: 0, y: 0, k: K, tilt: TILT }), zz = o.z ?? 0; st.pos = [0, 0, zz]; st._s = null; const h = c0.px(solved(st).J.head); const Y = camY ?? o.y - h[1]; st.pos = [(o.x - h[0]) / K, (Y - (o.y - h[1])) / K, zz]; st._s = null;   // feet stay near world y 0: the cloth of the base knows the floor there
  // the arms. his own side of a screen side
  const mine = (S) => ((cy >= -1e-6) === (S === "L") ? "R" : "L"), over = {}, F = (v) => mv(Ry(yaw), v);
  for (const S of ["L", "R"]) {
    const Q = mine(S), sd = Q === "L" ? 1 : -1, H = o.hands?.[S], J = solved(st).J, shd = J["shoulder" + Q];
    if (!H?.at) {
      if (o.table !== undefined) { const g = S === "L" ? -1 : 1, zt = (H?.z ?? 0.62) * z + zz, w = [shd[0] + g * 0.16 * z, 0, zt]; w[1] = (-(o.table + 0.2 * o.k - Y) / K) + zt * TILT + 0.1 * z; const r = within(st, Q, { p: w, aim: unit([-g * 0.85, -0.05, 0.5]), palm: [0, -1, 0.1], pose: "rest", swing: 34 }); reach(st, Q, r.p, r); over[Q] = true; }
      else { const c = (kit.c ?? 0) * sd; hang(st, Q, { fwd: (0.08 + 0.34 * c) * z + (pose === "tiptoe" ? 0.16 * z : 0), bend: pose === "tiptoe" ? 1.6 : 0.5 + Math.abs(c) * 0.4 }); }
      continue;
    }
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
export function person(who, o = {}) {
  return lit(o.light, () => {
    const u = setUp(who, o, o.k), { st } = u, cam = camera({ x: 0, y: u.Y, k: o.k, tilt: TILT, lt: u.lx }); let head = {}; const draw = st.P.head; st.P.head = (a, b) => { const h = draw(a, b); head = h.at ?? {}; return h; };
    const fin = (s) => slim(o.rim ? rimmed(s, o.rim, 0.02 * o.k * u.lx) : s); st.hide = { L: !!u.over.L, R: !!u.over.R }; let front = fin(scene([st], [], cam).svg), hands = ""; const { at, miss } = points(u, cam, head);
    if (u.over.L || u.over.R) { const s2 = { ...st, P: armsOnly({ ...st.P, head: () => ({ back: "", front: "", at: {} }) }), hide: { L: !u.over.L, R: !u.over.R } }; hands = fin(scene([s2], [], cam).svg); }
    if (o.strawCuffs) { const c = { L: "", R: "" }; for (const S of ["L", "R"]) c[S] = straw(at["wrist" + S], at["aim" + S], 9, 0.36 * o.k, o.k, 3 + (S === "L" ? 0 : 5), o.t ?? 0, 78); for (const S of ["L", "R"]) if (u.over[u.mine(S)]) hands += c[S]; else front += c[S];
      const n = at.neckTop ?? [o.x, o.y + 0.42 * o.k], y = lerp(n[1], at.chest[1], 0.5); front += [-1, 1].map((g) => straw([n[0] + g * 0.13 * o.k, y], 90 - g * 62, 7, 0.3 * o.k, o.k, 11 + g, o.t ?? 0, 70)).join(""); }
    return { back: "", front, hands, svg: front + hands, at, miss };
  });
}
export function group(L) {
  const K = L[0].k; return lit(L[0].light, () => {
    const name = (o, i) => (L.findIndex((q) => q.who === o.who) === i ? o.who : o.who + i), Y = Math.max(...L.map((o, i) => setUp(o.who, { ...o, hands: undefined }, K, name(o, i)).Y)), us = L.map((o, i) => setUp(o.who, o, K, name(o, i), Y)), cam = camera({ x: 0, y: Y, k: K, tilt: TILT, lt: us[0].lx }), heads = us.map(() => ({})); us.forEach((u, i) => { const d = u.st.P.head; u.st.P.head = (a, b) => { const h = d(a, b); heads[i] = h.at ?? {}; return h; }; });
    let svg = scene(us.map((u) => u.st), [], cam).svg; svg = slim(svg); if (L[0].rim) svg = rimmed(svg, L[0].rim, 0.02 * K * us[0].lx); return { back: "", front: svg, hands: "", svg, people: us.map((u, i) => points(u, cam, heads[i])) };
  });
}
export function shadowMan(who, o = {}) {
  const p = person(who, { ...o, light: undefined, rim: null }), c = o.col ?? mix(M.wallD, INK, 0.45);
  return `<g opacity="${o.a ?? 0.62}">${p.svg.replace(/<path [^>]*opacity="[^"]*"[^>]*\/>/g, "").replace(/<ellipse[^>]*\/>/g, "").replace(/(fill|stroke)="#[0-9a-fA-F]{3,6}"/g, `$1="${c}"`)}</g>`;
}

// ---------- straw: dry stalks that stand out of a cuff
export function straw(p, ang, n, len, k, seed = 1, t = 0, fan = 60) {
  let a = "", b = ""; for (let i = 0; i < n; i++) { const h = hash(seed * 7.1 + i * 3.3), h2 = hash(seed * 2.9 + i * 5.7), an = (ang + (i / (n - 1) - 0.5) * 2 * fan * (0.8 + 0.4 * h) + 1.5 * Math.sin(t * 2.1 + i)) * D2R, l = len * (0.55 + 0.6 * h2), sx = -Math.sin(ang * D2R) * (i / (n - 1) - 0.5) * 0.26 * k, sy = Math.cos(ang * D2R) * (i / (n - 1) - 0.5) * 0.26 * k, x = p[0] + sx, y = p[1] + sy, bx = (h - 0.5) * 0.09 * k, Q = [[x, y], [x + Math.cos(an) * l * 0.55 + bx * 0.4, y + Math.sin(an) * l * 0.55 - bx * 0.3], [x + Math.cos(an) * l + bx, y + Math.sin(an) * l + Math.abs(bx) * 0.5]]; const w = 0.021 * k * (0.8 + 0.5 * h); a += brush(Q, [w + 0.018 * k, w + 0.018 * k, w * 0.5 + 0.014 * k], INK); b += brush(Q, [w, w, w * 0.4], [M.straw, M.strawL, M.straw, M.strawS][i % 4]); }
  return a + b;
}
void E; void uid; void taperLine; void lineW; void handArt; void armArt; void curve; void line; void fillP; void TAU; void sm;
