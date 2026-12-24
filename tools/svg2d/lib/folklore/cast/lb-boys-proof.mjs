// Proof sheets of cast/lb-boys*.mjs: node tools/svg2d/lib/folklore/cast/lb-boys-proof.mjs heads|poses|motion|all [out dir]     (default /tmp/lb-boys; .svg + .jpg)
import { createRequire } from "node:module"; import { writeFileSync, mkdirSync } from "node:fs";
import * as LB from "../../legend-lb-look.mjs";
import * as BP from "../../legend-lb-plan.mjs";
import * as H from "./lb-boys-heads.mjs";
const [what = "all", out = "/tmp/lb-boys", only] = process.argv.slice(2), J = []; mkdirSync(out, { recursive: true });
const bg = "#4a4468", txt = (x, y, s, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const sheet = (name, w, h, body) => { const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${LB.defs()}${body}</svg>`; writeFileSync(`${out}/${name}.svg`, s); J.push([name, w, h, s]); };
export const J_ = J;
if (what === "heads" || what === "all") {
  LB.resetIds(); LB.mood("lamp"); let s = ""; const put = (h, l, x, y) => { s += h.back + h.front + txt(x - 70, y + 118, l); };
  const Y = [0, 20, 45, 65, 85, 120, 150, 180, -160, -90, -50, -20]; Y.forEach((yaw, i) => { const x = 95 + i * 175; put(H.nicoHead({ x, y: 120, k: 165, yaw, blink: 0 }), yaw, x, 120); put(H.brunoHead({ x, y: 360, k: 165, yaw, blink: 0 }), yaw, x, 360); });
  [-25, 35].forEach((pitch, j) => [0, 40, -80].forEach((yaw, i) => { const x = 95 + (i + j * 3) * 175; put(H.nicoHead({ x, y: 600, k: 165, yaw, pitch, straw: j, blink: 0 }), `p${pitch} y${yaw}`, x, 600); put(H.brunoHead({ x: x + 1050, y: 600, k: 165, yaw, pitch, blink: 0 }), `p${pitch} y${yaw}`, x + 1050, 600); }));
  const ex = (T, f, y0) => Object.keys(T).forEach((n, i) => { const x = 95 + (i % 12) * 175, y = y0 + Math.floor(i / 12) * 240; put(f({ x, y, k: 170, yaw: i % 2 ? 18 : -14, expr: n, blink: 0, t: 1 }), n, x, y); }); ex(H.NICO_EXPR, H.nicoHead, 840); ex(H.BRUNO_EXPR, H.brunoHead, 1320);
  H.MEN.forEach((m, i) => [0, 180, 35].forEach((yaw, j) => { const x = 700 + (i * 3 + j) * 95; if (x < 2100) put(H.manHead({ i, x, y: 1590, k: 92, yaw, blink: 0 }), "", x, 1590); }));
  sheet("boys-heads", 2110, 1740, s);
}
if (what !== "heads") { const P = await import("./lb-boys-proof2.mjs").catch((e) => { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; }); await P?.run?.({ LB, BP, sheet, txt, what, only }); }
const require = createRequire(import.meta.url), { chromium } = require("playwright"), b = await chromium.launch(); for (const [n, w, h, s] of J) { const z = Math.min(1, 1200 / Math.max(w, h)), p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: +(process.env.Z ?? z) }); await p.setContent(`<style>body{margin:0}</style>${s}`); await p.screenshot({ path: `${out}/${n}.jpg`, type: "jpeg", quality: 88 }); await p.close(); console.log(n, w, h, Math.round(s.length / 1024) + " KB"); } await b.close();
