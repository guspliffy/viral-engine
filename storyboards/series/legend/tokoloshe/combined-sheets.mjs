// The Tokoloshe: COMBINED design sheets (T6): the people + the creature IN the rooms, per light state, and the 4 hero frames beside Sol's refs.
// node storyboards/series/legend/tokoloshe/combined-sheets.mjs [outDir/]   (default out/legend-tokoloshe/sheets/)
//   combined-heroes.png  shot 1 frame 0 | shot 17 hero hiss | shot 25-27 gogo's bed | shot 35 nest, each beside its Sol ref at the same size (470 x 836), 2 pairs per row
//   combined-states.png  8 story frames, one per light state NIGHT MOON LAMP DARK YARD RELIEF MORNING NEST, 4 x 2 cells of 450 x 800, "shot N STATE" under each
// ONLY=name1,name2 renders only those frames (names in FRAMES below). Stills only, grade + vignette + grain ON, deterministic (fixed t, hash seeds).
// Scale: people u = the view's own px per cm (FRAME0 9.3, GOGO 4.4, GOGO-LOW 7, WINDOW 8, YARD window 3.2), set by the view, never a free choice.
// MORNING / NEST views (legend-tokoloshe-sets-morning.mjs, TM) are imported if the file exists; a missing file or view draws a labelled grey placeholder.
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as LK from "../../../../tools/svg2d/lib/legend-tokoloshe-look.mjs";
import * as TS from "../../../../tools/svg2d/lib/legend-tokoloshe-sets.mjs";
import * as TG from "../../../../tools/svg2d/lib/legend-tokoloshe-sets-gogo.mjs";
import * as TP from "../../../../tools/svg2d/lib/legend-tokoloshe-people.mjs";
import * as TC from "../../../../tools/svg2d/lib/legend-tokoloshe-creature.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
let TM = null; try { TM = await import("../../../../tools/svg2d/lib/legend-tokoloshe-sets-morning.mjs"); } catch { TM = null; }
const OUT = process.argv[2] || "out/legend-tokoloshe/sheets/", WORK = `${OUT}work-combined/`; mkdirSync(WORK, { recursive: true });
const REF = "storyboards/series/legend/tokoloshe/ref/";
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
const T = 0.9;                                   // seconds into each shot (fixed)
const { W, H } = LK;

const fin = () => LK.grade() + LK.vignette() + LK.grain(5);
const page = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${LK.defs()}${body}</svg>`;
const reset = () => { TS.resetIds(); TG.resetIds(); TP.resetIds(); TC.resetIds(); TM?.resetIds?.(); };
// a room view as layers { back, front, light, A }; mood is set by the view; call LK.mood(threat) again to override before people
const lay = (lib, name, o = {}) => lib.layers(name, { split: true, ...o });   // split: the moon shafts come back as r.moon, drawn BEHIND the people and the creature (Fable 2)
// people helpers: a figure at page px (x, y = ground / soles, u = px per cm)
const girl = (name, light, { x, y, u, po = {}, at = {}, co = {}, held = null }) => {
  const ch = TP.girl({ light, t: T, ...co }), p = TP.pose("girl", name, T, po), a = { x, y, u, owner: `girl-${name}`, ...at };
  return TP.drawFigure(ch, p, a) + (held ? TP.held(ch, p, a, held) : "");
};
const gogo = (name, light, { x, y, u, po = {}, at = {}, co = {} }) => {
  const ch = TP.gogo({ light, t: T, ...co }), p = TP.pose("gogo", name, T, po), a = { x, y, u, owner: `gogo-${name}`, ...at };
  return TP.drawFigure(ch, p, a);
};
// a grey labelled placeholder when a view is not built yet
const hold = (label) => page(`<rect width="${W}" height="${H}" fill="#707070"/><text x="540" y="900" font-size="64" text-anchor="middle" font-family="sans-serif" fill="#ffffff">PLACEHOLDER</text><text x="540" y="990" font-size="48" text-anchor="middle" font-family="sans-serif" fill="#ffffff">${label}</text>`);
const tmView = (name, o = {}, people = () => "") => { if (!TM?.layers) return hold(`TM ${name} (sets-morning not built)`);
  try { const r = TM.layers(name, o); return page(r.back + r.moon + people(r) + r.front + r.light + fin()); } catch (e) { return hold(`TM ${name} missing: ${String(e.message).slice(0, 60)}`); } };
const clip = (id, box, body) => `<clipPath id="${id}"><rect x="${box[0]}" y="${box[1]}" width="${box[2] - box[0]}" height="${box[3] - box[1]}"/></clipPath><g clip-path="url(#${id})">${body}</g>`;

// ============================================================ the frames
const FRAMES = {}, MX = Number(process.env.MX ?? 900);
// NEST (Fable 11): stone ~45 % of the width (TM stoneScale 4.6 default), Sol's broom drawn by the view at NK px per u, feet at NU px per u (look-5 feet are 25 % of the width)
const NU = Number(process.env.NU ?? 22), NK = Number(process.env.NK ?? 22);
const nestFrame = () => tmView("NEST", { broom: true, broomK: NK }, (r) => {
  const g = TP.girl({ light: "MORNING", t: T }), gp = TP.pose("girl", "bare_feet", T, {}), h = TP.gogo({ light: "MORNING", waist: 1, t: T }), hp = TP.pose("gogo", "stand", T, {});
  return clip("cln1", [200, 600, 540, 960], TP.drawFigure(g, gp, { x: 374, y: 942, u: NU, owner: "girl-nest" })) + clip("cln2", [700, 0, 1080, 1000], TP.drawFigure(h, hp, { x: 934, y: 960, u: NU, owner: "gogo-nest" })); });
// ---- heroes
FRAMES.hFrame0 = { label: "shot 1 FRAME0 NIGHT .45: girl asleep_foot curl 1 (u 9.3), head whole at (900,680), shin over the side rail, arm0 claws under the toes", ref: "tokoloshe-look-2-frame0-r2.jpg", f: () => {
  // Fable 3: PLACED FROM THE POSE'S OWN JOINTS (TP.joints), never by eye: the figure is translated so the head centre lands at (HX,HY); the claws then
  // hang CG px under the toe of the hanging foot on the same x (TC.handTip, arm0 st.still). ROT = a small turn of the whole figure on screen (default 0).
  const r = lay(TS, "FRAME0"), GU = Number(process.env.GU ?? 9.3), HX = Number(process.env.HX ?? 900), HY = Number(process.env.HY ?? 680), ROT = Number(process.env.ROT ?? 0), CG = Number(process.env.CG ?? 45);
  const ch = TP.girl({ light: "NIGHT", t: T }), p = TP.pose("girl", "asleep_foot", T, { k: 0, curl: 1 }), a0 = { u: GU, owner: "girl-asleep_foot", flip: true, rot: -90 + ROT };
  const j0 = TP.joints(ch, p, { ...a0, x: 0, y: 0 }), at = { ...a0, x: HX - j0.Jp.head[0], y: HY - j0.Jp.head[1] };
  const jj = TP.joints(ch, p, at), LG = jj.R.legs.R, toe = jj.R.px(LG.toe), heel = jj.R.px(LG.heel), sole = Math.max(toe[1], heel[1]);
  const st = { k: 21, still: true }, t0 = TC.handTip({ x: 253, y: -296 }, { k: 21, rot: -62, spread: 0.5, curl: 0.3, th: 1 });
  const ac = { x: toe[0] - t0[0], y: toe[1] + CG - t0[1] };
  if (!process.env.QUIET) console.log(`frame0: head ${jj.Jp.head.map(Math.round)} ankleR ${jj.Jp.ankleR.map(Math.round)} toe ${toe.map(Math.round)} heel ${heel.map(Math.round)} sole y ${Math.round(sole)} claw tip ${Math.round(toe[0])},${Math.round(toe[1] + CG)} arm0 origin ${Math.round(ac.x)},${Math.round(ac.y)}`);
  const G = () => TP.drawFigure(ch, p, at);
  // the blanket covers her curled upper leg; the hanging leg + foot are redrawn over the hem (clip below the mattress edge)
  return page(r.back + r.moon + TC.arm0(ac, st, T) + G() + r.front + clip("clhang", [0, 960, 1080, 1500], G()) + r.light + fin()); } };
FRAMES.hHero = { label: "shot 17 HERO MOON .8: creature hiss 28 deg off front (yaw 62, F1 hero), width 940 px; girl is behind the camera (her POV)", ref: "tokoloshe-look-3-hero-r2.jpg", f: () => {
  // R2-S (director D2): the F1 hero pose of creature-sheets.mjs (HERO: view front, yaw 62, pitch 9, persp 70, rim lamp, lamp .4), sized by WIDTH (HW, default 940 px), centred on x 540, claws/webs at y HY.
  const r = lay(TG, "HERO"), HW = Number(process.env.HW ?? 940), HY = Number(process.env.HY ?? 1560), o = { view: "front", yaw: 62, pitch: 9, persp: 70, rim: "lamp", light: -1, lamp: 0.4, facing: -1, wet: 1, x: 0, y: 0 };
  TC.resetIds(); const m1 = TC.measure("hiss", { ...o, k: 1 }, 1.0), k = HW / (m1.box[2] - m1.box[0]), m = TC.measure("hiss", { ...o, k }, 1.0);
  TC.resetIds(); return page(r.back + r.moon + TC.body("hiss", { ...o, k, x: 540 - (m.box[0] + m.box[2]) / 2, y: HY - m.low }, T) + r.front + r.light + fin()); } };
FRAMES.hGogo = { label: "shot 25-27 GOGO DARK: gogo asleep, creature climbs on the blanket, gape", ref: "tokoloshe-look-4-gogo-bed-r2.jpg", f: () => {
  // R2-S12 (FIX-ROUND-1 item 12): the creature is the hero of the cell: k 7.8 (jaw gap ~189 px, body ~580 px on screen + tail off-frame), head thrown up 35 deg (look dy -35), tilt -7 + GDY 60 so the feet
  // sit ON the tilted blanket line (bricksOut 2), snout over her chest. Gogo is drawn LAMP-lit (amber pool on face + shoulder), raised 25 px and rot 85 so her face clears the blanket flap.
  const r = lay(TG, "GOGO", { bricksOut: 2 }), GK = Number(process.env.GK ?? 7.8), GX = Number(process.env.GX ?? 430), GDY = Number(process.env.GDY ?? 60), GL = Number(process.env.GL ?? -35), GT = Number(process.env.GT ?? -7), GLI = process.env.GLI ?? "LAMP", GY = Number(process.env.GY ?? -25), GR = Number(process.env.GR ?? 85);
  return page(r.back + r.moon + gogo("asleep", GLI, { x: 60, y: r.A.top + GY, u: 4.4, at: { rot: GR } }) + r.front
    + TC.body("crouch", { x: GX, y: r.A.top + GDY, k: GK, facing: 1, view: "side", mouth: 1, look: [0, GL], tilt: GT, wet: 1 }, T) + r.light + fin()); } };
FRAMES.hNest = { label: "shot 34b-35 NEST .4: girl feet + gogo's hem in the view's gaps (u 15)", ref: "tokoloshe-look-5-nest.jpg", f: () => nestFrame() };
// ---- states
FRAMES.sNight = { label: "shot 2 NIGHT", f: () => { const r = lay(TS, "UNDER", { state: "NIGHT" });
  return page(r.back + r.moon + TC.eyes({ x: 540, y: 1180 }, {}, T) + TC.hand({ x: 700, y: 1500 }, { k: 20, rot: -80, spread: 0.4, wet: 1 }, T) + r.front + r.light + fin()); } };
FRAMES.sMoon = { label: "shot 6 MOON", f: () => { const r = lay(TG, "WINDOW", { shutter: "open" }), k = 8;
  return page(r.back + r.moon + girl("brick_sill", "MOON", { x: 440, y: 1840, u: k }) + r.front + r.light + fin()); } };
FRAMES.sLamp = { label: "shot 20 LAMP", f: () => { const r = lay(TG, "GOGO-LOW", { state: "LAMP" });
  return page(r.back + r.moon + TP.pair("hold", { x: 540, y: 1800, u: 7, light: "LAMP", t: T, bedY: 96 }) + TC.body("crouch", { x: 430, y: 1800, k: 7, facing: 1, view: "side", wet: 1 }, T) + r.front + r.light + fin()); } };
FRAMES.sDark = { label: "shot 22 DARK", f: () => { const r = lay(TG, "GOGO-LOW", { state: "DARK", bricksOut: 1 });
  return page(r.back + r.moon + TP.pair("hold", { x: 540, y: 1800, u: 7, light: "DARK", t: T, bedY: 96 }) + TC.body("crouch", { x: 430, y: 1800, k: 7, facing: 1, view: "side", wet: 1 }, T) + r.front + r.light + fin()); } };
const CLB = process.env.CLB ? process.env.CLB.split(",").map(Number) : [55, 900, 245, 1090];
FRAMES.sYard = { label: "shot 28 YARD", f: () => { const r = lay(TG, "YARD", { stone: 0.35 });
  return page(r.back + r.moon + r.front + clip("cly", CLB, girl("throw", "YARD", { x: 150, y: 1104 + 105 * 3.2, u: 3.2, po: { k: 1, ground: 55 } })) + r.light + fin()); } };
FRAMES.sRelief = { label: "shot 31 RELIEF", f: () => { const r = lay(TG, "GOGO", { state: "RELIEF" });
  return page(r.back + r.moon + TP.pair("hug", { x: 480, y: 1580, u: 4.4, light: "RELIEF", t: T, bedY: 96 }) + r.front + r.light + fin()); } };
FRAMES.sMorning = { label: "shot 33 MORNING: gogo sweeps, the broom drags the nest out (pull 1)", f: () => tmView("MORNING", { pull: 1 }, (r) => {
  const ch = TP.gogo({ light: "MORNING", waist: 1, t: T }), po = TP.pose("gogo", "sweep", T, { k: 1 }), at = { x: MX, y: 1676, u: 9.3, owner: "gogo-sweep", flip: true };
  return TP.drawFigure(ch, po, at) + TP.held(ch, po, at, { kind: "broom", hand: "R", rot: Number(process.env.BR ?? 35) }); }) };
FRAMES.sNest = { label: "shot 34b NEST: Sol look-5 framing, girl feet + gogo hem (shot 35 stone = NEST-X, no people)", f: () => nestFrame() };
const HEROES = ["hFrame0", "hHero", "hGogo", "hNest"], STATES = ["sNight", "sMoon", "sLamp", "sDark", "sYard", "sRelief", "sMorning", "sNest"];
const STATE_NAME = { sNight: "NIGHT", sMoon: "MOON", sLamp: "LAMP", sDark: "DARK", sYard: "YARD", sRelief: "RELIEF", sMorning: "MORNING", sNest: "NEST" };

const browser = await chromium.launch();
const meta = {};
for (const name of [...HEROES, ...STATES]) {
  if (ONLY && !ONLY.includes(name)) continue;
  reset();
  let svg = ""; try { svg = FRAMES[name].f(); } catch (e) { console.log(`frame ${name} BLOCKED: ${e.stack.split("\n").slice(0, 4).join(" | ")}`); svg = hold(`${name} BLOCKED`); }
  const pg = await browser.newPage({ viewport: { width: W, height: H } }); await pg.setContent(`<body style="margin:0;background:#15101f">${svg}</body>`);
  writeFileSync(`${WORK}${name}.png`, await pg.screenshot({ clip: { x: 0, y: 0, width: W, height: H } })); await pg.close();
  writeFileSync(`${WORK}${name}.svg`, svg); meta[name] = { label: FRAMES[name].label, ref: FRAMES[name].ref ?? null };
}
await browser.close();
writeFileSync(`${WORK}meta.json`, JSON.stringify({ meta, HEROES, STATES }));
const py = `
import json, os
from PIL import Image, ImageDraw
O = "${OUT}"; W = "${WORK}"; REF = "${REF}"; M = json.load(open(W + "meta.json")); meta = M["meta"]; G = 8
def a8(im):
    h = im.convert("L").histogram(); n = sum(h); return sum(k * v for k, v in enumerate(h)) / n / 2.55, sum(h[:int(0.16 * 255)]) / n * 100
hs = [h for h in M["HEROES"] if h in meta]
if hs:
    w, h = 470, 836; cols = 2; rows = (len(hs) + 1) // 2
    sh = Image.new("RGB", (G + cols * (2 * (w + G)), G + rows * (h + G + 16)), (236, 228, 242)); d = ImageDraw.Draw(sh)
    for i, n in enumerate(hs):
        im = Image.open(W + n + ".png").convert("RGB"); mean, nb = a8(im); print("%-12s mean %5.1f %%  near-black %5.1f %%" % (n, mean, nb))
        x = G + (i % cols) * 2 * (w + G); y = G + (i // cols) * (h + G + 16)
        sh.paste(im.resize((w, h), Image.LANCZOS), (x, y)); sh.paste(Image.open(REF + meta[n]["ref"]).convert("RGB").resize((w, h), Image.LANCZOS), (x + w + G, y))
        d.text((x, y + h + 2), meta[n]["label"] + "   | Sol ref ->", fill=(40, 30, 60))
    sh.save(O + "combined-heroes.png")
ss = [s for s in M["STATES"] if s in meta]
if ss:
    w, h = 450, 800; cols = 4; rows = (len(ss) + 3) // 4
    sh = Image.new("RGB", (G + cols * (w + G), G + rows * (h + G + 30)), (236, 228, 242)); d = ImageDraw.Draw(sh)
    for i, n in enumerate(ss):
        im = Image.open(W + n + ".png").convert("RGB"); mean, nb = a8(im); print("%-12s mean %5.1f %%  near-black %5.1f %%" % (n, mean, nb))
        x = G + (i % cols) * (w + G); y = G + (i // cols) * (h + G + 30)
        sh.paste(im.resize((w, h), Image.LANCZOS), (x, y)); lab = meta[n]["label"]; d.text((x, y + h + 2), lab[:78], fill=(40, 30, 60)); d.text((x, y + h + 14), "L %.0f%% nb %.1f%%" % (mean, nb), fill=(40, 30, 60))
    sh.save(O + "combined-states.png")
`;
execFileSync("python3", ["-c", py], { stdio: "inherit" });
console.log("wrote", OUT + "combined-heroes.png", OUT + "combined-states.png");
