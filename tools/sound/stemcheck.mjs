#!/usr/bin/env node
// Is every sound of a mix really there? Reads a clip's mix script and its stems after a run; ~5 s.
//   node tools/sound/stemcheck.mjs <clip>/xx-mix.mjs [stem folder, e.g. out/legend-xx/mix]
// Why (Eglė, 31 Dec 2026): a mix script copied from the film before still named a cue of THAT film (`Q.bang24`). undefined -> NaN in a volume
// formula -> ffmpeg made the whole "bed" stem silent: no sea and no wind in a film that plays on a beach. No check, no look and no level table showed it.
// Without a stem folder it takes the "out/..." folders the script itself names. Found none: FAIL, never PASS (The Waterman, 1 Jan 2027: run as the
// card writes it, without the folder, it said "0 stems, PASS" and had looked at no sound at all).
// FAIL: 1. a cue `Q.name` that timing.json does not have; 2. a "Lnn" line it does not have; 3. a stem with inputs whose peak stays under -60 dB.
import { readFileSync, existsSync, readdirSync, statSync } from "node:fs";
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
/** "out/..." folders a mix script names, in its order: the places its stems can lie */
export function folders(script) { return [...new Set([...script.replace(/^\s*\/\/.*$/gm, "").matchAll(/["`](out\/[\w./-]+)["`]/g)].map((m) => m[1].replace(/\/$/, "")))]; }
/** stems that have inputs (their filter graph <name>.txt has at least one) and are silent; `peak(file)` in dB */
export function silent(stems, peak) { return stems.filter((s) => s.inputs > 0).map((s) => ({ ...s, peak: peak(s.file) })).filter((s) => !(s.peak > -60)); }

const stemsIn = (dir) => (existsSync(dir) && statSync(dir).isDirectory() ? readdirSync(dir) : []).filter((f) => f.endsWith(".txt") && existsSync(join(dir, f.replace(/txt$/, "wav")))).map((f) => ({ name: f.slice(0, -4), file: join(dir, f.replace(/txt$/, "wav")), inputs: new Set(readFileSync(join(dir, f), "utf8").match(/\[\d+:a\]/g) ?? []).size }));
const peakOf = (f) => parseFloat(spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", f, "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr.match(/max_volume: (-?[\d.]+|-inf)/)?.[1] ?? "-91");

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [mix, dir] = process.argv.slice(2);
  if (!mix) { console.error("usage: stemcheck.mjs <clip>/xx-mix.mjs [stem folder]"); process.exit(2); }
  const T = join(dirname(mix), "timing.json"); if (!existsSync(T)) { console.error(`stemcheck: no ${T}`); process.exit(2); }
  const m = missing(readFileSync(mix, "utf8"), JSON.parse(readFileSync(T, "utf8"))); let bad = 0;
  for (const n of m.cues) { bad++; console.log(`FAIL cue ${n} is used in ${mix}, timing.json has none (undefined turns a volume formula into silence)`); }
  for (const n of m.lines) { bad++; console.log(`FAIL line ${n} is used in ${mix}, timing.json has none`); }
  const dirs = dir ? [dir] : folders(readFileSync(mix, "utf8")), stems = dirs.flatMap(stemsIn);
  if (!stems.length) { bad++; console.log(`FAIL no stems (<name>.txt + <name>.wav) in ${dirs.join(", ") || "any folder the script names"}: no sound was looked at. Run the mix first, from the repo root, or name the stem folder`); }
  for (const s of silent(stems, peakOf)) { const warn = /solo/.test(s.name); if (!warn) bad++; console.log(`${warn ? "WARN" : "FAIL"} stem ${s.name} has ${s.inputs} sounds and is silent (peak ${s.peak} dB)`); }
  console.log(`stemcheck ${mix}: ${stems.length} stems, ${bad ? `FAIL (${bad})` : "PASS"}`); process.exit(bad ? 1 : 0);
}
