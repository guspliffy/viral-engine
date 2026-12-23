// Godfather Death: the proof of the people (P2, 23 Dec 2026).
// USAGE: node tools/svg2d/lib/folklore/cast/gd-people-proof.mjs set=<id[@t],...> [name] [cell width]  -> out/gd/p2/<name>.svg + .jpg
import fs from "node:fs"; import { fileURLToPath } from "node:url"; import { execFileSync } from "node:child_process";
import * as GD from "../../legend-gd-look.mjs"; import * as GP from "../../legend-gd-plan.mjs"; import * as P from "./gd-people.mjs";
const { M, E } = GD, V = GP.VIEWS, c1 = GD.clamp;
const quilt = (y0, y1 = y0, c) => `<path d="M-80 ${y0}Q540 ${(y0 + y1) / 2 - 50} 1160 ${y1}V2000H-80Z" fill="${c ?? M.qblue}" stroke="${E.ink}" stroke-width="7"/>`, box = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" stroke="${E.ink}" stroke-width="7"/>`;
// id, who, pose, view, st(t), { mood, back, mid (before hands), front }
export const CELLS = {
  J2: ["jakob", "pullHead", V.HEADJ.at.j, (t) => ({ pull: c1((t - 0.4) / 0.6), expr: "strain" }), { mood: "lamp", mid: () => box(90, 1130, 900, 800, M.bed) }],
  J6: ["jakob", "bedsideStare", V.BESIDE.at.j, (t) => ({ u: c1(t / 0.5), expr: "fright" }), { mood: "lamp" }],
  J9: ["jakob", "bust", V.EAR.at.j, () => ({ expr: "rigid", streak: 0.5 }), { mood: "lamp" }],
  J9b: ["jakob", "backBust", V.DOORGO.at.j, (t) => ({ drop: c1((t - 0.6) / 0.5), streak: 1 }), { mood: "lamp" }],
  J10: ["jakob", "crouch", V.KNOCK.at.j, (t) => ({ relief: c1((t - 0.8) / 0.6), expr: "relief", streak: 1 }), { mood: "cold", back: () => box(160, 1120, 640, 900, M.bed) }],
  J13: ["jakob", "rip", V.WALL.at.j, (t) => ({ u: c1((t - 0.2) / 0.5), expr: "strain", streak: 1 }), { mood: "cold" }],
  J14: ["jakob", "bust", V.EARWALL.at.j, (t) => ({ breath: 2.5, chest: 1, expr: "breathless", streak: 1 }), { mood: "cold" }],
  J15: ["jakob", "edge", V.BEDSIDE.at.j, (t) => ({ tug: 0.5 - 0.5 * Math.cos(t * 3), expr: "noAnswer", streak: 1 }), { mood: "cold" }],
  J20: ["jakob", "noseLie", V.NOSE.at.j, (t) => ({ wear: "night", laugh: c1(t - 1), expr: "laughSilent", streak: 1 }), { mood: "hope", front: () => "" }],
  J22: ["jakob", "bust", V.JEND.at.j, () => ({ wear: "night", lie: true, expr: "decide", streak: 1 }), { mood: "blue", front: () => quilt(1660) }],
  J24: ["jakob", "bust", V.JCAVE.at.j, () => ({ wear: "night", frost: 1, expr: "happyTears", streak: 1 }), { mood: "cave" }],
  J26: ["jakob", "bust", V.JCAVE.at.j, () => ({ wear: "night", over: true, expr: "tender", pitch: 10 }), { mood: "cave" }],
  J27: ["jakob", "puts", { x: 560, y: 1050, k: 340 }, (t) => ({ u: c1(t / 0.7), rest: c1((t - 1) / 0.5) }), { mood: "cave", candle: 1 }],
};
export function cell(id, t, more = {}) {
  const [who, pose, a, f, x] = CELLS[id]; GD.mood(x.mood ?? "lamp"); const st = { ...a, t, ...f(t), ...more }, b = P[who](pose, st);
  const cd = x.candle ? `<rect x="${b.at.candle[0] - 65}" y="${b.at.candle[1] - 340}" width="130" height="660" fill="${E.flameCore}" stroke="${E.ink}" stroke-width="7"/>` : "";
  return { b, kb: (b.back + b.front + b.hands).length / 1024, svg: (x.back?.() ?? "") + b.back + (cd ? cd + b.front : b.front) + (x.mid?.() ?? "") + b.hands + (x.front?.() ?? "") };
}
const BG = { lamp: "#8a6878", cold: "#565a80", hope: "#94687a", blue: "#48709a", cave: "#5a3850", dawn: "#a890a0", past: "#8a6a44" };
const frame = (x, y, w, h, vb, svg, label, bg) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="${bg}"/>${svg}</svg><text x="${x + 5}" y="${y + 16}" font-family="sans-serif" font-size="14" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${label}</text>`;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL("../../../../../", import.meta.url)), out = root + "out/gd/p2/"; GD.resetIds();
  const [, , what = "set=" + Object.keys(CELLS).join(), name = "set", cw] = process.argv, L = what.split("=")[1].split(","), n = Math.min(L.length, cw ? Math.floor(1200 / +cw) : L.length > 8 ? 7 : 4), w = +(cw ?? Math.floor(1200 / n)), h = Math.round(w * 16 / 9); let s = "", log = [];
  L.forEach((q, i) => { const [id, tt] = q.split("@"), c = cell(id, +(tt ?? 1.3)); log.push(`${id} ${c.kb.toFixed(0)}kb${c.b.miss?.some((m) => m > 2) ? " MISS " + c.b.miss.map((m) => m.toFixed(0)) : ""}`); s += frame((i % n) * w, Math.floor(i / n) * h, w - 2, h - 2, [0, 0, 1080, 1920], c.svg, q + " " + CELLS[id][1], BG[CELLS[id][4].mood]); });
  const W = n * w, H = Math.ceil(L.length / n) * h; fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(out + name + ".svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${GD.defs()}<rect width="${W}" height="${H}" fill="#111"/>${s}</svg>`);
  execFileSync("node", [root + "out/tools/shot.cjs", out + name + ".svg", out + name + ".jpg", String(W), String(H)]); console.log(W, H, log.join(" | "));
}
