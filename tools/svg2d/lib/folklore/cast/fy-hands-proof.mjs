// Proof sheets of designer H (hands, cords, ladles, field, close pictures). node fy-hands-proof.mjs <hands|ladles|field|inserts|motion|limb> <out name without ext> [--scale 0.5]
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import * as FY from "../../legend-fy-look.mjs";
import * as FP from "../../legend-fy-plan.mjs";
import * as FH from "./fy-hands.mjs";
import * as FL from "./fy-ladle.mjs";
const OUT = "/home/user/viral-engine/out/fy-H/", REF = "/home/user/viral-engine/storyboards/series/legend/ladle/design/ref/";
const { M, E } = FY;
const kb = (s) => (s.length / 1024).toFixed(1) + " KB";
const svgOf = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">${body}</svg>`;
const label = (x, y, s, c = "#dfe8ee", z = 22) => `<text x="${x}" y="${y}" font-family="Arial" font-size="${z}" fill="${c}">${s}</text>`;
const img = (f) => `data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}`;
async function shot(name, W, H, body, scale = 0.5) {
  mkdirSync(OUT, { recursive: true }); const svg = svgOf(W, H, body); writeFileSync(OUT + name + ".svg", svg);
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } });
  await p.setContent(`<body style="margin:0">${svg.replace(/^<svg /, `<svg style="width:${Math.round(W * scale)}px;height:${Math.round(H * scale)}px;display:block" `)}</body>`);
  await p.screenshot({ path: OUT + name + ".jpg", type: "jpeg", quality: 88 }); await b.close(); console.log(name, W, H, kb(svg));
}
const T = {
  async hands(name) {
    FY.resetIds(); FY.mood("lamp"); const P = ["ask", "askTop", "askLow", "open", "back", "fist", "knock", "rim", "grip", "gripBack", "lay", "hang", "reach"], cw = 230, W = 7 * cw, rh = 230; let s = "", max = 0;
    s += `<rect width="${W}" height="2300" fill="#3a4750"/>`;
    P.forEach((p, i) => { const x = (i % 7) * cw + 30, y = Math.floor(i / 7) * rh + 140, h = FH.hand(p, { x, y, k: 230, t: 1 }); max = Math.max(max, h.svg.length); s += h.svg + label(x, y + 78, p); });
    ["dead", "father", "nami", "gran"].forEach((who, j) => ["ask", "fist", "grip"].forEach((p, i) => { const z = 2 * rh + 150 + Math.floor(j / 2) * 230, x = (j % 2) * 800 + 90 + i * 250, h = FH.hand(p, { x, y: z, k: 260, who, t: 1, cord: who === "nami" || undefined }), l = p === "grip" ? FL.ladle(who === "gran" ? "old" : "good", { x: h.at.grip[0], y: h.at.grip[1], k: 260, ang: -90, tilt: 30, len: 0.45 }).svg : ""; s += h.under + l + h.over + label(x, z + 100, who + " " + p); }));
    const big = [["ask", "father", 220, 1450, -90], ["ask", "dead", 760, 1450, -90], ["fist", "father", 1050, 1300, 0]]; let bm = 0;
    big.forEach(([p, who, x, y, ang]) => { const h = FH.hand(p, { x, y, k: 700, who, ang, t: 1, water: 1, fore: 0.35 }); bm = Math.max(bm, h.svg.length); s += h.svg; });
    console.log("ring hand max", (max / 1024).toFixed(2), "KB, close max", (bm / 1024).toFixed(2), "KB"); await shot(name, W, 1720, s, 0.7);
  },
  async ladles(name) {
    FY.resetIds(); FY.mood("lamp"); let s = `<rect width="1600" height="1300" fill="#5b5248"/><image href="${img("cast-sheet.jpg")}" x="0" y="0" width="1600" height="1067" clip-path="inset(810px 0 0 0)" transform="translate(0 -800)"/>`, y = 0;
    ["good", "old", "goodBroken", "oldBroken"].forEach((kd, j) => [[0], [30], [88], [-35]].forEach(([tilt], i) => { const x = 60 + i * 400, yy = 470 + j * 210, l = FL.ladle(kd, { x: x + 60, y: yy, k: 280, ang: -12, tilt, fill: kd === "good" ? 0.8 : 0, t: 1 }); s += l.svg; if (!j) console.log("ladle", kb(l.svg)); }));
    await shot(name, 1600, 1300, s, 0.7);
  },
};
const [, , what, name = what] = process.argv; await T[what](name);
