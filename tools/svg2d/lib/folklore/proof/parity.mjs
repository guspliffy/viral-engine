// Base parity (base v2, 11 Dec 2026): a change to a shared folklore lib must not change a delivered video by accident.
// Samples draw(t) of each recipe A board every 0.5 s (1x) and hashes the svg; --save writes the baseline, default compares to it.
//   node tools/svg2d/lib/folklore/proof/parity.mjs --save      (only on a commit whose renders are the reference)
//   node tools/svg2d/lib/folklore/proof/parity.mjs [kishi ...]  (each video in its own process)  -> "<video> same N/N" or "<video> CHANGED k/N first t=..."; exit 1 on a change
// An intended change (a shared bug fix) is named in the PR with the videos it touches; never re-save to hide one.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
const ROOT = new URL("../../../../../", import.meta.url).pathname, BASE = new URL("./parity-baseline.json", import.meta.url).pathname;
const VIDEOS = { kishi: "storyboards/series/legend/kishi/board.mjs", rawhead: "storyboards/series/legend/rawhead/board.mjs",
  "hand-of-glory": "storyboards/series/legend/hand-of-glory/board.mjs", kuchisake: "storyboards/series/legend/kuchisake/board.mjs",
  "painted-skin": "storyboards/series/legend/painted-skin/board.mjs", silbon: "storyboards/series/legend/silbon/board.mjs" };   // painted-skin + silbon added by the stock give-back 11 Dec 2026 (baselines = main 10a1434 / 66639a5, the delivered renders)
const args = process.argv.slice(2), save = args.includes("--save"), pick = args.filter((a) => !a.startsWith("--"));
process.chdir(ROOT);
// One process per video (give-back 11 Dec 2026): boards share module state (stock id counters, caches), so a board drawn after another in the
// same process can hash differently from its own render (each render is its own process). Several videos -> one child each.
if (pick.length !== 1) {
  const { spawnSync } = await import("node:child_process"), self = new URL(import.meta.url).pathname;
  let bad2 = 0;
  for (const v of Object.keys(VIDEOS)) {
    if (pick.length && !pick.includes(v)) continue;
    const r = spawnSync(process.execPath, [self, v, ...(save ? ["--save"] : [])], { stdio: "inherit" });
    if (r.status) bad2++;
  }
  process.exit(bad2 ? 1 : 0);
}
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
