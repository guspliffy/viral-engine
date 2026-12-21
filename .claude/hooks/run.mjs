#!/usr/bin/env node
// Cloud hook runner (tools/setup/cloud-setup.sh): runs the repo's own copy of a hook once the repo is cloned, so a
// hook change reaches threads with the branch, not only when the environment's setup re-runs (9 Dec 2026: threads
// still ran the pre-#496 hand-off hooks from a stale ~/.claude/hooks copy). Falls back to the copy beside this file.
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
const name = String(process.argv[2] || "").replace(/[^\w-]/g, "");
const repo = join(process.env.VIRAL_ENGINE_DIR || "/home/user/viral-engine", ".claude/hooks", `${name}.mjs`);
const own = join(dirname(fileURLToPath(import.meta.url)), `${name}.mjs`);
const file = existsSync(repo) ? repo : own;
if (name && existsSync(file)) process.exitCode = spawnSync(process.execPath, [file], { stdio: "inherit" }).status ?? 0;
