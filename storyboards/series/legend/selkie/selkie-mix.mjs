// The Selkie's skin: voices + score + the seals' calls + real sounds -> out/legend-selkie/mix.wav (stereo, 44.1 kHz, 1x, timing.json end).
//   node storyboards/series/legend/selkie/selkie-mix.mjs [out/legend-selkie/mix.wav] [--keep-score]
// Re-reads vo/*.wav and timing.json and runs score.py (stems/{music,calls,sfx}.wav), so a new time only needs a re-run.
// Each voice is levelled in 300-4000 Hz; everything else goes down under each line by exactly what the line needs (MARGIN, measured, loop),
// then one constant gain + a true-peak limiter to I = -14 LUFS, TP <= -1.5 (no dynamic loudnorm: it would pull the silences up).
// Prints: stems per shot, onsets vs cues, voice margin per line, the asked silences. Copies the previews to the project files (sound/).
import { readFileSync, mkdirSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname; process.chdir(D + "../../../../");
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8")), C = TJ.cues, END = TJ.end;
const OUT = "out/legend-selkie", args = process.argv.slice(2), mixPath = args.find((a) => !a.startsWith("--")) ?? `${OUT}/mix.wav`, ST = `${OUT}/stems`, TMP = `${OUT}/tmp`;
mkdirSync(dirname(mixPath), { recursive: true }); mkdirSync(TMP, { recursive: true });
const SR = 44100, NS = Math.round(END * SR), db = (v) => 20 * Math.log10(Math.max(v, 1e-9)), lin = (d) => 10 ** (d / 20);
const VOICE_BAND = -20.5, VOICE_K = -17.5, MARGIN = 7.2, RULE = 6.5, SFX_DUCK = 0.6, REST = 0.3;      // REST: the lows and highs around the words go down only 30 % as far. Sounds go down 60 % as far as the music, so drips and hammer stay in the picture
const LINE_DB = { L17: 2, L18: 1, L28: 0.5 };                            // he shouts; "Inga pulled." and the last count stand alone
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 29 });
const pcm = (p, af = null, ch = 1) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...(af ? ["-af", af] : []), "-ac", String(ch), "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 29 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const wavF32 = (p, x, y = null) => { let d = x; const ch = y ? 2 : 1; if (y) { d = new Float32Array(x.length * 2); for (let i = 0; i < x.length; i++) { d[2 * i] = x[i]; d[2 * i + 1] = y[i]; } }
  const n = d.length * 4, h = Buffer.alloc(44); h.write("RIFF", 0); h.writeUInt32LE(36 + n, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(ch, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4 * ch, 28); h.writeUInt16LE(4 * ch, 32); h.writeUInt16LE(32, 34); h.write("data", 36); h.writeUInt32LE(n, 40); writeFileSync(p, Buffer.concat([h, Buffer.from(d.buffer, d.byteOffset, n)])); };
const rms = (x, a, b) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(a * SR)); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return db(Math.sqrt(s / Math.max(1, n))); };
// ---- 1. score, calls, sounds
if (!args.includes("--keep-score")) { const sc = spawnSync("python3", ["-I", D + "score.py"], { encoding: "utf8", maxBuffer: 1 << 28 }); if (sc.status !== 0) { console.error(sc.stdout, sc.stderr); process.exit(1); } console.log(sc.stdout.trim()); }
const CJ = JSON.parse(readFileSync(`${ST}/cues.json`, "utf8")), stem = (n) => { const x = pcm(`${ST}/${n}.wav`, null, 2), L = new Float32Array(NS), R = new Float32Array(NS); for (let i = 0; i < NS; i++) { L[i] = x[2 * i] ?? 0; R[i] = x[2 * i + 1] ?? 0; } return [L, R]; };
const MU = stem("music"), CA = stem("calls"), FX = stem("sfx"), MM = stem("music-mid"), MR = stem("music-rest"), XM = stem("sfx-mid"), XR = stem("sfx-rest"), mono = ([l, r]) => l.map((v, i) => (v + r[i]) / 2);
// ---- 2. voices
const ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at), BAND = "highpass=f=300,lowpass=f=4000";
const DRY = "highpass=f=85,equalizer=f=180:t=q:w=1:g=1.5", ROOM = "highpass=f=90,aecho=0.92:0.7:9|17|29|41:0.20|0.14|0.10|0.06", TUB = "highpass=f=100,aecho=0.92:0.7:5|12|19:0.24|0.16|0.10", SEA = "highpass=f=80,equalizer=f=220:t=q:w=1:g=2,lowpass=f=5200,aecho=0.92:0.7:23|47|90:0.16|0.12|0.08";
const VFX = { L05: ROOM, L13: TUB, L20: ROOM, L11: TUB, L12: TUB, L26: SEA.replace("lowpass=f=5200,", ""), L27: SEA, L03: `${DRY},highshelf=f=2800:g=3`, L18: `${DRY},highshelf=f=2800:g=3`, L21: `${DRY},highshelf=f=2800:g=2.5`, L24: `${DRY},highshelf=f=2800:g=3` };
const V = {}, voice = new Float32Array(NS), voiceBand = new Float32Array(NS), put = (arr, a, t) => { const i = Math.round(t * SR); for (let k = 0; k < a.length && i + k < NS; k++) arr[i + k] += a[k]; };
for (const id of ORDER) {
  const L = TJ.lines[id], f = VFX[id] ?? (L.who === "N" || L.who === "I" ? DRY : ROOM), o = pcm(`${OUT}/vo/${id}.wav`, `${f},apad=pad_dur=0.2`), b = pcm(`${OUT}/vo/${id}.wav`, `${f},${BAND},apad=pad_dur=0.2`), kw = pcm(`${OUT}/vo/${id}.wav`, `${f},highpass=f=60,highshelf=f=1500:g=4,apad=pad_dur=0.2`), n = Math.round((L.voEnd - L.at) * SR);
  const lev = (y) => { let mx = 0; const fr = []; for (let i = 0; i + 882 < n; i += 882) { let s = 0; for (let k = 0; k < 882; k++) s += y[i + k] ** 2; fr.push(s / 882); mx = Math.max(mx, s / 882); } const act = fr.filter((v) => v > mx * 0.003); return 10 * Math.log10(act.reduce((s, v) => s + v, 0) / act.length); };     // the spoken parts, pauses left out
  const g = lin((LINE_DB[id] ?? 0) + 0.35 * (VOICE_BAND - lev(b)) + 0.65 * (VOICE_K - lev(kw)));     // as loud as its neighbours to the ear (K-weighted), with a share for the word band
  V[id] = { at: L.at, end: L.voEnd, g, o: o.map((v) => v * g), b: b.map((v) => v * g) }; put(voice, V[id].o, L.at); put(voiceBand, V[id].b, L.at);
}
// ---- 3. everything else goes down under each line until the line stands MARGIN over it
const bandOf = (x) => { wavF32(`${TMP}/x.wav`, x); return pcm(`${TMP}/x.wav`, BAND); }, mB = bandOf(mono(MM).map((v, i) => v + (CA[0][i] + CA[1][i]) / 2)), rB = bandOf(mono(MR)), sB = bandOf(mono(XM)), tB = bandOf(mono(XR)), depth = Object.fromEntries(ORDER.map((id) => [id, 0]));
const envOf = () => { let cur = new Float32Array(NS); for (const id of ORDER) { const a = Math.round((V[id].at - 0.08) * SR), b = Math.round((V[id].end + 0.12) * SR); for (let i = Math.max(0, a); i < Math.min(NS, b); i++) cur[i] = Math.min(cur[i], -depth[id]); }
  const w = Math.round(0.06 * SR); for (let p = 0; p < 2; p++) { const c = new Float64Array(NS + 1); for (let i = 0; i < NS; i++) c[i + 1] = c[i] + cur[i]; const o = new Float32Array(NS); for (let i = 0; i < NS; i++) { const a = Math.max(0, i - w), b = Math.min(NS, i + w); o[i] = (c[b] - c[a]) / (b - a); } cur = o; } return cur; };
const margins = (e) => Object.fromEntries(ORDER.map((id) => { const a = Math.round(V[id].at * SR), b = Math.min(NS, Math.round(V[id].end * SR)); let sv = 0, sr = 0; for (let i = a; i < b; i++) { sv += voiceBand[i] ** 2; const q = mB[i] * lin(e[i]) + rB[i] * lin(e[i] * REST) + sB[i] * lin(e[i] * SFX_DUCK) + tB[i] * lin(e[i] * SFX_DUCK * REST); sr += q * q; } return [id, 10 * Math.log10(sv / Math.max(sr, 1e-12))]; }));
let E = envOf(), M = margins(E); for (let it = 0; it < 14 && ORDER.some((id) => M[id] < MARGIN - 0.1); it++) { for (const id of ORDER) if (M[id] < MARGIN - 0.1) depth[id] += MARGIN - M[id] + 0.2; E = envOf(); M = margins(E); }
const bus = (x, k) => x.map((c) => c.map((v, i) => v * lin(E[i] * k))), add = (a, b) => a.map((c, k) => c.map((v, i) => v + b[k][i])), dM = add(bus(MM, 1), bus(MR, REST)), dC = bus(CA, 1), dX = add(bus(XM, SFX_DUCK), bus(XR, SFX_DUCK * REST)), pre = [0, 1].map((c) => voice.map((v, i) => v + dM[c][i] + dC[c][i] + dX[c][i]));
wavF32(`${OUT}/premaster.wav`, pre[0], pre[1]);
// ---- 4. master: one gain and a true-peak limiter (4 x oversampled), until I = -14 +-0.1 and TP <= -1.5
const ebu = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")), g = (r) => parseFloat(s.match(r)[1]); return { I: g(/I:\s+(-?[\d.]+) LUFS/), LRA: g(/LRA:\s+(-?[\d.]+) LU/), TP: g(/Peak:\s+(-?[\d.]+) dBFS/) }; };
let gain = -14 - ebu(`${OUT}/premaster.wav`).I, ceil = -1.8, m;
for (let i = 0; i < 6; i++) { ff("-i", `${OUT}/premaster.wav`, "-af", `highpass=f=32,volume=${gain.toFixed(2)}dB,aresample=${SR * 4},alimiter=level=disabled:limit=${lin(ceil).toFixed(4)}:attack=4:release=90,aresample=${SR},atrim=0:${END},apad=whole_dur=${END}`, "-ar", String(SR), "-ac", "2", "-c:a", "pcm_s24le", mixPath); m = ebu(mixPath); if (Math.abs(m.I + 14) < 0.1 && m.TP <= -1.5) break; gain += -14 - m.I; if (m.TP > -1.5) ceil -= m.TP + 1.6; }
const F = (x) => { const y = mono(x); return y.map((v) => v * lin(gain)); }, fm = F(dM), fc = F(dC), fx = F(dX), fv = voice.map((v) => v * lin(gain));
const so = [0, 1].map((c) => dM[c].map((v, i) => (v + dC[c][i]) * lin(gain))); wavF32(`${OUT}/score-only.wav`, so[0], so[1]);
ff("-i", `${OUT}/score-only.wav`, "-af", `alimiter=level=disabled:limit=${lin(-1.8).toFixed(4)}`, "-codec:a", "libmp3lame", "-b:a", "192k", `${OUT}/score-only.mp3`); ff("-i", mixPath, "-codec:a", "libmp3lame", "-b:a", "192k", `${OUT}/mix-1x.mp3`);
const SND = "/mnt/project-files/videos/folklore-legend/selkie/sound"; try { mkdirSync(SND, { recursive: true }); for (const f of ["mix-1x.mp3", "score-only.mp3"]) copyFileSync(`${OUT}/${f}`, `${SND}/${f}`); } catch (e) { console.log("copy failed:", e.message); }
console.log(`\nMIX ${mixPath} ${(pcm(mixPath).length / SR).toFixed(3)} s  I ${m.I} LUFS  LRA ${m.LRA}  TP ${m.TP} dBTP  gain ${gain.toFixed(1)} dB  ceiling ${ceil.toFixed(1)}`);
// ---- 5. checks
const cell = (v) => (v < -90 ? " -inf" : v.toFixed(0).padStart(5)); console.log("\nSTEMS per shot, final level, dBFS RMS: shot  t0-t1 | music | calls | sounds | voice");
for (const s of TJ.shots) console.log(`  ${String(s.shot).padStart(3)} ${s.t0.toFixed(1).padStart(5)}-${s.t1.toFixed(1).padEnd(5)}|${cell(rms(fm, s.t0, s.t1))} |${cell(rms(fc, s.t0, s.t1))} |${cell(rms(fx, s.t0, s.t1))} |${cell(rms(fv, s.t0, s.t1))}`);
console.log("\nONSETS vs cues (rule +-2 f at 30 fps):");
const onset = (x, t) => { const w = 88, a = Math.max(0, Math.round((t - 0.1) * SR)), e = []; for (let i = a; i < a + 0.2 * SR; i += w) { let s = 0; for (let k = 0; k < w; k++) s += (x[i + k] ?? 0) ** 2; e.push(Math.sqrt(s / w)); } const pk = Math.max(...e); return (a + e.findIndex((v) => v > 0.3 * pk) * w) / SR; };
for (const [n, ts] of [["drip", C.drips], ["hammer", CJ.hammer], ["hit", CJ.hit]]) { const x = pcm(`${ST}/tracks/${n}.wav`), d = ts.map((t) => (onset(x, t) - t) * 30), w = Math.max(...d.map(Math.abs)); console.log(`  ${n.padEnd(7)} n=${String(ts.length).padStart(2)}  worst ${w.toFixed(2)} f  ${w <= 2 ? "ok" : "FAIL"}`); }
console.log(`  hammer blows at ${CJ.hammer.map((t) => t.toFixed(2)).join(" ")}`);
console.log(`\nVOICE over everything else, 300-4000 Hz (rule >= ${RULE} dB):`); for (const id of ORDER) console.log(`  ${id} ${TJ.lines[id].who} ${V[id].at.toFixed(2)}  ${M[id].toFixed(1)} dB  duck ${depth[id].toFixed(1)}  level ${rms(fv, V[id].at, V[id].end).toFixed(1)}  ${M[id] < RULE ? "FAIL" : ""}`);
const win = (x, a, b) => { let w = -200; for (let t = a; t + 0.2 <= b + 1e-6; t += 0.05) w = Math.max(w, rms(x, t, t + 0.2)); return w; }, sh = (n) => TJ.shots.find((s) => String(s.shot) === n), last = Math.max(...C.drips.filter((d) => d < C.stand)), fin = pcm(mixPath);
console.log("\nSILENCES, music stem + calls, loudest 0.2 s (rule < -42 dBFS):"); for (const [n, a, b] of [["5-6", sh("5a").t0 + 0.03, sh("6").t1], ["16 from the break", sh("16").t0 + 0.25, sh("17a").t0], ["19 to the eyes", sh("19").t0, C.eyesOpen - 0.03], ["after 21b", sh("21b").t0 + 0.1, sh("22").t0 + 1.4], ["9b, heads turned", C.headsTurn + 0.05, sh("9b").t1]]) { const v = Math.max(win(fm, a, b), win(fc, a, b)); console.log(`  ${n.padEnd(18)} ${a.toFixed(2)}-${b.toFixed(2)}  ${v.toFixed(1)}  ${v < -42 ? "ok" : "FAIL"}`); }
console.log(`  whole mix: after the last drip ${win(fin, last + 0.6, sh("17a").t0).toFixed(1)}, after the foam ${win(fin, sh("21b").t0 + 0.88, sh("22").t0 + 0.12).toFixed(1)}  |  music in the first 0.1 s ${rms(fm, 0, 0.1).toFixed(1)}, first 0.5 s ${rms(fm, 0, 0.5).toFixed(1)}`);
