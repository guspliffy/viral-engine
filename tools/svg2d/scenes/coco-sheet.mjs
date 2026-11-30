// Legend "El Coco" design sheet: one still per design (t = index + 0.5), no sound, no story.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/coco-sheet.mjs out/coco/sheet.mp4 --stills $(seq -s, 0.5 1 23.5) --dir out/coco/sheet
//   montage $(ls out/coco/sheet/sheet-*.png | sort -t- -k2 -n) -tile 6x4 -geometry 360x640+4+4 -background '#1c2440' -quality 88 coco-sheet.jpg
// One shot alone, in its own time (motion check, e.g. frame 0 at 12 fps over 0-2.5 s):
//   COCO_SHOT=0 node tools/svg2d/render.mjs tools/svg2d/scenes/coco-sheet.mjs out/coco/f0.mp4 --stills $(seq -s, 0 0.0833 2.5) --dir out/coco/f0
// 0 FRAME 0 roof, ear to the chimney, head turns, fingers drum · 1 close: ear at the chimney · 2 close: hand on the tiles
// 3 rooftops set · 4 window from outside, he hangs · 5 Abuela sings + strokes (candle) · 6 she blows out the candle
// 7 torch under the quilt (moon) · 8 torch POV · 9 dust falls · 10 shadow fingers on the shutter · 11 the cat on the sill
// 12 the cat bolts, he hangs in the window · 13 he stands in the corner · 14 he leans over the bed · 15 HELD MOMENT
// 16 her eyes shut on the pillow · 17 he walks away · 18 dawn twist wide: "Abuela" on the bed, the real one in the hall
// 19 TWIST close: the long fingers in her hair · 20 coconut close (shelf prop) · 21 Coco poses · 22 cast poses · 23 hands
import * as CO from "../lib/legend-coco.mjs";
import { ease, clamp } from "../lib/legend.mjs";
export const W = 1080, H = 1920, FPS = 30, SOLO = process.env.COCO_SHOT != null ? +process.env.COCO_SHOT : null, DUR = SOLO != null ? 4 : 24;
const svg = (b, vig = 0.7) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${CO.defs()}${b}${CO.finish(vig)}</svg>`;
const cam = (x, z = 2.4, y = 1.15, h0 = 1080) => ({ x, y, z, h0 });
const bg = (c) => `<rect width="${W}" height="${H}" fill="${c}"/>`;
// frame 0, acted: from 0.3 s the head turns to the camera, the eyes catch the light, the fingers drum, he blinks at 1.9 s
const frame0 = (u) => CO.roofHero(u, { turn: 0.25 + 0.75 * ease((u - 0.3) / 0.5), glint: 0.5 + 0.5 * ease((u - 0.5) / 0.4), blink: clamp(1 - Math.abs(u - 1.9) / 0.09), tap: 1, wallTap: Math.max(0, Math.sin(u * 5)) ** 2 });
const shots = [
  (u) => frame0(u),
  (u) => CO.view(frame0(u), { x: 330, y: 640, z: 2.1 }),
  (u) => CO.view(frame0(u), { x: 480, y: 1600, z: 2.3 }),
  (u) => { const r = CO.roofs(u, {}); return r.back + r.tiles + r.chimney + r.front + r.light; },
  (u) => CO.windowOutside(u, { hang: 1 }),
  (u) => { const r = CO.bedroom(cam(-0.6, 2.2), u, { state: "candle", lucia: { pose: "lie", turn: 0.75, eyes: 1, look: 0.6, brow: -0.4 } }), a = CO.abuela(r.spots.bedside, { dir: -1, turn: 0.3, talk: 0.5 + 0.5 * Math.sin(u * 7), lean: 12, A: { x: r.spots.hair.x + 95, y: r.spots.hair.y - 75, rot: -25, hand: { curl: 0.35 } } }, u); return r.back + r.bed + a.svg + r.tint + r.light; },
  (u) => { const r = CO.bedroom(cam(-0.8), u, { state: "candle", flame: 0.45, puff: 0.5, lucia: { pose: "lie", turn: 0.6, eyes: 1, look: -0.5 } }), p = r.at(-0.92, 0, 4.1), a = CO.abuela(p, { pose: "stand", dir: -1, turn: 0.1, lean: 26, blow: 1, A: { x: r.candle.x + 70, y: r.candle.y + 40, rot: -60, hand: { curl: 0.5 } } }, u); return r.back + r.bed + a.svg + r.tint + r.light; },
  (u) => { const r = CO.bedroom(cam(-0.3), u, { state: "moon", shutter: 0, lucia: { pose: "tent", torch: 1 } }); return r.back + r.bed + r.tint + r.light; },
  (u) => CO.torchTent(u, {}),
  (u) => CO.dustFall(u, { tap: 1, u: 0.55 }),
  (u) => CO.shadowFingers(u, { u: 0.75 }),
  (u) => { const r = CO.bedroom(cam(1.0, 3.0, 1.45), u, { state: "moon", shutter: 1, curtain: 0.2, cat: { x: 0.45, pose: "walk" }, lucia: { pose: "lie", eyes: 1 } }); return r.back + r.bed + r.tint + r.light; },
  (u) => { const r = CO.bedroom(cam(1.0, 3.0, 1.45), u, { state: "moon", shutter: 1, curtain: 0.2, creak: 1, hang: 1, cat: { x: 0.9, pose: "bolt" }, lucia: { pose: "lie", eyes: 1 } }); return r.back + r.bed + r.tint + r.light; },
  (u) => { const r = CO.bedroom(cam(0.72, 1.35, 1.2, 1100), u, { state: "moon", shutter: 1, curtain: 0.15, lucia: { pose: "lie", turn: 0.2, eyes: 1, brow: -1, grip: 1 } }), co = CO.coco(r.at(1.9, 0, 4.6), { dir: -1, turn: 0.85, talk: 0.6, glint: 1 }, u); return r.back + r.bed + r.tint + r.light + co.svg; },
  (u) => { const r = CO.bedroom(cam(-0.35, 2.6), u, { state: "moon", shutter: 1, curtain: 0.15, lucia: { pose: "lie", turn: 0, eyes: 0, squeeze: 0.9, tremble: 1, brow: -1, grip: 1 } }), co = CO.coco(r.spots.lean, { pose: "lean", dir: -1, turn: 0.1, headX: 4, headY: 34, tilt: 14, sniff: 1, reveal: 0.7, A: { ...r.bedP(76, -86), rot: 20, hand: { claw: 1, spread: 2, curl: 0.55 } }, B: { ...r.bedP(3, -124), front: 1, rot: 60, hand: { curl: 0.85, thumb: 0.1 } } }, u); return r.back + r.bed + r.tint + r.light + co.svg; },
  (u) => CO.heldMoment(u, {}),
  (u) => CO.luciaClose(u, { shadow: 0.5 }),
  (u) => { const r = CO.bedroom(cam(0.7, 1.5), u, { state: "moon", shutter: 1, curtain: 0.15, lucia: { pose: "lie", turn: 0, eyes: 0, squeeze: 0.5 } }), co = CO.coco(r.at(1.25, 0, 4.2), { pose: "walk", dir: 1, turn: 0, walk: u * 0.8, glint: 0.4 }, u); return r.back + r.bed + r.tint + r.light + co.svg; },
  (u) => { const r = CO.bedroom(cam(-0.9, 1.9), u, { state: "dawn", shutter: 1, curtain: 0.1, door: 1, hallFigure: { talk: 0.6 }, lucia: { pose: "lie", turn: 0.8, eyes: 1, look: -0.9, brow: -1, pale: 0.5 } }), a = CO.abuela(r.spots.bedside, { dir: -1, turn: 0.75, fake: 1, smile: 0.6, lean: 12, A: { x: r.spots.hair.x + 110, y: r.spots.hair.y - 90, rot: -25, hand: { curl: 0.3 } } }, u); return r.back + r.bed + a.svg + r.tint + r.light; },
  (u) => CO.twistClose(u, {}),
  (u) => CO.coconutClose(u, { turn: 0.85 }),
  (u) => { const g = (x, y, st) => CO.coco({ x, y, s: 320 }, st, u).svg, line = (y) => `<rect x="0" y="${y}" width="${W}" height="12" fill="#56689e"/>`; return bg("#8fa6dc") + line(900) + line(1800) + `<rect x="700" y="1000" width="380" height="40" fill="#56689e"/>` + g(170, 900, { turn: 0.8 }) + g(480, 900, { pose: "walk", walk: 0.2 }) + g(800, 900, { pose: "lean", sniff: 1, reveal: 0.6 }) + g(330, 1800, { pose: "crouch", turn: 1, ear: 1, A: { x: 520, y: 1790, rot: 0, hand: { claw: 1, spread: 2.2, curl: 0.55 } } }) + g(880, 1040, { pose: "hang", turn: 0.9 }); },
  (u) => { const g = (f, x, y, s, st) => f({ x, y, s }, st, u).svg; return bg("#b9c6e6") + `<rect x="0" y="860" width="${W}" height="10" fill="#7f93c6"/>` + g(CO.abuela, 200, 860, 620, { pose: "sit", turn: 0.3, talk: 0.8 }) + g(CO.abuela, 560, 860, 620, { pose: "stand", turn: 1, smile: 0.7 }) + g(CO.abuela, 900, 860, 620, { pose: "stand", turn: 0.9, fake: 1, dir: -1 }) + g(CO.lucia, 220, 1500, 900, { turn: 0.85, eyes: 1, brow: -1 }) + g(CO.lucia, 620, 1500, 900, { turn: 0, squeeze: 1, eyes: 0, tremble: 1, grip: 1 }) + g(CO.lucia, 960, 1500, 900, { turn: 1, pale: 1, eyes: 1, dir: -1 }) + g(CO.cat, 200, 1860, 560, {}) + g(CO.cat, 520, 1860, 560, { pose: "sit" }) + g(CO.cat, 860, 1860, 560, { pose: "bolt" }); },
  (u) => { const a = (root, wrist, s, hand, o = {}) => CO.arm({ root, wrist, s, hand, t: u, ...o }), ck = { cuff: "rag", w0: 150, w1: 110, bare: 0.3 }, lu = { sleeve: "#f4efe6", cuff: "lace", ink: "#3a2030" }, ab = { sleeve: "#23202e", cuff: "band", ink: "#0e0c16" };
    return bg("#9db0e0") + a({ edge: "bottom", at: 0.2 }, { x: 200, y: 560 }, 1.5, { who: "coco", len: 1.8, thick: 1.85, spread: 1.4 }, ck) + a({ edge: "bottom", at: 0.5 }, { x: 540, y: 560 }, 1.5, { who: "coco", len: 1.8, thick: 1.85, claw: 1, spread: 2.3, curl: 0.6, lift: [0, 1, 0, 0] }, ck) + a({ edge: "bottom", at: 0.8 }, { x: 880, y: 560 }, 1.5, { who: "coco", len: 1.8, thick: 1.85, curl: 0.85, tcurl: 0.7 }, ck)
      + a({ edge: "left", at: 0.56 }, { x: 250, y: 1080 }, 1.5, { who: "lucia" }, lu) + a({ edge: "left", at: 0.72 }, { x: 250, y: 1380 }, 1.5, { who: "lucia", curl: 0.85, tcurl: 0.7 }, lu)
      + a({ edge: "right", at: 0.5 }, { x: 850, y: 960 }, 1.5, { who: "abuela" }, ab) + a({ edge: "right", at: 0.66 }, { x: 850, y: 1270 }, 1.5, { who: "abuela", len: 1.2, thick: 0.94, nail: 0.2 }, ab) + a({ edge: "right", at: 0.84 }, { x: 850, y: 1610 }, 1.6, { who: "abuela", len: 2, thick: 0.8, nail: 0.65, spread: 1.5, skin: "#c2ae a6".replace(" ", ""), shade: "#877a8a" }, ab); },
];
export function draw(t) { CO.resetIds(); const i = SOLO ?? Math.min(shots.length - 1, Math.floor(t)); return svg(shots[i](SOLO != null ? t : 1.3), i >= 21 ? 0 : 0.7); }
