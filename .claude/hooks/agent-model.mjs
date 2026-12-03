#!/usr/bin/env node
// Right model per role (Jonny's model split; docs/rules/cost.md "Typed agents and the model per role", 3 Dec 2026).
// Restyle Erlking + Finish Bodom spawned 12 of 34 builders with model "opus" and 7 helpers as general-purpose/claude
// agents; Opus costs twice Sonnet per token, and a general-purpose agent starts at 40-48k instead of 8-10k.
// PreToolUse on Agent/Task: refuses
//   - a builder or clerk with model opus or fable (they are Sonnet in .claude/agents),
//   - a general-purpose or claude agent without a model (it would inherit the thread's Opus),
//   - a general-purpose or claude agent on opus/fable whose prompt hands it the builder or clerk role.
// Escape only when Jonny asked for it: put `opus-ok: <Jonny's words>` in the prompt.
const BIG = /opus|fable/i;
const CHEAP_ROLE = /\.claude\/agents\/(builder|clerk)\.md|\b(builder|clerk) role\b/i;

export function verdict(input) {
  if (!/^(Agent|Task)$/.test(String(input.tool_name || ""))) return null;
  const t = input.tool_input || {};
  const type = String(t.subagent_type || "general-purpose");
  const model = String(t.model || "");
  const prompt = String(t.prompt || "");
  if (/opus-ok:/i.test(prompt)) return null;
  const tail =
    " (docs/rules/cost.md \"Typed agents and the model per role\"). If Jonny asked for a bigger model here, add " +
    "`opus-ok: <his words>` to the prompt.";
  if ((type === "builder" || type === "clerk") && BIG.test(model)) {
    return `Refused: ${type} runs on Sonnet (Jonny's model split); drop model "${model}"` + tail;
  }
  if (type === "general-purpose" || type === "claude") {
    if (!model) {
      return (
        `Refused: a ${type} agent without a model inherits the thread's Opus. Use the typed agent (builder, clerk, ` +
        "helper, creative-director); if it is missing, pass model sonnet for build and chore work (prompt: 'Read " +
        ".claude/agents/builder.md first') and opus only for a helper's thinking phase" + tail
      );
    }
    if (BIG.test(model) && CHEAP_ROLE.test(prompt)) {
      return `Refused: this ${type} agent gets the builder/clerk role, which runs on Sonnet; pass model sonnet` + tail;
    }
  }
  return null;
}

async function main() {
  let raw = "";
  for await (const c of process.stdin) raw += c;
  const why = verdict(JSON.parse(raw || "{}"));
  if (why) {
    console.log(JSON.stringify({
      hookSpecificOutput: { hookEventName: "PreToolUse", permissionDecision: "deny", permissionDecisionReason: why },
    }));
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(() => {}); // never block on a hook error
