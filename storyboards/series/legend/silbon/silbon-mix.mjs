// Sound mix for El Silbon: voices + score + sfx -> out/legend-silbon/mix.wav (1x, END 85.10 s). Pattern = kuchi-mix.mjs.
//   node storyboards/series/legend/silbon/silbon-mix.mjs [out/legend-silbon/mix.wav]
// Times come from timing.json (shots, lines, cues). Voices 1.0 (grandma L05 L06 L18 x1.2, she speaks up); score 0.45 under
// speech (the M() helper ducks to 0.64 x gap), 0.7 in gaps; master loudnorm I=-14 TP=-1.5 like Kishi.
// WHISTLE = the story's rule: LOUD (0 dB ref) = he is FAR, soft -8, almostGone -16, faint -20 = RIGHT HERE (dry, close).
//   One real AI lip-whistle take (assets/sfx/ai/lip-whistle, engine/soundgen/recipes-silbon.json) is cut to one note,
//   levelled to -20 dBFS RMS and pitch-shifted with rubberband to do re mi fa sol la si (0.18 s a note); the notes are
//   cached in out/legend-silbon/whistle/. Every whistle level is measured back from the mix and printed.
// Score: llanero beds (sb-tense / sb-warm / sb-dread: arpa llanera, cuatro, soft maracas, low strings) + library low
//   strings; no silent gap 0.0 -> 84.2; the planned silences (shot 13, shot 25) keep a held low string.
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), LJ = JSON.parse(readFileSync(D + "lines.json", "utf8"));
const OUT = "out/legend-silbon", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true }); mkdirSync(`${OUT}/whistle`, { recursive: true });
const DUR = TJ.end, S = Object.fromEntries(TJ.shots.map((s) => [s.shot, s.t0])), C = TJ.cues, TR = TJ.trim;
const BLACK = C.black[0];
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
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
// ---- lines
const LINE = {}, ORDER = [], LT = Object.fromEntries(TJ.lines);
for (const [id, spk, text] of LJ.lines) { const at = LT[id], d = dur(`${OUT}/vo/${id}.wav`) - (TR[id] ?? 0); LINE[id] = { id, spk, text, at, end: at + d }; ORDER.push(id); }
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const GRAN = { L05: 1.2, L06: 1.2, L18: 1.2 };   // grandma speaks up (brief: "a little loud")
for (const id of ORDER) add(`${OUT}/vo/${id}.wav`, LINE[id].at, GRAN[id] ?? 1.0, TR[id] ? `atrim=start=${TR[id]},asetpts=PTS-STARTPTS,` : "");
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
// score bed over [a,b]: skip `skip` s into the file, looped, faded, 0.64 x gap under speech
const M = (id, a0, b, gap = 0.7, fi = 0.3, fo = 0.4, take = 0, extra = "", skip = 0) => {
  const a = a0 > 0.1 ? Math.max(0, a0 - 0.35) : a0, fi2 = a0 > 0.1 ? Math.max(fi, 0.4) : fi;   // each bed starts 0.35 s early: a real crossfade, no dip at the cut
  const sp = speech(a, b), g = sp.length ? `volume='if(gt(${sp.join("+")},0),${(gap * 0.64).toFixed(2)},${gap})':eval=frame,` : `volume=${gap},`;
  add(find(id, take), a, 1, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi2},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${extra}${g}`);
};
const one = (id, t, g = 0.8, len = 3, k = 0, extra = "", fo = 0.3) => { add(find(id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},${extra}`); };
const USED = {};   // cue id -> files + gains, for the printed table
// ---- whistle notes: the best lip-whistle take, one note, levelled and pitch-shifted to the major scale
const WH = { file: "assets/sfx/ai/lip-whistle/lip-whistle-01.wav", start: 0.04, len: 0.24, hz: 1184 };   // best cut: pure (0.99), active 100 %, stable 1184 Hz (whis.py check)
const SEMI = [0, 2, 4, 5, 7, 9, 11], NAMES = ["do", "re", "mi", "fa", "sol", "la", "si"], NOTE_LEN = 0.18;
const noteFile = (i) => `${OUT}/whistle/n${i}.wav`;
for (let i = 0; i < 7; i++) {
  if (existsSync(noteFile(i))) continue;
  const r = 2 ** (SEMI[i] / 12);
  ff("-i", WH.file, "-af", `atrim=start=${WH.start}:duration=${WH.len},asetpts=PTS-STARTPTS,rubberband=pitch=${r.toFixed(5)}:pitchq=quality,atrim=0:${NOTE_LEN},afade=t=in:d=0.012,afade=t=out:st=${(NOTE_LEN - 0.04).toFixed(3)}:d=0.04,loudnorm=I=-24:TP=-3:LRA=7`, "-ar", "44100", "-ac", "1", noteFile(i));
}
const pcm = (p, extra = []) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const SR = 8000, db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const LEVEL_DB = { loud: 0, soft: -8, almostGone: -16, faint: -20 };
const LOUD_G = 3.0;   // gain of the 0 dB reference note against the score and voices (printed levels are relative to it)
const wnote = (t, i, lvl, stop) => {
  const g = LOUD_G * NG[i] * 10 ** (LEVEL_DB[lvl] / 20), len = Math.min(NOTE_LEN, stop ? stop - t : NOTE_LEN);
  if (len <= 0.02) return;
  // loud = far: a little air and a short far echo; every other level is dry and close
  const far = lvl === "loud" ? "lowpass=f=5000,aecho=1:1:140:0.25," : lvl === "soft" ? "aecho=1:1:90:0.12," : "";
  add(noteFile(i), t, g.toFixed(4), `atrim=0:${len.toFixed(3)},${far}`); WIDX.push({ k: ins.length / 2 - 1, lvl });
};
// per-note gain: every note file is measured (RMS over its 0.18 s) and brought to the same -20 dBFS, so the dB steps below are exact
const NG = [0, 1, 2, 3, 4, 5, 6].map((i) => { const y = pcm(noteFile(i)); let q = 0; for (const v of y) q += v * v; return 10 ** ((-20 - db(Math.sqrt(q / y.length))) / 20); });
const WROWS = [], WIDX = [];
const phrases = (w) => { const out = [], period = 7 * w.step + w.phrase_gap; for (let p = w.notes_from; p + 6 * w.step + 0.2 <= w.loop_to + 1e-6; p += period) out.push(p); return out; };
for (const w of C.whistle) {
  const lvl = w.level;
  if (w.notes) { w.notes.forEach((t, i) => wnote(t, i, lvl, w.stop)); WROWS.push([w.shot, w.notes[0], lvl, `${w.notes.length} notes ${NAMES.slice(0, w.notes.length).join("-")}`]); }
  else if (w.notes_from) { const ps = phrases(w); for (const p of ps) for (let i = 0; i < 7; i++) wnote(p + i * w.step, i, lvl, w.stop); WROWS.push([w.shot, w.notes_from, lvl, `${ps.length} phrases do..si at ${ps.map((p) => p.toFixed(2)).join(" ")}`]); }
  else if (w.last_note_si) { wnote(w.last_note_si[0], 6, lvl); WROWS.push([w.shot, w.last_note_si[0], lvl, "last note si (rings to " + w.last_note_si[1] + ")"]); }
}
// the girl's own 3 notes (do re mi), close and clear, at -8 dB (human, but she is a child: a softer, higher whistle)
C.whistle_girl.notes.forEach((t, i) => wnote(t, i, "soft"));
WROWS.unshift(["girl", C.whistle_girl.notes[0], "soft", "3 notes do-re-mi, close"]);
// ---- bone clacks: dry bone on packed earth, round robin over the takes, deterministic small level variation
const CK = [6, 7, 1, 3, 2, 7, 6, 1];   // takes 03-08 and 02/04 (low-mid knocks); 05, 06 are too bright (wood/tick)
let ckN = 0;
const clack = (t, g = 1.0, extra = "") => { one("bone-clack-earth", t, g * [1.0, 0.9, 0.95, 0.85][ckN % 4], 0.5, CK[ckN++ % CK.length], extra, 0.1); };
// ---- sfx cues
const R = {
  rope_creak: (t) => one("dr-mattress-creak", t, 0.4, 1.4, 0, "highpass=f=300,", 0.5),
  sack_rattle: (t) => { one("dry-rustle", t, 0.6, 1.2, 0, "", 0.4); [0, 0.11, 0.2, 0.34].forEach((d, i) => clack(t + d, 0.35, "lowpass=f=3500,")); },
  string_stab: (t) => one("bb-sting", t, 0.6, 2.4, 0, "", 0.6),
  bare_feet: (t) => one("step-carpet", t, 0.7, 0.3, 0, "lowpass=f=1800,", 0.05),
  pulse: (t) => M("cl-pulse", t, S[6] + 1.6, 0.75, 0.05, 0.6, 0),
  door_slam: (t) => { one("door-slam", t, 0.95, 1.4); },
  dust: (t) => one("bus-dust", t + 0.1, 0.25, 2.2, 0, "", 0.8),
  bar_drop: (t) => one("ks-bar", t, 0.75, 1.2),
  fingers_in_crack: (t) => { one("cookie-scrape", t, 0.35, 0.6, 0, "lowpass=f=3000,", 0.2); one("tk-tik", t + 0.35, 0.4, 0.2, 0, "lowpass=f=2500,", 0.05); },
  aji_rip: (t) => one("ks-cloth-rip", t, 0.7, 0.8, 0, "", 0.15),
  aji_slap_hiss: (t) => { one("thud", t, 0.35, 0.4, 0, "highpass=f=200,", 0.1); one("cg-iron-hiss", t + 0.05, 0.4, 1.3, 0, "", 0.5); },
  rattle_outside: (t) => one("cage-rattle", t, 0.35, 1.6, 0, "lowpass=f=2500,aecho=0.7:0.5:110:0.25,", 0.5),
  creak_thatch: (t) => { one("wood-door-creak", t, t > 33 ? 0.25 : 0.5, 2.6, 0, "lowpass=f=2200,", 0.6); one("tk-thatch-tear", t + 0.3, t > 33 ? 0.12 : 0.3, 1.8, 0, "lowpass=f=3000,", 0.6); },
  dust_fall: (t) => one("bus-dust", t + 0.3, 0.12, 2.4, 0, "", 0.8),
  silence_whistle_stops: () => {},   // marker: the last whistle note ends at 32.45, nothing plays here
  THUD_sack: (t) => { one("bone-sack-drop", t, 1.0, 2.8, 0, "", 0.6); one("sack-thump", t, 0.4, 0.7, 0, "lowpass=f=900,", 0.2); },
  cord_pull: (t) => { one("hr-plastic-click", t, 0.4, 0.3, 0, "lowpass=f=3000,", 0.05); one("dry-rustle", t + 0.1, 0.35, 0.5, 0, "", 0.2); },
  bones_shift: (t) => { one("bone-sack-drop", t, 0.35, 1.8, 1, "highpass=f=400,", 0.6); },
  CLACK: (t) => clack(t, 1.0),
  candle_out: (t) => one("snuff", t, 0.7, 0.9, 0, "", 0.2),
  breath: (t) => one("dr-breath", t, 0.35, 1.6, 1, "lowpass=f=1800,", 0.4),
  plate_scrape: (t) => one("bowl-scrape", t[0], 0.45, t[1] - t[0], 0, "", 0.15),
  silence: () => {},   // marker: 67.5-73.7, only the held low string + the girl's silence
  tiny_clack: (t) => clack(t, 0.45, "lowpass=f=2800,"),
  black: () => {},     // marker: picture cuts to black here; the score fades out, the last whistle note si rings to 84.45
};
const cueRows = [];
for (const [id, ts] of Object.entries(C)) {
  if (id === "_about" || id === "whistle" || id === "whistle_girl") continue;
  const u0 = ins.length;
  for (const t of ts) { if (!R[id]) throw new Error("no recipe for cue " + id); R[id](t); }
  const files = [...new Set(ins.slice(u0).filter((x, i, a) => a[i - 1] === "-i"))];
  cueRows.push([id, ts.map((t) => (Array.isArray(t) ? t.join("-") : t)).join(" "), files.join(" + ") || "(marker)"]);
}
// ---- score (STORY sound column; shot times from timing.json). ONE bed at a time (+ the pulse), each cut at a shot time.
//   The beds are rhythmic (harp plucks), so the mix is mostly bed + voice; the planned silences carry ONE held low string
//   (hs-low-strings, quiet section) at HELD gain, tuned so the window RMS lands near -36 dBFS (>= -40 required).
const END_M = BLACK;   // the score is cut here
const HELD = 0.12;     // gain of the held low string inside the planned silences
M("sb-tense", 0, S[5] + 0.3, 0.7, 0.05, 0.3, 0);                                      // 1-4 arpa llanera + cuatro + low strings from 0.0
M("cl-strings", S[5], S[7], 0.3, 0.3, 0.1, 0);                                        // 5-6 the run: strings under the pulse cue
M("sb-tense", S[7], S[9], 0.55, 0.3, 0.4, 1);                                         // 7-8 harp again, low (the loud whistle is on top)
M("sb-warm", S[9] - 0.1, S[10] + 0.8, 0.7, 0.4, 0.8, 0);                              // 9 warm harp
M("hs-low-strings", S[10], S[11], 0.5, 0.8, 0.4, 0, "", 0);                           // 10 low strings
M("sb-dread", S[11], S[13], 0.45, 0.5, 0.6, 0);                                 // 11-12 whistle fading, dread rises under it
M("hs-low-strings", S[13] - 0.5, S[14] + 0.3, HELD, 0.5, 0.4, 0, "", 14);             // 13 creak + SILENCE: a held low string only
M("sb-dread", S[14], S[16], 0.55, 0.2, 0.4, 1);                                       // 14-15 thud, the bones
M("sb-dread", S[16], S[20], 0.45, 0.4, 0.4, 0, "", 6);                                // 16-19 clacks over a dread bed
M("cl-pulse", S[20] + 0.4, S[25], 0.5, 0.4, 0.1, 0);                                  // 20-24 faster clacks: the pulse starts
M("sb-dread", S[20], S[23], 0.4, 0.4, 0.4, 1, "", 8);
M("cl-strings", S[23], S[25], 0.45, 0.6, 0.05, 0); M("cl-swell", S[24], S[25], 0.4, 0.8, 0.05, 0);   // 23-24 building to the plate
M("hs-low-strings", S[25] - 0.05, S[28] + 0.1, HELD, 0.1, 0.5, 0, "", 13.5);          // 25-27 SILENCE: one held low string, to the whistle's return
M("sb-dread", S[28], S[30], 0.3, 0.6, 0.3, 1, "", 14);                               // 28-29 faint whistle under, dread
M("cl-rise", S[30] - 0.8, END_M, 0.3, 0.8, 0.18, 0);                                 // 30 the shadow bends down: rising to the cut
const k = ins.length / 2;
// master: premaster (float) -> two-pass loudnorm I=-14 TP=-1.5 (linear), then a peak trim if the true peak is still over -1.5
const pre = `${OUT}/premaster.wav`;
const graph = f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,highpass=f=80,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)}[out]`;   // highpass 80 Hz: the beds are bass-heavy and eat the loudnorm headroom
ff(...ins, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", pre);
const m1 = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", pre, "-af", "loudnorm=I=-14:TP=-1.5:print_format=json", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const mj = JSON.parse(m1.slice(m1.lastIndexOf("{"), m1.lastIndexOf("}") + 1));
const norm = `loudnorm=I=-14:TP=-1.5:measured_I=${mj.input_i}:measured_TP=${mj.input_tp}:measured_LRA=${mj.input_lra}:measured_thresh=${mj.input_thresh}:offset=${mj.target_offset}:linear=true`;
let trim = 0;
for (let pass = 0; pass < 3; pass++) {
  ff("-i", pre, "-af", `${norm},volume=${trim}dB`, "-ar", "44100", "-ac", "1", mixPath);
  const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const tp = parseFloat((e.slice(e.lastIndexOf("Summary:")).match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1]);
  if (tp <= -1.55) break;
  trim -= tp + 1.55;
}
console.log("mix", mixPath, `${dur(mixPath).toFixed(2)} s`, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present", `(trim ${trim.toFixed(2)} dB)`);
// ---- tables
console.log("\nCUES (id | times | files)"); for (const r of cueRows) console.log(" ", r.join(" | "));
console.log("\nWHISTLE (shot | start | level | notes) source", WH.file, "pitch", WH.hz, "Hz; loud 0 dB = FAR, soft -8, almostGone -16, faint -20 = RIGHT HERE");
for (const r of WROWS) console.log(" ", r.join(" | "), `| ${LEVEL_DB[r[2]]} dB`);
console.log("\nLINES (id, speaker, at, end)"); for (const id of ORDER) { const l = LINE[id]; console.log(" ", id, l.spk, l.at.toFixed(2), l.end.toFixed(2), GRAN[id] ? `x${GRAN[id]}` : "", TR[id] ? `trim ${TR[id]}` : ""); }
// ---- checks
const x = pcm(mixPath), win = 0.5;
const rms = (a, b) => { let s = 0, n = 0; for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return db(Math.sqrt(s / Math.max(1, n))); };
const rows = [];
for (let t = 0; t + win <= BLACK + 1e-6; t += win) rows.push([t, rms(t, t + win)]);
const PLAN = [[33.4, 35.7], [67.5, 73.7]];   // planned silences (shot 13, shot 25): the held low string must stay >= -40
const inPlan = (t) => PLAN.some(([a, b]) => t >= a - 0.01 && t + win <= b + 0.01);
const lows = rows.filter(([t, d]) => d < -45 && !inPlan(t));
const minW = rows.filter(([t]) => !inPlan(t)).reduce((m, r) => (r[1] < m.db ? { db: r[1], t: r[0] } : m), { db: 99, t: 0 });
console.log(`\nRMS ${win} s windows 0.0-${BLACK}: minimum outside the planned silences = ${minW.db.toFixed(1)} dBFS at ${minW.t.toFixed(1)} s; windows below -45: ${lows.length ? lows.map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(1)}`).join(" ") : "none"}`);
for (const [a, b] of PLAN) { const p = rows.filter(([t]) => t >= a - 0.01 && t + win <= b + 0.01); console.log(`planned silence ${a}-${b}: min ${Math.min(...p.map((r) => r[1])).toFixed(1)} dBFS (needs >= -40): ${p.map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(0)}`).join(" ")}`); }
console.log(`after black ${BLACK}-${DUR}: last si note window 84.15-84.45 RMS ${rms(84.15, 84.45).toFixed(1)} dBFS, ${BLACK + 0.2}-${DUR} (silence) ${rms(BLACK + 0.2, DUR).toFixed(1)} dBFS`);
// whistle levels measured back (the rule: loud far, faint near): a stem of only the whistle inputs of one level, through the same
// filters, premaster gain; the loudest 0.18 s note window in dBFS, then relative to the loud (0 dB) stem
console.log("\nWHISTLE levels measured on stems (loudest note window, premaster dBFS, and dB re loud; master gain is common):");
const stemDb = (lvl) => {
  const idx = WIDX.filter((w) => w.lvl === lvl).map((w) => w.k); if (!idx.length) return null;
  const args = [], fl = [];
  idx.forEach((kk, j) => { args.push("-i", ins[kk * 2 + 1]); fl.push(f[kk].replace(`[${kk}:a]`, `[${j}:a]`).replace(`[a${kk}]`, `[a${j}]`)); });
  const g = fl.join(";") + ";" + idx.map((_, j) => `[a${j}]`).join("") + `amix=inputs=${idx.length}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)}[o]`;
  ff(...args, "-filter_complex", g, "-map", "[o]", "-ar", "8000", "-ac", "1", "-c:a", "pcm_f32le", `${OUT}/stem-${lvl}.wav`);
  const y = pcm(`${OUT}/stem-${lvl}.wav`), n = Math.round(0.18 * SR); let mx = 0;
  for (let i = 0; i + n <= y.length; i += n >> 1) { let q = 0; for (let j = i; j < i + n; j++) q += y[j] * y[j]; mx = Math.max(mx, q / n); }
  return 10 * Math.log10(mx);
};
const ref = stemDb("loud");
for (const lvl of ["loud", "soft", "almostGone", "faint"]) { const v = stemDb(lvl); if (v !== null) console.log(`  ${lvl.padEnd(10)} ${v.toFixed(1)} dBFS  ${(v - ref).toFixed(1)} dB re loud (target ${LEVEL_DB[lvl]})`); }
// the whole-mix window around each whistle start, for context only (score + voice + sfx included)
for (const w of C.whistle) { const a = w.notes?.[0] ?? w.notes_from ?? w.last_note_si[0]; console.log(`  shot ${w.shot} ${w.level} ${a}: mix window ${a}-${(a + 1.4).toFixed(2)} ${rms(a, a + 1.4).toFixed(1)} dBFS`); }
// voice ends
const vend = (id) => { const v = pcm(`${OUT}/vo/${id}.wav`, TR[id] ? ["-af", `atrim=start=${TR[id]},asetpts=PTS-STARTPTS`] : []), n = Math.round(0.02 * SR); let last = 0; for (let i = 0; i + n <= v.length; i += n) { let s = 0; for (let j = i; j < i + n; j++) s += v[j] * v[j]; if (db(Math.sqrt(s / n)) > -45) last = i + n; } return last / SR; };
let vfail = 0;
for (let i = 0; i < ORDER.length; i++) {
  const a = LINE[ORDER[i]], nx = ORDER.slice(i + 1).map((q) => LINE[q]).find((q) => q.spk === a.spk);
  a.act = a.at + vend(a.id);
  if (nx) { const gap = nx.at - a.act; if (gap < 0.15) { vfail++; console.log(`VOICE OVERLAP ${a.id} voiced end ${a.act.toFixed(2)} -> ${nx.id} at ${nx.at.toFixed(2)} (gap ${gap.toFixed(2)})`); } }
}
console.log(`voices: ${vfail ? vfail + " same-speaker gaps under 0.15 s" : "every line's voiced end + 0.15 s is before the next line of the same speaker"}`);
const eb = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const sum = eb.slice(eb.lastIndexOf("Summary:"));
console.log("loudness:", (sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], "LUFS; true peak:", (sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1], "dBTP (limit -1.5)");
