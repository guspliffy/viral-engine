// Loch-shore proof: Resi on the beach + three look-variant kids wading at knee, waist and chest + one at chin, camera push + pan over 4 s.
//   node tools/svg2d/lib/folklore/cast/sets/proof/loch-proof.mjs [--clip] [--tag v1]       writes /mnt/project-files/base-folklore/sets/kelpie-proof/loch-shore-sheet.png (night 1 top row, night 0 bottom row), loch-wade-strip.png
//   --clip also renders lochShore-test.mp4 (4 s, 720x1280 draft, night eases 0.3 -> 1)
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { drawResi } from "../../resi.mjs";
import { lochShoreSet, camXform, figureFilter, A } from "../loch-shore.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] ?? true : d; };
const CLIP = process.argv.includes("--clip"), TAG = arg("tag", "v1");
const OUTD = "/mnt/project-files/base-folklore/sets/kelpie-proof", TMP = "/tmp/loch-proof-" + TAG;
const W = 1080, H = 1920, FPS = 30, DUR = 4;
const f1 = (v) => Math.round(v * 10) / 10, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * clamp(u));
const ASSET = fileURLToPath(new URL("../../../../../../../assets/folklore-sets/loch-shore/", import.meta.url));
const LJ = JSON.parse(readFileSync(ASSET + "layers.json"));

// the cast: Resi on the beach, kids = Resi's drawing in three colourways (look variants), each placed so the feet are at surfaceY + depth
const KID = [
  { name: "knee", x: 760, surf: 1226, depth: "knee", filt: "hue-rotate(14deg) brightness(1.08)", view: "front" },
  { name: "waist", x: 450, surf: 1120, depth: "waist", filt: "hue-rotate(-16deg) saturate(1.1)", view: "front" },
  { name: "chest", x: 860, surf: 1050, depth: "chest", filt: "hue-rotate(28deg) saturate(0.85) brightness(0.92)", view: "front" },
  { name: "chin", x: 600, surf: 960, depth: "chin", filt: "sepia(0.3) hue-rotate(-8deg)", view: "front" },
];
function frame(t, night, camT) {
  const u = ease(camT / DUR), cam = { z: 1 + 0.08 * u, x: 36 * u, y: 0 };
  const S = lochShoreSet({ t, cam, night });
  const rY = 1600, rH = 0.86 * A.ground.scaleAt(rY), rX = 250;
  const resi = drawResi({ view: "tq", x: rX, y: rY, H: rH, flip: -1, pose: { ground: true, blink: 0 }, id: "resi" });
  let act = `<g style="filter:${figureFilter(rX, rY, t, night)}">${S.shadow(rX, rY, rH)}${resi}</g>`;
  act += S.haze({ x: 600, y: 975, w: 420, h: 44, t, kind: "glint" }) + S.haze({ x: 560, y: 1060, w: 700, h: 200, t, kind: "mist" });   // haze demo: a glint streak behind the chin child, a mist band behind the far waders
  for (const k of KID) {
    const H_ = 0.86 * A.water.scaleAt(k.surf), height = 4.8 * H_, dp = S.wadeDepth(k.depth, height), feet = S.wadeFeet(k.surf, k.depth, height);
    const fig = drawResi({ view: k.view, x: k.x, y: feet, H: H_, pose: { ground: true, blink: 0 }, id: "k" + k.name });
    act += `<g style="filter:${figureFilter(k.x, k.surf, t, night)}"><g style="filter:${k.filt}">${S.wade({ svg: fig, x: k.x, surfaceY: k.surf, depth: dp, height, t })}</g></g>`;
  }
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
// sheet: 6 frames over 4 s, night 1 (row 1) and night 0 (row 2)
const times = [0, 0.8, 1.6, 2.4, 3.2, 4.0];
for (const [row, night] of [[0, 1], [1, 0]]) for (let i = 0; i < 6; i++) writeFileSync(`${TMP}/s-${row}-${i}.png`, await shot(frame(times[i], night, times[i])));
// a still at night 0.5 for the strip + wading close-ups from the first night-1 and a later frame
writeFileSync(`${TMP}/s-2-0.png`, await shot(frame(1.0, 0.5, 1.0)));
if (CLIP) {
  const out = `${OUTD}/lochShore-test.mp4`;
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "png", "-i", "-", "-vf", "scale=720:1280:flags=lanczos", "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${TMP}/clip.mp4`], { stdio: ["pipe", "inherit", "inherit"] });
  const t0 = Date.now();
  for (let i = 0; i < FPS * DUR; i++) { const t = i / FPS, png = await shot(frame(t, 0.3 + 0.7 * ease(t / DUR), t)); if (!ff.stdin.write(png)) await new Promise((r) => ff.stdin.once("drain", r)); if (i % 30 === 0) console.log("frame", i, ((Date.now() - t0) / (i + 1) / 1000).toFixed(2), "s/frame"); }
  ff.stdin.end(); await new Promise((r) => ff.on("close", r));
  execFileSync("cp", [`${TMP}/clip.mp4`, out]); console.log("clip", out);
}
await browser.close();
execFileSync("python3", ["-I", fileURLToPath(new URL("./loch-sheet.py", import.meta.url)), TMP, `${OUTD}/loch-shore-sheet.png`, `${OUTD}/loch-wade-strip.png`]);
console.log("done", TMP);
