// The sound mix for bm-draft1: voices (times from bm.mjs) + library orchestral beds (no hum, no drone, no synth) + sfx.
//   node storyboards/series/legend/bloody-mary/bm-mix.mjs out/legend-mary/mix.wav
// Turns: calm strings at the dare (shot 7, "earlier"), the hit on "Mia didn't wait" (shot 12), silence before the last line.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE } from "./bm.mjs";
const OUT = "out/legend-mary", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => JSON.parse(readFileSync(`assets/${d}/ai/manifest.json`, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("music"), SFX = man("sfx"), missing = [];
const find = (arr, dir, id, k = 0) => { const m = arr.find((s) => s.id === id); if (!m || !m.files.length) { if (!missing.includes(id)) missing.push(id); return null; } return `assets/${dir}/ai/${m.files[k % m.files.length]}`; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25, extra = "") => { if (t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},${extra}`); };
const at = (id) => LINE[id].at, en = (id) => LINE[id].end;
const S = (id) => TIMELINE.find((s) => s.id === id);
for (const ln of Object.values(LINE)) {
  const g = ln.who === "N" ? 1.0 : 1.08, fl = `${OUT}/vo/${ln.id}.wav`;
  if (!ln.cuts.length) { add(fl, ln.at, g); continue; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, g, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
}
const G = 0.42;
const M = (id, a, b, g, fi, fo, extra) => loop(find(MUS, "music", id), a, b, g, fi, fo, extra);
M("orchestra-suspense", 0, S("7").at - 0.3, G, 0.02, 0.6);                      // the mirror, the palm, the late reflection
M("wl-sting", 0, 2.5, G * 0.6, 0.01, 0.8);                                       // sting from 0.0 (frame 0)
M("bus-release", S("7").at - 0.3, S("11").at, G * 0.55, 0.6, 0.6);               // EARLIER: calm warm strings at the dare
M("st-night-tremolo", S("11").at - 0.1, at("L12") - 0.1, G * 0.9, 0.2, 0.1);     // the third name, the flame dips
M("wl-hit", at("L12") - 0.05, at("L12") + 2.5, G * 1.2, 0.01, 0.8);              // "Mia didn't wait": the hit
M("wl-chase", S("12b").at, S("15a").at, G, 0.05, 0.5);                           // she runs: the hall, Mom's door
M("wl-note", S("15b").at + 0.2, S("17").at, G * 1.05, 0.02, 0.6);                // mirror-Mom sits up: one low note, silence
M("st-build-pulse", S("17").at, S("20").at - 0.2, G * 0.9, 0.3, 0.4);            // cover the glass, all of it
M("wl-sting", at("L18") + 1.6, at("L18") + 4, G, 0.01, 0.6);                     // the blanket slides
M("st-dread-low", S("20").at, S("21b").at, G * 0.8, 0.4, 0.2);                  // calm on the bags (never a held drone: swells)
M("wl-sting", S("21b").at + 0.2, S("22").at, G * 0.9, 0.01, 0.3);                // the palm on the window
M("cl-rise", S("22").at, S("23").at, G, 0.2, 0.1);                               // held A: strings climb
M("st-night-tremolo", S("24").at, S("27").at - 0.3, G * 0.8, 0.5, 0.4);          // one mirror left, eyes shut
M("wl-relief", S("27").at - 0.1, S("28").at + 0.4, G * 0.8, 0.2, 0.6);           // false relief
// silence from the buzz to the end: no music under the last line
// ---- sfx
const one = (id, t, g = 0.8, len = 3, k = 0) => add(find(SFX, "sfx", id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - 0.3)}:d=0.3,`);
const lp = (id, a, b, g, fi = 0.4, fo = 0.4) => loop(find(SFX, "sfx", id, 0), a, b, g, fi, fo);
lp("torch-flame", 0, S("7").at - 0.3, 0.18, 0.05, 0.4);   // the candle
one("fingertip-catch", 0.35, 0.7, 1.0);                                                // the glass squeak as the palm slides
one("bb-breath", S("2").at + 0.1, 0.4, 1.4);                                           // Zoe's whisper through the crack
one("heartbeat", S("4").at, 0.5, 3);
one("dr-cloth-rasp", S("5").at + 0.3, 0.25, 1.2);
one("fog-air", S("6").at + 0.2, 0.45, 3);                                              // the glass fogs, the flame leans
lp("clock-tick", S("7").at, S("9").at - 0.2, 0.12, 0.3, 0.3);                         // the warm living room
one("snuff", WDw("L08", "mary", 0) + 0.15, 0.4, 0.6); one("snuff", WDw("L08", "mary", 1) + 0.15, 0.4, 0.6, 1);   // the flame dips on each name
one("snuff", S("11b").at + 0.3, 0.6, 0.8);                                             // the third dip
one("pot-bang", S("12b").at + 0.15, 0.55, 0.8);                                        // the candle hits the floor
one("door-slam", S("12b").at + 0.75, 0.6, 1.2);
one("step-carpet", S("13").at + 0.2, 0.6, 0.4); one("step-carpet", S("13").at + 0.55, 0.6, 0.4, 1); one("step-carpet", S("13").at + 0.9, 0.6, 0.4, 2);
one("wood-door-creak", S("14").at + 0.1, 0.55, 1.4);
lp("snore", S("15a").at, S("15b").at, 0.3, 0.1, 0.2);
one("wood-door-creak", S("15b").at + 0.1, 0.7, 1.6, 1);                                // the wardrobe mirror door opens by itself
one("dr-mattress-creak", S("16").at + 0.3, 0.35, 1.0);                                 // a floorboard as she backs out
one("bb-cloth", S("17b").at + 0.1, 0.7, 1.2); one("bb-cloth", S("18").at + 0.1, 0.6, 1.0, 1); one("bb-cloth", S("18b").at + 0.05, 0.6, 1.0);
one("dr-cloth-rasp", at("L18") + 1.5, 0.7, 1.4);                                       // the blanket slithers off
lp("clock-tick", S("20").at, S("21b").at, 0.16, 0.2, 0.2);
one("fingertip-catch", S("21b").at + 0.3, 0.8, 1.0, 1);                                // the palm on the window
one("canvas-rip", S("22").at - 0.1, 0.5, 0.6);                                          // the curtain yanked shut
one("iron-slam", S("23").at + 1.2, 0.5, 0.6); one("dr-hair-hiss", S("23").at + 1.6, 0.7, 1.4);   // drawer slam, a hiss
one("step-carpet", S("25").at + 0.4, 0.4, 0.4, 3); one("step-carpet", S("25").at + 1.4, 0.4, 0.4, 4); one("step-carpet", S("25").at + 2.6, 0.4, 0.4, 3); one("step-carpet", S("25b").at + 0.75, 0.45, 0.5, 4);
for (let i = 0; i < 4; i++) one("step-wood", WDw("L23b", ["one", "two", "three", "four"][i]) - 0.05, 0.45, 0.4, i);
one("dr-cloth-rasp", S("26").at + 0.6, 0.6, 1.2); one("door-slam", S("26").end - 0.25, 0.6, 1.0, 1);
one("cl-buzz", S("28").at + 0.05, 0.8, 1.4);                                            // the phone buzzes
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
function WDw(id, w, kk = 0) { const ln = LINE[id], nw = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, ""); const xs = ln.words.filter((q) => nw(q[0]).startsWith(w)); return ln.at + (xs[kk] ?? xs[0])[1]; }
