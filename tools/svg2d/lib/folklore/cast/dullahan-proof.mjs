// Proof sheets of the Dullahan (D1).  node tools/svg2d/lib/folklore/cast/dullahan-proof.mjs <sheet> [outdir] [--png]
//   sheets: heads | body | arm | horse | motion | i1 | checks
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as DU from "../../legend-dul-look.mjs";
import * as R from "./dullahan.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
const REF = "/home/user/viral-engine/storyboards/series/legend/dullahan/design/ref/", which = process.argv[2] ?? "heads", OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/dullahan/sheets";
const lab = (s, x, y, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const img = (f, x, y, w) => `<image href="data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}" x="${x}" y="${y}" width="${w}"/>`;
const NIGHT = "#141442";
export async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DU.defs()}<rect width="${W}" height="${H}" fill="${NIGHT}"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/dul-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "90", `${OUT}/rider-${name}.jpg`]); console.log(`${OUT}/rider-${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
// the sheet's five heads: [x middle of the face, y, k] on crop-heads.jpg (941 px wide, scale 1.396 of dul-sheet)
const FIVE = [{}, { yaw: 24, roll: 12, pitch: 25, eyes: { L: [0.1, 0.8], R: [-0.4, 0.5] } }, { open: 1, pitch: -20, roll: 2, eyes: { L: [0.4, -0.4], R: [0, 0] } }, { eyes: "still" }, { grin: 0, pitch: 18, eyes: { L: [0.4, 0.9], R: [-0.1, 0.9] } }];
const SHEETS = {
  async heads() {
    DU.resetIds(); DU.mood("room"); const Z = 1.6, k = 101.5 * 1.396 * Z; let s = `<svg x="0" y="0" width="1506" height="538" viewBox="0 0 941 336">${img("crop-heads.jpg", 0, 0, 941)}</svg>`;
    FIVE.forEach((q, i) => { const x = [103, 291, 465, 655, 843][i] * Z, y = 538 + 210 * Z; s += headFist({ x, y, k, t: 1, eyes: { L: [-0.6, -0.3], R: [-0.35, 0.2] }, ...q }); });
    await sheet("heads", 1506, 1076, s, 1506);
  },
};
SHEETS.i1 = async () => {   // frame 0's head beside key-I1 at the same size, and big
  DU.resetIds(); DU.mood("room"); const Z = 3.4; let s = `<svg x="0" y="0" width="660" height="1360" viewBox="205 285 194 400">${img("key-I1.jpg", 0, 0, 674)}</svg>`;
  s += `<rect x="660" width="330" height="1360" fill="${DU.M.door}"/>` + headFist({ x: 660 + (290.5 - 205) * Z, y: (568 - 285) * Z, k: 137.8 * Z, t: 1, roll: 4, fist: [660 + (316 - 205) * Z, (352 - 285) * Z], eyes: { L: [-0.85, -0.15], R: [-0.6, 0.1] } });
  await sheet("i1", 1320, 1360, s, 1360);
};
const headFist = (o) => { const h = R.dulHead(o); return h.back + h.front + (R.dulFist ? R.dulFist({ x: h.at.fist[0], y: h.at.fist[1], k: o.k, ang: (o.roll ?? 0) * 0.4 }).over : ""); };
if (process.argv[1]?.endsWith("dullahan-proof.mjs")) await SHEETS[which]();
