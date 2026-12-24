// Was it like this?: PROOF of nb-heads, nb-people-close, base/people/noppera (P).   node tools/svg2d/lib/folklore/cast/nb-people-proof.mjs [heads-1 | heads-2 | turn | frame0 | poses-1 | poses-2 | motion | close | check] [--out dir]
import * as NB from "../../legend-nb-look.mjs";
import { HEADS, EXPR } from "./nb-heads.mjs";
import { snap } from "../../../../../storyboards/series/legend/noppera/tools/snap.mjs";
export const lab = (x, y, s, z = 22) => `<text x="${x}" y="${y}" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke" font-family="sans-serif">${s}</text>`;
export const doc = (W, H, s, bg = NB.M.night2) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${bg}"/>${s}${NB.defs()}</svg>`;
export const all = (h) => h.back + h.front + h.feat;
const args = process.argv.slice(2), oi = args.indexOf("--out"), OUT = oi >= 0 ? args.splice(oi, 2)[1] : "out/nb-people";
const TILE = 300, grid = (cells, cols, k = 200, h = TILE) => { let s = ""; cells.forEach((c, i) => { const x = (i % cols) * TILE + TILE / 2, y = Math.floor(i / cols) * h + h * 0.52; s += all(HEADS[c.who]({ x, y, k: c.k ?? k, t: 1, ...c })) + lab(x - TILE / 2 + 6, y - h * 0.52 + 22, c.label ?? `${c.who} ${typeof c.expr === "string" ? c.expr : ""} ${c.yaw ?? 0}`); }); return doc(cols * TILE, Math.ceil(cells.length / cols) * h, s); };
export const SHEETS = {
  "turn": () => grid([0, 28, 48, 72, 90, 125, 155, 180].flatMap((yaw) => [["shiro", "calm"], ["wife", "soft"], ["haru", "soft"], ["old", "warm"], ["guard", "friendly"]].map(([who, expr]) => ({ who, expr, yaw, real: 0 }))).sort((a, b) => ["shiro", "wife", "haru", "old", "guard"].indexOf(a.who) - ["shiro", "wife", "haru", "old", "guard"].indexOf(b.who)), 8, 170),
  "heads-1": () => grid(Object.keys(EXPR.shiro).map((expr, i) => ({ who: "shiro", expr, yaw: [-28, 12, 30, -8, 0][i % 5], face: expr === "shock" ? "noMouth" : undefined, talk: 0 })), 6, 205),
  "heads-2": () => grid([...Object.keys(EXPR.wife).map((expr, i) => ({ who: "wife", expr, yaw: [0, -34, -12, 20][i % 4] })), { who: "haru", yaw: 8 }, { who: "haru", yaw: 8, real: 1, expr: "calling" }, { who: "haru", yaw: 60 }, ...[0, -40, 30].map((yaw) => ({ who: "old", expr: "warm", yaw })), ...Object.keys(EXPR.guard).map((expr, i) => ({ who: "guard", expr, yaw: [-14, 72, 30][i % 3] })), { who: "guard", expr: "breathIn", yaw: 72 }, { who: "old", expr: "warm", yaw: 0, talk: 0.6 }], 6, 205),
};
export async function show(name, w = 1200) { NB.resetIds(); NB.mood("stall"); const svg = SHEETS[name](), m = svg.match(/viewBox="0 0 (\d+) (\d+)"/), sc = Math.min(1, w / Math.max(+m[1], +m[2])); await snap([{ svg, label: name }], `${OUT}/${name}.jpg`, { w: Math.round(+m[1] * sc), cols: 1, crop: [0, 0, +m[1], +m[2]] }); console.log(name, Math.round(svg.length / 1024) + " KB"); }
if (process.argv[1]?.endsWith("nb-people-proof.mjs")) for (const n of args.length ? args : Object.keys(SHEETS)) await show(n);
