#!/usr/bin/env node
// Self-test for the cost hooks in .claude/hooks (3 Dec 2026): no-long-wait.mjs refuses only long foreground waits
// inside agents; agent-context.mjs finds an agent's transcript, reads its context size and speaks once per level.
// `node tools/hooks/selftest.mjs` (seconds, no network). Exit 1 on a failed case.
import { mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { verdict } from "../../.claude/hooks/no-long-wait.mjs";
import { agentTranscript, lastContext, note, stop, threadStop, tally, writeFirst, isBuilder, wholeRead, bigImage, isWrite, isRead, roleOf, imageCap, handoffGuard, bgGuard, fableCheck, threadNote } from "../../.claude/hooks/agent-context.mjs";
import { execFileSync } from "node:child_process";
import { verdict as modelVerdict } from "../../.claude/hooks/agent-model.mjs";
import { readFileSync, readdirSync, mkdirSync, existsSync } from "node:fs";

let bad = 0;
const ok = (name, cond) => { if (!cond) bad++; console.log(`${cond ? "ok  " : "FAIL"} ${name}`); };
const bash = (command, extra = {}, agent = "a1") => ({ agent_id: agent, tool_name: "Bash", tool_input: { command, ...extra } });

const tbash = (command, extra = {}) => ({ tool_name: "Bash", tool_input: { command, ...extra } });
ok("thread: sleep 600 refused", !!verdict(tbash("sleep 600", { timeout: 600000 })));
ok("thread: until-sleep poll refused", !!verdict(tbash("until [ -s out/x ]; do sleep 15; done")));
ok("thread: short sleep passes", verdict(tbash("sleep 5; ls out")) === null);
ok("thread: background wait passes", verdict(tbash("sleep 600", { run_in_background: true })) === null);
ok("thread: a heredoc brief that says sleep passes", verdict(tbash("cat > brief.md <<'EOF'\nWhile the child sleeps, the thing waits. sleep 600\nEOF\ngit add brief.md")) === null);
ok("thread: a commit message that says sleep passes", verdict(tbash('git commit -m "while she sleeps: sleep 90"')) === null);
ok("thread: a multi-line while/sleep loop refused", !!verdict(tbash("while true; do\n  sleep 30\ndone")));
ok("thread: long render in foreground passes", verdict(tbash("node tools/svg2d/board-render.mjs b", { timeout: 600000 })) === null);
ok("short command passes", verdict(bash("node qa/precheck.mjs x")) === null);
ok("590 s wait loop refused", !!verdict(bash("timeout 590 bash -c 'while pgrep -f generate.py; do sleep 15; done'", { timeout: 600000 })));
ok("long foreground render refused", !!verdict(bash("node tools/svg2d/board-render.mjs b", { timeout: 900000 })));
ok("sleep 300 refused", !!verdict(bash("sleep 300; cat log")));
ok("270 s poll step passes", verdict(bash("timeout 270 bash -c 'until [ -s out/x ]; do sleep 15; done'", { timeout: 280000 })) === null);
ok("background job passes", verdict(bash("node render.mjs", { timeout: 900000, run_in_background: true })) === null);
ok("other tools pass", verdict({ agent_id: "a1", tool_name: "Read", tool_input: {} }) === null);

ok("transcript path from the thread's", agentTranscript("/p/s1.jsonl", "abc") === "/p/s1/subagents/agent-abc.jsonl");
ok("transcript path kept when already the agent's", agentTranscript("/p/s1/subagents/agent-abc.jsonl", "abc") === "/p/s1/subagents/agent-abc.jsonl");

const dir = mkdtempSync(join(tmpdir(), "hooks-selftest-"));
const tr = join(dir, "agent.jsonl");
const line = (cr) => JSON.stringify({ type: "assistant", isSidechain: true, message: { usage: { input_tokens: 2, cache_read_input_tokens: cr, cache_creation_input_tokens: 500 } } });
writeFileSync(tr, [line(90000), JSON.stringify({ type: "user" }), line(131000), JSON.stringify({ type: "user", x: "no usage" })].join("\n") + "\n");
ok("context read from the last assistant usage", lastContext(tr) === 131502);
ok("silent under the cap (no 80k note any more)", note(81000, "t1", dir) === "" && note(119000, "t1", dir) === "");
ok("speaks at the cap", note(131502, "t1", dir).startsWith("AGENT CONTEXT 132k"));
ok("120k: write + commit, never stop empty", note(170000, "t9", dir).includes("Never stop with nothing"));
ok("one note per agent (no repeats every 40k)", note(140000, "t1", dir) === "" && note(161000, "t1", dir) === "");
ok("hard stop: runs under 160k", stop(159000, "Bash", "node board.mjs") === "");
ok("hard stop: denies a tool at 160k", stop(160500, "Read").startsWith("AGENT CONTEXT 161k, PAST THE HARD STOP"));
ok("hard stop: denies Bash work", stop(200000, "Bash", "node board.mjs") !== "");
ok("hard stop: lets git commit through", stop(200000, "Bash", "git commit -am 'p2 items 1-4'") === "");
ok("thread hand-off: spawns under 200k", threadStop(199000, "Agent", "build shot 3") === "");
ok("thread hand-off: no new agent past 200k", threadStop(230000, "Agent", "build shot 3").startsWith("CONTEXT 230k, PAST THE 200k"));
ok("thread hand-off: other tools still run", threadStop(230000, "Write") === "");
ok("thread hand-off: jonny-ok escape (old handoff-ok no longer)", threadStop(230000, "Task", "jonny-ok: Jonny asked") === "" && threadStop(230000, "Task", "handoff-ok: x") !== "");
ok("hard stop: no chained work behind git", stop(200000, "Bash", "git add -A && node board.mjs") !== "");

// write first, slice reads, image size (4 Dec 2026)
const use = (name, input) => JSON.stringify({ type: "assistant", message: { content: [{ type: "tool_use", name, input }] } });
const btr = join(dir, "builder.jsonl");
const reads = Array.from({ length: 12 }, (_, i) => use(i % 2 ? "Read" : "Bash", i % 2 ? { file_path: "/x.mjs" } : { command: "sed -n 1,40p lib.mjs" }));
writeFileSync(btr, [JSON.stringify({ type: "user", message: { content: "TASK T3: board slice p2a-1. OWN: malloy-p2a-1.mjs" } }), ...reads].join("\n") + "\n");
let t = tally(btr);
ok("tally: 12 reads, nothing written", t.reads === 12 && !t.wrote && t.prompt.startsWith("TASK T3"));
ok("builder found from its brief", isBuilder("", t.prompt) && isBuilder("builder", "") && !isBuilder("helper", "TASK T3"));
ok("write first: 13th read refused", writeFirst(t, true, "Read", { file_path: "/y.mjs" }).startsWith("WRITE FIRST"));
ok("write first: running a check passes", writeFirst(t, true, "Bash", { command: "node mal-still.mjs /tmp/a s05" }) === "");
ok("write first: a helper may read on", writeFirst(t, false, "Read", { file_path: "/y.mjs" }) === "");
ok("write first: no escape word (files on the READ line never count)", writeFirst({ ...t, prompt: "read-ok: measured read" }, true, "Grep", {}) !== "");
writeFileSync(btr, [JSON.stringify({ type: "user", message: { content: "TASK T3" } }), ...reads, use("Write", { file_path: "/o.mjs" })].join("\n") + "\n");
ok("write first: reads free again after a write", writeFirst(tally(btr), true, "Read", { file_path: "/y.mjs" }) === "");
ok("git commit counts as a write, grep does not", isWrite("Bash", { command: "git commit -m wip -- a.mjs" }) && !isWrite("Bash", { command: "grep -n x a.mjs 2>/dev/null" }));
const big = join(dir, "lib.mjs"); writeFileSync(big, "x\n".repeat(400));
const small = join(dir, "s.mjs"); writeFileSync(small, "x\n".repeat(100));
ok("whole read of a 400-line lib refused", wholeRead("Read", { file_path: big }).startsWith("SLICE READS ONLY"));
ok("sliced read passes", wholeRead("Read", { file_path: big, offset: 10, limit: 60 }) === "");
ok("cat of a whole lib refused", wholeRead("Bash", { command: `cat ${big}` }) !== "");
const md = join(dir, "NOTES.md"); writeFileSync(md, ("- a long STATE bullet " + "x".repeat(200) + "\n").repeat(80));
ok("small file passes", wholeRead("Read", { file_path: small }) === "");
ok("whole read of a 17 KB NOTES.md refused", wholeRead("Read", { file_path: md }).includes("HANDOFF.md"));
ok("NOTES.md top block with a limit passes", wholeRead("Read", { file_path: md, offset: 1, limit: 40 }) === "");
const png = join(dir, "sheet.png"), jpg = join(dir, "half.jpg");
execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "color=red:s=1668x1036", "-frames:v", "1", "-y", png]);
execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "color=red:s=834x518", "-frames:v", "1", "-y", jpg]);
ok("big image refused with the preview command", bigImage("Read", { file_path: png }).includes("--max 1200"));
ok("small image passes", bigImage("Read", { file_path: jpg }) === "");

// process redesign 4 Dec 2026, items 1-8 (T1)
// 1. role by agent_type
ok("1 isBuilder: typed builder", isBuilder("builder", "x") && !isBuilder("creative-director", "TASK T1 build") && !isBuilder("helper", "TASK T1"));
ok("1 isBuilder: untyped only by a TASK T prompt start", isBuilder("", "  TASK T3: board") && !isBuilder("", "Fable: the builder will use this. OWN: x") && !isBuilder("", "see TASK T3"));
ok("1 roleOf", roleOf("reviewer") === "reviewer" && roleOf("creative-director") === "creative-director" && roleOf("", "TASK T2") === "builder" && roleOf("clerk") === "helper");
// 2. role-specific lines
const rd = mkdtempSync(join(tmpdir(), "hooks-role-"));
ok("2 fable: silent at 100k (no 80k write note)", note(100000, "f1", rd, "creative-director") === "" && note(150000, "f1", rd, "creative-director") === "");
ok("2 fable: note starts at 160k", note(165000, "f1", rd, "reviewer").startsWith("AGENT CONTEXT 165k (cap 160k, hard stop 200k"));
ok("2 builder note names its hard stop", note(121000, "b9", rd, "builder").startsWith("AGENT CONTEXT 121k (cap 120k, hard stop 160k"));
ok("2 fable: 120k note not given, builder still gets it", note(125000, "f2", rd, "reviewer") === "" && note(125000, "b2", rd, "builder").startsWith("AGENT CONTEXT 125k (cap 120k"));
ok("2 fable: no stop at 180k, stop at 200k", stop(180000, "Read", "", "creative-director") === "" && stop(200500, "Read", "", "reviewer").includes("HARD STOP (200k"));
ok("2 builder stop still 160k", stop(165000, "Read", "", "builder") !== "" && stop(165000, "Read", "", "helper") !== "");
ok("2 helper: silent at 85k, note at 120k", note(85000, "h1", rd, "helper") === "" && note(121000, "h1", rd, "helper").includes("commit"));
ok("2 image cap 1600 for fable, 1200 for the rest", imageCap("creative-director") === 1600 && imageCap("reviewer") === 1600 && imageCap("builder") === 1200 && imageCap("thread") === 1200);
const png15 = join(dir, "sheet15.png");
execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "color=red:s=1500x900", "-frames:v", "1", "-y", png15]);
ok("2 1500 px sheet: refused at 1200, read at 1600", bigImage("Read", { file_path: png15 }, imageCap("creative-director")) === "" && bigImage("Read", { file_path: png15 }, imageCap("thread")).includes("--max 1200") && bigImage("Read", { file_path: png }, 1600).includes("--max 1600"));
// 3. whole-read guard by role
ok("3 whole read: creative-director / reviewer / helper never guarded", ["creative-director", "reviewer", "helper"].every((r) => wholeRead("Read", { file_path: big }, "", { role: r }) === ""));
ok("3 whole read: builder and thread guarded", wholeRead("Read", { file_path: big }, "", { role: "builder", prompt: "TASK T1" }) !== "" && wholeRead("Read", { file_path: big }, "", { role: "thread" }) !== "");
ok("3 whole read: builder exempt for a file its prompt names", wholeRead("Read", { file_path: big }, "", { role: "builder", prompt: `TASK T1\nREAD: ${big} lines 1-50` }) === "");
ok("3 whole read: relative name in the prompt exempts the absolute read", wholeRead("Read", { file_path: big }, "", { role: "builder", prompt: "READ: lib.mjs" }) === "");
ok("3 whole read: the thread gets no prompt exemption", wholeRead("Read", { file_path: big }, "", { role: "thread", prompt: `READ ${big}` }) !== "");
ok("3 whole read: thread NOTES.md stays guarded", wholeRead("Read", { file_path: md }, "", { role: "thread" }) !== "");
const ho = join(dir, "HANDOFF.md"); writeFileSync(ho, "y".repeat(20000));
ok("3 whole read: HANDOFF.md never guarded", wholeRead("Read", { file_path: ho }, "", { role: "thread" }) === "" && wholeRead("Bash", { command: `cat ${ho}` }, "", { role: "builder" }) === "");
// 4. write-first counting
const P = "TASK T1\nREAD: lib/a.mjs\nOWN: storyboards/x/own.mjs, tools/y.mjs";
ok("4 read: Read, Grep, sed/cat/head/tail/grep/rg/awk/apiindex/vocab", isRead("Read", { file_path: "/q/b.mjs" }, P) && isRead("Grep", { pattern: "x", path: "/q" }, P) && ["sed -n 1,5p b.mjs", "cat b.mjs", "head b.mjs", "tail b.mjs", "grep -n x b.mjs", "rg x", "awk 1 b.mjs", "node tools/svg2d/apiindex.mjs --find x", "node tools/vocab.mjs --find y"].every((c) => isRead("Bash", { command: c }, P)));
ok("4 not a read: ls/find/wc/tree, images, Glob, files named in the prompt", ["ls out", "find . -name x", "wc -l b.mjs", "tree"].every((c) => !isRead("Bash", { command: c }, P)) && !isRead("Read", { file_path: "/q/sheet.png" }, P) && !isRead("Glob", {}, P) && !isRead("Read", { file_path: "/repo/lib/a.mjs" }, P) && !isRead("Bash", { command: "sed -n 1,9p lib/a.mjs" }, P));
ok("4 write: Write/Edit to an OWN path only", isWrite("Write", { file_path: "/repo/storyboards/x/own.mjs" }, P) && isWrite("Edit", { file_path: "tools/y.mjs" }, P) && !isWrite("Write", { file_path: "/repo/docs/z.md" }, P) && !isWrite("Edit", { file_path: "/repo/storyboards/x/own.mjs.bak" }, P));
ok("4 write: no OWN line, any Write/Edit counts", isWrite("Edit", { file_path: "/any.mjs" }, "TASK T1 fix it") && isWrite("MultiEdit", { file_path: "/any.mjs" }) && isWrite("NotebookEdit", { notebook_path: "/n.ipynb" }));
ok("4 write: git commit counts; cp, sed -i, tee, redirect do not", isWrite("Bash", { command: "git add a && git commit -m x -- a" }, P) && ["cp a b", "sed -i s/a/b/ f", "echo x | tee f", "echo x > f", "cat a > b"].every((c) => !isWrite("Bash", { command: c }, P)));
const ftr = join(dir, "wf.jsonl");
writeFileSync(ftr, [JSON.stringify({ type: "user", message: { content: P } }), ...reads, use("Bash", { command: "cp a b" }), use("Write", { file_path: "/repo/docs/z.md" }), use("Bash", { command: "echo x > f" })].join("\n") + "\n");
ok("4 tally: junk writes do not unlock reads", !tally(ftr).wrote && writeFirst(tally(ftr), true, "Read", { file_path: "/y.mjs" }).startsWith("WRITE FIRST"));
writeFileSync(ftr, [JSON.stringify({ type: "user", message: { content: P } }), ...reads, use("Write", { file_path: "/repo/storyboards/x/own.mjs" })].join("\n") + "\n");
ok("4 tally: a write to an OWN path unlocks reads", tally(ftr).wrote && writeFirst(tally(ftr), true, "Read", { file_path: "/y.mjs" }) === "");
writeFileSync(ftr, [JSON.stringify({ type: "user", message: { content: P } }), ...Array.from({ length: 20 }, () => use("Bash", { command: "ls out" })), ...Array.from({ length: 20 }, () => use("Read", { file_path: "/q/s.png" })), ...Array.from({ length: 20 }, () => use("Read", { file_path: "/repo/lib/a.mjs" }))].join("\n") + "\n");
ok("4 tally: ls, images and named files are not reads", tally(ftr).reads === 0);
// 5. HANDOFF.md guard
const hdir = mkdtempSync(join(tmpdir(), "hooks-ho-"));
const hf = join(hdir, "HANDOFF.md"); writeFileSync(hf, "a".repeat(7900));
ok("5 Write of HANDOFF.md over 8000 bytes denied, points to the template", handoffGuard("Write", { file_path: "/r/HANDOFF.md", content: "x".repeat(8001) }, hdir).includes("docs/templates/HANDOFF.md"));
ok("5 Write of HANDOFF.md at 8000 bytes passes", handoffGuard("Write", { file_path: "/r/HANDOFF.md", content: "x".repeat(8000) }, hdir) === "");
ok("5 Edit that makes HANDOFF.md over 8000 denied, a shrinking one passes", handoffGuard("Edit", { file_path: hf, old_string: "aa", new_string: "b".repeat(150) }, hdir) !== "" && handoffGuard("Edit", { file_path: hf, old_string: "a".repeat(100), new_string: "b".repeat(150) }, hdir) === "" && handoffGuard("Edit", { file_path: hf, old_string: "a".repeat(10), new_string: "b".repeat(300) }, hdir) !== "");
ok("5 other files not touched by the 8 KB cap", handoffGuard("Write", { file_path: "/r/NOTES.md", content: "x".repeat(20000) }, hdir) === "");
ok("5 builder may not write HANDOFF.md or NOTES.md", handoffGuard("Write", { file_path: "/r/x/NOTES.md", content: "x" }, "", true).includes("docs/templates/HANDOFF.md") && handoffGuard("Edit", { file_path: "/r/HANDOFF.md", old_string: "a", new_string: "b" }, hdir, true) !== "" && handoffGuard("Write", { file_path: "/r/own.mjs", content: "x" }, "", true) === "");
// 6. mid-turn thread note
const sd = mkdtempSync(join(tmpdir(), "hooks-th-"));
ok("6 thread note: silent under 150k", threadNote(149000, "s1", sd) === "");
ok("6 thread note: 150k text", threadNote(152000, "s1", sd).startsWith("CONTEXT 152k: finish the batch that is running, launch nothing new, push, write HANDOFF.md (docs/templates/HANDOFF.md, max 8 KB, overwrite)"));
ok("6 thread note: once at 150k, once at 200k (no 175k)", threadNote(160000, "s1", sd) === "" && threadNote(176000, "s1", sd) === "" && threadNote(201000, "s1", sd).startsWith("CONTEXT 201k") && threadNote(260000, "s1", sd) === "");
ok("6 thread note: state is per session", threadNote(152000, "s2", sd) !== "");
const mtr = join(dir, "main.jsonl");
writeFileSync(mtr, [JSON.stringify({ type: "assistant", message: { usage: { input_tokens: 1, cache_read_input_tokens: 155000 } } }), JSON.stringify({ type: "assistant", isSidechain: true, message: { usage: { input_tokens: 1, cache_read_input_tokens: 9000 } } })].join("\n") + "\n");
ok("6 lastContext skips sidechain lines for the thread", lastContext(mtr, true) === 155001 && lastContext(mtr) === 9001);
// 7. foreground builders
const sp = (subagent_type, extra = {}, prompt = "TASK T1") => ({ subagent_type, prompt, ...extra });
ok("7 background builder denied", bgGuard("Agent", sp("builder", { run_in_background: true })).includes("ONE message, run_in_background false"));
ok("7 foreground builder and other types pass", bgGuard("Agent", sp("builder")) === "" && bgGuard("Agent", sp("helper", { run_in_background: true })) === "" && bgGuard("Bash", sp("builder", { run_in_background: true })) === "");
// 8. one Fable check
const fr = mkdtempSync(join(tmpdir(), "hooks-fable-"));
mkdirSync(join(fr, ".git")); mkdirSync(join(fr, "storyboards/series/vid1"), { recursive: true }); mkdirSync(join(fr, "storyboards/series/vid2"), { recursive: true });
writeFileSync(join(fr, "storyboards/series/vid1/FABLE-CHECK.md"), "done");
const cd = (prompt) => sp("creative-director", {}, prompt);
ok("8 second Fable check denied", fableCheck("Agent", cd("Check the video in storyboards/series/vid1/ and write FABLE-CHECK.md"), fr).includes("jonny-ok:"));
ok("8 found from a subfolder cwd (git root) and from a file path", fableCheck("Task", cd("check storyboards/series/vid1/shots.md"), join(fr, "storyboards")) !== "");
ok("8 first check passes (no FABLE-CHECK.md yet)", fableCheck("Agent", cd("Check the video in storyboards/series/vid2/"), fr) === "");
ok("8 jonny-ok escape, non-check prompt, other types pass", fableCheck("Agent", cd("check storyboards/series/vid1/ jonny-ok: Jonny said so"), fr) === "" && fableCheck("Agent", cd("design the people for storyboards/series/vid1/"), fr) === "" && fableCheck("Agent", sp("reviewer", {}, "check storyboards/series/vid1/"), fr) === "");
// the hook binary, end to end (items 5, 7, 8)
const hook = new URL("../../.claude/hooks/agent-context.mjs", import.meta.url).pathname;
const runHook = (obj) => execFileSync("node", [hook], { input: JSON.stringify(obj), encoding: "utf8" });
const denied = (o) => { try { return JSON.parse(runHook(o)).hookSpecificOutput.permissionDecision === "deny"; } catch { return false; } };
ok("hook binary: 5 big HANDOFF.md Write denied", denied({ hook_event_name: "PreToolUse", tool_name: "Write", cwd: hdir, tool_input: { file_path: join(hdir, "HANDOFF.md"), content: "x".repeat(9000) } }));
ok("hook binary: 7 background builder denied", denied({ hook_event_name: "PreToolUse", tool_name: "Agent", cwd: hdir, tool_input: sp("builder", { run_in_background: true }) }));
ok("hook binary: 8 second Fable check denied", denied({ hook_event_name: "PreToolUse", tool_name: "Agent", cwd: fr, tool_input: cd("Check storyboards/series/vid1/") }));
ok("hook binary: a plain Read passes", runHook({ hook_event_name: "PreToolUse", tool_name: "Read", cwd: hdir, tool_input: { file_path: small } }) === "");
const btr2 = join(dir, "bagent.jsonl");
writeFileSync(btr2, [JSON.stringify({ type: "user", message: { content: "TASK T1 build. OWN: own.mjs" } }), use("Read", { file_path: "/x" })].join("\n") + "\n");
ok("hook binary: 5c builder agent writing NOTES.md denied", denied({ hook_event_name: "PreToolUse", tool_name: "Edit", agent_id: "a1", agent_type: "builder", transcript_path: btr2, cwd: hdir, tool_input: { file_path: join(hdir, "NOTES.md"), old_string: "a", new_string: "b" } }));
ok("hook binary: fable agent may read a big lib whole", runHook({ hook_event_name: "PreToolUse", tool_name: "Read", agent_id: "a2", agent_type: "creative-director", transcript_path: btr2, cwd: hdir, tool_input: { file_path: big } }) === "");

// 6/9. context-size.mjs at turn start: same text, HANDOFF.md at 200k, cost log line
const csHook = new URL("../../.claude/hooks/context-size.mjs", import.meta.url).pathname;
const logRoot = mkdtempSync(join(tmpdir(), "hooks-log-"));
const turn = (cr, cc, session = "sess1", root = logRoot) => {
  const f = join(dir, `cs-${session}-${cr}.jsonl`);
  writeFileSync(f, JSON.stringify({ type: "assistant", message: { usage: { input_tokens: 3, cache_read_input_tokens: cr, cache_creation_input_tokens: cc } } }) + "\n");
  return execFileSync("node", [csHook], { input: JSON.stringify({ transcript_path: f, session_id: session }), encoding: "utf8", env: { ...process.env, COST_LOG_ROOT: root } });
};
ok("6 turn start: silent under 150k", turn(100000, 500) === "");
ok("6 turn start: 150k text is the mid-turn text", turn(150000, 800).startsWith("CONTEXT 151k: finish the batch that is running, launch nothing new, push, write HANDOFF.md (docs/templates/HANDOFF.md, max 8 KB, overwrite)"));
ok("6 turn start: 200k text points to HANDOFF.md", turn(205000, 800).includes("PAST THE 200k HAND-OVER LINE") && turn(205000, 800).includes("Write HANDOFF.md now (docs/templates/HANDOFF.md"));
turn(60000, 70000);
const logLines = readFileSync(join(logRoot, "cost/logs/sess1.jsonl"), "utf8").trim().split("\n").map((l) => JSON.parse(l));
ok("9 cost log: one line per turn {t, session, ctx, write}", logLines.length === 5 && logLines[0].session === "sess1" && logLines[0].ctx === 100503 && logLines[0].write === 500 && typeof logLines[0].t === "string");
ok("9 cost log: a cold re-write has write > 50000", logLines[4].write === 70000 && logLines[4].write > 50000 && logLines[0].write <= 50000);
ok("9 cost log: no log dir created when the root is absent, and never fails", turn(160000, 1, "sess2", join(logRoot, "missing")).startsWith("CONTEXT") && !existsSync(join(logRoot, "missing")));

// agent-model.mjs: the right model per role
const spawn = (subagent_type, model, prompt = "build shot 12") => ({ tool_name: "Agent", tool_input: { subagent_type, model, prompt } });
ok("typed builder passes", modelVerdict(spawn("builder")) === null);
ok("builder on opus refused", !!modelVerdict(spawn("builder", "opus")));
ok("clerk on claude-fable-5-2 refused", !!modelVerdict(spawn("clerk", "claude-fable-5-2")));
ok("helper on opus passes", modelVerdict(spawn("helper", "opus")) === null);
ok("general-purpose without model refused", !!modelVerdict(spawn("general-purpose")));
ok("claude without model refused (Task name too)", !!modelVerdict({ tool_name: "Task", tool_input: { subagent_type: "claude" } }));
ok("claude + sonnet builder fallback passes", modelVerdict(spawn("claude", "sonnet", "Read .claude/agents/builder.md first")) === null);
ok("claude + opus with builder role refused", !!modelVerdict(spawn("claude", "opus", "Read .claude/agents/builder.md first")));
ok("claude + opus helper fallback passes", modelVerdict(spawn("claude", "opus", "Read .claude/agents/helper.md first")) === null);
ok("jonny-ok escape passes, old opus-ok no longer", modelVerdict(spawn("builder", "opus", "jonny-ok: Jonny 3 Dec 'use opus for the king'")) === null && !!modelVerdict(spawn("builder", "opus", "opus-ok: x")));
ok("builder opus-rule hero passes", modelVerdict(spawn("builder", "opus", "opus-rule: hero\nTASK T4 creature")) === null);
ok("builder opus-rule lib-root passes", modelVerdict(spawn("builder", "opus", "opus-rule: lib-root mkCam")) === null);
ok("builder opus-rule unknown reason refused", !!modelVerdict(spawn("builder", "opus", "opus-rule: faster")));
ok("builder opus-rule on fable refused", !!modelVerdict(spawn("builder", "claude-fable-5-2", "opus-rule: hero")));
ok("clerk opus-rule refused", !!modelVerdict(spawn("clerk", "opus", "opus-rule: hero")));
ok("Explore untouched", modelVerdict(spawn("Explore")) === null);
ok("other tools pass", modelVerdict({ tool_name: "Bash", tool_input: {} }) === null);

// tools/setup/cloud-setup.sh installs every agent in .claude/agents
const here = new URL("../../", import.meta.url).pathname;
const listed = (readFileSync(here + "tools/setup/cloud-setup.sh", "utf8").match(/for a in ([^;]+);/) || [, ""])[1].trim().split(/\s+/).sort();
const agents = readdirSync(here + ".claude/agents").filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)).sort();
ok("cloud-setup.sh lists every agent file", listed.join(" ") === agents.join(" "));
process.exit(bad ? 1 : 0);
