// Sound mix for The doll in the hut: voices + the waltz (sound/score.py) + real effects -> mix at the board's 1x clock.
//   python3 storyboards/series/legend/doll-hut/sound/score.py out/instruments      (only when timing.json moved)
//   node storyboards/series/legend/doll-hut/doll-hut-mix.mjs [out.wav]             (voices in out/legend-doll-hut/vo)
// Cues are typed by shot, word and knock times from timing.json. Sfx are set by PEAK (dBFS), beds by MEAN, voices by
// loudness; all measured. Files come through shelf() (lead-in skipped, loudest moment on the picture). No loop: a bed is
// laid from different takes and offsets, crossfaded.
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const [mixPath = "/mnt/project-files/videos/folklore-legend/doll-in-the-hut/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/legend-doll-hut/sound"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => (SH[n].framings?.find((f) => f[0] === k)?.[1] ?? SH[n].t0) + s;
const W = (id, word, s = 0) => { const w = TJ.lines[id].words.find((v) => v[0].toLowerCase().startsWith(word.toLowerCase())); if (!w) throw new Error(`${id}: no word ${word}`); return w[1] + s; };
const K = TJ.knocks, BEAT = K["4"][1] - K["4"][0];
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
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: at + dur(`out/legend-doll-hut/vo/${id}.wav`) }; }
const ins = [], f = [], rows = [];
const add = (file, t0, chain) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1;
  f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : ""},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`);
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`;

// ---- voices
const MOUTH = "equalizer=f=220:t=q:w=1:g=3,equalizer=f=3000:t=q:w=1:g=1.5,";                        // a little body: her mouth is full
const VOX = { N: [0.8, ""], B: [1.6, "equalizer=f=3000:t=q:w=1:g=2,"], M: [1.2, ""], F: [1.6, ""], D: [1.4, ""],
  L02: [1.6, MOUTH], L08: [1.6, MOUTH], L11: [1.6, "aphaser=in_gain=0.9:out_gain=0.95:delay=1.6:decay=0.3:speed=2,"],   // a trace of water
  L24: [1.0, "lowpass=f=1700,lowpass=f=2600,equalizer=f=1100:t=q:w=1:g=4,aecho=0.9:0.75:23|41:0.22|0.13,"] };     // behind the door
for (const id of ORDER) {
  const p = `out/legend-doll-hut/vo/${id}.wav`, [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""];
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.92:level=false`);
}
const NV = ins.length / 2;
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a - 0.2 && l.at < b + 0.2).map((l) => `min(clip((t-${(l.at - a - 0.16).toFixed(2)})/0.14,0,1),clip((${(l.end - a + 0.24).toFixed(2)}-t)/0.24,0,1))`);

// ---- the score (already placed on the board clock); steps back under every line
const SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8"));
{ const sp = speech(0, DUR), g = lin(-2.5) / SC.scale, dip = 9;
  add(D + "sound/score.ogg", 0, `volume='${g.toFixed(4)}*(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${sp.join("+")}))':eval=frame`); }

// ---- one sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped)
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, stop = 0, on = false } = {}) => {
  const s = shelf(id, take), file = s.file, skip = s.skip, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1;
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${skip},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`);
  rows.push([id, t.toFixed(2), `${db}`]);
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

// ==== HER KNOCKS: one real wooden knock (knock-three's 3rd hit) with a block thump under it for body; the onset at sample 0
const KNOCK = `${TMP}/knock.wav`, CUPK = `${TMP}/cup.wav`;
const onset = (p) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, "-ac", "1", "-ar", "44100", "-f", "f32le", "-"], { maxBuffer: 1 << 27 }); const a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let m = 0; for (const v of a) m = Math.max(m, Math.abs(v)); return a.findIndex((v) => Math.abs(v) > 0.2 * m) / 44100; };
const trimOn = (file, pre, out) => { ff("-i", file, "-af", pre, "-ar", "44100", "-ac", "1", `${TMP}/raw.wav`); ff("-i", `${TMP}/raw.wav`, "-af", `atrim=start=${Math.max(0, onset(`${TMP}/raw.wav`) - 0.001).toFixed(4)},asetpts=PTS-STARTPTS`, out); };
trimOn(shelf("knock-three").file, "atrim=start=0.585:end=1.08,asetpts=PTS-STARTPTS", `${TMP}/k1.wav`);
trimOn(shelf("thump-wood", 0).file, "lowpass=f=1400", `${TMP}/k2.wav`);
ff("-i", `${TMP}/k1.wav`, "-i", `${TMP}/k2.wav`, "-filter_complex", "[0:a]equalizer=f=180:t=q:w=1:g=5,equalizer=f=1800:t=q:w=1:g=3[a];[1:a]volume=0.55[b];[a][b]amix=inputs=2:normalize=0:duration=longest,aecho=1:0.85:37|61:0.16|0.09,afade=t=out:st=0.36:d=0.12,atrim=0:0.5", "-ar", "44100", "-ac", "1", KNOCK);
trimOn(shelf("thump-wood", 1).file, "highpass=f=220,lowpass=f=1100,equalizer=f=520:t=q:w=3:g=9,atrim=0:0.16,afade=t=out:st=0.08:d=0.08", CUPK);   // his cup: dull clay, short, no body
const knockAt = (file, t, db, pre = "") => { const m = level(file, pre); add(file, t - 0.001, `${pre}volume=${(db - m.peak).toFixed(2)}dB`); rows.push(["KNOCK", t.toFixed(3), `${db}`]); };
for (const n of ["4", "11", "14", "18", "25"]) K[n].forEach((t, i) => knockAt(KNOCK, t, -2.5 + (i === 2 ? 0.5 : 0)));
knockAt(CUPK, K["16"][0], -8);
K["31"].forEach((t) => knockAt(KNOCK, t, -9, "lowpass=f=1100,aecho=0.9:0.8:90|170:0.3|0.18,"));      // far off
K["33"].forEach((t) => knockAt(KNOCK, t, -1.5));                                                   // close

// ==== THE STRAW KIT: 7 short takes, on every move she makes
const KIT = [["dry-rustle", 1, 1.0, 0.5], ["dry-rustle", 2, 0.34, 0.45], ["steps-leaves", 1, 0.78, 0.42], ["steps-leaves", 1, 1.68, 0.5], ["broom-sweep", 0, 1.08, 0.4], ["broom-sweep", 0, 2.28, 0.45], ["steps-leaves", 0, 4.18, 0.38]];
let sk = 0;
const straw = (t, db = -17, len = 1, k = sk++) => { const [id, take, ss, L] = KIT[k % KIT.length]; cut(id, take, ss, t, db, L * len, "highpass=f=450,", 0.12); };
const straws = (ts, db, len) => ts.forEach((t) => straw(t, db, len));

// ==== ROOMS AND WEATHER (no hum: real fire, real wind)
const FIRE = [["fire-crackle", 0], ["fire-crackle", 1]], EMB = [["fire-crackle", 1], ["coals", 0], ["fire-crackle", 0]];
const WIND = [["wind-leaves", 0], ["wind-gust", 0], ["wind-window", 0]], MEAD = [["birds-bush", 0]];
const HP = "highpass=f=250,";
bed(FIRE, 0, S(8), -47, { pre: HP, fi: 0.02 });
bed(WIND, S(8), S(11), -42, { pre: HP });  bed(FIRE, S(11), S(12), -46, { pre: HP });
bed(WIND, S(12), S(13), -46, { pre: HP }); bed(WIND, S(14), S(15), -47, { pre: HP });
bed(FIRE, S(16), S(17), -46, { pre: HP });
bed(EMB, S(17), K["18"][0] - 0.02, -43, { pre: HP, fo: 0.03 });
const SIL0 = K["18"][2] + 0.45, SIL1 = K["18"][2] + 1.12;                                            // 18: really nothing
bed(EMB, SIL1, S(24), -39, { pre: HP, fi: 0.05 }); bed(EMB, S(24), S(28), -45, { pre: HP }); bed(EMB, S(29, 0.6), S(30), -40, { pre: HP, fi: 0.05 });
bed([["vl-m-morning", 0]], S(28, 0.3), S(29, 0.55), -37, { fi: 0.6, fo: 0.02 });
const DRUMSTOP = K["31"][0] - 0.37;
bed(MEAD, S(30), DRUMSTOP, -40, { fi: 0.15, fo: 0.03 }); bed([["wind-grass", 0]], S(30), DRUMSTOP, -43, { pre: HP, fo: 0.03 });
bed([["wind-grass", 0]], DRUMSTOP, S(32), -56, { pre: HP, fi: 0.02 });
bed(FIRE, S(32), DUR, -46, { pre: HP, fi: 0.05, fo: 0.015 });

// ==== 1-3: two men laughing, cut off with the crack
const CRACK = S(3, 0.75);
one("laugh-men-loud", 0, -9, 5, { on: true, stop: CRACK, fo: 0.05 });
one("laugh-men-loud", 0.25, -13, 5, { take: 1, on: true, stop: CRACK, fo: 0.05, pre: rate(0.9) });
one("men-laugh", 1.9, -14, 3, { take: 1, on: true, stop: CRACK, fo: 0.05 });
const gulp = (t, db, r = 1) => cut("gulp", 0, 0.6, t - 0.04 / r, db, 0.34 / r, rate(r), 0.07);
gulp(0.45, -6, 0.85); gulp(W("L01", "swallowed", 0.04), -9, 1.05);
straws([0.03, 0.7, 1.55, 2.75], -20); straws([S(3, 0.1), S(3, 0.4)], -14);
one("leather-rub", S(3, 0.3), -20, 0.6, { pre: "highpass=f=150," });
one("wood-crack", CRACK, -2, 1.0, { fo: 0.4 }); one("branch-crack", CRACK, -8, 0.5);
// ==== 4: the mitten, the spoon in the bowl rattles
K["4"].forEach((t) => { straw(t - 0.17, -24, 0.45); cut("spoon-cup", 0, 0.1, t + 0.02, -19, 0.2, "highpass=f=900,"); });
straw(W("L02", "more", 0.5), -24); gulp(W("L02", "more", 0.55), -17, 0.8);
// ==== 5: she pours the pot into herself
one("bowl-scrape", S(5, 0.15), -13, 0.8, { take: 1 }); one("metal-scrape", S(5, 0.3), -20, 0.6);
bed([["drain-gurgle", 0]], S(5, 0.3), F(5, "B"), -33, { pre: "highpass=f=150,", fi: 0.1, fo: 0.08 });
for (let t = S(5, 0.35), i = 0; t < F(5, "B"); t += BEAT, i++) { gulp(t, -8 + (i % 2), 0.8 + 0.05 * (i % 3)); straw(t + 0.2, -25, 0.5); }
one("pot-bang", F(5, "B", 0.03), -16, 0.4);
one("cloth-tear", F(5, "B", 0.1), -7, 0.45, { take: 1 }); one("cloth-tear", W("L03", "Never", 0.5), -3, 1.0, { take: 2 });
one("chair-drag", W("L03", "feed", 0.3), -22, 0.9);
// ==== 6: the fork handle
[[0.35, 0], [1.15, 1], [1.7, 3]].forEach(([s, k]) => { one("ax-creak", S(6, s), -9, 0.95, { take: k, pre: rate(0.8) }); straw(S(6, s + 0.12), -23); });
one("chair-moan", S(6, 1.2), -15, 1.2, { pre: rate(0.75) });
// ==== 7: bread, the snap, into her chest
const SNAP = W("L05", "hungry", 0.15);
straw(S(7, 0.15), -21); one("teeth-snap", SNAP, -5, 0.5); one("scissors", SNAP, -9, 0.25, { take: 1, fo: 0.08 }); one("anvil", SNAP + 0.005, -17, 0.16, { fo: 0.1, pre: "highpass=f=900," });
one("breath-scared", SNAP + 0.35, -18, 0.9);
straws([F(7, "B", 0.15), F(7, "B", 0.8), F(7, "B", 1.15)], -13, 1.1); one("paper-crumple", F(7, "B", 0.85), -18, 0.7);
// ==== 8: the cheese; the cows below
[0.3, 0.9, 1.5].forEach((s, i) => { one("crunch", S(8, s), -7, 0.6, { take: i + 1, pre: rate(0.82) }); cut("eat-crunch", 0, [0.55, 3.25, 4.05][i], S(8, s + 0.14), -13, 0.4); straw(S(8, s - 0.18), -25, 0.6); });
[[0.05, 0, -15], [0.75, 1, -19], [1.9, 0, -21], [2.6, 1, -20]].forEach(([s, k, db], i) => one("cowbell", F(8, "B", s), db, 1.4, { take: k, fo: 0.5, pre: rate([1, 0.8, 0.86, 0.72][i]) }));
one("cow-moan", F(8, "B", 1.3), -18, 1.5);
// ==== 9: they tear her apart
const ARM = S(9, 0.75);
straws([S(9, 0.05), S(9, 0.3), S(9, 0.5)], -13); one("cloth-tear", S(9, 0.3), -12, 0.5, { take: 1 }); one("cloth-tear", ARM, -3, 1.2); one("branch-crack", ARM, -12, 0.4, { take: 1 });
straws([ARM + 0.02, ARM + 0.14, ARM + 0.3, ARM + 0.55, ARM + 0.9], -10, 1.2); one("body-fall", ARM + 0.6, -15, 0.6);
// ==== 10: snoring; every straw crawls
one("snore-man", S(10, 0.7), -22, 1.0, { fo: 0.3 }); one("snore-man", F(10, "B", 0.7), -27, 1.2, { take: 1, fo: 0.4 });
for (let i = 0, t = F(10, "B", 0.02); t < F(10, "B", 1.55); i++, t += [0.16, 0.11, 0.23, 0.09, 0.14][i % 5]) straw(t, -19 + (i % 3) * 2, 0.45);
straws([F(10, "B", 1.6), F(10, "B", 1.68)], -10, 0.8);
// ==== 11: the head turns after the knocks
const T11 = K["11"][2];
[[0.35, 0], [0.85, 1]].forEach(([s, k]) => { one("ax-creak", T11 + s, -9, 0.6, { take: k, pre: rate(0.72) }); straw(T11 + s + 0.08, -18); });
one("chair-moan", T11 + 0.55, -19, 0.8, { pre: rate(0.8) });
// ==== 12: needle and red thread
[0.3, 1.5].forEach((s, i) => { one("dr-hair-hiss", S(12, s), -14, 0.9, { take: i * 3, fo: 0.3 }); cut("leather-rub", 0, 2.4, S(12, s + 0.55), -18, 0.18, "highpass=f=400,"); });
straws([S(12, 0.9), S(12, 2.2)], -24, 0.7);
// ==== 13: over the edge
one("wind-howl", S(13, 0.3), -17, 3.0, { take: 1, stop: E(13), fo: 0.5 }); straws([S(13, 0.08), S(13, 0.35), S(13, 0.9)], -18);
bed([["stream", 0]], S(13, 1.2), E(13), -31, { pre: "highpass=f=200,", fi: 1.3, fo: 0.1 });
one("splash-big", S(13, 2.6), -6, 1.1, { take: 1, stop: E(13, 0.15), fo: 0.4 });
// ==== 14: drops, the wet hand
one("vl-drip", S(14, 0.25), -10, 0.6, { take: 2 }); one("vl-drip", S(14, 0.75), -9, 0.6, { take: 4 });
one("drip-ceiling", F(14, "B", 0.9), -20, 2.3, { take: 1, stop: E(14) });
straw(F(14, "B", 0.02), -19);
[W("L11", "more", -0.1), W("L11", "papa", 0.25)].forEach((t, i) => { one("flesh-squelch", t, -20, 0.4, { take: i }); one("cloth-wring", t + 0.1, -22, 0.7, { fo: 0.3 }); straw(t + 0.15, -26); });
// ==== 15: into the fire
straws([S(15, 0.1), S(15, 0.45)], -12, 1.2); one("fire-whoosh", S(15, 0.55), -8, 2.4, { fo: 0.8 });
bed([["fire-big", 0]], S(15), E(15), -24, { pre: "highpass=f=120,", fi: 0.5, fo: 0.15 }); straws([S(15, 1.2), S(15, 2.1)], -18);
// ==== 16: scraping, his cup, relief
[0.1, 0.65, 1.25, 1.8].forEach((s, i) => one(i % 2 ? "bowl-scrape" : "metal-scrape", S(16, s), -13 - (i % 2) * 2, 0.6, { take: i, stop: K["16"][0] - 0.02 }));
one("cups-clank", K["16"][0] + 0.6, -21, 0.5);
one("men-laugh", K["16"][0] + 1.15, -13, 4, { take: 0, on: true, stop: K["18"][0] - 0.01, fo: 0.02 });
one("laugh-men-loud", K["16"][0] + 1.4, -15, 3, { take: 2, on: true, stop: K["18"][0] - 0.01, fo: 0.02 });
// ==== 18: a crumb
cut("taps-wood", 0, 0.99, K["18"][2] + 0.3, -30, 0.08, "highpass=f=1200,");
// ==== 19: out of the hearth
one("hand-pat", S(19, 0.42), -13, 0.35, { take: 1, pre: rate(0.7) }); one("stone-crush", S(19, 0.95), -10, 2.2, { fo: 1.0 }); one("bus-dust", S(19, 0.6), -18, 2.2, { fo: 0.6 });
one("rock-scrape", S(19, 1.3), -16, 1.2); straws([S(19, 0.7), S(19, 1.25), S(19, 1.8), S(19, 2.4), S(19, 2.95)], -14, 1.2); one("house-creak", S(19, 2.85), -12, 1.6, { fo: 0.6, pre: rate(0.75) });
// ==== 20: she sits, takes the spoon
one("chair-moan", S(20, 0.45), -13, 1.3, { pre: rate(0.6) }); straws([S(20, 0.15), S(20, 0.5), S(20, 1.2)], -14); cut("spoon-cup", 0, 0.1, S(20, 1.35), -17, 0.3);
// ==== 21: tap, tap, tap; he opens; HIS throat
straw(S(21, 0.3), -20); straw(S(21, 1.0), -23);
const TAPS = [1.6, 2.0, 2.4];
TAPS.forEach((s, i) => { cut("spoon-cup", 0, 0.14, S(21, s), -8 + i, 0.14, rate(1.25), 0.06); cut("taps-wood", 0, 0.01, S(21, s), -13 + i, 0.07, "highpass=f=700,", 0.03); });
gulp(F(21, "B", 0.55), -4, 0.68); one("swallow", F(21, "B", 0.75), -12, 1.0, { pre: rate(0.85) });
// ==== 22: his bread, the hands
straw(S(22, 0.5), -19); one("paper-crumple", W("L17", "bread", -0.25), -23, 0.4); one("thump-wood", W("L17", "bread"), -17, 0.3, { pre: "lowpass=f=900," });
const TOOK = W("L17", "took");
one("hand-pat", TOOK, -5, 0.4, { take: 1 }); one("hand-pat", TOOK + 0.08, -8, 0.4, { take: 2 }); one("thump-wood", TOOK + 0.02, -10, 0.3); one("chair-drag", TOOK + 0.35, -22, 0.6);
// ==== 23: straw out of his trouser leg
one("ax-creak", S(23, 0.25), -15, 0.8, { take: 1 }); straws([S(23, 0.55), S(23, 0.8), S(23, 0.93), S(23, 1.05), S(23, 1.22), S(23, 1.45)], -9, 1.1);
one("cowbell", S(23, 1.3), -27, 1.4, { take: 1, fo: 0.6, pre: "lowpass=f=2500," });
// ==== 24: on tiptoe, the bolt, the long creak
for (let t = S(24, 0.2), i = 0; t < F(24, "B") - 0.3; t += [0.46, 0.53, 0.41][i % 3], i++) { one("step-wood", t, -19 + (i % 3), 0.4, { take: i % 8 }); if (i % 3 === 2) one("ax-creak", t + 0.1, -22, 0.5, { take: i % 5 }); }
straw(S(24, 1.1), -24, 0.6); straw(S(24, 2.3), -23, 0.5); one("cowbell", S(24, 1.8), -29, 1.4, { fo: 0.6, pre: "lowpass=f=2200,aecho=0.9:0.8:120:0.3," });
one("ax-bolt", F(24, "B", 0.12), -12, 1.2, { take: 1 }); one("door-creak-real", F(24, "B", 0.45), -13, 2.0, { take: 1, on: true, stop: K["25"][0] - 0.05, fo: 0.3 });
// ==== 25: she rises
const T25 = K["25"][2];
straws([T25 + 0.25, T25 + 0.8, T25 + 1.45], -13, 1.3); one("house-creak", T25 + 1.6, -14, 1.3, { fo: 0.5, pre: rate(0.7) });
// ==== 26: they push him
const PUSH = W("L20", "boy", 0.05);
one("cloth-tear", PUSH, -20, 0.3, { take: 2 }); one("vl-cloth-throw", PUSH, -9, 0.5, { take: 0 }); one("body-fall", PUSH + 0.3, -8, 0.6, { take: 2 }); one("step-wood", PUSH + 0.55, -12, 0.4, { take: 3 }); one("step-wood", PUSH + 0.85, -13, 0.4, { take: 4 });
one("breath-scared", S(26, 2.6), -17, 0.9);
// ==== 27: her mouth over his head; the tines; heart and breath
straws([S(27, 0.1), S(27, 0.7), F(27, "B", 0.05)], -15); one("cloth-flap", S(27, 0.5), -19, 1.0);
const STOPT = F(27, "B", 0.9);
one("metal-scrape", STOPT - 0.35, -14, 0.5, { take: 2, stop: STOPT }); one("anvil", STOPT, -7, 1.6, { fo: 1.2, pre: rate(0.82) }); one("scissors", STOPT, -14, 0.2, { take: 1 });
[[0.3, 0], [0.93, 1], [1.53, 0]].forEach(([s, k]) => one("heartbeat", STOPT + s, -7 + k, 0.6, { take: k }));
one("wl-breath", STOPT + 0.75, -13, 1.3, { take: 1 }); one("low-breath", F(27, "C", 0.05), -19, 1.3, { fo: 0.3 }); straw(F(27, "C", 0.5), -24);
// ==== 28: one finger on the door; sun, birds
straw(S(28, 0.05), -20); one("door-creak-real", S(28, 0.3), -14, 2.2, { take: 4, on: true, fo: 0.6 }); [1.4, 1.9, 2.45].forEach((s, i) => one("step-wood", S(28, s), -18, 0.4, { take: i + 5 }));
one("cowbell", S(28, 1.2), -23, 1.5, { take: 1, fo: 0.6 });
// ==== 29: slam, bolt, dark
const SLAM = S(29, 0.55);
one("door-slam-real", SLAM, -2, 1.1); one("door-slam-hall", SLAM, -6, 1.4, { fo: 0.6 }); one("ax-bolt", S(29, 0.95), -8, 1.2, { take: 2 });
one("bus-dust", SLAM + 0.15, -22, 1.2, { take: 1 }); straws([S(29, 1.55), S(29, 1.9)], -17); one("breath-scared", S(29, 1.2), -19, 1.0);
// ==== 30: fists on the door behind him; green slopes
for (let t = S(30, 0.12), i = 0; t < DRUMSTOP; i++, t += [0.19, 0.24, 0.17, 0.31, 0.21, 0.2, 0.27][i % 7]) {
  const u = (t - S(30)) / (DRUMSTOP - S(30)), far = `lowpass=f=${Math.round(1900 - 800 * u)},`;
  one(i % 3 === 0 ? "bus-wood" : "thump-wood", t, -13 - 6 * u - (i % 2) * 2.5, 0.3, { take: i % 2, pre: far, stop: DRUMSTOP, fo: 0.05 });
}
[[0.2, 0, -18, 1], [1.3, 1, -20, 0.85], [2.5, 0, -22, 0.76], [3.6, 1, -20, 0.92]].forEach(([s, k, db, r]) => one("cowbell", S(30, s), db, 1.2, { take: k, fo: 0.4, stop: DRUMSTOP, pre: rate(r) }));
one("cow-moan", S(30, 2.9), -21, 1.1, { take: 1, stop: DRUMSTOP });
// ==== 31: one cow bell when he looks back
one("cowbell", K["31"][2] + 0.45, -22, 0.42, { fo: 0.3 });
// ==== 32: only she moves; the straw spoon
straw(S(32, 0.5), -18); straw(S(32, 1.05), -20, 0.8); cut("spoon-cup", 0, 0.1, S(32, 1.35), -21, 0.3); straws([W("L26", "swallow", 0.15), W("L26", "swallow", 0.45)], -15, 0.8);
// ==== 33: two knocks (above), cut to black

// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`, full = `${TMP}/full.f32.wav`;
const bus = (a, b, o) => Array.from({ length: b - a }, (_, i) => `[a${i + a}]`).join("") + `amix=inputs=${b - a}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`;
// the true silence of 18 and no tail after the end
// and under four lines that the measurement found too close (the fix pass): everything but the voices steps back further
const EXTRA = [["L01", 6], ["L08", 5], ["L15", 5], ["L22", 3]].map(([id, d]) => { const l = LINE[id]; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; });
const GATE = `volume='(1-between(t,${SIL0.toFixed(3)},${SIL1.toFixed(3)}))*${EXTRA.join("*")}':eval=frame`;
const graph = f.join(";") + ";" + bus(0, NV, ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" + bus(NV, k, "[r0]") +
  `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=240:makeup=1,asetnsamples=64,${GATE},asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,highpass=f=55,atrim=0:${DUR.toFixed(3)},afade=t=out:st=${(DUR - 0.012).toFixed(3)}:d=0.012[out];[ro]highpass=f=55,atrim=0:${DUR.toFixed(3)}[rest]`;
ff(...ins, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", pre, "-map", "[rest]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", rest);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 5; p++) { ff("-i", pre, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.79:attack=2:release=60:level=false,aresample=44100`, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", mixPath); m = loud(mixPath); if (Math.abs(m.I + 14) < 0.25) break; gain += -14 - m.I; }
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| loops: none (no aloop)");

// ---- checks
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1) => { let s = 0, n = 0; for (let i = Math.round(t0 * SR); i < Math.min(a.length, Math.round(t1 * SR)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xm = pcm(mixPath, bp), xr = pcm(rest, bp), fm = pcm(mixPath), out = [];
for (const id of ORDER) { const l = LINE[id]; const voiced = TJ.lines[id].voiced ?? [[l.at, l.end]]; const e = (x) => { let s = 0, n = 0; for (const [a, b] of voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); }; out.push([id, (e(xm) - e(xr) - gain).toFixed(1), e(fm).toFixed(1)]); }
console.log("line: dB over music+sounds (1-4 kHz) / level:", out.map((o) => `${o[0]} ${o[1]}/${o[2]}`).join("  "));
console.log("under 6 dB:", out.filter((o) => +o[1] < 6).map((o) => o[0]).join(" ") || "none");
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.round(t0 * sr); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
console.log("per shot: rms/peak:", TJ.shots.map((s) => `${s.shot}:${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
// knock onsets in the finished mix: first sample within +-40 ms over 30 % of the knock's own peak
const hi = pcm(mixPath, ["-af", "highpass=f=150"], 44100), kn = [];
for (const [sh, ts] of Object.entries(K)) for (const t of ts) {
  const top = lin(pk(hi, t, t + 0.06, 44100)), before = lin(pk(hi, t - 0.04, t - 0.004, 44100)), th = Math.max(0.3 * top, Math.min(0.8 * top, 1.4 * before));
  let i = Math.round((t - 0.01) * 44100); while (i < (t + 0.06) * 44100 && Math.abs(hi[i]) < th) i++;
  kn.push([sh, t, Math.round((i / 44100 - t) * 1000), Math.round(dB(top / (before || 1e-9)))]);
}
console.log("knock onset error ms (dB over the 36 ms before):", kn.map((k) => `${k[0]}@${k[1]}:${k[2]}ms(${k[3]})`).join(" "));
console.log("knocks over 15 ms:", kn.filter((k) => Math.abs(k[2]) > 15).map((k) => k[1]).join(" ") || "none");
const q = []; for (let t = 0; t + 0.25 <= DUR; t += 0.25) { const v = rms(fm, t, t + 0.25); if (v < -48) q.push(`${t.toFixed(2)}:${v.toFixed(0)}`); }
console.log("quarter seconds under -48 dBFS:", q.join(" ") || "none");
console.log("silence 18:", rms(fm, SIL0 + 0.02, SIL1 - 0.02).toFixed(0), "dB | last 0.1 s:", rms(fm, DUR - 0.1, DUR).toFixed(0));
