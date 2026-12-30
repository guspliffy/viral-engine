// Sound mix for "Okiku": voices + the score and the counting tune (sound/score.py) + real effects, her hair and the scissors -> mix at the board's 1x clock, stereo. (Pattern: ../rozafa/rz-mix.mjs)
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   python3 storyboards/series/legend/okiku/make-timing.py                       # takes -> out/legend-ok/vo + timing.json
//   nice -n 19 python3 storyboards/series/legend/okiku/sound/score.py           # timing.json -> sound/{orch,drum,pluck,tune}.ogg + score.json (its header: the CC0 instruments in out/instruments/)
//   nice -n 19 node storyboards/series/legend/okiku/ok-mix.mjs [out.wav]         # -> /mnt/project-files/videos/folklore-legend/okiku-doll/sound/mix-1x.wav; prints the checks; TABLE=1 prints every sound
// Every position comes from timing.json (shots, framings, cues, words). ROUGH=1 = without the score.
// Recordings: sound/fx (cut by sound/cuts.py, listed there) and the shelf (CC0 recordings; a few generated effects of our own, assets/sfx/ai).
// Buses: vo | wet (the box, the glass) | mus (orch, drum, pluck) | solo (the counting tune) | hair (HER) | re (effects) | bed (air, flame, wind, snow) | loop. HOLES cut within 8 ms.
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured.
// REUSE=1 keeps the stems of the last run, LAP=1 prints the times, TABLE=1 prints every sound, VO=<dir> reads other takes (tests).
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), ROUGH = process.env.ROUGH === "1", SC = ROUGH ? null : J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (SC && (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6)) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/okiku-doll/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-ok/mix", VO = TEST ?? "out/legend-ok/vo"; mkdirSync(TMP, { recursive: true });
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

// ---- voices: all close, full, equally loud. X (the little sister's voice): in L25 from inside the box, in the last line from behind glass; the dry voice leads by far. No pitch on any voice
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2800:t=o:w=1.4:g=1.5,";
const lufs = (file, pre) => { const k = `I|${stamp(file)}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
const voice = (p, t, pre, I) => add(p, t, `${pre}volume=${(I - lufs(p, pre)).toFixed(2)}dB,alimiter=limit=0.9:level=false`, 0);
const DULL = Object.fromEntries(spawnSync("python3", ["qa/voicebright.py", ...HAVE.map(TAKE)], { encoding: "utf8" }).stdout.split("\n").filter((l) => /MUFFLED/.test(l)).map((l) => [l.match(/([^/]+)\.wav/)[1], parseFloat(l.match(/([\d.]+) %/)[1]) < 0.3 ? 4 : 3]));
// the two X lines are the only ones spoken by X: the first (by time) is in the box, the last behind the glass
const XS = HAVE.filter((i) => LINE[i].spk === "X"), BOX = XS[0], GLASS = XS.length > 1 ? XS.at(-1) : null;
const CH = Object.fromEntries(HAVE.map((id) => [id, `highpass=f=75,${FULL}${DULL[id] ? `treble=g=${DULL[id]}:f=3000:t=s:w=0.7,` : ""}${id === BOX ? "lowpass=f=7500,treble=g=-2:f=4500:t=s:w=0.7," : ""}`])), FRONT = Object.fromEntries(HAVE.map((id) => {
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", TAKE(id), "-af", CH[id] + "highpass=f=1000,lowpass=f=4000", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], { maxBuffer: 1 << 26 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let e = 0, n = 0;
  for (const [u, v] of TJ.lines[id].voiced) for (let i = Math.max(0, Math.round((u - LINE[id].at) * 16000)); i < Math.min(x.length, (v - LINE[id].at) * 16000); i++) { e += x[i] * x[i]; n++; }
  return [id, 10 * Math.log10(e / Math.max(1, n) + 1e-12) - lufs(TAKE(id), CH[id])]; }));
const MID = HAVE.reduce((a, id) => a + FRONT[id], 0) / Math.max(1, HAVE.length), EVEN = Object.fromEntries(HAVE.map((id) => [id, Math.max(-0.8, Math.min(0.8, 0.35 * (MID - FRONT[id])))]));
for (const id of HAVE) voice(TAKE(id), LINE[id].at, `${CH[id]}afade=t=out:st=${(dur(TAKE(id)) - 0.025).toFixed(3)}:d=0.025,`, -19 + EVEN[id] - (LINE[id].end - LINE[id].at < 0.6 ? 1.6 : 0));
// ---- the two rooms round X: a small wooden box (dense, 60 ms) and a light glass room (bright, quarter second); wet set under the dry voice
const irs = (name, sec, lo, hi, decay, first) => { const p = `${TMP}/${name}.wav`; ff("-f", "lavfi", "-i", `anoisesrc=c=white:r=44100:seed=11:a=0.5:d=${sec}`, "-af", `highpass=f=${lo},lowpass=f=${hi},volume='if(lt(t,${first}),0,exp(-${decay}*t))':eval=frame`, "-ac", "1", p); return p; };
const WET = [[BOX, irs("box", 0.09, 280, 2400, 45, 0.003), 14], [GLASS, irs("glass", 0.3, 1200, 7500, 14, 0.008), 21]];
BUS = "wet"; for (const [id, IR, under_] of WET) if (id) { const w = `${TMP}/wet-${id}.wav`; ff("-i", TAKE(id), "-i", IR, "-filter_complex", `[0:a]aformat=channel_layouts=mono,aresample=44100,${CH[id]}apad=pad_dur=0.4[d];[d][1:a]afir=dry=1:wet=1:gtype=gn[o]`, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", w); add(w, LINE[id].at, `volume=${(-19 + EVEN[id] - under_ - lufs(w, "")).toFixed(2)}dB`, 0); }
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip, rel = 0.2) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + rel + 0.02).toFixed(3)}-t)/${rel},0,1))`; }).join("+")}))`;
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

// ==== tools of this film
const rows2 = [];
const on = (id, t, db, len, o = {}) => one(id, t, db, len, { on: true, fi: o.fi ?? 0.008, fo: o.fo ?? Math.min(0.15, len / 3), pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, take: o.take ?? 0, stop: o.stop ?? 0 });   // t = where the slice begins
const at = (id, t, db, len, o = {}) => one(id, t, db, len, { fo: o.fo ?? 0.2, fi: o.fi ?? 0, pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, take: o.take ?? 0, stop: o.stop ?? 0 });   // t = its loudest rise
const bus_ = (b, f_) => { const k = BUS; to(b); f_(); to(k); };
const HER = (n, t, db, len, o = {}) => bus_("hair", () => on(`fx:${n}`, t, db, len ?? FI[n].sec, { p: -0.3, ...o }));        // her hair: always from the left
const GRIND = (n, t, db, len, o = {}) => bus_("hair", () => on(`fx:grind${n}`, t, db, len, { p: -0.2, fi: 0.05, fo: 0.15, ...o }));
const SNIP = (t, db = -5, p = 0.05) => { on("fx:slide", t - 0.03 - FI.slide.sec, -19, FI.slide.sec, { p, fi: 0.02, fo: 0.015 }); at("fx:snip", t, db, FI.snip.sec, { p, fo: 0.02 }); };   // always exactly the same cut
const SK = 0.12;                                                        // the way into shot 1's scrape lies in the first .12 s of the file
const gateAt = [];
const air = (a, b, db, o = {}) => bus_("bed", () => bed(o.src ?? [["winter-wind", 0]], a, b, db, { pre: "highpass=f=120,lowpass=f=2500,", fi: 0.02, fo: 0.02, ...o }));
const flame = (a, b, db) => bus_("bed", () => bed([["iz-flame", 0], ["iz-flame", 1]], a, b, db, { pre: "highpass=f=250,lowpass=f=5000,", fi: 0.02, fo: 0.05, p: 0.4 }));
const sec = (n) => S(n), has = (k) => Q[k] !== undefined;

// ==== 1: second 0.00 LOUD: steel scraped over wood; her hair tugs.  2: paper lamp flame, cloth
{ const G = FX("scrape"), v = -6 - level(G, "", SK, 1.4).peak;
  add(G, 0, `atrim=start=${SK}:duration=1.5,asetpts=PTS-STARTPTS,afade=t=out:st=0.6:d=0.65,volume=${v.toFixed(2)}dB,volume='1-0.6*clip((t-0.4)/0.25,0,1)':eval=frame`, 0.1);
  bus_("loop", () => add(G, DUR - SK, `atrim=start=0:duration=${SK},asetpts=PTS-STARTPTS,afade=t=in:d=${SK}:curve=qsin,volume=${v.toFixed(2)}dB`, 0.1)); }
at("fx:whip", 0.012, -13, 0.6, { p: 0.1 });
HER("hair-2", Q.tug1, -11, 0.8); on("leather-rub", Q.tug1 + 0.05, -20, 0.5, { pre: "highpass=f=200,", p: -0.3 });
flame(0, S(5), -48); air(0, S(7), -54);
on("vl-sheet-slide", S(2, 0.1), -19, 0.8, { take: 1, p: 0.25, fi: 0.1 }); on("bb-cloth", S(2, 0.9), -22, 0.6, { p: 0.2, fi: 0.1 });
// ==== 3: Mama's steps outside on wood, four, from right to left; at door3 her hair slides the paper door shut; a soft wooden tap
{ const a = S(3, 0.12), z = Q.door3[0] - 0.12; [0, 1, 2, 3].forEach((i) => at("step-wood", a + (z - a) * i / 3.4, -15 + i * 0.3, 0.45, { take: i, pre: "lowpass=f=1800,", p: 0.8 - 0.4 * i }));
  HER("hair-3", Q.door3[0], -10, Q.door3[1] - Q.door3[0] + 0.15, { fo: 0.15 }); on("hs-shoji-slide", Q.door3[0] + 0.05, -17, Q.door3[1] - Q.door3[0] - 0.05, { p: -0.5, fi: 0.05 }); at("taps-wood", Q.door3[1], -11, 0.3, { pre: rate(0.8) + "lowpass=f=3000,", p: -0.4 }); hit("door3 hair", Q.door3[0], "slow"); hit("door3 tap", Q.door3[1]); }
// ==== 4: snip4, the lock falls and curls: a sleepy slither; a child's small sigh; on the red sandals a candle flame (the low pluck is the score's)
SNIP(Q.snip4); hit("snip4", Q.snip4);
HER("slither-3", Q.lock4 + 0.03, -12, FI["slither-3"].sec, { r: 0.8 }); HER("hair-1", Q.lock4 + 0.45, -21, 0.55, { r: 0.8 });
on("fx:sigh", F(4, "B", 0.2), -17, 1.1, { p: -0.1, fi: 0.03 });
flame(F(4, "C"), E(4), -36); on("match-candle", F(4, "C", 0.05), -27, 0.6, { pre: "lowpass=f=3500,", p: 0.3, fi: 0.1 });
// ==== 5: snow against the window; snip5; in the second half her hair, very close
bus_("bed", () => bed([["sand-hiss", 0], ["sand-hiss", 1]], S(5), E(5), -47, { pre: "highpass=f=2500,lowpass=f=8000,", fi: 0.2, fo: 0.2, p: -0.45 }));
SNIP(Q.snip5); hit("snip5", Q.snip5);
HER("slither-1", Q.snip5 + 0.2, -17, 0.34); { const a = S(5) + 0.55 * (E(5) - S(5)); HER("hair-5", a, -8, E(5) - a + 0.1, { fi: 0.35, fo: 0.4, p: -0.45 }); }
// ==== 6: two tiny porcelain pats on skin; after the second a cold breath
Q.pat6.forEach((t, i) => { at("spoon-cup", t, -17, 0.18, { pre: rate(1.1) + "lowpass=f=5000,", fo: 0.12 }); at("hand-pat", t, -10, 0.25, { take: 1 }); hit(`pat6.${i + 1}`, t); });
on("yo-breath", Q.pat6[1] + 0.12, -20, Math.min(1.4, E(6) - Q.pat6[1]), { pre: "highpass=f=250,", fi: 0.15, fo: 0.4, p: -0.1 });
// ==== 7: three nights: night air, snip, her locks crawl home (longer each time); after snips 1 and 2 one short winter morning (bird + kettle), cut hard back to night
Q.snip7.forEach((t, i) => { SNIP(t); hit(`snip7.${i + 1}`, t); HER(`slither-${i + 1}`, t + 0.14, -13 + i, 0, { len: 0 }); HER(`hair-${i + 1}`, t + 0.32 + 0.1 * i, -18 + 1.5 * i, [0.3, 0.55, 0.85][i], { p: -0.45, fi: 0.05 }); });
{ const day = Q.snip7.slice(0, 2).map((t) => [t + 0.62, t + 0.98]); let a = S(7); for (const [u, v] of day) { air(a, u, -44, { fi: 0.01, fo: 0.01 }); on("birds-bush", u, -17, v - u, { take: 0, p: 0.5, fi: 0.004, fo: 0.006, pre: "highpass=f=1500,atrim=start=1.1,asetpts=PTS-STARTPTS," }); on("cl-kettle", u, -23, v - u, { p: -0.3, fi: 0.004, fo: 0.006 }); a = v; } air(a, E(7), -44, { fi: 0.01 }); }
// ==== 8: morning: the kettle on the iron stove, one bird; at grab8 both STOP and a hand closes on cloth.  9: point9 (the pluck is the score's), then nothing
bus_("bed", () => bed([["cl-kettle", 0]], S(8), Q.grab8, -34, { pre: "highpass=f=150,", fi: 0.02, fo: 0.008, p: -0.4 }));
on("birds-bush", S(8, 0.15), -22, Math.min(0.6, Q.grab8 - S(8) - 0.2), { pre: "highpass=f=1500,", p: 0.55, stop: Q.grab8 });
at("vl-cloth-throw", Q.grab8, -8, 0.3, { pre: "highpass=f=150,", p: -0.1 }); at("hand-pat", Q.grab8, -12, 0.25, { take: 2, pre: rate(0.75) }); hit("grab8", Q.grab8);
on("vl-sheet-slide", Q.grab8 + 0.35, -21, 0.8, { take: 2, fi: 0.1, p: 0.1 });
on("fog-air", S(9), -40, E(9) - S(9), { fi: 0.3, fo: 0.2 });
// ==== 10: iron lifted off straw, steel against cloth, one tiny slither.  (the high harmonic is the score's)
at("metal-clank", Q.pick10, -13, 0.4, { pre: rate(0.8) + "highpass=f=300,", p: 0.2 }); on("dry-rustle", Q.pick10 - 0.1, -20, 0.55, { pre: "highpass=f=500,", p: 0.15, fi: 0.04 }); hit("pick10", Q.pick10, "slow");
at("knife-draw", Q.band10, -18, 0.5, { pre: "lowpass=f=6000,", p: 0.15 }); on("bb-cloth", Q.band10, -18, 0.6, { take: 1, fi: 0.04, p: 0.15 }); hit("band10", Q.band10, "slow");
HER("slither-1", Q.twitch10, -13, 0.34, { r: 1.1 }); hit("twitch10", Q.twitch10, "slow"); air(S(10), S(11), -50);
// ==== 11: night: a lock of hair rubbed between her fingers, she sniffs twice; at stop11 the breath stops and everything with it
air(S(11), Q.stop11, -46, { fo: 0.008 }); HER("hair-4", S(11, 0.15), -19, Math.min(1.6, Q.stop11 - S(11) - 0.2), { r: 1.15, p: -0.15, fi: 0.2, pre: "highpass=f=700," });
{ const a = Math.max(S(11, 0.5), Q.stop11 - 1.35); [a, a + 0.55].forEach((t, i) => at("sniff-real", t + 0.08, -15 + i, 0.4, { take: i, pre: rate(1.15) + "highpass=f=300,", stop: Q.stop11, fo: 0.08 })); hit("stop11", Q.stop11, "stop"); }
// ==== 12: NO MUSIC: one hair wound, a thin wire creak rises to pull12; a tiny SNAP, 60 ms later the SAME snap; her sharp breath in
air(S(12), S(13), -52);
on("fx:wire", Q.wind12[0], -17, Q.pull12 - Q.wind12[0] - 0.004, { p: -0.1, fi: 0.1, fo: 0.006, pre: `atrim=start=${Math.max(0, FI.wire.sec - (Q.pull12 - Q.wind12[0])).toFixed(3)},asetpts=PTS-STARTPTS,` });
[0, 0.06].forEach((d) => at("fx:snap", Q.pull12 + d, -5, FI.snap.sec, { fo: 0.01, p: d ? 0.25 : -0.15 })); hit("pull12", Q.pull12);
on("fx:breath-3", Q.pull12 + 0.3, -11, 0.55, { r: 1.2, pre: "highpass=f=300,", fi: 0.01 });
// ==== 13: her back and heels slide to the wall over straw (the low drum is the score's)
{ const [a, z] = Q.slide13; on("broom-sweep", a, -9, z - a + 0.25, { r: 0.85, fi: 0.02, p: 0.2 }); on("bag-drag", a, -13, z - a + 0.2, { take: 1, r: 0.85, p: 0.2 }); [a, (a + z) / 2, z].forEach((t, i) => at("thump-wood", t, -13 + i, 0.3, { take: i % 2, pre: "lowpass=f=1500,", p: 0.3 })); hit("slide13", a, "slow"); air(S(13), S(14), -48); }
// ==== 14: the head turns, four porcelain clicks, each lower; the jaw drops (HIT ONE); hair pours out, tiny teeth; then it creeps over the floor
Q.turn14.forEach((t, i) => { bus_("hair", () => at("mp-tile-tap", t, -8, 0.16, { pre: rate(1 - 0.11 * i), fo: 0.08 })); GRIND(1, t, -20, 0.16, { r: 1 - 0.1 * i, fi: 0.01, fo: 0.05 }); hit(`turn14.${i + 1}`, t, "hair"); });
at("fx:jaw", Q.jaw14, -1, 1.3, { fo: 0.3 }); hit("jaw14", Q.jaw14);
HER("hair-5", Q.jaw14 + 0.12, -9, 2.3, { r: 0.85, fi: 0.1, fo: 0.6 }); bus_("hair", () => on("cloth-wring", Q.jaw14 + 0.2, -17, 1.6, { pre: rate(0.8), fi: 0.1, fo: 0.5, p: -0.25 }));
on("pearls-rattle", Q.jaw14 + 0.3, -18, 0.8, { pre: rate(1.3) + "highpass=f=1500,", p: 0.1, fo: 0.3 });
HER("hair-long", Q.floor14[0], -12, S(15) - Q.floor14[0] + 0.3, { fi: 1.2, fo: 0.3, p: "-0.7+0.6*clip((t-" + Q.floor14[0].toFixed(2) + ")/3,0,1)" }); HER("slither-2", Q.floor14[1], -16, 0.46);
air(S(14), S(17), -52);
// ==== 15: her hands: a small rustle.  16: NO MUSIC: porcelain grinds once, a breath, nothing else
on("bb-cloth", S(15, 0.12), -23, 0.6, { take: 3, p: 0.2, fi: 0.05 });
GRIND(2, Q.eye16, -13, 0.9, { r: 0.85 }); hit("eye16", Q.eye16, "slow");
on("fx:breath-4", Math.min(Q.eye16 + 0.95, V0("L16") - 0.05) - 0.35, -20, 0.6, { r: 0.85, pre: "highpass=f=250,", p: -0.25, stop: V0("L16") + 0.15 });
// ==== 17: HIT TWO: a hundred ropes shoot up: whip, hair, a tight strangling creak.  17 B: a deep wave of hair, breathing
{ const t = Q.shoot17; at("fx:whip", t, -3, 0.9, { p: -0.3 }); at("fx:whip", t + 0.09, -8, 0.9, { r: 0.8, p: 0.4 }); at("fx:whip", t + 0.19, -10, 0.8, { r: 1.25, p: -0.6 });
  HER("slither-3", t - 0.004, -4, 0.62, { r: 1.3, fi: 0.004 }); HER("hair-3", t + 0.1, -7, 1.1, { r: 1.2, p: 0.35 }); HER("hair-2", t + 0.25, -9, 0.8, { r: 1.4, p: -0.6 });
  HER("strangle", t + 0.15, -8, 1.8, { fi: 0.05, fo: 0.3, p: 0.1 }); HER("strangle", Q.close17, -9, 1.5, { r: 0.8, fo: 0.4, p: -0.1 }); hit("shoot17", t); }
{ const a = F(17, "B"), z = E(17); HER("hair-long", a, -12, z - a + 0.3, { r: 0.65, fi: 0.5, fo: 0.4, pre: `volume='0.55+0.45*sin(2*PI*t/1.9)':eval=frame,` }); air(S(17), S(21), -52); }
// ==== 18: five real heels drumming on straw over wood; the hair holds
Q.heels18.forEach((t, i) => { at("thump-wood", t, -4 - (i % 2) * 2, 0.3, { take: i % 2, p: 0.15 - 0.1 * (i % 3) }); at("taps-wood", t, -13, 0.2, { pre: rate(0.7), p: 0.1 }); on("dry-rustle", t, -21, 0.14, { pre: "highpass=f=900,", p: 0.2 }); hit(`heels18.${i + 1}`, t); });
HER("strangle", F(18, "B"), -15, 1.6, { r: 0.9, fo: 0.4 });
// ==== 19: the paper door torn open (a big slide and a slam); bare knees on wood; steel out of cloth
{ const t = Q.door19; on("hs-shoji-slide", t - 0.28, -9, 0.3, { r: 1.5, p: 0.5, fi: 0.02 }); at("door-slam-real", t, -3, 1.0, { p: 0.5, fo: 0.4 }); at("paper-rip", t + 0.02, -11, 0.5, { pre: rate(1.3), p: 0.45 }); hit("door19", t); }
[0, 0.07].forEach((d, i) => { at("thump-wood", Q.knees19 + d, -6 - 2 * i, 0.3, { take: 1, pre: rate(0.75), p: 0.25 - 0.3 * i }); at("hand-pat", Q.knees19 + d, -13, 0.2, { take: i, pre: rate(0.7), p: 0.25 }); }); hit("knees19", Q.knees19);
at("knife-draw", Q.steel19, -10, 0.55, { take: 1, p: 0.2 }); on("bb-cloth", Q.steel19 - 0.1, -17, 0.4, { take: 2, p: 0.2, fi: 0.03 }); hit("steel19", Q.steel19, "slow");
// ==== 20: the big blades open slowly: one long steel ring
on("knife-sharpen", Q.blades20, -12, Math.min(1.5, Q.cut21 - Q.blades20), { r: 0.7, p: 0.15, fi: 0.05, stop: Q.cut21 - 0.02 }); on("singing-bowl", Q.blades20 + 0.1, -22, Q.cut21 - Q.blades20 - 0.15, { pre: rate(2.6) + "highpass=f=1800,", fi: 0.5, fo: 0.05, stop: Q.cut21 - 0.04 }); hit("blades20", Q.blades20, "slow");
HER("strangle", S(20, 0.05), -17, 1.7, { r: 1.15, stop: Q.cut21 });
// ==== 21: THE BIG SNIP: the same cut, enormous (+ the low drum and bowed iron of the score, + rope tearing), then nothing.  B: hair falls softly on straw.  C: porcelain and cloth on the mat
{ const t = Q.cut21, z = Q.silence[0]; SNIP(t, -0.5); at("thump-wood", t, -5, 0.2, { pre: rate(0.55) + "lowpass=f=600,", fo: 0.05, stop: z }); at("cloth-tear", t, -6, 0.3, { pre: rate(0.75), fo: 0.05, stop: z, p: -0.2 }); HER("slither-3", t, -6, z - t, { r: 1.2, fi: 0.004, fo: 0.01 }); hit("cut21", t); }
air(Q.silence[1], S(22), -52, { fi: 0.2 });
HER("hair-4", F(21, "B", 0.05), -19, 1.1, { r: 0.85, p: 0.1, fi: 0.15, fo: 0.5 }); on("dry-rustle", F(21, "B", 0.25), -27, 0.8, { pre: "highpass=f=1200,", fi: 0.2, fo: 0.3 });
{ const t = Q.limp21; at("vl-cloth-throw", t, -13, 0.3, { pre: rate(0.75), p: -0.2 }); at("spoon-cup", t + 0.03, -15, 0.3, { pre: rate(0.7) + "lowpass=f=4000,", p: -0.2 }); hit("limp21", t); on("bowl-scrape", t + 0.2, -19, 0.8, { pre: "lowpass=f=4000,", p: -0.35, fi: 0.05, fo: 0.3 }); }
// ==== 22: the two pats again, on warm skin, no ceramic (the tune and the warm strings are the score's)
Q.pat22.forEach((t, i) => { at("hand-pat", t, -11, 0.25, { take: 1 }); hit(`pat22.${i + 1}`, t); }); on("vl-sheet-slide", S(22, 0.2), -25, 0.9, { take: 3, fi: 0.2 });
// ==== 23: INSIDE THE PORCELAIN HEAD: outside dull and far (Mama rocks, cries softly), close our own breath against porcelain, two porcelain hands rise, then turn
const FAR = "lowpass=f=650,lowpass=f=900,";
on("sob-woman", S(23, 0.2), -24, E(23) - S(23) - 0.4, { pre: FAR, p: 0.35, fi: 0.5, fo: 0.3 });
for (let t = S(23, 0.4), i = 0; t < E(23) - 0.8; t += 1.25, i++) on("vl-sheet-slide", t, -23, 0.9, { take: i % 4, pre: FAR, p: i % 2 ? 0.45 : 0.15, fi: 0.25, fo: 0.3 });
air(S(23), E(23), -45, { pre: "lowpass=f=350,", fi: 0.05 });
Q.breath23.forEach((t, i) => { on(`fx:breath-${[3, 4, 3, 4][i % 4]}`, t, -10, i % 2 ? 0.71 : 0.7, { r: 0.92 + 0.03 * (i % 2), pre: "highpass=f=200,aecho=0.8:0.7:5|9:0.45|0.3,equalizer=f=1100:t=q:w=3:g=6,", fi: 0.04, fo: 0.2 }); hit(`breath23.${i + 1}`, t, "slow"); });
Q.hands23.forEach((t, k) => { [0, 0.16, 0.37].forEach((d, i) => at(i === 1 ? "tk-tik" : "mp-tile-tap", t + d, -13 - i, 0.14, { take: i + k, pre: rate(k ? 0.85 : 1.05), p: i === 2 ? 0.45 : -0.45, fo: 0.07 })); on(`fx:grind${k ? 3 : 1}`, t + 0.04, -20, 0.8, { r: k ? 0.8 : 1, fi: 0.1, fo: 0.25 }); hit(`hands23.${k + 1}`, t); });
// ==== 24: hard cut into snow: quick steps of two people, wind in cedars, the box creaks, her hair brushes on it
const WIND = [["wind-leaves", 0], ["wind-howl", 1]], snow = (t, db, i, p, o = {}) => at(`fx:snow-${1 + (i % 6)}`, t, db, 0.45, { p, fo: 0.12, ...o });
air(S(24), Q.stop27, -30, { src: WIND, pre: "highpass=f=150,lowpass=f=4500,", fi: 0.008, fo: 0.02 });
Q.steps24.forEach((t, i) => { snow(t, -7 - (i % 2), i, -0.1); snow(t + 0.14, -15, i + 3, 0.3, { r: 1.2 }); hit(`steps24.${i + 1}`, t, "slow"); });
[0.35, 1.45, 2.55].forEach((d, i) => { on("kr-basket-creak", S(24, d), -16, 0.45, { take: i, p: -0.25, fi: 0.02 }); HER("hair-1", S(24, d + 0.3), -21, 0.55, { p: -0.35 }); });
// ==== 25: three small desperate knocks from INSIDE the wooden box (muffled, porcelain on wood); the lid creaks up a finger
Q.knock25.forEach((t, i) => { at("bus-wood", t, -4 + 0.5 * i, 0.3, { take: i % 2, pre: rate(1.3) + "lowpass=f=1400,", fo: 0.1 }); at("mp-tile-tap", t, -12, 0.12, { pre: rate(0.75) + "lowpass=f=2200,", fo: 0.06 }); hit(`knock25.${i + 1}`, t); });
on("ax-creak", Q.lid25, -10, 0.74, { take: 1, pre: rate(0.85), fi: 0.02, fo: 0.2 }); on("kr-basket-creak", Q.lid25 + 0.1, -17, 0.6, { take: 2 }); hit("lid25", Q.lid25, "slow");
// ==== 26: steps slower, the girl swings on Mama's hand; wind.  27: stop27 the steps stop and THE WIND STOPS; the box is put into the snow
{ let i = 0; for (let t = S(26, 0.15); t < Q.stop27 - 0.2; t += 0.6, i++) { snow(t, -10 - (i % 2), i + 2, -0.15); snow(t + 0.27, -18, i, 0.25, { r: 1.25 }); } HER("hair-1", S(26, 0.7), -23, 0.55); on("bb-cloth", Q.swing26, -24, 0.7, { take: 1, p: 0.2, fi: 0.1 }); hit("stop27", Q.stop27, "stop"); }
air(Q.stop27, S(30), -54, { src: [["fog-air", 0], ["fog-air", 1]], pre: "highpass=f=200,lowpass=f=1800,", fi: 0.01, fo: 0.01 });
at("thump-wood", Q.box27, -10, 0.3, { take: 0, pre: "lowpass=f=900,", p: -0.1 }); at("fx:snow-2", Q.box27 + 0.02, -9, 0.6, { r: 0.8, p: -0.1 }); hit("box27", Q.box27);
// ==== 28: nothing; after "Three." absolute quiet, then one very low bow (score); the lid rattles faintly
Q.tremble28.forEach((t) => { [0, 0.07, 0.15, 0.21, 0.3].forEach((d, i) => { if (t + d < VE("L29") - 0.45 || t > VE("L29")) at("tk-tik", t + d, -21 + (i % 2) * 2, 0.1, { take: i, pre: rate(0.55) + "lowpass=f=1800,", p: -0.3, fo: 0.05 }); }); hit("tremble28", t, "slow"); });
// ==== 29: (solo cello, score) a small hand on skin; the lid pressed shut, the muffled child inside cut off; steps faster and faster
on("bb-cloth", S(29, 0.3), -27, 0.7, { take: 3, fi: 0.2 }); at("hand-pat", Q.cheek29, -15, 0.25, { take: 0 }); hit("cheek29", Q.cheek29);
[0.55, 0.38, 0.2].forEach((d, i) => at("bus-wood", Q.lid29 - d, -13 - i, 0.25, { take: i % 2, pre: rate(1.35) + "lowpass=f=900,", fo: 0.05, stop: Q.lid29 - 0.01 }));
at("chest-lid", Q.lid29, -5, 0.6, { pre: rate(1.15), fo: 0.3, p: -0.1 }); hit("lid29", Q.lid29);
Q.steps29.forEach((t, i) => { if (Math.abs(t - Q.lid29) > 0.08 || i) snow(t, -8 - 0.3 * i, i + 1, -0.1 + 0.08 * i); hit(`steps29.${i + 1}`, t, "slow"); });
// ==== 30: one deep bronze temple bell, a little snow light outside, steps on a wooden floor, her hair, long and near, from left to right
at("fx:bell", Q.bell30, -5, FI.bell.sec, { fo: 2.0, p: -0.15 }); hit("bell30", Q.bell30);
air(S(30), DUR, -54, { src: [["fog-air", 1], ["fog-air", 0]], pre: "highpass=f=200,lowpass=f=2200,", fi: 0.1, fo: 0.01 });
[0.55, 1.15, 1.7].forEach((d, i) => at("step-wood", S(30, d), -14 - i, 0.45, { take: 4 + i, p: 0.6 - 0.25 * i }));
{ const [a, z] = Q.slide30, p = `-0.85+1.6*clip((t-${a.toFixed(2)})/${(z - a).toFixed(2)},0,1)`; HER("hair-long", a, -8, z - a + 0.2, { fi: 0.25, fo: 0.3, p, r: 0.9 }); HER("hair-4", a + 0.5, -15, 1.6, { p, r: 1.1, fi: 0.3, fo: 0.5 }); hit("slide30", a, "slow"); }
// ==== 31: (the tune, score) breath on glass, the last slide over wood ringing out under the last picture
on("yo-breath", Q.mouth31 - 0.45, -21, 1.0, { pre: "highpass=f=350,aecho=0.8:0.6:13|23:0.3|0.2,", fi: 0.2, fo: 0.35 }); hit("mouth31", Q.mouth31, "slow"); at("mp-tile-tap", Q.mouth31, -20, 0.12, { pre: rate(0.7), p: -0.1 });
{ const a = Q.stop31 - 1.2; HER("hair-4", a, -7, DUR - SK - a + 0.06, { r: 0.85, fi: 0.08, fo: 0.3, p: -0.2 }); bus_("hair", () => on("chair-drag", a + 0.1, -23, DUR - SK - a - 0.1, { pre: rate(0.8) + "highpass=f=300,lowpass=f=4000,", fi: 0.15, fo: 0.3, p: -0.2 })); hit("last slide", a, "slow"); }

// ---- the score
if (SC) { BUS = "mus"; for (const [k, dip] of [["orch", 4], ["drum", 2], ["pluck", 2]]) add(`${D}sound/${k}.ogg`, 0, `volume='${(1 / SC.scale[k]).toFixed(4)}*${under(dip)}':eval=frame`, "st");
  BUS = "solo"; add(`${D}sound/tune.ogg`, 0, `volume=${(1 / SC.scale.tune).toFixed(4)}`, "st"); }
BUS = "re";
// ---- the holes: everything but the faint room air
const HOLES = [["11 the breath stops", Q.stop11, S(12)], ["21 after the cut", Q.silence[0], Q.silence[1]], ["28 after Three", VE("L29") + 0.03, VE("L29") + 0.53]].filter(([, a, b]) => b - a > 0.1);

const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const gate = (H, ms = 0.008) => `asetnsamples=64,volume='${H.map(([, a, b]) => `(1-min(clip((t-${a.toFixed(3)})/${ms},0,1),clip((${b.toFixed(3)}-t)/${ms},0,1)))`).join("*")}':eval=frame`;
const stem = (b) => { const a = bus.map((v, i) => (v === b ? i : -1)).filter((i) => i >= 0), out = `${TMP}/${b}.wav`; if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + { vo: ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2", wet: "", mus: `,${gate(HOLES)}`, solo: `,${gate(HOLES)}`, hair: `,highpass=f=60,asoftclip=type=tanh:threshold=0.95,${gate(HOLES)}`, re: `,highpass=f=32,asoftclip=type=tanh:threshold=0.9,${gate(HOLES)}`, bed: `,${gate(HOLES.filter((h) => !h[0].startsWith("28")))}`, loop: ""}[b] + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
const STEMS = ["vo", "mus", "solo", "hair", "re", "bed", "wet", "loop"], T0 = Date.now(), lap = (n) => process.env.LAP && console.error(n, ((Date.now() - T0) / 1000).toFixed(0), "s", process.uptime().toFixed(0));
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
  for (const id of ORDER) for (const [a, b] of TJ.lines[id].voiced) { const v = HAVE.includes(id) ? rms(xv0, a, b) : -20; let top = -200; for (let t = a; t < b - 0.01; t += 0.2) top = Math.max(top, rms(xs, t, Math.min(b, t + 0.4))); const d = top - (v - 12); if (d > 0 && top > -70) out.push([a, b, d, id]); }
  return out; })();
const humVol = HUMDIP.length ? `volume='${HUMDIP.map(([a, b, d]) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - 0.2).toFixed(3)})/0.15,0,1),clip((${(b + 0.3).toFixed(3)}-t)/0.25,0,1)))`).join("*")}':eval=frame` : "anull";
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, by as much as THIS line needs, and a word that a blow falls on gets its own share (measured, up to five rounds); the crack above and the drum below step back only a third of it.
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 3])), WX = {}, rest = `${TMP}/rest.wav`;
const KEEP = [Q.jaw14, Q.shoot17, Q.door19], kept = (a, b) => KEEP.some((t) => a < t + 0.1 && b > t - 0.02);            // a word that such a blow falls on may lie less than 2.6 dB over it
const dipAt = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => dipAt(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => dipAt(a, b, d * part, 0.025, 0.025))].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.33)}[${n}5];[${n}3]${duck(0.33)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
let M = {}; for (let r = 0; r < 7; r++) {
  const P = `${TMP}/graph.txt`; writeFileSync(P, `[0:a]asplit=2[v][sc];[1:a][sc]sidechaincompress=threshold=0.03:ratio=1.7:attack=20:release=200:makeup=1[m1];[2:a]asetnsamples=128,${humVol},asplit=2[s][so];[so]${END}[hum];[m1][s][3:a][4:a]amix=inputs=4:normalize=0,acompressor=threshold=-10dB:ratio=2:attack=6:release=140:makeup=1,${carve("m")}[rc];[rc][5:a]amix=inputs=2:normalize=0,asplit=2[r][ro];[v][r][6:a]amix=inputs=3:normalize=0,${END}[out];[ro]${END}[rest]`);
  ff(...STEMS.slice(0, 7).flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest, "-map", "[hum]", ...O, `${TMP}/hum.wav`);
  const xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp); for (const id of HAVE) M[id] = over(xv, id) - over(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.2 && EXTRA[id] < 18), low = HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b], i) => [`${id}:${i}`, a, b, rms(xv, a, b) - rms(xr, a, b)])).filter(([k, a, b, v]) => !kept(a, b) && v < 2.6 && (WX[k]?.[2] ?? 0) < 14);
  if ((!bad.length && !low.length) || r === 6) break; bad.forEach((id) => { EXTRA[id] = Math.min(18, EXTRA[id] + (6.8 - M[id]) * 1.25); }); low.forEach(([k, a, b, v]) => { WX[k] = [a, b, Math.min(14, (WX[k]?.[2] ?? 0) + 4.2 - v)]; });
}
lap("carve");
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null; const WRAP = 1;
for (let p = 0; p < 7; p++) {
  // a faint night under everything (about -60 dB): a pause that is digitally empty sounds like a dropout
  ff("-i", pre, "-i", `${TMP}/loop.wav`, "-filter_complex", `anoisesrc=c=pink:r=44100:seed=7:a=0.008:d=${DUR.toFixed(4)},lowpass=f=1100,pan=stereo|c0=c0|c1=c0[nt];[0:a][1:a]amix=inputs=2:duration=first:normalize=0,asplit=2[a][b];[a]atrim=start=${(DUR - WRAP).toFixed(4)},asetpts=PTS-STARTPTS[t];[t][b]concat=n=2:v=0:a=1,highpass=f=42,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100,atrim=start=${WRAP}:duration=${DUR.toFixed(4)},asetpts=PTS-STARTPTS[mm];[mm][nt]amix=inputs=2:duration=first:normalize=0[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  m = loud(mixPath); if (Math.abs(m.I + 14) < 0.12) break; gain += -14 - m.I;
}

lap("master");
// ---- checks
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB${ROUGH ? " | ROUGH: no score" : ""}`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| begun later so that their hit is heard:", late.join(" ") || "none", "| still cut before it:", missed.join(" ") || "none", "|", MISSING.length ? `NO RECORDING: ${MISSING.join(" ")}` : "every line has its take");
const fm = pcm(mixPath), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), allv = pcm(`${TMP}/vo.wav`), xw = pcm(`${TMP}/wet.wav`), xh = pcm(`${TMP}/hum.wav`);
console.log("line: dB over all the rest (1-4 kHz) / level in the mix / carve:", HAVE.map((id) => `${id} ${M[id].toFixed(1)}/${over(fm, id).toFixed(1)}/${EXTRA[id].toFixed(0)}`).join("  "));
console.log("under 6 dB:", HAVE.filter((id) => M[id] < 6).join(" ") || "none", "| treble shelf:", Object.entries(DULL).map(([a, v]) => `${a} ${v}`).join(" ") || "none", "| X, dry over its room (dB):", [BOX, GLASS].filter(Boolean).map((id) => `${id} ${(over(allv, id) - over(xw, id)).toFixed(0)}`).join(" "), "| voices alone:", HAVE.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" "));
console.log("words less than 2 dB over the rest:", HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
console.log("per shot, rms/peak of the mix | rms/peak without voices:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB; without voices ${(rms(rf, 0, 3) + gain).toFixed(1)} / ${(rms(rf, 0, DUR) + gain).toFixed(1)}`);
const HZ = 44100, SX = {}, sx = (b) => (SX[b] ??= pcm(`${TMP}/${b}.wav`, b === "re" ? ["-af", "highpass=f=120"] : [], HZ)), env = (a, t, n = 132) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + n; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / n); };
const onset = (a, t, w = 0.03) => { let top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); const G = []; for (let d = -w; d <= w; d += 0.001) G.push([d, env(a, t + d) - env(a, t + d - 0.004)]); const best = Math.max(...G.map((g) => g[1])), k0 = G.findIndex((g) => g[1] > 0.5 * best), at_ = G.slice(k0, k0 + 5).reduce((x, y) => (y[1] > x[1] ? y : x))[0]; return [Math.round(at_ * 1000) + 1, Math.round(dB(top) + gain)]; };
const ho = HITS.filter((h) => !["stop", "slow"].includes(h[2])).map(([n, t, b]) => [n, t, ...onset(sx(b), t)]); console.log("hits: name@cue steepest rise ms (level dB):", ho.map(([n, t, d, l]) => `${n}@${t.toFixed(2)} ${d}(${l})`).join("  ")); console.log("hits over 15 ms:", ho.filter((h) => Math.abs(h[2]) > 15).map((h) => h[0]).join(", ") || "none", "| hits under -45 dB:", ho.filter((h) => h[3] < -45).map((h) => h[0]).join(", ") || "none");
console.log("stops and holes, dB without voices before -> after:", [["11 stop", Q.stop11], ["21 silence", Q.silence[0]], ["27 wind stops", Q.stop27], ["28 after Three", VE("L29") + 0.03]].map(([n, t]) => `${n} ${(rms(rf, t - 0.3, t - 0.01) + gain).toFixed(0)} -> ${(rms(rf, t + 0.02, t + 0.3) + gain).toFixed(0)}`).join("  "));
console.log("quiet places, dB without voices:", [["12 no music", S(12) + 0.1, Q.wind12[0]], ["16", S(16) + 0.1, Q.eye16 - 0.05], ["21 silence", Q.silence[0] + 0.02, Q.silence[1] - 0.02], ["28", S(28) + 0.1, V0("L29") - 0.1]].map(([n, a, b]) => b - a > 0.05 ? `${n} ${(rms(rf, a, b) + gain).toFixed(0)}` : `${n} -`).join("  "));
{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places (80 ms):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
const f44 = pcm(mixPath, [], HZ, 2), nX = f44.length / 2; let jump = 0; for (let i = nX - 200; i < nX - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i]));
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nX - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 100 ms ${rms(fm, DUR - 0.1, DUR).toFixed(0)}, first 100 ms ${rms(fm, 0, 0.1).toFixed(0)}`);
const MU = pcm(`${TMP}/mus.wav`, ["-af", "highpass=f=150"], HZ);
if (SC) console.log("score blows and plucks, ms from the cue:", [["low pluck 4", F(4, "C", 0.15)], ["point9", Q.point9], ["slide13 drum", Q.slide13[0]], ["jaw14", Q.jaw14], ["shoot17", Q.shoot17], ["door19", Q.door19], ["cut21", Q.cut21], ].map(([n, t]) => `${n} ${onset(MU, t)[0]}`).join("  "), "| toy piano:", [["pat22", Q.pat22[0]], ["thumb23", Q.thumb23]].map(([n, t]) => `${n} ${onset(sx("solo"), t)[0]}`).join("  "));
{ const mu = pcm(`${TMP}/mus.wav`), so = pcm(`${TMP}/solo.wav`); console.log("music stems in the no-music places (dB, score | tune):", [["12", S(12) + 0.05, S(13)], ["16", S(16) + 0.05, S(17) - 0.05], ["27-29A until Three+0.5", S(27), VE("L29") + 0.5], ["30", S(30) + 0.1, S(31)], ["21 silence", Q.silence[0] + 0.02, Q.silence[1] - 0.02]].map(([n, a, b]) => `${n} ${rms(mu, a, b).toFixed(0)}|${rms(so, a, b).toFixed(0)}`).join("  "), "| mix in the silences:", [["21", Q.silence[0] + 0.02, Q.silence[1] - 0.02], ["after Three", VE("L29") + 0.06, VE("L29") + 0.5], ["low note 28", VE("L29") + 0.9, S(29)]].map(([n, a, b]) => `${n} ${rms(fm, a, b).toFixed(0)}`).join("  ")); }
if (SC) console.log("the tune:", SC.tune.map((x) => `${x[0]}: ${x[1]} notes at ${x[2]}`).join(" | "));
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));

