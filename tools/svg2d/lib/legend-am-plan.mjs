// Red or blue? THE PLAN every part shares: which framing shows what, who is where (screen px), which shot uses it. Director, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as AP from "./legend-am-plan.mjs";
//   AP.key(x, y)          a point of a key picture (design/ref/*.jpg, 756 x 1344) -> screen px (x 1.4286). AP.KS.
//   AP.VIEWS[name]        { set, shots, what, people: { who: [x, y, k] }, ...numbers }   x, y = HEAD CENTRE in screen px; k = px per hh of that head (crown to chin, without scarf / cap). mask = centre of the white mask, k = its height.
//   AP.push(z, [px, py], dx, dy)  -> transform string for a push about a screen point. Sets draw 120 px past every frame edge, so pushes to 1.12 and drifts of 60 px show no border.
// ONE GEOGRAPHY, washroom: we look from the trough's end. LEFT wall = stone trough with brass taps, small mirrorless plaster wall, cups; BACK wall = the one plank DOOR (left of the middle) and the small rainy window right of it; RIGHT = the plank PARTITION that comes
//   forward to us; one bulb on a wire under the middle beam. RED is always SCREEN LEFT, BLUE always SCREEN RIGHT when both show.
// Outside: she leaves the washroom's door, runs along the long school wall (wall at SCREEN LEFT, rain and dark yard right) to the gate; from the gate she walks on along the same wall outside to the corner with the street lamp (the lamp hangs over the corner, upper left of her).
// CAPTIONS sit at y 150-420: no face there (crowns from y 440; cloak, beams, bulb may stand there). Nothing important below y 1640 or right of x 960 below y 900 (TikTok's buttons).
export const KS = 1080 / 756;
export const key = (x, y) => [KS * x, KS * y];
const V = (set, shots, what, people = {}, more = {}) => ({ set, shots, what, people, ...more });
export const VIEWS = {
  WALL: V("room", "1", "FRAME 0 = key-i1-v2: straight at the plank partition (its top edge y 590), beams + planks of the ceiling above it, bulb. Kiyo with her back to the planks; the cloak lies over the top edge, red cloth hangs down at the left, blue at the right", { kiyo: [545, 1130, 250], mask: [505, 845, 240] }, { top: 590, bulb: [355, 392] }),
  PLANKS: V("room", "3 6 10", "very near faces: only partition planks behind, quiet but never flat (grain, a brush on a nail, one drop running), warm light from the upper left", { kiyo: [540, 960, 560] }),
  BUCKET: V("room", "2", "near over one wooden bucket on wet boards, slightly from above; dark plank wall behind", {}, { bucket: [540, 1240, 340] }),
  ROW: V("room", "5", "from the floor: a track along THREE buckets on wet boards, one long picture 3 x 1000 px wide; plank wall + feet of the trough behind; o.pan 0..2 = which bucket stands in the middle (540)", {}, { bucket: [540, 1080, 215], sandals: [540, 1500], step: 1000 }),
  RIM: V("room", "9", "very low behind her own bucket: the bucket big in front (bottom), the ceiling with beams and bulb above, walls lean together; between them room for the cloak that fills the ceiling", { kiyo: [250, 1010, 190], mask: [600, 700, 330] }, { bucket: [560, 1500, 330], bulb: [250, 330] }),
  ROOM: V("room", "4 11B 12 13 14A 19", "wide and low, key-i1-v1's room: trough left, door in the back wall, partition at the right coming forward, three buckets at the left, bulb, wet boards", { kiyo: [610, 900, 170], mask: [600, 700, 230] }, { bulb: [470, 300], floorBack: 1080, door: [300, 560, 545, 1080], partition: [760, 1080] }),
  DOOR: V("room", "7", "the only door, near: plank door x 290-850, y 380-1640, iron handle at the right; plaster + beam around; wet floor from y 1640", { kiyo: [330, 860, 330] }, { door: [290, 380, 850, 1640], handle: [745, 1010] }),
  HANDLE: V("room", "8", "very near: the handle and a bit of door planks, room for the red cloth over it and her hand", {}, { handle: [640, 760] }),
  ANKLES: V("room", "11A", "straight down at the wet boards between her feet: boards, a wide dark puddle that turns soft like water, rings", {}, { feet: [540, 900] }),
  TENT: V("tent", "14B 15 16 17 18", "inside the cloak: no room, only lining on every side (made by the cloak file), a thin slit of bulb light at the upper middle, a bit of wet floor", { kiyo: [540, 1080, 330], mask: [540, 660, 330] }, { floor: 1700 }),
  YARD: V("out", "20", "along the dark school wall in the rain: wall with lit-out windows at the left running away from us, gutter pipe, puddles, the yard and its fence dark at the right, washroom door far back with warm light", { kiyo: [500, 820, 230] }, { door: [560, 700] }),
  GATE: V("out", "21 23", "the school gate from inside: two stone posts, one iron wing half shut with a big lock, behind it the dark street; rain; wet cobbles", { kiyo: [330, 1130, 270], man: [690, 800, 290] }, { posts: [[120, 420], [980, 420]], lantern: [900, 1020] }),
  EDGE: V("out", "22", "very near: only dark, rain and a bit of blurred-dark gate post; room for the coat's edge, her finger and her face behind", { kiyo: [350, 850, 400] }),
  STREET: V("out", "24", "outside the gate: the long plank wall at the left, she comes toward us, wet stones, nothing lit but edges and a far glow in front of her", { kiyo: [470, 850, 290], man: [760, 640, 230] }),
  LAMP: V("out", "25 26 28 29", "key-last-v1: the corner of the plank wall at the left, one old street lamp on an iron arm above it, cone of light in the rain, wet cobbles, the dark street behind", { kiyo: [560, 830, 300] }, { lamp: [420, 210], floor: 1640 }),
  LAMPNEAR: V("out", "27", "the same corner very near: rain in the lamp's cone, wall planks, dark", { kiyo: [540, 900, 600] }, { lamp: [180, 120] }),
};
export const push = (z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `translate(${(px * (1 - z) + dx).toFixed(2)} ${(py * (1 - z) + dy).toFixed(2)}) scale(${z.toFixed(4)})`;
