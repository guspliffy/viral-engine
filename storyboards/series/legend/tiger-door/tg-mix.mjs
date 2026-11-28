// The sound mix for the rough draft: voices (times from tg.mjs) + Sol's cue sheet (project files tiger-door/sol-music/answer-summary.md) + sfx.
//   node storyboards/series/legend/tiger-door/tg-mix.mjs out/legend-tiger/mix.wav
// HARD SILENCES (Sol): music out on the empty basket, on the first retreating footstep, bare confession + latch, all audio out
// after the rope snap (silence over the sorghum), music out on the modern knock, hard cut to silence at the end.
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, KNOCKS } from "./tg.mjs";
const OUT = "out/legend-tiger", SND = `${OUT}/sound`, [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => JSON.parse(readFileSync(`${SND}/${d}/manifest.json`, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("music"), SFX = man("sfx"), missing = [];
const pick = (arr, dir, id, k = 0) => { const m = arr.find((s) => s.id === id); if (!m || !m.files.length) { missing.push(id); return null; } return `${SND}/${dir}/${m.files[k % m.files.length]}`; };
const raw = (id, k = 0) => { const d = `${SND}/raw/${id}`; if (!existsSync(d)) { missing.push(id); return null; } const fl = readdirSync(d).filter((x) => x.endsWith(".wav")).sort(); return `${d}/${fl[k % fl.length]}`; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25) => { if (!file || t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},`); };
const at = (id) => LINE[id].at, end = (id) => LINE[id].end, nw = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const w = (id, p, k = 0) => { let xs = LINE[id].words.filter((q) => nw(q[0]) === p); if (xs.length <= k) xs = LINE[id].words.filter((q) => nw(q[0]).startsWith(p)); return LINE[id].at + xs[k][1]; };
// voices (silences longer than 0.5 s were shortened in tg.mjs: lay the take down in pieces)
for (const ln of Object.values(LINE)) {
  const g = { K: 1.15, N: 1.0, M: 1.0, T: 1.05 }[ln.who], fl = `${OUT}/vo/${ln.id}.wav`;
  if (!ln.cuts.length) { add(fl, ln.at, g); continue; }
  let pos = 0, out = 0; const segs = [...ln.cuts, [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + out, g, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); out += (a < 1e8 ? a : 0) - pos; pos = b; }
}
// cue times
const BASKET = w("L09", "empty"), STEP = at("L18") + 0.1, SNAP = w("L26", "rotten") + 0.05, MODERN_KNOCK = KNOCKS[KNOCKS.length - 3];
const M = (file, a, b, g, fi, fo) => loop(file, a, b, g, fi, fo);
M(raw("door-dread"), 0, at("L04") - 0.15, 0.5, 0.6, 0.4);                       // held door: one quiet viola dissonance
M(pick(MUS, "music", "mother-lullaby"), at("L04") - 0.1, at("L06") - 0.1, 0.55, 0.3, 0.5);
M(pick(MUS, "music", "hills"), at("L06") - 0.05, BASKET, 0.55, 0.3, 0.04);      // KILL on the empty basket
M(pick(MUS, "music", "lamp"), at("L11") - 0.2, KNOCKS[3] - 0.1, 0.5, 0.4, 0.1);   // damped before the knock
M(raw("tiger-haegeum"), end("L12") + 0.05, STEP, 0.5, 0.2, 0.04);               // bent motif after "It's Mom"; CUT on the first footstep
M(raw("tiger-haegeum", 1), at("L20") - 0.1, at("L22") - 0.1, 0.5, 0.1, 0.15);   // answers the returning knock; choked before the confession
M(pick(MUS, "music", "escape"), at("L23") - 0.05, at("L24") - 0.05, 0.55, 0.05, 0.1);  // cleared for the plea
M(raw("sky"), w("L25", "rope") - 0.1, SNAP, 0.55, 0.4, 0.03);                    // daegeum over high strings until the snap
M(pick(MUS, "music", "apartment"), at("L27") - 0.15, MODERN_KNOCK - 0.05, 0.5, 0.3, 0.05);
// sfx
KNOCKS.forEach((t, i) => add(i >= KNOCKS.length - 3 ? pick(SFX, "sfx", "knock-modern", i) : pick(SFX, "sfx", "knock-wood-paper", i), t, i >= KNOCKS.length - 3 ? 0.9 : 1.0, "atrim=0:0.6,"));
add(pick(SFX, "sfx", "birds-dawn"), at("L04"), 0.25, `atrim=0:${(at("L06") - at("L04")).toFixed(2)},afade=t=out:st=${(at("L06") - at("L04") - 0.5).toFixed(2)}:d=0.5,`);
loop(pick(SFX, "sfx", "wind-hills"), at("L06"), at("L11") - 0.2, 0.25, 0.5, 0.5);
add(pick(SFX, "sfx", "tiger-purr-growl"), at("L07") - 0.3, 0.5, "atrim=0:2.5,afade=t=out:st=2:d=0.5,");
add(pick(SFX, "sfx", "cloth-rustle"), at("L10") + 0.4, 0.7);
add(pick(SFX, "sfx", "paper-pop"), at("L15") + 1.1, 0.9);
add(pick(SFX, "sfx", "footsteps-leave"), STEP, 0.6, "atrim=0:2.2,afade=t=out:st=1.4:d=0.8,");
add(pick(SFX, "sfx", "breath-out"), w("L18", "breathed") + 0.5, 0.8);
add(pick(SFX, "sfx", "latch-slide"), w("L22", "opened") + 0.1, 0.9);
add(pick(SFX, "sfx", "running-dirt"), at("L23") - 0.05, 0.6, `atrim=0:${(w("L23", "the", 1) - at("L23")).toFixed(2)},`);
add(pick(SFX, "sfx", "bark-scratch"), w("L23", "and") + 0.1, 0.7, "atrim=0:1.5,afade=t=out:st=1.1:d=0.4,");
add(pick(SFX, "sfx", "rope-snap"), SNAP, 1.0, "atrim=0:0.8,");
add(pick(SFX, "sfx", "mailslot-flap"), w("L30", "hand") - 0.05, 0.9, "atrim=0:1.0,");
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", k, "basket", BASKET.toFixed(2), "step", STEP.toFixed(2), "snap", SNAP.toFixed(2), missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
