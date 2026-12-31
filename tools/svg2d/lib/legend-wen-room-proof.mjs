// The Wendigo: D1's PROOF of the cabin. No people: ovals at the people's true size + a bent-back stand-in for Dad.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-wen-room-proof.mjs grey|views|key|some <spec...> [--out dir] [--name file]     default out = the project's wendigo/sheets
//   some specs: VIEW:mood:{json room options}, e.g.  'FRAME:morning:{"marks":{"dad":3,"beam":true}}'      Prints KB, mean luminance and near-black share per tile.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
import * as WP from "./legend-wen-plan.mjs";
import * as WL from "./legend-wen-look.mjs";
import * as WR from "./legend-wen-room.mjs";
const f = (v) => Math.round(v * 10) / 10;
const REF = "/home/user/viral-engine/storyboards/series/legend/wendigo/design/ref/";
const root = (body, w = 1080, h = 1920) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const COL = { dad: "#a08f8c", josie: "#dda038", brother: "#667ca4" };
// Dad's bent back in TABLE: from the head up to the beam line and down behind the table
export function back(view, over) { if (view !== "TABLE") return ""; const h = WP.headAt(view, "dad", over), bm = WP.at(view, [250, 186, 196], over).y;
  return `<path d="M${f(h.x - 20)},${f(h.y - 60)}C${f(h.x + 10)},${f(bm + 190)} ${f(h.x + 90)},${f(bm)} ${f(h.x + 260)},${f(bm)}L1080,${f(bm + 6)}V1500H760C700,1250 ${f(h.x + 190)},1080 ${f(h.x + 90)},${f(h.y + 90)}Z" fill="#b03a36" stroke="#17102a" stroke-width="8"/><path d="M${f(h.x + 300)},640C${f(h.x + 440)},1000 ${f(h.x + 380)},1240 ${f(h.x + 60)},1420" fill="none" stroke="#17102a" stroke-width="96" stroke-linecap="round"/><path d="M${f(h.x + 300)},640C${f(h.x + 440)},1000 ${f(h.x + 380)},1240 ${f(h.x + 60)},1420" fill="none" stroke="#a08f8c" stroke-width="80" stroke-linecap="round"/>`; }
export function stand(view, o = {}) {
  const ppl = WP.VIEWS[view].people, cam = WP.camera(view, o.over); let s = back(view, o.over);
  for (const who of Object.keys(ppl).sort((a, b) => cam.depth(ppl[b].slice(1)) - cam.depth(ppl[a].slice(1)))) { const q = WP.headAt(view, who, o.over), k = q.k, side = who === "dad" && view === "TABLE2" ? 72 : view === "BED" ? (who === "josie" ? 80 : -80) : 0;
    if (!(who === "dad" && view === "TABLE") && view !== "BED") s += `<path d="M${f(q.x - 0.85 * k)},${f(q.y + 2.6 * k)}Q${f(q.x - 0.9 * k)},${f(q.y + 0.75 * k)} ${f(q.x)},${f(q.y + 0.6 * k)}Q${f(q.x + 0.9 * k)},${f(q.y + 0.75 * k)} ${f(q.x + 0.85 * k)},${f(q.y + 2.6 * k)}Z" fill="${COL[who]}" stroke="#17102a" stroke-width="7"/>`;
    s += `<g transform="translate(${f(q.x)},${f(q.y)}) rotate(${side})"><ellipse rx="${f(0.39 * k)}" ry="${f(0.5 * k)}" fill="${who === "dad" ? "#a08f8c" : "#d98f5e"}" stroke="#17102a" stroke-width="8"/><path d="M${f(-0.24 * k)},0h${f(0.14 * k)}M${f(0.1 * k)},0h${f(0.14 * k)}M${f(-0.1 * k)},${f(0.25 * k)}q${f(0.1 * k)},${f(0.05 * k)} ${f(0.2 * k)},0" stroke="#17102a" stroke-width="8" fill="none"/></g>`; }
  return s;
}
export function grey(view) {
  const cam = WP.camera(view), R = WP.ROOM, C = cam.C;
  const P = (pts, fill, st = "#222", w = 3) => { const q = cam.poly(pts); return q.length > 2 ? `<path d="M${q.map((p) => `${f(p[0])},${f(p[1])}`).join("L")}Z" fill="${fill}" stroke="${st}" stroke-width="${w}"/>` : ""; };
  const wx = (x, a, b, h0, h1) => [[x, a, h0], [x, b, h0], [x, b, h1], [x, a, h1]], wy = (y, a, b, h0, h1) => [[a, y, h0], [b, y, h0], [b, y, h1], [a, y, h1]], fl = (x0, x1, y0, y1, h) => [[x0, y0, h], [x1, y0, h], [x1, y1, h], [x0, y1, h]];
  const box = (x0, x1, y0, y1, h0, h1, c) => (C[0] > x0 && C[0] < x1 && C[1] > y0 && C[1] < y1 ? "" : (C[2] > h1 ? P(fl(x0, x1, y0, y1, h1), "#ddd") : "") + (C[2] < h0 ? P(fl(x0, x1, y0, y1, h0), "#666") : "") + (C[0] < x0 ? P(wx(x0, y0, y1, h0, h1), c) : C[0] > x1 ? P(wx(x1, y0, y1, h0, h1), c) : "") + (C[1] > y1 ? P(wy(y1, x0, x1, h0, h1), c) : C[1] < y0 ? P(wy(y0, x0, x1, h0, h1), c) : ""));
  const { DOOR: D, POST: K, SHELF: S, WINDOW: W, STOVE: V, BED: B, TABLE: T } = WP; let s = `<rect width="1080" height="1920" fill="#555"/>`;
  if (view === "WINOUT") return root(s + P(wy(0, 0, 460, 0, 216), "#889") + P(wy(0, W.x0, W.x1, W.h0, W.h1), "#e8c060") + stand(view));
  s += P(fl(0, 460, 0, 340, 0), "#8a8a8a") + P(fl(0, 460, 0, 340, 216), "#4d4d4d");
  if (C[0] > 0) s += P(wx(0, 0, 340, 0, 216), "#a9a9a9"); s += P(wx(460, 0, 340, 0, 216), "#a0a0a0"); if (C[1] < 340) s += P(wy(340, 0, 460, 0, 216), "#999"); s += P(wy(0, 0, 460, 0, 216), "#bdbdbd");
  s += P(wy(0, D.x0, D.x1, 0, D.h), "#6a5030") + P(wy(0, W.x0, W.x1, W.h0, W.h1), "#33508a") + box(K.x0, K.x1, 0, K.y, 0, 196, "#d0a060") + box(S.x0, S.x1, 0, S.d, S.h - 3, S.h, "#8f7a6c") + box(V.x0, V.x1, V.y0, V.y1, 12, V.h, "#445") + P(wy(V.y1, V.gap[0], V.gap[1], V.gap[2], V.gap[3]), "#f42") + box(318, 342, 34, 58, 88, 110, "#223");
  if (view !== "DOOR") s += box(B.x0, B.x1, B.y0, B.y1, 0, B.h, "#75628a");
  const bms = WP.BEAMS.filter((b) => C[1] > b.y1 + 8 || C[1] < b.y0 - 8).sort((a, b) => Math.abs(b.y0 - C[1]) - Math.abs(a.y0 - C[1])); for (const b of bms) s += box(0, 460, b.y0, b.y1, 196, 216, "#7a5545");
  const tb = view === "THRESH" || view === "POTTOP" ? "" : box(T.x0, T.x1, T.y0, T.y1, T.h - 6, T.h, "#9a8474"), cd = WP.CANDLES.map((p) => { if (cam.depth(p) < 20) return ""; const a = cam.project(p), b = cam.project([p[0], p[1], p[2] + 20]); return `<path d="M${f(a.x)},${f(a.y)}L${f(b.x)},${f(b.y)}" stroke="#ffe9a0" stroke-width="${f(3.4 * a.s)}"/>`; });
  const near = ["TABLE", "TABLE2"].includes(view); s += cd[3] + cd[4]; s += near ? stand(view) + tb + cd.slice(0, 3).join("") : tb + cd.slice(0, 3).join("") + stand(view);
  for (let i = 1; i < 6; i++) s += `<path d="M${i * 180},0V1920M0,${i * 320}H1080" stroke="#fff" stroke-width="1" opacity=".35" fill="none"/>`;
  return root(s);
}
export function frame(view, mood = "candle", o = {}, t = 0.4) {
  WL.resetIds(); WL.mood(...(Array.isArray(mood) ? mood : [mood])); const R = WR.room(view, t, o), P = o.ovals === false ? "" : stand(view, { over: R.cam.v });
  return root(WL.defs() + R.back + R.mid + P + R.front + R.light + WL.grade() + WL.vignette() + WL.grain(7));
}
const N0 = { candles: { n: 0 } }, ST = (l) => ({ candles: { len: "stump", lit: l } });
export const SHOT = { TABLE: ["candle", { farLights: 2 }], TABLE2: ["candle", { farLights: 1, door: 0.8, candles: { len: "short" } }], FACE: ["candle", {}], FRAME: ["candle", { marks: { josieToday: 1 }, farLights: 2 }], RING: ["candle", {}], WINDOW: ["candle", { farLights: 2 }], WINWIDE: ["candle", {}], WINOUT: [["moon", "candle", 0.15], { farLights: 2 }], DOOR: ["candle", { door: 1, blown: 0.5, candles: { duck: 0.7, wind: 0.6 } }], THRESH: ["dying", { pot: "out", blown: 0.3 }], BED: [["candle", "moon", 0.45], { candles: { len: "stump", lit: [0.6, 0, 0, 0, 0] } }], STOVE: ["dying", { pot: "stove", steam: 0.6, stove: 0.7, tin: "down", ...ST([1, 1, 1, 1, 1]) }], POTTOP: ["dying", { stove: 0.7, ...ST([1, 1, 0, 0, 0]) }] };
export const tile = (v, m, o, label) => ({ label: label ?? v, svg: frame(v, m ?? SHOT[v][0], { ...SHOT[v][1], ...o }) });
const uri = (p) => `data:image/jpeg;base64,${readFileSync(p).toString("base64")}`;
export async function sheet(tiles, file, { cols = 4, tw = 290, lab = 20 } = {}) {
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), H = Math.round(tw * 1920 / 1080), shots = [];
  for (const t of tiles) { if (t.img) { shots.push(uri(t.img)); continue; } const pg = await br.newPage({ viewport: { width: tw, height: H } });
    await pg.setContent(`<body style="margin:0;background:#222">${t.svg.replace(/width="\d+" height="\d+">/, `width="${tw}" height="${H}">`)}</body>`); shots.push("data:image/png;base64," + (await pg.screenshot()).toString("base64")); await pg.close(); t.kb = Math.round(t.svg.length / 1024); }
  const rows = Math.ceil(tiles.length / cols), pg = await br.newPage({ viewport: { width: cols * (tw + 6) + 6, height: rows * (H + lab + 6) + 6 } });
  await pg.setContent(`<body style="margin:0;background:#222">` + tiles.map((t, i) => { const l = 6 + (i % cols) * (tw + 6), y = 6 + Math.floor(i / cols) * (H + lab + 6); return `<img src="${shots[i]}" style="position:absolute;left:${l}px;top:${y}px;width:${tw}px;height:${H}px;object-fit:cover"><div style="position:absolute;left:${l}px;top:${y + H}px;font:13px sans-serif;color:#ddd">${t.label}${t.kb ? ` ${t.kb} KB` : ""}</div>`; }).join("") + `</body>`);
  await pg.waitForLoadState("load");
  const lum = await pg.evaluate(async () => Promise.all([...document.images].map(async (im) => { await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let s = 0, k = 0; for (let i = 0; i < d.length; i += 4) { const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; s += l; if (l < 41) k++; } return [s / d.length * 4 / 2.55, k / d.length * 400]; })));
  tiles.forEach((t, i) => console.log(`${t.label.padEnd(30)} mean ${lum[i][0].toFixed(0)} %  near-black ${lum[i][1].toFixed(0)} %  ${t.kb ? t.kb + " KB" : ""}`));
  mkdirSync(file.replace(/\/[^/]*$/, ""), { recursive: true }); await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await br.close(); console.log(file);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), cmd = a[0], opt = (k, d) => { const i = a.indexOf(k); if (i < 0) return d; const v = a[i + 1]; a.splice(i, 2); return v; }, OUT = opt("--out", "/mnt/project-files/videos/folklore-legend/wendigo/sheets"), NAME = opt("--name", "some");
  if (cmd === "grey") {
    for (const v of Object.keys(WP.VIEWS)) console.log(v, Object.keys(WP.VIEWS[v].people).map((w) => { const q = WP.headAt(v, w); return `${w} (${q.x.toFixed(0)}, ${q.y.toFixed(0)}) k ${q.k.toFixed(0)}`; }).join("  "));
    await sheet([{ svg: grey("TABLE"), label: "TABLE" }, { img: REF + "key-I1.jpg", label: "key I1" }, { svg: grey("TABLE2"), label: "TABLE2" }, { img: REF + "key-I3.jpg", label: "key I3" }, { svg: grey("FRAME"), label: "FRAME" }, { img: REF + "key-I7.jpg", label: "key I7" }, ...Object.keys(WP.VIEWS).filter((v) => !["TABLE", "TABLE2", "FRAME"].includes(v)).map((v) => ({ svg: grey(v), label: v }))], OUT + "/room-grey.jpg", { cols: 6, tw: 190 });
  }
  if (cmd === "views") await sheet([...WR.VIEW_NAMES.map((v) => tile(v)), tile("FRAME", "candle", { up: 1, marks: { josieToday: 1 } }, "FRAME up 1"), tile("DOOR", "stove", { ...N0, broken: 0.45, door: 0, stove: 1, blown: 0.2 }, "DOOR broken .45"), tile("STOVE", "stove", { ...N0, stove: 1, pot: "stove", tin: "down" }, "STOVE red")], OUT + "/room-views.jpg", { cols: 6, tw: 190 });
  if (cmd === "key") await sheet([tile("TABLE"), { img: REF + "key-I1.jpg", label: "key I1" }, tile("FRAME", "morning", { ...N0, door: 0.9, marks: { josieToday: 1, old: true } }, "FRAME morning"), { img: REF + "key-I7.jpg", label: "key I7" }, tile("TABLE2"), { img: REF + "key-I3.jpg", label: "key I3" }], OUT + "/room-key.jpg", { cols: 6, tw: 192 });
  if (cmd === "some") { const L = a.slice(1).map((q) => { const m = q.match(/^([A-Z0-9]+)(?::([a-z]+))?(?::(.*))?$/s); return tile(m[1], m[2] || undefined, m[3] ? JSON.parse(m[3]) : {}, q.slice(0, 40)); }); await sheet(L, `${OUT}/${NAME}.jpg`, { cols: L.length, tw: Math.min(560, Math.floor(1180 / L.length)) }); }
}
