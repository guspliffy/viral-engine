// The Lusca S0a proof board: the boat scene composer (tools/svg2d/lib/legend-lusca-scene-boat.mjs) on the specified shots, real kit, real moves, real light, 1080 x 1920.
//   node storyboards/series/legend/lusca/proof/scene-boat.mjs list                       -> the frames
//   node storyboards/series/legend/lusca/proof/scene-boat.mjs one <i> <out.png> [w]      -> one still (default 540 px wide)
//   node storyboards/series/legend/lusca/proof/scene-boat.mjs sheets [--out <dir>]       -> weights table + sceneA-1.jpg, sceneA-2.jpg, sceneA-frame0.jpg
// As a board (limbgate / headcheck / render --layout): TIMELINE = one 1 s slot per frame; draw(time) = frame floor(time).
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { kitAt } from "../board.mjs";
import * as LU from "../../../../../tools/svg2d/lib/legend-lusca-look.mjs";
import * as SEA from "../../../../../tools/svg2d/lib/legend-lusca-sea.mjs";
import * as K from "../../../../../tools/svg2d/lib/folklore/cast/lusca.mjs";
import { scene, persons } from "../../../../../tools/svg2d/lib/legend-lusca-scene-boat.mjs";
import { resetIds as stockReset } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor, play } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { live } from "../../../../../tools/svg2d/lib/folklore/stock/life.mjs";
import { reachTo } from "../../../../../tools/svg2d/lib/folklore/stock/hold.mjs";
import { leanOver, rowSeat, stiffSit } from "../../../../../tools/svg2d/lib/folklore/stock/boat-moves.mjs";
const { E, M, clamp, lerp } = LU, sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const W = 1080, H = 1920, FPS = 30, HEAD = "", SUBS = { on: false };
const P = persons(), Ab = actor(P.boy, { dir: 1 }), Ap = actor(P.papa, { dir: 1 }), Apl = actor(P.papa, { dir: -1 }), Abl = actor(P.boy, { dir: -1 });
let CUR = null;   // the ctx of the frame being drawn (a slice computes k and edges from numbers instead; a proof reads them from ctx)
const toHH = (at, p) => [(p[0] - at.x) / at.k, (at.y - p[1]) / at.k];
// both hands of a seated figure to px points (functions of u allowed), pose "open" or "hold"
function hands(A, st, pts, u, pose = "open") {
  const at = st.at;
  for (const [S, p] of Object.entries(pts)) { if (!p) continue; st = reachTo(A, st, S, (tt) => toHH(at, typeof p === "function" ? p(tt) : p), { t: u, t0: -100, t1: 1e9, ramp: 0.3, step: false, lean: 0, pose, reach: 0.97 }); }
  return { ...st, at };
}
const withAt = (st, at) => ({ ...st, at: st.at ?? at });

// ------------------------------------------------------------------------------------------------------------------ the people, built once
const boyL = (f, seed = 7, amount = 0.4) => live(P.boy, (u) => f(u), { seed, amount });
const papaL = (f, seed = 3, amount = 0.4) => live(P.papa, (u) => f(u), { seed, amount });
const cc = () => CUR;
// shots 1 / 3: the boy leans on the south gunwale at X 95; Papa sits low at X 45 with his back to us, hauling the net
const boyLean = boyL((u) => { const c = cc(), x = c.x, k = c.bp([95, 0, 10]).k, e = c.gun(95); return { ...leanOver(Ab, u, { k, yaw: 35, edge: [e.x, e.y], hand: (tt) => c.base === "LINE" ? [577, 1411 - 24 * sm(tt / 0.6)] : [548 + 10 * Math.sin(2.1 * (c.t - 0)), c.wl(548) + 22], expr: c.x.shot === 1 ? "wonder" : "wonder", look: (tt) => -0.55, blinks: [1.15] }), seat: "bow" }; });
const papaNet = papaL((u) => {
  const c = cc(), k = c.bp([45, 0, -4]).k, seat = [245, c.bp([45, 0, -4]).y], pull = 15 * (1 - Math.cos(2 * Math.PI * c.t / 1.2));
  const st = stiffSit(Apl, u, { k, yaw: 160, seat: [c.bp([45, 0, -4]).x, seat[1]], shake: 0, expr: "calm", look: -0.3 });
  st.pose.pitch = 20;
  return { ...hands(Apl, st, { L: [110 + pull, 690], R: [170 + pull, 730] }, u), seat: "bow" };
}, 3, 0.3);

// ------------------------------------------------------------------------------------------------------------------ the frames
export const FRAMES = [
  { id: "1-0.0", t: 0.0, build: (x, t, st) => shot1(x, t, st) },
  { id: "1-1.6", t: 1.6, build: (x, t, st) => shot1(x, t, st) },
];
function shot1(x, t, st) {
  const u = t - x.t0, hand = (tt) => [548 + 10 * Math.sin(2.1 * (x.t0 + tt)), 1000];
  return scene(x, t, {
    stats: st, net: { at: [21, 0], up: 16 }, bucket: { at: [137, -24], up: 22, fish: 3 }, boy: (c) => { CUR = c; return boyLean(u); }, papa: (c) => { CUR = c; return papaNet(u); },
    lusca: () => ({ below: K.crowd(13, 41, null, u, { tip: (tt) => { const h = hand(tt); return [h[0] + 4, h[1] + 10]; }, heroK: 172, gap: (tt) => lerp(96, 60, sm(tt / 1.6)), rise: 1 }).svg }),
  });
}

// ------------------------------------------------------------------------------------------------------------------ board + stills
export const TIMELINE = FRAMES.map((f, i) => ({ id: "P" + String(i).padStart(2, "0"), at: i, end: i + 1 }));
export const DUR = FRAMES.length;
export const STATS = {};
export function draw(time) {
  const f = FRAMES[Math.min(FRAMES.length - 1, Math.floor(time))], t = f.t;
  LU.resetIds(); stockReset(); const x = kitAt(t); x.mood();
  const body = f.build(x, t, STATS);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LU.defs()}${body}</svg>`;
}
export const probe = (time) => ({ shot: "S0a", faces: [], props: [], caption: null, captionLine: null, talks: {} });

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), arg = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d), req = createRequire(import.meta.url);
  const { chromium } = req("playwright");
  const png = async (svg, w) => { const h = Math.round(w * 16 / 9), br = await chromium.launch(), pg = await br.newPage({ viewport: { width: w, height: h } }); await pg.setContent(`<body style="margin:0">${svg.replace(`width="${W}" height="${H}"`, `width="${w}" height="${h}"`)}</body>`); const b = await pg.screenshot({ type: "png" }); await br.close(); return b; };
  if (a[0] === "list") FRAMES.forEach((f, i) => console.log(i, f.id, "t", f.t));
  else if (a[0] === "one") { const i = +a[1], svg = draw(i + 0.5); writeFileSync(a[2], await png(svg, +(a[3] ?? 540))); console.log("frame", FRAMES[i].id, Math.round(svg.length / 1024), "KB ->", a[2], JSON.stringify(Object.fromEntries(Object.entries(STATS).map(([k, v]) => [k, Math.round(v / 1024)])))); }
}
