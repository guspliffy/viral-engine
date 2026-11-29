// Design sheet (v1, v2 after the Fable review) for The closet woman (SomeOnesCrime ep 3, Opus set design, 29 Nov 2026): the sets, props and people of
// tools/svg2d/lib/crime-closet.mjs at the camera presets of SHOTS.md (CL.CAMS). One panel per second; the same render
// path as the Watcher sheet:
//   node storyboards/series/crime/closet/cl-sheet.mjs [sheet.jpg] [frame0.png]     (renders the stills, the old-cel
//   finish per still and the contact sheet in one go; defaults: out/cl-sheet/design-sheet.jpg, out/cl-sheet/frame0.png)
// or by hand:
//   node tools/svg2d/render.mjs storyboards/series/crime/closet/cl-sheet.mjs out/cl-sheet.mp4 --stills 0,1,2,... --dir out/cl-sheet
//   python3 storyboards/series/crime/closet/cl-sheet.py <sheet.jpg> <frame0.png>
import { DEPTH_DEFS, setInk, g } from "../../../../tools/svg2d/lib/oldcel.mjs";
import * as CL from "../../../../tools/svg2d/lib/crime-closet.mjs";
export const W = 1080, H = 1920, FPS = 30;
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${DEPTH_DEFS}</defs>${body}</svg>`;
export const PANELS = [
  // S1 FRAME 0: the open flip phone in his hand, the lit feed (the figure at the open fridge, back to us)
  ["S01 frame 0 (t 0)", () => CL.shot("S01", 0, 0)],
  // S1 at 0.6 s: the push has begun, she has turned her head (a cheek and one eye dot, never a full face)
  ["S01 t 0.6: she turns", () => CL.shot("S01", 0.3, 0.6, { feed: { turn: 1, zoom: 1 } })],
  // S2 inside the feed: she walks toward the dark doorway; far behind, the closet gap
  ["S02 inside the feed", () => CL.kitchenFeed(4.2, { walk: 0.62 })],
  // S3 the house outside, day: he locks the door; the cat on the block wall
  ["S03 the house, day", () => CL.shot("S03", 0.45, 6.2)],
  // S4 the open fridge: gaps on the shelves
  ["S04 the fridge, gaps", () => CL.shot("S04", 1, 9)],
  // S6 the juice bottle, his pen line
  ["S06 the pen line", () => CL.shot("S06", 0.55, 12, { draw: 0.55 })],
  // S8 the small camera, red dot; behind him through the doorway the closet gap
  ["S08 camera + the gap behind", () => CL.shot("S08", 0.5, 20)],
  // S9 the office: low glide along the desks to his, the phone lights
  ["S09 office, the phone buzzes", () => CL.shot("S09", 1, 22)],
  // S12 officers at the door + the police car
  ["S12 officers at the door", () => CL.shot("S12", 0.6, 30)],
  // S16 the closet, the finger-wide gap, the torch beam on the fusuma
  ["S16 the closet + the gap", () => CL.shot("S16", 0.6, 40)],
  // S17 THE MOMENT: two eyes in the dark
  ["S17 two eyes in the dark", () => CL.shot("S17", 0.85, 44)],
  // S18 she is curled on her side on the thin mattress
  ["S18 curled up, frightened", () => CL.shot("S18", 0.85, 46)],
  // S23 the last shot: the tatami room at dusk, the gap
  ["S23 last shot: the gap", () => CL.shot("S23", 1, 60)],
];
export const DUR = PANELS.length;
export function draw(t) { const i = Math.min(PANELS.length - 1, Math.round(t)); setInk(1); return wrap(PANELS[i][1]()); }

// run as a script: render every panel, finish + sheet via cl-sheet.py
import { pathToFileURL } from "node:url";
if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  const { spawnSync } = await import("node:child_process");
  const stills = PANELS.map((_, i) => i).join(",");
  let r = spawnSync("node", ["tools/svg2d/render.mjs", "storyboards/series/crime/closet/cl-sheet.mjs", "out/cl-sheet.mp4", "--stills", stills, "--dir", "out/cl-sheet"], { stdio: "inherit" });
  if (r.status) process.exit(r.status);
  r = spawnSync("python3", ["storyboards/series/crime/closet/cl-sheet.py", process.argv[2] || "out/cl-sheet/design-sheet.jpg", process.argv[3] || "out/cl-sheet/frame0.png"], { stdio: "inherit" });
  process.exit(r.status ?? 1);
}
