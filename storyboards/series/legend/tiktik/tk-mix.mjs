// The sound mix for tk-draft1: voices (times from tk.mjs) + tk-* score cues + sfx, as the SHOT-SPEC music + sfx plan.
//   node storyboards/series/legend/tiktik/tk-mix.mjs out/legend-tiktik/mix.wav
// music: the approved tk-01..tk-14 cues; sfx: approved tk-* and library sounds. PENDING = the not-yet-approved library sounds (one switch).
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE, TIKS, HIT26 } from "./tk.mjs";
const OUT = "out/legend-tiktik", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => JSON.parse(readFileSync(`assets/${d}/ai/manifest.json`, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("music"), SFX = man("sfx"), missing = [];
const find = (arr, dir, id, k = 0) => { const m = arr.find((s) => s.id === id); if (!m || !m.files.length) { if (!missing.includes(id)) missing.push(id); return null; } return `assets/${dir}/ai/${m.files[k % m.files.length]}`; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25, extra = "") => { if (t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},${extra}`); };
const at = (id) => LINE[id].at, en = (id) => LINE[id].end;
const S = (id) => TIMELINE.find((s) => s.id === id);
for (const ln of Object.values(LINE)) {
  const g = (ln.who === "S" || ln.who === "G") ? 1.1 : 1.0, fl = `${OUT}/vo/${ln.id}.wav`;
  if (!ln.cuts.length) { add(fl, ln.at, g); continue; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, g, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
}
const PENDING = true;   // library sounds Jonny has not approved by ear: set false to drop them all
const M = (id, a, b, g, fi, fo, extra) => loop(find(MUS, "music", id), a, b, g, fi, fo, extra);
const duck = (a, b, g) => `volume='if(between(t,${a},${b}),${g},1)':eval=frame,`;   // a, b in seconds from the cue start
// ---- score (SHOT-SPEC table)
M("tk-01-roof", 0, 12.90, 0.45, 0.02, 0.30, duck(8.30, 9.63, 0.35));
M("tk-02-porch", 12.90, 18.54, 0.70, 0.05, 0.25, duck(1.26, 99, 0.64));
M("tk-03-reflection", 18.34, 30.10, 0.45, 0.30, 0.40);
M("tk-04-vigil", 30.10, 38.82, 0.45, 0.20, 0.30);
M("tk-05-far-call", 38.82, 42.47, 0.55, 0.02, 0.30);
M("tk-06-breath", 42.47, 44.35, 0.60, 0.10, 0.40);
M("tk-07-closer", 44.35, 47.62, 0.45, 0.20, 0.60);
M("tk-08-claw", 50.00, 57.10, 0.50, 0.01, 0.20);
M("tk-09-bolo", 57.10, 60.63, 0.60, 0.01, 0.50);
M("tk-10-wait", 62.07, 76.92, 0.40, 0.30, 0.60, duck(12.92, 99, 0.6));
M("tk-11-face", 76.92, 83.62, 0.50, 0.05, 0.15, duck(2.20, 3.70, 0.5));
M("tk-12-waking", 83.62, 86.91, 0.50, 0.05, 0.30);
M("tk-13-morning", 86.91, 97.84, 0.45, 0.20, 0.40);
M("tk-14-ceiling", 97.84, 102.77, 0.40, 0.30, 0.60);
// ---- sfx
const one = (id, t, g = 0.8, len = 3, k = 0) => add(find(SFX, "sfx", id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - 0.3)}:d=0.3,`);
const lp = (id, a, b, g, fi = 0.4, fo = 0.4) => loop(find(SFX, "sfx", id, 0), a, b, g, fi, fo);
TIKS.forEach(([t, v], i) => one("tk-tik", t, 0.12 + 0.78 * v, 0.2, i % 4));
lp("night-insects", 32.29, 38.82, 0.18, 0.4, 0.6); lp("night-insects", 65.18, 76.92, 0.24, 0.6, 1.6);
one("drip", 12.09, 0.6, 0.5);
one("tk-thatch-tear", 50.15, 0.8, 2.0, 0); one("tk-thatch-tear", 58.80, 0.6, 1.0, 1);
one("tk-wet-slide", 52.38, 0.7, 3.0, 0); one("tk-wet-slide", 54.44, 0.5, 1.2, 1);
const hit = S("26").at + HIT26;   // FIX 3: the blade meets the wrist; swing + shriek land on that frame
one("tk-bolo-swing", hit, 0.9, 0.3);
one("tk-shriek", hit, 0.85, 1.68, 0); one("tk-shriek", 83.72, 0.85, 1.68, 1);
[[60.56, 0.8], [61.01, 0.55], [61.46, 0.35], [61.91, 0.18]].forEach(([t, g], i) => one("tk-wings", t, g, 0.62, i));
one("tk-salt", 82.48, 0.9, 2.0);
one("tk-dogs", 85.27, 0.6, 2.0);   // SOL R1 FIX 22: on the first window light (37b starts 84.97, lights from u 0.3)
one("tk-rooster", 86.95, 0.6, 2.6);
if (PENDING) {
  one("dr-breath", 2.6, 0.35, 1.6); one("dr-breath", 79.0, 0.3, 1.2);
  one("golem-attic-thud", 68.81, 0.6, 1.5);
  lp("birds-peck", 12.90, 18.34, 0.25, 0.3, 0.3);
  one("bb-breath", 59.05, 0.5, 1.5);
}
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");

