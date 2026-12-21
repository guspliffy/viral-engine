// Folklore stock proof (K3, 11 Dec 2026, Jersey Devil): the seven Leeds moves on the right person, front / 3/4 / profile (sit and kneel: 3/4 + profile, the stock
// rule), in, held, out, and into the action that follows in the story. 12 fps timing is the engine's (30 fps board, moves are in seconds). Plain wall + floor.
//   holdBoth     child kneels, the bundle in both hands (hands 0.9 hh apart), then fallBack (profile): kneel + holdBoth -> fallBack
//   rockBundle   woman sits (bed edge), cradles the empty blanket, sways 4 deg, then handToMouth: sit + rockBundle -> handToMouth
//   headInBed    woman's head on the pillow, the `arm` option: the hand rises toward the window and goes back down (arm up -> down)
//   headInBedPlait  girl-linen (plait hair) in bed at k 60 / 110 / 200, with and without the `arm` option (L1)
//   openArms     woman kneels, both arms open, then lapHold on a plain grey head target: kneel -> openArms -> lapHold
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/leeds-moves.mjs     (also armcheck / legcheck --every 0.1, handcheck, contactcheck, facecheck.mjs)
//   LEEDS_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/leeds-moves.mjs [out.jpg]       -> the sheet (default: the Jersey Devil sheets folder)
import { logSurface } from "../../../contacts.mjs";
import { resetIds, makeStock } from "../stock.mjs";
import { preset } from "../presets.mjs";
import { drawLayered, headInBed } from "../layers.mjs";
import { actor, play } from "../actions.mjs";
import { holdBoth } from "../hold.mjs";
import { smooth } from "../../../kit/skeleton.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
const ease = smooth, PH = 960, FL = 820, WALL = "#2d2644", FLOORC = "#3a3050", GREY = "#cfc6d8", KG = 88, KM = 88, LX = [180, 540, 900];
const girl = makeStock("child", { owner: "girl", head: "round", hair: "plait", garment: "nightshirt", palette: "cream" });
const mum = makeStock("woman", { owner: "mum", head: "oval", garment: "blouse" });
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
// a panel: wall + floor line + title; `inner` is in absolute coordinates (the checks compare all figures of a frame in one plane)
const panel = (y0, name, inner) => `<svg x="0" y="${y0}" width="${W}" height="${PH}" viewBox="0 ${y0} ${W} ${PH}" overflow="hidden"><rect y="${y0}" width="${W}" height="${PH}" fill="${WALL}"/><rect y="${FL + y0}" width="${W}" height="${PH - FL}" fill="${FLOORC}"/>${label(name, W / 2, y0 + 44, 30)}${inner}</svg>`;
const floorOf = (y0) => (y0 ? "floor2" : "floor");
const fig = (p, s, x, k, y0) => drawLayered(p, s.pose, { x, y: y0 + FL, k, yaw: s.yaw, on: floorOf(y0) });

const SHOTS = [];
const shot = (id, dur, f) => SHOTS.push({ id, dur, f });
const YAWS = { front: 0, "3/4": 35, profile: 90 };

// ---- 1. holdBoth + fallBack (child, profile): kneel, the bundle in both hands, the hoof bursts out, she falls back on her elbows
{
  const bundle = (k, f, id) => ({ id: `bundle${id}`, grip: [0, 0], grip2: [f * 0.9 * k, 0], k: 1, turn: false,
    draw: (x, y) => `<ellipse cx="${(x + f * 0.45 * k).toFixed(1)}" cy="${(y - 0.22 * k).toFixed(1)}" rx="${(0.62 * k).toFixed(1)}" ry="${(0.36 * k).toFixed(1)}" fill="#e8dfc8" stroke="#6a5a46" stroke-width="3"/>` });
  let nLane = 0;
  const mk = (x, y0, dir, o = {}) => {   // one child per lane (own owner id, own bundle id): the checks pair hands and props by name
    const id = nLane++, gl = makeStock("child", { owner: `girl${id}`, head: "round", hair: "plait", garment: "nightshirt", palette: "cream" });
    const A = actor(gl, { dir }), c = A.fallBack(o), m = c.marks, f = dir;   // she faces screen right (dir 1) or left (-1) in profile
    return { dur: c.dur, f: (u) => {
      const s = play(u, c), at = { x: x + s.x * KG, y: y0 + FL, k: KG, yaw: s.yaw, on: floorOf(y0) };
      if (u < m.kneeled || u >= m.fall + 0.4) return drawLayered(gl, s.pose, at);
      const hb = holdBoth(A, { pose: s.pose, Y: s.yaw, x: s.x }, at, bundle(KG, f, id), { target: () => [f * 0.35, 2.2], t: u, t0: m.kneeled, reach: { t1: m.fall + 0.4 }, log: u >= m.kneeled + 0.4 && u < m.fall });
      return drawLayered(gl, hb.pose, at) + (u >= m.kneeled + 0.4 && u < m.fall ? hb.svg : "");
    } };
  };
  const rows = [[0, "child: kneel + holdBoth bundle -> fallBack (profile; faces right / left)", [mk(400, 0, 1), mk(780, 0, -1)]], [PH, "the same, short lead + stay (12 f fall)", [mk(400, PH, 1, { lead: 0.6, stay: 0.6 }), mk(780, PH, -1, { lead: 0.6, stay: 0.6 })]]];
  const dur = Math.max(...rows.flatMap((r) => r[2].map((q) => q.dur)));
  shot("holdBoth", dur, (u) => { resetIds(); return rows.map(([y0, nm, ls]) => panel(y0, nm, ls.map((q) => q.f(Math.min(u, q.dur))).join(""))).join(""); });
}

// a one-person lane: make() -> { clips: [clip...] (played one after the other), over?(u, s, at) -> svg drawn after the figure, before? }
const laneOf = (p, k, x, y0, make) => {
  const m = make(), dur = m.clips.reduce((a, c) => a + c.dur, 0);
  return { dur, f: (u) => { const uu = Math.min(u, dur), s = play(uu, ...m.clips), at = { x: x + s.x * k, y: y0 + FL, k, yaw: s.yaw, on: floorOf(y0) }; return (m.before ? m.before(uu, s, at) : "") + drawLayered(p, s.pose, at) + (m.over ? m.over(uu, s, at) : ""); } };
};
const rows3 = (id, rows) => {   // rows: [{ y0, name, lanes: [lane...] }]
  const dur = Math.max(...rows.flatMap((r) => r.lanes.map((l) => l.dur)));
  shot(id, dur + 0.3, (u) => { resetIds(); return rows.map((r) => panel(r.y0, r.name, r.lanes.map((l) => l.f(u)).join(""))).join(""); });
};
const blanket = (k, c) => `<g><ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${(0.62 * k).toFixed(1)}" ry="${(0.3 * k).toFixed(1)}" fill="#c9bfa8" stroke="#6a5a46" stroke-width="3" transform="rotate(-8 ${c[0].toFixed(1)} ${c[1].toFixed(1)})"/><path d="M${(c[0] - 0.3 * k).toFixed(1)} ${(c[1] - 0.05 * k).toFixed(1)}q${(0.2 * k).toFixed(1)} ${(0.12 * k).toFixed(1)} ${(0.5 * k).toFixed(1)} 0" stroke="#8a7a62" stroke-width="3" fill="none"/></g>`;
const yawOf = (yaw) => (yaw === 35 ? undefined : yaw);

// ---- 2. sit + rockBundle -> handToMouth (Mother on the bed edge, the child too): 3/4 + profile (a sit is never front-on)
{
  const sitRow = (y0, name, p, k, dirs) => ({ y0, name, lanes: dirs.map(([yaw, x]) => laneOf(p, k, x, y0, () => {
    const A = actor(p, { dir: 1 }), r = A.rockBundle(4, { up: false, yaw: yawOf(yaw) }), h = A.handToMouth(3, { seated: true, down: false, yaw: yawOf(yaw) });
    return { clips: [r, h], over: (u, s, at) => { if (u >= r.hold[1]) return ""; const c = r.cradle(u); return blanket(k, [x + c[0] * k, y0 + FL - c[1] * k]); } };
  })) });
  rows3("rockBundle", [sitRow(0, "Mother: sit + rockBundle (blanket) -> handToMouth", mum, KM, [[35, 270], [90, 810]]), sitRow(PH, "child: sit + rockBundle -> handToMouth", girl, KG, [[35, 270], [90, 810]])]);
}

// ---- 3. handToMouth standing: front / 3/4 / profile (Mother + child)
{
  const row = (y0, name, p, k) => ({ y0, name, lanes: [[0, LX[0]], [35, LX[1]], [90, LX[2]]].map(([yaw, x]) => laneOf(p, k, x, y0, () => ({ clips: [actor(p, { dir: 1 }).handToMouth(3, { yaw: yawOf(yaw) })] }))) });
  rows3("handToMouth", [row(0, "Mother: handToMouth (standing)", mum, KM), row(PH, "child: handToMouth (standing)", girl, KG)]);
}

// ---- 4. kneel -> openArms -> lapHold (Mother kneels, both knees; the grey ellipse is his head, pinned to the lap point); the child kneels and opens her arms too
{
  const head = (k, c, size, f) => `<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${(size / 2 * k).toFixed(1)}" ry="${(0.3 * size * k / 1.6).toFixed(1)}" fill="#8a8a92" stroke="#3a3a44" stroke-width="3"/>`;
  const SZ = 1.8, kneelRow = (y0, name, p, k, dirs, withLap) => ({ y0, name, lanes: dirs.map(([yaw, x]) => laneOf(p, k, x, y0, () => {
    const A = actor(p, { dir: 1 }), Y = yawOf(yaw), o = A.openArms(3, { down: true, up: !withLap, keep: withLap, yaw: Y }), l = withLap ? A.lapHold(4, { down: false, from: "open", yaw: Y ?? 35, size: SZ }) : null;
    return { clips: withLap ? [o, l] : [o], over: (u, s) => (withLap && u >= o.dur - 0.2 ? head(k, [x + l.lap(0)[0] * k, y0 + FL - l.lap(0)[1] * k], SZ) : "") };
  })) });
  rows3("openArms", [kneelRow(0, "Mother: kneel -> openArms -> lapHold (grey head)", mum, KM, [[35, 270], [90, 810]], true), kneelRow(PH, "child: kneel -> openArms", girl, KG, [[35, 270], [90, 810]], false)]);
}

// ---- 5. headInBed arm (Mother's head on the pillow, quilt, the arm toward the window and down): chin right / chin left / turned head
{
  const mkIn = (p, k, hx, hy, dir, extra = {}) => (u) => headInBed(u, { person: p, x: hx, y: hy, k, dir, rise: 99, eyes: "open", expr: { state: "calm", look: 0.4, blink: 0 }, arm: { to: [hx - dir * 0.3 * k, hy - 2.4 * k], t0: 0.5, up: 1.2, hold: 1.0, down: 1.0, ...(extra.arm ?? {}) }, ...extra });
  const row = (y0, name, p, k, ex = {}) => ({ y0, name, fs: [mkIn(p, k, 400, y0 + FL - 200, 1, ex), mkIn(p, k, 700, y0 + FL - 200, -1, ex)] });
  const rs = [row(0, "Mother: headInBed arm up -> hold -> down (chin left / chin right)", mum, 130), row(PH, "the same, head turned 25 deg toward the door", mum, 130, { turn: 25, turnAt: 0.1, turnDur: 0.4 })];
  shot("headInBed", 4.9, (u) => { resetIds(); return rs.map((r) => panel(r.y0, r.name, r.fs.map((f) => f(u)).join(""))).join(""); });
  // L1 (11 Dec 2026): girl-linen (plait) in bed, k 60 / 110 / 200, with the arm (row 1) and without (row 2, the plain head + knuckles)
  const gl = preset("girl-linen", { owner: "gbed" }), gl2 = preset("girl-linen", { owner: "gbed2" });
  const grow = (y0, name, p, ex) => ({ y0, name, fs: [[60, 110, -1], [110, 430, 1], [200, 700, -1]].map(([k, x, d]) => mkIn(p, k, x, y0 + FL - 200, d, ex)) });
  const gs = [grow(0, "girl-linen: headInBed plait + arm (k 60 / 110 / 200)", gl, {}), grow(PH, "girl-linen: headInBed plait, no arm", gl2, { arm: undefined })];
  shot("headInBedPlait", 4.9, (u) => { resetIds(); return gs.map((r) => panel(r.y0, r.name, r.fs.map((f) => f(u)).join(""))).join(""); });
}

export const TIMELINE = []; let t0 = 0;
for (const s of SHOTS) { s.at = t0; TIMELINE.push({ id: s.id, at: +t0.toFixed(3), end: +(t0 + s.dur).toFixed(3) }); t0 += s.dur; }
export const DUR = +t0.toFixed(3);
export function draw(t) {
  const sh = SHOTS.find((s) => t < s.at + s.dur) ?? SHOTS.at(-1);
  logSurface({ id: "floor", a: [0, FL], b: [W, FL] }); logSurface({ id: "floor2", a: [0, FL + PH], b: [W, FL + PH] });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${sh.f(Math.min(t - sh.at, sh.dur))}</svg>`;
}

// the sheet (only with LEEDS_SHEET=1): cells [shot id, u, lane x, half 0 | 1], each a 360 x 640 crop around one lane; LEEDS_PICK='[["holdBoth",2,540,0]]' overrides, LEEDS_SC = px per cell width
if (process.env.LEEDS_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os"), { dirname } = await import("node:path");
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/jersey-devil/sheets/stock-leeds-moves.jpg";
  const PICK = process.env.LEEDS_PICK ? JSON.parse(process.env.LEEDS_PICK) : [["holdBoth", 2, 540, 0], ["holdBoth", 2, 900, 0]];
  const cw = +(process.env.LEEDS_SC ?? 240), CWID = +(process.env.LEEDS_CW ?? 360), CH = Math.round(cw * 640 / CWID), cols = +(process.env.LEEDS_COLS ?? 6), rows = Math.ceil(PICK.length / cols);
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  const dir = mkdtempSync(`${tmpdir()}/leeds-`), pg = await b.newPage({ viewport: { width: W, height: H } });
  let cells = "";
  for (let i = 0; i < PICK.length; i++) {
    const [id, u, lx, half] = PICK[i];
    writeFileSync(`${dir}/f.html`, `<body style="margin:0">${draw(TIMELINE.find((s) => s.id === id).at + u)}</body>`);
    await pg.goto(`file://${dir}/f.html`, { waitUntil: "load" });
    const png = (await pg.screenshot({ type: "jpeg", quality: 90, clip: { x: Math.max(0, lx - CWID / 2), y: half * PH + FL - 590, width: CWID, height: 640 } })).toString("base64");
    cells += `<img src="data:image/jpeg;base64,${png}" style="position:absolute;left:${(i % cols) * cw}px;top:${Math.floor(i / cols) * CH}px;width:${cw - 2}px;height:${CH - 2}px">`;
  }
  const pg2 = await b.newPage({ viewport: { width: cols * cw, height: rows * CH } });
  writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:#222">${cells}</body>`);
  await pg2.goto(`file://${dir}/s.html`, { waitUntil: "load" }); mkdirSync(dirname(out), { recursive: true });
  await pg2.screenshot({ path: out, type: "jpeg", quality: 90 }); await b.close(); console.log(out);
}
