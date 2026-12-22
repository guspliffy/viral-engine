// The Red Envelope: THE PLAN every part shares: which framing shows what, who stands where (screen px), which shot uses it. Director, 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as RP from "./legend-re-plan.mjs";
//   RP.key(x, y)          a point of a key picture (design/ref/key-*.jpg, 676 x 1200) -> screen px. The keys are shown at 0.86, standing on the bottom edge, so the caption band (y 150-420) stays free above the heads.
//   RP.KS                 1.374 = screen px per key px.
//   RP.VIEWS[name]        { shots, what, set: "home" | "lane", people: { who: [x, y, k] } }   x, y = HEAD CENTRE in screen px, k = px per hh of that person (hh = crown of the hair without a bun, to the chin).
//   RP.push(z, [px, py])  -> transform string for a push about a screen point: <g transform="${RP.push(1.06, [540, 1000])}">. Sets draw 120 px past every frame edge, so pushes up to 1.12 and drifts of 60 px show no border.
//   RP.T0[shot]           rough start time (1x s); timing.json replaces it.
// CAPTIONS sit at y 150-420. Faces: crown at y >= 440, face centre >= 560. Nothing important below y 1640 (TikTok's own buttons) or right of x 960 below y 900.
export const KS = 1.374;
export const key = (x, y) => [75.6 + KS * x, 268.8 + KS * y];
const K = (x, y, h) => [...key(x, y).map(Math.round), Math.round(KS * h)];
export const VIEWS = {
  // ---- the lane (shots 1-10)
  STREET: { set: "lane", shots: "1, 3", what: "key-I1b: down the lantern lane, moon right. Jun crouches big in front, Mei leans over his shoulder", people: { mei: K(345, 315, 300), jun: K(480, 590, 380) } },
  CRACK: { set: "lane", shots: "2", what: "very close: his palm big in front; behind it, out of the light, a dark shop front whose door stands open a hand: three pairs of eyes, one above the other, warm slit of light", people: {} },
  DOORS: { set: "lane", shots: "4", what: "square on the family's double doors flying open, warm light on the stones; Jun on the left, half turned to them, the parents run out to him", people: { jun: [250, 830, 215], mother: [620, 860, 200], father: [840, 800, 205] } },
  SHRINE: { set: "lane", shots: "5b, 6", what: "the open doorway fills the picture: warm room, Mei on a chair in the middle, one glove held out to us, fire bowl at her feet right, paper house + small red shoes beside it; the parents stand aside left and right", people: { mei: [540, 800, 250], mother: [180, 760, 215], father: [905, 720, 220] } },
  BOWL: { set: "lane", shots: "6b", what: "close on the fire bowl: the paper house curls up in flames, sparks climb past Mei's painted face above", people: { mei: [600, 700, 420] } },
  LANETWO: { set: "lane", shots: "5a, 7, 8, 9, 10a", what: "chest-up in front of the lit doorway (warm side right, lane left): Jun left facing right, the mother right facing left", people: { jun: [330, 860, 330], mother: [770, 890, 315] } },
  WALKOFF: { set: "lane", shots: "10b", what: "from behind, close at his hip: his fist as he walks away down the lane, lanterns ahead", people: {} },
  // ---- the home (shots 11-35)
  GAP: { set: "home", shots: "11, 13b", what: "floor level INSIDE the room, right at the door's foot: the gap (4 cm, blue moonlight) and the red paper corner big in front bottom; far behind at the table Lin and Jun, small and warm in the lamp light", people: { lin: [360, 760, 150], jun: [690, 700, 155] } },
  TWO: { set: "home", shots: "12, 26", what: "key-I6: window left, shelf above, lamp table middle, door right, mat in front. Jun on one knee left; right the woman: Lin in 12, Mei in 26 (Lin then stands behind the table). SAME camera", people: { jun: K(110, 588, 145), woman: K(518, 262, 168), linBehind: K(222, 278, 142) } },
  HUG: { set: "home", shots: "15, 16", what: "key-I4: the couple big in front left, behind them the back wall, ceiling beams and the door right; table with the lamp bottom right. 15 = the same, pushed in on the couple", people: { jun: K(160, 605, 160), lin: K(215, 715, 155), mei: K(405, 160, 170) } },
  LAMPSIDE: { set: "home", shots: "14b, 17, 18, 21, 22, 28a", what: "very close at the lamp: table top and lamp soft behind, hands and arms fill the picture", people: {} },
  FACE: { set: "home", shots: "13a, 14a, 19, 23, 24, 25, 28b, 30", what: "faces, chest-up, back wall with the shelf corner behind, lamp glow from the right", people: { one: [540, 900, 460], left: [330, 900, 380], right: [760, 860, 380] } },
  MEICLOSE: { set: "home", shots: "20, 27, 33a", what: "Mei's painted face fills the picture, dark wall behind", people: { mei: [540, 960, 640] } },
  EXIT: { set: "home", shots: "29, 31, 32", what: "toward the door (right half), the way to it on the floor, lamp glow from the left", people: { mei: [690, 720, 215], jun: [430, 780, 205], mother: [800, 740, 205], lin: [190, 800, 205] } },
  FLOOR: { set: "home", shots: "33b", what: "down on the boards: the ring falls, spins, lies still between ash scraps, moonlight", people: {} },
  BACK: { set: "home", shots: "34", what: "his back to us, her face over his shoulder, eyes shut, arms round him; moonlit window behind", people: { lin: [600, 760, 400], jun: [440, 760, 420] } },
  LAST: { set: "home", shots: "35", what: "key-I8: the same distance as STREET with the roles turned round: Jun big and frontal, Lin at his shoulder, her hand on his. No lamp on the table", people: { jun: K(430, 440, 295), lin: K(250, 450, 275) } },
};
export const push = (z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `translate(${(px * (1 - z) + dx).toFixed(2)} ${(py * (1 - z) + dy).toFixed(2)}) scale(${z.toFixed(4)})`;
export const T0 = { 1: 0, 2: 2.2, 3: 4.8, 4: 6.8, 5: 8.6, 6: 12.4, 7: 15.2, 8: 17.4, 9: 20.2, 10: 25, 11: 28, 12: 30.4, 13: 32, 14: 34.4, 15: 36.6, 16: 38.4, 17: 41, 18: 43, 19: 45.4, 20: 47.4, 21: 49, 22: 51, 23: 54, 24: 56.4, 25: 59, 26: 60.6, 27: 63.4, 28: 66.2, 29: 68.4, 30: 71.6, 31: 73, 32: 75.4, 33: 78, 34: 79.8, 35: 82.2 };
