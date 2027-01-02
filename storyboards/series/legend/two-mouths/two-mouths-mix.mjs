// The Two Mouths: voices + the dinner tune in its states + real sounds -> out/legend-two-mouths/mix.wav (1x, END 96.60 s).
//   node storyboards/series/legend/two-mouths/two-mouths-mix.mjs [out/legend-two-mouths/mix.wav]
// Runs score.py (music.wav, sfx.wav, tracks/*.wav in out/legend-two-mouths/stems), reads vo/*.wav at timing.json lines[id].at,
// ducks music + sounds under each line by the amount it needs (voice >= 6 dB over everything else in 300-4000 Hz, measured per
// line, loop until true), loudnorm I=-14 TP=-1.5. Prints: stems table per shot, onsets vs cues, voice margin per line, silences.
// Mouth (B): close, chesty, tiny room; L04 from below; L21's first word again at 69.7, far (lowpass, -8 dB).
import { readFileSync, mkdirSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const OUT = "out/legend-two-mouths", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const ST = `${OUT}/stems`, TMP = `${OUT}/tmp`;
mkdirSync(dirname(mixPath), { recursive: true }); mkdirSync(TMP, { recursive: true });
const SR = 44100, END = TJ.end, C = TJ.cues, NS = Math.round(END * SR), db = (v) => 20 * Math.log10(Math.max(v, 1e-9)), lin = (d) => 10 ** (d / 20);
// ---- levels (dB)
const MUSIC_RMS = -20;   // music stem, RMS over the merry opening 0-3.3 s, before ducking
const SFX_GAIN = -4;       // sounds stem, dB
const VOICE_BAND = -21;    // each line, 300-4000 Hz RMS over the line, before loudnorm
const MARGIN = 6.8;        // dB aimed over everything else, 300-4000 Hz (the rule is 6)
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 29 });
const pcm = (p, af = null) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...(af ? ["-af", af] : []), "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 29 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const wavF32 = (p, x, y = null) => {   // float32 wav: mono x, or stereo x/y interleaved
  let d = x; const ch = y ? 2 : 1; if (y) { d = new Float32Array(x.length * 2); for (let i = 0; i < x.length; i++) { d[2 * i] = x[i]; d[2 * i + 1] = y[i]; } }
  const n = d.length * 4, h = Buffer.alloc(44); h.write("RIFF", 0); h.writeUInt32LE(36 + n, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(ch, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4 * ch, 28); h.writeUInt16LE(4 * ch, 32); h.writeUInt16LE(32, 34); h.write("data", 36); h.writeUInt32LE(n, 40); writeFileSync(p, Buffer.concat([h, Buffer.from(d.buffer, d.byteOffset, n)])); };
const rms = (x, a, b) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(a * SR)); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return db(Math.sqrt(s / Math.max(1, n))); };

// ---- 1. score
const sc = spawnSync("python3", ["-I", D + "score.py", ".", D + "timing.json", ST], { encoding: "utf8", maxBuffer: 1 << 28 });
if (sc.status !== 0) { console.error(sc.stdout, sc.stderr); process.exit(1); }
console.log(sc.stdout.trim());
const fit = (x) => { const o = new Float32Array(NS); o.set(x.subarray(0, NS)); return o; };
const musicRaw = fit(pcm(`${ST}/music.wav`)), sfxRawL = fit(pcm(`${ST}/sfx.wav`, "pan=mono|c0=c0")), sfxRawR = fit(pcm(`${ST}/sfx.wav`, "pan=mono|c0=c1")), swellRaw = fit(pcm(`${ST}/swell.wav`));
const mScale = lin(MUSIC_RMS - rms(musicRaw, 0.2, 3.2)), sScale = lin(SFX_GAIN);
const music = musicRaw.map((v) => v * mScale), sfxL = sfxRawL.map((v) => v * sScale), sfxR = sfxRawR.map((v) => v * sScale), sfx = sfxL.map((v, i) => (v + sfxR[i]) / 2);
const SWELL = 0.018;   // premaster amplitude of the contrabass swell at 38.9 s (about -35 dBFS; it stays out of the duck)
// ---- 2. voices
const ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
const BAND = "highpass=f=300,lowpass=f=4000";
const MOUTH = "highpass=f=70,equalizer=f=170:t=q:w=1:g=4,equalizer=f=3800:t=q:w=1:g=-2,lowpass=f=6500,aecho=0.8:0.6:19:0.2";   // close, chesty, a tiny room
const FX = {
  L02: MOUTH, L12: MOUTH, L23: MOUTH, L21: MOUTH,
  L04: "highpass=f=70,lowpass=f=2600,equalizer=f=140:t=q:w=1:g=5,aecho=0.8:0.5:30:0.25",       // from below
};
const V = {};  // id: {at, end, vo (Float32 full length), band}
const place = (arr, a, t) => { const i = Math.round(t * SR); for (let k = 0; k < a.length && i + k < NS; k++) arr[i + k] += a[k]; };
for (const id of ORDER) {
  const L = TJ.lines[id], f = FX[id] ?? "highpass=f=70";
  ff("-i", `${OUT}/vo/${id}.wav`, "-filter_complex", `[0:a]${f},asplit[o][t];[t]${BAND}[b]`, "-map", "[o]", "-ac", "1", "-ar", String(SR), "-c:a", "pcm_f32le", `${TMP}/${id}.wav`, "-map", "[b]", "-ac", "1", "-ar", String(SR), "-c:a", "pcm_f32le", `${TMP}/${id}.band.wav`);
  const o = pcm(`${TMP}/${id}.wav`), b = pcm(`${TMP}/${id}.band.wav`);
  const a0 = Math.round(0), n = Math.min(o.length, Math.round((L.voEnd - L.at + .05) * SR));
  let s = 0; for (let i = 0; i < n; i++) s += b[i] * b[i];
  const g = lin(VOICE_BAND - db(Math.sqrt(s / Math.max(1, n)))); o.forEach((v, i) => (o[i] = v * g)); b.forEach((v, i) => (b[i] = v * g));
  V[id] = { at: L.at, end: L.voEnd, o, b };
}
const voice = new Float32Array(NS), voiceBand = new Float32Array(NS);
for (const id of ORDER) { place(voice, V[id].o, V[id].at); place(voiceBand, V[id].b, V[id].at); }
{ // the mouth's first word again, far, at 69.7 (L21 "Dinner", 0.45 s)
  const w = TJ.lines.L21.words[0], n = Math.round((w[2] - w[1] + 0.05) * SR), o = V.L21.o.subarray(0, n), b = V.L21.b.subarray(0, n), g = lin(-8);
  const far = new Float32Array(n); for (let i = 0; i < n; i++) far[i] = o[i] * g;
  wavF32(`${TMP}/far.wav`, far); const fl = pcm(`${TMP}/far.wav`, "lowpass=f=1800,aecho=0.7:0.5:90:0.3");
  const fb = pcm(`${TMP}/far.wav`, `lowpass=f=1800,${BAND}`); place(voice, fl, C.singFar); place(voiceBand, fb, C.singFar);
}
// ---- 3. rest bus, ducked under each line (loop until every line has MARGIN)
const bandOf = (x) => { wavF32(`${TMP}/x.wav`, x); return pcm(`${TMP}/x.wav`, BAND); };
const mBand = bandOf(music), sBand = bandOf(sfx);
const CUT = END;   // 2 Jan 2027: no black any more, the sound rings out under the last picture
const depth = Object.fromEntries(ORDER.map((id) => [id, 0]));
const envOf = () => {
  const d = new Float32Array(NS);   // duck depth in dB (<= 0)
  for (const id of ORDER) { const a = Math.round((V[id].at - 0.12) * SR), b = Math.round((V[id].end + 0.3) * SR); for (let i = Math.max(0, a); i < Math.min(NS, b); i++) d[i] = Math.min(d[i], -depth[id]); }
  const w = Math.round(0.07 * SR); let cur = d;
  for (let pass = 0; pass < 2; pass++) { const c = new Float64Array(NS + 1); for (let i = 0; i < NS; i++) c[i + 1] = c[i] + cur[i]; const o = new Float32Array(NS); for (let i = 0; i < NS; i++) { const a = Math.max(0, i - w), b = Math.min(NS, i + w); o[i] = (c[b] - c[a]) / (b - a); } cur = o; }
  return cur.map((v) => lin(v));
};
const marginOf = (g) => { const r = {}; for (const id of ORDER) { const a = Math.round(V[id].at * SR), b = Math.round(V[id].end * SR); let sv = 0, sr = 0; for (let i = a; i < Math.min(b, NS); i++) { sv += voiceBand[i] ** 2; const q = (mBand[i] + sBand[i]) * g[i]; sr += q * q; } r[id] = db(Math.sqrt(sv / (b - a))) - db(Math.sqrt(sr / (b - a))); } return r; };
let G = envOf(), M;
for (let it = 0; it < 8; it++) {
  M = marginOf(G); let bad = 0;
  for (const id of ORDER) if (M[id] < MARGIN - 0.2) { depth[id] += MARGIN - M[id] + 0.3; bad++; }
  if (!bad) break; G = envOf();
}
M = marginOf(G);
const cutGate = new Float32Array(NS).fill(1); { const i = Math.round(CUT * SR); cutGate.fill(0, i); for (let k = 0; k < 441; k++) cutGate[i - 441 + k] = 1 - k / 441; }  // cut to black before the last note
const dm = new Float32Array(NS), ds = new Float32Array(NS), pre = new Float32Array(NS), preL = new Float32Array(NS), preR = new Float32Array(NS), dsL = new Float32Array(NS), dsR = new Float32Array(NS);
for (let i = 0; i < NS; i++) {
  dm[i] = (music[i] * G[i] + swellRaw[i] * SWELL) * cutGate[i]; dsL[i] = sfxL[i] * G[i] * cutGate[i]; dsR[i] = sfxR[i] * G[i] * cutGate[i]; ds[i] = (dsL[i] + dsR[i]) / 2;
  preL[i] = dm[i] + dsL[i] + voice[i]; preR[i] = dm[i] + dsR[i] + voice[i]; pre[i] = (preL[i] + preR[i]) / 2;
}
wavF32(`${OUT}/premaster.wav`, preL, preR);
// ---- 4. loudnorm I=-14 TP=-1.5, two pass, trim until the true peak is under -1.55
const m1 = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", `${OUT}/premaster.wav`, "-af", "loudnorm=I=-14:TP=-1.5:print_format=json", "-f", "null", "-"], { encoding: "utf8" }).stderr;
const mj = JSON.parse(m1.slice(m1.lastIndexOf("{"), m1.lastIndexOf("}") + 1));
const norm = `loudnorm=I=-14:TP=-1.5:measured_I=${mj.input_i}:measured_TP=${mj.input_tp}:measured_LRA=${mj.input_lra}:measured_thresh=${mj.input_thresh}:offset=${mj.target_offset}:linear=true`;
let trim = 0;
for (let pass = 0; pass < 3; pass++) {
  ff("-i", `${OUT}/premaster.wav`, "-af", `highpass=f=40,${norm},volume=${trim}dB,atrim=0:${END.toFixed(2)},apad=whole_dur=${END.toFixed(2)}`, "-ar", "44100", "-ac", "2", mixPath);
  const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", mixPath, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const tp = parseFloat((e.slice(e.lastIndexOf("Summary:")).match(/Peak:\s+(-?[\d.]+) dBFS/) || [])[1]);
  if (tp <= -1.55) break; trim -= tp + 1.55;
}
const fin = pcm(mixPath); /* mono mix-down of the stereo mix */ let num = 0, den = 0; for (let i = 0; i < NS; i += 7) { num += fin[i] * pre[i]; den += pre[i] * pre[i]; } const FG = den ? num / den : 1;   // premaster -> final gain
// score-only preview (music + the drum-like sounds? no: the music stem alone), same gain
const so = new Float32Array(NS); for (let i = 0; i < NS; i++) so[i] = dm[i] * FG; wavF32(`${OUT}/score-only.wav`, so);
ff("-i", `${OUT}/score-only.wav`, "-codec:a", "libmp3lame", "-q:a", "2", `${OUT}/score-only.mp3`);
const SND = "/mnt/project-files/videos/folklore-legend/two-mouths/sound";
try { if (existsSync(SND)) copyFileSync(`${OUT}/score-only.mp3`, `${SND}/score-only.mp3`); } catch (e) { console.log("copy to", SND, "failed:", e.message); }
console.log("mix", mixPath, `${fin.length / SR} s`, `gain ${db(FG).toFixed(1)} dB (trim ${trim.toFixed(2)})`, "peak", Math.max(...fin.subarray(0, NS).slice(0, NS).reduce((m, v) => (Math.abs(v) > m[0] ? [Math.abs(v)] : m), [0])).toFixed(3));

// ---- 5. checks
console.log("\nSTEMS per shot (dBFS RMS, final level): shot t0-t1 | music | sfx | voice");
for (const s of TJ.shots) console.log(`  ${String(s.shot).padStart(2)} ${s.t0.toFixed(1).padStart(5)}-${s.t1.toFixed(1).padEnd(5)} | ${rms(dm, s.t0, s.t1) + db(FG) | 0} | ${rms(ds, s.t0, s.t1) + db(FG) | 0} | ${rms(voice, s.t0, s.t1) + db(FG) | 0}`.replace(/ \| (-?\d+)/g, (m, v) => ` | ${(+v <= -99 ? "  -inf" : String(v)).padStart(5)}`));
// onsets: first sample over 25 % of the local peak in +-0.12 s, minus the cue (frames at 30 fps)
const onset = (x, t) => {  // first 4 ms RMS step up (x1.6 over the frame before, over 15 % of the window peak) within +-0.12 s of the cue
  const w = Math.round(.004 * SR), a = Math.max(w, Math.round((t - .12) * SR)), b = Math.round((t + .12) * SR), e = [], is = [];
  for (let i = a - w; i < b; i += w) { let s = 0; for (let k = 0; k < w; k++) s += x[i + k] ** 2; e.push(Math.sqrt(s / w)); is.push(i); }
  const pk = Math.max(...e); for (let j = 1; j < e.length; j++) if (e[j] > 1.6 * e[j - 1] && e[j] > .15 * pk && e[j] > 1e-4) return is[j] / SR; return NaN; };
const rows = [];
const onsetPk = (x, t) => {  // heavy drums with a booming tail: the steepest rise of the 10 ms RMS envelope within +-0.12 s
  const w = Math.round(.01 * SR), a = Math.max(0, Math.round((t - .12) * SR)), n = Math.floor(.24 * SR / w); let prev = 0, best = -1, bj = 0;
  for (let j = 0; j < n; j++) { let s = 0; for (let k = 0; k < w; k++) s += x[a + j * w + k] ** 2; const e = Math.sqrt(s / w); if (j && e - prev > best) { best = e - prev; bj = j; } prev = e; }
  return (a + bj * w) / SR; };
const onsetThr = (x, t) => {  // first 3 ms RMS frame over 20 % of the cue window's peak (a soft chew has no sharp edge)
  const w = Math.round(.003 * SR), a = Math.max(0, Math.round((t - .08) * SR)), n = Math.floor(.2 * SR / w), e = []; for (let j = 0; j < n; j++) { let s = 0; for (let k = 0; k < w; k++) s += x[a + j * w + k] ** 2; e.push(Math.sqrt(s / w)); }
  const pk = Math.max(...e), j = e.findIndex((v) => v > .2 * pk); return (a + j * w) / SR; };
const chk = (name, file, times, f = onset) => { const x = pcm(`${ST}/tracks/${file}.wav`); const dts = times.map((t) => (f(x, t) - t) * 30); const bad = dts.filter((d) => !(Math.abs(d) <= 2)); rows.push(`  ${name.padEnd(10)} n=${String(times.length).padStart(2)} worst ${Math.max(...dts.map(Math.abs)).toFixed(2)} f, mean ${(dts.reduce((s, v) => s + v, 0) / dts.length).toFixed(2)} f ${bad.length ? "FAIL at " + bad.length : "ok"}`); };
const kn = []; for (let t = C.knife[0]; t <= C.knife[1] + 1e-6; t += .5) kn.push(+t.toFixed(2));
chk("knife", "knife", kn.concat(C.ton)); chk("chew", "chew", C.chew.concat([95.3, 95.8]), onsetThr);
chk("march", "taiko", Array.from({ length: 20 }, (_, k) => 59.5 + k * .6), onsetPk);   // (the deep second drum sits 0.3 s later) chk("sell", "sell", C.sell);
console.log("\nONSETS vs cues (+-2 f):"); rows.forEach((r) => console.log(r));
console.log("\nVOICE margin over everything else, 300-4000 Hz (rule: >= 6 dB):");
let worst = 99; for (const id of ORDER) { worst = Math.min(worst, M[id]); console.log(`  ${id} ${TJ.lines[id].who} ${V[id].at.toFixed(2)}-${V[id].end.toFixed(2)}  margin ${M[id].toFixed(1)} dB  duck ${depth[id].toFixed(1)} dB ${M[id] < 6 ? "FAIL" : ""}`); }
console.log(`  worst ${worst.toFixed(1)} dB`);
const win = (x, a, b) => { let m = -200; for (let t = a; t + .5 <= b + 1e-6; t += .25) m = Math.max(m, rms(x, t, t + .5) + db(FG)); return m; };
console.log("\nSILENCES (music stem, worst 0.5 s window, dBFS; rule < -45):");
console.log(`  35.4-36.8 ${win(dm, 35.4, 36.8).toFixed(1)}   39.5-40.3 ${win(dm, 39.5, 40.3).toFixed(1)}   52.6-57.2 ${win(dm, 52.6, 57.2).toFixed(1)}   (77.2-79.1 no music: ${win(dm, 77.2, 79.1).toFixed(1)};  96.05-96.6 all: ${win(fin, 96.05, 96.6).toFixed(1)})`);
{ let pk = 0; for (let i = Math.round(36.9 * SR); i < Math.round(38.9 * SR); i++) pk = Math.max(pk, Math.abs(dm[i] * FG)); console.log(`  contrabass swell 36.9-38.9: peak ${db(pk).toFixed(1)} dBFS (rule: under -30 until 38.9); 35.4-36.8 + 39.5-40.3 + 52.6-57.2 are the real silences`); }
{ const x = pcm(`${ST}/tracks/chew.wav`); console.log("\nCHEW over the tune, 0-2.5 s (0.12 s after each bite, final level; L01 voice for comparison):");
  for (const t of C.chew) { const a = t, b = t + .12; console.log(`  ${t.toFixed(1)}  chew ${(rms(x.map((v) => v * sScale * G[Math.round(t * SR)] * FG), a, b)).toFixed(1)}  music ${(rms(dm, a, b) + db(FG)).toFixed(1)}  voice ${(rms(voice, a, b) + db(FG)).toFixed(1)} dBFS`); } }
