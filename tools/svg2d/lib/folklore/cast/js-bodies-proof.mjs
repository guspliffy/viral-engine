// Proof sheets of js-hands.mjs + js-bodies.mjs:  node js-bodies-proof.mjs <sheet> [outdir]   sheet = hands | arms | girl | mom | walker | pairs | motion ; writes <outdir>/<sheet>.svg and prints "w h"
import fs from "node:fs";
import * as JS from "../../legend-js-look.mjs";
import * as H from "./js-hands.mjs";
const [, , sheet = "hands", out = "out/js-b1"] = process.argv, REF = new URL("../../../../../storyboards/series/legend/jiangshi/design/ref/", import.meta.url);
const key = (n) => `data:image/jpeg;base64,${fs.readFileSync(new URL(`key-${n}.jpg`, REF)).toString("base64")}`;
const cell = (x, y, w, h, svg, label, bg = JS.M.wall, vb = [0, 0, w, h]) => `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${vb.join(" ")}"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="${bg}"/>${svg}</svg><text x="${x + 8}" y="${y + 20}" font-size="17" fill="#fff" font-family="sans-serif">${label}</text>`;
const save = (w, h, s) => { fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(`${out}/${sheet}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${JS.defs()}<rect width="${w}" height="${h}" fill="#2a1a2e"/>${s}</svg>`); console.log(w, h); };
JS.resetIds(); JS.mood("hush");
if (sheet === "hands") {
  const N = Object.keys(H.HANDS), cw = 260; let s = "";
  N.forEach((p, i) => { const x = (i % 6) * cw, y = Math.floor(i / 6) * cw, h = H.hand(p, { x: 50, y: 145, k: 360, who: ["girl", "mom", "walker", "dad"][i % 4] }), bar = /grip|pinch|clasp/.test(p) ? `<rect x="${h.at.grip[0] - 14}" y="20" width="28" height="220" fill="${JS.M.pap}" stroke="${JS.E.ink}" stroke-width="7"/>` : ""; s += cell(x, y, cw - 2, cw - 2, h.under + bar + h.over, p); });
  const who = ["girl", "mom", "walker"], T = [["rest", [190, 420]], ["flat", [330, 180]], ["point", [300, 90]], ["fist", [200, 220]], ["grip", [60, 330]], ["palmUp", [340, 260]]];
  T.forEach(([p, wr], i) => { const x = i * cw, y = 3 * cw, r = H.limb({ from: [110, 110], pose: p, wrist: wr, k: 190, who: who[i % 3], bend: i === 4 ? 1 : i === 3 ? 1 : 1, side: 1 }); s += cell(x, y, cw - 2, 520, r.arm + r.under + r.over, `${p} ${who[i % 3]}`, JS.M.wall, [0, 0, cw * 1.6, 520 * 1.6]); });
  save(cw * 6, cw * 3 + 520, s);
}
