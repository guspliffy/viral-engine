// Proof sheets + gate board of Mama, Mateo and the sleepers (task B2).   node .../lb-mama-proof.mjs <sheet ...|all> [--out dir]     sheets: mama-heads mama-poses mama-hands sleepers
//   gates: node tools/svg2d/limbgate.mjs <this file>   node tools/svg2d/headcheck.mjs <this file>
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as LB from "../../legend-lb-look.mjs";
import * as BP from "../../legend-lb-plan.mjs";
import * as H from "./lb-mama-heads.mjs";
import * as MA from "./lb-mama.mjs";
const REF = "/home/user/viral-engine/storyboards/series/legend/lobizon/design/ref/", CLI = process.argv[1]?.endsWith("lb-mama-proof.mjs"), args = process.argv.slice(2), oi = args.indexOf("--out"), OUT = oi >= 0 ? args[oi + 1] : "/mnt/project-files/videos/folklore-legend/lobizon/sheets";
const lab = (s, x, y, z = 20) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const crop = (f, [sx, sy, sw, sh], x, y, w, h) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${sx} ${sy} ${sw} ${sh}" preserveAspectRatio="xMidYMid slice"><image href="file://${REF}${f}" width="619" height="1100"/></svg>`;
let BR = null;
async function sheet(name, W, Hh, body, o = {}) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"); BR ??= await chromium.launch();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${W}" height="${Hh}" viewBox="0 0 ${W} ${Hh}">${LB.defs()}<rect width="${W}" height="${Hh}" fill="${o.bg ?? "#5a4a5e"}"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/lbm-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const p = await BR.newPage({ viewport: { width: W, height: Hh } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await p.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${o.max ?? 1200}x${o.max ?? 1200}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(name, W, Hh, Math.round(svg.length / 1024) + " KB");
}
const all = (h) => h.back + h.front, kb = (s) => Math.round(s.length / 1024) + "KB";
// stand-ins for what E draws: a bed, a pillow, a striped blanket over a hill
const pil = (x, y, w, h, r = 0) => `<g transform="rotate(${r} ${x} ${y})"><rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" rx="${h * 0.3}" fill="${LB.M.pillow}" stroke="${LB.E.ink}" stroke-width="6"/></g>`;
const blan = (d, n) => { const id = LB.uid("z"); return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${LB.M["b" + n]}" stroke="${LB.E.ink}" stroke-width="8"/><g clip-path="url(#${id})">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<rect x="-300" y="${1050 + i * 80}" width="1700" height="14" fill="${LB.M.stripe}" opacity=".6"/>`).join("")}</g>`; };
const flower = (g) => `<path d="M${g[0]} ${g[1] - 40}L${g[0] - 20} ${g[1] + 60}" stroke="${LB.E.ink}" stroke-width="8"/><circle cx="${g[0]}" cy="${g[1] - 44}" r="24" fill="${LB.M.flower}" stroke="${LB.E.ink}" stroke-width="5"/>`;
export const PIC = {
  fore: (t, u) => { const m = MA.who("mateo", "bed", t, "FORE", { expr: "cold", talk: 0 }), a = MA.who("mama", "forehead", t, "FORE", { u: Math.min(1, u * 2), brow: m.at.brow }); return a.back + `<rect x="60" y="1200" width="960" height="560" fill="${LB.M.sheet}" stroke="${LB.E.ink}" stroke-width="7"/>` + pil(270, 1150, 420, 230, -16) + m.back + blan(m.hill, 6) + m.arm + a.hands; },
  tie: (t, u) => { const w = MA.who("mateo", "bed", t, "FORE", {}).at.wrist, a = MA.who("mama", "tie", t, "FORE", { tie: u, wrist: w }), m = MA.who("mateo", "bed", t, "FORE", { expr: "asleep", ribbon: a.at.ribbon }); return a.back + `<rect x="60" y="1200" width="960" height="560" fill="${LB.M.sheet}" stroke="${LB.E.ink}" stroke-width="7"/>` + pil(270, 1150, 420, 230, -16) + m.back + blan(m.hill, 6) + m.arm + a.hands; },
  cross: (t, u) => `<rect y="1400" width="1080" height="600" fill="${LB.M.earth}"/>` + `<path d="M500 1500V1250M410 1330H590" stroke="${LB.M.cross}" stroke-width="36"/>` + MA.who("mama", "lay", t, "CROSS", { u: Math.min(1, u * 1.5), held: { R: flower } }).svg,
  bars: (t, u) => { const m = MA.who("mateo", "bed", t, "BARS", { ribbon: true }), a = MA.who("mama", "sitDown", t, "BARS", { u: Math.min(1, u * 1.4), wrist: m.at.wrist }); return a.back + `<rect x="150" y="1290" width="760" height="300" fill="${LB.M.sheet}" stroke="${LB.E.ink}" stroke-width="6"/>` + pil(800, 1215, 300, 170, 16) + m.back + blan(m.hill, 6) + m.arm + a.hands; },
  looks: (t, u) => MA.who("mama", "looks", t, "LOOKS", u < 0.4 ? { expr: { from: "see", to: "out", u: u * 2.5 } } : { count: (u - 0.4) / 0.6 * 7 }).svg,
  run: (t) => `<rect x="130" y="400" width="270" height="990" fill="${LB.M.door}"/><rect x="400" y="470" width="430" height="860" fill="${LB.M.lampG}"/>` + MA.who("mama", "stand", t, "RUN", {}).svg,
  over: (t, u) => `<rect x="0" y="120" width="210" height="1800" fill="${LB.M.door}"/>` + MA.who("mama", "over", t, "OVER", { reach: Math.max(0, u * 2 - 1), smile: Math.max(0, Math.min(1, u * 3 - 1)), talk: 0, hairBlow: u < 0.3 ? 0.8 : 0 }).svg,
  hold: (t, u) => { const h = MA.mamaHands({ t, tight: u, flinch: Math.max(0, Math.sin(u * 9) * (1 - u)) }), g = LB.mix(LB.M.tskin, LB.M.hide, u); return h.under + `<path d="M-60 990C150 1000 260 1010 330 1010C480 960 640 960 780 1040C820 1080 790 1130 700 1140C560 1160 420 1160 330 1150C200 1160 60 1170 -60 1180Z" fill="${g}" stroke="${LB.E.ink}" stroke-width="8"/>` + h.over; },
  bolt: (t, u) => [860, 1290].map((y) => `<rect x="310" y="${y - 34}" width="420" height="68" rx="14" fill="${LB.M.iron}" stroke="${LB.E.ink}" stroke-width="8"/>`).join("") + MA.boltHand({ t, find: u }).svg,
  foot: (t, u) => `<rect y="1200" width="1080" height="700" fill="${LB.M.sheet}"/>` + (() => { const f = MA.foot({ t, slip: u }); return f.skirt + `<path d="M0 1100H1080V1500H0Z" fill="${LB.M.sheet}" stroke="${LB.E.ink}" stroke-width="7"/>` + f.sheet + f.foot + f.blanket; })(),
  standMama: (t, u, yaw = 0) => MA.who("mama", "stand", t, null, { x: 540, y: 480, k: 175, yaw, expr: "calm" }).svg, standMateo: (t, u, yaw = 0) => MA.who("mateo", "stand", t, null, { x: 540, y: 480, k: 175, yaw, ribbon: true }).svg,
  sleep: (t, u, n = 1) => { const s = MA.sleeper(n, { x: 540, t, ribbon: n === 6, eyes: n === 6 ? Math.max(0, u * 4 - 3) : 0 }); return `<rect x="300" y="760" width="480" height="800" fill="${LB.M.sheet}" stroke="${LB.E.ink}" stroke-width="7"/>` + pil(540, 860, 430, 230) + s.head + blan(s.hill, n) + s.arm + s.foot; },
};
const cell = (x, y, w, inner, name, vb = [0, 240, 1080, 1680]) => `<svg x="${x}" y="${y}" width="${w - 6}" height="${(w - 6) * vb[3] / vb[2]}" viewBox="${vb.join(" ")}"><rect x="-999" y="-999" width="4000" height="4000" fill="#6a5a6c"/>${inner}</svg>` + lab(`${name} ${kb(inner)}`, x + 8, y + 24, 18);
const zoom = async (name, L, w = 640, n = 3) => { let s = "", y = 0, h = 0; L.forEach(([p, mood, t, u, vb, a], i) => { if (i % n === 0) { y += h; } LB.mood(mood); h = (w - 6) * vb[3] / vb[2] + 6; s += cell((i % n) * w, y, w, PIC[p](t, u, a), `${p} ${u}`, vb); }); await sheet(name, n * w, Math.round(y + h), s); };
// ---------- the gate board: every move over its whole range, 2 s each
const LIST = [...Object.keys(PIC).filter((p) => !["sleep", "standMama", "standMateo"].includes(p)).map((p) => [p, p, 0]), ["standMama", "standMama", 0], ["standMateo", "standMateo", 0], ...[1, 2, 3, 4, 5, 6].map((n) => ["sleep" + n, "sleep", n])];
export const TIMELINE = LIST.map(([id], i) => ({ id, at: i * 2, end: i * 2 + 2 })), DUR = LIST.length * 2;
export function draw(t) { const i = Math.min(LIST.length - 1, Math.max(0, Math.floor(t / 2))), [, p, a] = LIST[i], u = Math.min(1, (t - i * 2) / 1.9); LB.resetIds(); LB.mood(["looks", "bars", "hold"].includes(p) ? "room" : p === "sleep" ? "moon" : ["run", "over", "bolt"].includes(p) ? "night" : "day"); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${PIC[p](t, u, a)}</svg>`; }
const SH = {
  async z1() { LB.resetIds(); await zoom("z1", [["fore", "day", 1, 0.6, [0, 560, 1080, 1000]], ["tie", "day", 1, 0.6, [0, 560, 1080, 1000]], ["over", "night", 1, 1, [0, 720, 1080, 1000]], ["looks", "room", 1, 0.2, [0, 640, 1080, 1000]], ["bars", "room", 1, 1, [150, 700, 756, 700]], ["hold", "room", 1, 0, [0, 520, 1080, 1000]]]); },
  async z3() { LB.resetIds(); await zoom("z3", [1, 2, 3, 4, 5, 6].map((n) => ["sleep", "moon", 1, 0, [200, 640, 760, 520], n]).concat([["foot", "day", 1, 1, [200, 800, 760, 520]], ["sleep", "moon", 1, 1, [200, 640, 760, 520], 6], ["looks", "room", 1, 0.99, [140, 640, 760, 520]]])); },
  async z4() { LB.resetIds(); await zoom("z4", [0.02, 0.3, 0.45, 0.6, 0.75, 0.95].map((u) => ["tie", "day", 1, u, [0, 560, 1080, 1000]])); },
  async z2() { LB.resetIds(); await zoom("z2", [["standMama", "day", 1, 1, [150, 350, 780, 1330], 0], ["standMama", "day", 1, 1, [150, 350, 780, 1330], 180], ["standMateo", "day", 1, 1, [150, 350, 780, 1330], 0], ["cross", "day", 1, 1, [380, 820, 700, 1194], 0]], 480, 4); },
  async "mama-poses"() { LB.resetIds(); LB.mood("day"); let s = "", w = 330, h = 516; [["fore", 1, 0.6], ["tie", 1, 0.02], ["tie", 1, 0.45], ["tie", 1, 0.6], ["tie", 1, 0.9], ["cross", 1, 1], ["bars", 1, 0.2], ["bars", 1, 1], ["run", 1, 1], ["over", 1, 0.2], ["over", 1, 1], ["looks", 1, 0.2]].forEach(([p, t, u], i) => { LB.mood(p === "bars" || p === "looks" ? "room" : p === "run" || p === "over" ? "night" : "day"); s += cell((i % 6) * w, Math.floor(i / 6) * h, w, PIC[p](t, u), `${p} ${u}`); });
    LB.mood("day"); [0, 40, 90, 180, -40].forEach((y, i) => { s += cell(i * 198, 2 * h, 198, PIC.standMama(1, 0, y), "yaw " + y) + cell((i + 5) * 198, 2 * h, 198, PIC.standMateo(1, 0, y), "yaw " + y); }); await sheet("mama-poses", 6 * w, 2 * h + 312, s); },
  async "mama-hands"() { LB.resetIds(); LB.mood("room"); let s = "", w = 330; const h = 380, vb = [0, 420, 1080, 1220]; [0, 0.5, 1].forEach((u, i) => { s += cell(i * w, 0, w, PIC.hold(1, u), `hold ${u}`, vb); }); [0, 0.5, 1].forEach((u, i) => { s += cell((i + 3) * w, 0, w, PIC.bolt(1, u), `bolt ${u}`, vb); }); LB.mood("day"); [0, 0.25, 0.5, 0.75, 1].forEach((u, i) => { s += cell(i * w, h, w, PIC.foot(1, u), `slip ${u}`, vb); }); [0.05, 0.3, 0.45, 0.6, 0.75, 1].forEach((u, i) => { s += cell(i * w, 2 * h, w, PIC.tie(1, u), `tie ${u}`, [280, 950, 660, 745]); }); await sheet("mama-hands", 6 * w, 3 * h, s); },
  async sleepers() { LB.resetIds(); LB.mood("moon"); let s = "", w = 330; [1, 2, 3, 4, 5, 6].forEach((n) => { const q = MA.sleeper(n, { x: 540, ribbon: n === 6 }); s += cell((n - 1) * w, 0, w, PIC.sleep(1, 0, n), `bed ${n} ${kb(q.head + q.arm + q.foot)}`, [60, 560, 960, 1140]); }); s += cell(0, 396, w, PIC.sleep(1, 1, 6), "eyes", [60, 560, 960, 1140]); await sheet("sleepers", 6 * w, 800, s); },
  async "mama-heads"() {
    LB.resetIds(); LB.mood("lamp"); let s = crop("key-door.jpg", [295, 370, 100, 150], 20, 20, 280, 420) + crop("cast-sheet.jpg", [488, 122, 92, 138], 320, 20, 280, 420) + crop("cast-sheet.jpg", [180, 155, 98, 110], 20, 1290, 280, 315);
    const c = (i, y0, n = 6, w = 262) => [760 + (i % n) * w, y0 + Math.floor(i / n) * 290];
    [-85, -35, 0, 35, 85, 180].forEach((yaw, i) => { const [x, y] = c(i, 170); const h = H.mamaHead({ x, y, k: 230, yaw, expr: "calm" }); s += all(h) + lab(`${yaw} ${kb(all(h))}`, x - 60, y + 145, 16); });
    ["tender", "worried", "awayLook", "sit", "see", "out", "knows", "calmTears", "smile"].forEach((e, i) => { const [x, y] = c(i, 460); s += all(H.mamaHead({ x, y, k: 230, yaw: [-42, -20, -50, 40, 30, 30, 30, -6, -6][i], pitch: [22, 0, 20, 16, 0, 0, 0, 8, 8][i], expr: e, hairBlow: e === "calmTears" ? 1 : 0 })) + lab(e, x - 40, y + 145, 16); });
    s += all(H.mamaHead({ x: 310, y: 760, k: 520, yaw: -6, pitch: 8, expr: "smile" })); [1, 3, 5, 6.7].forEach((n, i) => { const [x, y] = c(i, 1040); s += all(H.mamaHead({ x, y, k: 230, yaw: 30, count: n })) + lab("count " + n, x - 40, y + 145, 16); });
    s += all(H.mamaHead({ x: 1810, y: 1040, k: 105, yaw: 0, expr: "calmTears" })) + all(H.mamaHead({ x: 1960, y: 1040, k: 105, yaw: 120 }));
    [["asleep", 0, 0, 0], ["sick", 50, -25, -30], ["cold", 50, -20, -30], ["asleep", -75, -20, 60], ["asleep", 85, 0, 0], ["asleep", 180, 0, 0], ["asleep", 10, -8, 12]].forEach(([e, yaw, pitch, roll], i) => { const x = 440 + i * 245, y = 1400; s += all(H.mateoHead({ x, y, k: 225, yaw, pitch, roll, expr: e, eyes: i === 6 ? 1 : 0 })) + lab(i === 6 ? "eyes 1" : `${e} ${yaw}`, x - 40, y + 190, 16); });
    await sheet("mama-heads", 2210, 1630, s);
  },
};
if (CLI) { const L = args.filter((a, i) => !a.startsWith("--") && i !== oi + 1); for (const n of L[0] === "all" || !L.length ? Object.keys(SH) : L) await SH[n](); await BR?.close(); }
void BP;
