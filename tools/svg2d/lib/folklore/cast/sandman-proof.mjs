// Proof sheets of the Sandman. USAGE: node sandman-proof.mjs <hands|head|heads|ceiling|...> -> out/M1/<name>.svg (then out/tools/shot.cjs)
import fs from "node:fs"; import * as SM from "../../legend-sm-look.mjs"; import * as S from "./sandman.mjs";
const OUT = "/home/user/viral-engine/out/M1/", { M, E } = SM;
const save = (name, w, h, body) => { const s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}">${SM.defs()}<rect width="${w}" height="${h}" fill="#171035"/>${body}</svg>`; fs.writeFileSync(OUT + name + ".svg", s); console.log(name, Math.round(s.length / 1024), "KB"); };
const J = { hands() { SM.resetIds(); SM.mood("night"); let s = ""; S.SANDHANDS.forEach((p, i) => { const x = 170 + (i % 4) * 300, y = 60 + Math.floor(i / 4) * 440, h = S.sandHand(p, { x, y, ang: 0, k: 420, side: i % 2 ? "L" : "R", light: { from: [600, 500], a: .6 } }); s += h.under + (p === "grip" ? `<circle cx="${h.at.grip[0]}" cy="${h.at.grip[1] + 40}" r="50" fill="none" stroke="${E.brass}" stroke-width="16"/>` : "") + h.over + `<circle cx="${h.at.contact[0]}" cy="${h.at.contact[1]}" r="5" fill="#0f8"/>`; });
    s += [1, .6, .2].map((a, i) => S.sandStream({ from: [1230 + i * 50, 60], to: 800, t: 1.3, amt: a, seed: i + 2 })).join(""); save("hands", 1400, 900, s); },
};
for (const j of process.argv.slice(2)) J[j]();
