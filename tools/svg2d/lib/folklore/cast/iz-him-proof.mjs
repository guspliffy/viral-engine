// Proof sheets of iz-hands, iz-him, iz-held (A3).   node iz-him-proof.mjs <hands|heads|held|poses|motion> <out.jpg> [filter]
import { createRequire } from "node:module";
import fs from "node:fs";
import * as IZ from "../../legend-iz-look.mjs";
import * as HA from "./iz-hands.mjs";
const require = createRequire(import.meta.url), { M } = IZ;
const [, , what = "hands", out = "/tmp/iz-A3/out.jpg", filter] = process.argv;
export async function shoot(svg, W, H, out, scale = 1) {
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } });
  await p.setContent(`<body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${Math.round(W * scale)}" height="${Math.round(H * scale)}">${svg}</svg>`);
  await p.screenshot({ path: out, type: "jpeg", quality: 88 }); await b.close(); console.log(out, Math.round(svg.length / 1024) + " KB");
}
const label = (x, y, s, z = 17) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const cell = (x, y, w, h, bg, inner) => { const id = IZ.uid("cl"); return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}"/>${inner}</g>`; };
const SHEETS = {
  async hands() {
    IZ.resetIds(); IZ.mood("blue"); let s = ""; const N = Object.keys(HA.HANDS), cw = 240, ch = 215;
    N.forEach((p, i) => { const x = (i % 5) * cw, y = Math.floor(i / 5) * ch, w = i % 2 ? "woman" : "man"; s += cell(x, y, cw - 3, ch - 3, M.rock, HA.hand(p, { x: x + 80, y: y + 125, k: 215, size: w, cord: true, ang: p === "hang" ? 60 : 0, stub: 0.9 }).svg + label(x + 6, y + 18, p)); });
    const y0 = Math.ceil(N.length / 5) * ch; IZ.mood("flame");
    const L = [["pinch", { from: [120, 90], to: [270, 230], bend: 1, k: 190 }], ["offer", { from: [90, 90], to: [330, 130], bend: 1, k: 190 }], ["reach", { from: [110, 90], to: [300, 60], bend: 1, k: 190, sleeve: "robe", size: "woman" }], ["hang", { from: [150, 60], to: [175, 330], bend: -1, k: 180 }], ["fist", { from: [100, 100], to: [190, 70], bend: 1, k: 190 }], ["push", { from: [80, 180], to: [280, 150], bend: 1, k: 190 }]];
    L.forEach(([p, o], i) => { const x = (i % 3) * 400, y = y0 + Math.floor(i / 3) * 390, q = ([a, b]) => [a + x, b + y]; s += cell(x, y, 397, 387, M.rock, HA.limb(p, { ...o, from: q(o.from), to: q(o.to), cord: true }).svg + label(x + 6, y + 18, `limb ${p} ${o.sleeve ?? "tunic"}`)); });
    await shoot(s, 1200, y0 + 780, out, 0.73);
  },
};
if (process.argv[1].endsWith("iz-him-proof.mjs")) await SHEETS[what]();
