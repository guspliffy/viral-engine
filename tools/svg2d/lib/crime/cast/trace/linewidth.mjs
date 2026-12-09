// Measures the ink line thickness of every traced head file (H units) -> linewidth.json (heads.mjs thickens the head's lines to the body's contour width).
//   node tools/svg2d/lib/crime/cast/trace/linewidth.mjs
// Method: the dark (lum < 60) paths of hair / face / ear / neck / earring rasterised at 1000 px per H, the median of 2 x the distance to the edge along the skeleton.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { loadTraced } from "../../../folklore/cast/traced.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
const lum = (c) => 0.299 * parseInt(c.slice(1, 3), 16) + 0.587 * parseInt(c.slice(3, 5), 16) + 0.114 * parseInt(c.slice(5, 7), 16);
const PY = `
import sys, cv2, numpy as np
from skimage.morphology import skeletonize
from scipy.ndimage import distance_transform_edt
m = cv2.imread(sys.argv[1], cv2.IMREAD_GRAYSCALE) < 128
d = distance_transform_edt(m); sk = skeletonize(m)
v = 2 * d[sk]
print(round(float(np.median(v)) / 1000.0, 4))
`;
const out = {}, dir = mkdtempSync(join(tmpdir(), "lw-")), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1600, height: 1800 } });
for (const who of ["talker", "teller"]) {
  out[who] = {};
  for (const f of readdirSync(new URL(`./${who}/`, import.meta.url)).filter((n) => n.endsWith(".json.gz")).map((n) => n.slice(0, -8)).sort()) {
    const T = loadTraced(new URL(`./${who}/`, import.meta.url), f);
    let g = "";
    for (const nm of ["hair", "face", "ear", "neck", "earring"]) for (const pa of T.parts[nm]?.paths ?? []) {
      if (lum(pa.fill) >= 60) continue;
      g += `<path fill="#000" d="${pa.d.map((c) => (c[0] === "Z" ? "Z" : c[0] + c.slice(1).map((v, i) => Math.round(((i % 2 ? -v : v) * 1000 + (i % 2 ? 1200 : 800))) ).join(" "))).join("")}"/>`;
    }
    await p.setContent(`<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="1600" height="1800"><rect width="1600" height="1800" fill="#fff"/>${g}</svg></body></html>`);
    await p.screenshot({ path: join(dir, "t.png") });
    out[who][f] = Number(execFileSync("python3", ["-I", "-c", PY, join(dir, "t.png")], { encoding: "utf8" }).trim());
    console.log(who, f, out[who][f]);
  }
}
await b.close();
writeFileSync(new URL("./linewidth.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
