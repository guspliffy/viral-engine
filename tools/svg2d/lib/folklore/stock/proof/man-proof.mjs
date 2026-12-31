// Man proof (stock cast round 3): stand in 4 views (front / 3/4 / profile / back) + 3 identity swaps, then 6 face close-ups
// (talk, talk on the beard, fear, scream, look up, blink); every pose's arm / leg logs judged with armcheck / legcheck judge().
//   node tools/svg2d/lib/folklore/stock/proof/man-proof.mjs [tag]  -> /mnt/project-files/videos/folklore-legend/recipe-2026-12-09/stock/proof/man-<tag>.png
// stock.mjs imports all four person files; while child / woman / elder do not exist yet it is loaded from a temp copy with those stubbed by man.
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync, readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url)), LIB = resolve(HERE, ".."), TAG = process.argv[2] ?? "v2";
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
const { stand, walk, kneel } = await import(resolve(LIB, "../../kit.mjs"));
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

const W = 1600, H = 1440, GY = 560, K = 72;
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
// round 4 row: look up + nod (crop, beard), run with cloth.run 1 (coat), kneel with cloth.kneel 1 (coat), beard in profile / back 3/4 / back
const GY2 = 1390, KR = 66, P0 = man.def.prop, coat = row[4][0], bearded = row[6][0];
g += `<line x1="0" x2="${W}" y1="${GY2}" y2="${GY2}" stroke="#cbbfae" stroke-width="2"/>`;
[[man, 0, "look up + nod (crop)"], [bearded, 20, "look up + nod (beard)"]].forEach(([p, yaw, name], i) => {
  const ps = pose(0, "lookUp"); ps.head = { ...(ps.head ?? {}), nod: -14 };
  const fig = draw(p, ps, { x: 0, y: 0, k: KF, yaw, on: "floor" }, name), FW2 = 200, FH2 = 240, x0 = 14 + i * (FW2 + 10), y0 = 975;
  const hd = globalThis.__HEADLOG.at(-1)?.head ?? [0, -6.3 * KF], vx = hd[0] - FW2 / 2, vy = hd[1] - FH2 / 2 + 15;
  g += `<svg x="${x0}" y="${y0}" width="${FW2}" height="${FH2}" viewBox="${vx} ${vy} ${FW2} ${FH2}"><rect x="${vx}" y="${vy}" width="${FW2}" height="${FH2}" fill="#e6dccb"/>${fig}</svg>` + label(name, x0 + FW2 / 2, y0 + FH2 + 20, 14);
});
// a moved pose (run, kneel) shifted back to z 0 so it stands at its cell (the kit's shiftZ, local copy)
const z0 = (ps) => { const dz = -ps.root[2]; ps.root = [ps.root[0], ps.root[1], 0];
  for (const S of ["L", "R"]) { const f = ps.feet[S]; f.ball = [f.ball[0], f.ball[1], f.ball[2] + dz]; const h = ps.hands?.[S]; if (h) { h.at = [h.at[0], h.at[1], h.at[2] + dz]; if (h.elbow) h.elbow = [h.elbow[0], h.elbow[1], h.elbow[2] + dz]; } }
  return ps; };
const r2 = [
  [coat, { ...z0(walk(0.62, { gait: "run", view: 90 }, P0)), expr: "calm", cloth: { run: 1 } }, 90, "run, cloth.run 1"],
  [coat, { ...z0(kneel(2, { knees: "one" }, P0)), expr: "calm", cloth: { kneel: 1 } }, 40, "kneel, cloth.kneel 1"],
  [bearded, pose(0, "calm"), 90, "beard profile"], [bearded, pose(0, "calm"), 150, "beard back 3/4"], [bearded, pose(0, "calm"), 180, "beard back"],
];
r2.forEach(([p, ps, yaw, name], i) => { const x = 560 + i * 215; g += draw(p, ps, { x, y: GY2, k: KR, yaw, on: "floor" }, name) + label(name, x, GY2 + 24, 14); });
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${g}</svg>`;
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
const tmp = mkdtempSync(`${tmpdir()}/manproof-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); mkdirSync(OUT, { recursive: true });
await pg.screenshot({ path: `${OUT}/man-${TAG}.png` }); await b.close();
console.log(`${OUT}/man-${TAG}.png`); console.log("findings", findings);
