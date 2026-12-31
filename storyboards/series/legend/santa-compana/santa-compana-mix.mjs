// Don't take the cross (Santa Compana): voices + score + sound effects -> out/legend-santa-compana/mix.wav (1x board clock, timing.json end = 97.4 s).
//   node storyboards/series/legend/santa-compana/santa-compana-mix.mjs [out/legend-santa-compana/mix.wav] [--keep-stems]     (~70 s; the first run ever fetches the notes)
// Re-reads timing.json and out/legend-santa-compana/vo/*.wav (missing: python3 CLIP/make-timing.py), runs score.py (music.wav, sfx.wav, cue lists), then:
//   voices: 10 ms fade in, never trimmed; every line at the same level of its voiced part; L04 (the dead) = one take, five times, under cloth; L20 a treble lift
//   LEVELER: music and sounds each go through a slow curve (loud places are held, quiet ones stay quiet), then duck under each line until the voice stands MARGIN over
//   everything else in 300-4000 Hz: only the voice's own range gives way, basses and air stay; music more than the sounds. Master = one gain to LUFS + a look-ahead limiter at 4x; NO loudness automat: it would lift the silence at 51.55.
// Prints: shots, sound cues, music cues, voice margins, dead cuts, loudness. Writes score-only.mp3 + mix.mp3 and copies them to /mnt/.../santa-compana/sound/.
import { readFileSync, mkdirSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname, args = process.argv.slice(2);
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), OUT = D + "../../../../out/legend-santa-compana", mixPath = args.find((a) => !a.startsWith("--")) ?? `${OUT}/mix.wav`;
const ST = `${OUT}/stems`, TMP = `${OUT}/tmp`; for (const d of [dirname(mixPath), ST, TMP]) mkdirSync(d, { recursive: true });
const SR = 44100, END = TJ.end, C = TJ.cues, NS = Math.round(END * SR), db = (v) => 20 * Math.log10(Math.max(v, 1e-9)), lin = (d) => 10 ** (d / 20);
// ---- levels (dB)
const MUSIC = -3, SFX = -1;                       // stems as score.py writes them
const HOLD_M = [-17, 1.9], HOLD_S = [-18, 1.9];   // leveler: over this short-time level (0.25 s RMS) the curve bends by this ratio
const VOICE = -17, SPK = { N: 0, I: 0, B: 0, D: 1 };   // voiced part of a line, whole band, RMS
const MARGIN = 6.9, SFX_SHARE = .62, REST = .35;  // the rule is 6 dB; sounds duck by this share of what the music ducks; lows and air (outside 280-4200 Hz) only by REST of it
const LUFS = -14, TP = -1.3;
// ---- tools
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 29 });
const pcm = (p, af = null, sr = SR) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...(af ? ["-af", af] : []), "-ac", "1", "-ar", String(sr), "-f", "f32le", "-"], { maxBuffer: 1 << 29 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const stereo = (p) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, "-ac", "2", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 29 }), a = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), L = new Float32Array(NS), R = new Float32Array(NS); for (let i = 0; i < NS && 2 * i + 1 < a.length; i++) { L[i] = a[2 * i]; R[i] = a[2 * i + 1]; } return [L, R]; };
const wav = (p, L, R = L) => { const n = L.length * 8, h = Buffer.alloc(44), d = new Float32Array(L.length * 2); for (let i = 0; i < L.length; i++) { d[2 * i] = L[i]; d[2 * i + 1] = R[i]; } h.write("RIFF", 0); h.writeUInt32LE(36 + n, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 8, 28); h.writeUInt16LE(8, 32); h.writeUInt16LE(32, 34); h.write("data", 36); h.writeUInt32LE(n, 40); writeFileSync(p, Buffer.concat([h, Buffer.from(d.buffer)])); };
const rms = (xs, a, b) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(a * SR)); i < Math.min(NS, Math.round(b * SR)); i++) { for (const x of xs) s += x[i] * x[i]; n++; } return db(Math.sqrt(s / Math.max(1, n * xs.length))); };
const smooth = (x, w) => { let cur = x; for (let q = 0; q < 2; q++) { const c = new Float64Array(NS + 1); for (let i = 0; i < NS; i++) c[i + 1] = c[i] + cur[i]; const o = new Float32Array(NS); for (let i = 0; i < NS; i++) { const a = Math.max(0, i - w), b = Math.min(NS, i + w); o[i] = (c[b] - c[a]) / (b - a); } cur = o; } return cur; };
// ---- 1. score + sounds
if (!existsSync(`${OUT}/vo/L01.wav`)) execFileSync("python3", [D + "make-timing.py"], { stdio: "inherit" });
if (!args.includes("--keep-stems")) { const s = spawnSync("python3", [D + "score.py", ST], { encoding: "utf8", maxBuffer: 1 << 28 }); if (s.status !== 0) { console.error(s.stdout, s.stderr); process.exit(1); } console.log(s.stdout.trim()); }
const STOPS = [["burst closes", C.clothArrives], ["silence", C.hold], ["rooster", C.rooster], ["black", C.black]];
const level = (p, gain, [th, ratio]) => {   // the leveler; its gain never looks across a dead stop
  const [L, R] = stereo(p), g = lin(gain), e = new Float32Array(NS); for (let i = 0; i < NS; i++) { L[i] *= g; R[i] *= g; e[i] = (L[i] * L[i] + R[i] * R[i]) / 2; }
  const s = smooth(e, Math.round(.125 * SR)), k = new Float32Array(NS); for (let i = 0; i < NS; i++) { const d = 10 * Math.log10(s[i] + 1e-12); k[i] = d > th ? lin((th - d) * (1 - 1 / ratio)) : 1; }
  for (let i = 0; i < NS; i++) { L[i] *= k[i]; R[i] *= k[i]; } return [L, R];
};
const MU = level(`${ST}/music.wav`, MUSIC, HOLD_M), FX = level(`${ST}/sfx.wav`, SFX, HOLD_S);
const SFXC = JSON.parse(readFileSync(`${ST}/sfx_cues.json`, "utf8")), MUSC = JSON.parse(readFileSync(`${ST}/music_cues.json`, "utf8"));
// ---- 2. voices
const BAND = "highpass=f=300,lowpass=f=4000", ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
const CH = { L20: "highpass=f=80,treble=g=4:f=3200:t=s,equalizer=f=2600:t=o:w=1.2:g=1.5", L08: "highpass=f=80,treble=g=2:f=3500:t=s", L18: "highpass=f=90,equalizer=f=3000:t=o:w=1.2:g=2" };
const vL = new Float32Array(NS), vR = new Float32Array(NS), add = (y, t, gl, gr) => { const i = Math.round(t * SR); for (let k = 0; k < y.length && i + k < NS; k++) { vL[i + k] += y[k] * gl; vR[i + k] += y[k] * gr; } };
const voiced = (x) => { const w = 882, e = []; for (let i = 0; i + w < x.length; i += w) { let s = 0; for (let k = 0; k < w; k++) s += x[i + k] ** 2; e.push(s / w); } const m = Math.max(...e), v = e.filter((q) => q > m * 1e-3); return 10 * Math.log10(v.reduce((a, b) => a + b, 0) / v.length); };
for (const id of ORDER) {
  const L = TJ.lines[id], src = `${OUT}/vo/${id}.wav`, x = pcm(src, `afade=t=in:d=0.01,${CH[id] ?? "highpass=f=75"}`), g = lin(VOICE + SPK[L.who] - voiced(x));
  if (L.who !== "D") { add(x, L.at, g, g); continue; }
  // the dead: the one take five times, a little off in time and pitch, two of them low; cloth = the top taken off, the words' own range (1.5-3 kHz) lifted
  const cloth = "highpass=f=90,equalizer=f=2100:t=o:w=1.4:g=5,lowpass=f=5200", cp = (r, tr) => pcm(src, `afade=t=in:d=0.01,asetrate=${Math.round(SR * r)},aresample=${SR},atempo=${(1 / r * tr).toFixed(4)},${cloth}`);
  for (const [y, d, a, l, r] of [[pcm(src, `afade=t=in:d=0.01,${cloth}`), 0, 1, .9, .9], [cp(.94, 1.01), .016, .6, 1, .25], [cp(1.06, .99), .024, .5, .25, 1], [cp(.79, 1), .01, .62, .8, .5], [cp(.84, 1.015), .034, .5, .4, .9]]) add(y, L.at + d, g * a * l * .8, g * a * r * .8);
}
const split = ([L, R]) => {      // [the voice's range, the rest], in phase with each other
  wav(`${TMP}/s.wav`, L, R); ff("-i", `${TMP}/s.wav`, "-filter_complex", "acrossover=split=280 4200:order=4th[a][b][c];[a][c]amix=inputs=2:normalize=0[r]", "-map", "[b]", "-c:a", "pcm_f32le", `${TMP}/mid.wav`, "-map", "[r]", "-c:a", "pcm_f32le", `${TMP}/rest.wav`); return [stereo(`${TMP}/mid.wav`), stereo(`${TMP}/rest.wav`)];
};
const band = (L, R) => { wav(`${TMP}/x.wav`, L, R); return pcm(`${TMP}/x.wav`, BAND); };
const [mM, mR_] = split(MU), [sM, sR_] = split(FX), vB = band(vL, vR), P = [mM, mR_, sM, sR_], PB = P.map((x) => band(...x));
// ---- 3. duck under every line until it has its margin (music gives way more than the sounds)
const depth = Object.fromEntries(ORDER.map((id) => [id, 0]));
const envOf = () => { const d = new Float32Array(NS); for (const id of ORDER) { const L = TJ.lines[id], a = Math.round((L.at - .1) * SR), b = Math.round((L.voEnd + .12) * SR); for (let i = Math.max(0, a); i < Math.min(NS, b); i++) d[i] = Math.min(d[i], -depth[id]); } const s = smooth(d, Math.round(.05 * SR)); return [1, REST, SFX_SHARE, SFX_SHARE * REST].map((q) => s.map((v) => lin(v * q))); };
const marginOf = (g) => Object.fromEntries(ORDER.map((id) => { const L = TJ.lines[id]; let v = 0, r = 0; for (let i = Math.round(L.at * SR); i < Math.min(NS, Math.round(L.voEnd * SR)); i++) { v += vB[i] ** 2; r += (PB[0][i] * g[0][i] + PB[1][i] * g[1][i] + PB[2][i] * g[2][i] + PB[3][i] * g[3][i]) ** 2; } return [id, 10 * Math.log10(v / (r + 1e-12))]; }));
let G = envOf(), M; for (let q = 0; q < 14; q++) { M = marginOf(G); let bad = 0; for (const id of ORDER) if (M[id] < MARGIN - .15) { depth[id] += (MARGIN - M[id]) * 1.15 + .1; bad++; } if (!bad) break; G = envOf(); } M = marginOf(G);
const ch = (a, b, c) => P[a][c].map((v, i) => v * G[a][i] + P[b][c][i] * G[b][i]), mL = ch(0, 1, 0), mR = ch(0, 1, 1), sL = ch(2, 3, 0), sR = ch(2, 3, 1); wav(`${OUT}/sfx-only.wav`, sL, sR);
const pL = mL.map((v, i) => v + sL[i] + vL[i]), pR = mR.map((v, i) => v + sR[i] + vR[i]); wav(`${OUT}/premaster.wav`, pL, pR);
// ---- 4. master: one gain, one limiter
const meas = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), tp: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]), lra: parseFloat(s.match(/LRA:\s+(-?[\d.]+) LU/)[1]) }; };
let gain = LUFS - meas(`${OUT}/premaster.wav`).I, lim = TP, ms; const g0 = gain;
for (let q = 0; q < 6; q++) {
  ff("-i", `${OUT}/premaster.wav`, "-af", `volume=${gain.toFixed(2)}dB,aresample=176400,alimiter=limit=${lin(lim).toFixed(4)}:attack=4:release=70:level=false,aresample=${SR},atrim=0:${END},apad=whole_dur=${END}`, "-ar", String(SR), "-ac", "2", "-c:a", "pcm_s16le", mixPath);
  ms = meas(mixPath); const dI = LUFS - ms.I; if (Math.abs(dI) <= .2 && ms.tp <= -1) break; if (ms.tp > -1) lim -= ms.tp + 1.15; gain += dI;
}
wav(`${OUT}/score-only.wav`, mL.map((v) => v * lin(g0)), mR.map((v) => v * lin(g0)));
for (const n of ["score-only", "mix"]) ff("-i", n === "mix" ? mixPath : `${OUT}/${n}.wav`, "-af", "alimiter=limit=0.88:level=false", "-codec:a", "libmp3lame", "-q:a", "2", `${OUT}/${n}.mp3`);
const SND = "/mnt/project-files/videos/folklore-legend/santa-compana/sound"; try { mkdirSync(SND, { recursive: true }); for (const n of ["score-only", "mix"]) copyFileSync(`${OUT}/${n}.mp3`, `${SND}/${n}.mp3`); } catch (e) { console.log("copy to", SND, "failed:", e.message); }
// ---- 5. tables
const fin = stereo(mixPath), f0 = (v) => (v < -90 ? "-inf" : v.toFixed(0)).padStart(5);
console.log("\nSHOTS (dB RMS after the master gain): music | sounds | voice | mix");
for (const s of TJ.shots) console.log(`  ${String(s.shot).padStart(2)} ${s.t0.toFixed(1).padStart(5)}-${s.t1.toFixed(1).padEnd(5)} ${s.view.padEnd(9)}|${[[mL, mR], [sL, sR], [vL, vR]].map((x) => f0(rms(x, s.t0, s.t1) + gain)).join(" |")} |${f0(rms(fin, s.t0, s.t1))}`);
const real = SFXC.filter((c) => !c.what.startsWith("bed")); console.log(`\nSOUND CUES: ${SFXC.length} (${SFXC.length - real.length} beds, ${new Set(SFXC.map((c) => c.id.split("#")[0])).size} different sounds, ${new Set(SFXC.map((c) => c.what)).size} different things heard)`);
if (args.includes("--cues")) for (const c of SFXC) console.log(`  ${c.t.toFixed(2).padStart(6)} ${String(c.db).padStart(6)} ${c.id.padEnd(22)} ${c.what}`);
console.log(`MUSIC CUES: ${MUSC.length}`); for (const m of MUSC) console.log(`  ${m[0].toFixed(2).padStart(6)}  ${m[1]}`);
console.log("\nVOICE over everything else, 300-4000 Hz (rule: >= 6 dB)"); console.log(ORDER.map((id) => `  ${id} ${TJ.lines[id].who} ${M[id].toFixed(1)} (music -${depth[id].toFixed(0)})${M[id] < 6 ? " FAIL" : ""}`).join("\n")); console.log(`  worst ${Math.min(...Object.values(M)).toFixed(1)} dB`);
for (let i = 1; i < ORDER.length; i++) if (TJ.lines[ORDER[i]].at < TJ.lines[ORDER[i - 1]].voEnd) console.log("  TWO VOICES AT ONCE:", ORDER[i - 1], ORDER[i]);
console.log("\nDEAD CUTS, 60 ms before -> 60 ms from the cut on (rule: music drops >= 22 dB)");
for (const [n, t] of STOPS) { const a = rms([mL, mR], t - .06, t) + gain, b = Math.max(-100, rms([mL, mR], t + .01, t + .07) + gain), c = rms(fin, t - .06, t), d = rms(fin, t + .15, t + .4 > END ? END : t + .3); console.log(`  ${n.padEnd(13)} ${t.toFixed(2)}  music ${a.toFixed(0)} -> ${b.toFixed(0)}  drop ${(a - b).toFixed(0)} ${a - b < 22 ? "FAIL" : "ok"} | mix ${c.toFixed(0)} -> ${d.toFixed(0)}`); }
console.log(`\nMASTER ${(fin[0].length / SR).toFixed(2)} s, ${ms.I} LUFS, true peak ${ms.tp} dBTP, LRA ${ms.lra} (gain ${gain.toFixed(1)}, limiter ${lim.toFixed(1)}) ${Math.abs(ms.I - LUFS) <= .5 && ms.tp <= -1 ? "ok" : "FAIL"}`);
