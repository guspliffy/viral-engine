// Proof of the Doppelgaenger room (S1): node tools/svg2d/lib/legend-dg-room-proof.mjs <grey|views|table|one> [VIEW] [outdir]
//   grey   room-grey.jpg + room-grey-2.jpg: every indoor view in grey (left) beside the greybox cell (right), 9 pairs a sheet
//   views  room-views.jpg: the shot views at their shot's mood, detailed, with the keys I1, I6b, I4 as the last cells
//   table  prints KB of svg + mean luminance (%) for every view (the budget: <= 150 KB, 22 % +)
//   one    one view at 540 x 960: node ... one TABLE /tmp/dg-room
// The outside (S2) is a flat placeholder here: sky, snow yard, a dark outside wall with the window / door holes (camera outside only).
import * as DW from "./legend-dg-world.mjs"; import * as LD from "./legend-dg-look.mjs"; import * as RM from "./legend-dg-room.mjs"; import { resetIds as stockIds } from "./folklore/stock/draw.mjs";
import { createRequire } from "node:module"; const { chromium } = createRequire("/opt/node-tools/")("playwright"); import { execFileSync } from "node:child_process"; import fs from "node:fs";
const REF = "/home/user/viral-engine/storyboards/series/legend/doppelganger/design/ref/", SHEETS = "/mnt/project-files/videos/folklore-legend/doppelganger/sheets/";
// [view, shot, options]; shot -> mood by LD.SHOT_MOOD
const open = (s) => (s >= 8 && s <= 25 ? 1 : 0), O = (s, x = {}) => ({ doorOpen: open(s) * (s === 8 ? 0.7 : 1), snowIn: s >= 22 && s <= 25 ? 0.6 : 0, ...x });
const LIST = [["PANE", 1], ["PANE-KLARA", 2], ["PANE-PALM", 3], ["WIN-OUT", 5], ["TABLE", 6], ["GLASS", 7], ["YARD-RUN", 8], ["DOOR-OUT", 9], ["DOOR-IN", 22], ["DOOR-IN-WIDE", 11], ["MAMA-LEAN", 12], ["MIRROR", 13], ["DOOR-FACE", 16], ["YARD", 17], ["HANDS", 18], ["SWAP", 23], ["MIRROR-BACK", 26], ["BENCH", 27]];
const MOODS = { 26: "match", 27: "match" };
function frame(name, shot, extra = {}) {
  LD.resetIds(); stockIds(); const lit = MOODS[shot] ?? LD.SHOT_MOOD[shot]; LD.mood(lit);
  let V = DW.view(name), reflect = null, o = { ...O(shot), ...extra };
  if (extra.reflect) { reflect = DW.reflect(DW.view(name), DW.MIRROR_AT[15], 0.72); V = reflect.view; o = { ...o, near: reflect.near, people: ["mama15", "klara15"] }; }
  const S = RM.room(V, 0, o), c = S.cam, M = LD.M;
  const q = (P3, f) => { const a = c.poly(P3, 14); return a.length > 2 ? `<path d="M${a.map((p) => p.map((z) => z.toFixed(1)).join(",")).join("L")}Z" fill="${f}"/>` : ""; };
  let out = `<rect width="1080" height="1920" fill="${M.sky1}"/>` + q([[-900, -900, -20], [-900, 1300, -20], [-14, 1300, -20], [-14, -900, -20]], M.snow) + q([[-60, 285, -8], [-14, 285, -8], [-14, 407, -8], [-60, 407, -8]], M.stepSnow);
  const W = DW.PLAN.WINDOW, D = DW.PLAN.DOOR, wallOut = () => { if (V.cut.includes("front")) return ""; const w = (y0, y1, h0, h1) => q([[0, y0, h0], [0, y1, h0], [0, y1, h1], [0, y0, h1]], M.wallOut); return w(0, W.y0, 0, 222) + w(W.y0, W.y1, 0, W.h0) + w(W.y0, W.y1, W.h1, 222) + w(W.y1, D.y0, 0, 222) + w(D.y0, D.y1, D.h, 222) + w(D.y1, 480, 0, 222); };
  const room = `${S.floor}${S.back}${S.mid}`;
  out += S.inside ? room + S.front : room + wallOut() + S.front;
  out += (process.env.NOLIGHT ? "" : S.light) + LD.grade() + LD.vignette();
  const inner = reflect ? `<g transform="${reflect.transform}">${out}</g>` : out;
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920"><defs/>${LD.defs()}${inner}</svg>`, S, lit };
}
const b64 = (s) => Buffer.from(s).toString("base64"), jpg = (f) => "data:image/jpeg;base64," + fs.readFileSync(f).toString("base64");
const cellImg = (svg, w, h, grey) => `<img width=${w} height=${h} style="display:block;${grey ? "filter:grayscale(1);" : ""}" src="data:image/svg+xml;base64,${b64(svg)}">`;
const mode = process.argv[2] ?? "table", arg = process.argv[3], out = process.argv[4] ?? "/tmp/dg-room";
const br = await chromium.launch();
async function sheet(cells, cols, file, cw = 200, ch = 355) {
  const pg = await br.newPage({ viewport: { width: cols * cw, height: ch * Math.ceil(cells.length / cols) } });
  await pg.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;width:${cols * cw}px;background:#222">${cells.join("")}</body>`); await pg.waitForTimeout(300);
  const png = file.replace(/jpg$/, "png"); await pg.screenshot({ path: png }); await pg.close(); execFileSync("ffmpeg", ["-v", "error", "-y", "-i", png, "-q:v", "4", file]); fs.unlinkSync(png); console.log("wrote", file, fs.statSync(file).size, "B");
}
const label = (t) => `<div style="position:relative;width:0;height:0"><span style="position:absolute;left:4px;top:3px;font:11px sans-serif;color:#fff;background:#0008;padding:0 3px">${t}</span></div>`;
const crop = (f, i, j, w = 200, h = 355) => `<div style="width:${w}px;height:${h}px;background:url(${jpg(f)}) -${i * w}px -${j * h}px / 1200px auto"></div>`;
if (mode === "grey") {
  const fr = LIST.map(([nm, sh]) => frame(nm, sh)); const pairs = (a, b) => { const cells = []; for (let i = a; i < b; i++) { cells.push(label(LIST[i][0]) + cellImg(fr[i].svg, 200, 355, true)); cells.push(crop(REF + "greybox-views.jpg", i % 6, Math.floor(i / 6))); } return cells; };
  fs.mkdirSync(SHEETS, { recursive: true }); await sheet(pairs(0, 9), 6, SHEETS + "room-grey.jpg"); await sheet(pairs(9, 18), 6, SHEETS + "room-grey-2.jpg");
} else if (mode === "views") {
  const L = [["PANE", 1], ["PANE-KLARA", 2], ["WIN-OUT", 5], ["TABLE", 6], ["DOOR-OUT", 9], ["DOOR-IN", 22], ["DOOR-IN-WIDE", 11], ["MIRROR", 13], ["HANDS", 18], ["SWAP", 23], ["MIRROR-BACK", 26], ["BENCH", 27], ["MAMA-LEAN", 12]];
  const cells = L.map(([nm, sh]) => label(nm + " s" + sh) + cellImg(frame(nm, sh).svg, 200, 355)); cells.push(label("MIRROR~15") + cellImg(frame("MIRROR", 15, { reflect: 1 }).svg, 200, 355));
  for (const k of ["key-I1", "key-I6b", "key-I4"]) cells.push(`<img width=200 height=355 style="display:block" src="${jpg(REF + k + ".small.jpg")}">`);
  await sheet(cells, 6, SHEETS + "room-views.jpg");
} else if (mode === "one") {
  const [nm, sh] = LIST.find(([n]) => n === arg) ?? [arg, +process.argv[5] || 6]; const f = frame(nm, sh); fs.writeFileSync(`${out}/${nm}.svg`, f.svg);
  const pg = await br.newPage({ viewport: { width: 540, height: 960 } }); await pg.setContent(`<body style="margin:0">${cellImg(f.svg, 540, 960)}</body>`); await pg.waitForTimeout(200); await pg.screenshot({ path: `${out}/${nm}.png` }); await pg.close(); console.log(nm, (f.svg.length / 1024).toFixed(0), "KB ->", `${out}/${nm}.png`);
} else {
  const pg = await br.newPage({ viewport: { width: 108, height: 192 } });
  for (const [nm, sh, ex] of [...LIST.map((l) => [...l, {}]), ["MIRROR", 15, { reflect: 1 }]]) {
    const f = frame(nm, sh, ex), lum = await pg.evaluate(async (u) => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; return s / (d.length / 4) / 2.55; }, "data:image/svg+xml;base64," + b64(f.svg));
    console.log(`${nm.padEnd(13)} shot ${String(sh).padStart(2)} lit ${String(f.lit).padEnd(5)} ${(f.svg.length / 1024).toFixed(0).padStart(4)} KB  lum ${lum.toFixed(1)} %`);
  }
}
await br.close();
