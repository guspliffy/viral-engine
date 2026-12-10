// Hand of Glory, B1 proof sheets (T-HOG-B1): every S1 view (settle, settleSide, table) x its light states, plus the hero props at the section 2 sizes.
//   node storyboards/series/legend/hand-of-glory/gs-sheets-b1.mjs [--marks]      -> proof/b1-sheet-settle.png, -settleSide.png, -table.png, -props.png, b1-lum.json; prints mean luminance + near-black % per cell
// Stills only (no video). --marks draws the stand-in heads (girl, thief) as outlines on the sheet cells; luminance is always measured on the clean frame.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import * as G from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
const { LK, cam, resetIds } = G;
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const DIR = new URL("./proof/", import.meta.url).pathname, MARKS = process.argv.includes("--marks");
const W = 1080, H = 1920;
// [label, view, cam {z, x, y}, o, threat, group]  (threats from SHOT_MOOD; group = luminance rule: "first8" 25-40 %, "night" >= 22 %, "dark" near-black <= 30 %)
const T = (id) => G.SHOT_MOOD[id].th;
const CASES = {
  settle: [
    ["1 FIRE+HAND z1", "settle", { z: 1 }, { hand: 1, sweep: 0.5 }, T("1"), "first8"],
    ["1 FIRE only", "settle", { z: 1 }, { hand: 0 }, 0.3, "first8"],
    ["2 z3.2 eye", "settle", { z: 3.2, x: 470, y: 830 }, { hand: 1, sweep: 0.7 }, T("2"), "first8"],
    ["3 z2 backdrop", "settle", { z: 2, x: 720, y: 560 }, { hand: 1 }, T("3"), "first8"],
    ["5 z2.2", "settle", { z: 2.2, x: 760, y: 640 }, { hand: 1 }, T("5"), "first8"],
    ["13 foot z.77", "settle", { z: 0.77, x: 560, y: 2280 }, { hand: 1, handAt: [560, 2200] }, T("13"), "night"],
    ["14 z3 face", "settle", { z: 3, x: 470, y: 830 }, { hand: 1 }, T("14"), "night"],
    ["gutter/blaze", "settle", { z: 1 }, { hand: 1, gutter: 1, fire: 0.45 }, 0.8, "night"],
  ],
  settleSide: [
    ["8 FIRE+HAND z1", "settleSide", { z: 1 }, { hand: 1 }, T("8"), "night"],
    ["9 low z2.2 boots", "settleSide", { z: 2.2, x: 300, y: 1700 }, { hand: 1 }, T("9"), "night"],
    ["15 z1 HAND", "settleSide", { z: 1 }, { hand: 1, fire: 0.6 }, T("15"), "night"],
    ["17b slam FIRE .45", "settleSide", { z: 1 }, { fire: 0.45, doorLight: 1, hand: 0.5 }, T("17b"), "night"],
    ["17b bar up", "settleSide", { z: 2.4, x: 900, y: 1352 }, { fire: 0.45, doorLight: 1, bar: 90 }, T("17b"), "night"],
    ["21 embers .35", "settleSide", { z: 1 }, { fire: 0.35, hand: 1 }, T("21"), "night"],
    ["25 coals .15 dark", "settleSide", { z: 1 }, { fire: 0.15, dark: 0.7, embers: 1 }, T("25"), "dark"],
  ],
  table: [
    ["15 z1.2 HAND", "table", { z: 1.2 }, { hand: 1 }, T("15"), "night"],
    ["21 z.85 peek", "table", { z: 0.85 }, { hand: 1, fire: 0.35, peek: "AB" }, T("21"), "night"],
    ["22 bucket+steam", "table", { z: 1.4, x: -150, y: 1300 }, { hand: 1, steam: 1 }, T("22"), "night"],
    ["23 BLAZE mug", "table", { z: 1.85, x: 720, y: 1300 }, { blaze: 1, hand: 1, mug: { fill: 1, angle: -80, pivot: [770, 1400], spill: 0.8 } }, T("23"), "night"],
    ["24 crack+arm", "table", { z: 1 }, { blaze: 1, hand: 1, crack: 1, gloved: 1, peek: "B" }, T("24"), "night"],
    ["24b jug spill", "table", { z: 2.2, x: 400, y: 1250 }, { blaze: 0.5, hand: 1.3, jug: { angle: 78, pivot: [300, 1380], spill: 0.8 } }, T("24b"), "night"],
    ["25 DARK", "table", { z: 1.4, x: 540, y: 1300 }, { dark: 1, fire: 0.15, shaftA: 0.3 }, T("25"), "dark"],
    ["25 DARK z1", "table", { z: 1 }, { dark: 1, fire: 0.15, shaftA: 0.3 }, T("25"), "dark"],
  ],
};
const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: W, height: H } });
const shot = async (svg) => { await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`); return pg.screenshot({ type: "png" }); };
const stats = (png) => pg.evaluate(async (b64) => {
  const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode();
  const c = document.createElement("canvas"); c.width = 270; c.height = 480; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 270, 480); const d = x.getImageData(0, 0, 270, 480).data; let s = 0, nb = 0;
  for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; s += l; if (l < 25.5) nb++; }
  return { lum: +(s / (d.length / 4) / 2.55).toFixed(1), black: +(nb / (d.length / 4) * 100).toFixed(1) };
}, png.toString("base64"));
const marks = (C, view) => {
  const ts = (x, y) => G.toScreen(C, [x, y]); let s = "";
  const ring = (x, y, r) => { const [a, b] = ts(x, y); return `<ellipse cx="${a}" cy="${b}" rx="${r * C.z}" ry="${r * 1.15 * C.z}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="16 10" opacity=".7"/>`; };
  if (view === "settle") s += ring(470, 830, 213) + ring(1150, 900, 300);
  if (view === "settleSide") s += ring(340 + 120, 1100, 118) + ring(230, 1000, 105);
  return s;
};
function frame(c, withMarks) {
  const [, view, cm, o, th] = c; resetIds(); LK.mood(th); const C = cam(cm.z, cm.x ?? 540, cm.y ?? 960), S = G[view](C, o);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${LK.defs()}</defs>${S.back}${S.mid}${S.front}${S.light}${LK.grade()}${LK.vignette()}${LK.grain(5)}${withMarks ? marks(C, view) : ""}</svg>`;
}
async function sheet(name, cells, file, cols = 4) {
  const cw = Math.floor(1200 / cols), ch = Math.round(cw * H / W), rows = Math.ceil(cells.length / cols); let body = "";
  cells.forEach((c, i) => { const x = (i % cols) * cw, y = Math.floor(i / cols) * ch; body += `<image x="${x}" y="${y}" width="${cw}" height="${ch}" href="data:image/png;base64,${c.show}"/><rect x="${x}" y="${y}" width="${cw}" height="18" fill="#000" opacity=".7"/><text x="${x + 4}" y="${y + 13}" font-size="12" fill="#fff" font-family="sans-serif">${c.label}  ${c.lum}%</text>`; });
  const p2 = await browser.newPage({ viewport: { width: cw * cols, height: ch * rows } }); await p2.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${cw * cols}" height="${ch * rows}">${body}</svg></body>`);
  writeFileSync(DIR + file, await p2.screenshot({ type: "png" })); await p2.close(); console.log("wrote", file, cw * cols + "x" + ch * rows);
}
const lum = {}; let bad = 0;
for (const [name, list] of Object.entries(CASES)) {
  const cells = [];
  for (const c of list) {
    const png = await shot(frame(c, false)), st = await stats(png), show = MARKS ? (await shot(frame(c, true))).toString("base64") : png.toString("base64"), rule = c[5];
    const ok = rule === "first8" ? st.lum >= 25 && st.lum <= 40 : rule === "dark" ? st.black <= 30 : st.lum >= 22; if (!ok) bad++;
    console.log(`${name.padEnd(10)} ${c[0].padEnd(20)} th ${c[4]}  lum ${st.lum}%  near-black ${st.black}%  ${rule}${ok ? "" : "  <-- OUT OF RANGE"}`);
    lum[`${name}/${c[0]}`] = { ...st, rule, ok }; cells.push({ label: c[0], lum: st.lum, show });
  }
  await sheet(name, cells, `b1-sheet-${name}.png`);
}
// props plate at the section 2 sizes (mug 240, jug 300+, bucket 260+, loaf, the far door, hearth bit) on a neutral ground
{
  resetIds(); LK.mood(0.5); const k = 0.5;
  let s = `<rect width="1200" height="1100" fill="${LK.M.wall}"/><rect y="760" width="1200" height="340" fill="${LK.M.floor}"/>`;
  s += G.mug(110, 520, 17, { k, fill: 1 }) + G.mug(300, 520, 17, { k, fill: 0.5, angle: 0 }) + G.jug(520, 520, 14, { k }) + G.bucket(760, 540, 9.5, { k, steam: 0.8, t: 1 }) + G.loaf(1010, 520, 10, { k });
  s += G.bench(190, 1040, 7, { k }) + G.doorFar(620, 1060, 4.2, { bar: 0 }) + G.doorFar(900, 1060, 4.2, { bar: 90, lantern: false });
  s += G.mug(150, 760, 10, { k, spill: 0.9, angle: -80, pivot: [200, 760] }) + G.jug(330, 760, 10, { k, spill: 0.9, angle: 80, pivot: [280, 760] });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1100" viewBox="0 0 1200 1100"><defs>${LK.defs()}</defs>${s}${LK.grain(3)}</svg>`;
  const p2 = await browser.newPage({ viewport: { width: 1200, height: 1100 } }); await p2.setContent(`<body style="margin:0">${svg}</body>`); writeFileSync(DIR + "b1-sheet-props.png", await p2.screenshot({ type: "png" })); await p2.close(); console.log("wrote b1-sheet-props.png 1200x1100");
}
writeFileSync(DIR + "b1-lum.json", JSON.stringify(lum, null, 1));
console.log(bad ? `${bad} view(s) out of the luminance range` : "all luminance rules met");
await browser.close();
