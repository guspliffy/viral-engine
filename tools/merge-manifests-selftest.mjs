// Self-test for tools/merge-manifests.mjs: a temp git repo, two branches that append different ids to the same manifest.
//   node tools/merge-manifests-selftest.mjs      -> exit 1 on a failure
// Also: one id changed on both sides (kept ours + WARN), a second conflicted file (must stay conflicted, tool exits 1).
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const tool = resolve(import.meta.dirname, "merge-manifests.mjs"), dir = mkdtempSync(join(tmpdir(), "mm-selftest-"));
const git = (...a) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...a], { cwd: dir, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const E = (id, gain = 1) => ({ id, kind: "sfx", files: [`${id}/${id}-01.wav`], gain });
const man = (ids) => JSON.stringify({ source: { name: "s" }, sounds: ids.map((x) => (Array.isArray(x) ? E(...x) : E(x))) }, null, 1) + "\n";
const put = (f, s) => { mkdirSync(join(dir, f, ".."), { recursive: true }); writeFileSync(join(dir, f), s); };
const fails = [];
try {
  git("init", "-q", "-b", "main");
  put("assets/sfx/ai/manifest.json", man(["a", "b", ["c", 1]])); put("assets/music/ai/manifest.json", man(["m1"])); put("notes.md", "base\n");
  git("add", "-A"); git("commit", "-q", "-m", "base");
  git("checkout", "-q", "-b", "clip");
  put("assets/sfx/ai/manifest.json", man(["a", "b", ["c", 2], "ours1", "ours2"])); put("assets/music/ai/manifest.json", man(["m1", "mo1"])); put("notes.md", "ours\n");
  git("commit", "-qam", "clip adds sounds");
  git("checkout", "-q", "main");
  put("assets/sfx/ai/manifest.json", man(["a", "b", ["c", 3], "theirs1"])); put("assets/music/ai/manifest.json", man(["m1", "mt1", "mt2"])); put("notes.md", "theirs\n");
  git("commit", "-qam", "main adds sounds");
  git("checkout", "-q", "clip");
  let conflicted = false; try { git("merge", "main"); } catch { conflicted = true; }
  if (!conflicted) fails.push("setup: the merge did not conflict");
  const r = spawnSync("node", [tool], { cwd: dir, encoding: "utf8" });
  console.log(r.stdout.trim());
  const ids = (f) => JSON.parse(readFileSync(join(dir, f), "utf8")).sounds.map((e) => e.id).join(",");
  const sfx = readFileSync(join(dir, "assets/sfx/ai/manifest.json"), "utf8"), mus = readFileSync(join(dir, "assets/music/ai/manifest.json"), "utf8");
  if (/^(<<<<<<<|=======|>>>>>>>)/m.test(sfx + mus)) fails.push("conflict markers left in a manifest");
  if (ids("assets/sfx/ai/manifest.json") !== "a,b,c,theirs1,ours1,ours2") fails.push(`sfx ids: ${ids("assets/sfx/ai/manifest.json")}`);
  if (ids("assets/music/ai/manifest.json") !== "m1,mt1,mt2,mo1") fails.push(`music ids: ${ids("assets/music/ai/manifest.json")}`);
  if (JSON.parse(sfx).sounds[2].gain !== 2) fails.push("a changed id must keep ours");
  if (!/WARN .*"c"/.test(r.stdout)) fails.push("no WARN for the id changed on both sides");
  if (!/added 2, total 6/.test(r.stdout) || !/added 1, total 4/.test(r.stdout)) fails.push("count lines wrong");
  if (!sfx.endsWith("}\n") || sfx !== JSON.stringify(JSON.parse(sfx), null, 1) + "\n") fails.push("format is not indent 1 + trailing newline");
  const unmerged = git("diff", "--name-only", "--diff-filter=U").trim();
  if (unmerged !== "notes.md") fails.push(`still conflicted: "${unmerged}", want "notes.md"`);
  if (r.status !== 1 || !/left alone: notes\.md/.test(r.stdout)) fails.push("the other conflicted file must be reported and left alone (exit 1)");
  const check = spawnSync("node", [tool, "--check"], { encoding: "utf8" });
  if (check.status !== 0) fails.push("--check failed: " + check.stderr);
} finally { rmSync(dir, { recursive: true, force: true }); }
if (fails.length) { console.error("FAIL:\n  " + fails.join("\n  ")); process.exit(1); }
console.log("merge-manifests selftest ok");
