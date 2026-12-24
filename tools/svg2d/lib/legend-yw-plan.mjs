// The empty seat (year walk, Sweden): THE PLAN every part shares: which framing shows what, who is where (screen px), which shot uses it. Director, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as YP from "./legend-yw-plan.mjs";
//   YP.key(x, y)          a point of a key picture (design/ref/*.jpg, 756 x 1344) -> screen px (x 1.4286)
//   YP.VIEWS[name]        { set, shots, what, people: { who: [x, y, k] }, ...numbers }   x, y = HEAD CENTRE in screen px; k = px per head height (crown to chin, without cap / scarf).
//   YP.seat(view, u)      a place on the LAST BENCH in the views BENCH and CUT -> [x, y, k]; u = SEATS.night.baker ... (a number, so people can slide)
//   YP.SEATS.night / .day  { baker, teacher, grandma, ringer, gap }   u of each person: night = full bench, no gap; day = after they moved over (gap = Elin's place, exactly one child wide)
//   YP.slide(who, v)      0..1 -> u between night and day (shot 23)
//   YP.push(z, [px, py], dx, dy)  -> transform string for a push about a point. Sets draw 120 px past every frame edge.
// ONE GEOGRAPHY: the church door is at the WEST end, the altar at the EAST. Everybody on the benches faces the altar, so their BACKS are to the door. From the door, left to right: BAKER, TEACHER, (GAP), GRANDMA, then the wooden POST, half behind it the BELL RINGER.
//   BENCH looks from the door over the last bench (backs near us, the altar far). CUT looks from the side: door LEFT, altar RIGHT; the last bench runs away from us, up and to the left: ringer nearest, then Grandma, gap, teacher, baker farthest.
//   THE BENCHES HAVE NO BACKREST (old plank benches on trestles), so we see coats, apron bows and the seat itself. The floor and the people are seen a little from above.
//   Outside, seen from the wood: church in the clearing, the door faces us; Elin at the keyhole looks to screen RIGHT in the views DOOR, RING and SIGH (the door is on the right side).
//   Kitchen: bed LEFT, stove + armchair RIGHT, house door in the back wall between them.
// CAPTIONS sit at y 150-420: no face there (crowns from y 440). Nothing important below y 1640 or right of x 960 below y 900 (TikTok's buttons).
export const KS = 1080 / 756;
export const key = (x, y) => [KS * x, KS * y];
const lerp = (a, b, u) => a + (b - a) * u, V = (set, shots, what, people = {}, more = {}) => ({ set, shots, what, people, ...more });
export const SEATS = { night: { baker: 0, teacher: 1, grandma: 2, ringer: 3, gap: null }, day: { baker: -0.24, teacher: 0.66, gap: 1.62, grandma: 2.52, ringer: 3.24 } };
export const slide = (who, v) => lerp(SEATS.night[who], SEATS.day[who], v);
const LINE = { BENCH: (u) => [185 + 238 * u, 850, 225], CUT: (u) => [505 + 80 * u, 720 + 96 * u, 142 + 4 * u] };
const SIZE = { baker: 1.06, teacher: 1, grandma: 0.98, ringer: 0.84, axel: 0.84 }, DROP = { baker: -0.1, teacher: -0.05, grandma: 0.12, ringer: 0.62, axel: 0.72 };   // hh of the seat: how much lower a small person's head sits
export const seat = (view, u, who = "teacher") => { const [x, y, k] = LINE[view](u); return [x, y + DROP[who] * k, k * SIZE[who]]; };
export const VIEWS = {
  // ---------------------------------------------------------------- the church
  CUT: V("church", "1 32", "key-I1: the church cut open like a doll's house, THE SAME CAMERA in the first and the last shot. Left x 0-360 outside, cut wall + door x 360-440, right inside: four plank benches one behind the other, chandelier, painted ceiling, roof with snow, a strip of snow and earth under the floor", { elin: [215, 905, 158] }, { wall: [360, 440], keyhole: [398, 925], ring: [380, 1010], floor: 1440, ground: 1470, rows: 218 /* px to the right per bench */, roof: 430, post: [805, 850] }),
  BENCH: V("church", "3B 13 15 18 21 23 29A 30 31", "from the door over the last bench: four backs, near; the plank seat between them; behind them two or three more rows, smaller, higher in the picture, then altar and window. The post right of Grandma. With a KEYHOLE MASK in 13, 15, 18 (YC.keymask)", {}, { seatY: 1450 /* top edge of the plank */, seatD: 60, floor: 1760, post: [925, 1050], rows: [[1.0, 0], [0.7, -190], [0.52, -300]] /* scale, dy of the rows in front */, mask: { x: 540, y: 880, r: 465, slot: [330, 1700] } }),
  FACE: V("church", "16 17A 19A", "one face of the dead, very near, over his own back; behind it only the dark church with a few green flames far away", { who: [540, 930, 620] }),
  INHOLE: V("church", "2", "the inside of the door, very near: old planks, a big iron lock plate, the KEYHOLE as big as a head with Elin's living eye in it (skin, lashes, blue moonlight behind); a grey ear comes in from the right", { ear: [800, 940, 1000] }, { hole: [430, 900, 118, 360] /* x, y of the round part, its radius, total height */ }),
  DOOR: V("church", "3A 17B 19B 22", "outside at the door, near, from the side: red-brown boards and the plank door at the right, seen at a slant; snow and blue wood at the left; Elin's face to the keyhole", { elin: [400, 900, 400] }, { doorX: 700, keyhole: [728, 950], ring: [800, 1210] }),
  RING: V("church", "14 25", "outside, very near and straight on: the iron ring (big as a plate) on the door, the keyhole above it; her hand in the red mitten on it (14), the mitten alone, frozen stiff (25)", {}, { ring: [540, 1010, 205], keyhole: [540, 560] }),
  SIGH: V("church", "20", "very near, from the side: her mouth and nose at the left, the keyhole in its iron plate at the right, seen at a slant; one white breath goes from one to the other", { elin: [215, 830, 900] }, { keyhole: [850, 1040] }),
  SEAT: V("church", "24", "the empty place, very big, a little from above: worn wood with frost, coat tails left and right, a grey hand wipes and pats", {}, { plank: [1010, 1330], gap: [250, 830] }),
  DOORWAY: V("church", "29B", "from the benches back to the open door, morning: gold light outside, Elin stands in it, Axel holds her bare hand", { elin: [560, 840, 300], axel: [370, 1090, 255] }, { door: [330, 430, 800, 1700] }),
  // ---------------------------------------------------------------- outside
  FAR: V("wood", "12", "the church at the edge of the wood at midnight: small, all windows green, smooth snow without one footprint; Elin from behind, small", { elin: [300, 1210, 150] }, { church: [600, 900, 620] }),
  FRONT: V("wood", "28A", "morning, in front of the church door: sun on snow, sledge, the boy pulls the door open", { axel: [610, 1010, 250], elin: [285, 870, 285] }, { door: [600, 470, 960, 1560], ring: [660, 1080] }),
  PATH: V("wood", "6 7A", "a white path between black firs, moon; she comes towards us; the smooth snow left of the path is the hunting ground", { elin: [600, 850, 215] }, { horizon: 640, saw: [[300, 760], [250, 1330]] /* its way through the snow, back to front */, youngFir: [255, 1010] }),
  CIRCLE: V("wood", "7B", "the clearing from high above, a little slanted: smooth blue snow, firs round the edge, she stands small in the middle, a line in the snow runs round her and closes", { elin: [540, 850, 105] }, { ring: [540, 1080, 395, 270] }),
  BURST: V("wood", "8 11A", "the snow bursts: the sow comes up at the right, huge, head over the girl; the girl from 3/4 behind at the left", { elin: [215, 1130, 235] }, { snow: 1370, sow: [560, 900, 640] /* snout tip x, y; px from snout tip to ear root */ }),
  SNOUT: V("wood", "9 10A", "key-I2: very near: the girl's profile at the left, one hand of clear air, the snout and the split mouth from the right", { elin: [255, 960, 430] }, { sow: [540, 960, 900] }),
  EYES: V("wood", "10B 11B", "the girl alone, near, from the front, wood and moon behind her", { elin: [540, 900, 520] }),
  // ---------------------------------------------------------------- the kitchen
  BED: V("home", "4 26", "Axel's painted blue bench bed, Elin sits on its edge; cap on the bedpost; blue window behind them (gold in 26)", { axel: [330, 930, 290], elin: [745, 800, 285] }, { bedTop: 1300, post: [955, 760], cap: [955, 790], window: [560, 560] }),
  STOVE: V("home", "5", "Grandma in her armchair by the white corner stove, near; Elin's back and shoulder at the left edge; the bed only guessed behind her", { grandma: [640, 830, 330], elin: [150, 1010, 330] }, { stove: [860, 1060] }),
  HOMEDOOR: V("home", "27", "morning: the two hugging, near, low; behind them, small and clear, the open house door with sun and snow, Grandma in it", { axel: [345, 1190, 290], elin: [560, 1090, 300], grandma: [800, 700, 128] }, { door: [660, 470, 945, 1210] }),
};
export const push = (z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `translate(${(px * (1 - z) + dx).toFixed(2)} ${(py * (1 - z) + dy).toFixed(2)}) scale(${z.toFixed(4)})`;
