// The sound mix for mp-draft2 + mp-draft3 (story v2): voices (times from mp.mjs) + library orchestral beds (assets/music/ai, no synth, no hum,
// no drone) + the mp-* generated takes + library sfx.   node storyboards/series/legend/mano-peluda/mp-mix.mjs out/legend-mano/mix.wav
// Score map (SHOTS-v2.md): 0-10 s pizzicato + a timpani pulse under the fingertip taps; beat 3 a low horn note; beat 5 near silence
// (one tk); beat 6 a brass hit on "grabbed"; beat 7 strings + timpani at full tension; beat 8 release; beat 9 soft strings; beat 10
// cut to silence; beats 11-12 low strings creeping up, ALL SOUND OUT 0.5 s before the last word, the last hit on the hard cut.
// Every bed ducks under the voice. Jonny judges all of it by ear.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { LINE, DUR, BEAT, TIMELINE, TAPS, LATE_TAPS, DRUM_HITS, WDt as w, WEt as we } from "./mp.mjs";
const OUT = "out/legend-mano", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => { const p = `assets/${d}/ai/manifest.json`; return existsSync(p) ? JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds : []; };
const MUS = man("music"), SFX = man("sfx"), missing = [];
const pick = (arr, dir, id, k = 0) => { const m = arr.find((s) => s.id === id); if (m && m.files.length) return `assets/${dir}/ai/${m.files[k % m.files.length]}`; missing.push(id); return null; };
const STAT = new Map();
const stat = (file) => { if (!STAT.has(file)) { const o = spawnSync("ffmpeg", ["-v", "info", "-i", file, "-af", "volumedetect", "-f", "null", "-"], { encoding: "utf8" }).stderr; STAT.set(file, { mean: +(/mean_volume: (-?[\d.]+)/.exec(o)?.[1] ?? -20), max: +(/max_volume: (-?[\d.]+)/.exec(o)?.[1] ?? -1) }); } return STAT.get(file); };
// levels in dB: { pk } = peak level as played, a number = mean level (beds). The voice sits at about -15 mean / -2 peak.
const gn = (file, spec) => { if (!file) return 0; const q = stat(file), db = typeof spec === "number" ? spec - q.mean : spec.pk - q.max; return +(10 ** (db / 20)).toFixed(4); };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const at = (id) => LINE[id].at, en = (id) => LINE[id].end, B = (n) => BEAT[n], S = (id) => TIMELINE.find((s) => s.id === id).at;
// ALL SOUND OUT: no cue may sound inside a stop window (the voice still does); a cue that runs into one is cut at its start (60 ms fade)
const STOPS = [[B(10).at + 0.05, B(10).at + 1.4], [w("L10", "out") - 0.5, w("L10", "out") - 0.03]];   // beat 10 cut to silence; out 0.5 s before the last word, the hit on "out"
const room = (t0, len) => { let L = len; for (const [a, b] of STOPS) { if (t0 >= a && t0 < b) return 0; if (t0 < a && t0 + L > a) L = a - t0; } return L; };
const once = (file, t0, gain, len, fo = 0.3, fi = 0.004) => { const L = room(t0, len); if (!file || L < 0.05) return; const cut = L < len - 1e-6; add(file, t0, gain, `atrim=0:${L.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, L - (cut ? 0.06 : fo)).toFixed(3)}:d=${Math.min(cut ? 0.06 : fo, L)},`); };
const voice = (ln) => {
  const fl = `${OUT}/vo/${ln.id}.wav`; if (!existsSync(fl)) { missing.push(ln.id); return; }
  if (!ln.cuts.length) { add(fl, ln.at, 1.0); return; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, 1.0, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); o += (a < 1e8 ? a : 0) - pos; pos = b; }
};
for (const ln of Object.values(LINE)) voice(ln);
// ducking: -depth dB from 0.12 s before a line until 0.4 s after it
const WIN = Object.values(LINE).map((l) => [l.at, l.end]);
const duck = (a, b, depth) => { const g = 10 ** (-depth / 20), tm = WIN.filter(([x, y]) => y + 0.4 > a && x - 0.12 < b).map(([x, y]) => `clip((t-${(x - 0.12).toFixed(3)})/0.12,0,1)*clip((${(y + 0.4).toFixed(3)}-t)/0.4,0,1)`); return tm.length ? `,volume=eval=frame:volume='1-${(1 - g).toFixed(3)}*min(1,${tm.join("+")})'` : ""; };
const bed = (file, a, b, db, o = {}) => {
  if (!file) return; const len = room(a, b - a); if (len < 0.1) return; const cutS = len < b - a - 1e-6, fi = o.fi ?? 0.5, fo = cutS ? 0.06 : (o.fo ?? 0.5), off = o.off ?? 0;
  ins.push("-i", file); const i = ins.length / 2 - 1, src = o.loop ? `aloop=loop=-1:size=2e9,atrim=0:${len.toFixed(3)}` : `atrim=${off}:${(off + len).toFixed(3)},asetpts=PTS-STARTPTS`;
  f.push(`[${i}:a]${src},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${gn(file, db)},adelay=${Math.round(Math.max(0, a) * 1000)}:all=1${o.duck === 0 ? "" : duck(a, a + len, o.duck ?? 7)}[a${i}]`);
};
const pk = (file, db, t, len, fo, fi) => once(file, t, gn(file, { pk: db }), len, fo, fi);
// a sting: the file's onset (~1.0 s in for the hit takes) lands on t
const sting = (file, t, db, len, fo = 1.0, skip = 0.8, onset = 1.0) => { const t0 = t - (onset - skip), L = room(t0, len); if (!file || L < 0.05) return; add(file, t0, gn(file, { pk: db }), `atrim=${skip}:${(skip + L).toFixed(2)},asetpts=PTS-STARTPTS,afade=t=in:d=0.03,afade=t=out:st=${Math.max(0, L - fo).toFixed(2)}:d=${Math.min(fo, L)},`); };
const M = (id, k = 0) => pick(MUS, "music", id, k), F = (id, k = 0) => pick(SFX, "sfx", id, k);

// ================= 0-2 THE OPENING (0-10 s): pizzicato + a soft timpani pulse under the fingertip taps; one low note on the name
bed(M("sd-pizz", 0), 0, B(3).at + 0.3, -30, { loop: true, fi: 0.05, fo: 0.6 });
bed(M("wl-pulse", 0), 0.4, B(3).at + 0.2, -34, { fi: 1.0, fo: 0.6 });
TAPS.forEach((t, i) => pk(F("mp-tile-tap", i), t < B(2).at ? -21 - (i % 3) : -17, t, 0.35, 0.12, 0.001));
sting(M("wl-note", 0), w("L02", "la"), -20, 3.2, 1.6, 0.0, 0.0);
pk(F("mp-fringe", 0), -28, S("2b") + 0.2, 2.5, 0.8);
// ================= 3: the stakes: a low horn note under "drags you under the bed"; the fringe swish; the touch
pk(F("mp-tile-tap", 3), -24, we("L03", "foot"), 0.3, 0.1, 0.001);
sting(M("wl-note", 0), w("L03", "drags"), -22, 3.6, 1.8, 0.0, 0.0);
bed(M("wl-creep", 0), B(3).at - 0.2, B(5).at, -32, { loop: true, fi: 0.6, fo: 0.6 });
pk(F("mp-fringe", 1), -24, S("3b") + 0.1, 2.2, 0.8);
// ================= 4-5: Valeria sees it; calm, near silence, one tk on the tile
pk(F("mp-rustle", 1), -28, S("5a") + 0.3, 2.6, 0.8, 0.2);
pk(F("mp-tile-tap", 5), -22, S("5b") + 0.6, 0.3, 0.1, 0.001);
// ================= 6: the brass hit on "grabbed", the yank (cloth rasp), he slides (rustle, mattress creak)
sting(M("wl-hit", 0), w("L06", "grabbed") + 0.02, -12, 1.6, 0.6);
pk(F("dr-cloth-rasp", 0), -22, w("L06", "grabbed") + 0.08, 1.0, 0.4);
pk(F("mp-rustle", 2), -20, S("6b") + 0.05, 1.6, 0.5);
pk(F("dr-mattress-creak", 0), -24, S("6b") + 0.3, 1.0, 0.4);
// ================= 7: strings + timpani at full tension under the lunge and the tug; the beds judder
bed(M("sd-fire", 0), B(6).at + 1.2, B(8).at + 0.3, -29, { fi: 0.4, fo: 0.4 });
bed(M("wl-swell", 0), S("7a"), B(8).at + 0.4, -30, { fi: 0.3, fo: 0.4 });
pk(F("mp-rustle", 0), -21, S("7a") + 0.2, 1.8, 0.5);
pk(F("dr-mattress-creak", 0), -22, S("7c") + 0.1, 1.2, 0.4);
pk(F("dr-cloth-rasp", 1), -22, S("7c") + 0.5, 1.0, 0.4);
// ================= 8: the sock snaps off (rasp), the hand scurries into the dark (fast taps going away), the release
pk(F("dr-cloth-rasp", 0), -20, we("L08", "off") - 0.15, 0.8, 0.3);
LATE_TAPS.filter((q) => q.shot === "8b").forEach((q, i, a) => pk(F("mp-tile-tap", i + 2), -22 - 10 * i / Math.max(1, a.length - 1), q.t, 0.3, 0.1, 0.001));
pk(F("mp-fringe", 2), -24, S("8b") + 0.5, 1.6, 0.6);
bed(M("wl-relief", 0), S("8c") - 0.2, B(10).at, -29, { fi: 0.4, fo: 0.5 });
// ================= 9: soft strings, the tuck (rustle)
pk(F("mp-rustle", 1), -27, S("9a") + 0.4, 1.6, 0.5);
// ================= 10 (silence, then): the blanket starts to slide (a slow rustle); 11-12 low strings creep up; out before the last word
pk(F("mp-rustle", 3), -26, B(10).at + 1.5, 2.6, 0.8, 0.6);
bed(M("cl-high", 0), B(11).at - 0.2, DUR, -30, { fi: 1.0, fo: 0.06 });
bed(M("wl-creep", 0), B(11).at + 0.4, DUR, -32, { fi: 1.0, fo: 0.06 });
pk(F("mp-rustle", 2), -24, S("11b") + 0.1, 1.6, 0.5);
sting(M("wl-hit", 0), w("L10", "out") + 0.0, -11, 1.0, 0.06);
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5,atrim=0:${DUR.toFixed(2)},afade=t=out:st=${(DUR - 0.03).toFixed(2)}:d=0.03[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath], { maxBuffer: 1 << 26 });
console.log("mix", mixPath, "inputs", k, "dur", DUR, missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "all sounds present");
