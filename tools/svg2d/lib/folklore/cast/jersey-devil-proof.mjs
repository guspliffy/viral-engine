// The Jersey Devil proof (K1, 11 Dec 2026): the scenes of the proof boards (storyboards/series/legend/jersey-devil/proof/devil-*.mjs import
// them, with a TIMELINE for the gates) and the sheets.
//   node tools/svg2d/lib/folklore/cast/jersey-devil-proof.mjs [views|lineup|faces|hands|blanket|shadow|M1..M7 ...] [--out <dir>]
//   -> <dir>/devil-<name>.jpg, long edge <= 1200 (default dir: /mnt/project-files/videos/folklore-legend/jersey-devil/sheets)
// Stand-ins (a wall, a bed edge, a hearth opening, a pane, a girl, a lap) are plain shapes: the sets and the people's moves are not K1's.
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as J from "./jersey-devil.mjs";
import { resetIds } from "../stock/stock.mjs";
import { preset } from "../stock/presets.mjs";
import { drawLayered } from "../stock/layers.mjs";

export const W = 1080, H = 1920, FPS = 30, FLOOR = 1560;
const ROOM = "#35506e", GROUND = "#3d3550", GREY = "#e4ddf0", WALLLIT = "#a88a72", STONE = "#5b5568", DARK = "#191522";
const F = (f) => f / 30;
const txt = (s, x, y, sz = 26) => `<text x="${x}" y="${y}" font-family="Georgia, serif" font-size="${sz}" fill="${GREY}">${s}</text>`;
const bg = (floor = FLOOR, col = ROOM) => `<rect width="${W}" height="${H}" fill="${col}"/><rect y="${floor}" width="${W}" height="${H - floor}" fill="${GROUND}"/>`;
const ring = (p, c = "#f2a93b", r = 9) => `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="none" stroke="${c}" stroke-width="3"/>`;
// a stand-in person: feet at (x, floor), h hh tall, head ring at the top
const dummy = (x, floor, k, h, col = "#d8cfe6", kneel = false) => `<rect x="${x - 0.45 * k}" y="${floor - (h - 0.9) * k}" width="${0.9 * k}" height="${(h - 0.9) * k}" rx="${0.3 * k}" fill="${col}" opacity="0.85"/><circle cx="${x}" cy="${floor - (h - 0.45) * k}" r="${0.45 * k}" fill="#f0c9a8"/>` + (kneel ? `<rect x="${x - 0.45 * k}" y="${floor - 0.7 * k}" width="${1.9 * k}" height="${0.7 * k}" rx="${0.3 * k}" fill="${col}" opacity="0.85"/>` : "");

// ---- scenes: { dur, draw(t) -> svg, crop: [x, y, w, h] for the motion sheet }
const SH = { at: { x: 600, y: 1000, k: 78 }, dir: -1 };
const KICK = { at: [540, 980], k: 230, rot: -8 };
const BUB = [400, FLOOR - 1.7 * 112], BU = { at: { x: 520, y: FLOOR - 20, k: 112 }, yaw: -90, face: [250, FLOOR - 2.95 * 112], bundle: [400, FLOOR - 2.1 * 112] };
const WH = { at: { x: 250, y: FLOOR, k: 62 }, yaw: -90, turn: 150, dist: 6 }, HEARTH = { x: 250 + 6 * 62 * Math.sin(60 * Math.PI / 180), w: 4.3 * 62, h: 3.9 * 62 };
WH.flue = [HEARTH.x + 20, FLOOR - 6.2 * 62];
const hearth = (x, floor, k, front) => { const w = 4.3 * k, h = 3.9 * k; return front ? `<path d="M${x - w / 2 - 0.5 * k},0H${x + w / 2 + 0.5 * k}V${floor}H${x + w / 2}V${floor - h}H${x - w / 2}V${floor}H${x - w / 2 - 0.5 * k}Z" fill="${STONE}"/><rect x="${x - w / 2 - 0.3 * k}" y="${floor - h - 0.5 * k}" width="${w + 0.6 * k}" height="${0.5 * k}" fill="#463f52"/>` : `<rect x="${x - w / 2}" y="${floor - h}" width="${w}" height="${h}" fill="${DARK}"/>`; };
const K2 = 64, HB = { x: 800, floor: FLOOR }, CH = { yaw: -40 }, SY = Math.sin(-40 * Math.PI / 180);                                   // chain b: dropIn -> stepOut -> rearScream -> cry -> curlInLap -> eyeOpen
const DROP = { at: { x: HB.x + 1.15 * K2, y: FLOOR, k: K2 }, ...CH }, OUTX = DROP.at.x + 2.56 * K2 * SY, REAR = { at: { x: OUTX, y: FLOOR, k: K2 }, ...CH, face: [OUTX - 3.0 * K2, FLOOR - 4.25 * K2] };
const GIRLX = OUTX - 3.3 * K2, LAP = [OUTX + (1.6 + 4.82) * K2 * SY, FLOOR - 1.6 * K2], LAPO = () => ({ lap: LAP, k: K2, ...CH, floorY: FLOOR, from: { s: J.cry(F(60), REAR), at: REAR.at }, foot: [LAP[0] + 5.6 * K2, FLOOR], girl: [LAP[0] + 5.8 * K2, FLOOR - 3 * K2] });
const chainBg = () => bg(FLOOR, "#2b3f5c") + hearth(HB.x, FLOOR, K2, false) + `<rect x="${HB.x - 2.15 * K2 - 20}" y="${FLOOR - 3.9 * K2 - 30}" width="${4.3 * K2 + 40}" height="30" fill="#463f52"/>`;
const mother = () => dummy(LAP[0] - 0.75 * K2, FLOOR, K2, 4.6, "#7a4a3a", true);
const WIN = { at: { x: 560, y: 900, k: 150 }, yaw: 35, taps: [1.0, 38 / 30], soften: 1.6, blinkAt: 2.3, glareAt: 2.85 };
const panes = () => { const p = WIN.at, k = p.k, w = 2.36 * k, h = 2.16 * k, x = p.x - w * 0.6, y = p.y - h * 0.8; return [x, y, w, h]; };
const DOOR = { at: { x: 540, y: 1100, k: 190 }, kickAt: 1.6 };

export const SCENES = {
  shadow: { dur: F(112), crop: [0, 250, W, 950], draw: (t) => { const s = t < F(72) ? J.riseShadow(t) : J.wingsOpenShadow(t - F(72)), S = J.shadow(t, s, SH), B = J.blanket("bundle", 1, { at: [930, 1130], k: 60, rot: -6 });
    return `<rect width="${W}" height="${H}" fill="${WALLLIT}"/><rect y="1200" width="${W}" height="720" fill="#4a3d46"/>` + S.svg + B.svg + ring([1060, 1180], "#f2a93b", 16) + txt("fire", 985, 1235, 22); } },
  kick: { dur: F(30), crop: [240, 700, 600, 528], draw: (t) => { const Kk = J.hoofKick(t, KICK); return bg(1400) + Kk.svg + Kk.grips.map((g) => ring(g, "#f0c9a8", 22)).join(""); } },
  burst: { dur: F(72), crop: [0, 520, W, 1140], draw: (t) => {
    const f = t * 30, b60 = J.burst(F(60), BU), s = f <= 60 ? J.burst(t, BU) : J.wheel(t - F(60), { ...BU, turn: 150, dist: 5, from: b60 }), D = J.draw(s, f <= 60 ? {} : BU.at), B = J.blanket("burst", f / 4, { at: BUB, k: 112, t });
    return bg() + `<rect x="0" y="${FLOOR - 40}" width="${W}" height="60" fill="#6d5a78"/>` + D.back + dummy(170, FLOOR - 20, 112, 3.4, "#ece3cf", true) + D.mid + B.svg + B.grips.map((g) => ring(g, "#f0c9a8", 14)).join("") + D.front + ring(BU.face, "#ffffff", 12); } },
  wheel: { dur: F(54), crop: [0, 760, W, 900], draw: (t) => { const f = t * 30, s = J.wheel(t, WH), D = J.draw(s, WH.at), fr = hearth(HEARTH.x, FLOOR, 62, true);
    return bg() + hearth(HEARTH.x, FLOOR, 62, false) + (f < 30 ? fr : "") + D.svg + (f >= 30 ? `<g opacity="0.55">${fr}</g>` : "") + (f > 34 ? J.smokeWisps(t - F(34), { at: [HEARTH.x, FLOOR - 40], k: 62 }) : "") + ring(WH.flue, "#f2a93b", 10); } },
  flue: { dur: F(44), crop: [240, 560, 600, 500], draw: (t) => { const Fl = J.flueScramble(t, { at: [540, 700], k: 170 }); return `<rect width="${W}" height="${H}" fill="${DARK}"/><rect x="0" y="0" width="${W}" height="700" fill="${STONE}"/><rect x="400" y="560" width="280" height="140" fill="#0d0b12"/>` + Fl.svg; } },
  dropIn: { dur: F(30), crop: [330, 1040, 750, 625], draw: (t) => { const s = J.dropIn(t, DROP), D = J.draw(s, DROP.at, { clip: [HB.x - 2.15 * K2, FLOOR - 3.9 * K2, 4.3 * K2, 3.9 * K2 + 4] }); return chainBg() + D.svg + `<circle cx="${HB.x}" cy="${FLOOR - 1.2 * K2}" r="${2 * K2 * s.ash}" fill="#8d8794" opacity="${(0.5 * s.ash).toFixed(2)}"/>`; } },
  stepOut: { dur: F(60), crop: [330, 1040, 750, 625], draw: (t) => chainBg() + J.draw(J.stepOut(t, DROP), DROP.at).svg },
  rearScream: { dur: F(72), crop: [130, 870, 950, 760], draw: (t) => { const D = J.draw(J.rearScream(t, REAR), REAR.at); return chainBg() + D.back + dummy(GIRLX, FLOOR, K2, 4.6, "#ece3cf") + D.mid + D.front + ring(REAR.face, "#ffffff", 8); } },
  cry: { dur: F(60), crop: [130, 870, 950, 760], draw: (t) => { const D = J.draw(J.cry(t, REAR), REAR.at); return chainBg() + D.back + dummy(GIRLX, FLOOR, K2, 4.6, "#ece3cf") + D.mid + D.front; } },
  curlInLap: { dur: F(66), crop: [200, 1040, 800, 560], draw: (t) => { const f = t * 30, o = LAPO(), s = J.curlInLap(t, o), D = J.draw(s), L = D.layers, Bh = f > 30 ? J.blanket("head", (f - 30) / 8, { D, k: K2 }).svg : "";
    return chainBg() + L.farWing + L.tail + L.farLeg + L.farArm + L.trunk + L.nearLeg + mother() + L.mane + L.neck + L.head + Bh + L.nearArm + L.nearWing + dummy(o.girl[0], FLOOR, K2, 4.6, "#ece3cf") + ring(LAP, "#ffffff", 8); } },
  eyeOpen: { dur: 2.6, crop: [200, 1040, 800, 560], draw: (t) => { const o = LAPO(), s = J.eyeOpen(t, o), D = J.draw(s), L = D.layers, Bh = J.blanket("head", 1, { D, k: K2 }).svg;
    return chainBg() + L.farWing + L.tail + L.farLeg + L.farArm + L.trunk + L.nearLeg + mother() + L.mane + L.neck + L.head + Bh + L.nearArm + L.nearWing + dummy(o.girl[0], FLOOR, K2, 4.6, "#ece3cf"); } },
  window: { dur: 3, crop: [300, 560, 520, 480], draw: (t) => { const s = J.windowPress(t, WIN), [x, y, w, h] = panes(), D = J.draw(s, {}, { clip: [x, y, w, h], id: "win" });
    return `<rect width="${W}" height="${H}" fill="#4d6a86"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#1d2740"/>` + D.svg + s.fog + `<path d="M${x + w / 2},${y}V${y + h}M${x},${y + h / 2}H${x + w}" stroke="#2a3a52" stroke-width="16"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#2a3a52" stroke-width="22"/>` + ring(s.claw, "#ffffff", 7); } },
  door: { dur: F(60), crop: [140, 800, 800, 500], draw: (t) => { const Dl = J.doorLean(t, DOOR), a = DOOR.at, top = a.y - 0.25 * a.k - Dl.jump * a.k;
    return `<rect width="${W}" height="${H}" fill="#151019"/><rect y="${a.y}" width="${W}" height="${H - a.y}" fill="#4a3d46"/><rect y="${a.y - 0.25 * a.k}" width="${W}" height="${0.25 * a.k}" fill="#c98a3a"/>` + Dl.back + `<rect x="0" y="0" width="${W}" height="${top}" fill="#3a5a66"/>` + Dl.shadows; } },
  cryFace: { dur: F(60), crop: [0, 0, 520, 480], draw: (t) => { const o = { at: { x: 0, y: 0, k: 150 }, yaw: -90 }, s = J.cry(t, o), at = J.atFor(s, o.at, "headC", [250, 250]); return `<rect width="520" height="480" fill="#2b3f5c"/>` + J.draw(s, at, { id: "cf" }).svg; } },
  eyeFace: { dur: 2.6, crop: [0, 0, 520, 480], draw: (t) => { const o = { lap: [300, 330], k: 170, yaw: -90, girl: [900, 0] }, s = J.eyeOpen(t, o), D = J.draw(s, {}, { id: "ef" }), L = D.layers; return `<rect width="520" height="480" fill="#2b3f5c"/><rect x="0" y="330" width="520" height="150" fill="#3d3760"/>` + L.farWing + L.trunk + L.mane + L.neck + L.head + J.blanket("head", 1, { D, k: 170 }).svg + L.nearWing; } },
  turn: { dur: 6, crop: [0, 760, W, 900], draw: (t) => { const yaw = -90 + 360 * t / 6, s = t < 4 ? J.idle(t, { yaw }) : J.crouch(t, { yaw }); return bg() + J.draw(t < 4 ? s : J.blend(J.idle(t, { yaw }), s, (t - 4) * 1.2), { x: 540, y: FLOOR, k: 56 }).svg; } },
};
export const BOARDS = { a: ["shadow", "kick", "burst", "wheel", "flue"], b: ["dropIn", "stepOut", "rearScream", "cry", "curlInLap", "eyeOpen"], c: ["window", "cryFace", "eyeFace", "door", "turn"] };
export function board(ids) {
  const TIMELINE = []; let t0 = 0;
  ids.forEach((id, i) => { TIMELINE.push({ id: `${i + 1}-${id}`, sc: id, at: t0, end: +(t0 + SCENES[id].dur).toFixed(3) }); t0 = +(t0 + SCENES[id].dur).toFixed(3); });   // ids "1-shadow", ...: slicecheck --shots 1,2,...
  const draw = (t) => { const sh = TIMELINE.find((x) => t < x.end) ?? TIMELINE.at(-1); resetIds(); return SCENES[sh.sc].draw(Math.min(SCENES[sh.sc].dur - 1e-4, Math.max(0, t - sh.at))); };
  return { W, H, FPS, HEAD: "", TIMELINE, DUR: t0, draw, SUBS: { on: false } };
}

// ---- sheets
const cellOf = (svg, i, x, y, w, h, vb) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.join(" ")}">${svg.replace(/id="([^"]+)"/g, `id="$1_c${i}"`).replace(/url\(#([^)]+)\)/g, `url(#$1_c${i})`)}</svg>`;
function strip(rows, cols) {   // rows = [[scene id, n frames, f0?, f1?], ...] -> one sheet, `cols` cells a row
  const [, , cw0, ch0] = SCENES[rows[0][0]].crop, cw = Math.floor(1200 / cols), ch = Math.round(cw * ch0 / cw0); let g = "", i = 0;
  for (const [id, nF, f0 = 0, f1 = null] of rows) { const sc = SCENES[id], a = F(f0), b = f1 != null ? F(f1) : sc.dur - 0.001;
    for (let j = 0; j < nF; j++, i++) { const t = nF === 1 ? a : a + (b - a) * j / (nF - 1), x = (i % cols) * cw, y = Math.floor(i / cols) * ch; resetIds(); g += cellOf(sc.draw(t), i, x, y, cw, ch, sc.crop) + txt(`${id} f ${Math.round(t * 30)}`, x + 8, y + 22, 17); } }
  const rowsN = Math.ceil(i / cols), hh = rowsN * ch, sc = hh > 1200 ? 1200 / hh : 1;
  return [Math.round(1200 * sc), Math.round(hh * sc), `<rect width="1200" height="${hh}" fill="#16121d"/><g${sc < 1 ? ` transform="scale(${sc})"` : ""}>${g}</g>`.replace(/^(<rect[^>]*>)<g transform/, sc < 1 ? `<g transform="scale(${sc})">$1</g><g transform` : "$1<g transform")];
}
const girl = () => { try { return preset("girl-linen", { owner: "girl" }); } catch { return preset("sister-nightshirt", { owner: "girl" }); } };
const woman = () => { try { return preset("mother-mobcap", { owner: "mother" }); } catch { return preset("wife-pine", { owner: "mother" }); } };
export const SHEETS = {
  M1: () => strip([["shadow", 12]], 4),
  M2: () => strip([["kick", 4, 4, 27], ["burst", 8, 0, 70]], 4),
  M3: () => strip([["wheel", 9, 0, 53], ["flue", 3, 16, 37]], 4),
  M4: () => strip([["dropIn", 6, 0, 29], ["stepOut", 6, 0, 59]], 4),
  M5: () => strip([["window", 8, 24, 89], ["cryFace", 4, 4, 56], ["eyeFace", 4, 0, 78]], 4),
  M6: () => strip([["rearScream", 8, 0, 40], ["cry", 4, 4, 59]], 4),
  M7: () => strip([["curlInLap", 8], ["eyeOpen", 4]], 4),
  views: () => {
    const Wc = 300, Hc = 400, V = [[90, "profile R"], [-90, "profile L"], [45, "3/4 R"], [-45, "3/4 L"], [0, "front"], [140, "back 3/4"], [180, "back"], [-90, "sil", { st: { sil: true, silEyes: true } }]]; let g = `<rect width="1200" height="1200" fill="${ROOM}"/>`;
    V.forEach(([yaw, lab, x2], i) => { const x = (i % 4) * Wc, y = Math.floor(i / 4) * Hc, D = J.draw({ ...J.stand(0.4 + i), ...(x2?.st ? { st: x2.st } : {}) }, { x: x + Wc / 2 - 50 * Math.sin(yaw * Math.PI / 180), y: y + Hc - 30, k: 42, yaw }, { silent: true, id: "v" + i }); g += `<rect x="${x}" y="${y + Hc - 30}" width="${Wc}" height="30" fill="${GROUND}"/>` + D.svg + txt(lab, x + 10, y + 26, 20); });
    const row = [["crouch 3/4 (hearth)", J.crouch(0.3), { yaw: 50, k: 62, dx: -120 }], ["crouch profile", J.crouch(0.3), { yaw: -90, k: 62, dx: 150 }], ["wings fan 1 (profile)", J.scream(0.2, { yaw: 90 }), { yaw: 90, k: 30, dx: -20 }], ["bundle (s 0.22: only a hoof)", null, {}]];
    row.forEach(([lab, s, a], i) => { const x = i * Wc, y = 800; g += `<rect x="${x}" y="${y + Hc - 30}" width="${Wc}" height="30" fill="${GROUND}"/>` + (s ? J.draw(s, { x: x + Wc / 2 + a.dx, y: y + Hc - 30, k: a.k, yaw: a.yaw }, { silent: true, id: "r" + i }).svg : J.hoofKick(F(20), { at: [x + Wc / 2, y + 230], k: 120, rot: -8, id: "vb" }).svg) + txt(lab, x + 10, y + 26, 20); });
    return [1200, 1200, g];
  },
  lineup: () => {
    resetIds(); const k = 100, fl = 1040; let g = `<rect width="1200" height="1100" fill="${ROOM}"/><rect y="${fl}" width="1200" height="60" fill="${GROUND}"/>`;
    for (const [hh, lab] of [[9.6, "9.6 upright"], [8.8, "ceiling 8.8"], [8.4, "8.4 indoors (rear)"], [7.5, "7.5 stand"], [6.4, "woman 6.4"]]) g += `<path d="M0,${fl - hh * k}H1200" stroke="#ffffff" stroke-opacity="0.25" stroke-width="2" stroke-dasharray="8 8"/>` + txt(lab, 8, fl - hh * k - 6, 18);
    g += J.draw(J.stand(0.5, { upright: true, yaw: 55 }), { x: 250, y: fl, k }, { silent: true, id: "l0" }).svg + J.draw(J.rearScream(F(18), { yaw: 90 }), { x: 560, y: fl, k }, { silent: true, id: "l1", hide: ["farWing", "nearWing"] }).svg + J.draw(J.stand(0.5, { yaw: -60 }), { x: 1090, y: fl, k }, { silent: true, id: "l2" }).svg;
    try { g += drawLayered(woman(), { }, { x: 760, y: fl, k, yaw: 20, on: "floor" }) + drawLayered(girl(), { }, { x: 905, y: fl, k, yaw: -20, on: "floor" }); } catch (e) { g += txt("stock people failed: " + e.message, 600, 300, 20); }
    return [1200, 1100, g];
  },
  faces: () => {   // phone size: k 130 (eye 26 px wide, scream teeth 8.5 px)
    const Wc = 300, Hc = 300, k = 130, C = [["glare / shut", {}], ["soft", { eye: "soft" }], ["wet + cry", { eye: "wet", mouth: "cry", ears: "down", drop: 0.5 }], ["half", { eye: "half" }], ["shut", { eye: "shut" }], ["scream", { mouth: "scream", ears: "back", pitch: 20 }], ["sil", { sil: true, silEyes: true }], ["glare, pressed (3/4)", { press: 1, yaw: 35 }],
      ["scream 3/4", { mouth: "scream", ears: "back", pitch: 20, yaw: 40 }], ["front glare", { yaw: 0 }], ["front scream", { yaw: 0, mouth: "scream", ears: "back", pitch: 30 }], ["soft 3/4", { eye: "soft", yaw: 40, ears: "fwd" }]]; let g = `<rect width="1200" height="${3 * Hc}" fill="${ROOM}"/>`;
    C.forEach(([name, o], i) => { const x = (i % 4) * Wc, y = Math.floor(i / 4) * Hc, { yaw = 90, pitch, ...st } = o, s0 = J.stand(0.4, { yaw }), s = { ...s0, pose: { ...s0.pose, lean: 20, neck: 20, pitch: pitch ?? 48 }, st: { ...s0.st, ...st, flecks: true } }, at = J.atFor(s, { x: 0, y: 0, k, yaw }, "headC", [x + Wc / 2 + 10, y + Hc / 2 + 10]), D = J.draw(s, at, { silent: true, id: "f" + i });
      g += cellOf(D.svg, i, x, y, Wc, Hc, [x, y, Wc, Hc]) + txt(`${name}  k ${k}`, x + 8, y + 24, 18); });
    return [1200, 3 * Hc, g];
  },
  hands: () => {   // palm + 3 claws + thumb; k 150 (hand 112 px) and on the arm at k 100
    const Wc = 240, Hc = 300; let g = `<rect width="1200" height="${2 * Hc}" fill="${ROOM}"/>`;
    [["tuck", "tuck"], ["spread", "spread"], ["tick", "tick"], ["tuck > spread 0.5", ["tuck", "spread", 0.5]], ["spread > tick 0.5", ["spread", "tick", 0.5]]].forEach(([lab, p], i) => { const x = i * Wc, w = [x + Wc / 2, 70]; g += `<path d="M${w[0]},10V70" stroke="${J.COL.hide}" stroke-width="17" stroke-linecap="round"/>` + J.handSvg(w, Math.PI / 2, 150, p, 1).svg + txt(lab, x + 8, Hc - 12, 18); });
    [["tuck (rest)", { }, 90], ["spread (scream)", { armL: { o: [0.3, 0.12, 0.92], hand: "spread" }, armR: { o: [0.3, 0.12, 0.92], hand: "spread" } }, 90], ["tick on a point", { armR: { tip: [3 * Wc - 40, Hc + 110], hand: "tick" } }, 90], ["3/4", { armL: { o: [0.3, 0.12, 0.92], hand: "spread" } }, 40], ["front", { armL: { o: [0.3, 0.12, 0.92], hand: "spread" } }, 0]].forEach(([lab, pose, yaw], i) => {
      const x = i * Wc, y = Hc, s0 = J.stand(0.3, { yaw, upright: true }), s = { ...s0, pose: { ...s0.pose, ...pose } }, at = J.atFor(s, { x: 0, y: 0, k: 110, yaw }, "shoulder", [x + Wc / 2 - 60 * Math.sin(yaw * Math.PI / 180), y + 120]);
      g += cellOf(J.draw(s, at, { silent: true, id: "h" + i }).svg + (pose.armR?.tip ? ring(pose.armR.tip, "#ffffff", 6) : ""), i, x, y, Wc, Hc, [x, y, Wc, Hc]) + txt(lab, x + 8, y + Hc - 12, 18); });
    return [1200, 2 * Hc, g];
  },
  blanket: () => {
    const Wc = 300, Hc = 330, k = 100; let g = `<rect width="1200" height="${3 * Hc}" fill="${ROOM}"/>`; const cell = (i, lab, fn) => { const x = (i % 4) * Wc, y = Math.floor(i / 4) * Hc; g += cellOf(fn(x, y), i, x, y, Wc, Hc, [x, y, Wc, Hc]) + txt(lab, x + 8, y + 24, 18); };
    const grip = (B) => B.svg + B.grips.map((p) => ring(p, "#f0c9a8", 12)).join("");
    cell(0, "bundle (held: 2 grips 0.9 apart)", (x, y) => grip(J.blanket("bundle", 1, { at: [x + 150, y + 230], k, rot: -6 })));
    cell(1, "bundle, bulge f 6", (x, y) => grip(J.hoofKick(F(8), { at: [x + 150, y + 230], k, rot: -6 })));
    cell(2, "hoof out 0.45, f 21", (x, y) => grip(J.hoofKick(F(21), { at: [x + 150, y + 200], k, rot: -6 })));
    [1, 2, 4].forEach((f, j) => cell(3 + j, `burst f ${f}`, (x, y) => grip(J.blanket("burst", f / 4, { at: [x + 150, y + 90], k: 70, t: f / 30 }))));
    cell(6, "open, held (hole + 5 loops)", (x, y) => grip(J.blanket("burst", 1, { at: [x + 150, y + 70], k: 95, t: 1 })));
    cell(7, "empty on the floor", (x, y) => `<rect x="${x}" y="${y + 200}" width="${Wc}" height="${Hc - 200}" fill="${GROUND}"/>` + grip(J.blanket("floor", 1, { at: [x + 150, y + 240], k })));
    cell(8, "in a lap (rocked) u 0", (x, y) => grip(J.blanket("lap", 0, { at: [x + 150, y + 220], k })));
    cell(9, "in a lap u 0.25", (x, y) => grip(J.blanket("lap", 0.25, { at: [x + 150, y + 220], k })));
    const hd = (x, y, u, yaw) => { const s = J.curlInLap(F(66), { lap: [x + (yaw < 0 ? 120 : 180), y + 215], k: 105, yaw }), D = J.draw(s, {}, { silent: true, id: "bh" }); return D.layers.mane + D.layers.neck + D.layers.head + J.blanket("head", u, { D, k: 105 }).svg; };
    cell(10, "round his head (lap pose)", (x, y) => hd(x, y, 1, -90)); cell(11, "being put on, u 0.4", (x, y) => hd(x, y, 0.4, -90));
    return [1200, 3 * Hc, g];
  },
  shadow: () => {
    const Wc = 400, Hc = 400; let g = `<rect width="1200" height="${2 * Hc}" fill="${WALLLIT}"/>`;
    [0, 6, 12, 40, 76, 90].forEach((f, i) => { const x = (i % 3) * Wc, y = Math.floor(i / 3) * Hc, t = F(f), s = f < 72 ? J.riseShadow(t) : J.wingsOpenShadow(t - F(72)), S = J.shadow(t, s, { at: { x: x + (i < 4 ? 230 : 200), y: y + 300, k: i < 4 ? 62 : 30 }, dir: -1 });
      g += cellOf(S.svg, i, x, y, Wc, Hc, [x, y, Wc, Hc]) + `<text x="${x + 8}" y="${y + 24}" font-family="Georgia, serif" font-size="18" fill="#2a2133">${f < 72 ? "riseShadow" : "wingsOpenShadow"} f ${f < 72 ? f : f - 72}${i >= 4 ? " (span 11 hh)" : ""}</text>`; });
    return [1200, 2 * Hc, g];
  },
  floor: () => {   // the floor shadow under slat bands (the set clips it to its bands)
    const at = { x: 420, y: 520, k: 52, yaw: -70 }, s = J.stand(0.5, { yaw: -70 }), FS = J.floorShadow(s, at); let bands = ""; for (let i = 0; i < 7; i++) bands += `<path d="M${i * 150 - 60},620L${i * 150 + 30},620L${i * 150 + 230},480L${i * 150 + 140},480Z"/>`;
    return [900, 640, `<rect width="900" height="640" fill="#232a44"/><rect y="470" width="900" height="170" fill="#2c2a40"/><path d="${bands.replace(/<path d="|"\/>/g, "")}" fill="#8fa0d0" opacity="0.5"/><clipPath id="slats">${bands}</clipPath><g clip-path="url(#slats)">${FS.svg}</g>` + J.draw(s, at, { silent: true }).svg + txt("floor shadow, clipped to the slat bands by the set", 20, 30, 20)];
  },
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), oi = a.indexOf("--out"), OUT = oi >= 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/jersey-devil/sheets", want = a.filter((x, i) => !x.startsWith("--") && (oi < 0 || i !== oi + 1));
  mkdirSync(OUT, { recursive: true });
  const require = createRequire(import.meta.url);
  let chromium; try { ({ chromium } = require("playwright")); } catch { ({ chromium } = require("/opt/node-tools/node_modules/playwright")); }
  const browser = await chromium.launch();
  for (const name of Object.keys(SHEETS)) {
    if (want.length && !want.includes(name)) continue;
    const [w, h, g] = SHEETS[name](), pg = await browser.newPage({ viewport: { width: w, height: h } });
    await pg.setContent(`<body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${g}</svg></body>`);
    writeFileSync(`${OUT}/devil-${name}.jpg`, await pg.screenshot({ type: "jpeg", quality: 86 })); await pg.close();
    console.log("wrote", `${OUT}/devil-${name}.jpg`, `${w}x${h}`);
  }
  await browser.close();
}
