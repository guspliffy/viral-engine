// Jiangshi: proof sheets of the breath, the yellow paper and the props (C1). USAGE: node js-props-proof.mjs <breath|paper|props|motion> out.svg   -> prints "w h KB"; then node SCRATCH/shot.cjs out.svg out.jpg w h
import * as JS from "../../legend-js-look.mjs";
import * as B from "./js-breath.mjs";
import { writeFileSync } from "fs";
const { M, E } = JS, what = process.argv[2] ?? "breath", file = process.argv[3] ?? "out.svg"; JS.resetIds();
const cells = [], W0 = {}; let WW = 0, HH = 0;
const cell = (x, y, w, h, mood, zoom, svg, bg) => { JS.mood(mood); const s = typeof svg === "function" ? svg() : svg, id = JS.uid("cell"); cells.push(`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg ?? M.wall}"/><g transform="translate(${x} ${y}) scale(${zoom})">${s}</g></g>`); WW = Math.max(WW, x + w); HH = Math.max(HH, y + h); return s.length; };
const face = (x, y, r, f = 1) => `<path d="${JS.smoothPath([[x - r * 0.75 * f, y - r * 0.9], [x + r * 0.35 * f, y - r], [x + r * 0.7 * f, y - r * 0.4], [x + r * 0.78 * f, y - r * 0.05], [x + r * 1 * f, y + r * 0.12], [x + r * 0.8 * f, y + r * 0.28], [x + r * 0.84 * f, y + r * 0.45], [x + r * 0.76 * f, y + r * 0.6], [x + r * 0.7 * f, y + r * 0.95], [x, y + r * 1.0], [x - r * 0.9 * f, y + r * 0.3]], true, 1)}" fill="${M.skin}" stroke="${M.ink}" stroke-width="7"/>`;
let max = 0;
if (what === "breath") {
  const US = [0.08, 0.2, 0.36, 0.55, 0.72, 0.88], cw = 200, ch = 180, z = 0.5; let y = 0;
  const row = (f, moods = ["night"], h = ch) => { for (const m of moods) { US.forEach((u, i) => { max = Math.max(max, cell(i * cw, y, cw - 3, h - 3, m, z, () => f(u, i))); }); y += h; } };
  row((u) => face(40, 230, 90) + B.cloud({ x: 112, y: 268, dir: -15, u, size: 230 }), ["night", "awake", "dead"]);
  row((u, i) => face(40, 230, 90) + B.cloud({ x: 112, y: 268, dir: -40, u, size: 200, seed: 7 + i * 0 }), ["hush"]);
  row((u) => face(10, 190, 80) + face(330, 170, 90, -1) + B.parts({ x: 75, y: 220, dir: -8, u, size: 300, round: [330, 170, 82, 92] }), ["awake"]);
  row((u) => B.thread({ from: [60, 300], via: [[170, 210], [230, 120]], to: [330, 20], u: u * 1.12, t: u * 2 }), ["night"]);
  row((u) => B.ribbon({ from: [40, 400], via: [170, 330], to: [340, 60], u: u * 1.6, end: (u - 0.6) * 3, t: u * 1.5 }), ["dead"], 230);
  row((u) => B.gulp({ from: { x: 40, y: 250, dir: -20, size: 260, u: 0.45 }, to: [360, 60], u: [0, 0.2, 0.4, 0.6, 0.8, 0.92][US.indexOf(u)] }), ["dead"]);
}
writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WW} ${HH}">${cells.join("")}</svg>`); console.log(WW, HH, "largest cell KB", Math.round(max / 102.4) / 10);
