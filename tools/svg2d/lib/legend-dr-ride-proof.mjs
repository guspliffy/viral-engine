// Proof for legend-dr-ride.mjs (S1). node tools/svg2d/lib/legend-dr-ride-proof.mjs <what> [views..]   what = views | key | strip <view> | one <view> [t]
// writes jpgs into OUT (scratch) and copies the sheets to the director's sheets folder when that mount exists.
import { createRequire } from "node:module"; import fs from "node:fs"; import path from "node:path";
const { chromium } = createRequire(import.meta.url)(process.env.PW || "/opt/node-tools/node_modules/playwright");
import * as DR from "./legend-dr-look.mjs"; import * as DP from "./legend-dr-plan.mjs"; import * as RIDE from "./legend-dr-ride.mjs";
const OUT = process.env.OUT || "/tmp/claude-0/-home-user/263b45eb-2b3b-5d1c-bf17-7af86a3df789/scratchpad", SHEETS = "/mnt/project-files/videos/folklore-legend/dark-river/sheets";
const KEY = "/home/user/viral-engine/storyboards/series/legend/dark-river/design/ref/key-I1.jpg";
const TS = { SIDE: 1.3, FRONT: 1.0, SADDLE: 0.9, PAIR: 1.1, UNDER: 1.2, HERFACE: 1.0, NECK: 1.2, SMILE: 1.0, FAR: 1.4, LEAP: 1.0, GRIP: 1.0, WINDOW: 1.2 };
const ST = { SADDLE: { crack: 1, drift: 60 }, HERFACE: { white: 0.5 }, FAR: { bell: 22, birds: 0.55 }, LEAP: { gapShift: 0, takeoff: 0.4, land: 0.5 }, GRIP: { frost: 0.7 }, WINDOW: { riders: 0.5 }, UNDER: {} };
const OVAL = (a) => ["d", "g", "s"].filter((k) => a[k]).map((k) => { const b = a[k], col = { d: "#9fb", g: "#fb8", s: "#9bf" }[k]; return `<ellipse cx="${b.x}" cy="${b.y}" rx="${b.k * 0.42}" ry="${b.k * 0.52}" fill="${col}" opacity=".5" stroke="#fff" stroke-width="6"/><text x="${b.x}" y="${b.y + 20}" font-size="70" fill="#fff" text-anchor="middle" stroke="#000" stroke-width="2">${k}</text>`; }).join("");
export function frameSvg(view, t, st = {}, ovals = false) {
  DR.resetIds(); const V = DP.VIEWS[view]; DR.mood(V.mood.startsWith("lamp") ? "cold" : V.mood);
  const S = RIDE.ride(view, t, { ...(ST[view] || {}), ...st });
  return `${DR.defs()}<g>${S.back}${S.mid}${ovals ? OVAL(S.at) : ""}${S.front}${S.over}</g>${DR.grade()}${DR.vignette()}${DR.grain(7)}`;
}
const wrapSvg = (inner, w = 1080, h = 1920) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${inner}</svg>`;
async function shot(page, html, w, h, file, type = "jpeg") { await page.setViewportSize({ width: w, height: h }); await page.setContent(`<body style="margin:0;background:#000">${html}</body>`); await page.screenshot({ path: file, type, quality: 88 }); }
const [what = "views", ...rest] = process.argv.slice(2); const b = await chromium.launch(), page = await b.newPage();
const names = rest.length ? rest : Object.keys(TS);
const sizes = {}; 
if (what === "views") {
  const cw = 225, ch = 400; let g = ""; names.forEach((nm, i) => { const svg = frameSvg(nm, TS[nm], {}, true).replace(/(id="|url\(#|href="#)(dr|k)/g, `$1c${i}$2`); sizes[nm] = Math.round(svg.length / 1024); g += `<svg x="${(i % 4) * cw}" y="${Math.floor(i / 4) * ch}" width="${cw}" height="${ch}" viewBox="0 0 1080 1920">${svg}</svg>`; });
  await shot(page, wrapSvg(g, 900, Math.ceil(names.length / 4) * 400).replace("<svg ", "<svg style='display:block' "), 900, Math.ceil(names.length / 4) * 400, `${OUT}/ride-views.jpg`); console.log(JSON.stringify(sizes), "KB");
} else if (what === "one") {
  const nm = names[0], t = Number(names[1] ?? TS[nm] ?? 1) || TS[nm]; const svg = frameSvg(nm, t, {}, false); console.log(nm, Math.round(svg.length / 1024), "KB");
  await shot(page, wrapSvg(svg, 1080, 1920).replace("width=\"1080\" height=\"1920\"", "width=\"540\" height=\"960\""), 540, 960, `${OUT}/ride-${nm}.jpg`);
} else if (what === "key") {
  const k = fs.readFileSync(KEY).toString("base64"), svg = frameSvg("SIDE", TS.SIDE, {}, false);
  await shot(page, `<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="996"><image href="data:image/jpeg;base64,${k}" x="0" y="0" width="560" height="996"/><svg x="560" width="560" height="996" viewBox="0 0 1080 1920">${svg}</svg></svg>`, 1120, 996, `${OUT}/ride-key.jpg`);
} else if (what === "strip") {
  const nm = names[0] || "SIDE", cw = 195, ch = 347; let g = ""; for (let i = 0; i < 6; i++) g += `<svg x="${i * cw}" width="${cw}" height="${ch}" viewBox="0 0 1080 1920">${frameSvg(nm, (TS[nm] ?? 1) + i / 6, {}, false)}</svg>`;
  await shot(page, wrapSvg(g, 6 * cw, ch), 6 * cw, ch, `${OUT}/ride-strip-${nm}.jpg`);
}
await b.close();
if (fs.existsSync(SHEETS)) for (const f of fs.readdirSync(OUT).filter((x) => /^ride-(views|key|strip)/.test(x))) fs.copyFileSync(path.join(OUT, f), path.join(SHEETS, f));
