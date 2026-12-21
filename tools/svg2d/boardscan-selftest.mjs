// Self-test for tools/svg2d/boardscan.mjs: a tiny inline board (2 shots, a rectangle drifting smoothly; in shot 2 it jumps 300 px
// in one frame at 3.0 s, and the colour changes at the cut at 2.0 s). Expected: exactly one SNAP at 3.0 s, none in shot 1.
//   node tools/svg2d/boardscan-selftest.mjs        -> prints "boardscan selftest ok", exit 1 on failure
import { mkdtempSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const dir = mkdtempSync(join(tmpdir(), "boardscan-st-"));
const board = join(dir, "board.mjs");
writeFileSync(board, `
export const W = 540, H = 960;
export const TIMELINE = [{ id: "s1", at: 0, end: 2 }, { id: "s2", at: 2, end: 5 }];
export const SUBS = { on: true };
export function draw(t) {
  const s2 = t >= 2, x = 40 + t * 60 + (t >= 3 ? 150 : 0), col = s2 ? "#e0c040" : "#40a0e0";
  return '<svg xmlns="http://www.w3.org/2000/svg" width="540" height="960" viewBox="0 0 540 960"><rect width="540" height="960" fill="#202028"/>'
    + '<rect x="' + x.toFixed(2) + '" y="450" width="120" height="240" fill="' + col + '"/>'
    + (SUBS.on ? '<rect x="0" y="0" width="540" height="200" fill="#fff"/>' : "") + '</svg>';
}`);
const script = fileURLToPath(new URL("./boardscan.mjs", import.meta.url));
const r = spawnSync("node", [script, board, "0", "5", "--out", join(dir, "out")], { encoding: "utf8" });
const lines = r.stdout.trim().split("\n"), snaps = lines.filter((l) => l.includes("WARN SNAP"));
console.log(r.stdout.trim()); if (r.stderr.trim()) console.error(r.stderr.trim());
const fail = (m) => { console.error("FAIL: " + m); rmSync(dir, { recursive: true, force: true }); process.exit(1); };
if (r.status !== 0) fail("exit " + r.status);
if (snaps.length !== 1) fail(`want exactly 1 SNAP, got ${snaps.length}`);
const [, t0, t1, id] = snaps[0].match(/^([\d.]+)-([\d.]+) s\s+WARN SNAP\s+shot (\S+)/) || [];
if (id !== "s2" || Math.abs(+t1 - 3) > 0.04) fail(`SNAP at ${t0}-${t1} in ${id}, want shot s2 at 3.00`);
if (!/boardscan: 1 findings over 0.00-5.00 s, 151 frames/.test(lines.at(-1))) fail("summary line: " + lines.at(-1));
if (!existsSync(join(dir, "out", "snap-3.00.jpg"))) fail("no snap-3.00.jpg written");
rmSync(dir, { recursive: true, force: true });
console.log("boardscan selftest ok");
