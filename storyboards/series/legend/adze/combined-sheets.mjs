// The Adze: COMBINED DESIGN SHEETS (T-C1, 3 Dec 2026): the people + the creature composited INTO the sets, one cell per light state, for the one Fable design check
// (one painted world in Sol's look? people / creature scale + light match the room? is the creature real danger?). Model: erlking/combined-sheets.mjs.
//   node storyboards/series/legend/adze/combined-sheets.mjs [outDir/]      (default out/legend-adze/sheets/combined/)
// writes cell-1..8.png (1080x1920), combined-sheet.jpg (grid 4x2, labels + measuring line under), combined-phone.jpg (360x640 cells, no labels), frame0-strip.jpg (cell 1 at t 0 / 0.5 / 1.0 / 2.0 s),
// and copies the three jpgs to /mnt/project-files/videos/folklore-legend/adze/design/sheets/ (when that folder exists). ONLY=1,4 renders just those cells (sheets then skipped).
// Cells (DESIGN-SETS 1b light state + 3 framing; STORY shot table):
//   1 shot 1 FRAME 0 (GLOW): the jar (woven lid, 44 px/u) on the clay floor, the firefly + tiny face pressed to the glass (glow disc 230 px, face a dark mask)
//   2 shot 3 (GLOW, view net): the boy lying_eyes + the sister lying_asleep under the net, the fly above them
//   3 shot 10 / I3 (FEED, net): the sister lying_cool, mark, the fly glowing red on her neck; the boy frozen (lying_eyes)
//   4 shot 13 / I4 (GLOW, net): the boy kneel_slam, the jar (inverted, base under his hand) over the light on her neck
//   5 shot 18 / I5 (TRUE, net): the Adze (adze loom) hunched under the beams, the boy small in the foreground with his limp sister (drag / limp)
//   6 shot 21 (TRUE, wide): root fingers (dragAnkle) on the sister's ankle, the boy holding her wrists (wrists, lying_back) sliding toward the door
//   7 shot 30 / I8 (TORCH, wide): the mother kneeling (wrap) round the boy (sit_hold) + the sister's hand on his face (reach), the torch the one light
//   8 shot 33-34 / I9 (DAWN, yard): the swarm of fireflies facing the door, the mother from behind in the doorway (door pose)
// Layer order: set back, [people / creature], set front (net), set light (screen), grade, vignette, grain. Deterministic: hash seeds + fixed t only. Prints mean L % + near-black % per cell (A8: mean >= 22 %, nb <= 30 %).
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, copyFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as AS from "../../../../tools/svg2d/lib/legend-adze-sets.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-adze-look.mjs";
import * as AP from "../../../../tools/svg2d/lib/legend-adze-people.mjs";
import * as AC from "../../../../tools/svg2d/lib/legend-adze-creature.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const OUT = process.argv[2] || "out/legend-adze/sheets/combined/", WORK = `${OUT}work/`, PROJ = "/mnt/project-files/videos/folklore-legend/adze/design/sheets/";
mkdirSync(WORK, { recursive: true });
const f1 = (v) => Math.round(v * 10) / 10;
const resetAll = () => { AS.resetIds(); AP.resetIds(); AC.resetIds(); };
const page = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LK.defs()}${body}</svg>`;
const finish = (back, mid, front, light, grain = 5) => page(back + mid + front + light + LK.grade() + LK.vignette() + LK.grain(grain));
const MOOD = (st) => LK.mood(LK.STATE[st]);
const F = { boy: AP.boy, sister: AP.sister, mother: AP.mother };
const fig = (who, light, name, po = {}, at = {}, co = {}) => AP.drawFigure(F[who]({ light, ...co }), AP.pose(who, name, T, po), at);
const jts = (who, light, name, po, at, co = {}) => AP.joints(F[who]({ light, ...co }), AP.pose(who, name, T, po), at);
let T = 0.9;   // pose time (breath / blink)
const clip = (id, r, body) => `<clipPath id="${id}"><rect x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}"/></clipPath><g clip-path="url(#${id})">${body}</g>`;
const box = (a, b, m = 16) => [Math.min(a[0], b[0]) - m, Math.min(a[1], b[1]) - m, Math.abs(a[0] - b[0]) + 2 * m, Math.abs(a[1] - b[1]) + 2 * m];
const CELLS = [], FIT = {};
const cell = (name, fn) => CELLS.push({ name, fn });

// ---------------------------------------------------------------- 1 FRAME 0 (shot 1): the jar on the floor at X scale (44 px/u), the room zoomed behind it
// The sets have no frame-0 camera (X, h .12, looking NW): the "wide" view is zoomed about the floor point (130, 120) by Z so that point is 44 px/u, the jar stands there.
function frame0(t) {
  const Z = 2.46, J = { x: 540, y: 1620, k: 44 };
  const r0 = AS.room({}, t, { view: "wide", light: "GLOW", net: false }), p = r0.cam.project([130, 120, 0]);
  const dx = J.x - 540 - (p.x - 540) * Z, dy = J.y - 1000 - (p.y - 1000) * Z, z = 1 + 0 * t;
  const gx = 540 + (J.x - 540 - dx) / Z, gy = 540 * 0 + 1000 + ((J.y - 418) - 1000 - dy) / Z;
  const push = 1 + 0.045 * t;   // slow push in (the whole picture about the jar)
  // FABLE-CHECK-1 item 2 (Sol 2): the room has NO green pool of its own here (pool: false); ONE floor pool #C6D744 (493 x 126 px, blur 9, NORMAL blend alpha .5: screen turns the violet floor grey) behind the jar; ONE glow disc #A3BD45 (alpha .33, r 4.9 u = 215 px)
  // is the jar's own (glow: 1, clipped to the glass, behind the fly); the fly draws NO halo (halo 0) and is clipped to the glass; mask 143 px wide (181 px while pressed, 0.5-0.85 s): the spec's 170 / 215 do not fit this 572 px glass (wings would be 95 % of the glass width), see report.
  const r = AS.room({ zoom: Z, dx, dy }, t, { view: "wide", light: "GLOW", net: false, pool: false });
  MOOD("GLOW");
  const jar = (part) => AS.prop("jar", J.x, J.y, J.k, { glow: 1, part, seed: 5 }, t);
  const pressed = t >= 0.5 && t <= 0.85, S = pressed ? 800 : 650, gid = "f0g";
  const pool = `<defs><filter id="f0b" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="9"/></filter></defs><ellipse cx="${J.x}" cy="${J.y + 22}" rx="493" ry="126" fill="${LK.M.glowMacro}" opacity=".5" filter="url(#f0b)"/>`;
  const R6 = [[5.6, -17], [6.5, -15.3], [6.8, -12.5], [6.8, -5], [6.5, -2], [5.6, -0.4]], gl = [...R6, [2.5, 0.2], [0, 0.3], [-2.5, 0.2], ...R6.slice().reverse().map(([a, b]) => [-a, b])].map(([a, b]) => `${f1(J.x + a * J.k)},${f1(J.y + b * J.k)}`).join(" ");
  const fl = `<clipPath id="${gid}"><polygon points="${gl}"/></clipPath><g clip-path="url(#${gid})">` + AC.fly({ x: J.x, y: J.y - 7 * J.k - 53 * S / 220 }, { size: S, face: pressed ? "press" : "watch", wing: 0.2, halo: 0 }, t) + `</g>`;
  const mid = jar("back") + fl + jar("front");
  FIT.f0 = { jarPx: f1(20 * J.k), glowDiscPx: f1(4.9 * J.k), flySize: S, maskPx: f1(49 * S / 220), jar: J };
  const inner = r.layers.room + pool + r.layers.props + mid + r.front + r.light;
  return finish(`<g transform="translate(540,${J.y}) scale(${push}) translate(-540,${-J.y})">${inner}</g>`, "", "", "");
}
cell("1 shot 1 FRAME 0 (GLOW, jar X scale)", () => frame0(0.5));

// ---------------------------------------------------------------- the net view: children on the mat
const NV = { sis: { x: 700, y: 1470, u: 4.3 }, boy: { x: 640, y: 1600, u: 4.9 } };
function netRoom(light, o = {}) { return AS.room({}, 0.3, { view: "net", light, ...o }); }
// 2 shot 3: both asleep under the net, the fly above them
cell("2 shot 3 (GLOW, net: both asleep)", () => {
  const r = netRoom("GLOW", { glow: { x: 470, y: 1330, r: 90 } }); MOOD("GLOW");
  const mid = fig("sister", "GLOW", "lying_asleep", {}, NV.sis) + fig("boy", "GLOW", "lying_eyes", {}, NV.boy)
    + AC.fly({ x: 470, y: 1320 }, { size: 150, face: "smile", wing: 0.3 }, 1.2);
  return finish(r.back, mid, r.front, r.light);
});
// 3 shot 10: the fly red on her neck
cell("3 shot 10 I3 (FEED, net: red on her neck)", () => {
  const sis = { ...NV.sis }, J = jts("sister", "FEED", "lying_cool", {}, sis, { skinCool: 0.7, mark: 1 }).Jp, nk = J.neck;
  const r = netRoom("FEED", { glow: { x: nk[0], y: nk[1], r: 220 } }); MOOD("FEED");
  FIT.neck3 = nk.map(f1);
  const mid = fig("sister", "FEED", "lying_cool", {}, sis, { skinCool: 0.7, mark: 1 }) + fig("boy", "FEED", "lying_eyes", { expr: { brow: 0.9, open: 1.2 } }, NV.boy)
    + AC.fly({ x: nk[0], y: nk[1] - 8 }, { size: 150, face: "smile", feed: 1, wing: 0.1 }, 1.2);
  return finish(r.back, mid, r.front, r.light);
});
// 4 shot 13: the jar slammed over the light on her neck (boy kneels, jar inverted, base under his right hand)
cell("4 shot 13 I4 (GLOW, net: jar over the light)", () => {
  MOOD("GLOW");
  const sis = { x: 760, y: 1500, u: 4.5 }, sJ = jts("sister", "GLOW", "lying_cool", {}, sis, { skinCool: 0.7, mark: 1 }).Jp, nk = sJ.neck;
  const bat0 = { x: 0, y: 1560, u: 4.9 }, g0 = jts("boy", "GLOW", "kneel_slam", {}, bat0).Jp.gripR, k = 4.5;
  const jarTopY = nk[1] - 21 * k;   // the base (hand) 20 u above her neck
  const bat = { ...bat0, x: nk[0] - g0[0] + 6, y: bat0.y + (jarTopY - g0[1]) };
  const bJ = jts("boy", "GLOW", "kneel_slam", {}, bat).Jp; FIT.jar4 = { grip: bJ.gripR.map(f1), neck: nk.map(f1), boyFloorY: bat.y };
  const r = netRoom("GLOW", { glow: { x: nk[0], y: nk[1], r: 90 } }); MOOD("GLOW");
  const gx = bJ.gripR[0], gy = bJ.gripR[1];
  const jar = `<g transform="translate(${f1(gx)},${f1(gy)}) rotate(180) translate(${-f1(gx)},${-f1(gy)})">${AS.prop("jar", gx, gy + 1 * k, k, { glow: 0, state: "clear", seed: 5 }, 1)}</g>`;
  const mid = fig("sister", "GLOW", "lying_cool", {}, sis, { skinCool: 0.7, mark: 1 })
    + AC.fly({ x: nk[0] + 4, y: nk[1] + 2 }, { size: 110, face: "press", wing: 0.4 }, 1.2)
    + fig("boy", "GLOW", "kneel_slam", {}, bat) + jar;
  return finish(r.back, mid, r.front, r.light);
});
// 5 shot 18: the Adze true shape under the beams, the boy small in the foreground with his sister
cell("5 shot 18 I5 (TRUE, net: the true shape)", () => {
  const r = AS.room({}, 0.3, { view: "net", light: "TRUE", jar: "shards", jarAt: [150, 125], adze: { x: 700, y: 1050, rx: 420, ry: 520 } }); MOOD("TRUE");
  const cey = r.cam.project([185, 125, 215]).y;
  const ad = AC.adze({ x: 660, y: 1380 }, { pose: "loom", k: 1.25, light: "TRUE", mouth: 0.6, ceilingY: Math.max(380, cey - 40) }, 1.4);
  // the pair in the foreground: sister limp, boy behind her (people-sheets drag)
  const U = 4.6, GY = 1860, sa = { x: 330, y: GY, u: U }, J = jts("sister", "TRUE", "limp", {}, sa).Jp, o = { L: [J.shoulderL[0], J.shoulderL[1] + 8], R: [J.shoulderR[0], J.shoulderR[1] + 8] };
  const m0 = jts("boy", "TRUE", "drag", o, { x: 0, y: GY, u: U }).Jp, mid = (m0.shoulderL[0] + m0.shoulderR[0]) / 2, bx = (J.shoulderL[0] + J.shoulderR[0]) / 2 - 30 * U - mid;
  const pair = fig("sister", "TRUE", "limp", {}, sa) + fig("boy", "TRUE", "drag", o, { x: bx, y: GY, u: U });
  return finish(r.back, ad, r.front + pair, r.light);
});

// ---------------------------------------------------------------- the wide view (cells 6, 7)
// 6 shot 21: root fingers on her ankle, he holds her wrists, they slide toward the door (right)
cell("6 shot 21 (TRUE, wide: root fingers on the ankle)", () => {
  const r = AS.room({}, 0.3, { view: "wide", light: "TRUE", net: "torn", adze: { x: 880, y: 800, rx: 330, ry: 620 } }); MOOD("TRUE");
  const U = 5.6, FY = 1500, sa = { x: 880, y: FY - 10 * U, u: U }, sJ = jts("sister", "TRUE", "lying_back", {}, sa).Jp, o = { L: sJ.gripL, R: sJ.gripR };
  const bJ = jts("boy", "TRUE", "brace", o, { x: 0, y: FY, u: U }).Jp, mid = (bJ.shoulderL[0] + bJ.shoulderR[0]) / 2;
  const bat = { x: sJ.gripL[0] - 32 * U - mid, y: FY, u: U };
  const ank = sJ.ankleL ?? sJ.kneeL, kA = 1.5, anc = [1010, FY - 6];
  const tgt = [405 + (ank[0] - anc[0]) / kA, 912 + (ank[1] - anc[1]) / kA];
  FIT.six = { ankle: ank.map(f1), tgt: tgt.map(f1), boyX: f1(bat.x) };
  const ad = AC.adze({ x: anc[0], y: anc[1] }, { pose: "dragAnkle", k: kA, light: "TRUE", mouth: 0.6, target: tgt, ceilingY: 150 }, 1.4);
  MOOD("TRUE");
  const pp = fig("sister", "TRUE", "lying_back", {}, sa) + fig("boy", "TRUE", "brace", o, bat);
  return finish(r.back, ad + pp, r.front, r.light);
});
// 7 shot 30: the torch; the mother wraps the pair, the sister's hand on his face (people-sheets wrap, scaled up)
cell("7 shot 30 I8 (TORCH, wide: mother wraps both)", () => {
  const U = 5.6, FY = 1500, light = "TORCH", ba = { x: 590, y: FY, u: U };
  const torch = { x: 880, y: FY - 20, k: 5.2, rot: 8 };
  const r = AS.room({}, 0.3, { view: "wide", light, torch }); MOOD("TORCH");
  const sa = { x: ba.x - 8 * U - 44.5 * U, y: FY - 26 * U, u: U }, sJ = jts("sister", light, "reach", {}, sa).Jp;
  const bo0 = { L: [sJ.neck[0] - 4, sJ.neck[1] + 6], R: sJ.kneeR }, bp0 = AP.pose("boy", "sit_hold", T, bo0), bch = F.boy({ light });
  const cheek = AP.faceAt(bch, bp0, ba).cheek, sRo = { R: cheek }, bJ = AP.joints(bch, bp0, ba).Jp;
  const bo = bo0, ma = { x: ba.x + 40 * U, y: FY, u: U }, mo = { L: [sJ.neck[0] + 8, sJ.neck[1] - 8], R: [bJ.shoulderR[0] - 6, bJ.shoulderR[1] - 2] };
  const mJ = jts("mother", light, "wrap", mo, ma).Jp;
  const mom = () => fig("mother", light, "wrap", mo, ma), hw = bJ.wristR;
  const pair = mom() + fig("boy", light, "sit_hold", bo, ba) + fig("sister", light, "reach", sRo, sa)
    + clip("wr0", box(mJ.wristR, mJ.gripR, 24), mom()) + clip("wr1", box(mJ.wristL, mJ.gripL, 24), mom())
    + clip("sp1", [hw[0] - 34 * U / 2.6, hw[1] - 40 * U / 2.6, 68 * U / 2.6, 64 * U / 2.6], fig("boy", light, "sit_hold", bo, ba));
  FIT.seven = { cheek: cheek.map(f1), sister: sa };
  return finish(r.back, pair, r.front, r.light);
});

// 8 shot 33-34 I9: the yard full of fireflies facing the door, the mother from behind in the doorway
cell("8 shot 33 I9 (DAWN, yard: swarm + mother)", () => {
  const r = AS.yard({}, 0.3, { light: "DAWN" }); MOOD("DAWN");
  const m = r.at.mother, light = "YARD";
  const sw = AC.swarm({}, { box: [166, 250, 1005, 1760], focus: [660, 1900], n: { far: 190, mid: 56, near: 8 }, near: [[820, 1260], [940, 1380], [520, 1330], [380, 1160], [880, 1600], [560, 1050], [1000, 1130], [700, 1150]] }, 0.3);
  MOOD("DAWN");
  const a = { x: m.x, y: m.y, u: m.k }, ch = F.mother({ light }), p = AP.pose("mother", "door", T, {});
  const mother = AP.held(ch, p, a, { kind: "basket", hand: "L", grip: [-2, -3] }) + AP.drawFigure(ch, p, a);
  return finish(r.back + sw, r.mid + mother, r.front, r.light);
});

// ---------------------------------------------------------------- render
const browser = await chromium.launch();
const ONLY = process.env.ONLY ? process.env.ONLY.split(",").map(Number) : null;
const shot = async (svg, file) => { const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } }); await pg.setContent(`<body style="margin:0;background:#15101f">${svg}</body>`); writeFileSync(file, await pg.screenshot({ clip: { x: 0, y: 0, width: 1080, height: 1920 } })); await pg.close(); };
for (let i = 0; i < CELLS.length; i++) {
  if (ONLY && !ONLY.includes(i + 1)) continue;
  resetAll(); let svg;
  try { svg = CELLS[i].fn(); } catch (e) { console.log(`cell ${i + 1} BLOCKED: ${e.stack.split("\n").slice(0, 4).join(" | ")}`); svg = page(""); CELLS[i].err = e.message; }
  await shot(svg, `${OUT}cell-${i + 1}.png`);
}
const T4 = [0, 0.5, 1.0, 2.0];
if (!ONLY || ONLY.includes(1)) for (const [q, tt] of T4.entries()) { resetAll(); await shot(frame0(tt), `${WORK}f0-${q}.png`); }
await browser.close();
console.log("FIT " + JSON.stringify(FIT));
writeFileSync(`${WORK}cells.json`, JSON.stringify(CELLS.map((c) => ({ name: c.name, err: c.err ?? null }))));
const py = `
import json
from PIL import Image, ImageDraw
O = "${OUT}"; cells = json.load(open("${WORK}cells.json")); ims, res = [], []
for i, c in enumerate(cells):
    im = Image.open(O + "cell-%d.png" % (i + 1)).convert("RGB"); ims.append(im)
    h = im.convert("L").histogram(); n = sum(h)
    m, nb = sum(k * v for k, v in enumerate(h)) / n / 2.55, sum(h[:40]) / n * 100; res.append((m, nb))
    print("%-48s mean %5.1f %%  near-black %5.1f %%%s" % (c["name"], m, nb, "  BLOCKED " + c["err"] if c["err"] else ""))
def grid(w, h, cols, lab):
    rows = (len(ims) + cols - 1) // cols; G = 10; LB = 34 if lab else 0
    sh = Image.new("RGB", (G + cols * (w + G), G + rows * (h + G + LB)), (236, 228, 242)); d = ImageDraw.Draw(sh)
    for i, im in enumerate(ims):
        x = G + (i % cols) * (w + G); y = G + (i // cols) * (h + G + LB)
        sh.paste(im.resize((w, h), Image.LANCZOS), (x, y))
        if lab: d.text((x, y + h + 4), cells[i]["name"], fill=(40, 30, 60)); d.text((x, y + h + 18), "L %.0f%%  nb %.0f%%" % res[i], fill=(40, 30, 60))
    return sh
grid(405, 720, 4, True).save(O + "combined-sheet.jpg", quality=88)
grid(360, 640, 4, False).save(O + "combined-phone.jpg", quality=90)
import os
if os.path.exists("${WORK}f0-3.png"):
    fr = [Image.open("${WORK}f0-%d.png" % q).convert("RGB") for q in range(4)]; G = 10; cw, ch = 405, 720
    st = Image.new("RGB", (G + 4 * (cw + G), G + ch + G + 16), (236, 228, 242)); d = ImageDraw.Draw(st)
    for q, (im, tt) in enumerate(zip(fr, [0, 0.5, 1.0, 2.0])):
        x = G + q * (cw + G); st.paste(im.resize((cw, ch), Image.LANCZOS), (x, G)); d.text((x, G + ch + 2), "t = %.1f s" % tt, fill=(40, 30, 60))
    st.save(O + "frame0-strip.jpg", quality=90)
`;
writeFileSync(`${WORK}compose.py`, py);
console.log(execFileSync("python3", ["-I", `${WORK}compose.py`], { encoding: "utf8" }));
if (!ONLY && existsSync(PROJ)) for (const n of ["combined-sheet.jpg", "combined-phone.jpg", "frame0-strip.jpg"]) copyFileSync(`${OUT}${n}`, `${PROJ}${n}`);
