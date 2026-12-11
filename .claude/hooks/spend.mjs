// Spend meter and call-back guard (folklore review 10 Dec 2026, docs/rules/cost.md "Builders and reads" 5 + h3).
// Measured on Kishi, Rawhead, Hand of Glory and Kuchisake-onna: $81-118 a video (cap 4 % = $56). Two causes are fixed
// here in code, because the same lines in words did not hold:
//   meter:     every agent the thread spawns gets the thread's real spend so far (thread + all its agents, summed from
//              the transcripts). At the cap new agents are refused (running ones always finish) until Jonny answers
//              a card: `jonny-ok: <his words>` in the prompt. The clerk still runs, so delivery never stalls.
//   call-back: a SendMessage to an agent that has been idle over 5 min with a context over 100k rebuilds that whole
//              context (the cache is gone): Hand of Glory and Kuchisake-onna called 14-16 such builders back for the
//              fix pass. Refused; a fix goes to a fresh agent with only its item list and its file.
// Library used by agent-model.mjs (spawns) and agent-context.mjs (SendMessage); a failure here never blocks a tool.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
import { dirname, basename, join } from "node:path";

// $ per million tokens, worked out exactly from the four build threads' usage records (10 Dec 2026)
export const PRICE = {
  opus: { in: 4, read: 0.2, w5: 5, w1: 8, out: 20 },
  sonnet: { in: 2, read: 0.1, w5: 2.5, w1: 4, out: 10 },
  fable: { in: 8, read: 0.2, w5: 10, w1: 16, out: 40 },
  haiku: { in: 1, read: 0.05, w5: 1.25, w1: 2, out: 5 },
};
// A video may use 4 % of the week ($56); the story thread takes ~$12 of it, so a thread stops at $44.
export const CAP = Number(process.env.SPEND_CAP_USD || 44);
export const BIG_CONTEXT = 100000, IDLE_MS = 5 * 60 * 1000;
const ESCAPE = "jonny-ok:";

export const priceOf = (model = "") => PRICE[Object.keys(PRICE).find((k) => String(model).includes(k)) || "opus"];

export function usageCost(model, u = {}) {
  const p = priceOf(model), cc = u.cache_creation;
  const w5 = cc ? cc.ephemeral_5m_input_tokens || 0 : u.cache_creation_input_tokens || 0;
  const w1 = cc ? cc.ephemeral_1h_input_tokens || 0 : 0;
  return ((u.input_tokens || 0) * p.in + (u.cache_read_input_tokens || 0) * p.read + w5 * p.w5 + w1 * p.w1 +
    (u.output_tokens || 0) * p.out) / 1e6;
}

// one transcript: cost (each API message once; a message streams into several lines), last context size, model
export function readTranscript(path) {
  const msgs = new Map();
  for (const line of readFileSync(path, "utf8").split("\n")) {
    if (!line.includes('"usage"')) continue;
    let d;
    try { d = JSON.parse(line); } catch { continue; }
    const m = d.message;
    if (d.type !== "assistant" || !m || !m.usage) continue;
    msgs.set(m.id || msgs.size, { model: m.model, usage: m.usage });
  }
  let cost = 0, last = null;
  for (const v of msgs.values()) { cost += usageCost(v.model, v.usage); last = v; }
  const u = (last && last.usage) || {};
  const ctx = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
  return { cost, ctx, model: last ? last.model : "" };
}

export const agentsDir = (transcriptPath) =>
  join(dirname(transcriptPath), basename(transcriptPath, ".jsonl"), "subagents");

// the thread and every agent it spawned
export function threadSpend(transcriptPath) {
  if (!transcriptPath || !existsSync(transcriptPath)) return null;
  let total = readTranscript(transcriptPath).cost;
  const dir = agentsDir(transcriptPath);
  if (existsSync(dir)) {
    for (const f of readdirSync(dir)) if (/^agent-.*\.jsonl$/.test(f)) total += readTranscript(join(dir, f)).cost;
  }
  return total;
}

const usd = (n) => `$${n.toFixed(2)}`;

// PreToolUse on Agent/Task in the thread: { deny } over the cap, else { note } for the thread's context
export function meter(input, spent = threadSpend(input.transcript_path)) {
  if (input.agent_id || !/^(Agent|Task)$/.test(String(input.tool_name || "")) || spent == null) return null;
  const t = input.tool_input || {};
  const line = `Spend meter: this thread and its agents have used ${usd(spent)} of its ${usd(CAP)} ` +
    "(4 % of the week per video minus the story thread; docs/rules/cost.md).";
  if (spent < CAP || t.subagent_type === "clerk" || String(t.prompt || "").includes(ESCAPE)) {
    return { note: spent >= 0.75 * CAP && spent < CAP ? `${line} Plan the rest to fit.` : line };
  }
  return {
    deny: `${line} Over the cap: no new agents (running ones finish; the clerk still runs). Ask Jonny with ONE ` +
      "request_decision card: 'Finish lean' (recommended: render and deliver what is built, leftovers named) or " +
      "'Go on' (say how many agents and the estimated $). Keep working without new agents meanwhile; after his go " +
      `put \`${ESCAPE} <his words>\` in the prompt.`,
  };
}

// PreToolUse on SendMessage in the thread: refuse calling back a big idle agent (its whole context is rebuilt)
export function callBack(input, now = Date.now()) {
  if (input.agent_id || input.tool_name !== "SendMessage" || !input.transcript_path) return "";
  const t = input.tool_input || {};
  const to = String(t.to || "").replace(/[^\w-]/g, "");
  if (!to || String(t.message || "").includes(ESCAPE)) return "";
  const path = join(agentsDir(input.transcript_path), `agent-${to}.jsonl`);
  if (!existsSync(path)) return "";
  const idle = now - statSync(path).mtimeMs;
  const { ctx, model } = readTranscript(path);
  if (ctx < BIG_CONTEXT || idle < IDLE_MS) return "";
  const rebuild = (ctx * priceOf(model).w5) / 1e6;
  return `Refused: agent ${to} has been idle ${Math.round(idle / 60000)} min with ${Math.round(ctx / 1000)}k context; ` +
    `calling it back rebuilds all of it (about ${usd(rebuild)}) and it re-reads it on every step. Give the work to a ` +
    "FRESH agent with only its item list and its file (docs/rules/cards/build.md step 4). If Jonny asked for this " +
    `agent, add \`${ESCAPE} <his words>\` to the message.`;
}
