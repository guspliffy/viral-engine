// Proof sheets of the props and the three dogs (C2).   node storyboards/series/legend/tailypo/proof/props.mjs <props | dogs | dogs-heads | dogs-motion | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
const ROOT = "/home/user/viral-engine/", LIB = ROOT + "tools/svg2d/lib/", REF = ROOT + "storyboards/series/legend/tailypo/design/ref/";
const TP = await import(LIB + "legend-tp-look.mjs"), PL = await import(LIB + "legend-tp-plan.mjs"), PR = await import(LIB + "legend-tp-props.mjs"), DG = existsSync(LIB + "folklore/cast/tp-dogs.mjs") ? await import(LIB + "folklore/cast/tp-dogs.mjs") : null;
const { M } = TP, arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/tailypo/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const cell = (x, y, w, h, inner, name = "", vb = null, bg = "#262a4e") => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, H, body, max = 1200) {
  if (/NaN|undefined/.test(body)) console.log("!! broken number in", name, body.match(/.{80}(NaN|undefined).{40}/)?.[0]);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${TP.defs()}<rect width="${W}" height="${H}" fill="#14121e"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/tpp-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = createRequire(ROOT + "x.js")("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
// every prop once, as [name, w, h, draw(), viewBox, floor]
const SET = () => { const m = (f) => f; return [
  ["bowl 7", m(() => { const b = PR.bowl({ x: 540, y: 480, w: 330, tilt: 0.2, wet: true }); return b.svg; }), [340, 380, 400, 300]],
  ["bowl 6d", m(() => PR.bowl({ x: 520, y: 480, w: 520, tilt: 0.34, fill: 0.85, t: 0.7 }).svg), [220, 160, 600, 600]],
  ["bowl 14b", m(() => PR.bowl({ x: 540, y: 420, w: 980, tilt: 0.08 }).svg), [0, 300, 1080, 640]],
  ["bowl from above", m(() => PR.bowl({ x: 300, y: 300, w: 480, tilt: 0.95, wet: true }).svg), [20, 20, 560, 560]],
  ["spoon 8", m(() => PR.spoon({ x: 400, y: 200, l: 620, rot: -14, wet: true }).svg), [60, 60, 680, 290]],
  ["axe 5b", m(() => PR.axe({ x: 300, y: 300, l: 480, rot: -48 }).svg), [40, 40, 520, 520]],
  ["axe 6b stuck", m(() => { const a = PR.axe({ x: 300, y: 420, l: 480, rot: -122, stuck: true, hum: 0.6, t: 0.1 }); return (a.back ?? "") + a.svg + PR.splinters(0.12, { x: 300, y: 420 }); }), [40, 60, 640, 520]],
  ["collars 19a", m(() => [1, 2, 3].map((n) => PR.collar({ mode: "hang", x: 170 + 270 * (n - 1), y: 80, r: 120, n, swing: n === 3 ? 12 : 0, nail: true }).svg).join("")), [0, 0, 900, 440]],
  ["rollOut 15a", m(() => [0.3, 0.75, 1.1, 1.45].map((t, i) => { const c = PR.rollOut({ from: [200 + i * 420, 300], to: [280 + i * 420, 700], r: 170, n: 2, t }); return (c.back ?? "") + c.svg; }).join("")), [0, 60, 1720, 780]],
  ["trunk 12a", m(() => PR.trunk({ x: 420, y: 300, w: 620, h: 380 }).svg), [40, 40, 760, 520]],
  ["table 6a + stool", m(() => { const T = PR.table({ x: 420, y: 260, w: 760, d: 120, h: 360 }); return T.svg + PR.stool({ x: 960, y: 420, w: 230, h: 230 }).svg; }), [0, 60, 1140, 640]],
  ["sack + dust 6a", m(() => PR.sack({ x: 300, y: 130, w: 260, h: 360, t: 0.4, shake: 0.6, u: 1 }).svg + PR.dust(0.45, { x: 300, y: 480, w: 90, fall: 260 })), [60, 40, 480, 740]],
  ["rope out", m(() => PR.ropeAct(0.7, { from: [300, 700], to: [720, 490], ground: 940 }).svg), [160, 380, 640, 640]],
  ["rope tight", m(() => PR.ropeAct(1.45, { from: [300, 700], to: [720, 490], ground: 940 }).svg), [160, 380, 640, 640]],
  ["rope slack", m(() => PR.ropeAct(2.9, { from: [300, 700], to: [720, 490], ground: 940 }).svg), [160, 380, 640, 640]],
  ["pot 15b", m(() => PR.pot({ x: 300, y: 260, w: 420, tilt: 0.3, fill: 0.6, t: 0.4 }).svg), [20, 0, 560, 640]],
  ["feathers 22b", m(() => PR.feathers(0.5, { x: 400, y: 620 })), [0, 0, 800, 800]],
  ["scrape 21a", m(() => PR.scrape({ from: [60, 100], to: [620, 160] }).svg + PR.dust(0.4, { kind: "floor", x: 620, y: 160, w: 160, dir: 1 })), [0, 0, 800, 260]],
]; };
const SHEETS = {
  async props() {
    let s = "", y = 0; const W = 2400, rowH = 300;
    for (const [mood, bg] of [["fire", "wallD"], ["blue", "wallD"], ["gold", "wall"]]) { TP.mood(mood); let x = 0; for (const [name, f, vb] of SET()) { const w = Math.round(rowH * vb[2] / vb[3]); if (x + w > W + 60) { x = 0; y += rowH; } s += cell(x, y, w, rowH, f(), `${name} · ${mood}`, vb, M[bg]); x += w; } y += rowH + 8; }
    await sheet("props", W, y, s, 2400);
  },
};
// a few things big: node props.mjs close
SHEETS.close = async () => { TP.mood("fire"); const S = Object.fromEntries(SET().map((q) => [q[0], q])), pick = ["collars 19a", "axe 6b stuck", "feathers 22b", "spoon 8", "scrape 21a", "sack + dust 6a"]; let s = "", x = 0, y = 0; for (const n of pick) { const [a, f, vb] = S[n], h = 440, w = Math.round(h * vb[2] / vb[3]); if (x + w > 1700) { x = 0; y += h; } s += cell(x, y, w, h, f(), a, vb, M.wallD); x += w; } await sheet("props-close", 1700, y + 440, s, 1200); };
export { SHEETS, cell, sheet, lab };
for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();
