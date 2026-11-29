// The sound mix for the rough draft: voices (times from gm.mjs) + Sol's cue sheet (project files ghost-month/sol-music/answer.md) + sfx.
//   node storyboards/series/legend/ghost-month/gm-mix.mjs out/legend-ghost/mix.wav
// MUSIC OUT (Sol): before the whistle, a beat before "Thank you" and through the head fire going out, before the second tap
// and through the head turn, before "And tonight..." through the last line; hard cut of every track at the end.
// The whistle is synthesised here from Sol's four notes (D5 F5 E5 B4, three eighths + a quarter at 80 BPM): exact pitches.
import { readFileSync, existsSync, readdirSync, writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { LINE, DUR } from "./gm.mjs";
const OUT = "out/legend-ghost", SND = `${OUT}/sound`, [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const man = (d) => existsSync(`${SND}/${d}/manifest.json`) ? JSON.parse(readFileSync(`${SND}/${d}/manifest.json`, "utf8").replace(/NaN/g, "null")).sounds : [];
const MUS = man("music"), SFX = man("sfx"), missing = [];
const pick = (arr, dir, id, k = 0) => { const m = arr.find((s) => s.id === id); if (!m || !m.files.length) { missing.push(id); return null; } return `${SND}/${dir}/${m.files[k % m.files.length]}`; };
const ins = [], f = [];
const add = (file, t0, gain, extra = "") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25) => { if (!file || t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},`); };
const at = (id) => LINE[id].at, end = (id) => LINE[id].end, nw = (s) => s.toLowerCase().replace(/[^a-z0-9']/g, "");
const w = (id, p, k = 0) => { let xs = LINE[id].words.filter((q) => nw(q[0]) === p); if (xs.length <= k) xs = LINE[id].words.filter((q) => nw(q[0]).startsWith(p)); return LINE[id].at + xs[k][1]; };
// voices (silences longer than 0.5 s were shortened in gm.mjs: lay the take down in pieces)
for (const ln of Object.values(LINE)) {
  const g = { K: 1.15, N: 1.0, G: 1.0, W: 1.3 }[ln.who], fl = `${OUT}/vo/${ln.id}.wav`;
  const eq = ln.who === "K" ? "highshelf=f=3000:g=7," : "";   // L08 read muffled (voicebright 0.30 %): lift the kid's air
  if (!ln.cuts.length) { add(fl, ln.at, g, eq); continue; }
  let pos = 0, out = 0; const segs = [...ln.cuts, [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + out, g, `${eq}atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`); out += (a < 1e8 ? a : 0) - pos; pos = b; }
}
// the whistle: a boy's breathy whistle, a little vibrato, each note with its own swell
function whistle(path) {
  const sr = 44100, notes = [[587.33, 0.375], [698.46, 0.375], [659.26, 0.375], [493.88, 0.8]], out = [];
  let ph = 0, n0 = 0, seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * 2 - 1; };
  notes.forEach(([fq, d], i) => { const N = Math.round(d * sr); for (let j = 0; j < N; j++) { const t = j / sr, env = Math.min(1, t / 0.03) * Math.min(1, (d - t) / 0.06) * (i === 3 ? Math.exp(-t * 0.9) : 1), vib = 1 + 0.006 * Math.sin(2 * Math.PI * 5.5 * (n0 + j) / sr); ph += 2 * Math.PI * fq * vib / sr; out.push((Math.sin(ph) * 0.55 + 0.08 * Math.sin(2 * ph) + rnd() * 0.035) * env * 0.6); } n0 += N; });
  const pre = Math.round(0.12 * sr), buf = Buffer.alloc(44 + (out.length + pre) * 2); buf.write("RIFF", 0); buf.writeUInt32LE(36 + (out.length + pre) * 2, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22); buf.writeUInt32LE(sr, 24); buf.writeUInt32LE(sr * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE((out.length + pre) * 2, 40);
  for (let i = 0; i < pre; i++) buf.writeInt16LE(Math.round(rnd() * 600 * (i / pre)), 44 + i * 2);   // the breath before it
  out.forEach((v, i) => buf.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + (pre + i) * 2)); writeFileSync(path, buf);
}
mkdirSync(SND, { recursive: true }); whistle(`${SND}/whistle.wav`);
const M = (id, a, b, g, fi = 0.3, fo = 0.3, k = 0) => loop(pick(MUS, "music", id, k), a, b, g, fi, fo);
const S = (id, t0, g, extra = "", k = 0) => add(pick(SFX, "sfx", id, k), t0, g, extra);
const SL = (id, a, b, g, fi = 0.5, fo = 0.5) => loop(pick(SFX, "sfx", id), a, b, g, fi, fo);
// cue times
const WH = end("L11") + 0.25, STOP = w("L12", "stopped"), TAP1 = w("L19", "tapped"), TAP2 = w("L21", "tapped"), WHO = w("L22", "who"), SLAM = end("L18") + 0.12, TAPEND = w("L28", "tapped");
// music (Sol's cue sheet)
M("gm-dread", 0, at("L03") - 0.1, 0.5, 0.05, 0.4);
M("gm-lane", at("L03") - 0.1, at("L05") - 0.25, 0.5, 0.4, 0.5);
M("gm-ahma", at("L05") - 0.1, end("L07") + 0.2, 0.5, 0.3, 0.3);                    // L08/L09 bare: actors + room tone
M("gm-lane", at("L10") - 0.1, WH - 0.4, 0.45, 0.3, 0.3, 1);                          // OUT before the whistle
M("gm-erhu-bent", at("L12") + 0.9, STOP + 0.05, 0.55, 0.15, 0.05);                  // the bent motif on the trailing step; cut when he stops
M("gm-envelope", at("L13") - 0.1, at("L15") - 0.6, 0.5, 0.4, 0.3);                   // OUT a beat before "Thank you"
M("gm-river", at("L17") - 0.1, w("L17", "girl") - 0.1, 0.55, 0.3, 0.2);
M("gm-river-dread", w("L17", "girl") - 0.1, SLAM, 0.55, 0.2, 0.04);                  // cut on the door slam
M("gm-tap", SLAM + 0.4, at("L21") - 0.35, 0.5, 0.3, 0.3);                           // OUT before the second tap
M("gm-altar", at("L23") - 0.15, end("L25") + 1.0, 0.5, 0.4, 0.9);
M("gm-lane", at("L26") - 0.1, end("L26") + 0.2, 0.4, 0.3, 0.3, 2);
M("gm-desk", at("L27") - 0.15, at("L28") - 0.25, 0.45, 0.2, 0.2);                   // OUT before "And tonight..."
// sfx + room tone
SL("lane-night", 0, at("L05") - 0.25, 0.3); SL("lane-night", at("L10") - 0.1, SLAM, 0.3); SL("lane-night", at("L26") - 0.1, at("L27") - 0.15, 0.25);
SL("paper-fire", at("L04") - 0.1, at("L05") - 0.3, 0.35);
S("gate-creak", w("L03", "gates") - 0.3, 0.6, "atrim=0:4,afade=t=out:st=3.2:d=0.8,");
S("gate-creak", at("L26") + 0.8, 0.5, "atrim=0:4,afade=t=out:st=3.2:d=0.8,", 1);
SL("room-fan", at("L05") - 0.1, at("L10") - 0.2, 0.25); SL("room-fan", SLAM, at("L26") - 0.15, 0.22);
add(`${SND}/whistle.wav`, WH, 0.7);
// his steps, then one step too many behind him; when he stops, both stop
for (let t = at("L12") - 0.3, i = 0; t < STOP; t += 0.55, i++) { S("slipper-step", t, 0.6, "", i); if (t > at("L12") + 0.4) S("slipper-step", t + 0.27, 0.35, "lowpass=f=2400,", i + 3); }
S("wick-hiss", end("L15") + 0.1, 0.8);
SL("river-night", at("L17") - 0.1, at("L18"), 0.3);
S("slipper-run", at("L18") - 0.05, 0.6, `atrim=0:${(SLAM - at("L18") + 0.05).toFixed(2)},`);
S("iron-door", SLAM, 0.8, "atrim=0:1.6,");
S("breath-shaky", end("L19") + 0.05, 0.6);
S("fabric-tap", TAP1, 0.9); S("fabric-tap", TAP2, 0.9, "", 1);
S("wick-hiss", WHO + 0.45, 0.8, "", 1);
SL("pc-room", at("L27") - 0.15, DUR, 0.22, 0.4, 0.02);
S("fabric-tap", TAPEND, 1.0, "", 2);
const k = ins.length / 2;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", f.join(";") + ";" + Array.from({ length: k }, (_, i) => `[a${i}]`).join("") + `amix=inputs=${k}:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5[out]`, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath]);
console.log("mix", mixPath, "inputs", k, "whistle", WH.toFixed(2), "taps", TAP1.toFixed(2), TAP2.toFixed(2), TAPEND.toFixed(2), missing.length ? "MISSING: " + [...new Set(missing)].join(",") : "all sounds present");
