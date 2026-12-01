// The posted speed-up in one place (Jonny, 1 Dec 2026, El Coco: "the speed should be just 1.05x"): 1.05x is the default
// for every new video, so nothing is exported at 1.10x / 1.15x first and re-exported after delivery.
//   node tools/svg2d/speed.mjs <final-1x.mp4> [--speed 1.05]   -> <final-1x>-1.05x.mp4 next to it (pitch kept)
// Another speed only when Jonny asks for it for that video.
import { spawnSync } from "node:child_process";
const a = process.argv.slice(2), i = a.indexOf("--speed"), sp = i >= 0 ? +a[i + 1] : 1.05, src = a.find((x, k) => !x.startsWith("--") && a[k - 1] !== "--speed");
if (!src || !(sp > 0)) { console.log("usage: node tools/svg2d/speed.mjs <final-1x.mp4> [--speed 1.05]"); process.exit(2); }
const out = src.replace(/\.mp4$/i, "") + `-${sp.toFixed(2)}x.mp4`;
const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", src, "-filter_complex", `[0:v]setpts=PTS/${sp},fps=30[v];[0:a]atempo=${sp}[a]`, "-map", "[v]", "-map", "[a]",
  "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out], { stdio: "inherit" });
if (r.status) process.exit(r.status);
const d = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", out], { encoding: "utf8" }).stdout.trim();
console.log(`speed: ${out} at ${sp}x, ${(+d).toFixed(1)} s`);
