// Sound mix for The Doppelganger: voices + score + sfx -> out/legend-doppelganger/mix.wav (1x, timing.json end).
//   node storyboards/series/legend/doppelganger/dg-mix.mjs [out/legend-doppelganger/mix.wav]   (run from the repo root)
// Pattern = kuntilanak-mix.mjs. Library takes only (no synth). Fresh vo/*.wav are copied from the project mount on every run;
// all voices levelled to -20 LUFS, then roles (C cold echo, B doubled, F limited). Her fist and the three last blows make NO sound.
// SUBSTITUTIONS: bread knife = gh-knife (slice); milk pour = water-gush band-passed; ice crack = screen-crack pitched down;
// nail = bs-latch click + put-down; shutter = door-slam lowpassed; running steps in snow = none (by design);
// candle ignite = bb-match tail; bell = ax-bell pitched up 1.5x (church-bell-far has no length in the catalog); no flame3 sting (bell alone, per the shape).
import { readFileSync, mkdirSync, copyFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const OUT = "out/legend-doppelganger", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const DUR = TJ.end, C = TJ.cues, BLACK = C.black;
const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("assets/music/ai/manifest.json"), SFX = man("assets/sfx/ai/manifest.json"), CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds, missing = [];
const find = (id, k = 0) => {
  let m = MUS.find((s) => s.id === id), base = "assets/music/ai/";
  if (!m) { m = SFX.find((s) => s.id === id); base = "assets/sfx/ai/"; }
  if (!m && CAT[id]) { m = { files: CAT[id].files }; base = "assets/sfx/"; }
  if (!m || !m.files?.length) { if (!missing.includes(id)) missing.push(id); return null; }
  return (m.base || base) + m.files[k % m.files.length];
};
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 28 });
// ---- designed sounds (library takes only, ffmpeg once)
const BELL = `${OUT}/bell.wav`, SNF = `${OUT}/snuff.wav`, FROST = `${OUT}/frost.wav`, ICE = `${OUT}/ice-crack.wav`, KNIFE = `${OUT}/knife.wav`, POUR = `${OUT}/pour.wav`, THUD = `${OUT}/low-hit.wav`, STING = `${OUT}/sting.wav`;
{
  const bell = find("ax-bell", 0), sn = find("snuff", 0), fr = find("yo-frost", 0), sc = find("screen-crack", 0), kn = find("gh-knife", 0), wg = find("water-gush", 0), tai = find("jg-taiko", 0), st = find("bb-sting", 0);
  ff("-i", bell, "-af", "atrim=0:2.6,asetpts=PTS-STARTPTS,rubberband=pitch=1.5,lowpass=f=5000,highpass=f=300,volume=0.9,afade=t=out:st=1.9:d=0.7", "-ar", "44100", "-ac", "1", BELL);   // ONE small bell, same file on every flame death
  ff("-i", sn, "-af", "atrim=0:0.8,asetpts=PTS-STARTPTS,volume=1.0", "-ar", "44100", "-ac", "1", SNF);
  ff("-i", fr, "-af", "atrim=0:2.4,asetpts=PTS-STARTPTS,volume=0.8,afade=t=out:st=1.8:d=0.6", "-ar", "44100", "-ac", "1", FROST);
  ff("-i", sc, "-af", "rubberband=pitch=0.6,lowpass=f=3500,volume=1.0,afade=t=out:st=0.35:d=0.2", "-ar", "44100", "-ac", "1", ICE);       // ice crack = screen-crack pitched down
  ff("-i", kn, "-af", "atrim=0.2:1.3,asetpts=PTS-STARTPTS,lowpass=f=4000,afade=t=out:st=0.9:d=0.2", "-ar", "44100", "-ac", "1", KNIFE);   // bread knife
  ff("-i", wg, "-af", "atrim=1:2.2,asetpts=PTS-STARTPTS,highpass=f=600,lowpass=f=2200,afade=t=in:d=0.2,afade=t=out:st=0.8:d=0.4", "-ar", "44100", "-ac", "1", POUR);   // milk pour
  ff("-i", tai, "-af", "atrim=0:1.6,asetpts=PTS-STARTPTS,lowpass=f=300,afade=t=out:st=1.0:d=0.6,volume=1.2", "-ar", "44100", "-ac", "1", THUD);
  ff("-i", st, "-af", "atrim=0:2.6,asetpts=PTS-STARTPTS,afade=t=out:st=1.8:d=0.8", "-ar", "44100", "-ac", "1", STING);
}
// ---- voices: copy fresh takes, level to the same loudness, roles
const VOD = `${OUT}/vo`, FXD = `${OUT}/vo-fx`;
mkdirSync(VOD, { recursive: true }); mkdirSync(FXD, { recursive: true });
const SRC = "/mnt/project-files/videos/folklore-legend/doppelganger/vo";
for (const id of Object.keys(TJ.lines)) copyFileSync(`${SRC}/${id}.wav`, `${VOD}/${id}.wav`);
const lufs = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr; const s = e.slice(e.lastIndexOf("Summary:")); return { i: parseFloat((s.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1]), tp: parseFloat((s.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1]) }; };
const TARGET = -20, voRows = [];
const LINE = {}, ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
for (const id of ORDER) {
  const who = TJ.lines[id].who, src = `${VOD}/${id}.wav`, m = lufs(src), g = TARGET - m.i, lv = `volume=${g.toFixed(2)}dB`, out = `${FXD}/${id}.wav`;
  const lim = "alimiter=limit=0.89:level=disabled";
  if (who === "B") ff("-i", src, "-filter_complex", `[0:a]${lv},asplit[a][b];[b]rubberband=pitch=0.98,adelay=28,volume=-5dB[b2];[a][b2]amix=inputs=2:normalize=0,${lim}[o]`, "-map", "[o]", "-ar", "44100", "-ac", "1", out);
  else if (who === "C") ff("-i", src, "-af", `${lv},volume=-1dB,aecho=0.9:0.8:70|140:0.16|0.08,${lim},apad=pad_dur=0.4`, "-ar", "44100", "-ac", "1", out);
  else if (who === "F") ff("-i", src, "-af", `${lv},acompressor=threshold=-18dB:ratio=3:attack=5:release=80,${lim}`, "-ar", "44100", "-ac", "1", out);
  else ff("-i", src, "-af", `${lv},${lim}`, "-ar", "44100", "-ac", "1", out);
  for (let pass = 0; pass < 4; pass++) {   // roles lower the level (echo, compressor): bring each back to the target, limited
    const cur = lufs(out).i; if (Math.abs(cur - TARGET) < 0.3) break;
    const tmp = `${FXD}/tmp.wav`; ff("-i", out, "-af", `volume=${(TARGET - cur).toFixed(2)}dB,${lim}`, "-ar", "44100", "-ac", "1", tmp); copyFileSync(tmp, out);
  }
  const a = TJ.lines[id].at, d = dur(out); LINE[id] = { id, spk: who, at: a, end: a + d, file: out };
  const o = lufs(out); voRows.push([id, who, m.i.toFixed(1), o.i.toFixed(1), o.tp.toFixed(1)]);
}
const lv = voRows.map((r) => parseFloat(r[3]));
console.log("VOICES (id, role, raw LUFS, final LUFS, TP dBFS)"); for (const r of voRows) console.log(" ", r.join(" "));
console.log(`voice loudness spread after roles: ${(Math.max(...lv) - Math.min(...lv)).toFixed(1)} LU; max TP ${Math.max(...voRows.map((r) => +r[4])).toFixed(1)} dBFS (limit 0.89 = -1.0)`);
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
for (const id of ORDER) add(LINE[id].file, LINE[id].at, 1.0);
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
// M = looped score stem, ducked to 20 % under speech; one = a single sound; bed = looped sfx bed
const M = (id, a0, b, gap = 0.7, fi = 0.3, fo = 0.4, take = 0, extra = "", skip = 0) => {
  const a = a0, sp = speech(a, b), g = sp.length ? `volume='if(gt(${sp.join("+")},0),${(gap * 0.2).toFixed(3)},${gap})':eval=frame,` : `volume=${gap},`;
  add(find(id, take), a, 1, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${extra}${g}`);
};
const one = (id, t, g = 0.8, len = 3, k = 0, extra = "", fo = 0.3, skip = 0) => { add(typeof id === "string" && id.startsWith(OUT) ? id : find(id, k), t, g, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}atrim=0:${len},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},${extra}`); };
const bed = (id, a, b, g, extra = "", k = 0, fi = 0.5, fo = 0.5) => add(id.startsWith(OUT) ? id : find(id, k), a, g, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${(b - a - fo).toFixed(2)}:d=${fo},${extra}`);
const cueRows = [], row = (id, times, files) => cueRows.push([id, times, files]);
const FL = [C.flame1_dies, C.flame2_dies, C.flame3_dies, C.flame4_dies];
// ---- SFX at the cues
FL.forEach((t) => { one(SNF, t, 0.5, 0.8, 0, "", 0.2); one(BELL, t + 0.1, 0.55, 2.6, 0, "", 0.7); }); row("flame1-4 dies: snuff + bell (same bell.wav)", FL.join(" "), "snuff, ax-bell pitched small");
one(STING, C.flame2_dies, 0.45, 2.6, 0, "", 0.8); row("flame2_dies sting (once)", String(C.flame2_dies), "bb-sting");
one(FROST, C.palm_lands, 0.22, 2.4, 0, "", 0.6); row("palm_lands ice creak", String(C.palm_lands), "yo-frost (quiet)");
one(KNIFE, 15.9, 0.1, 1.1, 0, "", 0.2); row("bread knife (shot 5)", "15.9", "gh-knife, very low"); one(POUR, 17.6, 0.07, 1.2, 0, "", 0.4); row("milk pour (shot 5)", "17.6", "water-gush bandpassed (no milk take), very low");
row("fist x3 (NO SOUND)", C.fist.join(" "), "none");
one("door-slam", C.shutter, 0.18, 0.9, 0, "lowpass=f=1800,", 0.4); one("door-slam", C.shutter + 5.5, 0.08, 0.9, 0, "lowpass=f=1500,", 0.4); row("shutter + again softly", `${C.shutter} ${(C.shutter + 5.5).toFixed(2)}`, "door-slam lowpassed");
one("bs-latch", C.latch, 0.45, 0.4, 0, "", 0.1); one("wood-door-creak", C.door_opens, 0.45, 3.0, 0, "", 0.6); row("latch / door_opens", `${C.latch} ${C.door_opens}`, "bs-latch, wood-door-creak");
one("put-down", C.mirror_off, 0.35, 0.5, 0, "lowpass=f=2500,", 0.2); one("bs-latch", C.mirror_off - 0.12, 0.2, 0.4, 0, "highpass=f=1000,", 0.1); row("mirror off its nail", String(C.mirror_off), "put-down + bs-latch (nail click)");
one("cloth", 45.1, 0.3, 1.0, 0, "", 0.4); row("cloth, she hides (shot 13)", "45.1", "cloth");
one("cloth", 73.4, 0.3, 1.0, 0, "", 0.4); row("cloth pull (shot 21)", "73.4", "cloth");
[C.palms_meet, C.palm_leaves, C.frost_closes].forEach((t, i) => one(FROST, t, [0.3, 0.25, 0.3][i], 2.0, 0, "", 0.6)); one(ICE, C.palms_meet + 0.1, 0.18, 0.55, 0, "", 0.2); one(ICE, C.palm_leaves + 0.05, 0.22, 0.55, 0, "", 0.2); one(ICE, C.frost_closes + 0.05, 0.15, 0.55, 0, "", 0.2);
row("palms_meet / palm_leaves / frost_closes", [C.palms_meet, C.palm_leaves, C.frost_closes].join(" "), "yo-frost + ice-crack.wav (screen-crack pitched down)");
one("bb-match", C.match, 0.45, 1.6, 0, "", 0.4); one("door-slam", C.door_slams, 0.6, 1.0, 0, "", 0.4); row("match / door_slams", `${C.match} ${C.door_slams}`, "bb-match, door-slam");
one("bb-match", C.candle_lit, 0.2, 0.9, 0, "", 0.5, 0.5); row("candle_lit ignite", String(C.candle_lit), "bb-match tail, soft");
one("cloth", 90.9, 0.3, 1.4, 0, "", 0.6); row("soft cloth hug (shot 27; time assumed)", "90.9", "cloth");
[76.3, 76.8, 78.4, 79.3].forEach((t) => one("dr-cloth-rasp", t, 0.05, 0.4, 0, "", 0.2)); row("4 tiny cloth ticks after fingers_open", "76.3 76.8 78.4 79.3", "dr-cloth-rasp");
one(THUD, C.hands_close, 0.7, 1.6, 0, "", 0.6); row("hands_close one low drum hit", String(C.hands_close), "jg-taiko lowpassed");
row("running steps in snow", "none", "NONE (she leaves no steps)");
row("blows x3 (NO SOUND)", C.blows.join(" "), "none");
// wind: outside or door open only
bed("winter-wind", 0, 19.8, 0.07, "", 0, 0.05, 0.6); bed("winter-wind", 25.7, C.door_slams, 0.06, "", 0, 0.5, 0.2); bed("winter-wind", 55.4, 60.17, 0.08, "", 0, 0.7, 0.5);
row("wind (quiet)", `0-19.8 (0.07); ${C.latch}-${C.door_slams} (0.06); 55.4-60.17 (0.08)`, "winter-wind");
// room tone: whole film; a trace in the final silence, never zero
bed("cl-room", 0, C.silence, 0.22, "", 0, 0.05, 0.4); bed("cl-room", C.silence - 0.3, C.black + 0.2, 0.08, "", 0, 0.4, 0.05); row("room tone", `0-${C.silence} (0.22), ${C.silence}-${C.black} (0.08)`, "cl-room");
// ---- score, one piece: d minor strings + dry zither, warm in the house
const LS = "hs-low-strings";
M(LS, 0, 9.5, 0.55, 0.05, 0.8, 0, "", 0); M("hg-open", 0, 7.8, 0.6, 0.05, 0.4, 0, "", 0);                  // 0.0 low string + zither
M("hg-forest", 9.2, 15.8, 0.5, 0.6, 0.6, 0, "", 0); M(LS, 9.2, 15.8, 0.4, 0.6, 0.6, 0, "", 6);               // after the first bell
M("cl-swell", 19.8, C.mama_at_glass, 0.55, 0.5, 0.15, 0, "", 4);                                              // string climbs to mama_at_glass
M("warm-resolve", C.latch + 0.1, 29.0, 0.5, 0.1, 0.5, 0, "", 0); M("hk-family", 26.8, C.flame2_dies, 0.55, 0.5, 0.2, 0, "", 0);   // door: warm chord, hope
M("cl-high", 30.4, C.music_stop, 0.4, 1.5, 0.4, 0, "", 2);                                                    // 10-11 thin string, stops at music_stop
M("cl-pulse", 43.4, 46.87, 0.55, 0.15, 0.1, 0, "", 0); M("hk-signs", 43.4, 46.87, 0.6, 0.1, 0.1, 0, "", 0);    // 13 pulse + zither runs
M("hk-family", 46.87, C.mirror_stops, 0.55, 0.3, 0.1, 0, "", 5); M("pp-warm", 46.87, C.mirror_stops, 0.35, 0.3, 0.1, 0, "", 0);   // 14 warm, hope
M(LS, 56.4, 62.4, 0.5, 0.8, 0.3, 0, "", 8);                                                                  // 17 low string
M("sd-violin", 62.7, 68.37, 0.5, 0.8, 0.4, 0, "", 0);                                                        // 18-19 one held violin note
M("cg-m02-fiddle", 68.37, C.fingers_open, 0.75, 0.5, 0.15, 0, "", 0); M("cl-cello", 68.5, C.fingers_open, 0.4, 0.8, 0.15, 0, "", 3);   // 20 tender melody
M("cl-high", 77.27, 80.4, 0.05, 0.1, 0.1, 0, "volume='0.02+0.5*min(1,t/2.6)':eval=frame,", 5);                  // 22 a high string grows
M(LS, C.flame4_dies, 83.2, 0.5, 0.2, 0.5, 0, "", 14);                                                         // flame4_dies low strings, 24 ends in nothing
M("sd-violin", 84.8, C.door_slams + 2.0, 0.45, 0.3, 0.2, 0, "tremolo=f=6:d=0.4,", 6);                         // 25 trembling strings
M("warm-resolve", 86.73, 89.2, 0.55, 0.05, 0.5, 0, "", 0); M("hk-family", 86.9, 89.73, 0.5, 0.3, 0.3, 0, "", 8);  // 26 warm chord
M("hg-sweet", 89.73, C.silence, 0.3, 0.6, 0.3, 0, "", 0); M("pp-warm", 89.9, C.silence, 0.25, 0.8, 0.3, 0, "", 2);   // 27 warm, very soft
row("score", "0 string+zither; 9.2 forest; 19.8 climb; 25.8 warm chord; 30.4 thin string -> stops 41.5; 43.4 pulse+zither; 46.9 warm -> out 50.05; 56.4 low string; 62.7 held violin; 68.4 fiddle+cello -> stops 75.9; 77.3 high grows; 80.4 low strings; 84.8 trembling; 86.7 warm; 89.7 hg-sweet -> out 93.05", "hs-low-strings, hg-open, hg-forest, cl-swell, warm-resolve, hk-family, cl-high, cl-pulse, hk-signs, pp-warm, sd-violin, cg-m02-fiddle, cl-cello, hg-sweet");
const k = ins.length / 2;
const pre = `${OUT}/premaster.wav`;
const cut = BLACK + 0.15;
const graph = f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,highpass=f=60,atrim=0:${cut},afade=t=out:st=${cut - 0.01}:d=0.01,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)}[out]`;
ff(...ins, "-filter_complex", graph, "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", pre);
const m1 = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", pre, "-af", "loudnorm=I=-14:TP=-1.5:print_format=json", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const mj = JSON.parse(m1.slice(m1.lastIndexOf("{"), m1.lastIndexOf("}") + 1));
const norm = `loudnorm=I=-14:TP=-1.5:measured_I=${mj.input_i}:measured_TP=${mj.input_tp}:measured_LRA=${mj.input_lra}:measured_thresh=${mj.input_thresh}:offset=${mj.target_offset}:linear=true`;
let trim = 0;
for (let pass = 0; pass < 3; pass++) {
  ff("-i", pre, "-af", `${norm},volume=${trim}dB`, "-ar", "44100", "-ac", "1", mixPath);
  const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const tp = parseFloat((e.slice(e.lastIndexOf("Summary:")).match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1]);
  if (tp <= -1.55) break;
  trim -= tp + 1.55;
}
console.log("mix", mixPath, `${dur(mixPath).toFixed(2)} s`, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present", `(trim ${trim.toFixed(2)} dB)`);
console.log("\nCUES (id | times | files)"); for (const r of cueRows) console.log(" ", r.join(" | "));
console.log("\nLINES (id, speaker, at, end)"); for (const id of ORDER) { const l = LINE[id]; console.log(" ", id, l.spk, l.at.toFixed(2), l.end.toFixed(2)); }
// ---- checks
const SR = 16000, db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = []) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const x = pcm(mixPath), win = 0.5;
const rmsOf = (arr, a, b) => { let s = 0, n = 0; for (let i = Math.round(a * SR); i < Math.min(arr.length, Math.round(b * SR)); i++) { s += arr[i] * arr[i]; n++; } return db(Math.sqrt(s / Math.max(1, n))); };
const rms = (a, b) => rmsOf(x, a, b);
const rows = []; for (let t = 0; t + win <= BLACK + 1e-6; t += win) rows.push([t, rms(t, t + win)]);
console.log(`\nRMS ${win} s windows 0-${BLACK}: min ${Math.min(...rows.map((r) => r[1])).toFixed(1)} dBFS; windows below -45: ${rows.filter((r) => r[1] < -45).map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(1)}`).join(" ") || "none"}`);
console.log(`after cut ${cut.toFixed(2)}-${DUR}: RMS ${rms(cut + 0.02, DUR).toFixed(1)} dBFS; peak sample ${x.reduce((m, v) => Math.max(m, Math.abs(v)), 0).toFixed(3)}`);
// lines vs the rest in the 1-4 kHz band: voice stems alone vs mix minus voices (rebuilt: score+sfx = graph without the first voices)
{
  const nv = ORDER.length, others = f.slice(nv).join(";") + ";" + Array.from({ length: k - nv }, (_, i) => `[a${i + nv}]`).join("") + `amix=inputs=${k - nv}:normalize=0,highpass=f=60,atrim=0:${cut},apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)}[out]`;
  const o2 = `${OUT}/premaster-novoice.wav`;
  ff(...ins.slice(nv * 2), "-filter_complex", others.replace(/\[(\d+):a\]/g, (m, n) => `[${+n - nv}:a]`).replace(/\[a(\d+)\]/g, (m, n) => `[a${+n - nv}]`).replace(/\[a(\d+)\]/g, "[a$1]"), "-map", "[out]", "-ar", "44100", "-ac", "1", "-c:a", "pcm_f32le", o2);
  const bandRms = (arr, a, b) => rmsOf(arr, a, b);
  const bp = (p) => pcm(p, ["-af", "highpass=f=1000,lowpass=f=4000"]);
  const xv = bp(mixPath), xo = bp(o2);
  // premaster is un-normalised; scale the rest by the same loudnorm gain: compare the mix band against the rest band measured at the mix's gain
  const g = db(rmsLin(pcm(mixPath), 0, BLACK) / Math.max(1e-9, rmsLin(pcm(pre), 0, BLACK)));
  function rmsLin(arr, a, b) { let s = 0, n = 0; for (let i = Math.round(a * SR); i < Math.min(arr.length, Math.round(b * SR)); i++) { s += arr[i] * arr[i]; n++; } return Math.sqrt(s / Math.max(1, n)); }
  const bad = [];
  for (const id of ORDER) { const l = LINE[id], a = l.at, b = Math.min(l.end, BLACK); const rest = bandRms(xo, a, b) + g, mixd = bandRms(xv, a, b); const d = mixd - rest; if (d < 6) bad.push(`${id}:${d.toFixed(1)}`); }
  console.log("lines vs the rest, 1-4 kHz (mix minus score+sfx, want >= 6 dB); under 6 dB:", bad.length ? bad.join(" ") : "none");
}
const eb = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const sum = eb.slice(eb.lastIndexOf("Summary:"));
console.log("loudness:", (sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], "LUFS; true peak:", (sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1], "dBTP (limit -1.5)");
