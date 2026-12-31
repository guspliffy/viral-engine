#!/usr/bin/env node
// Self-test of tools/svg2d/lib/folklore/stock/life.mjs: live() may change the upper body and the cloth, never a foot, a held hand or the spot.
//   node tools/svg2d/life-selftest.mjs     (seconds, no network; exit 1 on a failed case)
import { makeStock, drawStock, resetIds } from "./lib/folklore/stock/stock.mjs";
import { actor, play } from "./lib/folklore/stock/actions.mjs";
import { live, chain, follow } from "./lib/folklore/stock/life.mjs";
let bad = 0;
const ok = (n, c, x = "") => { if (!c) bad++; console.log(`${c ? "ok  " : "FAIL"} ${n}${x ? `  (${x})` : ""}`); };
const same = (a, b) => (typeof a === "number" ? Math.abs(a - b) < 1e-9 : a && typeof a === "object" ? Object.keys(a).every((k) => same(a[k], b?.[k])) : a === b);
const p = makeStock("woman", { owner: "w" }), A = actor(p, { dir: 1 }), T = (n, dt = 1 / 15) => Array.from({ length: Math.round(n / dt) }, (_, i) => i * dt);

const clips = [A.walk(), A.point(), A.sit(), A.stand(2)], f = (t) => play(t, ...clips), dur = clips.reduce((a, c) => a + c.dur, 0), L = live(p, f, { seed: 3 });
ok("feet and spot unchanged on walk, point, sit", T(dur).every((t) => { const a = f(t), b = L(t); return same(a.pose.feet, b.pose.feet) && same(a.x, b.x) && Math.abs(a.yaw - b.yaw) < 1e-6; }));
ok("same frame in any order", (() => { const a = JSON.stringify(live(p, f, { seed: 3 })(4.2)); const M = live(p, f, { seed: 3 }); M(9); M(1); return JSON.stringify(M(4.2)) === a; })());
const sat = clips[0].dur + clips[1].dur + 2.1;   // mid sit: wrists rest on the thighs
ok("resting hands of a sit stay put", ["L", "R"].every((S) => Math.hypot(...f(sat).pose.hands[S].at.map((v, i) => v - L(sat).pose.hands[S].at[i])) < 0.01));
const held = (t) => { const s = f(t); return { ...s, pose: { ...s.pose, hands: { ...s.pose.hands, R: { ...s.pose.hands.R, pose: "hold" } } } }; }, H = live(p, held, {});
ok("a holding hand is never moved", T(dur).every((t) => same(held(t).pose.hands.R.at, H(t).pose.hands.R.at)));
ok("pin keeps an arm where the board put it", T(5).every((t) => JSON.stringify(f(t).pose.hands.L.at) === JSON.stringify(live(p, f, { pin: ["L", "R"], idle: 0 })(t).pose.hands.L.at)));

// a head turn at 1.0 s: the live head is ahead, and comes to rest on the same angle
const st = (t) => { const s = play(t, A.stand(9)); return { ...s, pose: { ...s.pose, head: { ...s.pose.head, yaw: 40 * Math.min(1, Math.max(0, (t - 1) / 0.4)) }, pitch: 10 * Math.min(1, Math.max(0, (t - 1) / 0.2)) } }; }, Q = live(p, st, { idle: 0 });
ok("the head leads", Q(1.2).pose.head.yaw > st(1.2).pose.head.yaw + 5, `${Q(1.2).pose.head.yaw.toFixed(1)} against ${st(1.2).pose.head.yaw.toFixed(1)}`);
const peak = Math.max(...T(3, 1 / 30).map((t) => Q(t).pose.pitch));
ok("the trunk swings past once and settles", peak > 10.4 && peak < 13 && Math.abs(Q(3).pose.pitch - 10) < 0.2, `peak ${peak.toFixed(2)} of 10, rest ${Q(3).pose.pitch.toFixed(2)}`);
ok("a listener turns to the speaker", (() => { const g = (t) => play(t, A.idle(6)), Z = live(p, g, { idle: 0, listen: [{ at: 1, to: 4, toward: -20, beats: [2] }] }); return Math.abs(Z(3.2).yaw + Z(3.2).pose.head.yaw + 20) < 2 && Math.abs(Z(5.5).pose.head.yaw - g(5.5).pose.head.yaw) < 1; })());
ok("the skirt trails a walk", T(clips[0].dur).some((t) => Math.abs(L(t).pose.cloth.swing) > 0.05) && T(clips[0].dur).every((t) => Math.abs(L(t).pose.cloth.swing) <= 0.2));
ok("swing 0 draws the old skirt byte for byte", (() => { const s = f(1.3), at = { x: 300, y: 1580, k: 88, yaw: s.yaw }; resetIds(); const a = drawStock(p, s.pose, at); resetIds(); return a === drawStock(p, { ...s.pose, cloth: { ...s.pose.cloth, swing: 0 } }, at); })());

const o = { root: () => [0, 0], aim: (t) => (t < 1 ? 0 : -60), len: [100, 90, 80] };
ok("chain: parts follow one after the other, lengths kept, all arrive", (() => { const m = chain(1.12, o), e = chain(4, o); return m[0].ang <= m[1].ang && m[1].ang < m[2].ang && Math.abs(Math.hypot(m[1].x, m[1].y) - 100) < 1e-6 && e.every((q) => Math.abs(q.ang + 60) < 0.5); })());
ok("follow: a vector comes to rest", follow((t) => (t < 1 ? [0, 0] : [5, -3]), 5).every((v, i) => Math.abs(v - [5, -3][i]) < 0.02));
console.log(bad ? `life-selftest: ${bad} failed` : "life-selftest: all ok");
process.exit(bad ? 1 : 0);
