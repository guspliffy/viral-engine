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
  // coverMouth beside the sheet panel (3/4) and the key-I1 crop (side), on a plain stand-in face
  mouth() {
    const img = (f, x, y, w, h) => `<image href="data:image/jpeg;base64,${fs.readFileSync(f).toString("base64")}" x="${x}" y="${y}" width="${w}" height="${h}"/>`, sk = `fill="${M.skin}" stroke="${E.ink}" stroke-width="8" stroke-linejoin="round"`;
    // side: key-I1 crop 180,760 720x540, shown at 0.8
    const side = (lift, id) => { const h = cover("rose", { mouth: [250, 262], ear: [150, 95], k: 455, fdir: -82, lift, slide: 0 });
      return `<svg x="${id * 590}" y="450" width="580" height="435" viewBox="0 0 720 540"><rect width="720" height="540" fill="${M.grassD}"/><path d="M100-20L420-20Q400 60 372 140L352 250Q300 254 286 262Q296 300 262 330Q190 330 150 270Q110 220 108 120Z" ${sk}/><path d="M112 118Q96 30 150 5Q190 10 190 50Q186 100 160 120" ${sk}/><path d="M290 80Q340 110 400 98M290 110Q320 160 345 150" fill="none" stroke="${E.ink}" stroke-width="9"/>${h.shadow}${h.svg}</svg>`; };
    const tq = (() => { const h = cover("rose", { mouth: [430, 285], ear: [705, 330], k: 600, fdir: 42, rim: E.moonRim });
      return `<svg x="590" y="0" width="580" height="440" viewBox="0 0 800 510"><rect width="800" height="510" fill="${M.grassD}"/><path d="M330-10Q300 180 350 300Q400 470 520 470Q640 440 660 300L670-10Z" ${sk}/><path d="M650 290Q720 200 740 290Q730 380 660 390" ${sk}/><circle cx="405" cy="140" r="38" fill="#fff" stroke="${E.ink}" stroke-width="7"/><circle cx="560" cy="170" r="45" fill="#fff" stroke="${E.ink}" stroke-width="7"/>${h.shadow}${h.svg}</svg>`; })();
    page(1180, 1340, img("out/ug/h1/r-mouth.jpg", 0, 0, 580, 440) + tq + img("out/ug/h1/r-i1.jpg", 0, 450, 580, 435) + side([0, 0, 0, 0], 1) + [[0, 0, 0.6, 0], [0.4, 1, 1, 0.3]].map((l, i) => side(l, i).replace('y="450"', 'y="895"')).join(""));
  },
};
S[what]();
