// The sound mix for The Changeling: voices at the spec's AT starts (cg.mjs) + music + sfx from cg-cues.json -> out/legend-changeling/mix.wav (-14 LUFS, true peak <= -1).
//   node storyboards/series/legend/changeling/cg-mix.mjs [out/legend-changeling/mix.wav]
// Music cues cg-m01..m13 are NEW (Sol writes them): until a cue has a `file` it is a silent placeholder and is listed at the end, as is every sfx with file null.
// Deterministic: no random, no clock; ffmpeg only decodes and measures loudness.
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname } from "node:path";
import { LINE, DUR } from "./cg.mjs";
const mixPath = process.argv[2] || "out/legend-changeling/mix.wav", C = JSON.parse(readFileSync(new URL("./cg-cues.json", import.meta.url), "utf8"));
const SR = 44100, TOTAL = Math.round(DUR * SR), lin = (d) => 10 ** (d / 20);
const decode = (file) => { const r = spawnSync("ffmpeg", ["-v", "error", "-i", file, "-f", "f32le", "-ac", "2", "-ar", String(SR), "-"], { maxBuffer: 1 << 30 }); if (r.status) throw new Error("decode " + file);
  const f = new Float32Array(Buffer.from(r.stdout).buffer.slice(0, r.stdout.length - (r.stdout.length % 4))), n = f.length >> 1, L = new Float32Array(n), R = new Float32Array(n); for (let i = 0; i < n; i++) { L[i] = f[2 * i]; R[i] = f[2 * i + 1]; } return [L, R]; };
const bus = () => [new Float32Array(TOTAL), new Float32Array(TOTAL)];
const sfxFile = (id) => { for (const p of [`assets/sfx/ai/${id}/${id}-01.wav`, `assets/sfx/ai/${id}/${id}-02.wav`]) if (existsSync(p)) return p;
  if (existsSync(`assets/sfx/ai/${id}`)) { const f = readdirSync(`assets/sfx/ai/${id}`).filter((n) => /\.(wav|ogg)$/.test(n)).sort()[0]; if (f) return `assets/sfx/ai/${id}/${f}`; }
  const cat = JSON.parse(readFileSync("assets/sfx/catalog.json", "utf8")).sounds[id]; return cat?.files?.[0] ? `assets/sfx/${cat.files[0]}` : null; };
const V = bus(), M = bus(), S = bus(), missing = [];
for (const ln of Object.values(LINE)) { const [L, R] = decode(`out/legend-changeling/voice/${ln.id}.wav`), o = Math.round(ln.at * SR); for (let i = 0; i < L.length && o + i < TOTAL; i++) { V[0][o + i] += L[i] * C.voiceGain; V[1][o + i] += R[i] * C.voiceGain; } }
function place(B, c, kind) {
  const file = c.file === null ? null : (c.file ?? sfxFile(c.id));
  if (!file || !existsSync(file)) { missing.push(`${kind} ${c.id} ${c.t ?? c.from}${c.to ? "-" + c.to : ""}${c.note ? " (" + c.note + ")" : ""}`); return; }
  const [L, R] = decode(file); let pk = 1e-6; for (const x of [L, R]) for (let i = 0; i < x.length; i++) pk = Math.max(pk, Math.abs(x[i]));
  const sc = lin(-1) / pk * (c.g ?? 1), a = Math.round((c.t ?? c.from) * SR), end = c.to ? Math.round(c.to * SR) : a + L.length, fo = Math.round(0.05 * SR);
  for (let p = a, i = 0; p < Math.min(TOTAL, end); p++, i++) { const j = c.loop ? i % L.length : i; if (j >= L.length) break; let g = sc; if (p > end - fo) g *= Math.max(0, (end - p) / fo); if (i < 200) g *= i / 200; B[0][p] += L[j] * g; B[1][p] += R[j] * g; }
}
for (const c of C.music) place(M, c, "music"); for (const c of C.sfx) place(S, c, "sfx");
const mixed = bus(); for (let ch = 0; ch < 2; ch++) for (let i = 0; i < TOTAL; i++) mixed[ch][i] = V[ch][i] + M[ch][i] + S[ch][i];
const writeWav = (path, X, g) => { const n = TOTAL, buf = Buffer.alloc(44 + n * 4); buf.write("RIFF", 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write("WAVEfmt ", 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write("data", 36); buf.writeUInt32LE(n * 4, 40);
  for (let i = 0; i < n; i++) for (let ch = 0; ch < 2; ch++) buf.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(Math.tanh(X[ch][i] * g * 0.9) / 0.9 * 32767))), 44 + 4 * i + 2 * ch); writeFileSync(path, buf); };
const measure = (f) => { const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", f, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" }), t = r.stderr.slice(r.stderr.lastIndexOf("Summary:")), m = t.match(/I:\s+(-?[\d.]+) LUFS/), p = t.match(/Peak:\s+(-?[\d.]+) dBFS/); return { I: m ? +m[1] : NaN, TP: p ? +p[1] : NaN }; };
mkdirSync(dirname(mixPath), { recursive: true }); let gdb = 0, st;
for (let it = 0; it < 5; it++) { writeWav(mixPath, mixed, lin(gdb)); st = measure(mixPath); if (Math.abs(st.I + 14) < 0.2) break; gdb += -14 - st.I; }
console.log(`mix ${mixPath}: ${DUR} s, ${st.I} LUFS, true peak ${st.TP} dBFS, gain ${gdb.toFixed(1)} dB; voices ${Object.keys(LINE).length}, music ${C.music.length}, sfx ${C.sfx.length}`);
console.log("MISSING (silent placeholders):\n  " + missing.join("\n  "));
