// Render an svg2d board on the GitHub board farm (.github/workflows/board-render.yml) in ~10 min instead of hours.
//   node tools/svg2d/farm.mjs <board.mjs> --name <video> [--n 20] [--extra out/<video>/vo] [--extra ...] [--dry] [--no-preflight]
// Why (Jonny, 3 Dec 2026, Erlking: a 106 s board = ~2.6 h on one cloud machine, "thats also not acceptable"): the same
// board on 20 runners took 10 min (each runner ~1 s/frame, ~5 min per 5 s chunk, plus ~3 min setup + join).
// What it does: cuts [0, DUR) into ~n chunks at shot starts snapped to whole frames (so every chunk's frame count matches
// lengthcheck), writes render-job.json, and in a throwaway git worktree (never your checkout: checking out a branch that
// tracks out/ files deletes them from the working tree when you switch back) commits HEAD + the job + `git add -f` of each
// --extra path (files the board reads that git ignores, e.g. the voices), then pushes branch render/<name>-<sha>.
// The workflow joins the chunks into the artifact "board" (board.mp4 with captions + board-nosubs.mp4, silent).
// Fetch it with: gh api repos/<owner>/<repo>/actions/runs/<id>/artifacts, then .../artifacts/<artifact id>/zip; mux the
// mix (-c:v copy) and run speed.mjs as usual. The branch can be deleted after.
import { resolve, join } from "node:path";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { writeFileSync, mkdtempSync, cpSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";

const a = process.argv.slice(2), o = { n: 20, extra: [], name: "", dry: false, pre: true };
let board = null;
for (let i = 0; i < a.length; i++) {
  if (a[i] === "--n") o.n = +a[++i]; else if (a[i] === "--name") o.name = a[++i]; else if (a[i] === "--extra") o.extra.push(a[++i]);
  else if (a[i] === "--dry") o.dry = true; else if (a[i] === "--no-preflight") o.pre = false; else board = a[i];
}
if (!board || !o.name) { console.error("usage: farm.mjs <board.mjs> --name <video> [--n 20] [--extra <path>]... [--dry] [--no-preflight]"); process.exit(2); }
const S = await import(pathToFileURL(resolve(board)).href), FPS = S.FPS, D = S.DUR, starts = S.TIMELINE.map((s) => s.at);
const snap = (t) => Math.round(t * FPS) / FPS, chunks = [];
let lo = 0;
for (let k = 1; k < o.n; k++) {
  const tgt = D * k / o.n, b = snap(starts.reduce((p, s) => (Math.abs(s - tgt) < Math.abs(p - tgt) ? s : p), starts[0]));
  if (b > lo + 1) { chunks.push([+lo.toFixed(5), +b.toFixed(5)]); lo = b; }
}
chunks.push([+lo.toFixed(5), snap(D)]);
const job = { board, chunks };
console.log(`${chunks.length} chunks, longest ${Math.max(...chunks.map(([x, y]) => y - x)).toFixed(2)} s`);
// Preflight (Malloy, 4 Dec 2026: a blob whose centre went behind the camera threw in shot 56 only on the farm, so 2 of 20
// chunks failed after 6 min and were re-rendered by hand): build every frame's SVG here first (~20 ms a frame, ~75 s for a 2-minute board, no raster)
// and refuse the push when any frame throws. --no-preflight skips it.
if (o.pre) {
  const t0 = Date.now(), N = Math.round(D * FPS), bad = [], shotAt = (t) => (S.TIMELINE.findLast((s) => s.at <= t + 1e-9) || {}).id;
  for (let f = 0; f < N; f++) {
    try { if (typeof S.parts === "function") S.parts(f / FPS); else S.draw(f / FPS); }
    catch (e) { const t = f / FPS; if (!bad.length || bad[bad.length - 1].shot !== shotAt(t)) bad.push({ t: t.toFixed(2), shot: shotAt(t), err: String(e.message || e).slice(0, 160) }); }
  }
  console.log(`preflight: ${N} frames built in ${((Date.now() - t0) / 1000).toFixed(1)} s, ${bad.length ? bad.length + " shot(s) throw" : "no errors"}`);
  if (bad.length) { for (const b of bad) console.error(`  FAIL ${b.t} s shot ${b.shot}: ${b.err}`); console.error("preflight FAIL: fix these before the farm (or --no-preflight)"); process.exit(1); }
}
if (o.dry) { console.log(JSON.stringify(job)); process.exit(0); }

const git = (args, cwd) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
const sha = git(["rev-parse", "--short", "HEAD"]), branch = `render/${o.name}-${sha}`;
const wt = join(mkdtempSync(join(tmpdir(), "farm-")), "wt");
git(["worktree", "add", "-q", "-b", branch, wt, "HEAD"]);
try {
  writeFileSync(join(wt, "render-job.json"), JSON.stringify(job, null, 1) + "\n");
  git(["add", "render-job.json"], wt);
  for (const p of o.extra) { cpSync(p, join(wt, p), { recursive: true }); git(["add", "-f", p], wt); }
  git(["commit", "-q", "-m", `board farm job: ${board} (throwaway branch)`], wt);
  git(["-c", "push.negotiate=true", "push", "-q", "-u", "origin", branch], wt);
  console.log(`pushed ${branch}: the "Board render" workflow runs on it now`);
} finally {
  git(["worktree", "remove", "--force", wt]);
}
