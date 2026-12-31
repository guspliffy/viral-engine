// Folklore stock cast: June's DOOR + CLOSET moves (Black-Eyed K3, 21 Dec 2026): proof board for stock/doorway.mjs. Every move over its whole range at 12 fps, each move into the next (the chains share their options, so
// the last frame of one is the first frame of the next); a plain wall, floor and a green leaf stand in for the door (the real door, the coded girl and the blanket are in storyboards/series/legend/black-eyed/proof/bek-contact.mjs).
//   node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/stock/proof/doorway.mjs     (also headcheck --fps 12, armcheck / legcheck --every 0.1, facecheck.mjs --every 0.1, contactcheck)
//   DW_SHEET=1 node tools/svg2d/lib/folklore/stock/proof/doorway.mjs [dir]              -> doorway-<tag>.jpg: 8 frames of every shot (4 per row, 3600 px high: crop it); DW_SHEET=final -> doorway-k3-final.jpg, one row of 8 per shot, 1200 x 920
// Shots: push-kick (pushDoor 2.0 s -> kickSnow 3.1 s, one stance), push-over (entrance from the rest stand, pants, head over the shoulder), blanket (pushBlanket), forehead-chain (foreheadDoor -> reachChain), kneel-fall (kneelWrap -> fallBackKick),
// closet (closetPress: eyes shut, bend, ease, look).
import { logSurface } from "../../../contacts.mjs";
import { resetIds } from "../stock.mjs";
import { actor } from "../actions.mjs";
import { preset } from "../presets.mjs";
import { drawLayered } from "../layers.mjs";
import { dw } from "../doorway.mjs";

export const W = 1080, H = 1920, FPS = 12, HEAD = "";
export const FLOOR = 1700, K = 190, LEAF = 850;
const WALL = "#d9cfc0", FLOORC = "#b9a88f", DOOR = "#3a7255", INK = "#15152B";
const LIGHT = process.env.BEK_FINE === "0" ? undefined : { light: { from: [-0.86, -0.5], col: "#ffb45e", a: 0.4 } };
const june = preset("girl-june", { owner: "june", fine: LIGHT }), J = actor(june, { dir: 1 });
export const AT = { x: 520, y: FLOOR, k: K };
const hi = (h) => FLOOR - h * K;
// the leaf: at u 0 open (8.8 deg, free edge 14 cm in), u 1 shut; the two palms ride its inner face (h 3.4 / 4.2 hh); a stand-in for BD.door at.leafHands
const leafX = (u) => LEAF + 34 * (1 - u);
const slam = (t0) => (t) => { const u = Math.min(1, Math.max(0, (t - t0) * 30 / 5)); return [[leafX(u) - 2, hi(3.4)], [leafX(u) - 2, hi(4.2)]]; };
const PUSH = { reach: 0.42, rear: "far" };
const oPush = { at: AT, ...PUSH, hands: slam(2.0), pulse: { period: 0.62, amp: 1, t0: 0, t1: 1.3 }, pant: 0.7, kicks: [0.4, 1.2], slam: 2.0, kickAt: [LEAF - 20, FLOOR], bolt: [LEAF - 14, hi(5.5)] };
const oOver = { at: AT, hands: [[LEAF, hi(3.4)], [LEAF, hi(4.2)]], pulse: { period: 0.62, amp: 1 }, pant: 0.8, over: 1.7, in: 1.0, dur: 3.2 };
const oBlanket = { at: AT, fist: [LEAF + 1.9 * K, hi(3.2)], cheek: [LEAF, hi(4.3)], palm: [LEAF, hi(3.0)], in: 1.2, drop: 2.2, pant: 0.4 };
const oChain = { at: { ...AT, x: 560 }, forehead: [LEAF - 0.45 * K, hi(4.4)], palm: [LEAF, hi(4.5)], chain: [LEAF, hi(4.0)], palm2: [LEAF, hi(3.2)], in: 0.8, c0: 0.3 };
const oKneel = { at: { ...AT, x: 600 }, shoulders: [[LEAF - 160, hi(2.45)], [LEAF - 200, hi(2.35)]], grip: [LEAF - 150, hi(1.45)], limit: LEAF - 20, limitSide: 1, wrap0: 1.6, touch: 3.3, pull: 3.8, leaf: [LEAF - 4, hi(1.1)], free: 0.5, kick: 1.9, pant: 0.8 };
const oCloset = { at: { ...AT, x: 400 }, yaw: -18, dir: -1, grip: [400 + 0.55 * K, hi(1.8)],   // her LEFT hand holds in the whole film: facing screen left, the girl at her screen right (FX4)
    bend: { t: 1.4, deg: 14, f: 12 }, ease: 3.1, open: 3.4, look: 5.7 };

export const SHOTS = [
  { id: "push-kick", segs: [["pushDoor", oPush, 2.0], ["kickSnow", oPush, 3.6]] },
  { id: "push-over", segs: [["pushDoor", oOver, 3.2]] },
  { id: "blanket", segs: [["pushBlanket", oBlanket, 4.0]] },
  { id: "forehead-chain", segs: [["foreheadDoor", { ...oChain, chain: undefined }, 1.6], ["reachChain", { ...oChain, in: 0 }, 3.3]] },
  { id: "kneel-fall", segs: [["kneelWrap", oKneel, 5.0], ["fallBackKick", oKneel, 4.3]] },
  { id: "closet", segs: [["closetPress", oCloset, 8.2]] },
];
export const TIMELINE = []; let t0 = 0;
for (const s of SHOTS) { s.dur = s.segs.reduce((a, g) => a + g[2], 0); s.at = t0; s.end = +(t0 + s.dur).toFixed(4); TIMELINE.push({ id: s.id, at: +t0.toFixed(4), end: s.end }); t0 = s.end; }
export const DUR = +t0.toFixed(3);
const shotAt = (t) => SHOTS.find((s) => t < s.end) ?? SHOTS.at(-1);
const bg = (leafOn) => `<rect width="${W}" height="${H}" fill="${WALL}"/><rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="${FLOORC}"/>` + (leafOn ? `<rect x="${LEAF + 14}" y="${hi(5.4)}" width="26" height="${FLOOR - hi(5.4)}" fill="${DOOR}" stroke="${INK}" stroke-width="4"/>` : "");

export function frame(t) {
  const sh = shotAt(t); let u = Math.min(sh.dur - 1e-6, t - sh.at), a = 0, seg = sh.segs[0], g0 = 0;
  for (const g of sh.segs) { if (u < a + g[2] || g === sh.segs.at(-1)) { seg = g; g0 = a; break; } a += g[2]; }
  const [name, o] = seg, s = dw(name, J, u - g0, o);
  logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  const x = o.at.x + s.x * K, k = name === "pushDoor" || name === "kickSnow" ? 1 : 0;
  // the leaf moves with the slam (kickSnow): its right edge follows the palms
  const slamU = name === "kickSnow" ? Math.min(1, Math.max(0, (u - g0 - 2.0) * 30 / 5)) : name === "pushDoor" ? 0 : 0;
  const leafShift = name === "kickSnow" ? -34 * slamU : 0;
  return `<g id="${sh.id}">${bg(false)}<rect x="${LEAF + 14 + leafShift}" y="${hi(5.4)}" width="26" height="${FLOOR - hi(5.4)}" fill="${DOOR}" stroke="${INK}" stroke-width="4"/>` + drawLayered(june, s.pose, { x, y: FLOOR, k: K, yaw: s.yaw, on: "floor" }) + `</g>`;
}
export function draw(t) {
  resetIds();
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${frame(t)}</svg>`;
}

if (process.env.DW_SHEET) {
  const { createRequire } = await import("node:module"), { mkdirSync } = await import("node:fs");
  const dir = process.argv[2] ?? "/mnt/project-files/videos/folklore-legend/black-eyed/sheets", tag = process.env.DW_TAG ?? "v1";
  const { chromium } = createRequire("/opt/node-tools/")("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  const fin = process.env.DW_SHEET === "final", COLS = fin ? 8 : 4, CWd = fin ? 150 : 300, CHt = fin ? 153 : 300; let cells = "";
  let n = 0;
  for (const sh of SHOTS) for (let i = 0; i < 8; i++) {
    const t = sh.at + (sh.dur - 0.05) * (i / 7);
    await pg.setContent(`<body style="margin:0">${draw(t)}</body>`);
    const img = (await pg.screenshot({ type: "jpeg", quality: 85, clip: { x: 0, y: 700, width: 1080, height: 1100 } })).toString("base64");
    cells += `<img src="data:image/jpeg;base64,${img}" style="position:absolute;left:${(n % COLS) * CWd}px;top:${Math.floor(n / COLS) * CHt}px;width:${CWd}px;height:${CHt}px;object-fit:cover;outline:1px solid #888">`; n++;
  }
  const pg2 = await b.newPage({ viewport: { width: COLS * CWd, height: Math.ceil(n / COLS) * CHt } });
  await pg2.setContent(`<body style="margin:0;background:#222">${cells}</body>`);
  mkdirSync(dir, { recursive: true }); const out = `${dir}/${fin ? "doorway-k3-final" : "doorway-" + tag}.jpg`; await pg2.screenshot({ path: out, type: "jpeg", quality: 88 }); await b.close(); console.log(out);
}
