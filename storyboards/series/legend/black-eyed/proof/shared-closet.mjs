// Black-Eyed Children: gate board for the closet (S3): shake, fingers (push, cover, pull) and press over their ranges at 12 fps, two stock ghosts in the closet (June + the girl) wearing the moon stripes.
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/black-eyed/proof/shared-closet.mjs     (+ headcheck.mjs <board> --fps 12)
// Scenes: shake 0 -> 1 -> 0 (2 s, CLOSET-FACE), fingers push 0 -> 1 (2 s), cover 0 -> 1 (1.5 s), pull 0 -> 1 (3 s), press 0 -> 1 -> 0 (3 s, CLOSET-IN), each ends in the state the next one starts with.
import { W, H, FPS, frame } from "../../../../../tools/svg2d/lib/legend-bek-closet-proof.mjs";
const u = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const SC = [
  { id: "shake", dur: 2, f: (t) => ({ view: "CLOSET-FACE", ghosts: true, shake: Math.sin(Math.PI * u(t, 0, 2)) }) },
  { id: "push", dur: 2, f: (t) => ({ view: "CLOSET-FACE", ghosts: true, push: u(t, 0, 2) }) },
  { id: "cover", dur: 1.5, f: (t) => ({ view: "CLOSET-FACE", ghosts: true, push: 1, cover: u(t, 0, 1.5) }) },
  { id: "pull", dur: 3, f: (t) => ({ view: "CLOSET-FACE", ghosts: true, push: 1, cover: 1, pull: u(t, 0, 3) }) },
  { id: "press", dur: 3, f: (t) => ({ view: "CLOSET-IN", ghosts: true, press: Math.sin(Math.PI * u(t, 0, 3)) }) },
];
export const TIMELINE = []; let t0 = 0;
for (const s of SC) { TIMELINE.push({ id: s.id, at: t0, end: +(t0 + s.dur).toFixed(3) }); t0 = +(t0 + s.dur).toFixed(3); }
export { W, H, FPS };
export const DUR = t0, HEAD = "", SUBS = { on: false };
export const draw = (t) => { const sh = TIMELINE.find((x) => t < x.end) ?? TIMELINE.at(-1), sc = SC.find((x) => x.id === sh.id); return frame({ ...sc.f(Math.max(0, t - sh.at)), t }); };
