// Proof sheets of the Dullahan (D1).  node tools/svg2d/lib/folklore/cast/dullahan-proof.mjs <sheet> [outdir] [--png]
//   sheets: heads | body | arm | horse | motion | i1 | checks
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as DU from "../../legend-dul-look.mjs";
import * as R from "./dullahan.mjs";
import * as HO from "./dullahan-horse.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), { chromium } = require("playwright");
const REF = "/home/user/viral-engine/storyboards/series/legend/dullahan/design/ref/", which = process.argv[2] ?? "heads", OUT = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/dullahan/sheets";
const lab = (s, x, y, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const img = (f, x, y, w) => `<image href="data:image/jpeg;base64,${readFileSync(REF + f).toString("base64")}" x="${x}" y="${y}" width="${w}"/>`;
const NIGHT = "#141442";
export async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DU.defs()}<rect width="${W}" height="${H}" fill="${NIGHT}"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/dul-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "90", `${OUT}/rider-${name}.jpg`]); console.log(`${OUT}/rider-${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
// the sheet's five heads: [x middle of the face, y, k] on crop-heads.jpg (941 px wide, scale 1.396 of dul-sheet)
const FIVE = [{}, { yaw: 24, roll: 12, pitch: 25, eyes: { L: [0.1, 0.8], R: [-0.4, 0.5] } }, { open: 1, pitch: -20, roll: 2, eyes: { L: [0.4, -0.4], R: [0, 0] } }, { eyes: "still" }, { grin: 0, pitch: 18, eyes: { L: [0.4, 0.9], R: [-0.1, 0.9] } }];
const SHEETS = {
  async heads() {
    DU.resetIds(); DU.mood("room"); const Z = 1.6, k = 101.5 * 1.396 * Z; let s = `<svg x="0" y="0" width="1506" height="538" viewBox="0 0 941 336">${img("crop-heads.jpg", 0, 0, 941)}</svg>`;
    FIVE.forEach((q, i) => { const x = [103, 291, 465, 655, 843][i] * Z, y = 538 + 210 * Z; s += headFist({ x, y, k, t: 1, eyes: { L: [-0.6, -0.3], R: [-0.35, 0.2] }, ...q }); });
    [{ yaw: 48, open: 0.45 }, { yaw: -40, brow: 1 }, { yaw: 180 }, { yaw: 142 }, { yaw: -58, grin: 0.5 }, { roll: 66, rest: true, yaw: 12, dartGain: 0 }].forEach((q, i) => { s += headFist({ x: [103, 291, 465, 655, 843, 760][i] * Z * (i === 5 ? 1.1 : 1), y: (i === 5 ? 2 : 1) * 538 + 538 + 210 * Z, k, t: 1.3, ...q, ...(i === 5 ? { fist: [1500, 1700] } : {}) }); });
    [0, 0.25, 0.5, 0.75].forEach((g, i) => { s += headFist({ x: [103, 291, 465, 655][i] * Z, y: 1614 + 210 * Z, k, t: 1.3, ...[{ open: 0.3 }, { open: 0.6 }, { grin: 0.7 }, { grin: 0.35 }][i] }); });
    await sheet("heads", 1506, 2152, s, 1590);
  },
};
SHEETS.i1 = async () => {   // frame 0's head beside key-I1 at the same size, and big
  DU.resetIds(); DU.mood("room"); const Z = 3.4; let s = `<svg x="0" y="0" width="660" height="1360" viewBox="205 285 194 400">${img("key-I1.jpg", 0, 0, 674)}</svg>`;
  s += `<rect x="660" width="330" height="1360" fill="${DU.M.door}"/>` + headFist({ x: 660 + (290.5 - 205) * Z, y: (568 - 285) * Z, k: 137.8 * Z, t: 1, roll: 4, fist: [660 + (316 - 205) * Z, (352 - 285) * Z], eyes: { L: [-0.85, -0.15], R: [-0.6, 0.1] } });
  await sheet("i1", 1320, 1360, s, 1360);
};
SHEETS.body = async () => {
  DU.resetIds(); DU.mood("room"); const c = (x, y, w, h, vb, inner) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}">${inner}</svg>`; let s = "";
  s += c(0, 0, 720, 900, "310 270 354 443", img("key-I1.jpg", 0, 0, 674));
  { const b = R.dulBody("door", { x: 590, y: 678, k: 88, t: 1 }), a = R.dulArm({ from: b.at.shoulderR, to: [316, 352], k: 128, sag: 0.02, width: [0.24, 0.18] }), h = R.dulHead({ x: 291, y: 555, k: 130, t: 1, fist: [316, 352] }); s += c(720, 0, 720, 900, "310 270 354 443", b.back + a.under + b.front + h.back + h.front + a.over + `<rect x="300" y="678" width="400" height="60" fill="${DU.M.door}"/>` + b.hands); }
  s += c(0, 900, 480, 700, "0 0 503 733", img("crop-body.jpg", 0, 0, 503));
  [0, 1].forEach((ch, i) => { const b = R.dulBody("stand", { x: 160, y: 390, k: 116, t: 1, chest: ch }), to = i ? [400, 20] : [372, 110], a = R.dulArm({ from: b.at.shoulderR, to, k: 116, sag: -0.06 }), g = R.hang(to, 1, { k: 116 }), h = R.dulHead({ ...g, k: 116, t: 1, fist: to, open: ch }); s += c(480 + i * 480, 900, 480, 700, "0 -40 503 733", b.back + a.under + b.front + h.back + h.front + a.over); });
  { const b = R.dulBody("overCollar", { x: 540, y: 1430, k: 330, t: 1 }), to = [600, 560], a = R.dulArm({ from: b.at.shoulderR, to, k: 300, sag: 0.2, width: [0.3, 0.17] }), g = R.hang(to, 1, { k: 260 }), h = R.dulHead({ ...g, k: 260, t: 1, fist: to, yaw: 158 }); s += c(0, 1600, 720, 960, "0 480 1080 1440", `<rect width="1080" height="1920" fill="${DU.M.wallLit}"/>` + a.under + h.back + h.front + a.over + b.front); }
  { const b = R.dulBody("ride", { x: 340, y: 520, k: 165, t: 1, tail: 0 }), h = R.dulHead({ ...b.at.head, t: 1 }); s += c(720, 1600, 720, 960, "0 0 720 960", b.back + b.front + b.arm.under + b.over + h.back + h.front + b.hands); }
  await sheet("body", 1440, 2560, s, 1590);
};
SHEETS.arm = async () => {
  DU.resetIds(); DU.mood("room"); let s = `<rect width="1500" height="1500" fill="${DU.M.wall}"/>`; const k = 120, one = (from, to, o = {}, q = {}) => { const a = R.dulArm({ from, to, k, ...o }), g = R.hang(to, 1.3, { k }), h = R.dulHead({ ...g, k, t: 1.3, fist: to, ...q }); s += a.under + h.back + h.front + a.over; };
  one([420, 180], [180, 110]); one([1400, 170], [880, 130], { sag: 0.14 }); one([1460, 560], [330, 500], { sag: 0.16 }); one([1400, 800], [1010, 980], { sag: 0.3 }, { yaw: -30 }); one([640, 760], [620, 1130], { sag: 0.12 }, { yaw: 20, pitch: 10 });
  for (const [i, p] of ["grip", "feel", "flat"].entries()) { const a = R.dulArm({ from: [480, 880 + i * 210], to: [170, 900 + i * 200], k: 150, sag: 0.1, hand: p, press: [i % 2, 0.5], owner: "rider.L" }); s += a.under + a.over; }
  await sheet("arm", 1500, 1500, s, 1300);
};
// a grey stand-in for Grandma (K2 draws her)
const dummy = (q) => `<g transform="translate(${q.x} ${q.y}) scale(${q.k})"><path d="M-.42 .1C-.5 -.9 -.36 -1.7 0 -1.75C.4 -1.7 .5 -.8 .62 0L.86 1.3L-.3 1.35Z" fill="${DU.M.coat}" stroke="${DU.E.ink}" stroke-width=".03"/><circle cx=".03" cy="-2.15" r=".46" fill="${DU.M.skin}" stroke="${DU.E.ink}" stroke-width=".03"/></g>`;
SHEETS.horse = async () => {
  DU.resetIds(); DU.mood("yard"); const c = (x, y, w, h, vb, inner) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}">${inner}</svg>`; let s = c(0, 0, 700, 860, "50 270 610 750", img("key-I8.jpg", 0, 0, 674));
  s += c(700, 0, 700, 860, "0 0 1000 1229", HO.rideOff({ x: 420, y: 520, k: 125, t: 1.13, go: 3, gran: dummy }).svg) + c(0, 860, 700, 860, "0 0 1000 1229", HO.rideOff({ view: "stand", x: 420, y: 520, k: 125, t: 1.13 }).svg) + c(700, 860, 700, 860, "0 0 1000 1229", HO.dulHorse("whole", { x: 420, y: 520, k: 125, t: 1.3, go: 3.2 }).svg);
  await sheet("horse", 1400, 1720, s, 1400);
};
const headFist = (o) => { const h = R.dulHead(o); return h.back + h.front + (R.dulFist ? R.dulFist({ x: h.at.fist[0], y: h.at.fist[1], k: o.k, ang: (o.roll ?? 0) * 0.4 }).over : ""); };
if (process.argv[1]?.endsWith("dullahan-proof.mjs")) await SHEETS[which]();
