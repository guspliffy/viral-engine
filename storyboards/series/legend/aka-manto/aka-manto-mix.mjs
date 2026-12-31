// Sound mix for Red or blue? (Aka Manto): voices + the score (sound/score.py) + real effects -> mix at the board's 1x clock.
//   python3 storyboards/series/legend/aka-manto/sound/score.py out/instruments      (when timing.json moved; needs scipy, instruments: see its header)
//   nice -n 19 node storyboards/series/legend/aka-manto/aka-manto-mix.mjs [out.wav]  (voices in out/legend-aka-manto/vo, or VO=<dir>; a missing line is skipped with a note)
// Everything is computed from timing.json: shot starts and framings, word times, keys (the one small iron ring, always the same
// recording). Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness; all measured. Files come through shelf() (quiet
// lead-in skipped, loudest moment on the picture). No loop: a bed is laid from different takes and offsets, crossfaded.
// THE KEYS = one slice of keys-jingle-01 (1.143-1.225 s), onset at sample 0: 1,4,7,11,14 soft; 19 outside; 20 far and wet; 21 in the lock; 28 hard on stone.
import { readFileSync, mkdirSync, existsSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const [mixPath = "/mnt/project-files/videos/folklore-legend/aka-manto/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const VODIR = process.env.VO || "out/legend-aka-manto/vo";
const TMP = "out/legend-aka-manto/sound"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => (SH[n].framings?.find((f) => f[0] === k)?.[1] ?? SH[n].t0) + s;
const W = (id, word, s = 0) => { const w = TJ.lines[id].words.find((v) => v[0].toLowerCase().startsWith(word.toLowerCase())); if (!w) throw new Error(`${id}: no word ${word}`); return w[1] + s; };
const VE = (id, s = 0) => TJ.lines[id].voEnd + s;
const K = TJ.keys;
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), lv = new Map(), silent = new Set();
const level = (file, pre, a = 0, len = 0) => {
  const key = [file, pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a ? ["-ss", a.toFixed(3)] : []), "-i", file, ...(len ? ["-t", len.toFixed(3)] : []), "-af", `${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  if (!/max_volume/.test(t)) throw new Error(`level: ${file} ${pre}\n${t.slice(-600)}`);
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-91"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o);
  if (o.peak < -60) silent.add(`${file}@${a}`); return o;
};
const ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at), LINE = {}, missing = [];
for (const id of ORDER) {
  const l = TJ.lines[id], p = `${VODIR}/${id}.wav`, have = existsSync(p);
  if (!have) missing.push(id);
  LINE[id] = { id, spk: l.who, at: l.at, end: have ? l.at + dur(p) : l.voEnd, have, p };
}
const ins = [], f = [], rows = [], bus = [];
const add = (file, t0, chain, b = "fx") => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1; bus[k] = b;
  f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : ""},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`);
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`;

// ---- voices: all clear and full. L01, L09 very near, early reflections on both sides, never whispery (L09 from every side); L15 close; L17 muffled warm; L28 her own voice, dry, near
const VOX = { N: [0.8, ""], M: [1.2, ""], K: [1.4, ""], S: [1.0, ""],
  L01: [1.6, "aecho=0.85:0.7:11|26:0.22|0.14,"], L09: [1.6, "aecho=0.85:0.75:9|17|31|47:0.28|0.22|0.16|0.12,"],
  L15: [1.4, "equalizer=f=170:t=q:w=1:g=2.5,equalizer=f=3000:t=q:w=1:g=1.5,"], L17: [1.2, "lowpass=f=3400,equalizer=f=240:t=q:w=1:g=3,aecho=0.9:0.7:19|37:0.2|0.12,"],
  L12: [0.4, ""], L25: [4.8, "aecho=0.9:0.7:37|71:0.12|0.07,"],   // "I don't want it": the third time, too late, is the loudest, out in the street
  L28: [2.2, "equalizer=f=200:t=q:w=1:g=2,equalizer=f=3200:t=q:w=1:g=1.5,"] };
for (const id of ORDER) {
  if (!LINE[id].have) continue;
  const p = LINE[id].p, [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""];
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.92:level=false`, "v");
}
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a - 0.2 && l.at < b + 0.2).map((l) => `min(clip((t-${(l.at - a - 0.16).toFixed(2)})/0.14,0,1),clip((${(l.end - a + 0.24).toFixed(2)}-t)/0.24,0,1))`);

// ---- the score (already placed on the board clock); steps back under every line
const SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8"));
{ const sp = speech(0, DUR), g = lin(-2.5) / SC.scale, dip = 9;
  add(D + "sound/score.ogg", 0, `volume='${g.toFixed(4)}*(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${sp.join("+")}))':eval=frame`, "sc"); }

// ---- one sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped)
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, stop = 0, on = false, b = "fx" } = {}) => {
  const s = shelf(id, take), file = s.file, skip = s.skip, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1;
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${skip},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`, b);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// one slice of a file (from `ss`, `len` long), its start at t
const cut = (id, take, ss, t, db, len, pre = "", fo = 0.08) => {
  const file = shelf(id, take).file, m = level(file, pre, ss, len);
  add(file, t, `atrim=start=${ss},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=0.004,afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(db - m.peak).toFixed(2)}dB`);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// a bed with no loop: chunks of different takes / offsets, crossfaded; db = mean
let bedK = 0;
const bed = (src, a, b, db, { pre = "", fi = 0.3, fo = 0.3 } = {}) => {
  if (b - a < 0.06) return;
  const X = 0.6, chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = src[(bedK + i) % src.length], s = shelf(id, take), L = s.sec, want = Math.min(b - t, L - 0.2), ss = Math.max(0, Math.min(L - want - 0.1, ((bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))));
    chunks.push([s.file, ss, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB`, "bd");
  });
  bedK++; rows.push(["bed " + src[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};
// a made file (the key clink, the inhale), placed by its first sample
const made = (file, t, db, pre = "", b = "fx", ss = 0, len = 0) => {
  const m = level(file, pre, ss, len), cutx = ss || len ? `atrim=start=${ss}${len ? `:end=${ss + len}` : ""},asetpts=PTS-STARTPTS,` : "";
  const chain = `${cutx}${pre}volume=${(db - m.peak).toFixed(2)}dB`; add(file, t, chain, b); rows.push([file.split("/").pop(), t.toFixed(3), `${db}`]);
  if (file === KEY) KEYITEMS.push([t, chain]);
};
const KEYITEMS = [];
const onset = (p, th = 0.2) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, "-ac", "1", "-ar", "44100", "-f", "f32le", "-"], { maxBuffer: 1 << 27 }); const a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let m = 0; for (const v of a) m = Math.max(m, Math.abs(v)); return a.findIndex((v) => Math.abs(v) > th * m) / 44100; };
const trimOn = (file, pre, out) => { ff("-i", file, "-af", pre, "-ar", "44100", "-ac", "1", `${TMP}/raw.wav`); ff("-i", `${TMP}/raw.wav`, "-af", `atrim=start=${Math.max(0, onset(`${TMP}/raw.wav`) - 0.0005).toFixed(4)},asetpts=PTS-STARTPTS`, out); };

// ==== THE KEYS: one real, small, old iron ring (keys-jingle-01, 1.143-1.225 s: its first clean clink), the same recording every time
const KEY = `${TMP}/key.wav`;
trimOn(shelf("keys-jingle", 0).file, "atrim=start=1.143:end=1.228,asetpts=PTS-STARTPTS,afade=t=out:st=0.05:d=0.03", KEY);
const KEYDUR = dur(KEY);
const clink = (n, db, pre = "") => made(KEY, K[n][0], db, pre);
const FAR = "lowpass=f=3200,aecho=0.8:0.85:70|150|240:0.5|0.34|0.2,", OUTSIDE = "lowpass=f=5200,aecho=0.8:0.8:40|95:0.35|0.2,";
clink("1", -17); clink("4", -18); clink("7", -17); clink("11", -17); clink("14", -19);
clink("19", -24, OUTSIDE);                        // outside the door
clink("20", -23, FAR);                            // far and wet, in the chord
clink("21", -17);                                 // in the caretaker's lock
// 28: it falls on stone, hard: the same clink, bounces, a stone room
{ const t = K["28"][0], STONE = "aecho=0.9:0.7:31|67|113:0.5|0.34|0.2,"; made(KEY, t, -3, STONE);
  [[0.115, -9], [0.2, -14], [0.255, -19], [0.29, -24]].forEach(([d, db]) => made(KEY, t + d, db, STONE)); }

// ==== THE WET WOOL KIT: 8 short takes on every move of his (cloth, wet cloth, mud slaps; 4, 5 = tk-wet-slide, nearest wet drag on the shelf)
const KIT = [["cloth-flap", 0, 2.38, 0.5], ["cloth-flap", 0, 1.04, 0.45], ["cloth-wring", 0, 1.08, 0.4], ["cloth-wring", 0, 3.32, 0.45], ["tk-wet-slide", 0, 0.42, 0.8], ["tk-wet-slide", 1, 1.15, 0.7], ["steps-mud", 0, 0.0, 0.35], ["steps-mud", 0, 3.83, 0.5]];
let kk = 0;
const wool = (t, db = -22, len = 1, pre = "highpass=f=130,", k = kk++) => { const [id, take, ss, L] = KIT[k % KIT.length]; cut(id, take, ss, t, db, L * len, pre, 0.12); };
const wools = (ts, db, len, pre) => ts.forEach((t) => wool(t, db, len, pre));
const TENT = "lowpass=f=1100,highpass=f=110,";   // inside the cloak: muffled and close
// her shivering breaths (very soft), 5 slices of one real breath file
const BRS = [[0.0, 0.6], [1.45, 0.75], [3.3, 0.7], [4.6, 0.65], [6.6, 0.7]]; let bk = 0;
const shiver = (t, db = -30, pre = "") => { const [ss, L] = BRS[bk++ % BRS.length]; cut("breath-scared", 1, ss, t, db, L, pre + "highpass=f=200,", 0.2); };
// THE LONG BREATH IN: one real inhale (breath-slow-01, 2.60-3.56 s), the same recording in 3, 27 and (last .25 s) 29
const INH = `${TMP}/inhale.wav`;
ff("-i", shelf("breath-slow", 0).file, "-af", "atrim=start=2.60:end=3.56,asetpts=PTS-STARTPTS,afade=t=in:d=0.1,afade=t=out:st=0.82:d=0.14,highpass=f=120", "-ar", "44100", "-ac", "1", INH);
const INHDUR = dur(INH);
// ice (5B, 9): real cracks + crystals forming
const ICE = [["ice-crack-real", 0, 2.78, 0.35], ["ice-crack-real", 1, 1.34, 0.3], ["ice-crack-real", 2, 1.15, 0.3], ["ice-crack-real", 2, 0.72, 0.25], ["ice-crack-real", 2, 1.6, 0.25], ["ice-crack-real", 1, 0.84, 0.2], ["ice-crack-real", 1, 0.33, 0.2]]; let ik = 0;
const ice = (t, db, len = 1, pre = "") => { const [id, take, ss, L] = ICE[ik++ % ICE.length]; cut(id, take, ss, t, db, L * len, pre + "highpass=f=300,", 0.08); };
// wooden sandals / boards: a run-hall step with a hard wooden clack on it
const SAND = [[0.61, 0.3], [0.93, 0.3], [1.19, 0.3], [1.79, 0.3], [2.13, 0.3]]; let sk = 0;
const sandal = (t, db = -17) => { const [ss, L] = SAND[sk % SAND.length]; cut("run-hall", 0, ss, t, db, L, "highpass=f=200,", 0.1); cut("taps-wood", 1, [0, 0.7, 1.49, 2.26][sk % 4], t + 0.005, db - 5, 0.07, "highpass=f=900,", 0.03); sk++; };

// ==== BEDS: rain on a tin roof (1-19, inside, lowpassed a little); in the cloak muffled; open rain (19.8 on); nothing under the silences
const TIN = [["rain-attic", 0], ["rain-canvas", 0], ["rain-canvas", 1]], OPEN = [["rain-leaves", 0], ["gh-rain", 0], ["rain-leaves", 0], ["gh-rain", 2]];
const IN = "highpass=f=150,lowpass=f=6200,", MUF = "highpass=f=120,lowpass=f=650,", OUTD = "highpass=f=200,";
bed(TIN, 0, F(14, "B"), -41, { pre: IN, fi: 0.02 });
bed(TIN, F(14, "B"), S(19), -46, { pre: MUF, fi: 0.05, fo: 0.05 });
bed(TIN, S(19), S(19, 1.4), -40, { pre: IN, fi: 0.02, fo: 1.0 });
bed(OPEN, S(19, 0.6), S(24), -39, { pre: OUTD, fi: 1.0 });
bed(OPEN, S(24), S(29), -41, { pre: OUTD, fi: 0.4, fo: 0.4 });
bed(OPEN, S(29), DUR, -45, { pre: OUTD, fi: 0.4, fo: 0.02 });
// the silences: 10 from "Yellow!" to the cut; 13 up to the stroke; 18 under the line after the light dies
const SIL = [[W("L10", "Yellow", -0.03), S(11)], [S(13), S(14)], [S(18, 0.3), S(19)]];
const GATEX = SIL.map(([a, b]) => `(1-clip((t-${a.toFixed(3)})/0.02,0,1)*clip((${b.toFixed(3)}-t)/0.02,0,1))`).join("*");

// her shivering breaths every ~2 s (very soft) in every shot where her mouth shows and no silence is asked for; in the cloak muffled
{ const ok = (sh, t) => [1, 3, 4, 6, 7, 8, 9, 14, 15, 16, 17].includes(sh) || (sh === 5 && t >= F(5, "C")); let i = 0;
  for (let t = S(1, 0.9); t < S(18); t += 2.05 + 0.1 * ((i++ % 3) - 1)) { const sh = TJ.shots.find((x) => t >= x.t0 && t < x.t1).shot; if (ok(sh, t)) shiver(t, -30, t >= F(14, "B") ? TENT : ""); } }
// ==== 1: the cloth slides down on both sides; brush; she presses back
cut("dr-brush-scrape", 0, 0.3, S(1, 0.08), -34, 0.3, "highpass=f=400,", 0.1);
wools([S(1, 0.36), S(1, 0.58), S(1, 0.82)], -21, 1.1); one("floorboards", S(1, 0.7), -27, 0.7, { pre: rate(0.9) });
// 2: the red hem comes in; one drop (very loud), the bucket rings, the water turns red
wool(S(2, 0.05), -29, 0.8);
one("water-plop", S(2, 0.55), -2, 0.5, { fo: 0.15 }); one("drip-bowl", S(2, 0.57), -9, 0.5, { take: 0, fo: 0.2, pre: rate(0.8) });
bed([["bubbles", 0]], S(2, 0.75), S(2, 1.9), -46, { pre: "highpass=f=200,lowpass=f=2400,", fi: 0.2, fo: 0.4 }); wool(S(2, 1.6), -30, 0.8);
// 3: the blue cloth breathes in; the cloud is pulled in; her hand claps over her mouth
const TAKES = W("L03", "takes", -0.05);
wool(TAKES - 0.05, -25, 1.2); made(INH, TAKES, -13, "", "fx"); one("hand-pat", VE("L03", -0.2), -14, 0.4, { take: 1 }); one("gasp", VE("L03", -0.35), -26, 0.5, { take: 1 });
// 4: he pours down the wall, gloves first; she slides away along the wall
[0.1, 0.45, 0.8, 1.2, 1.55, 1.95, 2.3].forEach((s, i) => { wool(S(4, s), -23 + i * 0.6, 1.0 + 0.1 * (i % 3)); });
cut("leather-rub", 0, 1.1, S(4, 0.3), -29, 0.6, "lowpass=f=2500,"); one("foot-drag", S(4, 1.1), -26, 0.9, { pre: "highpass=f=200,lowpass=f=3000,", fo: 0.4 });
// 5: the row: a sandal tips; ice cracks on the frozen bucket; the red hem feels in
one("wood-clatter", F(5, "A", 0.9), -22, 0.5, { take: 1 });
[0, 0.12, 0.28, 0.5, 0.75, 1.0].forEach((s, i) => ice(F(5, "B", s), -17 - 2 * (i % 3), 1)); cut("yo-frost", 0, 0.2, F(5, "B", 0.05), -26, 1.4, "highpass=f=1500,", 0.4);
cut("hands-rub-real", 0, 3.6, F(5, "C", 0.1), -34, 0.4, "highpass=f=1500,"); wools([F(5, "C", 0.55), F(5, "C", 0.85)], -26, 1.1);
// 6: the bulb buzzes and sinks (tiny, real sparks, three steps down, then it stops); the mask comes in beside her ear
[[0.0, 1], [0.45, 0.93], [0.9, 0.85]].forEach(([s, r], i) => cut("iz-arcs", 0, 1.0 + i * 0.6, S(6, s + 0.1), -34 - i * 1.5, 0.5, "highpass=f=1800," + rate(r), 0.25));
wools([S(6, 0.95), S(6, 1.55), S(6, 2.2)], -26, 1.2); one("floorboards", S(6, 2.3), -30, 0.7, { take: 1, pre: rate(0.8) });
one("wood-clatter", S(7, 0.02), -23, 0.5, { take: 2 });   // the brush drops
// 7: wooden sandals running on wet boards, she slides and stops short; HIT on "cloak": the cloth lies over the handle, the fold opens
[0.12, 0.34, 0.56, 0.74].forEach((s, i) => sandal(S(7, s), -17 + i * 0.7)); one("foot-drag", S(7, 0.85), -17, 0.9, { pre: "highpass=f=150,", fo: 0.35 }); one("splash-small", S(7, 0.9), -26, 0.6, { take: 1 });
const CLOAK = W("L07", "cloak");
wool(CLOAK - 0.02, -10, 1.3, "highpass=f=90,", 0); one("floorboards", CLOAK + 0.05, -22, 0.8, { pre: rate(0.75) }); wools([CLOAK + 0.4, CLOAK + 0.6], -24, 1.1);
// 8: steam on her blue fingers; the hand pulled back in .2 s
cut("sizzle", 0, 0.1, S(8, 0.35), -31, 1.8, "highpass=f=2200,lowpass=f=7000,", 0.9); wool(S(8, 1.5), -31, 0.7);
{ const t = VE("L08", -0.5); wool(t, -22, 0.7); one("gasp", t + 0.02, -23, 0.5, { take: 2 }); wool(t + 0.15, -27, 0.6); }
// 9: her bucket freezes from the rim inwards, crackling; the cloak fills the ceiling, the mask tips on "Red"; the bulb buzzes tiny and stops on "blue"
[0, 0.18, 0.36, 0.55, 0.72, 0.9, 1.1, 1.3, 1.5].forEach((s, i) => ice(S(9, s), -15 - (i % 3) * 2, 1 + 0.2 * (i % 2)));
cut("yo-frost", 1, 0.3, S(9, 0.0), -24, 1.9, "highpass=f=1200,", 0.5); cut("re-skin-crackle", 0, 0.2, S(9, 0.3), -26, 1.6, "", 0.5);
wool(S(9, 0.2), -22, 1.3); wool(W("L09", "Red", 0.05), -22, 1.1);
cut("iz-arcs", 0, 4.4, S(9, 0.02), -35, W("L09", "blue") - S(9, 0.02), "highpass=f=1800,", 0.1);
// 10: "Yellow!" and silence. A breath in before it.
one("gasp", S(10, 0.02), -24, 0.4, { take: 2 });
// 11: yellow gloves come up out of the puddle and close round her ankles; the boards go soft; water, keys
[0.05, 0.25, 0.45, 0.65].forEach((s, i) => { one("flesh-squelch", S(11, s), -18 + i, 0.4, { take: i }); cut("tk-wet-slide", 1 + (i % 2), 0.2, S(11, s + 0.03), -25, 0.45, "highpass=f=250,", 0.15); });
{ const t = S(11, 0.9); one("splash-small", t, -14, 0.7, { take: 0 }); one("hand-pat", t + 0.03, -15, 0.4, { take: 2 }); one("bucket-splash", t + 0.1, -22, 1.4, { fo: 0.6 }); cut("steps-mud", 1, 0.5, t + 0.4, -17, 0.6, "", 0.2); }
bed([["mud-boil", 0]], S(11, 1.0), E(11), -38, { pre: "highpass=f=150,lowpass=f=2500,", fi: 0.3, fo: 0.15 });
cut("gurgle-throat", 0, 2.1, F(11, "B", 0.1), -19, 1.2, "", 0.4); one("drown-struggle", F(11, "B", 0.5), -18, 1.0, { take: 1, fo: 0.3 }); wool(F(11, "B", 0.3), -24, 1.2); one("hand-pat", F(11, "B", 0.9), -20, 0.4, { take: 0 });
cut("gulp", 1, 2.45, F(11, "B", 1.3), -12, 0.3, "", 0.08); cut("gulp", 0, 3.15, F(11, "B", 1.6), -15, 0.25, "", 0.08);
// 12: in up to the chest and sinking; scratching on the boards; swallowing water; he leans in
cut("gulp", 1, 0.5, S(12, 0.0), -10, 0.35, "", 0.1); one("drown-struggle", S(12, 0.15), -15, 1.5, { take: 0, fo: 0.4 });
[0.25, 0.65, 1.05, 1.5].forEach((s, i) => cut("nails-table", i % 3, 0.0, S(12, s), -14 - i, 0.6, "highpass=f=700,", 0.2)); cut("gurgle-throat", 1, 3.2, S(12, 0.9), -19, 1.0, "", 0.4);
cut("gulp", 1, 2.45, S(12, 1.3), -11, 0.3, "", 0.08); wool(S(12, 1.0), -22, 1.1); bed([["mud-boil", 0]], S(12), E(12), -37, { pre: "highpass=f=150,lowpass=f=2500,", fi: 0.1, fo: 0.05 });
// 13: one drop; the gloves stop, open, sink; she sits on hard wet boards; the hem closes in
one("drip-bowl", S(13, 0.4), -6, 0.5, { take: 1, fo: 0.2 }); one("water-plop", S(13, 0.8), -22, 0.4, { fo: 0.15 }); cut("bubbles", 0, 0.4, S(13, 0.95), -33, 0.6, "highpass=f=300,", 0.3);
one("body-fall", VE("L13"), -18, 0.5, { take: 2, pre: "lowpass=f=1400," }); one("hand-pat", VE("L13", 0.1), -22, 0.4, { take: 1 }); wool(E(13, -0.8), -30, 1.2);
// 14: the cloak closes round her (cloth like a sail); in the blue it is muffled, tight, close
[0.0, 0.3, 0.7, 1.1].forEach((s, i) => wool(S(14, s), -17 + 2 * i, 1.4, "highpass=f=90,"));
cut("cloth-flap", 0, 0.0, S(14, 0.0), -19, 0.9, "highpass=f=90,", 0.4); one("wind-gust", S(14, 0.2), -28, 2.0, { fo: 0.8, on: true });
one("hand-pat", F(14, "B", 0.05), -22, 0.4, { take: 0, pre: TENT }); wools([F(14, "B", 0.3), F(14, "B", 0.95), F(14, "B", 1.5)], -24, 1.3, TENT);
// 15: the two girls press against the cloth from behind; two breaths, no voice
wools([S(15, 0.1), S(15, 0.85)], -22, 1.4, TENT);
cut("breath-slow", 1, 0.05, S(15, 0.3), -23, 0.7, "lowpass=f=1800,", 0.25); cut("breath-slow", 1, 2.55, S(15, 1.15), -23, 0.8, "lowpass=f=1800,", 0.25);
// 16: the cloth tight and trembling a finger's width from her; on "unless" it draws back; she gets up
for (let t = S(16, 0.55), i = 0; t < W("L16", "unless", -0.1); i++, t += [0.09, 0.07, 0.11][i % 3]) cut("leather-rub", 0, [1.18, 1.5, 1.84, 2.15][i % 4], t, -34 - (i % 3) * 2, 0.07, TENT, 0.03);
wool(W("L16", "unless", -0.05), -24, 1.2, TENT); one("floorboards", S(16, 0.9), -26, 0.7, { pre: TENT }); wool(S(16, 1.0), -25, 1.0, TENT);
// 17: the mask comes in through the slit; the cloak opens like a warm bed (steam, warm light); her hand lifts
wools([S(17, 0.1), S(17, 0.4)], -25, 1.3); wool(S(17, 0.9), -22, 1.5); cut("sizzle", 0, 0.1, S(17, 0.95), -33, 1.8, "highpass=f=2200,lowpass=f=7000,", 0.8);
// 18: the light dies; nothing under the line (silence); the HIT is music
// 19: the bulb jumps to full light, the door stands open, wind; she stands up and steps over the trail
cut("wa-chain", 0, 0.0, S(19, 0.02), -22, 0.2, "highpass=f=1000,", 0.05); [0.3, 0.75, 1.2].forEach((s, i) => cut("wa-chain", 1 + i % 2, 0.1, S(19, s), -29 - i, 0.16, "highpass=f=1000,", 0.05));
one("door-creak-real", S(19, 0.1), -21, 2.5, { take: 0, on: true, fo: 0.6 }); one("wind-window", S(19, 0.2), -24, 3.0, { fo: 1.0, on: true });
wools([S(19, 0.5), S(19, 0.9)], -26, 1.0); one("sigh-man", S(19, 1.0), -27, 2.0, { take: 1, on: true, fo: 0.5 });
[0.95, 1.33, 1.71, 2.09].forEach((q, i) => sandal(S(19, q), -25 - i));   // her sandals on the boards, away from us
// 20: she runs along the wall in the rain, wet stones, puddles, a big breath
[0.1, 0.4, 0.7, 1.0, 1.3, 1.6, 1.9, 2.2].forEach((s, i) => { cut("run-gravel", 0, [0.55, 1.17, 1.79, 3.85, 5.57][i % 5], S(20, s), -18 - (i % 2) * 2, 0.3, "highpass=f=250,", 0.1); if (i % 3 == 1) one("splash-small", S(20, s + 0.02), -27, 0.5, { take: i % 2 }); });
cut("breath-slow", 1, 0.05, S(20, 0.15), -24, 0.7, "", 0.25); cut("breath-slow", 1, 2.55, S(20, 1.3), -24, 0.8, "", 0.25);
// 21: the gate: iron, the key in the lock (the clink), the lantern hisses out in the rain; the coat held out
one("hinge-squeal", S(21, 0.02), -26, 0.8, { take: 1, on: true, fo: 0.4 }); one("lock-turn", S(21, 0.42), -20, 1.0, { take: 1, fo: 0.3 });
one("sizzle", S(21, 1.2), -22, 1.0, { fo: 0.5, pre: "highpass=f=1200," }); one("blow-out", S(21, 1.15), -24, 0.5, { take: 0 }); wool(S(21, 1.5), -31, 0.8, "highpass=f=500,");
// 22: the coat's edge lifted with one finger: black outside, black inside; she breathes out
cut("iz-cloth", 0, 0.1, S(22, 0.5), -25, 0.9, "lowpass=f=6000,", 0.3); one("sigh-man", S(22, 1.5), -27, 1.6, { take: 2, on: true, fo: 0.5 });
// 23: she takes the coat out of his hands, puts it on and pulls it tight at the collar
cut("iz-cloth", 1, 0.0, S(23, 0.12), -19, 1.1, "lowpass=f=6000,", 0.35); cut("iz-cloth", 0, 0.6, F(23, "B", 0.15), -22, 0.8, "lowpass=f=6000,", 0.3); cut("leather-rub", 0, 2.12, F(23, "B", 0.45), -26, 0.4, "lowpass=f=3500,", 0.15);
one("sigh-man", F(23, "B", 0.7), -26, 1.5, { take: 0, on: true, fo: 0.5 });
// 24: her steps on wet stones, alone (he makes none); the coat swishes
for (let t = S(24, 0.15), i = 0; t < E(24) - 0.2; t += [0.56, 0.54, 0.58][i % 3], i++) { one("bs-steps", t, -19, 0.4, { take: i % 8 }); if (i % 2) cut("iz-cloth", 2 + (i % 2), 0.0, t + 0.05, -33, 0.3, "lowpass=f=4000,", 0.15); }
// 25: she comes round the corner into the light and stops; she opens her eyes
cut("iz-cloth", 1, 0.0, S(25, 0.7), -29, 0.7, "lowpass=f=5000,", 0.3); cut("breath-slow", 0, 2.62, W("L24", "black", 0.55), -26, 0.5, "lowpass=f=3000,", 0.2);
// 26: she tears it open (cloth torn), shouts; from voEnd the buttons shut by themselves: click x5 (dry wood), the cloth pulls out of her fingers
cut("cloth-tear", 0, 0.4, S(26, 0.3), -9, 0.7, "", 0.15); wool(S(26, 0.4), -20, 1.3);
const BT = [0, 1, 2, 3, 4].map((i) => VE("L25") + 0.22 * i);
BT.forEach((t, i) => { cut("taps-wood", 1, [0, 0.7, 1.49, 2.26, 0][i], t, -10 + 0.5 * i, 0.08, "highpass=f=1100,", 0.04); one("tk-tik", t + 0.003, -17, 0.12, { take: i % 4, fo: 0.04 }); wool(t - 0.08, -30, 0.4, "highpass=f=500,"); });
// 27: her last cloud of breath is sucked into the collar (the long breath in, the same recording, slower); no new one comes
made(INH, S(27, 1.0), -14, rate(0.85)); wool(S(27, 1.4), -33, 0.8, "highpass=f=400,");
// 28: the caretaker folds up like an empty sack: cloth, shirt, cap last; the keys fall on stone (above); the coat stands up straight
[0.2, 0.5, 0.85, 1.2, 1.5, 1.8].forEach((s, i) => wool(S(28, s), -23 + 1.5 * i, 1.2 + 0.1 * (i % 3), "highpass=f=100,"));
one("body-fall", S(28, 1.3), -15, 0.5, { take: 1, pre: "lowpass=f=1100," }); cut("cloth-wring", 0, 3.32, S(28, 1.5), -22, 0.6, "", 0.2); one("hand-pat", S(28, 1.93), -16, 0.4, { take: 2, pre: "lowpass=f=900," });
cut("cloth-flap", 0, 2.38, S(28, 2.5), -18, 0.6, "highpass=f=90,", 0.25); one("wind-gust", S(28, 2.4), -31, 2.0, { fo: 0.8, on: true });
// 29: rain only; the coat opens on both sides: red on "Red", blue on "blue"
wool(W("L28", "Red", 0.05), -24, 1.3); wool(W("L28", "blue", 0.05), -24, 1.3);
made(INH, DUR - 0.25, -16, "", "fx", INHDUR - 0.25, 0.25);

// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`, keysOnly = `${TMP}/keys.wav`;
const idx = (b) => bus.map((x, i) => [x, i]).filter(([x]) => x === b).map(([, i]) => i), mix = (b, o) => { const l = idx(b); return l.length ? l.map((i) => `[a${i}]`).join("") + `amix=inputs=${l.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}` : `anullsrc=r=44100:cl=mono,atrim=0:${DUR.toFixed(3)}${o}`; };
// every line steps everything else back a further 3 dB (the score dips 7 dB itself); the question lines, the warm voice and the two lines that sat low (L22, L26) get 2 dB more
const EXTRA = ORDER.map((id) => [id, ["L01", "L09", "L17", "L22", "L26", "L28"].includes(id) ? 5 : 3]).map(([id, d]) => { const l = LINE[id]; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; });
const DUCK = `volume='${EXTRA.join("*")}':eval=frame`;
const graph = f.join(";") + ";" + mix("v", ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" +
  mix("bd", `,volume='${GATEX}':eval=frame[bdg]`) + ";" + mix("fx", "[fxg]") + ";" + mix("sc", "[scg]") + ";" +
  `[bdg][fxg][scg]amix=inputs=3:normalize=0,volume=3[r0];[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=240:makeup=1,asetnsamples=64,${DUCK},asplit=2[r][ro];` +
  `[v][r]amix=inputs=2:normalize=0,highpass=f=55,atrim=0:${DUR.toFixed(3)},afade=t=out:st=${(DUR - 0.012).toFixed(3)}:d=0.012[out];[ro]highpass=f=55,atrim=0:${DUR.toFixed(3)}[rest]`;
ff(...ins, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", pre, "-map", "[rest]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", rest);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null, lim = 0.79;
for (let p = 0; p < 6; p++) { ff("-i", pre, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=${lim.toFixed(3)}:attack=2:release=60:level=false,aresample=44100`, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", mixPath); m = loud(mixPath); if (m.TP > -1.5) lim *= lin(-1.5 - m.TP - 0.15); else if (Math.abs(m.I + 14) < 0.25) break; else gain += -14 - m.I; }
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB, limiter ${lim.toFixed(2)}`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| loops: none (no aloop) | missing voice lines (skipped):", missing.join(" ") || "none");

// ---- checks
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1) => { let s = 0, n = 0; for (let i = Math.round(t0 * SR); i < Math.min(a.length, Math.round(t1 * SR)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], fm = pcm(mixPath);
if (missing.length < ORDER.length) {
  const xm = pcm(mixPath, bp), xr = pcm(rest, bp), out = [];
  for (const id of ORDER) { const l = LINE[id]; if (!l.have) continue; const voiced = TJ.lines[id].voiced ?? [[l.at, l.end]]; const e = (x) => { let s = 0, n = 0; for (const [a, b] of voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); }; out.push([id, (e(xm) - e(xr) - gain).toFixed(1), e(fm).toFixed(1)]); }
  console.log("line: dB over music+sounds (1-4 kHz) / level:", out.map((o) => `${o[0]} ${o[1]}/${o[2]}`).join("  "));
  console.log("under 6 dB:", out.filter((o) => +o[1] < 6).map((o) => o[0]).join(" ") || "none");
} else console.log("line checks (6 dB over the rest in 1-4 kHz): no voices yet, skipped");
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.round(t0 * sr); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
console.log("per shot: rms/peak:", TJ.shots.map((s) => `${s.shot}:${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
// every clink within 15 ms: a stem of the keys alone through the same chains (adelay etc.), first sample over 30 % of its own peak
{ const kin = [], kf = KEYITEMS.map(([t, chain], i) => { kin.push("-i", KEY); const lead = Math.max(0, -t); return `[${i}:a]aformat=channel_layouts=mono,aresample=44100,${chain},adelay=${Math.round(Math.max(0, t) * 1000)}:all=1[k${i}]`; });
  ff(...kin, "-filter_complex", kf.join(";") + ";" + KEYITEMS.map((_, i) => `[k${i}]`).join("") + `amix=inputs=${KEYITEMS.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)},atrim=0:${DUR.toFixed(3)}[o]`, "-map", "[o]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", keysOnly);
  const ks = pcm(keysOnly, [], 44100), out = [];
  for (const [n, [t]] of Object.entries(K)) {
    const top = pk(ks, t - 0.03, t + 0.06, 44100), th = lin(top) * 0.3; let i = Math.round((t - 0.03) * 44100);
    while (i < (t + 0.06) * 44100 && Math.abs(ks[i]) < th) i++;
    out.push([n, t, +((i / 44100 - t) * 1000).toFixed(1), Math.round(top)]);
  }
  console.log("key clink onset error ms (keys stem, peak dBFS):", out.map((o) => `${o[0]}@${o[1]}:${o[2]}ms(${o[3]})`).join(" "));
  console.log("clinks over 15 ms:", out.filter((o) => Math.abs(o[2]) > 15).map((o) => o[1]).join(" ") || "none", `| ${KEYITEMS.length} clinks of one recording (${KEYDUR.toFixed(3)} s)`); }
const q = []; for (let t = 0; t + 0.25 <= DUR; t += 0.25) { const v = rms(fm, t, t + 0.25); if (v < -48) q.push(`${t.toFixed(2)}:${v.toFixed(0)}`); }
console.log("quarter seconds under -48 dBFS (the silences are asked for: 10, 13, 18):", q.join(" ") || "none");
const fr = pcm(rest);   // the silences are asked of everything but the voices
console.log("silence 10:", rms(fr, W("L10", "Yellow", 0.6), S(11) - 0.02).toFixed(0), "dB | 13:", rms(fr, S(13, 1.6), VE("L13", -0.1)).toFixed(0), "dB | 18 under the line:", rms(fr, S(18, 0.5), VE("L18", -0.05)).toFixed(0), "dB, after the HIT:", rms(fr, VE("L18", 0.4), S(19) - 0.02).toFixed(0), "dB | last 0.1 s of the mix:", rms(fm, DUR - 0.1, DUR).toFixed(0));
