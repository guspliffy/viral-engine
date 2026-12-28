// The Demon Lover: ready pictures the scenes share. Opus 5.6, 28 Dec 2026.
// ============================== USAGE ==============================
//   window picture of frame 0:  WINDOW(t, { out: svg of who floats outside, turn, crack, crack2, tremble, drop, over, sea })     -> wall, sea, frame.   JAMES0 / JANE0(t, o) = the two people of frame 0 (o overrides), JANE_OUT(t, o) = Jane outside, same palm, same size
//   pane(t, inner, { x0, x1, y1, crack })   one big pane close up, dark wood round it      side(t, { left, right, gx })   the glass seen from the edge: sea left, room right
//   night(a, x, y, r)  the dark of the room with a warm hole round the candle      knock(t, [t0, t1, t2]) -> { push 0..1 (hand back), hit 0..1, rings(x, y) }
//   roomWide(t, { out, curtain, puddle })   the room from far: window, floor       big(k)..: see each function
// ===================================================================
import * as DL from "./legend-dl-look.mjs";
import * as PP from "./legend-dl-people.mjs";
import * as ST from "./legend-dl-set.mjs";
const { S, R, INK, lerp, clamp, sm, ss, hit, shade, glow, cam, clipTo, rect, line, mix, fillP, brush } = DL;
export const P = PP.person;
export const WATER = { m: "#fffcf0", to: "#0e4a48", a: .03 };
export function knock(t, L, d = .16) { let push = 0, h = 0, ring = ""; for (const k of L) { const u = (t - k) / d; if (u > -1 && u < 0) push = Math.max(push, ss(1 + u)); h = Math.max(h, hit(t, k, .3)); } return { push, hit: h, rings: ([x, y]) => L.map((k) => ST.rings([x, y], (t - k) / .62)).join("") }; }
export const palmHand = (k = { push: 0 }, o = {}) => ({ at: [900 + 26 * k.push, 880 + 10 * k.push], z: .9, pose: "spread", aim: [.06, -1, .05], palm: "us", view: "palm", scale: 1.12 - .13 * k.push, pole: [1, 1, .2], ...o });
export const JAMES0 = (t, o = {}) => P({ who: "james", x: 384, y: 530, k: 345, roll: -7, yaw: -52, turn: 40, t, expr: "charm", look: [-.6, .5], look2: [-.1, .1], place2: { x: 748, y: 520, k: 400, ang: -14 }, jaw2: .7, flow: [.2, -.5], legs: false, water: WATER, hands: { R: palmHand(o.kn), L: { free: true } }, ...o });
export const JANE0 = (t, o = {}) => P({ who: "jane", x: 165, y: 900, k: 350, yaw: 104, t, expr: "love", hands: { R: { at: [560, 1235], z: .5, pose: "grip", aim: [1, -.35, .1], palm: "away", view: "back" }, L: { free: true } }, ...o });
// the last picture: she floats where he floated, her palm where his palm was, looking at her family inside
// her shawl streams away behind her: the only warm thing in the green water
export function shawlDrift([x, y], t, o = {}) { const n = 11, L = o.len ?? 620, dir = o.dir ?? [-1, .1], w0 = o.w ?? 120, P = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = 46 * Math.sin(u * 5.2 - t * 1.3 + (o.ph ?? 0)) * u; return [x + dir[0] * L * u - dir[1] * a, y + dir[1] * L * u + dir[0] * a * -1]; }), side = (g) => P.map(([a, b], i) => { const u = i / (n - 1), q = P[Math.min(n - 1, i + 1)], p = P[Math.max(0, i - 1)], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1, w = w0 * (.5 + .5 * Math.sin(Math.PI * Math.min(1, u * 1.15 + .12))) * (1 + .16 * Math.sin(u * 8 - t * 1.7)); return [a - g * dy / l * w * .5, b + g * dx / l * w * .5]; }), A = side(1), B = side(-1), c = (v) => (o.tint ? mix(v, "#0e4a48", o.tint) : v), M = DL.M, e0 = A[n - 1], e1 = B[n - 1], D = DL.cv([...A, ...B.slice().reverse()], [0, n - 1, n, 2 * n - 1]); let fr = "";
  for (let i = 0; i < 9; i++) { const u = i / 8, a = [lerp(e0[0], e1[0], u), lerp(e0[1], e1[1], u)], q = [a[0] + dir[0] * 54 + 8 * Math.sin(t * 2 + i), a[1] + dir[1] * 54 + 12 * Math.sin(t * 1.8 + i * .8)]; fr += brush([a, q], [15, 11], INK) + brush([a, q], [8, 5], c(M.saff)); }
  return fr + DL.form(D, c(M.saff), c(M.saffS), { w: 6, k: 180, ins: brush(P, P.map((_, i) => (i % (n - 1) ? 13 : 1)), c(M.saffS), .8) + brush(A.map((p, i) => [lerp(p[0], P[i][0], .3), lerp(p[1], P[i][1], .3)]), P.map((_, i) => (i % (n - 1) ? 6 : 1)), c(M.saffE), .9) }); }
// the last picture: she floats where he floated, her palm where his palm was, looking at her family inside
export const JANE_OUT = (t, o = {}) => { const y = 575 + 8 * Math.sin(t * 1.1), p = P({ who: "jane", x: 768, y, k: 335, roll: 9 + 2 * Math.sin(t * .9), yaw: -26, turn: 14, t, float: 1, expr: "scream", look: [-.5, .55], flow: [.7, -.55], legs: false, water: { m: "#fff8e8", to: "#0e4a48", a: .07 }, hands: { R: palmHand(o.kn), L: { free: true } }, ...o }); const sh = shawlDrift([700, 1010], t, { tint: .1, dir: [-.95, -.12], len: 640, w: 150 }) + shawlDrift([720, 1100], t, { tint: .22, dir: [-.9, .2], len: 520, w: 110, ph: 2 }); return { ...p, svg: sh + p.svg }; };
export function WINDOW(t, o = {}) { return ST.wall(t) + ST.ripples(t, .2) + ST.paneClip(ST.windowSea(t, o.sea) + (o.out ?? "")) + ST.windowFrame(t, o); }
export const night = (a = .62, x = 620, y = 900, r = 1250) => shade(Math.min(.9, a * 1.25), [x, y, r * .3, r], "#160a1a");
export const TABLE = (t, lit = 1) => ST.table(560, 1700) + ST.candle(860, 1700, 300, t, { lit });
export const LIGHT = (t, lit = 1) => (lit > .02 ? ST.candleLight(860, 1490, 200, t, lit) : "");
export function pane(t, inner, o = {}) {
  const x0 = o.x0 ?? 90, x1 = o.x1 ?? 990, y0 = o.y0 ?? -60, y1 = o.y1 ?? 1560, D = `M${x0} ${y0}H${x1}V${y1}H${x0}Z`; let g = fillP(`M${x0 + 30} ${y0 + 1000}L${x0 + 420} ${y0}L${x0 + 560} ${y0}L${x0 + 30} ${y0 + 1360}Z`, S.foam, .05);
  let s = clipTo(D, ST.sea([x0 - 10, y0 - 10, x1 + 10, y1 + 10], t, { weed: [[.04, 1.01, 640, 1], [.97, 1.02, 520, 4]], fish: [[.1, .2, 50, 15, 2]], weedW: 20, ...(o.sea ?? {}) }) + inner + g + (o.over ?? "")) + `<path d="${D}" fill="none" stroke="${INK}" stroke-width="14"/><path d="${D}" fill="none" stroke="${S.bright}" stroke-width="5" opacity=".5"/>`;
  s += rect(-60, y0, x0 + 56 - 60, 2100, R.wood) && ST.beam(-60, y0 - 20, x0, 2000, { seed: 81, n: 5, w: 8 }) + ST.beam(x1, y0 - 20, 1140, 2000, { seed: 83, n: 5, w: 8 }) + (y1 < 1900 ? ST.beam(-60, y1, 1140, y1 + 110, { seed: 85, n: 5, w: 8 }) + ST.plaster(-60, y1 + 112, 1140, 1990, 5) : ""); return s;
}
// the glass from its edge: he is on the left in the green, she on the right in the warm room
export function side(t, o = {}) { const gx = o.gx ?? 540; return ST.plaster(gx, -60, 1140, 1980, 8) + ST.ripples(t, .22, S.bright, [gx, 0, 1140, 1900]) + (o.room ?? "") + clipTo(`M-60 -60H${gx}V1990H-60Z`, ST.sea([-60, -60, gx + 2, 1980], t, { weed: [[.05, 1.0, 760, 2], [.2, 1.02, 520, 5]], weedW: 20, bands: 8 }) + (o.left ?? "")) + rect(gx - 9, -60, 18, 2060, S.bright, ' opacity=".75"') + line(`M${gx - 11} -60V1990M${gx + 11} -60V1990`, 7) + line(`M${gx - 3} -60V1990`, 4, "#f0fff8") + (o.crack ? Array.from({ length: Math.round(16 * o.crack) }, (_, i) => { const y = 520 + (i % 2 ? 1 : -1) * i * 46; return line(`M${gx - 9} ${y}L${gx + 9} ${y + 22}L${gx - 6} ${y + 50}`, 4, "#ffffff"); }).join("") : "") + (o.right ?? ""); }
// the room from far. World: window box shrunk to z .56 round (540, 640); the floor starts at y 1290
export function roomWide(t, o = {}) {
  const z = o.z ?? .56, cx = o.wx ?? 560, cy = o.wy ?? 700; const W = `<g transform="translate(${cx} ${cy}) scale(${z}) translate(-550 -744)">${ST.paneClip(ST.windowSea(t, o.sea) + (o.out ?? ""))}${ST.windowFrame(t, o)}${o.curtain ? ST.curtain(o.curtain, t) : ""}</g>`;
  return ST.plaster(-60, -60, 1140, 1330, 14) + [[-30, 0], [330, 1], [720, 2]].map(([x, i]) => ST.beam(x, -80, x + 110, 150, { f: R.beam, d: R.beamD, l: R.beamL, seed: 24 + i, n: 3 })).join("") + ST.beam(-60, -60, 1140, 40, { f: R.beam, d: R.beamD, l: R.beamL, seed: 21 }) + ST.ripples(t, .2, S.bright, [-20, 100, 1100, 1300], 7) + W + glow(cx, cy, 620, S.bright, .16);
}
export const eyeGlow = ([x, y], a, r = 260) => glow(x, y, r, "#e8f0c0", a);
void clamp; void sm; void cam; void mix; void lerp; void brush;
