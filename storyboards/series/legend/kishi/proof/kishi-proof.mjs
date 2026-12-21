// Kishi proof (director check, 10 Dec): row 1 yaw 0/35/90/145/180 hidden; row 2 yaw 180 states 0-3; row 3 heads k 260 at yaw 180 states 1 and 3, yaw 160 state 2.
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url)), LIB = resolve(HERE, "../../../../../tools/svg2d/lib");
const KC = await import(`${LIB}/legend-kishi-creature.mjs`);
const { resetIds } = await import(`${LIB}/folklore/stock/stock.mjs`);
const { actor } = await import(`${LIB}/folklore/stock/actions.mjs`);
const ac = await import(`${LIB}/../armcheck.mjs`), lc = await import(`${LIB}/../legcheck.mjs`);
let findings = 0;
const K = KC.kishi();
function draw(at, st, tag) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HANDLOG = []; globalThis.__HEADLOG = [];
  const svg = KC.draw(K, actor(K).rest(0).pose, at, st);
  for (const x of [...__LEGLOG.flatMap((g) => lc.judge(g)), ...lc.pairJudge(__LEGLOG), ...__ARMLOG.flatMap((a) => ac.judge(a))]) { findings++; console.log(tag, x.kind, x.text); }
  return svg;
}
const W = 1200, H = 1500;
let g = `<rect width="${W}" height="${H}" fill="#2a2466"/>`;
resetIds();
[0, 35, 90, 145, 180].forEach((yaw, c) => { g += draw({ x: 120 + c * 240, y: 470, k: 62, yaw, on: "floor" }, { face: 0 }, `y${yaw}`); });
[0, 1, 2, 3].forEach((s, c) => { g += draw({ x: 150 + c * 300, y: 950, k: 62, yaw: 180, on: "floor" }, { face: s, t: 0.5, laugh: s === 3 ? 1 : 0 }, `s${s}`); });
const heads = [[180, 1, 210], [160, 2, 210], [180, 3, 175]];   // state 3 at k 175: the thrown hair (2.1 hh) fits the 400 px cell
heads.forEach(([yaw, s, hk], c) => { g += `<svg x="${c * 400}" y="1000" width="400" height="500" viewBox="${c * 400} 1000 400 500">` + draw({ x: c * 400 + 200, y: 1000 + 250 + 6.8 * hk - 0.5 * hk, k: hk, yaw, on: "floor" }, { face: s, t: 0.5, laugh: s === 3 ? 1 : 0 }, `h${s}`) + `</svg>`; });
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${g}</svg>`;
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const b = await chromium.launch(), dir = mkdtempSync(`${tmpdir()}/kc-`);
const pg = await b.newPage({ viewport: { width: W, height: H } }), f = `${dir}/k.html`;
writeFileSync(f, `<body style="margin:0">${svg}</body>`); await pg.goto("file://" + f, { waitUntil: "load" });
await pg.screenshot({ path: resolve(HERE, "kishi-proof.png") }); await b.close(); console.log("findings", findings);
