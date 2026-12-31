// Self-test for tools/svg2d/motioncheck.mjs: synthetic gray frames with known faults (no ffmpeg, under a second).
//   node tools/svg2d/motioncheck-selftest.mjs        -> exit 1 if the findings differ from what is planted
// Shot a (0-4 s): a gentle drift with one jump at 2.0 s (SNAP). Shot b (4-8 s): drift for 2.2 s, then frozen 1.8 s (DEAD_HOLD).
// Shot c (8-12 s): steady drift, a caption flicker in the top third only, no findings.
import { W, H, diffs, check } from "./motioncheck.mjs";
const fps = 30, N = 12 * fps, F = W * H, buf = Buffer.alloc(N * F);
let frozenAt = 0;
for (let i = 0; i < N; i++) {
  const t = i / fps, moving = t < 6.2 || t >= 8;           // drift = every 2nd pixel toggles by 1 (diff 0.5)
  if (!moving && !frozenAt) frozenAt = i;
  const tog = moving ? i % 2 : frozenAt % 2;
  let v = 100;
  if (t >= 2 && t < 4) v += 40;                          // the jump at 2.0 s, then it stays up
  for (let p = 0; p < F; p++) buf[i * F + p] = v + (p % 2 === 0 ? tog : 0);
  if (t >= 8 && i % 7 === 0) buf.fill(255, i * F, i * F + (H / 3) * W); // subtitle flicker
}
const shots = [{ id: "a", at: 0, end: 4 }, { id: "b", at: 4, end: 8 }, { id: "c", at: 8, end: 12 }];
const found = check(diffs(buf), shots, { fps });
const got = found.map((f) => `${f.kind}@${f.id}`).join(" "), want = "SNAP@a DEAD_HOLD@b";
console.log(found.map((f) => `${f.t0}-${f.t1} ${f.kind} ${f.id} ${f.msg}`).join("\n") || "(no findings)");
if (got !== want) { console.error(`FAIL: got "${got}", want "${want}"`); process.exit(1); }
// CUT_POP: 4 s of drift, a hard cut at 2.0 s, a one-frame pop 5 frames after it, back to drift
import { cutPops } from "./motioncheck.mjs";
const M = 4 * fps, b2 = Buffer.alloc(M * F);
for (let i = 0; i < M; i++) { let v = i >= 60 ? 160 : 100; if (i === 65) v += 6; for (let p = 0; p < F; p++) b2[i * F + p] = v + (p % 2 === 0 ? i % 2 : 0); }
const pops = cutPops(diffs(b2), { fps });
console.log(pops.map((f) => `${f.t0}-${f.t1} ${f.kind} ${f.id} ${f.msg}`).join("\n") || "(no CUT_POP)");
const gp = pops.map((f) => `${f.kind}@${f.t1}`).join(" ");
if (gp !== "CUT_POP@2.2") { console.error(`FAIL: got "${gp}", want "CUT_POP@2.2"`); process.exit(1); }
// a planned cut inside a shot (board CUTS): one shot over the hard cut at 2.0 s gives SNAP, split there it gives none
import { splitAtCuts } from "./motioncheck.mjs";
const one = [{ id: "x", at: 0, end: 4 }], snaps = (c) => check(diffs(b2), splitAtCuts(one, c), { fps }).filter((f) => f.kind === "SNAP" && f.t0 < 2.05).length;
if (snaps([]) !== 1 || snaps([2]) !== 0) { console.error(`FAIL: CUTS: ${snaps([])} SNAP without, ${snaps([2])} with the cut (want 1 and 0)`); process.exit(1); }
const sp = JSON.stringify(splitAtCuts([{ id: "a", at: 0, end: 4 }, { id: "b", at: 4, end: 8 }], [6, 4, 0, 9, 6, 5]).map((q) => [q.id, q.at, q.end]));
if (sp !== '[["a",0,4],["b",4,5],["b",5,6],["b",6,8]]') { console.error(`FAIL: splitAtCuts ${sp}`); process.exit(1); }
// MOVEMENT: 2 s in which a quarter of the picture flips by 40 every 0.1 s, then 2 s where only the last grey level twitches
import { movement } from "./motioncheck.mjs";
const b3 = Buffer.alloc((4 * fps + 1) * F); for (let i = 0; i <= 4 * fps; i++) for (let p = 0; p < F; p++) b3[i * F + p] = 100 + (i < 60 && p % 4 === 0 ? 40 * (Math.floor(i / 3) % 2) : i % 2);
const mv = movement(b3, fps), ms = JSON.stringify([mv.per.map(Math.round), mv.still]);
if (ms !== "[[25,25,0,0],[[2,4]]]") { console.error(`FAIL: movement ${ms}`); process.exit(1); }
console.log("motioncheck selftest ok");
