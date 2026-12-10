// Boy K proof sheet: each traced head (B3) with its sheet crop above, then the boy on Isla's body (head swap) in her views and seats.
//   node tools/svg2d/lib/folklore/cast/boyk-proof.mjs [out.png]   -> /mnt/project-files/base-folklore/kelpie-cast/boyk-proof-v5.png (1800 px wide)
// Body poses go through the arm / leg limb gate (armcheck + legcheck judge); a pose with a finding is NOT drawn and is named ("LEFT OUT").
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { drawBoyK, boykOn } from "./boyk.mjs";
import { loadTraced } from "./traced.mjs";
import { judge as armJudge } from "../../../armcheck.mjs";
import { judge as legJudge, pairJudge } from "../../../legcheck.mjs";

const DIR = "/mnt/project-files/base-folklore", TR = new URL("./trace/boyk/", import.meta.url);
const cfg = JSON.parse(readFileSync(new URL("./trace/boyk-seeds.json", import.meta.url)));
function gate(opts, H) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = [];
  const svg = boykOn({ x: 0, y: 0, H, id: "g", ...opts, pose: { ground: true, ...(opts.pose ?? {}) } });
  const A = globalThis.__ARMLOG, L = globalThis.__LEGLOG; globalThis.__ARMLOG = globalThis.__LEGLOG = null;
  const F = [];
  for (const a of A) for (const f of armJudge(a)) F.push({ ...f, owner: a.owner });
  for (const g of L) for (const f of legJudge(g)) F.push({ ...f, owner: g.owner });
  for (const f of pairJudge(L)) F.push({ ...f, owner: "pair" });
  return { F, nArms: A.length, nLegs: L.length };
}
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const OUT = process.argv[2] || `${DIR}/kelpie-cast/boyk-proof-v5.png`;
mkdirSync(`${DIR}/kelpie-cast`, { recursive: true });
const sheet = `file://${DIR}/sheets/kelpie/B3.png`, PAPER = "#faede0", INK = "#6a3b2a", W = 1800;
let g = "", Y = 0; const log = [];
const label = (t, x, y, sz = 20) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const line = (y) => `<line x1="20" x2="${W - 20}" y1="${y}" y2="${y}" stroke="#d8b894" stroke-width="2"/>`;
const crop = (v, x, y, s, id) => { const [bx, by, bx1, by1] = cfg.views[v].box, w = (bx1 - bx) * s, h = (by1 - by) * s;
  return { w, h, svg: `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><image href="${sheet}" x="${x - bx * s}" y="${y - by * s}" width="${1536 * s}" height="${1024 * s}"/></g>` }; };
// row 1: sheet crop above, the traced head below at the sheet's own scale (origin = chin centre, x4 crop px)
{ g += label("Traced heads: the sheet (top) and the coded boy K (bottom), same scale. The jumper is traced too; on Isla's body only cap, hair, ears and face move over.", 20, 28); Y = 40;
  const views = ["front", "tq", "profile", "back", "shock", "scream"], s = 0.78, gap = 22; let X = 20, hMax = 0; const top = Y;
  for (const v of views) { const c = crop(v, X, top, s, "c" + v); g += c.svg; hMax = Math.max(hMax, c.h); X += c.w + gap; }
  X = 20;
  for (const v of views) { const c = crop(v, X, top, s, "d" + v), T = loadTraced(TR, v);
    g += `<rect x="${X}" y="${top + hMax + 8}" width="${c.w}" height="${c.h}" fill="#faede0" stroke="#e5cfb4"/>` + drawBoyK({ view: v, x: X + (T.origin[0] / 4) * s, y: top + hMax + 8 + (T.origin[1] / 4) * s, H: (T.Hpx / 4) * s, id: "k" + v });
    g += label(v, X + 4, top + 2 * hMax + 28, 16); X += c.w + gap; }
  Y = top + 2 * hMax + 44; g += line(Y); }
// rows 2-3: on Isla's body
function row(title, list, H, cell) {
  g += label(title, 20, Y + 28); Y += 40; const fy = Y + H * 4.5; let X = 20 + cell / 2;
  for (const [t, o] of list) {
    const r = gate(o, H);
    log.push(`${r.F.length ? "FAIL" : "ok  "} ${t}  arms ${r.nArms} legs ${r.nLegs}${r.F.map((f) => "  " + f.kind + " " + f.owner + " " + f.text).join("")}`);
    if (r.F.length) { console.log("LEFT OUT:", t); continue; }
    g += boykOn({ x: X, y: fy, H, id: "b" + log.length, ...o, pose: { ground: true, ...(o.pose ?? {}) } }) + label(t, X - cell / 2 + 4, fy + 24, 14); X += cell; }
  g += `<line x1="20" x2="${W - 20}" y1="${fy}" y2="${fy}" stroke="#b99779" stroke-width="2"/>`; Y = fy + 40; g += line(Y);
}
const jc = (c) => ({ jumper: c, sleeve: c, collar: c });   // her jumper, sleeves and rib collar are three parts
const S3 = { colors: { cap: "#c9922e", ...jc("#36575b") } }, S5 = { colors: { hair: "#2b2024", ...jc("#2f3558") }, body: { w: 1.15, h: 1.1 } }, S7 = { colors: { cap: "#9b5a2c", ...jc("#56627a") }, body: { w: 1.1, h: 0.92 } };
row("The boy on Isla's body, her four views (head K swapped in; her jumper, the seat-3 and seat-5 and seat-7 recolours at the right)", [
  ["front", { view: "front" }], ["tq", { view: "tq" }], ["profile", { view: "profile" }], ["back", { view: "back" }],
  ["tq seat 3", { view: "tq", look: S3 }], ["tq seat 5 big boy", { view: "tq", look: S5 }], ["front seat 7", { view: "front", look: S7 }], ["profile seat 3", { view: "profile", look: S3 }]], 66, 215);
row("Acting on the body: nod, talk, blink, head tilt, back look, arm", [
  ["tq nods", { view: "tq", pose: { head: -8, neck: -3 } }], ["tq talks", { view: "tq", pose: { mouth: 0.8, head: 3 } }], ["tq blinks", { view: "tq", pose: { blink: 1 } }],
  ["front tilt", { view: "front", pose: { head: 7, neck: 3 } }], ["front blink", { view: "front", pose: { blink: 1 } }], ["back looks", { view: "back", pose: { head: 8, neck: 3 } }],
  ["profile arm", { view: "profile", pose: { armN: 25, foreN: 20 } }], ["tq arm fwd", { view: "tq", pose: { armN: 30, foreN: 30 } }]], 66, 215);
// close-ups on her shoulders (p1..p4): smile, laugh, shock, scream
{ g += label("Close-ups (his own traced head-and-shoulders: neck, rib collar and cable jumper from the sheet; smile = front, laugh = 3/4, shock, scream = seat 5 jumper + hair, shot 22)", 20, Y + 28); Y += 40;
  const H = 150, fy = Y + H * 1.5; let X = 220;   // fy = chin line + 40; the shoulders run down to chin + ~0.6 H, so the page grows below it
  for (const e of ["smile", "laugh", "shock", "scream"]) { g += boykOn({ view: "close", expr: e, x: X, y: fy - 40, H, id: "c" + e, look: e === "scream" ? { colors: { hair: "#2b2024", jumper: "#2f3558", collar: "#2f3558" } } : e === "laugh" ? { colors: { cap: "#c9922e", jumper: "#36575b", collar: "#36575b" } } : {} }) + label(e, X - 90, fy - 40 + H * 0.62 + 20, 16); X += 400; }
  Y = fy - 40 + H * 0.62 + 40; }
// 300 px crops (head height 300): seat 7 front (the cap's rib lines and brim), seat 5 tq (jumper + collar under the chin, neck filler), the laugh close-up on teal (neck filler)
{ g += label("Crops at head height 300 px: front seat 7 (cap, rib lines, brim), tq seat 5 (collar under the chin), laugh close-up on teal (collar under the chin)", 20, Y + 28); Y += 40;
  const H = 300, cw = 520, ch = 470, S5c = { colors: { hair: "#2b2024", ...jc("#2f3558") }, body: { w: 1.15, h: 1.1 } };
  const cell = (svgs, chinY, X, id) => `<clipPath id="${id}"><rect x="${X}" y="${Y}" width="${cw}" height="${ch}"/></clipPath><g clip-path="url(#${id})">${svgs}</g>`;
  const chin = (bh) => Y + 1.05 * H;   // chin sits 1.05 H below the top of the crop
  g += cell(boykOn({ view: "front", x: 20 + cw / 2, y: chin() + 3.28 * H * 0.92, H, id: "z1", pose: { ground: true }, look: S7 }), 0, 20, "zc1") + label("front seat 7", 28, Y + ch - 8, 16);
  g += cell(boykOn({ view: "tq", x: 40 + cw * 1.5, y: chin() + 3.28 * H * 1.1, H, id: "z2", pose: { ground: true }, look: S5 }), 0, 40 + cw, "zc2") + label("tq seat 5", 48 + cw, Y + ch - 8, 16);
  g += cell(boykOn({ view: "close", expr: "laugh", x: 60 + cw * 2.5, y: chin(), H, id: "z3", look: { colors: { cap: "#c9922e", jumper: "#36575b", collar: "#36575b" } } }), 0, 60 + 2 * cw, "zc3") + label("laugh close-up (teal)", 68 + 2 * cw, Y + ch - 8, 16);
  Y += ch + 12; }
const Ht = Math.ceil(Y + 10);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/boyk-proof-`) + "/p.html";
writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT }); await b.close();
console.log(log.join("\n")); console.log("wrote", OUT, W + "x" + Ht);
