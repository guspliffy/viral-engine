// Sound mix for The Yellow Weasel: voices + the hummed lullaby + the score (sound/score.py) + real effects and air -> mix at the board's 1x clock, stereo.
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   nice -n 19 python3 storyboards/series/legend/yellow-weasel/sound/score.py && nice -n 19 node storyboards/series/legend/yellow-weasel/yw-mix.mjs [out.wav]
//   score.py: timing.json -> sound/{orch,erhu,pluck,pulse,solo}.ogg + score.json (its header: the CC0 instruments in out/instruments/). The mix -> /mnt/project-files/videos/folklore-legend/huang-daxian/sound/mix-1x.wav, prints the checks; TABLE=1 prints every sound.
// Every position comes from timing.json (shots, framings, cues, words). A line without a wav in out/legend-yw/vo is left out and named. mei23 = L627.wav if it is there.
// About 2 min. REUSE=1 keeps the stems of the last run (only after a change behind them), LAP=1 prints the times. TEST ONLY: VO=<dir> reads other takes.
// Recordings: sound/fx (cut by sound/cuts.py, all CC0, listed there) and the shelf (CC0 recordings of FSD50K, the bold ones in docs/HORROR-SOUNDS.md).
// THE COUGH is one recording: cough-a + cough-b at 7, 21 and 22 (the same files, the same pitch); at 22 louder, with the same file an octave lower and a wet throat under it.
// Buses: vo | live (breath, room) | mus (orch, erhu, pluck, pulse) | solo (the hum, the lullaby) | re (effects) | bed (air). HOLES cut within 3 ms. Under each line the band 0.9 to 5 kHz of everything else steps back by as much as THIS line needs (measured) until the line is 6 dB over all the rest (1 to 4 kHz); the lullaby is held 14 dB under the words.
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/huang-daxian/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-yw/snd/mix", VO = TEST ?? "out/legend-yw/vo"; mkdirSync(TMP, { recursive: true });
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
const TAKE = (id) => `${VO}/${id}.wav`, HAVE = ORDER.filter((id) => existsSync(TAKE(id))), MISSING = ORDER.filter((id) => !HAVE.includes(id));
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

// ---- voices: N, M, G close, full, equally loud. The weasel's own voice (W) dry and clear. Grandma's voice out of its mouth (GW): 12 through a wooden door, warm; 17, 19, 22 near and dry, no room at all; 26 behind a pane
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2800:t=o:w=1.4:g=1.5,";
const VFX = { L01: "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2600:t=o:w=1.6:g=3.5,", L12: "highshelf=f=4200:g=-6,equalizer=f=320:t=o:w=1.4:g=2.5,equalizer=f=2300:t=o:w=1.4:g=1.5,", L17: "equalizer=f=220:t=o:w=1.4:g=1.5,", L19: "equalizer=f=220:t=o:w=1.4:g=1.5,", L22: "equalizer=f=220:t=o:w=1.4:g=1.5,", L26: "highshelf=f=5000:g=-4,equalizer=f=2600:t=o:w=1.4:g=1.5," };
const lufs = (file, pre) => { const k = `I|${stamp(file)}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
const voice = (p, t, pre, I, post = "", pan = 0) => add(p, t, `${pre}volume=${(I - lufs(p, pre)).toFixed(2)}dB,${post}alimiter=limit=0.9:level=false`, pan);
for (const id of HAVE) voice(TAKE(id), LINE[id].at, `highpass=f=75,${VFX[id] ?? FULL}`, -19 + (id === "L01" ? 2.2 : 0) - (LINE[id].end - LINE[id].at < 0.6 ? 1.6 : 0));   // a single short word reads louder than a sentence at the same LUFS
const MEI = `${VO}/L627.wav`, HASMEI = existsSync(MEI); if (HASMEI) voice(MEI, Q.mei23, `highpass=f=75,${FULL}`, -23, "", 0.25);

const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip, rel = 0.2) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + rel + 0.02).toFixed(3)}-t)/${rel},0,1))`; }).join("+")}))`;

// ---- the score
const QUIET = (t0, t1) => `between(t,${t0.toFixed(3)},${t1.toFixed(3)})`;
BUS = "mus"; for (const [k, dip] of [["orch", 4], ["erhu", 3], ["pluck", 3], ["pulse", 3]]) add(`${D}sound/${k}.ogg`, 0, `volume='${(1 / SC.scale[k]).toFixed(4)}*max(${under(dip)},${QUIET(Q.cough22[0] - 0.03, Q.fall22)})':eval=frame`, "st");
// the lullaby: 11 hummed behind the glass, coming nearer (the pane opens from 900 to 2600 Hz in two steps); 24 one instrument. Held 14 dB under any words (measured below, hum dip)
BUS = "solo"; { const [a, b] = Q.lull11, w = b - a, v = (1 / SC.scale.solo).toFixed(4), end = (S(12) + 0.2).toFixed(3), x = `clip((t-${a.toFixed(3)})/${w.toFixed(3)},0,1)`;
  add(`${D}sound/solo.ogg`, 0, `atrim=0:${end},volume='${v}*0.8*(1-${x})':eval=frame,lowpass=f=900,aecho=1:0.8:61|113:0.3|0.18`, "st"); add(`${D}sound/solo.ogg`, 0, `atrim=0:${end},volume='${v}*${x}':eval=frame,lowpass=f=2600,aecho=1:0.8:47|83:0.2|0.1`, "st");
  add(`${D}sound/solo.ogg`, 0, `volume='${v}*gte(t,${end})':eval=frame`, "st"); }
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
const TJ_LULL = SC.lullaby.map(([t]) => t).filter((t) => t < Q.lull11[1]);
const HITS = [], hit = (name, t) => HITS.push([name, t]);
// deterministic scatter
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const stalk = (i, t, db, len = 1.2, o = {}) => one(`fx:stalk-${i}`, t, db, len, { on: true, fi: o.fi ?? 0.04, pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, fo: o.fo ?? 0.25, stop: o.stop ?? 0 });
const joint = (i, t, db, o = {}) => one(`fx:joint-${1 + (i % 3)}`, t, db, 0.3, { pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, fo: 0.1 });
const cough = (Q2, db, pre = "", o = {}) => [["a", 0], ["b", -1.5]].forEach(([k, d], i) => one(`fx:cough-${k}`, Q2[i], db + d, 0.6, { pre, fo: 0.08, ...o }));   // THE cough: always these two files
const cloth = (t, db, len = 0.5, o = {}) => one(o.id ?? "leather-rub", t, db, len, { on: true, fi: 0.03, pre: (o.r ? rate(o.r) : "") + (o.pre ?? "highpass=f=180,"), p: o.p ?? 0, fo: Math.min(0.2, len / 2), stop: o.stop ?? 0 });
// a soft sound (cloth, a dry crack) placed by ITS OWN steepest rise inside the slice that starts at `from`: that falls on t
const riseIn = (file, from, pre) => { const k = `R|${stamp(file)}|${from}|${pre}`; if (lv.has(k)) return lv.get(k);
  const b = execFileSync("ffmpeg", ["-v", "error", "-ss", String(from), "-i", file, "-af", `${pre}atrim=0:0.45,highpass=f=200`, "-ac", "1", "-ar", "44100", "-f", "f32le", "-"], { maxBuffer: 1 << 24 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));
  const env = (i) => { let s = 0; for (let j = Math.max(0, i); j < i + 132 && j < x.length; j++) s += x[j] * x[j]; return Math.sqrt(s / 132); };
  let best = 0, at = 0; for (let i = 0; i < x.length - 132; i += 44) { const g = env(i) - env(i - 176); if (g > best) { best = g; at = i; } } lv.set(k, at / 44100); return at / 44100; };
const sharp = (id, t, db, len, { take = 0, from = 0, r = 0, pre = "", p = 0, fo = 0.15 } = {}) => { const file = src(id, take).file, pr = (r ? rate(r) : "") + pre, w = riseIn(file, from, pr), m = level(file, pr, from, len * (r || 1));
  add(file, t - w - 0.001, `atrim=start=${from},asetpts=PTS-STARTPTS,${pr}atrim=0:${(len + w).toFixed(3)},afade=t=in:d=0.004,afade=t=out:st=${(len + w - Math.min(fo, len)).toFixed(3)}:d=${Math.min(fo, len).toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, p); rows.push([id, t.toFixed(2), `${db}`]); };
// the living breathe (bus live): Mei small and quick, Grandma slow and old. The weasel never, except once in 22
const breath = (id, t, db, len, { take = 0, pre = "", p = 0, fo = 0.2, r = 0, stop = 0 } = {}) => { if (len < 0.12) return; const b = BUS; to("live"); one(id, t, db, len, { take, on: true, pre: (r ? rate(r) : "") + "highpass=f=250," + pre, fi: 0.04, p, fo, stop }); to(b); };
const mei = (t, db, o = {}) => { breath(`fx:child-${1 + (o.i ?? 0) % 3}`, t, db, 0.36, { fo: 0.1, p: o.p ?? 0.1 }); if (!o.inOnly) breath("breath-slow", t + 0.42, db - 2, o.len ?? 0.6, { take: 1, r: 1.45, pre: "highpass=f=500,", p: o.p ?? 0.1 }); };
const gran = (t, db, len = 1.0, o = {}) => breath("breath-slow", t, db, len, { take: 0, r: 0.96, pre: "lowpass=f=4500,", ...o });
// air: one stretch of the bed bus
const wind = (a, b, db, o = {}) => { if (b - a < 0.1) return; const k = BUS; to("bed"); bed(o.src ?? AIR, a, b, db, { fi: 0.12, fo: 0.12, ...o }); to(k); };
const AIR = [["wind-window", 0], ["wind-howl", 2]], HOWL = [["wind-howl", 0], ["wind-howl", 1], ["wind-howl", 2]], FIELD = [["wind-grass", 0], ["wind-leaves", 0]];

// ==== 1: second 0.00 LOUD: two palms flat on the glass, the pane rattles. His throat: a nail in a dry pipe, under and after his words only
const TAIL = 0.1, throat = (id, db) => TJ.lines[id].words.forEach(([, a, b], i) => one("fx:rasp", a, db - (i % 2) * 2, Math.max(0.16, b - a + 0.06), { on: true, pre: `atrim=start=${(0.55 * i) % 3},asetpts=PTS-STARTPTS,`, fi: 0.03, fo: 0.08 }));
one("fx:palms", Q.palms1, 1.5, 1.15, { fo: 0.4 }); hit("palms1", Q.palms1);
throat("L01", -24); one("fx:rasp", VE("L01", 0.04), -23, 0.5, { on: true, fi: 0.03, fo: 0.3 });
stalk(1, 0.35, -25, 1.5, { p: 0.5, pre: "lowpass=f=5000," }); one("fx:creak-glass", VE("L01", 0.25), -19, 0.6, { on: true, p: -0.2 }); wind(0, S(2), -33); mei(VE("L01", 0.35), -23, { i: 0 });
// ==== 2: thread pulled tight in leather, twice, close; the tailor: a cold morning, wind, cloth
wind(S(2), Q.tailor2, -44, { pre: "lowpass=f=2500," });
Q.creak2.forEach((t, i) => { one(`fx:thread-${i + 1}`, t, -6 + i, 0.6, { p: i ? 0.12 : -0.12 }); one("fx:felt", t + 0.05, -26, 0.5, { on: true }); hit(`creak2.${i + 1}`, t); });
wind(Q.tailor2, S(3), -30, { src: HOWL, fi: 0.02, pre: "lowpass=f=3500," }); one("fx:coat", Q.tailor2 + 0.35, -19, 0.6, { on: true, r: 1, p: -0.2 });
// ==== 3: her breath.  4: the glass creaks as he comes nearer; FIVE soft finger pads, each a bit lower
wind(S(3), S(5), -42, { pre: "lowpass=f=2500," }); mei(S(3, 0.05), -21, { i: 1, len: 0.45 }); mei(S(4, -0.35), -25, { i: 2, inOnly: true });
throat("L04", -22); one("fx:creak-glass", S(4, 0.05), -17, 0.6, { on: true, pre: rate(0.9) }); one("fx:creak-glass", VE("L04", -0.1), -19, 0.5, { on: true, pre: rate(0.75), p: 0.15 });
Q.taps4.forEach((t, i) => { one("fx:pad", t, -8.5 - 0.4 * i, 0.32, { pre: rate(1.12 - 0.055 * i), p: -0.3 + 0.15 * i }); hit(`taps4.${i + 1}`, t); });
// ==== 5: another night, dry stalks, soft: small paws, the felt hat, a squeak without breath
wind(S(5), S(6), -36, { src: FIELD, pre: "lowpass=f=4000,", fi: 0.3 }); stalk(2, S(5, 0.45), -25, 0.7, { r: 0.85, p: 0.4 });
one("fx:pad", Q.paws5, -15, 0.25, { pre: rate(1.6) }); one("fx:pad", Q.paws5 + 0.13, -17, 0.25, { pre: rate(1.7), p: 0.2 }); hit("paws5", Q.paws5);
Q.hat5.forEach((t, i) => one("fx:felt", t, -17 - 2 * i, 0.6, { on: true, p: 0.1 })); one("fx:coat", Q.bow5[0], -21, 0.6, { on: true, pre: rate(1.15) });
one("fx:squeak", Q.bow5[0] + 0.32, -20, 0.24, { p: 0.1 }); one("fx:squeak", Q.bow5[1] - 0.12, -25, 0.24, { pre: rate(0.92), p: 0.1 });
// ==== 6: it bows, cloth; ONE fast rush away through the stalks
wind(S(6), Q.gone6, -42, { pre: "lowpass=f=2500," }); mei(S(6, 0.0), -26, { i: 0, inOnly: true }); one("fx:coat", Q.bow6[0], -15, 0.6, { on: true }); one("fx:felt", Q.bow6[0] + 0.2, -20, 0.5, { on: true });
stalk(3, Q.gone6, -8, 0.7, { r: 1.35, fi: 0.004, p: 0.1 }); stalk(6, Q.gone6 + 0.12, -13, 0.8, { r: 1.5, pre: "lowpass=f=4500,", p: 0.5 }); stalk(5, Q.gone6 + 0.4, -20, 0.5, { r: 1.3, pre: "lowpass=f=2500,", p: 0.85 }); wind(Q.gone6, S(7), -33, { src: FIELD, fi: 0.05 }); hit("gone6", Q.gone6 + 0.04);
// ==== 7: THE COUGH, near and real; her cold morning; a wind over the field; stalks, far
wind(S(7), Q.prints7, -40, { pre: "lowpass=f=3000," }); cough(Q.cough7, -6); hit("cough7", Q.cough7[0]); hit("cough7.2", Q.cough7[1]); one("fx:coat", Q.cough7[0] - 0.08, -22, 0.5, { on: true });
gran(Q.cough7[1] + 0.33, -21, 0.6); wind(Q.prints7, S(8), -30, { src: FIELD, fi: 0.05 }); one("fx:creak-glass", Q.prints7, -20, 0.6, { on: true }); one("fx:stalk-far", Q.prints7 + 0.35, -23, 1.3, { on: true, fi: 0.2, pre: "lowpass=f=3500,", p: 0.5 });
one("birds-bush", Q.prints7 + 0.8, -38, 0.8, { on: true, fi: 0.2, fo: 0.4, pre: "highpass=f=1500,lowpass=f=4000,", p: -0.6 });
// ==== 8: it is at the fence: old wood creaks, stalks nearer
wind(S(8), S(9), -34, { src: FIELD }); one("fx:fence", Q.fence8, -13, 0.6, { on: true, p: 0.35 }); one("fx:fence", Q.fence8 + 1.35, -18, 0.6, { on: true, pre: rate(0.8), p: 0.35 }); stalk(5, Q.fence8 + 0.55, -16, 0.5, { p: 0.4 }); stalk(1, Q.fence8 + 1.8, -17, 1.2, { p: 0.4, stop: S(9, 0.2) }); gran(VE("L08", -0.4), -25, 0.8);
// ==== 9: she grips the child; ONE tap on the glass right behind them; stalks at the glass
wind(S(9), Q.cut10, -36, { fo: 0.004 }); cloth(Q.grab9, -18, 0.4, { r: 0.9 }); sharp("fx:coat", Q.grab9, -9, 0.5); hit("grab9", Q.grab9); mei(Q.grab9 + 0.25, -20, { i: 2, inOnly: true });
one("fx:pad", Q.tap9, -4, 0.34, { pre: rate(0.95) }); one("glass-tap-nail", Q.tap9, -12, 0.3, { pre: rate(0.7) + "lowpass=f=4000," }); hit("tap9", Q.tap9); stalk(4, Q.tap9 + 0.3, -14, 0.28); stalk(3, Q.hands9 + 0.2, -15, 1.0); mei(Q.hands9 + 0.6, -22, { i: 1 }); gran(VE("L09", 0.03), -20, 0.5); mei(VE("L09", 0.35), -23, { i: 0, inOnly: true });
// ==== 10: EVERYTHING is cut inside her word; 2 s of nearly nothing, room air only (its own bus, HOLES do not reach it); the window is empty
to("live"); bed(AIR, Q.cut10, Q.mute10[1] + 0.1, -56, { pre: "highpass=f=200,lowpass=f=2200,", fi: 0.02, fo: 0.2 }); to("re"); hit("cut10 (a stop)", Q.cut10);
// ==== 11: a dry swallow; the wrong mouth hums outside; stalks pass by
one("swallow", Q.throat11 + 0.03, -11, 0.45, { pre: "highpass=f=150," }); one("fx:skin-1", Q.throat11 - 0.15, -26, 0.5, { on: true }); hit("throat11", Q.throat11 + 0.03);
wind(S(11), S(12), -41, { pre: "lowpass=f=2800,", fi: 0.4 }); gran(Q.throat11 + 0.6, -27, 0.8, { pre: "highpass=f=900," });
{ const [a, b] = Q.lull11, w = b - a; [[0.12, 2, -0.8, -24], [0.42, 1, -0.1, -20], [0.78, 5, 0.6, -18]].forEach(([u, i, p, db]) => stalk(i, a + u * w, db, 1.2, { p, stop: S(12) })); TJ_LULL.forEach((t, i) => { if (t < b) one("breath-dark", t - 0.12, -31 + 1.5 * i, 0.3, { on: true, fi: 0.05, pre: "lowpass=f=1800,", p: 0.1 }); }); }
// ==== 12: two soft flat pats on the wooden door, polite, wrong
wind(S(12), S(13), -38, { src: HOWL, pre: "lowpass=f=1200," }); Q.pat12.forEach((t, i) => { one("fx:door-pat", t, -5 - 2 * i, 0.36, { pre: i ? rate(0.96) : "" }); hit(`pat12.${i + 1}`, t); });
mei(Q.pat12[1] + 0.2, -22, { i: 1, inOnly: true }); mei(VE("L12", 0.1), -21, { i: 0, len: 0.5 }); one("fx:coat", VE("L12", 0.35), -23, 0.6, { on: true, p: -0.3 });
// ==== 13: the bar creeps up out of its iron hook; four fingers come round the wood; she coughs WITHOUT a sound: cloth and a breath
wind(S(13), S(14), -38, { src: HOWL, pre: "lowpass=f=1500," }); one("fx:bar-lift", Q.lift13[0], -8, 0.95, { on: true, pre: rate(Math.min(1.25, Math.max(0.7, 0.92 / (Q.lift13[1] - Q.lift13[0])))) }); hit("lift13", Q.lift13[0] + 0.1);
[0, 0.13, 0.27, 0.42].forEach((d, i) => { sharp("fx:skin-" + (1 + (i % 2)), Q.fingers13 + d, -13 - i * 0.5, 0.16, { from: [0.1, 0.05, 0.24, 0.3][i], r: 0.8 - 0.04 * i, p: -0.1 + 0.08 * i, fo: 0.08 }); one("fx:pad", Q.fingers13 + d, -22, 0.2, { pre: rate(0.9) }); }); hit("fingers13", Q.fingers13);
Q.cough13.forEach((t, i) => { sharp("fx:coat", t, -14 - 2 * i, 0.35, { p: -0.25 }); breath("blow-out", t + 0.02, -21 - 2 * i, 0.3, { take: 1, pre: "lowpass=f=3000,", p: -0.25 }); }); hit("cough13", Q.cough13[0]);
// ==== 14: her sleeve pulled out of a hand; THE PALM ON OLD PAPER; the fingers let go; the heavy bar falls back into its hooks
const paper = (t, db, o = {}) => { one("fx:paper-palm", t, db, 0.36, o); };
wind(S(14), S(15), -40, { src: HOWL, pre: "lowpass=f=1500," }); cloth(Q.pull14, -18, 0.5, { r: 1.1, p: -0.15 }); sharp("fx:coat", Q.pull14, -10, 0.5, { p: -0.15 }); hit("pull14", Q.pull14); mei(Q.pull14 + 0.35, -24, { i: 2, inOnly: true });
paper(Q.palm14, -5); hit("palm14", Q.palm14); [0, 0.07, 0.15].forEach((d, i) => sharp("fx:skin-" + (2 - (i % 2)), Q.letgo14 + d, -15 - i, 0.14, { from: 0.1 + 0.1 * i, r: 0.85, fo: 0.07 })); hit("letgo14", Q.letgo14);
one("fx:bar-drop", Q.drop14, 0, 1.2, { fo: 0.5 }); hit("drop14", Q.drop14); mei(Q.drop14 + 0.3, -19, { i: 1, len: 0.4 });
// ==== 15: two small tears in paper, close; the bar slides, long, wood on iron; the night comes in
wind(S(15), Q.slide15[0], -42, { src: HOWL, pre: "lowpass=f=1500," }); one("fx:tear-1", Q.tear15, -4, 0.24, { p: -0.15, fo: 0.05 }); one("fx:tear-2", Q.tear15 + 0.42, -5, 0.38, { p: 0.15, fo: 0.08 }); hit("tear15", Q.tear15);
{ const [a, b] = Q.slide15, r = Math.min(1.3, Math.max(0.7, 1.68 / (b - a))); one("fx:bar-slide", a, -6, 1.75 / r, { pre: rate(r), fo: 0.1 }); hit("slide15", a); wind(a + 0.3 * (b - a), S(16) + 0.4, -24, { src: HOWL, fi: 0.7, fo: 0.5 }); }
// ==== 16: it unfolds under the beam: a long groan of wood, joints one after the other, fur and cloth; no more stalks. "And now?" in near silence
const fur = (t, db, len = 0.8, o = {}) => { one("fx:felt", t, db, len, { on: true, pre: rate(0.62) + "highpass=f=250,", fi: 0.08, ...o }); cloth(t + 0.05, db - 3, len, { r: 0.6, p: o.p ?? 0 }); };
{ const [a, b] = Q.bend16, w = b - a, z = V0("L17", -0.1); wind(S(16) + 0.2, S(17), -46, { src: HOWL, pre: "lowpass=f=900,", fi: 0.4 }); one("fx:groan", a, -7, 1.8, { on: true, stop: z, fo: 0.3 }); fur(a + 0.1, -14, 1.0); fur(a + 0.55 * w, -15, 0.7, { stop: z }); [0.16, 0.34, 0.5, 0.64, 0.76, 0.87].forEach((u, i) => { joint(i, a + u * w, -9 - (i % 2) * 2, { r: 0.95 - 0.05 * i, p: -0.35 + 0.14 * i }); hit(`joint16.${i + 1}`, a + u * w); }); }
mei(VE("L17", 0.25), -22, { i: 2, len: 0.45 });
// ==== 17: her steps back, her breath; it answers; EVERYTHING stops, only HER breath
wind(S(17), Q.stop17[0], -44, { src: HOWL, pre: "lowpass=f=900,", fo: 0.004 }); { const [a, b] = Q.step17; [a, (a + b) / 2, b].forEach((t, i) => { one("fx:door-pat", t, -13 - i, 0.3, { pre: rate(1.25) + "lowpass=f=2600,", p: 0.2 }); one("fx:felt", t, -23, 0.3, { on: true, p: 0.2 }); }); hit("step17", a); one("floorboards", b, -19, 0.6, { p: 0.2, fo: 0.2 }); }
mei(VE("L18", 0.12), -23, { i: 0, inOnly: true }); fur(VE("L18", 0.35), -23, 0.6, { stop: V0("L19") }); { const [a, b] = Q.stop17; mei(a + 0.22, -14, { i: 2, len: 0.75, p: 0 }); hit("stop17 (a stop)", a); }
// ==== 18: the same paper palm; it comes down: its neck creaks, joints; it stops very close
wind(S(18), Q.lean18[1], -45, { src: HOWL, pre: "lowpass=f=900,", fo: 0.004 }); paper(Q.palm18, -5); hit("palm18", Q.palm18);
{ const [a, b] = Q.lean18, w = b - a; one("fx:neck", a, -10, 0.85, { on: true, p: 0.1 }); one("fx:neck", a + 0.45 * w, -9, 0.95, { on: true, pre: rate(0.82), p: 0.05 }); one("fx:groan", a + 0.1, -18, 1.8, { on: true, pre: rate(0.9), stop: b, fo: 0.1 }); fur(a + 0.2, -19, 1.0); [0.3, 0.62, 0.9].forEach((u, i) => joint(i + 1, a + u * w, -13 + i)); mei(a + 0.35 * w, -23, { i: 1 }); mei(b - 0.35, -20, { i: 0, inOnly: true, p: 0 }); }
// ==== 19: SILENCE before and after her two words (air only)
to("live"); bed(AIR, Q.hush19[0], Q.hush19[1], -57, { pre: "highpass=f=200,lowpass=f=2200,", fi: 0.02, fo: 0.02 }); to("re"); hit("hush19 (a stop)", Q.hush19[0]);
// ==== 20: old wool, a breath; a hand closes on a hand; the palm slips off the paper: the hit of the film is this small sound
wind(Q.hush19[1], S(22), -46, { src: HOWL, pre: "lowpass=f=900,", fi: 0.1 }); { const [a, b] = Q.reach20; one("fx:coat", a, -14, 0.7, { on: true, pre: rate(0.85), p: 0.25 }); one("fx:felt", a + 0.35, -17, 0.7, { on: true, p: 0.2 }); gran(b - 0.35, -21, 0.7, { p: 0.25, stop: Q.close20 }); }
sharp("fx:skin-1", Q.close20, -8, 0.4, { from: 0.1, r: 0.6, fo: 0.2 }); one("fx:pad", Q.close20, -10, 0.3, { pre: rate(0.7) + "lowpass=f=1500," }); cloth(Q.close20 + 0.03, -14, 0.5, { r: 0.75 }); hit("close20", Q.close20); mei(Q.close20 + 0.35, -17, { i: 1, inOnly: true, p: 0 });
one("fx:palm-slip", Q.slip20, 0, 1.2, { fo: 0.4 }); hit("slip20", Q.slip20); mei(Q.slip20 + 0.55, -21, { i: 2, inOnly: true, p: 0 });
// ==== 21: slow creaks of the neck; it coughs Grandma's cough
one("fx:neck", Q.look21[0], -10, 0.85, { on: true, pre: rate(1.05) }); one("fx:neck", Q.turn21[0], -9, 0.6, { on: true, pre: rate(1.25), p: 0.15 }); joint(1, Q.turn21[1], -12, { p: 0.15 }); hit("turn21", Q.turn21[1]); mei(VE("L22", 0.05), -24, { i: 0, inOnly: true });
cough(Q.cough21, -7, "", { p: 0.2 }); hit("cough21", Q.cough21[0]); hit("cough21.2", Q.cough21[1]); one("fx:coat", Q.cough21[0] - 0.05, -22, 0.5, { on: true, p: 0.2 });
// ==== 22: the jaw; THE COUGH out of its mouth, the scariest hit; its one breath, long and wet; cloth and fur let go; a heap of empty clothes, light
one("fx:jaw", Q.open22, -5, 0.8, { fo: 0.3 }); joint(0, Q.open22 + 0.2, -11); hit("open22", Q.open22); wind(S(22), S(23), -44, { src: HOWL, pre: "lowpass=f=900," });
cough(Q.cough22, 3); cough(Q.cough22, -1, rate(0.5) + "lowpass=f=1600,", { fo: 0.2 }); cough(Q.cough22, -7, "aecho=1:0.7:19|37|61:0.5|0.4|0.25,lowpass=f=3000,", { fo: 0.05 }); hit("cough22", Q.cough22[0]); hit("cough22.2", Q.cough22[1]);
one("gurgle-throat", Q.cough22[0] + 0.02, -10, 0.7, { on: true, pre: rate(0.7) + "atrim=start=2.6,asetpts=PTS-STARTPTS,lowpass=f=2500,", fo: 0.3 }); { const a = Q.cough22[1] + 0.3; to("live"); one("sigh-ghost", a, -4, Math.min(1.6, Q.land22 - a + 0.1), { take: 1, on: true, fi: 0.12, pre: rate(0.75) + "highpass=f=180,lowpass=f=5200,", fo: 0.5 }); one("breath-dark", a + 0.05, -12, 1.0, { on: true, fi: 0.08, pre: rate(0.7), fo: 0.4 }); to("re"); }
sharp("fx:coat", Q.fall22, -10, 0.55, { r: 0.8 }); fur(Q.fall22 + 0.06, -14, 0.7); one("cloth-flap", Q.fall22 + 0.12, -14, 0.45, { on: true, fi: 0.05, pre: rate(0.85) + "highpass=f=200," }); hit("fall22", Q.fall22); one("fx:heap", Q.land22, -8, 0.95, { fo: 0.3 }); hit("land22", Q.land22);
// ==== 23: the felt hat rolls on its brim, slower and slower, and stops against a shoe. Only the child is heard to breathe
wind(S(23), S(24), -40, { src: HOWL, pre: "lowpass=f=1800," });
{ const [a, b] = Q.roll23, w = b - a; for (let u = 0, i = 0; u < 0.93; u += 0.085 + 0.09 * u, i++) one("fx:pad", a + u * w, -13 - (i % 2) * 3 - 5 * u, 0.2, { pre: rate(0.62 + 0.05 * (i % 3)) + "lowpass=f=1400,", p: -0.6 + 0.6 * u }); one("fx:felt", a, -17, Math.min(0.8, w), { on: true, p: -0.4 }); one("fx:felt", a + 0.55, -21, Math.min(0.7, w - 0.55), { on: true, p: -0.1 }); one("fx:door-pat", b, -15, 0.2, { pre: rate(1.1) + "lowpass=f=1500," }); hit("roll23 stops", b); }
mei(Q.breath23 + 0.05, -17, { i: 1, len: 0.7 }); mei(VE("L23", 0.1), -16, { i: 2, len: 0.75 });
// ==== 24: three winters: a fire / wind / dead cold air
{ const [a, b, c] = Q.bench24; wind(a, b, -31, { src: [["fire-crackle", 0], ["fire-crackle", 1]], fi: 0.03, fo: 0.03 }); wind(b, c, -33, { src: HOWL, fi: 0.03, fo: 0.03 }); wind(c, S(25), -45, { pre: "highpass=f=700,lowpass=f=4000,", fi: 0.03 }); }
// ==== 25: snow wind, a loose ribbon; something long and thin moves: fur, cloth, one bone
wind(S(25), S(26), -27, { src: HOWL, fi: 0.15, fo: 0.01 }); wind(S(25), S(26), -36, { pre: "highpass=f=900,", fi: 0.3, fo: 0.01 }); for (let t = S(25, 0.3), i = 0; t < S(26) - 1.2; t += 1.45, i++) one("fx:ribbon", t, -19 - (i % 2) * 2, 1.2, { on: true, p: 0.35 });
fur(Q.move25, -13, 1.0); joint(2, Q.move25 + 0.55, -11); hit("move25 bone", Q.move25 + 0.55); one("fx:neck", Q.move25 + 0.8, -18, 0.8, { on: true, pre: rate(0.8), stop: S(26) });
// ==== 26: EXACTLY the palms of picture 1, softer glass, a warm room today, a clock far off; the child breathes in; black
wind(S(26), BLACK, -46, { pre: "lowpass=f=700,", fi: 0.01, fo: 0.004 }); one("fx:palms", Q.palms26, -5, 1.15, { pre: "lowpass=f=5000,", fo: 0.4 }); hit("palms26", Q.palms26); wind(S(26), BLACK, -45, { src: [["clock-tick-real", 1]], pre: "lowpass=f=2200,", fi: 0.02, fo: 0.004, p: -0.5 });
one("fx:creak-glass", Q.palms26 + 0.45, -22, 0.6, { on: true, pre: "lowpass=f=4000," }); breath("fx:child-4", Math.max(VE("L26", 0.12), BLACK - 0.62), -12, 0.28, { fo: 0.05, stop: BLACK }); breath("fx:child-2", BLACK - 0.3, -11, 0.3, { fo: 0.03, stop: BLACK });

// ---- the holes
const HOLES = [["10 EVERYTHING cuts dead", Q.mute10[0], Q.mute10[1]], ["17 everything stops", Q.stop17[0], Q.stop17[1]], ["19 silence", Q.hush19[0], Q.hush19[1]]];
const CUT = [["black", BLACK, DUR]], MUSHOLES = [["10", Q.mute10[0], Q.empty10 - 0.01], HOLES[1], HOLES[2], ["black", BLACK, DUR - TAIL]], REHOLES = [["10", Q.mute10[0], Q.throat11 - 0.2], HOLES[1], HOLES[2], ...CUT], VOHOLES = [["10", Q.mute10[0], Q.mute10[1]]];

// ---- mix, master (the end is laid before the beginning, so that filters and limiter know the loop)
const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const gate = (H, ms = 0.003) => `asetnsamples=64,volume='${(H.length ? H : [["", -9, -8]]).map(([, a, b]) => `(1-min(clip((t-${a.toFixed(3)})/${ms},0,1),clip((${b.toFixed(3)}-t)/${ms},0,1)))`).join("*")}':eval=frame`;
const stem = (b) => { const a = bus.map((v, i) => (v === b ? i : -1)).filter((i) => i >= 0), out = `${TMP}/${b}.wav`; if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + { vo: `,acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,${gate(VOHOLES)}`, live: `,${gate(CUT)}`, mus: `,${gate(MUSHOLES)}`, re: `,highpass=f=32,asoftclip=type=tanh:threshold=0.95,${gate(REHOLES)}`, bed: `,${gate(REHOLES)}`, solo: `,${gate(CUT)}` }[b] + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
const T0 = Date.now(), lap = (n) => process.env.LAP && console.error(n, ((Date.now() - T0) / 1000).toFixed(0), "s", process.uptime().toFixed(0));
writeFileSync(CACHE, JSON.stringify([...lv]));
lap("events+levels");
if (process.env.REUSE !== "1") ["vo", "live", "mus", "re", "bed", "solo"].forEach(stem);
lap("stems");
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// the hum dip: per voiced run, as much as it takes to lie 14.5 dB under the voice (a line without a take counts as -20 dB)
const HUMDIP = (() => { const xs = pcm(`${TMP}/solo.wav`), xv0 = pcm(`${TMP}/vo.wav`), out = [];
  for (const id of ORDER) for (const [a, b] of TJ.lines[id].voiced) { const v = HAVE.includes(id) ? rms(xv0, a, b) : -20; let top = -200; for (let t = a; t < b - 0.01; t += 0.2) top = Math.max(top, rms(xs, t, Math.min(b, t + 0.4))); const d = top - (v - 14.5); if (d > 0 && top > -70) out.push([a, b, d, id]); }
  return out; })();
const humVol = HUMDIP.length ? `volume='${HUMDIP.map(([a, b, d]) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - 0.2).toFixed(3)})/0.15,0,1),clip((${(b + 0.3).toFixed(3)}-t)/0.25,0,1)))`).join("*")}':eval=frame` : "anull";
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, by as much as THIS line needs, and a word that a blow falls on gets its own share (measured, up to five rounds); the crack above and the drum below step back only a third of it.
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 3])), WX = {}, rest = `${TMP}/rest.wav`;
const KEEP = [Q.cough22[0], Q.palms1], kept = (a, b) => KEEP.some((t) => a < t + 0.1 && b > t - 0.02);            // the palms and the cough keep their first 90 ms, although a word is near
const dipAt = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => dipAt(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => dipAt(a, b, d * part, 0.025, 0.025)), ...KEEP.map((t) => `(1+${(part === 1 ? 0.8 : 0.3).toFixed(1)}*min(clip((t-${(t - 0.008).toFixed(3)})/0.004,0,1),clip((${(t + 0.09).toFixed(3)}-t)/0.04,0,1)))`)].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.33)}[${n}5];[${n}3]${duck(0.33)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
let M = {}; for (let r = 0; r < 6; r++) {
  const P = `${TMP}/graph.txt`; writeFileSync(P, `[0:a]asplit=2[v][sc];[2:a][3:a][4:a]amix=inputs=3:normalize=0[m0];[m0][sc]sidechaincompress=threshold=0.03:ratio=1.7:attack=20:release=200:makeup=1[m1];[5:a]asetnsamples=128,${humVol},asplit=2[s][so];[so]${END}[hum];[m1][1:a][s]amix=inputs=3:normalize=0,acompressor=threshold=-10dB:ratio=2:attack=6:release=140:makeup=1,${carve("m")},asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,${END}[out];[ro]${END}[rest]`);
  ff(...["vo", "live", "mus", "re", "bed", "solo"].flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest, "-map", "[hum]", ...O, `${TMP}/hum.wav`);
  const xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp); for (const id of HAVE) M[id] = over(xv, id) - over(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.2 && EXTRA[id] < 18), low = HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b], i) => [`${id}:${i}`, a, b, rms(xv, a, b) - rms(xr, a, b)])).filter(([k, a, b, v]) => !kept(a, b) && v < 2.6 && (WX[k]?.[2] ?? 0) < 14);
  if ((!bad.length && !low.length) || r === 4) break; bad.forEach((id) => { EXTRA[id] = Math.min(18, EXTRA[id] + (6.8 - M[id]) * 1.7); }); low.forEach(([k, a, b, v]) => { WX[k] = [a, b, Math.min(14, (WX[k]?.[2] ?? 0) + 4.2 - v)]; });
}
lap("carve");
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null; const WRAP = 1;
for (let p = 0; p < 7; p++) {
  // a faint night under everything (about -60 dB): a pause that is digitally empty sounds like a dropout (Oiwa); it ends with the black
  ff("-i", pre, "-filter_complex", `anoisesrc=c=pink:r=44100:seed=7:a=0.006:d=${DUR.toFixed(4)},lowpass=f=1100,pan=stereo|c0=c0|c1=c0,${gate([["black", BLACK, DUR + 1]])}[nt];[0:a]asplit=2[a][b];[a]atrim=start=${(DUR - WRAP).toFixed(4)},asetpts=PTS-STARTPTS[t];[t][b]concat=n=2:v=0:a=1,highpass=f=42,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100,atrim=start=${WRAP}:duration=${DUR.toFixed(4)},asetpts=PTS-STARTPTS[mm];[mm][nt]amix=inputs=2:duration=first:normalize=0[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  m = loud(mixPath); if (Math.abs(m.I + 14) < 0.12) break; gain += -14 - m.I;
}

lap("master");
// ---- checks
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB${TEST ? " | TEST VOICES from " + TEST : ""}`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| begun later so that their hit is heard:", late.join(" ") || "none", "| still cut before it:", missed.join(" ") || "none", "|", MISSING.length ? `NO RECORDING (left out): ${MISSING.join(" ")}` : "every line has its take", `| mei23 (L627): ${HASMEI ? "in" : "no wav"}`);
const fm = pcm(mixPath), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), allv = pcm(`${TMP}/vo.wav`), xh = pcm(`${TMP}/hum.wav`);
const rows_ = HAVE.filter((id) => TJ.lines[id].voiced.length);
console.log("line: dB over all the rest (1-4 kHz) / level in the mix / carve:", rows_.map((id) => `${id} ${M[id].toFixed(1)}/${over(fm, id).toFixed(1)}/${EXTRA[id].toFixed(0)}`).join("  ") || "no voices");
console.log("under 6 dB:", rows_.filter((id) => M[id] < 6).join(" ") || "none", "| voices alone, level:", rows_.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" "));
console.log("words less than 2 dB over the rest:", rows_.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
{ const r = rows_.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [id, over(allv, id) - rms(xh, a, b)])).filter(([, d]) => d < 200); console.log("the lullaby under words, smallest dB below the voice:", r.length ? r.sort((a, b) => a[1] - b[1]).slice(0, 3).map(([i, d]) => `${i} ${d.toFixed(1)}`).join("  ") : "no voices", "| dipped under:", HUMDIP.map((h) => `${h[3]} ${h[2].toFixed(0)}`).join(" ") || "none"); }
console.log("per shot, rms/peak | without voices:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB; without voices ${(rms(rf, 0, 3) + gain).toFixed(1)} / ${(rms(rf, 0, DUR) + gain).toFixed(1)}`);
// effects are measured on their own stem, the score's drum blows on the score (a note under a soft cloth sound would hide it)
const HZ = 44100, rs = pcm(`${TMP}/re.wav`, ["-af", "highpass=f=200"], HZ), env = (a, t) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + 132; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / 132); };
const onset = (a, t, w = 0.03) => { let best = 0, at = 0, top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); for (let d = -w; d <= w; d += 0.001) { const g = env(a, t + d) - env(a, t + d - 0.004); if (g > best) { best = g; at = d; } } return [Math.round(at * 1000) + 1, Math.round(dB(top) + gain)]; };
const ho = HITS.map(([n, t]) => [n, t, ...onset(rs, t)]); console.log("hits: name@cue steepest rise ms (level dB):", ho.map(([n, t, d, l]) => `${n}@${t.toFixed(2)} ${d}(${l})`).join("  ")); console.log("hits over 15 ms:", ho.filter((h) => !/stop\)/.test(h[0]) && Math.abs(h[2]) > 15).map((h) => h[0]).join(", ") || "none", "| hits under -40 dB:", ho.filter((h) => !/stop\)/.test(h[0]) && h[3] < -40).map((h) => h[0]).join(", ") || "none");
const ms_ = pcm(`${TMP}/mus.wav`, [], HZ); console.log("score blows, ms from the cue:", [["palms1", Q.palms1], ["prints7", Q.prints7], ["tailor2", Q.tailor2], ["drop14", Q.drop14], ["cough22", Q.cough22[0]]].map(([n, t]) => `${n} ${onset(ms_, t)[0]}`).join("  "));
const downIn = (t, x = rf) => { const ref = Math.max(rms(x, t - 0.12, t), -60); let d = 0; while (d < 0.2 && rms(x, t + d, t + d + 0.006) > ref - 25 && rms(x, t + d, t + d + 0.006) > -58) d += 0.002; return Math.round(d * 1000); };
console.log("stops, ms until everything is down:", [["cut10", Q.cut10], ["stop17", Q.stop17[0]], ["hush19", Q.hush19[0]], ["black", BLACK]].map(([n, t]) => `${n} ${downIn(t)}`).join("  "));
console.log("quiet places, dB in the mix:", [["10 mute", Q.cut10 + 0.05, Q.empty10], ["17 stop, before her breath", Q.stop17[0] + 0.05, Q.stop17[0] + 0.2], ["19 before", Q.hush19[0] + 0.05, V0("L21", -0.05)], ["19 after", VE("L21", 0.1), Q.hush19[1] - 0.05], ["black", BLACK + 0.03, DUR - TAIL - 0.02]].map(([n, a, b]) => `${n} ${rms(fm, a, b).toFixed(0)}`).join("  "));
{ let run = 0, worst = [0, 0]; for (let t = Q.cough22[0]; t < BLACK; t += 0.05) { run = rms(fm, t, t + 0.05) < -48 ? run + 0.05 : 0; if (run > worst[0]) worst = [run, t]; } console.log(`22 to black, longest rest under -48 dB: ${worst[0].toFixed(2)} s (at ${worst[1].toFixed(2)})`); }
console.log("the cough, peak in the mix:", [["7", Q.cough7], ["21", Q.cough21], ["22", Q.cough22]].map(([n, q]) => `${n} ${pk(fm, q[0] - 0.01, q[1] + 0.3).toFixed(1)}`).join("  "));
{ const e4 = pcm(`${TMP}/re.wav`, bp), m4 = pcm(`${TMP}/mus.wav`, bp); console.log("effect over the score, 1-4 kHz dB:", [["cough22", Q.cough22[0], Q.cough22[0] + 0.15], ["cough22.2", Q.cough22[1], Q.cough22[1] + 0.12], ["slip20", Q.slip20, Q.slip20 + 0.6], ["palms1", Q.palms1, Q.palms1 + 0.1], ["palm14", Q.palm14, Q.palm14 + 0.1], ["tear15", Q.tear15, Q.tear15 + 0.2], ["cough21", Q.cough21[0], Q.cough21[0] + 0.15]].map(([n, a, b]) => `${n} ${(rms(e4, a, b) - rms(m4, a, b)).toFixed(0)}`).join("  "));
  console.log("the outbreath of 22 over the score, 1-4 kHz dB:", (rms(pcm(`${TMP}/live.wav`, bp), Q.cough22[1] + 0.45, Q.fall22) - rms(m4, Q.cough22[1] + 0.45, Q.fall22)).toFixed(0)); }
{ const low = []; for (let t = 0; t < BLACK - 0.1; t += 0.01) { let z = 0; for (let i = Math.round(t * SR); i < Math.round((t + 0.01) * SR); i++) z = Math.max(z, Math.abs(fm[i])); if (z < 1e-5) low.push(t); } console.log("digital zero before the black:", low.length ? `${low.length} x 10 ms, first ${low[0].toFixed(2)}` : "none"); }
{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 10) break; } console.log("the ten loudest places (80 ms):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
const f44 = pcm(mixPath, [], HZ, 2), nX = f44.length / 2; let jump = 0; for (let i = nX - 200; i < nX - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i]));
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nX - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 100 ms ${rms(fm, DUR - 0.1, DUR).toFixed(0)}, first 100 ms ${rms(fm, 0, 0.1).toFixed(0)}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));
