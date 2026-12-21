// Black-Eyed Children: PROOF of legend-bek-closet.mjs (S3). Frames, the sheet and the luminance numbers.
//   node tools/svg2d/lib/legend-bek-closet-proof.mjs [--out <sheet.jpg>] [--scratch <dir>]
//        default out: /mnt/project-files/videos/folklore-legend/black-eyed/sheets/closet-views.jpg  (long edge 1200; network mount: write, re-read ~10 s later, a new filename per version)
//        prints per view: svg KB, mean luminance %, share of near-black pixels (luma < 8 %). Stand-in hall = the darkest wall colour (honest: the hall is not brighter than that).
//   import: frame(o) -> one full 1080 x 1920 svg string; o = { view, ghosts: bool, fine: bool, press, shake, push, cover, pull, shadow, t }.   W H FPS = 12.
// Deterministic.
import * as BW from "./legend-bek-world.mjs";
import * as LB from "./legend-bek-look.mjs";
import * as BC from "./legend-bek-closet.mjs";
import { actor } from "./folklore/stock/actions.mjs";
import { makeStock, drawStock, resetIds } from "./folklore/stock/stock.mjs";
import { faceBoxes } from "./folklore/light.mjs";
import { dressSet } from "./folklore/finish.mjs";
import fs from "node:fs";
export const W = 1080, H = 1920, FPS = 12;
const COLS = { june: "#d9a032", girl: "#6f6a8c" };
export const DRESS = { map: { closetWood: "wood", slat: "wood", ceil: "wood", floor: "wood", coat1: "weave", coat2: "weave", coat3: "weave", coat4: "weave", coat5: "weave" } };

let OWN = false;
export function frame(o = {}) {
  const view = o.view ?? "CLOSET-IN", t = o.t ?? 0, v = BW.view(view);
  resetIds(); LB.resetIds(); LB.mood("dark");
  if (!Array.isArray(globalThis.__HEADLOG)) { globalThis.__HEADLOG = []; OWN = true; } else if (OWN) globalThis.__HEADLOG.length = 0;     // faceBoxes() reads the head log: a board's harness sets it, the sheet makes its own
  const K = BC.closet(v, t, { press: o.press ?? 0, shake: o.shake ?? 0, shadow: o.shadow, moon: o.moon });
  let list = [], fbJune = null;
  if (o.ghosts) {
    list = ["june29", "girl29"].map((id) => {
      const sp = BW.SPOTS[id], at = BW.place(v, id), p = makeStock("child", { owner: sp.who, colours: LB.person({ top: COLS[sp.who] }), ...(o.fine ? { fine: true } : {}) }), pose = actor(p, { dir: 1 }).idle(3, [9]).at(0.5 + t * 0.2).pose;
      return { id, at, draw: () => drawStock(p, pose, { ...at }) };
    }).sort((a, b) => b.at.z - a.at.z);
    for (const g of list) { g.draw(); g.fb = faceBoxes().filter((f) => f.owner === (g.id === "june29" ? "june" : "girl")).pop(); if (g.id === "june29") fbJune = g.fb; }
  }
  const F = (o.push || o.cover || o.pull) ? BC.fingers(v, t, { push: o.push ?? 0, cover: o.cover ?? 0, pull: o.pull ?? 0, shake: o.shake ?? 0, face: fbJune }) : { behind: "", front: "" };
  let s = `<rect width="${W}" height="${H}" fill="${LB.M.wallLeaf}"/>` + `<rect x="0" y="${v.cy - 140}" width="${W}" height="280" fill="${LB.M.wall}" opacity=".5"/>`;     // stand-in hall: dark, a lighter band at eye height
  s += K.back + F.behind + K.slats + F.front + K.coats + BC.dark();
  s = dressSet(s, LB.M, DRESS);
  let ppl = "";
  for (const g of list) { ppl += g.draw(); ppl += BC.stripes(g.draw, v, t, { at: g.at, faces: g.fb, a: 0.55 }); }
  s += ppl + dressSet(K.coatsFront, LB.M, DRESS);
  s += LB.grade() + LB.vignette();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LB.defs()}${s}</svg>`;
}

const CELLS = [
  ["IN empty", { view: "CLOSET-IN" }], ["FACE empty", { view: "CLOSET-FACE" }], ["HAND empty", { view: "CLOSET-HAND" }], ["SLIT + shadow", { view: "CLOSET-SLIT", shadow: { x: 520, w: 330 } }],
  ["IN ghosts", { view: "CLOSET-IN", ghosts: true }], ["FACE ghosts", { view: "CLOSET-FACE", ghosts: true }],
  ["push .5", { view: "CLOSET-FACE", ghosts: true, push: 0.5 }], ["push 1", { view: "CLOSET-FACE", ghosts: true, push: 1 }], ["cover 1", { view: "CLOSET-FACE", ghosts: true, push: 1, cover: 1 }], ["pull .5", { view: "CLOSET-FACE", ghosts: true, push: 1, cover: 1, pull: 0.5 }],
  ["shake 1", { view: "CLOSET-FACE", ghosts: true, shake: 1, t: 0.31 }], ["IN press 1", { view: "CLOSET-IN", ghosts: true, press: 1 }],
];
export const SHEET_CELLS = CELLS;
if (import.meta.url === `file://${process.argv[1]}`) {
  const { createRequire } = await import("node:module"), { execFileSync } = await import("node:child_process"), { chromium } = createRequire("/opt/node-tools/")("playwright");
  const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
  const out = arg("--out", "/mnt/project-files/videos/folklore-legend/black-eyed/sheets/closet-views.jpg"), scratch = arg("--scratch", "/tmp/bek-s3"); fs.mkdirSync(scratch, { recursive: true });
  const svgs = CELLS.map(([, o]) => frame(o)), br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 1200, height: 712 } });
  const uris = svgs.map((s) => "data:image/svg+xml;base64," + Buffer.from(s).toString("base64"));
  await pg.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;width:1200px;background:#000">${uris.map((u) => `<img width=200 height=356 src="${u}">`).join("")}</body>`); await pg.waitForTimeout(600);
  const png = `${scratch}/closet-sheet.png`; await pg.screenshot({ path: png });
  const stats = await pg.evaluate(async (list) => Promise.all(list.map((u) => new Promise((res) => { const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = 270; c.height = 480; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 270, 480); const d = x.getImageData(0, 0, 270, 480).data; let m = 0, b = 0; for (let i = 0; i < d.length; i += 4) { const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; m += l; if (l < 0.08) b++; } res([m / (d.length / 4), b / (d.length / 4)]); }; im.src = u; }))), uris.slice(0, 6));
  stats.forEach(([m, b], i) => console.log(`${CELLS[i][0].padEnd(14)} ${(svgs[i].length / 1024).toFixed(0)} KB  mean luminance ${(m * 100).toFixed(1)} %  near-black ${(b * 100).toFixed(1)} %`));
  svgs.slice(6).forEach((s, i) => console.log(`${CELLS[i + 6][0].padEnd(14)} ${(s.length / 1024).toFixed(0)} KB`));
  await br.close(); execFileSync("ffmpeg", ["-v", "error", "-y", "-i", png, "-vf", "scale=1200:-1", "-q:v", "4", out]); console.log("sheet", out);
  fs.writeFileSync(`${scratch}/frame-in.svg`, svgs[4]);
}
