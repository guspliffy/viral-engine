import * as GD from "./legend-gd-look.mjs";
import { DRAW1 } from "./legend-gd-room-views1.mjs";
import { DRAW2 } from "./legend-gd-room-views2.mjs";
import { DRAW3 } from "./legend-gd-room-top.mjs";
const DRAW = { ...DRAW1, ...DRAW2, ...DRAW3 };
export const VIEWS = () => Object.keys(DRAW);
export function room(view, t = 0, o = {}) {
  const st = { lamp: 1, door: 1, dawn: 0, past: 0, rock: 0, bed: 0, gap: 0, bang: 0, cold: 0, mound: 0, deg: 0, turn: 0, ...o }, r = DRAW[view](t, st), pack = (s) => (s ? GD.compact(s, { id: GD.uid("c") }) : "");
  return { back: pack(r.back), doorFront: pack(r.doorFront), mid: pack(r.mid), front: pack(r.front), over: pack(r.over), at: r.at };
}
