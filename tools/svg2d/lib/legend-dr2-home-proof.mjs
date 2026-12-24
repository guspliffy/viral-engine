// Proof sheets of the home and the props. node tools/svg2d/lib/legend-dr2-home-proof.mjs grey|views|props|light|one <VIEW> [mood] [json]   -> svg files in out/s3/ (then node out/shot.cjs in.svg out.jpg w h scale)
import fs from "node:fs";
import * as DR from "./legend-dr2-look.mjs";
import * as DO from "./legend-dr2-home.mjs";
import * as DX from "./legend-dr2-props.mjs";
const OUT = new URL("../../../out/s3/", import.meta.url).pathname; fs.mkdirSync(OUT, { recursive: true });
const MOOD = { TABLE: "home", WINDOW: "home", DOOR: "home", STRAW: "straw", NIGHTWIN: "straw", STRAWM: "morn" };
const head = ([x, y, k], c, body = 1) => (body ? `<path d="M${x - k * 0.78},${y + k * 2.4}C${x - k * 0.8},${y + k * 0.9} ${x - k * 0.5},${y + k * 0.62} ${x},${y + k * 0.58}C${x + k * 0.5},${y + k * 0.62} ${x + k * 0.8},${y + k * 0.9} ${x + k * 0.78},${y + k * 2.4}Z" fill="${c}" stroke="#100d1c" stroke-width="${k * 0.026}"/>` : "") + `<ellipse cx="${x}" cy="${y}" rx="${k * 0.42}" ry="${k * 0.5}" fill="#e8b48c" stroke="#100d1c" stroke-width="${k * 0.026}"/>`;
export function frame(view, t = 0, o = {}, mood = MOOD[view], ppl = true) {
  DR.mood(mood); const R = DO.home(view, t, o), P = R.people, C = { gran: DR.M.shawl, ola: DR.M.jump, liv: DR.M.coat }, h = (w, b) => (ppl && P[w] ? head(P[w], C[w], b) : ""); let s;
  if (view === "STRAW") s = R.back + h("ola") + R.mid + h("liv", 0) + R.front; else if (view === "STRAWM") s = R.back + h("liv") + R.mid + h("ola") + R.front; else if (view === "NIGHTWIN") { const c = DO.nightCandle(t, { x: 640, y: 1190, h: 170 }); s = R.back + h("ola") + R.mid + h("gran") + (ppl ? c.svg : "") + R.front + (ppl ? c.light : ""); } else s = R.back + h("liv") + R.mid + h("ola") + h("gran") + R.front;
  return DR.defs() + s + R.light + DR.grade() + DR.vignette() + DR.grain(7);
}
const sheet = (cells, cols, name) => { const rows = Math.ceil(cells.length / cols); const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${cols * 1100} ${rows * 1940}" width="${cols * 1100}" height="${rows * 1940}"><rect width="100%" height="100%" fill="#111"/>` + cells.map((c, i) => `<svg x="${(i % cols) * 1100 + 10}" y="${Math.floor(i / cols) * 1940 + 10}" width="1080" height="1920" viewBox="0 0 1080 1920">${c}</svg>`).join("") + "</svg>"; fs.writeFileSync(OUT + name + ".svg", s); console.log(name, cols * 1100, rows * 1940, Math.round(s.length / 1024) + " KB"); };
const [, , what = "views", a1, a2, a3] = process.argv; DR.resetIds();
if (what === "grey") sheet(DO.VIEW_NAMES.map((v) => frame(v, 0, { grey: true }, MOOD[v], false)), 3, "home-grey");
if (what === "views") sheet(DO.VIEW_NAMES.map((v) => { const f = frame(v, 1.2); console.log(v, Math.round(f.length / 1024) + " KB"); return f; }), 3, "home-views");
if (what === "one") { const f = frame(a1, 1.2, a3 ? JSON.parse(a3) : {}, a2 && a2 !== "-" ? a2 : MOOD[a1], !(a3 && JSON.parse(a3).empty)); fs.writeFileSync(OUT + a1 + ".svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${f}</svg>`); console.log(a1, Math.round(f.length / 1024) + " KB"); }
if (what === "light") sheet([frame("TABLE", 1.2, { blink: 1 }), frame("STRAW", 1.2, { tock: 0 }), frame("STRAW", 1.2, { tock: 1 }), frame("STRAWM", 1.2)], 4, "home-light");
if (what === "props") {
  DR.mood("home"); let s = `<rect width="1200" height="1500" fill="${DR.mix(DR.M.log, DR.M.logD, 0.6)}"/>`; const add = (b) => { s += b.svg + (b.steam ?? ""); }, tx = (x, y, q) => { s += `<text x="${x}" y="${y}" font-size="19" fill="#fff" font-family="sans-serif">${q}</text>`; };
  [["side", 1, 0, "side full"], ["above", 1, 0, "above full"], ["below", 1, 0, "below"], ["side", 0, 18, "side empty tilt 18"], ["above", 0, 0, "above empty"]].forEach(([seen, full, tilt, q], i) => { add(DX.bowl({ x: 125 + i * 237, y: 200, m: 850, t: 1, seen, full, tilt, steam: full, steamCol: i === 2 ? DR.E.sea : undefined })); tx(60 + i * 237, 300, q); });
  { let b = ""; for (const u of [0.1, 0.25, 0.42]) { const p = DX.porridge({ from: [90, 600], to: [560, 440], m: 760, u, t: 1 }); b += p.steam + p.svg; } s += b; tx(70, 650, "porridge u .10 .25 .42"); [0.53, 0.62, 0.78, 1].forEach((u, i) => { const p = DX.porridge({ from: [0, 700], to: [560 + i * 175, 480], m: 480, u, t: 1 }); s += p.svg + p.steam; tx(530 + i * 175, 690, "u " + u); }); }
  add(DX.spoon({ x: 100, y: 830, m: 1100, ang: -18, load: 1 })); add(DX.spoon({ x: 330, y: 800, m: 1100, ang: 24 })); add(DX.blob({ x: 590, y: 850, m: 1300, t: 1 })); s += DX.coatHook({ x: 830, y: 790, m: 560 }).svg + DX.coatHook({ x: 1050, y: 790, m: 560, coat: 1 }).svg; tx(60, 920, "spoon, blob"); tx(730, 1150, "coatHook empty / coat 1");
  DR.mood("morn"); s += `<rect y="1170" width="1200" height="330" fill="${DR.M.snow}"/>`; const a = DX.sledge({ x: 210, y: 1430, m: 300 }), c = DX.sledge({ cam: { x: 0, z: 0, h: 1.1, head: 0, f: 900, hy: 1060, cx: 620 }, x: 0, z: 2.9, yaw: 20 }); s += a.back + a.front + c.back + c.front; tx(40, 1210, "sledge"); DR.mood("straw"); s += `<rect x="860" y="1190" width="320" height="290" fill="${DR.M.pane}"/>` + DX.farLight({ x: 940, y: 1330, r: 9, t: 1 }) + DX.farLight({ x: 1090, y: 1330, r: 9, t: 1, hit: 1 }); tx(880, 1460, "farLight hit 0 / 1");
  fs.writeFileSync(OUT + "home-props.svg", `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 1500">${s}</svg>`);
}
