// Manananggal: D4's PROOF of the yard. No people: grey head circles on the plan's numbers.
//   node tools/svg2d/lib/legend-mnn-yard-proof.mjs grey|keys|views|clock|life|one <VIEW> <mood> [t] [--out dir]     default out /mnt/project-files/videos/folklore-legend/manananggal/sheets
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import * as MN from "./legend-mnn-look.mjs";
import * as MP from "./legend-mnn-plan.mjs";
import * as Y from "./legend-mnn-yard.mjs";
const REF = "/home/user/viral-engine/storyboards/series/legend/manananggal/design/ref/";
const root = (b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${b}</svg>`;
const img = (k) => `<img src="data:image/jpeg;base64,${readFileSync(REF + k).toString("base64")}" style="width:100%;height:100%;object-fit:cover">`;
export function heads(view, a = 0.75) { let s = ""; for (const [w, h] of Object.entries(MP.VIEWS[view].heads ?? {})) s += `<ellipse cx="${h.x}" cy="${h.y}" rx="${h.k * 0.4}" ry="${h.k * 0.5}" fill="#9a98a4" stroke="#1a1024" stroke-width="6" opacity="${a}"/><text x="${h.x}" y="${h.y}" font-size="${h.k * 0.16}" text-anchor="middle" font-family="sans-serif" fill="#1a1024">${w}</text>`; const l = MP.VIEWS[view].legs; if (l) { const [x, y] = l.ring ?? [l.foot[0], l.foot[1] - 2 * l.k], f = l.foot ?? [x, y + 2.13 * l.k]; s += `<path d="M${x - 0.35 * l.k} ${y}L${x + 0.35 * l.k} ${y}L${f[0] + 0.3 * l.k} ${f[1]}L${f[0] - 0.3 * l.k} ${f[1]}Z" fill="#9a98a4" stroke="#1a1024" stroke-width="6" opacity="${a}"/>`; } return s; }
// the shadow tools on a stand-in: the legs' shadow on the earth, a winged half on the wall (28)
const WING = "M640 1010L600 900L560 760L590 640L640 600L690 640L720 760L680 900ZM600 760C520 640 420 560 250 520C300 620 290 700 240 800C330 790 370 830 390 900C450 840 520 850 580 900ZM680 760C760 640 830 580 940 540C920 640 940 720 990 800C900 800 860 840 850 900C800 850 750 850 700 900ZM590 1090L690 1090L720 1330L650 1330L640 1180L625 1330L560 1330Z";
const shadows = (v) => { const l = MP.VIEWS[v].legs; if (v === "WALL") return Y.wallShadow(WING); if (!l) return ""; const f = l.foot ?? [l.ring[0], l.ring[1] + 2.13 * l.k]; return Y.castShadow(v, { x: f[0], y: f[1], w: l.k * 0.6, len: l.k * 1.5, kind: "legs" }); };
export function frame(view, mood, o = {}) { MN.resetIds(); MN.mood(...[].concat(mood)); const y = Y.yard(view, { t: 1.2, wind: 0.35, sway: 0.5, ...o }), body = y.back + (o.heads === false ? "" : shadows(view)) + (o.heads === false ? "" : heads(view, o.ha)) + y.front, svg = root(`<defs></defs>${MN.defs()}${body}${MN.grade()}${MN.vignette()}`); frame.kb = Math.round((y.back.length + y.front.length) / 1024); return svg; }
async function sheet(file, tiles, cols, tw, cap = true) {
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), th = Math.round(tw * 1920 / 1080), out = [];
  for (const t of tiles) { if (!t.svg) { out.push(t); continue; } const pg = await br.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: Math.min(1, tw * 1.5 / 1080) }); await pg.setContent(`<body style="margin:0">${t.svg}</body>`); const b = await pg.screenshot(); await pg.close(); out.push({ ...t, html: `<img src="data:image/png;base64,${b.toString("base64")}" style="width:100%;height:100%">`, png: b }); }
  const rows = Math.ceil(tiles.length / cols), ch = cap ? 20 : 0, pg = await br.newPage({ viewport: { width: cols * (tw + 4), height: rows * (th + ch + 4) } });
  await pg.setContent(`<body style="margin:0;background:#ddd;font:13px sans-serif"><div style="display:grid;grid-template-columns:repeat(${cols},${tw}px);gap:4px">${out.map((t) => `<div>${cap ? `<div style="height:${ch}px;overflow:hidden">${t.name}</div>` : ""}<div style="width:${tw}px;height:${th}px;overflow:hidden">${t.html}</div></div>`).join("")}</div></body>`);
  const lum = await pg.evaluate(async () => { const r = []; for (const im of document.images) { await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let m = 0, k = 0; for (let i = 0; i < d.length; i += 4) { const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255; m += l; if (l < 0.1) k++; } r.push([Math.round(m / d.length * 400), Math.round(k / d.length * 400)]); } return r; });
  tiles.forEach((t, i) => console.log(t.name, t.kb ? t.kb + " KB" : "", "mean", lum[i][0] + "%", "black", lum[i][1] + "%"));
  await pg.screenshot({ path: file, type: "jpeg", quality: 86 }); await br.close(); console.log(file);
}
const T = (name, view, mood, o) => { const svg = frame(view, mood, o); return { name: `${name} ${frame.kb}KB`, svg, kb: frame.kb }; };
export const MOOD_OF = { TFACE: "lamp", FLOAT: "deep", BURNED: "deep", ASH: "deep", HAND: "grey", MATEO: "grey", THROAT: "grey", KISS: "grey", WALL: "grey", WIDE: "pale", LOWFEET: "sun", FOOTMOVE: "sun" };
const a = process.argv.slice(2), oi = a.indexOf("--out"), OUT = oi >= 0 ? a.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/manananggal/sheets", K = [["LEGS", "key-I1.jpg", "lamp"], ["WIDE", "key-I7.jpg", "pale"], ["FOOTMOVE", "key-I8.jpg", "sun"]];
if (process.argv[1]?.endsWith("legend-mnn-yard-proof.mjs")) {
  const w = a[0];
  if (w === "grey") await sheet(`${OUT}/yard-grey.jpg`, K.flatMap(([v, k]) => [{ name: k, html: img(k) }, { name: v, svg: root(Y.grey(v) + heads(v, 0.5)) }]), 6, 196);
  if (w === "keys") await sheet(`${OUT}/yard-keys.jpg`, K.flatMap(([v, k, m]) => [{ name: k, html: img(k) }, T(v, v, m, { heads: false })]), 6, 196);
  if (w === "one") await sheet(`${OUT}/yard-one.jpg`, [T(a[1], a[1], a[2] ?? "lamp", { t: +(a[3] ?? 1.2), heads: a[4] === "h" })], 1, 640, false);
  if (w === "views") { const v = (a[1] ? a[1].split(",") : Object.keys(MP.VIEWS)); await sheet(`${OUT}/yard-views${a[1] ? "-part" : ""}.jpg`, v.map((q) => { const [n, md] = q.split(":"), m = md ?? MOOD_OF[n] ?? "lamp"; return T(`${n} ${m}`, n, m); }), Math.min(9, v.length), a[1] ? Math.min(300, Math.floor(1180 / Math.min(9, v.length))) : 129); }
  if (w === "clock") await sheet(`${OUT}/yard-clock.jpg`, Object.keys(MN.MOODS).map((m) => T(`WIDE ${m}`, "WIDE", m)), 5, 236);
  if (w === "life") await sheet(`${OUT}/yard-life.jpg`, [...Array.from({ length: 6 }, (_, i) => T(`washing ${i}/12 s`, "LADDER", "lamp", { t: 2 + i / 12, wind: 0.8, sway: 1, crow: i > 2 ? "call" : "sleep", heads: false })), ...Array.from({ length: 6 }, (_, i) => T(`leaves shake ${i}/12 s`, "BACKUP", "lamp", { t: 2 + i / 12, shake: [{ x: 300, y: 300, a: [0, 0.5, 1, 0.8, 0.55, 0.35][i] }], heads: false })), ...Array.from({ length: 6 }, (_, i) => T(`sun comes ${i / 5}`, "LADDER", ["pale", "sun", i / 5], { t: 4 + i / 12, sun: i / 5, heads: false }))], 6, 196);
}
