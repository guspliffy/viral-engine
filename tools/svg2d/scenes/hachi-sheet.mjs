// Legend "Hachishakusama" design sheet: one still per design (t = index + 0.5), no sound, no story.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/hachi-sheet.mjs out/hachi/sheet.mp4 --stills 0.5,1.5,... --dir out/hachi/sheet
// Order (v2, + 34-39 for Sol r1): frame 0, the day sets, the night room, THE MOMENT, the salt, dawn, the van, the Jizo, the ending (E4),
// then the cast rows, heads, her hat + hands + shadow, and the scale lineup (2 m hedge, 1.8 m lintel, her 2.4 m).
import * as HS from "../lib/legend-hachi.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 40;
const svg = (b, vig = 0.75) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${HS.defs()}${b}${HS.vignette(vig)}${HS.grade()}</svg>`;
const bg = (c) => `<rect width="${W}" height="${H}" fill="${c}"/>`;
const floor = (y, c = "#9c9a88") => `<rect x="0" y="${y}" width="${W}" height="${H - y}" fill="${c}"/><path d="M0,${y} L${W},${y}" stroke="#4a4840" stroke-width="3"/>`;
const head = (x, y, sc, body) => `<g transform="translate(${x},${y}) scale(${sc})">${body}</g>`;
// metre marks for the scale lineup (no numerals: one tick per 50 cm, a longer one per metre)
const ruler = (x, y, k) => Array.from({ length: 6 }, (_, i) => `<path d="M${x},${y - i * 50 * k} l${i % 2 ? 18 : 40},0" stroke="#5a564c" stroke-width="${i % 2 ? 2 : 4}"/>`).join("") + `<path d="M${x},${y} L${x},${y - 250 * k}" stroke="#5a564c" stroke-width="2"/>`;

const shots = [
  // 0-1 frame 0: Grandma's hand over Kenta's eyes, the hat gliding along the hedge outside
  (t) => HS.window(t, {}).svg,
  (t) => HS.window(t, { glide: 0.25, fingers: 1, grip: 1, push: 0.6 }).svg,
  // 2-4 the summer day
  (t) => HS.hedge(t, {}).svg,
  (t) => HS.hedge(t, { camName: "hat" }).svg,
  (t) => HS.paddies(t, {}).svg,
  // 5-7 the engawa: Grandpa's tea, the cup falls and breaks
  (t) => HS.engawa(t, {}).svg,
  (t) => HS.engawa(t, { fall: 0.45, cam: "cup", grandpa: { mood: "scared" } }).svg,
  (t) => HS.engawa(t, { fall: 1, grandpa: { mood: "pale" } }).svg,
  // 8 the stairs: "Grandpa" coming down, the hand on the bad knee
  (t) => HS.stairs(t, { creak: 1 }).svg,
  (t) => HS.stairs(t, { creak: 1, cam: "knee" }).svg,
  // 9-12 the upstairs room at night
  (t) => HS.room(t, { tap: 1 }).svg,
  (t) => HS.room(t, { cam: "door", shadow: 1, bend: 1 }).svg,
  (t) => HS.room(t, { cam: "window", tap: 1 }).svg,
  (t) => HS.room(t, { cam: "bowl", black: [0, 0, 1, 0] }).svg,
  // 13-14 THE MOMENT: her bent shadow on the shoji
  (t) => HS.shojiShadow(t, { bend: 1, lean: 0.4 }).svg,
  (t) => HS.shojiShadow(t, { bend: 1, lean: 0.5, push: 1 }).svg,
  (t) => HS.shojiShadow(t, { bend: 0, lean: 0.2 }).svg,
  // 15-16 Kenta holding his breath
  (t) => HS.kentaClose(t, { breath: 1, tear: 0.6, shadow: 0.3 }).svg,
  (t) => HS.kentaClose(t, { breath: 1, hand: 1, eyes: 1, tear: 1, shadow: 0.7 }).svg,
  // 17-18 the salt line, then it blackens from the gap
  (t) => HS.saltLine(t, { pour: 0.6, tip: 0.85 }).svg,
  (t) => HS.saltLine(t, { pour: 1, black: 0.45, feet: 1, toes: 1 }).svg,
  // 19 dawn: every bowl black, Grandpa at the open door
  (t) => HS.morning(t, {}).svg,
  // 20-22 the kei van
  (t) => HS.van(t, {}).svg,
  (t) => HS.van(t, { cam: "window", press: 1 }).svg,
  (t) => HS.van(t, { cam: "hands" }).svg,
  // 23-24 the Jizo at the village edge, whole (the van passes) and broken in the rain
  (t) => HS.jizo(t, { pass: 0.55 }).svg,
  (t) => HS.jizoBroken(t, {}).svg,
  // 25-26 ending E4: your own bedroom door, her shadow bent under the top of the frame
  (t) => HS.homeDoor(t, { bend: 1, lean: 0.3 }).svg,
  (t) => HS.homeDoor(t, { bend: 1, lean: 0.6, push: 1 }).svg,
  // 27 cast by day
  (t) => bg("#dcd8c6") + floor(1700) + [
    HS.uncle(110, 1700, 4.0, { v: 0, dir: 1, eyes: "open" }), HS.uncle(290, 1700, 4.0, { v: 1, dir: 1, eyes: "open" }), HS.uncle(470, 1700, 4.0, { v: 2, dir: -1, eyes: "open" }),
    HS.grandpa(650, 1700, 4.0, { dir: -1, cup: 1, mood: "calm" }), HS.grandma(820, 1700, 4.0, { dir: -1, worry: 0.2 }), HS.kenta(975, 1700, 4.0, { dir: -1, net: 1, cage: 1 }),
  ].map((c) => c.svg).join(""),
  // 28 poses: Kenta (walk, look up + shock, pyjamas sitting, pouring, eyes squeezed), Grandpa (knee, sit), Grandma (reach)
  (t) => bg("#cfcfd6") + floor(900, "#a8a8a8") + floor(1760, "#a8a8a8") + [
    HS.kenta(150, 900, 4.6, { walk: 0.25, net: 1, dir: 1 }), HS.kenta(420, 900, 4.6, { lookUp: 1, shock: 1, dir: 1 }), HS.kenta(680, 900, 4.6, { pj: 1, sit: 1, breath: 1 }), HS.kenta(930, 900, 4.6, { pj: 1, pour: 1, dir: -1 }),
    HS.kenta(150, 1760, 4.6, { pj: 1, squeeze: 1, dir: 1 }), HS.grandpa(420, 1760, 4.6, { knee: 1, mood: "stern", dir: 1 }), HS.grandpa(690, 1760, 4.6, { sit: 1, mood: "pale", dir: -1 }), HS.grandma(940, 1760, 4.6, { reach: 1, dir: -1, worry: 1 }),
  ].map((c) => c.svg).join(""),
  // 29 heads: Kenta (calm, held breath, squeezed shut, shock), Grandpa (stern, pale, scared), Grandma, the three uncles
  (t) => bg("#e2ddd0") + [
    head(190, 230, 12, HS.kentaHead({})), head(540, 230, 12, HS.kentaHead({ breath: 1 })), head(890, 230, 12, HS.kentaHead({ squeeze: 1 })),
    head(190, 640, 12, HS.kentaHead({ shock: 1, lookUp: 1, lookY: -1 })), head(540, 640, 12, HS.grandpaHead({ mood: "stern" })), head(890, 640, 12, HS.grandpaHead({ mood: "pale" })),
    head(190, 1060, 12, HS.grandpaHead({ mood: "scared" })), head(540, 1060, 12, HS.grandmaHead({ worry: 1 })), head(890, 1060, 12, HS.grandmaHead({ squeeze: 1 })),
    head(190, 1480, 12, HS.uncleHead({ v: 0, eyes: "open" })), head(540, 1480, 12, HS.uncleHead({ v: 1, eyes: "down" })), head(890, 1480, 12, HS.uncleHead({ v: 2, eyes: "shut" })),
  ].join(""),
  // 30 her: the hat (from below, from above), the long hands (open, curled, pressed flat), the shadow bending
  (t) => bg("#8e9aa6") + HS.hat(330, 330, 280, { pitch: 0.4, t }) + HS.hat(790, 380, 240, { pitch: -0.5, t, shade: 1 }) +
    HS.hachiHand(150, 720, 16, { rot: 90, curl: 0.15, spread: 0.6 }) + HS.hachiHand(470, 720, 16, { rot: 90, curl: 0.8, spread: 0.3 }) + HS.hachiHand(790, 720, 16, { rot: 90, curl: 0.03, spread: 0.8, press: 1 }) +
    [0, 0.5, 1].map((b, i) => `<clipPath id="sp${i}"><rect x="${60 + i * 340}" y="1296" width="300" height="504"/></clipPath><rect x="${60 + i * 340}" y="1296" width="300" height="504" fill="#f2c27a"/><g clip-path="url(#sp${i})"><g transform="translate(${190 + i * 340},1800) scale(2.8)">${HS.hachiShadow({ bend: b, lean: 0.3, t }).svg}</g></g><rect x="${50 + i * 340}" y="1270" width="320" height="28" fill="#3a2616"/>`).join(""),
  // 31 scale: the 2 m hedge (her hat above it), a 1.8 m lintel (Grandpa fits, she would have to bend), her 2.4 m, Kenta
  (t) => {
    const g = 1800, k = 3.4;
    return bg("#d6d8cc") + floor(g) + ruler(40, g, k) +
      `<rect x="80" y="${g - 200 * k}" width="300" height="${200 * k}" fill="#2f5a3a"/><path d="M80,${g - 200 * k} L380,${g - 200 * k}" stroke="#1b3526" stroke-width="6"/>` +
      HS.hachi(330, g, k, { t }).svg +
      `<rect x="560" y="${g - 180 * k}" width="${96 * k}" height="${180 * k}" fill="none" stroke="#4a3220" stroke-width="16"/><rect x="552" y="${g - 180 * k - 30}" width="${96 * k + 16}" height="30" fill="#4a3220"/>` +
      HS.grandpa(640, g, k, { dir: 1, mood: "calm" }).svg + HS.grandma(800, g, k, { dir: -1 }).svg + HS.kenta(960, g, k, { dir: -1 }).svg;
  },
  // 34-39 (Sol r1): the duck in stages, the toes at the gap, her stride at the van window, the leaves pushed, his own arm
  (t) => HS.shojiShadow(t, { bend: 0.45, lean: 0.15 }).svg,
  (t) => HS.shojiShadow(t, { bend: 0.72, lean: 0.3, push: 0.5 }).svg,
  (t) => HS.saltLine(t, { pour: 1, feet: 0.7, toes: 1, black: 0 }).svg,
  (t) => HS.van(t, { cam: "window", enter: 0.8, press: 0.25, phase: 0.6 }).svg,
  (t) => HS.hedge(t, { camName: "hat", glide: 0.9, leafPush: 1 }).svg,
  (t) => HS.kentaClose(t, { breath: 1, eyes: 1, hand: 0.35, shadow: 0.55 }).svg,
];
export function draw(t) { HS.resetIds(); return svg(shots[Math.min(shots.length - 1, Math.floor(t))](t)); }
