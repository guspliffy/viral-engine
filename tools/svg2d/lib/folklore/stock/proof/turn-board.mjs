// Stock turn proof (base v2, T3, 11 Dec 2026): turnTo (stock/turn.mjs). A plain floor, woman (left lane) and man (right lane) turn together:
//   1 0 -> 180 (front, through 3/4 and profile, to the back)   2 180 -> 90 (the Kuchisake S07 case)   3 35 -> -35 via front   4 90 -> -90 via back
//   5 child alone, 180 -> 0.   Each shot: 0.4 s still, the turn, 0.5 s still. The man's rest stance mirrors the woman's (dir -1).
//   node tools/svg2d/lib/folklore/stock/proof/turn-board.mjs     -> yawSnap per person (body and head, every frame) + turn-strip.png
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/turn-board.mjs     (and armcheck / legcheck / contactcheck / facecheck)
import { logSurface } from "../../../contacts.mjs";
import { makeStock, drawStock, resetIds } from "../stock.mjs";
import { actor, play } from "../actions.mjs";
import { turnTo, yawSnap, yawsOf } from "../turn.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1580;
const mk = (kind, owner, dir, x, k) => { const person = makeStock(kind, { owner }); return { person, A: actor(person, { dir }), x, k }; };
const WOMAN = mk("woman", "ana", 1, 300, 88), MAN = mk("man", "tomas", -1, 780, 84), CHILD = mk("child", "kid", 1, 540, 88);
const HOLD0 = 0.4, HOLD1 = 0.5;

const CASES = [
  { id: "turn.0-180", who: [WOMAN, MAN], from: 0, to: 180 },
  { id: "turn.180-90", who: [WOMAN, MAN], from: 180, to: 90 },
  { id: "turn.35--35.front", who: [WOMAN, MAN], from: 35, to: -35, via: "front" },
  { id: "turn.90--90.back", who: [WOMAN, MAN], from: 90, to: -90, via: "back" },
  { id: "turn.child.180-0", who: [CHILD], from: 180, to: 0 },
];
export const TIMELINE = [], SHOTS = [];
let t0 = 0;
for (const c of CASES) {
  const clips = c.who.map((m) => turnTo(m.A, { ...m.A.rest(0), Y: c.from }, c.to, { via: c.via })), dur = clips[0].dur;
  const end = t0 + HOLD0 + dur + HOLD1;
  TIMELINE.push({ id: c.id, at: +t0.toFixed(3), end: +end.toFixed(3) });
  SHOTS.push({ ...c, clips, at: t0, tTurn: t0 + HOLD0, dur, end });
  t0 = end;
}
export const DUR = +t0.toFixed(3);
export const shotAt = (t) => SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1);
// every person on screen at t: [{ m, s: { pose, yaw, x }, st }] (st = the raw clip state, Y not wrapped)
export function people(t) {
  const sh = shotAt(t), u = Math.max(0, t - sh.tTurn);
  return sh.who.map((m, i) => ({ m, s: play(u, sh.clips[i]), st: sh.clips[i].at(Math.min(u, sh.dur)) }));
}
const shadow = (x, k) => `<ellipse cx="${x.toFixed(1)}" cy="${FLOOR}" rx="${(0.9 * k).toFixed(1)}" ry="${(0.1 * k).toFixed(1)}" fill="#000" opacity="0.2"/>`;

export function draw(t) {
  resetIds();
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  let fig = "";
  for (const { m, s } of people(t)) { const x = m.x + s.x * m.k; fig += shadow(x, m.k) + drawStock(m.person, s.pose, { x, y: FLOOR, k: m.k, yaw: s.yaw, on: "floor" }); }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#e9dcc6"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="#b99c78"/>${fig}</svg>`;
}

// ---- run directly: yawSnap over every frame of every shot (body 12 deg, head 15 deg; no cuts inside a shot) + the strip
if (process.argv[1]?.endsWith("turn-board.mjs")) {
  const frames = Math.round(DUR * FPS);
  let bad = 0;
  for (const sh of SHOTS) for (let wi = 0; wi < sh.who.length; wi++) {
    const body = [], head = [];
    for (let f = Math.round(sh.at * FPS); f < Math.round(sh.end * FPS); f++) { const s = people(f / FPS + 1e-6)[wi]; const y = yawsOf({ pose: s.s.pose, Y: s.s.yaw }); body.push(y.body); head.push(y.head); }
    const nb = yawSnap(body, [], 12), nh = yawSnap(head, [], 15);
    const mx = (a) => Math.max(...a.slice(1).map((v, i) => Math.abs(((v - a[i] + 540) % 360) - 180)));
    console.log(`yawSnap ${sh.id} ${wi ? "man" : sh.who.length > 1 ? "woman" : "child"}: body ${nb.length} (max step ${mx(body).toFixed(1)}) head ${nh.length} (max step ${mx(head).toFixed(1)})`);
    bad += nb.length + nh.length;
  }
  console.log(`yawSnap total ${bad} over ${frames} frames`);
  if (process.argv.includes("--strip")) await strip();
}

async function strip() {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os");
  const sh = SHOTS[1], K = 160, C = 250, CH = 1080, n = Math.ceil((sh.dur * FPS) / 2) + 1, rows = sh.who.length;
  let g = `<rect width="${C * n}" height="${CH * rows}" fill="#e9dcc6"/>`;
  for (let r = 0; r < rows; r++) for (let i = 0; i < n; i++) {
    resetIds();
    const s = play(Math.min(2 * i / FPS, sh.dur), sh.clips[r]), m = sh.who[r];
    g += `<svg x="${i * C}" y="${r * CH}" width="${C}" height="${CH}" viewBox="${-C / 2} ${-CH + 60} ${C} ${CH}"><line x1="${-C / 2}" x2="${C / 2}" y1="0" y2="0" stroke="#7a6248" stroke-width="3"/>${drawStock(m.person, s.pose, { x: 0, y: 0, k: K, yaw: s.yaw, on: "floor" })}<text x="${-C / 2 + 8}" y="${-CH + 100}" font-family="Georgia" font-size="22" fill="#5a524a">${Math.round(s.yaw)}</text></svg>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${C * n}" height="${CH * rows}">${g}</svg>`;
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright");
  const OUT = "/mnt/project-files/videos/folklore-legend/base-v2/proof";
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: C * n, height: CH * rows } });
  const tmp = mkdtempSync(`${tmpdir()}/turn-`) + "/p.html"; writeFileSync(tmp, `<body style="margin:0">${svg}</body>`);
  await pg.goto("file://" + tmp, { waitUntil: "load" }); mkdirSync(OUT, { recursive: true });
  await pg.screenshot({ path: `${OUT}/turn-strip.png` }); await b.close();
  console.log(`${OUT}/turn-strip.png`);
}
