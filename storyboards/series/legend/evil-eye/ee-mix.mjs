// Sound mix for "The Evil Eye": voices + the score and the lullaby (sound/score.py) + real effects and air -> mix at the board's 1x clock, stereo.
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   python3 storyboards/series/legend/evil-eye/make-timing.py                       # takes -> out/legend-ee/vo + timing.json
//   nice -n 19 python3 storyboards/series/legend/evil-eye/sound/score.py            # timing.json -> sound/{orch,pluck,pulse,solo,tune,hum}.ogg + score.json (its header: the CC0 instruments in out/instruments/)
//   nice -n 19 node storyboards/series/legend/evil-eye/ee-mix.mjs [out.wav]         # -> /mnt/project-files/videos/folklore-legend/evil-eye/sound/mix-1x.wav; prints the checks; TABLE=1 prints every sound
// Every position comes from timing.json (shots, framings, cues, words). A line without a recording (draft, or no wav) is left out and named.
// STEMS=1 stops when the stems are made, REUSE=1 then starts from them (two shorter runs instead of one), LAP=1 prints the times. TEST ONLY: VO=<dir> reads other takes.
// Recordings: sound/fx (cut by sound/cuts.py, all CC0, listed there) and the shelf (CC0 recordings of FSD50K; a few generated effects of our own, assets/sfx/ai).
// Buses: vo | wet (the next room on Mama's call; the small room round the two sung lines) | live (Elena's breath) | mus (orch, pluck, pulse) | solo (what the eye offers: the violin) | song (guitar + humming) | heart | cry (the baby) | eye (ice, wet, teeth) | re (other effects) | bed (wind, crickets).
// THE WORLD GOES DULL while the eye speaks (dull10 to the end of 12, dull21): mus, heart, cry, re, bed go under a pillow (500 Hz, 8 dB down, .25 s slide); vo, live and eye stay clear; solo only loses its edge.
// HOLES cut within 8 ms. Under each line the band 0.9 to 5 kHz of everything else steps back by as much as THIS line needs (measured) until the line is 6 dB over all the rest (1 to 4 kHz).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { execFile, execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/evil-eye/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-ee/mix", VO = TEST ?? "out/legend-ee/vo"; mkdirSync(TMP, { recursive: true });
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

// ---- voices: all close, full, equally loud; the four shouts 1.5 dB over the rest
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2800:t=o:w=1.4:g=1.5,", EYEQ = "equalizer=f=190:t=o:w=1.2:g=2.5,equalizer=f=3200:t=o:w=1.4:g=2.5,", SHOUT = { L22: 1.5, L23: 1.5, L24: 1.5, L25: 1.5 }, SUNGL = ["L19", "L32"], EYES = ORDER.filter((id) => /^E/.test(LINE[id].spk));
const lufs = (file, pre) => { const k = `I|${stamp(file)}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
const voice = (p, t, pre, I) => add(p, t, `${pre}volume=${(I - lufs(p, pre)).toFixed(2)}dB,alimiter=limit=0.9:level=false`, 0);
// a dull take (qa/voicebright.py calls it MUFFLED: under 0.5 % of its energy above 3 kHz) gets a gentle treble shelf, 3 or 4 dB; measured anew each run. Every take ends in a 25 ms fade
const DULL = Object.fromEntries(HAVE.length ? spawnSync("python3", ["qa/voicebright.py", ...HAVE.map(TAKE)], { encoding: "utf8" }).stdout.split("\n").filter((l) => /MUFFLED/.test(l)).map((l) => [l.match(/([^/]+)\.wav/)[1], parseFloat(l.match(/([\d.]+) %/)[1]) < 0.3 ? 4 : 3]) : []);
const CH = Object.fromEntries(HAVE.map((id) => [id, `highpass=f=75,${EYES.includes(id) ? EYEQ : FULL}${DULL[id] ? `treble=g=${DULL[id]}:f=3000:t=s:w=0.7,` : ""}`])), FRONT = Object.fromEntries(HAVE.map((id) => {      // the band of the words (1-4 kHz), measured over the spoken stretches only
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", TAKE(id), "-af", CH[id] + "highpass=f=1000,lowpass=f=4000", "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], { maxBuffer: 1 << 26 }), x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let e = 0, n = 0;
  for (const [u, v] of TJ.lines[id].voiced) for (let i = Math.max(0, Math.round((u - LINE[id].at) * 16000)); i < Math.min(x.length, (v - LINE[id].at) * 16000); i++) { e += x[i] * x[i]; n++; }
  return [id, 10 * Math.log10(e / Math.max(1, n) + 1e-12) - lufs(TAKE(id), CH[id])]; }));
const MID = HAVE.reduce((a, id) => a + FRONT[id], 0) / Math.max(1, HAVE.length), EVEN = Object.fromEntries(HAVE.map((id) => [id, Math.max(-0.8, Math.min(0.8, 0.35 * (MID - FRONT[id])))])), LEV = (id) => -19 + EVEN[id] + (SHOUT[id] ?? 0) - (LINE[id].end - LINE[id].at < 0.6 ? 1.6 : 0);
for (const id of HAVE) voice(TAKE(id), LINE[id].at, `${CH[id]}afade=t=out:st=${(dur(TAKE(id)) - 0.025).toFixed(3)}:d=0.025,`, LEV(id));
// THE EYE SPEAKS with a voice it has taken: dry, at the ear; a second one a breath behind it, 2 to 3 semitones lower, 9 dB down, a little to the side. Nothing else is done to it
EYES.filter((id) => HAVE.includes(id)).forEach((id, i) => { const semi = [-2.5, -3, -2.2][i % 3], late = [0.055, 0.068, 0.048][i % 3], p = `${TMP}/behind-${id}.wav`; ff("-i", TAKE(id), "-af", `aformat=channel_layouts=mono,aresample=44100,rubberband=pitch=${Math.pow(2, semi / 12).toFixed(5)}:formant=shifted,${CH[id]}lowpass=f=5500`, "-ar", "44100", "-c:a", "pcm_f32le", p); add(p, LINE[id].at + late, `volume=${(LEV(id) - 9 - lufs(p, "")).toFixed(2)}dB`, i % 2 ? -0.3 : 0.3); });
// ---- rooms (bus wet): L02 comes from the next room (0.45 s, its level 9 dB under the dry voice); the two sung lines stand in the same small room as the guitar (made by score.py, 14 dB under)
const IR = `${TMP}/room.wav`; ff("-f", "lavfi", "-i", "anoisesrc=c=white:r=44100:seed=11:a=0.5:d=0.5", "-af", "highpass=f=250,lowpass=f=2600,volume='if(lt(t,0.012),0,exp(-9*t))':eval=frame", "-ac", "1", IR);
const roomy = (id, ir, ch, db) => { if (!HAVE.includes(id)) return; const w = `${TMP}/wet-${id}.wav`; ff("-i", TAKE(id), "-i", ir, "-filter_complex", `[0:a]aformat=channel_layouts=${ch},aresample=44100,${CH[id]}apad=pad_dur=0.6[d];[d][1:a]afir=dry=1:wet=1:gtype=gn[o]`, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", w); add(w, LINE[id].at, `volume=${(LEV(id) - db - lufs(w, "")).toFixed(2)}dB`, ch === "stereo" ? "st" : 0); };
BUS = "wet"; roomy("L02", IR, "mono", 9); for (const id of SUNGL) roomy(id, "out/legend-ee/a1/small-room.wav", "stereo", 14);
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip, rel = 0.2) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + rel + 0.02).toFixed(3)}-t)/${rel},0,1))`; }).join("+")}))`;

// ---- the score
BUS = "mus"; for (const [k, dip] of [["orch", 3], ["pluck", 1], ["pulse", 2.5]]) add(`${D}sound/${k}.ogg`, 0, `volume='${(1 / SC.scale[k]).toFixed(4)}*${under(dip)}':eval=frame`, "st");
BUS = "solo"; add(`${D}sound/solo.ogg`, 0, `volume=${(1 / SC.scale.solo).toFixed(4)}`, "st");
BUS = "song"; for (const k of ["tune", "hum"]) add(`${D}sound/${k}.ogg`, 0, `volume=${(1 / SC.scale[k]).toFixed(4)}`, "st");      // under the narrator's words held back (measured below, TUNE DIP)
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
// ---- small tools of this film. THE EYE'S SOUND goes on the bus "eye"; it is never dulled
const eye = (f_) => { const b = BUS; to("eye"); f_(); to(b); }, ice = (n, t, db, len, o = {}) => eye(() => one(`fx:ice-${n}`, t, db, len, { on: true, fi: o.fi ?? 0.03, fo: Math.min(o.fo ?? 0.25, len / 2), pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, stop: o.stop ?? 0 }));
const live = (id, t, db, len, o = {}) => { const b = BUS; to("live"); one(id, t, db, len, { on: true, fi: o.fi ?? 0.03, fo: o.fo ?? 0.1, pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, stop: o.stop ?? 0 }); to(b); };
const child = (id, t, db, len, o = {}) => { const b = BUS; to("cry"); one(id, t, db, len, { fi: 0.01, fo: 0.1, ...o }); to(b); };
const ROOM = [["wind-window", 0], ["wind-chimney", 0], ["wind-howl", 2]], air = (a, b, db, o = {}) => wind(a, b, db, { src: ROOM, pre: "highpass=f=120,lowpass=f=1300,", ...o });
const candle = (a, b, db) => { const k = BUS; to("bed"); bed([["fire-crackle", 0], ["fire-crackle", 1]], a, b, db, { pre: "highpass=f=300,lowpass=f=6000,", fi: 0.02, fo: 0.02 }); to(k); };
const night = (a, b, db, o = {}) => wind(a, b, db, { src: [["crickets", 0], ["crickets", 1]], pre: "highpass=f=1200,lowpass=f=7000,", ...o });
const mama = (i, t, db, o = {}) => one(`fx:mama-${1 + (i % 4)}`, t, db, 0.3, { pre: rate(o.r ?? 0.94), fo: 0.12, p: o.p ?? 0, stop: o.stop ?? 0 }), bare = (i, t, db, o = {}) => one(`fx:bare-${1 + (i % 5)}`, t, db, 0.24, { pre: rate(o.r ?? 1.08), fo: 0.1, p: o.p ?? 0, stop: o.stop ?? 0 });
const SHIRT = "highpass=f=180,", W = (id, i) => TJ.lines[id].words[Math.min(i, TJ.lines[id].words.length - 1)][1];

// ==== 1: second 0.00: something wet turns under skin, right at the ear.  The last tenth of a second of the film leads into the very same movement
const LEAD = 0.1, LUMP = FX("lump"), LG = -3 - level(LUMP, "", LEAD, 1.2).peak, z1 = Q.split1 - 0.02;
to("eye"); { const L = Math.min(FI.lump.sec - LEAD, z1); add(LUMP, 0, `atrim=start=${LEAD}:duration=${L.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=out:st=${(L - 0.05).toFixed(3)}:d=0.05,volume=${LG.toFixed(2)}dB,volume='1-0.45*min(clip((t-${V0("L01", -0.05).toFixed(3)})/0.1,0,1),clip((${VE("L01", 0.1).toFixed(3)}-t)/0.15,0,1))':eval=frame`, 0.08); if (z1 - L > 0.2) add(LUMP, L - 0.15, `atrim=start=0.4:duration=${(z1 - L + 0.15).toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=0.15,volume=${LG.toFixed(2)}dB`, 0.08); }
to("loop"); add(LUMP, DUR - LEAD, `atrim=start=0:duration=${LEAD},asetpts=PTS-STARTPTS,afade=t=in:d=${LEAD}:curve=qsin,volume=${LG.toFixed(2)}dB`, 0.08); to("re"); rows.push(["fx:lump", "0.00", "-3"]);
candle(0, S(6), -44); air(0, S(6), -50, { fi: 0.02 });
cloth(Q.call1 + 0.35, -20, 0.4, { r: 1.1, p: -0.3 }); live("fx:child-1", Q.call1 + 0.16, -17, 0.28, { r: 1.05, p: -0.2 });
// split1: HIT ONE: wet tear (blow: the score); then the baby screams, until Mama speaks
eye(() => one("fx:split", Q.split1, 0, 1.0, { p: 0.05 })); hit("split1", Q.split1, "eye"); child("fx:scream-1", Q.scream1, -3, Math.min(1.95, V0("L03", -0.04) - Q.scream1 + FI["scream-1"].hit), { p: 0.05, stop: V0("L03", -0.02), fo: 0.12 }); hit("scream1", Q.scream1, "cry");
// ==== 2: she runs in, cloth, a hand on the door frame; the wet ball rolls; stop2: everything stops with it for .3 s
[-0.32, -0.08, 0.16].forEach((d, i) => { if (S(2, d) > Q.scream1) mama(i, S(2, d), -11, { r: 1.1, p: 0.5 - 0.2 * i }); }); cloth(Q.snatch2, -8, 0.55, { id: "cloth-flap", pre: "highpass=f=220,", p: 0.1 }); sharp("iz-cloth", Q.snatch2, -7, 0.4, { take: 2, p: 0.1 }); hit("snatch2", Q.snatch2, "slow"); one("body-fall", Q.snatch2 + 0.36, -15, 0.4, { take: 1, pre: "highpass=f=150,", p: -0.4 });
one("hand-pat", Q.grab2, -5, 0.3, { take: 1, pre: rate(0.75), p: 0.35 }); one("taps-wood", Q.grab2 + 0.012, -13, 0.3, { pre: rate(0.7) + "lowpass=f=2500,", p: 0.35, fo: 0.15 }); hit("grab2", Q.grab2);
eye(() => { const L = Q.stop2 - Q.roll2, r = Math.max(0.7, Math.min(1.4, 1.46 / L)); one("fx:wetroll", Q.roll2, -4, L, { on: true, fi: 0.01, fo: 0.012, pre: rate(r), p: "-0.5+0.6*clip((t-" + Q.roll2.toFixed(2) + ")/" + L.toFixed(2) + ",0,1)", stop: Q.stop2 }); }); hit("roll2", Q.roll2 + 0.03, "slow");
// ==== 3: a baby's heart, fast, small, light; the ice creaks as the veins grow; it swallows; slide3: the lid slides down, wet
{ const a = S(3, 0.05), z = S(4) - 0.1; for (let t = a, i = 0; t < z; i++, t += 0.4) heart(i, t, -15, 0.13, { r: 1.7, pre: "highpass=f=90," }); hit("baby's heart", a, "heart"); }
ice(1, Q.veins3[0], -8, 1.9, { p: -0.1, stop: Q.veins3[1] + 0.1 }); ice(2, Q.veins3[1], -6, 2.4, { p: 0.1, stop: S(4, 0.03) }); hit("veins3.1", Q.veins3[0] + 0.05, "slow"); hit("veins3.2", Q.veins3[1] + 0.05, "slow");
one("fx:skin-1", Q.thumb3, -17, 0.45, { p: 0.15 }); eye(() => { one("fx:gulp-1", (Q.veins3[0] + Q.veins3[1]) / 2, -9, 0.7, { p: 0.05 }); one("fx:wetroll", Q.slide3, -9, 0.75, { on: true, fi: 0.03, pre: rate(0.72), fo: 0.25, p: 0.1, stop: S(4, 0.03) }); }); hit("slide3", Q.slide3 + 0.05, "slow"); cloth(S(3, 0.5), -25, 0.6, { r: 0.8, p: -0.3 });
// ==== 4: her heart alone; cloth as the hand goes behind her back
{ const a = S(4, 0.12), z = S(5) - 0.35; for (let t = a, i = 0; t < z; i++, t += 0.76) heart(i, t, -8, 0.25, {}); hit("her heart", a, "heart"); } cloth(Q.hide4 - 0.05, -17, 0.8, { r: 0.8, p: 0.1 }); hit("hide4", Q.hide4, "slow");
// ==== 5: an egg on skin, to and fro, faster and faster; the shell hisses as it goes black; it bursts
{ const [a, z0] = Q.egg5, z = Math.min(z0 + 0.2, Q.crack5 - 0.05); let t = a, i = 0; while (t < z - 0.06) { const u = (t - a) / (z - a), L = 0.6 - 0.36 * u; one(`fx:egg-${1 + (i % 5)}`, t, -13 + 7 * u, L, { on: true, fi: 0.02, fo: 0.08, pre: rate(0.92 + 0.4 * u), p: i % 2 ? 0.3 : -0.3, stop: Q.crack5 - 0.03 }); t += L * 0.86; i++; } hit("egg5", a + 0.05, "slow"); }
one("iz-flamehiss", Q.black5 + 0.12, -14, Q.crack5 - Q.black5 + 0.2, { pre: "highpass=f=1500,", fo: 0.05, stop: Q.crack5 - 0.012, p: 0.05 }); hit("black5", Q.black5 + 0.1, "slow"); ice(5, Q.black5, -14, 0.6, { stop: Q.crack5 - 0.02 });
one("fx:eggburst", Q.crack5, 0, 1.25, { p: 0 }); hit("crack5", Q.crack5); one("fx:mouth-2", Q.crack5 + 0.62, -17, 0.12, { p: 0.4 }); one("fx:mouth-4", Q.crack5 + 0.8, -20, 0.12, { p: 0.5 }); cloth(Q.crack5 + 0.3, -20, 0.4, { r: 1.1, p: 0.3 }); if (S(6) - Q.crack5 > 1.05) bare(1, S(6) - 0.45, -18, { p: -0.3 });
// ==== 6: night air, crickets, people murmur (no word in it); three soft slaps of a hand on skin
night(S(6), Q.door7, -38, { fi: 0.02, fo: 0.02 }); air(S(6), Q.door7, -45, { fi: 0.02, fo: 0.02 }); wind(S(6), S(7, 0.6), -31, { src: [["fx:murmur", 0]], pre: "", fi: 0.05, fo: 0.4, p: 0.35 });
[0.05, 0.3, 0.52, 0.86].forEach((d, i) => one(`fx:earth-${1 + (i % 3)}`, S(6, d), -16, 0.25, { p: 0.6 - 0.15 * i })); Q.touch6.forEach((t, i) => { one("hand-pat", t, -3 - i, 0.35, { take: i, pre: rate(0.92), p: 0.1 }); hit(`touch6.${i + 1}`, t); cloth(t - 0.16, -23, 0.3, { r: 1.05, p: 0.35 }); child("fx:whimper-b", t + 0.36, -19, 0.28, { p: 0.05 }); });
// ==== 7: iron, two steps on tile, then on earth, out into the dark; the heavy door bangs
one("fx:hook", Q.hook7, -3, 0.9, { p: 0.3 }); hit("hook7", Q.hook7); one("fx:lantern-creak", Q.hook7 + 0.32, -12, 0.85, { p: 0.5 }); one("fx:lantern-creak", Q.hook7 + 0.95, -19, 0.8, { p: 0.7, pre: rate(1.1), stop: Q.door7 + 0.2 });
Q.steps7.forEach((t, i) => { mama(i, t, -8, { r: 0.88, p: 0.35 + 0.15 * i }); hit(`steps7.${i + 1}`, t); }); { const t0 = Q.steps7.at(-1); for (let i = 0; i < 5; i++) one(`fx:earth-${1 + (i % 3)}`, t0 + 0.26 * (i + 1), -13 - 3 * i, 0.25, { p: 0.7, pre: `lowpass=f=${t0 + 0.26 * (i + 1) > Q.door7 ? 900 : 5000},` }); }
one("fx:doorbang", Q.door7, 0, 1.25, { p: 0.35 }); hit("door7", Q.door7); cloth(Q.door7 + 0.35, -20, 0.5, { r: 0.8, p: -0.1 });
// from here on inside, the door shut: the crickets only through the wood
const inside = (a, b, db = -50) => { candle(a, b, -46); air(a, b, db, { fi: 0.02, fo: 0.02 }); night(a, b, -52, { pre: "highpass=f=900,lowpass=f=2400,", fi: 0.02, fo: 0.02 }); };
inside(Q.door7, Q.day9[0]);
// ==== 8: Mama's steps up and down on tile, a child's quick ones beside them; pull8: cloth slips out of a hand; then only the big steps go on
Q.steps8.forEach((t, i) => { const pan = 0.45 * Math.sin(i * 0.8); mama(i, t, -9, { p: pan }); hit(`steps8.${i + 1}`, t); if (t < F(8, "B", -0.2)) { bare(2 * i, t + 0.13, -17, { p: pan - 0.2 }); bare(2 * i + 1, t + 0.32, -18, { p: pan - 0.2 }); } });
cloth(Q.pull8, -7, 0.5, { id: "vl-sheet-slide", pre: "atrim=start=0.6,asetpts=PTS-STARTPTS,highpass=f=300,", p: -0.05 }); sharp("iz-cloth", Q.pull8, -8, 0.32, { take: 3, p: -0.05 }); hit("pull8", Q.pull8, "slow"); { const end = Q.day9[0] - 0.05; for (let t = Q.pull8 + 0.42, i = 0; t < end; t += 0.44, i++) mama(i + 1, t, -10 - 1.3 * i, { p: 0.15 + 0.15 * i }); }
// ==== 9: night, day, night: cicadas and a cock far off; a straw chair; a dog, far away; her arm goes slack; from now on Mama breathes in her sleep
{ const [a, b] = Q.day9; wind(a, b, -31, { src: [["cicada", 0]], pre: "highpass=f=1500,", fi: 0.12, fo: 0.12 }); one("rooster-real", a + 0.42, -17, 1.6, { take: 1, pre: "highpass=f=400,lowpass=f=2600,aecho=0.8:0.6:190|370:0.3|0.18,", p: 0.6, fo: 0.6, stop: b + 0.25 }); hit("day9", a + 0.1, "slow"); inside(b, DUR, -52); }
one("fx:creak-2", Q.sit9, -9, 0.55, { on: true, fi: 0.02, p: 0.05 }); one("fx:creak-4", Q.sit9 + 0.42, -15, 0.38, { p: 0.05 }); one("dry-rustle", Q.sit9 + 0.05, -19, 0.6, { on: true, fi: 0.05, p: 0.05 }); hit("sit9", Q.sit9 + 0.05, "slow"); cloth(Q.sit9 - 0.1, -20, 0.6, { r: 0.8 });
one("fx:dog", Q.dog9 + 0.3, -20, 1.7, { p: 0.65, pre: "aecho=0.8:0.6:240|430:0.35|0.2,", fo: 0.4 }); hit("dog9", Q.dog9 + 0.3, "slow"); one("fx:dog-b", Q.drop9 + 0.2, -27, 1.8, { p: 0.7, pre: "lowpass=f=1400,aecho=0.8:0.6:240|430:0.35|0.2,", fo: 0.5 }); cloth(Q.drop9, -19, 0.7, { r: 0.75, p: 0.1 });
{ const end = Q.tug15 - 0.4; for (let t = Q.drop9 + 0.5, i = 0; t < end; t += 3.1, i++) one("breath-slow", t, -27, 2.6, { take: i % 2, on: true, fi: 0.3, fo: 0.6, pre: "lowpass=f=2200,", p: 0.3, stop: end }); }
// ==== 10: bare feet in the door; THE WORLD GOES UNDER; it blinks sideways: the needles lock, they part
bare(0, S(10, 0.2), -20, { r: 1.0, p: -0.4 }); bare(3, S(10, 0.55), -22, { r: 1.0, p: -0.35 }); eye(() => { one("fx:teeth-lock", Q.blink10[0], -4, 0.33); one("fx:teeth-part", Q.blink10[1], -8, 0.4); }); hit("blink10 lock", Q.blink10[0], "eye"); hit("blink10 part", Q.blink10[1], "eye"); ice(5, Q.blink10[0] + 0.06, -19, 0.38, { r: 1.1 });
one("hand-pat", Q.hold10, -11, 0.3, { take: 1, pre: rate(0.7), p: -0.4 }); live("fx:girl-breath-1", Q.hold10 + 0.1, -20, 1.0, { p: -0.35, r: 1.08 });
// ==== 11: tiptoe on tile (dull); her breath stays near.  Between the phrases of the eye: tiny wet clicks of a mouth
Q.tiptoe11.forEach((t, i) => { bare(i + 1, t, -2, { r: 1.0, p: -0.35 + 0.15 * i }); hit(`tiptoe11.${i + 1}`, t); }); live("fx:girl-breath-2", VE("L17", 0.12), -19, Math.max(0.35, S(12, 0.2) - VE("L17")), { p: -0.3, r: 1.08 });
eye(() => EYES.forEach((id) => { const v = TJ.lines[id].voiced; one("fx:mouth-1", V0(id, -0.11), -20, 0.12, { p: 0.06 }); v.slice(1).forEach(([a], i) => { const b = v[i][1]; if (a - b > 0.14) { one(`fx:mouth-${1 + ((i + 1) % 4)}`, b + 0.45 * (a - b), -18, 0.12, { p: -0.06 }); if (a - b > 0.3) one(`fx:mouth-${1 + ((i + 2) % 4)}`, a - 0.06, -22, 0.1, { p: 0.08 }); } }); one("fx:mouth-3", VE(id, 0.12), -19, 0.12, { p: 0.04 }); }));
// ==== 12: only the violin.  Her breath as she looks from the eye to the real Mama
live("fx:girl-breath-1", Q.turn12, -22, 0.95, { p: -0.3, r: 1.1 });
// ==== 13, 14: her voice, the guitar, breath. The eye opens wider: thin ice, close and soft, three times, each a little longer; it swallows, small
cloth(S(13, 0.05), -24, 0.6, { r: 0.85, p: -0.2 }); { const [a, z] = Q.wide13, d = z - a; [[0, 1, 0.26], [0.34, 2, 0.28], [0.66, 3, 0.34]].forEach(([u, n, l], i) => ice(n, a + u * d, -19 + 2 * i, l * d, { p: 0.1, fi: 0.1, fo: 0.3 })); hit("wide13", a + 0.1, "slow"); eye(() => one("fx:gulp-2", a + 0.62 * d, -17, 0.7, { p: 0.08 })); }
one("fx:babybreath-1", S(13, 1.2), -25, 1.0, { on: true, p: 0.15 }); cloth(S(14, 0.25), -26, 0.7, { r: 0.8, p: 0.1 });
// ==== 15: something tugs at the sleeve: EVERYTHING breaks off. He breathes; he smiles: a tiny breath, almost a laugh
sharp("iz-cloth", Q.tug15, -11, 0.3, { take: 3, p: 0.05 }); hit("tug15", Q.tug15, "slow"); child("fx:babybreath-2", Q.breath15, -21, 1.0, { on: true, p: 0.1, stop: Q.smile15 - 0.05 }); child("fx:almost-laugh", Q.smile15, -7, 0.55, { p: 0.08 }); hit("smile15", Q.smile15, "slow"); live("fx:child-3", Q.smile15 + 0.95, -24, 0.34, { p: -0.2, r: 1.05 });
// ==== 16: she shakes the blanket; Mama starts up; push16; the chair falls: two bounces, a hard end
{ const [a, z] = Q.shake16; for (let t = a + 0.02, i = 0; t < z - 0.08; t += 0.2, i++) { sharp("iz-cloth", t, -6 - (i % 2), 0.2, { take: 2 + (i % 2), r: 0.9 + 0.05 * (i % 3), p: -0.15 + 0.1 * (i % 3) }); cloth(t, -12, 0.2, { id: "cloth-flap", pre: "highpass=f=250,", p: -0.1 }); } hit("shake16", a + 0.02, "slow"); one("fx:creak-2", Q.wake16, -10, 0.5, { p: 0.2 }); live("fx:child-3", Q.wake16 - 0.02, -16, 0.3, { r: 0.75, p: 0.25 }); }
cloth(Q.push16 - 0.02, -7, 0.4, { id: "cloth-flap", pre: "highpass=f=220," }); sharp("iz-cloth", Q.push16, -5, 0.3, { take: 2 }); hit("push16", Q.push16, "slow"); one("body-fall", Q.push16 + 0.27, -9, 0.45, { take: 3, pre: "highpass=f=130,", p: -0.4 }); one("hand-pat", Q.push16 + 0.31, -9, 0.3, { take: 1, p: -0.45 });
one("fx:chair", Q.chair16, 0, 0.7, { p: 0.3, fo: 0.015, stop: Q.silence17[0] - 0.002 }); hit("chair16", Q.chair16);
// ==== 17: SILENCE. One breath, held.  Her scream.  Nothing again: one breath, held
live("fx:child-1", Q.silence17[0] + Math.max(0.1, 0.45 * (V0("L24") - Q.silence17[0])), -21, 0.27, { r: 1.05, p: -0.2 }); live("fx:child-3", Q.silence17b[0] + 0.55, -24, 0.33, { r: 0.8, p: 0.25 });
// ==== 18: on her knees, cloth, a wrist
one("body-fall", Q.knees18, -9, 0.45, { take: 0, pre: "highpass=f=120,", p: 0.15 }); one("hand-pat", Q.knees18 + 0.09, -14, 0.3, { take: 1, pre: rate(0.65), p: 0.15 }); hit("knees18", Q.knees18, "slow"); cloth(Q.knees18 - 0.08, -14, 0.6, { r: 0.85, p: 0.1 }); cloth(F(18, "B", 0.1), -22, 0.6, { r: 1.0, p: -0.1 }); live("fx:girl-breath-2", VE("L26", 0.08), -20, 0.7, { p: -0.2, r: 1.1, stop: Q.touch19 + 0.2 });
// ==== 19: the finger lies on his skin: ALL stops; one breath; the teeth lock, thin ice is squeezed, wet, long; gone: a soft breath of air; he screams, healthy; and under it all the ice goes on, to the end of the picture
one("fx:skin-1", Q.touch19 + 0.02, -24, 0.3, { p: 0 }); hit("touch19", Q.touch19, "stop"); live("fx:girl-breath-1", Q.touch19 + 0.35, -17, 0.75, { p: -0.15, r: 1.08, stop: Q.lock19 - 0.03 });
eye(() => { const L = Q.gone19 - Q.lock19; one("fx:teeth-lock", Q.lock19, -2, 0.33); one("fx:squeeze", Q.lock19 + 0.02, -3, L - 0.02, { on: true, fi: 0.006, fo: 0.03, pre: rate(Math.max(0.6, Math.min(1.5, 0.74 / L))), stop: Q.gone19 }); }); hit("lock19", Q.lock19, "eye"); one("iz-breath-out", Q.gone19 + 0.02, -21, 0.7, { pre: "highpass=f=500,", fo: 0.4, stop: Q.open19 + 0.2 }); hit("gone19", Q.gone19, "slow");
child("fx:scream-2", Q.open19, -5, Math.min(2.1, V0("L27", -0.03) - Q.open19 + FI["scream-2"].hit), { stop: V0("L27", -0.02), fo: 0.3, p: 0.05 }); hit("open19", Q.open19, "cry"); eye(() => bed([["fx:icebed", 0]], Q.under19[0], Q.under19[1], -33, { fi: 0.3, fo: 0.05, p: 0.1 })); hit("under19", Q.under19[0] + 0.3, "slow");
one("fx:palm-slip", Q.wipe19, -14, 0.9, { on: true, fi: 0.03, p: 0.05 }); hit("wipe19", Q.wipe19, "slow"); cloth(F(19, "C", 0.05), -21, 0.7, { r: 0.8 }); one("fx:hook", Q.lantern19, -13, 0.7, { p: 0.4, pre: rate(0.92) }); hit("lantern19", Q.lantern19); one("fx:lantern-creak", Q.lantern19 + 0.5, -17, 0.85, { p: 0.5 }); [0.75, 1.3, 1.85, 2.4].forEach((d, i) => { const t = Q.lantern19 + d; mama(i, t, -17 - 2.5 * i, { r: 1.02, p: 0.45 + 0.12 * i }); });
// ==== 20: a hand goes out, cloth; the baby whimpers: the hand stops. Mama turns to him. At the very end, once, the ice
cloth(F(20, "B", 0.15), -23, 0.8, { r: 0.85, p: 0.1 }); child("fx:whimper", Q.whimper20, -13, 1.0, { on: true, fi: 0.02, p: 0.2 }); hit("whimper20", Q.whimper20 + 0.12, "slow"); cloth(Q.turn20, -20, 0.8, { r: 0.8, p: 0.2 }); live("fx:girl-breath-2", Q.turn20 + 0.35, -25, 0.9, { p: -0.25, r: 1.08 }); ice(5, E(20) - 0.82, -11, 0.8, { p: -0.1, r: 0.9, stop: E(20, 0.02) }); hit("creak at the end of 20", E(20) - 0.75, "slow");
// ==== 21: the same turning as in second 0; it splits, without a blow; THE WORLD GOES UNDER
eye(() => { const L = Q.split21 - Q.lump21 + 0.05; add(LUMP, Q.lump21, `atrim=start=${LEAD}:duration=${L.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=out:st=${(L - 0.04).toFixed(3)}:d=0.04,volume=${(LG - 2).toFixed(2)}dB`, -0.1); rows.push(["fx:lump", Q.lump21.toFixed(2), "-5"]); one("fx:split", Q.split21, -6, 1.0, { p: -0.08 }); }); hit("lump21", Q.lump21, "slow"); hit("split21", Q.split21, "eye");
live("fx:child-1", Q.split21 + 0.5, -20, 0.28, { p: -0.2, r: 1.05 }); live("fx:girl-breath-1", VE("L29", 0.15), -19, 0.8, { p: -0.2, r: 1.1 });
// ==== 22: two unsteady steps; a hand closes on nothing: cloth passes; thin ice, slow and long; one big step to the cradle
Q.step22.forEach((t, i) => { bare(i + 2, t, -9 - 2 * i, { r: 0.92, p: -0.3 + 0.2 * i }); hit(`step22.${i + 1}`, t); one("fx:skin-1", t + 0.09, -22, 0.35, { p: -0.3 + 0.2 * i }); }); cloth(Q.air22 - 0.1, -13, 0.6, { id: "vl-sheet-slide", pre: "atrim=start=0.6,asetpts=PTS-STARTPTS,highpass=f=300,", p: 0.15 }); hit("air22", Q.air22, "slow"); mama(1, Q.air22 + 0.05, -14, { p: 0.3 }); mama(2, Q.air22 + 0.55, -16, { p: 0.4 });
ice(4, Q.creak22 + 0.15, -6, Math.min(2.5, S(23, 0.3) - Q.creak22), { p: -0.05, r: 0.95 }); hit("creak22", Q.creak22 + 0.2, "slow"); live("fx:girl-breath-2", Q.creak22 + 0.9, -24, 0.9, { p: -0.2, r: 1.05 });
// ==== 23: only Mama's voice, the tune, the cradle on the tiles in time with it; look23: a last tiny creak; the string of the score; the guitar's last open string rings out
{ const B = SC.sung["23"].notes, end = Q.look23 + 0.2; let i = 0; const first = B[0][0]; for (let t = first - 0.75; t > S(23, 0.15); t -= 0.75) { one(`fx:creak-${i % 2 ? 4 : 5}`, t, -23, 0.4, { p: 0.35, pre: "lowpass=f=2600," }); i++; } for (const [t, , , k] of B) { if ((k !== 0 && k !== 3) || t > end) continue; one(`fx:creak-${k ? 4 : 5}`, t, k ? -23 : -21, 0.4, { p: 0.35, pre: "lowpass=f=2600," }); one("taps-wood", t + 0.03, -25, 0.25, { pre: rate(0.55) + "lowpass=f=900,", p: 0.35, fo: 0.12 }); i++; } }
ice(5, Q.look23, -15, 0.7, { p: 0, r: 1.05, fo: 0.35 }); hit("look23", Q.look23 + 0.05, "slow");
// ---- the holes: nothing but the room's air (and her breath, which stands in them on purpose)
const HOLES = [["17 before", Q.silence17[0], V0("L24") - 0.01], ["17 after", Math.max(Q.silence17b[0], VE("L24")), S(18)]].filter(([, a, b]) => b - a > 0.1);
const HUSH = [["2 it stops", Q.stop2, Q.stop2 + 0.3], ["15 it breaks off", Q.tug15 + 0.22, Q.breath15 - 0.01], ["19 touch", Q.touch19 + 0.02, Q.lock19 - 0.02]].filter(([, a, b]) => b - a > 0.05);
// ---- dull: 1 while the world lies under the pillow
const UNDER = [[Q.dull10, E(12) - 0.2], [Q.dull21[0], Q.dull21[1] - 0.2]], dullW = UNDER.map(([a, b]) => `min(clip((t-${a.toFixed(3)})/0.25,0,1),clip((${(b + 0.25).toFixed(3)}-t)/0.25,0,1))`).join("+");
const PILLOW = (f_, db) => `asplit=2[d1][d2];[d1]volume='1-(${dullW})':eval=frame[d3];[d2]lowpass=f=${f_},lowpass=f=${f_},volume='${lin(-db).toFixed(4)}*(${dullW})':eval=frame[d4];[d3][d4]amix=inputs=2:normalize=0`;

// ---- mix, master (the end is laid before the beginning, so that filters and limiter know the loop)
const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const gate = (H, ms = 0.008) => `asetnsamples=64,volume='${H.map(([, a, b]) => `(1-min(clip((t-${a.toFixed(3)})/${ms},0,1),clip((${b.toFixed(3)}-t)/${ms},0,1)))`).join("*")}':eval=frame`;
const stem = async (b) => { const a = bus.map((v, i) => (v === b ? i : -1)).filter((i) => i >= 0), out = `${TMP}/${b}.wav`; if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + { vo: ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2", wet: "", live: "", mus: `,${gate([...HOLES, ...HUSH])},${PILLOW(500, 8)}`, re: `,highpass=f=32,asoftclip=type=tanh:threshold=0.9,${gate([...HOLES, ...HUSH])},${PILLOW(500, 8)}`, eye: `,highpass=f=45,asoftclip=type=tanh:threshold=0.95,${gate([...HOLES, ...HUSH])}`, bed: `,${PILLOW(500, 8)}`, solo: `,${PILLOW(3200, 0)}`, song: `,${gate(HOLES)}`, heart: `,volume='${under(2)}':eval=frame,${gate([...HOLES, ...HUSH])},${PILLOW(500, 8)}`, cry: `,volume='${under(4)}':eval=frame,${gate(HOLES)},${PILLOW(500, 8)}`, loop: "" }[b] + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); await new Promise((ok, no) => execFile("ffmpeg", ["-v", "error", "-y", ...a.flatMap((i) => ["-threads", "1", "-i", ins[2 * i + 1]]), "-filter_complex_threads", "1", "-filter_complex_script", P, "-map", "[o]", ...O, out], { maxBuffer: 1 << 26 }, (e) => (e ? no(e) : ok()))); return out; };
const STEMS = ["vo", "live", "mus", "re", "bed", "song", "heart", "cry", "eye", "wet", "solo", "loop"], T0 = Date.now(), lap = (n) => process.env.LAP && console.error(n, ((Date.now() - T0) / 1000).toFixed(0), "s", process.uptime().toFixed(0));
writeFileSync(CACHE, JSON.stringify([...lv]));
lap("events+levels");
if (process.env.REUSE !== "1") { const todo = [...STEMS].sort((a, b) => bus.filter((v) => v === b).length - bus.filter((v) => v === a).length); await Promise.all([0, 1, 2].map(async () => { while (todo.length) await stem(todo.shift()); })); }      // three at a time, the big ones first
if (process.env.STEMS === "1") process.exit(0);
lap("stems");
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// THE TUNE DIP: under the narrator the song lies 10 dB under the voice; under the two sung lines it stays the song's other half, 5 dB under (a line without a take counts as -20 dB)
const HUMDIP = (() => { const xs = pcm(`${TMP}/song.wav`), xv0 = pcm(`${TMP}/vo.wav`), out = [];
  for (const id of ORDER) for (const [a, b] of TJ.lines[id].voiced) { const v = HAVE.includes(id) ? rms(xv0, a, b) : -20; let top = -200; for (let t = a; t < b - 0.01; t += 0.2) top = Math.max(top, rms(xs, t, Math.min(b, t + 0.4))); const d = top - (v - (SUNGL.includes(id) ? 5 : 10)); if (d > 0 && top > -70) out.push([a, b, d, id]); }
  return out; })();
const humVol = HUMDIP.length ? `volume='${HUMDIP.map(([a, b, d]) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - 0.2).toFixed(3)})/0.15,0,1),clip((${(b + 0.3).toFixed(3)}-t)/0.25,0,1)))`).join("*")}':eval=frame` : "anull";
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, by as much as THIS line needs, and a word that a blow falls on gets its own share (measured, up to five rounds); the crack above and the drum below step back only a third of it.
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 3])), WX = {}, rest = `${TMP}/rest.wav`;
const KEEP = [Q.crack5, Q.door7, Q.push16, Q.chair16], kept = (a, b) => KEEP.some((t) => a < t + 0.1 && b > t - 0.02);            // a word that such a blow falls on may lie less than 2.6 dB over it
// the steps back are drawn as curves (one for the band of the words, one for a third of it above and below) and multiplied in
const DIPS = () => [...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => [a, b, EXTRA[id], 0.06, 0.08])), ...Object.values(WX).map(([a, b, d]) => [a, b, d, 0.025, 0.025])];
const curve = (part, file) => { const n = Math.ceil((DUR + 0.05) * 44100), g = new Float32Array(n).fill(1); for (const [a, b, d, x, y] of DIPS()) { const lo = 1 - lin(-d * part), s = Math.max(0, a - x), e = b + y; for (let i = Math.max(0, Math.floor(s * 44100)); i < Math.min(n, e * 44100); i++) { const t = i / 44100; g[i] *= 1 - lo * Math.max(0, Math.min(1, (t - s) / (x * 0.8), (e - t) / (y * 0.8))); } }
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "f32le", "-ar", "44100", "-ac", "1", "-i", "-", "-af", "pan=stereo|c0=c0|c1=c0", "-c:a", "pcm_f32le", file], { input: Buffer.from(g.buffer) }); };
const carve = (n) => `acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}1][${n}3]amix=inputs=2:normalize=0[${n}4];[${n}2][11:a]amultiply[${n}5];[${n}4][12:a]amultiply[${n}6];[${n}5][${n}6]amix=inputs=2:normalize=0`;
let M = {}; for (let r = 0; r < 6; r++) {
  curve(1, `${TMP}/dip1.wav`); curve(0.33, `${TMP}/dip3.wav`); const P = `${TMP}/graph.txt`; writeFileSync(P, `[0:a]asplit=2[v][sc];[2:a][3:a][4:a][7:a][10:a]amix=inputs=5:normalize=0[m0];[m0][sc]sidechaincompress=threshold=0.03:ratio=1.7:attack=20:release=200:makeup=1[m1];[5:a]asetnsamples=128,${humVol},asplit=2[s][so];[so]${END}[hum];[m1][1:a][s][8:a]amix=inputs=4:normalize=0,acompressor=threshold=-10dB:ratio=2:attack=6:release=140:makeup=1,${carve("m")}[rc];[rc][6:a]amix=inputs=2:normalize=0,asplit=2[r][ro];[v][r][9:a]amix=inputs=3:normalize=0,${END}[out];[ro]${END}[rest]`);
  ff(...[...STEMS.slice(0, 11), "dip1", "dip3"].flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest, "-map", "[hum]", ...O, `${TMP}/hum.wav`);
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
console.log("under 6 dB:", rows_.filter((id) => M[id] < 6).join(" ") || "none", "| treble shelf (dB):", Object.entries(DULL).map(([k, v]) => `${k} ${v}`).join(" ") || "none", "| voices alone, full band:", rows_.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" "));
console.log("words less than 2 dB over the rest:", rows_.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
{ const r = rows_.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [id, over(allv, id) - rms(xh, a, b)])).filter(([, d]) => d < 60); console.log("the song under words, dB below the voice:", r.length ? r.sort((a, b) => a[1] - b[1]).map(([i, d]) => `${i} ${d.toFixed(1)}`).join("  ") : "no voices", "| dipped under:", HUMDIP.map((h) => `${h[3]} ${h[2].toFixed(0)}`).join(" ") || "none"); }
console.log("per shot, rms/peak | without voices:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB; without voices ${(rms(rf, 0, 3) + gain).toFixed(1)} / ${(rms(rf, 0, DUR) + gain).toFixed(1)}`);
// every sound is measured on its own stem (a note under a soft cloth sound would hide it). "stop" = how long until everything but the voice is 20 dB down (or at the room); "slow" = a sound without a sharp front: only its level
const HZ = 44100, SX = {}, sx = (b) => (SX[b] ??= pcm(`${TMP}/${b}.wav`, b === "re" ? ["-af", "highpass=f=200"] : [], HZ)), env = (a, t, n = a === SX.heart ? 529 : 132) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + n; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / n); };
const onset = (a, t, w = 0.03) => { let best = 0, at = 0, top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); const G = []; for (let d = -w; d <= w; d += 0.001) G.push([d, env(a, t + d) - env(a, t + d - 0.004)]); best = Math.max(...G.map((g) => g[1])); { const k = G.findIndex((g) => g[1] > 0.5 * best); at = G.slice(k, k + 5).reduce((x, y) => (y[1] > x[1] ? y : x))[0]; } return [Math.round(at * 1000) + 1, Math.round(dB(top) + gain)]; };
const rest44 = pcm(rest, [], HZ), rm = (t0, t1) => rms(rest44, t0, t1, HZ), downIn = (t) => { const ref = Math.max(rm(t - 0.12, t), -60); let d = 0; while (d < 0.3 && rm(t + d, t + d + 0.006) > ref - 20 && rm(t + d, t + d + 0.006) > -56) d += 0.002; return Math.round(d * 1000); };
const ho = HITS.filter((h) => !["stop", "slow"].includes(h[2])).map(([n, t, b]) => [n, t, ...onset(sx(b), t)]); console.log("hits: name@cue steepest rise ms (level dB):", ho.map(([n, t, d, l]) => `${n}@${t.toFixed(2)} ${d}(${l})`).join("  ")); console.log("hits over 15 ms:", ho.filter((h) => Math.abs(h[2]) > 15).map((h) => h[0]).join(", ") || "none", "| hits under -45 dB:", ho.filter((h) => h[3] < -45).map((h) => h[0]).join(", ") || "none");
const MU = pcm(`${TMP}/mus.wav`, ["-af", "highpass=f=200"], HZ), SG = pcm(`${TMP}/song.wav`, [], HZ); console.log("score blows (above 200 Hz), ms from the cue:", [["split1", Q.split1], ["crack5", Q.crack5], ["look6", Q.look6], ["push16", Q.push16], ["hide4", Q.hide4], ["open19", Q.open19]].map(([n, t]) => `${n} ${onset(MU, t)[0]}`).join("  "));
console.log("stops, ms until 20 dB down:", [["2 stop2, all but the voice", Q.stop2], ["5 the strings, crack5", Q.crack5 - 0.045, "mus"], ["7 the strings, door7", Q.door7, "mus"], ["12 the violin, back12", Q.back12, "solo"], ["15 the song, tug15", Q.tug15, "song"], ["16 the strings, chair16", Q.chair16, "mus"], ["19 touch19, music", Q.touch19, "mus"], ["20 the chord at the cut", S(21), "mus"]].map(([n, t, b]) => { if (!b) return `${n} ${downIn(t)} (${(rm(t - 0.1, t) + gain).toFixed(0)} -> ${(rm(t + 0.02, t + 0.1) + gain).toFixed(0)})`; const a = sx(b), r = rms(a, t - 0.1, t - 0.01, HZ); let d = -0.012; while (d < 0.3 && rms(a, t + d, t + d + 0.006, HZ) > r - 20) d += 0.002; return `${n} ${Math.round(d * 1000)}`; }).join("  "));
console.log("quiet places, dB in the finished mix:", [["2 it stops", Q.stop2 + 0.05, Q.stop2 + 0.28], ["15 after the tug", Q.tug15 + 0.25, Q.breath15], ["17 before the scream", Q.silence17[0] + 0.03, V0("L24") - 0.03], ["17 after", VE("L24") + 0.25, S(18) - 0.02], ["19 under the finger", Q.touch19 + 0.05, Q.lock19 - 0.03]].map(([n, a, b]) => b - a > 0.05 ? `${n} ${rms(fm, a, b).toFixed(0)}` : `${n} -`).join("  "));
{ const oct = (p, a, b, lo, hi) => { const x = pcm(p, ["-af", `highpass=f=${lo},lowpass=f=${hi}`]); return rms(x, a, b); }, R = rest; console.log("the pillow: everything but the voice above 1.5 kHz, before / under it (dB):", [["10", Q.dull10], ["21", Q.dull21[0]]].map(([n, t]) => `${n} ${(oct(`${TMP}/bed.wav`, t - 1, t - 0.05, 1500, 7000) + gain).toFixed(0)} / ${(oct(`${TMP}/bed.wav`, t + 0.3, t + 1.3, 1500, 7000) + gain).toFixed(0)}`).join("  ")); }
{ const ic = pcm(`${TMP}/eye.wav`), at = (a, b) => (rms(ic, a, b) + gain).toFixed(0); console.log("the ice, dB in the mix: 3", at(Q.veins3[0], S(4)), "| 13", at(Q.wide13[0], Q.wide13[1]), "| 19 under his scream", at(Q.open19 + 0.2, E(19) - 0.1), "| 20 end", at(E(20) - 0.8, E(20)), "| 22", at(Q.creak22 + 0.1, E(22)), "| 23", at(Q.look23, Q.look23 + 0.6)); }
console.log("the lullaby, notes:", Object.entries(SC.sung).map(([n, l]) => `${n}: ${l.notes.map(([t, m, , k]) => `${m}@${t.toFixed(2)}${k === 0 ? "|" : ""}`).join(" ")}`).join("  //  "), "| first two notes alone:", ["two notes 8", "two notes 20", "two notes 22"].map((k) => SC.keys[k].join("+")).join("  "));
{ const dr = SUNGL.filter((i) => HAVE.includes(i)).map((i) => `${i} voice ${(over(allv, i) + gain).toFixed(1)}, song under it ${(over(xh, i) + gain).toFixed(1)}`); console.log("sung lines:", dr.join(" | ") || "no takes yet"); }
{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places (80 ms):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
const f44 = pcm(mixPath, [], HZ, 2), nX = f44.length / 2; let jump = 0; for (let i = nX - 200; i < nX - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i]));
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nX - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 100 ms ${rms(fm, DUR - 0.1, DUR).toFixed(0)}, first 100 ms ${rms(fm, 0, 0.1).toFixed(0)}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));
