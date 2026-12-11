// Bench for tools/svg2d/lib/legend-pskin-study.mjs: every S1 view of the world module (shots 1-7 of STORY: the 7 s1-* views) at t = 0 and a later t, one contact sheet.
//   node storyboards/series/legend/painted-skin/proof/study-bench.mjs [--out <jpg>] [--tile 168] [--views a,b] [--full <view>] [--t2 1.6] [--people]
//   default out /mnt/project-files/videos/folklore-legend/painted-skin/sheets/set-study.jpg (long edge <= 1200).  --full renders one view at 540 x 960 to <out>-full-<view>.png.
//   --people draws a plain ghost at the demon spot (20,-170) and Wang's head, only to show where the slots sit (grey, not a person).
// CHECK (printed): every view draws at both t without throwing; hole(view) outline in px; flame differs between t (flicker by t).
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import * as PK from "../../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PW from "../../../../../tools/svg2d/lib/legend-pskin-world.mjs";
import * as PS from "../../../../../tools/svg2d/lib/legend-pskin-study.mjs";
import { resetIds as stockReset } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg("--out", "/mnt/project-files/videos/folklore-legend/painted-skin/sheets/set-study.jpg"), TILE = +arg("--tile", 166), T2 = +arg("--t2", 1.6), FULL = arg("--full", null), PEOPLE = process.argv.includes("--people");
const VIEWS = (arg("--views", null) || Object.keys(PW.VIEWS).filter((k) => PW.VIEWS[k].set === "S1").join(",")).split(",");
const TW = TILE, TH = Math.round(TILE * 1920 / 1080);
const shotOf = (v) => PW.VIEWS[v].shots[0];

function frame(view, t) {
  PK.resetIds(); stockReset();
  const shot = shotOf(view); PK.mood(PK.shotThreat(shot), PK.shotDawn(shot));
  const v = PW.view(view), cam = PW.camera(v);
  let slots = {};
  if (PEOPLE) {
    const ghost = (P, r, h) => { const a = cam.project(P), b = cam.project([P[0], P[1], P[2] + h]); return `<ellipse cx="${a.x}" cy="${(a.y + b.y) / 2}" rx="${Math.abs(a.s * r)}" ry="${Math.abs(a.y - b.y) / 2}" fill="#8a8a8a" opacity="0.55"/>`; };
    slots = { back: ghost([20, -170, 15], 22, 160), yard: v.C[1] > 0 && view === "s1-hole" ? ghost([-24, 150, 110], 14, 40) : "" };
  }
  const f = view === "s1-courtyard-wide" ? PS.courtyard : PS.study;
  const body = f(view, t, { slots });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}" viewBox="0 0 1080 1920">${body}${PK.grade()}${PK.vignette()}${PK.grain(7)}</svg>`;
}

const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: TW, height: TH } });
const fails = [], tiles = [];
const sig = (s) => s.length + ":" + s.slice(-400).length;
for (const view of VIEWS) {
  let a, b;
  try { a = frame(view, 0); b = frame(view, T2); } catch (e) { fails.push(`${view}: throws ${e.stack.split("\n").slice(0, 3).join(" | ")}`); continue; }
  const h = PS.hole(view); console.log(`${view.padEnd(18)} shot ${shotOf(view)} svg ${(a.length / 1024).toFixed(0)} KB  flame t0/t${T2} ${a === b ? "SAME" : "differs"}  hole c ${h.c} r ${h.rx}x${h.ry} s ${h.s}${h.ok ? "" : " (not drawn)"}`);
  if (FULL && (FULL === "all" || FULL.split(",").includes(view))) { await page.setViewportSize({ width: 540, height: 960 }); await page.setContent(`<body style="margin:0">${a.replace(`width="${TW}" height="${TH}"`, 'width="540" height="960"')}</body>`); await page.screenshot({ path: OUT.replace(/\.jpg$/, "") + `-full-${view}.png` }); await page.setViewportSize({ width: TW, height: TH }); }
  for (const [s, t] of [[a, 0], [b, T2]]) { await page.setContent(`<body style="margin:0;background:#f0f">${s}</body>`); tiles.push({ view, t, png: await page.screenshot({ type: "jpeg", quality: 88 }) }); }
}
await browser.close();
const cols = 7, rows = Math.ceil(tiles.length / cols), LAB = 14, Wd = cols * (TW + 4) + 4, Ht = rows * (TH + LAB + 4) + 4;
// layout: row 1 = t 0 of each view, row 2 = the later t
const order = [...tiles.filter((x) => x.t === 0), ...tiles.filter((x) => x.t !== 0)];
const cells = order.map((t, i) => { const x = 4 + (i % cols) * (TW + 4), y = 4 + Math.floor(i / cols) * (TH + LAB + 4);
  return `<img src="data:image/jpeg;base64,${t.png.toString("base64")}" style="position:absolute;left:${x}px;top:${y}px;width:${TW}px;height:${TH}px"><div style="position:absolute;left:${x}px;top:${y + TH}px;width:${TW}px;font:10px/${LAB}px sans-serif;color:#ddd;white-space:nowrap;overflow:hidden">${t.view} t${t.t}</div>`; }).join("");
const b2 = await chromium.launch(), p2 = await b2.newPage({ viewport: { width: Wd, height: Ht } });
await p2.setContent(`<body style="margin:0;background:#222"><div style="position:relative;width:${Wd}px;height:${Ht}px">${cells}</div></body>`);
mkdirSync(OUT.replace(/\/[^/]+$/, ""), { recursive: true }); await p2.screenshot({ path: OUT, type: "jpeg", quality: 90 }); await b2.close();
console.log(`${OUT} ${Wd} x ${Ht}`); if (fails.length) { console.log("FAIL\n" + fails.join("\n")); process.exit(1); }
