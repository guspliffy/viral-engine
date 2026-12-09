// Crime set bank: HALL AISLE (Codex plate hall-aisle). Low camera 1.0 m: tall grey-green metal shelving fills the right 35 % and runs out of frame, its lowest board at knee height close to the camera holds
// thin folders and a stack of papers, file boxes with cream labels above and below; at the back left a small wooden side table with a green-shade brass lamp and a file box, sage wainscot, tall arched
// window. The floor in the left and middle lower half is empty for a KNEELING person (Teller / Talker "kneel" keys, facing right toward the shelf).
//   import { hallAisleSet, camXform, lightAt, figureFilter, A, defs } from ".../crime/sets/hall-aisle.mjs";
//   const S = hallAisleSet({ t, cam: { z: 1.05, x: 20, y: 0 } });
//   svg = S.back + S.mid + <g transform={S.xf.ground}> actors </g> + S.front + S.light     (S.front = the near front upright of the shelving; an arm that reaches INTO the shelf goes in a
//   second group after S.front)
// Arguments  t seconds | cam { z, x, y } zoom about the frame centre, pan in px of the actor plane
// Returns    back   defs + wall (0.9: window, wainscot, side table with lamp) + window shaft + dust + lamp glow (pulses)
//            mid    floor + shelving with boards, folders and boxes (1.0 = the ACTOR PLANE)     front   the near upright (1.08) + a few motes
//            light  screen-blend light: window spill, lamp glow, vignette     xf { ground }     shadow(x, y, rx, ry, op)     defs     A
// Camera     depths 0.9 / 1.0 / 1.08. Keep x <= 540 (z - 1). 35 frame px of filled colour behind each cut; hole test passes for z 1.04 pan 20 and z 1.15 pan 80 / 40.
// Anchors    frame px, camera 0 (plate px x 1.148).  A.floor { horizonY, scaleAt(y) } adult head px at floor row y (camera 1.0 m: the horizon is high, kneelers are big)
//            A.shelf { board: { lip: [[x, y], [x, y]] (the front-top edge of the knee-high board holding the folders: reach height ~0.43 m at its left end), top: back edge of the folders' resting surface },
//                      post: { x0, x1, base } (the near upright), boxesFloorY (shelf foot row at the post), heightAtPost m }
//            A.table { x0, x1, top: y, floorY } (side table, back left)    A.lamp { x, y }    A.window { x, y, w, h }
// Light      lightAt(x, y, t) -> { warm, cool } (window cool, lamp warm);  figureFilter(x, y, t) -> CSS filter string for an actor group
// Layers     WebP with alpha in assets/crime-sets/hall-aisle/ (in git), built by sets/prep-crime-sets.sh hall-aisle. The page must be allowed file:// images.
// Living     window light shaft (breathes) with dust motes, lamp glow pulse, soft cool window spill.
import { camXform, camMatrix, loadSet, makeLight, glow, shaft, motes, breathe, shadow as shadowFn, defs, f1, W, H, PX, PY } from "./common.mjs";
export { camXform, camMatrix, defs };
const SET = loadSet("hall-aisle"), { g } = SET, P = (x, y) => [f1(x * PX), f1(y * PY)];
const HZ = 650 * PY;
export const A = {
  floor: { horizonY: f1(HZ), scaleAt: (y) => 0.2365 * (y - HZ) / 1.0 },
  shelf: { board: { lip: [P(583, 1038), P(941, 1175)], top: [P(610, 1000), P(941, 1090)] }, post: { x0: f1(556 * PX), x1: f1(600 * PX), base: f1(1338 * PY) }, boxesFloorY: f1(1338 * PY), heightAtPost: 0.43 },
  table: { x0: f1(0), x1: f1(385 * PX), top: f1(745 * PY), floorY: f1(1055 * PY) },
  lamp: { x: f1(150 * PX), y: f1(545 * PY) }, window: { x: f1(70 * PX), y: f1(80 * PY), w: f1(350 * PX), h: f1(580 * PY) },
};
const L = makeLight([{ x: 250, y: 500, rx: 480, ry: 700, k: 0.8, kind: "cool", pulse: (t) => breathe(t, 0.1, 0, 0.06) }, { x: A.lamp.x, y: A.lamp.y + 80, rx: 300, ry: 380, k: 0.7, kind: "warm", pulse: (t) => breathe(t, 0.35, 0.8, 0.04) }]);
export const lightAt = L.lightAt, figureFilter = L.figureFilter;
export function hallAisleSet({ t = 0, cam = {} } = {}) {
  const lp = breathe(t, 0.35, 0.8, 0.05);
  const back = defs + g(cam, "wall", glow(A.lamp.x, A.lamp.y + 30, 130, 130, 0.5 * lp, "cs-white")) +
    `<g transform="${camXform(cam, 0.95)}">${shaft(t, 0, [90 * PX, 400 * PX, 760], [-60, 520, 1800], 0.15)}${shaft(t, 1, [200 * PX, 300 * PX, 760], [180, 330, 1700], 0.08)}${motes(t, 16, 50, [0, 800, 640, 1800], "#fff0c8", 0.26)}</g>`;
  const mid = g(cam, "mid");
  const front = g(cam, "post", motes(t, 8, 110, [0, 300, W, H - 200], "#ffe6b4", 0.16, 2.6));
  const light = `<g transform="${camXform(cam, 1)}">${glow(A.lamp.x, A.lamp.y + 60, 260, 300, 0.14 * lp)}${glow(240, 480, 360, 520, 0.1 * breathe(t, 0.1, 0, 0.06), "cs-cool")}</g><rect width="${W}" height="${H}" fill="url(#cs-vig)"/>`;
  return { back, mid, front, light, xf: { ground: camXform(cam, 1) }, shadow: shadowFn, defs, A };
}
