// Hoichi temple proof (A5, 23 Dec 2026).  node tools/svg2d/lib/legend-ho-temple-proof.mjs grey | seen | views | states | one VIEW[:o json]     -> jpg in OUT (default /tmp/ho-a5)
import { createRequire } from "module"; import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
import * as HO from "./legend-ho-look.mjs"; import * as HP from "./legend-ho-plan.mjs"; import * as PO from "./legend-ho-porch.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(here, "../../.."), REF = path.join(ROOT, "storyboards/series/legend/hoichi/design/ref"), OUT = process.env.OUT ?? "/tmp/ho-a5"; fs.mkdirSync(OUT, { recursive: true });
const { M, E, mix } = HO, req = createRequire(import.meta.url);
export async function shoot(cells, file, { cols, w, h, q = 86 }) {      // cells: { svg | img, label }
  const { chromium } = req("playwright"), b = await chromium.launch(), rows = Math.ceil(cells.length / cols), p = await b.newPage({ viewport: { width: cols * (w + 8) + 8, height: rows * (h + 8) + 8 } });
  const html = `<body style="margin:0;background:#18181c;display:flex;flex-wrap:wrap;gap:8px;padding:8px;box-sizing:border-box">` + cells.map((c) => `<div style="width:${w}px;height:${h}px;position:relative;overflow:hidden">${c.img ? `<img src="data:image/jpeg;base64,${fs.readFileSync(c.img).toString("base64")}" style="width:100%;height:100%">` : `<iframe style="display:none"></iframe><img src="data:image/svg+xml;base64,${Buffer.from(c.svg).toString("base64")}" style="width:100%;height:100%">`}<b style="position:absolute;left:4px;top:4px;font:13px sans-serif;color:#fff;background:#000a;padding:1px 5px">${c.label ?? ""}</b></div>`).join("");
  await p.setContent(html); await p.waitForTimeout(300); const f = path.join(OUT, file); await p.screenshot({ path: f, type: "jpeg", quality: q }); await b.close(); return f;
}
const svgOf = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1080 1920" width="1080" height="1920"><defs>${HO.defs()}</defs>${inner}</svg>`;
// ovals where the people of a view stand (HP): head + a body block
export function ovals(view, sub, { a = 1, sam = true } = {}) {
  const V = HP.VIEWS[view], S = { ...V, ...(sub ? V[sub] : {}) }; let g = "";
  const kneel = !/BEG|TAKEN|CALLED.A/.test(view + "." + sub);
  for (const [n, col, dark] of [["sam", M.plate, 1], ["samBody"], ["priest", M.plum], ["villager", M.wood], ["priestFar", M.plum], ["boy", M.boyR], ["hoichi", V.mood === "eve" || V.mood === "morn" || V.mood === "rain" ? M.ochre : null]]) {
    const q = S[n]; if (!Array.isArray(q) || (n === "sam" && !sam)) continue; const [x, y, k] = q, big = n === "sam", stand = !kneel || n === "priestFar" || big, H = stand ? k * 5.6 : k * 2.4, W = k * (big ? 1.5 : 1.02);
    const glass = n === "hoichi" && !col, f = glass ? "none" : col, st = glass ? `stroke="${E.glassLine}" stroke-width="5"` : `stroke="${E.ink}" stroke-width="6"`;
    g += `<g opacity="${a}">` + `<path d="M${x - W * 0.35},${y + k * 0.45}Q${x - W},${y + k * 0.7} ${x - W},${y + k * 1.4}L${x - W * 0.9},${y + H}H${x + W * 0.9}L${x + W},${y + k * 1.4}Q${x + W},${y + k * 0.7} ${x + W * 0.35},${y + k * 0.45}Z" fill="${f}" ${st}/><ellipse cx="${x}" cy="${y}" rx="${k * 0.38}" ry="${k * 0.5}" fill="${glass ? "none" : big ? M.bone : M.skin}" ${st}/>` + (glass ? [-1, 1].map((s) => `<ellipse cx="${x + s * k * 0.38}" cy="${y + k * 0.05}" rx="${k * 0.06}" ry="${k * 0.11}" fill="${E.ear}" ${`stroke="${E.ink}" stroke-width="5"`}/>`).join("") : "") + `</g>`;
  }
  return g;
}
function grey(view, sub) {
  const L = PO.layOf(sub ? `${view}.${sub}` : view), R = (x0, y0, x1, y1, f) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${f}" stroke="#222" stroke-width="4"/>`, P = (p, f) => `<path d="M${p.map((q) => q.map(Math.round).join()).join("L")}Z" fill="${f}" stroke="#222" stroke-width="4"/>`; let g = `<rect width="1080" height="1920" fill="#7f8a96"/>`;
  const gate = ([x, b, m]) => R(-20, b - 1.7 * m, 1100, b, "#9aa0a6") + R(x - 0.95 * m, b - 2.7 * m, x + 0.95 * m, b, "#d8d8d0") + R(x - 1.4 * m, b - 3.2 * m, x + 1.4 * m, b - 2.7 * m, "#555c66");
  if (L.moon) g += `<circle cx="${L.moon[0]}" cy="${L.moon[1]}" r="${L.moon[2]}" fill="#eee"/>`;
  if (L.kind === "OUT") { g += R(-10, L.vy + 40, 1090, 1960, "#69756c") + gate(L.gate) + R(L.lan[0] - 60, L.lan[1] - 330 * (L.lan[1] - L.vy) / 356, L.lan[0] + 60, L.lan[1], "#b8bcc0"); g += R(-10, L.fy, 1090, 1960, "#8d7f76"); for (let i = -9; i <= 9; i++) g += `<path d="M${540 + i * 170},1960L${540 + i * 170 * (L.fy - L.vy) / (1960 - L.vy)},${L.fy}" stroke="#444" stroke-width="4"/>`; g += R(-20, -10, L.post[0] - L.pw, L.fy, "#c9c6bd") + R(L.post[1] + L.pw, -10, 1100, L.fy, "#c9c6bd") + R(L.post[0] - L.pw, -10, L.post[0], L.fy, "#6a5d56") + R(L.post[1], -10, L.post[1] + L.pw, L.fy, "#6a5d56") + R(-20, L.beam[0], 1100, L.beam[1], "#5a4d46"); }
  if (L.kind === "SIDE") { const c = PO.cam3(L), e = L.end, C = L.ceil ?? 2.6; g += P([[-20, L.vy + 40], [1100, L.vy + 40], [1100, 1960], [-20, 1960]], "#69756c") + gate(L.gate); g += P([c(-L.wall, 0, e), c(L.edge, 0, e), c(L.edge, 0, 1.2), c(-L.wall, 0, 1.2)], "#8d7f76") + P([c(-L.wall, 0, e), c(-L.wall, C, e), c(-L.wall, C, 1.2), c(-L.wall, 0, 1.2)], "#d8d2c0") + P([c(-L.wall, C, e), c(1.35, C, e), c(1.35, C, 1.2), c(-L.wall, C, 1.2)], "#5a4d46"); const z = e * 0.62; g += P([c(L.edge - 0.12, 0, z), c(L.edge, 0, z), c(L.edge, C, z), c(L.edge - 0.12, C, z)], "#6a5d56"); }
  if (L.kind === "GATE") { const [a, b, t, y] = L.open; g += R(-10, L.vy, 1090, 1960, "#69756c") + R(-20, t + 260, a, y, "#9aa0a6") + R(b, t + 260, 1100, y, "#9aa0a6") + R(a - 60, t, a, y, "#6a5d56") + R(b, t, b + 60, y, "#6a5d56") + R(a - 170, t - 200, b + 170, t, "#555c66"); }
  return svgOf(g + ovals(view, sub));
}
const mode = process.argv[2];
if (mode === "grey") { HO.mood("night"); const J = [["SEEN"], ["EVE", "A"], ["PAINT"], ["BOY", "A"], ["MORN", "A"]]; console.log(await shoot([{ img: path.join(REF, "key-I1-google-v4.jpg"), label: "key-I1" }, ...J.map(([v, s]) => ({ svg: grey(v, s), label: v + (s ? "." + s : "") }))], "temple-grey.jpg", { cols: 6, w: 190, h: 338 })); }
