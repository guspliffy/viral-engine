// Proof scene: the LEAN base and the Talker (lib/crime/cast) drawn through the kit, next to Jonny's model sheet. A test sheet, not a video.
//   node tools/svg2d/scenes/crime-cast-talker.mjs <outdir>      renders every SHOT to <outdir>/<id>.png (playwright chromium), prints the sizes
// Board interface (for armcheck / handcheck / legcheck / limbgate): TIMELINE, draw(t), probe(); one shot per 2 s.
// Shots: turn-base (bald lean base: front, 3/4, profile, back), turn-talker (the same four views), heads (neutral, amused, concerned, speaking at 3/4), poses (seated at a desk, talking gesture).
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { drawFigure, stand, sitToStand, reach, torso } from "../lib/kit.mjs";
import { surface } from "../lib/contacts.mjs";
import { leanCh, LEAN_PROP } from "../lib/crime/cast/lean.mjs";
import { TALKER } from "../lib/crime/cast/talker.mjs";

export const W = 1920, H = 1080, FPS = 30;
// the sheet's head height is 424 px / 7.5 heads x the 1.25 crop scale = 70.7 px; the proof is drawn at the design's still size k 176 (floors of the line widths bite below it) and the montage scales it back down
const PAPER = "#F3E9DC", K = 176, SC = K / 70.7;
export const BASE = leanCh("base");
export const SHOTS = {};
// the kit stand has the weight on one leg (a bent free knee); the sheet stands square: both feet planted level, root centred, no roll
const GAP = +(process.env.GAP ?? 0.5);
const square = (p) => { p.root = [0, LEAN_PROP.ankle + Math.sqrt((0.985 * (LEAN_PROP.hip - LEAN_PROP.ankle)) ** 2 - (LEAN_PROP.hw - GAP) ** 2), 0]; p.roll = 0; p.side = 0; p.pitch = 0; p.bend = 0; const fz = 0.47 * LEAN_PROP.foot; p.feet = { L: { ball: [GAP, 0, fz], pitch: 0, planted: true }, R: { ball: [-GAP, 0, fz], pitch: 0, planted: true } }; // arms hang from the new shoulders (the kit armFK: upper arm straight down 4 deg out, forearm 14 deg forward)
  const T = torso(p, LEAN_PROP), D2 = Math.PI / 180, dv = (sd, a) => { const v = [sd * Math.sin(4 * D2), -Math.cos(a * D2), Math.sin(a * D2)], m = Math.hypot(...v); return v.map((q) => q / m); };
  for (const [S, sd, sh] of [["L", 1, T.sL], ["R", -1, T.sR]]) { const e0 = dv(sd, 0), e1 = dv(sd, 14), E = sh.map((q, i) => q + e0[i] * LEAN_PROP.ua); p.hands[S] = { at: E.map((q, i) => q + e1[i] * LEAN_PROP.fa), elbow: E, pose: "relax" }; }
  return p; };
const hang = (p) => { for (const S of ["L", "R"]) if (p.hands[S]) p.hands[S].pose = "relax"; return p; };
const shadow = (x, y, k) => `<ellipse cx="${x}" cy="${y + 2}" rx="${k * 1.15}" ry="${k * 0.2}" fill="#8A6A50" opacity="0.30" filter="url(#sh)"/>`;
const DEFS = `<defs><filter id="sh" x="-30%" y="-100%" width="160%" height="300%"><feGaussianBlur stdDeviation="${K * 0.12}"/></filter></defs>`;
const frame = (w, h, inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${DEFS}<rect width="${w}" height="${h}" fill="${PAPER}"/>${inner}</svg>`;
const floor = (id, y) => surface(id, [0, y], [3000, y]);

// ---- turnarounds: the sheet's figure centres x 1.25 (Talker sheet) / x 1.64 (base sheet, lean row), floor and crown as on the sheet
function turn(id, ch, w0, h0, fy0, xs0, yaws) {
  const w = Math.round(w0 * SC), h = Math.round(h0 * SC), fy = fy0 * SC, xs = xs0.map((x) => x * SC);
  SHOTS[id] = { w, h, svg: () => { const fl = floor(id, fy); let s = ""; xs.forEach((x, i) => { const p = hang(square(stand(0, { contra: 1 }, LEAN_PROP))); s += shadow(x, fy, K) + drawFigure(ch, p, { x, y: fy, k: K, yaw: yaws[i], dz: 0, floor: fl, owner: `${ch.name}${i}` }); }); return frame(w, h, s); } };
}
turn("turn-base", BASE, 1738, 600, 549, [210, 648, 1088, 1531], [0, 45, 90, 180]);
turn("turn-talker", TALKER, 1920, 575, 555, [375, 760, 1162, 1550], [0, 40, 90, 180]);

// ---- heads: neutral, amused, concerned, speaking at 3/4 (Y 40, k 560): the figure is drawn big, the frame shows head and shoulders
SHOTS.heads = { w: 2240, h: 1100, svg: () => {
  const K2 = 560, ex = [{ expr: "neutral" }, { expr: "amused" }, { expr: "concerned" }, { expr: "neutral", talk: 0.85 }];
  let s = ""; ex.forEach((e, i) => { const p = hang(square(stand(0, { contra: 1 }, LEAN_PROP))); Object.assign(p, e); p.head = { yaw: 0, tilt: 0, nod: 0 };
    const cx = 280 + i * 560, pv = (7.0 * K2); s += `<g><svg x="${i * 560}" y="0" width="560" height="1100" viewBox="${i * 560} 0 560 1100" overflow="hidden">` + drawFigure(TALKER, p, { x: cx, y: 360 + pv, k: K2, yaw: 40, dz: 0, owner: `head${i}` }) + `</svg></g>`; });
  return frame(2240, 1100, s);
} };

// ---- poses: seated at a desk edge (plain seated kit pose: crossed legs are not a kit pose) and the talking gesture (reach, palm open)
SHOTS.poses = { w: 2500, h: 1700, svg: () => {
  const k = 200, SP = k / 120, fy = 1600, fl = floor("poses", fy), at1 = { x: 430 * SP, y: fy, k, yaw: 40, dz: 0, floor: fl, owner: "sit" }, sit = sitToStand(0, { dir: "up" }, LEAN_PROP);
  sit.hands.L = { at: [0.75, 3.35, 1.25], elbow: [1.2, 3.0, 0.3], pose: "open" }; sit.hands.R = { ...sit.hands.R, pose: "relax" }; sit.head.yaw = 0;
  const desk = `<rect x="${at1.x + 55 * SP}" y="${fy - 3.2 * k}" width="${520 * SP}" height="${0.16 * k}" fill="#8A6A4C" stroke="#3A2A22" stroke-width="4"/><rect x="${at1.x + 520 * SP}" y="${fy - 3.2 * k}" width="${0.18 * k}" height="${3.2 * k}" fill="#7A5C40" stroke="#3A2A22" stroke-width="4"/><rect x="${at1.x - 150 * SP}" y="${fy - 2.05 * k}" width="${190 * SP}" height="${0.13 * k}" fill="#8A6A4C" stroke="#3A2A22" stroke-width="4"/><rect x="${at1.x - 140 * SP}" y="${fy - 1.92 * k}" width="${0.1 * k}" height="${1.92 * k}" fill="#7A5C40"/>`;
  const at2 = { x: 1150 * SP, y: fy, k, yaw: 40, dz: 0, floor: fl, owner: "gest" }, g = reach(1, { hand: "L", target: [1.0, 5.0, 1.7], t0: 0, dur: 0.6, pose: "open", lean: 0 }, LEAN_PROP); hang({ hands: { R: g.hands.R } });
  return frame(2500, 1700, shadow(430 * SP, fy, k) + shadow(1150 * SP, fy, k) + desk + drawFigure(TALKER, sit, at1) + drawFigure(TALKER, g, at2));
} };

// ---- board interface: one 2 s shot per SHOT (cut: "time"), drawn at the top left of a 1920 x 1080 frame
const IDS = Object.keys(SHOTS);
export const TIMELINE = IDS.map((id, i) => ({ id, at: i * 2, end: i * 2 + 2, cut: "time" }));
export const DUR = IDS.length * 2;
export const draw = (t) => { const id = IDS[Math.min(IDS.length - 1, Math.floor(t / 2))], s = SHOTS[id]; return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${PAPER}"/>${s.svg().replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</svg>`; };
export const probe = () => ({ faces: [], captions: [] });

// ---- CLI: PNGs
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const dir = process.argv[2] ?? "out/crime-cast", require = createRequire(resolve("tools/svg2d/render.mjs")), { chromium } = require("playwright");
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage();
  for (const [id, s] of Object.entries(SHOTS)) {
    await page.setViewportSize({ width: s.w, height: s.h }); await page.setContent(`<html><body style="margin:0;background:${PAPER}">${s.svg()}</body></html>`);
    await page.screenshot({ path: `${dir}/${id}.png`, clip: { x: 0, y: 0, width: s.w, height: s.h } }); console.log(id, s.w, s.h);
  }
  await browser.close();
}
