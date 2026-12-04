// Old-film finish for the "old cartoon cel" look (tools/svg2d/lib/oldcel.mjs), one ffmpeg pass over a rendered clip:
// ~1 px soften then unsharp (faint pale rim on each stroke), chroma blurred more than luma, 2 px colour off-register,
// gentle bloom, warm tone, blacks lifted to deep brown, light vignette, fine grain in luma only. Audio is copied.
//   node tools/svg2d/oldcel-finish.mjs <in.mp4> <out.mp4> [--kit]
//   --kit (4 Dec, Mike r2): the gentle finish for the kit oldcel figures (Sol fills kept, ink not ghosted): NO 2 px colour shift, NO tone remap (levels only lift the blacks a little), a mild vignette (PI/9; the film one, PI/5.5, darkens fills 15-40 % toward the edges), same soften / bloom / vignette / grain.
//   FINISH_KIT is the same filter graph for a frame-sequence caller (import is not side-effect free: use the string, or run the CLI with --kit).
import { spawnSync } from "node:child_process";
const [inp, out] = process.argv.slice(2).filter((a) => !a.startsWith("--")), KIT = process.argv.includes("--kit");
if (!inp || !out) { console.log("usage: node tools/svg2d/oldcel-finish.mjs <in.mp4> <out.mp4>"); process.exit(2); }
export const FINISH = [
  "[0:v]format=yuv444p,gblur=sigma=1.0:planes=1,unsharp=lx=11:ly=11:la=0.6:cx=3:cy=3:ca=0,gblur=sigma=2.4:planes=6,format=gbrp,rgbashift=rh=2:bh=-2:rv=1,split[a][b]",
  "[b]gblur=sigma=26,colorlevels=rimin=0.45:gimin=0.45:bimin=0.45[bl]",
  "[a][bl]blend=all_mode=screen:all_opacity=0.22,colorlevels=romin=0.105:gomin=0.058:bomin=0.045:romax=1.0:gomax=0.975:bomax=0.93,vignette=angle=PI/5.5,format=yuv420p,noise=c0s=7:c0f=t+u[v]",
].join(";");
export const FINISH_KIT = FINISH.replace(",rgbashift=rh=2:bh=-2:rv=1", "").replace("colorlevels=romin=0.105:gomin=0.058:bomin=0.045:romax=1.0:gomax=0.975:bomax=0.93", "colorlevels=romin=0.03:gomin=0.02:bomin=0.015").replace("vignette=angle=PI/5.5", "vignette=angle=PI/9");
const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", inp, "-filter_complex", KIT ? FINISH_KIT : FINISH, "-map", "[v]", "-map", "0:a?", "-c:a", "copy", "-c:v", "libx264", "-preset", "medium", "-crf", "21", "-pix_fmt", "yuv420p", "-movflags", "+faststart", out], { stdio: "inherit" });
process.exit(r.status ?? 1);
