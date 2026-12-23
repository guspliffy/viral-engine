// Proof sheets of Ada and Pa (P).   node tools/svg2d/lib/folklore/cast/tp-people-proof.mjs <heads | poses | motion | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as TP from "../../legend-tp-look.mjs";
import * as H from "./tp-heads.mjs";
import * as PP from "./tp-people.mjs";
import * as PL from "../../legend-tp-plan.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/tailypo/design/ref/", arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/tailypo/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const cell = (x, y, w, h, inner, name = "", vb = null, bg = TP.M.wall) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, Hh, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">${TP.defs()}<rect width="${W}" height="${Hh}" fill="#1c1524"/>${body}</svg>`; mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/tp-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: Hh } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close(); execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, Hh, Math.round(svg.length / 1024) + " KB svg");
}
const img = (f, vb) => `<image href="file://${REF}${f}" x="0" y="0" width="756" height="1344"/>`, neck = (h, k, c) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .13 * k},${y - .1 * k}L${x - .15 * k},${y + .5 * k}H${x + .15 * k}L${x + .13 * k},${y - .1 * k}Z" fill="${c}" stroke="${TP.INK}" stroke-width="${.02 * k}"/>`; };
const bust = (who, o) => { const h = H[who + "Head"]({ t: 1, ...o }); return neck(h, o.k, who === "ada" ? TP.M.skinS : TP.M.pskinS) + h.back + h.front; };
const SHEETS = {
  async views() { TP.mood("gold"); let s = ""; const Y = [0, 15, 30, 45, 60, 75, 85, 105, 130, 155, 180, -30], w = 300, hh = 330; ["ada", "pa"].forEach((q, r) => Y.forEach((y, i) => { s += cell((i % 6) * w, (r * 2 + Math.floor(i / 6)) * hh, w, hh, bust(q, { x: 148, y: 150, k: 235, yaw: y }), "yaw " + y); })); await sheet("tmp-views", 6 * w, 4 * hh, s, +(process.env.MAX ?? 1800)); },
  async quick() { const L = [...PP.ADA_POSES.map((p) => ["ada", p]), ...PP.PA_POSES.map((p) => ["pa", p]), ...PP.PAIR_POSES.map((p) => ["pair", p])], only = process.env.ONLY?.split(","), Q = only ? L.filter(([, p]) => only.includes(p)) : L, n = +(process.env.COLS ?? 9), w = 216, hh = 384; let s = ""; TP.mood(process.env.MOOD ?? "fire"); Q.forEach(([who, p], i) => { const r = PP[who](p, { t: 1.2 }), pan = p === "stoolSmall" ? 2000 : 0; s += cell((i % n) * w, Math.floor(i / n) * hh, w, hh, `<g transform="translate(${-pan},0)">${r.all}</g>`, p + " " + Math.round(r.all.length / 1024), [0, 0, 1080, 1920], TP.M.wallD); }); await sheet(process.env.NAME ?? "tmp-quick", Math.min(n, Q.length) * w, Math.ceil(Q.length / n) * hh, s, +(process.env.MAX ?? 1944)); },
};
export { SHEETS, cell, sheet, lab, bust, img, neck };
if (process.argv[1]?.endsWith("tp-people-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();
