// K6 bench: node storyboards/series/legend/kuchisake/proof/box-bench.mjs [view,view,...] [--out DIR]
// Renders the box / lane / home-outside views at their shot threat (set only, no people), logs mean luminance + near-black %, writes design/anchors-box.json and the sheet box-bench.jpg (<= 1200 px).
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import * as LK from "../../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KB from "../../../../../tools/svg2d/lib/legend-kuchi-box.mjs";
import * as KP from "../../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const dir = new URL("./", import.meta.url).pathname;
const args = process.argv.slice(2), oi = args.indexOf("--out"), OUT = oi >= 0 ? args[oi + 1] : "/mnt/project-files/videos/folklore-legend/kuchisake/sheets/";
const list = args.filter((a, i) => !a.startsWith("--") && i !== oi + 1)[0];
// view -> [shot, fn, options]
const CFG = {
  "P-OUT": [17, "box", {}], "P-CLOSE": [18, "box", {}], "P-GLASS": [20, "box", { receiver: 1 }], "P-THROW": [21, "box", { door: 1 }],
  "C-KNEEL": [22, "box", { door: 0.25 }], "R-LANE": [23, "lane", {}], "C-HANDS": [24, "box", {}], "H-OUT": [25, "lane", {}], "H-OUT:.5": [25, "lane", { homeDoor: 0.5 }, "H-OUT"], "H-OUT:1": [25, "lane", { homeDoor: 1 }, "H-OUT"],
};
const names = list ? list.split(",") : Object.keys(CFG);
const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const stats = [], anchors = {}, cells = [];
for (const nm of names) {
  const [shot, fn, o, vw] = CFG[nm], th = LK.SHOT_TH[shot], t = KW.SHOT_T[shot] + 0.9;
  LK.resetIds(); KP.resetIds(); LK.mood(th);
  const S = KB[fn]({}, t, { view: vw || nm, noStreet: !!process.env.NOSTREET, ...o });
  anchors[nm] = { shot, threat: th, at: Object.fromEntries(Object.entries(S.at).map(([k, v]) => [k, { x: Math.round(v.x), y: Math.round(v.y), k: +v.k.toFixed(1) }])) };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LK.defs()}${S.back}${S.mid}${S.glass}${S.front}${S.light}${LK.grade()}${LK.vignette()}${LK.grain(3)}</svg>`;
  await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`);
  const png = await pg.screenshot({ type: "png" }), b64 = png.toString("base64");
  const st = await pg.evaluate(async (b) => { const im = new Image(); im.src = "data:image/png;base64," + b; await im.decode(); const c = document.createElement("canvas"); c.width = 270; c.height = 480; const g = c.getContext("2d"); g.drawImage(im, 0, 0, 270, 480); const d = g.getImageData(0, 0, 270, 480).data; let s = 0, nb = 0; for (let i = 0; i < d.length; i += 4) { const L = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; s += L; if (L < 0.12 * 255) nb++; } return { mean: +(s / (d.length / 4) / 2.55).toFixed(1), nearBlack: +(nb / (d.length / 4) * 100).toFixed(1) }; }, b64);
  const line = `${nm.padEnd(8)} shot ${shot} th ${th} mean ${st.mean}% nearBlack ${st.nearBlack}% svg ${(svg.length / 1024).toFixed(0)} KB${S.missing.length ? " missing " + S.missing.join(",") : ""}`; console.log(line); stats.push(line);
  cells.push({ nm, shot, th, b64, mean: st.mean });
  if (process.env.KEEP) { mkdirSync(process.env.KEEP, { recursive: true }); writeFileSync(`${process.env.KEEP}/${nm}.png`, png); }
}
writeFileSync(dir + "../design/anchors-box.json", JSON.stringify({ views: anchors, luminance: stats, target: "BOX 26-32 (17-24), LANE 22-26 (23), HOME 32-38" }, null, 1));
const cw = 216, ch = 384, cols = 5, rows = Math.ceil(cells.length / cols);
const html = `<body style="margin:0;background:#111;width:${cols * cw}px">` + cells.map((c) => `<div style="float:left;position:relative;width:${cw}px;height:${ch}px"><img src="data:image/png;base64,${c.b64}" width="${cw}" height="${ch}"><span style="position:absolute;left:4px;top:4px;font:12px monospace;color:#fff;background:#000a;padding:1px 3px">${c.nm} s${c.shot} th${c.th} ${c.mean}%</span></div>`).join("") + "</body>";
const pg2 = await browser.newPage({ viewport: { width: cols * cw, height: rows * ch } }); await pg2.setContent(html);
mkdirSync(OUT, { recursive: true });
writeFileSync(OUT + "box-bench.jpg", await pg2.screenshot({ type: "jpeg", quality: 85 }));
await browser.close();
console.log("sheet:", OUT + "box-bench.jpg");
