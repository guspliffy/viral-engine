// Selftest for solcheck.mjs: two tiny lavfi drafts (old red, new green) + a fake Sol answer.   node tools/svg2d/solcheck-selftest.mjs
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { parseItems } from "./solcheck.mjs";

const d = mkdtempSync(join(tmpdir(), "sc-"));
const clip = (name, c) => { const f = join(d, name); execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", `color=c=${c}:s=72x128:r=12:d=3`, "-c:v", "libx264", "-pix_fmt", "yuv420p", f]); return f; };
const old = clip("old.mp4", "red"), now = clip("new.mp4", "green");
writeFileSync(join(d, "answer.md"), "FIX 1 S2 hand floats 0.50-0.80 s\nFIX 2 S3 arm pops @ 2.10 s\nFIX 3: FIXED 1.0 s\nno item here 1.5 s\n");
const run = (out, ...x) => execFileSync("node", [new URL("./solcheck.mjs", import.meta.url).pathname, join(d, "answer.md"), now, join(d, out), "--w", "72", ...x]).toString();
const size = (f) => execFileSync("ffprobe", ["-v", "error", "-show_entries", "stream=width,height", "-of", "csv=p=0", f]).toString().trim();
let bad = 0;
const t = (name, ok) => { if (!ok) bad++; console.log(ok ? "ok  " : "BAD ", name); };
run("plain");
t("plain: 2 items (FIXED and key-less lines skipped)", existsSync(join(d, "plain/item-FIX1.jpg")) && existsSync(join(d, "plain/item-FIX2.jpg")) && !existsSync(join(d, "plain/item-FIX3.jpg")));
t("plain: one row per range, 7 frames wide", size(join(d, "plain/item-FIX1.jpg")) === "504,128");
t("plain: proof.jpg = 2 NOW tiles on one row of 6", size(join(d, "plain/proof.jpg")) === "432,128");
run("ba", "--before", old);
t("before: WAS row above NOW row", size(join(d, "ba/item-FIX1.jpg")) === "504,256");
t("before: proof.jpg = WAS|NOW pairs, 4 per row", size(join(d, "ba/proof.jpg")) === "576,128");
const px = (f, x, y) => [...execFileSync("ffmpeg", ["-v", "error", "-i", f, "-vf", `crop=1:1:${x}:${y}`, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"])];
const [r1, g1] = px(join(d, "ba/proof.jpg"), 36, 100), [r2, g2] = px(join(d, "ba/proof.jpg"), 108, 100);
t("before: left of the pair is the old draft, right the new", r1 > 150 && g1 < 80 && g2 > 80 && r2 < 80);
t("before: index asks PASS / STILL per item", (readFileSync(join(d, "ba/index.md"), "utf8").match(/PASS \/ STILL/g) || []).length === 2);
const sol = parseItems("1. **7.60–7.93 s** — `strips/shot-3b.jpg` — elbow flips at 1.05x **VISIBLE**\n7. **31.80–33.35 s and 78.72–79.33 s** — rail\n2 NOT FIXED Shot 2 (4.2-8.4): caption\n3 FIXED Shot 4 (12.5-13.0)\n", 1);
t("Sol numbered + NOT FIXED lines (keys, ranges, speeds ignored)", JSON.stringify(sol.map((i) => [i.key, i.ranges])) === JSON.stringify([["R1-1", [[7.6, 7.93]]], ["R1-7", [[31.8, 33.35], [78.72, 79.33]]], ["2", [[4.2, 8.4]]]]));
t("times after DO: are the fix's numbers, not the glitch's", JSON.stringify(parseItems("5. MINOR 9.84-13.31 3b: frozen. DO: breathing 1.5 % at 0.35 Hz over 0.5 s\n").map((i) => i.ranges)) === JSON.stringify([[[9.84, 13.31]]]));
// --board: NOW drawn from a board module (live tree), --only picks one item
writeFileSync(join(d, "board.mjs"), "export const W = 72, H = 128, FPS = 12, DUR = 3, HEAD = '', TIMELINE = [{ id: '1', at: 0, end: 3 }];\n" +
  "export const draw = (t) => `<svg xmlns='http://www.w3.org/2000/svg' width='72' height='128'><rect width='72' height='128' fill='${t < 1.5 ? \"blue\" : \"yellow\"}'/></svg>`;\n");
execFileSync("node", [new URL("./solcheck.mjs", import.meta.url).pathname, join(d, "answer.md"), "--board", join(d, "board.mjs"), join(d, "bd"), "--w", "72", "--before", old, "--only", "1"]);
t("board: --only 1 renders FIX1 alone", existsSync(join(d, "bd/item-FIX1.jpg")) && !existsSync(join(d, "bd/item-FIX2.jpg")));
t("board: WAS row above NOW row", size(join(d, "bd/item-FIX1.jpg")) === "504,256");
const [r3, g3, b3] = px(join(d, "bd/item-FIX1.jpg"), 36, 230), [r4, , b4] = px(join(d, "bd/item-FIX1.jpg"), 36, 100);
t("board: NOW frames come from the board (blue at 0.3 s), WAS from the old draft (red)", b3 > 150 && r3 < 80 && g3 < 80 && r4 > 150 && b4 < 80);
rmSync(d, { recursive: true, force: true });
console.log(bad ? `${bad} selftest(s) FAILED` : "all selftests passed");
process.exit(bad ? 1 : 0);
