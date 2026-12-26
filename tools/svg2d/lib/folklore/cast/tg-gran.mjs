// THE TIGER GRANDMOTHER ("What are you eating, Grandma?"): head, neck, body, shadow. G1, 26 Dec 2026.
// ============================== USAGE ==============================
//   import * as TL from "../../legend-tg-look.mjs"; import * as GR from "./tg-gran.mjs";      TL.resetIds(); TL.mood(...) first, as always
//   const g = GR.gran({ pose, view, ...state })  -> { back, front, svg (= back + front), at }      her hands and forearms (T1) go on top, starting at at.cuffL / at.cuffR
//     view   a name out of TP.VIEWS: x, y, k (HEAD CENTRE on the screen, k = px hairline -> chin) come from there; x, y, k given by hand win
//     pose   "sit"  1, 24, 36: from the front; o.cut = screen y of the quilt (default TP quilt), nothing of her is drawn below it
//            "back" 4, 5: her crooked back to us. o.turn 0..1 brings the head round over the shoulder; at 1 it stands, full front, at x, y
//            "down" 21, 22: upside down over the rail. o.u 0 (out of the picture) .. 1 (at x, y). `back` (jacket, shoulders) belongs BEHIND the rail, `front` (head) before it
//            "loom" 38: over the children; shoulders fill the frame, black below     "dark" 33: only shawl, eye points, smile; the rest melts away
//            "lean" 6, 7, 16: small, front, half behind others (light version)        "near" 2, 3, 22, 35: the head and what the frame shows of the shoulders
//   const h = GR.head({ x, y, k, ...state })     -> { back, front, svg, at }  the head alone (back = shawl and hair behind the neck)
//   const s = GR.shadow({ x, y, k, jaw, ears: [L, R] 0..1 }) -> svg   6: her silhouette on the wall; x, y, k from TP.VIEWS.SHADOW.shadow
//   STATE (all optional, all pure numbers; the same for head() and gran())
//     yaw -60..60 (+ = her nose to the viewer's right)   pitch -25..25 (+ = looks down)   roll deg, clockwise (down: 180 by itself)   hang 0..1 (default by roll: hair, shawl ends, cheeks fall down the SCREEN)
//     lid 0 shut with pleasure .. .35 slit .. 1 open: black socket, one amber point    lidR = only the eye on the viewer's right (2)    look [x, y] -1..1 moves the points, in screen directions
//     jaw 0..1 = x.chew.open    pulse 0..1 = x.chew.pulse    (lips shut: the two together roll the chin sideways like a cow's)     cheek 0..1 the ball, ALWAYS on the viewer's right (side -1 = left)
//     smile 0..1    open 0..1 (jaw twice too long)    lips 0..1 (22: pushed forward)    talk 0..1     stripes .25 .. 1 (TP.STATE)
//     under 0..1 (default by mood) lamp from below .. 0 moon from the upper left       shawl 1 over the head .. 0 on the shoulders     ears default = 1 - shawl   earL, earR -1 (laid back) .. 1
//     lag [x, y] -1..1  how far hair, fringe and shawl ends trail behind a move: lag: GR.lagOf((t) => [x, y], t, k)        fine 0..1 detail (default by k)
//   at (screen px): mouth lipL lipR chin cheek eyeL eyeR crown knot (the thread starts here) shoulderL shoulderR [x, y];  cuffL cuffR [x, y, half width, direction deg of the arm]   L / R = viewer's side
//   READY CALLS per shot: tg-gran-proof.mjs, table CALLS.
import * as TL from "../../legend-tg-look.mjs";
import * as TP from "../../legend-tg-plan.mjs";
const { M, E } = TL;
const el = (x, y, a, b, f, e = "") => `<ellipse cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" rx="${a.toFixed(0)}" ry="${b.toFixed(0)}" fill="${f}" stroke="${E.ink}" stroke-width="6" ${e}/>`;
export const lagOf = () => [0, 0];
const place = (o) => { const v = o.view ? TP.VIEWS[o.view].gran : [540, 700, 330]; return { ...o, x: o.x ?? v[0], y: o.y ?? v[1], k: o.k ?? v[2] }; };
export function head(o) {
  o = place(o); const { x, y, k } = o, r = (o.roll ?? 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), P = (u, v) => [x + (u * c - v * s) * k, y + (u * s + v * c) * k], sd = c < 0 ? -1 : 1;
  const at = { mouth: P(0, .235), lipL: P(-.17 * sd, .235), lipR: P(.17 * sd, .235), chin: P(0, .5), cheek: P(.27 * sd, .165), eyeL: P(-.16 * sd, -.08), eyeR: P(.16 * sd, -.08), crown: P(0, -.66), knot: P(0, .62) };
  const back = el(x, y, k * .55, k * .68, M.shawl), front = el(x, y, k * .37, k * .5, M.gskin) + el(...at.cheek, k * .24 * (o.cheek ?? 1), k * .24 * (o.cheek ?? 1), M.gskinL) + el(...at.eyeL, k * .1, k * .06, M.socket) + el(...at.eyeR, k * .1, k * .06, M.socket) + el(...at.mouth, k * .15, k * .02 + k * .3 * (o.open ?? 0), M.mouth);
  return { back, front, svg: back + front, at };
}
export function gran(o) {
  o = place(o); const { x, y, k } = o, f = o.pose === "down" ? -1 : 1, h = head({ roll: f < 0 ? 180 : 0, ...o });
  const at = { ...h.at, shoulderL: [x - k * .75, y + k * .1 * f], shoulderR: [x + k * .75, y + k * .1 * f], cuffL: [x - k * 1.02, y + k * .55 * f, k * .13, 100 * f], cuffR: [x + k * 1.02, y + k * .55 * f, k * .13, 80 * f] };
  const back = el(x, y + k * .5 * f, k * 1.05, k * 1.5, M.jac) + h.back;
  return { back, front: h.front, svg: back + h.front, at };
}
export const shadow = (o) => el(o.x, o.y, o.k * .5, o.k * .6, M.wallD);
