// Proof sheet for sets/hill-path.mjs: 6 frames over 4 s with a pan + push (parallax), Resi running up the path toward the camera, Mama near the lamp, a dark horse-shaped figure climbing behind it on a S.haze mist band.
//   node tools/svg2d/lib/folklore/cast/sets/proof/hill-path-proof.mjs [--out <dir>] [--clip]     writes hill-path-sheet.png; --clip also renders hillPath-test.mp4 (4 s, 720x1280 draft) into <dir>
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync, copyFileSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { drawMama } from "../../mama.mjs";
import { drawResi } from "../../resi.mjs";
import { hillPathSet, camXform, figureFilter, A, defs, gradeNight } from "../hill-path.mjs";
const require = createRequire("/home/user/viral-engine/x.js"); const { chromium } = require("playwright");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg("out", "/mnt/project-files/base-folklore/sets/kelpie-proof"), TMP = "/tmp/kelpie-work/proof-hill-path", W = 1080, H = 1920;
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
const frameAt = (t) => {
  const u = ease(t / 4), cam = { z: 1 + 0.1 * u, x: 40 * u, y: 0 };
  const S = hillPathSet({ t, cam });
  const fig = (view, uu, k, id, fl = 1, dx = 0) => { const p = { ...A.path.at(uu) }; p.x += dx; p.y += dx ? 40 : 0; p.scale = A.ground.scaleAt(p.y); const H = p.scale * k; const ox = view === "mama" ? 0 : 0; return `<g style="filter:${figureFilter(p.x, p.y, t)}">${S.shadow(p.x, p.y - 1, H * 0.9, H * 0.2)}${(view === "mama" ? drawMama : drawResi)({ view: "tq", x: p.x, y: p.y, H, flip: fl, pose: { ground: true }, id })}</g>`; };
  // Resi runs UP the path toward the camera (u 0.75 -> 0.12 over the sheet), Mama waits near the lamp, a dark shape climbs behind Resi
  const ur = 0.75 - 0.63 * u, uh = 0.9 - 0.35 * u, ph = A.path.at(uh);
  return gradeNight(S.back + S.mid + `<g transform="${S.xf.ground}">${fig("mama", 0.12, 1.0, "m", -1, -300)}${S.haze({ x: 540, y: ph.y - ph.scale * 2.3, w: 1080, h: 260, t, kind: "mist" })}${S.shadow(ph.x, ph.y, ph.scale * 3, ph.scale * 0.5)}${horse(ph.x, ph.y, ph.scale * 4.6, 1, false)}${fig("resi", ur, 0.86, "r", -1)}</g>` + S.front + S.light);
};
const frames = Array.from({ length: 6 }, (_, i) => frameAt(i * 0.8));
const layers = Object.values(JSON.parse(readFileSync(new URL("../../../../../../../assets/folklore-sets/hill-path/layers.json", import.meta.url))).layers);
const base = new URL("../../../../../../../assets/folklore-sets/hill-path/", import.meta.url).pathname;
writeFileSync(TMP + "/p.html", `<!doctype html><body style="margin:0;background:#000"><svg id="s" xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g id="root"></g></svg>
<script>const pre = ${JSON.stringify(layers.map((l) => l.file))}.map((n) => { const i = new Image(); i.src = "file://${base}" + n; return i.decode(); }); window.ready = Promise.all(pre);
window.setFrame = async (svg) => { await window.ready; document.getElementById("root").innerHTML = svg; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); };</script></body>`);
const browser = await chromium.launch({ args: ["--allow-file-access-from-files", "--force-color-profile=srgb"] });
const page = await browser.newPage({ viewport: { width: W, height: H } }); await page.goto("file://" + TMP + "/p.html");
for (let i = 0; i < 6; i++) { await page.evaluate((v) => window.setFrame(v), frames[i]); writeFileSync(`${TMP}/f-${i}.png`, await page.screenshot({ type: "png" })); }
if (process.argv.includes("--clip")) {
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", "30", "-c:v", "png", "-i", "-", "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", TMP + "/clip.mp4"], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < 120; i++) { await page.evaluate((v) => window.setFrame(v), frameAt(i / 30)); const png = await page.screenshot({ type: "png" }); if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r)); }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r)); mkdirSync(OUT, { recursive: true }); copyFileSync(TMP + "/clip.mp4", OUT + "/hillPath-test.mp4"); console.log("clip", OUT + "/hillPath-test.mp4");
}
await browser.close();
execFileSync("python3", ["-I", "-c", `
from PIL import Image
ims=[Image.open('${TMP}/f-%d.png'%i).convert('RGB').resize((360,640),Image.LANCZOS) for i in range(6)]
S=Image.new('RGB',(360*3,640*2));
for i,im in enumerate(ims): S.paste(im,((i%3)*360,(i//3)*640))
S.save('${TMP}/sheet.png')
Image.open('${TMP}/f-5.png').convert('RGB').save('${TMP}/last.png')`]);
mkdirSync(OUT, { recursive: true }); copyFileSync(TMP + "/sheet.png", OUT + "/hill-path-sheet.png"); console.log("sheet", OUT + "/hill-path-sheet.png", "frames", TMP);
