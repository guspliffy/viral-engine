// Mama in her shawl (sheet M1): each traced view with its sheet crop above, then the poses POSES.md "Mama, by shot" needs, posed from the rig.
//   node tools/svg2d/lib/folklore/cast/mama-shawl-proof.mjs [out.png]   -> /mnt/project-files/base-folklore/kelpie-cast/mama-shawl-proof-v5.png (1800 px wide)
// Limb gate: every pose of ACTS is drawn with the arm / leg logs on and judged with armcheck's and legcheck's judge() (the code limbgate.mjs runs);
// a pose with a finding is NOT drawn and is named in the console. The same ACTS feed the real limbgate through a scratch board (see the report).
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync, existsSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { pathToFileURL } from "node:url";
import { drawMamaShawl as drawCalum } from "./mama-shawl.mjs";
import { loadTraced } from "./traced.mjs";
import { judge as armJudge } from "../../../armcheck.mjs";
import { judge as legJudge, pairJudge } from "../../../legcheck.mjs";

const DIR = "/mnt/project-files/base-folklore", HERE = new URL("./", import.meta.url);
const TR = new URL("./trace/mama-shawl/", import.meta.url);
const cfg = JSON.parse(readFileSync(new URL("./trace/mama-shawl-seeds.json", import.meta.url)));
// poses (deg, y up, + = counter-clockwise), the ones POSES.md "Mama, by shot" needs from the M1 drawings
// 4th entry = the head (mama-shawl.mjs EXPR_DEFAULT: tq worried, back smile, kneel / mouth / embrace M1's own head): Fable 9 Dec
export const ACTS = [
  ["tq", { }, "stands (37)"],
  ["tq", { head: 8, neck: 4 }, "in the door, looks past him, up (37)"],
  ["tq", { head: -9, neck: -5 }, "looks down (39)"],
  ["tq", { mouth: 0.8, head: 3 }, "talks", "smile"],
  ["tq", { blink: 1 }, "blinks", "smile"],
  ["tq", { head: -16, neck: -8, torso: -4 }, "turns inside (9), start", "smile"],
  ["back", { head: 10, neck: 4 }, "turns inside (9), end"],
  // "over her shoulder (40)" (back, head -14) is dropped (Fable 9 Dec, fix 1): the sheet M1 draws no turned head from the back, and the rig only tilts the bun, so it was the plain back view
  ["kneel", { }, "kneels, buttons (8a)"],
  ["kneel", { head: -7, neck: -3 }, "kneels, looks at the button (8a)"],
  ["kneel", { head: 6, neck: 3 }, "kneels, looks up (8a)", "worried"],
  ["mouth", { }, "hand to mouth (38)"],
  ["mouth", { head: 5, neck: 2 }, "hand to mouth, head up (38)"],
  ["embrace", { }, "arm round the child (39)"],
  ["embrace", { head: -8, neck: -4 }, "stares down the hill (39)"],
];
// run one pose through the limb gate: findings [{kind, text, owner}] + counts
export function gatePose(view, pose, H = 90, expr) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = [];
  const svg = drawCalum({ view, x: 0, y: 0, H, pose: { ...(view === "kneel" ? {} : { ground: true }), ...pose }, id: "g", expr });
  const A = globalThis.__ARMLOG, L = globalThis.__LEGLOG; globalThis.__ARMLOG = globalThis.__LEGLOG = null;
  const F = [];
  for (const a of A) for (const f of armJudge(a)) F.push({ ...f, owner: a.owner });
  for (const g of L) for (const f of legJudge(g)) F.push({ ...f, owner: g.owner });
  for (const f of pairJudge(L)) F.push({ ...f, owner: "pair" });
  return { svg, F, nArms: A.length, nLegs: L.length, A, L };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
  const OUT = process.argv[2] || `${DIR}/kelpie-cast/mama-shawl-proof-v5.png`;
  mkdirSync(`${DIR}/kelpie-cast`, { recursive: true });
  const sheet = `file://${DIR}/sheets/kelpie/M1-x4.png`;   // 6144 x 4096, linked
  const PAPER = "#faede0", INK = "#6a3b2a", W = 1800;
  let g = "", Y = 0;
  const label = (t, x, y, sz = 22) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
  const crop = (v, x, y, s, id) => { const [bx, by, bx1, by1] = cfg.views[v].box, w = (bx1 - bx) * s, h = (by1 - by) * s;
    return { w, h, svg: `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><image href="${sheet}" x="${x - bx * s}" y="${y - by * s}" width="${1536 * s}" height="${1024 * s}"/></g>` }; };
  const coded = (v, x, y, s, id) => { const T = loadTraced(TR, v);
    return drawCalum({ view: v, x: x + (T.origin[0] / 4) * s, y: y + (T.origin[1] / 4) * s, H: (T.Hpx / 4) * s, id }); };
  const have = (v) => existsSync(new URL(`${v}.json.gz`, TR)) && cfg.views[v]?.box;
  function pairRow(title, views, s, gap) {
    views = views.filter(have); if (!views.length) return;
    g += label(title, 20, Y + 28); Y += 40;
    let X = 20, hMax = 0; const top = Y;
    for (const v of views) { const c = crop(v, X, top, s, "c" + v); g += c.svg; hMax = Math.max(hMax, c.h); X += c.w + gap; }
    g += label("sheet", W - 90, top + 24, 18) + label("coded", W - 90, top + hMax + 36, 18);
    X = 20;
    for (const v of views) { const c = crop(v, X, top, s, "d" + v), T = loadTraced(TR, v), fy = top + hMax + 10 + (T.origin[1] / 4) * s;
      g += (v === "kneel" ? "" : `<line x1="${X}" x2="${X + c.w}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>`) + coded(v, X, top + hMax + 10, s, "k" + v); X += c.w + gap; }
    Y = top + 2 * hMax + 24; g += `<line x1="20" x2="${W - 20}" y1="${Y}" y2="${Y}" stroke="#d8b894" stroke-width="2"/>`;
  }
  const log = [];
  const below = (v, H) => { const T = loadTraced(TR, v), b = cfg.views[v].box; return v === "kneel" ? ((b[3] - b[1]) * 4 - T.origin[1]) / T.Hpx * H : 0; };   // kneel: origin = chin, floor below it
  function poseRow(title, list, H, cell) {
    g += label(title, 20, Y + 28); Y += 40; const fy = Y + H * 5.9; let n = 0, X = cell / 2 + 10;
    for (const [v, p, t, ex] of list) {
      const r = gatePose(v, p, H, ex);
      log.push(`${r.F.length ? "FAIL" : "ok  "} ${v} ${JSON.stringify(p)}  arms ${r.nArms} legs ${r.nLegs}${r.F.map((f) => "  " + f.kind + " " + f.owner + " " + f.text).join("")}`);
      if (r.F.length) { console.log("LEFT OUT:", v, JSON.stringify(p), r.F.map((f) => f.kind).join(",")); continue; }
      g += drawCalum({ view: v, x: X, y: fy - below(v, H), H, pose: { ...(v === "kneel" ? {} : { ground: true }), ...p }, id: "a" + log.length, expr: ex }) + label(t, X - cell / 2 + 4, fy + 28, 14); X += cell; n++;
    }
    g += `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>`; Y = fy + 44;
  }
  pairRow("M1: the sheet (top) and the coded Mama in her shawl (bottom), same scale", ["tq", "back", "kneel", "mouth", "embrace"], 1.12, 25);
  poseRow("Poses from the rig (every one passed the limb gate)", ACTS.slice(0, 8), 56, 224);
  poseRow("Poses from the rig, continued", ACTS.slice(8), 56, 224);
  poseRow("2x crops (H 112, twice the row above): kneel 8a with the sheet's own tipped head and brows, the back view with its bun and neck", [["kneel", {}, "kneels, buttons (8a), 2x"], ["kneel", { head: -7, neck: -3 }, "kneels, looks at the button (8a), 2x"], ["back", { }, "back, 2x"], ["back", { head: 10, neck: 4 }, "turns inside (9), end, 2x"]], 112, 440);
  const Ht = Math.ceil(Y + 10);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } });
  const tmp = mkdtempSync(`${tmpdir()}/mama-shawl-proof-`) + "/p.html";
  writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
  await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT }); await b.close();
  console.log(log.join("\n")); console.log("wrote", OUT, W + "x" + Ht);
}
