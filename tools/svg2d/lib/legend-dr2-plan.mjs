// Wake the dead: THE PLAN every part shares: the real places in metres, ONE camera function, the framings. Director, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as DP from "./legend-dr2-plan.mjs";
//   DP.at(cam, x, y, z)  -> { x, y, m, Z }   a world point (metres; y = up from the ground) on the screen; m = px per metre there; Z = distance (<= 0.2 = behind the camera, don't draw).
//                        Figures: stand their feet at DP.at(cam, x, 0, z); head size k (px per hh) = m * DP.WHO.ola.hh etc.
//   DP.CAM[name]         { world, x, z, h (camera height), head (degrees: 0 = looks to the SEA (+z), 90 = +x, -90 = -x, 180 = away from the sea), f (px), hy (screen y of the horizon), cx }
//   DP.cam(name, { dx, dz, dh, dhead, zoom, px, py })  a moved camera (drift, dolly, zoom): a new cam object for `at` and for the sets. Level camera always: uprights stay upright.
//   DP.YARD / BOAT / SHORE   the places in metres.   DP.WHO  heights and head sizes.   DP.VIEWS[name]  what each framing shows and where the heads are.
//   Sets are drawn FROM the world for ANY camera near these, never painted per view: the shot list comes later and the composers will move cameras.
// CAPTIONS sit at y 150-420: no face there in a shot with a voice. Nothing important below y 1640 or right of x 960 below y 900.
const rad = Math.PI / 180;
export function at(c, x, y, z) {
  const dx = x - c.x, dz = z - c.z, s = Math.sin(c.head * rad), k = Math.cos(c.head * rad), Z = dx * s + dz * k, R = dx * k - dz * s, q = Math.max(0.05, Z), m = c.f / q;
  return { x: (c.cx ?? 540) + R * m, y: c.hy + (c.h - y) * m, m, Z };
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
export const BOAT = { x: [-2.6, 2.6], z: [0, 7], eaves: 2.5, ridge: 4.1, seaDoor: { x: [-1.7, 1.7], h: 2.7 }, sideDoor: { wall: "left", z: [1.2, 2.1], h: 1.8 }, barrel: { x: 0.25, z: 3.9, h: 0.85, r: 0.36 }, rowboat: { x: -1.75, z: 4.6 } /* upside down on trestles */, halfBoat: { x: 1.9, z: 9.2 } /* outside on the shore, cut clean through the middle, ragged brown sail */ };
// THE SHORE. x along the water, z: + = into the sea. Snow slopes down to black surf at z 0; the churchyard wall stands at z -6 (its outside, 1.3 m high from the beach).
export const SHORE = { surf: 0, wall: { z: -6, h: 1.3 }, slope: 0.12, halfBoats: [[-6, 3], [-3.4, 4.6], [-0.6, 3.4], [2.2, 5.2], [5, 3.6], [8, 6]] };
export const CAM = {
  ROW:    { world: "yard", x: 0.5, z: 16.4, h: 1.39, head: 0, f: 1160, hy: 860 },          // frame 0
  WALL:   { world: "yard", x: 0.6, z: 13.6, h: 1.2, head: 4, f: 1700, hy: 900 },
  LONGROW:{ world: "yard", x: 2.6, z: -3.2, h: 2.4, head: -10, f: 1500, hy: 760 },         // the whole row from its land end, church left, sea at the end
  CHURCH: { world: "yard", x: 6.2, z: 9.5, h: 1.3, head: -90, f: 1150, hy: 1180 },         // the row in front, the white wall behind it full of shadows
  END:    { world: "yard", x: 4.0, z: 17.7, h: 1.25, head: -82, f: 1350, hy: 960 },        // the free place; last shots
  BACK:   { world: "boat", x: 0.0, z: -0.6, h: 1.05, head: 0, f: 1900, hy: 1010 },
  FACE:   { world: "boat", x: -0.55, z: 1.75, h: 1.0, head: 14, f: 1250, hy: 1060 },
  OUT:    { world: "boat", x: 1.9, z: 5.2, h: 1.2, head: 226, f: 1000, hy: 900 },          // back from the sea side to the side door (left wall)
  LONG:   { world: "shore", x: 1.5, z: -9.5, h: 2.1, head: -6, f: 1300, hy: 760 },         // over the yard wall down to the surf and the row of half boats
  LOW:    { world: "shore", x: 0, z: -3.2, h: 0.28, head: 0, f: 1100, hy: 1180 },          // boots, water running over the snow
};
export function cam(name, o = {}) { const c = CAM[name], z = o.zoom ?? 1; return { ...c, x: c.x + (o.dx ?? 0), z: c.z + (o.dz ?? 0), h: c.h + (o.dh ?? 0), head: c.head + (o.dhead ?? 0), f: c.f * z, hy: (o.py ?? 960) + (c.hy - (o.py ?? 960)) * z, cx: (o.px ?? 540) + ((c.cx ?? 540) - (o.px ?? 540)) * z }; }
export const VIEWS = {   // stand-in positions for the grey boxes: [x, z] in the world; the shots will vary them
  ROW: { what: "frame 0 and the end of 17: Ola runs at us with Liv on his back, she looks back over her shoulder; the draug has come over the wall right behind them and leans over them, a claw a finger's width from her cap; brown hands and one lid come out of the snow at Ola's boots. The free place lies right behind them: do NOT show it as empty in frame 0 (feet and hem cover it).", ola: [0.35, 18.4], liv: "on his back", draug: [0.75, 19.35] },
  WALL: { what: "the wall across the whole picture, up to five drowned rolling over it like a wave; later the twelve lids side by side in front of it, a wall of wood", draug: [[-1.4, 20], [-0.1, 19.9], [1.3, 20], [2.8, 20.2]] },
  LONGROW: { what: "the row of twelve crosses in the snow running to the wall, the church left, black sea behind; the free place seen clearly at the far end; Ola kneels / calls in the middle", ola: [0.6, 5] },
  CHURCH: { what: "crosses small in front, the white wall behind them fills the picture: giant shadows of lids against kelp stalks", shadows: true },
  END: { what: "morning. Ola in front, the short yellow lid upright beside him (his right, our left), its top = the top of his head; Liv in front with her back half to us; DIRECTLY BEHIND HIS HEELS the free place = now an open short grave, sharp black edges, the hammer on its edge; twelfth cross left of it, the wall and pale sea right, church tower left behind", ola: [1.35, 18.75], liv: [2.15, 18.1], lid: [1.3, 18.1] },
  BACK: { what: "Liv small in front with the steaming bowl; on the barrel, facing the black sea, his back, enormous; water runs out of both sleeves", liv: [-0.35, 3.0], draug: [0.25, 3.9] },
  FACE: { what: "over her shoulder: he turns, the kelp parts", liv: [-0.35, 2.75], draug: [0.25, 3.9] },
  OUT: { what: "Ola in the side door, runs in, takes her and out again; the draug stands up between us and the light of the sea", ola: [-2.3, 1.65], liv: [-0.5, 2.8] },
  LONG: { what: "half boats with ragged sails come in, one after another, sea light in every wave; children run up from the left", ola: [-1.2, -4.5] },
  LOW: { what: "huge sea boots in a row, black water runs ahead of them over the snow and back again" },
};
export const push = (z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `translate(${(px * (1 - z) + dx).toFixed(2)} ${(py * (1 - z) + dy).toFixed(2)}) scale(${z.toFixed(4)})`;
