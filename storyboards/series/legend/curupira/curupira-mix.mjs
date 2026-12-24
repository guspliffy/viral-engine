// Sound mix for The footprints (Curupira, Brazil): voices + the score (sound/score.py) + real effects -> the board's 1x clock.
//   bash storyboards/series/legend/curupira/sound/build.sh        everything, after timing.json or the voices moved
//   [TABLE=1] node storyboards/series/legend/curupira/curupira-mix.mjs [out.wav]      only this step (cues.json + score.ogg must be fresh)
// THE IDEA: the frogs are the music of safety; where they stop, it is there. Everything IT does sounds backwards: a reversed
// hiss swells into each of its steps, its cloth is reversed leaves, an ember tick is its clock.
// No time is typed here: cues come from sound/cues.json (words, framings, beats, the pictures' hits). Sfx are set by PEAK
// (dBFS), beds by MEAN, voices by loudness; all measured. Files come through shelf(). No loop: a bed is laid from
// different takes and offsets, crossfaded. While a voice is missing (draft) a stand-in of the same length holds its place for
// ducking and levels only; the file then holds NO voices and is called mix-1x-DRAFT-no-voices.wav.
import { readFileSync, mkdirSync, existsSync, rmSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), C = JSON.parse(readFileSync(D + "sound/cues.json", "utf8"));
if (C.end !== TJ.end) throw new Error("sound/cues.json is older than timing.json: run sound/build.sh");
const VO = "out/legend-curupira/vo", OUTD = "/mnt/project-files/videos/folklore-legend/curupira/sound";
const MISSING = Object.keys(TJ.lines).filter((id) => !existsSync(`${VO}/${id}.wav`)), DRAFT = MISSING.length > 0;
const [mixPath = `${OUTD}/${DRAFT ? "mix-1x-DRAFT-no-voices" : "mix-1x"}.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/legend-curupira/sound"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => (SH[n].framings?.find((f) => f[0] === k)?.[1] ?? SH[n].t0) + s;
const norm = (w) => w.toLowerCase().replace(/[^a-z']/g, "");
const W = (id, word, s = 0) => { const w = TJ.lines[id].words.find((v) => norm(v[0]).startsWith(word.toLowerCase())); if (!w) throw new Error(`${id}: no word ${word}`); return w[1] + s; };
const V = (id, s = 0) => TJ.lines[id].voEnd + s, A = (id, s = 0) => TJ.lines[id].at + s;
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
const lin = (d) => Math.pow(10, d / 20), lv = new Map(), silent = new Set();
const level = (file, pre, a = 0, len = 0) => {
  const key = [file, pre, a, len].join("|"); if (lv.has(key)) return lv.get(key);
  const t = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...(a ? ["-ss", String(a)] : []), ...(len ? ["-t", String(len)] : []), "-i", file, "-af", `${pre}volumedetect`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
  if (!/max_volume/.test(t)) throw new Error(`level: ${file} ${pre} ${a} ${len}\n${t.slice(-600)}`);
  const g = (k) => parseFloat((t.match(new RegExp(`${k}_volume: (-?[\\d.]+) dB`)) || [])[1] ?? "-91"), o = { peak: g("max"), mean: g("mean") }; lv.set(key, o);
  if (o.peak < -60) silent.add(`${file}@${a}`); return o;
};
const ins = [], f = [], rows = [];
const add = (file, t0, chain) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1;
  f.push(`[${k}:a]aformat=channel_layouts=mono,aresample=44100,${chain}${lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : ""},adelay=${Math.round(Math.max(0, t0) * 44100)}S:all=1[a${k}]`);
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`, rateOf = (pre) => { const r = pre.match(/asetrate=(\d+)/); return r ? r[1] / 44100 : 1; };

// ---- voices (a missing one: a stand-in of the right length from The doll in the hut, for levels only, never written)
const ALT = "/mnt/project-files/videos/folklore-legend/doll-in-the-hut/vo", STAND = ["L03", "L04", "L09", "L10", "L20", "L18"].map((k) => `${ALT}/${k}.wav`).filter((p) => existsSync(p));
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
if (DRAFT && !existsSync(`${TMP}/stand.wav`)) ff(...STAND.flatMap((p) => ["-i", p]), "-filter_complex", STAND.map((_, i) => `[${i}:a]aformat=channel_layouts=mono,aresample=44100[s${i}]`).join(";") + ";" + STAND.map((_, i) => `[s${i}]`).join("") + `concat=n=${STAND.length}:v=0:a=1,silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08[o]`, "-map", "[o]", `${TMP}/stand.wav`);
ORDER.forEach((id, i) => {
  const L = TJ.lines[id]; let file = `${VO}/${id}.wav`;
  if (MISSING.includes(id)) { file = `${TMP}/stand-${id}.wav`; const tot = dur(`${TMP}/stand.wav`), d = L.voEnd - L.at; ff("-ss", String((i * 2.7) % Math.max(0.1, tot - d - 0.1)), "-t", String(d), "-i", `${TMP}/stand.wav`, "-af", "afade=t=in:d=0.02", file); }
  LINE[id] = { id, spk: L.who, at: L.at, end: L.at + dur(file), file };
});
const VOX = { N: [0.8, ""], H: [1.2, "equalizer=f=2600:t=q:w=1:g=1.5,"], C: [1.2, "equalizer=f=2600:t=q:w=1:g=1.5,"], G: [1.4, ""], G2: [1.4, ""],
  L05: [1.6, "equalizer=f=180:t=q:w=1:g=2,equalizer=f=2800:t=q:w=1:g=3,"],                                   // the take is lower and slower already
  L15: [2.4, "equalizer=f=220:t=q:w=1:g=2.5,equalizer=f=3200:t=q:w=1:g=2.5,"],                              // at our ear, dry
  L22: [1.8, "lowpass=f=2600,lowpass=f=4200,equalizer=f=1300:t=q:w=1:g=4.5,equalizer=f=300:t=q:w=1:g=-2,aecho=0.9:0.8:19|33:0.18|0.10,"],   // behind the door, every word clear
  L26: [-7.6, "highpass=f=260,lowpass=f=4300,equalizer=f=1900:t=q:w=1:g=3,aecho=0.85:0.85:67|109|173:0.20|0.14|0.09,"] };                      // from far in the trees
for (const id of ORDER) {
  const p = LINE[id].file, [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""];
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.92:level=false`);
}
const NV = ins.length / 2;
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => V(l.id) > a - 0.2 && l.at < b + 0.2).map((l) => `min(clip((t-${(l.at - a - 0.16).toFixed(2)})/0.14,0,1),clip((${(V(l.id) - a + 0.24).toFixed(2)}-t)/0.24,0,1))`);

// ---- the score (already on the board clock); steps back under every line
const SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8"));
{ const sp = speech(0, DUR), g = lin(0) / SC.scale, dip = 5.5;
  add(D + "sound/score.ogg", 0, `volume='${g.toFixed(4)}*(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${sp.join("+")}))':eval=frame`); }

// ---- one sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped)
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, stop = 0, on = false } = {}) => {
  const s = shelf(id, take), file = s.file, skip = s.skip, sp = rateOf(pre);
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${skip},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// one slice of a file (from `ss`, `len` long as heard), its start at t
const cut = (id, take, ss, t, db, len, pre = "", fo = 0.08, fi = 0.004) => {
  const file = shelf(id, take).file, m = level(file, pre, ss, len * rateOf(pre));
  add(file, t, `atrim=start=${ss},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(db - m.peak).toFixed(2)}dB`);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// BACKWARDS: the slice from its onset `ss`, `len` long as heard, reversed, so that it swells and its attack lands on t
const rev = (id, take, ss, len, t, db, pre = "") => {
  const file = shelf(id, take).file, r = rateOf(pre), n = Math.min(len, (shelf(id, take).sec - ss) / r), m = level(file, pre, ss, n * r);
  add(file, t - n, `atrim=start=${ss}:duration=${(n * r).toFixed(3)},asetpts=PTS-STARTPTS,${pre}areverse,afade=t=in:d=${(n * 0.35).toFixed(3)},afade=t=out:st=${(n - 0.012).toFixed(3)}:d=0.012,volume=${(db - m.peak).toFixed(2)}dB`);
  rows.push(["REV " + id, t.toFixed(2), `${db}`]);
};
// a bed with no loop: chunks of different takes / offsets, crossfaded; db = mean
let bedK = 0; const BEDS = 6;   // all places together (dB)
const bed = (src, a, b, db, { pre = "", fi = 0.3, fo = 0.3, env = "" } = {}) => {
  if (b - a < 0.1) return;
  const X = Math.min(0.6, (b - a) / 3), chunks = [], r = rateOf(pre); let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = src[(bedK + i) % src.length], s = shelf(id, take), L = s.sec / r, want = Math.min(b - t, L - 0.2), ss = Math.max(0, Math.min(L - want - 0.1, ((bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))));
    chunks.push([s.file, ss * r, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, +ss.toFixed(3), +(len * r).toFixed(3)), i0 = Math.min(k ? X : fi, len / 2), o = Math.min(k < chunks.length - 1 ? X : fo, len / 2);
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,${env ? `volume='${env.replaceAll("T", `(t+${(t0 - a).toFixed(3)})`)}':eval=frame,` : ""}volume=${(db + BEDS - m.mean).toFixed(2)}dB`);
  });
  bedK++; rows.push(["bed " + src[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};
const onset = (p, th = 0.2) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, "-ac", "1", "-ar", "44100", "-f", "f32le", "-"], { maxBuffer: 1 << 27 }); const a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let m = 0; for (const v of a) m = Math.max(m, Math.abs(v)); return a.findIndex((v) => Math.abs(v) > th * m) / 44100; };
const trimOn = (file, pre, out, th) => { ff("-i", file, "-af", pre, "-ar", "44100", "-ac", "1", `${TMP}/raw.wav`); ff("-i", `${TMP}/raw.wav`, "-af", `atrim=start=${Math.max(0, onset(`${TMP}/raw.wav`, th) - 0.001).toFixed(4)},asetpts=PTS-STARTPTS`, out); };
const at = (file, name, t, db, pre = "") => { const m = level(file, pre); add(file, t - 0.001, `${pre}volume=${(db - m.peak).toFixed(2)}dB`); rows.push([name, t.toFixed(3), `${db}`]); };   // a prepared file, onset at its start
const HP = (k) => `highpass=f=${k},`, LP = (k) => `lowpass=f=${k},`;

// ==== THE EMBER: eight single pops of a real wood fire; its clock
const POP = [[0, 5.32], [0, 10.9], [0, 11.43], [0, 14.52], [1, 6.85], [1, 9.3], [1, 11.52], [0, 0.9]];
POP.forEach(([take, t], k) => trimOn(shelf("fire-crackle", take).file, `atrim=start=${(t - 0.02).toFixed(3)}:duration=0.12,asetpts=PTS-STARTPTS,highpass=f=700,afade=t=out:st=0.05:d=0.05`, `${TMP}/tick${k}.wav`, 0.35));
let tk = 0; const tick = (t, db = -16, k = tk++) => at(`${TMP}/tick${k % 8}.wav`, "TICK", t, db + 4);
const ticks = (a, b, gap0, gap1, db0, db1) => { let t = a; while (t < b - 0.02) { const u = (t - a) / Math.max(0.1, b - a); tick(t, db0 + (db1 - db0) * u); t += gap0 + (gap1 - gap0) * u; } };

// ==== THE GUN: old, dry, with the forest's answer. Every shot is another mixture (body, crack, thump, echo)
const GUN = [[0.92, 1.0, 0, 0.30], [1.0, 1.1, 1, 0.26], [0.88, 0.95, 2, 0.22], [1.05, 1.18, 3, 0.20], [0.95, 1.04, 4, 0.24], [0.84, 0.98, 5, 0.28], [1.0, 0.9, 1, 0.34], [0.74, 0.82, 2, 0]];
GUN.forEach(([body, crack, take, echo], k) => {
  trimOn(shelf("shotgun", 1).file, `${rate(body)}equalizer=f=140:t=q:w=1:g=4,afade=t=out:st=0.3:d=0.12`, `${TMP}/g1.wav`); trimOn(shelf("revolver-shot", take).file, `${rate(crack)}highpass=f=900,atrim=0:0.5,afade=t=out:st=0.05:d=0.4`, `${TMP}/g2.wav`); trimOn(shelf("shotgun", 0).file, `atrim=0:0.5,${rate(body * 0.95)}lowpass=f=1800,afade=t=out:st=0.12:d=0.35`, `${TMP}/g3.wav`);
  const e = echo ? `asplit=4[d][e1][e2][e3];[e1]lowpass=f=1900,highpass=f=180,adelay=${170 + 13 * k},volume=${echo}[f1];[e2]lowpass=f=1300,highpass=f=160,adelay=${330 + 29 * k},volume=${(echo * 0.72).toFixed(3)}[f2];[e3]lowpass=f=900,highpass=f=140,adelay=${560 + 21 * k},volume=${(echo * 0.5).toFixed(3)}[f3];[d][f1][f2][f3]amix=inputs=4:normalize=0:duration=longest,afade=t=out:st=0.7:d=0.5,atrim=0:1.2` : "afade=t=out:st=0.34:d=0.22,atrim=0:0.58";
  ff("-i", `${TMP}/g1.wav`, "-i", `${TMP}/g2.wav`, "-i", `${TMP}/g3.wav`, "-filter_complex", `[1:a]volume=${k === 7 ? 0.9 : 0.6}[b];[2:a]volume=${k === 7 ? 0.95 : 0.55}[c];[0:a][b][c]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.8:level=false,${e}`, "-ar", "44100", "-ac", "1", `${TMP}/gun${k}.wav`);
});
const BANGS = []; const bang = (t, k, db) => { BANGS.push(ins.length / 2); at(`${TMP}/gun${k}.wav`, "BANG", t, db); };   // a bus of their own: no line may push a shot down

// ==== FEET
const MUD = [[0, 0.0], [0, 0.96], [0, 2.05], [0, 3.16], [1, 0.52], [1, 1.47]], BARE = [[1, 0.04], [1, 0.52], [1, 0.98], [1, 1.47], [1, 1.94], [1, 3.54], [1, 4.61]], RUN = [0.2, 0.48, 0.78, 1.19, 1.52, 1.81];
let mk = 0, bk = 0, rk = 0, lk = 0;
const mud = (t, db = -20, k = mk++) => { const [take, ss] = MUD[k % MUD.length]; cut("steps-mud", take, ss, t - 0.015, db, 0.32, rate([0.88, 0.93, 0.85][k % 3]), 0.14); };           // sandal, a man
const bare = (t, db = -22, k = bk++) => { const [take, ss] = BARE[k % BARE.length]; cut("steps-mud", take, ss, t - 0.012, db, 0.16, rate([1.5, 1.62, 1.42, 1.55][k % 4]) + HP(350), 0.08); };   // Nina: small, light
const run = (t, db = -16, k = rk++) => { cut("run-wet-grass", 0, RUN[k % RUN.length], t - 0.02, db, 0.24, rate([0.92, 1, 0.96, 0.9][k % 4]), 0.1); };
const LEAF = [["steps-leaves", 0, 1.09, 0.25], ["steps-leaves", 0, 4.06, 0.3], ["steps-leaves", 1, 0.0, 0.3], ["steps-leaves", 1, 0.68, 0.35], ["steps-leaves", 1, 1.3, 0.3], ["steps-leaves", 1, 1.94, 0.35], ["steps-dry-grass", 0, 0.62, 0.35]];
const leaf = (t, db = -22, len = 1, k = lk++) => { const [id, take, ss, L] = LEAF[k % LEAF.length]; cut(id, take, ss, t, db, L * len, HP(500), 0.12); };
const cloth = (t, db = -22, k = lk++) => { const [id, take, ss, L] = LEAF[k % LEAF.length]; rev(id, take, ss, L * 1.8, t, db, rate(0.62) + HP(300)); };        // ITS cloth: leaves, slow and backwards, ending on t
const HEEL = [0, 1, 2, 3].map((k) => { const o = `${TMP}/heel${k}.wav`; trimOn(shelf("mortar-thud", k).file, `${rate(0.72)}equalizer=f=110:t=q:w=1:g=5,afade=t=out:st=0.25:d=0.25,atrim=0:0.5`, o, 0.3); return o; });
// ITS STEP: the hiss of the hot foot comes first and backwards, then the heel in the mud, a little steam
const itStep = (t, db = -10, { swell = 0.75, wet = true, k = 0, pre = "" } = {}) => {
  rev("sizzle", 0, 0.02, swell, t, db - 4, pre + HP(700)); rev("cg-iron-hiss", k % 4, 0.05, swell * 0.7, t, db - 9, pre + HP(1500));
  at(HEEL[k % 4], "HEEL", t, db, pre || LP(1100));
  if (wet) { cut("steps-mud", 0, [2.05, 3.16, 5.08][k % 3], t - 0.01, db - 3, 0.4, rate(0.7) + pre, 0.18); one("sizzle", t + 0.05, db - 9, 0.9, { pre: pre + HP(1800), fo: 0.6 }); }
};
const drop = (t, db = -20, k = 0, pre = "") => { const [take, ss] = [[1, 0.07], [1, 1.5], [1, 2.93], [1, 4.36], [2, 0.08], [2, 1.02], [2, 1.98]][k % 7]; cut("drip-bowl", take, ss - 0.01, t - 0.01, db, 0.35, pre, 0.2); };

// ==== PLACES (no hum: frogs, leaves, rain, embers)
const FHI = [["frogs", 0]], FMID = [["frogs", 1]];                                  // tree frogs (high, trilling) and pond frogs (croaking), each also slower = a bigger kind
const FAR = "highpass=f=300,lowpass=f=3000,", KIND = rate(0.74), TOAD = rate(0.6);
const [FL, FR9, FM] = C.frogs9, B5 = C.bang5, B7 = C.bangs7, B13 = C.bang13, HEEL2 = C.heel2;
// 1-2: they still sing, all kinds; the near one stops when the heel comes down
bed(FHI, 0, S(3), -41, { fi: 0.02, fo: 0.15 }); bed(FMID, 0, HEEL2, -38, { fi: 0.02, fo: 0.04 }); bed(FMID, 0, S(3), -45, { pre: TOAD + FAR, fi: 0.02, fo: 0.15 });
// 3-7: the forest by day: far frogs, leaves; when it opens its mouth in 4B they stop; after every shot there are fewer
const DAY = [["wind-leaves", 0]];
bed([["lt-mangrove-day", 0]], S(3), F(4, "B"), -43, { pre: HP(300), fi: 0.15, fo: 0.05 }); bed(FMID, S(3), F(4, "B"), -45, { pre: KIND + FAR, fi: 0.2, fo: 0.04 });
bed(DAY, S(5), S(6), -46, { pre: HP(400) }); bed(FHI, S(5), B5, -44, { pre: KIND, fi: 0.15, fo: 0.02 }); bed(FMID, B5 + 1.1, S(6), -48, { pre: KIND + FAR, fi: 0.4 });
bed([["birds-bush", 0]], S(6), F(6, "B"), -44, { pre: HP(500), fi: 0.3, fo: 0.05 }); bed(FMID, S(6), F(6, "B"), -45, { pre: FAR, fi: 0.3, fo: 0.03 }); bed([["hens", 0]], S(6), F(6, "B"), -42, { fo: 0.1 });
bed(FMID, S(7), F(7, "B"), -45, { pre: KIND + FAR, fi: 0.05, fo: 0.03 }); bed(DAY, S(7), S(8), -47, { pre: HP(400) });
bed([["flies", 0], ["flies", 2]], F(7, "B"), F(7, "C"), -46, { fi: 0.3, fo: 0.05 }); bed([["flies", 2]], F(7, "C"), S(8), -40, { fi: 0.1, fo: 0.1 });
// 8: flies and wind, nothing else
bed([["flies", 1]], S(8), E(8), -34, { fi: 0.08, fo: 0.25 }); bed([["flies", 0]], S(8, 0.6), E(8, -0.5), -38, { pre: rate(1.12), fi: 0.4, fo: 0.4 }); bed([["wind-grass", 0]], S(8), E(8), -44, { pre: HP(300), fo: 0.2 });
// 9: three voices, and they stop one after the other, in the middle of the call
bed(FHI, S(9), FL, -35, { fi: 0.12, fo: 0.025 }); bed(FMID, S(9), FR9, -35, { fi: 0.12, fo: 0.025 }); bed(FMID, S(9), FM, -38, { pre: KIND, fi: 0.12, fo: 0.03 }); bed(FMID, S(9), FL, -46, { pre: TOAD + FAR, fi: 0.12, fo: 0.02 });
// where no frog sings there is still a little air: a few leaves (never where real nothing is asked)
const AIR = [["wind-leaves", 0], ["wind-grass", 0]];
bed(AIR, F(4, "B"), S(5), -51, { pre: HP(500), fi: 0.05, fo: 0.05 }); bed(AIR, F(6, "B"), S(7), -51, { pre: HP(500), fi: 0.05, fo: 0.05 }); bed(AIR, S(10), B13, -53, { pre: HP(500), fi: 0.5, fo: 0.01 }); bed(AIR, S(14, 0.12), S(17), -57, { pre: HP(500), fi: 0.3, fo: 0.3 }); bed(AIR, C.papa24, DUR, -58, { pre: HP(500), fi: 0.15, fo: 0.02 });
// 17-21: the rain. First drops, light, full, on the roof, on the pane, the last drops
const HS1 = C.house17, RE = C.rainEnd21, RLIGHT = [["gh-rain", 0], ["gh-rain", 1], ["gh-rain", 2]], RFULL = [["rain-leaves", 0]], PANE = [["rain-window", 0], ["window-rain", 0], ["rain-window", 1]];
[0.25, 0.75, 1.08, 1.45, 1.62, 1.95].forEach((s, i) => S(17, s) < HS1 && drop(S(17, s), -27 + i, i, HP(600)));
bed(RLIGHT, S(17, 0.9), S(18, 0.02), -37, { pre: HP(300), fi: Math.max(0.3, HS1 - S(17, 0.9)), fo: 0.05 });
bed(PANE, S(18), S(19), -43, { pre: LP(3200), fi: 0.05, fo: 0.05 }); bed([["rain-attic", 0]], S(18), S(19), -46, { pre: HP(200) + LP(2500), fi: 0.05, fo: 0.05 });
bed(RFULL, S(19), F(19, "B", 0.05), -33, { pre: HP(200), fi: 0.05, fo: 0.08 }); bed(RLIGHT, S(19), S(20), -35, { pre: HP(300), fi: 0.05, fo: 0.05 }); bed(RFULL, F(19, "B"), S(20), -39, { pre: HP(400) + LP(5000), fi: 0.08, fo: 0.05 });
bed(PANE, S(20), RE + 0.25, -36, { pre: HP(200) + LP(5200), fi: 0.05, fo: Math.max(0.5, RE + 0.25 - S(21, -0.5)) }); bed([["rain-attic", 0]], S(20), S(21, 0.3), -42, { pre: HP(150) + LP(2200), fi: 0.05, fo: 0.8 });
// the embers behind the door grow
bed([["coals", 0], ["fire-crackle", 1]], C.door21, E(21), -32, { pre: HP(300), fi: 1.6, fo: 0.02, env: `0.15+0.85*min(1,T/${(E(21) - C.door21 - 0.4).toFixed(2)})` });
// 22-24: morning, far too friendly; 23 far fewer; dead after "needed"
bed([["vl-m-morning", 0], ["vl-m-morning", 2]], S(22), S(23), -31, { fi: 0.02, fo: 0.25 }); bed([["s2-larks", 0]], S(22, 0.1), S(23), -31, { fi: 0.02, fo: 0.3 }); one("cuckoo-sad", S(22, 1.0), -21, 1.6, { fo: 0.4 });
bed([["iz-birds", 0], ["iz-birds", 1]], S(23), S(24), -44, { pre: LP(5000), fi: 0.3, fo: 0.5 }); bed([["wind-leaves", 0]], S(23), C.need24, -49, { pre: HP(300), fi: 0.4, fo: 0.02 });
bed([["wind-grass", 0]], S(24), C.need24, -49, { pre: HP(300), fi: 0.2, fo: 0.02 });

// ==== 1: he kneels, relieved; something bends down to his neck
ticks(0.1, S(3) - 0.1, 0.66, 0.5, -19, -13); tick(C.emberFall, -10, 0); tick(C.emberLand, -9, 4); one("iz-flamehiss", C.emberLand + 0.03, -22, 0.7, { pre: HP(1500), fo: 0.4 });
cloth(0.42, -19, 3); cloth(C.hand1, -17, 1); one("low-breath", 0.75, -21, 2.0, { on: true, pre: HP(150), fo: 0.6 }); one("sigh-man", C.breath1 + 0.2, -24, 1.0, { take: 1, pre: HP(200), fo: 0.4 });
one("ax-hook", 0.3, -27, 0.5, { take: 3 }); one("re-skin-crackle", C.hand1 + 0.2, -20, 0.8, { take: 1, pre: rate(0.7) });
// ==== 2: the heel first
itStep(HEEL2, -5, { swell: 0.95 }); mud(C.sole2, -13, 1); one("sizzle", C.sole2 + 0.04, -18, 0.8, { pre: HP(1500), fo: 0.5 }); cloth(C.sole2, -20, 5);
rev("steps-mud", 0, 3.16, 0.4, C.lift2 + 0.12, -11, rate(0.72)); rev("splat", 0, 0.01, 0.42, C.mudin2, -13, rate(0.8)); one("flesh-squelch", C.lift2, -16, 0.4, { pre: rate(0.7) }); rev("sizzle", 0, 0.02, 0.5, C.print2, -16, HP(900));
// ==== 3: an arm out of the tree
one("kr-basket-creak", S(3, 0.25), -21, 0.7, { take: 2 }); one("lt-root-creak", C.arm3 + 0.55, -14, C.armEnd3 - C.arm3, { fo: 0.4 }); [0, 0.4, 0.8, 1.15].forEach((d, i) => cloth(C.arm3 + 0.35 + d, -16 - i, i));
one("bone-crack", C.arm3 + 0.75, -22, 0.4, { take: 1, pre: rate(0.7) }); one("bone-crack", C.armEnd3, -20, 0.5, { take: 0, pre: rate(0.75) }); tick(C.eyes3, -13); tick(C.eyes3 + 0.09, -17);
one("wl-gun", C.take3 + 0.05, -15, 0.35); one("hand-pat", C.take3, -17, 0.3, { take: 1 }); one("leather-rub", C.take3 + 0.3, -26, 0.7, { pre: HP(300) }); leaf(C.claw3 + 0.1, -23);
// ==== 4: hand on his heart; then the mouth in the leaves
one("hand-pat", C.heart4, -18, 0.3, { take: 0, pre: rate(0.85) }); one("iz-cloth", C.heart4 - 0.1, -26, 0.5, { take: 3 });
const M4 = F(4, "B"); cloth(M4 + 0.02, -15, 3); cloth(C.open4, -13, 4); one("re-skin-crackle", C.open4 - 0.1, -17, 0.5, { take: 0, pre: rate(0.7) }); cloth(A("L05") + 0.5, -23, 5); cloth(V("L05") + 0.22, -17, 2); cloth(V("L05") + 0.46, -20, 6); tick(C.open4 + 0.05, -14); tick(V("L05") + 0.12, -15); tick(E(4) - 0.08, -17);
// ==== 5: one shot, one dinner
bang(B5, 0, -3.5); one("wings", C.fall5 + 0.05, -17, 0.6, { take: 1, pre: rate(1.1) }); one("sack-thump", C.thump5, -9, 0.5, { take: 1, pre: rate(1.25) }); leaf(C.thump5 + 0.02, -15, 1, 1); one("iz-cloth", C.thump5 + 0.35, -29, 0.5, { take: 2 });
cut("laugh-men-loud", 2, 0.02, C.laugh5, -17, Math.min(0.62, E(5) - C.laugh5 + 0.08), HP(150), 0.2, 0.03);
// ==== 6: home
mud(S(6, 0.1), -20); mud(S(6, 0.55), -21); one("door-heavy", C.door6, -23, 0.6, { take: 2, pre: rate(1.2), on: true }); C.nina6.forEach((t, i) => bare(t, -15 + (i % 2), i)); one("hens", C.hens6 + 0.1, -16, 0.9, { take: 1 }); one("wings", C.hens6 + 0.15, -21, 0.5, { take: 0, pre: rate(1.3) });
one("giggle-child", C.jump6 + 0.1, -18, 0.6, { take: 0 }); one("bb-cloth", C.catch6, -13, 0.5, { take: 1 }); one("hand-pat", C.catch6 + 0.03, -19, 0.3, { take: 2, pre: rate(0.8) }); mud(C.catch6 + 0.12, -18); one("kr-basket-creak", C.catch6 + 0.1, -26, 0.5, { take: 1 });
const M6 = F(6, "B"); cloth(M6 + 0.08, -15, 3); cloth(C.open6 + 0.25, -18, 4); tick(C.open6, -14); tick(C.open6 + 0.12, -16); cloth(V("L08") + 0.25, -18, 0); one("re-skin-crackle", V("L08") + 0.15, -20, 0.5, { take: 0, pre: rate(0.7) }); tick(V("L08") + 0.2, -14); tick(E(6) - 0.06, -16);
// ==== 7: bang. bang bang. bang bang bang
const GDB = [-5, -6, -5.5, -5, -4.5, -3.5]; B7.forEach((t, i) => bang(t, i + 1, GDB[i]));
C.thumps7.forEach((t, i) => { one(i % 2 ? "body-fall" : "sack-thump", t, -13 + i * 0.6, 0.4, { take: i % 4, pre: rate(i % 2 ? 1.1 : 1.2) }); leaf(t + 0.03, -19); }); [B7[0], B7[2]].forEach((t, i) => one("wing-flap", t + 0.2, -25, 0.12, { take: i }));
B7.forEach((t, i) => i !== 5 && one("seatbelt-click", t + 0.14, -26, 0.2, { take: i })); one("snore", C.idle7 + 0.15, -31, 0.5, { take: 0, pre: rate(1.3) }); one("nails-table", C.idle7 + 0.3, -31, 0.35, { pre: HP(1200) });
// ==== 8: he loads, she waits
C.him8.forEach((t, i) => mud(t, -16, i)); one("wl-gun", C.open8, -14, 0.3); one("seatbelt-click", C.open8 + 0.38, -15, 0.2, { take: 1 }); one("coin-wood", C.open8 + 0.55, -24, 0.25, { take: 2 }); one("seatbelt-click", (C.open8 + C.shut8) / 2 + 0.3, -16, 0.2, { take: 3 }); one("bb-torch", C.shut8, -10, 0.4, { take: 1 }); one("dr-keyhole-click", C.shut8 + 0.02, -13, 0.4, { take: 1 });
C.nina8.forEach((t, i) => bare(t, -17, i + 2)); one("thump-wood", C.fence8, -13, 0.3, { pre: rate(1.25) }); one("bus-wood", C.fence8 + 0.05, -20, 0.3, { take: 1, pre: rate(1.3) + HP(200) }); one("wooden-gate", C.fence8 + 0.2, -26, 0.7, { take: 1 });
one("iz-flamehiss", C.smoke8 + 0.5, -26, 1.2, { pre: HP(1200), fo: 0.7 }); [0.28, 0.62, 0.92].forEach((s, i) => C.smoke8 + s < E(8) && tick(C.smoke8 + s, -18 + i * 1.5)); cloth(C.smile8 + 0.5, -19, 3);
// ==== 9: the forest goes quiet
C.him9.forEach((t, i) => { if (t < FM) { mud(t, -17 - i, i + 1); leaf(t + 0.05, -26); one("ax-hook", t + 0.18, -25 - i, 0.5, { take: [1, 3, 2, 3][i % 4] }); } });
rev("sizzle", 0, 0.02, 0.8, C.foot9, -24, HP(600) + LP(5000)); one("mortar-thud", C.foot9, -19, 0.4, { take: 1, pre: rate(0.7) + LP(500), fo: 0.2 }); tick(C.foot9 + 0.2, -22);
one("gasp", C.whistle9 + 0.42, -21, 0.5, { take: 2, pre: rate(0.82) }); one("ax-hook", C.stop9 + 0.35, -22, 0.6, { take: 0 });
// ==== 10: straight to it
[0.12, 0.72].forEach((s) => mud(S(10, s), -20)); C.run10.forEach((t, i) => { run(t, -13 + (i % 2), i); if (i % 3 === 1) leaf(t + 0.05, -21); if (i % 4 === 2) one("ax-hook", t, -24, 0.3, { take: 3 }); });
cut("breath-panic", 1, 1.93, C.run10[0] + 0.05, -17, 0.95, rate(0.84) + HP(180), 0.15); cut("breath-panic", 1, 2.9, C.run10[0] + 1.05, -16, 1.0, rate(0.84) + HP(180), 0.15); cut("breath-panic", 1, 3.75, C.it10word + 0.1, -13, Math.max(0.2, E(10) - C.it10word - 0.12), rate(0.84) + HP(180), 0.1);
ticks(C.it10 - 0.9, E(10), 0.34, 0.24, -20, -11); itStep(C.it10, -12, { swell: 0.8, k: 1 }); one("mortar-thud", C.heel10, -12, 0.4, { take: 2, pre: rate(0.72) + LP(700) }); rev("sizzle", 0, 0.02, 0.4, C.heel10, -15, HP(700)); cloth(C.heel10 + 0.35, -15, 1); one("bs-coals", C.heel10 + 0.3, -19, 0.6, { take: 1, pre: HP(200), fo: 0.3 });
// ==== 11: silence. It ticks, and the ticks come closer together
mud(C.stop11 + 0.02, -15); mud(C.kneel11, -17); one("leather-rub", C.kneel11 + 0.1, -26, 0.5, { pre: HP(300) }); one("ax-hook", C.kneel11 + 0.2, -25, 0.5, { take: 1 });
cut("breath-panic", 1, 5.45, S(11, 0.5), -24, 0.7, rate(0.84) + HP(180), 0.3); one("sigh-man", C.breath11 + 0.1, -19, 0.9, { take: 2, pre: HP(180), fo: 0.4 });
ticks(S(11, 0.55), C.fire11, 0.62, 0.5, -21, -19); ticks(C.fire11, E(11, -0.04), 0.42, 0.075, -18, -8); rev("sizzle", 0, 0.02, 0.9, C.hand11, -15, HP(700)); one("mortar-thud", C.hand11, -14, 0.4, { take: 3, pre: rate(0.75) + LP(600) }); cloth(C.hand11 + 0.3, -14, 4); one("re-gasp", C.wide11, -20, 0.25, { take: 3, pre: rate(0.72) });
// ==== 12: he turns round
one("vl-cloth-throw", C.turn12 + 0.12, -14, 0.35, { take: 1 }); rev("cg-iron-hiss", 0, 0.03, 0.42, C.b12, -9, HP(500)); one("golem-attic-thud", C.land12, -7, 0.5, { pre: rate(0.7) }); one("fire-whoosh", C.b12 + 0.1, -9, 1.2, { fo: 0.4 }); one("kr-roar", C.c12 + 0.05, -9, 1.1, { take: 0, pre: rate(0.8), on: true, fo: 0.3 }); one("undead-voice", C.jaw12, -11, 0.8, { pre: rate(0.6), fo: 0.3 }); one("bone-break", C.jaw12 - 0.02, -13, 0.5, { pre: rate(0.7) }); one("scream-man", C.c12 + 0.4, -20, 0.5, { take: 2, fo: 0.2 }); ticks(C.c12 + 0.45, E(12), 0.12, 0.07, -13, -11);
// ==== 13: he falls, the lantern rolls away, the gun
one("body-fall", C.fall13, -9, 0.6, { take: 2, pre: rate(0.9) }); mud(C.fall13 + 0.03, -11, 1); one("bs-clang", C.land13, -14, 0.5, { take: 1 }); one("metal-clank", C.land13 + 0.02, -20, 0.35); one("s2-roll", C.roll13 + 0.6, -20, 1.2, { pre: rate(0.7) }); [0, 0.27, 0.56].forEach((d, i) => one("ax-hook", C.roll13 + d, -20 - i * 3, 0.3, { take: [3, 1, 2][i] }));
C.its13.forEach((t, i) => itStep(t, -11 + 2 * i, { swell: 0.6, k: i })); one("bb-torch", B13 - 0.36, -12, 0.3, { take: 2 }); cut("breath-panic", 0, 2.5, S(13, 1.0), -21, 0.9, rate(0.82) + HP(180), 0.2); ticks(S(13, 0.9), B13 - 0.05, 0.22, 0.09, -20, -13);
bang(B13, 7, 8);
// ==== 14: his breath, her voice; one tiny flame
one("sigh-man", S(14, 0.42), -23, 0.55, { take: 0, pre: HP(180), fo: 0.25 }); one("iz-flame", S(14, 0.25), -30, 0.6, { take: 3, pre: HP(300) }); one("re-gasp", C.wide14 + 0.08, -25, 0.3, { take: 5, pre: rate(0.72) }); one("iz-flame", C.wide14 + 0.5, -32, 0.5, { take: 2, pre: HP(300) }); one("breath-scared", V("L15", 0.35), -21, 0.85, { take: 0, pre: rate(0.82) + HP(180), on: true, fo: 0.3 });
// ==== 15: he looks for her
C.crawl15.forEach((t, i) => { mud(t, -15 - (i % 2), i); one("ax-hook", t + 0.12, -25, 0.3, { take: 3 }); leaf(t + 0.2, -26); });
[[0.05, 3.85], [0.95, 1.95], [1.95, 2.9], [2.95, 5.4]].forEach(([s, ss], i) => S(15, s) < F(15, "B") - 0.4 && S(15, s) + 0.75 > 0 && cut("breath-panic", 1, ss, S(15, s) + (i ? 0.45 : 0.75), -23, 0.75, rate(0.84) + HP(180), 0.2));
const P15 = C.print15; rev("sizzle", 0, 0.02, 0.5, P15, -16, HP(800)); bed([["coals", 0]], P15, S(17), -44, { pre: HP(1200), fi: 0.1, fo: 0.1 }); one("cg-iron-ting", C.bullet15, -13, 1.4, { take: 0, fo: 0.9 }); tick(C.bullet15 + 0.004, -11, 5); one("re-gasp", C.handstop15, -22, 0.4, { take: 0, pre: rate(0.72) });
// ==== 16: the toes
ticks(P15 + 0.55, C.eyes16, 0.6, 0.5, -19, -17); ticks(C.eyes16, S(17) - 0.05, 0.44, 0.3, -17, -13); one("breath-scared", S(16, 0.05), -23, 0.6, { take: 0, pre: rate(0.82) + HP(180), on: true }); one("re-gasp", C.lift16 + 0.3, -20, 0.5, { take: 2, pre: rate(0.72) });
// ==== 17: his own house
C.run17.forEach((t, i) => run(t, -11, i)); mud(C.run17.at(-1) + 0.02, -13); leaf(S(17, 0.05), -14, 1, 4); leaf(S(17, 0.2), -17, 1, 5); cut("breath-panic", 1, 1.93, S(17, 0.1), -17, 0.8, rate(0.84) + HP(180), 0.2);
C.hiss17.forEach((t, i) => { one("sizzle", t, -14 - (i % 3) * 1.5, 0.8, { pre: rate([1, 1.15, 0.9, 1.25, 1.05, 0.95][i % 6]) + HP(900), fo: 0.5 }); }); [0.45, 0.72, 0.95, 1.2].forEach((d, i) => HS1 + d < E(17) - 0.1 && one("cg-iron-hiss", HS1 + d, -20 - i, 0.7, { take: i, pre: HP(1500), fo: 0.4 }));
one("breath-scared", HS1 + 0.55, -22, 0.8, { take: 0, pre: rate(0.82) + HP(180), on: true });
// ==== 18: she's there
const BL = C.blanket18; one("cloth-flap", BL + 0.12, -9, 0.7, { fo: 0.3 }); one("vl-cloth-throw", BL + 0.05, -10, 0.4, { take: 2 }); one("dr-mattress-creak", C.sits18, -24, 0.9, { take: 1 }); one("s2-happy", BL + 0.62, -26, 0.5, { take: 1 });
one("mp-rustle", C.hug18, -15, 0.8, { take: 0 }); one("bb-cloth", C.hug18 - 0.05, -14, 0.8, { take: 1 }); one("sigh-man", C.hug18 + 0.3, -21, 0.7, { take: 1, pre: HP(180), fo: 0.3 }); cut("giggle-child", 0, 0.0, C.laugh18, -14, 0.55, "", 0.2); one("dr-mattress-creak", C.hug18 + 0.15, -25, 0.6, { take: 2 });
// ==== 19: the gun flies. It never lands
const TH = C.throw19, LV = C.leaves19; one("vl-cloth-throw", TH - 0.05, -13, 0.4, { take: 3 }); one("groan-man", TH - 0.02, -21, 0.35, { pre: rate(1.1) }); mud(TH - 0.25, -14);
for (let i = 0, t = TH + 0.08, g = 0.135; t < LV - 0.02; i++, t += g, g *= 1.06) one("tk-bolo-swing", t, -12 - i * 2.2, 0.26, { pre: rate(0.78 - i * 0.02) + LP(Math.max(1600, 6500 - i * 900)) });   // it turns, further and further off
leaf(LV - 0.02, -15, 1.1, 4); leaf(LV + 0.09, -19, 1, 5); one("branch-snap", LV + 0.03, -26, 0.3, { take: 1 }); cloth(LV + 0.42, -23, 6);     // the leaves close, the last sound of it goes in backwards
C.hiss19.forEach((t, i) => { one("sizzle", t, -17 - i * 1.5, 0.9, { pre: rate([0.95, 1.1, 0.88, 1.2][i % 4]) + HP(900), fo: 0.6 }); }); one("lt-mud-fill", F(19, "B", 1.2), -21, 1.7, { fo: 0.6 });
// ==== 20: rain, one drip like a clock, his voice
for (let t = S(20, 0.35), i = 0; t < RE + 0.02; t += 0.86, i++) drop(t, -17 - (t > S(21) ? 2 : 0), i % 4, HP(300));
for (let i = 0, t = S(20, 0.25); t < E(20) - 0.6; i++, t += 2.35) one("iz-sleepbreath", t + 0.2, -27, 1.9, { pre: rate(0.9) + LP(2500), on: true, fo: 0.5 }); one("iz-flame", C.candle20 + 0.15, -24, 0.7, { take: 2, pre: HP(200) }); one("floorboards", A("L22") - 0.45, -24, 0.5, { take: 1, pre: LP(1600) });
// ==== 21: two small feet
one("dry-rustle", S(21, 0.1), -27, 0.5, { take: 1 }); cut("iz-barestep", 0, 0.08, C.feet21 - 0.08, -10, 0.3, rate(1.25), 0.12); cut("iz-barestep", 1, 0.0, C.feet21 + 0.13, -12, 0.3, rate(1.3), 0.12); one("floorboards", C.feet21 + 0.16, -12, 0.9, { take: 1, fo: 0.4 });
[0.35, 0.95, 1.8].forEach((d, i) => RE + d < F(21, "B") + 0.6 && drop(RE + d, -20 - i * 3, i + 4, HP(300)));
one("bs-latch", C.door21, -13, 0.4, { take: 2 }); one("vl-door-creak", C.door21 + 0.25, -19, 1.7, { take: 0, on: true, fo: 0.5 }); C.out21.forEach((t, i) => { cut("iz-barestep", i, i ? 0.0 : 0.08, t - 0.06, -16, 0.28, rate(1.25), 0.1); one("s2-floor", t + 0.03, -24, 0.5, { take: i }); });
rev("sizzle", 0, 0.02, 1.0, C.arm21, -21, HP(800)); cloth(C.arm21 + 0.35, -20, 3); tick(C.hand21, -9, 4);                                    // on the hands: one ember tick
// ==== 22: an empty bed
one("dry-rustle", C.start22, -17, 0.7, { take: 2 }); one("gasp", C.start22 + 0.1, -19, 0.6, { take: 2, pre: rate(0.8) }); one("vl-door-creak", C.door22 - 0.35, -24, 0.9, { take: 1, on: true, fo: 0.4 }); one("breath-scared", C.door22 + 0.12, -24, 0.4, { take: 0, pre: rate(0.82) + HP(180), on: true });
// ==== 23: two trails
C.him23.forEach((t) => { mud(t, -17, 2); cut("iz-barestep", 1, 0, t - 0.05, -21, 0.25, rate(0.85), 0.1); }); if (C.him23.length < 2) mud(C.him23[0] - 0.45, -20, 3);
bed([["coals", 0]], C.long23, S(24), -45, { pre: HP(1200), fi: 0.5, fo: 0.3 }); ticks(C.long23, S(24) - 0.2, 0.66, 0.66, -19, -16);
// ==== 24: she calls
ticks(S(24, 0.3), C.need24, 0.66, 0.66, -21, -21); leaf(C.leaves24 + 0.1, -31, 1, 5); leaf(C.leaves24 + 0.3, -33, 1, 3); mud(C.foot24, -9, 3); one("splat", C.foot24, -11, 0.5, { pre: rate(0.85) }); one("flesh-squelch", C.foot24 + 0.05, -16, 0.4, { pre: rate(0.75) });

// ---- mix: voices, shots (their own bus), everything else. Where a line is less than 6 dB over the rest (1-4 kHz), all but the
// voices and the shots steps back further under it: measured, corrected, rendered again (works for any new take by itself)
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`;
const bus = (ix, o) => ix.map((i) => `[a${i}]`).join("") + `amix=inputs=${ix.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`;
// real nothing: 9 between the last frog and the whistle, 13 after the shot, 24 after "needed"
const SIL = [["9", FM + 0.05, C.whistle9 - 0.004], ["13", B13 + 0.58, S(14, 0.12)], ["24", C.need24 + 0.06, C.papa24 - 0.02]].filter(([, a, b]) => b > a);
const range = (a, b) => Array.from({ length: b - a }, (_, i) => a + i), BACK = {}, SHOTMID = {};   // SHOTMID: a shot under a word keeps its thump and its crack, only its 1-4 kHz gives way
const render = () => {
  const under = (o) => Object.entries(o).map(([id, d]) => `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(LINE[id].at - 0.14).toFixed(2)})/0.12,0,1),clip((${(V(id) + 0.2).toFixed(2)}-t)/0.2,0,1)))`), extra = under(BACK), mid = under(SHOTMID);
  const gate = `volume='${SIL.map(([, a, b]) => `(1-between(t,${a.toFixed(3)},${b.toFixed(3)}))`).concat(extra).join("*")}':eval=frame`, end = `highpass=f=45,atrim=0:${DUR.toFixed(3)},afade=t=out:st=${(DUR - 0.012).toFixed(3)}:d=0.012`;
  ff("-threads", "2", ...ins, "-filter_complex_threads", "2", "-filter_complex", f.join(";") + ";" + bus(range(0, NV), ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" + bus(range(NV, k).filter((i) => !BANGS.includes(i)), "[r0]") + ";" + bus(BANGS, "[g0]") +
    `;[r0][sc]sidechaincompress=threshold=0.06:ratio=1.5:attack=20:release=240:makeup=1,asetnsamples=64,${gate}[r1];[g0]acrossover=split=1000 4000:order=4th[gl][gm][gh];[gm]asetnsamples=64,volume='${mid.join("*") || "1"}':eval=frame[gm2];[gl][gm2][gh]amix=inputs=3:normalize=0[g1];[r1][g1]amix=inputs=2:normalize=0,asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,${end}[out];[ro]${end}[rest]`,
    "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", pre, "-map", "[rest]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", rest);
};
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"];
const over = () => { const xp = pcm(pre, bp), xr = pcm(rest, bp); return ORDER.map((id) => { const l = LINE[id], e = (x) => { let s = 0, n = 0; for (const [a, b] of TJ.lines[id].voiced ?? [[l.at, l.end]]) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return Math.sqrt(s / Math.max(1, n)); }, p = e(xp), r = e(xr); return [id, dB(Math.sqrt(Math.max(1e-12, p * p - r * r)) / r)]; }); };
let OV = null;
const SHOTS = [B5, ...B7, B13], shotIn = (id) => SHOTS.some((t) => t > LINE[id].at - 0.05 && t < V(id));
for (let pass = 0; pass < 6; pass++) {
  render(); OV = over(); const bad = OV.filter(([id, v]) => v < 6.3 && Math.max(BACK[id] ?? 0, SHOTMID[id] ?? 0) < 15.9); if (!bad.length || pass === 5) break;
  for (const [id, v] of bad) { const d = Math.max(1.5, 7.5 - v); if (shotIn(id)) { SHOTMID[id] = Math.min(16, (SHOTMID[id] ?? 0) + d + 1); BACK[id] = Math.min(6, (BACK[id] ?? 0) + d / 2); } else BACK[id] = Math.min(16, (BACK[id] ?? 0) + d); }
}
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
const master = (from, to, g) => ff("-i", from, "-af", `volume=${g.toFixed(2)}dB,aresample=176400,alimiter=limit=0.78:attack=2:release=60:level=false,aresample=44100`, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", to);
const full = DRAFT ? `${TMP}/standin-master.wav` : mixPath; let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 5; p++) { master(pre, full, gain); m = loud(full); if (Math.abs(m.I + 14) < 0.15) break; gain += -14 - m.I; }
if (DRAFT) master(rest, mixPath, gain); else rmSync(`${dirname(mixPath)}/mix-1x-DRAFT-no-voices.wav`, { force: true });
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} (${NV} voices, ${k - NV - 1} effects, 1 score) | ${DRAFT ? "with stand-in voices: " : ""}${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
if (DRAFT) console.log(`DRAFT: no take yet for ${MISSING.join(" ")}. The written file has music + effects only.`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| loops: none (no aloop)");
if (process.env.TABLE) console.log(rows.sort((a, b) => parseFloat(a[1]) - parseFloat(b[1])).map((r) => r.join("\t")).join("\n"));

// ---- checks
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.round(t0 * sr); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.round(t0 * sr); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const fm = pcm(full), out = OV.map(([id, v]) => { const vo = TJ.lines[id].voiced ?? [[LINE[id].at, LINE[id].end]]; return [id, v.toFixed(1), rms(fm, vo[0][0], vo.at(-1)[1]).toFixed(1)]; });
console.log("line: voice over the rest, dB (1-4 kHz) / level in the master:", out.map((o) => `${o[0]} ${o[1]}/${o[2]}`).join("  "));
console.log("under 6 dB:", out.filter((o) => +o[1] < 6).map((o) => o[0]).join(" ") || "none", "| stepped back further (dB):", Object.entries(BACK).map(([i, d]) => `${i} ${d.toFixed(1)}`).join(" ") || "none", "| the shots' 1-4 kHz under a word (dB):", Object.entries(SHOTMID).map(([i, d]) => `${i} ${d.toFixed(1)}`).join(" ") || "none");
const st = (a, b) => { let best = -99, at = 0; for (let t = a; t + 0.4 <= Math.max(b, a + 0.41); t += 0.05) { const v = rms(fm, t, t + 0.4); if (v > best) { best = v; at = t; } } return best; };
console.log("per shot: loudest 400 ms / rms / peak:", TJ.shots.map((s) => `${s.shot}:${st(s.t0, s.t1).toFixed(0)}/${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
const secs = []; for (let t = 0; t + 0.4 <= DUR; t += 0.1) secs.push([rms(fm, t, t + 0.4), t]); secs.sort((a, b) => b[0] - a[0]); const top = []; for (const s of secs) if (top.every((q) => Math.abs(q[1] - s[1]) > 0.7)) { top.push(s); if (top.length > 5) break; }
console.log("the loudest moments (400 ms):", top.map((s) => `${s[1].toFixed(1)}s ${s[0].toFixed(1)}dB`).join("  "));
// onsets measured in the finished master (all but the voices): the steepest rise (2 ms steps) near each moment
const hi = pcm(DRAFT ? mixPath : rest, ["-af", "highpass=f=120"], 44100), H2 = 44;
const onsetAt = (t, win = 0.045) => { const e = []; const a = Math.round((t - win) * 44100); for (let i = 0; i * H2 < 2 * win * 44100; i++) { let s = 1e-12; for (let q = 0; q < H2 * 2; q++) { const v = hi[a + i * H2 + q] ?? 0; s += v * v; } e.push(10 * Math.log10(s / (H2 * 2))); } const mx = Math.max(...e); let best = 0, bi = 0; for (let i = 3; i < e.length; i++) { const d = e[i] - Math.max(e[i - 2], e[i - 3], mx - 26); if (d > best) { best = d; bi = i; } } return [Math.round((bi * H2 / 44100 - win) * 1000), Math.round(best)]; };
const CHK = [["bang", B5], ...B7.map((t) => ["bang", t]), ["bang13", B13], ["whistle", C.whistle9], ["12B", C.b12], ["12C", C.c12], ["heel2", HEEL2], ["thump5", C.thump5], ["fall13", C.fall13], ["it10", C.it10], ["fence8", C.fence8], ["bullet15", C.bullet15], ["feet21", C.feet21], ["hand21", C.hand21], ["foot24", C.foot24]];
const match = (t, file) => { const g = pcm(file, ["-af", "highpass=f=120"], 44100).subarray(0, 1323); let best = -1, bi = 0; for (let d = -2646; d <= 2646; d += 4) { let a = 0, e = 1e-9; const o = Math.round(t * 44100) + d; for (let i = 0; i < 1323; i += 2) { const v = hi[o + i] ?? 0; a += v * g[i]; e += v * v; } const c = a / Math.sqrt(e); if (c > best) { best = c; bi = d; } } return Math.round((bi + 44) / 44.1); };
const on = CHK.map(([n, t]) => { const o = onsetAt(t), g = SHOTS.indexOf(t); return [n, t, g >= 0 ? match(t, `${TMP}/gun${g}.wav`) : n === "heel2" || n === "it10" ? match(t, HEEL[n === "it10" ? 1 : 0]) : o[0], o[1]]; });
console.log("onset error ms (rise in dB):", on.map((o) => `${o[0]}@${o[1]}:${o[2]}ms(${o[3]})`).join(" "));
console.log("over 15 ms:", on.filter((o) => Math.abs(o[2]) > 15).map((o) => `${o[0]}@${o[1]}`).join(" ") || "none");
console.log("real silences:", SIL.map(([n, a, b]) => `${n}: ${a.toFixed(2)}-${b.toFixed(2)} (${(b - a).toFixed(2)} s) ${rms(DRAFT ? pcm(mixPath) : fm, a + 0.02, b - 0.02).toFixed(0)} dB`).join(" | "), "| last 0.1 s:", rms(fm, DUR - 0.1, DUR).toFixed(0));
const quiet = []; for (let t = 0; t + 0.25 <= DUR; t += 0.25) { const v = rms(fm, t, t + 0.25); if (v < -48) quiet.push(`${t.toFixed(2)}:${v.toFixed(0)}`); }
console.log("quarter seconds under -48 dBFS:", quiet.join(" ") || "none");
