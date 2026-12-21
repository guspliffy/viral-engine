// Cast line-up proof: the kelpie (K1 stand, side) + six people (Mama shawl M1 tq, Papa tq, Isla B1-b, Boy K tq, Calum C1, Resi tq)
// all drawn at ONE H on ONE ground line. Calls only the public draw functions (kelpie.mjs, mama-shawl.mjs, papa.mjs, isla.mjs, boyk.mjs, calum.mjs, resi.mjs).
//   node tools/svg2d/lib/folklore/cast/lineup-proof.mjs [tag]   -> /mnt/project-files/base-folklore/kelpie-cast/lineup-<tag>.png (1080x1920) + lineup-<tag>-2x.png (<= 2400 wide strip) + .jpg / .partN.jpg copies
// H is solved so the kelpie + 6 people fit the frame with small gaps (no overlap). Names under each actor are on the PROOF ONLY (not a video frame).
// Boy K has no standalone body of his own: he is boykOn() = Isla's tq body with his head (as the rides' standing boy); his view is "tq".
// Limb gate: every actor is drawn with the arm / leg logs on and judged with armcheck's and legcheck's judge() (kelpie: the proof's creature check, as kelpie-proof.mjs).
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { drawKelpie } from "./kelpie.mjs";
import { drawMamaShawl } from "./mama-shawl.mjs";
import { drawPapa } from "./papa.mjs";
import { drawIsla } from "./isla.mjs";
import { boykOn } from "./boyk.mjs";
import { drawCalum } from "./calum.mjs";
import { drawResi } from "./resi.mjs";
import { judge as armJudge } from "../../../armcheck.mjs";
import { judge as legJudge, pairJudge } from "../../../legcheck.mjs";

const DIR = "/mnt/project-files/base-folklore/kelpie-cast", TAG = process.argv[2] || "v1";
const PAPER = "#faede0", INK = "#6a3b2a", GREY = "#8a8581", GROUNDC = "#b99779";
const FW = 1080, FH = 1920, GY = Math.round(FH * 0.78), MARGIN = 28, GAP = 20;   // ground line at 78 % of the frame
// [name, label, draw(o) -> svg, kind]. o = { x, y, H, id }; every actor stands (pose.ground) in its tq / side stand view, default expression.
const ACTORS = [
  ["kelpie", "Kelpie K1 stand", (o) => drawKelpie({ view: "stand", x: o.x, y: o.y, H: o.H, pose: { ground: true }, id: o.id, palette: "film" }), "kelpie"],
  ["mama", "Mama M1", (o) => drawMamaShawl({ view: "tq", x: o.x, y: o.y, H: o.H, pose: { ground: true }, id: o.id }), "person"],
  ["papa", "Papa", (o) => drawPapa({ view: "tq", x: o.x, y: o.y, H: o.H, pose: { ground: true }, id: o.id }), "person"],
  ["calum", "Calum C1", (o) => drawCalum({ view: "tq", x: o.x, y: o.y, H: o.H, pose: { ground: true }, id: o.id }), "person"],
  ["isla", "Isla B1-b", (o) => drawIsla({ view: "tq", x: o.x, y: o.y, H: o.H, pose: { ground: true }, id: o.id }), "person"],
  ["boyk", "Boy K", (o) => boykOn({ view: "tq", x: o.x, y: o.y, H: o.H, pose: { ground: true }, id: o.id }), "person"],
  ["resi", "Resi", (o) => drawResi({ view: "tq", x: o.x, y: o.y, H: o.H, pose: { ground: true }, id: o.id }), "person"],
];
// ---- gate: draw once with the logs on
function gateDraw(a, o) {
  globalThis.__ARMLOG = []; globalThis.__LEGLOG = [];
  const svg = a[2](o); const A = globalThis.__ARMLOG, L = globalThis.__LEGLOG; globalThis.__ARMLOG = globalThis.__LEGLOG = null;
  const F = [];
  if (a[3] === "kelpie") {   // creature check as kelpie-proof.mjs (LEG_RATIO only when thigh/shin drifts > 12 % from the drawing's own, KNEE_BACK > 0.06 leg/H, drawn FOOT_UP folds allowed)
    const dd = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    for (const e of L) { const th = dd(e.hip, e.knee), sh = dd(e.knee, e.ankle), nm = (e.owner.split(".")[1] ?? e.owner);
      for (const f of legJudge(e)) {
        if (f.kind === "LEG_RATIO") { if (Math.abs(Math.log(th / sh / e.restRatio)) > 0.12) F.push(`${nm} LEG_RATIO drift`); }
        else if (f.kind === "KNEE_BACK") { if (f.v > 0.06 * (th + sh) / e.headH) F.push(`${nm} ${f.kind} ${f.text}`); }
        else if (f.kind === "FOOT_UP" && e.drawnFold) { /* drawn fold */ } else F.push(`${nm} ${f.kind} ${f.text}`); } }
  } else for (const e of A) for (const f of armJudge(e)) F.push(`${e.owner} ${f.kind} ${f.text}`);
  if (a[3] !== "kelpie") for (const e of L) for (const f of legJudge(e)) F.push(`${e.owner} ${f.kind} ${f.text}`);
  for (const f of pairJudge(L)) F.push(`pair ${f.kind} ${f.text}`);
  return { svg, F, nArms: A.length, nLegs: L.length };
}
const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
const b = await chromium.launch();
const pg = await b.newPage({ viewport: { width: 2400, height: 1200 } });
async function measure(items) {   // items: [{svg}] drawn at a common origin; -> [{x0, y0, x1, y1}] (getBBox, user units)
  await pg.setContent(`<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="2400" height="1200" viewBox="-1200 -900 2400 1200" style="overflow:visible">${items.map((s, i) => `<g id="m${i}">${s}</g>`).join("")}</svg></body>`);
  return pg.evaluate((n) => Array.from({ length: n }, (_, i) => { const r = document.getElementById("m" + i).getBBox(); return { x0: r.x, y0: r.y, x1: r.x + r.width, y1: r.y + r.height }; }), items.length);
}
// 1. widths at a reference H (drawing scales with H), then solve H
const REF = 100, ref = [];
for (const a of ACTORS) ref.push(gateDraw(a, { x: 0, y: 0, H: REF, id: "ref" + a[0] }).svg);
const rb = await measure(ref);
const sumW = rb.reduce((s, r) => s + (r.x1 - r.x0), 0) / REF;   // in H
const H = Math.floor(((FW - 2 * MARGIN - GAP * (ACTORS.length - 1)) / sumW) * 4) / 4;
// 2. layout: kelpie left, people right, left to right with GAP between bounding boxes
function layout(Hh, y) {
  let X = MARGIN; const out = [];
  ACTORS.forEach((a, i) => { const w = (rb[i].x1 - rb[i].x0) * Hh / REF, ox = X - rb[i].x0 * Hh / REF; out.push({ a, ox, x0: X, x1: X + w }); X += w + GAP; });
  return out;
}
const gates = [];
function sheet(Hh, W, Hc, gy, scaleOnly) {
  const L = layout(Hh); let g = "";
  L.forEach(({ a, ox }, i) => { const r = gateDraw(a, { x: ox, y: gy, H: Hh, id: "u" + i }); if (!scaleOnly) gates.push({ a, r }); g += r.svg; });
  return { L, g };
}
const label = (t, x, y, sz, anchor = "middle") => `<text x="${x}" y="${y}" text-anchor="${anchor}" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
async function render(file, W, Hc, gy, Hh, fs) {
  const { L, g } = sheet(Hh, W, Hc, gy, file.endsWith("2x.png"));
  const labs = L.map(({ a, x0, x1 }) => label(a[1], (x0 + x1) / 2, gy + fs * 1.8, fs)).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${Hc}" viewBox="0 0 ${W} ${Hc}"><rect width="${W}" height="${Hc}" fill="${PAPER}"/><line x1="0" x2="${W}" y1="${gy}" y2="${gy}" stroke="${GROUNDC}" stroke-width="2"/>${g}${labs}</svg>`;
  const p = await b.newPage({ viewport: { width: W, height: Hc } });
  const tmp = mkdtempSync(`${tmpdir()}/lineup-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
  await p.goto("file://" + tmp, { waitUntil: "load" }); await p.screenshot({ path: file });
  // measured heights / ground contact: draw each actor alone (no label, no ground line) and take the bbox
  await p.close(); return L;
}
mkdirSync(DIR, { recursive: true });
const OUT1 = `${DIR}/lineup-${TAG}.png`, OUT2 = `${DIR}/lineup-${TAG}-2x.png`;
await render(OUT1, FW, FH, GY, H, 17);
// 2x strip: same line-up at 2 H as a wide strip; if it would exceed 2400 px it is split into the people strip (kelpie omitted from it is NOT done: both rows drawn)
const H2 = 2 * H, w2 = sumW * H2 + GAP * (ACTORS.length - 1) + 2 * MARGIN;
// wide strip: 2 H is ~ 2x the page, so the strip is laid in two rows (kelpie + first two people | rest) and joined into one PNG; each row <= 2400 px wide
const rows = []; { let cur = [], w = 2 * MARGIN; ACTORS.forEach((a, i) => { const aw = (rb[i].x1 - rb[i].x0) * H2 / REF + GAP; if (cur.length && w + aw > 2400) { rows.push(cur); cur = []; w = 2 * MARGIN; } cur.push(i); w += aw; }); rows.push(cur); }
const RH = Math.ceil((8.7 * H2) + 70), gy2 = Math.ceil(8.7 * H2) + 10, W2 = 2400;
let g2 = "", labs2 = "", lines2 = "";
rows.forEach((idx, ri) => {
  let X = MARGIN; const top = ri * RH, gy = top + gy2;
  lines2 += `<line x1="0" x2="${W2}" y1="${gy}" y2="${gy}" stroke="${GROUNDC}" stroke-width="2"/>`;
  idx.forEach((i) => { const a = ACTORS[i], w = (rb[i].x1 - rb[i].x0) * H2 / REF, ox = X - rb[i].x0 * H2 / REF;
    g2 += gateDraw(a, { x: ox, y: gy, H: H2, id: "z" + i }).svg; labs2 += label(a[1], X + w / 2, gy + 34, 24); X += w + GAP; });
});
{ const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W2}" height="${RH * rows.length}" viewBox="0 0 ${W2} ${RH * rows.length}"><rect width="${W2}" height="${RH * rows.length}" fill="${PAPER}"/>${lines2}${g2}${labs2}</svg>`;
  const p = await b.newPage({ viewport: { width: W2, height: RH * rows.length } }); const tmp = mkdtempSync(`${tmpdir()}/lineup2-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
  await p.goto("file://" + tmp, { waitUntil: "load" }); await p.screenshot({ path: OUT2 }); await p.close(); }
// measured heights: each actor alone at the page H on y = GY (bbox top = crown / poll, bottom vs the ground line)
const alone = [];
for (const a of ACTORS) alone.push(gateDraw(a, { x: 0, y: 0, H, id: "q" + a[0] }).svg);
const ab = await measure(alone);
console.log(`H = ${H} px (sum of widths ${sumW.toFixed(2)} H, gap ${GAP}, margin ${MARGIN}); ground y = ${GY}; 2x strip ${W2}x${RH * rows.length} in ${rows.length} rows`);
ACTORS.forEach((a, i) => { const r = ab[i]; console.log(`${a[0].padEnd(7)} top ${(-r.y0 / H).toFixed(2)} H   bottom ${(r.y1 / H).toFixed(3)} H (${r.y1.toFixed(1)} px below ground; + = sinks)   width ${((r.x1 - r.x0) / H).toFixed(2)} H`); });
console.log("LIMB GATE (every actor drawn in the page):");
for (const { a, r } of gates) console.log(` ${r.F.length ? "FINDINGS" : "clean   "} ${a[0]}  arms ${r.nArms} legs ${r.nLegs}${r.F.map((f) => "\n      " + f).join("")}`);
// kelpie withers: the top of the body parts (fore / barrel / hind), bbox of each part in the drawing alone
{ const parts = await pg.evaluate(() => Object.fromEntries(["fore", "barrel", "hind", "neck", "head"].map((n) => { const r = document.querySelector(`#m0 [data-part="${n}"]`).getBBox(); return [n, [r.x, r.y, r.x + r.width, r.y + r.height]]; })));
  console.log("kelpie part tops (H above ground) / x range (H from chest origin):", Object.entries(parts).map(([n, r]) => `${n} top ${(-r[1] / H).toFixed(2)} x ${(r[0] / H).toFixed(2)}..${(r[2] / H).toFixed(2)}`).join("; ")); }
await b.close();
