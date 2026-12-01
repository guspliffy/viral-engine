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
console.log("motioncheck selftest ok");
