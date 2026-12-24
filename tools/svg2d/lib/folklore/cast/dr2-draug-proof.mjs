// Proof sheets of the drowned man:  node dr2-draug-proof.mjs <sheet> [outdir]   writes <outdir>/<sheet>.svg, prints "w h".  sheet = draug-heads | ...
import fs from "node:fs";
import * as DR from "../../legend-dr2-look.mjs";
import * as H from "./dr2-draug-head.mjs";
const W = 540;
const cell = (i, cols, w, h, svg, label = "") => { const x = (i % cols) * w, y = Math.floor(i / cols) * h; return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden"><rect width="${w}" height="${h}" fill="${DR.mix(DR.M.sky, DR.M.sky2, .45)}"/>${svg}<rect width="${w}" height="${h}" fill="none" stroke="#000" stroke-width="3"/><text x="12" y="28" font-family="sans-serif" font-size="22" fill="#fff">${label}</text></svg>`; };
const head = (o) => { const h = H.draugHead({ t: .4, ...o }); return h.back + h.front + `<g style="mix-blend-mode:screen">${h.light}</g>`; };
const SHEETS = {
  "draug-heads": () => { DR.mood("sea"); const V = [["closed", { part: 0 }], ["parted", { part: 1 }], ["opening", { part: 1, open: .5 }], ["open", { part: 1, open: 1 }], ["snap", { part: 1, open: 1, snap: .5 }], ["hot", { part: 1, open: 1, snap: .9, hot: .8 }],
      ["one, hand's width", { part: .4, one: 1 }], ["3/4 right open", { part: 1, open: 1, yaw: 35 }], ["3/4 left shut", { part: 1, yaw: -35 }], ["from below", { part: 1, open: 1, pitch: 26, hang: 1.3 }], ["profile", { part: 1, open: 1, yaw: 82 }], ["back", { yaw: 180, glow: 1 }]];
    return [6 * 400, 2 * 640, V.map(([l, o], i) => cell(i, 6, 400, 640, head({ x: 200, y: 250, k: 330, look: [200, 900], ...o }), l)).join("")]; },
  big: () => { DR.mood("sea"); return [1080, 1500, cell(0, 1, 1080, 1500, head({ x: 540, y: 620, k: 860, part: 1, open: 1, look: [540, 1700], yaw: -8 }))]; },
  bigshut: () => { DR.mood("sea"); return [1080, 1500, cell(0, 1, 1080, 1500, head({ x: 540, y: 620, k: 860, part: 1, yaw: 12 }))]; },
};
const [, , name = "draug-heads", dir = "."] = process.argv; DR.resetIds();
const [w, h, s] = SHEETS[name](); fs.writeFileSync(`${dir}/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${s}</svg>`); console.log(w, h, (s.length / 1024).toFixed(0) + "KB");
