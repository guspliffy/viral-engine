// Proof sheets of S2 (outside, window, door, snow, props): node tools/svg2d/lib/legend-dg-outside-proof.mjs props|grey|views|snow|kb|all [outdir=/tmp/dg-s2] [VIEW,VIEW]
// writes outside-grey.jpg, outside-views.jpg, snow-strip.jpg, props.jpg (+ one 540 px jpg per view) into outdir; kb prints a table: view -> KB of the outside layers, mean luminance of the night side and the whole frame.
import * as LD from "./legend-dg-look.mjs"; import * as DW from "./legend-dg-world.mjs"; import * as OS from "./legend-dg-outside.mjs"; import * as DP from "./legend-dg-props.mjs";
import { createRequire } from "node:module"; const { chromium } = createRequire("/opt/node-tools/")("playwright"); import { execFileSync } from "node:child_process"; import fs from "node:fs";
const [, , what = "all", dir = "/tmp/dg-s2", only] = process.argv; fs.mkdirSync(dir, { recursive: true });
const { M, E, mix } = LD, OPEN = { PANE: 0, "WIN-OUT": 0, GLASS: 0, "YARD-RUN": 60, "DOOR-OUT": 100, "DOOR-IN": 100, "DOOR-IN-WIDE": 100, "DOOR-FACE": 100, YARD: 100, SWAP: 0, "PANE-KLARA": 0, "PANE-PALM": 0 };
const NAMES = ["PANE", "WIN-OUT", "GLASS", "YARD-RUN", "DOOR-OUT", "DOOR-IN", "DOOR-FACE", "YARD", "SWAP"];
const moodOf = (name) => { const s = Object.entries(DW.SHOT_VIEW).find(([, v]) => v === name); return s ? LD.SHOT_MOOD[s[0]] : 2; };
// one frame: returns { svg (whole), night (outside layers only), outsideBytes }
export function frame(name, t = 0, o = {}) {
  LD.resetIds(); LD.mood(o.mood ?? moodOf(name)); const v = DW.view(name), X = OS.ctx(v), open = o.open ?? OPEN[name] ?? 0, cut = v.cut || [], isEdge = Math.abs(v.C[0]) < 20 && cut.includes("front"), camOut = v.C[0] < -14, warm = mix(M.wall, E.lampPool, 0.3);
  const O = OS.outside(v, t, { doorOpen: open / 100 }), far = OS.snowfall(v, t, { layer: "far" }), near = OS.snowfall(v, t, { layer: "near", wind: 0.45 });
  const night = O.back + O.front + O.light + far + near; let mid = "";
  if (isEdge) { const lx = X.far(-90, 0).x; mid = `<rect x="${lx}" y="-10" width="${1100 - lx}" height="1940" fill="${warm}"/>` + (name === "SWAP" ? "" : OS.win(v, t, { frost: o.frost ?? 0 }).all); }
  else if (cut.includes("front")) mid = "";
  else if (camOut) { const h = OS.houseFront(v, t, { shutter: o.shutter ?? (name === "WIN-OUT" ? 0.55 : 0) }), D = OS.door(v, t, { open }), W = OS.win(v, t, { frost: o.frost ?? (name === "GLASS" || name === "WIN-OUT" ? 0.8 : 0) });
    mid = `<path d="${[h.at.holeWin, h.at.holeDoor].filter((q) => q.length > 2).map((q) => "M" + q.map((p) => p.map((z) => Math.round(z * 10) / 10).join(",")).join("L") + "Z").join("")}" fill="${warm}"/>` + (open > 0 ? D.leaf : "") + h.back + D.back + W.all + (open <= 0 ? D.leaf : "") + O.front + O.light + far + near; return done(O.back + mid, O.back + night, name, t, o); }
  else { const W = OS.win(v, t, { frost: o.frost ?? 0 }), D = OS.door(v, t, { open }), Wn = PL(), holes = Wn.map((q) => "M" + q.map((p) => p.map((z) => Math.round(z * 10) / 10).join(",")).join("L") + "Z").join("");
    mid = `<path fill-rule="evenodd" d="M-10,-10H1090V1930H-10Z${holes}" fill="${warm}"/>` + W.all + D.back + D.leaf; function PL() { const P = DW.PLAN, Q = (a, b, c, d) => X.poly([[0, a, c], [0, b, c], [0, b, d], [0, a, d]]); return [Q(P.WINDOW.y0, P.WINDOW.y1, P.WINDOW.h0, P.WINDOW.h1), Q(P.DOOR.y0, P.DOOR.y1, 0, P.DOOR.h)]; } }
  return done(O.back + O.front + O.light + far + mid + near, night, name, t, o);
}
function done(svg, night, name, t, o) { const w = o.w ?? 1080, vb = o.vb ?? "0 0 1080 1920"; const mk = (b) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${o.h ?? Math.round(w * 1920 / 1080)}">${LD.defs()}${b}</svg>`; const cs = LD.compact(svg); return { svg: mk(cs), night: mk(night), bytes: Buffer.byteLength(cs), name }; }
let br, pg; async function page(w, h) { br ??= await chromium.launch(); pg = await br.newPage({ viewport: { width: w, height: h } }); return pg; }
async function shot(cells, cols, cw, ch, out, gray = false) {
  const rows = Math.ceil(cells.length / cols), p = await page(cols * cw, rows * ch), png = out.replace(/jpg$/, "png");
  await p.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;width:${cols * cw}px;background:#111;${gray ? "filter:grayscale(1)" : ""}">${cells.map((s) => `<img width=${cw} height=${ch} src="data:image/svg+xml;base64,${Buffer.from(s).toString("base64")}">`).join("")}</body>`); await p.waitForTimeout(300); await p.screenshot({ path: png }); await p.close();
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", png, "-vf", "scale='min(1200,iw)':-1", "-q:v", "3", out]); fs.unlinkSync(png);
}
const luma = (svg, w = 270) => { const png = `${dir}/_l.png`; return (async () => { const p = await page(w, Math.round(w * 16 / 9)); await p.setContent(`<body style="margin:0">${svg.replace(/width="\d+" height="\d+"/, `width="${w}" height="${Math.round(w * 16 / 9)}"`)}</body>`); await p.screenshot({ path: png }); await p.close(); const raw = execFileSync("ffmpeg", ["-v", "error", "-i", png, "-vf", "scale=1:1", "-pix_fmt", "gray", "-f", "rawvideo", "-"]); return raw[0] / 255; })(); };
import * as HD from "./folklore/cast/dg-hands.mjs";
const L = only ? only.split(",") : NAMES;
if (what === "props" || what === "all") {
  LD.resetIds(); LD.mood(3); const c = [], K = (len) => 340 / len, cell = (inner, bg = M.wall) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400">${LD.defs()}<rect width="400" height="400" fill="${bg}"/>${inner}</svg>`;
  c.push(cell(DP.spoon({ x: 200, y: 200, k: 19, ang: 18 }).svg)); c.push(cell(DP.bowl({ x: 200, y: 290, k: 25, fill: 0.8 }).svg + DP.spoon({ x: 232, y: 185, k: 17, ang: 42 }).svg));
  c.push(cell(DP.bread({ x: 200, y: 290, k: 11.5, cut: 0.45 }).svg)); c.push(cell(DP.bread({ x: 200, y: 290, k: 11.5, cut: 0.95 }).svg));
  c.push(cell(DP.bowl({ x: 120, y: 340, k: 17, fill: 0.5 }).svg + DP.jug({ x: 270, y: 120, k: 13, pour: 0.85, to: 330 }).svg));
  c.push(cell(DP.basket({ x: 200, y: 380, k: 8.2, snow: 1 }).svg, mix(M.snow, M.snowS, 0.4)));
  c.push(cell(DP.matchbox({ x: 120, y: 280, k: 36, open: 0.8 }).svg + DP.match({ x: 270, y: 240, k: 60, lit: 1, burn: 0.3, t: 0.4 }).svg));
  c.push(cell(DP.candle({ x: 120, y: 360, k: 17, lit: 1, t: 0.3 }).svg)); c.push(cell(DP.shoe({ x: 200, y: 300, k: 17, snow: 1 }).svg, mix(M.snow, M.snowS, 0.4)));
  await shot(c, 3, 400, 400, `${dir}/props.jpg`);
}
if (what === "grey" || what === "views" || what === "all") {
  const fr = L.map((n) => frame(n, 0.4, { w: 240, h: 427 }).svg);
  if (what !== "views") await shot(fr, 5, 240, 427, `${dir}/outside-grey.jpg`, true);
  if (what !== "grey") { await shot(fr, 5, 240, 427, `${dir}/outside-views.jpg`); for (const n of L) await shot([frame(n, 0.4, { w: 540, h: 960 }).svg], 1, 540, 960, `${dir}/v-${n}.jpg`); }
}
if (what === "snow" || what === "all") {
  const cells = Array.from({ length: 8 }, (_, i) => frame("YARD-RUN", i / 12 + 2, { w: 300, h: 300, vb: "300 80 540 540" }).night.replace(/height="\d+"/, 'height="300"'));
  await shot(cells, 4, 300, 300, `${dir}/snow-strip.jpg`);
}
if (what === "hand") {   // in-hand proof: dg-hands "hold" / "pinch" closed on each prop's hold point (front, then the side = flip)
  const c = [], cell = (inner, bg = M.wall) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" width="300" height="300">${LD.defs()}<rect width="300" height="300" fill="${bg}"/>${inner}</svg>`;
  const J = (name, k, P, pose, ang, at, side = 1) => { LD.resetIds(); LD.mood(3); const pr = P({ x: 150, y: 170, k }), g = pr.at[at]; const h = HD.handAt(pose, { grip: [g.x, g.y], k: k * 28.5, size: "child", ang, side }); return cell(h.under + pr.svg + h.over + `<circle cx="${g.x}" cy="${g.y}" r="3" fill="#0f0"/>`); };
  c.push(J("spoon", 14, (o) => DP.spoon(o), "hold", 90, "grip")); c.push(J("knife", 11, (o) => DP.knife({ ...o, y: 110 }), "hold", 90, "grip")); c.push(J("jug", 9, (o) => DP.jug({ ...o, x: 215 }), "hold", 90, "grip"));
  c.push(J("candle", 12, (o) => DP.candle({ ...o, x: 100 }), "hold", 90, "grip")); c.push(J("match", 40, (o) => DP.match(o), "pinch", 90, "grip")); c.push(J("basket", 5, (o) => DP.basket({ ...o, y: 250 }), "hold", 90, "handR"));
  c.push(J("bowl", 12, (o) => DP.bowl({ ...o, y: 240 }), "pinch", 90, "handR")); c.push(J("shoe", 10, (o) => DP.shoe({ ...o, y: 250 }), "hold", 90, "pull"));
  await shot(c, 4, 300, 300, `${dir}/props-hand.jpg`);
}
if (what === "kb" || what === "all") {
  console.log("view\tKB(outside)\tluma night\tluma frame");
  for (const n of L) { const F = frame(n, 0.4); console.log(`${n}\t${(F.bytes / 1024).toFixed(0)}\t${(100 * await luma(F.night)).toFixed(0)}%\t${(100 * await luma(F.svg)).toFixed(0)}%`); }
}
await br?.close();
