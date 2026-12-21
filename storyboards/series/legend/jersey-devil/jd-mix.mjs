// Sound mix for The Jersey Devil: voices + score + sfx -> out/legend-jersey-devil/mix.wav (1x, END 82.30 s). Pattern = silbon-mix.mjs.
//   node storyboards/series/legend/jersey-devil/jd-mix.mjs [out/legend-jersey-devil/mix.wav]
// Library sounds only. Voices 1.0 (L11 + L15 the girl's shouts x1.25); score 0.45 under speech (M() ducks to 0.64 x gap), 0.7 in gaps;
// rain/thunder far under the voices; master loudnorm I=-14 TP=-1.5; hard cut to silence at cues.black (81.60).
// THE CRY-INTO-SCREAM is built ONCE below (ffmpeg, library takes: cg-cry-far cry phrase -> 0.45 s crossfade -> tk-shriek, pitch bending
// up through the join) into out/legend-jersey-devil/cry-scream.wav (1.4 s; the cry half = its first 0.85 s) and reused at every cue.
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), LJ = JSON.parse(readFileSync(D + "lines.json", "utf8"));
const OUT = "out/legend-jersey-devil", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const DUR = TJ.end, S = Object.fromEntries(TJ.shots.map((s) => [s.shot, s.t0])), C = TJ.cues, SX = C.sfx, TR = TJ.trim;
const BLACK = C.black[0];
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
// ---- the cry-into-scream (built once)
const CS = `${OUT}/cry-scream.wav`;
{
  const cry = find("cg-cry-far", 0), shr = find("tk-shriek", 0);
  // cry phrase 1.2 s..2.1 s of the far take, pitch +10 %; shriek from 0.5 s, pitch +30 % (bends up); 0.45 s crossfade; levelled; 1.4 s
  const g = `[0:a]atrim=1.2:2.1,asetpts=PTS-STARTPTS,rubberband=pitch=1.10,volume=3.0,afade=t=in:d=0.04[c];` +
    `[1:a]atrim=0.5:1.6,asetpts=PTS-STARTPTS,rubberband=pitch=1.30,volume=0.9[s];` +
    `[c][s]acrossfade=d=0.45:c1=tri:c2=tri,atrim=0:1.4,alimiter=limit=0.9,afade=t=out:st=1.35:d=0.05[o]`;
  ff("-i", cry, "-i", shr, "-filter_complex", g, "-map", "[o]", "-ar", "44100", "-ac", "1", CS);
}
// ---- lines
const LINE = {}, ORDER = [], LT = Object.fromEntries(TJ.lines);
for (const [id, spk, text] of LJ.lines) { const at = LT[id], d = dur(`${OUT}/vo/${id}.wav`) - (TR[id] ?? 0); LINE[id] = { id, spk, text, at, end: at + d }; ORDER.push(id); }
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const LOUDER = { L11: 1.25, L15: 1.25 };   // the girl's shouts a little loud
for (const id of ORDER) add(`${OUT}/vo/${id}.wav`, LINE[id].at, LOUDER[id] ?? 1.0, TR[id] ? `atrim=start=${TR[id]},asetpts=PTS-STARTPTS,` : "");
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
const M = (id, a0, b, gap = 0.7, fi = 0.3, fo = 0.4, take = 0, extra = "", skip = 0) => {
  const a = a0 > 0.1 ? Math.max(0, a0 - 0.35) : a0, fi2 = a0 > 0.1 ? Math.max(fi, 0.4) : fi;
  const sp = speech(a, b), g = sp.length ? `volume='if(gt(${sp.join("+")},0),${(gap * 0.64).toFixed(2)},${gap})':eval=frame,` : `volume=${gap},`;
  add(find(id, take), a, 1, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi2},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${extra}${g}`);
};
const one = (id, t, g = 0.8, len = 3, k = 0, extra = "", fo = 0.3, skip = 0) => { add(find(id, k), t, g, `${skip ? `atrim=start=${skip},asetpts=PTS-STARTPTS,` : ""}atrim=0:${len},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},${extra}`); };
const cs = (t, g = 0.9, len = 1.4, extra = "", fo = 0.05) => { add(CS, t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},${extra}`); };
// loop a long ambience over [a,b]
const bed = (id, a, b, g, extra = "", k = 0, fi = 0.5, fo = 0.5) => add(find(id, k), a, g, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${(b - a - fo).toFixed(2)}:d=${fo},${extra}`);
const at = (a) => a.map((c) => c[0]);
// ---- sfx cues (SX = timing.json cues.sfx; [t, dur, what])
const T = (id) => SX[id].map((c) => c[0]);
const R = {
  cry_into_scream: (t, i) => cs(t, 0.85, i === 0 ? 1.4 : 1.2, "", i === 0 ? 0.05 : 0.01),
  scream: (t, i, c) => { // c[2] names the variant by time
    const lv = { 8.3: [0.8, ""], 10.9: [0.6, "lowpass=f=3500,aecho=0.7:0.6:90:0.3,"], 14.2: [0.12, "lowpass=f=3000,aecho=0.6:0.5:260:0.4,"], 14.68: [0.28, "lowpass=f=3500,aecho=0.6:0.5:180:0.3,"],
      35.13: [0.5, "lowpass=f=2200,aecho=0.7:0.6:50:0.4,"], 42.5: [0.7, "lowpass=f=3000,"], 69.48: [1.0, ""] }[t];
    cs(t, lv[0], Math.min(1.4, c[1]), lv[1], 0.1);
  },
  baby_cry: (t, i, c) => { add(find("cg-cry-far", 0), t, 0.9, `atrim=0:3,asetpts=PTS-STARTPTS,`); one("cg-cry-far", t + 2.7, 0.9, c[1] - 2.7, 1, "", 0.03); },
  newborn_cry: (t, i, c) => cs(t, 0.7, 0.85, "", 0.1),   // the cry half only, wet
  thunder: (t, i, c) => { const g = { 0.05: 0.7, 2.55: 0.45, 15: 0.15, 36.73: 0.7, 37.63: 0.4, 65.62: 0.75, 69.5: 0.6 }[t]; one("thunder", t, g, c[1], t > 30 && t < 40 && c[1] > 1.3 ? 1 : 0, "lowpass=f=1800,", 0.5, 0.0); },
  rain: () => {},   // the rain bed is laid below (two segments, muffled after the shutter)
  wet_tear: (t) => { one("cushion-poof", t, 0.35, 0.4, 0, "lowpass=f=1500,", 0.1); one("dry-rustle", t, 0.25, 0.4, 0, "", 0.1); },
  hoof_kick: (t) => one("tk-tik", t, 0.5, 0.1, 0, "lowpass=f=2500,", 0.03),
  wing_snap: (t) => { one("wing-flap", t, 0.7, 0.3, 0, "", 0.08); one("canvas-rip", t, 0.25, 0.3, 0, "", 0.08); },
  string_stab: () => {},   // score: bb-sting at 8.3 (below)
  hooves: (t) => one("kr-hoof-stairs", t, t < 12 ? 0.75 : t < 55 ? 0.35 : 0.7, 0.4, Math.round(t * 10) % 4, t > 60 && t < 68 ? "lowpass=f=2500," : "", 0.1),
  ember_whoosh: (t) => { one("flare", t, 0.8, 0.5, 0, "", 0.15); one("campfire-crackle", t, 0.5, 0.6, 1, "", 0.2); },
  far_hooves_pines: (t) => one("hooves-gallop", t, 0.12, 1.2, 0, "lowpass=f=2200,aecho=0.6:0.5:200:0.4,", 0.5),
  stool_drag: (t) => one("bag-drag", t, 0.4, 0.55, 0, "lowpass=f=2500,", 0.15),
  hammer: (t, i) => one("pot-bang", t, i === 0 ? 0.35 : 0.8, i === 0 ? 0.08 : 0.15, 0, "asetrate=44100*0.75,aresample=44100,", 0.03),
  log_throw: (t) => one("thud", t, 0.7, 0.2, 0, "", 0.06),
  fire_roar: (t, i, c) => i === 0 ? one("house-fire", t, 0.55, 0.7, 0, "", 0.3) : bed("campfire-crackle", t, t + c[1], 0.45, "", 1, 1.0, 1.0),
  clop: (t) => one("thud", t, 0.7, 0.25, 0, "lowpass=f=600,", 0.08),
  dust: (t) => one("bus-dust", t + 0.1, 0.22, 0.6, 0, "", 0.3),
  soot_trickle: (t) => one("bus-dust", t, 0.3, 0.5, 0, "", 0.2),
  fire_flare: (t) => one("flare", t, 0.9, 0.6, 0, "", 0.2),
  hooves_scramble: (t) => { for (let i = 0; i < 4; i++) one("kr-hoof-stairs", t + i * 0.17, 0.4, 0.2, i, "lowpass=f=2500,", 0.05); one("dry-rustle", t, 0.3, 0.7, 0, "", 0.2); },
  logs_collapse: (t) => { one("thud", t, 0.5, 0.4, 0, "lowpass=f=900,", 0.15); one("campfire-crackle", t + 0.1, 0.4, 0.4, 0, "", 0.2); },
  claw_tick: (t) => one("tk-tik", t, 0.5, 0.05, 0, "lowpass=f=3000,", 0.02),
  shutter_bang: (t) => one("shutters", t, 0.9, 0.3, 0, "", 0.1),
  iron_scrape: (t, i, c) => one("ks-bar", t, 0.5, c[1], 0, "", 0.15),
  shoe_slip: (t) => one("cg-iron-ting", t, 0.3, 0.2, 0, "", 0.08),
  silence: () => {},
  door_creak: (t, i, c) => one("wood-door-creak", t, 0.5, c[1], 0, "lowpass=f=2500,", 0.15),
  breath_outside: (t) => one("low-breath", t, 0.55, 0.5, 0, "", 0.15),
  bar_drop: (t) => one("bs-latch", t, 0.7, 0.15, 0, "lowpass=f=2500,", 0.05),
  kick: (t) => one("door-slam", t, 0.95, 0.25, 0, "", 0.1),
  shoe_rattle: (t) => one("cg-iron-ting", t, 0.2, 1.0, 0, "", 0.5),
  bucket_lift: (t) => { one("dr-mattress-creak", t, 0.3, 0.5, 0, "lowpass=f=2500,", 0.15); one("drip", t + 0.15, 0.35, 0.35, 0, "", 0.1); },
  girl_breath: (t) => one("bb-breath", t, 0.35, 1.0, 0, "", 0.4),
  ember_crackle: (t, i, c) => one("bs-fire", t, 0.18, c[1], 0, "", 0.5),
  hiss: (t, i, c) => one("cg-iron-hiss", t, 0.8, c[1], 0, "", 0.6),
  flue_scrape: (t, i, c) => one("bowl-scrape", t, 0.3, c[1], 0, "lowpass=f=2500,", 0.4, 0),
  shoe_rip: (t) => { one("canvas-rip", t, 0.3, 0.2, 0, "", 0.05); one("cg-iron-ting", t + 0.02, 0.3, 0.2, 0, "", 0.1); },
  ash_burst: (t) => { one("cushion-poof", t, 0.9, 0.6, 0, "", 0.3); one("bus-dust", t, 0.4, 0.6, 0, "", 0.3); },
  timpani: (t) => one("hero-hit", t, 0.8, 1.2, 0, "lowpass=f=500,", 0.5),
  black: () => {},
};
const cueRows = [];
for (const [id, cs_] of Object.entries(SX)) {
  if (id === "_about") continue;
  const u0 = ins.length;
  cs_.forEach((c, i) => { if (!R[id]) throw new Error("no recipe for cue " + id); R[id](c[0], i, c); });
  const files = [...new Set(ins.slice(u0).filter((x, i, a) => a[i - 1] === "-i"))];
  cueRows.push([id, cs_.map((c) => c[0]).join(" "), files.join(" + ") || "(marker/bed)"]);
}
// ---- rain bed: -6 dB under lines (far under), +3 dB shots 12-14, muffled after the shutter (41.60). Whole film, hard cut at BLACK.
const RAIN = 0.2;
bed("window-rain", 0, S[12], RAIN, "", 0, 0.05, 0.3);
bed("window-rain", S[12] - 0.3, 41.6, RAIN * 1.4, "", 1, 0.3, 0.05);
bed("window-rain", 41.6, BLACK + 0.3, RAIN * 0.8, "lowpass=f=1500,", 0, 0.05, 0.1);
cueRows.push(["rain (bed)", `0-${S[12]} ${RAIN}; ${S[12]}-41.6 x1.4; 41.6-${BLACK} x0.8 lowpass 1500`, "window-rain"]);
// ---- score (timing.json cues.music; orchestra: low strings, solo fiddle, the lullaby, timpani with the thunder)
const HELD = 0.2;   // held low string inside the planned near-silences
const L = "hs-low-strings";
M(L, 0, S[2] + 3.2, 0.6, 0.05, 0.4, 0);                                  // 0-5.66 low strings from frame 0
one("cg-fiddle-note", 0.05, 0.35, 1.8, 0, "", 0.9);                       // high fiddle sting doubles the scream
one("hero-hit", 0.05, 0.6, 1.4, 0, "lowpass=f=450,", 0.5);               // timpani roll on the thunder
M("cl-swell", 5.66, 8.3, 0.4, 0.5, 0.1, 0);                               // swell on 'devil'
one("bb-sting", 8.3, 0.55, 2.0, 0, "", 0.5);                              // string stab
M(L, 8.3, S[5], 0.6, 0.1, 0.2, 1);
M("cl-strings", S[5], S[6], 0.45, 0.2, 0.2, 0);                           // 5 strings rush upward
one("cg-fiddle-note", S[6], 0.55, 3.0, 0, "", 1.2); M(L, S[6], S[7], 0.28, 0.5, 0.3, 0, "", 10);   // 6 a lone fiddle note
M("cl-strings", S[7], S[8], 0.38, 0.4, 0.4, 1);                           // 7 low ostinato (the threat) under L05-L06
M("dr-strings", S[8], 30.0, 0.5, 0.5, 0.3, 0); one("st-build-pulse", S[8], 0.3, 4.5, 0, "", 0.5);   // 8-9 warmer
M("cg-m02-fiddle", S[8] + 0.5, 30.0, 0.35, 1.0, 0.5, 0, "", 3);
M(L, 30.0, S[11] - 0.2, HELD, 0.4, 0.3, 0, "", 14);                       // 10 almost nothing: held low string, a pulse per CLOP (sfx)
one("bb-sting", 35.13, 0.55, 1.6, 1, "", 0.4);                            // stab on the flare
M("cl-strings", S[12], S[13], 0.5, 0.1, 0.1, 1); one("hero-hit", 36.73, 0.75, 1.4, 0, "lowpass=f=450,", 0.5);   // 12 tremolo + timpani with thunder
M("cl-swell", S[13], 41.6, 0.45, 0.4, 0.05, 0, "", 8);                    // 13 one long swell that holds, cut at the shutter
M(L, 41.6, S[15], 0.22, 0.1, 0.3, 1, "", 6);                              // 14 muffled
M("cg-m02-fiddle", S[15], S[16], 0.5, 0.1, 0.04, 0, "", 0.5);             // 15 the lullaby, solo fiddle, quiet; stops dead at the baby's cry
M(L, S[16], 51.13, 0.3, 0.3, 0.3, 0, "", 4);                              // 16-18 low drone
M(L, 51.13, S[19], HELD, 0.05, 0.3, 0, "", 14);                           // silence: only rain + a held low string
M("st-build-pulse", S[19], 59.33, 0.35, 0.5, 0.1, 1); M(L, S[19], 59.33, 0.25, 0.5, 0.1, 1, "", 9);   // 19-21 low string pulse, breath level
M(L, 59.33, S[23], HELD, 0.1, 0.5, 0, "", 14);                            // 22 strings drop out on the hiss
M("cl-strings", S[23], 65.6, 0.42, 0.5, 0.05, 0);                         // 23 cello figure with the flue
one("wl-hit", 65.6, 0.7, 2.4, 0, "", 0.6, 3.8);                           // full orchestra hit on the drop
M("orchestra-suspense", 65.7, 69.48, 0.4, 0.1, 0.05, 0, "", 2);
one("wl-sting", 69.48, 0.55, 1.8, 0, "", 0.5, 0.0);                       // peak: strings + timpani under the scream
M("cl-swell", 69.48, 71.1, 0.4, 0.05, 0.1, 0, "", 16);
M("cg-m02-fiddle", 71.25, 75.95, 0.28, 0.3, 0.4, 0, "", 0.5); M(L, 71.25, 75.95, HELD, 0.3, 0.4, 0, "", 14);   // all drops away: lullaby very quiet
M("cg-m02-fiddle", 75.95, 80.4, 0.5, 0.5, 0.4, 0, "", 0.5); M("dr-strings", 75.95, 80.4, 0.35, 0.8, 0.4, 0, "", 4);
one("cl-relief", 76.7, 0.4, 3.0, 0, "", 1.5);                             // first warm chord
M("cl-rise", 80.4, BLACK, 0.25, 0.3, 0.02, 0, "", 25);                    // low strings under the cry-into-scream
const k = ins.length / 2;
const pre = `${OUT}/premaster.wav`;
const graph = f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,highpass=f=60,atrim=0:${BLACK},afade=t=out:st=${BLACK - 0.01}:d=0.01,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)}[out]`;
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
console.log("\nLINES (id, speaker, at, end)"); for (const id of ORDER) { const l = LINE[id]; console.log(" ", id, l.spk, l.at.toFixed(2), l.end.toFixed(2), LOUDER[id] ? `x${LOUDER[id]}` : ""); }
// ---- checks
const SR = 8000, db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
const pcm = (p, extra = []) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const x = pcm(mixPath), win = 0.5;
const rms = (a, b) => { let s = 0, n = 0; for (let i = Math.round(a * SR); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return db(Math.sqrt(s / Math.max(1, n))); };
const rows = []; for (let t = 0; t + win <= 81.55 + 1e-6; t += win) rows.push([t, rms(t, t + win)]);
const PLAN = [[30.55, 31.4], [51.13, 53.3]];
const inPlan = (t) => PLAN.some(([a, b]) => t + win > a && t < b);
const lows = rows.filter(([t, d]) => d < -45 && !inPlan(t));
const minW = rows.filter(([t]) => !inPlan(t)).reduce((m, r) => (r[1] < m.db ? { db: r[1], t: r[0] } : m), { db: 99, t: 0 });
console.log(`\nRMS ${win} s windows 0.0-81.55: minimum outside the planned near-silences = ${minW.db.toFixed(1)} dBFS at ${minW.t.toFixed(1)} s; windows below -45: ${lows.length ? lows.map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(1)}`).join(" ") : "none"}`);
for (const [a, b] of PLAN) { const p = rows.filter(([t]) => t + win > a && t < b); console.log(`planned near-silence ${a}-${b}: min ${Math.min(...p.map((r) => r[1])).toFixed(1)} dBFS (needs >= -40): ${p.map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(0)}`).join(" ")}`);}
console.log(`after black ${BLACK}-${DUR}: RMS ${rms(BLACK + 0.02, DUR).toFixed(1)} dBFS`);
const eb = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const sum = eb.slice(eb.lastIndexOf("Summary:"));
console.log("loudness:", (sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], "LUFS; true peak:", (sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1], "dBTP (limit -1.5)");
// per-line voice level vs the mix around it (voice never buried): line RMS in the mix window vs the same window without the line is not measured; print the 0.5 s window RMS at each line start
console.log("mix RMS at line starts:", ORDER.map((id) => `${id}:${rms(LINE[id].at, LINE[id].at + 0.5).toFixed(0)}`).join(" "));
