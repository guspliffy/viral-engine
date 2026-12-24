// The rake or the broom (Pesta): SMALL THINGS of both houses. C1 (Opus 5.6), 24 Dec 2026.
// ============================== USAGE ==============================
//   import * as TH from "./legend-pe-things.mjs";      every thing: (o) -> { svg, back, front, at }   svg = back + front; o.light = { x, y, r, k, amb } (default: a warm light from the left), o.lw ink px, o.dust 0..1, o.t seconds
//   bowl({ x, y, w, fill 0..1, steam 0..1, t, tilt deg, kind: 0 | 1 | 2 })   x, y = middle of the RIM, w = its width. A spoon goes between back and front. at.soup [x, y]
//   spoon({ x, y, len, ang, soup 0..1 })   x, y = where the hand holds it (the middle of the handle), ang = where the bowl of the spoon points (deg, 0 right, 90 down). at.tip, at.end
//   comb({ x, y, len, ang, feather 0..1 })   bone comb with one row of teeth; x, y = its grip, ang = where the teeth point. feather = the white feather caught in it. at.teeth, at.feather
//   stool({ x, y, w, h })   x, y = middle of the seat's top edge; three legs, h down to the floor. at.floor
//   stone({ x, y, w, rot })   the stone she digs with (BURY); x, y = its middle, fits a small mitten: at.grip, at.tip (the edge that hits the ice)
//   bread({ x, y, w, cut 0..1 })   flat round loaf, x, y = middle of its foot         jug({ x, y, h, pour deg })   x, y = middle of its foot; at.lip, at.handle
// No random, no clock.
import * as PE from "./legend-pe-look.mjs";
const { M, E } = PE;
const g = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r})">${s}</g>`, sh = (d, f) => `<path d="${d}" fill="${f}" stroke="${E.ink}" stroke-width="5" stroke-linejoin="round"/>`;
const P = (a, at) => ({ svg: a, back: a, front: "", at });
export const bowl = ({ x = 540, y = 900, w = 160 } = {}) => P(sh(`M${x - w / 2} ${y}H${x + w / 2}Q${x + w * 0.4} ${y + w * 0.45} ${x} ${y + w * 0.45}T${x - w / 2} ${y}Z`, M.wood), { soup: [x, y] });
export const spoon = ({ x = 540, y = 900, len = 160, ang = 0 } = {}) => P(g(x, y, ang, sh(`M${-len / 2} -5H${len * 0.3}V5H${-len / 2}Z`, M.wood)), {});
export const comb = ({ x = 540, y = 900, len = 120, ang = 90 } = {}) => P(g(x, y, ang, sh(`M-10 ${-len / 2}H30V${len / 2}H-10Z`, M.feather)), {});
export const stool = ({ x = 540, y = 900, w = 200, h = 200 } = {}) => P(sh(`M${x - w / 2} ${y}H${x + w / 2}V${y + 30}H${x - w / 2}Z`, M.pine), { floor: y + h });
export const stone = ({ x = 540, y = 900, w = 120, rot = 0 } = {}) => P(g(x, y, rot, sh(`M${-w / 2} 0L0 ${-w * 0.35}L${w / 2} 0L0 ${w * 0.35}Z`, M.stone)), { grip: [x, y] });
export const bread = ({ x = 540, y = 900, w = 200 } = {}) => P(sh(`M${x - w / 2} ${y}Q${x} ${y - w * 0.6} ${x + w / 2} ${y}Z`, M.wood), {});
export const jug = ({ x = 540, y = 900, h = 200 } = {}) => P(sh(`M${x - h * 0.3} ${y}V${y - h}H${x + h * 0.3}V${y}Z`, M.pot), {});
