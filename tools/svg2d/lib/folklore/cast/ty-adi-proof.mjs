// Proof sheets of Adi (B2).   node tools/svg2d/lib/folklore/cast/ty-adi-proof.mjs <heads | bodies | pair | motion | zoom> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as TY from "../../legend-toy-look.mjs";
import * as TP from "../../legend-toy-plan.mjs";
import { adiHead, ADI_EXPR } from "./ty-adi-head.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/toyol/design/ref/";
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/toyol/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const cell = (x, y, w, h, inner, name = "", vb = null, bg = "#3f6b6e") => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
export async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${TY.defs()}<rect width="${W}" height="${H}" fill="#1c1a24"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/ty-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const neck = (h, k) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .11 * k},${y - .05 * k}L${x - .11 * k},${y + .5 * k}H${x + .11 * k}L${x + .11 * k},${y - .05 * k}Z" fill="${TY.M.skin}" stroke="${TY.E.ink}" stroke-width="${.02 * k}"/>`; };
const bust = (o) => { const h = adiHead({ t: 1, ...o }); return h.back + neck(h, o.k) + h.front; };
const SHEETS = {
  async heads() {
    TY.mood("morning"); let s = ""; const N = { side: 1, col: TY.E.moonRim, a: .9 };
    s += cell(0, 0, 450, 500, img("crop-adi.jpg", 0, 0, 1260), "key", [0, 0, 320, 356]) + cell(450, 0, 450, 500, bust({ x: 158, y: 183, k: 290, yaw: 0, expr: "laugh" }), "ours, laugh", [0, 0, 320, 356]);
    s += cell(900, 0, 450, 500, img("crop-adi.jpg", 0, 0, 1260), "key", [930, 5, 316, 351]) + cell(1350, 0, 450, 500, bust({ x: 1088, y: 195, k: 290, yaw: 0, expr: "frightened" }), "ours, frightened", [930, 5, 316, 351]);
    const w = 257, hh = 330; TY.mood("lamp");
    [0, 15, 32, 45, 58, 72, 85, 100, 118, 135, 150, 180, -35, 25].forEach((y, i) => { s += cell((i % 7) * w, 510 + Math.floor(i / 7) * hh, w, hh, bust({ x: 125, y: 155, k: 205, yaw: y, ...(i === 12 ? { pitch: 18, blink: 1 } : i === 13 ? { pitch: -18, talk: .5 } : {}) }), ["", "", "", "", "", "", "", "", "", "", "", "", "p18 blink ", "p-18 talk "][i] + "yaw " + y, null, "#4a3b36"); });
    TY.mood("moon"); const Ex = Object.keys(ADI_EXPR), w2 = 300; Ex.forEach((e, i) => { s += cell((i % 6) * w2, 1180 + Math.floor(i / 6) * 330, w2, 330, bust({ x: 145, y: 165, k: 245, yaw: [14, -20, 28][i % 3], expr: e, rim: N, look: e === "lookAway" ? [-.9, .3] : e === "hiddenEyes" ? [.6, 0] : undefined }), e, null, "#2c4260"); });
    s += [["yaw 0 roll 82", { roll: 82, yaw: 20, expr: "asleep" }], ["roll -70", { roll: -70, yaw: -30, expr: "shutTight" }]].map(([n, o], i) => cell((4 + i) * w2, 1180 + 660, w2, 330, adiHead({ x: 148, y: 175, k: 215, lying: true, t: 1, ...o }).front, "lying " + n, null, "#a4bcdc")).join("");
    await sheet("adi-heads", 1800, 1180 + 330 * 3, s, +(process.env.MAX ?? 1200));
  },
};
export { SHEETS, cell, img, lab, bust };
if (process.argv[1]?.endsWith("ty-adi-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();
