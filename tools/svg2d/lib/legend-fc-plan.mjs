// The flying canoe: THE PLAN every part shares: which framing shows what, who is where (screen px), which shot uses it. Director, 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as FP from "./legend-fc-plan.mjs";
//   FP.key(x, y)          a point of a key picture (design/ref/*.jpg, 756 x 1344) -> screen px (x 1.4286).
//   FP.VIEWS[name]        { set, shots, what, people: { who: [x, y, k] }, ...numbers }   x, y = HEAD CENTRE in screen px; k = px per head (crown to chin, without hat).
//   FP.push(z, [px, py], dx, dy)  -> transform string for a push about a screen point. Sets draw 120 px past every frame edge, so pushes to 1.12 and drifts of 60 px show no border.
// CAPTIONS sit at y 150-420: no face there (crowns from y 440; hats, sky, beams may stand there). Nothing important below y 1640 or right of x 960 below y 900 (TikTok's buttons).
// SITTING ORDER ALWAYS (bow to stern): Louis, Leon, Tom, Pierre. The canoe itself is not a set: folklore/cast/chasse.mjs.
export const KS = 1080 / 756;
export const key = (x, y) => [KS * x, KS * y];
const V = (set, shots, what, people = {}, more = {}) => ({ set, shots, what, people, ...more });
export const VIEWS = {
  // ---- sky: high in the night. The canoe and the men are drawn over it
  ATUS: V("sky", "1 3A 23 29", "key-i1: the canoe comes at us; night sky with long cloud banks left and right, stars, violet at the horizon; low in the picture hills, the frozen river as a silver band, the village with yellow windows. Shot 1: one CHURCH SPIRE with snow on it and a simple cross rises large and near at the lower left (spire: true)", { louis: [470, 650, 300] }, { horizon: 1500, spire: [150, 1290] }),
  AHEAD: V("sky", "3B 19 21B 26", "we look forward over the men toward the bow: a cloud sea like snow drifts, moon high right; 3B: the clouds part like water (part 0..1) and far ahead ONE small yellow window; 26: no window, moon behind clouds", {}, { horizon: 1130, window: [560, 1090], moon: [800, 560] }),
  SIDE: V("sky", "17 18B 21A", "the canoe from the side: sky, cloud banks passing, far below the snow field with ONE tiny warm light (light: true)", {}, { horizon: 1420, light: [330, 1560], moon: [830, 520] }),
  CLOSE: V("sky", "18C 24 25", "behind a face: only soft big cloud shapes, few stars, quiet, never flat", {}, {}),
  FALL: V("sky", "22A", "straight down on the snow field from great height, turning (rot deg) and coming nearer (near 0..1): dark wood at the edges, the white field, two tiny roofs with smoke, in the middle a small warm lantern light", {}, { light: [540, 960] }),
  UP: V("sky", "9B 27A 30 31A", "low, we look UP: black tree tops from both sides, stars, the very big moon; 9B tops nearer and snow falls upward; 27A 30 31A the same place from the open field (open: true, tree tops only low at the edges)", {}, { moon: [560, 760, 300] }),
  JAWS: V("sky", "27B", "canoe-final-swallow: plain near-black blue night, the full moon with a pale halo behind the bow (the canoe covers nearly all of the rest)", {}, { moon: [540, 420, 190] }),
  // ---- camp
  CABIN: V("camp", "4", "log cabin buried to the roof in snow, black pines behind, white wood up to the sky; the door is a hole he has dug (dig 0..1: snow plug before the door gives way); lamp light comes out of it", { louis: [540, 1010, 175] }, { door: [370, 830, 710, 1560], ground: 1560 }),
  GLADE: V("camp", "5 6 7 8 9A", "clearing beside the cabin at night: untouched snow (soft blue drifts), black trunks and pines behind, one corner of the cabin with a glowing window at the far right, a low bare BRANCH reaches in from the left at y 620 (7: the cross hangs there). Lantern light = o.lantern { x, y, r, a }", { louis: [250, 760, 230], leon: [720, 700, 250], tom: [470, 800, 210], pierre: [880, 770, 215] }, { ground: 1180, branch: [250, 640] }),
  // ---- kitchen (warm, New Year's Eve; 32-34 the same room in grey morning light, empty)
  WINDOW: V("kitchen", "10", "the window wall: blue-green panels, one window with frost flowers and night behind it at the left, garland of dried apples; at the right the dancing room goes back (stove, table with the fiddler's chair on it)", { adele: [380, 830, 300] }, { win: [60, 520, 330, 1080], floor: 1620, fiddler: [840, 640, 120] }),
  DOOR: V("kitchen", "11", "the open door from inside, straight on: door frame x 250-830, y 480-1660, door leaf swung in to the left; outside blue snow field and the black edge of the wood where the canoe waits; snow blows in", { adele: [470, 830, 235], louis: [620, 770, 240] }, { hole: [250, 480, 830, 1660], canoe: [540, 1010], floor: 1660 }),
  ROOM: V("kitchen", "12A 13", "the room: panels, iron stove with a glowing fire door at the right, clock, table pushed to the wall with fiddler, plank floor; dancers behind", { adele: [360, 820, 270], louis: [680, 760, 275] }, { floor: 1600, stove: [900, 1180] }),
  STOVE: V("kitchen", "12B", "the open fire door of the iron stove, very near: opening x 200-880, y 640-1340, glowing logs and flames; the scrap of bark falls into it", {}, { open: [200, 640, 880, 1340] }),
  TABLE: V("kitchen", "32 33 34", "her table straight on in the grey morning: panels, the same window (now pale light and frost) behind her at the left, cold stove at the right edge, one cup; empty chairs", { adele: [540, 760, 330] }, { tableBack: 1430, tableEdge: 1790 }),
  // ---- field between wood and house
  EDGE: V("field", "14", "the edge of the wood at night: black pines behind, blue snow; the canoe lies there (we draw it), far right the farmhouse with yellow windows", { louis: [230, 780, 215], leon: [560, 740, 250], tom: [800, 820, 205], pierre: [930, 780, 205] }, { ground: 1250 }),
  TRACKS: V("field", "15", "from a little above: FOUR rows of footprints come from the lower left, end; then ONE long smooth hollow (canoe-shaped, 3 x a man) in the snow; wood behind, no track beyond. Snow trickles down from above (trickle 0..1)", { adele: [400, 830, 215] }, { ground: 700, hollow: [650, 1330, 420, 110] }),
  BELOW: V("field", "16 31B", "key image I4: behind her, low: open snow, she is tiny with a lantern, over her the enormous sky, moon in the upper middle, black wood on both sides; 31B: something crashes behind the trees (crash 0..1: tree tops shake, a cloud of snow rises), then snow sinks", { adele: [540, 1405, 62] }, { ground: 1430, moon: [560, 800, 290] }),
  SNOWFEET: V("field", "22B 27C", "snow from near, straight down at a slant: soft blue snow with a warm lantern pool; her two boots and the hem at the top edge (feet: true); small thing falls into it at [540,1080] (hole 0..1)", {}, { drop: [540, 1080] }),
  YEAR: V("field", "28 30A", "the same field a year later (mood year): she stands big, low camera, snow line low, black wood and green-dark sky behind", { adele: [540, 760, 280] }, { ground: 1500 }),
};
export const push = (z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `translate(${(px * (1 - z) + dx).toFixed(2)} ${(py * (1 - z) + dy).toFixed(2)}) scale(${z.toFixed(4)})`;
