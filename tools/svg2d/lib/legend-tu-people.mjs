// The doll in the hut: THE THREE PEOPLE for the shot writer: the master, the second man, the boy. You name the head's place on the screen (TP.VIEWS) and what they do; body, arms, clothes, breath and blinks follow. K1, 23 Dec 2026.
// ============================== USAGE ==============================
//   import * as PP from "./legend-tu-people.mjs";      per frame first: TU.resetIds(); PP.resetIds(); TU.mood(..)
//   const m = PP.person("master" | "second" | "boy", o) -> { back, front, hands, svg, at, miss }      DRAW: p.back, p.front, table, p.hands (hands = the arms that lie over the table, the doll, a neighbour); svg = all three
//   o.x, o.y, o.k   HEAD CENTRE on the screen and px per head: [x, y, k] = TP.VIEWS.TABLE.people.master
//   o.yaw           body, deg: 0 faces us, + = faces screen right, 90 profile, 180 from behind.   o.headYaw: the HEAD's own screen yaw (not added), default = yaw. Keep it within 75 of the body.
//   o.pitch (+ looks down, -26..26)  o.roll (+ tips clockwise)      o.lean deg sideways, + = toward screen right      o.bow deg forward
//   o.pose          "stand" | "sit" | "walk" | "tiptoe" (o.step = phase, 1 = two steps) | "kneel"      o.legs: false = no legs (always so with o.table)      o.barefoot (men, 23-24)
//   o.expr o.look [x, y] o.talk o.blink o.wink o.thin (0..1, from shot 16 on) o.gulp o.hat o.tear o.out: see folklore/cast/tu-heads.mjs.   MASTER swallowing: gulp in the whole shot, pitch -18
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
//   Ranges proven: yaw -90..90 and 130..180, all expressions at 0, 40, 85, all poses. Weight a person: boy 55 to 70 KB, second 66 to 82, master 84 (table) to 102 (standing, over the 90 budget). 26: copy the hands of the proof ("26 push").
// ===================================================================
import * as TU from "./legend-tu-look.mjs";
import { camera, scene, solved, reach, within, resetIds as figIds } from "./folklore/base/figure.mjs";
import { standing, hang, footAt } from "./folklore/base/stand.mjs";
import "./folklore/base/moves.mjs";   // first, or the base imports itself in a circle
import { walkPose } from "./folklore/base/moves-ground.mjs";
import { gripOf } from "./folklore/base/limbs.mjs";
import { logArm, logHand, logLeg } from "./limbs.mjs";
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
  if (o.gulp !== undefined) st.face.gulp = o.gulp; if (o.wink) st.face.wink = o.wink; if (o.past) st.face.past = o.past;
  // put the head where the shot wants it
  const c0 = camera({ x: 0, y: 0, k: K, tilt: TILT }), zz = o.z ?? 0; st.pos = [0, 0, zz]; st._s = null; const h = c0.px(solved(st).J.head); const Y = camY ?? o.y - h[1]; st.pos = [(o.x - h[0]) / K, (Y - (o.y - h[1])) / K, zz]; st._s = null;   // feet stay near world y 0: the cloth of the base knows the floor there
  // the arms. his own side of a screen side
  const mine = (S) => ((cy >= -1e-6) === (S === "L") ? "R" : "L"), over = {}, F = (v) => mv(Ry(yaw), v);
  for (const S of ["L", "R"]) {
    const Q = mine(S), sd = Q === "L" ? 1 : -1, H = o.hands?.[S], J = solved(st).J, shd = J["shoulder" + Q];
    if (!H?.at) {
      if (o.table !== undefined) { const g = S === "L" ? -1 : 1, zt = (H?.z ?? 0.62) * z + zz, w = [shd[0] + g * 0.16 * z, 0, zt]; w[1] = (-(o.table + 0.2 * o.k - Y) / K) + zt * TILT + 0.1 * z; const r = within(st, Q, { p: w, aim: unit([-g * 0.85, -0.05, 0.5]), palm: [0, -1, 0.1], pose: "rest", swing: 34 }); reach(st, Q, r.p, r); over[Q] = true; }
      else { const c = (kit.c ?? 0) * sd; hang(st, Q, { fwd: (0.08 + 0.46 * c) * z + (pose === "tiptoe" ? 0.16 * z : 0), bend: pose === "tiptoe" ? 1.6 : 0.5 + Math.abs(c) * 0.4 }); }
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
    front = once(front); hands = once(hands); return { back: "", front, hands, svg: front + hands, at, miss };
  });
}
export function group(L) {
  const K = L[0].k; return lit(L[0].light, () => {
    const name = (o, i) => (L.findIndex((q) => q.who === o.who) === i ? o.who : o.who + i), Y = Math.max(...L.map((o, i) => setUp(o.who, { ...o, hands: undefined }, K, name(o, i)).Y)), us = L.map((o, i) => setUp(o.who, o, K, name(o, i), Y)), cam = camera({ x: 0, y: Y, k: K, tilt: TILT, lt: us[0].lx }), heads = us.map(() => ({})); us.forEach((u, i) => { const d = u.st.P.head; u.st.P.head = (a, b) => { const h = d(a, b); heads[i] = h.at ?? {}; return h; }; });
    let svg = scene(us.map((u) => u.st), [], cam).svg; svg = once(slim(svg)); if (L[0].rim) svg = rimmed(svg, L[0].rim, 0.02 * K * us[0].lx); return { back: "", front: svg, hands: "", svg, people: us.map((u, i) => points(u, cam, heads[i])) };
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

// ---------- close-ups: one simple hand, drawn big. Unit = wrist to finger tips, fingers toward +x, thumb up; c 0 open .. 1 closed
const OPEN = [[0, -.17], [.2, -.235], [.48, -.31], [.84, -.345], [.955, -.275], [.86, -.2], [.625, -.155], [.92, -.15], [1.05, -.07], [.925, .003], [.645, .002], [.9, .022], [1.005, .095], [.88, .158], [.6, .148], [.75, .18], [.845, .258], [.72, .322], [.46, .32], [.22, .25], [0, .17]];
const SHUT = [[0, -.17], [.2, -.25], [.4, -.325], [.58, -.335], [.69, -.27], [.715, -.195], [.665, -.155], [.73, -.125], [.775, -.06], [.745, -.003], [.68, .002], [.73, .026], [.75, .09], [.71, .148], [.63, .15], [.655, .18], [.665, .24], [.6, .3], [.42, .31], [.2, .25], [0, .17]];
const TH0 = [[.06, -.06], [.22, -.27], [.33, -.43], [.44, -.58]], TH1 = [[.08, -.06], [.26, -.2], [.42, -.2], [.56, -.1]];
function bigHand(p, ang, side, S, c, o = {}) {
  const a = ang * D2R, C = Math.cos(a), N = Math.sin(a), T = ([x, y]) => { const v = y * side; return [p[0] + (x * C - v * N) * S, p[1] + (x * N + v * C) * S]; }, mixP = (A, B, u) => A.map((q, i) => [lerp(q[0], B[i][0], u), lerp(q[1], B[i][1], u)]), lw = o.lw ?? Math.max(6, 0.03 * S), lt = o.lt ?? -1;
  const sk = o.skin ?? { f: M.skin, s: M.skinS, l: M.skinL }, m = mixP(OPEN, SHUT, c), D = curve(m.map(T), [6, 10, 14]), th = mixP(TH0, TH1, sm(0, 1, c)), thumb = (w) => { const W = [.13, .125, .115, .1], L = th.map(T), n = 3, A = [], B = []; for (let i = 0; i < 4; i++) { const q0 = L[Math.max(0, i - 1)], q1 = L[Math.min(n, i + 1)], l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, h = W[i] * S + w, nx = -(q1[1] - q0[1]) / l, ny = (q1[0] - q0[0]) / l; A.push([L[i][0] + nx * h, L[i][1] + ny * h]); B.push([L[i][0] - nx * h, L[i][1] - ny * h]); } const e = L[3], f = L[2], l = Math.hypot(e[0] - f[0], e[1] - f[1]) || 1, h = (W[3] * S + w) * 1.05; return curve([...A, [e[0] + (e[0] - f[0]) / l * h, e[1] + (e[1] - f[1]) / l * h], ...B.reverse()], [0, 8]); };
  const id = uid("k"), ln = `stroke="${INK}" stroke-width="${R1(lw * 2)}" stroke-linejoin="round" fill="${INK}"`, dx = R1(0.05 * S * lt), dy = R1(-0.035 * S), t0 = thumb(0), hl = (P, w, col, op) => brush(P.map(T), [.1, 1, .8, .1].map((v) => v * w * S), col, op);
  const back = `<path d="${D}" ${ln}/><defs><path id="${id}" d="${D}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${sk.s}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${dx}" y="${dy}" fill="${sk.f}"/>${hl([[.18, .1], [.34, .16], [.5, .16], [.6, .1]], .03, sk.s, .55)}${hl([[.3, -.24], [.45, -.27], [.6, -.285], [.74, -.29]], .03, sk.l, .9)}${hl([[.12, -.02], [.24, -.06], [.36, -.06], [.46, -.02]], .02, sk.l, .7)}</g>`;
  const id2 = uid("k"), front = `<path d="${thumb(lw)}" fill="${INK}" clip-path="url(#${id2}k)"/><clipPath id="${id2}k"><path d="${curve([[.13, -.02], [.02, -.3], [.3, -.95], [.95, -.8], [.9, .1], [.3, .14]].map(T))}"/></clipPath><defs><path id="${id2}" d="${t0}"/></defs><clipPath id="${id2}c"><use href="#${id2}"/></clipPath><use href="#${id2}" fill="${mix(sk.f, sk.s, .75)}"/><g clip-path="url(#${id2}c)"><use href="#${id2}" x="${dx}" y="${dy}" fill="${sk.f}"/></g>`;
  const g = lerp(.62, .5, c); return { back, front, svg: back + front, grip: T([g, 0]), wrist: p, T };
}
// the gates read a close-up's arm like any other: the shoulder is out of the picture
function logBig(owner, w, s, H, S, pose) { logArm({ owner, shoulder: s, elbow: [(w[0] + s[0]) / 2, (w[1] + s[1]) / 2], wrist: w, handLen: S, sleeveW: 0.9 * S, cuff: w, glove: w, side: true, edge: true }); logHand({ owner, wrist: w, tip: H.T([1, 0]), grip: H.grip, pose, big: true }); }
// a big sleeve from the wrist out of the picture: linen with a buttoned band, or the blue smock with its white zigzag
function bigSleeve(w, s, S, kind, o = {}) {
  const L = Math.hypot(s[0] - w[0], s[1] - w[1]), ux = (s[0] - w[0]) / L, uy = (s[1] - w[1]) / L, flip = o.flip ?? 1, T = ([x, y]) => [w[0] + ux * x * S - uy * y * S * flip, w[1] + uy * x * S + ux * y * S * flip], e = L / S, lt = o.lt ?? -1, wh = kind === "white", f = wh ? M.shirt : M.smock, d = wh ? M.shirtS : M.smockS, l = wh ? M.shirtL : M.smockL, dk = mix(d, INK, .35), lw = o.lw ?? Math.max(6, 0.03 * S), wob = (o.t ?? 0) * 1.3;
  const D = curve([[.0, -.235], [.34, -.25], [.4, -.31], [.75, -.42 - .01 * Math.sin(wob)], [1.4, -.44], [e, -.5], [e, .5], [1.4, .47], [.78, .43 + .012 * Math.sin(wob + 1)], [.42, .33], [.34, .25], [.0, .235]].map(T), [0, 1, 2, 5, 6, 9, 10, 11]), id = uid("k"), B = (P, ww, c, op) => brush(P.map(T), P.map((_, i) => (i === 0 || i === P.length - 1 ? .15 : 1) * ww * S), c, op), ell = [[.0, -.235], [-.035, -.1], [-.035, .1], [.0, .235], [.045, .1], [.045, -.1]].map(T);
  const zz = (x0, x1) => `<path d="M${Array.from({ length: 11 }, (_, i) => T([i % 2 ? x1 : x0, -.26 + .052 * i])).map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}" stroke="${M.stitch}" stroke-width="${R1(.02 * S)}" fill="none" stroke-linejoin="round"/>`, bar = (x) => `<path d="M${[[x, -.27], [x - .012, 0], [x, .27]].map(T).map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}" stroke="${M.stitch}" stroke-width="${R1(.018 * S)}" fill="none"/>`;
  const art = B([[.42, -.12], [.6, -.18], [.85, -.16], [1.05, -.2]], .028, d, .9) + B([[.42, .08], [.62, .14], [.9, .1], [1.2, .16]], .03, d, .9) + B([[.42, .22], [.58, .28], [.74, .3]], .022, dk, .8) + B([[1.5, -.3], [1.75, -.1], [1.9, .15]], .03, d, .8) + B([[.5, -.28], [.8, -.34], [1.3, -.35]], .03, l, .9) + B([[.44, -.02], [.6, -.02], [.8, -.05]], .016, dk, .7) + B([[1.3, .02], [1.6, .05], [1.95, 0]], .022, l, .7);
  const cuff = `<path d="${curve([[.34, -.25], [.36, -.08], [.36, .1], [.34, .25]].map(T), [], false)}" fill="none" stroke="${INK}" stroke-width="${R1(lw * .7)}"/>` + (wh ? ((q) => `<circle cx="${R1(q[0])}" cy="${R1(q[1])}" r="${R1(.034 * S)}" fill="${M.shirtL}" stroke="${INK}" stroke-width="${R1(lw * .45)}"/>`)(T([.18, .12])) + B([[.06, -.18], [.18, -.17], [.3, -.19]], .018, l, .9) : zz(.1, .24) + bar(.06) + bar(.28));
  return { svg: `<defs><path id="${id}" d="${D}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${mix(f, d, .8)}" stroke="${INK}" stroke-width="${R1(lw * 2)}" stroke-linejoin="round"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(.09 * S * lt)}" y="${R1(-.07 * S)}" fill="${f}"/>${art}${cuff}</g><path d="${curve(ell)}" fill="${mix(d, INK, .55)}" stroke="${INK}" stroke-width="${R1(lw * .6)}"/>`, cuff: T([0, 0]) };
}
export function fourHands(o = {}) {
  const t = o.t ?? 0, u = sm(0, 1, o.u ?? 0), X = o.x ?? 0, Y = o.y ?? 0;
  return lit({ col: E.ember, a: (o.light ?? 1) }, () => {
    //            wrist            sleeve end        angle size kind   thumb side, lag
    const L = [[[640, 700], [1420, 560], 176, 330, "white", 1, 0], [[560, 1010], [1400, 1010], 183, 350, "white", -1, .25], [[720, 1270], [1420, 1330], 171, 315, "blue", 1, .12], [[600, 1540], [1400, 1690], 189, 335, "blue", -1, .4]]; let svg = ""; const at = { cuffs: [], hands: [] };
    L.forEach(([w, s, a, S, kind, side, g], i) => { const c = sm(g * .5, .6 + g, u * 1.0001), q = [w[0] + X + 46 * c + 5 * Math.sin(t * 1.4 + i * 2), w[1] + Y + 34 * c + 6 * Math.sin(t * 1.7 + i * 1.7)], e = [s[0] + X, s[1] + Y], an = a - 9 * c * (Math.cos(a * D2R) < 0 ? 1 : -1) + 1.6 * Math.sin(t * 1.9 + i), H = bigHand(q, an, side * -1, S, .06 + .74 * c, { lt: -1 }), cu = [q[0] - Math.cos(an * D2R) * -.02 * S, q[1]], sl = bigSleeve(cu, e, S * .92, kind, { lt: -1, t: t + i }); svg += H.svg + straw(cu, an, 7, .42 * S, S * .8, 5 + i, t, 62) + sl.svg; logBig((kind === "white" ? "master" : "second") + (side > 0 ? ".R" : ".L"), q, e, H, S, "open"); at.cuffs.push(cu); at.hands.push(H.grip); });
    return { svg: (svg), at };
  });
}
export function snatch(o = {}) {
  const u = clamp(o.u ?? 0), [bx, by] = o.bread ?? [540, 1300], t = o.t ?? 0, inn = sm(0, .62, u) ** .8, cl = sm(.5, .72, u), up = sm(.7, 1, u), S = o.size ?? 330, dy = -420 * up, dx = -60 * up, B = [bx + dx, by + dy], shake = Math.sin(t * 60) * 3 * cl * (1 - up);
  const one = (g, kind, ang, size) => { const reachX = lerp(760, 0, inn), a = ang * D2R, gr = lerp(.62, .5, .1 + .6 * cl), wx = B[0] + g * 74 + g * reachX - Math.cos(a) * gr * size + shake, wy = B[1] - 14 - Math.sin(a) * gr * size - 90 * (1 - inn), H = bigHand([wx, wy], ang, g > 0 ? 1 : -1, size, .06 + .56 * cl, { lt: o.lt ?? 1 }), sl = bigSleeve([wx, wy], [wx - Math.cos(a) * 1000, wy - Math.sin(a) * 1000 - 60], size * .92, kind, { lt: o.lt ?? 1, t }); logBig(kind === "white" ? "master.R" : "second.L", [wx, wy], [wx - Math.cos(a) * 1000, wy - Math.sin(a) * 1000 - 60], H, size, "grip"); return { H, sl, p: H.grip }; };
  const L = one(-1, "white", 24, S * 1.06), R = one(1, "blue", 157, S);
  const st = (q, a, s) => (o.straw ? straw(q, a, 6, .36 * S, S * .8, s, t, 60) : "");
  return { back: (R.H.back + st(R.H.wrist, 157, 4) + R.sl.svg), front: (R.H.front + L.H.svg + st(L.H.wrist, 24, 9) + L.sl.svg), at: { bread: B, handL: L.p, handR: R.p } };
}
export function bigFoot(o = {}) {
  const X = o.x ?? 450, Y = o.y ?? 1230, k = o.k ?? 430, t = o.t ?? 0, sw = clamp(o.straw ?? 0), T = ([x, y]) => [X + x * k, Y + y * k], lw = Math.max(6, .021 * k), sk = { f: M.foot, s: M.skinS, l: M.skinL }, lt = o.lt ?? 1, press = .012 * Math.sin(t * 2.2);
  const B = (P, w, c, op) => brush(P.map(T), P.map((_, i) => (i === 0 || i === P.length - 1 ? .12 : 1) * w * k), c, op), shape = (P, cor, f, s, ins = "", off = .05, w = lw) => { const id = uid("k"), D = curve(P.map(T), cor); return `<defs><path id="${id}" d="${D}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${s}" stroke="${INK}" stroke-width="${R1(w * 2)}" stroke-linejoin="round"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(off * k * lt)}" y="${R1(-off * .7 * k)}" fill="${f}"/>${ins}</g>`; };
  // the foot from its inner side: heel, arch, ball on the rung, the big toe and one more behind it
  const foot = shape([[-.36, -.235], [-.5, -.22], [-.57, -.14], [-.52, -.055], [-.4, -.04], [-.3, -.1]], [], mix(sk.f, sk.s, .35), sk.s, "", .03) + shape([[.7, -1.1], [.72, -.72], [.7, -.46], [.79, -.24], [.8, -.1], [.7, .0], [.54, .005], [.4, -.03], [.22, -.062], [.06, -.022 + press], [-.12, .012], [-.24, -.004], [-.32, -.008], [-.42, .012], [-.505, -.012], [-.53, -.085], [-.47, -.15], [-.37, -.165], [-.26, -.2], [-.08, -.31], [.1, -.45], [.2, -.62], [.2, -1.1]], [0, 22], sk.f, sk.s,
    B([[.46, -.33], [.53, -.37], [.6, -.33], [.6, -.25], [.53, -.22]], .02, sk.s, .95) + B([[.5, -.345], [.54, -.36], [.575, -.335]], .022, sk.l, .9) + B([[-.33, -.165], [-.3, -.11], [-.32, -.05]], .016, mix(sk.s, INK, .4), .8) + B([[.12, -.09], [.26, -.13], [.42, -.09]], .03, sk.s, .7) + B([[-.2, -.21], [-.06, -.285], [.08, -.4], [.17, -.52]], .026, sk.l, .9) + B([[-.5, -.105], [-.45, -.13], [-.39, -.135]], .02, sk.l, .9) + B([[.62, -.44], [.63, -.6], [.64, -.75]], .016, sk.s, .9) + [0, 1, 2, 3].map((i) => B([[.3 + .07 * i, -.62 + .03 * (i % 2)], [.31 + .07 * i, -.585 + .03 * (i % 2)], [.33 + .07 * i, -.56 + .03 * (i % 2)]], .008, M.hairGS, .8)).join(""), .055);
  // the wide trouser leg: a frayed hem that hangs in front of the ankle
  const hx = .012 * Math.sin(t * 1.6), hem = [[-.02 + hx, -.63], [.1 + hx, -.6], [.24 + hx, -.585], [.4 + hx, -.58], [.56 + hx, -.59], [.74 + hx, -.615], [.93 + hx, -.665]], fr = []; hem.forEach((p, i) => { fr.push(p); if (i < 6) { const q = hem[i + 1]; fr.push([lerp(p[0], q[0], .45), lerp(p[1], q[1], .5) + .012 + .02 * hash(i * 2.3)], [lerp(p[0], q[0], .6), lerp(p[1], q[1], .5) - .016]); } });
  const inside = shape([[-.02 + hx, -.63], [.2, -.75], [.5, -.78], [.93 + hx, -.665], [.6, -.58], [.2, -.57]], [0, 3], mix(M.trousS, INK, .6), mix(M.trousS, INK, .7), "", .02), leg = shape([...fr, [1.0, -1.1], [1.12, -1.9], [1.3, -3.4], [.2, -3.4], [.02, -1.9], [-.06, -1.1]], [...fr.keys(), fr.length + 2, fr.length + 3], M.trous, M.trousS,
    B([[.2, -.62], [.16, -1.0], [.24, -1.5], [.22, -2.0]], .05, M.trousS, .9) + B([[.62, -.63], [.7, -.95], [.62, -1.3]], .045, M.trousS, .9) + B([[.36, -1.2], [.55, -1.35], [.82, -1.32]], .03, mix(M.trousS, INK, .4), .8) + B([[.3, -1.75], [.6, -1.95], [.95, -1.9]], .03, mix(M.trousS, INK, .4), .8) + B([[.84, -.72], [.9, -1.1], [.98, -1.6], [1.06, -2.2]], .03, mix(M.trous, M.skinL, .35), .8) + B([[.44, -.66], [.46, -.9], [.42, -1.1]], .02, mix(M.trous, M.skinL, .25), .8) + B(hem.map(([x, y]) => [x, y - .06]), .01, mix(M.trousS, INK, .5), .9), .07);
  // stalks that hang out of the leg, and a handful that falls: each one has its own moment, turns, and goes on falling
  const cuff = T([.42, -.6]); let hang = "", fall = ""; if (sw > 0) hang = [[.08, 104], [.27, 96], [.46, 88], [.66, 82], [.84, 72]].map(([x, a], i) => { const g = clamp(sw * 3 - i * .35); return g > .05 ? straw(T([x + hx, -.66]), a + 3 * Math.sin(t * 1.9 + i), 5, .34 * k * g, k, 20 + i * 3, t, 24) : ""; }).join("");
  for (let i = 0; i < 26; i++) { const t0 = i / 26 * 1.15, a = sw * 1.6 - t0; if (a <= 0) continue; const h = hash(i * 3.1), h2 = hash(i * 5.3 + 1), x = .02 + .86 * h + (h2 - .5) * .5 * a + .03 * Math.sin(a * 7 + i), y = -.62 + a * .35 + a * a * 2.6, an = (90 + (h - .5) * 60 + (h2 - .5) * 420 * a) * D2R, l = (.12 + .13 * h2) * k, [px, py] = T([x, y]); if (py > 2050) continue; const Q = [[px - Math.cos(an) * l, py - Math.sin(an) * l], [px + (h - .5) * .04 * k, py + (h2 - .5) * .04 * k], [px + Math.cos(an) * l, py + Math.sin(an) * l]], w = .02 * k * (.8 + .5 * h); fall += brush(Q, [w + 7, w + 7, w * .6 + 6], INK) + brush(Q, [w, w, w * .5], [M.straw, M.strawL, M.straw, M.strawS][i % 4]); }
  logLeg({ owner: "master.R", hip: T([.75, -4.6]), knee: T([.68, -2.6]), ankle: T([.45, -.45]), heel: T([.75, -.05]), toe: T([-.55, -.08]), fwd: [-1, 0], planted: true, edge: true });
  return { svg: inside + foot + hang + leg + fall, at: { cuff, toe: T([-.52, -.08]), heel: T([.75, -.05]), ball: [X, Y] } };
}
void line; void fillP;
