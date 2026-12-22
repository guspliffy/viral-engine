// The Unquiet Grave, H1 proof sheets: hands, mouth, props, close-ups, onion strip.   USAGE: node ug-closeups-proof.mjs <hands|mouth|props|closeups|onion> out.svg   -> prints "w h" for out/ug/shot.cjs
import fs from "node:fs";
import * as UG from "../../legend-ug-look.mjs";
import { roseHand, tomHand, nellHand, handAt, cover, POSES, hand } from "./ug-hands.mjs";
const [, , what = "hands", out = "/tmp/x.svg"] = process.argv, { M, E } = UG;
const page = (w, h, s) => { fs.writeFileSync(out, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${UG.defs()}<rect width="${w}" height="${h}" fill="${M.night}"/>${s}</svg>`); console.log(w, h); };
const label = (x, y, t) => `<text x="${x}" y="${y}" font-family="sans-serif" font-size="17" fill="#fff">${t}</text>`;
UG.resetIds(); UG.mood("tender");
const S = {
  hands() {
    let s = "", i = 0; const cell = (n, f) => { const x = (i % 6) * 200, y = Math.floor(i / 6) * 200; i++; const h = f(x, y); s += `<rect x="${x + 2}" y="${y + 2}" width="196" height="196" fill="${M.grassD}"/>${h.under}${h.mid ?? ""}${h.over}${label(x + 8, y + 20, n + " " + (h.svg.length / 1000).toFixed(1))}`; };
    for (const p of Object.keys(POSES.rose)) cell("r " + p, (x, y) => roseHand(p, { x: x + 22, y: y + 125, k: 210, ang: -8, rim: p === "hang" ? E.moonRim : null, hole: p === "folded" ? 1 : 0 }));
    for (const p of Object.keys(POSES.tom)) cell("t " + p, (x, y) => tomHand(p, { x: x + 40, y: y + 120, k: 210, ang: -8, clay: p === "rest" ? 1 : 0 }));
    page(1200, Math.ceil(i / 6) * 200, s);
  },
};
S[what]();
