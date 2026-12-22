// Proof sheets of Dad's face (agent A).   node tools/svg2d/lib/folklore/cast/wen-dad-head-proof.mjs <sheet> [outdir]     sheets: 1 | 2 | motion | quick | checks (numbers only)
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as WL from "../../legend-wen-look.mjs";
import { dadHead, windowEye, eyesInDark, blinkAt, DAD_EXPR } from "./wen-dad-head.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/wendigo/design/ref/";
const which = process.argv[2] ?? "quick", OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/wendigo/sheets", { M, E } = WL;
const lab = (s, x, y, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const neck = (h, k, g, roll = 0) => { const [x, y] = h.at.neckTop, [b, s] = M.dskin(g); return `<g transform="translate(${x} ${y}) rotate(${roll * .6})"><path d="M${-.15 * k},${-.08 * k} L${-.17 * k},${.5 * k} H${.17 * k} L${.15 * k},${-.08 * k}Z" fill="${s}" stroke="${E.ink}" stroke-width="${.025 * k}"/></g>`; };
const cell = (x, y, w, h, n, o, { hx = .5, hy = .47, mood = "candle", bg, nk = true } = {}) => { WL.mood(mood); const H = dadHead({ x: w * hx, y: h * hy, t: 1.2, ...o }); return `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="0 0 ${w - 6} ${h - 6}"><rect width="${w}" height="${h}" fill="${bg ?? M.log}"/>${H.back}${nk ? neck(H, o.k, o.g ?? 0, o.roll ?? 0) : ""}${H.front}${n ? lab(n, 8, 24) : ""}</svg>`; };
const ref = (f, x, y, w, h, vb) => `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"><image href="file://${REF}${f}" width="619" height="1100"/></svg>`;
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${WL.defs()}<rect width="${W}" height="${H}" fill="#15123a"/>${body}</svg>`;
  const { chromium } = require("playwright"); mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/wd-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const S = {
  async quick() { let s = ref("dad-sheet.jpg", 0, 0, 1200, 560, "0 815 619 285"); const night = "#15164c", k = 415;
    [[262, 290, 0, "smile"], [588, 295, 2, "smile"], [985, 285, 3, "grief"]].forEach(([x, y, g, e]) => { WL.mood(g ? "moon" : "candle"); const h = dadHead({ x, y: y + 560, k: g === 3 ? 445 : k, g, yaw: 0, expr: e, look: g === 3 ? [-.05, .2] : [0, 0], t: 0, detail: .5 }); s += h.front; });
    await sheet(process.argv[4] ?? "q1", 1200, 1120, s); },
};
await S[which]();
