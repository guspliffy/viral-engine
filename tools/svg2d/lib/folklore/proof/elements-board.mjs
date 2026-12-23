// Proof of the MOVING ELEMENTS (elements/, 23 Dec 2026): seven scenes, each piece running, changing on a beat and standing next to bank sets or plain painted ones. No people.
//   node tools/svg2d/board-render.mjs tools/svg2d/lib/folklore/proof/elements-board.mjs out/elements.mp4        ELEMENT_NAMES=0 leaves out the small names in the corner
import { rain, rainGlass, drips, snow, fog } from "../elements/weather.mjs";
import { sea, shore } from "../elements/water.mjs";
import { candle, fireplace } from "../elements/fire.mjs";
import { at, clamp, lerp, smooth, hash, jit, curve, fill, line, disc, glow, mix, TAU } from "../elements/core.mjs";
import { resetIds } from "../stock/stock.mjs";
import { lightRoom, embers } from "../finish.mjs";
import { floorPool } from "../light.mjs";
import { byId } from "../sets/bank/index.mjs";

export const W = 1080, H = 1920, FPS = 30;
const INK = "#1a1226", NIGHT = { dark: "#141a56", light: "#dfe8ff" };
const cam = (g, z, x = 540, y = 960) => `<g transform="translate(540 960) scale(${z.toFixed(4)}) translate(${(-x).toFixed(1)} ${(-y).toFixed(1)})">${g}</g>`;

// ---------------------------------------------------------------- plain painted places for the proof only
function sky(hy, moon, t, a = "#12174e", b = "#46347c") {
  let s = `<rect x="-60" y="-60" width="1200" height="${hy + 80}" fill="${a}"/>`; for (const [i, u] of [0.3, 0.52, 0.7, 0.86].entries()) s += fill(`${curve(Array.from({ length: 9 }, (_, j) => [-80 + j * 156, hy * u + 14 * jit(j, i)]))}L1180,${hy + 10}L-80,${hy + 10}Z`, mix(a, b, 0.25 + 0.25 * i));
  let st = ""; for (let i = 0; i < 40; i++) st += disc(1080 * hash(i, 1), hy * 0.75 * hash(i, 2) ** 1.3, (1.4 + 2 * hash(i, 3)) * (0.75 + 0.3 * Math.sin(t * (1.3 + hash(i, 4)) + i))); s += fill(st, "#e9eeff", 0.8);
  const [x, y, r] = moon; s += glow(x, y, r * 3, "#9fb0ff", 0.4) + fill(disc(x, y, r), "#f3ecd0") + fill(disc(x - r * 0.3, y - r * 0.2, r * 0.24) + disc(x + r * 0.34, y + r * 0.1, r * 0.17) + disc(x - r * 0.05, y + r * 0.45, r * 0.14), "#dccfae", 0.8);
  for (let i = 0; i < 4; i++) { const L = 420 + 260 * hash(i, 6), cx = ((hash(i, 7) * 1700 + t * (7 + 5 * i)) % 1900) - 400, cy = hy * (0.34 + 0.15 * i); s += fill(`M${cx - L / 2},${cy}q${L * 0.3},${-22} ${L * 0.55},${-8}t${L * 0.45},8q${-L * 0.5},16 ${-L},0Z`, mix(a, b, 0.7), 0.85); }
  return s;
}
const pine = (x, y, h, c) => { let d = ""; for (let i = 0; i < 5; i++) { const u = i / 5, w = h * (0.1 + 0.2 * u), yy = y - h + h * 0.86 * u; d += `M${x},${yy - h * 0.06}L${x + w * (1 + 0.15 * jit(i, x))},${yy + h * 0.24}Q${x},${yy + h * 0.17} ${x - w * (1 + 0.15 * jit(i, x + 1))},${yy + h * 0.24}Z`; } return fill(d + `M${x - h * 0.025},${y}V${y - h * 0.2}H${x + h * 0.025}V${y}Z`, c); };
function winter(t) {
  const G = (y, sd, c) => fill(`${curve(Array.from({ length: 9 }, (_, j) => [-80 + j * 156, y + 26 * Math.sin(j * 0.9 + sd)]))}L1180,1990L-80,1990Z`, c);
  let s = sky(1180, [250, 330, 105], t); for (let i = 0; i < 26; i++) s += pine(-30 + i * 46 + 14 * jit(i, 3), 1195 + 14 * hash(i, 4), 150 + 170 * hash(i, 5) ** 1.5, mix("#1a1d58", "#2c2f74", hash(i, 6)));
  s += G(1190, 1, "#6c7cc8") + G(1300, 3, "#8695da");
  const hut = [700, 1330]; s += `<path d="M${hut[0] - 150},${hut[1]}V${hut[1] - 170}H${hut[0] + 150}V${hut[1]}Z" fill="#5a3444" stroke="${INK}" stroke-width="7"/><path d="M${hut[0] - 195},${hut[1] - 150}Q${hut[0]},${hut[1] - 370} ${hut[0] + 195},${hut[1] - 150}Q${hut[0]},${hut[1] - 185} ${hut[0] - 195},${hut[1] - 150}Z" fill="#dfe6ff" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="M${hut[0] - 45},${hut[1] - 120}h90v72h-90Z" fill="#ffc15c" stroke="${INK}" stroke-width="7"/><path d="M${hut[0]},${hut[1] - 120}v72M${hut[0] - 45},${hut[1] - 84}h90" stroke="${INK}" stroke-width="6"/>`;
  return s + G(1335, 5, "#9dabe8") + G(1560, 2, "#b3bff2") + pine(120, 1560, 620, "#1d2060") + pine(985, 1640, 720, "#191b54") + G(1690, 6, "#c4cef8");
}
// a window seen from inside: opening, wall, bars, sill
const WIN = [230, 330, 850, 1210];
function windowWall(front) {
  const [x0, y0, x1, y1] = WIN, mx = (x0 + x1) / 2, my = y0 + 380;
  if (!front) { let s = `<rect x="${x0 - 10}" y="${y0 - 10}" width="${x1 - x0 + 20}" height="${y1 - y0 + 20}" fill="#161b58"/>` + fill(`M${x0},${y1}V${y1 - 210}Q${x0 + 180},${y1 - 330} ${x0 + 330},${y1 - 220}T${x1},${y1 - 260}V${y1}Z`, "#1f2468"); for (const [x, h] of [[290, 330], [390, 250], [690, 300], [790, 390]]) s += pine(x, y1 - 150, h, "#11154a"); return s; }
  let p = ""; for (let i = 0; i < 9; i++) p += `M${1080 * hash(i, 20)},${1300 * hash(i, 21)}q40,${20 * jit(i, 2)} 110,6`;
  return `<path d="M-60,-60H1140V1990H-60ZM${x0},${y0}V${y1}H${x1}V${y0}Z" fill="#6a4470" fill-rule="evenodd"/>` + line(p, "#563560", 6, 0.5) + `<path d="M${x0 - 34},${y0 - 34}H${x1 + 34}V${y1 + 10}H${x0 - 34}ZM${x0},${y0}V${y1}H${x1}V${y0}Z" fill="#7e4a3c" fill-rule="evenodd" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` + `<path d="M${mx - 13},${y0}h26V${y1}h-26ZM${x0},${my}H${x1}v26H${x0}Z" fill="#7e4a3c" stroke="${INK}" stroke-width="6"/><path d="M${x0 - 90},${y1}H${x1 + 90}V${y1 + 62}H${x0 - 90}Z" fill="#93583f" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M${x0 - 70},${y1 + 16}H${x1 + 40}" stroke="#c07c50" stroke-width="7" stroke-linecap="round"/><rect x="-60" y="1560" width="1200" height="430" fill="#4a2c4e"/><path d="M-60,1560H1140" stroke="${INK}" stroke-width="8"/>`;
}
function room() {
  let s = `<rect x="-60" y="-60" width="1200" height="1720" fill="#75548a"/><rect x="-60" y="1655" width="1200" height="340" fill="#53324a"/>`, p = ""; for (let i = 0; i < 12; i++) p += `M${1080 * hash(i, 30)},${1500 * hash(i, 31)}q50,${24 * jit(i, 3)} 130,8`; s += line(p, "#644678", 7, 0.5);
  let b = ""; for (let i = -7; i <= 7; i++) b += `M${540 + i * 130},1655L${540 + i * 300},1990`; s += line(b, "#3d2238", 6, 0.8) + `<path d="M-60,1655H1140" stroke="${INK}" stroke-width="8"/><path d="M-60,150H1140V260H-60Z" fill="#5c3242" stroke="${INK}" stroke-width="8"/>`; return s;
}

export const SCENES = [
  { id: "rain", name: "rain: stops in the air on a beat", dur: 4.4, draw(u) {
    const o = { scene: { dark: "#1c2068", light: "#d8e6ff", lamps: [{ x: 350, y: 900, r: 230, col: "#ffb45e" }, { x: 760, y: 900, r: 230, col: "#ffb45e" }] }, power: 0.85, wind: 0.22, seed: 3, ground: [1130, 1900], stops: [[1.6, 2.9]] };
    return cam(byId("red-envelope-lane").draw("STREET", u) + rain(u, { ...o, layer: "back" }) + rain(u, { ...o, layer: "front" }), 1 + 0.012 * u); } },
  { id: "window", name: "rain on the window, a candle in a draught", dur: 4.8, draw(u) {
    const S = { dark: "#1a2068", light: "#cfdcff" }, power = [[0, 1], [3.3, 1], [3.55, 0]], c = candle(u, { x: 400, y: 1213, h: 250, scene: { dark: "#2a1840", light: "#dfe8ff" }, power, wind: [[0, 0], [1.7, 0.05], [2.1, 0.75], [2.6, 0.2], [3.1, 0.95], [4, 0.1]], seed: 4 }), k = c.light.k;
    return cam(windowWall(false) + rainGlass(u, { rect: WIN, scene: S, power: 0.8, outside: true, seed: 2 }) + windowWall(true) + lightRoom({ x: c.light.x, y: c.light.y, r: 900, a: 0.34 * k, dark: 0.35 + 0.35 * (1 - Math.min(1, k)) }) + c.svg + c.glow, 1.06 + 0.012 * u, 540, 1000); } },
  { id: "snow", name: "snow: a few flakes, then a storm", dur: 5, draw(u) {
    const o = { scene: { ...NIGHT, lamps: [{ x: 700, y: 1240, r: 210, col: "#ffb45e" }] }, power: [[0, 0.35], [1.6, 0.4], [3.2, 1]], wind: [[0, 0.06], [1.6, 0.08], [3, 0.95]], seed: 2, ground: [1340, 1900] };
    return cam(winter(u) + glow(700, 1245, 260, "#ffb45e", 0.45) + snow(u, o), 1.03 + 0.012 * u, 550, 985); } },
  { id: "fog", name: "fog: creeps in and swallows the place", dur: 4.6, draw(u) {
    const o = { scene: { dark: "#23225e", light: "#cdd6ff" }, power: [[0, 0.12], [3.8, 1]], wind: 0.8, y: 1290, h: 560, seed: 5 };
    return cam(byId("glory-moor").draw("moor", u) + fog(u, o), 1.02 + 0.015 * u, 540, 1000); } },
  { id: "sea", name: "sea: from calm to storm", dur: 6, draw(u) {
    const S = { dark: "#12174e", light: "#dfe8ff" }, p = [[0, 0.1], [1.4, 0.14], [4.4, 1]];
    return cam(sky(760, [690, 300, 110], u) + sea(u + 20, { scene: S, power: p.map(([a, b]) => [a + 20, b]), horizon: 760, moon: 690, seed: 2 }).svg, 1.03 + 0.008 * u, 540, 985); } },
  { id: "beach", name: "waves on a beach", dur: 5.2, draw(u) {
    const S = { dark: "#12174e", light: "#dfe8ff" }, o = { scene: S, power: 0.42, seed: 4 };
    return cam(sky(700, [300, 345, 95], u) + sea(u, { ...o, horizon: 700, moon: 300, bottom: 1500 }).svg + shore(u + 2, { ...o, power: 0.7, y: 1400, reach: 260 }).svg, 1.03 + 0.008 * u, 540, 985); } },
  { id: "hearth", name: "fireplace: burns, flares up, dies to embers", dur: 6, draw(u) {
    const f = fireplace(u, { x: 540, y: 1655, w: 560, h: 640, kind: "stone", seed: 2, scene: { dark: "#2a1840", light: "#dfe8ff" }, power: [[0, 0.55], [1.5, 0.6], [2, 1], [2.9, 0.95], [4.6, 0.1]] }), k = f.light.k;
    return cam(room() + f.svg + floorPool({ x: 540, y: 1790, rx: 620, ry: 190, col: "#ff9d48", a: 0.5, k }) + f.glow, 1.06 + 0.012 * u, 540, 1060) + lightRoom({ x: 540, y: 1360, r: 1150, a: 0.3 * k, dark: 0.35 + 0.45 * (1 - Math.min(1, k)) }); } },
];
export const TIMELINE = []; let T0 = 0;
for (const s of SCENES) { TIMELINE.push({ id: s.id, at: +T0.toFixed(3), end: +(T0 + s.dur).toFixed(3) }); s.at = T0; T0 += s.dur; }
export const DUR = +T0.toFixed(3);
export function draw(t) {
  resetIds(); const sc = SCENES.find((s) => t < s.at + s.dur - 1e-6) ?? SCENES.at(-1), names = process.env.ELEMENT_NAMES !== "0";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#15132e"/>${sc.draw(Math.max(0, t - sc.at))}${names ? `<text x="54" y="112" font-family="Inter,sans-serif" font-weight="900" font-size="38" fill="#fff" stroke="${INK}" stroke-width="9" paint-order="stroke" stroke-linejoin="round">${sc.name}</text>` : ""}</svg>`;
}
