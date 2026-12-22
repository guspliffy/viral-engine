// Black-Eyed contact proof (FX4, 22 Dec 2026): JUNE (stock/doorway.mjs, the real coded June) with the REAL coded girl (cast/black-eyed.mjs) hand in hand, closed fingers, measured:
//   DOORSTEP (19, 20)  kneelWrap + BE.sitStep: the girl's small hand comes out, closes on June's LEFT hand (o.hold "far"), is held, June pulls once; then fallBackKick + BE.letGo: the fingers open.
//   CLOSET (29-36)     closetPress + BE.closetStand (she is the dark shape, only the hand is a hand: dimHand) and BE.lookUp36 at the end: June's free hand holds the girl's hand.
//   node storyboards/series/legend/black-eyed/proof/bek-contact.mjs           -> prints the gap table: June's hand grip point to the girl's hand grip point, every 1/30 s of the held part (limit 6 px)
//   CT_SHEET=1 node .../bek-contact.mjs [dir]                                 -> bek-contact-doorstep.jpg, bek-contact-closet.jpg (6 frames each, in /tmp/bek-fx-4 by default) + the table
//   node tools/svg2d/limbgate.mjs storyboards/series/legend/black-eyed/proof/bek-contact.mjs     (the board below: 2 shots, 30 fps)
// The girl's hand is placed by BE (grip = the screen point her hollow lands on) and June's by dw (grip = where her hand goes); both get the SAME point G, so the gap is the sum of the two solvers' errors.
import { createRequire } from "node:module";
import * as LB from "../../../../../tools/svg2d/lib/legend-bek-look.mjs";
import * as BE from "../../../../../tools/svg2d/lib/folklore/cast/black-eyed.mjs";
import { resetIds } from "../../../../../tools/svg2d/lib/folklore/stock/stock.mjs";
import { actor } from "../../../../../tools/svg2d/lib/folklore/stock/actions.mjs";
import { preset } from "../../../../../tools/svg2d/lib/folklore/stock/presets.mjs";
import { drawLayered } from "../../../../../tools/svg2d/lib/folklore/stock/layers.mjs";
import { dw } from "../../../../../tools/svg2d/lib/folklore/stock/doorway.mjs";
import { logSurface } from "../../../../../tools/svg2d/lib/contacts.mjs";

export const W = 1080, H = 1920, FPS = 30, HEAD = "";
const FLOOR = 1700, KJ = 190, KG = KJ * 23.5 / 28, LIMIT_PX = 6;   // June 28 cm per head height, the girl 23.5 (BW.HH)
const june = preset("girl-june", { owner: "june", fine: { light: { from: [-0.86, -0.5], col: "#ffb45e", a: 0.4 } } }), J = actor(june, { dir: 1 });
const hi = (h) => FLOOR - h * KJ, F = 1 / 30;

// ------------------------------------------------------------------ doorstep: kneelWrap (5.0 s) -> fallBackKick (4.3 s), the girl sitStep -> letGo
const G1 = [670, hi(1.45)], T1 = 5.0, FREE = T1 + 0.5;
const oKneel = { at: { x: 560, y: FLOOR, k: KJ }, shoulders: [[650, hi(2.45)], [610, hi(2.35)]], grip: G1, wrap0: 1.6, touch: 3.3, pull: 3.8, free: 0.5, kick: 1.9, pant: 0.8, hold: "far" };
const gAt1 = { x: 890, y: FLOOR, k: KG };
const doorstep = (t) => {
  const kick = t >= T1, s = dw(kick ? "fallBackKick" : "kneelWrap", J, kick ? t - T1 : t, oKneel);
  const g = t >= FREE ? BE.letGo(t, { t0: FREE, grip: G1 }) : BE.sitStep(t, { t0: 3.3 - 22 / 30, grip: G1 });
  const D = BE.drawBek(BE.GIRL, g.st, { ...gAt1, yaw: g.yaw });
  const jx = oKneel.at.x + s.x * KJ, jun = drawLayered(june, s.pose, { x: jx, y: FLOOR, k: KJ, yaw: s.yaw, on: "floor" });
  const step = `<rect x="${gAt1.x - 0.7 * KG}" y="${FLOOR - 0.95 * KG}" width="${1.4 * KG}" height="${0.95 * KG}" fill="#8a7a66" stroke="#15152B" stroke-width="3"/>`;
  return { svg: step + D.back + D.body + jun + D.front, jun: s.pts.holdHand, girl: D.pts.hand[g.hand ?? "R"], closedJ: s.pose.hands[s.pts.holdSide]?.pose, closedG: g.closed };
};

// ------------------------------------------------------------------ closet: closetPress (8.2 s), the girl closetStand -> lookUp36 at 5.7
const G2 = [504, hi(1.8)], LOOK = 5.7;
const oCloset = { at: { x: 400, y: FLOOR, k: KJ }, yaw: -18, dir: -1, grip: G2, bend: { t: 1.4, deg: 14, f: 12 }, ease: 3.1, open: 3.4, look: LOOK };
const gAt2 = { x: 610, y: FLOOR, k: KG };
const closet = (t) => {
  const s = dw("closetPress", J, t, oCloset);
  const g = t >= LOOK ? BE.lookUp36(t, { t0: LOOK, grip: G2, dimHand: 0.1 }) : BE.closetStand(t, { t0: 0.2, dimFrom: 1, dimTo: 0.75, f: 24, grip: G2, dimHand: 0.1 });
  const D = BE.drawBek(BE.GIRL, g.st, { ...gAt2, yaw: g.yaw });
  const jx = oCloset.at.x + s.x * KJ, jun = drawLayered(june, s.pose, { x: jx, y: FLOOR, k: KJ, yaw: s.yaw, on: "floor" });
  return { svg: D.back + D.body + jun + D.front, jun: s.pts.handL, girl: D.pts.hand[g.hand ?? "R"] ?? D.pts.hand.L, closedJ: s.pose.hands.L?.pose, closedG: 1 };
};

export const SHOTS = [
  { id: "doorstep", dur: 9.3, mood: "snow", f: doorstep, held: [3.45, FREE], strip: [2.6, 3.3, 3.55, 3.8, 4.4, 4.95], strip2: [5.4, 5.6, 5.75, 5.9, 6.05, 6.5], crop: { x: 280, y: 700, width: 800, height: 1060 } },
  { id: "closet", dur: 8.2, mood: "dark", f: closet, held: [0.8, 5.6], strip: [0.5, 1.6, 3.0, 4.4, 5.9, 7.6], crop: { x: 120, y: 700, width: 800, height: 1060 } },
];
let at0 = 0; export const TIMELINE = SHOTS.map((s) => { const q = { ...s, at: +at0.toFixed(4), end: +(at0 + s.dur).toFixed(4) }; at0 = q.end; return q; });
export const DUR = +at0.toFixed(4);
const bg = () => `<rect width="1080" height="1920" fill="${LB.M.sky1}"/><path d="M0,1660Q540,1630 1080,1662V1920H0z" fill="${LB.M.snow}"/><path d="M0,1760Q500,1720 1080,1770V1920H0z" fill="${LB.M.snowS}" opacity=".5"/>`;
export function draw(t) {
  const s = TIMELINE.find((q) => t < q.end) ?? TIMELINE.at(-1);
  resetIds(); LB.resetIds(); LB.mood(s.mood); logSurface({ id: "floor", a: [0, FLOOR], b: [W, FLOOR] });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${bg()}${s.f(Math.min(s.dur - 1e-6, Math.max(0, t - s.at))).svg}</svg>`;
}

// ------------------------------------------------------------------ the gap table and the strips (only when run directly)
if (process.argv[1]?.endsWith("bek-contact.mjs")) {
  let bad = 0;
  for (const s of SHOTS) {
    let worst = 0, n = 0, wt = 0, closed = new Set(), w2 = "";
    for (let t = s.held[0]; t <= s.held[1]; t += F) {
      resetIds(); LB.resetIds(); LB.mood(s.mood);
      const r = s.f(t), d = Math.hypot(r.jun[0] - r.girl[0], r.jun[1] - r.girl[1]); n++; closed.add(`${r.closedJ}`); if (process.env.CT_DEBUG && r.closedJ !== "hold") console.log("  not closed at", t.toFixed(2), r.closedJ);
      if (d > worst) { worst = d; wt = t; w2 = `June ${r.jun.map((v) => v.toFixed(0))} girl ${r.girl.map((v) => v.toFixed(0))}`; }
    }
    if (worst > LIMIT_PX) bad++;
    console.log(`${s.id}: ${n} frames t ${s.held[0]}-${s.held[1]} s: worst gap ${worst.toFixed(1)} px at ${wt.toFixed(2)} s (${w2}); June's hand pose: ${[...closed].join("/")}  ${worst > LIMIT_PX ? "FAIL (limit " + LIMIT_PX + ")" : "ok"}`);
  }
  console.log(bad ? `bek-contact: ${bad} FAIL` : "bek-contact: PASS (every held frame under 6 px)");
  if (process.env.CT_SHEET) {
    const { mkdirSync } = await import("node:fs"), dir = process.argv[2] ?? "/tmp/bek-fx-4"; mkdirSync(dir, { recursive: true });
    const { chromium } = createRequire("/opt/node-tools/")("playwright"), b = await chromium.launch(), pg = await b.newPage({ viewport: { width: W, height: H } });
    for (const s of TIMELINE) for (const [nm, list] of [["", s.strip], ["-2", s.strip2]]) {
      if (!list) continue;
      let cells = "", n = 0;
      for (const u of list) {
        const t = s.at + u, r = s.f(u); await pg.setContent(`<body style="margin:0">${draw(t)}</body>`);
        const img = (await pg.screenshot({ type: "jpeg", quality: 85, clip: s.crop })).toString("base64"), d = Math.hypot(r.jun[0] - r.girl[0], r.jun[1] - r.girl[1]);
        cells += `<img src="data:image/jpeg;base64,${img}" style="position:absolute;left:${(n % 3) * 400}px;top:${Math.floor(n / 3) * 530}px;width:400px;height:530px"><div style="position:absolute;left:${(n % 3) * 400 + 6}px;top:${Math.floor(n / 3) * 530 + 4}px;font:15px sans-serif;color:#fff;background:#0008;padding:1px 4px">${s.id} ${u.toFixed(2)} s  gap ${d.toFixed(1)} px</div>`; n++;
      }
      const p2 = await b.newPage({ viewport: { width: 1200, height: 1060 } }); await p2.setContent(`<body style="margin:0;background:#222">${cells}</body>`);
      const out = `${dir}/bek-contact-${s.id}${nm}.jpg`; await p2.screenshot({ path: out, type: "jpeg", quality: 88 }); await p2.close(); console.log(out);
    }
    await b.close();
  }
}
