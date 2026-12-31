// Hand of Glory B3 proof sheets (builder B3, 10 Dec 2026). node storyboards/series/legend/hand-of-glory/gs-sheets-b3.mjs [--only night|muzzle|far|dawn|sil] [--full <view> <opt-json>]
// Renders every outdoor view x its light states (full frame: sets + cut-outs + light + grade + vignette + grain) and a silhouettes sheet; prints mean luminance + near-black % per cell
// (rules: night views >= 22 % mean, near-black <= 30 %, shot 32 excepted). Writes proof/b3-sheet-{night,muzzle,far,dawn,sil}.png (<= 1200 px) and proof/b3-lum.json.
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { LK, cam, resetIds } from "../../../../tools/svg2d/lib/legend-glory-sets.mjs";
import * as OUT from "../../../../tools/svg2d/lib/legend-glory-sets-out.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const DIR = new URL("./proof/", import.meta.url).pathname, { moor, innOutside, farmhouse, gibbet, arm, gang, lanternMan, armPane, crow } = OUT;
const only = process.argv.includes("--only") ? process.argv[process.argv.indexOf("--only") + 1] : null;

function frame(view, th, o = {}, c = cam(1), seed = 3) {
  LK.mood(th); resetIds(); OUT.resetOutIds();
  const S = view(LK, c, typeof o === "function" ? o(LK.M) : o);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs>${LK.defs()}</defs><rect width="1080" height="1920" fill="#000"/>${S.back}${S.mid}${S.front}${S.light}${LK.grade()}${LK.vignette()}${LK.grain(seed)}</svg>`;
}
// figures for the night views, in WORLD (home) px, depth-sorted by the view
const rowGang = (pose, set = [0, 1, 2, 3, 4]) => (M) => set.map((i) => { const sl = moorSlots[i]; return { y: sl.y, svg: gang(i + 1, pose[i % pose.length], sl.x, sl.y, sl.k, true, { M, dir: i % 2 ? -1 : 1 }) }; });
const moorSlots = OUT.moor(LK, cam(1), {}).A.slots;
const lantMen = (M) => [[0, 250, 1560, 95, "walk1"], [1, 560, 1500, 88, "walk2"], [2, 840, 1590, 100, "walk1"]].map(([v, x, y, k, p]) => ({ y, svg: lanternMan(v, p, x, y, k, true, { M, dir: v === 1 ? -1 : 1 }) }));
const thiefBlock = { y: 1610, svg: `<path d="M500,1620q40,-190 80,0z" fill="#6f5d8a" opacity=".0"/>` };
const CASES = {
  night: [["moor-16 th.9 MOON (the five rise)", moor, 0.9, (M) => ({ light: "MOON", figs: rowGang(["run1", "run2"])(M) })], ["moor th.9 MOON empty (door plate)", moor, 0.9, { light: "MOON" }],
    ["moor-28 th-.2 LANTERN", moor, -0.2, (M) => ({ light: "LANTERN", tangle: true, figs: [...lantMen(M), thiefBlock] })], ["innOutside th.6 MOON + gang", innOutside, 0.6, (M) => ({ light: "MOON", figs: moorSlots.map((s, i) => ({ y: 1600 + i * 10, svg: gang(i + 1, "stand", [160, 360, 560, 760, 950][i], 1600 + (i % 2) * 70, 100, true, { M, dir: i % 2 ? -1 : 1 }) })) })]],
  muzzle: [0, 2, 4, 7].map((s) => [`innOutside th.6 MUZZLE shot ${s}`, innOutside, 0.6, (M) => ({ light: "MUZZLE", shot: s, figs: moorSlots.map((q, i) => ({ y: 1600, svg: gang(i + 1, "stand", [160, 360, 560, 760, 950][i], 1600 + (i % 2) * 70, 100, s < 3 ? { col: M.muzzleHot, side: -1, w: 4 } : true, { M, lantern: i === 2 && s > 1 ? 0 : 1 }) })) })]),
  far: [["farmhouse z1 th.8 FAR", farmhouse, 0.8, { window: 1 }, cam(1)], ["farmhouse z.55 (31)", farmhouse, 0.8, { window: 1 }, cam(0.55)], ["farmhouse z1.4 window out (31b)", farmhouse, 1, { window: 0 }, cam(1.4, 360, 1010)], ["shot 32 black, glows", farmhouse, 1, { window: 0, black: true, glow: 0.6 }, cam(0.55)]],
  dawn: [["gibbet th.3 (29)", gibbet, 0.3, { t: 0 }], ["gibbet z1.3 crow w1 (29b)", gibbet, 0.3, { crow: { pose: "w1", x: 960, y: 190 } }, cam(1.3, 800, 400)], ["arm th.6 hide 1 (30)", arm, 0.6, { hide: 1 }, cam(1, 540, 1150)], ["arm hide 0 push 1.12", arm, 0.6, { hide: 0, t: 3 }, cam(1.12, 540, 1150)]],
};
const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const shot = async (svg) => { await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`); return pg.screenshot({ type: "png" }); };
const stats = async (png) => pg.evaluate(async (b64) => { const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode(); const c = document.createElement("canvas"); c.width = 270; c.height = 480; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 270, 480); const d = x.getImageData(0, 0, 270, 480).data; let s = 0, nb = 0; for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; s += l; if (l < 25.5) nb++; } return { lum: +(s / (d.length / 4) / 2.55).toFixed(1), black: +(nb / (d.length / 4) * 100).toFixed(1) }; }, png.toString("base64"));
const lumAll = {};
async function sheet(name, cells) {
  const cw = Math.floor(1200 / cells.length > 300 ? 300 : 1200 / cells.length), ch = Math.round((cw * 1920) / 1080), Wd = cw * cells.length; let body = "";
  for (const [i, [label, view, th, o, c]] of cells.entries()) { const png = await shot(frame(view, th, o, c ?? cam(1))), st = await stats(png); lumAll[label] = st; body += `<image x="${i * cw}" y="0" width="${cw}" height="${ch}" href="data:image/png;base64,${png.toString("base64")}"/><text x="${i * cw + 6}" y="${ch - 10}" font-size="13" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke" font-family="monospace">${label.slice(0, 34)} ${st.lum}%</text>`; console.log(`${label.padEnd(40)} lum ${String(st.lum).padStart(5)} %  near-black ${String(st.black).padStart(5)} %`); }
  const p2 = await browser.newPage({ viewport: { width: Wd, height: ch } }); await p2.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${ch}">${body}</svg></body>`);
  writeFileSync(DIR + `b3-sheet-${name}.png`, await p2.screenshot({ type: "png" })); await p2.close(); console.log("wrote", `proof/b3-sheet-${name}.png`, Wd + "x" + ch);
}
async function silSheet() {
  LK.mood(0.3); const M = LK.M, rim = true; let s = `<rect width="1200" height="1200" fill="#5b5f9a"/><rect y="1090" width="1200" height="110" fill="#4a3f6a"/>`;
  const col = (i) => 130 + i * 235;
  for (let i = 0; i < 5; i++) { s += gang(i + 1, "run1", col(i), 300, 40, rim, { M }) + gang(i + 1, "run2", col(i), 570, 40, rim, { M, dir: -1 }); }
  for (let i = 0; i < 5; i++) s += gang(i + 1, "win", col(i), 800, 80, rim, { M }) + `<rect x="${col(i) - 130}" y="800" width="260" height="40" fill="#5b5f9a"/>`;
  s += [0, 1, 2].map((v) => lanternMan(v, "walk1", 70 + v * 250, 1150, 40, rim, { M }) + lanternMan(v, "walk2", 190 + v * 250, 1150, 40, rim, { M })).join("") ;
  s += armPane(1060, 880, 50, rim, { M, reach: 1 }) + crow(830, 1170, 95, "perch", 1, {}) + crow(940, 1130, 95, "w1", 1) + crow(1040, 1130, 95, "w2", 1) + crow(1140, 1130, 95, "w3", 1);
  const png = await (async () => { await pg.setViewport?.({ width: 1200, height: 1200 }); await pg.setViewportSize({ width: 1200, height: 1200 }); await pg.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200">${LK.defs()}${s}</svg></body>`); return pg.screenshot({ type: "png" }); })();
  writeFileSync(DIR + "b3-sheet-sil.png", png); console.log("wrote proof/b3-sheet-sil.png 1200x1200");
}
if (process.argv.includes("--full")) { const i = process.argv.indexOf("--full"), v = OUT[process.argv[i + 1]], th = +process.argv[i + 2], o = JSON.parse(process.argv[i + 3] ?? "{}"); writeFileSync(DIR + `b3-full-${process.argv[i + 1]}.png`, await shot(frame(v, th, o))); await browser.close(); process.exit(0); }
for (const k of ["night", "muzzle", "far", "dawn"]) if (!only || only === k) await sheet(k, CASES[k]);
if (!only || only === "sil") await silSheet();
writeFileSync(DIR + "b3-lum.json", JSON.stringify(lumAll, null, 1));
await browser.close();
