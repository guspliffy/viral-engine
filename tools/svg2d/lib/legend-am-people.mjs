// Red or blue? (Aka Manto): KIYO AND THE CARETAKER for the shot writer. You name the head's place on the screen (AP.VIEWS) and what they do; body, arms, clothes, breath, blinks, moving scarf and skirt follow. K1, 24 Dec 2026.
//   const p = person("kiyo" | "man", { x, y, k (HEAD CENTRE in px, px per head height: AP.VIEWS), yaw, headYaw, pitch, roll, lean, bow, pose, step, u, expr, look, talk, hands: { L: { at, z, pose, aim }, R }, brush: "L" | "R", cut, coat, t, seed }) -> { back, body, head, hands, svg, at, miss }   (AM.resetIds(); resetIds(); AM.mood(..) first)
import * as AM from "./legend-am-look.mjs";
import { camera, scene, solved, reach, within, resetIds as figIds } from "./folklore/base/figure.mjs";
import { standing, hang, footAt } from "./folklore/base/stand.mjs";
import "./folklore/base/moves.mjs";   // first, or the base imports itself in a circle
import { walkPose } from "./folklore/base/moves-ground.mjs";
import { kneel as kitKneel } from "./kit/moves.mjs";
import { skirtRings } from "./folklore/base/skirt.mjs";
import { gripOf, arm as sleeveTube, hand as mitten, lineW, HANDS } from "./folklore/base/limbs.mjs";
import { neck } from "./folklore/base/people/kate.mjs";
import { logArm, logHand, logLeg } from "./limbs.mjs";
import { MAKE } from "./folklore/base/people/aka-manto.mjs";
import { blinkAt, form, stroke, brush, fillP, clipped, hull, sm } from "./folklore/cast/am-heads.mjs";
import { add, sub, mul, unit, mv, Ry } from "./kit/skeleton.mjs";
const { M, E, INK, lerp, clamp, hash, mix, uid } = AM, D2R = Math.PI / 180, TAU = Math.PI * 2, R1 = (v) => Math.round(v * 10) / 10;
export const resetIds = figIds;
const TILT = 0.12, SEED = { kiyo: 3, man: 8 }, L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
const PALM = { down: [0, -1, 0.1], up: [0, 1, 0.1], us: [0, 0, 1], away: [0, 0, -1] }, POSE = { relax: "relax", grip: "grip", flat: "palm", push: "palm", spread: "palm", point: "pointUp", fist: "fist", rest: "rest", hold: "hold" };
const LIT = ["skin", "skinL", "cold", "scarf", "scarfL", "cardi", "cardiL", "blouse", "apron", "apronL", "skirt", "skirtL", "sock", "sandal", "hairKL", "patch", "cap", "capL", "shirt", "vest", "trous", "porc", "porcL"];
function lit(L, fn) {   // the lit tones take the colour of the lamp, the shadows keep the colour of the room
  if (!L?.col || !(L.a > 0)) return fn(); const old = {}, h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), c2 = h(L.col), a = clamp(L.a) * 0.42; for (const q of LIT) { old[q] = M[q]; M[q] = "#" + h(M[q]).map((v, i) => Math.round(255 - (255 - v) * (255 - c2[i] * a) / 255).toString(16).padStart(2, "0")).join(""); }
  try { return fn(); } finally { Object.assign(M, old); }
}
// a hard edge light: every form of the base gets a thin rim inside its outline on the side away from the lamp
const rimmed = (svg, col, d) => svg.replace(/<use href="#([^"]+)" fill="([^"]+)"\/>(?=(?:<clipPath id="\1c"><use href="#\1"\/><\/clipPath>)?<g clip-path="url\(#\1c\)">)/g, (m, id, tone) => `<use href="#${id}" fill="${col}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(d)}" y="${R1(-Math.abs(d) * 0.3)}" fill="${tone}"/></g>`);
// the base writes every hull in absolute numbers: written in short steps the same picture weighs a third
const thinOut = (P) => { const keep = new Uint8Array(P.length), go = [[0, P.length - 1]]; keep[0] = keep[P.length - 1] = 1; while (go.length) { const [a, b] = go.pop(), dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], l = Math.hypot(dx, dy); let w = 0, n = -1; for (let i = a + 1; i < b; i++) { const ex = P[i][0] - P[a][0], ey = P[i][1] - P[a][1], d = l > 0.5 ? Math.abs(ex * dy - ey * dx) / l : Math.hypot(ex, ey); if (d > w) { w = d; n = i; } } if (w > 3) { keep[n] = 1; go.push([a, n], [n, b]); } } return P.filter((_, i) => keep[i]); };
const short = (d) => { let cx = 0, cy = 0, o = "", first = true; for (const sub of d.slice(1).split("Z")) { if (!sub) continue; const P = thinOut(sub.replace(/^M/, "").split("L").map((q) => q.split(" ").map((v) => Math.round(+v * 10)))), num = (v) => { const a = Math.abs(v), t = (a % 10 ? (a < 10 ? "." + a : (a / 10).toFixed(1)) : String(a / 10)); return (v < 0 ? "-" : "") + t; }, pair = (x, y) => { const b = num(y); return num(x) + (b[0] === "-" ? b : " " + b); }; o += (first ? "M" : "m") + pair(P[0][0] - cx, P[0][1] - cy); [cx, cy] = P[0]; first = false; const sx = cx, sy = cy; let l = "l"; for (const [x, y] of P.slice(1)) { if (x === cx && y === cy) continue; const q = pair(x - cx, y - cy); o += l === "l" ? l + q : q[0] === "-" ? q : " " + q; l = ""; cx = x; cy = y; } o += "z"; cx = sx; cy = sy; } return o; };
const slim = (svg) => svg.replace(/<clipPath id="([^"]+)c">((?:<path d="[^"]*"\/>)+)<\/clipPath><defs><g id="\1">\2<\/g><\/defs>/g, (m, id, p) => `<defs><path id="${id}" d="${p.replace(/<path d="|"\/>/g, "")}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath>`).replace(/ d="(M[-\d. MLZ]+Z)"/g, (m, d) => ` d="${short(d)}"`);

// ---------- one person set up in the world, px per hh = o.k
function runPose(p, ph) {   // one instant of a run: phase 0 = the left foot lands
  const L = p.hip - p.ankle, S = 1.5 * L, ft = (q) => { q = ((q % 1) + 1) % 1; if (q < 0.36) { const u = q / 0.36; return { y: 0, z: lerp(0.3, -0.42, u) * S * 0.62, pitch: 44 * u ** 3, planted: u < 0.7 }; } const u = (q - 0.36) / 0.64, e = sm(0, 1, u); return { y: L * (0.5 * Math.sin(Math.PI * u) * (1 - 0.45 * u) + 0.02), z: lerp(-0.42, 0.3, e) * S * 0.62 + 0.1 * L * Math.sin(Math.PI * u), pitch: lerp(64, -14, sm(0.25, 1, u)), planted: false }; };
  const f = (Q, k) => { const q = ft(ph + k); return { ball: [(Q === "L" ? 1 : -1) * p.hw * 0.75, q.y, q.z + 0.3 * p.foot], pitch: q.pitch, planted: q.planted, yaw: 0 }; };
  return { root: [0, p.ankle + L * (0.93 + 0.035 * Math.sin(TAU * 2 * (ph - 0.12))), 0], feet: { L: f("L", 0), R: f("R", 0.5) }, c: Math.cos(TAU * (ph - 0.02)), twist: -9 * Math.cos(TAU * ph) };
}
function setUp(who, o, camY) {
  const K = o.k, P = MAKE[who]({ id: o.id ?? who, porcelain: o.porcelain }), p = P.prop, L = p.hip - p.ankle, t = o.t ?? 0, seed = o.seed ?? SEED[who], idle = o.idle ?? 1, yaw = o.yaw ?? 0, hy = o.headYaw ?? yaw, lean = o.lean ?? 0, bow = o.bow ?? 0, cy = Math.cos(yaw * D2R), sy = Math.sin(yaw * D2R), pose = o.pose ?? "stand", shv = clamp(o.shiver ?? 0);
  const still = who === "man" && o.expr === "still" ? 0 : 1, jig = shv * Math.sin(t * TAU * 8.3 + seed) * (0.7 + 0.3 * Math.sin(t * 2.3)), wt = Math.sin(t * 0.83 + seed * 2.1) * idle * still, side = lean * cy + wt * 0.6, fw = lean * sy + bow, br = idle * still * 0.026 * Math.sin(t * 1.9 + seed);
  const S0 = { side, pitch: fw * 0.4, bend: fw * 0.6, breath: 1, breathAmp: br, breathSh: br * 0.8 }; let kit, sw = { o: [0.018 * Math.sin(t * 1.3 + seed) * idle, 0, 0.014 * Math.sin(t * 1.7 + 1) * idle], tw: 1.5 * Math.sin(t * 1.1) * idle, fl: 0 }, wind = o.wind ?? 0.12 * Math.sin(t * 1.4 + seed);
  const f = (x, z = 0, m = {}) => ({ ...footAt(p, x, z), ...m }), kn = (v) => kitKneel(v * 1.45, { t0: 0, dur: 1.45, knees: "both" }, p);
  if (pose === "walk") { const w = walkPose(P, o.step ?? 0, { stride: o.stride ?? 1.15 }); kit = { root: w.root, feet: w.feet, roll: w.roll, twist: w.twist, c: w.c }; S0.pitch += w.pitch; S0.bend += w.bend; sw = { o: [0.03 * w.c, 0, -0.06], tw: 5 * w.c, fl: 0.05 }; wind -= 0.25 * sy; }
  else if (pose === "run") { const w = runPose(p, o.step ?? 0); kit = w; S0.pitch += 9; S0.bend += 7; sw = { o: [0.03 * w.c, 0.04, -0.2 + 0.05 * w.c], tw: 8 * w.c, fl: 0.22 }; wind -= 1.1 * sy; }
  else if (pose === "kneel" || pose === "getUp") { const q = kn(pose === "kneel" ? 1 : 1 - clamp(o.u ?? 0)); kit = { root: q.root, feet: q.feet, legPole: q.legPole, roll: q.roll, twist: q.twist }; S0.pitch += (q.pitch ?? 0) * 0.8 + (pose === "getUp" ? 14 * Math.sin(Math.PI * clamp(o.u ?? 0)) : 3); S0.bend += (q.bend ?? 0) * 0.8 + (pose === "getUp" ? 12 * Math.sin(Math.PI * clamp(o.u ?? 0)) : 4); }
  else if (pose === "sit") { kit = { root: [0, 0.33, 0], feet: { L: { ball: [p.hw * 1.5, 0.3, L * 0.93], pitch: -52, planted: false, yaw: 10 }, R: { ball: [-p.hw * 1.7, 0.34, L * 0.86], pitch: -44, planted: false, yaw: -8 } }, legPole: [0.15, 1, 0.25] }; S0.pitch += 4; S0.bend += 16; }
  else if (pose === "crouch") { kit = { root: [0, p.ankle + (p.thigh + p.shin || L) * 0.37, -0.13 * L], feet: { L: f(p.hw * 1.35, 0, { pitch: 22 }), R: f(-p.hw * 1.35, 0.1, { pitch: 14 }) }, legPole: [0.35, 0, 1] }; S0.pitch += 18; S0.bend += 20; }
  else if (pose === "reach") { kit = { root: [0, p.hip - 0.05, 0.05], feet: { L: f(p.hw * 1.3, 0.2), R: f(-p.hw * 1.3, -0.24, { pitch: 16 }) } }; S0.pitch += 5; S0.bend += 6; }
  else if (pose === "wall") { kit = { root: [0.02 * wt, p.hip - 0.05, -0.02], feet: { L: f(p.hw * 1.15, 0.14), R: f(-p.hw * 1.05, 0.1) } }; S0.pitch -= 4; S0.bend -= 2; S0.breathSh = 0.075 + br; }
  else kit = { root: [0.03 * wt, p.hip - 0.02, 0], feet: { L: f(p.hw * 1.25), R: f(-p.hw * 1.25) } };
  const st = standing(P, { t, yaw, seed, pose: { ...kit, ...S0, hands: {}, head: { yaw: clamp(((hy - yaw + 540) % 360) - 180, -78, 78), tilt: clamp(((o.roll ?? 0) - lean * 0.6) * cy, -30, 30), nod: clamp((o.pitch ?? 0) * 0.5, -14, 14) } } });
  st.noLegs = o.legs === false; if (who === "kiyo") st.swing = { skirt: sw }; const lx = o.light?.from ? (Math.sign(o.light.from[0] - o.x) || 1) : 1;
  st.face = { expr: o.expr ?? (who === "man" ? "kind" : "calm"), ...(o.look ? { look: o.look } : {}), talk: o.talk ?? 0, blink: Math.max(o.blink ?? 0, idle > 0 && o.blink === undefined ? blinkAt(t, seed) : 0), tear: o.tear, wetFace: o.wetFace, porcelain: o.porcelain, rainEyes: o.rainEyes, lt: lx, rim: o.rim ?? null, wind, past: o.past, seed, yaw: hy, roll: (o.roll ?? 0) + lean * 0.35 + 0.8 * wt + 0.5 * jig, pitch: o.pitch ?? 0, k: K, x: o.x + wt * 0.004 * K + 0.006 * K * jig, y: o.y - 0.004 * K * br * 20 };
  const c0 = camera({ x: 0, y: 0, k: K, tilt: TILT }); st.pos = [0, 0, 0]; st._s = null; const h = c0.px(solved(st).J.head), Y = camY ?? o.y - h[1]; st.pos = [(o.x - h[0]) / K, 0, 0]; st._s = null;
  // the arms: his own side of a screen side
  const mine = (S) => ((cy >= -1e-6) === (S === "L") ? "R" : "L"), F = (v) => mv(Ry(yaw), v), over = {}, J0 = solved(st).J, hold = who === "kiyo" && o.brush ? o.brush : null, want = {}; let bar = null;
  const go = (S, r) => { const Q = mine(S), q = within(st, Q, r); reach(st, Q, q.p, q); want[S] = r.p; };
  if (hold) { const g = (cy >= -1e-6 ? 1 : -1) * (hold === "L" ? -1 : 1), C = J0.chest, a = add(C, F([g * 0.17, -0.02, 0.47])), b = add(C, F([g * -0.05, -0.92, 0.5])), at = (u) => add(a, mul(sub(b, a), u)); bar = { a, b, g: hold === "L" ? 1 : -1, one: !!(o.hands?.[hold === "L" ? "R" : "L"]?.at) };
    for (const S of ["L", "R"]) { if (o.hands?.[S]?.at) continue; const up = S === hold, s2 = S === "L" ? 1 : -1; go(S, { p: at(up ? 0.38 : 0.68), aim: unit(F([s2 * (cy >= 0 ? 1 : -1) * 0.95, up ? 0.3 : 0.12, 0.12])), pose: "fist", swing: 26 }); over[S] = true; } if (o.hands?.[hold]?.at) bar = null; }
  for (const S of ["L", "R"]) {
    const Q = mine(S), sd = Q === "L" ? 1 : -1, H = o.hands?.[S], shd = J0["shoulder" + Q]; if (want[S]) continue;
    if (!H?.at) {
      const c = (kit.c ?? 0) * sd, J = solved(st).J;
      if (o.coat) { over[S] = null; continue; }
      if (pose === "run") { go(S, { p: add(shd, F([sd * (0.16 - 0.1 * Math.max(0, -c)), -0.72 * p.ua + 0.22 * Math.max(0, -c), 0.36 - 0.56 * c])), aim: unit(F([-sd * 0.25, 0.35 - 0.3 * c, 1 - 0.55 * Math.max(0, c)])), pose: "fist", pole: [0.45, -0.5, -0.9] }); over[S] = undefined; }
      else if (pose === "wall") { go(S, { p: add(shd, F([sd * 0.42, -0.9 * (p.ua + p.fa), -0.02])), aim: unit(F([sd * 0.35, -1, 0.05])), palm: F([0, 0, -1]), pose: "palm", swing: 50 }); }
      else if (pose === "kneel" || pose === "crouch") { const k0 = J["knee" + Q], hp = J["hip" + Q]; go(S, { p: add(add(mul(k0, 0.7), mul(hp, 0.3)), F([sd * 0.02, 0.27, 0.06])), aim: unit(F([-sd * 0.35, -0.35, 1])), palm: [0, -1, 0.1], pose: "rest", swing: 34 }); over[S] = true; }
      else if (pose === "sit") { const k0 = J["knee" + Q]; go(S, { p: add(k0, F([sd * 0.03, 0.2, -0.18])), aim: unit(F([-sd * 0.2, -0.1, 1])), palm: [0, -1, 0.1], pose: "rest", swing: 30 }); over[S] = true; }
      else hang(st, Q, { fwd: 0.08 + 0.42 * c * (pose === "walk" ? 1 : 0), bend: 0.45 + Math.abs(c) * 0.5 });
      continue;
    }
    const zh = H.z ?? 0.62, j = [0.01 * jig * (S === "L" ? 1 : -1), 0.006 * jig, 0], pt = [H.at[0] / K, -((H.at[1] - Y) / K) + zh * TILT, zh], q = add(pt, j), ps = POSE[H.pose ?? "relax"] ?? H.pose, v = sub(q, shd), a = H.aim ? unit([H.aim[0], -H.aim[1], H.aim[2] ?? 0.12]) : unit(add(unit(v), [0, -0.05, 0.1])), r = { p: q, aim: a, pose: ps, to: POSE[H.to] ?? H.to, u: H.u, swing: H.swing ?? 32, ...(H.palm ? { palm: unit(Array.isArray(H.palm) ? H.palm : PALM[H.palm]) } : {}), ...(H.side ? { side: H.side } : {}) };
    if (H.pole) { const w = mv(Ry(-yaw), [H.pole[0], -H.pole[1], H.pole[2] ?? 0]); r.pole = [w[0] * sd, w[1], w[2]]; }
    go(S, r); over[S] = H.over !== false;
  }
  return { who, o, st, mine, over, lx, Y, want, bar, jig };
}

// ---------- the arm. A short knitted sleeve (or a long shirt sleeve), the bare forearm in it, the simple hand: drawn here, because the base's sleeve always ends at the wrist
const capsule = (P, ws, n = 18) => { const E = P.map((p, i) => Array.from({ length: n }, (_, j) => [p[0] + Math.cos(TAU * j / n) * ws[i], p[1] + Math.sin(TAU * j / n) * ws[i]])); return E.slice(1).map((e, i) => "M" + hull([...E[i], ...e]).map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L") + "Z"); };
function armArt(u, S, cam, coat) {
  const { st, mine } = u, Q = mine(S), s = solved(st), { J } = s, k = cam.k, w = lineW(k), P = st.P, V = P.sleeve, sd = Q === "L" ? 1 : -1, h = st.hands?.[Q] ?? { pose: "relax" }, a3 = J["shoulder" + Q], e3 = J["elbow" + Q], w3 = J["wrist" + Q], px = (q) => cam.px(q).slice(0, 2), sh = px(a3), el = px(e3), wr = px(w3), sk = P.skin(st), lt = cam.lt ?? 1;
  const nk = px(add(J.chest, mv(s.Ru, [sd * 0.12, 0.02, 0]))), root = [(nk[0] - sh[0]) * 0.42, (nk[1] - sh[1]) * 0.42], zs = cam.z(a3) - cam.z(J.chest), far = zs < -0.2 * s.P.sw - 0.06 || (zs < -0.05 && cam.z(e3) - cam.z(J.chest) < -0.4), face = cam.rot(mv(s.Ru, [0, 0, 1])), rootV = far ? [root[0] * 1.8, root[1] * 1.8 + 0.12 * k] : Math.hypot(...root) > 0.03 * k ? root : [0, -0.04 * k], faceV = Math.abs(face[0]) > 0.35 && face[2] > -0.45 ? Math.sign(face[0]) : 0;
  const u2 = [el[0] - sh[0], el[1] - sh[1]], f2 = [wr[0] - el[0], wr[1] - el[1]], fl = Math.hypot(...f2), fs = fl / k / s.P.fa, bd = Math.acos(clamp((u2[0] * f2[0] + u2[1] * f2[1]) / ((Math.hypot(...u2) * fl) || 1), -1, 1)) / D2R, fold = fs < 0.5 || bd > 78, toward = cam.z(w3) >= cam.z(a3) - 0.05, at = fs < 0.42 && toward;
  const end = L2(el, wr, V.to), dir = Math.atan2(f2[1], f2[0]), F = [Math.cos(dir), Math.sin(dir)], N = [-F[1], F[0]];
  // hand
  const fore = unit(sub(w3, e3)), aim = h.aim ?? fore, ad = cam.dir(aim), fd = cam.dir(fore), al = Math.hypot(...ad), fdir = Math.hypot(...fd) > 0.12 ? Math.atan2(fd[1], fd[0]) / D2R : dir / D2R, ang = al > 0.12 ? Math.atan2(ad[1], ad[0]) / D2R : fdir, th = h.thumb ?? mv(s.Ru, [-sd * 0.35, 0, 1]), t2 = cam.dir(th), un = [Math.cos(ang * D2R), Math.sin(ang * D2R)], cr = t2[0] * un[1] - t2[1] * un[0], side = h.side ?? (Math.abs(cr) > 0.06 ? Math.sign(cr) : sd), curl = clamp((0.62 - al) / 0.5), len = P.handLen * lerp(0.84, 1, clamp(al)), rot = side > 0 ? ang : ang - 180;
  const H = mitten(h.pose, { x: wr[0], y: wr[1], ang: rot, side, k, len, skin: sk, fdir, to: h.to ?? (curl > 0 ? "fist" : undefined), u: h.to ? h.u : curl, lt, noStub: true, w: w * 0.92 });
  const tip = P.tips ? tipArt(H.under, h, wr, rot, side, len * k) : "";
  // bare forearm: from inside the sleeve to the wrist, one silhouette with the hand
  const b0 = coat ? 0.42 : V.to - 0.12, fa = [L2(el, wr, b0), L2(el, wr, (b0 + 1) / 2), wr], bw = [b0, (b0 + 1) / 2, 1].map((v) => lerp(V.bare[0], V.bare[1], v) * k), nb = (v, z) => [fa[v][0] + N[0] * bw[v] * z, fa[v][1] + N[1] * bw[v] * z], fp = `M${[nb(0, 1), nb(1, 1.02), nb(2, 1), [wr[0] + F[0] * bw[2] * 0.7, wr[1] + F[1] * bw[2] * 0.7], nb(2, -1), nb(1, -1.02), nb(0, -1)].map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}Z`;
  const edge = [1, -1].map((z) => `M${[nb(0, z), nb(1, z * 1.02), nb(2, z)].map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}`).join(""), id = uid("fa"), skin = `<path d="${edge}" stroke="${INK}" stroke-width="${R1(w * 1.84)}" fill="none" stroke-linejoin="round"/>${H.under}<defs><path id="${id}" d="${fp}"/></defs><clipPath id="${id}c"><use href="#${id}"/></clipPath><use href="#${id}" fill="${mix(sk.f, sk.s, 0.75)}"/><g clip-path="url(#${id}c)"><use href="#${id}" x="${R1(0.04 * k * lt)}" y="${R1(-0.045 * k)}" fill="${sk.f}"/></g>${tip}${H.over}`;
  const own = `${P.id}.${Q}`, prof = Math.abs(face[0]) > 0.62, ul = Math.hypot(...cam.dir(sub(e3, a3))) / s.P.ua, cuff = L2(el, wr, V.to);
  logArm({ owner: own, shoulder: sh, elbow: el, wrist: wr, k: 1, headH: k, headW: 0.8 * k, handLen: P.handLen * k, sleeveW: 2 * V.w[0] * k, cuff, glove: wr, side: prof, midX: cam.px(J.chest)[0], fore: Math.min(ul, Math.hypot(...fd)) > 0.96 ? 1 : 0.9, holding: !!h.touching && !!h.target, ...(coat ? { edge: true } : {}) });
  logHand({ owner: own, wrist: H.at.wrist, tip: H.at.tip, grip: H.at.grip, pose: h.pose, headH: k, big: true });
  if (coat) return { far: false, svg: skin, at: H.at };
  // the knitted cuff, then the sleeve
  const c = V.c, rb = V.rib, rl = rb.len * k, r0 = [end[0] - F[0] * rl * 0.6, end[1] - F[1] * rl * 0.6], r1 = [end[0] + F[0] * rl * Math.max(0.35, Math.min(1, fs)), end[1] + F[1] * rl * Math.max(0.35, Math.min(1, fs))], q = (p, z, m = 0) => [p[0] + N[0] * z * k + F[0] * m * k, p[1] + N[1] * z * k + F[1] * m * k], rw = rb.w;
  const rd = `M${[q(r0, rw), q(r1, rw * 0.97), q(r1, rw * 0.5, 0.02), q(r1, -rw * 0.5, 0.02), q(r1, -rw * 0.97), q(r0, -rw)].map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}Z`, ribs = rb.plain ? stroke([q(r0, rw, rb.len * 0.5), q(r0, 0, rb.len * 0.55), q(r0, -rw, rb.len * 0.5)], w * 0.6, V.dk) : [-0.7, -0.35, 0, 0.35, 0.7].map((z) => stroke([q(r0, rw * z), q(r1, rw * z)], w * 0.55, V.dk)).join(""), rib = form([rd], { f: rb.c.f, s: rb.c.d }, k, { lt, sh: 0.03, lw: w * 0.42, inside: ribs });
  const E0 = V.w[2] * k - w / 2, E1 = V.w[3] * k - w / 2;
  const wool = (A, z = 1) => A.map(([p, r, m, n2, col]) => stroke([p, r, m], w * n2 * z, col, 0.9)).join("");
  let sleeve, disc = "";
  const el2 = (() => { const m = L2(sh, end, 0.5), v = [el[0] - m[0], el[1] - m[1]], l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l]; })();
  const patch = V.patch && (bd > 22 || face[2] < -0.2) ? (() => { const r = E0, o2 = bd > 22 ? 0.42 : 0, p = [el[0] + el2[0] * r * o2, el[1] + el2[1] * r * o2], a = Math.atan2(el2[1], el2[0]) + Math.PI / 2, C = Math.cos(a), Z = Math.sin(a), cid = uid("pt"), d = Array.from({ length: 14 }, (_, i) => { const t = TAU * i / 14, x = Math.cos(t) * r * 0.98 * (1 + 0.05 * Math.sin(i * 2.1)), y = Math.sin(t) * r * 0.66; return `${R1(p[0] + x * C - y * Z)} ${R1(p[1] + x * Z + y * C)}`; }).join("L"); return `<clipPath id="${cid}"><circle cx="${R1(el[0])}" cy="${R1(el[1])}" r="${R1(r * 0.985)}"/></clipPath><g clip-path="url(#${cid})"><path d="M${d}Z" fill="${V.patch}" stroke="${mix(V.patch, INK, 0.65)}" stroke-width="${R1(w * 0.7)}" stroke-dasharray="${R1(0.05 * k)} ${R1(0.022 * k)}"/></g>`; })() : "";
  if (!fold) {
    const A = sleeveTube({ from: sh, to: end, elbow: el, k, widths: V.w, cloth: c, root: rootV, face: faceV, behind: far, lt, cuff: 0, inside: ({ C, H: hw }) => { const g = (u0, v) => { const i = clamp(u0) * (C.length - 1), j = Math.min(C.length - 2, Math.floor(i)), z = i - j, a = Math.atan2(C[j + 1][1] - C[j][1], C[j + 1][0] - C[j][0]), y = hw(u0) * v; return [lerp(C[j][0], C[j + 1][0], z) - Math.sin(a) * y, lerp(C[j][1], C[j + 1][1], z) + Math.cos(a) * y]; }; return wool([[g(0.3, -0.5 * lt), g(0.38, -0.4 * lt), g(0.47, -0.5 * lt), 1.5, V.l], [g(0.72, -0.45 * lt), g(0.8, -0.35 * lt), g(0.9, -0.45 * lt), 1.4, V.l], [g(0.5, 0.75), g(0.56, 0.3), g(0.62, 0.05), 0.9, V.dk], [g(0.5, -0.75), g(0.57, -0.35), g(0.66, -0.2), 0.8, V.dk], [g(0.97, 0.7), g(0.9, 0.5), g(0.82, 0.55), 0.8, V.dk], [g(0.98, -0.5), g(0.92, -0.3), g(0.85, -0.3), 0.8, V.dk], [g(0.24, 0.55), g(0.32, 0.4), g(0.4, 0.5), 0.8, V.dk]]); } });
    return { far, svg: skin + rib + A.svg + patch, at: H.at };
  }
  const U = sleeveTube({ from: sh, to: el, elbow: L2(sh, el, 0.5), k, widths: [V.w[0], lerp(V.w[0], V.w[1], 0.6), V.w[2], V.w[2]], cloth: c, root: rootV, face: faceV, behind: far, lt, cuff: 0, inside: () => wool([[L2(sh, el, 0.3).map((v, i) => v + [-0.05 * lt, 0][i] * k), L2(sh, el, 0.45).map((v, i) => v + [-0.04 * lt, 0][i] * k), L2(sh, el, 0.62).map((v, i) => v + [-0.06 * lt, 0][i] * k), 1.5, V.l]]) }).svg;
  const mid = L2(el, end, 0.6), fp2 = capsule([el, mid, end], [E0, lerp(E0, E1, 0.6) * 1.03, E1]), Fo = form(fp2, { f: c.f, s: c.d }, k, { lt, sh: 0.05, lw: w * 0.5, inside: wool([[q(mid, 0.09, -0.05), q(mid, 0.05, 0), q(mid, 0.08, 0.07), 0.9, V.dk], [q(end, -0.08, -0.03), q(end, -0.05, -0.09), q(end, -0.07, -0.14), 0.9, V.dk], [q(mid, -0.07, -0.1), q(mid, -0.055, -0.02), q(mid, -0.075, 0.05), 1.4, V.l]]) });
  const cid = uid("ed"), rr = E0 - w * 0.15; disc = `<clipPath id="${cid}">${toward ? `<circle cx="${R1(el[0] - F[0] * 0.02 * k)}" cy="${R1(el[1] - F[1] * 0.02 * k)}" r="${R1(rr)}"/>` : `<circle cx="${R1(el[0])}" cy="${R1(el[1])}" r="${R1(rr)}"/>`}</clipPath><g clip-path="url(#${cid})"><g>${capsule([sh, el], [V.w[1] * k - w / 2, E0]).map((d) => `<path d="${d}" fill="${mix(c.f, c.d, 0.62)}"/><path d="${d}" transform="translate(${R1(0.05 * k * lt)} ${R1(-0.03 * k)})" fill="${c.f}"/>`).join("")}${fp2.map((d) => `<path d="${d}" fill="${mix(c.f, c.d, 0.62)}"/><path d="${d}" transform="translate(${R1(0.05 * k * lt)} ${R1(-0.03 * k)})" fill="${c.f}"/>`).join("")}</g></g>`;
  // the crease at the inner side of the elbow
  const inn = [el[0] - el2[0] * E0 * 0.9, el[1] - el2[1] * E0 * 0.9], crease = fs > 0.3 ? stroke([inn, L2(inn, el, 0.45), [lerp(inn[0], el[0], 0.8) + F[0] * 0.03 * k, lerp(inn[1], el[1], 0.8) + F[1] * 0.03 * k]], w * 0.95, INK) : "";
  const mouth = at ? (() => { const rx = rw * 0.92 * k, d = Array.from({ length: 20 }, (_, i) => { const a = TAU * i / 20; return `${R1(r1[0] + N[0] * Math.cos(a) * rx + F[0] * Math.sin(a) * rx * 0.55)} ${R1(r1[1] + N[1] * Math.cos(a) * rx + F[1] * Math.sin(a) * rx * 0.55)}`; }).join("L"); return `<path d="M${d}Z" fill="${mix(c.d, INK, 0.5)}" stroke="${INK}" stroke-width="${R1(w)}"/>`; })() : "";
  if (!toward) return { far, svg: skin + rib + Fo + U + disc + patch, at: H.at };
  if (at) return { far, svg: U + rib.replace(/^/, "") + Fo + disc + patch + rib + mouth + skin, at: H.at };
  return { far, svg: U + skin + rib + Fo + disc + crease + patch, at: H.at };
}
// blue fingertips: a hard, uneven edge over the last third of the hand
function tipArt(under, h, wr, rot, side, S) {
  const m = under.match(/<use href="#(mbh\d+)"/); if (!m) return ""; const a = rot * D2R, C = Math.cos(a), Z = Math.sin(a), T = ([x, y]) => { const X = x * S * side, Y = y * S; return [wr[0] + X * C - Y * Z, wr[1] + X * Z + Y * C]; }, H = HANDS[h.pose] ?? HANDS.relax, xm = Math.max(...H.m.map((p) => p[0])), band = (x) => `M${[[x + 0.03, -0.5], [x - 0.02, -0.22], [x + 0.035, -0.05], [x - 0.015, 0.1], [x + 0.03, 0.24], [x, 0.5], [1.4, 0.5], [1.4, -0.5]].map(T).map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}Z`, id = uid("tp"); let s = `<clipPath id="${id}"><use href="#${m[1]}"/></clipPath><g clip-path="url(#${id})"><path d="${band(xm * 0.62)}" fill="${M.cold}" opacity=".42"/><path d="${band(xm * 0.8)}" fill="${M.cold}" opacity=".85"/></g>`;
  if (h.pose === "pointUp") { const q = [[0.86, -0.215], [1.06, -0.205]].map(T); s += `<path d="M${R1(q[0][0])} ${R1(q[0][1])}L${R1(q[1][0])} ${R1(q[1][1])}" stroke="${M.cold}" stroke-width="${R1(0.18 * S)}" stroke-linecap="round" opacity=".85"/>`; } return s;
}
// the scrubbing brush: a wooden handle, bristles on one side. a, b = its two ends on the screen, flip = the side of the bristles
export function scrubBrush(a, b, k, o = {}) {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, F = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], N = [-F[1], F[0]], g = o.flip ?? -1, L = l / k, T = ([x, y]) => [a[0] + F[0] * x * k + N[0] * y * k * g, a[1] + F[1] * x * k + N[1] * y * k * g], lw = Math.max(3, 0.02 * k), pl = (P) => `M${P.map(T).map((p) => `${R1(p[0])} ${R1(p[1])}`).join("L")}Z`;
  const w = [[0.0, -0.05], [0.05, -0.095], [0.2, -0.105], [L * 0.52, -0.095], [L * 0.62, -0.06], [L * 0.9, -0.052], [L * 0.98, -0.035], [L, 0], [L * 0.98, 0.035], [L * 0.9, 0.052], [L * 0.62, 0.06], [L * 0.54, 0.075], [0.04, 0.075], [0, 0.04]], br = [[0.045, 0.06], [0.02, 0.2]], n = 9; for (let i = 0; i <= n; i++) br.push([0.02 + (L * 0.55) * i / n, 0.2 + 0.022 * (i % 2) + 0.01 * hash(i)]); br.push([L * 0.53, 0.06]);
  let st = ""; for (let i = 0; i < 9; i++) { const x = 0.07 + (L * 0.45) * i / 8; st += stroke([T([x, 0.085]), T([x - 0.006, 0.18])], lw * 0.6, i % 3 ? mix(M.bristle, M.ropeD, 0.7) : INK, 0.8); }
  return form([pl(br)], { f: M.bristle, s: M.rope }, k, { lt: o.lt, lw: lw * 0.75, sh: 0.02, inside: st }) + form([pl(w)], { f: M.wood, s: M.woodD }, k, { lt: o.lt, lw: lw * 0.85, sh: 0.035, inside: stroke([T([0.08, -0.05]), T([0.2, -0.062]), T([L * 0.5, -0.05])], lw * 0.8, M.woodL, 0.9) + stroke([T([0.1, 0.01]), T([0.24, 0.0]), T([L * 0.55, 0.015])], lw * 0.45, M.woodD, 0.9) + stroke([T([L * 0.6, -0.02]), T([L * 0.76, -0.026]), T([L * 0.93, -0.012])], lw * 0.7, M.woodL, 0.9) });
}

export function person(who, o = {}) {
  if (!MAKE[who]) throw new Error(`legend-am-people: no person "${who}" (have ${Object.keys(MAKE).join(", ")})`);
  return lit(o.light, () => {
    const u = setUp(who, o), { st } = u, cam = camera({ x: 0, y: u.Y, k: o.k, tilt: TILT, lt: u.lx }); let hd = { back: "", front: "", at: {} }; const draw = st.P.head; st.P.head = (a, b) => { hd = draw(a, b); return { back: "", front: "", at: hd.at }; };
    st.hide = { L: true, R: true }; const fin = (s) => slim(o.rim ? rimmed(s, o.rim, 0.02 * o.k * u.lx) : s); let body = fin(scene([st], [], cam).svg);
    let back = hd.back, head = hd.front, hands = ""; const arms = {}; for (const S of ["L", "R"]) { if (o.coat && !u.want[S]) continue; arms[S] = armArt(u, S, cam, !!o.coat); }
    if (u.bar) { const p = (v) => cam.px(v).slice(0, 2); hands += scrubBrush(p(u.bar.a), p(u.bar.b), o.k, { lt: u.lx, flip: -u.bar.g }); }
    const Z = (S) => cam.z(solved(st).J["wrist" + u.mine(S)]);
    for (const S of ["L", "R"].filter((q) => arms[q]).sort((a, b) => (u.bar ? (a === o.brush ? 1 : -1) : Z(a) - Z(b)))) { const a = arms[S], s = fin(a.svg); if (u.over[S] || o.coat) hands += s; else if (a.far || u.over[S] === false) back += s; else body += s; }
    if (o.coat) { const n = neck(st, cam, st.P.skin(st), st.P.neckR), id = uid("nk"), y = (hd.at.chin?.[1] ?? o.y + 0.5 * o.k) + 0.12 * o.k; head = `<clipPath id="${id}"><rect x="${R1(o.x - o.k)}" y="${R1(o.y - o.k)}" width="${R1(2 * o.k)}" height="${R1(y - o.y + o.k)}"/></clipPath><g clip-path="url(#${id})">${n}</g>` + head; }
    const r = points(u, cam, hd.at); if (o.cut !== undefined) { const c = (s) => { if (!s) return ""; const id = uid("ct"); return `<clipPath id="${id}"><rect x="-400" y="-400" width="1900" height="${R1(o.cut + 400)}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; }; back = c(back); body = c(body); head = c(head); hands = c(hands); }
    return { back, body, head, hands, svg: back + body + head + hands, ...r };
  });
}
function points(u, cam, head) {
  const { st, mine } = u, J = solved(st).J, px = (p) => cam.px(p).slice(0, 2), P = st.P, hl = P.handLen, at = { ...head, chest: px(J.chest), waist: px(add(J.pelvis, [0, 0.4, 0])) }, miss = {}; if (P.skirt) { const K = skirtRings(st, P.skirt); at.hem = px(K[K.length - 1].c); } else at.hem = px(add(J.pelvis, [0, -0.1, 0]));
  for (const S of ["L", "R"]) { const Q = mine(S), h = st.hands[Q], g = gripOf(h.pose, h), w = J["wrist" + Q], grip = sub(add(w, mul(h.aim, g[0] * hl)), mul(h.thumb, g[1] * hl)); at["hand" + S] = px(grip); for (const [n, j] of [["shoulder", "shoulder"], ["elbow", "elbow"], ["wrist", "wrist"], ["knee", "knee"], ["ankle", "ankle"], ["foot", "ball"]]) at[n + S] = px(J[j + Q]); at["aim" + S] = (() => { const d = cam.dir(h.aim); return Math.atan2(d[1], d[0]) / D2R; })(); if (u.want[S]) { const a = px(u.want[S]), b = at["hand" + S]; miss[S] = R1(Math.hypot(a[0] - b[0], a[1] - b[1])); } }
  return { at, miss };
}
void clipped; void fillP; void brush; void E; void logLeg;
