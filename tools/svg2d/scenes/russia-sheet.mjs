// Design sheet for lib/legend-russia.mjs (RUS): "Baba Yaga and Vasilisa". One still per second; t = 0 is FRAME 0 (F1).
//   node tools/svg2d/render.mjs tools/svg2d/scenes/russia-sheet.mjs /tmp/rus.mp4 --stills 0,1,2,3,4,5,6,7,8,9 --dir <dir>
// 0 frame 0: the hand bolt, a girl's hand reaching · 1 the yard: hut on chicken legs turning, skull fence lit · 2 Baba Yaga close, iron teeth ·
// 3 Baba Yaga in her mortar over the trees · 4 the stepmother's house: candle, stepmother, sisters, Vasilisa · 5 forest: the three riders ·
// 6 Baba Yaga's house: the hands carry the oats, Vasilisa + doll · 7 Vasilisa with the skull lantern · 8 the mouth lock close · 9 today: kitchen, power cut, the hands sweep
import * as L from "../lib/legend.mjs";
import * as RUS from "../lib/legend-russia.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 10;
const Y = RUS.YARD, R = RUS.ROOM;
const frame = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${RUS.defs()}${inner}${RUS.grade()}${RUS.vignette()}</svg>`;
export function draw(t) {
  L.resetIds(); RUS.resetIds();
  const k = Math.floor(t + 1e-6), u = t - k; let b = "";
  if (k === 0) { RUS.mood("yaga"); const c = { x: 0.02, y: 1.78, z: 7.25 + u * 0.06, h0: 860 };
    const reach = (wr) => { return RUS.girlArm(-80, 2010, wr.x - 70, wr.y + 95, wr.k * 0.4); };
    const s = RUS.yard(c, t, { eyes: 1, moon: false, mouth: 0, bolts: [{ grip: 0.55, twitch: 1, between: reach }], hut: false });
    b = s.back + s.fence + s.gate + s.front; }
  else if (k === 1) { RUS.mood("yaga"); const c = Y.cam.wide, s = RUS.yard(c, t, { eyes: 1, turn: 0.55, walk: 0.4, step: 0.2, window: 0.6 }); b = s.back + s.fence + s.gate + s.front; }
  else if (k === 2) { RUS.mood("yaga"); const c = { x: 0.4, y: 1.5, z: 2.2, h0: 1150 }, s = RUS.izba(c, t, { yaga: 1, stove: 0.6 });
    b = s.back + RUS.yaga(c, { X: -0.1, Z: 3.7, dir: 1, grin: 1, glint: 1, lean: 0.6, reach: 0.7, look: -0.4 }, t).svg; }
  else if (k === 3) { RUS.mood("forest"); const c = { x: 0, y: 4, z: 0, h0: 1500 }, s = RUS.forest(c, t, { moon: [540, 760, 300] }); b = s.back + s.front + RUS.yaga(c, { X: 0.05, Y: 3.2, Z: 2.6, mortar: 1, dir: -1, grin: 0.6, glint: 0.6 }, t).svg; }
  else if (k === 4) { RUS.mood("inside"); const c = R.cam.wide, s = RUS.izba(c, t, { candle: 1, cloth: 1, window: 0.5 });
    b = s.back + RUS.stepmother(c, { X: -0.55, Z: 4.4, dir: 1, point: 1, talk: 0.4, sus: 0.5, scarf: 1 }, t).svg + RUS.stepsister(c, { X: 1.85, Z: 4.7, dir: -1, smile: 0.7 }, t).svg + RUS.stepsister(c, { X: 2.35, Z: 5.1, dir: -1, which: 1, smile: 0.4 }, t).svg + s.front +
      RUS.vasilisa(c, { X: 0.25, Z: 3.3, dir: -1, worry: 0.8, hold: 1 }, t).svg; }
  else if (k === 5) { RUS.mood("forest"); const c = RUS.FOREST.cam.wide, s = RUS.forest(c, t, { moon: [560, 820, 330] }); b = s.back + RUS.rider(c, { col: "black", X: 0, Y: 0, Z: 6, dir: 1, size: 1.5 }, t) + s.front; }
  else if (k === 6) { RUS.mood("yaga"); const c = { x: 0.2, y: 1.35, z: 0.9, h0: 1150 }, s = RUS.izba(c, t, { yaga: 1, stove: 0.8, window: 0.6 });
    const v = RUS.vasilisa(c, { X: -0.75, Z: 3.6, dir: 1, shock: 0.7, hold: 1 }, t);
    b = s.back + RUS.heap(c, { X: -0.3, Z: 3.2, a: 0.6 }) + s.front + v.svg + RUS.doll(v.hand.x, v.hand.y, v.k * 1.2, { talk: 0.3, eyes: 0.5 }) +
      [[1.45, 1.95, 4.6, 0.66], [0.95, 1.35, 3.6, 0.33], [0.45, 0.75, 2.6, 0]].map(([X, Yh, Z, ph]) => RUS.hands(c, { X, Y: Yh, Z, carry: "oats", ph, size: 1 }, t)).join(""); }
  else if (k === 7) { RUS.mood("forest"); const c = RUS.FOREST.cam.low, s = RUS.forest(c, t, { fog: 1.5 }); const v = RUS.vasilisa(c, { X: -0.4, Z: 5.2, dir: 1, hold: 1, worry: 0.6, walk: 0.3 }, t);
    b = s.back + v.svg + RUS.lantern(v.hand.x, v.hand.y, v.k, { eyes: 1, rot: 6 }) + RUS.eyeLight(v.hand.x, v.hand.y - 60 * v.k, 600, 1) + s.front; }
  else if (k === 8) { RUS.mood("yaga"); const c = { x: 0.02, y: 0.95, z: 8.2, h0: 960 }, s = RUS.yard(c, t, { eyes: 1, mouth: 0.8, hut: false }); b = s.back + s.fence + s.gate; }
  else if (k === 9) { RUS.mood("modern"); const c = RUS.KITCHEN.cam.wide, s = RUS.kitchen(c, t, { candle: 1, city: 0 });
    b = s.back + s.front + RUS.hands(c, { X: 0.45, Y: 1.0, Z: 4.5, ph: 0.3, size: 1 }, t) + RUS.hands(c, { X: 0.95, Y: 1.0, Z: 4.6, ph: 0.6, size: 1 }, t) + RUS.hands(c, { X: -0.6, Y: 0.5, Z: 3.2, carry: "broom", size: 1.2 }, t); }
  return frame(b);
}
