// The Jersey Devil proof (K1, 11 Dec 2026): the scenes of the proof boards (storyboards/series/legend/jersey-devil/proof/devil-*.mjs import
// them, with a TIMELINE for the gates) and the sheets.
//   node tools/svg2d/lib/folklore/cast/jersey-devil-proof.mjs [views|lineup|faces|hands|blanket|shadow|M1..M7 ...] [--out <dir>]
//   -> <dir>/devil-<name>.jpg, long edge <= 1200 (default dir: /mnt/project-files/videos/folklore-legend/jersey-devil/sheets)
// Stand-ins (a wall, a bed edge, a hearth opening, a pane, a lap) are plain shapes: the sets and the people's moves are not K1's.
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as J from "./jersey-devil.mjs";

export const W = 1080, H = 1920, FPS = 30, FLOOR = 1700;
const NIGHT = "#2b2748", GROUND = "#3b3458", GREY = "#cfc8dc";
const txt = (s, x, y, sz = 26) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${s}</text>`;
const bg = (floor = FLOOR, w = W, h = H) => `<rect width="${w}" height="${h}" fill="${NIGHT}"/><rect y="${floor}" width="${w}" height="${h - floor}" fill="${GROUND}"/>`;

export const SCENES = {};
export const SHEETS = {
  views: () => {
    const Wc = 300, Hc = 600, V = [[90, "profile R"], [-90, "profile L"], [45, "3/4 R"], [-45, "3/4 L"], [0, "front"], [140, "back 3/4"], [180, "back"], [90, "wings 1", { wing: { fan: 1 } }]]; let g = `<rect width="1200" height="1200" fill="${NIGHT}"/>`;
    V.forEach(([yaw, lab, pose], i) => { const x = (i % 4) * Wc, y = Math.floor(i / 4) * Hc, D = J.draw({ pose: pose ?? {}, st: {}, t: 0.4 + i }, { x: x + Wc / 2 - (pose ? 0 : 20 * Math.sin(yaw * Math.PI / 180)), y: y + Hc - 40, k: pose ? 30 : 52, yaw }, { silent: true, id: "v" + i }); g += `<rect x="${x}" y="${y + Hc - 40}" width="${Wc}" height="40" fill="${GROUND}"/>` + D.svg + txt(lab, x + 10, y + 28, 20); });
    return [1200, 1200, g];
  },
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), oi = a.indexOf("--out"), OUT = oi >= 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/jersey-devil/sheets", want = a.filter((x, i) => !x.startsWith("--") && (oi < 0 || i !== oi + 1));
  mkdirSync(OUT, { recursive: true });
  const require = createRequire(import.meta.url);
  let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
  const browser = await chromium.launch();
  for (const name of Object.keys(SHEETS)) {
    if (want.length && !want.includes(name)) continue;
    const [w, h, g] = SHEETS[name](), pg = await browser.newPage({ viewport: { width: w, height: h } });
    await pg.setContent(`<body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${g}</svg></body>`);
    writeFileSync(`${OUT}/devil-${name}.jpg`, await pg.screenshot({ type: "jpeg", quality: 88 })); await pg.close();
    console.log("wrote", `${OUT}/devil-${name}.jpg`, `${w}x${h}`);
  }
  await browser.close();
}
