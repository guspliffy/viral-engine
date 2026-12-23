// Proof sheets of the Tailypo's bodies and tail (A2).   node tools/svg2d/lib/folklore/cast/tailypo-body-proof.mjs <tail | stand | bodies | moves | zoom | all> [--out dir]
import { createRequire } from "node:module";
import { writeFileSync, mkdtempSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { execFileSync } from "node:child_process";
import * as TP from "../../legend-tp-look.mjs";
import * as PL from "../../legend-tp-plan.mjs";
import * as TB from "./tailypo-body.mjs";
import * as TT from "./tailypo-tail.mjs";
const require = createRequire("/home/user/viral-engine/x.js"), REF = "/home/user/viral-engine/storyboards/series/legend/tailypo/design/ref/";
const arg = process.argv.slice(2), oi = arg.indexOf("--out"), OUT = oi >= 0 ? arg.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/tailypo/sheets";
const lab = (s, x, y, z = 18) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff" stroke="#000" stroke-width="3" paint-order="stroke">${s}</text>`;
const img = (f, x, y, w) => `<image href="file://${REF}${f}" x="${x}" y="${y}" width="${w}"/>`;
const cell = (x, y, w, h, inner, name = "", vb = [0, 0, 1080, 1920], bg = TP.M.wall) => `<svg x="${x}" y="${y}" width="${w - 4}" height="${h - 4}" viewBox="${vb.join(" ")}" preserveAspectRatio="xMidYMid slice"><rect x="-9999" y="-9999" width="29999" height="29999" fill="${bg}"/>${inner}</svg>` + (name ? lab(name, x + 7, y + 20) : "");
async function sheet(name, W, H, body, max = 1200) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${TP.defs()}<rect width="${W}" height="${H}" fill="#1c1524"/>${body}</svg>`;
  mkdirSync(OUT, { recursive: true }); const dir = mkdtempSync(`${tmpdir()}/tp-`), html = dir + "/p.html"; writeFileSync(html, `<body style="margin:0">${svg}</body>`);
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }); await p.goto("file://" + html); await p.screenshot({ path: dir + "/p.png" }); await b.close();
  execFileSync("convert", [dir + "/p.png", "-resize", `${max}x${max}>`, "-quality", "88", `${OUT}/${name}.jpg`]); console.log(`${OUT}/${name}.jpg`, W, H, Math.round(svg.length / 1024) + " KB svg");
}
const kb = (s) => Math.round(s.length / 1024) + " KB";
const floor = (hz) => `<rect y="${hz}" width="1080" height="${1920 - hz}" fill="${TP.M.floor}"/>` + [-900, -500, -200, 60, 300, 540, 780, 1020, 1300, 1700, 2100].map((x) => `<path d="M540 ${hz}L${(x - 540) * 3 + 540} 1920" stroke="${TP.M.floorD}" stroke-width="5"/>`).join("");
const SHEETS = {
  async tail() {
    TP.mood("eve"); const V = PL.VIEWS; let s = "", n = 0; const W = 300, H = 533, put = (name, z, bg, vb, pre = "") => { s += cell((n % 6) * W, Math.floor(n / 6) * H, W, H, pre + (z.shadow ?? "") + z.svg, `${name} ${kb(z.svg)}`, vb, bg); n++; };
    const G = V.GAPT, f = floor(430) + `<ellipse cx="470" cy="1330" rx="280" ry="70" fill="${TP.M.gap}"/>`, root = G.tail.root;
    for (const u of [.2, .5, 1.25, 1.9]) put(`feel t ${u}`, TT.tail(TT.feelAt(u, { t0: 0, blow: 2, root, crumb: [800, 1290] })), TP.M.wallD, undefined, f);
    for (const q of [.6, 1.5]) put(`cut q ${q}`, TT.tail(TT.cutAt(q, { x: 600, y: 1240 })), TP.M.wallD, undefined, floor(380));
    TP.mood("gold"); const q = `<rect y="0" width="1080" height="1920" fill="${TP.M.q2}"/><rect x="540" y="0" width="540" height="960" fill="${TP.M.q3}"/><rect x="0" y="960" width="540" height="960" fill="${TP.M.q1}"/>`;
    s += cell((n % 6) * W, Math.floor(n / 6) * H, W, H, img("key-I8.jpg", 0, 0, 1080), "I8", [540, 620, 540, 960]); n++;
    put("strip UNDER", TT.tail({ pts: V.UNDER.tail, w: V.UNDER.tailW }), TP.M.bed, [540, 620, 540, 960], q);
    const pp = [...V.PINCH.path].reverse(); put("PINCH loose", TT.tail({ pts: pp, w: 62 }), undefined, undefined, q); put("PINCH tight", TT.tail({ pts: pp, w: 62, tight: 1 }), undefined, undefined, q);
    const st = V.BED.strip; put("BED strip", TT.tail({ pts: st.path, w: st.w }), undefined, [380, 1200, 500, 889], q); put("BED strip tip up", TT.tail({ pts: st.path, w: st.w, tipLift: 1 }), undefined, [380, 1200, 500, 889], q);
    TP.mood("eve"); const h = TT.hair({ x: 520, y: 700, l: 620, t: .3, w: 6, shine: .4 }), h2 = TT.hair({ x: 700, y: 700, to: [900, 900], sag: 40, w: 6, rest: 500 }); put("hair", { svg: h.svg + h2.svg }, TP.M.wall);
    await sheet("it-tail", 6 * W, 2 * H, s, 1300);
  },
  async stand() {
    TP.mood("fire"); const V = PL.VIEWS.RISE.heads.it, z = TB.body("stand", { ...V, t: 1 }, { yaw: V.yaw }); const vb = [160, 160, 940, 1260];
    await sheet("it-stand", 1400, 940, cell(0, 0, 700, 940, img("key-I9.jpg", 0, 0, 1080), "I9", vb) + cell(700, 0, 700, 940, z.svg, "ours " + kb(z.svg), vb), +(process.env.MAX ?? 1200));
  },
  async bodies() {
    const V = PL.VIEWS, W = 340, H = 604; let s = "", n = 0; const gapD = (g, w = 520, h = 150) => `<ellipse cx="${g.x}" cy="${g.y}" rx="${(g.w ?? w) / 2}" ry="${(g.h ?? h) / 2}" fill="${TP.M.gap}"/>`;
    const put = (name, z, mood, pre = "", post = "", bg) => { s += cell((n % 6) * W, Math.floor(n / 6) * H, W, H, pre + z.back + (post || "") + z.front, `${name} ${kb(z.svg)}`, undefined, bg); n++; };
    const it = (v, o = {}) => ({ x: v.heads.it.x, y: v.heads.it.y, k: v.heads.it.k, t: 1, ...o });
    TP.mood("fire"); for (const [r, tip] of [[.35, 0], [.7, 0], [1, 7]]) put(`stand rise ${r} tip ${tip}`, TB.body("stand", it(V.RISE, { rise: r, tip, catch: tip ? { by: "handR", at: [980, 330], u: 1 } : null }), { yaw: -14 }), "fire");
    TP.mood("last"); const fb = `<rect x="60" y="${V.FOOTEND.footboard.y}" width="960" height="900" fill="${TP.M.bed}"/>`; put("stand front", TB.body("stand", it(V.FOOTEND, { view: "front", claws: [860, V.FOOTEND.footboard.y] }), {}), "last", "", fb);
    TP.mood("fire"); for (const u of [.06, .3, .5, .8]) put(`pour ${u}`, TB.body("pour", { ...V.POUR, u }, {}), "fire", floor(560) + gapD(V.POUR.gap), "", TP.M.wallD);
    TP.mood("last"); for (const u of [.1, .55, .9]) put(`gone ${u}`, TB.body("pour", { ...V.GONE, u, back: true }, {}), "last", floor(560) + gapD(V.GONE.gap), "", TP.M.wallD);
    for (const phase of [.25]) put(`drag ${phase}`, TB.body("drag", it(V.DRAG, { gap: { ...V.DRAG.gap, w: 440, h: 130 }, fist: [560, 1290], phase }), {}), "last", floor(620) + gapD(V.DRAG.gap, 440, 130), "", TP.M.wallD);
    for (const u of [.4, 1]) put(`jump ${u}`, TB.body("jump", it(V.JUMP, { u }), {}), "last");
    put("over", TB.body("over", it(V.ABOVE, { claws: V.ABOVE.claws }), {}), "last", `<ellipse cx="520" cy="930" rx="150" ry="180" fill="${TP.M.skin}"/>`, "", TP.M.pillowD);
    put("lookBack", TB.body("lookBack", it(V.BACK, { stumpAt: [860, 960] }), { yaw: 120 }), "last");
    TP.mood("fire"); for (const u of [0, 1]) put(`ribsPan ${u}`, TB.body("ribsPan", { u, knock: u }), "fire", "", `<rect x="830" y="0" width="250" height="1920" fill="${TP.M.bed}"/>`);
    await sheet("it-bodies", 6 * W, 3 * H, s, +(process.env.MAX ?? 1200));
  },
  async moves() {
    const V = PL.VIEWS, W = 150, H = 267, N = 12; let s = "", y = 0; const it = (v, o = {}) => ({ x: v.heads.it.x, y: v.heads.it.y, k: v.heads.it.k, t: 1, ...o }), g0 = (g, w = 520, h = 150) => `<ellipse cx="${g.x}" cy="${g.y}" rx="${(g.w ?? w) / 2}" ry="${(g.h ?? h) / 2}" fill="${TP.M.gap}"/>`;
    const row = (name, f, pre = "", n = N) => { for (let i = 0; i < n; i++) s += cell(i % N * W, y + Math.floor(i / N) * H, W, H, pre + f(i / 12, i), i ? "" : name); y += Math.ceil(n / N) * H; };
    TP.mood("fire"); row("rise, tip, catch", (t) => { const q = t * 1.7, b = q > 1.3 ? TB.tipAt(q - 1.3, { a: 7, period: 1.5 }) : { tip: 0, catchU: 0 }; return TB.body("stand", it(V.RISE, { t: q, rise: q / 1.3, tip: b.tip, stump: Math.sin(q * 20), catch: b.catchU ? { by: "handR", at: [980, 330], u: b.catchU } : null }), { yaw: -14 }).svg; }, "", 24);
    row("pour", (t) => TB.body("pour", { ...V.POUR, u: t / .95, t }, {}).svg, floor(560) + g0(V.POUR.gap));
    TP.mood("last"); row("gone", (t) => TB.body("pour", { ...V.GONE, u: t / .95, t, back: true }, {}).svg, floor(560) + g0(V.GONE.gap));
    row("drag", (t) => TB.body("drag", it(V.DRAG, { gap: { ...V.DRAG.gap, w: 440, h: 130 }, fist: [560, 1290], phase: t * 1.6, t }), {}).svg, floor(620) + g0(V.DRAG.gap, 440, 130));
    row("jump (30 fps)", (t, i) => TB.body("jump", it(V.JUMP, { u: Math.min(1, i / 5), t: i / 30 }), {}).svg);
    TP.mood("eve"); const f = floor(430) + g0(V.GAPT.gap), root = V.GAPT.tail.root; row("tail feel, chop", (t) => TT.tail(t * 2 < 2 * .85 ? TT.feelAt(t * 2.35, { t0: 0, blow: 4, root, crumb: [800, 1290] }) : TT.cutAt((t - .85) * 2, { x: 620, y: 1260 })).svg, f, 24);
    TP.mood("gold"); const pp = [...V.PINCH.path].reverse(); row("strip pulled tight", (t) => TT.tail({ pts: pp, w: 62, t, tight: Math.min(1, t * 1.6), tipLift: 0 }).svg, `<rect y="0" width="1080" height="1920" fill="${TP.M.q2}"/>`);
    await sheet("it-moves", N * W, y, s, +(process.env.MAX ?? 1800));
  },
  // ZOOM="pose~VIEW~{state}~{head}~mood~[viewBox]|..."
  async zoom() { let s = "", i = 0; const L = process.env.ZOOM.split("|"); for (const q of L) { const [pose, view, st, hd, mood, vb] = q.split("~"), v = PL.VIEWS[view], h = v.heads?.it ?? { x: 540, y: 900, k: 300 }; TP.mood(mood || "fire"); const z = TB.body(pose, { x: h.x, y: h.y, k: h.k, t: 1, ...eval(`(${st || "{}"})`) }, { yaw: h.yaw, ...eval(`(${hd || "{}"})`) }); s += cell(i++ * 500, 0, 500, 889, z.svg, kb(z.svg), vb ? eval(vb) : undefined); } await sheet("zoom", 500 * L.length, 889, s, +(process.env.MAX ?? 1200)); },
};
export { SHEETS };
if (process.argv[1]?.endsWith("tailypo-body-proof.mjs")) for (const w of arg[0] === "all" || !arg.length ? Object.keys(SHEETS) : arg) await SHEETS[w]();
