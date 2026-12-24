// One shared way to look at drawings (all designers): sheet("out/eg-K/name", W, H, body, scale) writes .svg + .jpg.  img(path, x, y, w, h) = a picture inside a sheet.  label(x, y, text)
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
export const label = (x, y, s, z = 22) => `<text x="${x}" y="${y}" font-family="Arial" font-size="${z}" fill="#dfe8ee" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
export const img = (f, x, y, w, h) => `<image href="data:image/${f.endsWith("png") ? "png" : "jpeg"};base64,${readFileSync(f).toString("base64")}" x="${x}" y="${y}" width="${w}" height="${h}"/>`;
// one 1080x1920 picture as a tile (its ids get a prefix, so tiles never share a clip path)
let T = 0; export const tile = (svg, x, y, w) => { const p = `t${T++}_`; return `<svg x="${x}" y="${y}" width="${w}" height="${Math.round((w * 1920) / 1080)}" viewBox="0 0 1080 1920">${svg.replace(/ id="([^"]+)"/g, ` id="${p}$1"`).replace(/url\(#([^)]+)\)/g, `url(#${p}$1)`).replace(/href="#([^"]+)"/g, `href="#${p}$1"`)}</svg>`; };
export async function sheet(name, W, H, body, scale = 1) {
  mkdirSync(dirname(name), { recursive: true }); const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${Math.round(W * scale)}" height="${Math.round(H * scale)}">${body}</svg>`; writeFileSync(name + ".svg", svg);
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } });
  await p.setContent(`<body style="margin:0;background:#26323a">${svg}</body>`); await p.screenshot({ path: name + ".jpg", type: "jpeg", quality: 86 }); await b.close(); console.log(name, (svg.length / 1024).toFixed(0) + " KB svg");
}
