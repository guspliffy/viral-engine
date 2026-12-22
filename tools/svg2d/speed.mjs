// The posted speed-up: POSTED_SPEED in posted-speed.mjs (1.08x since the Lake Bodom loop, 3 Dec 2026; was 1.05x
// from 1 Dec) is the default for every new video, so the draft Jonny sees is already at the posted speed.
//   node tools/svg2d/speed.mjs <final-1x.mp4> [--speed 1.08]   -> <final-1x>-1.08x.mp4 next to it (pitch kept)
// The tempo change and the AAC step lift peaks (La Tunda, 22 Dec 2026: -1.7 dBFS in the mix, -0.3 after): a limiter at 4x rate keeps
// the posted file near -1.5 dBFS; quieter passages are untouched.
// Another speed only when Jonny asks for it for that video.
import { spawnSync } from "node:child_process";
import { POSTED_SPEED } from "./posted-speed.mjs";
const a = process.argv.slice(2), i = a.indexOf("--speed"), sp = i >= 0 ? +a[i + 1] : POSTED_SPEED, src = a.find((x, k) => !x.startsWith("--") && a[k - 1] !== "--speed");
if (!src || !(sp > 0)) { console.log(`usage: node tools/svg2d/speed.mjs <final-1x.mp4> [--speed ${POSTED_SPEED}]`); process.exit(2); }
const out = src.replace(/\.mp4$/i, "") + `-${sp.toFixed(2)}x.mp4`;
const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", src, "-filter_complex", `[0:v]setpts=PTS/${sp},fps=30[v];[0:a]atempo=${sp},aresample=192000,alimiter=limit=0.79:attack=3:release=60:level=false,aresample=48000[a]`, "-map", "[v]", "-map", "[a]",
  "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], { stdio: "inherit" });
if (r.status) process.exit(r.status);
const d = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out], { encoding: "utf8" }).stdout.trim();
console.log(`speed: ${out} at ${sp}x, ${(+d).toFixed(1)} s`);
