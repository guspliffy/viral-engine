// The Changeling: COMBINED design sheets (T6): the people + the creature IN the rooms, per light state, and the 4 hero frames beside Sol's refs.
// node storyboards/series/legend/changeling/combined-sheets.mjs [outDir/]   (default out/legend-changeling/sheets/)
//   combined-heroes.png  I1 frame 0 | I7 jig | I9 iron | I10 step, each beside its Sol ref at the same size (470 x 836), 2 pairs per row
//   combined-states.png  8 story frames (shots 4, 8, 11, 12, 14, 15, 20, 30), 4 x 2 cells of 450 x 800, label under each
// ONLY=name1,name2 renders only those frames (names in FRAMES below). Stills only, grade + vignette + grain ON, deterministic (fixed t, hash seeds).
// Scale: u = px per cm at the view's own anchor (at.k): the figure's `u` is that k, never a free choice; the changeling's CC.k = 0.1046 x px/u (frame 0: 17.4 px/u -> 1.82).
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import * as CS from "../../../../tools/svg2d/lib/legend-changeling-sets.mjs";
import * as CSO from "../../../../tools/svg2d/lib/legend-changeling-sets-out.mjs";
import * as CP from "../../../../tools/svg2d/lib/legend-changeling-people.mjs";
import * as CC from "../../../../tools/svg2d/lib/legend-changeling-creature.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-changeling-look.mjs";
const require = createRequire(import.meta.url);
let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
const OUT = process.argv[2] || "out/legend-changeling/sheets/", WORK = `${OUT}work-combined/`; mkdirSync(WORK, { recursive: true });
const REF = "storyboards/series/legend/changeling/ref/";
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
const T = 0.9;                                   // seconds into each shot (fixed)
const ccK = (pxPerU) => pxPerU * 0.1046;         // changeling scale from the view's px per u

// ---- people helpers: a figure at page px (x, y = ground under it, u = px per cm)
const mom = (name, light, { x, y, u, yaw, po = {}, at = {}, t = T, held = true, co = {}, ph = null }) => {
  const ch = CP.mother({ light, t, ...co }), p = { ...CP.pose("mother", name, t, po), ...(ph ?? {}) }, a = { x, y, u, owner: `mother-${name}`, ...(yaw != null ? { yaw } : {}), ...at };
  return CP.drawFigure(ch, p, a) + (held && p.hold ? CP.held(ch, p, a) : "");
};
// seated figure: shift x so the pelvis lands on the seat anchor x (the pose's own yaw offsets the pelvis from the figure's x)
const seated = (name, light, { x, y, u, po = {} }) => { const ch = CP.mother({ light, t: T }), p = CP.pose("mother", name, T, po), j = CP.joints(ch, p, { x, y, u, owner: "probe" }).Jp;
  return mom(name, light, { x: x + (x - j.pelvis[0]), y, u, po }); };
const wise = (name, light, { x, y, u, po = {}, at = {}, t = T }) => {
  const ch = CP.wise({ light, t }), p = CP.pose("wise", name, t, po), a = { x, y, u, owner: `wise-${name}`, ...at };
  return CP.drawFigure(ch, p, a) + (p.hold ? CP.held(ch, p, a) : "");
};
// clip a callback's drawing to the cradle's inside (the body must not hang out below the cradle's front bowl)
const clipY = (id, y, body) => `<clipPath id="${id}"><rect x="-100" y="-100" width="1300" height="${y + 100}"/></clipPath><g clip-path="url(#${id})">${body}</g>`;
const CK = 1.5;   // changeling k at frame 0 (17.4 px/u): matches Sol ref 2's head width (the sheet's 1.82 is too big by 20 %)
const fin = () => LK.grade() + LK.vignette() + LK.grain(5);
const page = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920">${LK.defs()}${body}</svg>`;
// the cradle's lying baby (real, bonnet) / the changeling, placed by the cradle anchor c = {x, y, k}
const babyIn = (c, o = {}) => CP.baby({ x: c.x + (o.dx ?? 0), y: c.y - (o.up ?? 46) * c.k, k: c.k / 6.9, bonnet: true, eyes: "closed", light: "fire", t: T, rot: o.rot ?? 0, ...o.baby });
// outside views: compose by hand, layer order back -> behind -> front -> people -> light
const outView = (fn, o, { behind = () => "", people = () => "", opts = {} } = {}) => { CSO.resetIds(); const r = fn({}, T, opts); return page(r.back + behind(r) + r.front + people(r) + r.light + fin()); };

// ============================================================ the frames
const FRAMES = {};
// ---- heroes
FRAMES.heroFrame0 = { label: "I1 frame 0: cradleNight threat 0, changeling grin to camera (Fable 18)", ref: "changeling-2-frame0.jpg", f: () =>
  CS.view("cradleNight", T, { threat: 0, cradleIn: () => clipY("clh", 1730, CC.changeling({ x: 540, y: 935, k: CK, pose: "sit_up", face: "grin", headTurn: 0, light: "fire", t: T })) }).svg };   // face centre 100 px lower (eyes y 921), k 1.5, clip at the rim y 1730
FRAMES.heroJig = { label: "I7 jig: kitchenSlit MK, changeling dances with pipes on the table", ref: "changeling-3-jig.jpg", f: () => {
  const tb = CS.view("kitchenSlit", T, {}).at.table, k = 0.92, d = CC.jig(T);
  return CS.view("kitchenSlit", T, { people: () => CC.changeling({ x: tb.x + 20, y: tb.y - 630 * k, k, pose: "stand", face: "grin", pipes: true, light: "moon", t: T, ...d }) }).svg; } };
FRAMES.heroIron = { label: "I9 iron: hearthIron IR heat 28, mother seated_hob (u 6.8, seat 38), changeling crawls jaw open (Fable 19)", ref: "changeling-4-iron.jpg", f: () => {
  const u = 6.8, cr = CC.crawl(T);
  return CS.view("hearthIron", T, { heat: 28, threat: 0.95, candle: 0.9, ironAt: { x: 520, y: 965 },
    people: () => mom("seated_hob", "IR", { x: 960, y: 1470, u, po: { seat: 38 } })
      + CC.changeling({ x: 170, y: 1160, k: ccK(u) * 1.2, pose: "crawl", face: "jaw", jaw: 1, light: "iron", ironSide: 1, t: T, ...cr }) }).svg; } };
FRAMES.heroStep = { label: "I10 step: doorstep DS dawn, real baby on a pillow, the mother's hand to its hand", ref: "changeling-5-step.jpg", f: () =>
  outView(CSO.doorstep, {}, { people: (r) => CP.pillow({ x0: 18, y0: 1290, x1: 285, y1: 1490 })
    + CP.baby({ x: 262, y: 1252, k: 3.3, rot: -90, headRot: 42, wrap: "loose", reach: 1, reachTo: [526, 1098], collar: false, armW: 1.25, handS: 1.05, bw: 0.67, bl: 0.67, bx: -30, stripeY: 141, armS: [-6, 52], faceTurn: [1, -0.9], eyes: "open", look: [0.9, -1], bonnet: false, light: "dawn", t: T })
    + CP.handDown({ light: "DS", top: [845, 955], cuff: [735, 722], cuffW: 100, cuffLen: 38, tip: [572, 1124], slim: 0.7 }) }) };
// ---- states (8 story frames)
FRAMES.s04 = { label: "shot 4 chairWide EM: mother mends, real baby in cradle", f: () => {
  const at = CS.view("chairWide", T, { light: "EM" }).at, ch = at.chair, c = at.cradle;
  return CS.view("chairWide", T, { light: "EM", cradleIn: () => clipY("clb", c.y - 12 * c.k, babyIn(c)), people: () => seated("sit_mend", "NF", { x: ch.x, y: ch.y + 42 * ch.k, u: ch.k }) }).svg; } };
FRAMES.s08 = { label: "shot 8 chairWide EM: mother asleep, cradle rocks, fairy shadows", f: () => {
  const at = CS.view("chairWide", T, { light: "EM" }).at, ch = at.chair, c = at.cradle;
  return CS.view("chairWide", T, { light: "EM", shadows: 1, rock: 6, cradleIn: () => clipY("clb", c.y - 12 * c.k, babyIn(c)), people: () => seated("doze", "NF", { x: ch.x, y: ch.y + 42 * ch.k, u: ch.k }) }).svg; } };
FRAMES.s11 = { label: "shot 11 hearthCradle NF: mother (u = cradle k) leans over the cradle (Fable 20)", f: () => {
  const at = CS.view("hearthCradle", T, { threat: 0.1 }).at, c = at.cradle;
  return CS.view("hearthCradle", T, { threat: 0.1, cradleIn: () => clipY("cl11", c.y - 14 * c.k, CC.changeling({ x: c.x, y: c.y - 62 * c.k, k: ccK(c.k), pose: "lie", face: "sleep", light: "fire", t: T })),
    people: () => mom("lean_cradle", "NF", { x: 130, y: 1700, u: c.k }) }).svg; } };
FRAMES.s11b = { label: "shot 11 cut (3 frames): cradleNight close view, changeling alone, yellow eyes", f: () =>
  CS.view("cradleNight", T, { threat: 0, cradleIn: () => clipY("cl11b", 1730, CC.changeling({ x: 540, y: 935, k: CK, pose: "sit_up", face: "stare", headTurn: 0, light: "fire", t: T })) }).svg };
FRAMES.s12 = { label: "shot 12 morning, threat 0: scream (cackle mouth, eyes shut, fists up, cheek flush .35)", f: () => {
  const k = CK, X = 540, Y = 935, flush = [-1, 1].map((sx) => `<ellipse cx="${X + sx * 72 * k}" cy="${Y + 38 * k}" rx="${26 * k}" ry="${20 * k}" fill="${LK.M.chCheek}" opacity=".35"/>`).join("");
  return CS.view("morning", T, { threat: 0, cradleIn: () => clipY("cl12", 1730, CC.changeling({ x: X, y: Y, k, pose: "cower", ...CC.cackle(T), fingers: "fist", light: "fire", t: T }) + flush) }).svg; } };
FRAMES.s14 = { label: "shot 14 ratWindow FH: mother 3/4 back at x 300, right 60 % of the window clear", f: () =>
  outView(CSO.ratWindow, {}, { behind: (r) => mom("window_look", "FH", { x: 300, y: r.at.sillY + 100 * r.at.k, u: r.at.k }) }) };
FRAMES.s15 = { label: "shot 15 dogCorner FH: dog growls at the cradle (moon patch on the hood)", f: () => {
  const d = CS.view("dogCorner", T, {}).at.dog, c = CS.view("dogCorner", T, {}).at.cradle;
  return CS.view("dogCorner", T, { cradleIn: () => `<g style="mix-blend-mode:screen">${LK.lightBlobs(c.x + 150, 1180, [260, 170], LK.M.moonsq, [0.14, 0.24], 7, 1.1)}</g>`,
    people: () => CP.dog({ x: 600, y: d.y - 40, k: 6.5, flip: -1, pose: "growl", light: "moon", t: T }) }).svg; } };
FRAMES.s20 = { label: "shot 20 halfDoor WW: wise woman at the half door, mother at x 820 in profile, hand at chest", f: () =>
  outView(CSO.halfDoor, {}, { behind: (r) => wise("lean_halfdoor", "WW", { x: 420, y: r.at.edgeY + CP.LEAN_DOOR_Y * r.at.k, u: r.at.k }),
    people: (r) => mom("stand", "WW", { x: 820, y: 1900, u: r.at.k, yaw: -90, ph: { hands: { R: { o: [0.12, -0.16, 0.08], pose: "open", elbow: -1 } } } }),
    opts: { cradle: (box) => CS.prop("cradle", 210, 1900, 8.5, {}, T) } }) };
FRAMES.s30 = { label: "shot 30 hearthCradle NF .2: empty cradle + bonnet, mother x 150, scissors at the hip", f: () => {
  const at = CS.view("hearthCradle", T, { light: "NF", threat: 0.2 }).at, c = at.cradle;
  return CS.view("hearthCradle", T, { light: "NF", threat: 0.2, cradleIn: () => clipY("cl30", c.y - 14 * c.k, CC.changeling({ x: c.x, y: c.y - 62 * c.k, k: ccK(c.k), pose: "sit_up", smoke: 1, smokeTo: [-3000, -3000], light: "fire", t: T })),
    people: () => mom("stand_shaking", "NF", { x: 150, y: 1700, u: 9.5, yaw: 45, ph: { hands: { R: { o: [0.10, -0.45, 0.25], pose: "hold", holds: "scissors", elbow: 1 }, L: { at: [14, 96, 8], pose: "open", elbow: -1 } } } }) }).svg; } };

const HEROES = ["heroFrame0", "heroJig", "heroIron", "heroStep"], STATES = ["s04", "s08", "s11", "s11b", "s12", "s14", "s15", "s20", "s30"];

const browser = await chromium.launch();
const meta = {};
for (const name of [...HEROES, ...STATES]) {
  if (ONLY && !ONLY.includes(name)) continue;
  CS.resetIds(); CP.resetIds(); CC.resetIds?.();
  let svg = ""; try { svg = FRAMES[name].f(); } catch (e) { console.log(`frame ${name} BLOCKED: ${e.stack.split("\n").slice(0, 4).join(" | ")}`); svg = page(""); }
  const pg = await browser.newPage({ viewport: { width: 1080, height: 1920 } }); await pg.setContent(`<body style="margin:0;background:#15101f">${svg}</body>`);
  writeFileSync(`${WORK}${name}.png`, await pg.screenshot({ clip: { x: 0, y: 0, width: 1080, height: 1920 } })); await pg.close();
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
