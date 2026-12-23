// Proof sheets of the thing (A1).   node tools/svg2d/lib/folklore/cast/bt-thing-proof.mjs <kit | masks | hook | poses | motion | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as BT from "../../legend-bt-look.mjs";
import * as BP from "../../legend-bt-plan.mjs";
import * as I from "./bt-ice.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/betobeto/design/ref/";
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/betobeto-san/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const cell = (x, y, w, h, inner, name = "", vb = [0, 0, 1080, 1920], bg = BT.M.night2) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 6, y + 18, 15) : "");
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${BT.defs()}<rect width="${W}" height="${H}" fill="#1c1c40"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/bt-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const SHEETS = {
  async kit() {
    BT.mood("lantern"); const k = 330; let s = "";
    s += cell(0, 0, 1200, 480, ["man", "woman", "girl"].map((m, i) => I.mask(m, { x: 220 + i * 390, y: 240, k: 420, yaw: [-25, 0, 20][i], eyes: i === 1 ? 1 : 0, crack: i === 2 ? .8 : 0 }).svg).join(""), "masks", [0, 0, 1200, 480]);
    const B = [[60, 80], [300, 60], [360, 200], [260, 340], [90, 300]];
    s += cell(0, 480, 1200, 480, I.facets(I.chip(B, { k, seed: 4, n: 3 }), { k, seed: 3, gap: .25, inside: I.item("mitten", { x: 210, y: 190, k }) }) + I.snowCap([[60, 90], [180, 60], [310, 62]], { k, h: 40 }) + I.icicles(I.rowOfIcicles([[90, 300], [260, 335], [350, 220]], { n: 7, len: [30, 110] }), { k })
      + I.iceTube([[430, 300], [520, 140], [660, 110], [760, 220]], (q) => 58 - 14 * q, { k, seed: 5, gap: .25, warm: .9, from: [600, 420] }).svg + I.arm({ from: [820, 60], to: [960, 330], bend: 1, k: 260, claw: { open: .6 } }).svg + I.hole({ x: 1110, y: 130, rx: 70, ry: 100, k: 400, t: 1 }), "kit", [0, 0, 1200, 480]);
    s += cell(0, 960, 1200, 480, [0, .5, 1].map((op, i) => I.claw({ x: 60 + i * 300, y: 200, k: 250, open: op }).svg).join("") + I.claw({ x: 1160, y: 200, ang: 180, side: -1, k: 250, open: .5, grip: 1 }).svg + I.straw([[330, 350], [560, 340], [640, 460], [250, 460]], { k: 200, tiers: 2 }) + I.burst(.25, { x: 820, y: 400, r: 120, k: 260 }), "claws", [0, 0, 1200, 480]);
    await sheet("thing-kit", 1200, 1440, s, 1200);
  },
};
export { SHEETS, cell, img, sheet, lab };
if (import.meta.url === `file://${process.argv[1]}`) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();
