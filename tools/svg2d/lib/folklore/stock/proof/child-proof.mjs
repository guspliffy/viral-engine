// Child proof (round 3): stand in 4 views (front / 3/4 / profile / back) + 3 identity swaps, then 5 faces (talk, fear, scream,
// look up, blink); every pose is judged with armcheck / legcheck judge() (0 findings wanted).
//   node tools/svg2d/lib/folklore/stock/proof/child-proof.mjs [tag]  -> <mount>/stock/proof/child-<tag>.png (default v1)
// If woman / man / elder.mjs do not exist yet, stock.mjs is loaded from a temp copy with those kinds stubbed by the child.
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), STOCK = join(HERE, ".."), LIB = join(STOCK, "../..");
const OUT = "/mnt/project-files/videos/folklore-legend/recipe-2026-12-09/stock/proof/", tag = process.argv[2] ?? "v2";
process.argv[1] = "/tmp/x.mjs";
const ac = await import(pathToFileURL(join(LIB, "../armcheck.mjs")).href), lc = await import(pathToFileURL(join(LIB, "../legcheck.mjs")).href);
const { stand, walk, kneel } = await import(pathToFileURL(join(LIB, "kit/moves.mjs")).href);
let S;
if (["woman", "man", "elder"].every((k) => existsSync(join(STOCK, k + ".mjs")))) S = await import(pathToFileURL(join(STOCK, "stock.mjs")).href);
else {
  let src = readFileSync(join(STOCK, "stock.mjs"), "utf8");
  src = src.replace(/from "\.\/(\w+)\.mjs"/g, (m, f) => `from "${pathToFileURL(join(STOCK, (["woman", "man", "elder"].includes(f) && !existsSync(join(STOCK, f + ".mjs")) ? "child" : f) + ".mjs")).href}"`)
    .replace(/from "\.\.\/\.\.\/(\w+)\.mjs"/g, (m, f) => `from "${pathToFileURL(join(LIB, f + ".mjs")).href}"`);
  const d = mkdtempSync(join(tmpdir(), "childproof-")); writeFileSync(join(d, "stock.mjs"), src);
  S = await import(pathToFileURL(join(d, "stock.mjs")).href);
}
const { makeStock, drawStock, STOCK: SETS, resetIds } = S;
const P = SETS.child.prop;

let findings = 0, logged = 0;
function draw(person, pose, at) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HANDLOG = [];
  const svg = drawStock(person, pose, { on: "floor", ...at });
  logged += __LEGLOG.length + __ARMLOG.length;
  for (const x of [...__LEGLOG.flatMap((g) => lc.judge(g)), ...lc.pairJudge(__LEGLOG), ...__ARMLOG.flatMap((a) => ac.judge(a))]) { findings++; console.log(person.owner, at.yaw, x.kind, x.text); }
  return svg;
}
const base = (t = 0.4) => stand(t, {}, P);
const label = (t, x, y, sz = 18) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="#6b6470">${t}</text>`;

resetIds();
const W = 1400, k = 72, gy = 430, cell = 196;
let g = "";
const row1 = [
  ["front", 0, {}], ["3/4", 45, {}], ["profile", 90, {}], ["back", 180, {}],
  ["long / bowl / toothgap / tunic / mustard", 30, { head: "long", hair: "bowl", face: "toothgap", garment: "tunic", palette: "mustard" }],
  ["wide / braids / plaster / nightshirt / teal", -30, { head: "wide", hair: "braids", face: "plaster", garment: "nightshirt", palette: "teal" }],
  ["round / braids / freckles / jacket / teal (back 3/4)", 150, { hair: "braids", palette: "teal" }],
];
row1.forEach(([name, yaw, id], i) => {
  const x = 100 + i * cell, kid = makeStock("child", { owner: "kid" + i, ...id }), p = base(0.3 + i * 0.4);
  p.head = { ...(p.head ?? {}), yaw: 0 };
  g += draw(kid, p, { x, y: gy, k, yaw });
  for (const [j, part] of name.split(" / ").entries()) if (j < 3 || i < 4) g += label(i < 4 ? name : part, x, gy + 26 + j * 18, i < 4 ? 18 : 13);
  if (i >= 4) g += label(name.split(" / ").slice(3).join(" / "), x, gy + 26 + 3 * 18, 13);
});
// faces: big heads, cropped (nested svg) so the face reads
const faces = [["talk", { expr: { state: "talk", talk: 0.8 } }, 20], ["fear", { expr: "fear" }, 20], ["scream", { expr: "scream", nod: -12 }, 20],
  ["look up", { expr: "lookUp", nod: -18 }, 30], ["blink", { expr: { state: "calm", blink: 1 } }, 20]];
const fk = 190, fy = 560, fw = 260;
faces.forEach(([name, o, yaw], i) => {
  const kid = makeStock("child", { owner: "face" + i }), p = base(0.5);
  p.head = { ...(p.head ?? {}), yaw: 0, nod: o.nod ?? 0 }; p.expr = o.expr;
  const fx = 30 + i * (fw + 12), cx = 500, floor = 1600;
  const inner = draw(kid, p, { x: cx, y: floor, k: fk, yaw });
  const hy = floor - P.head * fk;
  g += `<svg x="${fx}" y="${fy}" width="${fw}" height="${fw}" viewBox="${cx - fw * 0.75} ${hy - fw * 0.62} ${fw * 1.5} ${fw * 1.5}"><rect x="-9999" y="-9999" width="99999" height="99999" fill="#f5ead9"/>${inner}</svg>`;
  g += label(name, fx + fw / 2, fy + fw + 24, 18);
});
// round 4 row: look up + nod (whole figure), run with cloth.run 1, kneel (one knee, DESIGN) with cloth.kneel 1
const z0 = (ps) => { const dz = -ps.root[2]; ps.root = [ps.root[0], ps.root[1], 0];
  for (const S of ["L", "R"]) { const f = ps.feet[S]; f.ball = [f.ball[0], f.ball[1], f.ball[2] + dz]; const h = ps.hands?.[S]; if (h) { h.at = [h.at[0], h.at[1], h.at[2] + dz]; if (h.elbow) h.elbow = [h.elbow[0], h.elbow[1], h.elbow[2] + dz]; } }
  return ps; };
const gy2 = fy + fw + 420, kidJ = makeStock("child", { owner: "r4a" }), kidN = makeStock("child", { owner: "r4b", garment: "nightshirt", hair: "braids", palette: "teal" });
const lookP = base(0.5); lookP.head = { ...(lookP.head ?? {}), yaw: 0, nod: -18 }; lookP.expr = "lookUp";
const run = (cl) => ({ ...z0(walk(0.35, { gait: "run", view: 90 }, P)), cloth: cl }), kn = (cl) => ({ ...z0(kneel(2, { knees: "one" }, P)), cloth: cl });
[[kidJ, lookP, 20, "look up + nod"], [kidJ, run({ run: 1 }), 90, "run, cloth.run 1"], [kidN, run({ run: 1 }), 90, "nightshirt run, run 1"],
 [kidJ, kn({ kneel: 1 }), 40, "kneel, cloth.kneel 1"], [kidN, kn({ kneel: 0 }), 40, "nightshirt kneel, kneel 0"], [kidN, kn({ kneel: 1 }), 40, "nightshirt kneel, kneel 1"]].forEach(([kid, p, yaw, name], i) => {
  const x = 100 + i * cell * 1.1; g += draw(kid, p, { x, y: gy2, k, yaw }) + label(name, x, gy2 + 26, 15);
});
g += `<line x1="0" x2="${W}" y1="${gy2}" y2="${gy2}" stroke="#b99779" stroke-width="2"/>`;
const Hc = gy2 + 50;
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hc}" viewBox="0 0 ${W} ${Hc}"><rect width="${W}" height="${Hc}" fill="#faede0"/><line x1="0" x2="${W}" y1="${gy}" y2="${gy}" stroke="#b99779" stroke-width="2"/>${g}</svg>`;
console.log("findings", findings, "of", logged, "limb log entries");

mkdirSync(OUT, { recursive: true });
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Hc } });
const tmp = mkdtempSync(join(tmpdir(), "childproof-")) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: `${OUT}child-${tag}.png` }); await b.close();
console.log("wrote", `${OUT}child-${tag}.png`);
