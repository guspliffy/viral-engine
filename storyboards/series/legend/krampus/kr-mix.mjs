// The sound mix for kr-draft1: voices (times from kr.mjs) + score pieces kr-m01..m13 (when rendered) + library sfx, as the SHOT-SPEC music + sfx plan.
//   node storyboards/series/legend/krampus/kr-mix.mjs [out/legend-krampus/mix.wav]
// Score at 0.45 under speech, 0.7 in gaps; voices 1.0; master loudnorm I=-14 TP=-1.5; the full-silence windows are muted after the loudnorm.
// PENDING = library sounds nobody has judged by ear yet (one switch). Missing music / sfx ids are listed at the end, never an error.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, ORDER } from "./kr.mjs";
const OUT = "out/legend-krampus", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => JSON.parse(readFileSync(`assets/${d}/ai/manifest.json`, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("music"), SFX = man("sfx"), missing = [];
const find = (arr, dir, id, k = 0) => { const m = arr.find((s) => s.id === id); if (!m || !m.files.length) { if (!missing.includes(id)) missing.push(id); return null; } return `assets/${dir}/ai/${m.files[k % m.files.length]}`; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25, extra = "") => { if (t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},${extra}`); };
// ---- voices
for (const ln of Object.values(LINE)) {
  const fl = `${OUT}/vo/${ln.id}.wav`;
  if (!ln.cuts.length) { add(fl, ln.at, 1.0); continue; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, 1.0, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
}
// the echo in 35b: L31's "freeze." (its own word times) replayed at 89.50, gain 0.5, aecho
{ const w = LINE.L31.words.find((q) => /^freeze/i.test(q[0])); if (w) add(`${OUT}/vo/L31.wav`, 89.50, 0.5, `atrim=${w[1].toFixed(3)}:${(w[2] + 0.05).toFixed(3)},asetpts=PTS-STARTPTS,aecho=0.8:0.7:180:0.5,`); }
// ---- score: each piece plays from 0 on its 1x window; gain 0.45 under speech, 0.7 in gaps (expression from the line times)
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
const M = (id, a, b, fi = 0.02, fo = 0.3) => { const sp = speech(a, b), g = sp.length ? `volume='if(gt(${sp.join("+")},0),0.45,0.7)':eval=frame,` : "volume=0.7,"; add(find(MUS, "music", id), a, 1, `atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${g}`); };
M("kr-m01", 0, 10.97); M("kr-m02", 10.97, 23.58); M("kr-m03", 23.58, 24.84); M("kr-m04", 24.84, 36.35); M("kr-m05", 36.35, 40.47, 0.02, 0.2);
M("kr-m06", 45.36, 47.70); M("kr-m07", 47.70, 65.14, 0.02, 0.1); M("kr-m08", 70.48, 75.33, 0.02, 0.01); M("kr-m09", 79.45, 84.36); M("kr-m10", 84.36, 95.06, 0.02, 0.05);
M("kr-m11", 95.36, 98.70); M("kr-m12", 98.70, 101.72); M("kr-m13", 101.72, 107.54, 0.02, 0.05);
// ---- sfx (library ids, SHOT-SPEC SFX table)
const PENDING = true;   // kr-* takes approved by Jonny 3 Dec ("i like all the sounds"): set false to drop them all
const one = (id, t, g = 0.8, len = 3, k = 0) => add(find(SFX, "sfx", id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - 0.3)}:d=0.3,`);
const lp = (id, a, b, g, fi = 0.3, fo = 0.3) => loop(find(SFX, "sfx", id, 0), a, b, g, fi, fo);
if (PENDING) {
  one("kr-iron-bell", 0.05, 0.8); one("kr-iron-bell", 3.45, 0.4); one("kr-iron-bell", 23.70, 0.3); one("kr-iron-bell", 36.40, 0.6); one("kr-iron-bell", 98.80, 0.3);
  one("kr-chain-wood", 0.40, 0.7, 1.5); [4.40, 4.85, 5.30, 5.75].forEach((t, i) => one("kr-chain-wood", t, 0.5, 0.6, i)); one("kr-chain-snap", 107.54, 0.8, 1.5); lp("kr-chain-snow", 108.0, 111.8, 0.35, 0.3, 0.4);
  one("kr-hoof-stairs", 6.47, 0.8, 1); one("kr-hoof-stairs", 8.20, 0.5, 1); one("kr-hoof-stairs", 8.75, 0.5, 1); one("kr-hoof-stairs", 80.86, 0.6, 1);
  lp("yo-frost", 6.70, 8.00, 0.4, 0.2, 0.2); one("kr-breath-wet", 7.75, 0.5, 1.6); one("kr-breath-wet", 52.75, 0.6, 1.4); one("kr-breath-wet", 54.10, 0.6, 1.4);
  lp("kr-cowbells", 10.97, 12.60, 0.8, 0.02, 0.3); { const a = find(SFX, "sfx", "kr-cowbells"); if (a) { ins.push("-i", a); const k = ins.length / 2 - 1; f.push(`[${k}:a]aloop=loop=-1:size=2e9,atrim=0:2.57,afade=t=out:st=0:d=2.57,volume=0.5,adelay=33780:all=1[a${k}]`); } }
  one("kr-door-burst", 10.97, 0.8, 2.0); one("kr-roar", 10.97, 0.4, 0.8); one("kr-chain-snap", 20.03, 0.8, 1.2, 1); one("kr-chain-snap", 75.33, 1.0, 1.2, 2); one("kr-chain-snap", 80.86, 0.9, 1.2, 3);
  one("wood-door-creak", 50.70, 0.6, 2.0); one("wood-door-creak", 62.08, 0.7, 2.0); one("wood-door-creak", 95.40, 0.5, 2.0);
  one("sniff", 56.10, 0.5, 0.7); one("sniff", 56.80, 0.5, 0.7, 1); one("kr-growl", 77.70, 0.5, 1.4); one("kr-growl", 89.70, 0.5, 1.4); one("kr-roar", 71.93, 0.9, 1.6, 1);
  lp("kr-wind-door", 82.78, 95.06, 0.25, 0.5, 0.3); lp("kr-wind-door", 98.70, 101.72, 0.2, 0.3, 0.3); one("kr-church-bell", 95.50, 0.4, 3);
  for (let i = 0; i < 6; i++) { const t = 101.8 + i * (5.6 / 5), g = 0.2 + i * 0.08; one(i % 2 ? "kr-chain-snow" : "kr-iron-bell", t, g, 1.2, i); }
  one("kr-chain-snap", 94.66, 0.6, 1.0, 4);
}
const k = ins.length / 2;
// full silence: the whole mix muted (40.47-42.57 shot 16, 95.06-95.36, 112.14-end); applied after the loudnorm
const mute = [[40.47, 42.57], [95.06, 95.36], [112.14, 999]].map(([a, b]) => `volume=enable='between(t,${a},${b})':volume=0`).join(",");
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5,${mute}[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
