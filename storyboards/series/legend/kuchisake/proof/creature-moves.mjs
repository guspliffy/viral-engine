// Kuchisake-onna proof board 2 (K1, 10 Dec 2026): her views and her moves, one TIMELINE shot each (views, bend, unmask, tilt, kneelPick,
// shadow, doorShadow, snip), on a flat ground so limbgate / armcheck / legcheck / facecheck read every frame:
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/kuchisake/proof/creature-moves.mjs
//   node storyboards/series/legend/kuchisake/proof/creature-sheets.mjs        (the JPG motion sheets)
import { logSurface } from "../../../../../tools/svg2d/lib/contacts.mjs";
import { makeStock, drawStock, resetIds } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import * as KC from "../../../../../tools/svg2d/lib/legend-kuchi-creature.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1700;
const her = KC.kuchi(), VIEWS = [0, 35, 90, -90, 180].map((yaw, i) => ({ yaw, p: KC.kuchi({ owner: `kuchi${i}` }) }));
const girl = makeStock("child", { owner: "girl", head: "round", hair: "bowl", face: "toothgap", garment: "nightshirt", colours: { top: "#27306b", topS: "#1b214d", shoe: "#f2eff6" } }), GA = actor(girl, { dir: -1 });
const BG = "#3a3270", GROUND = "#2a2452", F30 = 1 / 30;
const candy = (p, k) => `<ellipse cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" rx="${(0.075 * k).toFixed(1)}" ry="${(0.06 * k).toFixed(1)}" fill="#e8a02a" stroke="#a8641a" stroke-width="${(0.02 * k).toFixed(1)}"/><ellipse cx="${(p[0] - 0.02 * k).toFixed(1)}" cy="${(p[1] - 0.02 * k).toFixed(1)}" rx="${(0.03 * k).toFixed(1)}" ry="${(0.018 * k).toFixed(1)}" fill="#ffd879"/>`;
const PAPER = [160, 660, 800, 800];

const SHOTS = [
  { id: "views", dur: 1.5, crop: [0, 700, 1080, 1080], draw: (u) => VIEWS.map((v, c) => { const s = KC.stand(v.p, u, { yaw: v.yaw, carry: c === 4 ? "back" : c === 1 ? "low" : "down" }); return KC.draw(v.p, s.pose, { x: 130 + c * 205, y: FLOOR, k: 100, yaw: s.yaw, on: "floor" }, s.st); }).join("") },
  { id: "bend", dur: 2.4, crop: [40, 640, 1000, 1150], draw: (u) => {
    const k = 120, x = 300, s = KC.bend(her, u - 0.2, { dir: 1 }), sn = KC.snips(u, [1.6, 2.0]);
    return `<path d="M0,${FLOOR - 4.5 * k} H${W}" stroke="#6a62a8" stroke-width="2" stroke-dasharray="8 8"/>` + drawStock(girl, { ...GA.rest(u).pose }, { x: x + 4.3 * k, y: FLOOR, k, yaw: -90, on: "floor" }) +
      KC.draw(her, s.pose, { x, y: FLOOR, k, yaw: s.yaw, on: "floor" }, { ...s.st, shears: { ...s.st.shears, open: sn } });
  } },
  { id: "unmask", dur: 1.6, crop: [140, 420, 800, 920], draw: (u) => { const s = KC.unmask(her, u - 0.2, { dir: 1 }); return KC.draw(her, s.pose, { x: 540, y: FLOOR, k: 150, yaw: s.yaw, on: "floor" }, s.st); } },
  { id: "tilt", dur: 2.2, crop: [140, 420, 800, 920], draw: (u) => { const s = KC.tilt(her, u - 0.2, { dir: 1 }); return KC.draw(her, s.pose, { x: 540, y: FLOOR, k: 150, yaw: s.yaw, on: "floor" }, s.st); } },
  { id: "kneelPick", dur: 5.4, crop: [40, 1000, 1000, 760], draw: (u) => {
    const k = 120, x = 700, s = KC.kneelPick(her, u - 0.1, { dir: -1 });
    let g = s.candies.filter((c) => c.where === "ground").map((c) => candy([x + c.dx * k, FLOOR - c.dy * k], k)).join("");
    const held = { [s.pinchHand]: (h) => (s.candies.some((c) => c.where === "pinch") ? candy(h.tip, k) : ""), [s.cupHand]: (h) => Array.from({ length: s.inCup }, (_, i) => candy([h.grip[0] + (i - (s.inCup - 1) / 2) * 0.09 * k, h.grip[1] - 0.06 * k - (i % 2) * 0.05 * k], k)).join("") };
    return g + KC.draw(her, s.pose, { x, y: FLOOR, k, yaw: s.yaw, on: "floor" }, s.st, { held });
  } },
  { id: "shadow", dur: 2.0, crop: [0, 1240, 1080, 560], draw: (u) => {
    const gx = 760 - u * 60, k = 36;
    return `<rect x="0" y="1380" width="${W}" height="320" fill="#4a4288"/>` + KC.shadow(her, u, { x: -300 + u * 1.6 * 240, y: 1560, k }, { len: 3, ang: 0, dir: 1, open: KC.snips(u, [0.9]) }) +
      drawStock(girl, GA.rest(u).pose, { x: gx, y: 1580, k: 70, yaw: -90, on: "street" });
  } },
  { id: "doorShadow", dur: 2.4, crop: [100, 560, 920, 1000], draw: (u) => {
    const [px, py, pw, ph] = PAPER; let g = `<rect x="${px - 30}" y="${py - 30}" width="${pw + 60}" height="${ph + 60}" fill="#3a2418"/><rect x="${px}" y="${py}" width="${pw}" height="${ph}" fill="#f2d9a0"/>`;
    for (let i = 1; i < 4; i++) g += `<path d="M${px + (pw * i) / 4},${py} v${ph}" stroke="#3a2418" stroke-width="8"/>`;
    for (let i = 1; i < 5; i++) g += `<path d="M${px},${py + (ph * i) / 5} h${pw}" stroke="#3a2418" stroke-width="8"/>`;
    return g + KC.doorShadow(her, u - 0.2, { x: 830, y: 1500, k: 130, on: "floor" }, { clip: PAPER, drop: 0.5, dir: -1 });
  } },
  { id: "snip", dur: 1.4, crop: [0, 430, 1080, 1100], draw: (u) => { const s = KC.stand(her, 0.5, { yaw: 35, carry: "low" }); return KC.draw(her, s.pose, { x: 330, y: 950 + 4.25 * 330, k: 330, yaw: s.yaw }, { ...s.st, blink: 0, sway: u * 1.9, shears: { ...s.st.shears, open: KC.snips(u, [0.3, 0.9]) } }); } },
];
export const TIMELINE = [], CROP = {};
let t0 = 0;
for (const s of SHOTS) { TIMELINE.push({ id: s.id, at: +t0.toFixed(3), end: +(t0 + s.dur).toFixed(3) }); s.at = t0; t0 += s.dur; s.end = t0; CROP[s.id] = s.crop; }
export const DUR = +t0.toFixed(3);
export const shotAt = (t) => TIMELINE.find((s) => t < s.end) ?? TIMELINE.at(-1);

export function draw(t) {
  resetIds();
  const sh = SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1), u = t - sh.at;
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] }); logSurface({ id: "street", a: [0, 1580], b: [W, 1580] });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/><rect x="0" y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${GROUND}"/>${sh.draw(u)}</svg>`;
}
