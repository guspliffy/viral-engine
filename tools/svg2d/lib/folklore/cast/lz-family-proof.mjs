// Proof sheets + gate board of Nico, Grandma and the props (task C).   node .../lz-family-proof.mjs <sheet> [outdir]     sheets: nicoheads nico gmaheads gma props motion
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as LZ from "../../legend-lz-look.mjs";
import * as N from "./lz-nico.mjs";
const REF = "/home/user/viral-engine/storyboards/series/legend/lechuza-redo/design/ref/";
const lab = (s, x, y, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
export async function sheet(name, W, Hh, body, o = {}) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/lechuza-redo/sheets";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">${LZ.defs()}<rect width="${W}" height="${Hh}" fill="${o.bg ?? "#7a4a5e"}"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/sh-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: Hh } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${o.max ?? 1200}x${o.max ?? 1200}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(name, W, Hh, Math.round(svg.length / 1024) + " KB");
}
const img = (f, x, y, w, h) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet"/>`;
const kb = (s) => Math.round(s.length / 1024) + "KB";
const SH = {
  async nicoheads() {
    LZ.resetIds(); LZ.mood("candle"); let s = ""; [-40, -15, 0, 20, 40, 62, 85, 110, 135, 160, 180].forEach((yaw, i) => { s += N.nicoHead({ x: 140 + (i % 6) * 235, y: 160 + Math.floor(i / 6) * 260, k: 180, yaw, expr: "happy" }).front + lab("yaw " + yaw, 60 + (i % 6) * 235, 285 + Math.floor(i / 6) * 260); });
    Object.keys(N.NICO_EXPR).forEach((e, i) => { s += N.nicoHead({ x: 140 + (i % 6) * 235, y: 690 + Math.floor(i / 6) * 260, k: 180, yaw: i % 2 ? 25 : 0, expr: e, pitch: i === 0 ? -26 : 0 }).front + lab(e, 60 + (i % 6) * 235, 815 + Math.floor(i / 6) * 260); });
    await sheet("nicoheads", 1420, 1080, s);
  },
  async nico() {
    LZ.resetIds(); LZ.mood("candle"); const C = [["reach", {}, {}], ["lookDown", {}, {}], ["crawlFront", { phase: .1 }, {}], ["crawlSide", { phase: .2 }, {}], ["sitLaugh", {}, {}], ["sitLaugh", { clap: 1 }, {}], ["held", { sockOn: 0 }, {}], ["held", { sockOn: .45 }, { expr: "cry" }], ["arm", {}, {}], ["hairBig", {}, {}], ["pullUp", { u: 0 }, {}], ["pullUp", { u: .5 }, {}]];
    let s = img("crop-I1-people.jpg", 0, 0, 480, 400) + img("crop-I3-nico.jpg", 480, 0, 480, 400) + img("crop-I6-people.jpg", 960, 0, 300, 400);
    C.forEach(([p, st, h], i) => { const x = 160 + (i % 5) * 310, y = 540 + Math.floor(i / 5) * 420, k = p === "hairBig" ? 220 : p === "pullUp" ? 95 : p === "crawlSide" ? 105 : 130, r = N.nico(p, { x: x + (p === "crawlSide" ? 100 : 0), y: y + (p === "pullUp" ? 110 : 0), k, t: .4, ...st }, h); s += r.svg + lab(`${p} ${kb(r.svg)}`, x - 130, y + 310); });
    s += N.foot({ x: 160 + 2 * 310, y: 540 + 2 * 420 + 60, h: 280, toes: 1 }).svg + N.foot({ x: 160 + 3 * 310, y: 540 + 2 * 420 + 60, h: 280, toes: 0 }).svg;
    await sheet("nico", 1560, 1700, s);
  },
};
export { SH, lab, img, kb };
if (process.argv[1]?.endsWith("lz-family-proof.mjs")) { if (!SH[process.argv[2]]) throw new Error("sheets: " + Object.keys(SH)); await SH[process.argv[2]](); }
