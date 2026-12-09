// Proof for the crime set bank. node tools/svg2d/lib/crime/sets/proof.mjs [--out <dir>]
//   plates-sets.jpg          each set at t = 0 with its anchors marked, next to the source plate
//   plates-sets-motion.jpg   3 frames per set over 2 s with a camera push (parallax, rain, light, motes)
//   plates-sets-actors.jpg   the traced actors on the anchors (desk, kneel, give / take, stair, umbrella, carry), one frame each (+ full-size PNGs in <out>/sets-actors/)
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { openRenderer } from "./proof-render.mjs";
import { hallWideSet, A as AW } from "./hall-wide.mjs";
import { hallStairSet, A as AS } from "./hall-stair.mjs";
import { hallAisleSet, A as AA, figureFilter as ffA } from "./hall-aisle.mjs";
import { hallDeskSet, A as AD, figureFilter as ffD } from "./hall-desk.mjs";
import { hallCarrySet, A as AC, figureFilter as ffC } from "./hall-carry.mjs";
import { hallCounterSet, A as AK, figureFilter as ffK } from "./hall-counter.mjs";
import { streetSet, A as AT, figureFilter as ffT } from "./street.mjs";
import { figureFilter as ffS } from "./hall-stair.mjs";
import { drawTalker, keyAnchors as kaT } from "../cast/traced/talker.mjs";
import { drawTeller, keyAnchors as kaL } from "../cast/traced/teller.mjs";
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
// ---- actors on the anchors (frame px). every placement also returns the contact deltas printed to the console
const log = [];
function tellerAt(view, x, y, H, flip = 1, id = "t", extra = {}) { return drawTeller({ view, x, y, H, pose: { ground: true, ...extra }, flip, id }); }
function talkerAt(view, x, y, H, flip = 1, id = "k", extra = {}) { return drawTalker({ view, x, y, H, pose: { ground: true, ...extra }, flip, id }); }
const R = await openRenderer(TMP);
const png = (n) => `${TMP}/${n}.png`;
// 1. plates + anchors
for (const [name, fn, A] of SETS) { const S = fn({ t: 0, cam: {} }); await R.render(compose(S) + `<g>${marks(name, A)}</g>`, png(`m-${name}`)); await R.render(compose(S), png(`s-${name}`)); }
// 2. motion: 3 frames over 2 s with a push
for (const [name, fn] of SETS) for (let i = 0; i < 3; i++) { const t = i, u = ease(t / 2), cam = { z: 1 + 0.12 * u, x: (name === "hall-carry" ? 0 : 34 * u), y: 0 }; await R.render(compose(fn({ t: 0.4 + t, cam })), png(`mo-${name}-${i}`)); }
// 3. actors
{
  // desk: Talker "desk" seated, chair at the plate's seat; H from the seat width
  const S = hallDeskSet({ t: 0 }), k = kaT("desk"), a = k.anchors, H = 143, y0 = AD.chair.floorY, x0 = AD.chair.seat.top[1][0] - a.seatTop[1][0] * H;
  log.push(`desk: H ${H}; seat top set y ${f1(AD.chair.seat.top[0][1])} / figure ${f1(y0 - a.seatTop[0][1] * H)}; hand rest set y ${f1(AD.desk.top.restAt[1])} (top ${f1(AD.desk.top.back[0][1])}..${f1(AD.desk.top.front[0][1])}) / figure ${f1(y0 - a.handRest[1] * H)}; hand x set ${f1(AD.desk.top.restAt[0])} / figure ${f1(x0 + a.handRest[0] * H)}`);
  await R.render(compose(S, `<g style="filter:${ffD(x0, y0, 0)}">${talkerAt("desk", x0, y0, H, 1, "dk")}</g>`), png("a-desk"));
  // kneel: Teller "kneel" with the board lip matched at the post
  const K = kaL("kneel"), kb = K.anchors.shelfBoard, hz = AA.floor.horizonY, lip = AA.shelf.board.lip[0];
  let y1 = lip[1] + 1.5 * 150; for (let i = 0; i < 30; i++) { const h = 0.2365 * (y1 - hz); y1 = lip[1] + kb[0][1] * h; } const Hk = 0.2365 * (y1 - hz), xk = lip[0] - kb[0][0] * Hk;
  const S2 = hallAisleSet({ t: 0 });
  log.push(`kneel: H ${f1(Hk)} at (${f1(xk)}, ${f1(y1)}); shelf board key left end y ${f1(y1 - kb[0][1] * Hk)} / set lip ${f1(lip[1])}; board right end y ${f1(y1 - kb[1][1] * Hk)} x ${f1(xk + kb[1][0] * Hk)} / set lip at that x ${f1(AA.shelf.board.lip[0][1] + (xk + kb[1][0] * Hk - lip[0]) / (AA.shelf.board.lip[1][0] - lip[0]) * (AA.shelf.board.lip[1][1] - lip[1]))}`);
  await R.render(compose(S2, `${S2.shadow(xk + Hk, y1, Hk * 2, Hk * 0.3)}<g style="filter:${ffA(xk, y1, 0)}">${tellerAt("kneel", xk, y1, Hk, 1, "kn")}</g>`), png("a-kneel"));
  // counter: Talker give (left, facing right) + Teller take (right, flip -1)
  const S3 = hallCounterSet({ t: 0 }), g = AK.spots.giver, tk = AK.spots.taker, kg = kaT("give").anchors, kt = kaL("take").anchors;
  log.push(`counter: giver head ${g.head} at (${g.x}, ${g.y}); envelope free end figure (${f1(g.x + kg.freeEnd[0] * g.head)}, ${f1(g.y - kg.freeEnd[1] * g.head)}) / taker grip (${f1(tk.x - kt.grip[0] * tk.head)}, ${f1(tk.y - kt.grip[1] * tk.head)}); counter top lip y ${f1(AK.counter.top.front[0][1])}`);
  await R.render(compose(S3, `${S3.shadow(g.x + g.head, g.y, g.head * 1.4, g.head * 0.25)}${S3.shadow(tk.x - g.head, tk.y, g.head * 1.4, g.head * 0.25)}<g style="filter:${ffK(g.x, g.y, 0)}">${talkerAt("give", g.x, g.y, g.head, 1, "gv")}</g><g style="filter:${ffK(tk.x, tk.y, 0)}">${tellerAt("take", tk.x, tk.y, tk.head, -1, "tk")}</g>`), png("a-counter"));
  // stair: Teller "stair" on tread 3, grip on the rail
  const S4 = hallStairSet({ t: 0 }), ks = kaL("stair").anchors;
  for (const i of [3, 5]) { const c = AS.stair.climb(i); log.push(`stair ${i}: H ${c.H} origin (${c.x}, ${c.y}); near tread lip y ${f1(AS.stair.lipAt(i, c.x))}; far foot tread y (key ${f1(c.y - ks.treadF[0][1] * c.H)}) vs lips ${[i + 1, i + 2, i + 3].map((j) => `${j}: ${f1(AS.stair.lipAt(j, c.x + 1.4 * c.H))}`).join(", ")}; grip ${c.grip.map(f1)} rail y at grip x ${f1(AS.rail.at(c.grip[0]))}`); }
  const c3 = AS.stair.climb(3);
  await R.render(compose(S4, `<g style="filter:${ffS(c3.x, c3.y, 0)}">${tellerAt("stair", c3.x, c3.y, c3.H, 1, "st")}</g>`), png("a-stair"));
  const c5 = AS.stair.climb(5); await R.render(compose(S4, `<g style="filter:${ffS(c5.x, c5.y, 0)}">${tellerAt("stair", c5.x, c5.y, c5.H, 1, "st5")}</g>`), png("a-stair5"));
  // street: Teller umbrella on the walk line
  const S5 = streetSet({ t: 0.6 }), w = AT.walk.at(0.3), fig = tellerAt("umbrella", w.x, w.y, w.head, 1, "um");
  await R.render(compose(S5, `${S5.shadow(w.x, w.y, w.head * 1.2, w.head * 0.18, 0.7)}<g style="filter:${ffT(w.x, w.y, 0.6)}">${fig}</g>`, S5.reflect(`<g style="filter:${ffT(w.x, w.y, 0.6)}">${fig}</g>`, w.x, w.y, 0.6, 0.3)), png("a-street"));
  // carry: Talker carry in the aisle
  const S6 = hallCarrySet({ t: 0 }), cw = AC.aisle.at(0.2), tw = talkerAt("carry", cw.x, cw.y, cw.head, 1, "cr");
  await R.render(compose(S6, `${S6.shadow(cw.x, cw.y, cw.head * 1.3, cw.head * 0.22)}<g style="filter:${ffC(cw.x, cw.y, 0)}">${tw}</g>`), png("a-carry"));
  // wide: a few people on the anchors (scale check): clerk behind the counter, a customer in front, a climber at the stair foot
  const S7 = hallWideSet({ t: 0 }), cs = AW.counter.spots, sf = AW.stair.foot;
  await R.render(S7.back + S7.mid + `<g transform="${S7.xf.ground}">${tellerAt("take", cs.behind.x - 80, cs.behind.y, cs.behind.head, -1, "w1")}${talkerAt("give", cs.front.x - 120, cs.front.y, cs.front.head, 1, "w2")}${tellerAt("stair", sf.x + 60, sf.y, sf.head, 1, "w3")}</g>` + S7.front + S7.light, png("a-wide"));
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
