#!/usr/bin/env node
// Self-test for the cost hooks in .claude/hooks (3 Dec 2026): no-long-wait.mjs refuses only long foreground waits
// inside agents; agent-context.mjs finds an agent's transcript, reads its context size and speaks once per level.
// `node tools/hooks/selftest.mjs` (seconds, no network). Exit 1 on a failed case.
import { mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { verdict } from "../../.claude/hooks/no-long-wait.mjs";
import { agentTranscript, lastContext, note, stop, threadStop, tally, writeFirst, isBuilder, wholeRead, bigImage, isWrite } from "../../.claude/hooks/agent-context.mjs";
import { execFileSync } from "node:child_process";
import { verdict as modelVerdict } from "../../.claude/hooks/agent-model.mjs";
import { readFileSync, readdirSync } from "node:fs";

let bad = 0;
const ok = (name, cond) => { if (!cond) bad++; console.log(`${cond ? "ok  " : "FAIL"} ${name}`); };
const bash = (command, extra = {}, agent = "a1") => ({ agent_id: agent, tool_name: "Bash", tool_input: { command, ...extra } });

const tbash = (command, extra = {}) => ({ tool_name: "Bash", tool_input: { command, ...extra } });
ok("thread: sleep 600 refused", !!verdict(tbash("sleep 600", { timeout: 600000 })));
ok("thread: until-sleep poll refused", !!verdict(tbash("until [ -s out/x ]; do sleep 15; done")));
ok("thread: short sleep passes", verdict(tbash("sleep 5; ls out")) === null);
ok("thread: background wait passes", verdict(tbash("sleep 600", { run_in_background: true })) === null);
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
ok("silent under the write line", note(79000, "t1", dir) === "");
ok("80k: commit now", note(81000, "t1", dir).includes("commit what you have now"));
ok("80k said once", note(100000, "t1", dir) === "");
ok("speaks at the cap", note(131502, "t1", dir).startsWith("AGENT CONTEXT 132k"));
ok("120k: write + commit, never stop empty", note(170000, "t9", dir).includes("Never stop with nothing"));
ok("once per level", note(140000, "t1", dir) === "");
ok("again 40k higher", note(161000, "t1", dir).startsWith("AGENT CONTEXT 161k"));
ok("hard stop: runs under 160k", stop(159000, "Bash", "node board.mjs") === "");
ok("hard stop: denies a tool at 160k", stop(160500, "Read").startsWith("AGENT CONTEXT 161k, PAST THE HARD STOP"));
ok("hard stop: denies Bash work", stop(200000, "Bash", "node board.mjs") !== "");
ok("hard stop: lets git commit through", stop(200000, "Bash", "git commit -am 'p2 items 1-4'") === "");
ok("thread hand-off: spawns under 200k", threadStop(199000, "Agent", "build shot 3") === "");
ok("thread hand-off: no new agent past 200k", threadStop(230000, "Agent", "build shot 3").startsWith("CONTEXT 230k, PAST THE 200k"));
ok("thread hand-off: other tools still run", threadStop(230000, "Write") === "");
ok("thread hand-off: handoff-ok escape", threadStop(230000, "Task", "handoff-ok: Jonny asked") === "");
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
ok("write first: read-ok escape", writeFirst({ ...t, prompt: "read-ok: measured read" }, true, "Grep", {}) === "");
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
ok("whole read of a 17 KB NOTES.md refused", wholeRead("Read", { file_path: md }).includes("top STATE block"));
ok("NOTES.md top block with a limit passes", wholeRead("Read", { file_path: md, offset: 1, limit: 40 }) === "");
const png = join(dir, "sheet.png"), jpg = join(dir, "half.jpg");
execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "color=red:s=1668x1036", "-frames:v", "1", "-y", png]);
execFileSync("ffmpeg", ["-v", "error", "-f", "lavfi", "-i", "color=red:s=834x518", "-frames:v", "1", "-y", jpg]);
ok("big image refused with the preview command", bigImage("Read", { file_path: png }).includes("--max 1200"));
ok("small image passes", bigImage("Read", { file_path: jpg }) === "");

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
ok("opus-ok escape passes", modelVerdict(spawn("builder", "opus", "opus-ok: Jonny 3 Dec 'use opus for the king'")) === null);
ok("Explore untouched", modelVerdict(spawn("Explore")) === null);
ok("other tools pass", modelVerdict({ tool_name: "Bash", tool_input: {} }) === null);

// tools/setup/cloud-setup.sh installs every agent in .claude/agents
const here = new URL("../../", import.meta.url).pathname;
const listed = (readFileSync(here + "tools/setup/cloud-setup.sh", "utf8").match(/for a in ([^;]+);/) || [, ""])[1].trim().split(/\s+/).sort();
const agents = readdirSync(here + ".claude/agents").filter((f) => f.endsWith(".md")).map((f) => f.slice(0, -3)).sort();
ok("cloud-setup.sh lists every agent file", listed.join(" ") === agents.join(" "));
process.exit(bad ? 1 : 0);
