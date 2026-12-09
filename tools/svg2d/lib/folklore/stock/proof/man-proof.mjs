// Man proof (stock cast round 3): stand in 4 views (front / 3/4 / profile / back) + 3 identity swaps, then 6 face close-ups
// (talk, talk on the beard, fear, scream, look up, blink); every pose's arm / leg logs judged with armcheck / legcheck judge().
//   node tools/svg2d/lib/folklore/stock/proof/man-proof.mjs [tag]  -> /mnt/project-files/videos/folklore-legend/recipe-2026-12-09/stock/proof/man-<tag>.png
// stock.mjs imports all four person files; while child / woman / elder do not exist yet it is loaded from a temp copy with those stubbed by man.
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), LIB = resolve(HERE, ".."), TAG = process.argv[2] ?? "v1";
const OUT = "/mnt/project-files/videos/folklore-legend/recipe-2026-12-09/stock/proof";
process.argv[1] = "/tmp/x.mjs";   // armcheck / legcheck run their CLI only when they are the main script
let S;
if (["child", "woman", "elder"].every((f) => existsSync(`${LIB}/${f}.mjs`))) S = await import(`${LIB}/stock.mjs`);
else {
  let src = readFileSync(`${LIB}/stock.mjs`, "utf8").replace(/from "\.\/(child|woman|elder)\.mjs"/g, `from "${LIB}/man.mjs"`)
    .replace(/from "\.\/([a-z]+\.mjs)"/g, (_, f) => `from "${LIB}/${f}"`).replace(/from "\.\.\/\.\.\/([a-z]+\.mjs)"/g, (_, f) => `from "${resolve(LIB, "../..", f)}"`);
  const f = mkdtempSync(`${tmpdir()}/stockman-`) + "/stock.mjs"; writeFileSync(f, src); S = await import(f);
}
const { makeStock, drawStock, resetIds } = S;
const { stand } = await import(resolve(LIB, "../../kit.mjs"));
const ac = await import(resolve(LIB, "../../../armcheck.mjs")), lc = await import(resolve(LIB, "../../../legcheck.mjs"));

const PAPER = "#efe6d8", GREY = "#6a6070";
let findings = 0;
resetIds();   // once per SVG: every figure on the sheet shares one id space (clip paths)
function draw(person, pose, at, tag) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HANDLOG = []; globalThis.__HEADLOG = [];
  const svg = drawStock(person, pose, at);
  for (const x of [...__LEGLOG.flatMap((g) => lc.judge(g)), ...lc.pairJudge(__LEGLOG), ...__ARMLOG.flatMap((a) => ac.judge(a))]) { findings++; console.log(tag, x.kind, x.text); }
  return svg;
}
const pose = (t, expr) => ({ ...stand(t, {}, makeStock("man").def.prop), expr });
const label = (t, x, y, sz = 16) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;

const W = 1600, H = 960, GY = 560, K = 72;
let g = `<rect width="${W}" height="${H}" fill="${PAPER}"/><line x1="0" x2="${W}" y1="${GY}" y2="${GY}" stroke="#cbbfae" stroke-width="2"/>`;
const man = makeStock("man", { owner: "man" });
const row = [
  [man, 0, "front"], [man, 45, "3/4"], [man, 90, "profile"], [man, 180, "back"],
  [makeStock("man", { owner: "m2", head: "long", hair: "receding", face: "moustache", garment: "coat", palette: "teal" }), 30, "long / receding / moustache / coat / teal"],
  [makeStock("man", { owner: "m3", head: "round", hair: "cap", face: "beard", garment: "vest", palette: "brick" }), -30, "round / cap / beard / vest / brick"],
  [makeStock("man", { owner: "m4", head: "long", hair: "crop", face: "beard", garment: "tunic", palette: "teal" }), 60, "long / crop / beard / tunic / teal"],
];
row.forEach(([p, yaw, name], i) => {
  const x = 110 + i * 228;
  g += draw(p, pose(0.4 * i, "calm"), { x, y: GY, k: K, yaw, on: "floor" }, `${name}@${yaw}`);
  const words = name.split(" / ");
  g += label(words.length > 1 ? words.slice(0, 3).join(" / ") : `${name} (yaw ${yaw})`, x, GY + 24, 13) + (words.length > 1 ? label(words.slice(3).join(" / ") + ` (yaw ${yaw})`, x, GY + 42, 13) : "");
});
// faces: the whole figure at k 190, shown through a window round the head
const KF = 190, FW = 255, FH = 300, FY = 610;
const faces = [[man, { state: "talk", talk: 0.8 }, 20, "talk"], [row[5][0], { state: "talk", talk: 0.8 }, 20, "talk (beard notch)"], [man, "fear", 0, "fear"],
  [man, "scream", 0, "scream"], [man, "lookUp", 25, "look up"], [man, { state: "calm", blink: 1 }, 0, "blink"]];
faces.forEach(([p, expr, yaw, name], i) => {
  const ps = pose(0, expr); if (name === "look up") ps.head = { ...(ps.head ?? {}), nod: -14 };
  const fig = draw(p, ps, { x: 0, y: 0, k: KF, yaw, on: "floor" }, name);
  const hd = globalThis.__HEADLOG.at(-1)?.head ?? [0, -6.3 * KF], vx = hd[0] - FW / 2, vy = hd[1] - FH / 2 + 25, x0 = 18 + i * (FW + 10);   // head centre about 6.3 hh above the floor (stand dips a little)
  g += `<svg x="${x0}" y="${FY}" width="${FW}" height="${FH}" viewBox="${vx} ${vy} ${FW} ${FH}"><rect x="${vx}" y="${vy}" width="${FW}" height="${FH}" fill="#e6dccb"/>${fig}</svg>`;
  g += label(name, x0 + FW / 2, FY + FH + 22, 16);
});
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>`;
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
const tmp = mkdtempSync(`${tmpdir()}/manproof-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); mkdirSync(OUT, { recursive: true });
await pg.screenshot({ path: `${OUT}/man-${TAG}.png` }); await b.close();
console.log(`${OUT}/man-${TAG}.png`); console.log("findings", findings);
