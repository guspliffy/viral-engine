#!/usr/bin/env node
// Right model per role (Jonny's model split; docs/rules/cost.md "Typed agents and the model per role", 3 Dec 2026).
// Restyle Erlking + Finish Bodom spawned 12 of 34 builders with model "opus" and 7 helpers as general-purpose/claude
// agents; Opus costs twice Sonnet per token, and a general-purpose agent starts at 40-48k instead of 8-10k.
// PreToolUse on Agent/Task: refuses
//   - a builder or clerk with model opus or fable (they are Sonnet in .claude/agents),
//   - a general-purpose or claude agent without a model (it would inherit the thread's Opus),
//   - a general-purpose or claude agent on opus/fable whose prompt hands it the builder or clerk role.
//   - any agent on fable (Jonny 21 Dec 2026: Fable is out of the workflow for now; Opus designs and codes the detailed parts).
// Escape only when Jonny asked for it: put `jonny-ok: <Jonny's words>` in the prompt (the one escape word of all hooks).
// A builder may also run on opus by rule (docs/rules/cost.md Roles, 4 Dec 2026): `opus-rule: hero` (the main scary
// character / criminal from round 1), `opus-rule: lib-root` (a fault in 2+ slices fixed once in the shared lib),
// `opus-rule: failed-twice` (an item a Sonnet builder failed twice). Clerks never.
// Effort (cost analysis 11 Dec 2026): builders run at medium (.claude/agents/builder.md): slice builders type in the spec and
// their thinking was ~$12-16 a video. The hard ones keep high and are refused without it: a design-wave builder (prompt line
// `stage: design`), a lib fix (`opus-rule:`) and a fixer of a Sol BLOCKING item (the word BLOCKING in its prompt).
const OPUS_RULE = /opus-rule:\s*(hero|lib-root|failed-twice)\b/i;
const HARD = /stage:\s*design\b|opus-rule:|\bBLOCKING\b/;
const BIG = /opus|fable/i;
const CHEAP_ROLE = /\.claude\/agents\/(builder|clerk)\.md|\b(builder|clerk) role\b/i;

export function verdict(input) {
  if (!/^(Agent|Task)$/.test(String(input.tool_name || ""))) return null;
  const t = input.tool_input || {};
  const type = String(t.subagent_type || "general-purpose");
  const model = String(t.model || "");
  const prompt = String(t.prompt || "");
  if (/jonny-ok:/i.test(prompt)) return null;
  if (/fable/i.test(model)) {
    return "Refused: Fable is out of the workflow for now (Jonny 21 Dec 2026). Designs, the design check and the monster's " +
      'code go to creative-director on Opus (docs/rules/cost.md "Roles and models").';
  }
  if (type === "builder" && HARD.test(prompt) && String(t.effort || "") !== "high") {
    return "Refused: this builder does hard work (a design-wave build, a lib fix or a Sol BLOCKING item) and runs at " +
      'effort high: pass effort "high" on the Agent call. Slice builders and other fixers stay at the medium default ' +
      "(docs/rules/cost.md \"Roles and models\").";
  }
  if (type === "builder" && /opus/i.test(model) && OPUS_RULE.test(prompt)) return null;
  const tail =
    " (docs/rules/cost.md \"Typed agents and the model per role\"). If Jonny asked for a bigger model here, add " +
    "`jonny-ok: <his words>` to the prompt; a builder by rule: `opus-rule: hero|lib-root|failed-twice`.";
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
  const input = JSON.parse(raw || "{}");
  const why = verdict(input);
  const out = (extra) => console.log(JSON.stringify({ hookSpecificOutput: { hookEventName: "PreToolUse", ...extra } }));
  if (why) return out({ permissionDecision: "deny", permissionDecisionReason: why });
  // spend meter (spend.mjs, folklore review 10 Dec 2026); loaded lazily so an old hook copy without it still runs
  let m = null;
  try { m = (await import("./spend.mjs")).meter(input); } catch {}
  if (m && m.deny) return out({ permissionDecision: "deny", permissionDecisionReason: m.deny });
  if (m && m.note) out({ additionalContext: m.note });
}

if (import.meta.url === `file://${process.argv[1]}`) main().catch(() => {}); // never block on a hook error
