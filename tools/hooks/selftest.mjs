#!/usr/bin/env node
// Self-test for the cost hooks in .claude/hooks (3 Dec 2026): no-long-wait.mjs refuses only long foreground waits
// inside agents; agent-context.mjs finds an agent's transcript, reads its context size and speaks once per level.
// `node tools/hooks/selftest.mjs` (seconds, no network). Exit 1 on a failed case.
import { mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { verdict } from "../../.claude/hooks/no-long-wait.mjs";
import { agentTranscript, lastContext, note } from "../../.claude/hooks/agent-context.mjs";

let bad = 0;
const ok = (name, cond) => { if (!cond) bad++; console.log(`${cond ? "ok  " : "FAIL"} ${name}`); };
const bash = (command, extra = {}, agent = "a1") => ({ agent_id: agent, tool_name: "Bash", tool_input: { command, ...extra } });

ok("thread itself is never refused", verdict({ tool_name: "Bash", tool_input: { command: "sleep 600", timeout: 600000 } }) === null);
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
ok("silent under the cap", note(100000, "t1", dir) === "");
ok("speaks at the cap", note(131502, "t1", dir).startsWith("AGENT CONTEXT 132k"));
ok("once per level", note(140000, "t1", dir) === "");
ok("again 40k higher", note(161000, "t1", dir).startsWith("AGENT CONTEXT 161k"));
process.exit(bad ? 1 : 0);
