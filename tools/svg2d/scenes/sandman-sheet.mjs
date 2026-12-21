// Legend "The Sandman" design sheet: one still per design (t = index + 0.5), no sound, no story.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/sandman-sheet.mjs out/sandman/sheet.mp4 --stills $(seq -s, 0.5 1 23.5) --dir out/sandman/sheet
//   montage $(ls out/sandman/sheet/sheet-*.png | sort -t- -k2 -n) -tile 6x4 -geometry 360x640+4+4 -background '#111' -quality 88 sandman-sheet.jpg
// 0 frame 0 pillowClose · 1 stairs silhouette · 2 boot · 3 throw · 4 doorway POV, sack bulges · 5 sandFlow · 6 eyesClose + thumb
// 7 whisperFace · 8-10 tale a/b/c · 11 Oma's room, kid + Oma · 12 morning dents · 13 morning pillow · 14 grownUp rub · 15 grownUp show
// 16 flatDoor · 17 clock · 18 sackDrop · 19 kneel by the bed (lamp out) · 20 cottage outside · 21 moonNest close · 22 eyes: sand pours
// 23 poses row
import * as L from "../lib/legend.mjs";
import * as SM from "../lib/legend-sandman.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 24;
const svg = (b, vig = 0.8) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${SM.defs()}${b}${SM.vignette(vig)}</svg>`;
const R = SM.ROOM;
const shots = [
  (t) => SM.pillowClose(t, { flow: 1, lash: 0.5 }),
  (t) => { const st = SM.stairs(t, { shadow: 1 }), sm = SM.sandman(null, { p: st.top, dir: -1, silhouette: 1, rim: 1, rimSide: 1, eye: 1, spill: 0.6 }, t); return st.back + st.light + sm.svg + sm.light; },
  (t) => { const b = SM.boot(t, { press: 1, spill: 1 }); return b.svg + b.light; },
  (t) => { const c = { x: 0.3, y: 1.25, z: 1.2 }, r = SM.cottage(c, t, { lamp: 0, dark: 0.6, tuck: 1 }), kd = L.kid(c, { ...R.kid, fx: 0.7, hop: -34, blink: 1 }, t), sm = SM.sandman(c, { X: 0.55, Z: 4.25, dir: -1, pose: "throw", throwU: 0.45, eye: 1 }, t); return r.back + r.mid + kd.svg + r.front + sm.svg + r.light + sm.light; },
  (t) => { const c = { x: 0.9, y: 1.1, z: 1.9 }, r = SM.cottage(c, t, { lamp: 0, dark: 0.75, door: 0.9, hall: 0.7 }), sm = SM.sandman(c, { ...R.hall, dir: -1, silhouette: 0.94, rim: 0.9, rimSide: 1, eye: 1, bulge: 1 }, t); return r.back + r.mid + r.front + r.light + r.inDoor(sm.svg + sm.light, 0.8); },
  (t) => { const c = { x: 0.7, y: 0.55, z: 2.4, h0: 900 }, r = SM.cottage(c, t, { lamp: 0, dark: 0.8, gap: 1 }), sf = SM.sandFlow(c, t, { from: { X: R.door.X, Z: R.back }, to: { X: -0.3, Z: 3.6 }, reach: 0.85 }); return r.back + r.mid + r.front + r.light + sf.light; },
  (t) => { const e = SM.eyesClose(t, { squeeze: 0.9, sand: 0.7, tear: 0.5 }), th = SM.thumb({ x: e.lidR.x - 40, y: e.lidR.y + 40, rot: 58, press: 0.7 }); return e.svg + th.svg + e.light; },
  (t) => SM.whisperFace(t, { talk: 0.6 }),
  (t) => SM.tale(t, { scene: "a", u: 0.72 }),
  (t) => SM.tale(t, { scene: "b", u: 0.5 }),
  (t) => SM.tale(t, { scene: "c", u: 1 }),
  (t) => { const c = { x: -0.5, y: 1.15, z: 1.3 }, r = SM.cottage(c, t, { lamp: 1 }), kd = L.kid(c, { ...R.kid, fx: 0.7, grin: 1 }, t), om = L.keeper(c, { ...R.oma, X: -0.1, Z: 4.0, fx: -0.7, stern: 1 }, t); return r.back + r.mid + kd.svg + r.front + om.svg + r.light; },
  (t) => SM.morning(t, { view: "dents" }),
  (t) => SM.morning(t, { view: "pillow" }),
  (t) => SM.grownUp(t, { rub: 1 }),
  (t) => SM.grownUp(t, { rub: 1, show: 1 }),
  (t) => { const d = SM.flatDoor(t, { gap: 1, grain: 0.8 }); return d.svg + d.light; },
  () => `<rect width="${W}" height="${H}" fill="${SM.C.plaster}"/>` + SM.clock({ x: 540, y: 1000, s: 1500 }, { swing: 0.2, strike: 1 }),
  (t) => { const d = SM.sackDrop(t, { u: 1, puff: 0.35, bulge: 1 }); return d.svg + d.light; },
  (t) => { const c = { x: -0.6, y: 1.0, z: 1.6 }, r = SM.cottage(c, t, { lamp: 0, dark: 0.7, tuck: 1 }), kd = L.kid(c, { ...R.kid, fx: 0.7, hop: -34, blink: 1 }, t), sm = SM.sandman(c, { ...R.kneel, dir: -1, pose: "kneel", eye: 1, spill: 0.5 }, t); return r.back + r.mid + kd.svg + r.front + sm.svg + r.light + sm.light; },
  (t) => SM.cottageOutside(t, {}),
  (t) => { const m = SM.moonNest({ x: 540, y: 1050, s: 2.2, t }); return `<rect width="${W}" height="${H}" fill="${SM.C.night1}"/>` + m.light + m.svg; },
  (t) => { const e = SM.eyesClose(t, { squeeze: 1, pour: 1, sand: 1 }); return e.svg + e.light; },
  (t) => { const a = { x: 0, y: 0, z: 0, h0: 1000 }, b = { ...a, h0: 1840 }, g = (c, X, st) => { const r = SM.sandman(c, { X, Z: 3.4, ...st }, t); return r.svg + r.light; }; return `<rect width="${W}" height="${H}" fill="#3a4666"/>` + g(a, -0.8, { eye: 1 }) + g(a, 0.05, { pose: "step", walk: 0.2, spill: 1 }) + g(a, 0.75, { pose: "throw", throwU: 0.3 }) + g(b, -0.8, { pose: "kneel" }) + g(b, 0.0, { pose: "lean", talk: 1 }) + g(b, 0.85, { bulge: 1, dir: -1 }); },
];
export function draw(t) { L.resetIds(); SM.resetIds(); const i = Math.min(shots.length - 1, Math.floor(t)); return svg(shots[i](t), i === 17 || i === 23 ? 0 : 0.8); }
