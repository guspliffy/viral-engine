// The Changeling: LOOK sheets (T1). node storyboards/series/legend/changeling/look-sheet.mjs [outDir/]   (default out/legend-changeling/sheets/)
// One 1080x1920 sheet per STATE (NF MK MO WW FH IR DS) -> look-<STATE>.png. Top 1000 px: the state's wall + floor with a lightBlobs fire pool, grain, grade and vignette
// (grade/vignette clipped to this picture); below: a swatch strip for every key of M in this state's mood (label = key name; sheet labels are not art).
// Deterministic: hash seeds only. Same render path as the Adze / Erlking sheets (one headless Chromium, setContent + screenshot).
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import * as LK from "../../../../tools/svg2d/lib/legend-changeling-look.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const OUT = process.argv[2] || "out/legend-changeling/sheets/"; mkdirSync(OUT, { recursive: true });
const { M, W, H } = LK;
const SCENE_H = 1000, COLS = 10, CW = 108, CH = 62, TOP = SCENE_H + 14;
function sheet(st) {
  LK.mood(LK.STATE[st]);
  const keys = Object.keys(M);
  // scene: wall above, flagstone floor below, fire pool at the left hearth (nested screen blobs), a moon-square strip, grain, grade, vignette
  let s = `<rect width="${W}" height="${SCENE_H}" fill="${M.wall}"/><rect y="0" width="${W}" height="380" fill="${M.wallHi}" opacity="0.5"/>`
    + LK.patches([0, 0, W, 640], [M.wallS, M.wallHi, M.wall], 11, 5, 0.35) + LK.dabs([0, 0, W, 640], 70, 21, [M.wallS, M.wallHi], 60, 7, 0.3)
    + `<rect y="640" width="${W}" height="${SCENE_H - 640}" fill="${M.floor}"/>`;
  for (let r = 0; r < 4; r++) s += `<path d="M0,${640 + r * 90} H${W}" stroke="${M.floorS}" stroke-width="5"/>`;
  s += LK.dabs([0, 640, W, SCENE_H], 60, 31, [M.floorS, M.wallS], 90, 8, 0.3)
    + `<polygon points="560,700 900,700 980,900 500,900" fill="${M.moonsq}" opacity="0.8"/>`
    + `<rect x="60" y="360" width="300" height="300" rx="14" fill="${M.hearthS}"/><rect x="90" y="420" width="240" height="240" fill="${M.hearth}"/><path d="M100,640 q35,-70 70,0 q35,-90 70,0 q35,-60 70,0Z" fill="${M.fire}"/><path d="M150,640 q25,-45 50,0 q25,-50 50,0Z" fill="${M.fireCore}"/>`
    + LK.lightBlobs(200, 700, [420, 300, 190, 90], M.fireGlow, [0.14, 0.18, 0.22, 0.3], 7, 0.7)
    + `<rect x="620" y="140" width="300" height="240" rx="12" fill="${M.window}"/><rect x="640" y="160" width="260" height="200" fill="${M.skyNight}"/><circle cx="830" cy="230" r="40" fill="${M.moon}"/>`
    + `<g transform="translate(700 520)"><path d="M0,0 l90,-70 l12,12 l-90,70z" fill="${M.ironHot}"/><path d="M30,-20 l60,-50" stroke="${M.ironHotCore}" stroke-width="6"/><circle cx="-10" cy="10" r="20" fill="none" stroke="${M.ironHandle}" stroke-width="9"/></g>`
    + LK.lightBlobs(720, 520, [150, 90], M.ironGlow, [0.1, 0.2], 3, 1)
    + LK.grain(5);
  s = `<defs><clipPath id="scn"><rect width="${W}" height="${SCENE_H}"/></clipPath></defs><g clip-path="url(#scn)">${s}${LK.grade()}${LK.vignette()}</g>`;
  s += `<text x="16" y="${SCENE_H - 14}" font-size="26" font-family="sans-serif" fill="#ffffff" stroke="#1a1328" stroke-width="0.8">${st}  threat ${LK.STATE[st]}</text>`;
  keys.forEach((k, i) => {
    const x = 4 + (i % COLS) * (CW), y = TOP + Math.floor(i / COLS) * (CH + 18);
    s += `<rect x="${x}" y="${y}" width="${CW - 6}" height="${CH}" fill="${M[k]}" stroke="#1a1328" stroke-width="1"/><text x="${x}" y="${y + CH + 12}" font-size="11" font-family="sans-serif" fill="#e6eeff">${k}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#15101f"/>${LK.defs()}${s}</svg>`;
}
const browser = await chromium.launch();
for (const st of Object.keys(LK.STATE)) {
  const pg = await browser.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<body style="margin:0;background:#15101f">${sheet(st)}</body>`);
  writeFileSync(`${OUT}look-${st}.png`, await pg.screenshot({ clip: { x: 0, y: 0, width: W, height: H } }));
  await pg.close(); console.log(`${OUT}look-${st}.png`);
}
await browser.close();
