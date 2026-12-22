// La Sayona: THE PLAN every part shares: the views as SCREEN numbers (1080x1920), who sits where in each, the counter. Director, 22 Dec 2026, typed off the keys.
// ============================== USAGE ==============================
//   import * as SP from "./legend-say-plan.mjs";
//   SP.VIEWS[name]            { key, shots, what, heads: { him, her, girl, wife: { x, y (head centre), k (px per hh, crown to chin), yaw } }, + the set's anchors (mirror, dial, ...) }
//   SP.cam(z, [px, py], [dx, dy], rot)   -> svg transform string: zoom z about a screen point + drift + small roll. The ONE way a camera moves: it wraps set + people together, so nothing slides.
//   SP.shake(t, amp = 1)      -> { x, y, r } the car's road shake, ONE function for the car, seats, people, charm (idle rumble 1-2 px, a bump every 3-5 s of 6 px); outside (window view) stays still. amp 0 = the car stands.
//   SP.STATES                 the counter through the film: per shot [teeth, bars lit] at its start and end
// Every view is flat (no solved camera): vertical stays vertical, one eye height. The driver sits LEFT in views from behind (BACK, OVER, JAW), RIGHT in views from the front (FRONT). hh = head height crown to chin; the girl's own hh = 0.88 of an adult's.
// CAPTIONS: they sit in capY of the view (a band about 330 px high); nothing important there, no face, no teeth.
import { clamp } from "./folklore/look.mjs";
export const HH = 23, GIRLHH = 0.88;   // cm
export const VIEWS = {
  BACK: { key: "I1", shots: "1, 3 (tight on the mirror), 6, 17", what: "from the back seat between the two heads: the big chrome mirror on top, moon + straight road + grass in the windscreen, dash with radio, the two front seat backs at the bottom",
    roofY: 160, mirror: { x: 540, y: 384, w: 1010, h: 350 }, skull: { x: 545, y: 385, k: 318 }, stemTop: 45, glass: { x0: 0, x1: 1080, y0: 165, y1: 1095 }, horizon: 975, moon: { x: 543, y: 815, r: 58 }, charm: { x: 540, y: 562, len: 90 }, dash: { y0: 1095, y1: 1350 }, dial: { x: 572, y: 1238, w: 250, h: 62 }, wheel: { x: 285, y: 1265, r: 190 }, seats: { left: [0, 365], right: [672, 1080], top: 1352, mid: 1610 }, ring: null, capY: 1420,
    heads: { him: { x: 160, y: 832, k: 432, yaw: 82 }, her: { x: 912, y: 842, k: 432, yaw: -82 } } },
  FRONT: { key: "I4", shots: "1b, 5, 12, 13, 14, 15, 16, 21, 22, 23, 24, 25, 27, 28", what: "through the windscreen: her left, him right, the girl between them behind, the rear window with road + moon behind the heads, HER SIDE WINDOW as black glass at the left edge, dash top + dial + wheel at the bottom",
    roofY: 120, rear: { x0: 215, x1: 1010, y0: 190, y1: 700 }, horizon: 590, moon: { x: 800, y: 330, r: 60 }, side: { x0: 0, x1: 262, y0: 215, y1: 1060, skull: { x: 112, y: 610, k: 330 } }, mirror: { x: 600, y: 222, w: 330, h: 104 }, bench: { y: 850 }, frontBench: { y: 1275 }, dash: { y0: 1530, y1: 1920 }, dial: { x: 540, y: 1650, w: 380, h: 84 }, wheel: { x: 805, y: 1560, r: 235 }, capY: 230,
    heads: { her: { x: 345, y: 885, k: 385, yaw: 30 }, him: { x: 842, y: 850, k: 385, yaw: -25 }, girl: { x: 594, y: 950, k: 270, yaw: 10 } } },
  REAR: { key: null, shots: "4, 7, 10, 11", what: "the back seat from the gap between the front seats: the girl big under / out of the striped blanket, the doll, wine red bench with cream piping, rear window with the night above her",
    roofY: 90, rear: { x0: 90, x1: 990, y0: 160, y1: 610 }, bench: { y: 640 }, seat: { y: 1500 }, capY: 200, heads: { girl: { x: 540, y: 960, k: 470, yaw: 12 } } },
  ASH: { key: null, shots: "2, 29", what: "very close and low: the back of the front bench on the driver's side with the chrome ashtray + lid, the inside black; floor dark; only hands come in",
    ash: { x: 540, y: 1130, w: 470, h: 210 }, capY: 260, heads: {} },
  SIDE: { key: null, shots: "8, 15 (tight)", what: "her side window as black glass over the whole frame: grass and moon run past dimly, the skull in it; at the right edge her own veil and cheek from behind, never turning",
    glass: { x0: 40, x1: 900, y0: 130, y1: 1560 }, sill: 1560, skull: { x: 470, y: 900, k: 560 }, capY: 230, heads: { her: { x: 985, y: 980, k: 620, yaw: 150 } } },
  FOG: { key: null, shots: "13", what: "the windscreen from inside, his head from behind right in front; the fogged glass fills the frame, the skull drawn in the fog right beside his ear, his sleeve wipes an arc of clear night",
    skull: { x: 690, y: 820, k: 560 }, capY: 1400, heads: { him: { x: 330, y: 1010, k: 520, yaw: 140 } } },
  PHONE: { key: null, shots: "11, 12 start", what: "the phone on the dash shelf lights up beside the wheel, the photo: the girl and her mother cheek to cheek, laughing",
    phone: { x: 540, y: 960, w: 430, h: 800, tilt: -6 }, capY: 230, heads: {} },
  OVER: { key: "I5", shots: "18, 20", what: "from behind the front bench, tight: her lovely face for real, leaning over from her seat, four long teeth to her chin; he lower left in profile, looking up at her",
    horizon: 700, moon: { x: 940, y: 330, r: 52 }, mirror: { x: 812, y: 150, w: 500, h: 170 }, roofY: 70, dash: { y0: 1235, y1: 1600 }, dial: { x: 915, y: 1440, w: 280, h: 66 }, wheel: { x: 530, y: 1455, r: 215 }, bench: { y: 1655 }, capY: 1500, heads: { her: { x: 640, y: 760, k: 620, yaw: -22 }, him: { x: 172, y: 1085, k: 470, yaw: 70 }, girl: { x: 300, y: 1400, k: 300, yaw: 60 } } },
  JAW: { key: "I7", shots: "26", what: "from the back seat: the jaw open to the roof over him, the girl pushes the doll crosswise between the teeth",
    mirror: { x: 410, y: 243, w: 392, h: 128 }, roofY: 110, horizon: 497, moon: { x: 885, y: 258, r: 94 }, dash: { y0: 603, y1: 900 }, dial: { x: 437, y: 728, w: 210, h: 52 }, wheel: { x: 125, y: 742, r: 184 }, midBench: { y: 852 }, benchTop: 1325, doll: { x: 690, y: 900 }, capY: 1450, heads: { him: { x: 112, y: 892, k: 332, yaw: 60 }, girl: { x: 335, y: 1110, k: 345, yaw: 55 }, her: { x: 760, y: 720, k: 470, yaw: -50 } } },
  ROAD: { key: null, shots: "9", what: "outside, low behind the car: moon with halo, the straight pale road, waist-high grass in moving bands, one big old car from behind and a bit from the right, her pale dress far too long out of the door, the skull in its rear window",
    horizon: 1010, moon: { x: 770, y: 560, r: 92 }, car: { x: 470, y: 1240, w: 620 }, capY: 230, heads: {} },
  ABOVE: { key: null, shots: "19", what: "from above in the moonlight: a sea of grass, the road leaving at one edge, the dark car cuts a pale track through it", car: { x: 540, y: 900, w: 210 }, capY: 1450, heads: {} },
  PEDAL: { key: null, shots: "19 start", what: "his shoe stamps the brake pedal: it sinks as if into water", capY: 1450, heads: {} },
  DOOR: { key: null, shots: "30", what: "the house door at sunrise: half a wall, bougainvillea, warm light from inside; the mother pulls the girl to her, he stands before them",
    door: { x0: 470, x1: 900, y0: 330, y1: 1800 }, capY: 220, heads: { wife: { x: 640, y: 780, k: 300, yaw: -25 }, girl: { x: 520, y: 1160, k: 262, yaw: 80 }, him: { x: 175, y: 740, k: 330, yaw: 120 } } },
  KITCHEN: { key: "I9", shots: "31, 33 (her small behind), 34", what: "as the key: her at the table under the radio, sunrise in the window left, blue tiles, chillies; doll, coffee pot; father's back at the left edge, the girl at the bottom",
    window: { x0: 165, x1: 460, y0: 200, y1: 520 }, radio: { x: 840, y: 160, w: 250 }, table: { y: 1000 }, doll: { x: 430, y: 1190, k: 260 }, pot: { x: 865, y: 1170, w: 420 }, capY: 1500, heads: { her: { x: 590, y: 480, k: 330, yaw: -8 }, him: { x: 40, y: 250, k: 420, yaw: 100 }, girl: { x: 470, y: 1500, k: 360, yaw: 150 } } },
  POT: { key: "I9", shots: "32", what: "the belly of the coffee pot fills the frame: her skull in it, bulged, an even short row that opens to five short teeth", pot: { x: 540, y: 960, r: 470 }, skull: { x: 540, y: 960, k: 560 }, capY: 1500, heads: {} },
  WIFE: { key: null, shots: "33, 34", what: "at the table, over his shoulder and then turned round: the wife with the ring between two fingers; for 34 his face big, the girl shaking her head low left, her at the table behind them",
    capY: 230, heads: { wife: { x: 600, y: 800, k: 470, yaw: -20 }, him: { x: 640, y: 800, k: 480, yaw: -15 }, girl: { x: 210, y: 1270, k: 330, yaw: 50 }, her: { x: 985, y: 840, k: 210, yaw: -25 } } },
};
export const STATES = { 1: [0, 5], 2: [0, 4], 3: [[0, 1], 4], 6: [[1, 2], [4, 3]], 12: [[2, 3], [3, 2]], 13: [3, 2], 16: [[3, 4], [2, 1]], 18: [4, 1], 21: [[4, 3], [1, 2]], 22: [[3, 2], [2, 3]], 25: [[2, 5], [3, 0]], 26: [5, 0], 27: [[5, 2], [0, 5]], 32: [0, 5], 34: [[0, 1], 5] };
export function cam(z = 1, [px, py] = [540, 960], [dx, dy] = [0, 0], rot = 0) { const r = (v) => Math.round(v * 1000) / 1000; return `translate(${r(px + dx)} ${r(py + dy)})${rot ? ` rotate(${r(rot)})` : ""} scale(${r(z)}) translate(${r(-px)} ${r(-py)})`; }
export function shake(t, amp = 1) {
  const s = (f, p) => Math.sin(t * f * 6.283 + p); let bump = 0;
  for (const at of [2.2, 6.1, 9.3, 14.2, 18.7, 22.6, 27.4, 31.9]) { const d = t - at; if (d > 0 && d < 0.9) bump += 6 * Math.exp(-d * 5) * Math.sin(d * 24); }
  return { x: amp * (0.8 * s(1.7, 0.4) + 0.5 * s(3.1, 1.9)), y: amp * (1.1 * s(2.3, 0) + 0.6 * s(5.3, 1.1) + bump), r: amp * (0.05 * s(0.9, 0.7) + 0.012 * bump) };
}
export { clamp };
