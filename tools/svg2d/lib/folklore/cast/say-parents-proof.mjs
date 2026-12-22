// Proof sheets of the hands, the father and the mother (A2).   node tools/svg2d/lib/folklore/cast/say-parents-proof.mjs hands [outdir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as SY from "../../legend-say-look.mjs";
import * as HIM from "./say-him.mjs";
import { hand, handAt, arm, attach, HANDS } from "./say-hands.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
export const REF = "/home/user/viral-engine/storyboards/series/legend/sayona/design/ref/";
const which = process.argv[2] ?? "hands", OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/sayona/sheets";
const lab = (s, x, y, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${SY.defs()}<rect width="${W}" height="${H}" fill="#4a4a6e"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/sh-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(name, W, H, Math.round(svg.length / 1024) + " KB");
}
const S = {
  async hands() {
    let b = ""; const sz = [["man", 300], ["woman", 280], ["child", 230], ["bone", 280]];
    HANDS.forEach((p, i) => { const cx = (i % 7) * 230, cy = Math.floor(i / 7) * 230; b += lab(p, cx + 12, cy + 26); b += hand(p, { x: cx + 40, y: cy + 150, k: 210, size: "man", aim: 0 }).svg; });
    HANDS.forEach((p, i) => { sz.slice(1).forEach(([z], j) => { b += hand(p, { x: 20 + i * 108, y: 520 + j * 80, k: 110, size: z, aim: 0 }).svg; }); });
    // blends
    [["relax", "fist"], ["open", "fist"], ["wheel", "point"], ["fist", "pinch"], ["cup", "hold"]].forEach(([a, c], r) => { for (let i = 0; i < 6; i++) b += hand(a, { to: c, u: i / 5, x: 20 + (r % 2) * 800 + i * 125, y: 790 + Math.floor(r / 2) * 105, k: 140, aim: 0 }).svg; });
    // arms
    const A = (x, y, sl, to, bend, pose, k, h = {}, e = {}) => attach(pose, { from: [x, y], to: [x + to[0], y + to[1]], bend, k, sleeve: sl, ...e }, h).svg;
    b += A(90, 1150, "shirt", [120, 300], -1, "relax", 190) + A(290, 1150, "shirt", [230, 60], 1, "open", 190) + A(560, 1300, "shirt", [120, -150], 1, "stop", 190, {}, { far: true }) + A(760, 1130, "pyjama", [160, 130], 1, "push", 190) + A(960, 1130, "cardigan", [170, 90], 1, "cup", 190, { aim: -10 }) + A(1200, 1130, "dress", [150, 170], 1, "fist", 190) + A(1430, 1140, null, [80, 220], 1, "relax", 190);
    await sheet("say-hands", 1610, 1500, b);
  },
  async zoom() { const { himHead } = HIM; let b = ""; [[82, "charm"], [100, "calm"], [115, "calm"], [130, "calm"], [150, "calm"], [165, "calm"]].forEach(([y, e], i) => { const h = himHead({ x: 170 + (i % 3) * 340, y: 190 + (i > 2) * 360, k: 320, yaw: y, expr: e, look: [.6, 0], t: 1 }); b += h.back + h.front; }); await sheet("zoom", 1020, 740, b, 1000); },
  async him() {
    const { himHead, HIM_EXPR } = HIM; let b = "", H = (o) => { const h = himHead({ t: 1.3, ...o }), [x, y] = h.at.neckTop, k = o.k; return h.back + `<path d="M${x - .15 * k},${y - .1 * k} L${x - .17 * k},${y + .3 * k} H${x + .17 * k} L${x + .15 * k},${y - .1 * k}Z" fill="${SY.M.skin}" stroke="${SY.E.ink}" stroke-width="${.02 * k}"/>` + h.front; };
    const R = (f, x, y, w, cx, cy, cw, ch) => `<svg x="${x}" y="${y}" width="${w}" height="${w * ch / cw}" viewBox="${cx} ${cy} ${cw} ${ch}"><image href="file://${REF}${f}" width="941"/></svg>`;
    b += R("crop-I1-heads.jpg", 0, 0, 330, 0, 0, 290, 480) + H({ x: 330 + 170, y: 264, k: 472, yaw: 82, expr: "charm", look: [.8, 0] });
    b += R("crop-I4-heads.jpg", 780, 0, 420, 665, 95, 270, 330) + H({ x: 1200 + 244, y: 241, k: 440, yaw: 18, roll: -9, expr: "sweat", look: [-.8, .1] });
    [0, 18, 30, 45, 60, 72, 82, 95, 115, 130, 150, 180].forEach((y, i) => { b += lab(y, 10 + i * 138, 580) + H({ x: 75 + i * 138, y: 660, k: 135, yaw: y, expr: "calm" }); });
    [-82, -45, -18].forEach((y, i) => { b += H({ x: 85 + i * 150, y: 850, k: 135, yaw: y, expr: "charm" }); }); [-18, 18].forEach((p, i) => { b += lab("pitch " + p, 480 + i * 360, 790) + H({ x: 540 + i * 360, y: 860, k: 135, yaw: 20, pitch: p }) + H({ x: 700 + i * 360, y: 860, k: 135, yaw: 80, pitch: p, expr: i ? "shame" : "fear", look: [1, -1] }); });
    [0, .35, .7, 1].forEach((v, i) => { b += H({ x: 1230 + i * 125, y: 860, k: 120, yaw: 25, talk: v, t: .4 + i * .31, expr: "plead" }); });
    Object.keys(HIM_EXPR).forEach((e, i) => { const x = 130 + (i % 7) * 235, y = 1090 + Math.floor(i / 7) * 290; b += lab(e, x - 110, y - 120) + H({ x, y, k: 220, yaw: i % 3 === 2 ? -30 : 22, expr: e, look: [e === "lie" ? 0 : .3, 0] }); });
    b += H({ x: 1310, y: 1380, k: 220, yaw: 78, expr: "fear", look: [.6, -.9], pitch: -14, rim: { side: 1 } }) + H({ x: 1540, y: 1380, k: 220, yaw: 78, expr: "broken" });
    await sheet("say-him", 1680, 1540, b);
  },
};
await S[which]();
