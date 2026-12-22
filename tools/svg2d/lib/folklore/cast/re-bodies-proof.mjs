// Proof sheets of re-hands.mjs + re-bodies.mjs:  node re-bodies-proof.mjs <sheet> [outdir]   sheet = jun | lin | pairs | motion | I1 | hands ; writes <outdir>/<sheet>.svg and prints "w h"
import fs from "node:fs";
import * as RE from "../../legend-re-look.mjs";
import * as H from "./re-hands.mjs";
import * as B from "./re-bodies.mjs";
import * as HD from "./re-heads.mjs";
const [, , sheet = "jun", out = "out/re-b1"] = process.argv, REF = new URL("../../../../../storyboards/series/legend/red-envelope/design/ref/", import.meta.url);
const key = (n) => `data:image/jpeg;base64,${fs.readFileSync(new URL(`key-${n}.jpg`, REF)).toString("base64")}`;
const cell = (x, y, w, h, svg, label, bg = RE.M.wall, vb = [0, 0, w, h]) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.join(" ")}"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="${bg}"/>${svg}</svg><text x="${x + 8}" y="${y + 20}" font-size="17" fill="#fff" font-family="sans-serif">${label}</text>`;
const save = (w, h, s) => { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(`${out}/${sheet}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${RE.defs()}<rect width="${w}" height="${h}" fill="#2a1a2e"/>${s}</svg>`); console.log(w, h); };
const kb = (s) => (s.length / 1024).toFixed(0) + "k";
const one = (who, pose, st, ho = {}) => { const b = who === "jun" ? B.junBody(pose, st) : B.linBody(pose, st), h = (who === "jun" ? HD.junHead : HD.linHead)({ ...b.at.headAt, t: st.t ?? 0, light: st.light, ...ho }); return { svg: h.back + b.back + b.front + h.front + b.handsUnder + (ho.prop ? ho.prop(b) : "") + b.hands, b, kb: kb(b.back + b.front + b.hands + b.handsUnder) }; };
const env = (b) => { const s = b.at.sheet, p = [[s.tl[0], s.tl[1]], s.l, s.r, s.t]; return `<path d="${H.poly(p)}" fill="${RE.M.redD}" stroke="${RE.E.ink}" stroke-width="10" stroke-linejoin="round"/><path d="${H.poly([p[0], p[1], [(p[1][0] + p[2][0]) / 2, (p[1][1] + p[2][1]) / 2], p[3]])}" fill="${RE.M.red}"/>`; };
RE.resetIds(); RE.mood("calm");
if (sheet === "I1") {
  RE.mood("lane"); const st = { head: [480, 590].map((v, i) => v), k: 380, rim: RE.E.laneRim }, a = one("jun", "crouch", st, { expr: "lucky", look: [0.2, 1], prop: env, rim: RE.E.laneRim });
  save(1352, 1200, cell(0, 0, 676, 1200, a.svg, a.kb, RE.M.house) + `<image x="676" width="676" height="1200" href="${key("I1b")}"/>`);
} else if (sheet === "jun" || sheet === "lin") {
  const J = [["crouch", { head: [230, 215], k: 200 }, { expr: "lucky", look: [0.2, 1], prop: env }], ["bust", { head: [200, 150], k: 190 }, { expr: "honest" }], ["bust", { head: [200, 150], k: 190, near: { pose: "flat", grip: [225, 330], ang: -30 }, far: { pose: "fistGap", grip: [330, 380], ang: -70, ring: true } }, { expr: "ashamed" }], ["bust", { head: [200, 150], k: 190, flip: true, near: { pose: "palmUp", wrist: [110, 370] } }, { expr: "afraid" }],
    ["standSide", { head: [160, 80], k: 78 }, { expr: "puzzled" }], ["standSide", { head: [160, 80], k: 78, bow: 1, step: -0.4 }, { expr: "ashamed" }], ["kneel", { head: [120, 150], k: 125, u: 1 }, { expr: "love", look: [1, -1] }], ["kneel", { head: [120, 150], k: 125, u: 1, beg: 1 }, { expr: "plead", tears: 1, look: [1, -1] }],
    ["led", { head: [150, 80], k: 78, phase: 0.5 }, {}], ["back", { head: [200, 150], k: 190 }, {}], ["held", { head: [150, 80], k: 78, u: 0 }, { expr: "afraid" }], ["paperSit", { head: [200, 150], k: 190 }, { paper: 1, expr: "empty" }]];
  const L = [["bust", { head: [200, 150], k: 190 }, { expr: "laugh" }], ["bust", { head: [200, 150], k: 190, near: { pose: "stop", wrist: [235, 345], ang: -80, side: 1, ring: true }, paper: { arm: 0.75 } }, { expr: "hurt", paper: 0.5, from: "right" }], ["bust", { head: [200, 150], k: 190, near: { pose: "flat", grip: [215, 235], ang: -60, top: true }, far: { pose: "flat", grip: [185, 365] } }, { expr: "worry" }], ["bust", { head: [200, 150], k: 190, near: { pose: "grip", wrist: [60, 170], side: 1, bend: -1, ang: -75 } }, { expr: "rage" }],
    ["sitTable", { head: [190, 130], k: 170 }, { expr: "laugh", look: [0.6, -0.8] }], ["stand", { head: [160, 80], k: 80 }, { expr: "joy" }], ["stand", { head: [160, 80], k: 80, paper: { arm: 1 } }, { expr: "hurt", paper: 0.5, tears: 1, from: "right" }], ["shield", { head: [160, 95], k: 78 }, { expr: "rage" }],
    ["throw", { head: [140, 95], k: 78, u: 0.5 }, { expr: "rage" }], ["throw", { head: [140, 95], k: 78, u: 1 }, { expr: "rage" }], ["behind", { head: [180, 150], k: 190 }, { expr: "relief" }], ["stand", { head: [220, 80], k: 80, flip: true, near: { pose: "flat", wrist: [190, 122], ang: -110, top: true }, far: { pose: "flat", wrist: [190, 126], ang: -70 } }, { expr: "joy" }]];
  let s = ""; (sheet === "jun" ? J : L).forEach(([p, st, ho], i) => { const a = one(sheet, p, { t: 0.4, ...st }, ho), x = (i % 4) * 400, y = Math.floor(i / 4) * 620; s += cell(x, y, 396, 616, a.svg, `${p} ${a.kb}`); }); save(1600, 1860, s);
} else if (sheet === "pairs") {
  const P = [["duoHug", { x: 160 * 1, y: 130, k: 160, t: 1 }, "I4", [0, 475, 330, 725]], ["duoPropose", { x: 100, y: 330, k: 115, give: 0 }, null], ["duoPropose", { x: 100, y: 330, k: 115, give: 1, jun: { expr: "love" } }, null], ["duoBack", { x: 170, y: 150, k: 170 }, null],
    ["duoLast", { x: 430 * 0.62, y: 410 * 0.62 - 90, k: 295 * 0.62, ember: 1 }, "I8", [0, 145, 645, 1000]], ["duoTear", { x: 190, y: 110, k: 88, u: 0 }, null], ["duoTear", { x: 190, y: 110, k: 88, u: 0.55 }, null], ["duoTear", { x: 190, y: 110, k: 88, u: 1 }, null]];
  let s = ""; P.forEach(([f, o, ky, vb], i) => { const r = B[f](o), x = (i % 4) * 400, y = Math.floor(i / 4) * 680; s += cell(x, y, 396, 676, r.svg, `${f} ${kb(r.svg)}`); });
  s += `<svg x="0" y="1360" width="396" height="676" viewBox="0 475 396 676"><image width="676" height="1200" href="${key("I4")}"/></svg><svg x="400" y="1360" width="396" height="676" viewBox="0 145 639 1090"><image width="676" height="1200" href="${key("I8")}"/></svg><svg x="800" y="1360" width="396" height="676" viewBox="0 200 460 785"><image width="676" height="1200" href="${key("I6")}"/></svg>`; save(1600, 2040, s);
} else if (sheet === "motion") {
  const W = 200, h = 330, row = (r, n, f) => { let s = ""; for (let i = 0; i < n; i++) s += cell(i * (W + 2), r * (h + 2), W, h, f(i / 12, i), (i / 12).toFixed(2)); return s; };
  let s = row(0, 12, (t) => B.duoHug({ x: 60, y: 70, k: 78, t, u: t / 0.8 }).svg) + row(1, 12, (t) => one("jun", "kneel", { head: [55, 110], k: 74, t, u: t / 0.6, beg: (t - 0.5) / 0.4 }, { expr: "plead" }).svg) + row(2, 12, (t, i) => one("jun", "led", { head: [30, 45], k: 42, t, phase: i / 4 }, {}).svg) + row(3, 12, (t) => B.duoTear({ x: 95, y: 50, k: 42, t, u: t / 0.9 }).svg) + row(4, 12, (t) => one("lin", "throw", { head: [70, 60], k: 42, t, u: t / 0.9 }, { expr: "rage" }).svg);
  save(12 * (W + 2), 5 * (h + 2), s);
} else if (sheet === "hands") {
  const N = Object.keys(H.HANDS), cw = 230, ch = 175, rows = [["jun", 0], ["lin", 0], ["lin", 0.2], ["lin", 0.65], ["lin", 1]]; let s = "";
  N.forEach((p, i) => rows.forEach(([who, pp], r) => { const x = (i % 7) * cw, y = Math.floor(i / 7) * ch * rows.length + r * ch, h = H.hand(p, { x: 60, y: 95, k: 300, who, paper: pp, ring: who === "lin" || /ring|Gap/i.test(p) }), sh = /hold/.test(p) ? `<rect x="135" y="20" width="80" height="140" fill="${RE.M.red}" stroke="${RE.E.ink}" stroke-width="7"/>` : ""; s += cell(x, y, cw - 2, ch - 2, h.under + sh + h.over, p); }));
  save(cw * 7, ch * rows.length * 2, s);
}
