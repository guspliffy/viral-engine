// Which voice takes did the runners not hand over? -> the work list for one more try (job "again" in .github/workflows/voices.yml).
//   node tools/svg2d/voices-missing.mjs <takes dir> <id> <id> ...     prints [{ "i": "again-00", "ids": "L115 L302" }, ...] or []
// A take counts only with its .wav AND its .words.json. At most 12 runners; three takes each, more only when there are over 36.
import { existsSync, statSync } from "node:fs";
import { pathToFileURL } from "node:url";
export function missing(dir, ids) { const ok = (f) => existsSync(f) && statSync(f).size > 0; return ids.filter((id) => !(ok(`${dir}/${id}.wav`) && ok(`${dir}/${id}.words.json`))); }
export function shards(ids, per = 3, most = 12) { const n = Math.min(most, Math.ceil(ids.length / per)), B = Array.from({ length: n }, () => []); ids.forEach((id, i) => B[i % n].push(id)); return B.map((b, i) => ({ i: `again-${String(i).padStart(2, "0")}`, ids: b.join(" ") })); }
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const [dir, ...ids] = process.argv.slice(2); if (!dir || !ids.length) { console.error("usage: node tools/svg2d/voices-missing.mjs <takes dir> <id> ..."); process.exit(2); } console.log(JSON.stringify(shards(missing(dir, ids)))); }
