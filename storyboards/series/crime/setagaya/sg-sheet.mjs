// Design self-check sheets for the Setagaya family murder (SomeOnesCrime, Opus design, guide trial, 1 Dec 2026): the
// people (turnaround + 3 acting poses), the sets in every light state, the props, frame 0 and the held moment at full
// size, the frame-0 strip (0-2.5 s at 12 fps) and the phone sheet (one still of every shot at 360x640), all drawn by
// tools/svg2d/lib/crime-setagaya.mjs. Render: tools/svg2d/render.mjs stills (headless Chromium) + the old-cel finish
// (tools/svg2d/oldcel-finish.mjs FINISH) per still, then a PIL sheet (labels only on the sheet margin, never in a frame).
//   node storyboards/series/crime/setagaya/sg-sheet.mjs [outDir]   (default /mnt/project-files/videos/old-cartoon/crime-setagaya/design)
//   SG_PART=chars,sets,props,single,strip,shots,burst  renders only those parts; SG_ONLY=3,4 only those panels (dev, to out/sg-sheet)
import { DEFS, resetIds } from "../../../../tools/svg2d/lib/crime-setagaya.mjs";
import { setInk } from "../../../../tools/svg2d/lib/oldcel.mjs";
import { PANELS_OF } from "./sg-panels.mjs";
export const W = 1080, H = 1920, FPS = 30;
const PART = (process.env.SG_PART || "shots").split(",")[0];
export const PANELS = PANELS_OF(PART);
export const DUR = PANELS.length;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEFS}</defs>${body}</svg>`;
export function draw(t) { const i = Math.min(PANELS.length - 1, Math.round(t)); setInk(1); resetIds(); return wrap(PANELS[i][1]()); }

import { pathToFileURL } from "node:url";
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const { spawnSync } = await import("node:child_process");
  const outDir = process.argv[2] || "/mnt/project-files/videos/old-cartoon/crime-setagaya/design";
  const parts = process.env.SG_PART ? process.env.SG_PART.split(",") : ["chars", "sets", "props", "single", "strip", "shots"];
  const only = process.env.SG_ONLY ? process.env.SG_ONLY.split(",").map(Number) : null;
  for (const part of parts) {
    const P = PANELS_OF(part), dir = `out/sg-sheet/${part}`, idx = only || P.map((_, i) => i);
    let r = spawnSync("node", ["tools/svg2d/render.mjs", "storyboards/series/crime/setagaya/sg-sheet.mjs", `out/sg-${part}.mp4`, "--stills", idx.join(","), "--dir", dir], { stdio: "inherit", env: { ...process.env, SG_PART: part } });
    if (r.status) process.exit(r.status);
    r = spawnSync("python3", ["storyboards/series/crime/setagaya/sg-sheet.py", JSON.stringify(P.map((p) => p[0])), JSON.stringify(idx), dir, part, only ? "out/sg-sheet" : outDir], { stdio: "inherit" });
    if (r.status) process.exit(r.status);
  }
}
