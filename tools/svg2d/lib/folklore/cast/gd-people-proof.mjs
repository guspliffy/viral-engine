// Godfather Death: the proof of the people (P2, 23 Dec 2026).
// USAGE: node tools/svg2d/lib/folklore/cast/gd-people-proof.mjs set=<id[@t],...> [name] [cell width]  -> out/gd/p2/<name>.svg + .jpg     | sheets <dir>  -> people-jakob, people-anna, people-small, people-moves .jpg
import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { execFileSync } from "node:child_process";
import * as GD from "../../legend-gd-look.mjs"; import * as GP from "../../legend-gd-plan.mjs"; import * as P from "./gd-people.mjs";
const { M, E } = GD, V = GP.VIEWS, c1 = GD.clamp;
const quilt = (y0, y1 = y0, c) => `<path d="M-80 ${y0}Q540 ${(y0 + y1) / 2 - 50} 1160 ${y1}V2000H-80Z" fill="${c ?? M.qblue}" stroke="${E.ink}" stroke-width="7"/>`, box = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${E.ink}" stroke-width="7"/>`;
const hem = (x, y) => `<path d="M${x} ${y}Q${x + 300} ${y - 60} 1160 ${y - 10}V${y + 230}H${x - 10}Z" fill="${M.qblue}" stroke="${E.ink}" stroke-width="7"/>`;
// id, who, pose, view, st(t), { mood, back, mid (before hands), front }
export const CELLS = {
  J2: ["jakob", "pullHead", V.HEADJ.at.j, (t) => ({ pull: c1((t - 0.4) / 0.6), expr: "strain" }), { mood: "lamp", mid: () => box(90, 1130, 900, 800, M.bed) }],
  J6: ["jakob", "bedsideStare", V.BESIDE.at.j, (t) => ({ u: c1(t / 0.5), expr: "fright" }), { mood: "lamp" }],
  J9: ["jakob", "bust", V.EAR.at.j, () => ({ expr: "rigid", streak: 0.5 }), { mood: "lamp" }],
  J9b: ["jakob", "backBust", V.DOORGO.at.j, (t) => ({ drop: c1((t - 0.6) / 0.5), streak: 1 }), { mood: "lamp" }],
  J10: ["jakob", "crouch", V.KNOCK.at.j, (t) => ({ relief: c1((t - 0.8) / 0.6), expr: "relief", streak: 1 }), { mood: "cold", back: () => box(160, 1120, 640, 900, M.bed) }],
  J13: ["jakob", "rip", V.WALL.at.j, (t) => ({ u: c1((t - 0.2) / 0.5), expr: "strain", streak: 1 }), { mood: "cold", back: () => box(160, 1150, 760, 500, M.bed) }],
  J14: ["jakob", "bust", V.EARWALL.at.j, (t) => ({ breath: 2.5, chest: 1, expr: "breathless", streak: 1 }), { mood: "cold" }],
  J15: ["jakob", "edge", V.BEDSIDE.at.j, (t) => ({ tug: 0.5 - 0.5 * Math.cos(t * 3), expr: "noAnswer", streak: 1 }), { mood: "cold" }],
  J20: ["jakob", "noseLie", V.NOSE.at.j, (t) => ({ wear: "night", laugh: c1(t - 1), expr: "laughSilent", streak: 1 }), { mood: "hope", front: () => "" }],
  J22: ["jakob", "bust", V.JEND.at.j, () => ({ wear: "night", lie: true, expr: "decide", streak: 1 }), { mood: "blue", front: () => quilt(1660) }],
  J24: ["jakob", "bust", V.JCAVE.at.j, () => ({ wear: "night", frost: 1, expr: "happyTears", streak: 1 }), { mood: "cave" }],
  J26: ["jakob", "bust", V.JCAVE.at.j, () => ({ wear: "night", over: true, expr: "tender", pitch: 10 }), { mood: "cave" }],
  J27: ["jakob", "puts", { x: 560, y: 1050, k: 340 }, (t) => ({ u: c1(t / 0.7), rest: c1((t - 1) / 0.5) }), { mood: "cave", candle: 1 }],
  J3: ["jakob", "top", {}, (t) => ({ deg: 90 * c1(t / 2), strain: c1(t / 0.3), expr: "strain" }), { mood: "lamp", back: (t) => `<g transform="rotate(${90 * c1(t / 2)} 540 930)">${box(340, 500, 400, 860, M.bed)}</g>` }],
  J19: ["jakob", "topCard", { ...V.TOPCARD.at.j, k: 162 }, () => ({ expr: "hope", streak: 1 }), { mood: "hope", back: () => box(270, 450, 540, 1180, M.linen), mid: () => box(290, 870, 500, 340, M.qgreen) }],
  P15: ["pair", 15, V.BEDSIDE.at.a, () => ({}), { mood: "cold" }], P17: ["pair", 17, V.BEDSIDE.at.a, () => ({}), { mood: "cold" }],
  J10A: ["jakob", "shove", V.FOOT.at.j, (t, u = c1(t / 0.8)) => ({ u, board: [317 + 46 * u, 1030], expr: "strain", streak: 1 }), { mood: "cold", back: (t) => box(290 + 46 * c1(t / 0.8), 1030, 640, 400, M.bed) }],
  J18: ["jakob", "lieDown", V.SIDEBED.at.j0, (t) => ({ u: c1(t / 2), wear: "night", expr: "relief", streak: 1 }), { mood: "hope", mid: () => quilt(1126, 1090) }],
  J23: ["jakob", "tiny", V.CAVEWIDE.at.j, () => ({ frost: 1, wear: "night", streak: 1 }), { mood: "cave" }],
  J25: ["jakob", "takes", V.CAVETWO.at.j, (t) => ({ wear: "night", take: c1(t / 0.8), turn: c1((t - 1.1) / 0.9), frost: 1 - c1((t - 0.6) / 0.8), expr: "tender" }), { mood: "cave", candle: 2 }],
  A1: ["anna", "pillowLow", V.DOORLOW.at.a, () => ({ expr: "still" }), { mood: "lamp", mid: () => `<path d="M300 1330Q600 1240 830 1330L1160 1560V900H100Z" fill="${M.qblue}" opacity=".5"/>` }],
  A2: ["anna", "pillowFront", V.HEADJ.at.a, () => ({ expr: "afraid" }), { mood: "lamp", back: () => box(160, 1100, 760, 500, M.linen), front: () => quilt(1790) }],
  A3: ["anna", "top", { ...V.TOPCARD.at.a, k: 162 }, () => ({ rot: 180, expr: "smile" }), { mood: "hope", mid: () => box(270, 700, 540, 560, M.qblue) }],
  A10: ["anna", "propped", V.FOOT.at.a, () => ({ expr: "wary" }), { mood: "cold", mid: () => hem(464, 1137) }],
  A15: ["anna", "sit", V.BEDSIDE.at.a, (t) => ({ tug: 0.5 - 0.5 * Math.cos(t * 3), expr: "wary" }), { mood: "cold", mid: () => quilt(1430) }],
  A17: ["anna", "sit", V.BEDSIDE.at.a, () => ({ baby: true, expr: "pressed" }), { mood: "cold", mid: () => quilt(1530), held: 1 }],
  A18: ["anna", "propped", V.SIDEBED.at.a, () => ({ expr: "puzzled" }), { mood: "hope", mid: () => hem(322, 1085) }],
  A29: ["anna", "pillowFront", V.FEET.at.a, () => ({ out: 1, rosy: 1, expr: "wake" }), { mood: "dawn", back: () => box(60, 960, 960, 400, M.linen), mid: () => `<ellipse cx="775" cy="1090" rx="86" ry="165" fill="${M.white}" stroke="${E.ink}" stroke-width="7"/>`, front: () => quilt(1290) }],
  B8: ["boy", "bag", V.EAR.at.boy, (t) => ({ weigh: c1(t / 0.4), nod: c1((t - 1) / 0.6), expr: "brave" }), { mood: "past" }],
  C5: ["baby", "fistRim", { ...V.CRADLECLOSE.at.fist, k: 480 }, () => ({}), { mood: "lamp", mid: () => "" }],
  C7: ["baby", "cradle", V.CRADLE.at.b, (t) => ({ grab: c1((t - 0.8) / 0.4), expr: "calm" }), { mood: "past" }],
  C16: ["baby", "cradle", V.CRADLE.at.b, () => ({ laugh: 1, wave: 1, expr: "laugh" }), { mood: "cold" }],
  C17: ["baby", "held", V.BEDSIDE.at.b, (t) => ({ reach: c1(t / 0.6), expr: "delight" }), { mood: "cold" }],
};
export function cell(id, t, more = {}) {
  const [who, pose, a, f, x] = CELLS[id]; GD.mood(x.mood ?? "lamp");
  if (who === "pair") { const j = P.jakob("edge", { ...V.BEDSIDE.at.j, t, streak: 1, expr: "noAnswer", tug: 0.5 }), c = pose === 17 ? P.baby("held", { ...V.BEDSIDE.at.b, t, expr: "delight", air: [V.BEDSIDE.at.air.x, V.BEDSIDE.at.air.y] }) : null, an = P.anna("sit", { ...a, t, expr: "wary", tug: 0.5, ...(c ? { baby: true, seat: c.at.seat, back: c.at.back } : { sleeve: j.at.sleeve, sleeveDir: j.at.sleeveDir }) });
    const seq = (c ? c.back + c.front + c.hands + an.hands + j.back + j.front + j.hands : j.back + j.front + j.hands + an.hands); return { b: an, kb: 0, raw: { a: an.back + an.front, h: seq }, svg: an.back + an.front + quilt(1430) + seq }; } const st = { ...a, t, ...f(t), ...more }, b = P[who](pose, st);
  const cd = x.candle === 2 ? `<rect x="${b.at.candle[0] - 34}" y="${b.at.candle[1] - 260}" width="68" height="420" rx="8" fill="${E.flameCore}" stroke="${E.ink}" stroke-width="7"/>` : x.candle ? `<rect x="${b.at.candle[0] - 65}" y="${b.at.candle[1] - 340}" width="130" height="660" fill="${E.flameCore}" stroke="${E.ink}" stroke-width="7"/>` : "";
  if (x.held) { const c = P.baby("held", { ...V.BEDSIDE.at.b, t, expr: "delight" }), b2 = P.anna("sit", { ...st, seat: c.at.seat, back: c.at.back }); return { b: b2, kb: (b2.back + b2.front + b2.hands).length / 1024, svg: b2.back + b2.front + x.mid() + c.back + c.front + c.hands + b2.hands }; }
  return { b, kb: (b.back + b.front + b.hands).length / 1024, svg: (x.back?.(t) ?? "") + b.back + (cd && x.candle === 1 ? cd + b.front : b.front + cd) + (x.mid?.() ?? "") + b.hands + (x.front?.() ?? "") };
}
// limbgate: node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/gd-people-proof.mjs     every pose for 2 s
const IDS = Object.keys(CELLS), SEC = 2;
export const DURATION = IDS.length * SEC, TIMELINE = IDS.map((id, i) => ({ id, at: i * SEC, t0: i * SEC, t1: (i + 1) * SEC, start: i * SEC, end: (i + 1) * SEC, dur: SEC, scene: id }));
export function draw(T) { GD.resetIds(); const i = Math.max(0, Math.min(IDS.length - 1, Math.floor(T / SEC + 1e-9))), c = cell(IDS[i], T - i * SEC); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${GD.defs()}<rect width="1080" height="1920" fill="${BG[CELLS[IDS[i]][4].mood]}"/>${c.svg}</svg>`; }
const BG = { lamp: "#8a6878", cold: "#565a80", hope: "#94687a", blue: "#48709a", cave: "#5a3850", dawn: "#a890a0", past: "#8a6a44" };
const frame = (x, y, w, h, vb, svg, label, bg) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="${bg}"/>${svg}</svg><text x="${x + 5}" y="${y + 16}" font-family="sans-serif" font-size="14" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${label}</text>`;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL("../../../../../", import.meta.url)), out = root + "out/gd/p2/"; GD.resetIds();
  if (process.argv[2] === "sheets") {
    const dir = process.argv[3], put = (name, W, H, body) => { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(out + name + ".svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${GD.defs()}<rect width="${W}" height="${H}" fill="#111"/>${body}</svg>`); execFileSync("node", [root + "out/tools/shot.cjs", out + name + ".svg", out + name + ".jpg", String(W), String(H)]); fs.copyFileSync(out + name + ".jpg", dir + "/" + name + ".jpg"); console.log(name, W, H); };
    const grid = (L, n, w, h, vb = () => [0, 0, 1080, 1920], y0 = 0) => L.map((q, i) => { const [id, tt] = q.split("@"), c = cell(id, +(tt ?? 1.3)); return frame((i % n) * w, y0 + Math.floor(i / n) * h, w - 2, h - 2, vb(id, i), c.svg, `${CELLS[id][0] === "pair" ? "sit + edge" : CELLS[id][1]} ${id.replace(/^[A-Z]/, "")}`, BG[CELLS[id][4].mood]); }).join("");
    GD.resetIds(); put("people-jakob", 1197, 912, grid(["J2", "J3@0.4", "J3@1.6", "J6", "J9", "J9b", "J10A@0.4", "J10", "J13@0.8", "J14", "J15", "P15", "J18@0", "J18@2", "J19", "J20", "J22", "J23", "J24", "J26", "J27@0.8"], 7, 171, 304));
    GD.resetIds(); put("people-anna", 1200, 1066, grid(["A1", "A2", "A3", "A10", "P15", "P17", "A18", "A29"], 4, 300, 533));
    const near = { B8: [60, 840, 700, 1080], C5: [330, 760, 500, 771], C7: [380, 940, 560, 864], C16: [380, 940, 560, 864], C17: [470, 1010, 520, 802] }; GD.resetIds(); put("people-small", 1200, 797, grid(["B8", "C5", "C7@1.6", "C16", "C17"], 5, 240, 370, (id) => near[id]) + grid(["B8", "C5", "C7@1.6", "C16", "P17"], 5, 240, 427, undefined, 370));
    const row = (id, y, vb, n, st) => Array.from({ length: n }, (_, i) => frame((i % 8) * 150, y + Math.floor(i / 8) * 166, 148, 164, vb, cell(id, i / 12, st(i / (n - 1), i / 12)).svg, `${CELLS[id][1]} f${i * 2.5 | 0}`, BG[CELLS[id][4].mood])).join("");
    GD.resetIds(); put("people-moves", 1200, 996, row("J10A", 0, [0, 560, 850, 950], 8, () => ({})) + row("J13", 166, [0, 940, 860, 960], 8, (u) => ({ u })) + row("J18", 332, [250, 540, 780, 870], 16, (u) => ({ u })) + row("J25", 664, [0, 740, 1050, 1170], 16, (u) => ({ take: c1(u / 0.45), turn: c1((u - 0.5) / 0.5), frost: 1 - c1((u - 0.35) / 0.45) }))); process.exit(0);
  }
  const [, , what = "set=" + Object.keys(CELLS).join(), name = "set", cw] = process.argv, L = what.split("=")[1].split(","), n = Math.min(L.length, cw ? Math.floor(1200 / +cw) : L.length > 8 ? 7 : 4), w = +(cw ?? Math.floor(1200 / n)), h = Math.round(w * 16 / 9); let s = "", log = [];
  L.forEach((q, i) => { const [id, tt] = q.split("@"), c = cell(id, +(tt ?? 1.3)); log.push(`${id} ${c.kb.toFixed(0)}kb${c.b.miss?.some((m) => m > 2) ? " MISS " + c.b.miss.map((m) => m.toFixed(0)) : ""}`); s += frame((i % n) * w, Math.floor(i / n) * h, w - 2, h - 2, [0, 0, 1080, 1920], c.svg, q + " " + CELLS[id][1], BG[CELLS[id][4].mood]); });
  const W = n * w, H = Math.ceil(L.length / n) * h; fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(out + name + ".svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${GD.defs()}<rect width="${W}" height="${H}" fill="#111"/>${s}</svg>`);
  execFileSync("node", [root + "out/tools/shot.cjs", out + name + ".svg", out + name + ".jpg", String(W), String(H)]); console.log(W, H, log.join(" | "));
}
