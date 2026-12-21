// The Lusca: THE PLAN every part shares: the place in cm, the breath, the boat's frame, the views. Director, 21 Dec 2026. VIEWS camera numbers are tuned by the sea builder (W2) only.
// UNITS plan cm: x east, y south, h up. h 0 = the still water surface. ORIGIN = the middle of the blue hole. hh (stock head height) = 25.5 cm; k = px per hh = 25.5 * s, s = px per cm (cam.project().s).
//   HOLE r 700 (14 m). SAND top h: a pale raised LIP 1 m wide round the hole at -20 (the full sink level -20 lays it bare: they claw it at LAND, shot 21), then -57 from 1.4 m outside the rim, -45 from 8 m (the boy, 127 cm, stands waist-deep at STAND; Papa, 163 cm, mid-thigh). In SPLIT the sand funnels down to a mouth far below (a painted cheat).
//   SHORE: a low dark line far N and E (r 9000): 5 palms, 2 low roofs, ONE lit window at WINDOW. MOON to the NW, el 26. The boat rows EAST (bow = +x) from the middle to the E rim; they land on the E rim and wade E / NE toward the window.
// STORY PLACES (plan cm): BOAT0 anchored at the middle (shots 1-7); BOAT1 held 70 cm short of the E rim (shots 12-20); LAND the E rim where they claw (21); STAND where the boy stands up (24); WADE walking (25-26); HOLD where Papa's foot is held (26-31);
//   the arm of 27 leaves the hole at EDGE and runs over the sand to HOLD.
// THE BOAT pose { x, y, h, yaw, pitch, roll }: yaw 0 = bow east, pitch + = bow DOWN (deg), roll + = starboard (south, camera side) down. Local frame: X to the bow, Y to starboard, Z up; Z 0 = the waterline. boatPoint([X, Y, Z], pose) -> plan point.
//   BOAT dims: L 400, beam 140, freeboard 45 (bow 60), draught 15, floor Z -4; thwarts (seat top Z 24) at X -110 (stern, the boy), X 10 (middle, Papa rows, FACING THE STERN as every rower), X 120 (bow, net + bucket). Oarlocks (30, +-70, 48). Lantern pole at X 178, lantern Z 135.
//   Anchor cleat (192, 0, 58). Sinking (shots 20-23): the STERN is pulled down first, the bow with the lantern stands up over the rim: they leap off the high bow onto the sand, the lantern is the last thing to go.
// THE BREATH breath(t, keys) -> { swell 0..1, sink 0..1, ring 0..1, bubbles 0..1, level (cm: +15 full swell .. -20 full sink), phase "rest" | "out" | "hold" | "in" }: pure function of t. keys = [{ out: [t0, t1], in: [t0, t1] }] in board seconds;
//   setBreath(keys) once per board makes it the default. out t1 = the bubbles stop (hold starts); in t0 = the gulp. swell rises over ~2 s; the sink drops in 10 f, the ring turns until in t1, then all eases to rest in 1.8 s.
import { camera as cam3 } from "./legend-kuchi-world.mjs";
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, u) => a + (b - a) * u, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const HH = 25.5;
export const HOLE = { x: 0, y: 0, r: 700 };
export const sandH = (x, y) => { const d = Math.hypot(x, y) - HOLE.r; return d < 0 ? -20 - Math.min(4000, -d * 6) : d < 100 ? -20 : d < 140 ? lerp(-20, -57, sm((d - 100) / 40)) : lerp(-57, -45, clamp((d - 140) / 660)); };
export const SHORE_R = 9000, WINDOW = [8100, -3900, 210], MOON = { az: -122, el: 26 };   // az as the camera's yaw (deg, -90 = north)
export const BOAT = { L: 400, beam: 140, free: 45, bowFree: 60, draught: 15, floor: -4, seat: 24, thwarts: [-110, 10, 120], lock: [30, 70, 48], pole: [178, 0, 58], lantern: [178, 0, 135], cleat: [192, 0, 58] };
export const PLACES = { BOAT0: { x: 0, y: 0, yaw: 0 }, BOAT1: { x: 430, y: 0, yaw: 0 }, EDGE: [700, 0], LAND: [790, 0], STAND: [840, 0], WADE: [980, -60], HOLD: [1080, -60] };
export function boatPoint([X, Y, Z], { x = 0, y = 0, h = 0, yaw = 0, pitch = 0, roll = 0 } = {}) {
  const r = Math.PI / 180, cr = Math.cos(roll * r), sr = Math.sin(roll * r), cp = Math.cos(pitch * r), sp = Math.sin(pitch * r), cy = Math.cos(yaw * r), sy = Math.sin(yaw * r);
  const Y1 = Y * cr + Z * sr, Z1 = Z * cr - Y * sr, X2 = X * cp + Z1 * sp, Z2 = Z1 * cp - X * sp;
  return [x + X2 * cy - Y1 * sy, y + X2 * sy + Y1 * cy, h + Z2];
}
let KEYS = [];
export const setBreath = (keys) => { KEYS = keys; };
export function breath(t, keys = KEYS) {
  let R = { swell: 0, sink: 0, ring: 0, bubbles: 0, level: 0, phase: "rest" };
  for (const b of keys) {
    const [o0, o1] = b.out ?? [null, null], [i0, i1] = b.in ?? [null, null], start = o0 ?? i0, end = i1 ?? o1;
    if (start == null || t < start) continue;
    const rest = 1 - sm((t - end) / 1.8); if (t > end + 1.8) continue;
    const gone = i0 == null ? 0 : sm((t - i0) / (10 / 30));
    const swell = o0 == null ? 0 : sm((t - o0) / 2) * (1 - gone), sink = i0 == null ? 0 : gone * rest, ring = i0 == null ? 0 : sm((t - i0 - 0.1) / 0.7) * rest;
    const bubbles = o0 == null ? 0 : sm((t - o0) / 0.5) * (1 - sm((t - (o1 - 0.35)) / 0.35));
    const s2 = i0 == null ? swell * rest : swell;
    R = { swell: s2, sink, ring, bubbles, level: 15 * s2 - 20 * sink, phase: i0 != null && t >= i0 ? (t <= i1 ? "in" : "rest") : t < o1 ? "out" : "hold" };
  }
  return R;
}
// ---- the views (first numbers from the director; W2 tunes them against the keys, names stay; a shot may push / drift with over: { F, C, cx, cy })
const look = (C, at, F, px, ex = {}) => { const dx = at[0] - C[0], dy = at[1] - C[1], hz = Math.hypot(dx, dy); return { C, yaw: Math.atan2(dy, dx) * 180 / Math.PI, pitch: Math.atan2(C[2] - at[2], hz) * 180 / Math.PI, F, cx: px[0], cy: px[1], ...ex }; };
export const VIEWS = {
  SPLIT: { flat: true, s: 5.6, wl: 980, x0: -7, shots: "1, 37", what: "half above, half under, looking north. NOT a 3D view: screen x = x0 + (x - boat x) * s, y = wl - h * s above the water (s 5.6, k 143); below it the painted deep: the hole's mouth = ellipse centre (540, 1660) rx 440 ry 105. The bow is at the right (pole x ~990, the stem just cropped), hull band y ~728-980; Papa at X 45 (x ~245), the boy at X 95 (x ~525). o.shelf 1 (shot 37) = a sand shelf on the right, top y 1290, where the boy stands" },
  UNDER: look([0, 440, -250], [0, 0, -60], 1010, [540, 800], { shots: "7, 13", what: "under water from the south, looking up 23 deg: the hull from the side and a little from below, the surface above it, the hole's rock wall and black under it" }),
  LINE: look([-50, 270, 125], [-60, 80, 10], 1500, [540, 1060], { shots: "2", what: "close on the surface beside the boat, 25-30 deg down" }),
  "BOAT-A": look([-330, 60, 120], [30, 0, 60], 1700, [540, 1000], { onBoat: true, shots: "4, 9, 10, 12", what: "over the stern toward the bow: Papa's FACE as he rows, lantern + bow behind him, the pale rim ahead" }),
  "BOAT-B": look([60, 150, 110], [-110, 0, 65], 1500, [540, 1000], { onBoat: true, shots: "3, 11", what: "from beside Papa toward the stern: the boy's face, the black hole and the moon road behind him" }),
  "BOAT-S": look([-20, 420, 110], [-40, 0, 45], 1900, [540, 1050], { onBoat: true, shots: "5, 6, 14-20", what: "from the south side, both people side on / three-quarter, the near gunwale low in the frame, the hands come over it" }),
  HIGH: { C: [0, 0, 3000], yaw: -90, pitch: 90, F: 1890, cx: 540, cy: 1000, shots: "8", what: "straight down: the black disc ~880 px wide, the tiny boat (~250 px) with its warm dot, an eye" },
  RIM: look([800, 440, 95], [752, 0, -20], 1400, [540, 1080], { shots: "20 end, 21", what: "low on the E rim from the south: they claw to the right in profile on the bared lip (h -20), the boat stands on end behind their feet at the left" }),
  SHAFT: { C: [0, 600, 60], yaw: -90, pitch: 62, F: 1000, cx: 540, cy: 960, shots: "22, 23", what: "steeply down the hole from its S side: rock rings closing on (540, 1490), the lantern's light at depth d 0..1 (use SEA.shaft)" },
  FLAT: look([1208, -32, 165], [0, 0, 0], 650, [540, 529], { shots: "24-26, 28-32, 36", what: "in the shallows from the E, looking W over the hole: people at k ~107 on the HOLD line (thigh-deep, waterline y ~1280), the whole black hole lying flat behind them (y 520-690); shore, palms, window and moon are painted in (a cheat: `turn` variants allowed)" }),
  "FLAT-E": look([575, 290, 185], [1300, -400, 40], 1500, [540, 980], { shots: "25", what: "behind them, looking NE: they wade away toward the shore and the one lit window" }),
  CLEAR: look([1250, 10, 200], [960, -50, -45], 1250, [540, 1080], { shots: "27, 33-35", what: "down through clear water, looking W: feet, sand, rope, the arm, the hole's black edge at the top" }),
};
// a view on the boat (onBoat) moves with the boat's x, y (not its tilt): camera(name, { dx, dy, over })
export function camera(name, { dx = 0, dy = 0, over = {} } = {}) {
  const v0 = typeof name === "string" ? VIEWS[name] : name; if (!v0) throw new Error(`lusca plan: no view "${name}" (have ${Object.keys(VIEWS).join(", ")})`);
  const v = { ...v0, ...over }; if (v.flat) { const s = v.s; return { flat: true, v, F: s, project: ([x, , h]) => ({ x: v.x0 + (x - dx) * s, y: v.wl - h * s, s, z: 1 }) }; }
  if (v.onBoat) v.C = [v.C[0] + dx, v.C[1] + dy, v.C[2]];
  return cam3(v);
}
