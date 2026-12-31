// CLARA'S HEAD (Nobody touches her neck): a solid head, so it goes round without a pop. Opus, 24 Dec 2026, from clara-turn-v3b. Shots use clara.mjs (claraBack / claraFront), which place this head on the neck.
// ============================== USAGE ==============================
//   const h = claraHead({ x, y (centre), k (px crown to chin), body: "back" | "front" (which side of her body we see), turn (deg, 0 = as the body, 180 = the other way round), dir 1 | -1 (1: nose goes to SCREEN RIGHT seen from the front, face comes from SCREEN LEFT seen from behind),
//        tilt (deg, + = crown to SCREEN LEFT), nod (deg, + = chin down, - = head back), expr, look [x, y] -1..1, talk 0..1, dark, mask, veil, light, frost, cheekLift (giving it at all = shot 34: cheekOnly: no eye, no mouth, no nose), late: { turn, tilt } (where the head was .15 s ago: the hair ends are still there), sway px, hairLen 1, lie 0..1 (she lies on her back: the hair spreads on the pillow), tuck 0..1 (the locks at the side lie further back: cheek free), seed })
//     -> { back (hair behind neck and body), skull (head without the hair in front), locks (hair in front), front = skull + locks, svg, at: { centre, chin, crown, jawL, jawR, cheekL, cheekR (screen left / right) }, px(X, Y) a point of the face -> screen }
//   expr   "stare" | "kind" | "shut" | "dead" | [a, b, 0..1]        dark 0..1: the half of the face away from the candle goes black (darkSide -1 | 1 = her face's half as we see it unturned)      mask 0..1: black shadow over the face down to below the nose
//   young: "dead", "kind" and "shut" leave out her lines and dry skin (24 years old); "stare" keeps every line      outer 0..1 -> .outer = the locks nearest to the neck once more, over the scarf
//   veil   0..1 locks over the face (default: 1 while she turns, 0 at 180)        light [{ from: [x, y] (unit vector to the lamp), col, a }]   (default from the mood)
// ===================================================================
import * as GB from "../../legend-gb-look.mjs";
import { logHead } from "../../limbs.mjs";
import { M, E, INK, lerp, clamp, mix, sm, rnd, D2R, add, lp, curve, poly, fill, line, clip, rim, form, taper, taperPts, turnOne, nrm, hull, even, f1, LW, specks, wrap, grid } from "./clara-ink.mjs";
const YS = [-.5, -.485, -.44, -.36, -.24, -.1, 0, .1, .2, .3, .38, .45, .487, .5];
const TB = { w: [.03, .12, .215, .29, .338, .345, .336, .312, .264, .218, .176, .118, .068, .02], f: [.02, .13, .235, .315, .36, .375, .355, .34, .34, .315, .255, .165, .08, .02], b: [.02, .15, .27, .37, .425, .43, .4, .33, .24, .18, .17, .14, .08, .02], c: [0, 0, 0, 0, 0, 0, 0, 0, 0, .03, .085, .15, .2, .22], h: [0, 0, 0, 6, 50, 64, 71, 80, 93, 103, 108, 110, 110, 110] };
const tab = (n, y) => { const T = TB[n]; let i = 0; while (i < YS.length - 2 && YS[i + 1] < y) i++; const u = clamp((y - YS[i]) / (YS[i + 1] - YS[i])), p0 = T[Math.max(0, i - 1)], p1 = T[i], p2 = T[i + 1], p3 = T[Math.min(T.length - 1, i + 2)]; const h = YS[i + 1] - YS[i], hm = i ? YS[i] - YS[i - 1] : h, hp = i < YS.length - 2 ? YS[i + 2] - YS[i + 1] : h, m1 = ((p2 - p0) / (h + hm)) * h, m2 = ((p3 - p1) / (h + hp)) * h; return (2 * u ** 3 - 3 * u * u + 1) * p1 + (u ** 3 - 2 * u * u + u) * m1 + (-2 * u ** 3 + 3 * u * u) * p2 + (u ** 3 - u * u) * m2; };
const g = (d, s) => Math.exp(-(d / s) * (d / s));
const NB = [[-.1, 0], [-.04, .022], [.03, .05], [.1, .088], [.15, .118], [.175, .118], [.195, .07], [.21, .015], [.225, 0]];
const nb = (y) => { if (y <= NB[0][0] || y >= .225) return 0; let i = 0; while (NB[i + 1][0] < y) i++; const u = (y - NB[i][0]) / (NB[i + 1][0] - NB[i][0]); return lerp(NB[i][1], NB[i + 1][1], u * u * (3 - 2 * u)); };
export const skinTone = () => mix(M.dead, M.deadL, .55);
export const EXPR = { stare: { o: 1, up: 0, lo: 0, brow: 0, hol: 1, soft: 0, young: 0 }, kind: { o: .8, up: .34, lo: .3, brow: 1, hol: .4, soft: 1, young: 1 }, shut: { o: 0, up: 0, lo: .1, brow: .5, hol: .22, soft: 1, young: 1 }, dead: { o: 0, up: 0, lo: 0, brow: .3, hol: .15, soft: .75, young: 1 } };
export const exprOf = (e) => (Array.isArray(e) ? ((a, b, u) => Object.fromEntries(Object.keys(a).map((q) => [q, lerp(a[q], b[q], clamp(u))])))(exprOf(e[0]), exprOf(e[1]), e[2]) : typeof e === "object" && e ? { ...EXPR.stare, ...e } : EXPR[e] ?? EXPR.stare);
export function lightOf(L) {
  if (L) return Array.isArray(L) ? L : [L]; const m = GB.moodNow(), one = { candle: [{ from: [-.8, .6], col: E.fireRim, a: .75 }], day: [{ from: [-.7, -.7], col: M.deadL, a: .5 }], night: [{ from: [.95, -.3], col: E.moonRim, a: .85 }], love: [{ from: [.95, -.3], col: E.moonRim, a: .85 }, { from: [-.85, .55], col: E.fireRim, a: .9 }], blue: [{ from: [.9, -.4], col: E.moonRim, a: .7 }], dawn: [{ from: [.8, -.4], col: E.sunRay, a: .7 }], grave: [{ from: [-.6, -.8], col: M.deadL, a: .5 }], cell: [{ from: [.95, -.35], col: E.moonRim, a: .85 }] };
  return one[m.u > .5 ? m.b : m.a];
}

export function claraHead(o = {}) {
  const { x = 540, y = 900, k = 400, turn = 0, tilt = 0, nod = 0, dir = 1, look = [0, 0], talk = 0, frost = 0, cheekLift = 0, seed = 1 } = o, X = exprOf(o.expr), fr = o.body === "front", L = lightOf(o.light), lw = LW(k), darkSide = o.darkSide ?? 1, old = 1 - X.young, co = clamp(o.cheekOnly ?? (o.cheekLift === undefined ? 0 : 1));
  const rig = (tn, tl) => {
    let a = (fr ? 0 : 180) + dir * tn; a = ((a + 180) % 360 + 360) % 360 - 180; const A = a * D2R, ca = Math.cos(A), sa = Math.sin(A), T = tl * D2R, ct = Math.cos(T), st = Math.sin(T), p = nod * D2R, cp = Math.cos(p), sp = Math.sin(p);
    const v3 = (q) => { const Y = q[1] * cp + q[2] * sp, Z = q[2] * cp - q[1] * sp, xx = q[0] * ca + Z * sa; return [xx, Y, Z * ca - q[0] * sa]; }, scr = (v) => [x + k * (v[0] * ct + v[1] * st), y + k * (-v[0] * st + v[1] * ct)];
    const lie = clamp(o.lie ?? 0), gy = 1, gz = -.55 * lie, gx0 = -gy * st, gy0 = gy * ct, G0 = [gx0 * ca - gz * sa, gy0, gx0 * sa + gz * ca], gl = Math.hypot(...G0), grav = [G0[0], G0[1] * cp - G0[2] * sp, G0[1] * sp + G0[2] * cp].map((v) => v / gl);
    return { a, A, ca, sa, v3, scr, P: (q) => scr(v3(q)), grav };
  };
  const R = rig(turn, tilt), { a, ca, sa, v3, scr } = R;
  // ---- the surface
  const bump = (X0, Y) => { const n = nb(Y) * (1 - co), ax = Math.abs(X0); return n * g(X0, lerp(.03, .062, sm(.0, .16, Y))) + .022 * g(X0, .095) * (g(Y - .27, .022) + g(Y - .325, .024)) - .012 * g(X0, .1) * g(Y - .297, .01) + .028 * g(X0, .08) * g(Y - .435, .045) + .02 * g(Y + .07, .035) * g(ax - .13, .08) - .035 * g(ax - .142, .07) * g(Y, .05) + cheekLift * .066 * g(ax - .19, .09) * g(Y - .15, .095); };
  const surf = (th, Y, inf = 0) => { const c = Math.cos(th), s = Math.sin(th), w = tab("w", Y) + inf, zf = tab("f", Y) + inf, zb = tab("b", Y) + inf, X0 = w * s; return [X0, Y, tab("c", Y) + (c >= 0 ? zf * c ** .85 + bump(X0, Y) * sm(0, .5, c) : zb * c)]; };
  const limb = (Y) => { const w = tab("w", Y), f = tab("f", Y); let t = Math.atan2(ca * w, sa * f), b = Math.PI / 2 - a * D2R; while (t - b > Math.PI) t -= 2 * Math.PI; while (t - b < -Math.PI) t += 2 * Math.PI; return t; };
  const near = (th, Y) => { const t0 = limb(Y), mid = t0 - Math.PI / 2; let t = th; while (t - mid > Math.PI) t -= 2 * Math.PI; while (t - mid < -Math.PI) t += 2 * Math.PI; return [t, t0]; };
  const thOf = (X0, Y) => Math.asin(clamp(X0 / tab("w", Y), -1, 1));
  // a point of the face in the flat design (X right, Y down, 1 = head height) -> screen, squeezed to the edge when it goes round
  const px = (X0, Y, lift = 0) => { const [t, t0] = near(thOf(X0, Y), Y), c = clamp(t, t0 - Math.PI, t0), q = surf(c, Y); if (c !== t) { const e = surf(c, Y); return scr(v3(e)); } return scr(v3([q[0], q[1], q[2] + lift])); };
  const vis = (X0, Y) => { const [t, t0] = near(thOf(X0, Y), Y); return Math.cos(t - (t0 - Math.PI / 2)); };
  const pl = (l, dx = 0, dy = 0) => l.map(([u, v]) => px(u + dx, v + dy));
  // ---- outlines: the widest points at every height (works at every turn and nod)
  const hairAt = (th, Y) => { const d = Math.abs(((th / D2R + 540) % 360) - 180), h = tab("h", Y); return sm(h + 2, h + 22, d) * (1 - sm(.1, .32, Y)); };
  const outline = (cap) => {
    const cols = 40, rows = 34, seg = []; let y0 = 9, y1 = -9;
    for (let c = 0; c < cols; c++) { const th = (c / cols) * 2 * Math.PI, col = []; for (let r = 0; r <= rows; r++) { const Y = -.5 + r / rows, th2 = th, v = v3(surf(th2, Y, cap ? .05 * hairAt(th2, Y) : 0)); if (cap) v[1] -= .035 * hairAt(th2, Y) * g(Y + .5, .2); col.push(v); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]); } seg.push(col); }
    for (let i = -4; i <= 4; i++) { const col = []; for (let r = 0; r <= rows; r++) { const Y = -.5 + r / rows; col.push(v3(surf(i * 4.5 * D2R, Y))); } seg.push(col); }
    const N = 30, lo = Array(N + 1).fill(9), hi = Array(N + 1).fill(-9), lev = (i) => lerp(y0, y1, .5 - .5 * Math.cos(Math.PI * i / N));
    for (const col of seg) for (let r = 0; r < rows; r++) { const p = col[r], q = col[r + 1], [u, v] = p[1] < q[1] ? [p, q] : [q, p]; for (let i = 0; i <= N; i++) { const z = lev(i); if (z < u[1] - 1e-6 || z > v[1] + 1e-6) continue; const xx = lerp(u[0], v[0], clamp((z - u[1]) / ((v[1] - u[1]) || 1))); if (xx < lo[i]) lo[i] = xx; if (xx > hi[i]) hi[i] = xx; } }
    const lft = [], rgt = []; for (let i = 0; i <= N; i++) if (hi[i] > lo[i] - 1e-6 && lo[i] < 9) { lft.push(scr([lo[i], lev(i)])); rgt.push(scr([hi[i], lev(i)])); }
    return curve([...rgt, ...lft.reverse()], true, .15);
  };
  const capD = outline(true), CF = form(capD);
  // ---- the face: what we see between the hairline and the edge, in two halves
  const rowsF = Array.from({ length: 27 }, (_, i) => -.375 + .875 * Math.sin((i / 26) * Math.PI / 2) ** 1.15);
  const span = (Y, ta, tb) => { const m = [], n = 16; for (let i = 0; i <= n; i++) { const th = lerp(ta, tb, i / n), [t, t0] = near(th, Y); if (t <= t0 + 1e-6 && t >= t0 - Math.PI - 1e-6) m.push(v3(surf(th, Y))); } for (const e of [limb(Y), limb(Y) - Math.PI]) for (const sh of [0, 2 * Math.PI]) if (e + sh > ta && e + sh < tb) m.push(v3(surf(e + sh, Y))); return m; };
  const region = (fa, fb, rows, poke) => {
    const l = [], r = []; for (const Y of rows) { const m = span(Y, fa(Y), fb(Y)); if (m.length < 2) continue; let lo = m[0], hi = m[0]; for (const q of m) { if (q[0] < lo[0]) lo = q; if (q[0] > hi[0]) hi = q; }
      if (poke && Math.abs(a) < 125) { const pk = (1 - sm(100, 125, Math.abs(a))) * (1 - co); for (let i = -3; i <= 3; i++) { const q = v3(surf(i * 5 * D2R, Y)); if (sa > 0 && q[0] > hi[0]) hi = [lerp(hi[0], q[0], pk), q[1], 0]; if (sa < 0 && q[0] < lo[0]) lo = [lerp(lo[0], q[0], pk), q[1], 0]; } }
      if (hi[0] - lo[0] < .004) continue; l.push(scr(lo)); r.push(scr(hi)); }
    return l.length > 1 ? curve([...r, ...l.reverse()], true, .15) : "";
  };
  const hl = (Y) => tab("h", Y) * D2R, half = (sd, poke) => region((Y) => (sd > 0 ? -.07 : -hl(Y)), (Y) => (sd > 0 ? hl(Y) : .07), rowsF, poke);
  const both = Math.abs(a) < 70, faceDs = both ? [region((Y) => -hl(Y), hl, rowsF, true)] : [half(1, sa < 0 || Math.abs(a) < 90), half(-1, sa > 0 || Math.abs(a) < 90)]; const faceD = faceDs.filter(Boolean);
  const rims = (q = 1) => L.map((l) => ({ d: [-l.from[0] * k * .02 * q, -l.from[1] * k * .02 * q], col: l.col, a: (l.a ?? .8) }));
  // ---- features
  const dead = skinTone(), S1 = mix(M.deadS, M.dead, .12), D1 = M.deadD, H = M.hollow, eyes = [];
  const T3 = (l, w, c, al = 1) => { const m = l[Math.floor(l.length / 2)], v = vis(m[0], m[1]); return v < .06 ? "" : line(curve(pl(l)), w * clamp(v * 1.5, .15, 1), c, al); };
  const F3 = (l, c, al = 1, ten) => { if (!l.some(([u, v]) => vis(u, v) > .02)) return ""; return fill(curve(pl(l), true, ten), c, al); };
  const eye = (sd) => {
    const ex = sd * .143, ey = sd < 0 ? .004 : -.004, m = (l, dx = 0, dy = 0) => l.map(([u, v]) => [ex + sd * (u + dx), ey + v + dy]), v0 = vis(ex, ey); if (vis(ex - sd * .1, ey) < .02 && vis(ex + sd * .1, ey) < .02) return { hol: "", eye: "" };
    const e = X.o, up = .075 * e * (1 - X.up), lo = .061 * e * (1 - X.lo * .55), wv = clamp(v0 * 1.4, .2, 1);
    const lid = m([[-.084, .016], [-.056, .012 - up * .74], [-.005, .004 - up], [.052, .002 - up * .78], [.09, -.004], [.056, .004 + lo * .78], [.0, .008 + lo], [-.056, .012 + lo * .72]]);
    // the hollows
    let hol = F3(m([[-.118, -.02], [-.1, -.1], [-.01, -.136], [.09, -.12], [.158, -.04], [.15, .06], [.08, .135], [-.02, .15], [-.1, .09]]), mix(S1, H, .35), lerp(.2, .95, X.hol) * lerp(.55, 1, old)) + F3(m([[-.107, .0], [-.085, -.082], [0, -.115], [.084, -.094], [.13, -.018], [.115, .06], [.045, .108], [-.035, .108], [-.094, .06]]), mix(D1, H, .5), lerp(.12, .95, X.hol) * lerp(.75, 1, old)) + F3(m([[-.098, .014], [-.064, -.066], [0, -.098], [.07, -.074], [.108, -.008], [.078, .06], [.01, .09], [-.062, .072]]), mix(H, INK, .5), lerp(.0, .8, X.hol) * lerp(.55, 1, e));
    hol += T3(m([[-.1, .1], [-.03, .145], [.06, .135], [.13, .085]]), lw * .42, D1, .9 * lerp(.35, 1, old)) + T3(m([[-.05, .165], [.02, .176], [.09, .155]]), lw * .35, D1, .7 * old) + T3(m([[-.1, -.05], [-.05, -.1], [.03, -.115], [.1, -.085]]), lw * .45, D1, .9 * lerp(.45, 1, old)) + T3(m([[.128, -.01], [.155, -.02], [.18, -.012]]), lw * .32, D1, .8 * old) + T3(m([[.128, .02], [.155, .03], [.172, .05]]), lw * .32, D1, .7 * old);
    // the lid over the ball, then the ball
    let s = F3(m([[-.088, .016], [-.058, -.06], [0, -.086], [.056, -.064], [.094, -.004], [.056, .058], [0, .076], [-.058, .06]]), mix(S1, D1, lerp(.25, .5, X.hol))) + (e < .5 ? F3(m([[-.05, -.03], [0, -.052], [.05, -.034], [.03, -.012], [-.03, -.008]]), dead, .8 * (1 - e * 2)) : "");
    const ev = sm(.18, .32, v0), la = 1 - sm(.3, .45, v0);
    if (la > .01) { const lsh = [0, 1, 2, 3].map((i) => { const q0 = m([[-.05 + i * .035, .03 + .006 * i]])[0], z = scr(v3([q0[0] * 1.12, q0[1] + .012, .43])); return poly([px(...q0), lp(px(...q0), z, .9)], false); }).join(""); s += line(lsh, lw * .5, frost > .4 ? M.frost : INK, la); }
    if (co > .5) return { hol: "", eye: line([0, 1, 2, 3, 4].map((i) => { const q0 = m([[-.05 + i * .03, .012 + .009 * i]])[0], z = scr(v3([q0[0] * 1.1, q0[1] + .02 + .004 * i, .45])); return curve([px(...q0), add(lp(px(...q0), z, .55), [0, k * .012]), z]); }).join(""), lw * .5, frost > .4 ? M.frost : INK, la) };
    const s0 = s; s = "";
    if (e > .03) {
      const d = curve(pl(lid), true, .19), ir = .043, cx = ex + look[0] * .026 + (sd > 0 ? -.002 : .002), cy = ey + .002 + look[1] * .02 + .006 * X.up, ring = (r, dx = 0, dy = 0, n = 12) => curve(Array.from({ length: n }, (_, i) => { const q = i / n * 2 * Math.PI; return px(cx + dx + Math.cos(q) * r, cy + dy + Math.sin(q) * r); }), true, .19);
      s += fill(d, E.eyeW) + clip(d, F3(m([[-.09, -.09], [.09, -.09], [.09, -.004 - up * .5], [.03, .012 - up * .62], [-.04, .014 - up * .6], [-.09, .02]]), E.eyeWS, .95) + F3(m([[.05, -.06], [.1, -.06], [.1, .07], [.045, .06], [.062, 0]]), E.eyeWS, .8) + fill(ring(ir * 1.12), INK) + fill(ring(ir), E.iris) + fill(ring(ir * .82, 0, -.006), E.irisD, .75) + fill(ring(ir * .5, 0, .016, 9), mix(E.iris, M.leaf, .45), .7) + fill(ring(ir * .46), E.pupil) + line(curve(pl(m([[-.07, .02], [-.045, .004 + lo * .72], [0, lo], [.045, .0 + lo * .72], [.078, .004]]))), lw * .55, E.tear, .85) + fill(ring(ir * .23, -.015, -.017, 7), E.glint) + fill(ring(ir * .1, .018, .018, 6), E.glint, .9));
      s += line(d, lw * .5 * wv, INK) + line(curve(pl(lid.slice(0, 5))), lw * 1.15 * wv, INK);
      for (let i = 0; i < 4; i++) { const q = lid[1 + i] ?? lid[4], z = [q[0] + sd * (.012 + .008 * i), q[1] - .024 + .005 * i]; s += line(poly([px(...q), px(...z)], false), lw * .4 * wv, frost > .4 ? M.frost : INK); }
      for (let i = 0; i < 3; i++) { const q = lid[5 + i], z = [q[0] + sd * .008, q[1] + .017]; s += line(poly([px(...q), px(...z)], false), lw * .28 * wv, frost > .4 ? M.frost : INK, .85); }
    } else { const c = m([[-.082, .016], [-.045, .034], [0, .042], [.05, .032], [.086, .006]]); s += line(curve(pl(c)), lw * .95 * wv, INK); for (let i = 0; i < 6; i++) { const u = i / 5, q = [lerp(-.05, .082, u), .036 - .028 * Math.max(0, u - .4) * 1.6], a0 = m([q])[0], b0 = m([[q[0] + .006 + .014 * u, q[1] + .026 - .006 * u]])[0]; s += line(poly([px(...a0), px(...b0)], false), lw * .42 * wv, frost > .4 ? M.frost : INK); } }
    s = s0 + (ev > .99 ? s : ev > .01 ? `<g opacity="${f1(ev * 10) / 10}">${s}</g>` : "");
    // brow: thin, sparse, the inner end goes up when she is kind
    for (let i = 0; i < 9; i++) { const u = i / 8, bx = lerp(-.09, .115, u), by = -.14 - .022 * Math.sin(u * 2.6) + .024 * u - X.brow * .03 * (1 - u) ** 1.5 + X.brow * .008 * u + (1 - X.brow) * .012 * (1 - u); s += T3(m([[bx - .004, by + .012 - .004 * u], [bx + .02, by + .001], [bx + .046, by - .006 + .016 * u]]), lw * (.62 - .3 * u), frost > .3 && i % 2 ? M.frost : M.hairCS, .95); }
    return { hol, eye: s };
  };
  const eL = eye(-1), eR = eye(1); void eyes;
  const n1 = sa > .2 ? -1 : 1;   // the side of the nose we look at
  let under = "", feat = "";
  if (faceD.length && Math.abs(a) < 150) {
    const both2 = (f) => f(-1) + f(1);
    under += both2((s) => F3([[s * .335, .03], [s * .29, .135], [s * .2, .19], [s * .15, .23], [s * .165, .33], [s * .12, .43], [s * .19, .4], [s * .245, .3], [s * .33, .16]], S1, 1 - .85 * co)) + both2((s) => F3([[s * .28, .165], [s * .2, .215], [s * .178, .27], [s * .19, .345], [s * .235, .28]], D1, .75 * lerp(.4, 1, old) * (1 - sm(80, 97, Math.abs(a))))) + both2((s) => F3([[s * .34, -.12], [s * .27, -.22], [s * .235, -.17], [s * .275, -.06], [s * .335, 0]], S1, .9));
    under += F3([[-.2, -.31], [-.08, -.35], [.1, -.345], [.21, -.3], [.1, -.29], [-.08, -.3]], S1, .9);
    // hatching: dry skin
    const dry = [[], []]; if (old > .03) for (const [hx, hy, dx, dy, m] of [[-.235, .19, .016, .05, 5], [.215, .2, -.012, .05, 5], [-.27, -.2, .02, .035, 4], [.27, -.16, -.02, .04, 4], [-.09, .4, .022, .02, 3], [.1, -.27, .03, .012, 3], [-.15, .33, .02, .05, 4], [.13, .36, -.012, .045, 4], [-.05, -.2, .05, .006, 2], [-.255, .06, .03, .03, 4], [.235, .05, .03, .035, 4]]) for (let i = 0; i < m; i++) { const l = [[hx + i * .012, hy + i * .022], [hx + i * .012 + dx * .5, hy + i * .022 + dy * .45], [hx + i * .012 + dx, hy + i * .022 + dy]], v = vis(...l[1]); if (v > .05) dry[v > .3 ? 1 : 0].push(curve(pl(l))); }
    under += line(dry[0].join(""), lw * .15, D1, .8 * old) + line(dry[1].join(""), lw * .3, D1, .8 * old * (1 - .5 * co));
    // earth on the skin
    if (!o.lie) for (let i = 0; i < 7; i++) { const c = [(rnd(i, 21) - .5) * .46, -.26 + rnd(i, 22) * .62]; under += F3(Array.from({ length: 6 }, (_, j) => [c[0] + Math.cos(j) * .022 * (.6 + rnd(i, j)), c[1] + Math.sin(j) * .013 * (.6 + rnd(j, i))]), M.earthy, .3); }
    // lights
    under += both2((s) => F3([[s * .29, .085], [s * .23, .13], [s * .17, .145], [s * .22, .115]], M.deadL, .95)) + F3([[-.09, -.25], [.0, -.275], [.07, -.255], [.03, -.215], [-.05, -.21]], M.deadL, .55);
    feat += eL.hol + eR.hol;
    // veins
    const vn = [[[.05, -.33], [.075, -.27], [.06, -.22], [.09, -.17]], [[.075, -.27], [.12, -.24], [.13, -.19]], [[-.2, -.28], [-.17, -.23], [-.19, -.18]], [[-.17, -.23], [-.12, -.2], [-.115, -.16]], [[-.26, .1], [-.225, .15], [-.235, .2]], [[.24, .3], [.2, .32], [.19, .37]], [[.2, .32], [.165, .3]], [[-.02, -.32], [-.03, -.26], [-.005, -.21]]];
    feat += vn.map((l, i) => T3(l, lw * (i % 2 ? .28 : .38), M.vein, .9 * lerp(.55, 1, old) * (o.lie ? .7 : 1))).join("");
    // forehead + cheek lines
    if (co < .5) feat += T3([[-.05, -.115], [-.035, -.085], [-.04, -.05]], lw * .4, D1, .9 * old) + T3([[.045, -.12], [.032, -.09], [.036, -.055]], lw * .4, D1, .9 * old) + T3([[-.075, .185], [-.12, .225], [-.142, .285]], lw * .5, D1, 1 * old) + T3([[.075, .185], [.125, .23], [.15, .295]], lw * .5, D1, 1 * old) + T3([[-.21, .17], [-.19, .23], [-.2, .3]], lw * .42, D1, .9 * old) + T3([[.225, .165], [.2, .235], [.212, .305]], lw * .42, D1, .9 * old) + T3([[-.05, .385], [0, .374], [.05, .386]], lw * .5, D1, lerp(.5, 1, old)) + T3([[-.03, .46], [.0, .452], [.03, .461]], lw * .3, D1, .8 * old);
    // the nose, filled: it hides the far eye in a three quarter view
    const nose = [[n1 * -.012, -.08], [n1 * -.01, .0], [n1 * -.006, .1], [n1 * -.012, .165], [n1 * .004, .197], [n1 * .04, .2], [n1 * .062, .178], [n1 * .05, .14], [n1 * .036, .07], [n1 * .035, -.02], [n1 * .04, -.07]];
    const tipV = Math.max(vis(0, .1), vis(n1 * .06, .15)); if (co < .5) {
    if (tipV > .02) feat += F3(nose, dead) + F3([[n1 * -.055, .175], [-.03 * n1, .13], [n1 * -.02, .04], [n1 * -.03, -.04], [n1 * -.048, .02], [n1 * -.052, .1]], S1, .95) + F3([[-.062, .18], [-.03, .19], [0, .186], [.03, .19], [.062, .18], [.045, .21], [0, .222], [-.045, .21]], D1, .9);
    if (Math.abs(sa) > .45 && Math.abs(a) < 115) { const rg = [-.09, -.04, .02, .07, .12, .155, .178, .197, .21].map((Y) => scr(v3(surf(0, Y)))); feat += line(curve(rg), lw * .75 * sm(.45, .7, Math.abs(sa)), INK); }
    feat += eL.eye + eR.eye;
    if (Math.abs(sa) > .3 && Math.abs(a) < 80) { const f = sm(.3, .5, Math.abs(sa)); feat += `<g opacity="${f1(f * 10) / 10}">` + F3(nose.map(([u, v]) => [u, v]), dead) + F3([[n1 * -.012, .06], [n1 * .012, .06], [n1 * .012, .15], [n1 * -.008, .165]], M.deadL, .9) + "</g>"; }
    feat += both2((s) => F3([[s * .012, .2], [s * .03, .187], [s * .05, .192], [s * .044, .206], [s * .024, .21]], INK)) + both2((s) => T3([[s * .052, .143], [s * .07, .17], [s * .06, .197], [s * .044, .197]], lw * .6, INK)) + F3([[-.012, .05], [.01, .05], [.014, .13], [.002, .155], [-.014, .13]], M.deadL, .95) + T3([[-.03, .203], [0, .216], [.03, .203]], lw * .55, INK);
    } else feat += eL.eye + eR.eye;
    // the mouth: slate, cracked, crooked, a little open
    const op = .006 + .032 * talk + 0.015 * (1 - X.soft) * X.o, cr = .02 * (1 - X.soft * .85), up2 = .012 * X.young, ml = [-.112, .309 + cr - up2], mr = [.1, .303 - cr * .6 - up2], q = (u) => lerp(ml[1], mr[1], (u + .108) / .212) - .015 * (1 - (u / .11) ** 2);
    const upL = [ml, [-.06, q(-.06) - .026], [-.02, q(-.02) - .036], [0, q(0) - .029], [.022, q(.02) - .036], [.066, q(.066) - .02], mr], midU = [mr, [.05, q(.05) - op * .5], [0, q(0) - op * .4], [-.05, q(-.05) - op * .5], ml], midL = [mr, [.05, q(.05) + op * .8], [0, q(0) + op], [-.05, q(-.05) + op * .8], ml], loL = [ml, [-.07, q(-.07) + .026 + op], [-.03, q(-.03) + .047 + op], [.02, q(.02) + .05 + op], [.066, q(.066) + .03 + op], mr];
    const mD = (l) => curve(pl(l)), join = (p, q2) => mD(p) + mD(q2).replace("M", "L") + "Z", mv = co > .5 ? 0 : Math.max(vis(0, .3), vis(-.09, .3), vis(.09, .3));
    if (mv > .03) {
      const mw = clamp(mv * 1.4, .2, 1); feat += F3([[-.09, .345], [0, .372], [.09, .34], [.05, .388], [0, .392], [-.05, .388]], S1, .95) + fill(join(upL, midU), mix(M.deadLip, INK, .28)) + fill(join(midL.slice().reverse(), loL.slice().reverse()), M.deadLip) + fill(join(midU.slice().reverse(), midL), E.mouth);
      feat += F3([[-.045, q(0) - op * .4], [.04, q(0) - op * .5], [.036, q(0) + op * .1], [-.04, q(0) + op * .15]], E.eyeWS, .85 * sm(.012, .022, op)) + F3([[-.035, q(0) + op + .012], [.02, q(0) + op + .012], [.03, q(0) + op + .021], [-.028, q(0) + op + .023]], mix(M.deadLip, M.deadL, .5), .8);
      feat += line(mD(upL), lw * .5 * mw) + line(mD(loL), lw * .6 * mw) + line(mD(midU), lw * .55 * mw) + [-.062, -.03, .012, .04, .068].map((u, i) => T3([[u, q(u) + op + .006], [u + .004, q(u) + op + .018], [u + (i % 2 ? .006 : -.003), q(u) + op + .028]], lw * .3, INK, .9)).join("") + T3([[-.112, .3], [-.125, .312], [-.127, .33]], lw * .5, INK, old) + T3([[.108, .288], [.122, .296], [.126, .315]], lw * .5, INK, old);
    }
    if (cheekLift > .02) feat += [-1, 1].map((s) => T3([[s * .1, .17], [s * .16, .165 - .02 * cheekLift], [s * .235, .1], [s * .27, .05]], lw * 1.15 * cheekLift, D1) + T3([[s * .19, .175], [s * .235, .15], [s * .27, .1]], lw * .8 * cheekLift, D1) + T3([[s * .2, .0], [s * .24, .022], [s * .285, .02]], lw * .7 * cheekLift, D1) + F3([[s * .13, .13], [s * .2, .085], [s * .26, .05], [s * .25, .1], [s * .18, .145]], M.deadL, cheekLift)).join("");
    if (frost > .02) { const F0 = []; for (let i = 0; i < 46 * frost; i++) { const c = [(rnd(i, 41) - .5) * .6, -.32 + rnd(i, 42) * .76]; if (vis(...c) > .12) F0.push([...px(...c), k * (.0025 + .005 * rnd(i, 43))]); } feat += specks(F0, M.frost, .85); }
    // half of the face in the dark: one hard edge along the nose
    const dk = clamp(o.dark ?? 0); if (dk > .01) {
      const sx = [[-.4, .02], [-.2, .015], [-.09, .02], [0, -.012], [.12, -.022], [.18, -.03], [.21, .004], [.27, .012], [.3, .0], [.34, .02], [.4, .0], [.5, .01]], ed = (Y) => { let i = 0; while (i < sx.length - 2 && sx[i + 1][0] < Y) i++; return lerp(sx[i][1], sx[i + 1][1], clamp((Y - sx[i][0]) / (sx[i + 1][0] - sx[i][0]))) * darkSide; };
      const r = darkSide > 0 ? region((Y) => thOf(ed(Y), Y), hl, rowsF, sa > 0) : region((Y) => -hl(Y), (Y) => thOf(ed(Y), Y), rowsF, sa < 0); feat += fill(r, mix(E.mouth, D1, .32), .82 * dk);
      const ex = darkSide * .143, v = vis(ex, 0); if (v > .15 && X.o > .1) { const rr = (r0, dx, dy) => curve(Array.from({ length: 10 }, (_, i) => px(ex + look[0] * .026 + dx + Math.cos(i * .6283) * r0, .002 + look[1] * .02 + dy + Math.sin(i * .6283) * r0)), true, .19), al = dk * X.o; feat += line(curve(pl([[ex - .07, .03], [ex - .03, .05], [ex + .01, .055], [ex + .05, .042]])), lw * .55, E.eyeWS, .8 * al) + line(rr(.043, 0, 0), lw * .35, mix(E.iris, E.mouth, .2), .9 * al) + fill(rr(.012, -.016, -.018), E.glint, al) + fill(rr(.006, .02, .018), E.glint, al); }
    }
  }
  const mk = clamp(o.mask ?? 0);
  if (mk > .01 && faceD.length) feat += fill(curve([scr([-.7, -1]), scr([.7, -1]), scr([.7, 0]), ...[[.32, .16], [.24, .215], [.185, .275], [.13, .225], [.06, .238], [-.01, .222], [-.07, .245], [-.13, .22], [-.2, .29], [-.26, .21], [-.32, .15]].map(([u, v]) => px(u, v)), scr([-.7, 0])], true, .12), E.mouth, .97 * mk);
  // ---- ears
  const ear = (sd) => { const pts = [[0, -.045], [.045, -.075], [.088, -.05], [.092, 0], [.066, .05], [.036, .095], [.006, .1]], to = (b, v) => [sd * (.318 + b * .78), .055 + v, -.035 - b * .62], c = v3(to(.04, .02)), vz = sm(-.26, -.1, c[2]); if (vz < .02) return ""; const q = (l) => l.map(([b, v]) => scr(v3(to(b * vz, v * vz)))), d = curve(q(pts), true); return fill(d, dead) + clip(d, fill(curve(q([[.02, -.03], [.055, -.05], [.075, -.01], [.045, .045], [.012, .07]]), true), S1) + fill(curve(q([[.022, -.01], [.048, -.02], [.05, .012], [.026, .04]]), true), H, .9) + rims(.7).map((r) => rim(d, r.d, r.col, r.a)).join("")) + line(d, lw * .8) + line(curve(q([[.02, -.035], [.05, -.056], [.074, -.02], [.055, .03]])), lw * .4, D1); };
  // ---- hair: every lock is rooted on the skull and falls the way the world pulls, not the way the head looks
  const tuck = o.tuck ?? .3, RX = [.39, .535, .455], CZ = -.04;
  const flow = (Rg, root, len, free, n = 22) => {
    let p = root.slice(); const out = [p.slice()], ds = len / n, side = root[0] >= 0 ? 1 : -1, gv = Rg.grav;
    for (let i = 0; i < n; i++) {
      const q = [p[0] / RX[0], p[1] / RX[1], (p[2] - CZ) / RX[2]], lv = Math.hypot(...q) || 1, nn = [q[0] / RX[0], q[1] / RX[1], q[2] / RX[2]], nl = Math.hypot(...nn) || 1, N = nn.map((v) => v / nl), ng = N[0] * gv[0] + N[1] * gv[1] + N[2] * gv[2], att = 1 - sm(-.05, .4, ng), rep = (1 - free) * sm(.02 - tuck * .22, .2 - tuck * .22, p[2]) * sm(1.35, 1, lv);
      const cb = .55 * Math.max(0, 1 - i / 7); let v = [gv[0] + side * 1.9 * rep + cb * side * .6 * Math.abs(q[0]), gv[1] + cb * .7, gv[2] - 1.1 * rep - cb * .1]; const vn = v[0] * N[0] + v[1] * N[1] + v[2] * N[2]; if (vn < 0 || att > 0) v = v.map((w, j) => w - N[j] * vn * (vn < 0 && lv < 1.02 ? 1 : att)); const vl = Math.hypot(...v) || 1; p = p.map((w, j) => w + v[j] / vl * ds);
      const e = Math.hypot(p[0] / RX[0], p[1] / RX[1], (p[2] - CZ) / RX[2]); if (e < 1 || att > .5) { const f = e < 1 ? 1 / e : lerp(1, 1 / e, (att - .5) * 2); p = [p[0] * f, p[1] * f, (p[2] - CZ) * f + CZ]; } out.push(p.slice());
    }
    return out;
  };
  const late = o.late ? rig(o.late.turn ?? turn, o.late.tilt ?? tilt) : null, on = (th, la) => { const c = Math.cos(la * D2R), q = th * D2R; return [RX[0] * c * Math.sin(q), -RX[1] * Math.sin(la * D2R), RX[2] * c * Math.cos(q) + CZ]; };
  const long = o.hairLen ?? 1,  locks = [], mk1 = (th, la, len, w, i, free = 0, thin = false) => {
    const r = on(th, la), A3 = flow(R, r, len * long, free), B3 = late ? flow(late, r, len * long, free) : null, N = A3.length - 1; let zz = 0;
    const pts = A3.map((q, j) => { const u = j / N, v = v3(q); if (j > 8 && j < 16) zz += v[2] / 7; let s = scr(v); if (B3) { const z = late.P(B3[j]); s = lp(s, z, u * u * .85); } const fall = sm(.3, 1, u), wv = Math.sin(u * (6.5 + 4 * rnd(i, 6)) + i * 2.1) * (o.lie ? .03 : .055) * fall + Math.sin(u * 6.2 + 1.2 + (s[0] - x) / k) * .05 * fall + (rnd(i, 5) - .5) * .2 * fall * fall; let X1 = s[0] + wv * k + (s[0] - x) * lerp(.2, (s[0] - x) * tilt < 0 ? .34 : -.12, sm(20, 60, Math.abs(tilt))) * fall + (o.sway ?? 0) * u * u + (thin && i < 60 ? Math.tanh((s[0] - x) / (.16 * k)) * (.05 + .13 * rnd(i, 12)) * k * Math.sin(2.7 * u) : 0); if (o.lie) { const dx = s[0] - x, dy = s[1] - y + .1 * k, dl = Math.hypot(dx, dy) || 1, q = o.lie * k * .85 * u * u * (.7 + .6 * rnd(i, 8)); return [X1 + dx / dl * q, s[1] + (dy / dl * .8 + .3) * q]; } if (o.pinch) { const [qx, qy, qw] = o.pinch, dx = X1 - qx, dy = (s[1] - qy) / (.3 * k); X1 = qx + dx * (1 - .62 * qw * Math.exp(-dy * dy) * Math.exp(-((dx / (.62 * k)) ** 4))); } return [X1, s[1]]; });
    locks.push({ pts, z: zz, w, i, thin, free });
  };
  if (o.hair !== false) {
    const G = [[180, 62, 1.72], [150, 60, 1.6], [210, 60, 1.62], [120, 58, 1.5], [240, 58, 1.55], [92, 52, 1.42], [268, 52, 1.45], [180, 30, 1.45], [152, 26, 1.5], [208, 26, 1.38], [126, 20, 1.3], [234, 20, 1.42], [104, 8, 1.2], [256, 8, 1.25], [166, 4, 1.2], [196, 2, 1.3], [138, -4, 1.12], [222, -4, 1.2], [70, 44, 1.35], [290, 44, 1.3], [180, 82, 1.7]];
    G.forEach(([th, la, len], i) => mk1(th > 180 ? th - 360 : th, la, len * (o.lie ? .93 + .16 * rnd(i, seed) : .8 + .4 * rnd(i, seed)), .066 + .02 * rnd(i, 2), i));
    if (!o.lie) [[172, 40, 1.95], [140, 34, 1.8], [222, 36, 1.88], [112, 28, 1.7], [250, 30, 1.75], [84, 46, 1.62], [276, 47, 1.7], [195, 12, 1.65], [100, 62, .62], [262, 60, .7], [150, 72, .5], [215, 74, .55], [128, 40, 1.0], [236, 42, .9]].forEach(([th, la, len], i) => mk1(th > 180 ? th - 360 : th, la, len, .017, 40 + i, 0, true));
  }
  // locks over the face: they let go one after the other
  const veil = o.veil ?? (o.body === "front" ? 0 : 1 - sm(150, 178, turn)), vl = []; if (o.hair !== false && !o.lie && Math.abs(a) < 140) [[-22, 47, 1.3, .03], [20, 48, 1.36, .026], [-46, 45, 1.25, .034], [44, 46, 1.3, .03], [-8, 50, 1.2, .017], [8, 52, 1.42, .015]].forEach(([th, la, len, w], i) => mk1(th, la, len, w * (.55 + .45 * veil), 60 + i, .9 * Math.max(i > 3 && !fr ? .3 : 0, sm(0, 1, clamp(veil * 1.7 - (5 - i) * .14)))));
  void vl;
  // ---- ONE wet mass: all locks melt into one outline; inside only fine strands, outside loose hairs. g 0..1 = how much of a lock is there
  const HB = mix(M.hairCS, M.hairC, .32), pick = (l) => l.pts.filter((_, j) => j % 3 === 0 || j === l.pts.length - 1), PW = [.55, 1.2, 1.42, 1.45, 1.38, 1.15, .72, .3, .02];
  const lockD = (l) => {
    const W = l.w * k * (l.g ?? 1), pt = pick(l), n = l.pts.length - 1, sd = rnd(l.i, 21) > .5 ? 1 : -1; let d = curve(turnOne(taperPts(pt, PW.map((v) => v * W))), true);
    if (l.i < 60 && !o.lie) { const e = lerp(.5, 1.25, rnd(l.i, 22)), q = [12, 15, 18, 20, n].map((j, m) => add(l.pts[j], [sd * W * (.35 + 1.5 * (m / 4) ** 1.3), (e - 1) * .3 * k * (m / 4) ** 2])); d += curve(turnOne(taperPts(q, [W * .7, W * .55, W * .36, W * .17, W * .02])), true); }
    return { ...l, W, pt, d };
  };
  const n0 = (q) => q.pt.length - 1, along = (q, o0, o1, f, t) => { const N = nrm(q.pt), n = n0(q); return q.pt.slice(f, t + 1).map((p, j, r) => add(p, N[f + j], q.W * lerp(o0, o1, j / Math.max(1, r.length - 1)) * (1 - .7 * ((f + j) / n) ** 2))); };
  // cap: the outline of the head belongs to this mass; crown: the patch where the locks start
  const draw = (ls, al = 1, { cap = false, crown = false, edge = 1 } = {}) => {
    const T = ls.filter((l) => !l.thin).map(lockD), H1 = ls.filter((l) => l.thin); let s = "";
    for (const l of H1) { const p = l.pts.filter((_, j) => j % 4 === 0 || j === l.pts.length - 1), m = p[Math.min(3, p.length - 1)], r = L.find((v) => v.from[0] * (m[0] - x) > 0), e = r ? r.a * sm(.12, .4, Math.abs(m[0] - x) / k) : 0; s += line(curve(p), lw * (l.i % 2 ? .5 : .36), mix(mix(M.hairC, M.hairCL, .3), r?.col ?? M.hairC, .32 * e), l.g ?? 1); }
    if (T.length) {
      const id = GB.uid("h"), use = (at) => `<use href="#${id}" ${at}/>`, t = L.slice(0, 2).map((l) => `translate(${f1(-l.from[0] * k * .011)} ${f1(-l.from[1] * k * .011)})`), cid = t.map(() => GB.uid("hc")), lit = (l) => mix(HB, l.col, clamp((l.a ?? .8) * (crown || cap ? .55 : .25)) * edge);
      s += `<defs><path id="${id}" d="${T.map((q) => q.d).join("")}${cap ? capD : ""}${crown ? curve(turnOne(even(hull([0, 1, 2].flatMap((j) => Array.from({ length: 16 }, (_, i) => scr(v3(on(i * 22.5, [44 - 42 * ((1 - Math.cos(i * 22.5 * D2R)) / 2) ** 1.5, 62, 84][j])))))), 18)), true, .15) : ""}"/><clipPath id="${id}c">${use("")}</clipPath>${t.map((z, i) => `<clipPath id="${cid[i]}">${use(`transform="${z}"`)}</clipPath>`).join("")}</defs>` + use(`fill="${INK}" stroke="${INK}" stroke-width="${f1(lw * (crown || cap ? 1.7 : 1.1) * edge)}"`);
      // inside: dark valleys, broad soft lights near the crown, then the fine strands
      const val = [], lig = [], st = [[], [], []], ice = []; grid(2);
      for (const q of T) {
        const n = n0(q), R3 = (j) => rnd(q.i, j), W = q.W;
        { const v = along(q, .75, .5, 1, n); val.push(taper(v.filter((_, j) => j % 2 === 0 || j === v.length - 1), [W * .05, W * .32, W * .34, W * .2, W * .02])); }
        if (q.i % 3) lig.push(taper(along(q, -.35, -.1, 1, 4 + q.i % 2), [W * .03, W * .24, W * .2, W * .02]));
        for (let j = 0; j < 3; j++) { const a0 = R3(30 + j) * 2 - 1, f = Math.floor(R3(40 + j) * 3); st[(j + q.i) % 3].push(curve(along(q, a0, clamp(a0 + R3(50 + j) - .5, -1, 1), f, Math.min(n, 4 + f + Math.floor(R3(60 + j) * 3))))); }
        if (frost > .05) ice.push(curve(along(q, -.6, -.3, 2, n - 1)), curve(along(q, .5, .1, 3, n)));
      }
      grid(); let inn = fill(val.join(""), M.hairCD, .55) + fill(lig.join(""), M.hairC, .75) + line(st[0].join(""), k * .0075, M.hairCD) + line(st[1].join(""), k * .0055, M.hairCL, .8) + line(st[2].join(""), k * .004, mix(M.hairCL, M.hairC, .3), .9) + line(ice.join(""), k * .007, M.frost, .55 * frost);
      if (!o.lie) { const e = []; for (const q of T) if (q.i < 20 && q.i % 3 === 1) for (let j = 0; j < 4; j++) { const p = q.pt[2 + j]; e.push([p[0] + (rnd(q.i, j) - .5) * q.W * 2, p[1] + (rnd(j, q.i) - .5) * q.W * 2, k * (.005 + .008 * rnd(j, q.i + 2))]); } inn += specks(e, M.earthy); }
      if (frost > .05) { const e = []; for (const q of T) for (let j = 0; j < 5 * frost; j++) { const p = q.pt[1 + ((j * 3 + q.i) % (n0(q) - 1))]; e.push([p[0] + (rnd(q.i, j) - .5) * q.W * 2, p[1] + (rnd(j, q.i) - .5) * q.W * 2, k * (.004 + .005 * rnd(j, q.i + 2))]); } inn += specks(e, M.frost, .9); }
      s += use(`fill="${L[0] ? lit(L[0]) : HB}"`) + `<g clip-path="url(#${id}c)">` + (t[0] ? `<g clip-path="url(#${cid[0]})">` + use(`fill="${L[1] ? lit(L[1]) : HB}"`) + (t[1] ? `<g clip-path="url(#${cid[1]})">` + use(`fill="${HB}"`) + inn + "</g>" : inn) + "</g>" : inn) + "</g>";
      if (!o.lie) for (const q of T) if (q.i < 20 && q.i % 4 === 0) { const p = q.pt[3 + (q.i * 5) % 3], a1 = rnd(q.i, 9) * 5, z = k * (.045 + .025 * rnd(q.i, 11)) * (q.g ?? 1), c = Math.cos(a1), s1 = Math.sin(a1), P2 = ([u, v]) => [p[0] + (u * c - v * s1) * z, p[1] + (u * s1 + v * c) * z], d = poly([[-1, 0], [-.55, -.3], [-.4, -.62], [-.1, -.36], [.3, -.56], [.4, -.22], [1, 0], [.42, .24], [.26, .55], [-.08, .34], [-.44, .55], [-.55, .26]].map(P2)); s += fill(d, q.i % 8 ? M.leaf : mix(M.leaf, M.leafD, .5)) + line(d, lw * .45) + line(poly([[-1.3, .05], [.8, 0]].map(P2), false), lw * .32, M.leafD); }
    }
    return al < 1 ? `<g opacity="${Math.round(al * 100) / 100}">${s}</g>` : s;
  };
  const frontness = (l) => (l.i >= 60 ? 1 : sm(-.1, .04, l.z)), F1 = locks.map((l) => ({ ...l, g: frontness(l) })), full = (l) => ({ ...l, g: 1 });
  const over = Math.abs(a) < 40 || !!o.lie, veilL = F1.filter((l) => l.i >= 60), bk = F1.filter((l) => l.g < 1).map(full), side = F1.filter((l) => l.i < 60 && l.g >= .3), thinF = F1.filter((l) => l.i < 60 && l.g > .02 && l.g < .3);
  // face to us: the locks at the side hang behind its edge. Otherwise a lock comes to the front by growing wider
  const back = draw(over ? F1.filter((l) => l.i < 60).map(full) : bk, 1, { cap: true }), front = (over ? "" : thinF.map((l) => draw([{ ...l, g: .3 }], l.g / .3)).join("") + draw(side, 1, { crown: true })) + draw(veilL, 1, { edge: clamp(veil * 1.4) });
  const ou = clamp(o.outer ?? 0), outer = ou > .02 ? draw(F1.filter((l) => [14, 15, 7].includes(l.i)).map((l) => ({ ...l, g: ou * .4 }))) : "";
  // ---- put together
  const sA = [[], []], ci = o.hair === false ? 1 : o.lie ? 0 : sm(38, 62, Math.abs(a));
  for (let i = 0; i < 34; i++) { const th = (i / 34) * 360 + 5 * rnd(i, 3), p = [66, 48, 30, 12, -4].map((la) => on(th, la)).map(v3); if (p[2][2] > -.02 && !(Math.abs(((th + 540) % 360) - 180) < 62)) sA[i % 3 ? 0 : 1].push(curve(p.map(scr))); }
  let skull = CF.defs + CF.fill(HB) + CF.clip(line(sA[0].join(""), k * .006, M.hairCD, .8) + line(sA[1].join(""), k * .007, M.hairCL, .7) + rims(.8).map((r) => CF.rim({ ...r, a: r.a * lerp(.25, .8, ci) })).join("")) + (ci > .01 ? `<g opacity="${f1(ci * 10) / 10}">${CF.ink(lw, seed)}</g>` : "");
  const bk1 = sm(12, 28, -nod) * (1 - sm(50, 75, Math.abs(a))); if (bk1 > .01) { const cy = v3([0, .47, .22])[1]; const U1 = (w0, w1, b0, dx = 0) => curve([[-w0 + dx, cy - .17], [-w0 * .5 + dx, cy - .1], [dx, cy - .08], [w0 * .5 + dx, cy - .1], [w0 + dx, cy - .17], [w0 * .98 + dx, cy], [w1 + dx, b0], [dx, b0 + .1], [-w1 + dx, b0], [-w0 * .98 + dx, cy]].map((q) => scr(q)), true); skull += CF.clip(fill(U1(.36, .3, cy + .5), S1, bk1) + fill(U1(.17, .1, cy + .1, -.04), dead, .35 * bk1) + fill(curve([[-.26, cy + .02], [-.1, cy + .1], [.1, cy + .1], [.26, cy + .02], [.26, 1], [-.26, 1]].map((q) => scr(q)), true), D1, .5 * bk1)); }
  if (faceD.length) {
    const mainD = both ? faceDs[0] : faceDs[sa > 0 ? 1 : 0], ra = 1 - mk;   // the half that carries the edge light
    skull += faceD.map((d) => fill(d, dead)).join("") + clip(faceD, under + feat + (mainD ? rims(1).map((r) => rim(mainD, r.d, r.col, r.a * ra)).join("") : "")) + (Math.abs(a) > 100 ? faceD : [mainD]).filter(Boolean).map((d) => line(d, lw * .95)).join("");
  }
  skull += ear(-1) + ear(1);
  const at = { centre: [x, y], chin: scr(v3([0, .5, .2])), crown: scr(v3([0, -.5, 0])), jawL: scr([-.25, .3]), jawR: scr([.25, .3]), cheekL: scr([-.33, .1]), cheekR: scr([.33, .1]), nape: scr(v3([0, .26, -.2])) };
  if (o.log !== false) logHead({ owner: o.owner ?? "clara", head: [x, y], rot: -tilt, headH: k, headW: k * .72, jaw: at.jaw ?? scr([0, .42]), neckTop: scr([0, .36]), neckBase: o.neckBase ?? scr([0, .8]), k: 1, view: Math.abs(a) < 45 ? "front" : Math.abs(a) > 135 ? "back" : "side", hidden: true });
  return { back: wrap(back), skull: wrap(skull), locks: wrap(front), front: wrap(skull + front), svg: wrap(back + skull + front), outer: wrap(outer), at, px, vis, yaw: a };
}
void taper;
