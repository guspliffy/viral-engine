// Hoichi without ears: voices + score + sounds -> out/legend-hoichi/mix.wav (1x, END of timing.json).
//   node storyboards/series/legend/hoichi/hoichi-mix.mjs [out/legend-hoichi/mix.wav]        run make-timing.py first (tightened voices in out/legend-hoichi/vo)
// Runs score.py (all notes, sounds, the voices' places and the ducking; every time comes from timing.json, so a new time only needs a re-run), then sets the
// loudness: one gain + a look-ahead limiter at 4x (never loudnorm's moving gain: the silence after the snap must stay exactly nothing), trimmed until
// I = -14.5 LUFS and TP <= -1.0 dBTP. Prints: stems per shot, sound cues, voice margin per line, the silence, the pitch of the lute against the typed tune.
// Writes score-only.mp3 + mix.mp3 and copies them to /mnt/project-files/videos/folklore-legend/hoichi/sound/.
// Needs the instrument pack hoichi-inst.npz + TimGM6mb.sf2 (that folder or out/legend-hoichi/; how to build it: head of score.py).
import { readFileSync, mkdirSync, copyFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname, TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), OUT = "out/legend-hoichi", ST = `${OUT}/stems`, [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
mkdirSync(dirname(mixPath), { recursive: true }); mkdirSync(ST, { recursive: true });
const SR = 44100, END = TJ.end, LUFS = -14.5, TPMAX = -1.1, db = (v) => 20 * Math.log10(Math.max(v, 1e-9)), rd = (p) => JSON.parse(readFileSync(`${ST}/${p}.json`, "utf8"));
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 29 });
const pcm = (p, af = null) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...(af ? ["-af", af] : []), "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 29 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const rms = (x, a, b) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(a * SR)); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return db(Math.sqrt(s / Math.max(1, n))); };
if (!process.env.SKIP_SCORE) { const sc = spawnSync("python3", [D + "score.py", ".", D + "timing.json", ST, `${OUT}/vo`], { encoding: "utf8", maxBuffer: 1 << 28 }); if (sc.status !== 0) { console.error(sc.stdout, sc.stderr); process.exit(1); } console.log(sc.stdout.trim()); }
const T = rd("tables"), SFXC = rd("sfx_cues");
// ---- loudness: gain, limiter, nothing at all between the snap and the music that comes back (but the two lines)
const meas = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), tp: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]), lra: parseFloat(s.match(/LRA:\s+(-?[\d.]+) LU/)[1]) }; };
const l28 = TJ.lines.L28, l29 = TJ.lines.L29, holes = [[T.quiet, l28.at - .01], [l28.at + l28.dur + .1, l29.at - .01], [l29.at + l29.dur + .1, T.back - .06]].filter(([a, b]) => b > a);
const zero = holes.map(([a, b]) => `volume=0:enable='between(t,${a.toFixed(3)},${b.toFixed(3)})'`).join(",");
let gain = LUFS - meas(`${ST}/premaster.wav`).I, ceil = -1.4, ms;
for (let k = 0; k < 8; k++) {
  ff("-i", `${ST}/premaster.wav`, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=${(10 ** (ceil / 20)).toFixed(4)}:attack=3:release=70:level=disabled:latency=1,aresample=44100,${zero},atrim=0:${END},apad=whole_dur=${END}`, "-ar", "44100", "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  ms = meas(mixPath); if (Math.abs(ms.I - LUFS) <= .25 && ms.tp <= TPMAX) break; if (ms.tp > TPMAX) ceil -= ms.tp - TPMAX + .05; gain += LUFS - ms.I;
}
const fin = pcm(mixPath), [mu, sx, vo] = ["music", "sfx", "voice"].map((n) => pcm(`${ST}/${n}.wav`));
ff("-i", `${ST}/music.wav`, "-af", `volume=${gain.toFixed(2)}dB,alimiter=limit=0.89:level=disabled`, "-codec:a", "libmp3lame", "-q:a", "2", `${OUT}/score-only.mp3`); ff("-i", mixPath, "-codec:a", "libmp3lame", "-q:a", "2", `${OUT}/mix.mp3`);
const SND = "/mnt/project-files/videos/folklore-legend/hoichi/sound"; try { mkdirSync(SND, { recursive: true }); for (const f of ["score-only.mp3", "mix.mp3"]) copyFileSync(`${OUT}/${f}`, `${SND}/${f}`); } catch (e) { console.log("copy to", SND, "failed:", e.message); }
console.log(`mix ${mixPath} ${(fin.length / SR).toFixed(2)} s, gain ${gain.toFixed(1)} dB, ${ms.I} LUFS, true peak ${ms.tp} dBTP, LRA ${ms.lra} ${Math.abs(ms.I - LUFS) <= .7 && ms.tp <= -1 ? "ok" : "FAIL"}`);
// ---- tables
const f0 = (v) => (v <= -99 ? "-inf" : v.toFixed(0)).padStart(5);
console.log("\nSTEMS per shot (dBFS RMS, final gain): shot t0-t1 view | music | sounds | voice | mix | cues");
for (const s of TJ.shots) console.log(`  ${String(s.shot).padStart(2)} ${s.t0.toFixed(1).padStart(5)}-${s.t1.toFixed(1).padEnd(5)} ${s.view.padEnd(6)} | ${[mu, sx, vo].map((x) => f0(rms(x, s.t0, s.t1) <= -99 ? -180 : rms(x, s.t0, s.t1) + gain)).join(" | ")} | ${f0(rms(fin, s.t0, s.t1))} | ${SFXC.filter((c) => c.t >= s.t0 && c.t < s.t1).length}`);
const by = {}; for (const c of SFXC) (by[c.id] ??= []).push(c.t.toFixed(2)); console.log(`\nSOUND CUES: ${SFXC.length}, before the snap ${SFXC.filter((c) => c.t < T.snap).length}, kinds ${Object.keys(by).length}`); for (const [k, v] of Object.entries(by)) console.log(`  ${k.padEnd(30)} x${String(v.length).padStart(3)}  ${v.join(" ")}`);
console.log("\nVOICE over everything else, 300-4000 Hz (rule >= 6 dB):"); console.log(Object.entries(T.margin).map(([i, m]) => `${i} ${TJ.lines[i].who} ${m.toFixed(1)}${m < 6 ? " FAIL" : ""} (duck ${T.depth[i].toFixed(0)})`).join(" | "));
const S28 = [T.snap, T.quiet]; console.log(`\nTHE SILENCE: snap ${rms(fin, S28[0], S28[0] + .1).toFixed(1)} dBFS; ` + holes.map(([a, b]) => `${a.toFixed(2)}-${b.toFixed(2)} ${rms(fin, a + .005, b - .005) <= -119 ? "digital zero" : rms(fin, a + .005, b - .005).toFixed(1) + " dBFS"}`).join("; ") + `; music + sounds under the two lines, peak ${T.dead.map((v) => v.toFixed(6)).join(" / ")} ${Math.max(...T.dead) === 0 ? "ok" : "FAIL"}`);
// pitch: is the typed tune the strongest line in the music stem? energy at the note's first four partials against the same a half tone up and down
let N = 16384; const goer = (x, i, f) => { const w = 2 * Math.PI * f / SR, c = 2 * Math.cos(w); let a = 0, b = 0; for (let k = 0; k < N; k++) { const s = x[i + k] * (.5 - .5 * Math.cos(2 * Math.PI * k / N)) + c * a - b; b = a; a = s; } return Math.sqrt(Math.max(0, a * a + b * b - c * a * b)); }, line = (x, t, m) => { const i = Math.round((t + .06) * SR); if (i + N > x.length) return 0; let s = 0; for (let h = 1; h <= 4; h++) s += goer(x, i, h * 440 * 2 ** ((m - 69) / 12)); return s; };
const g = {}; for (const [t, m, w] of T.tune) { N = w === "dark" ? 6144 : 16384; const a = line(mu, t, m), b = Math.max(line(mu, t, m + 1), line(mu, t, m - 1)); (g[w] ??= []).push(db(a / (b + 1e-9))); }
console.log("\nTUNE against its half-tone neighbours (dB per note, > 0 = the typed note is the one that sounds):"); for (const [w, v] of Object.entries(g)) console.log(`  ${w.padEnd(6)} ${v.map((q) => q.toFixed(0)).join(" ")}`);
