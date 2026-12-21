// Fix-pass triage (cost analysis 11 Dec 2026): sorts the check pass's findings into ONE short item list per slice file, so a
// fixer gets only real items and does not spend tool calls, renders and image reads on lines that are already decided.
// Painted Skin's fix pass ($37.50, 12 fixers) handed out 176 precheck lines next to Sol's 35 items; each fixer opened, judged
// and marked many of them "intended" by hand, on a 100-200k context that every tool call reads again.
//   node tools/svg2d/triage.mjs <board.mjs> --precheck <PRECHECK.md> [--sol <sol answer.md>] [--warns <file>] [--out <dir>]
// What it does, nothing more (no line is dropped for being small: every real finding still reaches a fixer):
//   1. drops lines that are already decided: an "intended:" note on the PRECHECK line, or an "intended" line in the board's
//      limb-warns file (the director writes the known ones there once, before the fixers: one place, not twelve);
//   2. merges repeats: the same shot, kind and person (left and right arm, several samples, touching times) = ONE item;
//   3. marks a line that sits in the same shot and time as a Sol item ("near Sol n"), so the fixer checks both with one
//      strip; it stays its own item (a nearby line can be a different fault, so nothing is hidden);
//   4. groups by the slice file that draws the shot (a cut line goes to the shot after the cut: it starts from the old pose).
// Output: <out>/items-<slice>.md for each slice with work (Sol items first, BLOCKING on top, then the check items by shot)
// + a count line per slice. The fixer's brief points at its items file instead of the whole PRECHECK.md.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from "node:fs";
import { dirname, join, resolve, basename } from "node:path";
import { pathToFileURL } from "node:url";
import { parseWarns, warnsPath } from "./limbgate.mjs";

const num = (s) => parseFloat(String(s).replace(",", "."));

// one finding per line inside the PRECHECK.md code blocks
export function parsePrecheck(text) {
  const rows = [];
  let check = "", inCode = false;
  for (const raw of text.split("\n")) {
    const h = raw.match(/^## (\w+)/);
    if (h) { check = h[1]; continue; }
    if (raw.startsWith("```")) { inCode = !inCode; continue; }
    if (!inCode) continue;
    const m = raw.match(/^\s*(\d+(?:\.\d+)?)(?:-(\d+(?:\.\d+)?))?\s*s?\s+(FAIL|WARN)\s+([A-Z_]+)\s+(.*)$/);
    if (!m) continue;
    const rest = m[5];
    const cut = rest.match(/cut S(\d+)\s*->\s*S(\d+)/);
    const sh = cut ? +cut[2] : +((rest.match(/shot S(\d+)/) || [])[1] || 0);
    const owner = (rest.match(/\b([a-z][\w]*(?:\.[LR])?#\d+)/) || rest.match(/(?:->\s*S\d+\s+)([a-z][\w.]*)/) || [])[1] || "";
    rows.push({ check, t0: num(m[1]), t1: num(m[2] ?? m[1]), level: m[3], kind: m[4], shot: sh, id: sh ? `S${String(sh).padStart(2, "0")}` : "",
      owner, intendedNote: /intended:/i.test(rest), text: raw.trim() });
  }
  return rows;
}

// Sol answer: "7. **BLOCKING** | 11.95–16.28 | `shot-S07.jpg`, ... | what"
export function parseSol(text) {
  const items = [];
  for (const raw of text.split("\n")) {
    let m = raw.match(/^\s*(\d+)\.\s+\**([A-Z]+)\**\s*\|\s*([^|]+)\|\s*([^|]+)\|\s*(.*)$/);
    // Codex also answers "7. S03–S04 | 7.03–8.08 s | what | BLOCKING" (Jersey Devil r1): same fields, shots first, level last
    const c = !m && raw.match(/^\s*(\d+)\.\s+(S\d+(?:\s*[–-]\s*S\d+)?(?:\s*\/\s*S?\d+)*)\s*\|\s*([^|]+)\|\s*(.*)\|\s*\**(BLOCKING|VISIBLE|MINOR)\**\s*$/);
    if (c) {
      const r = c[2].match(/S(\d+)\s*[–-]\s*S(\d+)/), ns = r ? Array.from({ length: +r[2] - +r[1] + 1 }, (_, k) => +r[1] + k) : [...c[2].matchAll(/S?(\d+)/g)].map((x) => +x[1]);
      m = [raw, c[1], c[5], c[3], ns.map((n) => `shot-S${String(n).padStart(2, "0")}`).join(", "), c[4]];
    }
    if (!m) continue;
    const spans = [...m[3].matchAll(/(\d+(?:\.\d+)?)\s*[–-]\s*(\d+(?:\.\d+)?)/g)].map((x) => [num(x[1]), num(x[2])]);
    const shots = [...m[4].matchAll(/shot-S(\d+)/g)].map((x) => +x[1]);
    items.push({ n: +m[1], level: m[2], spans, shots, text: m[5].trim() });
  }
  return items;
}

const base = (o) => String(o).replace(/#\d+$/, "").replace(/\.[LR]$/, "");
const ownerHit = (rule, owner) => rule.owner === "*" || owner === rule.owner || owner.startsWith(rule.owner.replace(/#.*$/, "") + "#") ||
  base(owner) === rule.owner;

export function triageRows(rows, rules = [], sol = [], gap = 0.25) {
  const decided = [], open = [];
  for (const r of rows) {
    const hit = rules.find((x) => x.verdict === "intended" && x.shot.test(r.id) && x.kind.test(r.kind) && ownerHit(x, r.owner));
    if (r.intendedNote || hit) decided.push(r); else open.push(r);
  }
  // merge: same shot + kind + person, times touching
  const items = [];
  for (const r of open.sort((a, b) => a.shot - b.shot || a.kind.localeCompare(b.kind) || a.t0 - b.t0)) {
    const last = items.find((it) => it.shot === r.shot && it.kind === r.kind && base(it.owner) === base(r.owner) && r.t0 <= it.t1 + gap);
    if (last) { last.t1 = Math.max(last.t1, r.t1); last.lines.push(r.text); last.level = last.level === "FAIL" || r.level === "FAIL" ? "FAIL" : "WARN"; }
    else items.push({ ...r, lines: [r.text] });
  }
  // near a Sol item: same shot, overlapping time
  for (const it of items) {
    const s = sol.find((x) => x.shots.includes(it.shot) && x.spans.some(([a, b]) => it.t0 <= b + gap && it.t1 >= a - gap));
    if (s) it.sol = s.n;
  }
  return { decided, items, merged: open.length - items.length };
}

// shot number -> slice file, from the `shot: n` entries in the board folder's slice files
export function sliceMap(dir) {
  const map = {};
  for (const f of readdirSync(dir).filter((f) => /\.mjs$/.test(f) && f !== "board.mjs")) {
    const src = readFileSync(join(dir, f), "utf8");
    if (!/export\s+const\s+shots\b/.test(src)) continue;
    for (const m of src.matchAll(/\bshot:\s*(\d+)/g)) map[+m[1]] ??= basename(f, ".mjs");
  }
  return map;
}

export function render(slice, items, sol) {
  const mine = sol.filter((s) => s.shots.some((n) => items.shotsOf.has(n)));
  const out = [`# ${slice}: fix items (triage.mjs; already-decided lines left out, repeats merged)`, ""];
  if (mine.length) {
    out.push("## Sol items (BLOCKING first)");
    for (const s of mine.sort((a, b) => (b.level === "BLOCKING") - (a.level === "BLOCKING") || a.n - b.n))
      out.push(`- Sol ${s.n} ${s.level} | ${s.spans.map((x) => x.join("-")).join(", ")} | S${s.shots.join(", S")} | ${s.text}`);
    out.push("");
  }
  if (items.list.length) {
    out.push("## Check items (fix each, or add an intended line with its why to the board's limb-warns file)");
    for (const i of items.list.sort((a, b) => a.shot - b.shot || a.t0 - b.t0))
      out.push(`- ${i.level} ${i.kind} S${String(i.shot).padStart(2, "0")} ${i.owner || "-"} ${i.t0}-${i.t1} s${i.sol ? ` (near Sol ${i.sol})` : ""}: ` +
        `${i.lines[0].replace(/^\S+\s*s?\s+(FAIL|WARN)\s+\S+\s+/, "")}${i.lines.length > 1 ? ` (+${i.lines.length - 1} more of the same)` : ""}`);
  }
  return out.join("\n") + "\n";
}

async function main() {
  const a = process.argv.slice(2), opt = (k) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
  const board = a.find((x) => x.endsWith(".mjs"));
  const pre = opt("--precheck");
  if (!board || !pre) { console.log("usage: node tools/svg2d/triage.mjs <board.mjs> --precheck <PRECHECK.md> [--sol <answer.md>] [--warns <file>] [--out <dir>]"); process.exit(2); }
  const dir = dirname(resolve(board));
  const wf = opt("--warns") || warnsPath(board);
  const { rules, bad } = existsSync(wf) ? parseWarns(readFileSync(wf, "utf8")) : { rules: [], bad: [] };
  if (bad.length) console.log(`warns file: ${bad.length} unreadable line(s), ignored:\n  ${bad.join("\n  ")}`);
  const sol = opt("--sol") && existsSync(opt("--sol")) ? parseSol(readFileSync(opt("--sol"), "utf8")) : [];
  const rows = parsePrecheck(readFileSync(pre, "utf8"));
  // a line with no shot (motioncheck CUT_POP "cut@<t>"): the shot that holds its time, from the board's timing.json
  const tj = join(dir, "timing.json"), shots = existsSync(tj) ? (JSON.parse(readFileSync(tj, "utf8")).shots || []) : [];
  for (const r of rows.filter((r) => !r.shot)) {
    const at = num((r.text.match(/cut@(\d+(?:\.\d+)?)/) || [])[1] ?? r.t1);
    const s = shots.find((x) => at >= x.t0 - 1e-6 && at < x.t1 - 1e-6);
    if (s) { r.shot = s.shot; r.id = `S${String(s.shot).padStart(2, "0")}`; }
  }
  const { decided, items, merged } = triageRows(rows, rules, sol);
  const map = sliceMap(dir), out = opt("--out") || join(dir, "fix-items");
  mkdirSync(out, { recursive: true });
  const by = {};
  for (const it of items) (by[map[it.shot] || "unassigned"] ??= []).push(it);
  for (const s of sol) for (const n of s.shots) by[map[n] || "unassigned"] ??= [];
  console.log(`triage: ${rows.length} check lines -> ${decided.length} already decided, ${merged} merged repeats, ` +
    `${items.length} items to fix (${items.filter((i) => i.sol).length} near a Sol item); ${sol.length} Sol items`);
  for (const [slice, list] of Object.entries(by).sort()) {
    const shotsOf = new Set(Object.entries(map).filter(([, v]) => v === slice).map(([k]) => +k));
    list.forEach((i) => shotsOf.add(i.shot));
    const f = join(out, `items-${slice}.md`);
    writeFileSync(f, render(slice, { list, shotsOf }, sol));
    const solN = sol.filter((s) => s.shots.some((n) => shotsOf.has(n))).length;
    console.log(`  ${slice.padEnd(11)} ${String(solN).padStart(2)} Sol, ${String(list.length).padStart(3)} check items -> ${f}`);
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) main();
