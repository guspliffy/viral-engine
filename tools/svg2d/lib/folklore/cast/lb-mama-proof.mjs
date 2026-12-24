// Proof sheets + gate board of Mama, Mateo and the sleepers (task B2).   node .../lb-mama-proof.mjs <sheet ...|all> [--out dir]     sheets: mama-heads mama-poses mama-hands sleepers
//   gates: node tools/svg2d/limbgate.mjs <this file>   node tools/svg2d/headcheck.mjs <this file>
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as LB from "../../legend-lb-look.mjs";
import * as BP from "../../legend-lb-plan.mjs";
import * as H from "./lb-mama-heads.mjs";
const REF = "/home/user/viral-engine/storyboards/series/legend/lobizon/design/ref/", CLI = process.argv[1]?.endsWith("lb-mama-proof.mjs"), args = process.argv.slice(2), oi = args.indexOf("--out"), OUT = oi >= 0 ? args[oi + 1] : "/mnt/project-files/videos/folklore-legend/lobizon/sheets";
const lab = (s, x, y, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const crop = (f, [sx, sy, sw, sh], x, y, w, h) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${sx} ${sy} ${sw} ${sh}" preserveAspectRatio="xMidYMid slice"><image href="file://${REF}${f}" width="619" height="1100"/></svg>`;
let BR = null;
async function sheet(name, W, Hh, body, o = {}) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"); BR ??= await chromium.launch();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">${LB.defs()}<rect width="${W}" height="${Hh}" fill="${o.bg ?? "#5a4a5e"}"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/lbm-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const p = await BR.newPage({ viewport: { width: W, height: Hh } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await p.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${o.max ?? 1200}x${o.max ?? 1200}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(name, W, Hh, Math.round(svg.length / 1024) + " KB");
}
const all = (h) => h.back + h.front, kb = (s) => Math.round(s.length / 1024) + "KB";
const SH = {
  async "mama-heads"() {
    LB.resetIds(); LB.mood("lamp"); let s = crop("key-door.jpg", [295, 370, 100, 150], 20, 20, 280, 420) + crop("cast-sheet.jpg", [488, 122, 92, 138], 320, 20, 280, 420) + crop("cast-sheet.jpg", [180, 155, 98, 110], 20, 1290, 280, 315);
    const c = (i, y0, n = 6, w = 262) => [760 + (i % n) * w, y0 + Math.floor(i / n) * 290];
    [-85, -35, 0, 35, 85, 180].forEach((yaw, i) => { const [x, y] = c(i, 170); const h = H.mamaHead({ x, y, k: 230, yaw, expr: "calm" }); s += all(h) + lab(`${yaw} ${kb(all(h))}`, x - 60, y + 145, 16); });
    ["tender", "worried", "awayLook", "sit", "see", "out", "knows", "calmTears", "smile"].forEach((e, i) => { const [x, y] = c(i, 460); s += all(H.mamaHead({ x, y, k: 230, yaw: [-42, -20, -50, 40, 30, 30, 30, -6, -6][i], pitch: [22, 0, 20, 16, 0, 0, 0, 8, 8][i], expr: e, hairBlow: e === "calmTears" ? 1 : 0 })) + lab(e, x - 40, y + 145, 16); });
    s += all(H.mamaHead({ x: 310, y: 760, k: 520, yaw: -6, pitch: 8, expr: "smile" })); [1, 3, 5, 6.7].forEach((n, i) => { const [x, y] = c(i, 1040); s += all(H.mamaHead({ x, y, k: 230, yaw: 30, count: n })) + lab("count " + n, x - 40, y + 145, 16); });
    s += all(H.mamaHead({ x: 1810, y: 1040, k: 105, yaw: 0, expr: "calmTears" })) + all(H.mamaHead({ x: 1960, y: 1040, k: 105, yaw: 120 }));
    [["asleep", 0, 0, 0], ["sick", 50, -25, -30], ["cold", 50, -20, -30], ["asleep", -75, -20, 60], ["asleep", 85, 0, 0], ["asleep", 180, 0, 0], ["asleep", 10, -8, 12]].forEach(([e, yaw, pitch, roll], i) => { const x = 440 + i * 245, y = 1400; s += all(H.mateoHead({ x, y, k: 225, yaw, pitch, roll, expr: e, eyes: i === 6 ? 1 : 0 })) + lab(i === 6 ? "eyes 1" : `${e} ${yaw}`, x - 40, y + 190, 16); });
    await sheet("mama-heads", 2110, 1630, s);
  },
};
if (CLI) { const L = args.filter((a, i) => !a.startsWith("--") && i !== oi + 1); for (const n of L[0] === "all" || !L.length ? Object.keys(SH) : L) await SH[n](); await BR?.close(); }
void BP;
