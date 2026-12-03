// Lake Bodom PEOPLE design sheets (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-PEOPLE.md; lib tools/svg2d/lib/crime-bodom-people.mjs).
// BOSHEET=people | people-b | faces | killer | frame0 | motion | phone   (one still per sheet: --stills 0.5)
//   BOSHEET=people node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-people-sheet.mjs out/bodom/design/raw/people-sheet.mp4 --stills 0.5 --dir out/bodom/design/raw
// Deterministic: clip time only. Labels on the margin only.
import * as B from "../lib/crime-bodom-people.mjs";
const MODE = process.env.BOSHEET || "people";
const SZ = { people: [2000, 3000], "people-b": [3400, 3000], strip: [3040, 760], faces: [3000, 2300], killer: [3000, 2000], frame0: [1080, 1920], motion: [3000, 2900], phone: [1440, 1280] };
export const [W, H] = SZ[MODE] || [3000, 2000];
export const FPS = 30, DUR = 1;
let BODY = "";
const wrap = (b, bg = "#e8dcc4") => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${b}</svg>`;
const at = (s, x, y, k = 1, r = 0) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${k})">${s}</g>`;
const lab = (t, x, y, sz = 26, fill = "#3a2a2a") => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" fill="${fill}">${t}</text>`;
const fl = (x, y, w = 110) => `<ellipse cx="${x}" cy="${y + 4}" rx="${w}" ry="${w * 0.1}" fill="#3a2a2a" opacity="0.22"/>`;
const hk = (id, hpx) => hpx / B.headPx(id);
const e0 = { blink: 0 };
B.setTime(1.0);
const rowFig = (id, y, hpx, o = {}, x0 = 0) => { const k = hk(id, hpx), poses = Object.keys(B.POSES[id]); let s = "";
  const v = [{ q: 0 }, { q: 0.7 }, { side: 1 }, { back: true }], dx = 2.8 * hpx;
  v.forEach((vv, i) => { const x = x0 + 120 + i * dx; s += fl(x, y, 0.8 * hpx) + at(B.cast(id, { k, e: e0, ...o, ...vv }), x, y, k); });
  poses.slice(0, 3).forEach((p, i) => { const x = x0 + 120 + (4 + i) * dx + 20; s += fl(x, y, 0.9 * hpx) + at(B.cast(id, { k, pose: p, e: e0, ...o }), x, y, k) + lab(p, x - 60, y + 36, 22); });
  return s + lab(id + (o.variant ? " (" + o.variant + ")" : ""), x0 + 20, y - B.H(id) * k - 14, 28); };
if (MODE === "people") { let s = ""; ["nils", "maila", "seppo", "anja"].forEach((id, i) => { s += rowFig(id, 700 + i * 750, 100); }); BODY = wrap(s + lab("front / true 3/4 / profile / back, then 3 acting poses (head 100 px)", 20, 40, 28)); }
if (MODE === "people-b") { let s = ""; [["carpenter"], ["p1"], ["p2"], ["boy1"], ["boy2"], ["nils", { variant: "tent" }], ["nils", { variant: "hospital" }], ["nils", { variant: "old62suit" }], ["judge1"], ["judge2"], ["judge3"], ["conscript"], ["on1"], ["on4"]].forEach(([id, o], i) => { const col = i % 2, row = Math.floor(i / 2); s += rowFig(id, 400 + row * 420, 64, o || {}, col * 1700); }); BODY = wrap(s + lab("side cast + Nils variants: tent / hospital / 62 (head 64 px)", 20, 30, 26)); }
if (MODE === "faces") { const items = [["nils", "rest"], ["nils", "laugh"], ["nils", "asleep"], ["nils", "window"], ["nils", "remember"], ["nils", "speak"], ["nils", "shut"], ["maila", "rest"], ["maila", "laugh"], ["maila", "asleep"], ["seppo", "rest half smile"], ["seppo", "call"], ["seppo", "laugh"], ["seppo", "asleep"], ["anja", "laugh"], ["anja", "asleep"], ["anja", "eyes open"], ["anja", "shock"], ["carpenter", "shock"], ["boy1", "shock"], ["boy2", "look"]];
  let s = ""; const cell = (id, l, e, x, y, o = {}) => at(B.face(id, { blink: 0, turn: 0.3, ...e }, { px: 400, ...o }), x, y + 160) + lab(`${id}${o.variant ? " " + o.variant : ""}: ${l}`, x - 160, y + 340, 24);
  items.forEach(([id, l], i) => { const e = B.FACES[id].find((f) => f[0] === l)[1]; s += cell(id, l, e, 220 + (i % 7) * 410, 200 + Math.floor(i / 7) * 560); });
  s += cell("nils", "hospital remember", { shock: 0.5, brow: 0.6, lid: 0, look: [0, -0.3], mouth: "line", turn: 0.3 }, 220, 1800, { variant: "hospital" }) + cell("nils", "hospital window", { lid: 0.3, look: [-0.8, 0], mouth: "line", turn: 0.3 }, 630, 1800, { variant: "hospital" }) + cell("nils", "62 cuffed", { lid: 0.4, look: [0, 0.2], mouth: "line", turn: 0.3 }, 1040, 1800, { variant: "old62suit" }) + cell("nils", "62 bowed", { blink: 1, pitch: 14 }, 1450, 1800, { variant: "old62suit" })
    + at(B.K5({ push: 0 }), 2250, 2150, 0.5) + lab("K5 memory figure", 2080, 2150, 24); BODY = wrap(s, "#e0d4bc"); }
if (MODE === "killer") { let s = "";
  [[0, "still"], [0.35, "lean-in"], [1.4, "push 1.4 s"]].forEach(([t, l], i) => { const x = 60 + i * 520; s += `<rect x="${x}" y="40" width="500" height="940" fill="#c4d3e0"/><svg x="${x}" y="40" width="500" height="940" viewBox="-250 -820 500 840"><g>${B.K1({ t, scale: 0.9 })}</g></svg>` + lab("K1 " + l, x + 10, 1010, 24); });
  s += `<rect x="1620" y="40" width="500" height="940" fill="#c4d3e0"/><svg x="1620" y="40" width="500" height="940" viewBox="-250 -820 500 840">${B.K1({ t: 0, armUp: 0.95, noBlade: true, scale: 0.9 })}</svg>` + lab("K1 arm up (shot 16)", 1630, 1010, 24);
  [0, 0.3, 0.6, 0.9].forEach((p, i) => { s += at(B.K2({ phase: p }), 200 + i * 360, 1900, 0.5) + lab("K2 phase " + p, 120 + i * 360, 1960, 22); });
  s += `<svg x="1500" y="1100" width="500" height="800" viewBox="0 0 500 800">${B.K3({ t: 0.7, x: 250, y: 500, W: 500, H: 800 })}</svg>` + lab("K3 glove", 1500, 1810, 20);
  s += at(B.K4({ t: 0 }), 2200, 1150, 0.8) + at(B.K5({ push: 0 }), 2500, 1100, 0.7) + at(B.K5({ push: 1 }), 2700, 1100, 0.7) + at(B.K5({ push: 0 }), 2900, 1100, 0.2) + at(B.K6({ px: 340 }), 2400, 1940, 1) + at(B.cast("nils", { k: 0.45, e: e0, pose: "rest" }), 2650, 1940, 0.45) + lab("K4 / K5 820+273 / K6 340 beside Nils (same scale)", 2000, 1990, 20);
  BODY = wrap(s); }
if (MODE === "motion") { let s = ""; for (let m = 1; m <= 11; m++) { const i = m - 1, col = i % 2, row = Math.floor(i / 2), ox = col * 1500, oy = row * 480; B.setTime(0.5);
    for (let f = 0; f < 8; f++) s += at(B.M[m](f / 7), ox + 90 + f * 175, oy + 440, 0.22);
    s += lab(`M${m} ${B.MOVES[m].name} (${B.MOVES[m].dur}s, ${B.MOVES[m].who}) 8 frames`, ox + 10, oy + 30, 22) + `<line x1="${ox}" x2="${ox + 1480}" y1="${oy + 442}" y2="${oy + 442}" stroke="#8a7a6a"/>`; }
  BODY = wrap(s); }
const FRAME = (t, k = 0.85) => { B.setTime(t); const bg = `<rect width="1080" height="1920" fill="#6f87a3"/><path d="M0,0 L1080,0 L1080,900 L0,700Z" fill="#c4d3e0"/><path d="M0,700 L1080,900 L1080,1920 L0,1920Z" fill="#8a9fb5"/>`;
  return bg + `<g transform="translate(540,0)"><svg x="-540" y="0" width="1080" height="1000" viewBox="-540 -1000 1080 1000" overflow="hidden"><g transform="translate(0,-60)">${B.K1({ t, scale: 1.0, canvas: "#c4d3e0" })}</g></svg></g>` + `<g transform="translate(150,1100) scale(1)">${B.sleepRow({ t, k })}</g>`; };
if (MODE === "frame0") BODY = null;
if (MODE === "strip") { let s = ""; for (let f = 0; f < 31; f++) { const t = f / 12, x = (f % 16) * 190, y = Math.floor(f / 16) * 380; s += `<svg x="${x}" y="${y}" width="190" height="340" viewBox="0 0 1080 1920">${FRAME(t)}</svg>` + lab(t.toFixed(2), x + 4, y + 360, 16); } BODY = wrap(s + lab("shot 1, 0-2.5 s at 12 fps (lean-in 0.30 s)", 20, 750, 18)); }
if (MODE === "phone") { const sil = (s) => B.silhouette(s, "#101216"); const tile = (i, body) => { const x = (i % 4) * 360, y = Math.floor(i / 4) * 640; return `<svg x="${x}" y="${y}" width="360" height="640" viewBox="0 0 360 640"><rect width="360" height="640" fill="#c8d0d8"/>${body}</svg>`; };
  const f = (id, o, hp, cy) => { const k = hp / B.headPx(id); return `<g transform="translate(180,${cy}) scale(${k})">${sil(B.cast(id, { k, ...o }))}</g>`; };
  let s = tile(0, `<g transform="scale(0.333)">${sil(FRAME(0.5))}</g>`) + tile(1, `<g transform="translate(180,560) scale(0.5)">${sil(B.K4({ t: 0.3 }))}</g>`) + tile(2, f("nils", { q: 0.7 }, 60, 560)) + tile(3, f("seppo", { q: 0.7 }, 60, 560)) + tile(4, f("anja", { q: 0.7 }, 60, 560)) + tile(5, f("carpenter", { q: 0.6 }, 60, 560)) + tile(6, `<g transform="translate(180,600) scale(0.45)">${B.K5({ push: 0 })}</g>`) + tile(7, `<g transform="translate(180,420)">${sil(B.K6({ px: 340 }))}</g>`)
    + tile(8, f("maila", { q: 0.7 }, 60, 560)) + tile(9, `<g transform="translate(180,560) scale(0.3)">${sil(B.M[2](0.3))}</g>`) + tile(10, `<g transform="translate(180,500) scale(0.4)">${sil(B.K2({ phase: 0.3 }))}</g>`) + tile(11, `<g transform="translate(180,300) scale(0.8)">${sil(B.K3({ t: 0.7, x: 200, y: 300, W: 360, H: 640 }))}</g>`);
  BODY = wrap(s, "#888"); }
export function draw(t) { return MODE === "frame0" ? FRAME(t) : BODY; }
export const TIMELINE = [{ id: MODE, at: 0, end: 0.99 }];
export const probe = () => null;
