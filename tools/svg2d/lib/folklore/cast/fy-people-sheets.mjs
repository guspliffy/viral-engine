// more sheets for fy-people-proof.mjs: whole people and moves
import * as FY from "../../legend-fy-look.mjs";
import { camera, scene, resetIds } from "../base/figure.mjs";
import { MOVES } from "../base/moves.mjs";
import { shot, label, img, bg } from "./fy-people-proof.mjs";
const reset = () => { FY.resetIds(); resetIds(); };
const who = async (n) => (n === "nami" ? (await import("../base/people/fy-nami.mjs")).makeNami() : (await import("../base/people/fy-gran.mjs")).makeGran());
export const SHEETS = {
  async people(name, only) {
    FY.mood("lamp"); reset(); let s = bg(1680, 1500), mx = 0; const L = only ? [only] : ["nami", "gran"], rh = 700; let row = 0;
    for (const n of L) { const P = await who(n), m = MOVES.stand({ a: P }), k = n === "nami" ? 118 : 112; for (let i = 0; i < 8; i++) { const f = m.at(1.2 + i * 0.3), v = scene(f.people, f.solids, camera({ x: 105 + i * 210, y: row * rh + 670, k, yaw: i * 45 })).svg; mx = Math.max(mx, v.length); s += v; } console.log(n, (mx / 1024).toFixed(0), "KB"); row++; }
    await shot(name, 1680, rh * L.length, s, 0.75);
  },
  async one(name, n = "nami", yaw = 0, k = 300) { FY.mood("lamp"); reset(); const P = await who(n), m = MOVES.stand({ a: P }), f = m.at(1.2), ref = n === "nami" ? 0 : 1; await shot(name, 1500, 1500, bg(1500, 1500) + img("crop-nami-grandpa.jpg", ref ? -760 : 0, 60, 1500, 1303) + `<rect x="740" width="760" height="1500" fill="#c9ab80"/>` + scene(f.people, f.solids, camera({ x: 1110, y: 1420, k: +k * (ref ? 0.85 : 1), yaw: +yaw })).svg, 0.75); },
};
void label;
