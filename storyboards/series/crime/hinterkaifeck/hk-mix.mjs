// Sound mix for Hinterkaifeck draft 2: voices at LINE[id].at (hk.mjs) + Sol's palette
// (project files videos/old-cartoon/hinterkaifeck/sol-music/answer.md) played with library beds and sounds.
//   node storyboards/series/crime/hinterkaifeck/hk-mix.mjs out/hk-mix.wav
// Beds: our own Stable Audio takes from Sol's brief (engine/soundgen/recipes-hinterkaifeck.json): hk-pedal viola D,
// hk-eye zither motif, hk-family Stubenmusik trio, hk-prints Hackbrett, hk-signs, hk-smoke harmonium, hk-search cello,
// hk-climb, hk-hay detuned fiddle, hk-boards. MUSIC OUT: L03 death line bare, L08 whisper, L12 aside, the barn (L16-L17)
// and the black, L18 turn, L22 "He never looked up", "So who was up there?", L31; hard cut on the last word.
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
for (const ln of Object.values(LINE)) add(`${VO}/${ln.id}.wav`, ln.at, 1.0);
const qWho = (() => { try { return w("L27", "so"); } catch { return at("L27"); } })();

// music
M("hk-pedal", 0, end("L04") + 0.2, 0.3, 0.05, 0.5, 0);                    // faint viola D from 0.0
M("hk-eye", at("L04") - 0.1, end("L04") + 0.6, 0.38, 0.2, 0.5, 0);         // the zither motif on the anchor
M("hk-family", at("L05") - 0.1, end("L06") + 0.3, 0.4, 0.4, 0.5, 0);       // the family: fiddle + zither + guitar
M("hk-prints", at("L07") - 0.1, at("L08") - 0.3, 0.38, 0.3, 0.3, 0);       // OUT before "None going back"
M("hk-signs", at("L09") - 0.1, end("L11") + 0.2, 0.36, 0.3, 0.4, 0);       // OUT before the aside
M("hk-family", at("L13") - 0.1, at("L15") - 0.2, 0.36, 0.4, 0.5, 1);       // Maria
M("hk-pedal", at("L15") - 0.1, end("L15") + 0.3, 0.3, 0.3, 0.4, 1);
M("hk-smoke", at("L19") - 0.1, end("L20") + 0.3, 0.38, 0.5, 0.5, 0);       // the chimney smoke: harmonium
M("hk-search", at("L21") - 0.1, at("L22") - 0.3, 0.3, 0.4, 0.3, 0);       // OUT before "He never looked up"
M("hk-search", at("L23") - 0.1, end("L23") + 0.3, 0.34, 0.4, 0.4, 1);
M("hk-climb", at("L24") - 0.1, end("L24") + 0.2, 0.38, 0.2, 0.3, 0);
M("hk-hay", at("L25") - 0.1, end("L26") + 0.4, 0.42, 0.2, 0.5, 0);        // the hollows + the gap: detuned fiddle
M("hk-search", at("L27") - 0.1, qWho - 0.2, 0.3, 0.3, 0.2, 2);            // OUT before "So who was up there?"
M("hk-boards", at("L28") - 0.1, end("L29") + 0.3, 0.4, 0.3, 0.6, 0);       // the find
M("hk-eye", end("L30") + 0.1, at("L31") - 0.25, 0.3, 0.05, 0.25, 1);       // two faint zither notes after "I didn't go up"

// sound
SL("ai/hk-room", 0, end("L04"), 0.35, 0.05, 0.4);
for (let i = 0; i < 4; i++) S("ai/hk-steps-above", at("L01") + 0.3 + i * 0.6, 0.8, "", i);   // the steps above the bed (shot 1)
S("ai/hk-hatch", at("L02") - 0.05, 0.6, "atrim=0:1.6,afade=t=out:st=1.2:d=0.4,");
S("ai/chapel-bell", at("L05") + 0.4, 0.2, "lowpass=f=1800,atrim=0:3,afade=t=out:st=2:d=1,aecho=0.6:0.5:180:0.3,");
SL("ai/winter-wind", at("L05") - 0.1, end("L05") + 0.2, 0.14);
SL("ai/winter-wind", at("L07") - 0.1, end("L08") + 0.2, 0.16, 0.6, 0.4, 1);
for (let i = 0; i < 5; i++) S("step-snow", at("L07") + 0.4 + i * 0.5, 0.45, "", i);
S("ai/key", w("L09", "keys"), 0.4); S("hit-metal", w("L09", "lock") - 0.05, 0.3);
for (let i = 0; i < 3; i++) S("ai/hk-steps-above", w("L10", "footsteps") + 0.2 + i * 0.6, 0.75, "", i + 4);
SL("ai/hk-room", at("L12") - 0.1, end("L12") + 0.2, 0.3, 0.2, 0.2, 1);
SL("ai/winter-wind", at("L13") - 0.1, end("L15") + 0.2, 0.12, 0.6, 0.4);
S("thud-soft", w("L13", "maid") + 0.2, 0.5);                                // the suitcase set down
SL("ai/winter-wind", at("L16") - 0.1, end("L17"), 0.18, 0.5, 0.05, 1);     // the barn: no music
S("ai/hk-cow", at("L16") + 0.2, 0.45, `atrim=0:${(end("L17") - at("L16")).toFixed(2)},afade=t=out:st=${Math.max(0, end("L17") - at("L16") - 0.4).toFixed(2)}:d=0.3,`);
S("ai/hk-barn-door", w("L16", "barn") - 0.2, 0.55, "atrim=0:2.5,afade=t=out:st=1.9:d=0.6,");
S("door-close", end("L17") + 0.05, 0.6);                                   // the door shuts -> black
SL("ai/winter-wind", at("L18") - 0.1, end("L19") + 0.2, 0.14, 0.6, 0.4);
for (let i = 0; i < 3; i++) S("ai/knock", w("L20", "door") + i * 0.32, 0.6, "", i);
SL("ai/hk-room", at("L21") - 0.1, end("L22") + 0.2, 0.3, 0.3, 0.2, 2);
for (let i = 0; i < 4; i++) S("hit-metal", at("L21") + 0.6 + i * 1.3, 0.12, "lowpass=f=3000,");   // tools at the motor
S("ai/hk-steps-above", end("L22") + 0.15, 0.6, "", 2);                     // one board above him
for (let i = 0; i < 4; i++) S("kenney/creak", at("L24") + 0.2 + i * 0.5, 0.3, "", i);   // ladder
SL("ai/hk-room", at("L25") - 0.1, end("L26") + 0.3, 0.3, 0.3, 0.3);
S("kenney/creak", at("L28") - 0.2, 0.55, "", 2);
S("ai/golem-attic-thud", w("L28", "tore") + 0.1, 0.35);
SL("ai/hk-room", at("L30") - 0.1, DUR, 0.32, 0.3, 0.02, 1);
for (let i = 0; i < 2; i++) S("ai/hk-steps-above", w("L30", "footsteps") + 0.25 + i * 0.6, 0.55, "", i + 5);
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", k, "dur", DUR, missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "all sounds present");
