// Nobody touches her neck: THE PLAN every part shares: which framing shows what, who is where (screen px), which shot uses it. Director, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as GP from "./legend-gb-plan.mjs";
//   GP.key(x, y)          a point of a key picture (design/ref/*.jpg, 756 x 1344) -> screen px (x 1.4286). GP.KS.
//   GP.VIEWS[name]        { set, shots, what, people: { who: [x, y, k] }, ...numbers }   x, y = HEAD CENTRE in screen px; k = px per hh of that head (crown to chin, without hat).
//   GP.push(z, [px, py], dx, dy)  -> transform string for a push about a screen point. Sets draw 120 px past every frame edge, so pushes to 1.12 and drifts of 60 px show no border.
// THE ONE PICTURE: GP.HEAD = [540, 1010, 330]: her head between his two hands in shots 1, 2, 32, 33, 34: same place, same size, hands at GP.HANDL / GP.HANDR. In 1 we look from the FOOT END of the coffin, a little from above (as key-i1-v2): her head stands upright in the picture, face to us,
//   he bends over from behind the head end (his arms come from ABOVE), the mother sits at the right. The head rolls to SCREEN RIGHT: turn 0 -> 118, past the profile, too far; body and bow stay frontal. In 33 we look over his pillow at her BACK (his arms come from BELOW), the head turns the same way.
// ONE GEOGRAPHY: husband = SCREEN LEFT, mother = SCREEN RIGHT in 1-6 and 29; in the bedroom the door is left of the middle, the window right, the mother (we) in the bed at the bottom.
// HER EYES ARE NEVER SEEN BEFORE 24: in FRONT the upper part of her face lies under hanging hair and black shadow down to below the nose; only mouth, chin, bow, hands are lit.
// CAPTIONS sit at y 150-420: no face there (crowns from y 440). Nothing important below y 1640 or right of x 960 below y 900 (TikTok's buttons).
export const KS = 1080 / 756;
export const key = (x, y) => [KS * x, KS * y];
export const HEAD = [540, 1010, 330], HANDL = [388, 1030], HANDR = [692, 1030];
const V = (set, shots, what, people = {}, more = {}) => ({ set, shots, what, people, ...more });
export const VIEWS = {
  COFFIN: V("rooms", "1 2A", "key-i1-v2, nearer: open coffin from the foot end, white pillow with the hollow of her head, six candles, covered mirror left, snow window, small dark guests behind", { clara: HEAD, husband: [330, 548, 205], mother: [850, 660, 235] }, { bow: [540, 1300, 620], guestHand: [70, 860], pillow: [540, 1010, 760, 420] }),
  BOW: V("rooms", "2B 3", "very near on the bow: chin above, coffin edges left and right, candle light", { clara: [540, 720, 520] }, { bow: [540, 1190, 860] }),
  FACE: V("rooms", "4 5", "one face in candle light, dark log wall, the covered mirror or guests as shapes; shot 4: the bow and his thumb at the lower edge", { husband: [540, 800, 500], mother: [540, 900, 600] }, { bow: [540, 1660, 700] }),
  INSIDE: V("rooms", "6 30", "from inside the coffin straight up: four plank edges in perspective, white linen, the lid; ceiling beams (6) or grey sky with snow (30)", { husband: [330, 700, 250], mother: [760, 720, 240], sheriff: [540, 560, 250], girl: [800, 1010, 230] }, { open: [150, 430, 930, 1560], bow: [540, 1660, 620] }),
  HILL: V("outside", "7", "day: white wooden church up left, graves with wooden crosses, fence with a gate at the right, the valley; slow pan 320 px to the right", { mother: [250, 900, 150], husband: [470, 830, 172], girl: [1010, 890, 150] }, { ground: 1500, gate: [1010, 1250] }),
  EYE: V("rooms", "8A", "very near: the mother's face on the pillow, one eye opens, moonlight", { mother: [540, 960, 900] }),
  BED: V("rooms", "8B 9 12 27", "key-i2-v2: from the pillow over the iron foot rail to the plank door; stopped clock, chair with the black dress, snow window right, beams", { far: [500, 660, 165], near: [510, 610, 255], sit: [540, 830, 330] }, { rail: 1575, quilt: 1690, floorDoor: 1190, stepFeet: [1330, 1560], seat: 1540, fists: [[350, 1680], [730, 1680]] }),
  UNDER: V("rooms", "10", "under the quilt: weave from inside with moonlight through it, her eyes and one hand", { mother: [540, 1080, 620] }, { sinkTo: 9 }),
  STREET: V("outside", "11", "bright snow, wooden shop front with one big window, warm inside", { sheriff: [720, 700, 300], mother: [330, 900, 270] }, { window: [420, 560, 1000, 1180], inWindow: [[610, 830, 105], [780, 860, 98]] }),
  CRAWL: V("rooms", "13A", "from the side of the bed: Clara sits at the foot, back turned to the mother who comes on her knees; wall, window", { clara: [350, 800, 280], mother: [770, 880, 270] }, { bed: 1330 }),
  FRONT: V("rooms", "13B 14 17A 18 22", "Clara from the front, near: mouth, chin, bow, hands in the light, the mother behind her at the right; dark room", { clara: [470, 790, 420], mother: [800, 760, 270] }, { bow: [470, 1240, 520] }),
  NECK: V("rooms", "23", "very near: throat and bow, old hands left and right, almost black behind", { clara: [540, 560, 640] }, { bow: [540, 1200, 860], marks: [540, 1010, 420] }),
  BACK: V("rooms", "17B 19 21 24", "over the mother's shoulder at Clara's back on the bed edge; dark log wall, one candle low in front from 21 on", { clara: [540, 800, 380], mother: [905, 1180, 330] }, { shoulders: 1130, seat: 1640, candle: [230, 1560] }),
  LOVE: V("rooms", "25", "her turned face, near, two old hands", { clara: [540, 900, 540] }, { hands: [[250, 960], [830, 960]] }),
  WINDOW: V("rooms", "20", "the dark window from inside as a mirror: the mother's face in the glass, behind it the yellow scarf; through it the valley, the church with flowers, small lights", { mother: [400, 900, 380], clara: [745, 780, 330] }, { glass: [120, 470, 960, 1640], church: [640, 1420] }),
  SHOP: V("outside", "15 16", "a standing mirror fills the picture; in it husband and girl, behind them the shop window with snow light", { girl: [500, 950, 330], husband: [690, 690, 330], mother: [265, 800, 150] }, { mirror: [140, 440, 940, 1800], window: [170, 560, 430, 1130], throat: [500, 1200] }),
  SNOW: V("outside", "26", "from the open door into the blue hour: deep snow falling away to the lit church far down", { clara: [540, 760, 230], claraFar: [600, 900, 90] }, { ground: 1560 }),
  SHEET: V("rooms", "27", "near on the white sheet at sunrise, long shadows, dust in the light", {}, { scarf: [540, 1080, 620] }),
  STEPS: V("outside", "28", "morning: church door with flowers, five steps, village people left and right; the mother in front, half from behind, her fist with the yellow scarf up", { mother: [300, 1060, 290], girl: [650, 700, 175], husband: [815, 650, 180], sheriff: [960, 900, 220] }, { fist: [470, 640], steps: [420, 1010, 1010, 1500] }),
  EAR: V("outside", "29", "near: he bends down to her ear; between and behind them, small, two men with spades at the grave", { husband: [345, 840, 400], mother: [790, 1115, 380] }, { grave: [762, 712, 110] }),
  CELL: V("rooms", "31 32A", "brick, iron bed, moon stripes from a barred window; he lies in front (head sideways on the pillow at the lower left, body to the right under the blanket), she sits at the foot of the bed, back to us", { prisoner: [258, 1545, 292], clara: [690, 780, 270] }, { seat: 1390, bars: [560, 480, 900, 760] }),
  HANDS: V("rooms", "32B 33 34", "GP.HEAD again: dark cell, moon stripes on the wall, her back, his two arms from below", { clara: HEAD }, { shoulders: 1290 }),
};
export const push = (z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `translate(${(px * (1 - z) + dx).toFixed(2)} ${(py * (1 - z) + dy).toFixed(2)}) scale(${z.toFixed(4)})`;
