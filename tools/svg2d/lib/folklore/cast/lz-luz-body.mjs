// La Lechuza (new version): LUZ'S BODIES (B). Internal part of lz-luz.mjs: scenes import from lz-luz.mjs only (its header is the usage).
// Every pose is typed in hh from the CENTRE OF HER HEAD (x right, y down; chin .5, neck .62, shoulders .8-.95, hips 2.2, hem 4.5, soles 5.1), measured off I1, I4, I6.
import * as LZ from "../../legend-lz-look.mjs";
import { logLeg } from "../../limbs.mjs";
import { limb, path, sample, lw as LW } from "./lz-hands.mjs";
import { fillP, inkP, stroke, brush, clipped, R1, line } from "./lz-luz-head.mjs";
const { M, E, lerp, clamp, mix, uid } = LZ, D = Math.PI / 180, TAU = Math.PI * 2;
export const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
const ss = (a, b, v) => ease((v - a) / (b - a));
const L2 = (a, b, u) => a.map((v, i) => Array.isArray(v) ? L2(v, b[i], u) : lerp(v, b[i], u));
const mir = (L) => L.map(([x, y, c]) => [-x, y, ...(c ? [c] : [])]);

// ---------- the rig: hh -> screen. lean bends the trunk over the hips (full at the head, nothing at the seat), sway drags the hem
function rig(st, S) {
  const k = st.k, f = S.flip ? -1 : 1, t = st.t ?? 0, seed = st.seed ?? 5, br = (st.breath ?? 1) * Math.sin(t / 3.4 * TAU + seed) * .013 + (S.heave ?? 0), lean = S.lean * D, piv = S.piv ?? 2.3, dx = S.dx ?? 0, dy = S.drop ?? 0, rot = (S.rot ?? 0) * D, sway = (st.sway ?? 0) * f;
  const W = ([x, y]) => {
    const u = clamp((piv - y) / piv, 0, 1.3), a = lean * u, b = y > .55 && y < 1.7 ? br * (1 - Math.abs(y - .95) * .8) : 0, yy = y - b, xx = x * (1 + b * .8) + (y > 1.6 ? sway * .11 * ((y - 1.6) / 2) ** 1.4 * (1 + .25 * Math.sin(x * 5 + y)) : 0);
    let X = xx * Math.cos(a) + (piv - yy) * Math.sin(a), Y = piv - (piv - yy) * Math.cos(a) + xx * Math.sin(a);
    if (rot) { const p = S.rotAt ?? [0, piv], ax = X - p[0], ay = Y - p[1]; X = p[0] + ax * Math.cos(rot) - ay * Math.sin(rot); Y = p[1] + ax * Math.sin(rot) + ay * Math.cos(rot); }
    return [X + dx, Y + dy];
  };
  const T = (p) => { const q = W(p); return [st.x + q[0] * k * f, st.y + q[1] * k, ...(p[2] ? [1] : [])]; };
  return { k, f, t, seed, br, T, P: (L) => L.map(T), lw: LW(k), rim: st.rim };
}
// ---------- cloth
function stitches(R, L, { gap = .118, sz = .036, dots = false, from = 0, to = 1 } = {}) {   // red cross-stitch along a line (hh)
  const C = sample(R.P(L), 5), s = [0]; for (let i = 1; i < C.length; i++) s.push(s[i - 1] + Math.hypot(C[i][0] - C[i - 1][0], C[i][1] - C[i - 1][1])); const T = s[s.length - 1], n = Math.max(1, Math.round(T * (to - from) / (gap * R.k))); let d = "", e = "";
  for (let i = 0; i < n; i++) { const a = T * (from + (to - from) * (i + .5) / n); let j = 1; while (j < s.length - 1 && s[j] < a) j++; const u = (a - s[j - 1]) / (s[j] - s[j - 1] || 1), x = lerp(C[j - 1][0], C[j][0], u), y = lerp(C[j - 1][1], C[j][1], u), dx = C[j][0] - C[j - 1][0], dy = C[j][1] - C[j - 1][1], l = Math.hypot(dx, dy) || 1, c = dx / l * sz * R.k, z = dy / l * sz * R.k, w = i % 3 ? 1 : .88, q = (p, r) => `${R1(x + c * p - z * r)} ${R1(y + z * p + c * r)}`; d += `M${q(-w, -w)}L${q(w, 1)}M${q(w, -1)}L${q(-w, w)}`; if (dots) for (const p of [-.9, .9]) e += `M${q(p, -1.9 * R.f)}l.1 0`; }
  return `<path d="${d}" fill="none" stroke="${E.stitch}" stroke-width="${R1(Math.max(1.4, .021 * R.k))}" stroke-linecap="round"/>` + (e ? `<path d="${e}" fill="none" stroke="${E.stitch}" stroke-width="${R1(Math.max(1.4, .02 * R.k))}" stroke-linecap="round"/>` : "");
}
// one gown piece: fill, cut shadows, long wedge folds, thin fold lines, stitches, rim, ink
function piece(R, L, o = {}) {
  const d = path(R.P(L)), c = o.col ?? M.gown, sh = o.colS ?? M.gownD; let i = "";
  for (const q of o.light ?? []) i += fillP(path(R.P(q)), M.gownL, .75);
  for (const q of o.shade ?? []) i += fillP(path(R.P(q)), sh, .55);
  for (const [a, b, w, bow = 0] of o.wedge ?? []) { const A = R.T(a), B = R.T(b), m = R.T([(a[0] + b[0]) / 2 + bow, (a[1] + b[1]) / 2]), W = w * R.k * R.f; i += fillP(path([[...A, 1], [m[0], m[1]], [...B, 1], [B[0] + W, B[1], 1], [m[0] + W * .55, m[1]]]), sh, .5) + stroke([A, m, B], R.lw * .55, mix(sh, E.ink, .55)); }
  for (const q of o.folds ?? []) i += stroke(R.P(q), R.lw * .7, mix(sh, E.ink, .6));
  for (const q of o.stitch ?? []) i += stitches(R, q[0], q[1]);
  if (R.rim && o.rim) { const q = o.rim[(R.rim.side ?? 1) * R.f > 0 ? 1 : 0]; if (q) i += stroke(R.P(q), Math.max(8, .036 * R.k), R.rim.col ?? E.rim, R.rim.a ?? .9); }
  return fillP(d, c) + clipped(d, i) + (o.noInk ? "" : inkP(o.ink ? path(R.P(o.ink), false) : d, R.lw));
}
const neck = (R, a, b, w = .108) => { const p = R.T(b), q = a, dx = p[0] - q[0], dy = p[1] - q[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l * w * R.k, dx / l * w * R.k], m = [lerp(q[0], p[0], .62), lerp(q[1], p[1], .62)], d = path([[q[0] + n[0], q[1] + n[1]], [m[0] + n[0] * .95, m[1] + n[1] * .95], [p[0] + n[0] * 1.6, p[1] + n[1] * 1.3], [p[0] - n[0] * 1.6, p[1] - n[1] * 1.3], [m[0] - n[0] * .95, m[1] - n[1] * .95], [q[0] - n[0], q[1] - n[1]]]); return fillP(d, M.skin) + clipped(d, fillP(path([[-.3, -.2], [.3, -.2], [.2, .17], [-.02, .22], [-.24, .15]].map(([x, y]) => [q[0] + x * R.k, q[1] + y * R.k])), M.skinS, .72)) + inkP(d, R.lw); };

// ---------- arms. { s shoulder, el elbow, to: grip [x, y] (hh) | px: [x, y] screen, pose, toPose, pu, aim, side, bend, w, far, hide, by }
function armOf(R, a, name, extra = {}) {
  if (!a || a.hide) return { below: "", arm: "", hand: "", under: "", at: null, svg: "" };
  const f = R.f, A = (v) => v === undefined ? undefined : f > 0 ? v : 180 - v, from = R.T(a.s), to = a.px ? a.px.slice(0, 2) : R.T(a.to); let elbow = a.el ? R.T(a.el) : undefined;
  if (a.px && a.el && a.to) { const h = R.T(a.to), m = a.elMove ?? .42; elbow = [elbow[0] + (a.px[0] - h[0]) * m, elbow[1] + (a.px[1] - h[1]) * m]; }
  const r = limb({ from, to, elbow, pose: a.pose ?? "relax", poseTo: a.toPose, u: a.pu, aim: A(a.aim), bent: a.bent === undefined ? undefined : a.bent * f, side: (a.side ?? 1) * f, bend: (a.bend ?? 1) * f, k: R.k, sleeve: "gown", size: "child", owner: `luz.${name}`, far: a.far, w: a.w ?? 1.02, open: a.open ?? !a.far, slack: a.slack, min: a.min, swing: a.el ? 0 : a.swing ?? 0, handScale: a.sc ?? .92, holds: a.holds, touch: a.touch, under: a.under, by: a.by });
  // the red stitches round the cuff
  const g = r.a, c = Math.cos(g.dir * D), z = Math.sin(g.dir * D), h = .13 * R.k * (a.w ?? 1.02), fo = Math.hypot(g.wrist[0] - g.elbow[0], g.wrist[1] - g.elbow[1]) / R.k; let d = "";
  if (fo > .34) for (const v of [-.62, .02, .66]) { const x = g.cuff[0] - c * .155 * R.k - z * v * h, y = g.cuff[1] - z * .155 * R.k + c * v * h, w = .034 * R.k, q = (p, s) => `${R1(x + (c * p - z * s) * w)} ${R1(y + (z * p + c * s) * w)}`; d += `M${q(-1, -1)}L${q(1, 1)}M${q(1, -1)}L${q(-1, 1)}`; }
  const st = d ? `<path d="${d}" fill="none" stroke="${E.stitch}" stroke-width="${R1(Math.max(1.4, .02 * R.k))}" stroke-linecap="round"/>` : "";
  return { below: g.below ?? "", arm: r.arm + st, hand: r.hand.over, under: r.hand.under, svg: r.arm + st + r.hand.svg, at: r.hand.at, grip: r.grip, a: g };
}
const mixArm = (a, b, u) => {   // two typed arms, one on its way to the other; the elbow travels on its own line, the hand turns the short way
  if (u <= 0) return a; if (u >= 1) return b; if (a.hide || b.hide) return u < .5 ? a : b;
  const o = { ...a, ...b, pose: a.pose, toPose: b.pose, pu: ss(.15, .85, u) }; o.s = L2(a.s, b.s, u); o.el = a.el && b.el ? L2(a.el, b.el, u) : undefined; o.to = L2(a.to, b.to, u);
  const da = ((b.aim - a.aim) % 360 + 540) % 360 - 180; o.aim = a.aim + da * u; o.side = u < .5 ? a.side : b.side; for (const q of ["w", "sc"]) o[q] = lerp(a[q] ?? (q === "w" ? 1.02 : .92), b[q] ?? (q === "w" ? 1.02 : .92), u); o.over = a.over || b.over; return o;
};
function armsOf(set, st, def, flip) {   // -> [screen left arm, screen right arm] as typed (before the flip); st.armL / armR = screen left / right
  const g = (n) => { if (!set[n]) throw new Error(`lz-luz: no arms "${n}" (have ${Object.keys(set).join(", ")})`); return set[n]; }, m = st.arms ?? def, [vL, vR] = flip ? [st.armR, st.armL] : [st.armL, st.armR]; let A, B;
  if (typeof m === "string") [A, B] = [g(m).L, g(m).R]; else { const u = m.raw ? clamp(m.u) : ease(m.u ?? 0); A = mixArm(g(m.from).L, g(m.to).L, u); B = mixArm(g(m.from).R, g(m.to).R, u); }
  const lay = (a, v) => v === undefined ? a : v === null ? { hide: true } : Array.isArray(v) ? { ...a, px: v } : { ...a, ...v };
  return [lay(A, vL), lay(B, vR)];
}
// ---------- bare feet: leg from under the hem, one soft wedge with a big toe
function foot(R, hip, knee, ank, dir, name, o = {}) {   // dir: [x, y] where the toes point (hh, length = foot length)
  const k = R.k, far = o.far, col = far ? mix(M.skin, M.skinS, .5) : M.skin, w = o.w ?? .105, dx = ank[0] - knee[0], dy = ank[1] - knee[1], l = Math.hypot(dx, dy) || 1, n = [-dy / l, dx / l], u = [dx / l, dy / l], fl = Math.hypot(...dir), v = [dir[0] / fl, dir[1] / fl], Q = (a, b) => [ank[0] + v[0] * a + u[0] * b, ank[1] + v[1] * a + u[1] * b];
  const L = [[knee[0] + n[0] * w * 1.25, knee[1] + n[1] * w * 1.25, 1], [ank[0] - u[0] * .15 + n[0] * w * .82, ank[1] - u[1] * .15 + n[1] * w * .82]], B = [[ank[0] - u[0] * .15 - n[0] * w * .82, ank[1] - u[1] * .15 - n[1] * w * .82], [knee[0] - n[0] * w * 1.25, knee[1] - n[1] * w * 1.25, 1]], sd = (n[0] * v[0] + n[1] * v[1]) > 0;   // which side of the shin the instep is on
  const ft = [Q(.12, .0), Q(fl * .55, .08), Q(fl * .86, .1), Q(fl * 1.0, .16), Q(fl * .93, .235), Q(fl * .5, .24), Q(0, .245), Q(-.13, .2), Q(-.12, .06)], P = sd ? [...L, ...ft, ...B] : [...[...B].reverse(), ...ft, ...[...L].reverse()], d = path(R.P(P));
  logLeg({ owner: `luz.${name}`, fig: "luz", hip: R.T(hip), knee: R.T(knee), ankle: R.T(ank), heel: R.T(Q(-.12, .22)), toe: R.T(Q(fl, .18)), k: 1, headH: k * .84, fwd: [R.f * Math.sign(dir[0] || 1) * (o.fwd ?? 0), 0], fore: o.fore ?? .7, planted: o.planted, creature: o.creature });
  return fillP(d, col) + clipped(d, fillP(path(R.P([Q(-.2, .16), Q(fl * .5, .17), Q(fl * 1.05, .2), Q(fl, .34), Q(-.2, .34)])), M.skinS, .55) + fillP(path(R.P([[knee[0] - .3, knee[1] - .1], [knee[0] + .3, knee[1] - .1], [knee[0] + .3, knee[1] + (o.hemSh ?? .12)], [knee[0] - .3, knee[1] + (o.hemSh ?? .12)]])), M.skinS, .7)) + stroke(R.P([Q(fl * .99, .165), Q(fl * .86, .165), Q(fl * .8, .15)]), R.lw * .6, mix(M.skinS, E.ink, .5)) + inkP(d, R.lw);
}

// ---------- the trunks. tw = how far the body is turned (-1..1: the middle line wanders to that side)
const NECKF = [[-.17, .595, 1], [-.12, .7], [0, .755], [.12, .7], [.17, .595, 1]];
const FTOP = [[.31, .665], [.425, .775], [.48, .97], [.445, 1.35]], FBUST = [[.46, 1.8], [.53, 2.3], [.64, 2.9, 1]], FSTAND = [[.46, 1.8], [.54, 2.4], [.63, 3.3], [.72, 4.4], [.7, 4.5, 1]];
const HEM = [[.5, 4.58], [.24, 4.53], [0, 4.6], [-.26, 4.54], [-.5, 4.59]];
const mid = (L, tw) => L.map(([x, y, c]) => [x + tw * .1 * (1 - Math.min(1, Math.abs(x) / .5) ** 2), y, ...(c ? [c] : [])]);
function frontTrunk(R, o = {}) {
  const tw = o.tw ?? 0, side = o.side ?? FBUST, nk = mid(NECKF, tw * .9), L = [...nk, ...FTOP, ...side, ...(o.hem ?? []), ...mir([...FTOP, ...side]).reverse()], yk = mid([[-.42, 1.06], [-.2, 1.115], [0, 1.13], [.2, 1.115], [.42, 1.06]], tw), yb = o.bottom ?? 2.9;
  return piece(R, L, {
    shade: [[[.3 + tw * .06, .6], [.33, 1.1], [.24, 1.7], [.32, yb * .8], [.38, yb + .1], [1.4, yb + .1], [.9, .6]], [[nk[0][0] - .03, .5], [nk[4][0] + .03, .5], [nk[3][0] + .05, .74], [nk[2][0] + .02, .83], [nk[1][0] - .04, .75]]],
    light: [[[-.46, .84], [-.36, .76], [-.3, .9], [-.38, 1.3], [-.42, 1.8], [-.5, 1.9]]],
    wedge: o.wedge ?? [[[-.2 + tw * .1, 1.2], [-.26 + tw * .05, 2.7], .09, .02], [[.1 + tw * .1, 1.18], [.12 + tw * .05, 2.8], .08, -.015]],
    folds: [yk, ...[-.3, -.14, .02, .17, .31].map((x, i) => mid([[x, 1.09 + .035 * (1 - (x / .4) ** 2)], [x + .008, 1.18 + .03 * (i % 2)], [x + .0, 1.26 + .05 * (i % 2)]], tw)), ...(o.folds ?? [])],
    stitch: [[mid([[-.36, .775], [-.22, .84], [0, .905], [.22, .84], [.36, .775]], tw)], ...(o.stitch ?? [])],
    rim: [mir([...FTOP, ...side]), [...FTOP, ...side]],
  }) + line(path(R.P(mid([[-.155, .62], [-.105, .735], [0, .79], [.105, .735], [.155, .62]], tw * .9)), false), R.lw * .5, mix(M.gownD, E.ink, .5));
}
const BTOP = [[.1, .6], [.3, .672], [.425, .775], [.485, .98], [.45, 1.35]];
function backTrunk(R, o = {}) {
  const tw = o.tw ?? 0, side = o.side ?? FBUST, L = [[0, .615], ...BTOP, ...side, ...(o.hem ?? []), ...mir([...BTOP, ...side]).reverse()], yb = o.bottom ?? 2.9;
  return piece(R, L, {
    shade: [[[.36, .6], [.36, 1.1], [.28, 1.7], [.36, yb * .8], [.42, yb + .1], [1.4, yb + .1], [.9, .6]], [[-.3, .5], [.3, .5], [.2, .72], [0, .77], [-.2, .72]]],
    light: [[[-.46, .84], [-.36, .76], [-.32, .9], [-.4, 1.3], [-.44, 1.8], [-.52, 1.9]]],
    wedge: o.wedge ?? [[[-.24 + tw * .1, 1.5], [-.32, 2.8], .07, .02], [[.2 + tw * .1, 1.55], [.22, 2.8], .08, -.015]],
    folds: [mid([[-.42, 1.08], [-.2, 1.13], [0, 1.14], [.2, 1.13], [.42, 1.08]], tw), ...(o.folds ?? [])],
    stitch: [[mid([[-.37, .84], [-.2, .885], [0, .9], [.2, .885], [.37, .84]], tw)], ...(o.stitch ?? [])], rim: [mir([...BTOP, ...side]), [...BTOP, ...side]],
  });
}
// three-quarter trunk, typed facing screen right (near shoulder at the left)
const SIDE = [[-.1, .6, 1], [-.02, .7], [.1, .75], [.2, .69], [.225, .605, 1], [.33, .7], [.415, .85], [.43, 1.1], [.405, 1.5], [.44, 2.0], [.54, 2.9, 1], [-.62, 2.9, 1], [-.47, 2.1], [-.42, 1.6], [-.455, 1.15], [-.42, .86], [-.29, .7]];
const sideTrunk = (R, o = {}) => piece(R, o.L ?? SIDE, {
  shade: o.shade ?? [[[-.6, .7], [-.24, .9], [-.2, 1.5], [-.26, 2.1], [-.3, 3], [-.8, 3]], [[-.14, .5], [.26, .5], [.25, .72], [.1, .83], [-.06, .76]]], light: [[[.42, .8], [.44, 1.1], [.41, 1.5], [.34, 1.5], [.36, 1.1], [.33, .8]]],
  wedge: o.wedge ?? [[[-.02, 1.25], [-.1, 2.7], .09, .02], [[.22, 1.22], [.22, 2.8], .07, -.01]], folds: [[[-.4, 1.08], [-.12, 1.15], [.12, 1.15], [.42, 1.06]], ...[-.2, -.02, .14, .29].map((x, i) => [[x, 1.13], [x + .01, 1.2 + .03 * (i % 2)], [x, 1.28 + .04 * (i % 2)]]), ...(o.folds ?? [])],
  stitch: [[[[-.34, .8], [-.16, .87], [.08, .905], [.26, .845], [.37, .775]]], ...(o.stitch ?? [])], rim: [[[-.29, .7], [-.42, .86], [-.455, 1.15], [-.42, 1.6], [-.47, 2.1], [-.62, 2.9]], [[.225, .605], [.33, .7], [.415, .85], [.43, 1.1], [.405, 1.5], [.44, 2], [.54, 2.9]]],
});

// ---------- the candle on its clay dish: x, y = its flame's foot, px
function candle(R, F) {
  const k = R.k, t = R.t, q = (x, y) => [F[0] + x * k, F[1] + y * k], fl = .02 * Math.sin(t * 11) + .014 * Math.sin(t * 17.3 + 1), hi = 1 + .07 * Math.sin(t * 8.1 + 2);
  const dish = path([q(-.2, .37), q(-.1, .345), q(.1, .345), q(.2, .37), q(.17, .43), q(.06, .465), q(-.06, .465), q(-.17, .43)]), wax = path([q(-.1, .09), q(-.03, .06), q(.04, .065), q(.105, .095), q(.112, .2), q(.1, .39), q(0, .405), q(-.095, .39), q(-.108, .25)]), fm = path([[...q(fl, -.33 * hi), 1], q(.055 + fl * .5, -.18), q(.074, -.055), q(.03, .03), q(-.03, .03), q(-.074, -.055), q(-.048 + fl * .5, -.18)]), fi = path([[...q(fl * .8, -.2 * hi), 1], q(.036, -.08), q(.03, -.005), q(0, .015), q(-.03, -.005), q(-.036, -.08)]);
  return fillP(dish, M.basket) + clipped(dish, fillP(path([q(-.25, .4), q(0, .425), q(.25, .39), q(.2, .5), q(-.2, .5)]), M.basketD, .8)) + inkP(dish, R.lw) + fillP(wax, M.candle) + clipped(wax, fillP(path([q(-.14, .1), q(-.05, .12), q(-.06, .3), q(-.04, .42), q(-.14, .42)]), M.candleD, .7) + fillP(path([q(-.09, .07), q(.09, .07), q(.1, .13), q(.06, .2), q(.04, .14), q(.0, .13), q(-.02, .25), q(-.05, .24), q(-.06, .13)]), M.gownL, .9)) + inkP(wax, R.lw) + line(path([q(0, .075), q(.004, .02)], false), R.lw * .8) + fillP(fm, E.flame) + fillP(fi, E.flameL);
}

// ---------- the arms' key positions (typed; L = screen left, R = screen right, before a flip)
const FR = {
  down: { L: { s: [-.35, .95], el: [-.56, 1.68], to: [-.6, 2.5], pose: "relax", aim: 92, side: -1 }, R: { s: [.35, .95], el: [.57, 1.68], to: [.6, 2.5], pose: "relax", aim: 88, side: 1 } },
  open: { L: { s: [-.35, .95], el: [-.66, 1.6], to: [-.085, 1.1], pose: "cup", aim: -8, side: 1, over: 1 }, R: { s: [.35, .95], el: [.66, 1.62], to: [.1, 1.12], pose: "cup", aim: 188, side: -1, over: 1 } },
  chest: { L: { s: [-.35, .95], el: [-.62, 1.66], to: [-.04, 1.2], pose: "fist", aim: -26, side: 1, over: 1 }, R: { s: [.35, .95], el: [.57, 1.68], to: [.6, 2.5], pose: "relax", aim: 88, side: 1 } },
  both: { L: { s: [-.35, .95], el: [-.62, 1.62], to: [-.1, 1.16], pose: "fist", aim: -34, side: 1, over: 1 }, R: { s: [.35, .95], el: [.63, 1.6], to: [.13, 1.2], pose: "fist", aim: 212, side: -1, over: 1 } },
  mouth: { L: { s: [-.35, .95], el: [-.6, 1.55], to: [-.03, .42], pose: "rest", aim: -36, side: 1, over: 1, sc: .86 }, R: { s: [.35, .95], el: [.63, 1.6], to: [.13, 1.2], pose: "fist", aim: 212, side: -1, over: 1 } },
  rim: { L: { s: [-.35, .95], el: [-.7, 1.42], to: [-.56, 1.98], pose: "grip", aim: 80, side: -1 }, R: { s: [.35, .95], el: [.72, 1.42], to: [.6, 1.98], pose: "grip", aim: 100, side: 1 } },
  out: { L: { s: [-.36, .95], el: [-1.02, 1.32], to: [-1.62, 1.02], pose: "open", aim: 200, side: -1 }, R: { s: [.36, .95], el: [1.03, 1.3], to: [1.62, .96], pose: "open", aim: -20, side: 1 } },
  door: { L: { s: [-.36, .95], el: [-.78, 1.5], to: [-.98, 2.08], pose: "push", aim: 112, side: -1 }, R: { s: [.36, .95], el: [.78, 1.48], to: [.98, 2.05], pose: "push", aim: 68, side: 1 } },
  shoutOut: { L: { s: [-.35, .95], el: [-.7, 1.55], to: [-.6, .98], pose: "grip", aim: -98, side: 1, over: 1 }, R: { s: [.35, .95], el: [.86, 1.42], to: [1.34, .84], pose: "open", aim: -34, side: 1, over: 1 } },
  blanket: { L: { s: [-.35, .95], el: [-.68, 1.6], to: [-.44, 1.42], pose: "pinch", aim: -62, side: 1, over: 1 }, R: { s: [.35, .95], el: [.69, 1.6], to: [.46, 1.4], pose: "pinch", aim: 242, side: -1, over: 1 } },
  bundle: { L: { s: [-.35, .95], el: [-.62, 1.62], to: [.02, 1.62], pose: "rest", aim: 4, side: 1, over: 1 }, R: { s: [.35, .95], el: [.63, 1.58], to: [-.02, 1.36], pose: "rest", aim: 184, side: -1, over: 1 } },
  cheek: { L: { s: [-.35, .95], el: [-.86, 1.6], to: [-.5, 1.9], pose: "spreadBack", aim: 30, side: 1 }, R: { s: [.36, .97], el: [.48, 1.74], to: [-.4, 1.46], pose: "spreadBack", aim: 196, side: -1, over: 1 } },
};
const SD = {   // three-quarter, facing screen right. L = the near arm, R = the far one
  down: { L: { s: [-.27, .97], el: [-.44, 1.7], to: [-.36, 2.5], pose: "relax", aim: 88, side: 1 }, R: { s: [.31, .9], el: [.46, 1.6], to: [.52, 2.4], pose: "relax", aim: 90, side: 1, far: true } },
  bolt: { L: { s: [-.27, .97], el: [-.02, 1.64], to: [.46, .7], pose: "grip", aim: -54, side: 1, over: 1 }, R: { s: [.29, .9], el: [.5, 1.44], to: [.66, .72], pose: "grip", aim: -72, side: 1, far: true, over: 1 } },
  lean: { L: { s: [-.27, .97], el: [.0, 1.66], to: [.56, 1.26], pose: "push", aim: -62, side: 1, over: 1 }, R: { s: [.31, .9], el: [.46, 1.6], to: [.52, 2.4], pose: "relax", aim: 90, side: 1, far: true } },
  slit: { L: { s: [-.27, .97], el: [.02, 1.68], to: [.6, 1.24], pose: "push", aim: -58, side: 1, over: 1 }, R: { s: [.29, .9], el: [.52, 1.42], to: [.56, .46], pose: "grip", aim: -84, side: 1, far: true, over: 1 } },
  touch: { L: { s: [-.27, .97], el: [-.16, 1.72], to: [.7, 1.2], pose: "push", aim: -20, side: 1 }, R: { s: [.29, .9], el: [.5, 1.46], to: [.78, .92], pose: "push", aim: -34, side: 1, far: true } },
  deep: { L: { s: [-.12, .95], el: [.62, 1.2], to: [1.62, 1.16], pose: "open", aim: 0, side: 1 }, R: { s: [.36, .84], el: [1.0, .92], to: [1.86, .94], pose: "open", aim: 0, side: 1, far: true } },
};
const BK = {   // from behind
  down: { L: { s: [-.36, .96], el: [-.56, 1.66], to: [-.6, 2.44], pose: "relax", aim: 92, side: 1 }, R: { s: [.36, .96], el: [.56, 1.66], to: [.6, 2.44], pose: "relax", aim: 88, side: -1 } },
  fists: { L: { s: [-.36, .96], el: [-.64, 1.62], to: [-.72, 2.26], pose: "fist", aim: 96, side: 1 }, R: { s: [.36, .96], el: [.64, 1.62], to: [.72, 2.26], pose: "fist", aim: 84, side: -1 } },
  one: { L: { s: [-.36, .96], el: [-.62, 1.6], to: [-.84, 2.1], pose: "grip", aim: 118, side: 1 }, R: { s: [.36, .96], el: [.56, 1.66], to: [.6, 2.44], pose: "relax", aim: 88, side: -1 } },
  both: { L: { s: [-.36, .96], el: [-.6, 1.6], to: [-.9, 1.92], pose: "grip", aim: 150, side: 1 }, R: { s: [.36, .96], el: [.6, 1.6], to: [.9, 1.92], pose: "grip", aim: 30, side: -1 } },
  wall: { L: { s: [-.36, .96], el: [-.66, 1.1], to: [-.52, .36], pose: "push", aim: -84, side: -1, far: true }, R: { s: [.36, .96], el: [.68, 1.08], to: [.58, .32], pose: "push", aim: -96, side: 1, far: true } },
  run: { L: { s: [-.36, .92], el: [-.86, .72], to: [-.9, -.12], pose: "open", aim: -98, side: -1, far: true }, R: { s: [.36, .92], el: [.88, .66], to: [.86, -.22], pose: "open", aim: -82, side: 1, far: true } },
  dive: { L: { s: [-.34, .86], el: [-.66, .3], to: [-.4, -.62], pose: "stop", aim: -76, side: -1, far: true }, R: { s: [.34, .86], el: [.7, .24], to: [.42, -.7], pose: "stop", aim: -104, side: 1, far: true } },
};
// sitting against the wall (I6), typed facing screen left. L = the far arm (goes round behind Nico), R = the near arm
const SI = {
  hug: { L: { s: [-.4, .92], el: [-1.0, 1.5], to: [-1.1, .98], pose: "spreadBack", aim: -70, side: 1, far: true }, R: { s: [.0, .96], el: [-.24, 1.72], to: [-1.0, 1.04], pose: "spreadBack", aim: 212, side: -1, over: 1 } },
  sock: { L: { s: [-.4, .92], el: [-.86, 1.56], to: [-1.0, 2.0], pose: "pinch", aim: 128, side: -1, far: true }, R: { s: [.0, .96], el: [-.16, 1.72], to: [-.72, 2.06], pose: "pinch", aim: 158, side: -1, over: 1 } },
  up: { L: { s: [-.4, .92], el: [-.9, 1.5], to: [-1.02, 1.62], pose: "pinch", aim: 150, side: -1, far: true }, R: { s: [.0, .96], el: [-.16, 1.74], to: [-.7, 1.66], pose: "pinch", aim: 170, side: -1, over: 1 } },
};
SI.lap = SI.hug;
const SKIRT_SIT = [[.18, .72], [.235, 1.0], [.2, 1.5], [.15, 2.05], [.1, 2.5], [-.06, 2.72], [-.5, 2.79], [-1.0, 2.77], [-1.3, 2.71], [-1.24, 2.62, 1], [-1.44, 2.46], [-1.86, 2.36, 1], [-1.88, 1.9], [-1.83, 1.5], [-1.68, 1.27], [-1.46, 1.21], [-1.18, 1.34], [-.86, 1.58], [-.62, 1.6], [-.52, 1.3], [-.53, .98], [-.45, .78]];

const res = (R, o) => ({ back: "", front: "", hands: "", ...o });
const pick = (list) => { let front = "", hands = ""; for (const [spec, a] of list) { if (spec.over) { front += a.arm; hands += a.under + a.hand; } else front += a.svg; } return { front, hands }; };
// POSES: set(st) = where the head goes (cheap: used for the past, too), draw(R, st, S)
const face = (yaw, o = {}) => ({ yaw, roll: 0, pitch: 0, lean: 0, ...o });
const bustPose = (def, S0, tr = {}) => ({
  set: (st) => ({ ...face(8), ...(typeof S0 === "function" ? S0(st) : S0), over: [.34, .88] }),
  draw(R, st, S) { const [a, b] = armsOf(FR, st, def, S.flip), L = armOf(R, a, "L"), Q = armOf(R, b, "R"), z = pick([[a, L], [b, Q]]); return res(R, { front: L.below + Q.below + neck(R, S.nt, [0, .72]) + frontTrunk(R, { tw: S.tw ?? .15, ...tr }) + z.front, hands: z.hands, L, Q }); },
});
const sidePose = (def, S0) => ({
  set: (st) => ({ ...face(25), over: [.26, .92], ...(typeof S0 === "function" ? S0(st) : S0) }),
  draw(R, st, S) { const [a, b] = armsOf(SD, st, def, S.flip), Q = armOf(R, b, "R"), L = armOf(R, a, "L"); return res(R, { front: L.below + (b.over ? Q.arm : Q.svg) + neck(R, S.nt, [.06, .72]) + sideTrunk(R) + (a.over ? L.arm : L.svg), hands: (b.over ? Q.under + Q.hand : "") + (a.over ? L.under + L.hand : ""), L, Q }); },
});
const HEMW = [[-.27, 2.9], [-.33, 4.55]];
const feetStand = (R, st, back) => { const u = st.step ?? 0, a = Math.sin(clamp(u) * Math.PI) * .1; return foot(R, [-.2, 2.6], [-.27, 4.35], [-.29, 4.86], back ? [-.3, .02] : [-.24, .06], "Lf", { planted: true, fwd: 0 }) + foot(R, [.2, 2.6], [.27, 4.35], [.29, 4.86 - a + (back ? .12 : 0) * ease(u)], back ? [.3, .02] : [.24, .06], "Rf", { planted: !a, fwd: 0 }); };
const STW = (tw = 0) => [[[-.22 + tw * .1, 1.3], [-.36, 4.5], .14, .03], [[.02 + tw * .1, 1.3], [.0, 4.5], .1, -.01], [[.3, 2.0], [.4, 4.5], .1, .0]], HEMST = [[[.69, 4.33], [.48, 4.42], [.24, 4.375], [0, 4.44], [-.26, 4.385], [-.5, 4.43], [-.69, 4.33]].reverse(), { gap: .15, sz: .045 }];
const POSES = {
  // 1, 3a: from behind left, a bust; her right arm holds the candle up (I1)
  candle: {
    set: (st) => { const u = ease(st.duck ?? 0); return face(150, { drop: .55 * u, lean: 13 * u, pitch: lerp(-6, 14, u), roll: 4 * u, plait: "down", tw: .5 }); },
    draw(R, st, S) {
      const u = ease(st.duck ?? 0), h0 = R.T([.74, .54]), F = st.candle ?? [h0[0] + .02 * u * R.k, h0[1] - .43 * R.k], g = [F[0] + .0 * R.k, F[1] + .47 * R.k];
      const a = { s: [.35, .95], el: [.43, 1.74], to: [.74, .54], px: g, pose: "cup", aim: -64, side: 1, w: 1.16, elMove: .5, ...(st.armR && !Array.isArray(st.armR) ? st.armR : {}) }, Q = armOf(R, a, "R");
      const L = [[-.04, .6], [.12, .6], [.3, .675], [.425, .78], [.49, .98], [.455, 1.4], [.47, 1.95], [.62, 2.9, 1], [-.86, 2.9, 1], [-.68, 2.1], [-.585, 1.5], [-.535, 1.1], [-.42, .82], [-.24, .665]];
      const tr = piece(R, L, { shade: [[[-1, .7], [-.34, .9], [-.36, 1.5], [-.44, 2.2], [-.5, 3], [-1, 3]], [[-.3, .5], [.3, .5], [.22, .72], [.02, .77], [-.2, .74]]], light: [[[.42, .78], [.52, 1], [.5, 3], [.36, 2.9], [.33, 1.9], [.36, 1.1]]], wedge: [[[-.2, 1.6], [-.32, 2.8], .08, .02], [[.12, 1.7], [.14, 2.8], .09, -.02]], folds: [[[-.5, 1.12], [-.2, 1.16], [.08, 1.16], [.45, 1.08]]], stitch: [[[[-.36, .88], [-.14, .92], [.1, .915], [.28, .87], [.38, .82]]]], rim: [[[-.24, .665], [-.42, .82], [-.535, 1.1], [-.585, 1.5], [-.68, 2.1], [-.86, 2.9]], [[.12, .6], [.3, .675], [.425, .78], [.49, .98]]] });
      return res(R, { front: Q.below + neck(R, S.nt, [.08, .7]) + tr + Q.arm, hands: Q.hand + Q.under + (st.candle === null ? "" : candle(R, F)), Q, L: { grip: null }, at: { flame: F } });
    },
  },
  // 4a: behind the cradle, waist up. u 0 = turned to the shutters (her back shoulder to us) .. 1 = to us
  turn: bustPose("rim", (st) => { const u = ease(st.u ?? 1); return face(lerp(96, 10, u), { tw: lerp(1.6, .15, u), lean: lerp(5, 0, u), pitch: lerp(-4, 8, u) }); }),
  bust: bustPose("down", {}),
  ear: bustPose("chest", face(6, { lean: 4, roll: 5 })),
  // 5a: at the bolt, screen left
  bolt: sidePose("bolt", (st) => face(-55, { flip: true, lean: 5 + 5 * (st.pull ?? 0) * -1, pitch: 8 })),
  slit: sidePose("slit", face(-35, { flip: true, lean: 5, over: [-.2, .9] })),
  // 13 / 14a: an ear on the wall of feathers. as typed the wall is at screen right (mirror: flip)
  lean: sidePose("lean", (st) => { const u = ease(st.u ?? 1); return face(25, { lean: lerp(-2, 7, u), roll: lerp(0, 13, u), dx: lerp(-.22, 0, u) }); }),
  // 15a: both arms in the feathers up to the shoulders, face pressed sideways to us (screen left; flip: false = right)
  armsIn: {
    set: (st) => { const u = ease(st.u ?? 1); return face(lerp(-30, -16, u), { flip: true, lean: lerp(4, 13, u), roll: lerp(0, -16, u), dx: lerp(-.12, 0, u), over: [-.22, .92] }); },
    draw(R, st, S) { const u = ease(st.u ?? 1), st2 = st.arms ? st : { ...st, arms: { from: "touch", to: "deep", u, raw: true } }, [a, b] = armsOf(SD, st2, "deep", S.flip), Q = armOf(R, b, "R"), L = armOf(R, a, "L"); return res(R, { front: L.below + Q.svg + neck(R, S.nt, [.06, .72]) + sideTrunk(R) + L.svg, L, Q, at: { slot: [R.T([.55, .92]), R.T([.55, 1.2])] } }); },
  },
  // 5c: from behind at the left edge
  backPair: { set: (st) => face(162, { plait: "down", lean: 3, tw: .4 }), draw: (R, st, S) => backDraw(R, st, S, "down") },
  backUp: { set: (st) => face(165, { plait: "down", pitch: -18, lean: -2, tw: .3, roll: 3 }), draw: (R, st, S) => backDraw(R, st, S, "fists", true) },
  // 11, 12: from behind, whole; the blanket in one hand; step 0..1 = one step back (towards us)
  backSmall: { set: (st) => face(180, { plait: "down", lean: -3 * Math.sin(Math.PI * clamp(st.step ?? 0)), drop: .1 * ease(st.step ?? 0) - .03 * Math.sin(Math.PI * clamp(st.step ?? 0)) }), draw: (R, st, S) => backDraw(R, st, S, "one", true) },
  tiny: { set: () => face(170, { plait: "down", lean: 2 }), draw: (R, st, S) => backDraw(R, st, S, "wall", true) },
  // 10c: runs away from us, arms up to the falling bundle (u 0), throws herself (u 1). phase = steps
  runCatch: {
    set: (st) => { const u = ease(st.u ?? 0), p = (st.phase ?? 0) * Math.PI; return face(160, { plait: "down", pitch: -20, lean: lerp(4 * Math.sin(p), 16, u), roll: lerp(0, 9, u), drop: -.07 * Math.abs(Math.sin(p)) * (1 - u) + .2 * u, tw: .2 }); },
    draw(R, st, S) {
      const u = ease(st.u ?? 0), p = (st.phase ?? 0) * Math.PI, sw = Math.sin(p) * (1 - u), [a, b] = armsOf(BK, { ...st, arms: st.arms ?? { from: "run", to: "dive", u, raw: true } }, "run", S.flip); if (!st.armL && !st.arms) { a.to = [a.to[0], a.to[1] + .16 * sw]; a.el = [a.el[0], a.el[1] + .1 * sw]; b.to = [b.to[0], b.to[1] - .16 * sw]; b.el = [b.el[0], b.el[1] - .1 * sw]; }
      const L = armOf(R, a, "L"), Q = armOf(R, b, "R"), l1 = Math.max(0, sw), r1 = Math.max(0, -sw), hem = [[.46, 3.95 + .1 * sw], [.2, 4.06], [-.06, 3.98], [-.3, 4.08], [-.52, 3.98 - .1 * sw]], side = [[.46, 1.8], [.55, 2.4], [.7, 3.2], [.84 + .06 * sw, 3.78], [.8, 3.88, 1]];
      const feet = foot(R, [-.2, 2.6], [-.3, 3.8 - .1 * l1], [-.34 - .1 * l1, 4.62 - .5 * l1], [-.12, .16], "Lf", { fwd: 0, fore: .6 }) + foot(R, [.2, 2.6], [.3, 3.8 - .1 * r1], [.34 + .1 * r1, 4.62 - .5 * r1], [.12, .16], "Rf", { fwd: 0, fore: .6 });
      return res(R, { back: L.svg + Q.svg, front: feet + neck(R, S.nt, [.02, .7]) + backTrunk(R, { side, hem, bottom: 4, tw: .2, wedge: [[[-.22, 1.4], [-.42, 3.95], .16, -.05 * sw], [[.16, 1.5], [.24, 4.0], .14, -.05 * sw]], stitch: [[[[-.76, 3.74], [-.3, 3.9], [.2, 3.88], [.76, 3.74]], { gap: .15, sz: .045 }]] }), L, Q });
    },
  },
  // 7a: over the basket straight at us, one knee up, gown flying
  leap: {
    set: (st) => face(0, { lean: 3, pitch: 6, over: [.34, .8] }),
    draw(R, st, S) {
      const w = .05 * Math.sin(R.t * 15), [a, b] = armsOf(FR, st, "out", S.flip); if (!st.arms && !st.armL) { a.el = [-.92, .98]; a.to = [-1.46, .5]; a.aim = 222; } if (!st.arms && !st.armR) { b.el = [.94, 1.14]; b.to = [1.56, .86]; b.aim = -28; }
      const L = armOf(R, a, "L"), Q = armOf(R, b, "R"), side = [[.46, 1.7], [.56, 2.1], [.9, 2.7], [1.22, 3.02 + w], [1.16, 3.14 + w, 1]], sideL = [[-.46, 1.7], [-.6, 2.15], [-1.0, 2.7], [-1.36, 2.9 - w], [-1.32, 3.05 - w, 1]];
      const hem = [[.86, 3.2], [.62, 3.46], [.3, 3.52], [.02, 3.28], [-.3, 3.2], [-.62, 3.34 + w], [-.96, 3.14]], G = [...NECKF, ...FTOP, ...side, ...hem, ...sideL.reverse(), ...mir(FTOP).reverse()];
      const inner = path(R.P([[1.12, 3.06 + w], [.6, 2.86], [0, 2.8], [-.7, 2.84], [-1.26, 2.98 - w], [-.9, 3.3], [-.3, 3.42], [.3, 3.5], [.9, 3.3]])), g = piece(R, G, { shade: [[[.3, .6], [.34, 1.1], [.26, 1.7], [.5, 2.4], [.75, 3.2], [1.5, 3.2], [.9, .6]], [[-.2, .5], [.2, .5], [.17, .74], [0, .83], [-.17, .74]], [[-.1, 2.5], [.1, 2.8], [.14, 3.3], [-.05, 3.4], [-.3, 3.25]], [[.66, 2.75], [.74, 3.1], [.6, 3.5], [.9, 3.3], [1.0, 3.0]]], light: [[[.16, 2.3], [.42, 2.24], [.58, 2.5], [.54, 2.8], [.3, 2.72], [.18, 2.55]]], wedge: [[[-.2, 1.5], [-.86, 3.1], .2, .04], [[-.04, 1.6], [-.3, 3.2], .12, .06]], folds: [[[-.42, 1.06], [-.2, 1.115], [0, 1.13], [.2, 1.115], [.42, 1.06]], [[.14, 2.5], [.2, 2.26], [.4, 2.18], [.58, 2.3]], [[.3, 1.6], [.2, 1.95], [.16, 2.25]]], stitch: [[[[-.36, .775], [-.22, .84], [0, .905], [.22, .84], [.36, .775]]], [[[-1.24, 2.84 - w], [-.94, 3.0], [-.6, 3.18], [-.3, 3.06], [.02, 3.14], [.3, 3.37], [.58, 3.3], [.86, 3.05], [1.14, 2.9 + w]], { gap: .15, sz: .045 }]], rim: [[...sideL].reverse(), side] });
      const kick = foot(R, [-.2, 2.3], [-.44, 2.95], [-.7, 3.42], [-.16, .14], "Lf", { far: true, fore: .5, fwd: 0, hemSh: .3, creature: true }), fr = foot(R, [.2, 2.3], [.34, 3.05], [.4, 4.02], [.12, .2], "Rf", { w: .13, fore: .6, fwd: 0, hemSh: .5 });
      return res(R, { front: kick + fillP(inner, mix(M.gownD, E.ink, .3)) + inkP(inner, R.lw) + fr + L.below + Q.below + neck(R, S.nt, [0, .72]) + g + L.svg + Q.svg, L, Q });
    },
  },
  stand: {
    set: (st) => face(0, { drop: .18 * (1 - ease(st.u ?? 1)), over: [.34, .88] }),
    draw(R, st, S) { const [a, b] = armsOf(FR, st, "out", S.flip), L = armOf(R, a, "L"), Q = armOf(R, b, "R"), z = pick([[a, L], [b, Q]]); return res(R, { front: feetStand(R, st, false) + L.below + Q.below + neck(R, S.nt, [0, .72]) + frontTrunk(R, { tw: .1, side: FSTAND, hem: HEM, bottom: 4.6, wedge: STW(.1), stitch: [HEMST] }) + z.front, hands: z.hands, L, Q }); },
  },
  // 10d: on her knees, front, the blanket in both hands
  kneel: {
    set: (st) => { const u = ease(st.slide ?? 1); return face(0, { lean: lerp(-9, 3, u), pitch: lerp(6, 14, u), drop: lerp(-.12, 0, u), dx: lerp(-.3, 0, u), over: [.34, .88] }); },
    draw(R, st, S) {
      const [a, b] = armsOf(FR, st, "blanket", S.flip), L = armOf(R, a, "L"), Q = armOf(R, b, "R"), side = [[.45, 1.75], [.52, 2.0], [.8, 2.3], [.99, 2.62], [.96, 2.86], [.72, 2.99]], hem = [[.4, 2.93], [.1, 3.02], [-.16, 2.95], [-.44, 3.01]];
      const tr = frontTrunk(R, { side, hem, bottom: 3, tw: .08, wedge: [[[-.16, 1.25], [-.2, 2.0], .07, .02], [[.1, 1.25], [.13, 2.0], .07, -.02], [[-.02, 2.1], [-.05, 2.98], .14, .03], [[-.5, 2.25], [-.72, 2.9], .1, -.05]], folds: [[[-.72, 2.3], [-.52, 2.16], [-.26, 2.2], [-.1, 2.42]], [[.72, 2.3], [.52, 2.16], [.28, 2.2], [.12, 2.42]], [[-.4, 1.86], [-.2, 1.95], [.05, 1.97], [.36, 1.86]]], stitch: [[[[-.84, 2.82], [-.44, 2.87], [-.16, 2.82], [.1, 2.885], [.4, 2.81], [.84, 2.82]], { gap: .15, sz: .045 }]] });
      const z = pick([[a, L], [b, Q]]); return res(R, { front: L.below + Q.below + neck(R, S.nt, [0, .72]) + tr + z.front, hands: z.hands, L, Q, at: { lap: R.T([0, 2.05]) } });
    },
  },
  // 16-18b: on the ground against the wall, Nico on her lap (I6). front goes under him, hands over him
  sit: {
    set: (st) => face(-24, { roll: 9, lean: 0, piv: 2.6, over: [.28, .82], heave: st.sob ? .02 * Math.sin((st.t ?? 0) * 9) * st.sob : 0 }),
    draw: (R, st, S) => sitDraw(R, st, S),
  },
  // 15c: she falls back out of the wing with him in her arms: u 0 = still upright .. 1 = sits
  out: {
    set: (st) => { const u = clamp(st.u ?? 1), b = Math.sin(Math.PI * ss(.7, 1, u)) * .05; return face(-20, { roll: lerp(-6, 8, ease(u)), rot: lerp(-24, 7, ease(u)), rotAt: [-.2, 2.6], drop: lerp(-1.15, 0, u * u) - b, dx: lerp(-.55, 0, ease(u)), lean: 0, piv: 2.6, over: [.28, .82] }); },
    draw: (R, st, S) => sitDraw(R, st, S, 1 - ease(st.u ?? 1)),
  },
  cheek: bustPose("cheek", face(-12, { roll: -11, lean: -3, pitch: 5, tw: -.2 })),
  // 20: her back against the door; laugh 0..1 shakes her
  door: bustPose("door", (st) => { const l = st.laugh ?? 0, h = Math.sin((st.t ?? 0) * 17) * .018 * l; return face(25, { lean: -3, pitch: lerp(4, -13, l), roll: -6 * l, heave: h, drop: -h * 1.2, tw: .3 }); }),
  shoutOut: bustPose("shoutOut", face(15, { lean: 5, pitch: -4, tw: .3 })),
};
POSES.duck = { set: (st) => POSES.candle.set({ ...st, duck: st.u ?? 1 }), draw: (R, st, S) => POSES.candle.draw(R, { ...st, duck: st.u ?? 1 }, S) };
function backDraw(R, st, S, def, whole) {
  const [a, b] = armsOf(BK, st, def, S.flip), L = armOf(R, a, "L"), Q = armOf(R, b, "R"), behind = (a.far ? L.svg : "") + (b.far ? Q.svg : ""), o = whole ? { side: FSTAND, hem: HEM, bottom: 4.6, wedge: STW(S.tw ?? 0).map((w) => [[w[0][0], w[0][1] + .4], ...w.slice(1)]), stitch: [HEMST] } : {};
  return res(R, { back: behind, front: (whole ? feetStand(R, st, true) : "") + (a.far ? "" : L.below) + (b.far ? "" : Q.below) + neck(R, S.nt, [(S.tw ?? 0) * .1, .7]) + backTrunk(R, { tw: S.tw ?? 0, ...o }) + (a.far ? "" : L.svg) + (b.far ? "" : Q.svg), L, Q });
}
function sitDraw(R, st, S, fly = 0) {
  const [a, b] = armsOf(SI, st, "hug", S.flip), L = armOf(R, a, "L"), Q = armOf(R, b, "R"), kick = (p) => fly ? p.map(([x, y, c]) => { const u = clamp((-x - .4) / 1.2) * clamp((y - .9) / .8); return [x + .2 * u * fly, y + .34 * u * fly, ...(c ? [c] : [])]; }) : p;
  const nk = [[-.43, .665, 1], [-.32, .75], [-.18, .76], [-.03, .69], [.03, .585, 1], [.1, .62]], G = kick([...nk, ...SKIRT_SIT]);
  const feet = foot(R, [-.2, 2.4], ...kick([[-1.5, 2.3], [-1.52, 2.5]]), [-.36, .06], "Rf", { far: true, fore: .5, fwd: 1, hemSh: .05, creature: true }) + foot(R, [-.1, 2.4], ...kick([[-1.24, 2.35], [-1.25, 2.56]]), [-.36, .06], "Lf", { fore: .5, fwd: 1, hemSh: .05, creature: true });
  const g = piece(R, G, { shade: [kick([[.3, .6], [.08, 1.0], [.02, 1.7], [-.3, 2.3], [-.5, 2.9], [.4, 2.9]]), [[-.46, .55], [.06, .5], [0, .72], [-.16, .84], [-.34, .81]], kick([[-.95, 1.62], [-.62, 1.66], [-.4, 2.0], [-.62, 2.2], [-.9, 2.0]])], light: [kick([[-1.8, 1.5], [-1.66, 1.3], [-1.46, 1.25], [-1.3, 1.34], [-1.5, 1.5], [-1.66, 2.3], [-1.84, 2.3]])], wedge: [[[-1.5, 1.42], [-1.66, 2.36], .1, .0], [[-1.24, 1.44], [-1.16, 2.7], .12, .0], [[-.98, 1.6], [-.66, 2.74], .13, .03], [[-.36, 1.9], [-.12, 2.6], .08, .02]].map(([p, q, w, h]) => [...kick([p, q]), w, h]), folds: [[[-.5, 1.12], [-.3, 1.17], [-.06, 1.15], [.18, 1.05]], [[-.6, 1.62], [-.4, 1.72], [-.1, 1.7]], kick([[-1.24, 2.62], [-1.0, 2.52], [-.84, 2.36]])],
    stitch: [[[[-.44, .84], [-.3, .895], [-.14, .89], [.04, .81], [.13, .73]]], [kick([[-1.82, 2.22], [-1.44, 2.32], [-1.12, 2.53], [-.7, 2.64], [-.2, 2.6]]), { gap: .15, sz: .045, dots: true }]], rim: [kick([[-1.86, 2.36], [-1.88, 1.9], [-1.83, 1.5], [-1.68, 1.27], [-1.46, 1.21], [-1.18, 1.34]]), [[.18, .72], [.235, 1.0], [.2, 1.5], [.15, 2.05], [.1, 2.5]]] });
  return res(R, { front: feet + L.arm + Q.below + neck(R, S.nt, [-.2, .74]) + g + (L.under + L.hand), hands: Q.svg, L, Q, at: { lap: R.T([-.62, 1.62]), arms: R.T([-.62, 1.15]), nico: { x: R.T([-.52, .34])[0], y: R.T([-.52, .34])[1] }, foot: R.T([-.9, 2.02]) } });
}

const setOf = (pose, st) => { const P = POSES[pose]; if (!P) throw new Error(`lz-luz: no pose "${pose}" (have ${Object.keys(POSES).join(", ")})`); const S = P.set(st), f0 = !!S.flip, flip = st.flip ?? f0, tn = flip !== f0; for (const q of ["lean", "roll", "yaw"]) S[q] = st[q] !== undefined ? st[q] : (tn ? -1 : 1) * S[q]; S.leanS = S.lean; S.flip = flip; if (flip) { S.lean = -S.lean; S.dx = (S.dx ?? 0); } if (st.leanAdd) S.lean += st.leanAdd * (flip ? -1 : 1); if (st.drop) S.drop = (S.drop ?? 0) + st.drop; return S; };
// where the head is for a state: cheap, no drawing (the plait's past is made of it)
export function headOf(pose, st) {
  st = { x: 540, y: 960, k: 300, ...st }; const S = setOf(pose, st), R = rig(st, S), H = R.T([0, 0]);
  return { S, R, st, headAt: { x: H[0], y: H[1], k: st.k, roll: S.roll + (S.lean * .75 + (S.rot ?? 0) * .7) * R.f, yaw: S.yaw, pitch: st.pitch ?? S.pitch } };
}
export function luzBody(pose, st0 = {}) {
  const { S, R, st, headAt } = headOf(pose, st0), k = R.k, a = (st.headRoll ?? headAt.roll) * D; S.nt = [headAt.x - Math.sin(a) * .4 * k + (S.plait ? .0 : 0), headAt.y + Math.cos(a) * .4 * k];
  const r = POSES[pose].draw(R, st, S), hL = r.L?.at?.grip ?? null, hR = r.Q?.at?.grip ?? null, sL = R.T([-.36, .92]), sR = R.T([.36, .92]), f = R.f > 0;
  return { back: r.back, front: r.front, hands: r.hands, at: { headAt, plait: S.plait === "down" ? { mode: "down", ...(st.plait ?? {}) } : { mode: "over", over: R.T(S.over ?? [.34, .88]).slice(0, 2), ...(st.plait ?? {}) }, neck: R.T([0, .62]), chest: R.T([0, 1.15]), handL: f ? hL : hR, handR: f ? hR : hL, grip: [f ? hL : hR, f ? hR : hL], shoulderL: f ? sL : sR, shoulderR: f ? sR : sL, armL: f ? r.L?.a : r.Q?.a, armR: f ? r.Q?.a : r.L?.a, lap: R.T([0, 1.9]), arms: R.T([0, 1.35]), ...(r.at ?? {}) } };
}
export const LUZ_POSES = Object.keys(POSES);
export const LUZ_ARMS = { front: Object.keys(FR), side: Object.keys(SD), back: Object.keys(BK), sit: Object.keys(SI) };
