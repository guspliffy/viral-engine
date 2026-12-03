// The Adze creature sheets (T4, 3 Dec 2026): node storyboards/series/legend/adze/creature-sheets.mjs [model|unfold|poses|phone|all]
// -> out/legend-adze/sheets/creature-model.png (Sol's layout), creature-unfold.png (12 fps strip of the 4.0 s unfold),
//    creature-poses.png (every pose + burn at 0 .5 .8 1, each 360x640 = a 1080x1920 frame at 1/3, with grade + grain), creature-phone.png.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
const require = createRequire(resolve("tools/svg2d/render.mjs"));
const { chromium } = require("playwright");
const LK = await import("../../../../tools/svg2d/lib/legend-adze-look.mjs");
const AC = await import("../../../../tools/svg2d/lib/legend-adze-creature.mjs");
const { M } = LK, f = (v) => Math.round(v * 10) / 10;
const OUT = "out/legend-adze/sheets"; mkdirSync(OUT, { recursive: true });
const which = process.argv[2] || "all";
AC.resetIds();   // once per sheet page: every clip id on the page must be unique

// a painted clay room for the sheets (the sets lib is T2's; this is only a stage for the creature): wall, patches, rake arcs, beam, floor
function room(w, h, floorY, o = {}) {
  let s = `<rect width="${w}" height="${h}" fill="${o.warm ? M.wallLit : M.wall}"/>`;
  s += LK.patches([0, 0, w, floorY], [M.wallT, M.wallBack, M.wallLit], 3, 5, 0.45);
  for (let i = 0; i < 9; i++) { const x = 40 + (w - 120) * LK.hash(i * 3 + 1), y = 140 + (floorY - 300) * LK.hash(i * 5 + 2); s += [0, 1, 2].map((j) => `<path d="M${f(x)},${f(y + j * 11)} q${f(26)},${f(-16)} ${f(54)},0" fill="none" stroke="${M.cracks}" stroke-width="5" stroke-linecap="round" opacity=".55"/>`).join(""); }
  s += `<path d="M0,${floorY} L${w},${floorY + 40} L${w},${h} L0,${h}Z" fill="${M.floor}"/>` + LK.dabs([0, floorY + 30, w, h], 26, 7, [M.floorT, M.floorL], 70, 6, 0.5);
  if (o.beam !== false) s += `<rect x="0" y="${o.beamY ?? 30}" width="${w}" height="${o.beamH ?? 62}" fill="${M.beam}"/><rect x="0" y="${(o.beamY ?? 30) + (o.beamH ?? 62) * 0.55}" width="${w}" height="${(o.beamH ?? 62) * 0.45}" fill="${M.beamT}"/><path d="M0,${(o.beamY ?? 30) + (o.beamH ?? 62)} H${w}" stroke="${M.beamL}" stroke-width="3"/>` + Array.from({ length: Math.round(w / 52) }, (_, i) => `<path d="M${f(26 + i * 52)},${(o.beamY ?? 30) + 12} l9,${(o.beamH ?? 62) / 2 - 12} l-9,${(o.beamH ?? 62) / 2 - 12} l-9,${-((o.beamH ?? 62) / 2 - 12)}Z" fill="${M.ochre}" opacity=".9"/>`).join("");
  return s;
}
// one 1080x1920 frame at scale w/1080: mood by the light state, picture, grade, vignette, grain
function frame(x, y, w, light, build, th) {
  LK.mood(th ?? LK.STATE[light] ?? 0.5);
  const inner = build();
  return `<svg x="${x}" y="${y}" width="${w}" height="${f(w * 16 / 9)}" viewBox="0 0 1080 1920" overflow="hidden">${inner}${LK.grade()}${LK.vignette()}${LK.grain(5)}</svg>`;
}
const label = (x, y, txt) => `<text x="${x}" y="${y}" font-family="monospace" font-size="15" fill="#e8dcc8" stroke="#130F2C" stroke-width="3" paint-order="stroke">${txt}</text>`;
async function shot(name, w, h, body) {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<body style="margin:0;background:#17142E"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${LK.defs()}${body}</svg></body>`);
  await p.screenshot({ path: `${OUT}/${name}.png` }); await b.close(); console.log("wrote", `${OUT}/${name}.png`);
}
const clip = (id, x, y, w, h, inner) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;

// ---------------------------------------------------------------- model sheet (Sol's layout, 1080 x 1920)
async function model() {
  LK.mood(LK.STATE.TRUE);
  let s = `<rect width="1080" height="1920" fill="${M.headL}"/>`;
  // main field x0-783 y0-1025: the room + the true shape at Sol's own coordinates
  s += clip("cm1", 0, 0, 783, 1025, room(783, 1025, 907, { beamY: 14, beamH: 62 }).replace(/<rect width="783"/, '<rect width="783"') + AC.adze({ x: 405, y: 912 }, { pose: "loom", k: 1, light: "TRUE", mouth: 0.75, ceilingY: 80 }, 1.3) + LK.grade());
  // fly column x783-1080: big 220 px, the 70 px one, the feeding one (150 px)
  LK.mood(LK.STATE.GLOW);
  s += clip("cm2", 783, 0, 297, 1025, `<rect x="783" y="0" width="297" height="1025" fill="${M.wallBack}"/>` + LK.patches([783, 0, 1080, 1025], [M.wallT, M.wall], 4, 4, 0.5)
    + AC.fly({ x: 934, y: 333 }, { size: 220, face: "smile", wing: 0.2, halo: 1.2 }, 1.1) + AC.fly({ x: 934, y: 590 }, { size: 70, face: "watch", wing: 0.2 }, 1.1) + AC.fly({ x: 932, y: 786 }, { size: 150, face: "smile", feed: 1, wing: 0.2 }, 1.1));
  // faces: watching, smiling, wide open, with the upper ribs
  const faces = [[152, 1208, { mouth: 0 }], [514, 1208, { mouth: 0.05, smile: 1 }], [892, 1172, { mouth: 1 }]];
  faces.forEach(([x, y, o], i) => { s += clip("cf" + i, i * 360, 1025, 360, 443, `<rect x="${i * 360}" y="1025" width="360" height="443" fill="${M.wallBack}"/>` + LK.patches([i * 360, 1025, i * 360 + 360, 1468], [M.wallT, M.wall], 9 + i, 3, 0.5) + AC.bust({ x, y: y + 38 }, { k: 1.27, ...o }, 1.2)); });
  // hands: open + scrape
  s += clip("ch1", 0, 1468, 575, 452, `<rect x="0" y="1468" width="575" height="452" fill="${M.wallBack}"/>` + LK.patches([0, 1468, 575, 1920], [M.wallT, M.wall], 12, 3, 0.5) + AC.hand({ x: 230, y: 1700 }, { k: 1.55, ang: -78, mode: "open", from: [-190, -20], spread: 0.9 }, 1.2));
  s += clip("ch2", 575, 1468, 505, 452, `<rect x="575" y="1468" width="505" height="452" fill="${M.cracks}"/>` + [0, 1, 2, 3].map((i) => `<path d="M${f(640 + i * 110)},1480 l${f(18 - i * 9)},${f(40 + i * 8)} l${f(-14)},${f(30)} l${f(16)},${f(44)}" stroke="${M.floorL}" stroke-width="1.5" fill="none" opacity=".7"/>`).join("")
    + AC.hand({ x: 790, y: 1600 }, { k: 1.45, ang: 14, mode: "scrape", from: [-150, -240], spread: 1.0, drag: [0, 90] }, 1.2));
  // panel lines 2 px
  s += `<g fill="none" stroke="${M.wallBack}" stroke-width="2"><path d="M0,1025 H1080 M783,0 V1025 M360,1025 V1468 M720,1025 V1468 M0,1468 H1080 M575,1468 V1920"/></g>`;
  s += LK.grade() + LK.vignette() + LK.grain(5);
  await shot("creature-model", 1080, 1920, s);
}
// ---------------------------------------------------------------- unfold strip: 49 frames at 12 fps over 4.0 s, 7 x 7
async function unfold() {
  const cw = 214, ch = 256, cols = 7; let s = "";
  for (let i = 0; i <= 48; i++) {
    const t = i / 12, x = (i % cols) * cw, y = Math.floor(i / cols) * ch; LK.mood(LK.STATE.TRUE);
    const inner = room(783, 1025, 907, { beamY: 14, beamH: 62 }) + AC.adze({ x: 405, y: 912 }, { pose: "loom", unfold: t / 4, k: 1, light: "TRUE", mouth: t > 3.2 ? 0.25 : 0, ceilingY: 80 }, t) + LK.grade() + LK.vignette();
    s += `<svg x="${x}" y="${y}" width="${cw - 4}" height="${ch - 4}" viewBox="20 0 800 960" overflow="hidden" preserveAspectRatio="xMidYMid slice">${inner}</svg>` + label(x + 6, y + 18, `t ${t.toFixed(2)}`);
  }
  await shot("creature-unfold", cw * cols, ch * 7, s);
}
// ---------------------------------------------------------------- poses: 6 poses + burn 0 .5 .8 1, 360x640 each, in its light state, grade + grain
const POSEL = [
  ["loom", { pose: "loom", mouth: 0.5 }, "TRUE"], ["turn", { pose: "turn", mouth: 0.9 }, "TRUE"], ["reach", { pose: "reach", mouth: 0.3, wave: 0.6 }, "GLOW"],
  ["scrape", { pose: "scrape", mouth: 0.2 }, "TRUE"], ["dragAnkle", { pose: "dragAnkle", mouth: 0.6, target: [140, 900], light: "LAMP" }, "LAMP"],
  ["crouchDrink", { pose: "crouchDrink", feed: 1, mouth: 1 }, "FEED"],
  ["burn 0", { pose: "burn", burn: 0, feed: 1 }, "FIRE"], ["burn .5", { pose: "burn", burn: 0.5, feed: 1 }, "FIRE"], ["burn .8", { pose: "burn", burn: 0.8, feed: 1 }, "FIRE"], ["burn 1", { pose: "burn", burn: 1, feed: 1 }, "FIRE"],
];
async function poses() {
  let s = ""; const cw = 360, chh = 640;
  POSEL.forEach(([nm, o, light], i) => {
    const x = (i % 5) * cw, y = Math.floor(i / 5) * chh;
    s += frame(x, y, cw, light, () => room(1080, 1920, 1560, { beamY: 180, beamH: 96 }) + AC.adze({ x: 470, y: 1600 }, { k: 1.18, light, ceilingY: 330, ...o }, 1.4 + (o.burn ?? 0) * 0.0)) + label(x + 8, y + 22, nm);
  });
  await shot("creature-poses", cw * 5, chh * 2, s);
}
// ---------------------------------------------------------------- phone: the 70 px fly at 360x640 (native + a 1080 frame at 1/3) and the true shape at 360x640
async function phone() {
  let s = "";
  LK.mood(LK.STATE.GLOW);
  s += `<svg x="0" y="0" width="360" height="640" viewBox="0 0 360 640" overflow="hidden"><rect width="360" height="640" fill="${M.wall}"/>${LK.patches([0, 0, 360, 640], [M.wallT, M.wallBack], 3, 4, 0.5)}${AC.fly({ x: 110, y: 200 }, { size: 70, face: "watch", wing: 0.2 }, 1)}${AC.fly({ x: 250, y: 200 }, { size: 70, face: "smile", wing: 0.2 }, 1)}${AC.fly({ x: 180, y: 420 }, { size: 70, face: "smile", feed: 1, wing: 0.2 }, 1)}${LK.grade()}</svg>`;
  s += frame(360, 0, 360, "GLOW", () => room(1080, 1920, 1560, { beamY: 180, beamH: 96 }) + AC.fly({ x: 540, y: 900 }, { size: 70, face: "watch", wing: 0.2 }, 1) + AC.swarm({}, { box: [60, 700, 1020, 1500], focus: [540, 1100], n: { far: 120, mid: 30, near: 4 } }, 1));
  s += frame(720, 0, 360, "TRUE", () => room(1080, 1920, 1560, { beamY: 180, beamH: 96 }) + AC.adze({ x: 470, y: 1600 }, { k: 1.18, light: "TRUE", mouth: 0.6, ceilingY: 330 }, 1.4));
  await shot("creature-phone", 1080, 640, s);
}
if (which === "model" || which === "all") await model();
if (which === "unfold" || which === "all") await unfold();
if (which === "poses" || which === "all") await poses();
if (which === "phone" || which === "all") await phone();
