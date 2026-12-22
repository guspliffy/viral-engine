// Proof sheets of D2's parts.   node tools/svg2d/lib/folklore/cast/mnn-feet-proof.mjs <petals | close | climb | legs | ash | props | shadow | sizes> [outdir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as MN from "../../legend-mnn-look.mjs";
import { petals } from "./mnn-petals.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
const REF = "/home/user/viral-engine/storyboards/series/legend/manananggal/design/ref/", { M, E } = MN;
const which = process.argv[2] ?? "close", OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/manananggal/sheets";
const lab = (s, x, y, z = 22) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const rect = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
// a crop [x, y, w, h] in key px (675 wide refs) shown at X, Y with width W
const crop = (f, [cx, cy, cw, ch], X, Y, W) => `<svg x="${X}" y="${Y}" width="${W}" height="${W * ch / cw}" viewBox="${cx} ${cy} ${cw} ${ch}"><image href="file://${REF}${f}.jpg" width="675"/></svg>`;
const kb = (s) => Math.round(s.length / 1024) + " KB";
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${MN.defs()}<rect width="${W}" height="${H}" fill="${M.skyA}"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/mf-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, kb(svg));
}
const SHEETS = {
  async petals() {
    MN.resetIds(); MN.mood("lamp"); let s = crop("manananggal-sheet", [430, 465, 160, 80], 20, 20, 480) + crop("manananggal-sheet", [245, 270, 160, 120], 520, 20, 400);
    const show = (o, x, y, n) => { const p = petals({ x, y, w: 330, t: 1, ...o }); s += p.back + p.front + lab(n + " " + kb(p.back + p.front), x - 160, y + (o.edge === "bud" ? -30 : 70)); };
    show({}, 220, 520, "ring"); show({ search: 1, t: 2.2 }, 640, 520, "search"); show({ open: 1 }, 1060, 520, "open"); show({ edge: "bud" }, 1160, 60, "bud"); show({ edge: "bud", search: 1, open: .3 }, 1160, 640, "bud search");
    show({ view: "above" }, 220, 860, "above shut"); show({ view: "above", open: .5, salt: .3 }, 640, 860, "above .5 salt .3"); show({ view: "above", open: 1, salt: 1 }, 220, 1180, "above 1 salt 1"); show({ shrivel: 1, salt: .6 }, 640, 1180, "shrivel"); show({ clench: 1 }, 1060, 1180, "clench");
    await sheet("feet-petals", 1400, 1280, s);
  },
};
if (which === "all") for (const k of ["petals", "close", "climb", "legs", "ash", "props", "shadow"]) await SHEETS[k](); else await SHEETS[which]();
