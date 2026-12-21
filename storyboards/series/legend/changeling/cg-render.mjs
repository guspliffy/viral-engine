// ONE subtitled export through the shared shot-cached renderer, then the mux with the mix when it exists (director: one subtitled version):
//   node storyboards/series/legend/changeling/cg-render.mjs <out-subs.mp4> [--from s --to s] [--mux <mix.wav> <out-with-sound.mp4>]
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
const a = process.argv.slice(2), mi = a.indexOf("--mux"), mux = mi >= 0 ? a.splice(mi, 3) : null;
const r = spawnSync("node", ["tools/svg2d/board-render.mjs", "storyboards/series/legend/changeling/cg.mjs", ...a], { stdio: "inherit" });
if (r.status) process.exit(r.status);
if (mux && existsSync(mux[1])) {
  const m = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", a[0], "-i", mux[1], "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", mux[2]], { stdio: "inherit" });
  if (m.status) process.exit(m.status);
  console.log("muxed", mux[2]);
}
