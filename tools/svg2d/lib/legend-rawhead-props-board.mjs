// Rawhead small-props proof board (T-B3). Run: node tools/svg2d/lib/legend-rawhead-props-board.mjs  -> out/rawhead/props/{sheet,fall,hands}.jpg + close-*.png
//   sheet.jpg  1200x1200: jug (whole, falling x2, bare mat, whole in the dark), burst x2 + pieces, stub (lit, lean, smoke), brass (lit, lean, hiss x2), bones
//   fall.jpg   the falling stub as 8 frames (53.9 -> 54.5 s, tread 4, tread 2, floor, out at 54.5), cropped to the path
//   hands.jpg  the in-hand proof: jug by the handle, stub by the ring, brass by the shaft, one jug piece (gripTarget -> heldProp, limbs.mjs hand drawn over)
// As a board it exports draw(t) (contactcheck / armcheck / handcheck): 0-0.7 the fall frame, 0.7-1.4 the hands page, 1.4-2.1 the resting page.
import { LK, jug, candleStub, candleBrass, bones, stubFall, GRIPS, PIECES } from "./legend-rawhead-props.mjs";
import { surface } from "./contacts.mjs";
import { gripTarget } from "./contacts.mjs";
import { mittHand } from "./limbs.mjs";
import { mix } from "./legend.mjs";
import { INK } from "./folklore/look.mjs";

export const W = 1080, H = 1920, FPS = 30, DUR = 2.1, HEAD = "";
export const TIMELINE = [{ id: "fall", at: 0, end: 0.7 }, { id: "hands", at: 0.7, end: 1.4 }, { id: "rest", at: 1.4, end: 2.1 }];
const f2 = (v) => Math.round(v * 100) / 100;
const M = () => LK.M;
// a panel: a clipped nested svg (x, y, w, h), a ground colour, a label; body(w, h) draws in panel px
function panel(x, y, w, h, label, bg, body) {
  return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden"><rect width="${w}" height="${h}" fill="${bg}"/>${body(w, h)}<text x="6" y="${h - 6}" font-family="sans-serif" font-size="13" fill="#ffffff" opacity="0.85">${label}</text></svg><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#000" stroke-width="1"/>`;
}
const bgDresser = () => mix(M().dresser, M().crack, 0.55), bgDark = () => mix(M().crack, M().iron, 0.3);
const open = (w, h) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`;

export function sheet(t = 0) {
  let s = open(1200, 1200) + `<rect width="1200" height="1200" fill="#0b0b14"/>`;
  const jugP = (x, st, lab, mood, w = 240, k = 11, by = 270) => { LK.mood(mood); return panel(x, 0, w, 300, lab, bgDresser(), () => jug({ k, x: w / 2, y: by, t, ...st })); };
  s += jugP(0, { id: "j1" }, "jug whole (eve)", -0.35);
  s += jugP(240, { id: "j2", state: "fall", from: [120, 40], to: [120, 250], u: 0.35, x: 0, y: 0 }, "fall u .35", -0.3);
  s += jugP(480, { id: "j3", state: "fall", from: [120, 40], to: [120, 250], u: 0.8, x: 0, y: 0 }, "fall u .8", -0.3);
  s += jugP(720, { id: "j4", state: "bare" }, "bare mat", -0.3, 240, 11, 200);
  s += jugP(960, { id: "j5" }, "whole, dark (th .6)", 0.6);
  const floorP = (x, lab, st, mood = -0.2) => { LK.mood(mood); return panel(x, 300, 400, 300, lab, bgDresser(), (w, h) => { const fl = surface("floor", [0, 250], [w, 250]); return `<rect y="250" width="${w}" height="50" fill="${mix(M().flagJ ?? M().crack, M().dresser, 0.3)}"/>` + jug({ k: 3.8, at: [200, 250 - 8 * 3.8], on: fl, id: "b", ...st }); }); };
  s += floorP(0, "burst u .2", { state: "burst", u: 0.2 }) + floorP(400, "burst u .55", { state: "burst", u: 0.55 }) + floorP(800, "pieces (landed)", { state: "pieces", u: 1 });
  LK.mood(0.55);
  const stubP = (x, lab, st) => panel(x, 600, 200, 300, lab, bgDark(), (w) => candleStub({ k: 12, x: w / 2 + 12, y: 250, t, id: "s" + x, ...st }));
  s += stubP(0, "stub lit", {}) + stubP(200, "stub lean +.8", { state: "lean", lean: 0.8 }) + stubP(400, "stub smoke .3", { state: "smoke", smoke: 0.3 });
  const brP = (x, lab, st) => panel(x, 600, 150, 300, lab, bgDark(), (w) => candleBrass({ k: 7, x: w / 2, y: 280, t, id: "r" + x, ...st }));
  s += brP(600, "brass lit", {}) + brP(750, "brass lean -.8", { state: "lean", lean: -0.8 }) + brP(900, "hiss u .06", { state: "hiss", u: 0.06 }) + brP(1050, "hiss u .4", { state: "hiss", u: 0.4 });
  LK.mood(0.6);
  s += panel(0, 900, 700, 300, "bones + 7 jug pieces + webs", bgDark(), (w) => bones({ k: 6.4, x: w / 2, y: 275, id: "h1" }));
  s += panel(700, 900, 500, 300, "bones close: no pieces, no webs, roll .8", bgDark(), (w) => bones({ k: 11, x: w / 2 + 160, y: 280, id: "h2", pieces: 0, webs: false, roll: 0.8 }));
  return s + `</svg>`;
}

// ---- the fall: stairs in screen px, k 6 (tread going 20 cm, rise 23.6 cm), tread n spans x [X0 - 120 n, X0 - 120 (n-1)], top y = FY - 141.6 n
const KF = 6, X0 = 620, FY = 1750, GO = 20 * KF, RI = 23.6 * KF;
function stairs() {
  const m = M(); let s = `<rect width="${W}" height="${H}" fill="${mix(m.wall, m.crack, 0.5)}"/><rect y="${FY}" width="${W}" height="${H - FY}" fill="${m.flag ?? m.floor}"/><path d="M0,${FY} L${W},${FY}" stroke="${INK}" stroke-width="5"/>`;
  const T = {};
  for (let i = 1; i <= 6; i++) { const x1 = X0 - GO * (i - 1), x0 = x1 - GO, y = FY - RI * i; s += `<rect x="${x0 - 60}" y="${y}" width="${GO + 60}" height="${FY - y}" fill="${mix(m.stair ?? m.beam, m.crack, 0.35)}" stroke="${INK}" stroke-width="3"/><rect x="${x0}" y="${y}" width="${GO}" height="14" fill="${m.stairT ?? m.stair}" stroke="${INK}" stroke-width="3"/>`; T[i] = surface("tread" + i, [x0, y], [x1, y]); }
  return { svg: s, T, floor: surface("floor", [0, FY], [W, FY]) };
}
export function fallFrame(t) {
  LK.mood(0.85); const st = stairs();
  const f = { from: [110, 800], surfaces: [st.T[4], st.T[2], st.floor], xs: [200, 440, 700] };
  return { svg: st.svg + candleStub({ state: "falling", fall: f, t, k: KF * 1.5, id: "fall", t }), t };
}
export function fallSheet() {
  const w = 1200, cw = 300, ch = 430, sc = 0.39; let s = open(1200, 900) + `<rect width="1200" height="900" fill="#0b0b14"/>`;
  for (let i = 0; i < 8; i++) {
    const t = 53.9 + i * 0.62 / 7, F = fallFrame(t);
    s += `<svg x="${(i % 4) * cw}" y="${Math.floor(i / 4) * (ch + 20)}" width="${cw}" height="${ch}" viewBox="0 700 ${cw / sc} ${ch / sc}" overflow="hidden">${F.svg}</svg><text x="${(i % 4) * cw + 6}" y="${Math.floor(i / 4) * (ch + 20) + ch + 14}" font-family="sans-serif" font-size="14" fill="#fff">t ${t.toFixed(2)} ${stubFall({ from: [110, 800], surfaces: [{ a: [0, 0], b: [1, 0], id: "x", k: 1, o: [0, 0] }, { a: [0, 0], b: [1, 0], id: "x", k: 1, o: [0, 0] }, { a: [0, 0], b: [1, 0], id: "x", k: 1, o: [0, 0] }], xs: [0, 0, 0] }, t).phase}</text>`;
  }
  void w; return s + `</svg>`;
}

// ---- hands: wrist from gripTarget, the prop from heldProp, the mitt hand drawn over the prop
export function handsPage(t = 0) {
  LK.mood(0.3); let s = open(1200, 360) + `<rect width="1200" height="360" fill="#0b0b14"/>`;
  const one = (x, lab, call, pose, grip, scale, ang, k) => {
    const hand = gripTarget({ grip, pose, scale, ang }), h = { wrist: { x: hand.x, y: hand.y }, ang, scale, pose };
    return panel(x, 0, 300, 360, lab, bgDark(), () => call(h, k) + mittHand({ hand: h.wrist, ang, scale, pose, skin: "#c98a62", owner: lab, holds: lab }));
  };
  s += one(0, "jug.handle", (h, k) => jug({ id: "hj", k, hand: h, by: "gran.R", t }), "hold", [150, 200], 0.62, -10, 8);
  s += one(300, "stub.ring", (h, k) => candleStub({ id: "hs", k, hand: h, by: "tom.R", t }), "pinch", [150, 240], 0.55, 10, 16);
  s += one(600, "brass.shaft", (h, k) => candleBrass({ id: "hb", k, hand: h, by: "gran.R", t }), "hold", [150, 280], 0.62, 0, 8);
  s += one(900, "jug piece 3", (h, k) => jug({ id: "hp", k, state: "pieces", where: "hand", piece: 3, hand: h, by: "tom.R", t }), "hold", [150, 180], 0.62, 20, 9);
  return s + `</svg>`;
}
export function restPage(t = 0) {
  LK.mood(0.1); let s = open(W, H) + `<rect width="${W}" height="${H}" fill="${bgDark()}"/>`;
  const dr = surface("dresser", [100, 700], [500, 700]), fl = surface("floor", [0, 1500], [W, 1500]), led = surface("ledge", [600, 1100], [1000, 1100]);
  s += jug({ id: "rj", k: 12, on: dr, x: 300 }) + candleBrass({ id: "rb", k: 12, on: led, x: 800, t }) + candleStub({ id: "rs", k: 12, on: fl, x: 300, t }) + bones({ id: "rh", k: 8, on: fl, x: 760, pieces: 7 });
  s += jug({ id: "rp", state: "burst", u: 1, at: [300, 1480], on: fl, k: 5 });
  return s + `</svg>`;
}
export function draw(t) { return t < 0.7 ? open(W, H) + fallFrame(53.9 + t * 0.9).svg + `</svg>` : t < 1.4 ? handsPage(t) : restPage(t); }

// ---- run: render the stills with playwright
async function main() {
  const { createRequire } = await import("node:module"), { mkdirSync, writeFileSync } = await import("node:fs"), { execFileSync } = await import("node:child_process");
  const { chromium } = createRequire(import.meta.url)("playwright"), dir = "out/rawhead/props"; mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(), shot = async (svg, w, h, name) => { const p = await b.newPage({ viewport: { width: w, height: h } }); await p.setContent(`<html><body style="margin:0;background:#000">${svg}</body></html>`); await p.screenshot({ path: `${dir}/${name}.png` }); await p.close(); if (name !== "x") try { execFileSync("convert", [`${dir}/${name}.png`, "-quality", "88", `${dir}/${name}.jpg`]); } catch { /* png stays */ } };
  await shot(sheet(0.3), 1200, 1200, "sheet"); await shot(fallSheet(), 1200, 900, "fall"); await shot(handsPage(0.3), 1200, 360, "hands");
  const close = (name, k, body, mood, bg) => { LK.mood(mood); return open(1080, 1080) + `<rect width="1080" height="1080" fill="${bg()}"/>` + body(k) + `</svg>`; };
  await shot(close("jug", 36, (k) => jug({ id: "cj", k, x: 540, y: 960 }), -0.35, bgDresser), 1080, 1080, "close-jug");
  await shot(close("stub", 80, (k) => candleStub({ id: "cs", k, x: 560, y: 960, t: 0.3 }), 0.5, bgDark), 1080, 1080, "close-stub");
  await shot(close("brass", 28, (k) => candleBrass({ id: "cb", k, x: 540, y: 1030, t: 0.3 }), 0.5, bgDark), 1080, 1080, "close-brass");
  await shot(close("bones", 10, (k) => bones({ id: "cn", k, x: 540, y: 700 }), 0.6, bgDark), 1080, 1080, "close-bones");
  await b.close(); void writeFileSync; void GRIPS; void PIECES; console.log("props board: wrote", dir);
}
if (process.argv[1] && import.meta.url === new URL("file://" + process.argv[1]).href) await main();
