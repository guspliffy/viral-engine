// more sheets for fy-people-proof.mjs: whole people and moves
import * as FY from "../../legend-fy-look.mjs";
import { camera, scene, resetIds } from "../base/figure.mjs";
import { MOVES } from "../base/moves.mjs";
import { shot, label, img, bg } from "./fy-people-proof.mjs";
const reset = () => { FY.resetIds(); resetIds(); };
const who = async (n) => (n === "nami" ? (await import("../base/people/fy-nami.mjs")).makeNami() : (await import("../base/people/fy-gran.mjs")).makeGran());
export const SHEETS = {
  // three states of every move, from the view of the film
  async moves(name, only, tilt = 0.12) {
    const { FM_CASES } = await import("./fy-moves.mjs"); FY.mood("lamp"); reset(); const L = FM_CASES(await who("nami"), await who("gran")).filter(([id]) => !only || only.split(",").includes(id)), cw = 210, rh = 330, per = 8; let s = "", n = 0;
    for (const [id, m, V] of L) for (const u of only ? [0, 0.2, 0.35, 0.5, 0.65, 0.8, 0.95, 1] : [0.12, 0.5, 0.88]) { const t = m.dur * u, f = m.at(t), x = (n % per) * cw + cw / 2, y = Math.floor(n / per) * rh + 300, k = only ? 62 : 56, v = V[1], c0 = camera({ x: 0, y: 0, k, yaw: v }), q = c0.px(f.people[0].pos ?? [0, 0, 0]); void q; s += `<g>${scene(f.people, f.solids, camera({ x, y: y - (id === "swim" ? 90 : 0), k, yaw: v, tilt: +tilt })).svg}</g>` + label(x - cw / 2 + 6, y - 278, `${id} ${t.toFixed(1)}`, 15); n++; }
    const H = Math.ceil(n / per) * rh; await shot(name, per * cw, H, bg(per * cw, H) + s, 0.72);
  },
  async people(name, only) {
    FY.mood("lamp"); reset(); let s = bg(1680, 1500), mx = 0; const L = only ? [only] : ["nami", "gran"], rh = 700; let row = 0;
    for (const n of L) { const P = await who(n), m = MOVES.stand({ a: P }), k = n === "nami" ? 118 : 112; for (let i = 0; i < 8; i++) { const f = m.at(1.2 + i * 0.3), v = scene(f.people, f.solids, camera({ x: 105 + i * 210, y: row * rh + 670, k, yaw: i * 45 })).svg; mx = Math.max(mx, v.length); s += v; } console.log(n, (mx / 1024).toFixed(0), "KB"); row++; }
    await shot(name, 1680, rh * L.length, s, 0.75);
  },
  async one(name, n = "nami", yaw = 0, k = 300) { FY.mood("lamp"); reset(); const P = await who(n), m = MOVES.stand({ a: P }), f = m.at(1.2), ref = n === "nami" ? 0 : 1; await shot(name, 1500, 1500, bg(1500, 1500) + img("crop-nami-grandpa.jpg", ref ? -760 : 0, 60, 1500, 1303) + `<rect x="740" width="760" height="1500" fill="#c9ab80"/>` + scene(f.people, f.solids, camera({ x: 1110, y: 1420, k: +k * (ref ? 0.85 : 1), yaw: +yaw })).svg, 0.75); },
};
void label;
