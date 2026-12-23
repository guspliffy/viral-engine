// Proof sheets of Mio of ice (A2).   node bt-mice-proof.mjs <sheet> <out.jpg>      sheets: see SHEETS
import { createRequire } from "node:module";
import fs from "node:fs";
import * as BT from "../../legend-bt-look.mjs";
import * as SC from "./bt-mice-scarf.mjs";
import * as FC from "./bt-mice-face.mjs";
const require = createRequire(import.meta.url), { M } = BT;
const REF = new URL("../../../../../storyboards/series/legend/betobeto/design/ref/", import.meta.url).pathname;
const [, , what = "scarf", out = "/tmp/a2/out.jpg", ...args] = process.argv;
export async function shoot(svg, W, H, file, scale = 1) {
  const { chromium } = require("playwright"), b = await chromium.launch(), p = await b.newPage({ viewport: { width: Math.round(W * scale), height: Math.round(H * scale) } });
  await p.setContent(`<body style="margin:0;background:#000"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${Math.round(W * scale)}" height="${Math.round(H * scale)}">${BT.defs()}${svg}</svg>`);
  await p.waitForTimeout(120); await p.screenshot({ path: file, type: "jpeg", quality: 86 }); await b.close(); console.log(file, Math.round(svg.length / 1024) + " KB");
}
const label = (x, y, s, z = 17) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="${z}" fill="#fff">${s}</text>`;
const ref = (f, x, y, w, h, crop) => { const b = fs.readFileSync(REF + f).toString("base64"), [cx, cy, cw, ch, iw, ih] = crop; return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${cx} ${cy} ${cw} ${ch}" preserveAspectRatio="xMidYMid meet"><image href="data:image/jpeg;base64,${b}" width="${iw}" height="${ih}"/></svg>`; };
const cell = (x, y, w, h, l, inner, bg) => { const id = BT.uid("cl"); return `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w - 4}" height="${h - 4}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${bg ?? M.night2}"/>${inner}</g>${label(x + 8, y + 22, l)}${inner.length > 1500 ? label(x + w - 74, y + 22, Math.round(inner.length / 1024) + " KB", 14) : ""}`; };
const full = (x, y, st) => { const f = FC.snowFace({ x, y, t: 1.3, ...st }), q = SC.scarf({ x: x, y: y + 0.62 * st.k, k: st.k, yaw: st.yaw ?? 0, t: 1.1, frost: 0.7, snow: 0.7 }); return f.back + q.back + q.front + f.front; };
const SHEETS = {
  async face1() {   // one big face:  args: expr yaw k mood json
    BT.resetIds(); const [e = "plead", yaw = "6", k = "740", m = "door", j = "{}"] = args; BT.mood(m); await shoot(cell(0, 0, 1080, 1200, e, full(540, 640, { k: +k, yaw: +yaw, expr: e, ...JSON.parse(j) }), M.night), 1080, 1200, out, 0.85);
  },
  async yaws() {
    BT.resetIds(); BT.mood("storm"); let s = ""; [-180, -140, -110, -90, -75, -50, -30, -14, 0, 14, 30, 50, 75, 90, 110, 140, 160, 180].forEach((y, i) => { const X = (i % 6) * 240, Y = Math.floor(i / 6) * 300; s += cell(X, Y, 240, 300, `yaw ${y}`, full(X + 120, Y + 130, { k: 200, yaw: y, expr: "plead" }), M.night); }); [-30, -15, 20, 40].forEach((p, i) => { s += cell(i * 240, 900, 240, 300, `pitch ${p}`, full(i * 240 + 120, 1030, { k: 200, yaw: 20, pitch: p, expr: "worried" }), M.night); }); await shoot(s, 1440, 1200, out, 0.8);
  },
  async scarf() {
    BT.resetIds(); BT.mood("night"); let s = ""; const W = 300, Hh = 420;
    const body = (x, y, k) => `<path d="M${x - 0.75 * k} ${y + 2 * k}Q${x - 0.85 * k} ${y + 0.2 * k} ${x - 0.3 * k} ${y + 0.05 * k}L${x + 0.3 * k} ${y + 0.05 * k}Q${x + 0.85 * k} ${y + 0.2 * k} ${x + 0.75 * k} ${y + 2 * k}Z" fill="${M.jacket}" stroke="${BT.E.ink}" stroke-width="4"/>`, hd = (x, y, k) => `<ellipse cx="${x}" cy="${y - 0.62 * k}" rx="${0.36 * k}" ry="${0.5 * k}" fill="${M.skin}" stroke="${BT.E.ink}" stroke-width="4"/>`;
    [0, 35, 75, 110, 150, 180, -35, -80].forEach((yaw, i) => { const x = (i % 4) * W, y = Math.floor(i / 4) * Hh, q = SC.scarf({ x: x + 150, y: y + 190, k: 170, yaw, t: 1.1 }); s += cell(x, y, W, Hh, `yaw ${yaw}`, q.back + body(x + 150, y + 190, 170) + q.front + hd(x + 150, y + 190, 170)); });
    [["wind .5", { wind: 0.5 }], ["wind 1", { wind: 1 }], ["frost + snow", { frost: 1, snow: 1 }], ["run", { yaw: 180, bounce: 1, phase: 0.3, wind: -0.3 }]].forEach(([l, st], i) => { const x = i * W, y = 2 * Hh, q = SC.scarf({ x: x + 130, y: y + 190, k: 170, t: 0.7, ...st }); s += cell(x, y, W, Hh, l, q.back + body(x + 130, y + 190, 170) + q.front + hd(x + 130, y + 190, 170)); });
    const q = SC.scarfRound({ x: 300, y: 1450, ang: 20, r: 90, k: 170, frost: 0.6, t: 1, wind: 0.8, ends: [{ side: 1, len: 1.7, torn: 1 }, { side: -1, len: 0.6, wind: 0, torn: 1 }] }); s += cell(0, 1260, 900, 400, "round a tube, torn flag", q.back + `<path d="M0 1340L600 1560" stroke="${M.ice}" stroke-width="180"/>` + q.front);
    s += ref("key-I1-v2.jpg", 900, 1260, 300, 400, [170, 750, 280, 350, 619, 1100]);
    await shoot(s, 1200, 1660, out, 0.8);
  },
};
await SHEETS[what]();
