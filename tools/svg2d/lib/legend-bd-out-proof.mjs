// Proof sheets of A5 (streets, tree, shoe, taxi from outside). node tools/svg2d/lib/legend-bd-out-proof.mjs grey | views | I7 | dent | car | motion | one <VIEW> [json] [mood]   -> out/bd-e/*.svg/.png + sheets (JPG, long edge 1200)
import { createRequire } from "node:module"; import { mkdirSync, writeFileSync, readFileSync } from "node:fs"; import { fileURLToPath } from "node:url"; import { dirname, resolve } from "node:path";
import * as BD from "./legend-bd-look.mjs"; import * as BP from "./legend-bd-plan.mjs";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../.."), OUT = ROOT + "/out/bd-e", SHEETS = "/mnt/project-files/videos/folklore-legend/balete-drive/sheets", REF = ROOT + "/storyboards/series/legend/balete-drive/design/ref";
mkdirSync(OUT, { recursive: true });
const { M, E } = BD;
// cells: [{ svg (inner, 1080x1920) | img (path), label }]; cw = cell width px
export async function sheet(name, cells, { cols = cells.length, cw = 270, x = 0, y = 0, w = 1080, h = 1920, copy = true, defsOnce = false } = {}) {
  const ch = Math.round(cw * h / w), rows = Math.ceil(cells.length / cols), W = cols * (cw + 6), H = rows * (ch + 6);
  const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: W, height: H } });
  const body = cells.map((c) => c.img ? `<img src="data:image/jpeg;base64,${readFileSync(c.img).toString("base64")}" style="width:${cw}px;height:${ch}px">` : `<img src="data:image/svg+xml;base64,${Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cw}" height="${ch}" viewBox="${x} ${y} ${w} ${h}">${c.svg}</svg>`).toString("base64")}" style="width:${cw}px;height:${ch}px">`).join("");
  await p.setContent(`<body style="margin:0;background:#222;display:grid;grid-template-columns:repeat(${cols},${cw}px);gap:6px">${body}</body>`); await p.waitForTimeout(300);
  await p.screenshot({ path: `${OUT}/${name}.jpg`, type: "jpeg", quality: 86 }); await b.close();
  if (copy) try { writeFileSync(`${SHEETS}/${name}.jpg`, readFileSync(`${OUT}/${name}.jpg`)); } catch (e) { console.log("no sheets mount", e.message); }
  console.log(name, W, H);
}
export const oval = (h, col = "#d9a06a") => `<g transform="rotate(${h.roll ?? 0} ${h.x} ${h.y})"><ellipse cx="${h.x}" cy="${h.y}" rx="${h.k * 0.37}" ry="${h.k / 2}" fill="${col}" stroke="#0d1216" stroke-width="5"/><path d="M${h.x - h.k * 0.3},${h.y}h${h.k * 0.6}" stroke="#0d1216" stroke-width="3"/></g>`;
const B = (x0, y0, x1, y1, f, l = "") => `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${f}" stroke="#0d1216" stroke-width="5"/>${l}`;
const R = (c, f) => `<circle cx="${c.x}" cy="${c.y}" r="${c.r}" fill="${f}" stroke="#0d1216" stroke-width="5"/>`;
function greyFront(V, x, w, g) { const q = (u) => x + u * w, z = (v) => g - v * w, s = V.screen ?? { x0: q(-0.34), x1: q(0.34), y0: z(0.8), y1: z(0.59) }; return B(q(-0.3), z(0.83), q(0.3), z(0.55), "#a9aaa4") + B(s.x0, s.y0, s.x1, s.y1, "#5b6c70") + B(q(-0.5), z(0.58), q(0.5), z(0.1), "#c4c5bd") + B(q(-0.33), z(0.45), q(0.33), z(0.31), "#555") + B(q(-0.5), z(0.29), q(0.5), z(0.22), "#999") + B(q(-0.44), z(0.16), q(-0.3), g, "#333") + B(q(0.3), z(0.16), q(0.44), g, "#333") + R(V.lamps.l, "#f7d850") + R(V.lamps.r, "#222"); }
const cmd = process.argv[2];
if (cmd === "grey") {
  const S = BP.VIEWS.SHOE, N = BP.VIEWS.NOSE, bg = (gy) => `<rect width="1080" height="1920" fill="#33404a"/><rect y="${gy - 230}" width="1080" height="1500" fill="#59646a"/>`;
  const man = (h) => B(h.x - h.k * 0.75, h.y + h.k * 0.55, h.x + h.k * 0.75, h.y + h.k * 2.9, "#d8c68a") + B(h.x - h.k * 0.6, h.y + h.k * 2.9, h.x + h.k * 0.6, h.y + h.k * 5.7, "#44484f") + oval(h);
  const shoe = bg(S.groundY) + B(720, 0, 1080, 1100, "#4c4640") + greyFront(S, (S.car.x0 + S.car.x1) / 2, S.car.x1 - S.car.x0, S.groundY) + man(S.heads.driver) + `<ellipse cx="${(S.shoe.x0 + S.shoe.x1) / 2}" cy="${(S.shoe.y0 + S.shoe.y1) / 2}" rx="${(S.shoe.x1 - S.shoe.x0) / 2}" ry="${(S.shoe.y1 - S.shoe.y0) / 2}" fill="#dedace" stroke="#0d1216" stroke-width="6"/>`;
  const nose = bg(N.groundY) + greyFront(N, 540, 940, N.groundY) + oval(N.heads.driver) + B(N.mirror.x - N.mirror.w / 2, N.mirror.y - 22, N.mirror.x + N.mirror.w / 2, N.mirror.y + 22, "#223");
  await sheet("out-grey", [{ svg: shoe }, { img: REF + "/key-I7-v1.jpg" }, { svg: nose }], { cw: 390 });
}
const CAR = await import("./legend-bd-car.mjs"), OUT_ = await import("./legend-bd-out.mjs");
const fin = (s, seed = 1) => BD.defs() + s + BD.grade() + BD.vignette() + BD.grain(seed);
const begin = (m) => { BD.resetIds(); BD.mood(m); };
if (cmd === "front") {
  const c = (o, m = "road") => { begin(m); const T = CAR.taxiFront({ t: 1.2, y: 1500, w: 940, ...o }), hd = T.at("head"); const s = `<rect width="1080" height="1920" fill="${M.sky2}"/><rect y="1300" width="1080" height="700" fill="${M.road}"/>` + T.back + T.clip(oval({ x: hd[0], y: hd[1], k: T.k })) + T.front + T.light; console.log("front KB", Math.round(s.length / 1024)); return { svg: fin(s) }; };
  await sheet("front-" + (process.argv[3] ?? "a"), [c({ right: "white" }), c({ right: "dead", dent: 1, driverDoor: 1 })], { cw: 590, y: 600, h: 960, copy: false });
}
