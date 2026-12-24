// The throwaway branch and worktree of one farm job (farm.mjs), also after a run that was stopped half way (24 Dec 2026, Until one o'clock).
// Why: a farm run was cut off by a time limit after it had made its local branch and before the push. The next run died with
// "a branch named 'render/...' already exists" and nothing said that no render was running.
//   openTree({ branch, dir, cwd })   makes the worktree on a new branch at HEAD. A left-over of a stopped run (its worktree in the temp folder,
//                                    its local branch) is cleared first; a branch that is already on GitHub is never touched: it throws and says so.
//   closeTree({ branch, dir, cwd })  removes both; the pushed branch on GitHub stays.
import { execFileSync } from "node:child_process";

const git = (args, cwd) => execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const has = (ref, cwd) => { try { git(["rev-parse", "-q", "--verify", ref], cwd); return true; } catch { return false; } };
const treeOf = (branch, cwd) => {   // the folder in which this branch is checked out, or null
  for (const b of git(["worktree", "list", "--porcelain"], cwd).split("\n\n")) if (b.split("\n").includes(`branch refs/heads/${branch}`)) return b.match(/^worktree (.+)$/m)[1];
  return null;
};
export function openTree({ branch, dir, cwd = process.cwd() }) {
  if (git(["ls-remote", "--heads", "origin", branch], cwd)) throw new Error(`farm: ${branch} is already on GitHub, so this commit was pushed to the farm before. Look at its "Board render" run, or commit a change first.`);
  if (has(`refs/heads/${branch}`, cwd)) {
    const old = treeOf(branch, cwd);
    if (old && !/[\\/]farm-[^\\/]+[\\/]wt$/.test(old)) throw new Error(`farm: ${branch} is checked out in ${old}, not one of the farm's own temp folders. Leave it or remove it by hand.`);
    if (old) git(["worktree", "remove", "--force", old], cwd);
    git(["worktree", "prune"], cwd); git(["branch", "-D", branch], cwd);
    console.log(`farm: cleared ${branch}, left over from a run that was stopped before its push`);
  }
  git(["worktree", "add", "-q", "-b", branch, dir, "HEAD"], cwd);
}
export function closeTree({ branch, dir, cwd = process.cwd() }) {
  git(["worktree", "remove", "--force", dir], cwd);
  if (has(`refs/heads/${branch}`, cwd)) git(["branch", "-D", branch], cwd);
}
