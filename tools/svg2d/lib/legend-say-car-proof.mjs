// La Sayona: A4's PROOF of the car, the road, the props. No people: plain ovals at SP's numbers.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-say-car-proof.mjs grey|views|I1|road|props|dial|move|some <VIEW:mood:{json}> ... [--out dir]     default out: the sayona sheets folder (re-read ~10 s after writing)
//   PF.stand(view) -> { back, front } ovals (girl behind the front people); PF.frame(view, mood, o, t) -> { svg, R } a whole 1080 x 1920 <svg>. Prints size (KB) and mean luminance of every tile.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
import * as SY from "./legend-say-look.mjs";
import * as SP from "./legend-say-plan.mjs";
import * as SX from "./legend-say-props.mjs";
import * as SR from "./legend-say-road.mjs";
import * as SC from "./legend-say-car.mjs";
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
// ---------------------------------------------------------------- the props at hero size (squares 1080)
const sq = (label, mood, fn, bg) => { SY.resetIds(); SY.mood(mood); return { label, svg: root(SY.defs() + `<rect width="1080" height="1080" fill="${bg ?? SY.M.vinylD}"/>` + fn(), 1080, 1080) }; };
export function propTiles() {
  const T = (r) => r.svg + (r.light ?? "");
  return [
    sq("ring 620, 150, edge, facing", "amber", () => T(SX.ring({ x: 470, y: 380, w: 620, ang: -8, glint: 1 })) + T(SX.ring({ x: 200, y: 860, w: 150 })) + T(SX.ring({ x: 520, y: 860, w: 200, tilt: 0.15 })) + T(SX.ring({ x: 850, y: 830, w: 230, tilt: 0.95, glint: 0.5 }))),
    sq("phone off / lit / call", "amber", () => T(SX.phone({ x: 200, y: 540, w: 270, lit: 0, ang: -6 })) + T(SX.phone({ x: 540, y: 540, w: 300, lit: 1, call: 1 })) + T(SX.phone({ x: 880, y: 540, w: 270, lit: 1, ang: 8, photo: `<rect x="-200" y="-400" width="400" height="800" fill="${SY.M.card}"/><circle cx="0" cy="0" r="90" fill="${SY.M.skin}"/>` })), SY.M.dash),
    sq("maracas 0, swing", "amber", () => T(SX.maracas({ x: 300, y: 120, len: 260, s: 3.6 })) + T(SX.maracas({ x: 820, y: 120, len: 90, swing: 0 })) + T(SX.maracas({ x: 820, y: 560, len: 130, s: 1.3, swing: 38, swing2: 20 })), SY.M.night),
    sq("moths u .5, moth", "dawn", () => T(SX.moths({ x: 540, y: 1100, w: 900, h: 1000, u: 0.62, t: 0.3, k: 130 })) + T(SX.moth({ x: 540, y: 300, k: 360, flap: 0.1 })), SY.M.night),
    sq("steam", "relief", () => T(SX.steam({ x: 540, y: 1050, w: 700, h: 950, t: 2.2 })), SY.M.night),
    sq("cushion, drawing", "amber", () => T(SX.cushion({ x: 330, y: 350, w: 500, ang: -8 })) + T(SX.drawing({ x: 740, y: 560, w: 520, ang: 5 }))),
    sq("horse, tie, flower", "amber", () => T(SX.horse({ x: 380, y: 760, w: 560 })) + T(SX.hairTie({ x: 860, y: 300, w: 220 })) + T(SX.flower({ x: 850, y: 780, w: 280 })), SY.M.dash),
    sq("mothSpots + dawnWash", "black", () => `<rect y="200" width="1080" height="400" fill="${SY.M.skin}"/>` + SX.mothSpots(0.5) + SX.dawnWash(1), SY.M.vinyl),
  ];
}
export const dialTiles = () => [5, 4, 3.4, 3, 2, 1, 0.5, 0].map((b) => sq(`bars ${b}`, b > 2 ? "amber" : b > 0 ? "threat" : "black", () => { const d = SX.dial({ x: 540, y: 500, w: 440, h: 112, bars: b, t: 0.31 }), e = SX.dial({ x: 540, y: 950, w: 120, h: 30, bars: b, t: 0.31 }); return d.glow + e.glow + d.svg + e.svg + d.light + e.light; }, SY.M.dash));
const END = () => SY.grade() + SY.vignette() + SY.grain(7);
export function roadTile(view, mood, o = {}, t = 0.8, label) { SY.resetIds(); SY.mood(mood); const R = SR.road(view, t, { shake: SP.shake(t), ...o }); return { label: label ?? `${view} ${mood} ${JSON.stringify(o)}`, svg: root(SY.defs() + R.back + R.glassTop + R.front + R.light + END()) }; }
// a skull stand-in in a glass outline (R.glass.<name>)
const refl = (R, name, q) => { const p = R.glass[name]; if (!p || !q) return ""; const id = SY.uid("q"), sl = name === "mirror" ? R.at("mirror").slide : 0; return `<clipPath id="${id}"><path d="${SX.sp(p, true)}"/></clipPath><g clip-path="url(#${id})"><ellipse cx="${q.x}" cy="${q.y + sl}" rx="${f(0.62 * q.k)}" ry="${f(0.72 * q.k)}" fill="${SY.M.veil}"/><ellipse cx="${q.x}" cy="${q.y + sl}" rx="${f(0.36 * q.k)}" ry="${f(0.48 * q.k)}" fill="${SY.M.bone}"/></g>`; };
export function frame(view, mood = "amber", o = {}, t = 0.8) {
  SY.resetIds(); SY.mood(...(Array.isArray(mood) ? mood : [mood])); const R = SC.car(view, t, { shake: SP.shake(t), ...o }), V = SP.VIEWS[view], S = o.ovals === false ? { back: "", front: "" } : stand(view, o), q = o.ovals === false ? "" : refl(R, "mirror", V.skull) + refl(R, "side", V.side?.skull ?? (view === "SIDE" ? V.skull : null));
  if (o.size) console.log(view, ["out", "back", "glassTop", "mid", "front", "light"].map((k) => `${k} ${Math.round(R[k].length / 1024)}`).join("  "), "KB, sum", Math.round((R.out + R.back + R.glassTop + R.mid + R.front + R.light).length / 1024));
  return { R, svg: root(SY.defs() + R.out + R.back + q + R.glassTop + R.wrap(S.back) + R.mid + (view === "JAW" ? R.wrap(S.front) + R.front : R.wrap(S.front) + R.front) + (o.extra ? o.extra(R) : "") + R.light + (o.over ? o.over() : "") + END()) };
}
const tile = (view, mood, o = {}, t = 0.8, label) => ({ label: label ?? `${view} ${mood}`, svg: frame(view, mood, o, t).svg });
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
  if (cmd === "views") await sheet([tile("BACK", "amber"), tile("FRONT", "threat", { bars: 1 }), tile("REAR", "amber", { bars: 3 }), tile("ASH", "amber", { lid: 1, ringIn: 1, bars: 4 }), tile("SIDE", "amber", { bars: 3 }), tile("FOG", "amber", { bars: 2, wipe: 0.7 }), tile("OVER", "threat", { bars: 1 }), tile("JAW", "black", { bars: 0, over: () => SX.mothSpots(0.8) })], OUT + "/car-views.jpg", { cols: 4, tw: 292 });
  if (cmd === "I1") await sheet([tile("BACK", "amber"), { img: REF + "key-I1.jpg", label: "key I1" }, tile("BACK", "amber", { ovals: false }, 0.8, "BACK amber, car only")], OUT + "/car-I1.jpg", { cols: 3, tw: 392 });
  if (cmd === "some") { const L = a.slice(1, oi > 0 ? oi : 99); await sheet(L.map((q) => { const [v, m = "amber", ...x] = q.split(":"), o = x.length ? JSON.parse(x.join(":")) : {}; return ["ROAD", "ABOVE", "PEDAL"].includes(v) ? roadTile(v, m, o, o.t ?? 0.8) : tile(v, m, o, o.t ?? 0.8, q); }), OUT + "/some.jpg", { cols: Math.min(4, L.length), tw: Math.min(560, Math.floor(1180 / Math.min(4, L.length))) }); }
  if (cmd === "move") {   // no pops: 45 frames in a row per set, 108 x 192; a frame that changes far more than its neighbours is named
    const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 216, height: 384 } });
    const RUN = { BACK: (u, t) => frame("BACK", "amber", { ovals: false, mirrorTilt: u }, t), FRONT: (u, t) => frame("FRONT", "amber", { ovals: false, drive: [[0, 1], [1, 0]] }, t), REAR: (u, t) => frame("REAR", "amber", { ovals: false }, t), SIDE: (u, t) => frame("SIDE", "amber", { ovals: false }, t), FOG: (u, t) => frame("FOG", "amber", { ovals: false, bars: 2, wipe: u }, t), ASHlid: (u, t) => frame("ASH", "amber", { lid: u }, t), ASHring: (u, t) => frame("ASH", "amber", { lid: 1, ringIn: u }, t), JAW: (u, t) => frame("JAW", "black", { ovals: false, bars: 0 }, t), ROAD: (u, t) => roadTile("ROAD", "amber", { push: u }, t), ABOVE: (u, t) => roadTile("ABOVE", "black", { u, headlights: 1 - 3 * u }, t), PEDAL: (u, t) => roadTile("PEDAL", "threat", { u }, t) };
    for (const [nm, fn] of Object.entries(RUN)) { if (a[1] && a[1][0] !== "-" && a[1] !== nm) continue; const N = 45, df = []; let prev = null, bad = "";
      for (let i = 0; i < N; i++) { const { svg } = fn(i / (N - 1), 0.4 + i / 30); if (/NaN|undefined|Infinity/.test(svg)) bad += ` ${i}`; await pg.setContent(`<body style="margin:0">${svg.replace(/width="1080" height="1920">/, `width="216" height="384">`)}</body>`); const b64 = (await pg.screenshot()).toString("base64");
        const px = await pg.evaluate(async (d) => { const im = new Image(); im.src = "data:image/png;base64," + d; await im.decode(); const c = document.createElement("canvas"); c.width = 54; c.height = 96; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 54, 96); return [...x.getImageData(0, 0, 54, 96).data]; }, b64); if (prev) df.push(px.reduce((s, v, q) => s + Math.abs(v - prev[q]), 0) / px.length); prev = px; }
      const so = [...df].sort((p, q) => p - q), md = so[so.length >> 1], pk = df.map((v, i) => [v, i + 1]).filter(([v, i]) => { const nb = Math.max(df[i - 2] ?? 0, df[i] ?? 0); return v > 2.2 * Math.max(nb, 0.25); }); console.log(nm.padEnd(8), `median ${md.toFixed(2)} max ${so.at(-1).toFixed(2)}`, pk.length ? "POP at " + pk.map(([v, i]) => `${i} (${v.toFixed(2)})`).join(", ") : "no pop", bad ? "BAD NUMBERS at" + bad : ""); }
    await br.close(); }
  if (cmd === "road") await sheet([roadTile("ROAD", "amber"), roadTile("ROAD", "amber", { push: 1 }, 2.6), roadTile("ABOVE", "black", { u: 0.12, headlights: 1 }), roadTile("ABOVE", "black", { u: 0.55 }, 1.6), roadTile("ABOVE", "black", { u: 1 }, 2.6), roadTile("PEDAL", "threat", { u: 0 }), roadTile("PEDAL", "threat", { u: 0.5 }, 1.2), roadTile("PEDAL", "threat", { u: 1 }, 1.8)], OUT + "/road-views.jpg", { cols: 4, tw: 292 });
  if (cmd === "props") await sheet(propTiles(), OUT + "/say-props.jpg", { cols: 4, tw: 292, th: 292 });
  if (cmd === "dial") await sheet(dialTiles(), OUT + "/dial.jpg", { cols: 4, tw: 292, th: 292 });
}
