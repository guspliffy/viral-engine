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
    put("strip UNDER", TT.tail({ pts: V.UNDER.tail, w: 78 }), TP.M.bed, [540, 620, 540, 960], q);
    const pp = [...V.PINCH.path].reverse(); put("PINCH loose", TT.tail({ pts: pp, w: 62 }), undefined, undefined, q); put("PINCH tight", TT.tail({ pts: pp, w: 62, tight: 1 }), undefined, undefined, q);
    const st = [[760, 1390], [705, 1470], [620, 1500], [540, 1470]]; put("BED strip tip up", TT.tail({ pts: st, tipLift: 1 }), undefined, [380, 1200, 500, 889], q);
    TP.mood("eve"); const h = TT.hair({ x: 520, y: 700, l: 620, t: .3, w: 6, shine: .4 }), h2 = TT.hair({ x: 700, y: 700, to: [900, 900], sag: 40, w: 6, rest: 500 }); put("hair", { svg: h.svg + h2.svg }, TP.M.wall);
    await sheet("it-tail", 6 * W, 2 * H, s, 1300);
  },
  async stand() {
    TP.mood("fire"); const V = PL.VIEWS.RISE.heads.it, z = TB.body("stand", { ...V, t: 1 }, { yaw: V.yaw }); const vb = [160, 160, 940, 1260];
    await sheet("it-stand", 1400, 940, cell(0, 0, 700, 940, img("key-I9.jpg", 0, 0, 1080), "I9", vb) + cell(700, 0, 700, 940, z.svg, "ours " + kb(z.svg), vb), +(process.env.MAX ?? 1200));
  },
  // ZOOM="pose~VIEW~{state}~{head}~mood~[viewBox]|..."
  async zoom() { let s = "", i = 0; const L = process.env.ZOOM.split("|"); for (const q of L) { const [pose, view, st, hd, mood, vb] = q.split("~"), v = PL.VIEWS[view], h = v.heads?.it ?? { x: 540, y: 900, k: 300 }; TP.mood(mood || "fire"); const z = TB.body(pose, { x: h.x, y: h.y, k: h.k, t: 1, ...eval(`(${st || "{}"})`) }, { yaw: h.yaw, ...eval(`(${hd || "{}"})`) }); s += cell(i++ * 500, 0, 500, 889, z.svg, kb(z.svg), vb ? eval(vb) : undefined); } await sheet("zoom", 500 * L.length, 889, s, +(process.env.MAX ?? 1200)); },
};
export { SHEETS };
if (process.argv[1]?.endsWith("tailypo-body-proof.mjs")) for (const w of arg[0] === "all" || !arg.length ? Object.keys(SHEETS) : arg) await SHEETS[w]();
