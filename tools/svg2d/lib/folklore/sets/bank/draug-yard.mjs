// Set bank: WAKE THE DEAD (the draug, Norway): the snowy churchyard by the sea. 24 Dec 2026 (S1).
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-dr2-{yard,look,plan}.mjs) and wraps them.
// ============================== USAGE ==============================
//   import { SETS } from "./draug-yard.mjs";      const S = SETS[0];      // id "draug-yard"
//   svg body (no <svg> root, 1080 x 1920, includes DR.defs()):  S.draw("LONGROW", t = 0, o = { mood, graves, lids, pit, kelpOn, waterOver, snow, seaGlow, cam: { dx, dz, dh, dhead, zoom } ... })
//   Entry: { id, video: "draug", what, country: "Norway", tags, look (= legend-dr2-look.mjs), views: { <view>: { what, people: [[x, y, k]] } }, draw(view, t, o), pool(view, t, o) -> { back, mid, front, light, at } }.
//   o.mood "night" | "sea" | "won" | "morn" or [a, b, u] (default the view's own; o.threat 0..1 also works: < .35 morn, < .6 won, < .85 night, else sea). All other keys go to Y.yard (header of legend-dr2-yard.mjs).
//   For people use pool(): the draw order (behind the wall / in the yard / behind the near cross) stands in that header.
// VIEWS: ROW (one big cross left, wall, black sea) WALL (the wall across the picture) LONGROW (all twelve graves, church, sea) CHURCH (the white board wall as a screen) END (end of the row, tower) PIT (down onto the short open grave) GROUND (low at the foot of a grave).
import * as Y from "../../../legend-dr2-yard.mjs";
import * as DP from "../../../legend-dr2-plan.mjs";
import * as DR from "../../../legend-dr2-look.mjs";

const NAMES = ["ROW", "WALL", "LONGROW", "CHURCH", "END", "PIT", "GROUND"], OWN = { ROW: "night", WALL: "night", LONGROW: "won", CHURCH: "won", END: "morn", PIT: "morn", GROUND: "night" }, OPT = { END: { lids: true }, PIT: { lids: true, pit: 1 } };
const STAND = { ROW: [[-0.2, 17.6]], WALL: [[0.4, 18.4], [1.4, 18.6]], LONGROW: [[0.1, 5], [2.3, 4.2]], CHURCH: [[1.4, 9.4]], END: [[1.4, 18.85]], PIT: [], GROUND: [] }, HH = 0.27;   // metres; hh of a stock grown child
const moodOf = (v, o) => o.mood ?? (o.threat != null ? (o.threat < 0.35 ? "morn" : o.threat < 0.6 ? "won" : o.threat < 0.85 ? "night" : "sea") : OWN[v]);
const spots = (v) => STAND[v].map(([x, z]) => { const p = DP.at(DP.CAM[v], x, 0, z); return [Math.round(p.x), Math.round(p.y), Math.round(p.m * HH)]; });
function pool(name, t = 0, o = {}) {
  if (!NAMES.includes(name)) throw new Error(`draug-yard: no view "${name}" (have: ${NAMES.join(", ")})`);
  if (!o?.keepMood) DR.mood(...[].concat(moodOf(name, o ?? {}))); return Y.yard(DP.cam(name, o?.cam), t, { ...OPT[name], ...o });
}
export const SETS = [{
  id: "draug-yard", video: "draug",
  what: "a small snowy churchyard by the sea in northern Norway: one row of twelve grey wooden crosses with little snow-capped roofs, each with its own carving (a rusty wreath, a lantern without light, a carved bird), low snow graves held by stones, one free place at the end of the row, a dry stone wall with snow and icicles, black sea with a moon road and fjord mountains behind it, a small white board church with pointed windows, tarred shingle roof, bell tower and vane, two crooked birches; the graves can break open, carry dark coffin lids, a short open grave with hammer and earth heap, kelp on the wall, black water that pours over it; violet moon night with northern light, cold sea light, snow light, or a pink Christmas morning without sun",
  country: "Norway", tags: ["exterior", "night", "morning", "winter", "snow", "churchyard", "graveyard", "cemetery", "grave", "cross", "church", "wall", "sea", "fjord", "moon", "northern light", "birch", "coffin lid", "scandinavia", "norway", "folklore", "horror"], look: DR,
  views: Object.fromEntries(NAMES.map((v) => [v, { what: DP.VIEWS[v].what, people: spots(v) }])),
  draw(view, t = 0, o = {}) { DR.resetIds(); const R = pool(view, t, o ?? {}); return DR.defs() + R.back + R.mid + R.front + R.light + DR.grade() + DR.vignette() + DR.grain(o?.seed ?? 7); },
  pool,
}];
