// Proof helper: render SVG strings (1080x1920 frame px) to PNG files with headless Chromium (file:// images allowed). Used by proof.mjs and quick checks.
//   const R = await openRenderer(); await R.render(svg, "/path.png"); await R.close();
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
const require = createRequire(new URL("../../../../../package.json", import.meta.url).pathname.replace(/package.json$/, "x.js"));
const { chromium } = require("playwright");
const ASSETS = fileURLToPath(new URL("../../../../../assets/crime-sets/", import.meta.url));
export async function openRenderer(tmp = "/tmp/claude-0/crime-work/proof") {
  mkdirSync(tmp, { recursive: true });
  const files = []; for (const d of readdirSync(ASSETS)) for (const f of readdirSync(ASSETS + d)) if (f.endsWith(".webp")) files.push(`file://${ASSETS}${d}/${f}`);
  writeFileSync(`${tmp}/p.html`, `<!doctype html><body style="margin:0;background:#000"><svg id="s" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1080" height="1920" viewBox="0 0 1080 1920"><g id="root"></g></svg>
<script>window.pre = ${JSON.stringify(files)}.map((u) => { const i = new Image(); i.src = u; return i.decode().catch(() => 0); }); window.ready = Promise.all(window.pre);
window.setFrame = async (svg) => { await window.ready; document.getElementById("root").innerHTML = svg; await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); };</script></body>`);
  const browser = await chromium.launch({ args: ["--allow-file-access-from-files", "--force-color-profile=srgb"] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } }); await page.goto(`file://${tmp}/p.html`);
  return { async render(svg, out) { await page.evaluate((v) => window.setFrame(v), svg); await page.screenshot({ path: out, type: "png" }); }, close: () => browser.close() };
}
