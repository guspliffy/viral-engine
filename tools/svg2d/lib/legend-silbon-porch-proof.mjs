// El Silbon S1 PORCH PROOF (builder K5, 11 Dec 2026): every S1 view (P-YARD P-GIRL P-LOW P-RUN) at threat 0 and .9 from legend-silbon-porch.mjs, with grey stand-ins so scale reads:
// a 12-hh figure (306 cm) at his folded mark (-40,140) [head at the K4 anchor, 240] and at the rise mark (-180,360), a 5-hh child seated in the hammock spot (-8,225), the hammock as a grey curve
// between the hooks (no stock hammock yet). Luminance (mean of grey, %) per tile is logged against DESIGN-SETS 2 (PORCH 28-38 %).
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-silbon-porch-proof.mjs [--out <sheet.jpg>] [--tile 360] [--full <dir>] [--only P-YARD] [--th .8 | 0,.8,.9]
//        sheet = 4 columns (views) x 2 rows (threat 0 / .9), long edge <= 1600, default out /mnt/project-files/videos/folklore-legend/silbon/sheets/set-porch.jpg (network mount: re-read it ~10 s after);
//        --full <dir> also writes each tile as a 1080 x 1920 PNG there (<view>-th<th>.png); --only / --th render just that one tile (a quick look).
//   as a board: W H FPS DUR TIMELINE draw(t) (1 s per tile, full size).    P.frame(view, th, opts) -> the inner SVG of one frame.
// Deterministic; reads only the porch / look / world libs.
import * as LK from "./legend-silbon-look.mjs";
import * as SW from "./legend-silbon-world.mjs";
import * as SP from "./legend-silbon-porch.mjs";
export const W = 1080, H = 1920, FPS = 30, HEAD = "";
export const VIEW_LIST = ["P-YARD", "P-GIRL", "P-LOW", "P-RUN"], THS = [0, 0.9];
const TILES = THS.flatMap((th) => VIEW_LIST.map((v) => ({ v, th })));
export const DUR = TILES.length;
export const TIMELINE = TILES.map((tl, i) => ({ id: `${tl.v}-th${tl.th}`, at: i, end: i + 1 }));
const f1 = (x) => Math.round(x * 10) / 10;

function stand(S, th) {
  const cam = S.cam, P = (p) => cam.project(p), g = "#9a9ca6", g2 = "#7c7e8a";
  const seg = (a, b, w, col = g, cap = 1) => { const A = P(a), B = P(b); if (A.z < 15 || B.z < 15) return ""; return `<path d="M${f1(A.x)},${f1(A.y)} L${f1(B.x)},${f1(B.y)}" stroke="${col}" stroke-width="${f1(Math.max(3, w * (A.s + B.s) / 2))}" stroke-linecap="round" fill="none" opacity=".9"/>`; };
  const ball = (p, r, col = g) => { const A = P(p); return A.z < 15 ? "" : `<circle cx="${f1(A.x)}" cy="${f1(A.y)}" r="${f1(Math.max(3, r * A.s))}" fill="${col}" opacity=".9"/>`; };
  let s = "";
  // the hammock curve
  const hk = SW.PLAN.PORCH.chinchorro.hooks, low = SW.PLAN.PORCH.chinchorro.low; let prev = null;
  for (let i = 0; i <= 20; i++) { const u = i / 20 * 2 - 1, x = u * 130, h = low[2] + (hk[0][2] - low[2]) * Math.pow(Math.abs(u), 3), p = [x, 225, h]; if (prev) s += seg(prev, p, 12, "#b9b0a0"); prev = p; }
  // the child, seated in the hammock (5 hh = 127 cm standing; seated head h 110, hammock low 55)
  s += seg([-8, 235, 52], [-8, 262, 38], 9, g2) + seg([-8, 225, 62], [4, 225, 100], 22) + ball([4, 225, 112], 10, "#c9c0b6");
  // him folded at his mark: feet (-40,140,0) -> knee -> hip -> shoulder -> head at the K4 anchor
  const f = SW.PLAN.MARKS.himFolded, hd = SW.ANCHORS.himHead1;
  s += seg([f[0], f[1], 0], [f[0], f[1] - 10, 85], 13, g2) + seg([f[0], f[1] - 10, 85], [f[0] + 10, f[1] + 10, 150], 14, g2) + seg([f[0] + 10, f[1] + 10, 150], [hd[0], hd[1], hd[2] - 24], 15) + ball(hd, 14, "#c0c2cc") + seg([hd[0] - 34, hd[1], hd[2] + 12], [hd[0] + 34, hd[1], hd[2] + 12], 4, "#c0c2cc");
  // him risen at the rise mark (306 cm + hat)
  const r = SW.PLAN.MARKS.himRise;
  s += seg([r[0], r[1], 0], [r[0], r[1], 150], 13, g2) + seg([r[0], r[1], 150], [r[0], r[1], 282], 15) + ball([r[0], r[1], 292], 13, "#c0c2cc") + seg([r[0] - 40, r[1], 304], [r[0] + 40, r[1], 304], 4, "#c0c2cc");
  return `<g opacity=".78">${s}</g>`;
}
export function frame(view, th, o = {}) {
  LK.resetIds(); LK.mood(th);
  const S = SP.porch(view, 0, { shot: 1, ...o });
  return `<defs>${LK.defs()}</defs>` + S.back + S.light + stand(S, th) + S.mid + S.front + S.glow + LK.grade() + LK.vignette() + LK.grain(7);
}
const svgOf = (inner, w = W, h = H) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${W} ${H}"><clipPath id="cc"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#cc)">${inner}</g></svg>`;
export const draw = (t) => { const tl = TILES[Math.min(TILES.length - 1, Math.max(0, Math.floor(t)))]; return svgOf(frame(tl.v, tl.th)); };

import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { execFileSync } from "node:child_process";
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), arg = (k, d) => (a.includes(k) ? a[a.indexOf(k) + 1] : d);
  const out = arg("--out", "/mnt/project-files/videos/folklore-legend/silbon/sheets/set-porch.jpg"), tile = +arg("--tile", 360), full = arg("--full", null), only = arg("--only", null), oth = arg("--th", null);
  const tmp = process.env.TMPDIR || "/tmp", ths = oth == null ? THS : String(oth).split(",").map(Number), list = ths.flatMap((th) => VIEW_LIST.filter((v) => !only || v === only).map((v) => ({ v, th })));
  const { chromium } = createRequire(import.meta.url)("playwright");
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: W, height: H } });
  mkdirSync(full || tmp, { recursive: true }); const pngs = [];
  for (const tl of list) {
    const t0 = Date.now(), svg = svgOf(frame(tl.v, tl.th)); await pg.setContent(`<html><body style="margin:0;background:#000">${svg}</body></html>`);
    const p = `${full || tmp}/${tl.v}-th${tl.th}.png`; await pg.screenshot({ path: p, clip: { x: 0, y: 0, width: W, height: H } }); pngs.push([tl, p]);
    const lum = execFileSync("convert", [p, "-colorspace", "Gray", "-format", "%[fx:mean*100]", "info:"]).toString(), dark = execFileSync("convert", [p, "-colorspace", "Gray", "-threshold", "10%", "-format", "%[fx:(1-mean)*100]", "info:"]).toString();
    console.log(`${tl.v.padEnd(7)} th ${String(tl.th).padEnd(3)} luminance ${(+lum).toFixed(1)} %  near-black ${(+dark).toFixed(1)} %  (svg ${(svg.length / 1024).toFixed(0)} KB, ${Date.now() - t0} ms)   [DESIGN-SETS 2: PORCH 28-38 %]`);
  }
  await br.close();
  if (!only && ths.length === 2) {
    const th = Math.round(tile * 1920 / 1080), args = [];
    for (const [tl, p] of pngs) args.push("(", p, "-resize", `${tile}x${th}`, ")");
    mkdirSync(dirname(out), { recursive: true });
    execFileSync("montage", [...pngs.map(([, p]) => p), "-tile", "4x2", "-geometry", `${tile}x${th}+2+2`, "-background", "#111", "-quality", "86", out]);
    console.log(`sheet -> ${out}`);
  }
}
