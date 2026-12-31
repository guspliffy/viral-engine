// Isla proof sheet: each traced view (B1-b) with its sheet crop above, then the poses the shots need, posed from the rig.
//   node tools/svg2d/lib/folklore/cast/isla-proof.mjs [out.png]   -> /mnt/project-files/base-folklore/kelpie-cast/isla-proof-v6.png (1800 px wide)
// Limb gate: every pose of ACTS goes through armcheck's and legcheck's judge() (the code limbgate.mjs runs) with the arm / leg logs on;
// a pose with a finding is NOT drawn and is named in the console ("LEFT OUT"). The console prints one line per pose with the counts.
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { drawIsla } from "./isla.mjs";
import { loadTraced } from "./traced.mjs";
import { judge as armJudge } from "../../../armcheck.mjs";
import { judge as legJudge, pairJudge } from "../../../legcheck.mjs";

const DIR = "/mnt/project-files/base-folklore", TR = new URL("./trace/isla/", import.meta.url);
const cfg = JSON.parse(readFileSync(new URL("./trace/isla-seeds.json", import.meta.url)));
const head = (v, p) => ({ head: { actor: drawIsla, views: { [v]: p } } });   // her own shock / scream head (p3, p4) on her body
const SHOCK_TQ = head("tq", "p3"), SCREAM_TQ = head("tq", "p4"), SHOCK_FR = head("front", "p3"), SCREAM_FR = head("front", "p4");
// [view, pose, label, flip, look] (deg, y up, + = counter-clockwise; the screen-left arm goes out with a negative angle). POSES.md "Big kids, by shot".
export const ACTS = [
  ["tq", {}, "ring: 3/4 (11)"], ["tq", { head: -8, neck: -3 }, "nods"], ["tq", { mouth: 0.8, head: 3 }, "talks"], ["tq", { blink: 1 }, "blinks"],
  ["tq", { armN: 30, foreN: 30 }, "near arm fwd"], ["profile", {}, "ring: profile (11)"], ["profile", { armN: 25, foreN: 20 }, "profile arm"],
  ["back", {}, "ring: back (11)"], ["back", { head: 8, neck: 3 }, "back, looks"], ["front", { head: 7, neck: 3 }, "front tilt"], ["front", { armN: -30, armF: 30 }, "arms out 30"], ["front", { armN: -18, armF: 18 }, "arms out 18"],
  ["clap", {}, "claps (12)"], ["clap", { head: -6 }, "claps, nod"],
  ["runA", {}, "run A, backs (5, 6)"], ["runA", {}, "run A flipped (5, 6)", -1],
  // run B is not shown: it keeps the sheet's arms (same-side arm and leg), so shots 5, 6 use run A and run A flipped
  ["tq", {}, "tq, shock head (23)", 1, SHOCK_TQ], ["tq", {}, "tq, scream head (27)", 1, SCREAM_TQ], ["front", {}, "front, shock head", 1, SHOCK_FR], ["front", {}, "front, scream head", 1, SCREAM_FR],
];
export function gatePose(view, pose, H = 80, flip = 1, look) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = [];
  const svg = drawIsla({ view, x: 0, y: 0, H, pose: { ground: true, ...pose }, flip, id: "g", look });
  const A = globalThis.__ARMLOG, L = globalThis.__LEGLOG; globalThis.__ARMLOG = globalThis.__LEGLOG = null;
  const F = [];
  for (const a of A) for (const f of armJudge(a)) F.push({ ...f, owner: a.owner });
  for (const g of L) for (const f of legJudge(g)) F.push({ ...f, owner: g.owner });
  for (const f of pairJudge(L)) F.push({ ...f, owner: "pair" });
  return { svg, F, nArms: A.length, nLegs: L.length };
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
  const OUT = process.argv[2] || `${DIR}/kelpie-cast/isla-proof-v6.png`;
  mkdirSync(`${DIR}/kelpie-cast`, { recursive: true });
  const sheet = `file://${DIR}/sheets/kelpie/B1-b-x4.png`;
  const PAPER = "#faede0", INK = "#6a3b2a", W = 1800;
  let g = "", Y = 0;
  const label = (t, x, y, sz = 22) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
  const crop = (v, x, y, s, id) => { const [bx, by, bx1, by1] = cfg.views[v].box, w = (bx1 - bx) * s, h = (by1 - by) * s;
    return { w, h, svg: `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><image href="${sheet}" x="${x - bx * s}" y="${y - by * s}" width="${1536 * s}" height="${1024 * s}"/></g>` }; };
  const coded = (v, x, y, s, id) => { const T = loadTraced(TR, v), head = /^p\d$/.test(v);
    return drawIsla({ view: head ? "close" : v, expr: { p1: "smile", p2: "laugh", p3: "shock", p4: "scream" }[v], x: x + (T.origin[0] / 4) * s, y: y + (T.origin[1] / 4) * s, H: (T.Hpx / 4) * s, id }); };
  function pairRow(title, views, s, gap) {
    g += label(title, 20, Y + 28); Y += 40;
    let X = 20, hMax = 0; const top = Y;
    for (const v of views) { const c = crop(v, X, top, s, "c" + v); g += c.svg; hMax = Math.max(hMax, c.h); X += c.w + gap; }
    g += label("sheet", W - 90, top + 24, 18) + label("coded", W - 90, top + hMax + 36, 18);
    X = 20;
    for (const v of views) { const c = crop(v, X, top, s, "d" + v), T = loadTraced(TR, v), fy = top + hMax + 10 + (T.origin[1] / 4) * s;
      if (!/^p\d$/.test(v)) g += `<line x1="${X}" x2="${X + c.w}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>`;
      g += coded(v, X, top + hMax + 10, s, "k" + v); X += c.w + gap; }
    Y = top + 2 * hMax + 24; g += `<line x1="20" x2="${W - 20}" y1="${Y}" y2="${Y}" stroke="#d8b894" stroke-width="2"/>`;
  }
  const log = [];
  function poseRow(title, list, H, cell) {
    const perRow = Math.floor((W - 20) / cell); let X0 = 10 + cell / 2, n = 0, fy = 0;
    g += label(title, 20, Y + 28); Y += 40; fy = Y + H * 4.4;
    for (const [v, p, t, flip = 1, look] of list) {
      const r = gatePose(v, p, H, flip, look);
      log.push(`${r.F.length ? "FAIL" : "ok  "} ${v}${flip < 0 ? " flipped" : ""}${look ? " +head" : ""} ${JSON.stringify(p)}  arms ${r.nArms} legs ${r.nLegs}${r.F.map((f) => "  " + f.kind + " " + f.owner + " " + f.text).join("")}`);
      if (r.F.length) { console.log("LEFT OUT:", v, JSON.stringify(p), r.F.map((f) => f.kind).join(",")); continue; }
      if (n === perRow) { g += `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>`; Y = fy + 40; fy = Y + H * 4.4; n = 0; }
      g += drawIsla({ view: v, x: X0 + n * cell, y: fy, H, pose: { ground: true, ...p }, flip, id: "a" + log.length, look }) + label(t, X0 + n * cell - cell / 2 + 4, fy + 28, 14); n++;
    }
    g += `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>`; Y = fy + 44;
  }
  pairRow("Turnaround: the sheet (top) and the coded Isla (bottom), same scale", ["front", "tq", "profile", "back"], 2.1, 40);
  pairRow("Key drawings: clap, back runs A and B", ["clap", "runA", "runB"], 1.7, 40);
  pairRow("Heads: smile, laugh, shock, scream", ["p1", "p2", "p3", "p4"], 1.5, 40);
  poseRow("Poses from the rig (every one passed the limb gate)", ACTS, 70, 200);
  poseRow("2x crops (H = 140): armpits (arms out 18 / 30), far cuff + near hand (near arm fwd), tq hem and legs", [["front", { armN: -18, armF: 18 }, "arms out 18 (armpits)"], ["front", { armN: -30, armF: 30 }, "arms out 30 (armpits)"], ["tq", { armN: 30, foreN: 30 }, "near arm fwd (far cuff)"], ["tq", {}, "tq (hem, legs)"]], 140, 440);
  const Ht = Math.ceil(Y + 10);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } });
  const tmp = mkdtempSync(`${tmpdir()}/isla-proof-`) + "/p.html";
  writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
  await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT }); await b.close();
  console.log(log.join("\n")); console.log("wrote", OUT, W + "x" + Ht);
}
