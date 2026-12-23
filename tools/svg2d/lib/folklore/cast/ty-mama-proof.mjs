// Proof sheets of Mama and the feet (B1).   node tools/svg2d/lib/folklore/cast/ty-mama-proof.mjs <heads | bodies | feet | motion | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as TY from "../../legend-toy-look.mjs";
import * as TP from "../../legend-toy-plan.mjs";
import * as H from "./ty-mama-head.mjs";
const REF = new URL("../../../../../storyboards/series/legend/toyol/design/ref/", import.meta.url).pathname;
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/toyol/sheets";
const { M, E, lerp, clamp } = TY;
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const cell = (x, y, w, h, inner, name = "", vb = null, bg = M.wall) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, H2, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H2}" viewBox="0 0 ${W} ${H2}">${TY.defs()}<rect width="${W}" height="${H2}" fill="#14202a"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/ty-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const req = createRequire(import.meta.url); let pw; for (const p of ["playwright", "/opt/node22/lib/node_modules/playwright", "playwright-core"]) { try { pw = req(p); break; } catch { /* next */ } }
  const b = await pw.chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H2 } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H2, Math.round(svg.length / 1024) + " KB svg");
}
const neck = (h, k, st) => { const [x, y] = h.at.neckTop, c = H.mamaSkin(st), d = `M${x - .13 * k},${y - .05 * k}L${x - .14 * k},${y + .5 * k}H${x + .14 * k}L${x + .13 * k},${y - .05 * k}Z`; return `<path d="${d}" fill="${c.f}" stroke="${E.ink}" stroke-width="${.02 * k}"/><path d="M${x - .13 * k},${y}L${x + .13 * k},${y}L${x + .13 * k},${y + .2 * k}Z" fill="${c.s}" opacity=".6"/>`; };
const bust = (o) => { const h = H.mamaHead({ t: 1, ...o }); return h.back + (o.lying ? "" : neck(h, o.k, o.state)) + h.front; };
const teal = "#3d6c6c";
const SHEETS = {
  async heads() {
    TY.mood("soft"); let s = cell(0, 0, 1240, 380, img("crop-mom-heads.jpg", 0, 0, 1240), "crop-mom-heads");
    s += cell(0, 380, 1240, 380, bust({ x: 162, y: 143, k: 243 }) + bust({ x: 648, y: 190, k: 243, yaw: 28, roll: 8, state: 1, expr: "weak" }) + bust({ x: 1100, y: 235, k: 243, yaw: 26, roll: 14, state: 2, expr: "kindLie" }), "ours: healthy, pale, grey (still 30)", null, teal);
    const w = 206, hh = 280; [0, 15, 32, 45, 58, 72, 85, 105, 130, 155, 180, -160, -120, -85, -58, -32, -15, -25].forEach((y, i) => { s += cell((i % 9) * w, 770 + Math.floor(i / 9) * hh, w, hh, bust({ x: 100, y: 115, k: 160, yaw: y, state: i > 8 ? 1 : 0, ...(i === 17 ? { pitch: 16, blink: 1 } : {}) }), "yaw " + y, null, teal); });
    const Ex = Object.keys(H.MAMA_EXPR), w2 = 265; Ex.forEach((e, i) => { s += cell((i % 7) * w2, 1340 + Math.floor(i / 7) * 300, w2, 300, bust({ x: 130, y: 135, k: 215, yaw: [16, -20, -26][i % 3], expr: e, state: ["weak", "firm"].includes(e) ? 2 : ["kindLie", "scrape", "cough", "secret"].includes(e) ? 1 : 0 }), e, null, teal); });
    s += cell(1240, 0, 310, 380, `<rect width="999" height="999" fill="${M.sheet}"/>` + bust({ x: 150, y: 185, k: 215, yaw: -18, expr: "calmEyesOpen", lying: true }), "lying, from above") + cell(1550, 0, 305, 380, `<rect width="999" height="999" fill="${M.sheet}"/>` + bust({ x: 130, y: 180, k: 200, yaw: 90, roll: -90, expr: "calmEyesOpen", lying: true }), "lying, profile") + cell(1240, 380, 310, 380, `<rect width="999" height="999" fill="${M.sheet}"/>` + bust({ x: 150, y: 185, k: 200, yaw: 42, roll: 18, expr: "shutTight", lying: true, press: 1, state: 1 }), "lying, shutTight") + cell(1550, 380, 305, 380, `<rect width="999" height="999" fill="${M.sheet}"/>` + bust({ x: 150, y: 185, k: 200, yaw: 20, roll: 12, expr: "asleep", lying: true }), "lying, asleep");
    await sheet("mama-heads", 1855, 1340 + 300 * Math.ceil(Ex.length / 7), s, +(process.env.MAX ?? 1200));
  },
};
export { SHEETS, cell, img, sheet, lab, bust };
if (process.argv[1]?.endsWith("ty-mama-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();
