// The Year Walk: the one bench everything happens at, and the helpers the scenes share. Opus 5.6, 31 Dec 2026.
// THE WORLD (1080 x 1920): behind the board, from the left: baker x 90 | free place x 330 to 660 | Grandma x 830 | Inga x 1230. The altar and the rows lie behind them. A picture = this world + a camera (mv).
import { INK, R1, R2, T, D, P2, mix, soft, shade, glow, sp, pl, fill, line, clip, br, lerp, clamp, ss, hash } from "./legend-es-ink.mjs";
import * as P from "./legend-es-people.mjs"; import * as S from "./legend-es-set.mjs"; import { mv, veil, pulse, go, thru, blinkAt } from "./legend-ft-stage.mjs";
export { mv, veil, pulse, go, thru, blinkAt, P, S };
export const bg = (svg, [cx, cy, z], o = {}) => { const g = `<g transform="translate(540 960) scale(${R2(z * 100) / 100}) translate(${R1(-cx)} ${R1(-cy)})">${svg}</g>`; return o.blur ? soft(g, o.blur) : g; };
export const dark = (x, y, r, a = .75, col = "#04080a") => shade(a, [x, y, r * .35, r * 1.5], col);
export const tint = (col, a) => `<rect x="-900" y="-900" width="2900" height="3800" fill="${col}" opacity="${R2(a)}"/>`;
export const breath = (x, y, k, t, o = {}) => { const per = o.per ?? 2.3, u = (((t + (o.ph ?? 0)) / per) % 1 + 1) % 1; if (u > .8) return ""; const v = u / .8, d = o.d ?? 1; let s = ""; for (let i = 0; i < 7; i++) { const z = clamp(v * 1.3 - i * .05), X = x + d * k * (.12 + .6 * z) * (.6 + .5 * hash(i)), Y = y - k * .16 * z * hash(i * 3) + (hash(i * 5) - .5) * .12 * k; s += `<ellipse cx="${R1(X)}" cy="${R1(Y)}" rx="${R1(k * (.05 + .16 * z))}" ry="${R1(k * (.04 + .1 * z))}" fill="#e6f4f8" opacity="${R2((o.a ?? .5) * Math.sin(Math.PI * v))}"/>`; } return soft(s, .035 * k); };
export const shake = (t, a) => [a * Math.sin(t * 71), a * Math.sin(t * 57 + 1)];
// two pats: a, b = the moments the hand touches the wood; returns how far it is lifted 0..1
export const pat = (t, ...A) => Math.max(0, ...A.map((a) => (t < a - .32 || t > a + .3 ? 0 : t < a ? Math.sin(Math.PI * clamp((a - t) / .32)) ** .8 : 0))) ;
export const FREE = [330, 660], BX = { x: 345, y: .17, size: 106, sy: .0044 };
const Y0 = 1290, Y1 = 1560;
export const shadowOn = (x, y, rx, ry, a = .5) => soft(`<ellipse cx="${R1(x)}" cy="${R1(y)}" rx="${R1(rx)}" ry="${R1(ry)}" fill="#050302" opacity="${R2(a)}"/>`, ry * .5);
// how far her name is cut at the time t (strokes: E 4, L 6, I 7, N 8, 9, 9.86)
export const strokes = (t, c) => { const g = (a, d) => clamp((t - a) / d); let p = 4 * g(c.E5, .75); if (t > c.L11) p = 4 + 2 * g(c.L11, .6); if (t > c.I16) p = 6 + g(c.I16, .5); if (t > c.N18) p = 7 + g(c.N18, .5); if (t > c.N20) p = 8 + g(c.N20, .5); if (t > c.N22) p = 9 + .86 * g(c.N22, c.N22b - c.N22); return p; };
export const cutting = (t, c) => (t > c.E5 && t < c.E5 + .75) || (t > c.L11 && t < c.L11 + .6) || (t > c.I16 && t < c.I16 + .5) || (t > c.N18 && t < c.N18 + .5) || (t > c.N20 && t < c.N20 + .5) || (t > c.N22 && t < c.N22b);
// where the breath leaves a living mouth
const puff = (e, k, t, yaw, o) => { const a = (yaw ?? 0) * Math.PI / 180, q = e.at.mouth ?? [e.at.N[0] + Math.sin(a) * .34 * k, e.at.N[1] - .32 * k]; return breath(q[0], q[1], k, t, { d: Math.sin(a) >= 0 ? 1 : -1, ...o }); };
export { puff };
// ---------- the world. o: head(r, i) for the far rows; elin, gran, boy, baker, inga = options (null = not there); names, letters: list for the board; earth; lantern [x, y, s] on the board; over(m) = svg on the board, under(m)
export function world(t, x, o = {}) {
  const c = x.cue, H = o.head ?? (() => ({ yaw: 180 })); let s = o.noBack ? "" : (o.backdrop ?? bg(S.nave({ t, head: H }), o.nv ?? [540, 890, 1.5], { blur: o.blur ?? 0 })) + dark(o.dk?.[0] ?? 560, o.dk?.[1] ?? 1000, 1150, o.dk?.[2] ?? .34) + tint("#061013", o.dim ?? .22);
  let after = "";
  // Inga and the baker sit beside them
  for (const [n, d] of [["inga", { x: 1236, y: 800, k: 300 }], ["baker", { x: 78, y: 815, k: 300 }]]) if (o[n]) { const q = P.dead({ who: n, t, ...d, ...o[n] }); s += q.all; if (o[n].hands) after += clip(pl([[-900, Y0], [2000, Y0], [2000, 2600], [-900, 2600]]), (q.aL?.svg ?? "") + (q.aR?.svg ?? "")); o[n].at?.(q); }
  const EDGE = [[-.5, -.02], [-.8, .18], [-.93, .5], [-.99, .8], [-1.03, 1.1], [-1.06, 1.34]], lifted = (g, k) => { const m = g.at.N, L = EDGE.map(([u, v], i) => [m[0] + u * k + [20, 40, 66, 78, 80, 78][i], m[1] + v * k, 1]); L.push([L[5][0], Y0, 1]); return { d: pl([[-900, -900], [L[0][0], -900], ...L, [2000, Y0], [2000, 2600], [-900, 2600]]), l: L }; }, reach = (g, k) => { const m = g.at.N, q = (u, v) => [m[0] + u * k - 7, m[1] + v * k]; return pl([[-900, -900], [q(-.4, 0)[0], -900], q(-.5, -.02), q(-.8, .18), q(-.93, .5), q(-.99, .8), q(-1.03, 1.1), q(-1.06, 1.34), [q(-1.06, 0)[0], Y0], [2000, Y0], [2000, 2600], [-900, 2600]]); }; let G = null, E = null, B = null; const gk = o.gran?.k ?? 360, below = pl([[-900, Y0], [2000, Y0], [2000, 2600], [-900, 2600]]);
  const drawG = () => { if (!o.gran) return ""; const L = o.gran.left === undefined ? { x: 985, y: 1402, ang: 14, elbow: [1050 + ((o.gran.x ?? 830) - 830), 1175], ice: { sq: .8, up: [o.gran.bent ?? 0, o.gran.bent ?? 0, 0, 0], spread: 1 } } : o.gran.left; const Rr = o.gran.armL && !o.gran.armL.elbow && !o.gran.armL.free ? { ...o.gran.armL, elbow: [lerp(o.gran.armL.x, (o.gran.x ?? 830) - 120, .62), Math.min(1190, o.gran.armL.y - 60)] } : o.gran.armL; G = P.gran({ x: 830, y: 640, k: gk, t, dir: -.35, ...o.gran, armL: Rr, armR: L }); return G.all; };
  const drawE = () => { if (!o.elin) return ""; E = P.elin({ x: 222, y: 800, k: 232, t, dir: .6, legs: false, ...o.elin }); const near = o.elin.armOver ? E.all.replace(E.armL, "") : E.all; return near; };
  const drawB = () => { if (!o.boy) return ""; B = P.boy({ x: 60, y: 985, k: 190, t, dir: .5, legs: false, ...o.boy }); return B.all; };
  s += o.elinFirst ? drawE() + drawG() : drawG() + drawE(); s += drawB();
  // the board
  const p = o.p ?? strokes(t, c), nm = o.names ?? [{ s: "KARL", x: 20, y: .28, size: 62, sy: .0044, old: 1 }, { s: "INGA", x: 1130, y: .28, size: 62, sy: .0044, old: 1 }], LT = o.letters ?? (p > 0 ? [{ s: "ELIN", ...BX, p, curl: cutting(t, c) }] : []), b = S.board({ t, y0: Y0, y1: Y1, kb: .82, free: o.free ?? FREE, freeA: o.freeA ?? 1, frost: 22, names: [...nm, ...LT], inner: o.inner }); s += b.svg;
  const e = o.earth ?? 0; if (e > 0) s += S.earth([905, 1345, 90, 34], Math.round(16 * e), 5, 8) + S.earth([1010, 1480, 120, 40], Math.round(12 * e), 9, 7);
  if (o.over) s += o.over(b.m);
  if (o.lantern) { const [lx, ly, ls] = o.lantern, l = P.lantern(lx, ly - 200 * ls, ls, t, { sw: 0 }); s += shadowOn(lx, ly, 60 * ls, 14 * ls) + l.svg; after += l.glow; }
  // what lies on the wood in front of them
  let hands = ""; if (E && o.elin.armOver) hands += E.armL; if (E && o.elin.rOver) hands += clip(below, E.armR);
  if (G) { const lw = G.aR?.wrist, rw = G.aL?.wrist; if (lw && !o.gran.noLeft) hands += clip(below, shadowOn(lw[0] - 10, lw[1] + 60, 96, 40, .6) + G.armR); if (rw && (o.gran.right ?? "board") !== "body") hands += rw && !o.gran.armL?.none ? clip(reach(G, gk), (rw[1] > Y0 - 40 ? shadowOn(rw[0] - 14, Math.max(rw[1], o.gran.floor ?? rw[1]) + 60, 90, 34, .5) : "") + G.armL) + (o.gran.under ? "" : clip(reach(G, gk), G.aL.sleeve) + ((q, w) => w[1] > Y0 - 14 ? "" : clip(`M${R1(w[0] - 185)} ${R1(w[1])}a185 185 0 1 0 370 0a185 185 0 1 0 -370 0z`, clip(q.d, G.aL.sleeve) + clip(G.aL.L.D, line(pl(q.l, false), 9, INK))))(lifted(G, gk), rw) + G.aL.bareHand) : ""; }
  s += hands + after + (o.top ? o.top(G, E, B) : "");
  if (E && !o.elin.noBreath) s += puff(E, E.k ?? 232, t, o.elin.head?.yaw ?? 24, o.breath); if (B && !o.boy.noBreath) s += puff(B, 190, t + 1.1, o.boy.head?.yaw ?? 15, o.breath);
  return s + S.motes(t, 18, 3, .35);
}
// ---------- a crowd close by: rows of the dead of our size, their bodies to the altar, their heads where yaw(r, i) says
const WHO = ["teacher", "farmer", "mother", "smith", "inga", "oskar", "baker"];
export function crowd(t, o = {}) {
  let s = ""; const R = o.rows ?? [[-1, 5, 560, 130], [0, 5, 760, 176], [1, 4, 1040, 236]]; for (const [r, n, y, k] of R) { const gap = 1080 / (n - .6), q = o.slide ? o.slide(r) : 0; for (let i = 0; i < n; i++) { const u = i - (n - 1) / 2, X = 540 + u * gap * (1 - .16 * q) + (r % 2 ? gap * .32 : 0), h = o.head ? o.head(r, i, X) : {}; if (h.none) continue; s += P.dead({ who: WHO[(i * 3 + r * 2 + 9) % 7], x: X, y: y + 26 * hash(i * 3 + r * 7), k: k * (.94 + .12 * hash(i + r * 5)), t, low: 1.95, back: o.front ? false : true, lit: o.lit ?? 1, noArms: 1, ...(h.body ?? {}), head: { yaw: 0, expr: "blankD", ...h } }).all; } const W = S.WOOD(), Y = y + k * 1.75; if (!o.noBench) s += S.plank([-300, Y], [1380, Y], [1380, Y + k * 1.5], [-300, Y + k * 1.5], mix(W[1], W[2], .5), r * 7 + 3, { n: 5, w: 5, gw: 3, knot: 9 }) + S.plank([-300, Y - k * .1], [1380, Y - k * .1], [1380, Y + k * .18], [-300, Y + k * .18], W[3], r * 5 + 1, { n: 2, w: 5 }) + S.icicles([-60, Y + k * .18], [1140, Y + k * .18], 12, k * .3, r * 9, t); s += tint("#050c0e", r < 1 ? .26 : 0); }
  return s;
}
void INK; void T; void D; void P2; void glow; void sp; void fill; void line; void br; void lerp; void ss;
