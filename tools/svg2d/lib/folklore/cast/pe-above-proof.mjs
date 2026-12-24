// Proof of shot 13 (F3).   node tools/svg2d/lib/folklore/cast/pe-above-proof.mjs <one u | sheet | strip | girl | air>        gates: node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/pe-above-proof.mjs
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as PE from "../../legend-pe-look.mjs";
import { above } from "../../legend-pe-above.mjs";
import { girl, FLAT } from "./pe-girl.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), ROOT = "/home/user/viral-engine", KEY = ROOT + "/storyboards/series/legend/pesta/design/ref/key-i4-v1.jpg", OUT = "/mnt/project-files/videos/folklore-legend/pesta/sheets", DUR = 3.6;
export const fps = 30, duration = DUR, W = 1080, H = 1920;
const frame = (u, t = u * DUR, o = {}) => { PE.resetIds(); PE.mood("hearth"); return above({ t, u, ...o }); }, graded = (s) => s + PE.grade() + PE.vignette() + PE.grain(3);
export const svgAt = (t) => { const a = frame(PE.clamp(t / DUR), t); return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${PE.defs()}${graded(a.svg)}</svg>`; };
export const TIMELINE = [{ id: "13", at: 0, end: DUR }], draw = svgAt;
export default svgAt;
async function shoot(list, file, cols, h) {   // every cell its own document (ids), one screenshot
  const w = Math.round(h * 0.5625), dir = mkdtempSync(`${tmpdir()}/ab-`), cells = list.map((c, i) => { if (c.key) return `<img src="file://${KEY}" width="${w}" height="${h}">`; writeFileSync(`${dir}/${i}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="${c.vb ?? "0 0 1080 1920"}">${PE.defs()}${c.svg}</svg>`); return `<img src="${i}.svg" width="${w}" height="${h}">`; }).join("");
  writeFileSync(dir + "/p.html", `<body style="margin:0;background:#111;width:${w * cols}px;font-size:0;line-height:0">${cells}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: w * cols, height: h * Math.ceil(list.length / cols) } }); await p.goto("file://" + dir + "/p.html"); await p.waitForTimeout(400); await p.screenshot({ path: dir + "/p.png" }); await b.close(); execFileSync("convert", [dir + "/p.png", "-quality", "88", file]); console.log(file, list.map((c) => (c.svg ? Math.round(c.svg.length / 1024) + "k" : "")).join(" "));
}
const [cmd, a1, a2] = process.argv[1]?.endsWith("pe-above-proof.mjs") ? process.argv.slice(2) : [];
if (cmd === "one") await shoot(a1.split(",").map((u) => ({ svg: graded(frame(+u).svg), vb: a2 })), "/tmp/above-one.jpg", a1.split(",").length, 1200);
if (cmd === "girl") await shoot((a1 ?? "0,0.4,0.75,1").split(",").map((s) => { PE.resetIds(); PE.mood("hearth"); return { svg: `<rect width="1080" height="1920" fill="${PE.M.earth}"/>` + girl("flatAbove", { strand: +s, t: 1, rim: { side: -1, col: PE.M.rimW, a: 0.7 } }).all, vb: "320 860 460 818" }; }), "/tmp/above-girl.jpg", 4, 900);
if (cmd === "sheet") await shoot([{ key: 1 }, ...[0.2, 0.5, 0.8].map((u) => ({ svg: graded(frame(u).svg) }))], OUT + "/above.jpg", 4, 900);
if (cmd === "strip") await shoot(Array.from({ length: 12 }, (_, i) => ({ svg: graded(frame(i / 11).svg) })), OUT + "/above-strip.jpg", 6, 640);
if (cmd === "air") {   // px between the two middle teeth (with ink) and the girl without her loose strand
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } }), px = async (s) => { await p.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920">${s}</svg>`); const g = mkdtempSync(`${tmpdir()}/air-`) + "/a.png"; await p.screenshot({ path: g, omitBackground: true }); return execFileSync("convert", [g, "-depth", "8", "RGBA:-"], { maxBuffer: 1e8 }); }; let worst = 1e9;
  for (let i = 0; i <= 10; i++) { const u = 0.55 + i * 0.045, z = frame(u), A = await px(z.layers.teeth), G = await px(girlOnly(u)); let m = 1e9; for (let y = 900; y < 1700; y++) { const r = [], q = []; for (let x = 200; x < 900; x++) { const o = (y * 1080 + x) * 4 + 3; if (A[o] > 128) r.push(x); if (G[o] > 200) q.push(x); } if (r.length && q.length) for (const x of [q[0], q[q.length - 1]]) for (const s of r) m = Math.min(m, Math.abs(s - x)); } worst = Math.min(worst, m); if (m < 1e9) console.log("u", u.toFixed(2), "air", m); }
  await b.close(); console.log("least air", worst, "px");
}
function girlOnly(u) { PE.resetIds(); PE.mood("hearth"); return girl("flatAbove", { t: u * DUR, strand: 1, noStrand: true, rim: { side: -1, col: PE.M.rimW, a: 0.7 } }).all; }
void FLAT;
