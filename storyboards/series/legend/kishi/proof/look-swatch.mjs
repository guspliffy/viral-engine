// Kishi look swatch (builder A). node storyboards/series/legend/kishi/proof/look-swatch.mjs [out.png]
// 4 rows = LK.M at threat -1 / 0 / 0.5 / 1; columns = the section 2 palette keys (one flat chip each) + the emissive keys at the end.
// Row label = threat. 1200 px wide. Deterministic (no random, no clock).
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import * as LK from "../../../../../tools/svg2d/lib/legend-kishi-look.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const OUT = process.argv[2] || new URL("./look-swatch.png", import.meta.url).pathname;
const KEYS = ["sky0", "sky1", "sky2", "skyHaze", "moon", "moonHalo", "hill", "hillFar", "farTree", "baobab", "leaf", "millet", "milletHead", "yard", "yardShadow", "path", "yardLit", "mud", "mudLit",
  "thatch", "thatchU", "fence", "fenceLit", "door", "wood", "iwall", "iwallLit", "iwallS", "roofIn", "rafter", "floorIn", "kaolin", "ochre", "pot", "gourd", "basket", "stone", "smoke",
  "fire", "fireHot", "fireCore", "ember", "spark", "firePool", "moonPool", "crack", "crackWarm"];
const TH = [-1, 0, 0.5, 1], CW = 1200 / KEYS.length * 1, LW = 0, CH = 120, GAP = 14;
const W = 1200, H = TH.length * (CH + GAP) + 40;
let body = `<rect width="${W}" height="${H}" fill="#15101f"/>`;
TH.forEach((th, r) => {
  LK.mood(th); const y = 20 + r * (CH + GAP);
  KEYS.forEach((k, i) => { const x = i * CW; body += `<rect x="${x.toFixed(1)}" y="${y}" width="${(CW - 1).toFixed(1)}" height="${CH}" fill="${LK.M[k]}"/>`; });
  // sanity chips: the T (tone) and L (line) key of mud under the row
  body += `<text x="4" y="${y + 14}" font-size="13" font-family="monospace" fill="#fff" stroke="#000" stroke-width="0.4">threat ${th}</text>`;
  [["mudT", 0], ["mudL", 1]].forEach(([k, j]) => { body += `<rect x="${4 + j * 30}" y="${y + CH - 24}" width="28" height="20" fill="${LK.M[k]}" stroke="#fff" stroke-width="0.6"/>`; });
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
const browser = await chromium.launch();
const pg = await browser.newPage({ viewport: { width: W, height: H } });
await pg.setContent(`<body style="margin:0;background:#15101f">${svg}</body>`);
writeFileSync(OUT, await pg.screenshot({ type: "png" }));
await browser.close();
console.log("wrote", OUT, `${W}x${H}`);
