// Woman proof sheet (round 3): stand in 4 views (front / 3/4 / profile / back) + 3 identity swaps, then 5 face close-ups
// (talk, fear, scream, look up, blink); every pose is judged by armcheck / legcheck judge() (0 findings expected).
//   node tools/svg2d/lib/folklore/stock/proof/woman-proof.mjs [tag]  -> <stock>/proof/woman-<tag>.png (default v1), 1400 x 1300
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { makeStock, drawStock, resetIds } from "../stock.mjs";
import { stand, walk, kneel } from "../../../kit/moves.mjs";
import { judge as armJudge } from "../../../../armcheck.mjs";
import { judge as legJudge, pairJudge } from "../../../../legcheck.mjs";

const TAG = process.argv[2] ?? "v2", DIR = "/mnt/project-files/videos/folklore-legend/recipe-2026-12-09/stock/proof";
const W = 1400, HC = 1540, PAPER = "#efe6d6", GREY = "#6d6272";
let findings = 0;
resetIds();
function gated(person, pose, at, name) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HEADLOG = [];
  // one sheet = one frame: ids reset once (resetIds at the top), never per person (clip ids would collide)
  const svg = drawStock(person, pose, at);
  const head = globalThis.__HEADLOG.at(-1);
  for (const x of [...globalThis.__LEGLOG.flatMap((g) => legJudge(g)), ...pairJudge(globalThis.__LEGLOG), ...globalThis.__ARMLOG.flatMap((a) => armJudge(a))]) {
    findings++; console.log(name, x.kind, x.text);
  }
  globalThis.__ARMLOG = globalThis.__LEGLOG = globalThis.__HEADLOG = undefined;
  return { svg, head };
}
const label = (t, x, y, sz = 17) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;

const ana = makeStock("woman", { owner: "ana" });
const P = ana.fig.P;
const row1 = [
  [ana, 0, "front"], [ana, 45, "3/4"], [ana, 90, "profile"], [ana, 180, "back"],
  [makeStock("woman", { owner: "w2", head: "heart", hair: "scarf", face: "lips", garment: "dress", palette: "plum" }), 35, "heart scarf lips dress plum"],
  [makeStock("woman", { owner: "w3", head: "square", hair: "bob", face: "crowsfeet", garment: "coat", palette: "rust" }), -35, "square bob crowsfeet coat rust"],
  [makeStock("woman", { owner: "w4", head: "oval", hair: "bun", face: "mark", garment: "coat", palette: "plum" }), 90, "bun mark coat plum (profile)"],
];
const K1 = 72, GY = 545;
let g = `<line x1="0" x2="${W}" y1="${GY}" y2="${GY}" stroke="#c9b99c" stroke-width="2"/>`;
row1.forEach(([p, yaw, name], i) => {
  const x = 110 + i * 196, pose = stand(0, {}, p.fig.P);
  g += gated(p, pose, { x, y: GY, k: K1, yaw, on: "floor" }, name).svg;
  const words = name.split(" "), half = Math.ceil(words.length / 2);
  g += label(words.slice(0, half).join(" "), x, GY + 26) + label(words.slice(half).join(" "), x, GY + 46);
});
// faces: a big figure clipped to its head (nested svg viewBox round the logged head)
const faces = [["talk", { expr: { state: "talk", talk: 0.8 } }], ["fear", { expr: "fear" }], ["scream", { expr: "scream", head: { nod: -12 } }],
  ["look up", { expr: "lookUp", head: { nod: -18 } }], ["blink", { expr: { state: "calm", blink: 1 } }]];
const K2 = 190, CW = 260, CH = 290, CY = 640;
faces.forEach(([name, extra], i) => {
  const base = stand(0, {}, P), pose = { ...base, ...extra, head: { ...(base.head ?? {}), ...(extra.head ?? {}) } };
  const { svg, head } = gated(ana, pose, { x: 0, y: 0, k: K2, yaw: 25, on: "floor" }, "face " + name);
  const hx = head.head[0], hy = head.head[1], cx = 30 + CW / 2 + i * (CW + 15);
  g += `<svg x="${cx - CW / 2}" y="${CY}" width="${CW}" height="${CH}" viewBox="${hx - 0.68 * K2} ${hy - 0.72 * K2} ${1.36 * K2} ${1.52 * K2}"><rect x="${hx - K2}" y="${hy - K2}" width="${2 * K2}" height="${3 * K2}" fill="#e6dac4"/>${svg}</svg>`;
  g += label(name, cx, CY + CH + 26);
});
// round 4 row: run (cloth.run 0 vs 1: the hem lifts to 30 % down the shin) and kneel (cloth.kneel 0 vs 1: the skirt pools)
const z0 = (ps) => { const dz = -ps.root[2]; ps.root = [ps.root[0], ps.root[1], 0];
  for (const S of ["L", "R"]) { const f = ps.feet[S]; f.ball = [f.ball[0], f.ball[1], f.ball[2] + dz]; const h = ps.hands?.[S]; if (h) { h.at = [h.at[0], h.at[1], h.at[2] + dz]; if (h.elbow) h.elbow = [h.elbow[0], h.elbow[1], h.elbow[2] + dz]; } }
  return ps; };
const GY2 = 1450, dress = row1[4][0];
g += `<line x1="0" x2="${W}" y1="${GY2}" y2="${GY2}" stroke="#c9b99c" stroke-width="2"/>`;
const run = (cl) => ({ ...z0(walk(0.35, { gait: "run", view: 90 }, P)), cloth: cl }), kn = (cl) => ({ ...z0(kneel(2, {}, P)), cloth: cl });
[[ana, run({ run: 0 }), 90, "run, cloth.run 0"], [ana, run({ run: 1 }), 90, "run, cloth.run 1"], [dress, run({ run: 1 }), 90, "dress run, run 1"],
 [ana, kn({ kneel: 0 }), 40, "kneel, cloth.kneel 0"], [ana, kn({ kneel: 1 }), 40, "kneel, cloth.kneel 1"], [dress, kn({ kneel: 1 }), 40, "dress kneel, kneel 1"],
 [ana, { ...stand(0, {}, P), expr: "lookUp", head: { nod: -18 } }, 25, "look up + nod"]].forEach(([p, ps, yaw, name], i) => {
  const x = 110 + i * 196; g += gated(p, ps, { x, y: GY2, k: K1, yaw, on: "floor" }, name).svg + label(name, x, GY2 + 26, 15);
});
console.log("findings", findings);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${HC}" viewBox="0 0 ${W} ${HC}"><rect width="${W}" height="${HC}" fill="${PAPER}"/>${g}${label("woman v2: stand 4 views + 3 identity swaps; faces at yaw 25 (k " + K2 + "); row 3 round 4: run / kneel cloth weights", W / 2, HC - 14, 16)}</svg>`;
mkdirSync(DIR, { recursive: true });
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: HC } });
const tmp = mkdtempSync(`${tmpdir()}/woman-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: `${DIR}/woman-${TAG}.png` });
await b.close();
console.log("wrote", `${DIR}/woman-${TAG}.png`);
