// Stills of plain svg strings, fast. CLI: node snap.mjs in.svg out.jpg [w = 540]      Code: await snap([{ svg, label }], "out.jpg", { w: 270, cols: 4, crop: [x, y, w, h] })  -> one contact sheet
import { createRequire } from "node:module";
import { readFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";
export async function snap(list, out, o = {}) {
  const w = o.w ?? 270, [cx, cy, cw, ch] = o.crop ?? [0, 0, 1080, 1920], h = Math.round(ch * w / cw), cols = Math.min(o.cols ?? 4, list.length), rows = Math.ceil(list.length / cols);
  const { chromium } = createRequire(import.meta.url)("playwright-core"), b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] }), one = await b.newPage({ viewport: { width: w, height: h } }), im = [];
  for (const q of list) { const s = (q.svg.startsWith("<svg") ? q.svg : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${q.svg}</svg>`).replace(/<svg[^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${cx} ${cy} ${cw} ${ch}">`); await one.setContent(`<body style="margin:0;background:#222">${s}</body>`); im.push([(await one.screenshot({ type: "jpeg", quality: 92 })).toString("base64"), q.label ?? "", Math.round(q.svg.length / 1024)]); }
  const p = await b.newPage({ viewport: { width: cols * (w + 4), height: rows * (h + 18) } });
  await p.setContent(`<body style="margin:0;background:#111;display:grid;grid-template-columns:repeat(${cols},${w + 4}px)">${im.map(([d, l, kb]) => `<div style="font:12px sans-serif;color:#ccc;height:${h + 18}px">${l} ${kb}KB<br><img src="data:image/jpeg;base64,${d}" width="${w}" height="${h}"></div>`).join("")}</body>`);
  mkdirSync(dirname(resolve(out)), { recursive: true }); await p.screenshot({ path: out, type: "jpeg", quality: 90 }); await b.close();
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) { const [i, o, w] = process.argv.slice(2); await snap([{ svg: readFileSync(i, "utf8"), label: i }], o, { w: +(w ?? 540) }); }
