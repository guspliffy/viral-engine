// Jorogumo W1 proof sheets + the printed motion check for legend-joro-falls.mjs (builder W1, 11 Dec 2026).
//   node tools/svg2d/lib/legend-joro-falls-proof.mjs views [--out <dir>]    -> falls-views.jpg (one tile per view dusk; F-RISE / F-BANK / F-WIDE also dawn) + the VIEW_TABLE
//   node tools/svg2d/lib/legend-joro-falls-proof.mjs motion [--out <dir>]   -> falls-motion.jpg (F-FRAME0 + F-GAP at t 0 .25 .5 1 2; rings; stumpGone 0 -> 1 in 6 frames) + falls-motion-small.jpg
//   node tools/svg2d/lib/legend-joro-falls-proof.mjs check                  -> mean pixel difference over the projected pool outline between t 0 and t 0.1 for every view (>= 50 % of F-FRAME0), prints PASS / WEAK
//   node tools/svg2d/lib/legend-joro-falls-proof.mjs one <view> <t> <out.png> [dawn] [stumpGone]   one half-size still
// out default /mnt/project-files/videos/folklore-legend/jorogumo/sheets. Each tile is its own page (clip ids collide in one page).
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import * as FL from "./legend-joro-falls.mjs";
import * as LJ from "./legend-joro-look.mjs";
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg("--out", "/mnt/project-files/videos/folklore-legend/jorogumo/sheets"), cmd = process.argv[2];
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const browser = await chromium.launch();
const svgDoc = (body, w, h, vb = "0 0 1080 1920") => `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${body}</svg></body>`;
async function tile(page, body, w, h, vb) { await page.setContent(svgDoc(body, w, h, vb)); return (await page.screenshot({ type: "png" })).toString("base64"); }
async function sheet(name, cells, cols, tw, th, lab = 18) {
  const rows = Math.ceil(cells.length / cols), page = await browser.newPage({ viewport: { width: tw, height: th } }), imgs = [];
  for (const c of cells) imgs.push({ ...c, b64: await tile(page, c.body, tw, th, c.vb) });
  await page.close();
  const p2 = await browser.newPage({ viewport: { width: cols * tw, height: rows * (th + lab) } });
  await p2.setContent(`<body style="margin:0;background:#111;font:12px sans-serif;color:#eee">` + imgs.map((c, i) => `<div style="position:absolute;left:${(i % cols) * tw}px;top:${Math.floor(i / cols) * (th + lab)}px"><img src="data:image/png;base64,${c.b64}" width="${tw}" height="${th}" style="display:block"><div style="height:${lab}px;line-height:${lab}px;padding-left:3px">${c.label}</div></div>`).join("") + `</body>`);
  mkdirSync(OUT, { recursive: true });
  const f = `${OUT}/${name}`; await p2.screenshot({ path: f, type: "jpeg", quality: 82 }); await p2.close(); console.log("wrote", f);
}
const body = (v, t, o = {}) => FL.draw(v, t, o);
if (cmd === "views") {
  const cells = FL.VIEW_NAMES.map((v) => ({ label: `${v} dusk (shot ${FL.VIEWS[v].shot})`, body: body(v, 0.4, v === "F-RISE" || v === "F-BANK" ? { dawn: 0 } : {}) }));
  for (const v of ["F-RISE", "F-BANK", "F-WIDE"]) cells.push({ label: `${v} dawn`, body: body(v, 0.4, { dawn: 1, threat: 0.3 }) });
  await sheet(arg("--name", "falls-views.jpg"), cells, 5, 236, 420); console.log(FL.VIEW_TABLE());
} else if (cmd === "motion") {
  // sheet 1: the water of F-FRAME0 (crop of the falls + pool) and F-GAP at t 0 .25 .5 1 2 (every layer moves); sheet 2: rings + waterLine + swell on F-RISE, then stumpGone 0 -> 1 in 6 frames
  const cells = [], ts = [0, 0.25, 0.5, 1, 2];
  for (const t of ts) cells.push({ label: `F-FRAME0 t ${t}`, body: body("F-FRAME0", t), vb: "0 250 1080 1080" });
  for (const t of ts) cells.push({ label: `F-GAP t ${t}`, body: body("F-GAP", t), vb: "0 300 1080 1080" });
  await sheet(arg("--name", "falls-motion.jpg"), cells, 5, 236, 236);
  const c2 = [];
  for (const t of [0.2, 0.9, 1.6, 2.2]) { LJ.resetIds(); const S = FL.pool("F-RISE", t, {}), wl = FL.waterLine("F-RISE", 470, 880, t), at = FL.anchor("F-RISE", "riseAt");
    c2.push({ label: `F-RISE swell + rings + waterLine t ${t}`, vb: "0 800 1080 1080", body: LJ.defs() + S.back + S.veil + S.mid + FL.swell(at.x, at.y, Math.min(1, t / 1.2), t) + wl.wrap(t > 1.2 ? `<rect x="${at.x - 90}" y="${at.y - 520}" width="180" height="520" fill="#d9a52c" opacity="0.9"/>` : "") + FL.rings([{ x: 320, y: 1500, t0: 0.2, k: 70 }, { x: 800, y: 1350, t0: 0.5, k: 50 }, { x: at.x + 160, y: at.y + 30, t0: 1.4, k: 40 }], t) + S.front + LJ.grade() }); }
  for (const u of [0, 0.15, 0.22, 0.3, 0.5, 0.75, 1]) c2.push({ label: `F-STUMP stumpGone ${u}`, vb: "0 500 1080 1080", body: body("F-STUMP", 1 + u * 2.4, { stumpGone: u, threat: 0.9 }) });
  await sheet(arg("--name2", "falls-motion-rip.jpg"), c2, 4, 300, 300);
} else if (cmd === "check") {
  // mean pixel difference between t 0 and t 0.1 over the REAL water pixels (the pool outline projected by FL.poolMask) of every view; the shot 1 score is the reference
  const page = await browser.newPage({ viewport: { width: 270, height: 480 } });
  const grab = async (b) => { await page.setContent(svgDoc(b, 270, 480)); const png = await page.screenshot({ type: "png" }); return page.evaluate(async (b64) => { const im = new Image(); im.src = "data:image/png;base64," + b64; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d"); x.drawImage(im, 0, 0); return Array.from(x.getImageData(0, 0, c.width, c.height).data); }, png.toString("base64")); };
  let bad = 0, ref = 0; const res = [];
  for (const v of FL.VIEW_NAMES) {
    const m = await grab(`<rect width="1080" height="1920" fill="#000"/><path d="${FL.poolMask(v)}" fill="#fff"/>`), a = await grab(body(v, 0)), b = await grab(body(v, 0.1)); let sum = 0, cnt = 0;
    for (let i = 0; i < a.length; i += 4) if (m[i] > 128) { cnt++; sum += (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])) / 3; }
    const mean = cnt ? sum / cnt : 0; if (v === "F-FRAME0") ref = mean; res.push([v, cnt, mean]);
  }
  for (const [v, cnt, mean] of res) { const ok = cnt < 1500 || (mean > 0 && mean >= ref * 0.5); if (!ok) bad++; console.log(`${v.padEnd(9)} pool px ${String(cnt).padStart(6)}  mean diff t0 -> t0.1 = ${mean.toFixed(3)}  (F-FRAME0 ${ref.toFixed(3)})  ${ok ? "ok" : "WEAK"}`); }
  console.log(bad ? `motion check: ${bad} WEAK (< 50 % of F-FRAME0)` : "motion check: PASS (every view moves at least 50 % of F-FRAME0)");
} else if (cmd === "one") {
  const [, , , v, t, out, dawn, sg] = process.argv, o = {}; if (dawn && dawn !== "-") o.dawn = +dawn; if (sg) o.stumpGone = +sg;
  const page = await browser.newPage({ viewport: { width: 540, height: 960 } }); await page.setContent(svgDoc(body(v, +t, o), 540, 960)); await page.screenshot({ path: out }); console.log("wrote", out);
} else console.log("usage: views | motion | check | one <view> <t> <out.png> [dawn] [stumpGone]");
await browser.close();
