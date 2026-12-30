// Sound mix for "Snow White": voices + the score (sound/score.py) + real effects and air -> mix at the board's 1x clock, stereo. From Rozafa's mix.
// REBUILD after a new timing, from the repo root:  make-timing.py, then sound/score.py, then  nice -n 19 node storyboards/series/legend/snow-white/sw-mix.mjs [out.wav]
//   -> /mnt/project-files/videos/folklore-legend/snow-white/sound/mix-1x.wav; prints the checks; TABLE=1 prints every sound; REUSE=1 keeps the stems of the last run.
// Recordings: sound/fx (cut by sound/cuts.py, all CC0) and the shelf (CC0 recordings of FSD50K; a few generated effects of our own, assets/sfx/ai).
// Buses: vo | live (breaths) | mus (orch, harp, pulse) | solo (the cradle tune and its waltz) | stone (HER: lace, wax, palm) | re (other effects) | bed (rain, wind, fire).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/snow-white/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-sw/mix", VO = TEST ?? "out/legend-sw/vo"; mkdirSync(TMP, { recursive: true });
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
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2800:t=o:w=1.4:g=1.5,", LOW = "equalizer=f=250:t=o:w=1.4:g=-0.8,equalizer=f=2800:t=o:w=1.4:g=2.5,", EQ = { N: FULL, D: LOW };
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
BUS = "mus"; for (const [k, dip] of [["orch", 4], ["harp", 2], ["pulse", 3]]) add(`${D}sound/${k}.ogg`, 0, `volume='${(1 / SC.scale[k]).toFixed(4)}*${under(dip)}':eval=frame`, "st");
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
const live = (id, t, db, len, o = {}) => { const b = BUS; to("live"); one(id, t, db, len, { on: true, fi: o.fi ?? 0.03, fo: o.fo ?? 0.1, pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, stop: o.stop ?? 0 }); to(b); };
const ROOM = [["wind-window", 0], ["wind-chimney", 0], ["wind-howl", 2]], air = (a, b, db, o = {}) => wind(a, b, db, { src: ROOM, pre: "highpass=f=120,lowpass=f=1300,", ...o });
const lamp = (a, b, db) => { const k = BUS; to("bed"); bed([["fire-crackle", 0], ["fire-crackle", 1]], a, b, db, { pre: "highpass=f=300,lowpass=f=6000,", fi: 0.02, fo: 0.02 }); to(k); };

// ---- small tools of this film. HER SOUND (lace, wax, palm) goes on the bus "stone"
const her = (f_) => { const b = BUS; to("stone"); f_(); to(b); };
const lace = (n, t, db, len = 1.1, o = {}) => her(() => one(`fx:lace-${n}`, t - 0.02, db, len, { on: true, fi: 0.006, fo: Math.min(0.12, len / 3), pre: (o.r ? rate(o.r) : "") + (o.pre ?? "treble=g=-7:f=4500,"), p: o.p ?? 0, stop: o.stop ?? 0 }));
const drop = (t, db, p = 0) => her(() => one("water-plop", t, db, 0.3, { pre: rate(0.62) + "lowpass=f=1800,", p }));                    // a thick drop of wax
const tear = (i, t, db, len = 1.1, o = {}) => her(() => one(`fx:tear-${1 + (i % 4)}`, t, db, len, { on: true, fi: 0.05, fo: 0.2, pre: o.r ? rate(o.r) : "", p: o.p ?? 0, stop: o.stop ?? 0 }));
const palm = (n, t, z, db) => { her(() => one(`fx:${n}`, t + 0.06, db, 1.2, { on: true, fi: 0.02, fo: 0.3, p: -0.2, stop: z })); one("hand-pat", t, db + 5, 0.25, { pre: rate(0.85), p: -0.2 }); hit(`palm ${n}`, t); };
const RAIN = (a, b, db, o = {}) => wind(a, b, db, { src: [["rain-window", 0], ["rain-attic", 0]], pre: "highpass=f=420,lowpass=f=7000,", fi: 0.04, fo: 0.04, ...o });
const fire = (a, b, db) => wind(a, b, db, { src: [["fire-crackle", 0], ["fire-crackle", 1]], pre: "highpass=f=200,", fi: 0.02, fo: 0.02 });

// ==== 1 to 3: LACE. second 0.00 LOUD: the lace is pulled tight; three pulls, one harder than the other; wax drops
lace(1, 0.02, -1.5, 1.3); her(() => bed([["leather-rub", 0]], 0, S(2), -27, { fi: 0.004, fo: 0.05 })); hit("pull1", 0.0, "slow");
lace(3, Q.pull1[1], -4, 1.0, { p: 0.15 }); lace(4, Q.pull1[2], -3, 0.95, { p: -0.15, stop: S(2, 0.3) }); drop(S(1, 1.55), -17, 0.2); lace(5, S(2, 0.3), -12, 1.1); drop(S(2, 1.1), -20, -0.2);
lace(1, Q.pull3, -4, 1.3); drop(S(3, 0.5), -21, 0.25); fire(0, S(5, 1.0), -47); air(0, S(6), -50, { fi: 0.02 });
// ==== 4: young hands on wool.  5: the lace snaps tight, a breath stops, the picture goes dark: nothing else
one("hands-rub-real", S(4, 0.25), -27, 1.6, { on: true, fi: 0.1, pre: "lowpass=f=3500," }); drop(S(4, 1.9), -20, 0.2);
her(() => one("fx:lace-snap", Q.off5, -1, 0.7, { fo: 0.15 })); hit("off5", Q.off5, "slow"); live("fx:inhale", Q.off5 + 0.1, -9, 0.5, { fo: 0.02 });
lace(3, Q.pull5 - 0.4, -6, 1.2); lace(5, Q.pull5 + 0.35, -11, 1.1, { stop: S(6) }); heart(0, S(5, 1.35), -12, 0.24); heart(1, S(5, 2.1), -17, 0.27, { stop: S(6) });
// ==== 6: seven pairs of boots in the wood, a lantern rattle; her breath behind the wax
wind(S(6), S(7), -36, { src: [["wind-howl", 0], ["wind-gust", 0]], pre: "highpass=f=200,lowpass=f=2600,", fi: 0.02, fo: 0.03 });
for (let k = 0; k < 7; k++) one("run-dirt", S(6, 0.02 + 0.11 * k), -9 - 0.7 * k, 2.55 - 0.11 * k, { take: k % 3, on: true, fi: 0.05, fo: 0.1, pre: rate(0.82 + 0.05 * k), p: -0.7 + 0.12 * k, stop: S(7) });
for (let k = 0; k < 4; k++) one("keys-jingle", S(6, 0.3 + 0.55 * k), -24, 0.35, { on: true, fi: 0.02, pre: rate(0.8) + "highpass=f=900,", p: -0.4, stop: S(7) }); cloth(S(6, 0.2), -19, 1.1, { r: 0.8, p: 0.4 });
// ==== 7: one long breath in; fire
live("fx:inhale-long", Q.gasp7 - 0.02, -4, 1.6, { fo: 0.15 }); hit("gasp7", Q.gasp7 + 0.3, "slow"); fire(S(7), S(9), -40); air(S(7), S(9), -50); cloth(S(7, 1.9), -23, 0.7, { p: 0.2 }); one("fx:lace-2", S(7, 2.2), -22, 0.5, { on: true, p: 0.3 });
// ==== 8: the wooden bar falls into the iron
one("drawer-old", Q.bar8 - 0.02, -12, 0.55, { on: true, fi: 0.05, pre: rate(0.75), stop: Q.bar8 + 0.45 }); one("thump-wood", Q.bar8 + 0.44, -3, 0.6, { pre: rate(0.85) }); one("metal-clank", Q.bar8 + 0.45, -10, 0.7, { pre: rate(0.7) + "lowpass=f=5000," }); hit("bar8 falls", Q.bar8 + 0.44);
// ==== 9: the wax comes off: a long sticky tearing, threads; the shell is put down
air(S(9), S(11), -47, { fi: 0.05 }); { const [a, z] = Q.peel9; for (let k = 0; k < 4; k++) tear(k, a - 0.12 + k * (z - a) / 3.4, -6 - k, 1.2, { p: 0.1 * k, r: 0.92 + 0.05 * k }); one("flesh-squelch", a + 0.55, -14, 0.5, { pre: rate(0.7), p: 0.1 }); [0.1, 0.35, 0.8].forEach((d, i) => her(() => one(`fx:bit-${1 + i}`, z + d, -20, 0.12, { p: 0.2 * i }))); drop(z + 0.5, -17, -0.3); drop(z + 1.05, -20, 0.3); hit("peel9", a, "slow"); }
// ==== 10 and 27: a palm slaps wet glass and is dragged over it
palm("palm", Q.palm10, S(11), -11);
// ==== 11: he snores, wind in the chimney.  12: two cups, very quietly
one("snore-man", S(11, 0.1), -15, 1.9, { on: true, fi: 0.2, fo: 0.3, p: -0.45 }); one("snore-man", S(11, 2.35), -17, 1.8, { take: 1, on: true, fi: 0.2, fo: 0.3, p: -0.45 }); fire(S(11), S(13), -42); wind(S(11), S(14), -41, { src: [["wind-chimney", 1], ["wind-chimney", 0]], pre: "highpass=f=150,lowpass=f=2200," });
one("floorboards", Q.nod11 + 0.6, -22, 0.6, { p: 0.3 }); one("snore-man", S(12, 0.1), -24, 2.2, { take: 1, on: true, fi: 0.2, fo: 0.3, p: -0.4, stop: S(13) });
one("fx:cup-1", Q.cup12[0], -13, 0.4, { p: -0.1 }); one("fx:cup-2", Q.cup12[1], -8, 0.5, { p: 0.15 }); hit("cup12", Q.cup12[1]);
// ==== 13: knock, knock, knock; the bar slides out; the door; something wet and heavy bends down
Q.knock13.forEach((t, i) => { one("fx:knock", t, -4 + 0.5 * i, 0.3, { pre: rate(0.8), p: -0.5 }); hit(`knock13.${i + 1}`, t); });
one("drawer-old", Q.bar13[0], -13, 1.0, { take: 0, on: true, fi: 0.1, pre: rate(0.62), stop: Q.bar13[1] + 0.05 }); one("metal-clank", Q.bar13[1] - 0.05, -17, 0.4, { pre: rate(0.75), stop: Q.open13 + 0.1 });
one("door-creak-real", Q.open13, -13, 1.5, { on: true, fi: 0.02, pre: rate(0.88), p: 0.2, stop: S(14) }); wind(Q.open13, S(14), -31, { src: [["wind-howl", 1], ["wind-window", 0]], pre: "highpass=f=180,lowpass=f=3000,", fi: 0.15 }); tear(1, Q.open13 + 0.75, -10, 1.2, { r: 0.8, p: 0.1 }); drop(Q.open13 + 1.3, -14); drop(Q.open13 + 1.9, -17);
// ==== 14: a comb through long hair, stroke after stroke (the picture's own strokes)
fire(S(14), S(15), -42); air(S(14), S(16), -51);
{ const st = []; for (let t = S(14); t < F(14, "B"); t += 1 / 0.62) st.push([t, 1.2]); for (let t = F(14, "B"); t < VE("L14") + 0.3; t += 1 / 0.55) st.push([t, 1.35]); st.forEach(([t, l], i) => one(`fx:comb-${1 + (i % 4)}`, t + 0.05, -11, 1.0, { on: true, fi: 0.05, fo: 0.2, p: 0.25, pre: rate(0.9) })); hit("comb14", S(14, 0.2), "slow"); } drop(V0("L15") - 0.3, -20, 0.2);
// ==== 15: the push of the comb; her sleeve slides; the cup falls over, rolls, and stops at his boot. NOTHING else: no music
one("fx:tear-4", Q.push15, -16, 0.4, { pre: rate(1.3) }); live("fx:inhale", Q.push15 + 0.02, -10, 0.5, { fo: 0.02 }); cloth(Q.push15 + 0.35, -18, 0.6, { r: 0.8 });
one("fx:cup-1", Q.cup15[0] - 0.1, -4, 0.4); one("fx:roll", Q.cup15[0], -5, 1.0, { on: true, fi: 0.01, p: 0.1, stop: Q.cup15[1] - 0.03 }); one("fx:cup-2", Q.cup15[1], -5, 0.45, { pre: rate(0.8), p: 0.2 }); hit("cup stops", Q.cup15[1]); one("snore-man", F(15, "B"), -27, 0.5, { take: 1, on: true, fi: 0.1, p: -0.2 }); live("fx:inhale", Q.eyes15, -15, 0.45, { r: 0.7, fo: 0.05, p: -0.1 });
// ==== 16: the comb flies into the fire
fire(S(16), S(17), -36); one("fx:whip", S(16, 0.32), -20, 0.5, { p: 0.2 }); one("fire-whoosh", Q.fire16, -5, 1.2, { p: 0.5 }); one("sizzle", Q.fire16 + 0.02, -9, 1.4, { p: 0.5, fo: 0.6 }); hit("fire16", Q.fire16);
// ==== 17: rain from here to 23; hammer; nails come out of the wood, one after the other
wind(S(17), F(17, "B"), -24, { src: [["rain-leaves", 0], ["rain-window", 0]], pre: "highpass=f=140,", fi: 0.02, fo: 0.02 }); RAIN(F(17, "B"), S(20), -36); RAIN(S(20), S(21), -40); RAIN(S(21), S(23, 0.1), -36); wind(S(23) - 0.1, S(24), -35, { src: [["rain-leaves", 0]], pre: "highpass=f=300,lowpass=f=4200,", fi: 0.2, fo: 0.05 });   // rain on a roof alone was heard as a rattling machine (Gemini, 30 Dec)

Q.nail17.filter((t) => t < F(17, "B") + 0.02).forEach((t, i) => { one("hammer-nail", t, -2.5 - (i % 2), 0.35, { take: 1, p: 0.15 }); one("thump-wood", t, -8, 0.3, { pre: rate(0.8) }); hit(`nail17.${i + 1}`, t); });
[0].forEach((d, i) => { const t = Q.out17 + d; if (t > S(18) - 0.5) return; one("hinge-squeal", t, -18, 0.42, { on: true, fi: 0.03, fo: 0.12, pre: rate(0.85) + "highpass=f=250,lowpass=f=4500,", p: -0.4 }); one("fx:bit-2", t + 0.44, -15, 0.12, { p: -0.4 }); one("coin-wood", t + 0.7, -21, 0.3, { p: -0.3 }); });
// ==== 18: the knife goes through the apple; the bite of the white half
one("fx:knife-1", Q.cut18 - 0.12, -7, 0.4); one("knife-board", Q.cut18 + 0.1, -9, 0.25, { on: true, pre: rate(0.9), fo: 0.1 }); one("thump-wood", Q.cut18 + 0.1, -10, 0.25); hit("cut18", Q.cut18 + 0.1, "slow"); one("fx:bite", Q.bite18, -4, 0.8, { on: true, fi: 0.005, pre: rate(0.92) }); hit("bite18", Q.bite18 + 0.04, "slow"); drop(S(18, 0.5), -19, -0.2); drop(E(18, -0.9), -18, 0.2); 
// ==== 20: THE WAX CRACKS: one deep blow without music, then pieces fall.  21: the other half slides off her face; a hand wipes
her(() => { one("fx:crack-1", Q.crack20[0], -2, 0.42, { fo: 0.3 }); one("fx:crack-2", Q.crack20[1], -0.5, 0.55, { fo: 0.4 }); one("fx:bit-1", Q.crack20[0] + 0.7, -13, 0.12, { p: -0.2 }); one("fx:bit-3", Q.crack20[1] + 0.75, -15, 0.12, { p: 0.25 }); });
hit("crack20.1", Q.crack20[0], "stone"); hit("crack20.2", Q.crack20[1], "stone"); tear(3, Q.slide21 - 0.05, -12, 1.2, { r: 0.8, p: 0.4 }); one("splat", Q.slide21 + 0.62, -13, 0.5, { pre: rate(0.7), p: 0.4 }); one("hands-rub-real", Q.wipe21, -22, 1.2, { on: true, fi: 0.1, pre: "lowpass=f=3500,", p: 0.3 }); live("fx:inhale", S(21, 0.2), -21, 0.5, { r: 0.85, p: 0.4 });
// ==== 22: rain only; the fingertip on the apple.  23: a bite; two tugs of cloth; the apple rolls, drops
one("iz-handlaid", Q.push22 - 0.05, -21, 0.5); one("fx:bite", Q.bite23, -7, 0.8, { on: true, fi: 0.005 }); hit("bite23", Q.bite23 + 0.04, "slow"); Q.tug23.forEach((t, i) => cloth(t, -17 + 2 * i, 0.4, { r: 0.85, p: 0.2 })); one("body-fall", Q.tug23[1] + 0.1, -13, 0.5, { pre: "lowpass=f=1600,", p: -0.2 });
one("thump-wood", Q.roll23, -19, 0.2, { p: 0.2 });
// ==== 24 (ending A): A winter wind over the glass, snow; it turns into leaves.  B seven pairs of boots in leaves (two steps a second), the poles creak; a root, he stumbles, the box knocks and rings; the bit of apple hits the glass.  C one long breath in
{ const b = F(24, "B"), c = F(24, "C"), tr = Q.trip24; wind(S(24), b, -31, { src: [["winter-wind", 0], ["wind-window", 0]], pre: "highpass=f=150,lowpass=f=4000,", fi: 0.02, fo: 0.3 }); wind(b - 0.7, S(30, 0.12), -33, { src: [["wind-leaves", 0]], pre: "highpass=f=300,", fi: 0.6, fo: 0.35 });
  let i = 0; for (let t = Math.ceil(b * 2) / 2; t < tr - 0.05; t += 0.5, i++) for (let k = 0; k < 3; k++) one("step-grass", t + 0.05 * k, -10 - 2 * k, 0.3, { take: (i * 3 + k) % 8, fo: 0.12, pre: rate(0.7 + 0.07 * k), p: [-0.3, 0.2, 0.45][k], stop: tr + 0.1 });
  one("house-creak", b + 0.2, -19, 1.6, { on: true, fi: 0.1, pre: rate(0.9), p: 0.1, stop: tr }); one("fx:bit-2", tr, -10, 0.12, { p: 0.4 }); one("body-fall", tr + 0.12, -9, 0.4, { p: 0.4, pre: rate(1.1) }); one("thump-wood", tr + 0.2, -5, 0.3, { pre: rate(0.75), p: 0.1 }); one("s2-ring", tr + 0.2, -19, 0.9, { on: true, fi: 0.004, pre: rate(0.7), fo: 0.4 }); hit("trip24", tr + 0.2, "slow");
  live("fx:inhale-long", c + 0.02, -7, 0.6, { r: 1.1, fo: 0.05 }); one("splat", Q.spit24, -12, 0.3, { pre: rate(1.3) }); one("fx:bit-3", Q.spit24 + 0.35, -15, 0.12); hit("spit24", Q.spit24); }
// ==== 30: the very same three knocks as in 13, now on Mama's own door; the bar; the same creak; the night comes in, seven lanterns
air(S(30, -0.2), S(25), -43, { fi: 0.2 }); lamp(S(30), Q.open30, -47);
Q.knock30.forEach((t, i) => { one("fx:knock", t, -4 + 0.5 * i, 0.3, { pre: rate(0.72), p: -0.4 }); one("thump-wood", t, -13, 0.25, { pre: rate(0.6), p: -0.4 }); hit(`knock30.${i + 1}`, t); });
one("drawer-old", Q.bar30[0], -13, 0.8, { on: true, fi: 0.08, pre: rate(0.62), stop: Q.bar30[1] + 0.05 }); one("metal-clank", Q.bar30[1] - 0.05, -17, 0.4, { pre: rate(0.75), stop: Q.open30 + 0.1 });
one("door-creak-real", Q.open30, -13, 1.5, { on: true, fi: 0.02, pre: rate(0.8), p: 0.2, stop: Q.piece30 + 0.2 }); wind(Q.open30, S(25), -33, { src: [["wind-howl", 1], ["wind-window", 0]], pre: "highpass=f=180,lowpass=f=3000,", fi: 0.15 }); live("fx:inhale", Q.open30 + 0.6, -11, 0.45, { r: 0.92, fo: 0.03, p: -0.4 });
for (let k = 0; k < 3; k++) one("keys-jingle", Q.open30 + 0.5 + 0.6 * k, -27, 0.3, { on: true, fi: 0.02, pre: rate(0.8) + "highpass=f=900,", p: 0.1, stop: S(25) });
// ==== 25: glowing iron: it hisses, tongs, coals; dwarfs hold her fast
wind(S(25), S(27), -33, { src: [["coals", 0], ["fire-big", 0]], pre: "highpass=f=120,", fi: 0.03, fo: 0.03 }); one("fx:quench", S(25, 0.05), -15, 1.2, { on: true, fi: 0.04, fo: 0.8, p: -0.2 }); one("fx:quench", V0("L26", 0.9), -14, 1.9, { on: true, fi: 0.4, fo: 0.4, pre: rate(0.85), p: -0.1, stop: S(26) }); one("metal-clank", S(25, 0.12), -17, 0.5, { pre: rate(1.1), p: -0.3 }); cloth(S(25, 0.3), -17, 0.6, { r: 0.8, p: 0.3 }); one("chair-drag", S(25, 0.6), -17, 0.6, { on: true, p: 0.3 }); hit("shoe25", S(25, 0.1), "slow");
// ==== 26: IRON ON STONE on every step of the shadow (4.4 a second), the first of three heavy; it breaks off with the fiddle
SC.beats26.forEach((t, i) => { const h = i % 3 === 0; if (h) one("metal-clank", t, -10, 0.24, { pre: rate(h ? 0.62 : 0.8 + 0.06 * (i % 2)) + "lowpass=f=6000,", fo: 0.1, p: i % 2 ? 0.25 : -0.25, stop: Q.dance26[1] }); if (h) one("rock-scrape", t + 0.02, -17, 0.2, { on: true, pre: rate(0.9), stop: Q.dance26[1] }); if (h) one("thump-wood", t, -9, 0.2, { pre: rate(0.7), stop: Q.dance26[1] }); if (i % 6 === 0) one("sizzle", t, -17, 0.5, { stop: Q.dance26[1], p: -0.2 }); }); hit("first step 26", SC.beats26[0]);
air(Q.dance26[1] + 0.05, S(28), -47, { fi: 0.1 }); one("metal-clank", Q.dance26[1] - 0.03, -15, 1.4, { pre: rate(0.5) + "lowpass=f=2200,apad=pad_dur=1.2,aecho=0.85:0.75:83|149|233|347:0.5|0.4|0.3|0.2,", fo: 0.9 });
// ==== 27: the palm again.  28, 29: the very same lace as in 1; the last creak rings out under the last picture
palm("palm", Q.palm27, S(28), -11); fire(S(28), DUR, -45); air(S(28), DUR, -51);
lace(1, Q.pull28[0], -6, 1.3); lace(4, Q.pull28[1], -7, 1.0, { p: -0.15 }); lace(3, S(29, 0.05), -13, 0.6); cloth(S(29, 0.1), -20, 0.8, { r: 0.6 });
lace(5, Q.wind29[0] - 0.15, -10, 1.1); her(() => one("fx:lace-long", Q.wind29[1], -6, 2.4, { on: true, fi: 0.01, fo: 0.5, pre: "atrim=0:0.75,treble=g=-7:f=4500,volume='exp(-3*t)':eval=frame,apad=pad_dur=1.6,aecho=0.9:0.8:67|113|179|263|389:0.5|0.42|0.34|0.26|0.18,", stop: DUR })); hit("wind29", Q.wind29[1] + 0.02, "slow");
to("loop"); add(FX("lace-1"), DUR - 0.1, "atrim=start=0:duration=0.1,volume=-90dB", 0); to("re");
const HOLES = [["23 only rain, score", S(23, 0.1), S(24)]], HUSH = [["never", DUR + 1, DUR + 2]];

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
const KEEP = [Q.fire16], kept = (a, b) => KEEP.some((t) => a < t + 0.1 && b > t - 0.02);            // a word that such a blow falls on may lie less than 2.6 dB over it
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
console.log("under 6 dB:", rows_.filter((id) => M[id] < 6).join(" ") || "none", "| treble shelf (dB):", Object.entries(DULL).map(([k, v]) => `${k} ${v}`).join(" ") || "none", "| voices alone, full band:", rows_.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" "));
console.log("words less than 2 dB over the rest:", rows_.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
{ const r = rows_.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [id, over(allv, id) - rms(xh, a, b)])).filter(([, d]) => d < 60); console.log("the lullaby under words, dB below the voice:", r.length ? r.sort((a, b) => a[1] - b[1]).map(([i, d]) => `${i} ${d.toFixed(1)}`).join("  ") : "no voices", "| dipped under:", HUMDIP.map((h) => `${h[3]} ${h[2].toFixed(0)}`).join(" ") || "none"); }
console.log("per shot, rms/peak | without voices:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB; without voices ${(rms(rf, 0, 3) + gain).toFixed(1)} / ${(rms(rf, 0, DUR) + gain).toFixed(1)}`);
// every sound is measured on its own stem (a note under a soft cloth sound would hide it). "stop" = how long until everything but the voice is 20 dB down (or at the room); "slow" = a sound without a sharp front: only its level
const HZ = 44100, SX = {}, sx = (b) => (SX[b] ??= pcm(`${TMP}/${b}.wav`, b === "re" ? ["-af", "highpass=f=200"] : [], HZ)), env = (a, t, n = a === SX.heart ? 529 : 132) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + n; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / n); };
const onset = (a, t, w = 0.03) => { let best = 0, at = 0, top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); const G = []; for (let d = -w; d <= w; d += 0.001) G.push([d, env(a, t + d) - env(a, t + d - 0.004)]); best = Math.max(...G.map((g) => g[1])); { const k = G.findIndex((g) => g[1] > 0.5 * best); at = G.slice(k, k + 5).reduce((x, y) => (y[1] > x[1] ? y : x))[0]; } return [Math.round(at * 1000) + 1, Math.round(dB(top) + gain)]; };
const rest44 = pcm(rest, [], HZ), rm = (t0, t1) => rms(rest44, t0, t1, HZ), downIn = (t) => { const ref = Math.max(rm(t - 0.12, t), -60); let d = 0; while (d < 0.3 && rm(t + d, t + d + 0.006) > ref - 20 && rm(t + d, t + d + 0.006) > -56) d += 0.002; return Math.round(d * 1000); };
const ho = HITS.filter((h) => !["stop", "slow"].includes(h[2])).map(([n, t, b]) => [n, t, ...onset(sx(b), t)]); console.log("hits: name@cue steepest rise ms (level dB):", ho.map(([n, t, d, l]) => `${n}@${t.toFixed(2)} ${d}(${l})`).join("  ")); console.log("hits over 15 ms:", ho.filter((h) => Math.abs(h[2]) > 15).map((h) => h[0]).join(", ") || "none", "| hits under -45 dB:", ho.filter((h) => h[3] < -45).map((h) => h[0]).join(", ") || "none");
{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places (80 ms):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
const f44 = pcm(mixPath, [], HZ, 2), nX = f44.length / 2; let jump = 0; for (let i = nX - 200; i < nX - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i]));
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nX - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 100 ms ${rms(fm, DUR - 0.1, DUR).toFixed(0)}, first 100 ms ${rms(fm, 0, 0.1).toFixed(0)}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));
