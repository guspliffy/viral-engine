// Hand of Glory: the girl (stock child, slots head long / hair plait / face freckles / garment nightshawl / palette cream; DESIGN 3.1). Proof board + sheets.
//   Gates (board mode, no render):  node tools/svg2d/limbgate.mjs <this file>   armcheck / legcheck / facecheck <this file> --every 0.1
//   Sheets (PNG, stills only):      node storyboards/series/legend/hand-of-glory/proof/girl-proof.mjs [tag]   -> girl-<sheet>-<tag>.png in this folder
// The board: 5 face shots at k 520 (frame 0 size, head only on screen: yaw 0 then 35, the state's own params animated), then the actions the
// story uses at k 88: sit, run, reach, turn, point, hideFace (stool for the sit). Sheets: faces front + 3/4, faces profile + back, eye close-ups,
// feet, and one strip per action.
import { writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createRequire } from "node:module";
import { logSurface } from "../../../../../tools/svg2d/lib/contacts.mjs";
import { makeStock, drawStock, resetIds, STOCK } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
const P = STOCK.child.prop, FLOOR = 1700;
const girl = makeStock("child", { owner: "girl", head: "long", hair: "plait", face: "freckles", garment: "nightshawl", palette: "cream" });
const A = actor(girl, { dir: 1 });
const BG = "#2a1c22";

// the 5 states (pose.expr values); t / tear are seconds inside the shot
const STATES = [["fakeSleep", (u) => ({ state: "fakeSleep" })], ["slit", (u) => ({ state: "slit", slit: Math.min(1, Math.max(0, (u - 0.2) / 0.133)), flame: 1 })],
  ["tremble", (u) => ({ state: "tremble", t: u, tear: u })], ["wide", () => ({ state: "wide" })], ["shout", () => ({ state: "shout" })]];
// draw the girl so that her head centre lands on (cx, cy): one probe draw to read the head log, then the real one (deterministic)
function centred(pose, at, cx, cy) {
  const keep = [globalThis.__HEADLOG, globalThis.__ARMLOG, globalThis.__LEGLOG, globalThis.__HANDLOG];
  globalThis.__HEADLOG = []; globalThis.__ARMLOG = []; globalThis.__LEGLOG = []; globalThis.__HANDLOG = [];
  drawStock(girl, pose, at); const h = globalThis.__HEADLOG.at(-1).head;
  [globalThis.__HEADLOG, globalThis.__ARMLOG, globalThis.__LEGLOG, globalThis.__HANDLOG] = keep;
  return drawStock(girl, pose, { ...at, x: at.x + cx - h[0], y: cy == null ? at.y : at.y + cy - h[1] });
}

// ---- timeline
const FACE_DUR = 2.4, ACTS = ["sit", "run", "reach", "turn", "point", "hideFace"];
export const TIMELINE = [], SHOTS = [];
let t0 = 0;
for (const [name] of STATES) { TIMELINE.push({ id: "face." + name, at: +t0.toFixed(3), end: +(t0 + FACE_DUR).toFixed(3) }); SHOTS.push({ kind: "face", name, at: t0, end: t0 + FACE_DUR }); t0 += FACE_DUR; }
for (const a of ACTS) {
  const clip = A[a](), dur = clip.dur + 0.15;
  TIMELINE.push({ id: "act." + a, at: +t0.toFixed(3), end: +(t0 + dur).toFixed(3) }); SHOTS.push({ kind: "act", name: a, clip, at: t0, end: t0 + dur }); t0 += dur;
}
export const DUR = +t0.toFixed(3);
const shotAt = (t) => SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1);

function stool(k) {
  const sw = A.seatW(), cx = 540 + sw[0] * k, top = FLOOR - sw[1] * k, hw = 0.55 * k, th = 0.13 * k, lw = 0.09 * k, ink = "#1a1016", wood = "#8a5a3a", woodS = "#6a4128";
  let s = "";
  for (const [lx, sh] of [[-0.42, woodS], [0.42, woodS], [-0.2, wood], [0.24, wood]]) s += `<rect x="${(cx + lx * k - lw / 2).toFixed(1)}" y="${top.toFixed(1)}" width="${lw.toFixed(1)}" height="${(FLOOR - top).toFixed(1)}" fill="${sh}" stroke="${ink}" stroke-width="${(0.02 * k).toFixed(1)}"/>`;
  return s + `<rect x="${(cx - hw).toFixed(1)}" y="${(top - th).toFixed(1)}" width="${(2 * hw).toFixed(1)}" height="${th.toFixed(1)}" rx="${(0.04 * k).toFixed(1)}" fill="${wood}" stroke="${ink}" stroke-width="${(0.025 * k).toFixed(1)}"/>`;
}
const floorLine = `<rect x="0" y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#3a2a30"/>`;

export function draw(t) {
  resetIds();
  const sh = shotAt(t), u = t - sh.at;
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  let fig;
  if (sh.kind === "face") {
    const k = 520, sm = Math.min(1, Math.max(0, (u - 1.0) / 1.2)), yaw = 35 * sm * sm * (3 - 2 * sm), expr = STATES.find((s) => s[0] === sh.name)[1](u), p = A.rest(0.5).pose;
    p.expr = expr; if (sh.name === "tremble") p.expr = { ...expr, t: u, tear: Math.max(0, u - 0.4) };
    // the head fills the frame: the floor is far below the frame, the head centre at y 640
    fig = centred(p, { x: 540, y: 3000, k, yaw, on: "floor" }, 540, 640);
  } else {
    const k = 88, s = play(u, sh.clip);
    fig = (sh.name === "sit" ? stool(k) : "") + drawStock(girl, s.pose, { x: 540 + s.x * k, y: FLOOR, k, yaw: s.yaw, on: "floor" });
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/>${sh.kind === "act" ? floorLine : ""}${fig}</svg>`;
}

// ================================================================ sheets (only when run directly)
if (process.argv[1]?.endsWith("girl-proof.mjs")) {
  const tag = process.argv[2] ?? "v1", OUT = new URL("./", import.meta.url).pathname;
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
  const browser = await chromium.launch(), pg = await browser.newPage({ viewport: { width: 1200, height: 1200 } });
  const png = async (svg, w, h, name) => {
    const f = join(mkdtempSync(join(tmpdir(), "girl-")), "p.html"); writeFileSync(f, `<body style="margin:0">${svg}</body>`);
    await pg.setViewportSize({ width: w, height: h }); await pg.goto("file://" + f, { waitUntil: "load" });
    await pg.screenshot({ path: OUT + `girl-${name}-${tag}.png` }); console.log("wrote", OUT + `girl-${name}-${tag}.png`);
  };
  const lab = (s, x, y, sz = 16) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="#e8dcc8">${s}</text>`;
  const headCell = (st, yaw, x, y, size, k = 520, zoom = 1) => {   // head crop: nested svg, the head centred, 1.5 hh square window / zoom
    const p = A.rest(0.5).pose; p.expr = st; p.head = { ...(p.head ?? {}), yaw: 0 };
    const cx = 540, hy = 1000, win = 1.6 * k / zoom, inner = centred(p, { x: cx, y: 3000, k, yaw, on: "floor" }, cx, hy);
    return `<svg x="${x}" y="${y}" width="${size}" height="${size}" viewBox="${cx - win / 2} ${hy - win / 2} ${win} ${win}"><rect x="-99999" y="-99999" width="199999" height="199999" fill="${BG}"/>${inner}</svg>`;
  };
  const names = STATES.map((s) => s[0]);
  const exprFor = (name, u = 0.9) => (name === "tremble" ? { state: "tremble", t: 0.2, tear: 0.5 } : STATES.find((s) => s[0] === name)[1](u));
  const sheet = async (name, yaws) => {
    const cs = 230, w = 5 * cs + 40, h = yaws.length * (cs + 24) + 40;
    resetIds(); let g = "";
    yaws.forEach((yaw, r) => names.forEach((nm, c) => { g += headCell(exprFor(nm), yaw, 20 + c * cs, 30 + r * (cs + 24), cs - 6) + lab(`${nm} yaw ${yaw}`, 20 + c * cs + cs / 2 - 3, 30 + r * (cs + 24) + cs + 12, 14); }));
    await png(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="#17101a"/>${g}</svg>`, w, h, name);
  };
  await sheet("faces-front", [0, 35]);
  await sheet("faces-side", [90, 180]);
  // eye close-ups at k 700 (frame 0 push): slit (open 0.5 / 1), tremble (bursts, tear 0.15 / 0.5 / 0.8)
  {
    resetIds(); const cs = 380; let g = "";
    const cases = [["slit 0.5", { state: "slit", slit: 0.5 }], ["slit 1", { state: "slit", slit: 1 }], ["tremble t.1", { state: "tremble", t: 0.1, tear: 0.2 }], ["tear .5", { state: "tremble", t: 0.2, tear: 0.5 }], ["tear .8", { state: "tremble", t: 0.5, tear: 0.8 }], ["fakeSleep", { state: "fakeSleep" }]];
    cases.forEach(([nm, ex], i) => { const x = 10 + (i % 3) * (cs + 6), y = 10 + Math.floor(i / 3) * (cs + 30); g += headCell(ex, 0, x, y, cs, 700, 1.7) + lab(nm, x + cs / 2, y + cs + 16, 14); });
    await png(`<svg xmlns="http://www.w3.org/2000/svg" width="${3 * cs + 26}" height="${2 * (cs + 30) + 20}"><rect width="100%" height="100%" fill="#17101a"/>${g}</svg>`, 3 * cs + 26, 2 * (cs + 30) + 20, "eyes");
  }
  // body + feet: stand at yaw 0 / 35 / 90 / 180 at k 120, the feet cropped at k 300
  {
    resetIds(); let g = ""; const cs = 250;
    [0, 35, 90, 180].forEach((yaw, i) => {
      const p = A.rest(0.5).pose, x = 20 + i * cs; p.expr = "calm"; p.head = { ...(p.head ?? {}), yaw: 0 };
      g += `<svg x="${x}" y="10" width="${cs - 10}" height="620" viewBox="${540 - 0.9 * 120 * 2.6} ${FLOOR - 5.6 * 120} ${0.9 * 120 * 2.6 * 2} ${5.9 * 120 * 2}"><rect x="-99999" y="-99999" width="199999" height="199999" fill="${BG}"/>${drawStock(girl, p, { x: 540, y: FLOOR, k: 120, yaw, on: "floor" })}</svg>`;
      const p2 = A.rest(0.5).pose; p2.expr = "calm";
      g += `<svg x="${x}" y="640" width="${cs - 10}" height="200" viewBox="${540 - 110} ${FLOOR - 190} 330 230"><rect x="-99999" y="-99999" width="199999" height="199999" fill="${BG}"/>${drawStock(girl, p2, { x: 540, y: FLOOR, k: 300, yaw, on: "floor" })}</svg>` + lab(`stand yaw ${yaw}`, x + cs / 2 - 5, 862, 14);
    });
    await png(`<svg xmlns="http://www.w3.org/2000/svg" width="${4 * cs + 40}" height="880"><rect width="100%" height="100%" fill="#17101a"/>${g}</svg>`, 4 * cs + 40, 880, "body");
  }
  // action strips: 8 frames each at k 120, two actions per sheet
  const strip = (a, n) => {
    const clip = A[a](), cw = a === "reach" || a === "point" || a === "hideFace" ? 300 : 230, k = 100, ch = 5.4 * k + 80; let g = "";
    for (let i = 0; i < n; i++) {
      const u = (i / (n - 1)) * clip.dur, s = play(u, clip), x = 540;
      g += `<svg x="${i * cw}" y="0" width="${cw}" height="${ch}" viewBox="${x - cw / 2 + (a === "reach" || a === "point" ? 40 : 0)} ${FLOOR - 5.4 * k - 10} ${cw} ${ch}"><rect x="-99999" y="-99999" width="199999" height="199999" fill="${BG}"/><rect x="-99999" y="${FLOOR}" width="199999" height="999" fill="#3a2a30"/>${(a === "sit" ? stoolAt(540, k) : "")}${centred(s.pose, { x, y: FLOOR, k, yaw: s.yaw, on: "floor" }, x, null)}</svg>`;
    }
    return { g, w: n * cw, h: ch };
  };
  const stoolAt = (cx0, k) => { const sw = A.seatW(), cx = cx0 + sw[0] * k, top = FLOOR - sw[1] * k; return `<rect x="${cx - 0.55 * k}" y="${top - 0.13 * k}" width="${1.1 * k}" height="${0.13 * k}" fill="#8a5a3a"/><rect x="${cx - 0.4 * k}" y="${top}" width="${0.09 * k}" height="${FLOOR - top}" fill="#6a4128"/><rect x="${cx + 0.35 * k}" y="${top}" width="${0.09 * k}" height="${FLOOR - top}" fill="#6a4128"/>`; };
  resetIds();
  for (const [name, list] of [["act-a", ["sit", "run"]], ["act-b", ["reach", "turn"]], ["act-c", ["point", "hideFace"]]]) {
    let g = "", y = 0, w = 0;
    for (const a of list) { const s = strip(a, a === "reach" || a === "point" || a === "hideFace" ? 6 : 8); g += `<g transform="translate(0,${y})">${s.g}${lab(a, 40, 24, 18)}</g>`; y += s.h + 6; w = s.w; }
    await png(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${y}"><rect width="100%" height="100%" fill="#17101a"/>${g}</svg>`, w, y, name);
  }
  await browser.close();
}
