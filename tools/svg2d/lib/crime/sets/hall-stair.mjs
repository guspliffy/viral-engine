// Crime set bank: HALL STAIR (Codex plate hall-stair, Round 3 of lib/crime/design/CODEX-PANELS.md). A warm-stone stair rising from the lower left to the upper right, copper handrail on
// brass balusters along its open side, round-arched wall niche with a lit sconce, pilaster, tall arched window top right. For the Teller's "stair" key (and the Talker climbing).
//   import { hallStairSet, camXform, lightAt, figureFilter, A, defs } from ".../crime/sets/hall-stair.mjs";
//   const S = hallStairSet({ t, cam: { z: 1.06, x: 20, y: 0 } });           // all strings are 1080x1920 frame px, camera already applied
//   svg = S.back + S.mid + <g transform={S.xf.ground}> actors </g> + S.front + S.light        (S.front = the handrail, balusters and newel IN FRONT of the climber)
//   A hand that grips the rail goes in a second group AFTER S.front:  ... + S.front + <g transform={S.xf.ground}> hand </g> + S.light   (or leave it to the director's cut)
// Arguments  t seconds (every living part is a pure function of t) | cam { z, x, y }: zoom about the frame centre, pan in px of the actor plane
// Returns    back   defs + wall (0.9: walls, niche, pilaster, window, wainscot) + sconce glow (pulses) + window shaft and dust (slow)
//            mid    the stair and floor (1.0 = the ACTOR PLANE)
//            front  the handrail, balusters and newel post (1.06) + a few drifting motes
//            light  screen-blend light over everything: sconce glow, warm stair light, cool window light, vignette
//            xf { ground }   camXform string of the actor plane       shadow(x, y, rx, ry, op)       A (below)       defs
// Camera     layer depth d: scale 1 + (z - 1) d, shift -d (x, y). Depths 0.9 / 1.0 / 1.06. Keep x <= 540 (z - 1) so no frame edge shows. Pan limit 20 px at z 1.04 is covered:
//            the wall keeps 35 frame px of filled colour behind the stair and rail, the stair 20 px behind the rail. Push up to z 1.15 (pan <= 80, y <= 40) passes the hole test.
// Anchors    all in frame px, camera 0 (plate px x 1.148)
//   A.stair.treads[i]   i = 0 (bottom step) .. 12: { x0, y0 (left end of the front edge, top of the nosing), y1 (the same lip at x = 941), rise (screen px to the next lip), head (adult head px on this
//                       tread = rise / 0.16 m x 0.2365 m), run (visible tread depth px) }.   A.stair.lipAt(i, x) -> y of tread i's front lip at x.
//   A.stair.at(i, u)    u 0 (left end) .. 1 (right edge): { x, y (a foot on the tread top, 0.4 run behind the lip), head }
//   A.stair.climb(i)    the Teller "stair" key placed so its near foot stands on tread i and its rail grip lies ON the rail: { x, y (origin = near sole), H (head px), grip: [x, y] }
//   A.rail { p0: [x, y], p1: [x, y] (the centre line of the copper handrail), at(x) -> y, slope }     A.balusters [{ x, base, top }]   A.newel { x, base, top }
//   A.floor { horizonY, scaleAt(y) } (adult head px at floor row y; camera 1.4 m)   A.sconce { x, y } (glowing globe)   A.window { x, y, w, h }
// Light      lightAt(x, y, t) -> { warm, cool } 0..1 (sconce + left warm, window cool); figureFilter(x, y, t) -> CSS filter string for an actor group
// Layers     WebP with alpha in assets/crime-sets/hall-stair/ (in git), built by sets/prep-crime-sets.sh hall-stair. The page must be allowed file:// images.
// Living     sconce glow pulse, a soft light shaft from the window with slow dust motes, window light breathing.
import { camXform, camMatrix, loadSet, makeLight, glow, shaft, motes, breathe, shadow as shadowFn, defs, f1, f3, W, H, PX, PY, TAU, slow, clamp } from "./common.mjs";
export { camXform, camMatrix, defs };
const SET = loadSet("hall-stair"), { g } = SET;

// ---- anchors (measured on the plate, plate px -> frame px)
const yc = (x) => 760 - 0.54 * (x - 470);                                          // plate px: handrail centre line
const ENDS = [[22, 1385, 1432], [55, 1292, 1322], [150, 1203, 1220], [248, 1127, 1132], [347, 1054, 1057], [440, 991, 991], [522, 931, 927], [601, 879, 877], [674, 826, 824], [742, 780, 778], [810, 734, 733], [872, 691, 691], [930, 651, 651]];
const treads = ENDS.map(([x, yl, yr], i) => ({ i, x0: x * PX, y0: yl * PY, y1: yr * PY }));
// rise per tread: screen px between this lip and the next one at x = 941 (the right edge, where every lip is visible), x PY
const RISE = ENDS.map(([, , yr], i) => (i < ENDS.length - 1 ? yr - ENDS[i + 1][2] : 38) * PY);
treads.forEach((tr, i) => { tr.rise = f1(RISE[i]); tr.head = f1(0.2365 / 0.16 * RISE[i]); tr.run = f1(0.36 * RISE[i]); tr.x0 = f1(tr.x0); tr.y0 = f1(tr.y0); tr.y1 = f1(tr.y1); });
const lipAt = (i, x) => { const t = treads[i], k = clamp((x - t.x0) / (941 * PX - t.x0), 0, 1.2); return t.y0 + (t.y1 - t.y0) * k; };
const stairAt = (i, u = 0.5) => { const t = treads[i], x = t.x0 + u * (941 * PX - t.x0); return { x: f1(x), y: f1(lipAt(i, x) - 0.4 * t.run), head: t.head }; };
const railY = (x) => yc(x / PX) * PY;
// the Teller "stair" key: near sole = origin, grip 2.0 H right and 4.61 H up (keyInfo("stair").anchors.grip): solve x so that the grip is on the rail
function climb(i) {
  const t = treads[i], H = t.head; let x = t.x0 + 0.5 * H;
  for (let k = 0; k < 40; k++) { const y = lipAt(i, x) - 0.4 * t.run, gx = x + 2.0 * H, gy = y - 4.61 * H, err = railY(gx) - gy; x += err * 0.8; }   // rail below the grip -> move right (the rail rises to the right)
  const y = lipAt(i, x) - 0.4 * t.run; return { x: f1(x), y: f1(y), H, grip: [f1(x + 2.0 * H), f1(y - 4.61 * H)] };
}
const SC = { x: 190 * PX, y: 342 * PY };
export const A = {
  stair: { treads, lipAt, at: stairAt, climb },
  rail: { p0: [f1(100 * PX), f1(railY(100 * PX))], p1: [f1(941 * PX), f1(railY(941 * PX))], at: railY, slope: -0.54 },
  balusters: [[206, 1198], [308, 1118], [407, 1054], [497, 988], [575, 930], [651, 875], [719, 826], [786, 780], [853, 733], [900, 690]].map(([x, b]) => ({ x: f1(x * PX), base: f1(b * PY), top: f1(yc(x) * PY) })),
  newel: { x: f1(108 * PX), base: f1(1288 * PY), top: f1(930 * PY) },
  floor: { horizonY: f1(930 * PY), scaleAt: (y) => 0.2365 * (y - 930 * PY) / 1.4 },     // camera 1.4 m; the floor row under the bottom step (plate y 1480) is 1.0 m-ish px: head ~ 100 px
  sconce: { x: f1(SC.x), y: f1(SC.y) }, window: { x: f1(655 * PX), y: f1(20 * PY), w: f1(260 * PX), h: f1(530 * PY) },
};
export const A_NOTE = "floor.scaleAt is only valid on the floor in front of the stair (plate y >= 1480); on the stair use stair.at(i).head";

// ---- light
const L = makeLight([
  { x: SC.x, y: SC.y + 200, rx: 520, ry: 700, k: 0.95, kind: "warm", pulse: (t) => 0.9 + 0.1 * slow(t, 0.6, 0.6) + 0.05 * slow(t, 1.7, 2) },
  { x: 380, y: 1500, rx: 700, ry: 500, k: 0.5, kind: "warm" },
  { x: 940, y: 330, rx: 420, ry: 520, k: 0.9, kind: "cool" },
]);
export const lightAt = L.lightAt, figureFilter = L.figureFilter;

export function hallStairSet({ t = 0, cam = {} } = {}) {
  const sc = breathe(t, 0.5, 0.6, 0.05);
  const back = defs + g(cam, "wall", glow(SC.x, SC.y, 150, 150, 0.55 * sc, "cs-white")) +
    `<g transform="${camXform(cam, 0.95)}">${shaft(t, 0, [752, 1050, 650], [330, 760, 1700], 0.14)}${shaft(t, 1, [800, 960, 650], [520, 700, 1500], 0.08)}${motes(t, 18, 40, [300, 500, 1000, 1500], "#fff0c8", 0.3)}</g>`;
  const mid = g(cam, "mid");
  const front = g(cam, "rail", motes(t, 8, 90, [0, 200, W, H - 200], "#ffe2b0", 0.18, 2.6));
  const light = `<g transform="${camXform(cam, 1)}">${glow(SC.x, SC.y + 40, 420, 520, 0.2 * sc)}${glow(300, 1400, 600, 420, 0.1)}${glow(940, 330, 330, 450, 0.1 * breathe(t, 0.12, 1, 0.1), "cs-cool")}</g><rect width="${W}" height="${H}" fill="url(#cs-vig)"/>`;
  return { back, mid, front, light, xf: { ground: camXform(cam, 1) }, shadow: shadowFn, defs, A };
}
