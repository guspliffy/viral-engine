// Big kids RIDING proof (sheet B2): each traced drawing beside its sheet crop, then the riders with the three heads, then on the kelpie.
//   node tools/svg2d/lib/folklore/cast/ride-proof.mjs [out.png]  -> /mnt/project-files/base-folklore/kelpie-cast/ride-proof-v3.png (1800 px wide) + 2x crops of the kelpie scenes (ride-proof-v2.crops.png, python PIL)
import { createRequire } from "node:module";
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { drawRider, drawRideBody, drawSeat, backLine, seatOnKelpie, headSize } from "./ride.mjs";
import { drawKelpieLong } from "./kelpie-long.mjs";
import { loadTraced } from "./traced.mjs";

const DIR = "/mnt/project-files/base-folklore", TR = new URL("./trace/ride/", import.meta.url);
const cfg = JSON.parse(readFileSync(new URL("./trace/ride-seeds.json", import.meta.url)));
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const OUT = process.argv[2] || `${DIR}/kelpie-cast/ride-proof-v3.png`;
mkdirSync(`${DIR}/kelpie-cast`, { recursive: true });
const sheet = `file://${DIR}/sheets/kelpie/B2.png`, PAPER = "#faede0", INK = "#6a3b2a", W = 1800;
const VS = ["side", "front", "mount", "wave", "push", "lean"];
let g = "", Y = 0;
const label = (t, x, y, sz = 20) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${INK}">${t}</text>`;
const line = (y) => `<line x1="20" x2="${W - 20}" y1="${y}" y2="${y}" stroke="#d8b894" stroke-width="2"/>`;
const crop = (v, x, y, s, id) => { const [bx, by, bx1, by1] = cfg.views[v].box, w = (bx1 - bx) * s, h = (by1 - by) * s;
  return { w, h, svg: `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><image href="${sheet}" x="${x - bx * s}" y="${y - by * s}" width="${1536 * s}" height="${1024 * s}"/></g>` }; };
// row 1: sheet crop above, traced drawing below, same scale (origin = the traced origin, x4 px / 4)
{ g += label("Traced drawings: sheet (top) and the coded rider (bottom), same scale. Grey beam = the sheet's, not drawn.", 20, 28); Y = 40;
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
// ---- seated on the kelpie (drawKelpieLong, K3-d bodies; back line = the barrel+fore+hind upper edge, so seat, hands and dangling legs are COMPUTED, not placed).
//   x in H from the chest (kelpie origin). Each scene is built at the origin, measured in the browser (getBBox), then laid in rows with its title ABOVE it (never under a tail).
const contact = [], scenes = [];
const KH = 62, T3 = 32;   // T3: tilt cap for the sloped 3/4 backs (the back slopes ~28-34 deg under the hands)
const SC = [
  ["stand long: side x3 (seats 3, 5, 1)", "stand", [{ seat: 3, view: "side", x: -5.2 }, { seat: 5, view: "side", x: -3.7 }, { seat: 1, view: "side", x: -1.7 }]],
  ["stand long: mount (3), wave (1)", "stand", [{ seat: 3, view: "mount", x: -5.2 }, { seat: 1, view: "wave", x: -1.3 }]],
  ["stand long: push (7), side (2 Resi), side (8)", "stand", [{ seat: 7, view: "push", x: -4.4 }, { seat: 2, view: "side", x: -2.9 }, { seat: 8, view: "side", x: -1.3 }]],
  ["stand long: wave (6 Resi), side (9 Resi), side (5 big boy)", "stand", [{ seat: 6, view: "wave", x: -4.9 }, { seat: 9, view: "side", x: -3.4 }, { seat: 5, view: "side", x: -1.8 }]],
  ["3/4 kneel long: front (3), front (1)", "tqkneel", [{ seat: 3, view: "front", x: -3.6, tilt: T3 }, { seat: 1, view: "front", x: -1.9, tilt: T3 }]],
  ["3/4 kneel long: lean (5 scream), front (2 Resi)", "tqkneel", [{ seat: 5, view: "lean", x: -4.1, tilt: T3 }, { seat: 2, view: "front", x: -1.6, tilt: T3 }]],
  ["3/4 kneel long: push (7), lean (1 Isla scream)", "tqkneel", [{ seat: 7, view: "push", x: -3.5, tilt: T3 }, { seat: 1, view: "lean", x: -1.6, tilt: T3 }]],
  ["3/4 stand long: front (3), front (9 Resi)", "tq", [{ seat: 3, view: "front", x: -3.6, tilt: T3 }, { seat: 9, view: "front", x: -1.9, tilt: T3 }]],
];
const ovl = (a, b) => { const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return w > 0 && h > 0 ? (w * h) / Math.min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1])) : 0; };
SC.forEach(([title, kview, riders], si) => {
  const k = drawKelpieLong(kview, 0, 0, KH, { stretch: 2.5, pose: { ground: true } }); let body = k; const hb = [];
  riders.forEach((r, i) => { const o = seatOnKelpie(k, { seat: r.seat, view: r.view, x: r.x * KH, H: KH, id: `s${si}r${i}`, expr: r.expr, pose: r.pose, maxTilt: r.tilt ?? 14 });
    body += `<g id="rd${si}_${i}">${o.svg}</g>`; hb.push(o.head);
    const mx = Math.max(0, ...o.gaps.map(Math.abs));
    contact.push(`${title} | seat ${r.seat} ${r.view} x ${r.x}: tilt ${o.tilt.toFixed(1)} deg, lift ${(-o.dy).toFixed(1)} px, hands vs back line (+ floats, - sunk) ${o.gaps.map((v) => v.toFixed(1)).join(" / ") || "-"} px, max ${mx.toFixed(1)} ${mx <= 2 ? "OK" : "OPEN"}  (H ${KH}, head scale ${(1 / headSize(r.view, "isla")).toFixed(2)} isla)`); });
  for (let i = 1; i < riders.length; i++) contact.push(`   heads ${i} -> ${i + 1}: spacing ${((riders[i].x - riders[i - 1].x)).toFixed(2)} H seat to seat, head-centre ${(((hb[i][0] + hb[i][2]) - (hb[i - 1][0] + hb[i - 1][2])) / 2 / KH).toFixed(2)} H, overlap ${(ovl(hb[i - 1], hb[i]) * 100).toFixed(0)} % of the smaller head box`);
  scenes.push({ title, body });
});
const b = await chromium.launch();
const measure = await b.newPage({ viewport: { width: 2400, height: 1600 } });
await measure.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1600" viewBox="-1200 -1200 2400 1600" style="overflow:visible">${scenes.map((c, i) => `<g id="sc${i}">${c.body}</g>`).join("")}</svg></body>`);
const bbs = await measure.evaluate((n) => Array.from({ length: n }, (_, i) => { const r = document.getElementById("sc" + i).getBBox(); return [r.x, r.y, r.width, r.height]; }), scenes.length);
// flow: rows of up to two scenes (side by side if they fit 1760 px), title band 30 px above each scene
const PAD = 14, boxes = [];
{ g += label("On the kelpie (stand / 3/4 kneel / 3/4 stand long, K3-d): riders at one scale (H = 62 px), seat = the barrel's upper edge; titles above each scene", 20, Y + 28); Y += 40;
  let i = 0; while (i < scenes.length) { const row = [i]; if (i + 1 < scenes.length && bbs[i][2] + bbs[i + 1][2] + 3 * 30 + 2 * PAD * 2 <= W - 40) row.push(i + 1);
    const hh = Math.max(...row.map((j) => bbs[j][3] + 2 * PAD)); let X = 20;
    row.forEach((j) => { const [bx, by, bw, bh] = bbs[j], dx = X + PAD - bx, dy = Y + 30 + PAD - by;
      g += `<text x="${X}" y="${Y + 20}" font-family="Georgia, serif" font-size="15" fill="${INK}">${scenes[j].title}</text><g transform="translate(${dx.toFixed(1)},${dy.toFixed(1)})">${scenes[j].body}</g>`;
      boxes.push({ j, x: X, y: Y + 30, w: bw + 2 * PAD, h: bh + 2 * PAD, dx, dy }); X += bw + 2 * PAD + 30; });
    if (X - 30 > W - 20) throw new Error("scene row wider than the page");
    Y += 30 + hh + 14; i += row.length; }
  g += line(Y); }
const Ht = Math.ceil(Y + 10);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Ht}" viewBox="0 0 ${W} ${Ht}"><rect width="${W}" height="${Ht}" fill="${PAPER}"/>${g}</svg>`;
const tmp = mkdtempSync(`${tmpdir()}/ride-proof-`) + "/p.html";
writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
for (const sc of [1, 2]) {
  const pg = await b.newPage({ viewport: { width: W, height: Ht }, deviceScaleFactor: sc });
  await pg.goto("file://" + tmp, { waitUntil: "load" });
  if (sc === 1) await pg.screenshot({ path: OUT });
  else {
    // crop rectangle per scene = the union of its riders' boxes (page px), padded
    const rects = await pg.evaluate((cnt) => cnt.map((n, j) => { let u = null; for (let i = 0; i < n; i++) { const r = document.getElementById(`rd${j}_${i}`).getBoundingClientRect(); u = u ? [Math.min(u[0], r.left), Math.min(u[1], r.top), Math.max(u[2], r.right), Math.max(u[3], r.bottom)] : [r.left, r.top, r.right, r.bottom]; } return u; }), SC.map((s) => s[2].length));
    await pg.screenshot({ path: OUT.replace(/\.png$/, ".x2.png") });
    writeFileSync(OUT.replace(/\.png$/, ".crops.json"), JSON.stringify({ rects, titles: SC.map((s) => s[0]) }));
  }
  await pg.close();
}
await b.close();
console.log(contact.join("\n"));
console.log("wrote", OUT, W + "x" + Ht);
