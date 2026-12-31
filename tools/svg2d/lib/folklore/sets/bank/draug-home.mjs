// Set bank: WAKE THE DEAD (draug, Norway), the home: one low log room on Christmas Eve. S3, 24 Dec 2026.
// A bank file only IMPORTS the video's libs (tools/svg2d/lib/legend-dr2-{home,look,props}.mjs) and wraps them.
// ============================== USAGE ==============================
//   import { SETS } from "./draug-home.mjs";      id: "draug-home" (TABLE WINDOW DOOR STRAW NIGHTWIN STRAWM)
//   svg body (no <svg> root, 1080 x 1920, includes DR.defs()):  S.draw("TABLE", t = 0, o = { mood, fire, candle, open, hole, tock, outside, ... })
//   o.mood "home" | "straw" | "morn" (default by view); every other key goes to home() (its header names them).      S.pool(view, t, o) -> the layers { back, mid, front, light, at }.
//   people = [x, y, k]: feet on the screen (often below the frame: close views) + head height k (px).
import * as DO from "../../../legend-dr2-home.mjs";
import * as DR from "../../../legend-dr2-look.mjs";
const MOOD = { TABLE: "home", WINDOW: "home", DOOR: "home", STRAW: "straw", NIGHTWIN: "straw", STRAWM: "morn" };
const WHAT = { TABLE: "at the long table with white cloth, candle and porridge bowls, window and blue cupboard behind", WINDOW: "close at the frosted window, a rubbed hole in one pane, juniper with paper hearts", DOOR: "over the table to the open plank door, snow blows in, one empty peg", STRAW: "night, low over the straw bed, embers, window above right with a far lantern", NIGHTWIN: "night, along the window wall to the white fireplace", STRAWM: "morning, very low in the straw, pink light through the window" };
const pool = (view, t = 0, o = {}) => { if (!MOOD[view]) throw new Error(`draug-home: no view "${view}" (have: ${DO.VIEW_NAMES.join(", ")})`); if (!o.keepMood) DR.mood(o.mood ?? MOOD[view]); return DO.home(view, t, o); };
const draw = (view, t = 0, o = {}) => { DR.resetIds(); const R = pool(view, t, o ?? {}); return DR.defs() + R.back + R.mid + R.front + R.light + DR.grade() + DR.vignette() + DR.grain(o?.seed ?? 7); };
const spots = (v) => { DR.resetIds(); DR.mood(MOOD[v]); return Object.entries(DO.home(v, 0, { grey: true }).people).map(([w, [x, y, k]]) => [x, Math.round(y + k * (w === "gran" ? 6 : 5)), k]); };
export const SETS = [{
  id: "draug-home", video: "draug", country: "Norway", look: DR, draw, pool,
  what: "one low Norwegian log room on Christmas Eve: brown round logs with moss in the joints, a white corner fireplace with a painted vine, plates and a wooden horse, a blue cupboard with painted flowers, a four-pane window with frost ferns, stockings on a string, a juniper twig with paper hearts, a long table with a white cloth, candle and carved bowls, straw on the floor, a cradle full of firewood, a log chair, a plank door with one low peg",
  tags: ["interior", "night", "morning", "winter", "christmas", "room", "house", "home", "log house", "window", "frost", "hearth", "fireplace", "fire", "candle", "table", "straw", "cupboard", "door", "europe", "norway", "folklore", "horror"],
  views: Object.fromEntries(DO.VIEW_NAMES.map((v) => [v, { what: WHAT[v], people: spots(v) }])),
}];
