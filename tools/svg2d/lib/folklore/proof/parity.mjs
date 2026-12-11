// Base parity (base v2, 11 Dec 2026): a change to a shared folklore lib must not change a delivered video by accident.
// Samples draw(t) of each recipe A board every 0.5 s (1x) and hashes the svg; --save writes the baseline, default compares to it.
//   node tools/svg2d/lib/folklore/proof/parity.mjs --save      (only on a commit whose renders are the reference)
//   node tools/svg2d/lib/folklore/proof/parity.mjs [kishi ...]  -> "<video> same N/N" or "<video> CHANGED k/N first t=..."; exit 1 on a change
// An intended change (a shared bug fix) is named in the PR with the videos it touches; never re-save to hide one.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
const ROOT = new URL("../../../../../", import.meta.url).pathname, BASE = new URL("./parity-baseline.json", import.meta.url).pathname;
const VIDEOS = { kishi: "storyboards/series/legend/kishi/board.mjs", rawhead: "storyboards/series/legend/rawhead/board.mjs",
  "hand-of-glory": "storyboards/series/legend/hand-of-glory/board.mjs", kuchisake: "storyboards/series/legend/kuchisake/board.mjs",
  "painted-skin": "storyboards/series/legend/painted-skin/board.mjs" };   // added by the stock give-back 11 Dec 2026 (baseline = main 10a1434, the delivered render)
const args = process.argv.slice(2), save = args.includes("--save"), pick = args.filter((a) => !a.startsWith("--"));
process.chdir(ROOT);
const base = existsSync(BASE) ? JSON.parse(readFileSync(BASE, "utf8")) : {};
let bad = 0;
for (const [v, rel] of Object.entries(VIDEOS)) {
  if (pick.length && !pick.includes(v)) continue;
  const B = await import(pathToFileURL(ROOT + rel).href), hs = [];
  for (let i = 0; i * 0.5 < B.DUR; i++) hs.push(createHash("md5").update(B.draw(i * 0.5)).digest("hex").slice(0, 12));
  if (save) { base[v] = hs; console.log(`${v} saved ${hs.length}`); continue; }
  const ref = base[v] ?? [], diff = hs.map((h, i) => (h !== ref[i] ? i : -1)).filter((i) => i >= 0);
  if (diff.length) bad++;
  console.log(diff.length ? `${v} CHANGED ${diff.length}/${hs.length} first t=${(diff[0] * 0.5).toFixed(1)}` : `${v} same ${hs.length}/${hs.length}`);
}
if (save) writeFileSync(BASE, JSON.stringify(base));
process.exit(bad ? 1 : 0);
