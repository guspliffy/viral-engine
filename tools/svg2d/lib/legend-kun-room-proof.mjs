// The Kuntilanak: R1's PROOF of the room, its light and the props. No people: plain ovals at the people's true size.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-kun-room-proof.mjs grey|views|I1|moon|props|one <VIEW> <mood> [--out dir]     default out /mnt/project-files/videos/folklore-legend/kuntilanak/sheets (re-read ~10 s after writing)
//   P.stand(view) -> ovals; P.frame(view, mood, o) -> a whole 1080 x 1920 <svg>. Prints size (KB) and mean luminance of every tile.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
import * as KU from "./legend-kun-look.mjs";
import * as KP from "./legend-kun-plan.mjs";
import * as KR from "./legend-kun-room.mjs";
import * as KX from "./legend-kun-props.mjs";
const f = (v) => Math.round(v * 10) / 10;
const REF = "/home/user/viral-engine/storyboards/series/legend/kuntilanak/design/ref/";
export const svgRoot = (body, w = 1080, h = 1920) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
// ---------------------------------------------------------------- stand-ins: head oval (0.78 x 1 hh) + a body blob
export function stand(view, o = {}) {
  let s = "";
  const ppl = KP.VIEWS[view].people, order = Object.keys(ppl).sort((a, b) => KP.camera(view).depth(ppl[b]) - KP.camera(view).depth(ppl[a]));
  for (const who of order) {
    const q = KP.headAt(view, who), c = who === "mama" ? "#4e8f7c" : "#c98f3c", w = who === "mama" ? 0.95 : 0.85, yF = q.floor.y;
    s += `<path d="M${f(q.x - w * q.k)},${f(yF)}Q${f(q.x - w * q.k)},${f(q.y + 0.7 * q.k)} ${f(q.x)},${f(q.y + 0.62 * q.k)}Q${f(q.x + w * q.k)},${f(q.y + 0.7 * q.k)} ${f(q.x + w * q.k)},${f(yF)}Z" fill="${c}" stroke="#1c1424" stroke-width="6" opacity="${o.a ?? 0.9}"/>`
      + `<ellipse cx="${f(q.x)}" cy="${f(q.y)}" rx="${f(0.39 * q.k)}" ry="${f(0.5 * q.k)}" fill="#d9a27a" stroke="#1c1424" stroke-width="6" opacity="${o.a ?? 0.9}"/>`;
  }
  return s;
}
// ---------------------------------------------------------------- grey boxes: the plan as lines
export function grey(view) {
  const cam = KP.camera(view), R = KP.ROOM;
  const P = (pts, fill, st = "#222", w = 3) => { const q = cam.poly(pts); return q.length > 2 ? `<path d="M${q.map((p) => `${f(p[0])},${f(p[1])}`).join("L")}Z" fill="${fill}" stroke="${st}" stroke-width="${w}"/>` : ""; };
  const wx = (x, a, b, h0, h1) => [[x, a, h0], [x, b, h0], [x, b, h1], [x, a, h1]], wy = (y, a, b, h0, h1) => [[a, y, h0], [b, y, h0], [b, y, h1], [a, y, h1]], fl = (x0, x1, y0, y1, h) => [[x0, y0, h], [x1, y0, h], [x1, y1, h], [x0, y1, h]];
  const box = (x0, x1, y0, y1, h0, h1, c) => P(wy(y0, x0, x1, h0, h1), c) + P(fl(x0, x1, y0, y1, h1), "#ddd") + P(wx(x0, y0, y1, h0, h1), c) + P(wx(x1, y0, y1, h0, h1), c) + P(wy(y1, x0, x1, h0, h1), c);
  let s = `<rect width="1080" height="1920" fill="#555"/>` + P(fl(0, 480, 0, 400, 0), "#1c1424");
  for (const l of KP.SLATS) s += P(fl(0, 480, l.y0, l.y1, 0), "#999", "#1c1424", 1);
  s += P(wx(0, 0, 400, 0, R.eave), "#a9a9a9") + P(wy(0, 0, 480, 0, R.eave), "#bdbdbd") + P(wx(480, 0, 400, 0, R.eave), "#a0a0a0");
  s += P(wy(0, KP.WINDOW.x0, KP.WINDOW.x1, KP.WINDOW.h0, KP.WINDOW.h1), "#33508a") + P(wx(0, KP.DOOR.y0, KP.DOOR.y1, 0, KP.DOOR.h), "#1c2358");
  const a = 0.28 * KP.DOOR.max * Math.PI / 180, L = KP.DOOR.y1 - KP.DOOR.y0;
  s += P([[0, KP.DOOR.hinge, 0], [L * Math.sin(a), KP.DOOR.hinge - L * Math.cos(a), 0], [L * Math.sin(a), KP.DOOR.hinge - L * Math.cos(a), KP.DOOR.h], [0, KP.DOOR.hinge, KP.DOOR.h]], "#8a6a5a");
  s += box(KP.POSTN.x - 7.5, KP.POSTN.x + 7.5, 0, 14, 0, R.eave, "#77665c") + box(KP.SHELF.x0, KP.SHELF.x1, 0, KP.SHELF.d, KP.SHELF.h - 4, KP.SHELF.h, "#8f7a6c");
  for (const x of [80, 200, 320, 440]) s += box(x - 6, x + 6, 0, 400, R.eave, R.eave + 12, "#6a5a55");
  s += P(fl(KP.MAT.x0, KP.MAT.x1, KP.MAT.y0, KP.MAT.y1, 0.3), "#a86a6a");
  s += box(KP.TABLE.x0, KP.TABLE.x1, KP.TABLE.y0, KP.TABLE.y1, KP.TABLE.h - 6, KP.TABLE.h, "#9a8474");
  const lamp = cam.project(KP.LAMP), fl2 = cam.project(KP.FLAME), tin = cam.project([KP.TIN[0], KP.TIN[1], KP.TIN[2] + 5]);
  if (cam.depth(KP.LAMP) > 14) s += `<path d="M${f(lamp.x - 9 * lamp.s)},${f(lamp.y)}h${f(18 * lamp.s)}l${f(-4 * lamp.s)},${f(-44 * lamp.s)}h${f(-10 * lamp.s)}Z" fill="#caa14a" stroke="#222" stroke-width="3"/><circle cx="${f(fl2.x)}" cy="${f(fl2.y)}" r="16" fill="#fff3c8"/>`;
  if (cam.depth(KP.TIN) > 14) s += `<ellipse cx="${f(tin.x)}" cy="${f(tin.y)}" rx="${f(10 * tin.s)}" ry="${f((5 + 4 * Math.sin((KP.VIEWS[view].pitch) / 57.3)) * tin.s)}" fill="#b0483c" stroke="#222" stroke-width="3"/>`;
  if (view === "WALL") { const q = cam.project(KP.RIVER.lantern); s += `<circle cx="${f(q.x)}" cy="${f(q.y)}" r="13" fill="#ffc65a"/>`; }
  s += stand(view);
  for (let i = 1; i < 6; i++) s += `<path d="M${i * 180},0V1920M0,${i * 320}H1080" stroke="#fff" stroke-width="1" opacity=".35" fill="none"/>`;
  return svgRoot(s);
}
// ---------------------------------------------------------------- the room, in a mood, with or without ovals
export function frame(view, mood = "dread", t = 0.4, o = {}) {
  KU.resetIds(); const m = Array.isArray(mood) ? mood : [mood]; KU.mood(...m); const moon = m[0] === "moon";
  const R = KR.room(view, t, { lamp: moon ? 0 : 1, ...o });
  return { R, svg: svgRoot(KU.defs() + R.back + (o.shadow ?? "") + R.floor + R.mid + (o.ovals === false ? "" : stand(view, o) + (o.light ? `<clipPath id="ppl">${stand(view, o)}</clipPath><g clip-path="url(#ppl)" style="mix-blend-mode:screen">${KR.stripeMask(view, t, o.light).svg}</g>` : "")) + R.front + R.light + KU.grade() + KU.vignette() + KU.grain(7)) };
}
const tile = (view, mood, label, o = {}, t = 0.4) => ({ label: label ?? `${view} ${mood}`, svg: frame(view, mood, t, o).svg });
// ---------------------------------------------------------------- props at hero size
export function propTiles() {
  const bg = () => `<rect width="1080" height="1080" fill="${KU.M.wall}"/><path d="M0,760L1080,740V1080H0Z" fill="${KU.M.table}"/>`, T = (label, mood, fn) => { KU.resetIds(); KU.mood(mood); return { label, sq: 1, svg: svgRoot(KU.defs() + bg() + fn(), 1080, 1080) }; };
  return [
    T("comb 15.5 cm", "calm", () => KX.comb({ x: 400, y: 800, k: 48, ang: 12 }).svg + KX.comb({ x: 850, y: 800, k: 11.8, ang: 30 }).svg),
    T("tin shut", "dread", () => KX.tin({ x: 440, y: 760, k: 34, tilt: 0.35 }).svg + KX.tin({ x: 940, y: 760, k: 4.6, tilt: 0.12 }).svg),
    T("tin open .25 .75 1", "dread", () => KX.tin({ x: 280, y: 500, k: 18, tilt: 0.6, open: 0.25 }).svg + KX.tin({ x: 780, y: 500, k: 18, tilt: 0.6, open: 0.7 }).svg + KX.tin({ x: 530, y: 960, k: 21, tilt: 0.6, open: 1 }).svg),
    T("cloth 0 .3 .7", "dread", () => [0, 0.3, 0.7].map((u, i) => KX.cloth({ x: 540, y: 220 + i * 330, k: 18, unfold: u }).svg).join("")),
    T("cloth open", "dread", () => KX.cloth({ x: 540, y: 540, k: 29, unfold: 1 }).svg),
    T("lamp lit / dip", "dread", () => KX.lamp({ x: 360, y: 940, k: 19, t: 0.4 }).svg + KX.lamp({ x: 860, y: 940, k: 11, t: 0.9, dip: 1 }).svg),
    T("lamp out + smoke", "moon", () => KX.lamp({ x: 420, y: 960, k: 12, lit: 0 }).svg + KX.smoke({ x: 420, y: 432, k: 12, t: 1, u: 0.45 }).svg + KX.curl({ x: 860, y: 700, k: 26, t: 0.6, u: 0.45 }).svg),
    T("cup, frangipani", "calm", () => KX.cup({ x: 300, y: 860, k: 38 }).svg + KX.flower({ x: 780, y: 420, k: 70, wilt: 0.9 }).svg),
    T("hat, peg", "calm", () => KX.hat({ x: 440, y: 260, k: 19 }).svg + KX.peg({ x: 440, y: 260, k: 19 }).svg + KX.peg({ x: 940, y: 260, k: 19 }).svg),
    T("stove + kettle, jar", "calm", () => KX.stove({ x: 300, y: 900, k: 15 }).svg + KX.jar({ x: 790, y: 900, k: 15 }).svg),
    T("doll, batik, basket", "calm", () => KX.doll({ x: 230, y: 900, k: 34 }).svg + KX.batik({ x: 720, y: 900, k: 24 }).svg + KX.basket({ x: 720, y: 600, k: 18 }).svg),
  ];
}
// ---------------------------------------------------------------- sheets
const uri = (p) => `data:image/jpeg;base64,${readFileSync(p).toString("base64")}`;
async function sheet(tiles, file, { cols = 4, tw = 290, th = null, lab = 20 } = {}) {   // tiles [{ svg | img, label, w, h }]: each svg in its own page (ids never mix)
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), H = th ?? Math.round(tw * 1920 / 1080);
  const shots = [];
  for (const t of tiles) {
    if (t.img) { shots.push(uri(t.img)); continue; }
    const pg = await br.newPage({ viewport: { width: tw, height: H } });
    await pg.setContent(`<body style="margin:0;background:#222">${t.svg.replace(/width="\d+" height="\d+">/, `width="${tw}" height="${H}">`)}</body>`);
    const png = await pg.screenshot(); await pg.close(); shots.push("data:image/png;base64," + png.toString("base64")); t.kb = Math.round(t.svg.length / 1024);
  }
  const rows = Math.ceil(tiles.length / cols), pg = await br.newPage({ viewport: { width: cols * (tw + 6) + 6, height: rows * (H + lab + 6) + 6 } });
  await pg.setContent(`<body style="margin:0;background:#222"><canvas id="c"></canvas>` + tiles.map((t, i) => `<img src="${shots[i]}" style="position:absolute;left:${6 + (i % cols) * (tw + 6)}px;top:${6 + Math.floor(i / cols) * (H + lab + 6)}px;width:${tw}px;height:${H}px;object-fit:cover"><div style="position:absolute;left:${6 + (i % cols) * (tw + 6)}px;top:${6 + Math.floor(i / cols) * (H + lab + 6) + H}px;font:13px sans-serif;color:#ddd">${t.label}${t.kb ? ` ${t.kb} KB` : ""}</div>`).join("") + `</body>`);
  await pg.waitForLoadState("load");
  const lum = await pg.evaluate(async () => Promise.all([...document.images].map(async (im) => { await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let s = 0, k = 0; for (let i = 0; i < d.length; i += 4) { const l = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; s += l; if (l < 41) k++; } return [s / d.length * 4 / 2.55, k / d.length * 400]; })));
  tiles.forEach((t, i) => console.log(`${t.label.padEnd(26)} mean ${lum[i][0].toFixed(0)} %  near-black ${lum[i][1].toFixed(0)} %  ${t.kb ? t.kb + " KB" : ""}`));
  mkdirSync(file.replace(/\/[^/]*$/, ""), { recursive: true });
  await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await br.close(); console.log(file);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), cmd = a[0], oi = a.indexOf("--out"), OUT = oi > 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/kuntilanak/sheets";
  if (cmd === "grey") {
    for (const v of Object.keys(KP.VIEWS)) console.log(v, Object.keys(KP.VIEWS[v].people).map((w) => { const q = KP.headAt(v, w); return `${w} (${q.x.toFixed(0)}, ${q.y.toFixed(0)}) k ${q.k.toFixed(0)}`; }).join("  "));
    await sheet([...Object.keys(KP.VIEWS).map((v) => ({ svg: grey(v), label: v })), { img: REF + "key-I1.jpg", label: "key I1" }, { img: REF + "key-I5.jpg", label: "key I5" }, { img: REF + "key-I8.jpg", label: "key I8" }], OUT + "/room-grey.jpg", { cols: 6, tw: 190 });
  }
  const SHOT = { LAMP: ["dread"], FACE: ["dread"], BACK: ["dread"], WALL: ["dread", { door: 0.28 }], LONG: ["dread"], SHELF: ["dread"], GAP: ["dread"], DARK: ["moon"] };
  if (cmd === "views") await sheet(Object.entries(SHOT).map(([v, [m, o]]) => tile(v, m, null, o)), OUT + "/room-views.jpg", { cols: 4, tw: 290 });
  if (cmd === "I1") await sheet([tile("LAMP", "dread"), { img: REF + "key-I1.jpg", label: "key I1" }, tile("LAMP", "calm", "LAMP calm, room only", { ovals: false })], OUT + "/room-I1.jpg", { cols: 3, tw: 390 });
  if (cmd === "moon") { const ln = (u, i) => tile("LONG", ["moon", "lantern", 0.8], `LONG lantern swing ${u}`, { lantern: 1, lanternSwing: u, stripes: 0.35, a: 1, light: { kind: "lantern", swing: u } }, i * 0.4);
    await sheet([tile("DARK", "moon", null, { light: { kind: "moon" } }), { img: REF + "key-I8.jpg", label: "key I8" }, tile("LONG", "moon", null, { light: { kind: "moon" } }), tile("FACE", ["moon", "lantern", 1], "FACE lantern + lamp (32)", { lamp: 1, stripes: 0, lantern: 1, lanternSwing: 0.6, light: { kind: "lantern", swing: 0.6 } }), ...[0.1, 0.37, 0.63, 0.9].map(ln)], OUT + "/room-moon.jpg", { cols: 4, tw: 290 }); }
  if (cmd === "some") await sheet(a.slice(1, oi > 0 ? oi : 99).map((q) => { const [v, m = "dread", x = "{}"] = q.split(/:(.*?)(?::|$)(.*)/s).filter((z) => z !== ""); return tile(v, m, q, { ...(SHOT[v][1] ?? {}), ...JSON.parse(x) }); }), OUT + "/some.jpg", { cols: Math.max(2, a.slice(1, oi > 0 ? oi : 99).length), tw: Math.min(590, Math.floor(1180 / a.slice(1, oi > 0 ? oi : 99).length)) });
  if (cmd === "one") { const [v, m] = [a[1], a[2] ?? "dread"], o = a[3] && a[3][0] === "{" ? JSON.parse(a[3]) : SHOT[v][1] ?? {}; await sheet([tile(v, m, null, o)], `${OUT}/one-${v}-${m}.jpg`, { cols: 1, tw: 760 }); }
  if (cmd === "props") await sheet(propTiles(), OUT + "/props.jpg", { cols: 4, tw: 290, th: 290 });
}
