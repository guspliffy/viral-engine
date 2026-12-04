// The Tokoloshe creature sheets (T4 round 2): node storyboards/series/legend/tokoloshe/creature-sheets.mjs [turn|poses|all]
// -> out/legend-tokoloshe/sheets/creature-turn.png (front, 3/4, side, back at k 5.5; side nose to tail 108 u)
// -> out/legend-tokoloshe/sheets/creature-poses.png (items 1-2 close parts, each cell 360x640 = a 1080x1920 frame at 1/3, grade + vignette + grain, labelled by shot)
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const { chromium } = require("playwright");
const LK = await import("../../../../tools/svg2d/lib/legend-tokoloshe-look.mjs");
const TC = await import("../../../../tools/svg2d/lib/legend-tokoloshe-creature.mjs");
const { M } = LK, f = (v) => Math.round(v * 10) / 10;
const OUT = "out/legend-tokoloshe/sheets"; mkdirSync(OUT, { recursive: true });
const which = process.argv[2] || "all";
TC.resetIds();
const label = (x, y, txt) => `<text x="${x}" y="${y}" font-family="monospace" font-size="14" fill="#e8dcc8" stroke="#130F2C" stroke-width="3" paint-order="stroke">${txt}</text>`;
async function shot(name, w, h, body) {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<body style="margin:0;background:#17142E"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${LK.defs()}${body}</svg></body>`);
  await p.screenshot({ path: `${OUT}/${name}.png` }); await b.close(); console.log("wrote", `${OUT}/${name}.png`);
}
// a plain indigo stage: far wall, floor with seams (the sets lib is another task)
function stage(w, h, floorY, o = {}) {
  let s = `<rect width="${w}" height="${h}" fill="${o.dark ? M.underBed : M.wall}"/>`;
  if (!o.dark) s += LK.patches([0, 0, w, floorY], [M.wallT, M.wall], 4, 4, 0.4);
  s += `<path d="M0,${floorY} L${w},${floorY} L${w},${h} L0,${h}Z" fill="${M.earth}"/>` + LK.patches([0, floorY, w, h], [M.earthT, M.earth], 5, 3, 0.5);
  if (o.puddle) s += `<ellipse cx="${o.puddle[0]}" cy="${o.puddle[1]}" rx="${o.puddle[2]}" ry="${o.puddle[3]}" fill="${M.puddle}" opacity=".8"/>`;
  return s;
}
function frame(x, y, w, light, build, th) {
  LK.mood(th ?? LK.STATE[light] ?? 0.5);
  const inner = build();
  return `<svg x="${x}" y="${y}" width="${w}" height="${f(w * 16 / 9)}" viewBox="0 0 1080 1920" overflow="hidden">${inner}${LK.grade()}${LK.vignette()}${LK.grain(5)}</svg>`;
}
async function turn() {
  LK.mood(0.4); const cw = 760, ch = 600; let s = "";
  const V = [["front", 380, 560, 10], ["q3", 380, 560, 7.3], ["side", 400, 560, 5.5], ["back", 380, 560, 10]];
  V.forEach(([v, ox, oy, k], i) => {
    const x = (i % 2) * cw, y = Math.floor(i / 2) * ch;
    const body = stage(cw, ch, oy + 8, { puddle: [ox, oy + 14, 140, 9] }) + TC.body("crouch", { view: v, x: v === "side" ? ox + 60 : ox, y: oy, k, facing: -1 }, 1.2);
    s += `<svg x="${x}" y="${y}" width="${cw}" height="${ch}" viewBox="0 0 ${cw} ${ch}" overflow="hidden">${body}</svg>` + label(x + 10, y + 22, `${v}  k ${k} px/u`);
  });
  s += LK.grade() ;
  await shot("creature-turn", cw * 2, ch * 2, s);
}
async function poses() {
  const cw = 360, chh = 640, cells = [];
  const BLACK = () => `<path d="M0,1650 L120,1660 L330,1700 L520,1740 L520,1920 L0,1920Z" fill="${M.underBed}"/>`;
const F0 = (build, nm, th = 0.9) => cells.push([nm, "DARK", build, th]);
  // 1 frame 0: arm from the black, 8 cells on a 4 x 2 grid
  F0(() => stage(1080, 1920, 1571, { dark: true, puddle: [400, 1740, 330, 40] }) + TC.arm0({ x: 228, y: 1698 }, { k: 21, spread: 0.85, curl: 0.3 }, 1.0) + BLACK(), "1 frame 0: arm + hand 252 px");
  F0(() => stage(1080, 1920, 1571, { dark: true, puddle: [400, 1740, 330, 40] }) + TC.arm0({ x: 228, y: 1698 }, { k: 21, vis: 0.35, spread: 0.85 }, 0.6) + BLACK(), "2 fingers from the black (vis .35)");
  F0(() => stage(1080, 1920, 1571, { dark: true }) + TC.eyes({ x: 775, y: 1385 }, { gap: 330, disc: 44, socket: 88, vis: 1 }, 0.5), "2 eyes in the gap: 330 px, disc 44, socket 88");
  F0(() => stage(1080, 1920, 1571, { dark: true }) + TC.eyes({ x: 540, y: 1000 }, { gap: 330, disc: 44, socket: 88, pupil: 0.9 }, 2.2), "7 / 27 eyes, pupils swell");
  F0(() => stage(1080, 1920, 1100) + `<ellipse cx="560" cy="1100" rx="64" ry="38" fill="${M.stoneM}"/>` + TC.hand({ x: 250, y: 600 }, { k: 25, rot: 20, spread: 0.85, curl: 0.15, hk: 1, th: -1, lamp: 0.6, owner: "tok.drop" }, 1) + `<ellipse cx="600" cy="840" rx="40" ry="30" fill="${M.stoneM}" stroke="${M.ink}" stroke-width="3"/><ellipse cx="588" cy="828" rx="14" ry="7" fill="${M.stoneMCap}"/>`, "4 hand drops the pebble (300 px)", 0.5);
  F0(() => stage(1080, 1920, 1300) + TC.head({ x: 640, y: 780 }, { k: 25, mouth: 0.9, gulp: 0.4, flare: 0.6, lamp: 0.7 }, 1.1), "4 mouth + gulp", 0.5);
  F0(() => stage(1080, 1920, 1700, { dark: true }) + TC.head({ x: 640, y: 780 }, { k: 30, mouth: 1, flare: 1, lamp: 0.8, owner: "tok.gape" }, 1.0), "25 gape 17 u * 30 = 510 px", 1);
  F0(() => stage(1080, 1920, 1500) + `<g>${[0, 1, 2].map((i) => `<path d="${LK.smoothPath([[440 + i * 110, 1000], [455 + i * 110, 880], [480 + i * 110, 700], [510 + i * 110, 700], [515 + i * 110, 880], [500 + i * 110, 1000]], true, 0.4)}" fill="${M.gogoHand}" stroke="${M.ink}" stroke-width="3"/>`).join("")}</g>` + TC.hands({ x: 540, y: 520 }, { k: 22, rot: 78, spread: 0.55, owner: "tok.on" }, 1), "26 claws closing on her hand (264 px)", 1);
  // full figure 3/4 front at k 11 + hero scale glance
  F0(() => stage(1080, 1920, 1300, { puddle: [560, 1300, 360, 26] }) + TC.body("crouch", { view: "q3", x: 420, y: 1280, k: 11, facing: -1 }, 1.3), "1 figure 3/4 front k 11 (484 px)", 0.4);
  let s = "";
  cells.forEach(([nm, light, build, th], i) => { const x = (i % 5) * cw, y = Math.floor(i / 5) * chh; s += frame(x, y, cw, light, build, th) + label(x + 8, y + 20, nm); });
  await shot("creature-poses", cw * 5, chh * 2, s);
}
if (which === "turn" || which === "all") await turn();
if (which === "poses" || which === "all") await poses();
