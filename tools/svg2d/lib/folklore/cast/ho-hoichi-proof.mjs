// Hoichi proof sheets (A2): node tools/svg2d/lib/folklore/cast/ho-hoichi-proof.mjs <sheet> [out.jpg]      sheets: heads glass poses lute motion      (HO_OUT = folder, default /tmp/ho-A2)
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync, copyFileSync } from "node:fs";
import * as HO from "../../legend-ho-look.mjs";
import { resetIds } from "../base/figure.mjs";
import { hoichiHead, EXPR_NAMES } from "./ho-hoichi-head.mjs";
const OUT = process.env.HO_OUT ?? "/tmp/ho-A2"; mkdirSync(OUT, { recursive: true });
const REF = new URL("../../../../../storyboards/series/legend/hoichi/design/ref/", import.meta.url).pathname, img = (f, x, y, w, h, crop = "") => `<svg x="${x}" y="${y}" width="${w}" height="${h}" ${crop ? `viewBox="${crop}"` : ""} preserveAspectRatio="xMidYMid slice"><image href="data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}" ${crop ? "" : `width="${w}" height="${h}"`}/></svg>`;
export async function shoot(svg, W, H, file, scale = 1) { const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } }); writeFileSync(`${OUT}/${file}.html`, `<body style="margin:0;background:#888"><svg xmlns="http://www.w3.org/2000/svg" width="${W * scale}" height="${H * scale}" viewBox="0 0 ${W} ${H}">${svg}</svg>`); await p.goto(`file://${OUT}/${file}.html`); await p.screenshot({ path: `${OUT}/${file}.jpg`, type: "jpeg", quality: 88 }); await b.close(); console.log(`${OUT}/${file}.jpg`, (svg.length / 1024).toFixed(0) + " KB"); }
const label = (x, y, s, c = "#222") => `<text x="${x}" y="${y}" font-size="20" font-family="sans-serif" fill="${c}">${s}</text>`, start = (m) => { HO.resetIds(); resetIds(); HO.mood(m); };
const KB = (s) => (s.length / 1024).toFixed(0);
export const SHEETS = {
  async heads() {
    start("eve"); let s = `<rect width="2000" height="2400" fill="#d8c8a4"/>`; const H = (o, lab) => { const h = hoichiHead({ t: 1.2, neck: true, blink: 0, ...o }); s += h.back + h.front + label(o.x - 90, o.y + o.k * 0.8, lab ?? ""); return h; };
    [[-90, "-90"], [-40, "-40"], [0, "0"], [35, "35"], [62, "62"], [90, "90"], [150, "150"], [180, "180"]].forEach(([y, l], i) => H({ x: 130 + i * 248, y: 170, k: 240, yaw: y }, l));
    [[30, 22, 0], [30, -20, 0], [0, 15, -14], [-60, 10, 10]].forEach(([y, p, r], i) => H({ x: 130 + i * 248, y: 480, k: 240, yaw: y, pitch: p, roll: r, expr: "smile" }, `yaw ${y} pitch ${p} roll ${r}`));
    [[0], [-38], [60], [170]].forEach(([y], i) => H({ x: 1122 + i * 248, y: 480, k: 240, yaw: y, bandage: 1, expr: "wait" }, "bandage"));
    const L = EXPR_NAMES.filter((e) => !["fade", "wrong", "smile", "closed"].includes(e)); const X = [...L.map((e) => [e, { expr: e, tear: { touched: 0.8, shutTight: 0.7, joy: 0 }[e] ?? 0, oneTear: e === "shutTight", sweat: e === "held" ? 0.6 : 0, talk: e === "proud" ? 0 : 0 }]), ...[0, 0.3, 0.62, 1].map((u) => ["fade " + u, { expr: "fade", eu: u }]), ...[0, 0.5, 1].map((u) => ["wrong " + u, { expr: "wrong", eu: u, bandage: 1 }]), ["calm + talk", { talk: 0.8 }], ["wet run", { wet: 1, expr: "proud", talk: 0.4 }]];
    X.forEach(([l, o], i) => H({ x: 130 + (i % 8) * 248, y: 800 + Math.floor(i / 8) * 310, k: 240, yaw: [0, 18, -18, 30][i % 4], ...o }, l));
    s += img("crop-cast-faces.jpg", 0, 1640, 1180, 388); for (const [i, e] of [["laugh", 0], ["shutTight", 1], ["wait", 2]].map((v, i) => [i, v[0]])) H({ x: 1310 + i * 250, y: 1810, k: 215, yaw: [-22, 0, -30][i], expr: e, bandage: i === 2 ? 1 : 0 }, e);
    await shoot(s, 2000, 2060, "heads", 0.6);
  },
};
const [, , which, dest] = process.argv; if (which && process.argv[1].endsWith("ho-hoichi-proof.mjs")) { await SHEETS[which](); if (dest) copyFileSync(`${OUT}/${which}.jpg`, dest); }
void KB; void hoichiHead;
