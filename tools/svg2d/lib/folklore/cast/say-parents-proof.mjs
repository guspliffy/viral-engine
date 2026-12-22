// Proof sheets of the hands, the father and the mother (A2).   node tools/svg2d/lib/folklore/cast/say-parents-proof.mjs hands [outdir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as SY from "../../legend-say-look.mjs";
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
};
await S[which]();
