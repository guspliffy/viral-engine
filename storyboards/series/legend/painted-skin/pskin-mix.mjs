// Sound mix for Huapi, The Painted Skin: voices + score + sfx -> out/legend-painted-skin/mix.wav (1x, END 102.95 s). Pattern = kuchi-mix.mjs.
//   node storyboards/series/legend/painted-skin/pskin-mix.mjs [out/legend-painted-skin/mix.wav]
// Times come from timing.json (shots, lines, cues, cues.music). Voices 1.0 at their `at`, no trims; L10 (the demon outside the paper
// door) through a lowpass, sweet half lighter, rough half darker; L14 a roar, plain (no limiter: the master is a 2-pass LINEAR loudnorm,
// I=-14 TP=-1.5, so nothing pumps); narrator L01-L05 close and dry. Score 0.45 under speech, 0.7 in gaps (M() ducks to 0.64 x gap).
// Library has no erhu / guzheng / pipa: the solo cellos stand in for the erhu, the koto for the guzheng, tk-tik + put-down for the
// woodblock, the frame-drum pulse + a low heart thump for the big drum. Music runs 0.00 -> END; a quiet night-air bed (palindrome loop,
// no seam) carries the music-out windows so no 0.5 s window falls under -50 dBFS (and none under -45 elsewhere).
// SWISH = the legend's brush on paper (dr-brush-scrape, highpassed to read as paper); the last, 102.90, is cut by END (no fade).
// Prints the cue table, the line table and the checks (RMS per 0.5 s window, voice gaps, true peak).
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), LJ = JSON.parse(readFileSync(D + "lines.json", "utf8"));
const OUT = "out/legend-painted-skin", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const DUR = TJ.end, C = TJ.cues, TR = TJ.trim || {}, AT = Object.fromEntries(TJ.lines);
const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("assets/music/ai/manifest.json"), SFX = man("assets/sfx/ai/manifest.json"), CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds, missing = [];
const find = (id, k = 0) => {
  let m = MUS.find((s) => s.id === id), base = "assets/music/ai/";
  if (!m) { m = SFX.find((s) => s.id === id); base = "assets/sfx/ai/"; }
  if (!m && CAT[id]) { m = { files: CAT[id].files }; base = "assets/sfx/"; }
  if (!m || !m.files?.length) { if (!missing.includes(id)) missing.push(id); return null; }
  return (m.base || base) + m.files[k % m.files.length];
};
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const SR = 8000, db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = []) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
// ---- lines: at, end (wav length), speaker
const LINE = {}, ORDER = [];
for (const [id, spk, text] of LJ.lines) { const at = AT[id], d = dur(`${OUT}/vo/${id}.wav`) - (TR[id] ?? 0); LINE[id] = { id, spk, text, at, end: at + d }; ORDER.push(id); }
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
// ---- voices (1.0, no trims). L10: sweet half (to the gap at 1.1 s) through a light lowpass, rough half through a darker one.
for (const id of ORDER) {
  const at = LINE[id].at, w = `${OUT}/vo/${id}.wav`;
  if (id === "L10") { add(w, at, 1.0, "atrim=0:1.1,asetpts=PTS-STARTPTS,lowpass=f=4200,"); add(w, at + 1.1, 1.0, "atrim=start=1.1,asetpts=PTS-STARTPTS,lowpass=f=2400,"); }
  else add(w, at, 1.0);
}
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
// score bed over [a,b]: looped, faded, 0.64 x gap under speech
const M = (id, a, b, gap = 0.7, fi = 0.3, fo = 0.4, take = 0, extra = "") => {
  const sp = speech(a, b), g = sp.length ? `volume='if(gt(${sp.join("+")},0),${(gap * 0.64).toFixed(2)},${gap})':eval=frame,` : `volume=${gap},`;
  add(find(id, take), a, 1, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${extra}${g}`);
};
const one = (id, t, g = 0.8, len = 3, k = 0, extra = "", fo = 0.3) => { add(find(id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},${extra}`); };
// h = a hit: the file's first event (peak - 20 dB) is put on the cue time
const ons = {};
const onset = (p) => (ons[p] ??= (() => { const x = pcm(p); let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); for (let i = 0; i < x.length; i++) if (Math.abs(x[i]) > 0.1 * pk) return Math.max(0, i / SR - 0.012); return 0; })());
const h = (id, t, g = 0.8, len = 1, k = 0, extra = "", fo = 0.2) => { const p = find(id, k); if (!p) return; const o = onset(p); add(p, t, g, `atrim=${o.toFixed(3)}:${(o + len).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},${extra}`); };
const BIG = (t, g = 1) => { h("hero-hit", t, 0.5 * g, 1.6, 0, "lowpass=f=700,", 0.9); h("heartbeat", t, 2.2 * g, 0.7, 0, "lowpass=f=220,", 0.2); };   // big low drum
// ---- SWISH: the brush on paper. Each one a soft pass, ~0.45 s; takes alternate. [take, offset s, gain]
const SW = [[2, 0.30, 1.5], [0, 0.80, 1.2]];
let nSw = 0;
const swish = (t) => { const [k, off, g0] = SW[nSw++ % SW.length], soft = Math.abs(t - 41.6) < 0.01, last = t > DUR - 0.2, L = 0.45;
  add(find("dr-brush-scrape", k), t, soft ? g0 * 0.55 : g0, `atrim=${off}:${off + L},asetpts=PTS-STARTPTS,highpass=f=500,afade=t=in:d=${last ? 0.015 : 0.08},afade=t=out:st=${(L - 0.2).toFixed(2)}:d=0.2,`); };
let ctr = {};
const nx = (id) => (ctr[id] = (ctr[id] ?? -1) + 1);
const steps = (t, len, per, id, g, extra = "") => { for (let i = 0; t + i * per < t + len; i++) h(id, t + i * per, g * [1, 0.8, 0.9, 0.7][i % 4], 0.4, i, extra, 0.1); };
// ---- sfx cues (timing.json cues): each id -> a recipe of layers; printed in the cue table
const R = {
  SWISH: swish,
  cloth_whump: (t) => { h("cushion-poof", t, 0.9, 0.5, 0, "lowpass=f=900,"); h("cloth", t, 0.8, 0.7, nx("cw")); },
  silk_slide: (t) => h("dr-hair-hiss", t, 0.6, 1.2, 1, "", 0.3),
  string_high: (t) => one("cl-high", t, 0.5, 2.5, 0, "", 0.6),
  sting: (t) => h("bb-sting", t, t < 20 ? 0.5 : 0.35, 2.8, 0, "", 0.8),
  feet_run: (t) => steps(t, t < 20 ? 1.9 : 1.7, 0.26, "step-concrete", 0.6),
  breath_run: (t) => one("dr-breath", t, 0.35, 3.2, 1, "lowpass=f=2500,", 0.6),
  low_drum: (t) => BIG(t, 0.7),
  guzheng_pluck: (t) => h("cl-koto", t, 0.8, 2.5, 0, "", 0.8),
  woodblock_ticks: (t) => { const i = nx("wb"); h("tk-tik", t, 1.0, 0.3, i, "", 0.05); h("put-down", t, 0.5, 0.3, i, "", 0.1); },
  steps_soft: (t) => h("step-wood", t, 0.45, 0.4, nx("ss"), "lowpass=f=2200,", 0.1),
  hiss_sizzle: (t) => one("cg-iron-hiss", t, 0.7, 2.2, 0, "", 0.8),
  teeth_grind: (t) => { h("dr-cloth-rasp", t, 0.9, 0.7, 0, "", 0.1); h("teeth-snap", t + 0.25, 0.5, 0.4, 0, "", 0.1); },
  breath_out_woman: (t) => one("dr-breath", t, 0.45, 1.5, 0, "lowpass=f=3500,", 0.5),                 // NEW: nearest = the slow dry breath
  laugh_nervous_man: (t) => one("cg-cackle", t, 0.4, 1.1, 0, "lowpass=f=3000,", 0.5),                  // NEW: nearest = the old man's cackle, quiet
  rip: (t) => { h("canvas-rip", t, 0.8, 1.0, 0, "", 0.2); h("ks-cloth-rip", t, 0.7, 0.8, 0, "", 0.2); },
  drum_hit: (t) => BIG(t, 1.0),
  door_slide: (t) => h("hs-shoji-slide", t, 0.9, 1.6, 0, "", 0.3),
  scream_woman: (t) => h("bs-shriek", t, 0.9, 2.3, 0, "", 0.4),                                          // NEW: nearest = a woman's shriek
  lamp_clatter: (t) => h("bb-lamp", t, 0.9, 1.9, 0, "", 0.3),
  heartbeat_pair: (t) => h("heartbeat", t, 0.9, 0.8, nx("hp"), "", 0.2),
  low_brass: (t) => one("ax-brass", t, 0.5, 3.0, 0, "lowpass=f=1400,", 0.8),
  heartbeat_far: (t) => h("heartbeat", t, 0.45, 0.8, 1, "lowpass=f=600,aecho=0.7:0.5:120:0.3,", 0.2),
  crack_wood: (t) => { h("branch-snap", t, 1.0, 0.5, 0, "", 0.1); h("hit-wood", t, 0.6, 0.5, 0, "", 0.1); },
  brush_clack: (t) => { h("tk-tik", t, 0.8, 0.3, 2, "", 0.05); h("tk-tik", t + 0.12, 0.5, 0.3, 3, "", 0.05); },
  pig_grunt: (t) => h("bear-huff", t, 0.7, 0.6, nx("pg"), "lowpass=f=1800,", 0.1),                     // NEW: nearest = a bear's huff, darkened
  whoosh: (t) => { h("slowmo-air", t, 0.55, 2.4, 0, "", 0.8); h("sand-throw", t - 0.1, 0.4, 1.0, 0, "", 0.2); },
  cork_pop: (t) => h("hr-box-pop", t, 0.6, 0.3, 0, "lowpass=f=3500,", 0.05),
  howl_into_gourd: (t) => { one("kr-wind-door", t, 0.6, 1.4, 0, "afade=t=in:d=0.3,", 0.4); one("wolf-howl", t, 0.3, 1.4, 0, "afade=t=in:d=0.3,", 0.5); },   // NEW: wind howl + a far wolf
  cork_in: (t) => { h("hr-box-pop", t, 0.5, 0.3, 0, "lowpass=f=2000,", 0.05); h("put-down", t, 0.5, 0.3, 0, "", 0.1); },
  silk_roll: (t) => h("bb-cloth", t, 0.7, 1.4, 0, "", 0.4),
  low_string: (t) => one("wl-note", t, 0.6, 4.0, 0, "", 1.5),
  madman_song: (t) => one("whistle-note", t, 0.35, 3.0, 0, "lowpass=f=2500,", 1.0),                    // NEW: nearest = one soft wooden flute note
  thwack: (t) => { h("hit-wood", t, 0.9, 0.5, 0, "", 0.1); h("thud-soft", t, 0.6, 0.4, 0, "", 0.1); },
  crowd_laugh: (t) => one("men-laugh", t, 0.55, 2.5, 0, "lowpass=f=4000,afade=t=in:d=0.1,", 0.8),
  hawk: (t) => h("wet-cough", t, 0.7, 0.6, 0, "lowpass=f=2200,", 0.1),
  spit: (t) => { h("drip", t, 0.9, 0.5, 0, "", 0.1); h("blep", t - 0.05, 0.4, 0.3, 0, "", 0.05); },
  gulp: (t) => { h("drip", t, 0.9, 0.5, 1, "lowpass=f=1200,", 0.1); h("blep", t + 0.05, 0.5, 0.3, 0, "lowpass=f=1500,", 0.1); },
  madman_laugh: (t) => one("cg-cackle", t, 0.9, 2.4, 0, "", 0.9),                                       // NEW: nearest = the old man's cackle
  retch: (t) => { h("wet-cough", t, 0.7, 0.5, 1, "", 0.1); one("surface-gasp", t, 0.5, 1.2, 0, "lowpass=f=1500,", 0.4); },   // NEW: nearest = a wet cough + a darkened gasp
  thump: (t) => { h("cushion-poof", t, 1.0, 0.5, 0, "", 0.1); h("sack-thump", t, 0.6, 0.7, 0, "lowpass=f=400,", 0.2); },
  heartbeat: (t) => { const i = nx("hb"); h("heartbeat", t, 0.7 + 0.07 * i, 0.8, i, "", 0.2); },
  sob_laugh_woman: (t) => { h("bs-sob", t, 0.7, 0.9, 0, "", 0.2); one("hr-sob", t + 0.25, 0.3, 0.55, 0, "", 0.3); },   // NEW: nearest = a short sob + a soft sob
};
const cueRows = [];
for (const [id, ts] of Object.entries(C)) {
  if (id === "_about" || id === "music") continue;
  const u0 = ins.length;
  for (const t of ts) { if (!R[id]) throw new Error("no recipe for cue " + id); R[id](t); }
  const files = [...new Set(ins.slice(u0).filter((x, i, a) => a[i - 1] === "-i"))];
  cueRows.push([id, ts.join(" "), files.join(" + ")]);
}
// ---- bed: soft night air, forward + reversed (no loop seam), all the way: carries the music-out windows
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", find("fog-air"), "-filter_complex", `[0:a]asplit[a][b];[b]areverse[r];[a][r]concat=n=2:v=0:a=1,aloop=loop=-1:size=2e9,atrim=0:${DUR + 1},lowpass=f=2200`, "-ar", "44100", "-ac", "1", `${OUT}/bed.wav`], { maxBuffer: 1 << 28 });
add(`${OUT}/bed.wav`, 0, BED_GAIN());
function BED_GAIN() { return 0.5; }
// ---- score (cues.music; shot times from timing.json). Music out: 41.20-43.60, 82.60-85.45, 93.30-93.70, 102.15-END
M("cl-cello", 0, 8.6, 0.6, 0.05, 0.6, 0);                                                    // 0.00 low erhu (solo cello) + strings
M("hs-low-strings", 0, 9.9, 0.55, 0.05, 0.3, 0);                                             //   ... low strings under
M("cl-pulse", 9.75, 16.5, 0.85, 0.05, 0.2, 0); M("st-build-pulse", 9.75, 16.5, 0.55, 0.05, 0.2, 0);   // 9.75 big drum pulse (to 16.30)
M("dr-strings", 16.3, 29.4, 0.55, 0.3, 0.2, 0);                                              // 16.30 tense strings low
M("cl-ticks", 29.05, 34.0, 0.5, 0.1, 0.1, 0);                                                // 29.05 woodblock clock, strings hold
h("cl-hard", 33.1, 0.4, 2.0, 0, "", 0.9);                                                    // 33.10 hiss hit
M("yo-lamp", 34.65, 36.6, 0.75, 0.2, 0.5, 0);                                                // 34.65 warm erhu: relief (1.6 s)
M("st-dread-low", 36.3, 41.2, 0.6, 0.8, 0.12, 0);                                            // 36.30 strings darken  (41.20 music out)
M("hs-low-strings", 43.6, 47.9, 0.45, 0.6, 0.15, 1);                                         // 43.60 back in under the heartbeat
M("cl-pulse", 47.6, 56.6, 0.8, 0.1, 0.2, 0);                                                 // 47.60 pulse returns
M("cl-high", 56.4, 58.1, 0.5, 0.1, 0.08, 1);                                                 // 56.65 one string
M("wl-chase", 58.0, 62.7, 0.7, 0.05, 0.3, 0); M("st-build-pulse", 58.0, 62.7, 0.6, 0.05, 0.3, 0);   // 58.00 roar: full
M("cl-strings", 62.6, 66.0, 0.65, 0.2, 1.0, 0);                                              // 62.60 strings swirl; 65.30 falls away
M("hs-low-strings", 66.0, 69.4, 0.3, 0.8, 0.5, 0);                                           //   one low string
M("st-dread-low", 67.35, 74.8, 0.6, 0.6, 0.4, 1);                                            // 69.15 low strings, heavy
M("yo-morning", 74.5, 80.6, 0.6, 0.6, 0.3, 0);                                               // 74.50 thin, grey (dawn)
M("hk-climb", 80.45, 82.6, 0.5, 0.2, 0.12, 0);                                               // 80.45 tension  (82.60 music out)
M("sd-dawn", 85.45, 88.6, 0.65, 0.3, 0.4, 0);                                                // 85.45 low erhu, sad
M("cl-rise", 88.25, 91.2, 0.6, 1.0, 0.3, 0);                                                 // 88.25 strings rise
h("cl-relief", 90.95, 0.8, 2.35, 0, "", 0.7);                                                // 90.95 first warm chord (93.30 out)
M("hs-low-strings", 93.7, 102.15, 0.3, 0.8, 0.1, 0);                                         // 93.70 back in, low
M("cl-high", 95.9, 102.15, 0.5, 0.3, 0.1, 0);                                                // 95.90 one high string held; 100.05 under the voice
// ---- mix: float premaster, then 2-pass linear loudnorm (no pumping)
const k = ins.length / 2, PRE = `${OUT}/mix-pre.wav`;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)}[out]`, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", PRE], { maxBuffer: 1 << 28 });
const LN = "I=-14:TP=-1.5:LRA=11";
const p1 = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", PRE, "-af", `loudnorm=${LN}:print_format=json`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
const J = JSON.parse(p1.slice(p1.lastIndexOf("{"), p1.lastIndexOf("}") + 1));
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", PRE, "-af", `loudnorm=${LN}:measured_I=${J.input_i}:measured_TP=${J.input_tp}:measured_LRA=${J.input_lra}:measured_thresh=${J.input_thresh}:offset=${J.target_offset}:linear=true,aresample=44100,atrim=0:${DUR.toFixed(2)}`, "-ar", "44100", "-ac", "1", mixPath], { maxBuffer: 1 << 28 });
console.log("mix", mixPath, `${dur(mixPath).toFixed(2)} s`, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present", `(premaster I ${J.input_i} LUFS, TP ${J.input_tp})`);
// ---- tables
console.log("\nCUES (id, times, files)"); for (const r of cueRows) console.log(" ", r.join(" | "));
console.log("\nLINES (id, speaker, at, wav end)"); for (const id of ORDER) { const l = LINE[id]; console.log(" ", id, l.spk, l.at.toFixed(2), l.end.toFixed(2), id === "L10" ? "paper (lowpass 4200 -> 2400)" : ""); }
// ---- checks
const x = pcm(mixPath), win = 0.5, OUTW = [[41.2, 43.6], [82.6, 85.45], [93.3, 93.7], [102.15, DUR]];
const rows = [];
for (let t = 0; t + win <= 102.1 + 1e-6; t += win) { let s = 0; for (let i = Math.round(t * SR); i < Math.round((t + win) * SR); i++) s += x[i] * x[i]; rows.push([t, db(Math.sqrt(s / (win * SR)))]); }
const inOut = (t) => OUTW.some(([a, b]) => t + win > a && t < b);
const mn = (r) => r.reduce((m, q) => (q[1] < m[1] ? q : m), [0, 99]);
const normal = rows.filter(([t]) => !inOut(t)), outs = rows.filter(([t]) => inOut(t));
const mnN = mn(normal), mnO = mn(outs);
console.log(`\nRMS ${win} s windows 0.0-102.1: minimum outside the music-out windows = ${mnN[1].toFixed(1)} dBFS at ${mnN[0].toFixed(1)} s (needs >= -45); windows below -45: ${normal.filter((q) => q[1] < -45).map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(1)}`).join(" ") || "none"}`);
console.log(`music-out windows: minimum = ${mnO[1].toFixed(1)} dBFS at ${mnO[0].toFixed(1)} s (needs >= -50); each: ${outs.map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(1)}`).join(" ")}`);
// voiced end of each line (last 20 ms block above -45 dBFS) + the gap to the next line
const vend = (id) => { const v = pcm(`${OUT}/vo/${id}.wav`), n = Math.round(0.02 * SR); let last = 0; for (let i = 0; i + n <= v.length; i += n) { let s = 0; for (let j = i; j < i + n; j++) s += v[j] * v[j]; if (db(Math.sqrt(s / n)) > -45) last = i + n; } return last / SR; };
let vfail = 0; const gaps = [];
for (let i = 0; i < ORDER.length; i++) {
  const a = LINE[ORDER[i]], nxt = LINE[ORDER[i + 1]]; a.act = a.at + vend(a.id);
  if (nxt) { const gap = nxt.at - a.act; gaps.push(`${a.id}>${nxt.id} ${gap.toFixed(2)}`); if (gap < 0.14) { vfail++; console.log(`VOICE OVERLAP ${a.id} voiced end ${a.act.toFixed(2)} -> ${nxt.id} at ${nxt.at.toFixed(2)} (gap ${gap.toFixed(2)})`); } }
}
console.log(`voices: ${vfail ? vfail + " gaps under 0.14 s" : "every line's voiced end is >= 0.14 s before the next line"}; gaps: ${gaps.join(", ")}`);
const eb = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const sum = eb.slice(eb.lastIndexOf("Summary:"));
console.log("loudness:", (sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], "LUFS; true peak:", (sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1], "dBTP (limit -1.5)");
console.log("RMS per 5 s:", Array.from({ length: 20 }, (_, i) => { let s = 0, n = 0; for (let j = i * 5 * SR; j < Math.min(x.length, (i + 1) * 5 * SR); j++, n++) s += x[j] * x[j]; return db(Math.sqrt(s / n)).toFixed(0); }).join(" "));
