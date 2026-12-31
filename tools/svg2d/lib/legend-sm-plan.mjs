// The Sandman, new version: THE PLAN every part shares: which framing shows what, who stands where (screen px), which shot uses it. Director, 22 Dec 2026.
// ============================== USAGE ==============================
//   import * as SP from "./legend-sm-plan.mjs";
//   SP.key(x, y)          a point of a key picture (design/ref/key-*.jpg, 676 x 1201) -> screen px (full frame, x 1.598). SP.KS = 1.598.
//   SP.VIEWS[name]        { shots, what, set, people: { who: [x, y, k] } }   x, y = HEAD CENTRE in screen px, k = px per hh of that head (crown to chin, without cap; the Sandman's own hh too).
//   SP.push(z, [px, py], dx, dy)  -> transform string for a push about a screen point. Sets draw 120 px past every frame edge, so pushes to 1.12 and drifts of 60 px show no border.
// ONE GEOGRAPHY: seen from the bed's front or foot, EMIL IS ALWAYS SCREEN LEFT, MINA SCREEN RIGHT (so in TOP the order of key-I2 is swapped). Window behind them to the right, clock right of the window. He comes from the upper left.
// THE CLOCK: 9:10 in shots 1-8; dragged to 7:00 in 9; 7:00 from then on, hands shivering with each stroke (13-21); 7:10 in the real morning. Half moon (right half lit) in the window in every shot until 25.
// CAPTIONS sit at y 150-420. Children's faces: crown at y >= 440. His spine, coat, sack, beams may stand there. Nothing important below y 1640 (TikTok's buttons) or right of x 960 below y 900.
export const KS = 1.598;
export const key = (x, y) => [KS * x, KS * y];
const V = (set, shots, what, people = {}) => ({ set, shots, what, people });
export const VIEWS = {
  SIDE: V("room", "1A, 14", "key-I1: the whole bed from its long front, headboard right, moon window + clock behind right, beams above", { him: [600, 890, 374], emil: [510, 1258, 215], mina: [775, 1261, 270] }),
  EAR: V("pillow", "1B, 15", "very close: Mina's face, eyes shut, sand on her lashes; from the LEFT edge his face in three-quarter profile, only cheek, smile and jaw in the picture, mouth at her ear", { mina: [690, 1080, 600], him: [150, 900, 760] }),
  HIM: V("beams", "2A, 5A, 12B, 21C", "his face from the front fills the picture, dark beams behind; lantern low in the corner", { him: [540, 960, 860] }),
  HOLLOWS: V("beams", "3B", "still closer: the two hollows, sand running out", { him: [540, 1080, 1450] }),
  WINDOW: V("window", "3A, 7B", "the window stands open and fills the picture; right outside, on the lower tip of the half moon, the nest with the three owl children", { left: [270, 960, 330], mid: [550, 800, 390], right: [830, 980, 330] }),
  TWO: V("pillow", "4, 11", "both faces on the pillows, headboard behind, quilt to their chins", { emil: [325, 1020, 400], mina: [745, 960, 430] }),
  MINA: V("pillow", "2B, 7A, 8, 10", "Mina alone, close", { mina: [540, 1020, 620] }),
  EMIL: V("pillow", "12A, 20, 21B, 28, 30", "Emil alone, close; in 28 and 30 bright and very big (k 700)", { emil: [540, 1020, 620] }),
  LASHES: V("pillow", "5A, 15", "his long hands from above, one finger tip on every closed lid; the children's upper faces; far above, dark, his head", { emil: [330, 1290, 400], mina: [750, 1270, 430], him: [540, 640, 300] }),
  CLOCK: V("clock", "5B, 9", "the wall clock big, left of the middle; window with the half moon beside and a little BEHIND it on the right", { face: [430, 900, 300], him: [150, 1180, 330] }),
  TOP: V("top", "6", "key-I2 with ONE camera: high above the foot of the bed, everything seen from there; he tiptoes round the left side, finger at the smile, lantern in the other hand, spider shadow over the bed", { him: [570, 590, 215], emil: [455, 1045, 125], mina: [660, 1040, 140] }),
  EDGE: V("edge", "13, 16, 22", "low at the bed's front edge: quilt edge and bed rail on the left, his coat hem and the sack hanging from his back on the right, moonlit floor", { sack: [640, 1080, 560], hand: [330, 900, 300] }),
  SACK: V("sack", "17A, 21A", "inside the sack: marbles in cloth folds, two brown ones in the middle", { eyes: [540, 1080, 170] }),
  UP: V("sack", "17B, 18, 19", "key-I5 without the faces: the camera IS the eye, it looks up: ragged round opening, moonlit beams above, a girl's huge hand and sleeve coming down, marbles round the lower edge", { hand: [560, 900, 900] }),
  PALM: V("pillow", "23", "bright: Emil's face left with ONE open brown eye, her open palm with the BLUE marble right beside it, same height, same size", { emil: [360, 940, 560], palm: [800, 960, 300] }),
  AWAY: V("beams", "24", "he goes off along the wall under the beams, sack over the shoulder and big in front of us; in the cloth a hole, in the hole one brown eye", { hole: [600, 980, 130], him: [300, 620, 230] }),
  RISE: V("pillow", "25", "ONE tall picture, the camera travels in it (translate): Mina's face at y 1000, down to Emil's at y 1750 (mouth pressed shut), up to HIS face at y -350, right above them, jaw open", { mina: [600, 1000, 560], emil: [430, 1750, 480], him: [540, -350, 760] }),
  FORE: V("pillow", "26, 27", "two faces forehead to forehead, eyes shut: Emil left turned right, Mina right turned left; daylight creeps over them; in 27 a woman's shadow, then her hand on Mina's hair", { emil: [350, 1010, 430], mina: [725, 960, 460] }),
  MORNING: V("morning", "29", "the real morning: window with sun and dust, the mother bent over the bed (left), Mina in front of her with open eyes, turning to Emil (lower left, back of his head or cheek)", { mother: [330, 700, 330], mina: [660, 1050, 470], emil: [230, 1350, 400] }),
  NEST: V("nest", "31", "A: one brown eye between the twigs, fills the picture; B: key-I7, seen up from the nest: three owl children bend over us, red sun and roofs far below", { near: [600, 480, 560], left: [220, 1010, 330], right: [860, 1030, 330] }),
};
export const push = (z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `translate(${(px * (1 - z) + dx).toFixed(2)} ${(py * (1 - z) + dy).toFixed(2)}) scale(${z.toFixed(4)})`;
