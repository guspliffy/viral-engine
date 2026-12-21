// K2 proof sheets: node kun-bodies-proof.mjs <sheet ...> [--out dir]   (hands | girl | mama | ghost | neck | motion | pair)
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import * as KU from "../../legend-kun-look.mjs";
import * as H from "./kun-hands.mjs";
const { M } = KU;
export const page = (w, h, body, bg = "#c9843f") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="${bg}"/>${H.motifDefs()}${body}</svg>`;
const txt = (s, x, y, z = 20, c = "#1c1424") => `<text x="${x}" y="${y}" font-family="Georgia" font-size="${z}" fill="${c}">${s}</text>`;
export const SHEETS = {
  hands() {
    KU.mood("calm"); const names = Object.keys(H.HANDS), cw = 235, cols = 8; let s = ""; const sizes = ["child", "woman", "ghost"], rows = Math.ceil(names.length / cols);
    sizes.forEach((z, zi) => names.forEach((nm, i) => { const x = (i % cols) * cw, y = (zi * rows + Math.floor(i / cols)) * cw, P = H.HANDS[nm], k = { child: 370, woman: 300, ghost: 215 }[z];
      const wx = x + 40, wy = y + (P.arm < -20 ? 165 : 115), a = P.arm * Math.PI / 180, h = H.hand(nm, { x: wx, y: wy, k, size: z, w: 6 }), L = 130;
      const am = H.arm({ from: [wx - Math.cos(a) * 400, wy - Math.sin(a) * 400], to: [wx, wy], k, size: z, sleeve: null, lw: 6 });
      s += `<svg x="${x}" y="${y}" width="${cw - 4}" height="${cw - 4}" viewBox="${x} ${y} ${cw - 4} ${cw - 4}"><rect x="${x}" y="${y}" width="${cw}" height="${cw}" fill="${zi === 2 ? "#4a4470" : "#b56a35"}"/>${h.under}${am.svg}${h.over}<circle cx="${h.at.grip[0]}" cy="${h.at.grip[1]}" r="4" fill="#0af"/></svg>` + txt(nm, x + 6, y + 18, 16, "#fff"); }));
    return [cols * cw, sizes.length * rows * cw, s];
  },
};
export async function shoot(jobs) {   // [[svg, w, h, file, scale]]
  const { chromium } = createRequire("/home/user/viral-engine/x.js")("playwright"), b = await chromium.launch();
  for (const [svg, w, h, file, sc = 1] of jobs) { const p = await b.newPage({ viewport: { width: Math.ceil(w * sc), height: Math.ceil(h * sc) } }); await p.setContent(`<body style="margin:0"><style>svg{display:block}body>svg{width:${w * sc}px;height:${h * sc}px}</style>${svg}</body>`); await p.screenshot({ path: file, type: "jpeg", quality: 88 }); await p.close(); }
  await b.close();
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), oi = a.indexOf("--out"), out = oi >= 0 ? a.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/kuntilanak/sheets"; mkdirSync(out, { recursive: true });
  const jobs = []; for (const n of a.length ? a : Object.keys(SHEETS)) { KU.resetIds(); const [w, h, s, bg] = SHEETS[n](); const svg = page(w, h, s, bg); jobs.push([svg, w, h, `${out}/${n}.jpg`, Math.min(1, 1200 / Math.max(w, h))]); console.log(n, w, h, Math.round(svg.length / 1024) + " KB"); }
  await shoot(jobs);
}
