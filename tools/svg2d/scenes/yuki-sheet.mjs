// Legend "Yuki-onna" design sheet: one still per design / hero shot (t = index + 0.5), no sound, no story.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/yuki-sheet.mjs out/yuki/sheet.mp4 --stills $(seq -s, 0.5 1 23.5) --dir out/yuki/sheet
//   montage $(ls out/yuki/sheet/sheet-*.png | sort -t- -k2 -n) -tile 6x4 -geometry 360x640+4+4 -background '#1d2c58' -quality 88 design-sheet-v1.jpg
//   F1 motion proof: --stills 100,100.4,100.8,101.5,102.2 (t >= 100 draws frame0 at t - 100)
// 0 F1 frame 0 · 1 beard frosting, fingers stiffen · 2 Minokichi's eye opens, her head turns · 3 she crawls to him · 4 lipsClose (F2)
// 5 doorway: out into the storm, no footprints · 6 hut outside, ferry boat · 7 dawn: Mosaku is ice · 8 spring: snow drops on his neck, he spins round
// 9 snowy road, one umbrella, only his prints · 10 O-Yuki's face on the road (same face) · 11 baby, frost flower on the cheek
// 12 the neighbours grew old · 13 farmhouse room, sewing by the lamp · 14 THE NEEDLE · 15 lamp turns blue, she rises (transform 0.55)
// 16 frost races over the tatami · 17 the children's quilt · 18 mist out the smoke hole · 19 the daughter, no prints, no breath
// 20 your window · 21 Yuki-onna, the design · 22 Minokichi 18 / 35, Mosaku frozen · 23 poses row
import * as L from "../lib/legend.mjs";
import * as YO from "../lib/legend-yuki.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 24;
const svg = (b, vig = 0.8) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${YO.defs()}${b}${YO.vignette(vig)}</svg>`;
const zoom = (s, k, cx, cy) => `<g transform="translate(${540 - cx * k},${960 - cy * k}) scale(${k})">${s}</g>`;
const bg = (a, b) => `<defs><linearGradient id="bgx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bgx)"/>`;
const shots = [
  (t) => YO.frame0(t - 0.5 + 1.5),
  (t) => { const h = YO.hut(t, { fire: 0.4 }), m = YO.sleeper({ x: 250, y: 1300, k: 13, kind: "old", frost: 0.75, hand: 1, lit: "hut" }, t); return zoom(h.back, 1.6, 400, 900) + m.svg + YO.dark(900, 1900, 1500, 0.8) + YO.glow(900, 1900, 1100, "warm", 0.8) + YO.breathStream({ x: 120, y: 420 }, { x: m.face.x + 40, y: m.face.y }, t, { amt: 1, w: 70 }); },
  (t) => { const h = YO.hut(t, { fire: 0.5 }), y = YO.yuki({ x: 150, y: 1090, k: 5.4, pose: "over", tilt: -44, look: 1, open: 1.1, hairLift: 0.5, hairLen: 110, handN: "flat", handF: "flat", hrN: -78, hrF: -70, hfN: 1, hfF: 1, lit: "hut" }, t), mo = YO.sleeper({ x: 440, y: 1100, k: 5.4, kind: "old", frost: 0.6, lit: "hut" }, t), m = YO.sleeper({ x: 930, y: 1640, k: 13, flip: -1, kind: "man", tuck: 1, open: 1.15, look: -0.8, fear: 1, lit: "hut" }, t); return h.back + y.svg + mo.svg + h.light + m.svg + YO.dark(700, 2100, 1300, 0.6) + YO.glow(760, 1900, 700, "warm", 0.6); },
  (t) => { const h = YO.hut(t, { fire: 0.3 }), y = YO.yuki({ x: 380, y: 1330, k: 7.4, pose: "crawl", hairLift: 0.05, hairLen: 130, look: 0.9, open: 1.1, handN: "open", handF: "flat", hrN: -40, hrF: -75, hfN: 1, hfF: 1, brow: 0.4, lit: "hut" }, t), m = YO.sleeper({ x: 1075, y: 1340, k: 6.4, flip: -1, kind: "man", tuck: 1, open: 1.1, look: -0.8, fear: 1, lit: "hut" }, t); return h.back + m.svg + y.svg + h.front + h.light + YO.frostField({ x: 700, y: 1380 }, { x: 960, y: 1380 }, 0.8, t, 4, { lanes: 5, w: 2.2 }); },
  (t) => YO.lipsClose(t, { touch: 1 }),
  (t) => YO.doorway(t, {}).svg,
  (t) => YO.hutOutside(t),
  (t) => { const h = YO.hut(t, { fire: 0, dawn: 1 }), mo = YO.sleeper({ x: 430, y: 1340, k: 6.6, kind: "old", frost: 1, hand: 1, lit: "moon" }, t), m = YO.minokichi({ x: 190, y: 1330, k: 6.6, pose: "kneel", wN: [42, -30], wF: [48, -36], handN: "open", handF: "open", fear: 1, open: 1.2, talk: 0.6, lean: 8, look: 0.6, lookY: 0.6, lit: "lampR" }, t); return h.back + mo.svg + m.svg + YO.puff(m.mouth.x + 30, m.mouth.y, 60, t, 1) + h.light; },
  (t) => { const m = YO.minokichi({ x: 590, y: 1500, k: 6.4, flip: -1, pose: "chop", swing: 0.25, fx: -0.45, look: -0.6, fear: 1, open: 1.25, talk: 0.7 }, t), c = YO.clearing(t, { drop: 0.5, dropX: m.col.x + 130 }); return c.back + m.svg + c.front + `<ellipse cx="${m.col.x + 44}" cy="${m.col.y - 26}" rx="26" ry="11" fill="${YO.C.snow}" stroke="${YO.C.snowS}" stroke-width="3"/><circle cx="${m.col.x + 74}" cy="${m.col.y - 60}" r="9" fill="#fff"/><circle cx="${m.col.x + 60}" cy="${m.col.y - 100}" r="7" fill="#fff"/>`; },
  (t) => { const r = YO.road(t), m = YO.minokichi({ x: 440, y: 1590, k: 5.6, pose: "walk", walk: 0.9, mino: 1, hold: "umbrella", wN: [16, -104], look: 0.8, smile: 0.6 }, t), o = YO.oyuki({ x: 700, y: 1600, k: 5.4, flip: -1, smile: 0.7, look: 0.6 }, t); return r.back + YO.footprints({ x: 60, y: 1900 }, { x: 400, y: 1600 }, 9, 1, 1.7, 1.2) + m.svg + o.svg + YO.puff(m.mouth.x + 30, m.mouth.y, 50, t, 1) + r.front; },
  (t) => { const r = YO.road(t), o = YO.oyuki({ x: 440, y: 4470, k: 24, fx: 0.3, smile: 0.6, look: 0.2, open: 1.05 }, t); return zoom(r.back, 1.9, 520, 1050) + o.svg + r.front; },
  (t) => { const r = YO.room(t, { lamp: { x: 760, y: 1330, s: 1.1 } }), o = YO.oyuki({ x: 400, y: 2560, k: 12.5, wN: [21, -101], wF: [24, -108], tilt: 20, lookY: 0.9, look: -0.2, open: 0.55, smile: 0.9, handN: "open", hrN: -14, baby: { flower: 1 }, sleeve: 12, lit: "lampR" }, t); return zoom(r.back + r.lamp + r.light, 1.5, 520, 900) + o.svg; },
  (t) => { const r = YO.road(t), a = YO.villager({ x: 200, y: 1600, k: 5.3, age: 1, seed: 1 }, t), b = YO.villager({ x: 900, y: 1620, k: 5.3, flip: -1, age: 0.8, seed: 2, colors: { kim: "#6a7a5a", obi: "#7a4a44" } }, t), o = YO.oyuki({ x: 540, y: 1640, k: 5.6, smile: 0.6, fx: 0.3 }, t); return r.back + a.svg + b.svg + o.svg + YO.puff(a.mouth.x + 30, a.mouth.y, 44, t, 1) + YO.puff(b.mouth.x - 60, b.mouth.y, 44, t + 1, 1) + r.front; },
  (t) => { const r = YO.room(t, {}), kd = YO.kids({ x: 850, y: 1160, k: 3 }, t), o = YO.oyuki({ x: 290, y: 1640, k: 5.8, pose: "kneel", hold: "sew", wN: [26, -54], wF: [15, -46], tilt: 14, lookY: 0.8, open: 0.6, hrN: 20, lit: "lampR" }, t), m = YO.minokichi({ x: 900, y: 1700, k: 5.8, flip: -1, age: 1, pose: "sit", talk: 0.6, look: 0.7, lit: "lampL" }, t); return r.back + kd.svg + r.lamp + o.svg + m.svg + r.light; },
  (t) => YO.needleClose(t, { ice: 0.75, lift: 0.7 }),
  (t) => { const r = YO.room(t, { blue: 1, frostLamp: 0.85, cold: 0.5, lamp: { x: 700, y: 1500, s: 2.3 } }), y = YO.figure({ kind: "yuki", x: 280, y: 1760, k: 6.8, tr: 0.55, hairLift: 0.5, look: 0.7, brow: 0.5, lit: "blueR" }, t); return r.back + y.svg + r.lamp + r.light; },
  (t) => YO.frostRace(t, { reach: 0.85, chest: 0.5 }),
  (t) => { const r = YO.room(t, {}), kd = YO.kids({ x: 540, y: 800, k: 8.2, cloud: 0.5 }, t); return zoom(r.back, 2.2, 540, 1500) + kd.svg + `<g opacity="0.5">${r.light}</g>`; },
  (t) => { const r = YO.room(t, { blue: 1, frostLamp: 1, cold: 0.8, mist: 1 }), y = YO.yuki({ x: 520, y: 1500, k: 6.4, melt: 0.62, hairLift: 0.9, lookY: 0.5, open: 0.7 }, t), kd = YO.kids({ x: 850, y: 1160, k: 3, cloud: 0.7 }, t), m = YO.minokichi({ x: 860, y: 1680, k: 5.6, flip: -1, age: 1, pose: "kneel", fear: 0.6, lookY: -0.8, look: 0.5, frost: 0.4, lit: "blueL" }, t); return r.back + kd.svg + r.lamp + m.svg + y.svg + YO.mist(540, 900, 200, t, 1, 3) + r.light; },
  (t) => { const r = YO.road(t, { night: 1 }), d = YO.daughter({ x: 560, y: 1660, k: 7.4, look: 0.6, fx: 0.4 }, t); return r.back + YO.footprints({ x: 1000, y: 1900 }, { x: 760, y: 1010 }, 12, 1, 1.5, 0.3) + d.svg + r.front; },
  (t) => YO.yourWindow(t, { frost: 0.75 }),
  (t) => { const y = YO.yuki({ x: 470, y: 1800, k: 9.6, hairLift: 0.55, look: 0.5, talk: 0.3 }, t); return bg("#22346c", "#6f8cd0") + YO.snow(t, { cnt: 80, r: 5 }) + y.svg + YO.breathStream(y.mouth, { x: y.mouth.x + 380, y: y.mouth.y + 190 }, t, { amt: 1, w: 50 }); },
  (t) => { const a = YO.minokichi({ x: 260, y: 1010, k: 5.4, mino: 1, snowOn: 1, smile: 0.4 }, t), b = YO.minokichi({ x: 780, y: 1010, k: 5.4, age: 1, smile: 0.3 }, t), mo = YO.sleeper({ x: 150, y: 1760, k: 5.2, kind: "old", frost: 1, hand: 1 }, t), mo2 = YO.sleeper({ x: 150, y: 1400, k: 5.2, kind: "old", frost: 0, hand: 1 }, t); return bg("#4a5f9c", "#8fa6d8") + a.svg + b.svg + mo2.svg + mo.svg; },
  (t) => { const g = (fn, st) => fn({ k: 3, ...st }, t).svg, P1 = { handN: "flat", handF: "flat", hrN: -78, hrF: -70, hfN: 1, hfF: 1 }; return bg("#3a4f8c", "#7f98d0") + g(YO.yuki, { x: 100, y: 900 }) + g(YO.yuki, { x: 330, y: 900, pose: "kneel", wN: [12, -90], handN: "point", hrN: -150 }) + g(YO.yuki, { x: 580, y: 900, pose: "over", ...P1 }) + g(YO.yuki, { x: 890, y: 900, pose: "crawl", ...P1, handN: "open", hrN: -40 }) + g(YO.figure, { kind: "yuki", x: 90, y: 1780, tr: 0.5, hairLift: 0.4 }) + g(YO.oyuki, { x: 290, y: 1780, pose: "kneel", joy: 1, wN: [10, -84], hrN: -140 }) + g(YO.oyuki, { x: 480, y: 1780, pose: "kneel", hold: "sew", wN: [26, -54], wF: [15, -46], tilt: 14, lookY: 0.8 }) + g(YO.minokichi, { x: 640, y: 1780, pose: "chop", swing: 0.1 }) + g(YO.minokichi, { x: 830, y: 1780, pose: "walk", walk: 1, mino: 1, hold: "umbrella", wN: [16, -104] }) + g(YO.daughter, { x: 1000, y: 1780 }); },
];
export function draw(t) {
  L.resetIds(); YO.resetIds();
  if (t >= 100) return svg(YO.frame0(t - 100));
  const i = Math.min(shots.length - 1, Math.floor(t)); return svg(shots[i](t), i >= 21 ? 0.3 : 0.8);
}
