// Legend "Bloody Mary" design sheets: one still per cell (t = index + 0.5), no sound, no story timing.
//   node tools/svg2d/render.mjs tools/svg2d/scenes/mary-sheet.mjs out/legend-mary/c.mp4 --stills $(seq -s, 0.5 1 58.5) --dir out/legend-mary/cells
//   frame 0 strip (0-2.5 s at 12 fps): --stills t = 100 + i / 12, i = 0..30 (t >= 100 draws frame0(t - 100))
//   measuring: MARY_KEY=mary | face floods that layer pure green; diff against the normal still = its pixel box
// cells: CELLS below, grouped by sheet (people / mary / sets / hands / shots); the sheet builder montages them.
import * as BM from "../lib/legend-mary.mjs";
const lerp = (a, b, u) => a + (b - a) * u;
import { attachedArm } from "../lib/limbs.mjs";
export const W = 1080, H = 1920, FPS = 30, DUR = 103;
if (process.env.MARY_KEY) BM.setKey(process.env.MARY_KEY);
// T: the time every cell draws at (the sheet uses 1.3; the board sets it per frame through cell())
let T = 1.3;
const C = BM.C, R = (x, y, w, h, c, ex = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${ex}/>`;
// night grade per cell (A8): [warm pool x, y, strength]; measured after with the guide's luminance line
const GR = { 16: [900, 1650, 1], 18: [640, 1500, 1], 19: [640, 1500, 1], 21: [640, 1500, 0.8], 26: [540, 1100, 0.8], 30: [380, 1500, 1],
  37: [700, 1500, 1], 38: [560, 900, 0.6], 39: [900, 1650, 1], 40: [900, 1650, 1], 41: [900, 1650, 1], 42: [640, 1500, 1], 44: [640, 1500, 1],
  45: [560, 900, 0.6], 10: [400, 600, 0.8], 25: [540, 1100, 0.8], 23: [700, 1000, 0.7], 47: [700, 1000, 0.7], 53: [540, 1000, 0.5], 64: [560, 800, 1, 650], 66: [700, 1000, 0.8], 49: [540, 1100, 0.8], 51: [540, 1100, 0.8], 54: [540, 1100, 0.8], 55: [640, 1500, 0.8], 57: [380, 1500, 1, 750], 58: [540, 900, 0.55] };
// anything after OVER is drawn after the night grade (frame 0: Mary's palm and Mia's eye whites keep their colours)
const OVER = "<!--over-->", f0 = (r) => r.svg + OVER + (r.over ?? "");
const svg = (b, vig = 0.55, g) => { const [a, o = ""] = b.split(OVER); return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${BM.defs()}${BM.printDefs()}${a}${g ? BM.grade(...g) : ""}${o}${BM.vignette(vig)}</svg>`; };
const card = (a = "#3b4a7e", b = "#7f93c4") => `<defs><linearGradient id="cardg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#cardg)"/>`;
const floor = (y) => R(0, y, W, 8, "#566a9e");
const LT = { dir: [-1, -0.45], col: "#ffc070", a: 0.4 };
const fig = (o, t = T) => BM.fig({ lt: LT, ...o }, t);
// a turnaround (front, 3/4, side, back at one scale) + four expression heads
function turn(who, ex) {
  let s = card() + floor(1010);
  [0, 0.5, 1, -0.5].forEach((tu, i) => { s += BM.contact(150 + i * 260, 1010, 70) + fig({ who, x: 150 + i * 260, y: 1010, k: who === "mom" ? 5.2 : 5.9, turn: tu, view: i === 3 ? "back" : undefined }).svg; });
  ex.forEach((e, i) => { s += BM.headAt(who, 280 + (i % 2) * 520, 1250 + Math.floor(i / 2) * 470, 15, { th: 14, lt: LT, ...e }, T); });
  return s;
}
const counter = (y) => R(640, y, 460, 40, "#e9e5dd", `stroke="${BM.INK}" stroke-width="3"`) + R(660, y + 40, 440, 740, "#7d9cbc", `stroke="${BM.INK}" stroke-width="3"`) + R(700, y + 120, 18, 60, "#d9c08a", `rx="6"`);
const bagCell = (who, col, colS, o, extra = (f) => "") => { const c = BM.cam({ y: 0.95, f: 1500, cy: 760 }), b = BM.sleepingBag(c, 0, 0.9, 2.3, col, colS, { sit: 1.85 }), f = fig({ who, ...b.seat, legs: "none", ...o }); return card("#5a4a72", "#8a7aa8") + R(0, 1000, W, 920, "#b0574e") + b.back + f.svg + b.front + extra(f); };

// a blanket held up in both fists and flung upward (b9): the top hem billows above, the plaid names it as a blanket
function blanket(A, B, up, spread, col = "#8f4f6a", colS = "#6f3550") {
  const P1 = [A.x - spread, A.y - up], P2 = [B.x + spread, B.y - up * 0.88], top = (u) => [P1[0] + (P2[0] - P1[0]) * u, P1[1] + (P2[1] - P1[1]) * u - Math.sin(u * Math.PI) * up * 0.22 + Math.sin(u * 9) * 14];
  const bot = (u) => [A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * u + Math.sin(u * Math.PI) * 50];
  let d = `M${A.x},${A.y} Q${A.x - spread * 0.7},${A.y - up * 0.35} ${P1[0]},${P1[1]}`;
  for (let i = 1; i <= 12; i++) { const [x, y] = top(i / 12), [qx, qy] = top((i - 0.5) / 12); d += ` Q${qx.toFixed(1)},${(qy - 18).toFixed(1)} ${x.toFixed(1)},${y.toFixed(1)}`; }
  d += ` Q${B.x + spread * 0.7},${B.y - up * 0.3} ${B.x},${B.y} Q${(A.x + B.x) / 2},${(A.y + B.y) / 2 + 60} ${A.x},${A.y} Z`;
  let pl = "";
  for (const v of [0.3, 0.55, 0.78]) { let q = ""; for (let i = 0; i <= 10; i++) { const u = i / 10, a = top(u), b = bot(u), x = a[0] + (b[0] - a[0]) * v, y = a[1] + (b[1] - a[1]) * v; q += (i ? " L" : "M") + x.toFixed(1) + "," + y.toFixed(1); } pl += `<path d="${q}" stroke="${colS}" stroke-width="10" fill="none" opacity="0.7"/>`; }
  for (const u of [0.2, 0.42, 0.62, 0.82]) { const a = top(u), b = bot(u); pl += `<path d="M${a[0].toFixed(1)},${a[1].toFixed(1)} L${b[0].toFixed(1)},${b[1].toFixed(1)}" stroke="${colS}" stroke-width="10" fill="none" opacity="0.55"/>`; }
  const id = "bkc" + Math.round(A.x + B.y);
  return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${col}"/><g clip-path="url(#${id})">${pl}</g><path d="${d}" fill="none" stroke="${BM.INK}" stroke-width="3.5" stroke-linejoin="round"/>`;
}
// b14 close: the cabinet drawer pulled open under the covered mirror; Mia's hand drops Zoe's red glasses in
function drawerClose() {
  const I = BM.INK, wood = "#8a6040", woodS = "#6a4630", woodHi = "#b08458";
  let s = R(0, 0, W, H, "#3a3f6a") + R(0, 0, W, 700, "url(#bm-paper)") + BM.glow(860, 520, 700, "warm", 0.45);
  s += BM.blanketDrape(90, -260, 900, 860, "#8f4f6a", "#6f3550", 1.3, 0);
  s += R(0, 640, W, 56, woodHi, `stroke="${I}" stroke-width="3"`) + R(0, 696, W, 1224, wood, `stroke="${I}" stroke-width="3"`);
  // the open drawer: dark inside (the one near-black, the hiding place), lit side walls, what lives in it
  s += `<path d="M70,760 L1010,760 L1050,1190 L30,1190 Z" fill="#2a1f26" stroke="${I}" stroke-width="3"/><path d="M70,760 L30,1190 L80,1190 L112,800 Z" fill="${woodS}"/><path d="M1010,760 L1050,1190 L1000,1190 L968,800 Z" fill="${woodHi}" opacity="0.7"/>`;
  s += `<ellipse cx="230" cy="1100" rx="120" ry="44" fill="#6f7fa8" stroke="${I}" stroke-width="3"/><path d="M130,1090 Q230,1060 330,1092" stroke="#56658c" stroke-width="5" fill="none"/>`; // a folded scarf
  s += `<circle cx="860" cy="1110" r="52" fill="#d9b25a" stroke="${I}" stroke-width="3"/><circle cx="860" cy="1110" r="20" fill="#2a1f26" stroke="${I}" stroke-width="2.5"/>`; // a tape roll
  s += `<rect x="380" y="1060" width="150" height="100" rx="6" fill="#e8e0d0" stroke="${I}" stroke-width="3" transform="rotate(-8 455 1110)"/><rect x="396" y="1074" width="118" height="72" fill="#7d9cbc" transform="rotate(-8 455 1110)"/>`; // an old photo, face up
  s += R(10, 1190, 1060, 300, wood, `stroke="${I}" stroke-width="4"`) + R(40, 1215, 1000, 250, "none", `stroke="${woodS}" stroke-width="5" rx="6"`) + `<ellipse cx="540" cy="1340" rx="34" ry="22" fill="#d9c08a" stroke="${I}" stroke-width="3"/>`;
  s += R(10, 1490, 1060, 20, woodS) + R(40, 1530, 1000, 330, "none", `stroke="${woodS}" stroke-width="5" rx="6"`) + `<ellipse cx="540" cy="1690" rx="34" ry="22" fill="#d9c08a" stroke="${I}" stroke-width="3"/>`;
  // the glasses, dropping (temples folded), and the hand that let go
  const gx = 470, gy = 950, r = 74, gl = (x) => `<circle cx="${x}" cy="${gy}" r="${r}" fill="#cfe0f0" fill-opacity="0.35" stroke="${C.zFrame}" stroke-width="13"/><circle cx="${x}" cy="${gy}" r="${r}" fill="none" stroke="${I}" stroke-width="3"/><circle cx="${x}" cy="${gy}" r="${r - 7}" fill="none" stroke="${I}" stroke-width="2"/><path d="M${x - 40},${gy - 30} Q${x - 20},${gy - 52} ${x + 6},${gy - 50}" stroke="#ffffff" stroke-width="7" fill="none" opacity="0.8" stroke-linecap="round"/>`;
  s += `<g transform="rotate(-14 ${gx} ${gy})"><path d="M${gx - 2 * r + 4},${gy + 10} L${gx + 30},${gy + 34} M${gx + 2 * r - 4},${gy + 10} L${gx + 2 * r + 60},${gy + 6}" stroke="${C.zFrame}" stroke-width="10" stroke-linecap="round"/>${gl(gx - r - 14)}${gl(gx + r + 14)}<path d="M${gx - 16},${gy - 12} Q${gx},${gy - 28} ${gx + 16},${gy - 12}" stroke="${C.zFrame}" stroke-width="11" fill="none"/></g>`;
  s += BM.contact(gx, 1150, 160, 0.5, 0.2);
  s += `<g filter="url(#bm-ol2)">${attachedArm({ root: { edge: "right", at: 0.3 }, hand: { x: gx + 2 * r + 40, y: gy - 6 }, scale: 0.85, sleeve: C.mPj, skin: C.mSkin, pose: "pinch", look: "simple", mitt: true })}</g>`;
  return s + BM.shade(540, 900, 1300, 0.35, C.night, 1);
}
const HALLW = `<path d="M1080,180 L1080,520 L120,1480 L0,1480 L0,1260 Z" fill="#f0b860" opacity="0.3" style="mix-blend-mode:screen"/>`;
// b9: the blanket held up between two fists, sagging, with fold wedges and corners hanging 0.4 m (k = px per head unit)
function blanketSag(A, B, k, col = "#8f4f6a", colS = "#6f3550") {
  const I = BM.INK, hang = 40 * k, mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2, Lc = { x: A.x - 7 * k, y: A.y + hang }, Rc = { x: B.x + 7 * k, y: B.y + hang }, low = my + hang * 1.25;
  const d = `M${A.x},${A.y} Q${mx},${my + 3 * k} ${B.x},${B.y} Q${B.x + 5 * k},${B.y + hang * 0.5} ${Rc.x},${Rc.y} Q${mx + 6 * k},${low + 4 * k} ${mx},${low} Q${mx - 6 * k},${low + 4 * k} ${Lc.x},${Lc.y} Q${A.x - 5 * k},${A.y + hang * 0.5} ${A.x},${A.y} Z`;
  let w = "";
  for (const [P, u] of [[A, 0.22], [A, 0.4], [B, 0.62], [B, 0.8]]) { const bx = Lc.x + (Rc.x - Lc.x) * u, by = low - Math.abs(u - 0.5) * hang * 0.6; w += `<path d="M${P.x},${P.y + 2 * k} L${bx - 2.2 * k},${by} L${bx + 2.2 * k},${by} Z" fill="${colS}" opacity="0.75"/>`; }
  const id = "bks" + Math.round(A.x + B.y);
  return `<defs><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="${col}"/><g clip-path="url(#${id})">${w}<path d="M${A.x},${A.y} Q${mx},${my + 3 * k} ${B.x},${B.y}" stroke="#b06a86" stroke-width="${2 * k}" fill="none"/></g><path d="${d}" fill="none" stroke="${I}" stroke-width="3.5" stroke-linejoin="round"/>`;
}
// b8 angle B, inside the wardrobe mirror: the same headboard, a dented empty pillow, Mom sitting up (face 220 px) with the
// shh, the dotted quilt bunched at her waist over a knee mound with 3 fold wedges
// mary 0..1 (MARY-V7 C11 / D21): Mary leans out from behind mirror-Mom's head (0 = hidden, nothing drawn; 1 = leaned out,
// k 9.6, head (405, 395), the 15c end pose); Q4: the shh finger is on Mom's lips
function momB(bw, bh, pose = { wN: [5, -146.5], hN: "point", eN: 1, whiteTop: 1 }, mary = 0) {
  const I = BM.INK, k = 10.6, q = 1110, kn = bw * 0.72;
  let s = R(0, 0, bw, bh, "#3f4c7e") + BM.glow(bw * 0.3, 300, 600, "cool", 0.4) + R(-10, 760, bw + 20, 46, "#a0805e", `stroke="${I}" stroke-width="2"`) + R(-10, 806, bw + 20, 400, "#7a5a40", `stroke="${I}" stroke-width="2"`);
  s += `<path d="M${bw * 0.62},960 Q${bw * 0.62},860 ${bw * 0.75},865 L${bw + 10},865 L${bw + 10},1050 L${bw * 0.68},1050 Q${bw * 0.6},1040 ${bw * 0.62},960 Z" fill="#f4efe6" stroke="${I}" stroke-width="3"/><path d="M${bw * 0.74},950 Q${bw * 0.86},990 ${bw},952" stroke="#cfc6b6" stroke-width="10" fill="none"/>`;
  if (mary > 0) s += BM.maryIn(T, { hx: lerp(248, 405, mary), hy: lerp(469, 395, mary), k: 9.6, veil: [0.1, 0.1], look: [-1, 0.2], lean: 12 * mary, tilt: -24 * mary }).svg;
  s += `<g filter="url(#bm-glass)">${BM.fig({ who: "mom", x: bw * 0.4, y: 2101, k, turn: -0.1, legs: "none", wF: [3, -99], hF: "open", eF: 1, ...pose, stare: 1, look: [-0.4, 0.1], lt: { dir: [-0.6, -0.6], col: C.moon, a: 0.4 } }, T).svg}</g>`;
  const d = `M-10,${q} Q${bw * 0.2},${q - 40} ${bw * 0.42},${q - 10} Q${kn - 80},${q - 30} ${kn},${q - 120} Q${kn + 90},${q - 40} ${bw + 10},${q - 20} L${bw + 10},${bh + 10} L-10,${bh + 10} Z`;
  let dots = ""; for (let i = 0; i < 70; i++) { const x = (i % 10) * bw / 9.5 + ((i / 10 | 0) % 2) * 30, y = q - 90 + (i / 10 | 0) * 62; dots += `<circle cx="${x.toFixed(0)}" cy="${y}" r="7" fill="#f2eefa"/>`; }
  let w = ""; for (const [x0, x1] of [[bw * 0.1, bw * 0.3], [kn - 40, kn - 150], [kn + 30, kn + 140]]) w += `<path d="M${x0.toFixed(0)},${q} L${(x1 - 26).toFixed(0)},${bh} L${(x1 + 26).toFixed(0)},${bh} Z" fill="#8f7ab8" opacity="0.7"/>`;
  s += `<defs><clipPath id="qb"><path d="${d}"/></clipPath></defs><path d="${d}" fill="#b9a3d9"/><g clip-path="url(#qb)">${dots}${w}</g><path d="${d}" fill="none" stroke="${I}" stroke-width="3"/>`;
  return s;
}
const CELLS = [
  // ---------- people (0-11)
  () => turn("mia", [{ fear: 0 }, { fear: 1, mouth: "o" }, { talk: 0.7, fear: 0.4 }, { mouth: "press", fear: 0.35, look: [0.5, 0] }]),
  () => card("#2c3d5c", "#4f6f92") + counter(840) + fig({ who: "mia", x: 470, y: 1640, k: 9.4, turn: 0.55, lean: 14, wN: [22, -84], wF: [28, -86], hN: "palm", hF: "palm", talk: 0.7, fear: 0.45, look: [0.6, -0.3], lt: { dir: [0.6, 1], col: "#ffb860", a: 0.55 } }).svg + BM.candle(880, 895, 9, T, {}),
  () => { const f = fig({ who: "mia", x: 470, y: 1780, k: 8.2, turn: 0.3, wN: [-36, -140], wF: [30, -146], hN: "hold", hF: "hold", barN: { d: 34, fill: "#8f4f6a" }, barF: { d: 34, fill: "#8f4f6a" }, fear: 0.7, mouth: "press" }); return card() + floor(1780) + BM.contact(470, 1780, 150) + blanket(f.hand.N, f.hand.F, 380, 130) + f.svg; },
  () => card() + floor(1700) + BM.contact(520, 1700, 160) + fig({ who: "mia", x: 520, y: 1700, k: 8.6, turn: 0.62, legs: "run", step: 1.2, lean: 12, wN: [16, -100], wF: [-14, -88], fear: 1, mouth: "o", hN: "grip", hF: "grip" }).svg,
  () => bagCell("mia", "#c76f8a", "#9c4f6a", { turn: 0.2, wN: [14, -96], wF: [16, -98], hN: "grip", hF: "grip", look: [0.1, 0.5], fear: 0.3 }, (f) => BM.phone(f.hand.N.x - 32, f.hand.N.y - 104, 64, 117, { rot: -4 })),
  () => turn("zoe", [{ smile: 1, mouth: "grin" }, { fear: 1, mouth: "o" }, { mouth: "grin", look: [-0.6, 0] }, { fear: 0.6, mouth: "press" }]),
  () => bagCell("zoe", "#3f8f86", "#2c6a64", { turn: 0.3, hturn: 0.1, wN: [-22, -113], hN: "point", eN: -1, smile: 1, mouth: "grin", tilt: -6 }),
  () => { const f = fig({ who: "zoe", x: 520, y: 1760, k: 8.6, turn: -0.45, wN: [24, -100], hN: "grip", mouth: "grin", smile: 1, look: [0.5, 0], lt: { dir: [0.2, 1], col: "#cfe4ff", a: 0.5 } }); return card("#1e2648", "#3b4a7e") + floor(1760) + BM.contact(520, 1760, 150) + BM.glow(f.hand.N.x, f.hand.N.y - 60, 420, "phone", 0.6) + f.svg + BM.phone(f.hand.N.x - 30, f.hand.N.y - 118, 64, 120, { glass: "#e6f1ff", rot: 8 }); },
  () => card() + floor(1760) + BM.contact(520, 1760, 150) + fig({ who: "zoe", x: 520, y: 1760, k: 8.6, turn: 0.15, hturn: -0.35, hN: "open", hF: "open", fear: 1, mouth: "o", open: 1.2, weight: 0.6, lean: -4 }).svg,
  () => { const b = BM.quiltBed(-40, 1500, 1500, 7.4, T, {}); return card("#2c3a78", "#4b5a8e") + b.svg + BM.glow(400, 900, 600, "cool", 0.3); },
  () => { const inner = momB(900, 1500, { wN: [-3, -99], hN: "open", eN: 1, open: 1.1 }); return card("#2c3a78", "#4b5a8e") + BM.mirror({ x: 90, y: 200, w: 900, h: 1500, frame: 30, col: "#8a6a4c", content: `<g transform="translate(90,200)">${inner}</g>` }); },
  () => { const inner = R(90, 200, 900, 1500, "#3f4c7e") + BM.glow(300, 500, 500, "cool", 0.4) + `<g filter="url(#bm-glass)">${BM.fig({ who: "mom", x: 540, y: 820 + 152 * 15.5, k: 15.5, turn: -0.1, legs: "none", wN: [6, -145], hN: "point", eN: 1, whiteTop: 1, stare: 1, look: [-0.4, 0.1], lt: { dir: [-0.6, -0.6], col: C.moon, a: 0.4 } }, T).svg}</g>`; return card("#2c3a78", "#4b5a8e") + BM.mirror({ x: 90, y: 200, w: 900, h: 1500, frame: 30, col: "#8a6a4c", content: inner }); },
  // ---------- Mary (12-17)
  () => { let s = card("#2a2238", "#5a4a72") + R(0, 1150, W, 10, "#6a5a82"); [0, 0.5, 1, -0.5].forEach((tu, i) => { s += BM.contact(150 + i * 260, 1150, 80) + fig({ who: "mary", x: 150 + i * 260, y: 1150, k: 6, turn: tu, view: i === 3 ? "back" : undefined, lt: { dir: [-1, -0.4], col: "#ffd9b0", a: 0.3 } }).svg; }); return s + BM.fig({ who: "mary", x: 540, y: 1260 + 154 * 6.2, k: 6.2, turn: -0.25, legs: "none", tear: 1, stare: 1, tilt: -10, lt: { dir: [-1, -0.4], col: "#ffd9b0", a: 0.3 } }, T).svg; },
  () => card("#2a2238", "#4b3b5a") + fig({ who: "mary", x: 540, y: 980 + 154 * 30, k: 30, turn: -0.15, legs: "none", tear: 1, stare: 1, open: 1, look: [-0.15, 0.05], tilt: -6, lt: { dir: [-1, -0.4], col: "#ffd9b0", a: 0.35 } }).svg,
  () => { const inner = BM.bathReflection(T, { hz: 700 }) + BM.maryGlass(fig({ who: "mary", x: 520, y: 900 + 154 * 13, k: 13, turn: -0.3, legs: "none", tear: 1, stare: 1, tilt: -12, lean: -6, look: [-0.5, 0.1], lt: { dir: [0.3, 1], col: "#ffb860", a: 0.45 } }).svg) + BM.shade(540, 1100, 1100, 0.5);
    return R(0, 0, W, H, "#4f6f92") + BM.mirror({ x: 80, y: 160, w: 920, h: 1560, frame: 34, col: "#e7e1d6", content: inner, fog: [{ x: 760, y: 1200, r: 260, a: 0.4 }], sheenX: 0.4 }); },
  () => { let s = card("#2a2238", "#4b3b5a"); [[0, 0, 0], [0.5, -9, -5], [1, -16, -10]].forEach(([u, tilt, lean], i) => { s += BM.maryGlass(fig({ who: "mary", x: 420 + u * 160, y: 520 + i * 600 + 154 * 9, k: 9, turn: -0.3, legs: "none", tilt, lean, stare: 1, tear: u, look: [-0.6, 0.1] }).svg); }); return s; },
  () => BM.reflTwo(T, { lag: 0, tear: 0 }).svg,
  () => { let s = R(0, 0, W, H, "#8a8a9a"); const blk = (x) => `<g filter="url(#sil)">${x}</g>`; s += `<defs><filter id="sil"><feFlood flood-color="#111"/><feComposite in2="SourceAlpha" operator="in"/></filter></defs>`;
    [["mia", 0.5], ["zoe", 0.5], ["mom", 0.4], ["mary", -0.3]].forEach(([who, tu], i) => { s += blk(BM.fig({ who, x: 150 + i * 260, y: 900, k: 5.2, turn: tu }, T).svg); });
    s += blk(BM.fig({ who: "mia", x: 250, y: 1800, k: 5.2, turn: 0.62, legs: "run", step: 1.2, lean: 12, wN: [16, -100], wF: [-14, -88] }, T).svg) + blk(BM.fig({ who: "zoe", x: 560, y: 1800, k: 5.2, turn: 0.3, hturn: 0.1, wN: [-22, -113], hN: "point", eN: -1 }, T).svg) + blk(BM.fig({ who: "mary", x: 870, y: 1800, k: 5.2, turn: -0.35, tilt: -14, lean: -10, wN: [30, -110], hN: "open" }, T).svg);
    return s; },
  // ---------- sets (18-30)
  () => BM.bathClose(T, { mia: { x: 400, fear: 0.2, look: [0, 0] }, door: {} }).svg,
  () => BM.bathClose(T, { mia: { x: 400, talk: 0.8, fear: 0.3, look: [0, 0] }, candle: { lit: 1, dip: 0.6 }, lightA: 1.25, door: {} }).svg,
  () => BM.bathDoor(T, { dark: 1, crack: 1 }),
  () => BM.bathClose(T, { mia: false, candle: { lit: 0, fallen: 1 }, towel: { push: 1, litSide: 1 }, door: {}, phoneLight: BM.glow(80, 900, 700, "warm", 0.45) }).svg + HALLW,
  () => { const h = BM.hall(T, {}); return h.svg + h.light; },
  () => { const h = BM.hall(T, { reflFig: `<g filter="url(#bm-glass)">${BM.fig({ who: "mia", x: 565, y: 1480, k: 6.2, turn: 0.25, stare: 1, look: [1, 0.05], tear: 0, lt: { dir: [-1, 0], col: C.moon, a: 0.45 } }, T).svg}</g>` }); return h.svg + BM.fig({ who: "mia", x: 860, y: 1660, k: 7.2, turn: 0.62, legs: "run", step: 1.2, lean: 12, fear: 1, mouth: "o", wN: [16, -100], wF: [-14, -88], hN: "grip", hF: "grip", lt: { dir: [-1, -0.3], col: C.moon, a: 0.5 } }, T).svg + h.light; },
  () => BM.view(living("warm"), { x: 540, y: 1180, z: 1.5 }),
  () => BM.view(living("night"), { x: 540, y: 1180, z: 1.5 }),
  () => BM.view(living("covered"), { x: 540, y: 1180, z: 1.5 }),
  () => BM.windowPalm(2).svg,
  () => { const r = BM.momRoom(T, { open: 0 }); return r.svg + r.light; },
  () => { const r = BM.momRoom(T, { open: 1, mirrorMom: { sit: 1, shh: 1 }, mirrorView: (bw, bh) => `<g transform="scale(${(bw / 620).toFixed(4)})">${momB(620, bh * 620 / bw)}</g>` }); return r.svg + fig({ who: "mia", x: 430, y: 1770, k: 4.6, turn: -0.55, fear: 0.9, mouth: "o", wN: [30, -76], hN: "palm", lt: { dir: [1, 0.2], col: "#ffcf8a", a: 0.4 } }).svg + r.light; },
  () => BM.phonePillow(T, { buzz: 1 }).svg,
  // ---------- hands (31-36)
  () => { const g = BM.glassPalm({ wrist: { x: 560, y: 1240 }, root: { x: 640, y: 2000 }, k: 2 }); return R(0, 0, W, H, "#26304f") + BM.glow(540, 1500, 800, "warm", 0.45) + BM.fog([{ x: 560, y: 900, r: 560, a: 0.45 }]) + g.svg + `<path d="M300,0 L520,0 L60,1920 L-160,1920 Z" fill="#fff" opacity="0.06"/><path d="M640,0 L690,0 L230,1920 L180,1920 Z" fill="#fff" opacity="0.08"/>`; },
  () => card() + fig({ who: "zoe", x: 520, y: 760 + 133 * 16, k: 16, turn: 0.3, hturn: 0.1, legs: "none", wN: [-22, -113], hN: "point", eN: -1, smile: 1, mouth: "grin", tilt: -6 }).svg,
  () => card("#2c3a78", "#4b5a8e") + `<g filter="url(#bm-glass)">${fig({ who: "mom", x: 540, y: 760 + 152 * 14, k: 14, turn: -0.1, legs: "none", wN: [6, -137], hN: "point", eN: 1, whiteTop: 1, stare: 1, look: [-0.4, 0.1], lt: { dir: [-0.6, -0.6], col: C.moon, a: 0.4 } }).svg}</g>`,
  () => { const f = fig({ who: "mia", x: 540, y: 1240 + 133 * 9, k: 9, turn: 0.3, legs: "none", wN: [-36, -140], wF: [30, -146], hN: "hold", hF: "hold", barN: { d: 30, fill: "#8f4f6a" }, barF: { d: 30, fill: "#8f4f6a" }, fear: 0.7, mouth: "press" }); return card() + blanket(f.hand.N, f.hand.F, 520, 160) + f.svg; },
  () => BM.phoneHeld(T, { mary: 0, refl: 0.6 }).svg,
  () => { const r = BM.momRoom(T, { open: 0 }); return BM.view(r.svg + fig({ who: "mia", x: 430, y: 1770, k: 4.6, turn: -0.55, fear: 0.9, mouth: "o", wN: [30, -76], hN: "palm", lt: { dir: [1, 0.2], col: "#ffcf8a", a: 0.4 } }).svg + r.light, { x: 330, y: 1400, z: 2.6 }); },
  // ---------- story shots (37-58), story v2 order
  () => f0(BM.frame0(0)),                                                                                     // 37 b1 hook F1
  () => BM.bathDoor(T, { sliver: BM.glassPalm({ wrist: { x: 1060, y: 900 }, root: { x: 1200, y: 1400 }, k: 0.9, halo: 0.6 }).svg }),   // 38 b1 reverse, Zoe in the crack
  () => BM.reflTwo(T, { lag: 1, tear: 0 }).svg,                                                             // 39 b1 the reflection lifts its head late
  () => BM.reflTwo(T, { lag: 0, tear: 1, blinkReal: 1 }).svg,                                               // 40 b1 she blinks, it doesn't; a dark tear
  () => BM.reflTwo(T, { lag: 0, tear: 1, hand: 1 }).svg,                                                    // 41 b1 the reflection's hand rises to the glass
  () => BM.bathClose(T, { mia: { x: 400, fear: 0.6, look: [0.4, 0] }, candle: { lit: 1, lean: 1 }, fog: [{ x: 300, y: 500, r: 380, a: 0.5 }, { x: 860, y: 700, r: 420, a: 0.5 }, { x: 600, y: 1200, r: 300, a: 0.35 }], door: {} }).svg,   // 42 b2 the flame leans, fog from inside
  () => CELLS[62](),                           // 43 b3 earlier: Zoe on her phone, pushes up her glasses
  () => BM.bathClose(T, { mia: { x: 400, talk: 0.8, fear: 0.3 }, candle: { lit: 1, dip: 0.7 }, lightA: 1.25, door: {} }).svg,   // 44 b4 earlier: Mia whispers, the flame dips
  () => BM.bathDoor(T, { crack: 1 }),                                                                       // 45 b5 Zoe whispers the third time
  () => f0(BM.frame0(2.2, { candle: { lit: 0, smoke: 1 }, mia: { fear: 1, mouth: "o", open: 1.2 } })),   // 46 b6 now: the palm flat; the candle goes out
  () => CELLS[23](),                                                                                          // 47 b7 hall: her reflection stays
  () => CELLS[60](),                                                                                          // 48 b8 Mom's room: the mirror Mom sits up, shh
  () => CELLS[63](),                                                               // 49 b9 cover the glass
  () => BM.blanketSlip(T, { slide: 1 }).svg,                                                                // 50 b10 the blanket slides: the reflection faces Zoe
  () => BM.view(livingSvg("covered", { zoeLook: true }), { x: 540, y: 1100, z: 1.75 }),                       // 51 b11 calm, the clock; Zoe looks at the curtains
  () => BM.windowPalm(2).svg,                                                                                 // 52 b12 the window
  () => BM.glassesHeld(1.3).svg,                                                                              // 53 b13 HELD A
  () => drawerClose(),                // 54 b14 the glasses into the drawer
  () => BM.bathClose(T, { mia: false, candle: { lit: 0, fallen: 1 }, towel: { push: 1, litSide: 1 }, door: {}, phoneLight: BM.glow(80, 900, 700, "warm", 0.45) }).svg + HALLW,   // 55 b15 the towel pushes out
  () => BM.view(livingSvg("covered", { relief: true }), { x: 540, y: 1100, z: 1.75 }),                        // 56 b16 relief
  () => BM.phonePillow(T, { buzz: 1, reach: 1 }).svg,                                                       // 57 b17 the phone buzzes
  () => BM.phoneHeld(1.3).svg,                                                                                // 58 b18 HELD B

  // ---------- R1 additions (59-67)
  () => { const b = BM.quiltBed(-120, 1720, 1600, 11, T, {}); const m = fig({ who: "mia", x: 640, y: 1720 + 60 * 11, k: 11, turn: 0.4, hturn: 0.2, legs: "none", lean: 22, tilt: -10, wN: [-30, -96], hN: "palm", wF: [6, -128], hF: "point", eF: -1, fear: 0.85, mouth: "o", look: [-0.8, 0.4], lt: { dir: [-1, 0.2], col: "#ffcf8a", a: 0.35 } }); return card("#2c3a78", "#4b5a8e") + BM.glow(200, 500, 700, "cool", 0.35) + m.svg + b.svg + BM.shade(540, 900, 1300, 0.35, C.night, 1); },   // 59 b8 A: Mia at Mom's shoulder, from pillow height
  () => { const mx0 = 230, mw = 620, inner = momB(mw, 1700); return card("#2c3a78", "#4b5a8e") + R(150, 120, 780, 1800, "#6a4c36", `stroke="${BM.INK}" stroke-width="4"`) + R(0, 1740, W, 180, "#3a3050") + BM.mirror({ x: mx0, y: 100, w: mw, h: 1700, frame: 24, col: "#8a6a4c", content: `<g transform="translate(${mx0},100)">${inner}</g>` }) + fig({ who: "mia", x: 60, y: 1500 + 133 * 12, k: 12, view: "back", turn: -0.2, legs: "none", lt: { dir: [1, 0.2], col: "#ffcf8a", a: 0.35 } }).svg + BM.shade(540, 900, 1300, 0.3, C.night, 1); },   // 60 b8 B: the wardrobe mirror
  () => CELLS[11](),   // 61 b8 C: the shh close (face 320 px)
  () => { const z = fig({ who: "zoe", x: 520, y: 760 + 133 * 14.3, k: 14.3, turn: 0.3, hturn: 0.1, legs: "none", wN: [4, -119], hN: "point", eN: 1, wF: [8, -96], hF: "grip", eF: 1, smile: 1, mouth: "grin", tilt: -6, lt: { dir: [-1, -0.4], col: "#ffc070", a: 0.45 } }); return card("#5a4a72", "#8a7aa8") + R(0, 0, W, H, "url(#bm-paper)") + BM.glow(200, 500, 800, "warm", 0.4) + z.svg + BM.phone(z.hand.F.x - 40, z.hand.F.y - 150, 80, 146, { glass: "#e6f1ff", rot: 8 }) + BM.glow(z.hand.F.x, z.hand.F.y - 120, 250, "phone", 0.35); },   // 62 b3 Zoe close: finger on the bridge
  () => { const mir = { x: 520, y: 240, w: 486, h: 1060 }, r = fig({ who: "mia", x: 720, y: 1300 + 133 * 4, k: 9, turn: 0.35, legs: "none", wN: [24, -164], wF: [24, -164], hN: "grip", hF: "grip", fear: 0.8, mouth: "press", look: [0.3, 0] }); let inner = R(mir.x, mir.y, mir.w, mir.h, "#4a5788") + `<g filter="url(#bm-glass)">${r.svg}</g>`; const m = fig({ who: "mia", x: 680, y: 2580, k: 12.5, view: "back", turn: -0.35, legs: "none", wN: [-10, -160], wF: [50, -160], hN: "grip", hF: "grip", lt: { dir: [-1, -0.4], col: "#ffc070", a: 0.45 } }); return card("#5a4a72", "#8a7aa8") + R(0, 0, W, H, "url(#bm-paper)") + R(0, 1560, W, 360, "#6a4a3a") + BM.mirror({ ...mir, frame: 22, col: "#8a6a4c", content: inner }) + blanketSag(m.hand.N, m.hand.F, 12.5) + m.svg + BM.shade(540, 900, 1300, 0.3, C.night, 1); },   // 63 b9 cover the glass, 3/4 from behind
  () => { const I = BM.INK, gx = 330, gy = 760, gw = 420, gh = 300; let s = R(0, 0, W, H, "#5d6a8e") + R(0, 0, W, 420, "#e9e5dd", `stroke="${I}" stroke-width="3"`) + R(180, 520, 720, 1180, "#c9ccd2", `rx="18" stroke="${I}" stroke-width="4"`) + R(gx, gy, gw, gh, "#1c2236", `rx="14" stroke="${I}" stroke-width="4"`); s += `<g opacity="0.45" filter="url(#bm-glass)">${BM.headAt("mia", gx + 260, gy + 170, 6, { fear: 0.6, mouth: "press" }, T)}</g><path d="M${gx + 30},${gy + 20} L${gx + 90},${gy + 20} L${gx + 40},${gy + gh - 20} L${gx - 0},${gy + gh - 20} Z" fill="#fff" opacity="0.12"/>`; s += R(250, 630, 580, 34, "#9aa0a8", `rx="17" stroke="${I}" stroke-width="3"`); s += `<path d="M300,620 L560,616 L600,700 L620,980 Q540,1010 450,990 L300,940 Z" fill="#e7d9b8" stroke="${I}" stroke-width="3"/><path d="M340,680 L600,680 M330,760 L610,760" stroke="#c74a4a" stroke-width="12"/><path d="M420,640 L440,960 M520,640 L550,990" stroke="#bfae8a" stroke-width="5" fill="none"/>`; s += `<g filter="url(#bm-ol2)">${attachedArm({ root: { edge: "right", at: 0.18 }, hand: { x: 560, y: 590 }, scale: 0.8, sleeve: C.mPj, skin: C.mSkin, pose: "grip", look: "simple", mitt: true })}</g>`; return s + BM.shade(540, 900, 1300, 0.35, C.night, 1); },   // 64 b9 insert: the oven door (glass 420 px), a tea towel over the handle
  () => { const m = fig({ who: "mia", x: 520, y: 1720, k: 9.6, turn: 0.2, wN: [34, -84], hN: "open", wF: [-20, -96], hF: "open", fear: 1, mouth: "o", open: 1.2, look: [0.3, 0.6], lt: { dir: [0.4, 1], col: "#ffb860", a: 0.5 } }); return card("#2c3d5c", "#4f6f92") + floor(1720) + BM.contact(520, 1720, 150) + m.svg + `<g transform="translate(${m.hand.N.x + 40},${m.hand.N.y + 160}) rotate(62)">${BM.candle(0, 0, 15, T, { lit: 0, smoke: 1 })}</g><path d="M${m.hand.N.x + 10},${m.hand.N.y + 40} l-10,60 M${m.hand.N.x + 60},${m.hand.N.y + 30} l-4,60" stroke="#e9e5dd" stroke-width="5" opacity="0.6" stroke-linecap="round"/>`; },   // 65 b6 Mia drops the candle
  () => { const h = BM.hall(T, { coatOver: 1 }), m = fig({ who: "mia", x: 640, y: 1760, k: 7.6, turn: 0.45, lean: 4, blink: 1, fear: 0.6, mouth: "press", wN: [36, -112], hN: "open", wF: [26, -84], hF: "open", eF: 1, lt: { dir: [-1, -0.3], col: C.moon, a: 0.5 } }, T), a = m.hand.F, I = BM.INK; const d = `M${a.x - 70},${a.y - 8} Q${a.x - 30},${a.y - 22} ${a.x + 10},${a.y - 10} L${a.x + 22},${a.y + 230} Q${a.x - 6},${a.y + 250} ${a.x - 24},${a.y + 236} L${a.x - 30},${a.y + 40} L${a.x - 52},${a.y + 196} Q${a.x - 76},${a.y + 210} ${a.x - 96},${a.y + 190} Z`; return h.svg + BM.contact(640, 1760, 90, 0.5, 0.25) + m.svg + `<path d="${d}" fill="#e8e0d0" stroke="${I}" stroke-width="3" stroke-linejoin="round"/>` + [[a.x - 40, a.x - 70], [a.x - 10, a.x - 20], [a.x - 2, a.x + 10]].map(([x0, x1]) => `<path d="M${x0},${a.y + 2} L${x1 - 9},${a.y + 200} L${x1 + 9},${a.y + 200} Z" fill="#c9bea6" opacity="0.8"/>`).join("") + `<path d="M${a.x - 92},${a.y + 160} L${a.x - 54},${a.y + 166} M${a.x - 20},${a.y + 196} L${a.x + 18},${a.y + 200}" stroke="#4f8fae" stroke-width="9"/>` + h.light; },   // 66 b15 eyes shut, feeling her way, the towel over her forearm; the coat hangs over the hall mirror
  () => { const a = BM.headAt("mia", 600, 700, 18, { fear: 1, mouth: "terror", look: [-0.7, -0.2], turn: 0.2, neck: 15, lt: { dir: [0.3, -1], col: "#cfe6ff", a: 0.45 } }, T); const sx = 800, sy = 1010; return card("#1e2648", "#3b4a7e") + `<path d="M80,1920 Q90,${sy + 40} ${sx - 300},${sy - 20} Q${sx + 120},${sy - 40} 1080,${sy + 80} L1080,1920 Z" fill="${C.mPj}" stroke="${BM.INK}" stroke-width="3"/>` + a + `<g filter="url(#bm-mary)"><path d="M1080,${sy - 300} Q960,${sy - 230} ${sx + 70},${sy - 110} L${sx + 120},${sy - 30} Q980,${sy - 120} 1080,${sy - 170} Z" fill="#2a2436" stroke="${BM.INK}" stroke-width="3"/><g transform="translate(${sx + 100},${sy - 70}) rotate(-118)">${BM.maryHandLocal(150, { press: 0 }).svg}</g></g>` + BM.shade(540, 900, 1300, 0.3, C.night, 1); },   // 67 b18 Mary's hand at the shoulder
];
function livingSvg(state, o = {}) {
  const r = BM.livingRoom(T, { state, drawer: o.drawer, tvBare: o.tvBare }), c = r.c, lt = { dir: [-1, -0.4], col: "#ffc070", a: 0.45 };
  const bm = BM.sleepingBag(c, -0.43, 1.3, 3.2, "#c76f8a", "#9c4f6a", { sit: 2.75 }), bz = BM.sleepingBag(c, 0.43, 1.3, 3.2, "#3f8f86", "#2c6a64", { sit: 2.75 });
  const mo = o.mo ?? (o.relief ? { turn: 0.3, smile: 0.4, blink: 0.9 } : { turn: 0.35, look: [0.6, 0] }), zo = o.zo ?? (o.zoeHand ? { turn: -0.3, hturn: -0.1, wN: [-22, -113], hN: "point", eN: -1, smile: 1, mouth: "grin", tilt: 6 } : o.zoeLook ? { turn: 0.6, hturn: 0.3, look: [1, -0.2], fear: 0.4 } : o.relief ? { turn: -0.3, smile: 0.5, blink: 0.9 } : { turn: -0.4, smile: 0.8, mouth: "grin" });
  let s = r.back;
  if (o.throwing || o.rip) {
    // Mia standing at the cabinet / the mirror (the other girl stays in her bag)
    const p = c.P(-1.25, 0, 2.9), k = c.k(2.9);
    s += bz.back + BM.fig({ who: "zoe", ...bz.seat, legs: "none", lt, turn: -0.5, fear: 0.7, look: [-1, 0] }, T).svg + bz.front;
    s += BM.contact(p.x, p.y, 60) + BM.fig({ who: "mia", x: p.x, y: p.y, k, turn: -0.4, view: "back", lt, wN: o.rip ? [20, -84] : [6, -150], wF: o.rip ? [14, -90] : [20, -150], hN: o.rip ? "grip" : "hold", hF: o.rip ? "grip" : "hold", barN: { d: 20, fill: "#8f4f6a" }, barF: { d: 20, fill: "#8f4f6a" } }, T).svg;
    if (o.rip) { const d = c.P(-1.5, 0.74, 2.98); s += `<path d="M${d.x - 30},${d.y} q20,-14 40,0 q20,-14 40,0" fill="none" stroke="${C.zFrame}" stroke-width="6"/>`; }
  } else {
    s += bm.back + bz.back + BM.fig({ who: "mia", ...bm.seat, legs: "none", lt, ...mo }, T).svg + BM.fig({ who: "zoe", ...bz.seat, legs: "none", lt, ...zo }, T).svg + bm.front + bz.front;
    if (o.zoeHand) { const z = bz.seat; s += BM.phone(z.x + 40, z.y - 96 * z.k, 46, 84, { glass: "#e6f1ff", rot: -10 }) + BM.glow(z.x + 60, z.y - 90 * z.k, 160, "phone", 0.5); }
  }
  const pc = c.P(0, 0, 2.0), fl = c.P(0.9, 0, 1.9), cup = c.P(-0.9, 0, 1.95);
  s += BM.popcorn(pc.x, pc.y, 5) + BM.phone(fl.x - 40, fl.y - 30, 60, 30, { rot: 70 }) + `<path d="M${cup.x - 22},${cup.y - 60} L${cup.x - 18},${cup.y} L${cup.x + 18},${cup.y} L${cup.x + 22},${cup.y - 60} Z" fill="#f2c64a" stroke="${BM.INK}" stroke-width="2.4"/>` + BM.contact(cup.x, cup.y, 30);
  if (o.post) s += o.post(bm.seat, bz.seat, r);
  return s + r.light;
}
export const livingAt = (t, state, o = {}) => { T = t; return livingSvg(state, o); };
export const livingRoomAt = (t, o) => BM.livingRoom(t, o);
const living = (state, o) => livingSvg(state, o);
export function draw(t) {
  BM.resetIds();
  if (t >= 100) return svg(f0(BM.frame0(t - 100)), 0.55, GR[37]);
  const i = Math.min(CELLS.length - 1, Math.floor(t));
  return svg(CELLS[i](), i <= 17 || (i >= 31 && i <= 35) ? 0.25 : 0.55, GR[i]);
}
export const NCELLS = CELLS.length;

// the board (storyboards/series/legend/bloody-mary/bm.mjs) draws the approved cells at its own time
export const cell = (i, t = 1.3) => { T = t; const s = CELLS[i](); T = 1.3; return s; };
export { GR, OVER, blanketSag, momB, livingSvg };
// MARY-V7 D22 / C10: the shot-15c close (mirror-Mom's shh, Q4: the finger on her lips) with Mary leaning out from behind
// her head at m 0..1 (head (540, 790) -> (770, 700), torso lean 0 -> 12 deg to screen-right, tilt 0 -> -24), drawn first
export function momClose(t, m = 0, o = {}) {
  T = t;
  // Sol r2 FIX 11/25 (o.v2): Mary stays fully behind Mom until she leans out (far elbow clipped away behind Mom, near shoulder + mask emerge together over m 0..0.5),
  // a 24-30 px angled wood rail + 55 px of reflected quilt keep the wardrobe mirror readable; reflected Mom's elbow up/in, the knuckle on the chin
  if (!o.v2) {
    const mary = BM.maryIn(t, { hx: lerp(540, 770, m), hy: lerp(790, 700, m), k: 14, veil: [0.1, 0.1], look: [0, 0], grin: 0, lean: 12 * m, tilt: -24 * m });
    const s = `<rect width="${W}" height="${H}" fill="#3a4a86"/>` + mary.svg + `<g filter="url(#bm-glass)">${BM.fig({ who: "mom", x: 540, y: 760 + 152 * 14, k: 14, turn: -0.1, legs: "none", wN: [2.6, -141.5], hN: "point", eN: 1, whiteTop: 1, stare: 1, look: [-0.4, 0.1], lt: { dir: [-0.6, -0.6], col: C.moon, a: 0.4 } }, t).svg}</g>`;
    T = 1.3; return s;
  }
  const I = BM.INK, vl = o.vl ?? 0, vb = o.vb ?? 1920, n = (v) => +v.toFixed(1), clamp = (v) => Math.min(1, Math.max(0, v));   // vl / vb: the visible left / bottom edge in picture px (the board passes them from its camera)
  const e = clamp(m / 0.5), em = e * e * (3 - 2 * e);
  const mary = BM.maryIn(t, { hx: lerp(505, 770, m), hy: lerp(790, 700, m), k: 14, veil: [0.1, 0.1], look: [0, 0], grin: 0, lean: 12 * m, tilt: -24 * m, wN: [lerp(-6, -2, em), -78], wF: [-8, -78] });
  const cid = "bmMc";
  const clip = `<clipPath id="${cid}"><polygon points="560,0 ${n(lerp(700, 1200, em))},0 ${n(lerp(700, 1200, em))},1920 560,1920"/></clipPath>`;
  const mom = BM.fig({ who: "mom", x: 540, y: 760 + 152 * 14, k: 14, turn: -0.1, legs: "none", wN: [1.6, -139.5], elN: [4.4, -129], hN: "point", eN: 1, whiteTop: 1, stare: 1, look: [-0.4, 0.1], lt: { dir: [-0.6, -0.6], col: C.moon, a: 0.4 } }, t);
  // the quilt (reflected, dotted lilac) across the bottom 55 px of the picture, the wood rail down the left edge (right edge leans 8 px over the frame)
  const qy = vb - 55, qd = `M-20,${n(qy + 8)} Q200,${n(qy - 4)} 420,${n(qy + 2)} Q640,${n(qy - 9)} 860,${n(qy)} Q1000,${n(qy + 6)} 1100,${n(qy - 3)} L1100,2100 L-20,2100 Z`;
  let dots = ""; for (let i = 0; i < 40; i++) dots += `<circle cx="${n((i % 10) * 118 + ((i / 10 | 0) % 2) * 50 - 20)}" cy="${n(qy + 14 + (i / 10 | 0) * 40)}" r="7" fill="#f2eefa" opacity="0.8"/>`;
  const quilt = `<clipPath id="bmMq"><path d="${qd}"/></clipPath><path d="${qd}" fill="#b8a3d0"/><g clip-path="url(#bmMq)">${dots}</g><path d="${qd}" fill="none" stroke="${I}" stroke-width="3"/>`;
  const rx = vl + 27, rail = `<polygon points="${n(vl - 60)},-20 ${n(rx - 4)},-20 ${n(rx + 4)},1940 ${n(vl - 60)},1940" fill="#8a6a4c" stroke="${I}" stroke-width="3"/><path d="M${n(rx - 12)},0 L${n(rx - 4)},1920" stroke="#a0805e" stroke-width="5" opacity="0.7"/>`;
  const s = `<rect width="${W}" height="${H}" fill="#3a4a86"/>` + `<defs>${clip}</defs><g clip-path="url(#${cid})">${mary.svg}</g><g filter="url(#bm-glass)">${mom.svg}</g>` + quilt + rail;
  T = 1.3; return s;
}
