// The sound mix for dr-draft1: voices (times from dr.mjs) + Sol's cue sheet (SOL-MUSIC.md) + sfx.
//   node storyboards/series/legend/drude/dr-mix.mjs out/legend-drude/mix.wav
// sfx / beds: the generated takes dr-* (assets/sfx/ai, assets/music/ai, recipes-drude.json) when they exist, else the synthesised
// fallback out/legend-drude/synth/<id>.wav (dr-synth.py). Exact-pitch pieces (motifs, dyad, chord, cello D3, viola) are always synthesised.
// HARD DROPOUTS (SOL-MUSIC.md): 150 ms before the keyhole click and through the first breath, 250 ms before the whisper and through the
// blink, "The weight was gone.", the knocks and their decay, both last lines; then DIGITAL SILENCE right after the last word + 0.3 s.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE, KNOCK3, KNOCK1, WDt as w, WEt as we } from "./dr.mjs";
const OUT = "out/legend-drude", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => { const p = `assets/${d}/ai/manifest.json`; return existsSync(p) ? JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds : []; };
const MUS = man("music"), SFX = man("sfx"), missing = [], fellBack = [];
const SYN = (id) => { const p = `${OUT}/synth/${id}.wav`; if (!existsSync(p)) { missing.push(id); return null; } return p; };
const gen = (arr, dir, id, k = 0, synId = id) => { const m = arr.find((s) => s.id === id); if (m && m.files.length) return `assets/${dir}/ai/${m.files[k % m.files.length]}`; if (!fellBack.includes(id)) fellBack.push(id); return SYN(synId); };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
// loop a file over [t0, t1] with fades; duck = [time, gain]: after that moment (seconds into the cue) the cue drops to gain
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25, duck = null) => { if (t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},${duck ? `volume=${duck[1]}:enable='gte(t,${duck[0].toFixed(2)})',` : ""}afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},`); };
const once = (file, t0, gain, len, fo = 0.3, fi = 0.005, duck = null) => add(file, t0, gain, `atrim=0:${len.toFixed(2)},${duck ? `volume=${duck[1]}:enable='gte(t,${duck[0].toFixed(2)})',` : ""}afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},`);
const at = (id) => LINE[id].at, en = (id) => LINE[id].end, S = (id) => TIMELINE.find((s) => s.id === id).at;
const W0 = (id) => at(id) + LINE[id].words[0][1];   // first sound of a line
for (const ln of Object.values(LINE)) {
  const g = { N: 1.0, G: 1.0, A: 1.0, B: 1.0 }[ln.who], fl = `${OUT}/vo/${ln.id}.wav`;
  if (!existsSync(fl)) continue;
  if (!ln.cuts.length) { add(fl, ln.at, g); continue; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, g, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
}
const G = 0.4;   // music about -8 dB under the voice
const clickT = w("L09", "clicked"), whisperT = W0("L19");
// ---- music (SOL-MUSIC.md table)
// 0-6 held image: NO music until 3.0 s, then one soft bowed D3 (cello) that holds under L03
loop(SYN("dr-cello"), 3.0, at("L04") - 0.05, G * 0.9, 1.5, 0.4);
once(SYN("dr-zither-note"), w("L02", "know") + 0.05, 0.5, 2.0, 0.6);                         // shot 3: one soft zither note on "know"
// 6-12 daylight: nylon guitar, 80 BPM, enters at the cut; sparse. Out at the star cut, then ONE D-A dyad when the star fills the frame
loop(gen(MUS, "music", "dr-guitar", 0, "dr-guitar-bed"), at("L04"), S("7"), G * 0.9, 0.05, 0.3);
once(SYN("dr-dyad"), S("7") + 0.1, G * 1.1, 3.6, 0.8);
// 12-22 gate: solo zither motif as "Sleep well" ends (out 150 ms before "clicked")
{ const t0 = we("L08", "well") - 0.05; once(SYN("dr-zither-motif"), t0, G * 1.4, Math.max(0.5, Math.min(3.0, clickT - 0.15 - t0)), 0.06, 0.03); }
// 22-34 night 1: music MUTED from 150 ms before the click through the first exposed breath; cello D3 as the quilt compresses, viola Eb4 under "scream"
loop(SYN("dr-cello"), S("13") + 0.3, at("L12") - 0.05, G * 0.9, 0.8, 0.4);
loop(SYN("dr-viola-eb"), w("L11", "scream") - 0.4, at("L12") - 0.05, G * 0.6, 1.0, 0.5);
// 34-48 Grandma: one soft guitar D(add6) at the kitchen cut, left to decay before she speaks; her instructions against room tone
once(SYN("dr-add6"), at("L12") + 0.05, G * 1.1, Math.max(1.5, Math.min(5.0, S("17") - at("L12") - 0.1)), 1.0);
once(SYN("dr-dulcimer-note"), we("L15", "her") + 0.2, 0.35, 2.0, 0.6);                      // shot 19: a tiny dulcimer note after "is her"
// 48-62 night 2: cello D3 already sounding at the cut; viola E4 -> Eb4 as Anni sees the eyes; thins on L18; killed 250 ms before the whisper, out through the blink
loop(SYN("dr-cello"), at("L16") - 0.5, whisperT - 0.25, G * 0.9, 0.3, 0.1);
loop(SYN("dr-viola-glide"), S("21"), at("L18") - 0.05, G * 0.65, 0.3, 0.5);
loop(gen(MUS, "music", "dr-strings", 0, "dr-cello"), at("L17"), at("L18") + 0.4, G * 0.25, 0.8, 0.4);
// 62-65 release, "The weight was gone.": ZERO score. 65-75 front door: score off through the three knocks and their decay;
// the altered Hackbrett motif (60 BPM, last note 25 cents flat) starts on the reveal of the loose hair, ducked under her question
{ const t0 = at("L22") + 0.35, d = Math.max(0.2, at("L23") + LINE.L23.words[0][1] - t0); once(SYN("dr-hackbrett-motif"), t0, G * 1.5, 4.0, 1.0, 0.02, [d, 0.3]); }
// 75-80 today: zero score
// ---- room tone (bare) under everything, dimmed while the quilt sinks (shots 13-14), Grandma's instructions against it, silent at the end
const room = gen(SFX, "sfx", "dr-room-tone", 0, "dr-room-tone");
loop(room, 0, S("13"), 0.14, 0.1, 0.4);
loop(room, S("15"), S("20"), 0.18, 0.4, 0.4);
loop(room, S("20"), DUR, 0.12, 0.4, 0.015);
// ---- sfx
const one = (id, t, g, len, k = 0, synId = id, fo = 0.3) => once(gen(SFX, "sfx", id, k, synId), t, g, len, fo);
const lp = (id, a, b, g, fi = 0.3, fo = 0.3, k = 0, synId = id) => loop(gen(SFX, "sfx", id, k, synId), a, b, g, fi, fo);
// frame 0: the Drude's breath from above (not hers), cloth rasp at 0.4 s on the strand
one("dr-breath", 0.0, 0.7, S("3") - 0.05, 0, "dr-breath", 0.15);
one("dr-cloth-rasp", 0.4, 0.8, 0.8, 0, "dr-cloth-rasp", 0.2);
lp("dr-birds", at("L04"), S("6") + 0.2, 0.4, 0.3, 0.5); lp("dr-wind", at("L04"), S("6") + 0.2, 0.3, 0.3, 0.5);
lp("dr-brush-scrape", at("L06") + 0.1, en("L06") + 0.2, 0.9, 0.1, 0.3);                    // exposed (no score)
one("dr-gate-creak", S("9") - 0.02, 0.7, 1.6);
lp("dr-birds", S("9"), en("L08") + 0.3, 0.35, 0.3, 0.5, 1);
one("dr-keyhole-click", clickT, 1.0, 0.4, 0, "dr-keyhole-click", 0.05);
lp("dr-hair-hiss", w("L09", "keyhole") + 0.1, S("12") + 0.4, 0.5, 0.4, 0.4);
one("dr-breath", w("L10", "breath") - 0.05, 1.0, 4.0, 0, "dr-breath", 0.2);                 // the same inhale as frame 0, close, centred
one("dr-mattress-creak", S("13"), 0.8, 3.4, 0, "dr-mattress-creak", 0.5);
one("dr-cloth-rasp", S("13") + 0.2, 0.5, 0.6, 1, "dr-cloth-rasp", 0.2);
one("dr-mattress-creak", S("20") + 0.05, 0.7, 3.0, 1, "dr-mattress-creak", 0.5);             // night 2: the weight came early
one("dr-breath", at("L17") + 0.2, 0.7, 3.5, 1, "dr-breath", 0.3);
one("dr-hair-hiss", at("L18") - 0.1, 0.6, 1.9, 1, "dr-hair-hiss", 0.3);                     // one close pass
one("dr-breath", S("25") + 0.5, 0.6, 3.0, 2, "dr-breath", 0.4);                              // one breath out in the silence
one("dr-mattress-creak", S("26") + 0.05, 0.45, 1.8, 2, "dr-mattress-creak", 0.8);           // the quilt lifts
for (const [i, t] of KNOCK3().entries()) one("dr-knock", t, 1.0, 0.7, i, `dr-knock-${(i % 2) + 1}`, 0.25);
one("wood-door-creak", at("L22") - 0.05, 0.5, 1.6);
one("dr-knock", KNOCK1(), 1.0, Math.max(0.3, DUR - KNOCK1()), 3, "dr-knock-2", 0.02);       // the last knock, then digital silence
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5,atrim=0:${DUR.toFixed(2)},afade=t=out:st=${(DUR - 0.03).toFixed(2)}:d=0.03[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath], { maxBuffer: 1 << 26 });
console.log("mix", mixPath, "inputs", k, "dur", DUR, missing.length ? "MISSING: " + missing.join(",") : "all sounds present", fellBack.length ? "| synth fallback for: " + fellBack.join(",") : "| all generated");
