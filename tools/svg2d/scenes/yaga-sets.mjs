// Check stills for the Baba Yaga set detail (RUS izba / yard / forest): the ceiling line, the Russian stove, the stepmother's house in pattern,
// fly agarics, nettles, the unalike fence skulls.   node tools/svg2d/render.mjs tools/svg2d/scenes/yaga-sets.mjs /tmp/s.mp4 --stills 0,1,2,3,4,5 --dir out/yaga-sets
// 0 Baba Yaga's izba wide (stove lit) · 1 the stepmother's house wide (candle, cloth) · 2 yard wide, eyes 1 · 3 forest wide, mood forest · 4 izba stove cam (yaga) · 5 stepmother's table cam
import * as L from "../lib/legend.mjs";
import * as RUS from "../lib/legend-russia.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 6;
const R = RUS.ROOM, Y = RUS.YARD;
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${RUS.defs()}${inner}${RUS.grade()}${RUS.vignette()}</svg>`;
export function draw(t) {
  L.resetIds(); RUS.resetIds();
  const k = Math.floor(t + 1e-6); let b = "";
  if (k === 0) { RUS.mood("yaga"); const c = R.cam.wide, s = RUS.izba(c, t, { yaga: 1, stove: 0.7, window: 0.5 }); b = s.back + RUS.yaga(c, { X: 0.2, Z: 3.7, dir: -1, grin: 0.5, glint: 0.5 }, t).svg + s.front; }
  else if (k === 1) { RUS.mood("inside"); const c = R.cam.wide, s = RUS.izba(c, t, { candle: 1, cloth: 1, window: 0.5, stove: 0.3 }); b = s.back + s.front; }
  else if (k === 2) { RUS.mood("yaga"); const c = Y.cam.wide, s = RUS.yard(c, t, { eyes: 1, window: 0.6 }); b = s.back + s.fence + s.gate + s.front; }
  else if (k === 3) { RUS.mood("forest"); const c = RUS.FOREST.cam.wide, s = RUS.forest(c, t, { moon: [560, 820, 330] }); b = s.back + s.front; }
  else if (k === 4) { RUS.mood("yaga"); const c = R.cam.stove, s = RUS.izba(c, t, { yaga: 1, stove: 0.8, window: 0.5 }); b = s.back + s.front; }
  else { RUS.mood("inside"); const c = R.cam.table, s = RUS.izba(c, t, { candle: 1, cloth: 1, window: 0.5 }); b = s.back + s.front; }
  return frame(b);
}
