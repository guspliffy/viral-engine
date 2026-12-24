// Sound mix for The flying canoe: voices + the reel and the orchestra (sound/score.py) + the wood kit + real effects -> mix, 1x board clock.
//   python3 storyboards/series/legend/flying-canoe/sound/score.py out/instruments      (only when timing.json moved)
//   node storyboards/series/legend/flying-canoe/flying-canoe-mix.mjs [out.wav]         (voices in out/legend-flying-canoe/vo)
// Two sounds of the film: THE WOOD (WOOD kit: every sound the canoe makes) and THE THREE KNOCKS (one recording, 10 / 33 / 34).
// Cues are typed by shot, word and knock times from timing.json. Sfx are set by PEAK (dBFS), beds by MEAN, voices by
// loudness; all measured. No loop: a bed is laid from different takes and offsets, crossfaded. Copied from doll-hut-mix.mjs.
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const [mixPath = "/mnt/project-files/videos/folklore-legend/flying-canoe/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/legend-flying-canoe/sound"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => (SH[n].framings?.find((f) => f[0] === k)?.[1] ?? SH[n].t0) + s;
const W = (id, word, s = 0) => { const w = TJ.lines[id].words.find((v) => v[0].toLowerCase().startsWith(word.toLowerCase())); if (!w) throw new Error(`${id}: no word ${word}`); return w[1] + s; };
const K = TJ.knocks;
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), lv = new Map(), silent = new Set();
const level = (file, pre, a = 0, len = 0) => {
  const key = [file, pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a > 1e-4 ? ["-ss", a.toFixed(4)] : []), "-i", file, ...(len ? ["-t", len.toFixed(4)] : []), "-af", `${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  if (!/max_volume/.test(t)) throw new Error(`level: ${file} ${pre}\n${t.slice(-600)}`);
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-91"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o);
  if (o.peak < -60) silent.add(`${file}@${a}`); return o;
};
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: at + dur(`out/legend-flying-canoe/vo/${id}.wav`) }; }
const ins = [], f = [], rows = [];
const add = (file, t0, chain) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1;
  f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : ""},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`);
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`;

// ---- voices
const VOX = { N: [0.8, ""], P: [1.2, ""], A: [1.4, ""], L: [1.4, ""], T: [1.6, ""],
  L06: [1.2, "highpass=f=110,aecho=1:0.9:67:0.07,"], L07: [1.4, "highpass=f=110,aecho=1:0.9:67:0.07,"],                    // outdoors, near: one short answer from the snow
  L17: [-4, "highpass=f=380,lowpass=f=3800,equalizer=f=1900:t=q:w=1:g=5,aecho=0.95:0.8:210|430:0.2|0.11,"],            // far down at the wood's edge, every word clear
  L23: [3.4, "equalizer=f=110:t=q:w=1:g=3,equalizer=f=2100:t=q:w=0.9:g=6,aecho=1:0.85:9|17|31:0.34|0.24|0.13,"],         // inside a hollow trunk
  L25: [2.0, "equalizer=f=2600:t=q:w=1:g=2,"], L22: [3.0, ""], L12: [3.4, ""], L27: [0.4, ""] };
for (const id of ORDER) {
  const p = `out/legend-flying-canoe/vo/${id}.wav`, [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""];
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,afade=t=in:d=0.01,${ex.includes("aecho") ? "apad=pad_dur=0.5," : ""}${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.92:level=false`);
}
const NV = ins.length / 2;

// ---- the score (already placed on the board clock); steps back under every line:
const SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8"));
// under most lines by 6.5 dB, deeper where the voice needs it
const DIP = { L01: 9, L02: 9, L03: 8, L18: 9, L19: 9, L20: 9, L23: 13, L21: 5.5, L22: 6 };
const step = ORDER.map((id) => { const l = LINE[id]; return `(1-${(1 - lin(-(DIP[id] ?? 6.5))).toFixed(4)}*min(clip((t-${(l.at - 0.16).toFixed(2)})/0.14,0,1),clip((${(TJ.lines[id].voEnd + 0.24).toFixed(2)}-t)/0.24,0,1)))`; });
const SCORE_G = -1.5;
for (const bus of ["tune", "dark"]) add(D + `sound/score-${bus}.ogg`, 0, `volume='${(lin(SCORE_G) / SC.scale).toFixed(4)}*${step.join("*")}':eval=frame`);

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

// ==== THE THREE KNOCKS: one real knuckle on a wooden door, a block's thump under it for body; the onset at sample 0. The same file everywhere.
const pcmOf = (p, sr = 44100) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const onset = (p) => { const a = pcmOf(p); let m = 0; for (const v of a) m = Math.max(m, Math.abs(v)); return a.findIndex((v) => Math.abs(v) > 0.2 * m) / 44100; };
const trimOn = (file, pre, out) => { ff("-i", file, "-af", pre, "-ar", "44100", "-ac", "1", `${TMP}/raw.wav`); ff("-i", `${TMP}/raw.wav`, "-af", `atrim=start=${Math.max(0, onset(`${TMP}/raw.wav`) - 0.001).toFixed(4)},asetpts=PTS-STARTPTS`, out); };
const KNOCK = `${TMP}/knock.wav`;
trimOn(shelf("knock-again", 1).file, "atrim=0:0.4", `${TMP}/k1.wav`); trimOn(shelf("thump-wood", 0).file, "lowpass=f=1200", `${TMP}/k2.wav`);
ff("-i", `${TMP}/k1.wav`, "-i", `${TMP}/k2.wav`, "-filter_complex", "[0:a]equalizer=f=210:t=q:w=1:g=5,equalizer=f=1900:t=q:w=1:g=3[a];[1:a]volume=0.6[b];[a][b]amix=inputs=2:normalize=0:duration=longest,afade=t=out:st=0.24:d=0.1,atrim=0:0.34", "-ar", "44100", "-ac", "1", KNOCK);
const knockAt = (t, db, pre = "") => { const m = level(KNOCK, pre); add(KNOCK, t - 0.001, `${pre}volume=${(db - m.peak).toFixed(2)}dB`); rows.push(["KNOCK", t.toFixed(3), `${db}`]); };
const ROOM = "apad=pad_dur=0.25,aecho=1:0.88:41|67|97:0.2|0.13|0.07,";
K["10"].forEach((t, i) => knockAt(t, -4.5 + (i === 2 ? 0.7 : 0), ROOM)); K["33"].forEach((t, i) => knockAt(t, -4.5 + (i === 2 ? 0.7 : 0), ROOM));
K["34"].forEach((t, i) => knockAt(t, -3.5 + (i === 2 ? 0.7 : 0), "equalizer=f=2600:t=q:w=1:g=2,"));                          // dry, near

// ==== THE WOOD: ten sounds, all wood (creaking chair, ship, floorboards, a daxophone = a bowed wooden tongue, split logs, a sawn trunk)
const WOOD = {};
// layers: [shelf id, take, from s, length s, filters, delay s, dB]; every layer is levelled to its own peak first
const mk = (name, layers, post = "") => {
  const out = `${TMP}/w-${name}.wav`, a = [], g = [];
  layers.forEach(([id, take, ss, len, pre, dl, db], i) => { const file = shelf(id, take).file, r = pre.match(/asetrate=(\d+)/), L = len / (r ? r[1] / 44100 : 1), m = level(file, pre, ss, len); a.push("-i", file);
    g.push(`[${i}:a]aformat=channel_layouts=mono,aresample=44100,atrim=start=${ss}:duration=${len},asetpts=PTS-STARTPTS,${pre}afade=t=in:d=0.006,afade=t=out:st=${Math.max(0, L - Math.min(0.12, L / 3)).toFixed(3)}:d=${Math.min(0.12, L / 3).toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB,adelay=${Math.round(dl * 1000)}:all=1[l${i}]`); });
  ff(...a, "-filter_complex", g.join(";") + ";" + layers.map((_, i) => `[l${i}]`).join("") + `amix=inputs=${layers.length}:normalize=0:dropout_transition=0,${post}anull`, "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", out);
  WOOD[name] = { file: out, sec: dur(out) };
};
const TRUNK = "equalizer=f=150:t=q:w=3:g=9,equalizer=f=310:t=q:w=4:g=8,equalizer=f=480:t=q:w=5:g=6,equalizer=f=690:t=q:w=5:g=4,lowpass=f=1500,aecho=1:0.8:7|13|23:0.4|0.3|0.2,";   // a long hollow log
mk("creak", [["house-creak", 0, 0.58, 0.95, "highpass=f=200,", 0, -3], ["ax-creak", 1, 0, 0.9, rate(0.8), 0.05, -9]]);
mk("creak2", [["house-creak", 0, 4.0, 0.62, "highpass=f=200," + rate(0.85), 0, -3], ["floorboards", 0, 0.2, 0.9, rate(0.8), 0, -10]]);
mk("groan", [["ship-groan", 0, 6.6, 1.9, "highpass=f=90,lowpass=f=2600," + rate(0.72), 0, -3], ["wood-voice", 3, 0, 1.0, "lowpass=f=1400," + rate(0.42), 0.15, -8]]);
mk("breath", [["breath-slow", 0, 2.9, 1.5, rate(0.72), 0, -3], ["low-breath", 1, 0.05, 2.2, "", 0.1, -7], ["wood-voice", 1, 0.1, 0.9, "lowpass=f=600," + rate(0.4), 0.1, -13]], TRUNK);       // breath through a hollow trunk
mk("eye", [["house-creak", 0, 1.12, 0.36, "highpass=f=500," + rate(1.2), 0, -4], ["flesh-squelch", 1, 0, 0.16, "highpass=f=1100," + rate(1.35), 0.27, -9], ["taps-wood", 0, 0, 0.05, "highpass=f=1500,", 0.262, -9]]);   // dry creak + small wet click
mk("crack", [["wood-crack", 0, 0.02, 0.35, "", 0, -2], ["branch-crack", 0, 0.08, 0.4, "", 0, -4], ["axe-chop", 1, 0, 0.8, rate(0.7), 0, -6]]);
mk("split", [["wood-crack", 1, 0, 0.55, rate(0.8), 0, -3], ["wood-crack", 0, 0.75, 1.1, rate(0.8), 0.45, -5], ["cloth-tear", 0, 0.3, 1.4, "highpass=f=300," + rate(0.75), 0.1, -8], ["door-heavy", 0, 2.2, 1.6, rate(0.62), 0, -8]]);
mk("grip", [["leather-rub", 0, 2.2, 0.8, rate(0.7), 0, -4], ["floorboards", 1, 0.1, 1.2, rate(0.65), 0.05, -5]]);
mk("scream", [["wood-voice", 1, 0, 1.5, rate(0.62), 0, -2], ["wood-voice", 0, 0, 0.98, rate(0.45), 0.08, -5], ["door-heavy", 0, 2.6, 2.0, "highpass=f=300," + rate(0.85), 0, -4], ["saw-wood", 0, 1.6, 1.4, rate(0.6), 0.1, -9], ["wood-crack", 1, 0.2, 0.5, rate(0.7), 0.05, -5], ["lt-root-creak", 0, 1.3, 1.6, rate(0.8), 0.3, -7]]);   // like a falling tree
mk("squeal", [["wood-voice", 2, 0, 0.4, "highpass=f=900," + rate(1.9), 0, -3], ["wood-voice", 4, 0, 0.55, "highpass=f=900," + rate(1.7), 0.16, -4], ["wood-voice", 0, 0.1, 0.85, "highpass=f=1100," + rate(1.75), 0.44, -6]]);
mk("tick", [["taps-wood", 0, 0, 0.09, "", 0, -3], ["hammer-nail", 0, 0, 0.09, "lowpass=f=1500," + rate(0.8), 0, -8]]);                                                       // one bark finger closes
trimOn(shelf("chest-lid").file, rate(0.62), `${TMP}/b1.wav`); trimOn(shelf("wood-crack", 0).file, rate(0.7), `${TMP}/b2.wav`); trimOn(shelf("door-slam-real", 0).file, rate(0.7), `${TMP}/b3.wav`); trimOn(shelf("thump-wood", 1).file, rate(0.5), `${TMP}/b4.wav`); trimOn(shelf("teeth-snap").file, rate(0.8), `${TMP}/b5.wav`);
ff(...[1, 2, 3, 4, 5].flatMap((i) => ["-i", `${TMP}/b${i}.wav`]), "-filter_complex", "[0:a]volume=1.4[a];[1:a]volume=1[b];[2:a]volume=1.1[c];[3:a]volume=1.6[d];[4:a]volume=0.8[e];[a][b][c][d][e]amix=inputs=5:normalize=0:duration=longest,equalizer=f=90:t=q:w=1:g=5,atrim=0:0.6,afade=t=out:st=0.14:d=0.2", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", `${TMP}/w-bite.wav`); WOOD.bite = { file: `${TMP}/w-bite.wav`, sec: 0.34 };
const wood = (name, t, db, { r = 1, pre = "", len = 9, stop = 0, fi = 0, fo = 0.12 } = {}) => {
  const w = WOOD[name]; let L = Math.min(len, w.sec / r); if (stop) L = Math.min(L, stop - t); if (L <= 0.02) return; const p = (r === 1 ? "" : rate(r)) + pre, m = level(w.file, p), o = Math.min(fo, L);
  add(w.file, t, `${p}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${(L - o).toFixed(3)}:d=${o.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`); rows.push(["WOOD " + name, t.toFixed(2), `${db}`]);
};
const eye = (t, db, o) => wood("eye", t, db, o);                                                                                                                      // 2, 6, 11, 25, 34: the same one

// ==== paddles in the AIR: a soft wide swish cut out of real wind, swelling into the pull; the catch at the shot's start; strokes a second as the scene libs draw them
let sw = 0;
const swish = (t, db, len = 0.62) => { const k = sw++, [id, take, ss] = [["wind-gust", 0, 1.2], ["wind-leaves", 0, 3.1], ["wind-gust", 0, 2.6], ["wind-leaves", 0, 6.4], ["wind-window", 0, 1.4]][k % 5], file = shelf(id, take).file, pre = "highpass=f=260,lowpass=f=3400,equalizer=f=900:t=q:w=1:g=4,", m = level(file, pre, ss, len);
  add(file, t, `atrim=start=${ss}:duration=${len},asetpts=PTS-STARTPTS,${pre}afade=t=in:d=${(len * 0.45).toFixed(3)}:curve=qsin,afade=t=out:st=${(len * 0.45).toFixed(3)}:d=${(len * 0.55).toFixed(3)}:curve=qsin,volume=${(db - m.peak).toFixed(2)}dB`); rows.push(["swish", t.toFixed(2), `${db}`]); };
const strokes = (n, hz, b, db, first = 0) => { for (let t = S(n, first); t < b - 0.2; t += 1 / hz) swish(t, db); };

// ==== WEATHER AND ROOMS (no hum: real wind, real fire)
const AIR = [["wind-gust", 0], ["wind-leaves", 0], ["wind-window", 0], ["wind-grass", 0]], AIR2 = [["wind-leaves", 0], ["wind-gust", 0]], FIRE = [["fire-crackle", 0], ["fire-crackle", 1]], CALM = [["wind-grass", 0]], HP = "highpass=f=250,";
const GODT = 78.13, AFTER = 78.5;                                          // "God" starts; the last of his voice is gone
bed(AIR, 0, E(1), -33, { pre: HP, fi: 0.02, fo: 0.12 }); bed(AIR, S(3), E(3), -37, { pre: HP, fi: 0.2 });
bed(CALM, S(4), S(8), -48, { pre: HP }); bed(CALM, S(8), S(9), -48, { pre: HP }); bed(AIR2, F(9, "B"), S(10), -33, { pre: HP, fi: 0.2, fo: 0.04 });
bed(FIRE, S(10), S(12), -45, { pre: HP, fi: 0.05 }); bed([["wind-window", 0]], S(11), E(11), -44, { pre: HP, fi: 0.1, fo: 0.05 }); bed(FIRE, S(12), S(13), -40, { pre: HP }); bed(FIRE, S(13), S(14), -42, { pre: HP });
bed(CALM, S(14), S(17), -46, { pre: HP, fi: 0.1 }); bed(AIR, S(17), S(18), -38, { pre: HP, fi: 0.1 }); bed(AIR2, S(18), S(19), -33, { pre: HP }); bed(AIR, S(19), S(20), -31, { pre: HP, fi: 0.15 });
bed(AIR2, S(20), S(21), -40, { pre: HP }); bed(AIR, S(21), S(22), -34, { pre: HP }); bed(AIR, S(23), GODT, -43, { pre: HP, fi: 0.5, fo: 0.03 });
bed(AIR2, S(27), F(27, "B", 1.48), -32, { pre: HP, fi: 0.3, fo: 0.01 }); bed(CALM, S(28), S(29), -46, { pre: HP, fi: 0.4 }); bed(AIR, S(29), S(30), -36, { pre: HP, fi: 0.1 }); bed(CALM, S(30), F(30, "B"), -46, { pre: HP }); bed(AIR2, F(30, "B"), S(31, 1.3), -32, { pre: HP, fo: 0.2 });
bed(FIRE, S(32), K["33"][0] - 0.06, -44, { pre: HP, fi: 0.5, fo: 0.04 });

// ==== 1: snow slides off the roof, the canoe comes, his held breath
one("stone-crush", S(1, 0.42), -13, 1.0, { pre: "highpass=f=180,lowpass=f=1500,", fo: 0.5, on: false }); cut("steps-snow-real", 1, 1.05, S(1, 0.12), -14, 0.9, "highpass=f=300," + rate(0.75), 0.5); cut("sand-hiss", 0, 1.2, S(1, 0.2), -17, 1.2, "highpass=f=500,", 0.6); one("body-fall", S(1, 1.12), -16, 0.5, { pre: "lowpass=f=900," });
wood("creak", S(1, 0.0), -15); wood("groan", S(1, 1.35), -19, { len: 1.1, fo: 0.3 }); strokes(1, 0.8, E(1), -20); one("breath-scared", S(1, 0.02), -20, 0.7, { pre: "lowpass=f=1300," });
// ==== 2: nothing but wood; the eye
wood("creak2", S(2, 0.02), -14); wood("grip", S(2, 0.3), -19, { len: 0.6 }); eye(S(2, 0.76), -6.5); wood("creak", S(2, 1.36), -13, { r: 1.25, len: 0.55 });
// ==== 3: he breathes out; the clouds part
one("sigh-man", S(3, 0.85), -17, 1.4, { take: 1, fo: 0.5 }); wood("creak", S(3, 0.2), -21); wood("creak2", S(3, 2.75), -20); strokes(3, 0.8, E(3), -21); swish(F(3, "B", 0), -15, 1.5);
// ==== 4: the snow plug, the shovel; wolves
one("body-fall", S(4, 0.22), -8, 0.6, { take: 1, pre: "lowpass=f=2200," }); cut("steps-snow-real", 0, 2.35, S(4, 0.16), -8, 0.6, rate(0.8), 0.3); cut("steps-snow-real", 1, 1.15, S(4, 0.75), -13, 0.35, "", 0.1); cut("steps-snow-real", 1, 3.05, S(4, 1.25), -14, 0.45, rate(0.9), 0.15); one("bus-dust", S(4, 0.5), -21, 1.4, { fo: 0.6 });
one("sigh-man", W("L04", "far", 0.42), -20, 1.0, { take: 0, fo: 0.4 }); one("howl", S(4, 1.4), -25, 4.5, { take: 1, on: true, fo: 1.6, pre: "highpass=f=300,lowpass=f=2200,aecho=0.9:0.8:310|570:0.35|0.2," });
// ==== 5-7: it sleeps: breath through a hollow trunk every 3.4 s; the lantern's handle; Pierre's cross on the branch
wood("breath", S(5, 0.95), -12, { fo: 0.6 }); wood("breath", S(5, 3.05), -9, { r: 0.92, fo: 0.8 }); wood("creak", S(5, 1.75), -21, { r: 0.8 }); one("bus-dust", S(5, 3.35), -25, 0.9, { take: 1, fo: 0.4 });
const HANDLE = (t, db) => { cut("ax-hook", 0, 0.05, t, db, 0.5, "highpass=f=700,", 0.2); }; [S(5, 0.3), S(5, 2.45), S(6, 0.12), S(6, 1.75), S(6, 3.0), S(7, 0.15), S(7, 1.5)].forEach((t, i) => HANDLE(t, -22 - (i % 3)));
[[0.75, 0.9], [1.42, 1.1], [2.75, 1]].forEach(([s, r]) => eye(S(6, s), -19, { r })); wood("breath", S(6, 3.05), -15, { r: 0.85, fo: 0.8 }); one("hand-pat", W("L06", "anywhere", 0.1), -20, 0.3, { take: 1, pre: rate(0.8) }); wood("grip", W("L06", "anywhere", 0.3), -20, { len: 0.8 });
one("kr-chain-wood", W("L07", "cross", 0.09), -13, 0.6, { take: 1, pre: "highpass=f=600," + rate(1.35) }); cut("ax-hook", 1, 0, W("L07", "cross", 0.2), -17, 0.5, "highpass=f=1200," + rate(1.3), 0.2); one("branch-snap", W("L07", "cross", 0.05), -23, 0.3, { take: 1, pre: "lowpass=f=2500," }); wood("breath", S(7, 2.95), -15, { r: 0.8, fo: 0.8 });
// ==== 8: the boot, the huge breath in, the scarf, the roar into the wool (never a word)
[[0.36, 1.0], [0.82, 0.85]].forEach(([s, r], i) => { cut("steps-snow-real", 0, [2.4, 5.0][i], S(8, s - 0.06), -11, 0.45, rate(r), 0.15); one("leather-rub", S(8, s + 0.1), -21, 0.5); });
cut("breath-slow", 1, 3.0, S(8, 1.0), -11, 0.78, "highpass=f=200," + rate(0.95), 0.05); const GAG = W("L08", "church");
one("scream-man", GAG - 0.2, -16, 0.22, { take: 2, on: true, pre: "lowpass=f=1800," + rate(0.6), fo: 0.04 }); one("vl-cloth-throw", GAG, -10, 0.5, { take: 3 }); one("cloth-flap", GAG + 0.12, -16, 0.5, { fo: 0.2 }); one("s2-string", GAG + 0.27, -14, 0.45, { take: 1 }); one("s2-string", GAG + 0.57, -14, 0.45, { take: 2 });
const WOOL = "lowpass=f=620,lowpass=f=900,equalizer=f=260:t=q:w=1:g=5,"; one("groan-man", GAG + 0.18, -9, 1.0, { on: true, pre: WOOL + rate(0.85), stop: E(8), fo: 0.12 }); one("scream-man", W("L08", "words", 0.2), -14, 0.8, { take: 0, on: true, pre: WOOL + rate(0.7), stop: E(8), fo: 0.1 });
// ==== 9: the ribs close; through the tree tops
[0.72, 0.78, 0.84, 0.9].forEach((s, i) => { wood("tick", S(9, s), -15 + i, { r: 0.7 }); wood("grip", S(9, s - 0.42), -16 + i, { len: 0.5, r: 1 + 0.08 * i }); });
const UP9 = F(9, "B"); one("branch-crack", UP9 + 0.2, -8, 0.6, { take: 1 }); one("branch-crack", UP9 + 0.42, -9, 0.5, { take: 0 }); one("stick-snap", UP9 + 0.6, -13, 0.5); wood("groan", UP9, -18, { fo: 0.4 }); one("wind-leaves", UP9 + 0.3, -18, 1.6, { fo: 0.8 }); cut("steps-snow-real", 0, 3.55, UP9 + 0.15, -14, 0.7, "", 0.4); one("bus-dust", UP9 + 0.4, -19, 1.3, { fo: 0.6 }); swish(UP9 + 0.05, -14, 1.3);
// ==== 10-11: feet, room, fire; twelve far strokes; the marks open at the wood's edge
for (let t = S(10, 1.32), i = 0; t < S(11); t += 60 / 116 / 2, i++) one("step-wood", t, -25 + (i % 2 ? 2 : 0) + (i % 3), 0.3, { take: i % 8, pre: "lowpass=f=1800," });
one("iz-cloth", K["10"][2] + 0.12, -19, 0.6, { take: 0 }); one("gasp", K["10"][2] + 0.22, -21, 0.6, { take: 2 });
for (let i = 0; i < 12; i++) one("clock-strike", 31.72 + i * 0.53, -25 + (i > 5 ? 2 : 0), 0.95, { take: i % 8, on: false, fo: 0.45, pre: "highpass=f=250,lowpass=f=2400,aecho=0.9:0.8:90|170:0.3|0.2," });
one("wind-gust", S(11, 0.7), -22, 2.2, { fo: 0.8 }); one("iz-kiss", W("L10", "kiss", 0.3), -22, 0.4, { take: 0 });
for (let i = 0; i < 9; i++) eye(S(11, 1.36 + 0.12 * i), -17 + i * 0.6, { r: [1, 1.12, 0.9, 1.2, 0.84, 1.06, 0.95, 1.16, 1][i], stop: E(11) }); wood("groan", S(11, 2.2), -20, { r: 0.8, stop: E(11), fo: 0.05 });
// ==== 12: the scrap; it squeals in the fire
wood("creak2", W("L11", "here", 0.05), -24, { r: 1.9, len: 0.3 }); const DROP = F(12, "B", 0.33); one("dry-rustle", DROP - 0.02, -20, 0.3, { take: 1 }); one("fire-whoosh", DROP + 0.02, -15, 1.1, { fo: 0.4 }); wood("squeal", DROP + 0.07, -7, { fo: 0.25 }); one("sizzle", DROP + 0.05, -17, 0.9, { fo: 0.4 }); cut("fire-crackle", 0, 3.1, DROP + 0.5, -14, 0.6, HP, 0.2);
// ==== 13: the cross slides into the cloth
one("bb-cloth", S(13, 0.3), -22, 1.0, { take: 0, fo: 0.4 }); const POCKET = W("L13", "coat", 0.1); one("kr-chain-wood", POCKET - 0.05, -20, 0.35, { take: 3, pre: "highpass=f=1800," + rate(1.6) }); one("iz-cloth", POCKET + 0.12, -15, 0.7, { take: 1, fo: 0.3 }); [0.1, 0.4].forEach((s, i) => one("hand-pat", W("L13", "safe", s), -18 - i, 0.3, { take: 2, pre: "lowpass=f=1800," })); one("sigh-man", W("L13", "safe", 0.7), -25, 0.8, { take: 2, fo: 0.3, pre: rate(1.5) });
// ==== 14: two knots; Leon giggles behind the wool, hiccups; Louis climbs in
[[0.45, 1], [1.05, 4]].forEach(([s, k]) => { one("s2-string", S(14, s), -12, 0.45, { take: k }); one("vl-cloth-throw", S(14, s - 0.08), -18, 0.4, { take: k }); });
one("iz-noselaugh", S(14, 0.55), -13, 1.5, { take: 0, on: true, fo: 0.3, pre: "lowpass=f=1300," + rate(0.9) }); one("choke-gag", S(14, 1.85), -14, 0.32, { take: 0, pre: "lowpass=f=1500," + rate(1.45) }); one("iz-noselaugh", S(14, 2.25), -14, 1.4, { take: 3, on: true, fo: 0.4, pre: "lowpass=f=1200," + rate(0.9) }); one("choke-gag", S(14, 4.02), -16, 0.3, { take: 0, pre: "lowpass=f=1300," + rate(1.55) });
wood("creak", F(14, "B", 0.15), -18, { r: 0.85 }); one("step-wood", F(14, "B", 0.3), -17, 0.4, { take: 3 }); one("iz-cloth", F(14, "B", 0.58), -13, 0.6, { take: 1 }); wood("creak2", F(14, "B", 1.45), -20);
// ==== 15: her steps stop where the tracks stop; snow trickles down; her breath
[0.03, 0.6, 1.2, 1.8, 2.24].forEach((s, i) => cut("steps-snow-real", i % 2, [2.4, 1.15, 5.0, 3.05, 5.35][i], S(15, s), -13 - (i === 4 ? 3 : 0), 0.4, "", 0.14)); HANDLE(S(15, 0.4), -23); HANDLE(S(15, 1.45), -23); HANDLE(S(15, 2.45), -25);
one("sand-hiss", W("L15", "stop", 0.12), -19, 1.3, { take: 2, on: true, fo: 0.6 }); one("bus-dust", W("L15", "stop", 0.25), -22, 1.0, { fo: 0.4 }); one("breath-scared", S(15, 2.95), -18, 0.8, { fo: 0.3 }); swish(S(15, 3.0), -21, 0.7);
// ==== 16: paddles in the air above her
strokes(16, 0.6, E(16), -13); wood("creak", S(16, 0.7), -20, { r: 0.8 }); wood("groan", S(16, 1.95), -20, { r: 0.85, len: 1.5 }); one("iz-gasp", W("L16", "cross", 0.12), -16, 0.6, { take: 0 });
// ==== 17: happy; the pocket touches the bark
swish(S(17, 0.1), -18, 0.8); one("laugh-men-loud", S(17, 0.55), -20, 0.7, { take: 1, on: true, pre: "lowpass=f=2500,", fo: 0.25 }); one("leather-rub", F(17, "B", 0.2), -19, 0.5); const TOUCH = F(17, "B", 0.35);
wood("grip", TOUCH, -11, { len: 0.9 }); one("sizzle", TOUCH + 0.12, -20, 1.4, { on: true, fo: 0.4 }); wood("creak2", TOUCH + 0.5, -14, { r: 0.8 });
// ==== 18: hiss, smoke, the wood screams; the clench; everybody stares at Leon
one("sizzle", S(18, 0.05), -5, 1.6, { on: true, fo: 0.6 }); one("hiss-cat", S(18, 0.1), -15, 0.8, { on: true, pre: rate(0.7), fo: 0.3 }); wood("scream", F(18, "B", -0.06), -3.5, { len: 1.5, fo: 0.35 }); wood("crack", F(18, "B", 0.02), -8); [0.2, 0.26, 0.32, 0.38].forEach((s, i) => { wood("tick", F(18, "B", s), -10, { r: 0.75 + 0.06 * i }); }); wood("grip", F(18, "B", 0.12), -8, { r: 0.8 });
one("scream-man", F(18, "B", 0.12), -19, 0.5, { take: 2, pre: "lowpass=f=2200,", fo: 0.2 }); bed([["fire-crackle", 1]], S(18, 0.4), S(21), -33, { pre: HP });
[0.48, 0.63, 0.78, 0.92].forEach((s, i) => one("s2-sheet", F(18, "C", s), -17, 0.3, { take: i })); one("groan-man", F(18, "C", 0.55), -15, 0.75, { on: true, pre: WOOL + rate(1.25), fo: 0.2 });
// ==== 19: pockets; then only wind
[0.62, 0.82].forEach((s, i) => one("iz-cloth", S(19, s), -15, 0.5, { take: i })); one("bb-cloth", S(19, 1.05), -19, 0.5, { take: 1 }); one("wind-howl", S(19, 1.2), -19, 2.0, { take: 1, fo: 0.7, pre: "highpass=f=300,", stop: S(20, 0.1) }); wood("creak", S(19, 1.4), -19, { r: 0.75 });
// ==== 20: the bark smoulders; the little chain
bed([["coals", 0]], S(20), S(21), -37, { pre: HP }); cut("ax-hook", 1, 0, S(20, 0.55), -22, 0.4, "highpass=f=1800," + rate(1.6), 0.2); wood("creak2", W("L19", "why", 0.35), -22, { r: 0.7 }); one("iz-cloth", W("L19", "why", 0.1), -22, 0.4, { take: 3 });
// ==== 21: the bow drops, the bark splits; he closes the fist; he lets go
wood("crack", S(21, 0.02), -2.5); wood("split", S(21, 0.05), -5, { len: 1.5, fo: 0.4 }); one("wind-gust", S(21, 0.4), -13, 1.5, { fo: 0.6 }); wood("groan", F(21, "B", 0.2), -17, { r: 0.85 }); one("leather-rub", F(21, "B", 0.26), -17, 0.6); one("breath-scared", F(21, "B", 1.0), -19, 0.9, { fo: 0.3 }); one("iz-cloth", F(21, "B", 1.3), -19, 0.5, { take: 0 });
cut("kr-chain-wood", 3, 0, F(21, "B", 1.86), -16, 0.22, "highpass=f=1500," + rate(1.5), 0.1);
// ==== 22: the cross falls, turning; then a soft tick in the snow
bed([["wind-howl", 1], ["wind-gust", 0]], S(22), F(22, "B"), -24, { pre: "highpass=f=300,", fi: 0.25, fo: 0.05 }); for (let i = 0, t = S(22, 0.1), d = 0.36; t < F(22, "B") - 0.12; i++, t += d, d *= 0.88) swish(t, -13 + i, d * 1.15);
const TICK = F(22, "B", 0.24); cut("ax-hook", 1, 0, TICK, -15, 0.16, "highpass=f=1500," + rate(1.5), 0.1); cut("steps-snow-real", 1, 1.2, TICK + 0.004, -17, 0.2, "highpass=f=500," + rate(1.2), 0.12);
// ==== 23: they breathe out; Leon laughs behind the wool, Tom cries and laughs; calm strokes
one("sigh-man", S(23, 0.35), -16, 1.5, { take: 0, fo: 0.6 }); one("sigh-man", S(23, 0.6), -19, 1.3, { take: 1, fo: 0.6, pre: rate(1.12) }); one("laugh-men-loud", W("L21", "again", 0.35), -16, 1.5, { take: 0, on: true, pre: "lowpass=f=1000," + rate(0.88), stop: GODT, fo: 0.25 }); one("hr-sob", S(23, 1.9), -24, 1.3, { take: 0, on: true, pre: rate(0.85), fo: 0.4, stop: GODT }); one("laugh-men-loud", S(23, 2.2), -21, 1.2, { take: 2, on: true, pre: rate(1.2), fo: 0.4, stop: GODT });
strokes(23, 0.42, S(24), -19, 1.55); wood("creak", S(23, 1.2), -24);
// ==== 25: nothing at all. One eye. Then a dozen small wet clicks in a wave (-38 dBFS in the master).
const MG = Number(process.env.MG ?? 6.9);
eye(S(25, 0.72), -33 - MG);
for (let i = 1; i < 15; i++) cut("flesh-squelch", 1, 0.02 + 0.03 * (i % 4), S(25, 1.32 + 0.045 * i + 0.006 * ((i * 7) % 5 - 2)), -38 - MG, 0.045, "highpass=f=1200," + rate(1.2 + 0.09 * (i % 5)), 0.03);      // one per eye
// ==== 26: it speaks; the wood creaks under the words
wood("groan", S(26, 0.03), -11, { r: 0.9, len: 2.1, fo: 0.4 }); wood("grip", LINE.L23.at - 0.02, -19, { r: 0.7, len: 0.75 }); wood("creak", TJ.lines.L23.voEnd + 0.12, -10, { r: 0.65 }); wood("breath", TJ.lines.L23.voEnd + 0.1, -13, { r: 0.8, len: 1.0, fo: 0.2 }); one("breath-scared", S(26, 1.35), -19, 0.8);
// ==== 27: it rolls over, they fall and shout, far; ten fingers close, one bite, nothing
wood("scream", S(27, 0.0), -10, { r: 0.75, len: 1.1, fo: 0.5 }); wood("crack", S(27, 0.05), -9); one("wind-howl", S(27, 0.8), -16, 1.8, { take: 2, fo: 0.5 });
const FARV = (lp) => `highpass=f=250,lowpass=f=${lp},aecho=0.9:0.8:120|230:0.25|0.15,`;
[["scream-man", 0, 0.42, 0.95, -7.5, 2600], ["scream-man", 2, 0.5, 1.12, -8.5, 2300], ["scream-far", 0, 0.68, 0.9, -8.5, 2200], ["scream-man", 1, 0.85, 0.82, -10.5, 1900]].forEach(([id, k, s, r, db, lp]) => one(id, S(27, s), db, 1.2, { take: k, on: true, pre: FARV(lp) + rate(r), fo: 0.6 }));
const BITE = F(27, "B", 1.55); wood("groan", F(27, "B", 0.0), -14, { r: 0.7, stop: BITE - 0.07 }); wood("split", F(27, "B", 0.05), -14, { r: 0.8, len: 1.1 }); for (let i = 0; i < 10; i++) wood("tick", F(27, "B", 0.92 + 0.05 * i), -14 + 0.9 * i, { r: 0.6 + 0.045 * i }); wood("grip", F(27, "B", 0.9), -12, { stop: BITE - 0.07 });
wood("bite", BITE - 0.001, -0.5);
one("hand-pat", F(27, "C", 0.25), -17, 0.3, { take: 1, pre: "lowpass=f=900," + rate(0.7) }); cut("steps-snow-real", 1, 1.2, F(27, "C", 0.25), -20, 0.2, "highpass=f=400,", 0.12);
// ==== 28: paddles in the air, coming
[[0.35, -27], [1.6, -23]].forEach(([s, db]) => swish(S(28, s), db, 0.8)); [W("L24", "hears", 0), S(28, 3.1)].forEach((t, i) => swish(t, -18 + 3 * i, 0.75)); wood("creak", S(28, 3.0), -23, { r: 0.7, pre: "lowpass=f=1500," }); cut("ax-hook", 1, 0, S(28, 1.9), -25, 0.4, "highpass=f=1600," + rate(1.4), 0.2);
// ==== 29: four men of wood, one stroke; breathing wood
strokes(29, 0.62, E(29), -9); for (let t = S(29, 0.02); t < E(29) - 0.2; t += 1 / 0.62) { wood("creak2", t, -12, { r: 0.75 }); wood("tick", t, -13, { r: 0.55 }); } wood("grip", S(29, 0.55), -13, { r: 0.7 }); wood("breath", S(29, 0.15), -11, { r: 0.8, fo: 0.6 }); eye(S(29, 1.18), -13, { r: 0.9 }); wood("groan", S(29, 1.5), -14, { r: 0.75, len: 1.4, fo: 0.3 });
// ==== 30: the throw, the hiss, a scream like a falling tree
const THROW = S(30, 0.76), HIT30 = F(30, "B", 0.75); one("tk-bolo-swing", THROW, -10, 0.4, { pre: rate(0.6) }); one("vl-cloth-throw", THROW - 0.03, -14, 0.4, { take: 1 }); for (let i = 0; i < 4; i++) { swish(F(30, "B", 0.05 + 0.17 * i), -15 + i, 0.2); } cut("ax-hook", 1, 0, F(30, "B", 0.1), -20, 0.4, "highpass=f=1800," + rate(1.7), 0.2);
one("sizzle", HIT30, -8, 1.6, { on: true, fo: 0.6 }); wood("crack", HIT30, -4); wood("scream", HIT30 + 0.05, -4, { r: 0.9, stop: S(31, 0.9), fo: 0.5 }); wood("scream", HIT30 + 0.2, -11, { r: 1.35, stop: S(31), fo: 0.3 });
// ==== 31: the hull tears, crash behind the trees, tree tops, snow; then nothing
wood("split", S(31, 0.0), -5); wood("split", S(31, 0.4), -9, { r: 1.2 }); [0.12, 0.3, 0.52, 0.7, 0.95].forEach((s, i) => wood("crack", S(31, s), -10 - (i % 2) * 2, { r: 0.85 + 0.12 * i, len: 0.4 })); one("golem-door-split", S(31, 0.55), -9, 1.6, { fo: 0.5 });
const CRASH = F(31, "B", 0.02), END31 = E(31, -0.62); one("golem-cart-crash", CRASH + 0.08, -4, 1.1, { stop: END31, fo: 0.6 }); wood("bite", CRASH, -4); one("branch-crack", CRASH + 0.02, -7, 0.6, { take: 1, stop: END31 }); one("wood-clatter", CRASH + 0.35, -13, 0.6, { take: 2, stop: END31, fo: 0.25 }); one("wind-leaves", CRASH + 0.25, -14, 1.2, { stop: END31, fo: 0.5 }); one("stone-crush", CRASH + 0.2, -13, 1.0, { pre: "lowpass=f=700,", stop: END31, fo: 0.6 }); one("bus-dust", CRASH + 0.45, -17, 1.0, { stop: END31, fo: 0.35 });
// ==== 32: the fire, her cup
one("spoon-cup", S(32, 0.28), -24, 0.3); one("bowl-scrape", S(32, 0.2), -25, 0.5, { take: 1 }); one("iz-breath-out", S(32, 2.2), -25, 1.0, { fo: 0.4 });
// ==== 33: she jumps up
const J = K["33"][2]; one("gasp", J + 0.1, -15, 0.6, { take: 2 }); one("chair-drag", J + 0.28, -10, 0.75, { fo: 0.25 }); one("bs-chair", J + 0.4, -17, 0.5, { take: 1 }); one("bs-cups", J + 0.24, -22, 0.5, { fo: 0.3 }); one("bs-sob", J + 0.62, -17, 0.5, { take: 2, stop: E(33), fo: 0.05 });
// ==== 34: shot 2's creak; the hand; her breath held; the knocks (above)
wood("creak2", S(34, 0.06), -21, { r: 1.3, len: 0.4 }); eye(S(34, 0.3), -6.5); const CLAP = F(34, "B", 0.15); one("hand-pat", CLAP, -5, 0.35, { take: 0 }); one("s2-scared", CLAP + 0.02, -17, 0.35, { take: 1, fo: 0.1 });

// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`, full = `${TMP}/full.f32.wav`;
const bus = (a, b, o) => Array.from({ length: b - a }, (_, i) => `[a${i + a}]`).join("") + `amix=inputs=${b - a}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`;
// true silence: after "God" (25), after the bite (27), after the crash (31), after the hand (34); no tail after the end
// and under four lines that the measurement found too close (the fix pass): everything but the voices steps back further
const EXTRA = [["L23", 5]].map(([id, d]) => { const l = LINE[id]; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; });
const SIL = { "27 bite": [BITE - 0.065, BITE - 0.003], 25: [AFTER, S(25, 0.7)], "25 end": [S(25, 2.12), S(26, -0.005)], 27: [F(27, "C", 0.03), F(27, "C", 0.235)], "27 end": [F(27, "C", 0.75), S(28, -0.005)], 31: [E(31, -0.6), S(32)], 33: [S(33, 0.0), K["33"][0] - 0.004], 34: [CLAP + 0.5, K["34"][0] - 0.004] };
const GATE = `volume='(1-min(1,${Object.values(SIL).map(([a, b]) => `between(t,${a.toFixed(3)},${b.toFixed(3)})`).join("+")}))${EXTRA.map((e) => "*" + e).join("")}':eval=frame`;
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
console.log("true silences (dBFS):", Object.entries(SIL).map(([k, [a, b]]) => `${k}: ${rms(fm, a + 0.02, b - 0.02).toFixed(0)}`).join(" | "), "| last 0.1 s:", rms(fm, DUR - 0.1, DUR).toFixed(0));
{ const b = Math.floor((GODT + 0.02) * SR); console.log("rest around God:", [-0.3, -0.1, -0.03, 0.03, 0.1].map((d) => `${d}:${rms(pcm(rest), GODT + d, GODT + d + 0.05).toFixed(0)}`).join(" ")); void b; }
