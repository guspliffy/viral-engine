// The rake or the broom (Pesta): THE FOREST half of the winter. Use it through place() of legend-pe-winter.mjs (its header has the table).
import * as PE from "./legend-pe-look.mjs";
import * as PL from "./legend-pe-plan.mjs";
const { M, n, lerp, clamp } = PE;
export function forest(view, st = {}) {
  const V = PL.VIEWS[view], hz = V.hz ?? 700, R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const back = R(-200, -200, 1480, hz + 200, M.night2) + R(-200, hz, 1480, 1500, M.snow) + (view === "ROCK" ? R(0, 200, 700, 700, M.stoneD) : ""), wall = view === "SWEEP" ? R(V.wall.x0, V.wall.yTop, V.wall.x1 - V.wall.x0, (V.wall.yFoot - V.wall.yTop) * (st.wall ?? 1), M.snowL) : "";
  const p = V.path; return { back, mid: wall, front: "", glow: "", light: "", at: { girl: p && ((u) => ({ x: lerp(p.from[0], p.to[0], u), y: lerp(p.from[1], p.to[1], u), k: lerp(p.k0, p.k1, u) })), hole: V.hole && [V.hole.x, V.hole.y], branch: V.bird && [V.bird.x, V.bird.y], heaps: V.birds } };
}
export const fan = (u) => `<circle cx="540" cy="1300" r="${n(700 * clamp(u))}" fill="${M.snowL}" opacity="0.5"/>`;
