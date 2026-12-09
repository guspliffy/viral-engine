// Proof scene: the crime actors on the sheet rig (SHEET-RIG-PLAN step 3). TALKER = lean base + identity, TELLER = compact base (hip/knee refit) + identity, next to their model sheets.
//   node tools/svg2d/scenes/crime-actors.mjs <outdir>   -> the traced heads on the sheet-rig bodies (10 Dec: heads.mjs). Proofs:
//        ACTORS_JPG (default /mnt/project-files/videos/old-cartoon/crime-base/actors-vs-sheets-v2.jpg): per actor the sheet turnaround (front, 3/4, profile, back: head and chest) above ours at the same scale
//        and crop; a row of the four 3/4 expressions, blink and the mouth at 0.35 / 0.7 / 1; three posed frames (desk rest, kneel reach, walk 3/4);
//        HEADS_JPG (default .../crime-base/heads-on-body.jpg): bust crops at 2x (the four views, then the head on the posed frames) so the neck join, mouth and blink can be read;
//        <outdir>/views.jpg: the full-figure turnaround against the sheet with the 50 % overlay and the outline error (as before).
// Board interface (armcheck / legcheck / handcheck / limbgate): TIMELINE, draw(t), probe(); one 2 s shot per frame.
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { TALKER, TELLER, drawActor, layersOf } from "../lib/crime/cast/actors.mjs";
import { restPose } from "../lib/kit/sheetrig.mjs";
import { POSES } from "./sheetrig-lean-poses.mjs";
import { POSE_ANGLES, poseOf } from "./sheetrig-lean-poses-lib.mjs";
import { walk } from "../lib/kit/moves.mjs";
import { surface, logSurface } from "../lib/contacts.mjs";

// overlay registration (9 Dec): the rig's drawing is moved so its FEET MIDPOINT (the shoes' x middle) and CROWN match the sheet's figure before the outline error is taken; the shift is printed with the error
const PYREG = `
import sys, cv2, numpy as np
from scipy.ndimage import label
sh = cv2.imread(sys.argv[1]); sil = cv2.imread(sys.argv[2], cv2.IMREAD_GRAYSCALE); rig = cv2.imread(sys.argv[3], cv2.IMREAD_UNCHANGED)
paper = np.array([229, 241, 252], float); m = np.linalg.norm(sh.astype(float) - paper, axis=2) > 45
lum = sh.astype(float).mean(axis=2); m[-70:] &= lum[-70:] < 150
m = cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(bool)
lab, n = label(m); sizes = [(lab == i).sum() for i in range(1, n + 1)]; m = lab == (1 + int(np.argmax(sizes)))
r = sil < 128
def feet(a):
    ys = np.nonzero(a.any(axis=1))[0]; top, sole = ys.min(), ys.max(); H = sole - top
    band = a[int(sole - 0.03 * H):sole + 1]; xs = np.nonzero(band.any(axis=0))[0]
    return (xs.min() + xs.max()) / 2, top, sole
fx, ft, fs = feet(m); rx, rt, rs = feet(r)
dx, dy = int(round(fx - rx)), int(round(ft - rt)); M = np.float32([[1, 0, dx], [0, 1, dy]])
cv2.imwrite(sys.argv[2], cv2.warpAffine(sil, M, (sil.shape[1], sil.shape[0]), borderValue=255))
cv2.imwrite(sys.argv[3], cv2.warpAffine(rig, M, (rig.shape[1], rig.shape[0]), borderValue=(0, 0, 0, 0)))
print(dx, dy, round((fs - ft) / max(1, rs - rt), 3))
`;
export const W = 760, H = 1376, FPS = 30;
const PAPER = "#FCF1E4", Y0 = 1330, X0 = 380, floor = surface("floor", [0, Y0], [3000, Y0]);
const KOF = { talker: 173, teller: 168 }, SHEETS = { talker: "tools/svg2d/lib/crime/design/ref-C-talker-sheet.png", teller: "tools/svg2d/lib/crime/design/ref-C-teller-sheet.png" };
const ACT = { talker: TALKER, teller: TELLER };
// a standing, open-handed gesture (the sheets' gesture panel: profile, the near arm forward with the palm up, the far arm down)
POSE_ANGLES.gesture = { yaw: 90, root: [0, 3.6, 0], bend: 2, head: { nod: 0 }, legs: { R: { h: 4, k: 5, a: 3 }, L: { h: -4, k: 8, a: 3 } }, arms: { R: { f: 70, a: 6, e: 50 }, L: { f: 4, a: 6, e: 14 } }, hand: { R: "openPalm" } };
const at = (name) => (o = {}) => ({ x: X0, y: Y0, k: KOF[name], floor, ...o });
const shadow = (name) => `<ellipse cx="${X0}" cy="${Y0 - 6}" rx="${KOF[name] * 1.25}" ry="${KOF[name] * 0.17}" fill="#C9A894" opacity="0.55"/>`;
const frame = (inner, w = W, h = H, bg = PAPER) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${inner}</svg>`;
const YAW = { talker: 40.2, teller: 34.8 };
export const EXPR = ["neutral", "amused", "concerned", "speaking"];
export const SHOTS = {};
for (const n of ["talker", "teller"]) {
  const A = ACT[n];
  for (const [vn, y] of [["front", 0], ["3q", YAW[n]], ["profile", 90], ["back", 180]]) SHOTS[`${n}-${vn}`] = () => shadow(n) + drawActor(A, restPose(A.sheet), at(n)({ owner: `${n}${vn}`, yaw: y }), { expr: "neutral" });
  // close-ups: the 3/4 head centred: the four expressions, the blink and the mouth at 0.35 / 0.7 / 1 (neutral)
  const HEADS = { ...Object.fromEntries(EXPR.map((e) => [e, { expr: e }])), blink: { expr: "neutral", blink: 1 }, "mouth.35": { expr: "neutral", speak: 0.35 }, "mouth.7": { expr: "neutral", speak: 0.7 }, "mouth1": { expr: "neutral", speak: 1 } };
  for (const [e, ex] of Object.entries(HEADS)) SHOTS[`${n}-head-${e}`] = () => {
    const k = 420, a = at(n)({ owner: `${n}h${e}`, yaw: YAW[n], k, y: H / 2 + 6.95 * k, x: W / 2 + 0.2 * k });
    return drawActor(A, restPose(A.sheet), a, ex);
  };
}
export const HEAD_IDS = ["neutral", "amused", "concerned", "speaking", "blink", "mouth.35", "mouth.7", "mouth1"];
// the lean pose scenes (walk, deskRest) draw through `at`: the actor's identity layers ride in `at.layers`
export const poseShot = (n, id, ex = {}) => POSES[id].scene(ACT[n].sheet, (o = {}) => ({ ...at(n)(o), layers: layersOf(ACT[n], ex) }), shadow(n));
for (const n of ["talker", "teller"]) {
  SHOTS[`${n}-walk3q`] = () => poseShot(n, "walk-3q-contact");
  SHOTS[`${n}-walk3q-passing`] = () => poseShot(n, "walk-3q-passing");
  SHOTS[`${n}-seated`] = () => poseShot(n, "pose-deskRest");
  SHOTS[`${n}-kneel`] = () => poseShot(n, "pose-kneelReach");
  SHOTS[`${n}-gesture`] = () => { const A = ACT[n], p = poseOf("gesture", A.sheet, walk), a = at(n)({ owner: `${n}g`, yaw: 90 }); return shadow(n) + drawActor(A, p, a, { expr: "speaking", speak: 0.5 }); };
}
const IDS = Object.keys(SHOTS);
export const TIMELINE = IDS.map((id, i) => ({ id, at: i * 2, end: i * 2 + 2, cut: "time" }));
export const DUR = IDS.length * 2;
export const draw = (t) => { logSurface(floor); return frame(SHOTS[IDS[Math.min(IDS.length - 1, Math.floor(t / 2))]]()); };   // the floor is logged per draw (contactcheck)
export const probe = () => ({ faces: [], captions: [] });


// ---- runner: node tools/svg2d/scenes/crime-actors.mjs <outdir>
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const dir = process.argv[2] ?? "out/crime-actors", require = createRequire(resolve("tools/svg2d/render.mjs")), { chromium } = require("playwright");
  const OUTD = "/mnt/project-files/videos/old-cartoon/crime-base", ACTORS_JPG = process.env.ACTORS_JPG ?? `${OUTD}/actors-vs-sheets-v2.jpg`, HEADS_JPG = process.env.HEADS_JPG ?? `${OUTD}/heads-on-body.jpg`;
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: W, height: H } }), tiles = [], errs = {}, BUST = {};
  const reg = { talker: { hh: 55.508, sole: 482 }, teller: { hh: 53.877, sole: 463 } };
  const LABEL = ["-background", "#16141c", "-fill", "#ffe8c8", "-pointsize", "22"];
  for (const n of ["talker", "teller"]) {
    const A = ACT[n], idj = A.identity.views, R0 = reg[n];
    for (const [vn, key, yaw, flip] of [["front", "front", 0, false], ["3q", "threeQuarter", YAW[n], false], ["profile", "profile", 90, false], ["back", "back", 180, true]]) {
      const r = idj[key].reg, hh4 = R0.hh * 4, cw = 220, bx = Math.round(r.xa - r.xb * R0.hh - cw / 2), by = 30, bw = cw, bh = Math.round(R0.sole - 30 + 6), W4 = bw * 4, H4 = bh * 4;
      const cx = (r.xa - r.xb * R0.hh - bx) * 4, vat = { x: flip ? W4 - 1 - cx : cx, y: (R0.sole - by) * 4, k: hh4, yaw };
      const sv = (inner, bg) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W4}" height="${H4}">${bg ? `<rect width="${W4}" height="${H4}" fill="${bg}"/>` : ""}${inner}</svg>`, id = `${n}-${vn}`;
      await page.setViewportSize({ width: W4, height: H4 });
      await page.setContent(`<html><body style="margin:0">${sv(drawActor(A, restPose(A.sheet), { ...vat, silhouette: true, owner: "s" + id }, { expr: "neutral" }), "#fff")}</body></html>`); await page.screenshot({ path: `${dir}/${id}-sil.png` });
      await page.setContent(`<html><body style="margin:0;background:transparent">${sv(drawActor(A, restPose(A.sheet), { ...vat, owner: "r" + id }, { expr: "neutral" }), "")}</body></html>`); await page.screenshot({ path: `${dir}/${id}-rig.png`, omitBackground: true });
      execFileSync("convert", [SHEETS[n], "-crop", `${bw}x${bh}+${bx}+${by}`, "+repage", "-filter", "Cubic", "-resize", "400%", `${dir}/${id}-sheet.png`]);
      if (flip) for (const s of ["sil", "rig"]) execFileSync("convert", [`${dir}/${id}-${s}.png`, "-flop", `${dir}/${id}-${s}.png`]);
      const reg4 = execFileSync("python3", ["-c", PYREG, `${dir}/${id}-sheet.png`, `${dir}/${id}-sil.png`, `${dir}/${id}-rig.png`], { encoding: "utf8" }).trim();   // "dx dy heightRatio" (px at 4x; sheet / rig figure height)
      execFileSync("convert", [`${dir}/${id}-sheet.png`, `${dir}/${id}-rig.png`, "-compose", "dissolve", "-define", "compose:args=50", "-composite", `${dir}/${id}-ov.png`]);
      let o = ""; try { o = execFileSync("python3", ["tools/svg2d/scenes/sheetrig-overlay-error.py", `${dir}/${id}-sheet.png`, `${dir}/${id}-sil.png`], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }); } catch (e) { o = "failed " + (e.stderr ?? "").toString().slice(-200); }
      const m = o.match(/max ([0-9.]+)\s+mean ([0-9.]+)/); errs[id] = m ? { max: +m[1], mean: +m[2], reg: reg4 } : o.slice(0, 100); console.log(id, JSON.stringify(errs[id]));
      tiles.push("-label", `${id} sheet`, `${dir}/${id}-sheet.png`, "-label", `rig`, `${dir}/${id}-rig.png`, "-label", `overlay max ${m?.[1] ?? "?"}% mean ${m?.[2] ?? "?"}% (shift ${reg4})`, `${dir}/${id}-ov.png`);
      // the bust crop (head to the chest, the registered sheet above, ours below on the paper colour): the top 2.9 hh of the figure
      const top = Math.max(0, Math.round((R0.sole - by) * 4 - 7.5 * hh4 - 0.35 * hh4)), ch = Math.round(2.9 * hh4);
      execFileSync("convert", [`${dir}/${id}-sheet.png`, "-crop", `${W4}x${ch}+0+${top}`, "+repage", `${dir}/${id}-bust-sheet.png`]);
      execFileSync("convert", [`${dir}/${id}-rig.png`, "-background", PAPER, "-alpha", "remove", "-crop", `${W4}x${ch}+0+${top}`, "+repage", `${dir}/${id}-bust-rig.png`]);
      BUST[id] = { top, ch };
    }
  }
  writeFileSync(`${dir}/errors.json`, JSON.stringify(errs, null, 1));
  await page.setViewportSize({ width: W, height: H });
  const shot = async (id, file = id) => { await page.setContent(`<html><body style="margin:0">${frame(SHOTS[id]())}</body></html>`); await page.screenshot({ path: `${dir}/${file}.png` }); };
  // expression row: the 3/4 head close-ups (k 420, head centred) cropped to the head and collar
  const HC = "620x760+190+350";
  for (const n of ["talker", "teller"]) for (const e of HEAD_IDS) { await shot(`${n}-head-${e}`); execFileSync("convert", [`${dir}/${n}-head-${e}.png`, "-crop", HC, "+repage", `${dir}/${n}-hc-${e}.png`]); }
  // posed frames: the whole frame (rows) and, from the head position the rig reports, a 2x close-up of the head on the moving body
  const POSED = [["seated", "desk rest sit"], ["kneel", "kneel reach"], ["walk3q", "walk 3/4"]], headAt = {};
  const p2 = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  for (const n of ["talker", "teller"]) for (const [pid] of POSED) {
    const A = ACT[n], idp = { seated: "pose-deskRest", kneel: "pose-kneelReach", walk3q: "walk-3q-contact" }[pid];
    let hp = null; const lay = layersOf(A, {});
    const svg = POSES[idp].scene(A.sheet, (o = {}) => ({ ...at(n)(o), layers: (R, op) => { hp = [R.kit.Ppx.head[0], R.kit.Ppx.head[1]]; return lay(R, op); } }), shadow(n));
    headAt[`${n}-${pid}`] = hp; await shot(`${n}-${pid}`);
    const x0 = Math.max(0, Math.round(hp[0] - 0.9 * KOF[n])), y0 = Math.max(0, Math.round(hp[1] - 1.0 * KOF[n]));
    await p2.setContent(`<html><body style="margin:0">${frame(svg)}</body></html>`); await p2.screenshot({ path: `${dir}/${n}-${pid}-2x.png` });
    execFileSync("convert", [`${dir}/${n}-${pid}-2x.png`, "-crop", `${Math.round(2 * 1.8 * KOF[n])}x${Math.round(2 * 2.4 * KOF[n])}+${2 * x0}+${2 * y0}`, "+repage", `${dir}/${n}-${pid}-hc.png`]);
  }
  // 2x bust of the four views (k = 2 x 173): the neck join, collar and ears
  for (const n of ["talker", "teller"]) for (const [vn, yaw] of [["front", 0], ["3q", YAW[n]], ["profile", 90], ["back", 180]]) {
    const k = 2 * KOF[n], w = Math.round(2.6 * k), h = Math.round(2.9 * k);
    await page.setViewportSize({ width: w, height: h });
    const a = { x: w / 2 - 0.2 * k, y: (7.486 + 0.35) * k, k, yaw, owner: `${n}b${vn}` };
    await page.setContent(`<html><body style="margin:0">${frame(drawActor(ACT[n], restPose(ACT[n].sheet), a, { expr: "neutral" }), w, h)}</body></html>`);
    await page.screenshot({ path: `${dir}/${n}-bust2x-${vn}.png` });
  }
  await browser.close();
  const mt = (cell, files, tile) => execFileSync("montage", [...LABEL, "-geometry", `${cell}+3+3`, "-tile", tile, ...files, "-quality", "88", "miff:-"], { maxBuffer: 1 << 28 });
  const rows = [];
  for (const n of ["talker", "teller"]) {
    const V = ["front", "3q", "profile", "back"], pre = (f) => `${dir}/${n}-${f}`;
    const r1 = execFileSync("montage", [...LABEL, "-geometry", "480x+3+3", "-tile", "4x", ...V.flatMap((v) => ["-label", `${n} ${v}: sheet`, pre(`${v}-bust-sheet.png`)]), "-quality", "90", `${dir}/${n}-row-sheet.jpg`]);
    execFileSync("montage", [...LABEL, "-geometry", "480x+3+3", "-tile", "4x", ...V.flatMap((v) => ["-label", `${n} ${v}: ours`, pre(`${v}-bust-rig.png`)]), "-quality", "90", `${dir}/${n}-row-ours.jpg`]);
    execFileSync("montage", [...LABEL, "-geometry", "236x+2+3", "-tile", "8x", ...HEAD_IDS.flatMap((e) => ["-label", e, pre(`hc-${e}.png`)]), "-quality", "90", `${dir}/${n}-row-expr.jpg`]);
    execFileSync("montage", [...LABEL, "-geometry", "300x540+3+3", "-tile", "3x", ...POSED.flatMap(([pid, lb]) => ["-label", `${n} ${lb}`, pre(`${pid}.png`)]), "-quality", "90", `${dir}/${n}-row-poses.jpg`]);
    rows.push(`${dir}/${n}-row-sheet.jpg`, `${dir}/${n}-row-ours.jpg`, `${dir}/${n}-row-expr.jpg`, `${dir}/${n}-row-poses.jpg`);
  }
  execFileSync("convert", [...rows.flatMap((r) => [r]), "-background", "#16141c", "-gravity", "center", "-append", "-resize", "2000x", "-quality", "90", ACTORS_JPG]);
  // the close-up sheet: 2x busts of the four views, then the head on the three posed frames
  const hrows = [];
  for (const n of ["talker", "teller"]) {
    execFileSync("montage", [...LABEL, "-geometry", "620x+3+3", "-tile", "4x", ...["front", "3q", "profile", "back"].flatMap((v) => ["-label", `${n} ${v} (2x)`, `${dir}/${n}-bust2x-${v}.png`]), "-quality", "90", `${dir}/${n}-hrow-views.jpg`]);
    execFileSync("montage", [...LABEL, "-geometry", "620x+3+3", "-tile", "3x", ...POSED.flatMap(([pid, lb]) => ["-label", `${n} ${lb} (2x)`, `${dir}/${n}-${pid}-hc.png`]), "-quality", "90", `${dir}/${n}-hrow-poses.jpg`]);
    hrows.push(`${dir}/${n}-hrow-views.jpg`, `${dir}/${n}-hrow-poses.jpg`);
  }
  execFileSync("convert", [...hrows, "-background", "#16141c", "-gravity", "center", "-append", "-resize", "2400x", "-quality", "90", HEADS_JPG]);
  execFileSync("montage", [...LABEL, "-pointsize", "26", "-geometry", "300x+3+3", "-tile", "6x", ...tiles, "-quality", "88", `${dir}/views.jpg`]);
  console.log(ACTORS_JPG, HEADS_JPG);
}
