// Teke Teke: A3's PROOF of the platform, the train and the school. No people: ovals and coat blobs at TP's true size.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-tt-out-proof.mjs grey | station | train | school | cut | one <VIEW> [t]  [--out dir] [--tag v1]
//   default out /mnt/project-files/videos/folklore-legend/teke-teke/sheets (re-read ~10 s after writing). Prints KB and mean luminance per tile.
//   stand(view, o) -> the ovals; frame(view, t, o) -> a whole 1080 x 1920 <svg>.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import * as TT from "./legend-tt-look.mjs";
import * as TP from "./legend-tt-plan.mjs";
import * as OUT from "./legend-tt-out.mjs";
const f = (v) => Math.round(v * 10) / 10;
const REF = fileURLToPath(new URL("../../../storyboards/series/legend/teke-teke/design/ref/", import.meta.url));
export const root = (body, w = 1080, h = 1920) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const COL = { mika: "#26345c", hana: "#324674", gran: "#5f3f5c", teke: "#4a2146" }, SKIN = { mika: "#eebd92", hana: "#e6c3a4", gran: "#dda984", teke: "#8297ae" };
const oval = (h, who) => `<g transform="rotate(${h.roll ?? 0} ${h.x} ${h.y})"><ellipse cx="${h.x}" cy="${h.y}" rx="${f(0.4 * h.k)}" ry="${f(0.5 * h.k)}" fill="${SKIN[who]}" stroke="#140d20" stroke-width="6"/><path d="M${f(h.x - 0.42 * h.k)},${f(h.y - 0.05 * h.k)}Q${f(h.x - 0.4 * h.k)},${f(h.y - 0.56 * h.k)} ${h.x},${f(h.y - 0.54 * h.k)}Q${f(h.x + 0.4 * h.k)},${f(h.y - 0.56 * h.k)} ${f(h.x + 0.42 * h.k)},${f(h.y - 0.05 * h.k)}Q${h.x},${f(h.y - 0.3 * h.k)} ${f(h.x - 0.42 * h.k)},${f(h.y - 0.05 * h.k)}Z" fill="#1d1426"/></g>`;
const blob = (d, c, w = 6) => `<path d="${d}" fill="${c}" stroke="#140d20" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const limb = (p, w, c) => `<path d="M${p.map((q) => q.join(",")).join("L")}" fill="none" stroke="#140d20" stroke-width="${w + 10}" stroke-linejoin="round" stroke-linecap="round"/><path d="M${p.map((q) => q.join(",")).join("L")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
function girl(h, who, sole = 4.3, half = false) {      // coat to the knee, two legs, two boots: the true height (4.8 hh)
  const { x, y, k } = h, Y = (v) => f(y + v * k), X = (v) => f(x + v * k); let s = "";
  if (!half) for (const sx of [-0.22, 0.22]) s += limb([[X(sx), Y(2.7)], [X(sx), Y(sole - 0.25)]], 0.2 * k, "#2c2850") + blob(`M${X(sx - 0.17)},${Y(sole - 0.6)}H${X(sx + 0.17)}V${Y(sole)}H${X(sx - 0.2)}Z`, "#7d4a2e");
  s += blob(half ? `M${X(-0.55)},${Y(1.3)}Q${X(-0.6)},${Y(0.7)} ${X(0)},${Y(0.55)}Q${X(0.6)},${Y(0.7)} ${X(0.5)},${Y(1.35)}Z` : `M${X(-0.72)},${Y(2.9)}Q${X(-0.62)},${Y(0.75)} ${X(0)},${Y(0.55)}Q${X(0.62)},${Y(0.75)} ${X(0.72)},${Y(2.9)}Z`, COL[who]);
  return s + limb([[X(-0.36), Y(0.66)], [X(0.36), Y(0.66)]], 0.24 * k, "#c8323a") + oval(h, who);
}
export function stand(view, only) {
  const V = TP.VIEWS[view], h = V.heads ?? {}; let s = "";
  if (view === "LOW") {
    s += girl(h.hana, "hana") + girl(h.mika, "mika"); const [a, b] = V.shoulders, e = V.elbowNear, e2 = V.elbowFar, k = V.ankle;
    s += blob(`M${V.sheetTo.x},${V.sheetTo.y - 60}L${V.belt.x - 60},${V.belt.y - 40}L${V.belt.x - 40},${V.belt.y + 130}L${V.sheetTo.x},${V.sheetTo.y + 120}Z`, "#2a66b4") + blob(`M${a.x},${a.y}Q${(a.x + b.x) / 2},${a.y - 170} ${b.x},${b.y}L${V.belt.x + 70},${V.belt.y}L${V.belt.x - 80},${V.belt.y + 60}Q${a.x + 60},${a.y + 330} ${a.x},${a.y}Z`, COL.teke)
      + limb([[b.x, b.y], [e2.x, e2.y], [V.openHand.x, V.openHand.y]], 60, "#8297ae") + oval(h.teke, "teke") + limb([[a.x, a.y], [e.x, e.y], [k.x, k.y]], 66, "#8297ae");
  } else if (view === "OUT") { if (only !== "mika") s += girl(h.hana, "hana", 4.3, true); if (only !== "hana") for (const e of V.elbows) s += limb([[h.hana.x + (e.x > h.hana.x ? 130 : -130), 1010], [e.x, e.y], [h.hana.x, 1090]], 70, COL.hana); }
  else if (view === "CUT") {
    const b = V.belt, e = V.sheetEnd; if (only !== "mika") s += blob(`M${b.x - 62},${b.y}L${b.x + 66},${b.y}L${e.x + 92},${e.y - 104}L${e.x - 12},${e.y - 40}L${e.x - 60},${e.y - 6}Z`, "#2f73b8") + blob(`M${b.x - 85},${b.y + 10}L${b.x + 85},${b.y + 10}L${b.x + 70},740Q640,650 600,720Z`, COL.hana) + oval(h.hana, "hana");
    if (only !== "hana") s += girl({ ...h.mika, x: h.mika.x - 70 }, "mika", 4.27).replace(/<g transform.*$/, "") + limb([[400, 760], [690, 790]], 74, COL.mika) + limb([[700, 760], [620, 872], [520, 800]], 66, COL.hana) + oval(h.mika, "mika");
  } else if (view === "TRAIN" || view === "EMPTY" || view === "ANKLE") {
    if (view === "ANKLE") { const a = V.ankle, b = V.boot2, bt = (x, y, k) => limb([[x, -40], [x, y + 60]], 0.24 * k, "#2c2850") + blob(`M${x - 0.17 * k},${y + 0.08 * k}H${x + 0.17 * k}L${x + 0.18 * k},${y + 0.5 * k}H${x - 0.3 * k}Q${x - 0.3 * k},${y + 0.33 * k} ${x - 0.17 * k},${y + 0.3 * k}Z`, "#6c4240"); s += bt(b.x, b.y - 60, a.k * 0.94) + bt(a.x, a.y, a.k); }
    if (view === "EMPTY") { const b = V.boot; s += blob(`M${b.x - b.w / 2},${b.y - 70}H${b.x + b.w * 0.2}Q${b.x + b.w * 0.5},${b.y - 200} ${b.x + b.w / 2},${b.y + 30}L${b.x + b.w * 0.2},${b.y + 80}H${b.x - b.w / 2}Z`, "#6c4240"); }
  } else for (const who of Object.keys(h).sort((a, b) => h[a].k - h[b].k)) s += girl(h[who], who, view === "RUN" ? 4.3 : 4.3);
  if (view === "OUT" && only !== "hana") s += girl(h.mika, "mika");
  return s;
}
// ---------------------------------------------------------------- grey boxes: the plan as flat shapes
const P = (pts, c, w = 3) => `<path d="M${pts.map((p) => p.join(",")).join("L")}Z" fill="${c}" stroke="#222" stroke-width="${w}"/>`, R = (x0, y0, x1, y1, c) => P([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], c);
export function grey(view) {
  const V = TP.VIEWS[view]; let s = "", fr = "";
  if (view === "LOW") { s = R(0, 0, 1080, 1920, "#33343c") + P([[0, 1390], [1080, 1390], [1080, 1920], [0, 1920]], "#a5a7b0") + R(300, 250, 1080, 1470, "#55565e") + R(560, 1180, 1080, 1215, "#77787f") + P([[190, 0], [1080, 0], [1080, 240], [130, 330]], "#44454c") + R(236, 290, 300, 1530, "#6a6b72") + P([[V.lamp.x - 95, V.lamp.y], [V.lamp.x + 95, V.lamp.y], [V.lamp.x + 30, V.lamp.y - 70], [V.lamp.x - 30, V.lamp.y - 70]], "#e8d9a0"); }
  if (view === "OUT") { const w = V.window; s = R(0, 0, 1080, 1920, "#8d8f98") + R(0, 0, 120, 1920, "#dfe4ea") + R(w.x0, w.y0, w.x1, w.sill, "#4c4f58") + R(w.x0 - 40, w.sill, w.x1 + 40, w.sill + 50, "#b9bcc4") + R(0, 0, 1080, 210, "#6a6c74"); }
  if (view === "CUT") { const w = V.wall; s = R(0, 0, 508, 1920, "#dfe4ea") + R(0, V.snowY - 330, 508, 1920, "#f0f2f5") + R(592, 0, 1080, V.floorY, "#7c7f88") + P([[592, 1330], [1080, 1330], [1080, V.floorY], [592, V.floorY]], "#a5a7ad") + R(592, V.floorY, 1080, V.floorY + 70, "#5c5e66") + R(592, V.floorY + 70, 1080, 1920, "#33343c") + R(850, 1050, 1080, 1080, "#606068") + R(w.x0, 0, w.x1, 330, "#6b625c") + R(w.x0, w.sill, w.x1, 1920, "#6b625c") + R(w.x0 - 30, w.sill - 12, w.x1 + 30, w.sill + 22, "#948a80"); }
  if (view === "RUN") { s = R(0, 0, 1080, 1920, "#8d8f98") + R(0, 0, 1080, 220, "#6a6c74") + R(0, 1560, 1080, 1920, "#eef0f4"); for (const x of [-180, 440, 1060]) s += R(x, V.windows.y0, x + 430, V.windows.y1, "#4c4f58") + R(x + 30, V.windows.y1 - 130, x + 400, V.windows.y1 - 70, "#c8323a"); }
  let g = ""; for (let i = 1; i < 6; i++) g += `<path d="M${i * 180},0V1920M0,${i * 320}H1080" stroke="#fff" stroke-width="1" opacity=".35" fill="none"/>`;
  return root(s + stand(view) + fr + `<rect x="90" y="${V.capY - 100}" width="900" height="200" fill="none" stroke="#ffe04a" stroke-width="5" stroke-dasharray="18 12"/>` + g);
}
const MOOD = (v) => (["OUT", "CUT", "HUG", "RUN"].includes(v) ? "morning" : "night");
export function frame(view, t = 0.6, o = {}) {
  TT.resetIds(); TT.mood(MOOD(view));
  const S = view === "TRAIN" ? OUT.train(t, o) : MOOD(view) === "night" ? OUT.station(view, t, o) : OUT.school(view, t, o), ppl = o.ovals === false ? "" : stand(view), inn = o.ovals === false ? "" : view === "CUT" ? stand("CUT", "hana") : view === "OUT" ? stand("OUT", "hana") : "";
  if (inn) return root(TT.defs() + S.back + inn + S.mid + stand(view, "mika") + S.front + S.light + TT.grade() + TT.vignette() + TT.grain(7));
  return root(TT.defs() + S.back + (S.mid ?? "") + ppl + (S.front ?? "") + (S.light ?? "") + TT.grade() + TT.vignette() + TT.grain(7));
}
const RUNO = (v) => (v === "RUN" ? { pan: 330, inside: (w) => { const y = w.floorY - 34, x = 700; return `<path d="M${x - 260},${y + 14}Q${x - 180},${y - 30} ${x - 90},${y + 4}T${x + 90},${y - 8}L${x + 90},${y + 34}Q${x},${y + 52} ${x - 90},${y + 40}T${x - 250},${y + 50}Z" fill="#c8323a" stroke="#140d20" stroke-width="5"/>`; } } : {});
// ---------------------------------------------------------------- sheets
const uri = (p) => `data:image/jpeg;base64,${readFileSync(p).toString("base64")}`;
export async function sheet(tiles, file, { cols = 4, tw = 290, crop = null } = {}) {
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), th = Math.round(tw * 16 / 9), shots = [];
  try {
    for (const t of tiles) {
      if (t.img) { shots.push(uri(t.img)); continue; }
      const pg = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: tw / 1080 });
      await pg.setContent(`<body style="margin:0">${t.svg}</body>`); const b = await pg.screenshot({ type: "png" }); shots.push(`data:image/png;base64,${b.toString("base64")}`);
      const lum = await pg.evaluate(async (u) => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement("canvas"); c.width = im.width; c.height = im.height; const x = c.getContext("2d"); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, c.width, c.height).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; return s / (d.length / 4) / 255; }, shots.at(-1));
      console.log(`${t.label.padEnd(26)} ${String(Math.round(Buffer.byteLength(t.svg) / 1024)).padStart(4)} KB   lum ${(lum * 100).toFixed(1)} %`); await pg.close();
    }
    const rows = Math.ceil(tiles.length / cols), w = cols * (tw + 6) + 6, h = rows * (th + 28) + 6, pg = await br.newPage({ viewport: { width: w, height: h } });
    await pg.setContent(`<body style="margin:0;background:#15131d;font:600 15px sans-serif;color:#ddd">${tiles.map((t, i) => `<div style="position:absolute;left:${6 + (i % cols) * (tw + 6)}px;top:${6 + Math.floor(i / cols) * (th + 28)}px;width:${tw}px;height:${th + 22}px;overflow:hidden"><img src="${shots[i]}" style="width:${tw}px;height:${th}px;object-fit:cover;display:block">${t.label}</div>`).join("")}</body>`);
    await pg.waitForTimeout(150); const buf = await pg.screenshot({ type: "jpeg", quality: 86 }); writeFileSync(file, buf); console.log(file, w, h, Math.round(buf.length / 1024) + " KB");
  } finally { await br.close(); }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const a = process.argv.slice(2), opt = (k, d) => { const i = a.indexOf("--" + k); return i < 0 ? d : a.splice(i, 2)[1]; };
  const out = opt("out", "/mnt/project-files/videos/folklore-legend/teke-teke/sheets"), tag = opt("tag", ""); mkdirSync(out, { recursive: true });
  const [cmd, v, t] = a, file = (n) => `${out}/${n}${tag ? "-" + tag : ""}.jpg`;
  if (cmd === "grey") await sheet(["LOW", "OUT", "CUT", "RUN"].map((x) => ({ label: x, svg: grey(x) })), file("tt-out-grey"));
  if (cmd === "station") await sheet(OUT.STATION_VIEWS.map((x) => ({ label: x, svg: frame(x) })).concat([{ label: "LOW, set alone, gust", svg: frame("LOW", 2.4, { ovals: false, wind: (q) => (q > 1.5 ? 0.8 : 0) }) }]), file("tt-station"));
  if (cmd === "school" || cmd === "cut") await sheet((cmd === "cut" ? ["CUT"] : OUT.SCHOOL_VIEWS).map((x) => ({ label: x, svg: frame(x, 0.6, RUNO(x)) })).concat(cmd === "cut" ? [{ label: "CUT, set alone", svg: frame("CUT", 0.6, { ovals: false }) }] : [], [{ label: "key-I3-google (place only)", img: REF + "key-I3-google.jpg" }], cmd === "cut" ? [] : [{ label: "CUT, set alone", svg: frame("CUT", 1.4, { ovals: false }) }, { label: "OUT, set alone", svg: frame("OUT", 1.4, { ovals: false }) }, { label: "RUN, 0.6 s later", svg: frame("RUN", 1.2, { ...RUNO("RUN"), pan: 980 }) }]), file(cmd === "cut" ? "tt-cut" : "tt-school"), { cols: cmd === "cut" ? 3 : 4, tw: cmd === "cut" ? 390 : 290 });
  if (cmd === "train") { const hana = (slot) => { const q = { x: 560, y: 1184, k: 118 }, y = q.y - 4.3 * q.k + [0, 60, 210][slot]; return girl({ x: q.x, y, k: q.k }, "hana", 4.3, slot === 2); }; const N = +opt("n", 36), t0 = +opt("t0", 0); await sheet(Array.from({ length: N }, (_, i) => ({ label: (t0 + i / 12).toFixed(2) + " s", svg: frame("TRAIN", t0 + i / 12 + 0.001, { behind: hana, ovals: false }) })), file("tt-train"), { cols: +opt("cols", 12), tw: +opt("tw", 94) }); }
  if (cmd === "one") await sheet(v.split(",").map((x) => ({ label: x, svg: frame(x, +(t ?? 0.6), { ovals: !a.includes("bare") }) })), file("one-" + v.replace(/,/g, "-")), { cols: v.split(",").length, tw: +opt("tw", 560) });
}
