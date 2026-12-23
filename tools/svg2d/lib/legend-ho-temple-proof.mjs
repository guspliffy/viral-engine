// Hoichi temple proof (A5, 23 Dec 2026).  node tools/svg2d/lib/legend-ho-temple-proof.mjs grey | seen | views | states | one VIEW[:o json]     -> jpg in OUT (default /tmp/ho-a5)
import { createRequire } from "module"; import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
import * as HO from "./legend-ho-look.mjs"; import * as HP from "./legend-ho-plan.mjs"; import * as PO from "./legend-ho-porch.mjs"; import * as RM from "./legend-ho-room.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(here, "../../.."), REF = path.join(ROOT, "storyboards/series/legend/hoichi/design/ref"), OUT = process.env.OUT ?? "/tmp/ho-a5"; fs.mkdirSync(OUT, { recursive: true });
const { M, E, mix } = HO, req = createRequire(import.meta.url);
export async function shoot(cells, file, { cols, w, h, q = 86 }) {      // cells: { svg | img, label }
  const { chromium } = req("playwright"), b = await chromium.launch(), rows = Math.ceil(cells.length / cols), p = await b.newPage({ viewport: { width: cols * (w + 8) + 8, height: rows * (h + 8) + 8 } });
  const html = `<body style="margin:0;background:#18181c;display:flex;flex-wrap:wrap;gap:8px;padding:8px;box-sizing:border-box">` + cells.map((c) => `<div style="width:${w}px;height:${h}px;position:relative;overflow:hidden">${c.img ? `<img src="data:image/jpeg;base64,${fs.readFileSync(c.img).toString("base64")}" style="width:100%;height:100%">` : `<iframe style="display:none"></iframe><img src="data:image/svg+xml;base64,${Buffer.from(c.svg).toString("base64")}" style="width:100%;height:100%">`}<b style="position:absolute;left:4px;top:4px;font:13px sans-serif;color:#fff;background:#000a;padding:1px 5px">${c.label ?? ""}</b></div>`).join("");
  await p.setContent(html); await p.waitForTimeout(300); const f = path.join(OUT, file); await p.screenshot({ path: f, type: "jpeg", quality: q }); await b.close(); return f;
}
const svgOf = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1080 1920" width="1080" height="1920"><defs>${HO.defs()}</defs>${inner}</svg>`;
// ovals where the people of a view stand (HP): head + a body block
export function ovals(view, sub, { a = 1, sam = true, keep = () => true } = {}) {
  const V = HP.VIEWS[view], S = { ...V, ...(sub ? V[sub] ?? {} : {}) }; let g = "";
  const kneel = !/BEG|TAKEN|CALLED.A/.test(view + "." + sub);
  for (const [n, col, dark] of [["sam", M.plate, 1], ["samBody"], ["priest", M.plum], ["villager", M.wood], ["priestFar", M.plum], ["boy", M.boyR], ["hoichi", V.mood === "eve" || V.mood === "morn" || V.mood === "rain" ? M.ochre : null]]) {
    const q = S[n]; if (!Array.isArray(q) || (n === "sam" && !sam) || !keep(n)) continue; const [x, y, k] = q, big = n === "sam", stand = !kneel || n === "priestFar" || big, H = stand ? k * 5.6 : k * 2.4, W = k * (big ? 1.5 : 1.02);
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
const lum = async (page, svg) => page.evaluate(async (src) => { const im = new Image(); im.src = src; await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; return Math.round((s / (d.length / 4) / 255) * 1000) / 10; }, "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64"));
const LUM = { night: [24, 32], rain: [22, 28], eve: [38, 48], morn: [68, 78], room: [22, 40] };
// one finished picture: place + ovals. mood: [a, b, u] or a name
export function pic(view, { t = 1.2, o = {}, mood, people = 1, wrap = null, sam = true } = {}) {
  const [v, s] = view.split("."), V = HP.VIEWS[v]; HO.resetIds(); const md = mood ?? V.mood; Array.isArray(md) ? HO.mood(...md) : HO.mood(md); const RO = V.place === "room" ? RM.room : PO.porch, P = RO(view, t, o), only = (keep) => { const S = { ...V, ...(s ? V[s] ?? {} : {}) }; return ovals(v, s, { sam, keep }); };
  let g = P.back + (people ? only((n) => n === "sam") : "") + (P.mid ?? "") + (people ? only((n) => n !== "sam") : "") + (P.front ?? "") + (P.air ?? ""); if (wrap) g = PO.underWater(g, t, wrap); const place = P.back.length + (P.mid ?? "").length + (P.front ?? "").length + (P.air ?? "").length;
  return { svg: svgOf(g + HO.grade() + HO.vignette() + HO.grain(3)), kb: Math.round(place / 1024), mood: Array.isArray(md) ? null : md };
}
export async function sheet(list, file, { cols, w, h }) {      // list: [view, opts, label] | { img }
  const { chromium } = req("playwright"), b = await chromium.launch(), p = await b.newPage(), cells = []; for (const it of list) { if (it.img) { cells.push(it); continue; } const [v, op = {}, lb] = it, c = pic(v, op), l = await lum(p, c.svg), rg = LUM[c.mood], bad = rg && (l < rg[0] || l > rg[1]); console.log(v.padEnd(10), (lb ?? "").padEnd(14), String(c.kb).padStart(4), "KB", c.kb > 190 ? "TOO BIG" : "", l, "%", bad ? `OUT OF ${rg}` : ""); cells.push({ svg: c.svg, label: `${v} ${lb ?? ""} ${l}%` }); }
  await b.close(); return shoot(cells, file, { cols, w, h });
}
const mode = process.argv[2], KEY = { img: path.join(REF, "key-I1-google-v4.jpg"), label: "key-I1" };
const VIEWSH = ["SEEN", "FACE", "EMPTY", "BESIDE", "EVE.A", "EVE.B", "FAR", "LOOM.A", "LOOM.B", "LIPS", "LUTE", "SIDE.A", "SIDE.B", "BOY.A", "BOY.B", "PAINT", "PAINT.B", "TICKLE.A", "TICKLE.B", "CALLED.A", "CALLED.A2", "CALLED.B", "MORN.A", "MORN.A2", "MORN.B", "POUR.A", "POUR.B", "BEG.A", "BEG.B", "TAKEN", "WRIST.A", "WRIST.B", "AWAKE"];
if (mode === "grey") { HO.mood("night"); const J = [["SEEN"], ["EVE", "A"], ["PAINT"], ["BOY", "A"], ["MORN", "A"]]; console.log(await shoot([KEY, ...J.map(([v, s]) => ({ svg: grey(v, s), label: v + (s ? "." + s : "") }))], "temple-grey.jpg", { cols: 6, w: 190, h: 338 })); }
if (mode === "seen") console.log(await sheet([KEY, ["SEEN", { sam: false }], ["SEEN", { people: 0 }, "empty"]], "temple-seen.jpg", { cols: 3, w: 390, h: 693 }));
if (mode === "views") { const L = process.argv[3] ? process.argv[3].split(",") : VIEWSH; console.log(await sheet(L.map((v) => [v]), process.argv[4] ?? "temple-views.jpg", { cols: Math.min(L.length, +(process.argv[5] ?? 11)), w: +(process.argv[6] ?? 100), h: Math.round(+(process.argv[6] ?? 100) * 16 / 9) })); }
if (mode === "one") console.log(await sheet([[process.argv[3], JSON.parse(process.argv[4] ?? "{}")]], (process.argv[5] ?? "one") + ".jpg", { cols: 1, w: 675, h: 1200 }));
