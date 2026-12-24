// Sound mix for "He is already home" (vardoger): voices + the score (sound/score.py) + THE THREE SOUNDS (sound/three-*.ogg) + real effects -> mix at the board's 1x clock.
//   python3 storyboards/series/legend/vardoger/sound/make-three.py                  (boots, cough, key: built once)
//   python3 storyboards/series/legend/vardoger/sound/score.py out/instruments        (only when timing.json moved)
//   nice -n 19 node storyboards/series/legend/vardoger/vardoger-mix.mjs [out.wav]    (voices in out/legend-vardoger/vo)
// THE IDEA: boots, cough, key are one recording each (sound/three-*.ogg), used exactly at events.boots / bootsShort / cough / key: warm and near in 5-9
// (a little room), dry in 1-2, 11 and 28-31, where they stand alone. The man at the table and the man walking in 20 make no sound with their feet.
// Cues are typed by shot, word and event times from timing.json. Sfx are set by PEAK (dBFS), beds by MEAN, voices by loudness; all measured.
// Stereo (the two fiddles of 23 are left and right). No loop: a bed is laid from different takes and offsets, crossfaded.
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { shelf } from "../../../../tools/sound/shelf.mjs";
const D = new URL(".", import.meta.url).pathname, ROOT = D + "../../../../";
process.chdir(ROOT);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), EV = TJ.events, TH = JSON.parse(readFileSync(D + "sound/three.json", "utf8"));
const [mixPath = "/mnt/project-files/videos/folklore-legend/vardoger/sound/mix-1x.wav"] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const TMP = "out/legend-vardoger/sound"; mkdirSync(TMP, { recursive: true });
const VO = "out/legend-vardoger/vo";
const DUR = TJ.end, SH = {}; for (const s of TJ.shots) SH[s.shot] = s;
const S = (n, s = 0) => SH[n].t0 + s, E = (n, s = 0) => SH[n].t1 + s;
const F = (n, k, s = 0) => (SH[n].framings?.find((f) => f[0] === k)?.[1] ?? SH[n].t0) + s;
const W = (id, word, s = 0) => { const w = TJ.lines[id].words.find((v) => v[0].toLowerCase().startsWith(word.toLowerCase())); if (!w) throw new Error(`${id}: no word ${word}`); return w[1] + s; };
const SC = JSON.parse(readFileSync(D + "sound/score.json", "utf8"));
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
for (const id of ORDER) { const at = TJ.lines[id].at; LINE[id] = { id, spk: TJ.lines[id].who, at, end: at + dur(`${VO}/${id}.wav`) }; }
const ins = [], f = [], rows = [], kind = []; let KIND = "voice";
// every input comes out stereo: mono files are the same on both sides
const add = (file, t0, chain, st = false) => {
  const lead = Math.max(0, -t0); ins.push("-i", file); kind.push(KIND); const k = ins.length / 2 - 1;
  f.push(`[${k}:a]aformat=channel_layouts=${st ? "stereo" : "mono"},aresample=44100,${chain}${lead ? `,atrim=start=${lead.toFixed(3)},asetpts=PTS-STARTPTS` : ""}${st ? "" : ",pan=stereo|c0=c0|c1=c0"},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`);
};
const rate = (r) => `asetrate=${Math.round(44100 * r)},aresample=44100,`;

// ---- voices: D (inside) dry and near; X (outside, L15 L17) behind the door: lowpass + a little stairwell; L21 X in the room, near; N clean and close. All full.
const BEHIND = "highpass=f=140,lowpass=f=1800,equalizer=f=1000:t=q:w=1:g=3,aecho=0.85:0.7:31|57:0.2|0.12,";
const VOX = { N: [0.8, ""], A: [0.8, ""], M: [1.0, ""], B: [1.4, "equalizer=f=3000:t=q:w=1:g=2,"], D: [1.4, "equalizer=f=160:t=q:w=1:g=2,"], X: [0.8, ""], L15: [1.6, BEHIND], L17: [1.6, BEHIND] };
for (const id of ORDER) {
  const p = `${VO}/${id}.wav`, [db, ex] = VOX[id] ?? VOX[LINE[id].spk] ?? [0, ""];
  const m = level(p, `highpass=f=80,${ex}silenceremove=start_periods=1:start_threshold=-42dB:stop_periods=-1:stop_threshold=-42dB:stop_duration=0.08,`);
  add(p, LINE[id].at, `highpass=f=80,${ex}volume=${(-22.5 + db - m.mean).toFixed(2)}dB,alimiter=limit=0.92:level=false`);
}
const NV = ins.length / 2; KIND = "score";
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a - 0.2 && l.at < b + 0.2).map((l) => `min(clip((t-${(l.at - a - 0.16).toFixed(2)})/0.14,0,1),clip((${(l.end - a + 0.24).toFixed(2)}-t)/0.24,0,1))`);

// ---- the score (already on the board clock, stereo); steps back under every line
{ const sp = speech(0, DUR), g = lin(+2) / SC.scale, dip = 6;
  add("storyboards/series/legend/vardoger/sound/score.ogg", 0, `volume='${g.toFixed(4)}*(1-${(1 - lin(-dip)).toFixed(4)}*min(1,${sp.join("+")}))':eval=frame`, true); }

KIND = "sfx";
// ---- one shelf sound: peak in dBFS, its loudest moment at t (through shelf: quiet lead-in skipped)
const one = (id, t, db, len = 1.5, { take = 0, pre = "", fo = 0.25, stop = 0, on = false } = {}) => {
  const s = shelf(id, take), file = s.file, skip = s.skip, r = pre.match(/asetrate=(\d+)/), sp = r ? r[1] / 44100 : 1;
  const t0 = on ? t : t - (s.hit - skip) / sp; let L = Math.min(len, (s.sec - skip) / sp);
  if (stop) L = Math.min(L, stop - t0); if (L <= 0.02) return;
  const m = level(file, pre, skip, L * sp), fd = Math.min(fo, L);
  add(file, t0, `atrim=start=${skip},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// one slice of a file (from `ss`, `len` long), its start at t
const cut = (id, take, ss, t, db, len, pre = "", fo = 0.08) => {
  const sh = shelf(id, take); if (ss === 0) ss = +sh.skip.toFixed(3);
  const file = sh.file, m = level(file, pre, ss, len);
  add(file, t, `atrim=start=${ss},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=0.004,afade=t=out:st=${Math.max(0, len - fo).toFixed(3)}:d=${fo},volume=${(db - m.peak).toFixed(2)}dB`);
  rows.push([id, t.toFixed(2), `${db}`]);
};
// a bed with no loop: chunks of different takes / offsets, crossfaded; db = mean
let bedK = 0;
const bed = (src, a, b, db, { pre = "", fi = 0.3, fo = 0.3 } = {}) => {
  if (b - a < 0.1) return;
  const X = 0.6, chunks = []; let t = a, i = 0;
  while (t < b - 0.05) {
    const [id, take] = src[(bedK + i) % src.length], s = shelf(id, take), L = s.sec, want = Math.min(b - t, L - 0.2), ss = Math.max(0, Math.min(L - want - 0.1, ((bedK * 1.7 + i * 2.3) % Math.max(0.1, L - want))));
    chunks.push([s.file, +ss.toFixed(3), t, +want.toFixed(3)]); if (t + want >= b - 0.05) break; t += want - X; i++;
  }
  KIND = "bed";
  chunks.forEach(([file, ss, t0, len], k) => {
    const m = level(file, pre, ss, len), i0 = k ? X : fi, o = k < chunks.length - 1 ? X : fo;
    add(file, t0, `atrim=start=${ss.toFixed(3)},asetpts=PTS-STARTPTS,${pre}atrim=0:${len.toFixed(3)},afade=t=in:d=${i0}:curve=qsin,afade=t=out:st=${Math.max(0, len - o).toFixed(3)}:d=${o}:curve=qsin,volume=${(db - m.mean).toFixed(2)}dB`);
  });
  KIND = "sfx"; bedK++; rows.push(["bed " + src[0][0], `${a.toFixed(2)}-${b.toFixed(2)}`, `${db}`]);
};

// ==== THE THREE SOUNDS: always these three files. room: NEAR = warm, a little room (5-9); DRY = dry and low (1-2, 11, 28-31).
const NEAR = "equalizer=f=220:t=q:w=1:g=2,lowpass=f=7500,aecho=0.85:0.5:23|41:0.2|0.11,", DRY = "highpass=f=45,equalizer=f=110:t=q:w=1:g=3,";
const three = (name, t, db, pre, { ss = 0, len = 0, hit } = {}) => {            // t = the instant of the file's onset (hit), or `hit` inside the file when a slice begins at ss
  const file = `storyboards/series/legend/vardoger/sound/three-${name}.ogg`, h = (hit ?? TH[`three-${name}`].hit) - ss, L = len || TH[`three-${name}`].sec - ss;
  const m = level(file, pre, ss, L), fd = Math.min(.12, L);
  add(file, t - h, `atrim=start=${ss},asetpts=PTS-STARTPTS,${pre}atrim=0:${L.toFixed(3)},afade=t=out:st=${(L - fd).toFixed(3)}:d=${fd.toFixed(3)},volume=${(db - m.peak).toFixed(2)}dB`);
  rows.push([`THREE ${name}`, t.toFixed(3), `${db}`]);
};
const ST = TH["three-boots"].steps;                                           // the four steps inside the boots file
const bootsAt = (t, db, pre) => three("boots", t, db, pre);                    // t = the first step
const boots2 = (t, db, pre) => three("boots", t, db, pre, { ss: ST[1] - .05, hit: ST[1], len: .42 });   // the second step only, at t
const boots1 = (t, db, pre) => three("boots", t, db, pre, { len: ST[1] - .03 }); // the first step only

// ==== ROOMS AND WEATHER (no hum: real fire, real wind)
const FIRE = [["fire-crackle", 0], ["fire-crackle", 1], ["coals", 0]], WIND = [["wind-howl", 0], ["wind-chimney", 0], ["wind-howl", 2], ["wind-chimney", 1]], GUST = [["wind-gust", 0], ["wind-whistle", 0], ["wind-whistle", 1]];
const HP = "highpass=f=220,", HW = "highpass=f=120,";
const SIL0 = E(17, 0.3), SIL1 = EV.knocks[0] - 0.02;                           // 18: true silence (the ding's ring is dead by SIL0)
// fire = the stove, wind = the snow outside. warm scenes nearer the fire; stairs and landing the wind near; 29-31 only the three and a far wind.
bed(FIRE, 0, S(4), -41, { pre: HP, fi: 0.02 }); bed(WIND, 0, S(4), -46, { pre: HW, fi: 0.02 });
bed(FIRE, S(4), S(5), -52, { pre: HP, fi: 0.05 });                                // 4: only the candle
bed(FIRE, S(5), S(10), -36, { pre: HP }); bed(WIND, S(5), S(10), -50, { pre: HW });
bed(FIRE, S(10), F(10, "STAIRS"), -42, { pre: HP }); bed(WIND, S(10), F(10, "STAIRS"), -47, { pre: HW });
bed(WIND, F(10, "STAIRS"), F(10, "STAIRS", 1.3), -33, { pre: HW, fi: 0.2, fo: 0.2 });
bed(FIRE, F(10, "STAIRS", 1.3), S(11), -44, { pre: HP }); bed(WIND, F(10, "STAIRS", 1.3), S(11), -47, { pre: HW });
bed(WIND, S(11), F(11, "GAP"), -33, { pre: HW }); bed(WIND, F(11, "GAP"), S(12), -40, { pre: HW }); bed(FIRE, F(11, "GAP"), S(12), -46, { pre: HP });
bed(FIRE, S(12), S(14), -42, { pre: HP }); bed(WIND, S(12), S(14), -47, { pre: HW });
bed(WIND, S(14), S(15), -37, { pre: HW }); bed(FIRE, S(14), S(15), -43, { pre: HP });      // 14: the snow beats on the window
bed(FIRE, S(15), S(17), -40, { pre: HP }); bed(WIND, S(15), S(17), -48, { pre: HW });
bed(FIRE, S(17), EV.ding[1] - 0.02, -45, { pre: HP, fo: 0.02 });                       // 17: nothing but wax and flame
bed(WIND, S(19), S(22), -40, { pre: HW, fi: 0.05 }); bed(FIRE, S(19), S(22), -48, { pre: HP, fi: 0.05 });
bed(WIND, S(22), S(24), -33, { pre: HW }); bed(FIRE, S(22), S(24), -50, { pre: HP });
bed(WIND, S(24), EV.unlock[0] - 0.02, -39, { pre: HW }); bed(FIRE, S(24), EV.unlock[0] - 0.02, -49, { pre: HP, fo: 0.02 });
bed(GUST, EV.doorOpen[2] - 0.05, S(28), -28, { pre: HW, fi: 0.03, fo: 0.4 });          // 27: the snow comes in
bed(FIRE, S(27, 0.6), EV.boots[2][0] - 0.25, -40, { pre: HP, fi: 0.3, fo: 0.15 });
bed(WIND, EV.boots[2][0] - 0.25, S(33), -53, { pre: HW, fi: 0.3, fo: 0.3 });           // 29-32: the wind far off
bed(WIND, S(33), E(34) - 0.02, -49, { pre: HW, fi: 0.3, fo: 0.02 });

// ==== 1-3: boot on wood, the handle, the cough
boots1(EV.step1[0], -4, DRY);
cut("dry-rustle", 0, 0.5, EV.step1[0] + 0.1, -26, 0.5, "highpass=f=400,");
EV.handle.forEach((t, i) => { one("door-knob", t, -3, 0.45, { take: 0 }); one("iron-slam", t, -9, 0.5, { take: i }); one("wood-crack", t + 0.02, -14, 0.5, { take: i, pre: "lowpass=f=1500," }); });
one("s2-sand-burst", EV.handle[0] + 0.05, -26, 0.45, { take: 1 });
three("cough", EV.cough[0], -4, DRY);
one("floorboards", EV.cough[0] + 0.25, -22, 0.7, { take: 0, pre: "lowpass=f=2500," }); one("floorboards", EV.cough[0] + 0.55, -24, 0.7, { take: 1, pre: "lowpass=f=2500," });
cut("iz-cloth", 0, 1.1, S(3, 0.1), -28, 0.5, "highpass=f=300,");
// ==== 5: spoons, bowls, the boots (warm), heads turn
cut("bowl-scrape", 1, 0.6, S(5, 0.15), -22, 0.7); [0.1, 0.62, 1.3, 1.9].forEach((s, i) => cut("spoon-cup", 0, 0.1, S(5, s), -24 + (i % 2) * 2, 0.25, "highpass=f=800,"));
cut("plates-clink", 0, 0.5, S(5, 0.45), -26, 0.5);
bootsAt(EV.boots[0][0], -6, NEAR);
cut("iz-cloth", 3, 0, EV.boots[0][0] + 0.15, -26, 0.32, "highpass=f=300,"); cut("iz-cloth", 3, 0, EV.boots[0][0] + 0.45, -27, 0.32, "highpass=f=300,"); cut("iz-cloth", 3, 0, EV.boots[0][0] + 0.8, -26, 0.32, "highpass=f=300,");
// ==== 6: the three sounds, close and warm; the door
boots1(EV.bootsShort[0], -6, NEAR); boots2(EV.bootsShort[1], -6, NEAR);
three("cough", EV.cough[1], -6, NEAR); three("key", EV.key[0], -5, NEAR);
one("door-heavy", EV.doorOpen[0] - 0.018, -9, 1.8, { take: 2, on: true, fo: 0.5 });
cut("iz-cloth", 0, 0.3, F(6, "DOORWAY", 0.55), -26, 0.5, "highpass=f=300,");
// ==== 7: the cardigan, the door shut
[0.55, 1.1, 1.7].forEach((s, i) => cut("iz-cloth", 3, 0, S(7, s), -27 + (i % 2), 0.32, "highpass=f=300,")); cut("iz-cloth", 0, 1.3, W("L06", "guards", 0.05), -26, 0.5, "highpass=f=300,");
one("door-slam-real", EV.doorShut[0] + 0.013, -10, 0.8, { take: 1, fo: 0.3 }); cut("dr-keyhole-click", 2, 0, EV.doorShut[0] + 0.08, -24, 0.3);
// ==== 8: the nail goes into the wax; his arm shoots out
const nail = (t0, db = -18) => { const t = t0 - 0.03; cut("hand-pat", 0, 0, t, db, 0.3, `${rate(0.6)}lowpass=f=1600,`); cut("dr-keyhole-click", 2, 0, t + 0.01, db - 8, 0.2); };
nail(EV.nailIn[0]); cut("iz-cloth", 2, 0, S(8, 0.9), -22, 0.32, "highpass=f=300,");
// ==== 9: ding (friendly), the key (warm), the door and the snow
const ding = (t, db, big) => {
  one("spoon-cup", t, db, 0.5, { pre: rate(big ? 1.2 : 1.4), fo: 0.2 });
  one("anvil", t, db - (big ? 1.5 : 12), 1.2, { pre: rate(big ? 1.6 : 2.0) + "highpass=f=500,", fo: big ? 0.35 : 0.6 });
  one("singing-bowl", t + 0.01, db - (big ? 11 : 17), big ? 0.9 : 1.6, { take: 0, pre: "highpass=f=700,", fo: big ? 0.4 : 0.8 });
};
ding(EV.ding[0], -8, false);
three("key", EV.key[1], -6, NEAR);
one("door-heavy", EV.doorOpen[1] - 0.033, -10, 1.6, { take: 0, on: true, fo: 0.5 }); one("wind-gust", EV.doorOpen[1] + 0.09, -16, 1.4, { fo: 0.6, on: true }); one("s2-sand-burst", EV.doorOpen[1] + 0.14, -14, 0.5, { take: 2 });
// ==== 10: he is just there; 11: wet prints, the four boots (dry); 12: nail, breath
cut("iz-cloth", 2, 0, S(10, 1.2), -28, 0.32, "highpass=f=300,"); cut("drip-ceiling", 0, 0.2, F(11, "LANDING", 0.3), -30, 0.4); cut("drip-ceiling", 0, 1.6, F(11, "LANDING", 0.75), -31, 0.4);
bootsAt(EV.boots[1][0], -3, DRY);
cut("iz-cloth", 0, 0.3, EV.boots[1][3] + 0.3, -28, 0.5, "highpass=f=300,");
nail(EV.nailIn[1], -17); cut("breath-scared", 0, 0.3, EV.nailIn[1] - 0.45, -27, 0.9);
one("floorboards", W("L11", "empty", 0.1), -19, 0.8, { take: 1, pre: "lowpass=f=2500," });
cut("iz-cloth", 2, 0, S(13, 0.5), -29, 0.32, "highpass=f=300,");
// ==== 14: the cloth lifts
cut("cloth-flap", 0, 2.35, F(14, "CLOTH", 0.05), -16, 0.7, "highpass=f=200,", 0.25); cut("iz-cloth", 0, 0.4, F(14, "SOUP", 0.5), -34, 0.5, "highpass=f=300,");
// ==== 15: the wax ticks (same beat as the score's plucks) and Nils goes up in one arc; 16: the arms close
{ let t = S(15, 0.1), gap = 0.52, i = 0; while (t < E(15) - 0.08) { cut("ax-clock", i % 8, 0, t, -27 + Math.min(6, i), 0.2); t += gap; gap = Math.max(0.09, gap * 0.84); i++; } }
cut("iz-cloth", 0, 0.2, S(15, 0.6), -22, 0.8, "highpass=f=300,", 0.3); cut("iz-cloth", 1, 0.2, S(16, 0.25), -17, 0.9, "highpass=f=250,", 0.3);
cut("cloth-flap", 0, 0.6, S(16, 1.7), -24, 0.6, "highpass=f=250,", 0.25); cut("iz-flame", 0, 0, S(17, 0.6), -34, 0.5);
// ==== 17: the nail falls: DING, very loud, its own long ring, dead before the silence
ding(EV.ding[1], -1.5, true);
// ==== 19: three knocks; 20: the chair, no steps; 21: planks thump, the key swings; 22-23: wind, a hand on wood
EV.knocks.forEach((t, i) => { cut("dr-knock", i, 0, t - 0.003, -4 + (i === 2 ? 0.5 : 0), 0.33, "lowpass=f=3200,equalizer=f=140:t=q:w=1:g=3,", 0.08); });
cut("iz-cloth", 1, 0.2, S(19, 0.2), -27, 0.7, "highpass=f=300,");
cut("chair-drag", 0, 0.29, S(20, 0.1), -13, 1.3, "", 0.4); cut("iz-cloth", 2, 0, S(20, 0.55), -20, 0.32, "highpass=f=250,"); cut("iz-cloth", 0, 0.8, S(20, 1.0), -24, 0.6, "highpass=f=250,");
const plank = S(21, 0.35);
one("thump-wood", plank, -2, 0.3, { take: 0 }); one("wl-slam", plank, -8, 0.7, { take: 1, pre: "lowpass=f=1100," }); one("door-slam-real", plank + 0.01, -14, 0.5, { take: 2, pre: "lowpass=f=700," });
one("ax-hook", plank + 0.08, -14, 0.9, { take: 1, fo: 0.4 }); cut("keys-jingle", 1, 0.2, plank + 0.18, -24, 0.6, "", 0.25);
cut("hand-pat", 1, 0, S(22, 1.0), -22, 0.35, `${rate(0.7)}lowpass=f=1800,`); cut("thump-wood", 1, 0, S(22, 1.0), -22, 0.3, "lowpass=f=900,");
cut("breath-scared", 1, 0, S(23, 0.3), -28, 1.2, "", 0.4);
cut("hand-pat", 2, 0, S(23, 1.2), -14, 0.35, `${rate(0.65)}lowpass=f=1500,`); cut("thump-wood", 0, 0, S(23, 1.2), -17, 0.3, "lowpass=f=700,");
// ==== 24: Mother nods; the key comes off its hook (iron ring); 25: his arm reaches
cut("iz-cloth", 2, 0, F(24, "CORNER", 1.4), -28, 0.32, "highpass=f=300,");
const hook = W("L18", "heard");
one("ax-hook", hook, -9, 1.0, { take: 3, fo: 0.4 }); cut("keys-jingle", 2, 0.3, hook + 0.03, -12, 0.9, "", 0.4);
cut("iz-cloth", 0, 1.2, S(25, 1.6), -26, 0.6, "highpass=f=250,");
// ==== 26: the key turns, the latch; the handle goes down. 27: the door flies open; the hug
cut("lock-turn", 0, 4.18, EV.unlock[0] - 0.15, -4, 1.0, "", 0.3); one("cl-lock", EV.unlock[0] + 0.12, -9, 0.6, { take: 0 });
one("door-knob", F(26, "GUARD", 0.4), -12, 0.45, { take: 0 });
const O3 = EV.doorOpen[2];
one("shutters", O3, -3, 1.1, { take: 0, fo: 0.4 }); one("s2-sand-burst", O3 + 0.02, -9, 0.5, { take: 3 }); one("door-heavy", O3, -12, 0.9, { take: 0, on: true, fo: 0.4 });
cut("cloth-flap", 0, 1.0, O3 + 0.25, -18, 0.8, "highpass=f=250,", 0.3); cut("iz-cloth", 1, 0.3, W("L21", "I'm", 0.1), -15, 1.0, "highpass=f=250,", 0.3);
// ==== 28: Mother pushes the door shut; Nils hugs the leg
one("door-slam-real", EV.doorShut[1] + 0.013, -9, 0.8, { take: 1, fo: 0.3 }); cut("dr-keyhole-click", 0, 0, EV.doorShut[1] + 0.1, -26, 0.3);
cut("iz-cloth", 2, 0, S(28, 0.9), -25, 0.32, "highpass=f=300,"); cut("iz-cloth", 0, 1.8, S(28, 1.4), -27, 0.5, "highpass=f=300,");
// ==== 29-31: the three sounds alone, dry, with silence around them
bootsAt(EV.boots[2][0], -1.5, DRY);
three("cough", EV.cough[2], -2.5, DRY);
three("key", EV.key[2], -1.5, DRY);
// ==== 32: after the line a bow is scraped slowly over a low string, no pitch, growing (real violin scrape, slowed to a bass)
const scrapeAt = LINE.L23.end + 0.15;
[[0, 0.55, -36], [0.75, 0.5, -32], [1.5, 0.46, -29], [2.2, 0.5, -26], [2.9, 0.44, -23], [3.5, 0.42, -20]].forEach(([s, r, db], i) => { if (scrapeAt + s < E(34) - 0.4) one("violin-scrape", scrapeAt + s, db, 1.9, { take: i % 2, on: true, pre: rate(r) + "lowpass=f=1800,", fo: 0.6 }); });
cut("rasp-metal", 0, 0, scrapeAt + 0.1, -37, 1.2, `${rate(0.5)}lowpass=f=1500,`, 0.5);
// ==== 33: small feet; the wood creaks joint by joint; two low hits (the score) when the boots leave the floor and the elbows bend
cut("barefoot-run", 0, 1.7, S(33, 0.0), -16, 0.95, "highpass=f=200,", 0.25); one("iz-woodtick", S(33, 0.9), -27, 0.2, { take: 0 });
const LIFT = SC.lift, ELB = SC.elbow;
one("ax-creak", LIFT - 0.05, -18, 0.8, { take: 0, pre: rate(0.8), fo: 0.3 }); cut("lt-joints", 0, 0, LIFT + 0.12, -17, 0.45, "", 0.2);
[[0.3, 0], [0.55, 1], [0.8, 2], [1.0, 3], [1.35, 4], [1.6, 5]].forEach(([s, k], i) => one("s2-neck", LIFT + s, -22 + (i % 3), 0.5, { take: k }));
one("lt-root-creak", ELB - 0.1, -16, 1.6, { pre: rate(0.9), fo: 0.5 }); cut("lt-joints", 0, 0, ELB + 0.05, -14, 0.5, "", 0.2); one("house-creak", S(33, 1.1), -24, 1.6, { pre: rate(0.7), fo: 0.5 });
one("lt-legs", S(33, 2.0), -20, 1.0, { fo: 0.4 });
// ==== 34: the nail, the sixteen knocks of its back, wood and joints, the jaw, the lock
nail(EV.nailIn[2], -18);
const KN = SC.knocks34;
KN.forEach((t, i) => one("wl-knock", t, -8 + (i % 3) - (i < 3 ? 3 : 0), 0.6, { take: i % 8, pre: rate(0.82 + 0.03 * (i % 4)) + "lowpass=f=3000,", fo: 0.15 }));
one("lt-legs", S(34, 0.3), -13, 3.0, { fo: 1.2 }); one("hut-groan", S(34, 1.9), -16, 2.6, { take: 0, fo: 0.8 }); one("bus-creak", S(34, 2.7), -15, 1.6, { take: 1, fo: 0.6, pre: rate(0.9) });
[[2.9, 1], [3.15, 2], [3.4, 3]].forEach(([s, k]) => one("s2-neck", S(34, s), -17, 0.5, { take: k }));
boots1(S(34, 2.4), -3, DRY); one("thump-wood", S(34, 2.4), -7, 0.35, { take: 0, pre: "lowpass=f=420," });   // the boot plants itself
three("key", EV.lockLast[0], -1, DRY); one("iron-slam", EV.lockLast[0], -5, 0.5, { take: 3, fo: 0.2 }); one("thump-wood", EV.lockLast[0], -6, 0.3, { take: 0, pre: "lowpass=f=500," });

// ---- mix, master
const k = ins.length / 2, pre = `${TMP}/pre.wav`, rest = `${TMP}/rest.wav`;
const bus = (a, b, o) => Array.from({ length: b - a }, (_, i) => `[a${i + a}]`).join("") + `amix=inputs=${b - a}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}${o}`;
// lines the measurement found too close to the rest get their own step back (the fix pass of the first run)
const EXTRA = (JSON.parse(process.env.VD_EXTRA ?? "[]")).map(([id, d]) => { const l = LINE[id]; return `(1-${(1 - lin(-d)).toFixed(4)}*min(clip((t-${(l.at - 0.14).toFixed(2)})/0.12,0,1),clip((${(l.end + 0.2).toFixed(2)}-t)/0.2,0,1)))`; });
const GATE = `volume='(1-between(t,${SIL0.toFixed(3)},${SIL1.toFixed(3)}))${EXTRA.length ? "*" + EXTRA.join("*") : ""}':eval=frame`;
const graph = f.join(";") + ";" + bus(0, NV, ",acompressor=threshold=-18dB:ratio=2.2:attack=5:release=120:makeup=1.2,asplit=2[v][sc]") + ";" + bus(NV, k, "[r0]") +
  `;[r0][sc]sidechaincompress=threshold=0.03:ratio=2:attack=20:release=240:makeup=1,asetnsamples=64,${GATE},asplit=2[r][ro];[v][r]amix=inputs=2:normalize=0,highpass=f=40,atrim=0:${DUR.toFixed(3)},afade=t=out:st=${(DUR - 0.012).toFixed(3)}:d=0.012[out];[ro]highpass=f=40,atrim=0:${DUR.toFixed(3)}[rest]`;
const sfxIdx = kind.map((kk, i) => (kk === "sfx" ? i : -1)).filter((i) => i >= 0);
const evg = sfxIdx.map((i) => f[i]).join(";") + ";" + sfxIdx.map((i) => `[a${i}]`).join("") + `amix=inputs=${sfxIdx.length}:normalize=0:dropout_transition=0,apad=whole_dur=${DUR.toFixed(3)}[evo]`;
ff(...ins, "-filter_complex", evg, "-map", "[evo]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", `${TMP}/sfx.wav`);
ff(...ins, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le", pre, "-map", "[rest]", "-ar", "44100", "-ac", "2", "-c:a", "pcm_f32le", rest);
const loud = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), TP: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]) }; };
let gain = -14 - loud(pre).I, m = null;
for (let p = 0; p < 5; p++) {
  ff("-i", pre, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=0.79:attack=2:release=60:level=false,aresample=44100`, "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  m = loud(mixPath); if (Math.abs(m.I + 14) < 0.25 && m.TP <= -1.5) break; gain += -14 - m.I;
}
console.log("mix", mixPath, `${dur(mixPath).toFixed(3)} s (timing.end ${DUR}), inputs ${k} | ${m.I} LUFS, true peak ${m.TP} dBTP, master gain ${gain.toFixed(1)} dB`);
console.log("silent inputs:", [...silent].join(" ") || "none", "| loops: none (no aloop)");

// ---- checks
const SR = 16000, dB = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = [], sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (a, t0, t1) => { let s = 0, n = 0; for (let i = Math.round(t0 * SR); i < Math.min(a.length, Math.round(t1 * SR)); i++) { s += a[i] * a[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
const bp = ["-af", "highpass=f=1000,lowpass=f=4000"], xm = pcm(mixPath, bp), xr = pcm(rest, bp), fm = pcm(mixPath), out = [];
for (const id of ORDER) {
  const l = LINE[id], voiced = TJ.lines[id].voiced ?? [[l.at, l.end]];
  const e = (x) => { let s = 0, n = 0; for (const [a, b] of voiced) for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return dB(Math.sqrt(s / Math.max(1, n))); };
  out.push([id, (e(xm) - e(xr)).toFixed(1), rms(fm, l.at, l.end).toFixed(0)]);
}
console.log("line: dB over music+sounds (1-4 kHz) / level:", out.map((o) => `${o[0]} ${o[1]}/${o[2]}`).join("  "));
console.log("under 6 dB:", out.filter((o) => +o[1] < 6).map((o) => `["${o[0]}",${Math.ceil(7 - +o[1])}]`).join(",") || "none");
const pk = (a, t0, t1, sr = SR) => { let v = 0; for (let i = Math.round(t0 * sr); i < Math.min(a.length, Math.round(t1 * sr)); i++) v = Math.max(v, Math.abs(a[i])); return dB(v); };
console.log("per shot: rms/peak:", TJ.shots.map((s) => `${s.shot}:${rms(fm, s.t0, s.t1).toFixed(0)}/${pk(fm, s.t0, s.t1).toFixed(0)}`).join("  "));
// event onsets in the finished mix: first sample within +-40 ms over 30 % of the event's own peak (high-passed, so the beds do not count)
const hi = pcm(`${TMP}/sfx.wav`, ["-af", "highpass=f=150"], 44100), kn = [];   // the effects alone: the onset of what was placed
const EVL = []; for (const [name, v] of Object.entries(EV)) v.flat().forEach((t, i) => EVL.push([name + (i ? "#" + i : ""), t]));
for (const [nm, t] of EVL) {
  const top = lin(pk(hi, t - 0.03, t + 0.06, 44100)), before = lin(pk(hi, t - 0.04, t - 0.004, 44100)), th = Math.max(0.3 * top, Math.min(0.8 * top, 1.4 * before));
  let i = Math.round((t - 0.03) * 44100); while (i < (t + 0.06) * 44100 && Math.abs(hi[i]) < th) i++;
  kn.push([nm, t, Math.round((i / 44100 - t) * 1000), Math.round(dB(top / (before || 1e-9)))]);
}
console.log("event onset error ms in the effects stem (dB over the 36 ms before):", kn.map((k) => `${k[0]}@${k[1]}:${k[2]}ms(${k[3]})`).join(" "));
console.log("events over 15 ms:", kn.filter((k) => Math.abs(k[2]) > 15).map((k) => `${k[0]}@${k[1]}:${k[2]}`).join(" ") || "none");
const q = []; for (let t = 0; t + 0.25 <= DUR; t += 0.25) { const v = rms(fm, t, t + 0.25); if (v < -48) q.push(`${t.toFixed(2)}:${v.toFixed(0)}`); }
console.log("quarter seconds under -48 dBFS:", q.join(" ") || "none");
console.log("silence 18:", rms(fm, SIL0 + 0.02, SIL1 - 0.02).toFixed(0), `dB (${SIL0.toFixed(2)}-${SIL1.toFixed(2)}) | last 0.1 s:`, rms(fm, DUR - 0.1, DUR).toFixed(0));
console.log("alone 29-31 (only the three): rms", [[EV.boots[2][0] - .3, EV.boots[2][0] + 1.6], [EV.cough[2] - .3, EV.cough[2] + .6], [EV.key[2] - .3, EV.key[2] + 1.2]].map(([a, b]) => rms(fm, a, b).toFixed(0)).join(" / "));
