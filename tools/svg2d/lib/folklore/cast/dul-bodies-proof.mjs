// K2 proof sheets: node dul-bodies-proof.mjs <sheet ...> [--out dir] [--scale s]
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as DU from "../../legend-dul-look.mjs";
import * as H from "./dul-hands.mjs";
const { M } = DU;
const cell = (x, y, w, h, inner, lab, bg) => `<svg x="${x}" y="${y}" width="${w - 6}" height="${h - 6}" viewBox="0 0 ${w - 6} ${h - 6}"><rect width="${w}" height="${h}" fill="${bg ?? M.wall}"/>${inner}<text x="8" y="22" font-family="Georgia" font-size="19" fill="#fff">${lab}</text></svg>`;
const grid = (L, cols, w, h, bg) => { let s = ""; L.forEach(([lab, inner], i) => { s += cell((i % cols) * w, Math.floor(i / cols) * h, w, h, inner, lab, bg); }); return [cols * w, Math.ceil(L.length / cols) * h, s]; };
export const page = (w, h, body, bg = "#2a2036") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${body}</svg>`;
const REF = "/home/user/viral-engine/storyboards/series/legend/dullahan/design/ref/";
const key = (n) => "data:image/jpeg;base64," + readFileSync(REF + n + ".jpg").toString("base64");
export const SHEETS = {
  hands() {
    DU.mood("room"); const L = [], ty = { child: ["dress", H.cloth.dress()], small: ["shirt", H.cloth.shirt()], old: ["coat", H.cloth.coat()] };
    for (const z of ["child", "small", "old"]) for (const nm of Object.keys(H.HANDS)) { const k = { child: 300, small: 330, old: 270 }[z], a = H.natural(nm) * Math.PI / 180, W = [120, 130 - 40 * Math.sin(a) + (nm === "chin" || nm === "palm" ? 20 : 0)], l = 1.2 * k, A = H.arm({ from: [W[0] - Math.cos(a) * l, W[1] - Math.sin(a) * l], to: W, k, size: z, cloth: ty[z][1], kind: ty[z][0], l: [0.7, 0.6] }), g = H.wristFor(nm, { k, size: z, grip: [0, 0] }), pt = [A.wrist[0] - g[0], A.wrist[1] - g[1]], held = nm === "hold" ? (z === "old" ? H.cup(pt[0] + 20, pt[1] + 20, k, {}) : H.candle(pt[0] - 6, pt[1], k * 0.8, {})) : "", h = H.hand(nm, { x: A.wrist[0], y: A.wrist[1], k, size: z, fdir: A.dir, held }); L.push([nm, h.svg + A.svg]); }
    for (let i = 0; i < 11; i++) { const u = i / 10, k = 190, c = i < 6 ? H.cloth.dress() : H.cloth.coat(), A = H.arm({ from: [70, 60], to: [70 + 150 * Math.sin(u * 3), 90 + 140 * Math.cos(u * 2.2)], k, size: i < 6 ? "child" : "old", cloth: c, kind: i < 6 ? "dress" : "coat", bend: 1, patch: i === 3 }), h = H.hand("relax", { to: "fist", u, x: A.wrist[0], y: A.wrist[1], ang: A.dir, k, size: i < 6 ? "child" : "old", fdir: A.dir }); L.push(["blend " + u, h.svg + A.svg]); }
    return grid(L, 11, 260, 280);
  },
};
export async function shoot(jobs) {
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  for (const [svg, w, h, file, sc = 1] of jobs) { const p = await b.newPage({ viewport: { width: Math.ceil(w * sc), height: Math.ceil(h * sc) } }); await p.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w * sc}px;height:${h * sc}px}</style>${svg}</body>`); await p.screenshot({ path: file, type: "jpeg", quality: 88 }); await p.close(); }
  await b.close();
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), oi = a.indexOf("--out"), out = oi >= 0 ? a.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/dullahan/sheets", si = a.indexOf("--scale"), sc = si >= 0 ? +a.splice(si, 2)[1] : 0; mkdirSync(out, { recursive: true });
  const jobs = []; for (const n of a.length ? a : Object.keys(SHEETS)) { DU.resetIds(); const [w, h, s, bg] = SHEETS[n](); const svg = page(w, h, s, bg); jobs.push([svg, w, h, `${out}/${n}.jpg`, sc || Math.min(1, 1200 / Math.max(w, h))]); console.log(n, w, h, Math.round(svg.length / 1024) + " KB"); }
  await shoot(jobs);
}
