// Hoichi: THE PARTS TOGETHER (C1, design check, 23 Dec 2026). Every view = one clean function of (t, o): real place + real people + light + grade. The composers start from here.
//   node CLIP/proof/combo.mjs [VIEW ...]            -> SHEETS/check-<view>.jpg (675 x 1200) and check-all.jpg (contact sheet of what was drawn); prints svg KB and mean luminance (0-100, sRGB) per view
//   VIEW may carry options: 'BOY.A@{"u":0}'         COMBO_OUT=dir (default SHEETS)    COLS=8 CELL=140 (contact sheet)    KEY=1 puts key-I1 / key-I7 beside SEEN / EAR
//   import { VIEW, frame } from "./combo.mjs";      frame("SEEN", t, o) -> the whole <svg>;   VIEW.SEEN.draw(t, o) -> what stands inside HP.cam()
// SIDES: HP's earL / earR are the PICTURE's left / right. at.earL / at.earR of hoichi() are HIS own: from the front at.earL is the picture's RIGHT ear.
import { createRequire } from "node:module"; import { readFileSync, writeFileSync, mkdirSync } from "node:fs"; import { fileURLToPath } from "node:url";
import * as HO from "../../../../../tools/svg2d/lib/legend-ho-look.mjs";
import * as HP from "../../../../../tools/svg2d/lib/legend-ho-plan.mjs";
import * as PO from "../../../../../tools/svg2d/lib/legend-ho-porch.mjs";
import * as RM from "../../../../../tools/svg2d/lib/legend-ho-room.mjs";
import * as HG from "../../../../../tools/svg2d/lib/legend-ho-graves.mjs";
import * as HW from "../../../../../tools/svg2d/lib/legend-ho-path.mjs";
import { resetIds } from "../../../../../tools/svg2d/lib/folklore/base/figure.mjs";
import { hoichi } from "../../../../../tools/svg2d/lib/folklore/cast/ho-hoichi.mjs";
import { lute } from "../../../../../tools/svg2d/lib/folklore/cast/ho-lute.mjs";
import { boy } from "../../../../../tools/svg2d/lib/folklore/cast/ho-boy.mjs";
import { priest } from "../../../../../tools/svg2d/lib/folklore/cast/ho-priest.mjs";
import * as T from "../../../../../tools/svg2d/lib/folklore/cast/ho-together.mjs";
import { samurai, SAM_SEEN, samStep } from "../../../../../tools/svg2d/lib/folklore/cast/ho-samurai.mjs";
import { glove } from "../../../../../tools/svg2d/lib/folklore/cast/ho-glove.mjs";
import { crab, crabWalk } from "../../../../../tools/svg2d/lib/folklore/cast/ho-crab.mjs";
import * as D from "../../../../../tools/svg2d/lib/folklore/cast/ho-dead.mjs";
import { battle, sink } from "../../../../../tools/svg2d/lib/folklore/cast/ho-battle.mjs";
import { imagined } from "../../../../../tools/svg2d/lib/folklore/cast/ho-imagined.mjs";
import { earsOnSilk } from "../../../../../tools/svg2d/lib/folklore/cast/ho-ears.mjs";
const V = HP.VIEWS, { clamp, lerp } = HO, P3 = (a) => ({ x: a[0], y: a[1], k: a[2], ...(a[3] === undefined ? {} : { yaw: a[3] }) });
const GLASS = { wear: "loin", write: 1 }, RAIN = ["grave", "rain", 0.5], TEMPLE = { kind: "moon", from: [771, 886], a: 1 };
const both = (g) => (g.back ?? "") + (g.front ?? "");
// VEIL: how much the PLACE (never the people) is darkened, so that a night picture lands at 22-32 % mean luminance and the white glass line and the ears stand out. Measured, see design/DESIGN-CHECK.md
export const VEIL = { SEEN: 0.12, FACE: 0.16, FAR: 0.18, "LOOM.A": 0.08, "SIDE.B": 0.06, "BOY.A": 0.18, "BOY.B": 0.08, FOG: 0.1, "TUNE.A": 0.1, "TUNE.B": 0.18, STONE: 0.18, EAR: 0.06, SONG: 0.22, DROWN: 0.2 };
let NOW = 0; export const veil = (a = NOW) => (a ? `<rect x="-90" y="-90" width="1260" height="2100" fill="${HO.E.deep}" opacity="${a}"/>` : "");
const onPorch = (view, t, o, outside, people) => { const P = PO.porch(view, t, o ?? {}); return P.back + veil() + outside(P) + (P.mid ?? "") + people(P) + (P.front ?? "") + (P.air ?? ""); };
const none = () => "";
export const VIEW = {
  // ---------------------------------------------------------------- the porch at night
  SEEN: { mood: ["night"], at: [540, 985], draw(t, o = {}) {      // 1. back of the samurai, Hoichi, his glove
    const s = samurai("SEEN", { ...SAM_SEEN, t, armR: { to: [lerp(400, 432, o.reach ?? 0), lerp(996, 1026, o.reach ?? 0)], ang: 46 }, turn: o.turn ?? 0, floorY: V.SEEN.floorY, crabs: { off: [3, 5, 6] }, ...(o.sam ?? {}) }), h = hoichi("kneel", { ...P3(V.SEEN.hoichi), t, tilt: 0.2, ...GLASS, ears: { glow: o.glow ?? 0.8 }, head: { expr: "held" }, ...(o.hoichi ?? {}) }), L = lute({ x: 830, y: V.SEEN.lute[1], len: 440, ang: -42, squash: 0.8, t, light: { from: V.SEEN.lamp } });
    return onPorch("SEEN", t, o.place, none, () => both(s) + L.svg + h.svg + s.hands); } },
  FACE: { mood: ["night"], at: [540, 960], draw(t, o = {}) {      // 27: under, his head, over. close 0..1; lift [dx, dy] carries the ear away (then ears: { L: 0 } and the ear drawn at g.at.grip)
    const h = hoichi("kneel", { ...P3(V.FACE.hoichi), t, ...GLASS, ears: { glow: 1 }, head: { expr: "shutTight", tear: 0.6, oneTear: true }, ...(o.hoichi ?? {}) }), e = h.at.earL, g = glove("cup", { gripAt: [e[0] + 34 + (o.lift?.[0] ?? 0), e[1] + (o.lift?.[1] ?? 0)], ang: 205, side: -1, k: 430, close: o.close ?? 0.45, glow: 0.7, t, from: [1250, 1240] });
    return onPorch("FACE", t, o.place, none, () => g.under + h.svg + g.over); } },
  FAR: { mood: ["night"], at: [790, 900], draw(t, o = {}) {       // 23
    const s = samurai("STAND", { x: 790, y: 700, k: 84, yaw: -5, t, floorY: 1296, ...(o.sam ?? {}) }), h = hoichi("kneel", { ...P3(V.FAR.hoichi), t, breath: 0, ...GLASS, head: { expr: "held", pitch: -3 } });
    return onPorch("FAR", t, { lean: -0.7, ...(o.place ?? {}) }, () => both(s) + s.hands, () => h.svg); } },
  "LOOM.A": { mood: ["night"], at: [540, 900], draw(t, o = {}) {  // 24A: he stands outside the door frame, the beam cuts the helmet
    const A = V.LOOM.A, s = samurai("STAND", { ...P3(A.sam), low: 1, t, floorY: 1500, head: { pitch: 30, expr: "speak", talk: 1 }, ...(o.sam ?? {}) }), h = hoichi("kneel", { ...P3(A.hoichi), x: 330, t, breath: 0, ...GLASS, head: { expr: "held" } });
    return onPorch("LOOM.A", t, { water: { u: o.water ?? 1, stop: A.waterStop } }, () => both(s) + s.hands, () => h.svg); } },
  "SIDE.B": { mood: ["night"], at: [450, 1150], draw(t, o = {}) { // 26
    const B = V.SIDE.B, s = samurai("BEND", { x: 660, y: 850, k: 400, yaw: -52, t, deep: o.deep ?? 1, floorY: 2080, head: { yaw: -48, pitch: 24, roll: 34, expr: "found" }, ...(o.sam ?? {}) }), h = hoichi("kneel", { ...P3(B.hoichi), x: 330, yaw: -26, t, breath: 0, ...GLASS, head: { expr: "held" } });
    return onPorch("SIDE.B", t, o.place, none, () => both(s) + h.svg + s.hands); } },
  "BOY.A": { mood: ["night"], at: [520, 950], draw(t, o = {}) {   // 25B: u 0 = about to shout, 1 = both hands over his mouth
    const u = o.u ?? 1, b = boy("hold", { ...P3(V.BOY.A.boy), t, u, breath: 2.2, head: { expr: u > 0.5 ? "holdIn" : "seeShout", u: 1 }, tears: 0.5 * u });
    return onPorch("BOY.A", t, o.place, none, () => b.svg); } },
  "BOY.B": { mood: ["night"], at: [540, 900], draw(t, o = {}) {   // 29
    const B = V.BOY.B, s = samurai("AWAY", { ...P3(B.sam), t, glow: 1, ...(o.sam ?? {}) }), b = boy("hold", { ...P3(B.boy), t, u: 1, shake: 1, head: { expr: "sob" }, tears: 1 });
    return onPorch("BOY.B", t, { footprints: 1 }, () => both(s) + s.hands, () => b.svg); } },
  // ---------------------------------------------------------------- the warm porch
  "EVE.A": { mood: ["eve"], at: [540, 1000], draw(t, o = {}) {    // 5
    const A = V.EVE.A, s = samurai("STAND", { ...P3(A.sam), t, head: { pitch: 18 }, ...(o.sam ?? {}) }), h = hoichi("play", { ...P3(A.hoichi), t, strength: 0.6, head: { expr: "play" } });
    return onPorch("EVE.A", t, o.place, () => both(s) + s.hands, () => h.svg); } },
  PAINT: { mood: ["eve"], at: [540, 1000], draw(t, o = {}) {      // 18
    const q = V.PAINT, f = T.paintBoth({ ...P3(q.hoichi), t, hoichi: { write: o.write ?? 0.45 }, priestAt: q.priest, boyAt: q.boy });
    return onPorch("PAINT", t, { pass: { x: 540, y: 1080, u: 0.5 } }, none, () => f.svg); } },
  "TICKLE.A": { mood: ["eve"], at: [580, 940], draw(t, o = {}) {  // 19
    const A = V.TICKLE.A, f = T.tickle({ ...P3(A.hoichi), yaw: -14, t, u: o.u ?? 1, boyAt: A.boy }), p = priest("tie", { ...P3(A.priestFar), t });
    return onPorch("TICKLE.A", t, o.place, () => p.svg, () => f.svg); } },
  // ---------------------------------------------------------------- the room
  "WRIST.A": { mood: ["room"], at: [540, 1010], draw(t, o = {}) { // 17A
    const P = RM.room("WRIST.A", t, {}), f = T.wristWipe({ x: V.WRIST.A.wrist[0], y: V.WRIST.A.wrist[1], t, wipe: o.wipe ?? 1, back: o.back ?? 1 }); return P.back + f.svg + P.front + P.air; } },
  // ---------------------------------------------------------------- the rain porch
  "POUR.B": { mood: ["rain"], at: [540, 960], draw(t, o = {}) {   // 32B
    const h = hoichi("cheek", { ...P3(V.POUR.B.hoichi), x: 400, t, u: 1, bandage: 1, sleeve: "long", lute: { broken: 1, print: o.print ?? 1, place: { c: [0.94, 1.0, 0.05], ax: [0.2, 0.98, 0], n: [-0.5, 0.02, 0.85] } }, armR: { to: [420, 2060], z: 0.4 }, armL: { to: [880, 1290], z: 0.45, hand: "chest", aim: [-0.5, -0.85] }, head: { expr: "numb" } });
    return onPorch("POUR.B", t, o.place, none, () => h.svg); } },
  "BEG.B": { mood: ["rain"], at: [540, 960], draw(t, o = {}) {    // 37
    const B = V.BEG.B, f = T.beg({ ...P3(B.hoichi), t, stroke: o.stroke ?? 0.7, off: o.off ?? 0, boyAt: [760, 1150], hoichi: { sleeve: "long" } });
    return onPorch("BEG.B", t, o.place, none, () => f.svg); } },
  TAKEN: { mood: ["rain"], at: [600, 1100], draw(t, o = {}) {     // 38: glove under, he, glove over. laid 0..1 his hand goes out, close 0..1
    const q = V.TAKEN, c = o.close ?? 0.35, g = glove(c > 0 ? "close" : "open", { x: 900, y: 1240, ang: 186, side: -1, k: 540, close: c, t, from: [1330, 1060] }), h = hoichi("give", { ...P3(q.hoichi), t, u: o.laid ?? 1, bandage: 1, sleeve: "long", lute: false, head: { expr: "joy" }, armR: { to: [g.at.palm[0] - 20, g.at.palm[1] - 20], aim: [0.95, 0.15] } });
    return onPorch("TAKEN", t, o.place, none, () => g.under + h.svg + g.over); } },
  // ---------------------------------------------------------------- the fog and the graves
  FOG: { mood: ["grave"], at: [540, 960], draw(t, o = {}) {       // 7
    const q = V.FOG, tr = samStep(q.sam[2]) * t, P = HW.path("FOG", t, { travel: tr }), H = q.hands, s = samurai("WALK", { ...P3(q.sam), t, floorY: q.feetY, armL: { to: H, hand: "lead", close: 0.6 }, ...(o.sam ?? {}) }), h = hoichi("walk", { ...P3(q.hoichi), t, phase: t / 1.1, lead: "R", armR: { to: s.at.gripL ?? H }, head: { pitch: -10, expr: "run" } });
    const cr = [[120, 1690, 26, 3], [215, 1740, 20, 5], [60, 1610, 16, 8]].map(([x, y, r, sd]) => { const w = crabWalk(t, { seed: sd }); return crab({ x: x + (w.d * r) % 60, y, r, walk: w.walk, t, seed: sd }).svg; }).join("");
    return P.back + veil() + P.mid + s.back + s.front + s.handsUnder + h.svg + s.handsOver + cr + P.front + P.light; } },
  "HALL.B": { mood: ["grave"], at: [540, 960], draw(t, o = {}) {  // 8
    const G = HG.graves("HALL", t, {}), c = D.court("rows", { t, u: o.sit ?? 0.7 }), im = imagined(t, { tear: o.tear ?? 0.6 }), h = hoichi("play", { ...P3(V.HALL.hoichi), t, strength: 0.2 });
    return G.back + veil() + HG.sorted(G, [{ y: 1200, svg: c.back + c.front }]) + im.svg + h.svg + G.front + G.light; } },
  "TUNE.A": { mood: ["grave"], at: [540, 960], draw(t, o = {}) {  // 9
    const G = HG.graves("TUNE.A", t, {}), c = D.court("ring", { t, closer: o.closer ?? 0.4, turn: o.turn ?? 0 }), h = hoichi("tune", { ...P3(V.TUNE.A.hoichi), t, u: 1, head: { expr: "listen" } });
    return G.back + veil() + HG.sorted(G, [{ y: 1545, svg: c.back }, { y: 1600, svg: h.svg }]) + c.front + G.front + G.light; } },
  "TUNE.B": { mood: ["grave"], at: [540, 960], draw(t, o = {}) {  // 12
    const B = V.TUNE.B, G = HG.graves("TUNE.B", t, {}), c = D.court("bow", { t, u: o.u ?? 0.8 }), h = hoichi("press", { ...P3(B.hoichi), t, u: 1, head: { expr: "touched", tear: 0.8 } }), d = D.deadHand("lie", { x: B.hand[0] + 60, y: B.hand[1] - 20, k: 300, ang: 172, side: -1, close: o.close ?? 0.4, t, from: [1130, 1420] });
    return G.back + veil() + G.mid.map((m) => m.svg).join("") + c.back + h.svg + both(d) + c.front + G.front + G.light; } },
  SONG: { mood: ["grave"], at: [540, 1100], draw(t, o = {}) {     // 10
    const G = HG.graves("SONG", t, {}), b = battle(t, { rise: o.rise ?? 1, clear: [540, 1080, 420] }), h = hoichi("play", { x: 540, y: 1080, k: 240, yaw: 10, t, strength: 1, head: { expr: "play" } });
    return G.back + veil() + b.behind + h.svg + b.over + G.light; } },
  DROWN: { mood: ["grave"], at: [540, 900], draw(t, o = {}) {     // 11
    const q = V.DROWN, G = HG.graves("DROWN", t, {}), b = battle(t, { view: "drown", fire: 0 }), w = sink({ x: 280, y: 850, k: 260, yaw: 24, u: o.u ?? 0.2, t }), s = samurai("BUST_SIDE", { x: 800, y: 820, k: 500, yaw: -62, t, lower: o.lower ?? 0.5, head: { expr: "sad" } });
    return G.back + veil() + b.behind + w.back + w.front + both(s) + s.hands + b.over + G.light; } },
  "HUSH.B": { mood: RAIN, at: [470, 1080], draw(t, o = {}) {      // 15B
    const B = V.HUSH.B, l = { x: B.lantern[0], y: B.lantern[1] - 60, r: 560 }, G = HG.graves("HUSH.B", t, { rain: 0.7, lantern: l }), c = D.court("hush", { t, start: o.start ?? 0, every: 0.05, light: { kind: "lamp", from: B.lantern } }), b = boy("lantern", { ...P3(B.boy), t, move: "stand", wet: 1, head: { expr: "scared" }, light: { kind: "lamp", from: B.lantern, a: 1 } });
    return G.back + veil() + G.mid.map((m) => m.svg).join("") + both(c) + b.svg + G.front + G.light; } },
  DRAG: { mood: RAIN, at: [540, 1000], draw(t, o = {}) {          // 16
    const q = V.DRAG, G = HG.graves("DRAG", t, { rain: 0.7, travel: 700 * t, footprints: 1 }), f = T.drag({ ...P3(q.hoichi), t, boyAt: q.boy }), g = D.grasp({ t, hem: o.hem ?? [760, 1330], gets: 3 });
    return G.back + veil() + HG.sorted(G, [{ y: 1500, svg: g.back }, { y: q.feetY, svg: f.svg }]) + g.front + G.front + G.light; } },
  STONE: { mood: ["grave"], at: [550, 1020], draw(t, o = {}) {    // 34
    const q = V.STONE, G = HG.graves("STONE", t, {}), c = D.court("stone", { t }), e = earsOnSilk({ ears: [[425, 1000, 330], [680, 1015, 310]], stoneTop: q.stoneTop, t, glow: o.glow ?? 0.9 });
    return G.back + veil() + both(c) + G.mid.map((m) => m.svg).join("") + e.under + e.over + G.front + G.light; } },
  EAR: { mood: ["grave"], at: [735, 1160], draw(t, o = {}) {      // 35
    const q = V.EAR, G = HG.graves("EAR", t, {}), c = D.court("ear", { t }), s = samurai("KNEEL", { x: 440, y: 800, k: 540, yaw: 62, t, sink: o.sink ?? 1, around: [q.ear[0] + 55, q.ear[1] - 60, 290], head: { expr: "speak", talk: 0.8 } }), e = earsOnSilk({ ears: [q.ear, q.ear2], stoneTop: q.stoneTop, t, tremble: 0.5 });
    return G.back + veil() + both(c) + both(s) + G.mid.map((m) => m.svg).join("") + e.under + s.handsUnder + s.handsOver + e.over + G.front + G.light; } },
};
export function frame(name, t = 1.2, o = {}, cam = {}) {
  const v = VIEW[name]; HO.resetIds(); resetIds(); HO.mood(...v.mood); NOW = o.veil ?? VEIL[name] ?? 0; const g = v.draw(t, o);
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1080 1920" width="1080" height="1920"><defs>${HO.defs()}</defs><g transform="${HP.cam({ z: 1, at: v.at, ...cam })}">${g}</g>${HO.grade()}${HO.vignette()}${HO.grain(3)}</svg>`;
}
const LUM = async (page, sel) => page.evaluate(async (s) => { const im = document.querySelector(s); await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let a = 0, k = 0; for (let i = 0; i < d.length; i += 4) { const l = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; a += l; if (l < 26) k++; } const n = d.length / 4; return [a / n / 2.55, k / n * 100]; }, sel);
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const here = fileURLToPath(new URL(".", import.meta.url)), OUT = process.env.COMBO_OUT ?? "/mnt/project-files/videos/folklore-legend/hoichi/sheets", TMP = "/tmp/ho-C1/"; mkdirSync(OUT, { recursive: true }); mkdirSync(TMP, { recursive: true });
  const list = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(VIEW), { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 0.625 }), pics = [];
  for (const it of list) {
    const [name, js] = it.split("@"), o = js ? JSON.parse(js) : {}, { t = 1.2, ...rest } = o; let s; try { s = frame(name, t, rest); } catch (e) { console.log(name, "ERROR", e.stack.split("\n").slice(0, 4).join(" | ")); continue; }
    writeFileSync(TMP + "f.svg", s); await p.setContent(`<body style="margin:0"><img id="f" width="1080" height="1920" src="data:image/svg+xml;base64,${Buffer.from(s).toString("base64")}">`); const [l, k] = await LUM(p, "#f"), f = await p.screenshot({ type: "jpeg", quality: 88 }), tag = name.replace(".", "") + (js ? "-" + js.replace(/[^\w.]+/g, "") : "");
    writeFileSync(`${OUT}/check-${tag}.jpg`, f); console.log(it.padEnd(14), Math.round(s.length / 1024) + " KB", "lum", l.toFixed(1), "near-black", k.toFixed(0) + " %"); pics.push([`${it} ${l.toFixed(0)}`, f]);
    if (process.env.KEY && /^(SEEN|EAR)$/.test(name)) pics.push(["key", readFileSync(`${here}../design/ref/${name === "SEEN" ? "key-I1" : "key-I7"}-google-v4.jpg`)]);
  }
  const cols = Math.min(pics.length, +(process.env.COLS ?? 8)), w = +(process.env.CELL ?? 140), h = Math.round(w * 16 / 9), q = await b.newPage({ viewport: { width: cols * (w + 4), height: Math.ceil(pics.length / cols) * (h + 4) } });
  await q.setContent(`<body style="margin:0;background:#111;font:12px sans-serif">` + pics.map(([l, f]) => `<div style="float:left;margin:2px;position:relative;width:${w}px;height:${h}px"><img src="data:image/jpeg;base64,${f.toString("base64")}" style="width:100%;height:100%"><b style="position:absolute;left:4px;top:2px;color:#fff;text-shadow:0 0 3px #000">${l}</b></div>`).join("")); await q.screenshot({ path: `${process.env.SHEET ?? OUT + "/check-all.jpg"}`, type: "jpeg", quality: 90 }); await b.close();
}
