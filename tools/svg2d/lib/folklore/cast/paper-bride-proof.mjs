// Proof sheets of re-paper.mjs + paper-bride.mjs: node tools/svg2d/lib/folklore/cast/paper-bride-proof.mjs <paper|...> -> out/p1/<name>.svg
import { mkdirSync, writeFileSync } from "node:fs";
import * as RE from "../../legend-re-look.mjs";
import * as P from "./re-paper.mjs";
import * as B from "./paper-bride.mjs";
const M = RE.M, E = RE.E, dir = new URL("../../../../../out/p1/", import.meta.url).pathname; mkdirSync(dir, { recursive: true });
export const save = (name, w, h, body, vb) => { const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb ?? `0 0 ${w} ${h}`}">${body}</svg>`; writeFileSync(dir + name + ".svg", s); console.log(name, (s.length / 1024).toFixed(0) + " KB"); };
const T = {};
T.paper = () => {
  RE.resetIds(); RE.mood("threat"); let s = `<rect width="1200" height="1200" fill="${M.wall}"/>`; const k = 260;
  const arm = (tone, y) => { const A = [[40, y + 10], [200, y - 20], [420, y - 6], [470, y + 20], [520, y + 6], [545, y + 34], [500, y + 74], [430, y + 80], [210, y + 100], [40, y + 110]];
    return tone === "paper" ? P.sheet(RE.smoothPath(A), { k, creases: 3, seed: 5, box: P.bbox(A) }) : `<path d="${RE.smoothPath(A)}" fill="${M.skin}"/>` + P.pen(RE.smoothPath(A), P.inkW(k), 2); };
  s += P.sheet([[40, 40], [230, 30], [250, 200], [150, 250], [50, 215]], { k, creases: 2, seed: 3, gap: 1 }) + P.sheet([[290, 40], [480, 30], [500, 200], [400, 250], [300, 215]], { k, tone: "red", creases: 3, seed: 8, gap: 1 }) + P.sheet([[540, 40], [730, 30], [750, 200], [650, 250], [550, 215]], { k, tone: "cloth", col: M.shirt, colS: M.shirtD, creases: 2, seed: 4 });
  s += P.pleat({ top: [[800, 40], [920, 40]], bot: [[770, 250], [960, 250]] }, { k, n: 7, seed: 2 }) + P.pleat([[1000, 40], [1150, 60], [1170, 240], [980, 250]], { k, n: 6, fan: [1070, -200], seed: 2 });
  [0.15, 0.5, 0.85].forEach((u, i) => { const x = 60 + 460 * u; s += `<g transform="translate(${i * 380 - 20} 0)"><g transform="translate(0 290) scale(.72)">` + P.turn({ living: arm("l", 60), paper: arm("paper", 60), line: [[x + 20, 0], [x - 10, 110], [x + 10, 220]], side: [0, 110], t: 0.4 + i * 0.33, k, seed: 3, jump: 0.8 }) + `</g></g>`; });
  [0.2, 1.1].forEach((t, i) => { s += P.ember([[40 + i * 380, 560], [180 + i * 380, 540], [360 + i * 380, 570]], { t, k, side: [200, 400], seed: 4, flames: i }); });
  for (let i = 0; i < 4; i++) { const x = 40 + i * 290, y = 1050 - i * 95; s += P.burnAway({ svg: P.sheet([[x, 700], [x + 200, 690], [x + 220, 1060], [x - 10, 1070]], { k, tone: "red", creases: 3, seed: 8 }), line: [[x - 40, y + 20], [x + 110, y], [x + 260, y + 30]], side: [x + 100, 600], t: i * 0.4, k, seed: 6, flames: i > 1 ? 0.8 : 0 }); }
  s += P.scraps(1.1, { from: [800, 480, 1160, 640], n: 14, seed: 3, k, glow: 1 }) + P.scraps(5, { from: [40, 900, 1100, 1000], n: 16, seed: 9, k, mode: "fall", floor: 1165 });
  save("paper", 1200, 1200, s + RE.defs());
};
const bg = (w, h, c = M.wallD) => `<rect width="${w}" height="${h}" fill="${c}"/>`, KB = (s) => (s.length / 1024).toFixed(0);
T.lean = () => { RE.resetIds(); RE.mood("lane"); const b = B.bride("lean", { x: 549.6, y: 701.6, k: 412.2, t: 1 }); console.log("lean KB", KB(b.svg)); save("lean", 1080, 1920, bg(1080, 1920, M.night) + b.svg + RE.defs()); };
T.stand = () => { RE.resetIds(); RE.mood("threat"); const b = B.bride("stand", { x: 330, y: 330, k: 215, t: 1, right: { pose: "offer" } }); console.log("stand KB", KB(b.svg)); save("stand", 1250, 1500, bg(1250, 1500) + b.svg + B.bride("side", { x: 1010, y: 330, k: 215, t: 1 }).svg + RE.defs()); };
T.heads = () => { RE.resetIds(); RE.mood("threat"); let s = bg(1200, 1500); const L = [[0, {}], [1, { yaw: 25, look: [1, 0.5] }], [2, { yaw: -25, look: [-1, 0] }], [3, { yaw: 90 }], [4, { crumple: 0.3 }], [5, { crumple: 0.6 }], [6, { crumple: 1 }], [7, { tear: 0.1 }], [8, { tear: 0.6 }], [9, { tear: 1, gapLit: 1 }], [10, { burn: 0.25 }], [11, { burn: 0.6 }]];
  for (const [i, o] of L) { const h = B.brideHead({ x: 150 + (i % 4) * 300, y: 260 + Math.floor(i / 4) * 490, k: 280, t: 1 + i * 0.3, ...o }); if (!i) console.log("head KB", KB(h.back + h.front)); s += h.back + h.front; } save("heads", 1200, 1500, s + RE.defs()); };
T.unfold = () => { RE.resetIds(); RE.mood("threat"); let s = bg(1800, 1700); const U = [0.03, 0.12, 0.22, 0.31, 0.38, 0.46, 0.56, 0.62, 0.74, 0.79, 0.84, 1]; U.forEach((u, i) => { const b = B.bride("unfold", { x: 150 + (i % 6) * 300, y: 190 + Math.floor(i / 6) * 830, k: 112, u, t: 1 }); if (i > 10) console.log("unfold KB", KB(b.svg)); s += b.svg; }); save("unfold", 1800, 1700, s + RE.defs()); };
T.sit = () => { RE.resetIds(); RE.mood("door"); let s = bg(1500, 1500); s += B.bride("sit", { x: 420, y: 400, k: 250, t: 1 }).svg; s += `<g transform="translate(0 -60)">` + B.bride("flat", { s: 1, gap: [1130, 300], to: [1130, 520], k: 170, line: [[800, 300], [1500, 300]] }).svg + B.bride("flat", { s: 0.3, gap: [1130, 850], to: [1130, 1070], k: 170, line: [[800, 850], [1500, 850]] }).svg + B.bride("flat", { s: 0.6, gap: [1130, 1180], to: [1130, 1400], k: 170, line: [[800, 1180], [1500, 1180]] }).svg + `</g>`; save("sit", 1500, 1500, s + RE.defs()); };
T.burn = () => { RE.resetIds(); RE.mood("fire"); let s = bg(1800, 1700); [0.04, 0.2, 0.38, 0.55, 0.72, 0.8, 0.86, 0.91, 0.95, 0.98].forEach((b, i) => { s += B.bride("stand", { x: 180 + (i % 5) * 360, y: 190 + Math.floor(i / 5) * 840, k: 125, burn: b, t: i * 0.25, right: { pose: "offer" } }).svg; }); save("burn", 1800, 1700, s + RE.defs()); };
for (const a of process.argv.slice(2)) T[a]();
