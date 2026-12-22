// Izanami, the wrong hand: voices + score + sound effects -> out/legend-izanami/mix.wav (1x, END 98.80 s).
//   node storyboards/series/legend/izanami/izanami-mix.mjs [out/legend-izanami/mix.wav]
// Runs score.py (stems in out/legend-izanami/stems: music.wav mono, sfx.wav stereo, sfx_cues.json, music_cues.json), reads vo/*.wav at timing.json lines[id].at
// (5 ms fade in), ducks music + sounds under each line by the amount it needs (the voice >= 6 dB over everything else in 300-4000 Hz, measured per line,
// loop until true), loudnorm I=-14.5 TP<=-1.0 (two pass, trimmed until true). Prints: stems per shot, sound cues, music cues, voice margin per line,
// the dead cuts (music bus, 60 ms before vs after), loudness. Writes score-only.mp3 + mix.mp3 (and copies them to /mnt/.../izanami/sound/).
// THE MUSIC BELIEVES WHAT HE BELIEVES, THE SOUNDS TELL THE TRUTH.
import { readFileSync, mkdirSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { dirname } from "node:path";
const D = new URL(".", import.meta.url).pathname;
const TJ = JSON.parse(readFileSync(D + "timing.json", "utf8"));
const OUT = "out/legend-izanami", [mixPath = `${OUT}/mix.wav`] = process.argv.slice(2);
const ST = `${OUT}/stems`, TMP = `${OUT}/tmp`;
mkdirSync(dirname(mixPath), { recursive: true }); mkdirSync(TMP, { recursive: true }); mkdirSync(ST, { recursive: true });
const SR = 44100, END = TJ.end, C = TJ.cues, NS = Math.round(END * SR), db = (v) => 20 * Math.log10(Math.max(v, 1e-9)), lin = (d) => 10 ** (d / 20);
// ---- levels (dB)
const MUSIC_RMS = -22;   // music stem, RMS over the love tune 0-6.7 s (before ducking); the horror then sits about 8-10 dB over it
const SFX_GAIN = 8;      // sounds stem (each sound is normalised to -26 dB active RMS in score.py), dB
const VOICE_BAND = -21;  // each line, 300-4000 Hz RMS over the line, before loudnorm
const MARGIN = 6.8;      // dB aimed over everything else, 300-4000 Hz (the rule is 6)
const LUFS = -14.5, TPMAX = -1.2;
const ff = (...a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { maxBuffer: 1 << 29 });
const pcm = (p, af = null) => { const b = execFileSync("ffmpeg", ["-v", "error", "-i", p, ...(af ? ["-af", af] : []), "-ac", "1", "-ar", String(SR), "-f", "f32le", "-"], { maxBuffer: 1 << 29 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
const wavF32 = (p, x, y = null) => {
  let d = x; const ch = y ? 2 : 1; if (y) { d = new Float32Array(x.length * 2); for (let i = 0; i < x.length; i++) { d[2 * i] = x[i]; d[2 * i + 1] = y[i]; } }
  const n = d.length * 4, h = Buffer.alloc(44); h.write("RIFF", 0); h.writeUInt32LE(36 + n, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(3, 20); h.writeUInt16LE(ch, 22); h.writeUInt32LE(SR, 24); h.writeUInt32LE(SR * 4 * ch, 28); h.writeUInt16LE(4 * ch, 32); h.writeUInt16LE(32, 34); h.write("data", 36); h.writeUInt32LE(n, 40); writeFileSync(p, Buffer.concat([h, Buffer.from(d.buffer, d.byteOffset, n)])); };
const rms = (x, a, b) => { let s = 0, n = 0; for (let i = Math.max(0, Math.round(a * SR)); i < Math.min(x.length, Math.round(b * SR)); i++) { s += x[i] * x[i]; n++; } return db(Math.sqrt(s / Math.max(1, n))); };

// ---- 1. score + sounds
const sc = spawnSync("python3", ["-I", D + "score.py", ".", D + "timing.json", ST], { encoding: "utf8", maxBuffer: 1 << 28 });
if (sc.status !== 0) { console.error(sc.stdout, sc.stderr); process.exit(1); }
console.log(sc.stdout.trim());
const fit = (x) => { const o = new Float32Array(NS); o.set(x.subarray(0, NS)); return o; };
const musicRaw = fit(pcm(`${ST}/music.wav`)), sfxRawL = fit(pcm(`${ST}/sfx.wav`, "pan=mono|c0=c0")), sfxRawR = fit(pcm(`${ST}/sfx.wav`, "pan=mono|c0=c1"));
const mScale = lin(MUSIC_RMS - rms(musicRaw, 0.1, 6.7)), sScale = lin(SFX_GAIN);
const music = musicRaw.map((v) => v * mScale), sfxL = sfxRawL.map((v) => v * sScale), sfxR = sfxRawR.map((v) => v * sScale), sfx = sfxL.map((v, i) => (v + sfxR[i]) / 2);
const SFXC = JSON.parse(readFileSync(`${ST}/sfx_cues.json`, "utf8")), MUSC = JSON.parse(readFileSync(`${ST}/music_cues.json`, "utf8"));
// ---- 2. voices
const ORDER = Object.keys(TJ.lines).sort((a, b) => TJ.lines[a].at - TJ.lines[b].at);
const BAND = "highpass=f=300,lowpass=f=4000";
const BASE = "highpass=f=70";
const HALL = `${BASE},asplit=2[d][w];[w]highpass=f=220,lowpass=f=3000,aecho=0.8:0.85:75|160|270|410|600:0.5|0.42|0.34|0.26|0.18,volume=0.55[wet];[d][wet]amix=inputs=2:normalize=0:duration=longest,apad=pad_dur=1.2`;   // from the next room: full, clear, a stone hall behind (the dry voice on top)
const FX = { L07: HALL, L08: HALL, L22: `${BASE},treble=g=3:f=3000:t=s`, L25: `${BASE},treble=g=3:f=3000:t=s`, L26: `${BASE},treble=g=3:f=3000:t=s` };
const V = {};  // id: {at, end, o, b}
const place = (arr, a, t) => { const i = Math.round(t * SR); for (let k = 0; k < a.length && i + k < NS; k++) arr[i + k] += a[k]; };
for (const id of ORDER) {
  const L = TJ.lines[id], f = FX[id] ?? BASE;
  const chain = f.includes("[d]") ? `[0:a]afade=t=in:d=0.005,${f}[m];[m]asplit=2[o][t];[t]${BAND}[b]` : `[0:a]afade=t=in:d=0.005,${f},asplit=2[o][t];[t]${BAND}[b]`;
  ff("-i", `${OUT}/vo/${id}.wav`, "-filter_complex", chain, "-map", "[o]", "-ac", "1", "-ar", String(SR), "-c:a", "pcm_f32le", `${TMP}/${id}.wav`, "-map", "[b]", "-ac", "1", "-ar", String(SR), "-c:a", "pcm_f32le", `${TMP}/${id}.band.wav`);
  const o = pcm(`${TMP}/${id}.wav`), b = pcm(`${TMP}/${id}.band.wav`);
  const n = Math.min(o.length, Math.round((L.voEnd - L.at + .05) * SR));
  let s = 0; for (let i = 0; i < n; i++) s += b[i] * b[i];
  const g = lin(VOICE_BAND - db(Math.sqrt(s / Math.max(1, n)))); o.forEach((v, i) => (o[i] = v * g)); b.forEach((v, i) => (b[i] = v * g));
  V[id] = { at: L.at, end: L.voEnd, o, b };
}
const voice = new Float32Array(NS), voiceBand = new Float32Array(NS);
for (const id of ORDER) { place(voice, V[id].o, V[id].at); place(voiceBand, V[id].b, V[id].at); }
// ---- 3. rest bus, ducked under each line (loop until every line has MARGIN)
const bandOf = (x) => { wavF32(`${TMP}/x.wav`, x); return pcm(`${TMP}/x.wav`, BAND); };
const mBand = bandOf(music), sBand = bandOf(sfx);
const depth = Object.fromEntries(ORDER.map((id) => [id, 0]));
const envOf = () => {
  const d = new Float32Array(NS);
  for (const id of ORDER) { const a = Math.round((V[id].at - 0.12) * SR), b = Math.round((V[id].end + 0.3) * SR); for (let i = Math.max(0, a); i < Math.min(NS, b); i++) d[i] = Math.min(d[i], -depth[id]); }
  const w = Math.round(0.07 * SR); let cur = d;
  for (let pass = 0; pass < 2; pass++) { const c = new Float64Array(NS + 1); for (let i = 0; i < NS; i++) c[i + 1] = c[i] + cur[i]; const o = new Float32Array(NS); for (let i = 0; i < NS; i++) { const a = Math.max(0, i - w), b = Math.min(NS, i + w); o[i] = (c[b] - c[a]) / (b - a); } cur = o; }
  return cur.map((v) => lin(v));
};
const marginOf = (g) => { const r = {}; for (const id of ORDER) { const a = Math.round(V[id].at * SR), b = Math.round(V[id].end * SR); let sv = 0, sr = 0; for (let i = a; i < Math.min(b, NS); i++) { sv += voiceBand[i] ** 2; const q = (mBand[i] + sBand[i]) * g[i]; sr += q * q; } r[id] = db(Math.sqrt(sv / (b - a))) - db(Math.sqrt(sr / (b - a) + 1e-14)); } return r; };
let G = envOf(), M;
for (let it = 0; it < 10; it++) {
  M = marginOf(G); let bad = 0;
  for (const id of ORDER) if (M[id] < MARGIN - 0.2) { depth[id] += MARGIN - M[id] + 0.3; bad++; }
  if (!bad) break; G = envOf();
}
M = marginOf(G);
const dm = new Float32Array(NS), ds = new Float32Array(NS), dsL = new Float32Array(NS), dsR = new Float32Array(NS), pre = new Float32Array(NS), preL = new Float32Array(NS), preR = new Float32Array(NS);
for (let i = 0; i < NS; i++) {
  dm[i] = music[i] * G[i]; dsL[i] = sfxL[i] * G[i]; dsR[i] = sfxR[i] * G[i]; ds[i] = (dsL[i] + dsR[i]) / 2;
  preL[i] = dm[i] + dsL[i] + voice[i]; preR[i] = dm[i] + dsR[i] + voice[i]; pre[i] = (preL[i] + preR[i]) / 2;
}
wavF32(`${OUT}/premaster.wav`, preL, preR);
// ---- 4. loudnorm, two pass, then trimmed until the integrated loudness is on target and the true peak under TPMAX
const m1 = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", `${OUT}/premaster.wav`, "-af", `loudnorm=I=${LUFS}:TP=${TPMAX}:print_format=json`, "-f", "null", "-"], { encoding: "utf8" }).stderr;
const mj = JSON.parse(m1.slice(m1.lastIndexOf("{"), m1.lastIndexOf("}") + 1));
const norm = `loudnorm=I=${LUFS}:TP=${TPMAX}:measured_I=${mj.input_i}:measured_TP=${mj.input_tp}:measured_LRA=${mj.input_lra}:measured_thresh=${mj.input_thresh}:offset=${mj.target_offset}:linear=true`;
const meas = (p) => { const e = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }).stderr, s = e.slice(e.lastIndexOf("Summary:")); return { I: parseFloat(s.match(/I:\s+(-?[\d.]+) LUFS/)[1]), tp: parseFloat(s.match(/Peak:\s+(-?[\d.]+) dBFS/)[1]), lra: parseFloat(s.match(/LRA:\s+(-?[\d.]+) LU/)[1]) }; };
let trim = 0, ms;
for (let pass = 0; pass < 4; pass++) {
  ff("-i", `${OUT}/premaster.wav`, "-af", `highpass=f=40,${norm},volume=${trim}dB,atrim=0:${END.toFixed(2)},apad=whole_dur=${END.toFixed(2)}`, "-ar", "44100", "-ac", "2", mixPath);
  ms = meas(mixPath); const dI = LUFS - ms.I, dT = TPMAX - ms.tp;
  if (Math.abs(dI) <= .25 && dT >= 0) break; trim += Math.min(dI, dT) * (dT < 0 ? 1 : .9);
}
const fin = pcm(mixPath); let num = 0, den = 0; for (let i = 0; i < NS; i += 7) { num += fin[i] * pre[i]; den += pre[i] * pre[i]; } const FG = den ? num / den : 1;   // premaster -> final gain
const so = new Float32Array(NS); for (let i = 0; i < NS; i++) so[i] = dm[i] * FG; wavF32(`${OUT}/score-only.wav`, so);
ff("-i", `${OUT}/score-only.wav`, "-codec:a", "libmp3lame", "-q:a", "2", `${OUT}/score-only.mp3`);
ff("-i", mixPath, "-codec:a", "libmp3lame", "-q:a", "2", `${OUT}/mix.mp3`);
const SND = "/mnt/project-files/videos/folklore-legend/izanami/sound";
try { mkdirSync(SND, { recursive: true }); copyFileSync(`${OUT}/score-only.mp3`, `${SND}/score-only.mp3`); copyFileSync(`${OUT}/mix.mp3`, `${SND}/mix.mp3`); } catch (e) { console.log("copy to", SND, "failed:", e.message); }
console.log("mix", mixPath, `${(fin.length / SR).toFixed(2)} s`, `gain ${db(FG).toFixed(1)} dB (trim ${trim.toFixed(2)})`, `integrated ${ms.I} LUFS, true peak ${ms.tp} dBTP, LRA ${ms.lra}`);

// ---- 5. checks
const fmt = (v) => (v <= -99 ? "-inf" : v.toFixed(0)).padStart(5);
console.log("\nSTEMS per shot (dBFS RMS, final level): shot t0-t1 view | music | sfx | voice");
for (const s of TJ.shots) console.log(`  ${String(s.shot).padStart(2)} ${s.t0.toFixed(1).padStart(5)}-${s.t1.toFixed(1).padEnd(5)} ${s.view.padEnd(8)} | ${fmt(rms(dm, s.t0, s.t1) + db(FG))} | ${fmt(rms(ds, s.t0, s.t1) + db(FG))} | ${fmt(rms(voice, s.t0, s.t1) + db(FG))}`);
console.log(`\nSOUND CUES: ${SFXC.length} (${new Set(SFXC.map((c) => c.id)).size} different sound ids)`);
const byId = {}; for (const c of SFXC) (byId[c.id] ??= []).push(c.t.toFixed(2)); for (const [k, v] of Object.entries(byId)) console.log(`  ${k.padEnd(16)} x${String(v.length).padStart(2)}  ${v.join(" ")}`);
console.log(`\nMUSIC CUES: ${MUSC.length}`); for (const m of MUSC) console.log("  " + m.join(" | "));
// onsets of the sharp sounds: first 4 ms RMS step in +-0.1 s of the cue vs the cue (frames at 30 fps)
const onset = (x, t) => { const w = Math.round(.004 * SR), a = Math.max(w, Math.round((t - .1) * SR)), b = Math.round((t + .1) * SR), e = [], is = []; for (let i = a - w; i < b; i += w) { let s = 0; for (let k = 0; k < w; k++) s += x[i + k] ** 2; e.push(Math.sqrt(s / w)); is.push(i); } const pk = Math.max(...e); for (let j = 1; j < e.length; j++) if (e[j] > 1.6 * e[j - 1] && e[j] > .15 * pk && e[j] > 1e-5) return is[j] / SR; return NaN; };
const onsetPk = (x, t) => { const w = Math.round(.004 * SR), a = Math.max(0, Math.round((t - .1) * SR)), n = Math.floor(.2 * SR / w); let prev = 0, best = -1, bj = 0; for (let j = 0; j < n; j++) { let s = 0; for (let k = 0; k < w; k++) s += x[a + j * w + k] ** 2; const e = Math.sqrt(s / w); if (j && e - prev > best) { best = e - prev; bj = j; } prev = e; } return (a + bj * w) / SR; };   // the steepest rise of the 4 ms envelope
const sharp = SFXC.filter((c) => ["iz-combsnap", "iz-knuckle", "iz-barestep", "iz-stonethud", "iz-strike", "iz-grapeburst", "iz-hairrip"].includes(c.id) && !SFXC.some((o) => o !== c && Math.abs(o.t - c.t) < .15 && o.id !== c.id));
const dts = sharp.map((c) => (onsetPk(ds, c.t) - c.t) * 30).filter((v) => !isNaN(v));
sharp.forEach((c, i) => { const d = (onsetPk(ds, c.t) - c.t) * 30; if (Math.abs(d) > 2) console.log("  onset off:", c.id, c.t, d.toFixed(1), "f"); });
console.log(`\nONSETS vs cues (sharp sounds, +-2 f): n=${dts.length} worst ${Math.max(0, ...dts.map(Math.abs)).toFixed(2)} f ${dts.filter((d) => Math.abs(d) > 2).length ? "FAIL at " + dts.filter((d) => Math.abs(d) > 2).length : "ok"}`);
console.log("\nVOICE margin over everything else, 300-4000 Hz (rule: >= 6 dB):");
let worst = 99; for (const id of ORDER) { worst = Math.min(worst, M[id]); console.log(`  ${id} ${TJ.lines[id].who} ${V[id].at.toFixed(2)}-${V[id].end.toFixed(2)}  margin ${M[id].toFixed(1)} dB  duck ${depth[id].toFixed(1)} dB ${M[id] < 6 ? "FAIL" : ""}`); }
console.log(`  worst ${worst.toFixed(1)} dB`);
console.log("\nDEAD CUTS (music bus, RMS dB 60 ms before vs 60 ms after the cut; rule: >= 22 dB drop):");
for (const [name, t] of [["tune cut 17.3", C.musicCut1], ["tune stops on L20", TJ.lines.L20.at], ["hard silence", C.houseStop], ["black", C.black]]) { const a = rms(dm, t - .07, t - .01) + db(FG), b = Math.max(-120, rms(dm, t + .0, t + .06) + db(FG)); console.log(`  ${name.padEnd(18)} ${t.toFixed(2)}  ${a.toFixed(1)} -> ${b.toFixed(1)}  drop ${(a - b).toFixed(1)} dB ${a - b < 22 ? "FAIL" : "ok"}`); }
{ const e = rms(fin, C.black + .02, END); console.log(`  after black ${C.black}-${END}: mix ${e.toFixed(1)} dBFS (nothing)`); }
