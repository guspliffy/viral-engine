// Sound mix for "The Fox Sister": voices + her crying + the hearts + the tune and the score (sound/score.py) + real effects and air -> mix at the board's 1x clock, stereo.
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   python3 storyboards/series/legend/fox-sister/make-timing.py                       # takes -> out/legend-fs/vo + timing.json
//   nice -n 19 python3 storyboards/series/legend/fox-sister/sound/score.py            # timing.json -> sound/{orch,pluck,pulse,tune}.ogg + score.json (its header: the CC0 instruments in out/instruments/)
//   nice -n 19 node storyboards/series/legend/fox-sister/fs-mix.mjs [out.wav]         # -> /mnt/project-files/videos/folklore-legend/fox-sister/sound/mix-1x.wav; prints the checks; TABLE=1 prints every sound
// Every position comes from timing.json (shots, framings, cues, words). A line without a recording (draft, or no wav) is left out and named.
// About 1.5 min. REUSE=1 keeps the stems of the last run (only after a change behind them), LAP=1 prints the times.
// TEST ONLY: VO=<dir> reads other takes (stand-ins for lines that are not read yet).
// Recordings: sound/fx (cut by sound/cuts.py, all CC0, listed there) and the shelf (CC0 recordings of FSD50K; a few generated effects of our own, assets/sfx/ai).
// Buses: vo | live (breath) | mus (orch, pluck, pulse) | solo (the hummed tune) | heart | cry (she cries) | re (effects) | bed (wind, room). HOLES cut within 8 ms. Under each line the band 0.9 to 5 kHz of everything else steps back by as much as THIS line needs (measured) until the line is 6 dB over all the rest (1 to 4 kHz); the tune is held under the words.
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/fox-sister/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-fs/mix", VO = TEST ?? "out/legend-fs/vo"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, BLACK = TJ.black, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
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

// ---- voices: N, G, J, F close, full, equally loud. Nobody gets an effect, she least of all; L26 is absolutely dry (nothing here adds a room)
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2800:t=o:w=1.4:g=1.5,", LOW = "equalizer=f=250:t=o:w=1.4:g=-0.8,equalizer=f=2800:t=o:w=1.4:g=2.5,", EQ = { N: FULL, G: FULL, J: FULL, F: LOW };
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

const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip, rel = 0.2) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + rel + 0.02).toFixed(3)}-t)/${rel},0,1))`; }).join("+")}))`;

// ---- the score
BUS = "mus"; for (const [k, dip] of [["orch", 4], ["pluck", 2], ["pulse", 3]]) add(`${D}sound/${k}.ogg`, 0, `volume='${(1 / SC.scale[k]).toFixed(4)}*${under(dip)}':eval=frame`, "st");
BUS = "solo"; add(`${D}sound/tune.ogg`, 0, `volume=${(1 / SC.scale.tune).toFixed(4)}`, "st");      // held under any words (measured below, TUNE DIP)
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
const step = (i, t, db, { r = 1, pre = "", len = 0.45, p = 0, on = false } = {}) => one(`fx:step-${1 + (((i % 12) + 12) % 12)}`, t, db, len, { pre: (r !== 1 ? rate(r) : "") + pre, p, on, fo: 0.08 });
const splinter = (i, t, db, o = {}) => one(`fx:splinter-${1 + (i % 5)}`, t, db, o.len ?? 0.55, { pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, fo: 0.1 });
const cloth = (t, db, len = 0.5, o = {}) => one(o.id ?? "leather-rub", t, db, len, { on: true, fi: 0.03, pre: (o.r ? rate(o.r) : "") + (o.pre ?? "highpass=f=180,"), p: o.p ?? 0, fo: Math.min(0.2, len / 2), stop: o.stop ?? 0 });
const straw = (i, t, db, len = 0.6, o = {}) => one(`fx:straw-${1 + (i % 3)}`, t, db, len, { on: true, fi: 0.02, pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, fo: 0.15 });
// a soft sound (cloth, a dry crack) placed by ITS OWN steepest rise inside the slice that starts at `from`: that falls on t
const riseIn = (file, from, pre) => { const k = `R|${stamp(file)}|${from}|${pre}`; if (lv.has(k)) return lv.get(k);
  const b = execFileSync("ffmpeg", ["-v", "error", "-ss", String(from), "-i", file, "-af", `${pre}atrim=0:0.45,highpass=f=200`, "-ac", "1", "-ar", "44100", "-f", "f32le", "-"], { maxBuffer: 1 << 24 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const env = (i) => { let s = 0; for (let j = Math.max(0, i); j < i + 132 && j < x.length; j++) s += x[j] * x[j]; return Math.sqrt(s / 132); };
  let best = 0, at = 0; for (let i = 0; i < x.length - 132; i += 44) { const g = env(i) - env(i - 176); if (g > best) { best = g; at = i; } } lv.set(k, at / 44100); return at / 44100; };
const sharp = (id, t, db, len, { take = 0, from = 0, r = 0, pre = "", p = 0, fo = 0.15 } = {}) => { const file = src(id, take).file, pr = (r ? rate(r) : "") + pre, w = riseIn(file, from, pr), m = level(file, pr, from, len * (r || 1));
  add(file, t - w - 0.001, `atrim=start=${from},asetpts=PTS-STARTPTS,${pr}atrim=0:${(len + w).toFixed(3)},afade=t=in:d=0.004,afade=t=out:st=${(len + w - Math.min(fo, len)).toFixed(3)}:d=${Math.min(fo, len).toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, p); rows.push([id, t.toFixed(2), `${db}`]); };
// breathing (bus live)
const breath = (id, t, db, len, { take = 0, pre = "", p = 0, fo = 0.2, r = 0, stop = 0 } = {}) => { const b = BUS; to("live"); one(id, t, db, len, { take, on: true, pre: (r ? rate(r) : "") + "highpass=f=200," + pre, fi: 0.04, p, fo, stop }); to(b); };
// wind: one stretch of the bed bus
const wind = (a, b, db, o = {}) => { const k = BUS; to("bed"); bed(o.src ?? SNOW, a, b, db, { fi: 0.12, fo: 0.12, ...o }); to(k); };
const SNOW = [["fx:storm-1", 0], ["fx:storm-2", 0], ["fx:storm-3", 0]], HOWL = [["wind-howl", 0], ["wind-howl", 1], ["wind-howl", 2]], AIR = [["wind-window", 0], ["wind-howl", 2]];
// ---- small tools of this film
const pick = (a, i) => a[((i % a.length) + a.length) % a.length];
const tick = (i, t, db, p = 0) => one("taps-wood", t, db, 0.09, { take: i % 2, pre: rate(1.5 + 0.12 * (i % 4)) + "highpass=f=700,", fo: 0.06, p });                     // one tail: a dry fingertip on a table
const creak = (i, t, db, len, o = {}) => one(`fx:creak-${1 + (i % 9)}`, t, db, len, { pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, fo: Math.min(0.15, len / 2), stop: o.stop ?? 0 });
const neck = (t, db, p, deep = 1) => { sharp("neck-snap", t, db, 0.22, { from: 0.1, r: deep, p }); one("bone-crack", t, db - 2, 0.3, { take: 0, pre: deep !== 1 ? rate(deep) : "", fo: 0.1, p }); };
const pad = (i, t, db, { r = 1.15, pre = "", p = 0, len = 0.2 } = {}) => { one("iz-barestep", t, db, len, { take: i % 3, pre: rate(r) + pre, fo: 0.1, p }); one("hs-paper-tap", t, db - 5, 0.2, { take: 1 + (i % 6), pre: rate(0.8) + "lowpass=f=1500," + pre, fo: 0.1, p }); };      // a small naked foot on an oiled paper floor
const ROOM = [["wind-window", 0], ["wind-chimney", 0], ["wind-howl", 2]], air = (a, b, db, o = {}) => wind(a, b, db, { src: ROOM, pre: "highpass=f=120,lowpass=f=1400,", ...o });
const lamp = (a, b, db) => { const k = BUS; to("bed"); bed([["fire-crackle", 0], ["fire-crackle", 1]], a, b, db, { pre: "highpass=f=300,lowpass=f=6000," }); to(k); one("iz-flame", a + 0.25 * (b - a), db + 12, 0.4, { take: 1, pre: "lowpass=f=2500,", fo: 0.2, p: 0.5 }); if (b - a > 3) one("iz-flame", a + 0.7 * (b - a), db + 10, 0.4, { take: 3, pre: "lowpass=f=2500,", fo: 0.2, p: 0.5 }); };
// a heart: two beats, the first one on the cue; gap = time to the second; the same recording of a real one everywhere, except heart24
const heart = (i, t, db, gap, { r = 1, pre = "", stop = 0 } = {}) => { const b = BUS; to("heart"); [["lub", 0, 0], ["dub", gap, -2]].forEach(([n, d, v]) => one(`fx:${n}-${1 + (i % 3)}`, t + d, db + v, 0.3, { pre: (r !== 1 ? rate(r) : "") + pre, fo: 0.1, stop })); to(b); };

// ==== 1: second 0.00 LOUD: his heart, frightened; the long slide (score); wind outside far, the lamp, paper; nine tails, one dry tick each.  The film's last tenth of a second leads into the same wind
const OPEN_AT = 2.0, TAIL = 0.12, storm0 = FX("storm-1"), G0 = -29 - level(storm0, "lowpass=f=1800,", OPEN_AT, 3.0).mean;
to("bed"); add(storm0, 0, `atrim=start=${OPEN_AT}:duration=${(S(4) + 0.1).toFixed(3)},asetpts=PTS-STARTPTS,lowpass=f=1800,afade=t=out:st=${(S(4) - 0.1).toFixed(3)}:d=0.2,volume=${G0.toFixed(2)}dB`);
to("loop"); add(storm0, DUR - TAIL, `atrim=start=${(OPEN_AT - TAIL).toFixed(3)}:duration=${TAIL},asetpts=PTS-STARTPTS,lowpass=f=1800,afade=t=in:d=${TAIL}:curve=qsin,volume=${G0.toFixed(2)}dB`); to("re");
lamp(0, S(4), -42);
Q.heart1.forEach((t, i) => { const I = Q.heart1[1] - Q.heart1[0]; heart(i, t, -4 - 0.35 * Math.max(0, i - 3), 0.36 * I); }); hit("heart1", Q.heart1[0], "heart"); hit("heart1.4", Q.heart1[3], "heart");
one("paper-crumple", S(1, 0.55), -28, 0.35, { pre: rate(0.7) + "lowpass=f=3000,", p: 0.6 });
{ const a = S(1, 0.3), z = S(2, -0.12); for (let i = 0; i < 9; i++) tick(i, a + (z - a) * i / 8, -23 + 0.5 * i, -0.8 + 0.2 * i); hit("nine tails", a); }
// her face stands open: a wet low growl from the first moment, the jaw, then both halves shut like a paper door; her eyes open with the same tiny wet sound as in 26
sharp("lion-growl", 0.03, -11, Q.shut1 - 0.05, { take: 1, from: 2.0, r: 0.66, pre: "equalizer=f=170:t=o:w=1.4:g=3,", fo: 0.15, p: 0.3 }); one("fx:lick-2", 0.5, -20, 0.35, { pre: rate(0.6) + "highpass=f=200,", fo: 0.12, p: 0.3 });
sharp("hs-paper-tap", Q.shut1 + 0.1, -9, 0.2, { r: 0.62, p: 0.3 }); one("fx:teeth-1", Q.shut1 + 0.1, -13, 0.25, { pre: rate(0.8), fo: 0.08, p: 0.3 }); sharp("fx:creak-3", Q.shut1 + 0.1, -13, 0.25, { from: 0.08, r: 0.7, p: 0.3 }); hit("shut1", Q.shut1 + 0.1);
one("tm-smack", Q.peek1 + 0.04, -20, 0.12, { take: 1, pre: rate(1.1) + "highpass=f=300,", fo: 0.06, p: 0.3 });
// ==== 3: cloth; a dull cow bell on skin, dead at once; four fingers; a dry swallow
sharp("leather-rub", Q.lay3, -19, 0.2, { from: 0.36, r: 0.85, p: -0.1 });
one("fx:bell-one", Q.clonk3, -7, 0.26, { pre: rate(0.62) + "lowpass=f=2600,equalizer=f=320:t=o:w=1.2:g=4,", fo: 0.2 }); one("hand-pat", Q.clonk3, -16, 0.2, { take: 1, pre: "lowpass=f=1800,", fo: 0.1 }); hit("clonk3", Q.clonk3);
const fingers = (ts, name, db) => ts.forEach((t, i) => { one(`fx:finger-${2 + (i % 2)}`, t, db + 0.5 * i, 0.13, { pre: rate(1.1 - 0.08 * i), fo: 0.06, p: -0.1 }); creak(6 + (i % 2), t + 0.03, db - 13, 0.2, { r: 1.35 - 0.08 * i, pre: "highpass=f=400,", p: -0.1 }); hit(`${name}.${i + 1}`, t); });
fingers(Q.close3, "close3", -13);
sharp("fx:swallow", Q.gulp3 - 0.014, -11, 0.3, { pre: "highpass=f=120,", fo: 0.12 }); hit("gulp3", Q.gulp3);
// ==== 4: cold air, a crow far away, small bells in the brothers' hands
wind(S(4), S(5), -31, { pre: "lowpass=f=4000,", fi: 0.05 });
one("raven", S(4, 0.5), -25, 1.4, { take: 1, pre: "lowpass=f=2200,aecho=0.8:0.8:190|370:0.3|0.18,", fo: 0.5, p: -0.7 });
[0.18, 0.95, 1.12, FR4B() - S(4) + 0.95].forEach((d, i) => one("fx:bell-one", S(4, d), -20 - 2 * (i % 2), 0.45, { pre: rate([1.0, 1.12, 0.92, 1.05][i]) + "highpass=f=400,", fo: 0.3, p: i % 2 ? 0.45 : -0.45 }));
function FR4B() { return F(4, "B"); }
sharp("cloth-flap", Q.ears4, -15, 0.2, { from: 2.3, r: 1.5, pre: "highpass=f=300,", p: 0.1, fo: 0.1 }); one("fx:lick-1", Q.lick4 + 0.1, -13, 0.36, { pre: rate(0.95) + "highpass=f=200,", fo: 0.1, stop: S(5) }); hit("ears4", Q.ears4); step(2, S(4, 0.62), -24, { r: 0.9, p: 0.4 }); step(5, F(4, "B", 0.12), -23, { r: 1.4, len: 0.25, p: 0.1 });
// ==== 5: a real child cries beside her own line and behind Father's shouting; dragged feet, cloth; two bodies into snow
wind(S(5), S(6), -31);
{ const b = BUS; to("cry"); add(FX("cry-a"), Q.cry5[0], `atrim=0:${(Q.cry5[1] - Q.cry5[0] + 0.05).toFixed(3)},afade=t=in:d=0.02,afade=t=out:st=${(Q.cry5[1] - Q.cry5[0] - 0.05).toFixed(3)}:d=0.1,volume=${(-13 - level(FX("cry-a"), "").peak).toFixed(2)}dB`, 0.1); rows.push(["fx:cry-a", Q.cry5[0].toFixed(2), "-13"]);
  const L = Math.min(FI["cry-b"].sec, S(6) - Q.cry5[1]); add(FX("cry-b"), Q.cry5[1], `atrim=0:${L.toFixed(3)},afade=t=in:d=0.03,afade=t=out:st=${(L - 0.03).toFixed(3)}:d=0.03,lowpass=f=5000,volume=${(-15 - level(FX("cry-b"), "").peak).toFixed(2)}dB`, 0.35); rows.push(["fx:cry-b", Q.cry5[1].toFixed(2), "-15"]); to(b); }
{ const a = F(5, "B"), z = Q.fall5 - 0.25; for (let t = a + 0.06, i = 0; t < z; t += 30 / 104, i++) { step(i, t, -13 - 3 * (i % 2), { r: 0.72 + 0.06 * (i % 3), len: 0.5, p: i % 2 ? 0.3 : -0.3 }); if (i % 3 === 0) cloth(t + 0.05, -18, 0.45, { r: 0.75, p: 0.1 }); } hit("drag5", a + 0.06); }
sharp("cloth-flap", Q.shove5, -8, 0.35, { from: 2.3, r: 0.8 }); step(7, Q.shove5, -9, { r: 0.6, len: 0.5 }); hit("shove5", Q.shove5);
[0, 0.3].forEach((d, i) => { one("body-fall", Q.fall5 + d, -6 - i, 0.5, { take: i * 3, pre: rate(0.8) + "lowpass=f=3000,", p: i ? 0.35 : -0.25 }); step(4 + i, Q.fall5 + d - 0.012, -10, { r: 0.55, len: 0.7, on: true, p: i ? 0.35 : -0.25 }); straw(1, Q.fall5 + d + 0.08, -18, 0.5, { r: 0.7, p: i ? 0.35 : -0.25 }); }); hit("fall5", Q.fall5);
// ==== 6: silence but for the mocking pluck (score) and one tiny giggle; the gate creaks, then the blow
wind(S(6), S(7), -40, { pre: "lowpass=f=2500,", fi: 0.02 });
one("giggle-child", Math.min(Q.wave6 + 0.72, Q.gate6[0] - 0.4), -19, 0.42, { take: 0, pre: "highpass=f=250,", fo: 0.12, p: 0.1 });
one("fx:gate-creak", Q.gate6[0] + 0.12, -10, 1.2, { on: true, fi: 0.02, pre: rate(1.1) + "lowpass=f=4500,", stop: Q.gate6[1] }); creak(8, Q.gate6[0] + 0.08, -12, 0.6, { r: 0.6, stop: Q.gate6[1] }); sharp("fx:creak-3", Q.gate6[0], -11, 0.35, { from: 0.08, r: 0.6 }); hit("gate6 creak", Q.gate6[0]);
one("fx:gate-slam", Q.gate6[1], -1, 0.95, { pre: rate(0.72) + "equalizer=f=170:t=o:w=1.3:g=4,", fo: 0.4 }); one("wood-clatter", Q.gate6[1], -8, 0.5, { pre: rate(0.7), fo: 0.25, p: 0.2 }); hit("gate6 blow", Q.gate6[1]);
// ==== 7: the barn: straw, one breath of the cow, the bell soft and slow; a wet tongue, three times; bones creak while the shadow stands up
air(S(7), Q.stop8, -37, { fi: 0.2, fo: 0.008 });
straw(0, S(7, 0.3), -23, 0.6, { r: 0.8, p: -0.4 }); straw(1, F(7, "B", 0.05), -25, 0.5, { r: 0.75, p: 0.3 }); one("fx:cow-breath", S(7, 1.0), -17, 0.9, { on: true, pre: rate(0.85), fi: 0.05, p: -0.2 });
{ const n = Math.max(3, Math.round((Q.stop8 - 0.3 - S(7, 0.55)) / 1.12)), a = S(7, 0.55), z = Q.stop8 - 0.26; for (let i = 0; i <= n; i++) one("fx:bell-one", a + (z - a) * i / n, -14 - (i % 2) * 1.5, 1.1, { pre: rate(0.8 + 0.02 * (i % 2)) + "lowpass=f=3200,", fo: 0.6, p: -0.3, stop: Q.stop8 }); }
Q.lick7.forEach((t, i) => { one(`fx:lick-${[1, 2, 2][i]}`, t, -13, 0.42, { pre: rate([0.8, 0.9, 0.74][i]) + "highpass=f=200,", fo: 0.12, p: -0.1 }); one("tm-lick", t + 0.05, -20, 0.5, { take: i, pre: "lowpass=f=5000,", fo: 0.15, p: -0.1 }); hit(`lick7.${i + 1}`, t); });
{ const [a] = Q.rise7, z = Q.bend7; for (let i = 0; i < 5; i++) creak(i, a + 0.15 + (z - a - 0.3) * i / 4, -21 + i, 0.55, { r: 0.72 - 0.03 * i, p: 0.5 - 0.1 * i, stop: Q.stop8 }); }
sharp("fx:creak-6", Q.bend7, -13, 0.6, { r: 0.55, from: 0.25, p: 0.2 }); one("bone-crack", Q.bend7, -15, 0.35, { take: 0, pre: rate(0.7), p: 0.2 }); hit("bend7", Q.bend7);
// ==== 8: THE BELL STOPS. Real quiet (HOLES). Two cracks of the neck; a breath without a voice
air(Q.stop8, S(9), -56, { fi: 0.02, fo: 0.01 });
Q.turn8.forEach((t, i) => { neck(t, -8 + 1.5 * i, 0.15 * i, 1 - 0.14 * i); hit(`turn8.${i + 1}`, t); });
sharp("hiss-mouth", Q.shh8, -13, 0.5, { take: 0, r: 0.92, pre: "highpass=f=900,lowpass=f=6500,", fo: 0.2 }); hit("shh8", Q.shh8);
// ==== 9 and 23: THUNDER, one and the same recording, the first 50 ms hard
const thunder = (t, end, db) => { const b = BUS; to("thunder"); one("fx:thunder", t, db, 7.5, { fo: 2.5, stop: end }); to(b); };
thunder(Q.thunder9, S(10, 0.3), -4); hit("thunder9", Q.thunder9, "thunder");
{ const z = Q.crawl9 - 0.1, st = 0.155; for (let t = Q.run9, i = 0; t < z; t += st, i++) pad(i, t, -13 + Math.min(5, i), { r: 1.25 + 0.06 * (i % 2), p: 0.8 - 0.7 * (t - Q.run9) / (z - Q.run9) }); hit("run9", Q.run9); }
sharp("cloth-flap", Q.crawl9, -13, 0.5, { from: 1.05, r: 0.9 }); cloth(Q.crawl9 + 0.3, -19, 0.7, { r: 0.8 }); hit("crawl9", Q.crawl9);
wind(S(9, 0.5), S(10), -30, { fi: 0.6 });
{ const a = Q.crawl9 + 0.75, z = S(10) - 0.35, q = 0.62; for (let t = a, i = 0; t < z; t += q + 0.1 * (i % 3), i++) breath(`fx:jerk-${1 + (i % 6)}`, t, -17 - i, 0.42, { fo: 0.12, p: -0.05 }); }
{ const a = F(9, "C"), z = Q.stroke9 + 0.2; for (let t = a, i = 0; t < z; t += 0.062, i++) tick(i, t, -33 + 3 * Math.sin(i * 0.9), 0.7 * Math.sin(i * 2.4)); }
one("iz-hairfinger", Q.stroke9, -24, 1.1, { on: true, fi: 0.15, pre: "lowpass=f=4000,", fo: 0.4 });
// ==== 10: morning, drops of snow, a crow
air(S(10), S(12), -43, { pre: "highpass=f=300,lowpass=f=2600,", fi: 0.3 });
[0.25, 1.15, 1.85, 2.9, 3.7].forEach((d, i) => { if (S(10, d) < S(11) - 0.2) one("drip-bowl", S(10, d), -29 - (i % 2) * 3, 0.35, { take: i % 3, pre: "highpass=f=500,", fo: 0.2, p: [0.6, -0.5, 0.3, -0.7, 0.5][i] }); }); one("crows", S(10, 0.35), -27, 1.1, { take: 1, on: true, pre: "lowpass=f=2200,aecho=0.8:0.8:170|330:0.3|0.18,", fo: 0.4, p: -0.6 });
// ==== 11: he is held, much too tight; Father's breath trembles
sharp("cloth-flap", Q.hug11, -12, 0.55, { from: 2.3, r: 0.6 }); cloth(Q.hug11 + 0.25, -17, 1.2, { r: 0.55 }); hit("hug11", Q.hug11);
breath("breath-scared", Q.tears11 + 0.2, -25, 1.2, { take: 0, r: 0.82, pre: "lowpass=f=3500,", p: 0.15 }); breath("sigh-man", Q.sees11 - 1.1, -26, 1.3, { take: 2, p: 0.15 });
// ==== 12: ropes creak, wind through boards; the growl stands alone; her neck
wind(S(12), S(13), -36, { src: ROOM, pre: "highpass=f=150,lowpass=f=2600,", fi: 0.1, fo: 0.02 });
{ const a = S(12, 0.35), z = Q.growl12 - 0.7; for (let t = a, i = 0; t < z; t += 0.95 - 0.1 * (i % 3), i++) one(`fx:rope-${1 + (i % 7)}`, t, -19 - (i % 2) * 3, 0.65, { on: true, pre: rate(0.7 + 0.06 * (i % 4)), fo: 0.2, p: pick([-0.6, 0.5, -0.2, 0.7], i) }); }
for (let i = 0; i < 9; i++) creak(i, S(12, 0.25) + 1.65 * i / 8, -24 + i, 0.5, { r: 0.6 + 0.04 * (i % 3), p: -0.8 + 0.2 * i, stop: Q.growl12 - 0.08 });      // the nine shadows grow up behind her
[0.12, 0.72].forEach((d, i) => { const t = F(12, "C") + d + 0.35; if (t < S(13) - 0.2) one(`fx:comb-${1 + i}`, t, -24, 0.5, { on: true, fi: 0.03, pre: "lowpass=f=2800,", fo: 0.12, p: 0.35 }); });      // Mother's comb, already, from the lit window
{ const t = Q.growl12; sharp("lion-growl", t, -10, 1.2, { take: 1, from: 2.0, r: 0.6, pre: "lowpass=f=1500,equalizer=f=170:t=o:w=1.4:g=5,", fo: 0.4 }); one("fx:stomach", t + 0.1, -13, 1.15, { on: true, pre: rate(0.75) + "atrim=start=0.9,asetpts=PTS-STARTPTS,lowpass=f=1800,", fo: 0.4 }); hit("growl12", t); }
Q.turn12.forEach((t, i) => { neck(t, -13 + 2 * i, 0.1, 0.92 - 0.1 * i); hit(`turn12.${i + 1}`, t); });
// ==== 13: a warm room, the comb, Mother's heart: slower, warm; her humming is the score's only voice.  All of it is cut in the middle of a note
lamp(S(13), Q.stop14, -44);
{ const a = S(13, 0.45), z = Q.stop14 - 0.5; for (let t = a, i = 0; t < z; t += 1.15, i++) one(`fx:comb-${1 + (i % 4)}`, t, -25, 0.55, { on: true, fi: 0.04, fo: 0.15, p: 0.3, stop: Q.stop14 }); }
for (let t = Q.ear13 + 0.4, i = 0; t < Q.stop14 - 0.1; t += 0.85, i++) { heart(i, t, -9, 0.3, { r: 0.92, pre: "lowpass=f=700,", stop: Q.stop14 }); if (!i) hit("ear13 + .4", t, "heart"); }      // the picture beats at ear13 + .4, 1.25, 2.1
// she takes a breath where the tune has a gap (13 and 19)
for (const l of Object.values(SC.sung)) l.forEach(([a, b], i) => { const n = l[i + 1]; if (n && n[0] - b > 0.09) breath("breath-slow", b - 0.02, -31, n[0] - b + 0.1, { take: 1, pre: "highpass=f=500,", fo: 0.08 }); });
// ==== 14: NOTHING (HOLES); then four small naked steps, each closer; the silver pin on skin; four fingers
air(Q.stop14, S(15), -64, { fi: 0.02 });
Q.feet14.forEach((t, i) => { pad(i, t, -20 + 3.4 * i, { r: 1.12, pre: `lowpass=f=${2600 + 2200 * i},`, p: -0.5 + 0.17 * i }); hit(`feet14.${i + 1}`, t); });
one("coin-wood", Q.pin14, -17, 0.12, { take: 2, pre: rate(1.5) + "highpass=f=2200,", fo: 0.09 }); one("hand-pat", Q.pin14, -20, 0.18, { take: 2, fo: 0.08 }); hit("pin14", Q.pin14);
fingers(Q.close14, "close14", -14);
// ==== 15: a hand over his mouth; he is shaken; he tears the hand away
air(S(15), S(16), -44, { fi: 0.03 });
sharp("cloth-flap", Q.grab15, -10, 0.4, { from: 1.05, r: 0.9 }); hit("grab15", Q.grab15); breath("breath-panic", Q.grab15 + 0.08, -15, Math.max(0.5, V0("L14") - Q.grab15 + 0.5), { take: 0, pre: "lowpass=f=1300,", p: -0.1 }); cloth(Q.grab15 + 0.4, -17, 0.5, { r: 0.85 }); creak(7, Q.grab15 + 1.3, -23, 0.35, { r: 0.8, p: 0.4 });
sharp("cloth-flap", Q.push15, -9, 0.4, { from: 2.3, r: 1.05 }); hit("push15", Q.push15); breath("breath-heavy", VE("L28", 0.05), -21, 0.45, { take: 0, p: -0.15 });
// ==== 16: wind; Father's breath breaks behind the shut gate; four feet go away in the snow
wind(S(16), S(17), -28, { fi: 0.05 });
creak(8, S(16, 0.3), -20, 0.7, { r: 0.6, p: -0.2 }); for (let t = S(16, 0.55), i = 0; t < S(17) - 0.9; t += 1.35, i++) { breath("breath-scared", t, -20 - i, 0.8, { take: i % 2, r: 0.8, pre: "lowpass=f=3000,", p: -0.25 }); }
{ const a = Q.walk16, z = S(17) - 0.15; for (let t = a, i = 0; t < z; t += i % 2 ? 0.37 : 0.17, i++) step(i, t, -12 - 9 * (t - a) / (z - a), { r: 0.9 + 0.07 * (i % 2), pre: `lowpass=f=${Math.round(6500 - 4200 * (t - a) / (z - a))},`, len: 0.4, p: i % 2 ? 0.35 : 0.1 }); hit("walk16", a); }
// ==== 17: the last lamp; ONE heartbeat under a hand
lamp(S(17), S(18), -44); air(S(17), S(18), -44); cloth(S(17, 0.1), -18, 0.4, { r: 0.9 });
heart(0, Q.hand17 + 0.25, -5, 0.3); hit("hand17 + .25", Q.hand17 + 0.25, "heart"); sharp("hand-pat", Q.hand17, -21, 0.2, { take: 0, pre: "lowpass=f=1500," });
// ==== 18: paper ticks in its frame
air(S(18), S(19), -50, { fo: 0.1 });
[0.5, 1.35, 1.95].forEach((d, i) => { const t = F(18, "A") + d; if (t < V0("L19") - 0.25) one("hs-paper-tap", t, -25 - i, 0.2, { take: 1 + i, pre: rate(1.25) + "highpass=f=400,", fo: 0.1, p: 0.5 }); });
[0, 0.24].forEach((d, i) => { one("nails-table", Q.ears18 + d, -25, 0.12, { pre: rate(1.5) + "highpass=f=1500,", fo: 0.06, p: i ? 0.4 : 0.1 }); hit(`ears18.${i + 1}`, Q.ears18 + d, "mus"); });
// ==== 19: day; two brass bowls on wood, the second one is unpleasant; bamboo and brass, dull. Her humming (score) has nothing under it
air(S(19), S(20), -52, { pre: "highpass=f=400,lowpass=f=3000," });
Q.bowl19.forEach((t, i) => { one("singing-bowl", t, i ? -14 : -15, i ? 0.75 : 0.4, { take: i, pre: rate(i ? 1.93 : 1.7) + "highpass=f=250,", fo: i ? 0.55 : 0.3, p: i ? 0.3 : -0.3 }); one("taps-wood", t, i ? -11 : -14, 0.16, { take: 0, pre: rate(0.75) + "lowpass=f=2500,", fo: 0.08, p: i ? 0.3 : -0.3 }); if (i) one("bowl-strike", t, -15, 0.7, { take: 1, pre: rate(2.05), fo: 0.5, p: 0.3 }); hit(`bowl19.${i + 1}`, t); });
one("taps-wood", Q.pipe19, -10, 0.2, { take: 1, pre: rate(0.62) + "lowpass=f=1900,", fo: 0.1 }); one("metal-clank", Q.pipe19 + 0.035, -23, 0.25, { pre: "highpass=f=600,lowpass=f=3500,", fo: 0.18 }); hit("pipe19", Q.pipe19);
// ==== 20: the rope on the floor and two small feet, as regular as a clock, louder and louder; his teeth; cut hard into 21
air(S(20), S(21), -48, { fo: 0.006 });
const SKIP = Q.skip20.filter((t) => t < S(21) - 0.12);
SKIP.forEach((t, i) => { const n = SKIP.length - 1, db = -19 + 13 * i / Math.max(1, n); one(`fx:skip-${1 + (i % 7)}`, t, db, 0.3, { pre: rate(0.92), stop: S(21), fo: 0.08, p: 0.1 }); if (t + 0.2 < S(21)) pad(i, t + 0.21, db - 5, { r: 1.2, p: 0.1, len: 0.16 }); hit(`skip20.${i + 1}`, t); });
breath("fx:teeth-1", F(20, "B", -0.2), -19, 1.7, { fo: 0.2, stop: S(21) }); breath("fx:teeth-2", F(20, "B", 1.6), -15, 1.4, { fo: 0.05, stop: S(21) });
// ==== 21: the room of picture 1; his heart, slow and even; nine tails open, slowly
wind(S(21), S(22), -40, { pre: "lowpass=f=1800,", fi: 0.02, fo: 0.4 }); lamp(S(21), S(22), -46);
{ const [a, z] = Q.tails21; for (let i = 0; i < 9; i++) creak(i, a + 0.1 + (z - a - 0.55) * i / 8, -20 + 0.4 * i, 0.6, { r: 0.7 + 0.05 * (i % 3), pre: "highpass=f=200,", p: -0.8 + 0.2 * i }); hit("tails21", a + 0.1); }
// ==== 21-22: the heart: far too calm. In 22 ONLY the heart, and bones that creak softly round it
Q.heart22.forEach((t, i) => heart(i, t, t < S(22) - 0.05 ? -7 : -4, 0.31)); hit("heart22", Q.heart22[0], "heart"); hit("heart22.6", Q.heart22[Math.min(5, Q.heart22.length - 1)], "heart");
air(S(22), S(23), -58, { fi: 0.3, fo: 0.006 });
sharp("fx:creak-6", S(22, 0.2), -19, 0.6, { r: 0.5, from: 0.25, pre: "lowpass=f=3500,", p: 0.15 }); one("eat-wet", S(22, 0.32), -25, 0.4, { on: true, fi: 0.05, pre: "highpass=f=300,lowpass=f=4500,", fo: 0.15, p: 0.15 });      // her face opens
{ const a = VE("L24", 0.12), z = Q.thunder23 - 0.08; for (let i = 0; i < 9; i++) { const u = i / 8, t = a + (z - a) * (1 - (1 - u) ** 1.0); tick(i, t, -30 + 7 * u, pick([-0.8, 0.8, -0.55, 0.55, -0.35, 0.35, -0.2, 0.2, 0], i)); } creak(5, a + 0.35 * (z - a), -26, 0.7, { r: 0.5, pre: "lowpass=f=3000,", p: -0.4, stop: Q.thunder23 }); creak(8, a + 0.7 * (z - a), -24, 0.6, { r: 0.55, pre: "lowpass=f=3000,", p: 0.4, stop: Q.thunder23 }); }      // the hold: nine taps, from outside in, each a little nearer; not solved
{ const [a, z] = Q.cage22; for (let i = 0; i < 5; i++) creak(i + 2, a + (z - a) * i / 4, -27 + 0.8 * i, 0.45, { r: 0.62, pre: "lowpass=f=3500,", p: [-0.7, 0.7, -0.4, 0.4, 0][i] }); }
// ==== 23 to 25: THUNDER again, cloth; a small child really cries, through 24 (a bit further away) until it breaks off IN THE MIDDLE of a sob
thunder(Q.thunder23, S(24, 0.8), -4); hit("thunder23", Q.thunder23, "thunder"); sharp("cloth-flap", Q.letgo23, -13, 0.4, { from: 1.05, r: 1 });
{ const [a, z] = Q.sob23, file = FX("cry"), quiet = [0.45, 4.22, 7.5]; let from = FI.cry.mid - (Q.stop25 - a), t = a; const q = quiet.find((v) => v - from > -0.35 && v - from < 0.8); if (q !== undefined) { t = a + q - from; from = q; } if (from < 0.02) { t += 0.02 - from; from = 0.02; }
  const L = Q.stop25 - t + 0.02, g = -6 - level(file, "", from, L).peak, b = BUS; to("cry"); const mid24 = [S(24) - t, S(25) - t], w = (x, d) => `clip((t-${(x - d / 2).toFixed(3)})/${d},0,1)`, near = `(1-${w(mid24[0], 0.12)}+${w(mid24[1], 0.12)})`;
  add(file, t, `atrim=start=${from.toFixed(4)}:duration=${L.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=0.12,volume='${near}':eval=frame,volume=${g.toFixed(2)}dB`, 0.05);
  add(file, t, `atrim=start=${from.toFixed(4)}:duration=${L.toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=0.12,volume='(1-${near})':eval=frame,lowpass=f=3200,aecho=1:0.8:23|41:0.2|0.12,volume=${(g - 5).toFixed(2)}dB`, 0.2); to(b); rows.push([`fx:cry from ${from.toFixed(2)}`, t.toFixed(2), "-6"]); }
for (let t = Q.sob23[0] + 0.9, i = 0; t < S(24) - 0.1; t += 0.33 + 0.12 * (i % 3), i++) tick(i, t, -31, pick([-0.7, 0.6, -0.3, 0.8], i));
air(S(23, 0.3), Q.heart24 - 0.2, -46, { fi: 0.5, fo: 0.15 }); air(Q.heart24 - 0.2, Q.stop25, -62, { fi: 0.02, fo: 0.008 });
// ==== 24: he holds his breath; the sleeve opens slowly, very close; ONE BEAT, not like the others: harder, and too fast into its second half. After it no heart
breath("gasp", Q.fight24, -20, 0.35, { take: 2, r: 0.85, pre: "lowpass=f=3000,", fo: 0.04 });
sharp("leather-rub", Q.open24[0], -11, Math.max(0.4, Q.open24[1] - Q.open24[0]), { from: 1.14, r: 0.6, p: -0.1 }); cloth(Q.open24[0] + 0.1, -14, Math.max(0.5, Q.heart24 - Q.open24[0] - 0.35), { r: 0.6, p: -0.1, stop: Q.heart24 - 0.12 }); hit("open24", Q.open24[0]);
{ const b = BUS, t = Q.heart24; to("heart"); one("fx:BEAT-lub", t, 3, 0.5, { fo: 0.25 }); one("fx:BEAT-dub", t + 0.16, 3, 0.75, { fo: 0.4 }); one("fx:lub-1", t + 0.001, -4, 0.3, { pre: rate(0.8), fo: 0.1 }); to(b); hit("heart24", t, "heart"); }
// ==== 25: nothing. 26: one tiny wet sound; her words; the film stops on the picture
air(Q.stop25, BLACK, -60, { fi: 0.05, fo: 0.01 });
one("tm-smack", Q.eye26, -19, 0.12, { take: 1, pre: rate(1.1) + "highpass=f=300,", fo: 0.06 }); hit("eye26", Q.eye26);

// ---- the holes: nothing at all but the faint air
const HOLES = [["8 THE BELL STOPS", Q.stop8, Q.turn8[0] - 0.05], ["14 the humming stops", Q.stop14, Q.feet14[0] - 0.05], ["25 the crying stops", Q.stop25, Q.eye26 - 0.05]];
const CUT = [["black", BLACK, DUR]], HUSH = [["24 alone in silence", Q.heart24 - 0.18, Q.stop25]];           // HUSH: effects, breath, music; not the heart, not her next sob

// ---- mix, master (the end is laid before the beginning, so that filters and limiter know the loop)
const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const gate = (H, ms = 0.008) => `asetnsamples=64,volume='${H.map(([, a, b]) => `(1-min(clip((t-${a.toFixed(3)})/${ms},0,1),clip((${b.toFixed(3)}-t)/${ms},0,1)))`).join("*")}':eval=frame`;
const stem = (b) => { const a = bus.map((v, i) => (v === b ? i : -1)).filter((i) => i >= 0), out = `${TMP}/${b}.wav`; if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + { vo: ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2", live: `,${gate([...HOLES, ...HUSH, ...CUT])}`, mus: `,${gate([...HOLES, ...HUSH, ...CUT])}`, re: `,highpass=f=32,asoftclip=type=tanh:threshold=0.9,${gate([...HOLES, ...HUSH, ...CUT])}`, bed: `,${gate(CUT)}`, solo: `,${gate([...HOLES, ...CUT])}`, heart: `,volume='${under(2)}':eval=frame,${gate([...HOLES, ...CUT])}`, cry: `,volume='${under(5)}':eval=frame,${gate([...HOLES, ...CUT])}`, thunder: `,volume='${under(4)}':eval=frame,${gate([...HOLES, ...CUT])}`, loop: "" }[b] + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
const STEMS = ["vo", "live", "mus", "re", "bed", "solo", "heart", "cry", "thunder", "loop"], T0 = Date.now(), lap = (n) => process.env.LAP && console.error(n, ((Date.now() - T0) / 1000).toFixed(0), "s", process.uptime().toFixed(0));
writeFileSync(CACHE, JSON.stringify([...lv]));
lap("events+levels");
if (process.env.REUSE !== "1") STEMS.forEach(stem);
lap("stems");
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// THE TUNE DIP: per voiced run, as much as it takes to lie 9 dB under the voice (a line without a take counts as -20 dB)
const HUMDIP = (() => { const xs = pcm(`${TMP}/solo.wav`), xv0 = pcm(`${TMP}/vo.wav`), out = [];
  for (const id of ORDER) for (const [a, b] of TJ.lines[id].voiced) { const v = HAVE.includes(id) ? rms(xv0, a, b) : -20; let top = -200; for (let t = a; t < b - 0.01; t += 0.2) top = Math.max(top, rms(xs, t, Math.min(b, t + 0.4))); const d = top - (v - 9); if (d > 0 && top > -70) out.push([a, b, d, id]); }
  return out; })();
const humVol = HUMDIP.length ? `volume='${HUMDIP.map(([a, b, d]) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - 0.2).toFixed(3)})/0.15,0,1),clip((${(b + 0.3).toFixed(3)}-t)/0.25,0,1)))`).join("*")}':eval=frame` : "anull";
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, by as much as THIS line needs, and a word that a blow falls on gets its own share (measured, up to five rounds); the crack above and the drum below step back only a third of it.
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 3])), WX = {}, rest = `${TMP}/rest.wav`;
const KEEP = [Q.thunder9, Q.thunder23], kept = (a, b) => KEEP.some((t) => a < t + 0.1 && b > t - 0.02);            // the first 90 ms of the thunder stay whole, although a word may be near
const dipAt = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => dipAt(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => dipAt(a, b, d * part, 0.025, 0.025)), ...KEEP.map((t) => `(1+${(part === 1 ? 0.8 : 0.3).toFixed(1)}*min(clip((t-${(t - 0.008).toFixed(3)})/0.004,0,1),clip((${(t + 0.09).toFixed(3)}-t)/0.04,0,1)))`)].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.33)}[${n}5];[${n}3]${duck(0.33)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
let M = {}; for (let r = 0; r < 6; r++) {
  const P = `${TMP}/graph.txt`; writeFileSync(P, `[0:a]asplit=2[v][sc];[2:a][3:a][4:a][7:a]amix=inputs=4:normalize=0[m0];[m0][sc]sidechaincompress=threshold=0.03:ratio=1.7:attack=20:release=200:makeup=1[m1];[5:a]asetnsamples=128,${humVol},asplit=2[s][so];[so]${END}[hum];[m1][1:a][s][8:a]amix=inputs=4:normalize=0,acompressor=threshold=-10dB:ratio=2:attack=6:release=140:makeup=1,${carve("m")}[rc];[rc][6:a]amix=inputs=2:normalize=0,asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,${END}[out];[ro]${END}[rest]`);
  ff(...STEMS.slice(0, 9).flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest, "-map", "[hum]", ...O, `${TMP}/hum.wav`);
  const xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp); for (const id of HAVE) M[id] = over(xv, id) - over(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.2 && EXTRA[id] < 18), low = HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b], i) => [`${id}:${i}`, a, b, rms(xv, a, b) - rms(xr, a, b)])).filter(([k, a, b, v]) => !kept(a, b) && v < 2.6 && (WX[k]?.[2] ?? 0) < 14);
  if ((!bad.length && !low.length) || r === 4) break; bad.forEach((id) => { EXTRA[id] = Math.min(18, EXTRA[id] + (6.8 - M[id]) * 1.7); }); low.forEach(([k, a, b, v]) => { WX[k] = [a, b, Math.min(14, (WX[k]?.[2] ?? 0) + 4.2 - v)]; });
}
lap("carve");
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null; const WRAP = 1;
for (let p = 0; p < 7; p++) {
  // a faint night under everything (about -60 dB): a pause that is digitally empty sounds like a dropout (Oiwa); it ends with the black
  ff("-i", pre, "-i", `${TMP}/loop.wav`, "-filter_complex", `anoisesrc=c=pink:r=44100:seed=7:a=0.006:d=${DUR.toFixed(4)},lowpass=f=1100,pan=stereo|c0=c0|c1=c0,${gate([["black", BLACK, DUR + 1]])}[nt];[0:a][1:a]amix=inputs=2:duration=first:normalize=0,asplit=2[a][b];[a]atrim=start=${(DUR - WRAP).toFixed(4)},asetpts=PTS-STARTPTS[t];[t][b]concat=n=2:v=0:a=1,highpass=f=42,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100,atrim=start=${WRAP}:duration=${DUR.toFixed(4)},asetpts=PTS-STARTPTS[mm];[mm][nt]amix=inputs=2:duration=first:normalize=0[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  m = loud(mixPath); if (Math.abs(m.I + 14) < 0.12) break; gain += -14 - m.I;
}

lap("master");
// ---- checks
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB${TEST ? " | TEST VOICES from " + TEST : ""}`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| begun later so that their hit is heard:", late.join(" ") || "none", "| still cut before it:", missed.join(" ") || "none", "|", MISSING.length ? `NO RECORDING (left out): ${MISSING.join(" ")}` : "every line has its take");
const fm = pcm(mixPath), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), allv = pcm(`${TMP}/vo.wav`), xh = pcm(`${TMP}/hum.wav`);
const rows_ = HAVE.filter((id) => TJ.lines[id].voiced.length);
console.log("line: dB over all the rest (1-4 kHz) / level in the mix / carve:", rows_.map((id) => `${id} ${M[id].toFixed(1)}/${over(fm, id).toFixed(1)}/${EXTRA[id].toFixed(0)}`).join("  ") || "no voices");
console.log("under 6 dB:", rows_.filter((id) => M[id] < 6).join(" ") || "none", "| treble shelf (dB):", Object.entries(DULL).map(([k, v]) => `${k} ${v}`).join(" ") || "none", "| LUFS moved for evenness:", Object.entries(EVEN).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(" "), "| voices alone, full band:", rows_.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" "));
console.log("words less than 2 dB over the rest:", rows_.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
{ const r = rows_.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [id, over(allv, id) - rms(xh, a, b)])).filter(([, d]) => d < 200); console.log("hum / joke / one note under words, smallest dB below the voice:", r.length ? r.sort((a, b) => a[1] - b[1]).slice(0, 3).map(([i, d]) => `${i} ${d.toFixed(1)}`).join("  ") : "no voices", "| dipped under:", HUMDIP.map((h) => `${h[3]} ${h[2].toFixed(0)}`).join(" ") || "none"); }
console.log("per shot, rms/peak | without voices:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB; without voices ${(rms(rf, 0, 3) + gain).toFixed(1)} / ${(rms(rf, 0, DUR) + gain).toFixed(1)}`);
// every sound is measured on its own stem (a note under a soft cloth sound would hide it)
const HZ = 44100, SX = {}, sx = (b) => (SX[b] ??= pcm(`${TMP}/${b}.wav`, b === "re" ? ["-af", "highpass=f=200"] : [], HZ)), env = (a, t, n = a === SX.heart ? 529 : 132) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + n; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / n); };
const onset = (a, t, w = 0.03) => { let best = 0, at = 0, top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); for (let d = -w; d <= w; d += 0.001) { const g = env(a, t + d) - env(a, t + d - 0.004); if (g > best) { best = g; at = d; } } return [Math.round(at * 1000) + 1, Math.round(dB(top) + gain)]; };
const ho = HITS.map(([n, t, b]) => [n, t, ...onset(sx(b), t)]); console.log("hits: name@cue steepest rise ms (level dB):", ho.map(([n, t, d, l]) => `${n}@${t.toFixed(2)} ${d}(${l})`).join("  ")); console.log("hits over 15 ms:", ho.filter((h) => Math.abs(h[2]) > 15).map((h) => h[0]).join(", ") || "none", "| hits under -45 dB:", ho.filter((h) => h[3] < -45).map((h) => h[0]).join(", ") || "none");
console.log("score blows and plucks, ms from the cue:", [...Q.close3.map((t, i) => [`close3.${i + 1}`, t]), ["ears4", Q.ears4], ["shove5", Q.shove5], ["fall5", Q.fall5], ["wave6", Q.wave6], ["gate6", Q.gate6[1]], ...Q.close14.map((t, i) => [`close14.${i + 1}`, t]), ["push15", Q.push15]].map(([n, t]) => `${n} ${onset(sx("mus"), t)[0]}`).join("  "));
const downIn = (t) => { const ref = Math.max(rms(rf, t - 0.12, t), -60); let d = 0; while (d < 0.2 && rms(rf, t + d, t + d + 0.006) > ref - 25 && rms(rf, t + d, t + d + 0.006) > -58) d += 0.002; return Math.round(d * 1000); };
console.log("stops, ms until everything but the voice is down:", [["8 the bell stops", Q.stop8], ["14 the humming stops", Q.stop14], ["25 the crying stops", Q.stop25]].map(([n, t]) => `${n} ${downIn(t)} (${(rms(rf, t - 0.1, t) + gain).toFixed(0)} -> ${(rms(rf, t + 0.02, t + 0.12) + gain).toFixed(0)} dB)`).join("  "), "| 20 cut into 21:", (rms(rf, S(21) - 0.1, S(21)) + gain).toFixed(0), "->", (rms(rf, S(21) + 0.03, S(21) + 0.1) + gain).toFixed(0), "| pulse stops before L29:", ((s) => (V0("L29") - s[2]).toFixed(2))(SC.segments.find((s) => s[0].startsWith("15 pulse"))), "s", "| black", rms(fm, BLACK + 0.02, DUR - TAIL - 0.01).toFixed(0), "dB");
console.log("the tune (cut inside a note):", Object.entries(SC.sung).map(([n, l]) => `${n}: ${l.map(([a, b, m]) => `${m}@${a.toFixed(2)}-${b.toFixed(2)}`).join(" ")}`).join("  |  "));
console.log("quiet places, dB without the voices:", [["8 before the neck", Q.stop8 + 0.05, Q.turn8[0] - 0.08], ["14 nothing", Q.stop14 + 0.05, Q.feet14[0] - 0.08], ["15 one string", V0("L29") - 0.45, V0("L29") - 0.05], ["22 between the beats", Q.heart22.find((t) => t > S(22)) + 0.65, Q.heart22.find((t) => t > S(22)) + 0.95], ["24 just before the beat", Q.heart24 - 0.14, Q.heart24 - 0.03], ["25 nothing", Q.stop25 + 0.03, Q.eye26 - 0.08], ["26 before her words", Q.eye26 + 0.14, V0("L26") - 0.02]].map(([n, a, b]) => `${n} ${(rms(rf, a, b) + gain).toFixed(0)}`).join("  "));
{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 10) break; } console.log("the ten loudest places (80 ms):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
const w8 = pcm(mixPath, ["-af", "highpass=f=120,lowpass=f=300"]); console.log("the hearts on a phone, 120-300 Hz (rms of 250 ms):", [["1", Q.heart1[0]], ["1 second", Q.heart1[1]], ["13", Q.ear13 + 0.4], ["17", Q.hand17 + 0.25], ["21", Q.heart22[0]], ["22", Q.heart22.find((t) => t > S(22))], ["24 THE ONE", Q.heart24]].map(([n, t]) => `${n}: ${rms(w8, t, t + 0.25).toFixed(0)}`).join("  "));
const f44 = pcm(mixPath, [], HZ, 2), nX = f44.length / 2; let jump = 0; for (let i = nX - 200; i < nX - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i]));
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nX - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 100 ms ${rms(fm, DUR - 0.1, DUR).toFixed(0)}, first 100 ms ${rms(fm, 0, 0.1).toFixed(0)}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));
