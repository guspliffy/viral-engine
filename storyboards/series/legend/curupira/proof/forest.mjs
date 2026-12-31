// proof of the forest: node proof/forest.mjs [roots | night | day | frogs | look | all (the four sheets for the director)] [out] [w]     (stand-ins only: grey people, no finished figures)
import * as CU from "../../../../../tools/svg2d/lib/legend-cu-look.mjs"; import * as CP from "../../../../../tools/svg2d/lib/legend-cu-plan.mjs"; import * as F from "../../../../../tools/svg2d/lib/legend-cu-forest.mjs"; import { trail, print } from "../../../../../tools/svg2d/lib/legend-cu-prints.mjs"; import { snap } from "../tools/snap.mjs";
const [what = "roots", out = `out/forest/${what}.jpg`] = process.argv.slice(2);
const doll = ([x, y, k], col = "#5f7fa8") => `<g opacity=".85"><circle cx="${x}" cy="${y}" r="${k * .5}" fill="#a87850"/><path d="M${x - k * .8} ${y + k * .6}h${k * 1.6}l${k * .2} ${k * 2}h${-k * 2}z" fill="${col}"/></g>`;
const beast = ([x, y, h]) => `<g opacity=".9"><path d="M${x} ${y - h * .4}L${x + h * .7} ${y - h * .3}L${x + h * .75} ${y + h * 1.6}H${x + h * .4}L${x + h * .3} ${y + h * .5}Z" fill="#4a3428"/><ellipse cx="${x}" cy="${y}" rx="${h * .38}" ry="${h * .6}" fill="${CU.E.flameO}"/><ellipse cx="${x}" cy="${y}" rx="${h * .25}" ry="${h * .46}" fill="${CU.M.bark}"/></g>`;
const shot = (mood, view, o, mid = () => "", people = "") => { CU.resetIds(); CU.mood(mood); const t0 = performance.now(), R = F.forest(view, { t: 1.3, ...o }), ms = performance.now() - t0, m = mid(CP.CAMS[view] && CP.cam(CP.CAMS[view]), R); const kb = Object.values(R).filter((v) => typeof v === "string").reduce((s, v) => s + v.length, 0) / 1024; console.log(view, Math.round(kb) + " KB", Math.round(ms) + " ms"); if (/NaN|undefined/.test(R.back + R.ground + R.front + R.light)) console.log("BAD numbers in", view); return { label: view, svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1920">${CU.defs()}${R.back}${R.ground}${m.svg ?? m}${people}${m.smoke ?? ""}${R.front}${R.light}${CU.grade()}${CU.vignette()}${CU.grain(1)}</svg>` }; };
const V = CP.VIEWS, S = {
  roots: () => [
    shot("night", "ROOTS", { lamp: { at: [255, 1500], r: 700, a: 1 }, fire: { at: [610, 700], a: .8 } }, (c) => trail("it", [[-3, .3], [3, .22]], { cam: c, t: 1.3, step: .62 }), beast(V.ROOTS.people.it) + doll(V.ROOTS.people.hunter)),
    shot("night", "ROOTS", {}, (c) => trail("it", [[-3, .3], [3, .22]], { cam: c, t: 1.3, step: .62 }))],
  night: () => { const lamp = (x, y, r = 700, a = 1) => ({ at: [x, y], r, a }), P = V; return [
    shot("night", "PRINTLOW", { fire: lamp(760, 300, 900, .8) }, (c) => trail("it", [[-3, .3], [3, .12]], { cam: c, t: 1.3, step: .62 })),
    shot("night", "PRINTLOW", { near: true, lamp: lamp(300, 500, 900) }, (c, R) => print("it", { cam: R.at.cam, pos: [0, 0], toes: 150, foot: "R", glow: 1, t: 1, deep: true })),
    shot("night", "GIANT", { lamp: lamp(690, 1180, 620), smoke: .7, frogs: [{ sing: 1 }, { sing: .6, look: .5 }, { sing: 0, still: 1, look: -1 }] }, () => "", doll(P.GIANT.people.hunter)),
    shot("night", "BIG", { fire: lamp(540, 760, 1000, 1) }, () => "", beast(P.BIG.people.it)),
    shot("night", "FACE", { fire: lamp(540, 900, 900, 1) }, () => "", beast(P.FACE.people.it)),
    shot("night", "FALL", { lamp: lamp(430, 1560, 420, .7), fire: lamp(760, 720, 800, .8) }, () => "", doll(P.FALL.people.hunter)),
    shot("night", "EYES", { lamp: lamp(540, 1480, 900, .5) }, () => "", doll(P.EYES.people.hunter)),
    shot("night", "SEARCH", { lamp: lamp(330, 1230, 720) }, () => "", doll(P.SEARCH.people.hunter)),
    shot("night", "TOES", { lamp: lamp(860, 1100, 760), fire: lamp(430, 1400, 500, .3) }, (c) => print("it", { cam: c, pos: [-.12, .1], toes: 120, foot: "R", glow: 1, t: 1, deep: true }), doll(P.TOES.people.hunter))]; },
  day: () => { const P = V, lamp = (x, y, r = 700, a = 1) => ({ at: [x, y], r, a }), ab = (camX, o = {}) => shot("night", "ABOVE", { camX, ...o }, (c, R) => trail("it", [[-1, 0], [9.7, 0]], { cam: R.at.cam, t: 1.3 })); return [
    shot("day", "TREEDAY", {}, () => "", doll(P.TREEDAY.people.hunter)), shot("day", "LEAVES", {}, () => "", beast(P.LEAVES.people.it)), shot("eve", "LEAVES", { smoke: 1 }, () => "", beast(P.LEAVES.people.it)),
    shot("day", "CLEAR", {}, () => "", doll(P.CLEAR.people.hunter)), shot("day", "CLEAR", { late: 1 }, () => "", doll(P.CLEAR.people.hunter)),
    ab(0, { lamp: lamp(300, 960, 420) }), ab(760, { lamp: lamp(540, 960, 420) }), ab(1520, { lamp: lamp(400, 960, 420), fire: lamp(720, 960, 560) }),
    shot("night", "ROOTS", { lamp: lamp(255, 1500), fire: lamp(610, 700, 900, .8) }, (c) => trail("it", [[-3, .3], [3, .22]], { cam: c, t: 1.3, step: .62 }))]; },
  frogs: () => { CU.resetIds(); CU.mood("night"); const L = [[{ sing: 1 }, .1], [{ sing: 1 }, .45], [{ sing: .5, look: 1 }, .45], [{ still: 1, look: -1 }, .45]].map(([o, t], i) => F.frog({ x: 290 + (i % 2) * 500, y: 700 + Math.floor(i / 2) * 560, k: 420, t, seed: 1 + i, ...o })).join(""); return [{ label: "frogs", svg: `<rect width="1080" height="1920" fill="${CU.M.far}"/>` + L }]; },
};
S.look = () => { const a = S.night(), b = S.day(); return [a[0], a[2], b[0], b[6]]; };
const SHEETS = "/mnt/project-files/videos/folklore-legend/curupira/sheets/";
if (what === "all") {
  const { readFileSync } = await import("node:fs"), key = readFileSync(new URL("../design/ref/key-i1-v3.jpg", import.meta.url)).toString("base64"), r = S.roots(), n = S.night(), d = S.day();
  r[0].label = "ROOTS with stand-ins, both lights"; r[1].label = "ROOTS bare"; n[1].label = "PRINTLOW near (15B)"; d[1].label = "LEAVES 4B"; d[2].label = "LEAVES 6B, smoke"; d[4].label = "CLEAR late 1 (7C)"; [0, 760, 1520].forEach((c, i) => { d[5 + i].label = "ABOVE camX " + c; });
  await snap([{ label: "key-i1-v3", svg: `<image href="data:image/jpeg;base64,${key}" width="1080" height="1920"/>` }, ...r], SHEETS + "forest-1.jpg", { w: 390, cols: 3 }); await snap(n, SHEETS + "forest-2.jpg", { w: 232, cols: 5 }); await snap(d.slice(0, 8), SHEETS + "forest-3.jpg", { w: 290, cols: 4 }); await snap(S.frogs(), SHEETS + "forest-frogs.jpg", { w: 760, cols: 1, crop: [0, 330, 1080, 1000] }); process.exit(0);
}
const list = S[what](); await snap(list, out, { w: +(process.argv[4] ?? (what === 'roots' ? 480 : what === 'look' ? 590 : 232)), cols: what === 'look' ? 2 : 5 });
