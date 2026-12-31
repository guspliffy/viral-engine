// Say "black" (the Karakoncolos): THE PLAN every part shares: which framing shows what, who is where (screen px), which shot uses it. Director, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as KP from "./legend-kk-plan.mjs";
//   KP.key(x, y)          a point of a key picture (design/ref/*.jpg, 756 x 1344) -> screen px (x 1.4286). KP.KS.
//   KP.VIEWS[name]        { set, shots, what, people: { who: [x, y, k] }, kara: [x, y, k], ...numbers }   x, y = HEAD CENTRE in screen px; k = px per hh of that head (crown of the skull to chin, without the hair's volume).
//                         kara: x, y = the point BETWEEN HER EYES of the creature's face, k = px from its skull top to its upper lip (the hanging jaw comes on top: about + .65 k)
//   KP.push(z, [px, py], dx, dy)  -> transform string for a push about a screen point. Sets draw 120 px past every frame edge, so pushes to 1.12 and drifts of 60 px show no border.
// ONE GEOGRAPHY. Lane: we look UP the lane, warm windows far behind; the dark GATE of her own house is at the END, SCREEN RIGHT side. Room (6, 21-29), seen from the front: window LEFT, fire = in front of the picture / on OUR side to the left (its light comes from low left), back wall with rug + copper pan, CHEST right, stool beside it.
//   In 21 (through the door gap) and 22 (from the side) we see the fire itself. HOME: the door is right of the one warm window.
// CAPTIONS sit at y 150-420: no eyes and no mouth there (crowns, fur, snow, beams may stand there). Nothing important below y 1640 or right of x 960 below y 900 (TikTok's buttons).
export const KS = 1080 / 756;
export const key = (x, y) => [KS * x, KS * y];
const V = (set, shots, what, people = {}, more = {}) => ({ set, shots, what, people, ...more });
export const VIEWS = {
  FRONT: V("lane", "1 8 9 10", "key-i1: Gul from the front, near, the creature bent over her; behind: deep snow lane going back and up, two small houses with warm windows LEFT of her (y 1130-1280), dark hill, night sky, snow wall and fence", { gul: [578, 1250, 540] }, { kara: [470, 540, 370], horizon: 1180 }),
  FACES: V("lane", "2 5 7 11", "close two-shots in the lane: only soft dark houses, one or two warm windows, snow on a wall; quiet behind the heads", { gul: [330, 1190, 430] }, { kara: [690, 760, 400], horizon: 1250 }),
  EYES: V("lane", "3", "very near on Gul: hardly any set, dark blue night, two blurred warm windows", { gul: [540, 1080, 760] }, { horizon: 1300 }),
  POINT: V("lane", "5B", "Gul and the creature from the knees up, side by side, both point to the RIGHT at a dark gate far down the lane", { gul: [330, 1010, 230] }, { kara: [600, 700, 230], gate: [905, 1010, 150], horizon: 1150 }),
  LANE6: V("lane", "6A 6C", "the lane alone, behind the comb: windows on both sides; the shutters close and the lights go out one after the other (o.dark 0..1)", {}, { horizon: 1050 }),
  RUN: V("lane", "12", "the lane from the front, houses left and right, their snowy roofs high above; she runs toward us, it jumps from roof to roof above her", { gul: [540, 1120, 200] }, { roofs: [[120, 640], [540, 560], [930, 660]], horizon: 1000 }),
  CORNER: V("lane", "13 14", "a house corner: stone wall and wide roof edge RIGHT half, dark under the roof; deep snow; Gul stands left", { gul: [250, 1130, 260] }, { bent: [760, 1230, 200], eave: 470, corner: 560, floor: 1600 }),
  WHITE: V("storm", "15 16 17", "white-out: only driving snow, at 17 a pile of firewood with a snow cap (top edge y 1010) that she hides behind (we are on HER side: she sits in front of it, back against the logs)", { gul: [540, 1050, 470] }, { pileTop: 860 }),
  OVER: V("storm", "18", "low, from Gul's side: the wood pile across the picture, top edge y 1010; behind it the tall shape bends over; Gul crouched under it at the bottom", { gul: [420, 1420, 330], shape: [590, 640, 300] }, { pileTop: 1010 }),
  TEARS: V("storm", "19", "very near on her eyes behind her hands; behind her a small dim light goes away and out", { gul: [470, 1080, 700] }, { light: [860, 560] }),
  HOUSE: V("home", "20A", "the dark gate open, the house: stone below, wood above, ONE warm window left, door right with a line of light; she runs to it, back to us", { gul: [430, 1230, 190] }, { gate: [130, 950], win: [330, 800], door: [660, 620, 900, 1290], floor: 1330 }),
  PRINTS: V("home", "20B", "from above on the snow in front of the door step (step at the TOP of the picture, warm light falls from it): big footprints come OUT of the door toward us, half filled with new snow; her small boots run the other way, up, into them", {}, { step: 420, prints: [[430, 640], [650, 800], [420, 1000], [660, 1190], [430, 1400], [650, 1610]] }),
  GAP: V("room", "21", "through the door that is a finger open (dark wood left and right, gap x 330-750): gold: the red shawl from behind in front of the open fire", { shawl: [545, 900, 250] }, { gap: [330, 750], hearth: [350, 640, 760, 1240], floor: 1380 }),
  FIRESIDE: V("room", "22", "the low room from the side: fire at the LEFT (x 0-330), the shawl on a pillow in front of it, back 3/4 to us, Gul drops down at the right, chest far right", { gul: [760, 1090, 250], shawl: [400, 900, 270] }, { hearth: [-60, 620, 330, 1380], floor: 1560 }),
  WALL: V("room", "23 25", "Gul faces us, leaning back against the red shawl (big, it fills the middle, no face, its top out of the light); the plaster wall at the RIGHT carries their two big shadows (x 640-1060, y 430-1050)", { gul: [430, 1270, 330] }, { shawl: [440, 760, 420], shadow: { small: [760, 930, 170], big: [860, 620, 250] } }),
  NEAR: V("room", "24 25", "very near on Gul's sleepy face; behind her only red cloth with flowers", { gul: [540, 1090, 640] }, {}),
  RISE: V("room", "26", "Gul at the lower edge, only hair and eyes; above her the comb rises in the grey hand, behind it the chest, shut", { gul: [500, 1500, 470] }, { comb: [560, 830], chest: [790, 1080, 330] }),
  WINDOW: V("room", "27", "the small window near (x 180-900, y 480-1180), snow drives past, far out one tiny yellow light swings; Gul's cheek and eye at the lower right edge, looking at it", { gul: [880, 1500, 560] }, { win: [180, 480, 900, 1180], light: [500, 860] }),
  FIRE: V("room", "28 29", "key-i6: SAME camera, SAME places as FRONT: window left (x 0-175 key-px = 0-250, y 330-980), copper pan (52,860 key), rug (110-240,730-1020 key), beams above, chest right (620-756,1010-1190 key)", { gul: [578, 1250, 540] }, { kara: [470, 540, 370], win: [0, 440, 175, 930] }),
  DAY: V("room", "6B", "the same room as FIRE this morning, wider: window left with sun, fire lit, the mother in the red shawl kneels at the chest right of the middle and pushes the comb in", { mother: [470, 830, 210] }, { chest: [690, 1180, 330], floor: 1450 }),
};
export const push = (z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `translate(${(px * (1 - z) + dx).toFixed(2)} ${(py * (1 - z) + dy).toFixed(2)}) scale(${z.toFixed(4)})`;
