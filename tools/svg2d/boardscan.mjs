// boardscan: motion pops (SNAP) on a window of a code-drawn (svg2d) board, in seconds, without a full render.
//   node tools/svg2d/boardscan.mjs <board.mjs> <t0> <t1> [--fps 30] [--out <dir>] [--snap 4]     (run from the repo root)
// Why: Aufhocker (2 Dec): builders checked fixes on stills; one-frame pops (a head drawing switching at a yaw threshold, a
// cross-fade of two dog drawings, a hand jumping) only showed in motioncheck on the full ~22-min render, three times, each
// costing a render round. boardscan finds them in seconds on just the window that changed.
// How: imports the board (needs draw(time) -> "<svg ...>" and TIMELINE = [{id, at, end}]; SUBS.on is set to false, captions off),
// draws every frame t0..t1 at --fps in ONE headless Chromium page (viewport = the board's W x H, default 1080x1920), then
// downsizes to motioncheck's 135x240 gray with ffmpeg and applies motioncheck's own SNAP rule (check() from ./motioncheck.mjs:
// diff > --snap x median of the previous 0.5 s in the shot AND >= SNAP_FLOOR; lower two thirds only; CUT_GUARD frames around a
// TIMELINE cut ignored). Only SNAP is reported (DEAD_HOLD and CUT_POP need a long run or the finished video: use motioncheck).
// Prints `<t>-<t> s  WARN SNAP  shot <id>  diff ...` per finding (times in board seconds) and `boardscan: N findings ...`. Exit 0.
// --out <dir>: also writes snap-<t>.jpg per finding (t = the frame that changed): the frames from 2 before to 2 after, side by
// side, 270 px wide each (ImageMagick convert), so the pop can be looked at straight away. A finding is a prompt to look, not a verdict.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { W as DW, H as DH, TOP_SKIP, CUT_GUARD, SNAP_FLOOR, diffs, check } from "./motioncheck.mjs";

void TOP_SKIP; void CUT_GUARD; void SNAP_FLOOR; // the constants live in motioncheck.mjs; diffs() and check() apply them

function decode(dir, fps) {
  return new Promise((res, rej) => {
    const p = spawn("ffmpeg", ["-v", "error", "-framerate", String(fps), "-i", join(dir, "%05d.png"), "-vf", `scale=${DW}:${DH}:flags=area,format=gray`, "-f", "rawvideo", "-"]);
    const chunks = []; let err = "";
    p.stdout.on("data", (c) => chunks.push(c)); p.stderr.on("data", (c) => (err += c));
    p.on("error", rej); p.on("close", (code) => (code ? rej(new Error("ffmpeg: " + err)) : res(Buffer.concat(chunks))));
  });
}

export async function boardscan(boardPath, t0, t1, { fps = 30, snap = 4, out = null } = {}) {
  const started = Date.now();
  const S = await import(pathToFileURL(resolve(boardPath)).href);
  if (typeof S.draw !== "function") throw new Error("board exports no draw(time)");
  if (!Array.isArray(S.TIMELINE)) throw new Error("board exports no TIMELINE");
  if (S.SUBS && "on" in S.SUBS) S.SUBS.on = false;
  const { W = 1080, H = 1920 } = S;
  const f0 = Math.round(t0 * fps), n = Math.max(2, Math.round(t1 * fps) - f0 + 1), base = f0 / fps;
  const dir = mkdtempSync(join(tmpdir(), "boardscan-"));
  try {
    const { chromium } = createRequire(import.meta.url)("playwright");
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage({ viewport: { width: W, height: H } });
      await page.setContent(`<html><head>${S.HEAD || ""}</head><body style="margin:0;overflow:hidden;background:#000"><div id="r"></div></body></html>`);
      await page.evaluate(() => document.fonts.ready);
      for (let i = 0; i < n; i++) {
        await page.evaluate((s) => { document.getElementById("r").innerHTML = s; }, S.draw((f0 + i) / fps));
        writeFileSync(join(dir, String(i + 1).padStart(5, "0") + ".png"), await page.screenshot({ type: "png", clip: { x: 0, y: 0, width: W, height: H } }));
      }
    } finally { await browser.close(); }
    const d = diffs(await decode(dir, fps));
    // shots in window time (s from the first frame); a shot that began earlier starts at 0
    const shots = S.TIMELINE.filter((s) => s.end > base && s.at < base + n / fps).map((s) => ({ id: s.id, at: Math.max(0, s.at - base), end: s.end - base }));
    const found = check(d, shots, { fps, snap }).filter((f) => f.kind === "SNAP").map((f) => ({ ...f, t0: +(f.t0 + base).toFixed(2), t1: +(f.t1 + base).toFixed(2) }));
    if (out) {
      mkdirSync(out, { recursive: true });
      for (const f of found) {
        const a = Math.max(0, Math.round((f.t0 - base) * fps) - 2), b = Math.min(n - 1, Math.round((f.t1 - base) * fps) + 2);
        const files = []; for (let i = a; i <= b; i++) files.push(join(dir, String(i + 1).padStart(5, "0") + ".png"));
        const r = spawnSync("convert", [...files.flatMap((p) => ["(", p, "-resize", "270x", ")"]), "+append", "-quality", "85", join(out, `snap-${f.t1.toFixed(2)}.jpg`)]);
        if (r.status) console.error("boardscan: convert failed: " + r.stderr);
      }
    }
    return { found, frames: n, secs: (Date.now() - started) / 1000 };
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), pos = [], o = { fps: 30, snap: 4 };
  for (let i = 0; i < a.length; i++) a[i].startsWith("--") ? (o[a[i].slice(2)] = a[++i]) : pos.push(a[i]);
  const [board, s0, s1] = pos;
  if (!board || !(+s1 > +s0)) { console.error("usage: boardscan.mjs <board.mjs> <t0> <t1> [--fps 30] [--out <dir>] [--snap 4]"); process.exit(2); }
  const { found, frames, secs } = await boardscan(board, +s0, +s1, { fps: +o.fps, snap: +o.snap, out: o.out || null });
  for (const f of found) console.log(`${f.t0.toFixed(2)}-${f.t1.toFixed(2)} s  WARN ${f.kind}  shot ${f.id}  ${f.msg}`);
  console.log(`boardscan: ${found.length} findings over ${(+s0).toFixed(2)}-${(+s1).toFixed(2)} s, ${frames} frames, ${secs.toFixed(1)} s`);
}
