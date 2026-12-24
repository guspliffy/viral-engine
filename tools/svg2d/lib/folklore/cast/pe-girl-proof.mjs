// Proof sheets of the girl (P1).   node tools/svg2d/lib/folklore/cast/pe-girl-proof.mjs <heads | poses | motion | zoom | all> [--out dir]      zoom: ZOOM="pose~{st}~x,y,w,h|..."
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as PE from "../../legend-pe-look.mjs";
import * as PL from "../../legend-pe-plan.mjs";
import { girlHead, GIRL_EXPR, blinkAt, jerk } from "./pe-girl-head.mjs";
const PG = await import("./pe-girl.mjs").catch((e) => { console.log("no pe-girl.mjs:", e.message); return {}; });
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/pesta/design/ref/cast-sheet-v1.jpg";
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/pesta/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const cell = (x, y, w, h, inner, name = "", vb = null, bg = PE.M.wall) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${PE.defs()}<rect width="${W}" height="${H}" fill="#1c1524"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/pg-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const refHead = (x, y, k, i) => { const C = [[121.7, 189.7, 104.7], [325, 186, 105], [523.5, 180, 104.3]][i], z = k / C[2]; return `<image href="file://${REF}" x="${x - C[0] * z}" y="${y - C[1] * z}" width="${647 * z}"/>`; };   // the heads of the painted sheet, at our size
const neck = (h, k) => { const [x, y] = h.at.neckTop; return `<path d="M${x - .13 * k},${y - .05 * k}L${x - .14 * k},${y + .5 * k}H${x + .14 * k}L${x + .13 * k},${y - .05 * k}Z" fill="${PE.M.skinS}" stroke="${PE.E.ink}" stroke-width="${.02 * k}"/>`; };
const bust = (o) => { const h = girlHead({ t: 1, ...o }); return h.back + neck(h, o.k) + h.front; };
const SHEETS = {
  async heads() {
    PE.mood("home"); let s = ""; const w = 300, H = 330, ST = ["home", "wild", "new"], BG = "#e2c08e";
    ST.forEach((st, i) => { s += cell(i * 600, 0, 300, 390, refHead(148, 170, 240, i), "sheet", null, BG) + cell(i * 600 + 300, 0, 300, 390, bust({ x: 148, y: 170, k: 240, state: st, expr: ["worry", "walk", "smile"][i], look: i === 1 ? [.55, 0] : [0, 0] }), "ours", null, BG); });
    const Y = [0, 22, 45, 65, 85, 110, 135, 160, 180, -30], w2 = 180;
    ST.forEach((st, r) => Y.forEach((y, i) => { s += cell(i * w2, 390 + r * 225, w2, 225, bust({ x: 88, y: 92, k: 135 * (st === "wild" ? .92 : 1), state: st, yaw: y, expr: ["calm", "walk", "smile"][r], pitch: i === 9 ? 14 : 0 }), "yaw " + y); }));
    const y0 = 390 + 675, Ex = Object.keys(GIRL_EXPR), at = (e) => { const i = Ex.indexOf(e); return i < Ex.indexOf("walk") ? "home" : i < Ex.indexOf("shy") ? "wild" : "new"; };
    Ex.forEach((e, i) => { s += cell((i % 6) * w, y0 + Math.floor(i / 6) * H, w, H, bust({ x: 146, y: 150, k: 215, state: at(e), yaw: [14, -12, 22][i % 3], expr: e, dust: ["exposed", "playDead", "mama", "empty", "hollow"].includes(e) ? .8 : 0, roll: e === "playDead" ? -70 : 0, cluck: e === "cluck" ? .9 : undefined }), e); });
    s += cell(((Ex.length) % 6) * w, y0 + Math.floor(Ex.length / 6) * H, w, H, bust({ x: 146, y: 150, k: 215, state: "wild", yaw: 78, cluck: 0 }), "beak shut"); s += cell(((Ex.length + 1) % 6) * w, y0 + Math.floor((Ex.length + 1) / 6) * H, w, H, bust({ x: 146, y: 150, k: 215, state: "wild", yaw: 78, cluck: 1 }), "beak open");
    await sheet("girl-heads", 1800, y0 + Math.ceil((Ex.length + 2) / 6) * H, s, 1500);
  },
  // the figure on the base from eight sides, beside the painted one
  async turn() {
    const { makeRypa } = await import("../base/people/pesta-girl.mjs"); await import("../base/moves.mjs"); const { camera, scene, resetIds } = await import("../base/figure.mjs"), { MOVES } = await import("../base/moves.mjs");
    PE.mood("home"); let s = ""; const w = 250, H = 560, k = 95, BG = "#e2c08e";
    ["home", "wild", "new"].forEach((st, r) => { const p = makeRypa({ state: st, id: "g" + r }), m = MOVES.stand({ a: p, face: { expr: ["worry", "walk", "smile"][r] } }); s += cell(0, r * H, w, H, `<g transform="translate(${125 - [121.7, 325, 523.5][r] * .9},${530 - 555 * .9}) scale(.9)"><image href="file://${REF}" width="647"/></g>`, "sheet", null, BG);
      [0, 30, 60, 90, 135, 180, 225, 315].forEach((y, i) => { const svg = scene(m.at(1).people, [], camera({ x: 122, y: 520, k, yaw: y })).svg.replace(/(id="|#)mb/g, `$1r${r}i${i}`); resetIds(); s += cell((i + 1) * w, r * H, w, H, svg, "yaw " + y + " " + Math.round(svg.length / 1024) + "k", null, BG); }); });
    await sheet("girl-turn", w * 9, H * 3, s, 1500);
  },
};
export { SHEETS, cell, sheet, bust };
if (process.argv[1]?.endsWith("pe-girl-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();
