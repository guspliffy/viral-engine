// Proof scene: SHEET-RIG, discrete views. The lean base drawn at ANY yaw by lib/kit/sheetrig.mjs (the figure's yaw picks one measured view node, no blending; see nodesOf there):
//   node tools/svg2d/scenes/sheetrig-lean-turn.mjs <outdir>   -> turn: 16 yaws (every 22.5 deg) at sheet size, the four sheet views under their yaws with 50 % overlays + error numbers, a turn 0 -> 360
//                                                                on twos (72 frames, 36 drawings, sheetrig turnView) as a strip + a node-order check, then the base poses in the sheets' views (poses.mjs).
//   env SHEETRIG_TURN_JPG / SHEETRIG_STRIP_JPG / SHEETRIG_POSES_JPG name the montages.
// Board interface (armcheck / legcheck / handcheck / limbgate): TIMELINE, draw(t), probe(); one 2 s shot per frame (16 yaws, then every pose).
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { loadSheet, restPose, drawSheetFigure, turnView, turnNodes } from "../lib/kit/sheetrig.mjs";
import { POSES } from "./sheetrig-lean-poses.mjs";
import { surface } from "../lib/contacts.mjs";

export const W = 760, H = 1376, FPS = 30;
const FIG = process.env.SHEET ?? "lean";   // env SHEET=compact: the same proof for the compact base (row 2 of the bases sheet)
const PAPER = "#FCF1E4", sheet = loadSheet(`tools/svg2d/lib/crime/cast/sheets/${FIG}.json`), K = sheet.views.front.landmarks.hh4, Y0 = 1330, X0 = 380;
const floor = surface("floor", [0, Y0], [3000, Y0]);
const at = (o = {}) => ({ x: X0, y: Y0, k: K, floor, ...o });
const shadow = `<ellipse cx="${X0}" cy="${Y0 - 6}" rx="${K * 1.25}" ry="${K * 0.17}" fill="#C9A894" opacity="0.55"/>`;
const sheetPose = (sh) => { const p = restPose(sh); for (const S of ["L", "R"]) p.hands[S].hand = "sheet"; return p; };   // the four-view overlay compares the sheet's own measured hands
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
    const BOX = { lean: { front: [330, 266, 132, 344], threeQuarter: [597, 266, 133, 344], profile: [872, 266, 124, 344], back: [1137, 266, 133, 344] }, compact: { front: [327, 648, 139, 330], threeQuarter: [594, 648, 138, 330], profile: [869, 648, 129, 330], back: [1134, 648, 138, 330] } }[FIG];
    const views = [["front", 0, FIG + "-front", BOX.front, false], ["threeQuarter", sheet.views.threeQuarter.yaw, FIG + "-3q", BOX.threeQuarter, false], ["profile", 90, FIG + "-profile", BOX.profile, false], ["back", 180, FIG + "-back", BOX.back, true]];
    const errs = {};
    for (const [vn, yaw, cfg, [bx, by, bw, bh], flip] of views) {
      const L = sheet.views[vn].landmarks, W4 = bw * 4, cx = flip ? W4 - 1 - L.x0_px : L.x0_px, vat = { x: cx, y: L.sole_px, k: L.hh4, yaw };
      const sv = (inner, bg) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W4}" height="${H}"><rect width="${W4}" height="${H}" fill="${bg}"/>${inner}</svg>`;
      await shot(`v-${vn}-sil`, sv(drawSheetFigure(sheet, sheetPose(sheet), { ...vat, silhouette: true, owner: "s" + vn }, vn), "#fff"), W4, { x: 0, y: 0, width: W4, height: bh * 4 });
      await page.setContent(`<html><body style="margin:0;background:transparent">${sv(drawSheetFigure(sheet, sheetPose(sheet), { ...vat, owner: "r" + vn }, vn), "none").replace(/<rect[^>]*\/>/, "")}</body></html>`);
      await page.screenshot({ path: `${dir}/v-${vn}-rig.png`, clip: { x: 0, y: 0, width: W4, height: bh * 4 }, omitBackground: true });
      execFileSync("convert", [sh, "-crop", `${bw}x${bh}+${bx}+${by}`, "+repage", "-filter", "Cubic", "-resize", "400%", `${dir}/v-${vn}-sheet.png`]);
      execFileSync("convert", [`${dir}/v-${vn}-sheet.png`, `${dir}/v-${vn}-rig.png`, "-compose", "dissolve", "-define", "compose:args=50", "-composite", `${dir}/v-${vn}-overlay.png`]);

      if (flip) execFileSync("convert", [`${dir}/v-${vn}-sil.png`, "-flop", `${dir}/v-${vn}-silf.png`]);   // the back view is measured on the mirrored crop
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
    // a turn 0 -> 360 on twos: 72 frames, each pair of frames holds one drawing (turnView: node + yaw); 36 drawings as a contact sheet; the node order must be the monotone turn (no flip back)
    const N = 72, lab = [], names = [];
    for (let i = 0; i < N; i += 2) {
      const tv = turnView(0, 360, i / N, sheet); names.push(tv.view); lab.push(`f${i} ${Math.round(tv.yaw)} ${tv.view.replace("threeQuarter", "3q")}`);
      await shot(`s${String(i / 2).padStart(2, "0")}`, frame(shadow + turnFig(tv.yaw, { owner: "s" + i })), 520, { x: 120, y: 0, width: 520, height: H });
    }
    const seq = names.filter((v, i) => v !== names[i - 1]), want = turnNodes(0, 360, sheet).filter((v, i, a) => v !== a[i - 1]);
    console.log("turn nodes on twos:", seq.join(" > "), seq.join() === want.join() ? "(= the node sequence of the turn, no flip back)" : "MISMATCH vs " + want.join(" > "));
    const tiles = lab.flatMap((l, i) => ["-label", l, `${dir}/s${String(i).padStart(2, "0")}.png`]);
    execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "20", "-geometry", "260x+3+3", "-tile", "12x", ...tiles, "-quality", "88", process.env.SHEETRIG_STRIP_JPG ?? `${dir}/strip.jpg`]);
  }
  if (only.includes("poses")) {
    for (const [id, P] of Object.entries(POSES)) {
      await shot(id, frame(P.scene(sheet, at, shadow)));
      P.crop && execFileSync("convert", [P.crop.src, "-crop", P.crop.box, "+repage", "-filter", "Cubic", "-resize", "x1376", `${dir}/${id}-panel.png`]);
    }
    if (process.env.SHEETRIG_POSES_JPG) {
      const row = (ids, panel) => [...(panel ? ["-label", "sheet", `${dir}/${panel}-panel.png`] : []), ...ids.flatMap((id) => ["-label", POSES[id].label, `${dir}/${id}.png`])];
      const ids = Object.keys(POSES), pr = ids.filter((i) => /profile-/.test(i) && !/-m-/.test(i)), q3 = ids.filter((i) => /3q-/.test(i) && !/-m-/.test(i)), mm = ids.filter((i) => /-m-/.test(i));
      const mont = (name, list, panel) => execFileSync("montage", ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "26", "-geometry", "330x+4+4", "-tile", "6x", ...row(list, panel), "-quality", "88", `${dir}/${name}.jpg`]);
      mont("m-profile", pr, pr[0]); mont("m-3q", q3, q3[0]); mont("m-mirror", mm, null);
      execFileSync("convert", [`${dir}/m-profile.jpg`, `${dir}/m-3q.jpg`, `${dir}/m-mirror.jpg`, "-background", "#16141c", "-gravity", "west", "-append", "-quality", "90", process.env.SHEETRIG_POSES_JPG]);
    }
  }
  await browser.close();
  console.log("rendered", dir);
}
