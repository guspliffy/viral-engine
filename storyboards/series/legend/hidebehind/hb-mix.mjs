// The sound mix for hb-draft1: voices (times from yo.mjs) + yo-* beds + sfx.
//   node storyboards/series/legend/hidebehind/hb-mix.mjs out/legend-hide/mix.wav
// music: library orchestral beds (no synth), sfx: library sounds. Picks for rough draft 1; Jonny judges by ear.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE, WDt as w, WEt as we } from "./hb.mjs";
const OUT = "out/legend-hide", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => JSON.parse(readFileSync(`assets/${d}/ai/manifest.json`, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("music"), SFX = man("sfx"), missing = [];
const find = (arr, dir, id, k = 0) => { const m = arr.find((s) => s.id === id); if (!m || !m.files.length) { if (!missing.includes(id)) missing.push(id); return null; } return `assets/${dir}/ai/${m.files[k % m.files.length]}`; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25, extra = "") => { if (t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},${extra}`); };
const at = (id) => LINE[id].at, en = (id) => LINE[id].end;
const S = (id) => TIMELINE.find((s) => s.id === id);
for (const ln of Object.values(LINE)) {
  const g = ln.who === "G" ? 1.1 : 1.0, fl = `${OUT}/vo/${ln.id}.wav`;
  if (!ln.cuts.length) { add(fl, ln.at, g); continue; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, g, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
}
const G = 0.45;
const M = (id, a, b, g, fi, fo, extra) => loop(find(MUS, "music", id), a, b, g, fi, fo, extra);
M("cl-strings", 0, at("L05") - 0.35, G, 0.02, 0.5);                                   // tense string ostinato from 0.0
M("dr-guitar", at("L05") - 0.35, at("L06") - 0.5, G * 0.8, 0.3, 0.4);                 // earlier tonight, Grandpa by the fire (warm, fingerpicked)
M("st-dread-low", at("L06") - 0.5, at("L08") - 0.2, G, 0.2, 0.4);                     // the jug is gone, the calm climb
M("cl-swell", at("L08") - 0.2, at("L10") - 0.15, G, 0.2, 0.2);                        // breath -> two heads
M("cl-hard", at("L09") + 0.6, at("L09") + 2.6, G * 1.1, 0.01, 0.6);                   // hit on "two heads"
M("wl-chase", at("L10") - 0.15, at("L11") + 1.3, G, 0.02, 0.4);                       // he runs for the jug
M("wl-relief", at("L12") - 0.4, S("15").at + 0.8, G * 0.8, 0.2, 0.8);                 // "Safe."
M("cl-high", S("15").at + 0.2, at("L14") + 0.1, G * 0.9, 0.5, 0.3);                   // the mirror, empty hall
M("wl-note", S("16").at + 1.1, DUR - 0.05, G * 1.05, 0.02, 0.05);                     // the eye: one low note, then the cut
// ---- sfx
const one = (id, t, g = 0.8, len = 3, k = 0) => add(find(SFX, "sfx", id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - 0.3)}:d=0.3,`);
const lp = (id, a, b, g, fi = 0.4, fo = 0.4) => loop(find(SFX, "sfx", id, 0), a, b, g, fi, fo);
lp("winter-wind", 0, at("L05") - 0.3, 0.12, 0.05, 0.5);
one("dr-keyhole-click", 1.12, 0.9, 0.6);                                               // the light switch
one("heavy-stair", S("2").at + 0.2, 0.55, 1.2); one("heavy-stair", S("2").at + 1.1, 0.45, 1.2, 1);
one("dr-cloth-rasp", S("3").at + 0.4, 0.4, 1.2);
one("slowmo-air", S("4").at, 0.7, 0.8);                                                // the spin
one("wl-knock", S("5").at + 1.05, 0.35, 0.4);                                          // the fingertip tap on the step
lp("winter-wind", S("6").at, S("7").at, 0.3, 0.3, 0.3);
lp("campfire-crackle", S("7").at, S("8").at - 0.1, 0.45, 0.2, 0.3);
one("heavy-stair", S("9").at + 0.4, 0.6, 1.2, 2); one("heavy-stair", S("9").at + 1.5, 0.5, 1.2, 3);
one("wl-breath", S("10").at + 0.3, 0.9, 2.2); one("heartbeat", S("11").at, 0.5, 2.5);
one("wood-door-creak", S("12").at + 0.1, 0.6, 1.2); lp("snore", S("12").at, S("13").at, 0.4, 0.1, 0.2);
one("step-wood", S("12").at + 0.2, 0.5, 0.4); one("step-wood", S("12").at + 0.55, 0.5, 0.4, 1);
one("sip", S("12b").at + 0.3, 0.8, 0.5);                                               // the cork
one("dr-hair-hiss", at("L11") + 0.1, 0.9, 1.6);
one("step-wood", S("14").at + 0.3, 0.35, 0.4, 2); one("step-wood", S("14").at + 1.0, 0.35, 0.4, 3);
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
