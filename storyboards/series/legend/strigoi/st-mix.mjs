// The sound mix for st-draft1: voices (times from st.mjs) + Sol's cue sheet (SOL-MUSIC.md) + sfx.
//   node storyboards/series/legend/strigoi/st-mix.mjs out/legend-strigoi/mix.wav      (also writes <mix>-music.wav: the gated music stem)
// sfx / beds: generated takes when they exist (library rooster-crow / wood-door-creak), else the synthesised fallback
// out/legend-strigoi/synth/<id>.wav (st-synth.py). Exact-pitch pieces are always synthesised.
// SCORE SILENCES (mandatory, SOL-MUSIC.md): ALL music (cues, returns, tails) is gated to zero on the music bus in five windows; dialogue + sfx stay live:
//   L12 120 ms before "Then" 2100 ms | L14 100 ms before "froze" 850 ms | L17 150 ms before "I" 4150 ms | L21 150 ms before "threw" 2050 ms | L24 100 ms before "crowed" 2750 ms
// SOL-VIRAL: after L17 the aborted inhale, then HOLD s of TOTAL silence (everything gated). Hard end at DUR.
import { readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as SB from "./st.mjs";
import { LINE, DUR, TIMELINE, WDt as w, WEt as we, voFile, HOLD, INHALE, INHALE_AT, SLAM, SWING, COFFIN_TAP, STRIKE, CLICK, KNUCKLE } from "./st.mjs";
const OUT = "out/legend-strigoi", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2), stemPath = mixPath.replace(/\.wav$/, "-music.wav");
const man = (d) => { const p = `assets/${d}/ai/manifest.json`; return existsSync(p) ? JSON.parse(readFileSync(p, "utf8").replace(/NaN/g, "null")).sounds : []; };
const SFX = man("sfx"), missing = [], fellBack = [];
const SYN = (id) => { const p = `${OUT}/synth/${id}.wav`; if (!existsSync(p)) { missing.push(id); return null; } return p; };
const gen = (id, synId = id) => { const m = SFX.find((s) => s.id === id); if (m && m.files.length) return `assets/sfx/ai/${m.files[0]}`; if (!fellBack.includes(id)) fellBack.push(id); return SYN(synId); };
const ins = [], f = [], bus = { M: [], X: [], V: [] };
const add = (file, t0, gain, extra = "", b = "X") => { if (!file) return; ins.push("-i", file); const k = ins.length / 2 - 1; f.push(`[${k}:a]${extra}volume=${gain},adelay=${Math.round(Math.max(0, t0) * 1000)}:all=1[a${k}]`); bus[b].push(k); };
const loop = (file, t0, t1, gain, fi = 0.25, fo = 0.25, b = "M") => { if (t1 - t0 < 0.1) return; add(file, t0, gain, `aloop=loop=-1:size=2e9,atrim=0:${(t1 - t0).toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, t1 - t0 - fo).toFixed(2)}:d=${fo},`, b); };
const once = (file, t0, gain, len, fo = 0.3, fi = 0.005, b = "M") => add(file, t0, gain, `atrim=0:${len.toFixed(2)},afade=t=in:d=${fi},afade=t=out:st=${Math.max(0, len - fo).toFixed(2)}:d=${fo},`, b);
const at = (id) => LINE[id].at, en = (id) => LINE[id].end, S = (id) => TIMELINE.find((s) => s.id === id).at;
const W0 = (id) => at(id) + LINE[id].words[0][1];
// ---- voices (L08: the stand-in whisper while the take is broken; L17 whisper +8 dB)
for (const ln of Object.values(LINE).filter((q) => q.at != null)) {   // lines cut from the timeline (SB.CUT_LINES) have no .at
  const g = ln.id === "L17" ? 2.5 : 1.0, fl = voFile(ln.id), lim = ln.id === "L17" ? "alimiter=limit=0.9:level=disabled," : "";
  if (!ln.cuts.length) { add(fl, ln.at, g, lim, "V"); continue; }
  let pos = 0, o = 0; const segs = [...ln.cuts.map(([a, b]) => [a, b]), [1e9, 1e9]];
  for (const [a, b] of segs) { add(fl, ln.at + o, g, `atrim=${pos}${a < 1e8 ? ":" + a : ""},asetpts=PTS-STARTPTS,`, "V"); o += (a < 1e8 ? a : 0) - pos; pos = b; }
}
const G = 0.4;
// ---- the five score silences [start, end]
const SIL = [[W0("L12") - 0.12, W0("L12") - 0.12 + 2.1], [w("L14", "froze") - 0.1, w("L14", "froze") - 0.1 + 0.85], [W0("L17") - 0.15, W0("L17") - 0.15 + 4.15], [w("L21", "threw") - 0.15, w("L21", "threw") - 0.15 + 2.05], [w("L24", "crowed") - 0.1, w("L24", "crowed") - 0.1 + 2.75]];
const inSil = (t) => SIL.some(([a, b]) => t >= a - 0.02 && t <= b + 0.02);
const HOLDW = [INHALE_AT + INHALE, INHALE_AT + INHALE + HOLD];
// taps: constant tempo / accelerating
const taps = (bpm, a, b) => { const r = []; for (let t = a; t < b; t += 60 / bpm) r.push(t); return r; };
const accel = (b0, b1, a, z) => { const r = []; let t = a; while (t < z - 0.05) { r.push(t); t += 60 / (b0 + (b1 - b0) * (t - a) / (z - a)); } r.push(z); return r; };
const drum = (t, g) => once(SYN("st-drum"), t, g, 0.5, 0.2);
const damp = (t, g) => once(SYN("st-tambal-damped"), t, g, 0.5, 0.15);
// =============================================================== MUSIC (SOL-MUSIC.md; draft 2: no sustained synth drones, generated beds from recipes-strigoi.json)
const MUS = man("music"), PICK = {};
// the take with the best CLAP margin (pick.py's score) per bed, not just the first file
const bed = (id) => { const m = MUS.find((q) => q.id === id); if (!m || !m.files.length) { missing.push(id); return null; } const tk = [...(m.takes || [])].sort((a, b) => b.clap - a.clap)[0]; PICK[id] = tk ? { file: tk.file, clap: tk.clap, bpm: tk.bpm, sec: tk.durationSec } : { file: m.files[0] }; return `assets/music/ai/${PICK[id].file}`; };
const BEDS = [];   // [id, from, to, gain] for the report
const bedLoop = (id, t0, t1, g, fi = 0.4, fo = 0.5) => { BEDS.push([id, +t0.toFixed(2), +t1.toFixed(2), g]); loop(bed(id), t0, t1, g, fi, fo); };
const L04c = at("L04") - 0.05, sil1 = SIL[0][0];
// 0-6: dread (low strings, uneven swells); tambal as the nail touches (0.4 s); 60 BPM damped tambal ticks under the macro count (L02/L03 cut 30 Nov); one held cello note from "feed", resolving into the memory cut
once(SYN("st-tambal-sting"), 0.4, G * 1.4, 3.0, 1.0);
bedLoop("st-dread-low", 0, L04c, G);
taps(60, SB.MACRO_AT() + 0.1, SB.FACE_AT() - 0.1).forEach((t, i) => damp(t, G * (0.6 + 0.12 * i)));
once(SYN("st-cello-note"), SB.FACE_AT(), G * 1.2, L04c - SB.FACE_AT(), 0.4, 0.2);
// 11-20 CALM D major 64 BPM: the doina bed from the candlelit cut; lullaby notes under her numbers (A4 F#4 D4)
const calmEnd = at("L07") - 0.3;
bedLoop("st-calm-doina", L04c, calmEnd, G, 0.05, 0.7);
[["A4", "one", 2.2], ["F#4", "two", 2.2], ["D4", "three", 4.0]].forEach(([nm, wd, len]) => once(SYN(`st-lull-${nm}`), w("L05", wd), G * 1.5, len, 0.6, 0.01));
// 20-36: night tremolo from L07 to the L12 silence; first drum tap when the leak is in view; nai; twisted lullaby on "sweetheart"
bedLoop("st-night-tremolo", at("L07") - 0.1, sil1, G * 0.9, 0.5, 0.1);
taps(72, w("L07", "never"), at("L08") - 0.2).forEach((t) => drum(t, G * 1.1));
once(SYN("st-nai"), at("L07") + LINE.L07.len - 0.5, G * 0.7, 0.9, 0.5, 0.3);
once(SYN("st-nai"), at("L09"), G * 0.8, 5.0, 1.8, 0.4);
taps(72, at("L09") + 0.3, at("L10")).forEach((t) => drum(t, G * 0.45));
once(SYN("st-twisted-motif"), w("L11", "sweetheart"), G * 1.6, 3.8, 0.3, 0.01);
// 38-44: viola scrape on the first knuckle; the restarted count over the night tremolo, low
once(SYN("st-scrape"), KNUCKLE(), G * 1.5, 0.7, 0.1);
bedLoop("st-night-tremolo", SIL[0][1], SIL[1][0], G * 0.45, 0.4, 0.05);
bedLoop("st-night-tremolo", SIL[1][1], en("L15") + 0.3, G * 0.45, 0.3, 0.4);
taps(72, KNUCKLE() + 0.5, SIL[1][0]).forEach((t) => damp(t, G * 0.9));
taps(72, SIL[1][1] + 0.1, en("L15") - 0.1).forEach((t) => damp(t, G * 0.5));
// 44-50: one short high violin attack as the iris fills the keyhole; then score out (silence 3)
once(SYN("st-violin-sting"), S("16"), G * 1.6, 1.6, 0.5, 0.005);
// 50-56: build pulse from "empty", the fast build into the door swing; drum taps 84 -> 132 BPM, the last on the handle turn
{ const t0 = w("L18", "empty"), tz = SWING(), tm = at("L19") - 0.1; const tp = accel(84, 132, t0, tz);
  tp.forEach((t, i) => { drum(t, G * (0.5 + 0.6 * (t - t0) / (tz - t0))); if (i % 2) damp(t, G * 0.5); });
  bedLoop("st-build-pulse", t0, tm, G, 0.3, 0.15); bedLoop("st-build-fast", tm, tz + 0.15, G, 0.1, 0.1); }
// 56-60: pulse stops as the door opens; night tremolo very low through "my girl"; into silence 4
bedLoop("st-night-tremolo", SWING() + 0.2, at("L21") - 0.3, G * 0.3, 0.5, 0.4);
// 64-68: one soft cello note as her knees hit
once(SYN("st-cello-note"), w("L22", "knees"), G * 1.3, 4.0, 1.5, 0.1);
// 68-80: dawn release after Grandpa's first inhale; the grave bed from L25; strike after "fingernail"
const dawnT = Math.max(SIL[4][1], we("L24", "breath") + 0.05);
bedLoop("st-dawn-release", dawnT, S("25b") - 0.1, G, 0.5, 0.8);   // L25 follows L24 within 0.5 s, so the dawn bed carries through "That morning" to the lid
bedLoop("st-grave-dark", S("25b") - 0.3, DUR, G, 0.9, 0.05);   // the drone darkens as the lid lifts
once(SYN("st-tambal-sting"), STRIKE, G * 1.5, CLICK + 0.3 - STRIKE, 0.02);
// =============================================================== SFX
const room = gen("st-room-tone");
loop(room, 0, DUR, 0.08, 0.1, 0.02, "X");
const one = (id, t, g, len, fo = 0.3, synId = id) => once(gen(id, synId), t, g, len, fo, 0.005, "X");
const lp = (id, a, b, g, fi = 0.3, fo = 0.3) => loop(gen(id), a, b, g, fi, fo, "X");
const L15 = voFile("L15");
// frame 0: the nail touches a millet grain (0.4 s); the whispered count through wood under L01 (made from the L15 take)
one("st-millet-tick-1", 0.4, 0.8, 0.14, 0.02);
add(L15, 0.3, 0.3, `lowpass=f=1100,aecho=0.7:0.5:70|130:0.35|0.2,atrim=0:${(en("L01") - 0.5).toFixed(2)},afade=t=out:st=${(en("L01") - 0.9).toFixed(2)}:d=0.4,`);
// shot 3: the nail ticks a grain about every 0.4 s
for (let i = 0; i < 5; i++) one(`st-millet-tick-${(i % 3) + 1}`, S("3") + 0.5 + i * 0.4, 0.55, 0.14, 0.02);
one("st-bowl-knock", S("6") + 0.05, 0.7, 0.4, 0.1);                                  // the bowl touches wood in the quiet
one("st-wheat-rush", S("7") + 0.1, 0.18, 1.2, 0.5);                                   // the pour
one("st-bolt-slide", w("L11", "sweetheart") + 0.03, 0.9, 0.45, 0.05);                 // the bolt slides open
one("st-nail-drag", S("13") + 0.5, 0.3, 0.8, 0.3);                                    // the nail lifts
one("st-nail-drag", KNUCKLE() - 0.15, 0.7, 1.0, 0.3);                                 // nail drag on the sill
[0.35, 0.47, 0.62].forEach((d, i) => one(`st-millet-tick-${i + 1}`, w("L14", "pinch") + d, 0.6, 0.14, 0.02));
one("st-millet-tick-2", SIL[1][1] - 0.3, 0.8, 0.14, 0.02);                            // silence 2: the last millet tick, then "one"
["one", "two", "three"].forEach((wd, i) => one(`st-millet-tick-${(i + 2) % 3 + 1}`, w("L15", wd) + 0.12, 0.5, 0.14, 0.02));
once(SYN("st-inhale-cut"), INHALE_AT, 1.0, INHALE, 0.004, 0.01, "X");                // Ioana's inhale, cut off dead
lp("st-latch-rattle", S("18"), SWING(), 0.5, 0.2, 0.1);
one("st-bolt-clack", SWING(), 0.5, 0.4, 0.1);
one("wood-door-creak", SWING() + 0.3, 0.55, 1.6, 0.4, "st-door-creak");
// silence 4: wheat rushing, hitting cloth, scattering
{ const t = w("L21", "threw"); one("st-wheat-rush", t - 0.05, 0.9, 1.6, 0.4); one("st-cloth-hit", t + 0.3, 0.8, 0.5, 0.2); one("st-scatter", t + 0.5, 0.9, 1.7, 0.4); }
// overlapping whispered counts return (L15 / L08 takes, through wood)
{ const a = w("L22", "grains"), z = SLAM() - 0.1;
  for (const [fl, d, g] of [[L15, 0, 0.3], [L15, 0.9, 0.22], [voFile("L08"), 0.4, 0.3]]) add(fl, a + d, g, `lowpass=f=1500,aecho=0.6:0.5:60:0.3,atrim=0:${(z - a - d).toFixed(2)},afade=t=out:st=${(z - a - d - 0.3).toFixed(2)}:d=0.3,`); }
one("st-door-slam", SLAM(), 1.0, 1.0, 0.3);
one("st-bolt-clack", w("L23", "bolted") + 0.25, 0.8, 0.4, 0.1);
// silence 5: one rooster outside, then Grandpa's inhale
one("rooster-crow", w("L24", "crowed") + 0.12, 0.7, 2.0, 0.5, "st-rooster");
one("st-inhale", w("L24", "took") - 0.25, 0.6, 1.1, 0.3);
one("st-soil", S("25b"), 0.6, 2.2, 0.5);
one("st-coffin-tap", COFFIN_TAP(), 1.0, 0.5, 0.2);
one("st-millet-tick-3", S("27") + 0.35, 0.6, 0.14, 0.02);                             // one dry grain on wood at the nail reveal
one("st-nail-click", CLICK, 1.0, 0.1, 0.01);
// =============================================================== buses: music gated by the five silences, all else gated by the eye hold, then the hard end
const gate = (list) => list.map(([a, b]) => `volume='1-between(t,${a.toFixed(3)},${b.toFixed(3)})*min(1,min(t-${a.toFixed(3)},${b.toFixed(3)}-t)/0.02)':eval=frame`).join(",");
const lab = (a) => a.map((k) => `[a${k}]`).join("");
const g = f.join(";") + `;${lab(bus.V)}amix=inputs=${bus.V.length}:normalize=0,asplit=2[V][Vk];${lab(bus.M)}amix=inputs=${bus.M.length}:normalize=0,asetnsamples=n=64[Mr];[Mr][Vk]sidechaincompress=threshold=0.03:ratio=4:attack=30:release=400:makeup=1,${gate(SIL)},asplit=2[M][Ms];${lab(bus.X)}amix=inputs=${bus.X.length}:normalize=0,asetnsamples=n=64,${gate([HOLDW])}[X];[M][X][V]amix=inputs=3:normalize=0,atrim=0:${DUR.toFixed(2)},loudnorm=I=-14:TP=-1.5,atrim=0:${DUR.toFixed(2)},afade=t=out:st=${(DUR - 0.012).toFixed(3)}:d=0.012[out];[Ms]atrim=0:${DUR.toFixed(2)}[ms]`;
execFileSync("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", g, "-map", "[out]", "-ar", "44100", "-ac", "2", mixPath, "-map", "[ms]", "-ar", "44100", "-ac", "2", stemPath], { maxBuffer: 1 << 26 });
console.log("beds", JSON.stringify(BEDS), "picks", JSON.stringify(PICK));
console.log("mix", mixPath, "inputs", ins.length / 2, "dur", DUR, "silences", SIL.map(([a, b]) => `${a.toFixed(3)}-${b.toFixed(3)}`).join(" "), "hold", HOLDW.map((x) => x.toFixed(3)).join("-"), missing.length ? "MISSING: " + missing.join(",") : "all sounds present", fellBack.length ? "| synth fallback for: " + fellBack.join(",") : "");
