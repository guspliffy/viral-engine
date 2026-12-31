// La Lechuza, new version: E's PROOF of the yard and the lane. No people: plain ovals at LP.VIEWS size.
// ============================== USAGE ==============================
//   node tools/svg2d/lib/legend-lz-yard-proof.mjs grey | keys | views | lane | motion | tiles 'WALL:warm:{"doorLight":1}:0.6' ... [--out dir] [--w tile px]
//   frame(view, mood, t, o) -> { svg, set } = a whole 1080 x 1920 frame in the right draw order (o.ovals false = set only). Prints size (KB) and mean luminance of every tile.
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { readFileSync, mkdirSync } from "node:fs";
import * as LZ from "./legend-lz-look.mjs";
import * as LP from "./legend-lz-plan.mjs";
import * as YD from "./legend-lz-yard.mjs";
const LN = await import("./legend-lz-lane.mjs").catch((e) => { if (e.code !== "ERR_MODULE_NOT_FOUND") throw e; return null; });
const f = (v) => Math.round(v * 10) / 10;
const REF = "/home/user/viral-engine/storyboards/series/legend/lechuza-redo/design/ref/", OUT0 = "/mnt/project-files/videos/folklore-legend/lechuza-redo/sheets";
export const svgRoot = (body, w = 1080, h = 1920) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${body}</svg>`;
const COL = { owl: "#4a2c3c", luz: "#ead6bc", gma: "#1f5a4a", nico: "#f6e6d2" }, SKIN = { owl: "#cdb8c0", luz: "#dc8c52", gma: "#c98055", nico: "#dc8c52" };
const sitting = { WALL: ["luz", "nico"], SHEETS: ["nico"], CATCH: ["luz"] };
export function stand(view, who = null, a = 0.9) {      // head oval (0.8 x 1 hh) + a plain body of the true length
  const q = LP.VIEWS[view].heads; let s = "";
  for (const w of who ?? Object.keys(q)) { const h = q[w]; if (!h) continue; const k = h.k, up = h.roll === 180, wide = w === "owl" ? 1.15 : 0.82, len = w === "owl" ? 3 : (sitting[view] ?? []).includes(w) ? 1.9 : { luz: 5.1, gma: 5.7, nico: 3.5 }[w], g = up ? -1 : 1, y0 = h.y + g * 0.42 * k, y1 = h.y + g * len * k;
    s += `<g opacity="${a}"><path d="M${f(h.x - wide * k * 0.6)},${f(y0 + g * k * 0.35)}Q${f(h.x)},${f(y0 - g * k * 0.1)} ${f(h.x + wide * k * 0.6)},${f(y0 + g * k * 0.35)}L${f(h.x + wide * k)},${f(y1)}H${f(h.x - wide * k)}Z" fill="${COL[w]}" stroke="#15101f" stroke-width="5"/><ellipse cx="${h.x}" cy="${h.y}" rx="${f(0.4 * k)}" ry="${f(0.5 * k)}" fill="${SKIN[w]}" stroke="#15101f" stroke-width="5"/></g>`; }
  return s;
}
export function grey(view) {      // the plan's numbers as boxes
  const V = LP.VIEWS[view], R = (x0, y0, x1, y1, c) => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${c}" stroke="#222" stroke-width="4"/>`; let s = R(0, 0, 1080, 1920, "#8d8db0") + (V.moon ? `<circle cx="${V.moon.x}" cy="${V.moon.y}" r="${V.moon.r}" fill="#eee"/>` : "") + R(-9, V.ground, 1090, 1930, "#77709a");
  if (V.door) s += R(V.door.x0, V.door.y0, V.door.x1, V.door.y1, "#e8a050"); if (V.sheet) s += R(V.sheet.edge, V.sheet.y0, 1090, V.sheet.y1, "#e8dcd8"); if (V.window) s += R(V.window.x0, V.window.y0, V.window.x1, V.window.y1, "#3a9a94") + R(-9, V.tiles?.y0 ?? 0, 420, V.tiles?.y1 ?? 0, "#ccd"); if (V.latch) s += R(V.latch.x - 90, V.latch.y - 25, V.latch.x + 70, V.latch.y + 25, "#533");
  for (const b of [V.bumpL, V.bumpR]) if (b) s += `<circle cx="${b.x}" cy="${b.y}" r="110" fill="none" stroke="#fff" stroke-width="6"/>`;
  return svgRoot(s + stand(view, ["gma", "owl"].filter((w) => V.heads[w]), 0.8) + stand(view, ["luz", "nico"].filter((w) => V.heads[w]), 0.8) + R(60, V.capY - 100, 1020, V.capY + 100, "none"));
}
export function frame(view, mood = "threat", t = 0.6, o = {}) {
  LZ.resetIds(); LZ.mood(...[].concat(mood)); const lane = LP.VIEWS[view].set === "lane", S = lane ? LN.lane(view, t, o) : YD.yard(view, t, o), on = o.ovals !== false, h = LP.VIEWS[view].heads, st = (w) => (on ? shade(w.filter((q) => h[q] && h[q].k < 400 && h[q].roll !== 180)) + stand(view, w.filter((q) => h[q])) : "");
  const shade = (w) => (lane ? "" : w.map((q) => { const p = h[q], y = p.y + p.k * ({ owl: 3, luz: 5.1, gma: 5.7, nico: 1.9 }[q]); return y < 1900 && y > 900 && !/ROOF|FLY|LEFT|WALLTOP/.test(view) ? YD.castShadow({ x: p.x, y, rx: p.k * (q === "owl" ? 1 : 0.7) }, view) : ""; }).join(""));
  const far = view === "FRONT" ? ["owl"] : ["gma", "owl"], near = view === "FRONT" ? ["gma", "luz"] : ["luz", "nico"];
  return { set: S, svg: svgRoot(LZ.defs() + S.back + st(far) + (S.mid ?? "") + st(near) + S.front + S.light + LZ.grade() + LZ.vignette() + LZ.grain(3)) };
}
const uri = (p) => `data:image/jpeg;base64,${readFileSync(p).toString("base64")}`;
export async function sheetOut(T, file, { cols = 4, tw = 290, lab = 20 } = {}) {
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(), H = Math.round(tw * 16 / 9), shots = [];
  for (const t of T) { if (t.img) { shots.push(uri(t.img)); continue; } const pg = await br.newPage({ viewport: { width: tw, height: H } }); await pg.setContent(`<body style="margin:0;background:#222">${t.svg.replace(/width="\d+" height="\d+">/, `width="${tw}" height="${H}">`)}</body>`); shots.push("data:image/png;base64," + (await pg.screenshot()).toString("base64")); await pg.close(); t.kb = Math.round(t.svg.length / 1024); }
  const rows = Math.ceil(T.length / cols), pg = await br.newPage({ viewport: { width: cols * (tw + 6) + 6, height: rows * (H + lab + 6) + 6 } }), X = (i) => 6 + (i % cols) * (tw + 6), Y = (i) => 6 + Math.floor(i / cols) * (H + lab + 6);
  await pg.setContent(`<body style="margin:0;background:#222">` + T.map((t, i) => `<img src="${shots[i]}" style="position:absolute;left:${X(i)}px;top:${Y(i)}px;width:${tw}px;height:${H}px;object-fit:cover"><div style="position:absolute;left:${X(i)}px;top:${Y(i) + H}px;font:13px sans-serif;color:#ddd">${t.label}${t.kb ? ` ${t.kb} KB` : ""}</div>`).join("") + `</body>`); await pg.waitForLoadState("load");
  const lum = await pg.evaluate(async () => Promise.all([...document.images].map(async (im) => { await im.decode(); const c = document.createElement("canvas"); c.width = 108; c.height = 192; const x = c.getContext("2d"); x.drawImage(im, 0, 0, 108, 192); const d = x.getImageData(0, 0, 108, 192).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]; return s / d.length * 4 / 2.55; })));
  T.forEach((t, i) => console.log(`${t.label.padEnd(30)} mean ${lum[i].toFixed(0)} %  ${t.kb ? t.kb + " KB" : ""}`)); mkdirSync(file.replace(/\/[^/]*$/, ""), { recursive: true }); await pg.screenshot({ path: file, type: "jpeg", quality: 86 }); await br.close(); console.log(file);
}
const T = (v, mood, label, o = {}, t = 0.6) => ({ label, svg: frame(v, mood, t, o).svg }), KEY = (k) => ({ img: `${REF}key-${k}.jpg`, label: `key ${k}` });
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const a = process.argv.slice(2), cmd = a[0], opt = (n, d) => { const i = a.indexOf(n); return i > 0 ? a[i + 1] : d; }, OUT = opt("--out", OUT0);
  if (cmd === "grey") await sheetOut([["SHEETS", "I3"], ["FRONT", "I4"], ["WALL", "I6"], ["NEIGH", "I8"]].flatMap(([v, k]) => [{ label: v, svg: grey(v) }, KEY(k)]), OUT + "/yard-grey.jpg", { cols: 8, tw: 143 });
  const SH = `<g fill="#6a4a3a"><path d="M150 1075V960H165V985Q265 900 365 985V960H380V1075H360L350 1040H180L170 1075Z"/><path d="M400 940Q330 860 262 800L232 790L250 778L225 762L262 768L240 742L290 768Q350 840 400 900Z"/></g>`;      // a stand-in for C's neighbourShadow
  if (cmd === "lane") await sheetOut([T("NEIGH", "lane", "NEIGH", { shadow: SH }), KEY("I8"), T("NEIGH", "lane", "NEIGH set", { shadow: SH, ovals: false, latch: 1, crack: 1 }), T("ACROSS", "lane", "ACROSS dark", { lit: 0 }), T("ACROSS", "lane", "ACROSS lit", { lit: 1 }), T("ACROSS", "lane", "ACROSS slit .3", { lit: 0, ourSlit: 0.3 }), T("OURS", "lane", "OURS leaf 1", {}), T("OURS", "lane", "OURS leaf .25", { leaf: 0.25, ovals: false })], OUT + "/lane-views.jpg", { cols: 4, tw: 290 });
  const OW = `<path d="M560 1500L540 1000Q470 700 520 420Q560 250 640 360Q690 430 700 500Q760 440 820 500Q840 420 890 350Q980 250 1010 430Q1050 720 980 1010L960 1500Z" fill="#7a4038"/>`;      // a stand-in for her shadow (16)
  if (cmd === "keys") await sheetOut([T("SHEETS", "moon", "SHEETS", { ovals: false }), KEY("I3"), T("FRONT", "threat", "FRONT", { ovals: false }), KEY("I4"), T("WALL", "threat", "WALL", { ovals: false }), KEY("I6")], OUT + "/yard-keys.jpg", { cols: 6, tw: 192 });
  if (cmd === "motion") { const L0 = [], N = 8; for (let i = 0; i < N; i++) L0.push(T("SHEETS", "moon", `calm ${i}/12`, { ovals: false }, 1 + i / 4)); for (let i = 0; i < N; i++) L0.push(T("SHEETS", "moon", `gust ${i}/12`, { ovals: false, gust: Math.sin(Math.PI * i / 8) }, 3 + i / 12)); for (let i = 0; i < N; i++) L0.push(T("FLY2", "threat", `tear ${i}/12`, { ovals: false, sheetTear: i / 7, gust: 0.4 }, 5 + i / 12)); for (let i = 0; i < 8; i++) L0.push(T("WALL", "warm", `16: light ${(i / 7).toFixed(1)}`, { ovals: false, sheetEdge: 340, doorLight: i / 7, shadow: `<g transform="translate(0 ${900 - i * 130})">${OW}</g>` }, 1 + i / 3)); await sheetOut(L0, OUT + "/sheet-motion.jpg", { cols: 8, tw: 143, lab: 16 }); }
  const MD = { SHEETS: "moon", JUMP: "threat", SOCK: "threat", LCLOSE: "warm", FAR: "cold", BREATH: "cold", WALLTOP: "cold" };
  if (cmd === "views") await sheetOut(["JUMP", "SOCK", "ROOF", "KNOT", "CLAW", "FLY1", "FLY2", "FLY3", "CATCH", "LEFTW", "RIGHTW", "FEATH", "LCLOSE", "FAR", "BREATH", "WALLTOP"].map((v) => T(v, MD[v] ?? "threat", `${v} ${MD[v] ?? "threat"}`, { ovals: !a.includes("--set"), ...(v === "FLY2" ? { sheetTear: 0.7, gust: 0.3 } : v === "CLAW" ? { claw: 0.5 } : v === "WALLTOP" ? { window: 1 } : {}) })), OUT + "/yard-views.jpg", { cols: 8, tw: 143 });
  if (cmd === "tiles") { const q = a.slice(1).filter((z) => /^[A-Z0-9]+:/.test(z) || /^I\d$/.test(z)), tw = +opt("--w", Math.min(560, Math.floor(1190 / q.length) - 6)); await sheetOut(q.map((z) => { if (/^I\d$/.test(z)) return KEY(z); const m = z.match(/^([A-Z0-9]+):([a-z]*)(?::(\{.*\}))?(?::([\d.]+))?$/); return T(m[1], m[2] || "threat", `${m[1]} ${m[2]} ${m[4] ?? ""}`, ((q) => ({ ...q, shadow: q.shadow === 1 ? (m[1] === "NEIGH" ? SH : OW) : q.shadow }))(JSON.parse(m[3] ?? "{}")), +(m[4] ?? 0.6)); }), OUT + "/yard-tiles.jpg", { cols: Math.min(q.length, Math.floor(1200 / (tw + 6))), tw }); }
}
