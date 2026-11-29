// Rough-draft sound mix for Hinterkaifeck: voices at LINE[id].at (hk.mjs) + Sol's cue sheet
// (project files videos/old-cartoon/hinterkaifeck/sol-music/answer.md) played with library beds and sounds.
//   node storyboards/series/crime/hinterkaifeck/hk-mix.mjs out/hk-mix.wav
// Rough draft only: the beds are the closest library takes (muted viola, zither, cello, cello + piano D-Eb-D).
// The Stubenmusik trio, Hackbrett, detuned fiddle and harmonium Sol asked for are generated for the final.
// MUSIC OUT (Sol): L04 death sentence bare, L08 maid bare, before "Until that night", before "Who's there?",
// before "Honestly?", the whole barn (L22-L23) and the black, both R3 sentences, before "Until they found something",
// before "there's still no name", before "This morning..."; hard cut of every track on the last word.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR } from "./hk.mjs";
const [mixPath = "out/hk-mix.wav"] = process.argv.slice(2), VO = "out/hk-voice", missing = [];
const CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds;
const sfx = (id, k = 0) => { const s = CAT[id]; if (!s?.files?.length) { missing.push(id); return null; } return `assets/sfx/${s.files[k % s.files.length]}`; };
const mus = (id, k = 0) => { const d = `assets/music/ai/${id}`, f = `${d}/${id}-0${(k % 9) + 1}.ogg`; if (existsSync(f)) return f; const g = `${d}/${id}-01.ogg`; if (existsSync(g)) return g; missing.push(id); return null; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.3, fo = 0.3) => { if (!file || t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},`); };
const at = (id) => LINE[id].at, end = (id) => LINE[id].end, nw = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const w = (id, p, k = 0) => { let xs = LINE[id].words.filter((q) => nw(q[0]) === p); if (xs.length <= k) xs = LINE[id].words.filter((q) => nw(q[0]).startsWith(p)); return xs.length > k ? LINE[id].at + xs[k][1] : (missing.push(`word ${id}:${p}`), LINE[id].at); };
const M = (id, a, b, g, fi, fo, k) => loop(mus(id, k), a, b, g, fi, fo);
const S = (id, t0, g, extra = "", k = 0) => add(sfx(id, k), t0, g, extra);
const SL = (id, a, b, g, fi = 0.6, fo = 0.6, k = 0) => loop(sfx(id, k), a, b, g, fi, fo);
const UP = "lowpass=f=900,";   // heard through the ceiling boards
const steps = (t0, n, dt, g, k0 = 0) => { for (let i = 0; i < n; i++) S("ai/step-wood", t0 + i * dt + (i % 2 ? 0.06 : 0), g * (i % 2 ? 0.85 : 1), UP, k0 + i); };

// voices
for (const ln of Object.values(LINE)) add(`${VO}/${ln.id}.wav`, ln.at, { N: 1.0, M: 1.05, A: 1.05 }[ln.who]);

// music (Sol's cue sheet, library stand-ins)
M("nm-warning", 0, at("L05") - 0.2, 0.22, 0.05, 0.4, 0);                 // faint muted viola D pedal from 0.0 (music-from-0 rule)
M("sm-morning", 3.2, at("L04") - 0.15, 0.3, 0.2, 0.3, 0);                 // sparse zither in the hook gaps; L04 bare
M("sm-oma", at("L05") - 0.1, at("L08") - 0.25, 0.4, 0.4, 0.5, 0);          // the family, warm zither; damp before the maid
M("sm-morning", at("L09") - 0.1, end("L11") + 0.1, 0.36, 0.4, 0.3, 1);    // prints; OUT before "Until that night"
M("sm-dread", at("L14") - 0.1, at("L15") - 0.35, 0.36, 0.3, 0.3, 0);     // the climb; OUT before "Who's there?"
M("paw-e-attic", at("L16") + 0.2, end("L16") + 0.6, 0.4, 0.3, 0.6, 0);   // the flat hay: the D-Eb motif
M("nm-warning", at("L17") - 0.1, end("L19") + 0.3, 0.34, 0.3, 0.4, 1);   // the signs; OUT before "Honestly?"
M("pp-grave", at("L26") - 0.1, end("L27") + 0.5, 0.36, 0.5, 0.5, 0);     // smoke (harmonium in the final)
M("sm-dread", at("L28") + 1.2, at("L31") + 0.5, 0.32, 0.6, 0.6, 1);     // inquiry; falls away at "nothing proven"
M("paw-e-attic", at("L33") - 0.1, at("L35") + 0.2, 0.4, 0.3, 0.6, 0);     // under the boards; fades before "still no name"
M("sm-morning", end("L36") + 0.1, at("L37") - 0.25, 0.32, 0.05, 0.25, 2); // two faint zither notes after "I didn't go up"

// sound
steps(w("L01", "footsteps") + 0.1, 4, 0.62, 0.55);                       // the hook: steps above, from below
S("ai/chapel-bell", at("L05") + 0.6, 0.22, "lowpass=f=1800,atrim=0:3,afade=t=out:st=2:d=1,aecho=0.6:0.5:180:0.3,");   // distant village bell outdoors
SL("ai/winter-wind", at("L05") - 0.1, at("L08") - 0.25, 0.12);
SL("ai/winter-wind", at("L09") - 0.1, end("L11") + 0.2, 0.16, 0.6, 0.4, 1);
for (let i = 0; i < 5; i++) S("step-snow", w("L09", "footprints") + 0.25 + i * 0.45, 0.5, "", i);
steps(end("L12") + 0.15, 1, 0, 0.75);                                     // R1: one footfall answers "Until that night"
steps(w("L13", "footsteps") - 0.1, 3, 0.58, 0.7, 2);
S("kenney/metal-click", w("L14", "lantern"), 0.5);                       // lantern handle tick
for (let i = 0; i < 4; i++) S("kenney/creak", w("L14", "went") + i * 0.5, 0.35, "", i);   // ladder rungs
S("ai/wood-door-creak", end("L14") + 0.05, 0.5, "atrim=0:1.4,afade=t=out:st=1.0:d=0.4,");  // sticky hatch scrape
S("cloth", w("L17", "newspaper"), 0.5);
S("key", w("L18", "keys"), 0.45);
S("hit-metal", w("L18", "lock") - 0.05, 0.35);
S("thud-soft", w("L21", "suitcase") + 0.35, 0.7);                        // suitcase touches the floor at normal volume
SL("ai/winter-wind", at("L22") - 0.1, at("L23") - 0.3, 0.16, 0.5, 0.3);   // the barn: no music, wind only
S("ai/wood-door-creak", w("L22", "barn") + 0.1, 0.5, "atrim=0:2.5,afade=t=out:st=1.8:d=0.7,", 1);
for (let i = 0; i < 4; i++) S("step-snow", w("L22", "one") + i * 0.9, 0.4, "", i + 1);
SL("ai/clock-tick", at("L25") - 0.1, end("L25") + 0.2, 0.28, 0.3, 0.3);   // the farm keeps living
S("door-close", w("L28", "broke"), 0.55); S("thud", w("L28", "broke") + 0.02, 0.4);
S("kenney/creak", end("L32") + 0.25, 0.6, "", 2);                         // R4: dry board creak into the demolition
S("ai/golem-attic-thud", w("L33", "tore") + 0.1, 0.35);
steps(w("L34", "footsteps") + 0.35, 3, 0.6, 0.45, 5);                     // callback
steps(w("L36", "footsteps") + 0.3, 2, 0.62, 0.4, 1);
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", k, "dur", DUR, missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "all sounds present");
