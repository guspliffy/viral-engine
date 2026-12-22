// Izanami: THE LIGHTNING SNAKE. A2, 22 Dec 2026.
// ============================== USAGE ==============================
//   import { snake, eight } from "./folklore/cast/iz-snake.mjs";   IZ.mood(...) first
//   snake({ path: [[x, y], ...] (root first) | coil: [x, y, r] (asleep, curled up), len px, w px (body width), out 0..1 (how far the head is along the path; the body follows, what is not out yet stays hidden at the root),
//           wake 0..1, eyes 0..1, look: [x, y] | null, t, seed }) -> { back, front, at: { head } }
//   eight({ paths: [8 paths], w, out: 0..1 | (i) => 0..1, wake, look, t, seed }) -> { back, front, at: { heads } }
// ===================================================================
import * as IZ from "../../legend-iz-look.mjs";
const { E } = IZ;
export function snake(st) {
  const c = st.coil, p = c ? Array.from({ length: 14 }, (_, i) => [c[0] + c[2] * (1 - i / 18) * Math.cos(i * .7), c[1] + .6 * c[2] * (1 - i / 18) * Math.sin(i * .7)]) : st.path, n = c ? p.length : Math.max(2, Math.ceil(p.length * (st.out ?? 1))), q = p.slice(0, n), h = q[q.length - 1], w = st.w ?? 24;
  return { back: "", front: `<path d="M${q.map((a) => a.map(Math.round)).join("L")}" fill="none" stroke="${E.snake}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${h[0]}" cy="${h[1]}" r="${w}" fill="${E.snakeCore}"/>`, at: { head: h } };
}
export function eight(st) { const a = (st.paths ?? []).map((path, i) => snake({ ...st, path, out: typeof st.out === "function" ? st.out(i) : st.out, seed: (st.seed ?? 1) + i })); return { back: "", front: a.map((s) => s.front).join(""), at: { heads: a.map((s) => s.at.head) } }; }
