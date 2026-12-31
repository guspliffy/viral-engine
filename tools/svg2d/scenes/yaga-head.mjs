// Check scene for Baba Yaga head v3 (RUS.yaga): t=0 big head k~12.5 (T2), t=1 the O1 close-up (k 17: eye at (505, 770), shh finger, underlit by a lantern skull), t=2 a medium shot k~4.7 (T1 read), t=2.5 the same with shh.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/yaga-head.mjs /tmp/y.mp4 --stills 0,1,2,2.5 --dir out/yaga-head
import * as L from "../lib/legend.mjs";
import * as RUS from "../lib/legend-russia.mjs";
import { P } from "../lib/legend.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 3;
const R = RUS.ROOM;
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${RUS.defs()}${inner}${RUS.grade()}${RUS.vignette()}</svg>`;
// Yaga at body scale kT (px per body unit) with her eye anchor at screen (ex, ey)
function put(c, Z, ex, ey, kT, st, t) {
  const s = P(c, 0, 0, Z).s, size = kT / (s / 100);
  let X = 0, Y = 0, y;
  for (let i = 0; i < 2; i++) { y = RUS.yaga(c, { ...st, X, Y, Z, size }, t); X += (ex - y.eye.x) / s; Y -= (ey - y.eye.y) / s; }
  return RUS.yaga(c, { ...st, X, Y, Z, size }, t);
}
export function draw(t) {
  L.resetIds(); RUS.resetIds(); RUS.mood("yaga");
  const c = R.cam.wide, iz = RUS.izba(c, t, { yaga: 1, stove: 0.5, window: 0.5 }); let b = iz.back;
  if (t < 1) b += put(c, 3.7, 520, 640, 12.5, { dir: 1, grin: 1, glint: 0.6, look: 0.6 }, t).svg;
  else if (t < 2) {
    const u = t - 1, push = 1 + 0.06 * Math.min(1, u / 2.5), lookx = 0.6 * (1 - Math.min(1, u / 0.4));
    const sk = { x: 190, y: 1560, k: 15 };
    b += put(c, 3.7, 505, 770, 17.06 * push, { dir: 1, grin: 0.7, look: lookx, glint: 0.6, underlit: 1, shh: 1, blink: Math.max(0, 1 - Math.abs(u - 0.8) / 0.06) }, t).svg;
    b += RUS.skull(sk.x, sk.y, sk.k, { eyes: 1, rot: 15 }) + RUS.eyeLight(sk.x, sk.y - 3.6 * sk.k, 620, 1);
  } else if (t < 2.4) b += put(c, 3.7, 560, 760, 4.7, { dir: 1, grin: 0.8, glint: 0.4 }, t).svg;
  else b += put(c, 3.7, 560, 760, 4.7, { dir: 1, grin: 0.7, glint: 0.4, shh: 1, look: 0 }, t).svg;
  return frame(b);
}
