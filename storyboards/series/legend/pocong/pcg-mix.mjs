// Sound mix for "The Pocong": voices + the score and the music box (sound/score.py) + real effects, rain and air -> mix at the board's 1x clock, stereo.
// REBUILD after a new timing, from the repo root, nothing typed by hand:
//   python3 storyboards/series/legend/pocong/make-timing.py                       # takes -> out/legend-pcg/vo + timing.json
//   nice -n 19 python3 storyboards/series/legend/pocong/sound/cuts.py              # only to change a cut: sound/fx/*.ogg + fx.json (already committed)
//   nice -n 19 python3 storyboards/series/legend/pocong/sound/score.py            # timing.json -> sound/{orch,pluck,pulse,tune}.ogg + score.json (its header: the CC0 instruments in out/instruments/)
//   nice -n 19 node storyboards/series/legend/pocong/pcg-mix.mjs [out.wav]        # -> /mnt/project-files/videos/folklore-legend/pocong/sound/mix-1x.wav; prints the checks; TABLE=1 prints every sound
//   /tmp/vv/bin/python3 storyboards/series/legend/pocong/sound/transcribe.py      # the transcriber over every effect cut used + the stem without voices -> sound/TRANSCRIBED.txt
// Every position comes from timing.json (shots, framings, cues, words). A line without a recording (draft, or no wav) is left out and named.
// REUSE=1 keeps the stems of the last run (only after a change behind them), LAP=1 prints the times. TEST ONLY: VO=<dir> reads other takes.
// Buses: vo | wet (L17's room, L33's echoes) | her (her breath, her cloth) | mus (orch, pluck, pulse) | solo (music box, hum) | re (other effects) | bed (rain, insects, air).
// Her voice G until 28 = the same take through a gentle effect (band 180-5500 Hz, a touch of saturation, a breath sucked in before each line); L30 has none.
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness (LUFS), all measured. Under each line the band 0.9 to 5 kHz of everything else steps back (measured) until the line is 6 dB over all the rest.
import { readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const J = (p) => JSON.parse(readFileSync(D + p, "utf8")), TJ = J("timing.json"), SC = J("sound/score.json"), FI = J("sound/fx.json"), Q = TJ.cues;
if (JSON.stringify(SC.cues) !== JSON.stringify(Q) || Math.abs(SC.end - TJ.end) > 1e-6) throw new Error("score.json belongs to another timing: run sound/score.py first");
const [mixPath = "/mnt/project-files/videos/folklore-legend/pocong/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TEST = process.env.VO, TMP = "out/legend-pcg/mix", VO = TEST ?? "out/legend-pcg/vo"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const V0 = (id, s = 0) => TJ.lines[id].voiced[0][0] + s, VE = (id, s = 0) => TJ.lines[id].voEnd + s;
const WD = (id, w, k = 0) => TJ.lines[id].words.filter((x) => x[0].toLowerCase().replace(/[.,?!'"]/g, "").startsWith(w))[k][1];
const FX = (n) => `${D}sound/fx/${n}.ogg`;
// the cuts that survived the transcriber (sound/fx.json) and the shelf takes it threw out (sound/rejected.json)
const FXN = (pre, i) => { const a = Object.keys(FI).filter((k) => k.startsWith(pre + "-")).sort((x, y) => parseInt(x.split("-")[1]) - parseInt(y.split("-")[1])); if (!a.length) throw new Error(`no cut ${pre}-*`); return `fx:${a[((i % a.length) + a.length) % a.length]}`; };
const REJ = existsSync(D + "sound/rejected.json") ? J("sound/rejected.json") : {};
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), silent = new Set(), USED = new Set();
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
const add = (file, t0, chain, p = 0) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1; bus.push(BUS);
  const cut = lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : "", late = `adelay=${Math.round(Math.max(0, t0) * 44100)}S:all=1`;
  if (p === "st") f.push(`[${k}:a]aformat=channel_layouts=stereo,aresample=44100,${chain}${cut},${late}[a${k}]`);
  else { const a = (p + 1) * Math.PI / 4; f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${cut},${late},pan=stereo|c0=${(Math.cos(a) * Math.SQRT2).toFixed(3)}*c0|c1=${(Math.sin(a) * Math.SQRT2).toFixed(3)}*c0[a${k}]`); }
  return k;
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`, to = (b) => { BUS = b; };

// ---- voices: N, A, M close, full, equally loud, untouched. G until 28: pressed (band 180-5500 Hz, saturation, a little compression) + a breath sucked in before every line. L30: nothing. L17: behind a door. L07: opened above 3 kHz.
const FULL = "equalizer=f=300:t=o:w=1.4:g=1.2,equalizer=f=2800:t=o:w=1.4:g=1.5,";
const GENTLE = "highpass=f=180,lowpass=f=5500,volume=1.9,asoftclip=type=tanh:threshold=1,volume=0.55,acompressor=threshold=-22dB:ratio=2.4:attack=6:release=90:makeup=1.6,equalizer=f=900:t=o:w=1.2:g=1.5,equalizer=f=2800:t=o:w=1.4:g=1.2,";
const isG28 = (id) => LINE[id].spk === "G" && LINE[id].at < S(29);
const lufs = (file, pre) => { const k = `I|${stamp(file)}|${pre}`; if (lv.has(k)) return lv.get(k); const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", file, "-af", `aformat=channel_layouts=mono,${pre}apad=pad_dur=0.5,ebur128`, "-f", "null", "-"], { encoding: "utf8" }).stderr, v = parseFloat(e.slice(e.lastIndexOf("Summary:")).match(/I:\s+(-?[\d.]+) LUFS/)[1]); lv.set(k, v); return v; };
const chainOf = (id) => `highpass=f=75,${isG28(id) ? GENTLE : FULL}${id === "L17" ? "lowpass=f=2400," : ""}${id === "L07" ? "treble=g=3.5:f=3000:t=s:w=0.7," : ""}`;
const CH = Object.fromEntries(HAVE.map((id) => [id, chainOf(id)])), BASE = -19;
const lvl0 = (id) => BASE - (LINE[id].end - LINE[id].at < 0.6 ? 1.6 : 0);
for (const id of HAVE) { const p = TAKE(id), pre = `${CH[id]}afade=t=out:st=${(dur(p) - 0.025).toFixed(3)}:d=0.025,`; add(p, LINE[id].at, `${pre}volume=${(lvl0(id) - lufs(p, pre)).toFixed(2)}dB,alimiter=limit=0.9:level=false`, 0); }
// ---- rooms made of the voice itself: L17 behind the door (a short dark room, 15 dB under the dry voice), L33's three outdoor echoes (taps, 14 dB or more under the voice, each call one tap longer; the tail of the third ends 0.55 s after it)
const TMPI = `${TMP}/room.wav`; ff("-f", "lavfi", "-i", "anoisesrc=c=white:r=44100:seed=11:a=0.5:d=0.3", "-af", "highpass=f=200,lowpass=f=1400,volume='if(lt(t,0.008),0,exp(-14*t))':eval=frame", "-ac", "1", TMPI);
BUS = "wet"; for (const id of HAVE.filter((i) => i === "L17")) { const w = `${TMP}/wet-${id}.wav`; ff("-i", TAKE(id), "-i", TMPI, "-filter_complex", `[0:a]aformat=channel_layouts=mono,aresample=44100,${CH[id]}apad=pad_dur=0.4[d];[d][1:a]afir=dry=1:wet=1:gtype=gn[o]`, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", w); add(w, LINE[id].at, `volume=${(lvl0(id) - 15 - lufs(w, "")).toFixed(2)}dB`, 0); }
const ECHO = [[0.14, 0.27], [0.17, 0.33, 0.47], [0.2, 0.38, 0.55]], ECHODB = [-14, -15.5, -17.5];
if (HAVE.includes("L33")) TJ.lines.L33.voiced.forEach(([a, b], i) => { const w = `${TMP}/echo-${i}.wav`, tp = ECHO[Math.min(i, 2)], pre = `${CH.L33}afade=t=out:st=${(dur(TAKE("L33")) - 0.025).toFixed(3)}:d=0.025,`, ofs = lvl0("L33") - lufs(TAKE("L33"), pre);
  const g = `[0:a]aformat=channel_layouts=mono,aresample=44100,${pre}volume=${ofs.toFixed(2)}dB,atrim=${(a - LINE.L33.at - 0.02).toFixed(3)}:${(b - LINE.L33.at + 0.05).toFixed(3)},asetpts=PTS-STARTPTS,asplit=${tp.length}${tp.map((_, k) => `[e${k}]`).join("")};` + tp.map((d, k) => `[e${k}]adelay=${Math.round(d * 1000)}:all=1,lowpass=f=${3600 - 500 * k},volume=${(ECHODB[Math.min(i, 2)] - 3.5 * k).toFixed(1)}dB[f${k}]`).join(";") + `;${tp.map((_, k) => `[f${k}]`).join("")}amix=inputs=${tp.length}:normalize=0[o]`;
  ff("-i", TAKE("L33"), "-filter_complex", g, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", w); add(w, a - 0.02, "volume=0dB", 0); rows.push(["L33 echo " + (i + 1), a.toFixed(2), `${ECHODB[Math.min(i, 2)]}`]); });
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip, rel = 0.2) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => { const s = Math.max(0, a - 0.14); return `min(clip((t-${s.toFixed(3)})/0.12,0,1),clip((${(b + rel + 0.02).toFixed(3)}-t)/${rel},0,1))`; }).join("+")}))`;

// ---- the score
BUS = "mus"; for (const [k, dip] of [["orch", 3], ["pluck", 2], ["pulse", 2]]) add(`${D}sound/${k}.ogg`, 0, `volume='${(1 / SC.scale[k]).toFixed(4)}*${under(dip)}':eval=frame`, "st");
BUS = "solo"; add(`${D}sound/tune.ogg`, 0, `volume=${(1 / SC.scale.tune).toFixed(4)}`, "st");      // held 14 dB under any words (HUMDIP below)
to("re");
const src = (id, take) => { let s = id.startsWith("fx:") ? { file: FX(id.slice(3)), skip: 0, hit: FI[id.slice(3)].hit, sec: FI[id.slice(3)].sec } : shelf(id, take); if (!id.startsWith("fx:")) { for (let i = 0; REJ[s.file] && i < 12; i++) s = shelf(id, take + 1 + i); if (REJ[s.file]) throw new Error(`every take of ${id} is thrown out`); } USED.add(s.file); return s; };
const missed = [], late = [];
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
let bedK = 0;
const bed = (sr, a, b, db, { pre = "", fi = 0.3, fo = 0.3, p = 0 } = {}) => {
  if (b - a < 0.06) return; const X = Math.min(0.6, (b - a) / 3), chunks = []; let t = a, i = 0;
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
const HITS = [], hit = (name, t, b = "re") => HITS.push([name, t, b]);
const pick = (a, i) => a[((i % a.length) + a.length) % a.length];
const her = (g) => { const b = BUS; to("her"); g(); to(b); };
let nsuck = 0;
const suck = (t, db = -14, o = {}) => her(() => one(FXN("suck", nsuck++ * 7), t, db, 0.5, { fo: 0.1, p: o.p ?? -0.1, stop: o.stop ?? 0, pre: o.pre ?? "" }));
const strain = (n, t, db, len, o = {}) => her(() => one(FXN("strain", n - 1), t, db, len, { on: o.on ?? false, fi: o.fi ?? 0.02, fo: o.fo ?? 0.3, pre: (o.r ? rate(o.r) : "") + (o.pre ?? ""), p: o.p ?? 0, stop: o.stop ?? 0 }));
const cloth = (id, t, db, len, o = {}) => one(id, t, db, len, { take: o.take ?? 0, on: true, fi: o.fi ?? 0.03, fo: Math.min(o.fo ?? 0.2, len / 2), pre: (o.r ? rate(o.r) : "") + (o.pre ?? "highpass=f=150,"), p: o.p ?? 0, stop: o.stop ?? 0 });
const far = (pre = "") => `highpass=f=120,lowpass=f=2200,aecho=0.8:0.6:90|170:0.35|0.2,${pre}`;

// ==== RAIN, four of them, and the dusk (7-8: no rain); the bed bus. Levels are MEANS.
const TIN = [["rain-attic", 0], ["rain-window", 0], ["rain-attic", 0], ["rain-window", 1]], WIN = [["rain-window", 1], ["rain-window", 0]], DULL = [["window-rain", 0], ["window-rain", 1]], EARTH = [["gh-rain", 0], ["gh-rain", 1], ["gh-rain", 2]], LEAF = [["rain-leaves", 0]];
const rain = (a, b, kind, db, o = {}) => { to("bed"); const k = { tin: () => { bed(TIN, a, b, db, { pre: "highpass=f=350,lowpass=f=4200,", ...o }); bed(WIN, a, b, db - 4, { pre: "highpass=f=250,lowpass=f=3500,", p: -0.3, ...o }); },
  dull: () => { bed(DULL, a, b, db, { pre: "highpass=f=90,lowpass=f=950,", ...o }); bed([["rain-canvas", 0]], a, b, db - 5, { pre: "lowpass=f=700,", p: 0.2, ...o }); },
  earth: () => { bed(EARTH, a, b, db, { pre: "highpass=f=200,lowpass=f=3200,", ...o }); bed([["rain-canvas", 1]], a, b, db - 5, { pre: "highpass=f=300,lowpass=f=3000,", ...o }); }, leaves: () => { bed(LEAF, a, b, db, { pre: "highpass=f=350,", ...o }); bed([["rain-canvas", 1]], a, b, db - 8, { pre: "highpass=f=500,lowpass=f=6000,", p: 0.3, ...o }); } }[kind]; k(); };
const BEDDIP = [];
rain(0, S(7), "tin", -33, { fi: 0.02, fo: 0.25 }); rain(S(9), Q.stop23, "tin", -37, { fi: 0.25, fo: 0.2 });
// 23: from stop23 all rain gets duller (behind the wood of the door); 24-25 the warm room; 26-27 almost none; 28 on wet earth (it thins out for half a second before knock28); 29 the room again; 30 wide and quiet
rain(Q.stop23 - 0.05, S(26), "dull", -34, { fi: 0.2, fo: 0.02 }); rain(S(26), S(28), "dull", -52, { fi: 0.02, fo: 0.2 }); rain(S(28), S(29), "earth", -37, { fi: 0.5, fo: 0.4 });
BEDDIP.push([Q.knock28[0] - 0.55, Q.knock28[0] - 0.02, 16]);
rain(S(29), F(31, "B"), "dull", -34, { fi: 0.15, fo: 0.02 }); BEDDIP.push([Q.rip29 + 0.5, Q.breath30 - 0.05, 22], [Q.breath30, S(31), 13]);
rain(F(31, "B") - 0.02, DUR, "leaves", -32, { fi: 0.02, fo: 0.02 }); BEDDIP.push([S(33), E(33) + 0.9, 7], [VE("L33") + 0.5, VE("L33") + 1.05, 9]);
// dusk without rain: insects, one far night bird, earth
to("bed"); bed([["night-insects", 0], ["crickets-one", 0], ["crickets", 1], ["crickets-one", 1]], S(7) - 0.02, S(9) + 0.05, -34, { pre: "highpass=f=700,lowpass=f=9000,", fi: 0.3, fo: 0.3 }); bed([["fog-air", 0], ["fog-air", 1]], S(7) - 0.02, S(9), -46, { pre: "lowpass=f=700,", fi: 0.3, fo: 0.3 });
one("nightjar", S(7, 0.9), -37, 3.2, { on: true, fi: 0.4, fo: 0.8, pre: "highpass=f=700,lowpass=f=3200,aecho=0.8:0.6:140|290:0.3|0.15,", p: 0.5 }); one("nightjar", S(8, 1.1), -41, 2.2, { take: 0, on: true, fi: 0.4, fo: 0.8, pre: "highpass=f=700,lowpass=f=3000,aecho=0.8:0.6:160|330:0.3|0.15,", p: 0.55 });
// room air, never zero
to("bed"); bed([["cl-room", 0], ["cl-room", 1], ["hk-room", 0]], 0, S(7), -53, { pre: "highpass=f=90,lowpass=f=1800,", fi: 0.01, fo: 0.2 }); bed([["cl-room", 1], ["cl-room", 0]], S(9), DUR, -53, { pre: "highpass=f=90,lowpass=f=1800,", fi: 0.2, fo: 0.01 }); to("re");

// ==== 1: second 0.00 LOUD: wet cloth under strain + her sucked breath (the cluster and the gong are the score). 2: drops on the pillow, Ayu's small breath
strain(3, 0, -5, 1.8, { on: true, fi: 0.005, fo: 0.4, p: 0.1 }); her(() => one(FXN("suck", 0), 0.0, -7, 0.3, { on: true, fi: 0.004, fo: 0.08, p: -0.15 })); hit("breath1", 0.0, "her");
one("sand-hiss", 0.9, -30, 0.35, { take: 1, on: true, fi: 0.02, pre: "highpass=f=1500,", p: 0.3 });
[0.5, 1.25, 2.0].forEach((d, i) => one(["drip", "drip-ceiling", "drip-bowl"][i], S(2, d), -19 - i, 0.5, { take: 0, pre: rate(0.96 + 0.04 * i) + "lowpass=f=3500,", p: 0.3 + 0.1 * i, fo: 0.2 }));
one("bb-breath", VE("L02") + 0.12, -26, 1.0, { take: 1, on: true, fi: 0.05, pre: "highpass=f=250,lowpass=f=4500,", p: -0.3 });
// ==== 3: each hop3 = one heavy wet hop on hollow boards with a creak (hop-1, hop-2) + water that falls from the hem
Q.hop3.forEach((t, i) => { one(FXN("hop", i), t, -3, 1.3, { fo: 0.35, p: 0.1 }); hit(`hop3.${i + 1}`, t); one("splat", t + 0.07, -17, 0.5, { take: 0, pre: "lowpass=f=3500,", p: -0.2 }); one("drip-ceiling", t + 0.5 + 0.25 * i, -24, 0.5, { take: i, p: 0.3 + 0.1 * i }); });
// ==== 4: her cloth a little. 5: listen5: everything stops; a far floor board; tip5: cloth creaks like a rope about to go; ankle5: pulled tight
cloth("mp-fringe", S(4, 0.3), -29, 0.8, { r: 1.0, p: 0.4 });
one("ax-creak", Q.listen5 + 0.7, -26, 0.9, { take: 1, pre: far(), p: -0.5, fo: 0.4 });
strain(1, Q.tip5, -13, 2.1, { on: true, fi: 0.05, fo: 0.4, r: 0.9, p: 0.1, stop: Q.ankle5 - 0.02 }); hit("tip5", Q.tip5 + 0.3, "her");
strain(4, Q.ankle5, -8, 1.7, { fo: 0.3, r: 1.15, p: 0.05 }); hit("ankle5", Q.ankle5, "her");
// ==== 6: tug6 three tugs of cloth; knot1 (slip + the score's drum); step6 two wet bare feet slap on the boards
Q.tug6.forEach((t, i) => { strain(2, t, -15 + i, 0.5, { on: true, fi: 0.02, fo: 0.2, r: 1.1 + 0.1 * i, p: 0.2 }); hit(`tug6.${i + 1}`, t + 0.12, "her"); });
one(FXN("slip", 0), Q.knot1, -10, 0.35, { fo: 0.1, p: 0.1 }); hit("knot1", Q.knot1);
[0, 0.34].forEach((d, i) => { one("gh-wetstep", Q.step6 + d, -6, 0.3, { take: 2 + i, pre: rate(0.9) + "equalizer=f=140:t=o:w=1.5:g=4,", p: -0.2 + 0.4 * i, fo: 0.1 }); hit(`step6.${i + 1}`, Q.step6 + d); });
// ==== 7: each tie falls open softly (the gentle slip), a wooden spade.  8: palm8, earth8: earth falls on the cloth, dull, twice
Q.ties7.forEach((t, i) => { one(FXN("slip", 1 + i), t, -21, 0.35, { pre: "lowpass=f=3200,", p: 0.3, fo: 0.1 }); hit(`ties7.${i + 1}`, t); });
one("wood-clatter", S(7, 0.45), -22, 0.7, { take: 1, pre: rate(0.8) + "lowpass=f=2500,", p: -0.2 }); one("bus-dust", S(7, 1.2), -30, 1.2, { take: 0, on: true, fi: 0.1, pre: "highpass=f=400,", p: -0.3 });
one("hand-pat", Q.palm8, -27, 0.3, { take: 1, pre: "lowpass=f=1800,", p: 0.1 });
one("fx:earth-1", Q.earth8, -8, 1.1, { p: 0.15, fo: 0.4 }); one("fx:earth-2", Q.earth8 + 0.52, -7, 1.1, { p: 0.2, fo: 0.4 }); hit("earth8", Q.earth8);
// ==== 10: creak10 one slow neck / cloth creak; behind the wall a bed creaks; her breath stops
strain(2, Q.creak10, -12, 1.5, { on: true, fi: 0.05, fo: 0.4, r: 0.78, p: 0.1 }); hit("creak10", Q.creak10 + 0.1, "her"); one("dr-mattress-creak", S(10, 0.75), -26, 1.0, { take: 1, pre: "highpass=f=100,lowpass=f=900,", p: 0.6 });
// ==== 11: knot2, knot3 (two knots), out11 dry fingers slide out of the cloth; shut11 HIT: hands snap shut (dry bone + wet cloth; the drum and the brass are the score)
one(FXN("slip", 3), Q.knot2, -9, 0.35, { fo: 0.1, p: -0.2 }); hit("knot2", Q.knot2); one(FXN("slip", 4), Q.knot3, -8, 0.35, { fo: 0.1, p: 0.2 }); one(FXN("slip", 5), Q.knot3 + 0.21, -7, 0.35, { fo: 0.1, p: 0.3 }); hit("knot3", Q.knot3);
cloth("dr-cloth-rasp", Q.out11, -16, 0.7, { take: 1, p: 0.1 }); cloth("dr-hair-hiss", Q.out11 - 0.1, -22, 0.9, { take: 0, p: -0.1 });
one("fx:bone", Q.shut11, -3, 0.75, { fo: 0.3, p: 0 }); hit("shut11", Q.shut11); one("hand-pat", Q.shut11 + 0.01, -10, 0.3, { take: 2, pre: "highpass=f=400,", p: -0.1 }); one("bb-cloth", Q.shut11 + 0.05, -17, 0.6, { take: 2, p: 0.1 });
// ==== 12: pull12 dragging, heels12 squeak on boards.  13: twist13 the bed frame scrapes
one("foot-drag", Q.pull12, -15, E(12) - Q.pull12 - 0.05, { on: true, fi: 0.1, fo: 0.15, pre: "highpass=f=120,lowpass=f=4500,", p: 0.1 });
Q.heels12.forEach((t, i) => { one(FXN("squeak", 2 + 2 * i), t, -9, 0.7, { p: -0.2 + 0.4 * i, fo: 0.2, pre: rate(0.85 + 0.1 * i) }); hit(`heels12.${i + 1}`, t); });
one("dr-brush-scrape", Q.twist13 - 0.02, -9, 1.4, { take: 1, on: true, fi: 0.01, fo: 0.3, pre: rate(0.7) + "highpass=f=90,lowpass=f=3800,", p: -0.2 }); hit("twist13", Q.twist13 + 0.05);
// ==== 14: letgo14 everything stops but rain and her breath; stroke14 a cold hand strokes hair, very softly
suck(Q.letgo14 + 0.18, -11); suck(Q.letgo14 + 1.0, -15);
Q.stroke14.forEach((t, i) => cloth("dr-hair-hiss", t - 0.05, -27, 1.0, { take: 1 + i, p: 0.3, fo: 0.3, pre: "highpass=f=400," }));
// ==== 15: lift15 cloth lifted, back15
cloth("mp-rustle", Q.lift15 - 0.05, -22, 1.1, { take: 1, p: 0.2 }); cloth("dr-cloth-rasp", Q.back15, -26, 0.5, { take: 2, p: 0.15 });
// ==== 16: knock16 = knock28: the same recording (knock-1..3 of ONE take of thump-three), dry on wood, close, patient; then rain only
const KNOCK = (n, t, db, pre = "", p = 0, name = "knock") => { one(`fx:knock-${1 + n}`, t, db, 0.9, { pre, p, fo: 0.35 }); hit(`${name}.${n + 1}`, t); };
Q.knock16.forEach((t, i) => KNOCK(i, t, -4, "", 0.1, "knock16"));
// ==== 17: light17 a switch far away, slippers behind a door, boards, breath held
one("wa-chain", Q.light17, -26, 0.4, { take: 0, pre: far("volume=1,"), p: 0.5, fo: 0.15 }); hit("light17", Q.light17);
[0.35, 0.95, 1.55].forEach((d, i) => one("step-carpet", Q.light17 + d, -31 + i, 0.4, { take: i, pre: "highpass=f=100,lowpass=f=1100,", p: 0.5, fo: 0.15 })); one("ax-creak", Q.light17 + 1.1, -29, 0.8, { take: 3, pre: "lowpass=f=1500,", p: 0.3, fo: 0.3 });
// ==== 18: cloth rustle as the arms open.  19: finger19 ONE drop
cloth("mp-rustle", Q.arms18 - 0.1, -22, 0.8, { take: 2, p: -0.1 }); one("drip-ceiling", Q.finger19, -13, 0.5, { take: 1, pre: "lowpass=f=4500,", p: 0.1, fo: 0.2 }); hit("finger19", Q.finger19);
// ==== 20: the finger pushed away.  21: knot4 (biggest slip yet), hair21 long wet hair falls, touch21 a rope under a finger
cloth("dr-cloth-rasp", Q.push20, -27, 0.5, { take: 0, p: 0.2 });
one(FXN("slip", 6), Q.knot4, -6, 0.35, { fo: 0.1, p: 0, pre: "volume=1," }); one(FXN("slip", 7), Q.knot4 + 0.06, -9, 0.35, { fo: 0.1, p: -0.2, pre: rate(0.9) }); hit("knot4", Q.knot4);
one("tk-wet-slide", Q.hair21, -14, 1.3, { take: 1, on: true, fi: 0.04, fo: 0.4, pre: "highpass=f=200,lowpass=f=5000,", p: -0.1 }); one("splat", Q.hair21 + 0.6, -22, 0.4, { take: 0, pre: "lowpass=f=3000,", p: 0.2 });
strain(2, Q.touch21, -13, 1.3, { on: true, fi: 0.03, fo: 0.3, r: 0.92, p: 0.1 }); hit("touch21", Q.touch21 + 0.1, "her");
// ==== 22: dig22 nails scratching on tight wet cloth, faster; step22 three steps come nearer behind the door, then stop23
{ let t = Q.dig22, g = 0.34, i = 0; while (t < Q.step22 - 0.12) { cloth("dr-cloth-rasp", t, -23 + Math.min(8, i * 0.7), 0.25, { take: i % 4, p: 0.15, r: 1.15 + 0.03 * i, fi: 0.006, fo: 0.08, pre: "highpass=f=700," }); t += g; g = Math.max(0.1, g * 0.86); i++; } hit("dig22", Q.dig22 + 0.1); }
const STEPS = [Q.step22, (Q.step22 + Q.stop23) / 2 - 0.02, Q.stop23 - 0.28];
STEPS.forEach((t, i) => { one("wl-steps", t, -27 + 3 * i, 0.45, { take: i, pre: "highpass=f=90,lowpass=f=1400,", p: 0.6 - 0.2 * i, fo: 0.2 }); hit(`step22.${i + 1}`, t); });
// ==== 23: stop23 the steps stop; the door opens (a real old wooden door, slow); the rain gets duller
one("door-creak-real", Q.stop23 + 0.1, -14, 3.4, { take: 1, on: true, fi: 0.1, fo: 0.9, pre: "highpass=f=70,", p: 0.55 }); hit("stop23", Q.stop23, "none");
// ==== 24: hug24 cloth of the arms (the music box is the score).  25: the hand bell: every ring a little faster, higher and harder; the last two double; a jug, cloth, a bed; everything dead at the first frame of 26
cloth("mp-rustle", Q.hug24 - 0.05, -22, 1.2, { take: 3, p: -0.2 });
Q.bell25.forEach((t, k) => { const r = 1 + 0.025 * k, db = -17 + 0.8 * k, e = S(26) - 0.003; one("bell-hand", t, db, 3.5, { pre: rate(r) + "lowpass=f=6000,", p: 0.35, fo: 0.02, stop: e }); hit(`bell25.${k + 1}`, t); if (k >= 4) one("bell-hand", t + 0.095, db - 3, 3.5, { pre: rate(r * 1.06), p: -0.25, fo: 0.02, stop: e }); });
one("drip-bowl", F(25, "B", 0.05), -25, 0.9, { take: 1, pre: "lowpass=f=4500,", p: 0.3, fo: 0.2, stop: S(26) - 0.003 }); cloth("mp-rustle", F(25, "C", 0.05), -25, 0.6, { take: 0, p: -0.2, stop: S(26) - 0.003 }); one("dr-mattress-creak", F(25, "E", 0.0), -25, 0.8, { take: 2, pre: "highpass=f=100,", p: -0.1, fo: 0.2, stop: S(26) - 0.003 });
// ==== 27: tuck27 a finger strokes hair behind an ear, that is all
Q.tuck27.slice(0, 1).forEach((t) => cloth("dr-hair-hiss", t - 0.05, -31, 0.8, { take: 3, p: 0.3, fo: 0.3, pre: "highpass=f=500," }));
// ==== 28: the three knocks from under wet earth: THE SAME recording, low-passed at 500 Hz, earth in front (dirt); smooth28 a hand pats and smooths the wet earth, slowly, tenderly
Q.knock28.forEach((t, i) => { KNOCK(i, t, -3, "lowpass=f=1100,volume=1.0,", 0, "knock28"); one("bus-dust", t - 0.01, -37, 0.7, { take: 1, on: true, fi: 0.02, fo: 0.3, pre: "highpass=f=250,lowpass=f=2500,", p: 0.1 }); });
one("golem-clay-squelch", Q.smooth28, -20, 1.9, { take: 0, on: true, fi: 0.05, fo: 0.5, pre: rate(0.82) + "lowpass=f=3500,", p: 0.1 }); [0.9, 1.7].forEach((d) => one("hand-pat", Q.smooth28 + d, -24, 0.3, { take: 0, pre: rate(0.8) + "lowpass=f=1500,", p: -0.1 }));
// ==== 29: pull29 cloth pulled tight, twice; rip29 = cloth ripped open with one long tear (+ drum, brass, strings = the score); then everything falls away at once
Q.pull29.forEach((t, i) => { strain(4, t, -9 + 2 * i, 1.4, { on: true, fi: 0.02, fo: 0.3, r: 1.0 + 0.2 * i, p: 0.1 }); hit(`pull29.${i + 1}`, t + 0.1, "her"); });
one("fx:tear", Q.rip29, -1.5, 1.95, { fo: 0.3, p: 0 }); hit("rip29", Q.rip29);
// ==== 30: breath30 ONE long free open breath in, no cloth in it; the room gets wide and quiet; wrists30
hit("breath30", Q.breath30, "wet"); cloth("hand-pat", Q.wrists30, -17, 0.3, { take: 1, p: -0.1, pre: "highpass=f=300," }); cloth("bb-cloth", Q.wrists30 - 0.03, -21, 0.6, { take: 3, p: 0.1 });
{ const w = `${TMP}/room30.wav`; ff("-f", "lavfi", "-i", "anoisesrc=c=white:r=44100:seed=21:a=0.5:d=1.4", "-af", "highpass=f=250,lowpass=f=3500,volume='if(lt(t,0.02),0,exp(-4.2*t))':eval=frame", "-ac", "1", w); BUS = "wet"; const fxn = FXN("free", 0), s = src(fxn), wf = `${TMP}/free-wet.wav`;
  ff("-i", s.file, "-i", w, "-filter_complex", `[0:a]aformat=channel_layouts=mono,aresample=44100,apad=pad_dur=1.3[d];[d][1:a]afir=dry=1:wet=1:gtype=gn[o]`, "-map", "[o]", "-ar", "44100", "-c:a", "pcm_f32le", wf); add(wf, Q.breath30 - s.hit, `atrim=0:2.6,afade=t=in:d=0.02,afade=t=out:st=2.1:d=0.5,volume=${(-4 - level(wf, "", 0, 2.6).peak).toFixed(1)}dB`, 0); rows.push([fxn, Q.breath30.toFixed(2), "-4 (+ the room of 30)"]); to("re"); }
// ==== 31: fall31 a big wet sheet collapses on the boards (NO closing chord); run31 bare feet through mud, leaves whip, a running child's breath
one("fx:wetsheet", Q.fall31, -2, 1.7, { fo: 0.4, p: -0.1 }); hit("fall31", Q.fall31);
{ const a = Q.run31, z = Q.crack32 - 0.012; to("re"); bed([["steps-mud", 0], ["steps-mud", 1], ["barefoot-run", 0]], a, z, -23, { pre: "highpass=f=120,lowpass=f=6000,", fi: 0.02, fo: 0.015, p: 0.1 });
  for (let t = a + 0.35, i = 0; t < z - 0.2; t += 0.86, i++) { one("breath-heavy", t, -22, 0.4, { take: i % 2, on: true, fi: 0.02, fo: 0.15, pre: "highpass=f=250,lowpass=f=4500,", p: -0.1 }); if (i % 2) one("wing-flap", t + 0.3, -26, 0.3, { take: i, pre: "highpass=f=1200,", p: 0.4 - 0.1 * (i % 5), fo: 0.1 }); } hit("run31", a); }
// ==== 32: crack32 a branch cracks, everything holds still; her small fast breath; down32 the hands come down slowly
one("branch-crack", Q.crack32, -2, 0.9, { take: 0, fo: 0.3, p: 0.2 }); hit("crack32", Q.crack32);
{ let t = Q.crack32 + 0.45, i = 0; for (; t < S(33) - 0.4; t += 0.36 + 0.02 * (i % 3), i++) one("breath-scared", t, -29 - (i % 2), 0.3, { take: i % 2, on: true, fi: 0.02, fo: 0.1, pre: "highpass=f=350,lowpass=f=4500,", p: -0.1 }); }
cloth("dr-cloth-rasp", Q.down32, -29, 0.6, { take: 3, p: 0.1, r: 0.9 });
// ==== 34: lamp34 far wet steps coming nearer + the lamp handle squeaks; (the hum and the two cello notes are the score)
{ const a = Math.max(VE("L33") + 1.05, S(34) + 0.6); for (let t = a, i = 0; t < S(35) - 0.1; t += 0.66, i++) { one("gh-wetstep", t, -36 + 1.6 * i, 0.3, { take: i, pre: rate(0.78) + "lowpass=f=1800," + (i < 3 ? "aecho=0.8:0.5:120:0.3," : ""), p: 0.4 - 0.15 * i, fo: 0.1 }); if (i % 2) one("ax-hook", t + 0.3, -37 + 1.5 * i, 0.6, { take: i % 4, pre: "highpass=f=500,lowpass=f=3500,", p: 0.5 - 0.2 * i, fo: 0.3 }); } }
// ==== 35: finger35 the box breaks off (score); then only rain on leaves, ONE drop, her cloth strip at strip35 (THE SAME wet-cloth strain as Grandma's in shot 1: strain-3), and it rings out under the last picture
one("drip", Q.finger35 + 0.75, -20, 0.5, { take: 0, pre: rate(1.08) + "lowpass=f=4500,", p: 0.3, fo: 0.2 });
her(() => one("fx:strapdry-1", Q.strip35, -13, 1.2, { on: true, fi: 0.02, fo: 0.4, p: 0.1 })); hit("strip35", Q.strip35 + 0.1, "her");
// ---- her breath: short, pressed, hoarse sucks of air through cloth, close, between her lines while she is in the picture until 28; a breath sucked in before each of her lines
const GL = ORDER.filter((id) => HAVE.includes(id) && isG28(id)), vox = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a - 0.32, b + 0.15]));
for (const id of GL) { const t = Math.max(0.03, V0(id) - 0.25); if (id !== "L01") { suck(t, -13); hit(`breath-in ${id}`, t, "her"); } }
const SHOTS_MAIN = [1, 2, 3, 5, 6, 12, 14, 19, 21], SHOTS_SOFT = [4, 9, 11, 13, 15, 20, 22, 23, 24];
const free = (a, b) => { const s = vox.filter(([x, y]) => y > a && x < b).sort((p, q) => p[0] - q[0]); let c = a; const o = []; for (const [x, y] of s) { if (x - c > 0) o.push([c, x]); c = Math.max(c, y); } if (b - c > 0) o.push([c, b]); return o; };
for (const n of [...SHOTS_MAIN, ...SHOTS_SOFT, 10, 16]) { let [a, b] = [S(n) + 0.12, E(n) - 0.1]; if (n === 10) b = Math.min(b, Q.creak10 - 0.1); if (n === 16) a = Math.max(a, VE("L16") + 0.2); if (n === 23) a = Math.max(a, Q.stop23 + 3.2); if (n === 24) b = S(24) + 1.0; if (n === 14) a = Math.max(a, Q.letgo14 + 1.8);
  const soft = SHOTS_SOFT.includes(n); for (const [x, y] of free(a, b)) { if (y - x < 0.62) continue; const k = Math.max(1, Math.floor((y - x) / 1.45)); for (let i = 0; i < k; i++) { const t = x + 0.08 + (y - x - 0.3) * (i + 0.35) / k; if (t < 0.4 && n === 1) continue; suck(t, soft ? -19 : -14, { p: -0.1 }); hit(`breath ${n}`, t, "her"); } } }

// ---- the holes: nothing at all but the rain and the air
const HOLES = [["29 it falls away at once", Q.rip29 + 0.85, Q.breath30 - 0.07], ["33 half a second of real quiet", VE("L33") + 0.55, VE("L33") + 1.05]].filter(([, a, b]) => b - a > 0.1);

// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"], END = `atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS`;
const gate = (H, ms = 0.008) => `asetnsamples=64,volume='${H.map(([, a, b]) => `(1-min(clip((t-${a.toFixed(3)})/${ms},0,1),clip((${b.toFixed(3)}-t)/${ms},0,1)))`).join("*")}':eval=frame`;
const bedDip = BEDDIP.length ? `,volume='${BEDDIP.map(([a, b, d]) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${a.toFixed(3)})/0.12,0,1),clip((${b.toFixed(3)}-t)/0.12,0,1)))`).join("*")}':eval=frame` : "";
const stem = (b) => { const a = bus.map((v, i) => (v === b ? i : -1)).filter((i) => i >= 0), out = `${TMP}/${b}.wav`; if (!a.length) { ff("-f", "lavfi", "-t", String(DUR), "-i", "anullsrc=r=44100:cl=stereo", ...O, out); return out; }
  const g = `anullsrc=r=44100:cl=stereo:d=${(DUR + 0.01).toFixed(4)}[z];` + a.map((i) => f[i]).join(";") + ";[z]" + a.map((i) => `[a${i}]`).join("") + `amix=inputs=${a.length + 1}:duration=first:normalize=0:dropout_transition=0` + { vo: ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2", wet: "", her: `,asoftclip=type=tanh:threshold=0.9,${gate(HOLES)}`, mus: `,${gate(HOLES)}`, re: `,highpass=f=32,asoftclip=type=tanh:threshold=0.9,${gate(HOLES)}`, bed: bedDip, solo: `,${gate(HOLES)}` }[b] + `,${END}[o]`;
  let n = 0; const map = new Map(a.map((i) => [i, n++])), gg = g.replace(/\[(\d+):a\]/g, (_, i) => `[${map.get(+i)}:a]`), P = `${TMP}/${b}.txt`; writeFileSync(P, gg); ff(...a.flatMap((i) => ["-i", ins[2 * i + 1]]), "-filter_complex_threads", "2", "-filter_complex_script", P, "-map", "[o]", ...O, out); return out; };
const STEMS = ["vo", "her", "mus", "re", "bed", "solo", "wet"], T0 = Date.now(), lap = (n) => process.env.LAP && console.error(n, ((Date.now() - T0) / 1000).toFixed(0), "s");
writeFileSync(CACHE, JSON.stringify([...lv]));
writeFileSync(`${TMP}/used.txt`, [...USED].sort().join("\n"));
lap("events+levels");
if (process.env.REUSE !== "1") STEMS.forEach(stem);
lap("stems");
ff(...["her", "mus", "re", "bed", "solo"].flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex", "amix=inputs=5:normalize=0", ...O, `${TMP}/novoice.wav`);      // music + effects + rain, no voices, before the carve (the transcriber reads it)
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR, ch = 1) => { if (ch === 1) extra = ["-af", ["pan=mono|c0=0.5*c0+0.5*c1", extra[1]].filter(Boolean).join(",")]; const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", String(ch), "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], over = (x, id) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
// THE TUNE DIP: per voiced run, as much as it takes to lie 14 dB under the voice
const HUMDIP = (() => { const xs = pcm(`${TMP}/solo.wav`), xv0 = pcm(`${TMP}/vo.wav`), out = [];
  for (const id of ORDER) for (const [a, b] of TJ.lines[id].voiced) { const v = HAVE.includes(id) ? rms(xv0, a, b) : -20; let top = -200; for (let t = a; t < b - 0.01; t += 0.2) top = Math.max(top, rms(xs, t, Math.min(b, t + 0.4))); const d = top - (v - 14.8); if (d > 0 && top > -70) out.push([a, b, d, id]); }
  return out; })();
const humVol = HUMDIP.length ? `volume='${HUMDIP.map(([a, b, d]) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - 0.2).toFixed(3)})/0.15,0,1),clip((${(b + 0.3).toFixed(3)}-t)/0.25,0,1)))`).join("*")}':eval=frame` : "anull";
const EXTRA = Object.fromEntries(ORDER.map((id) => [id, 3])), WX = {}, rest = `${TMP}/rest.wav`;
const KEEP = [Q.rip29, Q.shut11, Q.hop3[0], Q.hop3[1], Q.crack32, Q.fall31], kept = (a, b) => KEEP.some((t) => a < t + 0.1 && b > t - 0.02);
const dipAt = (a, b, d, x, y) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${Math.max(0, a - x).toFixed(3)})/${(x * 0.8).toFixed(3)},0,1),clip((${(b + y).toFixed(3)}-t)/${(y * 0.8).toFixed(3)},0,1)))`;
const duck = (part) => `volume='${[...ORDER.flatMap((id) => TJ.lines[id].voiced.reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.3) l[1] = b; else o.push([a, b]); return o; }, []).map(([a, b]) => dipAt(a, b, EXTRA[id] * part, 0.06, 0.08))), ...Object.values(WX).map(([a, b, d]) => dipAt(a, b, d * part, 0.025, 0.025))].join("*")}':eval=frame`;
const carve = (n) => `asetnsamples=128,acrossover=split=900 5000:order=4th[${n}1][${n}2][${n}3];[${n}2]${duck(1)}[${n}4];[${n}1]${duck(0.33)}[${n}5];[${n}3]${duck(0.33)}[${n}6];[${n}5][${n}4][${n}6]amix=inputs=3:normalize=0`;
let M = {}; for (let r = 0; r < 6; r++) {
  const P = `${TMP}/graph.txt`; writeFileSync(P, `[0:a]asplit=2[v][sc];[2:a][3:a][4:a]amix=inputs=3:normalize=0[m0];[m0][sc]sidechaincompress=threshold=0.03:ratio=1.7:attack=20:release=200:makeup=1[m1];[5:a]asetnsamples=128,${humVol},asplit=2[s][so];[so]${END}[hum];[m1][1:a][s]amix=inputs=3:normalize=0,acompressor=threshold=-10dB:ratio=2:attack=6:release=140:makeup=1,${carve("m")}[rc];[rc]asplit=2[r][ro];[v][r][6:a]amix=inputs=3:normalize=0,${END}[out];[ro]${END}[rest]`);
  ff(...STEMS.flatMap((b) => ["-i", `${TMP}/${b}.wav`]), "-filter_complex_script", P, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest, "-map", "[hum]", ...O, `${TMP}/hum.wav`);
  const xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp); for (const id of HAVE) M[id] = over(xv, id) - over(xr, id);
  const bad = HAVE.filter((id) => M[id] < 6.2 && EXTRA[id] < 18), low = HAVE.flatMap((id) => TJ.lines[id].words.map(([w, a, b], i) => [`${id}:${i}`, a, b, rms(xv, a, b) - rms(xr, a, b)])).filter(([k, a, b, v]) => !kept(a, b) && v < 2.6 && (WX[k]?.[2] ?? 0) < 14);
  if ((!bad.length && !low.length) || r === 4) break; bad.forEach((id) => { EXTRA[id] = Math.min(18, EXTRA[id] + (6.8 - M[id]) * 1.25); }); low.forEach(([k, a, b, v]) => { WX[k] = [a, b, Math.min(14, (WX[k]?.[2] ?? 0) + 4.2 - v)]; });
}
lap("carve");
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 7; p++) {
  // a faint night under everything (about -60 dB): digital zero sounds like a dropout. The loop: 40 ms fade to zero at the very end and 3 ms from zero at the start: the last sample meets the first without a click
  ff("-i", pre, "-filter_complex", `anoisesrc=c=pink:r=44100:seed=7:a=0.006:d=${DUR.toFixed(4)},lowpass=f=1100,pan=stereo|c0=c0|c1=c0[nt];[0:a]highpass=f=42,volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.80:attack=1.5:release=70:level=false,aresample=44100,atrim=0:${DUR.toFixed(4)},asetpts=PTS-STARTPTS[mm];[mm][nt]amix=inputs=2:duration=first:normalize=0,afade=t=in:d=0.003,afade=t=out:st=${(DUR - 0.04).toFixed(4)}:d=0.04:curve=hsin[o]`, "-map", "[o]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  m = loud(mixPath); if (Math.abs(m.I + 14) < 0.12) break; gain += -14 - m.I;
}
lap("master");
// ---- checks
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB${TEST ? " | TEST VOICES from " + TEST : ""}`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| begun later so that their hit is heard:", late.join(" ") || "none", "| still cut before it:", missed.join(" ") || "none", "|", MISSING.length ? `NO RECORDING (left out): ${MISSING.join(" ")}` : "every line has its take");
const fm = pcm(mixPath), xv = pcm(`${TMP}/vo.wav`, bp), xr = pcm(rest, bp), rf = pcm(rest), allv = pcm(`${TMP}/vo.wav`), xh = pcm(`${TMP}/hum.wav`);
const rows_ = HAVE.filter((id) => TJ.lines[id].voiced.length);
console.log("line: dB over all the rest (1-4 kHz) / level in the mix / carve:", rows_.map((id) => `${id} ${M[id].toFixed(1)}/${over(fm, id).toFixed(1)}/${EXTRA[id].toFixed(0)}`).join("  ") || "no voices");
console.log("under 6 dB:", rows_.filter((id) => M[id] < 6).join(" ") || "none", "| voices alone, full band:", rows_.map((id) => `${id} ${(over(allv, id) + gain).toFixed(1)}`).join(" "));
console.log("words less than 2 dB over the rest:", rows_.flatMap((id) => TJ.lines[id].words.map(([w, a, b]) => [`${id} ${w}`, rms(xv, a, b) - rms(xr, a, b)])).filter((r) => r[1] < 2).map(([w, d]) => `${w} ${d.toFixed(1)}`).join("  ") || "none");
{ const r = rows_.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [id, over(allv, id) - rms(xh, a, b)])).filter(([, d]) => d < 60); console.log("the box / hum under words, dB below the voice:", r.length ? r.sort((a, b) => a[1] - b[1]).slice(0, 8).map(([i, d]) => `${i} ${d.toFixed(1)}`).join("  ") : "no voices", "| dipped under:", HUMDIP.map((h) => `${h[3]} ${h[2].toFixed(0)}`).join(" ") || "none"); }
console.log("per shot, rms/peak | without voices:", TJ.shots.map((s) => `${s.shot}: ${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)} | ${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("   "));
console.log(`first 3 s: ${rms(fm, 0, 3).toFixed(1)} dB, whole film ${rms(fm, 0, DUR).toFixed(1)} dB; without voices ${(rms(rf, 0, 3) + gain).toFixed(1)} / ${(rms(rf, 0, DUR) + gain).toFixed(1)}`);
const HZ = 44100, SX = {}, sx = (b) => (SX[b] ??= pcm(`${TMP}/${b}.wav`, b === "re" || b === "her" ? ["-af", "highpass=f=200"] : [], HZ)), env = (a, t, n = 132) => { let s = 0; const i0 = Math.round(t * HZ); for (let i = i0; i < i0 + n; i++) s += (a[i] ?? 0) ** 2; return Math.sqrt(s / n); };
const onset = (a, t, w = 0.03) => { let best = 0, at = 0, top = 0; for (let d = -w; d <= w; d += 0.001) top = Math.max(top, env(a, t + d)); const G = []; for (let d = -w; d <= w; d += 0.001) G.push([d, env(a, t + d) - env(a, t + d - 0.004)]); best = Math.max(...G.map((g) => g[1])); { const k = G.findIndex((g) => g[1] > 0.5 * best); at = G.slice(k, k + 5).reduce((x, y) => (y[1] > x[1] ? y : x))[0]; } return [Math.round(at * 1000) + 1, Math.round(dB(top) + gain)]; };
const ho = HITS.filter((h) => !["none"].includes(h[2])).filter((h) => !/^(breath|tug6|slip|tip5|creak10|touch21|dig22|step22)/.test(h[0]) || /step22\.1/.test(h[0])).map(([n, t, b]) => [n, t, ...onset(sx(b), t)]);
console.log("hits: name@cue steepest rise ms (level dB):", ho.map(([n, t, d, l]) => `${n}@${t.toFixed(2)} ${d}(${l})`).join("  ")); console.log("hits over 15 ms:", ho.filter((h) => Math.abs(h[2]) > 15).map((h) => `${h[0]} ${h[2]}`).join(", ") || "none", "| hits under -50 dB:", ho.filter((h) => h[3] < -50).map((h) => h[0]).join(", ") || "none");
const MU = pcm(`${TMP}/mus.wav`, ["-af", "highpass=f=200"], HZ); console.log("score blows (above 200 Hz), ms from the cue:", [["hop3.1", Q.hop3[0]], ["hop3.2", Q.hop3[1]], ["knot1", Q.knot1], ["knot2", Q.knot2], ["knot3", Q.knot3], ["shut11", Q.shut11], ["twist13", Q.twist13], ["knot4", Q.knot4], ["rip29", Q.rip29], ["hide4", Q.hide4]].map(([n, t]) => `${n} ${onset(MU, t)[0]}`).join("  "), "| music box notes (solo bus):", (() => { const X = sx("solo"); return [["box24", Q.box24], ["box35", SC.box35]].map(([n, t]) => `${n} ${onset(X, t, 0.05)[0]}`).join(" "); })());
{ const X = sx("mus"), Z = sx("solo"), Rr = sx("re"), rr = (a, t0, t1) => rms(a, t0, t1, HZ), stop = (n, a, t) => { const r = rr(a, t - 0.1, t - 0.01); let d = -0.012; while (d < 0.3 && rr(a, t + d, t + d + 0.006) > r - 20) d += 0.002; return `${n} ${Math.round(d * 1000)}`; };
  console.log("stops, ms until 20 dB down:", [stop("letgo14 music", X, Q.letgo14), stop("listen5 music", X, Q.listen5), stop("stop23 music", X, Q.stop23), stop("26 box + bell", Z, S(26)), stop("26 bell", Rr, S(26)), stop("crack32 drum", X, Q.crack32), stop("finger35 box", Z, Q.finger35), stop("32 string", X, S(33))].join("  ")); }
console.log("quiet places, dB without the voices:", [["16 rain only", Q.knock16[2] + 0.15, V0("L16") - 0.05], ["27", S(27, 0.2), E(27) - 0.2], ["33 real quiet", VE("L33") + 0.6, VE("L33") + 1.0], ["30", Q.breath30 + 1.9, S(31) - 0.05], ["35 after the box", Q.finger35 + 0.2, Q.strip35 - 0.1]].map(([n, a, b]) => b - a > 0.05 ? `${n} ${(rms(rf, a, b) + gain).toFixed(0)}` : `${n} -`).join("  "));
{ const L = [], sh = (t) => TJ.shots.find((s) => t < s.t1 - 1e-6)?.shot; for (let t = 0; t < DUR - 0.08; t += 0.02) L.push([t, rms(fm, t, t + 0.08)]); L.sort((a, b) => b[1] - a[1]); const top = []; for (const [t, v] of L) if (top.every(([u]) => Math.abs(u - t) > 0.6)) { top.push([t, v]); if (top.length === 12) break; } console.log("the twelve loudest places (80 ms):", top.map(([t, v]) => `${t.toFixed(2)} (shot ${sh(t)}) ${v.toFixed(1)}`).join("  ")); }
const f44 = pcm(mixPath, [], HZ, 2), nX = f44.length / 2; let jump = 0; for (let i = nX - 200; i < nX - 1; i++) jump = Math.max(jump, Math.abs(f44[2 * i + 2] - f44[2 * i]));
console.log(`loop: step from the last sample to the first ${Math.abs(f44[0] - f44[2 * (nX - 1)]).toFixed(4)} (biggest step in the last 5 ms ${jump.toFixed(4)}), level last 100 ms ${rms(fm, DUR - 0.1, DUR).toFixed(0)}, first 100 ms ${rms(fm, 0, 0.1).toFixed(0)}`);
console.log("the music box:", `24: ${SC.boxseq.length} notes played of the tune from ${Q.box24}, 35: from ${SC.box35}`);
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join(" ")).join("\n"));
