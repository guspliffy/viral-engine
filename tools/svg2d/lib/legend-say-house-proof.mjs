// La Sayona: A5's PROOF of the house (kitchen, pot, wife's side, door). No people: plain ovals at SP.VIEWS size.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-say-house-proof.mjs grey | views | I9 | life | tiles "KITCHEN::{\"potScale\":1.2}" ... [--out dir]     default out /mnt/project-files/videos/folklore-legend/sayona/sheets (re-read ~10 s after writing)
//   P.stand(view) -> ovals; P.frame(view, mood, t, o) -> { H, svg } a whole 1080 x 1920 frame in the right draw order. Prints size (KB) and mean luminance of every tile.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
import * as SY from "./legend-say-look.mjs";
import * as SP from "./legend-say-plan.mjs";
import * as SH from "./legend-say-house.mjs";
const f = (v) => Math.round(v * 10) / 10;
const REF = "/home/user/viral-engine/storyboards/series/legend/sayona/design/ref/";
export const svgRoot = (body, w = 1080, h = 1920) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const COL = { him: "#2f7f86", her: "#2a1a2e", girl: "#efb544", wife: "#dc6f58" };
// head oval (0.78 x 1 hh) + a body blob; who = only these
export function stand(view, who = null, a = 0.92) {
  const q = SP.VIEWS[view].heads; let s = "";
  for (const w of who ?? Object.keys(q)) { const h = q[w]; if (!h) continue; const b = (w === "her" ? 1.15 : 0.95) * h.k, dn = w === "her" ? 1.55 : 3.4, cut = w === "her" && view === "KITCHEN" ? 1006 : h.y + dn * h.k;
    s += `<g opacity="${a}"><path d="M${f(h.x - b)},${f(cut)}Q${f(h.x - b * 0.9)},${f(h.y + 0.72 * h.k)} ${f(h.x)},${f(h.y + 0.55 * h.k)}Q${f(h.x + b * 0.9)},${f(h.y + 0.72 * h.k)} ${f(h.x + b)},${f(cut)}Z" fill="${COL[w]}" stroke="#150d1c" stroke-width="6"/><ellipse cx="${h.x}" cy="${h.y}" rx="${f(0.39 * h.k)}" ry="${f(0.5 * h.k)}" fill="#dd945a" stroke="#150d1c" stroke-width="6"/></g>`; }
  return s;
}
export function grey() {   // KITCHEN's anchors as boxes
  const G = SH.KIT, R = (b, c) => `<rect x="${b[0]}" y="${b[1]}" width="${b[2] - b[0]}" height="${b[3] - b[1]}" fill="${c}" stroke="#222" stroke-width="4"/>`, V = SP.VIEWS.KITCHEN;
  let s = `<rect width="1080" height="1920" fill="#c4c4c4"/>` + R([0, G.tileY, 1080, 1100], "#8fa0b8") + R(G.win, "#eee") + R(G.shutL, "#7a9a9a") + R(G.shutR, "#7a9a9a") + R(G.shelf, "#6a5a50") + R(G.radio, "#8a6a5a") + R(G.doily, "#ddd") + R(G.chili, "#a55") + R(G.plant, "#6a8a6a") + R(G.drawing, "#fff") + R(G.photo, "#fff") + R(G.chairL, "#a87a50") + R(G.chairR, "#a87a50");
  s += stand("KITCHEN", ["her"], 0.8) + `<path d="M${G.far.map((p) => p.join(",")).join("L")}L1080,1920H0Z" fill="#b98080" stroke="#222" stroke-width="4"/>`;
  for (const c of G.cups) s += R([c.x - c.w / 2, c.y - c.w * 0.7, c.x + c.w / 2, c.y], "#eee"); s += R([G.bread.x - G.bread.w / 2, G.bread.y - 110, G.bread.x + G.bread.w / 2, G.bread.y + 40], "#eed");
  s += `<ellipse cx="${V.pot.x}" cy="${V.pot.y}" rx="195" ry="180" fill="#bbb" stroke="#222" stroke-width="5"/>` + R([V.pot.x - V.pot.w / 2 - 10, V.pot.y - 270, V.pot.x + V.pot.w / 2 + 5, V.pot.y + 200], "none") + `<ellipse cx="${V.doll.x}" cy="${V.doll.y}" rx="150" ry="200" fill="#9a8" stroke="#222" stroke-width="4"/>`;
  return svgRoot(s + stand("KITCHEN", ["him", "girl"], 0.8));
}
// ---------------------------------------------------------------- a whole frame in the draw order of the usage header
const SKULL = (q) => `<g opacity=".9"><ellipse cx="${q.x}" cy="${q.y}" rx="${f(0.36 * q.k)}" ry="${f(0.5 * q.k)}" fill="#e4d3b2" stroke="#150d1c" stroke-width="5"/></g>`;
export function frame(view, mood = "kitchen", t = 0.6, o = {}) {
  SY.resetIds(); SY.mood(mood); const H = SH.house(view, t, o), P = o.ovals !== false, st = (w) => (P ? stand(view, w) : "");
  const sit = view === "KITCHEN" ? ["her"] : view === "WIFE" && o.turn ? ["her"] : [], rest = view === "KITCHEN" ? ["him", "girl"] : view === "WIFE" ? (o.turn ? ["him", "girl"] : ["wife"]) : view === "DOOR" ? ["wife", "girl", "him"] : [];
  const gl = H.glass && P && o.skull !== false ? SKULL(H.at("skull")) + H.glass.over : H.glass ? H.glass.over : "";
  return { H, svg: svgRoot(SY.defs() + H.back + H.mid + st(sit) + H.table + gl + st(rest) + H.front + H.light + SY.grade() + SY.vignette() + SY.grain(3)) };
}
const uri = (p) => `data:image/jpeg;base64,${readFileSync(p).toString("base64")}`;
async function sheet(tiles, file, { cols = 4, tw = 290, lab = 20 } = {}) {   // tiles [{ svg | img, label }]: each svg in its own page (ids never mix)
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), H = Math.round(tw * 1920 / 1080), shots = [];
  for (const t of tiles) {
    if (t.img) { shots.push(uri(t.img)); continue; }
    const pg = await br.newPage({ viewport: { width: tw, height: H } }); await pg.setContent(`<body style="margin:0;background:#222">${t.svg.replace(/width="\d+" height="\d+">/, `width="${tw}" height="${H}">`)}</body>`);
    const png = await pg.screenshot(); await pg.close(); shots.push("data:image/png;base64," + png.toString("base64")); t.kb = Math.round(t.svg.length / 1024);
  }
  const rows = Math.ceil(tiles.length / cols), pg = await br.newPage({ viewport: { width: cols * (tw + 6) + 6, height: rows * (H + lab + 6) + 6 } }), L = (i) => 6 + (i % cols) * (tw + 6), T = (i) => 6 + Math.floor(i / cols) * (H + lab + 6);
  await pg.setContent(`<body style="margin:0;background:#222">` + tiles.map((t, i) => `<img src="${shots[i]}" style="position:absolute;left:${L(i)}px;top:${T(i)}px;width:${tw}px;height:${H}px;object-fit:cover"><div style="position:absolute;left:${L(i)}px;top:${T(i) + H}px;font:13px sans-serif;color:#ddd">${t.label}${t.kb ? ` ${t.kb} KB` : ""}</div>`).join("") + `</body>`);
  await pg.waitForLoadState("load");
  const lum = await pg.evaluate(async () => Promise.all([...document.images].map(async (im) => { await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; return s / d.length * 4 / 2.55; })));
  tiles.forEach((t, i) => console.log(`${t.label.padEnd(34)} mean ${lum[i].toFixed(0)} %  ${t.kb ? t.kb + " KB" : ""}`));
  mkdirSync(file.replace(/\/[^/]*$/, ""), { recursive: true }); await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await br.close(); console.log(file);
}
const tile = (v, mood, label, o = {}, t = 0.6) => ({ label, svg: frame(v, mood, t, o).svg });
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), cmd = a[0], oi = a.indexOf("--out"), OUT = oi > 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/sayona/sheets", key = { img: REF + "key-I9.jpg", label: "key I9" };
  if (cmd === "grey") await sheet([{ svg: grey(), label: "KITCHEN grey" }, key], OUT + "/house-grey.jpg", { cols: 2, tw: 400 });
  if (cmd === "I9") await sheet([tile("KITCHEN", "kitchen", "KITCHEN, ovals"), key, tile("KITCHEN", "kitchen", "KITCHEN, set only", { ovals: false })], OUT + "/house-I9.jpg", { cols: 3, tw: 390 });
  if (cmd === "views") await sheet([tile("DOOR", "dawn", "DOOR dawn (30)", { open: 1 }), tile("KITCHEN", "kitchen", "KITCHEN (31, 34)"), tile("POT", "kitchen", "POT (32)"), tile("WIFE", "kitchen", "WIFE turn 0 (33)", { turn: 0 }), tile("WIFE", "kitchen", "WIFE turn 1 (34)", { turn: 1 }),
    tile("DOOR", "dawn", "DOOR set, open 0.3", { open: 0.3, ovals: false }), tile("DOOR", "dawn", "DOOR set, open 1", { ovals: false }), tile("POT", "kitchen", "POT set", { ovals: false }), tile("WIFE", "kitchen", "WIFE 0 set", { turn: 0, ovals: false }), tile("WIFE", "kitchen", "WIFE 1 set", { turn: 1, ovals: false })], OUT + "/house-views.jpg", { cols: 5, tw: 232 });
  if (cmd === "life") await sheet([0, 0.5, 1, 1.5, 2].flatMap((t) => [tile("KITCHEN", "kitchen", `KITCHEN t ${t}`, { ovals: false, bars: 5 - t * 2 }, t)]).concat([0, 0.15, 0.4, 0.7, 1].map((u) => tile("DOOR", "dawn", `DOOR open ${u}`, { ovals: false, open: u }, 0.4 + u))), OUT + "/house-life.jpg", { cols: 5, tw: 232 });
  if (cmd === "tiles") { const q = a.slice(1, oi > 0 ? oi : 99); await sheet(q.map((z) => { const [v, m, x] = z.split(/:([^:]*):(.*)/s); return tile(v, m || "kitchen", z.slice(0, 40), JSON.parse(x || "{}")); }), OUT + "/house-tiles.jpg", { cols: q.length, tw: Math.min(675, Math.floor(1190 / q.length)) }); }
}
