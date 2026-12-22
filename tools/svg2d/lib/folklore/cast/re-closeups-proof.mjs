// Proof sheets of the props, close-ups and parents (C1). node re-closeups-proof.mjs props|c1|c2|parents|motion <out.svg>   -> prints "w h"
import { writeFileSync } from "node:fs";
import * as RE from "../../legend-re-look.mjs";
import * as RX from "../../legend-re-props.mjs";
const [, , what, out] = process.argv; let W = 1200, H = 900, s = "";
const cell = (x, y, w, h, bg, inner) => { const id = RE.uid("cell"); return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg}"/>${inner}</g>`; };
RE.resetIds();
if (what === "props") {
  W = 1200; H = 1200; RE.mood("calm"); const M = RE.M, k = 300, put = (n, o) => { const p = RX[n](o); console.error(n, p.svg.length); return p.svg; };
  s += cell(0, 0, 600, 400, M.wall, put("envelope", { x: 110, y: 230, k: 260, open: 0 }) + put("envelope", { x: 300, y: 250, k: 260, open: 0.65, ring: true, notes: 0.5 }) + put("envelope", { x: 490, y: 260, k: 260, open: 1, ring: true, hair: true, notes: 1, ang: 8 }));
  s += cell(600, 0, 600, 400, M.wallD, [[0, 0], [40, 0], [80, 0], [130, 0], [66, -90], [75, -60]].map(([yaw, dir], i) => put("ring", { x: 700 + (i % 3) * 200, y: 105 + (i > 2) * 190, r: 78, yaw, dir, roll: -60, glint: i === 1 ? 0.5 : null })).join(""));
  RE.mood("threat"); s += cell(0, 400, 600, 400, M.wall, put("oilLamp", { x: 130, y: 770, k: 330, t: 1 }) + put("oilLamp", { x: 320, y: 770, k: 330, t: 1.4, dip: 0.8 }) + put("oilLamp", { x: 500, y: 770, k: 330, t: 1, out: 0.7 }));
  RE.mood("door"); s += cell(600, 400, 600, 400, M.stone, (() => { const f = RX.fireBowl({ x: 760, y: 770, k: 260, t: 2 }); return f.back + RX.paperHouse({ x: 760, y: 690, k: 260, t: 2, burn: 0.45 }).svg + f.front; })() + put("paperHouse", { x: 1050, y: 640, k: 260 }) + put("shoes", { x: 1050, y: 770, k: 300 }));
  RE.mood("calm"); s += cell(0, 800, 600, 400, M.table, put("bowl", { x: 150, y: 1120, k: 420 }) + put("notes", { x: 430, y: 1000, k: 420 }) + put("shoes", { x: 440, y: 1150, k: 420, one: true }));
  RE.mood("lane"); s += cell(600, 800, 600, 400, M.house, put("hairLock", { x: 700, y: 840, k: 330 }) + put("hairLock", { x: 860, y: 840, k: 330, swing: 26 }) + [0.15, 0.4, 0.7, 0.9].map((b, i) => put("paperHouse", { x: 1000 + (i % 2) * 130, y: 980 + (i > 1) * 190, k: 140, burn: b, t: i })).join(""));
}
writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s}</svg>`); console.log(W, H);
