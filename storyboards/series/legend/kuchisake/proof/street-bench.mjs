// K5 street bench. node storyboards/series/legend/kuchisake/proof/street-bench.mjs [shots e.g. 1,3,7]  (set only, no people)
// Renders each A-* shot (1-16) at its shot threat, prints mean luminance + near-black % per frame vs the section 2 targets, writes design/anchors-street.json,
// the contact sheet (<= 1200 px) to the network mount and the same + a 4-up readable set to the scratch folder.
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import * as LK from "../../../../../tools/svg2d/lib/legend-kuchi-look.mjs";
import * as KW from "../../../../../tools/svg2d/lib/legend-kuchi-world.mjs";
import * as KS from "../../../../../tools/svg2d/lib/legend-kuchi-street.mjs";
import * as KP from "../../../../../tools/svg2d/lib/legend-kuchi-props.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const dir = new URL("./", import.meta.url).pathname, OUT = process.env.BENCH_OUT || "/tmp/claude-0/-home-user/272ad62d-9d5b-5116-b6b0-acf1b1de9152/scratchpad/bench/";
mkdirSync(OUT, { recursive: true });
const TARGET = { dusk: [30, 38], last: [26, 32] };   // DUSK shots 1-7, LAST 8-16
const shots = process.argv[2] ? process.argv[2].split(",").map(Number) : Array.from({ length: 16 }, (_, i) => i + 1);
const viewOf = (k) => (k === 14 ? { ...KW.VIEWS["A-TALL"], C: [...KW.VIEWS["A-TALL"].C], F: 1300, name: "A-TALL" } : KW.view(KW.VIEW_OF[k]));
const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
const anchors = {}, cells = [];
for (const k of shots) {
  const th = LK.SHOT_TH[k], view = viewOf(k), nm = KW.VIEW_OF[k] + (k === 14 ? " F1300" : "");
  LK.resetIds(); KP.resetIds(); LK.mood(th);
  const t0 = Date.now(), S = KS.street({}, 1.3, { view, shot: k, threat: th });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LK.defs()}${S.back}${S.mid}${S.front}${S.light}${LK.grade()}${LK.vignette()}${LK.grain(3)}</svg>`;
  await pg.setContent(`<body style="margin:0;background:#000">${svg}</body>`);
  const png = await pg.screenshot({ type: "png" }), b64 = png.toString("base64");
  const st = await pg.evaluate(async (b) => { const im = new Image(); im.src = "data:image/png;base64," + b; await im.decode(); const c = document.createElement("canvas"); c.width = 270; c.height = 480; const g = c.getContext("2d"); g.drawImage(im, 0, 0, 270, 480); const d = g.getImageData(0, 0, 270, 480).data; let s = 0, nb = 0; const N = d.length / 4; for (let i = 0; i < d.length; i += 4) { const y = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; s += y; if (y < 24) nb++; } return { mean: +(s / N / 2.55).toFixed(1), nearBlack: +(nb / N * 100).toFixed(1) }; }, b64);
  const tg = k <= 7 ? TARGET.dusk : TARGET.last, ok = st.mean >= tg[0] && st.mean <= tg[1] && st.nearBlack <= 30;
  console.log(`shot ${String(k).padStart(2)} ${nm.padEnd(14)} th ${th} mean ${st.mean}% (target ${tg[0]}-${tg[1]}) nearBlack ${st.nearBlack}% ${ok ? "OK" : "OUT"}  svg ${(svg.length / 1024).toFixed(0)} KB ${Date.now() - t0} ms${S.missing.length ? " missing " + S.missing.join(",") : ""}`);
  anchors["shot" + k + " " + nm] = { threat: th, mean: st.mean, nearBlack: st.nearBlack, at: S.at };
  cells.push({ k, nm, th, b64, st });
}
writeFileSync(dir + "../design/anchors-street.json", JSON.stringify(anchors, null, 1));
// contact sheet: 8 columns x 2 rows at 150 x 267 (1200 x 534), labels
const sheet = async (list, cols, cw, ch, file) => {
  const rows = Math.ceil(list.length / cols), html = `<body style="margin:0;background:#111;width:${cols * cw}px">` + list.map((c) => `<div style="float:left;position:relative;width:${cw}px;height:${ch}px"><img src="data:image/png;base64,${c.b64}" width="${cw}" height="${ch}"><span style="position:absolute;left:3px;top:2px;font:${cw > 200 ? 13 : 10}px monospace;color:#fff;text-shadow:0 0 3px #000">${c.k} ${c.nm} ${c.th} ${c.st.mean}%</span></div>`).join("") + "</body>";
  const p2 = await browser.newPage({ viewport: { width: cols * cw, height: rows * ch } }); await p2.setContent(html); const buf = await p2.screenshot({ type: file.endsWith(".jpg") ? "jpeg" : "png", quality: 88 }); await p2.close(); writeFileSync(file, buf); console.log("wrote", file);
};
await sheet(cells, 8, 150, 267, OUT + "street-bench.jpg");
for (let p = 0; p * 4 < cells.length; p++) await sheet(cells.slice(p * 4, p * 4 + 4), 4, 300, 533, OUT + `street-bench-${p + 1}.jpg`);
await browser.close();
