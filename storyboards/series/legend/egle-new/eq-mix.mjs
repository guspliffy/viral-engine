// Sound mix for "Eglė, Queen of Serpents": voices + the score (sound/score.py) + real effects -> mix at the board's 1x clock, stereo. (Pattern: ../satori/sa-mix.mjs)
// REBUILD after a new timing, from the repo root: python3 storyboards/series/legend/egle-new/make-timing.py; /tmp/vv/bin/python3 .../sound/score.py; node .../eq-mix.mjs [out.wav]
// Every position comes from timing.json. HIS HEART is the sound of the story: slow under the water in 1, 5, 17, one hard beat when he wakes (19), two quick ones when he looks at her (25), none after 26.
// Music and sea are gone from her breath in 18 to the empty boat in 20. Leaves are heard for the first time in 37; they are the last sound of the film.
// Buses: vo | wet (his voice in the open) | mus | solo (cello, recorder: "solo" stem) | her (= him: heart, breath, body, skin) | re (effects) | bed (sea, deep, wind).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured. REUSE=1 keeps the stems, TABLE=1 prints every sound.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), ROUGH = process.env.ROUGH === "1", SC = ROUGH ? null : J("sound/score.json"), Q = TJ.cues;
if (SC && (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6)) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/egle-new/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-eq/mix", VO = TEST ?? "out/legend-eq/vo"; mkdirSync(TMP, { recursive: true });
const END_ = () => TJ.end, DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const V0 = (id, s = 0) => TJ.lines[id].voiced[0][0] + s, VE = (id, s = 0) => TJ.lines[id].voEnd + s;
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

// ---- voices: all close, full, equally loud. 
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
// ---- his voice: large and near, the open sea round it (15 dB down) and the same words an octave below, quite soft; every other voice is dry
const IR = `${TMP}/room.wav`; ff("-f", "lavfi", "-i", "anoisesrc=c=white:r=44100:seed=11:a=0.5:d=1.6", "-af", "highpass=f=120,lowpass=f=1800,volume='if(lt(t,0.02),0,exp(-3.4*t))':eval=frame", "-ac", "1", IR);
BUS = "wet"; for (const id of REAL) { if (LINE[id].spk !== "S") continue; const w = `${TMP}/wet-${id}.wav`, lo = `${TMP}/low-${id}.wav`; ff("-i", TAKE(id), "-i", IR, "-filter_complex", `[0:a]aformat=channel_layouts=mono,aresample=44100,${CH[id]}apad=pad_dur=1.6[d];[d][1:a]afir=dry=1:wet=1:gtype=gn[o]`, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", w); add(w, LINE[id].at, `volume=${(-19 - 15 - lufs(w, "")).toFixed(2)}dB`, 0);
  ff("-i", TAKE(id), "-af", "aformat=channel_layouts=mono,aresample=44100,asetrate=27783,aresample=44100,atempo=1.5873,lowpass=f=1400", "-c:a", "pcm_f32le", lo); add(lo, LINE[id].at + 0.012, `volume=${(-19 - 9 - lufs(lo, "")).toFixed(2)}dB`, 0); }
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const to = (b) => { BUS = b; }; to("re");
const src = (id, take) => shelf(id, take);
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

const FR_ = (n) => F(n, "B"), Q_ = (ks, f_) => ks.forEach((k_) => f_(Q[k_])), WDS = (id, w) => TJ.lines[id].words.filter(([x]) => x.toLowerCase().includes(w)).at(-1)?.[1] ?? V0(id);
// ==== tools of this film
const on = (id, t, db, len, o = {}) => one(id, t, db, len, { on: true, fi: o.fi ?? 0.008, fo: o.fo ?? Math.min(0.15, len / 3), pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, take: o.take ?? 0, stop: o.stop ?? 0 });   // t = where the slice begins
const at = (id, t, db, len, o = {}) => one(id, t, db, len, { fo: o.fo ?? 0.2, fi: o.fi ?? 0, pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, take: o.take ?? 0, stop: o.stop ?? 0 });   // t = its loudest rise
const bus_ = (b, f_) => { const k = BUS; to(b); f_(); to(k); };
const SEA = (a, b, db, o = {}) => bus_("bed", () => bed(o.src ?? [["waves-calm", 0], ["waves-calm", 1], ["waves-calm", 2]], a, b, db, { pre: `highpass=f=90,lowpass=f=${o.lp ?? 5200},`, fi: o.fi ?? 0.08, fo: o.fo ?? 0.08, p: o.p ?? 0 }));
const DEEP = (a, b, db, o = {}) => bus_("bed", () => bed([["underwater-amb", 0], ["underwater-amb", 1]], a, b, db, { pre: "highpass=f=60,lowpass=f=1400,", fi: o.fi ?? 0.06, fo: o.fo ?? 0.06 }));
const WIND = (a, b, db, o = {}) => bus_("bed", () => bed([["winter-wind", 0], ["winter-wind", 1]], a, b, db, { pre: `highpass=f=120,lowpass=f=${o.lp ?? 1800},`, fi: o.fi ?? 0.2, fo: o.fo ?? 0.2 }));
const LEAVES = (a, b, db, o = {}) => bus_("bed", () => bed([["wind-leaves", 0]], a, b, db, { pre: "highpass=f=700,", fi: o.fi ?? 0.3, fo: o.fo ?? 0.2, p: o.p ?? 0 }));
const HEART = (t, db, r = 0.62, len = 1.3) => bus_("her", () => on("heartbeat", t, db, len, { take: 1, r, fo: 0.3 }));                  // his: slow, huge
const FLICK = (t, db, k = 0, o = {}) => on("dry-rustle", t, db, o.len ?? 0.35, { take: k % 3, r: o.r ?? 1.5, fi: 0.02, fo: 0.15, pre: "highpass=f=1100,", p: o.p ?? 0 });   // aspen leaves: small and dry
const IRON = (t, db, k = 0, o = {}) => at("cg-iron-ting", t, db, o.len ?? 0.9, { take: k % 2, r: o.r ?? 0.6, fo: 0.6, p: o.p ?? 0 });
const STEPW = (t, db, k = 0, o = {}) => at("gh-wetstep", t, db, 0.4, { take: k % 8, r: o.r ?? 0.95, p: o.p ?? 0, fo: 0.2 });
const LAP = (t, db, k = 0, o = {}) => on("swim-splash", t, db, o.len ?? 0.8, { take: k % 8, r: o.r ?? 1, fi: 0.03, fo: 0.35, p: o.p ?? 0 });

// ==== the beds: a calm sea at dawn; under the surface it is dull; near silence in 18 to 20; storm in 21-26; a thin sea after it; wind for the trees
SEA(0, FR_(2), -35); DEEP(0, S(1, 1.5), -40, { fi: 0.02, fo: 0.8 }); DEEP(FR_(2), S(3), -31); SEA(S(3), S(5), -36); DEEP(S(5), S(6), -31); SEA(S(6), S(15), -35); SEA(S(15), S(17), -32); DEEP(S(17), Q.scream18, -28, { fo: 0.02 });
DEEP(S(19), S(20), -46, { fi: 0.02 }); SEA(Q.thud20, S(21), -43, { fi: 0.4 });
bus_("bed", () => bed([["waves-storm", 0], ["waves-storm", 1]], S(21), S(22, 0.3), -22, { pre: "highpass=f=60,", fi: 0.25, fo: 0.6 })); SEA(S(22), S(26), -33, { src: [["waves-calm", 0], ["waves-stones", 0]] }); WIND(S(21), S(25), -34); SEA(S(26), Q.wave26, -35); 
SEA(S(27), S(31), -35, { fi: 0.6 }); SEA(S(31), S(34), -36, { lp: 3200 }); DEEP(S(34), S(35), -36); SEA(S(34), S(37), -38); SEA(S(37), DUR, -41, { lp: 2600, fo: 0.5 }); WIND(S(36, 1.5), S(42), -39, { fi: 1, fo: 1.5 });
LEAVES(Q.leaves37 - 0.2, S(38), -31, { fi: 0.6, fo: 0.5 }); LEAVES(S(38), S(41), -36, { fi: 0.1, fo: 1.2 }); LEAVES(Q.all42 - 0.05, DUR, -23, { fi: 0.25, fo: 0.04 });
// ==== 1, 2: water laps at the cut, iron hums; his heart; bubbles; she calls down into the water
LAP(0, -22, 0, { len: 1.1 }); HEART(0.35, -17); HEART(2.05, -19); IRON(Q.glint1, -22, 1, { len: 1.6, r: 0.8, p: 0.3 }); on("bubbles", 0.2, -27, 1.2, { take: 0, fi: 0.05, p: -0.3 }); on("bb-breath", Q.hands2 - 0.05, -29, 0.35, { take: 0, r: 1.25, fi: 0.03 }); on("bubbles", FR_(2) + 0.05, -20, 0.9, { take: 1, r: 0.8, fi: 0.04 }); HEART(FR_(2) + 0.25, -17);
// ==== 3, 4: he bends, cloth; one finger under her chin; her wet hands clap over her mouth; iron behind his back
on("bb-cloth", Q.bend3, -25, 0.6, { take: 1, fi: 0.03 }); LAP(Q.bend3 + 0.2, -27, 2); on("bb-cloth", Q.tip3, -28, 0.4, { take: 2 }); at("gh-wetstep", Q.clap4, -21, 0.3, { take: 2, r: 1.4 }); on("metal-scrape", Q.blade4 - 0.1, -22, 1.2, { take: 1, r: 0.6, fi: 0.05, fo: 0.5, p: 0.3 }); IRON(Q.blade4 + 0.1, -21, 0, { p: 0.3, len: 1.4 });
// ==== 5: the giant sleeps: heart, one breath that moves the weed
HEART(S(5, 0.15), -15); HEART(S(5, 1.95), -15); HEART(S(5, 3.75), -15); bus_("her", () => { on("iz-sleepbreath", Q.breath5, -17, 2.6, { r: 0.55, fi: 0.4, fo: 0.8, pre: "lowpass=f=1600," }); on("bubbles", Q.breath5 + 1.3, -21, 1.6, { take: 0, r: 0.6, fi: 0.2, fo: 0.6 }); on("rock-scrape", FR_(5) + 0.1, -25, 1.0, { r: 0.5, fi: 0.2, fo: 0.4, pre: "lowpass=f=1500," }); });
// ==== 6, 7: his hand on her hair; foam in her hands: tiny bubbles; she blows; it hisses away
on("dr-cloth-rasp", Q.stroke6, -28, 0.5, { take: 1, fi: 0.05 }); IRON(S(6, 1.5), -28, 1, { p: 0.5 }); on("sand-hiss", S(7, 0.05), -29, 1.1, { take: 0, r: 1.4, fi: 0.2, fo: 0.4, pre: "highpass=f=1500," }); LAP(S(7, 0.1), -23, 3); on("cl-breath", Q.blow7, -23, 0.7, { take: 0, r: 1.3, fi: 0.03 }); [0.5, 0.75, 1.1, 1.5, 1.9].forEach((d, i) => at("bubbles-burst", FR_(7) + d - 0.2, -25 - i, 0.2, { take: i % 4, r: 1.6, p: 0.3 - 0.15 * i })); at("gh-wetstep", Q.wipe7, -28, 0.25, { take: 4, r: 1.5 });
// ==== 8, 9, 10: his hands stop: a drop falls. The men stand up in the dune grass, iron after iron
at("water-plop", Q.stop8 + 0.12, -21, 0.4, { r: 0.8 }); at("drip", Q.stop8 + 0.9, -25, 0.25, { take: 1 }); at("water-plop", Q.drop9 + 0.1, -22, 0.4, { r: 1.2 }); on("bb-cloth", Q.rub10, -29, 0.7, { take: 3 }); Q.rise10.forEach((t, i) => { on("steps-dry-grass", t - 0.04, -21, 0.35, { r: 0.9 + 0.05 * (i % 3), fi: 0.02, p: 0.5 - 0.2 * i }); IRON(t + 0.08, -22 - (i % 2), i, { r: 0.55 + 0.04 * i, p: 0.5 - 0.2 * i, len: 0.7 }); });
// ==== 11, 12: her sleeve; a thumb along the edge
on("ks-cloth-rip", Q.pull11, -34, 0.25, { take: 1, r: 0.7, pre: "lowpass=f=2000," }); on("bb-cloth", Q.pull11, -26, 0.4, { take: 0 }); on("rasp-metal", Q.thumb12, -24, 0.7, { r: 0.8, fi: 0.05, fo: 0.35, p: 0.2 }); IRON(Q.thumb12 + 0.5, -22, 1, { r: 0.85, len: 1.2, p: 0.2 });
// ==== 13, 14: a dark back in the shallows; it lands: hollow; feet under it, one step, another. No music, only this
LAP(Q.seen13, -17, 1, { r: 0.7, len: 1.2 }); on("waves-hull", FR_(13), -21, 1.6, { fi: 0.1, fo: 0.4 }); Q.land14.forEach((t, i) => { at("thump-wood", t, -11 - 2 * i, 0.7, { take: i, r: 0.62, fo: 0.4, pre: "lowpass=f=2200," }); LAP(t, -17, 4 + i, { r: 0.8 }); hit(`land14 ${i + 1}`, t, "slow"); }); at("bus-wood", Q.land14[0] + 0.05, -20, 0.8, { take: 0, r: 0.7 }); on("dr-mattress-creak", Q.legs14 - 0.05, -20, 0.8, { take: 1, r: 0.6, fi: 0.05, fo: 0.4 }); Q.step14.forEach((t, i) => { STEPW(t, -14 - (i % 2), i, { r: 0.8, p: i % 2 ? 0.15 : -0.15 }); hit(`step14 ${i + 1}`, t, "slow"); }); at("drip", Q.step14[2] + 0.16, -24, 0.2, { take: 2 });
// ==== 15, 16: she waves with her whole body, the men stand; the blades
LAP(S(15, 0.02), -18, 5, { len: 0.7 }); [0.3, 0.75, 1.2, 1.65].forEach((d, i) => on("bb-cloth", Q.wave15 + d, -25, 0.35, { take: i, r: 1.2 })); IRON(S(15, 0.5), -23, 0, { p: -0.5 }); IRON(S(15, 1.4), -24, 1, { p: 0.5, r: 0.7 }); LAP(S(16, 0.05), -23, 6);
// ==== 17: below: knocks on the hull from far above; his heart; the feet of two men
HEART(S(17, 0.1), -13); HEART(S(17, 1.7), -13); Q.knock17.forEach((t, i) => at("thump-wood", t, -21 - (i % 2), 0.4, { take: i % 2, r: 0.8, pre: "lowpass=f=700,", p: i % 2 ? 0.3 : -0.3 })); on("bubbles", Q.stumble17, -17, 1.3, { take: 0, r: 0.8, fi: 0.03, fo: 0.5, stop: Q.inhale18 }); bus_("her", () => on("iz-sleepbreath", S(17, 0.5), -21, 2.2, { r: 0.5, fi: 0.4, fo: 0.5, pre: "lowpass=f=1200,", stop: Q.inhale18 }));
// ==== 18: one breath, the name; then NOTHING. 19: under a plate of stone an eye opens: ONE beat
on("gasp", Q.inhale18, -17, 0.6, { take: 1, r: 1.35, fi: 0.02, fo: 0.2 }); on("wa-chain", VE("L16") + 0.1, -40, 0.3, { take: 0 }); bus_("her", () => { on("rock-scrape", Q.eye19 - 0.1, -17, 0.9, { r: 0.5, fi: 0.1, fo: 0.35, pre: "lowpass=f=2400," }); at("golem-attic-thud", Q.eye19 + 0.52, -7, 0.8, { r: 0.6, fo: 0.4 }); on("heartbeat", Q.eye19 + 0.46, -7, 0.75, { take: 1, r: 0.55, fo: 0.3 }); }); hit("eye19", Q.eye19 + 0.52, "slow");
// ==== 20: the boat is put down: an empty thing of wood; water runs out; no snake in it; two men, only wet
on("bs-creak", Q.tip20 - 0.1, -18, 0.7, { take: 0, r: 0.8, fi: 0.03, fo: 0.3 }); at("vl-platform-step", Q.thud20, -8, 0.6, { take: 2, r: 0.6, fo: 0.4 }); at("thump-wood", Q.thud20 + 0.01, -9, 0.6, { take: 0, r: 0.6, fo: 0.4 }); hit("thud20", Q.thud20); on("hr-water-drain", Q.thud20 + 0.1, -21, 1.4, { take: 1, fi: 0.05, fo: 0.7 }); [0.5, 1.0, 1.6, 2.3].forEach((d, i) => at("drip", Q.hold20 + d, -21 - i, 0.25, { take: i, p: i % 2 ? 0.3 : -0.3 }));
// ==== 21: the sea stands up
{ const a = Q.run21, b = Q.stand21, c = Q.crown21; on("water-gush", a, -13, b - a + 0.3, { take: 0, r: 0.6, fi: 0.3, fo: 0.3 }); on("thunder-far", a + 0.1, -15, 1.8, { take: 0, fi: 0.2, fo: 0.5 }); at("splash-big", b, -9, 2.2, { take: 0, r: 0.7, fo: 1.0 }); at("splash-big", b + 0.12, -12, 2.0, { take: 1, r: 0.6, fo: 1.0, p: 0.3 }); at("thunder-close", b, -11, 2.2, { take: 0, r: 0.8, fo: 1.2 }); hit("stand21", b, "slow"); bus_("her", () => { on("beast-throat", b + 0.15, -11, 2.4, { r: 0.55, fi: 0.15, fo: 0.9 }); on("lion-growl", c - 0.1, -13, 1.6, { take: 0, r: 0.55, fi: 0.1, fo: 0.7 }); on("tk-wet-slide", b + 0.4, -17, 1.2, { take: 0, r: 0.6, fi: 0.05, fo: 0.5 }); }); on("water-gush", c, -14, 1.6, { take: 1, r: 0.7, fi: 0.05, fo: 0.8 }); [0.1, 0.3, 0.55].forEach((d, i) => IRON(c + d, -22, i, { p: 0.5 - 0.5 * i })); }
// ==== 22: water falls off him; he bends down, slowly; his breath is on her
on("rain-canvas", S(22, 0.02), -21, 1.6, { take: 0, fi: 0.05, fo: 0.9 }); bus_("her", () => { on("tk-wet-slide", Q.down22, -20, 0.9, { take: 1, r: 0.55, fi: 0.08, fo: 0.4 }); on("kr-breath-wet", Q.stop22 - 0.55, -18, 1.0, { take: 0, r: 0.6, fi: 0.15, fo: 0.4 }); on("low-breath", VE("L18") + 0.05, -20, 0.9, { take: 0, r: 0.75, fi: 0.1, fo: 0.4 }); }); LAP(Q.stop22, -21, 0, { r: 0.7 }); [0.3, 0.7, 1.4, 1.9].forEach((d, i) => at("drip", Q.stop22 + d, -23, 0.25, { take: i, p: i % 2 ? 0.4 : -0.4 }));
// ==== 23: she is pushed forward; iron, a hand's breadth away
LAP(Q.push23, -19, 3); on("bb-cloth", Q.push23, -23, 0.5, { take: 1 }); on("metal-scrape", Q.arm23, -18, 0.9, { take: 2, r: 0.7, fi: 0.03, fo: 0.4, p: 0.2 }); IRON(Q.blade23, -15, 1, { r: 0.75, len: 1.8, p: 0.1 }); hit("blade23", Q.blade23, "slow"); on("breath-scared", Q.blade23 + 0.6, -27, 0.9, { take: 0, r: 1.3, fi: 0.05, fo: 0.3 });
// ==== 24: he rears up, jaws; scythes up; and he looks at her
bus_("her", () => { on("water-gush", Q.rear24, -13, 1.4, { take: 2, r: 0.6, fi: 0.02, fo: 0.6 }); on("beast-throat", Q.open24 - 0.1, -13, 1.9, { r: 0.5, fi: 0.1, fo: 0.8 }); on("iz-clawclose", Q.open24, -20, 0.9, { take: 0, r: 0.6, fi: 0.05, fo: 0.3 }); on("low-breath", Q.look24 + 0.1, -20, 1.2, { take: 1, r: 0.7, fi: 0.15, fo: 0.5 }); }); [0.1, 0.28, 0.45].forEach((d, i) => IRON(Q.rear24 + d, -19, i, { r: 0.6 + 0.1 * i, p: 0.4 - 0.4 * i })); on("rain-canvas", Q.rear24 + 0.1, -25, 2.4, { take: 1, fi: 0.1, fo: 0.8 });
// ==== 25: he lays his head on the sand; two quick beats
bus_("her", () => { on("s2-sand", Q.lay25, -21, 1.0, { take: 0, r: 0.6, fi: 0.12, fo: 0.5, pre: "lowpass=f=3200," }); at("golem-attic-thud", Q.sand25, -15, 0.6, { r: 0.55, fo: 0.3 }); on("kr-breath-wet", Q.sand25 + 0.05, -22, 0.9, { take: 1, r: 0.6, fi: 0.1, fo: 0.4 }); on("heartbeat", VE("L21") + 0.08, -12, 0.7, { take: 1, r: 0.8 }); on("heartbeat", VE("L21") + 0.44, -12, 0.45, { take: 1, r: 0.8, fo: 0.1 }); });
// ==== 26: she shuts her eyes; iron goes up; it comes down in one swing; a wave; a ring in the ears. No body, no cry
Q_(["up26"], (t) => { on("wind-gust", t - 0.05, -28, 0.9, { fi: 0.1, fo: 0.3 }); [0, 0.12, 0.25].forEach((d, i) => IRON(t + d, -17, i, { r: 0.6 + 0.1 * i, p: 0.4 - 0.4 * i })); on("breath-scared", t - 0.4, -23, 0.9, { take: 1, r: 1.3, fi: 0.05, fo: 0.3 }); });
{ const t = Q.down26; on("tk-bolo-swing", t - 0.12, -9, 0.4, { r: 0.75, fi: 0.02, fo: 0.12 }); at("iz-strike", t + 0.05, -6, 0.7, { r: 0.6, fo: 0.4, pre: "lowpass=f=1800," }); at("splash-big", Q.spray26, -7, 1.6, { take: 1, r: 0.75, fo: 0.9 }); hit("spray26", Q.spray26, "slow"); on("water-gush", Q.wave26, -15, 1.2, { take: 3, r: 0.6, fi: 0.1, fo: 0.7 }); IRON(t + 0.1, -20, 1, { r: 1.3, len: 1.2 }); }
// ==== 27: her eyes open; the sea is smooth; a shell of amber; two wet tracks; his sleeve drips
on("bb-breath", Q.open27 - 0.05, -25, 0.6, { take: 1, r: 1.25, fi: 0.05 }); LAP(S(27, 0.1), -25, 7, { r: 0.8 }); at("hs-salt-grains", Q.pick27, -22, 0.4, { take: 1 }); on("bb-cloth", Q.turn27, -27, 0.5, { take: 2 }); [0, 0.3, 0.62].forEach((d, i) => at("drip", Q.drip27 + d, -17 - i, 0.3, { take: i, p: 0.3 })); 
// ==== 28, 29: Mama runs over the wet sand; the hand with the amber goes behind the back; two fingers in two ears
Q.run28.forEach((t, i) => STEPW(t, -18 + 0.5 * i, i, { r: 1.05, p: -0.5 + 0.08 * i })); on("bb-cloth", S(28, 0.3), -26, 1.0, { take: 0, fi: 0.05 }); on("bb-cloth", Q.hide28, -23, 0.4, { take: 3 }); on("sand-hiss", Q.turn29, -23, 0.5, { take: 1, r: 0.8, fi: 0.03 }); on("bb-cloth", Q.ears29, -26, 0.4, { take: 1 });
// ==== 30, 31: knees in the water; a palm on it; far out a wave comes in, much too slowly; the foam runs up and hisses
LAP(Q.kneel30, -16, 2, { r: 0.85, len: 1.1 }); at("gh-wetstep", Q.hand30, -22, 0.35, { take: 5, r: 1.1 }); on("wind-gust", VE("L25") + 0.1, -29, 1.4, { fi: 0.2, fo: 0.6 }); on("water-gush", Q.wave31, -21, 1.7, { take: 0, r: 0.5, fi: 0.8, fo: 0.4 }); on("waves-stones", Q.foam31 - 0.15, -14, 1.9, { take: 0, r: 0.8, fi: 0.08, fo: 0.8 }); on("sand-hiss", Q.foam31 + 0.2, -19, 1.4, { take: 2, r: 1.1, fi: 0.1, fo: 0.6 }); on("bb-breath", Q.red31, -23, 0.6, { take: 2, r: 1.1, fi: 0.05 });
// ==== 32, 33: foam drips from her fingers; the amber falls into it
[0.3, 0.9, 1.5].forEach((d, i) => at("drip", S(32, d), -23 - i, 0.25, { take: i + 1, r: 0.85 })); on("hs-salt-grains", Q.shake33 + 0.2, -29, 0.8, { take: 2, fi: 0.05 }); at("water-plop", Q.splash33, -11, 0.7, { r: 0.75, fo: 0.4 }); hit("splash33", Q.splash33, "slow"); on("bubbles", Q.splash33 + 0.12, -22, 0.4, { take: 1, r: 1.1 });
// ==== 34 = 1: the same water at the cut, and no heart under it. 35: she shakes. 36: the sea draws back
LAP(S(34), -22, 0, { len: 1.1 }); on("bubbles", S(34, 0.2), -31, 1.0, { take: 0, p: -0.3 }); on("bs-sob", S(35, 0.12), -28, 0.5, { take: 0, r: 1.25, fi: 0.05 }); on("hr-sob", VE("L29") + 0.04, -28, 0.4, { take: 1, r: 1.2, fi: 0.04 }); on("waves-stones", Q.sea36, -23, 2.2, { take: 1, r: 0.6, fi: 0.8, fo: 0.6 }); on("thunder-far", WDS("L30", "forever") + 0.5, -21, 1.2, { take: 1, r: 0.8, fi: 0.15, fo: 0.4 });
// ==== 37: roots drill into the sand; bark climbs; leaves break out of her hands, hundreds; over her mouth: silence
on("lt-root-creak", Q.roots37, -12, 1.3, { r: 0.9, fi: 0.02, fo: 0.4 }); on("s2-sand-burst", Q.roots37 + 0.05, -16, 0.7, { take: 0, fi: 0.01, fo: 0.3 }); on("s2-sand-burst", Q.roots37 + 0.3, -18, 0.6, { take: 2 }); on("re-skin-crackle", Q.bark37, -14, 1.0, { take: 0, r: 0.8, fi: 0.02, fo: 0.3 }); on("ax-creak", Q.bark37 + 0.1, -15, 0.9, { take: 0, r: 0.75, fi: 0.02, fo: 0.3 }); at("branch-crack", Q.leaves37, -13, 0.6, { take: 0, r: 0.9 }); at("branch-crack", Q.leaves37 + 0.35, -16, 0.6, { take: 1, r: 1.05, p: 0.3 }); for (let i = 0; i < 9; i++) FLICK(Q.leaves37 + 0.1 + 0.13 * i, -15 - (i % 3), i, { p: i % 2 ? 0.5 : -0.5 }); on("re-paper-rustle", Q.mouth37, -17, 0.75, { take: 0, r: 0.95, fi: 0.05, fo: 0.35, pre: "lowpass=f=5000," });
// ==== 38, 39: his hat; Mama tears at the bark: it comes off green and wet
on("bb-cloth", Q.hat38, -23, 0.5, { take: 2 }); FLICK(S(38, 0.2), -21, 1); FLICK(S(38, 1.3), -23, 2); on("sand-hiss", Q.throw39, -17, 0.6, { take: 3, r: 0.8, fi: 0.02 }); at("thump-wood", Q.throw39 + 0.15, -17, 0.4, { take: 1, r: 0.8, pre: "lowpass=f=1600," }); Q.tear39.forEach((t, i) => { on("ks-cloth-rip", t, -17 + i, 0.4, { take: i, r: 0.65, fi: 0.01, fo: 0.2 }); on("re-skin-crackle", t + 0.02, -18, 0.4, { take: i % 3, r: 0.9 }); }); on("breath-panic", Q.throw39 + 0.3, -24, 1.0, { take: 0, r: 1.1, fi: 0.1, fo: 0.3 });
// ==== 40: she holds on; needles, wood; it creaks and stands
on("ax-creak", Q.needles40, -19, 0.8, { take: 0, r: 0.65, fi: 0.05, fo: 0.3, pre: "lowpass=f=2600," }); on("lt-root-creak", Q.needles40 + 0.05, -14, 2.0, { r: 0.6, fi: 0.05, fo: 0.8 }); Q.crack40.forEach((t, i) => at("branch-crack", t, -13 - i, 0.7, { take: i % 2, r: 0.7 - 0.06 * i, p: i % 2 ? 0.3 : -0.3 })); on("re-bamboo-creak", Q.plait40, -18, 0.9, { take: 3, r: 0.6, fi: 0.05, fo: 0.4 });
// ==== 41 = 1: no water at the cut, no heart. His knee on the sand; everything holds its breath
on("sand-hiss", Q.kneel41 - 0.1, -24, 0.5, { take: 1, r: 0.8, fi: 0.03 }); on("bb-cloth", Q.hand41, -27, 0.5, { take: 1 });
// ==== 42: one leaf; it stops; then all of them; he pulls his hand back; a wave, far out. The last sound is her
[0, 0.16, 0.33, 0.52].forEach((d, i) => FLICK(Q.one42 + d, -15 - i, i, { len: 0.2, r: 1.8 })); on("re-paper-rustle", Q.all42 - 0.04, -14, 1.2, { take: 1, r: 1.3, fi: 0.08, fo: 0.6, pre: "highpass=f=600," }); on("bb-cloth", Q.pull42, -25, 0.4, { take: 2 }); on("bb-breath", Q.pull42 + 0.05, -26, 0.5, { take: 0, fi: 0.03 }); for (let i = 0; i < 12; i++) FLICK(Q.all42 + 0.3 + 0.32 * i, -20 - (i % 3), i, { p: [0.5, -0.4, 0.1][i % 3], r: 1.3 + 0.12 * (i % 4) }); on("re-paper-rustle", Q.end42 + 0.05, -14, DUR - Q.end42 - 0.06, { take: 3, r: 1.25, fi: 0.2, fo: 0.06, pre: "highpass=f=600," });

// ---- the score
for (const k of ["orch", "drum", "pluck"]) { BUS = "mus"; add(`${D}sound/${k}.ogg`, 0, `volume=${(1 / SC.scale[k]).toFixed(4)}`, "st"); } BUS = "solo"; add(`${D}sound/solo.ogg`, 0, `volume=${(1 / SC.scale.solo).toFixed(4)}`, "st");
BUS = "re";

const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const VOX = ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2";
const stem = (b, out = `${TMP}/${b}.wav`, only = null) => { const a = bus.map((v, i) => (v === b && (!only || only(ins[2 * i + 1])) ? i : -1)).filter((i) => i >= 0); if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + ({ vo: VOX, bed: ",asetnsamples=256," + HUSHV, her: ",highpass=f=60,asoftclip=type=tanh:threshold=0.95", re: ",highpass=f=32,asoftclip=type=tanh:threshold=0.9" }[b] ?? "") + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
// no hush in this film: the carve does it. A stem that has sounds in it and still comes out empty stops the run (a cue that does not exist once made the whole sea silent)
const HUSHV = "anull";
const STEMS = ["vo", "mus", "solo", "her", "re", "bed", "wet"], T0 = Date.now(), lap = (n) => process.env.LAP && console.error(n, ((Date.now() - T0) / 1000).toFixed(0), "s", process.uptime().toFixed(0));
writeFileSync(CACHE, JSON.stringify([...lv]));
lap("events+levels");
{ const src_ = readFileSync(D + "eq-mix.mjs", "utf8"), gone = [...new Set([...src_.matchAll(/\bQ\.([a-z]+\d+)/g)].map((m) => m[1]))].filter((n) => !(n in Q)); if (gone.length) throw new Error(`cues that do not exist: ${gone.join(" ")}`); }
if (process.env.REUSE !== "1") { STEMS.forEach((b) => stem(b)); stem("vo", `${TMP}/voreal.wav`, (p) => !p.startsWith(STAND)); }
for (const b of ["mus", "her", "re", "bed", "wet"]) if (bus.includes(b) && !(level(`${TMP}/${b}.wav`, "").peak > -60)) throw new Error(`stem ${b} has sounds in it but came out silent`);
lap("stems");
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], KW = ["-af", "highshelf=f=1682:g=4:t=q:w=0.7,highpass=f=38"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// THE MUSIC UNDER THE VOICES: one gain per line, so that the music (strings, drum, plucks and box together, loudness-weighted) lies MUSDB under THIS voice; between two lines it comes back to the score's own level. 
const MUSDB = 8.3, LOW = {}, mixdown = (...n) => { const p = `${TMP}/sum.wav`; ff(...n.flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex", `amix=inputs=${n.length}:normalize=0[o]`, "-map", "[o]", ...O, p); return p; };
const kvo = pcm(`${TMP}/vo.wav`, KW), kmu = pcm(mixdown("mus", "solo"), KW);
const MG = Object.fromEntries(ORDER.map((id) => [id, Math.max(-14, Math.min(9, over(kvo, id) - (LOW[id] ?? MUSDB) - over(kmu, id)))]));
// a long line goes sentence by sentence: half of the way to its own level, so that a march may still grow under it.  Between two lines the music comes forward by up to 4.5 dB; into the cut after the name (9 -> 10) by 9
const PARTS = ORDER.flatMap((id) => { const l = TJ.lines[id], o = []; let c = null; for (const [w, a, b] of l.words) { c ? (c[1] = b) : (c = [a, b]); if (/[.?!]$/.test(w)) { o.push(c); c = null; } } if (c) o.push(c);
  if (l.voEnd - l.at < 5 || LOW[id]) return [[id, l.voiced[0][0], l.voEnd, MG[id]]]; const g = o.map(([a, b]) => MG[id] + 0.5 * Math.max(-8, Math.min(8, rms(kvo, a, b) - MUSDB - rms(kmu, a, b) - MG[id]))), sum = (q) => o.reduce((s, [a, b], i) => s + (b - a) * 10 ** ((rms(kmu, a, b) + g[i] + q) / 10), 0) / o.reduce((s, [a, b]) => s + b - a, 0), fix = over(kvo, id) - MUSDB - 10 * Math.log10(sum(0));
  return o.map(([a, b], i) => [id, a, b, g[i] + fix]); });
const KEYS = [[0, 0]]; PARTS.forEach(([id, a, b, g], i) => { const n = PARTS[i + 1], a2 = n ? n[1] : DUR; KEYS.push([Math.max(0.02, a - 0.04), g], [b + 0.04, g]); if (a2 - b > 0.4 && (!n || n[0] !== id)) { const u = Math.min(1, Math.max(g, n ? n[3] : -6) + 3); KEYS.push([b + 0.2, u], [a2 - 0.16, u]); } });
KEYS[0][1] = PARTS[0][3] + 3; KEYS.sort((x, y) => x[0] - y[0]);
const gainAt = (t) => { let j = KEYS.findIndex((q) => q[0] > t); if (j < 0) return KEYS.at(-1)[1]; if (!j) return KEYS[0][1]; const [a, u] = KEYS[j - 1], [b, v] = KEYS[j]; return u + ((v - u) * (t - a)) / Math.max(1e-6, b - a); };
for (const b of ["mus", "solo"]) { const x = pcm(`${TMP}/${b}.wav`, [], 44100, 2); for (let i = 0; i < x.length / 2; i += 32) { const g = lin(gainAt(i / 44100)); for (let q = i; q < Math.min(x.length / 2, i + 32); q++) { x[2 * q] *= g; x[2 * q + 1] *= g; } } const p = `${TMP}/${b}-l.f32`; writeFileSync(p, Buffer.from(x.buffer)); ff("-f", "f32le", "-ar", "44100", "-ac", "2", "-i", p, ...O, `${TMP}/${b}-l.wav`); }
// the carve: under each line the band 0.9 to 5 kHz of everything else steps back, by as much as THIS line needs; a word that a blow falls on gets its own share (measured, up to seven rounds); above and below a third of it. While G speaks everything steps back 2 dB more.
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 2])), WX = {}, rest = `${TMP}/rest.wav`;
const dipAt = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => dipAt(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => dipAt(a, b, d * part, 0.025, 0.025))].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.33)}[${n}5];[${n}3]${duck(0.33)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
const GDIP = `volume='${ORDER.filter((id) => LINE[id].spk === "S").map((id) => dipAt(V0(id), VE(id), 2, 0.12, 0.2)).join("*") || 1}':eval=frame`;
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
console.log("silent inputs:", [...silent].join(" ") || "none", "| begun later so that their hit is heard:", late.join(" ") || "none", "| still cut before it:", missed.join(" ") || "none", "|", MISSING.length ? `NO RECORDING: ${MISSING.join(" ")}` : "every line has its take");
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

{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places (80 ms):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));
