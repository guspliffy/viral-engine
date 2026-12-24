// Proof sheets of the driver and his car.   node tools/svg2d/lib/folklore/cast/bv-driver-proof.mjs <painting | window | arm | hands | car | motion | all> [--out dir]
// Also a board for limbgate / headcheck / motioncheck: TIMELINE + draw(t).
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as BV from "../../legend-bv-look.mjs";
import * as BP from "../../legend-bv-plan.mjs";
import * as CAR from "../../legend-bv-car.mjs";
import * as DR from "./bv-driver.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/black-volga/design/ref/", V = BP.VIEWS;
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const bgOut = () => `<rect x="-999" y="-999" width="4000" height="4000" fill="${BV.M.sky}"/><rect x="-999" y="560" width="4000" height="700" fill="${BV.M.sky2}"/><rect x="-999" y="1260" width="4000" height="2000" fill="${BV.M.snow}"/>`;
const cell = (x, y, w, h, inner, name = "", vb = [0, 0, 1080, 1920]) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice">${inner}</svg>` + (name ? lab(name, x + 6, y + 18, 15) : "");
const kb = (s) => Math.round(s.length / 1024) + " KB";
// ---------------------------------------------------------------- the shots
export const hook = ({ open = 1, talk = 0.75, t = 1, arm31 = true, cog = 0 } = {}) => {
  const c = CAR.car({ win: V.HOOK.win, open, t, roof: V.HOOK.roof, dials: 0.7 }), a = arm31 ? DR.arm({ ...V.HOOK.arm31, w: 46, slip: 1, wear: "hers", t, hand: { pose: "hang", L: 250, side: -1 } }) : { back: "", front: "" };
  const f = open > 0.03 && arm31 ? DR.face({ x: 392, top: 690, bottom: c.at.edge, open, full: 545, talk, cog, t }) : "";
  const h = arm31 ? { back: "", front: "" } : DR.hand({ pose: "over", x: 420, y: c.at.edge, w: 190, L: 280 });
  return { svg: c.inside + f + a.back + h.back + c.glass + c.body + a.front + h.front, parts: { face: f, car: c.inside + c.glass + c.body, arm: a.back + a.front } };
};
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${BV.defs()}<rect width="${W}" height="${H}" fill="#222840"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/bv-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, kb(svg) + " svg");
}
let OUT = "/mnt/project-files/videos/folklore-legend/black-volga/sheets";
const SHEETS = {
  async painting() {
    BV.resetIds(); BV.mood("eve"); const h = hook({}), q = 675 / 1080; console.log("face", kb(h.parts.face), "car", kb(h.parts.car), "arm", kb(h.parts.arm));
    await sheet("driver-vs-painting", 1350, 1200, img("driver-big-v2-dark.jpg", 0, 0, 675) + `<svg x="675" y="0" width="675" height="1200" viewBox="0 0 1080 1920">${bgOut()}<g transform="${BP.cam(1.28, [360, 1010], [150, -120])}">${h.svg}</g></svg>`, 1350);
  },
};
const arg = process.argv.slice(2);
if (process.argv[1] === fileURLToPath(import.meta.url)) { const oi = arg.indexOf("--out"); if (oi >= 0) OUT = arg.splice(oi, 2)[1]; for (const k of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[k](); }
