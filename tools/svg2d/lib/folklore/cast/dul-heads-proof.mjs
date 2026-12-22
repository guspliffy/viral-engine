// Proof sheets of the Dullahan film's three heads (K1).   node tools/svg2d/lib/folklore/cast/dul-heads-proof.mjs <kate | tom | gran | two | motion | views | key> [outdir]
// It is also a board (TIMELINE, draw(t)) for the gates:  node tools/svg2d/headcheck.mjs tools/svg2d/lib/folklore/cast/dul-heads-proof.mjs
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as DU from "../../legend-dul-look.mjs";
import { kateHead, tomHead, granHead, blinkAt, KATE_EXPR, TOM_EXPR, GRAN_EXPR } from "./dul-heads.mjs";
const REF = "/home/user/viral-engine/storyboards/series/legend/dullahan/design/ref/", { M, E } = DU, F = { kate: kateHead, tom: tomHead, gran: granHead }, EX = { kate: KATE_EXPR, tom: TOM_EXPR, gran: GRAN_EXPR };
const lab = (s, x, y, z = 17) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`, eio = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
// a stand-in bust: neck and sloping shoulders
export function bust(h, k, who, o = {}) {
  const [x, y] = h.at.neckTop, X = (v) => x + v * k, Y = (v) => y + v * k, c = who === "kate" ? M.dress : who === "tom" ? M.shirt : o.coat ? M.coat : M.grey, lw = Math.max(3.5, .027 * k), nw = who === "gran" ? .1 : .115;
  return `<path d="M${X(-nw)},${Y(-.1)} L${X(-nw - .01)},${Y(.42)} H${X(nw + .01)} L${X(nw)},${Y(-.1)}Z" fill="${M.skin}" stroke="${E.ink}" stroke-width="${lw}"/><path d="M${X(-nw - .06)},${Y(.27)} C${X(-.3)},${Y(.36)} ${X(-.56)},${Y(.36)} ${X(-.66)},${Y(.75)} L${X(-.72)},${Y(2)} H${X(.72)} L${X(.66)},${Y(.75)} C${X(.56)},${Y(.36)} ${X(.3)},${Y(.36)} ${X(nw + .06)},${Y(.27)} Q${x},${Y(.4)} ${X(-nw - .06)},${Y(.27)}Z" fill="${c}" stroke="${E.ink}" stroke-width="${lw}"/>`;
}
export const person = (who, o) => { const h = F[who](o); return h.back + bust(h, o.k, who, o) + h.front; };
const cell = (x, y, w, h, n2, who, o, bg) => `<svg x="${x}" y="${y}" width="${w - 5}" height="${h - 5}" viewBox="0 0 ${w - 5} ${h - 5}"><rect width="${w}" height="${h}" fill="${bg ?? M.wallD}"/>${person(who, { x: w * (o.hx ?? .5), y: h * (o.hy ?? .42), t: 1.2, ...o })}${lab(n2, 7, 20)}</svg>`;
const img = (f, x, y, w, h, vb, iw) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb}" preserveAspectRatio="xMidYMid slice"><image href="file://${REF}${f}" width="${iw}"/></svg>`;
async function sheet(name, W, H, body, out, max = 1200) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${DU.defs()}<rect width="${W}" height="${H}" fill="#241c30"/>${body}</svg>`, dir = mkdtempSync(`${tmpdir()}/dh-`);
  mkdirSync(out, { recursive: true }); writeFileSync(dir + "/p.html", `<body style="margin:0">${svg}</body>`); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + dir + "/p.html"); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "90", `${out}/${name}.jpg`]); console.log(`${out}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const LOOKS = { shock: [.7, 0], fear: [.8, 0], terror: [.8, .1], lie: [.6, -.1], pleading: [.5, -.6], scared: [.8, .1], urgent: [.6, 0], farewell: [-.3, 0], listening: [.8, -.2] };
const VIEW = [-35, 0, 12, 35, 60, 85, 110, 145, 180];
function people(who, big) {
  DU.mood("room"); let s = ""; const n = VIEW.length; VIEW.forEach((y, i) => { s += cell(i * 178, 0, 178, 260, `yaw ${y}`, who, { k: 135, yaw: y, bodyYaw: Math.abs(y) > 100 ? 180 : y }); });
  const w = 267, h = 330; Object.keys(EX[who]).forEach((e, i) => { s += cell((i % 6) * w, 260 + Math.floor(i / 6) * h, w, h, e, who, { k: 220, yaw: who === "gran" && i % 3 === 2 ? 0 : 35, expr: e, look: LOOKS[e] ?? [.25, 0], hy: .4 }); });
  const y0 = 260 + Math.ceil(Object.keys(EX[who]).length / 6) * h; return [s + big(y0), 1602, y0];
}
const SHEETS = {
  async views(out) { let s = ""; const Y = [-60, -35, -12, 0, 12, 35, 60, 75, 85, 98, 109, 111, 130, 145, 165, 180]; DU.mood("room"); ["kate", "tom", "gran"].forEach((p, j) => Y.forEach((y, i) => { s += cell((i % 8) * 200, (j * 2 + Math.floor(i / 8)) * 250, 200, 250, `${y}`, p, { k: 145, yaw: y, bodyYaw: Math.abs(y) > 100 ? 180 : y }); })); await sheet("views", 1600, 1500, s, out, 1600); },
  async key(out) {   // beside the keys at the same size
    DU.mood("room"); let s = img("crop-I1-faces.jpg", 0, 0, 560, 700, "0 225 290 362", 503);
    s += cell(565, 0, 560, 700, "ours, room", "kate", { k: 420, yaw: 85, expr: "shock", look: [.9, 0], hx: .465, hy: .375, light: { from: 1, a: .5, cold: .1 } });
    s += img("crop-I4-kids.jpg", 0, 705, 560, 560, "40 125 390 390", 838); DU.mood("cold"); const L = { from: 1, a: 1, cold: 1 };
    s += `<svg x="565" y="705" width="560" height="560" viewBox="40 125 390 390"><rect width="900" height="900" fill="${M.floorD}"/>${person("kate", { x: 178, y: 269, k: 268, yaw: 38, expr: "shock", look: [.8, .15], light: L, t: 1 })}${person("tom", { x: 322, y: 376, k: 222, yaw: 35, expr: "scared", look: [.85, 0], light: L, t: 1 })}</svg>`;
    await sheet("key", 1130, 1270, s, out);
  },
  async kate(out) { const [s, W, y] = people("kate", (y) => { DU.mood("midnight"); let q = cell(0, y, 801, 800, "shot 36, k 470, his light at the eyes", "kate", { k: 470, yaw: 0, expr: "dread", hy: .42, light: { from: 1, a: .5, cold: 1, below: .82 }, mirror: 1 }); DU.mood("cold"); return q + cell(801, y, 801, 800, "shot 17, k 470, lie, his light", "kate", { k: 470, yaw: 28, expr: "lie", hy: .42, look: [.7, 0], light: { from: 1, a: 1, cold: 1 } }); }); await sheet("heads-kate", W, y + 800, s, out); },
  async tom(out) { const [s, W, y] = people("tom", (y) => { DU.mood("cold"); const q = cell(0, y, 801, 640, "shot 15, tears, his light", "tom", { k: 400, yaw: 32, expr: "tearful", look: [.7, -.2], drop: .5, light: { from: 1, a: 1, cold: 1 } }); DU.mood("glass"); return q + cell(801, y, 801, 640, "shot 19, ember light", "tom", { k: 400, yaw: -20, expr: "shocked", look: [-.5, 0], light: { from: -1, a: .8 } }); }); await sheet("heads-tom", W, y + 640, s, out); },
  async gran(out) { const [s, W, y] = people("gran", (y) => { DU.mood("glass"); const q = cell(0, y, 801, 700, "shot 22, tender", "gran", { k: 420, yaw: -28, bodyYaw: -28, coat: 1, expr: "tender", look: [-.4, .5], light: { from: -1, a: .9 } }); return q + cell(801, y, 801, 700, "shot 29, order, his light", "gran", { k: 420, yaw: 42, coat: 1, expr: "order", look: [.8, 0], light: { from: 1, a: 1, cold: 1 } }); }); await sheet("heads-gran", W, y + 700, s, out); },
  async two(out) { DU.mood("room"); let s = ""; const o = { yaw: 35, pitch: -6, look: [.3, -.1], light: { from: 1, a: .8 } }; ["kate", "gran"].forEach((p, i) => { s += cell(i * 600, 0, 600, 720, i ? "Grandma, 75" : "Kate, 10", p, { ...o, k: 400, hy: .4 }) + cell(i * 600, 720, 300, 330, "k 150", p, { ...o, k: 150 }) + cell(i * 600 + 300, 720, 300, 330, "front", p, { ...o, yaw: 0, k: 200 }); }); await sheet("heads-two-kates", 1200, 1050, s, out); },
  async motion(out) {
    let s = ""; const n = 12, w = 160, h = 240; DU.mood("room"); const row = (r, lb, who, f) => { for (let i = 0; i < n; i++) s += cell(i * w, r * h, w, h, i ? "" : lb, who, { k: 120, x: 80, y: 92, t: i / 12, ...f(i / 12, i) }); };
    row(0, "Kate, 60 deg in 8 f", "kate", (t) => { const Y = (q) => -25 + 60 * eio((q - .25) / .3); return { yaw: Y(t), bodyYaw: 20, look: [eio((t - .15) / .1) * (1 - eio((t - .4) / .2)), 0], x: 80 + Y(t) * .35, past: (q) => ({ x: 80 + Y(q) * .35, y: 92, roll: 0 }) }; });
    row(1, "blink", "kate", (t, i) => ({ yaw: 30, blink: [0, 0, .7, 1, .8, .2, 0, 0, 0, 0, 0, 0][i] })); row(2, "talk", "tom", (t, i) => ({ yaw: 30, expr: "urgent", talk: [0, .5, .9, .4, .1, .7, 1, .3, 0, .6, .2, 0][i] }));
    row(3, "smile fades, listens", "kate", (t, i) => ({ yaw: 20, expr: i < 6 ? { from: "relief", to: "smileFades", u: eio((i - 1) / 5) } : { from: "smileFades", to: "listening", u: eio((i - 6) / 4) }, look: [eio((i - 7) / 2) * .8, 0] }));
    row(4, "farewell 140 to 60", "gran", (t, i) => ({ yaw: 145 - 85 * eio(i / 9), bodyYaw: 180, coat: 1, expr: { from: "calm", to: "farewell", u: eio((i - 5) / 5) } })); row(5, "throb", "gran", (t, i) => ({ yaw: 20, coat: 1, expr: "resolve", light: { from: 1, a: .35, cold: 1, throb: [0, 1, .6, .3, .1, 0, 0, 1, .6, .3, .1, 0][i] } }));
    await sheet("heads-motion", n * w, 6 * h, s, out, 1400);
  },
};
// ---- the proof board for the gates ----
export const TIMELINE = [{ name: "turn", t0: 0, t1: 3 }, { name: "talk", t0: 3, t1: 6 }], DURATION = 6;
export function draw(t) {
  DU.resetIds(); DU.mood("room"); const u = t % 3, Y = (q) => -50 + 230 * eio((q - .3) / 2.4), o = (x) => ({ x, y: 700, k: 300, t, yaw: Y(u), bodyYaw: 20, pitch: 6 * Math.sin(t), roll: 5 * Math.sin(t * 1.3), blink: blinkAt(t, 1), talk: t > 3 ? .5 + .5 * Math.sin(t * 20) : 0 });
  return `<rect width="1080" height="1920" fill="${M.wall}"/>` + person("kate", o(250)) + person("gran", o(620)) + person("tom", o(900));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const w = process.argv[2] ?? "views"; if (!SHEETS[w]) throw new Error("sheets: " + Object.keys(SHEETS).join(" ")); await SHEETS[w](process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/dullahan/sheets"); }
