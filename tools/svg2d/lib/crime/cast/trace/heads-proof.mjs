// Proof sheet of the traced crime heads: for each actor the sheet crop (above) and drawHead (below) at the same size, for the
// 4 turnaround views and the 4 expressions, then blink and the three mouth states.
//   node tools/svg2d/lib/crime/cast/trace/heads-proof.mjs [out.jpg] [talker|teller]
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { drawHead, headMeta } from "../heads.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const OUT = process.argv[2] || "/mnt/project-files/videos/old-cartoon/crime-base/heads-traced.jpg", ONLY = process.argv[3];
const SH = "/mnt/project-files/base-folklore/sheets", INK = "#4a2c20", PAPER = "#fdf0e2";
const W = 2400; let g = "", Y = 0;
const label = (t, x, y, sz = 24) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const S = 0.72;   // x4 crop px -> screen px for the proofs (crops are 400-800 px wide)
for (const who of ONLY ? [ONLY] : ["talker", "teller"]) {
  const cfg = JSON.parse(readFileSync(new URL(`./${who}-seeds.json`, import.meta.url)));
  const TRD = new URL(`./${who}/`, import.meta.url);
  const hdr = (t) => { g += label(t, 30, Y + 36, 30); Y += 56; };
  // a row of {view (trace name), call (drawHead opts)}
  const row = (title, items, s = S) => {
    hdr(title);
    const hs = items.map((it) => { const [x0, y0, x1, y1] = cfg.views[it.v].box; return (y1 - y0) * 4 * s; }), hMax = Math.max(...hs);
    let X = 20; const top = Y;
    for (const [i, it] of items.entries()) {
      const V = cfg.views[it.v], [x0, y0, x1, y1] = V.box, w = (x1 - x0) * 4 * s, h = (y1 - y0) * 4 * s;
      const T = JSON.parse(JSON.stringify({ origin: null }));
      const tr = JSON.parse(require("node:zlib").gunzipSync(readFileSync(new URL(`${it.v}.json.gz`, TRD))).toString());
      const ox = it.call.mirror ? X + w - tr.origin[0] * s : X + tr.origin[0] * s, oy = top + hMax + 14 + tr.origin[1] * s;
      g += `<clipPath id="c${who}${Y}${i}"><rect x="${X}" y="${top}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#c${who}${Y}${i})"><image href="file://${SH}/crime-${who}-sheet-x4.png" x="${X - x0 * 4 * s}" y="${top - y0 * 4 * s}" width="${6144 * s}" height="${4096 * s}"/></g>`;
      g += `<clipPath id="d${who}${Y}${i}"><rect x="${X}" y="${top + hMax + 14}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#d${who}${Y}${i})">${drawHead(who, { x: ox, y: oy, k: tr.Hpx * s, bust: true, id: `p${who}${Y}${i}`, ...it.call })}</g>`;
      g += `<rect x="${X}" y="${top}" width="${w}" height="${h}" fill="none" stroke="#d8b894"/><rect x="${X}" y="${top + hMax + 14}" width="${w}" height="${h}" fill="none" stroke="#d8b894"/>`;
      g += label(it.t ?? it.v, X + 6, top + hMax + 14 + h - 8, 18);
      X += w + 14;
    }
    Y = top + 2 * hMax + 40;
  };
  row(`${who}: turnaround heads (sheet above, traced below)`, [
    { v: "front", call: { view: "front" } }, { v: "tq", call: { view: "tq" }, t: "three-quarter (turnaround)" }, { v: "profile", call: { view: "profile" } }, { v: "back", call: { view: "back" } }], 1.0);
  row(`${who}: expressions (three-quarter close-ups)`, ["neutral", "amused", "concerned", "speaking"].map((e) => ({ v: e, call: { view: "threeQuarter", expr: e } })), 0.55);
  // blink + mouth states on the neutral close-up and the front head (drawHead only; the sheet has none of these)
  row(`${who}: blink, mouth 0.35 / 0.7 / 1 (neutral close-up) and front blink + mouth`, [
    { v: "neutral", call: { view: "threeQuarter", blink: 1 }, t: "blink" }, { v: "neutral", call: { view: "threeQuarter", mouth: 0.35 }, t: "mouth .35" },
    { v: "neutral", call: { view: "threeQuarter", mouth: 0.7 }, t: "mouth .7" }, { v: "neutral", call: { view: "threeQuarter", mouth: 1 }, t: "mouth 1" }], 0.5);
  row(`${who}: front blink / mouth, profile mouth, mirrored three-quarter`, [
    { v: "front", call: { view: "front", blink: 1 }, t: "front blink" }, { v: "front", call: { view: "front", mouth: 0.8 }, t: "front mouth" },
    { v: "profile", call: { view: "profile", mouth: 0.8, blink: 1 }, t: "profile mouth+blink" }, { v: "neutral", call: { view: "threeQuarter", mirror: true, expr: "amused" }, t: "mirror" }], 0.5);
}
Y = Math.ceil(Y); const html = `<html><body style="margin:0;background:${PAPER}"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Y}"><rect width="${W}" height="${Y}" fill="${PAPER}"/>${g}</svg></body></html>`;
const d = mkdtempSync(join(tmpdir(), "heads-")), f = join(d, "p.html"); writeFileSync(f, html);
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: W, height: Y } });
await p.goto("file://" + f); await p.waitForTimeout(800); await p.screenshot({ path: OUT, type: "jpeg", quality: 90 }); await b.close();
console.log(OUT, W, Y);
