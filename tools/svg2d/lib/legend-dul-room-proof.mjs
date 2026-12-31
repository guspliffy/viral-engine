// The Dullahan: R1's PROOF of the cottage, the yard and the three frozen sounds. No people: plain ovals at the people's true size.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-dul-room-proof.mjs grey|views|I1|still|yard|one <VIEW> [mood] ['{json o}'] [t] [--out dir]     default out /mnt/project-files/videos/folklore-legend/dullahan/sheets (re-read ~10 s after writing)
//   ... some VIEW:mood:{json o} [VIEW ...]  = bare rooms side by side (ov 1 = with ovals), "at" = t
//   stand(view) -> ovals; grey(view) -> the plan as boxes; frame(view, mood, t, o) -> a whole 1080 x 1920 <svg>. Prints size (KB) and mean luminance of every tile.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
import * as DP from "./legend-dul-plan.mjs";
const f = (v) => Math.round(v * 10) / 10, REF = "/home/user/viral-engine/storyboards/series/legend/dullahan/design/ref/";
export const svgRoot = (body, w = 1080, h = 1920) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const COL = { kate: ["#46689e", "#c8643a"], tom: ["#e6d4b4", "#d29a48"], gran: ["#8f3246", "#efe6d8"], head: [null, "#b4c698"], collar: ["#1f3a3a", "#07070f"] };
export function stand(view, o = {}) {
  let s = ""; const ppl = DP.VIEWS[view].people, c = DP.camera(view), order = Object.keys(ppl).filter((w) => !o.only || o.only.includes(w)).sort((a, b) => c.depth(ppl[b]) - c.depth(ppl[a]));
  for (const who of order) { const q = DP.headAt(view, who), [body, hd] = COL[who], w = who === "collar" ? 1.05 : who === "gran" ? 0.95 : 0.82, a = `stroke="#1c1424" stroke-width="6"`, k = q.k, yF = q.floor.y;
    if (body) s += `<path d="M${f(q.x - w * k)},${f(yF)}Q${f(q.x - w * k)},${f(q.y + 0.75 * k)} ${f(q.x)},${f(q.y + (who === "collar" ? 0.05 : 0.6) * k)}Q${f(q.x + w * k)},${f(q.y + 0.75 * k)} ${f(q.x + w * k)},${f(yF)}Z" fill="${body}" ${a}/>`;
    s += who === "collar" ? `<ellipse cx="${f(q.x)}" cy="${f(q.y)}" rx="${f(0.36 * k)}" ry="${f(0.14 * k)}" fill="${hd}" stroke="#a89cac" stroke-width="${f(0.08 * k)}"/>` : `<ellipse cx="${f(q.x)}" cy="${f(q.y)}" rx="${f(0.39 * k)}" ry="${f(0.5 * k)}" fill="${hd}" ${a}/>`; }
  return s;
}
export function grey(view) {
  const cam = DP.camera(view), R = DP.ROOM, D = DP.DOOR, V = DP.VIEWS[view], south = V.yaw === 90, inside = view !== "YARD";
  const P = (pts, fill, st = "#222", w = 3) => { const q = cam.poly(pts); return q.length > 2 ? `<path d="M${q.map((p) => `${f(p[0])},${f(p[1])}`).join("L")}Z" fill="${fill}" stroke="${st}" stroke-width="${w}"/>` : ""; };
  const wx = (x, a, b, h0, h1) => [[x, a, h0], [x, b, h0], [x, b, h1], [x, a, h1]], wy = (y, a, b, h0, h1) => [[a, y, h0], [b, y, h0], [b, y, h1], [a, y, h1]], fl = (x0, x1, y0, y1, h) => [[x0, y0, h], [x1, y0, h], [x1, y1, h], [x0, y1, h]];
  const box = (x0, x1, y0, y1, h0, h1, c) => { const F = [[wy(y0, x0, x1, h0, h1), cam.C[1] < y0], [wy(y1, x0, x1, h0, h1), cam.C[1] > y1], [wx(x0, y0, y1, h0, h1), cam.C[0] < x0], [wx(x1, y0, y1, h0, h1), cam.C[0] > x1], [fl(x0, x1, y0, y1, h1), cam.C[2] > h1], [fl(x0, x1, y0, y1, h0), cam.C[2] < h0]]; return F.filter((q) => q[1]).map((q) => P(q[0], c)).join(""); };
  let s = `<rect width="1080" height="1920" fill="#555"/>`;
  if (inside) {
    s += P(fl(R.x0, R.x1, R.y0, R.y1, 0), "#887d8c") + P(wx(R.x0, 0, R.y1, 0, 330), "#a9a9a9") + P(wx(R.x1, 0, R.y1, 0, R.eave), "#a0a0a0") + (south ? P(wy(R.y1, R.x0, R.x1, 0, R.eave), "#bdbdbd") + P(wy(R.y1, DP.BED.x0, DP.BED.x1, DP.BED.h0, DP.BED.h1), "#6d5a66") + P(wy(R.y1, DP.MARKS.x - 5, DP.MARKS.x + 5, 100, 126), "#e8d8a0") : P(wy(0, R.x0, R.x1, 0, R.eave), "#bdbdbd"));
    if (!south) { s += P(wy(0, D.x0, D.x1, 0, D.h), "#33408a") + (view === "SILL" ? "" : P(wy(0, D.x0, D.x1, 0, D.split), "#2b7c86")) + P(wy(0, DP.WINDOW.x0, DP.WINDOW.x1, DP.WINDOW.h0, DP.WINDOW.h1), "#33508a") + box(DP.CLOCK.x0, DP.CLOCK.x1, 0, DP.CLOCK.d, DP.CLOCK.h0, DP.CLOCK.h1, "#7a4a44") + box(DP.SHELF.x0, DP.SHELF.x1, 0, DP.SHELF.d, DP.SHELF.h - 3, DP.SHELF.h, "#8f7a6c") + box(DP.RACK.x0, DP.RACK.x1, 0, DP.RACK.d, DP.RACK.h0, DP.RACK.h1, "#4f8f8c") + box(D.x0 - 8, D.x1 + 8, 0, 4, D.h, D.h + 10, "#5c3242") + P(wy(1, 262, 276, 202.5, 216.5), "#d08e3a");
      const a = D.max * Math.PI / 180, L = D.x1 - D.x0; for (const [h0, h1, on] of [[D.split, D.h, view !== "UNDER"], [0, D.split, view === "SILL"]]) if (on) s += P([[D.x0, 0, h0], [D.x0 + L * Math.cos(a), L * Math.sin(a), h0], [D.x0 + L * Math.cos(a), L * Math.sin(a), h1], [D.x0, 0, h1]], "#3b98a0"); }
    const H = DP.HEARTH; s += box(R.x0, R.x0 + DP.DRESSER.d, DP.DRESSER.y0, DP.DRESSER.y1, 0, DP.DRESSER.h, "#4f8f8c") + box(R.x0, H.face, H.b0, H.b1, 0, 330, "#8a7a80") + (cam.C[0] > H.face ? P(wx(H.face, H.y0, H.y1, H.h0, H.h), "#ff9a2c") : "");
    if (view === "HEARTH" || view === "OVER") s += box(150, 196, 128, 172, 0, 44, "#9a6a4a") + box(150, 154, 128, 172, 44, 116, "#9a6a4a");
    if (view === "DOOR" || view === "OVER") s += box(DP.TABLE.x0, DP.TABLE.x1, DP.TABLE.y0, DP.TABLE.y1, DP.TABLE.h - DP.TABLE.drop, DP.TABLE.h, "#c06a72");
    if (view === "UNDER") for (const [y, w] of [[112, 5], [164, 5]]) for (const x of [250.5, 320.5]) s += box(x - w / 2, x + w / 2, y - 2, y + 2, 0, 70, "#7e4f48");
    if (view === "UNDER") s += box(248, 323, 99, 100, 59, 76, "#c06a72") + box(248, 323, 224.6, 225, 56, 76, "#c06a72");
  } else s += P(fl(-900, 900, -860, 900, R.yard), "#4a4f7a") + box(40, 440, 0, 250, R.yard, R.eave, "#a49aa0") + P([[40, 0, R.eave], [440, 0, R.eave], [440, 125, R.ridge], [40, 125, R.ridge]], "#8a6c50") + P(wy(0, 152, 181, 155, 197), "#ffcf6a");
  s += stand(view); for (let i = 1; i < 6; i++) s += `<path d="M${i * 180},0V1920M0,${i * 320}H1080" stroke="#fff" stroke-width="1" opacity=".35" fill="none"/>`;
  return svgRoot(s);
}
// ---------------------------------------------------------------- sheets
const uri = (p) => `data:image/jpeg;base64,${readFileSync(p).toString("base64")}`;
export async function sheet(tiles, file, { cols = 4, tw = 290, th = null, lab = 20 } = {}) {   // tiles [{ svg | img, label }]: each svg in its own page (ids never mix)
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), H = th ?? Math.round(tw * 1920 / 1080), shots = [];
  for (const t of tiles) { if (t.img) { shots.push(uri(t.img)); continue; }
    const pg = await br.newPage({ viewport: { width: tw, height: H } }); await pg.setContent(`<body style="margin:0;background:#222">${t.svg.replace(/width="\d+" height="\d+">/, `width="${tw}" height="${H}">`)}</body>`);
    const png = await pg.screenshot(); await pg.close(); shots.push("data:image/png;base64," + png.toString("base64")); t.kb = Math.round(t.svg.length / 1024); }
  const rows = Math.ceil(tiles.length / cols), pg = await br.newPage({ viewport: { width: cols * (tw + 6) + 6, height: rows * (H + lab + 6) + 6 } });
  await pg.setContent(`<body style="margin:0;background:#222">` + tiles.map((t, i) => { const x = 6 + (i % cols) * (tw + 6), y = 6 + Math.floor(i / cols) * (H + lab + 6); return `<img src="${shots[i]}" style="position:absolute;left:${x}px;top:${y}px;width:${tw}px;height:${H}px;object-fit:cover"><div style="position:absolute;left:${x}px;top:${y + H}px;font:13px sans-serif;color:#ddd">${t.label}${t.kb ? ` ${t.kb} KB` : ""}</div>`; }).join("") + `</body>`);
  const lum = await pg.evaluate(async () => Promise.all([...document.images].map(async (im) => { await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; return s / d.length * 4 / 2.55; })));
  tiles.forEach((t, i) => console.log(`${t.label.padEnd(26)} mean ${lum[i].toFixed(0)} %  ${t.kb ? t.kb + " KB" : ""}`));
  mkdirSync(file.replace(/\/[^/]*$/, ""), { recursive: true }); await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await br.close(); console.log(file);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), cmd = a[0], oi = a.indexOf("--out"), OUT = oi > 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/dullahan/sheets", key = (k) => ({ img: `${REF}key-${k}.jpg`, label: `key ${k}` });
  if (cmd === "grey") {
    for (const v of Object.keys(DP.VIEWS)) console.log(v, Object.keys(DP.VIEWS[v].people).map((w) => { const q = DP.headAt(v, w); return `${w} (${q.x.toFixed(0)}, ${q.y.toFixed(0)}) k ${q.k.toFixed(0)} floor ${q.floor.y.toFixed(0)}`; }).join("  "));
    await sheet([...Object.keys(DP.VIEWS).map((v) => ({ svg: grey(v), label: v })), key("I1"), key("I4"), key("I7"), key("I8")], OUT + "/room-grey.jpg", { cols: 7, tw: 164 });
  }
}
// ---------------------------------------------------------------- the three frozen things, big (row: runs / 4 frames of the change / stands)
if (process.argv[2] === "still") {
  const ST = await import("./folklore/stillness.mjs"), DU = await import("./legend-dul-look.mjs"), a = process.argv, oi = a.indexOf("--out"), OUT = oi > 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/dullahan/sheets", T = [], fr = 1 / 30;
  const row = (nm, stop, fn) => [-0.1, 0, fr, 2 * fr, 3 * fr, 4 * fr, 1].forEach((d, i) => { const S = ST.stillState(stop + d, [[stop, 1e9]]); DU.resetIds(); DU.mood("cold"); T.push({ label: `${nm} ${i === 0 ? "runs" : i === 6 ? "stands" : "change " + (i - 1)}`, svg: svgRoot(fn(S), 560, 800) }); });
  row("rain", 0.95, (S) => `<rect width="560" height="800" fill="${DU.M.night}"/>` + ST.rain({ ...S, box: [0, 0, 560, 800], n: 46, near: 26, seed: 3, tA: ST.still(5, [[0.95, 99]]), lamps: [{ x: 420, y: 560, r: 170, col: DU.E.glow }] }));
  row("fire", 45.85, (S) => `<rect width="560" height="800" fill="#2a1a2c"/>` + ST.flames({ ...S, x: 280, y: 760, w: 430, h: 620, seed: 4 }));
  row("clock", 55.15, (S) => `<rect width="560" height="800" fill="#3a2034"/>` + ST.pendulum({ ...S, x: 280, y: 60, len: 560, r: 100, tA: ST.still(60, [[55.15, 99]]) }).svg);
  await sheet(T, OUT + "/room-still.jpg", { cols: 7, tw: 164, th: 234 });
}
// ---------------------------------------------------------------- the ride away beside key-I8
if (process.argv[2] === "yard") {
  const ST = await import("./folklore/stillness.mjs"), DU = await import("./legend-dul-look.mjs"), DY = await import("./legend-dul-yard.mjs"), a = process.argv, oi = a.indexOf("--out"), OUT = oi > 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/dullahan/sheets";
  const horse = (x, y) => `<path d="M${x - 230},${y}l30,-250q-40,-120 60,-140h240q60,-120 130,-110l60,60l-20,40l-70,0q-30,60 -40,120l30,280h-40l-50,-230h-200l-60,230Z" fill="#171a2c" stroke="#4a64a8" stroke-width="6"/><ellipse cx="${x + 60}" cy="${y - 500}" rx="80" ry="170" fill="#a42c42" stroke="#1a1226" stroke-width="7"/><ellipse cx="${x + 70}" cy="${y - 640}" rx="44" ry="54" fill="#efe6d8" stroke="#1a1226" stroke-width="7"/><path d="M${x - 130},${y - 240}q-10,-330 60,-420q90,60 80,420Z" fill="#1f3a3a" stroke="#1a1226" stroke-width="7"/><ellipse cx="${x - 60}" cy="${y - 300}" rx="50" ry="66" fill="#b4c698" stroke="#1a1226" stroke-width="7"/>`;
  const one = (label, t, o, hx = 560) => { DU.resetIds(); DU.mood("yard"); const Y = DY.yard("YARD", t, o), R = Y.mirror(horse(hx, Y.at("ground").y)); return { label, svg: svgRoot(DU.defs() + Y.back + Y.reflect(R) + R.svg + Y.front + Y.light + DU.grade() + DU.vignette() + DU.grain(7)) }; };
  const S = { t: 1, frozen: 1, tBoard: 76 }, tr = (hx, t1) => Array.from({ length: 12 }, (_, i) => ({ x: hx - i * 60 + 100, y: 960, r: 330, t0: t1 - i * 0.05 }));
  const L = (x) => [{ x: x - 60, y: 990, r: 260, col: DU.E.glow }];
  await sheet([one("YARD beads stand", 76, { rainT: S, lamps: L(560) }), { img: REF + "key-I8.jpg", label: "key I8" }, one("they burst, tunnel", 76.2, { rainT: { ...S, tBoard: 76.2 }, lamps: L(700), burst: tr(700, 76.15) }, 700), one("rain comes back", 77.2, { rainT: { ...S, tBoard: 77.2 }, tunnelAt: { x: 1000, y: 960, r: 330 }, release: { x: 800, y: 960, t0: 76.9 } }, 1200)], OUT + "/yard.jpg", { cols: 4, tw: 292 });
}
// ---------------------------------------------------------------- the painted room, with ovals in the order the scenes use
const SHOT = { DOOR: ["cold", { candleGlow: 1 }], OVER: ["cold", {}], CLOCKW: ["room", { passing: { u: 0.45, a: 1 } }], HEARTH: ["room", { cup: true }], UNDER: ["cold", {}], ROOM: ["cold", { clock: { min: 2 } }], KWALL: ["cold", { coatOnPeg: false }], SILL: ["yard", { fire: 0.7 }], YARD: ["yard", {}] };
const BEADS = { t: 1.0167, frozen: 1, tBoard: 3 };
export async function frame(view, mood, t = 0.6, o = {}, ov = true) {
  const DU = await import("./legend-dul-look.mjs"), DC = await import("./legend-dul-cottage.mjs"), DY = await import("./legend-dul-yard.mjs"); DU.resetIds(); DU.mood(...(Array.isArray(mood) ? mood : [mood])); const has = (w) => ov && DP.VIEWS[view].people[w], S = (only) => (ov ? stand(view, { only }) : ""), end = DU.grade() + DU.vignette() + DU.grain(7);
  if (view === "YARD") { const Y = DY.yard("YARD", t, { rainT: BEADS, ...o }), R = Y.mirror(S()); return svgRoot(DU.defs() + Y.back + Y.reflect(R) + R.svg + Y.front + Y.light + end); }
  const h = has("head") ? DP.headAt(view, "head") : null, C = DC.cottage(view, t, { rainT: BEADS, headLight: h ? [{ x: h.x, y: h.y, r: h.k * 0.95 }] : [], ...o });
  const outP = view === "SILL" ? S(["collar", "gran"]) : view === "DOOR" ? S(["collar"]) : "", inn = view === "SILL" ? "" : view === "OVER" ? S(["kate", "gran", "head", "collar"]) : S(["kate", "tom", "gran", "head"]);
  return svgRoot(DU.defs() + C.out + outP + C.outFront + C.back + (view === "OVER" ? S(["tom"]) : "") + C.mid + inn + C.front + C.light + end);
}
if (["views", "I1", "one"].includes(process.argv[2])) {
  const a = process.argv.slice(2), cmd = a[0], oi = a.indexOf("--out"), OUT = oi > 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/dullahan/sheets", key = (k) => ({ img: `${REF}key-${k}.jpg`, label: `key ${k}` });
  if (cmd === "views") { const T = []; for (const [v, [m, o]] of Object.entries(SHOT)) T.push({ label: `${v} ${m}`, svg: await frame(v, m, 0.6, o) }); await sheet(T, OUT + "/room-views.jpg", { cols: 5, tw: 234 }); }
  if (cmd === "I1") await sheet([{ label: "DOOR cold", svg: await frame("DOOR", "cold", 0.6, SHOT.DOOR[1]) }, key("I1"), { label: "DOOR room, shut + bolted", svg: await frame("DOOR", "room", 0.6, { upper: 0, bolt: 1 }, false) }], OUT + "/room-I1.jpg", { cols: 3, tw: 392 });
  if (cmd === "one") { const v = a[1], m = a[2] && !a[2].startsWith("-") ? a[2] : SHOT[v][0], js = a.find((q) => q[0] === "{"), ov = !a.includes("bare"); await sheet([{ label: `${v} ${m}`, svg: await frame(v, m, 0.6, js ? JSON.parse(js) : SHOT[v][1], ov) }], `${OUT}/one-${v}.jpg`, { cols: 1, tw: 640 }); }
}
if (process.argv[2] === "some") {      // some VIEW:mood:{json} ...   (bare rooms side by side)
  const a = process.argv.slice(3), oi = a.indexOf("--out"), OUT = oi >= 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/dullahan/sheets", L = a.slice(0, oi >= 0 ? oi : 99), T = [];
  for (const q of L) { const [, v, m, x] = q.match(/^(\w+)(?::(\w*))?(?::(.*))?$/), { ov, ...o } = { ...SHOT[v][1], ...(x ? JSON.parse(x) : {}) }; T.push({ label: q.slice(0, 60), svg: await frame(v, m || SHOT[v][0], o.at ?? 0.6, o, !!ov) }); } await sheet(T, OUT + "/some.jpg", { cols: L.length, tw: Math.min(600, Math.floor(1180 / L.length)) });
}
