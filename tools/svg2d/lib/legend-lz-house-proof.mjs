// La Lechuza, new version: D's PROOF of the house (children's room, shutters, kitchen, back door). No people: plain ovals at LP.VIEWS size.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-lz-house-proof.mjs grey | I1 | views | set | life | one "WIN::{\"leafL\":0.5}" ... [--out dir] [--tw px]    default out /mnt/project-files/videos/folklore-legend/lechuza-redo/sheets (re-read ~10 s after writing)
//   P.stand(view, who) -> ovals; P.frame(view, mood, t, o) -> { H, svg } a whole 1080 x 1920 frame in the right draw order. Prints size (KB) and mean luminance of every tile.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
import * as LZ from "./legend-lz-look.mjs";
import * as LP from "./legend-lz-plan.mjs";
import * as SH from "./legend-lz-house.mjs";
const f = (v) => Math.round(v * 10) / 10;
const REF = "/home/user/viral-engine/storyboards/series/legend/lechuza-redo/design/ref/";
export const svgRoot = (body, w = 1080, h = 1920) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const COL = { owl: "#4a3040", luz: "#f0dcc0", gma: "#215f4e", nico: "#f8ecd6" }, SK = { owl: "#d3bcbc", luz: "#dc8c52", gma: "#c98055", nico: "#dc8c52" }, LONG = { owl: 3, luz: 5.6, gma: 6.2, nico: 2.6 };
export function stand(view, who = null, a = 0.9) {   // head oval (0.78 x 1 hh) + a body blob; who = only these
  const q = LP.VIEWS[view].heads; let s = "";
  for (const w of who ?? Object.keys(q)) { const h = q[w]; if (!h) continue; const k = h.k, b = (w === "owl" ? 0.62 : w === "nico" ? 0.62 : 0.9) * k, cut = h.y + (LONG[w] - 0.5) * k;
    if (w === "owl" && view === "WIN") s += `<g opacity="${a}"><path d="M300,1010Q250,380 560,370Q860,400 850,1010Q700,1090 560,1060Q400,1090 300,1010Z" fill="${COL.owl}" stroke="#15101f" stroke-width="7"/></g>`;
    else if (w !== "owl") s += `<g opacity="${a}"><path d="M${f(h.x - b)},${f(cut)}Q${f(h.x - b)},${f(h.y + 0.72 * k)} ${f(h.x)},${f(h.y + 0.5 * k)}Q${f(h.x + b)},${f(h.y + 0.72 * k)} ${f(h.x + b)},${f(cut)}Z" fill="${COL[w]}" stroke="#15101f" stroke-width="6"/></g>`;
    s += `<ellipse cx="${h.x}" cy="${h.y}" rx="${f(0.39 * k)}" ry="${f(0.5 * k)}" fill="${SK[w]}" stroke="#15101f" stroke-width="6" opacity="${a}"/>`; }
  return s;
}
const B = (x0, y0, x1, y1, c, w = 4) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${c}" stroke="#222" stroke-width="${w}"/>`;
const mid = (c, h = c.w * 0.6, col = "#a87a50") => B(c.x - c.w / 2, c.y - h / 2, c.x + c.w / 2, c.y + h / 2, col);
export function grey(view) {   // LP's anchors as boxes
  const V = LP.VIEWS[view], base = `<rect width="1080" height="1920" fill="#c4c4c4"/>`; let s = base, top = "";
  if (view === "WIN") { const w = V.window; s += B(0, V.floorY, 1080, 1920, "#a98") + B(w.x0, w.y0, w.x1, w.y1, "#668") + `<circle cx="${V.moon.x}" cy="${V.moon.y}" r="${V.moon.r}" fill="#eee"/>` + B(V.leafL[0], 10, V.leafL[1], 1090, "#7a9a9a") + B(V.leafR[0], 10, V.leafR[1], 1090, "#7a9a9a") + B(160, V.sill.y0, 1045, V.sill.y1, "#7a9a9a") + B(0, V.tiles.y0, 1080, V.tiles.y1, "#8fa0b8") + B(V.chili.x - 36, V.chili.y, V.chili.x + 36, 610, "#a55"); return svgRoot(s + stand(view, ["owl"], 0.8) + mid(V.cradle, V.cradle.h) + stand(view, ["nico", "luz"], 0.8) + `<circle cx="${V.candle.x}" cy="${V.candle.y}" r="30" fill="#fd8"/>`); }
  if (view === "TILES") { s = `<rect width="1080" height="1920" fill="#667"/>` + B(V.doorway.x0, V.doorway.top, V.doorway.x1, 1300, "#c4c4c4") + B(130, 398, 460, 880, "#7a9a9a") + B(-9, V.floorFar, 1089, 1929, "#a98") + mid(V.cradle, 200); top = mid({ ...V.feather }, 110, "#dc9c3e"); }
  if (view === "DEEP") { s = `<rect width="1080" height="1920" fill="#889"/>` + B(-9, V.floorFar, 1089, 1929, "#a98") + B(V.door.x0, V.door.y0, V.door.x1, V.door.y1, "#7a9a9a") + mid(V.basket, 130); return svgRoot(s + stand(view, ["nico", "gma", "luz"], 0.8)); }
  if (view === "BOLT") { s += B(-160, 300, 450, 1400, "#7a9a9a") + B(V.door.x0, V.door.top, 1090, V.floorY, "#556") + B(-9, V.floorY, 1089, 1929, "#a98") + mid({ x: V.bolt.x, y: V.bolt.y, w: 240 }, 60, "#544"); return svgRoot(s + stand(view, ["nico", "gma", "luz"], 0.8)); }
  return svgRoot(s + stand(view, null, 0.8) + top);
}
const MOOD = { HOME: "home", SLIT: "lane" };
// the frame in the draw order of the usage header: out, owl, back ... ; props of C stand in as plain shapes
export function frame(view, mood = MOOD[view] ?? "candle", t = 0.6, o = {}) {
  LZ.resetIds(); LZ.mood(mood); const H = SH.room(view, t, o), P = o.ovals !== false, st = (w) => (P ? stand(view, w.filter((k) => LP.VIEWS[view].heads[k])) : ""), V = LP.VIEWS[view];
  const prop = !P ? "" : (V.cradle ? mid(V.cradle, V.cradle.h ?? V.cradle.w * 0.8, LZ.M.cradle) : "") + (V.basket ? mid(V.basket, 130, LZ.M.basket) : "") + (V.feather ? mid(V.feather, 100, LZ.M.featG) : ""), owl = st(["owl"]);
  return { H, svg: svgRoot(LZ.defs() + H.out + (view === "WIN" ? H.back + owl : owl + H.back) + H.mid + (view === "TILES" || view === "DEEP" ? st(["gma", "luz"]).replace(/^/, "") : "") + (view === "TILES" ? prop + st(["nico"]) : view === "DEEP" ? prop + st(["nico"]) : view === "CRADLE" ? st(["luz"]) + prop : view === "BOLT" ? st(["nico"]) + (H.door ?? "") + st(["gma", "luz"]) : prop + st(["gma", "nico", "luz"])) + H.front + H.light + LZ.grade() + LZ.vignette() + LZ.grain(3)) };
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
  await pg.setContent(`<body style="margin:0;background:#222">` + tiles.map((t, i) => `<img src="${shots[i]}" style="position:absolute;left:${L(i)}px;top:${T(i)}px;width:${tw}px;height:${H}px;object-fit:cover"><div style="position:absolute;left:${L(i)}px;top:${T(i) + H}px;font:13px sans-serif;color:#ddd">${t.label}</div>`).join("") + `</body>`);
  await pg.waitForLoadState("load");
  const lum = await pg.evaluate(async () => Promise.all([...document.images].map(async (im) => { await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; return s / d.length * 4 / 2.55; })));
  tiles.forEach((t, i) => console.log(`${t.label.padEnd(34)} mean ${lum[i].toFixed(0)} %  ${t.kb ? t.kb + " KB" : ""}`));
  mkdirSync(file.replace(/\/[^/]*$/, ""), { recursive: true }); await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await br.close(); console.log(file);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), cmd = a[0], opt = (k, d) => { const i = a.indexOf(k); return i > 0 ? a[i + 1] : d; }, OUT = opt("--out", "/mnt/project-files/videos/folklore-legend/lechuza-redo/sheets"), key = { img: REF + "key-I1.jpg", label: "key I1" };
  if (cmd === "grey") await sheet([{ svg: grey("WIN"), label: "WIN grey" }, key, ...["TILES", "DEEP", "BOLT"].map((v) => ({ svg: grey(v), label: v + " grey" }))], OUT + "/house-grey.jpg", { cols: 5, tw: 232 });
  const tile = (v, label, o = {}, t = 0.6, m) => ({ label, svg: frame(v, m, t, o).svg }), N = { ovals: false }, ALL = ["WIN", "GDOOR", "GAP", "TILES", "CRADLE", "LFACE", "BOLT", "EAR", "DEEP", "HOME", "SLIT"];
  if (cmd === "I1") await sheet([tile("WIN", "WIN"), key, tile("WIN", "set, open", N), tile("WIN", "leaves 0.6 / 0.42", { ...N, leafL: 0.6, leafR: 0.42 }), tile("WIN", "leaves 0.25 / 0.1", { ...N, leafL: 0.25, leafR: 0.1 }), tile("WIN", "shut, bolted, dust", { ...N, leafL: 0, leafR: 0, bolt: 1, dust: 0.3 })], OUT + "/house-I1.jpg", { cols: 6, tw: 194 });
  if (cmd === "views" || cmd === "set") await sheet(ALL.map((v) => tile(v, v, cmd === "set" ? N : {})), OUT + `/house-${cmd}.jpg`, { cols: 6, tw: 192 });
  if (cmd === "life") await sheet([...[1, 0.93, 0.86, 0.7, 0.4, 0].map((u) => tile("WIN", `WIN leaves ${u}`, { ...N, leafL: u, leafR: u })), ...[0, 0.05, 0.12, 0.3, 0.6, 1].map((u) => tile("DEEP", `DEEP door ${u}`, { ...N, doorOpen: u })), ...[0, 0.6, 0.95].map((u) => tile("HOME", `HOME bar ${u}`, { ...N, bar: u })), ...[[110, 0], [26, 0], [0, 1]].map(([g, b]) => tile("GAP", `GAP ${g} bolt ${b}`, { gap: g, bolt: b }))], OUT + "/house-life.jpg", { cols: 9, tw: 126 });
  if (cmd === "one") { const q = a.slice(1).filter((z) => z.includes("::")); await sheet(q.map((z) => { const [v, x] = z.split("::"), o = JSON.parse(x || "{}"); return tile(v, z.slice(0, 44), o, o.t ?? 0.6, o.mood); }), OUT + "/house-one.jpg", { cols: q.length, tw: +opt("--tw", Math.min(600, Math.floor(1190 / q.length))) }); }
}
