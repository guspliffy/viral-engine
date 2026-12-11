// Folklore stock proof (K3, 11 Dec 2026, El Silbon): the child's `crawl` pushing a plate, 2 cycles, both directions (top: dir +1, bottom: dir -1, mirrored).
// She kneels down from the rest stand (1.0 s), crawls 2 cycles of 20 f, 0.5 hh a cycle, the NEAR hand straight on the plate rim (the plate is a plain
// grey ellipse here; the real plate is a set prop) and gets up again (1.0 s). The plate is drawn from clip.rim(t): the same number the hand uses.
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/crawl.mjs      (also armcheck / legcheck / facecheck.mjs --every 0.1)
//   CRAWL_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/crawl.mjs [out.jpg]       -> the sheet (default: the El Silbon sheets folder)
import { logSurface } from "../../../contacts.mjs";
import { resetIds } from "../stock.mjs";
import { preset } from "../presets.mjs";
import { drawLayered } from "../layers.mjs";
import { actor, play } from "../actions.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
const PH = 960, FL = 700, K = 110, WALL = "#2d2644", FLOORC = "#3a3050", GREY = "#cfc6d8";
const girl = preset("girl-llano", { owner: "girl" });   // 12 Dec: the real girl (skirt, hat, plait) pushes the plate
const label = (t, x, y) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="30" fill="${GREY}">${t}</text>`;
const lanes = [{ dir: 1, x: 240, y0: 0, name: "crawl pushes the plate, facing right" }, { dir: -1, x: 840, y0: PH, name: "facing left" }];
const clips = lanes.map((l) => { const A = actor(girl, { dir: l.dir }); return { ...l, A, c: A.crawl({ rim: true, cycles: 2 }) }; });
export const DUR = +(clips[0].c.dur + 0.3).toFixed(3);
export const TIMELINE = [{ id: "crawl", at: 0, end: DUR }];

// the plate: a plain grey ellipse lying on the floor, its near rim (toward her) at the hand's point; radius 0.8 hh
function plate(l, rim) {
  const cx = l.x + (rim[0] + l.dir * 0.8) * K, cy = FL - 0.06 * K;
  return `<ellipse cx="${cx.toFixed(1)}" cy="${(FL - 0.03 * K).toFixed(1)}" rx="${(0.8 * K).toFixed(1)}" ry="${(0.1 * K).toFixed(1)}" fill="#8e8e98" stroke="#1a1020" stroke-width="3"/><ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${(0.8 * K).toFixed(1)}" ry="${(0.1 * K).toFixed(1)}" fill="#c8c8d2" stroke="#1a1020" stroke-width="3"/>`;
}
export function draw(t) {
  resetIds();
  let svg = "";
  for (const l of clips) {
    const u = Math.min(t, l.c.dur), s = play(u, l.c), rim = l.c.rim(u) ?? [0, 0.12];
    logSurface({ id: "floor" + l.y0, a: [0, FL + l.y0], b: [W, FL + l.y0] });
    const inner = `<ellipse cx="${(l.x + s.x * K).toFixed(1)}" cy="${FL}" rx="${(1.2 * K).toFixed(1)}" ry="${(0.1 * K).toFixed(1)}" fill="#000" opacity="0.2"/>` + plate(l, rim) + drawLayered(girl, s.pose, { x: l.x + s.x * K, y: FL, k: K, yaw: s.yaw, on: "floor" });
    svg += `<svg x="0" y="${l.y0}" width="${W}" height="${PH}" viewBox="0 0 ${W} ${PH}" overflow="hidden"><rect width="${W}" height="${PH}" fill="${WALL}"/><rect y="${FL}" width="${W}" height="${PH - FL}" fill="${FLOORC}"/>${inner}${label(l.name, 540, 60)}</svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${svg}</svg>`;
}

// the sheet (only when CRAWL_SHEET=1: the gates import this file without it)
if (process.env.CRAWL_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os"), { dirname } = await import("node:path");
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/silbon/sheets/stock-crawl.jpg";
  const PICK = [[0.4, 0], [0.9, 0], [1.3, 0], [1.7, 0], [1.95, 0], [2.15, 0], [2.35, 0], [2.55, 0], [2.8, 0], [3.1, 0], [3.7, 0], [4.6, 0], [1.7, 1], [2.35, 1], [3.1, 1], [4.6, 1]];   // [t, 0 top (facing right) | 1 bottom (facing left)]
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  const dir = mkdtempSync(`${tmpdir()}/crawl-`), CW = 300, CH = 200, cols = 4, rows = Math.ceil(PICK.length / cols), pg = await b.newPage({ viewport: { width: W, height: H } });
  let cells = "";
  for (let i = 0; i < PICK.length; i++) {
    writeFileSync(`${dir}/f.html`, `<body style="margin:0">${draw(PICK[i][0])}</body>`);
    await pg.goto(`file://${dir}/f.html`, { waitUntil: "load" });
    const png = (await pg.screenshot({ type: "jpeg", quality: 90, clip: { x: 0, y: PICK[i][1] * PH + 150, width: W, height: 720 } })).toString("base64");
    cells += `<img src="data:image/jpeg;base64,${png}" style="position:absolute;left:${(i % cols) * CW}px;top:${Math.floor(i / cols) * CH}px;width:${CW - 2}px;height:${CH - 2}px">`;
  }
  const pg2 = await b.newPage({ viewport: { width: cols * CW, height: rows * CH } });
  writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:#222">${cells}</body>`);
  await pg2.goto(`file://${dir}/s.html`, { waitUntil: "load" }); mkdirSync(dirname(out), { recursive: true });
  await pg2.screenshot({ path: out, type: "jpeg", quality: 90 }); await b.close(); console.log(out);
}
