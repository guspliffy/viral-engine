// A second render that draws only what changed (22 Dec 2026, the Dullahan: three small fixes after the draft, and the farm
// queue was four videos long; the changed parts took minutes on this machine, a whole new farm run waits its turn).
//   node tools/svg2d/patch-render.mjs <board.mjs> --run <farm run id> --out <final.mp4> [--jobs 4] [--repo owner/name] [--dry]
// 1. checks out the commit the farm run rendered (render/<name>-<sha>: board + voices as they were) into a temporary worktree
// 2. draws every frame's SVG (no browser) from both versions and compares them chunk by chunk (the run's own chunks)
// 3. downloads the unchanged chunks from the run (kept 3 days), renders the changed ones here with board-render.mjs
// 4. joins them without re-encoding and checks the frame count. --dry stops after the list of changed chunks.
// Same encoder settings on both sides, so the joins don't show. Silent like the farm's board.mp4: mux the mix, then speed.mjs.
// STOPS when the length, the chunk plan or the page head (fonts) changed: then the whole film needs a new farm run.
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, relative, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { plain } from "./purecheck.mjs";   // running id numbers don't count (28 Dec 2026, the Soucouyant: one gradient more in the first shot shifted every id after it, and 20 of 20 chunks counted as changed)

const self = fileURLToPath(import.meta.url), sh = (c, a, o = {}) => execFileSync(c, a, { encoding: "utf8", maxBuffer: 1 << 29, ...o });
const argv = process.argv.slice(2);
if (argv[0] === "--hash") {   // child: one version, cwd = its own tree -> { head, dur, fps, chunks: [sha] }
  const [, board, plan] = argv, S = await import(pathToFileURL(resolve(board)).href), out = [];
  for (const { from, to } of JSON.parse(plan)) {
    const h = createHash("sha256");
    for (let f = Math.round(from * S.FPS); f < Math.min(Math.round(S.DUR * S.FPS), Math.round(to * S.FPS)); f++) { const p = S.parts ? S.parts(f / S.FPS) : { pic: S.draw(f / S.FPS), cap: "" }; h.update(plain(p.pic)).update("\0").update(p.cap || "").update("\0"); }
    if (!(Math.round(to * S.FPS) > Math.round(from * S.FPS))) throw new Error(`empty chunk ${from}-${to}`);   // an empty chunk would always count as unchanged
    out.push(h.digest("hex"));
  }
  console.log("HASH " + JSON.stringify({ head: createHash("sha256").update(S.HEAD ?? "").digest("hex"), dur: S.DUR, fps: S.FPS, size: [S.W, S.H], chunks: out }));
  process.exit(0);
}
const o = { jobs: 4 }; let board = null;
for (let i = 0; i < argv.length; i++) { const k = argv[i]; if (k === "--dry") o.dry = true; else if (k.startsWith("--")) o[k.slice(2)] = argv[++i]; else board = k; }
if (!board || !o.run || (!o.out && !o.dry)) { console.error("usage: patch-render.mjs <board.mjs> --run <farm run id> --out <final.mp4> [--jobs 4] [--repo owner/name] [--dry]"); process.exit(2); }
const stop = (m) => { console.error("patch-render: STOP, " + m); process.exit(1); };
const repo = o.repo ?? sh("git", ["remote", "get-url", "origin"]).trim().replace(/\.git$/, "").split(/[/:]/).slice(-2).join("/");
const gh = (p, a = []) => sh("gh", ["api", `repos/${repo}/${p}`, ...a]);
const run = JSON.parse(gh(`actions/runs/${o.run}`));
const tmp = mkdtempSync(join(tmpdir(), "patch-render-")), old = join(tmp, "old"), rel = relative(process.cwd(), resolve(board));
sh("git", ["fetch", "-q", "--depth", "1", "origin", run.head_sha]);
sh("git", ["worktree", "add", "-q", "--detach", old, run.head_sha]);
let a, b, plan;
try {
  const job = JSON.parse(readFileSync(join(old, "render-job.json"), "utf8")); plan = job.chunks.map(([from, to], i) => ({ i, from, to }));
  if (job.scale || job.preview) stop("that run was a small preview, not a full render");
  if (job.board !== rel) stop(`run ${o.run} rendered ${job.board}, not ${rel}`);
  const hash = (cwd) => new Promise((ok, no) => { let t = ""; const p = spawn("node", [self, "--hash", rel, JSON.stringify(plan)], { cwd, stdio: ["ignore", "pipe", "inherit"] }); p.stdout.on("data", (d) => (t += d)); p.on("close", (c) => (c ? no(new Error(`drawing ${cwd} failed`)) : ok(JSON.parse(t.split("\n").find((l) => l.startsWith("HASH ")).slice(5))))); });
  [a, b] = await Promise.all([hash(old), hash(process.cwd())]);
} finally { sh("git", ["worktree", "remove", "--force", old]); }
if (a.dur !== b.dur || a.fps !== b.fps || String(a.size) !== String(b.size)) stop("the film's length, frame rate or size changed");
if (a.head !== b.head) stop("the page head (fonts) changed, that touches every frame");
const id = (i) => String(i).padStart(2, "0"), changed = plan.map((_, i) => i).filter((i) => a.chunks[i] !== b.chunks[i]);
console.log(`changed: ${changed.length} of ${plan.length} chunks${changed.length ? ": " + changed.map((i) => `${id(i)} (${plan[i].from}-${plan[i].to} s)`).join(", ") : ""}`);
if (o.dry) process.exit(0);
const arts = JSON.parse(gh(`actions/runs/${o.run}/artifacts?per_page=100`)).artifacts, file = plan.map((_, i) => join(tmp, `chunk-${id(i)}.mp4`));
for (const i of plan.keys()) if (!changed.includes(i)) {
  const art = arts.find((x) => x.name === `chunk-${id(i)}` && !x.expired); if (!art) stop(`chunk ${id(i)} is no longer on GitHub (kept 3 days)`);
  writeFileSync(join(tmp, "c.zip"), execFileSync("gh", ["api", `repos/${repo}/actions/artifacts/${art.id}/zip`], { maxBuffer: 1 << 30 }));
  sh("unzip", ["-oq", join(tmp, "c.zip"), `chunk-${id(i)}.mp4`, "-d", tmp]);
}
const todo = [...changed]; let bad = 0;
await Promise.all(Array.from({ length: Math.max(1, +o.jobs) }, async () => { for (let i; (i = todo.shift()) !== undefined;) await new Promise((ok) => {
  const p = spawn("node", [join(dirname(self), "board-render.mjs"), rel, file[i], "--from", plan[i].from, "--to", plan[i].to, "--live", "--no-cache"].map(String), { stdio: ["ignore", "pipe", "pipe"] }); let t = "";
  p.stdout.on("data", (d) => (t += d)); p.stderr.on("data", (d) => (t += d)); p.on("close", (c) => { console.log(`chunk ${id(i)} ${c ? "FAIL\n" + t.slice(-1500) : "rendered"}`); if (c) bad++; ok(); });
}); }));
if (bad || !file.every(existsSync)) stop("a chunk is missing (above)");
const list = join(tmp, "list.txt"); writeFileSync(list, file.map((f) => `file '${f}'`).join("\n") + "\n"); mkdirSync(dirname(resolve(o.out)), { recursive: true });
sh("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", o.out]);
const n = +sh("ffprobe", ["-v", "error", "-count_packets", "-select_streams", "v:0", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", o.out]).trim(), want = Math.round(b.dur * b.fps);
if (n !== want) stop(`${o.out} has ${n} frames, the board ${want}`);
console.log(`patch-render: ${o.out}, ${n} frames, ${changed.length} chunks new, ${plan.length - changed.length} from run ${o.run}`);
