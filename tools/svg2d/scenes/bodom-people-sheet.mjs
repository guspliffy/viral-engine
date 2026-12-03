// Lake Bodom PEOPLE design sheets (builder, 3 Dec 2026; spec storyboards/series/crime/bodom/DESIGN-PEOPLE.md; lib tools/svg2d/lib/crime-bodom-people.mjs).
// BOSHEET=people | people-b | faces | killer | frame0 | strip | motion | phone | feet | strips   (one still per sheet: --stills 0.5)
//   BOSHEET=people node tools/svg2d/render.mjs tools/svg2d/scenes/bodom-people-sheet.mjs out/bodom/design/raw/people-sheet.mp4 --stills 0.5 --dir out/bodom/design/raw
// Deterministic: clip time only. Labels on the margin only.
import * as B from "../lib/crime-bodom-people.mjs";
import { surface } from "../lib/contacts.mjs";
const MODE = process.env.BOSHEET || "people";
const SZ = { poses: [3300, 1440], people: [2300, 3000], "people-b": [3400, 3000], strip: [3040, 760], faces: [3000, 2300], killer: [3000, 2000], frame0: [1080, 1920], motion: [3000, 2900], phone: [1440, 1280], feet: [2400, 1500], strips: [3000, 3000] };
export const [W, H] = SZ[MODE] || [3000, 2000];
export const FPS = 30, DUR = 1;
let BODY = "", TT = 0;
const wrap = (b, bg = "#e8dcc4") => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${b}</svg>`;
const at = (s, x, y, k = 1, r = 0) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${k})">${s}</g>`;
const lab = (t, x, y, sz = 26, fill = "#3a2a2a") => `<text x="${x}" y="${y}" font-family="DejaVu Sans, sans-serif" font-size="${sz}" fill="${fill}">${t}</text>`;
const fl = (x, y, w = 110) => `<ellipse cx="${x}" cy="${y + 4}" rx="${w}" ry="${w * 0.1}" fill="#3a2a2a" opacity="0.22"/>`;
const hk = (id, hpx) => hpx / B.headPx(id);
const e0 = { blink: 0 };
const rowFig = (id, y, hpx, o = {}, x0 = 0) => { const k = hk(id, hpx), poses = Object.keys(B.POSES[id]); let s = "";
  const v = [{ q: 0 }, { q: 0.7 }, { side: 1 }, { back: true }], dx = 2.8 * hpx;
  v.forEach((vv, i) => { const x = x0 + 120 + i * dx; s += fl(x, y, 0.8 * hpx) + (vv.side && !o.variant ? at(B.rig(id, { ...B.POSE.stand, x: 0, y: -0.51 * B.H(id) }, { k, at: [x, y], ground: true }), x, y, k) : at(B.cast(id, { k, e: e0, ...o, ...vv }), x, y, k)); });
  if (id === "nils" && !o.variant) { const x = x0 + 120 + 7 * dx + 20; s += fl(x, y, 0.9 * hpx) + at(B.cast("nils", { k, variant: "helmet", q: 0.7, e: { ...e0, look: [0.3, 0] } }), x, y, k) + lab("helmet + goggles (7-8)", x - 90, y + 36, 22); }
  poses.slice(0, 3).forEach((p, i) => { const x = x0 + 120 + (4 + i) * dx + 20; s += fl(x, y, 0.9 * hpx) + at(B.cast(id, { k, pose: p, e: e0, ...o }), x, y, k) + lab(p, x - 60, y + 36, 22); });
  return s + lab(id + (o.variant ? " (" + o.variant + ")" : ""), x0 + 20, y - B.H(id) * k - 14, 28); };
const build = () => { BODY = ""; B.setTime(1.0);
if (MODE === "people") { let s = ""; ["nils", "maila", "seppo", "anja"].forEach((id, i) => { s += rowFig(id, 700 + i * 750, 100); }); BODY = wrap(s + lab("front / true 3/4 / profile / back, then 3 acting poses (head 100 px)", 20, 40, 28)); }
if (MODE === "people-b") { let s = ""; [["carpenter"], ["p1"], ["p2"], ["boy1"], ["boy2"], ["nils", { variant: "tent" }], ["nils", { variant: "hospital" }], ["nils", { variant: "old62suit" }], ["judge1"], ["judge2"], ["judge3"], ["conscript"], ["on1"], ["on4"]].forEach(([id, o], i) => { const col = i % 2, row = Math.floor(i / 2); s += rowFig(id, 400 + row * 420, 64, o || {}, col * 1700); }); BODY = wrap(s + lab("side cast + Nils variants: tent / hospital / 62 (head 64 px)", 20, 30, 26)); }
if (MODE === "faces") { const items = [["nils", "rest"], ["nils", "laugh"], ["nils", "asleep"], ["nils", "window"], ["nils", "remember"], ["nils", "speak"], ["nils", "shut"], ["maila", "rest"], ["maila", "laugh"], ["maila", "asleep"], ["seppo", "rest half smile"], ["seppo", "call"], ["seppo", "laugh"], ["seppo", "asleep"], ["anja", "laugh"], ["anja", "asleep"], ["anja", "eyes open"], ["anja", "shock"], ["carpenter", "shock"], ["boy1", "shock"], ["boy2", "look"]];
  let s = ""; const cell = (id, l, e, x, y, o = {}) => at(B.face(id, { blink: 0, turn: 0.3, ...e }, { px: 400, ...o }), x, y + 160) + lab(`${id}${o.variant ? " " + o.variant : ""}: ${l}`, x - 160, y + 340, 24);
  items.forEach(([id, l], i) => { const e = B.FACES[id].find((f) => f[0] === l)[1]; s += cell(id, l, e, 220 + (i % 7) * 410, 200 + Math.floor(i / 7) * 560); });
  s += cell("nils", "hospital remember", { shock: 0.5, brow: 0.6, lid: 0, look: [0, -0.3], mouth: "line", turn: 0.3 }, 220, 1800, { variant: "hospital" }) + cell("nils", "hospital window", { lid: 0.3, look: [-0.8, 0], mouth: "line", turn: 0.3 }, 630, 1800, { variant: "hospital" }) + cell("nils", "62 cuffed", { lid: 0.4, look: [0, 0.2], mouth: "line", turn: 0.3 }, 1040, 1800, { variant: "old62suit" }) + cell("nils", "62 bowed", { blink: 1, pitch: 14 }, 1450, 1800, { variant: "old62suit" })
    + `<rect x="1960" y="1660" width="560" height="560" fill="#1a2230"/>` + at(B.K5({ px: 520 }), 2240, 2200) + lab("K5 memory figure", 1960, 2250, 24); BODY = wrap(s, "#e0d4bc"); }
if (MODE === "killer") { let s = ""; const kc = (x, w = 560) => `<rect x="${x}" y="40" width="${w}" height="520" fill="#c4d3e0"/>`, k1 = (x, body) => `<svg x="${x}" y="40" width="560" height="520" viewBox="-230 -560 760 705">${body}</svg>`;
  [[0, "still"], [0.35, "lean-in"], [1.4, "push 1.4 s"]].forEach(([t, l], i) => { const x = 40 + i * 590; s += kc(x) + k1(x, B.K1({ t, scale: 0.62 })) + lab("K1 " + l, x + 10, 590, 24); });
  s += kc(1810) + k1(1810, B.K1({ t: 0, armUp: 0.95, noBlade: true, scale: 0.62 })) + lab("K1 arm up (shot 16)", 1820, 590, 24);
  s += `<rect x="2400" y="40" width="560" height="520" fill="#f4f4f0"/>` + k1(2400, B.silhouette(B.K1({ t: 1.4, scale: 0.62 }), "#101216")) + lab("K1 black-filled: kneeling man, knife arm", 2400, 590, 22);
  // one man: K4 / K5 / K6 at ONE scale (standing height 560 px), colour then black-filled
  const kH = 560, one = (x0, f) => at(f(B.K4({ t: 0, px: Math.round(kH * 668 / 813) })), x0 + 160, 1240) + at(f(B.K5({ px: kH, mist: false })), x0 + 640, 1240) + at(f(B.K6({ px: kH })), x0 + 980, 1240, kH / B.H("killer"));
  s += `<rect x="40" y="620" width="1250" height="660" fill="#c4d3e0"/>` + one(40, (v) => v) + lab("K4 (bent, at the tent) / K5 (front, memory) / K6 (back, blond) at ONE scale: standing 560 px", 40, 1310, 22);
  s += `<rect x="1320" y="620" width="1250" height="660" fill="#f4f4f0"/>` + one(1320, (v) => B.silhouette(v, "#101216")) + lab("the same three black-filled: one man", 1320, 1310, 22);
  s += `<rect x="2600" y="620" width="360" height="660" fill="#1a2230"/>` + at(B.K5({ px: 273 }), 2780, 1180) + lab("K5 at 273 px, mist", 2610, 1310, 22);
  [0, 0.3, 0.6, 0.9].forEach((p, i) => { s += at(B.K2({ phase: p }), 260 + i * 300, 1880, 0.5) + lab("K2 " + p + " " + ["heel strike, toe up 20", "flat", "heel peeled 30", "swing"][i], 110 + i * 300, 1950, 20); });
  s += `<svg x="1420" y="1340" width="500" height="600" viewBox="0 200 500 600">${B.K3({ t: 0.7, x: 250, y: 500, W: 500, H: 800 })}</svg>` + lab("K3 pinch (330 px)", 1440, 1960, 22);
  s += `<svg x="1960" y="1340" width="500" height="600" viewBox="0 200 500 600">${B.K3({ t: 2.0, x: 250, y: 500, W: 500, H: 800 })}</svg>` + lab("K3 grip", 1980, 1960, 22);
  BODY = wrap(s); }
if (MODE === "poses") { let s = ""; const kk = 0.55, Hn = B.H("nils"), seat = (x, y, hgt, w = 0.24, k = kk, lab_ = "seat (SETS)") => `<rect x="${x - w * Hn * k / 2}" y="${y - hgt * Hn * k}" width="${w * Hn * k}" height="${hgt * Hn * k}" fill="#b9b9b9" stroke="#6f6f6f" stroke-width="3" stroke-dasharray="10 6"/>` + lab(lab_, x - 50, y - hgt * Hn * k / 2, 16, "#555");
  // T8 (P1): 7 columns x 2 rows; seated poses sit on a seat placeholder (0.45 m), the rider + pillion on the bike placeholder (one cell, two columns)
  const R1 = (id, J, o = {}, x, y) => `<g transform="translate(${x},${y}) scale(${kk})">${B.rig(id, { ...J, x: 0, y: J.y ?? -0.51 * B.H(id) }, { k: kk, at: [x, y], ground: true, ...o })}</g>`;
  const cells = [["nils", "stand", B.POSE.stand], ["carpenter", "walk 0.0", B.POSE.walk(0)], ["carpenter", "walk 0.25", B.POSE.walk(0.25)], ["judge2", "seated (6, 31)", B.POSE.seated, {}, 0.253], ["nils", "62 cuffed, bowed (30, 31)", B.POSE.cuffedBow, { variant: "old62suit" }, 0.253],
    ["conscript", "kneel (M9, K1)", B.POSE.kneel], ["boy1", "prone on elbows (32, 34)", B.POSE.prone], [null, "BIKE"], null, ["nils", "lie-side (3, 21)", B.POSE.lieSide, { variant: "tent", bare: 1 }], ["nils", "M8 start: on the elbow", B.POSE.elbow, { variant: "tent" }], ["nils", "M8 end: on his back", B.POSE.lieBack, { variant: "tent" }], ["boy1", "PRONE"]];
  cells.forEach((c, i) => { if (!c) return; const [id, l, J, o = {}, sh] = c, x = 230 + (i % 7) * 470, y = 640 + Math.floor(i / 7) * 680;
    surface("floor" + i, [x - 220, y], [x + 220 + (l === "BIKE" ? 470 : 0), y]);
    s += `<line x1="${x - 220}" x2="${x + 220 + (l === "BIKE" ? 470 : 0)}" y1="${y}" y2="${y}" stroke="#8a7a6a" stroke-width="3"/>`;
    if (l === "BIKE") { const bx = x + 235; s += `<g transform="translate(${bx},${y}) scale(${kk})">${B.bikePH({ Hb: Hn, at: [bx, y], k: kk })}</g>` + R1("nils", B.POSE.astride, { on: "floor" + i }, bx, y) + R1("maila", B.POSE.pillion, {}, bx, y) + lab("nils astride + maila pillion (7): saddle + pad contact, hands on bars / at his waist", x - 200, y + 40, 22); return; }
    if (l === "PRONE") { s += `<g transform="translate(${x},${y - 6}) scale(${kk * 1.3})">${B.proneFeet(id, { at: [x, y], on: "floor" + i })}</g>` + lab("boy1: prone (32) from the feet, boot soles", x - 200, y + 40, 22); return; }
    if (sh) s += seat(x + 0.0 * Hn * kk, y, sh);
    s += R1(id, J, { on: "floor" + i, ...o }, x, y) + lab(id + ": " + l, x - 200, y + 40, 22); });
  BODY = wrap(s + lab("P1 jointed poses (bones constant, joints bend; seats + bike are SETS placeholders at spec size; feet planted, contact shadows)", 20, 40, 28)); }
if (MODE === "motion") { let s = ""; for (let m = 1; m <= 11; m++) { const i = m - 1, col = i % 2, row = Math.floor(i / 2), ox = col * 1500, oy = row * 480; B.setTime(0.5);
    for (let f = 0; f < 8; f++) s += at(B.M[m](f / 7), ox + 90 + f * 175, oy + 440, 0.22);
    s += lab(`M${m} ${B.MOVES[m].name} (${B.MOVES[m].dur}s, ${B.MOVES[m].who}) 8 frames`, ox + 10, oy + 30, 22) + `<line x1="${ox}" x2="${ox + 1480}" y1="${oy + 442}" y2="${oy + 442}" stroke="#8a7a6a"/>`; }
  BODY = wrap(s); }
// shot 1 frame 0 (DESIGN-SETS 5: Nils head ~205 px at (240,1390), Maila ~150 px at (560,1235), tip at (600,910); lake-side wall at the top-right)
const SLP = [["maila", 600, 1235, 150, 0], ["nils", 290, 1390, 205, 0], ["seppo", 20, 1555, 225, 1], ["anja", -95, 1715, 245, 1]];
const FRAME = (t) => { B.setTime(t); const ez = (u) => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  let s = `<defs><radialGradient id="hot" cx="0.72" cy="0.3" r="0.55"><stop offset="0" stop-color="#f6f0e0"/><stop offset="0.5" stop-color="#e8eefa"/><stop offset="1" stop-color="#dfe8f6"/></radialGradient></defs>`
    + `<rect width="1080" height="1920" fill="#9db8e0"/><path d="M0,0 L1080,0 L1080,1090 L0,1030Z" fill="url(#hot)"/><path d="M0,1030 L1080,1090 L1080,1920 L0,1920Z" fill="#3e5078"/><path d="M0,1030 L1080,1090" stroke="#b8c8e0" stroke-width="14"/><path d="M0,-10 L1080,-10" stroke="#b8c8e0" stroke-width="30"/><path d="M0,520 L1080,545" stroke="#b8c8e0" stroke-width="10" opacity="0.7"/>`;
  s += `<clipPath id="cv"><path d="M0,0 L1080,0 L1080,1090 L0,1030Z"/></clipPath><g clip-path="url(#cv)"><g transform="translate(829,1364)">${B.K1({ t, scale: 0.95, canvas: "#8a96d8" })}</g></g>`;
  const bl = t < 0.4 ? 0 : t < 1.0 ? 160 * ez((t - 0.4) / 0.6) : t < 1.8 ? 160 + 70 * ez((t - 1.0) / 0.8) : 230, dim = t >= 0.3 && t < 0.4 ? `<ellipse cx="600" cy="912" rx="16" ry="9" fill="#5a6aa8" opacity="${(0.4 * ez((t - 0.3) / 0.1)).toFixed(2)}"/>` : "";
  s += dim + (bl > 0 ? `<path d="M587,908 L613,908 L609,${910 + bl - 22} L601,${910 + bl} Z" fill="#c9d3d8" stroke="#2c1c18" stroke-width="3" stroke-linejoin="round"/><path d="M587,908 L596,908 L598,${910 + bl - 10} L601,${910 + bl}Z" fill="#eef2f4"/>${t > 1.0 && t < 1.25 ? `<rect x="598" y="${(920 + bl * ez((t - 1.0) / 0.25) * 0.8).toFixed(0)}" width="5" height="24" fill="#fff"/>` : ""}` : "");
  for (const [id, x, y, hp, away] of SLP) { const k = hp / B.headPx(id), hh = B.headPx(id) / 2.05; s += `<g transform="translate(${x},${y + hh * k}) scale(${k})">${B.sleeper(id, { t, k, wk: 0.6, away })}</g>`; }
  return s; };
if (MODE === "frame0") BODY = wrap(FRAME(TT));
if (MODE === "strip") { let s = ""; for (let f = 0; f < 31; f++) { const t = f / 12, x = (f % 16) * 190, y = Math.floor(f / 16) * 380; s += `<svg x="${x}" y="${y}" width="190" height="340" viewBox="0 0 1080 1920">${FRAME(t)}</svg>` + lab(t.toFixed(2), x + 4, y + 360, 16); } BODY = wrap(s + lab("shot 1, 0-2.5 s at 12 fps (lean-in 0.30 s)", 20, 750, 18)); }
if (MODE === "phone") { const sil = (s) => B.silhouette(s, "#101216"); const tile = (i, body) => { const x = (i % 4) * 360, y = Math.floor(i / 4) * 640; return `<svg x="${x}" y="${y}" width="360" height="640" viewBox="0 0 360 640"><rect width="360" height="640" fill="#c8d0d8"/>${body}</svg>`; };
  const f = (id, o, hp, cy) => { const k = hp / B.headPx(id); return `<g transform="translate(180,${cy}) scale(${k})">${sil(B.cast(id, { k, ...o }))}</g>`; };
  let s = tile(0, `<g transform="scale(0.333)">${sil(FRAME(0.5))}</g>`) + tile(1, `<g transform="translate(180,560) scale(0.5)">${sil(B.K4({ t: 0.3 }))}</g>`) + tile(2, f("nils", { q: 0.7 }, 60, 560)) + tile(3, f("seppo", { q: 0.7 }, 60, 560)) + tile(4, f("anja", { q: 0.7 }, 60, 560)) + tile(5, f("carpenter", { q: 0.6 }, 60, 560)) + tile(6, `<g transform="translate(180,600) scale(0.45)">${B.K5({ push: 0 })}</g>`) + tile(7, `<g transform="translate(180,420)">${sil(B.K6({ px: 340 }))}</g>`)
    + tile(8, f("maila", { q: 0.7 }, 60, 560)) + tile(9, `<g transform="translate(180,560) scale(0.3)">${sil(B.M[2](0.3))}</g>`) + tile(10, `<g transform="translate(180,500) scale(0.4)">${sil(B.K2({ phase: 0.3 }))}</g>`) + tile(11, `<g transform="translate(180,300) scale(0.8)">${sil(B.K3({ t: 0.7, x: 200, y: 300, W: 360, H: 640 }))}</g>`);
  BODY = wrap(s, "#888"); }

if (MODE === "feet") { let s = ""; const bk = "#e8dcc4", F = (o, x, y, l) => at(B.foot({ H: 1710, ...o }), x, y) + lab(l, x - 100, y + 50, 24);
  [["top", {}], ["top curl 15", { curl: 15 }], ["top curl 30", { curl: 30 }], ["side", { view: "side" }], ["sole", { view: "sole" }]].forEach(([l, o], i) => { s += F(o, 220 + i * 420, 420, "bare " + l + " (260 px)"); });
  [["top (shot 5 start 180 px)", {}], ["top (shot 5 end 260 px)", {}]].forEach(([l, o], i) => { s += at(B.foot({ H: 1710 * (i ? 1 : 0.69), ...o }), 220 + i * 420, 1000, 1) + lab(l, 120 + i * 420, 1050, 22); });
  s += at(B.foot({ H: 1710, view: "top" }), 1200, 1000, 0.45) + lab("shot 3 / 21: 117 px (small)", 1100, 1050, 22);
  [["old man 62: shoe + sock + ankle, top (shot 6, same spots and angle as the bare feet)", 0, 1900], [" side", 1, 2250]].forEach(([l, v], i) => { s += at(B.shoe({ H: 1710, view: v ? "side" : "top" }), 1500 + i * 450, 1000) + lab(v ? "side" : "old man 62 top: black shoe, grey sock, 60 px ankle", 1400 + i * 450, 1090, 22); });
  BODY = wrap(s + lab("feet: bare (Nils, 3 / 5 / 21) and the old man (6), 260 px unless noted", 20, 40, 28), bk); }
if (MODE === "strips") { let s = ""; const N = 9, CW = 330, T = (i) => (i / (N - 1)) * 1.5, row = (r, title, fn) => { s += lab(title, 10, r * 420 + 24, 22); for (let i = 0; i < N; i++) { B.setTime(T(i)); s += `<g transform="translate(${i * CW + CW / 2},${r * 420 + 400})">${fn(T(i), i)}</g>` + lab(T(i).toFixed(2), i * CW + 6, r * 420 + 410, 14); } };
  const S = (k) => `scale(${k})`, e0_ = { blink: 0 };
  row(0, "shot 3: Nils lying on the tent, left hand curls at 1.0-1.3 and 1.7 (body 640 px long)", (t) => { const cur = (t > 1.0 && t < 1.3) || t > 1.7; return `<g transform="translate(150,-40) rotate(-86) ${S(0.42)}">${B.cast("nils", { variant: "tent", k: 0.42, q: 0.6, e: { blink: 1, mouth: "sleep" }, arms: [{ fk: [20, 150, 1, 1], pose: cur ? "grip" : "open" }, "down"] })}</g>`; });
  row(1, "shot 16: Anja asleep to 1.0; 1.0-1.15 eyes open; 1.3 irises up; 1.5 shock 0.6 (head 420 -> 150 here)", (t) => `<g transform="translate(0,-130)">${B.face("anja", t < 1.0 ? { blink: 1, mouth: "sleep", turn: 0.3 } : t < 1.3 ? { lid: 0, look: [0, 0], mouth: "line", turn: 0.3 } : t < 1.5 ? { lid: 0, look: [0.3, -0.7], mouth: "line", turn: 0.3 } : { shock: 0.6, brow: 0.6, mouth: "line", look: [0.3, -0.7], turn: 0.3 }, { px: 250 })}</g>`);
  row(2, "shot 20: carpenter, 4 steps, stops DEAD at 1.3, head forward + shock at 1.5", (t) => `<g transform="translate(0,-20) ${S(0.42)}">${B.cast("carpenter", { k: 0.42, q: 0.6, walk: t < 1.3 ? (t / 0.55) % 1 : undefined, still: false, arms: t < 1.5 ? ["down", "down"] : ["down", { fk: [20, 100, 1], pose: "open" }], e: t >= 1.5 ? { shock: 0.5, mouth: "o" } : {}, tilt: t >= 1.5 ? 6 : 0 })}</g>`);
  row(3, "shot 24: Nils (hospital) remember, irises tremble, then speak; flash K5 at the end", (t, i) => i === N - 1 ? `<g transform="translate(0,40)">${B.K5({ push: 0 })}</g>`.replace("<g transform=\"translate(0,40)\">", "<g transform=\"translate(0,40) scale(0.45)\">") : `<g transform="translate(0,-130)">${B.face("nils", t < 0.5 ? { shock: 0.5, brow: 0.6, lid: 0, look: [Math.sin(t * 50) * 0.06, -0.3], mouth: "line", turn: 0.3 } : { shock: 0.3, brow: 0.5, mouth: i % 2 ? "open" : "line", mh: 0.04, turn: 0.3 }, { px: 250, variant: "hospital" })}</g>`);
  row(4, "shot 30: Nils at 62 in cuffs: wrists held forward, 2nd ring closes at 0.5, looks down 0.8, eyes lift 1.4", (t) => `<g transform="translate(0,0) ${S(0.42)}">${B.cast("nils", { variant: "old62suit", k: 0.42, q: 0.5, e: { lid: 0.4, look: t < 0.8 ? [0, 0] : t < 1.4 ? [0, 0.6] : [0.6, -0.2], mouth: "line" }, arms: [{ fk: [14, 100, 1], pose: "open" }, { fk: [14, 100, -1], pose: "open" }] })}</g><g transform="translate(0,-150) scale(0.7)">${B.handcuffs({ H: 760, gap: t < 0.5 ? 60 : 40 })}</g>`);
  row(5, "shot 33: K6 stands up (M7) then walks away, back to us (340 px)", (t) => t < 0.7 ? `<g transform="scale(0.37)">${B.M[7](t / 0.7, { id: "killer" })}</g>` : `<g transform="${S(290 / 813)}">${B.K6({ px: 290, walk: ((t - 0.7) / 0.62) % 1 })}</g>`);
  row(6, "shot 34: BOY 1 (shock 0.5, mouth part) + BOY 2 (looks, then back across the water, grips sleeve 1.8)", (t) => `<g transform="translate(-70,-120)">${B.face("boy2", { look: t < 0.9 ? [0.5, 0] : [-0.6, 0], turn: 0.3, brow: 0.3 }, { px: 130 })}</g><g transform="translate(60,-150)">${B.face("boy1", { shock: 0.5, mouth: "o", brow: 0.5, turn: -0.3, blink: 0 }, { px: 150 })}</g>`);
  BODY = wrap(s, "#e8dcc4"); }
  return BODY; };
export function draw(t) { TT = t; return build(); }
export const TIMELINE = [{ id: MODE, at: 0, end: 0.99 }];
// T3: BOSHEET=poses = P1 jointed pose cells (rig / POSE in the people lib)
export const probe = () => null;
