// Painted Skin bedroom bench (builder D). node storyboards/series/legend/painted-skin/proof/bedroom-bench.mjs [outdir] [--full <tile index>]
// Writes set-bedroom.jpg (18 views, 6 x 3 tiles of 200 x 356: every S3 view, lamp on / low / out, door shut + test shadows) and set-bedroom-states.jpg (door open + courtyard, dawn, lamp states, candle, mirror),
// plus tile-<i>.png at 540 x 960 for a close look. Deterministic: no random, no clock.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import * as PK from "../../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PW from "../../../../../tools/svg2d/lib/legend-pskin-world.mjs";
import * as PB from "../../../../../tools/svg2d/lib/legend-pskin-bedroom.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const args = process.argv.slice(2), OUT = (args[0] && !args[0].startsWith("--") ? args[0] : new URL("./", import.meta.url).pathname).replace(/\/?$/, "/");
// a test shadow, cm (x along the plane, y = -height): a hunched figure with a long arm raised and a claw
const FIG = `<circle cx="0" cy="-158" r="11"/><path d="M-22,0 L-26,-70 Q-24,-135 -9,-146 L9,-146 Q16,-134 22,-110 L52,-168 L58,-164 L30,-96 L28,0Z"/><path d="M52,-168 l-6,-12 M54,-167 l1,-14 M57,-165 l8,-10" stroke="${PK.E.shadowPaper}" stroke-width="3" fill="none"/>`;
const T = [
  // [view, shot, opts, label]
  ["s3-door-out", 11, { lamp: 1, door: 1 }, "11 door-out, door OPEN, lamp 1"], ["s3-door-out", 12, { lamp: 0.35, whisk: { swing: 0.3 } }, "door-out shut + whisk shadow, lamp .35"], ["s3-door-out", 19, { lamp: 0, lampFallen: 1, th: 0.9 }, "19 lamp OUT (fallen)"],
  ["s3-bed-to-door", 12, { lamp: 0.35, whisk: { swing: -0.4 } }, "12 bed-to-door + whisk shadow"], ["s3-door-paper", 14, { lamp: 0.35, doorShadow: FIG, whisk: { swing: 0.5 } }, "14 door-paper + test shadow"], ["s3-bed-two", 15, { lamp: 0.35 }, "15 bed-two"],
  ["s3-bed-close", 19, { lamp: 0 }, "19 bed-close lamp out"], ["s3-screen", 20, { lamp: 0.35, screenShadow: `<g transform="translate(-30 0)">${FIG}</g>` }, "20 screen + test shadow"], ["s3-bed-med", 25, { lamp: 1 }, "25 bed-med lamp 1"],
  ["s3-fight", 27, { lamp: 1 }, "27 fight"], ["s3-wrist", 26, { lamp: 1 }, "26 wrist"], ["s3-gourd", 30, { lamp: 1 }, "30 gourd"],
  ["s3-skin-roll", 31, { lamp: 1 }, "31 skin-roll"], ["s3-brush-floor", 31, { lamp: 1 }, "31 brush-floor"], ["s3-chen-below", 40, { lamp: 1 }, "40 chen-below"],
  ["s3-bed-dawn", 41, { lamp: 0.5, dawn: 1 }, "41 bed-dawn"], ["s3-dressing-back", 42, { candle: 1 }, "42 dressing-back, candle"], ["s3-mirror", 43, { candle: 1, mirror: "" }, "43 mirror"],
];
const T2 = [
  ["s3-wang-face", 43, { candle: 1 }, "43 wang-face"], ["s3-chen-turn", 44, { candle: 1 }, "44 chen-turn"], ["s3-chen-turn", 44, { candle: 0 }, "44 candle OUT"],
  ["s3-door-out", 21, { lamp: 1, door: 0.5 }, "21 door half open"], ["s3-door-out", 33, { lamp: 1, door: 1, th: 0.6 }, "33 door open"], ["s3-door-out", 41, { lamp: 0.5, dawn: 1, door: 0 }, "door-out dawn"],
  ["s3-bed-close", 19, { lamp: 1 }, "bed-close lamp 1"], ["s3-bed-close", 19, { lamp: 0.35 }, "bed-close lamp low"], ["s3-screen", 29, { lamp: 1, screenShadow: `<g transform="translate(20 0)">${FIG}</g>` }, "29 screen"],
  ["s3-door-paper", 13, { lamp: 1, doorShadow: FIG }, "13 door-paper lamp 1"], ["s3-door-paper", 16, { lamp: 0.35, door: 0.4 }, "door-paper half open"], ["s3-door-paper", 17, { lamp: 0.35, door: 1 }, "door-paper open"],
  ["s3-bed-med", 39, { lamp: 1, dawn: 0 }, "39 bed-med"], ["s3-fight", 28, { lamp: 0 }, "fight lamp out"], ["s3-dressing-back", 42, { candle: 0 }, "42 candle out"],
  ["s3-bed-dawn", 41, { dawn: 1, lamp: 0 }, "dawn lamp off"], ["s3-mirror", 43, { candle: 1, mirror: `<circle cx="540" cy="900" r="120" fill="#e8c8b0"/><path d="M420,1100 Q540,1000 660,1100 L700,1400 L380,1400Z" fill="#5a7a5a"/>` }, "mirror + reflection"], ["s3-bed-two", 15, { lamp: 0.35, dawn: 0.5 }, "bed-two dawn .5"],
];
function tile(spec, i) {
  const [view, shot, o, label] = spec;
  PK.mood(o.th ?? PK.SHOT_TH[shot], o.dawn ?? PK.shotDawn(shot));
  const S = PB.bedroom(view, 0.4, o);
  return `${S.back}${S.mid}${S.front}${S.light}${PK.grade()}${PK.vignette()}`;
}
async function sheet(list, name, br) {
  PK.resetIds();
  const cols = 6, tw = 200, th = 356, rows = Math.ceil(list.length / cols);
  let body = "";
  list.forEach((sp, i) => { const x = (i % cols) * tw, y = Math.floor(i / cols) * th;
    body += `<svg x="${x}" y="${y}" width="${tw}" height="${th}" viewBox="0 0 1080 1920">${tile(sp, i)}</svg><text x="${x + 4}" y="${y + 12}" font-size="11" font-family="monospace" fill="#fff" stroke="#000" stroke-width="0.4">${sp[3]}</text>`; });
  const W = cols * tw, H = rows * th, svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${PK.defs()}${body}</svg>`;
  const pg = await br.newPage({ viewport: { width: W, height: H } });
  await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`);
  writeFileSync(OUT + name, await pg.screenshot({ type: "jpeg", quality: 90 })); console.log("wrote", OUT + name); await pg.close();
}
const br = await chromium.launch();
if (args.includes("--full")) {
  const all = [...T, ...T2], i = +args[args.indexOf("--full") + 1]; PK.resetIds();
  const pg = await br.newPage({ viewport: { width: 540, height: 960 } });
  await pg.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="540" height="960" viewBox="0 0 1080 1920">${PK.defs()}${tile(all[i], i)}</svg></body>`);
  writeFileSync(OUT + `tile-${i}.png`, await pg.screenshot({ type: "png" })); console.log("wrote", OUT + `tile-${i}.png`);
} else { await sheet(T, "set-bedroom.jpg", br); await sheet(T2, "set-bedroom-states.jpg", br); }
await br.close();
