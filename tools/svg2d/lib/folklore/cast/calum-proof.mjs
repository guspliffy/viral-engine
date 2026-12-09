// Calum proof sheet: each traced view (C1) with its sheet crop above, then the poses the shots need, posed from the rig.
//   node tools/svg2d/lib/folklore/cast/calum-proof.mjs [out.png]   -> /mnt/project-files/base-folklore/kelpie-cast/calum-proof-v2.png (1800 px wide) + calum-proof-v2.small.jpg (1200 px)
// Limb gate: every pose of ACTS is drawn with the arm / leg logs on and judged with armcheck's and legcheck's judge() (the same code limbgate.mjs runs);
// a pose with a finding is NOT drawn and is named in the console. Key drawings (sit, clutch, jump, heads) are shown only when their trace file exists
// and their seeds name a sheet box. The same ACTS feed the real limbgate through a scratch board (see the report).
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync, existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { drawCalum, EXPR } from "./calum.mjs";
import { loadTraced } from "./traced.mjs";
import { judge as armJudge } from "../../../armcheck.mjs";
import { judge as legJudge, pairJudge } from "../../../legcheck.mjs";

const DIR = "/mnt/project-files/base-folklore", HERE = new URL("./", import.meta.url);
const TR = new URL("./trace/calum/", import.meta.url);
const cfg = JSON.parse(readFileSync(new URL("./trace/calum-seeds.json", import.meta.url)));
// poses (deg, y up, + = counter-clockwise: the screen-left arm goes OUT with a negative angle, the screen-right arm with a positive one; in the 3/4 and
// profile views "forward" = screen-right = +). Every one is a pose POSES.md "Calum, by shot" needs from the C1 drawings.
export const ACTS = [
  ["tq", { }, "stands (8a, 9, 18)"],
  ["tq", { head: -9, neck: -4 }, "nods (8a, 9)"],
  ["tq", { head: 12, neck: 6 }, "looks up (18)"],
  ["tq", { mouth: 0.8, head: 3 }, "talks"],
  ["tq", { blink: 1 }, "blinks"],
  ["tq", { armN: 35, foreN: 35 }, "near arm forward (reach)"],
  ["tq", { thighN: 22, shinN: -12, thighF: -20, shinF: -4, armN: -12, armF: 12 }, "steps"],
  ["profile", { }, "doorstep, stands (37, 39)"],
  ["profile", { thighN: 28, shinN: -38, thighF: -4, armN: 14, foreN: 10 }, "boot on the step (5, 37)"],
  ["back", { head: 10, neck: 4 }, "looks up, his back (17)"],
  ["back", { at: [0, 0.14], armN: -8, armF: 8 }, "hop, over his shoulder (6)"],
  ["front", { head: 7, neck: 3 }, "front, tilt (30)"],
  ["front", { armF: 8, foreF: 55 }, "front, far arm to the pocket (30)"],
  ["front", { armN: -26, foreN: -14, armF: 26, foreF: 14 }, "arms out (balance)"],
];
export const LIMITS = [   // the bend limits shown on row 3: the biggest the drawing allows cleanly
  ["front", { armN: -40, foreN: -20, armF: 40, foreF: 20 }, "arms out 40"],
  ["front", { armN: -15, foreN: -55 }, "elbow in 55"],
  ["front", { thighN: -22, shinN: -22, thighF: 22, shinF: 0 }, "legs apart 22"],
  ["tq", { thighN: 30, shinN: -30 }, "thigh 30, knee 30"],
  ["profile", { armN: 45, foreN: 40 }, "profile arm 45+40"],
  ["profile", { armN: -35 }, "profile arm back 35"],
  ["back", { thighN: 28, shinN: -35, thighF: -20 }, "back, stride"],
];
const KEYS = [["sit", "sits, pulling the boot (5)"], ["clutch", "clutch, arm in sleeve (33, 37, 39)"], ["jump", "jump, arms up (16)"]];
const HEADS = [["p1", "eager"], ["p2", "shout"], ["p3", "strain"], ["p4", "fear"]];   // C1 row 3, the sheet's order; expr names in calum-rig.mjs EXPR
// key drawings and heads posed from the rig (static keys: the head nods / turns on the neck, blink; no limbs are rigged, so nothing reaches the limb gate)
export const KEYPOSES = [["sit", { ground: true, head: 8, neck: 3 }, "sit, head up"], ["sit", { ground: true, blink: 1 }, "sit, blink"],
  ["clutch", { ground: true, head: -7, neck: -3 }, "clutch, head down"], ["clutch", { ground: true, head: 8, neck: 4 }, "clutch, looks up"],
  ["jump", { ground: true, head: 6, neck: 2 }, "jump, head up"], ["jump", { ground: true, blink: 1 }, "jump, blink"]];

// run one pose through the limb gate: findings [{kind, text, owner}] + counts
export function gatePose(view, pose, H = 90) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = [];
  const svg = drawCalum({ view, x: 0, y: 0, H, pose: { ground: true, ...pose }, id: "g" });
  const A = globalThis.__ARMLOG, L = globalThis.__LEGLOG; globalThis.__ARMLOG = globalThis.__LEGLOG = null;
  const F = [];
  for (const a of A) for (const f of armJudge(a)) F.push({ ...f, owner: a.owner });
  for (const g of L) for (const f of legJudge(g)) F.push({ ...f, owner: g.owner });
  for (const f of pairJudge(L)) F.push({ ...f, owner: "pair" });
  return { svg, F, nArms: A.length, nLegs: L.length, A, L };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
  const OUT = process.argv[2] || `${DIR}/kelpie-cast/calum-proof-v2.png`;
  mkdirSync(`${DIR}/kelpie-cast`, { recursive: true });
  const sheet = `file://${DIR}/sheets/kelpie/C1-x4.png`;   // 6144 x 4096, linked
  const PAPER = "#faede0", INK = "#6a3b2a", W = 1800;
  let g = "", Y = 0;
  const label = (t, x, y, sz = 22) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
  const crop = (v, x, y, s, id) => { const [bx, by, bx1, by1] = cfg.views[v].box, w = (bx1 - bx) * s, h = (by1 - by) * s;
    return { w, h, svg: `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><image href="${sheet}" x="${x - bx * s}" y="${y - by * s}" width="${1536 * s}" height="${1024 * s}"/></g>` }; };
  const coded = (v, x, y, s, id) => { const T = loadTraced(TR, v), isHead = /^p\d$/.test(v);   // close-up heads: drawn as "close" + their expr
    return drawCalum({ view: isHead ? "close" : v, expr: Object.keys(EXPR).find((k) => EXPR[k] === v), x: x + (T.origin[0] / 4) * s, y: y + (T.origin[1] / 4) * s, H: (T.Hpx / 4) * s, id }); };
  const have = (v) => existsSync(new URL(`${v}.json.gz`, TR)) && cfg.views[v]?.box;
  function pairRow(title, views, s, gap) {
    views = views.filter(have); if (!views.length) return;
    g += label(title, 20, Y + 28); Y += 40;
    let X = 20, hMax = 0; const top = Y;
    for (const v of views) { const c = crop(v, X, top, s, "c" + v); g += c.svg; hMax = Math.max(hMax, c.h); X += c.w + gap; }
    g += label("sheet", W - 90, top + 24, 18) + label("coded", W - 90, top + hMax + 36, 18);
    X = 20;
    for (const v of views) { const c = crop(v, X, top, s, "d" + v), T = loadTraced(TR, v), fy = top + hMax + 10 + (T.origin[1] / 4) * s;
      g += `<line x1="${X}" x2="${X + c.w}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>` + coded(v, X, top + hMax + 10, s, "k" + v); X += c.w + gap; }
    Y = top + 2 * hMax + 24; g += `<line x1="20" x2="${W - 20}" y1="${Y}" y2="${Y}" stroke="#d8b894" stroke-width="2"/>`;
  }
  const log = [];
  function poseRow(title, list, H, cell) {
    g += label(title, 20, Y + 28); Y += 40; const fy = Y + H * 3.9; let n = 0, X = cell / 2 + 10;
    for (const [v, p, t] of list) {
      const r = gatePose(v, p, H);
      log.push(`${r.F.length ? "FAIL" : "ok  "} ${v} ${JSON.stringify(p)}  arms ${r.nArms} legs ${r.nLegs}${r.F.map((f) => "  " + f.kind + " " + f.owner + " " + f.text).join("")}`);
      if (r.F.length) { console.log("LEFT OUT:", v, JSON.stringify(p), r.F.map((f) => f.kind).join(",")); continue; }
      g += drawCalum({ view: v, x: X, y: fy, H, pose: { ground: true, ...p }, id: "a" + log.length }) + label(t, X - cell / 2 + 4, fy + 28, 14); X += cell; n++;
    }
    g += `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>`; Y = fy + 44;
  }
  pairRow("Turnaround: the sheet (top) and the coded Calum (bottom), same scale", ["front", "tq", "profile", "back"], 1.75, 30);
  pairRow("Key drawings from the sheet (static: body = the drawing, head turns)", KEYS.map((k) => k[0]), 1.5, 30);
  pairRow("Close-up heads: eager, shout, strain (teeth), fear", HEADS.map((k) => k[0]), 1.75, 30);
  poseRow("Poses from the rig (every one passed the limb gate)", ACTS.slice(0, 7), 100, 240);
  poseRow("Poses from the rig, continued", ACTS.slice(7), 100, 240);
  poseRow("Bend limits: the biggest the drawing allows cleanly", LIMITS, 100, 240);
  poseRow("Key drawings posed (static: head nods / turns on the neck, blink; limbs not rigged)", KEYPOSES, 100, 240);
  { g += label("Close-up heads posed (head / neck turn)", 20, Y + 28); Y += 40; const HH = 100, CELL = 190; let n = 0, fy = Y + HH * 1.55;
    for (const [v, e] of HEADS) for (const [p, t] of [[{}, "rest"], [{ head: 10, neck: 5 }, "turn +"], [{ head: -10, neck: -5 }, "turn -"]]) { if (!have(v)) continue;
      if (n && n % 9 === 0) { Y = fy + 34; fy = Y + HH * 1.55; }
      const X = 100 + (n % 9) * CELL; n++;
      g += drawCalum({ view: "close", expr: e, x: X, y: fy, H: HH, pose: p, id: "h" + e + n }) + label(e + " " + t, X - 70, fy + 22, 13); }
    Y = fy + 40; }
  const Ht = Math.ceil(Y + 10);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } });
  const tmp = mkdtempSync(`${tmpdir()}/calum-proof-`) + "/p.html";
  writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
  await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT });
  await pg.setViewportSize({ width: W, height: Ht }); await b.close();
  { const { spawnSync } = await import("node:child_process"); spawnSync("python3", ["-c", `import cv2;i=cv2.imread("${OUT}");s=1200/max(i.shape[:2]) if max(i.shape[:2])>1200 else 1;cv2.imwrite("${OUT.replace(/\.png$/, ".small.jpg")}",cv2.resize(i,None,fx=s,fy=s,interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,88])`]); }
  console.log(log.join("\n")); console.log("wrote", OUT, W + "x" + Ht);
}
