// The sound mix for pe-draft1: voices at the FIXED line starts + orchestral beds + sfx (SHOT-SPEC.md SOUND lines).
//   node storyboards/series/legend/perchta/pe-mix.mjs out/legend-perchta/mix.wav
// music: library orchestral beds (assets/music/ai, no synth), sfx: library sounds. Picks for rough draft 1; Jonny judges by ear.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE, WDt as w } from "./pe.mjs";
const OUT = "out/legend-perchta", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => JSON.parse(readFileSync(`assets/${d}/ai/manifest.json`, "utf8").replace(/NaN/g, "null")).sounds;
const MUS = man("music"), SFX = man("sfx"), missing = [];
const find = (arr, dir, id, k = 0) => { const m = arr.find((s) => s.id === id); if (!m || !m.files.length) { if (!missing.includes(id)) missing.push(id); return null; } return `assets/${dir}/ai/${m.files[k % m.files.length]}`; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25, extra = "") => { if (t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},${extra}`); };
const at = (id) => LINE[id].at, en = (id) => LINE[id].end;
const S = (id) => TIMELINE.find((s) => s.id === String(id)).at;
// ---- voices (fixed starts). P (Perchta's one word) +8 dB under the narrator's level.
for (const ln of Object.values(LINE)) add(`${OUT}/vo/${ln.id}.wav`, ln.at, ln.who === "P" ? 2.5 : ln.who === "M" || ln.who === "L" ? 1.1 : 1.0);
// ---- the orchestra score: strings, brass, pizzicato by feeling (dread / warm supper / unease / mischief / dread / terror / hope / held breath / relief / creep / you)
const G = 0.42, M = (id, a, b, g, fi, fo, extra) => loop(find(MUS, "music", id), a, b, g, fi, fo, extra);
M("orchestra-suspense", 0, S(6), G, 0.02, 0.5);                                   // 0-11.3: the ladder, tense strings from the first frame
M("sd-pizz", S(6), S(7) - 0.1, G * 0.9, 0.2, 0.3);                                 // 11.3: heartbeat pizzicato under "Leni knew"
M("pp-warm", S(7) - 0.1, S(9) - 0.2, G * 0.9, 0.3, 0.6);                           // the warm supper, Mama's rule, the bowl
M("wl-creep", S(9) - 0.2, S(10) - 0.1, G * 0.85, 0.5, 0.5);                        // night after night: unease
M("cw-prank", S(10) - 0.1, S(12) - 0.1, G * 0.8, 0.3, 0.3);                        // Sepp's mischief, the bite
M("st-night-tremolo", S(12) - 0.1, S(16) - 0.3, G, 0.4, 0.5);                      // back at night: she comes in, sniffs, stops at Sepp
M("cl-hard", S(15) + 0.9, S(15) + 1.9, G * 0.9, 0.02, 0.6);                        // hit on "Sausage."
M("wl-stabs", S(16) - 0.3, S(17), G * 1.05, 0.2, 0.15);                            // knife, straw, chain
M("wl-note", S(17), S(18), G * 1.05, 0.05, 0.25);                                  // 62.1: the score drops to one held note
M("orchestra-chase", S(18) - 0.1, S(19) + 0.3, G, 0.1, 0.5);                       // Leni leaps, holds the bowl up
M("wl-dark", S(19) + 0.3, S(20) - 0.4, G * 0.8, 0.5, 0.4);                         // held breath: she looks, eats
M("wl-relief", S(20) - 0.4, S(21) + 1.55, G * 0.85, 0.3, 0.1);                     // morning, "fine": ends 82.7
M("wl-cold", S(22) - 0.1, 90.3, G * 0.85, 0.3, 0.6);                               // 84.3-90.3: YOU; then silence under the narrator
// ---- sfx
const one = (id, t, g = 0.8, len = 3, k = 0) => add(find(SFX, "sfx", id, k), t, g, `atrim=0:${len},afade=t=out:st=${Math.max(0, len - 0.25)}:d=0.25,`);
const lp = (id, a, b, g, fi = 0.4, fo = 0.4) => loop(find(SFX, "sfx", id, 0), a, b, g, fi, fo);
const step = (t, g = 0.8, k = 0) => one("step-wood", t, g, 0.5, k), slap = (t, g = 0.7, k = 0) => one("sack-thump", t, g, 0.6, k);   // "slap" (wet flat) stand-in: sack-thump
// opening 0-14.4
lp("winter-wind", 0, S(7) - 0.1, 0.1, 0.05, 0.4);
one("hut-groan", 0.15, 0.55, 0.9); step(0.55, 0.7); slap(1.15, 0.8);                // shot 1: floor creak, step, slap
one("dry-rustle", 1.2, 0.35, 1.1);
step(2.65, 0.75, 1); slap(3.25, 0.85, 1); one("dry-rustle", 2.5, 0.5, 2.0, 1);       // shot 2
one("dr-keyhole-click", 4.6, 0.95, 0.5); one("dr-cloth-rasp", 4.9, 0.5, 0.7); one("heavy-stair", 5.0, 0.4, 0.6);   // shot 3: latch clack, slow scrape to 5.5
one("cushion-poof", 5.85, 0.5, 0.6);                                                // the quilt pulled up
one("wood-door-creak", 7.0, 0.8, 1.2);                                              // shot 4: door creak 7.0-7.9
one("sniff", 8.4, 0.7, 0.5); one("sniff", 8.7, 0.7, 0.5, 1); one("sd-ring", 8.7, 0.25, 0.8);   // two sniffs, faint metallic ring
step(9.6, 0.8, 2); slap(10.4, 0.85, 2);                                              // shot 5
lp("heartbeat", 11.3, 14.4, 0.6, 0.3, 0.2); one("blep", 13.3, 0.45, 0.4);                  // heartbeat from 11.3; small lip smack
// kitchen 14.4-43.06
one("pot-bang", 14.45, 0.95, 1.2); one("bowl-scrape", 15.9, 0.5, 0.8); one("bowl-scrape", 16.5, 0.5, 0.8, 1); one("plates-clink", 16.0, 0.4, 0.5); // pot bang, ladle scrape, fish poke
lp("campfire-crackle", S(7), S(8), 0.3, 0.2, 0.3);                                   // stove crackle bed
one("dr-keyhole-click", 22.6, 0.6, 0.4);                                             // window latch (shot 8)
lp("winter-wind", S(8), S(10) - 0.2, 0.22, 0.4, 0.5); slap(24.5, 0.18, 3);            // wind; one far very soft slap
one("wl-knock", 25.5, 0.45, 0.4);                                                    // bowl knock
lp("winter-wind", S(9) + 3, S(10), 0.15, 0.3, 0.3);                                  // a bird-less winter dawn tone per cut
one("bowl-scrape", 35.5, 0.6, 0.8, 2);                                               // plate scrape
one("dr-breath", 38.5, 0.55, 1.0);                                                   // stomach growl: NO library growl (stand-in: low breath)
one("teeth-snap", 40.8, 0.8, 0.5); lp("crunch", 40.9, 41.8, 0.5, 0.05, 0.1);         // bite snap, chewing
// night again 43.06-62
one("wood-door-creak", 43.3, 0.8, 1.2, 1);
step(45.5, 0.8, 3); slap(46.3, 0.85, 3); step(47.1, 0.8, 4); one("hut-groan", 46.3, 0.5, 0.9, 1);   // gait + floorboard groan under the goose foot
for (const tt of [47.8, 48.3, 48.8]) one("sniff", tt, 0.75, 0.5, Math.round(tt));   // shot 13
one("dr-cloth-rasp", 52.2, 0.6, 1.2, 1);                                             // quilt slide 52.2-53.4
one("sniff", 54.6, 0.9, 0.9, 2);                                                     // long sniff
one("dr-brush-scrape", 56.5, 0.7, 1.0);                                              // knife scrape
lp("dry-rustle", 58.3, 59.8, 0.55, 0.1, 0.2);                                        // straw hiss
for (let i = 0; i < 6; i++) one("wa-chain", 60.1 + i * 0.28, 0.55, 0.45, i);         // chain links clink one by one
// the bowl 62-79
one("cushion-poof", 65.0, 0.7, 0.7, 1); one("wl-window", 65.7, 0.9, 1.0); lp("winter-wind", 65.7, 70.3, 0.3, 0.2, 0.4);   // quilt throw, window bang open, wind
for (const tt of [75.15, 75.45]) one("sip", tt, 0.8, 0.6, Math.round(tt));           // slurps: she eats on "ate" (75.03), Sol r1 FIX 16
one("blep", 75.7, 0.6, 0.4); one("sd-ring", 76.6, 0.3, 0.3);                          // lick, knife tick 76.6 (ring as tick)
step(77.4, 0.7, 5); slap(77.95, 0.75, 5); one("dr-keyhole-click", 78.4, 0.9, 0.5, 1);   // leaves: step/slap, door latch 78.4
// morning, you
one("cl-kettle", 78.9, 0.5, 2.2); one("plates-clink", 80.4, 0.55, 0.6, 1);           // kettle hiss + spoon clink
one("dry-rustle", 83.7, 0.7, 0.9, 2);                                                // one dry straw crackle (score stopped 82.7)
lp("winter-wind", S(22), 90.3, 0.28, 0.5, 0.6);
for (const tt of [87.2, 88.4]) { step(tt, 0.4, 6); slap(tt + 0.5, 0.45, 6); }        // far step/slap approaching in the snow
slap(89.6, 0.95, 7);                                                                  // the final slap exactly with the new print
const keep = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: keep }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${keep}:normalize=0,apad=whole_dur=${DUR.toFixed(2)},atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", keep, missing.length ? "MISSING: " + missing.join(",") : "all sounds present");
