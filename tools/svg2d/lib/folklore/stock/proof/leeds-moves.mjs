// Folklore stock proof (K3, 11 Dec 2026, Jersey Devil): the seven Leeds moves on the right person, front / 3/4 / profile (sit and kneel: 3/4 + profile, the stock
// rule), in, held, out, and into the action that follows in the story. 12 fps timing is the engine's (30 fps board, moves are in seconds). Plain wall + floor.
//   holdBoth     child kneels, the bundle in both hands (hands 0.9 hh apart), then fallBack (profile): kneel + holdBoth -> fallBack
//   rockBundle   woman sits (bed edge), cradles the empty blanket, sways 4 deg, then handToMouth: sit + rockBundle -> handToMouth
//   headInBed    woman's head on the pillow, the `arm` option: the hand rises toward the window and goes back down (arm up -> down)
//   openArms     woman kneels, both arms open, then lapHold on a plain grey head target: kneel -> openArms -> lapHold
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/leeds-moves.mjs     (also armcheck / legcheck --every 0.1, handcheck, contactcheck, facecheck.mjs)
//   LEEDS_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/leeds-moves.mjs [out.jpg]       -> the sheet (default: the Jersey Devil sheets folder)
import { logSurface } from "../../../contacts.mjs";
import { resetIds, makeStock } from "../stock.mjs";
import { drawLayered } from "../layers.mjs";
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

// ---- 1. holdBoth + fallBack (child): kneel, the bundle in both hands, fall back on the elbows
{
  const bundle = (k, f) => ({ id: "bundle", grip: [0, 0], grip2: [f * 0.9 * k, 0], k: 1, turn: false,
    draw: (x, y) => `<ellipse cx="${(x + f * 0.45 * k).toFixed(1)}" cy="${(y - 0.22 * k).toFixed(1)}" rx="${(0.62 * k).toFixed(1)}" ry="${(0.36 * k).toFixed(1)}" fill="#e8dfc8" stroke="#6a5a46" stroke-width="3"/>` });
  const lane = (yaw, x, y0, dir) => {
    const A = actor(girl, { dir }), Yt = yaw * dir || undefined, f = Math.sign(Math.sin(((yaw * dir) || 35 * dir) * Math.PI / 180)) || 1;
    const clip = A.kneel(4.4);
    return (u) => {
      const s = play(u, clip), at = { x: x + s.x * KG, y: y0 + FL, k: KG, yaw: s.yaw, on: floorOf(y0) };
      const hb = holdBoth(A, { pose: s.pose, Y: s.yaw, x: s.x }, at, bundle(KG, f), { target: () => [f * 0.6, 2.3] });
      return drawLayered(girl, hb.pose, at) + hb.svg;
    };
  };
  const ls = [lane(35, LX[1], 0, 1), lane(90, LX[2], 0, 1)];
  shot("holdBoth", 4.4, (u) => { resetIds(); return panel(0, "child: kneel + holdBoth bundle", ls.map((l) => l(u)).join("")); });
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
  const cw = +(process.env.LEEDS_SC ?? 240), CH = Math.round(cw * 640 / 360), cols = +(process.env.LEEDS_COLS ?? 6), rows = Math.ceil(PICK.length / cols);
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  const dir = mkdtempSync(`${tmpdir()}/leeds-`), pg = await b.newPage({ viewport: { width: W, height: H } });
  let cells = "";
  for (let i = 0; i < PICK.length; i++) {
    const [id, u, lx, half] = PICK[i];
    writeFileSync(`${dir}/f.html`, `<body style="margin:0">${draw(TIMELINE.find((s) => s.id === id).at + u)}</body>`);
    await pg.goto(`file://${dir}/f.html`, { waitUntil: "load" });
    const png = (await pg.screenshot({ type: "jpeg", quality: 90, clip: { x: Math.max(0, lx - 180), y: half * PH + FL - 590, width: 360, height: 640 } })).toString("base64");
    cells += `<img src="data:image/jpeg;base64,${png}" style="position:absolute;left:${(i % cols) * cw}px;top:${Math.floor(i / cols) * CH}px;width:${cw - 2}px;height:${CH - 2}px">`;
  }
  const pg2 = await b.newPage({ viewport: { width: cols * cw, height: rows * CH } });
  writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:#222">${cells}</body>`);
  await pg2.goto(`file://${dir}/s.html`, { waitUntil: "load" }); mkdirSync(dirname(out), { recursive: true });
  await pg2.screenshot({ path: out, type: "jpeg", quality: 90 }); await b.close(); console.log(out);
}
