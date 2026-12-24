// Sound mix for "Until one o'clock" (Lady Midday): voices + score (sound/score.py) + THE FIDDLE (his talking) + real effects -> mix at the board's 1x clock, stereo.
//   python3 storyboards/series/legend/lady-midday/sound/score.py && node storyboards/series/legend/lady-midday/lady-mix.mjs [out.wav]     (voices in out/legend-lady-midday/vo; both again when timing.json moves)
// Nothing here is a typed board time: shots, framings, words, voEnd, voiced intervals and events come from timing.json, the score's own moments from sound/score.json.
// Buses: VOICES | EX (bells, the jaw, his laugh, the lark: never ducked, never gated) | the rest (score + fiddle + effects; steps back under every line, and has real holes: HOLES).
// Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness, all measured. Files come through shelf() (real recordings first; where the shelf has none the nearest is named in sound/CUES.md).
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8")), M = SC.moments, EV = TJ.events;
const [mixPath = "/mnt/project-files/videos/folklore-legend/lady-midday/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/a1/mix", VO = "out/legend-lady-midday/vo"; mkdirSync(TMP, { recursive: true });
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => { const f = SH[n].framings?.find((f) => f[0] === k); if (!f) throw new Error(`shot ${n}: no framing ${k}`); return f[1] + s; };
const W = (id, word, s = 0) => { const w = TJ.lines[id].words.find((v) => v[0].toLowerCase().startsWith(word.toLowerCase())); if (!w) throw new Error(`${id}: no word ${word}`); return w[1] + s; };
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
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: Math.max(TJ.lines[id].voEnd, at + 0.1) }; }
const ins = [], f = [], bus = [], rows = []; let BUS = "vo";
// pan = [left, right] gain of a mono source; st = the file is stereo already
const add = (file, t0, chain, { pan = [1, 1], st = false } = {}) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); const k = ins.length / 2 - 1; bus.push(BUS);
  f.push(`[${k}:a]aformat=channel_layouts=${st ? "stereo" : "mono"},aresample=44100,${chain}${lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : ""},adelay=${Math.round(Math.max(0, t0) * 44100)}S:all=1${st ? "" : `,pan=stereo|c0=${pan[0]}*c0|c1=${pan[1]}*c0`}[a${k}]`);
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`, HP = "highpass=f=250,", LP = (h) => `lowpass=f=${h},`;
const FARROOM = "lowpass=f=2400,aecho=0.8:0.7:47|83|131:0.35|0.25|0.18,";

// ---- voices: N close and clean, the boy near, HER voice warm, slow, close, a little to the right of the boy's ear (full, no whisper, no echo, no effect), the farmer a few metres away outdoors
const OUTDOOR = "lowpass=f=5200,aecho=0.9:0.5:61:0.10,";
const VOX = { N: [1.2, "", [1, 1]], J: [1.4, "", [1, 1]], W: [2.0, "", [0.74, 1]], F: [-1.5, OUTDOOR, [1, 0.9]] };
const VOL = { L05: 2, L07: 2, L08: 2, L12: 3 };      // lines that sit over the bell, the feet and the cart: a little more voice
for (const id of ORDER) {
  const p = `${VO}/${id}.wav`, [db, ex, pan] = VOX[LINE[id].spk];
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-19.5 + db + (VOL[id] ?? 0) - m.mean).toFixed(2)}dB,alimiter=limit=0.9:level=false`, { pan });
}

// ---- the score + THE FIDDLE, already on the board clock; they step back under every line
BUS = "re";
const speech = ORDER.flatMap((id) => TJ.lines[id].voiced.map(([a, b]) => [a, b])).reduce((o, [a, b]) => { const l = o.at(-1); if (l && a - l[1] < 0.45) l[1] = Math.max(l[1], b); else o.push([a, b]); return o; }, []);
const under = (dip, off = 0) => `(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${speech.map(([a, b]) => `min(clip((t+${off}-${(a - 0.14).toFixed(2)})/0.12,0,1),clip((${(b + 0.22).toFixed(2)}-t-${off})/0.2,0,1))`).join("+")}))`;
// the fiddle IS his talking: it steps back only a little under the boy, and not at all in the gaps
const SCORE_DB = Number(process.env.SCORE_DB ?? -5), FIDDLE_DB = Number(process.env.FIDDLE_DB ?? -0.5);
if (process.env.ONLY !== "fx") {
  add(D + "sound/score.ogg", 0, `volume='${(lin(SCORE_DB) / SC.scale.score).toFixed(4)}*${under(6)}':eval=frame`, { st: true });
  add(D + "sound/fiddle.ogg", 0, `volume='${(lin(FIDDLE_DB) / SC.scale.fiddle).toFixed(4)}*${under(2.5)}':eval=frame`, { st: true });
}

BUS = "re";
// ---- one sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped); on = its start at t
const LIFT = (db) => db + (db < -12 ? 4 : db < -8 ? 2 : 0);      // the small sounds came out too far under the voices (clown pass): all of them up, the big ones stay
const src = (id, take) => shelf(id, take);
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, fi = 0, stop = 0, on = false, ss = 0, pan = [1, 1] } = {}) => {
  const s = src(id, take), file = s.file, skip = s.skip + ss, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1;
  const t0 = on || ss ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${skip},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},${fi ? `afade=t=in:d=${fi},` : ""}afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(LIFT(db) - m.peak).toFixed(2)}dB`, { pan });
  rows.push([id, t.toFixed(2), `${db}`]);
};
const bed = (sr, a, b, db, { pre = "", fi = 0.3, fo = 0.3, gusts = null, pan = [1, 1] } = {}) => {
  const X = Math.min(0.6, (b - a) / 3), chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = sr[(bedK + i) % sr.length], s = src(id, take), L = s.sec, want = Math.min(b - t, L - 0.2), ss = +Math.max(0, Math.min(L - want - 0.1, ((bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want)))).toFixed(3);
    chunks.push([s.file, ss, t, want]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    const env = gusts ? `,volume='(1+${gusts.map(([c, w, g]) => `${g}*exp(-pow((t+${t0.toFixed(3)}-${c.toFixed(3)})/${w},2))`).join("+")})':eval=frame` : "";
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB${env},alimiter=limit=${Math.max(0.0625, lin(db + 19)).toFixed(4)}:attack=1:release=30:level=false`, { pan });
  });
  bedK++; rows.push(["bed " + sr[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};
let bedK = 0;
// one slice of a file (from `ss`, `len` long), its start at t
const cut = (id, take, ss, t, db, len, pre = "", fo = 0.08, fi = 0.004) => {
  const file = src(id, take).file, m = level(file, pre, ss, len);
  add(file, t, `atrim=start=${ss},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(LIFT(db) - m.peak).toFixed(2)}dB`);
  rows.push([id, t.toFixed(2), `${db}`]);
};
const EX = (fn) => { const b = BUS; BUS = "ex"; fn(); BUS = b; };
// small helpers of this film
const CLOTH = [["iz-cloth", 0], ["s2-sheet", 0], ["bb-cloth", 1], ["vl-cloth-throw", 1], ["iz-cloth", 1], ["dr-cloth-rasp", 0]];
const cloth = (t, db, k = 0, len = 0.5) => { const [id, take] = CLOTH[k % CLOTH.length]; one(id, t, db, len, { take, on: true, fi: 0.02, pre: "highpass=f=180," }); };
// THE BLADE: one signature, thin steel sliding on cloth, always the same family, loud and near, onset on the event
const BL = "highpass=f=1000,lowpass=f=9500,equalizer=f=3400:t=q:w=1:g=3,", BLADES = [["knife-draw", 0], ["knife-draw", 1], ["metal-scrape", 0], ["metal-scrape", 1], ["metal-scrape", 2]];
let bk = 0;
const blade = (t, db, len = 0.5, { long = false, ss = 0, use = null } = {}) => {
  const [id, take] = long ? ["knife-sharpen", 1] : use ?? BLADES[bk++ % BLADES.length], lead = id === "knife-draw" && take === 1 ? 0.02 : 0;      // lead: this take starts slowly
  t -= lead; one(id, t, db, len, { take, on: true, pre: BL, fi: 0.004, fo: Math.min(0.25, len / 2), ss });
  one("s2-sheet", t + 0.01, db - 15, Math.min(len, 0.5), { take: bk % 6, on: true, pre: "highpass=f=400," });      // the linen under it
};
const crumbs = (id, db = -33) => TJ.lines[id].words.forEach((w, i) => { if (i % 2 === 0) cut(i % 4 ? "iz-grainfall" : "iz-dust", i % 2, 0.02 * i, w[1] + 0.01, db - (i % 3), 0.11, "highpass=f=1200,", 0.05); });   // clay crumbs whenever she speaks
const breath = (id, take, t, db, len, pre = "") => one(id, t, db, len, { take, on: true, pre: "highpass=f=200," + pre, fi: 0.03 });
const BELL = (t, stop = 0, duck = 0) => EX(() => one("kr-church-bell", t, -8, 5.04, { take: 3, fo: 0.3, stop, pre: duck ? `volume='${under(duck, t - 0.04)}':eval=frame,` : "" }));      // THE bell: the same file, the same level, the full tail, everywhere

// ==== 1-2: blade, breath, the throat
breath("breath-panic", 0, 0.25, -26, 1.9); one("iz-cloth", 0.05, -26, 0.6, { take: 1, on: true, pre: HP });
blade(EV.blade1, -7, 0.45); one("gulp", EV.blade1 + 0.32, -20, 0.4, { take: 0, on: true });
blade(EV.blade2, -7, 0.55); one("swallow", EV.blade2 + 0.4, -20, 0.5, { on: true }); breath("gasp", 1, VE("L02", -0.02), -20, 0.4);
// ==== 3: wind rushes upwards, nothing alive in the field; 4: straw on straw
one("wind-whistle", S(3), -17, 2.0, { take: 1, on: true, pre: "highpass=f=350,", fi: 1.2, fo: 0.5 }); one("wind-gust", S(3), -13, 2.2, { on: true, fi: 1.3, fo: 0.8 });
const HATS = M.hats;
HATS.forEach((t, i) => { cut("broom-sweep", 0, 0.1 + 0.3 * i, t - 0.05, -21 - (i % 2), 0.4, HP, 0.2, 0.05); one("s2-string", t, -30, 0.3, { take: i % 6, on: true, pre: "highpass=f=1500," }); });
bed([["dry-rustle", 1], ["dry-rustle", 2]], S(4, 0.1), F(4, "B", 0.2), -41, { pre: "highpass=f=700,", fi: 0.3, fo: 0.4 });
one("jg-wire", F(4, "B", 0.3), -29, 1.4, { take: 0, on: true, pre: HP, fi: 0.3, fo: 0.4, ss: 0.6 });                                   // the loop turns on its string
// ==== 5: ONE bell stroke; the world: larks, crickets, far voices, wheat (until ev.cricketsStop, all at once, never again)
BELL(EV.bell5, 0, 8);      // the same stroke; under her line L05 only it steps back (she stays 6 dB over)
const WORLD = [EV.bell5 + 0.5, EV.cricketsStop];
bed([["s2-larks", 0], ["s2-larks", 1]], ...WORLD, -37, { pre: "highpass=f=1200,", fi: 1.2, fo: 0.012 });
bed([["crickets", 0], ["crickets", 1]], ...WORLD, -36, { pre: "highpass=f=1500,", fi: 1.0, fo: 0.012 });
bed([["village-rush", 0]], ...WORLD, -46, { pre: "highpass=f=250," + FARROOM, fi: 1.5, fo: 0.012 });
// 5 B: the shirt pulled straight, two small tugs; the old shirt on the earth; the white thing trembles
one("iz-cloth", F(5, "B", 0.25), -20, 0.4, { take: 2, on: true, pre: HP }); one("iz-cloth", F(5, "B", 0.62), -18, 0.4, { take: 3, on: true, pre: HP }); cloth(F(5, "B", 1.0), -27, 3, 0.4);
// 6: stroked with both hands; the straw hat comes down at .9 s
one("iz-cloth", S(6, 0.1), -21, 1.0, { take: 0, on: true, pre: HP, fi: 0.1, fo: 0.3 }); cut("broom-sweep", 0, 0.9, S(6, 0.88), -23, 0.3, HP, 0.15);
// 7 A: they run, dust, basket, far strokes of twelve; 7 B: the cart
one("run-dirt", S(7), -17, 2.0, { on: true, pre: "lowpass=f=4500,", fi: 0.1, fo: 0.3 }); one("kr-basket-creak", S(7, 0.3), -23, 0.9, { take: 0, on: true, pre: HP }); one("village-rush", S(7, 0.1), -28, 2.4, { on: true, pre: "highpass=f=250," + FARROOM, fi: 0.3, fo: 0.4 });
{ const st = [...EV.bell7]; while (st.length < 7) st.push(st.at(-1) + 0.6); st.forEach((t, i) => EX(() => one("chapel-bell", t, -23 - (i > 1 ? 0.8 * (i - 1) : 0), 1.4, { take: i % 8, pre: FARROOM, fo: 0.4 }))); }
one("horse-walk", F(7, "B"), -20, E(8) - F(7, "B") - 0.2, { on: true, pre: "highpass=f=120,", fi: 0.5, fo: 0.9 }); one("horse-snort", F(7, "B", 0.9), -26, 0.8, { take: 0, pre: FARROOM }); one("keys-jingle", F(7, "B", 0.3), -31, 2.4, { take: 2, on: true, pre: "highpass=f=1500," + LP(6000), fi: 0.3, fo: 0.5 });
// 8: the gust through the wheat
one("wind-gust", M.gust8 - 0.4, -14, 1.8, { on: true, fi: 0.5, fo: 0.8 });
// ==== 9 A: two rips of flax, his humming hangs; B: the long shadow, the gust at the hem, THE HOOF
cut("iz-hairrip", 0, 0, S(9, 0.35), -24, 0.5, HP, 0.2); cut("iz-hairrip", 0, 0, S(9, 1.05), -22, 0.5, HP, 0.2); one("sand-throw", S(9, 0.5), -33, 0.5, { take: 1, on: true });
one("s2-skirt", EV.shadow9[0] - 0.08, -29, 0.6, { take: 2, on: true, pre: HP }); one("wind-gust", EV.hoof9 - 0.45, -21, 1.0, { on: true, fi: 0.3, fo: 0.4 });
one("hooves-gallop", EV.hoof9, -6, 0.5, { take: 0, pre: rate(0.72) + "lowpass=f=2500," }); one("golem-step", EV.hoof9 + 0.015, -8, 0.5, { take: 0, pre: "lowpass=f=1800," }); one("bone-clack-earth", EV.hoof9 + 0.02, -17, 0.3, { take: 0 });
// ==== 10: she bows down, nothing but cloth and straw; clay crumbs when she speaks; his neck meets the blade
one("iz-robe", W("L09", "Tell", -0.15), -21, 2.0, { take: 0, on: true, pre: rate(0.8) + HP, fi: 0.3, fo: 0.8 }); one("vl-cloth-throw", W("L09", "Tell", -0.05), -19, 0.5, { take: 3, pre: rate(0.55) + "highpass=f=120,", on: true });
bed([["dry-rustle", 0], ["dry-rustle", 1]], W("L09", "Tell", -0.2), W("L09", "Only"), -38, { pre: "highpass=f=600,", fi: 0.3, fo: 0.5 });
blade(F(10, "B", 0.35), -18, 0.5);
// ==== 11: the grip, THE ROOTS (big), the blade comes round like an arm
cloth(W("L10", "sow", -0.05), -26, 4, 0.4);
one("tk-thatch-tear", EV.uproot11, -8, 1.0, { take: 0, fo: 0.35 }); one("iz-hairrip", EV.uproot11 + 0.01, -10, 0.6, { take: 0 }); one("sand-throw", EV.uproot11 + 0.14, -16, 0.9, { take: 2, on: true, fo: 0.4 }); one("bone-clack-earth", EV.uproot11 + 0.35, -26, 0.3, { take: 4 });
blade(F(11, "B", 0.1), -16, 1.1, { long: true, ss: 0.3 });
// ==== 12: a stone into black water, bubbles; the blade over the first stitch
one("water-plop", EV.stone12, -9, 0.6, { take: 0 }); one("splash-small", EV.stone12 + 0.03, -17, 0.8, { take: 0, on: true }); one("bubbles", EV.stone12 + 0.2, -22, 1.7, { take: 0, on: true, pre: "highpass=f=250,", fi: 0.1, fo: 0.8 });
one("bubbles", EV.stone12 + 1.6, -30, 1.4, { take: 1, on: true, ss: 1.2, pre: "highpass=f=300,", fi: 0.2, fo: 0.7 });
blade(EV.blade12, -12, 0.5, { use: ["knife-draw", 0] }); one("s2-string", EV.blade12 + 0.15, -26, 0.4, { take: 1, on: true, pre: "highpass=f=1200," }); one("swallow", EV.blade12 + 0.5, -20, 0.5, { on: true });
// ==== 13: the stalks break, the fibres through iron nails
[0, 0.07, 0.19].forEach((s, i) => one(i == 1 ? "branch-snap" : "stick-snap", W("L13", "break", 0.03 + s), -13 + i, 0.4, { take: i == 2 ? 1 : 0, pre: i == 1 ? rate(0.8) : "" }));
const NAILS = [[W("L13", "break"), W("L13", "And")], [W("L13", "through"), VE("L13", 0.3)]];
NAILS.forEach(([a, b], i) => { one("dr-hair-hiss", a + 0.04, -19, b - a - 0.04, { take: i ? 3 : 0, on: true, pre: "highpass=f=500,", fi: 0.1, fo: 0.2 }); one("bs-nails-wood", a + 0.05, -26, b - a - 0.05, { take: i ? 1 : 0, on: true, pre: "highpass=f=900,", fi: 0.1, fo: 0.2 }); });
// ==== 14: the hat is lifted from his head by the crown; the knot pulled tight
one("dry-rustle", W("L14", "then", 0.4), -21, 0.9, { take: 2, on: true, pre: "highpass=f=500,", fi: 0.1, fo: 0.3 }); cut("broom-sweep", 0, 1.0, W("L14", "then", 0.5), -22, 0.7, HP, 0.3);
one("s2-string", EV.knot14, -7, 0.4, { take: 1 }); one("jg-wire", EV.knot14 - 0.1, -21, 0.5, { take: 1, on: true, pre: "highpass=f=500,", fo: 0.3 }); cloth(EV.knot14 + 0.05, -24, 2, 0.4);
// ==== 15: nothing from ev.silence15; only her jaw (dry clay), on its own bus
EX(() => { one("iz-stonecrack", EV.chin15, -17, 0.9, { take: 0, on: true, pre: "highpass=f=250,", fo: 0.3 }); one("iz-jawclick", EV.gape15[0], -17, 0.6, { take: 0, on: true });
  one("iz-stonecrack", EV.gape15[0] + 0.3, -25, 0.8, { take: 0, on: true, pre: rate(0.8) + HP, ss: 0.3, fo: 0.3 }); one("golem-crumble", EV.gape15[0] + 0.55, -33, 0.5, { take: 0, on: true, pre: HP, fo: 0.2 }); });
// ==== 16: fists in the linen, THIS shirt, the finger strokes the stitches, the blade sinks
one("iz-cloth", S(16, 0.05), -14, 0.5, { take: 1, on: true, pre: HP }); one("vl-cloth-throw", W("L16", "This", 0.02), -16, 0.4, { take: 5, on: true }); one("dr-cloth-rasp", W("L16", "This", 0.1), -22, 0.6, { take: 1, on: true });
one("iz-jawclick", W("L16", "shirt", 0.12), -27, 0.4, { take: 0, on: true }); one("s2-sheet", VE("L16", 0.05), -21, 0.9, { take: 5, on: true, pre: "highpass=f=300,", fi: 0.1, fo: 0.4 }); blade(VE("L16", 0.15), -14, 0.7);
// ==== 17: a gleam of steel (no synth ting), the farmer in the blade
one("knife-draw", F(17, "B", -0.3), -9, 0.5, { take: 1, on: true, pre: "highpass=f=2500,equalizer=f=5200:t=q:w=1:g=3,", fi: 0.01, fo: 0.3 });
// ==== 18-19: the blade closes while he is silent; the thread
blade(VE("L20", 0.2), -17, 0.6);
one("knife-sharpen", S(19, 0.3), -29, EV.snap19 - S(19, 0.3) - 0.25, { take: 1, on: true, pre: BL + "volume=0.6,", fi: 0.8, fo: 0.4 });
one("ks-cloth-rip", EV.snap19, -3, 0.3, { take: 1, on: true, pre: "highpass=f=1500,", fo: 0.1 }); one("cloth-tear", EV.snap19 + 0.01, -6, 0.2, { take: 2, on: true, pre: "highpass=f=2500,", fo: 0.08 });
// ==== 20: far away a creak, the rope in the tower tightens, old beams; the eyes fly open
one("rope-cut", EV.rope20, -15, 1.1, { take: 0, on: true, pre: "highpass=f=300," + LP(5000), fi: 0.05, fo: 0.5 }); one("hut-groan", EV.rope20 + 0.1, -22, 1.3, { take: 1, on: true, pre: LP(2500), fo: 0.5 }); cut("iz-dust", 0, 0, EV.rope20 + 0.25, -27, 0.8, HP, 0.3);
breath("s2-scared", 1, EV.eyes20 - 0.05, -22, 0.5);
// ==== 21: THE bell, the same stroke as in 5
BELL(EV.bell21, S(23));
// ==== 22: knees in earth, earth thrown; 23: earth trickles out of his hands, his laugh runs out, then silence
one("sack-thump", S(22, 0.2), -13, 0.5, { take: 0, pre: LP(1800) }); one("bus-dig", S(22, 0.25), -23, 0.8, { take: 0, on: true, pre: HP, fo: 0.3 }); one("sand-throw", S(22, 0.6), -14, 1.0, { take: 0, on: true, fo: 0.4 });
EX(() => { one("sand-hiss", S(23, 0.05), -24, 0.7, { take: 0, on: true, pre: HP, fi: 0.05, fo: 0.3 }); one("giggle-child", S(23, 0.0), -17, EV.laughEnd23 - S(23), { take: 0, on: true, pre: "highpass=f=150,", fo: 0.3 }); one("s2-happy", S(23, 0.3), -23, EV.laughEnd23 - S(23, 0.3), { take: 2, on: true, fo: 0.2 }); });
// ==== 24: the last echo of the stroke, very far
EX(() => one("kr-church-bell", S(24, 0.05), -30, 3.4, { take: 3, on: true, ss: 1.6, pre: LP(2800), fi: 0.4, fo: 1.6 }));
// ==== 25: her face comes down, the blade is back round his neck, cloth and clay beside his ear; she shakes her head, twice
one("iz-robe", S(25, 0.0), -23, 0.9, { take: 0, on: true, pre: HP, fi: 0.1, fo: 0.4 }); blade(S(25, 0.25), -12, 0.6); cloth(S(25, 0.5), -27, 4, 0.5);
[0, 0.8].forEach((s, i) => { cloth(EV.shake25 + 0.1 + s, -26, 2 + i, 0.5); cut("iz-grainfall", i, 0, EV.shake25 + 0.12 + s, -32, 0.15, "highpass=f=1200,", 0.06); });
["L09", "L12", "L17", "L19", "L24", "L26"].forEach((id) => crumbs(id));
// ==== 26: small bare steps in the wheat, water slopping in a jug
{ let t = S(26, 0.15), i = 0; while (t < S(27) - 0.2) { one(i % 2 ? "iz-barestep" : "steps-dry-grass", t, -29 + Math.min(4, i * 0.5), 0.4, { take: i % 3, on: true, pre: i % 2 ? LP(3500) : "", ss: i % 2 ? 0 : 0.25 * (i % 6) }); one("splash-small", t + 0.1, -33, 0.3, { take: 1, on: true, pre: "highpass=f=500," }); t += 0.43; i++; } }
one("drip-bowl", S(26, 0.2), -36, S(27) - S(26, 0.2), { take: 0, on: true, pre: "highpass=f=700,", fi: 0.3, fo: 0.3 });
// ==== 27: the blade moves, the second stitch snaps
blade(EV.snap27 - 0.3, -13, 0.4); one("ks-cloth-rip", EV.snap27, -9, 0.25, { take: 0, on: true, pre: "highpass=f=1500,", fo: 0.08 });
// ==== 28: one drop on metal, one breath
one("vl-drip", EV.tear28 + 0.7, -13, 0.6, { take: 1, pre: "highpass=f=500," }); one("breath-slow", VE("L28", 0.09), -25, 0.8, { take: 1, on: true, pre: "highpass=f=200,", fi: 0.05, fo: 0.3 });
// ==== 29: the blade slips off, the hat out of the loop, on the earth; straw bending until it cracks in one line that gets denser; 30: one lark
blade(EV.blade29, -12, 0.55); one("s2-string", EV.loop29, -21, 0.4, { take: 2, on: true, pre: "highpass=f=600," }); cloth(EV.loop29 + 0.05, -26, 1, 0.5);
one("sack-thump", EV.hat29, -15, 0.4, { take: 1, pre: LP(1500) }); one("sack-thump", EV.hat29 + 0.17, -26, 0.3, { take: 2, pre: LP(1500) }); one("iz-dust", EV.hat29 + 0.05, -27, 0.7, { take: 0, on: true, pre: HP, fo: 0.3 });
{ const a = EV.turn29[0], b = EV.turn29[1], KIND = [["kr-basket-creak", 0], ["branch-crack", 0], ["rope-cut", 0], ["wood-crack", 0], ["kr-basket-creak", 1], ["tk-thatch-tear", 1], ["branch-crack", 1], ["rope-cut", 0]];
  let t = a + 0.1, dt = 0.5, i = 0; while (t < b - 0.12) { const [id, take] = KIND[i % KIND.length], u = (t - a) / (b - a);
    one(id, t, -27 + 17 * u * u, 0.3 + 0.2 * (1 - u), { take, on: true, pre: HP, ss: id === "rope-cut" ? 0.4 + 0.5 * i : 0, fo: 0.08 }); t += dt; dt = Math.max(0.09, dt * 0.8); i++; }
  one("branch-crack", b - 0.1, -6, 0.5, { take: 1, on: true, fo: 0.15, stop: S(30) }); one("wood-crack", b - 0.08, -9, 0.5, { take: 0, on: true, fo: 0.15, stop: S(30) }); }
EX(() => one("s2-larks", S(30), -19, DUR - S(30), { take: 1, on: true, ss: 0.4, pre: "highpass=f=1000,", fi: 0.02, fo: 0.012 }));
// the world's wind: dry wheat wind with her, following the picture; none where the wind stops (15, 20 B-21, 23, 25) and none in 9 B-10
const WIND = (a, b, db, g = [], fo = 0.4) => bed([["wind-grass", 0], ["dr-wind", 0], ["wind-grass", 0]], a, b, db, { pre: "highpass=f=180,", fi: 0.8, fo, gusts: g });
WIND(S(3), S(4, 0.5), -37, [[S(3, 1.4), 0.9, 1.2]]); WIND(S(5), EV.cricketsStop, -44, [[M.gust8, 0.7, 1.5], [EV.cricketsStop - 0.5, 1, 0.4]]);
WIND(S(11), S(15, -0.05), -42, [[EV.uproot11, 0.9, 0.7]]); WIND(E(15) + 0.05, EV.snap19 + 0.05, -41, [[S(16, 1.2), 1.0, 0.6], [S(17, 1.0), 1.0, 0.5]]);
WIND(S(26), S(28), -44, [[S(26, 1.2), 1.2, 0.7]]); WIND(S(29), S(30), -43, [[EV.turn29[1] - 0.3, 0.7, 1.2]], 0.015);

// ---- the holes: everything that is not a voice, the score's own stems or an EX sound is gone
const HOLES = [
  [EV.silence15, E(15)],                                                          // 15: real silence
  [EV.snap19 + 0.1, EV.rope20 - 0.05],                                            // 19: the thread, then nothing
  [S(23), S(24)]].filter(([a, b]) => b - a > 0.02);                               // 23: the orchestra cut dead; his laugh alone, then silence (EX bus)

// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`, exb = `${TMP}/ex.wav`;
const mixbus = (b, o) => { const a = bus.map((v, i) => (v === b ? `[a${i}]` : "")).filter(Boolean); return a.join("") + `amix=inputs=${a.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`; };
// EXTRA = the fix pass: under these lines the measurement found the rest too close; it steps back further [line, dB]
const EXTRA = (JSON.parse(process.env.EXTRA ?? "null") ?? [["L05", 4], ["L07", 3], ["L08", 3], ["L12", 4]]).map(([id, d]) => { const l = LINE[id]; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; });
const GATE = `volume='${[...HOLES.map(([a, b]) => `(1-min(clip((t-${a.toFixed(3)})/0.012,0,1),clip((${b.toFixed(3)}-t)/0.012,0,1)))`), ...EXTRA, "1"].join("*")}':eval=frame`;
const graph = f.join(";") + ";" + mixbus("vo", ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" + mixbus("ex", ",asplit=2[x][xo]") + ";" + mixbus("re", "[r0]") +
  `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=200:makeup=1,asetnsamples=64,${GATE},asplit=2[r][ro];[v][x][r]amix=inputs=3:normalize=0,highpass=f=40,atrim=0:${DUR.toFixed(3)}[out];[ro]highpass=f=40,atrim=0:${DUR.toFixed(3)}[rest];[xo]atrim=0:${DUR.toFixed(3)}[exo]`;
const O = ["-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le"];
ff(...ins, "-filter_complex", graph, "-map", "[out]", ...O, pre, "-map", "[rest]", ...O, rest, "-map", "[exo]", ...O, exb);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 6; p++) { ff("-i", pre, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.79:attack=2:release=60:level=false,aresample=44100`, "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath); m = loud(mixPath); if (Math.abs(m.I + 14) < 0.2) break; gain += -14 - m.I; }
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| loops: none (no aloop)");

// ---- checks
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 29 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1, sr = SR) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.max(0, Math.round(t0 * sr)); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xm = pcm(pre, bp), xr0 = pcm(rest, bp), xe0 = pcm(exb, bp), xr = xr0.map((v, i) => v + xe0[i]), fm = pcm(mixPath), out = [];   // the rest = score + fiddle + effects + EX (bells, jaw, laugh, lark)
for (const id of ORDER) { const voiced = TJ.lines[id].voiced; const e = (x) => { let s = 0, n = 0; for (const [a, b] of voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); }; out.push([id, (e(xm) - e(xr)).toFixed(1), e(fm).toFixed(1)]); }
console.log("line: dB over music+sounds (1-4 kHz) / level:", out.map((o) => `${o[0]} ${o[1]}/${o[2]}`).join("  "));
console.log("under 6 dB:", out.filter((o) => +o[1] < 6).map((o) => o[0]).join(" ") || "none");
console.log("per shot: rms/peak:", TJ.shots.map((s) => `${s.shot}:${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
const rf = pcm(rest); console.log("rest only (no voice, no EX), per shot rms/peak:", TJ.shots.map((s) => `${s.shot}:${(rms(rf, s.t0, s.t1) + gain).toFixed(0)}/${(pk(rf, s.t0, s.t1) + gain).toFixed(0)}`).join("  "));
console.log("holes (rest only, dB):", HOLES.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)}:${(rms(rf, a + 0.015, b - 0.015) + gain).toFixed(0)}`).join("  "));
// the fiddle against his word gaps: the fiddle's own stem, 44.1 kHz, envelope every 2 ms
{ const st = pcm(D + "sound/fiddle.ogg", [], 44100), step = 88, DT = 88 / 44100, env = []; for (let i = 0; i + step <= st.length; i += step) { let v = 0; for (let j = i; j < i + step; j++) v = Math.max(v, Math.abs(st[j])); env.push(v); }
  const top = Math.max(...env), TH = top * 0.003, bad = [], tab = [];
  const lastAbove = (a, b) => { for (let i = Math.min(env.length - 1, Math.round(b / DT)); i >= Math.round(a / DT); i--) if (env[i] > TH) return i * DT; return null; };
  const firstAbove = (a, b) => { for (let i = Math.round(a / DT); i < Math.min(env.length, Math.round(b / DT)); i++) if (env[i] > TH) return i * DT; return null; };
  for (const [name, a, b] of SC.fiddle) { const last = lastAbove(a, b + 0.12), first = firstAbove(a - 0.05, b), over = last == null ? null : Math.round((last - b) * 1000), lead = first == null ? null : Math.round((first - a) * 1000); tab.push(`${name}: on ${lead} ms, off ${over} ms`); if (over == null || over > 40 || over < -150) bad.push(name); }
  // and no fiddle where he is silent: every stretch outside the spans (with 45 ms of room) must be silent
  const spans = SC.fiddle.map(([, a, b]) => [a - 0.01, b + 0.045]).sort((p, q) => p[0] - q[0]); let leak = 0; for (let i = 0; i < env.length; i++) { const t = i * DT; if (env[i] > TH && !spans.some(([a, b]) => t >= a && t <= b)) leak++; }
  console.log("fiddle vs his voiced intervals (onset ms after the start, offset ms after the end; <= 40 wanted):", tab.join(" | ")); console.log("fiddle stops over 40 ms:", bad.join(" ") || "none", "| fiddle sound outside his voiced intervals (ms):", Math.round(leak * DT * 1000)); }
// blade and bell onsets in the finished mix (above 1.2 kHz / 150 Hz): first sample over 30 % of its own peak
{ const nv = (hp) => { const a = pcm(rest, ["-af", `highpass=f=${hp}`], 44100), b = pcm(exb, ["-af", `highpass=f=${hp}`], 44100); return a.map((v, i) => v + b[i]); }, hi = nv(1200), lo = nv(150), res = [];   // on the effects alone (no voice over them)
  const on = (a, t, w = 0.1, fr = 0.3) => { const top = lin(pk(a, t, t + w, 44100)), before = lin(pk(a, t - 0.05, t - 0.004, 44100)), th = Math.max(fr * top, Math.min(0.8 * top, 1.4 * before)); let i = Math.round((t - 0.03) * 44100); while (i < (t + w) * 44100 && Math.abs(a[i]) < th) i++; return Math.round((i / 44100 - t) * 1000); };
  const T = { blade1: EV.blade1, blade2: EV.blade2, blade12: EV.blade12, blade29: EV.blade29, snap19: EV.snap19, snap27: EV.snap27, hoof9: EV.hoof9 };
  for (const [n, t] of Object.entries(T)) res.push(`${n}@${t}: ${on(hi, t, 0.1, n.startsWith("blade") ? 0.05 : 0.3)} ms`);
  for (const [n, t] of [["bell5", EV.bell5], ["bell21", EV.bell21], ["hit10", EV.hit10]]) res.push(`${n}@${t}: ${on(lo, t, 0.15)} ms`);
  console.log("onsets after the event, effects bus (first rise: 5 % of the first 0.1 s for blades, 30 % for hits; <= 20 wanted):", res.join("  ")); }
{ const a = pcm(mixPath, [], 44100), z = (t0, t1) => `${t0.toFixed(2)}-${t1.toFixed(2)}:${rms(a, t0, t1, 44100).toFixed(0)}`; const xf = pcm(exb), ef = (t0, t1) => (rms(xf, t0, t1) + gain).toFixed(0);
  console.log("silences (mix rms dBFS): 15 after silence15", z(EV.silence15 + 0.0, E(15) - 0.0), "| 23 after laugh", z(EV.laughEnd23 + 0.1, S(24)), "| 9 B before hit10 (first 0.5 s after crickets)", z(EV.cricketsStop + 0.05, EV.cricketsStop + 0.55), "| EX bus in 15:", ef(EV.silence15 + 0.0, E(15)), "| bell5 tail / bell21 tail (EX rms 0.5 s after):", ef(EV.bell5 + 1, EV.bell5 + 1.5), ef(EV.bell21 + 1, EV.bell21 + 1.5)); }
