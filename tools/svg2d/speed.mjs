// The posted speed-up: POSTED_SPEED in posted-speed.mjs (1.08x since the Lake Bodom loop, 3 Dec 2026; was 1.05x
// from 1 Dec) is the default for every new video, so the draft Jonny sees is already at the posted speed.
//   node tools/svg2d/speed.mjs <final-1x.mp4> [--speed 1.08]   -> <final-1x>-1.08x.mp4 next to it (pitch kept)
// The tempo change and the AAC step lift peaks (La Tunda, 22 Dec 2026: -1.7 dBFS in the mix, -0.3 after): a limiter at 4x rate keeps
// the posted file near -1.5 dBFS; quieter passages are untouched.
// The AAC step can also leave one loud tick (Don't take the cross, 23 Dec 2026: 4 samples at +5.7 dBFS at 35.8 s; the sound before it was
// clean): 256k without PNS / intensity stereo keeps it closest, and a sample over full scale in the result = exit 1 with its time.
// It writes to a .part.mp4 and takes the real name only when the length is right (After you, 23 Dec 2026: a run stopped half way left an
// 87 s file of a 113 s film under the final name, playable and with sound).
// Another speed only when Jonny asks for it for that video.
import { spawnSync } from "node:child_process";
import { renameSync } from "node:fs";
import { POSTED_SPEED } from "./posted-speed.mjs";
const a = process.argv.slice(2), i = a.indexOf("--speed"), sp = i >= 0 ? +a[i + 1] : POSTED_SPEED, src = a.find((x, k) => !x.startsWith("--") && a[k - 1] !== "--speed");
if (!src || !(sp > 0)) { console.log(`usage: node tools/svg2d/speed.mjs <final-1x.mp4> [--speed ${POSTED_SPEED}]`); process.exit(2); }
const out = src.replace(/\.mp4$/i, "") + `-${sp.toFixed(2)}x.mp4`, part = out.replace(/\.mp4$/, ".part.mp4");
const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", src, "-filter_complex", `[0:v]setpts=PTS/${sp},fps=30[v];[0:a]atempo=${sp},aresample=192000,alimiter=limit=0.79:attack=3:release=60:level=false,aresample=48000[a]`, "-map", "[v]", "-map", "[a]",
  "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "-aac_pns", "0", "-aac_is", "0", "-movflags", "+faststart", part], { stdio: "inherit" });
if (r.status) process.exit(r.status);
const secs = (f) => +spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout.trim();
const d = secs(part), want = secs(src) / sp;
if (!(Math.abs(d - want) < 0.25)) { console.error(`speed: FAIL, ${part} is ${d} s, it should be ${want.toFixed(1)} s`); process.exit(1); }
renameSync(part, out);
console.log(`speed: ${out} at ${sp}x, ${(+d).toFixed(1)} s`);
// the tick check: decode the posted file's sound and look for a sample over full scale
const pcm = spawnSync("ffmpeg", ["-v", "error", "-i", out, "-vn", "-f", "f32le", "-ac", "2", "-ar", "48000", "-"], { maxBuffer: 2 ** 30 }).stdout, x = new Float32Array(pcm.buffer.slice(pcm.byteOffset, pcm.byteOffset + (pcm.length & ~3)));
let top = 0, where = 0; for (let k = 0; k < x.length; k++) { const v = Math.abs(x[k]); if (v > top) { top = v; where = k; } }
console.log(`speed: loudest sample ${(20 * Math.log10(top || 1e-9)).toFixed(1)} dBFS at ${(where / 96000).toFixed(2)} s`);
if (top > 1) { console.error("speed: FAIL, a sample over full scale: an audible tick. Encode the sound again with another bitrate"); process.exit(1); }
