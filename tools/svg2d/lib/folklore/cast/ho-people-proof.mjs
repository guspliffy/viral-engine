// Hoichi proof sheets (A3): node tools/svg2d/lib/folklore/cast/ho-people-proof.mjs <sheet> [out.jpg]      sheets: boyheads priestheads poses together motion holds size      (HO_OUT = folder, default /tmp/ho-A3)
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync } from "node:fs";
import * as HO from "../../legend-ho-look.mjs";
import { resetIds } from "../base/figure.mjs";
import * as B from "./ho-boy.mjs";
const OUT = process.env.HO_OUT ?? "/tmp/ho-A3"; mkdirSync(OUT, { recursive: true });
const REF = new URL("../../../../../storyboards/series/legend/hoichi/design/ref/", import.meta.url).pathname, img = (f, x, y, w, h, crop) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${crop}" preserveAspectRatio="xMidYMid slice"><image href="data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}"/></svg>`;
let BR = null; export async function shoot(svg, W, H, file, scale = 1) { const { chromium } = createRequire(import.meta.url)("playwright"); BR ??= await chromium.launch(); const p = await BR.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } }); writeFileSync(`${OUT}/tmp.html`, `<body style="margin:0;background:#888"><svg xmlns="http://www.w3.org/2000/svg" width="${W * scale}" height="${H * scale}" viewBox="0 0 ${W} ${H}">${svg}</svg>`); await p.goto(`file://${OUT}/tmp.html`); await p.screenshot({ path: file, type: "jpeg", quality: 90 }); await p.close(); console.log(file, (svg.length / 1024).toFixed(0) + " KB svg"); }
const start = (m, ...r) => { HO.resetIds(); resetIds(); HO.mood(m, ...r); }, lab = (x, y, s) => `<text x="${x}" y="${y}" font-size="20" font-family="sans-serif" fill="#222">${s}</text>`;
// one cell with its own picture window
const cell = (x, y, w, h, bg, svg, s, z = 1) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w / z} ${h / z}"><rect width="100%" height="100%" fill="${bg}"/>${svg}</svg>` + lab(x + 6, y + 20, s);
const neckOf = (x, y, k) => `<path d="M${x - 0.13 * k} ${y + 0.3 * k}V${y + 0.72 * k}H${x + 0.13 * k}V${y + 0.3 * k}Z" fill="${HO.M.skinS}"/>`;
const heads = (fn, names, refs, extra) => { let s = "", W = 1800, c = 200; [0, 35, 62, 90, 135, 180, -35, -90, 110].forEach((yw, i) => { const h = fn({ x: 100, y: 105, k: 150, yaw: yw, t: 1, blink: 0 }); s += cell(i * c, 0, c, c, "#d8c8a4", neckOf(100, 105, 150) + h.back + h.front, `${yw}`); });
  names.forEach((n, i) => { const [e, u, o] = Array.isArray(n) ? n : [n, 1], h = fn({ x: 150, y: 150, k: 230, yaw: [0, 22, -26][i % 3], expr: e, u, t: 1.2, blink: 0, ...o }); s += cell((i % 6) * 300, 200 + Math.floor(i / 6) * 300, 300, 300, "#d8c8a4", neckOf(150, 150, 230) + h.back + h.front, `${e}${u === 1 ? "" : " u" + u}`); });
  const y1 = 200 + Math.ceil(names.length / 6) * 300; s += refs(y1); return [s, W, y1 + (extra ?? 420)]; };
export const SHEETS = {
  async boyheads(f) { start("eve"); const N = ["calm", "laugh", "proud", "busy", "gape", "puzzled", "horror", "run", "scared", ["seeShout", 0], "seeShout", ["holdIn", 1, { yaw: -8 }], "sob", "hugHappy", ["beg", 1, { talk: 0.6 }], "given", ["calm", 1, { pitch: 26, yaw: 8 }], ["laugh", 1, { pitch: -14, roll: 12, yaw: 70 }]];
    await shoot(...heads(B.boyHead, N, (y) => { const a = B.boyHead({ x: 200, y: 205, k: 300, yaw: -22, expr: "run", t: 1, blink: 0 }), h = B.boy("hold", { x: 210, y: 190, k: 260, yaw: 4, t: 1, u: 1 }); return cell(0, y, 420, 420, "#d8c8a4", neckOf(200, 205, 300) + a.front, "") + img("cast-sheet-google-v1.jpg", 420, y, 420, 420, "960 70 130 130") + cell(840, y, 480, 420, "#d8c8a4", h.svg, "") + img("cast-sheet-google-v1.jpg", 1320, y, 480, 420, "1050 590 160 140"); }), f, 0.66); },
};
const [, , which, dest] = process.argv; if (which && process.argv[1].endsWith("ho-people-proof.mjs")) { for (const w of which.split(",")) await SHEETS[w](dest ?? `${OUT}/${w}-${process.env.V ?? 1}.jpg`); await BR?.close(); }
