// What time is it?: THE BLACK CAR. Long, black, old, rounded; own design: chrome strip, two round lights, yellowed white curtains. No brand, badge or plate. Creative director, 24 Dec 2026.
// ============================== USAGE ==============================
//   import { car, inCar, carSide, carSnowed, snowSlit } from "./legend-bv-car.mjs";      BV.resetIds(); BV.mood(..) first. Screen px. Snow in the air comes from the scene.
//   car(o) -> { inside, glass, body, at: { edge (y of the glass edge), sill, win, handle: [x, y] } }        the big close side of the car (HOOK, GAP, ARM, SQUEEZE, SLEEVE; the frame cuts it)
//     win {x0, y0, x1, y1} the opening = inner edge of the chrome;  open 0..1 (0 shut, 1 the glass is gone);  t;  snow 0..1;  curtains 0..1 (sway);  dials 0..1 (green-yellow light from below);
//     roof [[x, y], ...] the upper line of the roof from the left to where the windscreen pillar begins (BP.VIEWS.HOOK.roof; default: level, 0.27 window heights over the window; null = the roof is off the picture);
//     right = x where the car ends at the right (default from the window)
//     DRAW ORDER: car.inside, DR.face().. / arm().back / hand().back, car.glass, car.body, arm().front / hand().front, falling snow.
//   inCar(o) -> { glass, body, at: { edge } }        from INSIDE (INCAR): win, glassY | open, t, curtains, dials. Order: school set, glass, body (black frame + curtains), his fingers `front`.
//   carSide({ x (middle), y (ground), w = 460..1500, flip = 1 (1 = its nose points to the right, -1 left), t, lights 0..1, curtains 0..1, snow 0..1, roll (px it has rolled: turns the wheels), open 0..1 (his window), beam = true }) -> { svg, at: { win: {x0, y0, x1, y1}, lamp: [x, y], h } }
//   carSnowed({ x, y, w, gap: { x, y, w }, t }) -> svg        a long hill of snow with the car in it, only the slit free (YARDDAY)
//   snowSlit({ x0, x1, y0, y1, t }) -> { back, front }        the slit close (MITTEN): back = black + chrome, then his fingers' back, front = the heavy cushion of snow over it + the snowed door under it, then the fingers' front
import * as BV from "./legend-bv-look.mjs";
const box = (x0, y0, x1, y1, c) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${c}"/>`;
export function car({ win = { x0: 135, y0: 690, x1: 625, y1: 1235 }, open = 0.16 } = {}) { const M = BV.M, e = win.y0 + (win.y1 - win.y0) * open; return { inside: box(win.x0, win.y0, win.x1, win.y1, M.hole), glass: box(win.x0, e, win.x1, win.y1, M.glass), body: `<path fill-rule="evenodd" fill="${M.car}" d="M-300 ${win.y0 - 145}H${win.x1 + 65}V2000H-300ZM${win.x0} ${win.y0}V${win.y1}H${win.x1}V${win.y0}Z"/>`, at: { edge: e, sill: win.y1, win, handle: [win.x1 - 60, win.y1 + 90] } }; }
export function inCar({ win = { x0: 90, y0: 380, x1: 990, y1: 1430 }, glassY = null, open = 0.6 } = {}) { const e = glassY ?? win.y0 + (win.y1 - win.y0) * open; return { glass: "", body: `<path fill-rule="evenodd" fill="${BV.M.hole}" d="M-99 -99H1200V2100H-99ZM${win.x0} ${win.y0}V${win.y1}H${win.x1}V${win.y0}Z"/>`, at: { edge: e } }; }
export function carSide({ x = 540, y = 1500, w = 1100 } = {}) { const h = w * 0.3125; return { svg: box(x - w / 2, y - h, x + w / 2, y, BV.M.car), at: { win: { x0: x, y0: y - h * 0.9, x1: x + w * 0.12, y1: y - h * 0.6 }, lamp: [x + w / 2, y - h * 0.5], h } }; }
export function carSnowed({ x = 520, y = 1420, w = 980 } = {}) { return box(x - w / 2, y - w * 0.32, x + w / 2, y, BV.M.snow); }
export function snowSlit({ x0 = 120, x1 = 900, y0 = 760, y1 = 930 } = {}) { return { back: box(x0, y0, x1, y1, BV.M.hole), front: "" }; }
