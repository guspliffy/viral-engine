// K7 home bench: node storyboards/series/legend/kuchisake/proof/home-bench.mjs            -> sheet (every H-* view, warm -.5 and blue .9, + paperShadow test + gap + bar poses) + luminance + design/anchors-home.json
//                node .../home-bench.mjs --still H-DOOR 0.9 [shadow] [out.png]                 -> one full-size still (scratch)
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url)), LIB = resolve(HERE, "../../../../../tools/svg2d/lib");
const LK = await import(`${LIB}/legend-kuchi-look.mjs`), KW = await import(`${LIB}/legend-kuchi-world.mjs`), KP = await import(`${LIB}/legend-kuchi-props.mjs`), KH = await import(`${LIB}/legend-kuchi-home.mjs`);
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }

// a rough tall silhouette (cm, relative to her feet, h up): a long coat, shoulders, a head with hair; 199 tall, leaning in (Fable's doorShadow gives the real points)
const WOMAN = [[-26, 0], [-34, 60], [-30, 120], [-34, 150], [-22, 162], [-18, 172], [-22, 186], [-12, 197], [6, 199], [18, 192], [20, 176], [16, 168], [30, 158], [38, 120], [34, 60], [28, 0]];
function frame(view, th, o = {}) {
  LK.resetIds(); LK.mood(th);
  const S = KH.home(null, 0, { view, threat: th, pendant: th < 0 ? 1 : 0, glow: th > 0.5 ? 1 : 0, bar: o.bar ?? 1, ...(o.over || {}) });
  let s = S.back;
  if (o.shadow) s += KH.paperShadow(WOMAN, { S, d: 8, x: 7600 }); else s += S.paper;
  // a stand-in for the girl (a plain 125 cm bar of colour, so the sheet shows where she is): a grey post at her feet
  if (o.girl) { const g = S.at.girl, h = S.k(7600, 4520, 0) / 25.5 * 125; s += `<rect x="${g.x - 22 * g.kcm}" y="${g.y - h}" width="${44 * g.kcm}" height="${h}" fill="${LK.M.red}" opacity=".5"/>`; }
  if (o.gap) s += KH.gapSliver({ S, candy: 1 });
  s += S.mid + S.front + S.light + LK.grade() + LK.vignette() + LK.grain(3);
  return { svg: s, S };
}
const wrap = (s, w = 1080, h = 1920, vb = "0 0 1080 1920") => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${LK.defs()}${s}</svg>`;
const b = await chromium.launch(), dir = mkdtempSync(`${tmpdir()}/kh-`);
let PN = 0;
async function shot(html, w, h, path) { const pg = await b.newPage({ viewport: { width: w, height: h } }), f = `${dir}/p${(PN++)}.html`; writeFileSync(f, `<body style="margin:0;background:#000">${html}</body>`); await pg.goto("file://" + f, { waitUntil: "load" }); const buf = await pg.screenshot({ path }); await pg.close(); return buf; }
async function lum(buf, cells) { const pg = await b.newPage(); const r = await pg.evaluate(async ([data, cells]) => { const im = new Image(); im.src = "data:image/png;base64," + data; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const g = c.getContext("2d"); g.drawImage(im, 0, 0);
  return cells.map(([x, y, w, h]) => { const d = g.getImageData(x, y, w, h).data; let s = 0, mx = 0; for (let i = 0; i < d.length; i += 4) { const Y = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; s += Y; } return +(s / (d.length / 4) / 2.55).toFixed(1); }); }, [buf.toString("base64"), cells]); await pg.close(); return r; }

const args = process.argv.slice(2);
if (args[0] === "--still") {
  const [, view, th, ...rest] = args, out = rest.find((x) => x.endsWith(".png")) || `${dir}/still.png`, { svg } = frame(view, +th, { shadow: rest.includes("shadow"), gap: view === "H-GAP", girl: rest.includes("girl"), bar: rest.includes("bar0") ? 0 : 1 });
  const buf = await shot(wrap(svg), 1080, 1920, out); console.log(out, "lum", (await lum(buf, [[0, 0, 1080, 1920]]))[0]); await b.close(); process.exit(0);
}
const VIEWS = ["H-OUT", "H-DOOR", "H-WIDE", "H-PHONE", "H-GIRL", "H-GRAN", "H-GAP", "H-SHADOW"].filter((v) => v !== "H-OUT");
const cells = [];   // { label, view, th, opts }
for (const v of VIEWS) cells.push({ v, th: -0.5, o: { gap: v === "H-GAP", girl: v === "H-DOOR" } });
for (const v of VIEWS) cells.push({ v, th: 0.9, o: { gap: v === "H-GAP", girl: v === "H-DOOR" } });
cells.push({ v: "H-SHADOW", th: 0.9, o: { shadow: true, over: { view: KW.view("H-SHADOW", { F: 2300 }) } }, F: 1 });
cells.push({ v: "H-DOOR", th: 0.9, o: { shadow: true } });
cells.push({ v: "H-DOOR", th: -0.5, o: { bar: 0 } });
cells.push({ v: "H-WIDE", th: 0.9, o: { bar: 0.5 } });
const CW = 180, CH = 320, COLS = 6, rows = Math.ceil(cells.length / COLS), SW = CW * COLS, SH = CH * rows;
let g = ""; const pos = [], A = {};
cells.forEach((c, i) => {
  const view = c.F ? KW.view("H-SHADOW", { F: 2300 }) : c.v, { svg, S } = frame(view, c.th, { ...c.o, over: undefined });
  const x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH; pos.push([x, y, CW, CH]);
  g += `<svg x="${x}" y="${y}" width="${CW}" height="${CH}" viewBox="0 0 1080 1920" overflow="hidden">${svg}</svg>`;
  const key = `${c.v}${c.F ? "-F2300" : ""}@${c.th}${c.o.shadow ? "+shadow" : ""}${c.o.bar === 0 ? "+bar0" : c.o.bar === 0.5 ? "+bar.5" : ""}`;
  c.key = key; if (c.th < 0 && !c.o.shadow && c.o.bar == null) A[c.v] = KH.anchorsOf(view, {});
});
const sheetPath = resolve(HERE, "home-bench.png");
const buf = await shot(`<svg xmlns="http://www.w3.org/2000/svg" width="${SW}" height="${SH}">${LK.defs()}${g}</svg>`, SW, SH, sheetPath);
const L = await lum(buf, pos);
cells.forEach((c, i) => console.log(String(i).padStart(2), c.key.padEnd(30), "lum", L[i]));
writeFileSync(resolve(HERE, "../design/anchors-home.json"), JSON.stringify({ note: "px of the home anchors per view (warm state; kcm px per cm, khh = 25.5 kcm); luminance % per sheet cell; plan numbers in KH.PLACE", views: A, luminance: Object.fromEntries(cells.map((c, i) => [c.key, L[i]])), place: KH.PLACE }, null, 1));
console.log("sheet", sheetPath, SW, "x", SH);
await b.close();
