// Sound mix for The empty seat: voices + the score (sound/score.py) + real effects -> mix at the board's 1x clock.
//   python3 storyboards/series/legend/year-walk/make-timing.py                      (voices + timing.json; when a voice arrives)
//   node storyboards/series/legend/year-walk/year-walk-mix.mjs [out.wav]            ONE command: re-builds the score
//        itself when timing.json changed (about 15 s, needs out/instruments/vsco + vcsl), then mixes (about 1-2 min).
// Silence is the instrument: she makes no sound at night, every small noise is big. One low church bell is the signature
// (the same stroke at every timing.bells time). Everything is placed from timing.json (shot starts, framings, bells, pats,
// word times), never from a typed absolute time. Lines with no wav yet (timing.draft) keep their slot and drop in later.
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness; all measured. Files come through shelf().
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJtext = readFileSync(D + "timing.json", "utf8"), TJ = JSON.parse(TJtext);
const [mixPath = "/mnt/project-files/videos/folklore-legend/year-walk/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/legend-year-walk/sound"; mkdirSync(TMP, { recursive: true });
// the score follows timing.json: rebuilt when the hash differs
let sc0 = null; try { sc0 = JSON.parse(readFileSync(D + "sound/score.json", "utf8")); } catch {}
if (!sc0 || sc0.timing !== createHash("sha1").update(TJtext).digest("hex")) {
  console.log("timing.json moved: building the score ...");
  const r = spawnSync("nice", ["-n", "19", "python3", D + "sound/score.py", "out/instruments"], { stdio: "inherit" }); if (r.status) throw new Error("score.py failed");
}
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => (SH[n].framings?.find((f) => f[0] === k)?.[1] ?? SH[n].t0) + s;
const W = (id, word, s = 0) => { const w = TJ.lines[id].words.find((v) => v[0].toLowerCase().startsWith(word.toLowerCase())); if (!w) throw new Error(`${id}: no word ${word}`); return w[1] + s; };
const WE = (id, word, s = 0) => { const w = TJ.lines[id].words.find((v) => v[0].toLowerCase().startsWith(word.toLowerCase())); return w[2] + s; };
const BELL = TJ.bells, PAT = TJ.pats;
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), lv = new Map(), silent = new Set();
const level = (file, pre, a = 0, len = 0) => {
  const key = [file, pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a ? ["-ss", String(a)] : []), "-i", file, ...(len ? ["-t", String(len)] : []), "-af", `${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  if (!/max_volume/.test(t)) throw new Error(`level: ${file} ${pre}\n${t.slice(-600)}`);
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-91"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o);
  if (o.peak < -60) silent.add(`${file}@${a}`); return o;
};
// ---- voices (a line with no wav yet keeps its slot: LINE.pending)
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at), NOVOICE = new Set(["L15"]);   // L15 = her sigh, a real breath, not a voice take
for (const id of ORDER) {
  const L = TJ.lines[id], p = `out/legend-year-walk/vo/${id}.wav`, have = !NOVOICE.has(id) && existsSync(p);
  LINE[id] = { id, spk: L.who, at: L.at, end: have ? L.at + dur(p) : L.at + L.dur, have, p };
}
const ins = [], f = [], rows = [];
const add = (file, t0, chain, to = ins) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1;
  f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : ""},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`);
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`;
const VOX = { N: [0.8, "equalizer=f=3000:t=q:w=1:g=1.5,"], G: [0.6, "equalizer=f=2800:t=q:w=1:g=1.5,"], A: [0.6, "equalizer=f=3000:t=q:w=1:g=2,"], E: [0, ""] };
for (const id of ORDER) {
  if (!LINE[id].have) continue;
  const p = LINE[id].p, [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""];
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.92:level=false`);
}
const NV = ins.length / 2;                        // inputs 0..NV-1 are the voices bus (the sigh and the soft air are added to it too, below)
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a - 0.2 && l.at < b + 0.2).map((l) => `min(clip((t-${(l.at - a - 0.16).toFixed(2)})/0.14,0,1),clip((${(l.end - a + 0.24).toFixed(2)}-t)/0.24,0,1))`);

// ---- the score (already on the board clock); steps back under every line
const SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8"));
{ const sp = speech(0, DUR), g = lin(-2.5) / SC.scale, dip = 8;
  add(D + "sound/score.ogg", 0, `volume='${g.toFixed(4)}*(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${sp.join("+")}))':eval=frame`); }
const NS = ins.length / 2;                        // inputs NV..NS-1: the score

// ---- one sound: peak in dBFS, its loudest moment at t (shelf: quiet lead-in skipped)
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, stop = 0, on = false, to = null } = {}) => {
  const s = shelf(id, take), file = s.file, skip = s.skip, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1;
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${skip},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`);
  rows.push([id, t.toFixed(2), `${db}`]); if (to) to.push(ins.length / 2 - 1);
};
// one slice of a file (from `ss`, `len` long), its start at t
const cut = (id, take, ss, t, db, len, pre = "", fo = 0.08) => {
  const file = shelf(id, take).file, m = level(file, pre, ss, len);
  add(file, t, `atrim=start=${ss},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=0.004,afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(db - m.peak).toFixed(2)}dB`);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// a bed with no loop: chunks of different takes / offsets, crossfaded; db = mean
let bedK = 0;
const bed = (src, a, b, db, { pre = "", fi = 0.3, fo = 0.3 } = {}) => {
  if (b - a < 0.1) return;
  const X = 0.6, chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = src[(bedK + i) % src.length], s = shelf(id, take), L = s.sec, want = Math.min(b - t, L - 0.2), ss = Math.max(0, Math.min(L - want - 0.1, ((bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))));
    chunks.push([s.file, ss, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB`);
  });
  bedK++; rows.push(["bed " + src[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};
// the sound of steps: find the step onsets of a take (energy jumps), then lay one slice per step at the given times
const pcm = (p, extra = [], sr = 16000) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const ONS = {};
const onsets = (id, take) => ONS[id + take] ??= (() => {
  const x = pcm(shelf(id, take).file, ["-af", "highpass=f=120"], 8000), w = 80, e = []; for (let i = 0; i + w <= x.length; i += w) { let s = 0; for (let k = i; k < i + w; k++) s += x[k] * x[k]; e.push(s / w); }
  const m = Math.max(...e), o = []; let last = -9;
  for (let i = 2; i < e.length - 1; i++) { const t = i * w / 8000; if (e[i] > m * 0.08 && e[i] > 4 * Math.max(e[i - 2], 1e-9) && e[i] >= e[i + 1] * 0.5 && t - last > 0.3) { o.push(Math.max(0, t - 0.03)); last = t; } }
  return o;
})();
let stepK = 0;
const stepAt = (t, db, { id = "steps-snow-real", take = 1, len = 0.4, pre = "" } = {}) => { const o = onsets(id, take); if (!o.length) return; const ss = o[stepK++ % o.length]; cut(id, take, ss, t - 0.03, db, len, pre, 0.15); };
const stepsAt = (ts, db, opt) => ts.forEach((t) => stepAt(t, db, opt));

// ==== THE PAT: ONE recording (a hand on dry wood, close), used at every timing.pats; onset at sample 0
const PATF = `${TMP}/pat.wav`;
const onset = (p) => { const a = pcm(p, [], 44100); let m = 0; for (const v of a) m = Math.max(m, Math.abs(v)); return a.findIndex((v) => Math.abs(v) > 0.2 * m) / 44100; };
const trimOn = (file, pre, out) => { ff("-i", file, "-af", pre, "-ar", "44100", "-ac", "1", `${TMP}/raw.wav`); ff("-i", `${TMP}/raw.wav`, "-af", `atrim=start=${Math.max(0, onset(`${TMP}/raw.wav`) - 0.001).toFixed(4)},asetpts=PTS-STARTPTS`, out); };
trimOn(shelf("thump-wood", 1).file, "lowpass=f=1500,highpass=f=90,atrim=0:0.2,afade=t=out:st=0.08:d=0.12", `${TMP}/p1.wav`);
trimOn(shelf("hand-pat", 1).file, "highpass=f=250,atrim=0:0.2,volume=6dB,afade=t=out:st=0.1:d=0.1", `${TMP}/p2.wav`);
ff("-i", `${TMP}/p1.wav`, "-i", `${TMP}/p2.wav`, "-filter_complex", "[0:a]volume=1[a];[1:a]volume=0.5[b];[a][b]amix=inputs=2:normalize=0:duration=longest,aecho=1:0.8:23:0.12,atrim=0:0.26,afade=t=out:st=0.14:d=0.12", "-ar", "44100", "-ac", "1", PATF);
const MARK = [];   // copies of every bell and pat on a stem of their own: their onsets are measured there (not hidden by an earlier ring)
const patAt = (t, db) => { const m = level(PATF, ""); add(PATF, t - 0.001, `volume=${(db - m.peak).toFixed(2)}dB`); add(PATF, t - 0.001, `volume=${(db - m.peak).toFixed(2)}dB`); MARK.push(ins.length / 2 - 1); rows.push(["PAT", t.toFixed(3), `${db}`]); };

// ==== THE BELL: one real church-bell stroke at every timing.bells time (the far ones are the same stroke, filtered and soft)
const BELLF = `${TMP}/bell.wav`; trimOn(shelf("church-toll", 1).file, "highpass=f=40", BELLF); const BELLD = dur(BELLF);   // onset at sample 0
const bellAt = (t, db, stop, { pre = "", fo = 0.3 } = {}) => {
  const L = Math.min(BELLD, stop - t); if (L <= 0.02) return; const m = level(BELLF, pre, 0, L), fd = Math.min(fo, L);
  for (let c = 0; c < 2; c++) add(BELLF, t - 0.001, `${pre}atrim=0:${L.toFixed(3)},afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`); MARK.push(ins.length / 2 - 1); rows.push(["BELL", t.toFixed(3), `${db}`]);
};
const allBells = Object.entries(BELL).flatMap(([sh, ts]) => ts.map((t) => [+sh, t])).sort((a, b) => a[1] - b[1]);

// ---- BEDS: only real wind and fire; no hum
const HP = "highpass=f=250,";
bed([["fire-crackle", 0], ["fire-crackle", 1]], S(4), E(5), -45, { pre: HP, fi: 0.05, fo: 0.2 });
bed([["clock-tick-real", 0]], S(4, 0.3), E(5), -40, { pre: "highpass=f=300,", fi: 0.05, fo: 0.15 });
bed([["wind-gust", 0], ["wind-leaves", 0]], S(6), S(7, 0.85), -45, { pre: HP, fi: 0.3, fo: 0.25 });
bed([["wind-grass", 0]], S(12), BELL["15"][0] - 0.02, -45, { pre: HP, fi: 0.4, fo: 0.03 });
bed([["iz-birds", 0], ["s2-larks", 0], ["iz-birds", 1]], S(26), S(28, 0.4), -37, { fi: 0.15, fo: 0.8 });
bed([["campfire-crackle", 1], ["fire-crackle", 0]], S(29), PAT["30"][0] - 0.02, -47, { pre: HP, fi: 0.1, fo: 0.02 });

// ==== 1: the bell, all heads turn right round in 5 jerks (neck wood + ice), then nothing
bellAt(BELL["1"][0], -6, S(2, -0.04), { fo: 0.25 });
one("ice-crack-real", BELL["1"][0] + 0.02, -12, 1.0, { take: 1, fo: 0.4 });
[0, 0.115, 0.23, 0.345, 0.46].forEach((s, i) => one("ax-creak", BELL["1"][0] + 0.03 + s, -17 + (i % 2), 0.35, { take: i, pre: rate(0.82), fo: 0.12 }));
// ==== 2: her heart; the ear glides in (stiff ice-wood), frost crumbs
const EAR = W("L02", "but", 0.05);
[0.45, 1.3, 2.0, 2.55].forEach((s, i) => one("heartbeat", S(2, s), -10 + i * 0.7, 0.7, { take: i % 3 }));
one("yo-ice-creak", EAR, -13, 0.55, { take: 1, pre: rate(0.85), fo: 0.2 }); one("iz-grainfall", EAR + 0.5, -24, 0.6, { take: 0, fo: 0.2 });
// ==== 3: mittens on her mouth; the grey hand strokes the dry plank, left, right, stops
one("leather-rub", S(3, 0.2), -22, 0.5, { pre: "highpass=f=150,", fo: 0.15 }); one("cloth-flap", S(3, 0.25), -26, 0.4, { fo: 0.15 });
cut("hands-rub-real", 0, 0.4, F(3, "B", 0.35), -17, 0.5, "highpass=f=300,", 0.15); cut("hands-rub-real", 1, 1.6, F(3, "B", 1.0), -15, 0.45, "highpass=f=300,", 0.15);
// ==== 4: his cough, the mitten patted twice (wool); the clock and the fire are the beds
cut("vl-sheet-slide", 0, 1.0, S(4, 0.15), -26, 0.7, "", 0.25); one("hand-pat", S(4, 1.15), -22, 0.4, { take: 2, pre: "lowpass=f=1500," }); one("hand-pat", S(4, 1.55), -21, 0.4, { take: 1, pre: "lowpass=f=1500," });
one("cough-sick", S(4, 2.2), -13, 1.3, { take: 1, fo: 0.2 });
// ==== 5: the cough stops when Grandma's eyes close, and comes back
const CS = WE("L05", "child", 0.2);
one("cough-sick", W("L05", "Through", -0.5), -23, 1.2, { take: 0, fo: 0.2, stop: W("L05", "Through", 0.6) }); cut("cloth-flap", 0, 2.0, S(5, 2.0), -28, 0.4, "", 0.15);
one("cough-sick", CS + 0.5, -15, 1.3, { take: 0, fo: 0.2 }); one("chair-moan", S(5, 0.3), -33, 0.9, { pre: rate(0.7), fo: 0.3 });
// ==== 6: boots in snow, iron through snow (faster than her)
const STEP = 0.56; for (let t = S(6, 0.1), i = 0; t < E(6) - 0.15; t += STEP, i++) stepAt(t, -15 - (i % 2), { take: 4 });
bed([["kr-chain-snow", 3]], S(6, 0.85), E(6), -36, { pre: "highpass=f=150,", fi: 0.15, fo: 0.05 });
// ==== 7: the young fir sawn through, it falls with a puff; the wind stops; the circle in the snow; sink
const FALL = S(7, 0.9);
cut("saw-wood", 0, 1.1, S(7, 0.1), -9, 0.65, "highpass=f=200,", 0.1); one("ax-creak", S(7, 0.55), -17, 0.5, { take: 0, pre: rate(0.7), fo: 0.2 }); one("branch-crack", S(7, 0.62), -10, 0.5, { take: 0, fo: 0.15 });
one("s2-sand-burst", FALL, -9, 0.5, { take: 3, pre: rate(0.85) }); one("wood-clatter", FALL + 0.05, -17, 0.8, { take: 1, fo: 0.3 }); one("sack-thump", FALL, -14, 0.4, { take: 0, pre: "lowpass=f=700," });
const SINK = E(7) - 0.3;
cut("kr-chain-snow", 1, 0.6, F(7, "B"), -22, SINK - F(7, "B"), "highpass=f=120,", 0.02);
// ==== 8: snow explodes, drum (score), embers open head to tail
const BURST = S(8, 0.12);
one("s2-sand-burst", BURST, -4, 1.0, { take: 3, pre: rate(0.7), fo: 0.4 }); one("s2-sand-burst", BURST + 0.08, -8, 0.9, { take: 1, pre: rate(0.6), fo: 0.4 });
one("stone-crush", BURST + 0.12, -12, 1.8, { fo: 0.8, pre: "lowpass=f=2500," }); one("sack-thump", BURST + 0.1, -5, 0.5, { take: 1, pre: "lowpass=f=600," });
one("pig-grunt", S(8, 0.75), -16, 0.55, { take: 3, pre: rate(0.7) }); one("kr-breath-wet", S(8, 1.0), -17, 1.3, { take: 2, fo: 0.4 });
cut("campfire-crackle", 1, 1.0, S(8, 0.9), -24, 1.5, "", 0.4); one("sand-throw", S(8, 0.35), -17, 0.8, { take: 0, fo: 0.4 }); one("sand-throw", S(8, 0.7), -20, 0.8, { take: 1, fo: 0.4 });
// ==== 9: the breath of the beast; one inhale in her throat; the bite
for (const [i, [take, ss]] of [[0, 1.6], [2, 0.9], [3, 0.6]].entries()) cut("kr-breath-wet", take, ss, S(9, 0.0 + i * 1.0), -13 - i, 1.15, "highpass=f=70,", 0.35);
one("pig-snort", S(9, 0.6), -22, 0.8, { take: 0, fo: 0.3 });
one("gasp", S(9, 0.9), -22, 0.6, { take: 1, fo: 0.2 }); const BITE = W("L08", "kills", 0.12);
one("teeth-snap", BITE, -9, 0.35, { fo: 0.1 }); one("cloth-flap", BITE, -26, 0.3, { fo: 0.1 });
// ==== 10: roar (pig scream + bear low, layered), snow off all the trees, then her nose
const R = S(10, 0.0);
one("kr-roar", R + 0.05, -2, 1.1, { take: 1, fo: 0.15, stop: F(10, "B") }); one("pig-squeal", R + 0.05, -5, 1.1, { take: 0, pre: rate(1.05), fo: 0.15, stop: F(10, "B") });
one("bear-growl", R, -6, 1.1, { take: 2, pre: rate(0.8), fo: 0.15, stop: F(10, "B") });
cut("cloth-flap", 0, 0.2, R + 0.1, -13, 0.9, "highpass=f=200,", 0.2);
[0.12, 0.3, 0.52, 0.75, 0.95].forEach((s, i) => one("sand-throw", R + s, -13 - i, 0.9, { take: i % 3, fo: 0.4, stop: F(10, "B") + 0.4 }));
[0.2, 0.65, 1.1].forEach((s, i) => one("s2-sand-burst", F(10, "B", s), -22, 0.6, { take: i, pre: rate(0.7), fo: 0.3 }));
cut("sniff-real", 1, 1.9, F(10, "B", 0.7), -15, 0.5, "highpass=f=200,", 0.12); cut("sniff-real", 1, 2.2, F(10, "B", 1.1), -17, 0.5, "highpass=f=200,", 0.12);
// ==== 11: embers go out one by one, snow closes, the mitten frosts; the first far bell
[0, 0.16, 0.32, 0.5, 0.7, 0.9].forEach((s, i) => cut("campfire-crackle", 1, 0.5 + 0.2 * i, S(11, 0.05 + s), -22 - 2 * i, 0.3, "highpass=f=1500,", 0.1));
one("s2-sand-burst", S(11, 0.5), -14, 1.0, { take: 2, pre: rate(0.7), fo: 0.5 }); one("sand-hiss", S(11, 0.75), -26, 1.0, { take: 0, fo: 0.5 }); one("iz-woodtick", F(11, "A", 0.9), -24, 0.3, { take: 0 });
cut("cloth-wring", 0, 0.3, F(11, "B", 0.05), -22, 0.6, "", 0.2); cut("yo-frost", 0, 0.1, F(11, "B", 0.3), -25, 0.7, "", 0.25);
bellAt(BELL["11"][0], -16, BELL["12"][0] - 0.05, { pre: "lowpass=f=2200,", fo: 0.5 });
// ==== 12-15: the bell on time, stroke after stroke
const BS = allBells.filter(([sh]) => sh >= 12 && sh <= 15);
BS.forEach(([sh, t], i) => bellAt(t, sh === 15 ? -2.5 : -6, i + 1 < BS.length ? BS[i + 1][1] - 0.03 : t + 0.5, { fo: sh === 15 ? 0.1 : 0.3 }));
stepsAt([S(12, 0.3), S(12, 0.85), S(12, 1.4), S(12, 1.95)], -28, { take: 1 });
// ==== 13: heart at "small"
const SM = W("L10", "small", 0.1); [0, 0.62, 1.2, 1.75].forEach((s, i) => one("heartbeat", SM + s, -9 + i, 0.7, { take: i % 3 }));
// ==== 14: the mitten closes on the iron; frost needles grow from .4; the ring trembles with the stroke
cut("cloth-wring", 0, 0.1, S(14, 0.1), -24, 0.4, "", 0.15); cut("yo-frost", 1, 0.5, S(14, 0.4), -19, E(14) - S(14, 0.4) - 0.05, "", 0.1);
one("cg-iron-ting", BELL["14"][0] + 0.02, -22, 1.2, { take: 0, pre: rate(0.7), fo: 0.5 });
// ==== 15: ice cracks in ONE beat, the neck wood creaks (1, but bigger); then nothing (gate below)
const B15 = BELL["15"][0];
one("ice-crack-real", B15 + 0.02, -1, 0.5, { take: 0, fo: 0.12 }); one("ice-crack-real", B15 + 0.03, -4, 0.45, { take: 1, pre: rate(0.9), fo: 0.12 });
[0, 0.08, 0.16, 0.24, 0.32].forEach((s, i) => one("ax-creak", B15 + 0.03 + s, -9 + (i % 2), 0.3, { take: i, pre: rate(0.78), fo: 0.1 }));
one("branch-crack", B15 + 0.03, -7, 0.35, { take: 1, fo: 0.1 });
// ==== 16: one frost crumb each, nothing else
one("iz-grainfall", S(16, 0.9), -30, 0.4, { take: 1, fo: 0.15 }); one("iz-grainfall", F(16, "B", 0.7), -31, 0.4, { take: 0, fo: 0.15 });
// ==== 17: the clock from home, once; the tear freezes
one("clock-strike-real", S(17, 0.15), -11, 3.2, { fo: 1.2 }); cut("yo-frost", 2, 0.4, F(17, "B", 0.9), -31, 0.5, "", 0.2);
// ==== 18: slow creaks; far, as a memory, his cough
[[0.3, 0, 0.9], [1.0, 3, 0.8], [1.65, 5, 0.75]].forEach(([s, k, r]) => one("yo-ice-creak", S(18, s), -13, 0.8, { take: k, pre: rate(r), fo: 0.25, stop: E(18) - 0.02 }));
one("cough-sick", S(18, 1.3), -26, 1.2, { take: 1, pre: "lowpass=f=900,aecho=0.9:0.7:90|170:0.3|0.15,", fo: 0.3, stop: E(18) - 0.02 });
// ==== 19-22: her sigh, alone (a real breath out, pitched for a girl of 11), a soft air, then nothing; the wood behind the door
const SIGH = TJ.lines.L15.at + 0.1, sigh = ins.length / 2;
cut("sigh-ghost", 1, 0.55, SIGH, -9, 0.9, rate(1.18), 0.25);
cut("fog-air", 0, 1.0, S(21, 0.15), -29, 1.6, "highpass=f=300,", 0.7);
const VB = [sigh, sigh + 1];                     // the sigh and the air belong to the voices bus (never gated, never ducked)
cut("leather-rub", 0, 2.4, S(22, 0.95), -26, 0.35, "highpass=f=400,", 0.12); stepsAt([S(22, 1.7), S(22, 2.1), S(22, 2.5)], -34, { take: 0, len: 0.3 });
const CREAK = S(22, 2.55) + 0.0; one("vl-house-creak", CREAK, -13, 1.3, { take: 1, pre: rate(0.85), fo: 0.4 }); one("bus-dust", CREAK + 0.1, -22, 1.2, { take: 0, fo: 0.5 }); one("dr-keyhole-click", CREAK + 0.4, -30, 0.2, { take: 0 });
// ==== 23: wood, wood, wood
[0.5, 1.0, 1.6].forEach((s, i) => { one("thump-wood", S(23, s), -9 - i, 0.35, { take: i % 2, pre: "lowpass=f=900," }); one("chair-drag", S(23, s - 0.08), -17, 0.7, { pre: "highpass=f=200,", fo: 0.25 }); one("bus-wood", S(23, s + 0.03), -14, 0.4, { take: i % 2, fo: 0.15 }); });
// ==== 24: the hand wipes the frost (two strokes), two pats
cut("hands-rub-real", 0, 1.2, S(24, 0.2), -21, 0.5, "highpass=f=500,", 0.15); cut("hands-rub-real", 1, 0.7, S(24, 0.7), -21, 0.45, "highpass=f=500,", 0.15);
PAT["24"].forEach((t) => patAt(t, -2));
// ==== 25: iron ring turns, wool tears off the ice, the door shuts, the latch
one("metal-scrape", S(25, 0.2), -13, 0.55, { take: 1, pre: rate(0.75), fo: 0.2 }); one("rasp-metal", S(25, 0.22), -22, 0.4, { fo: 0.15 });
one("hinge-squeal", S(25, 0.55), -22, 0.7, { take: 0, pre: rate(0.7), fo: 0.25 });
cut("cloth-tear", 0, 0.0, S(25, 0.72), -12, 0.55, rate(0.8), 0.15); one("ice-crack-real", S(25, 0.85), -18, 0.5, { take: 2, fo: 0.15 });
const LATCH = S(25, 1.35); one("door-slam-metal", LATCH - 0.01, -15, 1.2, { take: 0, pre: "lowpass=f=1800,", fo: 0.4 }); one("bs-latch", LATCH + 0.04, -7, 0.4, { take: 2, fo: 0.1 });
// ==== 26: morning: Axel sits up, she laughs for the first time
cut("vl-sheet-slide", 1, 0.5, S(26, 0.1), -22, 1.0, "", 0.3); one("giggle-child", S(26, 1.45) , -13, 1.9, { take: 2, on: true, fo: 0.4, pre: rate(1.04) }); one("cloth-flap", S(26, 1.6), -22, 1.0, { fo: 0.4 });
// ==== 27: the hug; Grandma's clasp; the door; she goes out into the sun
one("giggle-child", S(27, 0.1), -17, 1.6, { take: 1, on: true, fo: 0.4, pre: rate(1.06) }); one("cloth-flap", S(27, 0.3), -26, 1.4, { fo: 0.5 });
one("dr-keyhole-click", W("L20", "ahead", 0.02), -17, 0.2, { take: 1 });
one("wood-door-creak", S(27, 2.0), -16, 1.2, { take: 2, on: true, fo: 0.4 }); stepsAt([S(27, 2.15), S(27, 2.5), S(27, 2.85)], -22, { id: "step-wood", take: 3, len: 0.3, pre: "" });
// ==== 28: real bells far; his laugh; the blanket; her steps behind him; the ring, the door
one("bells-church", S(28, 0.05), -19, 3.5, { take: 0, on: true, fo: 1.0, pre: "lowpass=f=3500," });
one("giggle-child", S(28, 0.15), -12, 2.3, { take: 0, on: true, fo: 0.5, pre: rate(0.96) }); one("cloth-flap", S(28, 0.2), -17, 2.6, { fo: 0.5 });
for (let t = S(28, 0.15), i = 0; t < S(28, 2.3); t += 0.3 - 0.01 * i, i++) stepAt(t, -17, { take: 4 }); for (let t = S(28, 0.7), i = 0; t < S(28, 2.5); t += 0.33, i++) stepAt(t, -21, { take: 1, len: 0.35 });
const RING = S(28, 2.5); one("metal-clank", RING, -15, 0.7, { fo: 0.3, pre: "highpass=f=300," }); one("wood-door-creak", RING + 0.05, -13, 1.2, { take: 2, on: true, fo: 0.4, stop: F(28, "B", 0.4) });
cut("cloth-flap", 0, 3.5, F(28, "B", 0.05), -27, 0.6, "", 0.25);
// ==== 29: people turning on benches, breath in the air
[0.15, 0.4, 0.7, 0.95, 1.25].forEach((s, i) => { one("vl-cloth-throw", S(29, s), -17, 0.4, { take: i + 1, fo: 0.15 }); one("floorboards", S(29, s + 0.04), -25, 0.5, { take: i % 2, fo: 0.2 }); });
one("breath-slow", S(29, 0.4), -28, 1.2, { take: 0, fo: 0.4, pre: "highpass=f=300," }); cut("yo-breath", 1, 0.9, S(29, 1.8), -29, 0.9, "highpass=f=300,", 0.4);
// ==== 30: the same two pats, close
PAT["30"].forEach((t) => patAt(t, -2));
// ==== 31: boots on the wood, climbing in; the laugh
const T31 = S(31, 0.1); [0, 0.2, 0.4, 0.58, 0.75].forEach((s, i) => one("step-wood", T31 + s, -11, 0.4, { take: i + 1, fo: 0.15 }));
one("thump-wood", S(31, 0.95), -14, 0.35, { take: 1, pre: "lowpass=f=1000," }); one("vl-cloth-throw", S(31, 1.0), -14, 0.4, { take: 5, fo: 0.15 }); one("cloth-flap", S(31, 1.4), -19, 1.0, { fo: 0.4 });
one("giggle-child", S(31, 1.05), -8, 2.0, { take: 2, on: true, fo: 0.3, pre: rate(0.98) }); one("laugh-old-man", S(31, 1.3), -26, 1.4, { take: 0, on: true, fo: 0.5, pre: "lowpass=f=2500," });
// ==== 32: the bell from the first second (cut to black, no tail)
bellAt(BELL["32"][0], -4, DUR, { fo: 0.012 });

// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`;
const bus = (idx, o) => idx.map((i) => `[a${i}]`).join("") + `amix=inputs=${idx.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`;
const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i);
// real silence: after the last stroke (15), the breath of 20-22, the .4 s before the burst; everything but the voices and her breath
const SIL = [[B15 + 0.34, S(16, 0.0) + 0.0], [S(20, 0.5), CREAK - 0.03], [SINK + 0.0, BURST - 0.0]];
const GATE = `volume='${SIL.map(([a, b]) => `(1-between(t,${a.toFixed(3)},${b.toFixed(3)}))`).join("*")}':eval=frame`;
const EXTRA = [["L07", 5]].map(([id, d]) => { const l = LINE[id]; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; });
const restIdx = range(NV, k).filter((i) => !VB.includes(i) && !MARK.includes(i)), voiceIdx = [...range(0, NV), ...VB];
const graph = f.join(";") + ";" + bus(voiceIdx, ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" + bus(restIdx, "[r0]") +
  `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=240:makeup=1,asetnsamples=64,${GATE}${EXTRA.length ? "," + `volume='${EXTRA.join("*")}':eval=frame` : ""},asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,highpass=f=55,atrim=0:${DUR.toFixed(3)},afade=t=out:st=${(DUR - 0.012).toFixed(3)}:d=0.012[out];[ro]highpass=f=55,atrim=0:${DUR.toFixed(3)}[rest];` + bus(MARK, "[marks]");
ff(...ins, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", pre, "-map", "[rest]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", rest, "-map", "[marks]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", `${TMP}/marks.wav`);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 5; p++) { ff("-i", pre, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.79:attack=2:release=60:level=false,aresample=44100`, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", mixPath); m = loud(mixPath); if (Math.abs(m.I + 14) < 0.25) break; gain += -14 - m.I; }
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| loops: none (no aloop) | lines with no voice yet:", ORDER.filter((i) => !LINE[i].have && !NOVOICE.has(i)).join(" ") || "none");

// ---- checks
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const rms = (a, t0, t1) => { let s = 0, n = 0; for (let i = Math.round(t0 * SR); i < Math.min(a.length, Math.round(t1 * SR)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xm = pcm(mixPath, bp), xr = pcm(rest, bp), fm = pcm(mixPath), out = [];
for (const id of ORDER) { const l = LINE[id]; if (!l.have) continue; const voiced = TJ.lines[id].voiced ?? [[l.at, l.end]]; const e = (x) => { let s = 0, n = 0; for (const [a, b] of voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); }; out.push([id, (e(xm) - e(xr) - gain).toFixed(1), e(fm).toFixed(1)]); }
console.log("line: dB over music+sounds (1-4 kHz) / level:", out.map((o) => `${o[0]} ${o[1]}/${o[2]}`).join("  "));
console.log("under 6 dB:", out.filter((o) => +o[1] < 6).map((o) => o[0]).join(" ") || "none");
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.round(t0 * sr); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
console.log("per shot: rms/peak:", TJ.shots.map((s) => `${s.shot}:${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
// bell and pat onsets in the finished mix: first sample within +-40 ms over 30 % of its own peak
const hi = pcm(`${TMP}/marks.wav`, ["-af", "highpass=f=150"], 44100), kn = [];
const marks = [...allBells.map(([sh, t]) => ["bell" + sh, t]), ...Object.entries(PAT).flatMap(([sh, ts]) => ts.map((t) => ["pat" + sh, t]))];
for (const [sh, t] of marks) {
  const top = lin(pk(hi, t, t + 0.06, 44100)), before = lin(pk(hi, t - 0.04, t - 0.004, 44100)), th = Math.max(0.3 * top, Math.min(0.8 * top, 1.4 * before));
  let i = Math.round((t - 0.04) * 44100); while (i < (t + 0.06) * 44100 && Math.abs(hi[i]) < th) i++;
  kn.push([sh, t, Math.round((i / 44100 - t) * 1000), Math.round(dB(top / (before || 1e-9)))]);
}
console.log("bell/pat onset error ms (dB over the 36 ms before):", kn.map((k) => `${k[0]}@${k[1]}:${k[2]}ms(${k[3]})`).join(" "));
console.log("onsets over 15 ms:", kn.filter((k) => Math.abs(k[2]) > 15).map((k) => `${k[0]}@${k[1]}`).join(" ") || "none");
const q = []; for (let t = 0; t + 0.25 <= DUR; t += 0.25) { const v = rms(fm, t, t + 0.25); if (v < -60) q.push(`${t.toFixed(2)}:${v.toFixed(0)}`); }
console.log("quarter seconds under -60 dBFS (the asked silences):", q.join(" ") || "none");
console.log("silences: after the last stroke", rms(fm, B15 + 0.5, S(16) - 0.05).toFixed(0), "dB | 7 before the burst", rms(fm, SINK + 0.03, BURST - 0.02).toFixed(0), "dB | 20-22 without the sigh", rms(fm, S(20, 1.4), S(21, 0.1)).toFixed(0), "dB | last 0.1 s:", rms(fm, DUR - 0.1, DUR).toFixed(0));
