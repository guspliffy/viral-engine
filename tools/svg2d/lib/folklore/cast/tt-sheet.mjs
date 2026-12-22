// Teke Teke: THE BLUE SHEET (hang, flat, slide, drag), the rope of shoes, the elbow dots. A1, 22 Dec 2026. Truth: DESIGN.md section 1. Usage: header of tt-half.mjs (it re-exports everything here).
// Always a stiff plastic RECTANGLE: straight edges, square corners, fold creases in a grid, hard folds between flat planes. A state is a list of flat planes (quads in screen px); each plane carries its piece of the grid.
import * as TT from "../../legend-tt-look.mjs";
import { chain } from "../stock/life.mjs";
import { D, f1, l2, sm, jit, dist, path, poly, tube, sample, line, fill, lw, solid, needles, torn } from "./tt-ink.mjs";
const { M, E, hash, lerp, clamp, mix } = TT;
const bil = (Q, u, v) => l2(l2(Q[0], Q[1], u), l2(Q[3], Q[2], u), v);        // Q = [a0, b0, b1, a1]: u across, v along
// a tear one can see THROUGH (the ground, a chair behind it): nobody is in there. hole = [u, v, half width, half height, seed] in the plane
const area = (P) => P.reduce((a, p, i) => { const q = P[(i + 1) % P.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
function tearIn(Q, [u, v, a, b, sd = 1], edge) { const P = [[-1, .1], [-.55, -.35], [-.3, -.1], [.1, -.9], [.35, -.45], [1, -.6], [.6, .05], [.75, .5], [.2, .35], [-.05, .95], [-.35, .4]].map(([x, y], i) => bil(Q, u + a * x * (1 + jit(sd + i, .15)), v + b * y * (1 + jit(sd + i * 3, .15)))); return poly(area(P) * area(edge) > 0 ? P.reverse() : P); }
// planes: [{ Q, f, v0, v1 (which part of the sheet's length it shows) }]
function planes(L, k, o) {
  const w = lw(k) * .85, parts = L.map((p, i) => {
    const Q = p.Q, W = Math.max(dist(Q[0], Q[1]), dist(Q[3], Q[2])), nC = o.cols ?? 2, rows = o.rows ?? 5; let s = "";
    // painted planes inside the plane: two hard triangles, never a gradient
    s += fill(poly([bil(Q, 0, 0), bil(Q, .62, 0), bil(Q, .3, 1), bil(Q, 0, 1)]), mix(p.f, M.sheetL, .13)) + fill(poly([bil(Q, 1, .1), bil(Q, 1, 1), bil(Q, .55, 1)]), mix(p.f, M.sheetD, .4));
    for (let r = Math.ceil(p.v0 * rows); r <= p.v1 * rows; r++) { const v = (r / rows - p.v0) / (p.v1 - p.v0); if (v < .02 || v > .98) continue; const A = bil(Q, 0, v), B = bil(Q, 1, v), m = bil(Q, .5, v + jit(r + i, .012)); s += line([A, m, B], w * .95, M.sheetDD, { a: .02, b: .02, st: 1, op: .75 }) + line([A, m, B].map((q) => [q[0] - w * .15, q[1] - w * .75]), w * .7, M.sheetL, { a: .02, b: .02, st: 1 }); }
    for (let c = 1; c < nC; c++) { const A = bil(Q, c / nC, 0), B = bil(Q, c / nC, 1); s += line([A, B], w * .95, M.sheetDD, { a: .02, b: .02, st: 1, op: .75 }) + line([A, B].map((q) => [q[0] - w * .7, q[1]]), w * .7, M.sheetL, { a: .02, b: .02, st: 1 }); }
    if (o.shadows) s += o.shadows;
    // the double hem on the two long edges (and the free end)
    const hem = clamp(k * .05 / W, .03, .12); for (const [a, b] of [[0, hem], [1, 1 - hem]]) s += fill(poly([bil(Q, a, 0), bil(Q, b, 0), bil(Q, b, 1), bil(Q, a, 1)]), M.sheetD, .75) + line([bil(Q, b, 0), bil(Q, b, 1)], w * .4, M.sheetDD, { a: 0, b: 0, st: 1 });
    if (p.end) s += fill(poly([bil(Q, 0, .955), bil(Q, 1, .955), bil(Q, 1, 1), bil(Q, 0, 1)]), M.sheetD, .75);
    if (p.gloss) for (const [a0, b0, a1, b1] of [[.16, .02, .3, .34], [.62, .3, .74, .62], [.2, .64, .3, .92]]) s += fill(poly([bil(Q, a0, b0), bil(Q, a0 + .14, b0 - .03), bil(Q, a1 + .05, b1), bil(Q, a1, b1 + .02)]), mix(M.sheetL, "#ffffff", .35), .55);      // hard plastic shine
    s += p.in ?? "";
    // wear: small cuts of light and frost bloom
    for (let j = 0; j < 5; j++) { const c = bil(Q, .12 + .76 * hash(i * 9 + j), .1 + .8 * hash(i * 5 + j * 3)), l = k * (.05 + .06 * hash(j + i)); s += line([[c[0] - l, c[1] + l * .3], [c[0], c[1] - l * .1], [c[0] + l, c[1] + l * .12]], w * .4, M.sheetL, { op: .6, st: 1 }); }
    return { d: poly([...(p.edge ?? Q)]) + (p.hole ? tearIn(Q, p.hole, p.edge ?? Q) : ""), f: p.f, in: s };
  });
  return solid(parts, { w, rim: o.rim ?? M.sheetL, ry: -.7, rw: .4 }) + L.slice(1).map((p) => line([p.Q[0], p.Q[1]], w * 1.05, M.sheetDD, { a: 0, b: 0, st: 1 }) + line([p.Q[0], p.Q[1]].map((q) => [q[0], q[1] - w * .8]), w * .7, M.sheetL, { a: .05, b: .05, st: 1 })).join("");
}
export function eyelet(x, y, r, sq = 1) { return `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * sq)}" fill="none" stroke="${E.ink}" stroke-width="${f1(r * 1.05)}"/><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * sq)}" fill="${E.ink}" stroke="${M.eyelet}" stroke-width="${f1(r * .55)}"/>`; }
export function ropeAlong(P, r) {                      // twisted old rope through points
  const C = sample(P, 4); let m = ""; for (let i = 1; i < C.length - 1; i++) { const a = Math.atan2(C[i + 1][1] - C[i - 1][1], C[i + 1][0] - C[i - 1][0]) + .9; m += `M${f1(C[i][0] - Math.cos(a) * r)} ${f1(C[i][1] - Math.sin(a) * r)}L${f1(C[i][0] + Math.cos(a) * r)} ${f1(C[i][1] + Math.sin(a) * r)}`; }
  return solid([{ d: path(tube(C, () => r, { tip: true, root: true })), f: M.rope, in: `<path d="${m}" stroke="${M.ropeD}" stroke-width="${f1(r * .5)}" fill="none"/>` }], { w: r * .55 });
}
const rim = (P, r) => P.map((p) => eyelet(...p, r)).join("");
export function sheet(state, st) {
  const [x, y] = st.from, k = st.k, t = st.t ?? 0, b = (st.w ?? .36) * k, u = st.u ?? 1, len = (st.len ?? 2.2) * k, dir = st.dir ?? 1, c1 = M.sheet, c2 = mix(M.sheet, M.sheetD, .55), c3 = mix(M.sheet, M.sheetL, .22);
  let svg = "", at = {}, front = "";
  if (state === "hang") {
    // one flat narrow strip out of the belt: straight edges, squares, no bend (a bend at half height is a knee, a tear is a pair of jeans). It hangs FREE: the torn end stops st.free (.4 hh) above the floor with nothing under it (a corner folded over on the floor read as a foot: director, 22 Dec); free: 0 brings the corner on the floor + its trail back
    const fr = st.free ?? .4, fl = (st.floor ?? y + len) - fr * k, a = st.sway ?? 0, H = fl - y, edge = st.edge ?? 0, W = b * (1 - .82 * edge), cs = st.corner ?? -1, h = -cs, V = [0, .36, 1];
    const C = typeof a === "function" ? chain(t, { root: () => [x, y], aim: (s) => 90 - a(s - .133), len: [H * .36, H * .64], hz: 2.4, damp: .55, late: .03 }) : V.map((v) => ({ x: x - Math.sin(a * D) * H * v, y: y + Math.cos(a * D) * H * v }));
    const pt = V.map((v, i) => { const c = [C[i].x + cs * .07 * k * v, C[i].y], w = W * [.86, .87, .88][i], q = [0, .09, 0][i] * k * cs; return [[c[0] - w, c[1] + q], [c[0] + w, c[1] - q]]; }), loS = cs < 0 ? 0 : 1, low = [pt[2][loS][0], fl - .01 * k], hi = [pt[2][1 - loS][0], fl - (fr ? .2 : .52) * k], end = l2(low, hi, .5); pt[2] = cs < 0 ? [low, hi] : [hi, low];
    const jag = fr ? [[.12, -.02], [.24, .15], [.4, .05], [.5, .2], [.68, .09], [.82, .3]].map(([q, v]) => [low[0] + h * W * 2 * q * (H ? 1 : 1), fl - v * k]) : [[low[0] + h * W * .62, fl - .19 * k]], eQ = cs < 0 ? [pt[1][0], pt[1][1], hi, ...[...jag].reverse(), low] : [pt[1][0], pt[1][1], low, ...jag, hi];
    const L = [0, 1].map((i) => ({ Q: [pt[i][0], pt[i][1], pt[i + 1][1], pt[i + 1][0]], f: [c1, mix(c1, c2, .45)][i], v0: V[i], v1: V[i + 1], gloss: 1, ...(i ? { edge: eQ } : {}) }));
    if (st.behind) for (const p of L) p.in = `<g opacity=".4" fill="${M.sheetDD}" stroke="${M.sheetDD}" stroke-width="0">${st.behind}</g>`;
    svg = planes(L, k, { cols: 2, rows: Math.max(4, Math.round(H / (W * .87))) });
    const tr = (st.trail ?? .95) * k, c = low, F = [[low[0] + h * W * .3, fl - .09 * k], [low[0] + cs * .02 * k, fl - .05 * k], [low[0] + cs * tr, fl - .035 * k], [low[0] + cs * tr * 1.02, fl + .035 * k], [low[0] + cs * tr * .4, fl + .075 * k], [low[0] + h * W * .22, fl + .055 * k]], gd = [.2, .45, .7, .92].map((q) => line([l2(F[1], F[2], q), l2(F[5], F[3], q)], lw(k) * .6, M.sheetL, { a: 0, b: 0, st: 1 })).join("");
    front = fr ? "" : fill(poly(F.map((p) => [p[0], p[1] + .025 * k])), E.ink, .3) + solid([{ d: poly(F), f: mix(M.sheet, M.sheetL, .32), in: gd + line([l2(F[0], F[5], .5), l2(F[2], F[3], .5)], lw(k) * .6, M.sheetL, { a: 0, b: 0, st: 1 }) + fill(poly([F[5], F[4], F[3], l2(F[3], F[2], .25), l2(F[4], F[1], .2), l2(F[5], F[0], .2)]), M.sheetD, .7) }], { w: lw(k) * .8, rim: M.sheetL, ry: -.5, rw: .3 }) + eyelet(...l2(F[4], F[1], .16), k * .024, .5) + eyelet(...l2(l2(F[2], F[3], .5), low, .06), k * .024, .5);
    const re = l2(hi, pt[1][1 - loS], .09), ri = [re[0] - h * .05 * k, re[1]];
    svg += rim([.1, .5, .9].map((v) => bil(L[0].Q, .1, v)).concat([.1, .5, .9].map((v) => bil(L[0].Q, .9, v)), [.2, .45, .7].map((v) => bil(L[1].Q, loS ? .9 : .1, v)), [.25, .55].map((v) => bil(L[1].Q, loS ? .1 : .9, v))), k * .024) + ropeAlong([ri, [ri[0] + h * .05 * k, ri[1] + .1 * k], [ri[0] + h * .02 * k, ri[1] + .3 * k]], k * .016) + eyelet(...ri, k * .026);
    at = { end, corner: c, A: L.map((p) => p.Q) };
  } else if (state === "flat") {
    // lies behind her on the ground, thin: from the belt over one hard fold down to the floor, then a flat rectangle in perspective. st.to = [x, y] far end middle, st.wide = half depth on the ground (px), st.wide2 at the far end
    const to = st.to ?? [x + dir * len, st.floor ?? y + .1 * k], fl = st.floor ?? to[1], h1 = st.wide ?? .3 * k, h2 = st.wide2 ?? h1 * .8, fx = st.fold ?? x + dir * clamp((fl - y) * .9, .12 * k, .8 * k), v = [to[0] - fx, to[1] - fl], ang = (st.ang ?? 0) * D, ax = Math.cos(ang), ay2 = Math.sin(ang);
    const sk = st.skew ?? .35, A1 = [fx + dir * sk * h1 * .7, fl - h1], B1 = [fx - dir * sk * h1 * .7, fl + h1], ac = st.across ?? [ay2, ax], tw = ac[0] * (B1[0] - A1[0]) + ac[1] * (B1[1] - A1[1]) >= 0 ? 1 : -1, A0 = [x - ac[0] * b * .8 * tw, y - ac[1] * b * .8 * tw], B0 = [x + ac[0] * b * .8 * tw, y + ac[1] * b * .8 * tw], A2 = [to[0] + dir * sk * h2, to[1] - h2], B2 = [to[0] - dir * sk * h2 * .8, to[1] + h2 * .94];
    const mA = l2(A1, A2, .52), mB = l2(B1, B2, .46), Q1 = [A0, B0, B1, A1], Q2 = [A1, B1, [mB[0], mB[1] - .015 * k], [mA[0], mA[1] - .05 * k]], Q3 = [Q2[3], Q2[2], B2, A2];
    const tear = [Q3[0], Q3[1], [...Q3[2]], l2(Q3[2], Q3[3], .3), [l2(Q3[2], Q3[3], .37)[0] - dir * .2 * k, l2(Q3[2], Q3[3], .4)[1]], l2(Q3[2], Q3[3], .46), Q3[3]];
    const sh = [[fx - dir * .06 * k, fl + h1 + .03 * k], [to[0] + dir * .04 * k, B2[1] + .035 * k], [to[0] + dir * .14 * k, A2[1] + .02 * k], [fx, fl - h1]];
    svg = fill(poly(sh), E.ink, .28) + planes([{ Q: Q1, f: c3, v0: 0, v1: .12 }, { Q: Q2, f: c1, gloss: 1, v0: .12, v1: .55, ...(st.tear === false ? {} : { hole: st.hole ?? [.42, .6, .2, .16, 9] }) }, { Q: Q3, f: c2, gloss: 1, v0: .55, v1: 1, edge: tear, end: false }], k, { cols: st.cols ?? 2, rows: 6 });
    const e1 = l2(A2, A1, .13), e2 = l2(A2, B2, .42), cnr = [l2(e1, e2, .5)[0] + (l2(e1, e2, .5)[0] - A2[0]) * .75, l2(e1, e2, .5)[1] - .07 * k]; svg += solid([{ d: poly([e1, cnr, e2]), f: mix(M.sheet, M.sheetL, .55), in: fill(poly([e1, l2(e1, cnr, .6), e2]), M.sheetL, .35) }], { w: lw(k) * .7 }) + fill(poly([e1, A2, e2].map((p, i) => i === 1 ? l2(p, l2(e1, e2, .5), -.12) : p)), M.sheetDD, .85);   // the corner that stands up
    svg += line([l2(A1, A2, .2), l2(B1, B2, .33), l2(B1, B2, .36)], lw(k) * .6, M.sheetL, { op: .8, st: 1 });
    const near = [.04, .3, .56, .84].map((q) => { const p = l2(B1, B2, q); return [p[0], p[1] - h1 * .13]; }); svg += rim(near, k * .03) + [.1, .34, .58, .8].map((q) => { const p = l2(A1, A2, q); return eyelet(p[0], p[1] + h1 * .14, k * .024, .7); }).join("");
    svg += needles([l2(A1, A2, .1), l2(A1, A2, .5), A2], k, 7, { n: 12, len: .045 }) + needles([B1, l2(B1, B2, .6)], k, 17, { n: 8, len: .04 });
    if (st.snow) for (let i = 0; i < 6; i++) { const c = bil([A1, B1, B2, A2], .16 + .7 * hash(i * 3 + 1), .12 + i * .15), r = k * (.05 + .07 * hash(i * 7)); svg += fill(path([[c[0] - r * 1.5, c[1] + r * .2], [c[0] - r * .7, c[1] - r * .45], [c[0] + r * .3, c[1] - r * .55], [c[0] + r * 1.4, c[1]], [c[0] + r * .5, c[1] + r * .4]]), M.snowL, .9 * st.snow) + fill(path([[c[0] - r * .9, c[1] + r * .25], [c[0] + r * .3, c[1] + r * .05], [c[0] + r * 1.2, c[1] + r * .08], [c[0] + r * .4, c[1] + r * .4]]), M.snowS, .8 * st.snow); }
    at = { end: to, corner: cnr, eyelets: near, top: (q, r = 0) => { const p = bil([A1, B1, B2, A2], .5 + r * .5, q); return p; } };
  } else if (state === "slide") {
    // a flat edge that creeps, corner first. from = the gap or sill it comes out of, u 0..1 of len (hh, 0.5 foreshortened); st.gap = half width of the slit in px, st.side -1 | 1 = which side of it the corner leads
    const g = st.gap ?? .9 * k, e = u * len * (st.flat ?? .5), sd = st.side ?? -1, lx = x + sd * g * .3 * Math.min(1, u * 1.6); if (u <= 0) return { svg: "", at: { end: [x, y], corner: [x, y] } };
    const cA = .72, cB = 2.3, reach = (s, c) => { const far = Math.abs(x + s * g - lx), at = e * c; return at <= far ? [[lx + s * at, y], l2([lx + s * at, y], [lx, y + e], .45)] : [[x + s * g, y], [x + s * g, y + e - far / c]]; };
    const [L0, s1] = reach(-1, sd < 0 ? cA : cB), [R0, s2] = reach(1, sd < 0 ? cB : cA), lead = [lx, y + e], F = [L0, R0, s2, lead, s1], W = (R0[0] - L0[0]) / 2;
    // it is a square corner: the two leading edges meet in it, everything behind is the same flat plane
    let inn = fill(poly([L0, [x - W * .1, y], lead, s1]), mix(M.sheet, M.sheetL, .16)); for (let i = 1; i < 5; i++) { const q = i / 5; inn += line([l2(L0, R0, q), l2(s1, lead, q * 1.3)], lw(k) * .7, M.sheetL, { a: 0, b: 0, st: 1 }) + line([l2(L0, s1, q), l2(R0, s2, q)], lw(k) * .6, M.sheetD, { a: 0, b: 0, st: 1 }); }
    const hm = (A, B, C) => fill(poly([A, B, l2(B, C, .1), l2(A, C, .1)]), M.sheetD, .8);
    svg = fill(poly(F.map(([p, q], i) => [p + (i > 1 ? .02 * k : 0), q + (i > 1 ? .035 * k : 0)])), E.ink, .35) + solid([{ d: poly(F), f: M.sheet, in: inn + hm(s1, lead, [x, y]) + hm(lead, s2, [x, y]) + fill(poly([L0, R0, [R0[0], y + .07 * k], [L0[0], y + .07 * k]]), M.sheetDD, .6) }], { w: lw(k) * .85, rim: M.sheetL, ry: -.6, rw: .4 });
    const fo = Math.min(1, e / (.3 * k)), tip = [lead[0] + .02 * k, lead[1] - .13 * k * fo], cf = [l2(lead, s1, .22 * fo), l2(lead, s2, .2 * fo)];
    svg += solid([{ d: poly([cf[0], tip, cf[1]]), f: mix(M.sheet, M.sheetL, .6) }], { w: lw(k) * .7 }) + eyelet(...l2(lead, [x, y], .28), k * .03, .6) + eyelet(...l2(s1, lead, .15), k * .026, .6);
    at = { end: lead, corner: tip };
  } else {
    // drag: from = the belt, over an edge: st.over = [x, y] on the edge (it breaks there in ONE hard fold), st.to = the end (hanging down or lying behind)
    const ov = st.over ?? [x + dir * .8 * k, y + .12 * k], to = st.to ?? [ov[0] + dir * .16 * k, ov[1] + 1.1 * k], h1 = st.wide ?? b * .9, h2 = st.wide2 ?? b * .95, ang = (st.ang ?? 90) * D, nx = [-Math.sin(ang), Math.cos(ang)], v = [to[0] - ov[0], to[1] - ov[1]], l = Math.hypot(...v) || 1, m = [-v[1] / l, v[0] / l], e = (st.edgeAng ?? 0) * D, en = [Math.cos(e), Math.sin(e)], w1 = Math.abs(m[0]) > .5 ? m : en;
    const A0 = [x - nx[0] * b * .8, y - nx[1] * b * .8], B0 = [x + nx[0] * b * .8, y + nx[1] * b * .8], sg = (B0[0] - A0[0]) * w1[0] + (B0[1] - A0[1]) * w1[1] >= 0 ? 1 : -1, A1 = [ov[0] - w1[0] * h1 * sg, ov[1] - w1[1] * h1 * sg], B1 = [ov[0] + w1[0] * h1 * sg, ov[1] + w1[1] * h1 * sg], A2 = [to[0] - w1[0] * h2 * sg, to[1] - w1[1] * h2 * sg - .16 * k], B2 = [to[0] + w1[0] * h2 * sg, to[1] + w1[1] * h2 * sg];
    svg = planes([{ Q: [A0, B0, B1, A1], f: c3, v0: 0, v1: .4 }, { Q: [A1, B1, B2, A2], f: c2, v0: .4, v1: 1, end: true }], k, { cols: 2, rows: 5 }) + rim([l2(B1, B2, .3), l2(B1, B2, .75), l2(A1, A2, .55)].map((p) => l2(p, l2(ov, to, .5), .1)), k * .026);
    at = { end: to, corner: B2, over: ov };
  }
  return { svg: svg + front, at };
}
// ---------- the shoes of everybody she caught. unit = one shoe length, sole on y 0, toe to the right
const SHOE = {
  boot: { d: [[-.42, 0, 1], [-.44, -.2], [-.4, -.62], [-.42, -.84, 1], [-.02, -.86, 1], [0, -.52], [.12, -.4], [.4, -.32], [.55, -.16], [.55, 0, 1]], c: ["#6d4630", "#432a24"], cuff: "fur", lace: 1 },
  low: { d: [[-.46, 0, 1], [-.48, -.22], [-.42, -.42], [-.16, -.44], [0, -.36], [.3, -.28], [.52, -.18], [.54, 0, 1]], c: ["#33487e", "#1f2c56"], lace: 1 },
  flat: { d: [[-.48, 0, 1], [-.5, -.2], [-.44, -.32], [-.3, -.18], [0, -.11], [.18, -.22], [.42, -.2], [.54, -.08], [.52, 0, 1]], c: ["#8c2f4e", "#541c38"], hole: [[-.42, -.3], [-.3, -.2], [0, -.13], [.17, -.2], [-.05, -.25], [-.3, -.3]] },
  knit: { d: [[-.4, 0, 1], [-.42, -.24], [-.4, -.5], [-.44, -.78, 1], [0, -.8, 1], [0, -.46], [.18, -.36], [.42, -.28], [.54, -.14], [.53, 0, 1]], c: ["#2f5a4c", "#1c382f"], band: "#a63148" },
  strap: { d: [[-.48, 0, 1], [-.5, -.24], [-.44, -.36], [-.3, -.22], [-.06, -.16], [.06, -.34], [.16, -.34], [.18, -.22], [.42, -.2], [.54, -.08], [.52, 0, 1]], c: ["#7a2438", "#471426"], hole: [[-.42, -.33], [-.3, -.23], [-.05, -.17], [.05, -.25], [-.2, -.33]] },
  tall: { d: [[-.4, 0, 1], [-.42, -.3], [-.38, -.8], [-.42, -1.16, 1], [.04, -1.2, 1], [.02, -.6], [.14, -.4], [.4, -.3], [.55, -.14], [.54, 0, 1]], c: ["#3d3a58", "#25223a"], buckle: 1 },
  child: { d: [[-.42, 0, 1], [-.44, -.26], [-.4, -.56], [-.06, -.58], [.02, -.4], [.3, -.36], [.52, -.2], [.54, 0, 1]], c: ["#b0823c", "#6e4a28"], lace: 1 },
};
export const SHOE_ROW = ["boot", "strap", "low", "tall", "flat", "knit", "child"];
export function shoe(kind, { x, y, k, ang = 0, side = 1, dark = 0, own = false, seed = 1 }) {      // k = px of one shoe length; own = in the colours of the girls' boots
  const s = SHOE[kind], c = Math.cos(ang * D), q = Math.sin(ang * D), T = (p) => { const a = p[0] * k * side, b = p[1] * k; const o = [x + a * c - b * q, y + a * q + b * c]; if (p[2]) o.push(1); return o; }, dk = (h) => mix(mix(h, M.sheetDD, .16), M.sky, dark), [f, sd] = own ? [M.boot, M.bootD] : s.c, w = Math.max(2.4, k * .036), P = (A) => path(A.map(T));
  let inn = fill(P([[-.7, .1], [-.5, -.9], [-.28, -.9], [-.24, -.3], [.0, -.12], [.6, -.08], [.6, .1]]), dk(sd), .85) + fill(P([[.12, -.33], [.36, -.28], [.46, -.18], [.2, -.24]]), dk(mix(f, "#ffffff", .3)), .7) + fill(poly([[-.6, -.075], [.7, -.075], [.7, .1], [-.6, .1]].map(T)), dk(mix(sd, E.ink, .5)));
  if (s.band) inn += fill(poly([[-.6, -.66], [.2, -.68], [.2, -.46], [-.6, -.44]].map(T)), dk(s.band)) + [0, 1, 2, 3].map((i) => fill(poly([[-.38 + i * .12, -.56], [-.33 + i * .12, -.62], [-.28 + i * .12, -.56], [-.33 + i * .12, -.5]].map(T)), dk("#e4d6c4"))).join("");
  if (s.hole) inn += fill(P(s.hole), E.ink);
  if (s.buckle) inn += line([[-.5, -.72], [-.2, -.7], [.1, -.74]].map(T), k * .09, dk("#8a5432"), { a: 0, b: 0, st: 1 }) + `<path d="${poly([[-.16, -.78], [-.04, -.79], [-.03, -.65], [-.15, -.64]].map(T))}" fill="none" stroke="${dk("#dfae4e")}" stroke-width="${f1(k * .03)}"/>`;
  let out = solid([{ d: P(s.d), f: dk(f), in: inn }], { w, rim: dark < .75 ? E.rimIce : null, ry: -.8, rw: .3 });
  if (s.lace) out += [0, 1, 2].map((i) => { const a = kind === "boot" ? [-.06 + i * .07, -.66 + i * .13] : [-.02 + i * .1, -.4 + i * .055]; return line([[a[0] - .1, a[1] + .03], [a[0] + .06, a[1] - .02]].map(T), k * .035, dk("#d9a050"), { st: 1 }); }).join("");
  const top = s.d.filter((p) => p[2]).slice(1, -1), rA = T(top[0] ?? [-.44, -.36]), rB = T(top[1] ?? [-.1, -.4]);
  if (s.cuff || s.buckle || s.band || kind === "child") out += solid([{ d: P([[top[0]?.[0] - .05 || -.46, (top[0]?.[1] ?? -.56) + .1], [(top[0]?.[0] ?? -.42) - .04, (top[0]?.[1] ?? -.56) - .04], [((top[0]?.[0] ?? -.4) + (top[1]?.[0] ?? -.05)) / 2, (top[0]?.[1] ?? -.56) - .07], [(top[1]?.[0] ?? -.05) + .05, (top[1]?.[1] ?? -.58) - .03], [(top[1]?.[0] ?? -.05) + .05, (top[1]?.[1] ?? -.58) + .1]]), f: dk(s.cuff ? M.fur : M.frost) }], { w: w * .8 });
  out += needles([rA, rB], k, seed, { n: 7, len: .1, col: dk(M.frostL) }) + needles([T([.15, -.36]), T([.5, -.14])], k, seed + 5, { n: 5, len: .07, col: dk(M.frost) }) + fill(P([[.2, -.35], [.36, -.33], [.52, -.18], [.42, -.22], [.3, -.26]]), dk(M.frostL), .9);
  return out;
}
export function shoes({ from, to = [from[0] + 560, from[1] - 60], k = 190, k2 = 90, n: N = 7, hana = false, sag = .12, t = 0, dark = .5, side = 1, eyelets, seed = 0, jolt = 0 }) {
  // rope from eyelet to eyelet, a shoe tied on between; near = big, far = small and dark. draw far -> near
  let s = ""; const P = []; for (let i = 0; i < N; i++) { const u = i / Math.max(1, N - 1), g = 1 - (1 - u) ** 1.5; P.push([lerp(from[0], to[0], g), lerp(from[1], to[1], g), lerp(k, k2, g), u]); }
  const rope = []; P.forEach(([x, y, q], i) => { rope.push([x - side * q * .42, y - q * .36]); if (i < N - 1) { const m = P[i + 1]; rope.push([(x + m[0]) / 2 + side * q * .06, (y + m[1]) / 2 - q * .05 + q * sag * .5]); } });
  const sz = [1, .8, .94, 1.02, .86, .92, .62];
  for (let i = N - 1; i >= 0; i--) { const [x, y, q, u] = P[i]; if (i < N - 1) s += ropeAlong([rope[i * 2 + 2], rope[i * 2 + 1], rope[i * 2]], Math.max(2.2, q * .036)); const j = (i + seed) % 7, own = hana && i === 0, kick = jolt ? Math.sin(t * 40 + i * 2) * jolt : 0; s += `<ellipse cx="${f1(x + q * .05)}" cy="${f1(y + q * .01)}" rx="${f1(q * .56 * sz[j])}" ry="${f1(q * .07)}" fill="${E.ink}" opacity=".4"/>` + shoe(own ? "boot" : SHOE_ROW[j], { x, y, k: q * (own ? 1 : sz[j]), ang: jit(i * 3 + seed, 5) + kick, side, dark: dark * u, own, seed: i * 11 + 3 }); }
  return s;
}
// ---------- round marks of the elbows. path = [[x, y], ...] oldest first, u = how many are there, near / far size by y if k2 is given
export function dots({ path: P, u = 1, k = 200, k2, kind = "snow", dry = 0 }) {
  const N = P.length, m = u * N; let s = "";
  P.forEach(([x, y], i) => { const q = clamp(m - i); if (q <= 0) return; const kk = lerp(k, k2 ?? k, i / Math.max(1, N - 1)), r = kk * .095 * (.92 + .16 * hash(i * 3)) * (.7 + .3 * q), B = (sx, dx, dy) => path([0, 1, 2, 3, 4, 5, 6, 7].map((j) => { const a = j * 45 * D, e = 1 + jit(i * 9 + j, .09); return [x + dx * r + Math.cos(a) * r * sx * e, y + dy * r + Math.sin(a) * r * sx * .46 * e]; }));
    s += kind === "snow" ? fill(B(1.35, 0, -.02), M.snowL, .8) + fill(B(1.08, 0, 0), M.snowS) + fill(B(.86, .06, .1), M.snowD) + fill(B(.5, .16, .2), mix(M.snowD, E.ink, .45)) : fill(B(1.22, 0, .03), E.ink, .2 * q * (1 - dry)) + fill(B(.95, 0, 0), E.ink, .36 * q * (1 - dry)) + fill(B(.5, .22, .12), mix(M.sheetL, E.lampL, .55), .6 * q * (1 - dry)) + line([[x + r * .72, y + r * .04], [x + r * .5, y + r * .24], [x + r * .1, y + r * .33]], r * .1, mix(M.sheetL, E.lampL, .7), { op: .8 * q * (1 - dry), st: 1 }) + line([[x - r * .74, y - r * .1], [x - r * .4, y - r * .3], [x + r * .1, y - r * .36]], r * .13, M.frostL, { op: .95 * q * (1 - dry), st: 1 }); });
  return s;
}
