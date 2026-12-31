// Sound mix for Nobody touches her neck: voices + the score (sound/score.py: HIS whistled tune, HER mother's tune, horror strings) +
// real effects -> mix at the board's 1x clock.
//   node storyboards/series/legend/greenbrier/tools/hits.mjs                              (when a scene file moved)
//   python3 storyboards/series/legend/greenbrier/sound/score.py out/instruments           (when timing.json or hits.json moved)
//   node storyboards/series/legend/greenbrier/greenbrier-mix.mjs [out.wav]                (voices in out/legend-greenbrier/vo)
// Every picture moment comes by name from hits.json: H(shot, name). One-shots are set by PEAK (dBFS), beds by MEAN, voices by
// loudness; all measured. Files come through shelf() (lead-in skipped, loudest moment on the picture). No loop: a bed is laid from
// different takes and offsets, crossfaded. THE SIGNATURE = one recording (house-creak, an old wooden chair), dry and identical
// everywhere: part A (the head turns), part B (it lands). The film ends on the first half of A and begins with the second half.
import { readFileSync, readdirSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), HJ = JSON.parse(readFileSync(D + "hits.json", "utf8"));
const [mixPath = "/mnt/project-files/videos/folklore-legend/greenbrier/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const VO = "out/legend-greenbrier/vo", TMP = "out/legend-greenbrier/sound"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => (SH[n].framings?.find((f) => f[0] === k)?.[1] ?? SH[n].t0) + s;
const missing = new Set(), H = (n, name, fall = 0) => { const v = HJ[n]?.[name]; if (v == null) { missing.add(`${n}.${name}`); return S(n, fall); } return v; };
const VE = (id, s = 0) => TJ.lines[id].voEnd + s;
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), lv = new Map(), silent = new Set();
const level = (file, pre, a = 0, len = 0) => {
  const key = [file, pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a ? ["-ss", String(a)] : []), "-i", file, ...(len ? ["-t", String(len)] : []), "-af", `${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  if (!/max_volume/.test(t)) throw new Error(`level: ${file} ${pre}\n${t.slice(-600)}`);
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-91"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o);
  if (o.peak < -60) silent.add(`${file}@${a}`); return o;
};
// a sound of our own library that isn't on the shelf yet: measured here the same way
const raws = new Map(), get = (id, take = 0) => {
  try { return shelf(id, take); } catch (e) { if (!/no "/.test(e.message)) throw e; }
  const key = id + take; if (raws.has(key)) return raws.get(key);
  const l = readdirSync(`assets/sfx/ai/${id}`).sort(), file = `assets/sfx/ai/${id}/${l[take % l.length]}`, b = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", "24000", "-f", "f32le", "-"], { maxBuffer: 1 << 27 });
  const x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), e = []; for (let i = 0; i < x.length; i += 240) { let s = 0; for (let k = i; k < Math.min(x.length, i + 240); k++) s += x[k] * x[k]; e.push(s); }
  const m = Math.max(...e), on = Math.max(0, e.findIndex((v) => v >= m / 100) - 1), o = { file, sec: x.length / 24000, skip: on < 3 ? 0 : on / 100, hit: e.indexOf(m) / 100 }; raws.set(key, o); return o;
};
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: at + dur(`${VO}/${id}.wav`) }; }
const ins = [], f = [], rows = [];
const add = (file, t0, chain) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1;
  f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : ""},adelay=${Math.round(Math.max(0, t0) * 44100)}S:all=1[a${k}]`);
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`;

// ---- voices: all full and close; Clara a little cooler and closer; the cell is a short stone room
const COOL = "equalizer=f=240:t=q:w=1:g=-1.5,equalizer=f=3400:t=q:w=1:g=2,", CELL = "aecho=0.92:0.85:23|41|67:0.2|0.13|0.07,";
const VOX = { N: [-0.5, ""], M: [0.7, ""], C: [1.6, COOL], H: [1.2, ""], S: [1.2, ""], L03: [10, "equalizer=f=2600:t=q:w=1:g=3,acompressor=threshold=-28dB:ratio=6:attack=1:release=50:makeup=8,alimiter=limit=0.22:attack=1:release=30:level=false,"], L09: [2.4, ""], L10: [3.0, COOL], L13: [3.0, ""], L20: [2.6, COOL], L12: [2.0, COOL], L24: [3.6, "equalizer=f=200:t=q:w=1:g=2,"], L25: [2.2, ""], L27: [2.0, CELL] };
for (const id of ORDER) {
  const p = `${VO}/${id}.wav`, [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""];
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.92:level=false`);
}
const NV = ins.length / 2;
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a - 0.2 && l.at < b + 0.2).map((l) => `min(clip((t-${(l.at - a - 0.16).toFixed(2)})/0.14,0,1),clip((${(TJ.lines[l.id].voEnd - a + 0.26).toFixed(2)}-t)/0.22,0,1))`);

// ---- the score (already placed on the board clock); steps back under every line
const SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8"));
const music = (file, scale, a, b, db, dip, pre = "") => { const sp = speech(a, b); add(D + "sound/" + file, a, `atrim=start=${a.toFixed(3)}:end=${b.toFixed(3)},asetpts=PTS-STARTPTS,${pre}volume='${(lin(db) / scale).toFixed(4)}*(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${sp.join("+") || 0}))':eval=frame`); };
music("score.ogg", SC.scale, 0, S(23), -1.5, 9); music("score.ogg", SC.scale, S(23), S(24), -4, 0);   // 23: the cloth is in front, the line behind it
music("score.ogg", SC.scale, S(24), S(25), -1.5, 0); music("score.ogg", SC.scale, S(25), H(27, "grab"), 0.5, 7); music("score.ogg", SC.scale, H(27, "grab"), DUR, -1.5, 9);
const VIEW = H(11, "view", 1.95);
music("whistle.ogg", SC.whistleScale, S(7), S(8, 0.03), -2, 8, "aecho=0.95:0.9:130:0.08,");                         // 7: outdoors
music("whistle.ogg", SC.whistleScale, S(11), VIEW, -1, 6, "lowpass=f=1000,lowpass=f=1500,");                      // 11: behind the glass; when the window comes into view it opens
music("whistle.ogg", SC.whistleScale, VIEW, S(12), 1, 5, "lowpass=f=1900,");
music("whistle.ogg", SC.whistleScale, S(15), S(17), -4, 7); music("whistle.ogg", SC.whistleScale, S(28), S(29, 0.1), 1, 3);

const soft = (db) => (db > -9 ? -9 + (db + 9) * 0.45 : db);   // the loudest hits stay under the master limiter
// ---- one sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped)
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, stop = 0, on = false } = {}) => {
  const s = get(id, take), file = s.file, skip = s.skip, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1;
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${skip},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(soft(db) - m.peak).toFixed(2)}dB`);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// one slice of a file (from `ss`, `len` long), its start at t
const cut = (id, take, ss, t, db, len, pre = "", fo = 0.08) => {
  const file = get(id, take).file, m = level(file, pre, ss, len);
  add(file, t, `atrim=start=${ss},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=0.004,afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(soft(db) - m.peak).toFixed(2)}dB`);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// a bed with no loop: chunks of different takes / offsets, crossfaded; db = mean
let bedK = 0;
const bed = (src, a, b, db, { pre = "", fi = 0.3, fo = 0.3 } = {}) => {
  const X = 0.6, chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = src[(bedK + i) % src.length], s = get(id, take), L = s.sec, want = Math.min(b - t, L - 0.2), ss = Math.max(0, Math.min(L - want - 0.1, ((bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))));
    chunks.push([s.file, ss, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB`);
  });
  bedK++; rows.push(["bed " + src[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};

const onset = (p) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, "-ac", "1", "-ar", "44100", "-f", "f32le", "-"], { maxBuffer: 1 << 27 }); const a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let m = 0; for (const v of a) m = Math.max(m, Math.abs(v)); return a.findIndex((v) => Math.abs(v) > 0.2 * m) / 44100; };
const trimOn = (file, pre, out) => { ff("-i", file, "-af", pre, "-ar", "44100", "-ac", "1", `${TMP}/raw.wav`); ff("-i", `${TMP}/raw.wav`, "-af", `atrim=start=${Math.max(0, onset(`${TMP}/raw.wav`) - 0.001).toFixed(4)},asetpts=PTS-STARTPTS`, out); };
// ==== THE SIGNATURE: one recording, two parts, their first tick at sample 0 (B: `land` = where its loudest tick is)
const SIG = shelf("house-creak").file, SQ = "asetrate=33075,aresample=44100,highpass=f=70,equalizer=f=260:t=q:w=1:g=6,equalizer=f=1500:t=q:w=1:g=3,acompressor=threshold=-30dB:ratio=3:attack=1:release=60:makeup=6,";
const A = `${TMP}/sigA.wav`, B = `${TMP}/sigB.wav`;
trimOn(SIG, `atrim=start=4.150:end=4.400,asetpts=PTS-STARTPTS,${SQ}afade=t=out:st=0.29:d=0.04`, A);
trimOn(SIG, `atrim=start=5.515:end=6.000,asetpts=PTS-STARTPTS,${SQ}afade=t=out:st=0.58:d=0.06`, B);
const top = (p) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, "-ac", "1", "-ar", "44100", "-f", "f32le", "-"]), a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let k = 0; a.forEach((v, i) => { if (Math.abs(v) > Math.abs(a[k])) k = i; }); return k / 44100; };
const LAND = top(B), LA = dur(A), HALF = 0.15, pkA = level(A, "").peak, pkB = level(B, "").peak;
const sig = (part, t, db, pre = "", a = 0, b = 9) => { add(part, t, `atrim=start=${a}:end=${b},asetpts=PTS-STARTPTS,${pre}volume=${(db - 3.5 - (part === A ? pkA : pkB)).toFixed(2)}dB`); rows.push(["SIGNATURE", t.toFixed(3), `${db}`]); };
sig(A, 0, -5, "", HALF);                                                                                 // frame 0: its second half (the first half is the film's last sound)
sig(A, H(1, "roll", 0.6), 0); sig(B, H(1, "land", 1.7) - LAND, 0);
for (let k = 0; k < 5; k++) sig(A, H(24, `turn${k + 1}`, 0.5 + 0.5 * k), -3 + 0.3 * k, k ? rate(1 - 0.035 * k) : "");   // each a little lower
sig(A, H(32, "turn1", 0.14), -3); sig(A, H(34, "turn1", 0.34), -3); sig(A, H(34, "turn2", 0.84), -2.5); sig(A, DUR - HALF, -5, "", 0, HALF);
const SIGT = [[1, H(1, "roll", 0.6)], ...[1, 2, 3, 4, 5].map((k) => [24, H(24, `turn${k}`, 0.5 * k)]), [32, H(32, "turn1", 0.14)], [34, H(34, "turn1", 0.34)], [34, H(34, "turn2", 0.84)]];

// ==== own composites from real parts: the two pulls (2 = 15), a snow step, the glass knock, the spade
const comp = (parts, out, post = "anull") => { const a = [], g = []; parts.forEach(([id, take, ss, len, at, db, pre = ""], i) => { const p = get(id, take).file, m = level(p, pre, ss, len); a.push("-i", p); g.push(`[${i}:a]aformat=channel_layouts=mono,aresample=44100,atrim=start=${ss}:end=${ss + len},asetpts=PTS-STARTPTS,${pre}afade=t=in:d=0.003,afade=t=out:st=${Math.max(0, len * 0.6).toFixed(3)}:d=${(len * 0.4).toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB,adelay=${Math.round(at * 1000)}:all=1[p${i}]`); }); ff(...a, "-filter_complex", g.join(";") + ";" + parts.map((_, i) => `[p${i}]`).join("") + `amix=inputs=${parts.length}:normalize=0:duration=longest,${post}[o]`, "-map", "[o]", "-ar", "44100", "-ac", "1", out); };
const file = (p, t, db, pre = "") => { add(p, t, `${pre}volume=${(soft(db) - level(p, pre).peak).toFixed(2)}dB`); rows.push([p.split("/").pop().replace(".wav", ""), t.toFixed(2), `${db}`]); };
const PULL = `${TMP}/pull.wav`, GK = `${TMP}/glassknock.wav`, SPADE = `${TMP}/spade.wav`, NAIL = `${TMP}/nail.wav`;
comp([["vl-sheet-slide", 0, 0.95, 0.42, 0, -9, "highpass=f=500,"], ["leather-rub", 0, 2.40, 0.14, 0.12, -3], ["leather-rub", 0, 1.45, 0.12, 0.27, -5], ["s2-string", 1, 0.2, 0.26, 0.05, -5]], PULL, "equalizer=f=350:t=q:w=1:g=4");
comp([["wl-knock", 1, 0, 0.3, 0, -2], ["glass-tap-nail", 0, 0.385, 0.25, 0.002, -12]], GK, "lowpass=f=2400");
comp([["anvil", 0, 1.23, 0.5, 0, -5, "asetrate=57330,aresample=44100,highpass=f=700,"], ["sd-ice", 1, 0, 0.35, 0, -2], ["anvil", 0, 3.26, 0.22, 0.17, -15, "asetrate=61000,aresample=44100,highpass=f=900,"], ["sd-ice", 2, 0, 0.2, 0.17, -13]], SPADE, "aecho=0.95:0.9:95|170:0.14|0.07");
const SNOW = [0.40, 1.08, 1.76, 2.42, 3.16, 4.60, 5.28]; let sn = 0;
const snow = (t, db, len = 0.27, r = 1) => cut("steps-snow-real", 1, SNOW[sn++ % 7], t - 0.07 / r, db, len / r, r === 1 ? "" : rate(r), 0.1);

// ==== rooms, weather, people (no hum: real fire, wind, street, crowd)
const FIRE = [["fire-crackle", 0], ["fire-crackle", 1]], WIND = [["winter-wind", 0], ["wind-grass", 0], ["winter-wind", 1]], CROWD = [["vl-crowd-outdoor", 0], ["vl-crowd-outdoor", 1], ["vl-crowd-outdoor", 2]], HOWL = [["wind-howl", 0], ["wind-howl", 2]];
const HP = "highpass=f=250,", CATCH = H(3, "catch", 0.45), HEADS = H(28, "heads", 1.5);
bed(FIRE, 0, S(6), -47, { pre: HP, fi: 0.02 }); bed(CROWD, 0, CATCH, -37, { pre: "highpass=f=180,lowpass=f=1500,", fi: 0.02, fo: 0.02 });
bed(FIRE, S(6), H(6, "nail3", 3.6) + 0.17, -48, { pre: "lowpass=f=900,highpass=f=150,", fi: 0.02, fo: 0.02 });      // from inside
bed(WIND, S(7), S(8), -38, { pre: HP, fi: 0.02, fo: 0.02 });
bed([["wind-chimney", 0]], F(8, "B"), S(10), -44, { pre: "highpass=f=180,", fi: 0.3, fo: 0.05 });
bed([["horse-walk", 0]], S(11), S(12), -33, { fi: 0.01, fo: 0.01 }); bed(CROWD, S(11), S(12), -37, { pre: HP, fi: 0.01, fo: 0.01 });
bed([["wind-chimney", 1], ["winter-wind", 1]], S(12), S(15), -42, { pre: HP, fi: 0.05, fo: 0.02 });
bed([["coals", 0]], S(15), S(17), -46, { pre: HP, fi: 0.02, fo: 0.02 }); bed(CROWD, S(15), S(17), -45, { pre: "lowpass=f=700,", fi: 0.02, fo: 0.02 });
bed(WIND, S(17), S(19), -43, { pre: HP, fi: 0.05, fo: 0.02 });
bed([["wind-window", 0], ["winter-wind", 0]], S(20), S(21), -38, { pre: "highpass=f=180,", fi: 0.1, fo: 0.1 });
bed(FIRE, H(21, "candle", 0.3) + 0.3, S(24), -47, { pre: HP, fi: 0.3, fo: 0.01 }); bed(FIRE, H(24, "land", 3.56) + 0.1, S(26), -43, { pre: HP, fi: 0.4, fo: 0.1 });
bed(WIND, S(26), S(27), -36, { pre: HP, fi: 0.08, fo: 0.2 }); bed([["vl-m-morning", 1]], S(27), H(27, "grab", 2.6), -44, { pre: HP, fi: 0.3, fo: 0.1 });
bed(CROWD, S(28), HEADS, -30, { pre: HP, fi: 0.02, fo: 0.01 }); bed(WIND, HEADS, S(29), -42, { pre: HP, fi: 0.2, fo: 0.02 });
bed([["winter-wind", 1], ["wind-grass", 0]], S(29), S(30), -39, { pre: HP, fi: 0.02, fo: 0.02 });
bed(WIND, S(30), H(30, "off", 1.2), -46, { pre: "lowpass=f=500,", fi: 0.02, fo: 0.05 }); bed([["wind-gust", 0], ["winter-wind", 0]], H(30, "off", 1.2), H(30, "land", 4.88) + 0.1, -33, { pre: "highpass=f=180,", fi: 0.1, fo: 0.08 });
bed(HOWL, S(31, 0.5), S(34), -43, { pre: "highpass=f=200,lowpass=f=1800,", fi: 0.5, fo: 0.3 }); bed(HOWL, S(34, -0.3), DUR, -48, { pre: "highpass=f=200,lowpass=f=1800,", fi: 0.3, fo: 0.003 });

// ==== bells: one far stroke in 7, tried in 20, the wedding from 26, cut in the middle when the heads turn
one("kr-church-bell", S(7, 0.55), -17, 3.2, { stop: S(8), fo: 0.05, pre: "lowpass=f=2200,aecho=0.9:0.8:210:0.25," });
[[0.12, 0, -20, 1], [0.95, 3, -23, 1.06], [2.35, 1, -20, 0.94], [2.95, 2, -24, 1.06]].forEach(([s, k, db, r]) => one("kr-church-bell", S(20, s), db, 2.6, { take: k, fo: 0.8, stop: S(21), pre: rate(r) + "lowpass=f=1700,aecho=0.9:0.8:240:0.25," }));
const wed = (a, b, take, ss, db, lp, fi, fo) => { const s = get("bells-church", take), L = b - a, pre = lp ? `lowpass=f=${lp},` : "", m = level(s.file, pre, ss, L); add(s.file, a, `atrim=start=${ss}:end=${(ss + L).toFixed(3)},asetpts=PTS-STARTPTS,${pre}afade=t=in:d=${fi}:curve=qsin,afade=t=out:st=${(L - fo).toFixed(3)}:d=${fo}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB`); rows.push(["wedding bells", `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]); };
const G27 = H(27, "grab", 2.6);
wed(S(26, 0.7), S(27, 0.3), 1, 1.8, -36, 1100, 1.4, 0.3); wed(S(27), G27 + 0.1, 1, 3.8, -30, 2200, 0.3, 0.1); wed(G27, S(28, 0.05), 1, 7.2, -24, 4000, 0.1, 0.05); wed(S(28), HEADS, 1, 7.8, -19, 0, 0.05, 0.004);

// ==== 1: he lets go, twice; the bow doesn't move
one("iz-handlaid", H(1, "letgo", 0.35), -18, 0.5, { pre: "highpass=f=150," }); one("iz-cloth", H(1, "letgo2", 0.55), -20, 0.35, { take: 2 }); one("bb-cloth", H(1, "land", 1.7) + 0.05, -20, 0.5, { take: 1 });
// ==== 2: hands shoot back, the head is set straight, two pulls
one("vl-cloth-throw", H(2, "snatch", 0.02) + 0.06, -9, 0.4, { take: 2 }); one("hand-pat", H(2, "head", 0.12), -9, 0.35, { take: 1 }); one("s2-neck", H(2, "straight", 0.36), -8, 0.4, { take: 0 });
file(PULL, H(2, "pull1", 0.95) - 0.1, -4); file(PULL, H(2, "pull2", 1.5) - 0.1, -3);
one("sigh-man", H(2, "smile", 2.05), -24, 0.8, { take: 2 });
// ==== 3: the catch
one("iz-cloth", H(3, "reach", 0.02) + 0.2, -15, 0.4, { take: 3, stop: CATCH }); one("hand-pat", CATCH, -2, 0.35, { take: 1 }); one("bony-clap", CATCH + 0.002, -9, 0.2, { take: 1 }); one("vl-cloth-throw", CATCH, -12, 0.2, { take: 0 });
one("iz-cloth", H(3, "turn", 0.7) + 0.05, -24, 0.35, { take: 3 }); one("s2-skirt", H(3, "turn", 0.7) + 0.55, -26, 0.4, { take: 1 }); one("re-gasp", CATCH + 0.12, -26, 0.4, { take: 1 });
// ==== 4-5: a clock, single ticks; his thumb still presses
const tick = (t, db, k = 0) => one("ax-clock", t, db, 0.3, { take: k % 2, fo: 0.15 });
for (let t = S(4, 0.3), k = 0; t < S(6, -0.2); t += 0.96, k++) tick(t, -14 + (k > 2 ? 2 : 0), k);
cut("leather-rub", 0, 2.96, H(4, "press", 1.45), -15, 0.16); cut("leather-rub", 0, 0.38, H(4, "press", 1.45) + 0.2, -19, 0.14); one("wl-breath", S(5, 0.35), -23, 1.1, { take: 3 });
one("heartbeat", H(5, "us", 1.95), -10, 0.6); 
// ==== 6: the lid, her hand, three fingers, dark, three nails
one("rock-scrape", H(6, "lid", 0.12) + 0.45, -15, 1.0, { stop: H(6, "stop", 0.8), pre: rate(0.8) }); one("hut-groan", H(6, "lid", 0.12) + 0.3, -17, 0.9, { take: 1, on: true, stop: H(6, "stop", 0.8) + 0.1 });
one("thump-wood", H(6, "stop", 0.8), -8, 0.33); one("hand-pat", H(6, "stop", 0.8), -13, 0.3, { take: 2 });
[1, 2, 3].forEach((k) => { one("iz-knuckle", H(6, `finger${k}`, 0.8 + 0.32 * k), -10, 0.12, { take: k }); one("iz-cloth", H(6, `finger${k}`, 0.8 + 0.32 * k) + 0.03, -21, 0.25, { take: 2 }); });
one("chest-lid", H(6, "shut", 2.6), -5, 0.5, { fo: 0.35 }); one("golem-attic-thud", H(6, "shut", 2.6), -8, 0.4);
[[1, 0.768, -3], [2, 2.258, -2], [3, 3.716, -1]].forEach(([k, ss, db]) => { const t = H(6, `nail${k}`, 2.85 + 0.38 * (k - 1)); cut("hammer-nail", 1, ss, t - 0.008, db, 0.17, rate(0.86), 0.08); cut("anvil", 0, 3.262, t - 0.004, db - 9, 0.16, rate(0.8) + "highpass=f=500,", 0.1); one("bus-wood", t, db - 5, 0.17, { fo: 0.08 }); });
// ==== 7: snow, crows, the hat; his steps are the beat of his tune
[1, 2, 3, 4, 5, 6].forEach((k) => snow(H(7, `step${k}`, 0.02 + 0.4 * k), -12 - (k % 2) * 1.5)); one("iz-cloth", H(7, "hat", 0.18), -18, 0.35, { take: 3 }); one("iz-cloth", H(7, "lift", 2.7), -19, 0.35, { take: 2 });
one("crows", S(7, 1.6), -20, 1.6, { take: 1, fo: 0.4, pre: "lowpass=f=3500,aecho=0.9:0.8:180:0.2," }); one("raven", S(7, 3.1), -23, 0.6, { take: 2, stop: S(8), fo: 0.05 });
// ==== 8: tick, tick, and the clock stops. The head sinks, a hand catches it, earth falls out of her sleeve
one("clock-old", S(8, 0.1), -9, 0.3, { take: 0, stop: F(8, "B") }); one("ax-clock", S(8, 0.12), -8, 0.3); one("ax-clock", S(8, 0.6), -7, 0.12, { take: 1, stop: F(8, "B"), fo: 0.02 }); one("s2-spring", F(8, "B", -0.02), -17, 0.3, { take: 1 });
one("s2-scared", H(8, "see", 0.7) + 0.25, -20, 0.5); one("s2-neck", H(8, "sink", 1.42), -6, 0.5, { take: 2 }); one("wood-voice", H(8, "sink", 1.42) + 0.15, -21, 0.8, { take: 0, pre: rate(0.7) });
one("hand-pat", H(8, "catch", 2.2), -12, 0.35, { take: 2, pre: "lowpass=f=1800," }); one("iz-dust", H(8, "catch", 2.2) + 0.35, -21, 1.3, { take: 0, fo: 0.6 }); one("house-creak", S(8, 3.2), -27, 0.6, { on: true, pre: rate(0.6) });
// ==== 9: heel first, backwards
[["step1", "land1", 0.5, 0.86, 0], ["step2", "land2", 1.42, 2.12, 1]].forEach(([a, b, x, y, k]) => { const u = H(9, a, x), v = H(9, b, y); cut("iz-robe", 0, 2.7, u, -17 + 2 * k, Math.max(0.25, v - u), HP, 0.1); one("ax-creak", v, -5 + 2 * k, 0.55, { take: k, stop: k ? H(9, "rail", 2.2) + 0.2 : 0, pre: rate(0.82) }); one("heavy-stair", v + 0.005, -9 + 3 * k, 0.4, { take: k + 1 }); one("s2-neck", v + 0.18, -15, 0.3, { take: 3 + k, stop: k ? H(9, "rail", 2.2) : 0 }); });
cut("anvil", 0, 3.262, H(9, "rail", 2.2), -8, 0.5, rate(1.25) + "highpass=f=800,", 0.4); one("s2-neck", H(9, "jerk", 2.42), -10, 0.35, { take: 5 }); one("s2-scared", H(9, "jerk", 2.42) + 0.2, -19, 0.4, { take: 1 });
// ==== 10: under the blanket: her breath, her heart; it sits down
one("mp-rustle", S(10, 0.12), -9, 0.55, { take: 3, pre: "lowpass=f=3000," });
["breath1", "breath2", "breath3"].forEach((n, k) => one(["bb-breath", "s2-scared", "bb-breath"][k], H(10, n, [0.1, 0.62, 2.0][k]) + 0.12, -14, 0.75, { take: [1, 2, 2][k], pre: "lowpass=f=2300,equalizer=f=300:t=q:w=1:g=4," }));
[0.25, 0.85, 1.72, 2.12, 2.5].forEach((s, k) => one("heartbeat", S(10, s), -9 + Math.max(0, k - 1), 0.5, { take: k % 2, pre: "lowpass=f=900," }));
one("dr-mattress-creak", H(10, "sink", 0.92) + 0.12, -7, 1.0, { take: 3 }); one("chair-moan", H(10, "sink", 0.92) + 0.25, -13, 0.6, { pre: rate(0.62) }); one("sack-thump", H(10, "down", 1.42), -7, 0.6, { pre: "lowpass=f=900," }); one("s2-spring", H(10, "down", 1.42) + 0.12, -14, 0.8, { take: 2, pre: rate(0.7) });
// ==== 11: bright: shop bell, sleigh, his hand on her shoulder
one("bell-hand", S(11, 0.03), -11, 0.9, { fo: 0.6, pre: rate(1.3) }); const SLEIGH = D + "sound/sleigh.ogg"; add(SLEIGH, S(11, 0.05), `atrim=start=0.05:end=2.68,asetpts=PTS-STARTPTS,highpass=f=600,afade=t=out:st=2.2:d=0.45,volume=${(-22 - level(SLEIGH, "highpass=f=600,", 0.05, 2.6).peak).toFixed(2)}dB`); rows.push(["sleigh", S(11).toFixed(2), "-22"]);
["pat1", "pat2"].forEach((n, k) => { one("hand-pat", H(11, n, 0.42 + 0.42 * k), -13, 0.3, { take: 2, pre: rate(0.7) }); one("iz-cloth", H(11, n, 0.42 + 0.42 * k), -20, 0.3, { take: 2 }); }); [0.05, 0.45, 0.85].forEach((s) => snow(H(11, "go", 1.42) + s, -15));
// ==== 12-14: the bed gives, her fists open; crawl, pull, the slip that only we see, the slap
one("dr-mattress-creak", S(12, 0.3), -17, 0.5, { take: 1, on: true }); one("s2-neck", H(12, "listen", 0.5), -17, 0.3, { take: 0 }); one("s2-sheet", H(12, "open", 1.55), -13, 0.5, { take: 0 });
one("mp-rustle", H(13, "crawl", 0.08) + 0.15, -11, 0.7, { take: 1 }); one("dr-mattress-creak", H(13, "crawl", 0.08) + 0.3, -13, 0.6, { take: 3 }); one("s2-sack", H(13, "touch", 0.6), -11, 0.35, { take: 3 });
const SLIP = H(13, "slip", 1.03); one("violin-scrape", SLIP, -7, 0.35, { take: 0, fo: 0.15 }); one("s2-neck", SLIP + 0.06, -4, 0.4, { take: 4 }); cut("cloth-wring", 0, 1.1, SLIP, -8, 0.42, "", 0.12); one("flesh-squelch", SLIP + 0.1, -13, 0.3, { take: 0 });
one("hand-pat", H(13, "catch", 1.39), -5, 0.35, { take: 1, pre: "lowpass=f=3000," }); one("iz-cloth", H(13, "catch", 1.39) + 0.3, -21, 0.4, { take: 3 });
cut("iz-robe", 0, 1.95, H(14, "reach", 0.45) + 0.1, -21, 0.5, HP); one("iz-handlaid", H(14, "find", 1.3), -16, 0.8, { take: 1 }); one("iz-handrub", H(14, "close", 1.5) + 0.1, -22, 0.8); one("bb-breath", H(14, "forget", 2.76) + 0.5, -23, 0.7, { take: 3 });
// ==== 15-16: the blue scarf: the SAME two pulls as in 2; three knocks on the glass
one("vl-cloth-throw", H(15, "cloth", 0.05) + 0.05, -14, 0.4, { take: 1 }); cut("vl-sheet-slide", 0, 0.95, H(15, "cloth", 0.05) + 0.15, -16, 0.55, HP); one("s2-string", H(15, "tied", 0.74), -16, 0.3, { take: 0 });
file(PULL, H(15, "pull1", 0.92) - 0.1, -6); file(PULL, H(15, "pull2", 1.47) - 0.1, -4);
[1, 2, 3].forEach((k) => file(GK, H(16, `knock${k}`, 1.14 + 0.36 * k), -7 + (k === 3 ? 1 : 0)));
// ==== 17: the brush, a calm terrible rhythm; 18: the knot
[1, 2, 3, 4].forEach((k) => { const t = H(17, `stroke${k}`, 0.12 + 0.8 * (k - 1)); cut("lt-comb", 0, [0.02, 0.42, 1.62, 0.1][k - 1], t, -13, 0.5, "highpass=f=350,", 0.15); cut("dr-hair-hiss", 0, 0.93, t + 0.04, -10, 0.4, "", 0.1); });
[1, 2, 3].forEach((k) => one("s2-neck", H(17, `push${k}`, 0.66 + 0.8 * (k - 1)), -19, 0.25, { take: [0, 3, 0][k - 1] })); cut("steps-leaves", 1, 0.02, H(17, "leaf", 3.12), -23, 0.16, "highpass=f=1500,");
one("iz-combsnap", H(18, "stick", 0.14), -7, 0.3, { take: 0 }); one("iz-hairrip", H(18, "stick", 0.14) + 0.1, -12, 0.4, { fo: 0.2 }); one("s2-neck", H(18, "pull", 0.36) + 0.12, -5, 0.6, { take: 4 }); one("bone-crack", H(18, "pull", 0.36) + 0.3, -8, 0.5, { take: 0 });
one("hand-pat", H(18, "catch", 0.86), -5, 0.35, { take: 1 }); one("hand-pat", H(18, "catch", 0.86) + 0.05, -9, 0.35, { take: 2 }); one("wood-clatter", H(18, "land", 1.4), -8, 0.75, { take: 0, fo: 0.4 });
// ==== 20: breath on the glass
one("bs-breath", H(20, "breath1", 0.35) + 0.2, -20, 0.8, { take: 0 }); one("wl-breath", H(20, "breath2", 2.47) + 0.2, -16, 1.1, { take: 2 }); one("yo-frost", H(20, "see", 1.47) + 0.3, -26, 1.5, { take: 2, on: true, fo: 0.5 });
// ==== 21-22: the candle, she sits down behind her, straightens her collar; the hug
one("match-candle", H(21, "candle", 0.3), -9, 0.7); one("cups-clank", H(21, "candle", 0.3) + 0.45, -28, 0.3); one("dr-mattress-creak", H(21, "sit", 1.15) + 0.05, -13, 0.7, { take: 1, on: true }); one("s2-skirt", H(21, "sit", 1.15), -15, 0.5, { take: 0 });
one("iz-cloth", H(21, "collar", 1.75) + 0.2, -21, 0.5, { take: 3 }); one("hands-rub-real", H(21, "fold", 2.75) + 0.2, -25, 0.6, { take: 1 });
one("sigh-ghost", H(22, "sigh", 1.29) + 0.25, -19, 0.8, { take: 1 }); one("bb-cloth", H(22, "hug", 1.11) + 0.35, -13, 0.9, { take: 1 }); one("iz-cloth", H(22, "find", 2.06) + 0.12, -14, 0.4, { take: 2 });
// ==== 23: cloth over cloth, very loud, very close, long
const L1 = H(23, "loop1", 0.2), L2 = H(23, "loop2", 0.8), SL = H(23, "slide", 1.36), SD = H(23, "scarfdown", 2.02);
one("iz-cloth", S(23, 0.1), -12, 0.3, { take: 2 }); cut("vl-sheet-slide", 0, 0.92, L1, -4, 0.55, HP, 0.15); cut("leather-rub", 0, 1.86, L1 + 0.05, -9, 0.15); cut("vl-sheet-slide", 0, 2.6, L2, -3, 0.24, HP, 0.1); cut("mp-rustle", 0, 0.1, L2 + 0.1, -5, 0.55, HP, 0.2);
cut("iz-robe", 0, 2.62, SL, -3, Math.max(0.5, SD - SL + 0.15), HP, 0.15); cut("dr-hair-hiss", 2, 2.6, SL + 0.05, -5, 0.65, "", 0.2); one("mp-rustle", SL + 0.35, -5, 0.8, { take: 1, pre: HP }); one("vl-cloth-throw", SD + 0.2, -10, 0.4, { take: 4, pre: "lowpass=f=2500," });
// ==== 25: two old hands set the head upright and hold it
one("iz-handlaid", H(25, "catch", 2.0), -13, 0.9, { take: 0 }); one("s2-neck", H(25, "upright", 2.6), -23, 0.3, { take: 0 }); one("iz-hairfinger", H(25, "close", 2.8) + 0.2, -27, 0.8);
// ==== 26-27: deep snow; the scarf, the hand, gone
[1, 2, 3, 4].forEach((k) => snow(H(26, `step${k}`, 0.12 + 0.52 * (k - 1)), -7 - 3 * (k - 1), 0.29, 0.85)); one("wind-gust", S(26, 1.0), -23, 2.0, { fo: 0.8 });
one("iz-cloth", H(27, "hand", 2.3), -17, 0.4, { take: 2 }); one("vl-cloth-throw", G27, -3, 0.4, { take: 3 }); one("s2-sack", G27 + 0.01, -7, 0.35, { take: 0 }); one("cloth-flap", G27 + 0.25, -12, 0.45, { fo: 0.2 }); one("iz-dust", G27 + 0.1, -18, 0.6, { take: 0, fo: 0.3 }); [0.22, 0.39, 0.55].forEach((s, k) => one("step-wood", G27 + s, -11 - 2 * k, 0.3, { take: k + 1 }));
// ==== 28: doors, bells, a whole village, and it all stops
one("door-heavy", H(28, "door", 0.02) + 0.25, -14, 1.0, { take: 2 }); [0.1, 0.4].forEach((s) => snow(H(28, "stand", 0.85) + s, -13)); one("vl-cloth-throw", H(28, "stand", 0.85), -11, 0.35, { take: 5 });
one("re-gasp", HEADS + 0.22, -18, 0.45, { take: 1 }); one("re-gasp", HEADS + 0.36, -21, 0.45, { take: 4, pre: rate(0.8) }); one("re-gasp", HEADS + 0.52, -23, 0.45, { take: 6, pre: rate(1.08) }); one("iz-cloth", H(28, "hat", 2.2), -19, 0.35, { take: 3 });
// ==== 29: he bends down; the spade bounces off the frozen ground
one("iz-cloth", H(29, "bend", 0.05) + 0.12, -18, 0.4, { take: 2 }); snow(H(29, "bend", 0.05) + 0.1, -18); file(SPADE, H(29, "spade1", 0.25), -7); file(SPADE, H(29, "spade2", 1.5), -5); one("stone-crush", H(29, "spade2", 1.5) + 0.35, -26, 0.6, { fo: 0.3 });
// ==== 30: the three nails come out again (iron screams, wood lets go), the lid, the wind; the bow falls into the snow
[1, 2, 3].forEach((k) => { const t = H(30, `nail${k}`, 0.1 + 0.24 * (k - 1)); cut("metal-screech", 0, [4.98, 7.55, 5.1][k - 1], t - 0.12, -6, 0.22, rate(1.05), 0.05); one("branch-snap", t + 0.03, -8, 0.2, { take: k - 1, fo: 0.08 }); one("hr-box-pop", t + 0.02, -10, 0.18, { take: 2, fo: 0.08 }); });
one("door-creak-real", H(30, "lid", 0.76), -8, 0.6, { on: true, take: 0, stop: H(30, "off", 1.2) + 0.1, fo: 0.1, pre: rate(0.8) }); one("plank-fall-hall", H(30, "off", 1.2), -7, 0.9, { fo: 0.4, pre: "lowpass=f=4000," }); one("bus-dust", H(30, "off", 1.2) + 0.1, -20, 1.2, { take: 1, fo: 0.6 });
[1, 2, 3].forEach((k) => one("iz-cloth", H(30, `turn${k}`, 2.55 + 0.6 * (k - 1)) + 0.08, -19, 0.35, { take: 2 + (k % 2) })); cut("vl-sheet-slide", 0, 0.95, H(30, "bow", 3.98), -10, 0.38, HP, 0.12); one("vl-cloth-throw", H(30, "land", 4.88), -9, 0.16, { take: 4, pre: "lowpass=f=2200,", fo: 0.1 }); cut("steps-snow-real", 1, 0.45, H(30, "land", 4.88) - 0.02, -15, 0.12, "", 0.08);
// ==== 31: the iron door, black, keys, a drip; the bed creaks: somebody sits there
const SHUT = H(31, "doorshut", 0.26); one("door-slam-metal", SHUT, -2, 1.4, { take: 1, fo: 1.0, pre: "equalizer=f=2000:t=o:w=2:g=-8," }); one("bb-cell", SHUT, -7, 0.9, { take: 0, fo: 0.5, pre: "equalizer=f=2000:t=o:w=2:g=-8," }); one("golem-attic-thud", SHUT, -6, 0.4); one("vl-key-lock", VE("L26", 0.14), -12, 0.5, { take: 1 }); one("keys-jingle", VE("L26", 0.5), -14, 0.7, { take: 1, fo: 0.4 });
one("hr-drip-drain", S(31, 1.75), -17, 0.9, { take: 1 }); one("hr-drip-drain", S(32, 0.02), -20, 0.9, { take: 2, stop: H(32, "catch", 0.85) }); one("hr-drip-drain", S(33, 0.25), -23, 0.9, { take: 4 });
one("sigh-man", S(31, 0.75), -23, 0.7, { take: 2 }); one("dr-mattress-creak", H(31, "creak", 1.6), -7, 0.9, { take: 3 }); one("chair-moan", H(31, "creak", 1.6) + 0.1, -14, 0.9, { pre: rate(0.7) });
// ==== 32: he throws himself forward
one("gasp", H(32, "lunge", 0.36), -8, 0.5, { take: 1 }); one("dr-mattress-creak", H(32, "lunge", 0.36) + 0.1, -10, 0.4, { take: 0 }); one("kr-chain-snap", H(32, "lunge", 0.36) + 0.12, -13, 0.4, { take: 1 }); one("hand-pat", H(32, "catch", 0.85), -3, 0.3, { take: 1 }); one("bus-creak", H(32, "catch", 0.85), -17, 0.6, { take: 1 });
// ==== 33: his breath shakes, the fingers slip, one after the other
one("breath-panic", S(33, 0.05), -17, 2.25, { take: 1, on: true, stop: H(34, "off", 0.04), fo: 0.1 }); [1, 2, 3, 4, 5, 6].forEach((k) => { const t = H(33, `slip${k}`, 0.2 + 0.32 * k); one("dr-cloth-rasp", t, -14 + k * 0.6, 0.3, { take: k % 4 }); if (k % 2) one("iz-knuckle", t, -15, 0.1, { take: k }); });
[0.5, 1.05, 1.5, 1.88].forEach((s, k) => one("heartbeat", S(33, s), -13 + k, 0.45, { take: k % 2 }));
// ==== 34: his hands come off. Only the wood
one("iz-cloth", H(34, "off", 0.04) + 0.03, -17, 0.25, { take: 2 }); one("iz-gasp", H(34, "off", 0.04) + 0.12, -17, 0.35, { take: 0, fo: 0.1 });

// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`, full = `${TMP}/full.f32.wav`;
const bus = (a, b, o) => Array.from({ length: b - a }, (_, i) => `[a${i + a}]`).join("") + `amix=inputs=${b - a}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`;
// real silence where the story asks for it: before the voice of 1..34 nothing else sounds in these windows
const SIL = [[H(6, "nail3", 3.6) + 0.18, S(7)], [S(19, -0.02), S(20)], [S(24), H(24, "turn1", 0.5) - 0.004], [H(24, "sink", 2.96) - 0.03, H(24, "land", 3.56) + 0.1], [H(30, "land", 4.88) + 0.17, S(31)]];
const EXTRA = [["L13", 4.5], ["L26", 4], ["L07", 1.5], ["L09", 2], ["L14", 1.5], ["L25", 0.5]].map(([id, d]) => { const l = LINE[id]; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; });
const GATE = `volume='(1-min(1,${SIL.map(([a, b]) => `between(t,${a.toFixed(3)},${b.toFixed(3)})`).join("+")}))${EXTRA.map((x) => "*" + x).join("")}':eval=frame`;
const graph = f.join(";") + ";" + bus(0, NV, ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" + bus(NV, k, "[r0]") +
  `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=240:makeup=1,asetnsamples=64,${GATE},afade=t=in:d=0.001,asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,highpass=f=55,atrim=0:${DUR.toFixed(3)},afade=t=out:st=${(DUR - 0.003).toFixed(3)}:d=0.003[out];[ro]highpass=f=55,atrim=0:${DUR.toFixed(3)}[rest]`;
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
// the signature in the finished mix: best fit of the creak's own waveform within +-60 ms
const hi = pcm(mixPath, ["-af", "highpass=f=900"], 44100), err = SIGT.map(([sh, t], n) => { const k = sh === 24 ? n - 1 : 0, ref = pcm(A, ["-af", (k ? rate(1 - 0.035 * k) : "") + "highpass=f=900"], 44100), m = 7000; let best = 0, at = 0;
  for (let o = -2646; o <= 2646; o++) { let c = 0, e = 0; const i0 = Math.round(t * 44100) + o; for (let i = 0; i < m; i += 2) { const x = hi[i0 + i] ?? 0; c += x * ref[i]; e += x * x; } c /= Math.sqrt(e) + 1e-9; if (c > best) { best = c; at = o; } } let r = 0; for (let i = 0; i < m; i += 2) r += ref[i] * ref[i]; return [sh, t, at / 44.1, best / Math.sqrt(r)]; });
console.log("signature: ms off its hit (match 0-1):", err.map((e) => `${e[0]}@${e[1].toFixed(2)}:${e[2].toFixed(1)}(${e[3].toFixed(2)})`).join(" "), "| over 15 ms:", err.filter((e) => Math.abs(e[2]) > 15).length || "none");
console.log("silences:", SIL.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)}: rest ${rms(xr, a + 0.02, b - 0.02).toFixed(0)}, mix ${rms(fm, a + 0.02, b - 0.02).toFixed(0)}`).join(" | "), "dB");
const q = []; for (let t = 0; t + 0.25 <= DUR; t += 0.25) { const v = rms(fm, t, t + 0.25); if (v < -48) q.push(`${t.toFixed(2)}:${v.toFixed(0)}`); }
console.log("quarter seconds under -48 dBFS:", q.join(" ") || "none", "| last 0.1 s:", rms(fm, DUR - 0.1, DUR).toFixed(0), "| shots on SHOT-SPEC fallback times:", [...missing].join(" ") || "none");
