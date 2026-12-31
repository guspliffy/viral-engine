// Folklore stock proof (K3, 11 Dec 2026, El Silbon): the hammock + hammockSit / hammockLie + getting off, and earCup on child + elder. Plain dark
// wall + floor line (no set), posts at the rope anchors. One TIMELINE shot each, two panels a frame (top y 0..960, bottom 960..1920):
//   sit.child    side (yaw 90) / 3/4 (55): seat 1.9 hh, feet 0.5 off the floor, shins swing 4 deg, hammock + girl swing 3 deg (60 f)
//   sit.elder    side / 3/4: seat at her knee height 1.5, feet flat on the floor (foot lock), robe over the edge
//   lie          elder lies, head right / head left, 35 deg, blanket bump, near hand on the blanket
//   getoff       child + elder: sit, stand up (bridge 0.8 s); dent out in 8 f, empty swing 6 deg dying over 45 f
//   earCup       child (top) + elder (bottom): front / 3/4 / profile
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/hammock.mjs      (also armcheck / legcheck / facecheck.mjs --every 0.1)
//   HAMMOCK_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/hammock.mjs [out.jpg]    -> the sheet (default: the El Silbon sheets folder)
import { logSurface } from "../../../contacts.mjs";
import { resetIds } from "../stock.mjs";
import { preset } from "../presets.mjs";
import { drawLayered } from "../layers.mjs";
import { actor, play, bridge } from "../actions.mjs";
import { hammock, hammockSit, hammockLie, drawHammock, hammockSwing, lieX, lieRim } from "../hammock.mjs";
import { smooth } from "../../../kit/skeleton.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
const ease = smooth, PH = 960, FL = 820, WALL = "#2d2644", FLOORC = "#3a3050", GREY = "#cfc6d8";
const HAMGIRL = "#b0605a", HAMGRAN = "#3a4a80";
const girl = preset("girl-llano", { owner: "girl" }), gran = preset("abuela-shawl", { owner: "gran" });   // 12 Dec: the real cast (skirt on the cloth edge, hat, plait, shawl)
const gA = actor(girl, { dir: 1 }), nA = actor(gran, { dir: -1 });
const label = (t, x, y) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="30" fill="${GREY}">${t}</text>`;
const post = (x, y, fl) => `<rect x="${x - 14}" y="${y - 10}" width="28" height="${fl - y + 10}" fill="#4a3a3a" stroke="#1a1020" stroke-width="3"/>`;
// a panel: a wall, a floor line, two posts, the label; `inner` is drawn in panel coordinates with the floor at FL
// (coordinates inside a panel are absolute: the checks compare every figure of a frame in one plane, so the two panels must not share coordinates)
const panel = (y0, name, A, B, inner) => `<svg x="0" y="${y0}" width="${W}" height="${PH}" viewBox="0 ${y0} ${W} ${PH}" overflow="hidden"><rect y="${y0}" width="${W}" height="${PH}" fill="${WALL}"/><rect y="${FL + y0}" width="${W}" height="${PH - FL}" fill="${FLOORC}"/>${post(A[0], A[1], FL + y0)}${post(B[0], B[1], FL + y0)}${inner}${label(name, 540, y0 + 60)}</svg>`;

const SHOTS = [];
const shot = (id, dur, f) => SHOTS.push({ id, dur, f });

// ---- sit: one hammock, one sitter, steady swing
const sitPanel = (name, p, A, k, seat, colour, o, y0, dangle) => {
  const a = [30, y0 + FL - seat * k - 130], b = [1050, y0 + FL - seat * k - 150];
  return (u) => {
    const sw = hammockSwing(u, { amp: 3 }), h = hammock(a, b, 1, { k, floor: y0 + FL, seat, seatX: 540, sway: sw, colour, legs: dangle ? (o.yaw ?? 90 * A.dir) >= 0 ? 1 : -1 : 0 });
    const s = hammockSit(A, h, u, { ...o, dangle, swingPhase: 0 });
    return panel(y0, name, a, b, drawHammock(p, h, s));
  };
};
{
  const t1 = sitPanel("girl, side", girl, gA, 88, 1.9, HAMGIRL, {}, 0, true), t2 = sitPanel("girl, 3/4", girl, gA, 88, 1.9, HAMGIRL, { yaw: 55 }, PH, true);
  shot("sit.child", 4, (u) => { resetIds(); return t1(u) + t2(u); });
  const e1 = sitPanel("grandmother, side", gran, nA, 86, 1.5, HAMGRAN, { yaw: -90 }, 0, false), e2 = sitPanel("grandmother, 3/4", gran, nA, 86, 1.5, HAMGRAN, { yaw: -55 }, PH, false);
  shot("sit.elder", 4, (u) => { resetIds(); return e1(u) + e2(u); });
}

// ---- lie: head right / head left, 35 deg
{
  // both anchors 6.5 hh high, the low point 2.0 hh, her head 25 % of the span from the head-side anchor (cloth about 32 deg there), a deep cloth she lies IN
  const k = 70, mk = (head) => {
    return (u, y0, name) => {
      const a = [30, y0 + FL - 6.5 * k], b = [1050, y0 + FL - 6.5 * k], px = lieX(nA, a, b, k, { head });
      const sw = hammockSwing(u, { amp: 2 }), h = hammock(a, b, 1, { k, floor: y0 + FL, low: 2.0, seatX: px, sway: sw, colour: HAMGRAN, ...lieRim(px, k, head), bandH: 0.8, deep: 0.15 });
      return panel(y0, name, a, b, drawHammock(gran, h, hammockLie(nA, h, u, { head })));
    };
  };
  const l1 = mk("right"), l2 = mk("left");
  shot("lie", 4, (u) => { resetIds(); return l1(u, 0, "grandmother lies, head right") + l2(u, PH, "head left"); });
}

// ---- getting off: sit 1.2 s, stand up over 0.8 s (a bridge from the seated state to the rest stand), the dent out in 8 f once the pelvis is free,
// the empty swing 6 deg dying over 45 f; drawn in front of the cloth once she is up
{
  const TL = 1.2, UP = 0.8, T0 = TL + 0.3;   // the pelvis is off the cloth from T0
  const off = (name, p, A, k, seat, colour, o, y0, dangle) => {
    const a = [30, y0 + FL - seat * k - 130], b = [1050, y0 + FL - seat * k - 150];
    return (u) => {
      const load = u < T0 ? 1 : 1 - ease((u - T0) / (8 / 30));
      const amp = u < T0 ? 3 : 3 + 3 * ease((u - T0) / 0.25), die = u < T0 ? 1 : 1 - ease((u - T0 - 0.25) / 1.5);
      const sw = amp * die * Math.sin(Math.PI * u);
      const h = hammock(a, b, load, { k, floor: y0 + FL, seat, seatX: 540, sway: sw, colour, legs: dangle ? (A.dir > 0 ? 1 : -1) : 0 });
      const hs = hammock(a, b, 1, { k, floor: y0 + FL, seat, seatX: 540, sway: 0, colour, legs: dangle ? (A.dir > 0 ? 1 : -1) : 0 });
      const s = hammockSit(A, hs, Math.min(u, TL), { ...o, dangle });
      if (u < TL) return panel(y0, name, a, b, drawHammock(p, h, { ...s, at: { ...s.at, x: s.at.x + h.sh(540, h.S(540)) - hs.sh(540, hs.S(540)) } }));
      const st = bridge(s.state, { ...A.rest(0), x: 0 }, ease((u - TL) / UP)), at = { x: s.at.x + st.x * k, y: y0 + FL, k, yaw: st.Y, on: y0 ? "floor2" : "floor" };
      const standing = (u - TL) / UP > 0.5, fig = drawLayered(p, st.pose, at);
      return panel(y0, name, a, b, standing ? h.back + h.front + fig : drawHammock(p, h, { ...s, pose: st.pose, at: { ...at, on: undefined } }));
    };
  };
  const g1 = off("girl gets off", girl, gA, 88, 1.9, HAMGIRL, {}, 0, true), g2 = off("grandmother gets off", gran, nA, 86, 1.5, HAMGRAN, { yaw: -90 }, PH, false);
  shot("getoff", 4.5, (u) => { resetIds(); return g1(u) + g2(u); });
}

// ---- earCup: child (top), elder (bottom); front / 3/4 / profile, hold ~2 s (the clip is 4.5 s with the step into the front / profile view)
{
  const dur = 3.6, lanes = [[180, 0, "front"], [540, 35, "3/4"], [900, 90, "profile"]];
  const mk = (p, A, k, y0) => lanes.map(([x, yaw], i) => { const c = A.earCup(dur, { yaw: yaw === 35 ? undefined : yaw }); return (u) => { const s = play(u, c); return drawLayered(p, s.pose, { x, y: y0 + FL, k, yaw: s.yaw, on: y0 ? "floor2" : "floor" }); }; });
  const ca = mk(girl, actor(girl, { dir: 1 }), 88, 0), ea = mk(gran, actor(gran, { dir: 1 }), 95, PH);
  const lab = (y0) => lanes.map(([x, , t]) => label(t, x, y0 + FL + 60)).join("");
  shot("earCup", dur + 0.9 + 0.3, (u) => { resetIds(); return panel(0, "girl earCup", [-100, 0], [-100, 0], ca.map((f) => f(u)).join("") + lab(0)) + panel(PH, "grandmother earCup", [-100, 0], [-100, 0], ea.map((f) => f(u)).join("") + lab(PH)); });
}

export const TIMELINE = []; let t0 = 0;
for (const s of SHOTS) { TIMELINE.push({ id: s.id, at: +t0.toFixed(3), end: +(t0 + s.dur).toFixed(3) }); s.at = t0; t0 += s.dur; }
export const DUR = +t0.toFixed(3);
export function draw(t) {
  const sh = SHOTS.find((s) => t < s.at + s.dur) ?? SHOTS.at(-1);
  logSurface({ id: "floor", a: [0, FL], b: [W, FL] }); logSurface({ id: "floor2", a: [0, FL + PH], b: [W, FL + PH] });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${sh.f(Math.min(t - sh.at, sh.dur))}</svg>`;
}

// the sheet (only when HAMMOCK_SHEET=1: the gates import this file without it): 16 panels (shot id, u, top | bottom half), 300 x 200 each
if (process.env.HAMMOCK_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os"), { dirname } = await import("node:path");
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/silbon/sheets/stock-hammock.jpg";
  const PICK = [["sit.child", 1, 0], ["sit.child", 1, 1], ["sit.elder", 1, 0], ["sit.elder", 1, 1], ["lie", 1, 0], ["lie", 1, 1], ["getoff", 1.0, 0], ["getoff", 1.6, 0],
    ["getoff", 2.2, 0], ["getoff", 3.0, 0], ["getoff", 1.0, 1], ["getoff", 1.6, 1], ["getoff", 2.2, 1], ["getoff", 3.0, 1], ["earCup", 2.0, 0], ["earCup", 2.0, 1]];
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  const dir = mkdtempSync(`${tmpdir()}/hammock-`), CW = 300, CH = 200, cols = 4, rows = Math.ceil(PICK.length / cols), pg = await b.newPage({ viewport: { width: W, height: H } });
  let cells = "";
  for (let i = 0; i < PICK.length; i++) {
    const [id, u, half] = PICK[i];
    writeFileSync(`${dir}/f.html`, `<body style="margin:0">${draw(TIMELINE.find((s) => s.id === id).at + u)}</body>`);
    await pg.goto(`file://${dir}/f.html`, { waitUntil: "load" });
    const png = (await pg.screenshot({ type: "jpeg", quality: 90, clip: { x: 0, y: half * PH + 180, width: W, height: 720 } })).toString("base64");
    cells += `<img src="data:image/jpeg;base64,${png}" style="position:absolute;left:${(i % cols) * CW}px;top:${Math.floor(i / cols) * CH}px;width:${CW - 2}px;height:${CH - 2}px">`;
  }
  const pg2 = await b.newPage({ viewport: { width: cols * CW, height: rows * CH } });
  writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:#222">${cells}</body>`);
  await pg2.goto(`file://${dir}/s.html`, { waitUntil: "load" }); mkdirSync(dirname(out), { recursive: true });
  await pg2.screenshot({ path: out, type: "jpeg", quality: 90 }); await b.close(); console.log(out);
}
