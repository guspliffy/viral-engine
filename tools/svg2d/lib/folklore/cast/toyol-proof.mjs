// Proof sheets of the Toyol from the front (A1).   node tools/svg2d/lib/folklore/cast/toyol-proof.mjs <hands | heads | look | front | face | motion | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as TY from "../../legend-toy-look.mjs";
import * as TP from "../../legend-toy-plan.mjs";
import * as TK from "./toyol-kit.mjs";
import * as T from "./toyol.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = new URL("../../../../../storyboards/series/legend/toyol/design/ref/", import.meta.url).pathname;
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/toyol/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const cell = (x, y, w, h, inner, name = "", vb = null, bg = TY.M.wallD) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb ? vb.join(" ") : `0 0 ${w - 4} ${h - 4}`}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, H, body, max = +(process.env.MAX ?? 1200)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${TY.defs()}<rect width="${W}" height="${H}" fill="#14131a"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/toy-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); rmSync(dir, { recursive: true }); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const SHEETS = {
  async hands() {
    TY.mood("lamp"); let s = cell(0, 0, 400, 330, img("crop-hands.jpg", 0, 0, 540), "crop-hands (its size, not its fingers)", [0, 0, 540, 390]), i = 1; const N = 5, w = 300, h = 330;
    s = cell(0, 0, 400, h, img("crop-hands.jpg", 0, 0, 540), "crop-hands (size only)", [0, 0, 540, 390]);
    const foot = `<path d="M150 20C140 100 120 140 60 150 30 160 30 190 70 196 130 200 190 190 200 150L230 20Z" fill="${TY.M.skin}" stroke="${TY.E.ink}" stroke-width="5"/>`;
    const L = [["open", { ang: 0 }], ["hold", { ang: 0, foot: 1 }], ["rest", { ang: 0 }], ["poke", { ang: 60, side: 1 }], ["push", { ang: 0 }], ["lift", { ang: -20 }], ["flat", { ang: 60 }], ["fist", {}], ["count0", { ang: -90 }], ["count1", { ang: -90 }], ["count2", { ang: -90 }], ["count3", { ang: -90 }], ["count4", { ang: -90 }], ["count2 u .5", { ang: -90, u: .5 }]];
    L.forEach(([p, o], j) => { const c = j + 1, a = (o.ang ?? 0), q = TK.rot([-105, 0], a), z = TK.claw(p.split(" ")[0], { k: 430, x: 148 + q[0], y: 165 + q[1], ...o }); s += cell(100 + (c % N) * w - (c % N === 0 ? 100 : 0) + (c % N ? 0 : 0), Math.floor(c / N) * h, w, h, z.under + (o.foot ? `<g transform="translate(20 -20)">${foot}</g>` : "") + z.over, p); });
    // an arm: elbow through its range
    [[.9, "bend 1"], [0, "bend 0"], [-.9, "bend -1"]].forEach(([b, nm], j) => { const r = TK.reach({ from: [60, 60], to: [340, 420], pose: "open", bend: b, k: 260, ang: 20, coat: .8 }); s += cell(j * 320, 3 * h, 320, 400, r.arm + r.hand.svg, nm, [0, 0, 450, 560]); });
    s += cell(960, 3 * h, 320, 400, TK.ear({ x: 110, y: 20, k: 330, side: -1, t: 1 }) + TK.ear({ x: 200, y: 20, k: 330, side: 1, t: 1 }), "ear") + cell(1280, 3 * h, 320, 400, [0, .2, .42, .5, .7, 1].map((t, j) => TK.coin(70 + (j % 3) * 90, 90 + Math.floor(j / 3) * 110, 42, { turn: t, shine: j / 5, tilt: 14 })).join("") + TK.spit(40, 220, 130, 5) + TK.string([[90, 330], [160, 290], [220, 340], [300, 300]], 14), "coin, spit, string");
    await sheet("toy-hands", 1600, 3 * h + 400, s);
  },
  async heads() {
    TY.mood("lamp"); const W = 1600, w = 320, h = 400; let s = "", i = 0;
    s += `<svg x="0" y="0" width="636" height="796" viewBox="0 0 1050 1590" preserveAspectRatio="xMidYMid slice">${img("crop-head.jpg", 0, 0, 1050)}</svg>`;
    const hd = (o) => { const H = T.toyolHead({ x: 540, y: 800, k: 430, t: 1, ...o }); return H.back + H.front; };
    s += cell(640, 0, 640, 800, `<g transform="translate(507 385) scale(${915 / 430}) translate(-540 -800)">${hd({ jaw: 1, coins: 1, glint: .9, spit: 1 })}</g>`, "jaw 1, same size", [0, 0, 1050, 1590]);
    const V = [280, 560, 520, 650];
    s += cell(1280, 0, 320, 400, hd({ jaw: 0 }), "jaw 0", V) + cell(1280, 400, 320, 400, hd({ jaw: .3, coins: 2 }), "jaw .3, 2 coins", V);
    [[-88], [-60], [-40], [-20], [-8], [8], [20], [40], [60], [88]].forEach(([y], j) => { s += cell((j % 5) * w, 800 + Math.floor(j / 5) * h, w, h, hd({ yaw: y, jaw: j % 2 ? .35 : .08, look: [Math.sign(y), 0] }), "yaw " + y, [200, 520, 680, 850]); });
    [["coin up 0", { jaw: .14, coins: 1, coinUp: 0 }], ["up .6", { jaw: .14, coins: 1, coinUp: .6 }], ["up 1", { jaw: .14, coins: 1, glint: 1 }], ["tip .4", { jaw: .14, coins: 1, coinTip: .4 }], ["tip .9", { jaw: .14, coins: 1, coinTip: .9 }], ["pitch 22", { jaw: .25, pitch: 22, look: [0, 1] }], ["pitch 22 yaw -40", { jaw: .1, pitch: 22, yaw: -40 }], ["dark .5", { jaw: .3, coins: 1, dark: .5 }], ["dark .8", { jaw: .3, coins: 1, dark: .8, glint: 1 }], ["dark 1", { jaw: .3, dark: 1, glint: 1 }]].forEach(([n, o], j) => { s += cell((j % 5) * w, 1600 + Math.floor(j / 5) * h, w, h, hd(o), n, V, /dark/.test(n) ? "#0e1220" : undefined); });
    await sheet("toy-heads", W, 2400, s);
  },
  async look() {      // crop-head beside ours at the same size (jaw 1, .3, 0); a row of k 300 heads as shots 5-24 use them, moon and lamp
    TY.mood("lamp"); const hd = (o) => { const H = T.toyolHead({ x: 540, y: 800, k: 430, t: 1, ...o }); return H.back + H.front; }, w = 480, h = 727, V = [0, 0, 1050, 1590]; let s = `<svg x="0" y="0" width="${w - 4}" height="${h - 4}" viewBox="0 0 1050 1590" preserveAspectRatio="xMidYMid slice">${img("crop-head.jpg", 0, 0, 1050)}</svg>`;
    [["jaw 1", { jaw: 1, coins: 1, glint: .9 }], ["jaw .3", { jaw: .3, coins: 2, glint: .5 }], ["jaw 0", { jaw: 0, glint: .4 }]].forEach(([n, o], j) => { s += cell((j + 1) * w, 0, w, h, hd({ x: 507, y: 385, k: 915, ...o }), n, V, "#17161c"); });
    const L = [["moon", "jaw 0", { jaw: 0 }], ["moon", "yaw -30", { yaw: -30, pitch: 14, jaw: 0 }], ["moon", "yaw -60", { yaw: -60, pitch: 14, jaw: 0 }], ["moon", "yaw 0 jaw .3", { jaw: .3 }], ["lamp", "yaw -80", { yaw: -80, pitch: 22, jaw: .3 }], ["cold", "yaw 30", { yaw: 30, jaw: .1 }]];
    L.forEach(([m, n, o], j) => { TY.mood(m); s += cell(j * 320, h, 320, 360, hd({ x: 160, y: 130, k: 300, glint: .4, ...o }), m + " " + n, [0, -10, 316, 356], m === "moon" ? TY.M.wall : undefined); });
    await sheet("toy-look", 4 * w, h + 360, s, +(process.env.MAX ?? 1200));
  },
  async front() {
    TY.mood("lamp"); const V = [0, 0, 1080, 1920], w = 400, h = 711; let s = ""; const sk = TY.M;
    // a foot as in the keys, only to prove the hands: heel right, toes up left, one drop on the big toe
    const foot = (x, y, L, m = 1, from) => { const q = (u, v) => [x + m * u * L, y + v * L], leg = [q(.5, -.05), q(.95, .02), [from[0] + m * 40, from[1] - 60], [from[0] + m * 40, from[1] + 50], q(.75, .32), q(.45, .3)]; return `<path d="${TK.path(leg)}" fill="${sk.skin}" stroke="${TY.E.ink}" stroke-width="6"/><path d="${TK.path([q(.5, -.06), q(.3, -.16), q(.0, -.26), q(-.22, -.32), q(-.34, -.27), q(-.36, -.14), q(-.26, .0), q(-.02, .16), q(.25, .28), q(.48, .3), q(.6, .18), q(.6, .02)])}" fill="${sk.skin}" stroke="${TY.E.ink}" stroke-width="6"/><path d="${TK.path([q(-.27, -.4), q(-.18, -.3), q(-.27, -.22), q(-.36, -.3)])}" fill="${TY.E.blood}" stroke="${TY.E.ink}" stroke-width="4"/>`; };
    const VB = TP.VIEWS.BED, F0 = VB.footMom0, FM = VB.footMomLast, FA = VB.footAdiLast;
    const pic = (f, mid = "") => f.back + f.armsBehind + f.head + f.armsFront + f.under + mid + f.over;
    const bed0 = { x: 536, y: 800, k: 430, t: 1, chinY: 1125, glint: .7, coins: 0, armL: { to: [F0.x - 5, F0.y + 95], hand: "hold", turn: 8, elbow: 1 }, armR: { to: [F0.x + 175, F0.y + 125], hand: "hold", turn: 172, elbow: 1 } };
    const L = [["key", img("key-i1-v2.jpg", 0, 0, 1080)], ["BED frame 0", pic(T.toyolFront({ ...bed0, coat: .55 }), foot(F0.x, F0.y, F0.len, 1, F0.from))],
      ["night 3, k 455, three", pic(T.toyolFront({ ...bed0, k: 455, coat: .65, jaw: .1, chinY: undefined, armR: { to: [905, 715], hand: "count3", turn: -80, elbowAt: [995, 1225], side: -1, size: 1.25 } }), foot(F0.x, F0.y, F0.len, 1, F0.from))],
      ["night 5, k 470, coat .9", pic(T.toyolFront({ ...bed0, k: 470, coat: .9, jaw: 0, chinY: undefined, cheek: .5, armR: { to: [820, 1340], hand: "flat", turn: 100, elbow: .7 } }), foot(F0.x, F0.y, F0.len, 1, F0.from))],
      ["key", img("key-i7-mirrored.jpg", 0, 0, 1080)], ["LAST PICTURE k 500", pic(T.toyolFront({ ...VB.toyLast, t: 1, coat: 1, ears: 1, ceil: VB.beamY, jaw: .3, coins: 2, glint: .9, armL: { to: [FA.x - 12, FA.y + 40], hand: "hold", turn: 8, elbow: .55 }, armR: { to: [FM.x + 20, FM.y + 55], hand: "hold", turn: 172, elbow: .55 } }), foot(FA.x, FA.y, FA.len, -1, FA.from) + foot(FM.x, FM.y, FM.len, 1, FM.from))],
      ["key", img("key-I4-v1.jpg", 0, 0, 1080)], ["TENT", pic(T.toyolFront({ x: 540, y: 800, k: 430, t: 1, coat: .8, jaw: .5, glint: .6, legs: true, armL: { to: [430, 1360], hand: "poke", turn: 55, elbow: .6 }, armR: { to: [775, 330], hand: "lift", turn: -125, elbow: .9, side: 1 }, lamp: { side: 0, a: .4 } }))]];
    L.forEach(([n, g], i) => { const b = n === "key" ? "#000" : undefined; s += cell((i % 4) * w, Math.floor(i / 4) * h, w, h, g, n, V, b); if (process.env.KB) console.log(n, Math.round(g.length / 1024) + " KB"); });
    await sheet("toy-front", 1600, 2 * h, s);
  },
  async face() {
    TY.mood("lamp"); const V = [0, 0, 1080, 1920];
    const f = T.toyolFace({ x: 540, y: 700, k: 860, t: 1, jaw: .2, coins: 1, glint: .9 }), g = T.toyolFace({ x: 740, y: 900, k: 520, yaw: -25, t: 1, jaw: .2, coins: 1, dark: .45, coat: .8 }); if (process.env.KB) console.log("face", f.svg.length >> 10, "pillow", g.svg.length >> 10);
    await sheet("toy-face", 1620, 960, cell(0, 0, 540, 960, f.svg, "FACE k 860", V) + cell(540, 0, 540, 960, g.svg, "PILLOW k 520, dark .45", V, "#0e1220") + cell(1080, 0, 540, 960, T.toyolHand({ x: 470, y: 1330, h: 760, count: 1.5 }).svg, "HAND, second finger half", V, "#a8642c"));
  },
  async motion() {
    TY.mood("lamp"); const w = 130, h = 215; let s = ""; const row = (j, n, vb, f, bg) => { for (let i = 0; i < 12; i++) s += cell(i * w, j * h, w, h, f(i / 12), i ? "" : n, vb, bg); }, all = (f) => f.back + f.armsBehind + f.head + f.armsFront + f.under + f.over;
    MO.forEach(([n, vb, f, bg], j) => row(j, n, vb, (t) => { const q = f(t); return typeof q === "string" ? q : all(q); }, bg));
    await sheet("toy-motion", 12 * w, MO.length * h, s);
  },
};
// ---- the moves of the shots, t in s: the motion sheet and the gate board draw the same ones
const VB = TP.VIEWS.BED, F0 = VB.footMom0, sn = (t, a, b) => TK.sm((t - a) / (b - a)), lin = (t, a, b) => TY.clamp((t - a) / (b - a));
const bed = (o) => T.toyolFront({ x: 536, y: 800, k: 430, coat: .55, glint: .6, armL: { to: [F0.x - 5, F0.y + 95], hand: "hold", turn: 8, elbow: 1, holds: true }, armR: { to: [F0.x + 175, F0.y + 125], hand: "hold", turn: 172, elbow: 1, holds: true }, ...o });
const LAST = (o) => T.toyolFront({ ...VB.toyLast, coat: 1, ears: 1, ceil: VB.beamY, jaw: .3, coins: 2, glint: .9, armL: { to: [VB.footAdiLast.x - 12, VB.footAdiLast.y + 40], hand: "hold", turn: 8, elbow: .55, holds: true }, armR: { to: [VB.footMomLast.x + 20, VB.footMomLast.y + 55], hand: "hold", turn: 172, elbow: .55, holds: true }, ...o });
const TENT = (t) => { const u = sn(t, .1, .9); return T.toyolFront({ x: 540, y: 800, k: 430, t, coat: .8, jaw: .25 + .3 * lin(t, .5, 1), armL: { to: [330 + 220 * u, 1370 - 30 * Math.abs(Math.sin(u * 12))], hand: "poke", turn: 55, elbow: .8, touch: true }, armR: { to: [775, 420 - 90 * sn(t, 0, .5)], hand: "lift", turn: -125, elbow: .9 }, lamp: { side: 0, a: .4 } }); };
const full = [0, 150, 1080, 1786];
const MO = [
  ["jaw sinks, knees rise", full, (t) => bed({ t, chinY: TY.lerp(1040, 1130, lin(t, .1, .8)), knees: [sn(t, .1, .5), sn(t, .45, .85)] })],
  ["head snaps 0 -> -45", [60, 300, 960, 1587], (t) => { const y = (q) => -45 * lin(q, .25, .42); return bed({ t, jaw: .1, yaw: y(t), yawAt: y, look: [-lin(t, .2, .25), .2] }); }],
  ["coin: up, tips", [200, 480, 680, 1124], (t) => { const H = T.toyolHead({ x: 540, y: 800, k: 430, t, jaw: .22 * lin(t, 0, .15), coins: t < .9 ? 1 : 0, coinUp: sn(t, .15, .35), coinTip: lin(t, .6, .9), glint: 1, cheek: Math.sin(t * 9) * (1 - t) }); return H.back + H.front; }],
  ["1, 2, 3, 4", [100, 250, 880, 1455], (t) => T.toyolHand({ x: 470, y: 1330, h: 760, count: 4 * lin(t, .08, .85) }).svg, "#a8642c"],
  ["TENT", full, TENT],
];
// ---- the gate board: node tools/svg2d/limbgate.mjs tools/svg2d/lib/folklore/cast/toyol-proof.mjs   (headcheck.mjs the same)
const G = [["BED1", 1, MO[0][2]], ["SNAP", 1, MO[1][2]], ["THREE", 1, (t) => bed({ t, k: 455, coat: .65, jaw: .1, armR: { to: [905, 715], hand: "count3", u: lin(t, .2, .5), turn: -80, elbowAt: [995, 1225], side: -1, size: 1.25 } })], ["FIVE", 1, (t) => bed({ t, k: 470, coat: .9, armR: { to: [820 + 60 * t, 1340], hand: "flat", turn: 100, elbow: .7 } })], ["LAST", 1, (t) => LAST({ t, jaw: .3 - .1 * t })], ["TENT", 1, TENT], ["HAND", 1, (t) => T.toyolHand({ count: 4 * t })], ["FACE", 1, (t) => T.toyolFace({ x: 540, y: 700, k: 860, t, jaw: .2 * t })]];
let gt = 0; export const TIMELINE = G.map(([id, l]) => ({ id, at: gt, end: (gt += l) })), DUR = gt;
export function draw(t) { TY.resetIds(); TY.mood("lamp"); const i = Math.max(0, TIMELINE.findIndex((q) => t >= q.at && t < q.end)), f = G[i][2](t - TIMELINE[i].at); return `<svg viewBox="0 0 1080 1920">${TY.defs()}${typeof f === "string" ? f : f.svg}</svg>`; }
if (process.argv[1]?.endsWith("toyol-proof.mjs")) for (const n of arg[0] === "all" ? Object.keys(SHEETS) : arg) await SHEETS[n]();
