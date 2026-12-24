// What time is it?: THE YARD, THE FRONT OF THE BLOCK, THE SCHOOL, THE STAIRCASE (Y, creative director, 24 Dec 2026). This file = yard() + the one import for all four sets.
// ============================== USAGE ==============================
//   import { yard, facade, school, stairs, inWin } from "./legend-bv-yard.mjs";   BV.resetIds(); BV.mood(...) first, as always
//   const s = yard("HOOK", t, { ... });   every set returns { back, mid, front, light, at }: svg strings in screen px + anchors
//   DRAW ORDER (all sets):  s.back  ->  whoever is INSIDE a window / behind the door gap: inWin(s.at, svg)  ->  s.mid  ->  car, driver, people outside  ->  s.front  ->  s.light  ->  snow(), BV.grade(), BV.vignette(), BV.grain()
//   Wrap everything (set + car + people) in one <g transform="${BP.cam(...)}">. Falling snow is yours, never in here. All pictures bleed 60 px over every edge (HOOK: enough for the way up to the dial).
//   at   { ground (y where feet / wheels stand), lamp: {x,y} | null, dial: {x,y,r} | null, win: {x0,x1,y0,y1} (the opening for inWin), clip (path d of it), cam (SHOUT only, below) }
//   inWin(at, svg)   svg clipped to the opening at.clip (Lena in SHOUT + school, old Lena in YARDDAY, the family in FLOOR).
// yard(view, t, { time = BP.TIME[1].church, dialZoom = 1, behind = "yard" })
//   HOOK (moods eve | dusk, the same drawing; in 31 pass time: BP.TIME[31].church)   dialZoom = the zoom you use on the dial right now (1..3.2): the tower's ink gets finer with it; detail is always there. For shot 21: BP.cam(z, [845, 300], [dx, dy]).
//   GAP  behind "yard" (3a) | "window" (13b: the torn-open kitchen window behind her, dark)      PASS (4)   ARM (6, mood morning)   YARDDAY, MITTEN (27, mood day; at.win = the old woman's window)
// facade(view, t, { lamp = 1, kitchenLight = 1, open = 1, pan = 0, gust = 1, prints = 1 })
//   DOORWAY, SQUEEZE, SLEEVE (mood eve)     lamp 0..1 the light over the door
//   SHOUT   at.win = her open window (Lena through inWin or, leaning out, simply after s.mid). open 0..1 the casements fly open (swing on with t), gust = snow blowing in past the curtains. pan 0..1 = from her window down to the yard and close to the car:
//           the set is already moved; put the SAME move on Lena and the car: <g transform="${s.at.cam}">...</g>, both at their BP numbers. Do not wrap the set in it.
//   DUSK    kitchenLight 1..0 the third-floor window goes out (its glow on the snow with it); prints 0..1 = how much of the long narrow footprints from the door to the car is there; lamp = the door lamp
// school(view, t, { car = 1 })   INCAR: at.win = the lit classroom window (Lena through inWin). SCHOOL: at.win = the big pane; s.mid = frame + reflections (car 0..1 = the long black car in the pane).      mood morning
// stairs(view, t, { lift = 0, open = 1 })
//   STAIRS (mood stair)   lift 0..1 the lit cabin climbs from under the first floor to the third (BP floors 1700, 1250, 800); rope, weight and the cage's shadow pattern all follow from lift alone. at.lift = {x, y} the light.
//   FLOOR (mood stair)    at.win = the warm gap: the family through inWin at BP's numbers, then s.mid (door, frame, tiles), then the shoes. open 0..1 = how bright the hall is.
import * as BV from "./legend-bv-look.mjs";
import * as BP from "./legend-bv-plan.mjs";
export { facade, school } from "./legend-bv-facade.mjs";
export { stairs } from "./legend-bv-stairs.mjs";
export { inWin } from "./legend-bv-yard-kit.mjs";
import { box } from "./legend-bv-yard-kit.mjs";
export function yard(view, t = 0, o = {}) {
  const M = BV.M, V = BP.VIEWS[view]; if (!V) throw new Error("yard: no view " + view);
  const d = V.dial, g = V.ground ?? 1500, w = V.win3 && { x0: V.win3.x - 60, x1: V.win3.x + 60, y0: V.win3.y - 70, y1: V.win3.y + 70 };
  return { back: box(-60, -60, 1200, 2040, M.sky) + box(-60, 0, 430, 1000, M.block) + (d ? box(d.x - d.r * 1.25, -60, d.r * 2.5, 1100, M.church) : "") + (w ? box(w.x0, w.y0, 120, 140, M.lit) : "") + box(-60, Math.min(980, g - 100), 1200, 1100, M.snow), mid: "", front: "", light: "", at: { ground: g, lamp: V.lamp ?? null, dial: d ?? null, win: w, clip: w ? `M${w.x0},${w.y0}H${w.x1}V${w.y1}H${w.x0}Z` : "" } };
}
