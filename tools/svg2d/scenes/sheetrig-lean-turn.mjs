// Proof scene: SHEET-RIG step 2c. The lean base drawn at ANY yaw by lib/kit/sheetrig.mjs (the four measured views blended by yaw, see nodesOf there for the rule):
//   node tools/svg2d/scenes/sheetrig-lean-turn.mjs <outdir>   -> turn: 16 yaws (every 22.5 deg) at sheet size, the four sheet views under their yaws with 50 % overlays + error numbers, a 10 fps strip of a
//                                                                full turn (36 frames) + a pop detector (144 frames, 2.5 deg), then the base poses in the sheets' views (poses.mjs).
//   env SHEETRIG_TURN_JPG / SHEETRIG_STRIP_JPG / SHEETRIG_POSES_JPG name the montages.
// Board interface (armcheck / legcheck / handcheck / limbgate): TIMELINE, draw(t), probe(); one 2 s shot per frame (16 yaws, then every pose).
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { loadSheet, restPose, drawSheetFigure } from "../lib/kit/sheetrig.mjs";
import { POSES } from "./sheetrig-lean-poses.mjs";
import { surface } from "../lib/contacts.mjs";

export const W = 760, H = 1376, FPS = 30;
const PAPER = "#FCF1E4", sheet = loadSheet("tools/svg2d/lib/crime/cast/sheets/lean.json"), K = sheet.views.front.landmarks.hh4, Y0 = 1330, X0 = 380;
const floor = surface("floor", [0, Y0], [3000, Y0]);
const at = (o = {}) => ({ x: X0, y: Y0, k: K, floor, ...o });
const shadow = `<ellipse cx="${X0}" cy="${Y0 - 6}" rx="${K * 1.25}" ry="${K * 0.17}" fill="#C9A894" opacity="0.55"/>`;
const frame = (inner, bg = PAPER) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${inner}</svg>`;
export const turnFig = (yaw, o = {}) => drawSheetFigure(sheet, restPose(sheet), at({ owner: "t" + Math.round(yaw * 10), yaw, ...o }));
export const YAWS = Array.from({ length: 16 }, (_, i) => i * 22.5);
export const SHOTS = {};
YAWS.forEach((y) => { SHOTS["yaw" + y] = () => shadow + turnFig(y); });
for (const [id, P] of Object.entries(POSES)) SHOTS[id] = () => P.scene(sheet, at, shadow);
const IDS = Object.keys(SHOTS);
export const TIMELINE = IDS.map((id, i) => ({ id, at: i * 2, end: i * 2 + 2, cut: "time" }));
export const DUR = IDS.length * 2;
export const draw = (t) => frame(SHOTS[IDS[Math.min(IDS.length - 1, Math.floor(t / 2))]]());
export const probe = () => ({ faces: [], captions: [] });

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const dir = process.argv[2] ?? "out/sheetrig-turn", require = createRequire(resolve("tools/svg2d/render.mjs")), { chromium } = require("playwright");
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const shot = async (name, svg, w = W, clip = null) => { await page.setContent(`<html><body style="margin:0">${svg}</body></html>`); await page.screenshot({ path: `${dir}/${name}.png`, clip: clip ?? { x: 0, y: 0, width: w, height: H } }); };
  const sh = "tools/svg2d/lib/crime/design/ref-C-bases.png", sm = (v) => { const L = sheet.views[v].landmarks; return L; };
  const only = process.env.SHEETRIG_ONLY ?? "turn,strip,poses";
  if (only.includes("turn")) {
    for (const y of YAWS) await shot("yaw" + String(Math.round(y * 10)).padStart(4, "0"), frame(shadow + turnFig(y)));
    // the four sheet views: crop of the sheet (4x), the rig's silhouette at the view's yaw, 50 % overlay, error numbers
    const views = [["front", 0, "lean-front", [330, 266, 132, 344], false], ["threeQuarter", sheet.views.threeQuarter.yaw, "lean-3q", [597, 266, 133, 344], false], ["profile", 90, "lean-profile", [872, 266, 124, 344], false], ["back", 180, "lean-back", [1137, 266, 133, 344], true]];
    const errs = {};
    for (const [vn, yaw, cfg, [bx, by, bw, bh], flip] of views) {
      const L = sheet.views[vn].landmarks, W4 = bw * 4, cx = flip ? W4 - 1 - L.x0_px : L.x0_px, vat = { x: cx, y: L.sole_px, k: L.hh4, yaw };
      const sv = (inner, bg) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W4}" height="${H}"><rect width="${W4}" height="${H}" fill="${bg}"/>${inner}</svg>`;
      await shot(`v-${vn}-sil`, sv(drawSheetFigure(sheet, restPose(sheet), { ...vat, silhouette: true, owner: "s" + vn }), "#fff"), W4);
      await page.setContent(`<html><body style="margin:0;background:transparent">${sv(drawSheetFigure(sheet, restPose(sheet), { ...vat, owner: "r" + vn }), "none").replace(/<rect[^>]*\/>/, "")}</body></html>`);
      await page.screenshot({ path: `${dir}/v-${vn}-rig.png`, clip: { x: 0, y: 0, width: W4, height: H }, omitBackground: true });
      execFileSync("convert", [sh, "-crop", `${bw}x${bh}+${bx}+${by}`, "+repage", "-filter", "Cubic", "-resize", "400%", `${dir}/v-${vn}-sheet.png`]);
      execFileSync("convert", [`${dir}/v-${vn}-sheet.png`, `${dir}/v-${vn}-rig.png`, "-compose", "dissolve", "-define", "compose:args=50", "-composite", `${dir}/v-${vn}-overlay.png`]);
      if (flip) execFileSync("convert", [`${dir}/v-${vn}-sil.png`, "-flop", `${dir}/v-${vn}-silf.png`]);
      let out = ""; try { out = execFileSync("python3", ["tools/svg2d/scenes/sheetrig-overlay-error.py", `${dir}/v-${vn}-sheet.png`, `${dir}/v-${vn}-${flip ? "silf" : "sil"}.png`], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { out = "compare failed: " + (e.stderr ?? e.message).toString().slice(-300); }
      errs[vn] = out.split("\n").filter((l) => /outline error|failed/.test(l)).join(" | "); console.log(vn, errs[vn]);
    }
    writeFileSync(`${dir}/errors.json`, JSON.stringify(errs, null, 1));
    const tiles = [...YAWS.map((y) => [`yaw${String(Math.round(y * 10)).padStart(4, "0")}.png`, `yaw ${y}`])].flatMap(([f, l]) => ["-label", l, `${dir}/${f}`]);
    execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "26", "-geometry", "380x688+4+4", "-tile", "8x", ...tiles, "-quality", "88", `${dir}/row16.jpg`]);
    const vt = views.flatMap(([vn, yaw]) => ["-label", `${vn} yaw ${yaw}`, `${dir}/v-${vn}-sheet.png`, "-label", "rig", `${dir}/v-${vn}-rig.png`, "-label", `overlay 50% ${errs[vn].match(/max ([0-9.]+)/)?.[1] ?? "?"}% max`, `${dir}/v-${vn}-overlay.png`]);
    execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "26", "-geometry", "300x+4+4", "-tile", "6x", ...vt, "-quality", "88", `${dir}/views.jpg`]);
    if (process.env.SHEETRIG_TURN_JPG) execFileSync("convert", [`${dir}/row16.jpg`, `${dir}/views.jpg`, "-background", "#16141c", "-gravity", "center", "-append", "-quality", "90", process.env.SHEETRIG_TURN_JPG]);
  }
  if (only.includes("strip")) {
    // 36 frames (10 deg, 10 fps) as a contact sheet; the pop detector: 144 frames (2.5 deg), mean abs difference of consecutive downscaled frames, a spike against the neighbours = a pop
    const prev = [], diffs = [];
    for (let i = 0; i < 144; i++) {
      const y = i * 2.5; await shot(`s${String(i).padStart(3, "0")}`, frame(shadow + turnFig(y, { owner: "s" + i })), 520, { x: 120, y: 0, width: 520, height: H });
    }
    const fr = Array.from({ length: 144 }, (_, i) => `${dir}/s${String(i).padStart(3, "0")}.png`);
    const d = [];
    for (let i = 0; i < 144; i++) d.push(Number(execFileSync("sh", ["-c", `compare -metric RMSE ${fr[i]} ${fr[(i + 1) % 144]} null: 2>&1 | sed 's/ .*//'`], { encoding: "utf8" }).trim()));
    const med = (a) => [...a].sort((x, y) => x - y)[a.length >> 1], md = med(d), spikes = d.map((v, i) => [i * 2.5, v]).filter(([, v], i) => v > 2.2 * med([d[(i + 142) % 144], d[(i + 143) % 144], d[(i + 1) % 144], d[(i + 2) % 144]]) && v > 1.5 * md);
    console.log("pop detector (RMSE between frames 2.5 deg apart): median", md.toFixed(1), "max", Math.max(...d).toFixed(1), "spikes:", JSON.stringify(spikes.map(([y, v]) => [y, Math.round(v)])));
    writeFileSync(`${dir}/pops.json`, JSON.stringify({ d, spikes }));
    const tiles = Array.from({ length: 36 }, (_, i) => ["-label", `${i * 10}`, fr[i * 4]]).flat();
    execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "22", "-geometry", "260x+3+3", "-tile", "12x", ...tiles, "-quality", "88", process.env.SHEETRIG_STRIP_JPG ?? `${dir}/strip.jpg`]);
  }
  if (only.includes("poses")) {
    for (const [id, P] of Object.entries(POSES)) {
      await shot(id, frame(P.scene(sheet, at, shadow)));
      P.crop && execFileSync("convert", [P.crop.src ?? "tools/svg2d/lib/crime/design/ref-C-movement-grips.png", "-crop", P.crop.box, "+repage", "-resize", "x1376", `${dir}/${id}-panel.png`]);
    }
  }
  await browser.close();
  console.log("rendered", dir);
}
