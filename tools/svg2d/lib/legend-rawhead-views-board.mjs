// Rawhead view board (B1): one still per named view of DESIGN-SETS-2 section 4, people = grey placeholders (no light pools, B4 does those).
//   node tools/svg2d/render.mjs tools/svg2d/lib/legend-rawhead-views-board.mjs out/rawhead/views/views.mp4 --stills 0,1,2,... --dir out/rawhead/views
// draw(t): t = view index (0 .. 23, VIEW_NAMES order); stills at t = 0..23. Contact sheet: see the ffmpeg line in the report.
import * as RS from "./legend-rawhead-sets.mjs";
import { LK, threatOf } from "./legend-rawhead-look.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 24;
export const VIEW_NAMES = Object.keys(RS.VIEWS);
// grey placeholders: [x, y, h0, height cm, width cm]
const PH = {
  frame0: [[218, 40, 118, 120, 40]], crackClose: [], catLie: [[265, 165, 0, 120, 40], [330, 280, 38, 30, 25]], slitOut: [[80, 395, 0, 143, 45]],
  granLook: [[270, 215, 0, 143, 45]], bedSide: [[300, 330, 38, 90, 50]], landingUp: [[395, 40, 236, 143, 45]], eveKneel: [[290, 190, 0, 85, 45]],
  eveJug: [[235, 270, 0, 120, 40]], ankle: [[250, 40, 118, 80, 30]], clingDown: [[270, 40, 190, 40, 40]], granClose: [[200, 60, 190, 60, 45]], earDoor: [[330, 170, 0, 90, 40]], floorTom: [[380, 190, 31, 70, 40]],
};
export function stillOf(name, t = 0) {
  const shot = RS.VIEWS[name].shots[0], over = RS.SHOTS[shot] || {};
  RS.resetIds(); LK.mood(threatOf(shot, over.t ?? 0));
  const c = RS.cam(name, 0, { push: over.push ?? RS.VIEWS[name].push, drift: over.drift ?? RS.VIEWS[name].drift });
  const crack = over.crack ?? RS.VIEWS[name].crack;
  const st = { crack, lip: 0.5, winEve: shot >= 5 && shot <= 10 ? 0.8 : 0, winMorn: shot >= 27 && shot <= 29 ? 0.9 : 0, yard: shot === 7 ? 1 : 0, swing: shot === 26 ? 0.5 : 0, granDoor: 0 };
  const r = RS.room(LK, c, 0, st);
  let ph = "";
  for (const [x, y, h0, hh, ww] of PH[name] || []) { const a = c.project([x, y, h0]), b = c.project([x, y, h0 + hh]); const w = ww * a.s;
    ph += `<rect x="${a.x - w / 2}" y="${b.y}" width="${w}" height="${Math.abs(a.y - b.y)}" rx="${w / 3}" fill="#8a8a8e" opacity=".85"/>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}<rect width="${W}" height="${H}" fill="#0c0a0c"/>${r.back}${r.inside}${r.leaf}${ph}${r.front}${LK.grade()}${LK.vignette()}</svg>`;
}
export const draw = (t) => stillOf(VIEW_NAMES[clampI(Math.floor(t + 1e-6))]);
const clampI = (i) => Math.max(0, Math.min(VIEW_NAMES.length - 1, i));
export const probe = () => ({ faces: [], captions: [] });
