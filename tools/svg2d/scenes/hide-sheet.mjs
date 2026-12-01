// Legend "The Hidebehind" design sheet: one still per design / shot (t = index + 0.5), no sound, no story.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/hide-sheet.mjs out/legend-hide/sheet.mp4 --stills $(seq -s, 0.5 1 23.5) --dir out/legend-hide/sheet
//   montage $(ls out/legend-hide/sheet/sheet-*.png | sort -t- -k2 -n) -tile 6x4 -geometry 360x640+4+4 -background '#1f2756' -quality 88 design-sheet-v1.jpg
//   F1 motion proof: --stills 100,100.4,100.8,101.5,102.2 (t >= 100 draws frame0 at t - 100). One shot in its own time: HIDE_SHOT=13 ... --stills 0,0.5,1
// 0 F1 frame 0 (lamp on) · 1 F1 after the click (moon) · 2 close: the eye and the fingers · 3 his back climbing, the hand on the banister
// 4 side, step 4: it leans out behind the spindles · 5 he spins: stairs empty, coats swinging · 6 fingers on the step he just left
// 7 the landing window, a shape in the glass · 8 earlier: Grandpa by the fire · 9 Grandpa sets the jug on the bottom step · 10 the wet ring
// 11 calm climb, the lamp line under Grandpa's door · 12 ECU neck, the hair lifts · 13 THE SHADOW WITH TWO HEADS · 14 he runs for the jug
// 15 he rips the cork out · 16 it hisses and lets go · 17 "Safe": down the hall, hugging the jug · 18 the mirror: the hall is empty
// 19 THE MIRROR: the eye · 20 the Hidebehind: peeks · 21 its hands · 22 Eli poses · 23 Grandpa, the jug
import * as HB from "../lib/legend-hide.mjs";
export const W = 1080, H = 1920, FPS = 30, SOLO = process.env.HIDE_SHOT != null ? +process.env.HIDE_SHOT : null, DUR = SOLO != null ? 4 : 24;
const svg = (b, vig = 0.7) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${HB.defs()}${b}${HB.vignette(vig)}</svg>`;
const bg = (a, b) => `<defs><linearGradient id="bgx" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#bgx)"/>`;
const post = (x, y0, y1, w = 90) => `<rect x="${x - w / 2}" y="${y0}" width="${w}" height="${y1 - y0}" fill="#7a5236" stroke="${HB.INK}" stroke-width="2.5"/><rect x="${x - w / 2 + 10}" y="${y0}" width="12" height="${y1 - y0}" fill="#a2744a" opacity="0.8"/><rect x="${x + w / 2 - 30}" y="${y0}" width="30" height="${y1 - y0}" fill="#573823" opacity="0.5"/>`;
const shots = [
  () => HB.frame0(0),
  () => HB.frame0(1.9),
  () => HB.view(HB.frame0(0.9), { x: 760, y: 880, z: 2.1 }),
  (t) => { const s = HB.stairUp(t, { cam: "low" }), p = s.stepAt(4, 0.62), e = HB.eli({ ...p, view: "back", step: 1.1, gait: "climb" }, t), r = s.railAt(0.62), r2 = s.railAt(0.9), ang = Math.atan2(r2.y - r.y, r2.x - r.x) * 180 / Math.PI + 90, kk = r.s / 100 * 1.2, c = Math.cos(ang * Math.PI / 180), sn = Math.sin(ang * Math.PI / 180),
      arm = HB.hbArm({ root: { x: r.x - 280, y: r.y + 360 }, wrist: { x: r.x - c * 0.03 * r.s, y: r.y - sn * 0.03 * r.s + 6 }, k: kk, hand: 0, bendArm: -0.2, shadow: 0, fade: { x0: r.x - 290, x1: r.x - 130 } }, t);
    return s.back + s.steps + arm.svg + s.rail + HB.hbFingers({ x: r.x - c * 0.042 * r.s, y: r.y - sn * 0.042 * r.s, rot: ang, k: kk, ext: [0.9, 0.75, 1], droop: 0.7 }, t) + e.svg + s.light(); },
  (t) => { const s = HB.stairSide(t, { m: 600, ox: -150, oy: 1900 }), p = s.step(4), e = HB.eli({ x: p.x, y: p.y, k: 6, view: "side", fear: 1, hunch: 1, nape: 1, hairLift: 0.5, wN: [-3, -74], wF: [6, -74], handN: "grip", handF: "grip" }, t), fx = p.x - 262, face = HB.hbFace({ x: fx, y: e.head.y - 60, k: 8.6, side: 1, peek: 0.8, look: [1, 0.5], fade: { x0: fx + 38, x1: fx + 66 } }, t), xr = p.x - 150, ry = s.railAt(xr) - 0.035 * 600,
      arm = HB.hbArm({ root: { x: p.x - 440, y: ry + 150 }, wrist: { x: xr - 10, y: ry + 20 }, k: 8.6, hand: 0, bendArm: 0.25, shadow: 0, fade: { x0: p.x - 420, x1: p.x - 250 } }, t);
    return s.back + face.svg + arm.svg + s.stairs + e.svg + s.rail + HB.hbFingers({ x: xr, y: ry, rot: 54, k: 8.6, ext: [1, 0.8, 0.95] }, t) + s.light() + face.glow; },
  (t) => { const sd = HB.stairDown(t, { light: 0, coats: 7 }), p = sd.stepAt(5, 0.48), e = HB.eli({ ...p, view: "back", arms: "freeze", fear: 1, hunch: 0.8, shadow: 0 }, t); return sd.back + sd.lamp(0) + sd.stepArr.slice(0, 5).join("") + e.svg + sd.stepArr.slice(5).join("") + sd.rail + sd.light(0); },
  (t) => { const s = HB.stepClose(t, { fingers: 1, light: 0 }); return s.back + s.mid + s.front + s.light(0); },
  (t) => { const s = HB.landingWindow(t, { shape: 0.9, look: [0.6, 0.5] }), e = HB.eli({ x: 790, y: 1580 + 124.5 * 14, k: 14, view: "back", shadow: 0, fear: 0.6, nape: 0.5 }, t); return s.back + e.svg + s.light(); },
  (t) => { const r = HB.livingRoom(t), c = { x: 900, y: r.floorY + 150 }, ch = HB.armchair(c.x, c.y, 6, -1), g = HB.grandpa({ ...c, k: 6, flip: -1, pose: "sit", talk: 0.6, wF: [27, -90], handF: "point" }, t), e = HB.eli({ x: 450, y: r.floorY + 230, k: 6, view: "side", smile: 0.6, look: 0.4 }, t);
    return r.back + ch.back + g.svg + ch.front + HB.jug({ x: 630, y: r.floorY + 215, k: 6.2 }).svg + e.svg + r.light(); },
  (t) => { const s = HB.stairSide(t, { m: 600, ox: 590, oy: 1700, light: 1 }), a = s.step(1), j = HB.jug({ x: a.x + 6, y: a.y - 6, k: 6 }), gx = 330, g = HB.grandpa({ x: gx, y: 1716, k: 6, pose: "bend", wN: [(j.neck.x + 26 - gx) / 6, (j.neck.y - 1716) / 6 - 3], handN: "grip", talk: 0.5 }, t);
    return s.back + s.stairs + s.rail + j.svg + g.svg + s.light(1); },
  (t) => { const s = HB.stepClose(t, { ring: 1, light: 0 }); return s.back + s.front + s.light(0); },
  (t) => { const s = HB.stairUp(t, { cam: "high" }), p = s.stepAt(11, 0.7), e = HB.eli({ ...p, view: "back", step: 0.9, gait: "climb", shadow: 0 }, t); return s.back + s.steps + s.rail + e.svg + s.light(); },
  (t) => HB.neckClose(t, {}),
  (t) => HB.shadowWall(t, { second: 1 }),
  (t) => { const r = HB.grandpaRoom(t), jp = r.spots.jug, e = HB.eli({ x: jp.x + 250, y: jp.y + 50, k: 6.6, view: "side", flip: -1, step: 0.9, gait: "run", wN: [21, -50], fear: 0.8 }, t); return r.back + r.bed + HB.jug(jp).svg + e.svg + r.light(); },
  (t) => { const r = HB.grandpaRoom(t), e = HB.eli({ x: 600, y: 1800, k: 9.4, view: "side", flip: -1, hold: "uncork", cork: 1, fear: 0.7 }, t); return r.back + r.bed + e.svg + r.light() + HB.wisps(600 - 9.4 * 13.4, 1800 - 9.4 * 92, 200, t, 1); },
  (t) => HB.snapBack(t, { retreat: 0.2 }),
  (t) => { const h = HB.hall(t, { m: 560, cx: -0.1 }), e = HB.eli({ x: 640, y: h.floorY + 150, k: 6.2, view: "side", step: 1.0, gait: "walk", hold: "jug", smile: 0.5, open: 0.8 }, t); return h.back + e.svg + h.light(); },
  (t) => HB.mirrorShot(t, { peek: 0 }),
  (t) => HB.mirrorShot(t, { peek: 1, blink: 0 }),
  (t) => { const f = (x, y, k, st) => { const c = HB.hbFace({ x: x + 45 * k / 9, y, k, side: 1, ...st }, t); return c.svg + post(x, y - 42 * k, y + 60 * k, 90 * k / 9) + c.glow; };
    return bg("#27336a", "#5f76b8") + f(170, 470, 9, { peek: 0.35 }) + f(520, 470, 9, { peek: 0.7, look: [-1, 0.4] }) + f(860, 470, 9, { peek: 1, blink: 0.6, hiss: 1 }) + f(300, 1400, 19, { peek: 1, look: [0.6, -0.2] }); },
  (t) => { const a = (y, curl, bendArm) => HB.hbArm({ root: { x: 40, y: y + 170 }, wrist: { x: 560, y }, k: 12, curl, bend: 1, bendArm }, t).svg, h = HB.hbHold({ root: { x: 60, y: 1540 }, at: { x: 880, y: 1380 }, w: 110, k: 12, ext: [0.72, 0.6, 0.7] }, t);
    return bg("#27336a", "#5f76b8") + a(230, 0, -0.2) + a(540, 0.5, 0.22) + a(880, 1, 0.3) + h.back + post(50, -10, 1930, 150) + post(880, 1130, 1900, 110) + h.front + `<rect x="330" y="1700" width="420" height="60" fill="#7a5236" stroke="${HB.INK}" stroke-width="2.5"/>` + HB.hbFingers({ x: 540, y: 1700, rot: 90, k: 12, ext: [1, 0.85, 0.7] }, t); },
  (t) => { const g = (st) => HB.eli({ k: 3.7, ...st }, t).svg, r1 = 900, r2 = 1800;
    return bg("#3a4f8c", "#8fa6d8") + `<rect y="${r1}" width="${W}" height="10" fill="#566a9e"/><rect y="${r2}" width="${W}" height="10" fill="#566a9e"/>` + g({ x: 130, y: r1 }) + g({ x: 400, y: r1, reachTo: { x: 300, y: r1 - 560 }, fx: -0.6, tip: 0.7 }) + g({ x: 670, y: r1, view: "back" }) + g({ x: 940, y: r1, view: "back", arms: "freeze", hunch: 1, nape: 1, hairLift: 0.8 }) +
      g({ x: 90, y: r2, view: "side" }) + g({ x: 270, y: r2 - 30, view: "side", gait: "climb", step: 1.0 }) + g({ x: 450, y: r2 - 30, view: "side", gait: "climb", step: 2.6 }) + g({ x: 640, y: r2, view: "side", gait: "run", step: 0.9, fear: 1 }) + g({ x: 820, y: r2, view: "side", gait: "walk", step: 1, hold: "jug" }) + g({ x: 990, y: r2, hold: "jug", fear: 0.6 }); },
  (t) => { const ch = HB.armchair(760, 880, 4.2, -1), j = HB.jug({ x: 820, y: 1800, k: 13 }), gx = 240, gb = HB.grandpa({ x: gx, y: 1800, k: 4.2, pose: "bend", handN: "grip" }, t);
    return bg("#3a4f8c", "#8fa6d8") + `<rect y="880" width="${W}" height="10" fill="#566a9e"/><rect y="1800" width="${W}" height="10" fill="#566a9e"/>` + HB.grandpa({ x: 240, y: 880, k: 4.2, talk: 0.5 }, t).svg + ch.back + HB.grandpa({ x: 760, y: 880, k: 4.2, flip: -1, pose: "sit" }, t).svg + ch.front + gb.svg + HB.jug({ x: gb.handN.x + 20, y: gb.handN.y + 150, k: 4.2 }).svg + j.svg + HB.cork(960, 1560, 13, 20); },
];
export function draw(t) { HB.resetIds(); if (t >= 100) return svg(HB.frame0(t - 100)); const i = SOLO ?? Math.min(shots.length - 1, Math.floor(t)); return svg(shots[i](SOLO != null ? t : 1.3), i >= 20 ? 0.25 : 0.7); }
