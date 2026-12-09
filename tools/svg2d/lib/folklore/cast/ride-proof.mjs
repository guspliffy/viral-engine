// Big kids RIDING proof (sheet B2): each traced drawing beside its sheet crop, then the riders with the three heads, then on the kelpie.
//   node tools/svg2d/lib/folklore/cast/ride-proof.mjs [out.png]  -> /mnt/project-files/base-folklore/kelpie-cast/ride-proof-v1.png (1800 px wide)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { drawRider, drawRideBody, drawSeat, backLine, seatOnKelpie } from "./ride.mjs";
import { drawKelpieLong } from "./kelpie-long.mjs";
import { loadTraced } from "./traced.mjs";

const DIR = "/mnt/project-files/base-folklore", TR = new URL("./trace/ride/", import.meta.url);
const cfg = JSON.parse(readFileSync(new URL("./trace/ride-seeds.json", import.meta.url)));
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const OUT = process.argv[2] || `${DIR}/kelpie-cast/ride-proof-v1.png`;
mkdirSync(`${DIR}/kelpie-cast`, { recursive: true });
const sheet = `file://${DIR}/sheets/kelpie/B2.png`, PAPER = "#faede0", INK = "#6a3b2a", W = 1800;
const VS = ["side", "front", "mount", "wave", "push", "lean"];
let g = "", Y = 0;
const label = (t, x, y, sz = 20) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const line = (y) => `<line x1="20" x2="${W - 20}" y1="${y}" y2="${y}" stroke="#d8b894" stroke-width="2"/>`;
const crop = (v, x, y, s, id) => { const [bx, by, bx1, by1] = cfg.views[v].box, w = (bx1 - bx) * s, h = (by1 - by) * s;
  return { w, h, svg: `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><image href="${sheet}" x="${x - bx * s}" y="${y - by * s}" width="${1536 * s}" height="${1024 * s}"/></g>` }; };
// row 1: sheet crop above, traced drawing below, same scale (origin = the traced origin, x4 px / 4)
{ g += label("Traced drawings: sheet (top) and the coded rider (bottom), same scale. Grey beam = the sheet's, not drawn; the dashed line is the seat line used to sit on the kelpie.", 20, 28); Y = 40;
  const s = 0.62, gap = 14; let X = 20, hMax = 0; const top = Y;
  for (const v of VS) { const c = crop(v, X, top, s, "c" + v); g += c.svg; hMax = Math.max(hMax, c.h); X += c.w + gap; }
  X = 20;
  for (const v of VS) { const c = crop(v, X, top, s, "d" + v), T = loadTraced(TR, v), ox = X + (T.origin[0] / 4) * s, oy = top + hMax + 8 + (T.origin[1] / 4) * s;
    g += `<rect x="${X}" y="${top + hMax + 8}" width="${c.w}" height="${c.h}" fill="#faede0" stroke="#e5cfb4"/>` + drawRideBody({ view: v, x: ox, y: oy, H: (T.Hpx / 4) * s, id: "t" + v });
    g += label(v, X + 4, top + 2 * hMax + 28, 16); X += c.w + gap; }
  Y = top + 2 * hMax + 44; g += line(Y); }
// rows 2-3: the rider on a beam, heads isla / boyk / resi
const BEAMC = "#b5b0ab";
function row(title, list, H, cell) {
  g += label(title, 20, Y + 28); Y += 40; const fy = Y + H * 3.6; let X = 20 + cell / 2;
  g += `<rect x="20" y="${fy}" width="${W - 40}" height="${H * 0.5}" fill="${BEAMC}" stroke="#8a8581" stroke-width="2"/>`;
  for (const [t, o] of list) {
    g += drawRider({ x: X, y: fy, H, id: "r" + X, ...o }) + label(t, X - cell / 2 + 4, fy + H * 0.5 + 18, 14); X += cell; }
  Y = fy + H * 2.9; g += line(Y);
}
row("Seat on a beam (head units: H = 66 px), the sheet's own Isla head", VS.map((v) => [v, { view: v }]), 66, 290);
row("Head K (the boys): smile / laugh / shock / scream by drawing", VS.map((v) => ["K " + v, { view: v, head: "boyk" }]), 66, 290);
row("Head R (Resi, seats 2, 6, 9)", VS.map((v) => ["R " + v, { view: v, head: "resi" }]), 66, 290);
// rows 5-7: seated on the kelpie (drawKelpieLong, K3-d bodies; the back line = the barrel's upper edge, so the seat, the hands and the dangling legs are COMPUTED, not placed)
//   x in H from the chest; the rider's seat y = backLine(x). The contact log: how far each rider's hands sit from the back line (px, + = floating, - = sunk into it)
const contact = [];
function scene(title, kview, stretch, riders, X0, Y0, KH, cellW) {
  const k = drawKelpieLong(kview, X0 + cellW * 0.78, Y0, KH, { stretch, pose: { ground: true } }), bl = backLine(k);
  g += k; 
  riders.forEach((r, i) => { const x = X0 + cellW * 0.78 + r.x * KH;
    const o = seatOnKelpie(k, { seat: r.seat, view: r.view, x, H: KH, id: `s${X0}${Y0}${i}`, expr: r.expr, pose: r.pose, maxTilt: r.tilt ?? 14 }); g += o.svg;
    contact.push(`${title} | seat ${r.seat} ${r.view}: tilt ${o.tilt.toFixed(1)} deg, lift ${(-o.dy).toFixed(1)} px, hands vs back line (+ floats, - sunk) ${o.gaps.map((v) => v.toFixed(1)).join(" / ")} px  (H ${KH})`); });
  g += `<text x="${X0 + 4}" y="${Y0 + 18}" font-family="Georgia, serif" font-size="15" fill="${INK}" stroke="${PAPER}" stroke-width="4" paint-order="stroke">${title}</text>`;
}
const KH = 62, CW = 900, SH = KH * 8.3;
const kscenes = [
  [["stand long: side x3 (seats 3, 5, 1)", "stand", 2.5, [{ seat: 3, view: "side", x: -3.4 }, { seat: 5, view: "side", x: -2.3 }, { seat: 1, view: "side", x: -1.3 }]],
   ["stand long: mount (3), wave (1)", "stand", 2.5, [{ seat: 3, view: "mount", x: -3.0 }, { seat: 1, view: "wave", x: -1.3 }]]],
  [["stand long: push (7), side (2 Resi), side (8)", "stand", 2.5, [{ seat: 7, view: "push", x: -3.3 }, { seat: 2, view: "side", x: -2.2 }, { seat: 8, view: "side", x: -1.2 }]],
   ["stand long: side (9 Resi), wave (6 Resi), side (5 big boy)", "stand", 2.5, [{ seat: 9, view: "side", x: -3.4 }, { seat: 6, view: "wave", x: -2.3 }, { seat: 5, view: "side", x: -1.2 }]]],
];
const kq = [
  [["3/4 kneel long: front (3), front (1)", "tqkneel", 2.5, [{ seat: 3, view: "front", x: -3.0 }, { seat: 1, view: "front", x: -1.7 }]],
   ["3/4 kneel long: lean (5 scream), front (2 Resi)", "tqkneel", 2.5, [{ seat: 5, view: "lean", x: -3.3 }, { seat: 2, view: "front", x: -1.7 }]]],
  [["3/4 kneel long: push (7), lean (1 Isla scream)", "tqkneel", 2.5, [{ seat: 7, view: "push", x: -3.0 }, { seat: 1, view: "lean", x: -1.7 }]],
   ["3/4 stand long: front (3), front (9 Resi)", "tq", 2.5, [{ seat: 3, view: "front", x: -3.0 }, { seat: 9, view: "front", x: -1.9 }]]],
];
for (const [rows, hh, ttl] of [[kscenes, SH, "On the kelpie, side (stand long, K3-d): riders at one scale (H = 62 px), seat = the barrel's upper edge"], [kq, KH * 6.6, "On the kelpie, 3/4 front (kneel / stand long): both legs hang down the near flank (the drawn legs)"]]) {
  g += label(ttl, 20, Y + 28); Y += 40;
  for (const row of rows) { const hh2 = row.some((r) => r[1] === "tq") ? SH : hh; row.forEach(([t, kv, st, rs], c) => scene(t, kv, st, rs, 10 + c * CW, Y + hh2 - 10, KH, CW)); Y += hh2 + 34; }
  g += line(Y);
}
const Ht = Math.ceil(Y + 10);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: Ht } });
const tmp = mkdtempSync(`${tmpdir()}/ride-proof-`) + "/p.html";
writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
await pg.goto("file://" + tmp, { waitUntil: "load" }); await pg.screenshot({ path: OUT }); await b.close();
console.log(contact.join("\n"));
console.log("wrote", OUT, W + "x" + Ht);
