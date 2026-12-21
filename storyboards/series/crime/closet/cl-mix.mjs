// Sound mix for The closet woman rough draft 1: voices at LINE[id].at (cl.mjs) + own beds (assets/music/ai/cl-*) + sfx (ai/cl-*).
//   node storyboards/series/crime/closet/cl-mix.mjs out/cl-mix.wav
// Implements the MUSIC MAP of SHOTS.md row by row (cue times are printed with the CUES line at the end; see the block below).
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR, TIMELINE } from "./cl.mjs";
const [mixPath = "out/cl-mix.wav"] = process.argv.slice(2), VO = "out/cl-voice", missing = [], standin = [], CUES = [];
const CAT = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds;
// library stand-ins when our own take is missing (printed at the end)
const SFX_ALT = { "ai/cl-buzz": "ai/fly-buzz", "ai/cl-fusuma": "ai/hk-barn-door", "ai/cl-lock": "ai/dr-keyhole-click", "ai/cl-office": "ai/key-press", "ai/cl-morning": "ai/birds-peck", "ai/cl-kettle": "ai/fridge-hum", "ai/cl-evening": "ai/night-insects", "ai/cl-torch": "ai/dr-keyhole-click", "ai/cl-tatami": "ai/dr-mattress-creak", "ai/cl-police": "ai/car-door-shove", "ai/cl-tick": "ai/clock-tick", "ai/cl-room": "ai/fridge-hum", "ai/cl-breath": "ai/low-breath" };
const MUS_ALT = { "cl-hit": "hk-eye", "cl-high": "hk-signs", "cl-drone": "hk-pedal", "cl-koto": "hk-family", "cl-bend": "hk-signs", "cl-pulse": "hk-climb", "cl-strings": "hk-search", "cl-turn": "hk-pedal", "cl-ticks": "hk-climb", "cl-relief": "hk-family", "cl-rise": "hk-signs", "cl-hard": "hk-eye", "cl-cello": "hk-family", "cl-swell": "hk-eye" };
const sfx = (id, k = 0) => { let s = CAT[id]; if (!s?.files?.length) { standin.push(`${id} -> ${SFX_ALT[id] || "none"}`); s = CAT[SFX_ALT[id]]; } if (!s?.files?.length) { missing.push(id); return null; } return `assets/sfx/${s.files[k % s.files.length]}`; };
const musFile = (id, k) => { const d = `assets/music/ai/${id}`, f = `${d}/${id}-0${(k % 9) + 1}.ogg`; return existsSync(f) ? f : existsSync(`${d}/${id}-01.ogg`) ? `${d}/${id}-01.ogg` : null; };
const mus = (id, k = 0) => { let f = musFile(id, k); if (!f && MUS_ALT[id]) { standin.push(`${id} -> ${MUS_ALT[id]}`); f = musFile(MUS_ALT[id], k); } if (!f) missing.push(id); return f; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; if (!Number.isFinite(t0)) console.log("NaN t0", file, extra.slice(0, 40)); ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.3, fo = 0.3, rate = 1) => { if (!file || t1 - t0 < 0.1) return; add(file, t0, gain, `${rate !== 1 ? `atempo=${rate},` : ""}aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${Math.max(0.005, fo)},`); };
const one = (file, t0, gain, len, fo = 0.3) => { if (!file || len < 0.1) return; add(file, t0, gain, `atrim=0:${len.toFixed(2)},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},`); };
const at = (id) => LINE[id].at, end = (id) => LINE[id].end, nw = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const w = (id, p, k = 0, e = false) => { let xs = LINE[id].words.filter((q) => nw(q[0]) === p); if (xs.length <= k) xs = LINE[id].words.filter((q) => nw(q[0]).startsWith(p)); return xs.length > k ? LINE[id].at + xs[k][e ? 2 : 1] : (missing.push(`word ${id}:${p}`), LINE[id].at); };
const sAt = (id) => { const s = TIMELINE.find((q) => q.id === id); return { ...s, d: s.end - s.at }; };
const M = (id, a, b, g, fi, fo, k = 0, rate = 1) => { CUES.push(`${id} ${a.toFixed(2)}-${b.toFixed(2)}`); loop(mus(id, k), a, b, g, fi, fo, rate); };       // a music bed
const MS = (id, t0, g, len, fo = 0.3, k = 0) => { CUES.push(`${id} ${t0.toFixed(2)}+${len.toFixed(2)}`); one(mus(id, k), t0, g, len, fo); };           // a music sting / one-shot
const S = (id, t0, g, len = 4, fo = 0.2, k = 0) => one(sfx(id, k), t0, g, len, fo);
const SL = (id, a, b, g, fi = 0.6, fo = 0.6, k = 0) => loop(sfx(id, k), a, b, g, fi, fo);

for (const ln of Object.values(LINE)) add(`${VO}/${ln.id}.wav`, ln.at, 1.0);   // voices on top (N narrator, O the officer)
const buzz = w("L09", "buzzes"), eyeT = w("L17", "open", 0, true) - 0.2;       // eyeT = cl.mjs EYES(): the two eyes appear

// ---- Frame 0 + hook (L01-L02): hit at 0.0 = low string cluster + the fridge hum; 0.4 s (head turn) a thin high violin harmonic sting; L02 low drone holds, a slow cello note falls
MS("cl-hit", 0, 0.5, 4.5, 1.2);
// 30 Nov: hum dropped (Jonny: "the scary humming is a bit annoying"). SL("ai/fridge-hum", 0, end("L02") + 0.2, 0.2, 0.05, 0.6);
MS("cl-high", 0.4, 0.34, 3.0, 0.8);
S("ai/cl-buzz", 0.05, 0.5, 1.4, 0.3);                                         // the phone buzz ...
S("ai/cl-fusuma", 1.6, 0.4, 2.2, 0.5);                                        // ... then from nowhere a wooden door sliding (unseen)
M("cl-drone", at("L02") - 0.1, at("L03") + 0.6, 0.22, 0.3, 0.9);
// ---- Everyday (CALM) L03-L05: music almost gone, morning birds, kettle, a few warm koto notes; only on 'missing' one low note slips in
SL("ai/cl-morning", at("L03") - 0.2, end("L04"), 0.3, 0.6, 0.6);
M("cl-koto", at("L03") + 0.4, end("L05") + 0.3, 0.16, 1.0, 0.8);
S("ai/cl-lock", w("L04", "locks") + 0.2, 0.5, 0.9, 0.2, 1);   // Sol r2-9: the latch insert (S04a): the key turns on "locks"
S("ai/cl-fusuma", sAt("S03a").at + 1.0, 0.3, 1.2, 0.3); S("ai/cl-lock", sAt("S03a").at + 1.95, 0.5, 0.9, 0.2);   // Sol r2 (R1-55, FIX 4): slide with his hand on the panel (+1.0), the key turn (+1.95)
 S("ai/cl-lock", sAt("S03a").at + 3.5, 0.45, 0.9, 0.2, 1); S("ai/cl-lock", sAt("S03a").at + 4.1, 0.45, 0.9, 0.2, 2); S("ai/cl-lock", sAt("S03b").at + 0.15, 0.3, 0.9, 0.2, 3);   // lock click at the door, then the two rattles heard from outside at the start of S3b
S("ai/cl-kettle", at("L04") - 0.3, 0.3, 5.5, 1.0);
SL("ai/fridge-hum", at("L04") + 0.2, end("L05"), 0.12, 0.4, 0.5);
MS("cl-drone", w("L04", "missing") - 0.05, 0.2, 3.0, 1.0, 1);                 // the one low note
// ---- The line L06: one koto string bends down on "lower", then a dry tick
MS("cl-bend", w("L06", "lower") - 0.1, 0.38, 2.6, 0.8);
S("ai/cl-tick", w("L06", "lower", 0, true) + 0.3, 0.6, 0.6, 0.1);
// ---- Camera L08: soft taiko pulse starts (heartbeat), slowly speeds up
M("cl-pulse", at("L08"), at("L08") + 1.5, 0.2, 0.3, 0.15, 0, 1.0);
M("cl-pulse", at("L08") + 1.4, end("L08") + 0.1, 0.25, 0.15, 0.15, 0, 1.12);
M("cl-pulse", end("L08"), at("L09") + 1.2, 0.28, 0.15, 0.9, 0, 1.25);           // ... and fades away into the calm office
S("ai/cl-tick", sAt("S08").at + 0.9, 0.35, 0.6, 0.1);                         // the camera set on the shelf
// ---- Office (CALM) -> buzz L09: office hum + keyboards, the pulse gone; the high rise climbs for ~1.5 s, then 0.3 s TOTAL silence, then the buzz
SL("ai/cl-office", at("L09") - 0.55, buzz - 0.3, 0.35, 0.3, 0.04);
for (const dt of [2.3, 1.9, 1.45, 1.1]) S("ai/key-press", buzz - dt, 0.18, 0.4, 0.05, Math.round(dt * 10));
MS("cl-rise", buzz - 1.8, 0.28, 1.5, 0.04);
S("ai/cl-buzz", buzz, 0.75, 2.4, 0.4);                                        // silence [buzz-0.3, buzz], then the buzz
// ---- Feed L10: high string tremolo creeps in under the grainy picture
M("cl-high", at("L10") - 0.1, end("L10") + 0.4, 0.28, 0.7, 0.4, 1);
// ---- Police L11-L12: string ostinato, pulse faster, each lock/window check lands on a beat
M("cl-strings", at("L11") - 0.1, end("L12") + 0.1, 0.26, 0.3, 0.1);
M("cl-pulse", at("L11") - 0.1, end("L12") + 0.1, 0.28, 0.3, 0.1, 1, 1.4);
S("ai/cl-police", sAt("S11b").at - 0.3, 0.45, 6.0, 1.0);
for (const [wd, k] of [["door", 0], ["locked", 1], ["shut", 2]]) { MS("cl-hit", w("L12", wd) - 0.02, 0.22, 1.0, 0.4, k); S("ai/cl-lock", w("L12", wd) - 0.02, 0.4, 0.9, 0.2, k); }
S("ai/cl-tick", w("L12", "every"), 0.4, 0.6, 0.1);
// ---- Still inside L13: everything drops to a sub boom + low drone
MS("cl-turn", at("L13") - 0.05, 0.5, 5.0, 1.5);
M("cl-drone", at("L13") + 0.4, end("L13") + 0.3, 0.18, 0.5, 0.5, 0);
S("ai/cl-fusuma", at("L13") + 1.0, 0.3, 2.0, 0.5);                            // the tatami door slides a few cm by itself
// ---- Search L14: ticking pulse; on "empty" a soft major chord lifts (false relief)
M("cl-ticks", at("L14") - 0.1, w("L14", "empty"), 0.26, 0.3, 0.08);
S("ai/cl-torch", at("L14") + 0.2, 0.4, 0.6, 0.1); S("ai/cl-torch", at("L14") + 1.6, 0.4, 0.6, 0.1, 1); S("ai/cl-tatami", at("L14") + 2.4, 0.3, 1.5, 0.4);
MS("cl-relief", w("L14", "empty"), 0.4, at("L15") - w("L14", "empty") + 0.05, 0.3);
// ---- Looks up L15: music cuts out, only room tone and the fridge hum far away
SL("ai/cl-room", at("L15") - 0.05, end("L16") - 0.05, 0.3, 0.1, 0.25);
// 30 Nov: hum dropped. SL("ai/fridge-hum", at("L15") - 0.05, end("L16") - 0.05, 0.08, 0.1, 0.25, 1);
// ---- Shelf L16-L17: one held breath, a barely audible rising harmonic, the fusuma slide; 0.5 s silence before L17
M("cl-rise", at("L16") + 0.3, end("L16") + 0.05, 0.14, 2.5, 0.1, 1);
S("ai/cl-breath", at("L17") - 0.3, 0.45, 1.4, 0.3);                           // the ONE breath
S("ai/cl-fusuma", w("L17", "slides") - 0.05, 0.45, 1.5, 0.3);
// ---- Eyes L17 end: hard sting (string cluster + low hit), then 0.5 s silence before L18
MS("cl-hard", eyeT, 0.85, at("L18") - 0.5 - eyeT, 0.25);
// ---- Her (CALM) L18-L21: low sad cello + one koto, slow; dread turns into pity; quiet breath on L21
M("cl-cello", at("L19") - 0.2, end("L21") + 0.3, 0.24, 1.2, 0.8);
M("cl-koto", at("L19"), end("L21"), 0.12, 1.5, 0.8, 1);
S("ai/cl-breath", at("L21") + 0.3, 0.2, 1.5, 0.4, 1);
// ---- Home L22: evening crickets, the drone returns and swells slowly; 0.4 s dip before L23, the swell stops dead on "home" with the hard cut
SL("ai/cl-evening", at("L21") + 1.8, end("L22") + 0.05, 0.22, 1.0, 0.08);
S("ai/cl-lock", sAt("S22").at + 0.5 * sAt("S22").d, 0.4, 0.9, 0.2, 2); S("ai/cl-fusuma", sAt("S22").at + 0.62 * sAt("S22").d, 0.25, 1.2, 0.3);
M("cl-swell", at("L22") - 0.2, end("L22") + 0.05, 0.34, end("L22") - at("L22") - 0.2, 0.05);
M("cl-swell", at("L23") - 0.05, DUR + 0.2, 0.5, 0.3, 0.01, 1);                  // no tail: the mix is cut at DUR
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("CUES", JSON.stringify({ buzzAt: +buzz.toFixed(2), eyes: +eyeT.toFixed(2), musicOutL15: +at("L15").toFixed(2), silenceBeforeL17: [+(end("L16") + 0.05).toFixed(2), +at("L17").toFixed(2)], silenceBeforeL23: [+(end("L22") + 0.05).toFixed(2), +at("L23").toFixed(2)], dead: DUR }));
console.log("mix", mixPath, "inputs", k, "dur", DUR, standin.length ? "STAND-INS: " + [...new Set(standin)].join(", ") : "all own sounds present", missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "");
