// C lane bench. node storyboards/series/legend/painted-skin/proof/lane-bench.mjs [viewIndex,...]   (set only, no people)
// Renders every S2 view of the world module at night and at grey dawn (.7), prints mean luminance + near-black % per frame,
// writes the contact sheet (<= 1200 px) to the network mount (set-lane.jpg) and big previews to the scratch folder.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import * as PK from "../../../../../tools/svg2d/lib/legend-pskin-look.mjs";
import * as PL from "../../../../../tools/svg2d/lib/legend-pskin-lane.mjs";
import { resetIds as stockReset } from "../../../../../tools/svg2d/lib/folklore/stock/draw.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const SCR = process.env.BENCH_OUT || "/tmp/claude-0/-home-user/a858c78a-90a6-5e87-8d68-b0de8782d4ae/scratchpad/lane/";
const OUT = process.env.SHEET_OUT || "/mnt/project-files/videos/folklore-legend/painted-skin/sheets/";
mkdirSync(SCR, { recursive: true }); try { mkdirSync(OUT, { recursive: true }); } catch {}
const only = process.argv[2] ? process.argv[2].split(",").map(Number) : null;
const TH = { "s2-lane-track": 0.6, "s2-stall": 0.6, "s2-taoist-close": 0.6, "s2-whisk": 0.6 };
const cells = [];
const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const list = [];
for (const [v] of PL.sheetViews) list.push([v, 0]);
for (const [v] of PL.sheetViews) list.push([v, 0.7]);
for (const [i, [view, dawn]] of list.entries()) {
  if (only && !only.includes(i)) continue;
  PK.resetIds(); stockReset();
  const th = dawn ? PK.SHOT_TH[34] : (TH[view] ?? 0.6);
  PK.mood(th, dawn);
  const t0 = Date.now();
  let body, P; try { P = PL.laneParts(view, 1.3, { dawn }); body = PK.defs() + P.back + P.mid + P.front + P.light([]) + PK.grade() + PK.vignette() + PK.grain(3); } catch (e) { console.log(view, dawn, "THROW", e.stack.split("\n").slice(0, 4).join(" | ")); continue; }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${body}</svg>`;
  await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`);
  const png = await pg.screenshot({ type: "png" }), b64 = png.toString("base64");
  const st = await pg.evaluate(async ([b, pools]) => { const im = new Image(); im.src = "data:image/png;base64," + b; await im.decode(); const c = document.createElement("canvas"); c.width = 270; c.height = 480; const g = c.getContext("2d"); g.drawImage(im, 0, 0, 270, 480); const d = g.getImageData(0, 0, 270, 480).data; let s = 0, nb = 0; for (let k = 0; k < d.length; k += 4) { const l = (0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]) / 255; s += l; if (l < 0.04) nb++; } 
    // item 10: mean luminance inside the inner step of every ground pool (screen polygons, scaled to 270 x 480)
    const mk = document.createElement("canvas"); mk.width = 270; mk.height = 480; const mg = mk.getContext("2d"); mg.fillStyle = "#fff"; for (const pl of pools) { mg.beginPath(); pl.forEach((p, i) => (i ? mg.lineTo(p[0] / 4, p[1] / 4) : mg.moveTo(p[0] / 4, p[1] / 4))); mg.closePath(); mg.fill(); }
    const md = mg.getImageData(0, 0, 270, 480).data; let ps = 0, pn = 0; for (let k = 0; k < d.length; k += 4) if (md[k] > 128) { ps += (0.2126 * d[k] + 0.7152 * d[k + 1] + 0.0722 * d[k + 2]) / 255; pn++; }
    return { mean: Math.round(s / (d.length / 4) * 1000) / 10, nearBlack: Math.round(nb / (d.length / 4) * 1000) / 10, pool: pn ? Math.round(ps / pn * 1000) / 10 : null, poolPx: pn * 16 }; }, [b64, P.pools]);
  const lw = P.lanterns.filter((l) => l.x + l.w / 2 > 0 && l.x - l.w / 2 < 1080 && l.y + l.w * 0.57 > 0 && l.y - l.w * 0.57 < 1920).reduce((m, l) => Math.max(m, l.w), 0);
  console.log(`${String(i).padStart(2)} ${view.padEnd(16)} dawn ${dawn} th ${th} mean ${st.mean}% nearBlack ${st.nearBlack}% pools ${st.pool}% (${st.poolPx} px) lantern ${lw} px  svg ${(svg.length / 1024).toFixed(0)} KB ${Date.now() - t0} ms`);
  writeFileSync(SCR + `lane-${String(i).padStart(2, "0")}-${view}-${dawn ? "dawn" : "night"}.png`, png);
  cells.push({ i, view, dawn, b64 });
}
const cw = 133, ch = 236, cols = 9, rows = Math.ceil(cells.length / cols) || 1;
const html = `<body style="margin:0;background:#111;width:${cols * cw}px;font:10px sans-serif;color:#ddd">` + cells.map((c) => `<div style="float:left;width:${cw}px;height:${ch}px;position:relative"><img src="data:image/png;base64,${c.b64}" width="${cw - 2}" height="${ch - 14}" style="margin:0 1px"><div style="position:absolute;bottom:0;left:2px">${c.view.replace("s2-", "")} ${c.dawn ? "dawn" : "night"}</div></div>`).join("") + "</body>";
const p2 = await browser.newPage({ viewport: { width: cols * cw, height: rows * ch } }); await p2.setContent(html);
const jpg = await p2.screenshot({ type: "jpeg", quality: 88 });
writeFileSync(SCR + "set-lane.jpg", jpg); try { writeFileSync(OUT + "set-lane.jpg", jpg); console.log("sheet", OUT + "set-lane.jpg"); } catch (e) { console.log("sheet write failed", e.message); }
await browser.close();
