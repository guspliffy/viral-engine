// La Sayona: A4's PROOF of the car, the road, the props. No people: plain ovals at SP's numbers.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-say-car-proof.mjs grey|views|I1|road|props|dial|move|some <VIEW:mood:{json}> ... [--out dir]     default out: the sayona sheets folder (re-read ~10 s after writing)
//   PF.stand(view) -> { back, front } ovals (girl behind the front people); PF.frame(view, mood, o, t) -> { svg, R } a whole 1080 x 1920 <svg>. Prints size (KB) and mean luminance of every tile.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
import * as SY from "./legend-say-look.mjs";
import * as SP from "./legend-say-plan.mjs";
const f = (v) => Math.round(v * 10) / 10;
const REF = "/home/user/viral-engine/storyboards/series/legend/sayona/design/ref/";
export const root = (body, w = 1080, h = 1920) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const COL = { him: ["#cf8854", "#2c7683"], her: ["#cd8a5a", "#211632"], girl: ["#cf8854", "#e6a838"], wife: ["#cf8854", "#dc6f58"] };
// ---------------------------------------------------------------- stand-ins: head 0.78 x 1 hh + hair + a body blob
export function stand(view, o = {}) {
  const out = { back: "", front: "" }, H = SP.VIEWS[view].heads ?? {}, skip = o.skip ?? [];
  for (const who of Object.keys(H).sort((a) => (a === "girl" ? -1 : 1))) {
    if (skip.includes(who)) continue;
    const { x, y, k, yaw } = H[who], [sk, cl] = COL[who], w = who === "girl" ? 0.72 : 0.98, st = `stroke="#150d1c" stroke-width="${f(k * 0.02)}"`, by = y + (view === "JAW" && who === "girl" ? 1.1 : 2.6) * k, sx = Math.sin((yaw * Math.PI) / 180) * 0.1 * k;
    out[who === "girl" && view !== "JAW" && view !== "OVER" ? "back" : "front"] += `<path d="M${f(x - w * k)},${f(by)}Q${f(x - w * k)},${f(y + 0.8 * k)} ${f(x)},${f(y + 0.62 * k)}Q${f(x + w * k)},${f(y + 0.8 * k)} ${f(x + w * k)},${f(by)}Z" fill="${cl}" ${st}/>`
      + `<ellipse cx="${f(x - sx)}" cy="${f(y - 0.05 * k)}" rx="${f(0.47 * k)}" ry="${f(0.55 * k)}" fill="#1b1222" ${st}/><ellipse cx="${f(x + sx)}" cy="${f(y + 0.03 * k)}" rx="${f(0.36 * k)}" ry="${f(0.47 * k)}" fill="${sk}"/>`;
  }
  return out;
}
// ---------------------------------------------------------------- grey boxes of the plan
export function grey(view) {
  const V = SP.VIEWS[view], R = (x, y, w, h, c, r = 0) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${c}" stroke="#222" stroke-width="5"/>`, S = stand(view);
  const mid = (m, c, r = 40) => (m ? R(m.x - m.w / 2, m.y - m.h / 2, m.w, m.h, c, r) : ""), ov = (q, c) => `<ellipse cx="${q.x}" cy="${q.y}" rx="${f(0.39 * q.k)}" ry="${f(0.5 * q.k)}" fill="${c}" stroke="#222" stroke-width="5" opacity=".85"/>`;
  let s = R(-9, -9, 1100, 1940, "#33508a") + R(-9, V.horizon, 1100, 1300, "#3d6a6a") + `<path d="M540,${V.horizon}L240,1920H840Z" fill="#667"/><circle cx="${V.moon.x}" cy="${V.moon.y}" r="${V.moon.r}" fill="#eee"/>`;
  const wheel = `<circle cx="${V.wheel.x}" cy="${V.wheel.y}" r="${V.wheel.r}" fill="none" stroke="#222" stroke-width="34"/><circle cx="${V.wheel.x}" cy="${V.wheel.y}" r="${V.wheel.r}" fill="none" stroke="#ddd" stroke-width="22"/>`;
  const dash = R(-9, V.dash.y0, 1100, V.dash.y1 - V.dash.y0, "#999") + mid(V.dial, "#ffb43c", 6);
  if (V.rear) { s += R(-9, -9, 1100, V.rear.y0, "#777") + R(-9, V.rear.y1, 1100, 1300, "#777") + R(V.rear.x1, 0, 200, 1300, "#777") + R(-9, 0, V.rear.x0, 1300, "#777"); const q = V.side; s += R(q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0, "#223") + ov(q.skull, "#ded5c3") + R(300, V.bench.y, 600, 700, "#8a5a62") + S.back + R(200, V.frontBench.y, 700, 700, "#8a5a62", 30) + S.front + dash + wheel + mid(V.mirror, "#bbb"); }
  else { s += R(-9, -9, 1100, (V.roofY ?? 100) + 9, "#777") + dash + R(-9, V.dash.y1, 1100, 900, "#444") + wheel + mid(V.mirror, "#bbb") + (V.skull ? ov(V.skull, "#ded5c3") : "") + (V.midBench ? R(-9, V.midBench.y, 640, 700, "#8a5a62", 30) : "") + (V.seats ? R(330, V.seats.mid, 400, 400, "#8a5a62", 20) : "") + S.back + S.front
    + (V.seats ? R(-60, V.seats.top, V.seats.left[1] + 60, 700, "#a5636e", 90) + R(V.seats.right[0], V.seats.top, 500, 700, "#a5636e", 90) : "") + (V.bench ? R(-9, V.bench.y, 1100, 500, "#a5636e", 20) : "") + (V.benchTop ? R(400, V.benchTop, 800, 700, "#a5636e", 40) : ""); }
  for (let i = 1; i < 6; i++) s += `<path d="M${i * 180},0V1920M0,${i * 320}H1080" stroke="#fff" stroke-width="1" opacity=".3" fill="none"/>`;
  return root(s);
}
// ---------------------------------------------------------------- sheets
const uri = (p) => `data:image/jpeg;base64,${readFileSync(p).toString("base64")}`;
async function sheet(tiles, file, { cols = 4, tw = 290, th = null, lab = 20 } = {}) {   // tiles [{ svg | img, label }]: each svg in its own page (ids never mix)
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), H = th ?? Math.round(tw * 1920 / 1080), shots = [];
  for (const t of tiles) {
    if (t.img) { shots.push(uri(t.img)); continue; }
    const pg = await br.newPage({ viewport: { width: tw, height: H } });
    await pg.setContent(`<body style="margin:0;background:#222">${t.svg.replace(/width="\d+" height="\d+">/, `width="${tw}" height="${H}">`)}</body>`);
    const png = await pg.screenshot(); await pg.close(); shots.push("data:image/png;base64," + png.toString("base64")); t.kb = Math.round(t.svg.length / 1024);
  }
  const rows = Math.ceil(tiles.length / cols), pg = await br.newPage({ viewport: { width: cols * (tw + 6) + 6, height: rows * (H + lab + 6) + 6 } });
  await pg.setContent(`<body style="margin:0;background:#222">` + tiles.map((t, i) => { const x = 6 + (i % cols) * (tw + 6), y = 6 + Math.floor(i / cols) * (H + lab + 6); return `<img src="${shots[i]}" style="position:absolute;left:${x}px;top:${y}px;width:${tw}px;height:${H}px;object-fit:cover"><div style="position:absolute;left:${x}px;top:${y + H}px;font:13px sans-serif;color:#ddd">${t.label}${t.kb ? ` ${t.kb} KB` : ""}</div>`; }).join("") + `</body>`);
  await pg.waitForLoadState("load");
  const lum = await pg.evaluate(async () => Promise.all([...document.images].map(async (im) => { await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; return s / d.length * 4 / 2.55; })));
  tiles.forEach((t, i) => console.log(`${t.label.padEnd(26)} mean ${lum[i].toFixed(0)} %  ${t.kb ? t.kb + " KB" : ""}`));
  mkdirSync(file.replace(/\/[^/]*$/, ""), { recursive: true });
  await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await br.close(); console.log(file);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), cmd = a[0], oi = a.indexOf("--out"), OUT = oi > 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/sayona/sheets";
  if (cmd === "grey") await sheet(["BACK:I1", "FRONT:I4", "OVER:I5", "JAW:I7"].flatMap((q) => { const [v, k] = q.split(":"); return [{ svg: grey(v), label: v }, { img: `${REF}key-${k}.jpg`, label: `key ${k}` }]; }), OUT + "/car-grey.jpg", { cols: 4, tw: 292 });
}
