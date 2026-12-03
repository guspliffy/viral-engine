// Erlking legend: COMBINED DESIGN SHEETS (T-C1): the cast composited into the sets, 8 cells at 1080x1920, one design check against the La Lechuza / Night Marchers refs.
//   node storyboards/series/legend/erlking/combined-sheets.mjs [outDir/] [version]        (default /home/user/erlking-look/combined/, v1)
// writes cell-1..8.png, combined-sheet-v1.jpg (grid, labels under), combined-phone-v1.jpg (360x640, no labels), refs-side-by-side-v1.jpg (cells 1 3 4 8 + 2 frames of each ref sheet).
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
const require = createRequire(new URL("../../../../package.json", import.meta.url));
const { chromium } = require("playwright");
const OUT = process.argv[2] || "/home/user/erlking-look/combined/", V = process.argv[3] || "v1", WORK = `${OUT}work-${V}/`;
mkdirSync(WORK, { recursive: true });

const resetAll = () => { E.resetIds(); EH.resetIds(); EP.resetIds(); EK.resetIds(); ED.resetIds(); };
const page = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><rect width="1080" height="1920" fill="#000"/>${body}${E.grade()}${E.vignette()}${E.defs()}</svg>`;

// both riders on a seat point: father first, Lukas right after (EP.rideAt carry A). at = { x, y, k (px per head height of the father = 27 u * kU), yaw, rot }
function riders(at, o = {}) {
  const light = o.light ?? "lantern", atF = { owner: "father", ...at };
  const fa = EP.father({ hat: true, light, wind: 1, t: 0.2 }), lu = EP.lukas({ light, wrap: "A", swing: -14, t: 1 });
  const fp = EP.ride("father", { carry: "A", lean: o.lean ?? 18, bounce: 0, expr: { open: 1, brow: -0.15 }, ...(o.father ?? {}) });
  const lp = EP.ride("lukas", { carry: "A", head: { yaw: 10 }, expr: { open: 1.2, brow: 0.6, look: -0.8 }, hands: { R: { fx: { fist: 1 }, pose: "grip" } }, ...(o.lukas ?? {}) });
  const A = EP.anchors(fa, fp, atF), atL = EP.rideAt(atF, "A");
  return { svg: EP.drawFigure(fa, fp, atF) + EP.drawFigure(lu, lp, atL), A, atF };
}
// the same on a horse (horse seat); returns the layered composite up to the horse's front layer
function ridden(st, t, kU, o = {}) {
  LK.mood(o.threat ?? LK.threat());
  const h = EH.horse(st, t), s = h.seat, r = riders({ x: s.x, y: s.y, k: 27 * kU, yaw: o.yaw ?? st.yaw, rot: s.rot * 0.5 }, o);
  const g = r.A.wristL;
  return h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + r.svg + h.layers.front + (o.reins === false ? "" : "") + `<g>${h.reins(g, { by: "father.L" })}</g>`;
}
const CELLS = [];
const cell = (name, f) => CELLS.push({ name, f });

// 1 FRAME 0: the forest side view at t 0; the horse in stride (K2, yaw 60), father + Lukas, the king reaches from the left in front of the moon
cell("1 frame 0 (forest side, LF)", () => {
  const r = E.forest(E.CAM.side, 0, { light: "LF", ph: 0 }), hs = r.slots.horse, th = LK.STATE.LF;
  const horse = ridden({ x: hs.x, y: hs.y, k: hs.k, yaw: 60, gait: "gallop", ph: 0.5, light: "lantern", lantern: 1 }, 0, hs.k / 3, { threat: th, yaw: 60 });
  LK.mood(th); const kg = EK.king({ ...EK.frame0(0), threat: th }, 0).svg;
  LK.mood(th);
  return page(r.layers.back + horse + kg + r.layers.front);
});
// the riding-close rig (shots 2-5): riders on the saddle, P-FOREST plate; kU 4.0 puts the father's head near the rig slot (640, 1000)
const RIG_SEAT = { x: 560, y: 1625 }, KU_RIG = 4.0;
const rigRiders = () => { LK.mood(LK.STATE.LF); return riders({ x: RIG_SEAT.x, y: RIG_SEAT.y, k: 27 * KU_RIG, yaw: 70, rot: 0 }, { lean: 12 }); };
// 2 shot 5: the king's head + crown at 960 px (head k 16) over the riders' shoulders
cell("2 shot 5 (rig P-FOREST, king head k16, LF)", () => {
  const r = E.rig(E.CAM.rig, 0, { plate: "P-FOREST", light: "LF", ph: 0, bob: 0, speed: 8.8 });
  LK.mood(LK.STATE.LF); const kh = EK.head({ x: 210, y: 720, k: 16, yaw: 55, tilt: 6, threat: LK.STATE.LF, hairEnd: 40 }, 0).svg; LK.mood(LK.STATE.LF);
  const sad = E.saddle(RIG_SEAT.x - 20, RIG_SEAT.y + 8, KU_RIG, {});
  return page(r.svg + sad + kh + rigRiders().svg);
});
// 3 riding close: father + Lukas on the saddle, saddle + horn + blanket + lantern pool from the rig, no king
cell("3 riding close (rig P-FOREST, LF)", () => {
  const r = E.rig(E.CAM.rig, 0, { plate: "P-FOREST", light: "LF", ph: 0, bob: 0, speed: 8.8 });
  const sad = E.saddle(RIG_SEAT.x - 20, RIG_SEAT.y + 8, KU_RIG, {});
  return page(r.svg + sad + rigRiders().svg);
});
// 4 willows bank (22): three daughters in the fog at the slot heights (184 u -> h px)
cell("4 willows bank (WF, 3 daughters)", () => {
  const r = E.willows(E.CAM.willows, 0, { view: "bank", light: "WF", ph: 0 }), th = LK.STATE.WF;
  LK.mood(th);
  const sts = r.slots.girls.map((g, i) => ({ x: g.x, y: g.y + 330, k: g.h / 184, i: [0, 1, 2][i], yaw: [40, 30, 20][i], pose: "sway", threat: th, owner: `bd${i}` }));
  const d = ED.daughters(sts, 1.2).svg; LK.mood(th);
  return page(r.layers.back + d + r.layers.front);
});
// 5 ford over the backs (28): the horse from behind slides into the water, riders' backs
cell("5 ford over backs (FD, slide)", () => {
  const r = E.ford(E.CAM.ford, 0.5, { view: "overBacks", light: "FD", ph: 0 }), hs = r.slots.horse, th = LK.STATE.FD;
  const horse = ridden({ x: hs.x, y: hs.y, k: hs.k, yaw: 180, gait: "slide", light: "lantern", lantern: 0 }, 0.65, hs.k / 3, { threat: th, yaw: 180, lean: -10, father: { lean: -15, expr: { open: 1.2, brow: 0.6, talk: 0.5 } }, lukas: { expr: { open: 1.25, brow: 0.9 } } });
  LK.mood(th);
  return page(r.layers.back + horse + r.layers.front);
});
// 6 bank top (31): the king as the mist column standing in the still disc, facing the camera, flowers floating (the set draws the 11)
cell("6 bank top (FD 0.75, king + disc)", () => {
  const th = 0.75, r = E.ford(E.CAM.ford, 1.0, { view: "bankTop", light: "FD", threat: th, disc: 1, ph: 0 }), ks = r.slots.king;
  LK.mood(th); const kg = EK.king({ x: ks.x, y: ks.y, k: ks.h / 250, yaw: 0, lean: 0, cold: 0.5, night: 0.3, threat: th, trainLen: 420 }, 1.0).svg; LK.mood(th);
  return page(r.layers.back + kg + r.layers.front);
});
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
  const th = LK.STATE.FC, r = E.farm(E.CAM.farm, 0, { view: "gate", light: "FC", ph: 0, crown: 0.3 }), hs = r.slots.hand;
  LK.mood(th);
  const ch = EP.lukas({ light: "dark", swing: -10, cold: 0.35 }), ku = hs.w / 14.5, at0 = { x: 0, y: 0, k: 22.7 * ku, yaw: 20, owner: "lukas58" };
  const pose = { ...EP.stand(0), only: "arms", hands: { R: { at: [-6, 124, 14], pose: "palm", ang: -10 }, L: { hide: true } }, expr: {} };
  const g = EP.joints(ch, pose, at0).Jp.gripR, at = { ...at0, x: hs.x - g[0], y: hs.y - g[1] };
  const hand = EP.drawFigure(ch, pose, at);
  LK.mood(th); const fl = ED.flower(hs.x - 10, hs.y - 10, 20, { open: 1, glow: 1, frost: 0.5, t: 1.2 }).svg;
  return page(r.layers.back + hand + fl + r.layers.front);
});

const browser = await chromium.launch();
for (let i = 0; i < CELLS.length; i++) {
  resetAll(); let svg;
  try { svg = CELLS[i].f(); } catch (e) { console.log(`cell ${i + 1} BLOCKED: ${e.stack.split("\n").slice(0, 3).join(" | ")}`); svg = page(""); CELLS[i].err = e.message; }
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  await pg.setContent(`<body style="margin:0;background:#15101f">${svg}</body>`);
  writeFileSync(`${OUT}cell-${i + 1}.png`, await pg.screenshot({ clip: { x: 0, y: 0, width: 1080, height: 1920 } })); await pg.close();
}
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
mine = [ims[0], ims[2], ims[3], ims[7]]
G = 10; sh = Image.new("RGB", (G + 4 * (360 + G), G + 2 * (640 + G + 20)), (236, 228, 242)); d = ImageDraw.Draw(sh)
for j, (im, nm) in enumerate(zip(mine, ["cell 1", "cell 3", "cell 4", "cell 8"])):
    sh.paste(im.resize((360, 640), Image.LANCZOS), (G + j * 370, G)); d.text((G + j * 370, G + 644), nm, fill=(40, 30, 60))
for j, (im, nm) in enumerate(zip(refs, ["Lechuza", "Lechuza", "Night Marchers", "Night Marchers"])):
    sh.paste(im, (G + j * 370, G + 660 + G)); d.text((G + j * 370, G + 660 + G + 644), nm, fill=(40, 30, 60))
sh.save(O + "refs-side-by-side-" + V + ".jpg", quality=90)
`;
writeFileSync(`${WORK}compose.py`, py);
console.log(execFileSync("python3", ["-I", `${WORK}compose.py`], { encoding: "utf8" }));
