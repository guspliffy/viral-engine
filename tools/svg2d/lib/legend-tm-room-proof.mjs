// The wife who never eats: R1's PROOF of the room, its light and the props. No people: ovals at the people's true size.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-tm-room-proof.mjs grey|views|key|props|states|one <VIEW> <mood> ['{"o":1}'] | some VIEW:mood:json ...  [--out dir]     default out /mnt/project-files/videos/folklore-legend/two-mouths/sheets
//   P.stand(view, table) -> ovals; P.frame(view, mood, t, o) -> { R, svg } a whole 1080 x 1920 <svg>. Prints size (KB) and mean luminance of every tile.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync, existsSync } from "node:fs";
import * as TM from "./legend-tm-look.mjs";
import * as TP from "./legend-tm-plan.mjs";
const here = fileURLToPath(new URL(".", import.meta.url));
const TR = existsSync(here + "legend-tm-room.mjs") ? await import("./legend-tm-room.mjs") : null;
const TX = existsSync(here + "legend-tm-props.mjs") ? await import("./legend-tm-props.mjs") : null;
const f = (v) => Math.round(v * 10) / 10;
const REF = fileURLToPath(new URL("../../../storyboards/series/legend/two-mouths/design/ref/", import.meta.url));
export const svgRoot = (body, w = 1080, h = 1920) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const LIE = { BEAM: 1, NOSE: 1, POST: 1, HATCH: 1 };
function oval(view, who, table, a) {
  const q = TP.headAt(view, who, {}, table); if (!q) return "";
  const lie = who === (table === "last" ? "her" : "him") && LIE[view], c = who === "her" ? "#7a2c48" : "#64648c", k = q.k, dir = table === "last" ? 1 : view === "POST" ? 0 : -1;
  const S = TP.setOf(view), bf = S.beam ? TP.camera(view).project([q.P[0], S.beam.y, S.beam.h]) : null;
  const body = lie ? (dir ? `<path d="M${f(q.x)},${f(bf.y - 20)}q${f(dir * 0.4 * k)},${f(-0.75 * k)} ${f(dir * 1.2 * k)},${f(-0.62 * k)}t${f(dir * 1.2 * k)},${f(0.6 * k)}Z" fill="${c}" stroke="#1a0f22" stroke-width="6" opacity="${a}"/>` : "")
    : `<path d="M${f(q.x - 0.95 * k)},${f(q.floor.y)}Q${f(q.x - 0.9 * k)},${f(q.y + 0.75 * k)} ${f(q.x)},${f(q.y + 0.6 * k)}Q${f(q.x + 0.9 * k)},${f(q.y + 0.75 * k)} ${f(q.x + 0.95 * k)},${f(q.floor.y)}Z" fill="${c}" stroke="#1a0f22" stroke-width="6" opacity="${a}"/>`;
  const head = `<ellipse cx="${f(q.x)}" cy="${f(q.y)}" rx="${f(0.36 * k)}" ry="${f(0.5 * k)}" fill="${who === "her" ? "#faa862" : "#f19252"}" stroke="#1a0f22" stroke-width="6" opacity="${a}"/>`;
  return { body: view === "TOP" ? "" : body, head, lie };
}
const both = (view, table, a) => ["him", "her"].map((w) => oval(view, w, table, a)).filter(Boolean).sort((p, q) => (view === "NECK" ? 0 : 0));
export const stand = (view, table = "people", a = 0.92) => both(view, table, a).map((o) => o.body + o.head).join("");
export function grey(view) {
  const cam = TP.camera(view), S = TP.setOf(view);
  const P = (pts, fill, w = 3) => { const q = cam.poly(pts); return q.length > 2 ? `<path d="M${q.map((p) => `${f(p[0])},${f(p[1])}`).join("L")}Z" fill="${fill}" stroke="#222" stroke-width="${w}"/>` : ""; };
  const wy = (y, a, b, h0, h1) => [[a, y, h0], [b, y, h0], [b, y, h1], [a, y, h1]], wx = (x, a, b, h0, h1) => [[x, a, h0], [x, b, h0], [x, b, h1], [x, a, h1]], fl = (x0, x1, y0, y1, h) => [[x0, y0, h], [x1, y0, h], [x1, y1, h], [x0, y1, h]];
  const cyl = (p, r, h, c) => { const ring = (z) => Array.from({ length: 20 }, (_, i) => [p[0] + r * Math.cos(i / 10 * Math.PI), p[1] + r * Math.sin(i / 10 * Math.PI), p[2] + z]); return P(ring(0), c) + P([[p[0] - r, p[1], p[2]], [p[0] + r, p[1], p[2]], [p[0] + r, p[1], p[2] + h], [p[0] - r, p[1], p[2] + h]], c) + P(ring(h), "#ccc"); };
  let s = `<rect width="1080" height="1920" fill="#444"/>` + P(fl(-200, 600, 0, 700, 0), "#8d8d8d");
  s += P([[-200, 0, S.eave], [600, 0, S.eave], [600, S.ridgeY, S.eave + S.slope * S.ridgeY], [-200, S.ridgeY, S.eave + S.slope * S.ridgeY]], "#5a4c5e") + P(wy(0, -200, S.x1, 0, S.eave), "#bdbdbd") + P(wx(S.x1, 0, S.y1, 0, S.eave), "#a5a5a5");
  s += P(wy(0, S.door.x0, S.door.x1, 0, S.door.h), "#33508a") + P(wx(S.x1, S.lane.y0, S.lane.y1, 0, S.lane.h), "#33508a");
  for (const p of [S.post, S.post2]) if (p) s += P(wy(p.y, p.x - p.r, p.x + p.r, 0, S.eave + 8), "#77665c");
  if (S.hole) s += P(Array.from({ length: 20 }, (_, i) => [S.x1, S.hole.y + S.hole.r * Math.cos(i / 10 * Math.PI), S.hole.h + S.hole.r * Math.sin(i / 10 * Math.PI)]), "#6fa0e0");
  if (S.shelf) s += P(wy(S.shelf.d, S.shelf.x0, S.shelf.x1, S.shelf.h - 3, S.shelf.h), "#8f7a6c");
  if (S.mat) s += P(fl(S.mat.x0, S.mat.x1, S.mat.y0, S.mat.y1, 0), "#a89a80");
  if (S.tub) s += S.tub.h ? cyl([S.tub.x, S.tub.y, 0], S.tub.r, S.tub.h, "#a08060") : P(Array.from({ length: 24 }, (_, i) => [S.tub.x + S.tub.r * Math.cos(i / 12 * Math.PI), S.tub.y, S.tub.r + S.tub.r * Math.sin(i / 12 * Math.PI)]), "#a08060");
  if (S.cask) s += cyl(S.cask.p, S.cask.r, S.cask.h, "#9a8474");
  if (S.pit) s += P(fl(S.pit.x0, S.pit.x1, S.pit.y0, S.pit.y1, 0), "#c06030");
  if (S.board) { const [a, b] = [S.board.a, S.board.b], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * S.board.w / 2, ny = (b[0] - a[0]) / l * S.board.w / 2; s += P([[a[0] + nx, a[1] + ny, 7], [b[0] + nx, b[1] + ny, 7], [b[0] - nx, b[1] - ny, 7], [a[0] - nx, a[1] - ny, 7]], "#d8b890"); }
  if (S.barrel) s += cyl(S.barrel.p, S.barrel.r, S.barrel.h, "#b09070");
  if (S.big) s += P(wy(S.big.y, S.big.x - S.big.w / 2, S.big.x + S.big.w / 2, 0, 400), "#77665c");
  const ppl = both(view, "people", 0.85);
  s += ppl.filter((o) => o.lie).map((o) => o.body).join("");
  if (view === "NOSE") s += ppl.map((o) => o.head).join("");
  if (S.beam) s += P([[-300, S.beam.y, S.beam.h - S.beam.r], [600, S.beam.y, S.beam.h - S.beam.r], [600, S.beam.y, S.beam.h + S.beam.r], [-300, S.beam.y, S.beam.h + S.beam.r]], "#6a5a55");
  if (S.box && S.beam) { const q = cam.project([S.box.x, S.beam.y, S.beam.h + S.beam.r]); s += `<rect x="${f(q.x - 8 * q.s)}" y="${f(q.y - 11 * q.s)}" width="${f(16 * q.s)}" height="${f(11 * q.s)}" fill="#6a3230" stroke="#222" stroke-width="3"/>`; }
  s += ppl.map((o) => (o.lie ? "" : o.body) + (view === "NOSE" ? "" : o.head)).join("");
  if (S.pot) s += cyl(S.pot, 10, 13, "#4a3c48");
  if (S.fish) for (let i = 0; i < S.fish.n; i++) { const q = cam.project([S.fish.p[0] + (i - 1.5) * 4.4, S.fish.p[1], S.fish.p[2]]); s += `<ellipse cx="${f(q.x)}" cy="${f(q.y + 9 * q.s)}" rx="${f(1.8 * q.s)}" ry="${f(8 * q.s)}" fill="#cfcfcf" stroke="#222" stroke-width="3"/>`; }
  for (let i = 1; i < 6; i++) s += `<path d="M${i * 180},0V1920M0,${i * 320}H1080" stroke="#fff" stroke-width="1" opacity=".35" fill="none"/>`;
  return svgRoot(s);
}
export function frame(view, mood = "cosy", t = 0.4, o = {}) {
  TM.resetIds(); TM.mood(...(Array.isArray(mood) ? mood : [mood]));
  const R = TR.room(view, t, o), T = o.last ? "last" : "people", pp = o.ovals === false ? [] : both(view, T, o.a ?? 0.95), lie = pp.filter((p) => p.lie), sit = pp.filter((p) => !p.lie);
  const s = TM.defs() + R.back + R.mid + sit.map((p) => p.body + p.head).join("") + R.post + (view === "NOSE" ? lie.map((p) => p.head) : lie.map((p) => p.body)).join("") + R.beam + R.box + (view === "NOSE" ? "" : lie.map((p) => p.head).join("")) + R.fish + R.front + R.light + TM.grade() + TM.vignette() + TM.grain(7);
  return { R, svg: svgRoot(s) };
}
const tile = (view, mood, label, o = {}, t = 0.4) => ({ label: label ?? `${view} ${mood}`, svg: frame(view, mood, t, o).svg });
const uri = (p) => `data:image/jpeg;base64,${readFileSync(p).toString("base64")}`;
export async function sheet(tiles, file, { cols = 4, tw = 290, th = null, lab = 20 } = {}) {   // tiles [{ svg | img, label }]: each svg in its own page (ids never mix)
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), H = th ?? Math.round(tw * 1920 / 1080), shots = [];
  for (const t of tiles) {
    if (t.img) { shots.push(uri(t.img)); continue; }
    const pg = await br.newPage({ viewport: { width: tw, height: H } });
    await pg.setContent(`<body style="margin:0;background:#222">${t.svg.replace(/width="\d+" height="\d+">/, `width="${tw}" height="${H}">`)}</body>`);
    const png = await pg.screenshot(); await pg.close(); shots.push("data:image/png;base64," + png.toString("base64")); t.kb = Math.round(t.svg.length / 1024);
  }
  const rows = Math.ceil(tiles.length / cols), pg = await br.newPage({ viewport: { width: cols * (tw + 6) + 6, height: rows * (H + lab + 6) + 6 } });
  await pg.setContent(`<body style="margin:0;background:#222">` + tiles.map((t, i) => { const x = 6 + (i % cols) * (tw + 6), y = 6 + Math.floor(i / cols) * (H + lab + 6); return `<img src="${shots[i]}" style="position:absolute;left:${x}px;top:${y}px;width:${tw}px;height:${H}px;object-fit:cover"><div style="position:absolute;left:${x}px;top:${y + H}px;color:#eee;font:14px sans-serif">${t.label}</div>`; }).join("") + `</body>`);
  await pg.waitForLoadState("load");
  const lum = await pg.evaluate(async () => Promise.all([...document.images].map(async (im) => { await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; return s / (d.length / 4) * 100; })));
  tiles.forEach((t, i) => console.log(`${t.label.padEnd(26)} mean ${lum[i].toFixed(0)} %  ${t.kb ? t.kb + " KB" : ""}`));
  mkdirSync(file.replace(/\/[^/]*$/, ""), { recursive: true });
  await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await br.close(); console.log(file);
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), cmd = a[0], oi = a.indexOf("--out"), OUT = oi > 0 ? a[oi + 1] : "/mnt/project-files/videos/folklore-legend/two-mouths/sheets";
  const key = (n) => ({ img: `${REF}key-${n}.jpg`, label: `key ${n}` });
  if (cmd === "grey") {
    for (const v of Object.keys(TP.VIEWS)) console.log(v.padEnd(7), Object.keys(TP.VIEWS[v].people).map((w) => { const q = TP.headAt(v, w); return `${w} (${f(q.x)}, ${f(q.y)}) k ${f(q.k)} plan ${q.P.map((z) => z.toFixed(0))} floor y ${f(q.floor.y)}`; }).join("  "));
    await sheet([...Object.keys(TP.VIEWS).map((v) => ({ svg: grey(v), label: v })), key("I1"), key("I2"), key("I6")], OUT + "/r1-grey.jpg", { cols: 7, tw: 164 });
  }
  const V = [["BEAM", "cosy"], ["NOSE", "cold"], ["TOP", "cosy"], ["POST", "cold"], ["HATCH", "cold"], ["HEARTH", "cosy"], ["NECK", "cosy"], ["FACE", "cold"], ["EMPTY", "embers", { tub: false }], ["COIN", "embers"], ["DOWN", "embers", { tub: "under" }], ["BEAM", "cosy", { last: true, leafOnFloor: true, tub: false }]];
  if (cmd === "views") await sheet(V.map(([v, m, o]) => tile(v, m, null, o)), OUT + "/r1-views.jpg", { cols: 6, tw: 192 });
  if (cmd === "key") await sheet([tile("BEAM", "cosy"), key("I1"), tile("BEAM", "cosy", "BEAM last frame", { last: true, leafOnFloor: true }), key("I6"), tile("HEARTH", "cosy"), key("I2")], OUT + "/r1-key.jpg", { cols: 6, tw: 193 });
  if (cmd === "one") await sheet([tile(a[1], a[2] ?? "cosy", null, a[3]?.[0] === "{" ? JSON.parse(a[3]) : {})], `${OUT}/one.jpg`, { cols: 1, tw: 760 });
  if (cmd === "some") await sheet(a.slice(1, oi > 0 ? oi : 99).map((q) => { const m = q.match(/^(\w+):?(\w*):?(.*)$/); return tile(m[1], m[2] || "cosy", q, m[3] ? JSON.parse(m[3]) : {}); }), OUT + "/some.jpg", { cols: Math.min(4, a.length - 1), tw: 390 });
  if (cmd === "props") await sheet(TX.proofTiles(), OUT + "/r1-props.jpg", { cols: 5, tw: 234, th: 234 });
}
