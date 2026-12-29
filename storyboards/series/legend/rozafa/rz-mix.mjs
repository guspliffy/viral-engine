// Sound mix for "Rozafa": voices + the score and the lullaby (sound/score.py) + real effects and air -> mix at the board's 1x clock, stereo.
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   python3 storyboards/series/legend/rozafa/make-timing.py                       # takes -> out/legend-roz/vo + timing.json
//   nice -n 19 python3 storyboards/series/legend/rozafa/sound/score.py            # timing.json -> sound/{orch,pluck,pulse,tune}.ogg + score.json (its header: the CC0 instruments in out/instruments/)
//   nice -n 19 node storyboards/series/legend/rozafa/rz-mix.mjs [out.wav]         # -> /mnt/project-files/videos/folklore-legend/rozafa/sound/mix-1x.wav; prints the checks; TABLE=1 prints every sound
// Every position comes from timing.json (shots, framings, cues, words). A line without a recording (draft, or no wav) is left out and named.
// REUSE=1 keeps the stems of the last run (only after a change behind them), LAP=1 prints the times.
// TEST ONLY: VO=<dir> reads other takes (stand-ins for lines that are not read yet).
// Recordings: sound/fx (cut by sound/cuts.py, all CC0, listed there) and the shelf (CC0 recordings of FSD50K; a few generated effects of our own, assets/sfx/ai).
// Buses: vo | wet (the mother's stone room) | live (two breaths, hers) | mus (orch, pluck, pulse) | solo (the lullaby) | heart | cry (cough, baby) | stone (HER: grinding, ticks) | re (other effects) | bed (wind, room). HOLES cut within 8 ms. Under each line the band 0.9 to 5 kHz of everything else steps back by as much as THIS line needs (measured) until the line is 6 dB over all the rest (1 to 4 kHz); the lullaby is held 14 dB under the words.
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured.
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/rozafa/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-roz/mix", VO = TEST ?? "out/legend-roz/vo"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const V0 = (id, s = 0) => TJ.lines[id].voiced[0][0] + s, VE = (id, s = 0) => TJ.lines[id].voEnd + s;
const FX = (n) => `${D}sound/fx/${n}.ogg`;
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), silent = new Set();
// measurements are kept from run to run (keyed by the file and its time of change)
const CACHE = `${TMP}/levels.json`, lv = new Map(existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : []), stamp = (file) => `${file}|${statSync(file).mtimeMs}`;
const level = (file, pre, a = 0, len = 0) => {
  const key = [stamp(file), pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a > 0.0005 ? ["-ss", a.toFixed(4)] : []), "-i", file, ...(len ? ["-t", String(len)] : []), "-af", `aformat=channel_layouts=mono,${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  if (!/max_volume/.test(t)) throw new Error(`level: ${file} ${pre}\n${t.slice(-600)}`);
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-91"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o);
  if (o.peak < -60) silent.add(`${file}@${a}`); return o;
};
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: Math.max(TJ.lines[id].voEnd, at + 0.1) }; }
const TAKE = (id) => `${VO}/${id}.wav`, HAVE = ORDER.filter((id) => (TEST || !(TJ.draft ?? []).includes(id)) && existsSync(TAKE(id))), MISSING = ORDER.filter((id) => !HAVE.includes(id));
const ins = [], f = [], bus = [], rows = []; let BUS = "vo";
// p = place from -1 (left) to 1 (right); a function text of t is allowed; "st" = the file is stereo and stays so
const add = (file, t0, chain, p = 0) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1; bus.push(BUS);
  const cut = lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : "", late = `adelay=${Math.round(Math.max(0, t0) * 44100)}S:all=1`;
  if (p === "st") f.push(`[${k}:a]aformat=channel_layouts=stereo,aresample=44100,${chain}${cut},${late}[a${k}]`);
  else if (typeof p === "string") f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${cut},${late},asplit=2[l${k}][r${k}];[l${k}]volume='cos((${p})*PI/4+PI/4)*1.414':eval=frame[L${k}];[r${k}]volume='sin((${p})*PI/4+PI/4)*1.414':eval=frame[R${k}];[L${k}][R${k}]join=inputs=2:channel_layout=stereo[a${k}]`);
  else { const a = (p + 1) * Math.PI / 4; f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${cut},${late},pan=stereo|c0=${(Math.cos(a) * Math.SQRT2).toFixed(3)}*c0|c1=${(Math.sin(a) * Math.SQRT2).toFixed(3)}*c0[a${k}]`); }
  return k;
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`, HP = "highpass=f=250,", LP = (h) => `lowpass=f=${h},`;

// ---- voices: N, J, F, A close, full, equally loud. M speaks from inside the wall: dry voice as warm and close as the others, nothing done to it; behind her only a short dark stone room (bus wet, made below)
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2800:t=o:w=1.4:g=1.5,", LOW = "equalizer=f=250:t=o:w=1.4:g=-0.8,equalizer=f=2800:t=o:w=1.4:g=2.5,", EQ = { N: FULL, J: FULL, A: FULL, M: FULL, F: LOW };
const lufs = (file, pre) => { const k = `I|${stamp(file)}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
const voice = (p, t, pre, I) => add(p, t, `${pre}volume=${(I - lufs(p, pre)).toFixed(2)}dB,alimiter=limit=0.9:level=false`, 0);
// a dull take (qa/voicebright.py calls it MUFFLED: under 0.5 % of its energy above 3 kHz) gets a gentle treble shelf, 3 or 4 dB; measured anew each run, so a swapped take is judged by itself. Every take ends in a 25 ms fade
const DULL = Object.fromEntries(spawnSync("python3", ["qa/voicebright.py", ...HAVE.map(TAKE)], { encoding: "utf8" }).stdout.split("\n").filter((l) => /MUFFLED/.test(l)).map((l) => [l.match(/([^/]+)\.wav/)[1], parseFloat(l.match(/([\d.]+) %/)[1]) < 0.3 ? 4 : 3]));
// even from voice to voice: all at the same LUFS; a voice with less in the band of the words (1-4 kHz; here the narrator) gets a third of that difference back, at most 0.8 dB
const CH = Object.fromEntries(HAVE.map((id) => [id, `highpass=f=75,${EQ[LINE[id].spk] ?? FULL}${DULL[id] ? `treble=g=${DULL[id]}:f=3000:t=s:w=0.7,` : ""}`])), FRONT = Object.fromEntries(HAVE.map((id) => {      // measured over the spoken stretches only
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", TAKE(id), "-af", CH[id] + "highpass=f=1000,lowpass=f=4000", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], { maxBuffer: 1 << 26 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let e = 0, n = 0;
  for (const [u, v] of TJ.lines[id].voiced) for (let i = Math.max(0, Math.round((u - LINE[id].at) * 16000)); i < Math.min(x.length, (v - LINE[id].at) * 16000); i++) { e += x[i] * x[i]; n++; }
  return [id, 10 * Math.log10(e / Math.max(1, n) + 1e-12) - lufs(TAKE(id), CH[id])]; }));
const MID = HAVE.reduce((a, id) => a + FRONT[id], 0) / Math.max(1, HAVE.length), EVEN = Object.fromEntries(HAVE.map((id) => [id, Math.max(-0.8, Math.min(0.8, 0.35 * (MID - FRONT[id])))]));
for (const id of HAVE) voice(TAKE(id), LINE[id].at, `${CH[id]}afade=t=out:st=${(dur(TAKE(id)) - 0.025).toFixed(3)}:d=0.025,`, -19 + EVEN[id] - (LINE[id].end - LINE[id].at < 0.6 ? 1.6 : 0));   // a single short word reads louder than a sentence at the same LUFS

// ---- the stone room behind M: her own words through a short dark burst of echoes (0.45 s, 200 to 1500 Hz), its level set 18 dB under her voice before the compressor, about 15 after it (brief: at least 14)
const IR = `${TMP}/room.wav`; ff("-f", "lavfi", "-i", "anoisesrc=c=white:r=44100:seed=11:a=0.5:d=0.45", "-af", "highpass=f=200,lowpass=f=1500,lowpass=f=1500,volume='if(lt(t,0.011),0,exp(-11*t))':eval=frame", "-ac", "1", IR);
BUS = "wet"; for (const id of HAVE.filter((i) => LINE[i].spk === "M")) { const w = `${TMP}/wet-${id}.wav`; ff("-i", TAKE(id), "-i", IR, "-filter_complex", `[0:a]aformat=channel_layouts=mono,aresample=44100,${CH[id]}apad=pad_dur=0.6[d];[d][1:a]afir=dry=1:wet=1:gtype=gn[o]`, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", w); const dry = -19 + EVEN[id]; add(w, LINE[id].at, `volume=${(dry - 18 - lufs(w, "")).toFixed(2)}dB`, 0); }
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip, rel = 0.2) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + rel + 0.02).toFixed(3)}-t)/${rel},0,1))`; }).join("+")}))`;

// ---- the score
BUS = "mus"; for (const [k, dip] of [["orch", 4], ["pluck", 2], ["pulse", 3]]) add(`${D}sound/${k}.ogg`, 0, `volume='${(1 / SC.scale[k]).toFixed(4)}*${under(dip)}':eval=frame`, "st");
BUS = "solo"; add(`${D}sound/tune.ogg`, 0, `volume=${(1 / SC.scale.tune).toFixed(4)}`, "st");      // held 14 dB under any words (measured below, TUNE DIP)
const to = (b) => { BUS = b; }; to("re");
const src = (id, take) => id.startsWith("fx:") ? { file: FX(id.slice(3)), skip: 0, hit: FI[id.slice(3)].hit, sec: FI[id.slice(3)].sec } : shelf(id, take);
const missed = [], late = [];                                            // late = sounds whose loudest moment lies behind (or in the fade of) their own cut: they begin later in the file, so that it is heard on the picture
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, fi = 0, stop = 0, on = false, p = 0, lead = Math.min(0.07, 0.25 * len) } = {}) => {
  const s = src(id, take), file = s.file, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1; let skip = s.skip;
  const room = Math.min(len, (s.sec - skip) / sp, stop ? stop - (t - (s.hit - skip) / sp) : 1e9), way = (s.hit - skip) / sp;
  if (!on && !/atrim/.test(pre) && way > Math.min(len, room) - 0.4 * Math.min(fo, len)) { skip = s.hit - lead * sp; fi ||= 0.006; late.push(`${id}@${t.toFixed(2)}`); }
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (!on && (s.hit - skip) / sp > L) missed.push(`${id}@${t.toFixed(2)}`); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${(+skip).toFixed(4)},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, p);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// a bed with no loop: chunks of different takes / offsets, crossfaded; db = mean
let bedK = 0;
const bed = (sr, a, b, db, { pre = "", fi = 0.3, fo = 0.3, p = 0 } = {}) => {
  const X = Math.min(0.6, (b - a) / 3), chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = sr[(bedK + i) % sr.length], s = src(id, take), L = s.sec, want = Math.min(b - t, L - 0.2), ss = Math.max(0, Math.min(L - want - 0.1, ((bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))));
    chunks.push([s.file, ss, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB,alimiter=limit=${Math.max(0.0625, Math.min(1, lin(db + 19))).toFixed(4)}:attack=1:release=30:level=false`, p);
  });
  bedK++; rows.push(["bed " + sr[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};
const HITS = [], hit = (name, t, bus = "re") => HITS.push([name, t, bus]);
// deterministic scatter
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const cloth = (t, db, len = 0.5, o = {}) => one(o.id ?? "leather-rub", t, db, len, { on: true, fi: 0.03, pre: (o.r ? rate(o.r) : "") + (o.pre ?? "highpass=f=180,"), p: o.p ?? 0, fo: Math.min(0.2, len / 2), stop: o.stop ?? 0 });
// a soft sound (cloth, a dry crack) placed by ITS OWN steepest rise inside the slice that starts at `from`: that falls on t
const riseIn = (file, from, pre) => { const k = `R|${stamp(file)}|${from}|${pre}`; if (lv.has(k)) return lv.get(k);
  const b = execFileSync("ffmpeg", ["-v", "error", "-ss", String(from), "-i", file, "-af", `${pre}atrim=0:0.45,highpass=f=200`, "-ac", "1", "-ar", "44100", "-f", "f32le", "-"], { maxBuffer: 1 << 24 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const env = (i) => { let s = 0; for (let j = Math.max(0, i); j < i + 132 && j < x.length; j++) s += x[j] * x[j]; return Math.sqrt(s / 132); };
  let best = 0, at = 0; for (let i = 0; i < x.length - 132; i += 44) { const g = env(i) - env(i - 176); if (g > best) { best = g; at = i; } } lv.set(k, at / 44100); return at / 44100; };
const sharp = (id, t, db, len, { take = 0, from = 0, r = 0, pre = "", p = 0, fo = 0.15 } = {}) => { const file = src(id, take).file, pr = (r ? rate(r) : "") + pre, w = riseIn(file, from, pr), m = level(file, pr, from, len * (r || 1));
  add(file, t - w - 0.001, `atrim=start=${from},asetpts=PTS-STARTPTS,${pr}atrim=0:${(len + w).toFixed(3)},afade=t=in:d=0.004,afade=t=out:st=${(len + w - Math.min(fo, len)).toFixed(3)}:d=${Math.min(fo, len).toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, p); rows.push([id, t.toFixed(2), `${db}`]); };
// wind: one stretch of the bed bus
const pick = (a, i) => a[((i % a.length) + a.length) % a.length];
const wind = (a, b, db, o = {}) => { const k = BUS; to("bed"); bed(o.src, a, b, db, { fi: 0.12, fo: 0.12, ...o }); to(k); };
// a heart: two beats, the first one on the cue; gap = time to the second
const heart = (i, t, db, gap, { r = 1, pre = "", stop = 0 } = {}) => { const b = BUS; to("heart"); [["lub", 0, 0], ["dub", gap, -2]].forEach(([n, d, v]) => one(`fx:${n}-${1 + (i % 3)}`, t + d, db + v, 0.3, { pre: (r !== 1 ? rate(r) : "") + pre, fo: 0.1, stop })); to(b); };
// ---- small tools of this film. HER SOUND goes on the bus "stone"; the picture may never be earlier than the sound: grinds begin 30 ms before their moment
const her = (f_) => { const b = BUS; to("stone"); f_(); to(b); }, GRIND = ["grind-2", "grind-5", "grind-6", "grind-4", "grind-3", "grind-7", "grind-1"];
const grind = (n, t, db, len, o = {}) => her(() => one(`fx:${n}`, t - (o.exact ? 0 : 0.03), db, len, { on: true, fi: o.fi ?? 0.012, fo: Math.min(o.fo ?? 0.1, len / 2), pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, stop: o.stop ?? 0 }));      // one movement of stone on stone
const tick = (i, t, db, p = 0, r = 1.12) => her(() => one(`fx:tick-${1 + (((i * 5) % 12) + 12) % 12}`, t, db, 0.12, { pre: rate(r + 0.05 * (i % 3)), fo: 0.05, p }));                    // a stone fingertip on stone
const crack = (i, t, db, o = {}) => her(() => one(`fx:crack-${1 + (i % 5)}`, t, db, o.len ?? 0.36, { pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, fo: 0.12, stop: o.stop ?? 0 }));
const trickle = (t, db, len, o = {}) => one("fx:trickle", t, db, len, { on: true, fi: 0.02, fo: 0.3, pre: (o.r ? rate(o.r) : "") + "highpass=f=400,", p: o.p ?? 0, stop: o.stop ?? 0 });
const live = (id, t, db, len, o = {}) => { const b = BUS; to("live"); one(id, t, db, len, { on: true, fi: o.fi ?? 0.03, fo: o.fo ?? 0.1, pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, stop: o.stop ?? 0 }); to(b); };
const child = (id, t, db, len, o = {}) => { const b = BUS; to("cry"); one(id, t, db, len, { fi: 0.01, fo: 0.1, ...o }); to(b); };
const ROOM = [["wind-window", 0], ["wind-chimney", 0], ["wind-howl", 2]], air = (a, b, db, o = {}) => wind(a, b, db, { src: ROOM, pre: "highpass=f=120,lowpass=f=1300,", ...o });
const lamp = (a, b, db) => { const k = BUS; to("bed"); bed([["fire-crackle", 0], ["fire-crackle", 1]], a, b, db, { pre: "highpass=f=300,lowpass=f=6000,", fi: 0.02, fo: 0.02 }); to(k); };

// ==== 1: second 0.00 LOUD: stone on stone at once, heavy drags one after the other, mortar trickles.  The film's last tenth of a second leads into the very same drag.  2: IT STOPS; the lamp flame
const TAIL = 0.12, OPEN = 0.42, G2 = FX("grind-2"), GL = -2.5 - level(G2, "", OPEN, 1.0).peak;
to("stone"); add(G2, 0, `atrim=start=${OPEN}:duration=1.05,asetpts=PTS-STARTPTS,afade=t=out:st=0.9:d=0.15,volume=${GL.toFixed(2)}dB`, 0.15);
to("loop"); add(G2, DUR - TAIL, `atrim=start=${(OPEN - TAIL).toFixed(3)}:duration=${TAIL},asetpts=PTS-STARTPTS,afade=t=in:d=${TAIL}:curve=qsin,volume=${GL.toFixed(2)}dB`, 0.15); to("re");
{ const z = S(2, 0.01); for (let t = 0.78, i = 1; t < z - 0.15; t += [1.02, 0.8, 1.1][i % 3], i++) grind(GRIND[i % 7], t, -3.5 - (i % 2), 1.35, { p: 0.35 - 0.3 * i, stop: z, r: 0.94 }); her(() => bed([["fx:roll", 0]], 0, z, -23, { fi: 0.004, fo: 0.02, pre: rate(0.86) })); hit("grind stops", z - 0.01, "stop"); }
trickle(0.22, -13, 2.6, { p: 0.3, stop: S(2, 0.25) }); lamp(0, S(7), -47); air(0, S(7), -52, { fi: 0.02 }); trickle(S(2, 0.5), -33, 0.7, { p: 0.4 });
one("iz-flame", S(2, 0.75), -31, 0.45, { take: 1, pre: "lowpass=f=2500,", fo: 0.2, p: 0.5 });
// ==== 4: the hand leaves him, then walks on its fingertips: hard single ticks; the last one, softer, on wood
grind("gritty", S(4), -11, Math.max(0.12, Q.tick4[0] - S(4) + 0.02), { p: -0.55, fo: 0.03 });
Q.tick4.forEach((t, i) => { tick(i, t, -2.5 + 0.2 * i, -0.55 + 0.11 * i); grind("grit-2", t + 0.05, -25, 0.09, { p: -0.55 + 0.11 * i, r: 1.1 }); hit(`tick4.${i + 1}`, t, "stone"); });
one("taps-wood", Q.sit4, -9, 0.3, { pre: rate(0.8) + "lowpass=f=2600,", fo: 0.15, p: 0.2 }); hit("sit4", Q.sit4); grind("grit-1", Q.sit4 + 0.2, -21, 0.7, { p: 0.2, r: 0.85 });
// ==== 5: the bed, the blanket; stone fingers begin to close.  6: HIT ONE
one("dr-mattress-creak", Q.up5 + 0.16, -13, 0.8, { take: 1, pre: "highpass=f=120,", p: -0.2 }); one("vl-sheet-slide", Q.up5 + 0.3, -19, 0.7, { take: 3, p: -0.2 });
{ const t = Q.snap6; grind("sarc-2", Math.max(S(6), t - 0.52), -10, 0.5, { p: 0.2, stop: t - 0.045, r: 0.9 });
  one("fx:chair", t, 0, 1.9, { p: 0.1, fo: 0.6, stop: S(7, 0.25) }); crack(3, t, -5, { r: 0.8 }); hit("snap6", t); one("fx:whip", t + 0.42, -11, 0.6, { p: 0.3 });
  grind("grind-4", t + 0.38, -5, 0.8, { p: 0.35, stop: S(7, 0.02), r: 0.95 }); one("wood-clatter", t + 0.62, -9, 0.7, { take: 2, pre: rate(0.85), p: 0.45, stop: S(7, 0.2) }); trickle(t + 0.6, -17, 0.9, { p: 0.4, stop: S(7, 0.25) }); }
// ==== 7, 8: grey morning, wind at the window; two strokes of chalk on stone.  She is stone: no sound of hers
wind(S(7), S(9), -37, { src: [["wind-window", 0], ["wind-howl", 1]], pre: "highpass=f=200,lowpass=f=2600,", fi: 0.4, fo: 0.4 });
Q.chalk7.forEach((t, i) => { one(`fx:chalk-${1 + i}`, t, i ? -14 : -11, 0.6, { pre: rate(0.9), p: 0.25, stop: i ? S(8, 0.25) : 0 }); hit(`chalk7.${i + 1}`, t); });
cloth(S(7, 0.35), -27, 0.7, { r: 0.8, p: 0.3 }); cloth(S(8, 0.12), -23, 0.7, { r: 0.75, p: 0.15 }); one("hands-rub-real", S(8, 0.75), -29, 0.6, { on: true, fi: 0.1, pre: "lowpass=f=3000," });
// ==== 9 and 28: DOOR, BOLT, KEY: one recording, one level, one place; its creak leads into the blow
const door = (t, name, end) => { one("fx:doorkey", t, -3, 3.3, { p: 0.3, fo: 0.5, stop: end }); hit(name, t); };
air(S(9), S(10), -48, { fi: 0.3 }); door(Q.shut9, "shut9", S(10, 0.2));
{ const g = [0, 0.4, 0.5, 0.86, 0.95, 1.05, 1.13, 1.24], room = Math.min(1, (S(10) - 0.1 - Q.wake9) / 1.3); g.forEach((d, i) => crack(i, Q.wake9 + d * room, -9 + 0.7 * i, { r: 1.25 - 0.05 * i, p: 0.3 - 0.08 * i, len: 0.3 })); hit("wake9", Q.wake9, "stone"); grind("gritty", Q.wake9 + 0.08, -15, 1.4, { stop: S(10), r: 0.85, fi: 0.4 }); }
// ==== 10: TWO BREATHS, not in time: the boy's, light, a cycle of 2.1 s; the man's, low, through his hand, 3.4 s.  11: a stone finger lifts and the man's breath breaks off IN THE MIDDLE; only the boy's goes on, until he holds it (13)
air(S(10), Q.silence[0], -50, { fi: 0.02 }); lamp(S(10), Q.silence[0], -50);
live("fx:boy", Q.breath10[0] + 0.02, -15, Q.inhale13 - Q.breath10[0] - 0.05, { p: -0.35, fo: 0.15 });
{ const mid = 4.95, skip = Math.max(0, mid - (Q.ear11 - Q.breath10[0])), t0 = Q.ear11 - (mid - skip), b = BUS; to("live"); const m = level(FX("man"), "lowpass=f=1100,", 0, 8);
  add(FX("man"), t0, `atrim=start=${skip.toFixed(3)}:end=${mid},asetpts=PTS-STARTPTS,lowpass=f=1100,equalizer=f=420:t=o:w=1.5:g=4,afade=t=in:d=0.03,afade=t=out:st=${(mid - skip - 0.012).toFixed(3)}:d=0.012,volume=${(-13 - m.peak).toFixed(2)}dB`, 0.5); rows.push(["fx:man", t0.toFixed(2), "-13"]); to(b); }
grind("grit-2", S(10, 0.08), -20, 0.5, { p: -0.3 });
grind("scr-1", Q.ear11 - 0.14, -8, 0.55, { exact: true, p: -0.25, r: 1.1, fo: 0.25 }); hit("ear11", Q.ear11 + 0.02, "stone");
// ==== 12: a small hand lays stone on his chest.  13: he breathes in, and holds it
grind("grit-1", Q.lay12 + 0.1, -21, 0.45, { p: -0.2, r: 0.9 }); one("iz-handlaid", Q.lay12 + 0.5, -21, 0.7, { take: 1, pre: "lowpass=f=2500,", p: -0.1 }); one("bb-cloth", Q.lay12 + 0.42, -25, 0.5, { take: 2, p: -0.1 });
live("fx:inhale", Q.inhale13 + 0.04, -9, 0.5, { p: -0.1, fo: 0.02, stop: Q.silence[0] + 0.05 }); hit("inhale13", Q.inhale13 + 0.06, "slow");
// ==== 14, 15: SILENCE: only the room. The hand feels its way (hardly heard); at strain15 the stone is at its end: creaks, higher and higher, like a rope; dust
air(Q.silence[0], S(16), -58, { fi: 0.05, fo: 0.01 });
grind("grit-1", S(15, 0.12), -29, 0.8, { p: -0.1, r: 0.8, fi: 0.2 }); grind("grit-2", S(15, 1.1), -28, 0.8, { p: 0.15, r: 0.8, fi: 0.2, stop: F(15, "B", 0.12) }); crack(2, F(15, "B", 0.1), -17, { r: 1.2, len: 0.2, p: 0.3 });
{ const [a, z] = Q.strain15, n = Math.max(3, Math.round((z - a) / 0.36)); for (let i = 0; i < n; i++) { const t = a + (z - a) * i / n, u = i / n; her(() => one(`fx:rope-${1 + (i * 3) % 7}`, t, -17 + 8 * u, 0.55, { on: true, fi: 0.02, pre: rate(0.75 + 0.75 * u) + "highpass=f=250,", fo: 0.12, p: 0.35, stop: z })); grind(pick(["sarc-2", "gritty", "sarc-1"], i), t, -16 + 8 * u, 0.42, { r: 0.95 + 0.6 * u, p: 0.3, fi: 0.05, stop: z }); if (i % 2) crack(i, t + 0.12, -15 + 7 * u, { r: 1.2 + 0.4 * u, len: 0.14, p: 0.35, stop: z }); }
  one("fx:dust", a + 0.1, -22, z - a - 0.1, { on: true, fi: 0.3, p: 0.35, stop: z }); trickle(a + 0.25, -23, 1.6, { p: 0.4, stop: z }); hit("strain15", a, "slow"); }
// ==== 16: three coughs, each louder; under the first the room explodes: the hand whips round
Q.cough16.forEach((t, i) => { child(`fx:cough-${i + 1}`, t, [-7, -3.5, 0][i], 0.42, { pre: rate(1.05), p: -0.3 }); hit(`cough16.${i + 1}`, t, "cry"); });
{ const t = Q.cough16[0]; grind("grind-5", t + 0.05, -3, 1.2, { exact: true, stop: S(17) - 0.05, r: 1.05, p: 0.25 }); one("fx:whip", t + 0.3, -5, 0.8, { p: 0.1 }); crack(3, t + 0.02, -7, { r: 0.75, p: 0.2 }); trickle(t + 0.1, -14, 1.4, { p: 0.3 }); grind("scr-3", t + 0.95, -8, 0.6, { p: -0.2, stop: S(17) - 0.02 }); }
cloth(F(16, "B", 0.05), -21, 0.7, { r: 0.7, p: 0.5 }); air(S(16), S(21), -51, { fi: 0.02 }); lamp(S(16), S(21), -51);
// ==== 17, 18: stone fingers on skin: soft, dry, tender
grind("grit-1", S(17, 0.15), -20, 0.8, { r: 0.8, fi: 0.15 }); one("hands-rub-real", S(17, 0.3), -25, 1.0, { take: 1, on: true, fi: 0.15 });
{ const a = S(18, 0.25), n = Math.max(3, Math.round((S(19) - a) / 0.55)); for (let i = 0; i < n; i++) { const t = a + (S(19) - a) * i / n; one("hand-pat", t, -22, 0.2, { take: i % 3, p: -0.2 + 0.12 * i }); grind("grit-2", t + 0.05, -27, 0.3, { r: 0.8, p: -0.2 + 0.12 * i, fi: 0.08 }); } }
// ==== 19: something scratches from BEHIND the stone: muffled, patient: two strokes, a rest; nearer in B
{ const [a, z] = Q.scratch19, B = F(19, "B"); for (let t = a + 0.12, i = 0; t < z - 0.4; t += i % 2 ? 0.52 : 0.86, i++) { const near = t > B; her(() => { one(`fx:scratch-${1 + (i % 4)}`, t, near ? -8 : -11, 0.5, { on: true, fi: 0.03, pre: `${rate(0.86)}lowpass=f=${near ? 2400 : 1500},equalizer=f=620:t=o:w=1.6:g=5,`, p: 0.05 * (i % 3) }); }); if (i % 2) trickle(t + 0.2, -27, 0.5, { p: 0.1 }); } hit("scratch19", a + 0.15, "stone"); }
// ==== 20: he hides his hand, very slowly: only cloth (the low note is the score's)
cloth(Q.hide20 - 0.15, -20, 1.0, { r: 0.65, p: 0.45 });
// ==== 21: far birds, a blade scrapes white plaster off the wall, the baby whimpers, white dust falls in water, one drop of milk; rise21: ONE crack, and the birds are gone; stone rises softly
wind(S(21), Q.rise21, -36, { src: [["iz-birds", 0], ["iz-birds", 1]], pre: "highpass=f=1500,lowpass=f=7000,aecho=0.8:0.7:130|270:0.25|0.15,", fi: 0.25, fo: 0.02, p: 0.5 }); air(S(21), S(24), -48, { fi: 0.2 });
one("fx:plaster", Q.scrape21[0] + 0.02, -9, Q.scrape21[1] - Q.scrape21[0], { on: true, fi: 0.02, p: -0.25, fo: 0.2 }); hit("scrape21", Q.scrape21[0] + 0.05);
child("fx:fuss-1", S(21, 0.75), -17, 0.9, { p: 0.2 }); child("fx:fuss-2", F(21, "B", 1.6), -19, 0.9, { p: 0.2 }); child("fx:fuss-3", F(21, "D", 0.9), -17, 0.9, { p: 0.2 });
one("fx:dust", F(21, "C", 0.05), -21, 1.6, { on: true, p: -0.1 }); one("drip-bowl", F(21, "C", 0.5), -8, 0.6, { take: 1, p: -0.1 }); hit("milk drop", F(21, "C", 0.5));
crack(4, Q.rise21, -5, { p: 0.4, r: 0.9 }); hit("rise21", Q.rise21, "stone"); grind("gritty", Q.rise21 + 0.35, -19, 1.7, { r: 0.75, p: 0.4, fi: 0.4, stop: Q.grip22 - 0.22 }); grind("sarc-3", Q.rise21 + 1.7, -17, 1.4, { r: 0.8, p: 0.3, fi: 0.4, stop: Q.grip22 - 0.22 });
// ==== 22: HIT TWO: stone snaps shut, the cup breaks, the baby screams
{ const t = Q.grip22; crack(3, t, -1, { r: 0.85 }); her(() => one("fx:scr-1", t, -2, 0.6, { r: 0.9 })); hit("grip22", t, "stone"); one("fx:cup", t + 0.13, -3, 1.4, { p: -0.3 }); child("fx:babyscream", t + 0.32, -7, 1.85, { p: 0.3 }); grind("sarc-2", t + 0.6, -13, 0.9, { r: 0.85 }); }
// ==== 23: pulled against the wall; the wall falls at night, torches; hard cut back
{ const [a, z] = Q.fall23; cloth(S(23, 0.05), -12, 0.5, { r: 0.8 }); child("fx:babycry", S(23, 0.3), -14, Math.max(0.3, a - S(23, 0.3)), { on: true, p: 0.35, stop: a - 0.01 });
  one("fx:wall", a, 0, 4.4, { stop: z, fo: 0.03 }); hit("fall23", a); wind(a, z, -30, { src: [["torch-flame", 0]], pre: "highpass=f=200,", fi: 0.01, fo: 0.02, p: 0.4 }); hit("fall23 cut back", z, "stop");
  child("fx:babycry", z + 0.02, -10, S(24) - z, { on: true, p: 0.35, stop: S(24) - 0.01 }); grind("scr-5", z + 0.05, -10, 0.8, { stop: S(24) }); cloth(z + 0.5, -15, 0.8, { r: 0.75 }); }
// ==== 24 A: a kitchen, a fire, a basket.  B: back, her cheek on the stones
{ const b = F(24, "B"); wind(S(24), b, -30, { src: [["fire-crackle", 0]], pre: "highpass=f=200,", fi: 0.01, fo: 0.01, p: 0.4 }); [Q.take24 - 0.35, Q.take24, Q.take24 + 0.55].forEach((t, i) => { if (t < b - 0.2) one("kr-basket-creak", t, -16, 0.4, { take: i, on: true, fi: 0.02, p: [-0.4, -0.1, 0.1][i], stop: b }); });
  air(b, Q.stone25, -46, { fi: 0.01, fo: 0.01 }); child("fx:babycry", b + 0.02, -21, Q.stone25 - b, { on: true, p: 0.4, pre: "atrim=start=2.6,asetpts=PTS-STARTPTS,", stop: Q.stone25 }); grind("grit-1", b + 0.15, -20, 0.8, { r: 0.85 }); }
// ==== 25: the light reaches the hand: it sets hard, one crack, EVERYTHING stops. Bare feet run out, the baby further and further off. Then real silence
{ const t = Q.stone25; grind("sarc-3", t - 0.95, -9, 0.95, { exact: true, r: 0.9, fi: 0.5, stop: t - 0.012 }); crack(3, t, -1, { r: 0.7 }); hit("stone25", t, "stone"); air(t, S(26), -57, { fi: 0.02, fo: 0.02 });
  one("barefoot-run", Q.run25, -9, 1.25, { take: 2, on: true, fi: 0.02, fo: 1.0, p: 0.3 }); hit("run25", Q.run25 + 0.02); child("fx:babycry", Q.run25 + 0.1, -21, 1.1, { on: true, fo: 0.8, p: 0.6, pre: "atrim=start=4.4,asetpts=PTS-STARTPTS,lowpass=f=2600," }); }
// ==== 26: wind in the grass, one far skylark; shout26: he breathes in to shout ... and nothing: the lullaby stops there.  27: the wind is gone; one step
wind(S(26), E(26), -29, { src: [["wind-grass", 0], ["wind-leaves", 0]], pre: "highpass=f=150,lowpass=f=6000,", fi: 0.06, fo: 0.05 }); one("fx:lark", S(26, 0.05), -26, E(26) - S(26) - 0.05, { on: true, fi: 0.3, fo: 0.05, p: 0.6, pre: "aecho=0.8:0.6:210:0.2," });
live("fx:inhale", Q.shout26 - 0.47, -9, 0.48, { r: 0.8, pre: "atrim=0:0.5,equalizer=f=500:t=o:w=1.5:g=4,", fo: 0.03, p: -0.1, stop: Q.shout26 }); hit("shout26", Q.shout26, "stop"); cloth(F(26, "A", 0.6), -30, 1.0, { r: 0.9, p: 0.3 });
air(S(27), S(31), -52, { fi: 0.02 }); one("step-concrete", Q.step27, -12, 0.35, { take: 0, pre: rate(0.95), p: -0.35 }); grind("grit-2", Q.step27 + 0.03, -30, 0.2, { r: 1.3, p: -0.35 }); hit("step27", Q.step27);
door(Q.shut28, "shut28", S(30));
// ==== 30: wet mortar under a thumb, close; under it a heart, hers: slower and slower, muffled until the mortar has closed
{ const a = Q.mortar30, z = E(30) - 0.1, n = Math.max(3, Math.round((z - a) / 0.62)); for (let i = 0; i < n; i++) { const t = a - 0.002 + (z - a) * i / n; one(`fx:mort-${[2, 4, 1, 3, 5][i % 5]}`, t, -5 - 0.6 * i, 0.62, { on: true, fi: 0.02, pre: rate(0.8) + "equalizer=f=350:t=o:w=1.5:g=5,", p: 0.1 }); one("iz-stickyfold", t + 0.12, -11, 0.4, { take: i % 4, pre: rate(0.8), p: 0.1 }); if (i % 2 === 0) one("golem-clay-squelch", t + 0.28, -13, 0.4, { pre: rate(0.75), p: 0.05 }); } hit("mortar30", a + 0.02);
  const h0 = S(30, 0.12), h1 = E(30) - 0.45; for (let t = h0, i = 0; t < h1; i++) { const u = (t - h0) / (h1 - h0); heart(i, t, -11 - 13 * u ** 1.5, 0.27 + 0.09 * u, { pre: `lowpass=f=${Math.round(900 * (1 - u) ** 1.4 + 130)},` }); if (!i) hit("her heart", t, "heart"); t += 0.72 + 0.5 * u; } }
// ==== 31: THE TICKS: a whole hand along the wall, from left to right; the fingers fall silent one after the other; touch31: EVERYTHING stops; dry hair under stone
air(S(31), Q.touch31, -47, { fi: 0.02, fo: 0.01 }); air(Q.touch31, E(33), -57, { fi: 0.01 });
{ const T = Q.tick31, a = T[0], z = T.at(-1), span = Math.max(0.1, z - a), pan = (t) => -0.95 + 1.7 * (t - a) / span; T.forEach((t, i) => { const u = (t - a) / span; tick(i, t, -4 + 3.5 * u, pan(t)); [[0.055, 0.72, -5], [0.09, 0.5, -7], [0.128, 0.28, -8]].forEach(([d, until, db], k) => { if (u < until) tick(i + 3 + k, t + d, -4 + 3.5 * u + db, pan(t + d), 1.3 + 0.1 * k); }); }); hit("tick31.1", a, "stone"); hit(`tick31.${T.length}`, z, "stone");
  her(() => bed([["fx:roll", 0]], a, Q.touch31, -31, { fi: 0.2, fo: 0.008, pre: "highpass=f=300,", p: `-0.95+1.7*clip((t-${a.toFixed(2)})/${span.toFixed(2)},0,1)` })); hit("touch31", Q.touch31, "stop");
  one("iz-hairfinger", Q.touch31 + 0.4, -20, 0.8, { pre: "highpass=f=700,", p: 0.75, stop: S(32) }); one("lt-hair", Q.touch31 + 0.62, -24, 0.7, { p: 0.75, stop: S(32) }); }
// ==== 32: his small hands, crumbs; stone comes out of stone (HIT THREE is a chord, not a drum); a breath of air goes into the hole
{ const t = Q.out32; [[0.45, 3, -17], [0.8, 0, -15], [1.2, 2, -13]].forEach(([d, i, db]) => { if (S(32, d) < t - 0.35) crack(i, S(32, d), db, { r: 1.15, len: 0.25, p: -0.1 }); }); trickle(S(32, 0.5), -18, 1.6, { stop: t }); grind("sarc-4", t - 0.85, -9, 0.84, { exact: true, r: 0.9, fi: 0.3, stop: t - 0.004 });
  crack(3, t, -4, { r: 0.7 }); her(() => one("fx:scr-1", t, -4, 0.75, { pre: rate(0.75) })); hit("out32", t, "stone"); one("fx:suck", t + 0.75, -10, 1.7, { fo: 0.08 }); trickle(t + 0.12, -15, 1.4); }
// ==== 33: for the first time SHE breathes: long, through a narrow hole in stone.  close33: stone fingers close, slowly.  34, 35: nothing. Room air
live("fx:hole", Q.tear33, -5, Math.min(2.4, E(33) - Q.tear33 + 0.3), { fi: 0.05, fo: 0.4 }); hit("tear33", Q.tear33 + 0.2, "slow");
grind("sarc-3", Q.close33, -14, E(33) - Q.close33 - 0.02, { r: 0.62, p: 0.7, fi: 0.15, fo: 0.2 }); grind("gritty", Q.close33 + 0.2, -19, E(33) - Q.close33 - 0.25, { r: 0.6, p: 0.7, fi: 0.2, fo: 0.2 }); hit("close33", Q.close33 + 0.05, "slow");
air(S(34), DUR, -57, { fi: 0.3, fo: 0.02 });
// ==== 36: after "Yes." the high string (score); the eye jumps; ONE stone falls (it lay in the wall of 23) and rings out under the last picture. No chord, no swell, no fade
one("fx:stone-one", Q.stone36, 0, 2.8, { fo: 0.05, stop: DUR }); hit("stone36", Q.stone36);
// ---- the holes: nothing at all but the faint air
const HOLES = [["13-14 he holds it", Q.silence[0] + 0.06, S(15)], ["25 real silence", Q.run25 + 1.3, S(26)], ["35", S(35) + 0.05, V0("L34") - 0.05]].filter(([, a, b]) => b - a > 0.1);
const HUSH = [["25 the stone has set", Q.stone25 + 0.42, Q.run25 - 0.01], ["31 touch", Q.touch31, Q.touch31 + 0.12]].filter(([, a, b]) => b - a > 0.05);


// ---- mix, master (the end is laid before the beginning, so that filters and limiter know the loop)
const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const gate = (H, ms = 0.008) => `asetnsamples=64,volume='${H.map(([, a, b]) => `(1-min(clip((t-${a.toFixed(3)})/${ms},0,1),clip((${b.toFixed(3)}-t)/${ms},0,1)))`).join("*")}':eval=frame`;
const stem = (b) => { const a = bus.map((v, i) => (v === b ? i : -1)).filter((i) => i >= 0), out = `${TMP}/${b}.wav`; if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + { vo: ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2", wet: "", live: `,${gate([...HOLES, ...HUSH])}`, mus: `,${gate([...HOLES, ...HUSH])}`, re: `,highpass=f=32,asoftclip=type=tanh:threshold=0.9,${gate([...HOLES, ...HUSH])}`, stone: `,highpass=f=45,asoftclip=type=tanh:threshold=0.95,${gate([...HOLES, ...HUSH])}`, bed: "", solo: `,${gate(HOLES)}`, heart: `,volume='${under(2)}':eval=frame`, cry: `,volume='${under(4)}':eval=frame,${gate(HOLES)}`, loop: "" }[b] + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
const STEMS = ["vo", "live", "mus", "re", "bed", "solo", "heart", "cry", "stone", "wet", "loop"], T0 = Date.now(), lap = (n) => process.env.LAP && console.error(n, ((Date.now() - T0) / 1000).toFixed(0), "s", process.uptime().toFixed(0));
writeFileSync(CACHE, JSON.stringify([...lv]));
lap("events+levels");
if (process.env.REUSE !== "1") STEMS.forEach(stem);
lap("stems");
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// THE TUNE DIP: per voiced run, as much as it takes to lie 14 dB under the voice (a line without a take counts as -20 dB)
const HUMDIP = (() => { const xs = pcm(`${TMP}/solo.wav`), xv0 = pcm(`${TMP}/vo.wav`), out = [];
  for (const id of ORDER) for (const [a, b] of TJ.lines[id].voiced) { const v = HAVE.includes(id) ? rms(xv0, a, b) : -20; let top = -200; for (let t = a; t < b - 0.01; t += 0.2) top = Math.max(top, rms(xs, t, Math.min(b, t + 0.4))); const d = top - (v - 12.3); if (d > 0 && top > -70) out.push([a, b, d, id]); }
  return out; })();
const humVol = HUMDIP.length ? `volume='${HUMDIP.map(([a, b, d]) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - 0.2).toFixed(3)})/0.15,0,1),clip((${(b + 0.3).toFixed(3)}-t)/0.25,0,1)))`).join("*")}':eval=frame` : "anull";
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, by as much as THIS line needs, and a word that a blow falls on gets its own share (measured, up to five rounds); the crack above and the drum below step back only a third of it.
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 3])), WX = {}, rest = `${TMP}/rest.wav`;
const KEEP = [Q.fall23[0], Q.grip22, Q.shut28, Q.shut9], kept = (a, b) => KEEP.some((t) => a < t + 0.1 && b > t - 0.02);            // a word that such a blow falls on may lie less than 2.6 dB over it
const dipAt = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => dipAt(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => dipAt(a, b, d * part, 0.025, 0.025))].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.33)}[${n}5];[${n}3]${duck(0.33)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
let M = {}; for (let r = 0; r < 6; r++) {
  const P = `${TMP}/graph.txt`; writeFileSync(P, `[0:a]asplit=2[v][sc];[2:a][3:a][4:a][7:a]amix=inputs=4:normalize=0[m0];[m0][sc]sidechaincompress=threshold=0.03:ratio=1.7:attack=20:release=200:makeup=1[m1];[5:a]asetnsamples=128,${humVol},asplit=2[s][so];[so]${END}[hum];[m1][1:a][s][8:a]amix=inputs=4:normalize=0,acompressor=threshold=-10dB:ratio=2:attack=6:release=140:makeup=1,${carve("m")}[rc];[rc][6:a]amix=inputs=2:normalize=0,asplit=2[r][ro];[v][r][9:a]amix=inputs=3:normalize=0,${END}[out];[ro]${END}[rest]`);
  ff(...STEMS.slice(0, 10).flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest, "-map", "[hum]", ...O, `${TMP}/hum.wav`);
  const xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp); for (const id of HAVE) M[id] = over(xv, id) - over(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.2 && EXTRA[id] < 18), low = HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b], i) => [`${id}:${i}`, a, b, rms(xv, a, b) - rms(xr, a, b)])).filter(([k, a, b, v]) => !kept(a, b) && v < 2.6 && (WX[k]?.[2] ?? 0) < 14);
  if ((!bad.length && !low.length) || r === 4) break; bad.forEach((id) => { EXTRA[id] = Math.min(18, EXTRA[id] + (6.8 - M[id]) * 1.25); }); low.forEach(([k, a, b, v]) => { WX[k] = [a, b, Math.min(14, (WX[k]?.[2] ?? 0) + 4.2 - v)]; });
}
lap("carve");
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null; const WRAP = 1;
for (let p = 0; p < 7; p++) {
  // a faint night under everything (about -60 dB): a pause that is digitally empty sounds like a dropout
  ff("-i", pre, "-i", `${TMP}/loop.wav`, "-filter_complex", `anoisesrc=c=pink:r=44100:seed=7:a=0.006:d=${DUR.toFixed(4)},lowpass=f=1100,pan=stereo|c0=c0|c1=c0[nt];[0:a][1:a]amix=inputs=2:duration=first:normalize=0,asplit=2[a][b];[a]atrim=start=${(DUR - WRAP).toFixed(4)},asetpts=PTS-STARTPTS[t];[t][b]concat=n=2:v=0:a=1,highpass=f=42,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100,atrim=start=${WRAP}:duration=${DUR.toFixed(4)},asetpts=PTS-STARTPTS[mm];[mm][nt]amix=inputs=2:duration=first:normalize=0[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  m = loud(mixPath); if (Math.abs(m.I + 14) < 0.12) break; gain += -14 - m.I;
}

lap("master");
// ---- checks
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB${TEST ? " | TEST VOICES from " + TEST : ""}`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| begun later so that their hit is heard:", late.join(" ") || "none", "| still cut before it:", missed.join(" ") || "none", "|", MISSING.length ? `NO RECORDING (left out): ${MISSING.join(" ")}` : "every line has its take");
const fm = pcm(mixPath), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), allv = pcm(`${TMP}/vo.wav`), xh = pcm(`${TMP}/hum.wav`), xw = pcm(`${TMP}/wet.wav`);
const rows_ = HAVE.filter((id) => TJ.lines[id].voiced.length);
console.log("line: dB over all the rest (1-4 kHz) / level in the mix / carve:", rows_.map((id) => `${id} ${M[id].toFixed(1)}/${over(fm, id).toFixed(1)}/${EXTRA[id].toFixed(0)}`).join("  ") || "no voices");
console.log("under 6 dB:", rows_.filter((id) => M[id] < 6).join(" ") || "none", "| treble shelf (dB):", Object.entries(DULL).map(([k, v]) => `${k} ${v}`).join(" ") || "none", "| M, stone room under the dry voice (dB):", rows_.filter((id) => LINE[id].spk === "M").map((id) => `${id} ${(over(allv, id) - over(xw, id)).toFixed(0)}`).join(" ") || "-", "| voices alone, full band:", rows_.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" "));
console.log("words less than 2 dB over the rest:", rows_.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
{ const r = rows_.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [id, over(allv, id) - rms(xh, a, b)])).filter(([, d]) => d < 60); console.log("the lullaby under words, dB below the voice:", r.length ? r.sort((a, b) => a[1] - b[1]).map(([i, d]) => `${i} ${d.toFixed(1)}`).join("  ") : "no voices", "| dipped under:", HUMDIP.map((h) => `${h[3]} ${h[2].toFixed(0)}`).join(" ") || "none"); }
console.log("per shot, rms/peak | without voices:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB; without voices ${(rms(rf, 0, 3) + gain).toFixed(1)} / ${(rms(rf, 0, DUR) + gain).toFixed(1)}`);
// every sound is measured on its own stem (a note under a soft cloth sound would hide it). "stop" = how long until everything but the voice is 20 dB down (or at the room); "slow" = a sound without a sharp front: only its level
const HZ = 44100, SX = {}, sx = (b) => (SX[b] ??= pcm(`${TMP}/${b}.wav`, b === "re" ? ["-af", "highpass=f=200"] : [], HZ)), env = (a, t, n = a === SX.heart ? 529 : 132) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + n; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / n); };
const onset = (a, t, w = 0.03) => { let best = 0, at = 0, top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); const G = []; for (let d = -w; d <= w; d += 0.001) G.push([d, env(a, t + d) - env(a, t + d - 0.004)]); best = Math.max(...G.map((g) => g[1])); { const k = G.findIndex((g) => g[1] > 0.5 * best); at = G.slice(k, k + 5).reduce((x, y) => (y[1] > x[1] ? y : x))[0]; } return [Math.round(at * 1000) + 1, Math.round(dB(top) + gain)]; };
const rest44 = pcm(rest, [], HZ), rm = (t0, t1) => rms(rest44, t0, t1, HZ), downIn = (t) => { const ref = Math.max(rm(t - 0.12, t), -60); let d = 0; while (d < 0.3 && rm(t + d, t + d + 0.006) > ref - 20 && rm(t + d, t + d + 0.006) > -56) d += 0.002; return Math.round(d * 1000); };
const ho = HITS.filter((h) => !["stop", "slow"].includes(h[2])).map(([n, t, b]) => [n, t, ...onset(sx(b), t)]); console.log("hits: name@cue steepest rise ms (level dB):", ho.map(([n, t, d, l]) => `${n}@${t.toFixed(2)} ${d}(${l})`).join("  ")); console.log("hits over 15 ms:", ho.filter((h) => Math.abs(h[2]) > 15).map((h) => h[0]).join(", ") || "none", "| hits under -45 dB:", ho.filter((h) => h[3] < -45).map((h) => h[0]).join(", ") || "none");
const MU = pcm(`${TMP}/mus.wav`, ["-af", "highpass=f=200"], HZ); console.log("score blows and plucks (above 200 Hz), ms from the cue:", [...[0, 1, 2].map((i) => [`no3.${i + 1}`, Q.no3 + 0.22 * i]), ["snap6", Q.snap6], ["cough16", Q.cough16[0]], ["hide20", Q.hide20], ["grip22", Q.grip22], ["fall23", Q.fall23[0]], ["out32", Q.out32], ...[0, 1, 2].map((i) => [`no34.${i + 1}`, Q.no34 + 0.15 + 0.22 * i])].map(([n, t]) => `${n} ${onset(MU, t)[0]}`).join("  "));
console.log("stops, ms until everything but the voice is 20 dB down:", [["2 the grinding stops", S(2)], ["4 sit4, strings", Q.sit4, "mus"], ["11 ear11, music", Q.ear11, "mus"], ["15 the high string", Q.strain15[1], "mus"], ["25 stone25, music", Q.stone25, "mus"], ["26 shout26, lullaby", Q.shout26, "solo"], ["26 shout26, music", Q.shout26, "mus"], ["31 touch31", Q.touch31], ["36 stone36, string", Q.stone36, "mus"]].map(([n, t, b]) => { if (!b) return `${n} ${downIn(t)} (${(rm(t - 0.1, t) + gain).toFixed(0)} -> ${(rm(t + 0.02, t + 0.1) + gain).toFixed(0)})`; const a = sx(b), r = rms(a, t - 0.1, t - 0.01, HZ); let d = -0.012; while (d < 0.3 && rms(a, t + d, t + d + 0.006, HZ) > r - 20) d += 0.002; return `${n} ${Math.round(d * 1000)}`; }).join("  "));
console.log("quiet places, dB without the voices:", [["13-14", Q.silence[0] + 0.1, S(15)], ["15 A-B", S(15) + 0.1, F(15, "C") - 0.05], ["25 after the run", Q.run25 + 1.35, S(26) - 0.02], ["34 under her words", V0("L33"), VE("L33") - 0.15], ["35", S(35) + 0.05, E(35) - 0.02]].map(([n, a, b]) => b - a > 0.05 ? `${n} ${(rms(rf, a, b) + gain).toFixed(0)}` : `${n} -`).join("  "), "| in the finished mix, 35:", rms(fm, S(35) + 0.05, E(35) - 0.02).toFixed(0));
{ const hi = pcm(rest, ["-af", "highpass=f=1500"], HZ), tk = (t) => 20 * Math.log10(env(hi, t + 0.001) / Math.max(1e-6, Math.min(env(hi, t - 0.02, 660), env(hi, t + 0.03, 660)))); console.log("ticks, dB over the music around them (above 1.5 kHz):", Q.tick4.map((t) => tk(t).toFixed(0)).join(" "), "|", Q.tick31.map((t) => tk(t).toFixed(0)).join(" ")); }
console.log("the lullaby:", Object.entries(SC.sung).map(([n, l]) => `${n}: quaver ${l.quaver} s, from quaver ${l.first}, last note ${l.notes.at(-1).join("/")}`).join("  |  "));
{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places (80 ms):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
const f44 = pcm(mixPath, [], HZ, 2), nX = f44.length / 2; let jump = 0; for (let i = nX - 200; i < nX - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i]));
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nX - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 100 ms ${rms(fm, DUR - 0.1, DUR).toFixed(0)}, first 100 ms ${rms(fm, 0, 0.1).toFixed(0)}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));
