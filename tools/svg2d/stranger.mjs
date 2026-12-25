// What a viewer sees and hears, for the stranger check (docs/templates/STRANGER-CHECK.md; Jonny, 23 Dec 2026):
//   node tools/svg2d/stranger.mjs <STORY.md> <lines.json> [--until <s>] > <out file>
// --until 11: only the shots that start before second 11 (docs/templates/SECONDS-5-10.md).
// Takes only the time, the picture and the spoken words from the shot table of STORY.md (| # | t | line | PICTURE | ...),
// so the notes, plans, review changes and "viewer asks" never reach the agent that plays the viewer.
import { readFileSync } from "node:fs";

const clean = (s) => s.replace(/\*\*\[(?:I|TALK)[^\]]*\][^*]*\*\*|\[(?:I|TALK)[^\]]*\]/g, "").replace(/\*\*/g, "").replace(/\s+/g, " ").trim();
export function viewerSheet(md, d, until = Infinity) {
  const said = new Map((Array.isArray(d) ? d : d.lines).filter(Array.isArray).map(([id, who, text]) => [id, `${who === "N" ? "Narrator" : `Voice ${who}`}: "${text}"`]));
  const rows = md.split("\n").map((l) => l.split("|").map((c) => c.trim())).filter((c) => /^\d+[a-z]?$/.test(c[1] || "") && c.length > 5 && !(parseFloat(c[2]) >= until));
  const used = new Set(), out = rows.map(([, n, t, line, pic]) => {
    const ids = (line.match(/\bL\d+[a-z]?\b/g) || []).filter((id) => said.has(id)); ids.forEach((id) => used.add(id));
    return `Shot ${n} (${t} s). SEEN: ${clean(pic)}${ids.length ? ` HEARD: ${ids.map((id) => said.get(id)).join(" ")}` : ""}`;
  });
  return { text: out.join("\n"), shots: rows.length, missing: [...said.keys()].filter((id) => !used.has(id)) };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const argv = process.argv.slice(2), k = argv.indexOf("--until"), until = k < 0 ? Infinity : Number(argv.splice(k, 2)[1]);
  const [story, lines] = argv;
  if (!lines || Number.isNaN(until)) { console.error("usage: node tools/svg2d/stranger.mjs <STORY.md> <lines.json> [--until <s>] > <out file>"); process.exit(2); }
  const r = viewerSheet(readFileSync(story, "utf8"), JSON.parse(readFileSync(lines, "utf8")), until);
  if (!r.shots) { console.error("FAIL: no shot table (| # | t | line | PICTURE | ...) in " + story); process.exit(1); }
  if (r.missing.length && until === Infinity) console.error(`WARN: lines in no shot, the viewer sheet lacks them: ${r.missing.join(" ")}`);
  console.log(r.text);
}
