// Say "black": proof sheets of the creature (M1). USAGE: node tools/svg2d/lib/folklore/cast/kara-proof.mjs comb|head|keys|poses|over|fold|leap|shawl [out dir]   -> JPGs (default out/kk/m1). Not for shots.
import * as KK from "../../legend-kk-look.mjs";
import * as KP from "../../legend-kk-plan.mjs";
import { snap } from "../../../../../storyboards/series/legend/karakoncolos/tools/snap.mjs";
import { comb, combNear } from "./kara-comb.mjs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../.."), OUT = process.argv[3] ?? resolve(ROOT, "out/kk/m1"), { M, E } = KK;
const frame = (md, f, bg) => { KK.resetIds(); KK.mood(md); const inner = f(); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${KK.defs()}<rect width="1080" height="1920" fill="${bg ?? KK.mix(M.sky, M.sky2, 0.4)}"/>${inner}</svg>`; };
const JOB = {
  async comb() {
    const eye = () => `<ellipse cx="560" cy="960" rx="150" ry="96" fill="${M.white}"/><circle cx="560" cy="960" r="70" fill="${M.iris}"/>`;
    await snap([
      { label: "k 640 key", svg: frame("snow", () => comb({ x: 850, y: 1140, ang: 219, k: 640, side: -1 }).svg) },
      { label: "k 300, hairIn", svg: frame("snow", () => comb({ x: 700, y: 500, ang: 200, k: 300, side: -1 }).svg + comb({ x: 500, y: 900, ang: 180, k: 500, side: -1, hairIn: 1 }).svg) },
      { label: "sink .7", svg: frame("snow", () => comb({ x: 850, y: 1140, ang: 219, k: 640, sink: 0.7 }).svg) },
      { label: "fire k 1500", svg: frame("fire", () => comb({ x: 760, y: 1900, ang: 262, k: 1500, side: 1 }).svg, M.wallD) },
      { label: "near snow", svg: frame("snow", () => eye() + combNear({ x: 560, y: 960 }).svg) },
      { label: "near, holes", svg: frame("snow", () => { const c = combNear({ x: 700, y: 960, ang: 4 }); return `<path d="${c.holes}" fill="${M.rugC}"/><path d="${c.gapD}" fill="${M.rug}"/>` + c.svg; }) },
    ], `${OUT}/comb.jpg`, { w: 380, cols: 3 });
  },
};
for (const j of (process.argv[2] ?? "comb").split(",")) await JOB[j]();
