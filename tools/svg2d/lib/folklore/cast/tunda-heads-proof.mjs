// Proof sheets of the La Tunda heads (K1).   node tools/svg2d/lib/folklore/cast/tunda-heads-proof.mjs <sheet> [outdir]
//   sheets: mama | kids | old | motion (the four for the director) | views | checks (numbers only)    -> <outdir>/heads-<sheet>.jpg (default /tmp/lt-K1)
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as TL from "../../legend-tunda-look.mjs";
import * as H from "./tunda-heads.mjs";
const { chromium } = createRequire("/opt/node-tools/")("playwright"), REF = "/home/user/viral-engine/storyboards/series/legend/la-tunda/design/ref/", which = process.argv[2] ?? "views", OUT = process.argv[3] ?? "/tmp/lt-K1";
const F = { mama: H.mamaHead, nilo: H.niloHead, luz: H.luzHead, abuela: H.abuelaHead, godfather: H.godfatherHead }, BG = "#5f9a48", WALL = "#3f9a94";
const lab = (s, x, y, z = 17) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#201018" stroke-width="3" paint-order="stroke">${s}</text>`;
const neck = (h, k, c) => { const [x, y] = h.at.neckTop, w = .15 * k; return `<path d="M${x - w},${y - .2 * k}L${x - w * 1.1},${y + .4 * k}H${x + w * 1.1}L${x + w},${y - .2 * k}Z" fill="${c.s}" stroke="${TL.INK}" stroke-width="${.02 * k}"/>`; };
export const person = (who, o) => { const h = F[who]({ t: 1.2, seed: 3, ...o }); return h.back + (o.bare ? "" : neck(h, o.k, TL.C[who])) + h.front; };
const cell = (x, y, w, h, bg, inner, n = "") => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="0 0 ${w - 4} ${h - 4}"><rect width="${w}" height="${h}" fill="${bg}"/>${inner}${n ? lab(n, 6, 20) : ""}</svg>`;
const img = (f, x, y, w, h, vx, vy, vw, vh) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vx} ${vy} ${vw} ${vh}"><image href="file://${REF}${f}.full.jpg" width="941" height="1672"/></svg>`;
async function sheet(name, W, HH, body, max = 1200) {
  mkdirSync(OUT, { recursive: true }); mkdirSync("/tmp/lt-K1", { recursive: true }); const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${HH}" viewBox="0 0 ${W} ${HH}">${TL.defs()}<rect width="${W}" height="${HH}" fill="#1a1530"/>${body}</svg>`;
  writeFileSync("/tmp/lt-K1/p.html", `<body style="margin:0">${svg}</body>`); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: HH } }); await p.goto("file:///tmp/lt-K1/p.html"); await p.screenshot({ path: "/tmp/lt-K1/p.png" }); await b.close();
  execFileSync("convert", ["/tmp/lt-K1/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/heads-${name}.jpg`]); console.log(`${OUT}/heads-${name}.jpg`, W, HH, Math.round(svg.length / 1024) + " KB", /NaN|undefined/.test(svg) ? "NaN!" : "");
}
TL.resetIds(); TL.mood("sweet");
const S = {
  async views() { let s = ""; const Y = [-90, -60, -35, -15, 0, 15, 35, 60, 90, 180]; Object.keys(F).forEach((w, r) => Y.forEach((y, i) => { if (r > 2 && Math.abs(y) > 60) return; s += cell(i * 190, r * 230, 190, 230, BG, person(w, { x: 95, y: 130, k: 125, yaw: y }), w + " " + y); })); await sheet("views", 1900, 1150, s, 1500); },
};
if (process.argv[1]?.endsWith("tunda-heads-proof.mjs")) await S[which]();
