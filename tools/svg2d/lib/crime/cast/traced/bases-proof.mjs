// Crime bases proof sheet: the lean + compact base bodies, traced from the bases sheet and rigged (lean.mjs, compact.mjs).
//   node tools/svg2d/lib/crime/cast/traced/bases-proof.mjs [out.png]   -> /mnt/project-files/videos/old-cartoon/crime-base/bases-traced.png (+ a 1600 px jpg)
//   and the ACTION KEYS page next to it: bases-keys.png (+ 1600 px jpg): every key, the panel crop above and the coded key below at the same scale, the walk
//   phases + a planted stride, head swaps on 4 keys. [--keys-only] skips the turnaround page.
// Rows: 1 turnaround (the sheet above, the coded body below, same scale, lean left / compact right) | 2 rig poses (lean, compact) | 3 look demo
// (look.body w 0.85 / 1.15 and h 0.9 / 1.1, recolour via look.colors, head swap: lean + the Talker's traced head, compact + the Teller's).
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { drawLean, talkerHead, tellerHead, walkPose as walkL } from "./lean.mjs";
import { drawCompact, walkPose as walkC } from "./compact.mjs";
import { loadTraced } from "../../../folklore/cast/traced.mjs";
import { headSkin } from "../heads.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");

const OUT = process.argv.slice(2).find((a) => !a.startsWith("--")) || "/mnt/project-files/videos/old-cartoon/crime-base/bases-traced.png";
const SHEET = "file:///mnt/project-files/base-crime/sheets/ref-C-bases-x4.png";   // linked, not inlined (the x4 sheet is large)
const BASES = {
  lean: { draw: drawLean, dir: new URL("../trace/lean/", import.meta.url), cfg: JSON.parse(readFileSync(new URL("../trace/lean-seeds.json", import.meta.url))) },
  compact: { draw: drawCompact, dir: new URL("../trace/compact/", import.meta.url), cfg: JSON.parse(readFileSync(new URL("../trace/compact-seeds.json", import.meta.url))) },
};
const PAPER = "#fdf1e3", INK = "#4a3228", W = 2400;
let g = "", Y = 0;
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const rule = (y) => `<line x1="20" x2="${W - 20}" y1="${y}" y2="${y}" stroke="#d8b894" stroke-width="2"/>`;

// 1. turnaround: crop = the sheet's view box (x4 px) at s screen px per x4 px; the coded body stands where the sheet drew it
const S = 0.5, VIEWS = ["front", "tq", "profile", "back"];
g += label("Turnaround: the bases sheet (top) and the coded bodies (bottom), same scale. Lean left, compact right.", 30, Y + 36); Y += 56;
let hMax = 0;
for (const [bi, [name, B]] of Object.entries(BASES).entries()) hMax = Math.max(hMax, ...VIEWS.map((v) => (B.cfg.views[v].box[3] - B.cfg.views[v].box[1]) * 4 * S));
for (const [bi, [name, B]] of Object.entries(BASES).entries()) {
  let X = 30 + bi * 1200;
  g += label(name, X, Y + 6, 22);
  for (const v of VIEWS) {
    const [bx, by, bx1, by1] = B.cfg.views[v].box, w = (bx1 - bx) * 4 * S, h = (by1 - by) * 4 * S, T = loadTraced(B.dir, v);
    const id = `${name}${v}`;
    g += `<clipPath id="c${id}"><rect x="${X}" y="${Y + 14}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#c${id})"><image href="${SHEET}" x="${X - bx * 4 * S}" y="${Y + 14 - by * 4 * S}" width="${1536 * 4 * S}" height="${1024 * 4 * S}"/></g>`;
    const top = Y + 14 + hMax + 10, fy = top + T.origin[1] * S;
    g += `<line x1="${X}" x2="${X + w}" y1="${fy}" y2="${fy}" stroke="#d8b894" stroke-width="1.5"/>`;
    g += B.draw({ view: v, x: X + T.origin[0] * S, y: fy, H: T.Hpx * S, id: "k" + id });
    X += w + 24;
  }
}
Y += 14 + 2 * hMax + 40; g += rule(Y);

// 2. rig poses: the sheet's drawing moved by joint angles (angles in degrees, y up, + = counter-clockwise)
const H = 58, CELL = 290, FLOOR = (y) => y + H * 7.8;
const POSES = {
  lean: [
    ["tq", { ground: true }, "rest"],
    ["tq", { ground: true, armN: -80, foreN: -10 }, "arm raised"],
    ["tq", { ground: true, head: 18, neck: 6 }, "head turn"],
    ["tq", { ground: true, thighN: 14, shinN: -4, footN: -10, thighF: -12, shinF: -6, footF: 10, armN: 20, armF: -22 }, "step"],
    ["front", { ground: true, armN: 10, foreN: 70, head: -9, neck: -3 }, "hand to chest"],
    ["profile", { ground: true, armN: 38, foreN: 42, torso: 3 }, "reach"],
    ["front", { ground: true, torso: 7, head: -10, armF: 40, foreF: -20 }, "lean + arm out"],
    ["back", { ground: true, armF: 120, foreF: 15, head: 14 }, "from behind"],
  ],
  compact: [
    ["tq", { ground: true }, "rest"],
    ["tq", { ground: true, armN: -80, foreN: -10 }, "arm raised"],
    ["tq", { ground: true, head: 18, neck: 6 }, "head turn"],
    ["tq", { ground: true, thighN: 14, shinN: -4, footN: -10, thighF: -12, shinF: -6, footF: 10, armN: 20, armF: -22 }, "step"],
    ["front", { ground: true, armN: 10, foreN: 70, head: -9, neck: -3 }, "hand to chest"],
    ["tq", { ground: true, armN: 42, foreN: 38, torso: 3 }, "reach (tq)"],
    ["front", { ground: true, torso: 7, head: -10, armF: 40, foreF: -20 }, "lean + arm out"],
    ["back", { ground: true, armF: 120, foreF: 15, head: 14 }, "from behind"],
  ],
};
g += label("Rig poses on the sheet's drawings (arm raised, head turn, step, hand to chest, reach, lean, from behind)", 30, Y + 40); Y += 56;
for (const [name, B] of Object.entries(BASES)) {
  const fy = FLOOR(Y);
  g += label(name, 20, Y + 18, 20) + `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#d8b894" stroke-width="1.5"/>`;
  POSES[name].forEach(([v, p, t], i) => { g += B.draw({ view: v, x: 150 + i * CELL, y: fy, H, pose: p, id: `${name}p${i}` }) + label(t, 80 + i * CELL, fy + 26, 17); });
  Y = fy + 40;
}
g += rule(Y);

// 3. look demo: body size, recolour, head swap
const LOOKS = {
  lean: [["tq", {}, "sheet look"], ["tq", { body: { w: 0.85 } }, "w 0.85"], ["tq", { body: { w: 1.15 } }, "w 1.15"], ["tq", { body: { h: 0.9 } }, "h 0.9"], ["tq", { body: { h: 1.1 } }, "h 1.1"],
    ["tq", { colors: { jacket: "#3b4f6b", collar: "#e9e4d6", boot: "#2c2420" } }, "recolour"],
    ["tq", { head: talkerHead, colors: { skin: headSkin("talker") } }, "+ Talker head (tq)"], ["front", { head: talkerHead, colors: { skin: headSkin("talker") } }, "front"]],
  compact: [["tq", {}, "sheet look"], ["tq", { body: { w: 0.85 } }, "w 0.85"], ["tq", { body: { w: 1.15 } }, "w 1.15"], ["tq", { body: { h: 0.9 } }, "h 0.9"], ["tq", { body: { h: 1.1 } }, "h 1.1"],
    ["tq", { colors: { vest: "#5f7a58", leg: "#4b4a55", sleeve: "#f0dcc0", boot: "#2c2420" } }, "recolour"],
    ["tq", { head: tellerHead, colors: { skin: headSkin("teller") } }, "+ Teller head (tq)"], ["profile", { head: tellerHead, colors: { skin: headSkin("teller") } }, "profile"]],
};
g += label("Look layer: look.body w 0.85 / 1.15, h 0.9 / 1.1 (the head keeps its size), look.colors recolour, look.head swap (Talker on lean, Teller on compact)", 30, Y + 40); Y += 56;
for (const [name, B] of Object.entries(BASES)) {
  const fy = FLOOR(Y);
  g += label(name, 20, Y + 18, 20) + `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#d8b894" stroke-width="1.5"/>`;
  LOOKS[name].forEach(([v, look, t], i) => { g += B.draw({ view: v, x: 150 + i * CELL, y: fy, H, look, id: `${name}l${i}` }) + label(t, 60 + i * CELL, fy + 26, 17); });
  Y = fy + 40;
}

const KEYS_ONLY = process.argv.includes("--keys-only");
const b = await chromium.launch();
async function shoot(g, W, Ht, out) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
  const pg = await b.newPage({ viewport: { width: W, height: Ht } });
  const tmp = mkdtempSync(`${tmpdir()}/bases-proof-`) + "/p.html";
  writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
  await pg.goto("file://" + tmp, { waitUntil: "load" });
  await pg.waitForTimeout(1200);
  mkdirSync(new URL(".", `file://${out}`).pathname, { recursive: true });
  await pg.screenshot({ path: out });
  await pg.close();
  execFileSync("python3", ["-I", "-c", "import sys\nfrom PIL import Image\nim=Image.open(sys.argv[1]).convert('RGB'); w,h=im.size; im.resize((1600,round(h*1600/w)),Image.LANCZOS).save(sys.argv[2],quality=90)", out, out.replace(/\.png$/, "-1600.jpg")]);
  console.log("wrote", out, W + "x" + Ht);
}
if (!KEYS_ONLY) await shoot(g, W, Math.ceil(Y + 10), OUT);

// ---- page 2: the action keys ----
{
  const KS = 0.2;   // screen px per x4 crop px: the panel crop and the coded key share it (H px = Hpx x KS)
  const KROWS = [
    ["Lean actions (lean-actions-notie.png): stair rail, umbrella, two-hand box carry, envelope give. Set pieces (stair, rail) are the scene's, not drawn.", [["lean", "stair"], ["lean", "umbrella"], ["lean", "carry"], ["lean", "give"]]],
    ["Compact actions (compact-actions.png): kneel low reach (folder), desk rest sit, envelope take (faces left). Shelf, chair, desk and the giver's hand are the scene's.", [["compact", "kneel"], ["compact", "desk"], ["compact", "take"]]],
    ["Lean walk (lean-walk.png): contact, down, passing, up", [["lean", "walk1"], ["lean", "walk2"], ["lean", "walk3"], ["lean", "walk4"]]],
    ["Compact walk (compact-walk.png): contact, down, passing, up", [["compact", "walk1"], ["compact", "walk2"], ["compact", "walk3"], ["compact", "walk4"]]],
  ];
  let kg = "", KY = 0;
  const DRAW = { lean: drawLean, compact: drawCompact };
  const cell = (who, v, X, Y0, extra = {}) => {   // returns [svg, width, height]
    const cfg = JSON.parse(readFileSync(new URL(`../trace/${who}/cfg/${v}.json`, import.meta.url))).views[v], T = loadTraced(BASES[who].dir, v);
    const w = cfg.box[2] * 4 * KS, h = cfg.box[3] * 4 * KS, id = `${who}${v}${extra.tag ?? ""}`;
    const top = `<image href="file:///mnt/project-files/base-crime/sheets/${who}-${v}-x4.png" x="${X}" y="${Y0}" width="${w}" height="${h}"/>`;
    const Y1 = Y0 + h + 8, fy = Y1 + T.origin[1] * KS, ox = X + T.origin[0] * KS;
    const bot = `<rect x="${X}" y="${Y1}" width="${w}" height="${h}" fill="none" stroke="#e8cfae" stroke-width="1"/><line x1="${X}" x2="${X + w}" y1="${fy}" y2="${fy}" stroke="#d8b894" stroke-width="1.5"/>` +
      DRAW[who]({ view: extra.view ?? v, x: ox, y: fy, H: T.Hpx * KS, pose: extra.pose ?? {}, look: extra.look ?? {}, id: "k" + id });
    return [top + bot, w, 2 * h + 8];
  };
  for (const [title, list] of KROWS) {
    kg += label(title, 30, KY + 30, 22); KY += 44;
    let X = 30, hmax = 0;
    for (const [who, v] of list) { const [s_, w, h] = cell(who, v, X, KY); kg += s_ + label(`${who} ${v}`, X, KY - 4, 15); X += w + 30; hmax = Math.max(hmax, h); }
    KY += hmax + 30; kg += rule(KY - 14);
  }
  // planted stride: the four drawings one under the other at their true world x (walkPose(t) with the figure moving step * t * H); the red dot = the planted heel /
  // toe of each drawing, the dashed line is the same world x: the dots sit on it, so a held drawing does not slide
  kg += label("Stride (walkPose): the 4 drawings at their true world x, one stride step (t 0 -> 1). Dot = the planted heel (toe in the up drawing), dashed line = its world x.", 30, KY + 30, 22); KY += 44;
  const SH = 34, ROWH = SH * 7.9;
  let SX = 40, SYmax = 0;
  for (const [who, walk] of [["lean", walkL], ["compact", walkC]]) {
    const D = DRAW[who], x0 = SX + 2.4 * SH, step = walk.step, wc = [0, ...walk.cuts, 1];
    const line = x0 + walk.planted.walk1 * SH;
    kg += label(`${who}: step ${walk.step} H, drawings change at phase ${walk.cuts.map((c) => c.toFixed(2)).join(" / ")}`, SX, KY + 4, 17);
    ["walk1", "walk2", "walk3", "walk4"].forEach((v, k) => {
      const t = k === 0 ? 0 : (wc[k] + wc[k + 1]) / 2, wp = walk(t), fy = KY + 30 + (k + 1) * ROWH;
      kg += `<line x1="${SX}" x2="${SX + 1100}" y1="${fy}" y2="${fy}" stroke="#d8b894" stroke-width="1"/>` +
        D({ view: "walk1", x: x0 + step * t * SH, y: fy, H: SH, pose: { ground: true, view: wp.view, at: wp.at }, id: `st${who}${k}` }) +
        `<line x1="${line}" x2="${line}" y1="${fy - 7 * SH}" y2="${fy + 6}" stroke="#c0392b" stroke-width="1" stroke-dasharray="4 3"/><circle cx="${line}" cy="${fy}" r="3.5" fill="#c0392b"/>` + label(`${v}  t ${t.toFixed(2)}`, SX, fy - 7 * SH + 14, 14);
    });
    SX += 1200; SYmax = 30 + 4 * ROWH + 20;
  }
  const SFY = KY + SYmax - 60;
  KY = SFY + 60; kg += rule(KY - 14);
  // head swaps: the bald head is one part on the head bone, look.head puts another traced head on any key
  kg += label("Head swaps on keys (look.head): Talker on the lean umbrella walk and walk1, Teller on the compact kneel and desk", 30, KY + 30, 22); KY += 44;
  { let X = 30, hmax = 0;
    for (const [who, v, hd, who2] of [["lean", "umbrella", talkerHead, "talker"], ["lean", "walk1", talkerHead, "talker"], ["compact", "kneel", tellerHead, "teller"], ["compact", "desk", tellerHead, "teller"]]) {
      const cfg = JSON.parse(readFileSync(new URL(`../trace/${who}/cfg/${v}.json`, import.meta.url))).views[v], T = loadTraced(BASES[who].dir, v);
      const w = cfg.box[2] * 4 * KS, h = cfg.box[3] * 4 * KS, fy = KY + h * 0 + T.origin[1] * KS;
      kg += `<line x1="${X}" x2="${X + w}" y1="${fy}" y2="${fy}" stroke="#d8b894" stroke-width="1.5"/>` + DRAW[who]({ view: v, x: X + T.origin[0] * KS, y: fy, H: T.Hpx * KS, look: { head: hd, colors: { skin: headSkin(who2) } }, id: `hs${who}${v}` }) + label(`${who} ${v} + ${who2} head`, X, KY - 2, 15);
      X += w + 30; hmax = Math.max(hmax, h);
    }
    KY += hmax + 20; }
  await shoot(kg, 2400, Math.ceil(KY + 10), OUT.replace(/bases-traced\.png$/, "bases-keys.png").replace(/^(?!.*bases-keys)(.*)\.png$/, "$1-keys.png"));
}
await b.close();
