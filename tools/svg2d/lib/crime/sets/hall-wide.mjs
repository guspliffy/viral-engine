// Crime set bank: HALL WIDE (Codex plate hall-wide). The establishing view of the light, tall city records hall from a raised eye height (2.2 m), looking slightly down: on the left a stone stair with a wooden
// handrail on brass balusters rising to a landing with a brass wall sconce; in the middle a long wooden counter with a sage panelled front and two white globe pendants above it; on the right rows of tall
// grey-green shelves with file boxes and a wooden desk with a green-shade lamp and a chair; three tall arched windows across the back wall; warm stone floor. The lower 40 % of the frame is open floor.
//   import { hallWideSet, camXform, lightAt, figureFilter, A, defs } from ".../crime/sets/hall-wide.mjs";
//   const S = hallWideSet({ t, cam: { z: 1.05, x: 20, y: 0 } });
//   svg = S.back + S.mid + <g transform={S.xf.ground}> actors on the floor / counter / stair </g> + S.front + S.light     (S.front = the stair handrail, balusters and newel IN FRONT of a climber)
//   A clerk BEHIND the counter: S.back + S.mid + <g xf> clerk </g> + S.counter + <g xf> others </g> + S.front + S.light     (S.counter draws the counter over the clerk's lower body)
// Arguments  t seconds | cam { z, x, y } zoom about the frame centre, pan in px of the actor plane
// Returns    back   defs + wall (0.9: ceiling, back wall, windows, wainscot, back shelf, sconce) + window shafts + dust + sconce / pendant / lamp glows (breathing)
//            mid    floor, stair, counter, desk and chair, shelving (1.0 = the ACTOR PLANE)     counter   the counter alone (1.0)     front   the handrail (1.04) + motes
//            light  screen-blend light: pendant halos, sconce, window spill, vignette     xf { ground }     shadow(x, y, rx, ry, op)     defs     A
// Camera     depths 0.9 / 1.0 / 1.04. Keep x <= 540 (z - 1). 35 frame px of filled colour behind each cut; hole test passes for z 1.04 pan 20 and z 1.15 pan 80 / 40. People are SMALL here (head 30-110 px).
// Anchors    frame px, camera 0 (plate px x 1.148).  A.floor { horizonY, scaleAt(y) } adult head px at floor row y (camera 2.2 m; the counter base row has head ~36 px, the stair foot ~58 px)
//            A.counter { top: { front: [[x, y], [x, y]] (near lip, 1.0 m), back }, baseY (the floor line under the front), x0 x1, spots: { front: { x, y, head }, behind: { x, y, head } } }
//            A.stair { foot: { x, y, head } (the bottom step's front, floor row), rail: [[x, y], [x, y]] (handrail centre line, bottom -> top), top: { x, y } (the landing), rise (m 0.16) }
//            A.desk { x, y (floor row under the desk), lampX, lampY }   A.shelves { x0, floorY }   A.windows [{ x, y, w, h }]   A.pendants [{ x, y, r }]   A.sconce { x, y }
// Light      lightAt(x, y, t) -> { warm, cool } (counter pendants + sconce warm, windows cool);  figureFilter(x, y, t) -> CSS filter string for an actor group
// Layers     WebP with alpha in assets/crime-sets/hall-wide/ (in git), built by sets/prep-crime-sets.sh hall-wide. The page must be allowed file:// images.
// Living     light shafts from the three windows (breathe) with dust, pendant and sconce glow pulses, desk lamp glow.
import { camXform, camMatrix, loadSet, makeLight, glow, shaft, motes, breathe, shadow as shadowFn, defs, f1, W, H, PX, PY } from "./common.mjs";
export { camXform, camMatrix, defs };
const SET = loadSet("hall-wide"), { g } = SET, P = (x, y) => [f1(x * PX), f1(y * PY)];
const HZ = 470 * PY, head = (y) => f1(0.2365 * (y - HZ) / 2.2);
export const A = {
  floor: { horizonY: f1(HZ), scaleAt: (y) => 0.2365 * (y - HZ) / 2.2 },
  counter: { top: { front: [P(158, 648), P(706, 648)], back: [P(160, 643), P(700, 643)] }, baseY: f1(806 * PY), x0: f1(158 * PX), x1: f1(706 * PX), spots: { front: { x: f1(430 * PX), y: f1(880 * PY), head: head(880 * PY) }, behind: { x: f1(430 * PX), y: f1(780 * PY), head: head(780 * PY) } } },
  stair: { foot: { x: f1(70 * PX), y: f1(1012 * PY), head: head(1012 * PY) }, rail: [P(26, 713), P(172, 395)], top: P(190, 470), rise: 0.16 },
  desk: { x: f1(770 * PX), y: f1(806 * PY), lampX: f1(722 * PX), lampY: f1(600 * PY) }, shelves: { x0: f1(775 * PX), floorY: f1(1000 * PY) },
  windows: [[200, 340], [410, 560], [620, 770]].map(([a, b]) => ({ x: f1(a * PX), y: f1(230 * PY), w: f1((b - a) * PX), h: f1(320 * PY) })),
  pendants: [[350, 445], [608, 435]].map(([x, y]) => ({ x: f1(x * PX), y: f1(y * PY), r: f1(30 * PX) })), sconce: { x: f1(60 * PX), y: f1(272 * PY) },
};
const L = makeLight([{ x: 540, y: 400, rx: 800, ry: 400, k: 0.7, kind: "cool", pulse: (t) => breathe(t, 0.1, 0, 0.05) }, ...A.pendants.map((p, i) => ({ x: p.x, y: p.y + 300, rx: 300, ry: 520, k: 0.55, kind: "warm", pulse: (t) => breathe(t, 0.4, i, 0.04) })), { x: A.sconce.x, y: A.sconce.y + 200, rx: 220, ry: 480, k: 0.6, kind: "warm" }]);
export const lightAt = L.lightAt, figureFilter = L.figureFilter;
export function hallWideSet({ t = 0, cam = {} } = {}) {
  const pl = (i) => breathe(t, 0.4, i, 0.05);
  const sh = A.windows.map((w, i) => shaft(t, i, [w.x + 20, w.x + w.w - 20, w.y + w.h + 20], [w.x - 330, w.x + w.w - 150, 1780], 0.12)).join("");
  const back = defs + g(cam, "wall", A.pendants.map((p, i) => glow(p.x, p.y, 95, 95, 0.6 * pl(i), "cs-white")).join("") + glow(A.sconce.x, A.sconce.y, 80, 80, 0.5 * breathe(t, 0.6, 0.6, 0.05), "cs-white") + glow(A.desk.lampX, A.desk.lampY, 60, 60, 0.35 * breathe(t, 0.3, 1.2, 0.04))) +
    `<g transform="${camXform(cam, 0.95)}">${sh}${motes(t, 22, 30, [0, 700, W, 1800], "#fff0c8", 0.24)}</g>`;
  const mid = g(cam, "mid"), counter = g(cam, "counter");
  const front = g(cam, "rail", motes(t, 8, 150, [0, 300, W, H - 200], "#ffe6b4", 0.15, 2.6));
  const light = `<g transform="${camXform(cam, 1)}">${A.pendants.map((p, i) => glow(p.x, p.y + 180, 260, 340, 0.1 * pl(i))).join("")}${glow(A.sconce.x, A.sconce.y + 60, 230, 330, 0.12 * breathe(t, 0.6, 0.6, 0.05))}${glow(540, 330, 700, 360, 0.07 * breathe(t, 0.1, 0, 0.06), "cs-cool")}</g><rect width="${W}" height="${H}" fill="url(#cs-vig)"/>`;
  return { back, mid, counter, front, light, xf: { ground: camXform(cam, 1) }, shadow: shadowFn, defs, A };
}
