// Crime set bank: HALL CARRY (Codex plate hall-carry). A long straight aisle between two rows of tall grey-green metal shelves full of file boxes with cream labels, one-point perspective to a tall arched window
// at the far end, warm stone tile floor, camera centred in the aisle at 1.5 m. For the "carry" keys (Talker / Teller / Lean two-hand carry of a document box, walking).
//   import { hallCarrySet, camXform, lightAt, figureFilter, A, defs } from ".../crime/sets/hall-carry.mjs";
//   const S = hallCarrySet({ t, cam: { z: 1.05, x: 0, y: 0 } });
//   svg = S.back + S.mid + <g transform={S.xf.ground}> the walker at A.aisle.at(u) </g> + S.front + S.light
// Arguments  t seconds | cam { z, x, y } zoom about the frame centre, pan in px of the actor plane
// Returns    back   defs + wall (0.9: the far end, window, wainscot) + window light shaft down the aisle + dust
//            mid    floor + both shelf rows (1.0 = the ACTOR PLANE)     front   the two nearest uprights at the frame edges (1.08) + motes
//            light  screen-blend light: far window glow, warm floor light, vignette     xf { ground }     shadow(x, y, rx, ry, op)     defs     A
// Camera     depths 0.9 / 1.0 / 1.08. Keep x <= 540 (z - 1). A push straight down the aisle (z 1.0 -> 1.15, pan 0) is the intended move. 35 frame px of filled colour behind each cut; hole test passes.
// Anchors    frame px, camera 0 (plate px x 1.148).  A.floor { horizonY, scaleAt(y) } adult head px at floor row y (camera 1.5 m)
//            A.aisle { centre: [[x, y] ...] (the aisle centre line, near -> far), at(u) -> { x, y, head } (u 0 near, bottom of frame; 1 far, at the back wall), left / right: the shelf foot lines [[x, y], [x, y]],
//                      widthAt(y) (clear width px between the shelf feet at floor row y), farWall { y (floor line), x0, x1 } }     A.window { x, y, w, h }
// Light      lightAt(x, y, t) -> { warm, cool } (far window cool, floor warm);  figureFilter(x, y, t) -> CSS filter string for an actor group
// Layers     WebP with alpha in assets/crime-sets/hall-carry/ (in git), built by sets/prep-crime-sets.sh hall-carry. The page must be allowed file:// images.
// Living     the window light shaft breathes down the aisle, dust motes drift in it, soft glow at the far window.
import { camXform, camMatrix, loadSet, makeLight, glow, shaft, motes, breathe, shadow as shadowFn, along, defs, f1, W, H, PX, PY } from "./common.mjs";
export { camXform, camMatrix, defs };
const SET = loadSet("hall-carry"), { g } = SET, P = (x, y) => [f1(x * PX), f1(y * PY)];
const HZ = 445 * PY, CX = 472 * PX;
const CEN = [[472, 1672], [472, 880]].map(([x, y]) => [x * PX, y * PY]);
const edge = (xa, ya, xb, yb) => [P(xa, ya), P(xb, yb)];
export const A = {
  floor: { horizonY: f1(HZ), scaleAt: (y) => 0.2365 * (y - HZ) / 1.5 },
  aisle: { centre: CEN.map(([x, y]) => [f1(x), f1(y)]), at: (u) => { const [x, y] = along(CEN, u); return { x: f1(x), y: f1(y), head: f1(0.2365 * (y - HZ) / 1.5) }; },
    left: edge(35, 1548, 300, 880), right: edge(905, 1548, 645, 880), widthAt: (y) => f1(((y / PY - 880) / (1548 - 880) * (905 - 35 - (645 - 300)) + (645 - 300)) * PX), farWall: { y: f1(878 * PY), x0: f1(300 * PX), x1: f1(645 * PX) } },
  window: { x: f1(330 * PX), y: f1(138 * PY), w: f1(280 * PX), h: f1(530 * PY) },
};
const L = makeLight([{ x: CX, y: 760, rx: 360, ry: 620, k: 0.9, kind: "cool", pulse: (t) => breathe(t, 0.1, 0, 0.06) }, { x: CX, y: 1500, rx: 800, ry: 700, k: 0.5, kind: "warm" }]);
export const lightAt = L.lightAt, figureFilter = L.figureFilter;
export function hallCarrySet({ t = 0, cam = {} } = {}) {
  const wb = breathe(t, 0.1, 0, 0.07);
  const back = defs + g(cam, "wall", glow(CX, 500, 240, 360, 0.16 * wb, "cs-white")) +
    `<g transform="${camXform(cam, 0.95)}">${shaft(t, 0, [330 * PX, 610 * PX, 770], [60, 1020, 1900], 0.16)}${shaft(t, 1, [430 * PX, 520 * PX, 770], [400, 680, 1800], 0.09)}${motes(t, 22, 80, [250, 800, 830, 1800], "#fff0c8", 0.3)}</g>`;
  const mid = g(cam, "mid");
  const front = g(cam, "postL") + g(cam, "postR") + `<g transform="${camXform(cam, 1.08)}">${motes(t, 8, 140, [0, 300, W, H - 200], "#ffe6b4", 0.15, 2.6)}</g>`;
  const light = `<g transform="${camXform(cam, 1)}">${glow(CX, 760, 260, 420, 0.1 * wb, "cs-cool")}${glow(CX, 1500, 500, 520, 0.08)}</g><rect width="${W}" height="${H}" fill="url(#cs-vig)"/>`;
  return { back, mid, front, light, xf: { ground: camXform(cam, 1) }, shadow: shadowFn, defs, A };
}
