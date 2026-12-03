// The sound mix for heist-rio draft 1: voices at the FIXED line starts + Sol's tango score (SOL-MUSIC.md cue sheet, mapped to
// board shots) + sfx at the SHOT-SPEC.md SOUND times (board seconds, 1x).
//   node storyboards/series/crime/heist-rio/hr-mix.mjs out/heist-rio/mix.wav
// Take picks for rough draft 1 = take 1 (Claude can't hear); Jonny judges by ear and picks cards in sound/SOUNDS.md.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE } from "../../../../tools/svg2d/scenes/heist-rio.mjs";
const OUT = "out/heist-rio", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => JSON.parse(readFileSync(`assets/${d}/ai/manifest.json`, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("music"), SFX = man("sfx"), missing = [];
const find = (arr, dir, id, k = 0) => { const m = arr.find((s) => s.id === id); if (!m || !m.files.length) { if (!missing.includes(id)) missing.push(id); return null; } return `assets/${dir}/ai/${m.files[k % m.files.length]}`; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25) => { if (t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},`); };
const S = (id) => TIMELINE.find((s) => s.id === String(id)).at;
// ---- voices (fixed starts)
for (const ln of Object.values(LINE)) add(`${OUT}/vo/${ln.id}.wav`, ln.at, ln.who === "N" ? 1.0 : 1.1);
// ---- score: each Sol piece plays ONCE from its cue start, cut at the next silence (pieces are free-time cues, not loops)
const G = 0.45;
const cue = (id, a, b, g = G, fo = 0.3, k = 0) => { const len = b - a; if (len < 0.1) return; add(find(MUS, "music", id, k), a, g, `atrim=0:${len.toFixed(2)},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},`); };
cue("hr-p01", 0, S(4) - 0.05, G, 0.25);              // hook: piano tick, siege swell on the whip-pan
cue("hr-p02", S(4), S(6) - 0.1, G, 0.15);            // the poem sting, piano clock on the door, 5b pizz; hard cut on the shove
//                                                     6: silence (pistol shove, floor command, screams dry)
cue("hr-p03", S(7), S(9) - 0.1, G, 0.3);             // heartbeat pizz, siren swell
cue("hr-p04", S(9), S(11) - 0.05, G, 0.1);           // tie tick, vault build; cut on the scope
//                                                     11: silence (scope click, breath)
cue("hr-p05", S("12A") + 1.2, S(14), G, 0.3);        // after the ring: bandoneón A3, piano clock
cue("hr-p06", S(14), S(17) + 0.6, G, 0.25);          // boxes pop, drill window, relief chord cut short
cue("hr-p07", S(18) + 1.8, S(20) - 0.05, G, 0.1);    // siege swell 47.5, food handoff, joke note
//                                                     20-23B: silence (splash, steps, clock, unanswered ring)
cue("hr-p08", S(24), S(26) - 0.1, G, 0.3);           // sting on "no robbers", whisper tick
cue("hr-p09", 69.43, 69.43 + 3.0, 0.75, 0.6);        // full-orchestra hit on "smashed"
//                                                     27: silence (toys)
cue("hr-p10", 74.85, S(30) - 0.05, G, 0.2);          // bandoneón note on the poem, the robber motif under L-reading
cue("hr-p11", S(30), 84.32, G, 0.2);                 // cupboard hush; music cut at 84.32 (spec)
cue("hr-p12", S(33), S(36) - 0.05, G, 0.2);          // descent pizz, boats, tango builds with the motor
//                                                     36: silence (manhole, van door)
cue("hr-p13", 99.2, S(38) + 0.3, G * 0.9, 0.5);      // one soft viola D4 on the photo; 38 dial clicks dry
cue("hr-p14", 108.05, S(41) - 0.05, G, 0.4);         // the jab on the rip, warm chord on "love"
//                                                     41: silence, drip
// ---- sfx (board seconds from SHOT-SPEC SOUND lines)
const one = (id, t, g = 0.8, len = 3, k = 0) => add(find(SFX, "sfx", id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - 0.2)}:d=0.2,`);
const lp = (id, a, b, g, fi = 0.4, fo = 0.4, k = 0) => loop(find(SFX, "sfx", id, k), a, b, g, fi, fo);
// 1-3 hook
lp("hr-siren-police", 0, 2.6, 0.3, 0.05, 0.3); lp("hr-siren-police", 4.13, 7.28, 0.45, 0.1, 0.4, 1);
one("hr-heels-marble", 2.90, 0.6, 0.5); one("hr-heels-marble", 3.60, 0.6, 0.5, 1); one("hr-sob", 2.70, 0.4, 1.4);
one("hr-car-doors", 4.40, 0.7, 0.8); one("hr-car-doors", 4.55, 0.6, 0.8, 1);
// 4-6 the poem, the door, the grab
one("hr-paper-bags", 8.78, 0.5, 0.3);                                                // dry pin click stand-in
lp("hr-street-noon", 9.6, 10.6, 0.35, 0.2, 0.4); lp("hr-street-noon", 13.7, 14.6, 0.3, 0.2, 0.4, 1);
one("ax-door", 9.6, 0.5, 1.0); one("ax-door", 13.7, 0.45, 1.0, 1);
lp("clock-tick", 9.6, S(6), 0.25, 0.2, 0.1);
one("sack-thump", 16.05, 0.9, 0.6);                                                  // the hit
one("hr-screams", 18.10, 0.55, 2.5);
one("sack-thump", 18.65, 0.6, 0.5, 1);                                               // her body lands
// 8-11
lp("hr-siren-police", 21.30, 25.2, 0.5, 0.1, 0.8); lp("hr-siren-police", 21.87, 24.6, 0.35, 0.1, 0.8, 1); one("hs-tyres", 21.50, 0.6, 1.2);
one("hr-vault-hinge", 25.30, 0.85, 1.6); lp("hr-drill", 28.30, 28.74, 0.6, 0.05, 0.1);
one("hr-scope-click", 28.80, 0.8, 0.5); one("hr-suit-breath", 29.20, 0.6, 1.2);
// 12-17
one("hr-phone-ring", 30.75, 0.7, 1.6); one("ax-door", 31.85, 0.25, 0.3, 2);   // ring, pickup clack
lp("clock-tick", 33.95, 37.73, 0.2, 0.2, 0.2, 1);
lp("hr-drill", 37.73, 40.93, 0.35, 0.2, 0.3, 1); for (const [t, k] of [[38.49, 0], [39.36, 1], [39.94, 2]]) one("hr-box-pop", t, 0.8, 0.6, k);
lp("hr-drill-faint", 40.93, 42.33, 0.5, 0.2, 0.3);
one("door-slam", 42.40, 0.5, 0.8); one("hr-screams", 42.45, 0.3, 1.2, 1); one("hr-boots", 43.60, 0.6, 0.6);
// 19-23
one("hr-paper-bags", 51.00, 0.7, 1.0, 1); one("hr-splash-echo", 53.55, 0.9, 2.0);
for (let i = 0; i < 4; i++) one("hr-heels-marble", 53.9 + i * 0.45, 0.5 - i * 0.1, 0.5, i + 2); one("ax-door", 56.0, 0.4, 0.5, 3);
lp("clock-tick", 56.09, 60.57, 0.35, 0.1, 0.4, 2); lp("hr-siren-muffled", 58.29, 60.6, 0.25, 0.3, 0.4);
lp("hr-phone-ring", 59.90, 61.5, 0.6, 0.05, 0.9);
// 25-29 the breach
lp("clock-tick", 63.86, 67.55, 0.2, 0.2, 0.2, 3);
one("hr-glass-windows", 69.43, 0.9, 1.5); one("glass-smash", 69.43, 0.6, 1.5); lp("hr-boots", 69.6, 70.88, 0.7, 0.05, 0.3); one("hr-screams", 69.8, 0.35, 1.0, 2);
one("hr-plastic-click", 72.22, 0.8, 0.4); one("hr-plastic-click", 72.60, 0.8, 0.4, 1); one("hr-plastic-click", 73.00, 0.6, 0.6, 2);
// 30-35 cupboard, the fake bomb, the tunnel, the boats
one("hr-cupboard-creak", 80.65, 0.8, 1.2); one("hr-cupboard-creak", 81.80, 0.3, 1.0, 1);
lp("clock-tick", 84.32, 85.07, 0.3, 0.05, 0.1); one("hr-suit-breath", 85.10, 0.6, 1.0, 1);
lp("hr-tunnel-scrape", 87.02, 89.01, 0.55, 0.2, 0.3); one("dr-breath", 87.6, 0.4, 1.0);
lp("hr-water-drain", 89.01, 96.36, 0.35, 0.4, 0.4); one("hr-outboard-start", 91.80, 0.7, 1.5); lp("hr-outboard", 92.6, 96.36, 0.35, 0.4, 0.4);
lp("hr-siren-muffled", 92.98, 96.36, 0.3, 0.4, 0.4, 1);
// 36-41 the manhole, the kitchen, the arrest, the end
one("hr-manhole", 96.40, 0.85, 1.5); one("hr-van-door", 98.80, 0.8, 1.0);
lp("fridge-hum", 99.20, S(38), 0.25, 0.3, 0.3);
for (let i = 0; i < 5; i++) one("hr-dial", 104.0 + i * 0.2, 0.7, 0.3, i);
one("hr-bag-rip", 108.10, 0.85, 1.0);
lp("hr-outboard", S(41), DUR, 0.2, 0.4, 0.6, 1); one("hr-drip-drain", 113.6, 0.7, 0.8); one("hr-drip-drain", 115.2, 0.7, 0.8, 1);
const keep = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: keep }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${keep}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", keep, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
