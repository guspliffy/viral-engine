// Elder proof sheet (round 3): stand in 4 views (front / 3/4 / profile / back) + 3 identity swaps + a fold (scream, both hands on the jaw),
// and face close-ups (calm, talk, fear, scream, look up, stern, blink). Every figure is drawn with the arm / leg logs on and judged
// with armcheck's and legcheck's judge() (pattern: cast/testclip/limbcheck.mjs); the run prints "findings N".
//   node tools/svg2d/lib/folklore/stock/proof/elder-proof.mjs [tag]  -> /mnt/project-files/videos/folklore-legend/recipe-2026-12-09/stock/proof/elder-<tag>.png
// If a sibling person file (child / woman / man) is missing or broken, stock.mjs is loaded through a scratch copy that stubs that kind.
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url)), SDIR = resolve(HERE, ".."), LIB = resolve(SDIR, "../..");
process.argv[1] = "/tmp/x.mjs";
const ac = await import(pathToFileURL(resolve(LIB, "../armcheck.mjs"))), lc = await import(pathToFileURL(resolve(LIB, "../legcheck.mjs")));
const { stand, kneel } = await import(pathToFileURL(resolve(LIB, "kit/moves.mjs")));
let ST;
try { ST = await import(pathToFileURL(resolve(SDIR, "stock.mjs"))); }
catch (e) {   // scratch wrapper: absolute imports, missing kinds stubbed with the elder
  console.log("stock.mjs did not import (" + e.message.split("\n")[0] + "); using a scratch wrapper");
  let src = readFileSync(resolve(SDIR, "stock.mjs"), "utf8").replace(/from "(\.\.?\/[^"]+)"/g, (m, p) => `from "${pathToFileURL(resolve(SDIR, p)).href}"`);
  for (const [K, f] of [["CHILD", "child"], ["WOMAN", "woman"], ["MAN", "man"]]) {
    let ok = existsSync(resolve(SDIR, f + ".mjs")); if (ok) { try { await import(pathToFileURL(resolve(SDIR, f + ".mjs"))); } catch { ok = false; } }
    if (!ok) src = src.replace(new RegExp(`import ${K} from "[^"]+";`), `const ${K} = (await import("${pathToFileURL(resolve(SDIR, "elder.mjs")).href}")).default;`);
  }
  const tmp = mkdtempSync(`${tmpdir()}/elderst-`) + "/stock.mjs"; writeFileSync(tmp, src); ST = await import(pathToFileURL(tmp));
}
const { makeStock, drawStock, resetIds } = ST, ELDER = (await import(pathToFileURL(resolve(SDIR, "elder.mjs")))).default;
const PAPER = "#efe6d6", GREY = "#6b6273", tag = process.argv[2] ?? "v2";
let findings = 0;
function judged(name, person, pose, at) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HANDLOG = [];
  const svg = drawStock(person, pose, at);
  const F = [...__ARMLOG.flatMap((a) => ac.judge(a)), ...__LEGLOG.flatMap((g) => lc.judge(g)), ...lc.pairJudge(__LEGLOG)];
  for (const f of F) { findings++; console.log(name, f.kind, f.text); }
  delete globalThis.__ARMLOG; delete globalThis.__LEGLOG; delete globalThis.__HANDLOG;
  return svg;
}
const pose = (o = {}) => ({ ...stand(0, {}, ELDER.prop), ...o });
const label = (t, x, y, sz = 22) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
resetIds();
const W = 2300, GY = 560, K = 84, gap = 270;
let svg = "";
const row1 = [["front", 0, {}], ["3/4", 40, {}], ["profile", 90, {}], ["back", 180, {}],
  ["long scarf glasses dress brown", 25, { head: "long", hair: "scarf", face: "glasses", garment: "dress", palette: "brown" }],
  ["jowls plait mole blanket moss", -50, { head: "jowls", hair: "plait", face: "mole", garment: "blanket", palette: "moss" }],
  ["back: plait blanket", 160, { hair: "plait", garment: "blanket", palette: "moss" }],
  ["fold: scream", 20, { owner: "eF" }, { expr: "scream", fold: { L: true, R: true } }]];
row1.forEach(([nm, yaw, id, extra], i) => {
  const x = 150 + i * gap, p = makeStock("elder", { owner: "e" + i, ...id });
  svg += judged(nm, p, pose(extra ?? {}), { x, y: GY, k: K, yaw, on: "floor" }) + label(nm, x, GY + 40, nm.length > 14 ? 15 : 22);
});
svg = `<line x1="0" x2="${W}" y1="${GY}" y2="${GY}" stroke="#cbbfa8" stroke-width="2"/>` + svg;
// faces: full figure at k 190, cropped to the head in a nested svg
const faces = [["calm", {}], ["talk", { expr: { state: "talk", talk: 0.8 } }], ["fear", { expr: "fear" }], ["scream", { expr: "scream" }],
  ["look up", { expr: "lookUp", head: { yaw: 0, tilt: 0, nod: -15 } }], ["stern", { expr: "stern" }], ["blink (stern)", { expr: { state: "stern", blink: 1 } }],
  ["3/4 talk", { expr: { state: "talk", talk: 0.5 } }, 40]];
const FK = 170, CW = 270, CH = 360, FY = 620;
faces.forEach(([nm, ex, yaw], i) => {
  const p = makeStock("elder", { owner: "f" + i }), x0 = 20 + i * (CW + 15);
  const body = judged("face " + nm, p, pose(ex), { x: 0, y: 0, k: FK, yaw: yaw ?? 0, on: "floor" });
  const hd = p.fig.solve(pose(ex), { x: 0, y: 0, k: FK, yaw: yaw ?? 0 }).head, hx = hd.x, hy = hd.y;
  svg += `<svg x="${x0}" y="${FY}" width="${CW}" height="${CH}" viewBox="${hx - CW / 2} ${hy - 1.2 * FK} ${CW} ${CH}"><rect x="-9999" y="-9999" width="20000" height="20000" fill="#f6efe2"/>${body}</svg>` + label(nm, x0 + CW / 2, FY + CH + 28);
});
// round 4 row: look up + nod, kneel with cloth.kneel 1 (robe pools), pose.sway -0.06 / +0.06 (hem + trunk / head lean); elder never runs
const GY2 = FY + CH + 520, eld = makeStock("elder", { owner: "r4" });
[["look up + nod", { expr: "lookUp", head: { nod: -18 } }, 25], ["kneel, cloth.kneel 1", { ...kneel(2, {}, ELDER.prop), cloth: { kneel: 1 } }, 40],
 ["sway -0.06", { sway: -0.06 }, 0], ["sway +0.06", { sway: 0.06 }, 0], ["sway +0.06 (3/4)", { sway: 0.06 }, 40]].forEach(([name, o, yaw], i) => {
  const x = 200 + i * gap, ps = name.startsWith("kneel") ? o : pose(o);
  svg += judged(name, eld, ps, { x, y: GY2, k: K, yaw, on: "floor" }) + label(name, x, GY2 + 30);
});
svg += `<line x1="0" x2="${W}" y1="${GY2}" y2="${GY2}" stroke="#cbbfae" stroke-width="2"/>`;
const HT = GY2 + 60;
const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${HT}" viewBox="0 0 ${W} ${HT}"><rect width="${W}" height="${HT}" fill="${PAPER}"/>${svg}</svg>`;
console.log("findings", findings);
const OUT = "/mnt/project-files/videos/folklore-legend/recipe-2026-12-09/stock/proof/"; mkdirSync(OUT, { recursive: true });
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: HT } });
const tmp = mkdtempSync(`${tmpdir()}/elderp-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${doc}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT + `elder-${tag}.png` }); await b.close();
console.log("wrote", OUT + `elder-${tag}.png`);
