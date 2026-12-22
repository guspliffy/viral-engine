// Proof sheets of the girl, her blanket and her doll (A3).   node tools/svg2d/lib/folklore/cast/say-girl-proof.mjs <sheet ...> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as SY from "../../legend-say-look.mjs";
import * as G from "./say-girl.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/sayona/design/ref/";
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/sayona/sheets";
export const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
export const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
export const cell = (x, y, w, h, inner, name = "", vb = null, bg = "#3a1a2c") => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
export async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${SY.defs()}<rect width="${W}" height="${H}" fill="#1c1524"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/sg-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const neck = (h, k) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .13 * k},${y - .05 * k}L${x - .14 * k},${y + .4 * k}H${x + .14 * k}L${x + .13 * k},${y - .05 * k}Z" fill="${SY.M.skin}" stroke="${SY.E.ink}" stroke-width="${.022 * k}"/>`; };
export const bust = (o) => { const h = G.girlHead({ t: 1, ...o }); return h.back + neck(h, o.k) + h.front; };
const SHEETS = {
  async heads() {
    SY.mood("amber"); let s = ""; const w = 300, hh = 330;
    s += cell(0, 0, 600, 480, img("crop-I4-heads.jpg", 0, 0, 941), "I4", [370, 165, 300, 240]) + cell(600, 0, 600, 480, bust({ x: 520, y: 280, k: 190, yaw: 26, roll: -14, expr: "uneasy", look: [.85, -.15] }), "ours", [370, 165, 300, 240]);
    s += cell(1200, 0, 600, 480, img("crop-I7.jpg", 0, 0, 941), "I7", [80, 440, 380, 304]) + cell(1800, 0, 600, 480, bust({ x: 300, y: 612, k: 245, yaw: 62, roll: -17, expr: "brave", look: [.6, -.35] }), "ours", [80, 440, 380, 304]);
    s += cell(2400, 0, 300, 480, img("key-I9.jpg", 0, 0, 619), "I9", [180, 760, 290, 280 * 1.6]) + cell(2700, 0, 300, 480, bust({ x: 290, y: 868, k: 185, yaw: -122, roll: 14, pitch: -8, expr: "ask", look: [-.3, -.6] }), "ours", [180, 760, 290, 448]);
    [0, 12, 25, 40, 55, 70, 85, 95, 125, 145, 160, 180].forEach((y, i) => { s += cell((i % 10) * w, 490 + Math.floor(i / 10) * hh, w, hh, bust({ x: 150, y: 140, k: 230, yaw: y }), "yaw " + y); });
    [["pitch -18", { pitch: -18 }], ["pitch 20", { pitch: 20 }], ["yaw -40", { yaw: -40 }], ["blink .5", { blink: .5 }], ["blink 1", { blink: 1 }], ["talk .4", { talk: .4 }], ["talk .9", { talk: .9 }], ["rim", { rim: { side: 1, col: SY.E.rim, a: 1 } }]].forEach(([n, o], i) => { s += cell((i + 2) * w, 490 + hh, w, hh, bust({ x: 150, y: 140, k: 230, yaw: 25, ...o }), n); });
    const Ex = Object.keys(G.GIRL_EXPR); Ex.forEach((e, i) => { s += cell((i % 7) * 428, 490 + 2 * hh + Math.floor(i / 7) * 330, 428, 330, bust({ x: 205, y: 145, k: 240, yaw: [18, 12, -20][i % 3], expr: e, tear: e === "tearful" ? .6 : 0, look: e === "wide" ? [.2, -.5] : [0, 0] }), e); });
    await sheet("say-girl-heads", 3000, 490 + 2 * hh + 660, s, 1600);
  },
};
export { SHEETS };
if (process.argv[1]?.endsWith("say-girl-proof.mjs")) for (const n of arg.length ? arg : ["heads"]) await SHEETS[n]();
