// The doll in the hut: THE PLAN every part shares: which framing shows what, who is where (screen px), which shot uses it. Director, 23 Dec 2026.
// ============================== USAGE ==============================
//   import * as TP from "./legend-tu-plan.mjs";
//   TP.key(x, y)          a point of a key picture (design/ref/*.jpg, 756 x 1344) -> screen px (x 1.4286). TP.KS.
//   TP.VIEWS[name]        { set, shots, what, people: { who: [x, y, k] }, ...numbers }   x, y = HEAD CENTRE in screen px; k = px per hh of that head (crown to chin, without hat).
//   TP.push(z, [px, py], dx, dy)  -> transform string for a push about a screen point. Sets draw 120 px past every frame edge, so pushes to 1.12 and drifts of 60 px show no border.
// ONE GEOGRAPHY (TABLE camera): MASTER = SCREEN LEFT, SECOND MAN = SCREEN RIGHT, she (or the boy) between them behind the table; the boy's own seat is on OUR side of the table. Behind them: log wall, cheese shelf, lamp hanging right of the middle, hearth at the right edge, window at the left edge.
// SHE GROWS: head k stays about 1 to 1.35 of a man's; it is her body, neck and arms that get longer (stage 1 sits as tall as the men, 4 fills the room).
// CAPTIONS sit at y 150-420: no face there (crowns from y 440, her bent neck and beams may stand there). Nothing important below y 1640 or right of x 960 below y 900 (TikTok's buttons).
export const KS = 1080 / 756;
export const key = (x, y) => [KS * x, KS * y];
const V = (set, shots, what, people = {}, more = {}) => ({ set, shots, what, people, ...more });
export const VIEWS = {
  TABLE: V("hut", "1 11 16 20 32", "key-I1: everybody behind the long table, the SAME camera every time; shelf with cheeses (full 1, half 11, empty 16 20 32), lamp, tally marks on the beam", { master: [236, 690, 285], second: [845, 700, 285], mid: [540, 650, 300] }, { tableBack: 1450, tableEdge: 1810, lamp: [825, 380] }),
  BOY: V("hut", "2 22", "over the table at the boy: log wall with the foot of the loft ladder behind him, room for two big shadows on the wall; table in front", { boy: [540, 830, 500] }, { tableBack: 1390 }),
  WALL: V("hut", "3 5 6 21 33", "very near faces: only big log wall, one beam above, a bit of warm lamp glow; quiet, out of the way, never flat", { doll: [560, 860, 740] }),
  BOWL: V("hut", "4 14A", "near the table top: an empty bowl in the middle, the pot right behind it, wall above", { doll: [540, 730, 400] }, { tableBack: 1190, bowl: [560, 1420, 210], pot: [860, 1230, 190] }),
  BREAD: V("hut", "7", "the table corner from the side: the boy left, she right, table edge between them low", { boy: [235, 900, 390], doll: [770, 800, 470] }, { tableBack: 1420 }),
  ROOM: V("hut", "9", "the room without the table: wall, shelf, floor boards; three figures from the head to the knees", { master: [215, 800, 250], doll: [540, 740, 270], second: [865, 800, 250] }, { floor: 1560 }),
  LOFT: V("hut", "10A", "in the loft, very low: dark floor boards from the front, one wide gap with moonlight coming up through it; the boy lies on his belly and looks down through the gap", { boy: [540, 900, 560] }, { gap: 1290 }),
  TOP: V("hut", "10B", "straight down through the gap: two dark boards left and right of the picture (150 px each), between them the hut floor far below in a square of moonlight with window bars", {}, { floorBox: [150, 0, 930, 1920], spot: [540, 1010] }),
  SEW: V("hut", "12", "table corner at night under the lamp: her straw arm lies across the table, the boy bent over it, her head over his neck", { boy: [330, 1080, 400], doll: [680, 640, 520] }, { tableBack: 1500, lamp: [180, 520] }),
  UP: V("hut", "14B", "low camera, looking up into the roof: beams, rafters, dark planks; she hangs head down from the middle beam", { doll: [580, 800, 430], master: [330, 1330, 380] }, { beam: 330 }),
  HEARTH: V("hut", "15 19", "the big stone hearth from the front: opening x 220-860, y 640-1430, kettle on its arm swung to the left, mantel, beams above", { doll: [540, 1010, 330] }, { open: [220, 640, 860, 1430], floor: 1500 }),
  BACKS: V("hut", "17", "out of the hearth: we lie in the ashes. In front, big and dark, the stone frame and a heap of ash; behind it the room in lamp light: three backs at the table, laughing", { master: [250, 860, 250], boy: [540, 930, 225], second: [830, 870, 250] }, { ash: 1330, eyes: [[415, 1530], [665, 1530]] }),
  FREEZE: V("hut", "18", "the three from the front, near, very still; behind them only the black mouth of the hearth", { master: [215, 960, 340], boy: [540, 1130, 320], second: [865, 960, 340] }, { eyes: [[455, 640], [625, 640]], tableBack: 1560 }),
  RUNG: V("hut", "23", "the loft ladder, near: rungs across the picture, pale dawn from the right", { boy: [760, 560, 260] }, { rung: 1290, foot: [450, 1230] }),
  DOORWALL: V("hut", "24A 26", "log wall with the plank door at the right (24A: x 700-1010) ; 26 is the same wall straight on, door behind them in the middle (o.door: \"mid\")", { boy: [215, 1010, 200], second: [410, 800, 225], master: [640, 780, 225] }, { floor: 1640 }),
  GAP: V("hut", "24B", "at the door, near: the door edge at x 700, a finger wide open, one line of gold sun from top to bottom; it falls on three faces, one over the other", { master: [420, 620, 330], second: [470, 980, 310], boy: [430, 1310, 280] }, { slit: 720, bolt: [800, 1130] }),
  DARK: V("hut", "25", "from the door back into the dark room: beams above, the table and the dead hearth only guessed; she rises in the middle until her neck bends under the beams", { doll: [540, 620, 400], master: [215, 1400, 300], boy: [540, 1500, 270], second: [865, 1400, 300] }, { floor: 1700 }),
  DOORSIDE: V("hut", "27", "key-I5: the door at the left with a line of sun, she over the boy, beams; four arms come in from the right", { boy: [540, 1230, 190], doll: [430, 760, 520] }, { floor: 1720 }),
  DOORFRONT: V("hut", "28 29", "the door straight on, x 330-750, y 520-1560: opens to the outside (bright path, slope, peaks); 29 it slams, the wooden bolt goes over", { master: [215, 830, 290], boy: [540, 1000, 215], second: [865, 830, 290] }, { door: [330, 520, 750, 1560], bolt: [540, 1090], floor: 1560 }),
  GABLE: V("yard", "8B", "outside at night: the hut's gable with one small lit window, three faces in it; the steep slope with cows and bells below, moon", { master: [385, 900, 200], boy: [540, 960, 180], second: [695, 905, 200] }, { win: [260, 720, 820, 1130] }),
  GORGE: V("yard", "13", "straight down over the edge: rock walls run together, white water far below", { doll: [540, 760, 250] }, { water: [560, 1290] }),
  PATH: V("yard", "30", "morning: the hut on the steep slope behind (upper right, its door x 700-790 y 560-720), the path comes down to us, cows with bells, peaks", { boy: [430, 880, 250] }, { hut: [745, 560] }),
  PATH2: V("yard", "31", "the same path nearer: the boy big in front, the small hut behind him between his ear and the edge", { boy: [430, 960, 470] }, { hut: [800, 700] }),
};
export const push = (z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `translate(${(px * (1 - z) + dx).toFixed(2)} ${(py * (1 - z) + dy).toFixed(2)}) scale(${z.toFixed(4)})`;
