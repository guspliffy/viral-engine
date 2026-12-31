// Proof sheets for wendigo.mjs (Dad's bodies): node wendigo-proof.mjs <one|two|motion|cell name> [--out dir] [--cell id]
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import * as WL from "../../legend-wen-look.mjs";
import * as B from "./wendigo.mjs";
import { dadHead } from "./wen-dad-head.mjs";
const { M, E } = WL, DIR = new URL("../../../../../storyboards/series/legend/wendigo/design/ref/", import.meta.url);
// one Dad: body + A's head in the contract's order; mid = what he holds (Josie), between under and hands
export function dad(pose, st, h = {}, mid = "") {
  const b = B.dadBody(pose, st), a = b.at.headAt; let hd = { back: "", front: "" };
  if (a) hd = dadHead({ expr: "smile", t: st.t ?? 0, seed: 1, light: st.light ?? 1, g: st.g ?? { kneelTable: 1, measure: 1, lean: 1, lookBack: 1, doorOut: 1, crawl: 2, lie: 2, giant: 3, giantBust: 3, giantSink: 3 }[pose] ?? 0, ...a, ...h });
  const w = b.headWrap ?? ((s) => s);
  return w(hd.back) + b.back + b.front + w(hd.front) + (b.under ?? "") + mid + b.hands;
}
const beam = (y, h = 150) => `<rect y="${y - h}" x="-50" width="1180" height="${h}" fill="${M.beam}" stroke="${E.ink}" stroke-width="8"/>`, table = (y) => `<rect y="${y}" x="-50" width="1000" height="900" fill="${M.table}" stroke="${E.ink}" stroke-width="8"/>`;
const girl = (x, y, k, c = M.swe) => `<ellipse cx="${x}" cy="${y}" rx="${k * .42}" ry="${k * .5}" fill="${M.skin}" stroke="${E.ink}" stroke-width="6"/><path d="M${x - k * .34} ${y + k * .5}h${k * .68}l${k * .2} ${k * 2}h${-k * 1.08}Z" fill="${c}" stroke="${E.ink}" stroke-width="6"/>`;
const door = [230, 420, 760, 1650], doorBox = () => `<rect x="230" y="420" width="530" height="1230" fill="${M.sky}" stroke="${E.ink}" stroke-width="10"/>`;
const held = (x, y, k) => girl(x, y - k * 1.6, k) + `<rect x="${x - k * .5}" y="${y + k * .9}" width="${k}" height="${k * 1.6}" fill="${M.skirt}" stroke="${E.ink}" stroke-width="5"/>`;
export const CELLS = {
  I1: ["candle", () => dad("kneelTable", { x: 742, y: 688, k: 400, beamY: 140, light: -1, t: 0 }) .replace(/^/, beam(140)) + `<g>${table(1480)}</g>` + dadNearOnly()],
  I3: ["candle", () => dad("lie", { x: 562, y: 555, k: 480, light: -1, t: 0 })],
  I6: ["moon", () => { const b = B.dadBody("giant", { x: 700, y: 1590, k: 434, light: -1, t: 0 }); return dad("giant", { x: 700, y: 1590, k: 434, light: -1, t: 0 }, { expr: "mouthOpen", open: .9 }, held(b.at.ring[0], b.at.ring[1], 58)) + `<rect x="560" y="1500" width="600" height="420" fill="${M.log}" stroke="${E.ink}" stroke-width="8"/>`; }],
  I7: ["morning", () => girl(820, 480, 240) + dad("kneelMeasure", { x: 375, y: 1556, k: 279, light: 1, t: 0 }, { expr: "loving", look: [.7, -.2] })],
  measure: ["candle", () => beam(250) + girl(665, 1015, 230) + dad("measure", { x: 300, y: 760, k: 330, beamY: 250, flip: true, light: 1, t: 0, near: { hide: true }, far: { grip: [650, 896] } })],
  lean: ["candle", () => { const g = [742, 1290], st = { x: 215, y: 690, k: 420, beamY: 60, flip: true, light: 1, near: { ring: true, grip: g, r: 62, ang: 35, wristAng: 215 } }; return dad("lean", st, { expr: "humming" }, girl(850, 980, 300) + `<path d="M742 1150L735 1480" stroke="${E.ink}" stroke-width="112" stroke-linecap="round"/><path d="M742 1150L735 1480" stroke="${M.swe}" stroke-width="98" stroke-linecap="round"/>`); }],
  lookBack: ["candle", () => table(1500) + dad("lookBack", { x: 818, y: 680, k: 260, light: 1 })],
  doorOut0: ["candle", () => doorBox() + dad("doorOut", { rect: door, k: 286, u: .12 })], doorOut1: ["candle", () => doorBox() + dad("doorOut", { rect: door, k: 286, u: .5 })], doorOut2: ["candle", () => doorBox() + dad("doorOut", { rect: door, k: 286, u: .74 })],
  doorHand: ["candle", () => { const q = B.doorHand({ edge: [520, 1000], k: 286, g: 1 }); return doorBox() + q.under + `<path d="M230 400L520 300V1760L230 1650Z" fill="${M.door}" stroke="${E.ink}" stroke-width="10"/>` + q.over; }],
  walkFar: ["moon", () => B.walkFar({ x: 200, y: 1000, h: 90, phase: .4 }) + B.walkFar({ x: 640, y: 1300, h: 700, phase: .4 })],
  crawl: ["candle", () => dad("crawl", { x: 562, y: 700, k: 480, u: .45, light: -1 })],
  armPot: ["candle", () => table(1400) + `<rect x="340" y="1300" width="420" height="330" rx="60" fill="${M.pot}" stroke="${E.ink}" stroke-width="10"/>` + B.armPot({ grip: [560, 1290], k: 520, light: -1 }).front],
  longArm: ["stove", () => doorBox() + B.longArm({ from: [500, 900], to: [820, 1500], reach: 1, k: 420, rect: door, light: 1 }).front],
  bustG: ["moon", () => dad("giantBust", { x: 900, y: 1000, k: 620, light: -1, crack: 1, t: 0 }, { expr: "childOpen", open: .7 })],
  sinkG: ["moon", () => { const st = { x: 640, y: 1590, k: 434, light: -1, u: 1, crack: 1, snow: .6 }, b = B.dadBody("giantSink", st); return dad("giantSink", st, { expr: "childOpen" }, held(b.at.ring[0], b.at.ring[1], 58)); }],
  hug: ["morning", () => dad("hug", { x: 380, y: 1500, k: 300, light: 1 }, { expr: "loving" }, girl(690, 900, 266))],
  hugWick: ["morning", () => dad("hug", { x: 380, y: 1500, k: 300, light: 1, near: { pose: "hold", grip: [545, 640], ang: -70 } }, { expr: "dazed" }, girl(720, 940, 266))],
  doorLook: ["morning", () => doorBox() + dad("doorLook", { x: 480, y: 1650, k: 178, sink: 1 })],
  bust0: ["morning", () => dad("bust0", { x: 520, y: 1240, k: 560, light: 1 }, { expr: "grief" })],
  bustBack: ["morning", () => dad("bustBack", { x: 330, y: 1000, k: 560, light: 1 })],
  hands: ["candle", () => Object.keys({ flat: 1, open: 1, rest: 1, hold: 1, pinchPot: 1, pat: 1, doorEdge: 1 }).map((p, i) => B.dadHand(p, { x: 150 + (i % 2) * 520, y: 260 + Math.floor(i / 2) * 460, k: 560, g: i % 3, ang: 0, forearm: [-60 + (i % 2) * 520, 290 + Math.floor(i / 2) * 460] }).svg).join("")],
  rings: ["candle", () => [[230, 330, 52, 300, 90], [760, 330, 100, 300, 120], [250, 860, 60, 420, 60], [740, 900, 130, 420, 200], [540, 1500, 210, 620, 320]].map(([x, y, r, k, w], i) => { const q = B.fingerRing({ x, y, r, k, g: Math.min(3, i), ang: i % 2 ? 180 : 0, side: 1, u: 1, wristAng: [150, 30, 170, 60, 110][i] }); return q.under + `<path d="M${x} ${y - r * 1.8}V${y + r * 1.8}" stroke="${E.ink}" stroke-width="${w + 12}"/><path d="M${x} ${y - r * 1.8 + 6}V${y + r * 1.8 - 6}" stroke="${M.swe}" stroke-width="${w}"/>` + q.over; }).join("")],
};
function dadNearOnly() { const b = B.dadBody("kneelTable", { x: 742, y: 688, k: 400, beamY: 140, light: -1, t: 0 }); return b.overTable; }   // the arm on the table goes over the table
export function cell(id) { WL.resetIds(); const [m, f] = CELLS[id]; WL.mood(m); const bg = { candle: M.logD, moon: M.sky, morning: M.plank, stove: M.logD, dying: M.logD }[m]; let e = ""; let s; try { s = f(); } catch (x) { s = ""; e = x.stack.split("\n").slice(0, 3).join(" | "); console.error(id, e); } return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${WL.defs()}<rect width="1080" height="1920" fill="${bg}"/>${s}${WL.grade()}</svg>`; }
// 12 fps strips
const STRIPS = {
  sink: ["candle", 8, (u) => beam(140) + dad("kneelTable", { x: 742, y: 688, k: 400, beamY: 140, light: -1, sink: B.ease(u), t: u * .67 })],
  doorOut: ["candle", 8, (u) => doorBox() + dad("doorOut", { rect: door, k: 286, u })],
  crawl: ["candle", 8, (u) => dad("crawl", { x: 562, y: 700, k: 480, u, light: -1 })],
  longArm: ["stove", 8, (u) => doorBox() + B.longArm({ from: [500, 900], to: [820, 1500], reach: u, k: 420, rect: door }).front],
  lift: ["moon", 8, (u) => { const st = { x: 700, y: 1590, k: 434, light: -1, lift: u, t: u * 2 }, b = B.dadBody("giant", st); return dad("giant", st, {}, held(b.at.ring[0], b.at.ring[1], 58)); }],
  hug: ["morning", 8, (u) => dad("hug", { x: 380, y: 1500, k: 300, u }, { expr: "loving" }, girl(690, 900, 266))],
};
export function frame(name, u) { WL.resetIds(); const [m, , f] = STRIPS[name]; WL.mood(m); return `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${WL.defs()}<rect width="1080" height="1920" fill="${{ candle: M.logD, moon: M.sky, morning: M.plank, stove: M.logD }[m]}"/>${f(u)}</svg>`; }
// the proof as a board for limbgate: one second per cell, then each strip over two seconds
const IDS = Object.keys(CELLS).filter((q) => !["hands", "rings", "walkFar"].includes(q)), SN = Object.keys(STRIPS);
export const W = 1080, H = 1920, FPS = 30, HEAD = "", DUR = IDS.length + SN.length * 2, LINES = [];
export const TIMELINE = [...IDS.map((q, i) => ({ id: "S" + String(i + 1).padStart(2, "0"), at: i, end: i + 1 })), ...SN.map((q, i) => ({ id: "S" + String(IDS.length + i + 1).padStart(2, "0"), at: IDS.length + i * 2, end: IDS.length + i * 2 + 2 }))];
export function draw(t) { return t < IDS.length ? cell(IDS[Math.floor(t)]) : frame(SN[Math.min(SN.length - 1, Math.floor((t - IDS.length) / 2))], ((t - IDS.length) % 2) / 2); }
if (process.argv[1]?.endsWith("wendigo-proof.mjs")) {
  const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; }, out = arg("--out", "/tmp/wen-b"), what = process.argv[2] ?? "one", id = arg("--name", what); mkdirSync(out, { recursive: true });
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch();
  const items = what === "one" ? ["I1", "key-I1", "I3", "key-I3", "I6", "key-I6", "I7", "key-I7"] : what === "two" ? Object.keys(CELLS).slice(4) : what === "motion" ? null : what.split(",");
  const cols = items ? (what === "one" ? 4 : what === "two" ? 7 : items.length) : 8, cw = Math.floor(1200 / cols) * +arg("--z", 1), ch = Math.round(cw * 16 / 9); let html = "";
  const img = (svg) => { console.log((svg.length / 1024).toFixed(0) + " KB"); return `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}" width="${cw}" height="${ch}">`; };
  if (items) html = items.map((q) => q.startsWith("key-") ? `<img src="data:image/jpeg;base64,${readFileSync(new URL(q + ".jpg", DIR)).toString("base64")}" width="${cw}" height="${ch}">` : img(cell(q))).join("");
  else for (const s of (arg("--strips", Object.keys(STRIPS).join(","))).split(",")) for (let i = 0; i < 8; i++) html += img(frame(s, i / 7));
  const pg = await br.newPage({ viewport: { width: cw * cols, height: 100 } }); await pg.setContent(`<body style="margin:0;font-size:0;width:${cw * cols}px;background:#222">${html}</body>`); await pg.waitForTimeout(300); await pg.screenshot({ path: `${out}/${id}.jpg`, type: "jpeg", quality: 84, fullPage: true }); await br.close(); console.log(`${out}/${id}.jpg`);
}
