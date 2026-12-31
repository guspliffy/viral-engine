// The Adze: OUTSIDE sets sheet (T5). node storyboards/series/legend/adze/sets-out-sheets.mjs [outDir/]    (default out/legend-adze/sheets/)
// sets-out.png  row 1: the keyhole CLOSE (44 px/u) with keyGlow 0 / .5 / 1 (slide 0 / .5 / 1: the firefly's ribbon going in); row 2: door MEDIUM (keyGlow .5, slide .5), the yard fromDoor, the yard + a blocked-in mother box
//               (360x640 cells, grade + vignette + grain ON). Prints a measuring line per cell: mean luminance % and near-black % (A8: mean >= 22 %, near-black <= 30 %).
// Deterministic: hash seeds + fixed t. One browser, stills only.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as AS from "../../../../tools/svg2d/lib/legend-adze-sets.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-adze-look.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const OUT = process.argv[2] || "out/legend-adze/sheets/", WORK = `${OUT}work/`; mkdirSync(WORK, { recursive: true });
const page = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LK.defs()}${body}</svg>`;
const fin = () => LK.grade() + LK.vignette() + LK.grain(5);
const CELLS = [];
for (const [g, s] of [[0, 0], [0.5, 0.5], [1, 1]]) CELLS.push({ name: `keyhole close keyGlow ${g}`, f: () => { AS.resetIds(); const r = AS.doorOutside({}, 0.3, { view: "close", keyGlow: g, slide: s }); return page(r.back + r.front + r.light + fin()); } });
CELLS.push({ name: "door medium keyGlow .5", f: () => { AS.resetIds(); const r = AS.doorOutside({}, 0.3, { view: "medium", keyGlow: 0.5, slide: 0.5 }); return page(r.back + r.front + r.light + fin()); } });
CELLS.push({ name: "door medium OPEN (shot 34)", f: () => { AS.resetIds(); const r = AS.doorOutside({}, 0.3, { view: "medium", keyGlow: 0, threat: 0.3, open: 1 }); return page(r.back + r.front + r.light + fin()); } });
CELLS.push({ name: "yard fromDoor", f: () => { AS.resetIds(); const r = AS.yard({}, 0.3, { view: "fromDoor", light: "DAWN" }); return page(r.back + r.mid + r.front + r.light + fin()); } });
CELLS.push({ name: "yard + mother box", f: () => { AS.resetIds(); const r = AS.yard({}, 0.3, { view: "fromDoor", light: "DAWN" }), m = r.at.mother; const box = `<rect x="${m.x - 160}" y="${m.y - 1460}" width="320" height="1460" rx="60" fill="#000" opacity=".35"/>`; return page(r.back + r.mid + box + r.front + r.light + fin()); } });
const browser = await chromium.launch();
const meta = [];
for (let i = 0; i < CELLS.length; i++) {
  let svg; try { svg = CELLS[i].f(); } catch (e) { console.log(`cell ${CELLS[i].name} BLOCKED: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); svg = page(""); }
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } }); await pg.setContent(`<body style="margin:0;background:#15101f">${svg}</body>`);
  writeFileSync(`${WORK}o${i}.png`, await pg.screenshot({ clip: { x: 0, y: 0, width: 1080, height: 1920 } })); await pg.close(); meta.push({ name: CELLS[i].name, file: `${WORK}o${i}.png` });
}
await browser.close();
writeFileSync(`${WORK}meta-out.json`, JSON.stringify(meta));
const py = `
import json
from PIL import Image, ImageDraw
O = "${OUT}"; meta = json.load(open("${WORK}meta-out.json")); cols = 4; rows = 2; G = 8
sh = Image.new("RGB", (G + cols * (360 + G), G + rows * (640 + G + 16)), (236, 228, 242)); d = ImageDraw.Draw(sh)
for idx, m in enumerate(meta):
    im = Image.open(m["file"]).convert("RGB"); h = im.convert("L").histogram(); n = sum(h)
    mean = sum(k * v for k, v in enumerate(h)) / n / 2.55; nb = sum(h[:40]) / n * 100
    print("%-26s mean %5.1f %%  near-black %5.1f %%" % (m["name"], mean, nb))
    c, r = idx % cols, idx // cols; x, y = G + c * (360 + G), G + r * (640 + G + 16)
    sh.paste(im.resize((360, 640), Image.LANCZOS), (x, y)); d.text((x, y + 642), "%s  L %.0f%% nb %.0f%%" % (m["name"], mean, nb), fill=(40, 30, 60))
sh.save(O + "sets-out.png")
`;
writeFileSync(`${WORK}compose-out.py`, py);
console.log(execFileSync("python3", ["-I", `${WORK}compose-out.py`], { encoding: "utf8" }));
