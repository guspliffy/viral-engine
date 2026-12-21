// Proof sheet for sets/croft-door-view.mjs: 6 frames over 4 s with a pan + push (parallax), Mama at the threshold, Resi + a kneeling horse-sized figure at the gate,
// a tiny horse in the loch shallows. node tools/svg2d/lib/folklore/cast/sets/proof/croft-door-view-proof.mjs [--out <dir>]
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync, copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { drawMama } from "../../mama.mjs";
import { drawResi } from "../../resi.mjs";
import { croftDoorViewSet, camXform, figureFilter, A, defs } from "../croft-door-view.mjs";
const require = createRequire("/home/user/viral-engine/x.js"); const { chromium } = require("playwright");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg("out", "/mnt/project-files/base-folklore/sets/kelpie-proof"), TMP = "/tmp/kelpie-work/proof-croft-door-view", W = 1080, H = 1920;
mkdirSync(TMP, { recursive: true });
const f1 = (v) => Math.round(v * 10) / 10, ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
// the horse is the caller's: here a plain dark kneeling silhouette, h = standing height px, facing right unless flip
const horse = (x, y, h, flip = 1, kneel = true) => { const q = (a, b) => `${f1(a * h)},${f1(b * h)}`; return `<g transform="translate(${x} ${y}) scale(${flip} 1)" fill="#5a3a26" stroke="#24150c" stroke-width="${f1(Math.max(0.6, h * 0.012))}" stroke-linejoin="round">
  ${kneel ? `<ellipse cx="${f1(-0.3 * h)}" cy="${f1(-0.05 * h)}" rx="${f1(0.27 * h)}" ry="${f1(0.06 * h)}"/><ellipse cx="${f1(0.5 * h)}" cy="${f1(-0.05 * h)}" rx="${f1(0.24 * h)}" ry="${f1(0.05 * h)}"/>
  <ellipse cx="0" cy="${f1(-0.36 * h)}" rx="${f1(0.5 * h)}" ry="${f1(0.22 * h)}"/>`
  : `<ellipse cx="0" cy="${f1(-0.62 * h)}" rx="${f1(0.46 * h)}" ry="${f1(0.2 * h)}"/>${[-0.36, -0.24, 0.26, 0.38].map((lx) => `<path d="M${q(lx - 0.05, -0.6)} L${q(lx - 0.03, 0)} L${q(lx + 0.03, 0)} L${q(lx + 0.05, -0.6)}Z"/>`).join("")}`}
  <path d="M${q(0.34, kneel ? -0.45 : -0.7)} L${q(0.6, kneel ? -0.96 : -1.1)} L${q(0.74, kneel ? -0.94 : -1.08)} L${q(0.52, kneel ? -0.3 : -0.55)}Z"/>
  <path d="M${q(0.58, kneel ? -0.97 : -1.11)} L${q(0.95, kneel ? -0.8 : -0.96)} L${q(0.93, kneel ? -0.7 : -0.86)} L${q(0.7, kneel ? -0.82 : -0.98)}Z"/>
  <path d="M${q(-0.46, kneel ? -0.42 : -0.68)} Q${q(-0.62, kneel ? -0.3 : -0.45)} ${q(-0.56, kneel ? -0.08 : -0.2)} Q${q(-0.5, kneel ? -0.3 : -0.45)} ${q(-0.42, kneel ? -0.36 : -0.6)}Z"/></g>`; };
const frames = [];
for (let i = 0; i < 6; i++) {
  const t = i * 0.8, u = ease(t / 4), cam = { z: 1 + 0.1 * u, x: 50 * u * 0 + 40 * u, y: 0 };
  const S = croftDoorViewSet({ t, cam });
  const tr = A.threshold, ga = A.gate, lf = A.lochFar;
  const mama = `<g style="filter:${figureFilter(tr.x - 150, tr.y, t)}">${S.shadow(tr.x - 150, tr.y - 2, 105, 22)}${drawMama({ view: "front", x: tr.x - 150, y: tr.y, H: 108, pose: { ground: true, blink: i === 3 ? 1 : 0 }, id: "m" })}</g>`;
  const resi = `<g style="filter:${figureFilter(ga.x + 125, ga.y, t)}">${S.shadow(ga.x + 125, ga.y - 1, 34, 7)}${drawResi({ view: "tq", x: ga.x + 125, y: ga.y, H: A.ground.scaleAt(ga.y) * 0.86, pose: { ground: true }, id: "r" })}</g>`;
  const hs = `<g style="filter:${figureFilter(ga.x + 10, ga.y + 8, t)}">${S.shadow(ga.x + 30, ga.y + 6, 110, 12)}${horse(ga.x + 30, ga.y + 8, 235, 1, true)}</g>`;
  const far = `<g transform="${S.xf.far}">${horse(lf.x, lf.surfaceY, 24, -1, false)}</g>`;
  frames.push(S.layers.far + far + S.layers.near + `<g transform="${S.xf.gate}">${resi}${hs}</g>` + S.mid + `<g transform="${S.xf.threshold}">${mama}</g>` + S.front + S.light);
}
const layers = Object.values(JSON.parse(readFileSync(new URL("../../../../../../../assets/folklore-sets/croft-door-view/layers.json", import.meta.url))).layers);
const base = new URL("../../../../../../../assets/folklore-sets/croft-door-view/", import.meta.url).pathname;
writeFileSync(TMP + "/p.html", `<!doctype html><body style="margin:0;background:#000"><svg id="s" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g id="root"></g></svg>
<script>const pre = ${JSON.stringify(layers.map((l) => l.file))}.map((n) => { const i = new Image(); i.src = "file://${base}" + n; return i.decode(); }); window.ready = Promise.all(pre);
window.setFrame = async (svg) => { await window.ready; document.getElementById("root").innerHTML = svg; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); };</script></body>`);
const browser = await chromium.launch({ args: ["--allow-file-access-from-files", "--force-color-profile=srgb"] });
const page = await browser.newPage({ viewport: { width: W, height: H } }); await page.goto("file://" + TMP + "/p.html");
for (let i = 0; i < 6; i++) { await page.evaluate((v) => window.setFrame(v), frames[i]); writeFileSync(`${TMP}/f-${i}.png`, await page.screenshot({ type: "png" })); }
await browser.close();
execFileSync("python3", ["-I", "-c", `
from PIL import Image
ims=[Image.open('${TMP}/f-%d.png'%i).convert('RGB').resize((360,640),Image.LANCZOS) for i in range(6)]
S=Image.new('RGB',(360*3,640*2));
for i,im in enumerate(ims): S.paste(im,((i%3)*360,(i//3)*640))
S.save('${TMP}/sheet.png')
Image.open('${TMP}/f-5.png').convert('RGB').save('${TMP}/last.png')`]);
mkdirSync(OUT, { recursive: true }); copyFileSync(TMP + "/sheet.png", OUT + "/croft-door-view-sheet.png"); console.log("sheet", OUT + "/croft-door-view-sheet.png", "frames", TMP);
