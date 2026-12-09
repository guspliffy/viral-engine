// Crime set bank: HALL DESK (Codex plate hall-desk). Camera 1.2 m, square to a sage-panelled back wall: a solid honey-wood desk in side view at the middle right, an empty slat-back chair at its left end facing
// the desk, a framed old city map on the left, a tall mullioned window at the right showing the peach building. For the "desk" keys (Talker / Teller seated, far hand flat on the desk top).
//   import { hallDeskSet, camXform, lightAt, figureFilter, A, defs } from ".../crime/sets/hall-desk.mjs";
//   const S = hallDeskSet({ t, cam: { z: 1.05, x: 20, y: 0 } });             // all strings are 1080x1920 frame px, camera already applied
//   svg = S.back + S.mid + <g transform={S.xf.ground}> the seated actor </g> + S.mid2 + <g transform={S.xf.ground}> a hand resting ON the desk top (optional) </g> + S.front + S.light
//   mid holds the chair (the sitter sits in FRONT of the chair back) and the desk TOP surface; mid2 is the desk BODY (the sitter's knees go under it, drawn after him).
// Arguments  t seconds (all living parts pure functions of t) | cam { z, x, y }: zoom about the frame centre, pan in px of the actor plane
// Returns    back   defs + wall (0.9: wall, wainscot, map, window) + window light shafts + dust motes (0.95)
//            mid    floor, chair, desk top (1.0 = the ACTOR PLANE)      mid2   desk body (1.0, over the actors)      front   a few drifting motes (1.06)
//            light  screen-blend light: window spill, warm room light, vignette     xf { ground }   camXform of the actor plane     shadow(x, y, rx, ry, op)     defs     A
// Camera     depths 0.9 / 1.0 / 1.06. Keep x <= 540 (z - 1). The wall keeps 35 frame px of filled colour behind the floor, chair and desk; hole test passes for z 1.04 pan 20 and z 1.15 pan 80 / 40.
// Anchors    frame px, camera 0 (plate px x 1.148).  A.floor { horizonY, scaleAt(y) }  adult head px at floor row y (camera 1.2 m; the desk top is 0.76 m = 370 plate px above the desk foot)
//            A.desk { top: { front: [[x, y], [x, y]] (the near edge line of the top, the line a hand rests behind), back: [[x, y], [x, y]], restAt: [x, y] (middle of the top surface), height m 0.76 },
//                     floorY (the desk foot row), x0 x1 (left / right end of the body), end: { x, y0, y1 } (the left face the chair looks at) }
//            A.chair { seat: { top: [[x, y], [x, y]] (seat surface, left = back, right = front edge), point: [x, y] (middle of the seat top, where a sitter's pelvis sits), height m },
//                      back: [[x, y], [x, y]] (centre line of the chair back, bottom -> top), floorY (feet row), facing 1 (looks right) }
// Light      lightAt(x, y, t) -> { warm, cool } (window right = cool, room = warm);  figureFilter(x, y, t) -> CSS filter string for an actor group
// Layers     WebP with alpha in assets/crime-sets/hall-desk/ (in git), built by sets/prep-crime-sets.sh hall-desk. The page must be allowed file:// images.
// Living     window light shaft (breathes), slow dust motes inside it, soft window glow.
import { camXform, camMatrix, loadSet, makeLight, glow, shaft, motes, breathe, shadow as shadowFn, defs, f1, W, H, PX, PY } from "./common.mjs";
export { camXform, camMatrix, defs };
const SET = loadSet("hall-desk"), { g } = SET, P = (x, y) => [f1(x * PX), f1(y * PY)];
const HZ = 586 * PY;
export const A = {
  floor: { horizonY: f1(HZ), scaleAt: (y) => 0.2365 * (y - HZ) / 1.2 },
  desk: { top: { front: [P(343, 800), P(848, 800)], back: [P(385, 757), P(805, 757)], restAt: P(600, 779), height: 0.76 }, floorY: f1(1170 * PY), x0: f1(380 * PX), x1: f1(835 * PX), end: { x: f1(380 * PX), y0: f1(803 * PY), y1: f1(1132 * PY) } },
  chair: { seat: { top: [P(165, 917), P(375, 920)], point: P(270, 922), height: 0.5 }, back: [P(190, 905), P(150, 690)], floorY: f1(1160 * PY), facing: 1 },
};
const L = makeLight([{ x: 1000, y: 500, rx: 520, ry: 700, k: 0.8, kind: "cool", pulse: (t) => breathe(t, 0.1, 0, 0.06) }, { x: 400, y: 1200, rx: 900, ry: 900, k: 0.55, kind: "warm" }]);
export const lightAt = L.lightAt, figureFilter = L.figureFilter;
export function hallDeskSet({ t = 0, cam = {} } = {}) {
  const wx0 = 640 * PX, wx1 = 925 * PX, wy = 560 * PY;                                  // window (plate x 640-925), sill row
  const back = defs + g(cam, "wall", glow(790, 330, 330, 420, 0.1 * breathe(t, 0.12, 0, 0.08), "cs-white")) +
    `<g transform="${camXform(cam, 0.95)}">${shaft(t, 0, [wx0, wx1, wy], [wx0 - 520, wx1 - 330, 1750], 0.15)}${shaft(t, 1, [wx0 + 90, wx0 + 190, wy], [wx0 - 330, wx0 - 190, 1600], 0.08)}${motes(t, 16, 60, [200, 600, 1000, 1700], "#fff0c8", 0.28)}</g>`;
  const mid = g(cam, "mid"), mid2 = g(cam, "desk");
  const front = `<g transform="${camXform(cam, 1.06)}">${motes(t, 8, 120, [0, 300, W, H - 200], "#ffe6b4", 0.16, 2.6)}</g>`;
  const light = `<g transform="${camXform(cam, 1)}">${glow(900, 900, 420, 700, 0.1 * breathe(t, 0.12, 0, 0.08), "cs-cool")}${glow(420, 1300, 600, 480, 0.08)}</g><rect width="${W}" height="${H}" fill="url(#cs-vig)"/>`;
  return { back, mid, mid2, front, light, xf: { ground: camXform(cam, 1) }, shadow: shadowFn, defs, A };
}
