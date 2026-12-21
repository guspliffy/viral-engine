// The sound mix for au-draft1: voices (times from au.mjs) + library beds + sfx.
//   node storyboards/series/legend/aufhocker/au-mix.mjs out/legend-auf/mix.wav
// music: library orchestral beds (no synth), sfx: library sounds. Picks for rough draft 1; Jonny judges by ear.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE, WDt as w, WEt as we } from "./au.mjs";
const OUT = "out/legend-auf", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => JSON.parse(readFileSync(`assets/${d}/ai/manifest.json`, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("music"), SFX = man("sfx"), missing = [];
const find = (arr, dir, id, k = 0) => { const m = arr.find((s) => s.id === id); if (!m || !m.files.length) { if (!missing.includes(id)) missing.push(id); return null; } return `assets/${dir}/ai/${m.files[k % m.files.length]}`; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25, extra = "") => { if (t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},${extra}`); };
const at = (id) => LINE[id].at, en = (id) => LINE[id].end;
const S = (id) => TIMELINE.find((s) => s.id === id);
for (const ln of Object.values(LINE)) {
  const g = ln.who === "O" ? 1.05 : 1.0, fl = `${OUT}/vo/${ln.id}.wav`;
  if (!ln.cuts.length) { add(fl, ln.at, g); continue; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, g, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
}
const G = 0.45;
const M = (id, a, b, g, fi, fo, extra) => loop(find(MUS, "music", id), a, b, g, fi, fo, extra);
M("cl-strings", 0, at("L08") - 0.5, G, 0.02, 0.5);                                   // tense strings from 0.0: the lane, the weight
M("wl-warm", at("L08") - 0.5, at("L11") - 0.8, G * 0.75, 0.4, 0.6);                    // earlier tonight: Oma at her door (warm)
M("wl-creep", at("L11") - 0.8, at("L15") - 0.2, G * 0.7, 0.6, 0.3);                    // calm: the bus leaves, the little dog (unease underneath)
M("st-build-fast", at("L15") - 0.2, at("L17") - 0.3, G, 0.05, 0.3);                   // it grows, it jumps
M("cl-hard", at("L16") - 0.1, at("L16") + 1.8, G * 1.1, 0.01, 0.5);                   // hit on "jumped"
M("st-dread-low", at("L17") - 0.3, at("L20") - 1.4, G, 0.2, 0.6);                     // 11:58, the phone call
M("cl-high", at("L20") - 1.4, at("L21") + 0.2, G * 0.6, 0.6, 0.2);                    // calm: the bridge
M("wl-sting", at("L21") - 0.05, at("L21") + 2.5, G * 1.1, 0.01, 0.6);                 // the reflection
M("st-build-pulse", at("L22") - 0.3, at("L24") - 0.8, G, 0.2, 0.1);                   // five lamps, the fall
M("wl-relief", at("L25") - 0.5, at("L26") - 0.6, G * 0.8, 0.3, 0.6);                  // Safe.
M("wl-dark", at("L26") - 0.6, DUR - 1.4, G * 0.9, 0.4, 0.3);                          // the hooks
M("wl-note", at("L28") - 0.2, DUR - 0.05, G * 1.05, 0.02, 0.05);                     // the last line, one low note, cut
// ---- sfx
const one = (id, t, g = 0.8, len = 3, k = 0) => add(find(SFX, "sfx", id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - 0.3)}:d=0.3,`);
const lp = (id, a, b, g, fi = 0.4, fo = 0.4) => loop(find(SFX, "sfx", id, 0), a, b, g, fi, fo);
lp("winter-wind", 0, S("7").at, 0.12, 0.05, 0.4);
for (let tt = 0.35; tt < S("4").at; tt += 0.85) one("step-grass", tt, 0.35, 0.5, Math.round(tt * 3));   // heavy steps in snow
one("low-breath", S("1").at + 0.2, 0.5, 1.5);
one("dr-cloth-rasp", S("5").at + 0.2, 0.5, 1.0); one("mortar-thud", S("5").at + 1.05, 0.35, 0.8);      // straps, the pack lands in snow
one("dr-breath", S("6").at + 0.1, 0.6, 1.4);
lp("winter-wind", S("9").at, S("21").at, 0.14, 0.4, 0.4);
one("bus-brake", S("9").at, 0.35, 1.5); one("bus-bus", S("9").at + 0.4, 0.3, 2.2);
one("dog-bark", S("10").at + 0.6, 0.25, 0.6); one("dog-bark", S("11").at + 2.6, 0.2, 0.6, 1);
one("wolf-snarl", S("12").at + 0.3, 0.4, 1.4); one("bear-growl", S("13").at + 0.1, 0.5, 1.3);
one("clock-tick", S("14").at, 0.55, 1.7);
one("heartbeat", S("15").at, 0.35, 4.0);
lp("water-leak-hiss", S("16").at, S("18").at, 0.08, 0.6, 0.4);                         // the brook
for (let tt = S("18").at + 0.3; tt < S("19").at; tt += 1.0) one("step-grass", tt, 0.45, 0.5, Math.round(tt * 3));
one("mortar-thud", S("19").at + 0.25, 0.4, 0.6); one("low-breath", S("19").at + 0.6, 0.5, 1.6);
one("chapel-bell", at("L24") - 0.7, 0.9, 3.5); one("witch-shriek", at("L24") - 0.55, 0.55, 1.6);
one("wl-snowrun", S("21").at - 0.3, 0.5, 1.2); one("door-slam", at("L25") - 0.15, 0.6, 1.0);
lp("clock-tick", S("22").at, S("24").at, 0.12, 0.4, 0.3);                               // the hall clock
one("drip", S("23").at + 0.4, 0.4, 0.8); one("drip", S("23b").at + 1.2, 0.4, 0.8, 1);
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
