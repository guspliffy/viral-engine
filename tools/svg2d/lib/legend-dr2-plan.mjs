// Wake the dead: THE PLAN every part shares: the real places in metres, ONE camera function, the framings. Director, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as DP from "./legend-dr2-plan.mjs";
//   DP.at(cam, x, y, z)  -> { x, y, m, Z }   a world point (metres; y = up from the ground) on the screen; m = px per metre there; Z = distance (<= 0.2 = behind the camera, don't draw).
//                        Figures: stand their feet at DP.at(cam, x, 0, z); head size k (px per hh) = m * DP.WHO.ola.hh etc.
//   DP.CAM[name]         { world, x, z, h (camera height), head (degrees: 0 = looks to the SEA (+z), 90 = +x, -90 = -x, 180 = away from the sea), f (px), hy (screen y of the horizon), cx }
//   DP.cam(name, { dx, dz, dh, dhead, zoom, px, py })  a moved camera (drift, dolly, zoom): a new cam object for `at` and for the sets. Level camera (uprights stay upright) except PATH and FARHOUSE: they have pitch (degrees down; hy is then the middle of the picture, not the horizon).
//   DP.YARD / BOAT / SHORE   the places in metres.   DP.WHO  heights and head sizes.   DP.VIEWS[name]  what each framing shows and where the heads are.
//   Sets are drawn FROM the world for ANY camera near these, never painted per view: the shot list comes later and the composers will move cameras.
// CAPTIONS sit at y 150-420: no face there in a shot with a voice. Nothing important below y 1640 or right of x 960 below y 900.
const rad = Math.PI / 180;
export function at(c, x, y, z) {
  const dx = x - c.x, dz = z - c.z, s = Math.sin(c.head * rad), k = Math.cos(c.head * rad), Z0 = dx * s + dz * k, R = dx * k - dz * s, p = (c.pitch ?? 0) * rad, cp = Math.cos(p), sp = Math.sin(p), Yd = c.h - y, Z = Z0 * cp + Yd * sp, q = Math.max(0.05, Z), m = c.f / q;
  return { x: (c.cx ?? 540) + R * m, y: c.hy + (Yd * cp - Z0 * sp) * m, m, Z };
}
export const WHO = {   // height in metres, hh = head height (crown to chin) in metres
  ola: { h: 1.45, hh: 0.259 }, liv: { h: 1.05, hh: 0.21 }, gran: { h: 1.55, hh: 0.235 },
  draug: { h: 2.75, w: 1.5 /* shoulders */, bundle: 0.62 /* height of the kelp bundle above the collar */, seated: 2.05 }, carpenter: { h: 2.85, hh: 0.33 }, plaits: { h: 2.35, hh: 0.3 }, oldman: { h: 1.95, hh: 0.3 },
  lid: { h: 2.25, w: 0.72 }, lid13: { h: 1.45 /* = Ola's height, to the finger */, w: 0.5 } };
// THE CHURCHYARD. x: + = away from the church, z: + = towards the sea. ONE row of twelve graves running to the sea wall; cross i at the head (x -0.9), the grave reaches to x 1.2.
// AFTER the twelfth cross ONE FREE PLACE, clean untouched snow, the same size as a grave (short), then the wall. The church stands on the other side of the crosses: its long white board wall looks at the row (the shadows of the fight fall on it).
export const YARD = { rowX: -0.9, graveX: [-0.75, 1.2], graveZ: (i) => 1.6 * (i - 1), graveW: 0.8, free: { x: [-0.6, 0.9], z: 19.2, w: 0.62 }, cross: { h: 1.25, roof: 0.42 },
  wall: { z: 20.2, t: 0.6, h: 1.0, x: [-14, 14] } /* dry stone, snow on top; beyond it 6 m of snowy beach, then black surf at z 27 */, church: { x: -5.5 /* the board wall */, z: [2, 13], eaves: 4.2, ridge: 7.4, w: 6, windows: 3 }, tower: { x: [-9.8, -6.6], z: [13, 16.2], h: 7.8, spire: 14 }, gate: { x: 5, z: 0 } };
// THE BOATHOUSE. z: + = towards the sea. Land door behind the camera at z 0, sea doors (both open) at z 7, stage of round logs down into the water. Grey boards on stone feet.
// (S2 tuned 24 Dec: narrower, so that he fills the sea door in BACK; the side door sits near the sea, so BACK and OUT both see it.) Floor y 0, black water y -0.5 from z 6.6 on, the last board ends at z 7.6. Landwards of z 0 the snow rises 0.12 per metre.
export const BOAT = { x: [-2.2, 2.2], z: [0, 7], eaves: 2.7, ridge: 4.5, seaDoor: { x: [-1.5, 1.5], h: 3.1 }, landDoor: { x: [-1.1, 1.1], h: 2.9 }, sideDoor: { wall: "left", z: [5.7, 6.5], h: 1.8 }, barrel: { x: 0.25, z: 3.9, h: 0.85, r: 0.36 }, rowboat: { x: -1.5, z: 2.9 } /* upside down on trestles */, lastBoard: 7.6, water: -0.5, halfBoat: { x: 1.8, z: 10 } /* outside on the shore, cut clean through the middle, ragged brown sail */ };
// THE SHORE. x along the water, z: + = into the sea. Snow slopes down to black surf at z 0; the churchyard wall stands at z -6 (its outside, 1.3 m high from the beach).
export const SHORE = { surf: 0, wall: { z: -6, h: 1.3 }, slope: 0.12, halfBoats: [[-6, 3], [-3.4, 4.6], [-0.6, 3.4], [2.2, 5.2], [5, 3.6], [8, 6]] };
export const CAM = {
  // the five + two of the churchyard tuned by S1 on the grey boxes (24 Dec 2026)
  ROW:    { world: "yard", x: -0.35, z: 14.6, h: 1.39, head: 0, f: 2000, hy: 860, near: 3.3, cut: 2.2 },         // frame 0: cross 12 whole on the left (S.front), the open snow of grave 12 right before Ola's boots, wall + sea behind
  WALL:   { world: "yard", x: 0.85, z: 13.4, h: 1.3, head: 2, f: 1700, hy: 860, near: 4.6 },           // the wall across the whole picture, no cross in the way
  LONGROW:{ world: "yard", x: 1.6, z: -6, h: 4.2, head: -12, f: 2150, hy: 600 },          // all twelve crosses from the land end, church left, sea behind; the free place at (860, 950)
  CHURCH: { world: "yard", x: 6.2, z: 9.35, h: 1.3, head: -90, f: 2300, hy: 1180 },         // 2-3 crosses in front, the white board wall fills the picture (y 600-1440)
  END:    { world: "yard", x: 4.2, z: 19.25, h: 1.5, head: -95, f: 1350, hy: 900 },         // the free place / the grave seen along its length, cross 12 and the tower left, wall and sea right
  PIT:    { world: "yard", x: 2.45, z: 18.9, h: 1.55, head: -84, f: 1300, hy: 430 },        // shot 31: down over Ola's shoulder onto the open grave
  GROUND: { world: "yard", x: 2.6, z: 13.0, h: 0.5, head: -92, f: 1300, hy: 860 },        // shot 3: low at the foot of grave 9, its cross and the church behind
  BACK:   { world: "boat", x: 0.45, z: 0.45, h: 1.0, head: -7, f: 1300, hy: 1000 },        // he covers the open sea doors, side door on the left
  FACE:   { world: "boat", x: -0.55, z: 1.75, h: 1.0, head: 19, f: 1250, hy: 1060 },
  OUT:    { world: "boat", x: 1.75, z: 1.7, h: 1.45, head: -24, f: 1150, hy: 860 },         // 11B: the side door left, the sea doors, last board and black water right
  PATH:   { world: "boat", x: 0.3, z: -11, h: 6.5, head: 0, pitch: 38, f: 1700, hy: 960 }, // 6: from above, the snowy path down to the black doors
  FARHOUSE: { world: "boat", x: 0.2, z: -24, h: 6.2, head: 0, pitch: 11, f: 2400, hy: 960 }, // 5: what the window sees
  LONG:   { world: "shore", x: 0, z: -5.6, h: 2.6, head: 0, f: 1150, hy: 690 },            // 13: from the slope (beach side of the wall) down to the surf and the row of half boats; ground = -0.12 z
  LOW:    { world: "shore", x: 0, z: -3.2, h: 0.7, head: 0, f: 1100, hy: 1180 },          // boots, water running over the snow
};
export function cam(name, o = {}) { const c = CAM[name], z = o.zoom ?? 1; return { ...c, x: c.x + (o.dx ?? 0), z: c.z + (o.dz ?? 0), h: c.h + (o.dh ?? 0), head: c.head + (o.dhead ?? 0), f: c.f * z, hy: (o.py ?? 960) + (c.hy - (o.py ?? 960)) * z, cx: (o.px ?? 540) + ((c.cx ?? 540) - (o.px ?? 540)) * z }; }
export const VIEWS = {   // stand-in positions for the grey boxes: [x, z] in the world; the shots will vary them
  ROW: { what: "frame 0 and the end of 17: Ola runs at us with Liv on his back, she looks back over her shoulder; the draug has come over the wall right behind them and leans over them, a claw a finger's width from her cap; brown hands and one lid come out of the snow at Ola's boots. The free place lies far behind them between the draug's legs and the wall: just smooth snow in frame 0.", ola: [-0.54, 18.05], liv: "on his back", draug: [-0.09, 19.4] },
  WALL: { what: "the wall across the whole picture, up to five drowned rolling over it like a wave; later the twelve lids side by side in front of it, a wall of wood", draug: [[-1.4, 20], [-0.1, 19.9], [1.3, 20], [2.8, 20.2]] },
  LONGROW: { what: "the row of twelve crosses in the snow running to the wall, the church left, black sea behind; the free place seen clearly at the far end; Ola kneels / calls in the middle", ola: [0.0, 5] },
  CHURCH: { what: "crosses small in front, the white wall behind them fills the picture: giant shadows of lids against kelp stalks", shadows: true },
  END: { what: "morning. Ola in front, the short yellow lid upright beside him (his right, our left), its top = the top of his head; Liv in front with her back half to us; DIRECTLY BEHIND HIS HEELS the free place = now an open short grave, sharp black edges, the hammer on its edge; twelfth cross left of it, the wall and pale sea right, church tower left behind", ola: [1.4, 19.0], liv: [2.3, 18.55], lid: [1.4, 18.45] },
  PIT: { what: "shot 31: over Ola's shoulder (big, cut by the left edge) down onto the open grave, hammer on its edge", ola: [1.75, 18.55] },
  GROUND: { what: "shot 3: the eye lies in the snow at the foot of grave 9: hands on the edges, the lid is pushed up; boots run past between grave and cross", lid: [0.6, 12.8] },
  BACK: { what: "Liv small in front with the steaming bowl; on the barrel, facing the black sea, his back, enormous; water runs out of both sleeves", liv: [-0.35, 3.0], draug: [0.25, 3.9] },
  FACE: { what: "over her shoulder: he turns, the kelp parts", liv: [-0.35, 2.75], draug: [0.25, 3.9] },
  OUT: { what: "11B: he drags her to the sea (right); Ola in the side door (left)", ola: [-2.1, 6.1], draug: [0.1, 6.3], liv: [-0.5, 5.4] },
  PATH: { what: "tiny Liv steps exactly in the wet tracks down to the black doors", liv: [-0.4, -5] },
  LONG: { what: "13: Ola runs at us up the snow, half boats and rising kelp heads behind", ola: [-0.3, -3.5], draug: [[0.3, 1], [-1.6, 1.1], [2, 1.1], [-3.2, 2], [3.6, 2]] },
  LOW: { what: "huge sea boots in a row, black water runs ahead of them over the snow and back again", draug: [[-1.3, -0.4], [0, -0.3], [1.2, -0.2]], ola: [1.0, -1.9] },
};
export const push = (z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `translate(${(px * (1 - z) + dx).toFixed(2)} ${(py * (1 - z) + dy).toFixed(2)}) scale(${z.toFixed(4)})`;
