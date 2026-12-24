// After you: E's PROOF of Mio's house. node tools/svg2d/lib/legend-bt-house-proof.mjs door | grey | cut | views [bare] | rooms | motion | one <house|room> VIEW '{opts}' [--out dir]   (each its own process: run them side by side)
import { createRequire } from "node:module";
import { mkdirSync, readFileSync } from "node:fs";
import * as BT from "./legend-bt-look.mjs";
import * as BP from "./legend-bt-plan.mjs";
import { door } from "./legend-bt-house-kit.mjs";
const OUT = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : "/tmp/E", KEY = new URL("../../../storyboards/series/legend/betobeto/design/ref/key-I8-v1.jpg", import.meta.url);
const HS = await import("./legend-bt-house.mjs").catch((e) => (console.log("house:", e.message), {})), RM = await import("./legend-bt-room.mjs").catch((e) => (console.log("room:", e.message), {}));
// tile = { label, mood, box: [x, y, w, h] of the screen, draw: () => svg, img }
export async function sheet(T, file, { cols = 4, tw = 280 } = {}) {
  const { chromium } = createRequire(import.meta.url)("playwright"), br = await chromium.launch(); mkdirSync(OUT, { recursive: true }); let html = "", X = 0, Y = 0, rowH = 0, c = 0; const Wd = cols * (tw + 6) + 6;
  T.forEach((q, i) => { BT.resetIds(); BT.mood(...[q.mood ?? "door"].flat()); const [x, y, w, h] = q.box ?? [0, 0, 1080, 1920], H = Math.round(tw * h / w), id = "z" + i + "_"; let kb = "", inner;
    if (q.img) inner = `<img src="data:image/jpeg;base64,${readFileSync(q.img).toString("base64")}" width="${tw}" height="${H}" style="display:block">`;
    else { const body = q.draw(); kb = Math.round(body.length / 1024) + " KB"; inner = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${tw}" height="${H}" style="display:block;background:#555">${(BT.defs() + body).replace(/\bbt([a-z]*\d+)\b/g, `${id}$1`)}</svg>`; }
    html += `<div style="position:absolute;left:${6 + X * (tw + 6)}px;top:${Y}px">${inner}<div style="font:12px sans-serif;color:#ddd">${q.label} ${kb}</div></div>`; console.log(q.label, kb); rowH = Math.max(rowH, H + 20); if (++c % cols === 0) { X = 0; Y += rowH; rowH = 0; } else X++; });
  const pg = await br.newPage({ viewport: { width: Wd, height: Math.ceil(Y + rowH) } }); await pg.setContent(`<body style="margin:0;background:#222">${html}</body>`); await pg.screenshot({ path: `${OUT}/${file}`, type: "jpeg", quality: 88 }); await br.close(); console.log(`${OUT}/${file}`, Wd, Math.ceil(Y + rowH));
}
// ovals at BP's head numbers, + a rough body so that the size reads
const COL = { thing: "#9fc4dc", mio: "#b3303c", taro: "#247a70", man: "#927660" };
export const heads = (v, only) => Object.entries(BP.VIEWS[v].heads).filter(([w]) => !only || only.includes(w)).map(([w, h]) => `<g fill="${COL[w]}" opacity=".62" stroke="#12122a" stroke-width="4"><path d="M${h.x - h.k * 0.5},${h.y + h.k * 2.6}l${h.k * 0.08},${-h.k * 1.9}q${h.k * 0.42},${-h.k * 0.4} ${h.k * 0.84},0l${h.k * 0.08},${h.k * 1.9}z" opacity=".55"/><ellipse cx="${h.x}" cy="${h.y}" rx="${h.k * 0.41}" ry="${h.k * 0.5}"/></g>`).join("");
const fin = (l) => l + BT.grade() + BT.vignette();
export const H = (v, t = 0.6, o = {}, who) => { const s = HS.house(v, t, o); return s.back + s.mid + (who === false ? "" : heads(v, who)) + s.front + fin(s.light); };
export const I = (v, t = 0.6, o = {}, who) => { const s = RM.room(v, t, o); return s.back + s.mid + (who === false ? "" : heads(v, who)) + s.front + fin(s.light); };
const D = (o) => { const d = door({ x0: 100, y0: 100, x1: 544, y1: 1120, t: 0.2, ...o }); return d.leaf + d.bolt; }, db = [40, 40, 564, 1140];
const LASTOUT = `<g stroke="#12122a" stroke-width="4"><path d="M470,760l14,-70l24,-18l30,2l26,22l10,66l-8,110l-86,0z" fill="#8c2a44"/><path d="M490,640l10,-34l28,-12l24,14l8,36l-14,26l-40,2z" fill="#1d1a30"/><path d="M482,668l74,-6l6,22l40,40l-8,30l-46,-46l-64,-10z" fill="#e9ad2e"/></g>`;
const S = {
  views: () => sheet(["FRONTH", "GRAB", "BREAK", "MANF", "HOOKL", "HANDS", "OPEN", "SNOWF", "SHOUT", "THROUGH", "GOES"].map((v) => { const lamp = { HOOKL: 1, HANDS: 1, OPEN: 1, SHOUT: 1, THROUGH: 1 }[v]; return { label: v, draw: () => { const p = HS.house(v, 0).at("lamp"), th = BP.VIEWS[v].heads.taro, sh = v === "FRONTH" ? `<path d="M770,1190q-10,-90 20,-130q-60,-60 -40,-120l22,4q0,50 40,80q-10,-60 30,-62q40,2 30,62q44,-30 44,-84l22,0q12,70 -44,120q26,50 16,130z"/>` : ""; return H(v, 0.6, { shadow: sh, lamp: lamp && p ? { ...p, a: 1 } : undefined }, process.argv.includes("bare") ? false : undefined); } }; }), "house-views.jpg", { cols: 6, tw: 194 }),
  door: () => sheet([{ label: "out", box: db, draw: () => D({ view: "out" }) }, { label: "in, bolt 0", mood: "home", box: db, draw: () => D({ view: "in", bolt: 0 }) }, { label: "in, bolt 1", mood: "home", box: db, draw: () => D({ view: "in", bolt: 1, slide: 0.4 }) }, { label: "edge", mood: "half", box: [400, 340, 320, 1320], draw: () => { const d = BP.VIEWS.CUT.door; return door({ view: "edge", x0: d.x - 23, x1: d.x + 23, y0: d.y0, y1: d.y1 }).leaf; } }], "door.jpg", { cols: 4, tw: 290 }),
  grey: () => sheet([["H", "FRONTH"], ["H", "OPEN"], ["I", "BOLT"], ["I", "CUT"], ["key"], ["I", "LAST"]].map(([k, v]) => (k === "key" ? { label: "key-I8", img: KEY } : { label: v, mood: k === "I" ? (v === "CUT" ? "half" : "home") : "door", draw: () => (k === "I" ? I : H)(v, 0.6, v === "BOLT" ? { bolt: 1 } : {}) })), "house-grey.jpg", { cols: 6, tw: 192 }),
  cut: () => sheet([{ label: "key-I8", img: KEY }, { label: "CUT", mood: "half", draw: () => I("CUT", 0.6, {}) }], "house-cut.jpg", { cols: 2, tw: 590 }),
  rooms: () => sheet([["WINDOW", { wiped: 0 }], ["WINDOW", { wiped: 1, out: `<path d="M735,800l22,-6l16,14l2,26l-16,16l-22,-2l-12,-18z" fill="#ffcf7c" stroke="#12122a" stroke-width="3"/>` }], ["BOLT", { open: 0.6 }], ["BOLT", { bolt: 1, slide: 0.45 }], ["EYES", {}], ["LAST", { out: LASTOUT }]].map(([v, o]) => ({ label: v + " " + Object.keys(o), mood: "home", draw: () => I(v, 0.6, o) })), "room-views.jpg", { cols: 4, tw: 290 }),
  motion: () => { const T = [], c = (u) => Math.min(1, Math.max(0, u)), e = (u) => { u = c(u); return u * u * (3 - 2 * u); };
    for (let i = 0; i < 8; i++) { const t = i / 12; T.push({ label: `open ${i}`, box: [120, 200, 860, 1500], draw: () => H("SHOUT", t, { open: e(t / 0.5) * 1, lamp: { ...HS.house("SHOUT", 0).at("lamp"), a: 1 } }, false) }); }
    for (let i = 0; i < 8; i++) { const t = i / 12, sl = t - 0.17, b = c((t - 0.3) / 0.17), hop = t > 0.47 ? 0.08 * Math.sin(Math.PI * c((t - 0.47) / 0.1)) : 0; T.push({ label: `slam ${i}`, mood: "home", box: [-20, 60, 1080, 1400], draw: () => I("BOLT", t, { open: 1 - c(t / 0.17) ** 2, shake: sl > 0 ? 12 * Math.max(0, 1 - sl / 0.25) : 0, bolt: b * b - hop, slide: c((t - 0.2) / 0.45) }, false) }); }
    for (let i = 0; i < 8; i++) { const u = (i + 1) / 9; T.push({ label: `snowOff ${u.toFixed(2)}`, box: [240, 520, 840, 1080], draw: () => H("FRONTH", i / 12, { snowOff: u }, false) }); } return sheet(T, "door-motion.jpg", { cols: 8, tw: 144 }); },
};
export { S };
if (process.argv[1]?.endsWith("legend-bt-house-proof.mjs")) { const a = process.argv[2]; if (a === "one") { const [w, v, o] = process.argv.slice(3), q = o && !o.startsWith("--") ? JSON.parse(o) : {}, mood = q.mood ?? (w === "room" ? "home" : "door"); await sheet([{ label: v, mood, draw: () => (w === "room" ? I : H)(v, q.t ?? 0.6, q, q.who) }], `one-${v}.jpg`, { cols: 1, tw: q.tw ?? 540 }); } else await S[a](); }
