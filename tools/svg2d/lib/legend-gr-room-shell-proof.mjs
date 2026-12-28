// Proof & board harness for Job A: living room architectural shell (legend-gr-room-shell.mjs).
// Exports board interface (W, H, FPS, DUR, TIMELINE, CUTS, draw) and draws nothing on import.
// CLI usage (from repo root): node tools/svg2d/lib/legend-gr-room-shell-proof.mjs [outDir]
import { unlinkSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as GR from "./legend-gr-look.mjs";
import { room } from "./legend-gr-room.mjs";
import { masterShell, withShellIds } from "./legend-gr-room-shell.mjs";
import { snap } from "../../../storyboards/series/legend/green-ribbon/tools/snap.mjs";

// Tight clip silhouettes for non-shell wall props (mirror, wedding frame, dresser top) from legend-gr-room.mjs
const MIRROR_CLIP = "M236,346L236,130C236,52 292,12 349,12C406,12 457,54 457,138L457,346Z";
const FRAME_CLIP = "M20,264L168,260L192,452L268,452L268,960L-10,960L-10,452L42,452Z";

function composeS3WithProps() {
  GR.resetIds();
  GR.mood("tv");
  const R = room("s3", { t: 0, freeze: true });
  const S = withShellIds("shs3", () => masterShell({ kitchenDoor: 1 }));
  const cid = GR.uid("prp");
  const wallPropsOverlay = `<clipPath id="${cid}"><path d="${MIRROR_CLIP}${FRAME_CLIP}"/></clipPath>`
    + `<g clip-path="url(#${cid})">${R.wall}</g>`;
  return GR.defs() + S.hall + S.wall + wallPropsOverlay + R.floor + R.mid + R.front;
}

function composeShellOnly(tipDeg = 0) {
  GR.resetIds();
  GR.mood("tv");
  const S = withShellIds("shonly", () => masterShell({ kitchenDoor: 1 }));
  const tx = -42, ty = 158, sc = 0.765;
  const inner = `<g transform="translate(${tx} ${ty}) scale(${sc})">${S.hall + S.wall}</g>`;
  const content = tipDeg ? `<g transform="rotate(${tipDeg} 540 960)">${inner}</g>` : inner;
  return GR.defs() + content;
}

export function s3SvgDoc() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1536" height="1024" viewBox="0 0 1536 1024">${composeS3WithProps()}</svg>`;
}

// Render exact 1536x1024 JPEG using snap() (one browser, closed cleanly) and strip snap's 2px/16px frame bar
async function renderExactJpg(svg, outPath, w = 1536, h = 1024) {
  const raw = outPath.replace(/\.jpg$/i, "-raw.jpg");
  await snap([{ svg }], raw, { w, cols: 1, crop: [0, 0, w, h] });
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-vf", `crop=${w}:${h}:2:16`, "-q:v", "2", outPath]);
  unlinkSync(raw);
}

// Board-compatible exports for purecheck / headcheck
export const W = 1080, H = 1920, FPS = 30, DUR = 3;
export const TIMELINE = [
  { id: "SHELL_S3", at: 0, end: 1 },
  { id: "SHELL_ONLY", at: 1, end: 2 },
  { id: "SHELL_TIP14", at: 2, end: 3 },
];
export const CUTS = TIMELINE.map((s) => s.at);

export function draw(t) {
  const idx = Math.min(2, Math.max(0, Math.floor(t)));
  if (idx === 0) {
    const inner = composeS3WithProps();
    return `<g transform="translate(-42 158) scale(0.765)">${inner}</g>`;
  }
  if (idx === 1) return composeShellOnly(0);
  return composeShellOnly(14);
}

if (process.argv[1]?.replace(/\\/g, "/").endsWith("legend-gr-room-shell-proof.mjs")) {
  const args = process.argv.slice(2);
  const outDir = (args.find((a) => !a.startsWith("--")) ?? "out/legend-gr/room-shell/").replace(/[\\/]?$/, "/");
  await renderExactJpg(s3SvgDoc(), outDir + "s3.jpg", 1536, 1024);
  if (args.includes("--bleed")) {
    await snap([
      { label: "shell alone (portrait)", svg: composeShellOnly(0) },
      { label: "shell tipped 14 deg (bleed)", svg: composeShellOnly(14) },
    ], outDir + "bleed.jpg", { w: 540, cols: 2 });
  }
  console.log(`rendered ${outDir}s3.jpg`);
}
