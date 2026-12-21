// Sound mix for the Jorogumo: voices + Japanese-orchestra score + sfx -> out/legend-jorogumo/mix.wav (1x, END 93.45). Pattern = kuchi-mix.mjs.
//   node storyboards/series/legend/jorogumo/jorogumo-mix.mjs [out/legend-jorogumo/mix.wav]
//   node storyboards/series/legend/jorogumo/jorogumo-mix.mjs --make RAW_DIR   cut the generated takes (recipes-jorogumo.json) into assets/sfx/ai/jg-*
// Times from timing.json (lines, trim, cues). THE TWANG = one plucked koto string (jg-twang takes: 0 full, 1 soft -8 dB, 2 faint -16 dB)
// at every cues.twang time, last one rings over the black. Falls roar 0-36.6 (0.06 under a voice, 0.25 in gaps). Score 0.45 under speech,
// 0.7 in gaps (M() ducks to 0.64 x gap). L04 far behind water, L14 through the door gap, L20 close and dry. Master loudnorm I=-14 TP=-1.5.
// Music runs 0 -> 92.75 with no silent gap: the music-outs (17.5-19.25, 76.65-79.05) keep one held low string under the falls / the drip.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, copyFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), LJ = JSON.parse(readFileSync(D + "lines.json", "utf8"));
const OUT = "out/legend-jorogumo";
const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
const pcm = (p, extra = [], sr = 8000) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const db = (v) => 20 * Math.log10(Math.max(v, 1e-9));
// ---------------------------------------------------------------- --make: raw takes -> assets/sfx/ai/jg-*
if (process.argv[2] === "--make") {
  const RAW = process.argv[3], rec = JSON.parse(readFileSync("engine/soundgen/recipes-jorogumo.json", "utf8"));
  const mp = "assets/sfx/ai/manifest.json", mj = JSON.parse(readFileSync(mp, "utf8").replace(/NaN/g, "null"));
  const SR = 44100, notes = [];
  for (const r of rec.sfx) {
    const dir = `${RAW}/${r.id}`; if (!existsSync(dir)) { notes.push(`${r.id}: no raw takes`); continue; }
    const cands = [];
    for (const f of readdirSync(dir).filter((x) => x.endsWith(".wav")).sort()) {
      const x = pcm(`${dir}/${f}`, [], SR), n = Math.round(0.01 * SR), env = [];
      for (let i = 0; i + n <= x.length; i += n) { let s = 0; for (let j = i; j < i + n; j++) s += x[j] * x[j]; env.push(Math.sqrt(s / n)); }
      const pk = Math.max(...env); let on = env.findIndex((v) => v > 0.25 * pk); if (on < 0) on = 0;
      let onsets = 0, armed = true; for (let i = 0; i < env.length; i++) { if (env[i] > 0.3 * pk && armed) { onsets++; armed = false; } if (env[i] < 0.1 * pk) armed = true; }
      const want = r.len[1], seg = env.slice(on, on + Math.round(want * 100)), tail = seg.slice(Math.round(want * 50));
      const ring = tail.length ? tail.reduce((a, b) => a + b, 0) / tail.length / pk : 0;
      cands.push({ f, on: on * 0.01, onsets, ring, pk, onsetsEarly: onsets });
    }
    const single = ["jg-twang", "jg-taiko", "jg-hyoshigi", "jg-scream", "jg-stump", "jg-gravel"].includes(r.id);
    cands.sort((a, b) => single ? (a.onsets - b.onsets) || (b.ring - a.ring) : b.ring - a.ring);
    const take = cands.slice(0, 3), files = [];
    mkdirSync(`assets/sfx/ai/${r.id}`, { recursive: true });
    take.forEach((c, i) => {
      const len = r.len[1], name = `${r.id}/${r.id}-0${i + 1}.wav`;
      execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${dir}/${c.f}`, "-af", `atrim=start=${c.on.toFixed(3)}:duration=${len},asetpts=PTS-STARTPTS,afade=t=in:d=0.001,afade=t=out:st=${(len - 0.05).toFixed(3)}:d=0.05,loudnorm=I=-16:TP=-1:LRA=11,alimiter=limit=0.89`, "-ar", "44100", "-ac", "1", "-c:a", "pcm_s16le", `assets/sfx/ai/${name}`]);
      files.push(name); notes.push(`${r.id} take ${i + 1} = ${c.f} onset ${c.on.toFixed(2)} onsets ${c.onsets} ring ${c.ring.toFixed(2)}`);
    });
    const e = { id: r.id, kind: "sfx", files, gain: r.gain, tags: r.tags, durationSec: r.len[1], prompt: r.prompts, model: "stable-audio-3-small-sfx (sa3.cpp GGUF F16, 8 steps)", license: "Stability AI Community License (free for organisations under $1M total annual revenue; register commercial use with Stability AI)", replaces: null, note: "picked by measured onset count + ring (Claude cannot hear)" };
    const k = mj.sounds.findIndex((s) => s.id === r.id); if (k >= 0) mj.sounds[k] = e; else mj.sounds.push(e);
  }
  writeFileSync(mp, JSON.stringify(mj));
  console.log(notes.join("\n")); process.exit(0);
}
const [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const DUR = TJ.end, C = TJ.cues, TR = TJ.trim, LAST = C.black[0];
const MUS = man("assets/music/ai/manifest.json"), SFX = man("assets/sfx/ai/manifest.json"), CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds, missing = [];
const find = (id, k = 0) => {
  let m = MUS.find((s) => s.id === id), base = "assets/music/ai/";
  if (!m) { m = SFX.find((s) => s.id === id); base = "assets/sfx/ai/"; }
  if (!m && CAT[id]) { m = { files: CAT[id].files }; base = "assets/sfx/"; }
  if (!m || !m.files?.length) { if (!missing.includes(id)) missing.push(id); return null; }
  return (m.base || base) + m.files[k % m.files.length];
};
// ---- lines
const LINE = {}, ORDER = [], AT = Object.fromEntries(TJ.lines);
for (const [id, spk, text] of LJ.lines) { const at = AT[id], d = dur(`${OUT}/vo/${id}.wav`) - (TR[id] ?? 0); LINE[id] = { id, spk, text, at, end: at + d }; ORDER.push(id); }
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const FX = { L04: "lowpass=f=2500,aecho=0.8:0.6:70|130:0.3|0.18,", L14: "lowpass=f=3000," };   // L04 far behind water; L14 through the door gap
for (const id of ORDER) { const trim = TR[id] ? `atrim=start=${TR[id]},asetpts=PTS-STARTPTS,` : ""; add(`${OUT}/vo/${id}.wav`, LINE[id].at, id === "L04" ? 0.79 : 1.0, trim + (FX[id] || "")); }
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
// score bed over [a,b]: looped, faded; gap level in gaps, x ratio under speech (music 0.64, falls 0.24)
const M = (id, a, b, gap = 0.7, fi = 0.3, fo = 0.4, take = 0, extra = "", ratio = 0.64) => {
  const sp = speech(a, b), g = sp.length ? `volume='if(gt(${sp.join("+")},0),${(gap * ratio).toFixed(3)},${gap})':eval=frame,` : `volume=${gap},`;
  add(find(id, take), a, 1, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${extra}${g}`);
};
const one = (id, t, g = 0.8, len = 3, k = 0, extra = "", fo = 0.3) => { add(find(id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},${extra}`); };
const win = (id, [a, b], g, k = 0, extra = "", fo = 0.15) => add(find(id, k), a, g, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=0.08,afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${extra}`);
// ---- THE TWANG: jg-twang take 0 full / 1 soft (-8 dB) / 2 faint (-16 dB); fallback cl-bend's first note trimmed to 1.5 s
const TW = { full: [0, 1.0], soft: [1, 0.4], faint: [2, 0.16] };
const twang = (t, lv) => {
  const [k, g] = TW[lv], tail = Math.abs(t - LAST) < 0.01 ? DUR - t : 1.5;
  if (find("jg-twang")) one("jg-twang", t, g, tail, k, "", Math.min(0.4, tail * 0.5)); else one("cl-bend", t, g * 0.9, tail, 0, "", Math.min(0.4, tail * 0.5));
};
// ---- sfx cues
const R = {
  pulse: (t) => one("cl-high", t, 0.4, 0.5, 0, "", 0.2), high_string_pulse: () => {},
  thread_creak: (w) => win("jg-wire", w, 0.35, 0), thread_groan: (w) => win("jg-wire", w, 0.5, 1),
  run_steps: (t) => one("step-grass", t, 0.7, 0.4, Math.round(t * 10), "", 0.05),
  breath_father: (w) => win("dr-breath", w, 0.35, 0, "lowpass=f=2500,"), breath_girl: (w) => win("bb-breath", w, 0.3, 1, "highpass=f=400,"),
  kneel_rock: (t) => { one("thud-soft", t, 0.7, 0.6); one("jg-gravel", t + 0.02, 0.3, 0.8, 2); },
  splash_legs: (t) => one("swim-splash", t, 0.7, 1.4, 0),
  scream_girl: (t) => { if (find("jg-scream")) one("jg-scream", t, 0.9, 1.0, t > 30 ? 1 : 0, "", 0.15); else { one("bb-breath", t, 0.6, 0.6, 0); one("bs-shriek", t + 0.1, 0.32, 0.9, 0, "asetrate=44100*1.25,aresample=44100,", 0.2); } },
  axe_plop: (t) => one("drip", t, 0.9, 0.8, 0, "asetrate=44100*0.7,aresample=44100,"),
  drum_pulse: () => {}, music_out: () => {}, black: () => {},
  stump_rip: (t) => one("jg-stump", t, 0.9, 1.5, 0),
  stones_crash: (t) => { one("branch-snap", t, 0.8, 0.5, 0); one("jg-gravel", t + 0.05, 0.7, 1.4, 0); },
  taiko_hit: (t) => { if (find("jg-taiko")) one("jg-taiko", t, 0.95, 2.4, 0, "", 0.6); else one("dundun", t, 0.8, 1.4, 0, "", 0.5); },
  stump_splash: (t) => one("car-lake-impact", t, 0.6, 1.2, 0, "lowpass=f=3500,", 0.3),
  shakuhachi_low: (t) => one("hs-shakuhachi", t, 0.4, 2.4, 0, "afade=t=in:d=0.3,", 0.5),
  hand_under: (t) => one("swim-splash", t, 0.2, 0.7, 2, "lowpass=f=2500,", 0.3),
  birds_far: (w) => win("vl-m-morning", w, 0.12, 0, "lowpass=f=5000,", 0.5),
  pole_dips: (t) => one("swim-splash", t, 0.22, 0.8, 3, "lowpass=f=2500,", 0.3),
  water_rush: (t) => one("swim-splash", t, 0.45, 1.5, 4, "", 0.5),
  koto_note: (t) => one("cl-bend", t, 0.6, 2.2, 0, "", 0.8),
  wet_slide: (t) => one("swim-splash", t, 0.25, 1.2, 5, "lowpass=f=2000,", 0.4),
  warm_koto: () => {},
  chopsticks_clack: (t) => { one("fingertip-catch", t, 0.7, 0.4, 0, "", 0.05); one("fingertip-catch", t + 0.09, 0.45, 0.3, 0, "highpass=f=800,", 0.05); },
  thread_scrape: (w) => win("jg-wire", w, 0.22, 0, "highpass=f=1200,"),
  strings_night2: () => {}, futon_rustle: (t) => one("dr-mattress-creak", t, 0.5, 1.3, 0, "", 0.3),
  woodblock_tick: (t) => { if (find("jg-hyoshigi")) one("jg-hyoshigi", t, 0.8, 0.5, 0, "", 0.1); else one("clock-tick", t, 0.8, 0.4, 0, "", 0.05); },
  low_strings_creep: () => {}, biwa_sting: (t) => one("hs-biwa-scrape", t, 0.9, 3.0, 0, "", 0.8),
  lamp_out: (t) => one("snuff", t, 0.8, 0.8, 0, "", 0.1),
  tatami_drag: (w) => win("jg-tatami", w, 0.8, 0), breath_scramble: (w) => win("dr-breath", w, 0.3, 2, "highpass=f=300,"),
  axe_chop: (t) => one("chop", t, 0.9, 1.0, 0, "", 0.2), cord_click: (t) => one("kenney/switch", t, 0.7, 0.3, 0, "", 0.05),
  relief_string: () => {}, drip: (t) => one("drip", t, 0.6, 0.9, Math.round(t * 3), "", 0.3),
  drop_on_wrist: (t) => one("hr-drip-drain", t + 0.02, 0.35, 0.8, 0, "lowpass=f=3000,", 0.3),
  soft_koto: () => {}, lamp_swing_creak: (t) => one("wood-door-creak", t, 0.6, 1.6, 0, "", 0.4),
  twang: null, falls: null,
};
const cueRows = [];
const track = (id, ts, fn) => { const u0 = ins.length; for (const t of ts) fn(t); const fl = [...new Set(ins.slice(u0).filter((x, i, a) => a[i - 1] === "-i"))]; cueRows.push([id, JSON.stringify(ts), fl.join(" + ") || "(score bed)"]); };
for (const [id, ts] of Object.entries(C)) {
  if (id === "_about" || id === "falls") continue;
  if (id === "twang") { const u0 = ins.length; for (const [t, lv] of ts) twang(t, lv); cueRows.push([id, ts.map(([t, l]) => `${t}:${l}`).join(" "), [...new Set(ins.slice(u0).filter((x, i, a) => a[i - 1] === "-i"))].join(" + ")]); continue; }
  if (!(id in R)) throw new Error("no recipe for cue " + id);
  if (R[id]) track(id, ts, R[id]);
}
// ---- falls: close white-water roar 0-36.6 (0.06 under a voice, 0.25 in gaps), fades out into the dawn
for (const [a, b] of C.falls) { const u0 = ins.length; M("jg-falls", a, b, 0.25, 0.05, 1.2, 0, "", 0.24); if (find("jg-falls") === null) { missing.push("falls fallback"); } cueRows.push(["falls", `${a}-${b}`, ins[ins.length - 1]]); void u0; }
// ---- score (STORY sound column + SLICES danger beats). Music-outs keep one held low string (>= -40 dBFS).
M("hs-low-strings", 0, 17.5, 0.7, 0.05, 0.4, 0); M("cl-koto", 0, 17.5, 0.6, 0.05, 0.4, 0);            // 1-9 low koto + low strings
M("cl-pulse", 10.85, 12.35, 0.85, 0.05, 0.1, 0);                                                      // 7 drum pulse
M("hs-low-strings", 17.5, 19.25, 0.55, 0.4, 0.3, 1);                                                  // 10 MUSIC OUT: the held low string only, under falls + breaths
M("dr-strings", 19.25, 21.45, 0.5, 0.3, 0.2, 0);                                                      // 11 low strings return
M("yo-morning", 21.45, 36.6, 0.6, 0.6, 1.0, 0); M("hs-shakuhachi", 23.85, 36.6, 0.55, 0.8, 1.0, 1);  // 12-17 low shakuhachi, dawn: shakuhachi + strings
M("yo-lamp", 36.6, 44.5, 0.75, 0.6, 0.4, 0);                                                          // 18-20 warm koto low
M("yo-uneasy", 44.5, 47.5, 0.65, 0.4, 0.3, 0);                                                        // 21 uneasy
M("dr-strings", 47.5, 59.7, 0.6, 0.4, 0.3, 0);                                                        // 22-25 strings, night
M("hs-low-strings", 59.7, 64.15, 0.65, 0.8, 0.1, 0);                                                  // 26-27 low strings creep
M("hs-low-strings", 64.15, 66.75, 0.6, 0.1, 0.1, 1);                                                  // 28-29 after the biwa sting
M("cl-pulse", 66.75, 71.75, 0.9, 0.05, 0.2, 1); M("hs-low-strings", 66.75, 71.75, 0.5, 0.05, 0.2, 0);  // 30-31 taiko pulse under the drag
M("cl-rise", 71.9, 76.65, 0.35, 0.8, 0.5, 0);                                                         // 32-33 relief string, thin
M("hs-low-strings", 76.65, 79.05, 0.5, 0.5, 0.5, 1);                                                  // 34 MUSIC OUT: the held low string + the drip
M("hs-low-strings", 79.05, 81.9, 0.5, 0.5, 0.2, 0);                                                   // 35
M("yo-calm", 81.85, 92.75, 0.55, 0.4, 0.35, 0);                                                       // 36-39 soft koto, stops on the last TWANG
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},alimiter=limit=0.45:attack=3:release=60:level=false,loudnorm=I=-14:TP=-2.0,apad=pad_dur=1[out]`, "-map", "[out]", "-t", DUR.toFixed(2), "-ar", "44100", "-ac", "1", mixPath], { maxBuffer: 1 << 28 });
// the loudnorm stage can end up to 0.1 s short: pad with silence and cut to END exactly
execFileSync("ffmpeg", ["-v", "error", "-y", "-i", mixPath, "-af", "apad=pad_dur=1", "-t", DUR.toFixed(2), "-ar", "44100", "-ac", "1", mixPath + ".tmp.wav"]); copyFileSync(mixPath + ".tmp.wav", mixPath);
console.log("mix", mixPath, `${dur(mixPath).toFixed(2)} s`, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
console.log("\nCUES (id, times, files)"); for (const r of cueRows) console.log(" ", r.join(" | "));
console.log("\nLINES (id, speaker, at, end)"); for (const id of ORDER) { const l = LINE[id]; console.log(" ", id, l.spk, l.at.toFixed(2), l.end.toFixed(2), TR[id] ? `trim ${TR[id]}` : "", FX[id] ? "fx" : ""); }
// ---- checks
const SR = 8000, x = pcm(mixPath), W = 0.5, rows = [];
for (let t = 0; t + W <= 92.7 + 1e-6; t += W) { let s = 0; for (let i = Math.round(t * SR); i < Math.round((t + W) * SR); i++) s += x[i] * x[i]; rows.push([t, db(Math.sqrt(s / (W * SR)))]); }
const outs = C.music_out, inOut = (t) => outs.some(([a, b]) => t + W > a && t < b);
const minW = rows.filter(([t]) => !inOut(t)).reduce((m, r) => (r[1] < m.db ? { db: r[1], t: r[0] } : m), { db: 99, t: 0 });
const lows = rows.filter(([t, d]) => d < -45), outRows = rows.filter(([t]) => inOut(t));
console.log(`\nRMS ${W} s windows 0.0-92.7: minimum outside the music-outs = ${minW.db.toFixed(1)} dBFS at ${minW.t.toFixed(1)} s; windows below -45: ${lows.length ? lows.map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(1)}`).join(" ") : "none"}`);
console.log(`music-outs ${JSON.stringify(outs)}: min ${Math.min(...outRows.map((r) => r[1])).toFixed(1)} dBFS (needs >= -40)`);
const tailRows = []; for (let t = LAST; t + 0.1 <= DUR + 1e-6; t += 0.1) { let s = 0; for (let i = Math.round(t * SR); i < Math.round((t + 0.1) * SR); i++) s += x[i] * x[i]; tailRows.push(db(Math.sqrt(s / (0.1 * SR))).toFixed(0)); }
console.log(`tail from ${LAST} in 0.1 s RMS dBFS: ${tailRows.join(" ")}; last 50 ms peak ${db(Math.max(...x.slice(Math.round((DUR - 0.05) * SR)).map(Math.abs))).toFixed(1)} dBFS`);
const vend = (id) => { const v = pcm(`${OUT}/vo/${id}.wav`, TR[id] ? ["-af", `atrim=start=${TR[id]},asetpts=PTS-STARTPTS`] : []), n = Math.round(0.02 * SR); let last = 0; for (let i = 0; i + n <= v.length; i += n) { let s = 0; for (let j = i; j < i + n; j++) s += v[j] * v[j]; if (db(Math.sqrt(s / n)) > -45) last = i + n; } return last / SR; };
let vfail = 0;
for (let i = 0; i < ORDER.length; i++) {
  const a = LINE[ORDER[i]], nx = ORDER.slice(i + 1).map((q) => LINE[q]).find((q) => q.spk === a.spk), any = LINE[ORDER[i + 1]];
  a.act = a.at + vend(a.id);
  if (nx && nx.at - a.act < 0.15) { vfail++; console.log(`VOICE OVERLAP ${a.id} voiced end ${a.act.toFixed(2)} -> ${nx.id} at ${nx.at.toFixed(2)}`); }
  if (any && any.at < a.act) { vfail++; console.log(`TWO VOICES ${a.id} voiced end ${a.act.toFixed(2)} > ${any.id} at ${any.at.toFixed(2)}`); }
}
console.log(`voices: ${vfail ? vfail + " problems" : "every line's voiced end + 0.15 s is before the next line of the same speaker; never two voices at once"}`);
const eb = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, sum = eb.slice(eb.lastIndexOf("Summary:"));
console.log("loudness:", (sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], "LUFS; true peak:", (sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1], "dBTP (limit -1.5)");
