// Sound mix for The Watcher rough draft 1: voices at LINE[id].at (wa.mjs) + own beds (assets/music/ai/wa-*) + sfx (ai/wa-*).
//   node storyboards/series/crime/the-watcher/wa-mix.mjs out/wa-mix.wav
// Cue plan: drone faint from 0; pen at 0.4 / L22 / L26 (louder) / L30; letter under L02+L04; family+day L05-L08; letter+drone L09-L11;
// drone alone L12; letter L13-L15, creep under L16 (chain at the basement), ALL MUSIC OUT 0.4 s before "scream" until L19; turn L19-L23;
// music out for L24; end L25-L29; L30 music out, pen close, hard cut on the last word.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR } from "./wa.mjs";
const [mixPath = "out/wa-mix.wav"] = process.argv.slice(2), VO = "out/wa-voice", missing = [], standin = [];
const CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds;
// library stand-ins when our own take is missing (printed at the end)
const SFX_ALT = { "ai/wa-pen": "knock-hit", "ai/wa-mailbox": "knock", "ai/wa-night": "ai/night-insects", "ai/wa-day": "ai/cicadas-night", "ai/wa-paper": "ai-package/cardboard-rustle", "ai/wa-chain": "knock", "ai/wa-bin": "knock" };
const MUS_ALT = { "wa-drone": "hk-pedal", "wa-family": "hk-family", "wa-letter": "hk-signs", "wa-creep": "hk-search", "wa-turn": "hk-climb", "wa-end": "hk-eye" };
const sfx = (id, k = 0) => { let s = CAT[id]; if (!s?.files?.length) { standin.push(`${id} -> ${SFX_ALT[id] || "none"}`); s = CAT[SFX_ALT[id]]; } if (!s?.files?.length) { missing.push(id); return null; } return `assets/sfx/${s.files[k % s.files.length]}`; };
const musFile = (id, k) => { const d = `assets/music/ai/${id}`, f = `${d}/${id}-0${(k % 9) + 1}.ogg`; return existsSync(f) ? f : existsSync(`${d}/${id}-01.ogg`) ? `${d}/${id}-01.ogg` : null; };
const mus = (id, k = 0) => { let f = musFile(id, k); if (!f && MUS_ALT[id]) { standin.push(`${id} -> ${MUS_ALT[id]}`); f = musFile(MUS_ALT[id], k); } if (!f) missing.push(id); return f; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.3, fo = 0.3) => { if (!file || t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},`); };
const at = (id) => LINE[id].at, end = (id) => LINE[id].end, nw = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const w = (id, p, k = 0) => { let xs = LINE[id].words.filter((q) => nw(q[0]) === p); if (xs.length <= k) xs = LINE[id].words.filter((q) => nw(q[0]).startsWith(p)); return xs.length > k ? LINE[id].at + xs[k][1] : (missing.push(`word ${id}:${p}`), LINE[id].at); };
const M = (id, a, b, g, fi, fo, k) => loop(mus(id, k), a, b, g, fi, fo);
const S = (id, t0, g, extra = "", k = 0) => add(sfx(id, k), t0, g, extra);
const SL = (id, a, b, g, fi = 0.6, fo = 0.6, k = 0) => loop(sfx(id, k), a, b, g, fi, fo);
const CUT = (id, secs) => `atrim=0:${secs},afade=t=out:st=${Math.max(0, secs - 0.3)}:d=0.3,`;

for (const ln of Object.values(LINE)) add(`${VO}/${ln.id}.wav`, ln.at, ln.who === "W" ? 2.5 : 1.0);   // voices on top; the Watcher whisper +150 % (Jonny 29 Nov 14:33 Berlin)
const scream = w("L16", "scream") - 0.4;                                        // all music out here

// music (beds about -18 dB under the voice)
M("wa-drone", 0, end("L04") + 0.2, 0.2, 0.05, 0.6, 0);
M("wa-letter", at("L02") - 0.1, end("L02") + 0.3, 0.3, 0.2, 0.4, 0);
M("wa-letter", at("L04") - 0.1, end("L04") + 0.4, 0.3, 0.2, 0.5, 1);
M("wa-family", at("L05") - 0.1, end("L08") + 0.2, 0.3, 0.4, 0.4, 0);
M("wa-letter", at("L09") - 0.1, end("L11") + 0.2, 0.3, 0.3, 0.4, 2);
M("wa-drone", at("L09") - 0.1, end("L12") + 0.3, 0.22, 0.3, 0.5, 1);             // L12: drone only
M("wa-letter", at("L13") - 0.1, at("L16") - 0.05, 0.28, 0.4, 0.3, 3);
M("wa-creep", at("L16") - 0.1, scream, 0.32, 0.3, 0.3, 0);                      // creep under L16, out before "scream"
M("wa-turn", at("L19") - 0.1, end("L23") + 0.2, 0.3, 0.2, 0.3, 0);               // L24 bare
M("wa-end", at("L25") - 0.1, end("L29") + 0.3, 0.3, 0.4, 0.5, 0);                // L30 bare

// sound
S("ai/wa-pen", 0.4, 0.5);
SL("ai/wa-night", 0, end("L04"), 0.3, 0.05, 0.5);
S("ai/wa-pen", at("L22") + 0.3, 0.45);
S("ai/wa-pen", at("L26") + 1.2, 0.7);                                           // louder: the nib tears the paper
SL("ai/wa-day", at("L05") - 0.1, end("L08") + 0.2, 0.28, 0.5, 0.4);
S("ai/wa-mailbox", w("L07", "mailbox") - 0.1, 0.55);
S("ai/wa-paper", at("L08") + 0.1, 0.5);
S("ai/wa-chain", w("L16", "basement") - 0.1, 0.5);
SL("ai/wa-day", at("L17") - 0.1, end("L18") + 0.3, 0.3, 0.4, 0.4, 1);
S("ai/car-door-shove", at("L17") + 0.2, 0.5);
S("kenney/engine-circular", at("L17") + 0.9, 0.12, "lowpass=f=700,atrim=0:3,afade=t=out:st=2:d=1,");
S("ai/wa-bin", w("L21", "threw") + 0.5, 0.6);
SL("ai/night-insects", at("L25") - 0.1, end("L26"), 0.1, 0.5, 0.5);
S("ai/wa-pen", at("L30") + 0.15, 0.55);                                         // pen close, hard cut after the last word
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", k, "dur", DUR, standin.length ? "STAND-INS: " + [...new Set(standin)].join(", ") : "all own sounds present", missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "");
