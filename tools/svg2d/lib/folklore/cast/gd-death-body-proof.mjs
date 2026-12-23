// Godfather Death: the proof of Death's body (D2, 23 Dec 2026).
// USAGE: node tools/svg2d/lib/folklore/cast/gd-death-body-proof.mjs <sheet> <outDir>    writes <outDir>/<sheet>.svg, prints "w h" and the KB
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import * as GD from "../../legend-gd-look.mjs"; import * as GP from "../../legend-gd-plan.mjs"; import * as DB from "./gd-death-body.mjs";
const { M, E } = GD, V = GP.VIEWS, KB = [];
const g = (d, c = "#8d8792", w = 6) => `<path d="${d}" fill="${c}" stroke="#15101f" stroke-width="${w}"/>`, all = (D, mid = "") => { KB.push(Math.round((D.back + D.front + D.hands + D.smoke + D.light).length / 1024)); return D.back + D.front + mid + (D.hands ?? "") + (D.smoke ?? "") + `<g style="mix-blend-mode:screen">${D.light ?? ""}</g>`; };
const doorway = (b, sky = M.night, wall = M.plasterD) => { const x = b.x - b.w / 2, y = b.y - b.h / 2; return `<rect x="-80" y="-80" width="1240" height="2080" fill="${wall}"/><path d="M-80 ${y + b.h - 20}H1160V2000H-80Z" fill="${M.floor}"/><rect x="${x}" y="${y}" width="${b.w}" height="${b.h}" fill="${sky}"/><path d="M${x - 70} ${y - 80}H${x + b.w + 70}V${y}H${x + b.w}V${y + b.h}H${x + b.w + 66}V${y}H${x - 66}V${y + b.h}H${x}V${y}H${x - 70}Z" fill="${M.beam}" stroke="#15101f" stroke-width="6"/>`; };
const foot = (x, y, w, h) => g(`M${x - w * .3} ${y + h * .5}C${x - w * .3} ${y} ${x - w * .55} ${y - h * .2} ${x - w * .4} ${y - h * .45}Q${x} ${y - h * .6} ${x + w * .42} ${y - h * .4}C${x + w * .5} ${y - h * .1} ${x + w * .3} ${y} ${x + w * .3} ${y + h * .5}Z`, "#b9b0b6");
const SC = {
  door: [(t, u) => { GD.mood("lamp"); const A = V.DOORLOW.at, D = DB.death("door", { ...A.d, t, seed: 1, reach: u ?? 1, flow: u ?? .5 }); return doorway(A.door) + all(D, g("M270 1100H930V1330H270Z", M.bedD) + foot(530, 1090, 120, 230) + foot(680, 1090, 120, 230)) + g("M200 1250Q600 1170 1000 1240L1160 1500V2000H-80V1500Z", "#6b6480") + g("M170 1560Q150 1340 400 1330Q640 1340 640 1530Q640 1720 400 1730Q190 1730 170 1560Z", "#a59ba4"); }],
};
const svg = (W, H, s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${GD.defs()}<rect width="${W}" height="${H}" fill="#111"/>${s}</svg>`;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , sheet = "one:door", out = "."] = process.argv; GD.resetIds(); let s = "", W = 0, H = 0; const [kind, arg, uu, tt] = sheet.split(":");
  if (kind === "one") { W = 1080; H = 1920; s = SC[arg][0](+(tt ?? 1.3), uu ? +uu : undefined); }
  if (kind === "hands") { W = 1200; H = 1000; GD.mood("lamp"); s = `<rect width="1200" height="1000" fill="${M.night}"/>`; ["over", "curl", "point", "shield", "rim", "stroke", "shoulder", "knock", "close", "hold"].forEach((p, i) => { const h = DB.deathHand(p, { x: 120 + (i % 5) * 240, y: 170 + Math.floor(i / 5) * 500, ang: 90, k: 360, t: 1, side: 1, seed: i }); s += h.back + (p === "hold" ? `<rect x="${20 + (i % 5) * 240}" y="${h.at.grip[1] - 20}" width="200" height="70" fill="#e8c070"/>` : "") + h.front + `<text x="${20 + (i % 5) * 240}" y="${30 + Math.floor(i / 5) * 500}" fill="#fff" font-size="22">${p}</text>`; }); }
  fs.writeFileSync(path.join(out, `${kind}${arg ? "-" + arg : ""}.svg`), svg(W, H, s)); console.log(W, H, KB.join(" "));
}
