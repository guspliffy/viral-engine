// Proof sheets of the two Black-Eyed Children (M1):  node tools/svg2d/lib/folklore/cast/black-eyed-proof.mjs people|faces|moves|frost [outdir, default the project sheets folder] [tag]
import { createRequire } from "node:module"; import fs from "node:fs"; import { execFileSync } from "node:child_process";
import * as LB from "../../legend-bek-look.mjs"; import * as BE from "./black-eyed.mjs";
const { chromium } = createRequire("/opt/node-tools/")("playwright"), { BOY, GIRL, drawBek } = BE;
const what = process.argv[2] ?? "people", dir = process.argv[3] ?? "/mnt/project-files/videos/folklore-legend/black-eyed/sheets", tag = process.argv[4] ?? "";
const BG = { lamp: "#1f2a6e", snow: "#2a3c8a", dark: "#1f2d70", calm: "#25317a" }, wrapS = (W, H, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>`;
const cell = (x, y, w, h, bg, body, vb) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb ?? `0 0 ${w} ${h}`}"><rect x="-4000" y="-4000" width="9000" height="9000" fill="${bg}"/>${body}</svg><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#0c1030" stroke-width="3"/>`;
async function save(name, W, H, body) { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } }), tmp = `/tmp/bek-m1/${name}${tag}.jpg`; fs.mkdirSync("/tmp/bek-m1", { recursive: true }); await p.setContent(`<body style="margin:0">${wrapS(W, H, body)}</body>`); await p.screenshot({ path: tmp, type: "jpeg", quality: 87 }); await b.close(); if (dir !== "/tmp/bek-m1") fs.copyFileSync(tmp, `${dir}/${name}${tag}.jpg`); console.log(tmp, Math.round(body.length / 1000) + " KB svg"); }
LB.resetIds();
if (what === "people") {
  let s = ""; const Y = [0, 38, -38, 88, 180], W = 1600; let y0 = 0; const kb = [];
  for (const [mood, k] of [["lamp", 140]]) { LB.mood(mood); [BOY, GIRL].forEach((w, r) => Y.forEach((yaw, i) => { const d = drawBek(w, {}, { x: 100 + 0, y: 725, k, yaw }).svg; kb.push(d.length); s += cell(r * 800 + i * 160, 0, 160, 760, BG[mood], d, `-20 0 240 760`.replace("-20 0 240 760", "-20 -190 240 1140")); })); }
  y0 = 760; ["lamp", "snow", "dark"].forEach((mood, m) => { LB.mood(mood); let row = ""; [BOY, GIRL].forEach((w, r) => Y.forEach((yaw, i) => { row += drawBek(w, {}, { x: 28 + (r * 5 + i) * 53, y: 312, k: 60, yaw }).svg; })); s += cell(m * 533, y0, 533, 330, BG[mood], row); });
  LB.mood("lamp"); y0 = 1090; [[BOY, 0], [GIRL, 0], [GIRL, 38], [BOY, -38]].forEach(([w, yaw], i) => { const d = drawBek(w, {}, { x: 200, y: 280 + 4.5 * 380 - 60, k: 380, yaw }).svg; kb.push(d.length); s += cell(i * 400, y0, 400, 510, BG.lamp, d); });
  await save("bek-people", W, 1600, s); console.log("KB a person at k 140:", kb.slice(0, 10).map((v) => Math.round(v / 1000)).join(" "), "| k 380:", kb.slice(10).map((v) => Math.round(v / 1000)).join(" "));
}
if (what === "faces") {
  const F = [["still", {}], ["tilt", { tilt: 14 }], ["talk", { face: "talk", talk: 0.9 }], ["smile", { face: "smile" }], ["plead", { face: "plead", nod: -6 }], ["scream", { face: "scream" }], ["down", { nod: 40 }], ["blink", { lids: 1 }]]; let s = "";
  [BOY, GIRL].forEach((w, r) => F.forEach(([, st], i) => { LB.mood("lamp"); s += cell(i * 200, r * 700, 200, 260, BG.lamp, drawBek(w, st, { x: 200, y: 260 + 4.5 * 290, k: 290, yaw: 0 }).svg, "0 0 400 520") + cell(i * 200, r * 700 + 260, 200, 260, BG.lamp, drawBek(w, st, { x: 200, y: 260 + 4.5 * 290, k: 290, yaw: i % 2 ? 36 : -36 }).svg, "0 0 400 520"); LB.mood("dark"); s += cell(i * 200, r * 700 + 520, 200, 180, BG.dark, drawBek(w, st, { x: 60, y: 92 + 4.5 * 62, k: 62, yaw: 0 }).svg + drawBek(w, st, { x: 145, y: 92 + 4.5 * 62, k: 62, yaw: 34 }).svg); }));
  await save("bek-faces", 1600, 1400, s);
}
if (what === "moves") {
  const B = await import("../../../../../storyboards/series/legend/black-eyed/proof/bek-moves.mjs"), per = +(process.env.PER ?? 9), page = +(process.env.PAGE ?? 0), list = B.TIMELINE.slice(page * per, page * per + per), cw = 88 * 2, ch = Math.round(cw * 16 / 9 / 1.0), b = await chromium.launch(), p = await b.newPage({ viewport: { width: cw * 9, height: ch * list.length } });
  let img = ""; for (const s of list) for (let i = 0; i < 9; i++) { const t = s.at + (s.dur - 0.02) * i / 8, svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920" width="${cw}" height="${ch}">${B.draw(t)}</svg>`; img += `<img width=${cw} height=${ch} src="data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}">`; }
  await p.setContent(`<body style="margin:0;display:flex;flex-wrap:wrap;width:${cw * 9}px">${img}</body>`); await p.waitForTimeout(500); const out = `/tmp/bek-m1/bek-moves${page ? "-" + (page + 1) : ""}${tag}.jpg`; await p.screenshot({ path: out, type: "jpeg", quality: 86 }); await b.close(); if (dir !== "/tmp/bek-m1") fs.copyFileSync(out, `${dir}/${out.split("/").pop()}`); console.log(out);
}
