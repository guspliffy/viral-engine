// Sound mix for the Hand of Glory: voices (line times from board.mjs = timing.json) + orchestra + sfx -> out/hand-of-glory/mix.wav (1x, 89.60 s).
// Pattern = kishi-mix.mjs. Cues = the SOUND lines of SHOT-SPEC-P1/P2/P3.md (times are the spec's, 1x seconds).
//   node storyboards/series/legend/hand-of-glory/hog-mix.mjs [out/hand-of-glory/mix.wav]
// Score 0.7 in gaps, x0.64 (= 0.45) under speech; ambience ~0.06-0.1; voices 1.0; master loudnorm I=-14 TP=-1.5. Missing sounds are listed and skipped.
// Env HOG_ONLY=voices|score|sfx writes only that group (for level checks); default = all.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, ORDER } from "./board.mjs";
const OUT = "out/hand-of-glory", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2), ONLY = process.env.HOG_ONLY || "all";
const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("assets/music/ai/manifest.json"), SFX = man("assets/sfx/ai/manifest.json"), CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds, missing = [];
const find = (id, k = 0) => {
  let m = MUS.find((s) => s.id === id), base = "assets/music/ai/";
  if (!m) { m = SFX.find((s) => s.id === id); base = "assets/sfx/ai/"; }
  if (!m && CAT[id]) { m = { files: CAT[id].files }; base = "assets/sfx/"; }
  if (!m || !m.files?.length) { if (!missing.includes(id)) missing.push(id); return null; }
  return (m.base || base) + m.files[k % m.files.length];
};
const ins = [], f = [];
let grp = "voices";
const add = (file, t0, gain, extra = "") => {
  if (!file || (ONLY !== "all" && ONLY !== grp)) return;
  ins.push("-i", file); const k = ins.length / 2 - 1;
  f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`);
};
// ---- voices: score ducks under each line's words (its file tail can be silent and long); a file with a silent tail is faded out where the next line starts
const nxt = (id) => LINE[ORDER[ORDER.indexOf(id) + 1]];
const wordEnd = (l) => l.at + l.words[l.words.length - 1][2];
for (const id of ORDER) {
  const ln = LINE[id], n = nxt(id), cut = n && n.at < ln.end ? n.at - ln.at : null;   // L03, L03b, L05, L07, L20 (tails measured silent there, < -80 dBFS)
  const tail = cut ? `atrim=0:${cut.toFixed(3)},afade=t=out:st=${(cut - 0.05).toFixed(3)}:d=0.05,` : "";
  add(`${OUT}/vo/${id}.wav`, ln.at, 1.0, tail + (id === "L17" ? "lowpass=f=2600,aecho=0.8:0.5:30:0.2," : ""));   // L17: shouted through the door (muffled like Kishi L27)
}
// ---- the whisper texture (L04 file): shot 1 only 0.00-0.30 and 1.75-2.40 at -24 dB low-passed; shot 23 62.95-63.30 at -14 dB
grp = "sfx";
const wh = (t, len, g, off) => add(`${OUT}/vo/L04.wav`, t, g, `atrim=${off}:${(off + len).toFixed(2)},asetpts=PTS-STARTPTS,afade=t=in:d=0.04,afade=t=out:st=${(len - 0.06).toFixed(2)}:d=0.06,lowpass=f=1800,`);
wh(0, 0.3, 0.063, 0); wh(1.75, 0.65, 0.063, 0.4); wh(62.95, 0.35, 0.2, 1.0);
const spk = LINE && ORDER.map((id) => LINE[id]);
const speech = (a, b) => spk.filter((l) => wordEnd(l) + 0.2 > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(Math.min(l.end, wordEnd(l) + 0.2) - a + 0.05).toFixed(2)})`);
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
// ---- score bed: loop id from a to b, fade in fi / out fo, level gap (x0.64 under speech); pre = filters before the loop (atempo, lowpass)
const M = (id, a, b, gap = 0.7, fi = 0.4, fo = 0.4, take = 0, alt = null, pre = "") => {
  grp = "score";
  const sp = speech(a, b), g = sp.length ? `volume='if(gt(${sp.join("+")},0),${(gap * 0.64).toFixed(2)},${gap})':eval=frame,` : `volume=${gap},`;
  const file = find(id, take) ?? (alt ? find(alt, take) : null);
  add(file, a, 1, `${pre}aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${g}`);
};
// ---- one-shot (sting / sfx): trimmed to len with a 0.3 s (or fo) tail fade
const one = (id, t, g = 0.8, len = 3, k = 0, extra = "", fo = 0.3, sfx = true) => { grp = sfx ? "sfx" : "score"; add(find(id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},${extra}`); };
const sting = (id, t, g, len, k = 0, extra = "", fo = 0.3) => one(id, t, g, len, k, extra, fo, false);
// ---- ambience / sfx loop
const lp = (id, a, b, g, k = 0, extra = "", fi = 0.4, fo = 0.4) => { grp = "sfx"; add(find(id, k), a, g, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${extra}`); };
const seq = (id, times, g, len, k = 0, extra = "", gd = 1) => times.forEach((t, i) => one(id, t, g * Math.pow(gd, i), len, (k + i) % 3, extra, Math.min(0.1, len / 2)));
const rng = (a, b, step) => { const o = []; for (let t = a; t < b - 1e-6; t += step) o.push(+t.toFixed(2)); return o; };

// ================= P1 (shots 1-11, 0-30.6): the cell of a room, hearth fire =================
lp("campfire-crackle", 0, 4.05, 0.16, 0, "", 0.05); lp("campfire-crackle", 4.05, 8.45, 0.23, 1, "", 0.3, 0.3);          // close +3 dB 4.05-8.45
lp("campfire-crackle", 8.45, 17.0, 0.14, 0, "", 0.3, 0.3); lp("campfire-crackle", 17.0, 22.4, 0.17, 1, "", 0.3, 0.3);   // the finger lit: close crackle with the sputters
lp("campfire-crackle", 22.4, 41.7, 0.15, 0, "", 0.3, 0.4);                                                             // hearth through shot 15
M("st-night-tremolo", 0, 9.45, 0.7, 0.05, 1.0, 0, "orchestra-suspense");                                               // 1-3 held low strings; out over 1.0 s from 8.45
sting("wl-note", 2.4, 0.5, 2.6, 0);                                                                                     // 2: one low pluck
M("cl-strings", 4.05, 9.45, 0.45, 0.8, 1.0, 0);                                                                         // 3: low strings under the tremolo
M("st-dread-low", 8.45, 17.2, 0.75, 0.6, 0.5, 0, "orchestra-suspense");                                                 // 4-5: strings drop lower
M("st-dread-low", 16.9, 19.3, 0.5, 0.6, 0.05, 1, "orchestra-suspense", "lowpass=f=900,");                               // 6: thins to one held note; stops dead at 19.30
one("cl-ticks", 10.4, 0.35, 1.8, 0, "", 0.3, false);                                                                    // 4b: slow clock tick 10.40-12.20
one("snuff", 17.32, 0.3, 0.6, 0); one("snuff", 18.57, 0.3, 0.6, 1);                                                    // 6: tiny sputter hiss x2
M("st-build-pulse", 19.3, 23.4, 0.6, 0.05, 1.0, 0);                                                                     // 7-7b: heartbeat pulse; out by 23.40
M("cl-strings", 22.4, 26.9, 0.5, 2.0, 0.6, 1);                                                                          // 8-9: strings creep in, rising
sting("wl-note", 25.76, 0.5, 2.6, 1, "highpass=f=500,");                                                               // 9: one high string on "boots"
M("st-build-pulse", 26.4, 30.6, 0.6, 0.1, 0.3, 0);                                                                      // 10-11: pulse back
one("dr-breath", 29.3, 0.4, 2.5, 0, "lowpass=f=1800,");                                                                 // 11: a slow breath in
// ================= P2 =================
M("st-build-pulse", 30.6, 36.4, 0.65, 0.3, 0.05, 2, "st-build-pulse", "atempo=1.3,");                                  // 12-13: pulse faster
M("cl-rise", 32.2, 36.4, 0.6, 1.5, 0.05, 0);                                                                            // 12-13: strings rise from 32.20
sting("wl-note", 36.4, 0.55, 2.0, 0, "highpass=f=500,", 0.3);                                                          // 14: music cuts to one high note, held to 38.40
M("st-dread-low", 38.4, 43.8, 0.7, 0.3, 0.4, 0, "orchestra-suspense");                                                  // 15-16: dread back
one("bs-latch", 42.0, 0.7, 0.4, 0, "", 0.1); one("wood-door-creak", 42.05, 0.5, 2.2, 0, "", 0.5);                      // 16: door latch + creak
lp("winter-wind", 42.2, 59.9, 0.12, 0, "", 3.0, 1.0);                                                                   // wind rises 42.20
one("whistle-note", 43.35, 0.35, 1.3, 0, "", 0.3);                                                                      // 16: a whistle after the line
M("hk-climb", 43.4, 53.82, 0.65, 0.3, 0.3, 0);                                                                          // 16-20: low drums enter; drop at 53.82
sting("wl-hit", 46.1, 0.8, 2.2, 0);                                                                                     // 17: hit
M("wl-chase", 46.9, 53.82, 0.7, 0.05, 0.3, 0);                                                                          // 17b-20: chase
seq("step-concrete", rng(46.95, 47.7, 0.15), 0.6, 0.4, 0);                                                              // 17b: bare feet running on stone
one("door-slam", 48.45, 0.9, 1.1, 0, "", 0.3); one("hit-wood", 48.8, 0.5, 0.6, 0, "", 0.2); one("ax-hook", 48.8, 0.5, 0.6, 0, "", 0.2);   // slam; bar into the iron hook
for (const t of [49.3, 49.62, 49.95, 50.27]) { one("hit-wood", t, 0.8, 0.5, 0, "", 0.15); one("cage-rattle", t + 0.03, 0.35, 0.5, 0, "", 0.2); }   // 18: four blows + bar rattle
seq("step-wood", rng(50.55, 51.85, 0.2), 0.55, 0.4, 0);                                                                 // 19: bare feet up wooden stairs
seq("wl-knock", rng(52.0, 56.5, 0.4), 0.55, 0.6, 0, "lowpass=f=900,");                                                  // 20-20b: pounding, muffled, every 0.4 s
M("st-dread-low", 53.82, 57.0, 0.75, 0.3, 0.3, 0, "orchestra-suspense");                                                // 20-20b: dropped on L19
M("wl-chase", 56.8, 58.5, 0.7, 0.05, 0.3, 1);                                                                           // 21: chase again
seq("step-wood", rng(56.8, 57.5, 0.2), 0.5, 0.4, 0, "lowpass=f=2500,");                                                 // 21: steps down the stairs
one("cl-lock", 57.6, 0.5, 0.6, 0, "", 0.2); one("cl-lock", 57.85, 0.4, 0.4, 0, "", 0.15);                              // 21: glass rattle 57.60-58.20
M("orchestra-suspense", 58.2, 66.75, 0.6, 2.5, 0.05, 0);                                                                // 22-24b: suspense climbing; cuts at 66.75
one("swim-splash", 59.35, 0.85, 0.8, 0, "", 0.3); one("cg-iron-hiss", 59.35, 0.5, 0.95, 0, "", 0.3);                  // 22: splash + steam
lp("campfire-crackle", 59.9, 73.7, 0.15, 1, "", 0.5, 0.2);                                                              // 22-26b: fire crackle returns at 59.90
one("oven-roar", 61.2, 0.5, 2.2, 0, "", 0.6); sting("wl-sting", 61.2, 0.6, 3.0, 0);                                     // 23: fire roar + sting
M("cl-rise", 63.3, 66.75, 0.65, 0.5, 0.05, 1);                                                                          // 24-24b: cl-rise climbs, peaks
one("glass-smash", 63.45, 0.8, 1.4, 0, "", 0.3);                                                                        // 24: glass break
M("st-build-pulse", 65.2, 66.75, 0.6, 0.2, 0.05, 2, "st-build-pulse", "atempo=1.5,");                                  // 24b: pulse fast under
// ================= P3 =================
one("swim-splash", 66.72, 0.8, 0.8, 1, "", 0.3); one("cg-iron-hiss", 66.75, 0.5, 1.45, 0, "", 0.5);                    // 25: liquid splash + long steam hiss
M("wl-dark", 66.75, 70.7, 0.55, 0.05, 1.8, 0);                                                                          // 25-26: low under, fades (no dead air)
M("cl-swell", 70.25, 73.7, 0.7, 0.3, 0.05, 0);                                                                          // 26: one deep chord; holds in 26b
M("hk-climb", 71.3, 73.7, 0.4, 0.8, 0.05, 1);                                                                           // 26b: drums back, low; stops at 73.70
one("wl-gun", 72.8, 0.8, 0.5, 0, "", 0.2);                                                                              // 26b: gun cock
one("revolver-shot", 73.7, 0.95, 1.2, 0, "", 0.4);                                                                      // 27: gunshot
one("village-rush", 73.8, 0.55, 1.3, 0, "", 0.6);                                                                       // 27: men shouting, running, fading 73.80-75.10
M("bus-release", 73.9, 77.2, 0.6, 0.1, 1.2, 0);                                                                         // 27-28: release (no silence)
lp("winter-wind", 73.9, DUR, 0.09, 1, "", 1.5, 0.1);                                                                    // 28-32: wind low to the end
seq("step-grass", [76.5, 76.9, 77.3, 77.65], 0.35, 0.3, 0);                                                             // 28 B: footsteps in heather
M("wl-relief", 76.44, 78.4, 0.65, 0.1, 0.8, 0);                                                                         // 28: first warm chord
one("ax-bell", 77.95, 0.5, 2.8, 0, "", 0.8);                                                                            // 29: one distant bell
M("cl-strings", 77.9, 81.0, 0.45, 0.5, 0.7, 0, "orchestra-suspense", "lowpass=f=2500,");                                // 29-29b: cold thin strings
one("raven-caw", 79.7, 0.7, 0.4, 0, "", 0.1); seq("wing-flap", [79.8, 79.95, 80.1, 80.27, 80.45], 0.55, 0.5, 0, "", 0.85);   // 29b: crow + wing beats
M("wl-note", 80.7, 83.8, 0.6, 0.1, 0.4, 1);                                                                             // 30: one string, held
lp("campfire-crackle", 83.8, DUR - 0.1, 0.08, 0, "lowpass=f=3500,", 0.5, 0.1);                                          // 31-32: faint fire
M("st-night-tremolo", 83.8, 85.9, 0.7, 0.4, 0.3, 0, "orchestra-suspense");                                              // 31: the opening's strings return
M("st-night-tremolo", 85.9, 89.45, 0.5, 0.3, 0.3, 1, "orchestra-suspense");                                             // 31b-32: thins under the whisper
sting("wl-sting", 87.7, 0.4, 1.79, 0, "", 0.5);                                                                         // 32: sting out at 89.49
// ---- master
grp = "";
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", mixPath], { maxBuffer: 1e8 });
console.log("mix", mixPath, `${DUR.toFixed(2)} s`, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
