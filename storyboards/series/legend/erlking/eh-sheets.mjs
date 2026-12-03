// Erlking: design sheets for the horse (tools/svg2d/lib/legend-erlking-horse.mjs, prefix EH). Pick the sheet with SHEET = turn | gallop | moves | phone | check | blend (gaitBlend 12 fps strip) | blendcheck (8 s board for contactcheck) | eye (round 2: eyeWhite 0..1 + foam 0..1 close-ups, then a 12 fps strip); one still per render:
//   SHEET=turn node tools/svg2d/render.mjs storyboards/series/legend/erlking/eh-sheets.mjs out/eh.mp4 --stills 0.5 --dir out/eh      (SHEET=check: a 14 s board for contactcheck)
// Background #2a2466, no lettering. Checks: armcheck / handcheck / contactcheck (tools/svg2d/*.mjs <this file> --lib tools/svg2d/lib/legend-erlking-horse.mjs).
import * as EH from "../../../../tools/svg2d/lib/legend-erlking-horse.mjs";
import * as LK from "../../../../tools/svg2d/lib/legend-erlking-look.mjs";
import * as EP from "../../../../tools/svg2d/lib/legend-erlking-people.mjs";
import { logProp } from "../../../../tools/svg2d/lib/contacts.mjs";
const SHEET = process.env.SHEET || "turn";
const SIZES = { turn: [2600, 2100], gallop: [2160, 1100], moves: [3040, 3300], phone: [360, 640], big: [2200, 1000], f0: [2400, 1500], k2: [1100, 1000], check: [1080, 800], blend: [2400, 2100], blendcheck: [1080, 800], eye: [2400, 990] };
export const [W, H] = SIZES[SHEET];
export const FPS = 30, DUR = SHEET === "check" ? 14 : SHEET === "blendcheck" ? 8 : 1;
export const TIMELINE = SHEET === "check"
  ? [{ id: "gallop", at: 0, end: 2, cut: "time" }, { id: "walk", at: 2, end: 4, cut: "time" }, { id: "canter", at: 4, end: 6, cut: "time" }, { id: "slide", at: 6, end: 7.5, cut: "time" }, { id: "rear", at: 7.5, end: 8.9, cut: "time" }, { id: "stumble", at: 9, end: 10, cut: "time" }, { id: "scramble", at: 10, end: 11.4, cut: "time" }, { id: "plunge", at: 11.5, end: 12.9, cut: "time" }, { id: "heave", at: 13, end: 14, cut: "time" }]
  : SHEET === "blendcheck" ? [{ id: "gallop-canter", at: 0, end: 2.6, cut: "time" }, { id: "canter-walk", at: 2.6, end: 5.2, cut: "time" }, { id: "walk-stand", at: 5.2, end: 8, cut: "time" }]
  : [{ id: SHEET, at: 0, end: 1, cut: "time" }];
export const probe = () => ({ faces: [], captions: [] });
const BG = "#2a2466", CELL = "#322b78", LINE = "#4a428f", WATER = "#2a4a9a", BANK = "#4a3a62";
const cell = (x, y, w, h, inner, id) => `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" fill="${CELL}"/><clipPath id="cl${id}"><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}"/></clipPath><g clip-path="url(#cl${id})">${inner}</g>`;
const svg = (b) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="${BG}"/>${b}</svg>`;
const gnd = (x, y, w) => `<path d="M${x + 20},${y} H${x + w - 20}" stroke="${LINE}" stroke-width="2"/>`;

// both riders seated on the horse (EP ride(), origin = the seat surface, at.rot = the tilt of the back); carry A
export function riders(h, k, o = {}) {
  const yaw = o.yaw ?? 70, kU = k, atF = { x: h.seat.x, y: h.seat.y, k: 27 * kU, yaw, rot: h.seat.rot * 0.5, owner: "father" };
  const fa = EP.father({ hat: o.hat !== false, light: o.light ?? "lantern", wind: o.wind ?? 1, t: o.t ?? 0.2 }), lu = EP.lukas({ light: o.light ?? "lantern", wrap: "A", swing: -14, t: 1 });
  const atL = EP.rideAt(atF, "A"), lean = o.lean ?? h.hint?.lean ?? 18;
  const fp = EP.ride("father", { lean, bounce: 0, expr: { open: 1, brow: 0.1 }, ...(o.father ?? {}) }), lp = EP.ride("lukas", { carry: "A", head: { yaw: -70, tilt: 0, nod: 0 }, expr: { open: 1.2, brow: 0.6 }, hands: { R: { fx: { fist: 1 }, pose: "grip" } }, ...(o.lukas ?? {}) });
  logProp({ id: "father.seat", at: [h.seat.x, h.seat.y], base: [h.seat.x, h.seat.y], on: "eh.back", state: "seat" });
  const A = EP.anchors(fa, fp, atF), n0 = globalThis.__HANDLOG?.length ?? 0, body = EP.drawFigure(fa, fp, atF) + EP.drawFigure(lu, lp, atL);
  const hl = (globalThis.__HANDLOG ?? []).slice(n0).find((e) => /father\.L/.test(e.owner ?? "")), g = hl?.grip ? [(hl.o?.[0] ?? 0) + hl.grip[0] * (hl.k ?? 1), (hl.o?.[1] ?? 0) + hl.grip[1] * (hl.k ?? 1)] : [A.wristL[0], A.wristL[1]];   // the hand's grip point when the hand log is on (checks), else the wrist
  return { svg: body + h.reins(g, { by: "father.L" }), anchors: A };
}
const withRiders = (st, t, k, o = {}) => { const h = EH.horse(st, t), r = riders(h, k, o); return h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + r.svg + h.layers.front; };

function turn() {
  let s = "", id = 0; const CW = 1300, CH = 1050, k = 3.3;
  [["side", 90], ["3qf", 55], ["front", 0], ["3qb", 135]].forEach(([nm, yaw], i) => {
    const x0 = (i % 2) * CW, y0 = Math.floor(i / 2) * CH;
    const h = EH.horse({ x: x0 + CW / 2 - (yaw === 90 ? 0 : 0), y: y0 + 870, k: yaw === 0 ? k * 1.15 : k, yaw, gait: "stand", light: "moon", lantern: 1, pitch: 9 }, 0.3);
    s += cell(x0, y0, CW, CH, gnd(x0, y0 + 870, CW) + h.svg, id++);
  });
  return s;
}
function gallop() {
  let s = "", id = 0;
  [0, 0.25, 0.5, 0.75].forEach((ph, i) => { const h = EH.horse({ x: i * 540 + 290, y: 300, k: 1.1, view: "side", gait: "gallop", ph, black: 1, saddle: 0, shadow: 0 }, 0); s += cell(i * 540, 0, 540, 360, h.svg, id++); });
  for (let i = 0; i < 12; i++) { const x0 = (i % 6) * 360, y0 = 360 + Math.floor(i / 6) * 370; const st = { x: x0 + 190, y: y0 + 330, k: 1.0, yaw: 70, gait: "gallop", ph: i / 12, light: "lantern", lantern: 1 }; s += cell(x0, y0, 360, 370, gnd(x0, y0 + 330, 360) + withRiders(st, 0, 1.0, { yaw: 70 }), id++); }
  return s;
}
function moves() {
  let s = "", id = 0; const CW = 760, CH = 660, k = 1.8, M = [["slide", [0, 0.3, 0.65, 1.2]], ["rear", [0.1, 0.35, 0.8, 1.3]], ["plunge", [0.1, 0.3, 0.45, 0.8]], ["scramble", [0.15, 0.4, 0.7, 1.1]], ["stumble", [0.1, 0.3, 0.38, 0.55]]];
  M.forEach(([g, ts], r) => ts.forEach((tt, c) => {
    const x0 = c * CW, y0 = r * CH; const gy = y0 + 470; let extra = "", st = { x: x0 + 400, y: gy, k, yaw: 90, gait: g, light: "moon", lantern: 1 };
    if (g === "plunge") { const wy = gy + 15 * k; st.water = wy; extra = `<rect x="${x0}" y="${wy}" width="${CW}" height="${CH}" fill="${WATER}" opacity="0.88"/>`; }
    if (g === "scramble") { const wy = gy + 24 * k; st.water = wy; extra = `<rect x="${x0}" y="${wy}" width="${CW / 2 + 60}" height="${CH}" fill="${WATER}" opacity="0.88"/><path d="M${x0 + CW / 2 + 60},${wy} V${gy} H${x0 + CW}  V${y0 + CH} H${x0 + CW / 2 + 60} Z" fill="${BANK}"/>`; }
    const h = EH.horse(st, tt), r2 = (g === "slide" || g === "rear" || g === "scramble") ? riders(h, k, { yaw: 80, lean: h.hint.lean ?? 10 }) : { svg: "" };
    s += cell(x0, y0, CW, CH, (g === "scramble" ? "" : gnd(x0, gy, CW)) + h.layers.under + h.layers.tail + h.layers.back + h.layers.mid + r2.svg + h.layers.front + extra, id++);
  }));
  return s;
}
function phone() { const st = { x: 160, y: 470, k: 0.95, yaw: 70, gait: "gallop", ph: 0.5, light: "lantern", lantern: 1 }; return `<path d="M0,470 H360" stroke="${LINE}" stroke-width="2"/>` + withRiders(st, 0, 0.95, { yaw: 70 }); }
// 14 s board for contactcheck: every gait with the riders seated (the ground line scrolls with the horse; hooves log it)
function check(t) {
  const sh = TIMELINE.find((x) => t >= x.at && t < x.end) ?? TIMELINE[0], s0 = t - sh.at, g = sh.id;
  const st = { x: 540, y: 640, k: 1.9, yaw: 80, gait: g, light: "lantern", lantern: 1, water: g === "plunge" ? 640 + 15 * 1.9 : g === "scramble" ? 640 + 24 * 1.9 : undefined };
  return withRiders(st, s0, 1.9, { yaw: 80 });
}
// two big gallop keys without riders (look checks), then K2 with the lantern light
function big() { let s = "", id = 0; [0, 0.5].forEach((ph, i) => { const h = EH.horse({ x: i * 1100 + 560, y: 850, k: 3.4, view: "side", gait: "gallop", ph, light: "lantern", lantern: 1 }, 0); s += cell(i * 1100, 0, 1100, 1000, gnd(i * 1100, 850, 1100) + h.svg, id++); }); return s; }
// frame 0 check (3qf at 45 deg, K1, 4.6 px/u): the horse alone and with the riders
function f0() { let s = ""; const st = { x: 600, y: 1300, k: 4.6, yaw: 45, gait: "gallop", ph: 0.25, light: "lantern", lantern: 1 }; s += cell(0, 0, 1200, 1500, gnd(0, 1300, 1200) + EH.horse(st, 0).svg, 0); s += cell(1200, 0, 1200, 1500, gnd(1200, 1300, 1200) + withRiders({ ...st, x: 1800 }, 0, 4.6, { yaw: 50 }), 1); return s; }
function k2() { const h = EH.horse({ x: 560, y: 850, k: 3.4, view: "side", gait: "gallop", ph: 0.5, light: "lantern", lantern: 1 }, 0); return cell(0, 0, 1100, 1000, gnd(0, 850, 1100) + h.svg, 0); }
// gaitBlend (MISSING 5): gallop -> canter (0.8 s), canter -> walk (0.8 s), walk -> stand (1.0 s), chained with fromPh / d0; each segment shown at 12 fps from the start of its blend
const SEG1 = { gait: "canter", from: "gallop", blend: 0.8 }, L1 = 2.6;
const SEG2 = { gait: "walk", from: "canter", blend: 0.8, fromPh: EH.gaitPhase(SEG1, L1), d0: EH.travel(SEG1, L1) }, L2 = 2.6;
const SEG3 = { gait: "stand", from: "walk", blend: 1.0, fromPh: EH.gaitPhase(SEG2, L2), d0: EH.travel(SEG2, L2) };
const BSEG = [[SEG1, 0, L1], [SEG2, L1, L1 + L2], [SEG3, L1 + L2, 8]];
const blendHorse = (seg, s0, x, y, k, o = {}) => EH.horse({ ...seg, x, y, k, yaw: 90, light: "lantern", lantern: 1, ...o }, s0);
function ticks(seg, s0, x0, y, w, k) { const tv = EH.travel(seg, s0) * k, step = 100 * k; let s = `<path d="M${x0},${y} H${x0 + w}" stroke="${LINE}" stroke-width="2"/>`; for (let i = -2; i < w / step + 3; i++) { const x = x0 + ((i * step - tv) % (step * Math.ceil(w / step + 3)) + step * Math.ceil(w / step + 3)) % (w + step * 2) - step; if (x > x0 && x < x0 + w) s += `<path d="M${f(x)},${y} v14" stroke="${LINE}" stroke-width="3"/>`; } return s; }
const f = (v) => Math.round(v * 100) / 100;
function blend() {
  let s = "", id = 0; const CW = 400, CH = 300, k = 0.95;
  const frames = [[SEG1, 18], [SEG2, 18], [SEG3, 24]]; let n = 0;
  frames.forEach(([seg, cnt]) => { for (let i = 0; i < cnt; i++, n++) {
    const x0 = (n % 6) * CW, y0 = Math.floor(n / 6) * CH, gy = y0 + 250, s0 = i / 12, h = blendHorse(seg, s0, x0 + 190, gy, k);
    const dots = h.feet.map((q) => `<circle cx="${f(q.at[0])}" cy="${f(q.at[1])}" r="5" fill="${q.planted ? "#6ee07a" : "#ff6a5a"}"/>`).join("");
    s += cell(x0, y0, CW, CH, ticks(seg, s0, x0, gy, CW, k) + h.svg + dots + `<text x="${x0 + 10}" y="${y0 + 24}" font-size="18" fill="#9a94d8" font-family="monospace">${seg.from[0]}>${seg.gait[0]} ${s0.toFixed(2)}</text>`, id++); } });
  return s;
}
function blendcheck(t) {
  const [seg, a] = BSEG.find(([, a, b]) => t >= a && t < b) ?? BSEG[2], s0 = t - a, k = 1.9, y = 640, h = blendHorse(seg, s0, 540, y, k);
  return gnd(0, y, 1080) + h.svg;
}
// MISSING 13 + 22 (EH.horse({ eyeWhite, foam })): row 1 = eyeWhite 0 / .2 / .4 / .6 / .8 / 1 with foam 0 / 0 / .3 / .5 / .8 / 1, side gallop K2, DARK; rows 2-3 = 12 fps strip (t 0..0.92) at eyeWhite .9, foam .8
function eye() {
  let s = "", id = 0; const CW = 400, CH = 330, k = 6, base = { view: "side", gait: "gallop", ph: 0.5, light: "dark", lantern: 0, saddle: 0, shadow: 0, k };
  const cellAt = (i, o, tt, lab) => { const x0 = (i % 6) * CW, y0 = Math.floor(i / 6) * CH;
    const p0 = EH.horse({ ...base, x: 0, y: 0, ...o }, tt), mid = [(p0.nose.x + p0.poll.x) / 2, (p0.nose.y + p0.poll.y) / 2], h = EH.horse({ ...base, x: x0 + CW / 2 - mid[0], y: y0 + CH / 2 - mid[1] + 20, ...o }, tt);
    return cell(x0, y0, CW, CH, h.svg + `<text x="${x0 + 10}" y="${y0 + 24}" font-size="18" fill="#9a94d8" font-family="monospace">${lab}</text>`, id++); };
  [[0, 0], [0.2, 0], [0.4, 0.3], [0.6, 0.5], [0.8, 0.8], [1, 1]].forEach(([ew, fm], i) => { s += cellAt(i, { eyeWhite: ew, foam: fm }, 0.1, `eyeWhite ${ew} foam ${fm}`); });
  for (let i = 0; i < 12; i++) s += cellAt(6 + i, { eyeWhite: 0.9, foam: 0.8 }, i / 12, `t ${(i / 12).toFixed(2)} (.9, .8)`);
  return s;
}
const SHEETS = { turn, gallop, moves, phone, big, f0, k2, blend, eye };
export function draw(t) { LK.mood(Number(process.env.THREAT ?? LK.STATE.LF)); EH.resetIds(); return svg(SHEET === "check" ? check(t) : SHEET === "blendcheck" ? blendcheck(t) : SHEETS[SHEET](t)); }
