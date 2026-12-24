// The empty seat (year walk): ELIN and AXEL for the shot writer, the red mitten, the white breath, the close-ups. You name the head's place on the screen (YP.VIEWS) and what they do; body, arms, clothes, breath and blinks follow. K1, 24 Dec 2026.
// USAGE follows
// ===================================================================
import * as YW from "./legend-yw-look.mjs";
import { camera, scene, solved, reach, within, resetIds as figIds } from "./folklore/base/figure.mjs";
import { standing, hang, footAt } from "./folklore/base/stand.mjs";
import "./folklore/base/moves.mjs";   // first, or the base imports itself in a circle
import { walkPose } from "./folklore/base/moves-ground.mjs";
import { gripOf, hand as handArt, wristFor } from "./folklore/base/limbs.mjs";
import { logArm, logHand } from "./limbs.mjs";
import { MAKE, dressHands, mitt, MITT_FLAT, MITT_THUMB } from "./folklore/base/people/year-walk.mjs";
import { blinkAt, curve, brush, stroke, line, fillP, oval, clip, along, L2, elinHead } from "./folklore/cast/yw-kids.mjs";
import { add, sub, mul, unit, mv, Ry, dot } from "./kit/skeleton.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = YW, D2R = Math.PI / 180, TAU = Math.PI * 2, R1 = (v) => Math.round(v * 10) / 10;
const sm = (a, b, v) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
export const resetIds = figIds;
const TILT = 0.12, SEED = { elin: 2, axel: 5 };
const PALM = { down: [0, -1, 0.1], up: [0, 1, 0.1], us: [0, 0, 1], away: [0, 0, -1] }, POSE = { relax: "relax", grip: "grip", flat: "palm", mouth: "cover", reach: "palm", pull: "hold", wave: "palm", rest: "rest", hold: "hold", fist: "fist" };
const LIT = ["skin", "skinL", "blush", "white", "scarf", "scarfL", "coat", "coatL", "hair", "hairL", "night", "nightL", "skirt", "cap", "capL", "jack", "jackL", "boot", "blanket"], FAIR = [...LIT, "skinS", "scarfS", "hairS", "lip", "freck", "nightS"];
const h3 = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), x3 = (a) => "#" + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, "0")).join("");
// the lit tones take the colour of the lamp, the shadows keep the colour of the night.   fair: at night skin, scarf and hair keep more of their own colour (the painted pictures: a pale yellow scarf and a rosy child against the blue)
function lit(o, fn) {
  const L = o.light, old = {}, now = YW.moodNow(), cold = (m) => (["night", "church", "sow"].includes(m) ? 1 : 0), F = clamp((o.fair ?? 1) * lerp(cold(now.a), cold(now.b), now.u)), on = L?.col && L.a > 0; if (!on && F < .01) return fn(); for (const q of FAIR) old[q] = M[q];
  if (F > .01) for (const q of FAIR) { const c = h3(M[q]), g = [1.2, 1.06, .76], w = q.startsWith("coat") || q === "skirt" || q === "boot" ? .6 : q.startsWith("night") ? .5 : 1; M[q] = x3(c.map((v, i) => v * lerp(1, g[i], F * w))); }
  if (on) { const c2 = h3(L.col), a = clamp(L.a) * .5; for (const q of LIT) M[q] = x3(h3(M[q]).map((v, i) => 255 - (255 - v) * (255 - c2[i] * a) / 255)); }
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
const RUN = [[.46, 0, 0], [.12, 0, 0], [-.3, .0, 22], [-.56, .06, 62], [-.62, .4, 100], [-.2, .52, 84], [.3, .4, 30], [.56, .16, -6], [.46, 0, 0]];
function kitOf(o, p, P, z, wt) {   // root, feet, knees: from the pose name
  const pose = o.pose ?? "stand", sL = p.knee - p.ankle, st = o.step ?? 0;
  if (pose === "sit") { const f = (x, ph) => { const s = o.swing ? Math.sin((o.t ?? 0) * 7 + ph) * .3 * o.swing : 0; return { ball: [x, o.swing ? .16 * z + .1 * Math.abs(s) * z : 0, (p.hip - p.knee) * .97 + .47 * p.foot + s * sL * 1.1], planted: !o.swing, yaw: Math.sign(x) * 8, pitch: o.swing ? 14 : 0 }; }; return { root: [0, p.knee + .22 * z, 0], feet: { L: f(p.hw * 1.3, 0), R: f(-p.hw * 1.3, 2.2) }, legPole: [.2, .9, .6] }; }
  if (pose === "walk") { const w = walkPose(P, st, { stride: o.stride }); return { root: w.root, feet: w.feet, roll: w.roll, twist: w.twist, c: w.c, pitch: w.pitch, bend: w.bend }; }
  if (pose === "run") { const L = p.hip - p.ankle, foot = (q, x) => { const [a, y, r] = along(RUN, ((q % 1) + 1) % 1); return { ball: [x, y * L, a * L * 1.05 + .1 * p.foot], pitch: r, planted: y < .01 && r < 30, yaw: Math.sign(x) * 4 }; }, c = Math.cos(TAU * (st - .02)); return { root: [0, p.hip * .955 + .05 * L * Math.cos(TAU * 2 * (st - .3)), 0], feet: { L: foot(st, p.hw * .7), R: foot(st + .5, -p.hw * .7) }, roll: -3 * Math.sin(TAU * st), twist: -10 * c, c, pitch: 9, bend: 7, legPole: [.08, -.1, 1], run: true }; }
  if (pose === "tiptoe") { const w = walkPose(P, st, { stride: .8 }), up = (f) => ({ ...f, pitch: Math.max(36, f.pitch), planted: f.planted }); return { root: [w.root[0], w.root[1] - .06 * p.hip, 0], feet: { L: up(w.feet.L), R: up(w.feet.R) }, roll: w.roll * .5, legPole: [.12, 0, 1], c: w.c * .4, bend: 9, pitch: 4 }; }
  if (pose === "climb") { const u = clamp(st), h = o.seatH ?? 1.62 * z, zS = .5 * p.foot + .32 * z, th = p.hip - p.knee, leg = (S, a, b) => { const v = sm(a, b, u), x = (S === "L" ? 1 : -1) * p.hw * 1.35, y = lerp(0, h, sm(0, .75, v)) + .22 * z * Math.sin(Math.PI * v), zz = lerp(-.1 * z, zS + .3 * z - sL * .9, v); return { ball: [x, y + .04 * z * v, zz], pitch: 74 * sm(.35, 1, v), planted: v < .01 }; }, ry = lerp(p.hip * .96, h + th * .96 + .1 * z, sm(.18, .95, u)); return { root: [.1 * z * Math.sin(Math.PI * u), ry, lerp(-.1 * z, zS + .28 * z, sm(.1, .9, u))], feet: { L: leg("L", .3, .95), R: leg("R", 0, .55) }, legPole: [.25, -.1, 1], pitch: lerp(26, 0, sm(.45, 1, u)), bend: lerp(20, 3, sm(.45, 1, u)), climb: { u, h, z: zS } }; }
  if (pose === "stoop") { const s = .34 * z; return { root: [0, p.hip - .02 * z, 0], feet: { L: footAt(p, p.hw * 1.2, s), R: footAt(p, -p.hw * 1.2, -.12 * z) }, legPole: [.1, .1, 1], bow: 40, dips: true }; }
  return { root: [.03 * wt * z, p.hip - .02 * z, 0], feet: { L: footAt(p, p.hw * 1.25), R: footAt(p, -p.hw * 1.25) }, dips: true };
}
const mittsOf = (who, o) => { if (who !== "elin") return {}; const s = o.mitts ?? (o.wear === "home" ? "" : o.bareR ? "L" : "LR"); return { L: s.includes("L") ? {} : null, R: s.includes("R") ? { wet: o.wetR, frost: o.frostR } : null }; };
function setUp(who, o, K, id, camY) {
  const z = o.k / K, P = MAKE[who]({ id: id ?? who, size: z, wear: o.wear, boots: o.boots ?? !!o.blanket }), p = P.prop, t = o.t ?? 0, seed = o.seed ?? SEED[who], idle = o.idle ?? 1, yaw = o.yaw ?? 0, hy = o.headYaw ?? yaw, sh = clamp(o.shake ?? 0), lean = o.lean ?? 0, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), pose = o.pose ?? "stand";
  const jig = Math.sin(t * TAU * 4.6 + seed), wt = Math.sin(t * .83 + seed * 2.1) * idle, kit = kitOf(o, p, P, z, wt), bow = o.bow ?? kit.bow ?? 0, side = lean * cy + wt * .7, fw = lean * sy + bow, hold = o.hold ?? 0, br = (1 - hold) * idle * .028 * Math.sin(t * 1.85 + seed) + sh * .055 * jig + .03 * hold;
  const S0 = { side, pitch: fw * .45 + (kit.pitch ?? 0), bend: fw * .55 + (kit.bend ?? 0) + sh * 2.2 * (1 + Math.sin(t * TAU * 1.15 + seed)), breath: 1, breathAmp: br * z, breathSh: (br + sh * .035 * jig + (o.shrug ?? 0) * .12) * z };
  const st = standing(P, { t, yaw, seed, pose: { ...kit, ...S0, hands: {}, head: { yaw: clamp(((hy - yaw + 540) % 360) - 180, -78, 78), tilt: clamp(((o.roll ?? 0) - lean * .6) * cy, -30, 30), nod: clamp((o.pitch ?? 0) * .5, -14, 14) + (pose === "stoop" ? -16 : 0) } } });
  st.noLegs = o.legs === false; if (o.headArt) st.headArt = o.headArt; const lx = o.light?.from ? (Math.sign(o.light.from[0] - o.x) || 1) : typeof o.light === "number" ? o.light : 1, w2 = o.wind ?? [0, 0];
  st.mitts = mittsOf(who, o); if (who === "elin" && !st.mitts.R) st.cold = { R: o.wear !== "home" }; const wo = add([w2[0] * .34 * z, 0, 0], pose === "run" ? mv(Ry(yaw), [0, 0, -.2 * z]) : [0, 0, 0]); if (w2[0] || pose === "run") st.swing = { skirt: { o: wo, tw: 0, fl: pose === "run" ? .12 : 0 } };
  const f = { expr: o.expr ?? "calm", look: o.look ?? [0, 0], talk: o.talk ?? 0, blink: Math.max(o.blink ?? 0, idle > 0 && o.blink === undefined ? blinkAt(t, seed) : 0), light: lx, rim: o.rim ?? null, yaw: hy, roll: (o.roll ?? 0) + lean * .35 + .8 * wt + sh * 1.6 * jig, pitch: (o.pitch ?? 0) + sh * 1.6 * Math.sin(t * TAU * 4.6 + seed + 1), k: o.k, x: o.x + wt * .004 * o.k, y: o.y - sh * .014 * jig * o.k, bodyYaw: yaw, wind: w2 }; for (const q of ["tear", "tearSide", "tearFrost", "scarf", "cap", "wet", "past"]) if (o[q] !== undefined) f[q] = o[q]; if (who === "elin" && o.wear === "home" && o.scarf === undefined) f.scarf = false; st.face = f;
  // put the head where the shot wants it; with o.ground the knees give until the soles stand there
  const c0 = camera({ x: 0, y: 0, k: K, tilt: TILT }), zz = o.z ?? 0, headY = () => { st.pos = [0, 0, zz]; st._s = null; return c0.px(solved(st).J.head); }; let h = headY();
  if (o.ground !== undefined && kit.dips) { const want = o.ground - o.y; let a = 0, b = .62 * p.hip; const r0 = kit.root[1]; for (let i = 0; i < 14; i++) { const m = (a + b) / 2; st.pose = { ...st.pose, root: [kit.root[0], r0 - m, kit.root[2]] }; h = headY(); if (-h[1] > want) a = m; else b = m; } }
  if (o.ground !== undefined && !kit.dips) { f.y = o.ground + h[1] - sh * .014 * jig * o.k; o = { ...o, y: o.ground + h[1] }; }
  const Y = camY ?? o.y - h[1]; st.pos = [(o.x - h[0]) / K, (Y - (o.y - h[1])) / K, zz]; st._s = null;   // feet stay near world y 0: the cloth of the base knows the floor there
  // the arms. his own side of a screen side
  const mine = (S) => ((cy >= -1e-6) === (S === "L") ? "R" : "L"), over = {}, both = ["L", "R"].every((S) => o.hands?.[S]?.pose === "mouth" && !o.hands[S].at), F = (v) => mv(Ry(yaw), v);
  for (const S of ["L", "R"]) {
    const Q = mine(S), sd = Q === "L" ? 1 : -1, J = solved(st).J, shd = J["shoulder" + Q]; let H = o.hands?.[S];
    if (H?.pose === "mouth" && !H.at) {   // to her own mouth: one mitten between the teeth, or both pressed on the lips
      const Hd = mv(Ry(hy), [0, 0, 1]), Sx = mv(Ry(hy), [1, 0, 0]), pt = Math.sin((o.pitch ?? 0) * D2R), m = add(add(J.head, mul([0, 1, 0], (-.315 - .3 * pt) * z)), add(mul(Hd, (both ? .5 : .47) * z), mul(Sx, sd * (both ? .1 : .02) * z))), aim = unit(add(add([0, both ? .95 : .5, 0], mul(Sx, -sd * (both ? .5 : .55))), mul(Hd, both ? -.12 : -.5))), r = within(st, Q, { p: m, aim, palm: mul(Hd, -1), pose: both ? "cover" : "rest", swing: H.swing ?? (both ? 38 : 26), ...(H.over === false ? {} : {}) }); if (H.pole) r.pole = H.pole; reach(st, Q, r.p, r); st.wanted = { ...(st.wanted ?? {}), [Q]: m }; over[Q] = true; continue; }
    if (!H?.at && kit.climb) { const { u, h: sH, z: sz } = kit.climb; if (u < .8) { const w = add(st.pos, F([sd * .34 * z, sH + .06 * z, sz + .32 * z])), r = within(st, Q, { p: w, aim: F([-sd * .15, -.12, 1]), palm: [0, -1, 0], pose: "rest", swing: 30 }); reach(st, Q, r.p, r); continue; } }
    if (!H?.at) {
      const c = (kit.c ?? 0) * sd; if (kit.run) { const w = add(shd, F([sd * .14 * z, -(.98 - .34 * Math.max(0, -c)) * (p.ua + p.fa) * .72, (-.62 * c + .1) * z])), r = within(st, Q, { p: w, aim: F([-sd * .1, .45 * -c, 1]), palm: F([-sd, 0, 0]), pose: "fist", swing: 18 }); reach(st, Q, r.p, r); }
      else if (pose === "stoop") { const kn = J["knee" + Q], w = add(kn, F([sd * .06 * z, .12 * z, .16 * z])), r = within(st, Q, { p: w, aim: F([-sd * .25, -.75, .5]), palm: F([0, -.4, -1]), pose: "rest", swing: 40 }); reach(st, Q, r.p, r); }
      else if (pose === "sit" && H?.lap !== false) { const w = add(L3(J["hip" + Q], J["knee" + Q], .62), [0, .24 * z, 0]), r = within(st, Q, { p: w, aim: F([-sd * .35, -.12, 1]), palm: [0, -1, .1], pose: "rest", swing: 26 }); reach(st, Q, r.p, r); }
      else hang(st, Q, { fwd: (.08 + .46 * -c * (pose === "walk" ? 1 : -1)) * z + (pose === "tiptoe" ? .16 * z : 0), bend: pose === "tiptoe" ? 1.6 : .5 + Math.abs(c) * .4, out: pose === "tiptoe" ? .12 * z : 0 }); continue;
    }
    const zh = zz + (H.z ?? .75) * z, pp = [H.at[0] / K, -((H.at[1] - Y) / K) + zh * TILT, zh], ps = POSE[H.pose ?? "relax"] ?? H.pose, v = sub(pp, shd), a = H.aim ? unit([H.aim[0], -H.aim[1], H.aim[2] ?? .12]) : unit(add(unit(v), [0, H.pose === "wave" ? 1.2 : -.05, .1])), r0 = { p: pp, aim: a, pose: ps, to: H.to, u: H.u, swing: H.swing ?? 32, ...(H.palm || H.pose === "wave" ? { palm: unit(Array.isArray(H.palm) ? H.palm : PALM[H.palm ?? "us"]) } : {}), ...(H.side ? { side: H.side } : {}) };
    if (H.pole) { const w = mv(Ry(-yaw), [H.pole[0], -H.pole[1], H.pole[2] ?? 0]); r0.pole = [w[0] * sd, w[1], w[2]]; }
    const r = within(st, Q, r0); reach(st, Q, r.p, r); st.wanted = { ...(st.wanted ?? {}), [Q]: pp }; over[Q] = H.over !== false;
  }
  dressHands(st); return { who, o, st, mine, over, z, lx, Y };
}
const L3 = (a, b, u) => a.map((v, i) => lerp(v, b[i], u));
function points(u, cam, head) {
  const { st, mine } = u, J = solved(st).J, px = (p) => cam.px(p).slice(0, 2), at = { ...head, chest: px(J.chest) }, miss = {}, hl = st.P.handLen;
  for (const S of ["L", "R"]) { const Q = mine(S), h = st.hands[Q], g = gripOf(h.pose, h), w = J["wrist" + Q], grip = sub(add(w, mul(h.aim, g[0] * hl)), mul(h.thumb, g[1] * hl)); at["hand" + S] = px(grip); for (const [n, j] of [["shoulder", "shoulder"], ["elbow", "elbow"], ["wrist", "wrist"], ["hip", "hip"], ["knee", "knee"], ["foot", "ball"]]) at[n + S] = px(J[j + Q]); at["aim" + S] = (() => { const d = cam.dir(h.aim); return Math.atan2(d[1], d[0]) / D2R; })(); if (st.wanted?.[Q]) { const a = px(st.wanted[Q]), b = at["hand" + S]; miss[S] = R1(Math.hypot(a[0] - b[0], a[1] - b[1])); } }
  return { at, miss };
}
const armsOnly = (P) => ({ ...P, draw(st, cam) { const r = P.draw(st, cam); return { ...r, lower: "", torso: "", headBack: "", hairMid: "", headFront: "" }; } });

export function person(who, o = {}) {
  return lit(o, () => {
    const u = setUp(who, o, o.k), { st } = u, cam = camera({ x: 0, y: u.Y, k: o.k, tilt: TILT, lt: u.lx }); if (o.blanket) st.P.collar = (q) => ({ front: blanket(u, q.cam, null, o).tie }); let head = {}, teeth = ""; const draw = st.P.head; st.P.head = (a, b) => { const h = draw(a, b); head = h.at ?? {}; teeth = h.teeth ?? ""; return h; };
    const fin = (s) => slim(o.rim ? rimmed(s, o.rim, .022 * o.k * u.lx) : s); st.hide = { L: !!u.over.L, R: !!u.over.R }; let front = fin(scene([st], [], cam).svg), hands = ""; const { at, miss } = points(u, cam, head);
    if (u.over.L || u.over.R) { const s2 = { ...st, P: armsOnly({ ...st.P, head: () => ({ back: "", front: "", at: {} }) }), hide: { L: !u.over.L, R: !u.over.R } }; hands = fin(scene([s2], [], cam).svg); }
    if (o.blanket) { const b = blanket(u, cam, at, o); front = b.back + front + b.front; }
    front = once(front); hands = once(hands) + teeth; return { back: "", front, hands, svg: front + hands, at, miss };
  });
}
export function group(L) {
  const K = L[0].k; return lit(L[0], () => {
    const name = (o, i) => (L.findIndex((q) => q.who === o.who) === i ? o.who : o.who + i), Y = Math.max(...L.map((o, i) => setUp(o.who, { ...o, hands: undefined }, K, name(o, i)).Y)), us = L.map((o, i) => setUp(o.who, o, K, name(o, i), Y)), cam = camera({ x: 0, y: Y, k: K, tilt: TILT, lt: us[0].lx }), heads = us.map(() => ({})); us.forEach((u, i) => { const d = u.st.P.head; u.st.P.head = (a, b) => { const h = d(a, b); heads[i] = h.at ?? {}; return { ...h, front: h.front + (h.teeth ?? "") }; }; });
    let svg = scene(us.map((u) => u.st), [], cam).svg; svg = once(slim(svg)); if (L[0].rim) svg = rimmed(svg, L[0].rim, .02 * K * us[0].lx); return { back: "", front: svg, hands: "", svg, people: us.map((u, i) => points(u, cam, heads[i])) };
  });
}

// ---------- Axel's blanket: tied at the neck, it flies behind him like a cape
function blanket(u, cam, at, o) {
  const { st } = u, s = solved(st), { J, Ru } = s, z = u.z, t = o.t ?? 0, w = o.wind ?? [0, 0], W = clamp(Math.hypot(...w)), len = 2.05 * z, X = mv(Ru, [1, 0, 0]), B = mv(Ru, [0, 0, -1]), nk = add(J.neck, mul(B, .13 * z)), back = cam.z(B) > .15, N = 9, rows = [], c = { f: M.blanket, s: M.blanketS, l: mix(M.blanket, M.white, .4) }, k = cam.k;
  let q = nk; const F = [w[0], -w[1] * .6 + .02, B[2] * .3]; for (let j = 0; j <= N; j++) { const v = j / N, rip = Math.sin(v * 6.5 - t * 12) * .16 * W, d = unit(add(mul(add([0, -1, 0], mul(B, .3)), 1 - W * sm(0, .35, v) * .93), mul(add(F, [0, rip * 1.6, 0]), W * sm(0, .35, v) * 1.5))); if (j) q = add(q, mul(d, len / N)); const ax = unit(add(mul(X, 1 - .75 * v * W), mul([.12 * Math.sin(v * 5 - t * 9), 1, 0], .95 * W * sm(0, .4, v) * (X[2] < 0 ? -1 : 1)))), hw = z * lerp(.5, .72 + .07 * Math.sin(t * 7 + 1) * W, v ** .7); rows.push([-1, -.5, 0, .5, 1].map((e) => cam.px(add(q, add(mul(ax, e * hw), [0, rip * .5 * e * z * v, 0]))).slice(0, 2))); }
  const col = (i) => rows.map((r) => r[i]), hem = rows.at(-1).map(([x, y], i) => [x, y + (i % 2 ? .05 * k : 0)]), D = curve([...col(0).slice(0, -1), ...hem, ...col(4).slice(0, -1).reverse()], [0, N, N + 4, 2 * N + 4]), id = uid("k"), lw = Math.max(3.5, .026 * k), stripe = (v, a) => { const j = v * N, i = Math.min(N - 1, Math.floor(j)), P = rows[i].map((p, e) => L2(p, rows[i + 1][e], j - i)); return line(curve(P, [], false), a * k, M.cap); };
  const cloth = `<defs><path id="${id}" d="${D}"/></defs><clipPath id="${id}c"><path d="${D}"/></clipPath><use href="#${id}" fill="${INK}" stroke="${INK}" stroke-width="${R1(lw * 2)}" stroke-linejoin="round"/><use href="#${id}" fill="${c.s}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(.06 * k * u.lx)}" y="${R1(-.05 * k)}" fill="${c.f}"/>${stripe(.8, .05)}${stripe(.88, .025)}${stripe(.73, .02)}${[1, 2, 3].map((i) => stroke(col(i).slice(1), .06 * k, c.s, .85, .5, .2)).join("")}${[1, 3].map((i) => stroke(rows.slice(1).map((r) => L2(r[i], r[i + 1] ?? r[i - 1], .4)), .035 * k, c.l, .8, .4, .4)).join("")}</g>`;
  // over the shoulders and tied under the chin
  const sh = (S) => cam.px(add(J["shoulder" + S], [0, .1 * z, 0])).slice(0, 2), fr = cam.z(mv(Ru, [0, 0, 1])) > -.1, th = cam.px(add(J.neck, mv(Ru, [0, -.16 * z, .24 * z]))).slice(0, 2), nb = cam.px(add(J.neck, mv(Ru, [0, .02 * z, -.2 * z]))).slice(0, 2); let tie = "";
  if (fr) { for (const S of ["L", "R"]) { const a = sh(S), P = curve([[nb[0], nb[1] - .02 * k], L2(nb, a, .75), [a[0], a[1] + .1 * k], [lerp(a[0], th[0], .5), lerp(a[1], th[1], .5) + .1 * k], [th[0], th[1] + .06 * k], [th[0], th[1] - .06 * k], [lerp(nb[0], th[0], .5), lerp(nb[1], th[1], .4)]], [0]); tie += `<path d="${P}" fill="${INK}" stroke="${INK}" stroke-width="${R1(lw * 1.8)}" stroke-linejoin="round"/><path d="${P}" fill="${c.f}"/>` + stroke([L2(a, th, .2), L2(a, th, .5), L2(a, th, .85)].map(([x, y]) => [x, y + .03 * k]), .03 * k, c.s); } for (const g of [-1, 1]) { const e = curve([[th[0], th[1]], [th[0] + g * .12 * k + w[0] * .1 * k, th[1] + .12 * k], [th[0] + g * .1 * k + w[0] * .22 * k, th[1] + .27 * k], [th[0] + g * .01 * k + w[0] * .1 * k, th[1] + .14 * k]], [0, 2]); tie += `<path d="${e}" fill="${c.f}" stroke="${INK}" stroke-width="${R1(lw * .9)}" stroke-linejoin="round"/>`; } tie += `<ellipse cx="${R1(th[0])}" cy="${R1(th[1])}" rx="${R1(.075 * k)}" ry="${R1(.065 * k)}" fill="${c.l}" stroke="${INK}" stroke-width="${R1(lw * .9)}"/>`; }
  return { back: back ? "" : cloth, front: back ? cloth : "", tie };
}
