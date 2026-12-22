// Proof sheets of the Dullahan (D1).  node tools/svg2d/lib/folklore/cast/dullahan-proof.mjs <sheet> [outdir] [--png]
//   sheets: heads | i1 (beside key-I1) | body | arm | horse | motion | big | checks (numbers only)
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
    await sheet("heads", 1506, 2152, s, 1200);
  },
};
SHEETS.i1 = async () => {   // frame 0's head beside key-I1 at the same size, and big
  DU.resetIds(); DU.mood("room"); const Z = 3.4; let s = `<svg x="0" y="0" width="660" height="1360" viewBox="205 285 194 400">${img("key-I1.jpg", 0, 0, 674)}</svg>`;
  s += `<rect x="660" width="330" height="1360" fill="${DU.M.door}"/>` + headFist({ x: 660 + (290.5 - 205) * Z, y: (568 - 285) * Z, k: 137.8 * Z, t: 1, roll: 4, fist: [660 + (316 - 205) * Z, (352 - 285) * Z], eyes: { L: [-0.85, -0.15], R: [-0.6, 0.1] } });
  await sheet("i1", 1320, 1360, s, 1200);
};
SHEETS.body = async () => {
  DU.resetIds(); DU.mood("room"); const c = (x, y, w, h, vb, inner) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}">${inner}</svg>`; let s = "";
  s += c(0, 0, 720, 900, "310 270 354 443", img("key-I1.jpg", 0, 0, 674));
  { const b = R.dulBody("door", { x: 590, y: 678, k: 88, t: 1 }), a = R.dulArm({ from: b.at.shoulderR, to: [316, 352], k: 128, sag: 0.02, width: [0.24, 0.18] }), h = R.dulHead({ x: 291, y: 555, k: 130, t: 1, fist: [316, 352] }); s += c(720, 0, 720, 900, "310 270 354 443", b.back + a.under + b.front + h.back + h.front + a.over + `<rect x="300" y="678" width="400" height="60" fill="${DU.M.door}"/>` + b.hands); }
  s += c(0, 900, 480, 700, "0 0 503 733", img("crop-body.jpg", 0, 0, 503));
  [0, 1].forEach((ch, i) => { const b = R.dulBody("stand", { x: 160, y: 390, k: 116, t: 1, chest: ch }), to = i ? [400, 20] : [372, 110], a = R.dulArm({ from: b.at.shoulderR, to, k: 116, sag: -0.06 }), g = R.hang(to, 1, { k: 116 }), h = R.dulHead({ ...g, k: 116, t: 1, fist: to, open: ch }); s += c(480 + i * 480, 900, 480, 700, "0 -40 503 733", b.back + a.under + b.front + h.back + h.front + a.over); });
  { const b = R.dulBody("overCollar", { x: 540, y: 1430, k: 330, t: 1 }), to = [600, 560], a = R.dulArm({ from: b.at.shoulderR, to, k: 300, sag: 0.2, width: [0.3, 0.17] }), g = R.hang(to, 1, { k: 260 }), h = R.dulHead({ ...g, k: 260, t: 1, fist: to, yaw: 158 }); s += c(0, 1600, 720, 960, "0 480 1080 1440", `<rect width="1080" height="1920" fill="${DU.M.wallLit}"/>` + a.under + h.back + h.front + a.over + b.front); }
  { const b = R.dulBody("ride", { x: 340, y: 520, k: 165, t: 1, tail: 0 }), h = R.dulHead({ ...b.at.head, t: 1 }); s += c(720, 1600, 720, 960, "0 0 720 960", b.back + b.front + b.arm.under + b.over + h.back + h.front + b.hands); }
  await sheet("body", 1440, 2560, s, 1200);
};
SHEETS.arm = async () => {
  DU.resetIds(); DU.mood("room"); let s = `<rect width="1500" height="1500" fill="${DU.M.wall}"/>`; const k = 120, one = (from, to, o = {}, q = {}) => { const a = R.dulArm({ from, to, k, ...o }), g = R.hang(to, 1.3, { k }), h = R.dulHead({ ...g, k, t: 1.3, fist: to, ...q }); s += a.under + h.back + h.front + a.over; };
  one([420, 180], [180, 110]); one([1400, 170], [880, 130], { sag: 0.14 }); one([1460, 560], [330, 500], { sag: 0.16 }); one([1400, 800], [1010, 980], { sag: 0.3 }, { yaw: -30 }); one([640, 760], [620, 1130], { sag: 0.12 }, { yaw: 20, pitch: 10 });
  for (const [i, p] of ["grip", "feel", "flat"].entries()) { const a = R.dulArm({ from: [480, 880 + i * 210], to: [170, 900 + i * 200], k: 150, sag: 0.1, hand: p, press: [i % 2, 0.5], owner: "rider.L" }); s += a.under + a.over; }
  await sheet("arm", 1500, 1500, s, 1200);
};
// a grey stand-in for Grandma (K2 draws her)
const dummy = (q) => `<g transform="translate(${q.x} ${q.y}) scale(${q.k})"><path d="M-.42 .1C-.5 -.9 -.36 -1.7 0 -1.75C.4 -1.7 .5 -.8 .62 0L.86 1.3L-.3 1.35Z" fill="${DU.M.coat}" stroke="${DU.E.ink}" stroke-width=".03"/><circle cx=".03" cy="-2.15" r=".46" fill="${DU.M.skin}" stroke="${DU.E.ink}" stroke-width=".03"/></g>`;
SHEETS.horse = async () => {
  DU.resetIds(); DU.mood("yard"); const c = (x, y, w, h, vb, inner) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}">${inner}</svg>`; let s = c(0, 0, 700, 860, "50 270 610 750", img("key-I8.jpg", 0, 0, 674));
  s += c(700, 0, 700, 860, "0 0 1000 1229", HO.rideOff({ x: 350, y: 520, k: 118, t: 1.13, go: 3, gran: dummy }).svg) + c(0, 860, 700, 860, "0 0 1000 1229", HO.rideOff({ view: "stand", x: 350, y: 520, k: 118, t: 1.13 }).svg) + c(700, 860, 700, 860, "0 0 1000 1229", HO.dulHorse("whole", { x: 350, y: 520, k: 118, t: 1.3, go: 3.2 }).svg);
  await sheet("horse", 1400, 1720, s, 1200);
};
// 12 fps strips
const ROW = (y, h, n, cw, f, name) => { let s = ""; for (let i = 0; i < n; i++) s += `<svg x="${i * cw}" y="${y}" width="${cw - 3}" height="${h - 3}" viewBox="0 0 ${cw - 3} ${h - 3}"><rect width="${cw}" height="${h}" fill="#232350"/>${f(i / 12, i)}</svg>`; return s + lab(name, 6, y + 16, 14); };
const SHOTS = {
  swing: [10, (T) => { const k = 78, F = (q) => [70 + R.bendIn(q).dx * k * 2.2, 42 + R.bendIn(q).dy * k], g = R.hang(F(T), T, { past: (q) => F(Math.max(0, q)), k }); return [g, F(T), k, { t: T, past: (q) => { const f = F(Math.max(0, q)); return { x: f[0], y: f[1] }; } }, [175, 70]]; }],
  sink: [11, (T) => { const k = 78, F = (q) => { const m = R.sinkUnder(q); return [80, 50 + m.dy * k]; }, m = R.sinkUnder(T); return [{ x: 80 + Math.sin(-m.roll * Math.PI / 180) * R.HANG * k, y: F(T)[1] + R.HANG * k, roll: m.roll }, F(T), k, { t: T }, [140, -60]]; }],
  lunge: [12, (T) => { const k = 62, F = (q) => [112 - 62 * R.lunge(q).u, 40], m = R.lunge(T), g = R.hang(F(T), T, { past: F, k }); return [g, F(T), k, { t: T, wind: -m.wind, open: m.open, past: (q) => ({ x: F(q)[0], y: 40 }) }, [160, 50]]; }],
};
const RUN = (name) => (T) => { const [g, fist, k, o, from] = SHOTS[name][1](T), h = R.dulHead({ ...g, k, fist, ...o }), a = R.dulArm({ from, to: fist, k, sag: 0.1 }); return a.under + h.back + h.front + a.over; };
SHEETS.motion = async () => {
  DU.resetIds(); DU.mood("cold"); let s = ROW(0, 230, 10, 150, RUN("swing"), "swing in, 0-0.75") + ROW(230, 200, 10, 150, (T) => { const h = R.dulHead({ x: 75, y: 112, k: 130, t: T + 1 }); return h.back + h.front; }, "eyes race + L01 (row 3)");
  s += ROW(430, 200, 10, 150, (T) => { const h = R.dulHead({ x: 75, y: 92, k: 122, t: T + 2, open: [0, 0.1, 0.35, 0.5, 0.42, 0.25, 0.3, 0.15, 0.05, 0][Math.round(T * 12)] }); return h.back + h.front; }, "talk");
  s += ROW(630, 240, 12, 125, (_, i) => { const T = i * 0.15, m = R.chestFill(T), b = R.dulBody("stand", { x: 48, y: 190, k: 48, t: T, chest: m.chest }), to = [92, 62 - 34 * m.lift + m.shake], a = R.dulArm({ from: b.at.shoulderR, to, k: 48, sag: -0.04 }), g = R.hang(to, T, { k: 48 }), h = R.dulHead({ ...g, k: 48, t: T, fist: to, open: m.open, pitch: m.pitch, glow: m.glow }); return b.back + a.under + b.front + h.back + h.front + a.over; }, "chest fills + the call (6.7 fps)");
  s += ROW(870, 230, 10, 150, RUN("sink"), "sink under") + ROW(1100, 200, 12, 125, RUN("lunge"), "lunge + stop");
  s += ROW(1300, 200, 10, 150, (T, i) => { const m = R.grinClose(i * 0.15), h = R.dulHead({ x: 75, y: 95 + m.dy * 120, k: 122, t: 1 + i * 0.15, grin: m.grin, pitch: m.pitch, dartGain: m.dartGain, glow: m.glow }); return h.back + h.front; }, "the grin shuts (6.7 fps)");
  DU.mood("yard"); s += ROW(1500, 170, 6, 250, (T, i) => HO.rideOff({ x: 85, y: 78, k: 23, t: T, go: T, gran: dummy }).svg, "gather + gallop") + ROW(1670, 170, 6, 250, (T, i) => HO.rideOff({ x: 85, y: 78, k: 23, t: T + 0.5, go: T + 0.5, gran: dummy }).svg, "");
  await sheet("motion", 1500, 1840, s, 1200);
};
// numbers: weight at k 330, moves between frames, same input = same svg
SHEETS.checks = async () => {
  DU.mood("cold"); const kb = (f) => { DU.resetIds(); const q = f(); return (q.length / 1024).toFixed(1) + " KB"; }, o = { x: 500, y: 900, k: 330, t: 1.2 }, all = (h) => h.back + (h.under ?? "") + (h.front ?? "") + (h.over ?? "") + (h.hands ?? ""), rd = (v, q) => { const b = R.dulBody(v, { ...o, ...q }); return b.back + b.front + (b.over ?? "") + (b.arm ? b.arm.under : "") + b.hands; };
  for (const [n, f] of [["head", () => all(R.dulHead(o))], ["head call", () => all(R.dulHead({ ...o, open: 1 }))], ["head behind", () => all(R.dulHead({ ...o, yaw: 160 }))], ["head rest", () => all(R.dulHead({ ...o, roll: 60, rest: true }))], ["arm 4x", () => { const a = R.dulArm({ from: [1080, 300], to: [100, 700], k: 200 }); return a.svg + a.over; }], ["door", () => rd("door")], ["overCollar", () => rd("overCollar")], ["stand", () => rd("stand", { chest: 1 })], ["ride", () => rd("ride")], ["horse k 60", () => HO.dulHorse("whole", { ...o, k: 60, go: 3 }).svg], ["rideOff k 125", () => HO.rideOff({ ...o, k: 125, go: 3 }).svg]]) console.log(n.padEnd(14), kb(f));
  const nums = (d) => (d.match(/-?\d*\.?\d+/g) ?? []).map(Number), pts = (g) => [...g.matchAll(/ d="([^"]*)"/g)].map((m) => { const q = nums(m[1].split("c")[0].split("L")[0]); return q; });
  const run = (n, f, a, b, st) => { let worst = 0, at = 0, topo = 0; for (let v = a; v + st <= b + 1e-6; v += st) { DU.resetIds(); const A = pts(f(v)); DU.resetIds(); const B = pts(f(v + st)); if (A.length !== B.length) { topo++; continue; } A.forEach((p, i) => p.forEach((q, j) => { const d = Math.abs(q - (B[i][j] ?? q)); if (d > worst) { worst = d; at = v; } })); } console.log(n.padEnd(14), `step ${st}: worst ${worst.toFixed(1)} px at ${at.toFixed(2)}, part count changes ${topo}`); };
  const still = { eyes: { L: [0, 0], R: [0, 0] } }, hd = (q) => R.dulHead({ ...o, ...still, ...q }).front; run("yaw", (v) => hd({ yaw: v }), -60, 60, 2); run("yaw behind", (v) => hd({ yaw: v }), 120, 180, 2); run("open", (v) => hd({ open: v }), 0, 1, 0.05); run("grin", (v) => hd({ grin: v }), 0, 1, 0.04); run("pitch", (v) => hd({ pitch: v }), -25, 25, 2); run("roll rest", (v) => hd({ roll: v, rest: true }), 0, 80, 2); run("time", (v) => R.dulHead({ ...o, t: v }).front, 1, 3, 1 / 30); run("arm length", (v) => { const a = R.dulArm({ from: [1080, 300], to: [1080 - v, 500], k: 200 }); return a.svg + a.over; }, 200, 1000, 20); run("chest", (v) => rd("stand", { chest: v }), 0, 1, 0.05);
  run("horse go", (v) => HO.dulHorse("whole", { ...o, k: 125, t: v, go: v, blink: 0 }).svg, 0, 1.4, 1 / 30);
  DU.resetIds(); const A = HO.rideOff({ ...o, k: 125, go: 3 }).svg; DU.resetIds(); console.log("same input = same svg:", A === HO.rideOff({ ...o, k: 125, go: 3 }).svg, "| NaN:", /NaN|undefined/.test(A + rd("door") + rd("stand", { chest: 1 }) + rd("overCollar") + hd({ yaw: 45, open: 0.6 }) + hd({ yaw: -150 })));
  // jumps a second, hoof slide
  let j = 0, last = null; for (let i = 0; i < 300; i++) { const e = R.dartEyes(i / 30, 1).L, m = last && Math.hypot(e[0] - last[0], e[1] - last[1]) > 0.02; if (m && !last.m) j++; last = [...e]; last.m = m; } console.log("jumps / s, one eye:", (j / 10).toFixed(1));
  let slide = 0; for (let i = 0; i < 40; i++) { const g = 0.6 + i / 30, P = (T) => { const h = HO.dulHorse("whole", { x: HO.runX(T) * 125, y: 0, k: 125, t: T, go: T }); return h.at; }, a = P(g), b = P(g + 1 / 30); for (const l in a.hooves) if (a.ground - a.hooves[l][1] < (l[1] === "f" ? 8.6 : 0.8) && b.ground - b.hooves[l][1] < (l[1] === "f" ? 8.6 : 0.8)) slide = Math.max(slide, Math.abs(a.hooves[l][0] - b.hooves[l][0])); } console.log("worst slide of a standing hoof, px a frame at k 125:", slide.toFixed(1));
};
// every move once, for the limb gates and the film (proof/rider-board.mjs)
export const MOVES = [
  { id: "door", dur: 2.4, f: (t) => { const m = R.bendIn(t), b = R.dulBody("door", { x: 800, y: 1330, k: 250, t, lean: m.lean }), F = (q) => [380 + R.bendIn(q).dx * 330, 560 + R.bendIn(q).dy * 330], g = R.hang(F(t), t, { past: F }), h = R.dulHead({ ...g, k: 330, t, fist: F(t), open: t > 1.2 && t < 1.7 ? 0.5 * Math.sin((t - 1.2) * 6.28) : 0, past: (q) => ({ x: F(q)[0], y: F(q)[1] }) }), a = R.dulArm({ from: b.at.shoulderR, to: F(t), k: 300, sag: 0.03 }); return b.back + a.under + b.front + h.back + h.front + a.over + b.hands; } },
  { id: "over", dur: 2.6, f: (t) => { const F = (q) => { const m = R.swingLook(q); return [540 + m.dx * 200, 640 + m.dy * 200]; }, m = R.swingLook(t), b = R.dulBody("overCollar", { x: 540, y: 1420, k: 340, t }), a = R.dulArm({ from: b.at.shoulderR, to: F(t), k: 260, sag: 0.18, width: [0.34, 0.17] }), g = R.hang(F(t), t, { past: F, k: 240 }), h = R.dulHead({ ...g, k: 240, yaw: m.yaw, t, fist: F(t), past: (q) => ({ x: F(q)[0], y: F(q)[1] }) }); return a.under + h.back + h.front + a.over + b.front; } },
  { id: "walk", dur: 2.3, f: (t) => { const F = (q) => { const m = R.lampWalk(q); return [lerp(900, 420, m.u) + m.dx * 200, lerp(420, 560, m.u) + m.dy * 200]; }, m = R.lampWalk(t), k = lerp(150, 370, m.u), a = R.dulArm({ from: [1120, 380], to: F(t), k, sag: 0.2, edge: true }), g = R.hang(F(t), t, { past: F, k }), h = R.dulHead({ ...g, k, yaw: m.yaw, t, fist: F(t) }); return a.under + h.back + h.front + a.over; } },
  { id: "call", dur: 2.2, f: (t) => { const m = R.chestFill(t), b = R.dulBody("stand", { x: 420, y: 1560, k: 230, t, chest: m.chest }), F = (q) => [830, 700 - 260 * R.chestFill(q).lift], a = R.dulArm({ from: b.at.shoulderR, to: F(t), k: 230, sag: -0.05 }), g = R.hang(F(t), t, { k: 230 }), h = R.dulHead({ ...g, k: 250, t, fist: F(t), open: m.open, pitch: m.pitch, glow: m.glow }); return b.back + a.under + b.front + h.back + h.front + a.over; } },
  { id: "feel", dur: 2.2, f: (t) => { const m = R.feelWall(t), a = R.dulArm({ from: [1140, 620], to: [760 - m.dx * 110, 760 + m.dy * 200], k: 220, sag: 0.1, hand: "feel", handAng: m.ang, press: m.press, edge: true, owner: "rider.L" }); return a.under + a.over; } },
  { id: "chest", dur: 3, f: (t) => { const m = R.listen(t, { beats: [0.4, 1.37, 2.34] }), e = R.eyesLock(t, { at: 2.6 }), a = R.dulArm({ from: [1140, 420], to: [905, 700], k: 300, sag: 0.05, edge: true }), h = R.dulHead({ x: 560, y: 940, k: 330, roll: 58 + m.roll, yaw: 10, rest: true, throb: m.throb, dartGain: m.dartGain, ...(t > 2.6 ? e : {}), t, fist: [905, 700] }); return `<path d="M200 640C360 520 760 520 900 660L1010 1920H90Z" fill="${DU.M.coat}" stroke="${DU.E.ink}" stroke-width="8"/>` + a.under + h.back + h.front + a.over; } },
  { id: "lunge", dur: 1.4, f: (t) => { const F = (q) => [lerp(860, 380, R.lunge(q).u), 560], m = R.lunge(t), g = R.hang(F(t), t, { past: F, k: 300 }), a = R.dulArm({ from: [1140, 470], to: F(t), k: 280, sag: 0.08, edge: true }), h = R.dulHead({ ...g, k: 300, t, fist: F(t), wind: -m.wind, open: m.open, past: (q) => ({ x: F(q)[0], y: 560 }) }); return a.under + h.back + h.front + a.over; } },
  { id: "ride", dur: 2, f: (t) => HO.rideOff({ x: 380, y: 860, k: 128, t, go: t - 0.3, gran: dummy }).svg },
];
const lerp = DU.lerp;
export const moveFrame = (m, t, keep) => { if (!keep) DU.resetIds(); DU.mood(m.id === "ride" ? "yard" : "cold"); return `<rect width="1080" height="1920" fill="${m.id === "over" ? DU.M.wallLit : NIGHT}"/>` + m.f(t); };
SHEETS.big = async () => { DU.resetIds(); let s = ""; [["door", 0.35], ["chest", 2.8], ["over", 0.5], ["call", 1.25]].forEach(([id, t], i) => { s += `<svg x="${i * 545}" y="0" width="540" height="960" viewBox="0 0 1080 1920">${moveFrame(MOVES.find((m) => m.id === id), t, true)}</svg>`; }); await sheet("big", 2180, 960, s, 1200); };
const headFist = (o) => { const h = R.dulHead(o); return h.back + h.front + (R.dulFist ? R.dulFist({ x: h.at.fist[0], y: h.at.fist[1], k: o.k, ang: (o.roll ?? 0) * 0.4 }).over : ""); };
if (process.argv[1]?.endsWith("dullahan-proof.mjs")) await SHEETS[which]();
