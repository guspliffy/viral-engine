// Proof for the crime set bank. node tools/svg2d/lib/crime/sets/proof.mjs [--out <dir>]
//   plates-sets.jpg          each set at t = 0 with its anchors marked, next to the source plate
//   plates-sets-motion.jpg   3 frames per set over 2 s with a camera push (parallax, rain, light, motes)
//   plates-sets-actors.jpg   the traced actors as the base-actions board stages them (wide, desk, kneel, counter, stair x2, carry, street), one mid frame each (+ full-size PNGs in <out>/sets-actors/)
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { openRenderer } from "./proof-render.mjs";
import { hallWideSet, A as AW } from "./hall-wide.mjs";
import { hallStairSet, A as AS } from "./hall-stair.mjs";
import { hallAisleSet, A as AA } from "./hall-aisle.mjs";
import { hallDeskSet, A as AD } from "./hall-desk.mjs";
import { hallCarrySet, A as AC } from "./hall-carry.mjs";
import { hallCounterSet, A as AK } from "./hall-counter.mjs";
import { streetSet, A as AT } from "./street.mjs";
const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const OUT = arg("out", "/mnt/project-files/videos/old-cartoon/crime-base"), TMP = "/tmp/claude-0/crime-work/proof", PLATES = "/mnt/project-files/base-crime/codex/out";
mkdirSync(TMP, { recursive: true }); mkdirSync(`${OUT}/sets-actors`, { recursive: true });
const f1 = (v) => Math.round(v * 10) / 10, ease = (u) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));
const SETS = [["hall-wide", hallWideSet, AW], ["hall-stair", hallStairSet, AS], ["hall-aisle", hallAisleSet, AA], ["hall-desk", hallDeskSet, AD], ["hall-carry", hallCarrySet, AC], ["hall-counter", hallCounterSet, AK], ["street", streetSet, AT]];
const compose = (S, actors = "", reflect = "") => S.back + S.mid + `<g transform="${S.xf.ground}">${reflect}${actors}</g>` + (S.mid2 || "") + S.front + S.light;
// ---- anchor marks (frame px)
const line = (a, b, c = "#f0f", w = 3, d = "") => `<line x1="${f1(a[0])}" y1="${f1(a[1])}" x2="${f1(b[0])}" y2="${f1(b[1])}" stroke="${c}" stroke-width="${w}" ${d ? `stroke-dasharray="${d}"` : ""}/>`;
const dot = (p, c = "#0ff", r = 7) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${c}" stroke="#000" stroke-width="1.5"/>`;
const bars = (A, xs, ys, c = "#ff0") => ys.map((y, i) => { const h = A.floor.scaleAt(y) * 7.4; return line([xs[i % xs.length], y], [xs[i % xs.length], y - h], c, 3) + `<text x="${xs[i % xs.length] + 6}" y="${y - h / 2}" font-size="22" fill="${c}" stroke="#000" stroke-width="0.6">head ${f1(A.floor.scaleAt(y))}</text>`; }).join("");
function marks(name, A) {
  let s = A.floor ? line([0, A.floor.horizonY], [1080, A.floor.horizonY], "#0cf", 2, "10 8") : "";
  if (name === "hall-wide") s += bars(A, [300, 560, 800], [1100, 1400, 1700], "#ff0") + line(...A.counter.top.front, "#f0f") + line([A.counter.x0, A.counter.baseY], [A.counter.x1, A.counter.baseY], "#f0f") + dot([A.stair.foot.x, A.stair.foot.y]) + line(...A.stair.rail, "#0ff") + dot([A.counter.spots.front.x, A.counter.spots.front.y], "#f80") + dot([A.counter.spots.behind.x, A.counter.spots.behind.y], "#f80");
  if (name === "hall-stair") { for (const t of A.stair.treads) s += line([t.x0, t.y0], [1080, t.y1], "#f0f", 2); s += line(A.rail.p0, A.rail.p1, "#0ff", 3); for (const i of [1, 3, 5, 7]) { const c = A.stair.climb(i); s += dot([c.x, c.y], "#ff0") + dot(c.grip, "#0f0") + line([c.x, c.y], [c.x, c.y - c.H * 7.4], "#ff0", 2); } s += bars(A, [300, 600], [1650, 1800], "#ff0"); }
  if (name === "hall-aisle") s += line(...A.shelf.board.lip, "#f0f", 4) + line(...A.shelf.board.top, "#fa0", 3) + line([A.shelf.post.x0, 0], [A.shelf.post.x0, A.shelf.post.base], "#0ff", 2) + line([A.table.x0, A.table.top], [A.table.x1, A.table.top], "#0f0", 3) + bars(A, [200, 420], [1400, 1700], "#ff0");
  if (name === "hall-desk") s += line(...A.desk.top.front, "#f0f", 4) + line(...A.desk.top.back, "#f0f", 2) + dot(A.desk.top.restAt, "#ff0") + line(...A.chair.seat.top, "#0ff", 4) + dot(A.chair.seat.point, "#0f0") + line(...A.chair.back, "#0ff", 4) + line([100, A.desk.floorY], [1000, A.desk.floorY], "#f80", 2) + bars(A, [160, 520], [1332, 1400], "#ff0");
  if (name === "hall-carry") s += line(...A.aisle.left, "#0ff", 3) + line(...A.aisle.right, "#0ff", 3) + line(...A.aisle.centre.slice(0, 2), "#f0f", 3) + [0, 0.25, 0.5, 0.75].map((u) => { const p = A.aisle.at(u); return dot([p.x, p.y], "#ff0") + line([p.x, p.y], [p.x, p.y - p.head * 7.4], "#ff0", 2) + `<text x="${p.x + 10}" y="${p.y - p.head * 3.5}" font-size="22" fill="#ff0" stroke="#000" stroke-width="0.6">${p.head}</text>`; }).join("");
  if (name === "hall-counter") s += line(...A.counter.top.front, "#f0f", 4) + line([0, A.counter.baseY], [1080, A.counter.baseY], "#f0f", 3) + Object.entries(A.spots).map(([k, p]) => dot([p.x, p.y], k === "giver" || k === "taker" ? "#ff0" : "#0f0") + line([p.x, p.y], [p.x, p.y - p.head * 7.4], k === "giver" || k === "taker" ? "#ff0" : "#0f0", 3)).join("");
  if (name === "street") s += line(...A.walk.pts, "#f0f", 4) + [0, 0.25, 0.5, 0.75].map((u) => { const p = A.walk.at(u); return dot([p.x, p.y], "#ff0") + line([p.x, p.y], [p.x, p.y - p.head * 7.4], "#ff0", 3); }).join("") + line(...A.curb, "#0ff", 3) + line(...A.facadeBase.slice(0, 2), "#0f0", 3) + line(...A.facadeBase.slice(1, 3), "#0f0", 3) + line(...A.facadeBase.slice(2, 4), "#0f0", 3) + dot([A.vp[0], A.vp[1]], "#f80", 9);
  return s;
}
const log = [];
const R = await openRenderer(TMP);
const png = (n) => `${TMP}/${n}.png`;
// 1. plates + anchors
for (const [name, fn, A] of SETS) { const S = fn({ t: 0, cam: {} }); await R.render(compose(S) + `<g>${marks(name, A)}</g>`, png(`m-${name}`)); await R.render(compose(S), png(`s-${name}`)); }
// 2. motion: 3 frames over 2 s with a push
for (const [name, fn] of SETS) for (let i = 0; i < 3; i++) { const t = i, u = ease(t / 2), cam = { z: 1 + 0.12 * u, x: (name === "hall-carry" ? 0 : 34 * u), y: 0 }; await R.render(compose(fn({ t: 0.4 + t, cam })), png(`mo-${name}-${i}`)); }
// 3. actors: the base-actions board's own staging (scenes/crime-base-actions.mjs draws sets + actors + light), one mid frame per shot (the two stair tiles at 25 % and 75 % of the climb)
{
  const B = await import("../../../scenes/crime-base-actions.mjs");
  const at = (id, k) => { const s = B.TIMELINE.find((x) => x.id === id); return s.at + k * (s.end - s.at); };
  for (const [n, id, k] of [["wide", "1-wide", 0.5], ["desk", "2-desk", 0.5], ["kneel", "3-aisle", 0.5], ["counter", "4-counter", 0.5], ["stair", "5-stair", 0.25], ["stair5", "5-stair", 0.75], ["carry", "6-carry", 0.5], ["street", "7-street", 0.5]]) {
    const t = at(id, k); log.push(`${n}: ${id} at ${t.toFixed(2)} s`); await R.render(B.draw(t), png(`a-${n}`));
  }
}
await R.close();
// ---- sheets
writeFileSync(`${TMP}/log.txt`, log.join("\n")); console.log(log.join("\n"));
const names = SETS.map((s) => s[0]);
execFileSync("python3", ["-I", "-c", `
from PIL import Image
import sys
T='${TMP}'; P='${PLATES}'; O='${OUT}'
names=${JSON.stringify(names)}
tw,th=300,533
S=Image.new('RGB',(tw*2*4,th*2),(20,20,20))
for i,n in enumerate(names):
    x=(i%4)*tw*2; y=(i//4)*th
    S.paste(Image.open(f'{P}/{n}.png').convert('RGB').resize((tw,th),Image.LANCZOS),(x,y)); S.paste(Image.open(f'{T}/m-{n}.png').convert('RGB').resize((tw,th),Image.LANCZOS),(x+tw,y))
S.save(f'{O}/plates-sets.jpg',quality=90)
tw,th=240,427
M=Image.new('RGB',(tw*7,th*3),(20,20,20))
for i,n in enumerate(names):
    for k in range(3): M.paste(Image.open(f'{T}/mo-{n}-{k}.png').convert('RGB').resize((tw,th),Image.LANCZOS),(i*tw,k*th))
M.save(f'{O}/plates-sets-motion.jpg',quality=90)
acts=['desk','kneel','counter','stair','stair5','street','carry','wide']
tw,th=405,720
A=Image.new('RGB',(tw*4,th*2),(20,20,20))
for i,n in enumerate(acts): A.paste(Image.open(f'{T}/a-{n}.png').convert('RGB').resize((tw,th),Image.LANCZOS),((i%4)*tw,(i//4)*th))
A.save(f'{O}/plates-sets-actors.jpg',quality=90)
import shutil
for n in acts: shutil.copy(f'{T}/a-{n}.png', f'{O}/sets-actors/{n}.png')
print('sheets written to',O)
`]);
