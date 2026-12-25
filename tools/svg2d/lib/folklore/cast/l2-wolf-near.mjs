// Lock it twice: THE THREE CLAWS CLOSE: they feel through the straw (GAPIN 20a), they hold the lantern (LANT 23c), their shadow (LASTK 24). 25 Dec 2026, Opus 5.6. Use wolf2("feel" | "lamp") and lampShadow() of l2-wolf.mjs.
import * as LB from "../../legend-lb-look.mjs"; import * as L2 from "../../legend-l2-plan.mjs"; import * as PR from "../../legend-lb-props.mjs"; import { stripe, bandCloth } from "./l2-wolf-cloth.mjs"; import { claw3, chain, palm, joined, fingers, foreArm, logA, shadowOf } from "./l2-wolf-limb.mjs";
import { path, sample, tube, fill, line, l2, lerp, clamp, ease, span, pol, angOf, lw, mix, hash } from "./lb-wolf-ink.mjs"; import { pal } from "./lb-wolf-body.mjs";
const { M, E } = LB, V = L2.VIEWS;

// ---- 20a. The claw tips stand on the ground while the hand goes on over them; then one after the other lifts, goes ahead, taps, lies down: a blind man looking for his shoes
const N = 3, DUR = .42, PH = [.46, .23, 0], DX = [-168, 6, 176], TY = [1196, 1268, 1222], RT = [[.37, .19], [.4, 0], [.35, -.2]];
export function feel(o = {}) {
  const c = V.GAPIN.claws, edge = o.edge ?? V.GAPIN.doorEdge, { t = 0, x = 0, reach = 1, drag = 0, rim = E.moonRim } = o, r = clamp(reach); if (r <= .001) return { front: "", at: { tips: [], wrist: null } };
  const x0 = o.x0 ?? c.x0, w = (o.x1 ?? c.x1) - x0, k = o.k ?? 500, u = clamp(x), dg = ease(drag), C = pal(o.dark ?? .16), far = 640, er = ease(span(r, .1, 1)), br = Math.sin(1.6 * t);
  const wr = [x0 + w * u + 16 * Math.sin(u * Math.PI * 2 * N) * (1 - dg), c.y - 78 + 3 * br - far * (1 - er)], lean = 10 * Math.sin(u * Math.PI * 2 * N + .6) * (1 - dg), P = palm({ wr, ang: 90 - lean * .6, k, C, roots: RT, warm: 0, wide: 1 });
  const tips = [], shade = [], F = P.roots.map((R, i) => {
    const p = u * N - PH[i], n = Math.max(0, Math.floor(p)), f = p <= 0 ? 0 : span(p - n, 0, DUR), g = n + ease(f), G = p <= 0 ? 0 : g, wob = (m) => 30 * Math.sin(m * 2.3 + i * 1.7), e = ease(span(r, .02 * (2 - i), .84 + .05 * (2 - i)));
    // while it stands: now and then a small tap by itself, one finger at a time
    const tp = ((t * 1.15 + i / 3) % 1 + 1) % 1, tap = Math.sin(Math.PI * span(tp, 0, .3)) ** 2 * .035 * k * (1 - dg) * er, lift = (Math.sin(Math.PI * f) * .17 * k * (1 - dg) + (f > 0 && f < 1 ? 0 : tap)) * clamp(e * 1.4 - .2);
    const T = [x0 + w * G / N + DX[i] * lerp(1, .55, dg), TY[i] + lerp(wob(n), wob(n + 1), p <= 0 ? 0 : ease(f)) - far * (1 - e)], dir = angOf(R, T), cl = .27 * k, B = pol(T, dir + 180, cl * .95), d = Math.hypot(B[0] - R[0], (B[1] - R[1]) * 1.35), hump = Math.min(.28 * k, .5 * Math.sqrt(Math.max(0, (.84 * k) ** 2 - d * d)) + .03 * k) * lerp(1, .25, dg);
    const J = [R, [lerp(R[0], B[0], .34), lerp(R[1], B[1], .34) - hump - lift * .5], [lerp(R[0], B[0], .72), lerp(R[1], B[1], .72) - hump * .55 - lift * .95], [B[0], B[1] - lift]];
    const up = lift / k, q = claw3(J, k, { C, warm: 0, side: i === 2 ? 1 : -1, r: [.048, .055, .062, .05], claw: [.15, .145], hook: [(i - 1) * 3 - up * 40 * (i === 0 ? 1 : -1) * .4, (i - 1) * 9], cw: 1.16 }); tips.push([T[0], T[1] - lift]);
    const Gd = sample([l2(R, B, .1), l2(R, B, .4), l2(R, B, .75), B, T], 3).map(([a, b]) => [a + .035 * k + lift * .25, b + .05 * k]); shade.push(fill(path(tube(Gd, (v) => k * (v < .72 ? lerp(.05, .058, v) : lerp(.055, .008, (v - .72) / .28)) * (1 - .25 * clamp(lift / (.17 * k))))), E.ink, .42));
    return q; });
  const el = [wr[0] - 60 + 40 * u, wr[1] - 330], fore = foreArm(el, wr, k * .9, k * .92, C, 0, 1), sp = pol(wr, angOf(wr, el), .085 * k), ring = stripe({ x: sp[0], y: sp[1], ang: angOf(el, wr), w: .105 * k, tone: "wolf", len: .7 }).svg;
  // loose straw round the hand: it is pushed aside where a claw passes, a few stalks lie over the fingers
  const st = [[], []]; for (let i = 0; i < 34; i++) { const sx = 90 + 900 * hash(i * 3.1 + 2), sy = c.y + 40 + 420 * hash(i * 1.7 + 5), near = Math.min(...tips.map(([a, b]) => Math.hypot((a - sx) / 1.2, b - sy)), ...F.map((q) => { const m = q.S[Math.round(q.S.length * .6)]; return Math.hypot((m[0] - sx) / 1.1, (m[1] - sy)); })), a = ease(clamp(1.5 - near / 120)) * er; if (a <= .02) continue;
    const push = tips.reduce((s, [a_, b_]) => s + clamp(1 - Math.hypot(a_ - sx, b_ - sy) / 130) * Math.sign(sx - a_ || 1), 0), L = (60 + 70 * hash(i * 5.3)) * a, an = -30 + 60 * hash(i * 2.9) + 34 * push + (i % 3 ? 0 : 90), m = [sx + 26 * push, sy], p0 = pol(m, an + 180, L), p1 = pol(m, an, L); st[i % 4 ? 0 : 1].push(line([p0, [m[0], m[1] - 7 * hash(i)], p1], 9.5, E.ink, { a: .1, b: .1 }) + line([p0, [m[0], m[1] - 7 * hash(i) - 1], p1], 5.5, i % 3 ? M.strawD : M.straw, { a: .1, b: .1 })); }
  const id = LB.uid("g"), svg = shade.join("") + st[0].join("") + joined([...fore, P.part], F, { w: lw(k), rim, rx: 0, ry: -.7, bare: true }) + ring + fingers(F, .14, { rim, rx: 0, ry: -.7, crim: true, order: [0, 1, 2] }) + st[1].join("");
  if (o.log !== false) logA("wolf.L", { S: el, el: null, wr }, F, k, "open");
  return { front: `<clipPath id="${id}"><path d="M-50 ${edge}H1130V1990H-50Z"/></clipPath><g clip-path="url(#${id})">${svg}</g>`, at: { tips, wrist: wr, ring: sp } };
}

// ---- 23c. Typed from the top of the wire, k 520
export function lamp(o = {}) {
  const v = V.LANT, L = v.lantern, G = o.grip ?? PR.lantern({ x: L.x, y: L.y, r: L.r }).at.grip, g = Array.isArray(G) ? G : [G.x, G.y], { k = v.claws.k, t = 0, rim = E.moonRim } = o, q = k / 520, T = ([a, b]) => [g[0] + a * q, g[1] + (b + 40) * q], b1 = Math.sin(1.5 * t), b2 = Math.sin(1.5 * t - .9);
  const P0 = pal(0), C = { ...P0, d: mix(P0.d, M.hideW, .3), w: mix(M.hideW, E.rim, .45) }, wr = T([118, -548]), el = T([330, -980]), P = palm({ wr, ang: 116, k, C, roots: [[.36, .15], [.39, -.02], [.35, -.18]], warm: 1 });
  const fin = (i, J, hook, claw, side) => claw3([P.roots[i], ...J.map((p) => T(p))], k, { C, warm: 1, side, r: [.062, .052, .045, .033], claw, hook, cw: 1.12 });
  // left one from behind the wire, the middle and the right one before it: only the points touch
  const F = [fin(0, [[-190 + 2 * b1, -205], [-150, -88 + b1]], [-44, -92], [.12, .12], 1), fin(1, [[-44, -205 + 2 * b2], [-14, -80 + b2]], [-14, -50], [.09, .09], 1), fin(2, [[196 + 2 * b2, -222], [164, -84 + b1]], [40, 84], [.12, .11], -1)].map((f) => f);
  const m = F[0].S[Math.round(F[0].S.length * .5)], band = bandCloth({ x: m[0] - 6 * q, y: m[1] + 4 * q, w: 54 * q, ang: 12, swing: (o.swing ?? 0) + 6 + 5 * Math.sin(1.3 * t), t, len: 4.4, lit: .8, rim: E.rim }).svg, sp = pol(wr, angOf(wr, el), .08 * k), O = { rim, rx: .2, ry: -.5 };
  if (o.log !== false) logA("wolf.L", { S: el, el: null, wr }, F, k, "hold");
  return { back: joined([...foreArm(el, wr, k * 1.05, k, C, .8, 1), P.part], F, { w: lw(k), rim }) + stripe({ x: sp[0], y: sp[1], ang: angOf(el, wr), w: .112 * k, tone: "wolf", len: .66 }).svg + fingers(F, .1, { ...O, order: [0] }), front: band + fingers(F, .12, { ...O, order: [1, 2] }), at: { tips: F.map((f) => f.tip), band: m, grip: g, wrist: wr } };
}

// ---- 23d. Three claws come in through the broken board and lie down over the boy's mouth, as gently as a hand on a sleeping child. They only slide and close: nothing pops
// o: hole = the outline of the break (px), u [3] 0..1 = how far each finger is in (top, middle, low), close 0..1 = they lie down on him, k
const MO = [[[930, 1140], [838, 1046], [706, 1030], [574, 1052]], [[925, 1190], [806, 1150], [676, 1138], [536, 1158]], [[930, 1238], [830, 1300], [716, 1306], [604, 1340]]], MC = [[[930, 1146], [836, 1078], [708, 1098], [592, 1150]], [[925, 1190], [806, 1172], [680, 1182], [552, 1226]], [[930, 1234], [824, 1268], [716, 1262], [622, 1292]]];
export function muffle(o = {}) {
  const { t = 0, u = [1, 1, 1], close = 1, k = 560, hole, rim = "#f4f2ff" } = o, C = { ...pal(.04), l: mix(pal(.04).l, "#f4f2ff", .28) }, cl = ease(close), br = 2.5 * Math.sin(1.7 * t);
  const F = MC.map((P, i) => { const e = clamp(u[i]), J = P.map((p, j) => [lerp(MO[i][j][0], p[0], cl) + (1 - e) * 460, lerp(MO[i][j][1], p[1], cl) + br * (j / 3) + (1 - e) * [10, 0, -10][i]]); return claw3(J, k, { C, warm: 0, side: 1, r: [.058, .062, .054, .04], claw: [.17, .17], hook: [lerp(-4, -12, cl) - 2 * i, lerp(-10, -36, cl) - 3 * i], cw: 1.14 }); });
  const w = lw(k), wr = [1120 + (1 - clamp(u[1])) * 460, 1190], P = palm({ wr, ang: 180, k, C, roots: [[.34, -.08], [.35, 0], [.34, .08]], warm: 0 }), id = LB.uid("mf"), hd = hole ? "M" + hole.map((p) => p.join(" ")).join("L") + "Z" : "";
  if (o.log !== false) logA("wolf.L", { S: [1420, 1190], el: null, wr }, F, k, "hold");
  return { front: `<clipPath id="${id}"><path d="M-60 700H813V1700H-60Z"/><path d="${hd}"/></clipPath><g clip-path="url(#${id})">${shadowOf(F, -.035 * k, .06 * k, .4 * clamp(u[1] * 2 - .6))}${joined([P.part], F, { w, rim, rx: -.1, ry: -.7, bare: true })}${fingers(F, .1, { rim, rx: -.1, ry: -.75, crim: true, order: [2, 0, 1] })}</g>${hole ? line(hole.slice(7, 13), 7, E.ink, { a: .1, b: .1, st: 1 }) : ""}`, at: { tips: F.map((f) => f.tip) } };
}

// ---- 24: thrown up on the planks by the light at the ground: a hand that is not there yet
export function lampShadow(o = {}) {
  const { x = V.LASTK.shadow.x, y = V.LASTK.shadow.y, k = 520, t = 0, a = .55 } = o, q = k / 520, s1 = Math.sin(1.2 * t) * 1.2, s2 = Math.sin(1.2 * t - 1) * 1.2, C = pal(0), wr = [x + 6 * q, y + 640 * q], P = palm({ wr, ang: -93, k: k * 1.05, C, roots: [[.42, -.17], [.46, 0], [.4, .18]], warm: 0 });
  const F = [[[-118 + s1, -84, -58], [.42, .34, .2], [26, 70]], [[-94 + s2, -78, -52], [.5, .4, .22], [26, 70]], [[-70 + s1, -72, -40], [.4, .32, .2], [26, 66]]].map(([A, L, h], i) => claw3(chain(P.roots[i], A, L.map((l) => l * k)), k, { C, warm: 0, r: [.07, .056, .048, .036], claw: [.17, .17], hook: h }));
  const D_ = (d) => `<path d="${d}"/>`, arm = path([[wr[0] - 34 * q, wr[1] - 20 * q], [wr[0] + 34 * q, wr[1] - 20 * q], [wr[0] + 62 * q, wr[1] + 330 * q], [wr[0] + 70 * q, wr[1] + 1100 * q], [wr[0] - 66 * q, wr[1] + 1100 * q], [wr[0] - 58 * q, wr[1] + 330 * q]]);
  return `<g fill="${E.ink}" opacity="${a}" style="mix-blend-mode:multiply">${D_(arm) + D_(P.part.d) + F.map((f) => D_(f.part.d) + D_(f.claw.d)).join("")}</g>`;
}
