// more sheets for fy-people-proof.mjs: whole people and moves
import * as FY from "../../legend-fy-look.mjs";
import { camera, scene, resetIds } from "../base/figure.mjs";
import { MOVES } from "../base/moves.mjs";
import { shot, label, img, bg } from "./fy-people-proof.mjs";
const reset = () => { FY.resetIds(); resetIds(); };
const who = async (n) => (n === "nami" ? (await import("../base/people/fy-nami.mjs")).makeNami() : (await import("../base/people/fy-gran.mjs")).makeGran());
export const SHEETS = {
  // the moves as the film frames them (FP.VIEWS), one third size; line = the rail or the water of that view
  async views(name, only) {
    const { FM, aimCam } = await import("./fy-moves.mjs"), FP = await import("../../legend-fy-plan.mjs"), V = FP.VIEWS, nami = await who("nami"), gran = await who("gran"), hd = (v, w = "nami") => ({ ...V[v].heads[w], k: [].concat(V[v].heads[w].k).at(-1) });
    const L = [["ABOVE", FM.kneelLadle({ a: nami }), 0.5, hd("ABOVE"), 0, 0.55], ["FACE_N", FM.searchCord({ a: nami }), 0.4, hd("FACE_N")], ["RAIL", FM.knockRail({ a: nami }), 1.95, hd("RAIL"), 1420], ["SWIM", FM.swim({ a: gran }), 0.5, hd("SWIM", "gran"), 1330], ["RAIL over", FM.overRail({ a: gran }), 0.72, { x: 600, y: 760, k: 270, yaw: -30 }, 1420], ["OLD", FM.smash({ a: gran }), 0.8, hd("OLD", "gran"), 1330], ["OLD hit", FM.smash({ a: gran }), 1.16, hd("OLD", "gran"), 1330], ["OLD throw", FM.throwIt({ a: gran }), 0.6, hd("OLD", "gran"), 1420], ["RAIL hug", FM.hugBoat({ a: gran, b: nami }), 3.2, { x: 700, y: 860, k: 290, yaw: -100 }, 1420], ["RAIL hug2", FM.hugBoat({ a: gran, b: nami }), 3.2, { x: 700, y: 860, k: 290, yaw: -130 }, 1420], ["THREE a", FM.plank({ a: gran }), 0.7, hd("THREE", "gran"), 1330], ["THREE b", FM.bail({ a: nami }), 0.3, hd("THREE"), 1330], ["THREE b2", FM.bail({ a: nami }), 0.95, hd("THREE"), 1330], ["THREE c", FM.row({ a: nami }), 0.3, hd("THREE"), 1330], ["HEAR", FM.holdUp({ a: nami }), 1.5, hd("HEAR"), 1500], ["WAIT", FM.waistDeep({ a: nami }), 1, hd("WAIT"), 1240], ["FACE_G", FM.nod({ a: gran }), 1.7, hd("FACE_G", "gran")], ["ROW", FM.row({ a: nami }), 0.8, hd("ROW"), 1590], ["SHORE", FM.runSurf({ a: nami }), 2.4, hd("SHORE"), 1440], ["LISTEN", FM.standTwo({ a: gran, b: nami }), 3, hd("LISTEN", "gran"), 1330], ["FIND", FM.find({ a: nami }), 2.6, { x: 540, y: 800, k: 330, yaw: 0 }], ["HOLD", FM.cheek({ a: nami, b: gran }), 1.5, hd("HOLD")], ["HOLD 2", FM.cheek({ a: nami, b: gran }), 3.6, hd("HOLD")], ["LAST", FM.fromBehind({ a: nami }), 2, hd("LAST"), 1690]].filter(([n]) => !only || only.split(",").some((q) => n.startsWith(q)));
    const cols = only ? 3 : 8, sc = only ? 0.42 : 0.2; let s = ""; L.forEach(([n, m, t, h, line, tilt], i) => { FY.mood(/FIND|HOLD|LAST/.test(n) ? "dawn" : "lamp"); resetIds(); const f = m.at(t), cam = aimCam(m, t, h, { tilt }), v = scene(f.people, f.solids, cam).svg.replace(/(id="|#)(mb|fy)/g, `$1v${i}$2`); console.log(n, (v.length / 1024).toFixed(0), "KB"); s += `<svg x="${(i % cols) * 1080}" y="${Math.floor(i / cols) * 1920}" width="1080" height="1920" viewBox="0 0 1080 1920">${bg(1080, 1920)}${v}${line ? `<path d="M0 ${line}H1080" stroke="#fff" stroke-width="4" stroke-dasharray="20 20"/>` : ""}<rect width="1080" height="1920" fill="none" stroke="#000" stroke-width="8"/>${label(20, 70, n, 60)}</svg>`; });
    await shot(name, cols * 1080, Math.ceil(L.length / cols) * 1920, s, only ? 1200 / (cols * 1080) : 1500 / (cols * 1080)); void sc;
  },
  // four close faces of one person at k 600
  async close(name, n = "nami", list, moodName = "lamp") {
    const m = n === "nami" ? await import("./fy-nami.mjs") : await import("./fy-gran.mjs"), H = m.namiHead ?? m.granHead; FY.mood(moodName); FY.resetIds(); const L = (list ?? (n === "nami" ? "search,strength,dawn,drenched" : "shout,sayNo,gentle,strain")).split(","); let s = bg(1600, 1600);
    L.forEach((e, i) => { const h = H({ x: 400 + (i % 2) * 800, y: 420 + Math.floor(i / 2) * 790, k: 600, yaw: (n === "nami" ? [-14, 26, 70, 180] : [-14, 26, 0, 12])[i], expr: e, t: 1.3 + i, wet: /drench|sayNo|shout|strain/.test(e) ? 1 : 0, blink: 0, log: false, rim: [{ side: 1 }, { side: -1, col: FY.E?.rimIce }][i % 2] }); console.log(e, ((h.back + h.front).length / 1024).toFixed(0), "KB"); s += h.back + h.front; }); await shot(name, 1600, 1600, s, 0.75);
  },
  // 12 pictures a second of the fast moves, one strip each
  async motion(name, only) {
    const { FM } = await import("./fy-moves.mjs"); FY.mood("lamp"); reset(); const a = await who("nami"), g = await who("gran"), N = 14, cw = 170, rh = 300;
    const L = [["knock", FM.knockRail({ a }), 1.42, 35, 52, 250], ["over the rail", FM.overRail({ a: g }), 0.25, -30, 44, 250], ["smash", FM.smash({ a: g }), 0.35, 14, 50, 250], ["row", FM.row({ a }), 0, 15, 50, 260], ["holdOut", FM.runSurf({ a }), 0.7, 60, 50, 260], ["nod", FM.nod({ a: g }), 0.7, 12, 88, 440]].filter(([n]) => !only || only.split(",").includes(n)); let s = bg(N * cw, L.length * rh);
    L.forEach(([n, m, t0, yaw, k, y], r) => { for (let i = 0; i < N; i++) { const t = t0 + i / 12, f = m.at(t); s += `<svg x="${i * cw}" y="${r * rh}" width="${cw}" height="${rh}" viewBox="0 0 ${cw} ${rh}">${scene(f.people, f.solids, camera({ x: cw / 2 - (n === "holdOut" ? 20 : n === "smash" ? 20 : 0), y, k, yaw })).svg}</svg>` + label(i * cw + 4, r * rh + 16, i ? t.toFixed(2) : `${n} ${t.toFixed(2)}`, 14); } });
    await shot(name, N * cw, L.length * rh, s, 1200 / (N * cw));
  },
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
