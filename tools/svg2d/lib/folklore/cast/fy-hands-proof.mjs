// Proof sheets of designer H (hands, cords, ladles, field, close pictures). node fy-hands-proof.mjs <hands|ladles|field|inserts|motion|limb> <out name without ext> [--scale 0.5]
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import * as FY from "../../legend-fy-look.mjs";
import * as FP from "../../legend-fy-plan.mjs";
import * as FH from "./fy-hands.mjs";
import * as FL from "./fy-ladle.mjs";
import * as FI from "./fy-inserts.mjs";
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
    FY.resetIds(); FY.mood("lamp"); const P = ["ask", "askTop", "askLow", "open", "back", "fist", "knock", "rim", "grip", "gripBack", "lay", "hang", "reach"], W = 1680, H = 1960; let s = `<rect width="${W}" height="${H}" fill="#3a4750"/>`, max = 0;
    P.forEach((p, i) => { const x = (i % 7) * 236 + 50, y = Math.floor(i / 7) * 200 + 120, h = FH.hand(p, { x, y, k: 230, t: 1 }); max = Math.max(max, h.svg.length); s += h.svg + label(x, y + 74, p, undefined, 18); });
    { const x = 6 * 236 + 50, h = FH.hand("reach", { x, y: 320, k: 230, t: 1, far: 1 }); s += h.svg + label(x, 394, "far 1", undefined, 18); }
    ["dead", "father", "nami", "gran"].forEach((who, j) => ["ask", "back", "fist", "grip", "lay", "rim"].forEach((p, i) => { const x = i * 275 + 70, z = 530 + j * 190, h = FH.hand(p, { x, y: z, k: 270, who, t: 1, cord: who === "nami" || undefined }), l = p === "grip" ? FL.ladle(who === "gran" ? "old" : "good", { x: h.at.grip[0], y: h.at.grip[1], k: 270, ang: -72, tilt: 30, len: 0.36 }).svg : ""; s += h.under + l + h.over + label(x, z + 84, who + " " + p, undefined, 18); }));
    let bm = 0; [["ask", "father", 330, 1790, -90, 1], ["fist", "dead", 700, 1500, 0, 1], ["ask", "nami", 760, 1820, -90, 1], ["askLow", "dead", 1160, 1830, -48, 1], ["back", "gran", 1480, 1790, -90, 1]].forEach(([p, who, x, y, ang, side]) => { const h = FH.hand(p, { x, y, k: 620, who, ang, side, t: 1, water: who === "gran" ? 0 : 1, fore: 0.32, cord: who === "nami" || undefined, rim: p === "ask" ? { side: 1, col: E.rimIce } : undefined }); bm = Math.max(bm, h.svg.length); s += h.svg; });
    console.log("ring hand max", (max / 1024).toFixed(2), "KB, close max", (bm / 1024).toFixed(2), "KB"); await shot(name, W, H, s, 0.68);
  },
  async ladles(name) {
    FY.resetIds(); FY.mood("lamp"); let s = `<rect width="1600" height="1500" fill="#46525a"/><svg x="0" y="0" width="1000" height="150" viewBox="0 640 1248 187"><image href="${img("cast-sheet.jpg")}" width="1248" height="832"/></svg>`;
    ["good", "old", "goodBroken", "oldBroken"].forEach((kd, j) => { [0, 28, 60, -30].forEach((tilt, i) => { const x = 110 + i * 390, yy = 330 + j * 200, l = FL.ladle(kd, { x, y: yy, k: 250, ang: -12, tilt, fill: j < 2 && i < 3 ? 0.9 : 0, t: 1 }); s += l.svg; if (j % 3 === 0 && i === 1) console.log("ladle", kb(l.svg)); }); const m = FL.ladle(kd, { x: 1060 + j * 135, y: 90, k: 80, ang: -20, tilt: 35, t: 1 }); s += m.svg; });
    ["good", "old"].forEach((kd, i) => { const r = FL.ring({ kind: kd, x: 220 + i * 420, y: 1290, r: 195, rIn: 143, t: 1 }); s += r.svg; console.log("ring", kb(r.svg)); });
    s += FL.pour(1, { from: [960, 1110], to: [900, 1480], w: 70, u: 1 }) + FL.pour(1.2, { from: [1100, 1110], to: [1040, 1480], w: 60, u: 1.4 }) + FL.burst(0.12, { x: 1300, y: 1120, k: 220, ang: 100 }) + FL.burst(0.4, { x: 1450, y: 1080, k: 220, ang: 100 });
    await shot(name, 1600, 1500, s, 0.72);
  },
  async field(name) {
    let s = ""; const cell = (x, body) => { s += `<svg x="${x}" y="0" width="1080" height="1920" viewBox="0 0 1080 1920">${body}</svg>`; };
    cell(0, `<image href="${img("key-I7.jpg")}" width="1080" height="1920"/>`); FY.resetIds();
    [[0, 0], [2.1, 0.5], [3, 0.72]].forEach(([t, wave], i) => { FY.mood("dawn"); const f = FI.field(t, { wave }), G = FY.uid("g"); console.log("field", t, wave, kb(f));
      cell(1080 * (i + 1), `<linearGradient id="${G}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${M.sky}"/><stop offset=".26" stop-color="${M.sky2}"/><stop offset=".262" stop-color="${M.fog}"/><stop offset=".45" stop-color="${M.seaL}"/><stop offset=".75" stop-color="${M.sea}"/><stop offset=".85" stop-color="${M.sandD}"/></linearGradient><rect width="1080" height="1920" fill="url(#${G})"/>${f}<path d="M400 1500V1080Q390 1020 440 1000Q400 960 410 860Q430 760 540 760Q650 760 670 860Q680 960 640 1000Q690 1020 680 1080V1500L620 1690H460Z" fill="#26303e"/>`); });
    await shot(name, 4320, 1920, s, 0.28); await shot(name + "z", 1080, 1000, `<svg width="1080" height="1000" viewBox="2160 520 1080 1000">${s}</svg>`, 0.8);
  },
  async inserts(name) {
    let s = "", n = 0; FY.resetIds(); const C = [["4b", "lamp", (t) => FI.cordInsert(t), 1], ["5", "sea", (t) => FI.overHand(t), 1.6], ["16", "lamp", (t) => FI.palms(t, { shot: 16 }), 1.5], ["17", "lamp", (t) => FI.palms(t, { shot: 17 }), 1.9], ["18", "lamp", (t) => FI.palms(t, { shot: 18 }), 0.87], ["20a", "lamp", (t) => FI.give(t), 0.75], ["20b", "lamp", (t) => FI.give(t), 1.6], ["23a", "sea", (t) => FI.crush(t), 0.3], ["23b", "sea", (t) => FI.crush(t), 1], ["32", "dawn", (t) => FI.cordOnLadle(t), 1.6]];
    for (const [id, md, f, t] of C) { FY.mood(md); const g = f(t); console.log(id, kb(g.svg)); s += `<svg x="${(n % 5) * 1100}" y="${Math.floor(n / 5) * 1940}" width="1080" height="1920" viewBox="0 0 1080 1920">${g.svg}</svg>`; n++; }
    await shot(name, 5480, 3860, s, 0.219);
  },
};
const [, , what, name = what] = process.argv; await T[what](name);
