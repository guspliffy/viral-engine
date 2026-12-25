// The coin game: THE PLAN every part shares: which framing shows what, who is where (screen px), where the paper and the coin lie. Director, 25 Dec 2026.
// ============================== USAGE ==============================
//   import * as KP from "./legend-ko-plan.mjs";
//   KP.VIEWS[name]        { shots, what, people: { mio, yui, dead: [x, y, k] }, skull: [x, y, k], paper: [tl, tr, br, bl] | null, table, candle: [x, y (foot of the flame's dish), h (candle + dish height, px)] , ... }
//                         people: x, y = HEAD CENTRE in screen px, k = px from crown to chin (without hair volume).   skull: centre of the skull, k = px from the brow (between the ears) to the chin, mouth shut.
//   KP.at(view, u, v)     a point of the paper -> screen [x, y] (true perspective of that view's paper corners).   KP.scale(view, u, v) -> [px per 1 u, px per 1 v] there.   Works off the paper too (the table is the same plane).
//   KP.SPOT               the coin's resting places in paper coordinates: no, yes, gate, candle, mid.      KP.coin(view, [u, v]) -> { x, y, rx, ry } its ellipse.   KP.RU = its radius in u
//   KP.push(z, [px, py], dx, dy)  -> transform string for a push about a screen point. Sets draw 120 px past every frame edge, so pushes to 1.12 and drifts of 60 px show no border.
//   KP.wire(view)         grey boxes: paper, words, spots, table, heads, skull, candle (for a first layout beside the key)
// ONE GEOGRAPHY. Low round table in the middle of the room, the smoke hole straight over it. NORTH Mio, behind her the paper sliding doors. SOUTH Yui, behind her the dark end of the room (chest of drawers, a hanging scroll, then only black). WEST the candle. EAST the folded bedding.
//   PAPER COORDINATES as Yui reads it (= the picture of MIO and TOP): u 0 = left edge .. 1 = right edge, v 0 = top (Mio's side, the red gate) .. 1 = bottom (Yui's side).  NO is left, YES is right, the gate is top middle.
//   MIO views  = from Yui's eyes, looking north: paper upright, candle LEFT, bedding right.          Mio's star clip: viewer's right. She uses her right hand = viewer's LEFT. Yui's own finger comes in from the lower RIGHT.
//   YUI views  = from Mio's eyes, looking south: paper upside down (YES left, NO right), candle RIGHT.  Yui's braid: viewer's left. She uses her right hand = viewer's LEFT. Mio's own finger comes in from the lower RIGHT.
//   SIDE views = from the west over the candle, looking east: Mio LEFT, Yui RIGHT, candle in front in the middle, bedding behind; NO is near us, YES is far.
//   TOP views  = straight down, as MIO: Mio's arm from the TOP, Yui's arm from the BOTTOM, candle left.
// CAPTIONS sit at y 150-420: no face there (crowns and the skull's brow from y 430; the creature's neck, ears and arms may cross the band). Nothing important below y 1640 or right of x 960 below y 900 (TikTok's buttons).
export const SPOT = { no: [0.27, 0.70], yes: [0.73, 0.70], gate: [0.5, 0.34], candle: [-0.16, 0.55], mid: [0.5, 0.70] };   // the words stand at v .30-.56 above the no / yes spots, the gate sign at v .04-.20
export const WORD = { no: [0.27, 0.43, 0.27, 0.24], yes: [0.73, 0.43, 0.34, 0.24], gate: [0.5, 0.12, 0.12, 0.15] };   // centre u, v, width, height
export const RU = 0.085;
const V = (shots, what, o) => ({ shots, what, people: {}, ...o });
export const VIEWS = {
  MIO: V("1 30", "key n1 / p9. FRAME 0 = THE THUMBNAIL. Mio big, lit from below, looks at us; the skull folds down over her hair. Table top from y 1425, paper, coin, two fingers. 30 = the same camera to the pixel, blue: Yui (dead) hangs where the skull was, only Mio's finger", { people: { mio: [540, 1015, 360], dead: [500, 640, 330] }, skull: [545, 590, 345], paper: [[345, 1455], [735, 1455], [875, 1655], [205, 1655]], table: { cx: 540, cy: 1835, rx: 830, ry: 410 }, candle: [135, 1600, 220], eyeline: 830 }),
  MIONEAR: V("4 13 14A 18 19 25A", "key i4. Mio near, the jaw beside her ear (viewer's left)", { people: { mio: [650, 1010, 480] }, skull: [265, 830, 540], paper: [[300, 1560], [860, 1560], [1010, 1860], [150, 1860]], table: { cx: 580, cy: 2010, rx: 1050, ry: 500 }, candle: [70, 1690, 260] }),
  MIOFACE: V("21 31", "only her face; blurred nothing behind: quiet dark panes", { people: { mio: [540, 990, 760] }, skull: null, paper: null }),
  MIOWIDE: V("28 29", "from Yui's empty place, further back and lower: Mio small, the whole room, the square smoke hole over her with the sky in it", { people: { mio: [540, 1230, 215], dead: [600, 900, 180] }, skull: [540, 560, 240], paper: [[430, 1475], [650, 1475], [705, 1570], [375, 1570]], table: { cx: 540, cy: 1580, rx: 420, ry: 130 }, candle: [300, 1530, 120], hole: [[400, 250], [680, 250], [730, 420], [350, 420]], floor: 1330 }),
  YUI: V("2 8 17", "key n2. Yui big over the table, Mio's hair and shoulder at the lower left edge", { people: { yui: [590, 900, 440], mio: [120, 1300, 420] }, skull: null, paper: [[330, 1420], [800, 1420], [960, 1650], [170, 1650]], flip: true, table: { cx: 560, cy: 1790, rx: 860, ry: 420 }, candle: [945, 1545, 210] }),
  YUIFACE: V("16", "only her face", { people: { yui: [540, 980, 760] }, skull: null, paper: null }),
  COIN: V("5a 5b", "key p5, p5b-fix. Low at the table, the coin huge in front, Yui behind it, big. ONE camera for both: 5a = pushed in on the coin (KP.PUSH5), 5b = pulls back up to her face", { people: { yui: [540, 830, 400] }, skull: null, paper: [[150, 1290], [930, 1290], [1210, 1700], [-130, 1700]], flip: true, coinRx: 235, coinAt: [540, 1490], table: { cx: 540, cy: 1900, rx: 1200, ry: 690 }, candle: null }),
  MACRO: V("5b", "very low and near: COIN blown up (x 2.0, y 2.6 round the coin), the coin fills the width, Yui's side of the table behind it; no face (F1, 25 Dec 2026)", { people: { yui: [600, -420, 880] }, skull: null, paper: [[-190, 670], [1370, 670], [1930, 1736], [-750, 1736]], flip: true, coinRx: 480, coinF: 0.43, coinAt: [590, 1190], table: { cx: 590, cy: 2256, rx: 2400, ry: 1794 }, candle: null }),
  YUIGRAB: V("23", "key i5 (staging). From Mio's side: Yui throws herself forward, her free (viewer's right) hand comes straight at the lens and fills the picture", { people: { yui: [430, 860, 400] }, skull: null, hand: [640, 1180, 620], paper: [[330, 1500], [800, 1500], [960, 1730], [170, 1730]], flip: true, table: { cx: 560, cy: 1870, rx: 860, ry: 420 }, candle: null }),
  YUIFLOOR: V("25B 26", "from Mio's side, lower: Yui has fallen back on the mats, holds her own empty finger up in the last candle light; behind her only black. 26 = the black fingers, she goes back into the dark (k 340 -> 190)", { people: { yui: [540, 940, 340], yui26: [540, 860, 190] }, skull: null, paper: null, floor: 1250, candle: null }),
  BRAID: V("6A", "very near: wet fur, the small grey hand in the torn red sleeve closes round the braid; right beside it the clean badge", { grip: [560, 1010], hand: 420, badge: [330, 1180, 300], paper: null }),
  SIDE: V("6B 10 11A 14B 24", "key p6. Both sisters, fingers on the coin; between and behind them its neck comes down like a rope from the smoke hole; the skull hangs CLOSE above both", { people: { mio: [285, 1060, 300], yui: [800, 960, 315] }, skull: [560, 640, 330], paper: [[390, 1360], [720, 1360], [810, 1500], [290, 1500]], side: true, table: { cx: 545, cy: 1540, rx: 560, ry: 260 }, candle: [690, 1650, 215] }),
  SIDENEAR: V("7 9", "key n7. The skull between them, very big, black finger across its teeth; half of Mio at the left edge, half of Yui at the right", { people: { mio: [110, 1270, 430], yui: [975, 1200, 450] }, skull: [540, 780, 600], paper: null, table: { cx: 540, cy: 1960, rx: 900, ry: 260 }, candle: [540, 1720, 260] }),
  TOP: V("3 15 20", "key p3. Straight down, near: words, coin, two arms. The four coin moves", { paper: [[-50, 500], [1130, 500], [1130, 1420], [-50, 1420]], table: "all", candle: null }),
  TOPWIDE: V("11B 12A", "straight down, wider: the candle in its dish at the left is seen; both girls' arms, the tops of their heads come in at the edges when they are pulled flat", { paper: [[330, 640], [1030, 640], [1030, 1190], [330, 1190]], table: "all", candle: [215, 940, 0], people: { mioTop: [640, 380, 300], yuiTop: [700, 1500, 330] } }),
  WAX: V("22", "macro: the coin with cooled wax, Mio's one finger slides to its edge", { coinRx: 430, coinAt: [500, 1050], paper: null, table: "all" }),
  WAXRAM: V("12A", "macro of TOPWIDE: the coin rammed against the dish (left, out of the picture), Mio's arm from the top right, Yui's from the bottom, its hand from the right over the paper (F1, 25 Dec 2026)", { coinRx: 370, coinF: 0.64, coinAt: [540, 1040], paper: [[301, -161], [4641, -161], [4641, 2023], [301, 2023]], table: "all", candle: null }),
  SKULL: V("27", "key p27. The skull turns from the dark to us and fills the picture; Mio small behind it at the lower right; the coin under its black finger at the lower left", { people: { mio: [890, 1390, 120] }, skull: [480, 960, 900], coinAt: [250, 1690], coinRx: 95, paper: null, table: { cx: 640, cy: 1680, rx: 560, ry: 150 }, floor: 1500 }),
};
export const PUSH5 = [1.55, [540, 1490]];   // shot 5a: KP.push(...PUSH5) on the COIN view, then down to 1 for 5b
const solve = (q) => { // homography unit square -> quad (tl, tr, br, bl)
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q, dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3, D = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / D, h = (dx1 * sy - sx * dy1) / D;
  return [x1 - x0 + g * x1, x3 - x0 + h * x3, x0, y1 - y0 + g * y1, y3 - y0 + h * y3, y0, g, h];
};
const HM = {};
function hom(view) { const w = VIEWS[view]; if (!w) throw new Error(`plan: no view ${view}`); if (!w.paper) throw new Error(`plan: ${view} shows no paper`); return HM[view] ??= solve(w.paper); }
export function at(view, u, v) {
  const w = VIEWS[view], h = hom(view); if (w.flip) { u = 1 - u; v = 1 - v; } if (w.side) { [u, v] = [v, 1 - u]; }   // side: screen left = Mio's edge (v 0), screen bottom = the candle's edge (u 0)
  const d = h[6] * u + h[7] * v + 1; return [(h[0] * u + h[1] * v + h[2]) / d, (h[3] * u + h[4] * v + h[5]) / d];
}
export function scale(view, u, v) { const e = 0.01, a = at(view, u - e, v), b = at(view, u + e, v), c = at(view, u, v - e), d = at(view, u, v + e); return [Math.hypot(b[0] - a[0], b[1] - a[1]) / (2 * e), Math.hypot(d[0] - c[0], d[1] - c[1]) / (2 * e)]; }
export function coin(view, [u, v]) {
  const w = VIEWS[view]; if (w.coinAt) return { x: w.coinAt[0], y: w.coinAt[1], rx: w.coinRx, ry: w.coinRx * (w.coinF ? w.coinF : view === "WAX" ? 0.62 : view === "COIN" ? 0.36 : 0.3) };
  const [x, y] = at(view, u, v), [su, sv] = scale(view, u, v), rx = RU * (w.side ? sv * 1.25 : su), q = w.paper, asp = Math.abs(q[3][1] - q[0][1]) / ((Math.abs(q[1][0] - q[0][0]) + Math.abs(q[2][0] - q[3][0])) / 2);
  return { x, y, rx, ry: view.startsWith("TOP") ? rx : rx * Math.min(1, asp * 1.28) };
}
export const push = (z = 1, [px, py] = [540, 960], dx = 0, dy = 0) => `translate(${(px * (1 - z) + dx).toFixed(2)} ${(py * (1 - z) + dy).toFixed(2)}) scale(${z.toFixed(5)})`;
export function wire(view) {
  const w = VIEWS[view]; let s = `<rect width="1080" height="1920" fill="#39424e"/><rect y="150" width="1080" height="270" fill="#4a5560"/>`;
  if (w.floor) s += `<rect y="${w.floor}" width="1080" height="700" fill="#59603f"/>`;
  if (w.hole) s += `<polygon points="${w.hole.join(" ")}" fill="#6c8cc0"/>`;
  if (w.table === "all") s += `<rect width="1080" height="1920" fill="#8a5a3a"/>`;
  const head = ([x, y, k], c, l) => `<ellipse cx="${x}" cy="${y}" rx="${k * 0.4}" ry="${k / 2}" fill="${c}" stroke="#111" stroke-width="5"/><text x="${x}" y="${y}" font-size="40" text-anchor="middle">${l}</text>`;
  if (w.skull) s += `<path d="M${w.skull[0]} -20V${w.skull[1]}" stroke="#222" stroke-width="${w.skull[2] * 0.4}"/>` + head(w.skull, "#cbbf9f", "skull");
  const far = Object.entries(w.people).map(([k, p]) => head(p, k.startsWith("mio") ? "#7db07d" : k === "dead" ? "#b8c4d0" : "#e88a4a", k)).join("");
  s += far; if (w.table && w.table !== "all") s += `<ellipse cx="${w.table.cx}" cy="${w.table.cy}" rx="${w.table.rx}" ry="${w.table.ry}" fill="#8a5a3a" stroke="#111" stroke-width="5"/>`;
  if (w.paper) { s += `<polygon points="${w.paper.join(" ")}" fill="#e8d8b0"/>`; for (const [k, [u, v, a, b]] of Object.entries(WORD)) s += `<polygon points="${[[u - a / 2, v - b / 2], [u + a / 2, v - b / 2], [u + a / 2, v + b / 2], [u - a / 2, v + b / 2]].map((p) => at(view, ...p)).join(" ")}" fill="${k === "gate" ? "#c43a2c" : k === "yes" ? "#333" : "#777"}"/>`; }
  if (w.paper || w.coinAt) for (const k of w.coinAt ? ["yes"] : Object.keys(SPOT)) { const c = coin(view, SPOT[k]); s += `<ellipse cx="${c.x}" cy="${c.y}" rx="${c.rx}" ry="${c.ry}" fill="${k === "yes" ? "#e0a030" : "none"}" stroke="#a06a20" stroke-width="4"/>`; }
  if (w.candle) s += `<rect x="${w.candle[0] - 22}" y="${w.candle[1] - (w.candle[2] || 44)}" width="44" height="${w.candle[2] || 44}" fill="#ffe08a"/>`;
  if (w.hand) s += Array.isArray(w.hand) ? `<circle cx="${w.hand[0]}" cy="${w.hand[1]}" r="${w.hand[2] / 2}" fill="none" stroke="#fff" stroke-width="6"/>` : "";
  return s + `<text x="30" y="80" font-size="60" fill="#fff">${view} ${w.shots}</text>`;
}
