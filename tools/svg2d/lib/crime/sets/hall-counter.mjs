// Crime set bank: HALL COUNTER (Codex plate hall-counter). Camera 1.4 m square to a long honey-wood counter with a sage panelled front across the frame, a white globe pendant hanging in front of a tall arched
// window, a green-shade brass lamp and a tray on the counter, a file cabinet and a back shelf, open stone floor in front. For the "give" / "take" envelope keys: two people stand in front of the counter
// facing each other across the middle. A clerk may also stand BEHIND the counter (see S.counter).
//   import { hallCounterSet, camXform, lightAt, figureFilter, A, defs } from ".../crime/sets/hall-counter.mjs";
//   const S = hallCounterSet({ t, cam: { z: 1.05, x: 20, y: 0 } });
//   svg = S.back + S.mid + <g transform={S.xf.ground}> the two actors (A.spots) </g> + S.front + S.light
//   A clerk BEHIND the counter:  S.back + S.mid + <g xf> clerk at A.spots.clerk </g> + S.counter + <g xf> customer at A.spots.customer </g> + S.front + S.light   (S.counter = the counter, lamp and tray drawn again)
// Arguments  t seconds | cam { z, x, y } zoom about the frame centre, pan in px of the actor plane
// Returns    back   defs + wall (0.9: window, walls, back shelf, cabinet) + pendant (0.95: swings very slightly, glow pulses) + light shaft + dust
//            mid    floor + counter + lamp + tray (1.0 = the ACTOR PLANE)     counter   the counter alone (1.0)     front   a few drifting motes (1.06)
//            light  screen-blend light: pendant halo, lamp glow, window spill, vignette     xf { ground }     shadow(x, y, rx, ry, op)     defs     A
// Camera     depths 0.9 / 0.95 / 1.0 / 1.06. Keep x <= 540 (z - 1). 35 frame px of filled colour behind every cut; hole test passes for z 1.04 pan 20 and z 1.15 pan 80 / 40.
// Anchors    frame px, camera 0 (plate px x 1.148).  A.floor { horizonY, scaleAt(y) } adult head px at floor row y (camera 1.4 m)
//            A.counter { top: { front: [[x, y], [x, y]] (the near lip line, 1.0 m), back (far edge) }, baseY (floor line under the front), height m 1.0, x0 x1 }
//            A.spots { giver: { x, y, head, flip 1 }, taker: { x, y, head, flip -1 } }  two standing spots IN FRONT of the counter facing each other: the giver's "give" envelope free end (2.96 H right)
//            meets the taker's "take" grip (1.735 H left of the taker) when taker.x = giver.x + 4.7 H, which is how the spots are set;  A.spots.clerk / A.spots.customer: a clerk BEHIND the counter (feet
//            hidden, head px smaller) and a customer in front, square to the camera.   A.lamp { x, y } A.pendant { x, y, r }
// Light      lightAt(x, y, t) -> { warm, cool };  figureFilter(x, y, t) -> CSS filter string for an actor group
// Layers     WebP with alpha in assets/crime-sets/hall-counter/ (in git), built by sets/prep-crime-sets.sh hall-counter. The page must be allowed file:// images.
// Living     pendant glow pulse + tiny sway, lamp glow, window light shaft with dust motes.
import { camXform, camMatrix, loadSet, makeLight, glow, shaft, motes, breathe, slow, shadow as shadowFn, defs, f1, W, H, PX, PY } from "./common.mjs";
export { camXform, camMatrix, defs };
const SET = loadSet("hall-counter"), { g, LY } = SET, P = (x, y) => [f1(x * PX), f1(y * PY)];
const HZ = 565 * PY, head = (y) => f1(0.2365 * (y - HZ) / 1.4);
const HEAD1 = 0.1689 * (1300 - 565) * PY;                                           // adult head px at floor row plate y 1300
const gx = 330 * PX, gy = 1300 * PY, hg = head(gy);
export const A = {
  floor: { horizonY: f1(HZ), scaleAt: (y) => 0.2365 * (y - HZ) / 1.4 },
  counter: { top: { front: [P(0, 728), P(941, 728)], back: [P(0, 722), P(941, 722)] }, baseY: f1(1111 * PY), height: 1.0, x0: 0, x1: W },
  spots: { giver: { x: f1(gx), y: f1(gy), head: hg, flip: 1 }, taker: { x: f1(gx + 4.7 * hg), y: f1(gy), head: hg, flip: -1 }, clerk: { x: f1(540), y: f1(1075 * PY), head: head(1075 * PY) }, customer: { x: f1(540), y: f1(1300 * PY), head: hg } },
  lamp: { x: f1(113 * PX), y: f1(545 * PY) }, pendant: { x: f1(478 * PX), y: f1(268 * PY), r: f1(62 * PX) },
};
const L = makeLight([{ x: 540, y: 300, rx: 700, ry: 500, k: 0.7, kind: "cool", pulse: (t) => breathe(t, 0.1, 0, 0.05) }, { x: A.pendant.x, y: A.pendant.y + 250, rx: 420, ry: 560, k: 0.7, kind: "warm", pulse: (t) => breathe(t, 0.4, 0.5, 0.04) }, { x: 130, y: 700, rx: 260, ry: 360, k: 0.5, kind: "warm" }]);
export const lightAt = L.lightAt, figureFilter = L.figureFilter;
export function hallCounterSet({ t = 0, cam = {} } = {}) {
  const sway = 0.25 * slow(t, 0.13), pv = A.pendant, pl = breathe(t, 0.4, 0.5, 0.05);
  const back = defs + g(cam, "wall") + `<g transform="${camXform(cam, 0.9)}">${shaft(t, 0, [330 * PX, 700 * PX, 700 * PY], [120, 640, 1800], 0.14)}${motes(t, 16, 70, [200, 700, 900, 1800], "#fff0c8", 0.26)}</g>` +
    `<g transform="${camXform(cam, 0.95)}"><g transform="rotate(${(sway).toFixed(3)} ${pv.x} 0)">${LY.pendant ? SET.img("pendant") : ""}${glow(pv.x, pv.y, 150, 150, 0.6 * pl, "cs-white")}</g></g>`;
  const mid = g(cam, "floor") + g(cam, "counter"), counter = g(cam, "counter");
  const front = `<g transform="${camXform(cam, 1.06)}">${motes(t, 8, 130, [0, 400, W, H - 200], "#ffe6b4", 0.16, 2.6)}</g>`;
  const light = `<g transform="${camXform(cam, 1)}">${glow(pv.x, pv.y + 220, 380, 520, 0.12 * pl)}${glow(A.lamp.x, A.lamp.y + 50, 150, 150, 0.35 * breathe(t, 0.3, 2, 0.04))}${glow(540, 250, 520, 520, 0.08 * breathe(t, 0.1, 0, 0.06), "cs-cool")}</g><rect width="${W}" height="${H}" fill="url(#cs-vig)"/>`;
  return { back, mid, counter, front, light, xf: { ground: camXform(cam, 1) }, shadow: shadowFn, defs, A };
}
