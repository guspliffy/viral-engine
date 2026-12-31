// The sound mix for sm-draft1: voices (times from sm.mjs) + Sol's cue sheet (sol-music/answer.md) + sfx.
//   node storyboards/series/legend/sandman/sm-mix.mjs out/legend-sandman/mix.wav
// music: assets/music/ai (sm-*), sfx: assets/sfx/ai (new sandman sounds + step-wood, wood-door-creak, owl-hoot, golem-attic-thud, birds-peck).
// HARD DROPOUTS: before "takes", first sack bulge through L18, 0.5 s before "Until", thumb-on-lid through L21+L22, 0.5 s before L26.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, WDt as w, WEt as we } from "./sm.mjs";
const OUT = "out/legend-sandman", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => JSON.parse(readFileSync(`assets/${d}/ai/manifest.json`, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("music"), SFX = man("sfx"), missing = [];
const find = (arr, dir, id, k = 0) => { const m = arr.find((s) => s.id === id); if (!m || !m.files.length) { if (!missing.includes(id)) missing.push(id); return null; } return `assets/${dir}/ai/${m.files[k % m.files.length]}`; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25) => { if (t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},`); };
const at = (id) => LINE[id].at, en = (id) => LINE[id].end;
for (const ln of Object.values(LINE)) {
  const g = { K: 1.15, G: 1.0, S: 1.2, N: 1.0 }[ln.who], fl = `${OUT}/vo/${ln.id}.wav`;
  if (!ln.cuts.length) { add(fl, ln.at, g); continue; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, g, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
}
// ---- music, ~-7 dB under the voice
const M = (id, a, b, g, fi, fo) => loop(find(MUS, "music", id), a, b, g, fi, fo);
const G = 0.45;
M("sm-open", 0, w("L02", "takes") - 0.12, G, 0.02, 0.06);                         // dry Spieluhr, killed before "He takes eyes"
M("sm-lore", at("L03") - 0.05, at("L08") - 0.15, G * 0.9, 0.2, 0.4);               // celesta reveal, stairs, moon nest, bowed fifth
M("sm-oma", at("L08") - 0.05, we("L10", "hear"), G, 0.3, 0.05);                     // zither alone for Oma, cut on "Whatever you hear."
M("sm-dread", w("L12", "steps") + 0.15, w("L15", "sack") - 0.02, G, 0.3, 0.04);     // muted cellos after the first tread, out on the first bulge
M("sm-until", w("L19", "until") - 0.02, w("L20", "thumb") + 0.02, G, 0.03, 0.04);  // comes in dry, out as the thumb touches the lid
M("sm-until", at("L23") - 0.05, at("L23") + LINE.L23.len + 0.4, G * 0.8, 0.1, 0.6); // one muted cello D once he holds his eyes shut
M("sm-morning", at("L24") - 0.05, at("L26") - 0.5, G * 0.9, 0.2, 0.2);              // zither D-A on the pillow, one Spieluhr F on the dents
// ---- sfx
const one = (id, t, g = 0.8, len = 3, k = 0) => add(find(SFX, "sfx", id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - 0.3)}:d=0.3,`);
const hiss = (a, b, g, fi = 0.4, fo = 0.4) => loop(find(SFX, "sfx", "sand-hiss", 0), a, b, g, fi, fo);
hiss(0, w("L02", "takes") - 0.15, 0.4, 0.05, 0.1);
one("heavy-stair", w("L03", "sandmann") + 0.35, 0.9, 1.2);
one("wood-door-creak", w("L03", "hear") + 0.2, 0.5, 1.6);
one("step-wood", w("L03", "hear") + 0.1, 0.9, 0.5);
one("sand-throw", w("L04", "sand"), 0.8, 1.8);
one("birds-peck", w("L04", "jump"), 0.45, 0.5, 0); one("birds-peck", w("L04", "jump") + 0.35, 0.45, 0.5, 1);
one("owl-hoot", at("L05") + 0.6, 0.55, 2.2, 0); one("owl-hoot", at("L05") + 2.8, 0.45, 2.2, 1);
hiss(at("L07") + 0.2, en("L07") - 1.0, 0.5, 0.3, 0.4);
loop(find(SFX, "sfx", "winter-wind", 0), at("L08") - 0.1, w("L08", "wanted"), 0.5, 0.3, 0.5);
const tick = find(SFX, "sfx", "clock-tick", 0);
loop(tick, w("L08", "wanted"), w("L11", "that") + 0.3, 0.45, 0.4, 0.6);
loop(tick, w("L11", "that") + 0.3, w("L12", "nine") - 0.1, 0.25, 0.1, 0.1);
const T0 = w("L12", "nine") - 0.1;
for (let i = 0; i < 9; i++) one("clock-strike", T0 + i * 0.6, i < 3 ? 0.9 : 0.7 - (i - 3) * 0.1, 1.5, i);
const t7 = T0 + 6.5 * 0.6;
one("heavy-stair", Math.max(t7, w("L12", "steps")), 0.9, 1.2, 1); one("step-wood", Math.max(t7, w("L12", "steps")) + 0.8, 0.7, 0.5, 1);
hiss(at("L13") - 0.1, at("L14") + 0.3, 0.7, 0.6, 0.4);
one("sack-bulge", w("L15", "sack"), 0.9, 3.5);
for (let i = 0; i < 4; i++) one("heavy-stair", at("L17") + 0.1 + i * 0.7, 0.8 - i * 0.2, 1.0, i + 2);
one("wood-door-creak", w("L17", "went"), 0.5, 1.6, 1);
one("sack-thump", w("L19", "thumped") + 0.05, 1.0, 2.0);
hiss(w("L20", "sand"), w("L20", "thumb") + 0.3, 0.3, 0.2, 0.3);
one("golem-attic-thud", at("L22") - 0.15, 0.9, 1.4);
for (let i = 0; i < 3; i++) one("birds-peck", at("L24") + 0.3 + i * 0.8, 0.4, 0.5, i);
hiss(w("L26", "stairs") - 0.1, en("L26") + 0.2, 0.2, 0.2, 0.2);
one("heavy-stair", en("L26") + 0.05, 1.0, 0.5, 0);
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
