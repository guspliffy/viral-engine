// Render an svg2d board on the GitHub board farm (.github/workflows/board-render.yml) in ~10 min instead of hours.
//   node tools/svg2d/farm.mjs <board.mjs> --name <video> [--n 20] [--extra out/<video>/vo] [--extra ...] [--dry] [--force "<why>"]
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
import { gate as limbGate, codeTree, readPass, writePass } from "./limbgate.mjs";
import { longHolds } from "./openinghold.mjs";
import { report as emptyReport } from "./emptycheck.mjs";
import { openTree, closeTree } from "./farmtree.mjs";

const a = process.argv.slice(2), o = { n: 20, extra: [], name: "", dry: false, scale: null, preview: false };
let board = null;
for (let i = 0; i < a.length; i++) {
  if (a[i] === "--n") o.n = +a[++i]; else if (a[i] === "--name") o.name = a[++i]; else if (a[i] === "--extra") o.extra.push(a[++i]);
  else if (a[i] === "--dry") o.dry = true; else if (a[i] === "--force") o.force = (a[++i] || "").trim();
  else if (a[i] === "--scale") o.scale = +a[++i]; else if (a[i] === "--720p") o.scale = 2 / 3; else if (a[i] === "--preview") o.preview = true;
  else board = a[i];
}
if (o.scale !== null && (!Number.isFinite(o.scale) || o.scale <= 0 || o.scale > 2)) { console.error(`farm: invalid --scale ${o.scale} (must be > 0 and <= 2)`); process.exit(2); }
if (!board || !o.name) { console.error("usage: farm.mjs <board.mjs> --name <video> [--n 20] [--720p | --scale <s>] [--preview] [--extra <path>]... [--dry]"); process.exit(2); }
// limb gate (4 Dec 2026, Tokoloshe): no farm job while an arm / hand / leg / foot finding is untriaged or "real" (limbgate.mjs);
// --force "<why>" pushes anyway and prints the reason
if (!o.dry) {
  // a PASS on exactly these files is not run twice (limbgate.mjs codeTree); --extra files are outside git's view, so then it always runs, and measures anew
  const key = o.extra.length ? null : codeTree(), old = readPass(board, key), lg = old ? { pass: true, text: `${old}\nfarm: same files as that PASS, the gate is not run again` } : await limbGate(board, { fresh: o.extra.length > 0 }); console.log(lg.text);
  if (!old && lg.pass) writePass(board, key, lg.text);
  if (!lg.pass && !o.force) { console.error("farm: STOP, limb gate FAIL (list above). Triage or fix, or add --force \"<why>\"."); process.exit(1); }
  if (!lg.pass) console.log(`farm: --force "${o.force}" over the limb gate`);
}
const S = await import(pathToFileURL(resolve(board)).href), FPS = S.FPS, D = S.DUR, starts = S.TIMELINE.map((s) => s.at);
// opening holds (23 Dec 2026, Toyol): openingcheck.py finds them only in the finished film, after the 17 min render. A cut inside
// a shot (export CUTS, see limbgate.mjs) is a new picture too
const holds = longHolds([...starts, ...(S.CUTS ?? [])], D);
if (holds.length) {
  console.log(holds.map((h) => `farm: opening HOLD ${h.s.toFixed(2)} s > 2.5 (shot at ${h.at.toFixed(2)} s, posted speed)`).join("\n"));
  if (!o.dry && !o.force) { console.error("farm: STOP, a picture in the first 10 s stands too long. Cut inside it (a cut that is already there: export CUTS = [seconds] in the board), or add --force \"<why>\"."); process.exit(1); }
}
// nobody to be seen for 1 s and more in the opening (30 Dec 2026, Frau Trude): said, never stopped
console.log(emptyReport(S).map((l) => l.replace(/^emptycheck/, "farm: emptycheck")).join("\n"));
const snap = (t) => Math.round(t * FPS) / FPS, chunks = [];
let lo = 0;
for (let k = 1; k < o.n; k++) {
  const tgt = D * k / o.n, b = snap(starts.reduce((p, s) => (Math.abs(s - tgt) < Math.abs(p - tgt) ? s : p), starts[0]));
  if (b > lo + 1) { chunks.push([+lo.toFixed(5), +b.toFixed(5)]); lo = b; }
}
chunks.push([+lo.toFixed(5), Math.floor(D * FPS + 1e-6) / FPS]);   // the end on a whole frame, rounded DOWN: a DUR on a half frame (88.05, 102.95) broke the last chunk 3 times
const job = { board, chunks, ...(o.scale ? { scale: +o.scale.toFixed(6) } : {}), ...(o.preview ? { preview: true } : {}) };
console.log(`${chunks.length} chunks, longest ${Math.max(...chunks.map(([x, y]) => y - x)).toFixed(2)} s`);
if (o.dry) { console.log(JSON.stringify(job)); process.exit(0); }

const git = (args, cwd) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
const sha = git(["rev-parse", "--short", "HEAD"]), branch = `render/${o.name}-${sha}`;
const wt = join(mkdtempSync(join(tmpdir(), "farm-")), "wt");
openTree({ branch, dir: wt });   // clears what a stopped run left behind (farmtree.mjs)
try {
  writeFileSync(join(wt, "render-job.json"), JSON.stringify(job, null, 1) + "\n");
  git(["add", "--sparse", "render-job.json"], wt);
  for (const p of o.extra) { cpSync(p, join(wt, p), { recursive: true }); git(["add", "--sparse", "-f", p], wt); }
  git(["commit", "-q", "-m", `board farm job: ${board} (throwaway branch)`], wt);
  git(["-c", "push.negotiate=true", "push", "-q", "-u", "origin", branch], wt);
  console.log(`pushed ${branch}: the "Board render" workflow runs on it now`);
} finally {
  closeTree({ branch, dir: wt });
}
