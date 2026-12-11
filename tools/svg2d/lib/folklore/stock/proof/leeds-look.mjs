// Folklore stock cast: the LEEDS LOOK proof (Jersey Devil K2, 11 Dec 2026): presets girl-linen (child round/plait/freckles/nightshirt, linen nightgown to 0.25 above the floor, layers
// freckles6 + nightshirtClosed + toes) and mother-mobcap (woman oval/mobCap/worn/blouse, palette madder, layers shawlCross + toes). Each shot draws BOTH people side by side (girl left,
// Mother right, facing each other): views front / 3/4 both sides / profile / back, then stand, kneel, sit, walk, turn, lookUp, reachTo, then four close-ups at k 330:
// girl smile / wide / shout, tremble / tearful / smile 3/4, Mother shut / worn calm / tearful, talk / calm 3/4 / talk 3/4. One TIMELINE shot each. Plain wall + floor.
//   node tools/svg2d/slicecheck.mjs tools/svg2d/lib/folklore/stock/proof/leeds-look.mjs      (also armcheck / legcheck --every 0.1, stock/proof/facecheck.mjs --every 0.1)
//   LEEDS_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/leeds-look.mjs [out.jpg]      -> the sheet (default: the Jersey Devil sheets folder)
import { logSurface } from "../../../contacts.mjs";
import { resetIds } from "../stock.mjs";
import { actor, play } from "../actions.mjs";
import { reachTo } from "../hold.mjs";
import { preset } from "../presets.mjs";
import { drawLayered } from "../layers.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const FLOOR = 1580;
const WALL = "#d9cfc0", FLOORC = "#b9a88f", GREY = "#6e655c";
const girl = preset("girl-linen", { owner: "girl" }), mum = preset("mother-mobcap", { owner: "mum" });
const KG = 92, KM = 88;   // head height px (the stock board's k: child 92, woman 88)
const gA = actor(girl, { dir: 1 }), mA = actor(mum, { dir: -1 });
const GX = 250, MX = 830;
const shadow = (x, k, w = 0.9) => `<ellipse cx="${x.toFixed(1)}" cy="${FLOOR}" rx="${(w * k).toFixed(1)}" ry="${(0.1 * k).toFixed(1)}" fill="#000" opacity="0.18"/>`;
const label = (t, x, y, sz = 26) => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${t}</text>`;
const fig = (p, pose, x, k, yaw, y = FLOOR) => shadow(x, k) + drawLayered(p, pose, { x, y, k, yaw, on: "floor" });

const SHOTS = [];
// views: both people at the same yaw (the girl mirrored so they face each other at 3/4)
const VIEWS = [["front", 0, 0], ["34a", 35, -35], ["34b", -35, 35], ["profile", 90, -90], ["back", 180, 180]];
for (const [nm, yg, ym] of VIEWS) SHOTS.push({ id: `view.${nm}`, dur: 0.8, f: () => fig(girl, gA.rest(0).pose, GX + 60, KG, yg) + fig(mum, mA.rest(0).pose, MX - 60, KM, ym) });
// one action each; both clips run side by side (the shorter holds its last frame)
const pair = (id, gc, mc) => SHOTS.push({ id, dur: Math.max(gc.dur, mc.dur) + 0.15, f: (u) => {
  const a = play(Math.min(u, gc.dur - 1e-6), gc), b = play(Math.min(u, mc.dur - 1e-6), mc);
  return fig(girl, a.pose, GX + a.x * KG, KG, a.yaw) + fig(mum, b.pose, MX + b.x * KM, KM, b.yaw); } });
pair("stand", gA.stand(2.4), mA.stand(2.4));
pair("kneel", gA.kneel(), mA.kneel());
pair("sit", gA.sit(), mA.sit());
pair("walk", gA.walk(), mA.walk());
pair("turn", gA.turn(), mA.turn());
pair("lookUp", gA.lookUp(), mA.lookUp());
// reachTo: the near hand to a point up and ahead (world hh from the rest spot / floor), t0 0.2 .. 3.4
const RT = { dur: 3.6, t0: 0.2, t1: 3.4, ramp: 0.6, handRamp: 1.0 };
SHOTS.push({ id: "reachTo", dur: RT.dur, f: (t) => {
  const sg = reachTo(gA, gA.rest(t), "R", () => [1.9, 4.1], { t, t0: RT.t0, t1: RT.t1, ramp: RT.ramp, handRamp: RT.handRamp });
  const sm = reachTo(mA, mA.rest(t), "R", () => [-2.2, 6.0], { t, t0: RT.t0, t1: RT.t1, ramp: RT.ramp, handRamp: RT.handRamp });
  return fig(girl, sg.pose, GX + sg.x * KG, KG, sg.Y) + fig(mum, sm.pose, MX + sm.x * KM, KM, sm.Y); } });
// close-ups at k 330: n heads across, each { p, A, expr, yaw, x }
const KC = 330;
// the stand pose is a 3/4 stance: its head sits off the pelvis by up to 0.33 hh; a dry draw (its log entries cut off) finds the head so the close-ups can centre it
const headX = (p, pose, at) => { const had = Array.isArray(globalThis.__HEADLOG), keep = had ? globalThis.__HEADLOG.length : 0; if (!had) globalThis.__HEADLOG = []; drawLayered(p, pose, at); const h = globalThis.__HEADLOG[globalThis.__HEADLOG.length - 1]?.head?.[0] ?? at.x; if (had) globalThis.__HEADLOG.length = keep; else delete globalThis.__HEADLOG; return h; };
const close = (id, list) => SHOTS.push({ id, dur: 2.4, f: (u) => { let svg = "";
  list.forEach(([p, A, ex, yaw], i) => { const s = play(u, A.stand(2.4)), x = (1080 / list.length) * (i + 0.5), headH = p.kind === "child" ? 4.5 : 5.9, y = 600 + headH * KC;
    const expr = typeof ex === "function" ? ex(u) : ex;
    const pose = { ...s.pose, expr }, hx = headX(p, pose, { x, y, k: KC, yaw });
    svg += drawLayered(p, pose, { x: x + (x - hx), y, k: KC, yaw }); });
  return svg; } });
close("close.girl-a", [[girl, gA, "smile", 0], [girl, gA, "wide", 0], [girl, gA, "shout", 0]]);
close("close.girl-b", [[girl, gA, (u) => ({ state: "tremble", t: u, tear: Math.max(0, u - 0.6) }), 0], [girl, gA, "tearful", 0], [girl, gA, "smile", 35]]);
close("close.mum-a", [[mum, mA, "shut", 0], [mum, mA, "calm", 0], [mum, mA, "tearful", 0]]);
close("close.mum-b", [[mum, mA, { state: "talk", talk: 0.5 }, 0], [mum, mA, "calm", 35], [mum, mA, { state: "talk", talk: 0.7 }, 35]]);

export const TIMELINE = []; let t0 = 0;
for (const s of SHOTS) { s.at = t0; s.end = t0 + s.dur; TIMELINE.push({ id: s.id, at: +t0.toFixed(3), end: +s.end.toFixed(3) }); t0 += s.dur; }
export const DUR = +t0.toFixed(3);
export const shotAt = (t) => SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1);

export function draw(t) {
  resetIds();
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  const sh = shotAt(t), u = Math.min(sh.dur - 1e-6, t - sh.at);
  const bg = `<rect width="${W}" height="${H}" fill="${WALL}"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${FLOORC}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bg}${sh.f(u)}${label(sh.id, 540, 90, 34)}</svg>`;
}

// the sheet (only when LEEDS_SHEET=1: the gates import this file without it): 1200 x 1200. 12 cells of 300 x 210 (views, actions), then 4 close-up cells of 600 x 285.
if (process.env.LEEDS_SHEET) {
  const { createRequire } = await import("node:module"), { writeFileSync, mkdtempSync, mkdirSync } = await import("node:fs"), { tmpdir } = await import("node:os"), { dirname } = await import("node:path");
  const out = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/jersey-devil/sheets/stock-leeds-look.jpg";
  const CW = 300, CH = 210, cells = [];
  const pc = (id, u, i) => ({ id, u, crop: [0, FLOOR - 720, 1080, 760], to: [(i % 4) * CW, Math.floor(i / 4) * CH, CW, CH] });
  [["view.front", 0.4], ["view.34a", 0.4], ["view.34b", 0.4], ["view.profile", 0.4], ["view.back", 0.4], ["stand", 0.8], ["kneel", 1.8], ["sit", 2.2], ["walk", 0.9], ["turn", 1.0], ["lookUp", 1.5], ["reachTo", 2.2]]
    .forEach(([id, u], i) => cells.push(pc(id, u, i)));
  const cc = (id, u, i) => ({ id, u, crop: [0, 330, 1080, 513], to: [(i % 2) * 600, 630 + Math.floor(i / 2) * 285, 600, 285] });
  [["close.girl-a", 1.0], ["close.girl-b", 1.6], ["close.mum-a", 1.0], ["close.mum-b", 1.0]].forEach(([id, u], i) => cells.push(cc(id, u, i)));
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
  const dir = mkdtempSync(`${tmpdir()}/leeds-`); let html = "";
  for (const c of cells) {
    const sh = SHOTS.find((q) => q.id === c.id), t = sh.at + Math.min(c.u, sh.dur - 0.05);
    writeFileSync(`${dir}/f.html`, `<body style="margin:0">${draw(t)}</body>`); await pg.goto(`file://${dir}/f.html`, { waitUntil: "load" });
    const img = (await pg.screenshot({ type: "jpeg", quality: 90 })).toString("base64"), sc = c.to[2] / c.crop[2];
    html += `<div style="position:absolute;left:${c.to[0]}px;top:${c.to[1]}px;width:${c.to[2]}px;height:${c.to[3]}px;overflow:hidden;outline:1px solid #888"><img src="data:image/jpeg;base64,${img}" style="position:absolute;width:${W * sc}px;left:${-c.crop[0] * sc}px;top:${-c.crop[1] * sc}px"></div>`;
  }
  const pg2 = await b.newPage({ viewport: { width: 1200, height: 1200 } });
  writeFileSync(`${dir}/s.html`, `<body style="margin:0;background:${WALL}">${html}</body>`);
  await pg2.goto(`file://${dir}/s.html`, { waitUntil: "load" }); mkdirSync(dirname(out), { recursive: true });
  await pg2.screenshot({ path: out, type: "jpeg", quality: 90 }); console.log(out); await b.close();
}
