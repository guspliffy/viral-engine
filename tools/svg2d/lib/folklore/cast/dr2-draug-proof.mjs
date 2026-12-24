// Proof sheets of the drowned man:  node dr2-draug-proof.mjs <sheet> [outdir]   writes <outdir>/<sheet>.svg, prints "w h".  sheet = draug-heads | ...
import fs from "node:fs";
import * as DR from "../../legend-dr2-look.mjs";
import * as DP from "../../legend-dr2-plan.mjs";
import * as H from "./dr2-draug-head.mjs";
import * as B from "./dr2-draug.mjs";
const W = 540;
const cell = (i, cols, w, h, svg, label = "") => { const x = (i % cols) * w, y = Math.floor(i / cols) * h; return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" overflow="hidden"><rect width="${w}" height="${h}" fill="${DR.mix(DR.M.sky, DR.M.sky2, .45)}"/>${svg}<rect width="${w}" height="${h}" fill="none" stroke="#000" stroke-width="3"/><text x="12" y="28" font-family="sans-serif" font-size="22" fill="#fff">${label}</text></svg>`; };
const head = (o) => { const h = H.draugHead({ t: .4, ...o }); return h.back + h.front + `<g style="mix-blend-mode:screen">${h.light}</g>`; };
const LT = (d) => `<g style="mix-blend-mode:screen">${d.light}</g>`;
const fig = (p, o, mid = "") => { const d = B.draug(p, { t: .4, ...o }); return d.back + mid + d.front + d.hands + LT(d); };
const kid = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.35}" fill="#9a9aa8" stroke="#100d1c" stroke-width="4"/>`;
const wallR = (y, h = 400) => `<rect x="-50" y="${y}" width="2000" height="${h}" fill="${DR.M.stone}" stroke="#100d1c" stroke-width="5"/>`;
const SHEETS = {
  "draug-poses": () => { DR.mood("sea"); const w = 540, h = 760, b = { x: 270, y: 700, m: 225, lod: 0 }, V = [["stand", "stand", {}], ["seat", "seat", { m: 250 }], ["rise .5", "rise", { u: .5, pour: 0 }], ["rise 1", "rise", { u: 1, pour: 0 }], ["turnBend 1", "turnBend", { part: 1, m: 200, y: 640 }], ["take", "take", { hand: [110, 480], u: 1, part: 1, open: 1 }],
      ["flinch", "flinch", { u: 1, part: 1, open: 1, m: 200, y: 640, hand: [130, 560] }], ["climb 0", "climb", { u: 0, wall: 475 }], ["climb .35", "climb", { u: .35, wall: 475 }], ["climb .7", "climb", { u: .7, wall: 475 }], ["roll .3", "roll", { wave: .3, lean: -.15, part: 1, open: 1 }], ["roll .55 stalk", "roll", { wave: .55, lean: .4, part: 1, open: 1, glow: 1, well: 1, stalk: true }],
      ["break", "break", { u: 1, part: 1, open: 1, snap: .6 }], ["rear .6", "rear", { u: .6, part: 1, open: 1 }], ["grabFoot", "grabFoot", { m: 420, root: [560, 700], hand: [210, 380] }], ["gap", "gap", { m: 420, root: [560, 500], hand: [130, 380] }], ["gap broken", "gap", { m: 420, root: [560, 500], hand: [130, 380], broken: .3 }], ["shadow", "shadow", {}]];
    return [6 * w, 3 * h, V.map(([l, p, o], i) => cell(i, 6, w, h, (p === "climb" ? wallR(475, 225) : p === "seat" ? `<rect x="185" y="488" width="170" height="212" fill="${DR.M.barrel}" stroke="#100d1c" stroke-width="5"/>` : "") + (p === "shadow" ? B.shadowOf("roll", { ...b, lean: .4, wave: .55, stalk: true }) : fig(p, { ...b, ...o }, p === "grabFoot" ? `<ellipse cx="210" cy="380" rx="50" ry="80" fill="#4c3428" stroke="#100d1c" stroke-width="4"/>` : "")), l)).join("")]; },
  "draug-frame0": () => { DR.mood("sea"); const c = DP.CAM.ROW, d = DP.at(c, .75, 0, 19.35), w = DP.at(c, 0, 1, 19.9), g = DP.at(c, 0, 0, 19.9); return [1080, 1920, `<rect width="1080" height="1920" fill="${DR.mix(DR.M.sky, DR.M.sky2, .5)}"/><rect y="${g.y - 30}" width="1080" height="1200" fill="${DR.M.snow}"/>` + wallR(w.y, g.y - w.y) + fig("climb", { x: d.x, y: d.y, m: d.m, u: 1, hand: [560, 700], look: [500, 800] }, kid(430, 900, 75) + `<ellipse cx="430" cy="1160" rx="110" ry="190" fill="#8a8a98" stroke="#100d1c" stroke-width="4"/>` + kid(530, 800, 60))]; },
  "draug-over": () => { DR.mood("sea"); const d = B.draug("turnBend", { x: 700, y: 1750, m: 595, u: 1, face: [600, 640], k: 700, part: 1, open: 1, look: [470, 1300], t: .4 }); return [1080, 1920, `<rect width="1080" height="1920" fill="${DR.M.skyD ?? DR.mix(DR.M.sky, "#000000", .35)}"/>` + d.back + kid(470, 1330, 130) + d.front + d.hands + LT(d)]; },
  "draug-crowd": () => { DR.mood("sea"); const mk = (cam, r, o) => { const c = DP.cam(cam); const q = B.crowd(o.t, { cam: c, ...o }); return `<rect y="${DP.at(c, 0, 0, 60).y}" width="1080" height="1920" fill="${DR.M.waterD}"/>` + q.back + LT(q); }; const b = B.boots(DP.CAM.LOW, 1.3), line = Array.from({ length: 14 }, (_, i) => [-5.2 + i * .85, 1 + (i % 3) * 1.1]); return [3 * 1080, 1920, cell(0, 3, 1080, 1920, mk("LONG", 0, { t: 1.2, line, detail: 5, rise: .8, from: 2 }), "13") + cell(1, 3, 1080, 1920, `<rect y="1180" width="1080" height="800" fill="${DR.M.snow}"/>` + b.back + LT(b), "14") + cell(2, 3, 1080, 1920, `<g transform="translate(0,300)">${mk("LONG", 0, { t: 1.55, line, detail: 5, rise: 1, from: 2 })}</g>`, "surf")]; },

  "draug-heads": () => { DR.mood("sea"); const V = [["closed", { part: 0 }], ["parted", { part: 1 }], ["opening", { part: 1, open: .5 }], ["open", { part: 1, open: 1 }], ["snap", { part: 1, open: 1, snap: .5 }], ["hot", { part: 1, open: 1, snap: .9, hot: .8 }],
      ["one, hand's width", { part: .4, one: 1 }], ["3/4 right open", { part: 1, open: 1, yaw: 35 }], ["3/4 left shut", { part: 1, yaw: -35 }], ["from below", { part: 1, open: 1, pitch: 26, hang: 1.3 }], ["profile", { part: 1, open: 1, yaw: 82 }], ["back", { yaw: 180, glow: 1 }]];
    return [6 * 400, 2 * 640, V.map(([l, o], i) => cell(i, 6, 400, 640, head({ x: 200, y: 250, k: 330, look: [200, 900], ...o }), l)).join("")]; },
  big: () => { DR.mood("sea"); return [1080, 1500, cell(0, 1, 1080, 1500, head({ x: 540, y: 620, k: 860, part: 1, open: 1, look: [540, 1700], yaw: -8 }))]; },
  bigshut: () => { DR.mood("sea"); return [1080, 1500, cell(0, 1, 1080, 1500, head({ x: 540, y: 620, k: 860, part: 1, yaw: 12 }))]; },
};
const [, , name = "draug-heads", dir = "."] = process.argv; DR.resetIds();
const [w, h, s] = SHEETS[name](); fs.writeFileSync(`${dir}/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${s}</svg>`); console.log(w, h, (s.length / 1024).toFixed(0) + "KB");
