#!/usr/bin/env node
// Is every sound of a mix really there? Reads a clip's mix script and its stems after a run; ~5 s.
//   node tools/sound/stemcheck.mjs <clip>/xx-mix.mjs [stem folder, e.g. out/legend-xx/mix]
// Why (Eglė, 31 Dec 2026): a mix script copied from the film before still named a cue of THAT film (`Q.bang24`). undefined -> NaN in a volume
// formula -> ffmpeg made the whole "bed" stem silent: no sea and no wind in a film that plays on a beach. No check, no look and no level table showed it.
// FAIL: 1. a cue `Q.name` that timing.json does not have; 2. a "Lnn" line it does not have; 3. a stem with inputs whose peak stays under -60 dB.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

/** names the script uses and the timing does not have */
export function missing(script, timing) {
  const x = script.replace(/^\s*\/\/.*$/gm, ""), q = x.match(/\b(\w+)\s*=\s*(?:TJ?|TIMING)\.cues\b/)?.[1] ?? "Q", uniq = (a) => [...new Set(a)];
  return {
    cues: timing.cues ? uniq([...x.matchAll(new RegExp(`\\b${q}\\.([a-zA-Z_]\\w*)`, "g"))].map((m) => m[1])).filter((n) => !(n in timing.cues)) : [],
    lines: timing.lines && !Array.isArray(timing.lines) ? uniq([...x.matchAll(/"(L\d\d[a-z]?)"/g)].map((m) => m[1])).filter((n) => !(n in timing.lines)) : [],
  };
}
/** stems that have inputs (their filter graph <name>.txt has at least one) and are silent; `peak(file)` in dB */
export function silent(stems, peak) { return stems.filter((s) => s.inputs > 0).map((s) => ({ ...s, peak: peak(s.file) })).filter((s) => !(s.peak > -60)); }

const peakOf = (f) => parseFloat(spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", f, "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr.match(/max_volume: (-?[\d.]+|-inf)/)?.[1] ?? "-91");

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [mix, dir] = process.argv.slice(2);
  if (!mix) { console.error("usage: stemcheck.mjs <clip>/xx-mix.mjs [stem folder]"); process.exit(2); }
  const T = join(dirname(mix), "timing.json"); if (!existsSync(T)) { console.error(`stemcheck: no ${T}`); process.exit(2); }
  const m = missing(readFileSync(mix, "utf8"), JSON.parse(readFileSync(T, "utf8"))); let bad = 0;
  for (const n of m.cues) { bad++; console.log(`FAIL cue ${n} is used in ${mix}, timing.json has none (undefined turns a volume formula into silence)`); }
  for (const n of m.lines) { bad++; console.log(`FAIL line ${n} is used in ${mix}, timing.json has none`); }
  let looked = 0;
  if (dir) {
    const stems = readdirSync(dir).filter((f) => f.endsWith(".txt") && existsSync(join(dir, f.replace(/txt$/, "wav")))).map((f) => ({ name: f.slice(0, -4), file: join(dir, f.replace(/txt$/, "wav")), inputs: new Set(readFileSync(join(dir, f), "utf8").match(/\[\d+:a\]/g) ?? []).size }));
    looked = stems.length; if (!looked) { bad++; console.log(`FAIL no stems (<name>.txt + <name>.wav) in ${dir}`); }
    for (const s of silent(stems, peakOf)) { bad++; console.log(`${/solo/.test(s.name) ? "WARN" : "FAIL"} stem ${s.name} has ${s.inputs} sounds and is silent (peak ${s.peak} dB)`); if (/solo/.test(s.name)) bad--; }
  }
  console.log(`stemcheck ${mix}: ${looked} stems, ${bad ? `FAIL (${bad})` : "PASS"}`); process.exit(bad ? 1 : 0);
}
