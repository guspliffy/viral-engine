// Proof board for Set R (The Road — shots 24 A, 24 B, 25, 26).
// Standard svg2d board: exports W, H, FPS, DUR, TIMELINE, draw(t).
import * as GR from "./legend-gr-look.mjs";
import { road } from "./legend-gr-set-road.mjs";

export const W = 1080;
export const H = 1920;
export const FPS = 24;
export const DUR = 6;

export const TIMELINE = [
  { at: 0, dur: 2, name: "ditch-stop", note: "ditch with stop: rain, rings, lamp flicker, rolling can" },
  { at: 2, dur: 2, name: "drive", note: "drive at speed 1: low behind car, 6 jumping cans, water sparks" },
  { at: 4, dur: 2, name: "skid", note: "skid 0..1: cones swing left, car turns 35 deg, cans fly up, whiteout" },
];

export function renderRoadFrame(view, opts = {}) {
  GR.resetIds();
  GR.mood("road");
  const R = road(view, opts);
  const defs = GR.defs();
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">` +
    (defs ? `<defs>${defs}</defs>` : "") +
    `<g id="back">${R.back}</g>` +
    (R.mid ? `<g id="mid">${R.mid}</g>` : "") +
    `<g id="front">${R.front}</g>` +
    `<g id="light">${R.light}</g>` +
    GR.grade() +
    GR.vignette() +
    `</svg>`
  );
}

export function draw(t = 0) {
  if (t < 2) return renderRoadFrame("ditch", { t, stop: true });
  if (t < 4) return renderRoadFrame("drive", { t: t - 2, speed: 1, skid: 0 });
  const u = GR.clamp((t - 4) / 2, 0, 1);
  return renderRoadFrame("drive", { t: t - 4, speed: 1, skid: u });
}
