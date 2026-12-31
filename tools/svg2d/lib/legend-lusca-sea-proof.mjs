// The Lusca: proof sheets of the sea set (legend-lusca-sea.mjs) and the view plan. W2 (Opus), 21 Dec 2026.
//   node tools/svg2d/lib/legend-lusca-sea-proof.mjs grey            -> seaA-grey.jpg: the twelve views as grey boxes (people = black stock figures at PLACES, boat = box), SPLIT / SHAFT / FLAT beside their keys
//   node tools/svg2d/lib/legend-lusca-sea-proof.mjs views           -> seaB.jpg: twelve views at full finish in their shots' moods + the three keys;  prints weight (KB) + mean luminance
//   node tools/svg2d/lib/legend-lusca-sea-proof.mjs breath          -> seaC.jpg: 8 fps strips of SPLIT, BOAT-S, FLAT through out -> hold -> in
//   node tools/svg2d/lib/legend-lusca-sea-proof.mjs fixD [--before <dir with FLAT, FLAT-E, CLEAR, SHAFT, BOAT-S, empty .png>]  -> fixD-sea.jpg: the night shallows beside key-I8, the shaft beside key-I7, LINE, empty
//   node tools/svg2d/lib/legend-lusca-sea-proof.mjs one <view> <t> <out.png> [--bare] [--people]  one 1080 still;  --out <dir> --sheet <name> for the sheets
import { createRequire } from "node:module";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import * as LU from "./legend-lusca-look.mjs";
import * as LP from "./legend-lusca-plan.mjs";
import * as SEA from "./legend-lusca-sea.mjs";
import { makeStock, drawStock } from "./folklore/stock/stock.mjs";
import { actor, play } from "./folklore/stock/actions.mjs";
const ROOT = new URL("../../../", import.meta.url).pathname, REF = `${ROOT}storyboards/series/legend/lusca/design/ref/`;
const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; }, has = (k) => process.argv.includes(k);
const OUT = arg("--out", "/mnt/project-files/videos/folklore-legend/lusca/sheets"), cmd = process.argv[2], { n, M, E } = LU;
const { chromium } = createRequire(`${ROOT}x.js`)("playwright");
let browser; const open = async () => (browser ??= await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}));
const doc = (body, w, h, vb = "0 0 1080 1920") => `<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" viewBox="${vb}">${body}</svg></body>`;
export async function still(body, w, h, vb) { const p = await (await open()).newPage({ viewport: { width: w, height: h } }); await p.setContent(doc(body, w, h, vb)); const b = await p.screenshot({ type: "png" }); await p.close(); return b; }
async function sheet(name, cells, cols, tw, th, q = 84) {
  const lab = 16, rows = Math.ceil(cells.length / cols), imgs = [];
  for (const c of cells) imgs.push(c.jpg ? `data:image/jpeg;base64,${readFileSync(c.jpg).toString("base64")}` : `data:image/png;base64,${(await still(c.body, tw, th, c.vb)).toString("base64")}`);
  const p = await (await open()).newPage({ viewport: { width: cols * tw, height: rows * (th + lab) } });
  await p.setContent(`<body style="margin:0;background:#111;font:11px sans-serif;color:#eee">` + cells.map((c, i) => `<div style="position:absolute;left:${(i % cols) * tw}px;top:${Math.floor(i / cols) * (th + lab)}px"><img src="${imgs[i]}" width="${tw}" height="${th}" style="display:block;object-fit:cover"><div style="height:${lab}px;line-height:${lab}px;padding-left:3px;white-space:nowrap;overflow:hidden;width:${tw - 4}px">${c.label}</div></div>`).join("") + `</body>`);
  const b = await p.screenshot({ type: "jpeg", quality: q }); await p.close(); mkdirSync(OUT, { recursive: true }); writeFileSync(`${OUT}/${name}`, b); console.log("wrote", `${OUT}/${name}`, Math.round(b.length / 1024) + " KB");
}
// ---- stand-ins: the boat as a box from BOAT + boatPoint, people = stock figures in black
const P2 = (a) => a.map((q) => `${n(q[0])},${n(q[1])}`).join(" "), poly = (a, f, op = 1, ex = "") => a.length > 2 ? `<polygon points="${P2(a)}" fill="${f}" opacity="${op}" ${ex}/>` : "";
const SK = `stroke="#222" stroke-width="3" stroke-linejoin="round"`;
export function boatBox(cam, pose, c = {}) {
  const B = LP.BOAT, h2 = B.beam / 2, q = (a) => a.map((p) => { const r = cam.project(LP.boatPoint(p, pose)); return [r.x, r.y]; });
  const top = [[-200, -h2 * 0.8, 45], [30, -h2, 45], [150, -h2 * 0.6, 52], [200, 0, 60], [150, h2 * 0.6, 52], [30, h2, 45], [-200, h2 * 0.8, 45]], bot = top.map(([x, y]) => [x * 0.94, y * 0.7, -15]);
  let s = poly(q(bot), c.d ?? "#777", 1, SK); const T = q(top), U = q(bot); const faces = top.map((_, i) => { const j = (i + 1) % top.length; const m = LP.boatPoint([(top[i][0] + top[j][0]) / 2, (top[i][1] + top[j][1]) / 2, 20], pose); return { z: cam.flat ? -m[1] : cam.depth(m), a: [T[i], T[j], U[j], U[i]] }; }).sort((a, b) => b.z - a.z);
  if (c.half === "back") { s += faces.slice(0, 4).map((f) => poly(f.a, c.in ?? "#8a8a8a", 1, SK)).join(""); return s; }
  if (c.half === "front") return faces.slice(4).map((f) => poly(f.a, c.f ?? "#b8b8b8", 1, SK)).join("");
  s += faces.map((f) => poly(f.a, c.f ?? "#b8b8b8", 1, SK)).join(""); return s;
}
export const lamp = (cam, pose) => { const a = cam.project(LP.boatPoint(LP.BOAT.pole, pose)), b = cam.project(LP.boatPoint(LP.BOAT.lantern, pose)); return `<path d="M${n(a.x)},${n(a.y)}L${n(b.x)},${n(b.y)}" stroke="#444" stroke-width="${n(6 * a.s)}"/><rect x="${n(b.x - 9 * b.s)}" y="${n(b.y - 14 * b.s)}" width="${n(18 * b.s)}" height="${n(26 * b.s)}" fill="${E.lantern}"/>`; };
const BOY = makeStock("child", { owner: "boy" }), PAPA = makeStock("man", { owner: "papa" }), aB = { 1: actor(BOY, { dir: 1 }), "-1": actor(BOY, { dir: -1 }) }, aP = { 1: actor(PAPA, { dir: 1 }), "-1": actor(PAPA, { dir: -1 }) };
export function man(who, q, o = {}) { const p = who === "boy" ? BOY : PAPA, A = (who === "boy" ? aB : aP)[o.dir ?? 1], st = play(o.t ?? 1.3, A[o.act ?? "stand"]()); return `<g style="filter:brightness(0)"${o.rot ? ` transform="rotate(${o.rot} ${n(q.x)} ${n(q.y)})"` : ""}>${drawStock(p, st.pose, { x: q.x, y: q.y, k: q.s * LP.HH, yaw: st.yaw })}</g>`; }
const POSE = (name, L = 0) => (["BOAT-A", "BOAT-B"].includes(name) ? { ...LP.PLACES.BOAT0, h: L } : { ...LP.PLACES.BOAT0, h: L });
// the stand-ins of a view in two layers { boat, people } at px places from the plan
export function standins(name, cam, L = 0) {
  const g = (x, y, h) => cam.project([x, y, h]), pose = POSE(name, L), W = ([x, y]) => g(x, y, LP.sandH(x, y)), at = (X, Y, Z) => cam.project(LP.boatPoint([X, Y, Z], pose));
  const seated = (who, X, o) => man(who, at(X, 0, who === "boy" ? -24 : -34), o);
  switch (name) {
    case "SPLIT": return boatBox(cam, pose, { half: "back" }) + man("papa", at(45, 0, -30), { dir: -1 }) + man("boy", at(95, 0, -45), {}) + boatBox(cam, pose, { half: "front" }) + lamp(cam, pose);
    case "UNDER": return boatBox(cam, pose);
    case "LINE": case "BOAT-S": return boatBox(cam, pose, { half: "back" }) + seated("papa", 10, { dir: -1 }) + seated("boy", -110, {}) + boatBox(cam, pose, { half: "front" }) + lamp(cam, pose);
    case "BOAT-A": return boatBox(cam, pose, { half: "back" }) + lamp(cam, pose) + seated("papa", 10, { dir: -1 }) + seated("boy", -110, {}) + boatBox(cam, pose, { half: "front" });
    case "BOAT-B": return boatBox(cam, pose, { half: "back" }) + seated("boy", -110, {}) + boatBox(cam, pose, { half: "front" });
    case "HIGH": return boatBox(cam, { ...pose, x: 120 }) + `<circle cx="${n(g(298, 0, 100).x)}" cy="${n(g(298, 0, 100).y)}" r="9" fill="${E.lantern}"/>`;
    case "RIM": { const sink = { x: 610, y: -20, h: -40, yaw: 0, pitch: -72 }; return boatBox(cam, sink) + lamp(cam, sink) + man("papa", g(740, -30, -20), { rot: 78 }) + man("boy", g(735, 25, -20), { rot: 78 }); }
    case "FLAT": { const b = W([1080, 20]), p = W(LP.PLACES.HOLD); return man("papa", p, { dir: -1 }) + man("boy", b, { act: "reach" }); }
    case "FLAT-E": return man("papa", W([980, -90])) + man("boy", W([985, -35]));
    case "CLEAR": { const pts = Array.from({ length: 9 }, (_, i) => { const u = i / 8, q = cam.project([700 + 370 * u, -60 * u + 55 * Math.sin(u * 6), -48]); return [q.x, q.y, 22 * q.s * (1.2 - u * 0.8)]; }); return SEA.under(pts.slice(1).map((p, i) => `<path d="M${n(pts[i][0])},${n(pts[i][1])}L${n(p[0])},${n(p[1])}" stroke="${M.arm}" stroke-width="${n(p[2])}" stroke-linecap="round"/>`).join(""), "CLEAR", 56) + man("papa", W(LP.PLACES.HOLD), { dir: -1 }); }
    case "SHAFT": { const z = -1300, q = cam.project([0, 0, z]); return boatBox(cam, { x: 0, y: 0, h: z, yaw: 70, pitch: 30, roll: 0 }) + `<circle cx="${n(q.x + 40)}" cy="${n(q.y - 60)}" r="12" fill="${E.lantern}"/><ellipse cx="540" cy="1500" rx="240" ry="110" fill="none" stroke="#fff" stroke-width="4"/>`; }
  }
  return "";
}
// ---- the grey plan of a view
function grey(name) {
  const cam = LP.camera(name), v = LP.VIEWS[name]; let s = `<rect width="1080" height="1920" fill="#8a8a96"/>`;
  const ring = (r, h, k = 48) => Array.from({ length: k }, (_, i) => [Math.cos(i / k * Math.PI * 2) * r, Math.sin(i / k * Math.PI * 2) * r, h]);
  if (cam.flat) { s += `<circle cx="760" cy="130" r="105" fill="#eee"/><rect y="980" width="1080" height="940" fill="#5c6470"/>` + poly([[0, 1590], [1080, 1590], [1080, 1920], [0, 1920]], "#c9c9c0") + `<ellipse cx="540" cy="1660" rx="440" ry="105" fill="#111"/>` + poly([[0, 1500], [120, 1540], [170, 1700], [150, 1920], [0, 1920]], "#555") + poly([[1080, 1500], [960, 1540], [910, 1700], [930, 1920], [1080, 1920]], "#555"); return s; }
  const down = v.pitch > 0, hor = v.cy - v.F * Math.tan(v.pitch * Math.PI / 180), h0 = name === "UNDER" ? -57 : 0;
  if (name === "SHAFT") { s = `<rect width="1080" height="1920" fill="#111"/>`; for (let i = 0; i < 12; i++) { const z = -200 * Math.pow(1.45, i); s += poly(cam.poly(ring(700, z)), `rgb(${130 - i * 10},${130 - i * 10},${140 - i * 10})`); } return s; }
  if (v.pitch < 89) { s += `<rect y="${n(Math.min(1920, hor))}" width="1080" height="${n(Math.max(0, 1920 - hor))}" fill="${name === "UNDER" ? "#444" : "#9fb0b0"}"/>`; const w = cam.project([LP.WINDOW[0], LP.WINDOW[1], 0]); if (cam.depth(LP.WINDOW) > 0) s += `<rect x="${n(w.x - 60)}" y="${n(hor - 40)}" width="120" height="40" fill="#333"/><rect x="${n(w.x - 8)}" y="${n(hor - 25)}" width="16" height="16" fill="#fc6"/>`; }
  else s = `<rect width="1080" height="1920" fill="#9fb0b0"/>`;
  s += poly(cam.poly(ring(840, h0)), "#c4d0cc") + poly(cam.poly(ring(800, h0)), "#e8ead8") + poly(cam.poly(ring(700, h0)), "#1a1a22");
  if (name === "UNDER") s += poly([[0, 0], [1080, 0], [1080, 560], [0, 560]], "#b8c8c8", 0.6);
  return s;
}
const KEYS = { SPLIT: "key-I1.jpg", SHAFT: "key-I7.jpg", FLAT: "key-I8.jpg" };
export const NAMES = Object.keys(LP.VIEWS);
if (cmd === "grey") {
  const cells = []; for (const v of NAMES) { LU.resetIds(); LU.mood("lantern"); cells.push({ label: `${v} (${LP.VIEWS[v].shots})`, body: LU.defs() + grey(v) + standins(v, LP.camera(v)) + `<rect y="200" width="1080" height="440" fill="none" stroke="#f55" stroke-width="3" stroke-dasharray="12 12"/>` }); if (KEYS[v]) cells.push({ label: `key ${KEYS[v]}`, jpg: REF + KEYS[v] }); }
  await sheet(arg("--sheet", "seaA-grey.jpg"), cells, 5, 236, 420);
}
// ---- full finish
LP.setBreath([{ out: [0.2, 6.1], in: [7.1, 11.7] }, { out: [32.9, 40.1], in: [41.3, 47.5] }, { out: [51.5, 59.5], in: [62.3, 66.9] }, { in: [78, 82] }]);   // STORY.md, posted s
const MOOD = { SPLIT: "lantern", UNDER: "threat", LINE: "lantern", "BOAT-A": "lantern", "BOAT-B": "lantern", "BOAT-S": "threat", HIGH: "threat", RIM: "threat", SHAFT: "deep", FLAT: "milk", "FLAT-E": "milk", CLEAR: "milk" };
const T0 = { SPLIT: 0, UNDER: 26, LINE: 1.9, "BOAT-A": 16, "BOAT-B": 22, "BOAT-S": 30, HIGH: 13.5, RIM: 43.4, SHAFT: 46, FLAT: 50, "FLAT-E": 50.5, CLEAR: 56 };
const kb = (S) => Math.round((S.back + S.water + S.mid + S.front + S.light).length / 1024);
export function full(name, t = T0[name], o = {}) {
  LU.resetIds(); const S = SEA.sea(name, t, { mood: MOOD[name], ...o.sea }), L = S.breath.level; let people = "";
  if (o.people) {
    const st = standins(name, S.cam, L), A = S.at;
    if (name === "SPLIT") people = SEA.split(st, "", t, { sea: S });
    else if (name === "FLAT") people = SEA.cut(S, man("papa", A.HOLD, { dir: -1 }), { x0: A.HOLD.x - 60, x1: A.HOLD.x + 60, p: LP.PLACES.HOLD, t }) + SEA.cut(S, man("boy", A.BOY, { act: "reach" }), { x0: A.BOY.x - 50, x1: A.BOY.x + 50, p: [1080, 20], t });
    else if (/^BOAT-S|LINE/.test(name)) people = SEA.cut(S, st, { x0: 0, x1: 1080, kind: "hull", h: 50, t }); else people = st;
  }
  return { S, kb: kb(S), body: LU.defs() + S.back + S.water + S.mid + people + S.front + `<g style="mix-blend-mode:screen">${S.light}</g>` + LU.grade() + LU.vignette() + LU.grain(1) };
}
const lum = (png) => { const f = `${tmpdir()}/lu-sea-${process.pid}.png`; writeFileSync(f, png); return execFileSync("python3", ["-c", "import sys;from PIL import Image as I;g=I.open(sys.argv[1]).convert('L');h=g.histogram();n=sum(h);print('mean %.0f%% dark %.0f%%'%(sum(i*c for i,c in enumerate(h))/n/2.55,sum(h[:40])/n*100))", f]).toString().trim(); };
const P1 = has("--people");
if (cmd === "views") {
  const cells = []; for (const v of (arg("--only", "") || NAMES.join()).split(",")) { const f = full(v, +arg("--t", T0[v]), { people: P1 }), l = lum(await still(f.body, 270, 480)); console.log(v.padEnd(8), `${f.kb} KB`, l); cells.push({ label: `${v} ${MOOD[v]} ${f.kb} KB ${l}`, body: f.body }); if (KEYS[v]) cells.push({ label: `key ${KEYS[v]}`, jpg: REF + KEYS[v] }); }
  await sheet(arg("--sheet", "seaB.jpg"), cells, +arg("--cols", 5), +arg("--tw", 236), Math.round(+arg("--tw", 236) * 16 / 9));
} else if (cmd === "alive") {   // is the water moving everywhere? share of pixels that change in 0.5 s, worst 270 px square of the water
  for (const v of NAMES) { const a = `${tmpdir()}/lu-a.png`, b = `${tmpdir()}/lu-b.png`; writeFileSync(a, await still(full(v).body, 540, 960)); writeFileSync(b, await still(full(v, T0[v] + 0.5).body, 540, 960)); const cam = LP.camera(v), y0 = LP.VIEWS[v].flat ? 980 : LP.VIEWS[v].pitch < 60 && LP.VIEWS[v].pitch > 0 ? cam.v.cy - cam.v.F * Math.tan(cam.v.pitch * Math.PI / 180) : 0;
    console.log(v.padEnd(8), execFileSync("python3", ["-c", "import sys;from PIL import Image as I,ImageChops as K;a,b=[I.open(x).convert('L') for x in sys.argv[1:3]];d=K.difference(a,b).point(lambda v:255 if v>5 else 0);y0=max(0,int(float(sys.argv[3])/2));r=[]\nfor y in range(y0,960-100,135):\n  for x in range(0,540,135):\n    h=d.crop((x,y,x+135,min(960,y+135))).histogram();r.append((round(h[255]/sum(h)*100,1),x*2,y*2))\nprint('worst',sorted(r)[:3],'mean',round(sum(q[0] for q in r)/len(r),1))", a, b, String(y0)]).toString().trim()); }
} else if (cmd === "breath") {   // 8 fps: the end of the out, the hold, the in
  const cells = []; for (const [v, o1, i0, y] of [["SPLIT", 6.1, 7.1, 700], ["BOAT-S", 6.1, 7.1, 640], ["FLAT", 59.5, 62.3, 420]]) { const ts = [o1 - 5.7, o1 - 5.45, o1 - 4.6, o1 - 1, o1 - 0.875, i0 - 0.25, i0 + 0.125, i0 + 0.25, i0 + 0.375, i0 + 0.75, i0 + 1.5, i0 + 1.625]; for (const t of ts) { const b = LP.breath(t); cells.push({ label: `${v} t ${t.toFixed(2)} ${b.phase} swell ${b.swell.toFixed(1)} ring ${b.ring.toFixed(1)}`, body: full(v, t, { people: v !== "FLAT" }).body, vb: `0 ${y} 1080 1080` }); } }
  await sheet(arg("--sheet", "seaC.jpg"), cells, 6, 196, 184);
} else if (cmd === "fixD") {
  const cells = [], add = async (label, v, t, sea, people = true) => { const f = full(v, t, { people, sea }); cells.push({ label: `${label} ${f.kb} KB ${lum(await still(f.body, 270, 480))}`, body: f.body }); }, key = (k) => cells.push({ label: k, jpg: REF + k }), D = arg("--before", "");
  await add("FLAT milk", "FLAT", 50); await add("FLAT-E milk", "FLAT-E", 50.5); await add("CLEAR milk", "CLEAR", 56); key("key-I8.jpg"); await add("FLAT empty (36)", "FLAT", 86, { mood: ["empty", "milk", 0.3] }); await add("SPLIT empty (37)", "SPLIT", 89, { mood: ["empty", "threat", 0.2], shelf: 1 }, false);
  for (const d of [0.1, 0.5, 0.9]) await add(`SHAFT d ${d}`, "SHAFT", 53, { d }, false); key("key-I7.jpg"); await add("LINE", "LINE", 6.2); await add("BOAT-S threat", "BOAT-S", 30);
  if (D) for (const v of ["FLAT", "FLAT-E", "CLEAR", "SHAFT", "empty", "BOAT-S"]) cells.push({ label: `BEFORE ${v}`, jpg: `${D}/${v}.png` });
  await sheet(arg("--sheet", "fixD-sea.jpg"), cells, 6, 198, 352);
} else if (cmd === "one") { const f = full(process.argv[3], +(process.argv[4] ?? 0), { people: P1, sea: JSON.parse(arg("--o", "{}")) }); writeFileSync(process.argv[5], await still(f.body, 1080, 1920)); console.log(f.kb, "KB"); }
if (browser) await browser.close();
