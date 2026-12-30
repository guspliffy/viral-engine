// Sound mix for "Hachishakusama" 2: voices + the score (sound/score.py) + real effects -> mix at the board's 1x clock, stereo. (Pattern: ../okiku/ok-mix.mjs)
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   python3 storyboards/series/legend/hachishakusama-2/make-timing.py                       # takes -> out/legend-ha/vo + timing.json
//   nice -n 19 python3 storyboards/series/legend/hachishakusama-2/sound/score.py           # timing.json -> sound/{orch,drum,pluck,box}.ogg + score.json (its header: the CC0 instruments in out/instruments/)
//   nice -n 19 node storyboards/series/legend/hachishakusama-2/ha-mix.mjs [out.wav]         # -> /mnt/project-files/videos/folklore-legend/hachishakusama-redo/sound/mix-1x.wav; prints the checks; TABLE=1 prints every sound
// Every position comes from timing.json (shots, framings, cues, words). A line without a recording is SILENT in the mix, but a speech-like noise stands in for it while everything is levelled, so that music and effects already lie right.
// Recordings: sound/fx (cut by sound/cuts.py, listed there) and the shelf (CC0 recordings; a few generated effects of our own, assets/sfx/ai).
// Buses: vo | wet (the rooms round R and H) | mus (orch, drum, pluck) | solo (the music box) | her (HER: pencil, po, joints, palms, wet cloth) | re (effects) | bed (air, kettle, clock, school).
// THE MUSIC never stops. Under every line it lies MUSDB under that voice (measured line by line), under L30 lower.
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
const [mixPath = "/mnt/project-files/videos/folklore-legend/hachishakusama-redo/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-ha/mix", VO = TEST ?? "out/legend-ha/vo"; mkdirSync(TMP, { recursive: true });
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
const REAL = ORDER.filter((id) => (TEST || !(TJ.draft ?? []).includes(id)) && existsSync(`${VO}/${id}.wav`)), MISSING = ORDER.filter((id) => !REAL.includes(id)), HAVE = ORDER, STAND = `${TMP}/stand`; mkdirSync(STAND, { recursive: true });
const TAKE = (id) => (REAL.includes(id) ? `${VO}/${id}.wav` : `${STAND}/${id}.wav`);
for (const id of MISSING) {                                                // the stand-in: noise with the spectrum of a voice, only while the words last. Never heard: only measured
  const l = TJ.lines[id], w = l.words.map(([, a, b]) => `between(t,${(a - l.at).toFixed(3)},${(b - l.at).toFixed(3)})`).join("+");
  ff("-f", "lavfi", "-i", `anoisesrc=c=pink:r=44100:seed=${3 + ORDER.indexOf(id)}:a=0.5:d=${l.dur}`, "-af", `highpass=f=130,lowpass=f=4500,equalizer=f=500:t=o:w=1.5:g=5,volume='(${w})*(0.35+0.65*abs(sin(2*PI*2.3*t)))':eval=frame,asetnsamples=64`, "-ac", "1", `${STAND}/${id}.wav`);
}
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

// ---- voices: all close, full, equally loud. G dry and very close; R in the room, H lightly; N dry. No pitch on any voice
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2800:t=o:w=1.4:g=1.5,";
const lufs = (file, pre) => { const k = `I|${stamp(file)}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
const voice = (p, t, pre, I) => add(p, t, `${pre}volume=${(I - lufs(p, pre)).toFixed(2)}dB,alimiter=limit=0.9:level=false`, 0);
const DULL = Object.fromEntries(spawnSync("python3", ["qa/voicebright.py", ...HAVE.map(TAKE)], { encoding: "utf8" }).stdout.split("\n").filter((l) => /MUFFLED/.test(l)).map((l) => [l.match(/([^/]+)\.wav/)[1], parseFloat(l.match(/([\d.]+) %/)[1]) < 0.3 ? 4 : 3]));
const CH = Object.fromEntries(HAVE.map((id) => [id, `highpass=f=75,${FULL}${DULL[id] ? `treble=g=${DULL[id]}:f=3000:t=s:w=0.7,` : ""}`])), FRONT = Object.fromEntries(HAVE.map((id) => {
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", TAKE(id), "-af", CH[id] + "highpass=f=1000,lowpass=f=4000", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], { maxBuffer: 1 << 26 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let e = 0, n = 0;
  for (const [u, v] of TJ.lines[id].voiced) for (let i = Math.max(0, Math.round((u - LINE[id].at) * 16000)); i < Math.min(x.length, (v - LINE[id].at) * 16000); i++) { e += x[i] * x[i]; n++; }
  return [id, 10 * Math.log10(e / Math.max(1, n) + 1e-12) - lufs(TAKE(id), CH[id])]; }));
const MID = HAVE.reduce((a, id) => a + FRONT[id], 0) / Math.max(1, HAVE.length), EVEN = Object.fromEntries(HAVE.map((id) => [id, Math.max(-0.8, Math.min(0.8, 0.35 * (MID - FRONT[id])))]));
for (const id of HAVE) voice(TAKE(id), LINE[id].at, `${CH[id]}afade=t=out:st=${(dur(TAKE(id)) - 0.025).toFixed(3)}:d=0.025,`, -19 + EVEN[id] - (LINE[id].end - LINE[id].at < 0.6 ? 1.6 : 0));
// ---- the rooms: a small wooden house, very light, under the dry voice: R (Grandma, in the room) 17 dB, H (Haru) 21 dB; G and N none
const IR = `${TMP}/room.wav`; ff("-f", "lavfi", "-i", "anoisesrc=c=white:r=44100:seed=11:a=0.5:d=0.32", "-af", "highpass=f=300,lowpass=f=4200,volume='if(lt(t,0.006),0,exp(-15*t))':eval=frame", "-ac", "1", IR);
BUS = "wet"; for (const id of REAL) { const u = { R: 17, H: 21 }[LINE[id].spk]; if (!u) continue; const w = `${TMP}/wet-${id}.wav`; ff("-i", TAKE(id), "-i", IR, "-filter_complex", `[0:a]aformat=channel_layouts=mono,aresample=44100,${CH[id]}apad=pad_dur=0.5[d];[d][1:a]afir=dry=1:wet=1:gtype=gn[o]`, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", w); add(w, LINE[id].at, `volume=${(-19 + EVEN[id] - u - lufs(w, "")).toFixed(2)}dB`, 0); }
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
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
const air = (a, b, db, o = {}) => bus_("bed", () => bed(o.src ?? [["winter-wind", 0]], a, b, db, { pre: "highpass=f=120,lowpass=f=2500,", fi: 0.02, fo: 0.02, ...o }));
const HER = (id, t, db, len, o = {}) => bus_("her", () => on(id, t, db, len ?? src(id, 0).sec, o)), HERAT = (id, t, db, len, o = {}) => bus_("her", () => at(id, t, db, len ?? src(id, 0).sec, o));
// THE PENCIL: always the same recording; from = where in it, r = pitch, rev = the way back
const PEN = (t, from, len, db, { r = 1, rev = 0, p = 0.12, fi = 0.012, fo = 0.05, vol = "" } = {}) => bus_("her", () => { const L = Math.min(len, (FI.pencil.sec - from) / r - 0.01), m = level(FX("pencil"), "");
  add(FX("pencil"), t, `atrim=start=${from.toFixed(3)}:duration=${(L * r).toFixed(3)},asetpts=PTS-STARTPTS,${r === 1 ? "" : rate(r)}${rev ? "areverse," : ""}afade=t=in:d=${fi},afade=t=out:st=${(L - fo).toFixed(3)}:d=${fo},volume=${(db - m.peak).toFixed(2)}dB${vol}`, p); rows.push(["PENCIL", t.toFixed(2), `${db} (${L.toFixed(2)} s)`]); });
// PO: always the same; never while she speaks
const GSAY = ORDER.filter((id) => LINE[id].spk === "G").flatMap((id) => TJ.lines[id].voiced), poOff = [];
const PO = (n, t, db = -7) => { if (GSAY.some(([a, b]) => t < b + 0.05 && t + FI.po.sec > a - 0.02)) { poOff.push(n); return; } HERAT("fx:po", t, db, FI.po.sec, { fo: 0.05, p: 0 }); hit(n, t, "her"); };
const JOINT = (k, t, db, o = {}) => HERAT(`fx:${o.back ? "back" : "joint"}-${1 + (k % 8)}`, t, db, 0.17, { fo: 0.05, p: o.p ?? 0.15 - 0.08 * (k % 5), r: o.r, pre: o.pre });
const night = (a, b, db = -50, o = {}) => air(a, b, db, o), STEP = (t, db, k, o = {}) => at("step-wood", t, db, 0.4, { take: k, fo: 0.15, ...o });

// ==== 1: at once: a deep creak of the beams; the pencil, short; po; one dry joint of her back.  2, 3: the pencil, whole; skin on wood
night(0, S(4), -48);
on("hs-knee-creak", 0, -9, 1.5, { take: 2, r: 0.62, pre: "lowpass=f=2200,", p: -0.2, fi: 0.004, fo: 0.4 }); on("vl-house-creak", F(1, "C", 0.3), -19, 1.3, { take: 2, r: 0.8, p: 0.3, fi: 0.05, fo: 0.4 });
Q.po1.forEach((t, i) => PO(`po1.${i + 1}`, t)); PEN(Q.pencil1, 0, 0.62, -9); hit("pencil1", Q.pencil1, "slow");
JOINT(0, F(1, "B", -0.35), -12); JOINT(3, F(1, "C", 0.62), -14);
on("vl-sheet-slide", Q.stroke2, -20, 0.9, { take: 2, fi: 0.12, fo: 0.35, p: -0.1 });
PEN(Q.draw2[0], 0, FI.pencil.sec, -8, { fi: 0.02, fo: 0.4, vol: `,volume='1-0.6*clip((t-${(Q.draw2[1] - Q.draw2[0] + 0.5).toFixed(2)})/0.6,0,1)':eval=frame` }); hit("draw2", Q.draw2[0], "slow");
at("taps-wood", Q.gap2, -19, 0.16, { pre: rate(0.75) + "lowpass=f=1800,", p: 0.15 }); on("hands-rub-real", Q.gap2, -26, 0.4, { take: 1, pre: "highpass=f=400,", p: 0.15, fi: 0.05 }); hit("gap2", Q.gap2, "slow");
on("wind-chimney", S(3), -27, E(3) - S(3), { pre: "lowpass=f=1500,", fi: 0.5, fo: 0.4, p: -0.35 }); JOINT(5, Q.tilt3, -17); on("ax-creak", F(3, "B", 0.9), -23, 0.7, { take: 0, r: 0.8, p: 0.35 });
// ==== 4: a school yard in the snow, far away; one short laugh; a hand on his cap; five lines; the beam creaks under his weight
bus_("bed", () => bed([["fx:school", 0]], S(4), F(4, "B"), -36, { fi: 0.03, fo: 0.03, p: -0.2 })); air(S(4), F(4, "B"), -42, { fi: 0.02, fo: 0.02 });
at("giggle-child", S(4, 1.35), -21, 0.75, { take: 0, pre: "highpass=f=400,lowpass=f=2600,", p: 0.45, fo: 0.3 }); at("hand-pat", Q.pat4, -13, 0.25, { take: 0, pre: "lowpass=f=2500," }); on("bb-cloth", Q.pat4, -23, 0.35, { take: 1, fi: 0.03 }); hit("pat4", Q.pat4);
night(F(4, "B"), S(5), -48, { fi: 0.02, fo: 0.02 });
Q.lines4.forEach((t, i) => { PEN(t, 0, 0.32, -8, { r: 2 ** ((0.35 * i) / 12), fo: 0.07, fi: 0.004 }); hit(`lines4.${i + 1}`, t, "slow"); });
on("fx:rope", Q.hang4, -13, Math.min(2.5, S(5) - Q.hang4 + 0.1), { r: 0.85, fi: 0.02, fo: 0.4, p: 0.15 }); at("ax-creak", Q.hang4, -12, 0.7, { take: 1, r: 0.7, p: 0.2 }); on("chair-moan", Q.hang4 + 1.25, -21, 0.9, { r: 0.8, pre: "lowpass=f=2500,", fi: 0.05, p: 0.2 }); hit("hang4", Q.hang4, "slow");
// ==== 5, 6, 7: the warm kitchen: kettle, the wall clock, tea; small feet; two hops; a cat's nose
bus_("bed", () => bed([["fx:kettle", 0]], S(5), S(9), -40, { fi: 0.03, fo: 0.02, p: -0.45 }));
const POUREND = Q.clock7 + 0.62 * (E(7) - Q.clock7);
bus_("bed", () => bed([["fx:pour", 0]], Q.pour5, POUREND, -34, { pre: "highpass=f=250,", fi: 0.12, fo: 0.5, p: 0.3 })); hit("pour5", Q.pour5, "slow"); at("spoon-cup", Q.pour5 - 0.12, -22, 0.3, { pre: "lowpass=f=6000,", p: 0.3 });
on("barefoot-run", Math.max(S(5, 0.7), F(5, "B") - 1.5), -19, F(5, "B") - Math.max(S(5, 0.7), F(5, "B") - 1.5), { take: 0, r: 1.25, pre: "lowpass=f=4000,", p: "-0.7+0.55*clip((t-" + F(5, "B", -1.5).toFixed(2) + ")/1.5,0,1)", fi: 0.15, fo: 0.08 });
Q.jump5.forEach((t, i) => { STEP(t, -13, 1 + i, { r: 1.3 }); at("hand-pat", t, -17, 0.2, { take: 1 + i, pre: rate(0.8) }); hit(`jump5.${i + 1}`, t); });
on("fx:cat", S(6, 0.55), -25, 1.1, { p: -0.55, fi: 0.1 }); hit("laugh6", Q.laugh6, "slow"); on("bb-cloth", Q.laugh6, -27, 0.6, { take: 3, p: 0.1, fi: 0.1 });
// the clock: one recording, set so that a tick BEGINS 14 ms before clock7 and is cut off in the middle
{ const f_ = "assets/sfx/real/clock-tick-real/clock-tick-real-02.ogg", b = execFileSync("ffmpeg", ["-v", "error", "-i", f_, "-af", "highpass=f=800", "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], { maxBuffer: 1 << 26 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))), e = []; for (let i = 0; i + 16 < x.length; i += 8) { let s = 0; for (let k = i; k < i + 16; k++) s += x[k] * x[k]; e.push(Math.sqrt(s / 16)); }
  const top = Math.max(...e), T = []; e.forEach((v, i) => { if (v > 0.35 * top && (!T.length || i / 1000 - T.at(-1) > 0.35)) T.push(i / 1000); }); const on_ = T.filter((t) => t < x.length / 8000 - 0.2).at(-1), a = Q.clock7 - 0.014 - on_, lead = Math.max(0, S(5) - a), m = level(f_, "");
  bus_("bed", () => add(f_, a + lead, `atrim=start=${lead.toFixed(4)}:end=${(on_ + 0.014).toFixed(4)},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,highpass=f=200,volume=${(-13 - m.peak).toFixed(2)}dB,volume='1-0.45*clip((${(Q.over7 - a - lead).toFixed(2)}-t)/0.5,0,1)':eval=frame`, -0.35)); rows.push(["the clock", `${(a + lead).toFixed(2)}-${Q.clock7.toFixed(2)}`, "-13"]); hit("clock7", Q.clock7, "stop"); }
at("fx:over", Q.over7, -11, 1.4, { p: 0.25, fo: 0.4 }); at("splash-small", Q.over7 + 0.35, -19, 0.5, { take: 1, p: 0.3 }); hit("over7", Q.over7);
for (let t = Q.over7 + 0.7, i = 0; t < S(8) - 0.15; t += 0.29 + 0.13 * (i % 3), i++) at("vl-drip", t, -21 - (i % 2) * 3, 0.3, { take: i % 5, pre: rate(0.8 + 0.1 * (i % 3)) + "lowpass=f=3500,", p: 0.35 - 0.1 * (i % 3) });
// ==== 8: he comes down off his toes; upstairs ONE floorboard, from above; dust
STEP(Q.sink8, -21, 3, { r: 1.2, pre: "lowpass=f=2500," }); on("floorboards", Q.board8, -12, 1.0, { take: 0, r: 0.78, pre: "atrim=start=0.45,asetpts=PTS-STARTPTS,lowpass=f=1700,", fi: 0.01, fo: 0.3, p: 0.35 }); at("thump-wood", Q.board8, -14, 0.3, { take: 0, r: 0.7, pre: "lowpass=f=700,", p: 0.35 }); hit("board8", Q.board8); on("sand-hiss", Q.board8 + 0.25, -31, 0.7, { pre: "highpass=f=2500,", fi: 0.1, fo: 0.4, p: 0.3 });
// ==== 9: she comes down the stairs on her hands: a flat dry palm and a joint each time; wet cloth; po
night(S(9), S(10), -47, { fi: 0.03, fo: 0.02 }); for (let t = F(9, "A", 0.06), i = 0; t < F(9, "B", -0.1); t += [0.13, 0.1, 0.17, 0.11, 0.31, 0.12, 0.09, 0.15][i % 8], i++) at("taps-wood", t, -27 - (i % 3) * 2, 0.05, { take: i % 2, r: 1.9 + 0.12 * (i % 4), pre: "highpass=f=1300,lowpass=f=6500,", p: -0.25, fo: 0.02 });   // he types
 on("ax-creak", F(9, "A", 0.5), -21, 0.7, { take: 3, r: 0.7, p: 0.3 });
HER("fx:wetdrag", Q.head9, -15, 1.6, { p: 0.3, fi: 0.1, fo: 0.4 }); JOINT(1, Q.head9 + 0.45, -12); JOINT(4, Q.head9 + 1.1, -13);
Q.palm9.forEach((t, i) => { HERAT("fx:palm", t, -9 + 0.4 * i, 0.45, { p: i % 2 ? 0.3 : -0.3, fo: 0.2 }); JOINT(i * 2, t + 0.13, -13, { p: i % 2 ? 0.3 : -0.3 }); at("ax-creak", t + 0.03, -20, 0.6, { take: [0, 3, 1][i % 3], r: 0.8, p: 0.1 }); hit(`palm9.${i + 1}`, t, "her"); });
for (let i = 0; i < 2; i++) HER(`fx:wet-${1 + i}`, Q.palm9[1 + i] + 0.3, -17, 0.45, { p: 0.2 - 0.4 * i });
Q.po9.forEach((t, i) => PO(`po9.${i + 1}`, t)); JOINT(6, Q.lift9, -11); JOINT(2, Q.lift9 + 0.3, -13); HER("fx:wetdrag", Q.lift9 + 0.1, -18, 1.2, { r: 0.85, fi: 0.1, fo: 0.4 });
// ==== 10: her hand on the old post; a clasp of skin; two wooden sandals fall, dry, one after the other
air(S(10), S(12), -48, { fi: 0.03 }); on("bb-cloth", Q.lost10, -20, 1.2, { take: 0, fi: 0.2, fo: 0.4, p: 0.2 }); on("vl-sheet-slide", Q.lost10 + 0.9, -23, 1.2, { take: 2, fi: 0.2, fo: 0.4, p: 0.2 }); JOINT(4, Q.lost10 + 0.5, -16, { p: -0.3 }); PEN(F(10, "M", 0.5), 0, 0.5, -15); at("hand-pat", Q.pat11, -17, 0.25, { take: 0, pre: "lowpass=f=2500,", p: 0.15 }); on("bb-cloth", Q.pat11 + 0.05, -23, 0.5, { take: 2, fi: 0.05, p: 0.15 }); at("hand-pat", Q.hand10, -18, 0.25, { take: 0, pre: "lowpass=f=2000,", p: 0.1 }); on("hands-rub-real", Q.hand10, -25, 0.8, { take: 0, pre: "highpass=f=300,", p: 0.1, fi: 0.05 }); hit("hand10", Q.hand10, "slow");
at("iz-handlaid", Q.take10, -17, 0.6, { take: 0, pre: "lowpass=f=3500,", p: 0.1 }); hit("take10", Q.take10, "slow");
at("fx:sandal-1", Q.sandals10[0], -4, FI["sandal-1"].sec, { p: -0.12, r: 0.85 }); at("fx:sandal-2", Q.sandals10[1], -5, FI["sandal-2"].sec, { p: 0.18, r: 0.8 }); Q.sandals10.forEach((t, i) => hit(`sandals10.${i + 1}`, t));
// ==== 11: a finger on cold glass.  12: the stool, old joints, soft
on("fx:glass", Q.glass11, -18, 0.75, { p: 0.15, fi: 0.02 }); at("glass-tap-nail", Q.glass11, -20, 0.2, { pre: rate(0.7) + "lowpass=f=4000,", p: 0.15 }); hit("glass11", Q.glass11, "slow");
on("chair-moan", Q.rise12, -21, 1.1, { r: 0.75, pre: "lowpass=f=2500,", fi: 0.08, p: -0.1 }); on("bb-cloth", Q.rise12, -23, 0.9, { take: 3, fi: 0.1 }); [0.35, 0.7].forEach((d, i) => bus_("re", () => at(`fx:back-${3 + i}`, Q.rise12 + d, -19, 0.17, { fo: 0.05, p: -0.05 }))); at("fx:back-6", Q.stop12, -17, 0.17, { fo: 0.05 }); hit("stop12", Q.stop12, "slow");
air(S(12), S(13), -48);
HER("fx:wetdrag", Q.creep13, -20, 1.4, { p: 0.4, fi: 0.2, fo: 0.4 }); JOINT(2, Q.creep13 + 0.5, -14, { p: 0.4 }); JOINT(5, Q.creep13 + 0.95, -14, { p: 0.35 });
// ==== 13: she climbs: wood under hands and knees, breath, cloth; the clock strikes, far
night(S(13), S(16), -48); Q.steps13.forEach((t, i) => { at("heavy-stair", t, -11, 0.45, { take: i, pre: "lowpass=f=2600,", p: -0.1 + 0.08 * i }); at("ax-creak", t + 0.12, -18, 0.6, { take: [1, 3, 0, 1][i % 4], r: 0.85, p: 0.1 }); at("taps-wood", t + 0.3, -20, 0.2, { r: 0.7, pre: "lowpass=f=2000,", p: 0.25 }); on("bb-cloth", t - 0.12, -23, 0.5, { take: i % 4, fi: 0.1 }); hit(`steps13.${i + 1}`, t); });
[0, 2].forEach((k, i) => on("breath-slow", Q.steps13[k] + 0.35, -24, 0.9, { take: i, pre: "highpass=f=350,", fi: 0.2, fo: 0.35, p: -0.1 }));
[0, 1.1].forEach((d, i) => { at("clock-strike-real", F(13, "B") + d, -15, 3.2, { pre: rate(0.8) + "lowpass=f=1500,", p: -0.45, fo: 1.6 }); hit(`strike13.${i + 1}`, F(13, "B") + d); });
// ==== 14: the paper door, small and close; skin on skin.  15: cloth
on("fx:shoji-1", Q.slide14, -15, 1.0, { p: 0.25, fi: 0.03, fo: 0.25 }); hit("slide14", Q.slide14, "slow"); at("iz-handlaid", Q.take14, -18, 0.6, { take: 0, pre: "lowpass=f=3000,", p: 0.15 }); hit("take14", Q.take14, "slow");
on("hands-rub-real", Q.thumb15, -25, 0.7, { take: 1, pre: "highpass=f=300,lowpass=f=5000,", fi: 0.08 }); on("bb-cloth", Q.nod15, -24, 0.45, { take: 2, fi: 0.05 });
// ==== 16: the stairs, two slow steps; fingers close on the frame; wet hem; po
night(S(16), S(21), -45, { fi: 0.05 }); [Q.hands16[0] - 1.05, Q.hands16[0] - 0.4].map((t) => Math.max(S(16, -0.65), t)).forEach((t, i) => { at("heavy-stair", t, -13 + 2 * i, 0.5, { take: 2 + i, r: 0.75, pre: "lowpass=f=1300,", p: 0.5 }); on("hs-knee-creak", t + 0.05, -19, 0.8, { take: 1, r: 0.7, pre: "lowpass=f=1800,", p: 0.45 }); });
Q.hands16.forEach((t, k) => { [0, 0.045, 0.085, 0.14].forEach((d, i) => HERAT("taps-wood", t + d, -13 - (i ? 3 : 0), 0.14, { r: 0.8 + 0.07 * i, pre: "lowpass=f=3200,", p: k ? 0.6 : -0.6, fo: 0.08 })); JOINT(k * 3 + 1, t + 0.2, -11, { p: k ? 0.5 : -0.5 }); on("ax-creak", t + 0.1, -17, 0.7, { take: k ? 3 : 1, r: 0.65, p: k ? 0.5 : -0.5 }); hit(`hands16.${k + 1}`, t, "her"); });
HER("fx:wetdrag", Q.under16, -13, 1.6, { p: 0.1, fi: 0.08, fo: 0.5 }); HER("fx:wet-3", Q.under16 + 1.0, -16, 0.45, { p: -0.2 }); hit("under16", Q.under16, "slow"); Q.po16.forEach((t, i) => PO(`po16.${i + 1}`, t)); JOINT(6, Q.back16 + 0.12, -10); JOINT(0, Q.back16 + 0.42, -11);
// ==== 17: joint after joint
Q.joints17.forEach((t, i) => { JOINT(i, t, -7 - 0.3 * (i % 3), { p: -0.5 + 0.14 * i }); hit(`joints17.${i + 1}`, t, "her"); }); HER("fx:wet-1", Q.face17 + 0.15, -19, 0.45);
// ==== 18: his knees push into the cloth; then only the touch
on("bb-cloth", Q.bend18, -14, 1.7, { take: 0, fi: 0.15, fo: 0.4, p: -0.1 }); on("vl-sheet-slide", Q.bend18 + 0.5, -17, 1.6, { take: 1, fi: 0.2, fo: 0.5 }); hit("bend18", Q.bend18, "slow");
HERAT("fx:touch", Q.touch18, -8, 0.07, { p: 0.08, fo: 0.02 }); at("taps-wood", Q.touch18, -20, 0.12, { r: 1.3, p: 0.08, fo: 0.06 }); hit("touch18", Q.touch18, "her");
// ==== 19: the face turns: five small dry joints, slow; the hole opens: one long wet breath INWARD
[0, 1, 2, 3, 4].forEach((i) => JOINT(i + 2, Q.turn19 + 0.05 + i * Math.min(0.3, (V0("L23") - Q.turn19 - 0.25) / 4 + 0.12), -14, { p: 0.12, r: 0.9 })); hit("turn19", Q.turn19 + 0.05, "her"); HER("fx:wet-2", Q.turn19 + 0.2, -22, 0.45, { r: 0.8 });
{ const [a, z] = Q.hole19, L = z - a, d = FI.hole.sec - 0.02, cl = Q.shut20; bus_("her", () => { const m = level(FX("hole"), ""); add(FX("hole"), a, `atrim=start=${Math.max(0, d - L).toFixed(3)}:end=${d.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${Math.min(0.5, L / 3).toFixed(2)},afade=t=out:st=${Math.max(0, L - 0.012).toFixed(3)}:d=0.012,volume=${(-10.5 - m.peak).toFixed(2)}dB`, 0);
  add(FX("hole"), z, `atrim=start=1.6:end=${d.toFixed(3)},asetpts=PTS-STARTPTS,areverse,atrim=0:${(cl - z + 0.22).toFixed(3)},afade=t=in:d=0.012,afade=t=out:st=${Math.max(0, cl - z - 0.02).toFixed(3)}:d=0.22,volume=${(-22 - m.peak).toFixed(2)}dB`, 0); }); hit("hole19", a, "slow"); }
on("swallow", Q.swallow20, -21, 0.5, { pre: "atrim=start=2.6,asetpts=PTS-STARTPTS,highpass=f=200,", fi: 0.02, p: -0.1 }); hit("swallow20", Q.swallow20, "slow"); HERAT("fx:wet-3", Q.shut20, -19, 0.25, { r: 0.75, fo: 0.15 }); hit("shut20", Q.shut20, "slow");
// ==== 21: she unfolds; a thumb presses; three slow bare steps; then none
night(S(21), S(24), -48); HER("fx:wetdrag", S(21, 0.05), -17, 1.4, { p: "0.1+0.4*clip((t-" + S(21).toFixed(2) + ")/2,0,1)", fi: 0.15, fo: 0.4 }); JOINT(4, S(21, 0.5), -17); on("bb-cloth", Q.press21, -19, 0.6, { take: 3, fi: 0.08, p: -0.15 }); hit("press21", Q.press21, "slow");
Q.steps21.forEach((t, i) => { HERAT("fx:palm", t, -13 - i, 0.4, { r: 0.72, p: 0.3 + 0.1 * i, pre: "lowpass=f=1600," }); at("ax-creak", t + 0.06, -17 - i, 0.7, { take: [1, 0, 3][i % 3], r: 0.7, p: 0.35 + 0.1 * i }); HER(`fx:wet-${1 + i}`, t + 0.18, -20, 0.4, { p: 0.35, r: 0.85 }); hit(`steps21.${i + 1}`, t, "her"); }); hit("stop21", Q.stop21, "stop");
// ==== 22: she is at the closet: joints, wet cloth; the paper door slides; fingers under her chin; at the post the pencil goes down and lies on her headcloth
[0, 0.16, 0.34, 0.55].forEach((d, i) => JOINT(i + 1, S(22, 0.08 + d), -10 - i, { p: 0.3 - 0.2 * i })); HER("fx:wetdrag", S(22, 0.1), -16, 1.3, { p: -0.1, fi: 0.1, fo: 0.4 }); on("fx:shoji-2", Q.slide22, -13, 1.1, { p: -0.1, fi: 0.03, fo: 0.3 }); hit("slide22", Q.slide22, "slow");
HERAT("iz-handlaid", Q.chin22, -16, 0.5, { take: 0, pre: "lowpass=f=3500,", p: -0.05 }); hit("chin22", Q.chin22, "slow"); JOINT(5, Q.chin22 + 0.4, -14);
on("bb-cloth", F(22, "C", 0.05), -20, 0.9, { take: 3, fi: 0.08, p: 0.2 }); JOINT(2, Q.press22 - 0.2, -13, { p: 0.4 }); JOINT(6, Q.press22 + 0.1, -14, { p: 0.4 }); HERAT("fx:touch", Q.press22 + 0.5, -10, 0.07, { p: 0.12, fo: 0.02 }); at("taps-wood", Q.press22 + 0.5, -20, 0.12, { r: 1.2, p: 0.12, fo: 0.06 }); hit("press22", Q.press22 + 0.5, "her");
[0, 0.45].forEach((d, i) => HER(`fx:wet-${1 + i}`, F(22, "D", 0.6 + d), -21, 0.4, { p: -0.2 }));
// ==== 23: his voice alone over the music; cloth.  24: the pencil falls and rolls; HER OWN BACK: the same row of joints, smaller, warmer, human
on("bb-cloth", S(23, 0.05), -20, 0.6, { take: 0, fi: 0.06, p: -0.15 }); night(S(24), DUR, -48, { fo: 0.6 });
JOINT(3, Q.pdrop24 + 0.05, -14, { p: 0.4 }); { const t = Q.pdrop24 + 0.55; at("fx:pdrop", t, -12, FI.pdrop.sec, { p: -0.1 }); at("thump-wood", t, -24, 0.12, { take: 1, r: 1.6, p: -0.1 }); hit("the pencil falls", t); on("fx:proll", t + 0.2, -17, 1.25, { p: `-0.1-0.45*clip((t-${(t + 0.2).toFixed(2)})/1.2,0,1)`, fi: 0.05, fo: 0.35 }); }
{ const [a, z] = Q.rise24; Q.joints17.forEach((_, i) => { const t = a + ((z - a) * i) / (Q.joints17.length - 1); JOINT(i, t, -9 + 0.35 * i, { back: 1, p: 0.12 - 0.04 * (i % 4) }); hit(`rise24.${i + 1}`, t, "her"); }); on("bb-cloth", a, -23, 1.6, { take: 0, fi: 0.2, fo: 0.5 }); on("vl-sheet-slide", a + 1.4, -24, 1.4, { take: 2, fi: 0.2, fo: 0.5 }); }
// ==== 25: she folds back into the dark: joints that go away upwards, wet cloth, a last po far off; the line runs dry like sand
[0, 0.18, 0.38, 0.6, 0.85, 1.12].forEach((d, i) => JOINT(i, Q.leave25 + d, -9 - 2 * i, { p: -0.2 - 0.08 * i, pre: `lowpass=f=${5200 - 650 * i},` })); HER("fx:wetdrag", Q.leave25, -14, 1.6, { p: -0.35, fi: 0.08, fo: 0.7 }); hit("leave25", Q.leave25, "slow"); on("ax-creak", Q.leave25 + 0.9, -20, 0.8, { take: 1, r: 0.65, p: -0.3 });
on("sand-hiss", Q.fade25[0], -27, Math.min(1.6, Q.fade25[1] - Q.fade25[0] + 0.3), { pre: "highpass=f=2500,", fi: 0.15, fo: 0.5 }); hit("fade25", Q.fade25[0], "slow"); at("giggle-child", F(25, "C", 1.3), -24, 0.75, { take: 0, pre: "highpass=f=400,lowpass=f=3500,", p: 0.1, fo: 0.3 });

// ---- the score
for (const k of ["orch", "drum", "pluck"]) { BUS = "mus"; add(`${D}sound/${k}.ogg`, 0, `volume=${(1 / SC.scale[k]).toFixed(4)}`, "st"); } BUS = "solo"; add(`${D}sound/box.ogg`, 0, `volume=${(1 / SC.scale.box).toFixed(4)}`, "st");
BUS = "re";

const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const VOX = ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2";
const stem = (b, out = `${TMP}/${b}.wav`, only = null) => { const a = bus.map((v, i) => (v === b && (!only || only(ins[2 * i + 1])) ? i : -1)).filter((i) => i >= 0); if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + ({ vo: VOX, her: ",highpass=f=60,asoftclip=type=tanh:threshold=0.95", re: ",highpass=f=32,asoftclip=type=tanh:threshold=0.9" }[b] ?? "") + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
const STEMS = ["vo", "mus", "solo", "her", "re", "bed", "wet"], T0 = Date.now(), lap = (n) => process.env.LAP && console.error(n, ((Date.now() - T0) / 1000).toFixed(0), "s", process.uptime().toFixed(0));
writeFileSync(CACHE, JSON.stringify([...lv]));
lap("events+levels");
if (process.env.REUSE !== "1") { STEMS.forEach((b) => stem(b)); stem("vo", `${TMP}/voreal.wav`, (p) => !p.startsWith(STAND)); }
lap("stems");
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], KW = ["-af", "highshelf=f=1682:g=4:t=q:w=0.7,highpass=f=38"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// THE MUSIC UNDER THE VOICES: one gain per line, so that the music (strings, drum, plucks and box together, loudness-weighted) lies MUSDB under THIS voice; between two lines it comes back to the score's own level. L30 stands nearly alone.
const MUSDB = 8.3, LOW = { L30: 11 }, mixdown = (...n) => { const p = `${TMP}/sum.wav`; ff(...n.flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex", `amix=inputs=${n.length}:normalize=0[o]`, "-map", "[o]", ...O, p); return p; };
const kvo = pcm(`${TMP}/vo.wav`, KW), kmu = pcm(mixdown("mus", "solo"), KW);
const MG = Object.fromEntries(ORDER.map((id) => [id, Math.max(-14, Math.min(9, over(kvo, id) - (LOW[id] ?? MUSDB) - over(kmu, id)))]));
// a long line goes sentence by sentence: half of the way to its own level, so that a march may still grow under it.  Between two lines the music comes forward by up to 4.5 dB; into the cut after the name (9 -> 10) by 9
const PARTS = ORDER.flatMap((id) => { const l = TJ.lines[id], o = []; let c = null; for (const [w, a, b] of l.words) { c ? (c[1] = b) : (c = [a, b]); if (/[.?!]$/.test(w)) { o.push(c); c = null; } } if (c) o.push(c);
  if (l.voEnd - l.at < 5 || LOW[id]) return [[id, l.voiced[0][0], l.voEnd, MG[id]]]; const g = o.map(([a, b]) => MG[id] + 0.5 * Math.max(-8, Math.min(8, rms(kvo, a, b) - MUSDB - rms(kmu, a, b) - MG[id]))), sum = (q) => o.reduce((s, [a, b], i) => s + (b - a) * 10 ** ((rms(kmu, a, b) + g[i] + q) / 10), 0) / o.reduce((s, [a, b]) => s + b - a, 0), fix = over(kvo, id) - MUSDB - 10 * Math.log10(sum(0));
  return o.map(([a, b], i) => [id, a, b, g[i] + fix]); });
const KEYS = [[0, 0]]; PARTS.forEach(([id, a, b, g], i) => { const n = PARTS[i + 1], a2 = n ? n[1] : DUR; KEYS.push([Math.max(0.02, a - 0.04), g], [b + 0.04, g]); if (a2 - b > 0.4 && (!n || n[0] !== id)) { const u = Math.min(2, Math.max(g, n ? n[3] : -6) + (id === "L12" ? 9 : 4.5)); KEYS.push([b + 0.2, u], [a2 - 0.16, u]); } });
KEYS[0][1] = PARTS[0][3] + 3; KEYS.sort((x, y) => x[0] - y[0]);
const gainAt = (t) => { let j = KEYS.findIndex((q) => q[0] > t); if (j < 0) return KEYS.at(-1)[1]; if (!j) return KEYS[0][1]; const [a, u] = KEYS[j - 1], [b, v] = KEYS[j]; return u + ((v - u) * (t - a)) / Math.max(1e-6, b - a); };
for (const b of ["mus", "solo"]) { const x = pcm(`${TMP}/${b}.wav`, [], 44100, 2); for (let i = 0; i < x.length / 2; i += 32) { const g = lin(gainAt(i / 44100)); for (let q = i; q < Math.min(x.length / 2, i + 32); q++) { x[2 * q] *= g; x[2 * q + 1] *= g; } } const p = `${TMP}/${b}-l.f32`; writeFileSync(p, Buffer.from(x.buffer)); ff("-f", "f32le", "-ar", "44100", "-ac", "2", "-i", p, ...O, `${TMP}/${b}-l.wav`); }
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, by as much as THIS line needs; a word that a blow falls on gets its own share (measured, up to seven rounds); above and below a third of it. While G speaks everything steps back 2 dB more.
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 2])), WX = {}, rest = `${TMP}/rest.wav`;
const dipAt = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => dipAt(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => dipAt(a, b, d * part, 0.025, 0.025))].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.33)}[${n}5];[${n}3]${duck(0.33)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
const GDIP = `volume='${ORDER.filter((id) => LINE[id].spk === "G").map((id) => dipAt(V0(id), VE(id), 2, 0.12, 0.2)).join("*") || 1}':eval=frame`;
let M = {}; for (let r = 0; r < 7; r++) {
  const P = `${TMP}/graph.txt`; writeFileSync(P, `[2:a][3:a][4:a][5:a][6:a]amix=inputs=5:normalize=0,acompressor=threshold=-9dB:ratio=2:attack=6:release=140:makeup=1,asetnsamples=128,${GDIP},${carve("m")},asplit=2[r][ro];[0:a][r][7:a]amix=inputs=3:normalize=0,${END}[out];[1:a][ro][7:a]amix=inputs=3:normalize=0,${END}[real];[ro]anull[rx]`.replace("asplit=2[r][ro]", "asplit=3[r][ro][rr]").replace("[ro]anull[rx]", `[rr]${END}[rest]`));
  ff(...["vo", "voreal", "mus-l", "solo-l", "her", "re", "bed", "wet"].flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[real]", ...O, `${TMP}/real.wav`, "-map", "[rest]", ...O, rest);
  const xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp); for (const id of HAVE) M[id] = over(xv, id) - over(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.2 && EXTRA[id] < 18), low = HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b], i) => [`${id}:${i}`, a, b, rms(xv, a, b) - rms(xr, a, b)])).filter(([k, a, b, v]) => v < 2.6 && (WX[k]?.[2] ?? 0) < 14);
  if ((!bad.length && !low.length) || r === 6) break; bad.forEach((id) => { EXTRA[id] = Math.min(18, EXTRA[id] + (6.8 - M[id]) * 1.25); }); low.forEach(([k, a, b, v]) => { WX[k] = [a, b, Math.min(14, (WX[k]?.[2] ?? 0) + 4.2 - v)]; });
}
lap("carve");
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
// the master is levelled with the stand-ins; what is written holds only real voices
const master = (from, gain, out) => ff("-i", from, "-filter_complex", `anoisesrc=c=pink:r=44100:seed=7:a=0.008:d=${DUR.toFixed(4)},lowpass=f=1100,pan=stereo|c0=c0|c1=c0[nt];[0:a]highpass=f=42,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100,apad,atrim=0:${DUR.toFixed(4)}[mm];[mm][nt]amix=inputs=2:duration=first:normalize=0,afade=t=out:st=${(DUR - 0.05).toFixed(3)}:d=0.05[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", out);
const FULLP = `${TMP}/full.wav`; let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 7; p++) { master(pre, gain, FULLP); m = loud(FULLP); if (Math.abs(m.I + 14) < 0.12) break; gain += -14 - m.I; }
master(`${TMP}/real.wav`, gain, mixPath); const mr = loud(mixPath);
lap("master");
// ---- checks
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${mr.I} LUFS, true peak ${mr.TP} dBTP | with stand-ins for ${MISSING.length} missing lines: ${m.I} LUFS, ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| begun later so that their hit is heard:", late.join(" ") || "none", "| still cut before it:", missed.join(" ") || "none", "| po left out while she speaks:", poOff.join(" ") || "none", "|", MISSING.length ? `NO RECORDING: ${MISSING.join(" ")}` : "every line has its take");
const fm = pcm(FULLP), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), allv = pcm(`${TMP}/vo.wav`), kmus = pcm(mixdown("mus-l", "solo-l"), KW);
console.log("line: dB over all the rest (1-4 kHz) / carve / voice over the music (loudness) / gain the music got:", HAVE.map((id) => `${id} ${M[id].toFixed(1)}/${EXTRA[id].toFixed(0)}/${(over(kvo, id) - over(kmus, id)).toFixed(1)}/${MG[id].toFixed(1)}`).join("  "));
console.log("under 6 dB:", HAVE.filter((id) => M[id] < 6).join(" ") || "none", "| treble shelf:", Object.entries(DULL).map(([a, v]) => `${a} ${v}`).join(" ") || "none", "| voices alone:", HAVE.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" "));
console.log("words less than 2 dB over the rest:", HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
console.log("per shot, rms/peak of the mix | rms/peak without voices | music alone:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)} | ${(rms(kmus, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
{ const W = (w) => { let lo = [0, 0], t = 0; for (; t + w <= DUR + 1e-6; t += 0.1) { const v = rms(kmus, t, t + w) + gain - 0.7; if (v < lo[1]) lo = [t, v]; } return `${lo[1].toFixed(1)} at ${lo[0].toFixed(1)}-${(lo[0] + w).toFixed(1)}`; }; console.log(`the music at its quietest (LUFS): short-term 3 s ${W(3)} | 1 s ${W(1)} | 0.4 s ${W(0.4)}`); }
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB; without voices ${(rms(rf, 0, 3) + gain).toFixed(1)} / ${(rms(rf, 0, DUR) + gain).toFixed(1)}; first 0.1 s ${rms(fm, 0, 0.1).toFixed(1)}; last 0.5 s ${rms(fm, DUR - 0.5, DUR).toFixed(1)}, last 1.5 s ${rms(fm, DUR - 1.5, DUR).toFixed(1)}`);
const HZ = 44100, SX = {}, sx = (b) => (SX[b] ??= pcm(`${TMP}/${b}.wav`, b === "re" ? ["-af", "highpass=f=120"] : [], HZ)), env = (a, t, n = 132) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + n; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / n); };
const onset = (a, t, w = 0.03) => { let top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); const G = []; for (let d = -w; d <= w; d += 0.001) G.push([d, env(a, t + d) - env(a, t + d - 0.004)]); const best = Math.max(...G.map((g) => g[1])), k0 = G.findIndex((g) => g[1] > 0.5 * best), at_ = G.slice(k0, k0 + 5).reduce((x, y) => (y[1] > x[1] ? y : x))[0]; return [Math.round(at_ * 1000) + 1, Math.round(dB(top) + gain)]; };
const ho = HITS.filter((h) => !["stop", "slow"].includes(h[2])).map(([n, t, b]) => [n, t, ...onset(sx(b), t)]); console.log("hits: name@cue steepest rise ms (level dB):", ho.map(([n, t, d, l]) => `${n}@${t.toFixed(2)} ${d}(${l})`).join("  ")); console.log("hits over 15 ms:", ho.filter((h) => Math.abs(h[2]) > 15).map((h) => h[0]).join(", ") || "none", "| hits under -45 dB:", ho.filter((h) => h[3] < -45).map((h) => h[0]).join(", ") || "none");
{ const sb = pcm(`${TMP}/solo.wav`, [], HZ), bd = pcm(`${TMP}/bed.wav`, ["-af", "highpass=f=1500"], HZ), mu = pcm(`${TMP}/mus.wav`, ["-af", "highpass=f=150"], HZ), st = (x, t) => `${dB(env(x, t - 0.02, 660)).toFixed(0)} -> ${dB(env(x, t + 0.015, 660)).toFixed(0)}`;
  console.log("stops, dB 20 ms before -> 15 ms after:", `music box breaks off (sandals10) ${st(sb, Q.sandals10[0])}  clock7 ${st(bd, Q.clock7)}  9 -> 10 the swell ${st(mu, S(10))}  stop21 ${dB(env(mu, Q.stop21 - 0.3, 8820)).toFixed(0)} -> ${dB(env(mu, Q.stop21 + 0.1, 8820)).toFixed(0)}`);
  console.log("music box notes, ms from their place:", SC.box.map(([n, t]) => `${n}@${t.toFixed(2)} ${onset(sb, t)[0]}`).join("  "), "| lines4:", Q.lines4.map((t) => onset(sb, t)[0]).join(" "), "| note25:", onset(sb, Q.note25)[0], "| march at palm9:", Q.palm9.map((t) => onset(mu, t)[0]).join(" ")); }
{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places (80 ms):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));
