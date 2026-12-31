// The Selkie's skin: R1's PROOF of the cottage and the tub. No people: plain ovals at SP.VIEWS numbers.
//   node tools/svg2d/lib/legend-sk-room-proof.mjs grey|views|keys|strip|one <VIEW:mood:json> ... [--out dir]     default out /mnt/project-files/videos/folklore-legend/selkie/sheets (re-read ~10 s after writing). Prints KB and mean luminance of every tile.
import { createRequire } from "node:module";
import { readFileSync, mkdirSync } from "node:fs";
import * as SK from "./legend-sk-look.mjs";
import * as SP from "./legend-sk-plan.mjs";
import { room } from "./legend-sk-room.mjs";
import { tub } from "./legend-sk-tub.mjs";
const REF = "/home/user/viral-engine/storyboards/series/legend/selkie/design/ref/", f = Math.round;
const COL = { inga: "#d9a06a", mom: "#d8cfd8", dad: "#a9674a", skin: "#7d8aa0" };
const TUBS = { TUB: "TUB", UNDER: "UNDER", HEAD: "HEAD", FACE: "FACE", RIM: "RIM", NOSE: "NOSE" }, INWATER = { TUB: ["mom"], UNDER: ["inga", "mom"], HEAD: ["inga", "mom"], RIM: ["inga", "mom"], NOSE: ["skin"], FACE: ["mom"] };
export function oval(who, h, body = true) { const c = COL[who], k = h.k ?? 300, w = who === "dad" ? 1.5 : who === "inga" ? 0.85 : 1.05, a = (h.roll ?? 0) * Math.PI / 180, dx = -Math.sin(a) * k, dy = Math.cos(a) * k; const bx = h.x + dx * 0.9, by = h.y + dy * 0.9;
  return (body && who !== "skin" ? `<path d="M${f(h.x + dx * 0.4)},${f(h.y + dy * 0.4)}L${f(bx - w * k * 0.62)},${f(by)}L${f(bx - w * k * 0.7 + dx * 2)},${f(by + dy * 2.4)}L${f(bx + w * k * 0.7 + dx * 2)},${f(by + dy * 2.4)}L${f(bx + w * k * 0.62)},${f(by)}Z" fill="${{ inga: "#b57a30", dad: "#2d4478", mom: "#cdbf9c" }[who]}" stroke="#140f22" stroke-width="6" stroke-linejoin="round"/>` : "") + `<ellipse cx="${h.x}" cy="${h.y}" rx="${f(k * 0.39)}" ry="${f(k * 0.5)}" transform="rotate(${h.roll ?? 0} ${h.x} ${h.y})" fill="${c}" stroke="#140f22" stroke-width="7"/>`; }
export function frame(view, mood = "lamp", o = {}) {
  SK.resetIds(); SK.mood(...(Array.isArray(mood) ? mood : [mood])); const t = o.t ?? 0.8, hs = SP.VIEWS[view]?.heads ?? {}, who = o.who ?? Object.keys(hs).filter((k) => COL[k]), P = (l) => (o.ovals === false ? "" : l.map((w) => oval(w, hs[w], o.body)).join(""));
  let R = { back: "", mid: "", front: "", light: "" }, T = null; if (!["TUB", "UNDER", "HEAD", "FACE"].includes(view)) R = room(view, t, o); if (TUBS[view]) T = tub(view, t, o);
  const iw = T ? INWATER[view].filter((w) => who.includes(w)) : [], other = who.filter((w) => !iw.includes(w));
  const s = R.back + R.mid + (T ? T.back + P(iw) + T.over + T.rim : "") + P(other) + R.front + R.light + (T ? T.light : "");
  return { kb: s.length / 1024, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="1080" height="1920">${SK.defs()}${s}${SK.grade()}${SK.vignette()}${SK.grain(3)}</svg>`, bad: /NaN|undefined|Infinity/.test(s) };
}
const uri = (p) => `data:image/jpeg;base64,${readFileSync(p).toString("base64")}`;
export async function sheet(tiles, file, { cols = 4, tw = 270 } = {}) {
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), H = f(tw * 16 / 9), shots = [];
  for (const t of tiles) { if (t.img) { shots.push(uri(t.img)); continue; } const pg = await br.newPage({ viewport: { width: tw, height: H } }); await pg.setContent(`<body style="margin:0;background:#222">${t.svg.replace(/width="1080" height="1920">/, `width="${tw}" height="${H}">`)}</body>`); shots.push("data:image/png;base64," + (await pg.screenshot()).toString("base64")); await pg.close(); }
  const rows = Math.ceil(tiles.length / cols), pg = await br.newPage({ viewport: { width: cols * (tw + 4) + 4, height: rows * (H + 20) + 4 } });
  await pg.setContent(`<body style="margin:0;background:#222;font:13px sans-serif;color:#fff">` + tiles.map((t, i) => { const x = 4 + (i % cols) * (tw + 4), y = 4 + Math.floor(i / cols) * (H + 20); return `<img src="${shots[i]}" style="position:absolute;left:${x}px;top:${y}px;width:${tw}px;height:${H}px;object-fit:cover${t.flip ? ";transform:scaleX(-1)" : ""}"><div style="position:absolute;left:${x}px;top:${y + H}px">${t.label}</div>`; }).join(""));
  const lum = await pg.evaluate(async () => Promise.all([...document.images].map(async (im) => { await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; return s / (d.length / 4) / 2.55; })));
  tiles.forEach((t, i) => console.log(`${t.label.padEnd(30)} mean ${lum[i].toFixed(0)} %  ${t.kb ? f(t.kb) + " KB" : ""}${t.bad ? "  BAD NUMBER" : ""}`));
  mkdirSync(file.replace(/\/[^/]*$/, ""), { recursive: true }); await pg.screenshot({ path: file, type: "jpeg", quality: 88 }); await br.close(); console.log(file);
}
const tile = (v, m, o = {}, label) => ({ label: label ?? `${v} ${[].concat(m).join(">")}`, ...frame(v, m, o) });
const a = process.argv.slice(2), oi = a.indexOf("--out"), OUT = oi >= 0 ? a.splice(oi, 2)[1] : "/mnt/project-files/videos/folklore-legend/selkie/sheets", cmd = a.shift();
const VIEWS = [["BED", "lamp", { who: ["dad", "inga", "skin"] }], ["PILLOWFACE", "lamp", { door: 0.8, who: ["inga"] }], ["MOM", "lamp"], ["EYES", "lamp"], ["DADDARK", "lamp"], ["LULL", "lamp"], ["DOORWIN", "hearth"], ["WINDOW", "hearth"], ["DADBED", "hearth"], ["CHEEK", "hearth", { salt: 1 }], ["TUB", "hearth"], ["UNDER", "hearth"], ["RIM", "hearth", { hit: [0.45] }], ["GLASS", "hearth"], ["ANSWER", "hearth", { shadows: 1 }], ["LOOKUP", "hearth"], ["ROOM", "hearth", { door: 0.9 }], ["PULL", "moon"], ["NOSE", "moon"], ["ROOM", "moon", { door: "broken", burst: 0.5, tip: 0.8, bench: 1, torn: 0.6, who: [] }], ["NAIL", "blue", { boards: [1, 1, 0.5, 0] }], ["BED", "blue", { torn: 1, who: ["inga", "skin"] }], ["GLIDE", "blue"], ["HEAD", "under", { sea: true }]];
if (cmd === "views") for (const k of [0, 1]) await sheet(VIEWS.slice(k * 12, k * 12 + 12).map((v) => tile(...v)), OUT + (k ? "/room-views-2.jpg" : "/room-views.jpg"), { cols: 4, tw: 270 });
if (cmd === "some") await sheet(a.map((q) => { const [v, m, ...x] = q.split(":"); return tile(v, m, x.length ? JSON.parse(x.join(":")) : {}); }), OUT + "/some.jpg", { cols: Math.min(a.length, 6), tw: Math.min(560, Math.floor(1180 / Math.min(a.length, 6))) });
if (cmd === "keys") await sheet([tile("BED", "lamp", { who: ["dad", "inga", "skin"] }), { img: REF + "key-I1.jpg", flip: 1, label: "key I1 mirrored" }, tile("BED", "blue", { torn: 1, lift: 1, who: ["inga"] }, "BED blue torn, lift 1"), { img: REF + "key-I7.jpg", label: "key I7" }, tile("TUB", "hearth"), { img: REF + "key-I4.jpg", label: "key I4" }], OUT + "/room-keys.jpg", { cols: 6, tw: 196 });
if (cmd === "strip") await sheet([...Array.from({ length: 8 }, (_, i) => tile("TUB", "hearth", { t: i / 8 }, `TUB t ${(i / 8).toFixed(2)}`)), ...Array.from({ length: 8 }, (_, i) => tile("BED", "blue", { t: 1 + i / 8, torn: i / 7, who: [] }, `torn ${(i / 7).toFixed(2)}`)), ...Array.from({ length: 8 }, (_, i) => tile("ROOM", "moon", { t: 2 + i / 8, door: "broken", burst: i / 7, tip: Math.max(0, (i - 1) / 5), bench: 1, who: [] }, `burst ${(i / 7).toFixed(2)}`))], OUT + "/room-strip.jpg", { cols: 8, tw: 145 });
