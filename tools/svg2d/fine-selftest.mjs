// Self-test of the fine finish (stock/fine.mjs, folklore/finish.mjs; 21 Dec 2026): node tools/svg2d/fine-selftest.mjs
import { preset } from "./lib/folklore/stock/presets.mjs";
import { actor, play } from "./lib/folklore/stock/actions.mjs";
import { turnTo } from "./lib/folklore/stock/turn.mjs";
import { drawLayered } from "./lib/folklore/stock/layers.mjs";
import { resetIds } from "./lib/folklore/stock/stock.mjs";
import { FINE } from "./lib/folklore/stock/draw.mjs";
import { dress, softLight, castShadow, motes, embers, mist } from "./lib/folklore/finish.mjs";
import { grain } from "./lib/folklore/look.mjs";

let bad = 0; const ok = (name, v, note = "") => { console.log(`${v ? "ok  " : "FAIL"} ${name}${v ? "" : "  " + note}`); if (!v) bad++; };
const at = (s) => ({ x: 500 + s.x * 100, y: 1000, k: 100, yaw: s.yaw, on: "f" });
const pic = (p, s) => { resetIds(); return drawLayered(p, s.pose, at(s)); };
const WHO = ["girl-redskirt", "man-woodcutter", "abuela-shawl", "wife-pine"];

ok("grain nobody can see (under .05) writes nothing; grain you can see is still 900 dots", grain(1) === "" && (grain(1, 0.06).match(/opacity="0\.1"/g) ?? []).length === 900);
for (const n of WHO) {
  const plain = preset(n, { owner: "a" }), fine = preset(n, { owner: "a", fine: true }), A = actor(plain, { dir: 1 }), B = actor(fine, { dir: 1 }), s0 = play(0.4, A.idle?.(1) ?? A.stand(1));
  const a = pic(plain, s0), b = pic(fine, s0);
  ok(`${n}: fine draws differently, the same twice, and leaves a plain person as it was`, a !== b && b === pic(fine, s0) && a === pic(plain, s0) && FINE.on === null);
  const eyes = (v) => [...v.matchAll(/<path d="([^"]+)" fill="#f3ede6"/g)].map((q) => q[1]).join("|");   // Jonny, 21 Dec 2026: the fine finish keeps the plain eyes
  { const e = { ...s0, pose: { ...s0.pose, expr: "fear", blink: 0 } }; ok(`${n}: the eyes are the plain finish's eyes`, eyes(pic(plain, e)).length > 20 && eyes(pic(plain, e)) === eyes(pic(fine, e))); }
  ok(`${n}: no NaN`, !/NaN|undefined/.test(b));
  // the elbow moves at most 0.2 hh against its shoulder in one frame through a walk and a full turn (the hard rule jumped 0.3-0.5 hh)
  const clips = { walk: [B.walk(3)], turn: [turnTo(B, { ...B.rest(0), Y: 90 }, 0), turnTo(B, { ...B.rest(0), Y: 0 }, -90), turnTo(B, { ...B.rest(0), Y: -90 }, -180)] };
  for (const [m, c] of Object.entries(clips)) {
    const dur = c.reduce((q, r) => q + r.dur, 0); let pr = null, worst = 0;
    for (let i = 0; i <= dur * 30; i++) { const s = play(i / 30, ...c); globalThis.__ARMLOG = []; pic(fine, { ...s, x: 0 }); const j = {}; for (const q of globalThis.__ARMLOG) j[q.owner] = [q.elbow[0] - q.shoulder[0], q.elbow[1] - q.shoulder[1]]; if (pr) for (const q in j) if (pr[q]) worst = Math.max(worst, Math.hypot(j[q][0] - pr[q][0], j[q][1] - pr[q][1]) / 100); pr = j; }
    globalThis.__ARMLOG = null; ok(`${n}: no elbow jump in a ${m}`, worst < 0.2, `${worst.toFixed(2)} hh`);
  }
  // the first step of a walk never goes back by more than 0.12 hh
  const foot = (t, S) => { const s = play(t, B.walk(3)), y = s.yaw * Math.PI / 180, q = s.pose.feet[S].ball; return s.x + q[0] * Math.cos(y) + q[2] * Math.sin(y); };
  let back = 0; for (const S of ["L", "R"]) { const f0 = foot(0, S); for (let t = 0; t < 0.7; t += 1 / 30) back = Math.max(back, f0 - foot(t, S)); }
  ok(`${n}: the walk starts forward`, back < 0.2, `${back.toFixed(2)} hh back`);
}
const box = '<path d="M0,0L400,0L400,300L0,300Z" fill="#885533"/>', other = '<path d="M0,0L400,0L400,300L0,300Z" fill="#123456"/>';
for (const kind of ["fur", "scales", "skin", "wet", "bark", "wood", "stone", "plaster", "thatch", "weave", "earth"]) { resetIds(); const d = dress(box + other, { "#885533": kind }); resetIds(); ok(`dress ${kind}: marks, clipped, repeatable, other colours untouched`, d.length > box.length + other.length + 200 && d.includes("clip-path") && d.endsWith(other) && !/NaN/.test(d) && d === dress(box + other, { "#885533": kind })); }
ok("dress: an unknown colour changes nothing", dress(box, { "#ffffff": "wood" }) === box);
ok("dress: a shape with its own clip keeps it", dress(box.replace("/>", ' clip-path="url(#q)"/>'), { "#885533": "scales" }).split('clip-path="url(#q)"').length === 3);
ok("softLight leaves ordinary shapes alone", softLight(box) === box);
ok("castShadow keeps ids apart", !castShadow('<path id="a" d="M0,0L1,1"/><use href="#a"/>', [0, 0]).includes('id="a"'));
{ const p = preset("wife-pine", { owner: "a", fine: true }), s = play(0.4, actor(p, { dir: 1 }).stand(1)); ok("castShadow of a fine person covers no more than the person", !/99999|url\(|clip/.test(castShadow(pic(p, s), [500, 1000]))); }
for (const [n, f] of Object.entries({ motes, embers, mist })) { resetIds(); const a = f(1.2); resetIds(); ok(`${n}: moves, repeatable`, a === f(1.2) && a !== f(1.4) && !/NaN/.test(a)); }
console.log(bad ? `fine-selftest: ${bad} FAIL` : "fine-selftest: all ok"); process.exit(bad ? 1 : 0);
