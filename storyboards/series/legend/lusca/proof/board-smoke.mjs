// B0 smoke: node storyboards/series/legend/lusca/proof/board-smoke.mjs  (from the repo root) -> prints the checks; exit 1 on a FAIL.
//   timeline = timing.json shots; talk > 0 inside each on-screen line's words, 0 after voEnd; kit NaN + level jump scan over every framing; caption y band.
import { readFileSync } from "node:fs";
import { TIMELINE, kitAt, probe, LINE, WORDS } from "../board.mjs";
const TIM = JSON.parse(readFileSync("storyboards/series/legend/lusca/timing.json", "utf8"));
let bad = 0; const fail = (m) => { bad++; console.log("FAIL", m); };
if (TIMELINE.length !== 37 || TIMELINE.some((s, i) => Math.abs(s.at - TIM.shots[i].t0) > 1e-9)) fail("timeline");
for (const id of Object.keys(TIM.onScreen)) {
  const ln = LINE[id], ws = ln.words;
  for (const w of ws) { const tm = ln.at + (w[1] + w[2]) / 2; if (!(kitAt(tm).talk(id, tm) > 0)) fail(`talk ${id} word ${w[0]} is 0 at ${tm.toFixed(2)}`); }
  const te = ln.at + TIM.voEnd[id] + 0.05; if (kitAt(te).talk(id, te) !== 0) fail(`talk ${id} not 0 after voEnd`);
}
const num = (o, p = "") => { for (const k in o) { const v = o[k]; if (typeof v === "number" && !Number.isFinite(v)) fail("NaN " + p + k); else if (v && typeof v === "object" && !Array.isArray(v) && k !== "talk") num(v, p + k + "."); else if (Array.isArray(v) && v.some((q) => typeof q === "number" && !Number.isFinite(q))) fail("NaN " + p + k); } };
const jumps = []; let prev = null;
for (let f = 0; f < 2718; f++) {
  const t = f / 30, x = kitAt(t); num({ view: x.view, pose: x.pose, breath: x.breath, wet: x.wet, lantern: x.lantern, p: x.p }); if (x.row != null && !(x.row >= 0 && x.row <= 1)) fail("row " + t);
  if (prev && prev.shot === x.shot && prev.fr === x.fr && Math.abs(x.pose.h - prev.pose.h) > 4) jumps.push(`${t.toFixed(2)}s h ${prev.pose.h.toFixed(1)} -> ${x.pose.h.toFixed(1)}`);
  prev = x;
}
console.log("level jumps > 4 cm inside a framing:", jumps.length ? jumps.join("; ") : "none");
// every framing t0 / t1 (just inside)
for (const s of TIM.shots) for (const [a, b] of (s.framings ?? [[null, s.t0, s.t1]]).map((q) => [q[1], q[2]])) for (const t of [a, b - 1e-4]) { const x = kitAt(t); num({ v: x.view, p: x.pose }); if (x.p < -1e-6 || x.p > 1 + 1e-6) fail("p " + t); }
for (const t of [0.8, 3.0, 8.2, 10.5, 14.5, 25.0, 33, 45, 62, 80]) { const q = probe(t); if (q.caption && (q.caption.y0 < 190 || q.caption.y1 > 650)) fail(`caption band at ${t}: ${q.caption.y0}-${q.caption.y1}`); }
console.log(bad ? `${bad} FAIL` : "PASS", "| words", JSON.stringify(WORDS));
process.exit(bad ? 1 : 0);
