// Proof sheets of designer T (father, tower, well). node fy-father-proof.mjs <what> <version> [...]  -> out/fy-T/<what>-<version>.jpg
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import * as FY from "../../legend-fy-look.mjs";
import * as FP from "../../legend-fy-plan.mjs";
import * as TW from "./fy-tower.mjs";
const ROOT = "/home/user/viral-engine/", OUT = ROOT + "out/fy-T/", REF = ROOT + "storyboards/series/legend/ladle/design/ref/", { M, E } = FY;
const kb = (s) => (s.length / 1024).toFixed(0) + " KB", img = (f) => `data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}`;
const lab = (x, y, s, z = 26) => `<text x="${x}" y="${y}" font-family="Arial" font-size="${z}" fill="#fff" stroke="#000" stroke-width="4" paint-order="stroke">${s}</text>`;
async function shot(name, W, H, body, long = 1200) {
  mkdirSync(OUT, { recursive: true }); const z = Math.min(1, long / Math.max(W, H)), w = Math.round(W * z), h = Math.round(H * z), svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" style="width:${w}px;height:${h}px;display:block">${body}</svg>`; writeFileSync(OUT + name + ".svg", svg);
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: w, height: h } });
  await p.setContent(`<body style="margin:0;background:#000">${svg}</body>`); await p.screenshot({ path: OUT + name + ".jpg", type: "jpeg", quality: 86 }); await b.close(); console.log(name, w, h, kb(svg));
}
// a frame = (t) => svg on 1080x1920; cells side by side
const frame = (mood, fn, fin = true) => { FY.mood(...[].concat(mood)); const s = fn(); return { s, size: s.length, all: FY.defs() + s + (fin ? FY.grade() + FY.vignette() : "") }; };
const grid = (cells, cols, z = 1, W = 1080, H = 1920) => cells.map((c, i) => `<svg x="${(i % cols) * (W * z + 8)}" y="${Math.floor(i / cols) * (H * z + 8)}" width="${W * z}" height="${H * z}" viewBox="0 0 ${W} ${H}">${c}</svg>`).join("");
const bendF = (t0) => (t) => FY.clamp((t - t0) / 1.1);
const A = {
  async tower(v) { FY.resetIds(); const a = frame("under", () => TW.tower(1.2, {})), b = frame("under", () => TW.tower(3.4, { bend: bendF(1) })); console.log("tower", kb(a.s), kb(b.s));
    await shot("tower-" + v, 3 * 1088, 1920, grid([a.all, b.all], 2) + `<image href="${img("crop-tower.jpg")}" x="2176" y="0" width="1080" height="1395"/>`, +process.argv[4] || 1200); },
  async well(v) { const c = [[0.4, 0], [1.2, 0.35], [2, 0.75]].map(([t, fall]) => { FY.resetIds(); const a = frame("under", () => TW.well(t, { fall })); console.log("well", kb(a.s)); return a.all; }); await shot("well-" + v, 3 * 1088, 1920, grid(c, 3), 1700); },
  async wone(v) { FY.resetIds(); const a = frame('under', () => TW.well(0.4, { fall: +(process.argv[4] ?? 0) })); await shot('wone-' + v, 1080, 1920, a.all, 1920); },
  async one(v) { FY.resetIds(); const a = frame("under", () => TW.tower(1.2, {})); await shot("one-" + v, 1080, 1920, a.all, 1900); },
};
await A[process.argv[2]](process.argv[3] ?? "a");
