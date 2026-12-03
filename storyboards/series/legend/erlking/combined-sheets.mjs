// Erlking legend: COMBINED DESIGN SHEETS (v3 = every king is the traced PUPPET (EKP.king), frame 0 restaged to Sol's frame 0 (FABLE-SOL-FIT 25-28), cell 6 front view, cell 2 head 22 %, cell 8 giftHand k 32.2; T-C1; v2 = T-C2: frame 0 built to FABLE-CHECK-1 FRAME 0, riders at their real size, ford backs 30 %, WF violet, gift cell = EP.giftHand): the cast composited into the sets, 8 cells at 1080x1920, one design check against the La Lechuza / Night Marchers refs.
//   node storyboards/series/legend/erlking/combined-sheets.mjs [outDir/] [version]        (default /home/user/erlking-look/combined/, v3)
// writes cell-1..8.png, combined-sheet-v2.jpg (grid, labels under), combined-phone-v2.jpg (360x640, no labels), frame0-strip-v2.jpg (cell 1 at t 0 / 0.5 / 1.0 / 1.8 s), refs-side-by-side-v2.jpg (cells 1 4 6 8 + 2 frames of each ref sheet). ONLY=1,4 renders just those cells (no sheets).
// Cells (mood = LK.STATE of the light key unless a threat is given): 1 frame 0 (forest side LF) | 2 shot 5 (rig P-FOREST, king head 960 px over the riders) | 3 riding close (rig P-FOREST) |
// 4 willows bank (WF, three daughters) | 5 ford over backs (FD, slide) | 6 ford bank top (FD 0.75, the king as the mist column, still disc + flowers) | 7 farm shoulder (FL, mother with lamp, riders in the foreground) |
// 8 I10 the gift (farm gate FC 0.95, the open hand with the flower). Layer order: set back, horse under/tail/back/mid, father, Lukas, horse front, king / daughters, set front, grade, vignette.
// Deterministic: hash seeds + fixed t only. One browser, no video render. Prints mean luminance + near-black % (PIL 'L', histogram[:40]) per cell on the 1080x1920 render.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as E from "../../../../tools/svg2d/lib/legend-erlking-sets.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-erlking-look.mjs";
import * as EH from "../../../../tools/svg2d/lib/legend-erlking-horse.mjs";
import * as EP from "../../../../tools/svg2d/lib/legend-erlking-people.mjs";
import * as EK from "../../../../tools/svg2d/lib/legend-erlking-king.mjs";
import * as ED from "../../../../tools/svg2d/lib/legend-erlking-daughters.mjs";
import * as EKP from "../../../../tools/svg2d/lib/legend-erlking-puppet.mjs";
const require = createRequire(new URL("../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const OUT = process.argv[2] || "/home/user/erlking-look/combined/", V = process.argv[3] || "v3", WORK = `${OUT}work-${V}/`;
mkdirSync(WORK, { recursive: true });

const resetAll = () => { E.resetIds(); EH.resetIds(); EP.resetIds(); EK.resetIds(); ED.resetIds(); EKP.resetIds(); };
// o.lift = a violet "moon haze" over the picture (screen blend, lifts the near-black of a dark horse / sky; board-level, 0 = none), o.vig = the vignette (default 0.19)
const page = (body, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#000"/>${body}${o.lift ? `<rect width="1080" height="1920" fill="#3a3086" opacity="${o.lift}" style="mix-blend-mode:screen"/>` : ""}${E.grade()}${E.vignette(o.vig)}${E.defs()}</svg>`;

// both riders on a seat point: father first, Lukas right after (EP.rideAt carry A). at = { x, y, k (px per head height of the father = 27 u * kU), yaw, rot }
function riders(at, o = {}) {
  const light = o.light ?? "lantern", atF = { owner: "father", ...at };
  const fa = EP.father({ hat: true, light, wind: 1, t: 0.2 }), lu = EP.lukas({ light, wrap: "A", swing: -14, t: 1 });
  const fp = EP.ride("father", { carry: "A", lean: o.lean ?? 18, bounce: 0, expr: { open: 1, brow: -0.15 }, ...(o.father ?? {}) });
  const lp = EP.ride("lukas", { carry: "A", head: { yaw: 10 }, expr: { open: 1.2, brow: 0.6, look: -0.8 }, hands: { R: { fx: { fist: 1 }, pose: "grip" } }, ...(o.lukas ?? {}) });
  const A = EP.anchors(fa, fp, atF), atL = EP.rideAt(atF, "A");
  return { svg: EP.drawFigure(fa, fp, atF) + EP.drawFigure(lu, lp, atL), A, AL: EP.anchors(lu, lp, atL), atF };
}
// the same on a horse (horse seat); returns the layered composite up to the horse's front layer
function ridden(st, t, kU, o = {}) {
  LK.mood(o.threat ?? LK.threat());
  const h = EH.horse(st, t), s = h.seat, r = riders({ x: s.x, y: s.y, k: 27 * kU, yaw: o.yaw ?? st.yaw, rot: o.rot ?? s.rot * 0.5 }, o);   // o.rot 0 for an end-on view (seat.rot is -90 there: the back line has no screen tilt)   // kU = px per u (the horse's k): the father's head is 27 u
  const g = r.A.wristL;
  return h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + r.svg + h.layers.front + (o.reins === false ? "" : "") + `<g>${h.reins(g, { by: "father.L" })}</g>`;
}
const CELLS = [];
const cell = (name, f) => CELLS.push({ name, f });

// 1 FRAME 0 (v3 = FABLE-SOL-FIT 25-28, Sol's frame 0): 4.6 px/u; the horse 3/4 (yaw 45) in gallop key K1 (ph0 0.25 = K1 at t 0, then it gallops on); the riders + horse are shifted F0.S px to screen-right (v3 final: S = 0, the arm reaches with k 1.22, neckAngle -25, neckLen 0.4; env F0S F0K F0NA F0NL F0HY retune)
// (the horse's muzzle may be cut by 30 px); the FATHER's head lands on (58 % w + S, 34 % h); Lukas's hood sits at the seat as the rig puts it. The king is the traced PUPPET (view 34, head-lure, arm reach over the horse,
// hand-reach), face centre at (24 % w, 34.5 % h), drawn BEHIND the horse layers; his fingertips are 25 u above the hood centre at t 0 and 8 u at t 1.8. The moon (disc 19 % of the frame height) is centred
// 30 u above and 25 u right of his face centre (st.f0.moon). Ribbons: the puppet draws them in one group (no z-order option), so all trail behind the horse (OPEN: 3 in front of the hind legs, FIT item 28).
const PXU = 4.6;
const F0 = { k: PXU, gy: 1735, S: +(process.env.F0S ?? 86), kk: +(process.env.F0K ?? 1.22), na: +(process.env.F0NA ?? -25), nl: +(process.env.F0NL ?? 0.4), hy: +(process.env.F0HY ?? 0.34), moonR: 0.095 * 1920, father: [0.58 * 1080, 0.34 * 1920], head: [0.24 * 1080, 0.345 * 1920] };
F0.head[1] = (process.env.F0HY ?? 0.34) * 1920;
F0.father[0] += F0.S; F0.moon = EKP.frame0(0).moonDisc;   // fix-libs-1 (3 Dec): the king + moon come from EKP.frame0 (FIX 1: face (330, 720), k 0.70, moon r 182), the riders + horse S = 86 px right
const sm01 = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
// the puppet placed so its face centre lands on headT and its reach arm points at tipT (the arm length is fixed: the tip lands on that ray)
function aimKing(base, headT, tipT) {
  const m0 = EKP.king({ ...base, x: 0, y: 0, armRot: 0 }).m, x = headT[0] - m0.head[0], y = headT[1] - m0.head[1];
  const sh = [m0.shoulder[0] + x, m0.shoulder[1] + y], tp = [m0.tip[0] + x, m0.tip[1] + y];
  const armRot = (Math.atan2(tipT[1] - sh[1], tipT[0] - sh[0]) - Math.atan2(tp[1] - sh[1], tp[0] - sh[0])) * 180 / Math.PI;
  return { ...base, x, y, armRot: Math.round(armRot * 100) / 100 };
}
function f0parts(t, hx) {
  const th = LK.STATE.LF, st = { x: hx, y: F0.gy, k: F0.k, yaw: 45, gait: "gallop", ph0: 0.25, light: "lantern", lantern: 1 };
  LK.mood(th); const h = EH.horse(st, t);
  const r = E.forest(E.CAM.side, t, { light: "LF", ph: 0, f0: { horse: { x: hx, y: F0.gy, k: F0.k }, moon: F0.moon, pool: { x: h.hook[0] ?? h.hook.x, y: F0.gy + 30 }, king: { x: F0.head[0], y: F0.head[1], h: 7 / 100 * 1920 } } });
  LK.mood(th); const s = h.seat;
  const rd = riders({ x: s.x, y: s.y, k: 27 * F0.k, yaw: 50, rot: s.rot * 0.5 }, { threat: th, lean: 18, father: { expr: { open: 1, brow: 0.1 } }, lukas: { head: { yaw: -105, tilt: 0, nod: -14 }, expr: { open: 1.2, brow: 0.6, look: -1, lookY: -0.8 } } });
  return { r, h, rd, th };
}
function frame0(t = 0) {
  // pass 1 finds where the father's head lands; the horse then moves in x so it is at 58 % w + S
  resetAll(); const p0 = f0parts(t, 600); const hx = 600 + (F0.father[0] - p0.rd.A.head[0]);
  resetAll(); const { r, h, rd, th } = f0parts(t, hx);
  LK.mood(th);
  const hood = rd.AL.head, gap = 25 + (8 - 25) * sm01(t / 1.8), tipT = [hood[0], hood[1] - gap * PXU];
  const kg = EKP.king({ ...EKP.frame0(t), ribbons: true, mood: true, ...(process.env.F0AF ? { afterFan: JSON.parse(process.env.F0AF) } : {}) });   // layers { back, ribbons, arm }: the ribbons + the arm are drawn after the horse and the riders (FIX 3)
  LK.mood(th);
  const mt = kg.m.tip, gapU = Math.hypot(mt[0] - hood[0], mt[1] - hood[1]) / PXU;
  frame0.m = { t, head: kg.m.head, headPct: [+(kg.m.head[0] / 10.8).toFixed(1), +(kg.m.head[1] / 19.2).toFixed(1)], hood, tip: mt, tipGapUVertical: +((hood[1] - mt[1]) / PXU).toFixed(1), tipDistU: +gapU.toFixed(1), want: +gap.toFixed(1), moonPct: +(F0.moon.r * 2 / 19.2).toFixed(1), hx, S: F0.S, k: F0.kk, shoulder: kg.m.shoulder };
  return page(r.layers.back + kg.layers.back + h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + rd.svg + h.layers.front + `<g>${h.reins(rd.A.wristL, { by: "father.L" })}</g>` + kg.layers.ribbons + kg.layers.arm + r.layers.front, { lift: 0.3, vig: 0.1 });
}
cell("1 frame 0 (forest side, LF, K1)", () => frame0(0));
// the riding-close rig (shots 2-5): riders on the saddle, P-FOREST plate; kU 4.0 puts the father's head near the rig slot (640, 1000)
const RIG_SEAT = { x: 560, y: 1625 }, KU_RIG = 4.0;
const rigRiders = () => { LK.mood(LK.STATE.LF); return riders({ x: RIG_SEAT.x, y: RIG_SEAT.y, k: 27 * KU_RIG, yaw: 70, rot: 0 }, { lean: 12 }); };
// 2 shot 5 (v3): the puppet king, view 34, head-lure big (head part incl. crown 22 % of the frame height), hand-rest lying on the cloak over the boy's head (the arm's tip aimed at Lukas's hood centre; the head's y is
// solved so the arm length reaches it, the face centre x is 300); the tip aims 55 px above Lukas's hood centre (the hood's crown, so the hand does not cover his face); the king is drawn AFTER the riders (the hand lies ON the cloak)
cell("2 shot 5 (rig P-FOREST, king head 22 %, LF)", () => {
  const r = E.rig(E.CAM.rig, 0, { plate: "P-FOREST", light: "LF", ph: 0, bob: 0, speed: 8.8 });
  LK.mood(LK.STATE.LF);
  const sad = E.saddle(RIG_SEAT.x - 20, RIG_SEAT.y + 8, KU_RIG, {}), rr = rigRiders(); LK.mood(LK.STATE.LF);
  const k = 0.22 * 1920 / (EKP.part("head-lure").h * EKP.SHEET.head), tipT = [rr.AL.head[0], rr.AL.head[1] - 55], base = { view: "34", head: "head-lure", arm: "reach", hand: "hand-rest", k, t: 0, ribbons: true, mood: true };
  const m0 = EKP.king({ ...base, x: 0, y: 0 }).m, v = [m0.shoulder[0] - m0.head[0], m0.shoulder[1] - m0.head[1]], Larm = Math.hypot(m0.tip[0] - m0.shoulder[0], m0.tip[1] - m0.shoulder[1]);
  let best = 1e9, hy = 600; for (let y = 200; y <= 1300; y += 2) { const e = Math.abs(Math.hypot(tipT[0] - (300 + v[0]), tipT[1] - (y + v[1])) - Larm); if (e < best) { best = e; hy = y; } }
  const kg = EKP.king(aimKing(base, [300, hy], tipT)); LK.mood(LK.STATE.LF);
  cell2.m = { k, head: kg.m.head, headPct: +(EKP.part("head-lure").h * EKP.SHEET.head * k / 19.2).toFixed(1), tip: kg.m.tip, hood: tipT, err: +best.toFixed(1) };
  return page(r.svg + sad + rr.svg + kg.svg);
});
const cell2 = { m: null };
// 3 riding close: father + Lukas on the saddle, saddle + horn + blanket + lantern pool from the rig, no king
cell("3 riding close (rig P-FOREST, LF)", () => {
  const r = E.rig(E.CAM.rig, 0, { plate: "P-FOREST", light: "LF", ph: 0, bob: 0, speed: 8.8 });
  const sad = E.saddle(RIG_SEAT.x - 20, RIG_SEAT.y + 8, KU_RIG, {});
  return page(r.svg + sad + rigRiders().svg);
});
// 4 willows bank (22): three daughters in the fog at the slot heights (184 u -> h px)
cell("4 willows bank (WF, 3 daughters + riders)", () => {
  const r = E.willows(E.CAM.willows, 0, { view: "bank", light: "WF", ph: 0 }), th = LK.STATE.WF;
  LK.mood(th);
  const sts = r.slots.girls.map((g, i) => ({ x: g.x, y: g.y + 330, k: g.h / 184, i: [0, 1, 2][i], yaw: [40, 30, 20][i], pose: "sway", threat: th, owner: `bd${i}` }));
  const d = ED.daughters(sts, 1.2).svg;
  // the riders pass on the lane in the gap between the first two daughters (small, far: 1.15 px/u, canter, side view, behind the daughters)
  const rid = ridden({ x: 640, y: 1590, k: 1.15, yaw: 90, gait: "canter", ph0: 0.3, light: "lantern", lantern: 1 }, 0, 1.15, { threat: 0.3, yaw: 90, lean: 12 });
  LK.mood(0.22);   // the grade of the set = the set's own violet night
  return page(r.layers.back + rid + d + r.layers.front, { lift: 0.08 });
});
// 5 ford over the backs (28): the horse from behind slides into the water, riders' backs
cell("5 ford over backs (FD, slide)", () => {
  const r = E.ford(E.CAM.ford, 0.5, { view: "overBacks", light: "FD", ph: 0 }), hs = r.slots.horse, th = LK.STATE.FD;
  LK.mood(th);
  const hh = EH.horse({ x: hs.x, y: hs.y, k: hs.k, yaw: 180, gait: "slide", light: "lantern", lantern: 0 }, 0.65), g = riders({ x: hh.seat.x, y: hh.seat.y, k: 27 * hs.k, yaw: 180, rot: 0 }, { lean: 0 });
  cells5.m = { rot: hh.seat.rot, seatY: hh.seat.y, headY: g.A.head[1], k: hs.k };
  resetAll();
  const horse = ridden({ x: hs.x, y: hs.y, k: hs.k, yaw: 180, gait: "slide", light: "lantern", lantern: 0 }, 0.65, hs.k, { threat: th, yaw: 180, rot: 0, lean: 0, father: { lean: 0, expr: { open: 1.2, brow: 0.6, talk: 0.5 } }, lukas: { expr: { open: 1.25, brow: 0.9 } } });
  LK.mood(th);
  return page(r.layers.back + horse + r.layers.front, { lift: 0.22, vig: 0.1 });
});
const cells5 = { m: null };
// 6 bank top (31): the king as the mist column standing in the still disc, facing the camera, flowers floating (the set draws the 11)
cell("6 bank top (FD 0.75, king + disc)", () => {
  const th = 0.75, r = E.ford(E.CAM.ford, 1.0, { view: "bankTop", light: "FD", threat: th, disc: 1, ph: 0 }), ks = r.slots.king;
  // FABLE-CHECK-1 item 10 (ford king), v3 = the puppet: view front, head-front, both arms hang (hand-rest), standing in the still water (the hem's origin on the slot), crown tip to the hem line 2/3 of the frame height
  LK.mood(th); const base = { view: "front", head: "head-front", arm: "hang", hand: "rest", arm2: "hang", hand2: "rest", x: ks.x, y: ks.y, t: 1.0, ribbons: true, mood: true };
  const m0 = EKP.king({ ...base, k: 1 }).m, hp = EKP.part("head-front"), crown = (m) => m.head[1] - 0.55 * hp.h * EKP.SHEET.head * m.k, k = 0.6667 * 1920 / (m0.ground[1] - crown(m0));
  const kk = EKP.king({ ...base, k }); LK.mood(th);
  cell6.m = { k: +k.toFixed(3), crownTop: +crown(kk.m).toFixed(0), ground: kk.m.ground, frac: +((kk.m.ground[1] - crown(kk.m)) / 1920).toFixed(3) };
  return page(r.layers.back + kk.svg + r.layers.front, { lift: 0.08 });
});
const cell6 = { m: null };
// 7 farm shoulder (51): the warm window, the mother with the lamp walks out, the riders' shoulders fill the right foreground (cropped, seen from behind)
cell("7 farm shoulder (FL, mother + riders)", () => {
  const r = E.farm(E.CAM.farm, 0, { view: "shoulder", light: "FL", ph: 0 }), th = LK.STATE.FL, m = r.slots.mother;
  LK.mood(th);
  const mo = EP.mother({ light: "farm" }), at = { x: m.x, y: m.y, k: 25.6 * (m.h / 164), yaw: 60, owner: "mother51", on: "mg51" };
  const mp = { ...EP.stand(0.3), expr: { smile: 0.3, brow: 0.4 }, hands: { R: { at: [-14, 136, 12], pose: "grip", holds: "lamp51" }, L: { at: [16, 128, 18], pose: "palm" } } };
  const lh = EP.lampHeld(mo, mp, at, { id: "lamp51" }), mother = lh.glow + EP.drawFigure(mo, mp, at) + lh.body;
  // the riders from behind: father's head centre lands on the slot (900, 1350) (two passes), seat far below the frame
  const kU = 7.4, f = r.slots.father, ph = { x: 900, y: 1350 };
  let atx = 1100, aty = 2520; const mk = (x, y) => riders({ x, y, k: 27 * kU, yaw: 165, rot: 0 }, { light: "farm", lean: 8, lukas: { head: { yaw: 170 } } });
  const h0 = mk(atx, aty).A.head; atx += ph.x - h0[0]; aty += ph.y - h0[1];
  const rd = mk(atx, aty);
  LK.mood(th);
  return page(r.layers.back + mother + r.layers.front + rd.svg);
});
// 8 I10 the gift (farm gate FC 0.95): Lukas's open hand (pose palm) with the flower, the flower the only glow
cell("8 I10 the gift (farm gate, FC 0.95)", () => {
  // FABLE-CHECK-1 item 18 (v3: giftHand at k 32.2, no bloom override): the boy's bare hand (was 300 px wide, k 20.7), palm up on the father's forearm, lobes fallen open, cold skin; the frosted bloom IN the palm; the mitten hanging (EP.giftHand)
  const th = LK.STATE.FC, r = E.farm(E.CAM.farm, 0, { view: "gate", light: "FC", ph: 0, crown: 0 }), hs = r.slots.hand;   // no fog crown: the flower is the only glow
  LK.mood(th);
  const gh = EP.giftHand(hs.x, hs.y + 150, 32.2, { cold: 0.85, light: "dark", swing: -4 });   // v3: k 32.2 (the lib default), the flower is the lib's own bloom (no override), mitten swing -4
  LK.mood(th);
  return page(r.layers.back + gh.svg + r.layers.front, { lift: 0.06 });
});

const browser = await chromium.launch();
const ONLY = process.env.ONLY ? process.env.ONLY.split(",").map(Number) : null;   // ONLY=1,4 renders just those cells (no sheets)
const shot = async (svg, file) => { const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } }); await pg.setContent(`<body style="margin:0;background:#15101f">${svg}</body>`); writeFileSync(file, await pg.screenshot({ clip: { x: 0, y: 0, width: 1080, height: 1920 } })); await pg.close(); };
for (let i = 0; i < CELLS.length; i++) {
  if (ONLY && !ONLY.includes(i + 1)) continue;
  resetAll(); let svg;
  try { svg = CELLS[i].f(); } catch (e) { console.log(`cell ${i + 1} BLOCKED: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); svg = page(""); CELLS[i].err = e.message; }
  await shot(svg, `${OUT}cell-${i + 1}.png`);
  if (i === 5) console.log("cell 6 " + JSON.stringify(cell6.m));
  if (i === 1) console.log("cell 2 " + JSON.stringify(cell2.m));
  if (i === 4) console.log("cell 5 " + JSON.stringify(cells5.m));
  if (i === 0) console.log("frame 0 measures: " + JSON.stringify(frame0.m));
}
// the frame-0 strip: cell 1 at 12 times t = 0 .. 2.2 s (0.2 s steps; the horse gallops on, the hand closes in to 8 u by 1.8 s)
const T12 = Array.from({ length: 12 }, (_, q) => Math.round(q * 20) / 100);
if (!ONLY || ONLY.includes(1)) for (const [q, tt] of T12.entries()) { resetAll(); await shot(frame0(tt), `${WORK}f0-${q}.png`); console.log("f0 " + JSON.stringify(frame0.m)); }
await browser.close();
writeFileSync(`${WORK}cells.json`, JSON.stringify(CELLS.map((c) => ({ name: c.name, err: c.err ?? null }))));
const py = `
import json
from PIL import Image, ImageDraw
O = "${OUT}"; V = "${V}"
cells = json.load(open("${WORK}cells.json"))
ims, res = [], []
for i, c in enumerate(cells):
    im = Image.open(O + "cell-%d.png" % (i + 1)).convert("RGB"); ims.append(im)
    h = im.convert("L").histogram(); n = sum(h)
    m, nb = sum(k * v for k, v in enumerate(h)) / n / 2.55, sum(h[:40]) / n * 100; res.append((m, nb))
    print("%-46s mean %5.1f %%  near-black %5.1f %%%s" % (c["name"], m, nb, "  BLOCKED " + c["err"] if c["err"] else ""))
def grid(w, h, cols, lab):
    rows = (len(ims) + cols - 1) // cols; G = 10; LB = 34 if lab else 0
    sh = Image.new("RGB", (G + cols * (w + G), G + rows * (h + G + LB)), (236, 228, 242)); d = ImageDraw.Draw(sh)
    for i, im in enumerate(ims):
        x = G + (i % cols) * (w + G); y = G + (i // cols) * (h + G + LB)
        sh.paste(im.resize((w, h), Image.LANCZOS), (x, y))
        if lab: d.text((x, y + h + 4), cells[i]["name"], fill=(40, 30, 60)); d.text((x, y + h + 18), "L %.0f%%  nb %.0f%%" % res[i], fill=(40, 30, 60))
    return sh
grid(405, 720, 4, True).save(O + "combined-sheet-" + V + ".jpg", quality=88)
grid(360, 640, 4, False).save(O + "combined-phone-" + V + ".jpg", quality=90)
# refs: crops of the final sheets (Lechuza 9 x 7 cells of 240 x 427; Night Marchers 11 x 3 cells of 180 x 320), shown at 360 x 640 next to cells 1 3 4 8
L = Image.open("/mnt/project-files/videos/folklore-legend/ep02/ep02-lechuza-final-sheet.jpg").convert("RGB"); N = Image.open("/mnt/project-files/videos/folklore-legend/night-marchers/final/night-marchers-final-sheet.jpg").convert("RGB")
def crop(im, cw, ch, col, row): return im.crop((col * cw, row * ch, (col + 1) * cw, (row + 1) * ch)).resize((360, 640), Image.LANCZOS)
refs = [crop(L, 240, 427, 5, 0), crop(L, 240, 427, 1, 1), crop(N, 180, 320, 2, 0), crop(N, 180, 320, 1, 1)]
mine = [ims[0], ims[3], ims[5], ims[7]]
G = 10; sh = Image.new("RGB", (G + 4 * (360 + G), G + 2 * (640 + G + 20)), (236, 228, 242)); d = ImageDraw.Draw(sh)
for j, (im, nm) in enumerate(zip(mine, ["cell 1", "cell 4", "cell 6", "cell 8"])):
    sh.paste(im.resize((360, 640), Image.LANCZOS), (G + j * 370, G)); d.text((G + j * 370, G + 644), nm, fill=(40, 30, 60))
for j, (im, nm) in enumerate(zip(refs, ["Lechuza", "Lechuza", "Night Marchers", "Night Marchers"])):
    sh.paste(im, (G + j * 370, G + 660 + G)); d.text((G + j * 370, G + 660 + G + 644), nm, fill=(40, 30, 60))
sh.save(O + "refs-side-by-side-" + V + ".jpg", quality=90)
fr = [Image.open("${WORK}f0-%d.png" % q).convert("RGB") for q in range(12)]
TT = [round(q * 0.2, 1) for q in range(12)]
cw, ch, cols = 270, 480, 6
st = Image.new("RGB", (G + cols * (cw + G), G + 2 * (ch + G + 16)), (236, 228, 242)); d = ImageDraw.Draw(st)
for q, (im, tt) in enumerate(zip(fr, TT)):
    x = G + (q % cols) * (cw + G); y = G + (q // cols) * (ch + G + 16)
    st.paste(im.resize((cw, ch), Image.LANCZOS), (x, y)); d.text((x, y + ch + 2), "t = %.1f s" % tt, fill=(40, 30, 60))
st.save(O + "frame0-strip-" + V + ".jpg", quality=90)
`;
writeFileSync(`${WORK}compose.py`, py);
console.log(execFileSync("python3", ["-I", `${WORK}compose.py`], { encoding: "utf8" }));
