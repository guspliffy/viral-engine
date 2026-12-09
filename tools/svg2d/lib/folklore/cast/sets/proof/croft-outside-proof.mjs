// Proof sheet for sets/croft-outside.mjs: 6 frames over 4 s with a pan + push (parallax), Mama in the lit doorway (door opens), Resi + a kneeling horse-sized figure in front of the gate. node tools/svg2d/lib/folklore/cast/sets/proof/croft-outside-proof.mjs [--out <dir>]
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync, copyFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { drawMama } from "../../mama.mjs";
import { drawResi } from "../../resi.mjs";
import { croftOutsideSet, camXform, figureFilter, A, defs, gradeNight } from "../croft-outside.mjs";
const require = createRequire("/home/user/viral-engine/x.js"); const { chromium } = require("playwright");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg("out", "/mnt/project-files/base-folklore/sets/kelpie-proof"), TMP = "/tmp/kelpie-work/proof-croft-outside", W = 1080, H = 1920;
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
  const t = i * 0.8, u = ease(t / 4), cam = { z: 1 + 0.1 * u, x: 40 * u, y: 0 }, door = ease((t - 0.4) / 2.4);
  const S = croftOutsideSet({ t, cam, door });
  const dw = A.doorway, gf = A.gateFront, Hm = dw.scale, Hr = A.ground.scaleAt(gf.y + 90) * 0.86;
  const mama = `<g style="filter:${figureFilter(dw.x, dw.y, t, door)}">${S.shadow(dw.x, dw.y - 1, 40, 8)}${drawMama({ view: "front", x: dw.x, y: dw.y, H: Hm, pose: { ground: true, blink: i === 3 ? 1 : 0 }, id: "m" })}</g>`;
  const resi = `<g style="filter:${figureFilter(gf.x - 190, gf.y + 90, t, door)}">${S.shadow(gf.x - 190, gf.y + 89, Hr * 0.9, Hr * 0.2)}${drawResi({ view: "tq", x: gf.x - 190, y: gf.y + 90, H: Hr, pose: { ground: true }, id: "r" })}</g>`;
  const hs = `<g style="filter:${figureFilter(gf.x + 40, gf.y + 10, t, door)}">${S.shadow(gf.x + 40, gf.y + 8, 130, 16)}${horse(gf.x + 40, gf.y + 10, 250, 1, true)}</g>`;
  frames.push(gradeNight(S.back + `<g transform="${S.xf.house}">${mama}</g>` + S.mid + `<g transform="${S.xf.ground}">${resi}${hs}</g>` + S.front + S.light));
}
const layers = Object.values(JSON.parse(readFileSync(new URL("../../../../../../../assets/folklore-sets/croft-outside/layers.json", import.meta.url))).layers);
const base = new URL("../../../../../../../assets/folklore-sets/croft-outside/", import.meta.url).pathname;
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
mkdirSync(OUT, { recursive: true }); copyFileSync(TMP + "/sheet.png", OUT + "/croft-outside-sheet.png"); console.log("sheet", OUT + "/croft-outside-sheet.png", "frames", TMP);
