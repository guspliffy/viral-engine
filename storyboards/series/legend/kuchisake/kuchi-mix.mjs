// Sound mix for the Kuchisake-onna: voices + score + sfx -> out/legend-kuchisake/mix.wav (1x). Pattern = kishi-mix.mjs.
//   node storyboards/series/legend/kuchisake/kuchi-mix.mjs [out/legend-kuchisake/mix.wav]
// Times come from timing.json (shots, lines, trim, cues). Voices 1.0 (L05 / L23 cut by their trim); L22 + L24 through the paper
// door (light lowpass); the whispered counts (L16 L18 L20 L21) stay close and dry. Score 0.45 under speech, 0.7 in gaps
// (the M() helper ducks to 0.64 x gap), master loudnorm I=-14 TP=-1.5. Music runs 0.00 -> END with no silent gap: a quiet
// night-cricket bed + the low string drone carry the planned silences (shot 13 "average", after "nine"); real SNIP + CLICK.
// Prints the cue table, the line table and the checks (RMS per 0.5 s window, voice end + 0.15 s, true peak).
import { readFileSync, mkdirSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), LJ = JSON.parse(readFileSync(D + "lines.json", "utf8"));
const OUT = "out/legend-kuchisake", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true });
const DUR = TJ.end, S = Object.fromEntries(TJ.shots.map((s) => [s.shot, s.t0])), C = TJ.cues, TR = TJ.trim;
const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("assets/music/ai/manifest.json"), SFX = man("assets/sfx/ai/manifest.json"), CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds, missing = [], used = [];
const find = (id, k = 0) => {
  let m = MUS.find((s) => s.id === id), base = "assets/music/ai/";
  if (!m) { m = SFX.find((s) => s.id === id); base = "assets/sfx/ai/"; }
  if (!m && CAT[id]) { m = { files: CAT[id].files }; base = "assets/sfx/"; }
  if (!m || !m.files?.length) { if (!missing.includes(id)) missing.push(id); return null; }
  return (m.base || base) + m.files[k % m.files.length];
};
const dur = (p) => parseFloat(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" }));
// ---- lines: at (trimmed wav start), end, speaker
const LINE = {}, ORDER = [];
for (const [id, spk, text] of LJ.lines) {
  const at = Object.fromEntries(TJ.lines)[id], d = dur(`${OUT}/vo/${id}.wav`) - (TR[id] ?? 0);
  LINE[id] = { id, spk, text, at, end: at + d }; ORDER.push(id);
}
const ins = [], f = [], log = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
// ---- voices
for (const id of ORDER) {
  const ln = LINE[id], trim = TR[id] ? `atrim=start=${TR[id]},asetpts=PTS-STARTPTS,` : "";
  const door = id === "L22" || id === "L24" ? "lowpass=f=3000," : "";   // through the paper door
  add(`${OUT}/vo/${id}.wav`, ln.at, 1.0, trim + door);
}
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
// score bed over [a,b]: looped, faded, 0.64 x gap under speech
const M = (id, a, b, gap = 0.7, fi = 0.3, fo = 0.4, take = 0, extra = "") => {
  const sp = speech(a, b), g = sp.length ? `volume='if(gt(${sp.join("+")},0),${(gap * 0.64).toFixed(2)},${gap})':eval=frame,` : `volume=${gap},`;
  add(find(id, take), a, 1, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${extra}${g}`);
};
const one = (id, t, g = 0.8, len = 3, k = 0, extra = "", fo = 0.3) => { add(find(id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},${extra}`); };
const lp = (id, a, b, g, k = 0, extra = "") => add(find(id, k), a, g, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=0.4,afade=t=out:st=${Math.max(0, b - a - 0.4).toFixed(2)}:d=0.4,${extra}`);
// ---- sfx cues (timing.json cues): each id -> a recipe of layers; printed in the cue table
const R = {
  SNIP: (t) => { one("bb-snip", t, 1.0, 0.6, 0, "", 0.1); one("cg-iron-ting", t, 0.22, 1.4, 0, "highpass=f=1500,", 0.5); },
  snip_far: (t) => one("bb-snip", t, 0.4, 0.6, 0, "lowpass=f=3500,aecho=0.7:0.5:90:0.25,", 0.1),
  CLICK: (t) => { one("tk-tik", t, 1.0, 0.3, 0, "", 0.05); one("hr-plastic-click", t, 0.45, 0.3, 0, "", 0.05); },
  slam_box: (t) => { one("door-slam", t, 0.55, 1.3, 0, "highpass=f=350,"); one("hit-glass", t + 0.02, 0.6, 1.0); },
  coin: (t) => one("coin-jar", t, 0.7, 0.6),
  dial: (t) => one("hr-dial", t, 0.8, 1.2),
  glass_press: (t) => { one("put-down-glass", t, 0.7, 0.8); one("dr-breath", t + 0.1, 0.35, 1.6, 1, "lowpass=f=1500,"); },
  throw: (t) => one("sand-throw", t - 0.1, 0.55, 1.0),
  candies_clatter: (t) => { one("ks-beads", t, 0.9, 1.5); one("pearls-rattle", t + 0.1, 0.35, 1.6); },
  slam_door: (t) => one("door-slam", t, 1.0, 1.5),
  bar: (t) => one("ks-bar", t, 0.75, 1.2),
  cord_pull: (t) => { one("hr-plastic-click", t, 0.55, 0.3, 0, "lowpass=f=3000,", 0.05); one("put-down", t, 0.4, 0.4, 0, "", 0.1); },
  click_wood: (t) => one("tk-tik", t, 0.6, 0.3, 0, "lowpass=f=2500,", 0.05),
  black: (t) => one("cg-iron-ting", t, 0.3, DUR - t, 0, "", 0.3),            // the SNIP's ring over the black
  candy_in_palm: (t) => one("tk-tik", t, 0.35, 0.3, 0, "lowpass=f=3500,", 0.05),
};
const cueRows = [];
for (const [id, ts] of Object.entries(C)) {
  if (id === "_about") continue;
  const u0 = ins.length;
  for (const t of ts) { if (!R[id]) throw new Error("no recipe for cue " + id); R[id](t); }
  const files = [...new Set(ins.slice(u0).filter((x, i, a) => a[i - 1] === "-i"))];
  cueRows.push([id, ts.join(" "), files.join(" + ")]);
}
// ---- bed: night crickets through a paper-walled street, all the way (no silent gap)
lp("hs-crickets", 0, 87.4, 0.16);
// ---- score (STORY sound column; shot times from timing.json)
M("hs-low-strings", 0, S[7], 0.7, 0.05, 0.05, 0);                                     // 1-6 low strings from 0.0
M("cl-koto", 0, S[5] + 0.3, 0.6, 0.05, 0.4, 0);                                       // 1-4 low koto
one("cl-high", S[2], 0.45, 2.6, 0, "", 0.6);                                          // 2 one high string at the mask
M("cl-pulse", S[5], S[7], 0.85, 0.05, 0.05, 0); M("st-build-pulse", S[5], S[7], 0.55, 0.05, 0.05, 0);  // 5-6 taiko pulse on the run
M("dr-strings", S[7], S[8], 0.55, 0.25, 0.05, 0);                                     // 7 drop to one string
one("bb-sting", S[8], 0.5, 2.6, 0, "", 0.6);                                           // 8 sting, then soft
M("hs-low-strings", S[8] + 0.6, S[11], 0.5, 0.5, 0.1, 1);                             // 8-10 soft
one("cl-rise", S[10], 0.7, S[11] - S[10] + 0.3, 0, "afade=t=in:d=1.0,", 0.1);         // 10 string climbs
one("cl-bend", S[11] - 0.05, 0.95, 3.2, 0, "", 0.8); one("ax-brass", S[11], 0.5, 3.0, 0, "lowpass=f=1400,", 0.8);  // 11 koto stab + low brass
M("hs-low-strings", S[11] + 1.2, S[13], 0.6, 0.6, 0.05, 0);                           // 11-12 low strings under the cut
//                                                                                      13 MUSIC STOPS (bed + voice only)
M("hs-low-strings", S[14], S[17], 0.5, 0.3, 0.4, 1); one("cl-high", S[14], 0.35, 3.0, 1, "", 0.8);  // 14-16 one held string
M("cl-rise", S[17], S[20], 0.5, 0.6, 0.4, 0); M("dr-strings", S[17], S[20], 0.45, 0.8, 0.4, 1);     // 17-19 held low, barely rising
M("cl-pulse", S[20] + 1.0, S[22], 0.7, 0.4, 0.05, 0);                                  // 20-21 the pulse starts at the candies
M("cl-pulse", S[22], S[26], 0.9, 0.05, 0.05, 0); M("st-build-pulse", S[22], S[26], 0.65, 0.05, 0.05, 0);  // 22-25 taiko + count
M("cl-strings", S[23], S[26], 0.6, 0.8, 0.05, 0); M("cl-swell", S[24], S[26], 0.55, 0.8, 0.05, 0);       // 23-25 building to the slam
M("yo-lamp", S[27], C.CLICK[2] + 0.2, 0.75, 0.6, 0.15, 0);                             // 27 warm koto relief
M("hs-low-strings", C.CLICK[2], S[29], 0.14, 0.15, 0.3, 1);                             // 28 click, then silence: the held low string only, very low
M("hs-low-strings", S[29], S[33], 0.4, 0.8, 0.4, 1);                                    // 29-32 music out: the low string alone, rising a little
one("cl-rise", S[30], 0.5, 3.0, 1, "", 0.6);                                            // 30 one high note, the shadow slides in
M("cl-high", S[31], S[33], 0.55, 0.8, 0.4, 1);                                           // 31-32 thin and cold
M("dr-strings", S[33], 87.4, 0.6, 0.5, 0.05, 0);                                        // 33-34 one held string, cut with the SNIP
one("cl-rise", S[34], 0.6, 87.4 - S[34], 0, "afade=t=in:d=1.0,", 0.05);                 // 34 rising to the SNIP
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "1", mixPath], { maxBuffer: 1 << 28 });
console.log("mix", mixPath, `${dur(mixPath).toFixed(2)} s`, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
// ---- tables
console.log("\nCUES (id, times, files)"); for (const r of cueRows) console.log(" ", r.join(" | "));
console.log("\nLINES (id, speaker, at, end)"); for (const id of ORDER) { const l = LINE[id]; console.log(" ", id, l.spk, l.at.toFixed(2), l.end.toFixed(2), TR[id] ? `trim ${TR[id]}` : "", l.id === "L22" || l.id === "L24" ? "door" : ""); }
// ---- checks
const pcm = (p, extra = []) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...extra, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], { maxBuffer: 1 << 28 }); return new Float32Array(b.buffer, b.byteOffset, b.length / 4); };
const SR = 8000, x = pcm(mixPath), db = (v) => 20 * Math.log10(Math.max(v, 1e-9)), win = 0.5;
let minW; const rows = [];
for (let t = 0; t + win <= 87.4 + 1e-6; t += win) { let s = 0; for (let i = Math.round(t * SR); i < Math.round((t + win) * SR); i++) s += x[i] * x[i]; const d = db(Math.sqrt(s / (win * SR))); rows.push([t, d]); }
const lows = rows.filter(([, d]) => d < -45), inSil = (t) => t >= 70.1 - 0.5 && t < 71.5;
const planned = rows.filter(([t]) => t >= 70.1 - 0.01 && t + win <= 71.5 + 0.01);
minW = rows.filter(([t]) => !inSil(t)).reduce((m, r) => (r[1] < m.db ? { db: r[1], t: r[0] } : m), { db: 99, t: 0 });
console.log(`\nRMS ${win} s windows 0.0-87.4: minimum outside 70.1-71.5 = ${minW.db.toFixed(1)} dBFS at ${minW.t.toFixed(1)} s; windows below -45: ${lows.length ? lows.map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(1)}`).join(" ") : "none"}`);
console.log(`planned silence 70.1-71.5: ${planned.map(([t, d]) => `${t.toFixed(1)}:${d.toFixed(1)}`).join(" ")} (needs >= -40)`);
// voice ends: last 20 ms block above -45 dBFS in the (trimmed) wav, + 0.15 s before the next line of the same speaker
const vend = (id) => { const v = pcm(`${OUT}/vo/${id}.wav`, TR[id] ? ["-af", `atrim=start=${TR[id]},asetpts=PTS-STARTPTS`] : []), n = Math.round(0.02 * SR); let last = 0; for (let i = 0; i + n <= v.length; i += n) { let s = 0; for (let j = i; j < i + n; j++) s += v[j] * v[j]; if (db(Math.sqrt(s / n)) > -45) last = i + n; } return last / SR; };
let vfail = 0;
for (let i = 0; i < ORDER.length; i++) {
  const a = LINE[ORDER[i]], nx = ORDER.slice(i + 1).map((q) => LINE[q]).find((q) => q.spk === a.spk);
  a.act = a.at + vend(a.id);
  if (nx) { const gap = nx.at - a.act; if (gap < 0.15) { vfail++; console.log(`VOICE OVERLAP ${a.id} voiced end ${a.act.toFixed(2)} -> ${nx.id} at ${nx.at.toFixed(2)} (gap ${gap.toFixed(2)})`); } }
}
console.log(`voices: ${vfail ? vfail + " same-speaker gaps under 0.15 s" : "every line's voiced end + 0.15 s is before the next line of the same speaker"}`);
const eb = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const sum = eb.slice(eb.lastIndexOf("Summary:"));
console.log("loudness:", (sum.match(/I:\s+(-?[\d.]+) LUFS/) || [])[1], "LUFS; true peak:", (sum.match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1], "dBTP (limit -1.5)");
