// One drop, one coin: C's PROOF of the house and its light. No people: plain ovals at TP's numbers.
//   node tools/svg2d/lib/legend-toy-house-proof.mjs grey | BED | views | light | some VIEW:mood:{o} ... [--out dir]     prints size (KB), mean luminance and near-black of every tile
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
import * as TY from "./legend-toy-look.mjs";
import * as TP from "./legend-toy-plan.mjs";
const f = (v) => Math.round(v * 10) / 10, REF = fileURLToPath(new URL("../../../storyboards/series/legend/toyol/design/ref/", import.meta.url));
export const svgRoot = (body, w = 1080, h = 1920) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const VS = Object.keys(TP.CAMS);
// ovals: heads at TP's numbers, IT with its knees and hump in BED
export function stand(view, o = {}) {
  const V = TP.VIEWS[view], C = { toy: "#5c5042", mom: "#c65a68", adi: "#3f6a48" }; let s = "";
  const hs = { ...V.heads, ...(view === "SIDE" ? { toy: V.toyBent } : {}) };
  for (const who of ["toy", "mom", "adi"]) { const q = hs[who]; if (!q) continue;
    if (who === "toy" && view === "BED") s += `<path d="M${q.x - 60},700L${V.kneeL[0]},${V.kneeL[1]}L150,1040M${q.x + 60},700L${V.kneeR[0]},${V.kneeR[1]}L930,1040" fill="none" stroke="#3a322c" stroke-width="70" stroke-linejoin="round"/><ellipse cx="${q.x}" cy="${V.humpTop + 260}" rx="270" ry="260" fill="#3a322c"/>`;
    s += `<ellipse cx="${q.x}" cy="${q.y}" rx="${f(q.k * (who === "toy" ? 0.5 : 0.39))}" ry="${f(q.k * (who === "toy" ? 0.36 : 0.5))}" fill="${C[who]}" stroke="#0f0e14" stroke-width="6" opacity="${o.a ?? 0.92}"/>`; }
  for (const k of ["jar", "bowl", "bowlMom", "bowlAdi", "lamp", "foot", "footMom0"]) { const b = V[k]; if (!b) continue; const w = b.w ?? (k === "lamp" ? b.h * 0.45 : b.len ?? 200), h = b.h ?? w * 0.45, cy = k === "lamp" ? b.y - h / 2 : k[0] === "b" ? b.y : b.y; s += `<rect x="${f(b.x - w / 2)}" y="${f(cy - h / 2)}" width="${f(w)}" height="${f(h)}" rx="${f(h * 0.4)}" fill="#8a7a62" stroke="#0f0e14" stroke-width="5" opacity=".8"/>`; }
  return s;
}
export function grey(view) {
  const v = TP.CAMS[view], cam = TP.camera(view), R = { ...TP.ROOM, eave: v.eave ?? TP.ROOM.eave, ridge: v.ridge ?? TP.ROOM.ridge }, X = R.x[1], Y = R.y[1], xm = X / 2;
  const P = (pts, c, st = "#222", w = 3) => { const q = cam.poly(pts); return q.length > 2 ? `<path d="M${q.map((p) => `${f(p[0])},${f(p[1])}`).join("L")}Z" fill="${c}" stroke="${st}" stroke-width="${w}"/>` : ""; };
  const box = (x0, x1, y0, y1, h0, h1, c) => { const T = P([[x0, y0, h1], [x1, y0, h1], [x1, y1, h1], [x0, y1, h1]], "#e8e4da"), S = P([[x0, y1, h0], [x1, y1, h0], [x1, y1, h1], [x0, y1, h1]], c), N = P([[x0, y0, h0], [x1, y0, h0], [x1, y0, h1], [x0, y0, h1]], c), W = P([[x0, y0, h0], [x0, y1, h0], [x0, y1, h1], [x0, y0, h1]], c), E = P([[x1, y0, h0], [x1, y1, h0], [x1, y1, h1], [x1, y0, h1]], c), K = cam.C; return (K[1] > y1 ? S : "") + (K[1] < y0 ? N : "") + (K[0] < x0 ? W : "") + (K[0] > x1 ? E : "") + (K[2] > h1 ? T : ""); };
  let s = `<rect width="1080" height="1920" fill="#444"/>`;
  for (let k = 0; k < 16; k++) s += P([[k * 15.6 + 1.2, 0, 0], [k * 15.6 + 14.4, 0, 0], [k * 15.6 + 14.4, Y, 0], [k * 15.6 + 1.2, Y, 0]], "#999", "#1c1424", 1);
  const look = (n) => (v.yaw === n ? 1 : 0);
  s += P([[0, 0, R.eave], [0, Y, R.eave], [xm, Y, R.ridge], [xm, 0, R.ridge]], "#777") + P([[X, 0, R.eave], [X, Y, R.eave], [xm, Y, R.ridge], [xm, 0, R.ridge]], "#707070");
  if (!look(0)) s += P([[0, 0, 0], [0, Y, 0], [0, Y, R.eave], [0, 0, R.eave]], "#a5a5a5");
  if (!look(180)) s += P([[X, 0, 0], [X, Y, 0], [X, Y, R.eave], [X, 0, R.eave]], "#a0a0a0");
  s += P([[0, 0, 0], [X, 0, 0], [X, 0, R.eave], [xm, 0, R.ridge], [0, 0, R.eave]], "#bdbdbd");
  if (!look(0)) for (const w of [R.window, R.shutter]) s += P([[0, w.y[0], w.h[0]], [0, w.y[1], w.h[0]], [0, w.y[1], w.h[1]], [0, w.y[0], w.h[1]]], "#33508a");
  for (const y of [50, 200, 350]) if (cam.depth([xm, y, 215]) > 60) s += box(0, X, y - 6, y + 6, R.eave, R.eave + 13, "#6a5a55");
  s += box(R.jar[0] - 14, R.jar[0] + 14, R.jar[1] - 14, R.jar[1] + 14, 0, 33, "#96543a");
  for (const b of view === "SIDE" || view === "HANDS" ? [R.bedMom] : view === "WALL" ? [R.bedAdi] : [R.bedAdi, R.bedMom]) if (view !== "JARW" || 1) s += box(b.x[0], b.x[1], b.y[0], b.y[1], b.h - 24, b.h, "#8a6a5a");
  if (["TABLE", "CLOTH", "BOWLS"].includes(view)) s += box(...R.table.x, ...R.table.y, R.table.h - 4, R.table.h, "#7a4c30");
  s += stand(view, { a: 0.75 });
  for (let i = 1; i < 6; i++) s += `<path d="M${i * 180},0V1920M0,${i * 320}H1080" stroke="#fff" stroke-width="1" opacity=".3" fill="none"/>`;
  return svgRoot(s);
}
// ---------------------------------------------------------------- sheets
const uri = (p) => `data:image/jpeg;base64,${readFileSync(p).toString("base64")}`;
export async function sheet(tiles, file, { cols = 4, tw = 290, lab = 20 } = {}) {
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), H = Math.round(tw * 1920 / 1080), shots = [];
  for (const t of tiles) {
    if (t.img) { shots.push(uri(t.img)); continue; }
    const pg = await br.newPage({ viewport: { width: tw, height: H } });
    await pg.setContent(`<body style="margin:0;background:#222">${t.svg.replace(/width="\d+" height="\d+">/, `width="${tw}" height="${H}">`)}</body>`);
    const png = await pg.screenshot(); await pg.close(); shots.push("data:image/png;base64," + png.toString("base64")); t.kb = Math.round(t.svg.length / 1024);
  }
  const rows = Math.ceil(tiles.length / cols), pg = await br.newPage({ viewport: { width: cols * (tw + 6) + 6, height: rows * (H + lab + 6) + 6 } });
  await pg.setContent(`<body style="margin:0;background:#222">` + tiles.map((t, i) => { const L = 6 + (i % cols) * (tw + 6), T = 6 + Math.floor(i / cols) * (H + lab + 6); return `<img src="${shots[i]}" style="position:absolute;left:${L}px;top:${T}px;width:${tw}px;height:${H}px;object-fit:cover"><div style="position:absolute;left:${L}px;top:${T + H}px;font:13px sans-serif;color:#ddd">${t.label}${t.kb ? ` ${t.kb} KB` : ""}</div>`; }).join("") + `</body>`);
  await pg.waitForLoadState("load");
  const lum = await pg.evaluate(async () => Promise.all([...document.images].map(async (im) => { await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let s = 0, k = 0; for (let i = 0; i < d.length; i += 4) { const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; s += l; if (l < 25) k++; } return [s / d.length * 4 / 2.55, k / d.length * 400]; })));
  tiles.forEach((t, i) => console.log(`${t.label.padEnd(26)} mean ${lum[i][0].toFixed(0)} %  near-black ${lum[i][1].toFixed(0)} %  ${t.kb ? t.kb + " KB" : ""}`));
  mkdirSync(file.replace(/\/[^/]*$/, ""), { recursive: true });
  await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await br.close(); console.log(file);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), cmd = a[0], oi = a.indexOf("--out"), OUT = oi > 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/toyol/sheets";
  if (cmd === "grey") await sheet([{ svg: grey("BED"), label: "BED" }, { img: REF + "key-i7-mirrored.jpg", label: "key i7" }, ...VS.slice(1).map((v) => ({ svg: grey(v), label: v }))], OUT + "/house-grey.jpg", { cols: 7, tw: 164 });
}
