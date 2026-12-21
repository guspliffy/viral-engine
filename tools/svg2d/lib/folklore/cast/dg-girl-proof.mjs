// K2 proof sheets of the Doppelgaenger's girl: node dg-girl-proof.mjs <hands | girl-poses | pair-I1 | pair-I6b | girl-motion | all> [--out dir]
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync, readFileSync } from "node:fs";
import * as LD from "../../legend-dg-look.mjs";
import * as H from "./dg-hands.mjs";
const SHEETS = {
  hands() {
    const names = Object.keys(H.HANDS), cw = 200, cols = 8, sizes = ["child", "woman", "man"], rows = Math.ceil((names.length + 1) / cols); let s = "";
    sizes.forEach((z, zi) => [...names, "openFinger"].forEach((nm, i) => { const x = (i % cols) * cw, y = (zi * rows + Math.floor(i / cols)) * cw, k = { child: 270, woman: 240, man: 200 }[z], sk = [H.SKIN.klara, H.SKIN.mama, H.SKIN.papa][zi];
      const pose = nm === "openFinger" ? "closeOn" : nm, o = nm === "openFinger" ? { openFinger: 0.5 } : {}, P = H.HANDS[pose], a = nm === "palmGlass" || nm === "palmSide" ? -90 : 0, W = a ? [x + 100, y + 168] : [x + 45, y + (P.arm < -20 ? 150 : 105)], dir = (P.arm + a) * Math.PI / 180, L = 0.9 * k;
      const l = H.limb({ from: [W[0] - Math.cos(dir) * L, W[1] - Math.sin(dir) * L], to: W, k, size: z, skin: sk, sleeve: null, l: [0.5, 0.6], hand: { pose, ang: a, ...o } });
      s += `<svg x="${x}" y="${y}" width="${cw - 4}" height="${cw - 4}" viewBox="${x} ${y} ${cw - 4} ${cw - 4}"><rect x="${x}" y="${y}" width="${cw}" height="${cw}" fill="#8c4a2a"/>${l.arm}${l.hand}<circle cx="${l.at.grip[0]}" cy="${l.at.grip[1]}" r="3" fill="#0af"/><text x="${x + 5}" y="${y + 16}" font-size="14" fill="#fff" font-family="Georgia">${nm}</text></svg>`; }));
    return [cols * cw, sizes.length * rows * cw, s];
  },
};
const OUT = process.argv.includes("--out") ? process.argv[process.argv.indexOf("--out") + 1] : "/tmp/dg-K2"; mkdirSync(OUT, { recursive: true });
if (process.argv[1]?.endsWith("dg-girl-proof.mjs")) {
  const { chromium } = createRequire("/opt/node-tools/")("playwright"), list = process.argv[2] === "all" ? Object.keys(SHEETS) : process.argv.slice(2).filter((a, i, L) => SHEETS[a]), b = await chromium.launch();
  for (const n of list) { LD.resetIds(); LD.mood(4); const [w, h, s] = SHEETS[n](), svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">${s}</svg>`, sc = Math.min(1, 1200 / Math.max(w, h)), p = await b.newPage({ viewport: { width: Math.round(w * sc), height: Math.round(h * sc) }, deviceScaleFactor: 1 });
    writeFileSync(`${OUT}/${n}.svg`, svg); await p.setContent(`<body style="margin:0;background:#333"><style>body>svg{width:${Math.round(w * sc)}px;height:auto;display:block}</style>${svg}</body>`); await p.screenshot({ path: `${OUT}/${n}.jpg`, type: "jpeg", quality: 88 }); await p.close(); console.log(n, w, h, Math.round(svg.length / 1024) + " KB"); }
  await b.close();
}
