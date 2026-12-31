// Teke Teke: MIKA'S HOME (shots 16-32): hall, warm room, under the table. A4 (Opus 5.6), 22 Dec 2026. Colours = legend-tt-look.mjs, framings + anchors = legend-tt-plan.mjs; drawn after key-I5, key-I8.
// ============================== USAGE ==============================
//   import * as TH from "./legend-tt-home.mjs";
//   per frame: TT.resetIds(); TT.mood("hall" | "room" | "under") FIRST; const S = TH.home("ROOM", t, { frame: "a" });
//   draw order:  S.back -> people -> S.mid -> hands, scarf, props ON the table -> S.front -> S.light -> TT.grade() TT.vignette() TT.grain(). A camera move = ONE <g transform="${TP.cam(...)}"> round all of it (everything is drawn 100 px past the frame; zoom >= 1, drift <= 60 px).
//   returns { back, mid, front, light, at, rim }     at.<name> = screen anchors (table below), S.pt(name) = the same or null     rim = { x, y, col, a }: where the main light stands; TH.rimFrom(view, x, o) -> { side: -1 | 1, col, a } ready for a head at screen x
//   VIEWS (o.frame picks the framing)          who goes where
//     HALL | HALL2 "a" (Grandma) "b" (Mika) | DOOR | BOLT "a" (at the door) "b" (floor)    everything is in back; people after it. HALL mood
//     ROOM | TWO | SHADOW | ALONE "mika" "hana" | CLIMB "a" (over the table)               people sit BEHIND the table: after back, before mid. Somebody ON the table (31) after mid. ROOM mood
//     CLIMB "b" | WALL                                                                      people after back; front = the near quilt corner, bottom right. ROOM mood
//     UNDER                                                                                 legs, Hana, Teke Teke after back; front = the near hem. UNDER mood
//   o, HALL views:  glass "<svg>" = A1's glassShape groups in SCREEN px: they stand IN the milky glass (clipped, tinted 0.86 = o.glassA, milk + frost + bars over them)    fog 0..1 (default 0.25)    lamp 0..1 (weak bulb, default 0.6)
//                   bolt 0..1, shake 0..1 (door trembles 3 px): use  ...TH.boltAt(t, t0)  = shoots in 5 f, then the shake dies in 8 f     gap 0..1 (BOLT b: how open the dark slot under the door is, default 1; the sheet starts at at.gap.y, drawn after back)
//   o, ROOM views:  lamp 0..1 (ceiling lamp, default 1)   kitchen 0..1 (light behind the paper door, default 1)   paper "<svg>" = Grandma's shadow as plain dark shapes (fill at.paper.tint) in SCREEN px: clipped to the paper, multiplied at 0.72 (o.paperA), bars over it (also WALL, left edge)
//                   heat 0..1 (glow under the hem)   bulge 0..1 at bulgeX (default Hana's place): the far quilt is pushed up; she is drawn over it, after back    things false | bowl / cup / loose false   bowlU cupU looseU 0..1 = where they stand from left to right (move them out of the way of elbows, scarf, Hana)
//   o, UNDER:       flicker 0..1 (heater ducks: a short 0 -> 1 -> 0)   lamp 0..1 (heater, default 1; it always trembles a little)   lift 0..1 at liftX (0..1, default 0.66): the near hem heaves up, light of the room under it
//   at:  HALL views  glass { x0 y0 x1 y1, leaves: [{ x0 x1 } x2], tint }  door { x0 x1 y0 y1 }  bolt [x, y]  gap { x0 x1 y }  floor shoes bag bulb phone [x, y]; BOLT b: sheetEnd [x, y]
//        ROOM views  paper { x0 y0 x1 y1, tint }  tableFar / tableNear { x0 x1 y } (top's edges; elbows between them)  table hem lamp drawing tv mat bowl cup loose [x, y]        UNDER  heater eyes lift mat table [x, y]
//   TH.table(view, t, o) -> { quiltBack, top, quiltFront, things, defs }: the table alone, same o, when somebody must go between its layers (order: quiltBack, person, quiltFront, top, things); then call home(view, t, { ...o, table: false }).
//   TH.tangerine({ x, y, k, ang, leaf, shadow, seed }) x y = its middle, k = width px (bowl: 45 in ROOM, 64 TWO, 80 ALONE), ang = degrees rolled; TH.rollAng(dx, k) = the angle after dx px without sliding
//   TH.knit(x, y, k) the basket with the half-knitted mitten    TH.steam(x, y, k, t)
// Planted, never point at them: the drawing of two girls under one red scarf (ROOM, WALL), notches of two children's heights on the post (WALL), four mittens = two pairs, three straw places with one pair of clogs (HALL).
// Blue belongs to the glass and to the sheet: nothing in the room is blue. No letters. Pure function of (view, t, o). Files: -kit (pens, small things), -hall, -room, -under; proof: legend-tt-home-proof.mjs.
import { TT, E, clamp, steam as steam_, tangerine as tangerine_ } from "./legend-tt-home-kit.mjs";
import { under } from "./legend-tt-home-under.mjs";
import { room, tableLayers, onTable, knitting, TABLES, THINGS, BULGE, keyOf } from "./legend-tt-home-room.mjs";
import { hall } from "./legend-tt-home-hall.mjs";
export const VIEW_NAMES = ["HALL", "HALL2", "DOOR", "BOLT", "ROOM", "TWO", "ALONE", "SHADOW", "CLIMB", "WALL", "UNDER"];
const rd = (v) => (typeof v === "number" ? Math.round(v * 10) / 10 : Array.isArray(v) ? v.map(rd) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, q]) => [k, rd(q)])) : v), tidy = (at) => Object.assign(at, rd(at));
const px = (t = 0) => ({ s: 1, t, at: {}, defs: { s: "" } });
export function home(view, t = 0, o = {}) {
  if (!VIEW_NAMES.includes(view)) throw new Error(`tt home: no view "${view}" (have ${VIEW_NAMES.join(", ")})`);
  const X = px(t), r = view === "UNDER" ? under(X, t, o) : /HALL|DOOR|BOLT/.test(view) ? hall(view, X, t, o) : room(view, X, t, o);
  return { ...r, back: `<defs>${X.defs.s}</defs>` + r.back, at: tidy(X.at), pt: (name) => X.at[name] ?? null };
}
export function table(view, t = 0, o = {}) { const X = px(t), k = keyOf(view, o), T = TABLES[k]; if (!T) throw new Error(`tt home: no table in ${view}`); const L = tableLayers(X, T, { bulgeX: BULGE[k], ...o }), things = onTable(X, T, { ...THINGS[k], ...o }, L.f); return { quiltBack: L.quiltBack, top: L.top, quiltFront: L.quiltFront, things, defs: `<defs>${X.defs.s}</defs>`, at: X.at }; }
export const tangerine = (o) => tangerine_({ s: 1, t: 0 }, o);
export const rollAng = (dx, k) => dx / (k / 2) * 180 / Math.PI;
export const knit = (x, y, k, t = 0) => knitting({ s: 1, t }, x, y, k, t);
export const steam = (x, y, k, t) => steam_({ s: 1, t }, x, y, k, t);
export function boltAt(t, t0) { const u = clamp((t - t0) * 30 / 5), a = (t - t0) * 30 - 4; return { bolt: u * u * (3 - 2 * u), shake: a > 0 && a < 9 ? 1 - a / 9 : 0 }; }
export function rimFrom(view, x = 540, o = {}) { const lamp = o.lamp ?? 1; if (view === "UNDER") return { side: x < 640 ? 1 : -1, col: E.rimWarm, a: 0.9 * lamp }; if (/HALL|DOOR|BOLT/.test(view)) { const gx = { HALL: 693, HALL2: o.frame === "b" ? 230 : 1000, DOOR: 540, BOLT: 800 }[view]; return { side: x < gx ? 1 : -1, col: E.rimSnow, a: 0.8 }; } return { side: view === "SHADOW" ? -1 : x < 540 ? 1 : -1, col: E.rimWarm, a: 0.75 * lamp }; }
