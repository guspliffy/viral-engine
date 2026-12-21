// Selftest for lengthcheck.mjs: tiny ffmpeg lavfi clips + a fake board module.   node tools/svg2d/lengthcheck-selftest.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { lengthcheck } from "./lengthcheck.mjs";

const d = mkdtempSync(join(tmpdir(), "lc-"));
const clip = (name, secs, audio = 0) => {
  const f = join(d, name);
  const a = audio ? ["-f", "lavfi", "-t", String(audio), "-i", "sine=frequency=440:sample_rate=44100", "-c:a", "aac"] : [];
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `color=c=red:s=64x64:r=10:d=${secs}`, ...a, "-c:v", "libx264", "-pix_fmt", "yuv420p", f]);
  return f;
};
const board = (o = {}) => ({ FPS: 10, DUR: 1, TIMELINE: [{ id: "1", at: 0, end: 0.5 }, { id: "2", at: 0.5, end: 1 }], ...o });
let bad = 0;
const t = (name, r, nf, nw) => { const ok = r.fails.length === nf && r.warns.length === nw; if (!ok) bad++; console.log(ok ? "ok  " : "BAD ", name, JSON.stringify(r)); };
const full = clip("full.mp4", 1), short = clip("short.mp4", 0.9);
t("1 s clip vs DUR 1", lengthcheck(board(), full), 0, 0);
t("0.9 s clip is short", lengthcheck(board(), short), 1, 0);          // frame count (0.9 s is exactly DUR - 1/FPS, inside the duration slack)
t("window 0.2-0.9 on 0.9 s clip is 7 frames, not 9", lengthcheck(board(), short, { from: 0.2, to: 0.9 }), 1, 0);
t("window 0-0.9 matches 0.9 s clip", lengthcheck(board(), short, { from: 0, to: 0.9 }), 0, 0);
t("speed 2 halves the frames", lengthcheck(board(), clip("half.mp4", 0.5), { speed: 2 }), 0, 0);
t("audio longer than video", lengthcheck(board(), clip("av.mp4", 1, 1.5)), 1, 0);
t("audio matching video", lengthcheck(board(), clip("av2.mp4", 1, 1)), 0, 0);
t("timeline gap + overlap + last end", lengthcheck(board({ TIMELINE: [{ id: "1", at: 0, end: 0.4 }, { id: "2", at: 0.5, end: 0.6 }, { id: "3", at: 0.55, end: 0.9 }] }), full), 0, 3);
t("late line (LINES)", lengthcheck(board({ LINES: [{ id: "L1", t0: 0, t1: 0.9 }] }), full), 0, 1);
t("late line (LINE)", lengthcheck(board({ LINE: { L1: { at: 0, end: 0.5 }, L2: { at: 0.5, end: 0.8 } } }), full), 0, 1);
rmSync(d, { recursive: true, force: true });
console.log(bad ? `${bad} selftest(s) FAILED` : "all selftests passed");
process.exit(bad ? 1 : 0);
