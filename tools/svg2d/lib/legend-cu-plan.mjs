// The footprints (Curupira): THE PLAN every part shares: which framing shows what, who is where (screen px), which shot uses it, the two trails of the yard. Director, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as CP from "./legend-cu-plan.mjs";
//   CP.key(x, y)          a point of a painted key (design/ref/*.jpg, 756 x 1344) -> screen px (x 1.4286)
//   CP.VIEWS[name]        { set, shots, what, people: { who: [x, y, k] }, ...numbers }   x, y = HEAD CENTRE in screen px; k = px per hh of that head (crown to chin, without hat). it: [x, y, h] = middle of its FACE (brow to jaw tip), h = face height px.
//   CP.push(z, [px, py], dx, dy)  -> transform string for a push about a screen point. Sets draw 120 px past every frame edge, so pushes to 1.12 and drifts of 60 px show no border.
//   const c = CP.cam(CP.CAMS.YARDTOP)   real pinhole camera for everything that lies on the ground: c.project([X, Y, Z]) -> { x, y, s (px per metre there), z }, c.poly([[X,Y,Z] ...]) -> [[x, y] ...]
//        world in metres: X right, Y away, Z up. CAMS: every view whose ground carries footprints. The mud, puddle, step, fence, house are drawn THROUGH this camera, prints too, so they lie on the same ground.
//   CP.YARD               the one yard plan: house front wall on Y = 0 (house behind it, Y < 0), door, step, window, puddle outline, fence, forest edge
//   CP.TRAILS             walked paths in WALKING order (prints.mjs trail() turns the toes by itself): toWindow (17: it walked window -> forest), nina23 + it23 (door -> forest, side by side, same steps, same side of the puddle)
// RULE OF THE FILM: its toes point to where it CAME FROM. Nina's toes point where she GOES. Never type a print's direction by hand: use trail() / the walking direction.
// GEOGRAPHY: forest seen in ROOTS / GIANT / ABOVE: its trail came from SCREEN LEFT to SCREEN RIGHT, toes LEFT, it stands on the RIGHT. Room: Nina's bed under the window; the blue door is opposite, behind the camera of SLEEP / SHADOWS.
// CAPTIONS sit at y 150-420: no face there (crowns from y 440). Nothing important below y 1640 or right of x 960 below y 900 (TikTok's buttons).
export const KS = 1080 / 756;
export const key = (x, y) => [KS * x, KS * y];
const V = (set, shots, what, people = {}, more = {}) => ({ set, shots, what, people, ...more });
export const VIEWS = {
  ROOTS: V("forest", "1 11 12A", "key-i1-v3, SAME camera in 1 and 11: giant roots like walls left and right, a deep opening of blue-green night between them, free wet mud floor in front with the row of prints", { hunter: [385, 985, 165], it: [610, 700, 440] }, { ground: 1500, prints: [1520, 1640], itFeet: [[800, 1450], [930, 1500]] }),
  PRINTLOW: V("forest", "2 15B", "the mud from very low and near: horizon of roots at y 640, wet ground in front; a foot 560 px long comes down in it", {}, { ground: 640 }),
  TREEDAY: V("forest", "3 4A", "strong green day, sun spots: the biggest tree at the right (trunk x 700-1080), its crown closes the top; he stands left and looks up", { hunter: [330, 960, 215] }, { armFrom: [860, 330], gunAt: [560, 760], ground: 1760 }),
  LEAVES: V("forest", "4B 6B", "up in the crown, near: big leaves frame a black hole; in it only its mouth, its two points, throat light", { it: [540, 900, 760] }, { hole: [540, 900, 330, 470] }),
  CLEAR: V("forest", "5 7", "a small clearing by day, full figure, the SAME camera in 5 and three times in 7: what lies at his feet grows", { hunter: [430, 600, 165] }, { ground: 1640, birds: [690, 1600] }),
  GIANT: V("forest", "9", "between two root walls higher than he is, night: he comes toward us with the lantern; big wet frogs on a root in front; moss smokes behind him", { hunter: [540, 860, 130] }, { ground: 1420, frogs: [[230, 1500, 190], [560, 1590, 150], [850, 1490, 170]] }),
  ABOVE: V("forest", "10", "from high above, straight down: mud path between crowns and roots from left to right; world 2600 px wide, the camera travels right with him", { hunter: [300, 960, 95] }, { trailY: 1010, itAt: [2240, 960], width: 2600 }),
  BIG: V("forest", "12B", "creature-big-v1 (stance and arms, NOT the feet): whole, coming at us low over planted arms, the roots left and right, mud with pools", { it: [540, 760, 470] }, { ground: 1560 }),
  FACE: V("forest", "12C", "creature-face-v2: only its head and shoulders; behind it dark trunks", { it: [540, 900, 1050] }),
  FALL: V("forest", "13", "very dark: he on his back at the lower left, gun up toward the right, lantern tipped over near his feet; upper right only the burning hair", { hunter: [260, 1330, 230], it: [760, 720, 420] }, { ground: 1560 }),
  EYES: V("forest", "14", "almost black: his eyes, brow and nose over the tiny flame of the lantern", { hunter: [540, 960, 760] }, { flame: [540, 1480] }),
  SEARCH: V("forest", "15A", "he on hands and knees with the lantern, low camera, mud in front, black roots behind", { hunter: [520, 900, 230] }, { ground: 1480 }),
  TOES: V("forest", "16", "one big smoking print in front (toes point to UPPER LEFT, away from us into the dark), his face low over it behind it", { hunter: [600, 830, 420] }, { print: [430, 1400] }),
  YARD: V("house", "6A 17", "from the edge of the trees across the mud yard to the small clay house: blue door in the middle, Nina's window LEFT of it on the screen, palm roof, black trees behind; 6A evening, 17 first rain", { hunter6: [330, 820, 200], nina6: [610, 1010, 165], hunter17: [760, 980, 250] }, {}),
  FENCE: V("house", "8", "low fence at the side of the yard, evening; the heap beside the path as high as he is; the first big tree hangs over it", { hunter: [300, 720, 215], nina: [790, 1090, 170] }, { heap: [560, 1560, 520, 760], fenceY: 1300, ground: 1600 }),
  TREES: V("house", "19A 24", "from the yard into the black wall of trees: one dark way in, in the middle; 19A rain, 24 pale morning", { hunter19: [420, 760, 220] }, { mouth: [540, 700] }),
  YARDTOP: V("house", "19B 23", "key-i7: high over the door, looking out over the yard to the trees; SAME camera in both; door + step at the bottom, one bean-shaped puddle", { hunter: [540, 1555, 105] }, {}),
  BED: V("house", "18", "inside, near: Nina's low bed under the window, candle light, rain on the pane", { nina: [600, 960, 300], hunter: [400, 760, 300] }, { bedTop: 1290 }),
  SLEEP: V("house", "20", "on the floor beside the bed, his back against the wall under the window sill: his sleeping face, very big, mouth shut", { hunter: [540, 960, 560] }, {}),
  FEET: V("house", "21A", "floor height: the bed's edge and its legs in front, boards; under the bed we see him sitting asleep on the other side; two small bare feet come down in front", { hunter: [760, 1250, 150] }, { bedUnder: 900, floor: 1500, feet: [400, 1490] }),
  SHADOWS: V("house", "21B", "the wall over his sleeping head: a warm orange field of door light on it with two shadows; he small at the bottom", { hunter: [330, 1400, 240] }, { light: [170, 440, 960, 1290], small: [420, 1240], tall: [700, 1240] }),
  MORNING: V("house", "22", "the room from the bed to the open blue door: empty bed in front, blanket hangs down, he starts up at the left, pale pink light through the door", { hunter: [280, 900, 230] }, { door: [600, 520, 900, 1330], bed: [330, 1180, 1080, 1640] }),
};
export const push = (z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `translate(${(px * (1 - z) + dx).toFixed(2)} ${(py * (1 - z) + dy).toFixed(2)}) scale(${z.toFixed(4)})`;

// ---- ground camera
const R = Math.PI / 180;
export function cam({ C, pitch = 0, yaw = 0, F = 1100, cx = 540, cy = 960 }) {   // pitch down +, yaw 0 looks along +Y, 180 along -Y
  const cp = Math.cos(pitch * R), sp = Math.sin(pitch * R), cw = Math.cos(yaw * R), sw = Math.sin(yaw * R);
  const project = ([X, Y, Z = 0]) => { const a = X - C[0], b = Y - C[1], h = Z - C[2], x = a * cw - b * sw, d = a * sw + b * cw, z = Math.max(0.05, d * cp - h * sp), up = h * cp + d * sp; return { x: cx + F * x / z, y: cy - F * up / z, s: F / z, z }; };
  return { C, pitch, yaw, F, project, poly: (P) => P.map((p) => { const q = project(p); return [q.x, q.y]; }) };
}
export const CAMS = {
  ROOTS: { C: [0, -4.6, 2.7], pitch: 15, F: 1500, cy: 1130 },            // mud floor: its row of prints on Y 0.0 .. 0.5, his knee on Y 0.55, its feet Y 0.8 .. 1.3
  PRINTLOW: { C: [0, -1.5, 0.62], pitch: 14, F: 1250, cy: 940 },
  TOES: { C: [0, -1.55, 0.95], pitch: 30, F: 2300, cy: 1330 },
  YARD: { C: [0.5, 13.2, 2.4], pitch: 6, yaw: 180, F: 1560, cy: 1000 },
  YARDTOP: { C: [0.36, -2.0, 7.0], pitch: 43, F: 1400, cy: 930 },             // higher and steeper: far prints stay readable, both trails clear
  TREES: { C: [1.0, 3.9, 1.7], pitch: 14, F: 1250, cy: 960 },
};
// ---- the yard (metres)
const bean = (x, y, rx, ry) => Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 2 * Math.PI, k = 1 - 0.3 * Math.exp(-(((a - 1.5 * Math.PI) / 0.5) ** 2)) + 0.06 * Math.sin(3 * a + 1); return [x + rx * k * Math.cos(a), y + ry * k * Math.sin(a) + 0.12 * rx * Math.cos(2 * a), 0]; });
export const YARD = { wallY: 0, house: [-4.2, 4.6], door: { x0: -0.55, x1: 0.55, h: 2.05 }, step: { x0: -1.0, x1: 1.0, y1: 0.85, h: 0.16 }, window: { x0: 1.9, x1: 3.1, z0: 1.0, z1: 1.95 }, puddle: bean(-0.8, 5.2, 1.4, 0.95), fence: { y: 11.4, gap: [-0.4, 2.6], h: 0.95, x: [-7, 8] }, forest: 12.6, firstTree: [-3.6, 12.4] };
export const TRAILS = {
  toWindow: [[2.5, 0.45], [2.35, 2.2], [1.7, 4.6], [1.25, 7.2], [1.1, 9.8], [1.0, 12.8], [0.8, 16]],
  nina23: [[0.02, 1.25], [0.4, 2.8], [0.92, 4.3], [1.08, 5.5], [0.98, 7.2], [0.72, 9.4], [0.62, 11.6], [0.6, 16]],
  it23: [[0.72, 1.25], [1.1, 2.8], [1.62, 4.3], [1.78, 5.5], [1.68, 7.2], [1.5, 9.4], [1.38, 11.6], [1.36, 16]],
};
