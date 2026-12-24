// proof of the forest: node proof/forest.mjs [roots | night | day | frogs] [out]     (stand-ins only: grey people, no finished figures)
import * as CU from "../../../../../tools/svg2d/lib/legend-cu-look.mjs"; import * as CP from "../../../../../tools/svg2d/lib/legend-cu-plan.mjs"; import * as F from "../../../../../tools/svg2d/lib/legend-cu-forest.mjs"; import { trail, print } from "../../../../../tools/svg2d/lib/legend-cu-prints.mjs"; import { snap } from "../tools/snap.mjs";
const [what = "roots", out = `out/forest/${what}.jpg`] = process.argv.slice(2);
const doll = ([x, y, k], col = "#5f7fa8") => `<g opacity=".85"><circle cx="${x}" cy="${y}" r="${k * .5}" fill="#a87850"/><path d="M${x - k * .8} ${y + k * .6}h${k * 1.6}l${k * .2} ${k * 2}h${-k * 2}z" fill="${col}"/></g>`;
const beast = ([x, y, h]) => `<g opacity=".9"><path d="M${x} ${y - h * .4}L${x + h * .7} ${y - h * .3}L${x + h * .75} ${y + h * 1.6}H${x + h * .4}L${x + h * .3} ${y + h * .5}Z" fill="#4a3428"/><ellipse cx="${x}" cy="${y}" rx="${h * .38}" ry="${h * .6}" fill="${CU.E.flameO}"/><ellipse cx="${x}" cy="${y}" rx="${h * .25}" ry="${h * .46}" fill="${CU.M.bark}"/></g>`;
const shot = (mood, view, o, mid = () => "", people = "") => { CU.resetIds(); CU.mood(mood); const t0 = performance.now(), R = F.forest(view, { t: 1.3, ...o }), ms = performance.now() - t0, m = mid(CP.CAMS[view] && CP.cam(CP.CAMS[view]), R); const kb = Object.values(R).filter((v) => typeof v === "string").reduce((s, v) => s + v.length, 0) / 1024; console.log(view, Math.round(kb) + " KB", Math.round(ms) + " ms"); if (/NaN|undefined/.test(R.back + R.ground + R.front + R.light)) console.log("BAD numbers in", view); return { label: view, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${CU.defs()}${R.back}${R.ground}${m.svg ?? m}${people}${m.smoke ?? ""}${R.front}${R.light}${CU.grade()}${CU.vignette()}${CU.grain(1)}</svg>` }; };
const V = CP.VIEWS, S = {
  roots: () => [
    shot("night", "ROOTS", { lamp: { at: [255, 1500], r: 700, a: 1 }, fire: { at: [610, 700], a: .8 } }, (c) => trail("it", [[-3, .3], [3, .22]], { cam: c, t: 1.3, step: .62 }), beast(V.ROOTS.people.it) + doll(V.ROOTS.people.hunter)),
    shot("night", "ROOTS", {}, (c) => trail("it", [[-3, .3], [3, .22]], { cam: c, t: 1.3, step: .62 }))],
};
const list = S[what](); await snap(list, out, { w: +(process.argv[4] ?? 480), cols: 3 });
