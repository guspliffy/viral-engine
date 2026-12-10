// Underwater proof: Mama and Resi sinking (S.sink) at three depths, camera push + pan over 4 s.
//   node tools/svg2d/lib/folklore/cast/sets/proof/underwater-proof.mjs [--clip]     writes /mnt/project-files/base-folklore/sets/kelpie-proof/underwater-sheet.png (6 frames over 4 s); --clip also underwater-test.mp4 (4 s, 720x1280 draft)
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { drawResi } from "../../resi.mjs";
import { drawMama } from "../../mama.mjs";
import { underwaterSet, camXform, A } from "../underwater.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] ?? true : d; };
const TAG = arg("tag", "v1");
const OUTD = "/mnt/project-files/base-folklore/sets/kelpie-proof", TMP = "/tmp/uw-proof-" + TAG;
const W = 1080, H = 1920, FPS = 30, DUR = 4;
const f1 = (v) => Math.round(v * 10) / 10, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
const ASSET = fileURLToPath(new URL("../../../../../../../assets/folklore-sets/underwater/", import.meta.url));
const LJ = JSON.parse(readFileSync(ASSET + "layers.json"));

const ASSET_ = ASSET;
function frame(t) {
  const u = ease(t / DUR), cam = { z: 1 + 0.08 * u, x: 36 * u, y: 0 };
  const S = underwaterSet({ t, cam });
  // Mama drifts down mid-frame (profile, head up), Resi sinks further back and smaller (tq), a third figure low and near (Resi front, big)
  const mH = A.scaleAt(900) * 0.95, rH = 0.86 * A.scaleAt(1150), kH = 0.86 * A.scaleAt(1450);
  const mama = drawMama({ view: "tq", x: 300, y: 1150 + 8 * Math.sin(t), H: mH, flip: -1, pose: { ground: true }, id: "mama" });
  const resi = drawResi({ view: "tq", x: 700, y: 1350, H: rH, flip: 1, pose: { ground: true }, id: "resi" });
  const kid = drawResi({ view: "front", x: 520, y: 1700, H: kH, pose: { ground: true }, id: "kid" });
  const act = S.sink({ svg: mama, x: 300, y: 900, t }) + S.sink({ svg: resi, x: 700, y: 1100, t }) + S.sink({ svg: kid, x: 520, y: 1400, t });
  return S.back + S.mid + `<g transform="${camXform(cam, 1)}">${act}</g>` + S.front + S.light;
}
const PRE = [...Object.values(LJ.layers).map((l) => l.file)];
const HTML = `<!doctype html><body style="margin:0;background:#000"><svg id="s" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><g id="root"></g></svg>
<script>const pre = ${JSON.stringify(PRE)}.map((n) => { const i = new Image(); i.src = "file://${ASSET}" + n; return i.decode(); }); window.ready = Promise.all(pre);
window.setFrame = async (svg) => { await window.ready; document.getElementById("root").innerHTML = svg; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); };</script></body>`;
mkdirSync(TMP, { recursive: true }); mkdirSync(OUTD, { recursive: true });
writeFileSync(TMP + "/p.html", HTML);
const browser = await chromium.launch({ args: ["--allow-file-access-from-files", "--force-color-profile=srgb"] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await page.goto("file://" + TMP + "/p.html");
const shot = async (svg) => { await page.evaluate((v) => window.setFrame(v), svg); return page.screenshot({ type: "png" }); };
const times = [0, 0.8, 1.6, 2.4, 3.2, 4.0];
if (process.argv.includes("--clip")) {
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-", "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${TMP}/clip.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < FPS * DUR; i++) { const png = await shot(frame(i / FPS)); if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r)); }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r)); execFileSync("cp", [`${TMP}/clip.mp4`, `${OUTD}/underwater-test.mp4`]); console.log("clip", `${OUTD}/underwater-test.mp4`);
}
for (let i = 0; i < 6; i++) writeFileSync(`${TMP}/s-${i}.png`, await shot(frame(times[i])));
await browser.close();
execFileSync("python3", ["-I", "-c", `from PIL import Image
S = Image.new('RGB', (6 * 360, 640))
for i in range(6): S.paste(Image.open('${TMP}/s-%d.png' % i).convert('RGB').resize((360, 640), Image.LANCZOS), (i * 360, 0))
S.save('${OUTD}/underwater-sheet.png')`]);
console.log("done", TMP);
