// node tools/svg2d/farmtree-selftest.mjs     a farm run after a stopped one, in throwaway repositories (about 1 s)
import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync, rmSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openTree, closeTree } from "./farmtree.mjs";
const root = mkdtempSync(join(tmpdir(), "farmtree-")), hub = join(root, "hub.git"), cwd = join(root, "repo");
const git = (a, d = cwd) => execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@t", "-c", "commit.gpgsign=false", ...a], { cwd: d, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
let bad = 0; const ok = (name, v) => { console.log(`${v ? "ok  " : "FAIL"} ${name}`); if (!v) bad++; };
const throws = (f) => { try { f(); return ""; } catch (e) { return e.message; } };
const tmp = () => join(mkdtempSync(join(root, "farm-")), "wt"), branch = "render/film-abc";
try {
  execFileSync("git", ["init", "-q", "--bare", hub]); execFileSync("git", ["init", "-q", cwd]);
  writeFileSync(join(cwd, "a.txt"), "a"); git(["add", "."]); git(["commit", "-q", "-m", "a"]); git(["remote", "add", "origin", hub]);
  const a = tmp(); openTree({ branch, dir: a, cwd }); ok("first run opens its tree", existsSync(join(a, "a.txt")));
  const b = tmp(); openTree({ branch, dir: b, cwd }); ok("stopped run: tree and branch cleared, new one open", !existsSync(a) && existsSync(join(b, "a.txt")));
  rmSync(b, { recursive: true, force: true }); const c = tmp(); openTree({ branch, dir: c, cwd }); ok("stopped run whose temp folder is gone", existsSync(join(c, "a.txt")));
  git(["push", "-q", "origin", branch], c); closeTree({ branch, dir: c, cwd }); ok("closed: no local branch, no tree", !existsSync(c) && !git(["branch", "--list", branch]));
  ok("already on GitHub: refused", /already on GitHub/.test(throws(() => openTree({ branch, dir: tmp(), cwd }))) && !!git(["ls-remote", "--heads", "origin", branch]));
  const mine = join(root, "mine"); git(["worktree", "add", "-q", "-b", "render/own", mine]);
  ok("a checkout that is not the farm's is never removed", /not one of the farm's own/.test(throws(() => openTree({ branch: "render/own", dir: tmp(), cwd }))) && existsSync(join(mine, "a.txt")));
} finally { rmSync(root, { recursive: true, force: true }); }
console.log(bad ? `farmtree-selftest: ${bad} FAIL` : "farmtree-selftest: PASS"); process.exit(bad ? 1 : 0);
