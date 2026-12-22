// The Deacon of Dark River: THE PLAN every part shares: the views as pictures in numbers, who is where. Director, 22 Dec 2026. Names stay; only the director changes a number.
// ============================== USAGE ==============================
//   import * as DP from "./legend-dr-plan.mjs";   const V = DP.VIEWS.SIDE;   V.at.<anchor> -> screen px of the 1080x1920 frame at push 0.
//   HEAD anchors { x, y, k, yaw }: x, y = head CENTRE (half way crown to chin), k = px per hh (crown to chin) of that person's own head, yaw + = faces screen right (0 front, 90 profile, 180 from behind).
//   who: "g" Gudrun, "d" the deacon, "s" his sister. Other anchors: { x, y } points, { x, y, w, h } boxes (x, y = CENTRE unless the note says so), ground = y of the line the feet / the snow edge stand on.
//   DP.push(z, [px, py]) -> svg transform of a push about a screen point (sets, people and props share ONE <g>).
// ONE GEOGRAPHY RULE (every picture): THE GRAVE IS SCREEN LEFT / LOW, THE CHURCH + BELL ARE SCREEN RIGHT. The bell drags him to the LEFT and down. The ride goes to the RIGHT.
// THE TORN SIDE = HER RIGHT ARM (director's correction of DESIGN 4 + 8: in the keys the red arm is the one nearest to us while she faces right, so it is her right). Shots 1-11: her RIGHT arm is in the coat, her LEFT arm (far side) is bare blue
//   wool, the coat's empty LEFT sleeve flies. From 12 on the RIGHT sleeve is torn off and stays on her right arm (ragged top edge just under the shoulder). The coat he brings back has NO right sleeve: its hole is on her RIGHT = the near side when she
//   faces screen right = SCREEN LEFT when she faces us. She slips her LEFT arm into the good sleeve and holds the collar shut from inside with the right: the hole stays empty until his finger comes out (24).
// hh of the people: Gudrun 1 (6.6 hh tall), the deacon 1.05 of hers (7 hh tall), the sister 0.9 (5 of her own hh tall). In one plane: k_d = 1.05 k_g, k_s = 0.9 k_g.
// CAPTIONS live in y 200-640 (two lines at y 420): faces' centres stay at y >= 700 unless a view says otherwise.
export const W = 1080, H = 1920;
export const MOON = { x: 575, y: 585, r: 400 };        // the hero moon: SAME place in SIDE (shot 1) and LAST (shot 25)
export const VIEWS = {
  // ---- the ride (set A)
  SIDE: { set: "ride", shots: "1, 9B", mood: "tender", what: "key-I1 cropped x 1.22: profile gallop to the right in front of the huge moon", at: {
    g: { x: 380, y: 790, k: 236, yaw: 78 }, d: { x: 688, y: 705, k: 250, yaw: 88 }, moon: MOON, hat: { x: 290, y: 515, w: 400 }, hands: { x: 520, y: 1085 }, seat: { x: 250, y: 1450 }, withers: { x: 640, y: 1330 }, horseEye: { x: 1052, y: 1480 }, horizon: 1010, iceNear: 1800 } },
  FRONT: { set: "ride", shots: "2", mood: "tender", what: "his face from the front under the hat; her hair and one eye behind his shoulder (screen right); four hands on his chest at the bottom", at: {
    d: { x: 540, y: 930, k: 470, yaw: 0 }, g: { x: 905, y: 1060, k: 400, yaw: -14 }, hands: { x: 500, y: 1600 }, moon: { x: 170, y: 560, r: 150 }, horizon: 1300 } },
  SADDLE: { set: "ride", shots: "3", mood: "tender", what: "low beside the horse: flank, saddle cloth, her knee and boot, the SPADE tied by her knee, big (blade 330 px high, black wet earth), cracks running through the ice behind the hooves", at: {
    knee: { x: 420, y: 760 }, boot: { x: 470, y: 1130 }, spade: { x: 640, y: 950, w: 250, h: 1050, note: "handle up to the right, blade at the bottom" }, belly: 1180, horizon: 1010, ice: { x: 540, y: 1650, w: 1080, h: 540 } } },
  PAIR: { set: "ride", shots: "4", mood: "tender", what: "front 3/4: he looks ahead, she laughs over his shoulder (screen left), her LEFT arm comes up and presses the hat back on", at: {
    g: { x: 330, y: 860, k: 350, yaw: 20 }, d: { x: 720, y: 960, k: 370, yaw: 24 }, hatHand: { x: 640, y: 720 }, moon: { x: 880, y: 520, r: 170 }, horizon: 1330 } },
  UNDER: { set: "ride", shots: "5", mood: "cold", what: "cut through the river: the ice is a bright band at y 520-640, four dark hooves drum over it from left to right; below, green-blue water: the hole he fell through, frozen shut (a paler jagged star in the ice), his lantern on the river bed, still glowing a little, one glove, weed", at: {
    ice: { x: 540, y: 580, h: 120 }, hole: { x: 660, y: 590, w: 380 }, lantern: { x: 420, y: 1420, w: 190 }, bed: 1520, hoofY: 500 } },
  HERFACE: { set: "ride", shots: "6", mood: "tender", what: "her face only, big; the hat flies past her cheek; the light on her face turns white from something in front of her", at: {
    g: { x: 540, y: 1000, k: 560, yaw: 26 }, hat: { from: [880, 800], to: [-300, 620], w: 520 }, moon: { x: 160, y: 520, r: 130 }, horizon: 1500 } },
  NECK: { set: "ride", shots: "7", mood: "cold", what: "over her shoulder: the back of his head fills the picture, bare skull in a curtain of wet hair, and turns to us; her hair and shoulder are a soft dark edge at the lower left", at: {
    d: { x: 575, y: 930, k: 680, yaw: 180 }, g: { x: 60, y: 1560, k: 560, yaw: 140 }, moon: { x: 930, y: 480, r: 120 }, horizon: 1450 } },
  SMILE: { set: "ride", shots: "8", mood: "tender", what: "very close: she smiles and lies; the pale edge of his skull and wet hair at the right edge of the frame", at: {
    g: { x: 480, y: 1010, k: 660, yaw: 30 }, skullEdge: { x: 1060, y: 900, w: 260 } } },
  FAR: { set: "ride", shots: "9A", mood: "cold", what: "between the riders and the horse's ears: far ahead on its hill the small black church, its bell swinging against the moon", at: {
    church: { x: 660, y: 800, w: 330, h: 420 }, bell: { x: 660, y: 690, w: 56 }, moon: { x: 660, y: 720, r: 250 }, ears: { x: 540, y: 1330, w: 260 }, horizon: 1010 } },
  LEAP: { set: "ride", shots: "10A", mood: "cold", what: "side view, whole horse small enough to see the jump: black water left and right, Faxi leaps the gap to the right, coat and mane fly", at: {
    g: { x: 470, y: 800, k: 104, yaw: 78 }, d: { x: 604, y: 762, k: 110, yaw: 88 }, gap: { x: 600, y: 1470, w: 560 }, iceTop: 1400, moon: { x: 800, y: 560, r: 190 }, horizon: 1010 } },
  GRIP: { set: "ride", shots: "10B", mood: "cold", what: "insert: his two long hands close over hers on his chest and freeze shut (frost creeps over them with a crackle)", at: { hands: { x: 540, y: 1060, w: 720 } } },
  WINDOW: { set: "ride", shots: "10C", mood: "cold", what: "outside the dark farmhouse: a small girl with a lamp behind a small window in the turf wall; the riders pass as a big shadow over the snow and the wall from left to right; her eyes follow it", at: {
    s: { x: 560, y: 960, k: 250, yaw: 0 }, window: { x: 560, y: 1000, w: 520, h: 640 }, lamp: { x: 700, y: 1190, w: 120 } } },
  // ---- the churchyard + the farmhouse step (set B)
  PORCH: { set: "yard", shots: "11", mood: "cold", what: "key-I4 moved 140 px down (room for the caption at y 250): church right, open double grave in front, he holds her hand like a groom", at: {
    d: { x: 470, y: 610, k: 172, yaw: 34, feet: 1430 }, g: { x: 890, y: 695, k: 160, yaw: -34, feet: 1430 }, grave: { x: 520, y: 1700, w: 860, h: 440 }, pillows: [{ x: 400, y: 1590, w: 270 }, { x: 680, y: 1590, w: 270 }], church: { x: 800, y: 620, w: 520, h: 900 }, bell: { x: 716, y: 550, w: 50 }, rope: { x: 716, y0: 580, y1: 900 }, moon: { x: 250, y: 300, r: 96 } } },
  PULL: { set: "yard", shots: "12", mood: "cold", what: "medium two-shot: the coat is one tight red band across the picture between his fists (left) and her right arm (middle); her left hand stretches for the bell rope at the right edge", at: {
    d: { x: 190, y: 830, k: 285, yaw: 72 }, g: { x: 720, y: 880, k: 270, yaw: 62 }, fists: { x: 330, y: 1190 }, coatEnd: { x: 600, y: 1150 }, rope: { x: 1000, y0: 300, y1: 1010 }, porchPost: { x: 1050 } } },
  BELL: { set: "yard", shots: "13A, 25 end (sound only)", mood: "cold", what: "from below: the bell in the porch gable, big, swinging hard, her hands on the rope at the bottom edge", at: { bell: { x: 560, y: 880, w: 420, h: 440 }, rope: { x: 560, y0: 1090, y1: 1920 } } },
  DRAG: { set: "yard", shots: "13B", mood: "cold", what: "wide: he is torn backwards over the snow, left and down into the grave, arms last, the red coat after him; she falls back at the right with one red sleeve", at: {
    d: { x: 420, y: 980, k: 150, yaw: 70 }, g: { x: 880, y: 900, k: 150, yaw: -60 }, grave: { x: 330, y: 1480, w: 640, h: 340 }, church: { x: 960, y: 560, w: 460, h: 800 } } },
  FIST: { set: "yard", shots: "13C", mood: "cold", what: "very close: the edge of the grave; his white fist locked in the red cloth goes under; earth and snow close over it", at: { fist: { x: 540, y: 1040, w: 360 }, edge: 1120 } },
  MOUND: { set: "yard", shots: "14, 15A", mood: "cold", what: "Gudrun on the ground, front, her back to the closed grave; behind her (left) the snow lifts. In 15 the sister comes in from the right with the lamp", at: {
    g: { x: 640, y: 900, k: 270, yaw: 10 }, s: { x: 880, y: 1010, k: 215, yaw: -50 }, mound: { x: 250, y: 1090, w: 420, h: 150 }, hand: { x: 270, y: 1030, w: 150 }, cross: { x: 120, y: 900 }, moon: { x: 220, y: 560, r: 110 } } },
  TWO: { set: "yard", shots: "15B", mood: "cold", what: "close two-shot: the sister speaks (right, lamp under her face), Gudrun's face breaks (left); between their heads, small and sharp, the white hand comes up", at: {
    g: { x: 310, y: 900, k: 400, yaw: 24 }, s: { x: 800, y: 1080, k: 350, yaw: -30 }, hand: { x: 560, y: 1000, w: 90 }, lamp: { x: 800, y: 1560, w: 200 } } },
  STAND: { set: "yard", shots: "16B", mood: "cold", what: "through a ragged gap in the door boards (dark planks left and right): he stands in the moonlight on the snow, still, head tilted; behind him the church", at: {
    d: { x: 520, y: 800, k: 165, yaw: 0, feet: 1660 }, church: { x: 800, y: 640, w: 330, h: 520 }, gap: { x: 540, y: 960, w: 620, h: 1300 }, moon: { x: 300, y: 520, r: 100 } } },
  STEP: { set: "yard", shots: "21A, 21B", mood: "cold", what: "from inside the open door over the threshold: empty moonlit snow, church small at the right, crosses left; the red coat lies on the stone step, buttoned, round", at: {
    coat: { x: 540, y: 1390, w: 640, h: 330 }, step: { x: 540, y: 1520, w: 860, h: 130 }, church: { x: 860, y: 800, w: 230, h: 330 }, moon: { x: 330, y: 560, r: 130 }, g: { x: 560, y: 830, k: 250, yaw: 20, note: "21B: she crouches into the frame behind the coat, seen from outside: same step, night behind = lamp-lit doorway" } } },
  WEAR: { set: "yard", shots: "21C, 24", mood: "cold", what: "front medium: she stands on the step in the coat, eyes closed (21C); in 24 the hole at SCREEN LEFT is big and the open grave with two pillows lies in the snow behind her at the left", at: {
    g: { x: 600, y: 850, k: 300, yaw: -8 }, hole: { x: 390, y: 1260, w: 130 }, grave: { x: 210, y: 1010, w: 330, h: 120, note: "24 only: far, open, one pillow pressed, one smooth" }, church: { x: 960, y: 800, w: 200, h: 300 } } },
  PRINTS: { set: "yard", shots: "22", mood: "cold", what: "steep from above, the sister's lamp in the frame: wet footprints lead three steps away (up left), turn round, come back, and end at the hem of the red coat Gudrun wears (bottom right)", at: {
    hem: { x: 760, y: 1560, w: 520 }, lamp: { x: 330, y: 1250, w: 170 }, s: { x: 210, y: 1000, k: 230, yaw: 20 }, prints: [[700, 1420], [610, 1230], [560, 1010], [600, 830], [660, 800], [720, 980], [760, 1180], [790, 1370]] } },
  LAST: { set: "yard", shots: "25", mood: "cold", what: "key-I8 = SIDE with the roles swapped: SAME moon, SAME head places: he (left) hugs her (right) from behind, both in the one red coat; open grave lower left; church on its hill at the right with the sister on the rope", at: {
    d: { x: 380, y: 790, k: 250, yaw: 82 }, g: { x: 688, y: 705, k: 236, yaw: 88 }, moon: MOON, hands: { x: 640, y: 1090 }, handG: { x: 1010, y: 640 }, grave: { x: 260, y: 1690, w: 620, h: 260 }, pillows: [{ x: 120, y: 1610, w: 190, pressed: 1 }, { x: 380, y: 1640, w: 190 }], church: { x: 940, y: 1010, w: 270, h: 330 }, s: { x: 1000, y: 1120, k: 34, yaw: -90 }, horizon: 1190 } },
  // ---- the farmhouse room (set C)
  ROOM: { set: "room", shots: "16A, 19, 23", mood: "lamp", what: "the plank door full height, bolt at chest height, lamp upper left, herbs, table with two bowls left, socks on a line; both stand at the door", at: {
    g: { x: 640, y: 830, k: 200, yaw: 60, feet: 1700 }, s: { x: 360, y: 1130, k: 176, yaw: 50, feet: 1720 }, door: { x: 770, y: 1000, w: 460, h: 1240 }, bolt: { x: 740, y: 1080, w: 380 }, gap: { x: 850, y: 820, w: 60, h: 330 }, lamp: { x: 200, y: 560, w: 170 }, table: { x: 150, y: 1330, w: 340 }, floor: 1640 } },
  WATER: { set: "room", shots: "17A", mood: "lamp", what: "low on the floor boards: dark water runs in under the door to her bare feet", at: { door: { bottom: 780 }, feet: { x: 470, y: 1330, w: 420 }, water: { from: [620, 790], to: [470, 1450] } } },
  SPLIT: { set: "room", shots: "17B, 18A", mood: "lamp + cold", what: "key-I6 cropped from the waist up: the door is one post in the middle; lamp gold left, moon blue right; her forehead on the wood, his on the same spot outside, the wet coat over his arm", at: {
    post: { x: 560, w: 96 }, g: { x: 385, y: 800, k: 330, yaw: 80 }, d: { x: 745, y: 785, k: 346, yaw: -80 }, s: { x: 130, y: 1420, k: 270, yaw: 40 }, coat: { x: 800, y: 1560, w: 420 }, lamp: { x: 120, y: 560, w: 180 }, moon: { x: 950, y: 520, r: 95 } } },
  MUTE: { set: "yard", shots: "18B", mood: "cold", what: "his face through the ragged gap, big: the mouth tries, river water comes out where the name should be", at: { d: { x: 540, y: 960, k: 520, yaw: 0 }, gap: { x: 540, y: 980, w: 760, h: 1240 } } },
  EARS: { set: "room", shots: "19", mood: "lampLow", what: "close: both faces against the planks, listening, eyes wide, looking the same way", at: { g: { x: 640, y: 860, k: 400, yaw: -40 }, s: { x: 420, y: 1290, k: 360, yaw: -30 }, planks: { x0: 0, x1: 260 } } },
  BOLT: { set: "room", shots: "18C, 20", mood: "lamp", what: "close at the bolt: her hand on the iron, the sister hangs on her arm, both faces", at: { g: { x: 640, y: 790, k: 340, yaw: 34 }, s: { x: 260, y: 1120, k: 306, yaw: 40 }, bolt: { x: 830, y: 1330, w: 460 } } },
};
const c = (v, a, b) => Math.min(b, Math.max(a, v));
export const push = (z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `translate(${px * (1 - z) + dx},${py * (1 - z) + dy}) scale(${z})`;
export const ease = (u) => { u = c(u, 0, 1); return u * u * (3 - 2 * u); };
// key(t, [[t0, v0], [t1, v1], ...]) : eased keyframes for a number or an array of numbers
export function key(t, K) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i], u = ease((t - a[0]) / (b[0] - a[0])); return Array.isArray(a[1]) ? a[1].map((v, j) => v + (b[1][j] - v) * u) : a[1] + (b[1] - a[1]) * u; } return K[K.length - 1][1]; }
