// Gate board of After you's people (B): every move of person3 in its view, one after the other. Look only.   node tools/svg2d/limbgate.mjs tools/svg2d/scenes/bt-people-proof.mjs
import * as BT from "../lib/legend-bt-look.mjs";
import { SHOTS } from "../lib/folklore/cast/bt-people-proof.mjs";
import { person3 } from "../lib/folklore/base/people/betobeto.mjs";
export const W = 1080, H = 1920, FPS = 30, TIMELINE = []; let T = 0;
const DUR1 = { bowOut: 1.6, armOut: 3.6, throwGrab: 2, tiptoe: 2.6, search: 2.4, whirl: 2.4, bolt: 2.6, slideSit: 3, handUp: 2.2, lift: 2.2, bow: 3.2 };
for (const [who, move, view] of SHOTS) { const d = DUR1[move] ?? 1.2; TIMELINE.push({ id: `${who}_${move}_${typeof view === "string" ? view : "x"}`, at: T, t0: T, t1: T + d, end: T + d }); T += d; }
export const DUR = T;
export function draw(t) { BT.resetIds(); BT.mood("night"); let i = TIMELINE.findIndex((s) => t < s.t1); if (i < 0) i = TIMELINE.length - 1; const [who, move, view, , o] = SHOTS[i]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${BT.M.night2}"/>${person3(who, move, t - TIMELINE[i].t0, view, o).svg}</svg>`; }
