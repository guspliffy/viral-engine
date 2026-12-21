// Sound mix for the Kishi: voices (line times from board.mjs = timing.json) + score + sfx -> out/legend-kishi/mix.wav (1x). Pattern = adze-mix.mjs.
//   node storyboards/series/legend/kishi/kishi-mix.mjs [out/legend-kishi/mix.wav]
// Score 0.45 under speech, 0.7 in gaps; voices 1.0; master loudnorm I=-14 TP=-1.5. Cues = STORY.md sound column. Missing sounds are listed and skipped.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, ORDER, T } from "./board.mjs";
const OUT = "out/legend-kishi", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (p) => JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("assets/music/ai/manifest.json"), SFX = man("assets/sfx/ai/manifest.json"), CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds, missing = [];
const find = (id, k = 0) => {
  let m = MUS.find((s) => s.id === id), base = "assets/music/ai/";
  if (!m) { m = SFX.find((s) => s.id === id); base = "assets/sfx/ai/"; }
  if (!m && CAT[id]) { m = { files: CAT[id].files }; base = "assets/sfx/"; }
  if (!m || !m.files?.length) { if (!missing.includes(id)) missing.push(id); return null; }
  return (m.base || base) + m.files[k % m.files.length];
};
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const nw = (w) => w.toLowerCase().replace(/[^a-z0-9']/g, "");
const WD = (id, w) => { const ln = LINE[id], x = ln.words.find((q) => nw(q[0]).startsWith(nw(w))); if (!x) throw new Error("no word " + w + " in " + id); return ln.at + x[1]; };
const WE = (id, w) => { const ln = LINE[id], x = ln.words.find((q) => nw(q[0]).startsWith(nw(w))); return ln.at + x[2]; };
// ---- voices (L27 through the door: muffled)
for (const ln of Object.values(LINE)) add(`${OUT}/vo/${ln.id}.wav`, ln.at, 1.0, ln.id === "L27" ? "lowpass=f=2600,aecho=0.8:0.5:30:0.2," : "");
const speech = (a, b) => ORDER.map((id) => LINE[id]).filter((l) => l.end > a && l.at < b).map((l) => `between(t,${(l.at - a - 0.05).toFixed(2)},${(l.end - a + 0.05).toFixed(2)})`);
const M = (id, a, b, gap = 0.7, fi = 0.3, fo = 0.4, take = 0, alt = null) => {
  const sp = speech(a, b), g = sp.length ? `volume='if(gt(${sp.join("+")},0),${(gap * 0.64).toFixed(2)},${gap})':eval=frame,` : `volume=${gap},`;
  const file = find(id, take) ?? (alt ? find(alt, take) : null);
  add(file, a, 1, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, b - a - fo).toFixed(2)}:d=${fo},${g}`);
};
const one = (id, t, g = 0.8, len = 3, k = 0, extra = "") => add(find(id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - 0.3)}:d=0.3,${extra}`);
const lp = (id, a, b, g, k = 0, extra = "") => add(find(id, k), a, g, `aloop=loop=-1:size=2e9,atrim=0:${(b - a).toFixed(2)},afade=t=in:d=0.4,afade=t=out:st=${Math.max(0, b - a - 0.4).toFixed(2)}:d=0.4,${extra}`);
// ---- beds
lp("night-insects", 0, 26.32, 0.18); lp("night-insects", 43.61, 80.26, 0.2); lp("night-insects", 84.84, DUR, 0.14, 0, "lowpass=f=3000,");
lp("campfire-crackle", 0, T[9], 0.3); lp("campfire-crackle", T[10], T[14], 0.22, 1, "lowpass=f=4000,"); lp("campfire-crackle", T[25], DUR, 0.16, 1, "lowpass=f=3000,");
// ---- score (STORY sound column)
M("ks-likembe-hush", 0, WE("L06", "goodnight") + 0.2, 0.6, 0.05, 0.25, 0, "orchestra-suspense");       // 1-6: low strings + likembe, hushed; out after "Goodnight"
one("ks-hens", T[4] + 0.3, 0.35, 1.5);
one("dr-breath", 4.4, 0.5, 1.0, 1, "lowpass=f=1500,"); one("wl-sting", 6.5, 0.35, 2.2, 0, "lowpass=f=1200,"); one("dr-strings", 8.55, 0.35, 1.6, 0, "highpass=f=500,");   // FIX-OPEN: the eye in shot 2, the eyes behind her in 3, the sister's fear in 4                                                                     // 4: the hen in the sister's arms
one("dr-strings", T[7], 0.45, 2.0);                                                                        // 7: one high string
one("dr-breath", T[8] + 0.6, 0.45, 1.2, 0, "lowpass=f=1800,");                                           // 8: breath in the hair
one("ks-hyena-far", WD("L08", "none") - 1.2, 0.45, 3.0); M("orchestra-suspense", T[9], T[10], 0.4);       // 9: far whoop, strings low
M("ks-likembe-creep", T[10], T[13], 0.6, 0.4, 0.05, 0, "orchestra-suspense");                            // 10-12 uneasy likembe, strings creep; stops dead at 13
one("wl-sting", T[13] + 1.9, 0.45, 3.0, 0, "lowpass=f=900,");                                            // 13: one low brass swell
M("ks-drum-build", T[14], T[18], 0.6, 0.6, 0.3, 0, "st-build-pulse");                                     // 14-17 drums under strings, building
lp("night-insects", T[18], T[19], 0.45);                                                                   // 18: silence, crickets
one("ks-beads", T[19] + 0.15, 0.85, 2.5);                                                                  // 19: beads clatter
M("dr-strings", T[20], T[21], 0.35, 0.3, 0.2);
one("wl-sting", T[21] + 0.1, 0.6, 3.4);                                                                    // 21: strings shriek, held
one("wl-hit", T[22] + 0.05, 0.8, 2.5); one("ks-hyena-laugh", T[22] + 0.9, 0.9, 3.4);                      // 22: hyena laugh, orchestra hit
M("wl-chase", T[23], T[25], 0.75, 0.05, 0.2);                                                              // 23-24 fast drums
one("ks-cloth-rip", WD("L25", "caught"), 0.9, 1.5);                                                        // 24: cloth rip
one("door-slam", T[25] + 1.55, 1.0, 1.5); one("ks-bar", T[25] + 1.6, 0.7, 1.2);                            // 25: slam
//                                                                                                           26: silence (fire only)
M("ks-door-dread", T[27], T[28], 0.45, 0.6, 0.3, 0, "orchestra-suspense");                                // 27: under the voice through wood
one("dr-strings", T[28], 0.5, 3.3, 1, "afade=t=in:d=1.5,");                                              // 28: one string, rising
one("wl-sting", T[29] + 0.2, 0.3, 3.4, 1, "highpass=f=600,");                                            // 29: one high note
one("ks-hyena-laugh", WE("L30", "goodnight") + 0.02, 0.9, DUR - WE("L30", "goodnight") - 0.02, 1, "afade=t=in:d=0.03,"); // 30: the laugh starts and is cut
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", mixPath]);
console.log("mix", mixPath, `${DUR.toFixed(2)} s`, "inputs", k, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
