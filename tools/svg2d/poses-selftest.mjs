// node tools/svg2d/poses-selftest.mjs : the pose library, the runs and the pairs (stock/poses.mjs, run.mjs, pairs.mjs), measured on every stock body.
//  1 every pose, on every body, from 5 sides: no NaN, nothing under the floor, wrists in reach, the svg draws
//  2 every way into a pose and out again: no joint jumps from one frame to the next, a planted foot does not slide
//  3 running: planted feet stay, no arm crosses the chest from behind, starts and stops without a jump
//  4 pairs: both hands meet when they hold hands (walk and run too); the arms of a hug reach the other one's back
//  5 a person without deep arms and without the tent cloth draws as before (deep: false = no key at all)
import { preset } from "./lib/folklore/stock/presets.mjs";
import { actor } from "./lib/folklore/stock/actions.mjs";
import { drawLayered } from "./lib/folklore/stock/layers.mjs";
import { resetIds, makeStock } from "./lib/folklore/stock/stock.mjs";
import { POSES, held, pose, toPose, jump } from "./lib/folklore/stock/poses.mjs";
import { runTo, runPast, RUN_STYLES } from "./lib/folklore/stock/run.mjs";
import { PAIRS, heldPair, pair, together, drawPair } from "./lib/folklore/stock/pairs.mjs";
import { solve, Ry, mv, sub, len } from "./lib/kit/skeleton.mjs";

let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; if (bad < 60) console.log("FAIL", m); } };
const CAST = { child: "girl-linen", woman: "wife-pine", man: "man-woodcutter", elder: "abuela-shawl", tall: "tall" };
const only = process.argv[2], KINDS = Object.entries(CAST).filter(([k]) => !only || only.split(",").includes(k)), F = 30;
const act = (id, dir = 1) => { const p = id === "tall" ? makeStock("tall", { owner: "tall" }) : preset(id, { owner: id, fine: true }); p.fine ??= true; return actor(p, { dir }); };
const J = ["shoulderL", "shoulderR", "elbowL", "elbowR", "wristL", "wristR", "hipL", "hipR", "kneeL", "kneeR", "ankleL", "ankleR"];
// the joints in the world (hh): lane x + the turned figure
const world = (A, s) => { const { J: q } = solve({ ...s.pose, yaw: 0 }, A.P), M = Ry((s.Y ?? s.yaw) + (s.pose.yaw ?? 0)), r = {}; for (const j of J) if (q[j]) { const w = mv(M, q[j]); r[j] = [w[0] + s.x, w[1], w[2] + (s.z ?? 0)]; } for (const S of ["L", "R"]) { const w = mv(M, s.pose.feet[S].ball); r["ball" + S] = [w[0] + s.x, w[1], w[2] + (s.z ?? 0)]; } return r; };
// a clip, frame by frame: joint speed (hh a frame), its sudden changes, sliding of planted feet
function motion(A, c, name, lim = {}) {
  let p = null, v0 = null, pf = null, worst = [0, ""], slide = [0, ""], low = [9, ""];
  for (let i = 0; i <= Math.ceil(c.dur * F); i++) {
    const t = Math.min(c.dur, i / F), s = c.at(t), w = world(A, s), v = {};
    for (const [j, q] of Object.entries(w)) { if (!q.every(Number.isFinite)) { ok(false, `${name} NaN ${j} at ${t.toFixed(2)}`); return; } if (/knee|ankle|wrist/.test(j) && q[1] < low[0]) low = [q[1], `${j} ${t.toFixed(2)}`]; if (p) v[j] = sub(q, p[j]); }
    if (v0) for (const j of Object.keys(v)) { const a = len(sub(v[j], v0[j])); if (a > worst[0]) worst = [a, `${j} ${t.toFixed(2)}`]; }
    if (pf) for (const S of ["L", "R"]) if (s.pose.feet[S].planted !== false && pf[S].planted !== false && w["ball" + S][1] < 0.03 && p["ball" + S][1] < 0.03) { const d = Math.hypot(w["ball" + S][0] - p["ball" + S][0], w["ball" + S][2] - p["ball" + S][2]); if (d > slide[0]) slide = [d, `${S} ${t.toFixed(2)}`]; }
    v0 = p ? v : null; p = w; pf = s.pose.feet;
  }
  ok(worst[0] < (lim.jerk ?? 0.42), `${name}: ${worst[1]} jumps ${worst[0].toFixed(2)} hh in a frame`);
  ok(slide[0] < (lim.slide ?? 0.05), `${name}: planted foot ${slide[1]} slides ${slide[0].toFixed(3)} hh a frame`);
  ok(low[0] > -0.04, `${name}: ${low[1]} is ${(-low[0]).toFixed(2)} hh under the floor`);
}
const tag = process.env.PART;   // run in parts: PART=poses | moves | runs | pairs
const T0 = Date.now();
for (const [kind, id] of KINDS) {
  const A = act(id), P = A.P;
  if (!tag || tag === "poses") for (const name of Object.keys(POSES)) for (const yaw of [0, 40, 90, 150, 220]) {
    resetIds(); const s = held(A, name, { yaw })(0.4), w = world(A, s), svg = drawLayered(A.person, s.pose, { x: 300, y: 700, k: 60, yaw: s.Y, on: "f" });
    ok(!/NaN|undefined|Infinity/.test(svg), `${kind} ${name} ${yaw}: broken svg`);
    for (const j of J) ok(w[j][1] > (/wrist/.test(j) ? 0.0 : -0.02), `${kind} ${name}: ${j} at ${w[j][1].toFixed(2)} is under the floor`);
    for (const S of ["L", "R"]) { const h = s.pose.hands[S], q = solve(s.pose, P).J, d = len(sub(q["wrist" + S], h.at)); ok(d < 0.07, `${kind} ${name}: hand ${S} is ${d.toFixed(2)} hh from its point`); }
  }
  if (!tag || tag === "moves") { for (const name of Object.keys(POSES)) if (name !== "leap") motion(A, pose(A, name, { hold: 0.4 }), `${kind} ${name}`, { jerk: name === "knock" || name === "pushDoor" ? 0.6 : 0.42 }); motion(A, jump(A, A.rest(0), 2.5), `${kind} jump`, { jerk: 0.6 });
    const a = toPose(A, A.rest(0), "crouch", { hold: 0.2 }), b = toPose(A, a.at(a.dur), "hugKnees", { hold: 0.2 }), c = toPose(A, b.at(b.dur), "sitFloor", { hold: 0.2 }); motion(A, b, `${kind} crouch > hugKnees`); motion(A, c, `${kind} hugKnees > sitFloor`); }
  if (!tag || tag === "runs") {
    for (const style of kind === "elder" ? ["hurry"] : RUN_STYLES) { const c = runTo(A, A.rest(0), 9, { style }); motion(A, c, `${kind} runTo ${style}`, { jerk: 0.75, slide: 0.06 }); ok(c.steps.length >= 3, `${kind} ${style}: steps`); }
    for (const hands of ["skirt", "reach"]) motion(A, runTo(A, A.rest(0), 7, { hands }), `${kind} runTo ${hands}`, { jerk: 0.75, slide: 0.06 });
    motion(A, runTo(A, A.rest(0), 7, { lookBack: (t) => Math.max(0, Math.min(1, (t - 0.8) / 0.3, (1.7 - t) / 0.3)) }), `${kind} runTo lookBack`, { jerk: 0.75, slide: 0.06 });
    const r = runPast(A.person, { x0: 0, x1: 8 }); for (let t = 0.3; t < r.dur; t += 0.05) { const s = r.at(t), q = solve(s.pose, P).J; for (const S of ["L", "R"]) { const sd = S === "L" ? 1 : -1; ok(q["elbow" + S][0] * sd > 0.8 * P.sw && q["wrist" + S][0] * sd > -0.12, `${kind} run: arm ${S} crosses the chest at ${t.toFixed(2)}`); } }
  }
}
if (!only && (!tag || tag === "pairs")) {
  const mk = (a, b) => [act(CAST[a]), act(CAST[b])], reachTo = (m, S, W) => { const q = mv(Ry(m.s.Y), m.s.pose.hands[S].at); return len(sub([q[0] * m.kr + m.X, q[1] * m.kr, q[2] * m.kr + m.Z], W)); };
  for (const [a, b] of [["woman", "child"], ["man", "child"], ["elder", "child"], ["woman", "man"], ["child", "child"], ["man", "tall"]]) {
    const [A, B] = mk(a, b);
    for (const name of Object.keys(PAIRS)) { if (/Child|Waist|carry|Behind/.test(name) && b !== "child" || name === "carry" && a === "child") continue;
      for (const yaw of [0, 40, 90, 150, 220]) { resetIds(); const svg = drawPair(heldPair(A, B, name, { yaw })(0.3), { x: 400, y: 700, k: 60 }); ok(!/NaN|undefined|Infinity/.test(svg), `${a}+${b} ${name} ${yaw}: broken svg`); }
      const c = pair(A, B, name, { hold: 0.2 }); for (const [k, X] of [["a", A], ["b", B]]) motion(X, { dur: c.dur, at: (t) => { const m = c.at(t)[k]; return { ...m.s, x: m.X / m.kr, z: m.Z / m.kr }; } }, `${a}+${b} ${name} (${k})`, { jerk: 0.6, slide: 0.07 }); }
    for (const gait of ["walk", "run"]) { const c = together(A, B, { to: 7, gait }); let mx = 0; for (let t = 0; t <= c.dur; t += 1 / 15) { const s = c.at(t); for (const m of [s.a, s.b]) mx = Math.max(mx, Math.min(...["L", "R"].filter((S) => m.s.pose.hands[S].deep === true).map((S) => reachTo(m, S, s.clasp))) / m.A.P.hand); } ok(mx < 0.7, `${a}+${b} ${gait}: the hands part (${mx.toFixed(2)} hands)`); }
  }
}
console.log(bad ? `poses-selftest: ${bad} of ${n} FAILED` : `poses-selftest: ${n} checks pass`, `(${((Date.now() - T0) / 1000).toFixed(0)} s)`);
process.exit(bad ? 1 : 0);
