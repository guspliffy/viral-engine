#!/usr/bin/env node
// Checks the movement base (lib/folklore/base): every move, from every side, many times a second.
//   node tools/svg2d/basecheck.mjs [move ...] [--step 0.1] [--views 12]
// THROUGH an arm goes into a body, a head, a thing or another arm | LAYER an arm should be in front of and behind the same pile | MISS a hand does not reach what it holds
// SLIDE a standing foot moves | FLOOR a foot is under the ground | POP a joint jumps between two frames. Exit code 1 when anything is found.
import { camera, scene, solved, resetIds } from "./lib/folklore/base/figure.mjs";
import { CASES } from "./lib/folklore/base/cases.mjs";
import { dry } from "./lib/folklore/base/limbs.mjs";
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf("--" + n); return i < 0 ? d : Number(args.splice(i, 2)[1]); };
const art = opt("art", 0), step = opt("step", 0.1), views = opt("views", 12), only = args, dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const LIMIT = { MISS: 0.05, SLIDE: 0.02, FLOOR: 0.03, SPEED: 0.13, JERK: 0.16 };   // hh; SPEED = furthest way of a hand in one frame (1/30 s) in a quiet move; JERK = how much that way may change from one frame to the next, the only limit for moves marked fast: true (walk, run, fall); an ankle may stop from the speed of the body, as a landing foot does
let bad = 0; if (!art) dry();   // --art 1 = draw everything in full, same findings
for (const c of CASES()) {
  if (only.length && !only.some((o) => c.id.startsWith(o))) continue;
  const seen = new Map(), note = (kind, who, text, v, at) => { const k = `${kind} ${who} ${text.replace(/[\d.]+ hh /, "").replace(/at [\d.]+ /, "")}`, o = seen.get(k) ?? { v: 0, n: 0, at }; o.n++; if (v > o.v) { o.v = v; o.at = at; } seen.set(k, o); };
  // every head is drawn once per case and then reused: a face says nothing about contact
  if (!art) for (const { P } of c.move.at(0).people) if (P.head && !P.head.once) { const draw = P.head; let kept; P.head = function (st, a) { return (kept ??= draw.call(this, st, a)); }; P.head.once = true; }
  let last = null, prev = null;
  for (let f = 0; f <= c.move.dur * 30; f++) {
    const t = f / 30, w = c.move.at(t), now = {};
    for (const st of w.people) {
      const { J } = solved(st), id = st.P.id;
      for (const S of ["L", "R"]) {
        if ((st.miss?.[S] ?? 0) > LIMIT.MISS) note("MISS", `${id}.${S}`, "the hand does not arrive", st.miss[S], `${t.toFixed(2)} s`);
        for (const j of ["wrist", "elbow", "ankle"]) now[`${id}.${j}${S}`] = J[j + S]; const F = st.pose.feet?.[S], ball = J["ball" + S]; now[`${id}.foot${S}`] = F?.planted ? ball : null; if (ball[1] < -LIMIT.FLOOR) note("FLOOR", `${id}.${S}`, "foot under the ground", -ball[1], `${t.toFixed(2)} s`);
      }
      now[`${id}.head`] = J.head;
    }
    if (last) for (const k in now) { if (!now[k] || !last[k]) continue; const d = dist(now[k], last[k]); if (/foot/.test(k) ? d > LIMIT.SLIDE / 3 : !c.move.fast && d > LIMIT.SPEED) note(/foot/.test(k) ? "SLIDE" : "POP", k, "moves too far in one frame", d, `${t.toFixed(2)} s`); }
    if (last && prev) for (const k in now) if (!/foot/.test(k) && prev[k]) { const j = Math.hypot(...now[k].map((v, i) => v - 2 * last[k][i] + prev[k][i])); const lim = /ankle/.test(k) ? Math.max(LIMIT.JERK, 1.1 * dist(now[`${k.split(".")[0]}.head`], last[`${k.split(".")[0]}.head`])) : LIMIT.JERK; if (j > lim) note("POP", k, "jumps", j, `${t.toFixed(2)} s`); }
    prev = last; last = now;
    if (f % Math.max(1, Math.round(step * 30))) continue;
    for (let q = 0; q < views; q++) { const yaw = q * 360 / views; if (c.move.locked?.(yaw)) continue; resetIds(); for (const n of scene(w.people, w.solids, camera({ x: 540, y: 1500, k: 180, yaw })).notes) note(n.kind, n.who, n.text, n.v, `${t.toFixed(2)} s, view ${yaw}`); }
  }
  console.log(`${seen.size ? "LOOK" : "ok  "} ${c.id}`); for (const [k, o] of seen) { bad++; console.log(`       ${k}  ${o.v.toFixed(2)} hh, ${o.n}x, worst ${o.at}`); }
}
process.exit(bad ? 1 : 0);
