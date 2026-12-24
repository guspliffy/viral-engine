// Sound mix for Say "black" (Karakoncolos): voices + the score (sound/score.py) + real effects -> mix at the board's 1x clock.
//   python3 storyboards/series/legend/karakoncolos/sound/score.py out/instruments      (only when timing.json moved)
//   node storyboards/series/legend/karakoncolos/karakoncolos-mix.mjs [out.wav]          (voices in out/legend-karakoncolos/vo)
// THE IDEA: BELLS = it is here. NO BELLS = it is not here (15-24), and nobody says so. The bell kit (4 old animal bells,
// pitched down 2-4 semitones, dry) is the film's signature; distance = level + lowpass; the mix is mono like every folklore mix,
// so "over us left to right" is carried by the rolling cluster times and the level / lowpass swing, not by pan.
// Cues hang on shots, framings and word times of timing.json (nothing typed in board seconds), so it can run again.
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness; all measured. Files come through shelf() (quiet lead-in skipped).
import { readFileSync, mkdirSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const [mixPath = "/mnt/project-files/videos/folklore-legend/karakoncolos/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/legend-karakoncolos/sound"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, CUT = TJ.cut, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => (SH[n].framings?.find((f) => f[0] === k)?.[1] ?? SH[n].t0) + s;
const W = (id, word, s = 0) => { const w = TJ.lines[id].words.find((v) => v[0].toLowerCase().startsWith(word.toLowerCase())); if (!w) throw new Error(`${id}: no word ${word}`); return w[1] + s; };
const AT = (id, s = 0) => TJ.lines[id].at + s;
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
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at, full = dur(`out/legend-karakoncolos/vo/${id}.wav`); LINE[id] = { id, spk: TJ.lines[id].who, at, end: id === "L30" ? Math.min(at + full, CUT) : at + full, trim: id === "L30" ? CUT - at : 0 }; }
const ins = [], f = [], rows = [], BELLIDX = [], BELLROWS = [];
let curBell = false;
const add = (file, t0, chain) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1; if (curBell) BELLIDX.push(k);
  f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : ""},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`);
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`;

// ---- voices
const VOX = { N: [0.8, ""], K: [1.8, "equalizer=f=140:t=q:w=1:g=3,equalizer=f=3000:t=q:w=1:g=1.5,"], G: [1.2, ""], C: [0.6, ""], O: [1.2, "equalizer=f=230:t=q:w=1:g=3,equalizer=f=6500:t=q:w=1:g=-2,"], M: [1.4, ""],
  L18: [-2.5, "highpass=f=260,lowpass=f=6000,"],                                                         // a copy, far ahead: lower, thin, and NO echo (the wrongness)
  L23: [1.2, "equalizer=f=170:t=q:w=1:g=3,"], L24: [1.2, "equalizer=f=170:t=q:w=1:g=3,"],                // dry and close
  L28: [1.2, "lowpass=f=1800,equalizer=f=900:t=q:w=1:g=2,aecho=0.8:0.6:41|73:0.2|0.1,"],               // through the window: lowpass + soft room
  L30: [2.2, ""] };
const TRIMEND = (id) => (LINE[id].trim ? `atrim=0:${LINE[id].trim.toFixed(4)},afade=t=out:st=${(LINE[id].trim - 0.001).toFixed(4)}:d=0.001,` : "");
for (const id of ORDER) {
  const p = `out/legend-karakoncolos/vo/${id}.wav`, [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""], tr = LINE[id].trim ? `atrim=0:${LINE[id].trim.toFixed(4)},` : "";
  const m = level(p, `highpass=f=80,${ex}${tr}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,${ex}${TRIMEND(id)}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.92:level=false`);
}
// the dead iron tick of 9 sits on the voice bus: the silence round it is real
{ const s = shelf("s2-lid", 1), t = W("L11", "Black", 0.16), m = level(s.file, "", s.skip, 0.2);
  add(s.file, t - (s.hit - s.skip), `atrim=start=${s.skip},asetpts=PTS-STARTPTS,atrim=0:0.2,afade=t=out:st=0.14:d=0.06,volume=${(-9 - m.peak).toFixed(2)}dB`); rows.push(["iron tick (dead stop)", t.toFixed(2), "-9"]); }
const NV = ins.length / 2;
const speech = (a, b, only) => (only ?? ORDER).map((id) => LINE[id]).filter((l) => l.end > a - 0.2 && l.at < b + 0.2).map((l) => `min(clip((t-${(l.at - a - 0.16).toFixed(2)})/0.14,0,1),clip((${(l.end - a + 0.24).toFixed(2)}-t)/0.24,0,1))`);

// ---- the score (already on the board clock); steps back under every line
const SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8"));
{ const sp = speech(0, DUR), g = lin(-2.5) / SC.scale, dip = 9;
  add(D + "sound/score.ogg", 0, `volume='${g.toFixed(4)}*(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${sp.join("+")}))':eval=frame`); }

// ---- one sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped)
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, stop = 0, on = false, quiet = false } = {}) => {
  const s = shelf(id, take), file = s.file, skip = s.skip, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1;
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${skip},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`);
  if (!quiet) rows.push([id, t.toFixed(2), `${db}`]);
};
// one slice of a file (from `ss`, `len` long), its start at t
const cut = (id, take, ss, t, db, len, pre = "", fo = 0.08, quiet = false) => {
  const file = shelf(id, take).file, m = level(file, pre, ss, len);
  add(file, t, `atrim=start=${ss},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=0.004,afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(db - m.peak).toFixed(2)}dB`);
  if (!quiet) rows.push([id, t.toFixed(2), `${db}`]);
};
// a bed with no loop: chunks of different takes / offsets, crossfaded; db = mean; duck = steps back under the lines (gusts keep off the words)
let bedK = 0;
const bed = (src, a, b, db, { pre = "", fi = 0.3, fo = 0.3, duck = 0 } = {}) => {
  const X = 0.6, chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = src[(bedK + i) % src.length], s = shelf(id, take), L = s.sec, want = Math.min(b - t, L - 0.2), ss = Math.max(0, Math.min(L - want - 0.1, ((bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))));
    chunks.push([s.file, ss, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    const dk = duck ? `,volume='1-${duck}*min(1,${speech(t0, t0 + len).join("+") || "0"})':eval=frame` : "";
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB${dk}`);
  });
  bedK++; rows.push(["bed " + src[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};
// transients of a file (times of the strongest, well apart), cached: real steps and ticks, never a guessed offset
const OC = new Map();
const onsets = (file, n = 8, gap = 0.35) => {
  const key = file + n; if (OC.has(key)) return OC.get(key);
  const b = execFileSync("ffmpeg", ["-v", "error", "-i", file, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"], { maxBuffer: 1 << 27 }), a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), e = [];
  for (let i = 0; i + 128 <= a.length; i += 128) { let s = 0; for (let k = i; k < i + 128; k++) s += a[k] * a[k]; e.push(s / 128); }
  const m = Math.max(...e), c = [];
  e.forEach((v, i) => { if (v < m * 0.12) return; let ok = true; for (let k = Math.max(0, i - 15); k <= Math.min(e.length - 1, i + 15); k++) if (e[k] > v) ok = false; if (ok && i > 4) c.push([v, i * 0.008 - 0.012]); });
  c.sort((x, y) => y[0] - x[0]); const out = []; for (const [, t] of c) if (out.every((u) => Math.abs(u - t) >= gap)) out.push(t); const r = out.slice(0, n).sort((x, y) => x - y); OC.set(key, r); return r;
};

// ==== THE BELL KIT (the signature): four old animal bells, pitched down 2-4 semitones, dry, one short uneven cluster per step or swing
const KIT = [["cowbell", 0, 0.84], ["kr-iron-bell", 2, 0.89], ["cowbell", 1, 0.79], ["kr-iron-bell", 3, 0.84]];
const CL = [[[0, 0], [0.09, -3], [0.2, -5]], [[0, 0], [0.12, -2.5]], [[0, 0], [0.07, -4], [0.15, -2], [0.27, -6]], [[0, 0], [0.14, -3], [0.22, -6]]];
let bellN = 0;
const bell = (t, db, far = 0, { single = false, stop = 0, why = "" } = {}) => {
  curBell = true;
  const cl = single ? [[0, 0]] : CL[bellN % CL.length];
  cl.forEach(([dt, dd], j) => {
    const [id, take, r] = KIT[(bellN + j) % KIT.length], s = shelf(id, take), ss = Math.max(0, s.hit - 0.012), tt = t + dt;
    let len = Math.min(0.95, (s.sec - ss) / r); if (stop) len = Math.min(len, stop - tt); if (len < 0.05) return;
    const lp = Math.round(7000 - 5600 * far), pre = `${rate(r)}lowpass=f=${lp},`, m = level(s.file, pre, ss, len * r), d = db + dd - 12 * far;
    add(s.file, tt, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=0.002,afade=t=out:st=${Math.max(0, len - 0.4).toFixed(3)}:d=${Math.min(0.4, len).toFixed(3)},volume=${(d - m.peak).toFixed(2)}dB`);
  });
  BELLROWS.push([t, single ? 1 : cl.length, why]); rows.push(["BELL " + (single ? "single" : "cluster") + (far ? ` far ${far}` : ""), t.toFixed(2), `${db}`]); bellN++; curBell = false;
};

// ==== small kits
let ik = 0;                                                                   // iron tick (latch / lantern tin, highpassed)
const tick = (t, db = -22) => { const k = ik++; one(k % 2 ? "bs-latch" : "s2-lid", t, db, 0.2, { take: k % 4, pre: "highpass=f=1800,", fo: 0.08 }); };
let ic = 0;                                                                   // its ice: a crack or a click with each of its moves
const icy = (t, db = -22, big = false) => { const k = ic++; if (big) one("yo-ice-creak", t, db, 0.9, { take: k % 7, fo: 0.35 }); else if (k % 3 === 2) one("ice-crack-real", t, db - 4, 0.5, { take: 1 + (k % 2), fo: 0.2, pre: "highpass=f=700," }); else one("sd-ice", t, db, 0.25, { take: k % 4, pre: "highpass=f=900,", fo: 0.1 }); };
let sn = 0;                                                                   // a crisp boot step in snow, a real transient of steps-snow-real
const SNOWSTEPS = [0, 1, 2, 3].flatMap((tk) => onsets(shelf("steps-snow-real", tk).file, 7, 0.4).map((t) => [tk, t]));
const step = (t, db = -18, len = 0.34) => { const [tk, o] = SNOWSTEPS[(sn++ * 5) % SNOWSTEPS.length]; cut("steps-snow-real", tk, Math.max(0, o - 0.04), t - 0.03, db, len, "highpass=f=200,", 0.12); };
const thump = (t, db = -12, lp = 700) => one("sack-thump", t, db, 0.6, { take: sn++ % 4, pre: `lowpass=f=${lp},`, fo: 0.25 });
let dk = 0;
const drip = (t, db) => { const k = dk++, id = ["drip", "vl-drip", "hr-drip-drain"][k % 3]; one(id, t, db, 0.6, { take: (k * 3) % 8, fo: 0.3, pre: "highpass=f=500," }); };
const gaps = (a, b, min = 0.9) => { const L = ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).sort((x, y) => x.at - y.at), out = []; let t = a; for (const l of L) { if (l.at - t >= min) out.push([t, l.at]); t = Math.max(t, l.end); } if (b - t >= min) out.push([t, b]); return out; };

// ==== BEDS (real recordings, no hum): wind in layers, fire. The silences are kept by the gates below.
const HP = "highpass=f=250,", WLOW = [["winter-wind", 0], ["winter-wind", 1], ["sd-wind", 0], ["iz-nightwind", 0]], WSTORM = [["storm-wind", 0], ["storm-wind", 1], ["storm-wind", 2]], WDOOR = [["kr-wind-door", 0], ["kr-wind-door", 1], ["kr-wind-door", 3]], WHOWL = [["wind-howl", 0], ["wind-howl", 1], ["wind-howl", 2]];
const FIRE = [["bs-fire", 0], ["fire-crackle", 0], ["bs-fire", 1], ["fire-crackle", 1]];
const CUT8 = W("L11", "Black"), SIL_A = AT("L09") + LINE.L09.end - LINE.L09.at + 0.05, SIL_B = S(8);          // real silence after "Gül" (7)
bed(WLOW, 0, S(2, 0.1), -44, { pre: HP, fi: 0.02 });                                                              // wind drops at 2
bed(WLOW, S(2, 0.1), S(4), -54, { pre: HP }); bed(WLOW, S(4), SIL_A, -52, { pre: HP });
bed(WLOW, SIL_B, CUT8 - 0.05, -50, { pre: HP, fo: 0.02 });
bed(WLOW, S(10), S(12), -50, { pre: HP }); bed(WLOW, S(12), S(15), -45, { pre: HP, duck: 0.4 });                  // faint from 10, more from 12
bed(WLOW, S(15), E(19), -33, { pre: HP, duck: 0.55, fi: 1.0 }); bed(WDOOR, S(15), E(19), -37, { pre: "highpass=f=180,", duck: 0.6, fi: 1.0 }); bed(WHOWL, S(15, 0.5), E(19), -43, { pre: "highpass=f=300,", duck: 0.7, fi: 1.0 });
bed(WSTORM, S(15), E(19), -42, { pre: "highpass=f=120,lowpass=f=900,", duck: 0.5, fi: 1.0 });
bed(WLOW, S(20), F(21, "B", 0.4), -37, { pre: HP, fi: 0.4, fo: 0.12 });                                           // 21: door push + wind cut off
bed(FIRE, F(6, "B"), F(6, "C"), -43, { pre: HP, fi: 0.2, fo: 0.1 });
bed(FIRE, S(21, 0.3), S(29), -40, { pre: HP, fi: 0.5, fo: 0.015 });
bed([["wind-window", 0]], S(24), S(25), -37, { pre: "highpass=f=200,lowpass=f=3000,", duck: 0.5, fi: 0.5 }); bed(WLOW, S(26), S(27), -49, { pre: "lowpass=f=2500,highpass=f=200," });
bed([["wind-window", 0]], S(27), S(28), -33, { pre: "highpass=f=200,lowpass=f=3200,", duck: 0.6, fi: 0.3 }); bed(WLOW, S(27), S(28), -42, { pre: "lowpass=f=2200,highpass=f=200,", duck: 0.6 });

// ==== 1: the comb in her hair, iron teeth, bells (one swing)
cut("lt-comb", 0, 0.7, 0, -17, 0.5, "highpass=f=600,", 0.1); cut("tm-hairwood", 0, 0.24, S(1, 0.38), -13, 0.95, "highpass=f=600,equalizer=f=3500:t=q:w=1:g=3,", 0.3);
bell(S(1, 0.5), -9, 0, { why: "1 one swing" }); icy(S(1, 0.42), -20); icy(S(1, 0.95), -23); tick(S(1, 0.45), -22); tick(S(1, 0.6), -26);
cut("tm-hairwood", 1, 1.1, F(1, "B", 0.05), -11, 1.55, "highpass=f=600,equalizer=f=3500:t=q:w=1:g=3,", 0.3); cut("lt-comb", 0, 0.9, F(1, "B", 0.1), -15, 1.3, "highpass=f=700,", 0.25);
bell(F(1, "B", 0.4), -13, 0.15, { why: "1B the pull" }); one("iz-combsnap", F(1, "B", 1.12), -20, 0.2, { take: 2 }); one("iz-combsnap", F(1, "B", 1.28), -23, 0.2, { take: 3 });
one("yo-breath", S(1, 0.25), -20, 1.8, { take: 0, fo: 0.5 }); one("yo-breath", F(1, "B", 0.15), -22, 1.3, { take: 2, fo: 0.4 });
// 2: bells stop, wind drops, the flat hand with the hole
icy(S(2, 0.1), -17, true); icy(S(2, 0.45), -22); one("kr-breath-wet", S(2, 0.9), -27, 1.4, { take: 1, fo: 0.4 });
// 3: her breath in clouds, the comb lifts
one("yo-breath", S(3, 0.25), -21, 1.5, { take: 1, fo: 0.4 }); one("yo-breath", S(3, 1.7), -23, 1.3, { take: 3, fo: 0.4 });
const LIFT = W("L03", "black", 0.2);
cut("tm-hairwood", 3, 0.2, LIFT, -15, 1.0, "highpass=f=600,", 0.3); tick(LIFT + 0.05, -20); tick(LIFT + 0.4, -23); tick(LIFT + 0.7, -25); icy(LIFT + 0.1, -22); one("iz-combsnap", LIFT + 0.9, -26, 0.2, { take: 2 });
// 4: one tick per tooth (the gap is silent), frost, the snap on "bone"
for (let i = 0; i < 10; i++) if (i !== 7) tick(S(4, 0.06) + i * 0.165, -23 + (i % 3));
cut("dr-brush-scrape", 0, 0.73, S(4, 0.9), -24, 0.8, "highpass=f=900,", 0.3); one("re-skin-crackle", F(4, "B", 0.5), -26, 1.0, { take: 1 }); one("kr-breath-wet", F(4, "B", 0.7), -29, 0.9, { take: 1 }); icy(F(4, "B", 1.0), -24);
const BONE = W("L04", "bone", 0.06);
cut("yo-frost", 0, 0.12, F(4, "C", 0.05), -24, BONE - F(4, "C", 0.05), "highpass=f=1500,", 0.1); cut("yo-frost", 1, 0.3, F(4, "C", 0.3), -22, BONE - F(4, "C", 0.3), "highpass=f=2000,", 0.08);
one("ice-crack-real", BONE, -11, 0.8, { take: 2, fo: 0.3 }); one("sd-glass", BONE + 0.01, -14, 0.5, { take: 0, fo: 0.2 }); [0.18, 0.31, 0.47].forEach((d, i) => one("sd-glass", BONE + d, -22 - 2 * i, 0.4, { take: 1 + i, pre: "highpass=f=2500,", fo: 0.15 }));
one("yo-breath", F(4, "C", 0.4), -24, 1.2, { take: 2, fo: 0.4 });
// 5: she tips her head, it tips its head; the arm points; bells with each step
step(S(5, 0.2), -15); bell(S(5, 0.28), -10, 0, { why: "5 step" }); icy(S(5, 0.8), -20); icy(S(5, 1.28), -17, true);
step(F(5, "B", 0.1), -17); bell(F(5, "B", 0.16), -11, 0, { why: "5B step" }); one("bb-cloth", F(5, "B", 0.1), -22, 0.6, { take: 3 }); one("bb-cloth", F(5, "B", 0.6), -20, 0.8, { take: 0 }); icy(F(5, "B", 0.6), -19, true);
step(F(5, "B", 1.2), -18); bell(F(5, "B", 1.28), -11, 0, { why: "5B step" }); cut("tm-hairwood", 2, 0.21, F(5, "B", 1.75), -17, 0.7, "highpass=f=600,", 0.25); tick(F(5, "B", 1.8), -21);
// 6: bells round us, shutters (soft from 6A), the chest and its iron latch (6B), the shutters bang (6C)
bell(S(6, 0.3), -11, 0.05, { why: "6A" }); bell(S(6, 1.15), -12, 0.1, { why: "6A" }); bell(S(6, 2.0), -12, 0.1, { why: "6A" });
cut("tm-hairwood", 3, 0.3, S(6, 0.1), -19, 1.5, "highpass=f=700,", 0.3); icy(S(6, 0.6), -24); icy(S(6, 1.7), -24);
one("shutters", S(6, 1.35), -26, 0.7, { take: 3 }); one("shutters", S(6, 2.2), -22, 0.7, { take: 1 });
one("drawer-old", W("L07", "combs"), -17, 0.9, { take: 0 }); one("bb-cloth", W("L07", "combs", 0.05), -26, 0.6, { take: 1 });
const LID = W("L07", "mother", 0.0); one("chest-lid", LID, -9, 1.2, { fo: 0.4 }); one("bs-latch", LID + 0.22, -10, 0.3, { take: 0, pre: "highpass=f=1200," });
const SHUT = [F(6, "C", 0.06), F(6, "C", 0.31), F(6, "C", 0.55)];
SHUT.forEach((t, i) => one("shutters", t, -6 + i, 1.0, { take: i, fo: 0.4 })); bell(F(6, "C", 0.02), -10, 0.1, { why: "6C" }); cut("lt-comb", 0, 0.5, F(6, "C", 0.1), -17, 0.7, "highpass=f=700,", 0.2);
// 7: it bends to her; real silence after "Gül" (gated below)
icy(S(7, 0.2), -20, true); icy(F(7, "A", 0.5), -24); one("kr-breath-wet", S(7, 0.15), -29, 1.0, { take: 0 });
// 8: the comb falls; bells swing with it; jaw falls open
bell(S(8, 0.05), -9, 0, { why: "8" }); bell(S(8, 0.85), -9, 0, { why: "8" }); bell(S(8, 1.5), -8, 0, { why: "8" }); bell(S(8, 1.95), -7, 0, { why: "8" });
icy(S(8, 0.3), -17, true); one("beast-throat", S(8, 0.45), -18, 1.3, { pre: rate(0.82), fo: 0.4 }); one("kr-breath-wet", S(8, 0.6), -21, 1.6, { take: 2, fo: 0.4 });
const NOBLACK = W("L10", "No", 0.1); [0, 0.35, 0.6, 0.8, 0.95].forEach((d, i) => tick(NOBLACK + d, -17 + i)); cut("tm-hairwood", 2, 0.21, NOBLACK, -13, 1.9, `${rate(1.2)}highpass=f=900,`, 0.1);
// 9: the iron stops ON her hair (tick on the voice bus), then nothing, then snow slides from the roofs and thumps
const SLIDE = S(9, 1.1);
cut("vl-sheet-slide", 0, 0.9, SLIDE, -24, 1.2, "lowpass=f=3500,", 0.5); thump(SLIDE + 0.85, -12, 600); cut("vl-sheet-slide", 1, 0.5, SLIDE + 0.5, -26, 1.0, "lowpass=f=3000,", 0.5); thump(SLIDE + 1.35, -14, 500);
// 10: the comb goes up with one long hair in it; she breathes out; "This time."
cut("tm-hairwood", 1, 1.1, S(10, 0.05), -20, 1.9, "highpass=f=700,", 0.5); one("yo-breath", S(10, 0.5), -13, 2.4, { take: 3, fo: 0.8 }); icy(S(10, 0.2), -24); one("iz-combsnap", S(10, 1.9), -25, 0.2, { take: 3 });
bell(F(10, "B", 0.45), -13, 0.3, { why: "10B" }); icy(F(10, "B", 0.5), -20, true); one("kr-breath-wet", F(10, "B", 0.4), -27, 1.0, { take: 3 });
// 11: nothing under the stolen voice; its throat swells (twice) under L13 (tiny)
[0, 0.75].forEach((d) => one("kr-breath-wet", AT("L13", -0.1 + d), -33, 0.8, { take: 0, fo: 0.3 }));
// 12: the run: boots, breath, landings of the leaps on snow roofs, bells over us
bed([["wl-snowrun", 0], ["wl-snowrun", 1], ["wl-snowrun", 2]], S(12), E(12) - 0.15, -27, { pre: "highpass=f=250,", fi: 0.05, fo: 0.2 }); bed([["breath-panic", 1], ["breath-panic", 0]], S(12, 0.1), E(12), -32, { pre: "highpass=f=200,", fi: 0.3 });
const LAND = [S(12, 0.95), F(12, "B", 1.35), F(12, "C", 0.2)];
[S(12, 0.12), ...LAND].forEach((t, i) => { thump(t, i ? -9 : -16, 650); cut("vl-sheet-slide", 2, 0.4, t + 0.02, -20 + (i ? 0 : -4), 0.7, "lowpass=f=3000,", 0.4); });
[[S(12, 0.12), -11, 0.25], [S(12, 0.5), -11, 0.2], [LAND[0], -9, 0.2], [F(12, "B", 0.2), -10, 0.1], [F(12, "B", 0.75), -10, 0.1], [LAND[1], -9, 0.1], [F(12, "C", 0.08), -10, 0.15], [LAND[2], -9, 0.15]].forEach(([t, db, far]) => bell(t, db, far, { why: "12" }));
icy(S(12, 0.14), -18, true); icy(F(12, "B", 0.4), -19); icy(LAND[2], -18, true); one("kr-breath-wet", F(12, "B", 0.3), -23, 1.4, { take: 2, fo: 0.4 }); one("kr-breath-wet", F(12, "C", 0.5), -22, 1.8, { take: 0, fo: 0.5 });
// 13: she looks at her hands and takes a step; Grandma's sleeve and mittens; NO bells
one("bb-cloth", S(13, 0.3), -26, 1.2, { take: 0 }); step(S(13, 2.0), -17); step(S(13, 2.55), -18); one("yo-breath", S(13, 1.0), -25, 1.3, { take: 0, fo: 0.4 });
// 14: the mittens swing aside (one bell), the hole; it unfolds joint by joint (deep hit in the score), all bells go away over us
bell(S(14, 0.28), -12, 0.1, { single: true, why: "14 one bell" }); one("bb-cloth", S(14, 0.1), -25, 0.6, { take: 2 });
const U = F(14, "B"); [[0.1, 0], [0.45, 1], [0.8, 2], [1.2, 3], [1.65, 4], [2.1, 5]].forEach(([d, k]) => icy(U + d, -14 - 2 * (k > 3 ? 1 : 0), true)); icy(U + 0.3, -21); icy(U + 1.0, -21); one("bone-crack", U + 0.62, -19, 0.4, { take: 1, pre: "lowpass=f=2500," });
thump(U + 0.04, -11, 450); one("kr-breath-wet", U + 0.7, -21, 1.5, { take: 0, fo: 0.4 });
{ let t = U + 0.25, g = 0.28; for (let k = 0; k < 9; k++) { const far = Math.min(1, 0.05 + k * 0.11), tt = Math.min(t, S(15, 1.0)); bell(tt, -9 - k * 0.5, far, { stop: S(15, 1.2), why: "14B away" }); t += g; g *= 1.17; if (t > S(15, 1.0)) break; } }
one("cloth-flap", U + 1.2, -26, 1.2, { fo: 0.5, pre: "lowpass=f=2500," });
// 15-19: the storm. No bells (the last fade out by 15 + 1.2). Steps stop dead; breath; lantern; heartbeat; wood scraped.
cut("wl-snowrun", 3, 0.0, S(15, 0.0), -21, 0.9, "highpass=f=250,", 0.2); step(S(15, 0.5), -16); step(S(15, 0.82), -17); step(S(15, 1.0), -22, 0.25);
one("breath-scared", S(15, 1.15), -17, 0.9, { take: 0, fo: 0.3 }); one("bb-cloth", S(15, 1.9), -26, 0.6, { take: 2 });
for (const [a, b] of gaps(S(15, 1.2), E(19), 1.0)) one("wind-gust", a + 0.15, -19, Math.min(3, b - a - 0.2), { take: 0, on: true, fo: 0.8, pre: "highpass=f=200," });   // gusts between the lines
one("ax-creak", S(16, 0.5), -28, 0.7, { take: 1, pre: rate(0.85), fo: 0.3 }); one("ax-creak", S(16, 1.3), -30, 0.5, { take: 3, pre: rate(0.8), fo: 0.3 });
one("yo-breath", S(16, 0.4), -23, 1.2, { take: 0, fo: 0.4 });
const COVER = W("L20", "voice", 0.02), HID = W("L20", "hid", 0.0);
one("hand-pat", COVER, -9, 0.3, { take: 0, pre: rate(0.85) }); one("bb-cloth", COVER + 0.02, -17, 0.6, { take: 1 }); thump(HID + 0.18, -13, 800); cut("vl-sheet-slide", 3, 0.23, HID + 0.1, -23, 0.7, "lowpass=f=3000,", 0.3); step(HID + 0.05, -19);
bed([["bb-breath", 2], ["wl-breath", 1]], HID + 0.5, E(17) - 0.1, -33, { pre: "lowpass=f=1100,highpass=f=150,", fi: 0.3 });                  // held behind her hands
one("ax-creak", S(18, 0.3), -23, 0.7, { take: 0, pre: rate(0.85), fo: 0.3 }); one("ax-creak", S(18, 2.2), -26, 0.6, { take: 2, pre: rate(0.8), fo: 0.3 });
one("cloth-flap", S(18, 0.1), -17, 1.3, { fo: 0.5, pre: "lowpass=f=3000," }); cut("brush-swish", 0, 0.1, S(18, 0.55), -25, 0.5, "highpass=f=600,", 0.2); cut("brush-swish", 2, 0, S(18, 1.2), -26, 0.34, "highpass=f=600,", 0.2);
cut("vl-sheet-slide", 0, 1.2, S(18, 0.7), -26, 1.3, "lowpass=f=2600,", 0.5);
const SCRAPE = LINE.L21.end - 0.12; one("bs-nails-wood", SCRAPE, -5, 1.2, { take: 2, on: true, fo: 0.25 }); cut("vl-sheet-slide", 1, 0.3, SCRAPE + 0.25, -24, 0.9, "lowpass=f=2600,", 0.4);   // 18: the scariest sound of the film
for (let t = S(18, 0.1), i = 0; t < E(19) - 0.3; i++, t += i < 5 ? 0.76 : 0.97) one("heartbeat", t, -13 + (i % 2), 0.7, { take: i % 3, fo: 0.2 });  // heartbeat only in 18-19
one("yo-frost", S(19, 0.5), -34, 1.4, { take: 2, fo: 0.4, pre: "highpass=f=2000," });
// 20: runs to the warm window; her boots, then into the old prints
cut("wl-snowrun", 1, 0.0, S(20, 0.0), -19, 1.35, "highpass=f=250,", 0.3); [0.15, 0.45, 0.75, 1.05].forEach((d) => step(S(20, d), -19));
[0.2, 0.6, 1.0, 1.45].forEach((d) => step(F(20, "B", d), -15 - d)); step(F(20, "B", 1.15), -12, 0.4); one("yo-breath", F(20, "B", 0.3), -26, 1.3, { take: 1, fo: 0.4 });
// 21: the gap; a pat of the fire; her hand on the board; the door pushed; into the room
one("fire-whoosh", S(21, 0.55), -27, 1.6, { fo: 0.8 }); one("taps-wood", S(21, 0.85), -20, 0.4, { take: 1 }); one("wooden-gate", F(21, "B", -0.05), -14, 1.3, { take: 2, fo: 0.5 }); one("door-heavy", F(21, "B", 0.0), -22, 1.5, { take: 1, fo: 0.5, pre: "lowpass=f=1800," });
[0.9, 1.35, 1.8].forEach((d) => one("step-wood", F(21, "B", d), -17, 0.4, { take: Math.round(d * 10) % 8 })); one("bb-cloth", F(21, "B", 0.5), -22, 1.0, { take: 3 }); one("yo-breath", F(21, "B", 0.7), -24, 1.2, { take: 3, fo: 0.4 });
// 22: she drops down, the sleeve pats the floor, cloth
const SIT = W("L23", "Sit", -0.06), DOWN = W("L23", "down", 0.02);
one("hand-pat", SIT, -13, 0.3, { take: 1, pre: rate(0.7) }); one("hand-pat", DOWN, -13, 0.3, { take: 2, pre: rate(0.7) }); one("thump-wood", SIT, -17, 0.3, { take: 0, pre: "lowpass=f=700," });
one("bb-cloth", S(22, 0.15), -22, 0.8, { take: 0 }); one("thump-wood", S(22, 1.25), -13, 0.3, { take: 1, pre: "lowpass=f=900," }); one("bb-cloth", S(22, 1.3), -20, 1.0, { take: 3 }); one("step-wood", S(22, 1.0), -22, 0.4, { take: 2 }); one("yo-breath", S(22, 1.8), -27, 1.0, { take: 0, fo: 0.4 });
// 23: the sleeve strokes the snow out of her hair; her yawn, and .6 s later a second one, deeper, too long; drops fall from the shawl
cut("vl-sheet-slide", 1, 0.3, S(23, 0.0), -27, 1.8, "lowpass=f=2400,", 0.5); cut("vl-sheet-slide", 2, 0.3, S(23, 1.9), -27, 1.8, "lowpass=f=2400,", 0.5); cut("dr-cloth-rasp", 0, 0, S(23, 0.1), -27, 0.6, "lowpass=f=4000,", 0.3);
const YAWN = S(23, 0.85); one("sigh-ghost", YAWN, -20, 1.5, { take: 1, on: true, fo: 0.5, pre: rate(1.2) }); one("sigh-man", YAWN + 0.6, -19, 2.1, { take: 1, on: true, fo: 0.7, pre: rate(0.7) }); one("low-breath", YAWN + 1.0, -26, 1.8, { take: 1, fo: 0.6 });
// 24: one stroke over her brow; wind at the window
cut("vl-sheet-slide", 3, 0.23, S(24, 0.8), -27, 0.7, "lowpass=f=2400,", 0.3);
// drops of melt water on wood (22-28), more and more: the interval shrinks, the level grows; 25 is fire only
{ let t = S(22, 0.5), g = 2.0, k = 0; while (t < E(28)) { if (!(t > S(25) - 0.05 && t < S(25, 2.2))) drip(t, Math.min(-14, -27 + k * 0.5)); t += g; g = Math.max(0.32, g * 0.9); k++; } }
// 25: nothing, fire only, ONE bell (her eyes open)
bell(S(25, 0.4), -12, 0, { single: true, why: "25 the one bell" });
// 26: iron ticks per tooth, slower; the comb, the hand with the hole rise; the bells are back (it is here)
for (let i = 0; i < 10; i++) if (i !== 7) tick(S(26, 0.3) + i * 0.22, -21 + (i % 3));
cut("tm-hairwood", 2, 0.21, S(26, 0.2), -16, 2.4, "highpass=f=700,", 0.5); cut("lt-comb", 0, 0.5, S(26, 0.35), -19, 1.9, "highpass=f=800,", 0.5);
[[0.95, -10], [1.55, -9], [2.15, -8], [2.7, -8]].forEach(([d, db]) => bell(S(26, d), db, 0.05, { why: "26" })); icy(S(26, 1.3), -17, true); icy(S(26, 2.0), -18, true); one("kr-breath-wet", S(26, 1.1), -24, 1.6, { take: 2, fo: 0.5 });
// 27: her breath fogs the glass; the light far out
one("yo-breath", S(27, 0.4), -22, 1.6, { take: 2, fo: 0.5 }); one("bb-breath", S(27, 1.4), -26, 1.0, { take: 1 });
// 28: the shawl slides back from wet fur; the jaw falls open on "real mother"; all bells swing
cut("tk-wet-slide", 2, 0.0, S(28, 0.3), -14, 1.7, "", 0.5); cut("vl-sheet-slide", 0, 0.9, S(28, 0.3), -17, 1.6, "lowpass=f=3000,", 0.5);
[0.4, 0.95, 1.45, 1.95, 2.5, 3.0, 3.45].forEach((d, i) => bell(S(28, d), -9 + (i > 3 ? 1 : 0), 0, { why: "28" })); icy(S(28, 0.5), -17, true); icy(S(28, 1.1), -20);
one("beast-throat", W("L29", "real", 0.0), -15, 1.4, { pre: rate(0.8), fo: 0.4 }); icy(W("L29", "real", 0.05), -16, true); one("kr-breath-wet", S(28, 1.2), -21, 2.0, { take: 0, fo: 0.6 });
// 29: only iron and her breath; the comb comes down; everything is cut at `cut`
cut("tm-hairwood", 2, 0.21, S(29, 0.0), -9, CUT - S(29, 0.0), `${rate(1.3)}highpass=f=900,`, 0.004); tick(S(29, 0.06), -14); tick(S(29, 0.3), -13); tick(S(29, 0.5), -12);
one("re-gasp", S(29, 0.2), -9, CUT - S(29, 0.2), { take: 0, fo: 0.004 });
// 30: 0.6 s of digital silence, then the bells once, dry and close, to the end
bell(CUT + 0.6, -6, 0, { why: "30 the bells once" });
for (const id of ["L02", "L05", "L08", "L23", "L24"]) one("kr-breath-wet", AT(id, -0.15), -34, LINE[id].end - LINE[id].at + 0.2, { take: 3, fo: 0.3, quiet: true });   // hoarse wet throat swell under its lines (tiny)

// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`, bellsw = `${TMP}/bells.wav`;
const bus = (a, b, o) => Array.from({ length: b - a }, (_, i) => `[a${i + a}]`).join("") + `amix=inputs=${b - a}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`;
const GATES = [[SIL_A, SIL_B], [CUT8 + 0.01, SLIDE - 0.05], [CUT, CUT + 0.6 - 0.0005]];                  // real silence: after "Gül"; 9 before the snow; the cut + 0.6 s
const gate = `(1-${GATES.map(([a, b]) => `between(t,${a.toFixed(3)},${b.toFixed(3)})`).join("-")})`;
const MORE = existsSync(D + "sound/dip.json") ? JSON.parse(readFileSync(D + "sound/dip.json", "utf8")) : {};
const render = (EX) => {
  const exp = Object.entries(EX).map(([id, d]) => { const l = LINE[id]; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; });
  const gt = `volume='${gate}${exp.length ? "*" + exp.join("*") : ""}':eval=frame`;
  const graph = f.join(";") + ";" + bus(0, NV, ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" + bus(NV, k, "[r0]") +
    `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=240:makeup=1,asetnsamples=64,${gt},asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,highpass=f=55,atrim=0:${DUR.toFixed(3)},afade=t=out:st=${(DUR - 0.012).toFixed(3)}:d=0.012[out];[ro]highpass=f=55,atrim=0:${DUR.toFixed(3)}[rest]`;
  ff(...ins, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", pre, "-map", "[rest]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", rest);
};
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1) => { let s = 0, n = 0; for (let i = Math.round(t0 * SR); i < Math.min(a.length, Math.round(t1 * SR)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const margins = (gain) => { const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xm = pcm(pre, bp), xr = pcm(rest, bp), out = [];
  for (const id of ORDER) { const l = LINE[id]; const voiced = (TJ.lines[id].voiced ?? [[l.at, l.end]]).map(([a, b]) => [a, Math.min(b, l.end)]).filter(([a, b]) => b > a); const e = (x) => { let s = 0, n = 0; for (const [a, b] of voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); }; out.push([id, +(e(xm) - e(xr)).toFixed(1)]); } return out; };
let EX = { ...MORE }, mg = null;
for (let pass = 0; pass < 3; pass++) {                                                                        // the lines the measurement found too close: everything but the voices steps back further, once or twice
  render(EX); mg = margins(0); const low = mg.filter(([id, v]) => v < 7);
  if (!low.length) break; if (pass === 2) break;
  for (const [id, v] of low) EX[id] = (EX[id] ?? 0) + Math.min(10, 7.5 - v);
}
let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 5; p++) { ff("-i", pre, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.79:attack=2:release=60:level=false,aresample=44100`, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", mixPath); m = loud(mixPath); if (Math.abs(m.I + 14) < 0.25) break; gain += -14 - m.I; }
writeFileSync(D + "sound/dip.json", JSON.stringify(EX));
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| loops: none (no aloop)");

// ---- checks
const fm = pcm(mixPath), out = [];
const mgm = margins(gain); console.log("line: dB over music+sounds (1-4 kHz):", mgm.map((o) => `${o[0]} ${o[1]}`).join("  ")); console.log("under 6 dB:", mgm.filter((o) => o[1] < 6).map((o) => o[0]).join(" ") || "none");
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.round(t0 * sr); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
console.log("per shot: rms/peak:", TJ.shots.map((s) => `${s.shot}:${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
// bells: by the cue list, and by a stem with the bell inputs only
const bl = BELLROWS.filter(([t]) => t > S(15, 1.2) - 0.001 && t < E(24)); console.log("bell cues:", BELLROWS.length, "| in 15+1.2 .. end of 24:", bl.length ? bl.map((b) => b[0].toFixed(2)).join(" ") : "none", "| 25:", BELLROWS.filter(([t]) => t >= S(25) && t < E(25)).map((b) => `${b[0].toFixed(2)}(${b[1]} stroke)`).join(" "), "| after the cut:", BELLROWS.filter(([t]) => t > CUT).map((b) => b[0].toFixed(2)).join(" "));
{ const need = new Set(BELLIDX), keep = f.map((x, i) => [x, i]).filter(([, i]) => need.has(i)).map(([x]) => x);
  const idx = [...need].sort((a, b) => a - b), map = new Map(idx.map((v, j) => [v, j])), args = idx.flatMap((v) => ins.slice(v * 2, v * 2 + 2));
  const g2 = keep.map((x) => x.replace(/^\[(\d+):a\]/, (_, n) => `[${map.get(+n)}:a]`).replace(/\[a(\d+)\]$/, (_, n) => `[a${map.get(+n)}]`)).join(";") + ";" + idx.map((v) => `[a${map.get(v)}]`).join("") + `amix=inputs=${idx.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)},atrim=0:${DUR.toFixed(3)}[b]`;
  ff(...args, "-filter_complex", g2, "-map", "[b]", "-ar", "16000", "-ac", "1", "-c:a", "pcm_f32le", bellsw);
  const bw = pcm(bellsw), win = (a, b) => rms(bw, a, b).toFixed(0), mixbell = (a, b) => (rms(bw, a, b) + gain).toFixed(0);
  console.log("bell stem rms (dBFS, before master gain): 1-14:", win(S(1), E(14)), "| 14 end..15+1.2:", win(E(14), S(15, 1.2)), "| 15+1.25..24:", win(S(15, 1.25), E(24)), "| 25:", win(S(25), E(25)), "| 26-28:", win(S(26), E(28)), "| cut..cut+.6:", win(CUT, CUT + 0.6), "| last bells:", win(CUT + 0.6, DUR)); }
const q = []; for (let t = 0; t + 0.25 <= DUR; t += 0.25) { const v = rms(fm, t, t + 0.25); if (v < -48) q.push(`${t.toFixed(2)}:${v.toFixed(0)}`); }
console.log("quarter seconds under -48 dBFS:", q.join(" ") || "none");
console.log("silence after Gul:", rms(fm, SIL_A + 0.02, SIL_B - 0.02).toFixed(0), "dB | 9 (tick..snow):", rms(fm, CUT8 + 0.4, SLIDE - 0.1).toFixed(0), "dB | cut..cut+.6:", rms(fm, CUT + 0.01, CUT + 0.59).toFixed(0), "dB | last 0.1 s:", rms(fm, DUR - 0.1, DUR).toFixed(0));
console.log("dip extra:", JSON.stringify(EX));
writeFileSync(TMP + "/table.txt", rows.map((r) => r.join("\t")).join("\n")); console.log("table:", TMP + "/table.txt", rows.length, "rows");
