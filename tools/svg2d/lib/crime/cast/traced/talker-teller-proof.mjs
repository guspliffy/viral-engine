// Talker + Teller proof sheet: each model sheet next to the traced + rigged figure at the same scale.
//   node tools/svg2d/lib/crime/cast/traced/talker-teller-proof.mjs [out.png]
//   -> /mnt/project-files/videos/old-cartoon/crime-base/talker-teller-traced.png (+ a 1600-px-wide jpg next to it)
//   and the KEYS page talker-teller-keys.png (+ jpg): every Codex action key and walk phase (panel crop above, ours below, same scale), the 8 walk phases in sequence with the planted
//   shoe marked, and the Talker's give meeting the Teller's take on one envelope. (second argument: the keys page path)
// Per figure: turnaround (sheet above, coded below) | action keys | the four expression heads | walk phases + acting on the rig (blink, talk, look down, head tilt).
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { drawTalker, walkKeyPose as talkerWalk, walkPose as T4, armSwing as swT, keyAnchors as kaT, carryWalkPose } from "./talker.mjs";
const tel = await import("./teller.mjs").catch(() => null);
const drawTeller = tel?.drawTeller, tellerWalk = tel?.walkKeyPose;
import { loadTraced } from "../../../folklore/cast/traced.mjs";
const require = createRequire("/home/user/viral-engine/x.js");
const { chromium } = require("playwright");
const OUT = process.argv[2] || "/mnt/project-files/videos/old-cartoon/crime-base/talker-teller-traced.png";
const TR = new URL("../trace/", import.meta.url), SHEETS = "/mnt/project-files/base-folklore/sheets";
const PAPER = "#fdf0e2", INK = "#4a2c20";
const W = 2400; let g = "", Y = 0;
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const FIG = {
  talker: { name: "Talker", draw: drawTalker, walk: talkerWalk, sheet: `file://${SHEETS}/crime-talker-sheet-x4.png`, body: "talker-body", heads: "talker-seeds.json", turn: ["front", "tq", "profile", "back"], keys: ["walk", "sit", "gesture"], close: ["neutral", "amused", "concerned", "speaking"] },
  teller: { name: "Teller", draw: drawTeller, walk: tellerWalk, sheet: `file://${SHEETS}/crime-teller-sheet-x4.png`, body: "teller-body", heads: "teller-seeds.json", turn: ["front", "tq", "profile", "back"], keys: ["walk", "sit", "gesture"], close: ["neutral", "amused", "concerned", "speaking"] },
};
if (!tel) delete FIG.teller;
for (const k of Object.keys(FIG)) {
  const F = FIG[k]; F.cfg = JSON.parse(readFileSync(new URL(`${F.body}-seeds.json`, TR))); F.hcfg = JSON.parse(readFileSync(new URL(F.heads, TR)));
  F.dir = new URL(`${F.body}/`, TR);
}
const boxOf = (F, v) => (F.cfg.views[v] ?? F.hcfg.views[v]).box;
const crop = (F, v, x, y, s, id) => { const [bx, by, bx1, by1] = boxOf(F, v), w = (bx1 - bx) * s, h = (by1 - by) * s;
  return { w, h, svg: `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><image href="${F.sheet}" x="${x - bx * s}" y="${y - by * s}" width="${1536 * s}" height="${1024 * s}"/></g>` }; };
const coded = (F, v, x, y, s, id) => { const T = loadTraced(F.dir, v), isClose = F.close.includes(v);
  return F.draw({ view: isClose ? "close" : v, expr: isClose ? v : undefined, x: x + (T.origin[0] / 4) * s, y: y + (T.origin[1] / 4) * s, H: (T.Hpx / 4) * s, pose: {}, id }); };
function pairRow(F, title, views, s, gap) {
  g += label(title, 30, Y + 40); Y += 60;
  let X = 30, hMax = 0; const top = Y;
  for (const v of views) { const c = crop(F, v, X, top, s, "c" + F.name + v); g += c.svg; hMax = Math.max(hMax, c.h); X += c.w + gap; }
  g += label("sheet", W - 130, top + 30, 20) + label("coded", W - 130, top + hMax + 40, 20);
  X = 30;
  for (const v of views) { const c = crop(F, v, X, top, s, "d" + F.name + v), T = loadTraced(F.dir, v);
    if (!F.close.includes(v)) g += `<line x1="${X}" x2="${X + c.w}" y1="${top + hMax + 10 + (T.origin[1] / 4) * s}" y2="${top + hMax + 10 + (T.origin[1] / 4) * s}" stroke="#b99779" stroke-width="2.5"/>`;
    g += coded(F, v, X, top + hMax + 10, s, "k" + F.name + v); X += c.w + gap; }
  Y = top + 2 * hMax + 30;
  g += `<line x1="20" x2="${W - 20}" y1="${Y}" y2="${Y}" stroke="#d8b894" stroke-width="2"/>`;
}
for (const k of Object.keys(FIG)) {
  const F = FIG[k];
  pairRow(F, `${F.name} turnaround: the sheet (top) and the coded ${F.name} (bottom), same scale`, F.turn, 1.6, 200);
  pairRow(F, `${F.name} action keys from the sheet (walk, sit, gesture)`, F.keys, 2.0, 160);
  pairRow(F, `${F.name} expressions: the sheet's four heads`, F.close, 2.1, 120);
  g += label(`${F.name} walk key held (the 4-key walk comes from the Codex panel) and acting on the rig: blink, talk, look down, head tilt`, 30, Y + 40); Y += 60;
  { const H = 62, fy = Y + H * 7.0;
    for (let i = 0; i < 4; i++) g += F.draw({ view: "walk", x: 140 + i * 230, y: fy, H, pose: F.walk(i / 4), id: F.name + "w" + i }) + label("walk " + i / 4, 90 + i * 230, fy + 30, 18);
    const acts = [["tq", { ground: true, blink: 1 }, "blink"], ["tq", { ground: true, mouth: 0.8, head: 3 }, "talk"], ["tq", { ground: true, neck: -8, head: -12, torso: -3 }, "look down"], ["front", { ground: true, head: 7, neck: 3 }, "tilt"]];
    acts.forEach(([v, p, t], i) => { const x = 1180 + i * 290; g += F.draw({ view: v, x, y: fy, H, pose: p, id: F.name + "a" + i }) + label(t, x - 50, fy + 30, 18); });
    g += `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>`; Y = fy + 50; }
  g += `<line x1="10" x2="${W - 10}" y1="${Y}" y2="${Y}" stroke="#a07050" stroke-width="4"/>`; Y += 10;
}
const Ht = Math.ceil(Y + 10);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/tt-proof-`) + "/p.html";
writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" });
await pg.screenshot({ path: OUT });
await b.close();
execFileSync("python3", ["-I", "-c", "import cv2,sys; i=cv2.imread(sys.argv[1]); h=int(i.shape[0]*1600/i.shape[1]); cv2.imwrite(sys.argv[2], cv2.resize(i,(1600,h),interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])", OUT, OUT.replace(/\.png$/, ".jpg")]);
console.log("wrote", OUT, W + "x" + Ht);
await keysPage(process.argv[3] || OUT.replace(/talker-teller-traced\.png$/, "talker-teller-keys.png"));

// ---------------- the KEYS page ----------------
async function keysPage(OUT2) {
  const { drawTeller: dTel, walkPose: T4l, armSwing: swL, keyAnchors: kaL, umbrellaWalkPose } = await import("./teller.mjs");
  const gen = await import("node:fs").then((m) => m.readFileSync(new URL("../trace/talker-teller-gen.py", import.meta.url), "utf8"));
  // crop boxes (panel px) from the generator's CROPS table
  const CR = {}; for (const m of gen.matchAll(/"(\w+)": \("([\w-]+\.png)", \[(\d+), (\d+), (\d+), (\d+)\]\)/g)) (CR[m[2]] ??= {})[m[1]] = m.slice(3, 7).map(Number);
  const PAN = { talker: { kneel: "talker-actions.png", desk: "talker-actions.png", carry: "talker-actions.png", give: "talker-actions.png", walk1: "talker-walk.png", walk2: "talker-walk.png", walk3: "talker-walk.png", walk4: "talker-walk.png", carry1: "talker-carry-walk.png", carry2: "talker-carry-walk.png", carry3: "talker-carry-walk.png", carry4: "talker-carry-walk.png" },
    teller: { stair: "teller-actions-1.png", kneel: "teller-actions-1.png", umbrella: "teller-actions-1.png", desk: "teller-actions-2.png", carry: "teller-actions-2.png", take: "teller-actions-2.png", walk1: "teller-walk.png", walk2: "teller-walk.png", walk3: "teller-walk.png", walk4: "teller-walk.png", umbrella1: "teller-umbrella-walk.png", umbrella2: "teller-umbrella-walk.png", umbrella3: "teller-umbrella-walk.png", umbrella4: "teller-umbrella-walk.png",
      stair1: "teller-stair-climb-2.png", stair2: "teller-stair-climb-2.png", stair3: "teller-stair-climb-2.png", stair4: "teller-stair-climb-2.png" } };
  const PSIZE = { "talker-actions.png": [2172, 724], "talker-walk.png": [1774, 887], "teller-actions-1.png": [1536, 1024], "teller-actions-2.png": [1774, 887], "teller-walk.png": [1536, 1024], "talker-carry-walk.png": [1536, 1024], "teller-umbrella-walk.png": [2172, 724], "teller-stair-climb-2.png": [1536, 1024] };
  const P = "/mnt/project-files/base-crime/codex/out/";
  const FG = { talker: { name: "Talker", draw: drawTalker, dir: new URL("../trace/talker-body/", import.meta.url) }, teller: { name: "Teller", draw: dTel, dir: new URL("../trace/teller-body/", import.meta.url) } };
  const Wd = 2400; let G = "", y0 = 0;
  const lab = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
  function keyRow(who, title, views, s, gap) {
    const F = FG[who]; G += lab(title, 30, y0 + 36); y0 += 52;
    let X = 30, hMax = 0; const top = y0, items = [];
    for (const v of views) { const pn = PAN[who][v], [bx, by, bx1, by1] = CR[pn][v], w = (bx1 - bx) * s, h = (by1 - by) * s; items.push({ v, pn, bx, by, w, h, X }); hMax = Math.max(hMax, h); X += w + gap; }
    for (const it of items) { const [pw, ph] = PSIZE[it.pn];
      G += `<clipPath id="pc${who}${it.v}"><rect x="${it.X}" y="${top}" width="${it.w}" height="${it.h}"/></clipPath><g clip-path="url(#pc${who}${it.v})"><image href="file://${P}${it.pn}" x="${it.X - it.bx * s}" y="${top - it.by * s}" width="${pw * s}" height="${ph * s}"/></g>`;
      const T = loadTraced(F.dir, it.v), oy = top + hMax + 14;
      G += `<rect x="${it.X}" y="${oy}" width="${it.w}" height="${it.h}" fill="none" stroke="#e6cdb4" stroke-width="1"/>`;
      G += F.draw({ view: it.v, x: it.X + (T.origin[0] / 4) * s, y: oy + (T.origin[1] / 4) * s, H: (T.Hpx / 4) * s, pose: {}, id: `kp${who}${it.v}` });
      G += lab(it.v, it.X + 4, oy + it.h - 6, 18); }
    G += lab("panel", Wd - 100, top + 24, 18) + lab("coded", Wd - 100, top + hMax + 40, 18);
    y0 = top + 2 * hMax + 40; G += `<line x1="20" x2="${Wd - 20}" y1="${y0 - 14}" y2="${y0 - 14}" stroke="#d8b894" stroke-width="2"/>`;
  }
  keyRow("talker", "Talker action keys (talker-actions.png): kneel low reach, desk rest, two-hand carry, envelope give. Panel crop above, coded below, same scale", ["kneel", "desk", "carry", "give"], 1.1, 40);
  keyRow("talker", "Talker walk phases (talker-walk.png): contact, down, passing, up", ["walk1", "walk2", "walk3", "walk4"], 1.1, 60);
  keyRow("teller", "Teller action keys 1 (teller-actions-1.png): stair rail climb, kneel low reach at a shelf, umbrella walk (set pieces are the scene's: not drawn)", ["stair", "kneel", "umbrella"], 1.0, 80);
  keyRow("teller", "Teller action keys 2 (teller-actions-2.png): desk rest, box carry, envelope take (the stranger's hand is the scene's)", ["desk", "carry", "take"], 1.0, 80);
  keyRow("teller", "Teller walk phases (teller-walk.png): contact, down, passing, up", ["walk1", "walk2", "walk3", "walk4"], 1.1, 60);
  keyRow("talker", "Talker box carry walk (talker-carry-walk.png, round 2): contact, down, passing, up. Panel crop above, coded below (box + hands are parts of the drawing)", ["carry1", "carry2", "carry3", "carry4"], 1.0, 60);
  keyRow("teller", "Teller umbrella walk (teller-umbrella-walk.png, round 2): contact, down, passing, up. The umbrella is a part; the far hand holds the handle, the near arm swings", ["umbrella1", "umbrella2", "umbrella3", "umbrella4"], 0.9, 60);
  // the 8 phases in sequence, planted shoe marked: the scene moves x by step*t*H, `at` keeps the planted shoe still while its drawing is held
  const PHASES = [["talker", "walk", T4, swT, kaT, { walk1: "heelF", walk2: "heelF", walk3: "heelN", walk4: "toeN" }, "walk1"], ["teller", "walk", T4l, swL, kaL, { walk1: "heelF", walk2: "heelF", walk3: "heelN", walk4: "toeN" }, "walk1"],
    ["talker", "box carry (carry1..4)", carryWalkPose, () => ({}), kaT, { carry1: "heelF", carry2: "heelF", carry3: "heelN", carry4: "toeN" }, "carry1"],
    ["teller", "umbrella walk (umbrella1..4)", umbrellaWalkPose, () => ({}), kaL, { umbrella1: "heelF", umbrella2: "heelF", umbrella3: "heelN", umbrella4: "toeN" }, "umbrella1"]];
  for (const [who, nm, walk, sw, ka, PJ, v1] of PHASES) {
    const F = FG[who];
    G += lab(`${F.name} ${nm}: the 8 phases in sequence (two steps: drawings 1-4 twice, arms swap over the second step where they swing). x moves by step*t*H = ${walk.step.toFixed(2)} H per step; the planted heel / toe is marked and must not slide while a drawing is held`, 30, y0 + 36); y0 += 60;
    const H = nm.startsWith("umbrella") ? 50 : 66, fy = y0 + H * 7.4, xs = 150, col = 290;
    for (let i = 0; i < 8; i++) {
      const cu = [0, ...walk.cuts, 1], hs = i % 4, t = Math.floor(i / 4) + (cu[hs] + cu[hs + 1]) / 2, w = walk(t), pose = { ground: true, view: w.view, at: w.at, ...sw(t) }, x = xs + i * col;
      const k = ka(w.view), px = x + (w.at[0] + w.phase * 0 + k.joints[PJ[w.view]][0]) * H;
      G += F.draw({ view: v1, x, y: fy, H, pose, id: `ws${who}${nm.slice(0, 3)}${i}` });
      G += `<line x1="${px}" x2="${px}" y1="${fy - 60}" y2="${fy + 26}" stroke="#d33" stroke-width="2"/>` + lab(`phase ${i + 1} = ${w.view}`, x - 60, fy + 52, 18);
    }
    G += `<line x1="20" x2="${Wd - 20}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>`; y0 = fy + 70;
    G += `<line x1="20" x2="${Wd - 20}" y1="${y0 - 14}" y2="${y0 - 14}" stroke="#d8b894" stroke-width="2"/>`;
  }
  // give / take on one envelope: the Talker faces right, the Teller (flip -1) faces left; her envelope end meets his
  { G += lab("The handoff: Talker give (facing right) + Teller take (flip -1, facing left) on one envelope; the two envelopes are the same object drawn by both keys (anchors: give.grip / freeEnd, take.freeEnd / grip)", 30, y0 + 36); y0 += 60;
    const H = 90, fy = y0 + H * 7.2, gk = kaT("give"), tk = kaL("take"), gm = [(gk.anchors.grip[0] + gk.anchors.freeEnd[0]) / 2, (gk.anchors.grip[1] + gk.anchors.freeEnd[1]) / 2];
    const tm = [(tk.anchors.grip[0] + tk.anchors.freeEnd[0]) / 2, (tk.anchors.grip[1] + tk.anchors.freeEnd[1]) / 2];
    const xT = 200, xL = xT + (gm[0] + tm[0]) * H;   // her flipped x' = xL - tm[0]*H must equal xT + gm[0]*H  ->  xL = xT + (gm[0] + tm[0]) * H
    G += dTel({ view: "take", x: xL, y: fy, H, pose: { ground: true }, flip: -1, id: "hoL" }) + drawTalker({ view: "give", x: xT, y: fy, H, pose: { ground: true }, id: "hoT" });
    G += `<line x1="20" x2="${Wd - 20}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>`;
    const mk = (a, ox, fl) => `<circle cx="${ox + fl * a[0] * H}" cy="${fy - a[1] * H}" r="5" fill="#d33"/>`;
    G += mk(gk.anchors.grip, xT, 1) + mk(gk.anchors.freeEnd, xT, 1) + mk(tk.anchors.grip, xL, -1) + mk(tk.anchors.freeEnd, xL, -1);
    G += lab("red dots: both envelope ends of both keys (they should meet in pairs)", 30, fy + 50, 20); y0 = fy + 80; }
  const Ht2 = Math.ceil(y0 + 10);
  const svg2 = `<svg xmlns="http://www.w3.org/2000/svg" width="${Wd}" height="${Ht2}" viewBox="0 0 ${Wd} ${Ht2}"><rect width="${Wd}" height="${Ht2}" fill="${PAPER}"/>${G}</svg>`;
  const b2 = await chromium.launch(); const pg2 = await b2.newPage({ viewport: { width: Wd, height: Ht2 } });
  const tmp2 = mkdtempSync(`${tmpdir()}/tt-keys-`) + "/p.html"; writeFileSync(tmp2, `<body style="margin:0">${svg2}</body>`);
  await pg2.goto("file://" + tmp2, { waitUntil: "load" }); await pg2.screenshot({ path: OUT2 }); await b2.close();
  execFileSync("python3", ["-I", "-c", "import cv2,sys; i=cv2.imread(sys.argv[1]); h=int(i.shape[0]*1600/i.shape[1]); cv2.imwrite(sys.argv[2], cv2.resize(i,(1600,h),interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 90])", OUT2, OUT2.replace(/\.png$/, ".jpg")]);
  console.log("wrote", OUT2, Wd + "x" + Ht2);
}
