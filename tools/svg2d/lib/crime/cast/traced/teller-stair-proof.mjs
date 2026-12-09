// Proof page of the Teller's STAIR CLIMB cycle (stair1..stair4, teller-stair-rig.mjs; trace/teller-stair-gen.py).
//   node tools/svg2d/lib/crime/cast/traced/teller-stair-proof.mjs [out.png]
//   -> /mnt/project-files/videos/old-cartoon/crime-base/teller-stair-keys.png + .jpg (1600 px wide)
// 1. per key: the Codex panel's x4 crop above, ours below (same scale; the stair, rail and balusters are the scene's, not drawn), with the rail centre line, grip, rear tread and front tread anchors marked.
// 2. the 8 phases of stairPose (two cycles = two rises) standing on hall-stair.mjs treads through its anchors: back + mid, the actor (behind the balusters), front (rail + balusters), the actor again clipped to a disc
//    around the grip (the hand is ON the rail: the scene's own convention, see scenes/crime-base-actions.mjs shot 5); red = the planted heel + the tread spot it must stay on, green = the grip + the rail centre line.
//    The numbers under each phase: grip to rail (px, perpendicular), rear heel to tread (px), front sole to the tread it stands on / lands on (px, + = above).
// Also a limb-check board (armcheck / legcheck / the same way talker-teller-check.mjs does): TIMELINE + draw(t): the 4 keys, the 8 phases and the arm / leg adjustments the rig allows.
//   node tools/svg2d/armcheck.mjs tools/svg2d/lib/crime/cast/traced/teller-stair-proof.mjs --lib tools/svg2d/lib/crime/cast/traced/teller.mjs     (run from the repo root; legcheck the same)
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { makeActor } from "../../../folklore/cast/actor.mjs";
import { loadTraced } from "../../../folklore/cast/traced.mjs";
import { keyInfo } from "./lean.mjs";
import { RIG as RIG_T, EXPR } from "./teller-rig.mjs";
import { RIG as STAIR_RIG, stairPose, STAIR, STAIR_ORIGIN } from "./teller-stair-rig.mjs";
const DIR = new URL("../trace/teller-body/", import.meta.url);
export const drawS = makeActor({ dir: DIR, RIG: { ...RIG_T, ...STAIR_RIG }, EXPR, name: "teller" });
const VIEWS = ["stair1", "stair2", "stair3", "stair4"];
// ---------------- the limb-check board ----------------
const KEYS = VIEWS.map((v) => ({ id: `teller-${v}`, view: v, pose: {} }));
for (let i = 0; i < 8; i++) KEYS.push({ id: `teller-stair-ph${i}`, cycT: i / 4 + 0.125 });
KEYS.push({ id: "teller-stair1-armN+12", view: "stair1", pose: { armN: 12, foreN: 6 } }, { id: "teller-stair3-armN-12", view: "stair3", pose: { armN: -12, foreN: -6 } },
  { id: "teller-stair2-armF+8", view: "stair2", pose: { armF: 8, foreF: 4 } }, { id: "teller-stair4-thighF-8", view: "stair4", pose: { thighF: -8 } });
export const TIMELINE = KEYS.map((k, i) => ({ id: k.id, at: i, end: i + 0.95 }));
export function draw(t) {
  const i = Math.min(KEYS.length - 1, Math.floor(t)), k = KEYS[i];
  let view = k.view, pose = { ...k.pose };
  if (k.cycT !== undefined) { const w = stairPose(k.cycT); view = w.view; pose = { view: w.view, at: w.at }; }
  return drawS({ view, x: 300, y: 560, H: 60, pose, id: "k" + i });
}
const main = process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (main) await proof();
async function proof() {
  const { hallStairSet, A } = await import("../../sets/hall-stair.mjs");
  const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
  const OUT = process.argv[2] || "/mnt/project-files/videos/old-cartoon/crime-base/teller-stair-keys.png";
  const PAPER = "#fdf0e2", INK = "#4a2c20", f1 = (v) => Math.round(v * 10) / 10;
  const lab = (t, x, y, sz = 24, c = INK) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${c}">${t}</text>`;
  const W = 2400; let G = "", Y = 0; const log = [];
  // ---- 1. panel vs ours ----
  G += lab("Teller stair climb (teller-stair-climb-2.png): panel crop (x4) above, ours below, same scale. Stair, rail, balusters and the small block are the scene's (void), not drawn. Marks: red = rear tread / planted heel, blue = front tread, green = rail centre line + grip", 30, 40, 24); Y = 60;
  const s = 0.4, gap = 20; let X = 30, hMax = 0; const top = Y, items = [];
  for (const v of VIEWS) { const T = loadTraced(DIR, v), cfg = STAIR_ORIGIN[v]; const img = `/mnt/project-files/base-crime/codex/x4/teller-${v}.png`;
    const dims = JSON.parse(execFileSync("python3", ["-I", "-c", "import cv2,sys,json; h,w=cv2.imread(sys.argv[1]).shape[:2]; print(json.dumps([w,h]))", img]).toString());
    items.push({ v, T, img, w: dims[0] * s, h: dims[1] * s, X }); hMax = Math.max(hMax, dims[1] * s); X += dims[0] * s + gap;
    if (Math.abs(T.origin[0] - cfg[0]) > 0.5 || Math.abs(T.origin[1] - cfg[1]) > 0.5 || Math.abs(T.Hpx - cfg[2]) > 0.5) log.push(`WARN ${v}: STAIR_ORIGIN ${cfg} differs from the trace origin ${T.origin} / Hpx ${T.Hpx}`); }
  const mk = (it, a, c, ox, oy) => { const R = STAIR_RIG[it.v].anchorsPx, P = (p) => `${ox + p[0] * s},${oy + p[1] * s}`; return `<polyline points="${a.map(P).join(" ")}" stroke="${c}" stroke-width="3" fill="none"/>`; };
  items.forEach((it, i) => { const R = STAIR_RIG[it.v], an = R.anchorsPx, oy2 = top + hMax + 20;
    G += `<image href="file://${it.img}" x="${it.X}" y="${top}" width="${it.w}" height="${it.h}"/>`;
    G += `<rect x="${it.X}" y="${oy2}" width="${it.w}" height="${it.h}" fill="none" stroke="#e6cdb4"/>`;
    for (const oy of [top, oy2]) { G += mk(it, an.rail, "#1a1", it.X, oy) + mk(it, an.treadN, "#d33", it.X, oy) + mk(it, an.treadF, "#36d", it.X, oy) + `<circle cx="${it.X + an.grip[0] * s}" cy="${oy + an.grip[1] * s}" r="6" fill="#1a1"/>`;
      for (const j of ["heelN", "toeN", "heelF", "toeF"]) G += `<circle cx="${it.X + R.jointsPx[j][0] * s}" cy="${oy + R.jointsPx[j][1] * s}" r="3.5" fill="${j.endsWith("N") ? "#d33" : "#36d"}"/>`; }
    G += drawS({ view: it.v, x: it.X + it.T.origin[0] * s, y: oy2 + it.T.origin[1] * s, H: it.T.Hpx * s, pose: {}, id: "kp" + it.v });
    G += lab(it.v, it.X + 6, oy2 + it.h - 8, 20); });
  G += lab("panel", W - 100, top + 24, 18) + lab("coded", W - 100, top + hMax + 44, 18);
  Y = top + 2 * hMax + 60; G += `<line x1="20" x2="${W - 20}" y1="${Y - 20}" y2="${Y - 20}" stroke="#d8b894" stroke-width="2"/>`;
  // ---- 2. the 8 phases on hall-stair.mjs ----
  const T = A.stair.treads, i0 = 3, g1 = keyInfo(drawS, "stair1").anchors.grip, Hb = T[i0].head;
  // the first drawing's origin: solved along tread i0 so that stair1's grip lies on the rail centre line (the plate's rail is higher over the tread than the panel's: the x is not the old key's x)
  let xb = T[i0].x0, lo = T[i0].x0, hi = 900; for (let k = 0; k < 60; k++) { xb = (lo + hi) / 2; const y = A.stair.lipAt(i0, xb) - 0.4 * T[i0].run, e = A.rail.at(xb + g1[0] * Hb) - (y - g1[1] * Hb); if (e > 0) lo = xb; else hi = xb; }
  const c0 = { x: xb }, at = (m) => { const x = c0.x + (T[m].x0 - T[i0].x0); return { x, y: A.stair.lipAt(m, x) - 0.4 * T[m].run, H: T[m].head }; };
  G += lab(`stairPose on hall-stair.mjs: the 8 phases = two cycles (two rises), tread ${i0} -> ${i0 + 2}; rise / run per cycle from the plate's own treads (A.stair.treads), H = the tread's head. The planted heel (red) must stay on its tread spot while a drawing is held; the hand (green) lies on the rail.`, 30, Y + 20, 22);
  Y += 40;
  const cw = 560, cols = 4, SETS = {}, kk = 540 / (5.2 * Hb);
  for (let p = 0; p < 8; p++) {
    const n = Math.floor(p / 4), m0 = i0 + n, a0 = at(m0), a1 = at(m0 + 1), H = a0.H, rise = (a0.y - a1.y) / H, run = (a1.x - a0.x) / H;
    const t = ((p % 4) + 0.5) / 4, w = stairPose(t, { rise, run }), v = w.view, I = keyInfo(drawS, v), nu = STAIR.tread[VIEWS.indexOf(v)];
    const ox = a0.x + w.at[0] * H, oy = a0.y - w.at[1] * H;   // the figure's origin on the stair plane (frame px)
    const hl = I.joints.heelN, heelW = [ox + hl[0] * H, oy - hl[1] * H], tm = at(m0 + nu), gr = I.anchors.grip, gripW = [ox + gr[0] * H, oy - gr[1] * H];
    const railY = A.rail.at(gripW[0]), dRail = (railY - gripW[1]) * Math.cos(Math.atan(A.rail.slope));
    // front foot: the lowest sole point of the F shoe vs the tread it stands on (drawings 1-2: the next tread + the block; 3: the one it lands on; 4: the next tread above the rear one)
    const fj = [I.joints.heelF, I.joints.toeF], fW = fj.map((j) => [ox + j[0] * H, oy - j[1] * H]), fm = at(m0 + nu + 1), fx = (fW[0][0] + fW[1][0]) / 2, fy = A.stair.lipAt(m0 + nu + 1, fx) - 0.4 * T[m0 + nu + 1].run, fSole = Math.max(fW[0][1], fW[1][1]);
    const S = hallStairSet({ t: 0 }), id = "ph" + p;
    const fig = (extra) => `<g transform="${S.xf.ground}">${drawS({ view: v, x: ox, y: oy, H, pose: { view: v, at: [0, 0] }, id: id + extra })}</g>`;
    const body = S.back + S.mid + fig("a") + S.front + `<clipPath id="hc${p}" clipPathUnits="userSpaceOnUse"><circle cx="${gripW[0]}" cy="${gripW[1]}" r="${0.55 * H}"/></clipPath><g clip-path="url(#hc${p})">${fig("b")}</g>`;
    const marks = `<circle cx="${heelW[0]}" cy="${heelW[1]}" r="5" fill="#e22"/><line x1="${tm.x - 0.5 * H}" y1="${tm.y}" x2="${tm.x + 1.5 * H}" y2="${tm.y}" stroke="#e22" stroke-width="2"/>` +
      `<circle cx="${gripW[0]}" cy="${gripW[1]}" r="6" fill="#1c1"/><line x1="${gripW[0] - 1.2 * H}" y1="${A.rail.at(gripW[0] - 1.2 * H)}" x2="${gripW[0] + 1.2 * H}" y2="${A.rail.at(gripW[0] + 1.2 * H)}" stroke="#1c1" stroke-width="2"/>` +
      `<circle cx="${fW[0][0]}" cy="${fW[0][1]}" r="4" fill="#36d"/><circle cx="${fW[1][0]}" cy="${fW[1][1]}" r="4" fill="#36d"/><line x1="${fx - 0.8 * H}" y1="${fy}" x2="${fx + 0.8 * H}" y2="${fy}" stroke="#36d" stroke-width="2"/>`;
    // window: 5.4 H wide, 7 H tall around the figure
    const wx = ox - 1.3 * H, wy = oy - 6.9 * H, ww = 5.2 * H, wh = 7.3 * H, cx0 = 30 + (p % cols) * (cw + 20), cy0 = Y + Math.floor(p / cols) * (7.3 * 5.2 > 0 ? Math.ceil(7.3 * Hb * kk) + 80 : 0);
    G += `<svg x="${cx0}" y="${cy0}" width="${ww * kk}" height="${wh * kk}" viewBox="${wx} ${wy} ${ww} ${wh}" overflow="hidden"><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="#222"/>${body}<g transform="${S.xf.ground}">${marks}</g></svg>`;
    const hw = ww * kk;
    G += lab(`phase ${p + 1} = ${v}  (cycle ${n + 1}, nu ${nu})`, cx0, cy0 + wh * kk + 24, 20);
    const nums = `grip->rail ${f1(dRail)} px | rear heel->tread ${f1(heelW[1] - tm.y)} px | front sole->tread ${f1(fy - fSole)} px (+ above) | H ${f1(H)}`;
    G += lab(nums, cx0, cy0 + wh * kk + 46, 16);
    log.push(`phase ${p + 1} ${v}: ${nums}; at ${w.at}`);
    SETS.cell = [hw, wh * kk];
  }
  Y += 2 * (SETS.cell[1] + 80) + 20;
  const Ht = Math.ceil(Y + 10);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${G}</svg>`;
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Ht } });
  const tmp = mkdtempSync(`${tmpdir()}/stair-proof-`) + "/p.html";
  writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
  await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.waitForTimeout(500);
  await pg.screenshot({ path: OUT }); await b.close();
  execFileSync("python3", ["-I", "-c", "import cv2,sys; i=cv2.imread(sys.argv[1]); h=int(i.shape[0]*1600/i.shape[1]); cv2.imwrite(sys.argv[2], cv2.resize(i,(1600,h),interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])", OUT, OUT.replace(/\.png$/, ".jpg")]);
  console.log(log.join("\n")); console.log("wrote", OUT, W + "x" + Ht);
}
