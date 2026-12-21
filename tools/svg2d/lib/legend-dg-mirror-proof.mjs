// Proof sheets of M1 (frost, wreath, mirror, pane): node tools/svg2d/lib/legend-dg-mirror-proof.mjs frost|wreath|mirror|pane [outdir=/tmp/dg-m1] [only cell names, comma]
import * as LD from "./legend-dg-look.mjs"; import * as DW from "./legend-dg-world.mjs"; import * as FR from "./legend-dg-frost.mjs"; import * as WR from "./legend-dg-wreath.mjs";
import { createRequire } from "node:module"; const { chromium } = createRequire("/opt/node-tools/")("playwright"); import { execFileSync } from "node:child_process"; import fs from "node:fs";
const [, , what = "frost", dir = "/tmp/dg-m1", only] = process.argv, C = [];      // C: { n: name, w, h (viewBox), px (cell width on the sheet), lit, f: () => svg }
const cell = (n, w, h, px, f, lit = 3) => C.push({ n, w, h, px, f, lit });
const { M, E, mix } = LD, bg = (w, h) => `<rect width="${w}" height="${h}" fill="${mix(M.sky1, M.sky2, 0.35)}"/>`;
if (what === "frost") {
  const P = [[20, 20], [340, 20], [340, 460], [20, 460]], fr = (s) => `<path d="M0 0H360V480H0ZM20 20V460H340V20Z" fill="${M.frame}"/><path d="M20 20H340V460H20Z" fill="none" stroke="${M.ink}" stroke-width="6"/>${s ?? ""}`;
  for (const g of [0.35, 0.7, 1]) cell("corners " + g, 360, 480, 225, () => bg(360, 480) + FR.frostCorners(P, g) + fr());
  cell("edge", 480, 640, 225, () => bg(480, 640) + `<rect x="246" width="240" height="640" fill="${M.wall}"/><rect x="235" width="11" height="640" fill="${E.frost}"/>` + FR.frostEdge(240, 0, 640, { clear: [[300, 380]] }), 4);
  cell("crack", 480, 640, 225, () => bg(480, 640) + FR.iceCrack({ x: 240, y: 330, len: 330 }, 0.8));
  for (const u of [0.15, 0.4, 0.65, 0.85, 1]) cell("print " + u, 480, 560, 225, () => bg(480, 560) + FR.melt(FR.frostSheet([[0, 0], [480, 0], [480, 560], [0, 560]]), FR.print({ x: 240, y: 270, k: 290, side: "L", ang: 8 }, u)));
  const skin = "#dfd3cb", hd = (p) => `<path d="${LD.smoothPath(FR.handOutline(p), true, 0.95)}" fill="${skin}" stroke="${M.ink}" stroke-width="7"/>`;
  for (const u of [0.15, 0.35, 0.6, 0.8, 1]) cell("close " + u, 480, 480, 225, () => { const p = { x: 240, y: 280, k: 260, side: "R" }, c = FR.frostClose(p, null, u); return bg(480, 480) + c.back + hd(p) + c.front; });
  for (const u of [0.3, 0.6, 1]) cell("close edge " + u, 600, 800, 225, () => { const c = FR.frostClose({ x: 300, y: 380, k: 230 }, "edge", u); return bg(600, 800) + c.back + `<path d="M306 560V400Q308 372 326 374Q344 378 348 420L356 560Z" fill="${skin}" stroke="${M.ink}" stroke-width="7"/>` + c.front; });
}
if (what === "wreath") {
  const tb = (w, h, y) => `<rect width="${w}" height="${h}" fill="${M.wall}"/><rect y="${y}" width="${w}" height="${h - y}" fill="${M.table}"/><path d="M0 ${y}H${w}" stroke="${M.ink}" stroke-width="4"/>`, V = { x: 230, y: 300, s: 10.5, elev: 22 };
  for (const n of [4, 3, 2, 1, 0]) cell("lit " + n, 460, 400, 230, () => { const L = WR.candleLight(V, 1.3, { lit: n }); return tb(460, 400, 190) + L.pool + WR.wreath(V, 1.3, { lit: n }); }, n);
  cell("PANE, at AT_PANE", 1080, 1920, 290, () => { const v = DW.view("PANE"), L = WR.candleLight(v, 1, { at: WR.AT_PANE }); return tb(1080, 1920, 900) + L.pool + WR.wreath(v, 1, { at: WR.AT_PANE }); }, 4);
  cell("close-up, shot 4", 1080, 1000, 560, () => { const v = { x: 540, y: 790, s: 22, elev: 16 }, o = { die: [0, Infinity, Infinity, Infinity] }, L = WR.candleLight(v, 0.9, o); LD.mood(L.light.a, L.light.b, L.light.u); return tb(1080, 1000, 640) + L.pool + WR.wreath(v, 0.9, o); }, 4);
  cell("single", 300, 520, 290, () => tb(300, 520, 330) + WR.candle(150, 420, 190, 1.4), "match");
  for (const f of [0, 3, 6, 10, 13, 16, 26, 44]) cell("death f" + f, 260, 420, 141, () => tb(260, 420, 330) + WR.candle(120, 400, 150, 3 + f / 30, { die: 3, dish: false }), 3);
  for (const u of [0.03, 0.08, 0.4, 0.8, 0.96]) cell("match " + u, 260, 260, 141, () => tb(260, 260, 330) + WR.matchFlame(110, 150, 120, u, u * 2), "match");
}
const render = async () => {
  const L = only ? C.filter((c) => only.split(",").some((o) => c.n.startsWith(o))) : C, cells = L.map((c) => { LD.resetIds(); LD.mood(c.lit); const s = c.f(); console.log(c.n, (s.length / 1024).toFixed(1) + " KB", (s.match(/NaN|undefined/g) ?? []).length ? "NaN!" : ""); return `<div style="position:relative;font:13px sans-serif;color:#fff"><img width=${c.px} height=${Math.round(c.px * c.h / c.w)} src="data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${c.w} ${c.h}">${LD.defs()}${s}</svg>`).toString("base64")}"><span style="position:absolute;left:4px;top:2px;text-shadow:0 0 3px #000">${c.n}</span></div>`; });
  fs.mkdirSync(dir, { recursive: true }); const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1180, height: 400 } });
  await pg.setContent(`<body style="margin:0;background:#222;display:flex;flex-wrap:wrap;gap:6px;width:1180px;align-items:flex-start">${cells.join("")}</body>`); await pg.waitForTimeout(400); await pg.screenshot({ path: `${dir}/${what}.png`, fullPage: true }); await br.close();
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", `${dir}/${what}.png`, "-vf", "scale='if(gt(iw,ih),min(1200,iw),-2)':'if(gt(iw,ih),-2,min(1200,ih))'", "-q:v", "3", `${dir}/${what}.jpg`]);
};
await render();
